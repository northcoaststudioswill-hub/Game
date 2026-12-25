// A fight written down has to be the same fight when it is read back: thousands of bot fights over every master, creature, mutation,
// fusion, sword, art, tide and kind of room. usage: node test/replay.mjs [fights] [seed]
// While a tape is read back, chance, clocks and the browser's own trigonometry are taken away, so nothing can lean on them.
import { ok } from './lib.mjs';
import { bot, SKILL } from './bot.mjs';
import { Sim } from '../src/sim.js';
import { MASTERS, ENEMIES, BLADES, TECHS, MUTATIONS, DEEP, LESSONS, SEATS } from '../src/data.js';
import { FUSIONS, FORKS, fuse, arm } from '../src/forge.js';
import { bond, room, seat, HAZ } from '../src/run.js';
import { enter, enterMaster, newTide } from '../src/tides.js';
import { enterBelow, LEVELS, dress } from '../src/below.js';
import { Hunt } from '../src/growth.js';
import { HOURS, SKIES } from '../src/liverules.js';
import * as U from '../src/upper.js';
import { ORDER } from '../src/pacefolk.js';
import { Tape, Reel, open, advance, pack, unpack, check, sum, mendStart, SORRY, better, FORMAT } from '../src/replay.js';
const N = +process.argv[2] || 900;
let s = (+process.argv[3] || 5) * 7919 + 13;
const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296,
  pick = (L) => L[(R() * L.length) | 0],
  MUT = [...MUTATIONS, ...DEEP].map((m) => m.id),
  seen = {},
  see = (k, L) => L.forEach((v) => (seen[k] = seen[k] || new Set()).add(v));
function alone(f) {
  const was = [],
    no = (o, k) => {
      was.push([o, k, o[k]]);
      o[k] = () => {
        throw new Error('the rules asked for ' + k);
      };
    };
  for (const k of ['random', 'sin', 'cos', 'tan', 'atan', 'atan2', 'hypot', 'exp', 'pow', 'log']) no(Math, k);
  no(Date, 'now');
  no(performance, 'now');
  try {
    return f();
  } finally {
    was.forEach(([o, k, v]) => (o[k] = v));
  }
}
let mi = 0,
  fi = 0;
const body = () => {
  // go round all of them, two or three at a time, and every fusion by both its halves
  const mut = {};
  for (let i = 0; i < 1 + R() * 3; i++) mut[MUT[mi++ % MUT.length]] = 1;
  if (R() < 0.7) FUSIONS[fi++ % FUSIONS.length].of.forEach((m) => (mut[m] = 1));
  const techs = ['cut', ...Object.keys(TECHS).filter((k) => k !== 'cut' && R() < 0.4)],
    fork = {};
  techs.forEach((k) => R() < 0.5 && FORKS[k] && (fork[k] = pick(FORKS[k]).id));
  return { blade: pick(Object.keys(BLADES)), know: (R() * 4) | 0, form: R() < 0.4 ? 1 : 0, tech: pick(techs), techs, mut, fork, lesson: Object.fromEntries(Object.keys(LESSONS).filter(() => R() < 0.25).map((k) => [k, 1])), whet: (R() * 4) | 0 }; // prettier-ignore
};
const M = Object.keys(MASTERS),
  E = Object.keys(ENEMIES).filter((k) => k !== 'nurse');
function ringStart(i) {
  const tw = {};
  if (R() < 0.3) tw.feint = 0.6;
  if (R() < 0.15) tw.red = 1;
  if (R() < 0.15) tw.crown = pick(['kindled', 'echoing', 'tidal']);
  if (R() < 0.2) tw.haz = pick(['shells', 'threads', 'lamps', 'all']);
  if (R() < 0.15) tw.flood = 1;
  if (R() < 0.1) tw.swords = 1;
  if (R() < 0.1) tw.crowd = 1;
  if (R() < 0.1) tw.drain = 2;
  if (R() < 0.1) tw.bare = 1;
  if (R() < 0.15) tw.turns = 2;
  const foes = i % 3 ? [M[i % M.length], ...(R() < 0.25 ? [pick(M)] : [])] : [[pick(E), pick(E)], [pick(E), pick(E), 'nurse'], [M[(i / 3) % M.length | 0]]]; // prettier-ignore
  if (i % 17 === 0) foes[0] = 'pell';
  if (typeof foes[0] === 'string' && foes.some(Array.isArray)) return ringStart(i + 1);
  return mendStart({
    k: 'r',
    foes,
    f: R() * 3.5,
    seed: (R() * 2e9) | 0,
    diff: pick(['tide', 'swim', 'swim', 'abyss']),
    p: body(),
    tw,
  });
}
// a fight on the stair, set up exactly as the page and the bots do it
function stair(i) {
  const sim = new Sim({ seed: (R() * 2e9) | 0, diff: pick(['tide', 'swim', 'abyss']) }),
    run = { diff: 'swim', deeds: {}, met: [], eaten: [], spared: [], came: {}, terms: {}, seats: seat(R), hunt: { f: 0, n: 1 + (i % 6), how: pick([null, 'parry', 'cut', 'art', 'dash']) }, door: 'hunt', way: pick(['plain', 'loud', 'starving', 'shrimp', 'planted']) }; // prettier-ignore
  const b = body();
  Object.assign(sim.p, b, { max: 140, hp: 90 + ((R() * 50) | 0), meter: 2 });
  fuse(sim.p);
  arm(sim.p, { [sim.p.blade]: { lv: b.know, form: b.form } });
  sim.uid = 1 + ((R() * 400) | 0);
  sim.mercy = pick([1, 1, 0.76]);
  if (R() < 0.6)
    sim.hardH = pick([0.3, 0.5, 0.8, 1]); // how much of a name they have (hardhand.js)
  else if (R() < 0.5) sim.firstH = pick([0.17, 0.3, 0.7, 1]); // or a hand on their back
  if (R() < 0.6) sim.livewx = { h: pick(HOURS), w: pick(SKIES), a: pick([1, -1]) }; // whatever it was doing outside
  if (R() < 0.5) newTide(R, run, 1 + ((R() * 11) | 0), {});
  const T = new Tape(() => run);
  sim.tape = T;
  const hunt = new Hunt(run, sim);
  const kind = i % 5;
  run.floor = (R() * (kind ? 4 : 5)) | 0;
  run.seats.slice(0, run.floor).forEach((k) => (R() < 0.5 ? run.eaten : run.spared).push(k));
  if (R() < 0.4) run.help = ['hand', 'chick'];
  if (kind === 0) {
    const B = bond(run);
    run.tide ? enterMaster(sim, run, B) : sim.startMaster(run.seats[run.floor], run.floor, B);
    // the page moves people about while they talk
    sim.enemies[0].spawnT = 0;
    sim.p.z = 4.4 + R() * 1e-6;
    sim.enemies[0].cool = Math.max(sim.enemies[0].cool, 0.8);
  } else if (kind === 1 || kind === 2) {
    run.room = 1 + ((R() * 2) | 0);
    run.door = pick(['hunt', 'elite', 'hold', 'ward', 'stake', 'dark', 'chase', 'hunt']);
    run.stake = 'stake_no';
    sim.hunter = run.hunt;
    // somebody who is only passing through, on whichever floor it is
    if (i % 3 === 0)
      ((run.paceq = { L: [{ k: ORDER[((i / 3) | 0) % ORDER.length], f: 0 }], seat: null }),
        (run.hunt.done = 1),
        (run.door = 'hunt'));
    if (run.tide || !['hunt', 'elite'].includes(run.door)) enter(sim, run, R);
    else sim.startWaves(room(R, run), run.floor, HAZ[run.floor]);
  } else if (kind === 4) {
    // above the chair: another ground, other people, and whoever you let go on the way
    Object.assign(run, { floor: 4, eaten: ['reed', 'first'], spared: ['abbot', 'lamp'] });
    U.begin(R, run, { m: {}, upper: { met: Object.fromEntries(U.NEWCOMERS.map((k) => [k, 1])) } });
    run.upper.f = ((i / 5) | 0) % 3;
    if (run.upper.f) run.upper.fates[run.upper.seats[run.upper.f - 1]] = R() < 0.5 ? 'ate' : 'spared';
    if (R() < 0.5) U.enterRoom(sim, run, R);
    else U.enterMaster(sim, run);
  } else {
    run.below = 1;
    run.level = [0, 1, 3][i % 3];
    run.plateful = SEATS.map((q) => pick(q));
    dress(sim.p, []);
    enterBelow(sim, run);
  }
  return { o: { sim, hunt }, T };
}
const sizes = [];
let bad = 0,
  odd = 0,
  lost = 0,
  steps = 0,
  codes = 0,
  first = null;
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  let o, T, st;
  if (i % 2) ((o = open((st = ringStart(i >> 1)))), (T = new Tape()), T.start(st), (o.sim.tape = T));
  else ({ o, T } = stair(i >> 1));
  const b = bot(o.sim, SKILL[pick(['new', 'ok', 'good'])], R),
    p = o.sim.p;
  let n = 0,
    mouse = 0;
  while (o.sim.state === 'fight' && n++ < 60 * 75) {
    const v = b();
    // hands are not as tidy as bots: a wandering mouse, a trembling stick, a change of art and of mind
    mouse += R() - 0.5;
    if (i % 3 === 0) v.aim = mouse;
    if (i % 5 === 0 && v.mx) ((v.mx += (R() - 0.5) * 0.1), (v.mz += (R() - 0.5) * 0.1));
    if (v.dash && i % 4 === 0) v.dashTo = R() * 6;
    if (n % 400 === 399 && p.techs.length > 1) p.tech = p.techs[(p.techs.indexOf(p.tech) + 1) % p.techs.length];
    if (n === 900) o.sim.assist = 1.3;
    if (n === 700 && p.know < 3) p.know++;
    advance(o, v);
  }
  const d = T.end(o.sim, o.sim.state !== 'dead');
  steps += d.n;
  see('master', o.sim.from ? o.sim.from.foes.flat().filter((k) => MASTERS[k]) : [d.s.a[0]].filter((k) => typeof k === 'string'));
  see('mutation', Object.keys(p.mut));
  see('fusion', Object.keys(p.fus));
  see('sword', [p.blade]);
  see('art', p.techs);
  if (![p.hp, p.x, p.meter, ...o.sim.enemies.map((e) => e.hp)].every(Number.isFinite)) odd++;
  const live = sum(o.sim),
    q = alone(() => check(d));
  if (!q.ok || live !== d.r.sum) {
    bad++;
    first = first || { i, at: q.at, of: d.n, s: JSON.stringify(d.s).slice(0, 700) };
  }
  if (i % 3 === 0) {
    const c = pack(d),
      u = unpack(c);
    codes++;
    if (d.r.t > 1800) sizes.push((c.length / d.r.t) * 3600);
    if (u.sorry || JSON.stringify([u.i, u.c, u.r, u.n]) !== JSON.stringify([d.i, d.c, d.r, d.n]) || !check(u).ok) {
      lost++;
      first = first || { i, why: u.why, s: JSON.stringify(d.s).slice(0, 900), u: JSON.stringify(u.s).slice(0, 900) };
    }
  }
}
ok(`${N} fights are the same when read back`, !bad, bad ? `${bad} differ ${JSON.stringify(first)}` : `${steps} steps in ${((Date.now() - t0) / 1000).toFixed(0)}s, with no clock, no chance and no borrowed trigonometry`); // prettier-ignore
ok(`${codes} codes come back whole`, !lost, lost ? `${lost} did not ${JSON.stringify(first)}` : `about ${Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length)} letters for a minute`); // prettier-ignore
ok('nobody’s health ever stops being a number', !odd, odd);
const all = { master: M, mutation: MUT, fusion: FUSIONS.map((f) => f.id), sword: Object.keys(BLADES), art: Object.keys(TECHS) },
  miss = Object.entries(all).flatMap(([k, L]) => L.filter((v) => !seen[k].has(v)).map((v) => k + ' ' + v));
ok('every master, mutation, fusion, sword and art was in one', !miss.length || N < 300, miss.join(', '));

// ---- moving about in one, and watching at different speeds
{
  const st = mendStart({ k: 'r', foes: ['reed'], f: 1, seed: 9, diff: 'swim', p: { mut: { brood: 1 } }, tw: {} }),
    o = open(st),
    T = new Tape();
  T.start(st);
  o.sim.tape = T;
  const b = bot(o.sim, SKILL.ok, R);
  while (o.sim.won === null) advance(o, b());
  const d = T.end(o.sim, o.sim.won),
    a = new Reel(d);
  a.seek(500);
  const at500 = sum(a.sim);
  a.seek(900);
  a.seek(200);
  a.seek(500);
  ok('going back and forward ends up in the same place', sum(a.sim) === at500);
  // the page asks for as many steps as the clock has earned: 30, 60 and 144 pictures a second, stalls and pauses
  const ends = [1 / 30, 1 / 60, 1 / 144, 0.21, 0].map((dt) => {
    const r = new Reel(d);
    let acc = 0;
    while (!r.over) {
      acc += Math.min(dt || R() * 0.12, 0.1);
      while (acc >= 1 / 60 && !r.over) ((acc -= 1 / 60), r.step());
    }
    return sum(r.sim);
  });
  ok(
    'at any frame rate, with stalls',
    ends.every((e) => e === d.r.sum),
  );
  // ---- what goes wrong with codes
  const c = pack(d);
  ok('a code survives being wrapped and quoted', !unpack(`"${c.replace(/(.{40})/g, '$1\n  ')}"\n`).sorry && c.length < 1200, c.length + ' letters'); // prettier-ignore
  const tests = {
    empty: ['', '   \n', null],
    other: ['hello', 'https://example.com', 'eat', '{"a":1}', '<img src=x onerror=1>'],
    newer: [c.replace('eat1.', `eat${FORMAT + 1}.`)],
    torn: [
      c.slice(0, -9),
      c.slice(0, 40),
      c.replace(/.(.{30})$/, (m, q) => (m[0] === 'A' ? 'B' : 'A') + q),
      'eat1.',
      'eat1.AAAA',
    ],
  };
  const wrong = [];
  for (const [k, L] of Object.entries(tests)) for (const t of L) if (unpack(t).sorry !== SORRY[k]) wrong.push([k, String(t).slice(0, 30), unpack(t).why]); // prettier-ignore
  ok('bad codes are refused, and told apart', !wrong.length, wrong);
  let blew = 0,
    through = 0;
  for (let i = 0; i < 300; i++) {
    // well formed envelopes round nonsense
    const q = JSON.parse(JSON.stringify(d.s));
    const nasty = pick([() => (q.foes = ['toString']), () => (q.foes = [['constructor']]), () => (q.p.blade = '__proto__'), () => (q.p.techs = [1, null, 'x']), () => (q.p.hp = -1e99), () => (q.tw = { glint: 'x', hp: -4, haz: 'rm' }), () => (q.k = 'm'), () => (q.a = [[['reed']]]), () => (q.diff = 'hasOwnProperty'), () => (q.p.mut = { '<b>': 1, eye: 1 }), () => (q.foes = Array(99).fill('reed')), () => ((q.k = 'w'), (q.a = [[['skit', '@pell']], 1, null, { k: 'ward', w: 3 }])), () => ((q.k = 'm'), (q.a = ['reed', 1e9, { open: ['reed', 77], with: ['eval'] }]))]); // prettier-ignore
    nasty();
    try {
      const u = unpack(pack({ ...d, s: q }));
      if (!u.sorry) {
        through++;
        check(u);
      }
    } catch (e) {
      blew++;
      first = first || e.stack.slice(0, 300);
    }
  }
  ok('nonsense in a good envelope does no harm', !blew, blew ? first : `${through} of 300 were tidied and played`);
  // ---- when the rules have moved on
  const was = MASTERS.reed.strings;
  MASTERS.reed.strings = was.slice().reverse();
  const q = check(unpack(c));
  MASTERS.reed.strings = was;
  ok('it notices when the rules have changed since, and from when', !q.ok && q.at > 0 && q.at <= d.n, q);
  ok('and is right again when they change back', check(unpack(c)).ok);
  ok('winning beats losing, then less hurt, then quicker', better({ won: 1, hurt: 9, t: 9 }, { won: 0, hurt: 0, t: 1 }) && better({ won: 1, hurt: 3, t: 9 }, { won: 1, hurt: 4, t: 1 }) && !better({ won: 1, hurt: 3, t: 9 }, { won: 1, hurt: 3, t: 9 })); // prettier-ignore
}
