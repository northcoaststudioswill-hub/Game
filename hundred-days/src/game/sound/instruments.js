/**
 * The players in the band. Each instrument is a handful of notes rendered from a model of the thing
 * itself (dsp.js), stretched by a few semitones in between.
 *
 *   mbox      music box: steel tines clamped at one end (partials 1 : 6.27 : 17.5), a pin that scrapes
 *             before it lets go, and the wooden case
 *   celesta   free bars under felt hammers (1 : 2.76 : 5.40), a resonator box, the action's thump
 *   piano     felt piano: stiff strings, two to a note and not quite agreed, struck at an eighth
 *   pluck     gut strings: a travelling wave with a lossy bend, on a small wooden body
 *   strings   low bowed strings, several players    harm     harmonium: free reeds and bellows
 *   glass     a wet finger on a rim                 choir    porcelain throats, wordless
 *   brass     far-off horns, mostly mute            bell     the plaza's bell, a little flat
 *   tick, tock, knock, gear, drum                   the clock's own percussion
 */
import { band, clamp, finish, hz, makeRng, puff, ring, string, TAU } from './dsp.js';

const every = (a, b, s) => { const o = []; for (let m = a; m <= b; m += s) o.push(m); return o; };
const formant = (f, F) => F.reduce((s, [c, w, a]) => s + a / (1 + ((f - c) / w) ** 2), 0);

/** hit: struck or plucked (rings by itself). loop: sustained. gain evens the instruments out. */
export const INSTRUMENTS = {
  mbox: {
    roots: every(62, 98, 4), sr: 44100, gain: 0.5, rel: 0.5, rings: true,
    *make(m, sr) {
      const f = hz(m), T = clamp(3.4 * (587 / f) ** 0.55, 1.1, 3.6), out = new Float32Array(Math.ceil((T * 0.75 + 0.1) * sr)), r = makeRng(m * 31), z = 0.011;
      yield* puff(out, sr, r, { at: 0.001, dur: 0.012, amp: 0.05, lo: 2600, hi: 9000, curve: -2 }); // the pin drags on the tine
      yield* ring(out, sr, f, 1, T, { at: z }); yield* ring(out, sr, f * 1.0011, 0.22, T * 0.8, { at: z, ph: 1 });
      yield* ring(out, sr, f * 2.003, 0.055, T * 0.5, { at: z });
      yield* ring(out, sr, f * 6.267, 0.2, T * 0.16, { at: z }); yield* ring(out, sr, f * 17.55, 0.07, T * 0.05, { at: z });
      for (const [c, a, t] of [[430, 0.09, 0.07], [810, 0.07, 0.05], [1370, 0.04, 0.035]]) yield* ring(out, sr, c * (1 + r.next() * 0.03), a, t, { at: z });
      return finish(out, sr, { tail: 0.3 });
    },
  },
  celesta: {
    roots: every(60, 96, 6), sr: 44100, gain: 0.5, rel: 0.35,
    *make(m, sr) {
      const f = hz(m), T = clamp(3 * (523 / f) ** 0.6, 0.9, 3.4), out = new Float32Array(Math.ceil((T * 0.7 + 0.1) * sr)), r = makeRng(m * 17 + 1), at = 0.004;
      yield* ring(out, sr, f, 1, T, { at, att: 0.0035 }); yield* ring(out, sr, f * 0.9994, 0.3, T * 0.7, { at, att: 0.006, ph: 0.6 });
      yield* ring(out, sr, f * 2.0, 0.09, T * 0.45, { at, att: 0.003 });
      yield* ring(out, sr, f * 2.756, 0.11, T * 0.2, { at, att: 0.002 }); yield* ring(out, sr, f * 5.404, 0.05, T * 0.09, { at }); yield* ring(out, sr, f * 8.93, 0.02, T * 0.04, { at });
      yield* puff(out, sr, r, { dur: 0.045, amp: 0.05, lo: 90, hi: 700 }); yield* ring(out, sr, 190, 0.06, 0.09);
      return finish(out, sr, { tail: 0.25 });
    },
  },
  piano: {
    roots: every(33, 89, 7), sr: 32000, gain: 0.62, rel: 0.22,
    *make(m, sr) {
      const f = hz(m), T = clamp(9 * (110 / f) ** 0.62, 1.4, 9), out = new Float32Array(Math.ceil(clamp(T * 0.5, 1.5, 4.2) * sr)), r = makeRng(m * 13 + 5), B = 0.00012 * (f / 110) ** 1.35;
      const N = Math.min(26, Math.floor(Math.min(6200, 1400 + f * 7) / f));
      for (let n = 1; n <= Math.max(3, N); n++) {
        const fn = n * f * Math.sqrt((1 + B * n * n) / (1 + B)), a = Math.abs(Math.sin((n * Math.PI) / 8.2)) * Math.exp(-(n * f) / (900 + f * 1.1)) / n ** 0.35, t = T / (1 + 0.16 * (n - 1) + (fn / 5200) ** 2), ph = r.next() * 0.6;
        yield* ring(out, sr, fn * 0.99972, a * 0.8, t * 0.34, { ph, att: 0.0045 }); yield* ring(out, sr, fn * 1.00025, a * 0.42, t, { ph: ph + 0.5, att: 0.006 });
      }
      let top = 0; for (let i = 0; i < 4000; i++) top = Math.max(top, Math.abs(out[i]));
      yield* puff(out, sr, r, { dur: 0.05, amp: 0.055 * top, lo: 60, hi: 520, att: 0.003 }); // felt, and the key's bed
      for (const c of [92, 143, 211]) yield* ring(out, sr, c, 0.05 * top, 0.16, { att: 0.004 });
      yield* puff(out, sr, r, { at: 0.002, dur: 0.012, amp: 0.012 * top, lo: 1500, hi: 4000 });
      return finish(out, sr, { tail: 0.5 });
    },
  },
  pluck: {
    roots: every(38, 80, 6), sr: 32000, gain: 0.5, rel: 0.12,
    *make(m, sr) {
      const f = hz(m), T = clamp(2.6 * (147 / f) ** 0.5, 0.7, 3), dry = new Float32Array(Math.ceil(T * 0.8 * sr)), r = makeRng(m * 41 + 3);
      yield* string(dry, sr, f, r, { t60: T, bright: clamp(0.5 + (f - 200) / 1600, 0.42, 0.8), pos: 0.22, soft: clamp(0.72 - f / 1800, 0.3, 0.7) });
      // the body: a few broad wooden modes, fed by the string
      const out = dry.slice(); let peak = 0;
      for (const [c, q, a] of [[118, 5, 0.5], [225, 7, 0.45], [410, 9, 0.3], [890, 8, 0.18]]) {
        const w = (TAU * c) / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al, b1 = (2 * Math.cos(w)) / a0, b2 = (al - 1) / a0; let y1 = 0, y2 = 0, x1 = 0, x2 = 0;
        for (let i = 0; i < dry.length; i++) { const x = dry[i], y = (al / a0) * (x - x2) + b1 * y1 + b2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; out[i] += y * a * 1.6; } yield;
      }
      for (let i = 0; i < 48; i++) out[i] *= i / 48;
      for (let i = 0; i < out.length; i++) peak = Math.max(peak, Math.abs(out[i]));
      yield* puff(out, sr, r, { dur: 0.014, amp: 0.05 * peak, lo: 500, hi: 3500 });
      return finish(out, sr, { tail: 0.2 });
    },
  },
  strings: {
    roots: every(38, 80, 7), sr: 32000, loop: true, gain: 0.5, att: 0.5, rel: 0.7,
    *make(m, sr) {
      const f = hz(m), parts = [];
      for (let n = 1; n < 40 && n * f < 7000; n++) parts.push([n, (1 / n ** 0.95) * (0.35 + formant(n * f, [[280, 130, 0.9], [480, 160, 0.6], [1100, 420, 0.5], [2400, 700, 0.22]])) * Math.exp(-(n * f) / 2600), 7 + n * 0.35]);
      return yield* band(sr, 131072, f, parts, (x) => (x > 200 ? 0.00055 * Math.exp(-(((x - 1500) / 1800) ** 2)) : 0), m);
    },
  },
  harm: {
    roots: every(41, 83, 7), sr: 32000, loop: true, gain: 0.4, att: 0.14, rel: 0.2,
    *make(m, sr) {
      const f = hz(m), parts = [];
      for (let n = 1; n < 36 && n * f < 6500; n++) { const a = (n % 2 ? 1 : 0.62) / n ** 0.85 * (0.3 + formant(n * f, [[520, 260, 0.8], [1300, 500, 0.45]])) * Math.exp(-(n * f) / 2400); parts.push([n * 0.9993, a, 0.6], [n * 1.0014, a * 0.6, 0.6]); }
      return yield* band(sr, 131072, f, parts, (x) => (x > 150 ? 0.0007 * Math.exp(-x / 1400) : 0), m + 200);
    },
  },
  choir: {
    roots: every(43, 78, 7), sr: 32000, loop: true, gain: 0.52, att: 0.55, rel: 0.9,
    *make(m, sr) {
      // open throats, but hard ones: the vowel is an "oo" on the way to "ah", with a ring of glaze above
      const f = hz(m), parts = [], up = m > 60 ? 1.12 : 1;
      for (let n = 1; n < 40 && n * f < 6000; n++) parts.push([n, (1 / n ** 1.1) * (0.12 + formant(n * f, [[430 * up, 110, 1], [820 * up, 140, 0.62], [2700, 260, 0.2], [3500, 300, 0.1]])), 8 + n * 0.22]);
      return yield* band(sr, 131072, f, parts, (x) => 0.0011 * formant(x, [[430 * up, 160, 0.6], [820 * up, 200, 0.4], [2700, 700, 0.5]]), m + 400);
    },
  },
  glass: {
    roots: every(62, 90, 7), sr: 32000, loop: true, gain: 0.34, att: 0.9, rel: 1.4,
    *make(m, sr) {
      return yield* band(sr, 131072, hz(m), [[1, 1, 1.6], [1.0016, 0.4, 1.4], [2.001, 0.12, 2.5], [2.32, 0.035, 2], [3.0, 0.03, 4], [4.25, 0.014, 3]], (x) => 0.0006 * Math.exp(-(((x - 3200) / 1600) ** 2)), m + 600);
    },
  },
  brass: {
    roots: every(43, 74, 6), sr: 32000, loop: true, gain: 0.5, att: 0.12, rel: 0.35,
    *make(m, sr) {
      const f = hz(m), parts = [];
      for (let n = 1; n < 30 && n * f < 5000; n++) parts.push([n, Math.exp(-(((n * f - 380) / 620) ** 2) * 0.5) * (n === 1 ? 0.8 : 1) + 0.05 / n, 3.2 + n * 0.2]);
      return yield* band(sr, 131072, f, parts, (x) => 0.0004 * Math.exp(-x / 900), m + 800);
    },
  },
  bell: {
    roots: [50, 62], sr: 32000, gain: 0.5, rel: 1.5, rings: true,
    *make(m, sr) {
      // hum, prime, tierce, quint, nominal and up; every partial is a pair that beats
      const f = hz(m) * 0.9925, T = m < 56 ? 8 : 6, out = new Float32Array(Math.ceil(T * 0.72 * sr)), r = makeRng(m + 7);
      for (const [k, a, t] of [[0.5, 0.5, 1], [1, 0.75, 0.75], [1.183, 0.55, 0.62], [1.506, 0.22, 0.4], [2, 0.8, 0.5], [2.514, 0.3, 0.3], [2.662, 0.28, 0.28], [3.011, 0.32, 0.24], [4.166, 0.24, 0.16], [5.433, 0.16, 0.1], [6.796, 0.1, 0.07], [8.215, 0.07, 0.05]]) {
        yield* ring(out, sr, f * k, a, T * t, { ph: r.next() * 6, att: 0.0015 }); yield* ring(out, sr, f * k * (1 + 0.0011 / Math.sqrt(k)), a * 0.45, T * t * 0.9, { ph: r.next() * 6, att: 0.0015 });
      }
      yield* puff(out, sr, r, { dur: 0.02, amp: 0.4, lo: 700, hi: 5000 });
      return finish(out, sr, { tail: 1 });
    },
  },
  // percussion: one note each, at MIDI 60
  tick: { roots: [60], sr: 44100, gain: 0.4, rings: true, *make(m, sr) { const o = new Float32Array(sr * 0.12), r = makeRng(3); yield* puff(o, sr, r, { dur: 0.004, amp: 0.7, lo: 1500, hi: 12000 }); for (const [f, a, t] of [[2310, 1, 0.035], [3870, 0.6, 0.022], [5620, 0.35, 0.014], [890, 0.4, 0.03]]) yield* ring(o, sr, f, a, t); yield* puff(o, sr, r, { at: 0.011, dur: 0.003, amp: 0.25, lo: 2000, hi: 9000 }); return finish(o, sr); } },
  tock: { roots: [60], sr: 44100, gain: 0.4, rings: true, *make(m, sr) { const o = new Float32Array(sr * 0.14), r = makeRng(4); yield* puff(o, sr, r, { dur: 0.005, amp: 0.6, lo: 900, hi: 8000 }); for (const [f, a, t] of [[1740, 1, 0.04], [2920, 0.5, 0.024], [640, 0.6, 0.045]]) yield* ring(o, sr, f, a, t); return finish(o, sr); } },
  knock: { roots: [60], sr: 32000, gain: 0.45, rings: true, *make(m, sr) { const o = new Float32Array(sr * 0.25), r = makeRng(5); yield* puff(o, sr, r, { dur: 0.008, amp: 0.4, lo: 200, hi: 3500 }); for (const [f, a, t] of [[311, 1, 0.1], [742, 0.55, 0.06], [1290, 0.25, 0.035]]) yield* ring(o, sr, f, a, t, { att: 0.001 }); return finish(o, sr); } },
  drum: { roots: [60], sr: 32000, gain: 0.7, rings: true, *make(m, sr) { const o = new Float32Array(sr * 0.7), r = makeRng(6); for (const [f, a, t] of [[73.4, 1, 0.55], [117, 0.5, 0.3], [157, 0.3, 0.2], [214, 0.14, 0.12]]) yield* ring(o, sr, f, a, t, { att: 0.004 }); yield* puff(o, sr, r, { dur: 0.05, amp: 0.12, lo: 60, hi: 900, att: 0.002 }); return finish(o, sr, { tail: 0.2 }); } },
  gear: { roots: [60], sr: 44100, gain: 0.35, rings: true, *make(m, sr) { const o = new Float32Array(sr * 0.2), r = makeRng(8); for (let k = 0; k < 4; k++) { const at = k * 0.022 + r.next() * 0.003; yield* puff(o, sr, r, { at, dur: 0.004, amp: 0.4, lo: 1200, hi: 9000 }); yield* ring(o, sr, 1450 + k * 130, 0.6, 0.03, { at }); yield* ring(o, sr, 3300 + k * 90, 0.4, 0.018, { at }); } return finish(o, sr); } },
};
