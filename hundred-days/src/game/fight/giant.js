/**
 * The last lamplighter: what the Stillness made out of a street. Five and a half metres of lamp-posts, bench slats and
 * railings, going round with a pole to put the lamps out, because that was the last thing anybody was doing there.
 *
 *   one     it sweeps the ground with its pole, and brings its hand down where you are. The hand stays down: that is the way in.
 *   two     on its knees, and angry about it: it strikes the ground and a ring of stillness goes out; then twice with the pole,
 *           which sticks.
 *   three   the lamp in its head opens. Where that light rests, things stop. When it bends down to see what you are, there is
 *           a mainspring in its chest, and it has been wanting winding for years.
 *
 * It isn't killed. Wound, it lights one lamp, its own, and lets go of the street.
 *
 * It is posed by hand: hips, head and four ends are given places, and the limbs are worked out from those.
 */
import * as THREE from 'three';
import { Foe } from './foe.js';
import { greyMaterial, clamp, wrap } from './grey.js';
import { cutThing } from '../life/cut.js';
import { F as FIN, tint } from '../city/kit.js';
import { BODY_SHADOW } from '../world.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, UP = V(0, 1, 0), G0 = tint(FIN.paint, '#999999', { r: 1 });
const UA = 1.55, FA = 1.6, TH = 1.35, SH = 1.35; // upper arm, forearm, thigh, shin
/** A lamp-post, or the piece of one: along +y from 0 to L. */
const post = (k, L, r, n = 3) => { k.lathe([[r * 1.35, 0], [r * 1.5, 0.05], [r, 0.14], [r * 0.82, L * 0.5], [r, L - 0.14], [r * 1.5, L - 0.05], [r * 1.2, L], [0, L]], 9); for (let i = 1; i < n; i++) k.lathe([[r, (L * i) / n - 0.04], [r * 1.4, (L * i) / n], [r, (L * i) / n + 0.04]], 9); };
const PIECES = {
  torso: (k) => { k.lathe([[0.34, -0.35], [0.5, -0.1], [0.46, 0.15], [0.62, 0.55], [0.8, 1.15], [0.86, 1.5], [0.6, 1.78], [0.2, 1.88], [0, 1.88]], 14, { a0: 0.62, a1: PI * 2 - 0.62 }); for (let i = 0; i < 7; i++) { const y = 0.2 + i * 0.22, r = 0.55 + 0.3 * Math.sin(i * 0.42); k.at(0, y, 0, 0, () => k.ring(r + 0.03, 0.035, 20, 5), PI / 2); } for (const s of [-1, 1]) { k.at(s * 0.86, 1.5, 0, 0, () => k.ball(0, 0, 0, 0.3, 10)); for (let i = 0; i < 4; i++) k.rbox(s * (0.7 + 0.05 * i), 1.72 - i * 0.02, -0.34 + i * 0.22, 0.5, 0.05, 0.13, 0.01, true); } k.at(0, 1.05, -0.72, 0, () => { for (let i = 0; i < 5; i++) k.rbox(0, 0.42 - i * 0.2, -0.03 * i, 1.0 - i * 0.06, 0.13, 0.05, 0.01, true); }, 0.12); },
  hips: (k) => { k.lathe([[0.1, -0.34], [0.4, -0.22], [0.5, 0], [0.42, 0.2], [0, 0.24]], 12); for (const s of [-1, 1]) k.ball(s * 0.42, -0.05, 0, 0.24, 9); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2 + 0.3; k.at(Math.sin(a) * 0.46, -0.45, Math.cos(a) * 0.4, a, () => k.rbox(0, 0, 0, 0.26, 0.85, 0.035, 0.01, true), 0.14); } },
  head: (k) => { k.lathe([[0.09, -0.35], [0.12, -0.1], [0.34, 0], [0.4, 0.05], [0.33, 0.09]], 8); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.tube([[Math.cos(a) * 0.33, 0.05, Math.sin(a) * 0.33], [Math.cos(a) * 0.46, 0.78, Math.sin(a) * 0.46]], 0.032, 5); } k.lathe([[0.56, 0.76], [0.6, 0.8], [0.34, 1.04], [0.14, 1.12], [0.1, 1.3], [0, 1.36]], 8); },
  upperArm: (k) => post(k, UA, 0.13), foreArm: (k) => post(k, FA, 0.115), thigh: (k) => post(k, TH, 0.17, 2), shin: (k) => post(k, SH, 0.145, 2),
  foot: (k) => { k.rbox(0, 0.12, 0.14, 0.42, 0.24, 0.78, 0.05, true); k.lathe([[0.26, 0], [0.24, 0.24], [0.15, 0.34], [0, 0.34]], 9); },
  hand: (k) => { k.ball(0, 0.02, 0, 0.27, 10, 0.8); for (let i = 0; i < 4; i++) k.at(-0.24 + i * 0.16, 0.1, 0.02, 0, () => { k.rbox(0, 0.24, 0, 0.1, 0.42, 0.08, 0.015, true); k.at(0, 0.44, 0, 0, () => k.rbox(0, 0.15, 0, 0.09, 0.32, 0.07, 0.015, true), 0.75); }, 0.25); k.at(0.27, 0.02, 0.1, 0, () => k.rbox(0, 0.16, 0, 0.1, 0.34, 0.08, 0.015, true), 0.4, -0.7); },
  pole: (k) => { k.tube([[0, -1.0, 0], [0, 0.6, 0], [0, 2.5, 0]], [0.05, 0.065, 0.05], 8, { caps: true }); k.lathe([[0.05, 2.4], [0.12, 2.5], [0.2, 2.72], [0.14, 2.94], [0, 3.05]], 8); k.tube([[0.05, 2.45, 0], [0.24, 2.6, 0], [0.26, 2.85, 0], [0.12, 2.98, 0]], 0.03, 5, { smooth: 2 }); },
};
const spring = (k) => { k.use(tint(FIN.brass, '#e0a24c')); k.at(0, 0, 0, 0, () => { const p = []; for (let i = 0; i < 60; i++) p.push([Math.cos(i * 0.42) * (0.05 + i * 0.0052), Math.sin(i * 0.42) * (0.05 + i * 0.0052), 0]); k.tube(p, 0.022, 5); k.box(0, 0, 0.05, 0.07, 0.07, 0.14); }); };
/** Two bones to a point: where the joint between them goes. */
function joint(a, c, L1, L2, pole, out) { const d = _x.subVectors(c, a), l = clamp(d.length(), 0.05, (L1 + L2) * 0.999); d.normalize(); const x = (l * l + L1 * L1 - L2 * L2) / (2 * l), h = Math.sqrt(Math.max(0, L1 * L1 - x * x)), p = _y.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); return out.copy(a).addScaledVector(d, x).addScaledVector(p, h); }
const _x = V(), _y = V(), _m = new THREE.Matrix4(), _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion();
const lay = (m, a, b) => { m.position.copy(a); m.quaternion.setFromUnitVectors(UP, _x.subVectors(b, a).normalize()); };

/* What it does with itself, in its own frame (x its left, z ahead), metres. hip: height, bend: forward, twist: to its left. */
const REST = { hip: 2.45, bend: 0.16, twist: 0, head: 0.25, L: [1.5, 1.7, 0.9], R: [-1.45, 2.3, 0.8], tip: [0.1, 0.75, 0.65] }, KNEEL = { hip: 1.45, bend: 0.3, twist: 0, head: 0.1, L: [1.35, 0.6, 1.3], R: [-1.4, 1.7, 0.9], tip: [0.15, 0.7, 0.7] };
const K = (t, o) => ({ t, ...o });
const ACTS = {
  sweep: { T: 3.0, hit: [1.2, 1.75], from: -1.9, to: 1.7, keys: [K(0, {}), K(0.75, { twist: -0.9, bend: 0.3, R: [-2.3, 1.7, -0.5], tip: [-0.75, -0.42, 0.1] }), K(1.15, { twist: -1.0, bend: 0.36, R: [-2.3, 1.55, -0.6], tip: [-0.8, -0.45, -0.05] }), K(1.47, { twist: 0, bend: 0.5, R: [-0.4, 1.5, 1.9], tip: [-0.1, -0.42, 0.9] }), K(1.78, { twist: 1.0, bend: 0.4, R: [1.5, 1.6, 1.3], tip: [0.9, -0.4, 0.1] }), K(2.2, { twist: 1.0, bend: 0.36, R: [1.5, 1.7, 1.2], tip: [0.9, -0.3, 0] }), K(3.0, {})] },
  slam: { T: 5.2, hit: [1.3, 1.42], open: [1.42, 4.3], keys: [K(0, {}), K(0.6, { bend: -0.2, twist: 0.4, L: [1.5, 4.9, -0.2], head: -0.1 }), K(1.2, { bend: -0.26, twist: 0.5, L: [1.5, 5.1, -0.4], head: 0 }), K(1.4, { bend: 0.75, twist: -0.3, L: 'mark', hip: 2.0, head: 0.3 }), K(4.1, { bend: 0.7, twist: -0.25, L: 'mark', hip: 1.95, head: 0.5 }), K(4.45, { bend: 0.5, twist: 0, L: [1.2, 1.6, 1.4] }), K(5.2, {})] },
  stamp: { T: 2.6, ring: 1.15, keys: [K(0, {}), K(0.8, { bend: -0.3, R: [-0.9, 4.4, 0.7], tip: [0.1, -0.98, 0.15], hip: 1.7 }), K(1.0, { bend: -0.34, R: [-0.9, 4.6, 0.7], tip: [0.1, -0.98, 0.15], hip: 1.75 }), K(1.15, { bend: 0.5, R: [-0.6, 2.75, 1.3], tip: [0.05, -1, 0.08], hip: 1.3 }), K(1.8, { bend: 0.45, R: [-0.6, 2.7, 1.3], tip: [0.05, -1, 0.08], hip: 1.35 }), K(2.6, {})] },
  stab: { T: 1.3, stab: 0.95, keys: [K(0, {}), K(0.6, { bend: -0.1, twist: -0.7, R: [-1.6, 3.4, -0.8], tip: 'aim' }), K(0.85, { bend: -0.12, twist: -0.75, R: [-1.6, 3.5, -0.9], tip: 'aim' }), K(0.97, { bend: 0.6, twist: 0.3, R: 'jab', tip: 'aim' }), K(1.3, { bend: 0.5, twist: 0.2, R: 'jab', tip: 'aim' })] },
  stuck: { T: 5.0, stab: 0.95, open: [1.0, 4.0], keys: [K(0, { bend: 0.4, R: 'jab', tip: 'aim' }), K(0.5, { bend: -0.1, twist: -0.7, R: [-1.6, 3.4, -0.8], tip: 'aim' }), K(0.85, { bend: -0.12, twist: -0.75, R: [-1.6, 3.5, -0.9], tip: 'aim' }), K(0.97, { bend: 0.8, twist: 0.4, R: 'jab', tip: 'aim', hip: 1.2 }), K(3.9, { bend: 0.76, twist: 0.36, R: 'jab', tip: 'aim', hip: 1.2 }), K(4.3, { bend: 0.3, R: [-1.4, 2.4, 0.9], tip: [0.1, 0.6, 0.7] }), K(5.0, {})] },
  gaze: { T: 8.4, beam: [1.1, 4.4], open: [4.9, 7.8], keys: [K(0, {}), K(0.9, { bend: -0.1, head: 0.5, hip: 1.9, L: [1.9, 2.6, 0.2], R: [-1.9, 2.6, 0.2] }), K(4.4, { bend: 0.05, head: 0.62, hip: 1.9, L: [1.9, 2.4, 0.3], R: [-1.9, 2.4, 0.3] }), K(5.0, { bend: 1.15, head: 0.1, hip: 1.35, L: [1.7, 0.25, 1.9], R: [-1.7, 1.3, 1.7], tip: [-0.7, 0.1, 0.6] }), K(7.7, { bend: 1.12, head: 0.0, hip: 1.32, L: [1.7, 0.25, 1.9], R: [-1.7, 1.3, 1.7], tip: [-0.7, 0.1, 0.6] }), K(8.4, {})] },
};
const HIT = { sweep: { name: 'sweep', dmg: 1.25, parry: false, sure: true, push: 6, down: true }, slam: { name: 'slam', dmg: 1.75, parry: false, sure: true, push: 6, down: true }, stab: { name: 'stab', dmg: 1.25, parry: false, sure: true, push: 5 }, ring: { name: 'ring', dmg: 1, parry: false, harmless: true } };

export const GIANT = { grey: true, name: 'The last lamplighter', stance: 'wait', arms: [], hp: 36, speed: 1.1, dist: 3.8, guard: 0, attacks: [], trick: 'It’s putting the lamps out. When its hand comes down, stay near it.' };
export class Lamplighter extends Foe {
  constructor(F, KD, o) {
    super(F, KD, { ...o, body: { pos: o.at.clone(), yaw: 0, H: 5.2, dna: null, visible: true, char: null, anim: { speed: 1, base: { name: '', t: 0 }, look: {} }, setVisible() {} } });
    this.root = this.body.pos; this.mat = greyMaterial(false); this.g = new THREE.Group(); this.g.userData.managed = true; this.p = {}; const add = (n, key) => { const m = new THREE.Mesh(cutThing('lamp:' + n, (k) => { k.use(G0); PIECES[n](k); }), this.mat); m.matrixAutoUpdate = true; m.receiveShadow = true; const s = new THREE.Mesh(m.geometry, SHADOW); s.castShadow = true; s.layers.set(BODY_SHADOW); m.add(s); this.g.add(m); this.p[key || n] = m; };
    add('torso'); add('hips'); add('head'); for (const s of ['L', 'R']) for (const n of ['upperArm', 'foreArm', 'thigh', 'shin', 'foot', 'hand']) add(n, n + s); add('pole');
    this.spring = new THREE.Mesh(cutThing('lamp:spring', spring), new THREE.MeshStandardMaterial({ color: '#e0a24c', metalness: 0.7, roughness: 0.35, emissive: '#ff9a3c', emissiveIntensity: 0.5 })); this.g.add(this.spring);
    this.flame = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#7f8d92' })); this.flame.scale.set(1, 1.5, 1); this.g.add(this.flame);
    this.light = new THREE.SpotLight('#cfe0ea', 0, 14, 0.34, 0.6, 1.2); this.beam = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 28, 1, true).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ color: '#cfe0ea', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); this.beam.visible = false; this.g.add(this.beam);
    F.G.scene.add(this.g); this.feet = { L: V(), R: V() }; for (const s of ['L', 'R']) { const x = s === 'L' ? 0.5 : -0.5; this.feet[s].set(this.root.x + x, F.world.floor(this.root.x + x, this.root.z), this.root.z); } this.gait = null; this.cur = { ...REST, L: V(...REST.L), R: V(...REST.R), tip: V(...REST.tip) }; this.weakAt = V(); this.mark = V(); this.spot = V(); this.r = -1; this.from = V(); this.phase = 0; this.stage = 0; this.staged = true; this.max = this.hp = KD.hp * F.kind.hp * [1, 1, 1, 1.25][this.level]; this.radius_ = 1.15; this.act = null; this.cool = 1.4; this.cold = 0; this.lit = 0; this.seq = 0; this.name = KD.name; this.pose(0.016);
  }
  get body() { return this._body; }
  get pos() { return this.weak ? this.weakAt : this.root || this._body.pos; }
  get weak() { const a = this.act; return this.s === 'gone' || this.s === 'beaten' ? false : !!(a?.d.open && a.t > a.d.open[0] && a.t < a.d.open[1]); }
  get opened() { return !!this.act && this.weak; }
  get radius() { return this.weak ? 0.5 : 1.15; } set radius(v) { /* fixed */ }
  get base() { return this.stage === 1 ? KNEEL : REST; }
  look(out) { return out.copy(this.p.head.position); }
  chest(out) { return this.weak ? out.copy(this.weakAt).setY(this.weakAt.y) : out.copy(this.p.torso?.position || this.root).setY(this.root.y + 2.6); }
  yawTo(p) { return Math.atan2(p.x - this.root.x, p.z - this.root.z); }
  local(v, out) { const s = Math.sin(this.body.yaw), c = Math.cos(this.body.yaw); return out.set(this.root.x + v.x * c + v.z * s, this.root.y + v.y, this.root.z - v.x * s + v.z * c); }
  letGo() {} open() {} play() {} at() {} heard() {}

  update(dt) {
    const F = this.F, I = F.ilse, a = this.act; this.t += dt; if (this.s === 'gone') return; if (this.s === 'beaten') return this._yielding(dt); if (this.s === 'out') return;
    const d = Math.hypot(I.pos.x - this.root.x, I.pos.z - this.root.z), yaw = this.yawTo(I.pos), turn = a ? (a.t < (a.d.hit?.[0] ?? a.d.stab ?? a.d.ring ?? 1) - 0.25 ? 0.8 : a.n === 'gaze' && a.t < 4.4 ? 0.55 : 0) : 1.15; if (turn) this.body.yaw += clamp(wrap(yaw - this.body.yaw), -turn * dt, turn * dt);
    if (!a) {
      this.cool -= dt; const v = this.stage === 1 ? 0 : clamp((d - this.K.dist) * 0.9, -0.5, 1.1); if (Math.abs(v) > 0.12) { this.root.x += Math.sin(yaw) * v * dt; this.root.z += Math.cos(yaw) * v * dt; const cx = this.root.x - F.c.x, cz = this.root.z - F.c.z, cd = Math.hypot(cx, cz); if (cd > 5) { this.root.x = F.c.x + (cx / cd) * 5; this.root.z = F.c.z + (cz / cd) * 5; } F.world.resolve(this.root, 1.0); this.root.y = F.world.floor(this.root.x, this.root.z); }
      if (this.cool <= 0 && !['down', 'rise', 'stiffen', 'draw'].includes(I.s)) this.begin(d);
    } else {
      const D = a.d, t0 = a.t; a.t += dt / (a.t < (D.hit?.[0] ?? D.stab ?? D.ring ?? 0) ? F.kind.tell : 1); const t = a.t, at = (x) => t0 < x && t >= x;
      if (D.hit && at(D.hit[0] - 0.5) || D.stab && at(D.stab - 0.45) || D.ring && at(D.ring - 0.5)) { const p = a.n === 'slam' ? this.p.handL.position : this.tipAt(_a); F.fx.glint(_c.copy(p), true); F.sfx('fTellLow', { at: this, gain: 0.95 }); }
      if (a.n === 'sweep') { if (at(D.hit[0])) { F.sfx('fSweep', { at: this, gain: 1, rate: 0.55 }); a.met = false; } if (t > D.hit[0] && t < D.hit[1]) { const p = this.tipAt(_a), y = Math.atan2(p.x - this.root.x, p.z - this.root.z), L = Math.hypot(p.x - this.root.x, p.z - this.root.z); if (!a.met && d < L + 0.35 && Math.abs(wrap(yaw - y)) < 0.36) this.strike(a, HIT.sweep); if (F.G.frame % 2 === 0) F.fx.puff(p.setY(this.root.y + 0.1), 2, { r: 0.35, v: 0.8 }); } }
      if (a.n === 'slam') { if (t < 1.02) { const k = Math.min(1, dt * (t < 0.2 ? 30 : 5)); const L = Math.min(3.3, d), y = this.body.yaw + clamp(wrap(yaw - this.body.yaw), -0.7, 0.9); this.mark.x += (this.root.x + Math.sin(y) * L - this.mark.x) * k; this.mark.z += (this.root.z + Math.cos(y) * L - this.mark.z) * k; this.mark.y = F.world.floor(this.mark.x, this.mark.z); } F.fx.ring(1, this.mark, 1.25, t < D.hit[0] ? clamp(t * 1.4, 0, 0.75) : 0, { col: '#3b4247', w: 0.1, fill: 0.7 }); if (at(1.4)) { this.thump(this.mark, 0.9); if (!a.met && Math.hypot(I.pos.x - this.mark.x, I.pos.z - this.mark.z) < 1.35) this.strike(a, HIT.slam); F.say('Its hand is stuck. Now!', 1.6); } }
      if (D.stab) { if (t < D.stab - 0.2) { const k = Math.min(1, dt * 8), L = clamp(d, 1.6, 4.4), y = this.body.yaw + clamp(wrap(yaw - this.body.yaw), -0.6, 0.6); if (t0 < 0.05) this.mark.copy(I.pos); this.mark.x += (this.root.x + Math.sin(y) * L - this.mark.x) * k; this.mark.z += (this.root.z + Math.cos(y) * L - this.mark.z) * k; this.mark.y = F.world.floor(this.mark.x, this.mark.z); } F.fx.ring(1, this.mark, 0.8, t < D.stab ? clamp(t * 1.6, 0, 0.75) : 0, { col: '#3b4247', w: 0.1, fill: 0.7 }); if (at(D.stab)) { this.thump(this.mark, 0.6); if (Math.hypot(I.pos.x - this.mark.x, I.pos.z - this.mark.z) < 0.95) this.strike(a, HIT.stab); } }
      if (D.ring && at(D.ring)) { this.r = 0.3; this.rung = false; this.local(_a.set(-0.5, 0, 1.4), this.from); this.thump(this.from, 1); F.sfx('fToll', { at: this, gain: 1 }); }
      if (D.beam) this.gazing(a, dt, d, yaw);
      if (t >= D.T) { const next = a.n === 'stab' ? 'stuck' : null; if (next) this.go(next); else { this.act = null; F.fx.rings[1].visible = false; this.cool = [0.8, 0.7, 0.9][this.stage] * F.kind.rest; } }
    }
    // the ring
    if (this.r > 0) { this.r += dt * 5.4; const e = Math.hypot(I.pos.x - this.from.x, I.pos.z - this.from.z); F.fx.ring(0, this.from, this.r, clamp((8.5 - this.r) / 3, 0, 0.85), { w: 0.55, fill: 0.1 }); if (!this.rung && Math.abs(e - this.r) < 0.34) { this.rung = true; if (!(I.safe > 0 || I.h > 0.2 || I.s === 'down')) { I.lose(F.harm); F.met(this, HIT.ring, 'hit'); if (F.phase === 'on') I.freeze((F.knows('hush') ? 0.45 : 0.9) * F.kind.harm); } } if (this.r > 8.5) { this.r = -1; F.fx.ring(0, this.from, 0, 0); } }
    // where it can be got at
    if (this.weak) { if (a.n === 'slam') this.weakAt.copy(this.mark).y += 0.5; else if (a.n === 'stuck') { this.weakAt.lerpVectors(this.mark, this.p.handR.position, 0.16); } else { this.weakAt.copy(this.spring.position); this.weakAt.y = Math.min(this.weakAt.y, this.root.y + 1.2); } }
    this.warm = (this.warm || 0) + ((this.weak ? 1 : 0) - (this.warm || 0)) * Math.min(1, dt * 10); this.mat.userData.u.uOpen.value = this.warm * 0.3 + 0.05 * this.stage;
  }
  begin(d) { const l = this.stage === 0 ? ['slam', 'sweep', 'slam'] : this.stage === 1 ? ['stamp', 'stab'] : ['gaze', d < 5 ? 'sweep' : 'slam', 'stamp']; this.go(l[this.seq++ % l.length]); }
  go(n) { this.act = { n, d: ACTS[n], t: 0, met: false }; this.from0 = { ...this.cur, L: this.cur.L.clone(), R: this.cur.R.clone(), tip: this.cur.tip.clone() }; this.mark.copy(this.F.ilse.pos); this.F.sfx('fScrape', { at: this, gain: 0.8, rate: 0.6 }); this.gz = null; }
  strike(a, h) { if (a.met) return; const r = this.F.ilse.take(h, { pos: this.root, K: this.K }); if (r === 'dodged') { return; } a.met = true; this.F.met(this, h, r); }
  thump(p, k) { const F = this.F; F.sfx('fThud', { at: { pos: p }, gain: 1, rate: 0.7 }); F.fx.puff(_c.copy(p).setY(p.y + 0.1), 10, { r: 0.55, v: 2.2, a: 0.45 }); F.fx.kick(k); F.G.rumble(0.4 + 0.6 * k, 0.3, 260); F.fx.chips(_c, 6, STONE); }
  /** Its lamp looks for her. Standing in it is what it is afraid of on everyone's behalf. */
  gazing(a, dt, d, yaw) { const F = this.F, I = F.ilse, D = a.d, on = a.t > D.beam[0] && a.t < D.beam[1]; this.cold = on ? 1 : 0; if (!on) { this.beam.visible = false; this.inIt = 0; return; } this.gz ||= { x: this.root.x + Math.sin(this.body.yaw) * 3, z: this.root.z + Math.cos(this.body.yaw) * 3 }; const g = this.gz, k = 2.15 * dt, dx = I.pos.x - g.x, dz = I.pos.z - g.z, l = Math.hypot(dx, dz) || 1; g.x += (dx / l) * Math.min(l, k); g.z += (dz / l) * Math.min(l, k); this.spot.set(g.x, F.world.floor(g.x, g.z), g.z); F.fx.ring(1, this.spot, 1.2, 0.8, { col: '#dcebf2', w: 0.15, fill: 0.65 }); void d; void yaw; this.inIt = l < 1.15 && !(I.safe > 0) ? (this.inIt || 0) + dt : Math.max(0, (this.inIt || 0) - dt * 2); if (this.inIt > 0.55) { this.inIt = -1.2; I.lose(F.harm); F.met(this, HIT.ring, 'hit'); if (F.phase === 'on') I.freeze(0.9 * F.kind.harm); } }
  tipAt(out) { return out.copy(this.p.handR.position).addScaledVector(_y.copy(UP).applyQuaternion(this.p.pole.quaternion), 2.9); }

  take(m) {
    const F = this.F; if (!this.weak) return 'stone'; const dmg = m.dmg * 1.05; this.hp = Math.max(0, this.hp - dmg); F.stats.hits++; this.jolt = 1; if (this.hp <= 0) { this.fallen(); return 'hit'; }
    const st = this.hp / this.max < 0.34 ? 2 : this.hp / this.max < 0.67 ? 1 : 0; if (st > this.stage) { this.stage = st; this.seq = 0; this.act = null; this.cool = 2.2; F.sfx('fSpring', { at: this, gain: 1, rate: 0.5 }); F.sfx('fCrumble', { at: this, gain: 1 }); F.fx.kick(1); F.G.rumble(1, 0.7, 700); for (let i = 0; i < 4; i++) { _a.copy(this.p.torso.position).y += Math.random() - 0.4; F.fx.chips(_a, 10, STONE); F.fx.puff(_a, 5, { r: 0.7, v: 1.5 }); } F.hold(0.14); F.say(st === 1 ? 'It’s down on its knees. Go through the ring as it comes, then wait for the pole to stick.' : 'The lamp’s open. Keep out of the light until it bends down to look.', 4, true); }
    return 'hit';
  }
  fallen() { const F = this.F; this.act = null; this.s = 'beaten'; this.t = 0; F.holders.length = 0; F.fx.rings.forEach((r) => (r.visible = false)); this.beam.visible = false; this.r = -1; this.jolt = 1; F.slowT = 0.7; F.sfx('fSpring', { at: this, gain: 1, rate: 0.45 }); F.G.rumble(1, 0.6, 800); this.back = 1; F.phase = 'wind'; F.windT = 0; F.lampOf = this; F._wind = (real) => this.winding(real); }
  /** Kneeling, with its chest open. Whoever has the key knows what to do about that. */
  _yielding(dt) { void dt; }
  winding(real) {
    const F = this.F, I = F.ilse, t = (F.windT += real), S = this.spring.position; if (t < 1.6) return; if (!this.turned) { this.turned = 1; F.target = this; F.hands.reset(); F.board.say('{strike} Wind it.', 60); this.weakAt.copy(S); }
    if (this.turned === 1) { F.board.sayT = 1; if (F.hands.take('strike') || F.assist === 'story' || t > 14) { this.turned = 2; this.wT = 0; F.board.sayT = 0; if (I.unarmed) F.pickUp2(); I.enter('finish'); I._play('fgWind', 0.2); I.h = 0; } return; }
    this.wT += real; const dx = S.x - I.pos.x, dz = S.z - I.pos.z, d = Math.hypot(dx, dz) || 1; I.B.yaw += wrap(Math.atan2(dx, dz) - I.B.yaw) * Math.min(1, real * 8); if (this.wT < 0.8 && Math.abs(d - 1.35) > 0.05) { const v = clamp((d - 1.35) * 5, -5, 5) * real; I.pos.x += (dx / d) * v; I.pos.z += (dz / d) * v; }
    const n = Math.floor((this.wT - 0.75) / 0.4); if (this.wT > 0.75 && n < 3 && n !== this.wn) { this.wn = n; F.sfx('ratchet', { gain: 0.9, rate: 0.7 + n * 0.12 }); F.G.rumble(0.5, 0.6, 180); }
    if (this.wT > 2.1 && !this.shone) { this.shone = true; F.sfx('fFull', { gain: 0.9, rate: 0.75 }); F.G.sound.kindle?.(3); F.tune = 'fightWon'; F.fx.sparks(_a.copy(this.p.head.position).setY(this.p.head.position.y + 0.4), 30, { v: 3, life: 0.9 }); }
    if (this.shone) { this.lit = Math.min(1, this.lit + real * 0.9); const u = clamp((this.wT - 4.6) / 2.2, 0, 1); this.mat.userData.u.uFade.value = u * 1.02; if (u > 0 && F.G.frame % 3 === 0) { _a.copy(this.p.torso.position); _a.x += (Math.random() - 0.5) * 2; _a.y += (Math.random() - 0.6) * 3; F.fx.puff(_a, 3, { r: 0.6, v: 0.6, up: 0.4, T: 1.6 }); if (!this.crumbled) { this.crumbled = true; F.sfx('fCrumble', { at: this, gain: 1, rate: 0.7 }); } } }
    if (this.wT > 7.6) { this.back = 0; this.s = 'gone'; F._end('won'); }
  }

  /* ------------------------------------------------------------ how it stands */

  pose(dt) {
    const P = this.p, W = this.F.world, C = this.cur, B = this.base, a = this.act, tm = this.F.time; if (this.s === 'gone') { this.g.visible = false; return; }
    // between keys
    let T = { ...B }, T2 = null, u = 0; if (a) { const k = a.d.keys; let i = 0; while (i < k.length - 2 && k[i + 1].t <= a.t) i++; u = clamp((a.t - k[i].t) / (k[i + 1].t - k[i].t), 0, 1); const quick = k[i + 1].t - k[i].t < 0.25; u = quick ? u * u : u * u * (3 - 2 * u); T = { ...B, ...k[i] }; T2 = { ...B, ...k[i + 1] }; if (i === 0 && this.from0) T = { ...T, ...this.from0 }; }
    if (this.s === 'beaten') { T = this.shone ? { ...KNEEL, hip: 1.5, bend: 0.12, head: 0.0, L: [1.0, 0.75, 1.0], R: [-1.2, 1.7, 0.9], tip: [0, 1, 0.1] } : { ...KNEEL, hip: 1.2, bend: 0.85, head: 0.35, L: [1.3, 0.2, 1.5], R: [-1.3, 0.9, 1.4], tip: [-0.6, -0.2, 0.7] }; T2 = null; }
    const val = (q, key, out) => { const v = q[key]; if (v === 'mark') return this.unlocal(this.mark, out).setY(out.y + 0.28); if (v === 'jab') { this.unlocal(this.mark, out); const l = Math.hypot(out.x, out.z) || 1; return out.set(out.x * 0.42 - 0.25, 1.75 + 0.1 * l, out.z * 0.42); } if (v === 'aim') { this.unlocal(this.mark, out); return out.sub(this.cur.R).normalize(); } return v.isVector3 ? out.copy(v) : out.fromArray(v); };
    const free = !a, k = free ? Math.min(1, dt * (this.s === 'beaten' ? 3.2 : 3.6)) : 1, mix = (key) => (T2 ? T[key] + (T2[key] - T[key]) * u : T[key]); for (const key of ['hip', 'bend', 'twist', 'head']) C[key] += (mix(key) - C[key]) * k; for (const key of ['L', 'R', 'tip']) { val(T, key, _a); if (T2) _a.lerp(val(T2, key, _b), u); C[key].lerp(_a, k); }
    this.jolt = Math.max(0, (this.jolt || 0) - dt * 5); const breathe = Math.sin(tm * 1.1) * 0.035, yaw = this.body.yaw, H = V(this.root.x, this.root.y + C.hip + breathe - 0.1 * this.jolt, this.root.z); this._feet(dt, H);
    P.hips.position.copy(H); P.hips.rotation.set(C.bend * 0.2, yaw + C.twist * 0.35, 0, 'YXZ'); P.torso.position.copy(H).y += 0.18; P.torso.rotation.set(C.bend + 0.06 * this.jolt, yaw + C.twist, Math.sin(tm * 47) * 0.04 * this.jolt, 'YXZ'); P.torso.updateMatrix();
    const on = (x, y, z, out) => out.set(x, y, z).applyMatrix4(P.torso.matrix); on(0, 2.1, 0.12, P.head.position); P.head.rotation.set(C.bend * 0.45 + C.head, yaw + C.twist * 0.5, 0, 'YXZ'); P.head.updateMatrix(); on(0, 0.95, 0.42, this.spring.position); this.spring.rotation.set(C.bend, yaw + C.twist, tm * (this.shone ? 1.2 : 0.25), 'YXZ'); this.flame.position.set(0, 0.42, 0).applyMatrix4(P.head.matrix);
    for (const s of ['L', 'R']) {
      const x = s === 'L' ? 1 : -1, S = on(0.88 * x, 1.5, 0, _a).clone(), T3 = this.local(C[s], V()), e = joint(S, T3, UA, FA, _b.set(Math.cos(yaw) * x, -0.35, -Math.sin(yaw) * x).clone(), V()), d = V().subVectors(T3, S), L = UA + FA - 0.02; if (d.length() > L) T3.copy(S).addScaledVector(d.normalize(), L); lay(P['upperArm' + s], S, e); lay(P['foreArm' + s], e, T3); P['hand' + s].position.copy(T3); if (s === 'L') { P.handL.quaternion.copy(P.foreArmL.quaternion); } else P.handR.quaternion.copy(P.foreArmR.quaternion);
      const h = _a.set(0.42 * x, -0.05, 0).applyQuaternion(_q.setFromEuler(new THREE.Euler(0, yaw, 0))).add(H).clone(), f = _b.copy(this.feet[s]).setY(this.feet[s].y + 0.3).clone(), kn = joint(h, f, TH, SH, _c.set(Math.sin(yaw) + Math.cos(yaw) * x * 0.35, 0.1, Math.cos(yaw) - Math.sin(yaw) * x * 0.35).clone(), V()); lay(P['thigh' + s], h, kn); lay(P['shin' + s], kn, f); P['foot' + s].position.copy(this.feet[s]); P['foot' + s].rotation.y = yaw;
    }
    P.pole.position.copy(P.handR.position); _a.copy(C.tip).applyAxisAngle(UP, yaw).normalize(); P.pole.quaternion.setFromUnitVectors(UP, _a);
    // the lamp: cold while it looks, warm once it has been wound
    const L = this.lit; this.flame.material.color.setRGB(0.28 + 0.9 * this.cold + 2.6 * L, 0.32 + 1.0 * this.cold + 1.5 * L, 0.34 + 1.15 * this.cold + 0.55 * L); this.spring.material.emissiveIntensity = 0.35 + (this.weak && a?.n === 'gaze' ? 2.2 : 0) + 2 * L + (this.turned === 1 ? 1.4 + Math.sin(tm * 6) * 0.6 : 0);
    if (this.cold && this.gz) { const b = this.beam; b.visible = true; b.position.copy(this.flame.position); _a.subVectors(this.spot, b.position); const l = _a.length(); b.scale.set(1.15, l, 1.15); b.quaternion.setFromUnitVectors(_b.set(0, -1, 0), _a.normalize()); } else this.beam.visible = false;
    this.g.updateMatrixWorld(true); void W; void _m;
  }
  unlocal(p, out) { const s = Math.sin(this.body.yaw), c = Math.cos(this.body.yaw), x = p.x - this.root.x, z = p.z - this.root.z; return out.set(x * c - z * s, p.y - this.root.y, x * s + z * c); }
  /** Big slow feet: one goes when it has been left too far behind, and the ground knows about it. */
  _feet(dt, H) {
    const yaw = this.body.yaw, kneel = this.stage === 1 || this.s === 'beaten', want = (s, out) => { const x = s === 'L' ? 0.62 : -0.62, z = kneel ? (s === 'L' ? 0.75 : -0.75) : s === 'L' ? 0.3 : -0.35; return out.set(H.x + x * Math.cos(yaw) + z * Math.sin(yaw), this.root.y, H.z - x * Math.sin(yaw) + z * Math.cos(yaw)); }, g = this.gait;
    if (g) { g.t = Math.min(1, g.t + dt / 0.5); const f = this.feet[g.s]; want(g.s, _a); f.lerpVectors(g.from, _a, g.t * g.t * (3 - 2 * g.t)); f.y = this.root.y + Math.sin(g.t * PI) * 0.4; if (g.t >= 1) { this.F.sfx?.('fThud', { at: { pos: f }, gain: 0.55, rate: 0.75 }); if (this.F.fx) { this.F.fx.puff(_c.copy(f), 3, { r: 0.35, v: 0.9 }); this.F.fx.kick(0.22); } this.F.G.rumble(0.22, 0.05, 90); this.gait = null; this.lastFoot = g.s; } return; }
    let best = null, bd = 0.42; for (const s of ['L', 'R']) { const d = want(s, _a).distanceTo(this.feet[s]) - (s === this.lastFoot ? 0.15 : 0); if (d > bd) { bd = d; best = s; } } if (best) this.gait = { s: best, t: 0, from: this.feet[best].clone() };
  }
  retire() { this.F.G.scene.remove(this.g); this.mat.dispose(); this.light.dispose(); }

  /** For the automated player: what anybody can see needs doing. */
  advice(I) {
    const a = this.act, d = Math.hypot(I.pos.x - this.root.x, I.pos.z - this.root.z), to = Math.atan2(this.pos.x - I.pos.x, this.pos.z - I.pos.z);
    if (this.r > 0 && !this.rung) { const e = Math.hypot(I.pos.x - this.from.x, I.pos.z - this.from.z), l = (e - this.r) / 5.4; if (l > 0 && l < 0.2) return { dodge: true, yaw: Math.atan2(this.from.x - I.pos.x, this.from.z - I.pos.z) }; }
    if (a && !this.weak) { const D = a.d; if (a.n === 'sweep' && a.t > D.hit[0] - 0.05 && a.t < D.hit[1]) { const p = this.tipAt(V()), y = Math.atan2(p.x - this.root.x, p.z - this.root.z); if (Math.abs(wrap(this.yawTo(I.pos) - y)) < 0.95 && d < 5) return { dodge: true, yaw: to - 1.4 }; } const hitT = D.hit?.[0] ?? D.stab; if (a.n !== 'sweep' && hitT && a.t > hitT - 0.3 && a.t < hitT + 0.12 && Math.hypot(I.pos.x - this.mark.x, I.pos.z - this.mark.z) < 1.4) return { dodge: true, yaw: Math.atan2(I.pos.x - this.mark.x, I.pos.z - this.mark.z) }; if (this.cold) return { yaw: to + 1.5, run: true }; return d > 4.4 ? { yaw: to } : { yaw: to + 1.5 }; }
    if (this.weak) return this.F.reach(this) > 1.5 ? { yaw: to, run: true } : { yaw: to, strike: true }; return d > 4.2 ? { yaw: to } : d < 2.4 ? { yaw: to + PI } : { yaw: to + 1.5 };
  }
}
const SHADOW = new THREE.MeshBasicMaterial(), STONE = new THREE.Color('#9b9d9b');
