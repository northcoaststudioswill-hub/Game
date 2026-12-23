// The Clay Pits' own ground, as a function (pits/plan.js): the shapes the level is cut to, and the height of its
// ground before it goes into the table (ground.js). No THREE and nothing of Ahn-Meru's but the road's line
// (meru/level/roadeast.js), so Ahn-Meru's ground can ease into it where the two tables overlap
// (meru/level/ground.js groundField, from SEAM.x0 to SEAM.x1).
//
// The pit is cut in rings about P: the rim, three benches, the floor. Between them the faces are sheer and worked
// (scenery.js draws them; here they are a step across [R - 0.3, R + 0.3], hidden inside the face's own slab). Each
// bench is a level ring with a spoil bank along its open edge; the ramps are shelves of clay left against the faces,
// a lip along their open side; the stair home is cut down a rib of clay left standing through the benches. Outside,
// the rim and the low country round it, Ahn-Meru's banks on the west, the road in and the road on, the spoil heaps.

import { P, RIM, BENCHES, FLOOR, POOL, WAY_IN, REST, LOOP, STAIR, DOOR, WAY_ON } from '../plan.js';
import { lowY } from '../../world/distant.js';
import { lerp, clamp, clamp01, smoothstep, fbm2, noise2, ridge2, makeRng } from '../../core/math.js';
import { ROAD_EAST, roadEastY } from '../../meru/level/roadeast.js';
import { TABLE } from './extent.js';

const TAU = Math.PI * 2;
/** Signed angle a - b, in (-π, π]. */
export const angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** Where Ahn-Meru's ground eases into this one (both tables hold the same heights from x 358 to 362.2). */
export const SEAM = { x0: 358.6, x1: 361.6 };

// ------------------------------------------------------------------ the rings
/** The levels, out to in: the rim (0), the benches (1..3), the floor (4). */
export const LEVEL_Y = [RIM.y, BENCHES[0].y, BENCHES[1].y, BENCHES[2].y, FLOOR.y];
/** The faces, out to in: face k stands between level k (above) and level k + 1 (below). The rim's face bulges in
 *  round the pit-head (rimR). */
export const FACE_R = [RIM.r, BENCHES[0].r, BENCHES[1].r, BENCHES[2].r];
/** A face's foot is at R - 0.3 (its inner surface, never cut back more than 0.13: scenery.js). The ground's own
 *  step from the level below to the one above lies well behind it, across [R + 0.7, R + 1.3], so that the table's
 *  0.6 m cells never lift the ground in front of a face; the face's cap covers the ground from its top edge back to
 *  R + 2.15, and the spoil bank stands on that cap (scenery.js draws both), from R + 1.3 to R + 1.8. The talus at a
 *  face's foot runs 0.6 out in front of it. */
export const CUT = { foot: 0.3, s0: 0.7, s1: 1.3, back: 2.15 };
export const BANK = { a: 1.3, c: 1.55, b: 1.8, h: 0.62 };
/** The wet clay round the floor: it rises a little toward the faces, from MARGIN.a to MARGIN.b. */
export const MARGIN = { a: 13.5, b: 17.4, h: 0.35 };
export const polarR = (x, z) => Math.hypot(x - P.x, z - P.z);
export const polarB = (x, z) => Math.atan2(z - P.z, x - P.x);

/** The pit-head: the rest's disc and the flat apron round it (out to REST.r + 2.5); the rim's face bulges in round
 *  it, standing HEAD.face out from the rest's middle, so all the ground behind that face (to CUT.back) is the apron. */
export const HEAD = { x: REST.x, z: REST.z, r: REST.r + 2.5, face: REST.r + CUT.back + 0.05 };
const HD = Math.hypot(HEAD.x - P.x, HEAD.z - P.z), HB = Math.atan2(HEAD.z - P.z, HEAD.x - P.x);
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
/** The rim's face at bearing b: RIM.r, bulging in round the pit-head. */
export function rimR(b) {
  const d = angd(b, HB), s = HD * Math.sin(d), c = HD * Math.cos(d), Rh = HEAD.face;
  if (Math.abs(s) >= Rh || c <= 0) return RIM.r;
  return smin(RIM.r, c - Math.sqrt(Rh * Rh - s * s), 1.4);
}
export const faceR = (k, b) => (k === 0 ? rimR(b) : FACE_R[k]);

// ------------------------------------------------------------------ the ramps
/** Each ramp is a shelf of clay left against a face, on the level below it, going down along the face in the
 *  direction of travel (plan.js LOOP): from its head, level with the level above (a landing `land` long, then the
 *  bank's gap onto it), to its foot on the level below. A lip of clay along its open side; its head end a sheer cut.
 *  Out from the face: rOut = R - 0.3 (the face's foot), rIn = rOut - W (its open side). */
export const RAMP_W = 2.3, LIP = { w: 0.5, h: 0.25 };
function ramp(id, face, bh, bf, yh, land = 1.6) {
  const R = FACE_R[face], rOut = R - CUT.foot, rIn = rOut - RAMP_W, rc = (rIn + rOut) / 2;
  const dir = Math.sign(angd(bf, bh)), L = Math.abs(angd(bf, bh)) * rc;
  return { id, face, R, rOut, rIn, rc, bh, bf, dir, L, land, yh, yl: LEVEL_Y[face + 1] };
}
const LP = Object.fromEntries(LOOP.map((p) => [p.id, p]));
export const RAMPS = [
  ramp('ramp1', 0, 2.80, LP['ramp1-foot'].b + 0.005, REST.y, 2.05),  // off the pit-head's flank, past 'rest-east', down to bench 1 (its landing back to the stair's rib)
  ramp('ramp2', 1, 0.36, LP['ramp2-foot'].b, BENCHES[0].y),          // bench 1 to bench 2
  ramp('ramp3', 2, -1.85, LP['ramp3-foot'].b, BENCHES[1].y),         // bench 2 to bench 3
  ramp('ramp4', 3, -1.78, -0.95, BENCHES[2].y),                       // bench 3 down to the floor: the one way in to the fight
];
/** Arc metres along ramp R from its head (0) toward its foot (R.L), at bearing b. */
export const rampS = (R, b) => angd(b, R.bh) * R.dir * R.rc;
/** Where ramp R lies across at bearing b: against its face's foot (the rim's face bulges round the pit-head). */
const _rr = { rIn: 0, rOut: 0 };
export const rampR = (R, b) => { _rr.rOut = R.face === 0 ? rimR(b) - CUT.foot : R.rOut; _rr.rIn = _rr.rOut - RAMP_W; return _rr; };
export const rampB = (R, s) => R.bh + s * R.dir / R.rc;
export const rampY = (R, s) => (s <= 0 ? R.yh : s >= R.L ? R.yl : R.yh + (R.yl - R.yh) * s / R.L);
/** The lip along its open side: gone over the last stretch, where it is down to the level below. */
export const lipH = (R, s) => LIP.h * (1 - smoothstep(R.L - 2.5, R.L - 0.8, s));
/** What he stands on, on ramp R at (r, b): its floor and lip, and at its head the way across the face's cap to the
 *  level above; or null off it. (The ramps are not in the ground's table: their edges are sheer, and stand on the
 *  level below as the faces do. scenery.js draws them.) */
function rampWalk(R, r, b) {
  const s = rampS(R, b);
  if (s < -R.land || s > R.L + 0.3) return null;
  const { rIn, rOut } = rampR(R, b);
  if (r < rIn) return null;
  if (r > rOut) return s <= 0.05 && r < R.R + CUT.back ? R.yh : null;
  return rampY(R, s) + (r < rIn + LIP.w ? lipH(R, s) : 0);
}
/** How far the bank on a ramp's upper level is open for its head (1 open, 0 standing). */
export function headGap(R, b, r) {
  const s = angd(b, R.bh) * R.dir * r;
  return smoothstep(-R.land - 1.2, -R.land - 0.3, s) * (1 - smoothstep(0.2, 1.0, s));
}

// ------------------------------------------------------------------ the stair home
/** The stair (plan.js STAIR, DOOR): a straight flight up a rib of clay left standing when the benches were cut down
 *  round it, from the floor's west edge to the pit-head. `a` along it from P, `p` across it. A level landing at its
 *  foot (a0 to aLand) where the board stands (doorA); n treads from there to a1, the pit-head's level; walled each
 *  side by the rib's own sides, a parapet `parapet` over the treads, from wallIn to wallOut across. */
export const SU = { x: Math.cos(STAIR.b), z: Math.sin(STAIR.b) }, SV = { x: -Math.sin(STAIR.b), z: Math.cos(STAIR.b) };
export const ST = { a0: STAIR.r0, aLand: 13.4, a1: STAIR.r1, n: 35, hw: STAIR.width / 2, wallIn: STAIR.width / 2, wallOut: 1.9, parapet: 0.9, doorA: Math.hypot(DOOR.x - P.x, DOOR.z - P.z) };
ST.rise = (REST.y - FLOOR.y) / ST.n; ST.run = (ST.a1 - ST.aLand) / ST.n;
export const stairA = (x, z) => (x - P.x) * SU.x + (z - P.z) * SU.z;
export const stairP = (x, z) => (x - P.x) * SV.x + (z - P.z) * SV.z;
export const stairXZ = (a, p) => [P.x + SU.x * a + SV.x * p, P.z + SU.z * a + SV.z * p];
/** The line through the treads' front edges (the lowest of them): what the ground under the stair is. */
export const stairLine = (a) => (a <= ST.aLand ? FLOOR.y : FLOOR.y + (Math.min(a, ST.a1) - ST.aLand) / ST.run * ST.rise);
/** The tread's top at a. */
export const treadTop = (a) => (a < ST.aLand ? FLOOR.y : FLOOR.y + Math.min(ST.n, Math.floor((a - ST.aLand) / ST.run) + 1) * ST.rise);
function stairCut(x, z, h) {
  const a = stairA(x, z), p = Math.abs(stairP(x, z));
  if (a < ST.a0 - 0.6 || a > ST.a1 + 0.4 || p > 1.9) return h;
  // (under the treads only, where the rib stands over the ground beside it, so the table's cells never lift the
  // ground in front of its sides; its whole width where it is cut down into the ground: by the pit-head, and where
  // it passes bench 3's edge)
  const wide = a > 33.0 || (a > 17.2 && a < 19.2);
  const k = (1 - (wide ? smoothstep(1.25, 1.7, p) : smoothstep(0.5, 0.9, p))) * smoothstep(ST.a0 - 0.6, ST.a0 - 0.1, a) * (1 - smoothstep(ST.a1 + 0.05, ST.a1 + 0.35, a));
  return lerp(h, stairLine(a) - 0.02, k);
}

// ------------------------------------------------------------------ the ways in and on
const node = (x, z, y, w) => ({ x, z, y, w });
/** Where Ahn-Meru's road comes out (plan.js 'road-east-end'): the flight down to the pit-head starts here, and the
 *  road goes on round the pit's north side. Its floor is the road's own sand (roadeast.js). */
export const J = node(ROAD_EAST.b.x, ROAD_EAST.b.z, roadEastY(1, ROAD_EAST.b.x, ROAD_EAST.b.z), ROAD_EAST.b.w);
/** The flight: rough steps cut down the road from J to the pit-head's apron ('sand-road', at the pit-head's level:
 *  the apron reaches it). `n` treads up from a (its foot) to b (J). */
export const FLIGHT = { a: node(WAY_IN[1].x, WAY_IN[1].z, REST.y, 2.0), b: J, n: 11, hw: 2.0 };
/** Off the pit-head's flank onto the first ramp's head, level (plan.js 'rest-east' is on the ramp below it). */
export const RAMP1_HEAD = (() => { const R = RAMPS[0], b = rampB(R, -1.0), { rIn, rOut } = rampR(R, b), r = (rIn + LIP.w + rOut) / 2; return node(P.x + Math.cos(b) * r, P.z + Math.sin(b) * r, R.yh, 0.9); })();
/** The way from the pit-head's middle round the end of the rib's parapet on that side to the first ramp's head. */
export const RAMP1_TURN = (() => { const [x, z] = stairXZ(ST.a1 + 0.6, -(ST.wallOut + 0.7)); return node(x, z, REST.y, 0.9); })();
/** The road on: from J round the pit's north side to WAY_ON and off the table toward WAY_ON.toward. Seen, not
 *  walked: a dune lies across it just past J, and it is drifted over in long stretches. */
const WOd = { x: WAY_ON.toward.x - WAY_ON.x, z: WAY_ON.toward.z - WAY_ON.z }; { const l = Math.hypot(WOd.x, WOd.z); WOd.x /= l; WOd.z /= l; }
const WO_END = (TABLE.x1 + 6 - WAY_ON.x) / WOd.x;
export const WAY_ON_PATH = [
  J, node(372.5, 27.5, -70.2, 2.3), node(384, 11, -72.7, 2.3), node(399, 1, -73.0, 2.3), node(417, -2.5, -73.2, 2.3),
  node(436, 5, -73.6, 2.3), node(WAY_ON.x, WAY_ON.z, -74.3, 2.3), node(WAY_ON.x + WOd.x * WO_END, WAY_ON.z + WOd.z * WO_END, lowY(WAY_ON.x + WOd.x * WO_END, WAY_ON.z + WOd.z * WO_END) + 0.2, 2.3),
];
{ let s = 0; WAY_ON_PATH[0].s = 0; for (let i = 1; i < WAY_ON_PATH.length; i++) { const p = WAY_ON_PATH[i - 1], q = WAY_ON_PATH[i]; s += Math.hypot(q.x - p.x, q.z - p.z); q.s = s; } }
/** The dune across the road on, just past J, and the drifts after it. */
export const dune = (s, x, z) => 1.25 * smoothstep(2.4, 5.0, s) * (1 - smoothstep(7.5, 12, s)) + 0.45 * smoothstep(12, 16, s) * smoothstep(0.52, 0.72, fbm2(x * 0.09 + 5, z * 0.09 - 2, 2));

const _q = { d: 0, t: 0, x: 0, z: 0 };
function segQ(x, z, a, b) {
  const ex = b.x - a.x, ez = b.z - a.z, t = clamp01(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez));
  _q.t = t; _q.x = a.x + ex * t; _q.z = a.z + ez * t; _q.d = Math.hypot(x - _q.x, z - _q.z);
  return _q;
}
/** Across a flight (FLIGHT): t along it from its foot, p across, its floor line under the treads. */
export function flightQ(F, x, z) {
  const ex = F.b.x - F.a.x, ez = F.b.z - F.a.z, L = Math.hypot(ex, ez), ux = ex / L, uz = ez / L;
  const t = ((x - F.a.x) * ux + (z - F.a.z) * uz) / L, p = (x - F.a.x) * uz - (z - F.a.z) * ux;
  return { t, p, L, ux, uz, y: F.a.y + (F.b.y - F.a.y) * clamp01(t) };
}

// ------------------------------------------------------------------ the ground round the pit
/** Two trial cuts on the rim, dug and left: a hollow with a worked face at its far end. */
export const TRIAL = [
  { x: 396, z: 84.5, hx: 4.6, hz: 2.6, yaw: 0.35, d: 1.7 },
  { x: 457.5, z: 50, hx: 3.8, hz: 2.4, yaw: 1.45, d: 1.5 },
];
/** The fallen trackway: a line of the Makers' piers from the rim down across the benches on the south side,
 *  bearing TRACK.b. Its deck lies broken across the benches. */
export const TRACK = { b: 0.97 };

/** Spoil heaps on the rim: what the benches were cut out of, tipped in lifts. [x, z, r, sx, yaw, h] */
export const HEAPS = (() => {
  const out = [], rng = makeRng(5101);
  const clear = (x, z, r) => {
    if (Math.hypot(x - REST.x, z - REST.z) < 13 + r || Math.hypot(x - J.x, z - J.z) < 10 + r) return false;
    for (let i = 0; i < WAY_ON_PATH.length - 1; i++) if (segQ(x, z, WAY_ON_PATH[i], WAY_ON_PATH[i + 1]).d < 5 + r) return false;
    if (x - r < TABLE.x0 + 6 || x + r > TABLE.x1 - 6 || z - r < TABLE.z0 + 6 || z + r > TABLE.z1 - 6) return false;
    if (Math.abs(angd(Math.atan2(z - P.z, x - P.x), TRACK.b)) < 0.14) return false;
    for (const C of TRIAL) if (Math.hypot(x - C.x, z - C.z) < 7 + r) return false;
    return out.every(([hx, hz, hr]) => Math.hypot(x - hx, z - hz) > (hr + r) * 0.8);
  };
  for (let k = 0; k < 400 && out.length < 15; k++) {
    const b = rng.range(-Math.PI, Math.PI), d = rng.range(41.5, 51), x = P.x + Math.cos(b) * d, z = P.z + Math.sin(b) * d, r = rng.range(3.2, 6.2);
    if (!clear(x, z, r)) continue;
    out.push([x, z, r, rng.range(1.2, 1.8), b + Math.PI / 2 + rng.range(-0.5, 0.5), rng.range(1.4, 3.2)]);
  }
  return out;
})();
function heaps(x, z) {
  let h = 0;
  for (const [hx, hz, r, sx, yaw, ht] of HEAPS) {
    const dx = x - hx, dz = z - hz; if (dx * dx + dz * dz > (r * sx + 1) ** 2) continue;
    const c = Math.cos(yaw), s = Math.sin(yaw), lx = (dx * c + dz * s) / sx, lz = -dx * s + dz * c, d = Math.hypot(lx, lz) / r;
    if (d >= 1) continue;
    // tipped in lifts: a rounded mound, stepped faintly where each load was dumped on the last
    let m = ht * Math.pow(1 - smoothstep(0.08, 1, d), 1.3);
    const S = 0.45, w = m + (fbm2(x * 0.3, z * 0.3, 2) - 0.5) * 0.3, f = w / S, i = Math.floor(f);
    m += ((i + smoothstep(0.3, 0.7, f - i)) * S - w) * 0.6 * smoothstep(0.15, 0.6, m);
    h = Math.max(h, m);
  }
  return h;
}
function trial(x, z) {
  let h = 0;
  for (const C of TRIAL) {
    const dx = x - C.x, dz = z - C.z; if (dx * dx + dz * dz > (C.hx + 4) ** 2) continue;
    const c = Math.cos(C.yaw), s = Math.sin(C.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c;
    const q = Math.max(Math.abs(lx) - C.hx, Math.abs(lz) - C.hz);
    // sheer at the worked end (+x) and the sides; a slope of spoil out at the other end
    const depth = C.d * (1 - smoothstep(-0.25, 0.35, q)) * smoothstep(-C.hx - 0.3, -C.hx + 2.6, lx);
    h = Math.max(h, depth);
  }
  return h;
}

/** Where Ahn-Meru's banks end, going east, at z. */
const ME = [[-12, 360], [10, 361], [30, 362.4], [40, 363.2], [56, 363.4], [75, 362], [97, 361]];
function massEdge(z) {
  if (z <= ME[0][0]) return ME[0][1];
  for (let i = 1; i < ME.length; i++) if (z <= ME[i][0]) return lerp(ME[i - 1][1], ME[i][1], (z - ME[i - 1][0]) / (ME[i][0] - ME[i - 1][0]));
  return ME[ME.length - 1][1];
}
/** Distance in from the table's outer edges (the west edge only north of Ahn-Meru's table). */
const edgeIn = (x, z) => Math.min(TABLE.x1 - x, z - TABLE.z0, TABLE.z1 - z, z < -4 ? x - TABLE.x0 : 1e9);
/** The ground the pit was dug into: the rim at RIM.y, the low country round it, on the west the banks of
 *  Ahn-Meru's hollow coming down to it, the spoil heaps and the trial cuts. */
function land(x, z) {
  const r = Math.hypot(x - P.x, z - P.z);
  let t = lerp(RIM.y + 0.5 * (fbm2(x * 0.07 + 2, z * 0.07 - 6, 3) - 0.5), lowY(x, z) + 0.3 + 0.8 * (fbm2(x * 0.05, z * 0.05 + 3, 2) - 0.5), smoothstep(42, 60, r));
  // the west: Ahn-Meru's outer banks, as its ground has them (meru/level/ground.js massAt), coming down to the rim
  const wm = -64 - 0.042 * (x - 300) + 6.5 + 2.2 * (fbm2(x * 0.05 + 11, z * 0.05 - 3, 3) - 0.5) + 1.6 * (ridge2(x * 0.035 + 5, z * 0.035 + 2, 3) - 0.4);
  // (they stop short at the road's end: from there east the ground falls away to the rim, and the pit opens)
  const ww = (1 - smoothstep(-3, 4, x - massEdge(z) + (noise2(x * 0.08, z * 0.08) - 0.5) * 4)) * smoothstep(-4, 14, z);
  if (wm > t) t = lerp(t, wm, ww);
  // stepped in ledges where it is steep, as Ahn-Meru's banks are
  if (ww > 0.05) { const S2 = 1.1, nW = fbm2(x * 0.08 + 6, z * 0.08 + 1, 2), w = t + nW * 1.3, fq = w / S2, i = Math.floor(fq); t += ((i + smoothstep(0.22, 0.78, fq - i)) * S2 - w) * 0.7 * ww; }
  t += heaps(x, z) - trial(x, z);
  return lerp(lowY(x, z) + 0.3, t, smoothstep(0.5, 10, edgeIn(x, z)));
}

/** The ways cut into it: the road from Ahn-Meru and the flight down to the pit-head, the pit-head's apron, the
 *  road on. Returns the height there, the floor's and how far out of the ways. */
const _w = { h: 0, d: 0, y: 0, kind: '' };
function ways(x, z, h0) {
  // cuts that go down through the apron: the flight and the steps to the first ramp
  { const F = FLIGHT, q = flightQ(F, x, z);
    if (q.t > -0.02 && q.t < 1.02 && Math.abs(q.p) < F.hw) { _w.h = q.y; _w.d = Math.abs(q.p) - F.hw; _w.y = q.y; _w.kind = 'flight'; return _w; } }
  const dAp = Math.hypot(x - HEAD.x, z - HEAD.z) - HEAD.r;
  if (dAp < 0) { _w.h = REST.y; _w.d = dAp; _w.y = REST.y; _w.kind = 'rest'; return _w; }
  // the floors: soft-weighted by nearness, as Ahn-Meru's are
  let sw = 0, sy = 0, dmin = dAp, kind = 'rest';
  { const k = Math.exp(-dAp * 2.5); sw += k; sy += k * REST.y; }
  const take = (d, y, kd) => { const k = Math.exp(-d * 2.5); sw += k; sy += k * y; if (d < dmin) { dmin = d; kind = kd; } };
  { const q = segQ(x, z, ROAD_EAST.a, ROAD_EAST.b), d = q.d - ROAD_EAST.a.w; if (d < 9) take(d, roadEastY(q.t, x, z), 'road'); }
  { const F = FLIGHT, q = flightQ(F, x, z), tc = clamp01(q.t), px = F.a.x + (F.b.x - F.a.x) * tc, pz = F.a.z + (F.b.z - F.a.z) * tc, d = Math.hypot(x - px, z - pz) - F.hw;
    if (d < 9) take(d, q.y, 'flight'); }
  for (let i = 0; i < WAY_ON_PATH.length - 1; i++) {
    const a = WAY_ON_PATH[i], b = WAY_ON_PATH[i + 1], q = segQ(x, z, a, b), d = q.d - a.w;
    if (d < 9) take(d, lerp(a.y, b.y, q.t) + dune(lerp(a.s, b.s, q.t), x, z), 'wayon');
  }
  const fy = sy / sw;
  // the bank: a soft toe, then steeper than he can walk; sand in drifts against the toes
  const span = Math.abs(h0 - fy), bw = clamp(span / 1.6, 0.9, 6);
  let h = lerp(fy + (fbm2(x * 0.3 + 3, z * 0.3 - 1, 2) - 0.5) * 0.12 * smoothstep(-2.5, 0, dmin), h0, smoothstep(-0.2, bw, dmin + (noise2(x * 0.4, z * 0.4) - 0.5) * 0.6));
  if (dmin > -0.6 && dmin < 2.2 && kind !== 'rest') h += 0.55 * Math.exp(-(((dmin - 0.5) / 0.55) ** 2)) * smoothstep(0.38, 0.62, fbm2(x * 0.17 + 2, z * 0.17 - 8, 2));
  _w.h = h; _w.d = dmin; _w.y = fy; _w.kind = kind;
  return _w;
}

// ------------------------------------------------------------------ the pit
/** The spoil bank along face k's top (on level k, on the face's cap: scenery.js): a ridge of the clay cut from the
 *  face below it, open at each ramp's head; none on the pit-head. Its height at (r, b). */
export function bank(k, r, b, x, z) {
  const u = r - faceR(k, b);
  if (u < BANK.a || u > BANK.b) return 0;
  let g = 1;
  for (const R of RAMPS) if (R.face === k) g *= 1 - headGap(R, b, r);
  if (k === 0) g *= smoothstep(HEAD.r, HEAD.r + 1.8, Math.hypot(x - HEAD.x, z - HEAD.z));
  if (g <= 0) return 0;
  const sh = Math.pow(Math.sin(Math.PI * (u - BANK.a) / (BANK.b - BANK.a)), 0.8);
  return BANK.h * sh * g * (0.75 + 0.5 * fbm2(x * 0.22 + k * 7, z * 0.22, 3));
}
const talus = (Ro, r) => 0.12 * smoothstep(Ro - 0.9, Ro - CUT.foot, r);
/** Level k's ground at (r, b), with the talus at the foot of the face above it. */
function levelGround(k, r, b, x, z, hOut) {
  if (k === 0) return hOut;
  if (k === 4) {
    // (on the east the floor runs on level under the water to the face: no margin rising, no talus showing)
    const e = eastWet(b), m = smoothstep(MARGIN.a, MARGIN.b, r);
    return FLOOR.y + (MARGIN.h * (1 - e) - 0.12 * e) * m + (r > FLOOR.r + 0.2 ? 0.06 * (1 - e) * (fbm2(x * 0.9, z * 0.9, 2) - 0.5) * smoothstep(FLOOR.r + 0.2, FLOOR.r + 1, r) : 0) + talus(FACE_R[3], r) * (1 - e);
  }
  return LEVEL_Y[k] + talus(faceR(k - 1, b), r);
}
/** The pit cut into the ground hOut at (r, b): the floor, the benches, the step at each face (behind it). */
function pit(r, b, x, z, hOut) {
  let h = levelGround(4, r, b, x, z, hOut);
  for (let k = 3; k >= 0; k--) {
    const R = faceR(k, b);
    if (r > R + CUT.s0) h = lerp(h, levelGround(k, r, b, x, z, hOut), smoothstep(R + CUT.s0, R + CUT.s1, r));
  }
  return h;
}

/** The Clay Pits' own height at (x, z). */
export function pitsOwn(x, z) {
  const r = Math.hypot(x - P.x, z - P.z), b = Math.atan2(z - P.z, x - P.x);
  let h = land(x, z);
  h = ways(x, z, h).h;
  if (r < RIM.r + CUT.s1 + 0.5) h = pit(r, b, x, z, h);
  return stairCut(x, z, h);
}
/** The ground of level k just behind face k's top at bearing b (what the face's cap and bank stand on): for the
 *  benches their level, for the rim the ground there. */
export function upperAt(k, r, b) {
  if (k > 0) return LEVEL_Y[k];
  const x = P.x + Math.cos(b) * r, z = P.z + Math.sin(b) * r;
  return ways(x, z, land(x, z)).h;
}
/** What he stands on that the ground's table does not hold (sheer at its edges): a ramp or its head's way across,
 *  the line under the stair's treads; or -Infinity. */
export function walkSurface(x, z) {
  const dx = x - P.x, dz = z - P.z, r = Math.hypot(dx, dz);
  let h = -Infinity;
  if (r < RIM.r + CUT.back && r > FACE_R[3] - CUT.foot - RAMP_W - 0.1) {
    const b = Math.atan2(dz, dx);
    for (const R of RAMPS) { const y = rampWalk(R, r, b); if (y !== null && y > h) h = y; }
  }
  const a = dx * SU.x + dz * SU.z;
  if (a > ST.aLand && a < ST.a1 && Math.abs(dx * SV.x + dz * SV.z) < ST.hw) { const y = stairLine(a) - 0.01; if (y > h) h = y; }
  return h;
}

/** Which of the pit's levels (x, z) is on, by its rings: 0 the rim and out, 1..3 the benches, 4 the floor. */
export function levelAt(x, z) {
  const r = Math.hypot(x - P.x, z - P.z), b = Math.atan2(z - P.z, x - P.x);
  for (let k = 0; k < 4; k++) if (r > faceR(k, b)) return k;
  return 4;
}
/** What the ways are at (x, z): { d (out from the nearest way, < 0 on it), kind, y }. */
export function wayAt(x, z) { const w = ways(x, z, land(x, z)); return { d: w.d, kind: w.kind, y: w.y }; }

/** The pool on the floor's east half (plan.js POOL): its shore, a little ragged. */
/** On the east the water runs right up to the floor's face (where the plumb bobs sound it): 0..1 by bearing about P. */
export const eastWet = (b) => smoothstep(0.62, 0.4, Math.abs(Math.atan2(Math.sin(b), Math.cos(b))));
const POOL_DX = POOL.x - P.x, POOL_DZ = POOL.z - P.z;
export const poolShore = (b) => {
  const base = POOL.r + 0.55 * (fbm2(Math.cos(b) * 1.6 + 4, Math.sin(b) * 1.6 - 2, 3) - 0.5) * 2;
  // along this bearing from the pool's middle, where it meets the floor's face (a circle about P)
  const ux = Math.cos(b), uz = Math.sin(b), du = POOL_DX * ux + POOL_DZ * uz, Rf = FACE_R[3] + 0.4;
  const t = -du + Math.sqrt(Math.max(0, du * du - (POOL_DX * POOL_DX + POOL_DZ * POOL_DZ) + Rf * Rf));
  const w = eastWet(Math.atan2(POOL_DZ + uz * t, POOL_DX + ux * t));
  return t > base ? base + (t - base) * w : base;
};
export const inPool = (x, z) => { const d = Math.hypot(x - POOL.x, z - POOL.z); return d < POOL.r + 6 && d < poolShore(Math.atan2(z - POOL.z, x - POOL.x)); };
