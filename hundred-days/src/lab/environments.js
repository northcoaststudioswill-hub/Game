/**
 * Laboratory test environments and lighting.
 *
 * Every set exposes an analytic ground function so foot IK, stair tests and
 * the validator agree on exactly where the floor is, plus "stations"
 * (position + heading + contact surfaces + IK targets) for interaction tests.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const UP = new THREE.Vector3(0, 1, 0);

function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 4;
  return t;
}

let texCache = null;
function textures() {
  if (texCache) return texCache;
  const planks = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#7a5434'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const y = (i * h) / 8, hue = 24 + ((i * 37) % 9), l = 30 + ((i * 53) % 10);
      g.fillStyle = `hsl(${hue},38%,${l}%)`; g.fillRect(0, y, w, h / 8 - 2);
      g.globalAlpha = 0.12; g.strokeStyle = '#2a1a10';
      for (let k = 0; k < 14; k++) { g.beginPath(); const yy = y + Math.random() * (h / 8); g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + 4, w * 0.6, yy - 4, w, yy + 2); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = '#2a1a10'; g.fillRect(((i * 211) % w), y, 2, h / 8);
    }
  }, [3, 3]);
  const stone = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#9a8f80'; g.fillRect(0, 0, w, h);
    const n = 6;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const off = (r % 2) * (w / n / 2);
      const l = 52 + ((r * 7 + c * 13) % 12);
      g.fillStyle = `hsl(32,10%,${l}%)`;
      g.fillRect(c * (w / n) + off + 2, r * (h / n) + 2, w / n - 4, h / n - 4);
    }
  }, [4, 4]);
  const plaster = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#d9c9a8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(120,90,60,${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 8, 8); }
  }, [2, 2]);
  texCache = { planks, stone, plaster };
  return texCache;
}

const MATS = () => {
  const t = textures();
  return {
    floor: new THREE.MeshStandardMaterial({ map: t.planks, roughness: 0.75 }),
    stone: new THREE.MeshStandardMaterial({ map: t.stone, roughness: 0.9 }),
    plaster: new THREE.MeshStandardMaterial({ map: t.plaster, roughness: 0.95 }),
    wood: new THREE.MeshStandardMaterial({ color: '#6a4228', roughness: 0.6 }),
    darkwood: new THREE.MeshStandardMaterial({ color: '#3e2618', roughness: 0.55 }),
    brass: new THREE.MeshStandardMaterial({ color: '#c9a45c', roughness: 0.35, metalness: 0.9 }),
    linen: new THREE.MeshStandardMaterial({ color: '#e6dccb', roughness: 0.95 }),
    velvet: new THREE.MeshStandardMaterial({ color: '#6b1f2a', roughness: 0.8 }),
    iron: new THREE.MeshStandardMaterial({ color: '#3a3836', roughness: 0.5, metalness: 0.8 }),
  };
};

function box(w, h, d, m, x, y, z, parent) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  b.castShadow = b.receiveShadow = true;
  parent.add(b);
  return b;
}

/* ---------------------------------------------------------------- */

export function buildStage() {
  const m = MATS();
  const g = new THREE.Group();
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.5, 0.12, 64), m.floor);
  disk.position.y = -0.06; disk.receiveShadow = true;
  g.add(disk);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.025, 8, 96), m.brass);
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.0;
  g.add(ring);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: '#2e2622', roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.12; floor.receiveShadow = true;
  g.add(floor);
  return {
    name: 'Turntable stage', group: g,
    ground: (x, z) => ({ y: Math.hypot(x, z) < 2.45 ? 0 : -0.12, n: UP }),
    stations: { center: { pos: new THREE.Vector3(0, 0, 0), yaw: 0 } },
    focus: new THREE.Vector3(0, 1, 0),
  };
}

export function buildRoom() {
  const m = MATS();
  const g = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), m.floor);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  // back wall with a narrow doorway (0.9 m) and a hinged door
  const wallZ = -2.6;
  box(3.8, 2.9, 0.16, m.plaster, -2.35, 1.45, wallZ, g);
  box(3.8, 2.9, 0.16, m.plaster, 2.35, 1.45, wallZ, g);
  box(0.9, 0.7, 0.16, m.plaster, 0, 2.55, wallZ, g);
  box(0.08, 2.2, 0.2, m.darkwood, -0.49, 1.1, wallZ, g); box(0.08, 2.2, 0.2, m.darkwood, 0.49, 1.1, wallZ, g); box(1.06, 0.08, 0.2, m.darkwood, 0, 2.2, wallZ, g);
  const hinge = new THREE.Group(); hinge.position.set(-0.43, 0, wallZ + 0.02); g.add(hinge);
  const door = box(0.86, 2.14, 0.05, m.wood, 0.43, 1.07, 0, hinge);
  for (let i = 0; i < 3; i++) box(0.66, 0.5, 0.012, m.darkwood, 0.43, 0.45 + i * 0.62, 0.03, hinge);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 8), m.brass); knob.position.set(0.76, 1.0, 0.07); hinge.add(knob);
  // chair
  const chair = new THREE.Group(); chair.position.set(-1.6, 0, 0.2); g.add(chair);
  box(0.46, 0.05, 0.44, m.wood, 0, 0.44, 0, chair);
  box(0.46, 0.035, 0.44, m.velvet, 0, 0.475, 0, chair);
  for (const [x, z] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) box(0.04, 0.44, 0.04, m.darkwood, x, 0.22, z, chair);
  box(0.46, 0.55, 0.04, m.wood, 0, 0.76, -0.21, chair);
  // table
  const table = new THREE.Group(); table.position.set(0.4, 0, 0.2); g.add(table);
  box(1.2, 0.05, 0.7, m.wood, 0, 0.78, 0, table);
  for (const [x, z] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) box(0.06, 0.76, 0.06, m.darkwood, x, 0.38, z, table);
  box(0.16, 0.08, 0.12, m.brass, -0.3, 0.84, -0.1, table);
  // bed
  const bed = new THREE.Group(); bed.position.set(2.7, 0, 0.2); g.add(bed);
  box(1.0, 0.34, 2.1, m.darkwood, 0, 0.17, 0, bed);
  box(0.95, 0.14, 2.0, m.linen, 0, 0.41, 0, bed);
  box(1.0, 0.9, 0.08, m.darkwood, 0, 0.45, -1.06, bed);
  box(0.6, 0.08, 0.3, m.linen, 0, 0.52, -0.82, bed);
  // railing
  const rail = new THREE.Group(); rail.position.set(0, 0, 2.6); g.add(rail);
  box(3, 0.05, 0.06, m.brass, 0, 0.95, 0, rail);
  for (let i = -6; i <= 6; i++) box(0.03, 0.95, 0.03, m.iron, i * 0.24, 0.475, 0, rail);
  const knobWorld = new THREE.Vector3();
  return {
    name: 'Furniture room', group: g,
    ground: () => ({ y: 0, n: UP }),
    door: { hinge, knob, open: 0 },
    stations: {
      center: { pos: new THREE.Vector3(0, 0, 1.4), yaw: Math.PI },
      chair: { pos: new THREE.Vector3(-1.6, 0, 0.22), yaw: 0, seatY: 0.49 },
      table: { pos: new THREE.Vector3(0.4, 0, 0.82), yaw: Math.PI },
      bed: { pos: new THREE.Vector3(2.7, 0, 0.35), yaw: 0, surfaceY: 0.48 },
      door: { pos: new THREE.Vector3(0.25, 0, -1.95), yaw: Math.PI },
      rail: { pos: new THREE.Vector3(0, 0, 2.15), yaw: 0 },
    },
    targets: () => ({ handle: knob.getWorldPosition(knobWorld) }),
    focus: new THREE.Vector3(0, 1, 0),
  };
}

export function buildStairs() {
  const m = MATS();
  const g = new THREE.Group();
  const RISE = 0.16, RUN = 0.3, N = 6, Z0 = 0.4, W = 1.0;
  const topY = RISE * N, zTop = Z0 + RUN * N, zPlat = zTop + 1.0;
  const slopeA = 14 * Math.PI / 180, zEnd = zPlat + topY / Math.tan(slopeA);
  const ground = (x, z) => {
    if (z < Z0) return { y: 0, n: UP };
    if (z < zTop) return { y: RISE * Math.min(N, Math.floor((z - Z0) / RUN) + 1), n: UP };
    if (z < zPlat) return { y: topY, n: UP };
    if (z < zEnd) { const y = topY - (z - zPlat) * Math.tan(slopeA); return { y, n: new THREE.Vector3(0, Math.cos(slopeA), Math.sin(slopeA)) }; }
    return { y: 0, n: UP };
  };
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 20), m.stone);
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, -0.001, 4); fl.receiveShadow = true; g.add(fl);
  for (let i = 0; i < N; i++) box(W * 2, RISE * (i + 1), RUN, m.stone, 0, (RISE * (i + 1)) / 2, Z0 + RUN * i + RUN / 2, g);
  box(W * 2, topY, 1.0, m.stone, 0, topY / 2, zTop + 0.5, g);
  const len = (zEnd - zPlat) / Math.cos(slopeA);
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(W * 2, 0.1, len), m.floor);
  ramp.position.set(0, topY / 2 - 0.05 * Math.cos(slopeA), (zPlat + zEnd) / 2);
  ramp.rotation.x = slopeA; ramp.castShadow = ramp.receiveShadow = true; g.add(ramp);
  for (const sx of [-1, 1]) {
    for (let i = 0; i <= 12; i++) {
      const z = Z0 + (i / 12) * (zEnd - Z0);
      const y = ground(0, z).y;
      box(0.03, 0.9, 0.03, m.iron, sx * (W + 0.05), y + 0.45, z, g);
    }
  }
  return {
    name: 'Stairs and slope', group: g, ground,
    path: { z0: -1.5, z1: zEnd + 1.2 },
    stations: { center: { pos: new THREE.Vector3(0, 0, -1.5), yaw: 0 } },
    focus: new THREE.Vector3(0, 1, 2),
  };
}

export function buildPlaza() {
  const m = MATS();
  const g = new THREE.Group();
  const fl = new THREE.Mesh(new THREE.CircleGeometry(16, 64), m.stone);
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 0.5, 40), m.stone);
  basin.position.y = 0.25; basin.castShadow = basin.receiveShadow = true; g.add(basin);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.2, 16), m.brass);
  col.position.y = 1.1; col.castShadow = true; g.add(col);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), new THREE.MeshStandardMaterial({ color: '#2a1a08', emissive: '#ffb64a', emissiveIntensity: 2.2 }));
  orb.position.y = 2.4; g.add(orb);
  return {
    name: 'Plaza crowd', group: g,
    ground: () => ({ y: 0, n: UP }),
    stations: { center: { pos: new THREE.Vector3(0, 0, 4), yaw: Math.PI } },
    focus: new THREE.Vector3(0, 1.2, 0),
  };
}

export function buildDuet() {
  const s = buildStage();
  s.name = 'Two-character stage';
  s.stations = { a: { pos: new THREE.Vector3(0, 0, 0.5), yaw: Math.PI }, b: { pos: new THREE.Vector3(0, 0, -0.5), yaw: 0 }, center: { pos: new THREE.Vector3(0, 0, 0.5), yaw: Math.PI } };
  return s;
}

export const SETS = { stage: buildStage, room: buildRoom, stairs: buildStairs, duet: buildDuet, plaza: buildPlaza };

/* ---------------- lighting ---------------- */

function skyTex(top, bottom) {
  return canvasTex(4, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

export const LIGHTING = {
  atelier: { label: 'Atelier (warm studio)', sky: ['#4a3b30', '#1d1714'], env: 0.45, exposure: 1.05, hemi: ['#ffe9cf', '#3a2a20', 0.5], key: ['#ffe0b8', 2.6, [2.5, 4.2, 3]], rim: ['#9fc4ff', 1.4, [-3, 2.5, -3]], fill: ['#ffd2a0', 0.4, [-3, 1.5, 2]], fog: null },
  plaza: { label: 'Golden hour plaza', sky: ['#7fa6c9', '#f0c48a'], env: 0.6, exposure: 1.0, hemi: ['#bcd4ef', '#6b5038', 0.7], key: ['#ffc58a', 3.2, [-5, 3, 4]], rim: ['#ffe2b0', 0.8, [4, 3, -4]], fill: null, fog: ['#e8c9a0', 14, 40] },
  lamplit: { label: 'Lamplit interior', sky: ['#1a1310', '#0c0908'], env: 0.12, exposure: 1.15, hemi: ['#5a4030', '#120c08', 0.25], key: null, rim: ['#5a6a90', 0.5, [-3, 3, -3]], fill: null, lamps: [['#ffb060', 6, [1.4, 1.9, 1.2]], ['#ff9040', 3.5, [-1.6, 1.6, -0.8]]], fog: ['#120c08', 5, 16] },
  overcast: { label: 'Overcast north', sky: ['#a8b0b4', '#d6d6cf'], env: 0.7, exposure: 1.0, hemi: ['#e2e8ee', '#5a5550', 1.1], key: ['#f0f2f5', 1.0, [1, 6, 2]], rim: null, fill: null, fog: ['#c8ccc8', 12, 45] },
  failing: { label: 'Failing grid', sky: ['#0c1018', '#05060a'], env: 0.08, exposure: 1.2, hemi: ['#2a3550', '#05060a', 0.3], key: ['#8aa0d0', 0.7, [2, 4, 1]], rim: null, fill: null, lamps: [['#ffcf80', 3.5, [0.8, 2.2, 0.8]]], flicker: true, fog: ['#05060a', 4, 14] },
};

export class Lighting {
  constructor(renderer, scene) {
    this.renderer = renderer;
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);
    const pm = new THREE.PMREMGenerator(renderer);
    this.envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.shadowSize = 2048;
    this.t = 0;
  }
  apply(name, focus = new THREE.Vector3(0, 1, 0)) {
    const L = LIGHTING[name] || LIGHTING.atelier;
    this.current = name;
    while (this.group.children.length) { const c = this.group.children[0]; this.group.remove(c); c.dispose?.(); c.shadow?.map?.dispose(); }
    this.scene.background = skyTex(...L.sky);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = L.env;
    this.renderer.toneMappingExposure = L.exposure;
    this.scene.fog = L.fog ? new THREE.Fog(L.fog[0], L.fog[1], L.fog[2]) : null;
    const hemi = new THREE.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]);
    this.group.add(hemi);
    const dir = (spec, shadow) => {
      const d = new THREE.DirectionalLight(spec[0], spec[1]);
      d.position.set(...spec[2]).add(focus);
      d.target.position.copy(focus);
      this.group.add(d, d.target);
      if (shadow) {
        d.castShadow = true;
        d.shadow.mapSize.set(this.shadowSize, this.shadowSize);
        const s = d.shadow.camera; s.left = -3; s.right = 3; s.top = 3; s.bottom = -3; s.near = 0.5; s.far = 14;
        d.shadow.bias = -0.0004; d.shadow.normalBias = 0.02; d.shadow.radius = 3;
      }
      return d;
    };
    if (L.key) this.key = dir(L.key, true);
    if (L.rim) dir(L.rim, false);
    if (L.fill) dir(L.fill, false);
    this.lamps = [];
    for (const l of L.lamps || []) {
      const p = new THREE.PointLight(l[0], l[1], 9, 1.6);
      p.position.set(...l[2]);
      if (!L.key && this.lamps.length === 0) { p.castShadow = true; p.shadow.mapSize.set(1024, 1024); p.shadow.bias = -0.002; }
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: l[0] }));
      p.add(bulb);
      this.group.add(p);
      this.lamps.push({ light: p, base: l[1] });
    }
    this.flicker = !!L.flicker;
  }
  update(dt) {
    this.t += dt;
    if (this.flicker) for (const l of this.lamps) l.light.intensity = l.base * (Math.random() < 0.05 ? 0.2 : 0.85 + 0.15 * Math.sin(this.t * 13));
  }
}
