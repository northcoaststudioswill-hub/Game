// The ground of the Clay Pits (pits/plan.js): the height table (as Ahn-Meru's, so groundAt is a few multiplies),
// the walked network and the bounds that keep him on it. No THREE here: level.js, scenery.js and the tests read it.
//
// The height is field.js's, put into a table on Ahn-Meru's grid. Where the two tables overlap (x 358 to 362.2) this
// one holds Ahn-Meru's own heights (meru/level/ground.js groundField, which eases into this level's there), so the
// two meshes share their samples and the collision has no seam.
//
// The bounds are the walked ways as one shape: the flight down from the road, the pit-head, the steps off it, the
// ramps, the benches (each a ring with its spoil bank on the open side, less the ramps standing on it and the stair's
// rib), the floor, the stair. Its signed distance is put into a fine grid once (BG), and a point outside is moved
// back down its slope to the edge: smooth to slide along, and the same everywhere he can stand.

import { P, RIM, BENCHES, FLOOR, POOL, REST, LOOP, STAIR, BOUNDS } from '../plan.js';
import { lerp, clamp, clamp01, smoothstep } from '../../core/math.js';
import { groundField as meruField } from '../../meru/level/ground.js';
import { TABLE, MERU_I } from './extent.js';
import {
  pitsOwn, walkSurface, angd, FACE_R, LEVEL_Y, CUT, BANK, rimR, faceR, RAMPS, rampS, rampB, rampY, rampR, LIP, RAMP_W, ST, stairA, stairP, stairXZ,
  J, FLIGHT, RAMP1_HEAD, RAMP1_TURN, HEAD, flightQ, levelAt, wayAt, inPool,
} from './field.js';

export { levelAt, inPool };

// ------------------------------------------------------------------ the table, and groundAt
/** The analytic height (used once, to fill the table): Ahn-Meru's where the tables overlap, this level's east of it. */
export function groundField(x, z) {
  return x <= TABLE.x0 + MERU_I * TABLE.st + 1e-6 ? meruField(x, z) : pitsOwn(x, z);
}
let _T = null;
/** Fills the height table (once). Returns { x0, z0, st, nx, nz, h }. */
export function groundTable() {
  if (_T) return _T;
  const { x0, z0, st, nx, nz } = TABLE, h = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h[j * nx + i] = groundField(x0 + i * st, z0 + j * st);
  _T = { x0, z0, st, nx, nz, h };
  return _T;
}
export const DEEP = -100;
/** The Clay Pits' ground at (x, z): exactly the mesh's triangles (the same diagonals as Ahn-Meru's, whose grid this
 *  one shares: it starts 174 columns and 14 rows from Ahn-Meru's, the same parity). Outside the table, deep. */
export function groundAt(x, z) {
  const T = _T || groundTable();
  const fx = (x - T.x0) / T.st, fz = (z - T.z0) / T.st;
  if (fx < 0 || fz < 0 || fx >= T.nx - 1 || fz >= T.nz - 1) return DEEP;
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, o = j * T.nx + i, H = T.h;
  const a = H[o], b = H[o + 1], c = H[o + T.nx], d = H[o + T.nx + 1];
  if ((i + j) & 1) return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  return u > v ? a + (b - a) * u + (d - b) * v : a + (c - a) * v + (d - c) * u;
}
/** True where this level's table answers for the collision ground (plan.js ownsGround, on the table). */
export const groundHere = (x, z) => x >= TABLE.x0 && x <= TABLE.x1 && z >= TABLE.z0 && z <= TABLE.z1;
/** Where he stands: the ground, or what stands on it sheer-sided and is not in the table (the ramps, the way across
 *  each ramp's head, the line under the stair's treads: field.js walkSurface), where that is higher. */
export function walkAt(x, z) { const g = groundAt(x, z), s = walkSurface(x, z); return s > g ? s : g; }

// ------------------------------------------------------------------ the walked network (for the tests and the life part)
const ring = (b, r) => ({ x: P.x + Math.cos(b) * r, z: P.z + Math.sin(b) * r });
const onRamp = (R, s, dr = 0) => { const b = rampB(R, s), q = rampR(R, b), r = (q.rIn + LIP.w + q.rOut) / 2 + dr; return { ...ring(b, r), y: rampY(R, s) }; };
/** Mid-walk radius of bench k (1..3), between its bank and the face above. */
export const benchMid = (k) => (FACE_R[k] + BANK.b + FACE_R[k - 1] - CUT.foot) / 2;
/** Where the walk goes down a ramp: its head connection (from the level above), its landing, along it, its foot. */
function rampWalk(R) {
  const out = [];
  if (R.face > 0) out.push({ ...ring(rampB(R, -R.land / 2), R.R + BANK.b + 0.6), id: R.id + '-from' });
  out.push({ ...onRamp(R, -R.land / 2), id: R.id + '-head' });
  for (const t of [0.33, 0.66]) out.push({ ...onRamp(R, R.L * t), id: R.id + '-' + Math.round(t * 100) });
  out.push({ ...onRamp(R, R.L - 0.4), id: R.id + '-foot' });
  return out;
}
const R1 = RAMPS[0], R2 = RAMPS[1], R3 = RAMPS[2], R4 = RAMPS[3];
/** The walk in, from Ahn-Meru's road's end to the pit-head: J, down the flight, the pit-head's middle. */
export const WALK_IN = [{ x: J.x, z: J.z, id: 'road-east-end' }, { x: FLIGHT.a.x, z: FLIGHT.a.z, id: 'sand-road' }, { x: REST.x, z: REST.z, id: 'rest' }];
/** The loop, as walked: off the pit-head's flank onto the first ramp, the spiral down every ramp round every bench,
 *  the floor. */
export const WALK_LOOP = [
  { x: REST.x, z: REST.z, id: 'rest' }, { x: RAMP1_TURN.x, z: RAMP1_TURN.z, id: 'ramp1-turn' }, { x: RAMP1_HEAD.x, z: RAMP1_HEAD.z, id: 'ramp1-head' },
  ...rampWalk(R1).slice(2),
  { ...ring(R1.bf - 0.06, benchMid(1)), id: 'bench1-w' }, { ...ring(1.30, benchMid(1)), id: 'bench1-n' }, { ...ring(0.62, benchMid(1)), id: 'bench1-e' },
  ...rampWalk(R2),
  { ...ring(R2.bf - 0.08, benchMid(2)), id: 'bench2-e' }, { ...ring(-1.10, benchMid(2)), id: 'bench2-m' }, { ...ring(-1.60, benchMid(2)), id: 'bench2-s' },
  ...rampWalk(R3),
  { ...ring(R3.bf - 0.06, benchMid(3)), id: 'bench3-w' }, { ...ring(-2.3, FACE_R[3] + BANK.b + 0.75), id: 'bench3-pass' }, { ...ring(-1.95, FACE_R[3] + BANK.b + 0.75), id: 'bench3-s' },
  ...rampWalk(R4),
  { ...ring(R4.bf + 0.12, 14.4), id: 'floor-edge' }, { x: P.x, z: P.z, id: 'floor' },
];
/** The stair home, as walked: the floor in front of the board, the landing, up the treads, the pit-head. */
const sp = (a) => { const [x, z] = stairXZ(a, 0); return { x, z }; };
export const WALK_STAIR = [{ ...sp(10.6), id: 'stair-floor' }, { ...sp(12.7), id: 'stair-landing' }, { ...sp(14.2), id: 'stair-1' }, { ...sp(24), id: 'stair-mid' }, { ...sp(34.6), id: 'stair-head' }, { x: REST.x, z: REST.z, id: 'rest' }];

// ------------------------------------------------------------------ the bounds
const R0 = 0.33, M = R0 + 0.02;    // his radius, and a hair more
const BG = { x0: BOUNDS.x0 - 1, z0: BOUNDS.z0 - 1, st: 0.25 };
BG.nx = Math.ceil((BOUNDS.x1 + 1 - BG.x0) / BG.st) + 1; BG.nz = Math.ceil((BOUNDS.z1 + 1 - BG.z0) / BG.st) + 1;
const OUT = 60;   // what the grid holds where everything is far (and off the grid)

const capsule = (x, z, a, b, r) => {
  const ex = b.x - a.x, ez = b.z - a.z, t = clamp01(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez));
  return Math.hypot(x - a.x - ex * t, z - a.z - ez * t) - r;
};
/** A box along a flight (FLIGHT): t past its ends by `over` (m), half width hw. */
const flightBox = (F, x, z, hw, over0, over1) => { const q = flightQ(F, x, z); return Math.max(Math.abs(q.p) - hw, -q.t * q.L - over0, (q.t - 1) * q.L - over1); };
/** A stretch of ring: radius r0..r1, along ramp R's arc s0..s1 (arc metres at the ramp's middle radius). */
const rampBox = (R, r, b, r0, r1, s0, s1) => { const s = rampS(R, b); return Math.max(r0 - r, r - r1, s0 - s, s - s1); };
/** The same, its radii out from the ramp's own open side and face foot at b. */
const rampBoxR = (R, r, b, dIn, dOut, s0, s1) => { const q = rampR(R, b); return rampBox(R, r, b, q.rIn + dIn, q.rOut + dOut, s0, s1); };
/** The stair's rib, to be left out of the benches and the floor (its walls, a little more). */
const rib = (x, z, a0) => Math.max(Math.abs(stairP(x, z)) - ST.wallOut - M, a0 - stairA(x, z), stairA(x, z) - ST.a1 - 0.6);

/** Signed distance out of the walked ways (negative inside), analytic: what the grid is filled from. */
export function boundsField(x, z) {
  const r = Math.hypot(x - P.x, z - P.z), b = Math.atan2(z - P.z, x - P.x);
  let d = OUT;
  const U = (v) => { if (v < d) d = v; };
  // the junction at the road's end, the flight down, the pit-head, the steps off it
  U(Math.hypot(x - J.x, z - J.z) - (J.w - R0));
  U(flightBox(FLIGHT, x, z, FLIGHT.hw - M, 0.2, 0.4));
  U(Math.hypot(x - REST.x, z - REST.z) - (REST.r + 0.2 - R0));
  U(capsule(x, z, REST, RAMP1_HEAD, 0.9 - R0)); U(capsule(x, z, RAMP1_TURN, RAMP1_HEAD, 0.9 - R0));
  if (r > 40) { U(r - (FACE_R[0] - CUT.foot - M)); return d; }   // (out past the rim: toward the pit, at least)
  // the ramps: the walk on each (from its lip to the face's foot), and its head's way across from the level above
  for (const R of RAMPS) {
    U(rampBoxR(R, r, b, LIP.w + M, -M, -R.land + M, R.L + 1.2));
    if (R.face > 0) U(rampBox(R, r, b, R.rOut - M - 0.2, R.R + BANK.b + M + 0.4, -R.land + M, -0.25));
  }
  // the benches: rings between the bank and the face above, less the ramps standing on them and the stair's rib
  for (let k = 1; k <= 3; k++) {
    let e = Math.max(FACE_R[k] + BANK.b + M - r, r - (faceR(k - 1, b) - CUT.foot - M));
    if (e > 1.5) continue;
    for (const R of RAMPS) if (R.face === k - 1) e = Math.max(e, -rampBoxR(R, r, b, -M, CUT.foot + 1, -R.land - 0.5 - M, R.L - 1.2));
    e = Math.max(e, -rib(x, z, ST.aLand - 0.2));
    U(e);
  }
  // the floor and the wet clay round it, less the last ramp and the rib (the landing at its foot is the floor's)
  {
    let e = r - (FACE_R[3] - CUT.foot - M);
    e = Math.max(e, -rampBox(R4, r, b, R4.rIn - M, R4.R + 1, -R4.land - 0.5 - M, R4.L - 1.2));
    e = Math.max(e, -rib(x, z, ST.doorA - 0.25));
    U(e);
  }
  // the stair, foot to head
  U(Math.max(Math.abs(stairP(x, z)) - (ST.hw - M), ST.a0 - 0.5 - stairA(x, z), stairA(x, z) - ST.a1 - 0.5));
  return d;
}

let _B = null;
/** Fills the bounds grid (once). */
export function boundsGrid() {
  if (_B) return _B;
  const g = new Float32Array(BG.nx * BG.nz);
  for (let j = 0; j < BG.nz; j++) for (let i = 0; i < BG.nx; i++) g[j * BG.nx + i] = boundsField(BG.x0 + i * BG.st, BG.z0 + j * BG.st);
  _B = g;
  return g;
}
/** The bounds' signed distance at (x, z), from the grid (bilinear); OUT outside it. */
export function boundsAt(x, z) {
  const g = _B || boundsGrid();
  const fx = (x - BG.x0) / BG.st, fz = (z - BG.z0) / BG.st;
  if (fx < 0 || fz < 0 || fx >= BG.nx - 1 || fz >= BG.nz - 1) return OUT;
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, o = j * BG.nx + i;
  return (g[o] * (1 - u) + g[o + 1] * u) * (1 - v) + (g[o + BG.nx] * (1 - u) + g[o + BG.nx + 1] * u) * v;
}
/** True anywhere he may stand in the Clay Pits: the flight down from the road's end on, the pit-head, the ramps,
 *  the benches, the floor, the stair. */
export const inPits = (x, z) => x > BG.x0 && x < BG.x0 + (BG.nx - 1) * BG.st && z > BG.z0 && z < BG.z0 + (BG.nz - 1) * BG.st && boundsAt(x, z) <= 0;

const _c = { x: 0, z: 0 };
/** The nearest point inside the bounds to (x, z) (itself when inside). */
export function nearestIn(x, z) {
  _c.x = x; _c.z = z;
  let d = boundsAt(x, z);
  if (d <= 0) return _c;
  const e = BG.st * 0.5;
  for (let it = 0; it < 6 && d > 0; it++) {
    const gx = boundsAt(_c.x + e, _c.z) - boundsAt(_c.x - e, _c.z), gz = boundsAt(_c.x, _c.z + e) - boundsAt(_c.x, _c.z - e), gl = Math.hypot(gx, gz);
    if (gl < 1e-6) break;
    _c.x -= gx / gl * (d + 0.004); _c.z -= gz / gl * (d + 0.004);
    d = boundsAt(_c.x, _c.z);
  }
  if (d > 0) {
    // (a saddle the slope cannot settle: the nearest cell inside, looked for ring by ring)
    const g = _B, ci = Math.round((x - BG.x0) / BG.st), cj = Math.round((z - BG.z0) / BG.st);
    for (let k = 1; k < 40; k++) {
      let best = 1e9, bi = 0, bj = 0;
      for (let j = cj - k; j <= cj + k; j++) for (let i = ci - k; i <= ci + k; i++) {
        if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== k || i < 0 || j < 0 || i >= BG.nx || j >= BG.nz) continue;
        const v = g[j * BG.nx + i]; if (v < -0.02) { const dd = (i - ci) ** 2 + (j - cj) ** 2; if (dd < best) { best = dd; bi = i; bj = j; } }
      }
      if (best < 1e9) { _c.x = BG.x0 + bi * BG.st; _c.z = BG.z0 + bj * BG.st; break; }
    }
  }
  return _c;
}
/** The Clay Pits' bounds alone: a point outside them is moved to the nearest point inside. */
export function clampPits(pos) { const c = nearestIn(pos.x, pos.z); pos.x = c.x; pos.z = c.z; }
/** The east bounds as one (layout.js setEastBounds): the bounds before this level's (`prev`: the Descent's and
 *  Ahn-Meru's) and the Clay Pits' together. A point inside either stays; one outside both goes to the nearer. */
export function unionBounds(prev) {
  return (pos, r) => {
    const x = pos.x, z = pos.z;
    if (x > BG.x0 && z > BG.z0 && z < BG.z0 + (BG.nz - 1) * BG.st) {
      if (boundsAt(x, z) <= 0) return;
      const c = nearestIn(x, z), mx = c.x, mz = c.z;
      prev(pos, r);
      if (pos.x === x && pos.z === z) return;
      if ((mx - x) ** 2 + (mz - z) ** 2 < (pos.x - x) ** 2 + (pos.z - z) ** 2) { pos.x = mx; pos.z = mz; }
      return;
    }
    prev(pos, r);
  };
}

/** How far outside the walked ways (negative inside), the ground there, and what it is: { d, y, kind, level }.
 *  kind: 'road' (the flight down from the road's end), 'rest', 'ramp1'..'ramp4', 'bench1'..'bench3',
 *  'floor' (and 'pool' in the water), 'stair', or 'rim' (the ground round the pit, never walked). */
const _f = { d: 0, y: 0, kind: '', level: 0 };
export function floorAt(x, z) {
  _f.d = boundsAt(x, z); _f.y = walkAt(x, z); _f.level = levelAt(x, z);
  const a = stairA(x, z), p = Math.abs(stairP(x, z)), r = Math.hypot(x - P.x, z - P.z), b = Math.atan2(z - P.z, x - P.x);
  let kind = '';
  if (p < ST.wallOut && a > ST.doorA && a < ST.a1 + 0.3) kind = 'stair';
  else if (Math.hypot(x - REST.x, z - REST.z) < REST.r + 0.2) kind = 'rest';
  else {
    // (its landing reaches out over the face's cap and through the bank's gap to the level above)
    for (const R of RAMPS) { const s = rampS(R, b), q = rampR(R, b), out = s < 0.3 ? R.R + CUT.back : q.rOut + 0.2; if (r > q.rIn && r < out && s > -R.land - 0.5 && s < R.L - 0.4) { kind = R.id; break; } }
    if (!kind) {
      const w = wayAt(x, z);
      if (w.d < 0.5 && w.kind === 'flight') kind = 'road';
      else if (_f.level === 4) kind = inPool(x, z) ? 'pool' : 'floor';
      else if (_f.level > 0) kind = 'bench' + _f.level;
      else kind = 'rim';
    }
  }
  _f.kind = kind;
  return _f;
}
