// Is it fair at both ends? Two hours of somebody's life by the rules alone, one hunt after another: what is remembered about them goes with
// them, they go home when they have had enough of one room, and the stair gets longer as it does in the page. The page itself is
// test/whole.mjs, which takes a hundred times as long. usage:
//   node test/hard.mjs                          the check, for test/all.mjs
//   node test/hard.mjs table [lives] [skills]   falls, where, and when each skill got to the top       (DIFF=abyss, ROOT=another copy of the game)
import { pathToFileURL } from 'url';
const A = process.argv.slice(2),
  main = /hard\.mjs$/.test(process.argv[1] || ''),
  at = process.env.ROOT ? pathToFileURL(process.env.ROOT + '/test/').href : new URL('./', import.meta.url).href;
process.argv[1] = 'x'; // so that bot.mjs does not think it was asked for
const { run } = await import(at + 'bot.mjs');
// fed: how often in one room before they go home, as in whole.mjs. About half of a life is fighting, and the rest is reading and walking about
export const FED = { first: 3, poor: 4, new: 5, ok: 7, good: 12 },
  FIGHT = 55 * 60;
export function life(skill, seed, { diff = 'swim', fight = FIGHT, hunts: most = 40, hard } = {}) {
  const L = {
      t: 0,
      hunts: 0,
      falls: 0,
      first: 0,
      low: 0,
      late: 0,
      at: {},
      wall: {},
      home: 0,
      end: 0,
      ends: 0,
      per: [],
      W: [],
      C: [],
    },
    o = { carry: 0, by: {}, hardW: hard === null ? null : 0, mem: undefined, riv: {}, seen: {} };
  while (L.t < fight && L.hunts < most) {
    const n = L.hunts,
      wide =
        n < 2 ? false : (id) => n >= ({ wpiece: 2, wlands: 3, wfolk: 3, wlong: 4, wrivals: 4, wgrow: 5, werrands: 5 }[id] ?? 6),
      r = run(skill, diff, seed * 1000 + n, {
        ...o,
        hunts: n,
        wide,
        fed: FED[skill],
        after: L.ends ? 1 : 0,
        ...(n ? {} : { firstW: 1, seats: ['reed'] }),
      });
    let tries = 0;
    const here = {};
    for (const l of r.log) {
      L.t += l.t;
      if (l.win) continue;
      tries++;
      const k = l.f + 1 + '.' + l.rm;
      L.at[k] = (L.at[k] || 0) + 1;
      here[k] = (here[k] || 0) + 1;
      if (!n && !l.f) L.first++;
      if (l.f > 1 || r.st.seats.includes(l.rm)) L.late++;
    }
    for (const k in here) L.wall[here[k]] = (L.wall[here[k]] || 0) + 1;
    L.falls += tries;
    L.per.push(tries);
    if (r.done) (L.ends++, L.end || (L.end = L.t));
    else L.home++;
    o.carry = r.st.carry || 0;
    if (o.hardW !== null) o.hardW = r.st.hardW || 0;
    o.mem = r.mem || o.mem;
    L.W.push(+(o.hardW || 0).toFixed(2));
    L.C.push(o.carry);
    L.hunts++;
  }
  return L;
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
export function lives(skill, n, o = {}) {
  const Q = Array.from({ length: n }, (_, i) => life(skill, i + 1 + (o.from || 0), o)),
    add = (k) => Q.reduce((a, q) => (Object.entries(q[k]).forEach(([p, v]) => (a[p] = (a[p] || 0) + v)), a), {}),
    e = Q.filter((q) => q.end).map((q) => q.end / 60);
  return { Q, falls: mean(Q.map((q) => q.falls)), hunts: mean(Q.map((q) => q.hunts)), perhunt: Q.reduce((a, q) => a + q.falls, 0) / Q.reduce((a, q) => a + q.hunts, 0), none: Q.filter((q) => !q.falls).length, first: mean(Q.map((q) => q.first)), home: mean(Q.map((q) => q.home)), end: e.length ? e.sort((a, b) => a - b)[e.length >> 1] : 0, ended: e.length, at: add('at'), wall: add('wall') }; // prettier-ignore
}
const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ${v}`).join(', '); // prettier-ignore
if (main && A[0] === 'table') {
  const n = +A[1] || 8;
  for (const s of (A[2] || 'first,poor,new,ok,good').split(',')) {
    const R = lives(s, n, { diff: process.env.DIFF || 'swim', from: +process.env.FROM || 0 });
    console.log(`${s.padEnd(5)} ${n} lives: falls ${R.falls.toFixed(1)} (${Math.min(...R.Q.map((q) => q.falls))} to ${Math.max(...R.Q.map((q) => q.falls))}), ${R.perhunt.toFixed(2)} a hunt, ${R.hunts.toFixed(1)} hunts, never fell ${R.none}, first floor of all ${R.first.toFixed(1)}, went home ${R.home.toFixed(1)}; first ending after ${R.end.toFixed(0)} min of fighting (${R.ended} of ${n}); falls in one room once/2/3/4+ ${[1, 2, 3].map((k) => R.wall[k] || 0).join('/')}/${Object.entries(R.wall).reduce((a, [k, v]) => a + (k > 3 ? v : 0), 0)}\n      ${top(R.at, 12)}`); // prettier-ignore
    if (process.env.MORE)
      for (const q of R.Q.slice(0, 4))
        console.log('      falls', q.per.join(' '), '| name', q.W.join(' '), '| help', q.C.join(' '));
  }
}
// ------------------------------------------------------------ the check
if (main && !A.length) {
  const { ok, part, done } = await import('./lib.mjs'),
    { bot, SKILL } = await import('./bot.mjs'),
    { Sim } = await import('../src/sim.js'),
    { SEATS, ENEMIES } = await import('../src/data.js'),
    H = await import('../src/hardhand.js'),
    F = await import('../src/firsthand.js'),
    { ease } = await import('../src/run.js'),
    { sum, mendStart, open, advance, Tape, check } = await import('../src/replay.js'),
    { mendLedger } = await import('../src/save.js');
  const rng = (s) => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  // one fight, watched all the way. h: how much of a name. Gives back what was seen, and one number for the whole of it
  const fight = (start, h, skill, seed, o = {}) => {
    const S = new Sim({ seed, diff: o.diff || 'swim' }),
      n = { glint: 0, late: 0, seen: 0, long: 0, phase: 1, near: 9, by: {}, pre: 9 };
    if (h !== undefined) S.hardH = h;
    S.firstH = o.help || 0;
    Object.assign(S.p, { max: 400, hp: 400, ...o.p });
    start(S);
    const b = bot(S, SKILL[skill], rng(seed * 77 + 5));
    for (let i = 0; i < 60 * 90 && S.state === 'fight'; i++) {
      for (const v of S.ev) {
        if (v.k === 'glint') ((v.e.gAt = S.gt), n.glint++);
        if (v.k === 'strike' && Math.abs(S.gt - v.e.gAt - S.glint) > 0.035) n.late++;
        if (v.k === 'phase') n.phase = Math.max(n.phase, v.e.phase);
        if (v.k === 'hardseen') ((n.seen++), (n.by[v.how] = 1));
        if (v.k === 'wind' && v.e.atk) ((n.long = Math.max(n.long, v.e.atk.str.steps.length)), v.e.atk.s.hard && (n.pre = Math.min(n.pre, v.e.atk.s.pre)));
      }
      S.ev.length = 0;
      S.step(b());
    }
    return { ...n, sum: sum(S), t: S.t, S };
  }; // prettier-ignore
  if (part('rules')) {
    const M = SEATS.flat(),
      boss =
        (k, f = 2) =>
        (S) =>
          S.startMaster(k, f),
      crowd = (S) =>
        S.startWaves(
          [
            ['skit', 'spear', 'skit'],
            ['shell', 'skit', 'clam'],
          ],
          2,
        );
    ok(
      'without a name nothing at all is different',
      [...M.map((k) => boss(k)), crowd].every((s, i) => fight(s, undefined, 'ok', i + 3).sum === fight(s, 0, 'ok', i + 3).sum),
    );
    const Q = [0.3, 0.6, 1].flatMap((h) => [
        ...M.map((k) => fight(boss(k), h, 'ok', M.indexOf(k) + 11)),
        fight(crowd, h, 'ok', 5),
      ]),
      late = Q.reduce((a, q) => a + q.late, 0);
    ok('every blow still glints, and lands when the glint is over', !late, `${Q.reduce((a, q) => a + q.glint, 0)} of them`);
    ok('it has something to say to whoever only parries, and it is slow to come', Q.some((q) => q.by.parry) && Q.every((q) => q.pre >= 0.36), Q.reduce((a, q) => a + q.seen, 0)); // prettier-ignore
    ok('nobody goes on for ever: never more than seven blows in one string', Q.every((q) => q.long <= 7), Math.max(...Q.map((q) => q.long))); // prettier-ignore
    ok('a third lesson for whoever has a name, and not for anybody else', fight(boss('reed'), 1, 'good', 4).phase === 3 && fight(boss('reed'), 0.3, 'good', 4).phase === 2); // prettier-ignore
    // where it has no business
    const S = new Sim({});
    ease(S, 0, 1, 0);
    const none = S.hardH;
    const off = [H.press(1, 'tide'), H.press(1, 'swim', 2), H.press(0.6, 'swim', 0, 0.5), none];
    ok('none on gentle water, none after two falls, none for whoever is being helped, none unless it is asked for', off.every((v) => v === 0), off); // prettier-ignore
    ok('the trench does not wait to be told', H.press(0, 'abyss') > 0 && H.press(0, 'swim') === 0 && H.press(1, 'swim', 1) < H.press(1, 'swim')); // prettier-ignore
    let w = 0;
    for (let i = 0; i < 30; i++) w = H.word(w, 0, 0.1, 1, 0);
    ok('nobody has much of a name on their first hunt', w <= 0.45 && H.word(w, 2, 1, 1, 0) < w - 0.2, w);
    const odd = [undefined, null, 'x', NaN, {}, -4, 99, Infinity].map((v) => mendLedger({ hardW: v }).hardW ?? 0);
    ok('any save, old or damaged, has a name between none and all', odd.every((v) => v >= 0 && v <= H.TOP) && [undefined, NaN, 'x'].every((v) => H.word(v, 0, 0.2, 1, 3) > 0), odd); // prettier-ignore
    // on the tape
    const sim = new Sim({ seed: 8, diff: 'swim' }),
      T = new Tape();
    sim.hardH = 0.8;
    sim.tape = T;
    sim.startMaster('cook', 1);
    const b = bot(sim, SKILL.ok, rng(9)),
      hunt = { sim, hunt: { on() {}, tick() {} } };
    while (sim.state === 'fight' && T.n < 4000) advance(hunt, b());
    const d = T.end(sim, sim.state !== 'dead');
    ok('it is on the tape, and reads back the same', d.s.hardH === 0.8 && check(d).ok && open(mendStart({ ...d.s, hardH: 7 })).sim.hardH === H.TOP); // prettier-ignore
    // help comes sooner to somebody who was already in trouble, and to nobody else
    ok('a first fall is believed at once, if the rooms before it said so', F.help(0.1, 1) > F.help(0, 1) + 0.3 && F.help(0, 1) < 0.2 && F.learn(0, 0, 0.3, 0, 0.7) > 0 && F.learn(0, 0, 0.9, 0, 0.1) === 0); // prettier-ignore
    // the one who stands still in the lesson has a string with nothing in it, and somebody can dash straight through them
    const Q0 = new Sim({ seed: 3 }),
      dummy = Q0.spawn('skit', 0, 3);
    Object.assign(dummy, { spawnT: 0, d: { ...ENEMIES.skit, speed: 0, strings: [{ range: 0, steps: [] }] } });
    Q0.state = 'fight';
    let broke = '';
    try {
      for (let i = 0; i < 30; i++) {
        Object.assign(Q0.p, { x: dummy.x, z: dummy.z, st: 'dash', t: 0 });
        dummy.cool = 0;
        Q0.step({ mx: 0, mz: 0, aim: null });
      }
    } catch (e) {
      broke = e.message;
    }
    ok('whoever only stands there can be gone straight through', !broke, broke);
  }
  // The two halves of the promise. Few lives, so the lines are drawn well away from where they usually fall: the table is for looking closer
  if (part('able')) {
    // somebody average, who used never to fall in two hours, or once
    const L = lives('ok', 3),
      G = lives('good', 2);
    ok('somebody average falls now and then, and not all the time', L.falls >= 1.5 && L.falls <= 14, `${L.falls.toFixed(1)} in two hours, most at ${top(L.at, 3)}`); // prettier-ignore
    ok('but not on the first floor of their first hunt, and nobody is stopped by it', L.first <= 0.7 && !L.home && L.ended === 3, [L.first, L.home, L.ended]); // prettier-ignore
    ok('and being better still helps', G.perhunt < L.perhunt * 1.25 + 0.1 && G.ended === 2, `${G.perhunt.toFixed(2)} a hunt, against ${L.perhunt.toFixed(2)}`); // prettier-ignore
  }
  if (part('learning')) {
    const L = [lives('first', 3), lives('poor', 2)],
      over = L.reduce((a, l) => a + Object.entries(l.wall).reduce((b, [n, v]) => b + (n > 2 ? v : 0), 0), 0),
      all = L.reduce((a, l) => a + Object.values(l.wall).reduce((b, v) => b + v, 0), 0);
    ok('a beginner is hardly ever stopped in one place more than twice', over <= Math.max(3, all * 0.12), `${over} of ${all} places where they fell`); // prettier-ignore
    ok('and gets to the top', L[0].ended >= 2 && L[1].ended === 2, L.map((l) => `${l.falls.toFixed(0)} falls in two hours, first ending after ${l.end.toFixed(0)} minutes of fighting`).join('; ')); // prettier-ignore
    ok(
      'without giving up more than now and then',
      L[0].home <= 2.5 && L[1].home <= 1,
      L.map((l) => l.home),
    );
    ok('and it knows that they are not to be pressed', L[0].Q.every((q) => q.C.some((c) => c > 0.15))); // prettier-ignore
  }
  await done();
}
