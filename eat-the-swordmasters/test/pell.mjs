// Pell by bots, with no page: every blade, every hand, every difficulty, climbs from one end to the other, everything written down and read
// back, everything done badly, and every word where it ought to be.
//   node test/pell.mjs            the checks        node test/pell.mjs 24    more climbs of each kind
import { climb, fight, hands, SKILL, rng, life } from './pellbot.mjs';
import * as PR from '../src/pellrun.js';
import { PellSim, blankPell, mendPell, kindOf } from '../src/pellsim.js';
import { DRAWS, FINDS, FIND, FOLDS, MENDS, LASTS, KIND, KINDS } from '../src/pelldata.js';
import { habits, slimeDef } from '../src/pellslime.js';
import * as T from '../src/pelltalk.js';
import { Tape, Reel, check, pack, unpack, sum } from '../src/replay.js';
import { MASTERS, ENEMIES, BLADES, DIFFS } from '../src/data.js';
import { FOES } from '../src/below.js';
import { STEPS, next, blank } from '../src/unfold.js';
import { DT } from '../src/sim.js';
import '../src/ring.js';
const N = +process.argv[2] || 6,
  PARTS = process.env.PART ? process.env.PART.split(',') : null,
  part = (n) => !PARTS || PARTS.includes(n);
let bad = 0;
const ok = (n, v, more = '') => {
  if (!v) bad++;
  console.log(v ? 'pass' : 'FAIL', n, more === '' ? '' : typeof more === 'string' ? more : JSON.stringify(more));
};
const still = { mx: 0, mz: 0, aim: null, atk: false, atkH: false, dash: false, tech: false, guard: false, guardP: false },
  steps = (s, n, i = {}) => {
    const E = [];
    for (let k = 0; k < n; k++) {
      s.step({ ...still, ...(typeof i === 'function' ? i(k) : i) });
      E.push(...s.ev);
      s.ev = [];
    }
    return E;
  };
const room = (o = {}) => {
  const s = new PellSim({ seed: 5, diff: o.diff || 'swim' });
  Object.assign(s.p.pell, o.pell || {});
  s.startWaves(o.waves || [['skit']], o.floor || 0);
  s.enemies.forEach((e) => ((e.spawnT = 0), (e.cool = 99)));
  s.ev = [];
  return s;
};

if (part('tables')) {
  // ---- the tables agree with each other
  const M = Object.keys(MASTERS).filter((k) => k !== 'kid');
  ok('seventeen masters, and each has a blade, a mend and its own words', M.length === 17 && M.every((k) => DRAWS[k] && MENDS[k] && T.FOLK[k]), M.filter((k) => !DRAWS[k] || !MENDS[k] || !T.FOLK[k])); // prettier-ignore
  ok(
    'all of the wet one’s swords can be caught',
    Object.keys(BLADES).every((k) => DRAWS['y_' + k]),
    Object.keys(BLADES).filter((k) => !DRAWS['y_' + k]),
  );
  const small = [...Object.keys(ENEMIES), ...Object.keys(FOES)].filter(
    (k) => !['nobody', 'rest', 'snatch', 'huff', 'chick'].includes(k),
  );
  ok('everybody small has a kind of blade', small.filter((k) => !KIND[k]).length === 0 && Object.values(KIND).every((k) => DRAWS[k]), small.filter((k) => !KIND[k])); // prettier-ignore
  ok('three draws each, all with names, all different', Object.values(DRAWS).every((d) => ['q', 's', 'h'].every((m) => d[m].name && d[m].sh && d[m].d > 0)) && new Set(Object.values(DRAWS).flatMap((d) => [d.q.name, d.s.name, d.h.name])).size >= 108, new Set(Object.values(DRAWS).flatMap((d) => [d.q.name, d.s.name, d.h.name])).size); // prettier-ignore
  ok(
    'more than twenty things to find, and what they fold into',
    FINDS.length >= 20 && FOLDS.every((f) => f.of.every((k) => FIND[k])),
    [FINDS.length, FOLDS.length],
  );
  ok(
    'everybody has something to say, and nobody says a long dash',
    Object.values(T.FOLK).every(
      (f) => f.hi.length === 2 && f.again.length === 2 && f.bit && f.down && f.knock && f.keep && f.back,
    ) && !/[—–]/.test(JSON.stringify(T)),
  );
  ok(
    'six parts, a choice, two ends',
    T.PARTS.length === 6 && Object.keys(T.ENDS).length === 2 && T.PARTS.every((p) => p.page.length >= 4),
    T.PARTS.map((p) => p.page.length),
  );
  const fx = new Set(Object.values(T.MEET).flatMap((m) => m.opts.map((o) => o.fx)));
  const dud = [...fx].filter((f) => {
    const s = new PellSim({ seed: 1 }),
      run = PR.newRun(rng(2), {});
    s.p.pell.has.felt = 1;
    s.p.hp = 60;
    const was = JSON.stringify([s.p.hp, s.p.max, s.p.whet, s.p.pell, run.buttons]);
    for (let i = 0; i < 4; i++) PR.resolve(s, run, f, rng(i));
    return JSON.stringify([s.p.hp, s.p.max, s.p.whet, s.p.pell, run.buttons]) === was;
  });
  ok(
    'every answer at every door does something',
    !dud.length && PR.MEETS.every((k) => T.MEET[k]) && Object.keys(T.MEET).length === PR.MEETS.length,
    dud,
  );
  // nobody meets it early
  const c = { homes: 40, ended: true, hp: 1, led: { pell: { n: 4 }, tale: { arc: { pell: { i: 5 } } } }, tale: null },
    S = STEPS.find((s) => s.id === 'pellrun');
  ok('it is the last thing to turn up, and only after Pell has said all of it', !S.when(c) && S.when({ ...c, led: { ...c.led, pell: { n: 5 } } }) && !S.when({ ...c, led: { pell: { n: 9 }, tale: { arc: { pell: { i: 3 } } } } }) && !S.when({ ...c, ended: false, led: { pell: { n: 9 }, tale: { arc: { pell: { i: 5 } } } } })); // prettier-ignore
  void next;
  void blank;
}

if (part('hands')) {
  // ---- catching, drawing, clicking, hopping
  let s = room();
  const e = s.enemies[0];
  Object.assign(e, { x: 0, z: 1 });
  Object.assign(s.p, { x: 0, z: 3, inv: 0 });
  s.begin(e, e.d.strings[0]);
  let E = steps(s, 90, () =>
    e.st === 'glint' && s.glint - e.t < 0.1 && s.p.lastGuard > 0.5 ? { guardP: true, guard: true } : {},
  );
  ok('a gold blow at the right moment goes in', E.some((v) => v.k === 'parry' && v.b === 'rush') && s.p.pl.b && s.p.pl.b.k === 'rush' && s.p.hp === 100, E.map((v) => v.k).join(' ').slice(0, 120)); // prettier-ignore
  s = room();
  Object.assign(s.enemies[0], { x: 0, z: 1 });
  Object.assign(s.p, { x: 0, z: 3, inv: 0 });
  s.begin(s.enemies[0], s.enemies[0].d.strings[0]);
  E = steps(s, 90, (k) => (k === 0 ? { guardP: true, guard: true } : { guard: true }));
  ok(
    'too soon, and it is only shut: it hurts, but not much',
    E.some((v) => v.k === 'block') && !s.p.pl.b && s.p.hp > 90 && s.p.hp < 100,
    s.p.hp,
  );
  // the longer it is held the more there is of it, and how many cuts there are in it
  const cut = (n, hold, mode) => {
    const q = room({ waves: [['shell']] }),
      f = q.enemies[0];
    Object.assign(f, { x: 0, z: 1, hp: 1e4, max: 2e4, postMax: 1e9 });
    Object.assign(q.p, { x: 0, z: 3 });
    q.plPut('rush', 3);
    q.p.pl.b.n = n;
    if (mode === 'h')
      (steps(q, 1, { dash: true, dashTo: Math.PI }), steps(q, 8), Object.assign(q.p, { x: 0, z: 3 }), steps(q, 1, { atk: true }));
    else steps(q, 1, { atk: true, atkH: hold > 0 });
    steps(q, Math.round(hold * 60), { atkH: true });
    steps(q, 40);
    return [Math.round(1e4 - f.hp), q.p.pl.b ? q.p.pl.b.n : 0];
  };
  const quick = cut(1, 0),
    big = cut(1, 0.7),
    three = cut(3, 0.7),
    some = cut(3, 0),
    hop = cut(1, 0, 'h');
  ok('still is twice quick, and three in one is more than one', big[0] > quick[0] * 1.8 && three[0] > big[0] * 1.6 && some[0] === quick[0] && some[1] === 2 && three[1] === 0, { quick, big, three, some }); // prettier-ignore
  ok('and there is a third, in the air', hop[0] > quick[0] && hop[0] < big[0], hop);
  // the click
  const click = (at) => {
    const q = room({ waves: [['shell']] }),
      f = q.enemies[0];
    Object.assign(f, { x: 0, z: 1, hp: 1e4, max: 2e4, postMax: 1e9 });
    Object.assign(q.p, { x: 0, z: 3 });
    q.plPut('rush', 1);
    steps(q, 1, { atk: true });
    steps(q, 14);
    const was = f.hp;
    let v = null;
    for (let i = 0; i < 160 && !v; i++)
      v = steps(q, 1, { tech: q.p.pl.cutT < 5 && q.p.pl.cutT >= at && q.p.st !== 'hurt' }).find((z) => z.k === 'plclick');
    return [Math.round(was - f.hp), v && v.clean];
  };
  const clean = click(0.25),
    late = click(1.2);
  ok(
    'a click does up what was cut, and a clean one does it better',
    clean[1] === 1 && late[1] === 0 && clean[0] > late[0] * 1.4 && late[0] > 3,
    { clean, late },
  );
  // a hop over a blow, and then the draw is still already
  s = room();
  Object.assign(s.enemies[0], { x: 0, z: 1 });
  Object.assign(s.p, { x: 0, z: 3, inv: 0 });
  s.plPut('rush', 1);
  s.begin(s.enemies[0], s.enemies[0].d.strings[0]);
  E = steps(s, 60, () =>
    s.enemies[0].st === 'glint' && s.glint - s.enemies[0].t < 0.1 && s.p.st === 'free' ? { dash: true, dashTo: Math.PI } : {},
  );
  ok('hop over it, and you are as still as you get', E.some((v) => v.k === 'slip') && s.p.hp === 100 && s.p.pl.sure > 0);
  // cut them off
  s = room({ floor: 0 });
  const g = s.enemies[0];
  Object.assign(g, { x: 0, z: 1, hp: 500, max: 500 });
  Object.assign(s.p, { x: 0, z: 3, inv: 0 });
  s.plPut('rush', 1);
  s.begin(g, g.d.strings[0]);
  E = steps(s, 90, () => (g.st === 'glint' ? { atkH: g.t < 0.08 } : { atk: g.st === 'pre' && s.p.st === 'free', atkH: true }));
  ok(
    'cut while it glints, and it never lands',
    E.some((v) => v.k === 'plfirst') || !s.p.pl.b,
    E.map((v) => v.k)
      .join(' ')
      .slice(-120),
  );
  s = new PellSim({ seed: 9 });
  s.startMaster('reed', 0);
  const r = s.enemies[0];
  Object.assign(r, { spawnT: 0, x: 0, z: 0.5, cool: 99 });
  Object.assign(s.p, { x: 0, z: 3 });
  s.plPut('reed', 1);
  s.begin(r, r.d.strings[0]);
  E = steps(s, 120, () => ({
    atk: r.st === 'pre' && s.p.st === 'free',
    atkH: r.st === 'pre' || (r.st === 'glint' && (r.t < 0.05 || !s.p.pl.full)),
  }));
  ok('even somebody with a name', E.some((v) => v.k === 'plfirst') && s.p.hp === 100, {
    hp: s.p.hp,
    ev: E.map((v) => v.k)
      .join(' ')
      .slice(-140),
  });
  // red will not go in
  s = room({ waves: [['urchin']] });
  Object.assign(s.enemies[0], { x: 0, z: 0 });
  Object.assign(s.p, { x: 0, z: 3, inv: 0 });
  const red = (S) => S.strike(12, true, S.enemies[0], 0, 0);
  s.p.st = 'guard';
  s.p.t = 0;
  s.p.win = 1;
  ok('red will not go in', red(s) === 'hurt');
  s = room({ waves: [['urchin']], pell: { has: { glove: 1 } } });
  Object.assign(s.p, { st: 'guard', t: 0, win: 1, inv: 0 });
  const a1 = red(s);
  Object.assign(s.p, { st: 'guard', t: 0, win: 1, inv: 0 });
  ok('unless you have a glove, once', a1 === 'parry' && red(s) === 'hurt');
  // empty is not helpless
  const strap = room({ waves: [['skit']] }),
    k0 = strap.enemies[0];
  Object.assign(k0, { x: 0, z: 1, cool: 5 });
  Object.assign(strap.p, { x: 0, z: 3 });
  E = steps(strap, 20, (k) => (k ? {} : { atk: true }));
  ok(
    'empty, there is the strap, and they answer it',
    E.some((v) => v.k === 'pllash') && E.some((v) => v.k === 'hit') && k0.cool < 1,
    k0.cool,
  );
  E = steps(room(), 60, (k) => ({ atk: !k, atkH: k < 40 }));
  ok(
    'and the collar',
    E.some((v) => v.k === 'plshove'),
  );
  E = steps(room(), 30, (k) => ({ tech: !k }));
  ok(
    'and a knock',
    E.some((v) => v.k === 'plknock'),
  );
  const sp = room();
  Object.assign(sp.enemies[0], { x: 0, z: -4 });
  sp.plPut('rush', 3);
  E = steps(sp, 90, (k) => ({ tech: !k }));
  ok('and spitting it out', E.some((v) => v.k === 'plspit') && E.some((v) => v.k === 'hit' && v.how === 'shot') && !sp.p.pl.b);
}

if (part('things')) {
  // ---- every find, mend and fold makes a difference to somebody. The same fights, with and without
  const go = (pell, seed) => {
    const R = rng(seed),
      run = PR.newRun(R, life(1));
    run.floor = 1;
    run.first = 0;
    run.prints = [];
    const s = PR.newSim(run, seed * 31, life(1));
    s.p.pell = { ...blankPell(), ...pell };
    s.p.pell.kept = [];
    if (pell.hp) s.p.hp = pell.hp;
    PR.enter(s, run, R);
    s.mercy = 0.5;
    if (seed > 4) {
      // half of them by somebody who presses everything, because some of these want hopping, or missing, or falling on people
      const h = hands(s, SKILL.ok, R);
      s.mercy = 0.12;
      let held = 0,
        go0 = 0;
      for (let i = 0; i < 60 * 70 && s.state === 'fight'; i++) {
        const j = R() < 0.6 ? h() : { ...still },
          e = s.target();
        if (R() < 0.05) held = i + 50 * R();
        if (R() < 0.03 && e) ((j.dash = 1), (j.dashTo = Math.atan2(e.x - s.p.x, e.z - s.p.z)), (go0 = i + 6));
        if (i === go0) j.atk = 1;
        if (R() < 0.02) j.atk = 1;
        if (R() < 0.02) j.tech = 1;
        s.step({ ...still, ...j, atkH: held > i || j.atkH });
        s.ev = [];
      }
      return [s.t, s.stats.hurt, s.p.hp, sum(s)].join();
    }
    const f = fight(s, SKILL.ok, R, 200);
    return [f.t, s.stats.hurt, s.p.hp, sum(s)].join();
  };
  const base = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => go({}, i)),
    low = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => go({ hp: 38 }, i)),
    same = [],
    diff = (p, b = base) => [1, 2, 3, 4, 5, 6, 7, 8, 9].some((i) => go(p, i) !== b[i - 1]);
  for (const f of FINDS)
    if (!['coat', 'button'].includes(f.id) && !diff({ has: { [f.id]: 1 } }) && !diff({ hp: 38, has: { [f.id]: 1 } }, low))
      same.push(f.id);
  for (const f of FOLDS) {
    const h = Object.fromEntries(f.of.map((k) => [k, 1])),
      b = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => go({ hp: 60, has: h }, i));
    if (!diff({ hp: 60, has: h, fold: { [f.id]: 1 } }, b)) same.push(f.id);
  }
  for (const k of Object.keys(MENDS))
    if (!['abbot', 'first', 'moth', 'pen'].includes(k) && !diff({ mend: { [k]: 1 } })) same.push(k);
  // seven of them wait for something that hardly ever happens by itself, so it is made to
  const two = (pell, f) => {
      const s = room({ waves: [['shell', 'shell']], pell });
      s.enemies.forEach((e, i) => Object.assign(e, { x: i * 1.6, z: 0.6, hp: 1e4, max: 1e4, postMax: 1e9 }));
      Object.assign(s.p, { x: 0, z: 3, inv: 0 });
      return f(s);
    },
    first = (s) => {
      s.plPut('rush', 1);
      Object.assign(s.enemies[0], {
        st: 'glint',
        t: 0,
        atk: { str: s.enemies[0].d.strings[0], i: 0, s: s.enemies[0].d.strings[0].steps[0], shape: null },
      });
      steps(s, 1, { atk: true, atkH: true });
      for (let i = 0; i < 34; i++) ((s.enemies[0].t = 0), steps(s, 1, { atkH: true }));
      s.enemies[0].t = 0;
      const E = steps(s, 9);
      return [1e4 - s.enemies[0].hp, E.some((v) => v.k === 'plfirst'), s.p.pl.b && s.p.pl.b.k];
    },
    // held a good while, and let go
    long = (s) => (
      s.plPut('rush', 1),
      steps(s, 1, { atk: true, atkH: true }),
      steps(s, 80, { atkH: true }),
      steps(s, 20),
      1e4 - s.enemies[0].hp
    ),
    // sent home from the air
    home = (s) => {
      s.plPut('rush', 1);
      s.enemies[0].hp = 1;
      steps(s, 1, { dash: true, dashTo: Math.PI });
      steps(s, 6);
      steps(s, 1, { atk: true });
      steps(s, 40);
      return s.p.pl.b ? s.p.pl.b.n : 0;
    },
    H = {
      damp: () => two({ has: { damp: 1 } }, (s) => s.plHold) === 2 * two({}, (s) => s.plHold),
      glove: () => true, // above
      clock: () => two({ mend: { clock: 1 } }, (s) => s.plHold) === 1.5 * two({}, (s) => s.plHold),
      varnish: () => [{}, { has: { varnish: 1 } }].map((p) => two(p, (s) => (Object.assign(s.p, { st: 'guard', t: 9, win: 0.1 }), s.strike(20, false, s.enemies[0], 0, 0), [s.p.hp, s.enemies[0].post]))).join() === '93,0,98,11', // prettier-ignore
      breath: () => two({ has: { breath: 1 } }, long) > two({}, long) * 1.2,
      jack: () => two({ fold: { jack: 1 } }, home) === 1 && two({}, home) === 0,
      running: () =>
        two({ has: { running: 1 } }, (s) => (s.plSeam(s.enemies[0], 50), steps(s, 3, { tech: true }), s.enemies[1].plS > 10)),
      word: () => two({ has: { word: 1 } }, first)[0] > two({}, first)[0] * 1.3 && two({}, first)[1],
      answer: () => two({ fold: { answer: 1 } }, first)[2] === 'heavy' && !two({}, first)[2],
      anchor: () => [{}, { fold: { anchor: 1 } }].map((p) => two(p, (s) => (steps(s, 45, { atk: true, atkH: true }), s.strike(20, false, null, 0, 0), s.p.hp))).join() === '80,90', // prettier-ignore
      toad: () => [{}, { mend: { toad: 1 } }].map((p) => two(p, (s) => (s.plPut('rush', 1), steps(s, 1, { atk: true, atkH: true }), steps(s, 70, { atkH: true }), steps(s, 20), 1e4 - s.enemies[0].hp))).reduce((a, b) => b > a * 1.4) === true, // prettier-ignore
    };
  const not = same.filter((k) => !H[k]),
    off = Object.keys(H).filter((k) => !H[k]());
  ok('everything that can be found changes a fight', !not.length && !off.length, { not, off });
  // the ones that wait for something to happen
  const dead = (pell, d = 500) => {
    const s = room({ pell });
    s.p.inv = 0;
    s.damage(d, 0, false);
    return s.p.st !== 'dead' && s.p.hp > 0;
  };
  ok('a spare button, and a chair, each save you once', !dead({}) && dead({ button: 1 }) && dead({ mend: { first: 1 } }));
  const pen = room({ pell: { mend: { pen: 1 } } });
  pen.plPut('rush', 2);
  steps(pen, 80, (k) => ({ tech: !k }));
  ok('a forwarding address', pen.p.pl.b && pen.p.pl.b.n === 1);
  const mo = room({ pell: { mend: { moth: 1 } } });
  mo.p.hp = 50;
  for (let i = 0; i < 5; i++) ((mo.foe = mo.enemies[0]), mo.parried(0, 5));
  ok('a clean sheet', mo.p.hp === 62, mo.p.hp);
  const s = new PellSim({ seed: 1 });
  const hp = s.p.max;
  PR.take(s, 'coat');
  PR.take(s, 'button');
  const fd = PR.take(s, 'cracks');
  ok(
    'two that go together fold by themselves',
    fd && fd.id === 'heirloom' && s.p.pell.fold.heirloom === 1 && s.p.max === hp + 25 && s.p.pell.button === 1,
  );
  ok('there is always something left to pick', PR.draft(rng(1), s.p.pell, true).length === 3 && PR.draft(rng(1), { has: Object.fromEntries(FINDS.slice(2).map((f) => [f.id, 1])), fold: {} }, false).length === 2); // prettier-ignore
  // buttons
  const L = PR.mendLed({ v: 1, buttons: 200 });
  let n = 0;
  for (const l of [...LASTS, ...LASTS]) if (PR.buy(L, l.id)) n++;
  ok(
    'what lasts can be bought, each of it once',
    n === LASTS.length && L.buttons === 200 - LASTS.reduce((a, l) => a + l.cost, 0),
    [n, L.buttons],
  );
}

if (part('blades')) {
  // ---- no blade is a waste. Every catch gives this one, whoever swung it: a room, and somebody at the end of a floor
  const K = Object.keys(DRAWS),
    out = K.map((k) => {
      let a = 0,
        b = 0;
      for (let i = 1; i <= 5; i++)
        for (const m of [0, 1]) {
          const R = rng(i * 13 + m),
            led = life(1),
            run = PR.newRun(R, led);
          run.floor = 1;
          run.first = 0;
          run.prints = [];
          run.seats[1] = 'abbot';
          const s = PR.newSim(run, i * 99, led),
            put = s.plTake.bind(s);
          s.plTake = (q, c) => put(k, c);
          s.mercy = 0.4;
          m ? PR.enterMaster(s, run) : PR.enter(s, run, R);
          const f = fight(s, SKILL.ok, R, 260);
          m ? (b += f.t) : (a += f.t);
        }
      return [k, a / 5, b / 5];
    }),
    mid = (i) => out.map((o) => o[i]).sort((x, y) => x - y)[K.length >> 1],
    A = mid(1),
    B = mid(2),
    worth = out.map((o) => [o[0], (A / o[1] + B / o[2]) / 2]).sort((x, y) => x[1] - y[1]),
    none = (() => {
      // and with nothing: every catch is only a parry
      let t = 0;
      for (let i = 1; i <= 5; i++) {
        const R = rng(i * 13),
          run = PR.newRun(R, life(1));
        run.floor = 1;
        run.first = 0;
        run.prints = [];
        const s = PR.newSim(run, i * 99, life(1));
        s.plTake = () => {};
        s.mercy = 0.2;
        PR.enter(s, run, R);
        t += fight(s, SKILL.ok, R, 260).t / 5;
      }
      return t;
    })();
  ok('the least of them is worth most of the middle one, and the best is not twice it', worth[0][1] > 0.62 && worth[worth.length - 1][1] < 1.75, [worth.slice(0, 3), worth.slice(-3)].flat().map((w) => w[0] + ' ' + w[1].toFixed(2)).join(', ')); // prettier-ignore
  ok(
    'and any of them is a great deal better than nothing',
    out.every((o) => o[1] < none * 0.8),
    `${none.toFixed(0)}s with nothing, ${Math.max(...out.map((o) => o[1])).toFixed(0)}s at worst`,
  );
}

if (part('climbs')) {
  // ---- climbs, by all four kinds of hands
  const run = (skill, diff, n, o = {}) => {
      const L = Array.from({ length: n }, (_, i) => climb({ skill, diff, seed: 500 + i * 91, led: life(i % 4), ...o })),
        av = (f) => L.reduce((a, r) => a + f(r), 0) / n;
      return {
        done: av((r) => r.done),
        min: av((r) => r.t) / 60,
        deaths: av((r) => r.deaths),
        hurt: av((r) => r.ev.hurt || 0),
        stuck: av((r) => r.stuck),
        gave: av((r) => r.gave),
        L,
      };
    },
    say = (r) =>
      `${r.done.toFixed(2)} done, ${r.min.toFixed(1)} min fighting, ${r.deaths.toFixed(1)} falls, ${r.hurt.toFixed(0)} times hurt`;
  const W = {};
  for (const k of ['poor', 'new', 'ok', 'good']) W[k] = run(k, 'swim', k === 'poor' ? Math.min(N, 6) : N);
  ok(
    'open water: everybody gets there',
    Object.values(W).every((r) => r.done >= 0.99),
    Object.keys(W)
      .map((k) => `${k} ${say(W[k])}`)
      .join(' | '),
  );
  ok(
    'and it pays to be good at it',
    W.poor.hurt > W.new.hurt * 1.4 &&
      W.new.hurt > W.ok.hurt * 1.15 &&
      W.ok.hurt >= W.good.hurt * 0.9 &&
      W.poor.min > W.good.min * 1.3,
  );
  ok('about as long as it ought to be', W.new.min > 11 && W.new.min < 21 && W.good.min > 8 && W.good.min < 16, [
    W.new.min.toFixed(1),
    W.good.min.toFixed(1),
  ]);
  ok(
    'nobody is ever stuck',
    Object.values(W).every((r) => r.stuck < 0.34),
    Object.values(W).map((r) => r.stuck),
  );
  const tide = run('poor', 'tide', Math.min(N, 5)),
    deep = run('ok', 'abyss', Math.min(N, 6));
  ok('low tide is for people who are poor at it', tide.done >= 0.99 && tide.deaths < W.poor.deaths * 0.6, say(tide));
  ok('the trench can be done, and is worse', deep.done >= 0.99 && deep.deaths > W.ok.deaths, say(deep));
  const keep = run('ok', 'swim', N, { choose: 'keep' }),
    give = run('ok', 'swim', N, { choose: 'give' });
  ok('to keep it or to give it back is a real question', keep.min / give.min > 0.75 && keep.min / give.min < 1.3 && Math.abs(keep.deaths - give.deaths) < 2.5, `kept: ${say(keep)} | given back: ${say(give)}`); // prettier-ignore
  // what lasts helps, and is not the whole of it
  const all = Object.fromEntries(LASTS.map((l) => [l.id, 1])),
    rich = (last) => ({ ...life(3), pellrun: { ...life(3).pellrun, last, rack: 'y_drowned', caught: { y_drowned: 1 } } }),
    lot = (last) =>
      Array.from({ length: N + 4 }, (_, i) => climb({ skill: 'new', diff: 'swim', seed: 500 + i * 91, led: rich(last) })),
    R1 = lot({}),
    R2 = lot(all),
    falls = (L) => L.reduce((a, r) => a + r.deaths, 0) / L.length;
  ok('a full basket makes it easier', R2.every((r) => r.done) && falls(R2) <= falls(R1), { without: falls(R1), with: falls(R2) });
  // everybody who can sit at the end of a floor does, sooner or later
  const met = new Set([...Object.values(W), keep, give, tide, deep].flatMap((r) => r.L.flatMap((q) => q.rooms.map((z) => z[0]))));
  ok(
    'all seventeen turn up',
    Object.keys(MENDS).filter((k) => !met.has('m_' + k)).length <= (N > 8 ? 0 : 3),
    Object.keys(MENDS).filter((k) => !met.has('m_' + k)),
  );
}

if (part('tapes')) {
  // ---- every fight in a climb, written down and read back
  let n = 0,
    lost = [],
    long = 0,
    size = 0;
  for (let i = 0; i < 3; i++) {
    let run0 = null;
    climb({ skill: ['new', 'good', 'poor'][i], diff: Object.keys(DIFFS)[i], seed: 77 + i * 5, led: life(i),
      onStart(sim) {
        // it has already begun: begin it again, with somebody writing
      },
      onEnd() {},
      ...{ tape: 1 },
    }); // prettier-ignore
    void run0;
  }
  const play = (led, seed, skill, diff) => {
    const R = rng(seed),
      run = PR.newRun(R, led, diff);
    let sim = PR.newSim(run, seed * 7, led);
    const tape = () => (sim.tape = new Tape(() => run));
    tape();
    for (run.floor = 0; run.floor < 5; run.floor++) {
      const rooms = run.floor === 4 ? [] : [0, 1, 2];
      for (const r of [...rooms, 'm', ...(run.floor === 4 ? ['last'] : [])]) {
        run.room = r === 'm' || r === 'last' ? PR.rooms(run) : r;
        run.door = r === 1 ? 'pl_crowd' : 'pl_stairs';
        sim.p.hp = sim.p.max;
        sim.mercy = 0.3;
        if (r === 'm' || r === 'last') PR.enterMaster(sim, run, r === 'last');
        else PR.enter(sim, run, R);
        const f = fight(sim, SKILL[skill], R, 200),
          d = sim.tape.end(sim, f.won);
        if (!d) {
          lost.push('no tape ' + r);
          continue;
        }
        n++;
        const c = check(d);
        if (!c.ok) lost.push([run.floor, r, c.at, d.n, d.s.a[0]].join());
        const code = pack(d),
          back = unpack(code);
        size = Math.max(size, code.length);
        if (back.sorry || !check(back).ok) lost.push([run.floor, r, 'code', back.why || check(back).at].join());
        long += d.n / 60;
        if (!f.won) sim = PR.newSim(run, seed * 7 + n, led);
        else if (r !== 'm' && r !== 'last') PR.take(sim, (PR.draft(R, sim.p.pell, r === 1, 1)[0] || { id: 'felt' }).id);
        else if (r === 'm') R() < 0.5 ? PR.keep(sim, run, run.seats[run.floor]) : PR.giveBack(sim, run, run.seats[run.floor]);
        tape();
      }
    }
  };
  [
    ['new', 'swim'],
    ['good', 'abyss'],
    ['poor', 'tide'],
  ].forEach(([s, d], i) => play(life(i + 1), 40 + i, s, d));
  ok('every fight is the same fight when it is read back, and as a line of text', !lost.length && n > 40, `${n} fights, ${(long / 60).toFixed(0)} minutes, longest code ${size}${lost.length ? ' ' + lost.slice(0, 6).join(' | ') : ''}`); // prettier-ignore
  // going back in the middle of one
  const led = life(2),
    R = rng(4),
    run = PR.newRun(R, led),
    sim = PR.newSim(run, 9, led);
  sim.tape = new Tape(() => run);
  PR.enterMaster(sim, run);
  fight(sim, SKILL.good, R, 60);
  const d = sim.tape.end(sim, 1),
    q = new Reel(d);
  q.seek(Math.floor(d.n * 0.7));
  const at = sum(q.sim);
  q.seek(5).seek(Math.floor(d.n * 0.7));
  ok('backwards and forwards', sum(q.sim) === at);
  const c = unpack(
    pack({ ...d, s: { ...d.s, p: { ...d.s.p, pell: { has: { nothing: 1, felt: 1 }, kept: ['nobody', 'reed'], rack: 'x' } } } }),
  );
  ok(
    'and nobody can put anything in one that is not a thing',
    c.s.p.pell.kept.join() === 'reed' && Object.keys(c.s.p.pell.has).join() === 'felt' && c.s.p.pell.rack === null,
    c.s && c.s.p.pell,
  );
}

if (part('badly')) {
  // ---- people who will not play. Nothing that anybody presses, or does not, breaks it
  const odd = {
    nothing: () => ({}),
    mash: (R) => ({
      mx: R() * 2 - 1,
      mz: R() * 2 - 1,
      atk: R() < 0.3,
      atkH: R() < 0.5,
      tech: R() < 0.2,
      dash: R() < 0.2,
      guardP: R() < 0.2,
      guard: R() < 0.5,
    }),
    shut: () => ({ guard: true }),
    openAll: (R, k) => ({ guardP: k % 9 === 0, guard: true }),
    hold: () => ({ atkH: true, atk: true }),
    hop: (R, k) => ({ dash: k % 5 === 0, dashTo: R() * 6 }),
    click: () => ({ tech: true }),
    away: () => ({ mx: -1, mz: 1 }),
    junk: () => ({ mx: NaN, mz: undefined, aim: 'x', atk: 1 }),
  };
  const broke = [];
  let ends = 0;
  for (const [k, f] of Object.entries(odd))
    for (const who of [
      'room',
      'crowd',
      'reed',
      'horse',
      'pen',
      'house',
      'thread',
      'onion',
      'clay',
      'grower',
      'joiner',
      'slimy',
    ]) {
      const R = rng(3),
        led = life(1),
        run = PR.newRun(R, led),
        i = PR.SEATS.findIndex((s) => s.includes(who));
      run.floor = i < 0 ? (who === 'slimy' ? 4 : 2) : i;
      run.room = 1;
      if (i >= 0) run.seats[i] = who;
      const s = PR.newSim(run, 5, led);
      FINDS.forEach((z, j) => j % 3 === Object.keys(odd).indexOf(k) % 3 && PR.take(s, z.id));
      try {
        run.door = who === 'crowd' ? 'pl_crowd' : 'pl_stairs';
        who === 'room' || who === 'crowd' ? PR.enter(s, run, R) : PR.enterMaster(s, run, who === 'slimy');
        for (let n = 0; n < 60 * 50 && s.state === 'fight'; n++) {
          const j = f(R, n);
          s.step(k === 'junk' ? { ...still, atk: !!j.atk } : { ...still, ...j });
          s.ev = [];
          if (!Number.isFinite(s.p.x + s.p.z + s.p.hp) || s.enemies.some((e) => !Number.isFinite(e.x + e.z + e.hp)))
            throw new Error('not a number');
        }
        if (s.state === 'dead') ends++;
      } catch (e) {
        broke.push(`${k} ${who} ${String(e.stack).split('\n').slice(0, 2).join(' ')}`);
      }
    }
  ok(
    'doing it all wrong, nine ways, against twelve kinds of people',
    !broke.length && ends > 40,
    broke.length ? broke.slice(0, 3) : `${ends} of ${Object.keys(odd).length * 12} fell over`,
  );
  // saves
  const junk = [
    undefined,
    null,
    3,
    'x',
    [],
    {},
    { n: NaN, buttons: -4, last: [], caught: 'x', met: { reed: 1 }, run: { v: 1, pellrun: 1 } },
    { run: { v: 1, pellrun: 1, seats: ['reed', 'cook', 'thread', 'moth', 'first'], floor: 'x', room: -3, p: {} } },
  ];
  const L = junk.map((j) => PR.mendLed(j));
  ok(
    'any save at all can be mended',
    L.every((l) => l.v === 1 && l.buttons >= 0 && Number.isFinite(l.n)) && L[7].run && L[7].run.p.hp >= 1 && !L[6].run,
    L[7].run && [L[7].run.floor, L[7].run.room],
  );
  ok(
    'and mending twice is mending once',
    L.every((l) => JSON.stringify(PR.mendLed(JSON.parse(JSON.stringify(l)))) === JSON.stringify(l)),
  );
  ok(
    'pockets too',
    JSON.stringify(mendPell({ has: { felt: 1, x: 1 }, kept: ['reed', 'reed', 'q'], fold: null, rack: 7, lend: 'cook' })) ===
      JSON.stringify({ ...blankPell(), has: { felt: 1 }, kept: ['reed'], lend: 'cook' }),
  );
  // the wet one is whoever has been playing
  const h1 = habits({ deeds: { parry: 900, cut: 100 }, blade: 'needle', m: { reed: { ate: 1 } } }),
    h2 = habits({ deeds: { slip: 900, cut: 100, tech: 20 }, blade: 'after' }),
    h3 = habits(undefined);
  ok('it has your sword and your habits', h1.blade === 'needle' && h1.parry > 0.8 && h1.ate.includes('reed') && h2.dash > 0.8 && h2.blade === 'after' && h3.blade === 'drowned' && slimeDef(h1).strings[0].steps[0].shape.t === 'line' && slimeDef(h2).strings.length > 3, { h1, h2 }); // prettier-ignore
  const E = Object.keys(BLADES).map((k) => slimeDef({ blade: k, arts: Object.keys(MENDS).slice(0, 3) }, true));
  ok(
    'and every sword that there is makes somebody to fight',
    E.every(
      (d) =>
        d.strings.length >= 7 &&
        d.strings.every((s) => s.steps.every((q) => q.pre > 0 && q.rec > 0 && (q.shape || q.proj || q.ring || q.zones))),
    ),
  );
  ok(
    'whatever hits you, it is somebody’s',
    kindOf(null, 'ring') === 'bell' &&
      kindOf(null, 'cut') === 'light' &&
      kindOf({ k: 'zzz', d: {}, atk: null }, 'cut') === 'light' &&
      KINDS.length === 10,
  );
}
void DT;
void hands;
process.exit(bad ? 1 : 0);
