// The Low Country's ground as one height function (low/plan.js), before it is put in a table (land.js). Built up in
// order: the far country's own height (world/distant.js lowY), dunes and shelves on it, the ridge that closes it in,
// the kiln's hill, the town's basin, each place's floor, the Blank's level page, and last the roads. At the table's
// edges it is the far country's again (and the Clay Pits' along the west), so nothing shows where they meet.
//
// A place that wants finer ground than the table's 1.2 m brings a patch (land.js Land.addPatch), whose height()
// starts from this one.

import { lerp, clamp01, smoothstep, fbm2, noise2 } from '../core/math.js';
import { lowY } from '../world/distant.js';
import { groundAt as pitsAt } from '../pits/level/ground.js';
import { TABLE as PITS } from '../pits/level/extent.js';
import { TABLE, MARGIN, SITES, LAKE, HILL, ROADS, lineZ } from './plan.js';

const HX = HILL.brow.x - HILL.foot.x, HZ = HILL.brow.z - HILL.foot.z, HL2 = HX * HX + HZ * HZ;
const ROAD0 = ROADS[0].pts[0];

/** What the ground is at the table's edges, and just inside: the pits' on the west where their table ends, else the
 *  far country's. */
function edgeH(x, z) {
  if (z > PITS.z0 && z < PITS.z1) return lerp(pitsAt(PITS.x1 - 1e-3, z), lowY(x, z), smoothstep(0, 16, x - TABLE.x0));
  return lowY(x, z);
}
/** Metres in from the nearest edge. The west edge is open where the road comes in. */
export function edgeIn(x, z) {
  const west = x - TABLE.x0 + 60 * smoothstep(20, 9, Math.abs(z - ROAD0[1]) + (noise2(z * 0.13, 4) - 0.5) * 4);
  return Math.min(west, TABLE.x1 - x, z - TABLE.z0, TABLE.z1 - z);
}

/** Along the kiln's hill: t 0 at its foot .. 1 at its brow; d metres out from its spine's own width. */
const _hq = { t: 0, d: 0, y: 0 };
export function hillAt(x, z) {
  const t = clamp01(((x - HILL.foot.x) * HX + (z - HILL.foot.z) * HZ) / HL2);
  const d = Math.hypot(x - HILL.foot.x - HX * t, z - HILL.foot.z - HZ * t);
  _hq.t = t; _hq.d = d - lerp(9, HILL.topR, smoothstep(0, 1, t)); _hq.y = lerp(HILL.foot.y, HILL.brow.y, t + 0.04 * Math.sin(t * Math.PI * 2));
  return _hq;
}

/** The land without its roads. */
export function landField(x, z) {
  const low = edgeH(x, z), dE = Math.min(x - TABLE.x0, TABLE.x1 - x, z - TABLE.z0, TABLE.z1 - z);
  if (dE <= 0) return low;
  const n1 = fbm2(x * 0.017 + 5, z * 0.017 - 3, 4), n2 = fbm2(x * 0.075 - 2, z * 0.075 + 7, 3);
  let h = low + (n1 - 0.5) * 11 + (n2 - 0.5) * 0.9;
  // long dunes, combed by the wind out of the west
  { const u = x * 0.05 + (fbm2(x * 0.012, z * 0.012, 2) - 0.5) * 9 + z * 0.012, f = u - Math.floor(u), s = f < 0.72 ? f / 0.72 : (1 - f) / 0.28;
    h += 1.5 * s * s * (3 - 2 * s) * smoothstep(0.44, 0.62, fbm2(x * 0.009 + 9, z * 0.009 + 1, 2)); }
  // the beds showing: broad shelves, a step he can take or climb, strongest where the land is high
  { const S = 1.7, w = h + (n1 - 0.5) * 2, f = w / S, i = Math.floor(f), k = 0.62 * smoothstep(0.42, 0.6, n1);
    h += ((i + smoothstep(0.34, 0.66, f - i)) * S - w) * k; }
  // the page past the last line: level, to where the dunes take over at its ends
  { const L = lineZ(x), k = smoothstep(L + 9, L - 5, z) * smoothstep(545, 590, x) * (1 - smoothstep(835, 885, x));
    if (k > 0) h = lerp(h, SITES.blank.y + (n1 - 0.5) * 0.5, k); }
  // the hill the kiln climbs
  { const q = hillAt(x, z), side = lerp(12, 25, q.t), k = 1 - smoothstep(0, side, q.d + (n2 - 0.5) * 5);
    if (k > 0) { const y = q.y + (n2 - 0.5) * 0.5 * k; h = lerp(h, Math.max(h, y), k); } }
  // the town's basin: a shore the town stood along, going down under the water
  { const d = Math.hypot(x - LAKE.x, z - LAKE.z) + (n1 - 0.5) * 13;
    if (d < 88) {
      const bowl = d < 26 ? LAKE.floor : lerp(LAKE.floor, SITES.town.y, smoothstep(26, 51, d));
      h = lerp(bowl + (n2 - 0.5) * 0.4, h, smoothstep(58, 86, d));
    } }
  for (const S of [SITES.house, SITES.rows]) {
    const d = Math.hypot(x - S.x, z - S.z);
    if (d < S.flat + 26) h = lerp(S.y, h, smoothstep(S.flat, S.flat + 26, d + (n2 - 0.5) * 3));
  }
  // the ridge that closes the country in: up steeply from where he is kept, then down behind to the far land
  { const d = edgeIn(x, z);
    if (d < MARGIN + 8) h += (8 + 13 * fbm2(x * 0.03 + 1, z * 0.03 - 6, 3)) * smoothstep(MARGIN + 5, MARGIN - 7, d + (n2 - 0.5) * 4) * smoothstep(1, 13, d); }
  return lerp(low, h, smoothstep(0, 12, dE));
}

// ------------------------------------------------------------------ the roads
const STEP = 4;
/** Every road as short pieces { ax, az, ay, bx, bz, by, hw, s } (s: metres along at a), graded. */
export const PIECES = [];
/** Each road's samples { x, z, y, s } every few metres, by id: for what stands along it. */
export const ROAD_LINE = {};
let _graded = false;
function grade() {
  if (_graded) return; _graded = true;
  for (const R of ROADS) {
    const P = [];
    // (rounded at its bends: a Catmull-Rom through the plan's points)
    const p = (i) => R.pts[Math.max(0, Math.min(R.pts.length - 1, i))];
    for (let i = 0; i < R.pts.length - 1; i++) {
      const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), n = Math.max(1, Math.round(L / STEP));
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t, cr = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3);
        P.push({ x: cr(0), z: cr(1), y: 0, s: 0 });
      }
    }
    { const e = R.pts[R.pts.length - 1]; P.push({ x: e[0], z: e[1], y: 0, s: 0 }); }
    const raw = P.map((q) => landField(q.x, q.z));
    // eased along its length, so it rides over the dunes instead of up and down each one
    for (let i = 0; i < P.length; i++) { let s = 0, w = 0; for (let j = -5; j <= 5; j++) { const q = Math.max(0, Math.min(P.length - 1, i + j)), k = 6 - Math.abs(j); s += raw[q] * k; w += k; } P[i].y = s / w + 0.12; }
    if (R.id === 'long') { const y0 = pitsAt(PITS.x1 - 1e-3, ROAD0[1]); for (let i = 0; i < Math.min(8, P.length); i++) P[i].y = lerp(y0, P[i].y, smoothstep(0, 7, i)); }
    for (let i = 1; i < P.length; i++) P[i].s = P[i - 1].s + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
    ROAD_LINE[R.id] = P;
    for (let i = 0; i + 1 < P.length; i++) PIECES.push({ id: R.id, ax: P[i].x, az: P[i].z, ay: P[i].y, bx: P[i + 1].x, bz: P[i + 1].z, by: P[i + 1].y, hw: R.hw, s: P[i].s });
  }
  // a coarse grid of the pieces, so a height only looks at the ones near it
  for (const q of PIECES) {
    const i0 = cell(Math.min(q.ax, q.bx) - 8), i1 = cell(Math.max(q.ax, q.bx) + 8), j0 = cell(Math.min(q.az, q.bz) - 8), j1 = cell(Math.max(q.az, q.bz) + 8);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = i * 4096 + j; let L = GRID.get(k); if (!L) GRID.set(k, L = []); L.push(q); }
  }
}
const GRID = new Map(), cell = (v) => Math.floor((v + 1000) / 12);
const _r = { d: 1e9, y: 0, s: 0, id: '' };
/** The nearest road within about 8 m: { d metres out from its edge (below 0 on it), y, s, id }; d 1e9 if none. */
export function roadAt(x, z) {
  grade(); _r.d = 1e9;
  const L = GRID.get(cell(x) * 4096 + cell(z)); if (!L) return _r;
  for (const q of L) {
    const ex = q.bx - q.ax, ez = q.bz - q.az, t = clamp01(((x - q.ax) * ex + (z - q.az) * ez) / (ex * ex + ez * ez));
    const d = Math.hypot(x - q.ax - ex * t, z - q.az - ez * t) - q.hw;
    if (d < _r.d) { _r.d = d; _r.y = lerp(q.ay, q.by, t); _r.s = q.s + Math.hypot(ex, ez) * t; _r.id = q.id; }
  }
  return _r;
}
export const roadLine = (id) => { grade(); return ROAD_LINE[id]; };

/** The Low Country's ground (what land.js puts in its table). */
export function lowField(x, z) {
  let h = landField(x, z);
  const q = roadAt(x, z);
  if (q.d < 7) h = lerp(q.y, h, smoothstep(0.1, 6, q.d) * 1) + 0.1 * (noise2(x * 0.7, z * 0.7) - 0.5) * smoothstep(-0.5, 1, q.d);
  return h;
}
