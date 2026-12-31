// Ambient life: the things that make the valley feel inhabited without asking anything of the player.
// Drifting clouds, bird flocks wheeling overhead, sparrows / pigeons / gulls that peck about and scatter when
// you run at them, butterflies by day, fireflies and floating seeds, chimney smoke and fish leaping offshore.
// Also drives the ground-cover carpet (wind + what pushes the grass aside).
import { WORLD } from './layout.js';
import * as THREE from 'three';
import { clamp, lerp, smoothstep, dist, TAU } from '../core/util.js';
import { col, M } from '../render/materials.js';

const rand = (a, b) => a + Math.random() * (b - a);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

// ------------------------------------------------------------------ geometry
function bake(parts) {
  parts = parts.map(([g, c, up]) => [g.index ? g.toNonIndexed() : g, c, up]);
  let n = 0; for (const [g] of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), C = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
  for (const [g, c, up] of parts) {
    const gg = g.index ? g.toNonIndexed() : g, k = gg.attributes.position.count;
    P.set(gg.attributes.position.array, o * 3); N.set(gg.attributes.normal.array, o * 3);
    for (let i = 0; i < k; i++) { C[(o + i) * 3] = c[0]; C[(o + i) * 3 + 1] = c[1]; C[(o + i) * 3 + 2] = c[2]; if (up) { N[(o + i) * 3] = 0; N[(o + i) * 3 + 1] = 1; N[(o + i) * 3 + 2] = 0; } }
    o += k;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.computeBoundingSphere(); return g;
}
const wingGeo = (span, chord, sweep) => {
  // a flat wing per side in the XZ plane; |x| is how far the vertex folds when it flaps
  const g = new THREE.BufferGeometry();
  const v = [];
  for (const s of [-1, 1]) v.push(0, 0, -chord * 0.5, s * span, 0, sweep, 0, 0, chord * 0.5, s * span, 0, sweep, s * span * 0.7, 0, sweep + chord * 0.55, 0, 0, chord * 0.5);
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
};
function birdGeo() {
  const body = new THREE.IcosahedronGeometry(0.11, 1); body.scale(0.8, 0.75, 1.5);
  const head = new THREE.IcosahedronGeometry(0.075, 1); head.translate(0, 0.07, -0.16);
  const beak = new THREE.ConeGeometry(0.025, 0.08, 4); beak.rotateX(-Math.PI / 2); beak.translate(0, 0.06, -0.25);
  const tail = new THREE.ConeGeometry(0.06, 0.16, 3); tail.rotateX(Math.PI / 2); tail.scale(1.4, 0.3, 1); tail.translate(0, 0.01, 0.2);
  return bake([[body, [1, 1, 1]], [head, [1, 1, 1]], [beak, [1.6, 1.1, 0.35]], [tail, [0.8, 0.8, 0.8]], [wingGeo(0.34, 0.16, 0.06), [0.86, 0.86, 0.88], true]]);
}
function butterflyGeo() {
  const g = new THREE.BufferGeometry(), v = [];
  for (const s of [-1, 1]) { // fore + hind wing, two rounded-ish fans each side
    v.push(0, 0, -0.02, s * 0.13, 0, -0.1, s * 0.16, 0, -0.01, 0, 0, -0.02, s * 0.16, 0, -0.01, s * 0.06, 0, 0.02);
    v.push(0, 0, 0.0, s * 0.1, 0, 0.03, s * 0.08, 0, 0.11, 0, 0, 0.0, s * 0.08, 0, 0.11, 0, 0, 0.05);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  const body = new THREE.CapsuleGeometry(0.012, 0.09, 2, 4); body.rotateX(Math.PI / 2);
  return bake([[g, [1, 1, 1], true], [body, [0.25, 0.22, 0.28]]]);
}
function fishGeo() {
  const b = new THREE.IcosahedronGeometry(0.12, 1); b.scale(0.45, 0.8, 1.6);
  const t = new THREE.ConeGeometry(0.1, 0.14, 3); t.rotateX(Math.PI / 2); t.scale(0.3, 1.2, 1); t.translate(0, 0, 0.22);
  return bake([[b, [1, 1, 1]], [t, [0.85, 0.85, 0.9]]]);
}
function cloudGeo(seed) {
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const parts = [], n = 5 + Math.floor(rnd() * 5), L = 26 + rnd() * 30;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1), rad = (9 + rnd() * 9) * (1 - Math.abs(t - 0.5) * 0.9);
    const s = new THREE.IcosahedronGeometry(rad, 2); s.scale(1, 0.72, 0.9);
    s.translate((t - 0.5) * L, rad * 0.25 + rnd() * 3, (rnd() - 0.5) * 10); parts.push([s, [1, 1, 1]]);
  }
  const base = new THREE.IcosahedronGeometry(1, 2); base.scale(L * 0.46, 4.2, L * 0.24); base.translate(0, 0.6, 0); parts.push([base, [0.92, 0.92, 0.95]]); // a rounded underside (a flat disc's rim showed as white facets)
  return bake(parts);
}

/** Flapping critters: one instanced mesh, wings fold about the body axis in the vertex shader. */
function critterMesh(geo, n, parent) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
  const u = { time: { value: 0 } };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.time = u.time;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float time; attribute vec3 flap;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float ax = abs(transformed.x);
          if (ax > 0.03) { float a = flap.x * (sin(time * flap.y + flap.z) * 0.62 + 0.38);
            transformed.y += ax * sin(a); transformed.x = sign(transformed.x) * ax * cos(a); } }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  mat.customProgramCacheKey = () => 'wbCritter';
  const m = new THREE.InstancedMesh(geo, mat, n);
  m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  const flap = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); flap.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('flap', flap);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; m.count = 0;
  parent.add(m);
  return { mesh: m, u, flap, n };
}

// ------------------------------------------------------------------ places where ground birds gather
const ROOSTS = [
  // [x, z, spread, kind] kinds: sparrow, pigeon, gull
  [6, 10, 13, 'pigeon'], [-14, 30, 6, 'sparrow'], [-20, 52, 8, 'sparrow'], [30, -12, 5, 'sparrow'], [-118, 48, 14, 'sparrow'],
  [-10, 112, 10, 'gull'], [30, 104, 6, 'gull'], [70, 126, 7, 'gull'], [116, 56, 6, 'sparrow'], [96, -30, 8, 'sparrow'], [-160, -110, 10, 'sparrow'],
];
const BIRD_COL = { sparrow: ['#B9785A', '#A47658', '#C69A72'], pigeon: ['#8B93A6', '#9CA3B2', '#B4ADA0'], gull: ['#FAF6EE', '#F4EBD6'], sky: ['#3A3A40', '#5B6878'] };
const FLY_COLS = ['butter', 'coral', 'sky', 'lilac', 'white', 'mustard', 'mint'];

export class Life {
  constructor(game) {
    this.g = game; this.t = 0;
    this.root = new THREE.Group(); this.root.name = 'life'; game.scene.add(this.root);
    this.birds = critterMesh(birdGeo(), 140, this.root);
    this.flies = critterMesh(butterflyGeo(), 40, this.root);
    this.fishM = critterMesh(fishGeo(), 4, this.root);
    this.flock = []; this.groups = []; this.butterflies = []; this.jumps = []; this.puffs = [];
    this.initFlocks(); this.initClouds(); this.initMotes(); this.initSmoke(); this.initFountain(); this.initBoats();
    this.ringGeo = new THREE.TorusGeometry(1, 0.05, 4, 28); this.ringGeo.rotateX(Math.PI / 2);
    this.ringMat = new THREE.MeshBasicMaterial({ color: '#F4EBD6', transparent: true, opacity: 0.8, depthWrite: false });
    this.nextJump = 3;
  }
  // ---------------------------------------------------------------- sky
  initClouds() {
    const mat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 1, metalness: 0, emissive: '#B8C4D0', emissiveIntensity: 0.35, fog: false, flatShading: false });
    this.cloudMat = mat; this.clouds = [];
    const geos = [1, 2, 3, 4, 5].map((s) => cloudGeo(s * 977));
    this.cloudMeshes = geos.map((g) => { const im = new THREE.InstancedMesh(g, mat, 6); im.frustumCulled = false; im.castShadow = false; im.count = 0; this.root.add(im); return im; });
    for (let i = 0; i < 26; i++) {
      const s = rand(1.2, 2.4), a = rand(0, TAU), d = rand(250, 780);
      this.clouds.push({ shape: i % geos.length, position: new THREE.Vector3(Math.cos(a) * d, rand(62, 110), Math.sin(a) * d), rot: rand(-0.3, 0.3), scale: new THREE.Vector3(s, s * rand(0.8, 1.1), s), rank: Math.random(), visible: true });
    }
  }
  updateClouds(dt, wx, night, hour, viewers) {
    const cover = clamp(0.55 + wx.cloud * 0.45, 0, 1), drift = 2.5 + wx.rain * 4;
    const cx = viewers[0].x, cz = viewers[0].z;
    for (const c of this.clouds) {
      // drift east; wrap around the players so the sky stays full wherever they roam
      c.position.x += drift * dt;
      if (c.position.x - cx > 800) c.position.x -= 1600; else if (c.position.x - cx < -800) c.position.x += 1600;
      if (c.position.z - cz > 800) c.position.z -= 1600; else if (c.position.z - cz < -800) c.position.z += 1600;
      c.visible = c.rank < cover;
    }
    for (const im of this.cloudMeshes) im.count = 0;
    for (const c of this.clouds) {
      if (!c.visible) continue; const im = this.cloudMeshes[c.shape];
      _q.setFromAxisAngle(_v.set(0, 1, 0), c.rot); _m.compose(c.position, _q, c.scale); im.setMatrixAt(im.count++, _m);
    }
    for (const im of this.cloudMeshes) im.instanceMatrix.needsUpdate = true;
    // overcast greys them; dusk and dawn warm them a little; night dims them to slate
    const dusk = Math.max(smoothstep(17, 19, hour) * (1 - smoothstep(19.5, 21, hour)), smoothstep(5, 6.5, hour) * (1 - smoothstep(7, 9, hour)));
    const K = this._cc || (this._cc = [col('#9AA3AE'), col('#F3B9A0'), col('#3A4466')]);
    _c.set('#FFFFFF').lerp(K[0], wx.cloud * 0.6 + wx.rain * 0.25).lerp(K[1], dusk * 0.45).lerp(K[2], night * 0.85);
    this.cloudMat.color.copy(_c); this.cloudMat.emissive.copy(_c).multiplyScalar(0.55); this.cloudMat.emissiveIntensity = lerp(0.45, 0.25, night);
  }
  // ---------------------------------------------------------------- birds
  initFlocks() {
    for (let f = 0; f < 3; f++) {
      const fl = { cx: 0, cz: 0, a: rand(0, TAU), r: rand(45, 80), h: rand(26, 44), w: rand(0.1, 0.16) * (f % 2 ? 1 : -1), n: 5 + f * 2, birds: [] };
      for (let i = 0; i < fl.n; i++) fl.birds.push({ off: new THREE.Vector3((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.6, rand(-0.6, 0.6), Math.ceil(i / 2) * 1.5), ph: rand(0, TAU), pos: new THREE.Vector3(), col: BIRD_COL.sky[i % 2] });
      this.flock.push(fl);
    }
  }
  spawnGroup(roost) {
    const [x, z, spread, kind] = roost, H = this.g.world.height, n = kind === 'gull' ? 4 : kind === 'pigeon' ? 7 : 5;
    const grp = { roost, kind, birds: [], state: 'ground', away: 0 };
    for (let i = 0; i < n; i++) {
      const p = this.landSpot(roost);
      grp.birds.push({ pos: new THREE.Vector3(p.x, H(p.x, p.z), p.z), vel: new THREE.Vector3(), yaw: rand(0, TAU), hop: 0, hopT: rand(0.2, 2), peck: 0, flap: 0, col: BIRD_COL[kind][i % BIRD_COL[kind].length], mode: 'ground', target: null, ph: rand(0, TAU) });
    }
    return grp;
  }
  landSpot(roost) {
    const [x, z, spread] = roost, w = this.g.world;
    for (let k = 0; k < 12; k++) {
      const a = rand(0, TAU), r = Math.sqrt(Math.random()) * spread, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (w.height(px, pz) > 0.6 && !w.ground.blocked(px, pz)) return { x: px, z: pz };
      if (roost[3] === 'pigeon' && w.height(px, pz) > 0.6) return { x: px, z: pz };
    }
    return { x, z };
  }
  /** Sitting quietly (or standing very still): birds and butterflies stop minding you. */
  calm(p) { return p && p.loc === 'world' && (p.emote === 'bench' || p.emote === 'sit' || (p.mode === 'foot' && (p.idleT || 0) > 4 && !p.emote)); }
  threats(out) {
    out.length = 0; const g = this.g;
    for (const p of g.players) if (p && p.loc === 'world') { const sp = p.vel ? Math.hypot(p.vel.x, p.vel.z) : 0; out.push({ x: p.pos.x, z: p.pos.z, r: p.mode === 'vehicle' ? 11 : sp > 5 ? 6.5 : this.calm(p) ? 0.7 : 3.6 }); }
    for (const v of g.vehicles.list) if (v.occ && v.occ[0] && Math.abs(v.speed) > 2) out.push({ x: v.x, z: v.z, r: 10 });
    if (g.roadLife) for (const b of g.roadLife.blasts) out.push(b); // a horn
    // residents walking right through a flock, and pets – a dog at a run clears the plaza
    if (g.npcs) for (const n of g.npcs.list) if (n.visible && n.loc === 'world' && n.lod === 0 && n.speed > 0.5) out.push({ x: n.pos.x, z: n.pos.z, r: 1.4 });
    if (g.pets) for (const p of g.pets.list) if (p.loc === 'world' && p.view && p.view.root.visible) out.push({ x: p.pos.x, z: p.pos.z, r: p.rec.look.kind === 'cat' ? (p.state === 'pounce' ? 3 : p.goal && p.goal.state === 'stalk' ? 0.45 : 1.6) : p.chaseT > 0 ? 3.2 : 2.2 });
    return out;
  }
  updateBirds(dt, viewers, night) {
    const g = this.g, H = g.world.height, B = this.birds, threats = this.threats(this._th || (this._th = []));
    let n = 0;
    const put = (pos, yaw, pitch, scale, colr, amp, freq, ph) => {
      if (n >= B.n) return;
      _e.set(pitch, yaw, 0); _q.setFromEuler(_e); _m.compose(pos, _q, _s.set(scale, scale, scale));
      B.mesh.setMatrixAt(n, _m); B.mesh.setColorAt(n, _c.set(colr)); B.flap.setXYZ(n, amp, freq, ph); n++;
    };
    // flocks wheel around the viewers' middle (lagging behind, so they drift across the sky)
    const cx = viewers.reduce((a, p) => a + p.x, 0) / viewers.length, cz = viewers.reduce((a, p) => a + p.z, 0) / viewers.length;
    if (night < 0.7) for (const fl of this.flock) {
      if (!fl.init) { fl.cx = cx + rand(-40, 40); fl.cz = cz + rand(-40, 40); fl.init = true; }
      fl.cx = lerp(fl.cx, cx, dt * 0.04); fl.cz = lerp(fl.cz, cz, dt * 0.04); fl.a += fl.w * dt;
      const hx = fl.cx + Math.cos(fl.a) * fl.r, hz = fl.cz + Math.sin(fl.a) * fl.r * 0.7, hy = Math.max(H(hx, hz), 0) + fl.h + Math.sin(this.t * 0.3 + fl.r) * 4;
      const vx = -Math.sin(fl.a) * fl.w, vz = Math.cos(fl.a) * 0.7 * fl.w, yaw = Math.atan2(-vx, -vz);
      const glide = Math.sin(this.t * 0.7 + fl.r) > 0.2;
      for (const b of fl.birds) {
        _v.copy(b.off).applyAxisAngle(_s.set(0, 1, 0), yaw); b.pos.set(hx + _v.x, hy + _v.y + Math.sin(this.t * 1.3 + b.ph) * 0.4, hz + _v.z);
        put(b.pos, yaw, 0, 2.2, b.col, glide ? 0.15 : 1.0, 9, b.ph);
      }
    }
    // ground birds at roosts near the viewers
    for (const roost of this.extraRoosts ? ROOSTS.concat(this.extraRoosts) : ROOSTS) {
      const near = viewers.some((p) => dist(p.x, p.z, roost[0], roost[1]) < 70);
      let grp = this.groups.find((q) => q.roost === roost);
      if (!near || (night > 0.6 && roost[3] !== 'gull')) { if (grp) this.groups.splice(this.groups.indexOf(grp), 1); continue; }
      if (!grp) { grp = this.spawnGroup(roost); this.groups.push(grp); }
      if (grp.state === 'away') { grp.away -= dt; if (grp.away <= 0 && !threats.some((t) => dist(t.x, t.z, roost[0], roost[1]) < roost[2] + 6)) this.returnGroup(grp); continue; }
      const s = grp.kind === 'gull' ? 1.45 : grp.kind === 'pigeon' ? 1.15 : 0.8;
      let alive = 0;
      for (const b of grp.birds) {
        if (b.mode === 'ground') {
          // startle: anything big coming close scatters the whole group
          if (threats.some((t) => dist(t.x, t.z, b.pos.x, b.pos.z) < t.r)) { this.scatter(grp, threats); break; }
          b.hopT -= dt; b.peck = Math.max(0, b.peck - dt);
          if (b.hopT <= 0) {
            b.hopT = rand(0.4, 2.2);
            if (Math.random() < 0.45) b.peck = 0.35;
            else {
              const cp = grp.kind !== 'gull' && g.players.find((q) => this.calm(q) && dist(q.pos.x, q.pos.z, roost[0], roost[1]) < roost[2] + 7), cd = cp ? dist(cp.pos.x, cp.pos.z, b.pos.x, b.pos.z) : 0;
              if (cp && cd > 1.3 && Math.random() < 0.6) { b.yaw = Math.atan2(-(cp.pos.x - b.pos.x), -(cp.pos.z - b.pos.z)) + rand(-0.5, 0.5); if (cd < 3.5) this.birdFriend(cp, grp); }
              else b.yaw += rand(-1.4, 1.4);
              const d = grp.kind === 'pigeon' ? 0.5 : 0.3; const nx = b.pos.x - Math.sin(b.yaw) * d, nz = b.pos.z - Math.cos(b.yaw) * d;
              if (dist(nx, nz, roost[0], roost[1]) < roost[2] + (cp ? 8 : 2) && !g.world.ground.blocked(nx, nz) && (!cp || dist(nx, nz, cp.pos.x, cp.pos.z) > 1.05)) { b.hop = 0.22; b.from = b.pos.clone(); b.to = new THREE.Vector3(nx, 0, nz); }
            }
          }
          if (b.hop > 0) { b.hop -= dt; const t = 1 - b.hop / 0.22; b.pos.x = lerp(b.from.x, b.to.x, t); b.pos.z = lerp(b.from.z, b.to.z, t); }
          const gy = grp.kind === 'pigeon' && dist(b.pos.x, b.pos.z, 6, 10) < 15.4 ? 4.15 : H(b.pos.x, b.pos.z);
          b.pos.y = gy + (b.hop > 0 ? Math.sin((1 - b.hop / 0.22) * Math.PI) * 0.1 : 0);
          put(b.pos, b.yaw, b.peck > 0 ? -0.6 * Math.sin(b.peck / 0.35 * Math.PI) : 0, s, b.col, 0, 0, 0);
          alive++;
        } else if (b.mode === 'flee') {
          b.vel.y += dt * 2.5; b.pos.addScaledVector(b.vel, dt); b.t -= dt;
          put(b.pos, Math.atan2(-b.vel.x, -b.vel.z), 0.4, s, b.col, 1.25, 17, b.ph);
          if (b.t <= 0) b.mode = 'gone'; else alive++;
        } else if (b.mode === 'land') {
          b.t += dt / b.dur; const t = Math.min(1, b.t), e = 1 - (1 - t) * (1 - t);
          b.pos.lerpVectors(b.from, b.to, e); b.pos.y = lerp(b.from.y, b.to.y, e) + Math.sin(t * Math.PI) * 1.2;
          b.yaw = Math.atan2(-(b.to.x - b.from.x), -(b.to.z - b.from.z));
          put(b.pos, b.yaw, t < 0.85 ? 0.25 : 0, s, b.col, t < 0.9 ? 1.0 : 0.3, 15, b.ph);
          if (t >= 1) { b.mode = 'ground'; b.hopT = rand(0.3, 1.5); }
          alive++;
        }
      }
      if (grp.state === 'flee' && !alive) { grp.state = 'away'; grp.away = rand(18, 40); }
    }
    B.mesh.count = n; B.mesh.instanceMatrix.needsUpdate = true; if (n) { B.mesh.instanceColor.needsUpdate = true; B.flap.needsUpdate = true; }
  }
  birdFriend(p, grp) {
    const g = this.g, k = 'birds' + p.slot; this.daily = this.daily || {};
    if (this.daily[k] === g.state.day) return; this.daily[k] = g.state.day;
    g.toast(p, grp.kind === 'pigeon' ? '🕊️ The pigeons edge closer while you sit still. One looks right at you.' : '🐦 The little birds hop right up to your feet.');
  }
  scatter(grp, threats) {
    grp.state = 'flee';
    const t = threats.reduce((a, b) => (dist(b.x, b.z, grp.roost[0], grp.roost[1]) < dist(a.x, a.z, grp.roost[0], grp.roost[1]) ? b : a));
    for (const b of grp.birds) {
      const dx = b.pos.x - t.x, dz = b.pos.z - t.z, d = Math.hypot(dx, dz) || 1, a = Math.atan2(dz, dx) + rand(-0.7, 0.7), sp = rand(5, 8);
      b.mode = 'flee'; b.t = rand(3.5, 5.5); b.vel.set(Math.cos(a) * sp, rand(3, 5), Math.sin(a) * sp);
    }
    this.g.audio.sfx && this.g.audio.sfx('flutter', { x: grp.roost[0], y: 0, z: grp.roost[1] });
  }
  returnGroup(grp) {
    grp.state = 'ground';
    const H = this.g.world.height;
    for (const b of grp.birds) {
      const p = this.landSpot(grp.roost), a = rand(0, TAU);
      b.mode = 'land'; b.t = 0; b.dur = rand(2.5, 4);
      b.to = new THREE.Vector3(p.x, H(p.x, p.z), p.z); b.from = new THREE.Vector3(p.x + Math.cos(a) * 25, b.to.y + 16, p.z + Math.sin(a) * 25); b.pos.copy(b.from);
    }
  }
  // ---------------------------------------------------------------- butterflies
  updateButterflies(dt, viewers, active) {
    const g = this.g, w = g.world, F = this.flies;
    const want = active ? 26 : 0;
    // respawn ones that wandered far from everyone
    for (let i = this.butterflies.length - 1; i >= 0; i--) { const b = this.butterflies[i]; if (!viewers.some((p) => dist(p.x, p.z, b.ax, b.az) < 42) || (!active && Math.random() < dt * 0.6)) this.butterflies.splice(i, 1); }
    let tries = 0;
    while (this.butterflies.length < want && tries++ < 20) {
      const v = viewers[Math.floor(Math.random() * viewers.length)], a = rand(0, TAU), r = rand(4, 30), x = v.x + Math.cos(a) * r, z = v.z + Math.sin(a) * r;
      if (w.terrain.grassAt(x, z) < 0.5 || w.height(x, z) < 1 || w.ground.blocked(x, z)) continue;
      this.butterflies.push({ ax: x, az: z, ph: rand(0, 100), sp: rand(0.6, 1.1), col: FLY_COLS[Math.floor(Math.random() * FLY_COLS.length)], pos: new THREE.Vector3(x, w.height(x, z) + 1, z), yaw: 0, rest: 0 });
    }
    // stand still in the meadow long enough and one comes to rest on your head
    this.perch = this.perch || [null, null];
    for (const p of g.players) {
      if (!p) continue; const cur = this.perch[p.slot];
      if (cur && (!this.butterflies.includes(cur) || !cur.perch)) this.perch[p.slot] = null;
      if (this.perch[p.slot] || !active || !this.calm(p) || (p.idleT || 0) < 7 && !p.emote) continue;
      let best = null, bd = 12; for (const b of this.butterflies) { if (b.perch) continue; const d = dist(b.ax, b.az, p.pos.x, p.pos.z); if (d < bd) { bd = d; best = b; } }
      if (best) { best.perch = { p, t: 0, from: best.pos.clone() }; this.perch[p.slot] = best; }
    }
    let n = 0;
    for (const b of this.butterflies) {
      if (b.perch) {
        const P = b.perch, q = P.p; P.t += dt;
        if (!q || q.loc !== 'world' || !this.calm(q) || P.t > 45) { b.ax = b.pos.x; b.az = b.pos.z; b.perch = null; if (q) this.perch[q.slot] = null; }
        else {
          q.ch.J.head.getWorldPosition(_v); _v.y += 0.46;
          const k = Math.min(1, P.t / 2.6), e = k * k * (3 - 2 * k);
          b.pos.lerpVectors(P.from, _v, e); b.pos.y += Math.sin(k * Math.PI) * 0.6 + (k < 1 ? Math.sin(P.t * 9) * 0.05 : 0);
          b.yaw = k < 1 ? Math.atan2(-(_v.x - P.from.x), -(_v.z - P.from.z)) : q.yaw + 0.6;
          if (k >= 1 && !P.told) { P.told = true; const D = this.daily || (this.daily = {}), key = 'fly' + q.slot; if (D[key] !== g.state.day) { D[key] = g.state.day; g.toast(q, '🦋 A butterfly settles on your head. Hold still…'); } }
          _e.set(0, b.yaw, 0); _q.setFromEuler(_e); _m.compose(b.pos, _q, _s.set(1.2, 1.2, 1.2));
          F.mesh.setMatrixAt(n, _m); F.mesh.setColorAt(n, _c.set(col(b.col))); F.flap.setXYZ(n, k < 1 ? 1.25 : 0.55, k < 1 ? 16 : 2.2, b.ph); n++;
          continue;
        }
      }
      b.ph += dt * b.sp;
      b.ax += Math.sin(b.ph * 0.31) * dt * 0.6; b.az += Math.cos(b.ph * 0.27) * dt * 0.6;
      const x = b.ax + Math.sin(b.ph * 1.3) * 1.6 + Math.sin(b.ph * 3.1) * 0.3, z = b.az + Math.cos(b.ph * 1.1) * 1.4 + Math.cos(b.ph * 2.7) * 0.3;
      const y = w.height(x, z) + 0.55 + (Math.sin(b.ph * 0.9) * 0.5 + 0.5) * 1.1 + Math.abs(Math.sin(b.ph * 7)) * 0.12;
      const dx = x - b.pos.x, dz = z - b.pos.z; if (dx * dx + dz * dz > 1e-6) b.yaw = Math.atan2(-dx, -dz);
      b.pos.set(x, y, z);
      // players walking close make them dart away
      for (const p of g.players) if (p && p.loc === 'world') { const d = dist(p.pos.x, p.pos.z, b.ax, b.az); if (d < 1.8) { b.ax += (b.ax - p.pos.x) / (d || 1) * dt * 4; b.az += (b.az - p.pos.z) / (d || 1) * dt * 4; } }
      _e.set(0, b.yaw, Math.sin(b.ph * 5) * 0.2); _q.setFromEuler(_e); _m.compose(b.pos, _q, _s.set(1.0, 1.0, 1.0));
      F.mesh.setMatrixAt(n, _m); F.mesh.setColorAt(n, _c.set(col(b.col))); F.flap.setXYZ(n, 1.25, 16 + (n % 5), b.ph * 3); n++;
    }
    F.mesh.count = n; F.mesh.instanceMatrix.needsUpdate = true; if (n) { F.mesh.instanceColor.needsUpdate = true; F.flap.needsUpdate = true; }
  }
  // ---------------------------------------------------------------- motes: drifting seeds by day, fireflies at night
  initMotes() {
    const N = 320, base = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) seed[i] = Math.random();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(base, 3)); geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    this.moteU = { time: { value: 0 }, night: { value: 0 }, show: { value: 1 }, px: { value: 300 }, tint: { value: new THREE.Color(1, 0.97, 0.88) }, season: { value: 0 } };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.moteU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float time, night, px, season; attribute float seed; varying float vA; varying float vN;
        void main(){ vec3 p = position; float t = time * (0.25 + seed * 0.3) + seed * 60.0;
          p += vec3(sin(t * 1.3) * 1.2 + time * 0.25 * (1.0 - night), sin(t * 0.9 + seed * 9.0) * 0.6, cos(t * 1.1) * 1.2);
          p.y -= season * (1.0 - night) * mod(time * (0.35 + seed * 0.3) + seed * 7.0, 3.0); // petals, leaves and flakes drift down
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          float blink = smoothstep(0.2, 0.9, sin(time * (1.2 + seed * 1.6) + seed * 40.0));
          vN = night; vA = mix(mix(0.28, 0.75, season) * step(0.72 - season * 0.3, seed), blink, night);
          gl_PointSize = mix(mix(0.055, 0.1, season), 0.13, night) * px / -mv.z; }`,
      fragmentShader: `uniform float show; uniform vec3 tint; varying float vA; varying float vN;
        void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d); float a = smoothstep(0.5, 0.0, r);
          vec3 c = mix(tint, vec3(0.78, 1.0, 0.45), vN);
          gl_FragColor = vec4(c * a * vA * show, 1.0); }`,
    });
    this.motes = new THREE.Points(geo, mat); this.motes.frustumCulled = false; this.root.add(this.motes);
    this.moteCentres = [];
  }
  updateMotes(dt, viewers, night, rain) {
    const U = this.moteU; U.time.value = this.t; U.night.value = night; U.px.value = this.g.H || 720;
    U.show.value = lerp(U.show.value, rain > 0.3 ? 0 : 1, Math.min(1, dt));
    const S = this.g.seasons; if (S) { U.season.value = clamp(S.moteAmt, 0, 1); U.tint.value.setRGB(...(S.moteAmt > 0.3 ? S.mote : [1, 0.97, 0.88])); }
    const moved = viewers.length !== this.moteCentres.length || viewers.some((p, i) => dist(p.x, p.z, this.moteCentres[i].x, this.moteCentres[i].z) > 14);
    if (!moved) return;
    this.moteCentres = viewers.map((p) => ({ x: p.x, z: p.z }));
    const w = this.g.world, a = this.motes.geometry.attributes.position, N = a.count;
    for (let i = 0; i < N; i++) {
      const v = viewers[i % viewers.length], r = Math.sqrt(Math.random()) * 30, t = rand(0, TAU), x = v.x + Math.cos(t) * r, z = v.z + Math.sin(t) * r;
      const gh = w.height(x, z); a.setXYZ(i, x, gh < 0.8 ? -50 : gh + rand(0.4, 2.6), z);
    }
    a.needsUpdate = true;
  }
  // ---------------------------------------------------------------- chimney smoke
  initSmoke() {
    this.smokeMat = new THREE.MeshStandardMaterial({ color: '#EDE8E2', roughness: 1, transparent: true, opacity: 0.62, depthWrite: false });
    this.smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 1), this.smokeMat, 120);
    this.smoke.frustumCulled = false; this.smoke.castShadow = false; this.smoke.count = 0; this.root.add(this.smoke);
    this.chimneys = [];
  }
  findChimneys() {
    const out = [];
    for (const b of Object.values(this.g.world.buildings)) {
      const c = b.def.cfg; if (!c.chimney) continue;
      const lx = c.w * 0.28, lz = -c.d * 0.2, r = b.def.rot, co = Math.cos(r), si = Math.sin(r);
      out.push({ id: b.def.id, x: b.def.x + lx * co + lz * si, y: b.y + b.height + 2.45, z: b.def.z - lx * si + lz * co, t: rand(0, 1) });
    }
    return out;
  }
  updateSmoke(dt, viewers, wx) {
    if (!this.chimneys.length || this.chimneys.stale) { this.chimneys = this.findChimneys(); }
    const live = this.chimneys.filter((c) => viewers.some((p) => dist(p.x, p.z, c.x, c.z) < 140));
    // keep a pool of puffs; each chimney emits one every ~0.7 s
    for (const c of live) {
      c.t -= dt; if (c.t > 0) continue; c.t = rand(0.55, 0.9);
      if (this.puffs.length >= 120) continue;
      this.puffs.push({ position: new THREE.Vector3(c.x + rand(-0.1, 0.1), c.y, c.z + rand(-0.1, 0.1)), age: 0, life: rand(3.5, 5) });
    }
    const wind = 0.6 + wx.rain * 1.4;
    let n = 0;
    for (let i = this.puffs.length - 1; i >= 0; i--) {
      const p = this.puffs[i]; p.age += dt; const t = p.age / p.life;
      if (t >= 1) { this.puffs.splice(i, 1); continue; }
      p.position.y += dt * (1.1 - t * 0.5); p.position.x += dt * wind; p.position.z += dt * wind * 0.3;
      const sc = Math.max(0.01, (0.35 + t * 1.5) * (t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1) * (t < 0.12 ? t / 0.12 : 1));
      _q.identity(); _m.compose(p.position, _q, _s.set(sc, sc, sc)); this.smoke.setMatrixAt(n++, _m);
    }
    this.smoke.count = n; this.smoke.instanceMatrix.needsUpdate = true;
  }
  // ---------------------------------------------------------------- fish leaping offshore
  updateFish(dt, viewers, night) {
    const w = this.g.world, F = this.fishM;
    this.nextJump -= dt;
    if (this.nextJump <= 0) {
      this.nextJump = rand(2.5, 6);
      const v = viewers[Math.floor(Math.random() * viewers.length)];
      for (let k = 0; k < 8; k++) {
        const a = rand(0, TAU), r = rand(10, 45), x = v.x + Math.cos(a) * r, z = v.z + Math.sin(a) * r;
        if (w.height(x, z) > -1.6) continue;
        const d = rand(0, TAU);
        this.jumps.push({ x, z, dx: Math.cos(d), dz: Math.sin(d), t: 0, dur: rand(0.75, 1.1), h: rand(0.7, 1.3), col: night > 0.5 ? '#9FF3E4' : ['#C9D6DE', '#E07F5F', '#8FB8C9'][Math.floor(Math.random() * 3)], rings: [] });
        break;
      }
    }
    let n = 0;
    for (let i = this.jumps.length - 1; i >= 0; i--) {
      const j = this.jumps[i]; j.t += dt;
      const t = j.t / j.dur;
      if (t < 1) {
        const x = j.x + j.dx * t * 1.6, z = j.z + j.dz * t * 1.6, y = Math.sin(t * Math.PI) * j.h - 0.15;
        _e.set(lerp(1.1, -1.1, t), Math.atan2(-j.dx, -j.dz), 0); _q.setFromEuler(_e); _m.compose(_v.set(x, y, z), _q, _s.set(1.4, 1.4, 1.4));
        if (n < F.n) { F.mesh.setMatrixAt(n, _m); F.mesh.setColorAt(n, _c.set(j.col)); F.flap.setXYZ(n, 0, 0, 0); n++; }
      }
      // splash rings where it leaves and re-enters
      for (const at of [0, 1]) if (!j.rings[at] && t >= at) { const r = new THREE.Mesh(this.ringGeo, this.ringMat.clone()); r.position.set(j.x + j.dx * at * 1.6, 0.14, j.z + j.dz * at * 1.6); r.userData.age = 0; if (at) this.g.audio.sfx('plip', r.position); this.root.add(r); j.rings[at] = r; }
      let done = t >= 1;
      for (const r of j.rings) if (r) { r.userData.age += dt; const a = r.userData.age; r.scale.setScalar(0.2 + a * 1.4); r.material.opacity = Math.max(0, 0.8 - a * 0.6); if (a < 1.4) done = false; else if (r.parent) { r.parent.remove(r); r.material.dispose(); } }
      if (done) this.jumps.splice(i, 1);
    }
    F.mesh.count = n; F.mesh.instanceMatrix.needsUpdate = true; if (n) F.mesh.instanceColor.needsUpdate = true;
  }
  // ---------------------------------------------------------------- the plaza fountain: water spilling off the top bowl
  initFountain() {
    const N = 260, a = new Float32Array(N), ph = new Float32Array(N), pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { a[i] = (i / N) * TAU + Math.random() * 0.05; ph[i] = Math.random(); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('ang', new THREE.BufferAttribute(a, 1)); geo.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
    this.fountU = { time: { value: 0 }, px: { value: 720 }, night: { value: 0 } };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.fountU, transparent: true, depthWrite: false,
      vertexShader: `uniform float time, px; attribute float ang, ph; varying float vA;
        void main(){ float t = fract(time * 1.4 + ph); float u = t * 0.62;
          float r = 1.2 + u * (0.9 + fract(ph * 7.0) * 0.5);
          vec3 p = vec3(cos(ang) * r, 2.55 + 0.25 * u - 4.9 * u * u, sin(ang) * r);
          vA = (1.0 - smoothstep(0.85, 1.0, t)) * 0.85;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = 0.09 * px / -mv.z; }`,
      fragmentShader: `uniform float night; varying float vA;
        void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard;
          vec3 c = mix(vec3(0.86, 0.96, 0.97), vec3(0.45, 0.6, 0.75), night); gl_FragColor = vec4(c, vA * smoothstep(0.5, 0.2, r)); }`,
    });
    this.fountain = new THREE.Points(geo, mat); this.fountain.frustumCulled = false; this.root.add(this.fountain);
    this.fountain.position.set(6, this.g.world.height(6, 10) - 0.05, 10);
  }
  // ---------------------------------------------------------------- boats: two moored by the pier, one sailing the bay
  makeBoat(hullC, sailC, sail = true) {
    const b = new THREE.Group(), add = (geo, mat, p, r, sc) => { const m = new THREE.Mesh(geo, mat); if (p) m.position.set(...p); if (r) m.rotation.set(...r); if (sc) m.scale.set(...sc); m.castShadow = true; b.add(m); return m; };
    add(new THREE.SphereGeometry(1, 18, 8, 0, TAU, Math.PI / 2, Math.PI / 2), M('enamel', hullC), [0, 0.32, 0], null, [0.95, 0.7, 2.3]);
    add(new THREE.CylinderGeometry(0.93, 0.93, 0.06, 18), M('wood', 'sand'), [0, 0.32, 0], null, [1, 1, 2.28]);
    add(new THREE.TorusGeometry(1, 0.05, 6, 24), M('enamel', 'cream'), [0, 0.34, 0], [Math.PI / 2, 0, 0], [0.95, 2.3, 1]);
    add(new THREE.BoxGeometry(0.9, 0.12, 0.35), M('wood', 'clay'), [0, 0.5, 0.5]);
    if (sail) {
      add(new THREE.CylinderGeometry(0.04, 0.05, 3.4, 8), M('wood', 'clay'), [0, 2.0, -0.35]);
      const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 2.9, 0, 0, 0, 1.7], 3)); tri.computeVertexNormals();
      const sm = M('enamel', sailC).clone(); sm.side = THREE.DoubleSide;
      b.userData.sail = add(tri, sm, [0.02, 0.6, -0.3]);
      add(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), M('wood', 'clay'), [0, 0.62, 0.55], [Math.PI / 2, 0, 0]);
    } else for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), M('wood', 'clay'), [s * 0.9, 0.55, 0.2], [0.3, 0, s * 1.2]);
    this.root.add(b); return b;
  }
  initBoats() {
    this.boats = [
      { m: this.makeBoat('teal', 'cream'), x: 36.5, z: 124, yaw: 0.2, ph: 0 },
      { m: this.makeBoat('terracotta', 'cream', false), x: 24, z: 121, yaw: -0.4, ph: 1.7 },
      { m: this.makeBoat('mustard', 'terracotta'), sail: true, a: 0, ph: 3.1 },
    ];
  }
  updateBoats(dt, viewers) {
    const near = viewers.some((p) => p.z > 50);
    for (const b of this.boats) {
      b.m.visible = near; if (!near) continue;
      let x = b.x, z = b.z, yaw = b.yaw, heel = 0;
      if (b.sail) { b.a += dt * 0.035; x = 6 + Math.cos(b.a) * 42; z = 158 + Math.sin(b.a) * 17; yaw = Math.atan2(-Math.sin(b.a) * 42, Math.cos(b.a) * 17) + Math.PI; heel = 0.12; }
      b.m.position.set(x, Math.sin(this.t * 1.1 + b.ph) * 0.09 + 0.2 + WORLD.seaLevel, z);
      b.m.rotation.set(Math.sin(this.t * 0.8 + b.ph) * 0.04, yaw, Math.sin(this.t * 1.1 + b.ph) * 0.05 + heel);
    }
  }
  // ---------------------------------------------------------------- per frame
  /** viewers: [{x,z}] of players in the open world (empty when everyone is indoors). */
  update(dt, viewers) {
    const g = this.g; this.t += dt;
    for (const c of [this.birds, this.flies, this.fishM]) c.u.time.value = this.t;
    const wx = g.weather ? g.weather.now : { cloud: 0, rain: 0, fog: 0 }, night = g.light.state.night, hour = g.state ? g.state.hour : 10;
    // grass: wind picks up with rain; players, vehicles, residents and creatures push it aside
    const push = this._push || (this._push = []); push.length = 0;
    for (const p of g.players) if (p && p.loc === 'world') push.push({ x: p.pos.x, z: p.pos.z, r: p.mode === 'vehicle' ? 2.4 : 1.25, d: 0 });
    if (viewers.length) {
      const add = (x, z, r) => { const d = Math.min(...viewers.map((v) => dist(v.x, v.z, x, z))); if (d < 30) push.push({ x, z, r, d }); };
      for (const v of g.vehicles.list) if (!(v.occ && v.occ[0])) add(v.x, v.z, 1.9);
      for (const n of g.npcs.list) if (n.visible && n.loc === 'world') add(n.pos.x, n.pos.z, 1.1);
      for (const c of g.wildlife.list) if (c.visible && c.loc === 'world') add(c.pos.x, c.pos.z, 1.3);
      push.sort((a, b) => a.d - b.d);
    }
    // a smaller carpet when the adaptive graphics have stepped down (phones, slow GPUs)
    g.world.ground.setRadius(g.quality && g.quality.applied >= 3 ? 20 : g.quality && g.quality.applied >= 2 ? 25 : 30);
    g.world.ground.update(viewers, dt, push, 1 + wx.rain * 1.6 + wx.cloud * 0.3);
    this.root.visible = viewers.length > 0;
    if (!viewers.length) return;
    this.updateClouds(dt, wx, night, hour, viewers);
    this.updateBirds(dt, viewers, night);
    this.updateButterflies(dt, viewers, night < 0.35 && wx.rain < 0.3 && !(g.seasons && g.seasons.month === 3));
    this.updateMotes(dt, viewers, night, wx.rain);
    this.updateSmoke(dt, viewers, wx);
    this.updateFish(dt, viewers, night); this.updateBoats(dt, viewers);
    this.fountU.time.value = this.t; this.fountU.px.value = g.H || 720; this.fountU.night.value = night;
    this.fountain.visible = viewers.some((p) => dist(p.x, p.z, 6, 10) < 90);
  }
}
