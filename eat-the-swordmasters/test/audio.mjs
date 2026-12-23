// Sound without ears: tuning, loop joins, levels, room for the warnings, steady timing, themes that differ. -v prints every number.
import { launch, open, ok, done } from './lib.mjs';
import { band, RATE } from '../src/voices.js';
import { THEMES, STINGS } from '../src/score.js';
import '../src/roadscore.js';
import '../src/talescore.js';
const v = process.argv.includes('-v');
// ---- the instruments, straight from the arithmetic
{
  const B = band(),
    off = [],
    join = [];
  for (const [k, R] of Object.entries(B))
    if (k[0] !== 'd')
      for (const r of R) {
        // best pitch near the one it claims, by projecting on the fundamental
        const f = 440 * 2 ** ((r.m - 69) / 12),
          N = Math.min(r.b.length, RATE);
        let best = [-1, 0];
        for (let c = -60; c <= 60; c += 2) {
          const w = (2 * Math.PI * f * 2 ** (c / 1200)) / RATE;
          let a = 0,
            b = 0;
          for (let i = 0; i < N; i++) {
            const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
            a += r.b[i] * h * Math.cos(w * i);
            b += r.b[i] * h * Math.sin(w * i);
          }
          if (Math.hypot(a, b) > best[0]) best = [Math.hypot(a, b), c];
        }
        off.push([k + Math.round(r.m), best[1]]);
        const L = r.b.length;
        if (r.loop) {
          let m = 0;
          for (let i = 1; i < L; i++) m = Math.max(m, Math.abs(r.b[i] - r.b[i - 1]));
          join.push([k + Math.round(r.m), Math.abs(r.b[0] - r.b[L - 1]) / m]);
        } else join.push([k + Math.round(r.m), Math.abs(r.b[0]) + Math.abs(r.b[L - 1])]);
      }
  ok(
    'instruments in tune, worst off by',
    Math.max(...off.map((x) => Math.abs(x[1]))) <= 12,
    `${Math.max(...off.map((x) => Math.abs(x[1])))} cents`,
  );
  ok(
    'no step at any loop point or end',
    join.every((x) => x[1] <= 1.01),
    v ? join.map((x) => x[0] + ' ' + x[1].toFixed(2)).join(', ') : '',
  );
}
const b = await launch(),
  p = await open(b);
const R = await p.evaluate(
  async ([ids, stings, SEC]) => {
    const A = __ets.audio,
      o = { fx: {}, mu: {}, st: {}, cue: {} };
    const F = [
      'swing',
      'hit',
      'heavy',
      'parry',
      'ward',
      'block',
      'glint',
      'red',
      'dash',
      'slip',
      'hurt',
      'break',
      'eat',
      'bite',
      'tech',
      'kill',
      'boom',
      'shot',
      'charge',
      'heal',
      'empty',
      'step',
      'count',
      'inside',
      'ui',
      'ok',
      'gong',
      'win',
      'last',
      'flick',
      'near',
      'clean',
      'grow',
      'found',
      'lid',
      'string',
      'glow',
      'clap',
      'blade',
      'guest',
      'left',
      'hands',
      'hand',
      'walkon',
      'ally',
      'bow',
      'flowers',
      'feint',
      'reel',
      'burst',
      'slam',
      'curtain',
      'poised',
      'turn',
      'tongue',
      'tread',
      'page',
      'scratch',
      'leave',
      ...'kcut khit kparry khop kouch kcall kboth posted delivered lettercut sank flow groan gale puffed splash chain snap inside gasp shutup aped landfall hooves whistling bugle door key'.split(
        ' ',
      ),
    ];
    for (const k of F) o.fx[k] = await A.measure(2, (pl) => pl(k));
    for (const w of ['drowned', 'needle', 'penance', 'pair', 'wick', 'oar', 'clapper', 'reply', 'question', 'after'])
      o.fx['swing ' + w] = await A.measure(1, (pl) => pl('swing', { w }));
    for (const w of ['oar', 'clapper', 'reply', 'question', 'after'])
      o.fx['whit ' + w] = await A.measure(1, (pl) => pl('whit', { w }));
    for (const k of ['wreply', 'wbump', 'wturn', 'wcall', 'wclose', 'wsplash', 'wbell', 'wbreak', 'wbonk'])
      o.fx[k] = await A.measure(2, (pl) => pl(k));
    // every sword against every other: how long, how high, how rough. A row for each thing it does
    const shape = async (k, q) => {
      const [x] = await A.render(1.6, (pl) => pl(k, q));
      let e = 0,
        z = 0,
        far = 0;
      const W = 441,
        L = [];
      for (let i = 0; i + W < x.length; i += W) {
        let s = 0,
          c = 0;
        for (let j = 1; j < W; j++) {
          s += x[i + j] * x[i + j];
          if (x[i + j] > 0 !== x[i + j - 1] > 0) c++;
        }
        L.push([s, c]);
        e += s;
        z += s * c;
      }
      let s = 0;
      for (const [a] of L) if ((s += a) < e * 0.95) far++;
      return [far * 10, Math.round((z / e) * 50)]; // ms, roughly Hz
    };
    o.sw = {};
    for (const w of ['oar', 'clapper', 'reply', 'question', 'after']) {
      o.sw[w] = [
        await shape('swing', { w }),
        await shape('swing', { w, n: 2 }),
        await shape('whit', { w }),
        await shape('whit', { w, h: 1 }),
        await shape('parry', { w }),
      ];
      o.fx['parry ' + w] = await A.measure(1, (pl) => pl('parry', { w }));
      o.fx['heavy whit ' + w] = await A.measure(1, (pl) => pl('whit', { w, h: 1 }));
    }
    for (const k of [
      'doze',
      'cask',
      'pod',
      'pea',
      'crock',
      'ladle',
      'drum',
      'stitch',
      'kite',
      'snuff',
      'pane',
      'nettle',
      'plank',
      'bunting',
      'ferry',
    ]) {
      o.fx['cry ' + k] = await A.measure(1, (pl) => pl('wcry', { k }));
      if (k !== 'ferry') o.fx['hit ' + k] = await A.measure(1, (pl) => pl('hit', { k }));
    }
    for (const k of ['skit', 'jelly', 'shell', 'bell', 'puppet', 'thread', 'lamp', 'first', 'moth', 'huff', 'nobody'])
      o.fx['hit ' + k] = await A.measure(1, (pl) => pl('hit', { k }));
    for (const k of ['reed', 'toad', 'abbot', 'cook', 'thread', 'puppet', 'lamp', 'moth', 'first', 'pell', 'nobody'])
      o.fx['fin ' + k] = await A.measure(2, (pl) => pl('fin', { k }));
    const mus = (id, l) => (pl, tick, mu) => {
      mu(id, l);
      for (let t = 0; t < SEC - 0.2; t += 0.1) tick(t);
    };
    for (const id of ids)
      for (const l of id === 'shore' ? [0] : SEC > 9 ? [0, 2, 3] : [0, 3])
        o.mu[id + ' ' + l] = await A.measure(SEC, mus(id, l), { quiet: 1 });
    for (const k of stings) o.st[k] = await A.measure(k.length > 5 ? 9 : 6, (pl, t, m, s) => s(k), { quiet: 1 });
    // the warning over the loudest music, with a brawl going on: how much its own band jumps
    const bandE = (x, a, z, f0, f1) => {
      let e = 0;
      for (let f = f0; f <= f1; f += 150) {
        let c = 0,
          s = 0;
        const w = (2 * Math.PI * f) / 44100;
        for (let i = a | 0; i < (z | 0); i++) {
          const h = Math.sin((Math.PI * (i - a)) / (z - a));
          c += x[i] * h * Math.cos(w * i);
          s += x[i] * h * Math.sin(w * i);
        }
        e += c * c + s * s;
      }
      return 10 * Math.log10(e + 1e-12);
    };
    for (const [k, f0, f1] of [
      ['glint', 1900, 3050],
      ['red', 200, 1250],
    ]) {
      let worst = 99,
        sum = 0,
        n = 0;
      for (const id of ['first', 'cook', 'abbot']) {
        const go = (cue) =>
          A.render(4, (pl, tick, mu) => {
            mu(id, 3);
            for (let t = 0; t < 3.8; t += 0.1) tick(t);
            for (let i = 0; i < 12; i++) pl(['hit', 'swing', 'kill', 'dash'][i % 4], { at: 0.5 + i * 0.25, k: 'skit' });
            if (cue) for (let i = 0; i < 4; i++) pl(k, { at: 1 + i * 0.65 });
          });
        const [x] = await go(1),
          [y] = await go(0);
        for (let i = 0; i < 4; i++) {
          const a = (1 + i * 0.65) * 44100,
            d = bandE(x, a, a + 6600, f0, f1) - bandE(y, a, a + 6600, f0, f1);
          worst = Math.min(worst, d);
          sum += d;
          n++;
        }
      }
      o.cue[k] = [+worst.toFixed(1), +(sum / n).toFixed(1)];
    }
    // timing: clumsy, uneven ticks must not move a single note off the grid
    const T = [],
      st = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (t, ...r) {
      if (!this.loop) T.push(t);
      return st.call(this, t, ...r);
    };
    let step = 60 / 122 / 4;
    await A.render(
      12,
      (pl, tick, mu) => {
        mu('thread', 2);
        let t = 0;
        while (t < 11.5) {
          tick(t);
          t += Math.random() * 0.19;
        }
      },
      { quiet: 1 },
    );
    AudioBufferSourceNode.prototype.start = st;
    const t0 = Math.min(...T);
    o.time = { n: T.length, off: Math.max(...T.map((t) => Math.abs((t - t0) / step - Math.round((t - t0) / step)) * step)) };
    // voices: thirty sounds at once
    let most = 0;
    await A.render(1, (pl) => {
      for (let i = 0; i < 40; i++)
        pl(
          [
            'hit',
            'kill',
            'boom',
            'swing',
            'shot',
            'step',
            'heavy',
            'dash',
            'heal',
            'charge',
            'slip',
            'ward',
            'bite',
            'eat',
            'tech',
            'block',
            'win',
            'gong',
          ][i % 18],
          { at: i * 0.001 },
        );
      pl('glint');
      most = A.voices();
    });
    o.most = most;
    // brawl at full volume
    o.loud = await A.measure(
      6,
      (pl, tick, mu) => {
        mu('first', 3);
        for (let t = 0; t < 5.8; t += 0.1) tick(t);
        for (let i = 0; i < 60; i++)
          pl(['parry', 'heavy', 'break', 'boom', 'hurt', 'bite', 'glint', 'red'][i % 8], { at: 0.2 + i * 0.09, k: 'shell' });
      },
      { vol: { music: 1, sfx: 1 } },
    );
    const t = performance.now();
    await A.render(0.1, () => {});
    o.ms = performance.now() - t;
    return o;
  },
  [Object.keys(THEMES), Object.keys(STINGS), v ? 24 : 6],
);
if (v)
  for (const g of ['fx', 'st', 'mu'])
    for (const [k, x] of Object.entries(R[g])) console.log('     ', k.padEnd(14), JSON.stringify(x));
const all = [...Object.entries(R.fx), ...Object.entries(R.mu), ...Object.entries(R.st)];
ok(
  'nothing silent',
  all.every(([, x]) => x.peak > 0.02),
  all
    .filter(([, x]) => x.peak <= 0.02)
    .map((x) => x[0])
    .join(),
);
{
  // told apart by ear alone: nearly half as long again, or a third of an octave apart
  const same = [],
    K = Object.keys(R.sw);
  ['swing', 'last swing', 'hit', 'heavy hit'].forEach((n, i) =>
    K.forEach((a, x) =>
      K.slice(x + 1).forEach((c) => {
        const [A, B] = [R.sw[a][i], R.sw[c][i]],
          far = (j, q) => Math.max(A[j], B[j]) / Math.max(1, Math.min(A[j], B[j])) > q;
        if (!far(0, 1.4) && !far(1, 1.26)) same.push([n, a, c, A, B]);
      }),
    ),
  );
  ok('five new swords, each with its own swing and hit', !same.length, same.length ? same : JSON.stringify(R.sw));
  const cry = Object.entries(R.fx).filter(([k]) => k.startsWith('cry '));
  ok('fifteen of them with something to say, all under the warnings', cry.length === 15 && cry.every(([, x]) => x.top < Math.min(R.fx.glint.top, R.fx.red.top)), cry.map(([k, x]) => k.slice(4) + ' ' + x.top).join(', ')); // prettier-ignore
}
ok('nothing clips', all.every(([, x]) => x.peak < 0.98) && R.loud.peak < 1, `brawl at full volume peaks at ${R.loud.peak}`);
const f = R.fx,
  common = ['swing', 'hit', 'heavy', 'dash', 'kill', 'shot', 'boom', 'step', 'heal', 'charge'];
ok(
  'warnings louder than ordinary fighting',
  Math.min(f.glint.top, f.red.top) >=
    Math.max(...['swing', 'hit', 'dash', 'kill', 'shot', 'step', 'heal', 'charge'].map((k) => f[k].top)),
  `glint ${f.glint.top}, red ${f.red.top}, loudest other ${Math.max(...['swing', 'hit', 'dash', 'kill', 'shot'].map((k) => f[k].top))} dB`,
);
ok(
  'footsteps under everything',
  f.step.top < Math.min(...common.filter((k) => k !== 'step').map((k) => f[k].top)) - 3,
  `${f.step.top} dB`,
);
for (const [k, n] of [
  ['glint', 9],
  ['red', 6],
])
  ok(
    `${k} cuts through the loudest fight`,
    R.cue[k][0] >= n,
    `its band rises ${R.cue[k][0]} dB at worst, ${R.cue[k][1]} on average`,
  );
for (const l of v ? [0, 2, 3] : [0, 3]) {
  const L = Object.entries(R.mu)
    .filter(([k]) => k.endsWith(' ' + l))
    .map(([k, x]) => [x.db, k])
    .sort((a, b) => a[0] - b[0]);
  ok(
    `themes evenly loud at layer ${l}`,
    L[L.length - 1][0] - L[0][0] <= (l ? 4 : 8),
    `${L[0].join(' ')} to ${L[L.length - 1].join(' ')}`,
  );
}
ok(
  'music sits under the warnings',
  Math.max(...Object.values(R.mu).map((x) => x.top)) < f.glint.top - 2,
  `loudest music moment ${Math.max(...Object.values(R.mu).map((x) => x.top))} dB`,
);
ok(
  'music stays on the beat with uneven frames',
  R.time.off < 1e-4,
  `${R.time.n} notes, worst ${(R.time.off * 1000).toFixed(3)} ms`,
);
ok('never more than 14 effects at once', R.most <= 14, String(R.most));
await done(b);
