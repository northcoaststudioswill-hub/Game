// The cliff round the edge of the country: what he comes to when he walks out as far as the land goes. Its foot runs
// along plan.js rimRuns in buttresses and bays, each bay stopped by rock and not by nothing; behind it the ground goes on
// up (height.js). It is built in lengths, as he comes near each; the whole of it stands in the far mesh besides.

import { lerp, clamp, smoothstep, noise2, fbm2 } from '../../core/math.js';
import { landField } from '../height.js';
import { rimRuns, rimWander } from './plan.js';
import { face, chain, boulder } from './rock.js';

const LEN = 64, SEG = 1.35;
let _P = null;
const runs = () => _P || (_P = rimRuns(SEG).map((R) => { for (const p of R) { const w = rimWander(p.x, p.z, p.t, noise2); p.x += p.nx * w; p.z += p.nz * w; } const n = R.length; return R.map((p, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { ...p, nx: (b.z - a.z) / l, nz: -(b.x - a.x) / l }; }); }));
/** How high it stands at t: steps down and up in whole beds, and to nothing at each run's ends. */
const high = (p) => (6 + 7.5 * smoothstep(0.3, 0.75, noise2(p.t * 0.021 + 11, 3.3)) + 1.8 * Math.floor(3 * noise2(p.t * 0.07, 8.8)) / 3) * lerp(0.3, 1, smoothstep(3, 30, p.end));
/** The lengths: { x, z, r, run, i0, i1 }. */
export function lengths() {
  const out = [];
  runs().forEach((R, run) => { const n = Math.ceil(R.length / Math.max(1, Math.round(R.length * SEG / LEN))); for (let i = 0; i < R.length - 2; i += n) { const i1 = Math.min(R.length - 1, i + n), a = R[i], b = R[i1], m = R[(i + i1) >> 1]; out.push({ x: m.x, z: m.z, r: Math.max(Math.hypot(a.x - m.x, a.z - m.z), Math.hypot(b.x - m.x, b.z - m.z)), run, i0: i, i1 }); } });
  return out;
}
export function* rim(B, S) {
  const R = runs()[S.run], st = B.far ? 7 : 1, pts = [];
  for (let i = S.i0; ; i = Math.min(S.i1, i + st)) { const p = R[i], g = B.y(p.x, p.z); pts.push({ x: p.x, z: p.z, nx: p.nx, nz: p.nz, top: g + high(p), bot: g - 0.9 }); if (i >= S.i1) break; }
  const ground = B.far ? landField : B.y;
  B.stone.push(face(B.strata, pts, {
    amp: 0.44, erosion: 0.8, freq: 0.14, fracture: 0.5, minBed: B.far ? 3.4 : 0.9, batter: 1.3, seed: 91, back: B.far ? [3, 9] : [1.0, 3.2, 6, 9.5],
    // (the top goes back to meet the ground rising behind it)
    capY: (x, z, b, p) => { const g = ground(x, z), k = smoothstep(0, 9.5, b); return k >= 0.99 ? Math.min(g - 0.5, p.top + 1) : lerp(p.top, Math.max(g, p.top - 2) + 0.4, k) + 0.6 * (fbm2(x * 0.3, z * 0.3, 2) - 0.5) * (1 - k); },
  }));
  yield;
  if (B.far) return;
  chain(B.C, pts, { th: 3.4, step: 2, walkable: false, climbable: false, lift: 3, tag: 'low-rim' });
  // what has fallen from it lies along its foot, in heaps
  let k = 0; for (let i = 3; i < pts.length - 3; i++) {
    const p = pts[i], q = noise2(p.x * 0.09 + 5, p.z * 0.09 - 2), s = 300 + ((S.i0 + i) % 97); if (q < 0.56 || noise2(i * 7.7, S.i0) < 0.45) continue;
    const r = 0.35 + 1.3 * noise2(i * 3.3, S.i0 * 0.7) * smoothstep(0.52, 0.8, q), o = 0.7 + r * 0.8 + 1.6 * noise2(i * 5.1, 1), x = p.x + p.nx * o, z = p.z + p.nz * o, y = B.y(x, z);
    B.stone.push(boulder(B.strata, x, y, z, r, s)); if (r > 0.45) B.C.addCylinder({ x, z, r: r * 0.95, y0: y - 1, y1: y + r * 1.2, climbable: false, tag: 'low-rim' });
    if (++k % 3 === 0) yield;
  }
  void clamp;
}
