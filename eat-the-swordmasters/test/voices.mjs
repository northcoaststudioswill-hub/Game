// Voices without ears: every speaker makes a sound, about as loud as the next, low enough under the warnings, unlike the others, and
// in step with the words. -v prints the numbers.
import { launch, open, ok, done } from './lib.mjs';
import { pace, VOICES } from '../src/babble.js';
import { TALK, MOMENTS } from '../src/shoretalk.js';
import { MASTERS } from '../src/data.js';
import '../src/roadshore.js'; // the eight from along the coast and above the chair are given their voices here
import '../src/uppershore.js';
const v = process.argv.includes('-v'),
  lines = [];
for (const [k, t] of Object.entries(TALK)) for (const s of [...t.small, ...t.cut]) if (typeof s === 'string') lines.push([k, s]);
for (const m of MOMENTS) for (const [w, s] of m.lines) lines.push([w, s]);
{
  let late = 0,
    long = 0,
    back = 0;
  const cps = [];
  for (const [w, s] of lines) {
    const p = pace(w || null, s);
    if (p.at.some((x, i) => i && x < p.at[i - 1] - 1e-6)) back++;
    if (p.at[p.at.length - 1] > p.T + 1e-4) late++;
    if (p.T > 5) long++;
    if (w && s.length > 24) cps.push(s.length / p.T);
  }
  cps.sort((a, b) => a - b);
  ok(`${lines.length} lines are written in order, none over five seconds`, !late && !long && !back, `${late} ${long} ${back}`);
  ok(
    'nobody is slower to hear than to read',
    cps[0] > 14,
    `${cps[0].toFixed(0)} letters a second at the slowest, ${cps[cps.length >> 1].toFixed(0)} usually`,
  );
  ok('every master has a voice of their own', Object.keys(MASTERS).every((k) => VOICES[k]) && !!VOICES.pell);
  const q = pace('reed', '"Weight in the back foot," she says. "Do you?"', false);
  ok('only what is in quotes is said out loud', q.S.length === 7, String(q.S.length));
}
const b = await launch(),
  p = await open(b),
  K = Object.keys(VOICES);
const R = await p.evaluate(async (K) => {
  const A = __ets.audio,
    B = __ets.babble,
    o = {};
  for (const k of K) {
    const line = 'You are thin. You are all arms and no dinner, tide-thing. Sit?',
      P = B.pace(k, line),
      [x] = await A.render(5, () => B.sound(P, line));
    let e = 0,
      n = 0,
      pk = 0;
    for (let i = 0; i < x.length; i++) {
      pk = Math.max(pk, Math.abs(x[i]));
      if (Math.abs(x[i]) > 0.004) ((e += x[i] * x[i]), n++);
    }
    // taken apart into bands, to see how unlike they are
    const N = 16384,
      band = new Array(14).fill(0);
    for (let s = 0; s < 4; s++) {
      const a = 4000 + s * 16000;
      for (let j = 0; j < 14; j++)
        for (let q = 0; q < 3; q++) {
          const w = (2 * Math.PI * 60 * Math.pow(2, j * 0.5 + q / 6)) / 44100;
          let c = 0,
            d = 0;
          for (let i = 0; i < N; i += 2) {
            const h = Math.sin((Math.PI * i) / N);
            c += x[a + i] * h * Math.cos(w * i);
            d += x[a + i] * h * Math.sin(w * i);
          }
          band[j] += c * c + d * d;
        }
    }
    const tot = band.reduce((a, c) => a + c, 0) || 1;
    o[k] = {
      db: 10 * Math.log10(e / Math.max(1, n) + 1e-9),
      pk,
      r: P.S.length / P.T,
      band: band.map((c) => Math.sqrt(c / tot)),
    };
  }
  o.glint = await A.measure(2, (pl) => pl('glint'));
  return o;
}, K);
const L = K.map((k) => [R[k].db, k]).sort((a, b) => a[0] - b[0]);
if (v)
  for (const k of K)
    console.log(
      '     ',
      k.padEnd(8),
      R[k].db.toFixed(1),
      'dB peak',
      R[k].pk.toFixed(2),
      R[k].r.toFixed(1),
      'a second',
      R[k].band.map((x) => String(Math.round(x * 9))).join(''),
    );
ok(
  'all heard, none clipping',
  K.every((k) => R[k].pk > 0.03 && R[k].pk < 0.9),
);
ok(
  'about as loud as each other',
  L[L.length - 1][0] - L[0][0] < 5,
  `${L[0][1]} ${L[0][0].toFixed(1)} to ${L[L.length - 1][1]} ${L[L.length - 1][0].toFixed(1)} dB`,
);
ok('and under the warnings', L[L.length - 1][0] < R.glint.top - 6, `${L[L.length - 1][0].toFixed(1)} against ${R.glint.top}`);
let near = [9, ''];
for (let i = 0; i < K.length; i++)
  for (let j = 0; j < i; j++) {
    const a = R[K[i]],
      c = R[K[j]],
      d = Math.sqrt(a.band.reduce((s, x, q) => s + (x - c.band[q]) ** 2, 0)) + Math.abs(Math.log2(a.r / c.r)) * 0.5;
    if (d < near[0]) near = [d, K[i] + ' and ' + K[j]];
  }
ok('no two alike', near[0] > 0.18, `closest: ${near[1]} ${near[0].toFixed(2)}`);
await done(b);
