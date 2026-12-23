// The Drowned Town's shape: where everything stands, as numbers and pure functions (no THREE; the land patch reads it).
//
// A bowl about LAKE's middle, with a town on its north side stepped down it in four terraces to a round court at
// the bottom, and bare rock on its south side. Bearings here are degrees, atan2(z, x): -90 is north, 0 east, 90
// south; `r` is metres from the middle. The town keeps to the arc A0..A1 (west round by the north to the east).
//
//   rim  -74.0   the road comes in, the gutter runs round it, the works stand off it on a causeway (south-east)
//   T1   -76.8   the upper street: drowned to the thigh while the lake is full
//   T2   -79.6   T3 -82.4   T4 -84.6 (goes the whole way round)   the court -86.55
//
// Each terrace's edge is a straight-sided line of masonry (chords between points), so a street has corners.

import { lerp, clamp, clamp01, smoothstep, fbm2, makeRng } from '../../../core/math.js';
import { LAKE, SITES } from '../../plan.js';

export const C = { x: LAKE.x, z: LAKE.z }, D = Math.PI / 180;
export const RIM = SITES.town.y, T1 = -76.8, T2 = -79.6, T3 = -82.4, T4 = -84.6, COURT = -86.55;
export const A0 = -196, A1 = -14;
/** The keeper's ground: the court, to the foot of its wall. */
export const COURT_R = 15.5, ARENA_R = 14.4;

/** (bearing, metres out) to [x, z]; with lx metres round (toward greater bearings), lz metres in. */
export const at = (a, r, lx = 0, lz = 0) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [C.x + c * (r - lz) - s * lx, C.z + s * (r - lz) + c * lx]; };
/** The yaw (rect's, BoxShape's) there: its local x runs round, its local z in to the middle. */
export const yawAt = (a) => Math.atan2(-Math.cos(a * D), -Math.sin(a * D));
/** Bearing and distance of a point; the bearing in (-206, 154], so the town's arc is one run. */
export const polar = (x, z) => { let a = Math.atan2(z - C.z, x - C.x) / D; if (a > 154) a -= 360; _p.a = a; _p.r = Math.hypot(x - C.x, z - C.z); return _p; };
const _p = { a: 0, r: 0 };

// ---- the terraces' edges
const N = 9, rng = makeRng(4402);
const VERT = (base, jit) => { const out = []; for (let i = 0; i <= N; i++) out.push(base + (i && i < N ? rng.range(-jit, jit) : 0)); return out; };
/** Edge k (0: the rim over T1, 1: T1 over T2, 2: T2 over T3, 3: T3 over T4): its corners' distances. */
export const EDGE = [VERT(46, 0.7), VERT(37, 0.7), VERT(28.5, 0.6), VERT(21, 0.3)];
export const EDGE_TOP = [RIM, T1, T2, T3], EDGE_BOT = [T1, T2, T3, T4];
export const cornerA = (i) => lerp(A0, A1, i / N);
export const CORNERS = N;
/** How far out edge k lies at bearing a (the town's arc). */
export function edgeR(k, a) {
  const q = clamp((a - A0) / (A1 - A0) * N, 0, N - 1e-6), i = Math.floor(q), a0 = cornerA(i), a1 = cornerA(i + 1), p = EDGE[k][i], s = EDGE[k][i + 1];
  a = clamp(a, a0, a1);
  return p * s * Math.sin((a1 - a0) * D) / (p * Math.sin((a - a0) * D) + s * Math.sin((a1 - a) * D));
}

// ---- the stairs. Each goes in from an edge and down: a (bearing), k (edge; 4: the court's), w half width, n treads
export const STAIRS = [
  { a: -118, k: 0 }, { a: -45, k: 0 }, { a: -180, k: 0 },
  { a: -100, k: 1 }, { a: -165, k: 1 }, { a: -20, k: 1 },
  { a: -128, k: 2 }, { a: -32, k: 2 }, { a: -174, k: 2 },
  { a: -85, k: 3 }, { a: -160, k: 3 },
  { a: -115, k: 4, w: 1.6 }, { a: -2, k: 4, w: 1.6 },
];
for (const S of STAIRS) {
  S.w = S.w || 1.25; const court = S.k === 4;
  S.top = court ? T4 : EDGE_TOP[S.k]; S.bot = court ? COURT : EDGE_BOT[S.k]; S.r = (court ? COURT_R : edgeR(S.k, S.a)) - 0.62;
  S.n = Math.round((S.top - S.bot) / 0.27); S.run = 0.4; S.len = S.n * S.run;
}

// ---- the tower: a drum with a stair wound round its outside, from the third terrace to its head
export const TOWER = { a: -62, d: 20.6, r: 2.45, out: 1.45, base: T3, top: -69.0, steps: 54 };
{ const [x, z] = at(TOWER.a, TOWER.d); TOWER.x = x; TOWER.z = z; TOWER.turn = 1.13 * Math.PI * 2; TOWER.a0 = Math.atan2(z - C.z, x - C.x) - 0.35; }   // (the first tread faces out over the third terrace)
export const towerStep = (i) => { const a = TOWER.a0 + TOWER.turn * (i + 0.5) / TOWER.steps, y = lerp(TOWER.base, TOWER.top, (i + 1) / TOWER.steps); return { a, y }; };

// ---- the works: a block of masonry standing in the lake at the end of a causeway, its gate's mouth on the court
export const WORKS = { a: 65, r: 21.6, hx: 3.3, hz: 3.3, deck: -73.8, mouthW: 1.7, mouthH: 2.9 };
WORKS.yaw = yawAt(WORKS.a);
{ const [x, z] = at(WORKS.a, WORKS.r); WORKS.x = x; WORKS.z = z; }
export const CAUSEWAY = { r0: WORKS.r + WORKS.hz - 0.1, r1: 48.5, hw: 1.5, y: WORKS.deck, piers: [30.5, 37, 43] };
/** A point by the works: lx metres round, lz metres in from its middle. */
export const worksAt = (lx, lz) => at(WORKS.a, WORKS.r, lx, lz);

// ---- the gutter: from the spring by the road, round the rim to the causeway, and out along it to the trough
export const SPRING = { x: 723.2, z: 110.2 };
export const BREACH = { a: 14, half: 5.2 };                       // where the bank has slipped: the gutter goes over on piers
export const GUTTER_OUT = 1.75;                                   // metres out from the rim's edge
const rimEdge = (a) => (a <= A1 ? edgeR(0, a) : 46 + 0.6 * Math.sin((a - A1) * 0.09));
export const GUTTER = (() => {
  const P = [], push = (x, z) => { const q = P[P.length - 1]; P.push({ x, z, s: q ? q.s + Math.hypot(x - q.x, z - q.z) : 0 }); };
  const a0 = -106, ring = (a) => at(a, rimEdge(a) + GUTTER_OUT);
  const [jx, jz] = ring(a0);
  for (let i = 0; i <= 6; i++) push(lerp(SPRING.x, jx, i / 6), lerp(SPRING.z, jz, i / 6));
  for (let a = a0 + 2; a <= WORKS.a - 3.2; a += 2) { const [x, z] = ring(a); push(x, z); }
  const side = -(CAUSEWAY.hw + 0.32);                             // along the causeway's near side
  for (let r = 46.6; r > WORKS.r + 3.4; r -= 2) { const [x, z] = at(WORKS.a, r, side); push(x, z); }
  { const [x, z] = at(WORKS.a, WORKS.r + 2.15, side - 0.45); push(x, z); } { const [x, z] = at(WORKS.a, WORKS.r + 1.15, -WORKS.hx - 0.72); push(x, z); }
  return P;
})();
export const GUTTER_L = GUTTER[GUTTER.length - 1].s;
export function gutterAt(s) {
  let i = 0; while (i < GUTTER.length - 2 && GUTTER[i + 1].s < s) i++;
  const p = GUTTER[i], q = GUTTER[i + 1], L = q.s - p.s || 1, t = clamp01((s - p.s) / L);
  return { x: lerp(p.x, q.x, t), z: lerp(p.z, q.z, t), ux: (q.x - p.x) / L, uz: (q.z - p.z) / L };
}
const nearS = (x, z) => { let b = 1e9, bs = 0; for (const p of GUTTER) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < b) { b = d; bs = p.s; } } return bs; };
/** The boards in it: each stands across the run (0) and turns the water out over the lip beside it, till it is moved. */
export const BOARDS = [-97, BREACH.a, 58].map((a, i) => { const [x, z] = at(a, rimEdge(a) + GUTTER_OUT), s = nearS(x, z), q = gutterAt(s); return { i, a, s, x: q.x, z: q.z, ux: q.ux, uz: q.uz }; });

// ---- the plots: what stands against each terrace's back wall, between its stairs
/** kind: 'house' shut, roofed; 'open' roofless, walked into; 'yard' low walls. id: what it was (things.js). */
export const PLOTS = [];
{
  const back = [0, 1, 2], DEPTH = [4.2, 4.0, 3.8], lay = (k, from, to, items) => {
    const mid = (a) => edgeR(back[k], a) - 0.7 - DEPTH[k] / 2, L = (to - from) * D * mid((from + to) / 2), W = items.reduce((s, q) => s + q[1], 0), gap = (L - W) / (items.length + 1);
    let p = gap; for (const [kind, w, id] of items) { const a = from + (p + w / 2) / L * (to - from); PLOTS.push({ k, kind, w, d: DEPTH[k], a, r: edgeR(back[k], a) - 0.7, y: EDGE_BOT[k], id: id || '', i: PLOTS.length }); p += w + gap; }
  };
  lay(0, -195, -183, [['house', 6]]);
  lay(0, -177, -121, [['house', 5.6], ['open', 6.4, 'jars'], ['house', 5.2], ['yard', 4.4, 'garden'], ['house', 6], ['house', 5]]);
  lay(0, -114.6, -48, [['yard', 5, 'bench'], ['house', 5.6], ['open', 6.6, 'loom'], ['house', 5.2], ['house', 6], ['open', 6, 'store'], ['house', 5.4]]);
  lay(0, -42, -15, [['house', 5.4], ['yard', 4, 'garden'], ['house', 5.8]]);
  lay(1, -195, -169, [['house', 5.4], ['open', 6, 'store']]);
  lay(1, -161, -104, [['open', 7, 'potter'], ['house', 5.2], ['house', 5.6], ['open', 6, 'halved'], ['house', 5.2]]);
  lay(1, -96, -24.5, [['house', 5.4], ['open', 6.8, 'home'], ['house', 5], ['house', 5.6], ['yard', 4.2, 'garden'], ['house', 5.4]]);
  lay(2, -170, -132.5, [['house', 4.6], ['open', 5.4, 'bath'], ['house', 4]]);
  lay(2, -123.5, -90, [['open', 5.6, 'bake'], ['house', 4.6]]);
  lay(2, -50, -37, [['house', 4.6]]);
}

// ------------------------------------------------------------------ the ground
/** The bare side of the bowl: a beach under the rim, a bank of rock, a long slope of silt to the lowest terrace. */
function bare(a, r) {
  const n = fbm2(Math.cos(a * D) * 5 + 3, Math.sin(a * D) * 5 - 1, 3) - 0.5, q = r + n * 2.6 * smoothstep(23, 30, r) * (1 - smoothstep(44, 48, r));
  if (q > 46) return RIM;
  if (q > 40.4) return lerp(-77.35, RIM, smoothstep(40.2, 46, q) * 0.4 + 0.6 * (q - 40.4) / 5.6);
  if (q > 38.2) return lerp(-82.4, -77.35, smoothstep(38.2, 40.4, q));
  return lerp(T4, -82.4, clamp01((q - 23) / 15.2));
}
/** How much a point belongs to the town's arc (1) or the bare rock (0). */
export const inTown = (a) => smoothstep(A0 - 1.4, A0, a) * (1 - smoothstep(A1, A1 + 1.6, a));
function terraces(a, r) {
  if (r > edgeR(0, a)) return RIM; if (r > edgeR(1, a)) return T1; if (r > edgeR(2, a)) return T2; if (r > edgeR(3, a)) return T3; return T4;
}
/** The town's ground at (x, z); `base`: the land's own there. */
export function height(x, z, base) {
  const { a, r } = polar(x, z);
  if (r > 57) return base;
  if (r < COURT_R) return COURT - 0.05;
  // the gate's channel, cut through the lowest terrace under the works
  { const dx = x - C.x, dz = z - C.z, c = Math.cos(WORKS.a * D), s = Math.sin(WORKS.a * D), out = dx * c + dz * s, lat = -dx * s + dz * c; if (Math.abs(lat) < WORKS.mouthW + 0.25 && out > 0 && out < WORKS.r + 2.6) return COURT - 0.05; }
  const k = inTown(a); let h = k > 0.5 ? terraces(a, r) : bare(a, r);
  if (k > 0 && k < 1) h = lerp(bare(a, r), terraces(clamp(a, A0, A1), r), k);
  // where the bank has slipped away under the gutter
  { const d = Math.abs(a - BREACH.a) * D * r, w = 1 - smoothstep(BREACH.half - 1.7, BREACH.half, d + (fbm2(x * 0.4, z * 0.4, 2) - 0.5) * 1.4); if (w > 0 && r > 41) h = lerp(h, Math.min(h, lerp(-76.7, RIM, smoothstep(43.5, 52.5, r))), w); }
  return r > 50 ? lerp(h, base, smoothstep(50, 56, r)) : h;
}
/** Where the ground is trodden (0..1): the streets, the way in. */
export function mask(x, z) {
  const { a, r } = polar(x, z); if (r > 52) return 0;
  if (r > 46) return a < -90 && a > -125 ? 0.4 : 0.22;
  return inTown(a) > 0.5 ? 0.3 : 0;
}
/** Every cell the town draws itself (ground.js), not the land's chunks. */
export const own = (x, z) => Math.hypot(x - C.x, z - C.z) < 49.4;
