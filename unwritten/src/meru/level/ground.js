// The ground of Ahn-Meru (meru/plan.js): the walked network, the height of the level's own ground (a table, as the
// Descent's, so groundAt is a few multiplies), the fallen spire top's walked surface, and the bounds that keep him
// on the walked ways. No THREE here: level.js, scenery.js and the tests read it.
//
// The hollow is a mass of eroded beds round a ring of chamber-domes. The walked ways are floors cut into it, the
// banks between them steeper than he can climb and stepped in ledges, as in the Descent: the way in from the cleft,
// the rest in Brann's dome, the loop out and round outside the ring, the spire floor inside it. The domes stand on
// pads at the hollow's own floor, so the whole of each one shows; the gaps between them are banked up with beds
// and fallen shell, so the spire floor is closed in. Toward the edge of the table the mass sinks to the low country
// (distant.js lowY), so the far mesh takes over there.
//
// Where Ahn-Meru's ground meets the Descent's (plan.js ownsGround: west of x 272 and more than AHN_CUT from the
// spire), the table holds the Descent's own height (descent/level/ground.js groundField) and eases into Ahn-Meru's
// over the next few metres, so the two meshes share their edge sample for sample and the collision has no seam.

import { A, RING, domeAt, FALLEN, WAY_IN, REST, LOOP, TOP_WALK, ARENA, SHORTCUT, DOOR, WAY_ON, AHN_CUT, ownsGround } from '../plan.js';
import { lowY } from '../../world/distant.js';
import { groundField as descentField } from '../../descent/level/ground.js';
import { lerp, clamp, clamp01, smoothstep, fbm2, noise2, ridge2 } from '../../core/math.js';
import { TABLE, DTABLE } from './extent.js';
import { cleftCarve, nearCleft } from './cleft.js';
import { ROAD_EAST, roadSand, roadEastY } from './roadeast.js';
import { pitsOwn, SEAM as PITS_SEAM } from '../../pits/level/field.js';

// ------------------------------------------------------------------ the walked ways
const P = Object.fromEntries([...WAY_IN, ...LOOP, ...SHORTCUT, ...TOP_WALK].map((p) => [p.id, p]));
const node = (x, z, y, w) => ({ x, z, y, w });
const at = (p, w = p.w) => node(p.x, p.z, p.y, w);
const ring = (a, r, y, w) => node(A.x + Math.cos(a) * r, A.z + Math.sin(a) * r, y, w);
/** The door's frame: O out of the rest area toward the spire floor, Pp along the doorway. */
export const DOOR_O = { x: Math.sin(DOOR.yaw), z: Math.cos(DOOR.yaw) }, DOOR_P = { x: Math.cos(DOOR.yaw), z: -Math.sin(DOOR.yaw) };
export const DOOR_HW = DOOR.width / 2;
const N = {
  cleft: at(P.cleft), foot: at(P['cleft-foot']), roadEnd: at(P['road-end']), restWest: at(P['rest-west']),
  rest: node(REST.x, REST.z, REST.y, 2.6),
  restN: at(P['rest-north']), outerNW: at(P['outer-nw']),
  // (the loop keeps outside the ring: round the outer side of domes 3 and 2, then in to the caved one)
  arcA: ring(2.2, 43.4, -64.0, 3.4), outerN: at(P['outer-n']), arcB: ring(1.42, 44.5, -64.85, 3.4),
  caved: at(P.caved), tipFoot: at(P['tip-foot']),
  tip: node(P.tip.x, P.tip.z, P.tip.y, 1.0),
  // (arena-west lies on the spire floor itself: the cut up to the door starts at the floor's edge)
  aw: at(P['arena-west'], P['arena-west'].w), awEdge: null,
  doorOut: node(DOOR.x + DOOR_O.x * 1.2, DOOR.z + DOOR_O.z * 1.2, REST.y - 0.08, 1.05),
  door: node(DOOR.x, DOOR.z, REST.y, 1.05),
  doorIn: node(DOOR.x - DOOR_O.x * 1.0, DOOR.z - DOOR_O.z * 1.0, REST.y, 1.05),
};
N.aw.y = ARENA.y;
{ const ex = N.doorOut.x - N.aw.x, ez = N.doorOut.z - N.aw.z, L = Math.hypot(ex, ez), dx = N.aw.x - ARENA.x, dz = N.aw.z - ARENA.z;
  // where the line from arena-west to the door leaves the spire floor's ring
  const b = (dx * ex + dz * ez) / L, c = dx * dx + dz * dz - (ARENA.rOut - 0.15) ** 2, t = -b + Math.sqrt(Math.max(0, b * b - c));
  N.awEdge = node(N.aw.x + ex / L * t, N.aw.z + ez / L * t, ARENA.y, lerp(N.aw.w, N.doorOut.w, t / L) + 0.3); }
export const NODES = N;
/** Segments of the walked network: [from, to, kind]. */
export const SEGS = [
  ['cleft', 'foot', 'cleft'], ['foot', 'roadEnd', 'road'], ['roadEnd', 'restWest', 'road'], ['restWest', 'rest', 'floor'],
  ['rest', 'restN', 'floor'], ['restN', 'outerNW', 'way'], ['outerNW', 'arcA', 'way'], ['arcA', 'outerN', 'way'], ['outerN', 'arcB', 'way'],
  ['arcB', 'caved', 'way'], ['caved', 'tipFoot', 'way'],
  ['aw', 'awEdge', 'cut'], ['awEdge', 'doorOut', 'cut'], ['doorOut', 'door', 'door'], ['door', 'doorIn', 'door'],
].map(([a, b, kind]) => ({ a: N[a], b: N[b], kind, id: a + '-' + b }));
/** The shell heap up onto the fallen top's tip (walked, but a mound, not a floor cut into the banks). */
export const HEAP = { a: N.tipFoot, b: N.tip };
/** The Makers' road out east between domes 8 and 0, drifted with sand: walked now, on to the Clay Pits
 *  (level/roadeast.js, shared with their ground; pits/level/field.js). */
export { ROAD_EAST };
export const DISCS = [{ x: REST.x, z: REST.z, r: REST.r, y: REST.y, id: 'rest' }, { x: ARENA.x, z: ARENA.z, r: ARENA.rOut, y: ARENA.y, id: 'arena' }];
/** The chamber-domes (plan.js RING): centre, caved, and the floor they stand on. */
const ref = (x) => -64 - 0.042 * (x - A.x);
export const DOMES = Array.from({ length: RING.n }, (_, k) => {
  const d = domeAt(k);
  return { ...d, r: RING.r, h: RING.h, y: k === 4 ? REST.y : k === 1 ? P.caved.y - 0.1 : ref(d.x) - 0.25 };
});

const _q = { d: 0, t: 0, x: 0, z: 0 };
function segQ(x, z, a, b) {
  const ex = b.x - a.x, ez = b.z - a.z, t = clamp01(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez));
  _q.t = t; _q.x = a.x + ex * t; _q.z = a.z + ez * t; _q.d = Math.hypot(x - _q.x, z - _q.z);
  return _q;
}

/** Dome 1's fallen shell lies heaped across the way through it: two low humps on the floor. */
const D1 = DOMES[1];
const humps = (x, z) => {
  if (Math.abs(x - D1.x) > 9 || Math.abs(z - D1.z) > 9) return 0;
  return 0.55 * Math.exp(-((x - D1.x + 2.6) ** 2 + (z - D1.z - 3.6) ** 2) / 2.6) + 0.42 * Math.exp(-((x - D1.x - 3.4) ** 2 + (z - D1.z - 3.1) ** 2) / 2.2);
};

/** How far outside the walked ways (negative inside), and the floor height there: { d, y, kind, flat, c }. */
const _f = { d: 0, y: 0, kind: '', flat: false, c: 0 };
export function floorAt(x, z) {
  let dmin = 1e9, sw = 0, sy = 0, kind = 'floor', c = 0;
  for (const D of DISCS) {
    const d = Math.hypot(x - D.x, z - D.z) - D.r;
    if (d < 0) { _f.d = d; _f.y = D.y; _f.kind = D.id; _f.flat = true; _f.c = 1; return _f; }
    const k = Math.exp(-d * 2.5); sw += k; sy += k * D.y;
    if (d < dmin) { dmin = d; kind = D.id; }
  }
  for (let i = 0, n = SEGS.length + 1; i < n; i++) {
    const s = i < SEGS.length ? SEGS[i] : ROAD_EAST, q = segQ(x, z, s.a, s.b), w = lerp(s.a.w, s.b.w, q.t), d = q.d - w;
    if (d > 9) continue;
    let y = lerp(s.a.y, s.b.y, q.t);
    if (s === ROAD_EAST) y = roadEastY(q.t, x, z);
    else if (s.kind === "way") y += humps(x, z);
    const k = Math.exp(-d * 2.5); sw += k; sy += k * y;
    if (d < dmin) { dmin = d; kind = s === ROAD_EAST ? 'sand' : s.kind; c = 1 - clamp01(q.d / w); }
  }
  _f.d = dmin; _f.y = sw > 0 ? sy / sw : ARENA.y; _f.kind = kind; _f.flat = false; _f.c = c;
  return _f;
}

// ------------------------------------------------------------------ the fallen spire top
const FB = FALLEN.base, FT = FALLEN.tip;
const LX = FT.x - FB.x, LZ = FT.z - FB.z, LL = Math.hypot(LX, LZ);
/** The fallen top's axis in plan: from the broken end (base) to the tip; `end` is where its broken body ends
 *  (a little in from plan.js base: the crest breaks off just past TOP_WALK 'break'). */
export const LOG = { x: FB.x, z: FB.z, ux: LX / LL, uz: LZ / LL, L: LL, r0: FB.r0, r1: FT.r1, end: 2.0 };
export const logAlong = (x, z) => (x - LOG.x) * LOG.ux + (z - LOG.z) * LOG.uz;
export const logPerp = (x, z) => (x - LOG.x) * LOG.uz - (z - LOG.z) * LOG.ux;
export const logR = (a) => lerp(LOG.r0, LOG.r1, clamp01(a / LOG.L));
// the top walk along it, as arc length along the axis (break, mid, tip), its heights and half widths
const TW = TOP_WALK.map((p) => ({ a: logAlong(p.x, p.z), y: p.y, w: p.w })).sort((p, q) => p.a - q.a);
export const TOP_A = { break: TW[0].a, mid: TW[1].a, tip: TW[2].a, tipEnd: TW[2].a + 0.3 };
const piece = (a, key) => {
  if (a <= TW[0].a) return key === 'y' ? TW[0].y + (TW[0].a - a) * (TW[0].y - TW[1].y) / (TW[1].a - TW[0].a) : TW[0].w;
  if (a >= TW[2].a) return key === 'y' ? TW[2].y - (a - TW[2].a) * (TW[1].y - TW[2].y) / (TW[2].a - TW[1].a) : TW[2].w;
  const i = a < TW[1].a ? 0 : 1, t = (a - TW[i].a) / (TW[i + 1].a - TW[i].a);
  return lerp(TW[i][key], TW[i + 1][key], t);
};
/** Height of the fallen top's crest at arc length a along it. */
export const crestY = (a) => piece(a, 'y');
export const topW = (a) => piece(a, 'w');
export const logAxisY = (a) => crestY(a) - logR(a);
/** The walked top's surface at (x, z), or null off it: the crest, falling away a little either side with the round
 *  of the shaft. It ends sheer at the broken end (LOG.end): past it there is nothing to stand on but the spire floor
 *  far below, and nothing to climb back up by. */
export function topAt(x, z) {
  const a = logAlong(x, z);
  if (a < LOG.end || a > TOP_A.tipEnd) return null;
  const p = Math.abs(logPerp(x, z)), w = topW(a) + 0.45;
  if (p > w) return null;
  const r = logR(a);
  return crestY(a) - (r - Math.sqrt(Math.max(0, r * r - p * p)));
}

// ------------------------------------------------------------------ the mass between the ways
/** Distance in from the table's outer edges (the west edge only where no Descent ground lies beyond it; never the
 *  east edge, where the Clay Pits' ground goes on: pits/level/field.js). */
const edgeIn = (x, z) => Math.min(z - TABLE.z0, TABLE.z1 - z, z > DTABLE.z1 ? x - TABLE.x0 : 1e9);
function massAt(x, z) {
  const rA = Math.hypot(x - A.x, z - A.z);
  let t = ref(x) + 4.6 + 2.2 * (fbm2(x * 0.05 + 11, z * 0.05 - 3, 3) - 0.5) + 1.6 * (ridge2(x * 0.035 + 5, z * 0.035 + 2, 3) - 0.4);
  t += 1.9 * smoothstep(43, 52, rA);                                  // the outer banks: taller outside the loop
  // the ring stands on the hollow's own floor; the caved domes' shells lie heaped in and round them
  for (const D of DOMES) {
    const dd = Math.hypot(x - D.x, z - D.z);
    if (dd > D.r + 7) continue;
    let pad = D.y;
    if (D.caved && D.k !== 4) pad += 1.9 * (1 - smoothstep(0, D.r, dd)) * (0.6 + 0.8 * fbm2(x * 0.3 + D.k, z * 0.3, 2));
    t = lerp(t, pad, 1 - smoothstep(D.r + 0.8, D.r + 4.5, dd));
    if (D.caved) {                                                     // heaps of shell round the outside
      const a = Math.atan2(z - D.z, x - D.x), lump = Math.max(0, Math.sin(a * 3 + D.k * 1.3)) * 0.8 + Math.max(0, Math.sin(a * 5 - D.k)) * 0.6;
      t += (1.1 + lump * 1.4) * Math.exp(-(((dd - D.r - 1.6) / 1.5) ** 2));
    }
  }
  // the fallen top lies in a trough of its own weight, sunk about a third of its depth
  {
    const a = logAlong(x, z), p = Math.abs(logPerp(x, z));
    if (a > -2 && a < LOG.L + 2 && p < 9) {
      const r = logR(a), wl = (1 - smoothstep(r * 0.9, r + 3.5, p)) * smoothstep(-2, 0.5, a) * (1 - smoothstep(LOG.L, LOG.L + 2, a));
      t = lerp(t, logAxisY(clamp(a, 0, LOG.L)) - 0.3 * r + 0.25 * (p / r), wl);
    }
  }
  // and out at the table's edge, down to the low country
  return lerp(lowY(x, z) + 0.3, t, smoothstep(0.5, 10, edgeIn(x, z)));
}

/** Ahn-Meru's own height at (x, z), before it is eased into the Descent's. */
function ownField(x, z) {
  const f = floorAt(x, z);
  let h;
  if (f.flat) h = f.y;
  else {
    let floor = f.y;
    if (f.d < 2) floor += (fbm2(x * 0.3 + 3, z * 0.3 - 1, 2) - 0.5) * (f.kind === 'road' || f.kind === 'door' ? 0.05 : 0.2) * smoothstep(-2.5, 0, f.d);
    const mass = massAt(x, z);
    const span = Math.abs(mass - floor), bw = clamp(span / 1.6, 0.9, 6);
    // the bank: a soft toe, then steeper than he can walk, broken into ledges by the beds
    // (the spire floor stays level a little past its edge, so all of it he can reach is level)
    const toe = f.kind === 'arena' ? 0.8 : 0;
    const b = smoothstep(-0.2 + toe, bw + toe, f.d + (noise2(x * 0.4, z * 0.4) - 0.5) * 0.8 * (toe ? 0.3 : 1));
    h = lerp(floor, mass, b);
    if (mass > floor) {
      const S2 = 1.1, nW = fbm2(x * 0.08 + 6, z * 0.08 + 1, 2), w = h + nW * 1.3, fq = w / S2, i = Math.floor(fq);
      h += ((i + smoothstep(0.22, 0.78, fq - i)) * S2 - w) * 0.85 * smoothstep(0.04, 0.3, b) * smoothstep(1, 0.85, b);
      // sand drifted against the toes, in patches (never a step's height on a walked floor)
      if (f.d > -1.4 && f.d < 1.2) h += 0.3 * Math.exp(-(((f.d - 0.05) / 0.6) ** 2)) * smoothstep(0.42, 0.68, fbm2(x * 0.17 + 2, z * 0.17 - 8, 2));
    }
  }
  // the shell heap up onto the fallen top's tip: a mound, its crest the way up
  {
    const q = segQ(x, z, HEAP.a, HEAP.b), w = lerp(HEAP.a.w, HEAP.b.w, q.t);
    if (q.d < w + 7) {
      const top = lerp(HEAP.a.y, HEAP.b.y, q.t) - Math.max(0, q.d - w) * 0.8 + (fbm2(x * 0.9, z * 0.9, 2) - 0.5) * 0.3 * smoothstep(w, w + 1, q.d);
      if (top > h) h = top;
    }
  }
  // (near the table's open edges nothing lies lower than the low country beyond, so the far mesh, sunk only a
  // little there, never shows through: distant.js)
  h = Math.max(h, lowY(x, z) + 0.3 - 30 * smoothstep(14, 22, edgeIn(x, z)));
  return cleftCarve(x, z, h);
}

/** How far into Ahn-Meru's own ground (x, z) is from the Descent's (<= 0 on the Descent's: west of its table's
 *  east edge, south of its north edge and outside AHN_CUT). */
export const seamD = (x, z) => Math.max(x - DTABLE.x1, z - DTABLE.z1, AHN_CUT - Math.hypot(x - A.x, z - A.z));

/** The analytic height (used once, to fill the table). */
export function groundField(x, z) {
  const sd = seamD(x, z);
  if (sd <= 0) return descentField(x, z);
  let h = ownField(x, z);
  if (sd < 4) h = lerp(descentField(x, z), h, smoothstep(1, 4, sd));
  // (east, where the two tables overlap, it eases into the Clay Pits' own ground: their table holds these same
  // heights from x 358 on, pits/level/ground.js, so the two meshes and the collision meet with no seam)
  if (x > PITS_SEAM.x0) h = lerp(h, pitsOwn(x, z), smoothstep(PITS_SEAM.x0, PITS_SEAM.x1, x));
  return h;
}

// ------------------------------------------------------------------ the table, and groundAt
let _T = null;
/** Fills the height table (once). Returns { x0, z0, st, nx, nz, h }. */
export function groundTable() {
  if (_T) return _T;
  const { x0, z0, st, nx, nz } = TABLE, h = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h[j * nx + i] = groundField(x0 + i * st, z0 + j * st);
  _T = { x0, z0, st, nx, nz, h };
  return _T;
}
export const DEEP = -72;
/** Ahn-Meru's ground at (x, z): exactly the mesh's triangles (the same diagonals as the Descent's, whose grid this
 *  one shares). Outside the table it is deep below everything (nothing walks there). */
export function groundAt(x, z) {
  const T = _T || groundTable();
  const fx = (x - T.x0) / T.st, fz = (z - T.z0) / T.st;
  if (fx < 0 || fz < 0 || fx >= T.nx - 1 || fz >= T.nz - 1) return DEEP;
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, o = j * T.nx + i, H = T.h;
  const a = H[o], b = H[o + 1], c = H[o + T.nx], d = H[o + T.nx + 1];
  // (the Descent's table starts 116 columns and 80 rows west and north of this one: the same parity)
  if ((i + j) & 1) return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  return u > v ? a + (b - a) * u + (d - b) * v : a + (c - a) * v + (d - c) * u;
}
/** True where Ahn-Meru's table answers for the collision ground: where it owns the ground (plan.js), and in the
 *  corner of its table north-west of the ring that no Descent ground covers (drawn here, never walked). */
export const groundHere = (x, z) => ownsGround(x, z) || (x >= TABLE.x0 && x <= TABLE.x1 && z >= TABLE.z0 && z <= TABLE.z1 && z > DTABLE.z1);
/** Where he stands: the ground, or the fallen top's walked surface where that is higher. */
export function walkAt(x, z) {
  const g = groundAt(x, z), t = topAt(x, z);
  return t !== null && t > g ? t : g;
}

// ------------------------------------------------------------------ the bounds
// The walkable union: the rest's disc, the spire floor's ring, capsules round the walked ways a little wider than
// their floors (so the banks stop him first), the cleft's floor only (its walls are sheer), the heap's crest and the
// top walk. clampMeru pulls a point outside it to the nearest point inside.
const R0 = 0.33;
const TOPSEGS = [[TOP_WALK[0], TOP_WALK[1]], [TOP_WALK[1], TOP_WALK[2]]].map(([a, b]) => ({ a, b }));
const _c = { x: 0, z: 0 };
function nearestIn(x, z) {
  let bx = x, bz = z, bd = 1e9;
  const take = (px, pz) => { const d = (px - x) ** 2 + (pz - z) ** 2; if (d < bd) { bd = d; bx = px; bz = pz; } return d === 0; };
  const capsule = (a, b, wa, wb) => {
    const q = segQ(x, z, a, b), R = lerp(wa, wb, q.t), qx = q.x, qz = q.z, d = q.d || 1e-6;
    return take(d <= R ? x : qx + (x - qx) / d * R, d <= R ? z : qz + (z - qz) / d * R);
  };
  const done = () => { _c.x = x; _c.z = z; return _c; };
  // the rest's disc and the spire floor's ring
  {
    const R = REST.r + 0.2 - R0, dx = x - REST.x, dz = z - REST.z, d = Math.hypot(dx, dz) || 1e-6;
    if (take(d <= R ? x : REST.x + dx / d * R, d <= R ? z : REST.z + dz / d * R)) return done();
  }
  {
    const r0 = ARENA.rIn - 0.15 + R0, r1 = ARENA.rOut + 0.3 - R0, dx = x - ARENA.x, dz = z - ARENA.z, d = Math.hypot(dx, dz) || 1e-6, R = clamp(d, r0, r1);
    if (take(ARENA.x + dx / d * R, ARENA.z + dz / d * R)) return done();
  }
  for (const s of SEGS) {
    const tight = s.kind === 'cleft' || s.kind === 'door' || s.id === 'foot-roadEnd';
    const e = s.kind === 'door' ? -0.08 - R0 : tight ? 0.02 - R0 : 0.35 - R0;
    if (capsule(s.a, s.b, s.a.w + e, s.b.w + e)) return done();
  }
  if (capsule(HEAP.a, HEAP.b, HEAP.a.w + 0.2 - R0, HEAP.b.w + 0.2 - R0)) return done();
  // the road east, out between domes 8 and 0 to the Clay Pits (walked; the life part shuts it until the Setter is beaten)
  if (capsule(ROAD_EAST.a, ROAD_EAST.b, ROAD_EAST.a.w + 0.35 - R0, ROAD_EAST.b.w + 0.35 - R0)) return done();
  for (const s of TOPSEGS) if (capsule(s.a, s.b, s.a.w + 0.12, s.b.w + 0.12)) return done();
  _c.x = bx; _c.z = bz; return _c;
}
/** Ahn-Meru's bounds alone: a point outside them is pulled to the nearest point inside. */
export function clampMeru(pos) { const c = nearestIn(pos.x, pos.z); pos.x = c.x; pos.z = c.z; }
/** True anywhere he may stand in Ahn-Meru (the cleft from plan.js 'cleft' on included). */
export function inMeru(x, z) {
  if (x < 250 || x > 367.5 || z < 10 || z > 86) return false;
  const c = nearestIn(x, z); return Math.abs(c.x - x) + Math.abs(c.z - z) < 1e-6;
}
/** The east bounds as one (layout.js setEastBounds): the Descent's walked network (`prev`, its clampLevel) and
 *  Ahn-Meru's together. A point inside either stays; one outside both goes to the nearer of the two. */
export function unionBounds(prev) {
  return (pos, r) => {
    const x = pos.x, z = pos.z;
    if (x > 236) {
      const c = nearestIn(x, z);
      if (c.x === x && c.z === z) return;
      const mx = c.x, mz = c.z;
      prev(pos, r);
      if (pos.x === x && pos.z === z) return;
      if ((mx - x) ** 2 + (mz - z) ** 2 < (pos.x - x) ** 2 + (pos.z - z) ** 2) { pos.x = mx; pos.z = mz; }
      return;
    }
    prev(pos, r);
  };
}

export { ref as floorRef };
