// What lasts between hunts, tested in node: the words, the wants, old saves, thirty hunts of talk, and the ways to set out.
// node test/growth.mjs            all of it, under a minute        node test/growth.mjs ways 60    only the balance table, in full
import { ROADWANTS } from '../src/roadwants.js';
import { part } from './lib.mjs';
import { UPWANTS } from '../src/upperwants.js';
import { play, person, born, visit, rng, Grow, D, T } from './live.mjs';
import * as W from '../src/wants.js';
import * as L from '../src/longtalk.js';
import { MASTERS, MUTATIONS, DEEP, STRANGERS, SEATS } from '../src/data.js';
import { mendLedger, mendRun } from '../src/save.js';
import { Sim } from '../src/sim.js';
import { stranger } from '../src/run.js';
let bad = 0;
const ok = (n, v, x = '') => {
  if (!v) bad++;
  console.log(v ? 'pass' : 'FAIL', n, typeof x === 'string' ? x : JSON.stringify(x));
};
const K = Object.keys(MASTERS),
  WAYS = Object.keys(W.WAYS);

// ------------------------------------------------------------------ setting out: is any of them simply better?
function balance(n, skills = ['new', 'ok', 'good'], quiet, only) {
  const out = {};
  for (const way of only || WAYS) {
    out[way] = {};
    for (const sk of skills) {
      let falls = 0,
        t = 0,
        lost = 0,
        ate = 0;
      for (let s = 0; s < n; s++) {
        const P = born(
          person({ led: { m: { [SEATS[0][s & 1]]: { ate: 1, spared: 0 }, [SEATS[1][s & 1]]: { ate: 0, spared: 1 } } } }),
          rng(s),
        );
        P.led.grow.open['way:' + way] = 0;
        P.S.home = { [SEATS[1][s & 1]]: 1 };
        const r = play(P, { skill: sk, diff: sk === 'good' ? 'abyss' : 'swim', seed: s * 31 + 5, way });
        falls += r.falls;
        lost += r.how !== 'won';
        t += r.run.time / 60;
        ate += D.get(r.run.deeds, 'eat');
      }
      out[way][sk] = { falls: falls / n, t: t / n, lost, ate: ate / n };
    }
    if (!quiet)
      console.log(way.padEnd(9), skills.map((s) => `${s}: ${out[way][s].falls.toFixed(2)} falls ${out[way][s].t.toFixed(1)} min ${out[way][s].ate.toFixed(0)} eaten${out[way][s].lost ? ' NEVER FINISHED ' + out[way][s].lost : ''}`).join('   ')); // prettier-ignore
  }
  return out;
}
if (process.argv[2] === 'ways') {
  balance(+process.argv[3] || 40, undefined, false, process.argv[4] && process.argv[4].split(','));
  process.exit();
}

// ------------------------------------------------------------------ words
if (part('words')) {
  const all = [],
    eat = (l, w) => {
      if (typeof l === 'string') all.push([w, l]);
      else if (l.ask) l.ask.forEach(([t, a]) => (all.push([w, t]), a.forEach((q) => eat(q, w))));
    };
  const c = { all: () => 12, fed: 12, kept: 12, g: { n: 12 } };
  for (const q of W.WANTS) {
    const w = { id: q.id, x: q.id === 'grudge' ? 'urchin' : 'needle' },
      f = (v) => (typeof v === 'function' ? v(w) : v);
    [f(q.t), ...(f(q.ask) || []), ...(q.after || []), f(q.v)].filter(Boolean).forEach((l) => eat(l, q.id));
  }
  for (const [k, A] of Object.entries(L.ARC)) A.forEach((a) => a.forEach((l) => eat(l, 'arc ' + k)));
  for (const [k, A] of Object.entries(L.REC)) A.forEach((a) => a.say(c).forEach((l) => eat(l, 'rec ' + k)));
  for (const [k, A] of [...Object.entries(L.GIVE), ...Object.entries(L.NAG)]) A.forEach((l) => eat(l, k));
  const l = { ate: ['reed', 'cook'], spared: ['lamp', 'moth'], by: 'huff', floor: 2, falls: 3, eat: 9, streak: 12, dry: 4 };
  for (const [k, A] of Object.entries(L.LATELY)) A.forEach((a) => a.say(l, c).forEach((q) => eat(q, 'lately ' + k)));
  Object.values(L.OUT).forEach((o) => Object.entries(o).forEach(([k, A]) => A.forEach((q) => eat(q, 'out ' + k))));
  [...L.MORE, ...L.BECAUSE].forEach((m) => m.lines.forEach(([, l]) => eat(l, m.id)));
  W.FINDS.forEach((f) => (eat(f.name, f.id), eat(f.note, f.id)));
  [W.WAYS, W.PLACES, W.WEAR].forEach((T) => Object.entries(T).forEach(([k, v]) => (eat(v.name, k), eat(v.desc, k))));
  W.NEWSTRANGERS.forEach((s) => [...s.text, ...s.opts.flatMap((o) => [o.t, o.d, o.then])].forEach((l) => eat(l, s.id)));
  const odd = all.filter(([, l]) => /[—–]/.test(l) || l.length > 165 || /undefined|NaN/.test(l));
  ok(`${all.length} new lines, none too long, none with a dash`, !odd.length, odd);
  const U = W.WANTS.map((q) => q.open);
  ok(`${W.WANTS.length} wants, each opening something of its own`, new Set(U).size === U.length && new Set(W.WANTS.map((q) => q.id)).size === U.length); // prettier-ignore
  const missing = U.filter((u) => {
    try {
      const o = Grow.opened(u);
      return !o.name || !o.desc;
    } catch (e) {
      return true;
    }
  });
  ok('everything a want opens is there', !missing.length, missing);
  const made = [...WAYS.filter((k) => k !== 'plain').map((k) => 'way:' + k), ...[...W.NEWMUT, ...W.NEWDEEP].map((m) => 'mut:' + m.id), ...W.NEWSTRANGERS.map((s) => 'stranger:' + s.id), ...Object.keys(W.PLACES).map((k) => 'shore:' + k), ...Object.keys(W.WEAR).map((k) => 'wear:' + k)]; // prettier-ignore
  ok('and everything there is gets opened by one', made.every((k) => U.includes(k)), made.filter((k) => !U.includes(k)));
  ok('who asks: everybody here asks, and answers when it is done', W.WANTS.every((q) => q.who === 'self' ? q.v : q.ask && q.after) && K.every((k) => W.WANTS.some((q) => q.who === k)));
  ok('a find for somebody has something to say', W.FINDS.every((f) => !f.to || L.GIVE[f.id]));
  const ids = new Set([...T.MOMENTS, ...L.BECAUSE].map((m) => m.id));
  ok('moments are linked', [...L.MORE, ...L.BECAUSE].every((m) => (!m.need || ids.has(m.need)) && m.lines.every(([w]) => !w || MASTERS[w.replace(/2$/, '')])));
} // prettier-ignore

// ------------------------------------------------------------------ never short of something to want
if (part('wants')) {
  // made up histories: any deed might happen, in any order, to anybody
  let low = 0,
    stuck = 0,
    far = 0,
    clash = 0,
    longest = 0;
  const undone = [];
  const seat = (k) => SEATS.findIndex((s) => s.includes(k));
  for (let s = 1; s <= 120; s++) {
    const R = rng(s),
      luck = 0.15 + R() * 0.5,
      P = born(person(), R),
      g = P.led.grow;
    let n = 0;
    for (; n < 900 && Object.keys(g.met).length < W.WANTS.length; n++) {
      const run = { deeds: { hunt: 1, floor: 1 + ((R() * 5) | 0), kill: 3 }, floor: (R() * 5) | 0, eaten: [], spared: [], seats: SEATS.map((q) => q[(R() * q.length) | 0]), met: [], terms: {}, diff: 'swim' }; // prettier-ignore
      Grow.ready(run, g, P.led, P.S);
      if (R() < 0.4) ((run.fell = 1), (run.by = W.KINDS[(R() * 11) | 0]));
      if (g.want.slice(0, 1).some((w) => (Grow.WANT[w.id].need || []).some((k) => run.seats[seat(k)] !== k))) clash++;
      const before = { ...P.led.deeds };
      for (const q of W.WANTS) {
        const key = typeof q.key === 'function' ? q.key(g.want.find((w) => w.id === q.id) || {}) : q.key;
        if (key && R() < luck * 0.4) D.add(run.deeds, key, R() < 0.5 ? q.n : Math.ceil(R() * q.n));
      }
      if (R() < luck) D.add(run.deeds, 'bit_' + W.KINDS[(R() * W.KINDS.length) | 0]);
      if (R() < luck * 0.5) D.add(run.deeds, 'won'), D.add(run.deeds, 'wonway_' + WAYS[(R() * WAYS.length) | 0]);
      if (R() < luck * 0.2) (P.ends[['eater', 'school', 'between'][(R() * 3) | 0]] = 1);
      if (R() < luck * 0.2) D.add(run.deeds, 'rush');
      for (const k of K) if (R() < 0.2) { const e = R() < 0.4, m = (P.led.m[k] = P.led.m[k] || { ate: 0, spared: 0 }); m[e ? 'ate' : 'spared']++; T.note(P.S, P.led, k, e); } // prettier-ignore
      if (R() < 0.2) g.looked = 1;
      for (const b of ['needle', 'pair', 'wick']) if (R() < 0.1 && !P.led.blades.includes(b)) P.led.blades.push(b);
      const c = () => Grow.context(g, P.led, { run, shore: P.S, ends: P.ends }),
        left = () => W.WANTS.length - Object.keys(g.met).length,
        look = () => g.want.length < Math.min(2, left()) && low++;
      Grow.check(g, c(), R);
      look();
      if (R() < 0.15 && g.want.length) Grow.letGo(g, c(), g.want[0].id, R);
      look();
      run.over = R() < 0.7 ? 'left' : 'won';
      P.led.deeds = D.fold(P.led.deeds, run.deeds);
      Grow.arrive(g, P.led, run, { shore: P.S, ends: P.ends, life: before, rnd: R });
      look();
      if (g.want.length < Math.min(3, left())) low++;
      if (g.want.length && !g.want.some((w) => Grow.WANT[w.id].lv <= c().L)) {
        const easier = W.WANTS.some((q) => g.met[q.id] == null && q.lv <= c().L && (!q.can || q.can(c())) && !(g.late[q.id] > g.n - 3) && !Grow.context && 0);
        if (easier) far++;
      }
      P.led = mendLedger(JSON.parse(JSON.stringify(P.led)));
      if (JSON.stringify(P.led.grow) !== JSON.stringify(g)) stuck++;
      Object.assign(g, P.led.grow), (P.led.grow = g);
    }
    longest = Math.max(longest, n);
    if (Object.keys(g.met).length < W.WANTS.length) undone.push(...W.WANTS.filter((q) => g.met[q.id] == null).map((q) => q.id));
    if (Object.keys(g.met).length < W.WANTS.length) stuck += 1000;
  }
  ok('120 lives: always two things to want, and three at home', !low, low);
  ok('all of them can be finished, and the record survives being saved every time', !stuck, stuck ? [stuck, undone.join()] : `${longest} hunts at most`);
  ok('whoever a want needs is in their seat', !clash, clash);
} // prettier-ignore

// ------------------------------------------------------------------ every one of them can be done, in the real rules
if (part('done')) {
  const near = (sim, k) => sim.enemies.find((e) => e.k === k && e.st !== 'dead'),
    quietly = (i, sim) => {
      const e = near(sim, 'toad');
      if (e && ['idle', 'pre', 'glint', 'act', 'roar'].includes(e.st)) i.atk = 0;
      return i;
    },
    stay = (over) => (i) => ({ ...i, ...over }),
    seats = (...L) => SEATS.map((s) => s.find((k) => L.includes(k)) || s[0]);
  // what a player who was after it would do. x: played like this. p: with this behind them
  const HOW = {
    quiet: { x: { door: (L) => (L.includes('elite') ? 'elite' : null) } },
    silence: { x: { skill: 'good', door: (L) => (L.includes('elite') ? 'elite' : null) }, met: ['quiet'] },
    looked: { do: (P) => ((P.led.m.reed = { ate: 1, spared: 0 }), (P.led.grow.looked = 1)) },
    breath: { x: { skill: 'good' } },
    last: { x: { skill: 'good', inp: (i, sim) => (sim.enemies.some((e) => e.master && e.hp < 60 && e.hp > 0) && sim.p.meter >= 1 ? { ...i, atk: 0, tech: 1 } : i) } }, // prettier-ignore
    pell: { x: { skill: 'good', inp: (i, sim) => (sim.enemies.some((e) => e.hunter && e.st === 'broken') ? { ...i, atk: 0 } : i) } },
    fast: { x: { skill: 'good', eats: () => 0, inp: (i, sim) => (sim.enemies.some((e) => e.st === 'broken') ? { ...i, atk: 0 } : i), leave: 2 } }, // prettier-ignore
    other: { x: { way: 'loud', leave: 1 }, open: ['way:loud'] },
    ways: { deep: 3 },
    trench: { x: { skill: 'good', diff: 'abyss' } },
    eight: { deep: 8, x: { eats: () => 1 } },
    eater: { x: { eats: () => 1, skill: 'good' } },
    spare: { x: { eats: () => 0, skill: 'good' } },
    taught: {},
    ten: { x: { skill: 'good', way: 'planted', diff: 'tide' }, open: ['way:planted'], met: ['four'] },
    patient: { x: { inp: quietly, leave: 1, skill: 'good' } },
    tongue: { x: { skill: 'good', leave: 1 } },
    plainly: { x: { inp: stay({ tech: 0 }) } },
    told: { x: { eats: () => 0, leave: 2, skill: 'good' } },
    blade: { do: (P) => P.led.blades.push('needle'), run: { blade: 'needle' }, w: { x: 'needle' } },
    supper: { x: { leave: 1, skill: 'good' } },
    salt: { x: { eats: () => 0, terms: 'yes', leave: 2, skill: 'good' } },
    taste: { deep: 6, x: { skill: 'good' } },
    full: { deep: 14, x: { eats: () => 0, skill: 'good' } },
    slip: { x: { way: 'loose' }, open: ['way:loose'] },
    owed: { x: { eats: () => 0, leave: 3, skill: 'good' } },
    falls: { deep: 8, x: { skill: 'new', diff: 'abyss' } },
    hands: { x: { skill: 'good', inp: stay({ guardP: 0, guard: 0 }) } },
    walkon: { x: { eats: () => 0, leave: 4, skill: 'good' } },
    dark: { x: { eats: () => 0, terms: 'yes', skill: 'good', leave: 4 } },
    bow: { x: { skill: 'good', diff: 'tide', inp: (i, sim) => { const e = sim.enemies.find((q) => q.k === 'moth'); if (!e) return i; if (e.st === 'bow') e.bowed = 1; return e.bowed && e.st !== 'bow' ? i : { ...i, atk: 0, tech: 0, guardP: 0, guard: 0, dash: 0 }; } } },
    thin: { x: { skill: 'new' } },
    rush: { do: (P) => D.add((P.led.deeds = P.led.deeds || {}), 'rush') },
    three: { deep: 1, x: { door: (L) => (L.includes('stranger') ? 'stranger' : null) } },
    chorus: { x: { skill: 'good', eats: () => 1, start: (sim) => (sim.p.meterMax = 6), inp: (i, sim) => (sim.p.techs.length > 3 && sim.p.st === 'free' && sim.p.meter >= 1 ? ((sim.p.tech = sim.p.techs[(sim.p.arts || 0) % sim.p.techs.length]), { ...i, tech: 1, atk: 0 }) : i) } }, // prettier-ignore
    rooted: { x: { inp: stay({ dash: 0 }), skill: 'good' } },
    back: { x: { skill: 'good', eats: () => 1, inp: (i, sim) => { const e = sim.target(); return e && e.k === 'jelly' && e.hp < 30 ? { ...i, atk: 0, tech: 0 } : i; } } },
    grudge: { w: { x: 'skit' } },
    again: { x: { skill: 'new', diff: 'abyss' } },
    hungry: { x: { skill: 'new', diff: 'abyss' } },
    sit: { x: { door: (L) => (L.includes('stranger') ? 'stranger' : null) } },
    huff: { deep: 3 },
  };
  const slow = [];
  let worst = '';
  const out = new Set([...ROADWANTS, ...UPWANTS].map((q) => q.id)); // those are done along the coast and above the chair: test/road.mjs, test/upper.mjs
  for (const q of W.WANTS) {
    if (out.has(q.id)) continue;
    const h = HOW[q.id] || {};
    let done = 0;
    for (let s = 1; s <= 14 && !done; s++) {
      const R = rng(s * 17),
        P = born(person(), R),
        g = P.led.grow;
      (h.met || []).forEach((k) => (g.met[k] = 0));
      (h.open || []).forEach((k) => (g.open[k] = 0));
      if (h.do) h.do(P);
      const w = { id: q.id, at: 0, ...h.w };
      for (let n = 0; n < (h.deep || 1) && !done; n++) {
        if (g.met[q.id] == null) g.want = [w];
        if (h.do && ['looked', 'rush'].includes(q.id)) Grow.check(g, Grow.context(g, P.led, { shore: P.S }), R);
        else {
          if (q.id === 'ways') (g.open['way:loud'] = g.open['way:shrimp'] = 0);
          play(P, { R, ...h.x, run: h.run, ...(q.id === 'ways' ? { way: ['plain', 'loud', 'shrimp'][n] } : {}) });
        }
        if (g.met[q.id] != null) done = s;
      }
    }
    if (!done) slow.push(q.id);
    else if (done > 6) worst += ` ${q.id}:${done}`;
  }
  ok(`every one of the ${W.WANTS.length - out.size} on the stair is met by somebody playing for it`, !slow.length, slow.length ? slow : worst && 'the hardest took' + worst);
  void near, seats;
} // prettier-ignore

// ------------------------------------------------------------------ the first twenty hunts
if (part('twenty')) {
  const rows = [],
    empty = [];
  let gap = 0,
    worst = 0,
    small = 0,
    finds = 0,
    hunts = 0;
  for (const [sk, falls, diff] of [['new', 1, 'swim'], ['new', 2, 'swim'], ['new', 1, 'abyss'], ['ok', 2, 'swim'], ['good', 1, 'abyss']]) {
    const R = rng(falls * 7 + sk.length),
      P = born(person(), R);
    let dry = 0,
      got = [];
    for (let h = 0; h < 20; h++) {
      const r = play(P, { R, skill: sk, diff, fall: falls, way: Grow.waysOf(P.led.grow)[(R() * Grow.waysOf(P.led.grow).length) | 0] });
      visit(P);
      hunts++;
      if (r.got.find) finds++;
      const n = r.got.met.length;
      dry = n ? 0 : dry + 1;
      // somebody going home from the trench at their first fall, twenty times, gets what the sea brings and not always more
      if (diff === 'swim' || sk !== 'new') gap = Math.max(gap, dry);
      else worst = Math.max(worst, dry);
      got.push(n);
      if (!r.got.title || !r.got.what.length || !r.got.well.length || r.got.want.length < 2) empty.push([sk, h]);
      if ([r.got.title, ...r.got.what, ...r.got.well, r.got.best || ''].some((l) => /undefined|NaN|null/.test(l) || l.length > 165)) empty.push(r.got);
      if (r.run.floor < 2 && r.how === 'left') small++;
    }
    rows.push(`${sk}/${diff}: ${got.join('')}`);
  }
  ok('something opens at least every second hunt', gap < 2, `${rows.join('  ')}, longest wait for the worst of them ${worst}`);
  ok('and the sea brings something every single time', finds === hunts, `${finds} of ${hunts}, ${small} of them lost early`);
  ok('every arrival has something to say', !empty.length, empty.slice(0, 2));
} // prettier-ignore

// ------------------------------------------------------------------ somebody who loses at the second floor, at once
if (part('words')) {
  const P = born(person(), rng(3)),
    run = { deeds: { hunt: 1, floor: 2, kill: 7, died: 1, parry: 2, hurt: 90 }, floor: 1, fell: 1, by: 'urchin', eaten: [], spared: [], seats: [], met: [] },
    t = Grow.arrive(P.led.grow, P.led, run, { shore: P.S, left: 1, rnd: rng(9) });
  ok('losing on the second floor is still worth coming home from', t.what[0].includes('Burr') && t.well.length > 0 && t.find && t.want.length === 3, [t.title, ...t.what, ...t.well, t.find.name]);
  const again = Grow.arrive(P.led.grow, P.led, run, { shore: P.S, left: 1, rnd: rng(9) });
  ok('but the sea only pays once a hunt', !again.find && P.led.grow.finds.length === 1);
} // prettier-ignore

// ------------------------------------------------------------------ old saves
if (part('words')) {
  const old = mendLedger({
      blade: 'needle', blades: ['drowned', 'needle', 'wick'], best: 900, rush: 700, pell: { n: 6, how: 'cut' },
      m: Object.fromEntries(K.map((k, i) => [k, { ate: 3, spared: 3 + (i % 2) }])),
      deeds: { hunt: 40, won: 12, streak: 13, died: 60, eat: 500, kill: 900, parry: 700, floor: 5, end_eater: 4, end_school: 3 },
    }),
    P = born({ led: old, S: { ...T.blank(), hunts: 40 }, ends: { eater: 1, school: 1 } }, rng(4)),
    g = P.led.grow;
  ok('forty hunts of an old save are worth something', ['four', 'ten', 'falls', 'win', 'eater', 'spare', 'eight', 'rush', 'full'].every((k) => g.met[k] != null), Object.keys(g.met).join());
  ok('and only what the record proves', g.met.patient == null && g.met.trench == null && g.want.length === 3, g.want.map((w) => w.id).join());
  const r = play(P, { seed: 3, skill: 'ok' });
  ok('and it goes on from there', r.got.met.some((q) => q.old) && r.got.want.length === 3);
  const none = born({ led: mendLedger({ m: { reed: { ate: 1, spared: 0 } } }), S: T.blank(), ends: {} }, rng(1)).led.grow;
  ok('a save with hardly anything in it gets hardly anything', Object.keys(none.met).length === 0 && none.want.length === 3);
  let broke = '';
  for (const j of [7, 'x', [], {}, { want: 'no', met: [], finds: { a: 1 }, way: 'gone', worn: 'hat' }, { want: [null, { id: 'gone' }, { id: 'five' }, { id: 'five', at: 'x' }, { id: 'blade' }], met: { gone: 1, four: 'x' }, finds: ['gone', 'jar', 'jar'], way: 'loud', news: [{ id: 'gone' }], n: -4 }])
    try {
      const l = mendLedger({ grow: j }),
        G = l.grow || Grow.begin(l, {}, rng(2));
      Grow.fill(G, Grow.context(G, l), rng(2));
      const c = Grow.context(G, l);
      G.want.forEach((w) => (Grow.textOf(w), Grow.voice(c, w), Grow.progress(c, w)));
      if (G.want.length < 2 || G.way !== 'plain') broke += JSON.stringify(j);
    } catch (e) {
      broke += JSON.stringify(j) + e.message;
    }
  ok('a broken one is mended', !broke, broke);
  const run = mendRun({ v: 2, floor: 1, room: 1, way: 'planted', open: ['mut:crowd'], seek: ['student'], diff: 'swim', p: { mut: { crowd: 1, aftertaste: 1 } }, eaten: ['reed'], spared: [], seats: SEATS.map((s) => s[0]) });
  ok('a hunt half done keeps how it set out, and what grew', run.way === 'planted' && run.p.mut.crowd && run.p.mut.aftertaste && run.open.length === 1);
} // prettier-ignore

// ------------------------------------------------------------------ nothing shut is ever offered
if (part('words')) {
  const run = { met: [], open: [], way: 'plain' },
    p = new Sim({}).p;
  ok('what is still shut stays out of the pools', ![...Grow.pool(run, p, MUTATIONS), ...Grow.pool(run, p, DEEP)].some((m) => m.lock) && !STRANGERS.some((s) => s.lock && s === stranger(() => STRANGERS.indexOf(s) / STRANGERS.length, run)));
  run.open = ['mut:crowd', 'stranger:toller'];
  ok('and what is open joins them', Grow.pool(run, p, MUTATIONS).some((m) => m.id === 'crowd') && [...Array(60)].some((_, i) => stranger(() => i / 60, run).id === 'toller'));
  run.way = 'loose';
  ok('somebody with empty hands is not offered a better parry', !Grow.pool(run, p, MUTATIONS).some((m) => m.id === 'eye'));
} // prettier-ignore

// ------------------------------------------------------------------ is there still something to say?
if (part('talk')) for (const [who, keep] of [['three people', ['reed', 'cook', 'thread']], ['five people', ['toad', 'abbot', 'puppet', 'lamp', 'first']]]) {
  const R = rng(who.length),
    P = born(person(), R),
    days = [];
  let same = 0;
  const said = new Set();
  for (let h = 0; h < 34; h++) {
    play(P, { R, skill: h < 8 ? 'new' : 'ok', fall: 2, eats: (f, k) => !keep.includes(k), seats: SEATS.map((s) => s.find((k) => keep.includes(k)) || s[(R() * s.length) | 0]) });
    const H = visit(P, { gives: h % 3 > 0 });
    for (const q of H) {
      if (q.startsWith('gift')) continue;
      if (said.has(q) && !/on:|:g_|soon:.*:g_/.test(q)) same++;
      said.add(q);
    }
    days.push(H.filter((q) => !q.startsWith('gift')).length);
  }
  const late = days.slice(9, 30),
    n = late.filter(Boolean).length;
  ok(`${who}: something new on most visits, tenth to thirtieth`, n >= 15 && !same, `${n} of 21. ${days.join(' ')}`);
} // prettier-ignore

// ------------------------------------------------------------------ ways, the short version
if (part('ways')) {
  const B = balance(4, ['new', 'good'], true),
    s = (w) => `${w} ${B[w].new.falls.toFixed(1)}/${B[w].good.falls.toFixed(1)}`;
  ok('every way can be finished', WAYS.every((w) => !B[w].new.lost && !B[w].good.lost), WAYS.map(s).join(', '));
} // prettier-ignore
process.exit(bad ? 1 : 0);
