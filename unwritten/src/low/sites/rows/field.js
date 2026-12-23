// The Sleeping Rows, laid out (no THREE in here: the land's patch is made from it before there is a scene).
//
// Everything is set out from one point, F, where the road from the Way-House comes in and he rests: thirteen rows,
// each an arc about F, each a little higher than the one before it, so the whole field leans in round whoever stands
// there. The jars look at F, all of them, whatever row they stand in. Along the east side of the field a paved walk
// goes out from F past the first jar of every row, and on to the road to the town.
//
// Polar about F: R metres out, a the angle atan2(dz, dx) (so 90 degrees is south, 180 west).

import { clamp, clamp01, lerp, smoothstep, noise2, makeRng } from '../../../core/math.js';
import { SITES } from '../../plan.js';

const S = SITES.rows, D = Math.PI / 180;
export const F = { x: 601, z: 71 };
export const LANE = { a: Math.atan2(122 - F.z, 626 - F.x), hw: 1.5, r0: 6.2, r1: 56.8 };   // ends where the shore road begins
export const NROWS = 13, R0 = 13, DR = 5.2, STEP = 1.9;
const A1 = 178 * D, DISC = 43.6;               // the rows' west ends: one line, or the edge of the ground that is theirs
export const BASE = S.y;

/** How high the field stands at R (a long shallow dish, F its bottom). */
export const dish = (R) => BASE + 6.6 * Math.pow(clamp01((R - 9) / 69), 1.22);

export const polar = (R, a) => ({ x: F.x + Math.cos(a) * R, z: F.z + Math.sin(a) * R });

/** What stops a note in a row, and where: `sand` a jar full to the rim, `turn` one turned on its foot (by how much),
 *  `gap` a place with no jar in it. Rows counted from 0 here; he counts them from one. */
export const FAULTS = [
  { row: 2, k: 13, kind: 'sand', id: 'sand' },
  { row: 5, k: 13, kind: 'turn', id: 'turn1', off: 2.05 },
  { row: 5, k: 28, kind: 'turn', id: 'turn2', off: -0.72 },
  { row: 8, k: 29, kind: 'gap', id: 'gap' },
];
export const SILENT = [2, 5, 8];

/** The rows: { i, R, y, a0, a1, n, first (index of its first jar) }; and every jar's place, in order along its row. */
export const ROWS = [], PLACES = [];
for (let i = 0; i < NROWS; i++) {
  const R = R0 + i * DR, cd = Math.atan2(S.z - F.z, S.x - F.x), L = Math.hypot(S.z - F.z, S.x - F.x);
  const c = (R * R + L * L - DISC * DISC) / (2 * R * L), half = c <= -1 ? Math.PI : Math.acos(Math.min(1, c));
  const a0 = Math.max(LANE.a + (LANE.hw + 1.25) / R, cd - half), a1 = Math.min(A1, cd + half);
  const n = Math.floor((a1 - a0) * R / STEP) + 1, row = { i, R, y: dish(R), a0, a1: a0 + (n - 1) * STEP / R, da: STEP / R, n, first: PLACES.length };
  ROWS.push(row);
  for (let k = 0; k < n; k++) { const a = a0 + k * row.da, p = polar(R, a), f = FAULTS.find((q) => q.row === i && q.k === k) || null; PLACES.push({ id: PLACES.length, row: i, k, a, x: p.x, z: p.z, y: row.y, fault: f }); }
}
export const jarAt = (row, k) => PLACES[ROWS[row].first + k];

/** A second, small row behind the last, a hand high (see notes/low-rows.md). */
export const THUMB = (() => { const R = 79.2, a0 = 119.4 * D, out = []; for (let k = 0; k < 9; k++) { const a = a0 + k * 0.21 / R, p = polar(R, a); out.push({ x: p.x, z: p.z, a, k }); } return out; })();
export const THUMB_AT = { x: THUMB[4].x, z: THUMB[4].z };

/** Where he stands to rest, the stone with the plan of the rows on it, the cut stone, the benches. */
const CD = 120 * D;
export const PLAN = { ...polar(2.62, CD), a: CD, w: 2.0, d: 1.66, lo: 0.42, hi: 0.94, k: 1.5 / 80 };   // k: metres on the stone to a metre of the field
export const STAND = { ...polar(1.08, CD), yaw: Math.atan2(Math.cos(CD), Math.sin(CD)) };
export const TABLET = { ...polar(8.6, LANE.a - 0.32), a: LANE.a - 0.32 };
export const BENCHES = [polar(4.4, 24 * D), polar(4.6, 196 * D)].map((p, i) => ({ ...p, a: [24, 196][i] * D }));

/** Metres he is from the nearest part of row i. */
export function rowDist(r, R, a) {
  let da = 0; if (a < r.a0) da = r.a0 - a; else if (a > r.a1) da = a - r.a1;
  const s = Math.min(da, Math.PI * 0.6);
  return Math.hypot(R - r.R, s * Math.min(R, r.R));
}
/** His place in the field: polar about F, a in -90 .. 270 degrees. */
export function toField(x, z, out) { const dx = x - F.x, dz = z - F.z; out.R = Math.hypot(dx, dz); let a = Math.atan2(dz, dx); if (a < -Math.PI / 2) a += Math.PI * 2; out.a = a; return out; }

// ------------------------------------------------------------------ the ground
const _q = { R: 0, a: 0 };
/** How much of the ground at (x, z) is the field's own dish, 0 out on the land. */
function own(x, z) {
  const q = toField(x, z, _q), e = (q.a - LANE.a) * q.R, w = (A1 - q.a) * q.R, d = Math.hypot(x - S.x, z - S.z);
  return smoothstep(-10, 0.4, e) * smoothstep(-12, -2, w) * smoothstep(56, 46.5, d) * smoothstep(7, 12, q.R);
}
export const PATCH = {
  id: 'rows', x0: 532, z0: 60, x1: 633.4, z1: 157, k: 1,
  height(x, z, base) {
    const k = own(x, z); if (k <= 0) return base;
    const q = toField(x, z, _q), wave = (noise2(x * 0.21, z * 0.21) - 0.5) * 0.16;
    // sand lying a little up against the near side of every row, and swept low where they were walked beside
    const f = (q.R - R0) / DR, u = f - Math.floor(f), lie = f > -0.5 && f < NROWS - 0.4 ? 0.07 * smoothstep(0.7, 0.98, u) - 0.05 * smoothstep(0.35, 0.55, u) * smoothstep(0.8, 0.6, u) : 0;
    return lerp(base, dish(q.R) + wave * 0.5 + lie - 0.04, k);
  },
  mask(x, z) {
    const q = toField(x, z, _q), e = Math.abs(q.a - LANE.a) * q.R;
    let m = q.R > 3 && q.R < 62 ? 0.5 * (1 - smoothstep(0.8, 2.6, e)) : 0;
    m = Math.max(m, 0.5 * (1 - smoothstep(2.5, 6, q.R)));
    // the way worn along the near side of every row
    const f = (q.R - R0) / DR + 0.22, u = Math.abs(f - Math.round(f)) * DR, r = ROWS[clamp(Math.round(f), 0, NROWS - 1)];
    if (Math.round(f) >= 0 && Math.round(f) < NROWS && q.a > r.a0 - 0.05 && q.a < r.a1 + 0.02) m = Math.max(m, 0.34 * (1 - smoothstep(0.3, 1.2, u)));
    return m;
  },
};

/** The one jar stood out of its row's time: cracked, and mended, with what it was mended with still beside it. */
export const MENDED = { row: 4, k: 9 };
/** Each jar's own make: height, girth, where its shoulder sits and how full it is, its glaze. Small differences, never
 *  two alike, in a row that was thrown and fired as one. */
export function make() {
  const r = makeRng(1808), q = makeRng(907), out = []; let hand = 0, run = 0;
  for (const p of PLACES) {
    const h = 1.5 + 0.018 * p.row + r.range(-0.075, 0.075);
    // whose hands: four of them, each at it for a run of jars along a row; and what happened to it in the kiln, and since
    if (p.k === 0 || run-- <= 0) { hand = Math.floor(q() * 4); run = 4 + Math.floor(q() * 9); } const mend = (p.row === MENDED.row && p.k === MENDED.k) || (q() < 0.055 && !p.fault), kiss = q() < 0.3;
    out.push({ hand, mend, kiss, h, g: r.range(0.94, 1.05), sh: r.range(-1, 1), be: r.range(-1, 1), hue: r.range(-1, 1), seed: r() * 40, yaw: r.range(-0.035, 0.035), tilt: r.range(-0.012, 0.012), dust: r.range(0.6, 1), sunk: r.range(0, 0.05) });
  }
  return out;
}
