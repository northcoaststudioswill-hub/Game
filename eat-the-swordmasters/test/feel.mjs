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
const STEP = 100 / 3,
  TAU = { s: 34, w: 16, l: 8, r: 8 },
  felt = (S, trig = true, k = 1) => {
    const o = [];
    for (const c of trig ? 'swlr' : 'sw') {
      let v = 0;
      for (let t = 0; t < 1100; t += 5) {
        // as it is sent: thirty times a second
        const g = Math.floor(t / STEP) * STEP,
          x = t < long(S) + STEP ? k * level(S, c, g, g + STEP) : 0;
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
// ---- pads that are not there. kind: 'dual' | 'trigger' | 'pulse' | 'none' | 'liar'. What it was asked for goes in log: [when, how long, s, w, l, r]
let clock = 0;
function fake(kind) {
  const log = [],
    g = { index: 0, connected: true, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }, // prettier-ignore
    put = (type, o) => {
      log.push(
        Object.assign([clock, o.duration, o.strongMagnitude, o.weakMagnitude, o.leftTrigger || 0, o.rightTrigger || 0], { type }),
      );
      return kind === 'liar' ? Promise.reject(new Error('no')) : Promise.resolve('complete');
    };
  if (kind === 'pulse')
    g.hapticActuators = [{ pulse: (v, ms) => put('pulse', { duration: ms, strongMagnitude: v, weakMagnitude: 0 }) }];
  else if (kind !== 'none')
    g.vibrationActuator = { effects: kind === 'dual' ? ['dual-rumble'] : ['dual-rumble', 'trigger-rumble'], playEffect: put };
  Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [g] }, configurable: true });
  globalThis.addEventListener ??= () => {};
  globalThis.document ??= { addEventListener() {}, activeElement: null };
  return { g, log };
}
const idle = { sim: { hitduel: null }, mode: 'fight', paused: false, panel: null, low: false },
  // n sixtieths of a second
  go = (n, q = idle, f) => {
    for (let i = 0; i < n; i++) {
      f && f(i);
      Pf.frame(1 / 60, q);
      clock += 1000 / 60;
    }
  },
  // what a motor was really made to do, a thousandth of a second at a time: the next one takes the place of the last
  played = (log, m = 2) => {
    const o = [];
    log.forEach((e, i) => {
      const end = Math.min(e[0] + e[1], log[i + 1] ? log[i + 1][0] : 1e12);
      for (let t = Math.round(e[0]); t < end; t++) o[t - Math.round(log[0][0])] = e[m];
    });
    return Array.from(o, (v) => v || 0);
  };
if (part('cost')) {
  // every floor's room and master, over and over, for a quarter of an hour of fighting by somebody good and somebody who is not
  const { FLOORS } = await import('../src/data.js');
  for (const who of ['good', 'new']) {
    const { log } = fake('trigger');
    clock = 0;
    const r = rng(7),
      min = [],
      count = {};
    let at = 0,
      quick = 0;
    for (let n = 0; clock < 15 * 60e3; n++) {
      const sim = new Sim({ seed: n * 31 + 5, diff: 'swim' }),
        F = FLOORS[n % 5],
        think = bot(sim, SKILL[who], r);
      sim.p.blade = Object.keys(SWORDS)[n % 6];
      sim.p.techs = ['cut', 'reed', 'abbot'];
      sim.p.tech = sim.p.techs[n % 3];
      n % 3
        ? sim.startWaves(
            [
              ['skit', 'spear'],
              ['shell', 'jelly'],
            ],
            n % 5,
          )
        : sim.startMaster(F.master, n % 5);
      for (let i = 0; i < 60 * 90 && sim.state === 'fight'; i++) {
        sim.step({ mx: 0, mz: 0, aim: null, guard: false, atkH: false, ...think() });
        const E = sim.ev;
        sim.ev = [];
        for (const v of E) ((count[v.k] = (count[v.k] || 0) + 1), Pf.event(v, sim, 0));
        go(1, { ...idle, sim });
      }
      go(60); // a breath between rooms
    }
    // a minute at a time: the same as the heavy one flat out for so many seconds
    for (const e of log) {
      const m = Math.floor(e[0] / 60e3),
        next = log[++at],
        ms = Math.min(e[1], next ? next[0] - e[0] : e[1]);
      min[m] = (min[m] || 0) + (ms * (e[2] ** 2 + 0.4 * e[3] ** 2 + 0.2 * (e[4] ** 2 + e[5] ** 2))) / 1000;
      if (next && next[0] - e[0] < 13) quick++;
    }
    const top = Math.max(...min),
      mean = min.reduce((a, b) => a + b, 0) / min.length;
    ok(`${who}: never more than five seconds of it in any minute of fighting`, top < 5 && mean > 0.8, `mean ${mean.toFixed(1)} s, worst ${top.toFixed(1)} s, ${(log.length / (clock / 1000)).toFixed(1)} sent a second`); // prettier-ignore
    ok(
      `${who}: not sent more often than there is any use for`,
      quick < log.length * 0.01 && log.length / (clock / 1000) < 22,
      quick,
    );
    if (process.env.SHOW) console.log(count, min.map((v) => v.toFixed(1)).join(' '));
  }
}
if (part('pads')) {
  const tick = () => new Promise((r) => setTimeout(r, 0));
  fake('none');
  go(2400); // hands that have had nothing yet
  for (const kind of ['dual', 'trigger', 'pulse', 'none', 'liar']) {
    const { log } = fake(kind);
    Pf.hush();
    go(30);
    log.length = 0;
    Pf.hum('parry', 1, 1, undefined, 0);
    go(1);
    const first = log.length;
    for (let i = 0; i < 40; i++) (go(1), await tick());
    const end = log.length;
    go(60);
    if (kind === 'none') {
      ok('a pad that cannot is left alone', !log.length);
      continue;
    }
    if (kind === 'liar') {
      ok('one that says it can and will not: without the triggers, and then not at all', log.length < 12 && log.some((e) => e.type === 'trigger-rumble') && log.at(-1).type === 'dual-rumble', log.length); // prettier-ignore
      const n = log.length;
      for (let i = 0; i < 20; i++) (Pf.hum('parry', 1, 1, undefined, 0), go(5), await tick());
      ok('and it is not asked again for a while', log.length - n < 6, log.length - n);
      continue;
    }
    const s = played(log),
      late = log.slice(1).map((e, i) => e[0] - log[i][0]);
    ok(`${kind}: sent in the very frame it happened`, first === 1 && log[0][2] > 0.8, log[0]);
    ok(`${kind}: then thirty times a second, and no more once it is over`, Math.min(...late) > 30 && Math.max(...late) < 55 && end === log.length && end < 14, [end, late.map(Math.round)]); // prettier-ignore
    ok(`${kind}: and it is over when it should be`, s.length > 250 && s.length < 420, s.length);
    ok(`${kind}: triggers only where there are some`, log.every((e) => e.type === (kind === 'trigger' ? 'trigger-rumble' : kind === 'pulse' ? 'pulse' : 'dual-rumble')) && (kind !== 'trigger' || log[0][4] > 0.8)); // prettier-ignore
    if (kind === 'trigger') {
      Pf.pf.trig = 0;
      log.length = 0;
      Pf.hum('pull', 1, 1, undefined, 0);
      go(10);
      ok('and not if they have been turned off', log.length > 2 && log.every((e) => e.type === 'dual-rumble'));
      Pf.pf.trig = 1;
      go(60);
    }
  }
  // ---- several at once
  const { log } = fake('dual');
  Pf.hush();
  go(60 * 40);
  const run = (f, n = 40) => ((log.length = 0), go(n, idle, f), log.slice());
  const alone = run((i) => i === 0 && Pf.hum('goP', 1, 1, undefined, 0));
  const busy = run((i) => {
    if (i === 0) (Pf.hum('phase', 1, 1, undefined, 0), Pf.hum('wave', 1, 1, undefined, 0));
    if (i === 14) Pf.hum('goP', 1, 1, undefined, 0);
  });
  const w = busy.find((e) => e[3] > 0.95);
  ok('a warning is heard over anything', alone[0][3] === 1 && w && w[2] < 0.15 && w[0] - busy[0][0] <= 14 * 16.7 + 17, w);
  const cuts = run((i) => i % 6 === 0 && Pf.hum(cut(SWORDS.penance, 'flesh', 1, true), 1, 1, 'cut', 0) && i === 12 && Pf.hum('parry', 1, 1, undefined, 0), 30); // prettier-ignore
  ok('and your own cuts go quiet for a parry, but not away', cuts.filter((e) => e[0] - cuts[0][0] > 260).some((e) => e[2] > 0.1 && e[2] < 0.5), cuts.map((e) => e[2])); // prettier-ignore
  // however many it goes through
  go(2400);
  const one = run((i) => i === 0 && Pf.hum(cut(SWORDS.oar, 'reed', 0.5, false), 1, 1, 'cut', 0));
  go(2400);
  const five = run((i) => i === 0 && [1, 2, 3, 4, 5].forEach(() => Pf.hum(cut(SWORDS.oar, 'reed', 0.5, false), 1, 1, 'cut', 0)));
  ok('one cut through five people is one cut', JSON.stringify(one.map((e) => e.slice(1))) === JSON.stringify(five.map((e) => e.slice(1)))); // prettier-ignore
  // hands that have had a lot of it are given less, and warnings are not
  const sum = (L) => L.reduce((s, e) => s + e[1] * e[2] ** 2, 0),
    hit = () => run((i) => i === 0 && Pf.hum('fell', 1, 1, undefined, 0), 20),
    fresh = sum(hit());
  for (let i = 0; i < 120; i++) (Pf.hum('hurt', 1, 1.7, undefined, 0), go(20));
  const tired = sum(hit()),
    warn = run((i) => i === 0 && Pf.hum('goD', 1, 1, undefined, 0));
  ok('less and less if it never stops, and never less of a warning than you would notice', tired < fresh * 0.6 && warn[0][2] >= 0.75, [tired / fresh, warn[0][2]]); // prettier-ignore
  go(60 * 40);
  ok('and all of it again after a rest', sum(hit()) > fresh * 0.95);
  // ---- stopping
  for (const [n, q] of [
    ['stopping the game', { ...idle, paused: true }],
    ['going home', { ...idle, mode: 'shore' }],
  ]) {
    go(10);
    log.length = 0;
    Pf.hum('dead', 1, 1, undefined, 0);
    go(4);
    const k = log.length;
    go(30, q);
    ok(`${n} stops it there and then`, k >= 1 && log.length === k + 1 && log[k][2] === 0 && log[k][1] < 5, log.slice(k));
  }
  log.length = 0;
  Pf.hum('dead', 1, 1, undefined, 0);
  go(4);
  Pf.hush(); // what looking away does
  ok('and so does looking away', log.at(-1)[2] === 0);
  I.feel.buzz = 0;
  log.length = 0;
  Pf.hum('dead', 1, 1, undefined, 0);
  go(30);
  ok('at nothing there is nothing', !log.length);
  I.feel.buzz = 0.5;
  Pf.hum('dead', 1, 1, undefined, 0);
  go(30);
  ok('and at half there is half', Math.max(...log.map((e) => e[2])) <= 0.5 && log.length > 5);
  I.feel.buzz = 1;
}
if (part('marks')) {
  // Somebody who can see nothing and hear nothing, who walks up to people and does what their hands say, and nothing else. late: how long
  // they take about it, in sixtieths. And the same person with a pad that says nothing
  Pf.pf.marks = 1;
  const blind = (diff, late, on = 1, assist = 1) => {
    let hurt = 0,
      met = 0,
      parry = 0,
      slip = 0;
    const off = [];
    for (let n = 0; n < 24; n++) {
      const { log } = fake('trigger');
      Pf.hush();
      I.feel.buzz = on;
      // whoever is on the pad is whoever is holding it: a press is how the page finds out
      const sim = new Sim({ seed: n * 17 + 3, diff });
      sim.assist = assist;
      n % 4 === 3 ? sim.startMaster(['reed', 'toad', 'abbot', 'thread', 'cook', 'lamp'][(n / 4) | 0], 0) : sim.startWaves([[['skit', 'spear', 'shell', 'eel', 'urchin'][n % 5]]], 0); // prettier-ignore
      const due = [];
      let last = 0,
        told = null;
      for (let i = 0; i < 60 * 16; i++) {
        sim.p.hp = sim.p.max;
        const inp = { mx: 0, mz: 0, aim: null, guard: false, atkH: false },
          T = sim.target(),
          d = T ? Math.hypot(T.x - sim.p.x, T.z - sim.p.z) : 0;
        if (T && d > 1.7) ((inp.mx = (T.x - sim.p.x) / d), (inp.mz = (T.z - sim.p.z) / d));
        for (; last < log.length; last++) {
          const [, , s, w] = log[last];
          if (w > 0.7 && s < 0.2) (due.push([i + late, 'guardP']), (told = [sim.t, 0]));
          else if (s > 0.7 && w < 0.2) (due.push([i + late, 'dash']), (told = [sim.t, 1]));
        }
        while (due.length && due[0][0] <= i) inp[due.shift()[1]] = true;
        sim.step(inp);
        Pf.warned(sim);
        const E = sim.ev;
        sim.ev = [];
        for (const v of E) {
          if (v.k === 'hurt' && told) (off.push(sim.t - told[0] - Pf.lead(sim, !!told[1])), (told = null));
          if (v.k === 'hurt') (hurt++, met++);
          if (v.k === 'parry') (parry++, met++);
          if (v.k === 'slip') (slip++, met++);
          Pf.event(v, sim, 0);
        }
        go(1, { ...idle, sim });
      }
    }
    I.feel.buzz = 1;
    return { ok: 1 - hurt / met, met, parry, slip, off };
  };
  // the marks go to whichever pad is in use, so one has to be
  const { g } = fake('trigger');
  g.buttons[2].pressed = true;
  I.poll(() => null);
  g.buttons[2].pressed = false;
  I.poll(() => null);
  const say = (r) => `${(100 * r.ok).toFixed(0)}% of ${r.met}, ${r.parry} parried, ${r.slip} slipped`,
    none = blind('swim', 0, 0);
  for (const [diff, late, want] of [
    ['swim', 0, 0.93],
    ['swim', 3, 0.93],
    ['swim', 5, 0.85],
    ['tide', 6, 0.9],
    ['abyss', 2, 0.85],
  ]) {
    const r = blind(diff, late);
    ok(`eyes shut, ${diff}, ${Math.round(late * 16.7)} ms to press: they are answered`, r.ok >= want, say(r));
    if (!late) {
      const o = blind(diff, 1e9).off.sort((a, b) => a - b),
        at = (k) => o[Math.floor(k * (o.length - 1))] * 1000;
      ok('the tick comes when the rules say, to a step', Math.abs(at(0.5)) < 26 && at(0.9) - at(0.1) < 36, [at(0.1), at(0.5), at(0.9)].map(Math.round)); // prettier-ignore
    }
  }
  ok('and without it they are not', none.ok < 0.25, say(none));
  Pf.pf.marks = 0;
}
await done(b);
