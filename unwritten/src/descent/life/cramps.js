// Cramps: the ties in the stair's parapets.
//
// What they are (canon): where two blocks of a wall meet along its top, the Makers let a tie across the joint,
// an hourglass of dark fired clay a hand long, one half in each block, to hold the two together. Woken, they
// still do what they were for. Most lie in their sockets and are only part of the wall. A few are loose: they
// walk the wall top corner by corner, swinging one end round and then the other, the way you walk a block too
// heavy to lift.
//
//  - Near him, a loose one hurries to the nearest empty socket and drops into it with a grind and a click, flush;
//    then it is any other cramp. With no socket in reach it presses itself flat and keeps still. Once he is
//    well away it comes up again and goes on.
//  - In the heat of the day the stones swell: the cramps along a stretch of wall ease up a hair out of their
//    sockets one after another down the wall, a dry creak running along it, and settle again.
//  - He comes down hard on the stair: the cramps in the wall beside him creak all together and grit runs out
//    of their joints. They are holding.
//  - After dark the loose ones go to the broken end of the wall where a stretch has fallen and lie across it
//    side by side, holding on to a joint that is not there any more. In the morning they go off along it again.
//
// One instanced draw for the seated cramps, one for the loose ones, one for the empty sockets (static).

import * as THREE from 'three';
import { STAIR } from '../plan.js';
import { onStair } from './ground.js';
import { crampSeat, crampCreak, crampScrape } from './voices.js';
import { makeRng } from '../../core/math.js';

const LEN = 0.24, HALF = LEN / 2, PROUD = 0.008, THICK = 0.03;
const WALL_Z = (s) => STAIR.z + s * 2.25;

function hourglass() {
  const sh = new THREE.Shape(), w = 0.055, n = 0.024;
  sh.moveTo(-HALF, -w); sh.lineTo(0, -n); sh.lineTo(HALF, -w); sh.lineTo(HALF, w); sh.lineTo(0, n); sh.lineTo(-HALF, w); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: THICK, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 });
  g.rotateX(Math.PI / 2); g.translate(0, THICK, 0);   // flat, top face up, base at y 0
  g.computeVertexNormals();
  return g;
}

export class Cramps {
  constructor(group, ground, puffs, world) {
    this.ground = ground; this.puffs = puffs; this.world = world;
    const rng = this.rng = makeRng(3371);
    // the sockets: across every joint along the top of each standing run of parapet
    this.sockets = []; this.runs = { '-1': ground.parapetRuns(-1), '1': ground.parapetRuns(1) };
    for (const s of [-1, 1]) for (const run of this.runs[s]) {
      const n = Math.max(1, Math.floor((run.x1 - run.x0 - 0.5) / 1.17));
      for (let j = 0; j < n; j++) {
        const x = run.x0 + 0.35 + (j + 0.5) * (run.x1 - run.x0 - 0.7) / n, y = ground.parapetTop(x, s);
        if (y == null) continue;
        this.sockets.push({ x, s, z: WALL_Z(s), y, run, full: true, lift: 0, i: this.sockets.length });
      }
    }
    // runs next to a fallen stretch: their broken ends, where the loose ones go after dark
    for (const s of [-1, 1]) {
      const runs = this.runs[s];
      for (let i = 0; i < runs.length; i++) {
        const r = runs[i], prev = runs[i - 1], next = runs[i + 1];
        r.brokenLo = i > 0 && prev && prev.k !== r.k - 1 ? r.x0 + 0.02 : null;
        r.brokenHi = next && next.k !== r.k + 1 ? r.x1 - 0.02 : null;
      }
    }
    // the loose ones: every seventh socket or so, spread down the stair
    this.loose = [];
    for (let i = 3; i < this.sockets.length; i += 7) {
      const so = this.sockets[i]; so.full = false;
      this.loose.push({ k: this.loose.length, x: so.x, s: so.s, run: so.run, home: so, state: 'walk', t: rng() * 3, step: null, side: 1,
        goal: so.x, wait: 0, seat: null, yaw: 0, y: so.y, flat: 0, slot: 0, then: 'walk', seen: 0 });
    }
    const geo = hourglass(), clay = new THREE.MeshStandardMaterial({ color: '#3d2e26', roughness: 0.62, metalness: 0.05 });
    const sockM = new THREE.MeshStandardMaterial({ color: '#16100c', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const sockG = geo.clone(); sockG.scale(1.08, 0.05, 1.12);
    this.seatIM = new THREE.InstancedMesh(geo, clay, this.sockets.length); this.seatIM.name = 'descent-cramps'; this.seatIM.castShadow = false;
    this.sockIM = new THREE.InstancedMesh(sockG, sockM, this.sockets.length); this.sockIM.name = 'descent-cramp-sockets';
    this.looseIM = new THREE.InstancedMesh(geo, clay, this.loose.length); this.looseIM.name = 'descent-cramps-loose'; this.looseIM.castShadow = true;
    this.looseIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.seatIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(this.seatIM, this.sockIM, this.looseIM);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YZX'); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._z = new THREE.Matrix4().makeScale(0, 0, 0);
    this.sockets.forEach((so, i) => { this._place(this.sockIM, i, so.x, so.y + 0.001, so.z, 0, this._slope(so.x, so.s)); });
    this.sockIM.instanceMatrix.needsUpdate = true;
    this._seatAll();
    this.wave = null; this.waveCd = 20 + rng() * 15; this.hold = null; this.nightPrev = 0; this.watchWalk = 0;
    this.near = false;
    this.onNote = null;
  }

  _slope(x, s) { const a = this.ground.parapetTop(x - 0.12, s), b = this.ground.parapetTop(x + 0.12, s); return a == null || b == null ? 0 : Math.atan2(b - a, 0.24); }

  _place(im, i, x, y, z, yaw, slope, roll = 0) {
    this._e.set(roll, yaw, slope); this._q.setFromEuler(this._e);
    this._m.compose(this._v.set(x, y, z), this._q, this._s); im.setMatrixAt(i, this._m);
  }

  _seatAll() {
    this.sockets.forEach((so, i) => {
      if (!so.full) this.seatIM.setMatrixAt(i, this._z);
      else this._place(this.seatIM, i, so.x, so.y - THICK + PROUD + so.lift, so.z, 0, this._slope(so.x, so.s), so.shake || 0);
    });
    this.seatIM.instanceMatrix.needsUpdate = true;
  }

  /** The nearest empty socket on the same run within `r` of x. */
  _emptyNear(L, r) {
    let best = null, bd = r;
    for (const so of this.sockets) if (!so.full && !so.taken && so.run === L.run && so.s === L.s) { const d = Math.abs(so.x - L.x); if (d < bd) { bd = d; best = so; } }
    return best;
  }

  _breakGoal(L) { const r = L.run; return L.breakX > r.x0 + 0.5 ? r.x1 - HALF - 0.01 : r.x0 + HALF + 0.01; }

  /** A run's broken end for a loose one at night, and its place across it (side by side). */
  _breakFor(L) {
    const r = L.run; const ends = [r.brokenLo, r.brokenHi].filter((v) => v != null);
    if (!ends.length) return null;
    let x = ends[0]; if (ends.length > 1 && Math.abs(ends[1] - L.x) < Math.abs(x - L.x)) x = ends[1];
    const users = this.loose.filter((o) => o !== L && o.breakX === x).length;
    return { x, slot: users };
  }

  update(dt, ctx, sun) {
    const P = ctx.pos, night = ctx.night, c = ctx.c;
    const dusk = this.nightPrev < 0.5 && night >= 0.5, dawn = this.nightPrev >= 0.4 && night < 0.4; this.nightPrev = night;
    // near the stair at all? (everything else waits)
    const nearStair = P.x > STAIR.x0 - 8 && P.x < STAIR.footX + 8 && Math.abs(P.z - STAIR.z) < 14;
    this.near = nearStair;
    let seatDirty = false;
    // ---- the loose ones
    for (const L of this.loose) {
      const far = !nearStair || Math.abs(P.x - L.x) > 30;
      if (dusk) { const b = this._breakFor(L); if (b) { L.breakX = b.x; L.slot = b.slot; } else L.breakX = null; if (L.state === 'walk' || L.state === 'rest') L.state = 'walk'; }
      if (dawn) { L.breakX = null; if (L.state === 'break') L.state = 'walk'; }
      if (far) { this._farTick(L, night); continue; }
      L.t += dt;
      const dxp = P.x - L.x, dzp = P.z - WALL_Z(L.s), dyp = P.y - L.y, close = Math.abs(dxp) < 3 && Math.abs(dzp) < 3 && Math.abs(dyp) < 2.8;
      const away = Math.abs(dxp) > 6 || Math.abs(dzp) > 5 || Math.abs(dyp) > 4;
      if (close && (L.state === 'walk' || L.state === 'rest' || L.state === 'break')) {
        if (L.state !== 'break') {
          const so = this._emptyNear(L, 1.4);
          if (so) { L.state = 'hurry'; L.goal = so.x; L.seat = so; so.taken = true; }
          else { L.state = 'flat'; L.t = 0; this._note('cramp-flat', L); }
        }
      }
      switch (L.state) {
        case 'walk': {
          const goal = night >= 0.5 && L.breakX != null ? this._breakGoal(L) : L.goal;
          if (this._walk(L, goal, 0.45, dt)) {
            if (night >= 0.5 && L.breakX != null) { L.state = 'break'; L.t = 0; }
            else { L.state = 'rest'; L.wait = 1.5 + this.rng() * 4; L.t = 0; }
          }
          if (L.step) { L.seen += dt; if (Math.abs(dxp) < 9 && Math.abs(dzp) < 8) { this.watchWalk += dt; this._note('cramp-first', L, 10); if (this.watchWalk > 3) this._note('cramp-walk', L, 12); } }
          break;
        }
        case 'rest':
          if (L.t > L.wait) { const r = L.run; L.goal = Math.min(r.x1 - HALF - 0.05, Math.max(r.x0 + HALF + 0.05, L.x + (this.rng() - 0.5) * 6)); L.state = 'walk'; }
          break;
        case 'hurry':
          if (this._walk(L, L.goal, 0.24, dt)) {
            L.state = 'seated'; L.t = 0; L.seat.taken = false; L.seat.full = true; seatDirty = true;
            crampSeat(ctx.sound, this._v.set(L.x, L.y, WALL_Z(L.s)));
            if (this.puffs) this.puffs.spawn(L.x, L.y + 0.02, WALL_Z(L.s), 4, 0.35, 0, 0, 0.8);
            this._note('cramp-seat', L);
          }
          break;
        case 'seated': case 'flat':
          if (away) { L.wait = (L.wait > 0 ? L.wait : 1.5 + this.rng() * 2.5) - dt; if (L.wait <= 0) this._unseat(L, ctx.sound), seatDirty = true; }
          else L.wait = 0;
          break;
        case 'break':
          if (Math.abs(dxp) < 12 && Math.abs(dzp) < 10 && night > 0.6) this._note('cramp-break', L, 14);
          break;
      }
      this._drawLoose(L);
    }
    if (nearStair) this.looseIM.instanceMatrix.needsUpdate = true;
    // ---- the heat of the day: a creak running down the wall
    const heat = night < 0.1 && sun > 0.55;
    if (nearStair && heat && !this.wave) { this.waveCd -= dt; if (this.waveCd <= 0) this._startWave(P); }
    if (this.wave) { this._waveTick(dt, ctx.sound); seatDirty = true; }
    // ---- he comes down hard on the stair: the wall beside him holds
    if (nearStair && c && c.events) for (const e of c.events) if (e.type === 'land' && e.impact > 8 && onStair(P.x, P.z)) this._hold(P, ctx.sound);
    if (this.hold) { this._holdTick(dt); seatDirty = true; }
    if (seatDirty) this._seatAll();
  }

  /** Far from him: no walking, only where it would be by now. */
  _farTick(L, night) {
    if (L.state === 'seated' || L.state === 'flat') { this._unseat(L, null); this._drawLoose(L); this.looseIM.instanceMatrix.needsUpdate = true; this._seatAll(); }
    if (L.state === 'hurry') { L.x = L.goal; L.y = L.seat.y; L.step = null; L.seat.taken = false; L.seat.full = true; L.state = 'seated'; this._unseat(L, null); }
    if (L.state === 'break' && night < 0.4) L.state = 'walk';
    if (night >= 0.5 && L.breakX != null && L.state !== 'break') { const g = this._breakGoal(L); L.x = g; L.y = this.ground.parapetTop(g, L.s) ?? L.y; L.state = 'break'; L.step = null; this._drawLoose(L); this.looseIM.instanceMatrix.needsUpdate = true; }
  }

  _unseat(L, sound) {
    if (L.seat) { L.seat.full = false; L.seat = null; }
    L.state = 'walk'; L.t = 0; L.wait = 0; L.flat = 0;
    if (L.breakX == null) { const r = L.run; L.goal = Math.min(r.x1 - HALF - 0.05, Math.max(r.x0 + HALF + 0.05, L.x + (this.rng() - 0.5) * 6)); }
    crampScrape(sound, this._v.set(L.x, L.y, WALL_Z(L.s)));
  }

  /** One step toward `goal` (a pivot round its front end, half a turn); true once there. */
  _walk(L, goal, dur, dt) {
    if (!L.step) {
      const d = goal - L.x; if (Math.abs(d) < 0.05) return true;
      const dir = Math.sign(d), adv = Math.min(LEN, Math.abs(d)), lo = L.run.x0 + HALF, hi = L.run.x1 - HALF;
      const to = Math.max(lo, Math.min(hi, L.x + dir * adv)); if (Math.abs(to - L.x) < 0.01) return true;
      L.side = -L.side;
      L.step = { from: L.x, to, dir: Math.sign(to - L.x), piv: L.x + Math.sign(to - L.x) * Math.abs(to - L.x) / 2, r: Math.abs(to - L.x) / 2, t: 0, dur, y0: L.y, y1: this.ground.parapetTop(to, L.s) ?? L.y };
    }
    const S = L.step; S.t += dt;
    const u = Math.min(1, S.t / S.dur), th = u * Math.PI;
    // the centre goes round the front end: out to one side of the wall top and back onto the line a length on
    L.x = S.piv - S.dir * S.r * Math.cos(th); L.zo = L.side * S.r * Math.sin(th) * 0.8;
    let ax = -S.dir * Math.cos(th), az = L.side * Math.sin(th); if (ax < 0) { ax = -ax; az = -az; }
    L.yaw = Math.atan2(-az, ax);                      // the hourglass is the same either way round: keep its axis toward +x
    L.y = S.y0 + (S.y1 - S.y0) * u; L.lift = 0.012 * Math.sin(th);
    if (u >= 1) { L.step = null; L.x = S.to; L.zo = 0; L.yaw = 0; L.lift = 0; return Math.abs(goal - L.x) < 0.05; }
    return false;
  }

  _drawLoose(L) {
    const k = L.k;
    if (L.state === 'seated') { this.looseIM.setMatrixAt(k, this._z); return; }
    let x = L.x, z = WALL_Z(L.s) + (L.zo || 0), yaw = L.yaw || 0, y = L.y;
    // across the broken end: half of it on the last block, half over the gap, side by side with the others
    if (L.state === 'break') { x = L.breakX; z = WALL_Z(L.s) + ((L.slot % 3) - 1) * 0.12; yaw = 0; y = this.ground.parapetTop(L.breakX + (L.breakX > L.run.x0 + 0.5 ? -0.08 : 0.08), L.s) ?? L.y; }
    this._s.y = L.state === 'flat' ? 0.45 : 1;          // pressed flat to the wall top
    this._place(this.looseIM, k, x, y + (L.lift || 0), z, yaw, this._slope(x, L.s) * Math.cos(yaw), L.state === 'break' ? 0 : (L.lift || 0) * 4);
    this._s.y = 1;
  }

  _startWave(P) {
    // from the socket nearest him, on the side he is nearer, down the wall
    const s = P.z < STAIR.z ? -1 : 1;
    let best = null, bd = 1e9; for (const so of this.sockets) if (so.s === s) { const d = Math.abs(so.x - P.x + 3); if (d < bd) { bd = d; best = so; } }
    if (!best) { this.waveCd = 30; return; }
    this.wave = { s, x0: best.x, t: 0, len: 14, speed: 5, creaks: 0 };
    this.waveCd = 25 + this.rng() * 25;
  }
  _waveTick(dt, sound) {
    const W = this.wave; W.t += dt;
    const front = W.x0 + W.t * W.speed;
    for (const so of this.sockets) {
      if (so.s !== W.s || so.x < W.x0 - 0.1 || so.x > W.x0 + W.len) continue;
      const since = (front - so.x) / W.speed;
      so.lift = since > 0 && since < 0.6 ? 0.012 * Math.sin(since / 0.6 * Math.PI) : 0;
    }
    if (front > W.x0 + W.creaks * 3.5 && W.creaks < 4) { crampCreak(sound, this._v.set(front, this.ground.parapetTop(front, W.s) ?? 0, WALL_Z(W.s)), 0.8); W.creaks++; if (W.creaks === 2 && this.onNote) this.onNote('cramp-heat', front, WALL_Z(W.s), 16); }
    if (front > W.x0 + W.len + 3.5) { for (const so of this.sockets) so.lift = 0; this.wave = null; }
  }

  _hold(P, sound) {
    if (this.hold && this.hold.t < 0.3) return;
    this.hold = { x: P.x, t: 0 };
    crampCreak(sound, this._v.set(P.x, P.y + 0.4, STAIR.z), 1.6);
    for (const so of this.sockets) if (so.full && Math.abs(so.x - P.x) < 6 && this.puffs && this.rng() < 0.6) this.puffs.spawn(so.x, so.y + 0.01, so.z, 2, 0.25, 0, 0, 0.9);
    if (this.onNote) this.onNote('cramp-hold', P.x, STAIR.z, 8);
  }
  _holdTick(dt) {
    const H = this.hold; H.t += dt;
    for (const so of this.sockets) if (Math.abs(so.x - H.x) < 6) { so.shake = H.t < 0.4 ? 0.03 * Math.sin(H.t * 70) * (1 - H.t / 0.4) : 0; so.lift = H.t < 0.4 ? 0.004 * (1 - H.t / 0.4) : so.lift; }
    if (H.t > 0.45) { for (const so of this.sockets) so.shake = 0; this.hold = null; }
  }

  _note(id, L, r = 10) { if (this.onNote) this.onNote(id, L.x, WALL_Z(L.s), r); }

  /** For the tests: every cramp's place (loose ones), with the parapet top under it. */
  probe() { return this.loose.map((L) => ({ x: L.x, y: L.y, z: WALL_Z(L.s) + (L.zo || 0), s: L.s, state: L.state, top: this.ground.parapetTop(L.x, L.s) })); }
}
