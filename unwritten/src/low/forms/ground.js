// The ground the forms make: the dry bed (plan.js WASH) and the brow. No THREE in here: the patches land.js draws and
// he stands on (Forms.patches), and what the rock's builders ask of it.
//
// The bed is cut the way water cuts one: on the outside of a bend it stands against a wall, on the inside it has left
// a slope, so there is a way up out of it at every bend. Where a wall stands, the ground steps up a little behind the
// wall's face (scenery: wash.js), and the face and its cap cover the step.

import { lerp, clamp, clamp01, smoothstep, fbm2, noise2 } from '../../core/math.js';
import { landField, lowField } from '../height.js';
import { WASH, PATCHES, MARKS, roadOut } from './plan.js';

/** The step behind a face: starts this far behind it, done a sample later. */
export const BACK = 0.95;
/** s metres past the step, the ground is still a little down, level, and then comes up to the land gently: he walks over
 *  it on the wall's own top (3 m deep: TOP), and is never on ground so steep beside him that he cannot go on inland. */
const shelf = (base, s) => base - 0.65 * (1 - clamp01((s - 1.0) / 0.85));
export const TOP = 3.0;
const STEP = 1.4, BANK = 6.6;
let _line = null;
/** The bed's middle line, sampled: { x, z, tx, tz (downstream), s, hw, dep, land, floor, cut: [left, right] (0 a slope .. 1 a wall) }. */
export function washLine() {
  if (_line) return _line;
  const Q = WASH.pts, P = [], g = (i) => Q[clamp(i, 0, Q.length - 1)];
  for (let i = 0; i < Q.length - 1; i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / STEP));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, cr = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3);
      P.push({ x: cr(0), z: cr(1), hw: lerp(b[2], c[2], t), dep: lerp(b[3], c[3], smoothstep(0, 1, t)) });
    }
  }
  { const e = Q[Q.length - 1]; P.push({ x: e[0], z: e[1], hw: e[2], dep: e[3] }); }
  const n = P.length, raw = P.map((p) => landField(p.x, p.z)); let s = 0;
  for (let i = 0; i < n; i++) {
    const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l; if (i) s += Math.hypot(p.x - a.x, p.z - a.z); p.s = s;
    let h = 0, w = 0; for (let j = -7; j <= 7; j++) { const k = 8 - Math.abs(j); h += raw[clamp(i + j, 0, n - 1)] * k; w += k; }
    p.land = h / w; p.dep *= smoothstep(4.2, 14, roadOut(p.x, p.z)); p.floor = p.land - p.dep;
  }
  for (let i = 0; i < n; i++) {
    // how it bends here: which side the water leaned on
    const a = P[Math.max(0, i - 3)], b = P[Math.min(n - 1, i + 3)], k = (a.tx * b.tz - a.tz * b.tx) / Math.max(1, b.s - a.s);
    const w = (noise2(P[i].s * 0.09, 3.3) - 0.5) * 0.05;
    // (+ side is the right hand of the way down: n = (-tz, tx))
    P[i].cut = [smoothstep(-0.035, 0.05, k + w), smoothstep(-0.035, 0.05, -k + w)];
    if (i < 8) { const q = 1 - i / 8; P[i].cut[0] = Math.max(P[i].cut[0], q); P[i].cut[1] = Math.max(P[i].cut[1], q); }   // round the pool: walls
  }
  for (const side of [0, 1]) { const c = P.map((p) => p.cut[side]); for (let i = 0; i < n; i++) { let h = 0, w = 0; for (let j = -3; j <= 3; j++) { const k = 4 - Math.abs(j); h += c[clamp(i + j, 0, n - 1)] * k; w += k; } P[i].cut[side] = h / w; } }
  return (_line = P);
}
/** Where a side's wall stands, metres out from the edge of the floor: at the floor's edge where it is all wall. */
export const wallOut = (cut) => lerp(BANK, 0.25, cut);
/** The ground at the foot of a side's wall (the slope below it), given the land behind. */
export const footY = (floor, land, cut) => lerp(land, floor + 0.16, cut);

/** The hollow under the falls' lip: from the pool's middle back along -t. a0: the pool's edge there; a1: its back; w: half width. */
export const LIP = { a0: 6.2, a1: 11.2, w: 3.5, roof: 2.9 };
const _q = { d: 1e9, p: 0, i: 0, f: 0, back: false };
/** The nearest of the bed's line to (x, z). */
export function washAt(x, z) {
  const L = washLine(); let bd = 1e9, bi = 0, bf = 0;
  for (let i = 0; i + 1 < L.length; i++) {
    const a = L[i], b = L[i + 1], ex = b.x - a.x, ez = b.z - a.z, f = clamp01(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez)), dx = x - a.x - ex * f, dz = z - a.z - ez * f, d = dx * dx + dz * dz;
    if (d < bd) { bd = d; bi = i; bf = f; }
  }
  const a = L[bi], b = L[bi + 1], d = Math.sqrt(bd);
  _q.d = d; _q.i = bi; _q.f = bf; _q.p = d * Math.sign((x - lerp(a.x, b.x, bf)) * -a.tz + (z - lerp(a.z, b.z, bf)) * a.tx || 1); _q.back = bi === 0 && bf === 0;
  return _q;
}
/** The ground with the bed cut in it. base: the land's own height here. */
export function washField(x, z, base) {
  const L = washLine(), q = washAt(x, z); if (q.d > 24) return base;
  const a = L[q.i], b = L[q.i + 1], hw = lerp(a.hw, b.hw, q.f), floor = lerp(a.floor, b.floor, q.f), dep = lerp(a.dep, b.dep, q.f);
  if (dep < 0.03) return base;
  const side = q.p > 0 ? 1 : 0;
  let h;
  const bed = (o) => floor + 0.16 * smoothstep(-0.6, 1, o) + 0.22 * (fbm2(x * 0.32, z * 0.32, 2) - 0.5);
  if (q.back) {
    // behind the pool's middle: walls all round, and the hollow under the lip
    const dx = x - a.x, dz = z - a.z, al = -(dx * a.tx + dz * a.tz), la = dx * -a.tz + dz * a.tx, o = q.d - hw - 0.25;
    const inLip = al > 0 && al < LIP.a1 + BACK * 0.4 && Math.abs(la) < LIP.w + BACK * 0.4;
    const past = Math.min(o - BACK, al > 0 ? Math.max(al - LIP.a1 - BACK * 0.4, Math.abs(la) - LIP.w - BACK * 0.4) : 1e9), low = bed(Math.min(0.6, o / hw));
    h = o < BACK || inLip ? low : Math.max(low, shelf(base, past));
  } else {
    const cut = lerp(a.cut[side], b.cut[side], q.f), w = wallOut(cut), o = Math.abs(q.p) - hw;
    if (o < 0) h = Math.min(base, bed(o / hw));
    else if (o < w + BACK) { const t = clamp01(o / w), f = footY(floor, base, cut); h = lerp(bed(0), Math.min(base, f), t * 0.6 + 0.4 * t * t * (3 - 2 * t)); }
    else h = Math.max(Math.min(base, footY(floor, base, cut)), shelf(base, o - w - BACK));
  }
  // (on the roads and beside them the land is as it was)
  const m = Math.min(smoothstep(0.02, 0.6, dep), dep > 3 ? 1 : smoothstep(3.6, 5.6, roadOut(x, z)));
  return lerp(base, h, m);
}

// ------------------------------------------------------------------ the brow
/** The cliff over the Sleeping Rows: y its top; its edge (north) an arc; it falls away to the land at its ends and south. */
export const BROW = { x: MARKS.brow.x, y: -61.4, z: 184.5, half: 13, fade: 13 };
/** The edge's z at x: a blunt prow. */
export const browEdge = (x) => { const u = (x - BROW.x) / BROW.half; return BROW.z + 2.6 * u * u + 1.0 * (noise2(x * 0.21, 9.2) - 0.5); };
/** How much of the brow there is at (x, z) if it is behind the edge: 0 the land .. 1 its flat top. */
const browK = (x, z) => (1 - smoothstep(BROW.half - 4, BROW.half + BROW.fade - 3, Math.abs(x - BROW.x))) * (1 - smoothstep(196, 212, z) * 0.999);
/** The brow's ground behind its edge. */
export const browTop = (x, z, base) => { const k = browK(x, z); return lerp(base, Math.max(base, BROW.y + 0.5 * (fbm2(x * 0.16, z * 0.16, 2) - 0.5)), k); };
export function browField(x, z, base) {
  const e = browEdge(x), o = z - e, foot = base - 0.5 * smoothstep(-9, -1, o) * (1 - smoothstep(14, 24, Math.abs(x - BROW.x)));
  return o < BACK ? foot : Math.max(foot, shelf(browTop(x, z, base), o - BACK));
}

/** The pan: level, a hand lower than what is round it, where the last of the water stood. */
function panField(x, z, base) {
  const P = WASH.pan, h = washField(x, z, base), d = Math.hypot(x - P.x, (z - P.z) / 0.82) + 1.6 * (noise2(x * 0.25, z * 0.25) - 0.5);
  return lerp(P.y - 0.05 * smoothstep(9, 0, d), h, smoothstep(P.r * 0.86, P.r * 1.2, d));
}

/** What land.js is given (Forms.patches). */
export function patches() {
  return PATCHES.map((p) => ({ ...p, k: 2, height: p.id === 'brow' ? browField : p.id === 'pan' ? panField : washField, wet: p.id === 'brow' ? null : washWet, mask: p.id === 'brow' ? null : washWorn, kind: p.id === 'brow' ? null : washKind }));
}
/** The bed is darker in its middle, where the last water lay; under the falls most of all. */
function washWet(x, z) { const L = washLine(), q = washAt(x, z), a = L[q.i], o = q.d - a.hw * 0.62; if (o > 1.4 || a.dep < 1) return 0; return 0.42 * (1 - smoothstep(-1.2, 1.4, o + noise2(x * 0.5, z * 0.5) * 1.4)) + (q.i < 8 ? 0.4 * smoothstep(8, 1, q.d + (q.back ? 0 : q.i)) : 0); }
/** And pale along its edges: sand the water dropped. */
function washWorn(x, z) { const L = washLine(), q = washAt(x, z), a = L[q.i], o = q.d - a.hw; if (a.dep < 0.6) return 0; return 0.34 * smoothstep(-2.2, -0.6, o) * (1 - smoothstep(-0.2, 1.6, o)); }
/** What lies in it: gravel where the water ran quick (the outsides of its bends, below the falls), clay in plates where the
 *  last of it stood; and the pan at its end. */
export function washKind(x, z, o) {
  const P = WASH.pan, dp = Math.hypot(x - P.x, (z - P.z) / 0.82); if (dp < P.r * 1.16) { o.pan = Math.max(o.pan, smoothstep(P.r * 1.16, P.r * 0.9, dp)); o.lag *= 0.3; return; }
  const L = washLine(), q = washAt(x, z), a = L[q.i], u = q.d - a.hw; if (a.dep < 0.8 || u > 5) return;
  const inn = smoothstep(1.2, -0.4, u), side = q.p > 0 ? 1 : 0, n = noise2(x * 0.24 + 9, z * 0.24), pool = noise2(q.i * 0.13, 5.5);
  const pan = inn * smoothstep(0.56, 0.66, pool * 0.7 + n * 0.3) * smoothstep(0.2, -1.2, u + 1);
  o.pan = Math.max(o.pan * (1 - inn), pan); o.lag = Math.max(o.lag * (1 - inn), inn * (1 - pan) * (0.3 + 0.5 * a.cut[side] * smoothstep(-2.6, -0.4, u) + 0.45 * smoothstep(0.52, 0.7, n)), 0.75 * smoothstep(5, 0.5, u) * smoothstep(-0.6, 0.4, u) * a.cut[side]);
}
export { lowField };
