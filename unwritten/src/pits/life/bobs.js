// Plumb bobs: the Makers' plumb lines, on the worked faces of the Clay Pits.
//
// What they are (canon): the faces of the pit were cut sheer and true, bench under bench, and a face is kept true
// by hanging a line down it: a cord from a peg at the lip, a weight of turned and fired clay at its end, a point
// at the bottom of the weight. Where the cord hangs a hand off the face all the way down, the face is true. And a
// line let down into water until the point touches tells how deep the water is. Woken, the bobs still do both.
//
//  - Each keeps to a stretch of one face. It hangs from the lip on its cord, a hand off the clay, its point a hand
//    above the bench below, quite still. After a while it winds itself up, rolls along the lip to the next peg,
//    lets itself down there, swings, and settles true. Where the face is out it knocks once on the clay.
//  - He walks the bench under one and it winds itself up out of his way, and comes down again once he is by.
//    He brushes one, going fast, and it swings out wide and knocks on the face, and settles.
//  - He keeps still beside a face, and one from that face comes along the lip to him and lets itself down beside
//    him, and hangs there as long as he stands (seeing whether he stands true).
//  - A gust down into the pit swings every hanging bob out down-wind together; they come back, knock, and settle,
//    one after another.
//  - Those whose face stands in the water at the floor's east side sound it: down until the point goes in (a
//    plop, a ring on the water), a moment, up, along, down again. When the water jumps (the mill's slap, its rush
//    through the pool) they draw up out of it all together and wait until it is flat.
//  - At night they let their cords right out and rest their points on the bench below, quite still; the sounders
//    go on sounding, slowly.
//
// Two instanced draws (the bobs, their cords).

import * as THREE from 'three';
import { P, POOL, BENCHES } from '../plan.js';
import { FACES } from './ground.js';
import { bobGeo, cordGeo } from './shapes.js';
import { bobTock, bobPlop, bobReel } from './voices.js';
import { clamp, makeRng } from '../../core/math.js';
import { GUST_DIR } from '../../meru/life/cones.js';

const BOB = 0.15;                  // a bob's length, tie to point
const HAND = 0.12;                 // how far off the face it hangs
/** The wind in a gust: the same that crosses Ahn-Meru (meru/life/cones.js GUST_DIR), coming up the valley from the
 *  east, down into the pit over its east rim. */
export { GUST_DIR };
/** The stretches of face the bobs keep to: which face (ground.js FACES, inside out: 0 the floor's own face, under
 *  bench 3; 3 the rim's), its bearings about P, how many bobs. */
export const STRETCHES = [
  { face: 3, b0: 2.95, b1: 3.45, n: 3 },     // the rim's face below the pit-head, seen from the rest
  { face: 3, b0: 1.05, b1: 1.65, n: 3 },     // along bench 1 on the north side
  { face: 2, b0: -0.25, b1: 0.3, n: 3 },     // bench 1's face down to bench 2, east
  { face: 1, b0: -2.45, b1: -1.95, n: 3 },   // bench 2's face down to bench 3, south
  { face: 0, b0: -0.42, b1: 0.42, n: 3 },    // the floor's face on the east, standing in the water: the sounders
];

export class Bobs {
  constructor(group, ground, puffs, world) {
    this.ground = ground; this.puffs = puffs; this.world = world;
    const rng = this.rng = makeRng(3313);
    this.stretches = []; this.list = [];
    for (const S of STRETCHES) {
      const F = FACES[S.face], rMid = (F.r0 + F.r1) / 2, step = 0.62 / rMid, pegs = [];
      for (let b = S.b0; b <= S.b1 + 1e-6; b += step) { const p = this._peg(b, F); if (p) pegs.push(p); }
      if (pegs.length < S.n) continue;
      const st = { ...S, pegs, F };
      this.stretches.push(st);
      for (let j = 0; j < S.n; j++) {
        const pk = Math.min(pegs.length - 1, Math.round((j + 0.5) / S.n * (pegs.length - 1)));
        const peg = pegs[pk], o = { k: this.list.length, st, peg, pk, state: 'hang', t: rng() * 8, wait: 6 + rng() * 10, drop: 1, sx: 0, sz: 0, vx: 0, vz: 0, roll: 0, x: peg.hx, z: peg.hz, y: 0, him: false, sound: false, plop: false, knock: 0 };
        peg.who = o; this.list.push(o);
      }
    }
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
    this.bobIM = new THREE.InstancedMesh(bobGeo(BOB), mat, Math.max(1, this.list.length)); this.bobIM.name = 'pits-bobs';
    this.cordIM = new THREE.InstancedMesh(cordGeo(), mat, Math.max(1, this.list.length)); this.cordIM.name = 'pits-bob-cords';
    for (const im of [this.bobIM, this.cordIM]) { im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(im); }
    this.bobIM.castShadow = true;
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._v = new THREE.Vector3(); this._w = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._up = new THREE.Vector3(0, -1, 0);
    this.nightPrev = -1; this.still = 0; this.gust = 0; this.gustOn = false; this.churn = 0; this.onNote = null; this.active = false; this.rings = null;
    for (const o of this.list) this._place(o);
    this.drawAll();
  }

  /** A peg at bearing b on face F: where its lip is (the top, where the cord goes over) and where the bob hangs
   *  (just off the face's foot), found from the ground itself so it fits whichever ground is in. null where the
   *  face is not there (a ramp or the stair cut through it). */
  _peg(b, F) {
    const cx = Math.cos(b), cz = Math.sin(b), g = this.ground.at;
    let foot = null, lip = null;
    // (the level's floor runs out past FLOOR.r to its face, about bench 3's own radius: look that far for the floor's face)
    const far = F === FACES[0] ? BENCHES[2].r + 1.6 - F.r1 : 1.6;
    for (let r = F.r0 - 1.6; r <= F.r1 + far; r += 0.1) {
      const y = g(P.x + cx * r, P.z + cz * r);
      if (y <= F.lo + 0.25) foot = r;
      else if (foot !== null && lip === null && y >= F.hi - 0.25) lip = r;
    }
    if (foot === null || lip === null || lip - foot > 2.2) return null;
    const hr = foot - HAND, hx = P.x + cx * hr, hz = P.z + cz * hr;
    const lo = g(hx, hz), hi = g(P.x + cx * lip, P.z + cz * lip);
    if (Math.abs(lo - F.lo) > 0.4 || Math.abs(hi - F.hi) > 0.4) return null;
    const wet = this.ground.inPool ? this.ground.inPool(hx, hz) : Math.hypot(hx - POOL.x, hz - POOL.z) < POOL.r - 0.3;
    return { b, lx: P.x + cx * lip, lz: P.z + cz * lip, ly: hi + 0.03, hx, hz, lo, wet, who: null, nx: -cx, nz: -cz };
  }

  _free(st, from, dir) { for (let i = from + dir; i >= 0 && i < st.pegs.length; i += dir) if (!st.pegs[i].who) return i; return -1; }
  _move(o, pk) { o.peg.who = null; o.pk = pk; o.peg = o.st.pegs[pk]; o.peg.who = o; }

  /** How far down its cord is let (drop 0: wound up at the lip; 1: hanging, its point a hand above the bench;
   *  rest: its point on the bench; sounding: its point in the water). Sets o.x, o.y, o.z and the cord. */
  _place(o) {
    const g = o.peg; let pointY;
    if (g.wet) pointY = o.plop ? Math.max(g.lo + 0.02, POOL.y - 0.05) : Math.max(g.lo, POOL.y) + 0.14;
    else pointY = o.state === 'rest' ? g.lo + 0.01 : g.lo + 0.14;
    const full = g.ly - (pointY + BOB), len = 0.04 + Math.max(0, full - 0.04) * o.drop;
    o.x = g.hx + o.sx; o.z = g.hz + o.sz; o.y = g.ly - len; o.len = len;
    // swung in against the foot of the face: it rides up on it, never into it
    if (o.drop > 0.5 && Math.abs(o.sx) + Math.abs(o.sz) > 0.01) { const gy = this.ground.at(o.x, o.z) + BOB + 0.005; if (o.y < gy) o.y = gy; }
  }

  update(dt, ctx, sun, gust = 0, mill = null) {
    const Pp = ctx.pos, c = ctx.c, night = ctx.night || 0, S = ctx.sound;
    const first = this.nightPrev < 0, dusk = !first && this.nightPrev < 0.5 && night >= 0.5, dawn = !first && this.nightPrev >= 0.35 && night < 0.35; this.nightPrev = night;
    this.gust += (gust - this.gust) * Math.min(1, dt * 3);
    const dP = Math.hypot(Pp.x - P.x, Pp.z - P.z);
    this.active = dP < 70; this.bobIM.visible = this.cordIM.visible = this.active;
    if (!this.active) { if (dusk || dawn || first) for (const o of this.list) { o.state = night >= 0.5 ? 'rest' : 'hang'; o.drop = 1; o.plop = false; o.sx = o.sz = o.vx = o.vz = 0; this._place(o); } return; }
    // he is keeping still
    const speed = c ? c.speed || 0 : 0;
    this.still = speed < 0.15 && c && c.state === 'ground' ? this.still + dt : 0;
    // a hard gust: every hanging bob swings out down-wind at once
    const gustNow = this.gust > 0.7;
    if (gustNow && !this.gustOn) for (const o of this.list) if (o.drop > 0.6 && o.state !== 'rest') { o.vx += GUST_DIR.x * 0.9; o.vz += GUST_DIR.z * 0.9; o.knock = 1; if (Math.hypot(o.x - Pp.x, o.z - Pp.z) < 14) this._note('bob-gust', o.x, o.z, 16); }
    this.gustOn = gustNow;
    // the water jumping (the mill's slap, its rush through the pool): the sounders draw up out of it
    if (mill && mill.slapRings && mill.slapRings.some((R) => R.max > 6)) this.churn = 2.5;
    else if (mill && mill.state === 'rush' && mill.water) this.churn = Math.max(this.churn, 1.5);
    else this.churn = Math.max(0, this.churn - dt);
    if (first && night >= 0.5) for (const o of this.list) { o.state = 'rest'; }
    let dirty = first;
    for (const o of this.list) {
      if (dusk && o.state !== 'up' && o.state !== 'roll') { o.state = 'rest'; o.t = 0; }
      if (dawn && o.state === 'rest') { o.state = 'hang'; o.t = 0; o.wait = 2 + this.rng() * 6; }
      const was = o.state, d0 = o.drop;
      this._bob(o, dt, Pp, c, night, speed, S);
      // hanging still and true: nothing to move or draw again
      if (o.state === was && o.drop === d0 && o.drop >= 1 && Math.abs(o.sx) + Math.abs(o.sz) + Math.abs(o.vx) + Math.abs(o.vz) < 0.004 && !o.knock && o.state !== 'sound') { if (o.moved) { o.sx = o.sz = o.vx = o.vz = 0; this._place(o); dirty = true; o.moved = false; } continue; }
      this._swing(o, dt, S);
      this._place(o); o.moved = true; dirty = true;
    }
    if (dirty) this.drawAll();
  }

  _bob(o, dt, Pp, c, night, speed, S) {
    o.t += dt;
    const g = o.peg, dx = Pp.x - g.hx, dz = Pp.z - g.hz, d = Math.hypot(dx, dz), level = Math.abs(Pp.y - g.lo) < 1.2;
    if (d < 16 && level) this._note('bob-first', g.hx, g.hz, 16);
    // under it on the bench below: it winds itself up out of his way
    const under = level && d < 1.5 && o.state !== 'him';
    if (under && o.drop > 0.3 && (o.state === 'hang' || o.state === 'down' || o.state === 'rest' || o.state === 'sound')) { o.state = 'clear'; o.t = 0; bobReel(S, this._v.set(o.x, o.y, o.z)); }
    // brushed going fast
    if (o.drop > 0.5 && level && Math.hypot(Pp.x - o.x, Pp.z - o.z) < 0.55 && speed > 3 && c && c.vel) {
      o.vx += c.vel.x * 0.25; o.vz += c.vel.z * 0.25; o.knock = 1; this._note('bob-swing', o.x, o.z, 6);
    }
    // the water jumping: up out of it
    if (g.wet && this.churn > 0 && o.drop > 0.4) { o.drop = Math.max(0.4, o.drop - dt * 3); o.plop = false; if (this.churn > 2.2) this._note('bob-churn', g.hx, g.hz, 22); return; }
    switch (o.state) {
      case 'hang': {
        o.drop = Math.min(1, o.drop + dt * 0.8);
        // he keeps still beside this face: the nearest free bob of it comes along to him
        if (this.still > 3 && level && d < 9 && !this.list.some((q) => q.state === 'him' || q.state === 'toHim')) {
          const pk = this._nearestPeg(o.st, Pp.x, Pp.z);
          const pg = o.st.pegs[pk], dh = Math.hypot(Pp.x - pg.hx, Pp.z - pg.hz);
          if (dh < 1.6 && dh > 0.35 && (!pg.who || pg.who === o)) { o.state = 'toHim'; o.goal = pk; o.t = 0; break; }
        }
        if (g.wet && o.t > 1.5) { o.state = 'sound'; o.t = 0; break; }
        if (o.t > o.wait) { o.state = 'up'; o.t = 0; o.next = 'roll'; bobReel(S, this._v.set(o.x, o.y, o.z)); }
        break;
      }
      case 'sound': {   // over the water: down till the point goes in, a moment, up a little, along
        const slow = night >= 0.5 ? 3 : 1;
        if (!o.plop) { o.drop = Math.min(1, o.drop + dt * 0.9); if (o.drop >= 1) { o.plop = true; o.t = 0; bobPlop(S, this._v.set(o.x, POOL.y, o.z)); if (this.rings) this.rings(o.x, o.z); this._note('bob-sound', o.x, o.z, 14); } }
        else if (o.t > 1.6 * slow) { o.plop = false; o.state = 'up'; o.next = 'roll'; o.upTo = 0.75; o.t = 0; }
        break;
      }
      case 'clear': o.drop = Math.max(0.05, o.drop - dt * 2.2); if (d > 2.6 || !level) { o.state = 'down'; o.t = 0; this._note('bob-up', g.hx, g.hz, 12); } break;
      case 'up': {
        const to = o.upTo ?? 0.05; o.drop = Math.max(to, o.drop - dt * 1.1);
        if (o.drop <= to + 1e-3) { o.upTo = undefined; o.state = o.next || 'roll'; o.t = 0; o.from = o.pk; }
        break;
      }
      case 'roll': {   // along the lip to the next free peg (back the other way at the stretch's end)
        if (o.dir === undefined) o.dir = this.rng() < 0.5 ? 1 : -1;
        let nx = this._free(o.st, o.pk, o.dir); if (nx < 0) { o.dir = -o.dir; nx = this._free(o.st, o.pk, o.dir); }
        if (nx >= 0 && Math.abs(nx - o.pk) <= 2) this._move(o, nx);
        o.roll += dt * 9; o.state = 'down'; o.t = 0; bobReel(S, this._v.set(o.x, o.y, o.z));
        break;
      }
      case 'toHim': {   // along the lip, a peg at a time, to the one by him
        if (o.drop > 0.06) { o.drop = Math.max(0.05, o.drop - dt * 1.2); break; }
        if (o.t > 0.35) {
          o.t = 0;
          if (o.pk === o.goal) { o.state = 'him'; break; }
          const step = o.goal > o.pk ? 1 : -1, nx = o.pk + step;
          const pg = o.st.pegs[nx];
          if (pg && (!pg.who || pg.who === o)) this._move(o, nx); else o.state = 'down';
        }
        if (this.still < 1) o.state = 'down';
        break;
      }
      case 'him': {
        o.drop = Math.min(1, o.drop + dt * 0.7);
        if (o.drop > 0.95 && d < 1.8) this._note('bob-him', g.hx, g.hz, 2.5);
        if (this.still < 0.5 || d > 2.2) { o.state = 'hang'; o.t = 0; o.wait = 3 + this.rng() * 4; }
        break;
      }
      case 'down': {
        o.drop = Math.min(1, o.drop + dt * 0.8);
        if (o.drop >= 1) { o.state = g.wet ? 'sound' : 'hang'; o.t = 0; o.wait = 6 + this.rng() * 10; o.vx += (this.rng() - 0.5) * 0.25; o.vz += (this.rng() - 0.5) * 0.25; if (this.rng() < 0.4) { o.knock = 1; this._note('bob-true', g.hx, g.hz, 10); } }
        break;
      }
      case 'rest': {   // at night: the cord right out, the point resting on the bench below
        o.drop = Math.min(1, o.drop + dt * 0.5);
        if (g.wet && o.t > 7 + o.k % 5) { o.state = 'sound'; o.plop = false; o.t = 0; }
        if (o.t > 5 && Math.hypot(Pp.x - o.x, Pp.z - o.z) < 10) this._note('bob-night', o.x, o.z, 10);
        break;
      }
    }
  }

  _nearestPeg(st, x, z) { let best = 0, bd = 1e9; st.pegs.forEach((p, i) => { const d = Math.hypot(p.hx - x, p.hz - z); if (d < bd) { bd = d; best = i; } }); return best; }

  /** Swinging: a damped pendulum toward hanging true; a knock on the face where it swings in to it. */
  _swing(o, dt, S) {
    if (o.drop < 0.3 || o.state === 'rest') { o.sx *= Math.exp(-dt * 6); o.sz *= Math.exp(-dt * 6); o.vx = o.vz = 0; return; }
    const L = Math.max(0.5, o.len || 3), w2 = 9.8 / L, damp = 1.3;
    o.vx += (-w2 * o.sx - damp * o.vx) * dt; o.vz += (-w2 * o.sz - damp * o.vz) * dt;
    o.sx += o.vx * dt; o.sz += o.vz * dt;
    const m = Math.hypot(o.sx, o.sz); if (m > 0.6) { o.sx *= 0.6 / m; o.sz *= 0.6 / m; }
    // into the face (toward it is -n): it knocks, and comes away
    const g = o.peg, into = -(o.sx * g.nx + o.sz * g.nz);
    if (into > HAND * 0.8) { const vi = -(o.vx * g.nx + o.vz * g.nz); if (vi > 0) { o.vx += g.nx * vi * 1.6; o.vz += g.nz * vi * 1.6; if (vi > 0.05) bobTock(S, this._v.set(o.x, o.y, o.z), clamp(vi * 3, 0.3, 1)); } }
    if (o.knock > 0) { o.knock = 0; bobTock(S, this._v.set(o.x, o.y, o.z), 0.6); }
  }

  drawAll() {
    for (const o of this.list) {
      const g = o.peg;
      // the bob: hanging along its cord (from the lip to it)
      const tx = o.x - g.lx, ty = o.y - g.ly, tz = o.z - g.lz, L = Math.hypot(tx, ty, tz) || 1e-3;
      this._w.set(tx / L, ty / L, tz / L); this._q.setFromUnitVectors(this._up, this._w);
      this._m.compose(this._v.set(o.x, o.y, o.z), this._q, this._s.set(1, 1, 1)); this.bobIM.setMatrixAt(o.k, this._m);
      this._m.compose(this._v.set(g.lx, g.ly, g.lz), this._q, this._s.set(1, L, 1)); this.cordIM.setMatrixAt(o.k, this._m);
    }
    this._s.set(1, 1, 1);
    this.bobIM.instanceMatrix.needsUpdate = true; this.cordIM.instanceMatrix.needsUpdate = true;
  }

  _note(id, x, z, r) { if (this.onNote) this.onNote(id, x, z, r); }

  /** Every bob on every face swung at once, away from (x, z), to knock and come back to true (detail.js: the peg). */
  knockAll(x, z) {
    for (const o of this.list) { const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz) || 1; if (o.state === 'rest') { o.state = 'hang'; o.t = 0; o.wait = 8; } o.vx += dx / d * 0.95; o.vz += dz / d * 0.95; o.knock = 1; }
  }

  /** For the tests: each bob's point, and the ground under it. */
  probe() { return this.list.map((o) => ({ state: o.state, x: o.x, y: o.y - BOB, z: o.z, ground: this.ground.at(o.x, o.z), wet: o.peg.wet, drop: o.drop, top: o.peg.ly })); }
}
