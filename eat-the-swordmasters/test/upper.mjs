// Above the chair, without a page: the ground, the people, the saves, the end, and bots going all the way up from the bottom.
// node test/upper.mjs [runs]          the checks          node test/upper.mjs 16 table     win rates and minutes, floor by floor
import { Sim } from '../src/sim.js';
import * as U from '../src/upper.js';
import * as Up from '../src/uppersim.js';
import * as T from '../src/uppertalk.js';
import { UPPER, UPFOLK, UPSEATS, UPTECHS, UPLESSONS, UPDUETS } from '../src/upperdata.js';
import { MASTERS, TECHS, LESSONS, ENEMIES } from '../src/data.js';
import { FORKS, DUETS } from '../src/forge.js';
import { off } from '../src/roadsim.js';
import { mendRun, mendLedger } from '../src/save.js';
import { check, pack, unpack } from '../src/replay.js';
import { has, next, mend } from '../src/unfold.js';
import { table } from './bot.mjs';
import { UPWANTS } from '../src/upperwants.js';
import { climb, short, CNT } from './upperbot.mjs';
const N = +process.argv[2] || 8,
  LEVELS = [['new', 'tide'], ['new', 'swim'], ['ok', 'swim'], ['good', 'swim'], ['ok', 'abyss'], ['good', 'abyss']], // prettier-ignore
  avg = (L, f) => L.reduce((a, x) => a + f(x), 0) / Math.max(1, L.length),
  mins = (rs) => avg(rs, (r) => r.log.reduce((a, l) => a + l.t, 0)) / 60;
if (process.argv[3] === 'table') {
  const only = process.argv[4];
  for (const [sk, df] of LEVELS) {
    if (only && only !== `${sk}@${df}`) continue;
    const rs = Array.from({ length: N }, (_, i) => climb(sk, df, i + 1));
    table(rs, `${sk} @ ${df}`);
    console.log('  minutes a floor', [5, 6, 7].map((f) => (avg(rs, (r) => r.log.filter((l) => l.f === f).reduce((a, l) => a + l.t, 0)) / 60).toFixed(1)).join(', ')); // prettier-ignore
  }
  process.exit(0);
}
let bad = 0;
const ok = (n, v, m = '') => (v || bad++, console.log(v ? 'pass' : 'FAIL', n, typeof m === 'string' ? m : JSON.stringify(m)));
const rng = (s) => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const at = (f, seats = ['clay', 'grower', 'joiner'], o = {}) => {
  const r = rng(o.seed || 5),
    sim = new Sim({ seed: o.seed || 9, diff: 'swim' }),
    run = { eaten: o.ate || [], spared: o.spared || [], deeds: {}, floor: 4, room: 0, door: 'hunt' };
  U.begin(r, run, { m: {} });
  Object.assign(run.upper, { f, seats });
  return { sim, run, r };
};
const step = (s, n, i = {}) => { for (let k = 0; k < n; k++) ((s.ev.length = 0), s.step({ mx: 0, mz: 0, ...i })); }; // prettier-ignore

// ---- who is up here
{
  const M = Object.keys(UPPER),
    miss = M.filter((k) => !MASTERS[k] || !UPTECHS[k] || !TECHS[k] || !UPLESSONS[k] || !LESSONS[k] || (FORKS[k] || []).length !== 2 || UPPER[k].strings.length < 5 || !T.PHASE[k]); // prettier-ignore
  ok('five masters, each with an art, two forks of it, a lesson and phases', M.length === 5 && !miss.length, miss.join());
  ok('and at least eight small people who know them', Object.keys(UPFOLK).filter((k) => ENEMIES[k]).length >= 8);
  ok(
    'their arts go with the ones from downstairs',
    UPDUETS.every((d) => DUETS.some((q) => q.id === d.id)),
  );
}
// ---- the ground
{
  const { sim, run, r } = at(0);
  U.enterRoom(sim, run, r);
  sim.enemies.length = 0;
  Object.assign(sim.p, { x: 6, z: 0, inv: 999, hp: 999, max: 999 });
  const a = Math.atan2(sim.p.x, sim.p.z);
  step(sim, 60);
  const b = Math.atan2(sim.p.x, sim.p.z);
  ok('the wheel takes you round with it', Math.abs(b - a) > 0.12 && Math.abs(b - a) < 0.5, (b - a).toFixed(2));
}
{
  // something tall is in the way of anything straight, and does not care whose side it falls on
  const { sim, run, r } = at(1);
  U.enterRoom(sim, run, r);
  step(sim, 1);
  sim.up.stems.length = 0;
  Up.plant(sim, 0, 0, { t: 3 });
  const [l, q] = Up.clearTo(sim, 0, 4, Math.PI, 9),
    [l2] = Up.clearTo(sim, 3, 4, Math.PI, 9);
  ok('a stem stops a straight thing, and only if it is in the way', q && l < 4.3 && l2 === 9, [l, l2]);
  sim.enemies.length = 0;
  const e = sim.spawn('hinge', 0, -3);
  e.spawnT = 0;
  const hp = e.hp;
  Up.fell(sim, sim.up.stems[0], Math.PI);
  step(sim, 30);
  ok('cut down, it lands on whoever is there', e.hp < hp - 20, [hp, e.hp]);
}
{
  // no plank ever goes without two whole seconds of saying so, and there is always enough floor
  const { sim, run, r } = at(2);
  U.enterRoom(sim, run, r);
  let least = 99,
    warn = null,
    soon = 99,
    went = 0;
  for (let i = 0; i < 60 * 90; i++) {
    Object.assign(sim.p, { inv: 9, hp: 100, x: (sim.A.lo + sim.A.hi) / 2, z: 0, st: 'free' });
    sim.enemies.forEach((e) => (e.hp = e.max));
    sim.ev.length = 0;
    sim.step({ mx: 0, mz: 0 });
    for (const v of sim.ev) {
      if (v.k === 'upnail') warn = sim.gt;
      if (v.k === 'upgone') (went++, (soon = Math.min(soon, sim.gt - warn)));
    }
    least = Math.min(least, sim.A.hi - sim.A.lo);
  }
  ok('no board goes without saying so well before', went > 4 && soon > 1.4 && least >= 12, { went, soon, least });
  Object.assign(sim.p, { hp: 1e4, max: 1e4 });
  step(sim, 240, { mx: 1 });
  ok('nobody can stand where there is not any', off(sim.A, sim.p.x, sim.p.z) <= 0.01);
}
{
  // a drawing cannot be hurt until it is there, and cutting at it as fast as anything can be cut must never keep it from being there
  const { sim, run, r } = at(2);
  U.enterRoom(sim, run, r);
  sim.enemies.length = 0;
  const e = sim.spawn('draft', 0, -2);
  e.spawnT = 0;
  let n = 0,
    early = 0;
  for (; n < 60 * 12 && sim.alive(e); n++) {
    const hp = e.hp,
      solid = !['idle', 'pre', 'roar'].includes(e.st);
    Object.assign(sim.p, { hp: 1e4, max: 1e4 });
    if (n % 8 === 0) sim.hurt(e, 4000, 0, 0, 'tech');
    if (e.hp < hp && !solid) early = 1;
    step(sim, 1);
  }
  ok('a drawing always gets round to being somebody, and then it can be cut', !sim.alive(e) && !early, n + ' steps');
}
// ---- his own art does the last one again
{
  const { sim, run, r } = at(0);
  U.enterRoom(sim, run, r);
  Object.assign(sim.p, { techs: ['cut', 'onion', 'joiner'], tech: 'onion', meter: 3, hp: 1e4, max: 1e4 });
  step(sim, 40);
  step(sim, 1, { tech: 1 });
  step(sim, 60);
  sim.p.tech = 'joiner';
  sim.up.coats = 0;
  let once = 0;
  for (let i = 0; i < 60; i++) (step(sim, 1, { tech: i === 5 }), (once += sim.ev.some((v) => v.k === 'uponce')));
  Object.assign(sim.p, { techs: ['cut', 'clay'], tech: 'clay', meter: 3 });
  step(sim, 40);
  for (let i = 0; i < 150; i++) (step(sim, 1, { tech: i === 5 }), sim.ev.forEach((v) => (CNT[v.k] = (CNT[v.k] || 0) + 1)));
  ok('One More does whatever you did last, once more', once === 1 && sim.up.coats > 0, [once, sim.up.coats]);
}
// ---- how it opens
{
  const led = (won) => ({ deeds: { won } }),
    P = mend(null, { taught: 1, hunts: 9 }),
    c = (won) => ({ ended: true, led: led(won) });
  Object.assign(P, { all: 2 });
  ok('it is held back even from an old save', !has(P, 'upper'));
  const a = next(structuredClone(P), 'home', c(1)),
    b = next(structuredClone(P), 'home', c(2));
  ok('one ending is not enough. Two are', a !== 'upper' && b === 'upper', [a, b]);
}
// ---- saves
{
  const { run } = at(1, ['clock', 'onion', 'joiner']);
  Object.assign(run, { v: 2, p: { hp: 50, max: 140, mut: { eye: 1 }, techs: ['cut', 'clay'], tech: 'clay', blade: 'drowned', lesson: { clock: 1 } }, room: 2, seats: ['reed', 'abbot', 'thread', 'lamp', 'first'] }); // prettier-ignore
  const m = mendRun(JSON.parse(JSON.stringify(run)));
  ok('a climb saved is the same climb', m && m.upper.f === 1 && m.upper.seats.join() === 'clock,onion,joiner' && m.room === 2 && m.p.tech === 'clay', m && m.upper); // prettier-ignore
  const junk = [{ f: 9, seats: 'x' }, { f: -1, seats: ['nobody'], end: 'more' }, { f: 2, won: 1, end: 'bottom', seats: [] }, 7, []].map((u) => mendRun({ ...JSON.parse(JSON.stringify(run)), upper: u })); // prettier-ignore
  ok('a broken one is mended or let go', junk[0].upper.f === 2 && !junk[1].upper.end && junk[2].upper.end === 'bottom' && !junk[3].upper && !junk[4].upper, junk.map((j) => !!j.upper)); // prettier-ignore
  const L = mendLedger({ m: {}, upper: { ends: { more: 2, x: 1 }, up: 'no' } });
  ok('and so is what is written down', L.upper.ends.more === 2 && !L.upper.ends.x && L.upper.up === 0);
  ok('somebody who has never been up here has nothing changed', !('upper' in mendLedger({ m: {} })) || U.mendUpLed(mendLedger({ m: {} }).upper).up === 0); // prettier-ignore
}
// ---- the end
{
  const all = ['reed', 'toad', 'abbot', 'cook', 'thread', 'puppet', 'lamp', 'moth', 'first', 'clay', 'clock', 'grower', 'onion'],
    r = rng(3),
    said = {};
  let off = '',
    few = 99,
    lots = 0;
  for (let i = 0; i < 400 && !off; i++) {
    const m = {},
      run = { eaten: [], spared: [], deaths: 2, time: 900 };
    all.forEach((k) => { const q = r(); if (q < 0.33) m[k] = { ate: 1, spared: 0 }; else if (q < 0.66) m[k] = { ate: 0, spared: 1 }; }); // prettier-ignore
    all.slice(-4).forEach((k) => r() < 0.5 && (r() < 0.5 ? run.eaten : run.spared).push(k));
    const home = all.filter((k) => m[k] && m[k].spared).concat(r() < 0.3 ? ['horse'] : []),
      K = U.reckon(run, { m, tide: { below: r() < 0.5 ? 1 : 0 }, pell: { n: (r() * 7) | 0 }, road: { done: r() < 0.5 ? 1 : 0 } }, home, { kid: r() < 0.3 ? { name: 'Tuesday', how: r() < 0.5 ? 'here' : 'done' } : null }); // prettier-ignore
    for (const id of U.ENDS) {
      const B = T.finale(id, K),
        text = B.map((b) => b.t).join(' ');
      few = Math.min(few, B.length);
      lots = Math.max(lots, B.length);
      said[id] = text;
      if (/undefined|null|NaN|\{|—/.test(text)) off = id + ' ' + text.match(/.{20}(undefined|null|NaN|\{|—).{9}/);
      const met = B.flatMap((b) => [...(b.who || []), ...(b.gone || [])]);
      for (const k of [...K.home, ...K.gone]) if (!met.includes(k)) off = `${id} forgets ${k}`;
      if (K.home.some((k) => K.gone.includes(k))) off = 'somebody is in two places';
    }
  }
  ok('the end leaves nobody out, whoever you ate or let go', !off, off);
  ok('and is long enough to be one', few >= 13 && lots <= 40, [few, lots]);
  ok('there are three, and they are not each other', new Set(U.ENDS.map((k) => said[k].slice(0, 90))).size === 3);
  ok(
    'one of them has to be found out first',
    !U.choices({}, { tide: {} }).bottom && U.choices({}, { tide: { below: 1 } }).bottom,
  );
}
// ---- everybody climbs it
{
  const A = {},
    foe = {},
    best = {},
    who = {},
    W = {};
  let spike = '';
  for (const [sk, df] of LEVELS) {
    const rs = Array.from({ length: N }, (_, i) => climb(sk, df, i + 1, { seats: [i % 2 ? 'clay' : 'clock', (i + LEVELS.findIndex((q) => q[0] === sk && q[1] === df)) % 3 ? 'onion' : 'grower', 'joiner'] })).filter((r) => r.h.done); // prettier-ignore
    A[sk + df] = avg(rs, (r) => r.tries);
    A['t' + sk + df] = mins(rs);
    A['h' + sk + df] = avg(rs, (r) => r.h.log.reduce((a, l) => a + l.t, 0)) / 60;
    const w = {};
    rs.forEach((r) => {
      Object.assign(foe, r.seen.foe);
      Object.assign(who, r.seen.who);
      UPWANTS.forEach((q) => (best[q.id] = Math.max(best[q.id] || 0, r.run.deeds[q.key] || 0)));
      r.log.forEach((l) => ((w[l.rm] = w[l.rm] || [0, 0]), w[l.rm][0]++, (w[l.rm][1] += l.win), (W[sk + l.f] = W[sk + l.f] || [0, 0]), W[sk + l.f][0]++, (W[sk + l.f][1] += l.win))); // prettier-ignore
    });
    for (const k in w)
      if (w[k][0] > 5 && w[k][1] / w[k][0] < (sk === 'good' ? 0.6 : 0.3)) spike = `${k} ${w[k]} for ${sk} @ ${df}`;
    ok(`${sk} @ ${df} gets to the top ${rs.filter((r) => r.done).length}/${rs.length}, falls ${A[sk + df].toFixed(1)} times, ${mins(rs).toFixed(1)} minutes of fighting`, rs.length > N * 0.6 && rs.every((r) => r.done), CNT.stuckAt || ''); // prettier-ignore
  }
  ok(
    'skill pays',
    A.newswim > A.okswim && A.okswim >= A.goodswim - 0.3 && A.newtide < A.newswim && A.goodabyss <= A.okabyss + 0.3,
    A,
  );
  ok('nobody is a wall', !spike, spike);
  const fl = [5, 6, 7].map((f) => W['new' + f][1] / W['new' + f][0]);
  ok('no floor is much harder than the one below it', fl[1] > fl[0] - 0.15 && fl[2] > fl[1] - 0.15, fl.map((v) => v.toFixed(2)).join(' ')); // prettier-ignore
  ok('as much again as a good part of the stair below it', A.tokswim > A.hokswim * 0.5, [
    A.tokswim.toFixed(1),
    A.hokswim.toFixed(1),
  ]);
  // his own art, for whoever has eaten him before
  for (let i = 0; i < 3; i++) short('ok', 'swim', 60 + i, { arts: ['clay', 'joiner'] });
  const miss = [...Object.keys(UPFOLK), ...UPSEATS.flat()].filter((k) => !foe[k] && !who[k]);
  ok('everybody who lives up here is met', !miss.length, miss.join());
  const ev = ['upturn', 'upsprout', 'upchop', 'upfell', 'upthud', 'upnail', 'upgone', 'uppot', 'upcrack', 'updaub', 'upsoak', 'updry', 'uptear', 'updoor', 'uptick', 'upspun', 'uphold', 'upgo', 'upcoat', 'mine', 'upagain']; // prettier-ignore
  ok(
    'and everything they do happens',
    ev.every((k) => CNT[k]),
    ev.filter((k) => !CNT[k]).join(),
  );
  ok(
    'what they ask for can be done, by somebody who was not even trying',
    UPWANTS.every((q) => best[q.id] >= q.n),
    best,
  );
  const s = Array.from({ length: N }, (_, i) => short('ok', 'swim', i + 1));
  ok('somebody can come in by the back stairs and get to the top', s.every((r) => r.done) && avg(s, (r) => r.tries) < 6, avg(s, (r) => r.tries).toFixed(1)); // prettier-ignore
  ok('every blow landed exactly when it said it would', !CNT.LATE, CNT.LATE || '');
}
// ---- every fight up there, written down, sent as a code and played back
{
  let n = 0;
  const off = [];
  for (const [i, sk] of ['new', 'ok', 'good', 'ok', 'new'].entries())
    climb(sk, i % 2 ? 'abyss' : 'swim', 40 + i, {
      tide: [0, 3, 8, 0, 11][i],
      seats: [i % 2 ? 'clay' : 'clock', i % 3 ? 'onion' : 'grower', 'joiner'],
      tape: (d, tag) => {
        n++;
        const u = unpack(pack(d));
        if (u.sorry) return off.push(tag + ' ' + u.why);
        const q = check(u);
        if (!q.ok) off.push(`${tag} at ${q.at} of ${d.n}`);
      },
    });
  ok('every fight can be written down and watched again', n > 20 && !off.length, off.slice(0, 6).join(', ') || n + ' fights');
}
process.exit(bad ? 1 : 0);
