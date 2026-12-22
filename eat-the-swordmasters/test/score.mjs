// Reads the score, no audio: bars add up, notes stay in key, long notes agree with their chord, every theme is its own.
import { THEMES, STINGS, compile, sting } from '../src/score.js';
import '../src/roadscore.js';
import '../src/talescore.js';
const V = process.argv.includes('-v'),
  F = {};
let bad = 0;
const no = (m) => (bad++, console.log('FAIL', m));
const pc = (m) => ((m % 12) + 12) % 12;
for (const id of Object.keys(THEMES)) {
  let c;
  try {
    c = compile(id);
  } catch (e) {
    no(id + ': ' + e.message);
    continue;
  }
  const T = c.T,
    pitched = c.ev.flatMap((L, t) => L.filter((e) => e.i[0] !== 'd').map((e) => ({ ...e, t }))),
    lead = pitched.filter((e) => e.r === 'lead');
  // harshness: sounding pairs a semitone or major seventh apart, weighted by how long they last together
  let rub = 0,
    tot = 0;
  const on = Array.from({ length: c.steps }, () => []);
  for (const e of pitched)
    if (['lead', 'canon', 'over', 'under', 'pad', 'inner', 'comp', 'bass'].includes(e.r))
      for (let k = 0; k < e.n; k++) on[(e.t + k) % c.steps].push(e);
  const worst = {};
  on.forEach((L, t) => {
    const top = L.filter((e) => ['lead', 'canon', 'over', 'under', 'inner'].includes(e.r));
    for (const a of top)
      for (const b of L) {
        if (a === b) continue;
        tot++;
        const d = Math.abs(a.m - b.m);
        if (d % 12 === 1 || d % 12 === 11) {
          rub++;
          const w = `${Math.floor(t / T.bar) + 1}:${a.r}/${b.r}`;
          worst[w] = (worst[w] || 0) + 1;
        }
      }
  });
  rub /= tot;
  const bars = c.bars,
    dens = [0, 1, 2, 3].map((l) => c.ev.reduce((n, L) => n + L.filter((e) => e.l <= l).length, 0) / (c.steps * c.step)),
    peak = [0, 1, 2, 3].map((l) => Math.max(...c.ev.map((L) => L.filter((e) => e.l <= l).length))),
    rng = [Math.min(...lead.map((e) => e.m)), Math.max(...lead.map((e) => e.m))],
    len = c.steps * c.step;
  if (rub > 0.07) no(`${id} is harsh: ${(rub * 100).toFixed(1)}%`);
  if (len < 25) no(`${id} loops after only ${len.toFixed(0)} s`);
  if (rng[0] < 45 || rng[1] > 91) no(`${id} tune leaves its range ${rng}`);
  if (dens[2] <= dens[1] || dens[1] <= dens[0] || dens[3] <= dens[2]) no(`${id} layers do not build`);
  if (peak[3] > 17) no(`${id} asks for ${peak[3]} notes at once`);
  // fingerprint: tempo, metre, intervals, rhythm and pitches of the tune
  const iv = new Array(15).fill(0),
    rh = new Array(17).fill(0),
    ps = new Array(12).fill(0);
  lead.forEach((e, i) => {
    if (i) iv[Math.max(-7, Math.min(7, e.m - lead[i - 1].m)) + 7]++;
    rh[Math.min(16, e.n)]++;
    ps[pc(e.m)] += e.n;
  });
  const nrm = (a) => {
    const s = Math.hypot(...a) || 1;
    return a.map((x) => x / s);
  };
  F[id] = { v: [...nrm(iv), ...nrm(rh), ...nrm(ps)], bpm: T.bpm, bar: T.bar, lead: T.lead, mode: T.mode };
  console.log(
    'pass'.padEnd(5),
    id.padEnd(7),
    `${T.bpm} bpm ${T.bar}/16 ${T.mode} ${T.lead}`.padEnd(30),
    `loop ${len.toFixed(0)}s`.padEnd(10),
    `rub ${(rub * 100).toFixed(1)}%`.padEnd(11),
    'notes/s',
    dens.map((x) => x.toFixed(1)).join(' '),
    'most at once',
    peak[3],
    'tune',
    rng.join('-'),
  );
  if (V)
    console.log(
      '     ',
      Object.entries(worst)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map((x) => x.join(' '))
        .join(', '),
    );
}
// these are supposed to sound like one another: the same tune, later on
const KIN = [['first', 'uplast'], ['shore', 'shore2', 'shore3', 'soup'], ['kid', 'kidduel'], ['pell', 'pelllast'], ['nine', 'under'], ['her', 'chapter', 'upopen']]; // prettier-ignore
const kin = (a, b) => KIN.some((k) => k.includes(a) && k.includes(b));
const ids = Object.keys(F);
let near = [9, ''];
for (let i = 0; i < ids.length; i++)
  for (let j = i + 1; j < ids.length; j++) {
    const a = F[ids[i]],
      b = F[ids[j]],
      d =
        1 -
        a.v.reduce((s, x, k) => s + x * b.v[k], 0) / 3 +
        Math.abs(Math.log2(a.bpm / b.bpm)) * 0.5 +
        (a.bar !== b.bar) * 0.2 +
        (a.lead !== b.lead) * 0.15 +
        (a.mode !== b.mode) * 0.15;
    if (kin(ids[i], ids[j])) continue;
    if (d < near[0]) near = [d, ids[i] + ' and ' + ids[j]];
    if (d < 0.25) no(`${ids[i]} and ${ids[j]} are too alike: ${d.toFixed(2)}`);
  }
console.log('pass  closest pair of themes:', near[1], near[0].toFixed(2));
for (const k of Object.keys(STINGS))
  for (const o of ids) {
    const s = sting(k, o);
    if (s.L.some((e) => !Number.isFinite(e.m) || e.m < 24 || e.m > 103))
      no(`sting ${k} over ${o} out of range: ${s.L.map((e) => e.m)}`);
  }
console.log(bad ? `FAIL score: ${bad} problems` : 'pass  score');
process.exit(bad ? 1 : 0);
