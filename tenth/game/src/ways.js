// THE HIGH LINE (Ivo). From one summit to the next there are two ways: down into the valley and up again, or along a ridge that never goes down.
// The ridge is not strewn, it is laid: ways() runs over the mountain itself with JUNO's numbers, leap after leap, and lets the rock fall away wherever a clean foot comes down. So it gives to him who lands clean, and to nobody else.
// It is a few metres wide, narrower every time, and later it has notches. Who misses rolls down the flank and is where everybody runs; he loses nothing but the height.
// Pure numbers, no picture: ways(summits, valley, bare) -> { list, lift(x, z, y), at(x, z) = [way, metres along it, metres beside it], on(x, z, m) }. hill.js lays it over its own ground.
import { T } from './foot.js';
const ss = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * t * (t * (t * 6 - 15) + 10); };
//        towards summit n + 1, side, how far out, where it leaves the valley behind summit n, speed he brings, how long he holds, how much the backs swing (slope), half width, notches: [behind which back, depth]
export const PLAN = [
  { n: 1, off: 9, out: 46, at: 46, drop: 16, v: 31, hold: .26, steep: .18, half: 4.8, cuts: [] },
  { n: 3, off: 9, out: 48, at: 46, drop: 16, v: 31, hold: .26, steep: .18, half: 4.2, cuts: [] },
  { n: 5, off: 10, out: 50, at: 46, drop: 16, v: 31, hold: .26, steep: .18, half: 3.6, cuts: [[3, 5]] },
  { n: 7, off: 10, out: 52, at: 46, drop: 16, v: 31, hold: .26, steep: .18, half: 3.0, cuts: [[1, 5], [3, 5], [5, 5]] },
];
export function ways(summits, valley, bare, plan = PLAN) {
  const list = plan.map(p => { const b = summits[p.n + 1], z0 = summits[p.n].z - p.at, side = (() => { let q = 0; for (let k = 1; k < 20; k++) { const z = z0 + (b.z - z0) * k / 20; q += valley(z) - (summits[p.n].x + (b.x - summits[p.n].x) * k / 20); } return q > 0 ? -1 : 1; })(), /* on the side the valley leaves free */ L = z0 - b.z, A = summits[p.n], a = { x: A.x + side * p.off, z: z0 }, W = { ...p, side, a, b, L, stones: [],
      x: z => { const t = (z0 - z) / L, k = t < 0 ? 0 : t > 1 ? 1 : t, m = ss(Math.min(1, k / .78)); return a.x + (b.x - a.x) * k * k * (3 - 2 * k) + side * p.out * Math.sin(Math.PI * k ** .9) ** 1.3; } };
    a.y = A.y - p.drop; let d = -p.at, y = A.y, v = p.v; /* the first leap is the one from the fire itself */ const y0 = a.y, fall = (y0 - b.y) / L, base = W.base = q => q < 0 ? y0 - q * .30 : y0 - fall * q;
    for (let k = 0; k < 24; k++) { let vy = T.lift + Math.min(3.2, v * .07), q = d, h = y, t = 0; while (t < 3) { vy -= T.g * (t < p.hold && vy > 0 ? T.floaty : 1) / 240; v *= 1 - T.thin * v / 240; q += v / 240; h += vy / 240; t += 1 / 240; if (vy < 0 && q > 4 && h <= base(q)) break; }
      if (q > L - 12) break; W.stones.push({ d: q, y: h, v, t }); v = Math.min(T.max, v * T.keep + p.steep * -vy * T.feel + p.steep * T.g * .10 + T.push / (1 + v / 11)); d = q; y = h; }
    return W; });
  const side = (e, k = 2.6) => e <= 0 ? 0 : e < 2 ? e * e * .2 : .8 + (e - 2) * k;
  // the crest: even fall from the valley's lip to the summit, and on it backs, one for every landing, steepest where he comes down
  const crest = (w, d) => { const B = w.stones; let k = -1; while (k < B.length - 1 && d > B[k + 1].d) k++; const a = k < 0 ? B[0].d - (B[1].d - B[0].d) : B[k].d, b = k + 1 < B.length ? B[k + 1].d : a + (k > 0 ? a - B[k - 1].d : 60), l = b - a, u = (d - a) / l, in0 = Math.max(0, Math.min(1, d / 26)), out = Math.min(1, (w.L - d) / 40); let y = w.base(d) - Math.sin(u * Math.PI * 2) * w.steep * l / 6.2832 * Math.max(0, in0) * Math.max(0, out);
    for (const [n, deep] of w.cuts) if (n === k) { const q = Math.abs(u - .60); if (q < .20) y -= deep * ss(1 - q / .20); } return y; };
  // once worked out, then only looked up: the ground asks this for every point of every tile. A metre a step, straight lines between
  for (const w of list) { const n = Math.ceil(w.L + 40), X = new Float64Array(n + 2), Y = new Float64Array(n + 2); for (let i = 0; i < n + 2; i++) { X[i] = w.x(w.a.z + 36 - i); Y[i] = crest(w, i - 36); } w.X = X; w.Y = Y; }
  const wide = (w, d) => w.half + 6 * (1 - ss((d + 10) / 110));
  let D = 0, L = 0, Q = 0, W = null; const find = (x, z) => { for (const w of list) if (z < w.a.z + 34 && z > w.b.z + 4) { D = w.a.z - z; const q = D + 36, i = q | 0, f = q - i, l = Math.abs(x - (w.X[i] + (w.X[i + 1] - w.X[i]) * f)); if (l >= 60) return false; L = l; Q = q; W = w; return true; } return false; };
  return { list, at: (x, z) => find(x, z) ? [W, D, L] : null, on: (x, z, m = 6) => find(x, z) && L < wide(W, D) + m, lift(x, z, y) { if (!find(x, z)) return y; const i = Q | 0, h = W.Y[i] + (W.Y[i + 1] - W.Y[i]) * (Q - i) - side(L - wide(W, D), .8 + 1.8 * ss((D - 10) / 60) * ss((W.L - D - 70) / 70)); /* a funnel where it leaves the fire, and soft where it meets the next climb */ return h > y ? h : y; } };
}
