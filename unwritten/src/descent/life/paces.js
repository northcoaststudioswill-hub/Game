// Paces (pace-frames): the Makers' measuring frames, out on the low country round the loop.
//
// What they are (canon): two straight legs of fired clay, ticked along their length, pinned together at the
// top in a clay knuckle and opened a stride apart. The Makers measured their ground with them, stepping a
// line from one marker stone to the next: plant one foot, swing the whole frame round on it half a turn, plant
// the other a stride on. Woken, they still walk the same lines every day, and their feet have worn a row of
// small round dints into the ground, a stride apart and dead straight: somebody's survey, still being kept.
//
//  - At the end of its line one stands open right over the marker stone, one foot either side, then turns on
//    the spot and goes back.
//  - He stands on its line: it comes to a stride off, closes its legs together and waits; if he stays, it goes
//    round him (out to the side, along past him, back onto the line), the way you get round a tree when you
//    are measuring.
//  - Come at one quickly and it folds and lies down flat, a stick on the ground, until he has gone; then it
//    gets up, opens, and finds its line again.
//  - At dusk they go back to their marker stones and stand folded shut, leaning together in a sheaf, until it
//    is light enough to measure again.
//  - Where two lines cross, two coming to the crossing at once: one stands back folded while the other steps it.
//
// Two instanced draws (the legs, the knuckles) and two static ones (the marker stones, the dints).

import * as THREE from 'three';
import { paceTock, paceFold, paceClatter } from './voices.js';
import { makeRng, clamp01 } from '../../core/math.js';
import { ROW, mergeSed } from '../../world/strata.js';
import { prism, rect } from '../../world/sedgen.js';

const LEG = 1.0, STRIDE = 0.9, STEP = 0.62, PAUSE = 0.28, CLOSED = 0.07;

/** The marker stones and the lines between them (on the loop's floor, plan.js LOOP). */
export const MARKERS = [
  { x: 213.5, z: 10.5 }, { x: 225, z: 17.5 }, { x: 235.5, z: 19 },   // A: m0-m1, B: m1-m2 (by the wash and the ruin row)
  { x: 240.5, z: 13 }, { x: 248.5, z: 4.5 },                         // C: m3-m4, along the rise's foot
  { x: 243.5, z: 3 }, { x: 247, z: 11.5 },                           // D: m5-m6, crossing C at the turn (m5 clear of the fallen block by the bend)
];
export const LINES = [
  { a: 0, b: 1, home: 1 }, { a: 1, b: 2, home: 1 }, { a: 3, b: 4, home: 6 }, { a: 5, b: 6, home: 6 },
];
const WHO = [0, 1, 1, 2, 3];          // which line each frame walks

const V2 = (x, z) => ({ x, z });

export class Paces {
  constructor(group, ground, puffs, world) {
    this.ground = ground; this.puffs = puffs; this.world = world;
    const rng = this.rng = makeRng(7713);
    // each line's foot places: straddling each marker at its ends, a whole number of strides between
    this.lines = LINES.map((Ln, i) => {
      const A = MARKERS[Ln.a], B = MARKERS[Ln.b], dx = B.x - A.x, dz = B.z - A.z, len = Math.hypot(dx, dz), n = Math.max(2, Math.round(len / STRIDE)), d = len / n;
      const ux = dx / len, uz = dz / len, pts = [];
      for (let k = 0; k <= n + 1; k++) { const s = (k - 0.5) * d; const x = A.x + ux * s, z = A.z + uz * s; pts.push({ x, z, y: ground.at(x, z) }); }
      return { i, A, B, ux, uz, len, n, d, pts, home: MARKERS[Ln.home] };
    });
    // where C and D cross
    const C = this.lines[2], D = this.lines[3];
    this.cross = this._intersect(C, D);
    // the frames
    this.frames = WHO.map((li, j) => {
      const L = this.lines[li], k = 1 + Math.floor(rng() * (L.n - 1)) + (j === 2 ? 0 : 0);
      const f = { j, line: L, k, dir: rng() < 0.5 ? 1 : -1, feet: [{ ...L.pts[k] }, { ...L.pts[k + 1] }], lift: [0, 0], sep: 1, hinge: new THREE.Vector3(),
        state: 'line', t: rng() * 2, step: null, wait: 0, side: 1, way: [], sheafSlot: 0, lie: null, pd: 99, seen: 0 };
      if (j === 2) { f.k = Math.min(L.n - 1, k + 4); f.feet = [{ ...L.pts[f.k] }, { ...L.pts[f.k + 1] }]; }
      return f;
    });
    // geometry: the legs (a unit length along +y, ticked), the knuckles; the markers and dints, static
    const legG = new THREE.CylinderGeometry(0.016, 0.024, 1, 6, 20, false); legG.translate(0, 0.5, 0);
    const col = []; const pos = legG.attributes.position, c1 = new THREE.Color('#b8704a'), c2 = new THREE.Color('#4e3122'), c3 = new THREE.Color('#e3c9a6');
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), tick = (y * 20) % 2 < 0.6 && y > 0.12 && y < 0.92, c = y < 0.04 ? c2 : y > 0.95 ? c3 : tick ? c2 : c1; col.push(c.r, c.g, c.b); }
    legG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const legM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
    this.legIM = new THREE.InstancedMesh(legG, legM, this.frames.length * 2); this.legIM.name = 'descent-paces'; this.legIM.castShadow = true;
    this.knIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 10).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8fbcb0', roughness: 0.35 }), this.frames.length);
    this.knIM.name = 'descent-pace-knuckles'; this.knIM.castShadow = true;
    for (const im of [this.legIM, this.knIM]) { im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
    group.add(this.legIM, this.knIM);
    if (world.strata) {
      const geos = MARKERS.map((m, i) => { const y = ground.at(m.x, m.z); return prism(world.strata, { outline: rect(m.x, m.z, 0.13, 0.13, i * 0.7), y0: y - 0.2, y1: y + 0.3, rowH: 0.05, row: ROW.STONE, amp: 0.012, erosion: 0.012, seed: 940 + i, dense: false }); });
      const mk = new THREE.Mesh(mergeSed(geos), world.mats ? world.mats.stone : new THREE.MeshStandardMaterial({ color: '#9a8670' }));
      mk.name = 'descent-pace-markers'; mk.castShadow = true; mk.receiveShadow = true; group.add(mk);
    }
    const dints = []; for (const L of this.lines) for (const p of L.pts) dints.push(p);
    const dG = new THREE.CircleGeometry(0.05, 10).rotateX(-Math.PI / 2);
    this.dintIM = new THREE.InstancedMesh(dG, new THREE.MeshStandardMaterial({ color: '#3b2a1e', roughness: 1, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), dints.length);
    this.dintIM.name = 'descent-pace-dints';
    const m = new THREE.Matrix4(); dints.forEach((p, i) => { m.makeTranslation(p.x, p.y + 0.006, p.z); this.dintIM.setMatrixAt(i, m); });
    group.add(this.dintIM);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._a = new THREE.Vector3(); this._b = new THREE.Vector3(); this._y = new THREE.Vector3(0, 1, 0); this._s = new THREE.Vector3(1, 1, 1); this._v = new THREE.Vector3();
    this.nightPrev = 0; this.watch = 0; this.onNote = null; this.active = false;
    for (const f of this.frames) this._draw(f);
    this.legIM.instanceMatrix.needsUpdate = this.knIM.instanceMatrix.needsUpdate = true;
  }

  _intersect(P, Q) {
    const d = P.ux * Q.uz - P.uz * Q.ux; if (Math.abs(d) < 1e-6) return null;
    const ax = Q.A.x - P.A.x, az = Q.A.z - P.A.z, t = (ax * Q.uz - az * Q.ux) / d;
    return V2(P.A.x + P.ux * t, P.A.z + P.uz * t);
  }

  update(dt, ctx) {
    const P = ctx.pos, night = ctx.night, S = ctx.sound;
    const dusk = this.nightPrev < 0.45 && night >= 0.45, dawn = this.nightPrev >= 0.35 && night < 0.35; this.nightPrev = night;
    // out in the low country at all? (the stair's top half sees nothing of them)
    const near = P.x > 196 && P.x < 266 && P.z > -40 && P.z < 40; this.active = near;
    if (!this.started) { this.started = true; if (night >= 0.45) { this._toSheaves(); for (const f of this.frames) this._snapSheaf(f); this._drawAll(); } }
    if (dusk) this._toSheaves();
    if (dawn) for (const f of this.frames) if (f.state === 'sheaf' || f.state === 'dusk') this._returnTo(f);
    if (!near) {
      // nobody to see: whatever they were in the middle of is done (down, waiting, going round, coming home)
      let any = dusk || dawn;
      for (const f of this.frames) {
        if (dusk) this._snapSheaf(f);
        else if (dawn || (night < 0.45 && f.state !== 'line' && f.state !== 'mark' && f.state !== 'sheaf')) { this._snapLine(f); any = true; }
      }
      if (any) this._drawAll(); return;
    }
    let watched = false;
    for (const f of this.frames) {
      f.t += dt;
      const mx = (f.feet[0].x + f.feet[1].x) / 2, mz = (f.feet[0].z + f.feet[1].z) / 2, d = Math.hypot(P.x - mx, P.z - mz);
      const closing = (f.pd - d) / Math.max(dt, 1e-4); f.pd = d;
      if (d > 70) continue;
      // come at quickly: down flat
      if (night < 0.45 && (f.state === 'line' || f.state === 'wait' || f.state === 'round' || f.state === 'return' || f.state === 'mark' || f.state === 'yield') && d < 4.2 && closing > 2.6 && ctx.c && ctx.c.speed > 3) { this._lieDown(f, S); this._note('pace-fold', mx, mz, 10); }
      switch (f.state) {
        case 'line': this._line(f, P, dt, S); if (d < 20 && f.step) { watched = true; } break;
        case 'mark': if (f.t > 2.2) { f.dir = -f.dir; f.state = 'line'; f.t = 0; } break;
        case 'wait': this._wait(f, P, dt, S); break;
        case 'yield': this._close(f, dt); if (!this._crossBusy(f)) { f.state = 'line'; f.t = 0; } break;
        case 'round': case 'return': case 'dusk': this._goWay(f, dt, S); break;
        case 'down': this._down(f, P, d, dt, S); break;
        case 'sheaf': this._sheafPose(f, dt); if (d < 20 && night > 0.55) this._note('pace-dusk', mx, mz, 22); break;
      }
      if (d < 14 && night < 0.45 && f.state !== 'down') this._note('pace-first', mx, mz, 16);
      if (d < 40) this._draw(f);
    }
    if (watched) { this.watch += dt; if (this.watch > 6) this._note('pace-line', P.x, P.z, 30); }
    this.legIM.instanceMatrix.needsUpdate = this.knIM.instanceMatrix.needsUpdate = true;
  }

  // ---- stepping
  /** Swing the foot that is not `pivot` round onto (x, z): half a turn on the planted foot, or whatever turn it takes. */
  _startStep(f, pivot, x, z, S) {
    const P0 = f.feet[pivot], M = f.feet[1 - pivot];
    const a0 = Math.atan2(M.x - P0.x, M.z - P0.z), a1 = Math.atan2(x - P0.x, z - P0.z);
    let da = a1 - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
    if (Math.abs(Math.abs(da) - Math.PI) < 0.05) { f.side = -f.side; da = Math.PI * f.side; }   // straight on: alternate sides
    const r = Math.hypot(x - P0.x, z - P0.z), r0 = Math.hypot(M.x - P0.x, M.z - P0.z);
    f.step = { pivot, a0, da, r0, r, t: 0, y0: M.y, y1: this.ground.at(x, z), x, z };
  }
  /** Advance a step; true when the foot is down. */
  _stepTick(f, dt, S) {
    const st = f.step; st.t += dt;
    const u = clamp01(st.t / STEP), e = u * u * (3 - 2 * u), a = st.a0 + st.da * e, r = st.r0 + (st.r - st.r0) * e;
    const P0 = f.feet[st.pivot], M = f.feet[1 - st.pivot];
    M.x = P0.x + Math.sin(a) * r; M.z = P0.z + Math.cos(a) * r; M.y = Math.max(st.y0 + (st.y1 - st.y0) * e, this.ground.at(M.x, M.z));
    f.lift[1 - st.pivot] = 0.07 * Math.sin(u * Math.PI);
    if (u >= 1) {
      M.x = st.x; M.z = st.z; M.y = st.y1; f.lift[1 - st.pivot] = 0; f.step = null; f.t = 0;
      paceTock(S, this._v.set(M.x, M.y, M.z), 1);
      return true;
    }
    return false;
  }

  _line(f, P, dt, S) {
    if (f.step) { this._open(f, dt); if (this._stepTick(f, dt, S)) { f.k += f.dir; if (this._atEnd(f)) { f.state = 'mark'; f.t = 0; const m = f.dir > 0 ? f.line.B : f.line.A; this._note('pace-mark', m.x, m.z, 16); } } return; }
    if (f.sep < 0.98) { this._open(f, dt); return; }
    if (f.t < PAUSE) return;
    const L = f.line, next = f.dir > 0 ? f.k + 2 : f.k - 1;    // the place the back foot goes to
    if (next < 0 || next > L.n + 1) { f.dir = -f.dir; return; }
    const tgt = L.pts[next];
    // he is on the line just ahead: stop a stride off and close up
    const ahead = (P.x - tgt.x) * L.ux * f.dir + (P.z - tgt.z) * L.uz * f.dir, off = Math.abs((P.x - tgt.x) * L.uz - (P.z - tgt.z) * L.ux);
    if (off < 0.7 && ahead > -0.9 && ahead < STRIDE * 1.2 && Math.abs(P.y - tgt.y) < 2) { f.state = 'wait'; f.t = 0; paceFold(S, this._v.set(tgt.x, tgt.y, tgt.z)); return; }
    // where two lines cross: one stands back while the other steps it
    if (this.cross && (L.i === 2 || L.i === 3) && Math.hypot(tgt.x - this.cross.x, tgt.z - this.cross.z) < 1.1 && this._crossBusy(f)) { f.state = 'yield'; f.t = 0; this._note('pace-cross', this.cross.x, this.cross.z, 16); return; }
    const pivot = this._footAt(f, f.dir > 0 ? f.k + 1 : f.k);
    this._startStep(f, pivot, tgt.x, tgt.z, S);
  }
  _atEnd(f) { return f.dir > 0 ? f.k >= f.line.n : f.k <= 0; }
  /** Which of its feet stands on line place `idx`. */
  _footAt(f, idx) { const p = f.line.pts[idx]; return Math.hypot(f.feet[0].x - p.x, f.feet[0].z - p.z) < Math.hypot(f.feet[1].x - p.x, f.feet[1].z - p.z) ? 0 : 1; }

  _crossBusy(f) {
    for (const o of this.frames) {
      if (o === f || (o.line.i !== 2 && o.line.i !== 3) || o.line === f.line) continue;
      for (const q of o.feet) if (Math.hypot(q.x - this.cross.x, q.z - this.cross.z) < 1.35) return o.state !== 'yield';
    }
    return false;
  }

  _wait(f, P, dt, S) {
    this._close(f, dt);
    const L = f.line, next = f.dir > 0 ? f.k + 2 : f.k - 1, tgt = L.pts[Math.max(0, Math.min(L.n + 1, next))];
    const ahead = (P.x - tgt.x) * L.ux * f.dir + (P.z - tgt.z) * L.uz * f.dir, off = Math.abs((P.x - tgt.x) * L.uz - (P.z - tgt.z) * L.ux);
    const still = off < 0.9 && ahead > -1.2 && ahead < STRIDE * 1.6;
    if (!still && f.t > 0.6) { f.state = 'line'; f.t = 0; return; }
    if (still && f.t > 3) this._goRound(f, P, S);
  }

  /** Out to the side, along past him, and back onto its line a few places on. */
  _goRound(f, P, S) {
    const L = f.line, W = this.world.collision, along = (P.x - L.A.x) * L.ux + (P.z - L.A.z) * L.uz;
    const past = Math.max(0, Math.min(L.n + 1, Math.round((along + f.dir * 1.6) / L.d + 0.5)));
    for (const side of [1, -1]) {
      const ox = -L.uz * side * 1.4, oz = L.ux * side * 1.4, m = f.feet[0];
      const w1 = V2(m.x + ox, m.z + oz), w2 = V2(L.A.x + L.ux * (along + f.dir * 1.3) + ox, L.A.z + L.uz * (along + f.dir * 1.3) + oz);
      const ok = [w1, w2].every((w) => !W || !W.blocked(w.x, this.ground.at(w.x, w.z) + 0.4, w.z, 0.2));
      if (!ok) continue;
      const k = Math.max(0, Math.min(L.n, past)); f.way = [w1, w2, ...this._onto(L, k, w2)]; f.wayEnd = k; f.state = 'round'; f.t = 0; f.placed = null; f.sep = Math.max(f.sep, 0.3);
      return;
    }
    f.t = 0;     // nowhere to go round: keep waiting
  }

  /** Free stepping along waypoints (round him, back to its line, to its marker at dusk). A waypoint with
   *  `exact` is a place a foot must go down on; the ones before it are only places to pass. */
  _goWay(f, dt, S) {
    if (f.step) { this._open(f, dt); this._stepTick(f, dt, S); return; }
    if (f.sep < 0.98 && f.state !== 'dusk') { this._open(f, dt); return; }
    if (f.t < PAUSE * 0.7) return;
    const w = f.way[0];
    if (!w) return this._wayDone(f);
    const d0 = Math.hypot(w.x - f.feet[0].x, w.z - f.feet[0].z), d1 = Math.hypot(w.x - f.feet[1].x, w.z - f.feet[1].z);
    // the foot just put down on an exact place stays planted for the next one
    let pivot = d0 < d1 ? 0 : 1;
    if (w.exact && f.placed != null) pivot = f.placed;
    const pv = f.feet[pivot], dn = pivot === 0 ? d0 : d1;
    if (!w.exact && dn < 0.6) { f.way.shift(); return; }
    if (w.exact && dn <= STRIDE * 1.1) { this._startStep(f, pivot, w.x, w.z, S); f.placed = 1 - pivot; f.way.shift(); return; }
    f.placed = null;
    const W = this.world.collision, x = pv.x + (w.x - pv.x) / dn * STRIDE, z = pv.z + (w.z - pv.z) / dn * STRIDE;
    if (W && W.blocked(x, this.ground.at(x, z) + 0.4, z, 0.15)) { f.way.shift(); return; }   // never into a wall: skip that place
    this._startStep(f, pivot, x, z, S);
  }
  _wayDone(f) {
    f.placed = null;
    if (f.state === 'dusk') { f.state = 'sheaf'; f.t = 0; return; }
    if (f.state === 'round') this._note('pace-round', f.feet[0].x, f.feet[0].z, 14);
    // back on its line: its feet are on line places wayEnd and the one next to it
    f.k = f.wayEnd; f.state = 'line'; f.t = 0; f.way = [];
  }
  /** Two line places, in the order to put feet on them, ending with its feet on k and k + 1. */
  _onto(L, k, from) {
    const a = L.pts[k], b = L.pts[k + 1];
    const near = Math.hypot(from.x - a.x, from.z - a.z) <= Math.hypot(from.x - b.x, from.z - b.z);
    return near ? [{ ...a, exact: true }, { ...b, exact: true }] : [{ ...b, exact: true }, { ...a, exact: true }];
  }
  _nearestK(f) { const L = f.line, mx = (f.feet[0].x + f.feet[1].x) / 2, mz = (f.feet[0].z + f.feet[1].z) / 2; return Math.max(0, Math.min(L.n, Math.round(((mx - L.A.x) * L.ux + (mz - L.A.z) * L.uz) / L.d))); }

  _returnTo(f) {
    if (f.state === 'down') this._standUp(f);
    const k = this._nearestK(f);
    f.way = this._onto(f.line, k, f.feet[0]); f.wayEnd = k; f.state = 'return'; f.t = 0; f.lie = null; f.step = null; f.placed = null; f.sep = Math.max(f.sep, 0.3);
  }

  // ---- open and closed
  _open(f, dt) { f.sep = Math.min(1, f.sep + dt * 3); }
  _close(f, dt) { f.sep = Math.max(CLOSED, f.sep - dt * 4); }

  // ---- lying down
  _lieDown(f, S) {
    f.step = null; f.state = 'down'; f.t = 0; f.calm = 0;
    const m0 = f.feet[0], m1 = f.feet[1], yaw = Math.atan2(m1.x - m0.x, m1.z - m0.z) + 0.9;
    f.lie = { x: (m0.x + m1.x) / 2, z: (m0.z + m1.z) / 2, yaw };
    paceFold(S, this._v.set(f.lie.x, m0.y, f.lie.z));
  }
  _down(f, P, d, dt, S) {
    if (f.t > 0.25 && !f.lieClat) { f.lieClat = true; paceClatter(S, this._v.set(f.lie.x, this.ground.at(f.lie.x, f.lie.z), f.lie.z)); if (this.puffs) this.puffs.spawn(f.lie.x, this.ground.at(f.lie.x, f.lie.z) + 0.03, f.lie.z, 5, 0.4, 0, 0, 0.9); }
    f.calm = d > 7 ? f.calm + dt : 0;
    if (f.calm > 2.2) { f.lieClat = false; paceClatter(S, this._v.set(f.lie.x, this.ground.at(f.lie.x, f.lie.z), f.lie.z)); this._returnTo(f); }
  }
  _standUp(f) {
    const L = f.lie, y = this.ground.at(L.x, L.z), fx = Math.sin(L.yaw), fz = Math.cos(L.yaw);
    f.feet[0] = { x: L.x - fx * 0.035, z: L.z - fz * 0.035, y }; f.feet[1] = { x: L.x + fx * 0.035, z: L.z + fz * 0.035, y }; f.sep = CLOSED; f.lie = null;
  }

  // ---- dusk and dawn
  _toSheaves() {
    const homes = new Map();
    for (const f of this.frames) { const h = f.line.home; const n = homes.get(h) || 0; homes.set(h, n + 1); f.sheafSlot = n; }
    for (const f of this.frames) {
      f.sheafN = homes.get(f.line.home);
      if (f.state === 'down') this._standUp(f);
      const [p, q] = this._sheafFeet(f); f.way = [{ ...p, exact: true }, { ...q, exact: true }]; f.state = 'dusk'; f.t = 0; f.step = null; f.placed = null; f.sep = Math.max(f.sep, 0.3);
    }
  }
  /** Its two feet in the sheaf round its home marker: side by side, closed, a little way out from the stone. */
  _sheafFeet(f) {
    const h = f.line.home, a = f.sheafSlot / f.sheafN * Math.PI * 2 + 0.4, x = h.x + Math.sin(a) * 0.42, z = h.z + Math.cos(a) * 0.42, tx = Math.cos(a) * CLOSED / 2, tz = -Math.sin(a) * CLOSED / 2;
    return [V2(x - tx, z - tz), V2(x + tx, z + tz)];
  }
  _sheafPose(f, dt) { f.sep = 1; }
  _snapSheaf(f) {
    if (!f.sheafN) this._toSheaves();
    const [p, q] = this._sheafFeet(f);
    f.feet[0] = { x: p.x, z: p.z, y: this.ground.at(p.x, p.z) }; f.feet[1] = { x: q.x, z: q.z, y: this.ground.at(q.x, q.z) };
    f.sep = 1; f.state = 'sheaf'; f.step = null; f.way = []; f.lie = null;
  }
  _snapLine(f) { const L = f.line, k = Math.max(0, Math.min(L.n, f.k)); f.feet[0] = { ...L.pts[k] }; f.feet[1] = { ...L.pts[k + 1] }; f.k = k; f.sep = 1; f.state = 'line'; f.step = null; f.way = []; f.lie = null; }

  // ---- drawing
  _drawAll() { for (const f of this.frames) this._draw(f); this.legIM.instanceMatrix.needsUpdate = this.knIM.instanceMatrix.needsUpdate = true; }
  _draw(f) {
    const a = this._a, b = this._b;
    let hx, hy, hz, F0, F1;
    if (f.state === 'down' && f.lie) {
      // lying flat: closed, along the ground
      const L = f.lie, y = this.ground.at(L.x, L.z) + 0.03, fx = Math.sin(L.yaw), fz = Math.cos(L.yaw);
      hx = L.x + fx * LEG * 0.5; hz = L.z + fz * LEG * 0.5; hy = this.ground.at(hx, hz) + 0.045;
      const ex = L.x - fx * LEG * 0.5, ez = L.z - fz * LEG * 0.5, ey = Math.max(y, this.ground.at(ex, ez) + 0.03);
      F0 = a.set(ex - fz * 0.02, ey, ez + fx * 0.02); F1 = b.set(ex + fz * 0.02, ey, ez - fx * 0.02);
    } else {
      // standing: the feet where they are, closed toward their middle by `sep`; the knuckle above the middle
      const m0 = f.feet[0], m1 = f.feet[1], mx = (m0.x + m1.x) / 2, mz = (m0.z + m1.z) / 2, k = f.step ? 1 : f.sep;
      const x0 = mx + (m0.x - mx) * k, z0 = mz + (m0.z - mz) * k, x1 = mx + (m1.x - mx) * k, z1 = mz + (m1.z - mz) * k;
      F0 = a.set(x0, m0.y + f.lift[0], z0); F1 = b.set(x1, m1.y + f.lift[1], z1);
      const half = Math.hypot(x1 - x0, z1 - z0) / 2, h = Math.sqrt(Math.max(0.01, LEG * LEG - half * half));
      hx = mx; hz = mz; hy = Math.max(F0.y, F1.y) + h - Math.abs(F0.y - F1.y) * 0.5;
      // in a sheaf they lean in over the marker, tops together
      if (f.state === 'sheaf') { const H = f.line.home, lx = H.x - mx, lz = H.z - mz; hx = mx + lx * 0.85; hz = mz + lz * 0.85; hy = Math.max(F0.y, F1.y) + Math.sqrt(Math.max(0.01, LEG * LEG - (lx * lx + lz * lz) * 0.72)); }
    }
    f.hinge.set(hx, hy, hz);
    this._leg(f.j * 2, f.hinge, F0); this._leg(f.j * 2 + 1, f.hinge, F1);
    // the knuckle, its pin across the plane of the legs
    const px = F1.x - F0.x, pz = F1.z - F0.z, yaw = Math.atan2(px, pz);
    this._q.setFromAxisAngle(this._y, yaw + Math.PI / 2); this._m.compose(this._v.set(hx, hy, hz), this._q, this._s.set(1, 1, 1)); this.knIM.setMatrixAt(f.j, this._m);
  }
  _leg(i, H, F) {
    const dx = H.x - F.x, dy = H.y - F.y, dz = H.z - F.z, l = Math.hypot(dx, dy, dz) || 1;
    this._q.setFromUnitVectors(this._y, this._v.set(dx / l, dy / l, dz / l));
    this._m.compose(F, this._q, this._s.set(1, l, 1)); this.legIM.setMatrixAt(i, this._m); this._s.set(1, 1, 1);
  }

  _note(id, x, z, r) { if (this.onNote) this.onNote(id, x, z, r); }

  /** For the tests: feet and knuckle of each frame, and its state. */
  probe() { return this.frames.map((f) => ({ j: f.j, state: f.state, feet: f.feet.map((q, i) => ({ x: q.x, y: q.y + f.lift[i], z: q.z })), hinge: f.hinge.clone() })); }
}
