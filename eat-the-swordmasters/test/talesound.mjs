// The finished sound, without ears: node test/talesound.mjs. Swords that differ, hits that are on time and heavier than the air they came through,
// big things that a telephone can carry, music that does not come round again for minutes, and drums that follow the fight.
import { launch, open, ok, done } from './lib.mjs';
import { THEMES, MAP, AIR, compile, TURNS } from '../src/score.js';
import '../src/roadscore.js';
import '../src/talescore.js';
// ---------------------------------------------------------------- the notes
{
  const id = Object.keys(THEMES),
    C = id.map((k) => compile(k)),
    sec = C.map((c) => (c.steps * c.step) / 1);
  ok('nothing repeats inside two and a half minutes', Math.min(...sec) >= 145, `${Math.min(...sec).toFixed(0)} s is the shortest, ${(sec.reduce((a, b) => a + b, 0) / 60).toFixed(0)} minutes in all`); // prettier-ignore
  // the same bar, one time round and the next
  const same = C.map((c) => {
    let n = 0,
      m = 0;
    const sig = (e) => e.i + e.m + ':' + e.l;
    for (let t = 0; t < c.once; t++) {
      const a = new Set(c.ev[t].map(sig)),
        b = c.ev[t + c.once].map(sig);
      n += b.filter((q) => a.has(q)).length;
      m += b.length;
    }
    return n / m;
  });
  ok('the second time round is a different arrangement', Math.max(...same) < 0.85, `${(Math.max(...same) * 100).toFixed(0)}% the same at most, in ${id[same.indexOf(Math.max(...same))]}`); // prettier-ignore
  ok('three times round, and every theme has a middle', TURNS === 3 && C.every((c) => c.bars >= 96));
  const need = 'title chapter tide shore shore2 shore3 night kid kidduel pell pelllast under nine her nobody alone school half soup back coast spit ring bank cross horse pen house rest up1 up2 up3 upm1 upm2 upm3 upm4 upm5 uplast upopen'.split(' '); // prettier-ignore
  ok(
    'a tune for everywhere and everybody, and for the floors above',
    need.every((k) => THEMES[k]),
    need.filter((k) => !THEMES[k]),
  );
  ok(
    'and everything on the map is in the book',
    Object.values(MAP).every((k) => THEMES[k]),
  );
  // the hunger tune stops short of home everywhere except at the very end, and hers is in both of the last ones
  const end = (k) => THEMES[k].A.split('|')[2].trim();
  ok('it gets home on the other side of the door', end('upopen') === '0/12' && THEMES.upopen.mode === 'major' && !!THEMES.uplast.over && !!THEMES.pelllast.over); // prettier-ignore
  void AIR;
}
// ---------------------------------------------------------------- the swords
const b = await launch(),
  p = await open(b);
const R = await p.evaluate(async () => {
  // the same luck every time
  let seed = 11;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const A = __ets.audio,
    SR = 44100,
    BAND = [60, 90, 125, 180, 250, 355, 500, 710, 1000, 1400, 2000, 2800, 4000, 5600, 8000];
  const look = async (k, o) => {
    const [l, r] = await A.render(1.1, (pl) => pl(k, o), { quiet: 1 }),
      x = l.map((v, i) => (v + r[i]) / 2),
      W = 44,
      env = [];
    let pk = 0;
    for (const v of x) pk = Math.max(pk, Math.abs(v));
    for (let i = 0; i + W < x.length; i += W) {
      let e = 0;
      for (let j = 0; j < W; j++) e += x[i + j] ** 2;
      env.push(Math.sqrt(e / W));
    }
    const mx = Math.max(...env),
      from = env.findIndex((e) => e > mx * 0.05),
      half = env.findIndex((e) => e > mx * 0.5),
      v = [];
    let best = 0;
    for (let i = 0; i + 50 < env.length; i++) {
      let e = 0;
      for (let j = 0; j < 50; j++) e += env[i + j] ** 2;
      best = Math.max(best, e / 50);
    }
    for (const [a, n] of [[from * W, 1800], [from * W + 1800, 4400]])
      for (let i = 0; i < BAND.length - 1; i++) {
        let e = 0;
        for (let j = 0; j < 4; j++) {
          const w = (2 * Math.PI * BAND[i] * Math.pow(BAND[i + 1] / BAND[i], (j + 0.5) / 4)) / SR;
          let c = 0,
            s = 0;
          for (let q = 0; q < n; q++) {
            const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * (q + 0.5)) / n),
              y = (x[a + q] || 0) * h;
            c += y * Math.cos(w * q);
            s += y * Math.sin(w * q);
          }
          e += (c * c + s * s) * (BAND[i + 1] - BAND[i]);
        }
        v.push(e);
      }
    const T = v.reduce((a, c) => a + c, 0),
      n = BAND.length - 1,
      part = (f) => v.reduce((a, e, i) => a + (f(BAND[i % n]) ? e : 0), 0) / T,
      m = Math.max(...v);
    return { pk, db: 10 * Math.log10(best + 1e-9), from, rise: half - from, top: env.indexOf(mx), low: part((f) => f < 125), phone: 10 * Math.log10(T * part((f) => f >= 250) + 1e-9), v: v.map((e) => Math.max(0, 40 + 10 * Math.log10(e / m + 1e-9)) / 40) };
  }; // prettier-ignore
  const o = { hit: {}, heavy: {}, swing: {}, big: {}, body: {} },
    S = ['drowned', 'needle', 'penance', 'pair', 'wick', 'stub', 'oar', 'clapper', 'reply', 'question', 'after'],
    PRE = {
      drowned: 0.06,
      needle: 0.07,
      penance: 0.17,
      pair: 0.04,
      wick: 0.07,
      stub: 0.05,
      oar: 0.12,
      clapper: 0.15,
      reply: 0.05,
      question: 0.09,
      after: 0.08,
    }; // Afterwards lands later than it swings
  for (const w of S) {
    o.hit[w] = await look('hit', { k: 'skit', w });
    o.heavy[w] = await look('heavy', { k: 'skit', w });
    o.swing[w] = await look('swing', { w, n: 0, pre: PRE[w] });
    o.swing[w].pre = PRE[w] * 1000;
  }
  for (const k of ['skit', 'jelly', 'shell', 'bell', 'puppet', 'thread', 'lamp', 'first', 'moth', 'huff'])
    o.body[k] = await look('hit', { k, w: 'drowned' });
  for (const k of ['break', 'bite', 'boom', 'kill', 'hurt', 'parry', 'last', 'near', 'gong', 'glint'])
    o.big[k] = await look(k, { n: 1, k: 'skit' });
  // a sword nobody has written anything down for
  o.guess = [A.profile('penance'), A.profile('nosuch'), Object.keys(A.SWORDS).length];
  // the same bars of a fight, cold and hot
  const mus = (h) =>
    A.measure(
      7,
      (pl, tick, mu) => {
        mu('cook', 2);
        A.heat(h);
        for (let t = 0; t < 6.8; t += 0.1) tick(t);
      },
      { quiet: 1 },
    );
  o.cold = (await mus(0)).top;
  o.hot = (await mus(1)).top;
  // and it is worked out from the fight
  const sim = { enemies: [{ st: 'idle', d: {}, master: 1, hp: 100, max: 100, phase: 1 }] };
  for (let i = 0; i < 300; i++) A.follow(sim, 1 / 60);
  o.first = A.now().heat;
  sim.enemies[0].hp = 10;
  sim.enemies[0].phase = 3;
  for (let i = 0; i < 300; i++) A.follow(sim, 1 / 60);
  o.last = A.now().heat;
  return o;
});
const V = Object.values,
  dist = (a, c) => Math.sqrt(a.v.reduce((s, x, i) => s + (x - c.v[i]) ** 2, 0) / a.v.length),
  near = (O) => {
    const K = Object.keys(O);
    let m = [9, ''];
    K.forEach((a, i) => K.slice(i + 1).forEach((c) => (dist(O[a], O[c]) < m[0] ? (m = [dist(O[a], O[c]), a + ' and ' + c]) : 0)));
    return m;
  },
  f = (x) => x.toFixed(1);
if (process.argv.includes('-v'))
  for (const [n, O] of [
    ['hit', R.hit],
    ['heavy', R.heavy],
  ])
    for (const [k, x] of Object.entries(O)) console.log('     ', n, k, x.from, x.rise, x.top);
// the limiter looks ahead six milliseconds, which is a third of a frame, and everything goes through it
ok('a hit is there at once', Math.max(...V(R.hit).concat(V(R.heavy)).map((x) => x.from + x.rise)) <= 13, `${Math.max(...V(R.hit).concat(V(R.heavy)).map((x) => x.from + x.rise))} ms at most, from the frame it lands in`); // prettier-ignore
ok('every sword sounds like itself when it lands', near(R.hit)[0] > 0.05 && near(R.heavy)[0] > 0.05, `closest: ${near(R.hit)[1]} ${near(R.hit)[0].toFixed(2)}, heavy: ${near(R.heavy)[1]} ${near(R.heavy)[0].toFixed(2)}`); // prettier-ignore
ok('and so does everybody it lands on', near(R.body)[0] > 0.05, `closest: ${near(R.body)[1]} ${near(R.body)[0].toFixed(2)}`);
ok('a hit is a good deal louder than the air in front of it', Object.keys(R.hit).every((k) => R.hit[k].db > R.swing[k].db + 2.5), Object.keys(R.hit).map((k) => `${k} ${f(R.hit[k].db - R.swing[k].db)}`).join(', ')); // prettier-ignore
ok('a heavy one is heavier', Object.keys(R.hit).every((k) => R.heavy[k].db > R.hit[k].db - 0.8 && R.heavy[k].low >= R.hit[k].low - 0.02), Object.keys(R.hit).map((k) => `${k} ${f(R.heavy[k].db - R.hit[k].db)}`).join(', ')); // prettier-ignore
ok('the heavy swords have the most floor in them', V(R.hit).filter((x) => x.low > R.hit.penance.low).length <= 1 && R.hit.needle.low < 0.1, `penance ${f(R.hit.penance.low * 100)}%, needle ${f(R.hit.needle.low * 100)}%`); // prettier-ignore
ok('a swing is over its loudest before it lands', Object.entries(R.swing).every(([k, x]) => x.top < x.pre + 22 + (k === 'pair' ? 42 : 0)), V(R.swing).map((x) => Math.round(x.top) + '/' + x.pre).join(' ')); // prettier-ignore
ok('nothing clips', [...V(R.hit), ...V(R.heavy), ...V(R.swing), ...V(R.big), ...V(R.body)].every((x) => x.pk < 0.95), Math.max(...[...V(R.hit), ...V(R.heavy), ...V(R.big), ...V(R.body)].map((x) => x.pk)).toFixed(2)); // prettier-ignore
ok('the warning is still louder than any of it', [...V(R.hit), ...V(R.heavy)].every((x) => x.db < R.big.glint.db), `glint ${f(R.big.glint.db)}, loudest ${f(Math.max(...V(R.heavy).map((x) => x.db)))}`); // prettier-ignore
ok('the big moments are there on a telephone too', ['break', 'bite', 'boom', 'kill', 'hurt', 'last'].every((k) => R.big[k].phone > R.big.parry.phone - 18.5), ['break', 'bite', 'boom', 'kill', 'hurt', 'last', 'near'].map((k) => `${k} ${f(R.big[k].phone - R.big.parry.phone)}`).join(', ')); // prettier-ignore
ok(
  'a sword that nobody has described still gets a voice',
  R.guess[0].m === 'iron' && R.guess[1].m === 'steel' && R.guess[2] === 11,
);
ok('the band leans in when the fight does', R.hot > R.cold + 0.6 && R.last > R.first + 0.25, `${f(R.hot - R.cold)} dB; ${R.first.toFixed(2)} at the start of a master, ${R.last.toFixed(2)} at the end`); // prettier-ignore
await done(b);
