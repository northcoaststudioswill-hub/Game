/** What fighting sounds like: brass on iron, porcelain giving, a spring let off its catch. Models as in sound/foley.js. */
import { FOLEY } from '../sound/foley.js';
import { CUES } from '../sound/cues.js';
import { arrange } from '../sound/cues.js';
import { finish, makeRng, puff, ring } from '../sound/dsp.js';

const buf = (sr, s) => new Float32Array(Math.ceil(sr * s));
/** A whoosh: a band of air that opens and shuts. */
function* air(o, sr, r, dur, lo, hi, amp) { const n = 7; for (let i = 0; i < n; i++) { const u = i / (n - 1), k = Math.sin(Math.PI * (0.12 + 0.76 * u)) ** 1.6; yield* puff(o, sr, r, { at: u * dur * 0.7, dur: dur * 0.42, amp: amp * k, lo: lo * (0.6 + 0.8 * k), hi: hi * (0.35 + 0.65 * k), att: dur * 0.12, curve: 2.4 }); } }
const metal = [[1, 1], [2.32, 0.7], [3.87, 0.55], [5.21, 0.4], [6.9, 0.28], [9.1, 0.16]];

Object.assign(FOLEY, {
  fSwish: { n: 4, sr: 32000, *make(sr, i) { const o = buf(sr, 0.3), r = makeRng(700 + i); yield* air(o, sr, r, 0.2, 500 + i * 60, 5200, 0.8); return finish(o, sr, { peak: 0.6 }); } },
  fSweep: { n: 3, sr: 32000, *make(sr, i) { const o = buf(sr, 0.55), r = makeRng(710 + i); yield* air(o, sr, r, 0.42, 160, 2400, 1); return finish(o, sr, { peak: 0.75 }); } },
  /* two edges meet */
  fClang: { n: 5, sr: 44100, *make(sr, i) { const o = buf(sr, 1.0), r = makeRng(720 + i), f = 610 + i * 47; yield* puff(o, sr, r, { dur: 0.012, amp: 1.2, lo: 1200, hi: 12000 }); for (const [m, a] of metal) yield* ring(o, sr, f * m * (0.985 + r.next() * 0.03), a * 0.55, 0.65 / Math.sqrt(m), { att: 0.0004 }); yield* puff(o, sr, r, { at: 0.004, dur: 0.05, amp: 0.7, lo: 90, hi: 420, curve: 4 }); return finish(o, sr, { peak: 0.85 }); } },
  /* a parry: cleaner, and it goes on */
  fParry: { n: 3, sr: 44100, *make(sr, i) { const o = buf(sr, 1.7), r = makeRng(730 + i), f = 1174.7 * (1 + (i - 1) * 0.004); yield* puff(o, sr, r, { dur: 0.01, amp: 1.4, lo: 2000, hi: 14000 }); for (const [m, a, t] of [[1, 1, 1.5], [1.5, 0.5, 1.2], [2, 0.6, 1.0], [2.99, 0.35, 0.7], [4.1, 0.2, 0.4]]) yield* ring(o, sr, f * m, a * 0.5, t); yield* puff(o, sr, r, { dur: 0.09, amp: 1, lo: 60, hi: 300, curve: 3 }); return finish(o, sr, { peak: 0.9 }); } },
  /* a cup set down much too hard */
  fCrack: { n: 5, sr: 44100, *make(sr, i) { const o = buf(sr, 0.4), r = makeRng(740 + i); yield* puff(o, sr, r, { dur: 0.02, amp: 1.3, lo: 900, hi: 11000 }); for (const f of [1850, 2790, 4120, 5630]) yield* ring(o, sr, f * (0.92 + r.next() * 0.16), 0.35, 0.05 + r.next() * 0.05); yield* puff(o, sr, r, { dur: 0.08, amp: 1.2, lo: 70, hi: 360, curve: 4 }); for (let k = 0; k < 4; k++) yield* ring(o, sr, 3200 + r.next() * 3800, 0.12, 0.05, { at: 0.06 + r.next() * 0.22 }); return finish(o, sr, { peak: 0.85 }); } },
  fThud: { n: 4, sr: 22050, *make(sr, i) { const o = buf(sr, 0.5), r = makeRng(750 + i); yield* puff(o, sr, r, { dur: 0.16, amp: 1.4, lo: 40, hi: 300, att: 0.002, curve: 4 }); yield* ring(o, sr, 62 + i * 5, 0.8, 0.24); yield* puff(o, sr, r, { at: 0.01, dur: 0.1, amp: 0.4, lo: 500, hi: 3000 }); return finish(o, sr, { peak: 0.9 }); } },
  /* the catch slips and the spring runs */
  fSpring: { n: 3, sr: 32000, *make(sr, i) { const o = buf(sr, 0.9), r = makeRng(760 + i); let p = 0, q = 0; for (let n = 0; n < o.length; n++) { const t = n / sr, f = (240 + i * 26) * (1 + 1.8 * Math.exp(-t * 5)) * (1 + 0.09 * Math.sin(t * 6.283 * (26 - 12 * t))); p += (6.2832 * f) / sr; q += (6.2832 * f * 2.76) / sr; o[n] = (Math.sin(p) * 0.6 + Math.sin(q) * 0.3) * Math.exp(-t * 4.6) * Math.min(1, t * 400); if ((n & 8191) === 0) yield; } yield* puff(o, sr, r, { dur: 0.02, amp: 0.8, lo: 1500, hi: 9000 }); return finish(o, sr, { peak: 0.7 }); } },
  /* about to be hit, and it can be turned */
  fTell: { sr: 44100, *make(sr) { const o = buf(sr, 0.6), r = makeRng(770); for (const [f, a, t] of [[2637, 1, 0.42], [3951, 0.5, 0.3], [5274, 0.25, 0.2]]) yield* ring(o, sr, f, a * 0.4, t, { att: 0.006 }); yield* puff(o, sr, r, { dur: 0.06, amp: 0.25, lo: 4000, hi: 14000, att: 0.01 }); return finish(o, sr, { peak: 0.55 }); } },
  /* about to be hit, and it can't */
  fTellLow: { sr: 32000, *make(sr) { const o = buf(sr, 0.75), r = makeRng(771); for (const [f, a, t] of [[116.5, 1, 0.7], [123.5, 0.9, 0.7], [233, 0.35, 0.5], [349, 0.3, 0.35]]) yield* ring(o, sr, f, a * 0.5, t, { att: 0.05 }); yield* puff(o, sr, r, { dur: 0.3, amp: 0.4, lo: 200, hi: 900, att: 0.08, curve: 3 }); return finish(o, sr, { peak: 0.75 }); } },
  /* a statue being moved by nobody */
  fScrape: { n: 3, sr: 22050, *make(sr, i) { const o = buf(sr, 0.7), r = makeRng(780 + i); for (let k = 0; k < 26; k++) yield* puff(o, sr, r, { at: r.next() * 0.5, dur: 0.05 + r.next() * 0.06, amp: 0.3 + 0.5 * r.next(), lo: 220, hi: 1500, att: 0.01, curve: 3 }); return finish(o, sr, { peak: 0.55, tail: 0.15 }); } },
  /* it goes back to being dust */
  fCrumble: { n: 2, sr: 32000, *make(sr, i) { const o = buf(sr, 1.5), r = makeRng(790 + i); for (let k = 0; k < 90; k++) { const u = (k / 90) ** 1.7; yield* puff(o, sr, r, { at: u * 1.2, dur: 0.02 + 0.07 * r.next(), amp: (1 - u) * (0.3 + r.next()), lo: 300 + 900 * r.next(), hi: 2500 + 3500 * r.next(), curve: 4 }); } yield* puff(o, sr, r, { dur: 0.3, amp: 1, lo: 40, hi: 260, curve: 3 }); return finish(o, sr, { peak: 0.8, tail: 0.3 }); } },
  /* a bell with a cloth in it, as big as a room */
  fToll: { sr: 32000, *make(sr) { const o = buf(sr, 2.4), r = makeRng(795); for (const [f, a, t] of [[55, 1, 2.2], [82.6, 0.6, 1.6], [130.5, 0.7, 1.1], [207, 0.3, 0.7], [311, 0.18, 0.4]]) yield* ring(o, sr, f, a * 0.5, t, { att: 0.004 }); yield* puff(o, sr, r, { dur: 0.35, amp: 1.2, lo: 40, hi: 500, curve: 3 }); return finish(o, sr, { peak: 0.95, tail: 0.3 }); } },
  /* fully wound */
  fFull: { sr: 44100, *make(sr) { const o = buf(sr, 0.9), r = makeRng(796); yield* puff(o, sr, r, { dur: 0.008, amp: 0.8, lo: 1500, hi: 9000 }); for (const [f, a, t, at] of [[880, 0.6, 0.4, 0], [1318.5, 0.8, 0.8, 0.03], [1760, 0.4, 0.6, 0.03]]) yield* ring(o, sr, f, a * 0.45, t, { at }); return finish(o, sr, { peak: 0.6 }); } },
});
export const NOISES = ['fSwish', 'fCrack', 'fClang', 'fTell', 'fTellLow', 'fThud', 'fParry', 'fSpring', 'fSweep', 'fFull', 'fScrape', 'fCrumble', 'fToll'];

/**
 * FENCING, 6/8 in D minor: somebody counting under their breath while they look for a way in. Two bars forward, two
 * bars back, and it never lands on the D for long. Layers: base, press (they are coming), high (nearly over).
 */
const TUNE = [
  'D5:.5 r:.5 A4:.5 D5:.5 E5:.5 F5:.5 | E5:1 C5:.5 A4:1.5 | Bb4:.5 r:.5 D5:.5 G5:.5 F5:.5 E5:.5 | F5:1 E5:.5 C#5:1.5',
  'A5:1 F5:.5 D5:1 F5:.5 | G5:.5 F5:.5 E5:.5 C5:1.5 | Bb5:1 G5:.5 E5:1 G5:.5 | A5:.5 G5:.5 E5:.5 C#5:1 A4:.5',
  'D5:1.5 F5:1.5 | E5:1 F5:.5 G5:1.5 | F5:.5 D5:.5 Bb4:.5 G4:1 Bb4:.5 | A4:3',
];
const UNDER = ['Dm | Am | Gm | A7', 'Dm | C | Gm6 | A7', 'Bb | C | Gm | A7'];
const GREY = 'D4:3 | Eb4:3 | D4:3 | r:3';
Object.assign(CUES, {
  fight: { need: () => ['pluck', 'drum', 'tick', 'strings', 'piano', 'brass'], urgent: true, *play(s) {
    for (let n = 0; ; n++) {
      const k = [0, 1, 0, 2][n % 4]; const hot = () => s.live?.press || 0;
      yield arrange({ t: TUNE[k], c: UNDER[k], bpm: 152 + 8 * hot(), seed: s.seed + n, rit: 0, loose: 0.35, lead: { n: 3, lo: 52, hi: 68 }, parts: [
        { k: 'arp', i: 'pluck', v: 0.36, pat: n % 2 ? [0, 2, 1, 3, 1, 2] : [0, 1, 2, 0, 2, 3], p: -0.25, len: 0.4, L: 'base' }, { k: 'bass', i: 'pluck', v: 0.52, on: [0, 1.5], len: 0.7, L: 'base' }, { k: 'hit', i: 'drum', v: 0.4, on: n % 4 === 3 ? [0, 1, 1.5, 2.5] : [0, 1.5], L: 'base' }, { k: 'hit', i: 'tick', v: 0.15, on: [0.5, 1, 2, 2.5], p: 0.4, L: 'base' },
        { k: 'mel', i: n % 2 ? 'strings' : 'brass', v: 0.36, p: 0.1, lp: 2400, oct: -1, L: 'press' }, { k: 'chop', i: 'strings', v: 0.36, on: [0, 1, 1.5, 2.5], len: 0.2, p: 0.2, att: 0.02, rel: 0.1, L: 'press' },
        { k: 'mel', i: 'piano', v: 0.3, p: -0.1, L: 'high' }] });
    } } },
  /* The grey ones have no tune. A low note, the one beside it, and a clock that has lost count. */
  fightGrey: { need: () => ['strings', 'tick', 'drum', 'piano'], urgent: true, *play(s) {
    for (let n = 0; ; n++) yield arrange({ t: GREY, c: n % 2 ? 'D5 | Gm6 | D5 | Bb' : 'D5 | D5 | Gm6 | A5', bpm: 104, seed: s.seed + n, rit: 0, loose: 0.2, parts: [
      { k: 'pad', i: 'strings', v: 0.26, n: [0, 1], L: 'base' }, { k: 'bass', i: 'piano', v: 0.42, on: [0], len: 3, oct: -1, L: 'base' }, { k: 'hit', i: 'tick', v: 0.2, on: n % 3 === 1 ? [0, 1.5, 2] : [0, 1.5], p: 0.4 - (n % 2) * 0.8, L: 'base' },
      { k: 'hit', i: 'drum', v: 0.42, on: n % 2 ? [0, 0.5, 2] : [0, 2], L: 'press' }, { k: 'chop', i: 'strings', v: 0.34, on: [0, 1, 2], len: 0.25, att: 0.04, L: 'press' }, { k: 'mel', i: 'piano', v: 0.34, oct: -1, L: 'high' }] });
  } },
  fightWon: { need: () => ['strings', 'piano', 'brass', 'celesta'], urgent: true, *play(s) { yield arrange({ t: 'A4:.5 D5:.5 F#5:.5 A5:1.5 | F#5:1 E5:.5 D5:1.5', c: 'A7 | D', bpm: 92, seed: s.seed, rit: 0.4, parts: [{ k: 'mel', i: 'piano', v: 0.46 }, { k: 'pad', i: 'strings', v: 0.3 }, { k: 'pad', i: 'brass', v: 0.18, lp: 1500 }, { k: 'bass', i: 'piano', v: 0.42 }] }); } },
  fightLost: { need: () => ['strings', 'piano'], urgent: true, *play(s) { yield arrange({ t: 'F4:1 E4:.5 D4:1.5 | C4:1 Bb3:.5 A3:1.5', c: 'Dm | A5', bpm: 66, seed: s.seed, rit: 0.5, parts: [{ k: 'mel', i: 'piano', v: 0.42 }, { k: 'pad', i: 'strings', v: 0.26, n: [0, 1] }, { k: 'bass', i: 'piano', v: 0.4 }] }); } },
});
