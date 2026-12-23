// The Way-House, in numbers: one roof over the crossing, its brim lifted in five low arches over the five roads and
// coming down low between them; the pillars that stand either side of each road; and the floor, which is the Low
// Country itself drawn small, laid the way the country lies. Everything the house is built from starts here. No THREE.
//
// Angles about the middle are Math.atan2(dz, dx) (0 east, +PI/2 south). Lengths in metres.

import { TAU, lerp, clamp01, smoothstep } from '../../../core/math.js';
import { SITES, ROADS, LAKE, HILL, lineZ } from '../../plan.js';
import * as town from '../town/shape.js';

const S = SITES.house;
export const C = { x: S.x, z: S.z };
export const FY = S.y + 0.1;                                  // the floor

/** Where each road comes in under the brim: its angle about the middle, and what it is called. */
export const WAYS = [['long', [637, 5]], ['kiln', [663, 5]], ['rows', [643, 16]], ['town', [658, 16]], ['blank', [652, -7]]]
  .map(([id, [x, z]]) => ({ id, a: Math.atan2(z - C.z, x - C.x) }));
export const angD = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU; return Math.abs(d); };
/** 1 over a road, 0 between two. */
export function lobe(a) { let m = 0; for (const w of WAYS) m = Math.max(m, 1 - smoothstep(0.2, 0.5, angD(a, w.a))); return m; }

// ------------------------------------------------------------------ the roof
export const EYE = 1.9, EYE_Y = 9.7;                           // the opening over the hearth, and the ceiling's height at it
export const brimR = (a) => 10.6 + 2.3 * lobe(a);
export const floorR = (a) => brimR(a) - 0.35;
/** The ceiling's height over the floor at angle a, r metres out. */
export function ceilY(a, r) {
  const L = lobe(a), R = 10.6 + 2.3 * L, t = clamp01((r - EYE) / (R - EYE));
  return lerp(EYE_Y, 3.45 + 2.0 * L, 1 - Math.pow(1 - t, 1.5));
}
export const thick = (t) => lerp(1.15, 0.42, t);               // the roof's thickness, eye to brim

// ------------------------------------------------------------------ the pillars: a pair to each road; one more in the long gap
export const PILLAR_R = 9.45;
export const PILLARS = (() => {
  const out = []; for (const w of WAYS) for (const s of [-1, 1]) out.push({ a: w.a + s * 0.37, way: w.id });
  out.push({ a: -2.27, way: null });
  return out.map((p, i) => ({ ...p, i, x: C.x + Math.cos(p.a) * PILLAR_R, z: C.z + Math.sin(p.a) * PILLAR_R, h: ceilY(p.a, PILLAR_R) }));
})();

// ------------------------------------------------------------------ the floor: the country at one to thirty
export const K = 1 / 30;
export const mapX = (x) => C.x + (x - C.x) * K, mapZ = (z) => C.z + (z - C.z) * K;       // the country's place on the floor
export const unX = (x) => C.x + (x - C.x) / K, unZ = (z) => C.z + (z - C.z) / K;           // and back
/** Each place's ring in the floor. */
export const RINGS = Object.fromEntries(['rows', 'town', 'kiln', 'blank'].map((id) => [id, { x: mapX(SITES[id].x), z: mapZ(SITES[id].z), r: SITES[id].r * K * (id === 'rows' ? 0.86 : 0.92) }]));
RINGS.kiln.x = mapX(846);
export const BOWL = { x: mapX(LAKE.x), z: mapZ(LAKE.z), r: LAKE.r * K, depth: 0.3 };
export const KNOLL = { ax: mapX(HILL.foot.x), az: mapZ(HILL.foot.z), bx: mapX(HILL.brow.x), bz: mapZ(HILL.brow.z), h: 0.44 };
/** The floor's own rise and fall: level, but for the town's bowl and the kiln's hill. */
export function relief(x, z) {
  let y = 0;
  { const d = Math.hypot(x - BOWL.x, z - BOWL.z); if (d < BOWL.r + 0.09) for (const [a, b] of SPREAD) y += townY(town.height(unX(x) + a, unZ(z) + b, SITES.town.y)) / 5; }
  { const k = knollAt(x, z); if (k.d < 0.62) y += k.y * (1 - smoothstep(0, 0.62, k.d)); }
  return y;
}
const SPREAD = [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]];                                       // (metres of the country: steps, eased)
/** What the paving is laid to: the same, but it stops short at the small town's rim, a little under it. */
export function under(x, z) { const d = Math.hypot(x - BOWL.x, z - BOWL.z); return d < BOWL.r + 0.17 ? -0.08 * (1 - smoothstep(BOWL.r - 0.07, BOWL.r + 0.07, d)) : relief(x, z); }
/** The Drowned Town's heights (metres, the country's) as the floor has them: a little over half of one to thirty. */
export function townY(h) {
  if (h >= LEVELS[0][0]) return LEVELS[0][1] + (h - LEVELS[0][0]) * K * 0.72;                                  // (what stands over the rim)
  for (let i = 1; i < LEVELS.length; i++) if (h >= LEVELS[i][0] || i === LEVELS.length - 1) return lerp(LEVELS[i][1], LEVELS[i - 1][1], clamp01((h - LEVELS[i][0]) / (LEVELS[i - 1][0] - LEVELS[i][0]))); return 0;
}
const LEVELS = [[SITES.town.y, 0.042], [-76.8, -0.006], [-79.6, -0.078], [-82.4, -0.15], [-84.6, -0.208], [-86.6, -0.25]];
const _k = { t: 0, d: 0, y: 0 };
export function knollAt(x, z) {
  const ex = KNOLL.bx - KNOLL.ax, ez = KNOLL.bz - KNOLL.az, L2 = ex * ex + ez * ez, t = clamp01(((x - KNOLL.ax) * ex + (z - KNOLL.az) * ez) / L2);
  _k.t = t; _k.d = Math.max(0, Math.hypot(x - KNOLL.ax - ex * t, z - KNOLL.az - ez * t) - lerp(0.16, 0.4, t)); _k.y = KNOLL.h * lerp(0.12, 1, t); return _k;
}
/** The page past the last line, on the floor. */
export const onPage = (x, z) => { const X = unX(x), Z = unZ(z); return Z < lineZ(X) && X > 575 && X < 862; };
/** The country's edges on the floor; round them it is only paving. */
export const COUNTRY = { x0: mapX(476), x1: mapX(944), z0: mapZ(-204), z1: mapZ(264) };

// ------------------------------------------------------------------ the hearth and the benches round it
export const HEARTH = { r: 0.98, kerb: 1.3, h: 0.36 };
export const BENCH = { r0: 2.55, r1: 3.06, h: 0.43 };
/** The benches stand between the roads in the floor; each has the places in it that sitting wore. */
export const BENCHES = (() => {
  const A = WAYS.map((w) => w.a).sort((p, q) => p - q), out = [];
  A.forEach((a, i) => {
    const b = i + 1 < A.length ? A[i + 1] : A[0] + TAU, a0 = a + 0.235, a1 = b - 0.235, len = (a1 - a0) * 2.8, n = Math.max(1, Math.round(len / 0.86));
    out.push({ a0, a1, seats: Array.from({ length: n }, (_, k) => a0 + (a1 - a0) * (k + 0.5) / n) });
  });
  return out;
})();
/** Every seat: its angle, and the road its sitter left by. */
export const SEATS = BENCHES.flatMap((b) => b.seats).map((a) => ({ a, x: C.x + Math.cos(a) * 2.8, z: C.z + Math.sin(a) * 2.8 }));

/** The gaps between the roads, by the side of the house they are on (where the racks stand). */
export const GAPS = { shelf: 0.471, staffs: 1.54, cords: 2.64, wall: -2.5, frames: -2.03, water: -0.7 };
export const polar = (a, r) => [C.x + Math.cos(a) * r, C.z + Math.sin(a) * r];
export { ROADS };
