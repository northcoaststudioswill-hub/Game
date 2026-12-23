// The Blank (low/plan.js SITES.blank): where everything on the page is. No THREE in here.
//
// The page is one level sheet lying on the land, from the last line (plan.js lineZ) north to the foot of the ridge.
// South to north, as he walks it:
//
//   the drawing stone (the rest, still on written ground) · the line, a kerb of set tiles · the road, drawn on ·
//   THE RUB, a long swath rubbed out of the page, about 6 m across where the road meets it (round either end on foot) ·
//   the square: a colonnade going up the page to the vanishing point, a stair that stops, a house with one side ·
//   THE RING, rubbed out all round the island · the island at the page's far middle, squared up in cells (corrected.js
//   draws on it and rubs it out) · a hill, outlined, behind.
//
// The sheet is its own ground: a walkable shape cut to the drawing (page.js), with the land let down out of the way under
// it. Where it is rubbed out there is nothing; the page sets him back at the edge.

import { smoothstep, clamp01, noise2, fbm2 } from '../../../core/math.js';
import { TABLE, SITES, lineZ } from '../../plan.js';

const { x0: X0, z0: Z0, st: ST } = TABLE;
/** The ground patch: table samples i0..i1, j0..j1; k its samples per table sample. */
export const PATCH = { i0: 152, i1: 240, j0: 20, j1: 104, k: 2 };
PATCH.x0 = X0 + PATCH.i0 * ST; PATCH.x1 = X0 + PATCH.i1 * ST; PATCH.z0 = Z0 + PATCH.j0 * ST; PATCH.z1 = Z0 + PATCH.j1 * ST;   // 652.6..758.2, -186.4..-85.6
PATCH.st = ST / PATCH.k; PATCH.nx = (PATCH.i1 - PATCH.i0) * PATCH.k + 1; PATCH.nz = (PATCH.j1 - PATCH.j0) * PATCH.k + 1;
/** The page's own level, a hand above the land it lies on; and how deep the ground goes where it is rubbed out. */
export const LEVEL = SITES.blank.y + 0.18, DEEP = 9;

/** The island: cells CELL across, its middle cell's middle at (x, z). CELL is six of the patch's samples and the
 *  cells' corners lie on them, so a cell can be let down whole. */
export const CELL = 3.6;
export const ISLE = { x: X0 + 196 * ST + CELL / 2, z: Z0 + 43 * ST + CELL / 2, r: 14.9, ring: 21.3, n: 4 };       // 707.2, -157.0; cells -n..n each way
/** The way over the ring that closes once the drawing is finished (half width). */
export const CAUSEWAY = 2.5;
/** The swath rubbed out across the road: a line and half widths. */
export const RUB = { pts: [[665, -102], [680, -103], [694, -105.6], [708, -107], [724, -104.6], [737, -101.5]], hw: 3.15 };
/** Where every ruled line on the page goes. */
export const VP = { x: ISLE.x, z: -205 };

/** The road, drawn on past the last line: its own points; it stops at the rub and goes on beyond it. */
export const WAY = [[697.4, -87.6], [699.5, -93], [701.6, -98.5], [703, -104], [704.4, -111], [706.4, -122], [707.2, -134], [707.2, -141.5]];
/** The colonnade up the square: pairs either side of the way, each drawn less than the one before. */
export const COLS = Array.from({ length: 6 }, (_, k) => ({ z: -113.4 - k * 4.1, half: 3.5, fin: 1.3 - k * 0.2, k }));
export const colX = (z) => 704.8 + (ISLE.x - 704.8) * clamp01((-111 - z) / 22);
export const COL_H = 6.2, COL_R = 0.43;
/** The stair that stops, and the landing nobody drew the way to. `yaw`: the way it climbs. */
export const STAIR = { x: 683.5, z: -114.5, yaw: -2.55, hw: 1.35, n: 16, rise: 0.36, going: 0.56, drawn: 14, gap: 5.7, pad: 1.7 };
/** The house with one side: its front, facing the way; what is behind the front is only lines. */
export const HOUSE = { x: 731, z: -120.5, yaw: -1.28, hw: 5.6, h: 6.4, depth: 7.5, door: { u: -1.5, w: 1.5, h: 2.75 }, win: [{ u: 1.35, w: 1.2, y: 1.35, h: 1.35 }, { u: 3.7, w: 1.2, y: 1.35, h: 1.35 }, { u: -3.9, w: 1.1, y: 3.9, h: 1.3 }, { u: -1.5, w: 1.1, y: 3.9, h: 1.3 }, { u: 1.35, w: 1.1, y: 3.9, h: 1.3 }] };
/** The hill, only outlined. */
export const HILL_OUT = { x: 671, z: -163, rx: 15, rz: 9, h: 11.5 };
/** The arcade that was begun down the west side: five arches from (x, z0) north, each less done than the one before. */
export const ARCADE = { x: 665.5, z0: -106, span: 7.4, n: 5, pier: 0.62, spring: 3.5, h: 7.4 };
/** The line of trees up the east side, set out to the vanishing point: { x, z, k, s (size) }. */
export const GROVE = Array.from({ length: 7 }, (_, k) => { const z = -133.5 - k * 6.9 + k * k * 0.12; return { k, z, x: VP.x + 38.5 * (z - VP.z) / (-133.5 - VP.z), s: 1 + 0.08 * Math.sin(k * 2.1) }; });
/** One jar drawn nine times over, lying along the page south of the rub: its first axis at (x, z), d between. */
export const JARROW = { x: 711.5, z: -95.4, d: 2.05 };
/** The hand, tried three times: middles, and which way the fingers go. */
export const HANDS = [{ x: 694.5, z: -131.5, a: 2.7 }, { x: 689.6, z: -135.5, a: 2.95 }, { x: 684.6, z: -138.6, a: 3.2 }];
/** Where somebody stood to be drawn: two feet marked on the page, and a staff of heads beside them. */
export const STANCE = { x: 747, z: -152, yaw: -1.35 };
/** The peg every ruled line was struck from, as near the vanishing point as the page goes. */
export const PEG = { x: VP.x + 0.4, z: -179.8 };
/** The drawing stone (the rest), on the written side. */
export const BOARD = { x: 700.7, z: -83.6, yaw: 3.0 };

// ------------------------------------------------------------------ the page as fields
const edgeN = (x, z) => (noise2(x * 0.55 + 7, z * 0.55 - 2) - 0.5) * 0.6 + (noise2(x * 0.16, z * 0.16 + 9) - 0.5) * 1.1;
/** Metres in from the page's border, about: south the line itself, elsewhere the sheet's edge. */
export function inPage(x, z) {
  const s = lineZ(x) - z, w = x - PATCH.x0 - 5, e = PATCH.x1 - 5 - x, n = z - (PATCH.z0 + 4.5);
  return { s, o: Math.min(w, e, n) + (fbm2(x * 0.13 + 4, z * 0.13, 2) - 0.5) * 2.4 };
}
/** How level the page has the ground here: 1 the sheet, 0 the land as it is. */
export function flatness(x, z) {
  const s = lineZ(x) - z, w = Math.min(x - PATCH.x0, PATCH.x1 - x) - 1, n = z - PATCH.z0 - 1;
  return smoothstep(1.2, 4.5, s) * smoothstep(0, 7, w) * smoothstep(0, 7, n);
}
/** How far the ground is let down under the flat of the sheet, out of the way: what he stands on there is the sheet (page.js). */
function under(x, z) { const s = lineZ(x) - z, w = Math.min(x - PATCH.x0, PATCH.x1 - x) - 1, n = z - PATCH.z0 - 1; return 1.2 * smoothstep(4.5, 7, s) * smoothstep(7, 9.5, w) * smoothstep(7, 9.5, n); }
function sdRub(x, z) {
  let d = 1e9; const P = RUB.pts;
  for (let i = 0; i + 1 < P.length; i++) { const ax = P[i][0], az = P[i][1], ex = P[i + 1][0] - ax, ez = P[i + 1][1] - az, t = clamp01(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); }
  return d - RUB.hw;
}
const sdRing = (x, z) => { const d = Math.hypot(x - ISLE.x, z - ISLE.z); return Math.max(ISLE.r - d, d - ISLE.ring); };
/** Metres out from the nearest place rubbed out of the page for good (below 0 in it). done: the causeway has closed. */
export function sdGap(x, z, done) {
  const ra = sdRub(x, z), rb = sdRing(x, z); if (Math.min(ra, rb) > 3) return 3;
  const n = edgeN(x, z), a = ra + n * 0.7; let b = rb + n * 0.45;
  if (done && z > ISLE.z) b = Math.max(b, CAUSEWAY + n * 0.4 - Math.abs(x - ISLE.x));
  return Math.min(3, a, b);
}
/** He stands on the page to a hand past its drawn edge (the edge is ragged; the ground should not be meaner than it looks). */
export const HANG = 0.3;
export const cellAt = (x, z) => ({ i: Math.round((x - ISLE.x) / CELL), j: Math.round((z - ISLE.z) / CELL) });
export const cellPos = (i, j) => ({ x: ISLE.x + i * CELL, z: ISLE.z + j * CELL });
/** A cell of the island that may be drawn on or rubbed out: all of it on the island. */
export const isCell = (i, j) => { const x = (Math.abs(i) + 0.5) * CELL, z = (Math.abs(j) + 0.5) * CELL; return Math.hypot(x, z) < ISLE.r + 1.2; };

/** The patch's own samples of the fields, kept: gap (sdGap, still open), shut (sdGap, the causeway closed), flat, base. */
export const F = { gap: null, shut: null, flat: null, n: 0 };
const alloc = () => { const n = PATCH.nx * PATCH.nz; F.gap = new Float32Array(n).fill(3); F.shut = new Float32Array(n).fill(3); F.flat = new Float32Array(n); };
export const at = (x, z) => Math.round((z - PATCH.z0) / PATCH.st) * PATCH.nx + Math.round((x - PATCH.x0) / PATCH.st);

/** The ground patch (land.js addPatch): the land's own at its edges, coming level with the sheet; let down under it. */
export function patch() {
  return { id: 'blank-page', x0: PATCH.x0, z0: PATCH.z0, x1: PATCH.x1, z1: PATCH.z1, k: PATCH.k,
    height: (x, z, base) => {
      if (!F.gap) alloc(); const o = at(x, z), f = F.flat[o] = flatness(x, z), g = f > 0.2 ? sdGap(x, z, false) : 3;
      F.gap[o] = g; F.shut[o] = g < 3 && Math.abs(x - ISLE.x) < 6 && z > ISLE.z ? sdGap(x, z, true) : g;
      const u = f >= 1 ? under(x, z) : 0;
      return u > 0.5 && (g < 1.2 || Math.hypot(x - ISLE.x, z - ISLE.z) < ISLE.ring) ? LEVEL - DEEP : base + (LEVEL - base) * f - u;
    },
    // where the sheet is flat, or rubbed out, the paper (page.js) is all there is to see
    skip: (x, z) => { const o = at(x - PATCH.st / 2, z - PATCH.st / 2), n = PATCH.nx; return Math.min(F.flat[o], F.flat[o + 1], F.flat[o + n], F.flat[o + n + 1]) >= 1 || Math.min(F.gap[o], F.gap[o + 1], F.gap[o + n], F.gap[o + n + 1]) < -HANG; } };
}

/** The sheet's edge where it is a sheet's edge (west, north, east): points round it, evenly, from the south-west corner to the
 *  south-east, each with the way in from it. Made once. */
export const RIM_C = { x: 705.4, z: -134 };
let _rim = null;
export function rim() {
  if (_rim) return _rim; const R = [], o = (x, z) => inPage(x, z).o, N = 420;
  for (let i = 0; i < N; i++) {
    const a = 0.62 + (Math.PI * 2 - 1.24) * i / (N - 1), dx = Math.sin(a), dz = Math.cos(a); let lo = 20, hi = 75; for (let k = 0; k < 11; k++) { const m = (lo + hi) / 2; if (o(RIM_C.x + dx * m, RIM_C.z + dz * m) > 0) lo = m; else hi = m; }
    const x = RIM_C.x + dx * lo, z = RIM_C.z + dz * lo; if (inPage(x, z).s > 1.2) R.push({ x, z, l: 0, nx: 0, nz: 0 });
  }
  const out = [R[0]]; let l = 0; for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i], L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(L / 0.75)); for (let k = 1; k <= n; k++) { l += L / n; out.push({ x: a.x + (b.x - a.x) * k / n, z: a.z + (b.z - a.z) * k / n, l, nx: 0, nz: 0 }); } }
  out.forEach((q, i) => { const a = out[Math.max(0, i - 2)], b = out[Math.min(out.length - 1, i + 2)], L = Math.hypot(b.x - a.x, b.z - a.z) || 1; q.nx = -(b.z - a.z) / L; q.nz = (b.x - a.x) / L; if (q.nx * (RIM_C.x - q.x) + q.nz * (RIM_C.z - q.z) < 0) { q.nx = -q.nx; q.nz = -q.nz; } });
  return (_rim = out);
}
/** The stones that hold it down: places along the rim, one every eight or ten metres. */
export function weights() { const R = rim(), W = []; let next = 3; for (const q of R) if (q.l >= next) { W.push({ x: q.x + q.nx * 0.55, z: q.z + q.nz * 0.55, l: q.l, k: W.length }); next += 7.4 + 3.4 * noise2(q.l * 0.31, 5); } return W; }
