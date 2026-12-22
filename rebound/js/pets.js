// PETS: the dogs and cats of the world. Dogs walk with their people on a lead, or sit outside doors with their tails
// going; cats sit up on ledges, watch Kip go by and hop if he comes too close too fast. On foot, stop beside one and
// press the grab button to make a friend: hearts, a happy dance, ten bolts the first time, and after that a dog without
// a lead trots along with Kip for a while. Everything that goes near Moxie decides she's the best ball in the world.
import THREE from './three.js';
import { toon } from './materials.js';
import { KitSet, petBody, petHead, petLeg, petTail } from './folkparts.js';

const PI = Math.PI, S = Math.sin, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// [id, name, 'dog'|'cat', who (a route to walk with) or where [x, z, yaw, look for the ground from], fur, collar, size]
export const PETS = [
  ['biscuit', 'Biscuit', 'dog', 'west plaza', 0xd8a05a, 0xe0504a, 1], ['gravy', 'Gravy', 'dog', 'Gutter Street', 0x6a4a38, 0x3f8fd4, 1.12], ['admiral', 'The Admiral', 'dog', 'the boardwalk', 0xe8dcc4, 0x2f4a8a, 0.8], ['noodle', 'Noodle', 'dog', 'the brick plaza', 0xb87848, 0xf2c23c, 0.95], ['dynamite', 'Dynamite', 'dog', 'the dam road', 0x4a4048, 0xff6fae, 0.7],
  ['pickle', 'Pickle', 'dog', [56.6, 48.6, 0.2], 0x8a8a92, 0x5fae5b, 0.9], ['boxcar', 'Boxcar', 'dog', [83, 105.2, 0.4], 0x9a5a34, 0xffd23f, 1.15], ['tuesday', 'Tuesday', 'dog', [-34.9, 31.2, 0.3], 0xf0e6d4, 0xe07a3a, 0.75],
  ['duchess', 'Duchess', 'cat', [-22.4, -21, 0.4], 0xe8e0d4, 0, 1], ['socket', 'Socket', 'cat', [23.4, -31, 0.1], 0x4a4450, 0, 1], ['mayor', 'The Mayor', 'cat', [-21, 1.6, 1.4], 0xe0904a, 0, 1.15], ['anchovy', 'Anchovy', 'cat', [981.6, 93.4, 0.2], 0x8a8a94, 0, 0.95], ['vesper', 'Vesper', 'cat', [-1046, -88.5, PI], 0x3a3440, 0, 1], ['delay', 'Delay', 'cat', [-1826, 111, 0.2, 6], 0xc8b090, 0, 1], ['static', 'Static', 'cat', [-55.6, 51, 0], 0x9a9aa2, 0, 1], ['cactus', 'Cactus', 'cat', [1822.6, -100, 1.2], 0xd8b078, 0, 0.9],
  ['checkout', 'Checkout', 'dog', [-60.9, 5.4, 1.7], 0xe0c090, 0xff4fa3, 0.85], ['muffler', 'Muffler', 'cat', [-2571.6, 124.4, 0.4], 0x7a6a60, 0, 1.05],
  ['clinker', 'Clinker', 'cat', [3185.2, 52.2, 2.5], 0x3a3440, 0xff8a2f, 1.1], /* never left. Not for Gilt, not for anybody */
];
const PAY = 10, DRAW = 38;

export class Pets {
  constructor(game) {
    this.g = game; this.s = { met: {} }; this.petting = null; this.near = null; const TF = game.townsfolk, col = (h) => new THREE.Color(h || 0xffffff);
    this.list = PETS.map(([id, name, kind, at, fur, collar, size], i) => {
      const p = { id, name, dog: kind === 'dog', fur: col(fur), acc: col(collar), size, i, x: 0, y: 0, z: 0, yaw: 0, ph: 0, sp: 0, head: 0, joy: 0, hop: 0, bark: 4 + i * 1.7, act: 'sit', off: i * 2.3 };
      if (typeof at === 'string') { p.owner = TF.people.find((q) => q.rt?.name === at && !q.dog); if (p.owner) { p.owner.dog = p; p.owner.held = p.owner.held === 71 ? 0 : p.owner.held; [p.x, p.z] = [p.owner.x, p.owner.z]; } } else { [p.x, p.z, p.yaw] = at; p.y = TF.groundAt(p.x, p.z, at[3] || 3); }
      p.home = [p.x, p.z, p.yaw]; p.top = typeof at === 'string' ? 3 : at[3] || 3; return p;
    });
    this.build(); game.player.petClip = null;
  }
  get found() { return this.list.filter((p) => this.s.met[p.id]).length; }
  get total() { return this.list.length; }
  serialize() { return { met: { ...this.s.met } }; }
  load(s) { this.s = { met: { ...(s?.met || {}) } }; }

  build() {
    const V = this.max = 10, mk = (geo, m, n) => { const im = new THREE.InstancedMesh(geo, m, n); im.frustumCulled = false; im.castShadow = im.receiveShadow = false; im.count = 0; this.g.scene.add(im); return im; };
    const sc = this.g.scene, ink = !this.g.low; this.body = new KitSet(sc, petBody(), V, ink); this.head = new KitSet(sc, petHead(), V, ink); this.leg = new KitSet(sc, petLeg(), V * 4, ink); this.tail = new KitSet(sc, petTail(), V, ink); this.kits = [this.body, this.head, this.leg, this.tail];
    this.lead = mk(new THREE.CylinderGeometry(0.009, 0.009, 1, 4).translate(0, 0.5, 0), toon(0x5a2a30), V); this.blob = mk(new THREE.CircleGeometry(0.26, 12).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.26, depthWrite: false }), V);
    this._B = new THREE.Matrix4(); this._M = new THREE.Matrix4(); this._O = new THREE.Matrix4(); this._e = new THREE.Euler(); this._s = new THREE.Vector3(); this._a = new THREE.Vector3(); this._b = new THREE.Vector3(); this._q = new THREE.Quaternion();
  }

  // a stroke: Kip kneels, hearts go up, and the first time it pays
  pet(p) {
    const g = this.g, P = g.player; if (this.petting) return; P.vel.set(0, 0, 0); P.locked = true; P.petClip = 'pet'; const a = Math.atan2(p.x - P.pos.x, p.z - P.pos.z); P.yaw = a; this.petting = { p, t: 1.9, n: 0 };
    p.joy = 3.2; p.yaw = a + PI; g.audio.tone(p.dog ? 420 : 760, p.dog ? 300 : 620, 0.12, 'triangle', 0.12);
  }
  finish() {
    const g = this.g, { p } = this.petting; this.petting = null; g.player.locked = false; g.player.petClip = null; if (!p.owner && p.dog) p.follow = 22;
    if (this.s.met[p.id]) { g.hud.toast(p.dog ? `${p.name} remembers you` : `${p.name} permits it`, 'good'); return; }
    this.s.met[p.id] = 1; g.addBolts?.(PAY, new THREE.Vector3(p.x, p.y + 0.6, p.z)); g.hud.toast(`New friend: ${p.name} (+${PAY} bolts) · ${this.found}/${this.total}`, 'good'); if (this.found === this.total) { g.addBolts?.(150, g.player.pos.clone()); g.celebrate?.(); g.hud.toast('Every dog and cat in the world knows you. +150 bolts', 'good'); } g.save?.();
  }

  update(dt) {
    const g = this.g, P = g.player, kp = P.pos, cam = g.camera.position, t = g.entities?.time ?? 0, quiet = g.dlg || g.cine?.on || g.talking || g.opening?.hush || g.state !== 'play'; let vis = 0, leads = 0; for (const k of this.kits) k.start(); let best = null, bd = 1.75;
    if (this.petting) { const q = this.petting; q.t -= dt; if ((q.h = (q.h || 0) - dt) <= 0) { q.h = 0.28; g.fx.spawn(this._a.set(q.p.x + (Math.random() - 0.5) * 0.4, q.p.y + 0.6 * q.p.size, q.p.z + (Math.random() - 0.5) * 0.4), this._b.set((Math.random() - 0.5) * 0.6, 1.3, (Math.random() - 0.5) * 0.6), [0xff4fa3, 0xff8ac0, 0xffd23f][q.n++ % 3], 0.9, 1.5, -0.5, 1, 1); g.audio.tone(600 + q.n * 70, 720 + q.n * 70, 0.07, 'sine', 0.05); } if (q.t <= 0 || quiet) this.finish(); }
    for (const p of this.list) {
      const o = p.owner, ddx = cam.x - (o ? o.x : p.x), ddz = cam.z - (o ? o.z : p.z), dd = ddx * ddx + ddz * ddz; if (dd > DRAW * DRAW && !(p.follow > 0)) { p.far = true; continue; }
      if (p.far && !o) { [p.x, p.z, p.yaw] = p.home; p.y = g.townsfolk.groundAt(p.x, p.z, p.top); } const dx = kp.x - p.x, dz = kp.z - p.z, d = Math.hypot(dx, dz), level = Math.abs(kp.y - p.y) < 1.6; p.joy -= dt; p.hop -= dt; let tx = null, tz = 0, stop = 0.05;
      if (this.petting?.p === p) { const r = 0.62 + p.size * 0.24, q = Math.min(1, dt * 7); p.x += (kp.x + Math.sin(P.yaw) * r - p.x) * q; p.z += (kp.z + Math.cos(P.yaw) * r - p.z) * q; } else if (o) { const s = Math.sin(o.yaw), c = Math.cos(o.yaw), side = -0.62, fwd = 0.55 + S(t * 0.4 + p.off) * 0.35; tx = o.x + o.ox + s * fwd + c * side; tz = o.z + o.oz + c * fwd - s * side; if (p.far) { p.x = tx; p.z = tz; } } else if (p.follow > 0) { p.follow -= dt; if (d > 1.9) { tx = kp.x; tz = kp.z; stop = 1.5; } if (d > 26) p.follow = 0; } else if (Math.hypot(p.home[0] - p.x, p.home[1] - p.z) > 0.3) { tx = p.home[0]; tz = p.home[1]; }
      p.far = false; if (tx !== null) { const ex = tx - p.x, ez = tz - p.z, L = Math.hypot(ex, ez), v = Math.min(p.follow > 0 ? 6.4 : 4, Math.max(0, L - stop) * 3.2); if (L > 14 && !(p.follow > 0)) { p.x = tx; p.z = tz; } else if (L > 0.02) { p.x += ex / L * v * dt; p.z += ez / L * v * dt; } p.sp += (v - p.sp) * Math.min(1, dt * 8); if (v > 0.25) p.yaw += wrap(Math.atan2(ex, ez) - p.yaw) * Math.min(1, dt * 7); } else p.sp *= 1 - Math.min(1, dt * 8);
      if (p.sp < 0.2 && !o && p.home && !(p.follow > 0) && !this.petting) p.yaw += wrap(p.home[2] - p.yaw) * Math.min(1, dt * 2); p.ph += p.sp * dt * 9 / p.size; if (o || p.follow > 0 || p.sp > 0.1) { p._gy = (p._gy || 0) - dt; if (p._gy <= 0) { p._gy = 0.12; p.gy = g.townsfolk.groundAt(p.x, p.z, p.follow > 0 ? kp.y + 0.8 : o?.rt.y || p.top); } p.y += ((p.gy ?? p.y) - p.y) * Math.min(1, dt * 12); }
      const m = g.moxie, ball = !m.away && m.group.visible && m.state !== 'ridden' ? Math.hypot(m.pos.x - p.x, m.pos.z - p.z) : 99, eye = ball < 4.5 ? m.pos : kp; p.head += (clamp(d < 9 && level ? wrap(Math.atan2(eye.x - p.x, eye.z - p.z) - p.yaw) : S(t * 0.5 + p.off) * 0.5, -1.2, 1.2) - p.head) * Math.min(1, dt * 6);
      if (!quiet) { p.bark -= dt; if (p.dog && p.bark <= 0 && d < 8) { p.bark = 9 + Math.random() * 12; p.woof = 0.35; const b = 1 / p.size; g.audio.tone(300 * b, 170 * b, 0.09, 'square', 0.05); if (Math.random() < 0.6) g.audio.tone(320 * b, 180 * b, 0.09, 'square', 0.05, 0.18); if (ball < 4 && d < 5) p.joy = Math.max(p.joy, 1.2); } p.woof = (p.woof || 0) - dt; if (d < 1.9 && P.speedH > 4 && level && p.hop <= -1 && !o) { p.hop = 0.45; if (!p.dog) g.audio.tone(900, 1300, 0.12, 'sawtooth', 0.03); } }
      if (!quiet && !this.petting && level && d < bd && P.mode === 'foot' && P.state === 'ground' && P.speedH < 3.5 && !P.carrying) { best = p; bd = d; }
      if (vis < this.max) { this.pose(p, vis, t, dt, d); if (o && leads < this.max) this.strap(o, p, leads++); vis++; }
    }
    if (best && !g.prompts.length) g.prompt(true, `Pet ${best.name}`, () => this.pet(best)); this.near = best;
    for (const k of this.kits) k.finish(); this.blob.count = vis; this.blob.instanceMatrix.needsUpdate = true; this.lead.count = leads; this.lead.instanceMatrix.needsUpdate = true; this.visible = vis;
  }

  // the lead, from the walker's hand to the collar
  strap(o, p, i) { const s = Math.sin(o.yaw), c = Math.cos(o.yaw), a = this._a.set(o.x + o.ox - c * 0.27 + s * 0.38, o.y + 0.86 * o.h, o.z + o.oz + s * 0.27 + c * 0.38), b = this._b.set(p.x + Math.sin(p.yaw) * 0.18 * p.size, p.y + 0.44 * p.size, p.z + Math.cos(p.yaw) * 0.18 * p.size), L = b.clone().sub(a), l = L.length(); this._q.setFromUnitVectors(UP, L.divideScalar(l || 1)); this._M.compose(a, this._q, this._s.set(1, l, 1)); this.lead.setMatrixAt(i, this._M); }

  pose(p, i, t, dt, d) {
    const e = this._e, B = this._B, M = this._M, O = this._O, k = p.dog ? 1 : 2, going = p.sp > 0.35, joy = p.joy > 0, h = p.size, hop = p.hop > 0 ? S(p.hop / 0.45 * PI) * 0.5 : 0, wag = p.dog ? S(t * (joy ? 24 : d < 6 ? 15 : 7) + p.off) * (joy ? 0.9 : d < 6 ? 0.6 : 0.3) : 0; p.sit = (p.sit || 0) + ((going || joy ? 0 : 1) - (p.sit || 0)) * Math.min(1, dt * 7); const sit = p.sit, w = S(p.ph), run = Math.min(1, p.sp / 3);
    e.set(-sit * (p.dog ? 0.62 : 0.85) + (going ? S(p.ph * 2) * 0.05 * run : 0), p.yaw + (joy ? S(t * 13) * 0.16 : 0), (p.dog ? wag * 0.05 : 0), 'YXZ'); B.makeRotationFromEuler(e).scale(this._s.setScalar(h)); B.setPosition(p.x, p.y + (hop + (joy && p.dog ? Math.abs(S(t * 10)) * 0.07 : 0) + (going ? Math.abs(Math.cos(p.ph)) * 0.035 : 0) - sit * (p.dog ? 0.05 : 0.03)) * 1, p.z);
    const put = (set, m, a, b = 0) => { set.put(a, m, p.fur, p.acc, d < 9); if (b) set.put(b, m, p.fur, p.acc, d < 9); }, joint = (px, py, pz, rx, ry, rz) => { e.set(rx, ry, rz, 'YXZ'); O.makeRotationFromEuler(e); O.setPosition(px, py, pz); return M.multiplyMatrices(B, O); };
    put(this.body, M.copy(B), k); const y = p.dog ? 0.42 : 0.28, z = p.dog ? 0.21 : 0.15; put(this.head, joint(0, y, z, sit * (p.dog ? 0.55 : 0.8) - (p.woof > 0 ? 0.35 : 0) + (joy ? -0.3 : 0), p.head, joy ? S(t * 6) * 0.2 : S(t * 0.7 + p.off) > 0.93 ? 0.3 : 0), k, p.dog && (joy || going || p.woof > 0) ? 3 : 0);
    const lx = p.dog ? 0.08 : 0.052, ly = p.dog ? 0.25 : 0.17, lz = p.dog ? 0.17 : 0.12; for (let n = 0; n < 4; n++) { const front = n < 2, sx = n % 2 ? 1 : -1, sw = going ? S(p.ph + (n === 0 || n === 3 ? 0 : PI)) * (0.45 + run * 0.35) : 0; put(this.leg, joint(sx * lx, ly, front ? lz : -lz, front ? sw + sit * (p.dog ? 0.62 : 0.85) : sw - sit * 0.9, 0, 0), k); }
    if (p.dog) put(this.tail, joint(0, 0.42, -0.24, -0.7 + sit * 0.5, wag, 0), k); else put(this.tail, joint(0, 0.27, -0.19, sit > 0.5 ? -1.5 + S(t * 1.3 + p.off) * 0.15 : -0.5, S(t * 1.7 + p.off) * 0.55, 0), k);
    O.makeScale(h, 1, h * 1.25); O.setPosition(p.x, p.y + 0.025, p.z); this.blob.setMatrixAt(i, O); void w;
  }
}
const UP = new THREE.Vector3(0, 1, 0);
