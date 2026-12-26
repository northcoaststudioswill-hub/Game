// THE GREEN (Nia). No three.js in here: it runs in node. A field over the country that spreads from cell to cell where the ground is damp and dies slowly where it is dry.
// W is G.world: {size, height(x, z), water(x, z), wet(x, z)}. Time is world time in seconds; a night is only a lot of it.
export const N = 256;
export const hash = (x, y = 0, s = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b; };
export const RATE = { grow: 1 / 260, spread: 1 / 1500, die: 1 / 4200, farm: 1 / 700 };
export function createGreen(W, seed = 7) {
  const C = W.size / N, H = W.size / 2, g = new Float32Array(N * N), farm = new Float32Array(N * N), want = new Float32Array(N * N), wet = new Float32Array(N * N), deep = new Float32Array(N * N), hy = new Float32Array(N * N), slope = new Float32Array(N * N), dry = new Float32Array(N * N), people = new Float32Array(N * N), data = new Uint8Array(N * N * 4), rowT = new Float64Array(N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) dry[j * N + i] = .03 + .17 * ss(.45, .8, noise(i / 9, j / 9, seed));   // the hard yellow grass that needs nobody
  let t = 0, row = 0, total = 0, sum = 0, first = true;
  const at = (a, x, z) => { const u = (x + H) / C - .5, v = (z + H) / C - .5, i = Math.min(N - 2, Math.max(0, Math.floor(u))), j = Math.min(N - 2, Math.max(0, Math.floor(v))), p = Math.min(1, Math.max(0, u - i)), q = Math.min(1, Math.max(0, v - j)), k = j * N + i; return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + N] * (1 - p) + a[k + N + 1] * p) * q; };
  const fast = !!W.hAt; function rowStep(j) {
    const dt = Math.min(240, t - rowT[j]), z = (j + .5) * C - H, a = 1 - Math.exp(-dt * RATE.die), e = dt * RATE.farm; rowT[j] = t;
    for (let i = 0; i < N; i++) {
      const k = j * N + i, x = (i + .5) * C - H, y = fast ? W.hAt(i, j) : W.height(x, z), d = fast ? W.dAt(i, j) : W.water(x, z), w = W.wet(x, z); hy[k] = y; deep[k] = d; wet[k] = w;
      const s = slope[k] = i && j ? Math.hypot(y - hy[k - 1], y - hy[k - N]) / C : 0, snow = W.snow ? W.snow(x, z) : ss(180, 270, y);
      const cap = d > .5 ? 0 : Math.max(dry[k], ss(.06, .5, w) * (1 - ss(.35, .75, s)) * (.78 + .3 * dry[k] * 5)) * (1 - snow); let v = g[k];
      const n = ((i ? g[k - 1] : v) + (i < N - 1 ? g[k + 1] : v) + (j ? g[k - N] : v) + (j < N - 1 ? g[k + N] : v)) / 4;
      if (v < cap) { if (w > .55 && v < .05) v += (.05 - v) * Math.min(1, dt / 90); v += Math.max(0, n - v) * Math.min(.6, dt * RATE.spread * 4); v = cap / (1 + Math.max(0, cap / Math.max(v, 1e-4) - 1) * Math.exp(-dt * RATE.grow * cap)); } else v += (cap - v) * a;
      g[k] = v; sum += v; const f = Math.min(want[k], ss(.25, .5, v)) * (d > .15 ? 0 : 1); farm[k] += (f - farm[k]) * Math.min(1, e);
      const o = k * 4; data[o] = Math.min(255, d * 85); data[o + 1] = Math.min(255, v * 255); data[o + 2] = farm[k] * 255; data[o + 3] = Math.min(255, people[k] * 255);
    }
  }
  const S = {
    N, C, g, farm, wet, deep, slope, hy, data, people, version: 0, get total() { return total; }, get t() { return t; }, row: j => rowStep(j),
    // rows: how many rows this call may do. By day a few, by night a quarter of the country
    step(dt, rows) { t += dt; for (let i = 0; i < rows; i++) { rowStep(row); if (++row === N) { row = 0; total = sum / (N * N); sum = 0; S.version++; } } },
    settle(sec, d = 60) { for (let q = 0; q < sec; q += d) { t += d; for (let j = 0; j < N; j++) rowStep(j); total = sum / (N * N); sum = 0; } S.version++; },
    green: (x, z) => at(g, x, z), wetAt: (x, z) => at(wet, x, z), field: (x, z) => at(farm, x, z), slopeAt: (x, z) => at(slope, x, z),
    plough(x, z, r, v = 1) { const c = Math.ceil(r / C), i0 = Math.floor((x + H) / C), j0 = Math.floor((z + H) / C); for (let j = j0 - c; j <= j0 + c; j++) for (let i = i0 - c; i <= i0 + c; i++) if (i >= 0 && j >= 0 && i < N && j < N && Math.hypot((i + .5) * C - H - x, (j + .5) * C - H - z) < r) want[j * N + i] = Math.max(want[j * N + i], v); },
    live(x, z, v = .34) { const i = Math.floor((x + H) / C), j = Math.floor((z + H) / C); if (i >= 0 && j >= 0 && i < N && j < N) people[j * N + i] = Math.max(0, Math.min(1, people[j * N + i] + v)); },
    graze(x, z, v) { const i = Math.floor((x + H) / C), j = Math.floor((z + H) / C); if (i >= 0 && j >= 0 && i < N && j < N) g[j * N + i] = Math.max(.02, g[j * N + i] - v); },
    pack() { let s = ''; for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { let m = 0; for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) m += g[(j * 4 + b) * N + i * 4 + a]; s += String.fromCharCode(48 + Math.round(m / 16 * 63)); } return s; },
    unpack(s) { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = Math.max(0, Math.min(62.999, i / 4 - .375)), v = Math.max(0, Math.min(62.999, j / 4 - .375)), a = u | 0, b = v | 0, p = u - a, q = v - b, r = (x, y) => (s.charCodeAt(y * 64 + x) - 48) / 63; g[j * N + i] = (r(a, b) * (1 - p) + r(a + 1, b) * p) * (1 - q) + (r(a, b + 1) * (1 - p) + r(a + 1, b + 1) * p) * q; } sum = 0; for (let j = 0; j < N; j++) rowStep(j); total = sum / (N * N); sum = 0; row = 0; S.version++; },
  };
  return S;
}
