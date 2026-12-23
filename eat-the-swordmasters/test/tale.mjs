// The shape of the whole game: node test/tale.mjs. Every order the three side stories can be done in, whoever has been eaten or spared, with and
// without anything above the chair, to the end. And what the sand says at every step of it: always one thing, and always one that can be done.
import * as T from '../src/tale.js';
import * as P from '../src/talepeople.js';
import { PAGES, SAND, HELP } from '../src/taletalk.js';
import { STEPS, blank as pace, next as unfold, has as out } from '../src/unfold.js';
import { MASTERS, SEATS, ENEMIES } from '../src/data.js';
import { UPPER } from '../src/upperdata.js'; // the five from above the chair come home when the story is over, and only ask for things
import '../src/roaddata.js';
import { WAYS, blank as kid0, settle, READY, OUTCOMES } from '../src/kid.js';
import { mendLedger } from '../src/save.js';
let bad = 0;
const ok = (n, v, more = '') => {
  if (!v) bad++;
  console.log(v ? 'pass' : 'FAIL', n, more === '' ? '' : typeof more === 'string' ? more : JSON.stringify(more));
};
const V = process.argv.includes('-v');
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  any = (L) => L[(rnd() * L.length) | 0];
const FOLK = Object.keys(MASTERS).filter((k) => k !== 'kid'),
  STAIR = FOLK.filter((k) => SEATS.flat().includes(k)),
  COAST = FOLK.filter((k) => !STAIR.includes(k));

// ---------------------------------------------------------------- one whole life, as far as the story can tell
// o: { order: which side ones, in what order, way: 'eat' | 'spare' | 'mix', above, kidWay, lazy: does not listen to anybody, far(h): floors beaten in hunt h }
class Life {
  constructor(o) {
    this.o = { way: 'mix', order: ['raft', 'step', 'kid'], kidWay: 'own', above: false, far: (h) => Math.min(5, h), ...o };
    this.led = { m: {}, deeds: {}, tide: { heard: {}, best: 0, done: 0 }, pell: { n: 0 }, tale: T.blank() };
    this.ends = {};
    this.pace = pace();
    this.home = new Set();
    this.day = 0;
    this.h = 0;
    this.pages = [];
    this.said = [];
    this.log = [];
    this.sent = [];
    this.wrong = [];
    this.minutes = 0;
    this.spoken = {};
  }
  get T() {
    return this.led.tale;
  }
  has = (k) => out(this.pace, k);
  facts(run = null) {
    T.ABOVE.here = () => this.o.above;
    return T.facts({ led: this.led, ends: this.ends, homes: [...this.home], n: this.pace.homes, has: this.has, run, day: this.day, met: (k) => k === 'pell' || (this.spoken[k] || 0) > 0 }); // prettier-ignore
  }
  meet(k) {
    const eat = this.o.way === 'eat' || (this.o.way === 'mix' && rnd() < 0.5),
      r = (this.led.m[k] = this.led.m[k] || { ate: 0, spared: 0 });
    r[eat ? 'ate' : 'spared']++;
    eat ? this.home.delete(k) : this.home.add(k);
    return eat;
  }
  // a hunt up the stair, or along, or under, or whatever the sand asked for
  hunt(what = 'stair') {
    const d = this.led.deeds;
    this.h++;
    this.day++;
    d.hunt = (d.hunt || 0) + 1;
    if (what === 'stair' || what === 'door') {
      const top = this.o.far(this.h, this);
      this.pace.rooms += 2;
      for (let f = 0; f < top; f++) {
        const k = any(SEATS[f] || ['first']);
        const g = P.floorOf(this.T, f);
        if (g) this.sent.push([g.k, f]);
        const l = T.asked(this.T, this.facts(), f, k);
        if (l) this.said.push(l);
        this.meet(k);
        d.floor = Math.max(d.floor || 1, f + 1);
        // what turns up on the way, at its own pace
        for (let r = 0; r < 4; r++) {
          this.pace.rooms++;
          const u = { floor: f, room: r, muts: f * 3 + r, arts: 1 + f, ripe: f > 1, hp: 0.6, ended: this.facts().ended };
          unfold(this.pace, 'room', u) || unfold(this.pace, 'grow', u) || (r < 2 && unfold(this.pace, 'door', u));
        }
        if (f > 0) this.led.pell.n++;
      }
      this.minutes += 3 + top * 3.6;
      if (top >= 5) {
        this.ends[this.o.way === 'eat' ? 'eater' : this.o.way === 'spare' ? 'school' : 'between'] = 1;
        this.led.tide.best = Math.max(1, this.led.tide.best);
      }
      if (this.ends.eater || this.ends.school || this.ends.between) {
        const c = ['pool', 'chair', 'elder', 'mirror', 'cups'][Object.keys(this.led.tide.heard).length];
        if (c && this.o.order.includes('step')) this.led.tide.heard[c] = 1;
      }
      if (what === 'door') T.finale(this.T, this.facts()).done('through');
      const K = this.led.kid;
      if (K && K.st === 'here') {
        K.at += 1.1;
        K.age = K.at >= 17 ? 3 : K.at >= 11 ? 2 : K.at >= 5 ? 1 : 0;
      } else if (!K && this.h >= 3 && this.o.order.includes('kid')) this.led.kid = { ...kid0(), n: 1, st: 'asking' };
    } else if (what === 'raft') {
      this.minutes += 25;
      this.ends.tide = 1;
      this.led.road = { n: 1, done: 1 };
      COAST.forEach((k) => this.meet(k));
    } else if (what === 'under') {
      this.minutes += 12;
      this.led.tide.open = 1;
      this.led.tide.below = (this.led.tide.below || 0) + 1;
      this.ends.supper = 1;
    }
    this.back();
  }
  back() {
    this.pace.homes++;
    const c = this.facts(),
      q = T.due(this.T, c),
      id = unfold(this.pace, 'home', { ended: c.ended, tale: T.step(this.T, q) });
    if (id && id.startsWith('t_') && id !== 't_sand') {
      if ('t_' + T.step(this.T, q) !== id) this.wrong.push('a page that was not due: ' + id);
      const L = T.page(this.T, q, c);
      if (
        !L.length ||
        L.some((l) => typeof l[0] !== 'string' || typeof l[1] !== 'string' || /undefined|NaN|\[object/.test(l.join()))
      )
        this.wrong.push('a broken page: ' + JSON.stringify(L));
      this.pages.push(q.id + ':' + q.what);
      T.turn(this.T, q, c);
    }
    T.wake(this.T, this.facts());
    T.home(this.T, this.facts());
    this.led.tale = T.mend(JSON.parse(JSON.stringify(this.T))); // through a file and back, every day
    this.check();
    if (!this.o.lazy) this.listen();
    for (const k of this.home) this.spoken[k] = (this.spoken[k] || 0) + 1;
  }
  // everybody who has something to say, says it
  listen() {
    for (let i = 0; i < 12; i++) {
      const p = P.partOf(this.T, 'pell');
      if (p && p.do && p.do.cuts && P.of(this.T, 'pell').st === 'asked') P.did(this.T, 'pell');
      const c = this.facts(),
        k = ['pell', ...this.home].find((q) => P.offer(this.T, c, q));
      if (!k) return;
      const q = P.offer(this.T, c, k),
        id = k + P.of(this.T, k).i;
      const L = [
        ...(q.part[{ say: 'say', back: 'back', ready: 'say' }[q.how]] || []),
        ...((q.part.do || {}).fight ? [...q.part.won, ...(q.part.then || [])] : []),
      ];
      if (q.how !== 'ready' && this.log.includes(id + q.how)) this.wrong.push('said twice: ' + id + q.how);
      this.log.push(id + q.how);
      for (const l of L) if (l.ask) P.keep(this.T, k, any(l.ask)[2]);
      if (q.how === 'back') P.finish(this.T, k);
      else {
        if (q.how === 'say') P.told(this.T, c, k);
        const d = q.part.do;
        if (d && (d.fight || d.cuts) && (rnd() < 0.8 || i > 9)) {
          P.did(this.T, k);
          if (d.fight) P.finish(this.T, k);
        }
      }
      this.minutes += 1;
    }
  }
  // is what the sand says true, and can it be done?
  check() {
    const c = this.facts(),
      q = T.next(this.T, c),
      L = this.led,
      K = L.kid || { st: 'away' };
    const can = {
      stair: true,
      raft: c.ended && this.has('road'),
      understep: L.tide.open || (this.has('clues') && c.step.heard > 0),
      kid: K.st === 'here' || K.st === 'asking',
      pell: c.rank >= 3,
      water: c.ended && this.has('tides'),
    };
    const good = q.at in can ? can[q.at] : this.home.has(q.at);
    if (!good) this.wrong.push(`day ${this.day}: pointed at ${q.at} for ${q.id}, and it is not there`);
    if (q.mark.length > 2 || q.mark.some((m) => m.length > 18 || m !== m.toUpperCase()))
      this.wrong.push('does not fit in the sand: ' + q.mark);
    if (q.say.length > 150 || /undefined|NaN/.test(q.say)) this.wrong.push('not a line: ' + q.say);
    const r = T.read(this.T, c).lines;
    if (r.length > 3 || r.some((l) => typeof l !== 'string')) this.wrong.push('too much to read');
    if (T.were(this.T, c).some((l) => typeof l !== 'string' || /undefined/.test(l)))
      this.wrong.push('where you were: ' + T.were(this.T, c));
    return (this.last = q);
  }
  // does whatever it is told to, and nothing else
  obey() {
    const q = T.next(this.T, this.facts()),
      K = this.led.kid;
    if (q.id === 'cold') {
      K.st = 'here';
      return this.obey2(q);
    }
    if (q.id === 'duel') {
      settle(K, this.o.kidWay, 'won', this.day);
      return this.obey2(q);
    }
    this.hunt({ raft: 'raft', understep: 'under' }[q.at] || (q.id === 'knock' ? 'under' : q.id === 'door' ? 'door' : 'stair'));
    return q;
  }
  obey2(q) {
    if (T.next(this.T, this.facts()).id === q.id) this.wrong.push('told the same thing after it was done: ' + q.id);
    return q;
  }
  get over() {
    return this.T.open.after != null;
  }
}
const run = (o, max = 90) => {
  const L = new Life(o);
  for (let i = 0; i < max && !L.over; i++) {
    const q = L.obey();
    if (process.env.LOG)
      console.log(L.h, q.id, L.pages.at(-1), L.pace.homes, JSON.stringify(L.T.shut), Object.keys(L.pace.open).join());
  }
  return L;
};
// ---------------------------------------------------------------- every order, every way of treating people, with a floor above and without
{
  const ORD = [
    ['raft', 'step', 'kid'],
    ['raft', 'step'],
    ['raft', 'kid'],
    ['step', 'kid'],
    ['kid', 'raft', 'step'],
  ];
  const all = [];
  for (const order of ORD)
    for (const way of ['eat', 'spare', 'mix'])
      for (const above of [false, true])
        for (const kidWay of order.includes('kid') ? OUTCOMES : ['own'])
          for (const lazy of [0, 1]) all.push({ order, way, above, kidWay, lazy });
  const R = all.map((o) => [o, run(o)]),
    stuck = R.filter(([, L]) => !L.over && !L.o.lazy),
    wrong = R.flatMap(([, L]) => L.wrong);
  ok(
    `doing only what the sand says reaches the end, ${R.length / 2} lives`,
    !stuck.length,
    stuck.slice(0, 3).map(([o, L]) => [JSON.stringify(o), T.now(L.T).id, L.last.id]),
  );
  ok('and it never says anything that cannot be done', !wrong.length, [...new Set(wrong)].slice(0, 6));
  // somebody who never talks to anybody still gets told to talk to Pell, and that is the only thing in the way
  const lazy = R.filter(([o, L]) => o.lazy && !L.over);
  ok(
    'somebody who talks to nobody gets as far as the one conversation there has to be',
    lazy.every(([, L]) => T.now(L.T).id === 'night' && L.last.id === 'pell'),
    lazy.length,
  );
  ok(
    'no page is turned twice, and none is missed',
    R.every(([o, L]) => {
      const want = ['student:open', 'water:open', 'night:open', 'after:open', ...(o.above ? ['door:open'] : [])];
      return new Set(L.pages).size === L.pages.length && (o.lazy || want.every((w) => L.pages.includes(w)));
    }),
  );
  const spine = T.SPINE.map((s) => s.id);
  ok(
    'the ones down the middle are always in order',
    R.every(([, L]) => {
      const s = L.pages.filter((p) => p.endsWith('open')).map((p) => spine.indexOf(p.split(':')[0]));
      return s.every((v, i) => !i || v > s[i - 1]);
    }),
  );
  ok(
    'what they saw go by is said once a floor',
    R.every(([, L]) => new Set(L.said).size === L.said.length && L.said.length <= 4),
  );
  if (V)
    for (const [o, L] of R.slice(0, 6))
      console.log(JSON.stringify(o), L.h, 'hunts', Math.round(L.minutes), 'min', L.pages.join(' '));
}
// ---------------------------------------------------------------- somebody ordinary: worse at first, falls a lot, wanders off
{
  const mins = [],
    hunts = [];
  for (let i = 0; i < 60; i++) {
    const L = new Life({ order: ['raft', 'step', 'kid'], above: true, way: any(['mix', 'spare', 'mix']), kidWay: any(OUTCOMES), far: (h) => Math.max(0, Math.min(5, Math.round(h * 0.42 + rnd() * 2.2 - 0.8))) }); // prettier-ignore
    for (let j = 0; j < 160 && !L.over; j++) rnd() < 0.7 ? L.obey() : L.hunt();
    if (!L.over || L.wrong.length) ok('an ordinary life', false, [T.now(L.T).id, ...L.wrong.slice(0, 2)]);
    // deaths, choosing, dressing up, the ring
    mins.push(L.minutes * 1.35 + 12);
    hunts.push(L.h);
  }
  const m = mins.sort((a, b) => a - b),
    h = (x) => (x / 60).toFixed(1);
  ok('an ordinary player takes between 6 and 14 hours', m[6] / 60 > 6 && m[53] / 60 < 14, `${h(m[6])} to ${h(m[53])} hours, half of them under ${h(m[30])}. ${hunts.sort((a, b) => a - b)[30]} hunts`); // prettier-ignore
}
// ---------------------------------------------------------------- people
{
  const p = Object.entries(P.ARCS);
  ok('everybody who can live here has a story, in three to six parts', FOLK.every((k) => P.ARCS[k] || UPPER[k]) && P.ARCS.pell.length >= 5 && p.every(([, L]) => L.length > 1 && L.length < 7), FOLK.filter((k) => !P.ARCS[k] && !UPPER[k])); // prettier-ignore
  ok(
    'with something to do in it, and something left at the end',
    p.every(([, L]) => L.some((q) => q.do) && L.some((q) => q.end)),
  );
  ok('and most have a fight', p.filter(([, L]) => L.some((q) => q.do && q.do.fight)).length >= 11, p.filter(([, L]) => !L.some((q) => q.do && q.do.fight)).map((q) => q[0])); // prettier-ignore
  const lines = [];
  const walk = (L, k) => L.forEach((l) => (typeof l === 'string' ? lines.push([k, l]) : l.ask ? l.ask.forEach((a) => (lines.push([k, a[0]]), walk(a[1], k))) : l.go && l.go.forEach((g) => lines.push([k, g])))); // prettier-ignore
  p.forEach(([k, L]) => L.forEach((q) => ['say', 'back', 'won', 'lost', 'then'].forEach((f) => q[f] && walk(q[f], k))));
  Object.entries(P.TRACE).forEach(([k, l]) => lines.push([k, l]));
  for (const [k, f] of Object.entries(PAGES)) {
    const c = {
      ended: true,
      home: ['reed', 'cook', 'lamp'],
      road: { done: 1 },
      step: { done: 1 },
      kid: { last: { name: 'Elbow', way: 'own' } },
      above: true,
    };
    f(c, T.blank())
      .filter(Boolean)
      .forEach((l) => lines.push(['page ' + k, l[1]]));
  }
  Object.values(HELP)
    .flat()
    .forEach((l) => lines.push(['help', l]));
  const long = lines.filter(([, l]) => l.length > 185),
    dash = lines.filter(([, l]) => /[—–]|\.\.\./.test(l)),
    twice = lines.filter(([, l], i) => l.length > 26 && lines.findIndex((q) => q[1] === l) !== i);
  ok(
    `${lines.length} lines, and all of them fit`,
    !long.length,
    long.map((q) => q[1].length + ' ' + q[1].slice(0, 40)),
  );
  ok('no long dashes, and nothing said twice', !dash.length && !twice.length, [...dash, ...twice].slice(0, 4));
  ok(
    'help for everything that can send you home',
    Object.keys(ENEMIES)
      .filter((k) => k !== 'half')
      .every((k) => HELP[k]) && STAIR.every((k) => HELP[k]),
  );
  void WAYS;
}
// the fights in them: over inside two minutes, and somebody who is all right at this wins most of them
{
  const { RingSim, plainBody, match } = await import('../src/ring.js'),
    argv = process.argv;
  process.argv = ['', 'x']; // bot.mjs does something by itself if it is asked to by name
  const { bot, SKILL } = await import('./bot.mjs');
  process.argv = argv;
  const low = [],
    slow = [];
  let n = 0;
  for (const [k, L] of Object.entries(P.ARCS))
    for (const p of L)
      if (p.do && p.do.fight) {
        let won = 0;
        n++;
        for (let i = 0; i < 24; i++) {
          const body = plainBody({
              blade: ['drowned', 'needle', 'penance', 'pair'][i % 4],
              techs: ['cut', 'reed', 'abbot'],
              tech: 'reed',
              lesson: { cook: 1, reed: 1 },
            }),
            s = new RingSim({
              k: 'r',
              foes: p.do.fight,
              f: Math.max(0, match(body) + (p.do.hard || 0)),
              seed: 100 + i * 77,
              diff: 'swim',
              p: body,
              tw: { ...p.do.tw },
            });
          s.start();
          const b = bot(s, SKILL.ok, rnd);
          let t = 0;
          for (; t < 60 * 120 && s.won === null; t++) {
            s.step({ mx: 0, mz: 0, atk: false, dash: false, tech: false, guard: false, guardP: false, ...b() });
            s.ev = [];
          }
          if (s.won === null) slow.push(k);
          won += s.won === 1;
        }
        if (won < 10) low.push([k, won]);
      }
  ok(
    `${n} fights, none of them endless, and an ordinary hand wins about half of every one, or better`,
    !low.length && !slow.length,
    [...low, ...slow],
  );
}
// ---------------------------------------------------------------- saves from before there was any of this
{
  const old = (o) => mendLedger({ m: {}, deeds: { hunt: 9, floor: 5 }, ...o }),
    F = (led, ends, n = 9) => T.facts({ led, ends, homes: [], n, has: () => true }),
    a = T.begin(F(old({ deeds: { hunt: 0 } }), {}, 0)),
    b = T.begin(F(old({ m: { reed: { ate: 1, spared: 0 } }, deeds: { hunt: 9, floor: 3 } }), {})),
    c = T.begin(F(old({}), { school: 1 })),
    d = T.begin(F(old({ tide: { below: 1, open: 1 } }), { school: 1, tide: 1, supper: 1 }));
  ok('a new player starts at the start', T.now(a).id === 'bite' && !Object.keys(a.shut).length);
  ok(
    'somebody half way up is told the first page',
    T.due(b, F(old({ m: { reed: { ate: 1, spared: 0 } }, deeds: { hunt: 9, floor: 3 } }), {}))?.id === 'student',
  );
  ok(
    'somebody who has finished is told about the water, and not about anything before it',
    T.due(c, F(old({}), { school: 1 }))?.id === 'water',
  );
  const f = F(old({ tide: { below: 1, open: 1 } }), { school: 1, tide: 1, supper: 1 });
  T.turn(d, T.due(d, f), f);
  ok('and what they had already done is done', T.sides(d) === 2 && d.shut.raft != null && d.shut.step != null);
  const junk = [
    null,
    7,
    [],
    { open: 4, arc: 3 },
    {
      open: { nope: 2, water: 'x' },
      arc: { reed: { i: 99, st: 'asked' }, zed: {} },
      bag: ['cook', 4],
      trace: { 9: 'reed', 0: 'nobody' },
    },
  ];
  ok(
    'rubbish is made safe',
    junk.every((j) => {
      const m = T.mend(j) || T.blank(),
        c2 = T.facts({ led: { tale: m, m: {} }, ends: {}, n: 3 });
      return T.next(m, c2).say && T.read(m, c2).lines.length;
    }),
  );
}
// ---------------------------------------------------------------- away, stuck, finished
{
  const L = run({ above: false }),
    c = L.facts();
  const seen = new Set(),
    at = new Set();
  for (let i = 0; i < 30; i++) {
    L.hunt();
    const q = L.check();
    seen.add(q.id);
    at.add(q.at);
  }
  ok(
    'somebody who has finished is told about different things, all of them there',
    !L.wrong.length && seen.size >= 3 && [...seen].every((s) => s.startsWith('f_')),
    [...seen],
  );
  void c;
  const S = new Life({ far: () => 1 });
  let help = 0,
    post = 0;
  for (let i = 0; i < 18; i++) {
    S.hunt();
    S.led.grow = { by: 'bell' };
    const l = T.read(S.T, S.facts()).lines.join(' ');
    help += l.includes('Toller');
    post += l.includes('striped post');
  }
  ok('somebody who is stuck is told what about, and later that it could be lower', help > 1 && post > 1, [help, post]);
  const W = T.blank();
  ok(
    'a while is more than nine days, and a clock that has gone backwards is not one',
    !T.away(W, 9e15) &&
      T.away({ ...W, at: 1e12 }, 1e12 + 14 * 864e5) &&
      !T.away({ ...W, at: 1e12 }, 1e12 + 3 * 864e5) &&
      !T.away({ ...W, at: 1e12 }, 5),
  );
}
// ---------------------------------------------------------------- what the last ending is given
{
  let bad2 = 0,
    n = 0;
  for (const o of [
    { way: 'eat' },
    { way: 'spare' },
    { order: ['raft', 'step'] },
    { order: ['raft', 'kid'], kidWay: 'eaten' },
    { order: ['step', 'kid'] },
  ]) {
    const L = new Life({ above: true, ...o });
    for (let i = 0; i < 90 && T.now(L.T).id !== 'door'; i++) L.obey();
    const f = T.finale(L.T, L.facts());
    n++;
    if (!f.ready || f.say.length < 1 || f.say.length > 5 || f.brings.words !== !!f.words || f.home.some((k) => f.gone.includes(k)) || !['fed', 'kept', 'both'].includes(f.kind) || (f.words && f.words.split(' ').length !== 5)) bad2++; // prettier-ignore
    if (f.brings.pupil && !f.kid) bad2++;
    f.done('x');
    L.hunt();
    if (!L.over) bad2++;
  }
  ok('it is told what it needs, and one call ends it', !bad2, `${n} lives`);
  const L = run({ above: false });
  L.o.above = true;
  L.hunt();
  ok(
    'somebody who finished before there was anything up there is told when there is',
    T.now(L.T).id === 'door' && T.next(L.T, L.facts()).id === 'door',
  );
}
ok('every line in the sand is used by something', Object.keys(SAND).every((k) => T.FREE.some((f) => f.id === k) || ['cont', 'up', 'ask', 'top', 'duel', 'cold', 'under', 'knock', 'along', 'listen', 'teach', 'grow', 'again', 'pell', 'door'].includes(k))); // prettier-ignore
ok(
  'one line in the order of things for each page',
  T.CHAPTERS.slice(1).every((s) => STEPS.some((q) => q.id === 't_' + s.id)),
);
void READY;
console.log(bad ? `FAIL tale: ${bad} problems` : 'pass  tale');
process.exit(bad ? 1 : 0);
