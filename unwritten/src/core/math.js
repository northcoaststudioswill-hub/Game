// Small shared math toolkit: seeded randomness, value noise, easing, smoothing.

export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;

export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, x) => clamp01((x - a) / (b - a));
export const smoothstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smootherstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const gauss = (x) => Math.exp(-x * x);
export const remap = (x, a, b, c, d) => c + (d - c) * clamp01((x - a) / (b - a));

/** Frame-rate independent exponential approach. `rate` ~ 1/time-constant. */
export const damp = (cur, target, rate, dt) => target + (cur - target) * Math.exp(-rate * dt);
export function dampAngle(cur, target, rate, dt) {
  return cur + angleDiff(cur, target) * (1 - Math.exp(-rate * dt));
}
/** Shortest signed difference target-cur, wrapped to [-PI, PI]. */
export function angleDiff(cur, target) {
  let d = (target - cur) % TAU;
  if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU;
  return d;
}

// Easing
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInCubic = (t) => { t = clamp01(t); return t * t * t; };
export const easeInOutCubic = (t) => { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOutBack = (t, s = 1.70158) => { t = clamp01(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
export const easeInOutSine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));
export const easeOutQuad = (t) => { t = clamp01(t); return 1 - (1 - t) * (1 - t); };
export const easeInQuad = (t) => { t = clamp01(t); return t * t; };

/** Deterministic PRNG (mulberry32). */
export function makeRng(seed) {
  let s = seed >>> 0;
  const r = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.range = (a, b) => a + (b - a) * r();
  r.int = (a, b) => Math.floor(a + (b - a + 1) * r());
  r.pick = (arr) => arr[Math.floor(r() * arr.length)];
  r.sign = () => (r() < 0.5 ? -1 : 1);
  return r;
}

// Hash-based value noise (deterministic, no tables).
function hash3(ix, iy, iz) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(iz, 2147483647 - 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const fade = (t) => t * t * (3 - 2 * t);

export function noise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = fade(x - ix), fy = fade(y - iy);
  const a = hash3(ix, iy, 0), b = hash3(ix + 1, iy, 0), c = hash3(ix, iy + 1, 0), d = hash3(ix + 1, iy + 1, 0);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
export function noise3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = fade(x - ix), fy = fade(y - iy), fz = fade(z - iz);
  const n = (dx, dy, dz) => hash3(ix + dx, iy + dy, iz + dz);
  const x00 = lerp(n(0, 0, 0), n(1, 0, 0), fx), x10 = lerp(n(0, 1, 0), n(1, 1, 0), fx);
  const x01 = lerp(n(0, 0, 1), n(1, 0, 1), fx), x11 = lerp(n(0, 1, 1), n(1, 1, 1), fx);
  return lerp(lerp(x00, x10, fy), lerp(x01, x11, fy), fz);
}
/** Fractal noise in [0,1]. */
export function fbm2(x, y, oct = 4, lac = 2.03, gain = 0.5) {
  let a = 0.5, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * noise2(x, y); n += a; x = x * lac + 17.3; y = y * lac - 9.1; a *= gain; }
  return s / n;
}
export function fbm3(x, y, z, oct = 4, lac = 2.03, gain = 0.5) {
  let a = 0.5, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * noise3(x, y, z); n += a; x = x * lac + 17.3; y = y * lac - 9.1; z = z * lac + 4.7; a *= gain; }
  return s / n;
}
/** Ridged noise in [0,1], sharp creases. */
export function ridge2(x, y, oct = 4) {
  let a = 0.5, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { const v = 1 - Math.abs(noise2(x, y) * 2 - 1); s += a * v * v; n += a; x = x * 2.07 + 31.1; y = y * 2.07 + 7.7; a *= 0.5; }
  return s / n;
}

/** Cubic Hermite interpolation through keyed values: keys = [[u, v], ...] sorted by u. */
export function keyed(keys, u) {
  const n = keys.length;
  if (u <= keys[0][0]) return keys[0][1];
  if (u >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0;
  while (i < n - 2 && u > keys[i + 1][0]) i++;
  const [u0, v0] = keys[i], [u1, v1] = keys[i + 1];
  const pm = i > 0 ? keys[i - 1] : null, pn = i < n - 2 ? keys[i + 2] : null;
  const m0 = pm ? (v1 - pm[1]) / (u1 - pm[0]) : (v1 - v0) / (u1 - u0);
  const m1 = pn ? (pn[1] - v0) / (pn[0] - u0) : (v1 - v0) / (u1 - u0);
  const h = u1 - u0, t = (u - u0) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * v0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * v1 + (t3 - t2) * h * m1;
}
