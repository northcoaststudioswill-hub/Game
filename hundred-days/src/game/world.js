/**
 * The first district: Heartwell Plaza.
 *
 * A round plaza around the Heartwell, the machine that winds every citizen.
 * Twelve buildings face it, four streets leave it, and benches, lamps, market
 * stalls, workbenches, trees and recharge stools give citizens places to be.
 *
 * Everything gameplay needs is exposed as data, not meshes:
 *   - stations: places a body occupies (seat / stand / door), with position,
 *     heading, seat height and an owner group ("bench", "stool", "stall" ...)
 *   - gatherings: social spots with slots around a centre
 *   - doors: hinged, animated, with a handle target for the openDoor clip
 *   - obstacles (circles) + walkable area (plaza disc + streets) for collision
 *   - nav: a waypoint graph with line-of-sight edges, A* and string pulling
 *
 * Static meshes are merged per material, so the whole district costs a few
 * dozen draw calls.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeRng } from '../core/rng.js';

export const PLAZA_R = 18.0; // walkable radius of the plaza floor
const FACADE_R = 18.3; // building fronts
const STREET_HALF = 2.8;
const STREET_END = 46;
const STREET_ANGLES = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
const UP = new THREE.Vector3(0, 1, 0);

/* ------------------------------------------------------------------ textures */

function canvasTex(w, h, draw, { repeat = [1, 1], srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  return t;
}

function cobbleTex(rng, base, spread) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#3d3630'; g.fillRect(0, 0, w, h);
    const n = 14;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const s = w / n, off = (r % 2) * s * 0.5;
      const x = c * s + off + s * 0.08 + rng.range(-1.5, 1.5), y = r * s + s * 0.08 + rng.range(-1.5, 1.5);
      const l = base + rng.range(-spread, spread);
      g.fillStyle = `hsl(${30 + rng.range(-6, 6)},${8 + rng.range(0, 6)}%,${l}%)`;
      g.beginPath();
      g.roundRect(x, y, s * 0.84, s * 0.84, s * 0.22);
      g.fill();
      g.fillStyle = `rgba(255,240,220,${0.05 + rng.next() * 0.05})`;
      g.beginPath(); g.roundRect(x + 3, y + 2, s * 0.6, s * 0.3, s * 0.15); g.fill();
      if (x + s > w) { g.fillStyle = `hsl(30,10%,${l}%)`; g.beginPath(); g.roundRect(x - w, y, s * 0.84, s * 0.84, s * 0.22); g.fill(); }
    }
  }, { repeat: [1, 1] });
}

/** Radial paving for the plaza: rings of setts around the Heartwell. */
function plazaTex(rng) {
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#3a332d'; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = w / 2;
    for (let ring = 0; ring < 34; ring++) {
      const r0 = 40 + ring * 13.5, r1 = r0 + 12;
      if (r1 > R) break;
      const n = Math.max(12, Math.round((Math.PI * 2 * r0) / 15));
      const accent = ring % 8 === 3;
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI * 2 + ring * 0.13, a1 = a0 + (Math.PI * 2) / n * 0.86;
        const l = accent ? 34 + rng.range(-3, 3) : 52 + rng.range(-7, 7);
        g.fillStyle = accent ? `hsl(18,22%,${l}%)` : `hsl(${32 + rng.range(-5, 5)},${9 + rng.range(0, 5)}%,${l}%)`;
        g.beginPath(); g.arc(cx, cy, r1, a0, a1); g.arc(cx, cy, r0, a1, a0, true); g.closePath(); g.fill();
      }
    }
    // worn path rings where feet go
    const grd = g.createRadialGradient(cx, cy, R * 0.25, cx, cy, R * 0.5);
    grd.addColorStop(0, 'rgba(255,235,200,0)'); grd.addColorStop(0.6, 'rgba(255,235,200,0.07)'); grd.addColorStop(1, 'rgba(255,235,200,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
  });
}

const FACADE_COLORS = ['#cdb89a', '#b9a284', '#c9a98d', '#a8a08e', '#d2c3a2', '#b48f74', '#9fa39a', '#c4ad8a'];

/** Facade texture + matching emissive (lit windows) texture for one building front. */
function facadeTex(rng, wM, hM, floors, cols, color, door, sign) {
  const ppm = 34, W = Math.round(wM * ppm), H = Math.round(hM * ppm);
  const lit = [];
  const draw = (g, emissive) => {
    g.fillStyle = emissive ? '#000' : color; g.fillRect(0, 0, W, H);
    if (!emissive) {
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rng.next() < 0.5 ? '90,70,50' : '255,245,225'},${rng.next() * 0.06})`; g.fillRect(rng.next() * W, rng.next() * H, 3 + rng.next() * 9, 2 + rng.next() * 6); }
      // plinth, string courses, cornice
      g.fillStyle = 'rgba(60,48,38,0.55)'; g.fillRect(0, H - 0.7 * ppm, W, 0.7 * ppm);
      g.fillStyle = 'rgba(255,248,232,0.35)';
      for (let f = 1; f < floors; f++) g.fillRect(0, H - f * (hM / floors) * ppm - 4, W, 5);
      g.fillStyle = 'rgba(70,56,44,0.6)'; g.fillRect(0, 0, W, 0.35 * ppm);
      // quoins
      g.fillStyle = 'rgba(255,248,232,0.22)';
      for (let y = 0; y < H; y += 0.6 * ppm) { g.fillRect(0, y, (y / ppm) % 1.2 < 0.6 ? 0.5 * ppm : 0.35 * ppm, 0.55 * ppm); g.fillRect(W - ((y / ppm) % 1.2 < 0.6 ? 0.5 * ppm : 0.35 * ppm), y, 0.5 * ppm, 0.55 * ppm); }
    }
    const fh = hM / floors;
    for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
      const cxm = (c + 0.5) * (wM / cols);
      if (f === 0 && door && Math.abs(cxm - wM / 2) < 1.0) continue;
      const ww = 0.95, wh = f === 0 ? 1.5 : 1.7;
      const x = (cxm - ww / 2) * ppm, y = H - (f * fh + (f === 0 ? 1.0 : 0.85) + wh) * ppm;
      const key = f * 99 + c;
      if (emissive) {
        if (lit[key]) { g.fillStyle = lit[key]; g.fillRect(x + 4, y + 4, ww * ppm - 8, wh * ppm - 8); }
        continue;
      }
      lit[key] = rng.next() < 0.55 ? `hsl(${32 + rng.range(-6, 8)},${70 + rng.range(0, 20)}%,${42 + rng.range(0, 18)}%)` : null;
      g.fillStyle = 'rgba(240,230,210,0.85)'; g.fillRect(x - 5, y - 6, ww * ppm + 10, wh * ppm + 10); // stone surround
      g.fillStyle = '#2b2a2c'; g.fillRect(x, y, ww * ppm, wh * ppm);
      const gl = g.createLinearGradient(x, y, x + ww * ppm, y + wh * ppm);
      gl.addColorStop(0, '#5d6f80'); gl.addColorStop(0.5, '#2f3a46'); gl.addColorStop(1, '#4a5866');
      g.fillStyle = gl; g.fillRect(x + 4, y + 4, ww * ppm - 8, wh * ppm - 8);
      g.fillStyle = '#e8dcc6'; g.fillRect(x + ww * ppm / 2 - 1.5, y, 3, wh * ppm); g.fillRect(x, y + wh * ppm * 0.42, ww * ppm, 3); // mullions
      g.fillStyle = 'rgba(40,30,24,0.8)'; g.fillRect(x - 7, y + wh * ppm + 2, ww * ppm + 14, 6); // sill
      if (f > 0 && rng.next() < 0.3) { // shutters
        const sc = rng.pick(['#3f5a4a', '#5a3a32', '#3a4658', '#6a5a3a']);
        g.fillStyle = sc; g.fillRect(x - 0.42 * ppm, y, 0.38 * ppm, wh * ppm); g.fillRect(x + ww * ppm + 0.04 * ppm, y, 0.38 * ppm, wh * ppm);
      }
    }
    if (sign && !emissive) {
      const sw = Math.min(wM - 1.2, 4.6) * ppm, sx = (W - sw) / 2, sy = H - (hM / floors) * ppm + 0.15 * ppm;
      g.fillStyle = '#2d2119'; g.fillRect(sx, sy, sw, 0.62 * ppm);
      g.strokeStyle = '#b08d57'; g.lineWidth = 3; g.strokeRect(sx + 4, sy + 4, sw - 8, 0.62 * ppm - 8);
      g.fillStyle = '#e8c98a'; g.font = `italic 600 ${Math.round(0.38 * ppm)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(sign, W / 2, sy + 0.32 * ppm);
    }
  };
  const map = canvasTex(W, H, (g) => draw(g, false));
  const em = canvasTex(W, H, (g) => draw(g, true));
  map.wrapS = map.wrapT = em.wrapS = em.wrapT = THREE.ClampToEdgeWrapping;
  return { map, em };
}

function awningTex(c1, c2) {
  return canvasTex(128, 64, (g, w, h) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c1 : c2; g.fillRect((i * w) / 8, 0, w / 8, h); }
    g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(0, h - 8, w, 8);
  });
}

function gaugeTex() {
  return canvasTex(256, 256, (g, w) => {
    const c = w / 2;
    g.fillStyle = '#efe4cf'; g.beginPath(); g.arc(c, c, c - 4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#2a211b'; g.font = 'italic 600 22px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
      g.save(); g.translate(c, c); g.rotate(a);
      g.fillStyle = i < 2 ? '#8c3b2a' : '#2a211b';
      g.fillRect(c - 34, -2, 20, 4);
      g.restore();
      if (i % 2 === 0) g.fillText(String(i * 10), c + Math.cos(a) * (c - 58), c + Math.sin(a) * (c - 58));
    }
    g.font = '600 15px Georgia, serif'; g.fillText('DAYS OF WIND', c, c + 52);
  }, { srgb: true });
}

/* ------------------------------------------------------------------ builder */

/** Collects geometry per material and merges it at the end (few draw calls). */
class Batcher {
  constructor() { this.bins = new Map(); }
  add(geo, mat, matrix, { cast = true, receive = true } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(matrix);
    const key = mat.uuid + (cast ? 'c' : '') + (receive ? 'r' : '');
    if (!this.bins.has(key)) this.bins.set(key, { mat, geos: [], cast, receive });
    this.bins.get(key).geos.push(g);
  }
  flush(parent) {
    for (const { mat, geos, cast, receive } of this.bins.values()) {
      const m = new THREE.Mesh(mergeGeometries(geos), mat);
      m.castShadow = cast; m.receiveShadow = receive;
      parent.add(m);
      geos.forEach((g) => g.dispose());
    }
    this.bins.clear();
  }
}

const M4 = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(s, s, s));

export class District {
  constructor(seed = 11) {
    this.rng = makeRng(seed);
    this.group = new THREE.Group();
    this.stations = []; // { id, kind, group, pos, yaw, seatY?, approach, occupant }
    this.gatherings = []; // { id, center, slots: [{pos,yaw,occupant}], speaker }
    this.doors = []; // { id, building, hinge, knob, open, target, pos, yaw, outside, inside }
    this.buildings = [];
    this.obstacles = []; // { x, z, r }
    this.lamps = [];
    this.windowMats = [];
    this.time = 0;
    this._mats();
    this._build();
    this._buildNav();
  }

  _mats() {
    const r = this.rng;
    this.tex = { cobble: cobbleTex(r, 46, 8), plaza: plazaTex(r), gauge: gaugeTex() };
    this.tex.cobble.repeat.set(16, 16);
    const S = (o) => new THREE.MeshStandardMaterial(o);
    this.mat = {
      street: S({ map: this.tex.cobble, roughness: 0.92 }),
      plaza: S({ map: this.tex.plaza, roughness: 0.88 }),
      stone: S({ color: '#a89a86', roughness: 0.9 }),
      darkstone: S({ color: '#6e6458', roughness: 0.9 }),
      plaster: S({ color: '#bfae92', roughness: 0.95 }),
      slate: S({ color: '#3f4650', roughness: 0.75, metalness: 0.05 }),
      roofRed: S({ color: '#6e3b30', roughness: 0.8 }),
      wood: S({ color: '#6a4228', roughness: 0.65 }),
      darkwood: S({ color: '#3a2417', roughness: 0.6 }),
      brass: S({ color: '#c9a45c', roughness: 0.32, metalness: 0.9 }),
      oldbrass: S({ color: '#8f7442', roughness: 0.5, metalness: 0.85 }),
      iron: S({ color: '#2f2d2b', roughness: 0.5, metalness: 0.75 }),
      copper: S({ color: '#a5603c', roughness: 0.4, metalness: 0.85 }),
      verdigris: S({ color: '#5f8a78', roughness: 0.7, metalness: 0.3 }),
      interior: new THREE.MeshBasicMaterial({ color: '#120d0a', side: THREE.BackSide }),
      leaf: S({ color: '#4d6a3c', roughness: 0.9, flatShading: true }),
      bark: S({ color: '#4a3626', roughness: 0.95 }),
      canvas: S({ color: '#d8ccb4', roughness: 0.95, side: THREE.DoubleSide }),
      glass: S({ color: '#ffd9a0', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.18, depthWrite: false }),
      core: S({ color: '#3a2008', emissive: '#ff8a26', emissiveIntensity: 1.5 }),
      bulb: S({ color: '#fff1d0', emissive: '#ffc070', emissiveIntensity: 0 }),
      bulbDim: S({ color: '#e8dcc0', emissive: '#ffc070', emissiveIntensity: 0 }),
      bulbDead: S({ color: '#6d665a', roughness: 0.3 }),
      gauge: S({ map: this.tex.gauge, roughness: 0.6 }),
      goods: [S({ color: '#b04a2e', roughness: 0.7 }), S({ color: '#d8a040', roughness: 0.6 }), S({ color: '#5a7a3a', roughness: 0.7 }), S({ color: '#e6dccb', roughness: 0.9 })],
    };
  }

  _build() {
    const B = new Batcher();
    const m = this.mat, g = this.group;
    // ground: streets everywhere, plaza disc on top
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(130, 130), m.street);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
    const pl = new THREE.Mesh(new THREE.CircleGeometry(FACADE_R + 0.2, 96), m.plaza);
    pl.rotation.x = -Math.PI / 2; pl.position.y = 0.005; pl.receiveShadow = true; g.add(pl);
    // kerb ring
    B.add(new THREE.TorusGeometry(FACADE_R + 0.2, 0.08, 6, 120), m.darkstone, M4(0, 0, 0, 0, Math.PI / 2), { cast: false });

    this._heartwell(B);
    this._benchesAndLamps(B);
    this._buildings(B);
    this._stalls(B);
    this._workshopYard(B);
    this._trees(B);
    this._clutter(B);
    B.flush(g);
    this._gatherings();
  }

  /* ---------------- the Heartwell ---------------- */
  _heartwell(B) {
    const m = this.mat;
    B.add(new THREE.CylinderGeometry(3.3, 3.5, 0.3, 8), m.stone, M4(0, 0.15, 0, Math.PI / 8));
    B.add(new THREE.CylinderGeometry(2.7, 2.9, 0.3, 8), m.stone, M4(0, 0.45, 0, Math.PI / 8));
    B.add(new THREE.CylinderGeometry(1.7, 2.0, 1.3, 32), m.oldbrass, M4(0, 1.25, 0));
    for (const y of [0.68, 1.3, 1.88]) B.add(new THREE.TorusGeometry(1.86 - (y - 0.68) * 0.22, 0.05, 8, 48), m.iron, M4(0, y, 0, 0, Math.PI / 2));
    // ribs: eight curved brass ribs cradle the core
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const pts = [[1.6, 1.85], [2.05, 2.9], [1.9, 4.2], [1.2, 5.3], [0.45, 5.95]].map(([r, y]) => new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.09, 8), m.brass, new THREE.Matrix4());
      // rivets
      for (const p of pts.slice(1, 4)) B.add(new THREE.SphereGeometry(0.075, 8, 6), m.iron, M4(p.x, p.y, p.z));
    }
    B.add(new THREE.ConeGeometry(0.42, 1.6, 16), m.brass, M4(0, 6.7, 0));
    B.add(new THREE.SphereGeometry(0.16, 16, 12), m.brass, M4(0, 7.55, 0));
    B.add(new THREE.CylinderGeometry(0.5, 0.5, 0.16, 24), m.iron, M4(0, 5.98, 0));
    // pipes: the Heartwell feeds the inner lamps
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(c * 1.8, 0.75, s * 1.8), new THREE.Vector3(c * 2.6, 0.62, s * 2.6), new THREE.Vector3(c * 3.4, 0.08, s * 3.4), new THREE.Vector3(c * 7.3, 0.07, s * 7.3)]);
      B.add(new THREE.TubeGeometry(curve, 20, 0.065, 8), m.copper, new THREE.Matrix4(), { cast: false });
    }
    // gauge (south face, +z)
    B.add(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 32), m.brass, M4(0, 1.35, 1.95, 0, Math.PI / 2 - 0.1));
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.54, 40), m.gauge);
    dial.position.set(0, 1.35, 2.0); dial.rotation.x = -0.1; this.group.add(dial);
    const needle = new THREE.Group(); needle.position.set(0, 1.35, 2.02); needle.rotation.x = -0.1; this.group.add(needle);
    const nm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.012), m.iron); nm.position.y = 0.17; needle.add(nm);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), m.brass); hub.rotation.x = Math.PI / 2; needle.add(hub);
    // living parts: core, glass, gimbal rings
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.9, 40, 28), m.core);
    core.position.y = 3.55; this.group.add(core);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(1.18, 40, 28), m.glass);
    glass.position.y = 3.55; glass.renderOrder = 2; this.group.add(glass);
    const rings = [];
    let parent = this.group;
    [[1.52, 0.05], [1.38, 0.045], [1.25, 0.04]].forEach(([r, t], i) => {
      const piv = new THREE.Group();
      if (i === 0) piv.position.y = 3.55;
      parent.add(piv);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 72), i === 1 ? m.copper : m.brass);
      ring.castShadow = true;
      if (i === 1) ring.rotation.y = Math.PI / 2;
      piv.add(ring);
      rings.push(piv);
      parent = piv;
    });
    const light = new THREE.PointLight('#ffb050', 30, 26, 1.6);
    light.position.y = 3.6; this.group.add(light);
    this.heart = { core, rings, needle, light, pos: new THREE.Vector3(0, 0, 0) };
    // the hand-winder (north face): hidden until Brann builds it
    const wd = new THREE.Group(); wd.position.set(0, 0, -3.78); wd.visible = false; this.group.add(wd);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.36), m.iron); ped.position.y = 0.475; ped.castShadow = true; wd.add(ped);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16), m.brass); cap.position.y = 0.98; wd.add(cap);
    const wheel = new THREE.Group(); wheel.position.set(0.24, 0.8, 0); wd.add(wheel);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 32), m.brass); rim.rotation.y = Math.PI / 2; wheel.add(rim);
    for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.66, 0.03), m.brass); sp.rotation.x = (k / 6) * Math.PI; wheel.add(sp); }
    for (let k = 0; k < 12; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.07), m.brass); const a = (k / 12) * Math.PI * 2; t.position.set(0, Math.cos(a) * 0.38, Math.sin(a) * 0.38); wheel.add(t); }
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8), m.wood); handle.rotation.z = Math.PI / 2; handle.position.set(0.12, 0.3, 0); wheel.add(handle);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 10), m.copper); tube.rotation.x = Math.PI / 2; tube.position.set(0, 0.7, 0.3); wd.add(tube);
    this.winder = { group: wd, wheel, stand: new THREE.Vector3(0.75, 0, -4.05), yaw: -Math.PI / 2, spin: 0 };
    this.obstacles.push({ x: 0, z: -3.78, r: 0.3 });
    this.obstacles.push({ x: 0, z: 0, r: 3.45 });
    // recharge stools on the plinth edge, facing the core
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = 4.5;
      const x = c * r, z = s * r, yaw = Math.atan2(-c, -s);
      B.add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16), m.brass, M4(x, 0.43, z));
      B.add(new THREE.CylinderGeometry(0.05, 0.07, 0.4, 8), m.iron, M4(x, 0.2, z));
      B.add(new THREE.CylinderGeometry(0.17, 0.2, 0.03, 16), m.iron, M4(x, 0.015, z));
      this.addStation({ id: 'stool' + i, kind: 'seat', group: 'stool', x, z, yaw, seatY: 0.46 });
      this.obstacles.push({ x, z, r: 0.2, bench: true });
    }
  }

  /* ---------------- benches, lamps ---------------- */
  _benchesAndLamps(B) {
    const m = this.mat;
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2, r = 8.0;
      const c = Math.cos(a), s = Math.sin(a), x = c * r, z = s * r;
      const yaw = Math.atan2(-c, -s); // facing the Heartwell
      const T = M4(x, 0, z, yaw);
      const part = (geo, mat, lx, ly, lz) => B.add(geo, mat, T.clone().multiply(M4(lx, ly, lz)));
      for (let k = 0; k < 5; k++) part(new THREE.BoxGeometry(1.9, 0.035, 0.085), m.wood, 0, 0.44, -0.2 + k * 0.095);
      for (let k = 0; k < 3; k++) part(new THREE.BoxGeometry(1.9, 0.08, 0.03), m.wood, 0, 0.62 + k * 0.13, -0.3);
      for (const lx of [-0.85, 0.85]) {
        part(new THREE.BoxGeometry(0.06, 0.44, 0.45), m.iron, lx, 0.22, -0.02);
        part(new THREE.BoxGeometry(0.06, 0.5, 0.05), m.iron, lx, 0.67, -0.32);
        part(new THREE.BoxGeometry(0.06, 0.05, 0.38), m.iron, lx, 0.62, -0.08);
      }
      for (const lx of [-0.45, 0.45]) this.addStation({ id: `bench${i}${lx < 0 ? 'a' : 'b'}`, kind: 'seat', group: 'bench', x: x + Math.cos(yaw) * lx, z: z - Math.sin(yaw) * lx, yaw, seatY: 0.465 });
      for (const lx of [-0.7, 0, 0.7]) this.obstacles.push({ ...this._local(x, z, yaw, lx, -0.1, 0.3), bench: true });
    }
    const lamp = (x, z, h = 3.4, fed = false) => {
      B.add(new THREE.CylinderGeometry(0.06, 0.09, h, 10), m.iron, M4(x, h / 2, z));
      B.add(new THREE.CylinderGeometry(0.17, 0.2, 0.25, 12), m.iron, M4(x, 0.12, z));
      B.add(new THREE.CylinderGeometry(0.2, 0.12, 0.06, 6), m.brass, M4(x, h + 0.03, z));
      B.add(new THREE.ConeGeometry(0.26, 0.24, 6), m.iron, M4(x, h + 0.62, z));
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; B.add(new THREE.BoxGeometry(0.02, 0.5, 0.02), m.iron, M4(x + Math.cos(a) * 0.17, h + 0.3, z + Math.sin(a) * 0.17)); }
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), m.bulb);
      bulb.position.set(x, h + 0.3, z); this.group.add(bulb);
      // the lamp goes out for good when the reserve falls below `death`: street lamps first, the Heartwell's own last
      const death = fed ? 0.01 + this.rng.next() * 0.09 : 0.12 + this.rng.next() * 0.33;
      this.lamps.push({ x, z, h, fed, phase: this.rng.next() * 10, bulb, death, death0: death, lit: 1 });
      this.obstacles.push({ x, z, r: 0.2 });
    };
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; lamp(Math.cos(a) * 7.45, Math.sin(a) * 7.45, 3.4, true); }
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * Math.PI * 2;
      if (STREET_ANGLES.some((s) => Math.abs(Math.atan2(Math.sin(a - s), Math.cos(a - s))) < 0.2)) continue;
      lamp(Math.cos(a) * 15.6, Math.sin(a) * 15.6, 3.8);
    }
    for (const sa of STREET_ANGLES) for (let d = 24; d < STREET_END; d += 9) {
      const c = Math.cos(sa), s = Math.sin(sa);
      lamp(c * d - s * (STREET_HALF - 0.35), s * d + c * (STREET_HALF - 0.35), 3.8);
    }
    // light pools on the ground (cheap stand-in for many point lights)
    const pool = canvasTex(128, 128, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,190,110,1)'); gr.addColorStop(0.4, 'rgba(255,170,90,0.45)'); gr.addColorStop(1, 'rgba(255,160,80,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    this.poolMat = new THREE.MeshBasicMaterial({ map: pool, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
    const geos = this.lamps.map((l) => { const p = new THREE.PlaneGeometry(6, 6); p.rotateX(-Math.PI / 2); p.translate(l.x, 0.02, l.z); return p; });
    const merged = mergeGeometries(geos);
    merged.setAttribute('color', new THREE.BufferAttribute(new Float32Array(merged.attributes.position.count * 3).fill(1), 3));
    this.poolMat.vertexColors = true;
    this.poolColors = merged.attributes.color;
    this.poolVerts = merged.attributes.position.count / this.lamps.length;
    const pools = new THREE.Mesh(merged, this.poolMat);
    pools.renderOrder = 1; this.group.add(pools);
  }

  /* ---------------- buildings ---------------- */
  _buildings(B) {
    const r = this.rng, m = this.mat;
    // 3 per quadrant, between the streets
    const plan = [
      ['home', 'Rookery Row'], ['workshop', 'Gearwright Hall'], ['home', 'Tallow House'],
      ['tavern', 'The Slack Spring'], ['home', 'Weller House'], ['mender', 'The Mender'],
      ['home', 'Clockmaker Court'], ['archive', 'Hall of Records'], ['home', 'Lantern House'],
      ['watch', 'Watch House'], ['home', 'Copperleaf'], ['home', 'Sundial House'],
    ];
    const gap = Math.asin((STREET_HALF + 0.6) / FACADE_R);
    let k = 0;
    for (let q = 0; q < 4; q++) {
      const a0 = STREET_ANGLES[q] + gap, a1 = STREET_ANGLES[q] + Math.PI / 2 - gap;
      for (let j = 0; j < 3; j++, k++) {
        const a = a0 + ((j + 0.5) / 3) * (a1 - a0);
        const width = 2 * FACADE_R * Math.tan((a1 - a0) / 6) + 0.25;
        const [type, name] = plan[k];
        this._building(B, { id: 'b' + k, type, name, angle: a, r: FACADE_R, width, floors: type === 'home' ? r.int(2, 3) : 3, plaza: true });
      }
    }
    // street buildings (scenery, facing the street)
    // (plaza buildings reach back to r ~27, so the street rows start beyond that)
    for (const sa of STREET_ANGLES) for (const side of [-1, 1]) for (let d = 31.5; d < STREET_END; d += 8.2) {
      const c = Math.cos(sa), s = Math.sin(sa), off = STREET_HALF + 0.4;
      // front centre beside the street; the front faces the street axis (-normal * side)
      this._building(B, { id: `s${k++}`, type: 'scenery', name: '', x: c * d - s * off * side, z: s * d + c * off * side, width: 7.8, floors: r.int(2, 4), plaza: false, dir: [s * side, -c * side] });
    }
  }

  /**
   * One building. Local frame: front face at z = 0 facing +z, body extends to -z.
   * Plaza buildings are placed on a circle facing the centre; street buildings face the street.
   */
  _building(B, o) {
    const r = this.rng, m = this.mat;
    const W = o.width, D = 9, floors = o.floors, H = floors * 3.3 + 0.6;
    let x, z, yaw;
    if (o.plaza) { x = Math.cos(o.angle) * o.r; z = Math.sin(o.angle) * o.r; yaw = Math.atan2(-Math.cos(o.angle), -Math.sin(o.angle)); }
    else { x = o.x; z = o.z; yaw = Math.atan2(o.dir[0], o.dir[1]); }
    const T = M4(x, 0, z, yaw);
    const at = (lx, ly, lz, ry = 0) => T.clone().multiply(M4(lx, ly, lz, ry));
    const color = FACADE_COLORS[r.int(0, FACADE_COLORS.length - 1)];
    const hasDoor = o.type !== 'scenery' || r.next() < 0.7;
    const signs = { workshop: o.name, tavern: o.name, mender: o.name, archive: o.name, watch: o.name };
    const { map, em } = facadeTex(r, W, H, floors, Math.max(2, Math.round(W / 2.2)), color, hasDoor, signs[o.type]);
    const facadeMat = new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.92 });
    this.windowMats.push({ mat: facadeMat, type: o.type, seed: r.next() });
    this._sideMats ||= {};
    const sideMat = (this._sideMats[color] ||= new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
    // body: sides/back/top, no front face (the facade with its doorway replaces it)
    const body = new THREE.BoxGeometry(W, H, D);
    const idx = Array.from(body.index.array);
    body.setIndex([...idx.slice(0, 24), ...idx.slice(30)]);
    B.add(body, sideMat, at(0, H / 2, -D / 2 - 0.01));
    // front with a doorway cut out
    const shape = new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(W / 2, H), new THREE.Vector2(-W / 2, H)]);
    if (hasDoor) shape.holes.push(new THREE.Path([new THREE.Vector2(-0.55, 0), new THREE.Vector2(-0.55, 2.35), new THREE.Vector2(0.55, 2.35), new THREE.Vector2(0.55, 0)].reverse()));
    const fg = new THREE.ShapeGeometry(shape);
    const uv = fg.attributes.uv, pos = fg.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / W + 0.5, pos.getY(i) / H);
    B.add(fg, facadeMat, at(0, 0, 0));
    // roof
    const roofH = 2.2 + r.next() * 1.4;
    const rs = new THREE.Shape([new THREE.Vector2(-D / 2 - 0.4, 0), new THREE.Vector2(D / 2 + 0.4, 0), new THREE.Vector2(0, roofH)]);
    const rg = new THREE.ExtrudeGeometry(rs, { depth: W + 0.3, bevelEnabled: false });
    rg.translate(0, 0, -(W + 0.3) / 2); rg.rotateY(Math.PI / 2);
    B.add(rg, r.next() < 0.6 ? m.slate : m.roofRed, at(0, H, -D / 2));
    B.add(new THREE.BoxGeometry(W + 0.3, 0.3, 0.5), m.darkstone, at(0, H - 0.1, 0.1)); // cornice
    for (let c = 0; c < r.int(1, 2); c++) B.add(new THREE.BoxGeometry(0.7, 1.8, 0.7), m.darkstone, at(r.range(-W / 2 + 1, W / 2 - 1), H + roofH * 0.6, -D / 2 + r.range(-1.5, 1.5)));
    if (o.type === 'scenery' && !hasDoor) return;
    // door, frame, step, alcove interior
    B.add(new THREE.BoxGeometry(1.1, 2.35, 1.4), m.interior, at(0, 1.175, -0.7), { cast: false });
    B.add(new THREE.BoxGeometry(0.14, 2.5, 0.14), m.darkwood, at(-0.62, 1.25, 0.03));
    B.add(new THREE.BoxGeometry(0.14, 2.5, 0.14), m.darkwood, at(0.62, 1.25, 0.03));
    B.add(new THREE.BoxGeometry(1.38, 0.18, 0.16), m.darkwood, at(0, 2.44, 0.03));
    B.add(new THREE.BoxGeometry(1.5, 0.12, 0.5), m.stone, at(0, 0.06, 0.22));
    if (o.type !== 'scenery') {
      const hinge = new THREE.Group();
      hinge.position.set(-0.53, 0, -0.04);
      const holder = new THREE.Group(); holder.position.set(x, 0, z); holder.rotation.y = yaw; holder.add(hinge); this.group.add(holder);
      const doorMat = o.type === 'home' ? m.wood : m.darkwood;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.32, 0.06), doorMat); leaf.position.set(0.53, 1.16, 0); leaf.castShadow = true; hinge.add(leaf);
      for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.52, 0.015), m.darkwood); p.position.set(0.53, 0.45 + i * 0.66, 0.035); hinge.add(p); }
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), m.brass); knob.position.set(0.92, 1.0, 0.07); hinge.add(knob);
      const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
      const door = {
        id: o.id, building: o, hinge, knob, open: 0, want: 0, hold: 0,
        yaw: yaw + Math.PI, // facing into the door
        stand: new THREE.Vector3(x, 0, z).addScaledVector(fwd, 0.68).add(new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).multiplyScalar(0.22)),
        outside: new THREE.Vector3(x, 0, z).addScaledVector(fwd, 1.4),
        inside: new THREE.Vector3(x, 0, z).addScaledVector(fwd, -0.9),
        handle: new THREE.Vector3(),
      };
      this.doors.push(door);
      o.door = door;
    }
    o.pos = new THREE.Vector3(x, 0, z); o.yaw = yaw;
    this.buildings.push(o);
    // shop fronts: a hanging lantern and a bit of character
    if (o.type === 'tavern') {
      for (const lx of [-2.2, 2.2]) { B.add(new THREE.CylinderGeometry(0.25, 0.3, 0.9, 10), m.wood, at(lx, 0.45, 0.6)); this.obstacles.push(this._local(x, z, yaw, lx, 0.6, 0.35)); }
    }
    if (o.type === 'watch') B.add(new THREE.BoxGeometry(0.9, 2.1, 0.9), m.darkwood, at(2.6, 1.05, 0.9));
    if (o.type === 'watch') this.obstacles.push(this._local(x, z, yaw, 2.6, 0.9, 0.65));
  }

  _local(x, z, yaw, lx, lz, r) {
    return { x: x + Math.cos(yaw) * lx + Math.sin(yaw) * lz, z: z - Math.sin(yaw) * lx + Math.cos(yaw) * lz, r };
  }
  _localPos(b, lx, lz) { const o = this._local(b.pos.x, b.pos.z, b.yaw, lx, lz, 0); return new THREE.Vector3(o.x, 0, o.z); }

  /* ---------------- market stalls ---------------- */
  _stalls(B) {
    const m = this.mat;
    const spots = [0.38, 0.72, -0.38, -0.72].map((a) => a + Math.PI * 0.5); // around the south street
    const colors = [['#8c3b2a', '#e6dccb'], ['#3a5a6a', '#e6dccb'], ['#4f7a63', '#efe4cf'], ['#8a6a3a', '#efe4cf']];
    spots.forEach((a, i) => {
      const r = 13.2, x = Math.cos(a) * r, z = Math.sin(a) * r, yaw = Math.atan2(-Math.cos(a), -Math.sin(a));
      const T = M4(x, 0, z, yaw), at = (lx, ly, lz) => T.clone().multiply(M4(lx, ly, lz));
      B.add(new THREE.BoxGeometry(2.4, 0.08, 0.9), m.wood, at(0, 0.92, 0));
      B.add(new THREE.BoxGeometry(2.4, 0.86, 0.06), m.darkwood, at(0, 0.45, 0.42));
      for (const [lx, lz] of [[-1.15, 0.4], [1.15, 0.4], [-1.15, -0.95], [1.15, -0.95]]) B.add(new THREE.BoxGeometry(0.07, 2.3, 0.07), m.darkwood, at(lx, 1.15, lz));
      const aw = new THREE.MeshStandardMaterial({ map: awningTex(...colors[i]), roughness: 0.9, side: THREE.DoubleSide });
      const ag = new THREE.PlaneGeometry(2.6, 1.8); ag.rotateX(-Math.PI / 2 + 0.32);
      B.add(ag, aw, at(0, 2.35, -0.25));
      for (let k = 0; k < 7; k++) {
        const gm = m.goods[(i + k) % 4];
        if (k % 2) B.add(new THREE.SphereGeometry(0.09, 10, 8), gm, at(-0.95 + k * 0.3, 1.05, 0.05 + (k % 3) * 0.1));
        else B.add(new THREE.BoxGeometry(0.22, 0.18, 0.2), gm, at(-0.95 + k * 0.3, 1.05, -0.05));
      }
      B.add(new THREE.BoxGeometry(0.5, 0.4, 0.4), m.wood, at(1.6, 0.2, -0.3));
      // merchant behind (outer side), customers in front
      this.addStation({ id: 'stall' + i, kind: 'stand', group: 'stall', x: x - Math.cos(a) * -0.75, z: z - Math.sin(a) * -0.75, yaw });
      this.addStation({ id: 'buy' + i, kind: 'stand', group: 'buy', x: x - Math.cos(a) * 1.05, z: z - Math.sin(a) * 1.05, yaw: yaw + Math.PI });
      for (const lx of [-0.75, 0, 0.75]) this.obstacles.push(this._local(x, z, yaw, lx, -0.1, 0.55));
    });
  }

  /* ---------------- workshop yard ---------------- */
  _workshopYard(B) {
    const m = this.mat;
    const shop = this.buildings.find((b) => b.type === 'workshop');
    [-2.3, 2.3].forEach((lx, i) => {
      const p = this._localPos(shop, lx, 2.3), yaw = shop.yaw;
      const T = M4(p.x, 0, p.z, yaw), at = (x, y, z) => T.clone().multiply(M4(x, y, z));
      B.add(new THREE.BoxGeometry(1.5, 0.08, 0.75), m.wood, at(0, 0.9, 0));
      for (const [x, z] of [[-0.68, -0.32], [0.68, -0.32], [-0.68, 0.32], [0.68, 0.32]]) B.add(new THREE.BoxGeometry(0.07, 0.88, 0.07), m.darkwood, at(x, 0.44, z));
      B.add(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 16), m.brass, at(-0.3, 1.0, 0));
      B.add(new THREE.TorusGeometry(0.12, 0.03, 8, 20), m.copper, at(0.25, 0.97, 0.1));
      B.add(new THREE.BoxGeometry(0.3, 0.12, 0.18), m.iron, at(0.4, 0.99, -0.15));
      const st = this._local(p.x, p.z, yaw, 0, 0.62, 0);
      this.addStation({ id: 'bench_w' + i, kind: 'stand', group: 'workbench', x: st.x, z: st.z, yaw: yaw + Math.PI });
      this.obstacles.push({ x: p.x, z: p.z, r: 0.62 });
    });
    // repair pit: a disassembled engine on the ground (crouched repair)
    const p = this._localPos(shop, 0, 4.6);
    B.add(new THREE.CylinderGeometry(0.4, 0.45, 0.5, 14), m.oldbrass, M4(p.x, 0.25, p.z, 0, 0, Math.PI / 2));
    B.add(new THREE.TorusGeometry(0.3, 0.05, 8, 20), m.copper, M4(p.x, 0.25, p.z + 0.3, 0.6));
    this.obstacles.push({ x: p.x, z: p.z, r: 0.5 });
    const rp = this._local(p.x, p.z, shop.yaw, 0, -0.72, 0);
    this.addStation({ id: 'repair0', kind: 'stand', group: 'repair', x: rp.x, z: rp.z, yaw: shop.yaw });
    // archive: reading lectern
    const ar = this.buildings.find((b) => b.type === 'archive');
    const lp = this._localPos(ar, 2.4, 1.6);
    B.add(new THREE.BoxGeometry(0.5, 1.1, 0.4), m.darkwood, M4(lp.x, 0.55, lp.z, ar.yaw));
    B.add(new THREE.BoxGeometry(0.6, 0.04, 0.5), m.wood, M4(lp.x, 1.14, lp.z, ar.yaw, -0.35));
    this.obstacles.push({ x: lp.x, z: lp.z, r: 0.4 });
    const lst = this._local(lp.x, lp.z, ar.yaw, 0, 0.55, 0);
    this.addStation({ id: 'lectern', kind: 'stand', group: 'lectern', x: lst.x, z: lst.z, yaw: ar.yaw + Math.PI });
    // watch post
    const wa = this.buildings.find((b) => b.type === 'watch');
    for (const [lx, id] of [[-2.3, 'post0'], [1.4, 'post1']]) { const q = this._local(wa.pos.x, wa.pos.z, wa.yaw, lx, 1.3, 0); this.addStation({ id, kind: 'stand', group: 'post', x: q.x, z: q.z, yaw: wa.yaw }); }
    // the outcasts' corner: crates by the north street
    const oc = [[-3.4, -14.6], [3.6, -14.4]];
    oc.forEach(([x, z], i) => {
      B.add(new THREE.BoxGeometry(0.62, 0.44, 0.55), m.wood, M4(x, 0.22, z, 0.3 * i));
      B.add(new THREE.BoxGeometry(0.55, 0.5, 0.5), m.wood, M4(x + 0.5, 0.25, z - 0.7, -0.4));
      this.obstacles.push({ x: x + 0.5, z: z - 0.7, r: 0.4 });
      this.addStation({ id: 'crate' + i, kind: 'seat', group: 'crate', x, z, yaw: Math.atan2(-x, -z), seatY: 0.45 });
    });
  }

  _trees(B) {
    const m = this.mat, r = this.rng;
    const at = [[-0.25 * Math.PI, 12.6], [-0.78 * Math.PI, 12.6], [0.12 * Math.PI, 12.4], [0.9 * Math.PI, 12.4]];
    for (const [a, rr] of at) {
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      B.add(new THREE.CylinderGeometry(1.05, 1.15, 0.45, 18), m.darkstone, M4(x, 0.22, z));
      B.add(new THREE.CylinderGeometry(0.98, 0.98, 0.05, 18), m.bark, M4(x, 0.45, z), { cast: false });
      B.add(new THREE.CylinderGeometry(0.11, 0.17, 3.1, 8), m.bark, M4(x, 1.8, z, 0, 0.05, 0.04));
      for (let k = 0; k < 5; k++) {
        const s = 0.9 + r.next() * 0.6;
        B.add(new THREE.IcosahedronGeometry(1, 1), m.leaf, M4(x + r.range(-0.7, 0.7), 3.4 + r.range(-0.3, 0.9), z + r.range(-0.7, 0.7), r.next() * 6, 0, 0, s));
      }
      this.obstacles.push({ x, z, r: 1.2 });
    }
  }

  _clutter(B) {
    const m = this.mat, r = this.rng;
    // barrels and crates by building corners
    for (const b of this.buildings) {
      if (r.next() < 0.45) continue;
      const lx = (r.next() < 0.5 ? -1 : 1) * (b.width / 2 - 0.8);
      const p = this._localPos(b, lx, 0.65);
      if (r.next() < 0.5) B.add(new THREE.CylinderGeometry(0.3, 0.27, 0.85, 12), m.wood, M4(p.x, 0.43, p.z));
      else B.add(new THREE.BoxGeometry(0.6, 0.55, 0.6), m.wood, M4(p.x, 0.28, p.z, r.next()));
      this.obstacles.push({ x: p.x, z: p.z, r: 0.45 });
    }
    // notice board by the tavern
    const tv = this.buildings.find((b) => b.type === 'tavern');
    const nb = this._localPos(tv, -3.7, 1.8);
    B.add(new THREE.BoxGeometry(1.4, 1.0, 0.08), m.wood, M4(nb.x, 1.5, nb.z, tv.yaw));
    for (const lx of [-0.6, 0.6]) { const q = this._local(nb.x, nb.z, tv.yaw, lx, 0, 0); B.add(new THREE.BoxGeometry(0.08, 2.0, 0.08), m.darkwood, M4(q.x, 1.0, q.z, tv.yaw)); }
    const paper = new THREE.MeshStandardMaterial({ color: '#efe4cf', roughness: 1 });
    for (let k = 0; k < 4; k++) { const q = this._local(nb.x, nb.z, tv.yaw, -0.45 + k * 0.3, 0.05, 0); B.add(new THREE.PlaneGeometry(0.24, 0.32), paper, M4(q.x, 1.5 + (k % 2) * 0.12, q.z, tv.yaw, 0, 0.1 * (k - 1.5))); }
    this.obstacles.push({ x: nb.x, z: nb.z, r: 0.75 });
    this.noticeBoard = { pos: nb, yaw: tv.yaw };
  }

  _gatherings() {
    const mk = (id, x, z, n = 4, rad = 0.8) => {
      const center = new THREE.Vector3(x, 0, z);
      const slots = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.4;
        const p = new THREE.Vector3(x + Math.cos(a) * rad, 0, z + Math.sin(a) * rad);
        slots.push({ pos: p, yaw: Math.atan2(x - p.x, z - p.z), occupant: null });
      }
      this.gatherings.push({ id, center, slots, speaker: null, t: 0 });
    };
    const tv = this.buildings.find((b) => b.type === 'tavern');
    const tp = this._localPos(tv, 0.2, 3.6);
    mk('tavern', tp.x, tp.z, 5, 1.0);
    mk('heartS', 2.4, 5.6, 4); mk('heartN', -2.6, -5.4, 4);
    mk('west', -10.8, -3.0, 3); mk('east', 11.0, -3.4, 3);
    mk('market', 0.0, 10.6, 4, 0.9);
    // the winding: a ring around the Heartwell, everyone facing the core
    this.ritualSlots = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + 0.06, r = 5.9 + (i % 2) * 0.7;
      const p = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      this.ritualSlots.push({ pos: p, yaw: Math.atan2(-p.x, -p.z), occupant: null });
    }
  }

  addStation({ id, kind, group, x, z, yaw, seatY }) {
    const pos = new THREE.Vector3(x, 0, z);
    const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    // seats are approached from the front: sitDown starts with the hips 0.19 H forward
    const approach = kind === 'seat' ? pos.clone().addScaledVector(fwd, 0.36) : pos.clone();
    const s = { id, kind, group, pos, yaw, seatY, approach, occupant: null };
    this.stations.push(s);
    return s;
  }

  /* ------------------------------------------------------------ walkable + collision */

  /** Ground for the animator: flat streets and plaza. */
  ground() { return { y: 0, n: UP }; }

  inWalkable(x, z, pad = 0) {
    if (Math.hypot(x, z) < PLAZA_R - pad) return true;
    for (const a of STREET_ANGLES) {
      const c = Math.cos(a), s = Math.sin(a);
      const along = x * c + z * s, lat = -x * s + z * c;
      if (along > 12 && along < STREET_END - pad && Math.abs(lat) < STREET_HALF - pad) return true;
    }
    return false;
  }

  /** Push a circle (x,z,radius) out of obstacles and back into the walkable area. Mutates v. */
  resolve(v, radius = 0.28, ignoreBench = false) {
    for (let it = 0; it < 2; it++) {
      for (const o of this.obstacles) {
        if (ignoreBench && o.bench) continue;
        const dx = v.x - o.x, dz = v.z - o.z, d = Math.hypot(dx, dz), R = o.r + radius;
        if (d < R && d > 1e-6) { v.x = o.x + (dx / d) * R; v.z = o.z + (dz / d) * R; }
      }
      if (!this.inWalkable(v.x, v.z, radius)) {
        // nearest point of the plaza disc or a street
        let best = null, bd = Infinity;
        const r = Math.hypot(v.x, v.z), R = PLAZA_R - radius;
        if (r > 0) { const p = { x: (v.x / r) * R, z: (v.z / r) * R }; const d = Math.hypot(p.x - v.x, p.z - v.z); if (d < bd) { bd = d; best = p; } }
        for (const a of STREET_ANGLES) {
          const c = Math.cos(a), s = Math.sin(a);
          let along = v.x * c + v.z * s, lat = -v.x * s + v.z * c;
          along = Math.min(STREET_END - radius, Math.max(12, along)); lat = Math.max(-(STREET_HALF - radius), Math.min(STREET_HALF - radius, lat));
          const p = { x: along * c - lat * s, z: along * s + lat * c };
          if (!this.inWalkable(p.x, p.z, radius - 0.01)) continue;
          const d = Math.hypot(p.x - v.x, p.z - v.z); if (d < bd) { bd = d; best = p; }
        }
        if (best) { v.x = best.x; v.z = best.z; }
      }
    }
    return v;
  }

  /** Is the straight segment clear of obstacles (inflated) and inside the walkable area? */
  los(a, b, inflate = 0.35) {
    const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz;
    for (const o of this.obstacles) {
      const t = L2 > 0 ? Math.max(0, Math.min(1, ((o.x - a.x) * dx + (o.z - a.z) * dz) / L2)) : 0;
      const cx = a.x + dx * t - o.x, cz = a.z + dz * t - o.z;
      if (cx * cx + cz * cz < (o.r + inflate) ** 2) return false;
    }
    const n = Math.ceil(Math.sqrt(L2) / 0.8);
    for (let i = 1; i < n; i++) if (!this.inWalkable(a.x + (dx * i) / n, a.z + (dz * i) / n, 0.2)) return false;
    return true;
  }

  /* ------------------------------------------------------------ navigation */

  _buildNav() {
    const nodes = [];
    const add = (x, z, tag) => { nodes.push({ p: new THREE.Vector3(x, 0, z), tag, e: [] }); return nodes.length - 1; };
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; add(Math.cos(a) * 5.4, Math.sin(a) * 5.4, 'ring'); }
    for (let i = 0; i < 20; i++) { const a = ((i + 0.5) / 20) * Math.PI * 2; add(Math.cos(a) * 10.4, Math.sin(a) * 10.4, 'ring'); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; add(Math.cos(a) * 15.0, Math.sin(a) * 15.0, 'ring'); }
    for (const a of STREET_ANGLES) for (let d = 19; d < STREET_END; d += 6) add(Math.cos(a) * d, Math.sin(a) * d, 'street');
    for (const dr of this.doors) dr.node = add(dr.outside.x, dr.outside.z, 'door');
    // keep only nodes in open space
    this.nav = nodes.filter((n) => n.tag === 'door' || (this.inWalkable(n.p.x, n.p.z, 0.4) && this.obstacles.every((o) => Math.hypot(n.p.x - o.x, n.p.z - o.z) > o.r + 0.45)));
    for (const dr of this.doors) dr.node = this.nav.findIndex((n) => n.p.equals(dr.outside));
    const N = this.nav;
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const d = N[i].p.distanceTo(N[j].p);
      if (d < 8.5 && this.los(N[i].p, N[j].p)) { N[i].e.push([j, d]); N[j].e.push([i, d]); }
    }
  }

  _nearestNode(p) {
    let best = -1, bd = Infinity;
    this.nav.forEach((n, i) => { const d = n.p.distanceTo(p); if (d < bd && this.los(p, n.p, 0.25)) { bd = d; best = i; } });
    if (best < 0) this.nav.forEach((n, i) => { const d = n.p.distanceTo(p); if (d < bd) { bd = d; best = i; } });
    return best;
  }

  /** Path of points from a to b (A* over the graph, then string-pulled). */
  path(a, b) {
    if (this.los(a, b, 0.3)) return [b.clone()];
    const s = this._nearestNode(a), t = this._nearestNode(b), N = this.nav;
    const g = new Map([[s, 0]]), came = new Map(), open = new Set([s]);
    const h = (i) => N[i].p.distanceTo(N[t].p);
    while (open.size) {
      let cur = -1, bf = Infinity;
      for (const i of open) { const f = g.get(i) + h(i); if (f < bf) { bf = f; cur = i; } }
      if (cur === t) break;
      open.delete(cur);
      for (const [j, d] of N[cur].e) {
        const ng = g.get(cur) + d;
        if (ng < (g.get(j) ?? Infinity)) { g.set(j, ng); came.set(j, cur); open.add(j); }
      }
    }
    const pts = [b.clone()];
    let c = t;
    while (c !== undefined && c !== s) { pts.unshift(N[c].p.clone()); c = came.get(c); }
    pts.unshift(N[s].p.clone());
    // string pull
    const out = [];
    let from = a;
    let i = 0;
    while (i < pts.length) {
      let j = pts.length - 1;
      while (j > i && !this.los(from, pts[j], 0.3)) j--;
      out.push(pts[j]); from = pts[j]; i = j + 1;
    }
    return out;
  }

  /** A random open point on the plaza (for wandering). */
  randomPoint(rng) {
    for (let k = 0; k < 40; k++) {
      const a = rng.next() * Math.PI * 2, r = 4.6 + rng.next() * 11;
      const p = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      if (this.inWalkable(p.x, p.z, 0.6) && this.obstacles.every((o) => Math.hypot(p.x - o.x, p.z - o.z) > o.r + 0.6)) return p;
    }
    return new THREE.Vector3(0, 0, 6);
  }

  /* ------------------------------------------------------------ per frame */

  /**
   * reserve: Heartwell reserve 0..1; night: 0 day .. 1 night; hour: clock.
   */
  update(dt, { reserve, night, hour }) {
    this.time += dt;
    const h = this.heart;
    // on the last day the remaining glow drains with the last hundredth of the reserve
    const strength = 0.25 * Math.min(1, reserve * 100) + 0.75 * reserve;
    // the core breathes; spin slows as the reserve drains
    const beat = 0.85 + 0.15 * Math.sin(this.time * (1.2 + reserve)) + (reserve < 0.25 && Math.random() < 0.02 ? -0.5 : 0);
    this.flare = this.flare || 0;
    const last = Math.min(1, reserve * 100); // the final day: the ember goes out
    this.mat.core.emissiveIntensity = (0.5 + 1.1 * strength) * beat * last + this.flare * 2.5;
    h.light.intensity = (8 + 60 * night) * strength * beat + this.flare * 40;
    h.rings[0].rotation.y += dt * (0.35 * strength + this.flare * 1.5);
    if (this.winder.spin > 0) { this.winder.spin = Math.max(0, this.winder.spin - dt * 0.15); this.winder.wheel.rotation.x -= dt * 4 * Math.min(1, this.winder.spin * 3); }
    h.rings[1].rotation.x += dt * 0.5 * strength;
    h.rings[2].rotation.z += dt * 0.7 * strength;
    h.needle.rotation.z = Math.PI * 0.75 - reserve * Math.PI * 1.5;
    // lamps: on at dusk, dimmer and flickering as the reserve falls
    const lampOn = night > 0.15 ? Math.min(1, (night - 0.15) * 3) : 0;
    const flick = reserve < 0.3 ? (Math.random() < 0.04 ? 0.3 : 1) : 1;
    this.mat.bulb.emissiveIntensity = lampOn * (0.6 + 2.4 * strength) * flick;
    this.poolMat.opacity = lampOn * 0.55 * strength * flick;
    // individual lamps failing: a few seconds of stutter near their threshold, then dark
    this.lampsOut = 0;
    let dirty = false;
    for (let i = 0; i < this.lamps.length; i++) {
      const l = this.lamps[i];
      const margin = reserve - l.death;
      const lit = margin < 0 ? 0 : margin < 0.012 ? (Math.sin(this.time * 9 + l.phase * 7) > 0.3 ? 1 : 0.15) : 1;
      if (!lit) this.lampsOut++;
      if (lit !== l.lit) {
        l.lit = lit; dirty = true;
        l.bulb.material = lit === 1 ? this.mat.bulb : lit > 0 ? this.mat.bulbDim : this.mat.bulbDead;
        for (let v = 0; v < this.poolVerts; v++) this.poolColors.setXYZ(i * this.poolVerts + v, lit, lit, lit);
      }
    }
    if (dirty) this.poolColors.needsUpdate = true;
    this.mat.bulbDim.emissiveIntensity = this.mat.bulb.emissiveIntensity * 0.25;
    // windows: lit in the evening and early morning, dark in the small hours
    for (const w of this.windowMats) {
      let on = 0;
      if (w.type === 'home') on = (hour > 17.5 && hour < 23 + w.seed) || (hour > 5 && hour < 7 + w.seed) ? 1 : 0;
      else if (w.type === 'tavern') on = hour > 16 || hour < 1 ? 1 : 0;
      else if (w.type === 'watch') on = 1;
      else if (w.type === 'scenery') on = (hour > 18 && hour < 22 + w.seed * 2) ? 1 : 0;
      else on = hour > 7 && hour < 19 ? 0.6 : 0;
      const target = on * night * (0.5 + 0.9 * strength);
      w.mat.emissiveIntensity += (target - w.mat.emissiveIntensity) * Math.min(1, dt * 2);
    }
    // doors swing toward their wanted state
    for (const d of this.doors) {
      if (d.hold > 0) { d.hold -= dt; if (d.hold <= 0) d.want = 0; }
      d.open += Math.sign(d.want - d.open) * Math.min(Math.abs(d.want - d.open), dt * 1.4);
      d.hinge.rotation.y = -d.open * 1.15;
      d.knob.getWorldPosition(d.handle);
    }
  }
}
