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
// ---- on the page, with a pad that is not there
const PAD = () => {
  window.gp = { index: 0, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), log: [], vibrationActuator: { effects: ['dual-rumble', 'trigger-rumble'], playEffect: (type, o) => (gp.log.push({ type, ...o }), Promise.resolve('complete')) } }; // prettier-ignore
  navigator.getGamepads = () => [gp];
  window.put = (i, v) => ((gp.buttons[i].pressed = !!v), (gp.buttons[i].value = v ? 1 : 0));
  // one frame with that down, and then not
  window.tap = (i) => (put(i, 1), adv(1, null, false), put(i, 0));
  window.stick = (a, l, k = 0) => ((gp.axes[k] = Math.sin(a) * l), (gp.axes[k + 1] = Math.cos(a) * l));
  // a room with people in it who do nothing. L: [x, z] of each, from you
  window.room = (L = []) => {
    const G = __ets,
      s = G.sim;
    gp.axes.fill(0);
    adv(40, null, false);
    s.p.hp = s.p.max;
    s.goal = null;
    s.waves = [];
    while (s.enemies.length > Math.max(1, L.length)) s.enemies.pop();
    while (s.enemies.length < L.length) s.spawn('skit', 0, -5);
    s.enemies.forEach((e, i) => Object.assign(e, { x: L[i] ? L[i][0] : 9, z: L[i] ? L[i][1] : 6, d: { ...e.d, strings: [], keep: 0, sp: 0, spd: 0, speed: 0 }, cool: 1e9, st: 'idle', spawnT: 0, hp: 900, max: 900, post: 0, vx: 0, vz: 0, atk: null })); // prettier-ignore
    Object.assign(s.p, {
      x: 0,
      z: 0,
      a: 0,
      vx: 0,
      vz: 0,
      st: 'free',
      combo: 0,
      comboT: 0,
      dash: 1,
      dashCd: 0,
      buf: null,
      inv: 0,
      meter: 3,
    });
    s.ev = [];
  };
  window.near = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  __ets.goto(0, 1);
  adv(120, null, false);
};
if (part('hands')) {
  b = await launch();
  const p = await open(b, { every: 1 });
  await p.evaluate(PAD);
  // a thumb that lets go at about the moment the other one presses. A stick takes a few frames to come back, and goes past the middle
  const dash = await p.evaluate(() => {
    const G = __ets,
      SPRING = [0.55, 0.2, -0.24, -0.1, 0],
      O = { let: [], one: [], idle: [], cross: [], rise: [] },
      go = (off, way) => {
        // off: how many frames after letting go it is pressed
        room();
        for (let i = 0; i < 24; i++) {
          stick(way, 1, G.I.feel.stick ? 2 : 0);
          adv(1, null, false);
        }
        for (let i = 0; i < 20; i++) {
          stick(way, SPRING[Math.min(4, i)], G.I.feel.stick ? 2 : 0);
          i === off ? tap(0) : adv(1, null, false);
          if (G.sim.p.st === 'dash') return near(G.sim.p.da, way);
        }
        return 9;
      };
    for (let i = 0; i < 16; i++) for (const off of [0, 1, 2, 3, 5]) O.let.push(go(off, (i / 16) * 6.283));
    G.I.feel.stick = 1;
    for (let i = 0; i < 8; i++) for (const off of [6, 12]) O.one.push(go(off, (i / 8) * 6.283));
    G.I.feel.stick = 0;
    // nobody is pushing anything, and has not been for a while: backwards, as ever
    room();
    stick(1.57, 1);
    adv(20, null, false);
    gp.axes.fill(0);
    adv(20, null, false);
    const a = G.sim.p.a;
    tap(0);
    O.idle.push(near(G.sim.p.da, a + Math.PI));
    // two ways on the cross, one of them let go of a moment before the other
    for (const k of [1, 2]) {
      room();
      put(12, 1);
      put(15, 1);
      adv(20, null, false);
      put(15, 0);
      adv(k, null, false);
      tap(0);
      put(12, 0);
      O.cross.push(near(G.sim.p.da, (Math.PI * 3) / 4));
    }
    // and a push that has only just begun
    room();
    stick(2, 0.24);
    tap(0);
    O.rise.push(near(G.sim.p.da, 2));
    return O;
  });
  const worst = (L) => +Math.max(...L).toFixed(2);
  ok('a dash goes where the stick was, whichever thumb lets go first', worst(dash.let) < 0.07, [worst(dash.let), dash.let.filter((v) => v > 0.07).length + ' of ' + dash.let.length]); // prettier-ignore
  ok(
    'and with one thumb for both',
    worst(dash.one) < 0.07,
    dash.one.map((v) => +v.toFixed(2)),
  );
  ok('it is backwards if nothing is being pushed', dash.idle[0] < 0.05, dash.idle);
  ok('a corner of the cross stays a corner, and a push that has only just begun is a push', worst([...dash.cross, ...dash.rise]) < 0.07, [dash.cross, dash.rise]); // prettier-ignore
  // ---- who is hit
  const cut = await p.evaluate(() => {
    const G = __ets,
      O = {},
      at = (a, d) => [Math.sin(a) * d, Math.cos(a) * d],
      who = (L, way, f) => {
        room(L);
        const s = G.sim;
        f && f(s);
        stick(way, 1);
        adv(1, null, false);
        Object.assign(s.p, { x: 0, z: 0, vx: 0, vz: 0 });
        tap(2);
        return s.enemies.findIndex((e) => near(Math.atan2(e.x - s.p.x, e.z - s.p.z), s.p.a) < 0.02);
      };
    // straight at the far one, with somebody nearer half a turn of the wrist to one side
    O.far = [0.45, 0.6, 0.9, -0.5].map((o) => who([at(1 + o, 1.7), at(1, 3.6)], 1));
    O.near = who([at(1.12, 1.7), at(1, 3.6)], 1); // nearly in the way
    // two as near as each other: whichever it is nearer to
    O.two = [-0.6, -0.3, -0.12, 0.12, 0.3, 0.6].map((o) => who([at(-0.7, 2), at(0.7, 2)], o));
    // between them is whoever you are on
    who([at(-0.6, 2), at(0.6, 2)], 0.6);
    adv(24, null, false);
    stick(0.02, 1);
    Object.assign(G.sim.p, { x: 0, z: 0 });
    adv(1, null, false);
    tap(2);
    adv(2, null, false);
    O.same = near(G.sim.p.a, 0.6) < 0.2;
    // lying down behind you
    const down = (s) => Object.assign(s.enemies[0], { st: 'broken', t: 0, bit: false });
    O.down = [who([at(2.6, 2), at(0, 2)], 0, down), who([at(1.3, 2), at(0, 3.9)], 0.7, down)];
    // pointed at with the other stick, by a thumb that then has to go and press the button
    O.other = [3, 9, 14].map((n) => {
      room([at(-0.8, 2), at(2.4, 2.4)]);
      stick(2.4, 1, 2);
      adv(10, null, false);
      gp.axes.fill(0);
      adv(n, null, false);
      tap(2);
      return near(G.sim.p.a, 2.4) < 0.15;
    });
    // and pressed while the last one is still going on: it waits its turn, and it is still for them
    room([at(-0.8, 2), at(2.4, 2.4)]);
    stick(-0.8, 1);
    tap(2);
    stick(2.4, 1);
    adv(6, null, false);
    tap(2);
    gp.axes.fill(0);
    let n = 0;
    while (G.sim.p.combo !== 1 && n++ < 40) adv(1, null, false);
    O.wait = near(G.sim.p.a, 2.4) < 0.5;
    // nobody that way at all: whoever is near, as it always was
    O.none = who([at(3, 2)], 0);
    return O;
  });
  ok(
    'pointed straight at somebody, that is who you cut, whoever is beside them',
    cut.far.every((v) => v === 1),
    cut.far,
  );
  ok('unless somebody is nearly in the way', cut.near === 0, cut.near);
  ok('of two, the one it is nearer to', cut.two.join() === '0,0,0,1,1,1', cut.two);
  ok('and between them, whoever you were on', cut.same);
  ok('somebody lying down behind you can wait, if you are pointing at somebody else', cut.down.join() === '1,0', cut.down);
  ok('pointing lasts as long as it takes a thumb to get to the button', cut.other.every(Boolean), cut.other);
  ok('a cut that has to wait is still for whoever it was for', cut.wait);
  ok('and with nobody that way it finds whoever is near', cut.none === 0, cut.none);
  // ---- walking
  const walk = await p.evaluate(() => {
    const G = __ets,
      O = [];
    for (const l of [0.15, 0.24, 0.3, 0.45, 0.65, 0.92]) {
      room();
      stick(1.57, l);
      adv(30, null, false);
      const s = G.sim.p,
        x = s.x;
      adv(30, null, false);
      O.push([l, +((s.x - x) * 2).toFixed(2), +near(s.a, 1.57).toFixed(2)]);
    }
    // and round
    stick(-1.57, 1);
    room();
    stick(1.57, 1);
    adv(20, null, false);
    stick(-1.57, 1);
    let turn = 0,
      back = 0;
    while (G.sim.p.vx > 0 && back++ < 60) adv(1, null, false);
    turn = back;
    while (near(G.sim.p.a, -1.57) > 0.1 && turn++ < 60) adv(1, null, false);
    // up with the sword, and still walking
    room();
    stick(1.57, 1);
    put(5, 1);
    adv(30, null, false);
    const x = G.sim.p.x;
    adv(30, null, false);
    const up = [G.sim.p.st, +((G.sim.p.x - x) * 2).toFixed(2)];
    put(5, 0);
    return { O, back, turn, up };
  });
  ok('the further it is pushed the faster you go, and a hair out of the middle is slow', walk.O[0][1] === 0 && walk.O.every((q, i) => !i || q[1] > walk.O[i - 1][1] + 0.3) && walk.O[1][1] < 2 && walk.O.at(-1)[1] > 6, walk.O); // prettier-ignore
  ok(
    'and always face the way you are going',
    walk.O.slice(1).every((q) => q[2] < 0.05),
    walk.O.map((q) => q[2]),
  );
  ok(
    'turned right round',
    walk.back <= 4 && walk.turn <= 12,
    `${walk.back} frames until you are going the other way, ${walk.turn} to face it`,
  );
  ok('and you can walk with the sword up', walk.up[0] === 'guard' && walk.up[1] > 1.5, walk.up);
  // ---- how long from a press to the picture
  const seen = await p.evaluate(() => {
    const G = __ets,
      O = {},
      c = document.createElement('canvas'),
      x = c.getContext('2d', { willReadFrequently: true }),
      gl = G.R.domElement;
    c.width = 320;
    c.height = 180;
    const look = () => (x.drawImage(gl, 0, 0, 320, 180), x.getImageData(0, 0, 320, 180).data.slice()),
      differ = (a, b) => {
        let n = 0;
        for (let i = 0; i < a.length; i += 4)
          if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++;
        return n;
      };
    for (const [n, i] of [
      ['cut', 2],
      ['parry', 5],
      ['dash', 0],
      ['art', 3],
    ]) {
      room([[0, -3]]);
      adv(200, null, false);
      let last = null,
        quiet = 0;
      for (let j = 0; j < 5; j++) {
        adv(1, null, true);
        const q = look();
        if (last) quiet = Math.max(quiet, differ(last, q));
        last = q;
      }
      put(i, 1);
      const L = [];
      for (let j = 1; j < 7; j++) {
        adv(1, null, true);
        put(i, 0);
        const q = look();
        L.push(differ(last, q));
        last = q;
      }
      O[n] = [1 + L.findIndex((v) => v > quiet * 1.5 + 8), quiet, L];
    }
    return O;
  });
  for (const [k, v] of Object.entries(seen))
    ok(`${k}: the first picture after the press is different`, v[0] === 1, `frame ${v[0]}; still ${v[1]}, then ${v[2]}`);
}
if (part('same')) {
  // the same fight, by the same bot with the same pad, with everything that can be felt and with nothing: on the page, and written down
  b ||= await launch();
  const go = async (buzz) => {
    const p = await open(b, { save: { v: 1, tutDone: 1, opt: { buzz, pfMarks: buzz ? 1 : 0 } } });
    await p.evaluate(PAD);
    return p.evaluate(() => {
      const G = __ets,
        out = [];
      let n = 0;
      Math.random = () => ((n = (n * 16807 + 11) % 2147483647), n / 2147483647);
      G.goto(0, 3, [], ['reed', 'abbot', 'thread', 'lamp', 'first']);
      gp.log.length = 0;
      const s = () => G.sim;
      s().seed = 12345;
      for (let i = 0; i < 60 * 50; i++) {
        const p = s().p,
          e = s().enemies.find((q) => q.master) || s().enemies[0];
        if (G.at === 'minfo') tap(0);
        if (e) {
          const a = Math.atan2(e.x - p.x, e.z - p.z),
            d = Math.hypot(e.x - p.x, e.z - p.z);
          stick(a + (i % 90 < 20 ? 2 : 0), d > 2 ? 1 : 0.3);
          put(2, i % 23 < 3);
          put(5, e.st === 'glint' && s().glint - e.t < 0.1);
          put(3, i % 400 < 3);
        }
        adv(1, null, false);
        if (i % 30 === 0) out.push([p.hp, +p.x.toFixed(6), +p.z.toFixed(6), e ? +e.hp.toFixed(4) : 0].join());
      }
      const T = G.ring.rec && G.ring.rec.data();
      return {
        out: out.join('|'),
        tape: JSON.stringify(T && T.i),
        log: gp.log.length,
        marks: gp.log.filter(
          (q) => q.rightTrigger > 0.7 && q.weakMagnitude > 0.7 && q.strongMagnitude < 0.2 && q.leftTrigger < 0.2,
        ).length,
        hp: s().p.hp,
        type: [...new Set(gp.log.map((q) => q.type))],
      };
    });
  };
  const A = await go(1),
    B = await go(0);
  ok('a fight is the same fight, felt or not', A.out === B.out && A.tape === B.tape && A.out.length > 500, [
    A.out.length,
    A.tape.length,
  ]);
  ok('with the marks in it', A.marks > 3, A.marks);
  ok('and it was felt, once, and not at all', A.log > 100 && B.log === 0, [A.log, B.log, A.type]);
}
await done(b);
