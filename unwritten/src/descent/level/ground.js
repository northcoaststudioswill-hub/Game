// The ground of the Descent: the stair's numbers, the walked network at its foot (plan.js), the height of the
// level's own ground (a table, so groundAt is a few multiplies), and the bounds that keep him on the causeway
// and on the walked ways below it. No THREE here: firstStratum.js, distant.js and level.js all read it.
//
// The ground is one height field sampled once into a 0.6 m table. The walked ways are floors cut into a
// mass of eroded beds: banks rise steeply (steeper than he can walk, colliders.js slopeLimit) and step in
// ledges, so the loop reads as ways between banks and is the only way round. Away from the level the mass
// sinks to the low country (distant.js lowY), so the far mesh takes over at the table's edge.

import { STAIR, REST, LOOP, ARENA, SHORTCUT, DOOR, BOUNDS } from '../plan.js';
import { lowY } from '../../world/distant.js';
import { WAY_END } from '../../world/layout.js';
import { lerp, clamp, clamp01, smoothstep, fbm2, noise2, ridge2 } from '../../core/math.js';
import { MESH, AHN } from './extent.js';
import { CLEFT, cleftCarve, cleftNear, nearCleft } from '../../meru/level/cleft.js';

// ------------------------------------------------------------------ the stair
const S = STAIR, M = S.midTread;
export const treadX = (i) => S.x0 + i * S.run;                       // west (upper) edge of tread i
export const treadY = (i) => S.topY - (i + 0.6) * S.rise;             // its top (firstStratum.js's treads)
/** The causeway's fallen stretch and the way round it: treads M+1..M+6 are gone across the whole width; a landing
 *  at tread M's height is built out from the north flank beside treads M-2..M+1 (below the two above it, level
 *  with M where the flight above ends), a rougher flight of six goes down along that flank to tread M+7, which is
 *  widened north to take it back in. z bands run north to south (z0 < z1). */
export const MID = {
  fall0: M + 1, fall1: M + 6,
  land: { x0: treadX(M - 2), x1: treadX(M + 2), z0: S.z - S.halfWidth - 4.1, z1: S.z - S.halfWidth, y: treadY(M) },
  by: { x0: treadX(M + 2), x1: treadX(M + 7), z0: S.z - S.halfWidth - 2.35, z1: S.z - S.halfWidth, n: 6, y0: treadY(M), y1: treadY(M + 6) },
  wide: { i: M + 7, z0: S.z - S.halfWidth - 2.35 },
};
/** The ground under the stair for the collision terrain (level.js): the top of the tread (or landing, or tread of the
 *  flight round) at (x, z), reaching a little past everywhere he may stand, so a body that drops through the
 *  stepped ramps (colliders.js, which only count a surface within a step of his feet) is caught on the tread it
 *  was over, the feet find the same treads, and slopes sampled near an edge see no cliff. null off the stair. */
export function stairNet(x, z) {
  if (x < S.x0 - 0.05 || x > S.footX + 0.3) return null;
  const zc = S.z, dz = z - zc, mg = 0.45, L = MID.land, B = MID.by;
  const i = Math.min(S.N - 1, Math.max(0, Math.floor((x - S.x0) / S.run)));
  if (Math.abs(dz) <= S.halfWidth + 0.3) {             // (beside treads M-2..M the landing is lower: its edge is a wall)
    if (i < MID.fall0 || i > MID.fall1) return treadY(i);
    if (x < treadX(MID.fall0) + mg) return treadY(M);
    if (x > treadX(MID.fall1 + 1) - mg) return treadY(MID.wide.i);
    if (z > L.z1 + mg) return null;                     // the fallen stretch: nothing under him (the bounds keep him off it)
  }
  if (z < L.z0 - mg || z > L.z1 + mg) return null;
  if (x < treadX(MID.fall0) && z > zc - S.halfWidth - 0.3) return null;
  if (x >= L.x0 - mg && x < L.x1) return L.y;
  if (x >= B.x0 && x < B.x1) return L.y - (Math.min(B.n - 1, Math.floor((x - B.x0) / ((B.x1 - B.x0) / B.n))) + 1) * S.rise;
  if (x >= B.x1 && x < treadX(MID.wide.i + 1)) return treadY(MID.wide.i);
  return null;
}

/** Smooth line along the stair's noses (what the collision ramp gives), for anything that needs it. */
export const stairLine = (x) => S.topY + 0.4 * S.rise - clamp((x - S.x0) / S.run, 0, S.N) * S.rise;

// ------------------------------------------------------------------ the walked ways
const P = Object.fromEntries([...LOOP, ...SHORTCUT].map((p) => [p.id, p]));
const node = (x, z, y, w) => ({ x, z, y, w });
const N = {
  foot: node(S.footX - 1.2, S.z, REST.y, 2.0),
  rest: node(REST.x, REST.z, REST.y, 2.6),
  east: node(P['rest-east'].x, P['rest-east'].z, -54.35, P['rest-east'].w),
  wash: node(P.wash.x, P.wash.z, -55.9, P.wash.w),
  ruin: node(P['ruin-row'].x, P['ruin-row'].z, -53.3, P['ruin-row'].w),
  turn: node(P.turn.x, P.turn.z, -55.5, P.turn.w),
  gate: node(P['gate-in'].x, P['gate-in'].z, -57.0, P['gate-in'].w),
  arena: node(ARENA.x, ARENA.z, ARENA.y, 3),
  aw: node(P['arena-west'].x, P['arena-west'].z, -57.35, P['arena-west'].w),
  cut: node(P.cut.x, P.cut.z, -56.1, P.cut.w),
  door: node(DOOR.x, DOOR.z, REST.y, DOOR.width / 2 + 0.05),
  doorOut: node(DOOR.x + Math.sin(DOOR.yaw) * 3.4, DOOR.z + Math.cos(DOOR.yaw) * 3.4, REST.y - 0.12, DOOR.width / 2 + 0.05),
};
/** The slab's frame: o out of the rest area through the gap, p along the gap. */
export const DOOR_O = { x: Math.sin(DOOR.yaw), z: Math.cos(DOOR.yaw) }, DOOR_P = { x: Math.cos(DOOR.yaw), z: -Math.sin(DOOR.yaw) };
/** Segments of the walked network: [from, to, kind]. 'wash' floors dip in the middle like a dry channel. */
export const SEGS = [
  ['foot', 'rest', 'floor'], ['rest', 'east', 'road'], ['east', 'wash', 'wash'], ['wash', 'ruin', 'wash'], ['ruin', 'turn', 'floor'],
  ['turn', 'gate', 'narrow'], ['gate', 'arena', 'narrow'], ['arena', 'aw', 'cut'], ['aw', 'cut', 'cut'], ['cut', 'doorOut', 'cut'], ['doorOut', 'door', 'door'], ['door', 'rest', 'door'],
].map(([a, b, kind]) => ({ a: N[a], b: N[b], kind, id: a + '-' + b }));
export const DISCS = [{ x: REST.x, z: REST.z, r: REST.r, y: REST.y, id: 'rest' }, { x: ARENA.x, z: ARENA.z, r: ARENA.r, y: ARENA.y, id: 'arena' }];
export const NODES = N;
/** The cleft off the bend, its first stretch (meru/plan.js WAY_IN 'turn' to 'cleft'): walked, kept apart from
 *  SEGS (its floor and walls are meru/level/cleft.js's; only the bounds here know it). Ahn-Meru's own bounds take
 *  it on from 'cleft'. */
export const CLEFT_SEGS = [[0, 1], [1, 2]].map(([i, j]) => ({ a: CLEFT[i], b: CLEFT[j], kind: 'cleft', id: CLEFT[i].id + '-' + CLEFT[j].id }));
CLEFT_SEGS[0].a = { ...CLEFT[0], w: 2.6 };

const _q = { d: 0, t: 0, x: 0, z: 0 };
function segQ(x, z, a, b) {
  const ex = b.x - a.x, ez = b.z - a.z, t = clamp01(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez));
  _q.t = t; _q.x = a.x + ex * t; _q.z = a.z + ez * t; _q.d = Math.hypot(x - _q.x, z - _q.z);
  return _q;
}

/** How far outside the walked ways (negative inside), and the floor height there: { d, y, kind, flat }. */
const _f = { d: 0, y: 0, kind: '', flat: false, c: 0 };
export function floorAt(x, z) {
  let dmin = 1e9, sw = 0, sy = 0, kind = 'floor', c = 0;
  for (const D of DISCS) {
    const d = Math.hypot(x - D.x, z - D.z) - D.r;
    if (d < 0) { _f.d = d; _f.y = D.y; _f.kind = D.id; _f.flat = true; _f.c = 1; return _f; }
    const k = Math.exp(-d * 2.5); sw += k; sy += k * D.y;
    if (d < dmin) { dmin = d; kind = D.id; }
  }
  for (const s of SEGS) {
    const q = segQ(x, z, s.a, s.b), w = lerp(s.a.w, s.b.w, q.t), d = q.d - w;
    let y = lerp(s.a.y, s.b.y, q.t);
    if (s.kind === 'wash') y -= 0.45 * Math.max(0, 1 - (q.d / w) ** 2);
    const k = Math.exp(-d * 2.5); sw += k; sy += k * y;
    if (d < dmin) { dmin = d; kind = s.kind; c = 1 - clamp01(q.d / w); }
  }
  _f.d = dmin; _f.y = sw > 0 ? sy / sw : -55; _f.kind = kind; _f.flat = false; _f.c = c;
  return _f;
}

// ------------------------------------------------------------------ the mass between the ways
const outside = (x, z) => Math.hypot(Math.max(0, BOUNDS.x0 - 2 - x, x - (BOUNDS.x1 - 4)), Math.max(0, BOUNDS.z0 + 2 - z, z - (BOUNDS.z1 - 3)));
/** 0..1: how much the eroded mass stands here (1 inside the level, falling away outside it and toward Ahn-Meru). */
export function massWeight(x, z) {
  const a = Math.hypot(x - AHN.x, z - AHN.z);
  return (1 - smoothstep(0, 10, outside(x, z) + 7 * (fbm2(x * 0.07 + 11, z * 0.07 + 3, 2) - 0.5) * smoothstep(0, 3, outside(x, z)))) * smoothstep(AHN.cut + 1, AHN.cut + 6, a);
}
/** Top of the mass: banks of beds, higher by the narrows and round the fight, a ridge toward Ahn-Meru. */
function massTop(x, z) {
  let t = -48.6 + 4.2 * (fbm2(x * 0.05 + 5, z * 0.05 - 2, 3) - 0.5) + 2.2 * (ridge2(x * 0.03 + 1, z * 0.03 + 4, 3) - 0.4);
  t += 3.2 * Math.exp(-((x - 247) ** 2 + (z + 4) ** 2) / 120);                // the narrows: tall either side
  t += 2.0 * Math.exp(-(((Math.hypot(x - ARENA.x, z - ARENA.z) - ARENA.r - 6) / 5) ** 2));   // a ring of tall banks round the fight
  t += 2.8 * Math.exp(-(((Math.hypot(x - AHN.x, z - AHN.z) - AHN.cut - 10) / 4.5) ** 2));   // the ridge that hides most of Ahn-Meru
  t -= 2.5 * Math.exp(-((x - 225) ** 2 + (z - 3) ** 2) / 90);                // the middle of the loop: lower, so the far side is seen across it
  return t;
}

/** The analytic height (used once, to fill the table). */
export function groundField(x, z) {
  const f = floorAt(x, z), fd = f.d;
  // (off the mass it goes down in under the far low country, along an uneven line, so that from the stair above no
  // square of it shows lying on the land; not toward Ahn-Meru, whose own ground meets it there)
  const lo = lowY(x, z) + 0.3 - 1.5 * smoothstep(AHN.cut + 5, AHN.cut + 12, Math.hypot(x - AHN.x, z - AHN.z));
  if (f.flat) return f.y;
  let floor = f.y;
  if (f.d < 2) floor += (fbm2(x * 0.3 + 3, z * 0.3 - 1, 2) - 0.5) * (f.kind === 'road' ? 0.05 : 0.22) * smoothstep(-2.5, 0, f.d);
  const W = massWeight(x, z);
  const mass = lerp(lo, massTop(x, z), W);
  const span = Math.abs(mass - floor), bw = clamp(span / 1.7, 1.0, 7);
  // the bank: a soft toe, then steeper than he can walk, and broken into ledges by the beds
  const b = smoothstep(-0.2, bw, f.d + (noise2(x * 0.4, z * 0.4) - 0.5) * 0.9);
  let h = lerp(floor, mass, b);
  if (mass > floor) {
    const S2 = 1.15, nW = fbm2(x * 0.08 + 2, z * 0.08 + 9, 2), w = h + nW * 1.3, fq = w / S2, i = Math.floor(fq);
    h += ((i + smoothstep(0.22, 0.78, fq - i)) * S2 - w) * 0.85 * smoothstep(0.04, 0.3, b) * smoothstep(1, 0.85, b);
  }
  // sand drifted against the toes of the banks, in patches (never more than a step's height on a walked floor)
  if (mass > floor && f.d > -1.4 && f.d < 1.2) h += 0.32 * Math.exp(-(((f.d - 0.05) / 0.6) ** 2)) * smoothstep(0.42, 0.68, fbm2(x * 0.17 + 7, z * 0.17 - 3, 2));
  // the slab's gap: a short passage through a steep shoulder of the bank either side, so the slab stands in the
  // rest area's north wall and not out in the open
  {
    const ex = x - DOOR.x, ez = z - DOOR.z, du = Math.abs(ex * DOOR_P.x + ez * DOOR_P.z), dv = ex * DOOR_O.x + ez * DOOR_O.z, hw = DOOR.width / 2;
    if (dv > -2 && dv < 5 && du < 7.5) {
      const k = smoothstep(hw + 0.25, hw + 0.95, du) * smoothstep(5, 3.4, dv) * smoothstep(7.5, 5.5, du);
      if (k > 0) h = Math.max(h, lerp(h, REST.y + 4.0 + 0.8 * fbm2(x * 0.5, z * 0.5, 2), k));
    }
  }
  // beside the lower stair: the ground lies below the treads, banked up against the causeway's flanks
  if (x < S.footX - 0.4) {
    const dz = Math.abs(z - S.z), under = stairLine(x) - 0.9;
    h = lerp(Math.min(h, under), h, Math.max(smoothstep(2.4, 3.4, dz), smoothstep(S.footX - 1.4, S.footX - 0.4, x)));
  }
  // the cleft off the bend, through the ridge toward Ahn-Meru (meru/level/cleft.js: Ahn-Meru's ground cuts the
  // rest of it with the same function); its walls stand clear of the floors here, off the cleft's own floor
  if (nearCleft(x, z)) {
    const q = cleftNear(x, z), keep = Math.max(smoothstep(0.5, 1.6, fd), 1 - smoothstep(q.w, q.w + 0.4, q.d));
    h = lerp(h, cleftCarve(x, z, h), keep);
  }
  return h;
}

// ------------------------------------------------------------------ the table, and groundAt
export const TABLE_STEP = 0.6;
let _T = null;
/** Fills the height table (once). Returns { x0, z0, st, nx, nz, h } with nx x nz samples. */
export function groundTable() {
  if (_T) return _T;
  const st = TABLE_STEP, nx = Math.round((MESH.x1 - MESH.x0) / st) + 1, nz = Math.round((MESH.z1 - MESH.z0) / st) + 1;
  const h = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h[j * nx + i] = groundField(MESH.x0 + i * st, MESH.z0 + j * st);
  _T = { x0: MESH.x0, z0: MESH.z0, st, nx, nz, h };
  return _T;
}
export const DEEP = -64;
/** The level's ground at (x, z): exactly the mesh's triangles (the same diagonals as level.js draws).
 *  Outside the table it is the deep floor below the stair (nothing walks there). */
export function groundAt(x, z) {
  const T = _T || groundTable();
  const fx = (x - T.x0) / T.st, fz = (z - T.z0) / T.st;
  if (fx < 0 || fz < 0 || fx >= T.nx - 1 || fz >= T.nz - 1) return DEEP;
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, o = j * T.nx + i, H = T.h;
  const a = H[o], b = H[o + 1], c = H[o + T.nx], d = H[o + T.nx + 1];
  // cell corners a (i,j) b (i+1,j) c (i,j+1) d (i+1,j+1); odd cells split a-d... matching level.js
  if ((i + j) & 1) { return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); }
  return u > v ? a + (b - a) * u + (d - b) * v : a + (c - a) * v + (d - c) * u;
}

// ------------------------------------------------------------------ the bounds
// The walkable union: rectangles down the stair and round its fallen stretch, then the walked ways below
// (capsules and discs a little wider than their floors, so the banks stop him first). clampLevel pulls a point
// outside it to the nearest point inside.
const R0 = 0.33;
const rects = () => {
  const hw = S.halfWidth + 0.15 - R0, zc = S.z, L = MID.land, B = MID.by;
  return [
    [S.x0 - 0.3, treadX(M + 1), zc - hw, zc + hw],
    [L.x0, treadX(M + 1), L.z0 + R0, zc + hw],                         // tread M and the landing beside it
    [L.x0, L.x1, L.z0 + R0, L.z1 - 0.02],                              // the landing over the fallen tread
    [B.x0 - 0.05, B.x1, B.z0 + R0, B.z1 - 0.02],
    [treadX(M + 7), treadX(M + 8), MID.wide.z0 + R0, zc + hw],
    [treadX(M + 7), S.footX + 0.7, zc - hw, zc + hw],
  ];
};
let _R = null;
const _c = { x: 0, z: 0 };
function nearestIn(x, z) {
  if (!_R) _R = rects();
  let bx = x, bz = z, bd = 1e9;
  const take = (px, pz) => { const d = (px - x) ** 2 + (pz - z) ** 2; if (d < bd) { bd = d; bx = px; bz = pz; } return d === 0; };
  if (x <= WAY_END) { _c.x = x; _c.z = z; return _c; }
  take(WAY_END - 0.02, z);                                            // back onto the lip (the Way's own bounds)
  for (const r of _R) if (take(clamp(x, r[0], r[1]), clamp(z, r[2], r[3]))) { _c.x = x; _c.z = z; return _c; }
  if (x > S.footX - 2) {
    for (const D of DISCS) {
      const R = D.r + (D.id === 'rest' ? 0.4 : -0.2) - R0, dx = x - D.x, dz = z - D.z, d = Math.hypot(dx, dz) || 1e-6;
      if (take(d <= R ? x : D.x + dx / d * R, d <= R ? z : D.z + dz / d * R)) { _c.x = x; _c.z = z; return _c; }
    }
    for (const s of SEGS) {
      const q = segQ(x, z, s.a, s.b), R = lerp(s.a.w, s.b.w, q.t) + 0.45 - R0, qx = q.x, qz = q.z, d = q.d || 1e-6;
      if (take(d <= R ? x : qx + (x - qx) / d * R, d <= R ? z : qz + (z - qz) / d * R)) { _c.x = x; _c.z = z; return _c; }
    }
    // (the cleft: its walls are sheer, so the bounds keep to its floor)
    for (const s of CLEFT_SEGS) {
      const q = segQ(x, z, s.a, s.b), R = lerp(s.a.w, s.b.w, q.t) + 0.02 - R0, qx = q.x, qz = q.z, d = q.d || 1e-6;
      if (take(d <= R ? x : qx + (x - qx) / d * R, d <= R ? z : qz + (z - qz) / d * R)) { _c.x = x; _c.z = z; return _c; }
    }
  }
  _c.x = bx; _c.z = bz; return _c;
}
/** The east bounds (layout.js setEastBounds): past the lip he keeps to the causeway and the ways at its foot. */
export function clampLevel(pos) {
  const c = nearestIn(pos.x, pos.z);
  pos.x = c.x; pos.z = c.z;
}
/** True if (x, z) is somewhere he may stand down here (for tests and for other parts' placement). */
export function inLevel(x, z) { const c = nearestIn(x, z); return Math.abs(c.x - x) + Math.abs(c.z - z) < 1e-6; }
