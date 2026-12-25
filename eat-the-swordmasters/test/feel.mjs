// How it feels. pace: drawing sharpness, without a page. The rest is about a pad, and mostly without one either:
//   table: every shape there is, and whether hands could tell them apart        cost: what ten minutes of fighting is to them
//   pads: five sorts of pad, one of which only says that it can                  marks: a tick you can parry by, with your eyes shut
//   hands: presses, sticks and thumbs, on the page      same: a fight is the same fight whether anybody can feel it or not
// SHOW=1 node test/feel.mjs prints how far every shape is from its nearest
import { Pace } from '../src/pace.js';
import { SHAPES, ARTS, Mixer, cut, long, level } from '../src/padshapes.js';
import * as Pf from '../src/padfeel.js';
import * as I from '../src/input.js';
import { SWORDS } from '../src/audio.js';
import { STUFF } from '../src/hitdata.js';
import { Sim, DT } from '../src/sim.js';
import { DIFFS } from '../src/data.js';
import { bot, SKILL } from './bot.mjs';
import { rng } from '../src/road.js';
import { launch, open, ok, done, part } from './lib.mjs';
let b = null;
// a machine: how long a frame takes at each sharpness, and what its screen allows
const play = (p, cost, sec, hz = 60) => {
  let t = 0,
    last = 0;
  const L = [];
  while (t < sec) {
    const ms = Math.max(1000 / hz, Math.ceil(cost(p.px) / (1000 / hz) - 0.01) * (1000 / hz));
    t += ms / 1000;
    if (p.frame(ms / 1000)) (L.push([+t.toFixed(1), +p.px.toFixed(2)]), (last = t));
  }
  return { L, last };
};
if (part('pace')) {
  let p = new Pace(1.5, 3);
  ok('a quick machine is left alone', !play(p, () => 9, 120).L.length && p.px === 1.5);
  p = new Pace(1.5, 3);
  let r = play(p, (x) => 24 * (x / 1.5) ** 2, 20);
  ok('a slow one settles below', p.px < 1.4 && p.px > 0.8 && r.last < 12, JSON.stringify(r.L));
  r = play(p, (x) => 24 * (x / 1.5) ** 2, 600);
  ok('and does not flicker between two', r.L.length <= 8, `${r.L.length} changes in ten minutes`);
  p = new Pace(1.5, 3);
  play(p, (x) => 60 * (x / 1.5) ** 2, 15);
  const low = p.px;
  play(p, () => 9, 120);
  ok('it comes back up when there is room', low < 1.1 && p.px === 1.5, `${low.toFixed(2)} then ${p.px}`);
  p = new Pace(1.5, 3);
  r = play(p, () => 9, 60, 30);
  ok('a phone held at thirty a second stays sharp', p.px === 1.5, JSON.stringify(r.L));
  p = new Pace(1.5, 1);
  ok('never sharper than the screen', p.px === 1);
}

// ---- what a hand would know of a shape. A heavy weight takes a while to get going and to stop, a light one less, a trigger hardly any
const TAU = { s: 34, w: 16, l: 8, r: 8 },
  felt = (S, trig = true, k = 1) => {
    const o = [];
    for (const c of trig ? 'swlr' : 'sw') {
      let v = 0;
      for (let t = 0; t < 1100; t += 5) {
        const x = t < long(S) ? k * level(S, c, t, t + 5) : 0;
        v += (x - v) * (1 - Math.exp(-5 / (x > v ? TAU[c] : TAU[c] * 1.3)));
        o.push(v * (c === 'l' || c === 'r' ? 0.7 : 1));
      }
    }
    return o;
  },
  // one motor
  single = (S) => {
    const a = felt(S, false),
      n = a.length / 2;
    return Array.from({ length: n }, (_, i) => Math.max(a[i], 0.8 * a[n + i]));
  },
  // 0: the same. 1: nothing in common. Allowing for a hand being a little unsure of when it began
  apart = (A, B) => {
    const n = 220;
    let m = 9;
    for (let d = -5; d <= 5; d++) {
      let s = 0,
        a = 0,
        b = 0;
      for (let i = 0; i < A.length; i++) {
        const j = (i % n) + d,
          y = j < 0 || j >= n ? 0 : B[i + d];
        s += (A[i] - y) ** 2;
        a += A[i] ** 2;
        b += y ** 2;
      }
      m = Math.min(m, Math.sqrt(s / (a + b + 1e-9)));
    }
    return m;
  },
  nearest = (L, f) => {
    const F = Object.entries(L).map(([k, S]) => [k, f(S)]),
      o = [];
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) o.push([apart(F[i][1], F[j][1]), F[i][0], F[j][0]]);
    return o.sort((a, b) => a[0] - b[0]);
  };
if (part('table')) {
  const say = (L) => L.slice(0, 5).map((q) => `${q[1]}/${q[2]} ${q[0].toFixed(2)}`).join(', '); // prettier-ignore
  const T = nearest(SHAPES, (S) => felt(S)),
    D = nearest(SHAPES, (S) => felt(S, false)),
    O = nearest(SHAPES, single);
  if (process.env.SHOW) for (const [n, L] of [['triggers', T], ['two motors', D], ['one motor', O]]) console.log(n, say(L.slice(0)), '|', L.slice(5, 16).map((q) => `${q[1]}/${q[2]} ${q[0].toFixed(2)}`).join(', ')); // prettier-ignore
  ok('no two shapes alike, with triggers', T[0][0] > 0.3, say(T));
  ok('nor without', D[0][0] > 0.3, say(D));
  const each = (m, hard, big) => Object.fromEntries(Object.entries(SWORDS).map(([k, S]) => [k, cut(S, m, hard, big)])),
    sw = nearest(each('flesh', 0.8, true), (S) => felt(S)),
    ma = nearest(Object.fromEntries(Object.keys(STUFF).map((m) => [m, cut(SWORDS.drowned, m, 0.8, true)])), (S) =>
      felt(S, false),
    );
  if (process.env.SHOW) console.log('swords', say(sw), 'stuff', say(ma), 'one motor', say(O));
  ok('nor two swords', sw[0][0] > 0.12, say(sw));
  ok('nor two sorts of body, with the same sword', ma[0][0] > 0.12, say(ma));
  const E = (S) => felt(S).reduce((s, v) => s + v * v, 0);
  ok('the last blow of a chain is more than the rest', Object.values(SWORDS).every((S) => E(cut(S, 'flesh', 0.7, true)) > 2 * E(cut(S, 'flesh', 0.35, false)))); // prettier-ignore
  const bad = Object.entries(SHAPES).filter(([, S]) => long(S) > 1700 || !(S.p >= 0) || 'swlr'.split('').some((c) => (S[c] || []).some((q) => q.length !== 4 || q.some((v) => !Number.isFinite(v)) || q[2] > 1 || q[3] > 1))); // prettier-ignore
  ok(
    'every one of them is well formed',
    !bad.length,
    bad.map((q) => q[0]),
  );
  ok(
    'every art is one of them',
    Object.values(ARTS).every((k) => SHAPES[k]),
  );
}
await done(b);
