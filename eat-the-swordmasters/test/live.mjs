// A whole life in node: hunts played by bots with everything growth.js adds, coming home, talking, wanting, going out again.
import { Sim } from '../src/sim.js';
import * as Grow from '../src/growth.js';
import * as D from '../src/deeds.js';
import * as T from '../src/shoretalk.js';
import { FLOORS, MUTATIONS, DEEP, SEATS, MASTERS, BLADES } from '../src/data.js';
import { ease, ROOMS, room, bond, terms, hunt, beaten, offers, claim, HAZ, seat, stranger, resolve } from '../src/run.js';
import { bot, SKILL } from './bot.mjs';
import { mendLedger } from '../src/save.js';
export const rng = (seed) => {
  let s = (seed * 7919 + 13) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
};
export const person = (o = {}) => ({ led: mendLedger({ blade: 'drowned', blades: ['drowned'], m: {}, ...o.led }), S: { ...T.blank(), ...o.S }, ends: o.ends || {} }); // prettier-ignore
const beats = (k) => ({ cook: 'abbot', puppet: 'thread', toad: 'reed', moth: 'lamp' })[k] || k;
// how a bot copes with the way it set out, and with whatever it has been asked to try. how: { inp(i, sim, run) }
const cope = (run, i) => {
  if (run.way === 'planted' && i.dash) return { ...i, dash: 0, guardP: 1, guard: 1 };
  if (run.way === 'loose' && i.guardP) return { ...i, guardP: 0, guard: 0, dash: 1 };
  return i;
};
// o: { skill, diff, seed, eats(f, k) => bool, fall: leave after this many falls, leave: go home after beating this floor, door(offers, run), inp, stay(run) }
export function play(P, o = {}) {
  const R = o.R || rng(o.seed || 1),
    g = P.led.grow,
    diff = o.diff || 'swim',
    run = {
      deeds: { hunt: 1, floor: 1 }, seats: seat(R, P.led.m), terms: {}, came: {}, met: [], floor: 0, room: 0, door: 'hunt', pooled: 0,
      deaths: 0, fell: 0, eaten: [], spared: [], diff, time: 0, blade: P.led.blade, hunt: hunt(R, P.led.pell), ...o.run,
    }; // prettier-ignore
  if (o.way) g.way = o.way;
  Grow.ready(run, g, P.led, P.S);
  if (o.seats) run.seats = o.seats;
  T.began(P.S);
  const before = { ...P.led.deeds },
    met = [],
    c = () => Grow.context(g, P.led, { run, sim, shore: P.S, ends: P.ends }),
    look = () => met.push(...Grow.check(g, c(), R));
  let sim = new Sim({ seed: (R() * 1e9) | 0, diff }),
    H;
  sim.p.blade = run.blade;
  if ((P.led.pell || {}).n >= 5) sim.p.whet = 1;
  Grow.outfit(sim, run, R);
  if (o.start) o.start(sim, run);
  H = new Grow.Hunt(run, sim);
  const p = sim.p;
  let falls = 0;
  const fight = (start) => {
    for (let fell = 0; ; fell++) {
      start();
      ease(sim, fell);
      const b = bot(sim, SKILL[o.skill || 'ok'], R);
      let n = 0;
      while (sim.state === 'fight' && n++ < 60 * 300) {
        const E = sim.ev;
        sim.ev = [];
        for (const v of E) {
          D.tally(run.deeds, v, p);
          H.on(v);
          if (v.k === 'left') P.led.pell = beaten(run, v.e, v.how) || P.led.pell;
        }
        if (E.length) look();
        let i = b();
        if (o.inp) i = o.inp(i, sim, run) || i;
        i = cope(run, i);
        Grow.gate(run, i);
        sim.step(i);
        H.tick();
        run.time += 1 / 60;
      }
      const E = sim.ev;
      sim.ev = [];
      for (const v of E) {
        D.tally(run.deeds, v, p);
        H.on(v);
        if (v.k === 'left') P.led.pell = beaten(run, v.e, v.how) || P.led.pell;
      }
      look();
      if (sim.state !== 'dead') return sim.state !== 'fight';
      falls++;
      run.deaths++;
      run.fell = fell + 1;
      if ((o.fall && falls >= o.fall) || fell > 25) return false;
      p.hp = p.max;
      p.saved = 0;
    }
  };
  const growOne = (L) => {
    const q = Grow.pool(run, p, L),
      m = o.pick ? q.find((x) => x.id === o.pick) || q[(R() * q.length) | 0] : q[(R() * q.length) | 0];
    if (!m) return;
    p.mut[m.id] = 1;
    if (m.id === 'stomach') ((p.max += 30), (p.hp += 30));
  };
  let how = 'won';
  climb: for (; run.floor < FLOORS.length; run.floor++) {
    const f = run.floor,
      k = run.seats[f];
    run.pooled = run.metNow = 0;
    run.door = 'hunt';
    D.add(run.deeds, 'floor', f + 1);
    if (k !== 'first')
      for (let r = 0; r < ROOMS; r++) {
        run.room = r;
        if (r) {
          const L = offers(R, run);
          run.door = (o.door && o.door(L, run)) || (p.hp < p.max * 0.45 && L.includes('pool') ? 'pool' : L[(R() * L.length) | 0]);
          D.add(run.deeds, 'door_' + run.door);
        }
        if (run.door === 'stranger') {
          const q = stranger(R, run);
          run.met.push(q.id);
          run.metNow = 1;
          D.add(run.deeds, 'met_' + q.id);
          const pick =
            q.opts.find((x) => x.fx === 'teach') && run.seek.includes('student') ? q.opts[0] : q.opts[(R() * q.opts.length) | 0];
          resolve(sim, run, pick.fx, R);
          continue;
        }
        if (run.door === 'pool') {
          run.pooled = 1;
          claim(sim, 'pool');
          continue;
        }
        const W = Grow.waves(run, room(R, run));
        sim.hunter = run.hunt;
        run.fell = 0;
        if (!fight(() => sim.startWaves(W, f, HAZ[f]))) {
          how = 'left';
          break climb;
        }
        sim.heal(p.max * Grow.rest(run));
        claim(sim, run.door);
        for (let n = Grow.twice(run) && run.door === 'hunt' ? 2 : 1; n--;)
          if (run.door === 'hunt') growOne(MUTATIONS);
          else if (run.door === 'elite') growOne(DEEP);
      }
    run.room = ROOMS;
    if (terms(run)) run.terms[k] = o.terms || (R() < 0.5 ? 'yes' : 'no');
    const B = bond(run);
    if (B && B.feed) sim.heal(999);
    run.fell = 0;
    if (!fight(() => sim.startMaster(k, f, B))) {
      how = 'left';
      break;
    }
    const eat = o.eats ? !!o.eats(f, k) : R() < 0.5,
      m = (P.led.m[k] = P.led.m[k] || { ate: 0, spared: 0 }),
      b = Object.keys(BLADES).find((q) => BLADES[q].from === beats(k));
    m[eat ? 'ate' : 'spared']++;
    if (b && !P.led.blades.includes(b)) P.led.blades.push(b);
    T.note(P.S, P.led, k, eat);
    Grow.chose(g, k, eat);
    for (const q of ['master_' + k, (eat ? 'ate_' : 'spared_') + k, 'blade_' + p.blade]) D.add(run.deeds, q);
    (eat ? run.eaten : run.spared).push(k);
    if (k !== 'first') {
      if (eat) {
        if (!p.techs.includes(k)) p.techs.push(k);
        p.tech = k;
      } else {
        p.lesson[k] = 1;
        if (k === 'abbot') p.max += 40;
      }
      p.hp = p.max;
      p.saved = 0;
    }
    look();
    if (o.leave === f + 1) {
      run.floor++;
      how = 'left';
      break;
    }
  }
  if (how === 'won') {
    run.floor = 4;
    const id = run.eaten.length >= 4 && run.eaten.includes('first') ? 'eater' : run.spared.length >= 4 && run.spared.includes('first') ? 'school' : 'between'; // prettier-ignore
    P.ends[id] = 1;
    D.add(run.deeds, 'end_' + id);
    D.add(run.deeds, 'won');
    Grow.finished(run, 'won');
    run.over = 'won';
    P.led.deeds = D.fold(P.led.deeds, run.deeds);
  }
  const got = Grow.arrive(g, P.led, run, { shore: P.S, ends: P.ends, life: before, left: how === 'left', rnd: R });
  if (!run.over) {
    // gone back up from the bottom: what was half done is over
    run.over = 'left';
    P.led.deeds = D.fold(P.led.deeds, run.deeds);
  }
  T.arrive(P.S, { deaths: run.deaths, end: how === 'won' ? 'between' : null, floor: run.floor });
  return { run, how, met, got, falls, sim, P };
}
export const born = (P, R) => ((P.led.grow = Grow.begin(P.led, { shore: P.S, ends: P.ends }, R)), P);
// a visit to the shore: talk to everybody until they only have small talk. gives: what you do when asked for a thing you found
export function visit(P, { gives = true, each = 2 } = {}) {
  const g = P.led.grow,
    c = T.context(P.S, P.led, { ends: P.ends, more: Grow.voices(g, Grow.context(g, P.led, { shore: P.S, ends: P.ends })) }),
    heard = [];
  const m = T.moment(c);
  if (m && !m.done) {
    T.saw(P.S, m.m.id);
    heard.push('moment:' + m.m.id);
  }
  for (const k of c.home)
    for (let i = 0; i < each; i++) {
      const r = T.talk(c, k);
      if (r.kind !== 'small') heard.push(r.kind + ':' + k + ':' + r.id);
      for (const l of r.lines) {
        if (l.gift) T.give(c, k, l.gift);
        if (l.ask) {
          const a = l.ask[gives ? 0 : l.ask.length - 1];
          if (a[2]) P.S.mem[a[2]] = P.S.day;
        }
      }
    }
  P.S.gift = null;
  return heard;
}
export { Grow, D, T, MASTERS, SEATS };

// ================================================================ and when this is what is being run: weather, hours, what is hidden, evenings, slates, the light, and
// what people say about it (live*.js). node test/live.mjs [fights for each weather]. With 'table' it prints how often everybody wins in what
import { fileURLToPath } from 'url';
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { ok, done: over } = await import('./lib.mjs'),
    L = await import('../src/liverules.js'),
    W = await import('../src/livetalk.js'),
    E = await import('../src/liveevenings.js'),
    { ARCS } = await import('../src/talepeople.js'),
    { waves } = await import('../src/run.js'),
    { visitor } = await import('../src/strangers.js'),
    { plan: stair } = await import('../src/widerun.js'),
    { mendRun } = await import('../src/save.js'),
    { TRIAL } = await import('../src/trials.js');
  await import('../src/roadtalk.js');
  await import('../src/uppertalk.js');
  const N = +process.argv[2] || 220,
    R = rng(11),
    pick = (l) => l[(R() * l.length) | 0],
    ALL = Object.keys(MASTERS).filter((k) => T.TALK[k]);
  // ---------------------------------------------------------------- hours
  {
    const led = L.blank(5),
      last = {};
    let same = 0,
      first = null,
      seen = new Set(),
      still = true;
    for (let h = 0; h < 300; h++) {
      const run = { floor: 0, room: 0 };
      L.plan(run, R, led, h);
      led.h = run.live.h;
      for (let f = 0; f < 5; f++)
        for (const room of [0, 3]) {
          const q = L.airOf({ ...run, floor: f, room });
          if (h === 0 && (q.h !== 'day' || q.w !== 'clear')) first = q;
          if (h === 1 && q.w !== 'clear') first = q;
          if (h > 1) seen.add(f + q.h + q.w);
          if (JSON.stringify(q) !== JSON.stringify(L.airOf({ ...run, floor: f, room }))) still = false;
          if (!room) ((same += h > 1 && last[f] === q.h ? 1 : 0), (last[f] = q.h));
        }
    }
    ok('no floor is at the hour it was at last time', same === 0, same);
    ok('the first hunt is on an ordinary day, and the second has no weather', !first, first);
    ok('every floor is seen in every hour and every weather', seen.size === 80, seen.size);
    ok('and asking twice gives the same answer', still);
    for (const bad of [null, 3, 'x', [], {}, { h: 'x', s: 1 }, { h: 2, s: NaN }, { h: 9, s: 4, q: 7, owe: 'no', hung: { id: 'toString', key: 1 }, slate: 'nope' }]) {
      const r = mendRun({ v: 2, floor: 1, room: 0, live: bad });
      if (r.live && !(L.HOURS.includes(L.airOf(r).h) && Array.isArray(r.live.owe) && !r.live.hung)) ok('a broken run is mended', false, bad);
      const l = mendLedger({ live: bad }).live;
      if (l && !(Number.isFinite(l.h) && L.count(l) >= 0 && L.tide(l, 'x') != null)) ok('a broken ledger is mended', false, bad);
    } // prettier-ignore
    const l = L.mend({ v: 1, s: 4, pins: { frog: 2, toString: 1, nope: 1 }, slate: { five: 1, x: 2 }, light: { i: 99, n: 99 }, tide: { d: 5, i: -9 }, eve: [1], owe: ['hp', 'x'] }); // prettier-ignore
    ok('a damaged record keeps what is sound and nothing else', L.count(l) === 1 && Object.keys(l.slate).length === 1 && l.light.i === L.LIGHT.length && l.owe.length === 1, l); // prettier-ignore
    ok('and an old save has no weather until it sets out again', mendRun({ v: 2, floor: 2 }).live === undefined);
  }
  // ---------------------------------------------------------------- what it does to a fight
  {
    const AIR = { none: undefined, rain: { h: 'day', w: 'rain', a: 1 }, wind: { h: 'night', w: 'wind', a: -1 }, fog: { h: 'day', w: 'fog', a: 1 }, dusk: { h: 'dusk', w: 'clear', a: 1 } }, // prettier-ignore
      rate = {};
    let glints = 0,
      late = 0,
      gusts = 0,
      warned = 0,
      flung = 0;
    for (const skill of ['poor', 'ok'])
      for (const [n, wx] of Object.entries(AIR)) {
        let won = 0;
        for (let i = 0; i < N; i++) {
          const r = rng(500 + i),
            f = i % 4,
            s = new Sim({ seed: 5 + i * 13 });
          s.livewx = wx;
          Object.assign(s.p, { max: 100 + f * 25, hp: 100 + f * 25, whet: f });
          if (f > 1) s.p.mut.eye = 1;
          i % 2 ? s.startMaster(FLOORS[f].master, f) : s.startWaves(waves(r, f, 1, 'hunt'), f);
          const b = bot(s, SKILL[skill], r),
            at = new Map();
          let warn = -9,
            x0 = 0;
          for (
            let k = 0;
            s.state === 'fight' && s.p.st !== 'dead' && !s.enemies.some((e) => e.st === 'kneel' && e.master) && k < 60 * 150;
            k++
          ) {
            // prettier-ignore
            s.step(b());
            for (const v of s.ev) {
              if (v.k === 'glint') at.set(v.e.id, s.gt);
              if (v.k === 'strike' && at.has(v.e.id))
                ((glints++, s.gt - at.get(v.e.id) < s.glint - 0.05 && late++), at.delete(v.e.id));
              if (v.k === 'lgust') v.warn ? (warn = s.gt) : (gusts++, s.gt - warn > 0.9 && s.gt - warn < 1.1 && warned++);
            }
            s.ev = [];
          }
          void x0;
          won += s.p.st !== 'dead';
        }
        (rate[skill] = rate[skill] || {})[n] = Math.round((1000 * won) / N) / 10;
      }
    if (process.argv.includes('table')) console.log(rate);
    // of 200 fights the same way, one in a dozen or so comes out the other way just from everybody standing somewhere else
    const far = Object.entries(rate).flatMap(([k, q]) => Object.entries(q).map(([n, v]) => [Math.abs(v - q.none), k + ' ' + n])).sort((a, b) => b[0] - a[0]); // prettier-ignore
    ok('no weather changes who wins', far[0][0] < 9, rate);
    ok(`${glints} blows landed as long after the glint as ever`, glints > 500 && late < glints * 0.02, late);
    ok('nobody is ever leaned on without a second’s warning', gusts > 20 && warned === gusts, [gusts, warned]);
    const s = new Sim({ seed: 3 });
    s.livewx = AIR.wind;
    s.startWaves([['skit']], 0);
    s.enemies[0].d = { ...s.enemies[0].d, strings: [{ range: 0, steps: [] }], speed: 0 };
    for (let i = 0; i < 60 * 9; i++) ((flung = Math.max(flung, Math.abs(s.p.x))), s.step({ mx: 0, mz: 0 }));
    ok('and it moves you about a pace', flung > 0.4 && flung < 1.7, flung.toFixed(2));
  }
  // ---------------------------------------------------------------- slates
  {
    ok('every slate is one end of a trial', L.SLATES.every((q) => TRIAL[q.id]) && L.SLATES.length >= 10, L.SLATES.length); // prettier-ignore
    let bad = [];
    for (const q of L.SLATES) {
      const t = new L.Tally(),
        k = q.no || q.k;
      if (q.n) ((t[k] = q.n), L.judge(q, t, false) === 'done' || bad.push(q.id));
      else {
        if (L.judge(q, t, false) !== null || L.judge(q, t, true) !== 'done') bad.push(q.id);
        t[k] = q.no ? 1 : q.most + 1;
        if (L.judge(q, t, false) !== 'gone' || L.judge(q, t, true) !== 'gone') bad.push(q.id + ' bad');
      }
    }
    ok('each can be done, and the ones that can be spoiled are', !bad.length, bad);
    // and in real fights, in ordinary rooms, by somebody trying to. cut, tech, guard, dash: 0, they will not. arts: whenever they can
    const TRY = { slow: { cut: 0, tech: 0 }, arts: { arts: 1 }, nothurt: { guard: 0 }, rooted: { dash: 0 }, plates: {}, red: {} },
      real = {};
    for (const q of L.SLATES) {
      const how = TRY[q.id] || {};
      for (let i = 0; i < 40 && !real[q.id]; i++) {
        const r = rng(9000 + i * 7 + q.id.length),
          f = i % 4,
          s = new Sim({ seed: 40 + i * 19 }),
          t = new L.Tally();
        Object.assign(s.p, { max: 100 + f * 25, hp: 100 + f * 25, whet: f });
        s.startWaves(waves(r, f, 1 + (i % 3), 'hunt'), f);
        const b = bot(s, SKILL.good, r);
        for (let k = 1; s.p.st !== 'dead' && k < 60 * 90 && !real[q.id]; k++) {
          const I = b();
          if (how.cut === 0) I.atk = false;
          if (how.tech === 0) I.tech = false;
          if (how.guard === 0) I.guard = I.guardP = false;
          if (how.dash === 0) I.dash = false;
          // as often as there is one, for somebody who is only after that
          if (how.arts) ((I.tech = k % 30 === 0), k % 600 === 0 && (s.p.meter = Math.max(1, s.p.meter)));
          s.step(I);
          let over = false;
          for (const v of s.ev) (t.on(v, s), (over = over || v.k === 'clear'));
          s.ev = [];
          t.t = s.gt;
          if (L.judge(q, t, over) === 'done') real[q.id] = i + 1;
          if (over) break;
        }
      }
    }
    ok(
      'and every one of them has been, in a real room',
      L.SLATES.every((q) => real[q.id]),
      real,
    );
    // how often, and whether they come round
    const got = {},
      last = [];
    let up = 0,
      rooms = 0,
      twice = 0;
    for (let h = 0; h < 12; h++) {
      const run = {};
      last.push('');
      L.plan(run, R, {}, 9);
      for (let floor = 0; floor < 4; floor++)
        for (let room = 1; room < 5; room++) {
          rooms++;
          Object.assign(run, { floor, room });
          const id = L.slateFor(run, got, R);
          if (L.slateFor(run, got, R) !== id && run.live.hung && run.live.hung.key === floor * 10 + room) twice++;
          if (id) (up++, last[last.length - 1] === id && twice++, last.push(id), R() < 0.5 && (got[id] = 1));
        }
    }
    ok('there is one in about two rooms in five, never the same one running', up / rooms > 0.25 && up / rooms < 0.55 && !twice, [(up / rooms).toFixed(2), twice]); // prettier-ignore
    ok('and most of them are met within a dozen hunts', new Set(last).size >= 9, new Set(last).size);
  }
  // ---------------------------------------------------------------- what is hidden
  {
    ok(
      `${L.PINS.length + 1} things are hidden, and there is a note for each`,
      L.PINS.length >= 25 && L.TUNE.length === L.PINS.length,
    );
    // somebody who pokes everything, all the time, in whatever way comes to mind
    const got = {},
      keys = ['reeds0', 'reeds1', 'reeds2', 'reedsm', 'abbey0', 'abbey1', 'abbey2', 'abbeym', 'weir0', 'weir1', 'weir2', 'weirm', 'deep0', 'deep1', 'deep2', 'deepm', 'stair0', 'wheel0', 'wheel1', 'wheel2', 'glass0', 'glass1', 'glassm', 'boards0', 'boards2', 'spit0', 'ring0', 'open10', 'shore']; // prettier-ignore
    let visits = 0,
      wrong = 0;
    for (; visits < 40000 && Object.keys(got).length < L.PINS.length; visits++) {
      const k = pick(keys),
        air = { h: pick(L.HOURS), w: pick(L.SKIES) },
        q = L.hidden(k, air, got);
      if (!q) continue;
      if (q.past && !got[q.past]) wrong++;
      if (['stand', 'cut', 'tap', 'bump'].includes(q.do)) {
        const t = new L.Try(q),
          other = new L.Try(q);
        let r = null;
        for (let i = 0; i < 700 && r !== 'done'; i++) r = t.step({ d: 1, still: q.do === 'stand', cut: q.do === 'cut' && i % 9 === 0, tap: q.do === 'tap' && i % 9 === 0, bump: q.do === 'bump' && i % 9 === 0, dt: 1 / 60 }); // prettier-ignore
        if (r !== 'done') wrong++;
        // everything but the right thing
        for (let i = 0; i < 700; i++) if (other.step({ d: q.do === 'stand' ? 5 : 1, still: false, cut: q.do !== 'cut', tap: q.do !== 'tap', bump: q.do !== 'bump', dt: 1 / 60 }) === 'done') wrong++; // prettier-ignore
        // going away again loses what waiting had won, and nothing else
        const w = new L.Try(q);
        w.step({ d: 1, still: true, cut: 1, tap: 1, bump: 1, dt: 0.5 });
        const v = w.v;
        for (let i = 0; i < 600; i++) w.step({ d: 9, still: true, dt: 1 / 60 });
        if (q.do === 'stand' ? w.v !== 0 : w.v !== v) wrong++;
      }
      got[q.id] = 1;
    }
    ok('all of them can be found, and only by doing what they want', Object.keys(got).length === L.PINS.length && !wrong, [Object.keys(got).length, wrong]); // prettier-ignore
    ok('and that is the whole of the tune', L.full({ pins: got }) && !L.full({ pins: { ...got, frog: 0 } }));
    const sim = new Sim({});
    sim.p.hp = 50;
    ok('what they give is small', L.pay(sim, ['hp', 'heal', 'charge']).length === 3 && sim.p.max === 106 && sim.p.hp === 81 && sim.p.meter === 2, [sim.p.max, sim.p.hp, sim.p.meter]); // prettier-ignore
  }
  // ---------------------------------------------------------------- what the tide brings
  {
    const l = L.blank(9),
      seen = [];
    let twice = 0;
    for (let d = 0; d < 20; d++) {
      const i = L.tide(l, 'day ' + ((d * 3) % 20)); // the days need not be in order
      seen.push(i);
      if (L.tide(l, 'day ' + ((d * 3) % 20)) !== i) twice++;
      if (d % 5 === 0 && L.tide(l, 'later') !== i) twice++; // not picked up: it is still there
      l.tide.got = 1;
      if (L.tide(l, l.tide.d) !== null) twice++;
    }
    ok('something different every day, and all of it before any of it again', new Set(seen).size === 20 && W.BROUGHT.length === 20 && !twice, [new Set(seen).size, twice]); // prettier-ignore
    const i = l.tide.i;
    L.tide(l, 'a year later');
    ok('staying away costs nothing, and putting the clock back gains nothing', l.tide.i === i + 1);
    ok('everything it brings belongs to somebody', W.BROUGHT.every((b) => b.length === 4 && (!b[2] || MASTERS[b[2]]) && b[3])); // prettier-ignore
  }
  // ---------------------------------------------------------------- the light
  {
    const l = { light: { i: 0, up: 0, day: 0, n: 0 } },
      A = (h, w) => ({ h, w }),
      E0 = [{ k: 'master', air: A('day', 'rain'), n: 1, ate: 1 }, { k: 'master', air: A('day', 'clear'), n: 3 }, { k: 'room', air: A('dawn', 'clear'), hurt: 0 }, { k: 'master', air: A('night', 'clear'), n: 1 }, { k: 'room', air: A('day', 'fog'), hurt: 9 }, { k: 'master', air: A('dusk', 'clear'), n: 1, ate: 0 }]; // prettier-ignore
    let bad = 0;
    for (const e of E0) {
      if (L.built(l, { k: 'room', air: A('day', 'clear'), hurt: 5 }) || L.built(l, { k: 'master', air: A('day', 'clear'), n: 1, ate: 1 })) bad++; // prettier-ignore
      const was = l.light.i;
      if (!L.built(l, e) || !l.light.up || L.built(l, e)) bad++;
      l.light.up = 0;
      l.light.i++;
      if (l.light.i !== was + 1) bad++;
    }
    ok('the light takes six things in turn, each only once, and then a match', !bad && L.wanted(l).id === 'lit' && !L.built(l, E0[0]), [bad, l.light.i]); // prettier-ignore
    // how long that is: a hunt every time home, by somebody who beats a floor or three
    const led = L.blank(3);
    led.light = { i: 0, up: 0, day: 0, n: 0 };
    let h = 0;
    for (; h < 200 && L.wanted(led).id !== 'lit'; h++) {
      if (led.light.up) ((led.light.up = 0), led.light.i++);
      if (L.wanted(led).id === 'lit') break;
      const run = { floor: 0, room: 0 };
      L.plan(run, R, led, 20);
      led.h = run.live.h;
      for (let f = 0, F = 1 + ((R() * 4) | 0); f < F; f++) {
        for (let r = 0; r < 4; r++)
          L.built(led, { k: 'room', air: L.airOf({ ...run, floor: f, room: r }), hurt: R() < 0.2 ? 0 : 9 });
        L.built(led, { k: 'master', air: L.airOf({ ...run, floor: f, room: 4 }), n: f + 1, ate: R() < 0.5 ? 1 : 0 });
      }
    }
    ok('it is something to work toward: most of a dozen hunts or more', h >= 6 && h < 60, h);
  }
  // ---------------------------------------------------------------- evenings
  {
    const said = [];
    let holes = 0,
      best = 0;
    for (const home of [
      ALL,
      ALL.slice(0, 9),
      ['reed', 'moth', 'cook'],
      ['toad', 'horse', 'joiner', 'onion'],
      ['puppet', 'thread', 'lamp', 'clock', 'pen'],
    ]) {
      const l = L.blank(home.length),
        seen = new Set();
      for (let d = 1; d < 260; d++) {
        const e = E.evening(l, home, d);
        if (!e) continue;
        if (E.evening(l, home, d) !== e) holes++;
        const S = E.script(e, { home, day: d, name: (k) => MASTERS[k].name, quiet: home[0], pins: d % 7 });
        l.eve[e.id] = d;
        seen.add(e.id);
        const eat = (q) => q.forEach((x) => (x.ask ? (x.ask.length < 2 && holes++, x.ask.forEach(([t, a]) => (said.push(t), eat(a)))) : (said.push(x.t), x.w && !home.includes(x.w.replace(/2$/, '')) && holes++))); // prettier-ignore
        eat(S);
        if (S.length < 3 || S.filter((x) => x.ask).length !== 1) holes++;
      }
      best = Math.max(best, seen.size);
    }
    ok(`${E.EVENINGS.length} evenings, and all of them happen`, E.EVENINGS.length >= 8 && best === E.EVENINGS.length, best);
    ok('with nobody speaking who is not there', !holes && !said.some((t) => /undefined|null|NaN/.test(t)), [holes, said.find((t) => /undefined|null|NaN/.test(t))]); // prettier-ignore
  }
  // ---------------------------------------------------------------- everything they say
  {
    const L0 = [],
      eat = (v) => (typeof v === 'string' ? v.split('|').forEach((q) => L0.push(q)) : v && typeof v === 'object' ? Object.values(v).forEach(eat) : 0); // prettier-ignore
    [W.TODAY, W.NOD, W.SKYMOMENTS.map((m) => m.lines.map((q) => q[1])), W.JAR, W.TIN, W.BIG, W.CALLED, W.SHELLS, W.EASEL, W.BROUGHT.map((b) => [b[0], b[1], b[3]]), L.PINS.map((q) => [q.name, q.say]), L.SLATES.map((q) => q.say), Object.values(W.LAMPHOUSE).filter((v) => typeof v !== 'function')].forEach(eat); // prettier-ignore
    for (const k of ['clay', 'clock', 'grower', 'onion', 'joiner']) eat(ARCS[k].map((p) => [p.say.map((l) => (l.ask ? l.ask.map((a) => a.slice(0, 2)) : l.go || l)), p.back, p.won, p.lost, p.do && p.do.left])); // prettier-ignore
    const dash = L0.filter((l) => /[—–]/.test(l)),
      long = L0.filter((l) => l.length > 230);
    ok(
      `${L0.length} lines: no dashes, and none too long for a phone`,
      !dash.length && !long.length,
      [...dash, ...long].slice(0, 4),
    );
    ok('the five from above the chair have stories in three to five parts, and something left standing', ['clay', 'clock', 'grower', 'onion', 'joiner'].every((k) => ARCS[k].length >= 3 && ARCS[k].length <= 5 && ARCS[k].some((p) => p.end))); // prettier-ignore
    ok('everybody has something for each weather and each hour', ALL.every((k) => [...L.SKIES, 'dawn', 'dusk', 'night'].every((w) => (W.TODAY[k] || {})[w]))); // prettier-ignore
    // nobody repeats themselves inside ten visits, however few of them there are and however often you ask
    const again = [];
    for (const [who, per] of [[ALL, 2], [ALL.slice(0, 9), 2], [['reed', 'cook'], 2], [['toad'], 2], [['thread', 'puppet'], 1]]) {
      const S = T.blank(),
        led = { blade: 'drowned', blades: [], m: Object.fromEntries(who.map((k) => [k, { ate: 0, spared: 1 }])) },
        at = {};
      for (let d = 0; d < 90; d++) {
        T.began(S);
        S.tale.eaten = d % 3 ? [] : ['reed'];
        T.arrive(S, { deaths: d % 4, end: d % 5 ? null : 'between', floor: d % 5 });
        const c = T.context(S, led, {});
        for (const k of who)
          for (let i = 0; i < per; i++) {
            const r = T.talk(c, k),
              t = k + JSON.stringify(r.lines);
            S.gift = null;
            if (r.kind !== 'small') continue;
            if (at[t] != null && S.day - at[t] < 10) again.push([S.day - at[t], t.slice(0, 60)]);
            at[t] = S.day;
          }
      }
    } // prettier-ignore
    ok('nobody says the same thing twice inside ten visits', !again.length, again.slice(0, 3));
  }
  // ---------------------------------------------------------------- three people nobody used to meet, and two swords nobody used to find
  {
    const when = { nurse: [], huff: [], angler: [] };
    let nettle = [];
    for (let life = 0; life < 30; life++) {
      const deeds = {},
        riv = { nettle: { n: 0 }, plank: { n: 0 }, bunting: { n: 0 } },
        led = L.blank(life);
      let last = 0;
      for (let h = 2; h < 40; h++) {
        const run = { floor: 0, room: 0, seats: ['reed', 'abbot', 'thread', 'lamp', 'first'], met: [], shy: [] };
        L.plan(run, R, led, h);
        led.h = run.live.h;
        L.outIn(run, deeds);
        stair(run, R, () => h >= 14, { riv: Object.fromEntries(Object.entries(riv).map(([k, m]) => [k, m.n])) });
        const F = 2 + ((R() * 3) | 0);
        // as often as somebody in test/whole.mjs runs into them, and from when they turn up there (unfold.js: about the fourteenth hunt)
        for (const q of run.wide.riv)
          if (h >= 14 && R() < (q === run.wide.riv[0] ? 0.55 : 0.35))
            (riv[q.id].n++, q.id === 'nettle' && riv.nettle.n === 3 && (last = h));
        for (run.floor = 0; run.floor < Math.min(4, F); run.floor++) {
          run.metNow = run.pooled = 0;
          for (run.room = 1; run.room < 4; run.room++) {
            const o = offers(R, run);
            if (o.includes('stranger') && R() < 0.5) {
              const m = visitor(R, run, {});
              run.met.push(m.id);
              run.metNow = 1;
              if (when[m.id] && !deeds['met_' + m.id]) when[m.id].push(h);
              deeds['met_' + m.id] = 1;
            }
          }
        }
      }
      nettle.push(last || 99);
    }
    const mid = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
    ok('the midwife, the huff and the angler are met, by nearly everybody', Object.values(when).every((a) => a.length > 24 && mid(a) < 14), Object.fromEntries(Object.entries(when).map(([k, a]) => [k, [a.length, mid(a)]]))); // prettier-ignore
    ok('and Nettle has been three times within ten hunts of the first', mid(nettle) <= 24, mid(nettle));
  }
  await over();
}
