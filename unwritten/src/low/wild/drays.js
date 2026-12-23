// The drays: the Makers' haulage gear, still going round.
//
// What they are (canon): a dray is a bed of planks between two standing loops of laminated wood, and it has no wheels.
// It goes on rollers. The loop bears on those that lie on the ground; as it moves on they come out behind it, and the
// Makers walked them round to the front again and laid them down, one after another, all the way along the road. Woken,
// it does that for itself: each roller, left behind at the tail, goes up over the back of the loop, rolls forward along
// the top, waits at the nose, and drops onto the ground ahead. A load on its way sounds like that: a knock every two
// seconds, and the fired discs along its sides clacking.
//
//  - They go round past every place in two herds of three, in line, the same round, day and night, and stand a while
//    where each place was unloaded. Nothing has loaded them. In the middle of each bed is a ring of packed straw, worn
//    to the shape of something round.
//  - Stand in front of one and it stops, and those behind it stop, and it waits. Step aside and it goes on.
//  - The bed is one step up: he can walk onto it as it goes and be carried, all the way round if he likes.
//  - When the dust comes over they stop where they are and sit down on their rollers until it has gone. What is small
//    gets in behind them.
//  - At night they go slower, and the glazed bands on them hold a little light.
//
// Two instanced draws (the drays, their rollers). The nearest two have colliders: the bed, and its four posts.

import * as THREE from 'three';
import { clamp, lerp, angleDiff } from '../../core/math.js';
import { ROUTE, STOPS } from './plan.js';
import { DRAY, loop, drayGeo, rollerGeo } from './shapes.js';
import { movingMat, shadowNearest } from './mats.js';
import { stands } from './ground.js';
import { dropKnock, discClack, bedCreak } from './voices.js';

const V = 1.42, GAP = 12.6, HERD = 3, CROSS = 0.625;        // m/s; nose to nose; how many; the share of a roller's round it lies on the ground
const T_STOP = 24, SEE = 270;
const SITES_N = 2;                                           // how many have colliders at once

/** Where along the loop (metres) a roller is at phase f of its round: on the ground, up the tail, along the top, a wait, the drop. */
function rollerS(f) {
  if (f < CROSS) return f / CROSS * DRAY.flat;
  const u = (f - CROSS) / (1 - CROSS), a = DRAY.flat, b = loop.top0, c = loop.top1 - 0.15;
  if (u < 0.36) { const t = u / 0.36; return lerp(a, b, t * t * (2 - t)); }
  if (u < 0.74) { const t = (u - 0.36) / 0.38; return lerp(b, c, t * (1 + 0.6 * t * (1 - t)) ); }
  if (u < 0.88) { const t = (u - 0.74) / 0.14; return c + 0.07 * Math.sin(t * Math.PI * 2) * (1 - t); }
  const t = (u - 0.88) / 0.12; return lerp(c, loop.L, t * t);
}

export class Drays {
  constructor(wild) { this.wild = wild; this.low = wild.low; this.list = []; this.path = null; this.stops = []; this.riding = null; this.rode = 0; this.time = 0; }
  _route() {
    const P = [], n = ROUTE.length, p = (i) => ROUTE[(i + n) % n];
    for (let i = 0; i < n; i++) {
      const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2), m = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1])));
      for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t, cr = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); P.push([cr(0), cr(1)]); }
    }
    let L = 0; const S = [0]; for (let i = 1; i <= P.length; i++) { const a = P[i - 1], b = P[i % P.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); S.push(L); }
    // evenly spaced, about a metre
    const N = this.N = Math.round(L), X = this.X = new Float32Array(N), Z = this.Z = new Float32Array(N); this.L = L; this.st = L / N; let j = 0;
    for (let i = 0; i < N; i++) { const s = i * this.st; while (S[j + 1] < s) j++; const a = P[j], b = P[(j + 1) % P.length], t = (s - S[j]) / (S[j + 1] - S[j] || 1); X[i] = lerp(a[0], b[0], t); Z[i] = lerp(a[1], b[1], t); }
    const G = this.G = new Map(); for (let i = 0; i < N; i++) { const k = Math.floor(X[i] / 8) * 4096 + Math.floor(Z[i] / 8); let q = G.get(k); if (!q) G.set(k, q = []); q.push(i); }
    this.stops = STOPS.map(([x, z]) => this.nearest(x, z)).sort((a, b) => a - b);
  }
  nearest(x, z) { let b = 0, bd = 1e9; for (let i = 0; i < this.N; i++) { const d = Math.hypot(this.X[i] - x, this.Z[i] - z); if (d < bd) { bd = d; b = i; } } return b * this.st; }
  /** Metres from the middle of the drays' track (9 if further than about 8). */
  trackD(x, z) {
    if (!this.G) this._route(); let b = 9; const a = Math.floor(x / 8), c = Math.floor(z / 8);
    for (let i = a - 1; i <= a + 1; i++) for (let j = c - 1; j <= c + 1; j++) { const q = this.G.get(i * 4096 + j); if (q) for (const k of q) { const d = Math.hypot(this.X[k] - x, this.Z[k] - z); if (d < b) b = d; } }
    return b;
  }
  at(s, o) { const f = (((s % this.L) + this.L) % this.L) / this.st, i = Math.floor(f) % this.N, j = (i + 1) % this.N, t = f - Math.floor(f); o.x = lerp(this.X[i], this.X[j], t); o.z = lerp(this.Z[i], this.Z[j], t); return o; }

  *build(group) {
    const W = this.low.world; if (!this.G) this._route(); yield;
    const mat = movingMat(W.shared, { glow: 0.55 }), n = HERD * 2;
    const body = drayGeo(W.strata); yield;
    this.im = new THREE.InstancedMesh(body, mat, n); this.rim = new THREE.InstancedMesh(rollerGeo(W.strata), mat, n * DRAY.N); this.mat = mat;
    this.im.name = 'low-drays'; this.rim.name = 'low-rollers'; this.im.castShadow = true; this.rim.castShadow = false; this.cast = 0; shadowNearest(this.im, () => this.cast);
    for (const m of [this.im, this.rim]) { m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); }
    // the first herd comes toward the pit down the long road as he comes along it; the second is half a round on
    const s0 = this.nearest(566, 14);
    for (let h = 0; h < 2; h++) for (let k = 0; k < HERD; k++) this.list.push({ h, k, i: this.list.length, s: (s0 + h * this.L / 2 - k * GAP + this.L) % this.L, v: V, f: k * 0.31, off: 0, want: 0, offV: 0, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, vp: 0, sit: 0, stopT: 0, lastStop: -1, wait: 0, look: k * 0.1, d: 1e9, first: true, knock: 0 });
    for (const o of this.list) { this._place(o, 1); }
    // colliders, lent to the nearest
    const C = W.collision; this.sets = [];
    for (let q = 0; q < SITES_N; q++) {
      const deck = C.addBox({ x: 0, z: -9e4, hx: DRAY.half + 0.05, hz: 2.72, yaw: 0, y0: -200, y1: -190, yEnd: -190, climbable: false, blocksCamera: false, tag: 'low-dray' });
      const posts = [[1, 1.6], [-1, 1.6], [1, -1.6], [-1, -1.6]].map(() => C.addCylinder({ x: 0, z: -9e4, r: 0.13, y0: -200, y1: -190, walkable: false, climbable: false, blocksCamera: false, tag: 'low-dray' }));
      this.sets.push({ deck, posts, o: null });
    }
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._v = new THREE.Vector3(); this._u = new THREE.Vector3(1, 1, 1); this._m2 = new THREE.Matrix4(); this._o = { x: 0, z: 0 }; this._l = { z: 0, y: 0, nz: 0, ny: 0 };
  }

  /** Where it stands, from its place on the round and the ground under it. k: how much of the way there at once. */
  _place(o, k, dt = 0) {
    const T = this.low.land, a = _a, b = _b; this.at(o.s + 2.6, a); this.at(o.s - 2.6, b);
    const l = Math.hypot(a.x - b.x, a.z - b.z) || 1, ux = (a.x - b.x) / l, uz = (a.z - b.z) / l, rx = -uz, rz = ux;       // (its right hand, looking along)
    const x = (a.x + b.x) / 2 + rx * o.off, z = (a.z + b.z) / 2 + rz * o.off, yaw = Math.atan2(ux, uz) - Math.atan2(o.offV, Math.max(0.5, o.v));
    const fx = Math.sin(yaw), fz = Math.cos(yaw), wx = fz * 1.1, wz = -fx * 1.1, h = (q, s) => T.groundAt(x + fx * q + wx * s, z + fz * q + wz * s);
    const f1 = h(2.5, 1), f0 = h(2.5, -1), m1 = h(0, 1), m0 = h(0, -1), b1 = h(-2.5, 1), b0 = h(-2.5, -1), F = (f1 + f0) / 2, B = (b1 + b0) / 2, Md = (m1 + m0) / 2;
    const y = Math.max((F + B) / 2, (F + B + Md * 2) / 4, Md - 0.12), pitch = -Math.atan2(F - B, 5), roll = Math.atan2((f1 + m1 + b1) - (f0 + m0 + b0), 3 * 2.2) * 0.8;
    o.x = x; o.z = z; o.yaw = k === 1 ? yaw : o.yaw + angleDiff(o.yaw, yaw) * Math.min(1, dt * 4); o.y = k === 1 ? y : lerp(o.y, y, k); o.pitch = k === 1 ? pitch : lerp(o.pitch, pitch, k); o.roll = k === 1 ? roll : lerp(o.roll, roll, k);
  }
  /** The bed's top at local z (its slope with it), above o.y. */
  _deckY(o, lz) { return o.y + (DRAY.deck - 0.07 * o.sit) * Math.cos(o.pitch) - Math.sin(o.pitch) * lz; }
  /** Is he on it? (On the bed, or just over it.) */
  on(o, p) { const dx = p.x - o.x, dz = p.z - o.z, s = Math.sin(o.yaw), c = Math.cos(o.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) > DRAY.half + 0.1 || Math.abs(lz) > 2.8) return false; const y = p.y - this._deckY(o, lz); return y > -0.28 && y < 2.2; }

  /** The nearest dray to (x, z), within r. */
  near(x, z, r = 1e9) { let b = null, bd = r; for (const o of this.list) { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; b = o; } } return b; }

  update(dt, ctx, w) {
    const p = ctx.pos, c = ctx.c; this.time += dt;
    this._draw(p, w);
    const hold = w.dust > 0.3, night = w.night; let ride = null;
    for (const o of this.list) {
      o.d = Math.hypot(p.x - o.x, p.z - o.z);
      const x0 = o.x, z0 = o.z, yaw0 = o.yaw, on = o.d < 5 && c && c.state !== 'held' && c.state !== 'climb' && this.on(o, p), lz0 = on ? (p.x - x0) * Math.sin(yaw0) + (p.z - z0) * Math.cos(yaw0) : 0, dy0 = on ? this._deckY(o, lz0) : 0;
      // how fast it would go: slower at night; not into the one ahead; not over him; not in the dust
      let v = V * (1 - 0.3 * night), why = '';
      if (o.k) { const a = this.list[o.i - 1], gap = ((a.s - o.s) % this.L + this.L) % this.L; v = Math.min(v, clamp((gap - GAP + 1.2) * 0.9, 0, gap > GAP + 1 ? V * 1.25 : V)); }
      else {
        if (o.stopT > 0) { o.stopT -= dt; v = 0; why = 'stop'; }
        else for (let q = 0; q < this.stops.length; q++) { const e = ((this.stops[q] - o.s) % this.L + this.L) % this.L; if (e < 0.6 && o.lastStop !== q) { o.lastStop = q; o.stopT = T_STOP; } }
      }
      const fx = Math.sin(yaw0), fz = Math.cos(yaw0), rx = p.x - x0, rz = p.z - z0, ah = rx * fx + rz * fz, sd = Math.abs(rx * fz - rz * fx);
      const inWay = !on && ah > 2 && ah < 7.4 && sd < 1.85 && Math.abs(p.y - o.y) < 2 && !(c && c.state === 'wave');
      if (inWay) { v = 0; why = 'him'; o.wait += dt; if (o.wait > 1.6) w.note('dray-wait', x0, z0, 12); } else o.wait = 0;
      if (hold) { v = 0; why = 'dust'; }
      // never stopped with a roller in the air at the nose: it goes on till that one is down
      const drop = this._dropping(o.f); if (v < 0.3 && drop && !(inWay && ah < 4.2)) v = Math.max(v, Math.min(0.55, o.v));
      o.v += clamp(v - o.v, -(inWay ? 2.6 : 0.9) * dt, 0.42 * dt); if (o.v < 0.002) o.v = 0;
      o.sit += ((hold && o.v === 0 ? 1 : 0) - o.sit) * Math.min(1, dt * 1.4);
      o.s = (o.s + o.v * dt) % this.L;
      // the rollers' round, by the ground it has covered; one lands: a knock, a breath of dust, the bed gives a little
      const f0 = o.f; o.f = (o.f + o.v * dt / (2 * DRAY.flat / CROSS)) % 1;
      if (Math.floor(o.f * DRAY.N) !== Math.floor(f0 * DRAY.N)) { o.vp += 0.05; o.knock = 1; if (o.d < 70) { this._v.set(x0 + fx * 2.7, o.y, z0 + fz * 2.7); dropKnock(ctx.sound, this._v, 1, night); if (o.d < 40) { w.puffs.spawn(this._v.x + fz * 1.1, o.y + 0.05, this._v.z - fx * 1.1, 3, 0.7, 0, 0, 0.8); w.puffs.spawn(this._v.x - fz * 1.1, o.y + 0.05, this._v.z + fx * 1.1, 3, 0.7, 0, 0, 0.8); } if (o.d < 32) discClack(ctx.sound, this._v.set(o.x, o.y + 2.5, o.z), 0.6); } }
      if (o.d < 30 && o.v > 0.3 && Math.random() < dt * 0.16) bedCreak(ctx.sound, this._v.set(o.x, o.y + 0.6, o.z));
      if (w.gust > 0.75 && o.d < 40 && Math.random() < dt * 2.2) discClack(ctx.sound, this._v.set(o.x, o.y + 2.5, o.z), 0.35);
      // round anything that stands in its way
      if ((o.look -= dt) <= 0) { o.look = 0.35; this._round(o); }
      const ov = clamp((o.want - o.off) * 0.6, -0.42, 0.42) * Math.min(1, o.v); o.offV += (ov - o.offV) * Math.min(1, dt * 1.2); o.off += o.offV * dt;
      if (o.v > 0 || o.first || o.d < 60) { this._place(o, o.first || o.d > 260 ? 1 : Math.min(1, dt * 5), dt); o.first = false; }
      // the bed's own small give: each roller that lands under the nose, each change of pace
      o.vp += (-(o.nod || 0) * 30 - o.vp * 5) * dt; o.nod = (o.nod || 0) + o.vp * dt;
      if (on) { ride = o; this._carry(o, c, x0, z0, yaw0, dy0); }
      if (o.d < 60) w.note('dray-far', o.x, o.z, 60); if (o.d < 9) { if (o.v > 0.5) w.note('dray-first', o.x, o.z, 9); if (o.k === 0 && o.stopT > 4) w.note('dray-stop', o.x, o.z, 14); if (night > 0.7) w.note('dray-night', o.x, o.z, 9); if (hold && o.sit > 0.5) w.note('dray-dust', o.x, o.z, 9); }
      o.why = why;
    }
    // ridden: a moment to be sure of it, then said once
    if (ride) { this.rode += dt; if (this.rode > 3) w.note('dray-ride', ride.x, ride.z, 9); if (this.rode > 1.2 && !this._told) { this._told = true; w.toastOnce('lowDrayRode', 'Carried', 'It does not stop for you, and it does not mind you. The rollers go over your head one after another and down in front.', 6); } } else if (this.rode && !(c && c.state === 'air' && this.riding && this.riding.d < 4)) this.rode = 0;
    this.riding = ride; this._lend(p);
  }
  _dropping(f) { const u = (((f * DRAY.N) % 1) + 1) % 1; return u > 1 - (1 - CROSS) * 0.12 * DRAY.N; }
  _round(o) {
    const C = this.low.world.collision, hit = (off) => { for (let a = 1; a <= 12; a += 2.2) { this.at(o.s + a, _a); this.at(o.s + a + 1, _b); const l = Math.hypot(_b.x - _a.x, _b.z - _a.z) || 1, x = _a.x - (_b.z - _a.z) / l * off, z = _a.z + (_b.x - _a.x) / l * off; if (this.wild.rock(x, z) < 1.75 || stands(C, x, z, 1.75, 'low-dray')) return true; } return false; };
    if (!hit(o.want)) { if (o.want !== 0) { const back = Math.abs(o.want) < 1 ? 0 : o.want - Math.sign(o.want); if (!hit(back)) o.want = back; } return; }
    const near = Math.sign(o.off) || 1; for (let d = 1; d <= 8; d++) for (const s of [near, -near]) if (!hit(s * d)) { o.want = s * d; if (o.d > 60) o.off = o.want; return; }
  }
  /** He is on it: he goes where it goes, turns as it turns, rises as it rises. */
  _carry(o, c, x0, z0, yaw0, dy0) {
    const p = c.pos, dx = p.x - x0, dz = p.z - z0, s0 = Math.sin(yaw0), c0 = Math.cos(yaw0), lx = dx * c0 - dz * s0, lz = dx * s0 + dz * c0, s = Math.sin(o.yaw), k = Math.cos(o.yaw);
    const nx = o.x + lx * k + lz * s, nz = o.z - lx * s + lz * k, mx = nx - p.x, mz = nz - p.z, dy = this._deckY(o, lz) - dy0;
    p.x = nx; p.z = nz; c.footX += mx; c.footZ += mz; c.yaw += angleDiff(yaw0, o.yaw);
    if (c.state !== 'air') { p.y += dy; c.footY += dy; }
  }
  /** The colliders go to the two nearest. */
  _lend(p) {
    let a = null, b = null; for (const o of this.list) { if (o.d > 26) continue; if (!a || o.d < a.d) { b = a; a = o; } else if (!b || o.d < b.d) b = o; }
    const want = [a, b]; if (this.sets[0].o === b && b || this.sets[1].o === a && a) { want[0] = b; want[1] = a; }
    this.sets.forEach((S, q) => {
      const o = want[q]; if (!o) { if (S.o) { S.o = null; S.deck.z = -9e4; for (const c of S.posts) c.z = -9e4; } return; }
      S.o = o; const d = S.deck, s = Math.sin(o.yaw), c = Math.cos(o.yaw); d.x = o.x; d.z = o.z; d.c = c; d.s = s; d.y0 = o.y - 0.3; d.y1 = this._deckY(o, -2.72); d.yEnd = this._deckY(o, 2.72); d.yMax = Math.max(d.y1, d.yEnd);
      for (let i = 0; i < 4; i++) { const lx = (i & 1 ? -1 : 1) * DRAY.half, lz = i < 2 ? 1.6 : -1.6, q2 = S.posts[i]; q2.x = o.x + lx * c + lz * s; q2.z = o.z - lx * s + lz * c; q2.y0 = o.y; q2.y1 = q2.yMax = o.y + 3; }
    });
  }
  _draw(p, w) {
    const T = this.low.land, im = this.im, rim = this.rim, L = this._l; let n = 0, r = 0;
    // the near ones first (only they throw a shadow); what is behind the camera is left out
    const cam = this.low.game.camera, E = cam.matrixWorld.elements, L6 = this._by || (this._by = this.list.slice()); L6.sort(_near); this.cast = 0;
    for (const o of L6) {
      if (o.d > SEE || (o.d > 34 && (o.x - E[12]) * E[8] + (o.z - E[14]) * E[10] > 8)) continue; if (o.d < 48) this.cast++;
      this._e.set(o.pitch + (o.nod || 0) * 0.35, o.yaw, o.roll); this._q.setFromEuler(this._e); this._v.set(o.x, o.y - 0.07 * o.sit, o.z);
      this._m.compose(this._v, this._q, this._u); im.setMatrixAt(n++, this._m);
      const s = Math.sin(o.yaw), c = Math.cos(o.yaw), near = o.d < 60;
      for (let k = 0; k < DRAY.N; k++) {
        let f = (o.f + k / DRAY.N) % 1; const S = rollerS(f); loop.at(S, L);
        this._e.set(-(S / DRAY.r), 0, 0); this._m2.makeRotationFromEuler(this._e); this._m2.setPosition(0, L.y, L.z); this._m2.premultiply(this._m);
        if (f < CROSS && near) { const e = this._m2.elements; e[13] = Math.min(e[13] + 0.04, T.groundAt(o.x + L.z * s, o.z + L.z * c) + DRAY.r - 0.01); }        // the ones on the ground lie on it
        rim.setMatrixAt(r++, this._m2);
      }
    }
    im.count = n; rim.count = r; im.visible = rim.visible = n > 0; im.instanceMatrix.needsUpdate = rim.instanceMatrix.needsUpdate = true;
  }
  hide() { for (const S of this.sets || []) { S.o = null; S.deck.z = -9e4; for (const c of S.posts) c.z = -9e4; } }
  probe() { return this.list.map((o) => ({ s: o.s, x: o.x, y: o.y, z: o.z, yaw: o.yaw, v: o.v, off: o.off, why: o.why, d: o.d })); }
}
const _near = (a, b) => a.d - b.d;
const _a = { x: 0, z: 0 }, _b = { x: 0, z: 0 };
