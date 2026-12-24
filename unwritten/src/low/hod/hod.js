// The Hod: a hill that walks. The Makers built it to carry beds of land out and lay them, and it is still carrying the last.
//
// What it is (canon): it goes round the plot that was pegged out for that bed and never filled. The bed is held on its back by
// three fired pins, so it cannot put it down, and it does not stop. It does nothing to him: if he stands in its way it waits.
// Whoever wants it to stop has to climb up there and break them out, and it plainly feels it. Never said: who pinned it, or
// why; whether it is glad; whether, at the end, it is asleep.
//
//   walk    round and round (plan.js RING), a leg at a time. A leg's joint opens while that leg is off the ground, and only then.
//   kneel   the plumb (gameplay/plumb.js) thrown into an open joint: it cannot close, and that corner of the hill comes down to
//           where he can take hold of it. It stays down while the plumb is in there; called back, or shaken out after KEPT, it gets up.
//   up it   rider.js: holding on to the flank, his grip, standing on the back, being carried, being thrown.
//   shake   told a second ahead: after a blow on a pin, and every so often while he is up there. Hold on.
//   lay     the third pin out: it carries the bed in to the plot, side on, leans, and lets it slide; then folds up beside it.
//
// before(dt) runs ahead of his own step (main.js), so the ground has moved before he stands on it. update(dt, ctx) is the rest.

import * as THREE from 'three';
import { TAU, lerp, clamp, clamp01, smoothstep, damp, angleDiff, makeRng } from '../../core/math.js';
import { ROW } from '../../world/strata.js';
import { movingMat, growingMat } from '../wild/mats.js';
import { bed, part, grassGeo, bushGeo, headGeo as seedGeo } from '../wild/shapes.js';
import { Puffs } from '../../descent/life/puffs.js';
import { Hill, bodyGeo, loadGeo, thighGeo, shinGeo, footGeo, neckGeo, headGeo, jointGeo } from './body.js';
import { Back, Flank, Slab, post } from './shape.js';
import { Rider } from './rider.js';
import { tread, grind, groan, pin as pinSound, laid } from './sound.js';
import { RING, PLOT, STAND, BODY, UP, KNEEL, DOWN, LOAD, PINS, PIN_HP, HIP, FOOT, THIGH, SHIN, ANKLE, SHEERS, STACKS, FLAGS } from './plan.js';

const V = THREE.Vector3, NEAR = 270, FAR = 300, KEPT = 24, STRIDE = 5.6, SWING = 0.245, N = 4, NECK = 4;
const ORDER = [0.25, 0.75, 0, 0.5];                       // when in its stride each leg goes: hind left, fore left, hind right, fore right
const SIDE = [1, -1, 1, -1], END = [1, 1, -1, -1];        // fore left, fore right, hind left, hind right
const AMBER = new THREE.Color('#ffc46a'), TEAL = new THREE.Color('#7fe0d0'), DARK = new THREE.Color('#2a1c12');
const _a = new V(), _b = new V(), _c = new V(), _d = new V(), _x = new V(), _y = new V(), _z = new V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new V(1, 1, 1), _col = new THREE.Color(), _q2 = new V();

export class Hod {
  constructor(low) {
    this.low = low; this.game = null; this.built = false; this._g = null; this.t = 0; this.mode = 'walk'; this.mt = 0; this.on = false;
    this.pos = new V(RING.x, 0, RING.z + RING.rz); this.yaw = Math.PI / 2; this.h = UP; this.roll = 0; this.pitch = 0; this.speed = 0; this.phase = 0; this.dyaw = 0; this.ground = -78.95;
    this.m = new THREE.Matrix4(); this.slabM = new THREE.Matrix4(); this.shake = 0; this.shakeT = -1; this.calm = 9; this.knee = -1; this.out = 0; this.looks = 0; this.wake = 1;
    this.legs = SIDE.map((sx, i) => ({ i, sx, sz: END[i], x: 0, z: 0, y: 0, ax: 0, az: 0, tx: 0, tz: 0, up: false, u: 0, open: 0, knee: new V(), foot: post(1.35), shin: post(0.95) }));
    this.pins = PINS.map((p, i) => ({ i, ...p, hp: PIN_HP, gone: 0, wob: 0, world: new V() })); this.head = new V(); this.headTo = new V(0, -0.9, 12.4); this.headAt = new V(0, -0.9, 12.4);
    this.rider = new Rider(this); this.marks = this.legs.map((l) => this._mark(l)); this.prompt = '';
  }
  get flags() { return this.game.player.progress.flags; }
  get done() { return this.mode === 'rest'; }
  register(I, game) {
    this.game = game; this._I = I; const F = this.flags; this.proxies = this.pins.map((p) => this._proxy(p)); game.plumbMarks = this.marks; game.controller.wall = this.rider;
    const at = this.sheersAt = new V(SHEERS.x, this.low.land.groundAt(SHEERS.x, SHEERS.z) + 1.0, SHEERS.z);
    // what Focus keeps the view on: the thing itself, and as a leg comes up, the lit joint of it
    const H = this; this.eye = new V(); this.watch = { get x() { return H.eye.x; }, get y() { return H.eye.y; }, get z() { return H.eye.z; }, get live() { return H.on && H.built && !H.done && H.d < 48 && !H.rider.aboard && !H.rider.on; } }; game.watch = this.watch;
    this.item = I.add({ id: 'hod-plumb', position: at, radius: 1.8, prompt: 'Take the bob down', enabled: false, onInteract: () => game.controller.startInteract(at, 0.8, () => this._take()) });
    this._from(F);
  }
  /** As the save left it. */
  _from(F) { if (F[FLAGS.laid]) { this._settle((F[FLAGS.laid] - 1) & 3); return; } const n = Math.min(2, F[FLAGS.pins] | 0); this.out = n; this.pins.forEach((p, i) => { p.gone = i < n ? 9 : 0; p.hp = i < n ? 0 : PIN_HP; }); this._home(); }
  _home() { this.mode = 'walk'; this.mt = 0; this.knee = -1; this.h = UP; this.roll = this.pitch = 0; for (const l of this.legs) { l.up = false; this._homeOf(l, 0, _a); l.x = _a.x; l.z = _a.z; l.y = 0; } }
  _take() {
    const g = this.game, P = g.plumb; if (!P || P.has) return; P.give(); this.item.enabled = false;
    const k = { keyboard: 'V', gamepad: 'RB', touch: 'the plumb button' }[g.input.lastDevice] || 'V';
    g.hud.toast('The plumb', `<i>A mason\u2019s bob, hung up out of the sand by someone who meant to come back to it. Your light runs down the cord and into it, as if it were one more finger.</i><br><small>${k} throws it. ${k} again calls it back. It strikes what it meets, going and coming.${g.input.lastDevice === 'gamepad' ? ' (X is the strike.)' : ''}</small>`, 11);
    if (g.sound.memory) g.sound.memory(g.controller.pos); g.post.pulse('memory', 0.6); g.character.surge(3, 1.8, 1); g.journalNew = true;
  }

  // ---------------------------------------------------------------- made
  *_build() {
    const W = this.low.world, st = W.strata, sh = W.shared, g = this.group = new THREE.Group(); g.name = 'hod'; g.visible = false; this.low.group.add(g); this.hill = new Hill(st); yield;
    const rock = movingMat(sh, { dust: 0.42, close: 1 }), add = (o, n) => { o.name = n; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o; }, inst = (geo, mat, n, name) => { const m = add(new THREE.InstancedMesh(geo, mat, n), name); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; };
    this.body = add(new THREE.Mesh(bodyGeo(st, this.hill), rock), 'hod-body'); this.body.matrixAutoUpdate = false; yield;
    this.slab = add(new THREE.Mesh(loadGeo(st), rock), 'hod-bed'); this.slab.matrixAutoUpdate = false; yield;
    this.thighs = inst(thighGeo(st), rock, N, 'hod-thighs'); this.shins = inst(shinGeo(st), rock, N, 'hod-shins'); yield;
    this.feet = inst(footGeo(st), rock, N, 'hod-feet'); this.neck = inst(neckGeo(st), rock, NECK, 'hod-neck'); yield;
    this.headM = add(new THREE.Mesh(headGeo(st), rock), 'hod-head'); this.headM.matrixAutoUpdate = false; yield;
    // what is lit in it: the joints (while they are open), the seam across its face, the caps of the pins
    const glow = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: true }), lit = (geo, n, name) => { const m = inst(geo, glow, n, name); m.castShadow = false; for (let i = 0; i < n; i++) m.setColorAt(i, DARK); return m; };
    this.joints = lit(new THREE.CylinderGeometry(0.8, 0.8, 1.8, 18), N, 'hod-joints'); this.plates = inst(jointGeo(st), rock, N, 'hod-plates'); this.seam = lit(new THREE.BoxGeometry(1.5, 0.07, 0.1), 1, 'hod-seam');
    const teal = bed(st, ROW.ARCH, 'turquoise'), red = bed(st, ROW.ARCH, 'terracotta'), L = (p, n) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n);
    this.pinM = inst(part(L([[0.1, -0.5], [0.17, -0.1], [0.2, 0.8], [0.17, 1.04], [0.3, 1.08], [0.33, 1.22], [0.25, 1.32], [0.001, 1.34]], 12), ROW.ARCH, (x, y) => (y > 1.06 ? teal : red + y * 0.3), (x, y) => (y < 0.05 ? 0.5 : 0.9)), rock, 3, 'hod-pins');
    this.caps = lit(L([[0.001, 1.36], [0.15, 1.355], [0.19, 1.32], [0.15, 1.3]], 12), 3, 'hod-caps');
    // the bands over the bed, one to a pin, gone with it
    const w = bed(st, ROW.WOOD, st.columns[ROW.WOOD].beds[0].color); this.bands = [[0, -2.7, 0], [0, 2.2, 0], [0, 0, 1]].map(([x, z, long], i) => { const G = long ? new THREE.BoxGeometry(0.3, 0.07, LOAD.hz * 2 + 1.9, 1, 1, 12) : new THREE.BoxGeometry(LOAD.hx * 2 + 1.5, 0.07, 0.3, 12, 1, 1); const q = G.attributes.position, half = long ? LOAD.hz : LOAD.hx, top = LOAD.y1 - LOAD.y0 + 0.05; for (let k = 0; k < q.count; k++) { const u = Math.abs(long ? q.getZ(k) : q.getX(k)); q.setY(k, q.getY(k) + (u > half ? lerp(top, 0.45, clamp01((u - half) / 0.75)) : top)); } G.computeVertexNormals(); const m = add(new THREE.Mesh(part(G, ROW.WOOD, w, 0.75), rock), 'hod-band-' + i); m.position.set(x, 0, z); m.updateMatrix(); m.own = m.matrix.clone(); m.matrixAutoUpdate = false; return m; }); yield;
    // dry growth on its back and along its ledges, and what comes up out of the bed once it is down
    const r = makeRng(4711), at = [], hill = this.hill; for (let i = 0; i < 60; i++) { const a = r() * TAU, q = 0.6 + 0.36 * Math.sqrt(r()), R = hill.edge(a) * q, x = Math.sin(a) * R, z = Math.cos(a) * R; if (Math.abs(x) < LOAD.hx + 0.3 && Math.abs(z) < LOAD.hz + 0.3) continue; at.push([x, hill.back(x, z) - 0.03, z, 0.55 + r() * 0.5, r() * 6]); }
    for (let i = 0; i < 90; i++) { const a = r() * TAU, B = hill.beds.filter((b) => b.hard > 0.7), b = B[(r() * B.length) | 0], p = hill.at(a, b.b - 0.02, _a, -0.06); at.push([p.x, b.b - 0.02, p.z, 0.3 + r() * 0.4, r() * 6]); }
    this.grass = add(new THREE.InstancedMesh(grassGeo(), growingMat(sh, 150, { sway: 0.1 }), at.length), 'hod-grass'); this.grass.castShadow = false; this.grass.matrixAutoUpdate = false; at.forEach(([x, y, z, s, yw], i) => this.grass.setMatrixAt(i, _m.compose(_a.set(x, y, z), _q.setFromEuler(_e.set(0, yw, 0)), _b.set(s, s, s))));
    this.bush = add(new THREE.Mesh(bushGeo(st), growingMat(sh, 260, { sway: 0.05 })), 'hod-bush'); this.bush.matrixAutoUpdate = false; this.bush.own = new THREE.Matrix4().compose(new V(-2.0, hill.back(-2.0, -5.1), -5.1), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 2.2, 0)), new V(1.7, 1.9, 1.7));
    this.sprouts = []; for (let i = 0; i < 120; i++) { const e = r() < 0.35 ? 1.04 : 1; this.sprouts.push([(r() * 2 - 1) * (LOAD.hx - 0.15) * e, (r() * 2 - 1) * (LOAD.hz - 0.15) * e, 0.35 + r() * 0.5, r() * 6, r() * 6]); }
    const green = new THREE.Color('#a9d38f'); this.green = [grassGeo(), seedGeo()].map((G, k) => { const m = add(new THREE.InstancedMesh(G, growingMat(sh, 90, { sway: 0.09, tint: k ? new THREE.Color('#d9efb0') : green }), 60), 'hod-green-' + k); m.castShadow = false; m.matrixAutoUpdate = false; m.count = 0; return m; }); yield;
    this._sheers(g, st, sh); this.puffs = new Puffs(g, 220, '#d9c29a'); this.puffs.pts.name = 'hod-dust'; this.puffs.pts.material.size = 0.3;
    const C = W.collision, who = this.who = { y: 0 }; this.back = new Back(hill, this); this.flank = new Flank(hill, who); this.slabS = new Slab(); this.headS = post(1.5); this.stackS = STACKS.map((s) => post(s.r + 0.12));
    this.shapes = [this.back, this.flank, this.slabS, this.headS, ...this.stackS, ...this.legs.flatMap((l) => [l.foot, l.shin])]; for (const s of this.shapes) C.add(s);
    if (this._laidAt !== undefined) this._settle(this._laidAt); else this._home();
    this._place(0); this._pose(0); this.built = true; if (this.game.warm) this.game.warm.add(g, null, true);
  }
  /** Three sticks and a cord, and the bob on it. */
  _sheers(g, st, sh) {
    const w = bed(st, ROW.WOOD, st.columns[ROW.WOOD].beds[0].color), y = this.low.land.groundAt(SHEERS.x, SHEERS.z), geos = [], H = 2.15;
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.4, G = new THREE.CylinderGeometry(0.035, 0.05, H + 0.35, 6); G.translate(0, (H + 0.35) / 2, 0); G.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.cos(a) * -0.36, 0, Math.sin(a) * 0.36)).setPosition(Math.sin(a) * 0.76, 0, Math.cos(a) * 0.76)); geos.push(part(G, ROW.WOOD, w, 0.8)); }
    const A = geos.map((q) => { const m = new THREE.Mesh(q, movingMat(sh, { dust: 0.2 })); m.name = 'hod-sheers'; m.castShadow = m.receiveShadow = true; m.position.set(SHEERS.x, y - 0.05, SHEERS.z); g.add(m); return m; }); this.sheers = A;
  }

  // ---------------------------------------------------------------- where it is
  _groundAt(x, z) { return this.low.land.groundAt(x, z); }
  /** A leg's own place on the ground, `ahead` metres further on. */
  _homeOf(l, ahead, out) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw), x = l.sx * FOOT.x, z = l.sz * FOOT.z + ahead; return out.set(this.pos.x + x * c + z * s, 0, this.pos.z - x * s + z * c); }
  _place(dt) {
    const S = this.shake, t = this.t, w = this.mode === 'walk' || this.mode === 'bring' ? Math.min(1, this.speed) : 0, p = this.phase * TAU;
    const roll = this.roll + 0.028 * w * Math.sin(p) + S * (0.085 * Math.sin(t * 11.3) + 0.03 * Math.sin(t * 23)), pitch = this.pitch + 0.018 * w * Math.sin(p * 2 + 0.7) + S * 0.05 * Math.sin(t * 8.7 + 1), y = this.h + 0.09 * w * Math.sin(p * 2) + 0.05 * Math.sin(t * 0.9) * this.wake + S * 0.2 * Math.sin(t * 9.7);
    this.pos.y = damp(this.pos.y || this.ground, this._groundAt(this.pos.x, this.pos.z), 3, dt || 9);
    this.m.makeRotationFromEuler(_e.set(pitch, this.yaw, roll, 'YXZ')).setPosition(this.pos.x, this.pos.y + y, this.pos.z);
    if (!this.slide) this.slabM.copy(this.m).multiply(_m.makeRotationFromEuler(_e.set(0, 0.03 * this.out, 0)).setPosition(0.12 * this.out * (this.out > 1 ? 1 : -0.6), LOAD.y0, 0));
    this.back.sync(this.m); this.flank.sync(this.m); this.slabS.sync(this.slabM);
  }

  before(dt) {
    if (!this.built || !this.on) return; const c = this.game.controller; this.t += dt; this.mt += dt; this.who.y = c.pos.y;
    this.rider.take(c); const y0 = this.yaw; this._think(dt); this._shaking(dt); this._place(dt); this.dyaw = angleDiff(y0, this.yaw); this.rider.carry(c, dt);
  }
  _to(mode) { this.mode = mode; this.mt = 0; }
  _think(dt) {
    const c = this.game.controller, S = this.game.sound, k = this.mode;
    if (k === 'walk') {
      // round and round: after a point a little way ahead of it on the round. Faster, a little, with each pin gone
      const a = Math.atan2((this.pos.x - RING.x) / RING.rx, (this.pos.z - RING.z) / RING.rz) + 0.42; this._go(dt, RING.x + Math.sin(a) * RING.rx, RING.z + Math.cos(a) * RING.rz, this._waits(dt, c) ? 0 : 1.0 + 0.22 * this.out);
      if (this.rider.aboard && this.shakeT < 0 && (this.calm -= dt) <= 0) this.startle(0.8);
    } else if (k === 'kneel') {
      const l = this.legs[this.knee]; this.speed = damp(this.speed, 0, 5, dt); this._lean(dt, UP - KNEEL.drop, -l.sx * KNEEL.roll, l.sz * KNEEL.pitch, this.mt < 1.4 ? 4.2 : 6); this._plant(dt);
      const P = this.game.plumb, held = P && P.mark === this.marks[this.knee]; if (!this._hit && this.mt > 0.75) { this._hit = true; this._thud(l.x, l.z, 1.3); }
      if (held && this.mt > KEPT - 1.6 && this.shakeT < 0 && !this._last) { this._last = true; this.startle(1); }
      if (!held || this.mt > KEPT) { if (held) P.drop(); this.knee = -1; this._to('rise'); grind(S, this.pos, 1.6); this.calm = 5; }
    } else if (k === 'rise') { this._lean(dt, UP, 0, 0, 2.1); this._plant(dt); if (this.mt > 1.9) this._to(this.out >= 3 ? 'freed' : 'walk'); }
    else if (k === 'freed') { this.speed = damp(this.speed, 0, 3, dt); this._lean(dt, UP, 0, 0, 2); this._plant(dt); if (this.mt > 3.2) { this._choose(); this._to('bring'); } }
    else if (k === 'bring') { const w = this.way[0], d = Math.hypot(w[0] - this.pos.x, w[1] - this.pos.z), end = this.way.length === 1; this._go(dt, w[0], w[1], end ? clamp(d * 0.5, 0.25, 1.5) : 1.7, end ? 0.5 : 0.34); if (d < (end ? 0.45 : 3.2) || (end && this._past(w))) { this.way.shift(); if (!this.way.length) { this._to('lay'); groan(S, this.pos, 0.7); } } }
    else if (k === 'lay') this._lay(dt);
    else if (k === 'rest') { this.speed = 0; this._lean(dt, DOWN, 0, 0, 1.4); this._plant(dt); this.wake = damp(this.wake, 0, 0.35, dt); }
  }
  _past(w) { return (w[0] - this.pos.x) * Math.sin(this.yaw) + (w[1] - this.pos.z) * Math.cos(this.yaw) < 0; }
  _lean(dt, h, roll, pitch, r) { this.h = damp(this.h, h, r, dt); this.roll = damp(this.roll, roll, r, dt); this.pitch = damp(this.pitch, pitch, r, dt); }
  /** He is standing in front of it: it stops, and looks at him a while. */
  _waits(dt, c) {
    const s = Math.sin(this.yaw), q = Math.cos(this.yaw), dx = c.pos.x - this.pos.x, dz = c.pos.z - this.pos.z, f = dx * s + dz * q, l = Math.abs(dx * q - dz * s), there = !this.rider.aboard && f > 6 && f < 17.5 && l < 5;
    this.looks = there ? Math.min(9, this.looks + dt) : Math.max(0, this.looks - dt * 0.6); return there && this.looks < 8;
  }
  _go(dt, x, z, v, turn = 0.2) {
    this.speed = damp(this.speed, v, 1.6, dt); const want = Math.atan2(x - this.pos.x, z - this.pos.z); this.yaw += clamp(angleDiff(this.yaw, want), -turn * dt, turn * dt) * clamp01(this.speed);
    this.pos.x += Math.sin(this.yaw) * this.speed * dt; this.pos.z += Math.cos(this.yaw) * this.speed * dt; this._lean(dt, UP, 0, 0, 2); this._step(dt);
  }
  /** The legs, one after another: each taken up when its turn comes, and put down where the body will be over it. */
  _step(dt) {
    const T = STRIDE / Math.max(0.5, this.speed); if (this.speed > 0.12 || this.legs.some((l) => l.up)) this.phase = (this.phase + dt / T) % 1;
    for (const l of this.legs) {
      const p = (this.phase - ORDER[l.i] + 1) % 1;
      if (!l.up && p < SWING * 0.5 && this.speed > 0.12) { l.up = true; l.u = 0; l.ax = l.x; l.az = l.z; grind(this.game.sound, this._v3(l.x, 2, l.z), 0.7, 0.5); }
      if (l.up) { l.u = Math.min(1, l.u + dt / (T * SWING)); this._homeOf(l, STRIDE * (1 - SWING) * 0.5 * Math.min(1, this.speed) + this.speed * (1 - l.u) * T * SWING, _a); l.tx = _a.x; l.tz = _a.z; this._air(l); }
    }
  }
  /** Nobody walks: whatever is up comes down. */
  _plant(dt) { for (const l of this.legs) if (l.up) { l.u = Math.min(1, l.u + dt * 1.6); if (l.i === this.knee) this._homeOf(l, 0.4, _a); else this._homeOf(l, 0, _a); l.tx = _a.x; l.tz = _a.z; this._air(l); } }
  _air(l) { const u = l.u, e = smoothstep(0.08, 0.86, u); l.x = lerp(l.ax, l.tx, e); l.z = lerp(l.az, l.tz, e); l.y = 1.35 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 1.1); if (u >= 1) { l.up = false; l.y = 0; this._thud(l.x, l.z, l.i === this.knee ? 0.6 : 1); } }
  _v3(x, up, z) { return _d.set(x, this.pos.y + up, z); }
  _thud(x, z, k) {
    const g = this.game, c = g.controller, d = Math.hypot(c.pos.x - x, c.pos.z - z), y = this._groundAt(x, z), near = this.rider.aboard ? 0.28 : clamp01(1 - (d - 3) / 26); tread(g.sound, this._v3(x, 0, z), k);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; this.puffs.spawn(x + Math.sin(a) * 1.5, y + 0.08, z + Math.cos(a) * 1.5, 2, 0.7, Math.sin(a) * 2.2 * k, Math.cos(a) * 2.2 * k, 1.5); }
    if (near > 0) { g.cam.shake = Math.max(g.cam.shake, 0.09 * near * near * k); g.input.rumble(0.55 * near * k, 0.12 * near, 150); }
    if (d < 1.95 && c.pos.y < y + 1.2 && !c.invulnerable && !g.cine) { const ux = (c.pos.x - x) / (d || 1), uz = (c.pos.z - z) / (d || 1); g.player.damage(14, 'hod'); c.hurt(true); if (g.drafts && g.drafts.kb) g.drafts.kb.set(ux * 9, 0, uz * 9); }
  }

  // ---------------------------------------------------------------- the shaking
  /** It has had enough: a second's telling, then the shaking itself. k: how hard. */
  startle(k = 1) { if (this.shakeT >= 0 || this.out >= 3) return; this.shakeT = 0; this.shakeK = k; groan(this.game.sound, this.pos, 0.9, 1); this.game.input.rumble(0.25, 0.35, 700); }
  get warned() { return this.shakeT >= 0 && this.shakeT < 1.05 + 2.1; }
  _shaking(dt) {
    if (this.shakeT < 0) { this.shake = damp(this.shake, 0, 6, dt); return; }
    const t = this.shakeT += dt, k = this.shakeK; this.shake = t < 1.05 ? 0.07 * smoothstep(0, 1, t) : k * smoothstep(1.05, 1.3, t) * (1 - smoothstep(2.75, 3.25, t));
    if (this.shake > 0.4 && (this._st = (this._st || 0) - dt) <= 0) { this._st = 0.24; const g = this.game; if (this.rider.near) { g.cam.shake = Math.max(g.cam.shake, 0.06); g.input.rumble(0.6, 0.5, 220); } grind(g.sound, this.pos, 0.35, 0.8); for (let i = 0; i < 5; i++) { this.hill.at(Math.random() * TAU, BODY.y1 - Math.random() * 3, _a).applyMatrix4(this.m); this.puffs.spawn(_a.x, _a.y, _a.z, 2, 0.8, 0, 0, 1.6); } }
    if (t > 3.3) { this.shakeT = -1; this.calm = 8.5 + Math.random() * 4; }
  }

  // ---------------------------------------------------------------- the joints, and the pins
  _mark(l) { const H = this; return { get x() { return l.knee.x; }, get y() { return l.knee.y; }, get z() { return l.knee.z; }, r: 1.25, get live() { return H.on && H.built && H.mode === 'walk'; }, get open() { return H.mode === 'walk' && l.open > 0.35; }, take: () => H._lodged(l), ring: () => H._shut(l) }; }
  /** The plumb came to a joint while it was open: it is in there now. */
  _lodged(l) {
    this.knee = l.i; this._hit = this._last = false; this._to('kneel'); this.looks = 0; const g = this.game; groan(g.sound, this.pos, 1, 0.6); g.hitStop = Math.max(g.hitStop, 0.09); g.cam.kick(0, -0.05, 0, 2); g.input.rumble(0.7, 0.6, 260); g.rings.spawn(l.knee, _y.set(0, 1, 0), 2.4);
    if (!this.flags[FLAGS.kneel]) { g.player.setFlag(FLAGS.kneel); g.hud.toast('It kneels', '<i>The joint cannot close on it. While the plumb is in there, that corner of the hill stays down.</i><br><small>Jump at the flank to take hold. Push up to climb.</small>', 8); }
  }
  /** ...or while it was shut. */
  _shut(l) { const g = this.game; if (!this._told && !this.flags[FLAGS.kneel]) { this._told = true; g.hud.toast('It rings off', '<i>The joint is shut tight while the leg has the hill\u2019s weight on it.</i>', 5); } }
  _proxy(p) {
    const H = this; return { name: 'hod-pin', group: new THREE.Group(), attention: { enabled: false }, mode: null, bodyR: 0.2, get x() { return p.world.x; }, get z() { return p.world.z; }, get y0() { return p.world.y; }, get top() { return p.world.y + 1.3; },
      get alive() { return H.on && p.hp > 0 && H.rider.aboard && !H.rider.flat ? 1 : 0; }, get state() { return p.hp > 0 ? 'standing' : 'down'; }, update() {},
      strike: (q, dx, dz, power) => { if (p.hp <= 0 || !H.on || Math.hypot(q.x - p.world.x, q.z - p.world.z) > 0.85 || q.y < p.world.y - 0.3 || q.y > p.world.y + 2) return false; H._struck(p, power); return true; } };
  }
  _struck(p, power) {
    const g = this.game, S = g.sound; p.hp -= power >= 3 ? 3 : power >= 1.7 ? 2 : 1; p.wob = 1; pinSound(S, p.world); this.puffs.spawn(p.world.x, p.world.y + 0.2, p.world.z, 8, 1.1, 0, 0, 1);
    if (p.hp > 0) { if (this.shakeT < 0) this.startle(0.85); return; }
    this.proxies[p.i].mode = 'inked'; p.hp = 0; p.gone = 0.001; p.vx = (Math.random() - 0.5) * 2 + Math.sign(p.x || 0.3) * 2.6; this.out++; pinSound(S, p.world, true); g.player.setFlag(FLAGS.pins, this.out); this.puffs.spawn(p.world.x, p.world.y + 0.2, p.world.z, 26, 2.4, 0, 0, 1.6); g.journalNew = true;
    if (this.out < 3) { this.shakeT = -1; this.startle(1); g.hud.toast(this.out === 1 ? 'One of the pins is out' : 'And another', this.out === 1 ? '<i>The bed moves, a hand\u2019s breadth. The whole hill feels it.</i>' : '<i>There is one left, up by the neck.</i>', 5); }
    else { this.shakeT = -1; this.shake *= 0.5; groan(S, this.pos, 1.1, 0); g.hud.toast('The last of them', '<i>It has stopped. It is standing quite still, with nothing holding it to what it carries.</i>', 6); const P = g.plumb; if (P && P.mark) P.drop(); this.knee = -1; this._to('rise'); }
  }

  // ---------------------------------------------------------------- laying it down
  /** The side of the plot it comes to next, going the way it goes; and the way in to it. */
  _choose() {
    const a = Math.atan2(this.pos.x - PLOT.x, this.pos.z - PLOT.z); let best = 0, bd = 1e9; for (let i = 0; i < 4; i++) { let d = (i * Math.PI / 2 - a) % TAU; if (d < 0) d += TAU; if (d > 0.75 && d < bd) { bd = d; best = i; } }
    this.side = best; const q = this._standAt(best); this.way = [[q.x - Math.sin(q.yaw) * 8, q.z - Math.cos(q.yaw) * 8], [q.x, q.z]];
  }
  _standAt(i) { const a = i * Math.PI / 2; return { x: PLOT.x + Math.sin(a) * STAND, z: PLOT.z + Math.cos(a) * STAND, yaw: a + Math.PI / 2 }; }
  /** Where the bed comes to lie, side on to it. */
  _bedAt(out) { const a = this.side * Math.PI / 2, y = this._groundAt(PLOT.x, PLOT.z) - 0.18; return out.makeRotationY(a + Math.PI / 2).setPosition(PLOT.x, y, PLOT.z); }
  _lay(dt) {
    const g = this.game, t = this.mt, q = this._standAt(this.side); this.speed = damp(this.speed, 0, 3, dt); this._plant(dt); this.yaw += angleDiff(this.yaw, q.yaw) * Math.min(1, dt * 1.5); this.pos.x = damp(this.pos.x, q.x, 1.2, dt); this.pos.z = damp(this.pos.z, q.z, 1.2, dt);
    if (t < 9) this._lean(dt, t < 2 ? UP - 1.4 : 3.7, t < 2.2 ? 0 : -0.36, 0, 1.5);
    if (t > 4.2 && !this.slide) { this.slide = { t: 0, from: null }; grind(g.sound, this.pos, 2.4, 1.5); }
    const s = this.slide; if (!s || s.done) { if (s && s.done && (t > 11)) { this._to('rest'); this._finish(); } return; }
    s.t += dt; const T0 = 2.3, T1 = 1.15;
    if (s.t < T0) { const u = s.t / T0; this.slabM.copy(this.m).multiply(_m.makeTranslation(5.0 * u * u, LOAD.y0 + 0.05, 0)); if ((this._sg = (this._sg || 0) - dt) <= 0) { this._sg = 0.1; _a.set(2.4 + 5 * u * u, 0, (Math.random() - 0.5) * 7).applyMatrix4(this.slabM); this.puffs.spawn(_a.x, _a.y, _a.z, 3, 0.8, 0, 0, 1.4); } }
    else {
      if (!s.from) { s.from = [new V(), new THREE.Quaternion(), new V()]; this.slabM.decompose(...s.from); this._bedAt(_m); s.to = [new V(), new THREE.Quaternion(), new V()]; _m.decompose(...s.to); }
      const u = clamp01((s.t - T0) / T1), e = u * u * (3 - 2 * u); _a.lerpVectors(s.from[0], s.to[0], lerp(u, e, 0.4)); _a.y = lerp(s.from[0].y, s.to[0].y, Math.pow(u, 1.9)); this.slabM.compose(_a, _q.slerpQuaternions(s.from[1], s.to[1], smoothstep(0.1, 1, u)), _s);
      if (u >= 1) { s.done = true; this._bedAt(this.slabM); laid(g.sound, _a); const near = clamp01(1 - (g.controller.pos.distanceTo(_a) - 6) / 40); g.cam.shake = Math.max(g.cam.shake, 0.22 * near); g.input.rumble(near, 0.5 * near, 500); for (let i = 0; i < 40; i++) { const b = Math.random() * TAU; _b.set(Math.sin(b) * 2.6, 0.2, Math.cos(b) * 4.4).applyMatrix4(this.slabM); this.puffs.spawn(_b.x, _b.y, _b.z, 4, 1.4, (_b.x - _a.x) * 0.9, (_b.z - _a.z) * 0.9, 2.6); } }
    }
  }
  _finish() {
    const g = this.game; if (this.flags[FLAGS.laid]) return; g.player.setFlag(FLAGS.laid, this.side + 1); g.journalNew = true; this.grow = 0; if (g.sound.memory) g.sound.memory(g.controller.pos); g.post.pulse('memory', 1);
    g.hud.toast('It has put it down', '<i>It folds up beside the bed, one leg after another, and lays its head by it, and the light goes slowly out of its joints. You did that. You cannot tell what it was to it.</i>' + '<br><small>The plumb comes back to you heavier than it went.</small>', 12);
  }
  /** As it lies afterwards. */
  _settle(side) {
    this._laidAt = side; if (!this.legs) return; this.side = side; const q = this._standAt(side); this.out = 3; this.pins.forEach((p) => { p.hp = 0; p.gone = 9; }); this.pos.set(q.x, this._groundAt(q.x, q.z), q.z); this.yaw = q.yaw; this._home(); this.h = DOWN; this.mode = 'rest'; this.mt = 99; this.wake = 0; this.slide = { t: 99, done: true }; this._bedAt(this.slabM); this.grow = 99;
  }

  // ---------------------------------------------------------------- each frame, after him
  update(dt, ctx) {
    const g = this.game, p = ctx.pos, d = this.d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z), F = this.flags;
    if (!this.built) { if (d < NEAR && this.low.land.T.full) { if (!this._g) this._g = this._build(); const t0 = performance.now(); do { if (this._g.next().done) break; } while (performance.now() - t0 < 3); } return; }
    const on = this.on ? d < FAR : d < NEAR; if (on !== this.on) { this.on = on; this.group.visible = on; if (!on) { this.prompt = ''; this.rider.off(ctx.c); if (g.cam) g.cam.wideTo = 0; return; } } if (!on) return;
    const P = g.plumb, there = Math.hypot(p.x - SHEERS.x, p.z - SHEERS.z) < 90; for (const m of this.sheers) m.visible = there; this.item.enabled = !!P && !P.has; if (P) P.hang(!P.has && there ? this.sheersAt : null);
    if (!F[FLAGS.seen] && d < 62 && !this.done) { g.player.setFlag(FLAGS.seen); g.journalNew = true; g.hud.toast('Something is walking', '<i>A hill, going round and round a piece of ground with a cord about it. There is a bed of land on its back, pinned down. It has worn itself a path.</i>', 9); }
    // (all of it is drawn or none, and none when it is off behind the view; the small things not from far off)
    { const C = g.camera, f = C.getWorldDirection(_x), dx = this.pos.x - C.position.x, dz = this.pos.z - C.position.z, l = Math.hypot(dx, dz) || 1, seen = l < 45 || (dx * f.x + dz * f.z) / l > 0.1 * Math.hypot(f.x, f.z) - 14 / l; this.group.visible = seen; const close = l < 130; if (close !== this._close) { this._close = close; this.grass.visible = this.caps.visible = this.seam.visible = close; } }
    { const l = this.mode === 'walk' && this.legs.find((q) => q.up && q.open > 0.2 && Math.hypot(q.x - p.x, q.z - p.z) < d + 1); _a.set(this.pos.x, this.pos.y + this.h - 0.8, this.pos.z); if (l) _a.lerp(l.knee, 0.6); if (this.eye.distanceTo(_a) > 20) this.eye.copy(_a); this.eye.lerp(_a, 1 - Math.exp(-3 * dt)); }
    this.rider.update(dt, ctx.c); this._pose(dt); this.puffs.update(dt); if (this.grow !== undefined && this.grow < 100) this._growing(dt);
    for (const q of this.pins) { this.proxies[q.i].mode = null; q.wob = damp(q.wob, 0, 5, dt); if (q.gone > 0 && q.gone < 9) q.gone += dt; }
    if ((this._ensure = (this._ensure || 0) - dt) <= 0) { this._ensure = 0.5; if (!Array.isArray(g.cairns)) g.cairns = []; for (const x of this.proxies) if (!g.cairns.includes(x)) g.cairns.push(x); g.plumbMarks = this.marks; }
  }
  /** All of it over again (the sandbox). */
  again() { const F = this.flags; for (const k of [FLAGS.laid, FLAGS.pins]) delete F[k]; this.out = 0; this.pins.forEach((p) => { p.hp = PIN_HP; p.gone = 0; }); this.slide = null; this._laidAt = this.grow = undefined; this.wake = 1; this.shakeT = -1; this.pos.set(RING.x - 9, 0, RING.z + RING.rz * 0.94); this.yaw = Math.PI / 2; if (this.green) for (const m of this.green) m.count = 0; this._home(); if (this.rider) this.rider.off(this.game.controller); }
  hide() { if (this.on) { this.on = false; this.group.visible = false; this.rider.off(this.game.controller); this.game.cam.wideTo = 0; } }
  reset() { this.rider.off(this.game.controller); if (this.mode === 'kneel') { const P = this.game.plumb; if (P && P.mark) P.drop(); } }

  _growing(dt) {
    this.grow += dt; const n = this.sprouts.length, M = [0, 0], T = LOAD.y1 - LOAD.y0;
    this.sprouts.forEach(([x, z, s, yw, wait], i) => { const k = i & 1, u = smoothstep(0, 1, clamp01((this.grow - 2 - wait) / 5)); if (u <= 0.01) return; _s.set(s, s * u, s); this.green[k].setMatrixAt(M[k]++, _m.compose(_a.set(x, T - 0.02, z), _q.setFromEuler(_e.set(0, yw, 0)), _s)); });
    _s.set(1, 1, 1); this.green.forEach((m, k) => { m.count = M[k]; m.matrix.copy(this.slabM); m.matrixWorldNeedsUpdate = true; m.instanceMatrix.needsUpdate = true; }); if (this.grow > 14) this.grow = 100; void n;
  }
  /** Everything put where it is. */
  _pose(dt) {
    const m = this.m, set = (o, q) => { o.matrix.copy(q); o.matrixWorldNeedsUpdate = true; }; set(this.body, m); set(this.grass, m); set(this.slab, this.slabM); this.pins.forEach((p, i) => { this.bands[i].visible = p.hp > 0; if (p.hp > 0) this.bands[i].matrix.multiplyMatrices(this.slabM, this.bands[i].own), this.bands[i].matrixWorldNeedsUpdate = true; });
    for (const l of this.legs) {
      const stuck = l.i === this.knee; l.open = damp(l.open, stuck ? 1 : this.mode === 'walk' && l.up && l.u > 0.06 && l.u < 0.9 ? 1 : 0, stuck ? 14 : 9, dt || 1);
      const hip = _a.set(l.sx * HIP.x, HIP.y, l.sz * HIP.z).applyMatrix4(m), gy = this._groundAt(l.x, l.z), ank = _b.set(l.x, gy + ANKLE + l.y, l.z), dir = _c.copy(ank).sub(hip), len = Math.min(dir.length(), THIGH + SHIN - 0.02), D = Math.max(0.4, len); dir.normalize();
      const pole = _x.set(l.sx * 0.85, 0.35, l.sz * 0.9).transformDirection(m), side = _z.crossVectors(dir, pole).normalize(), out = _y.crossVectors(side, dir).normalize(), a = (THIGH * THIGH - SHIN * SHIN + D * D) / (2 * D), h = Math.sqrt(Math.max(0, THIGH * THIGH - a * a)); l.knee.copy(hip).addScaledVector(dir, a).addScaledVector(out, h);
      const kn = l.knee, o = 0.1 * l.open, bone = (mesh, from, to, off) => { _y.copy(to).sub(from).normalize(); _x.crossVectors(_y, side).normalize(); _d.crossVectors(_x, _y); _m.makeBasis(_x, _y, _d); _m.setPosition(from.x + _y.x * off, from.y + _y.y * off, from.z + _y.z * off); mesh.setMatrixAt(l.i, _m); };
      bone(this.thighs, kn, hip, 0.34 + o); bone(this.shins, ank, kn, -0.08);
      _e.set(l.up ? 0.3 * Math.sin(l.u * Math.PI) : 0, this.yaw, 0, 'YXZ'); this.feet.setMatrixAt(l.i, _m.makeRotationFromEuler(_e).setPosition(l.x, gy + l.y - 0.06, l.z));
      const s = l.open + (stuck ? 0.08 * Math.sin(this.t * 9) : 0), wide = 1 + 0.42 * s; _y.copy(side); _x.crossVectors(_y, dir).normalize(); _d.crossVectors(_x, _y); this.plates.setMatrixAt(l.i, _m.makeBasis(_x, _y.multiplyScalar(wide), _d).setPosition(kn.x, kn.y, kn.z)); this.joints.setMatrixAt(l.i, _m.scale(_q2.set(0.94 + 0.27 * s, 1, 0.94 + 0.27 * s))); this.joints.setColorAt(l.i, _col.copy(DARK).lerp(AMBER, 0.06 * this.wake + 0.94 * l.open * (stuck ? 0.75 + 0.25 * Math.sin(this.t * 7) : 1)));
      l.foot.put(l.x, gy + l.y - 0.3, gy + l.y + 2.2, l.z); l.shin.put(kn.x, kn.y - 1.0, kn.y + 1.0, kn.z);
    }
    this.bush.matrix.multiplyMatrices(m, this.bush.own); this.bush.matrixWorldNeedsUpdate = true; STACKS.forEach((s, i) => { _a.set(s.x, BODY.y1 + 0.3, s.z).applyMatrix4(m); this.stackS[i].put(_a.x, _a.y - 0.8, _a.y + s.h - 0.2, _a.z); });
    for (const q of [this.thighs, this.shins, this.feet, this.joints, this.plates]) q.instanceMatrix.needsUpdate = true; this.joints.instanceColor.needsUpdate = true;
    this._headPose(dt, m);
    const w = this.warned ? 0.5 + 0.5 * Math.sin(this.t * 14) : 0.35 + 0.15 * Math.sin(this.t * 1.7); this.pins.forEach((p, i) => {
      const t = p.gone; p.world.set(p.x, this.hill.back(p.x, p.z), p.z); let y = p.world.y; const loose = (PIN_HP - p.hp) * 0.07, wob = p.wob * 0.14 * Math.sin(this.t * 38); p.world.applyMatrix4(m);
      if (t > 0) { if (t >= 9 || t > 3) { _m.makeScale(0, 0, 0); } else _m.makeRotationFromEuler(_e.set(t * 5, 0, t * 4)).setPosition(p.x + (p.vx || 2) * t, y + 5.5 * t - 9 * t * t, p.z + 0.6 * t).premultiply(m); }
      else _m.makeRotationFromEuler(_e.set(wob, 0, -Math.sign(p.x) * 0.16 + loose * 1.4 + wob)).setPosition(p.x, y + loose, p.z).premultiply(m);
      this.pinM.setMatrixAt(i, _m); this.caps.setMatrixAt(i, _m); this.caps.setColorAt(i, _col.copy(DARK).lerp(TEAL, t > 0 ? 0 : 0.45 + 0.55 * w)); });
    this.pinM.instanceMatrix.needsUpdate = this.caps.instanceMatrix.needsUpdate = this.caps.instanceColor.needsUpdate = true;
  }
  /** The head: carried low ahead of it, swinging; down to look at him if he stands in its way; laid by the bed at the end. */
  _headPose(dt, m) {
    const T = this.headTo, c = this.game.controller, n = _a.set(0, -0.35, BODY.hz - 0.7); let look = 0;
    if (this.mode === 'rest') T.set(3.4, -2.5, 11.4); else if (this.mode === 'kneel') T.set(0, 0.9 + 0.3 * Math.sin(this.t * 2.2), 12.2); else if (this.warned) T.set(Math.sin(this.t * 6) * 1.2, 1.6, 12.2);
    else { const l = this.back.f.local(c.pos.x, c.pos.y + 1.2, c.pos.z, _b), k = smoothstep(0.4, 2, this.looks); T.set(0.9 * Math.sin(this.phase * TAU + 0.5), -1.5 + 0.25 * Math.sin(this.phase * TAU * 2), 12.5); if (k > 0 && l.z > 4) { look = k; T.x = lerp(T.x, clamp(l.x * 0.55, -3, 3), k); T.y = lerp(T.y, -4.0, k); T.z = lerp(T.z, Math.min(12.6, Math.max(11, l.z - 3)), k); } }
    const H = this.headAt; H.x = damp(H.x, T.x, 1.6, dt || 9); H.y = damp(H.y, T.y, 1.6, dt || 9); H.z = damp(H.z, T.z, 1.6, dt || 9); void look;
    const base = _b.copy(n), end = _c.set(H.x, H.y + 0.1, H.z - 1.0), mid = _d.set(H.x * 0.25, Math.max(base.y, end.y) + 0.55, lerp(base.z, end.z, 0.55)), at = (u, o) => o.set(0, 0, 0).addScaledVector(base, (1 - u) * (1 - u)).addScaledVector(mid, 2 * u * (1 - u)).addScaledVector(end, u * u);
    for (let i = 0; i < NECK; i++) { const u = (i + 0.35) / NECK, p = at(u, new V()), q = at(Math.min(1, u + 0.08), new V()).sub(p).normalize(); _x.set(1, 0, 0); _z.crossVectors(_x, q).normalize(); _x.crossVectors(q, _z); const s = lerp(1.25, 0.92, i / (NECK - 1)); _m.makeBasis(_x.multiplyScalar(s), q.multiplyScalar(lerp(1.35, 1.2, u)), _z.multiplyScalar(s)).setPosition(p).premultiply(m); this.neck.setMatrixAt(i, _m); }
    this.neck.instanceMatrix.needsUpdate = true;
    const yaw = Math.atan2(H.x * 0.5, 5), pit = clamp(-(H.y + 1.2) * -0.09, -0.3, 0.3); this.headM.matrix.makeRotationFromEuler(_e.set(pit, yaw, 0, 'YXZ')).setPosition(H.x, H.y, H.z).premultiply(m); this.headM.matrixWorldNeedsUpdate = true; this.head.setFromMatrixPosition(this.headM.matrix); this.headS.put(this.head.x, this.head.y - 0.9, this.head.y + 1, this.head.z);
    this.seam.setMatrixAt(0, _m.makeTranslation(0, 0.12, 2.36).premultiply(this.headM.matrix)); this.seam.setColorAt(0, _col.copy(DARK).lerp(TEAL, this.wake * (0.45 + 0.2 * Math.sin(this.t * 1.1) + 0.35 * clamp01(this.looks)))); this.seam.instanceMatrix.needsUpdate = this.seam.instanceColor.needsUpdate = true;
  }
  /** For the tests. */
  probe() { return { mode: this.mode, mt: +this.mt.toFixed(1), at: [+this.pos.x.toFixed(1), +this.pos.z.toFixed(1)], h: +this.h.toFixed(2), knee: this.knee, shake: +this.shake.toFixed(2), out: this.out, aboard: this.rider.aboard, on: this.rider.on, grip: +this.rider.grip.toFixed(2), open: this.legs.map((l) => +l.open.toFixed(1)), side: this.side }; }
}

