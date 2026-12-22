/**
 * Sound made from arithmetic: the building blocks everything in the bank is rendered with.
 *
 * Each routine is a generator that yields every fraction of a millisecond or so, so that the bank can
 * render instruments a few milliseconds a frame while the game runs. Nothing here needs an
 * AudioContext: they fill Float32Arrays, which become AudioBuffers when they are done.
 */
import { makeRng } from '../../core/rng.js';

export const TAU = Math.PI * 2;
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export { makeRng };

/** A sine that rings and dies: amp at the start, 60 dB down after t60 seconds. */
export function* ring(out, sr, f, amp, t60, { at = 0, ph = 0, att = 0.0004 } = {}) {
  if (f >= sr * 0.47 || amp === 0) return;
  const w = (TAU * f) / sr, r = 10 ** (-3 / (t60 * sr)), k = 2 * r * Math.cos(w), r2 = r * r;
  const n0 = Math.floor(at * sr), n1 = Math.min(out.length, n0 + Math.ceil(t60 * sr * 1.5)), na = Math.max(1, att * sr);
  let y1 = amp * Math.sin(ph - w) / r, y2 = amp * Math.sin(ph - 2 * w) / r2;
  for (let n = n0, i = 0; n < n1; n++, i++) {
    const y = k * y1 - r2 * y2; y2 = y1; y1 = y;
    out[n] += i < na ? y * (0.5 - 0.5 * Math.cos((Math.PI * i) / na)) : y;
    if ((i & 32767) === 32767) yield;
  }
  yield;
}

/** A burst of filtered noise. lo, hi: band edges in Hz (one-pole slopes, order times over). */
export function* puff(out, sr, rng, { at = 0, dur = 0.05, amp = 1, lo = 20, hi = 8000, att = 0.001, curve = 5, order = 2 } = {}) {
  const n0 = Math.floor(at * sr), n = Math.floor(dur * sr), a = 1 - Math.exp((-TAU * hi) / sr), b = 1 - Math.exp((-TAU * lo) / sr), na = Math.max(1, att * sr);
  const lp = new Float64Array(order), hp = new Float64Array(order);
  const norm = 1 / Math.sqrt(Math.max(0.004, a * a * 0.6));
  for (let i = 0; i < n && n0 + i < out.length; i++) {
    let x = rng.next() * 2 - 1;
    for (let k = 0; k < order; k++) { lp[k] += (x - lp[k]) * a; x = lp[k]; }
    for (let k = 0; k < order; k++) { hp[k] += (x - hp[k]) * b; x -= hp[k]; }
    if (n0 + i >= 0) out[n0 + i] += x * amp * norm * 0.5 * Math.min(1, i / na) * Math.exp((-curve * i) / n) * Math.min(1, (n - i) / (0.1 * n));
    if ((i & 8191) === 8191) yield;
  }
}

let SIN = null, SN = 0;
/** In-place complex FFT, forward or inverse without scaling. Length a power of two. */
export function* fft(re, im, inverse) {
  const N = re.length;
  if (SN < N) { SIN = new Float64Array(N); SN = N; for (let i = 0; i < N; i++) { SIN[i] = Math.sin((TAU * i) / N); if ((i & 32767) === 32767) yield; } }
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  yield;
  const s = inverse ? 1 : -1, q = SN >> 2;
  for (let L = 2; L <= N; L <<= 1) {
    const h = L >> 1, st = SN / L; let n = 0;
    for (let i = 0; i < N; i += L) for (let k = 0; k < h; k++) {
      if ((++n & 16383) === 0) yield; // a whole pass over a long note is too much for one frame
      const a = k * st, wr = SIN[(a + q) & (SN - 1)], wi = s * SIN[a], p = i + k, o = p + h, xr = re[o] * wr - im[o] * wi, xi = re[o] * wi + im[o] * wr;
      re[o] = re[p] - xr; im[o] = im[p] - xi; re[p] += xr; im[p] += xi;
    }
    yield;
  }
}

/**
 * A tone that loops without a seam: every partial is a narrow band of random-phased bins, the way a
 * section of players is never quite together. parts: [[ratio, amp, width in cents], ...]; noise(f) adds
 * a floor (breath, bow). Returns one period of the loop at an RMS of 0.16.
 */
export function* band(sr, N, f0, parts, noise, seed = 1) {
  const re = new Float64Array(N), im = new Float64Array(N), r = makeRng(seed * 7919 + 13), bin = sr / N;
  for (const [ratio, amp, cents] of parts) {
    const f = f0 * ratio; if (f > sr * 0.45 || amp < 1e-5) continue;
    const sig = Math.max(0.55, (f * (2 ** (cents / 1200) - 1)) / bin), c = f / bin, k0 = Math.max(1, Math.floor(c - 3.5 * sig)), k1 = Math.min(N / 2 - 1, Math.ceil(c + 3.5 * sig));
    // cents under a bin: a steady tone, tuned by leaning on the neighbouring bin
    for (let k = k0; k <= k1; k++) { const a = (amp / Math.sqrt(sig)) * Math.exp(-0.5 * ((k - c) / sig) ** 2), p = r.next() * TAU; re[k] += a * Math.cos(p); im[k] += a * Math.sin(p); }
  }
  yield;
  if (noise) for (let k = 1; k < N / 2; k++) { if ((k & 8191) === 0) yield; const a = noise(k * bin) * Math.sqrt(bin); if (a > 1e-7) { const p = r.next() * TAU; re[k] += a * Math.cos(p); im[k] += a * Math.sin(p); } }
  yield;
  yield* fft(re, im, true);
  let e = 0; for (let i = 0; i < N; i++) e += re[i] * re[i];
  const g = 0.16 / Math.sqrt(e / N), out = new Float32Array(N); for (let i = 0; i < N; i++) out[i] = re[i] * g;
  return out;
}

/** A plucked string: noise in a tuned loop with a lossy bend, plucked at `pos` along its length. */
export function* string(out, sr, f, rng, { amp = 1, t60 = 2.5, bright = 0.5, pos = 0.18, soft = 0.4 } = {}) {
  const P = sr / f, damp = 1 - bright, s = 0.5 * damp; // two-point average, delay about s samples
  const w = (TAU * f) / sr, dl = Math.atan2(s * Math.sin(w), 1 - s + s * Math.cos(w)) / w;
  const L = Math.floor(P - dl - 0.3), fr = P - dl - L, C = Math.sin(((1 - fr) * w) / 2) / Math.sin(((1 + fr) * w) / 2);
  const loss = 10 ** (-3 / (t60 * f)) / Math.hypot(1 - s + s * Math.cos(w), s * Math.sin(w));
  const line = new Float64Array(L), ex = new Float64Array(L); let z = 0, mean = 0;
  for (let i = 0; i < L; i++) { z += (rng.next() * 2 - 1 - z) * (1 - soft); ex[i] = z; }
  const d = Math.max(1, Math.round(L * pos)); for (let i = 0; i < L; i++) { line[i] = ex[i] - ex[(i - d + L) % L]; mean += line[i] / L; }
  let e = 0; for (let i = 0; i < L; i++) { line[i] -= mean; e += line[i] ** 2; } e = amp / Math.sqrt(e / L + 1e-9) * 0.3;
  let x1 = 0, a1 = 0, b1 = 0, p = 0;
  for (let n = 0; n < out.length; n++) {
    const x = line[p], y = (x * (1 - s) + x1 * s) * Math.min(loss, 0.99999); x1 = x;
    const v = C * y + a1 - C * b1; a1 = y; b1 = v; // the fraction of a sample, so that it's in tune
    line[p] = v; if (++p === L) p = 0;
    out[n] += x * e;
    if ((n & 16383) === 16383) yield;
  }
}

/** Fade the last part, remove any offset, and bring the peak to `peak`. */
export function finish(out, sr, { peak = 0.9, tail = 0.04 } = {}) {
  const n = out.length, t = Math.min(n, Math.floor(tail * sr)); let m = 0, top = 0;
  for (let i = 0; i < n; i++) m += out[i]; m /= n;
  for (let i = 0; i < n; i++) { let v = out[i] - m * Math.min(1, i / 64); if (i >= n - t) v *= (n - 1 - i) / t; out[i] = v; const a = Math.abs(v); if (a > top) top = a; }
  const g = peak / (top || 1); for (let i = 0; i < n; i++) out[i] *= g;
  return out;
}

/** Make the end of a recording run into its beginning: the last `x` seconds cross-fade over the first. */
export function seam(src, sr, x = 0.5) {
  const n = src.length, k = Math.floor(x * sr), out = src.slice(0, n - k);
  for (let i = 0; i < k; i++) { const a = i / k; out[i] = src[i] * Math.sqrt(a) + src[n - k + i] * Math.sqrt(1 - a); }
  return out;
}
export function rms(out, target) { let m = 0, e = 0; for (let i = 0; i < out.length; i++) m += out[i]; m /= out.length; for (let i = 0; i < out.length; i++) out[i] -= m; for (let i = 0; i < out.length; i++) e += out[i] ** 2; const g = target / Math.sqrt(e / out.length + 1e-12); for (let i = 0; i < out.length; i++) out[i] *= g; return out; }
