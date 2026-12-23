// The student, in node: many whole lives with different kinds of player, every word it can say, and bots who take it along.
// node test/kid.mjs            the checks        node test/kid.mjs lives 40       what sort of person each player raises
// node test/kid.mjs help 24    how much it helps, by age, way and skill          node test/kid.mjs duel 24    who wins the last one
import * as K from '../src/kid.js';
import * as T from '../src/kidtalk.js';
import * as Kf from '../src/kidfight.js';
import { Sim } from '../src/sim.js';
import { FLOORS, SEATS, MASTERS, BLADES } from '../src/data.js';
import { mendRun, mendLedger } from '../src/save.js';
import { bot, SKILL } from './bot.mjs';
let bad = 0;
const ok = (n, v, more = '') => {
    if (!v) bad++;
    console.log(v ? 'pass' : 'FAIL', n, more === '' ? '' : typeof more === 'string' ? more : JSON.stringify(more));
  },
  rng = (s) => () => {
    let t = (s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  },
  FOUR = [0, 1, 2, 3];
// ------------------------------------------------------------ kinds of player. What one hunt of theirs leaves behind it
const base = {
  kill: 56,
  parry: 34,
  slip: 9,
  tech: 68,
  eat: 42,
  break: 62,
  hurt: 260,
  cut: 280,
  heavy: 90,
  streak: 5,
  died: 0,
  blocked: 4,
  empty: 2,
};
export const PLAYERS = {
  parrier: { d: { parry: 70, slip: 3, tech: 40, streak: 11 }, spare: 0.5, blade: 'drowned', want: 'answer' },
  dasher: { d: { parry: 12, slip: 30, tech: 50 }, spare: 0.5, blade: 'needle', want: 'slip' },
  sprinter: { d: { parry: 22, slip: 6, tech: 40, eat: 26 }, time: 200, spare: 0.5, blade: 'pair', want: 'quick' },
  conjurer: { d: { parry: 24, tech: 150, empty: 9 }, spare: 0.5, blade: 'wick', want: 'trick' },
  glutton: { d: { eat: 62, break: 64, parry: 26, tech: 50 }, spare: 0, blade: 'penance', want: 'hungry' },
  saint: { d: { eat: 12, break: 64, parry: 32, tech: 40 }, spare: 1, blade: 'drowned', want: 'gentle' },
  beginner: { d: { parry: 20, slip: 4, tech: 50, hurt: 900, died: 3, blocked: 16 }, spare: 0.5, time: 620, blade: 'drowned' },
  deserter: { d: {}, spare: 0.5, blade: 'stub', how: 'left', part: 0.5 },
};
export function hunt(P, R) {
  const f = P.part && R() < 0.7 ? P.part : 1,
    run = {
      deeds: { hunt: 1 },
      time: (P.time || 330) * f * (0.85 + R() * 0.3),
      eaten: [],
      spared: [],
      blade: P.blade,
      diff: 'swim',
      kid: null,
    };
  const D = { ...base, ...P.d };
  for (const k in D) run.deeds[k] = Math.round(D[k] * (k === 'streak' ? 1 : f) * (0.75 + R() * 0.5));
  for (const i of FOUR) if (i < 4 * f) (R() < P.spare ? run.spared : run.eaten).push(SEATS[i][(R() * 2) | 0]);
  if (P.how !== 'left' || R() > 0.6) run.over = 'won';
  return run;
}
// one whole life. o: { care: 0..1 how often they bother, take: how often it comes too, end(options, wish, R) }
export function life(P, seed, o = {}) {
  const R = rng(seed * 7919 + 5),
    k = K.mend(o.from || {}),
    log = {
      hunts: 0,
      came: 0,
      ages: [0],
      moods: {},
      said: {},
      habits: {},
      lessons: {},
      asked: 0,
      end: null,
      lines: [],
      style: {},
    },
    led = { deeds: { hunt: 0 }, m: { first: { ate: 1, spared: 1 } } },
    home = Object.keys(MASTERS).filter((q) => (seed + q.length) % 3 || P.spare > 0.5);
  let day = 0,
    go = false;
  const gen = k.n;
  while (log.hunts < 60) {
    const run = hunt(P, R);
    if (go) {
      K.setOut(run);
      Object.assign(run.kid, {
        fell: (R() * 5) | 0,
        saved: R() < 0.3 ? 1 : 0,
        both: k.age && R() < 0.6 ? 1 : 0,
        first: R() < 0.2 ? 1 : 0,
      });
    }
    go = false;
    day++;
    log.hunts++;
    if (run.over) led.deeds.hunt++;
    const st = k.st;
    K.home(k, {
      led,
      run,
      how: run.over || 'left',
      day,
      student: o.student,
      home,
      lost: R() < 0.1 ? run.eaten : [],
      worn: P.d.empty ? 3 : 0,
      rnd: R,
    });
    if (st !== 'asking' && k.st === 'asking' && k.n > gen) log.came = log.hunts;
    if (st === 'here' && k.st === 'done') {
      log.end = K.last(k).way;
      break;
    }
    const c = {
      day,
      led,
      home,
      student: o.student,
      style: K.styleOf(k),
      duel: k.st === 'here' && k.at >= K.READY && k.said.duel != null,
    };
    if (k.st === 'asking') {
      const L = T.arriveLines(k, c);
      log.lines.push(...L.lines, ...L.yes);
      if (o.never) continue;
      K.accept(k, day);
      log.at = log.hunts;
      continue;
    }
    if (k.st !== 'here') continue;
    if (log.ages[log.ages.length - 1] !== k.age) log.ages.push(k.age);
    log.moods[k.mood] = 1;
    k.hab.forEach((h) => (log.habits[h] = 1));
    if (R() > (o.care ?? 0.8)) continue;
    if (k.mood === 'sulk' && R() < 0.6) K.apply(k, { trust: 0.7, mood: 'glad' });
    let duel = false;
    for (let i = 0; i < 4 && !duel; i++) {
      const r = T.talk(k, c);
      log.said[r.id] = (log.said[r.id] || 0) + 1;
      r.lines.forEach((l) => {
        log.lines.push(typeof l === 'string' ? l : l.t || '');
        if (l.ask) {
          const a = l.ask[(R() * l.ask.length) | 0];
          log.lines.push(a[0], ...a[1].map((q) => (typeof q === 'string' ? q : q.t)));
          K.apply(k, a[2]);
        }
      });
      duel = r.end === 'duel';
      // there is still something over its head on the days it had news, so they stay
      if (r.end === true && !T.pending(k, c)) break;
    }
    const L = K.lessonFor(k, c, R);
    if (L && R() < 0.75) {
      K.learnt(k, L, day, { w: { [P.want || 'quick']: 0.3 }, good: 1 });
      log.lessons[L] = 1;
    }
    K.unwrap(k, { max: 100, hp: 100, meter: 1, meterMax: 3 });
    if (K.wants(k, day)) {
      log.asked++;
      go = R() < (o.take ?? 0.6);
      K.answered(k, go);
    }
    if (duel) {
      const how = R() < 0.6 ? 'won' : 'lost',
        O = K.endings(k, how);
      log.how = how;
      log.wish = K.wish(k);
      log.styleEnd = K.styleOf(k);
      log.end = (o.end || ((q, w) => (q.includes(w) ? w : q[0])))(O, K.wish(k), R);
      K.settle(k, log.end, how, day);
      break;
    }
  }
  log.k = k;
  log.lived = log.hunts - (log.at || 0);
  return log;
}
// ------------------------------------------------------------ taking it along
const grown = (age, st) => {
  const k = {
    ...K.blank(),
    n: 1,
    st: 'here',
    at: K.AGES[age] + 1,
    age,
    lead: st,
    trust: 5,
    sk: { parry: age, slip: age, both: age, heart: 1 },
  };
  return K.party(k);
};
// the same rooms for everybody, with nothing growing in between, so that the only thing that changes is who is there
export function rooms(sk, q, N, ev = {}) {
  let t = 0,
    hurt = 0;
  for (let n = 0; n < N; n++)
    for (const f of FOUR)
      for (const rm of [0, 1, 2]) {
        const R = rng((n * 31 + f * 7 + rm + 1) * 7919),
          sim = new Sim({ seed: (n * 97 + f * 13 + rm) * 101 + 7, diff: 'swim' }),
          p = sim.p;
        p.whet = f * 2;
        p.hp = p.max = 400;
        if (q) sim.kid = Kf.make(q);
        if (rm < 2) {
          const W = FLOORS[f].waves;
          sim.startWaves([W[0][n % W[0].length], W[1][(n + rm) % W[1].length]], f);
        } else sim.startMaster(SEATS[f][n % 2], f);
        const b = bot(sim, SKILL[sk], R);
        let i = 0;
        while (sim.state === 'fight' && i++ < 60 * 200) {
          for (const v of sim.ev) {
            if (v.k === 'kid') ev[v.w] = (ev[v.w] || 0) + 1;
            if (v.k === 'glint') v.e.gAt = sim.gt;
            if (v.k === 'strike' && Math.abs(sim.gt - v.e.gAt - sim.glint) > 0.035) ev.late = (ev.late || 0) + 1;
          }
          sim.ev.length = 0;
          const k = sim.kid;
          if (k) {
            if (k.st !== 'now' && k.st !== 'thrown') {
              ev.frames = (ev.frames || 0) + 1;
              if (k.z > p.z && k.z - p.z < 1.5 && Math.abs(k.x - p.x) < 0.75) ev.before = (ev.before || 0) + 1;
            }
            // is it standing on somebody else's mark at the moment it lands?
            for (const e of sim.enemies)
              if (e.st === 'glint' && e.atk && e.atk.shape && sim.glint - e.t < 0.02 && e.mk !== k) {
                ev.marks = (ev.marks || 0) + 1;
                if (sim.inShape(e.atk.shape, k.x, k.z, 0.1) && k.st === 'idle') ev.on = (ev.on || 0) + 1;
              }
          }
          sim.step(b());
        }
        if (sim.state === 'fight') ev.stuck = (ev.stuck || 0) + 1;
        t += sim.gt;
        hurt += sim.stats.hurt;
      }
  return { t: t / N, hurt: hurt / N };
}
// like: how good it is, which is how good you are (kid.js likeYou). Without it, what somebody of this skill would have raised
export const LIKE = { first: 0.1, poor: 0, new: 0.56, ok: 1, good: 1 };
export function duel(sk, st, N, blade = 'drowned', like = LIKE[sk]) {
  let won = 0,
    t = 0,
    late = 0;
  const q = {
    name: 'x',
    style: st,
    second: st === 'answer' ? 'slip' : 'answer',
    blade,
    sword: 'bone',
    cut: 'x',
    hab: [],
    did: {},
    ate: ['reed', 'cook'],
    kind: 1,
    hunts: 3,
    trust: 5,
    n: 1,
    proper: 1,
    like,
  };
  for (let i = 0; i < N; i++) {
    const sim = new Sim({ seed: i * 101 + 7, diff: sk === 'first' ? 'tide' : 'swim' }),
      b = bot(sim, SKILL[sk], rng(i * 7919 + 13));
    sim.kidIs = q;
    sim.startMaster('kid', 0);
    let j = 0;
    while (sim.state === 'fight' && j++ < 60 * 240) {
      for (const v of sim.ev) {
        if (v.k === 'glint') v.e.gAt = sim.gt;
        if (v.k === 'strike' && Math.abs(sim.gt - v.e.gAt - sim.glint) > 0.035) late++;
      }
      sim.ev.length = 0;
      sim.step(b());
    }
    won += sim.state === 'choice';
    t += sim.gt;
  }
  return { won: won / N, t: t / N, late };
}
const what = process.argv[2],
  N = +process.argv[3] || 24;
if (what === 'lives') {
  for (const p in PLAYERS)
    for (const [w, o] of [
      ['cared for', {}],
      ['left alone', { care: 0.12, take: 0 }],
    ]) {
      const L = Array.from({ length: N }, (_, i) => life(PLAYERS[p], i + 1, o)),
        tally = (f) => {
          const c = {};
          L.forEach((l) => (c[f(l)] = (c[f(l)] || 0) + 1));
          return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' '); // prettier-ignore
        };
      console.log(`${p.padEnd(9)} ${w.padEnd(10)} hunts ${Math.min(...L.map((l) => l.lived))}-${Math.max(...L.map((l) => l.lived))} | ${tally((l) => K.last(l.k)?.style)} | ${tally((l) => l.end)} | habits ${tally((l) => Object.keys(l.habits).join('+') || 'none')}`); // prettier-ignore
    }
  process.exit();
}
if (what === 'help') {
  for (const sk of ['new', 'ok', 'good']) {
    const a = rooms(sk, null, N);
    console.log(sk, 'alone', a.t.toFixed(0) + 's, hurt', a.hurt.toFixed(0));
    for (const g of FOUR) {
      const ev = {},
        L = K.WAYS.map((st) => {
          const r = rooms(sk, grown(g, st), N, ev);
          return `${st} ${((1 - r.t / a.t) * 100).toFixed(1)}%`;
        }),
        per = (k) => ((ev[k] || 0) / N / 6).toFixed(1);
      console.log(
        `  age ${g}  ${L.join('  ')}  | a hunt: falls ${per('down')} saved ${per('saved')} on a mark ${ev.on || 0}/${ev.marks}`,
      );
    }
  }
  process.exit();
}
if (what === 'duel') {
  for (const sk of ['first', 'poor', 'new', 'ok', 'good'])
    console.log(sk, K.WAYS.map((st) => (duel(sk, st, N).won * 100).toFixed(0).padStart(3) + '% ' + st).join('  ')); // prettier-ignore
  process.exit();
}

// ------------------------------------------------------------ the checks
{
  // who they raise
  const said = {},
    ends = {},
    moods = {},
    habits = {},
    lessons = {},
    seen = new Set();
  let lines = [],
    lo = 99,
    hi = 0,
    first = 99;
  const by = {};
  for (const p in PLAYERS) {
    by[p] = { hit: 0, way: {}, n: 0 };
    for (let i = 0; i < 24; i++) {
      const l = life(PLAYERS[p], i + 1, {
        student: ['taught', 'eaten', null][i % 3],
        end: i % 2 ? null : (O, w, R) => O[(R() * O.length) | 0],
      });
      const q = K.last(l.k);
      if (!q) continue;
      by[p].n++;
      by[p].way[q.style] = (by[p].way[q.style] || 0) + 1;
      if (q.style === PLAYERS[p].want) by[p].hit++;
      Object.assign(moods, l.moods);
      Object.assign(habits, l.habits);
      Object.assign(lessons, l.lessons);
      Object.keys(l.said).forEach((x) => (said[x] = 1));
      ends[l.end + ':' + (l.how || 'never')] = 1;
      l.ages.forEach((a) => seen.add(a));
      lines.push(...l.lines);
      if (PLAYERS[p].how !== 'left') ((lo = Math.min(lo, l.lived)), (hi = Math.max(hi, l.lived)));
      first = Math.min(first, l.came);
    }
  }
  const W = Object.entries(PLAYERS).filter(([, P]) => P.want);
  ok(
    'six kinds of player raise six kinds of student',
    W.every(([p]) => by[p].hit / by[p].n > 0.8),
    W.map(([p, P]) => `${p} ${P.want} ${by[p].hit}/${by[p].n}`).join(', '),
  );
  ok('nobody comes in the first two hunts', first >= 3, `earliest ${first}`);
  ok('a life is eight to sixteen hunts', lo >= 8 && hi <= 16, `${lo} to ${hi}`);
  {
    const k = K.mend({ v: 1, st: 'here', at: 11 }),
      again = K.mend(JSON.parse(JSON.stringify(k)));
    ok('one from before is as far along as it was, and only once', k.age === 1 && again.at === k.at && K.mend({ v: 1, st: 'here', at: 22 }).at >= K.READY, k.at); // prettier-ignore
    const you = [260, 900, 120].map((hurt) => K.likeYou({ you: K.cost({ hurt, kill: 56 }, 'swim') }));
    ok('it is about as good as you are', you[2] >= you[0] && you[0] > 0.9 && you[1] > 0.4 && you[1] < 0.8 && K.likeYou(K.blank(), { hurt: 0, kill: 0 }) === 1, you.map((v) => v.toFixed(2)).join()); // prettier-ignore
  }
  ok('every age', seen.size === 4);
  ok('every mood', K.MOODS.every((m) => moods[m]), K.MOODS.filter((m) => !moods[m])); // prettier-ignore
  ok('everything it can pick up by accident', K.HABITS.filter((h) => !['bare', 'limp', 'fast', 'wait'].includes(h)).every((h) => habits[h]), K.HABITS.filter((h) => !habits[h])); // prettier-ignore
  ok('every lesson', K.LESSONS_.every((h) => lessons[h]), K.LESSONS_.filter((h) => !lessons[h])); // prettier-ignore
  // the three that need an unusual hunt
  const odd = (d, o) => K.habit(K.blank(), { kill: 40, ...d }, { how: 'won', time: 400, ...o }, () => 0.01);
  ok(
    'and the odd ones',
    odd({ parry: 60, slip: 1 }) === 'wait' &&
      odd({}, { bare: 1 }) === 'bare' &&
      odd({ hurt: 600 }) === 'limp' &&
      odd({}, { time: 120 }) === 'fast',
  );
  const M = [...T.MOMENTS, ...T.ROWS].map((m) => m.id),
    miss = M.filter((m) => !said[m]);
  ok(`${M.length} moments, all of them reachable`, !miss.length, miss);
  const N0 = ['age1', 'age2', 'age3', 'sword', 'name', 'duel'];
  ok('growing up is mentioned', N0.every((m) => said[m]), N0.filter((m) => !said[m])); // prettier-ignore
  // every ending, both ways it can be reached
  for (let i = 0; i < 200; i++) {
    const P = Object.values(PLAYERS)[i % 8],
      l = life(P, i + 100, { care: i % 5 ? 0.9 : 0.1, take: (i % 4) / 3, end: (O, w, R) => O[(R() * O.length) | 0] });
    if (l.end) ends[l.end + ':' + (l.how || 'never')] = 1;
  }
  const need = ['seat:won', 'seat:lost', 'road:won', 'road:lost', 'school:won', 'school:lost', 'garden:won', 'garden:lost', 'eaten:won', 'own:never']; // prettier-ignore
  ok('ten ways it can end', need.every((e) => ends[e]), need.filter((e) => !ends[e])); // prettier-ignore
  ok('it is never eaten by accident', !ends['eaten:lost'] && !ends['eaten:never']);
  // the wish: different upbringings want different things
  const wish = {};
  for (const [p, P] of W) for (let i = 0; i < 12; i++) ((l) => l.wish && (wish[l.wish] = p))(life(P, i + 50, { take: 0.5 }));
  ok('they want different things', Object.keys(wish).length >= 4, wish);

  // ---- somebody who never bothers
  const l0 = life(PLAYERS.parrier, 3, { never: 1 });
  ok('left at the edge of the water, it waits, and nothing is spent', l0.k.st === 'asking' && l0.k.n === 1 && !l0.k.past.length);
  const l1 = life(PLAYERS.parrier, 4, { care: 0, take: 0 });
  ok('ignored for a whole life, it goes by itself', l1.end === 'own', `after ${l1.lived}`);
  const p0 = { max: 100, hp: 100, meter: 1, meterMax: 3 };
  ok('and takes nothing with it', K.unwrap(l1.k, p0) === null && p0.hp === 100 && p0.max === 100);

  // ---- the next one
  const l2 = life(PLAYERS.saint, 9, { from: l1.k });
  ok(
    'another comes, and has heard',
    l2.k.past.length === 2 && l2.k.past[1].name === 'Knee' && l2.lines.some((l) => /Elbow/.test(l)),
  );
  const run = { seats: ['reed', 'abbot', 'thread', 'moth', 'first'] };
  ok(
    'one that went up is up there the very next hunt',
    K.seat(run, l1.k, () => 0.99) && run.seats[3] === 'kid' && MASTERS.kid.name === 'Elbow',
  );
  ok('and is not listed among the masters', !Object.keys(MASTERS).includes('kid') && Object.hasOwn(MASTERS, 'kid'));
  const r2 = mendRun({ v: 2, floor: 3, room: 3, seats: run.seats, p: { techs: ['cut', 'kid'], tech: 'kid', lesson: { kid: 1 } }, kid: { on: 1 }, eaten: ['kid'] }); // prettier-ignore
  ok(
    'a hunt saved at its door is still at its door',
    r2.seats[3] === 'kid' && r2.p.tech === 'kid' && r2.p.lesson.kid && r2.kid.on,
  );
  K.metUp(l1.k, false);
  let up = 0;
  for (let i = 0; i < 300; i++) if (K.seat({ seats: run.seats.slice() }, l1.k, rng(i))) up++;
  ok('after that it takes turns', up > 60 && up < 170, `${up} of 300`);

  // ---- words
  const all = [...lines];
  const eat = (o, at = '') => {
    if (typeof o === 'string') all.push(o);
    else if (Array.isArray(o)) o.forEach((q) => eat(q, at));
    else if (o && typeof o === 'object') Object.values(o).forEach((q) => eat(q, at));
  };
  Object.entries(T).forEach(([k, v]) => typeof v !== 'function' && eat(v, k));
  const text = [...new Set(all)].filter((l) => l && l.length > 3);
  ok(
    `${text.length} lines, none with a dash`,
    !text.some((l) => /[—–]| - /.test(l)),
    text.filter((l) => /[—–]/.test(l)),
  );
  ok(
    'none too long for a phone',
    !text.some((l) => l.length > 210),
    text.filter((l) => l.length > 210),
  );
  ok(
    'nothing left unfilled',
    !lines.some((l) => /\{|undefined|null/.test(l)),
    lines.filter((l) => /\{|undefined/.test(l)).slice(0, 3),
  );
  ok(
    'every aside is closed',
    !text.some((l) => l[0] === '*' && l.slice(-1) !== '*'),
    text.filter((l) => l[0] === '*' && l.slice(-1) !== '*'),
  );

  // ---- anything at all in the save
  const junk = [null, 3, 'x', [], {}, { st: 'here', at: NaN, w: 4, past: [1, null, { way: 'seat' }], hab: 'fall', news: {}, pride: 7 }, { st: 'zz', age: 9, mood: 'x', on: 3, past: {} }, { st: 'here', at: 1e9, sk: null, did: { show: 'a' }, gift: 'constructor', sword: '__proto__' }]; // prettier-ignore
  ok('any save can be mended', junk.every((j) => {
    const k = K.mend(j);
    const c = { day: 3, led: { deeds: {}, m: {} }, home: ['reed'], style: K.styleOf(k) };
    if (k.st === 'here') (T.talk(k, c), K.party(k), K.lessonFor(k, c, rng(2)), K.duelDef(K.sum(k)));
    T.pending(k, c);
    K.home(k, { led: { deeds: { hunt: 9 } }, run: hunt(PLAYERS.saint, rng(3)), how: 'won', day: 4, rnd: rng(1) });
    return JSON.stringify(K.mend(JSON.parse(JSON.stringify(k)))) === JSON.stringify(K.mend(k));
  })); // prettier-ignore
  ok(
    'and an old one has none',
    !('kid' in mendLedger({ blade: 'drowned' })) && mendLedger({ kid: { st: 'here' } }).kid.w.quick === 0,
  );
}
{
  // ---- company
  const ev = {},
    H = {};
  let worst = 99,
    best = 0;
  for (const sk of ['new', 'ok', 'good']) {
    const a = rooms(sk, null, 5);
    H[sk] = [a.t];
    for (const [g, st] of [
      [0, 'hungry'],
      [1, 'trick'],
      [2, 'answer'],
      [3, 'quick'],
    ]) {
      const r = rooms(sk, grown(g, st), 5, ev),
        k = (1 - r.t / a.t) * 100;
      H[sk].push(r.t);
      worst = Math.min(worst, k);
      best = Math.max(best, k);
    }
  }
  ok('it helps everybody about as much', worst > 6 && best < 21, `${worst.toFixed(1)}% to ${best.toFixed(1)}% quicker`);
  ok('and being good still matters more', H.good[0] < H.new[0] && H.good[4] < H.new[4] && H.good[1] < H.new[4] * 1.06);
  ok('every blow still lands when it said', !ev.late && !ev.stuck);
  ok('it is off other people’s marks when they land', ev.on / ev.marks < 0.1, `${ev.on} of ${ev.marks}`);
  ok(
    'it hits, falls, gets up, dodges, answers',
    ['hit', 'bite', 'toss', 'down', 'up', 'slip', 'parry', 'saved', 'both'].every((k) => ev[k]),
    ev,
  );
  ok(
    'it is hardly ever between you and the camera',
    ev.before / ev.frames < 0.04,
    `${((ev.before / ev.frames) * 100).toFixed(1)}% of the time`,
  );
  // written down and begun again, the same fight comes out, whatever has happened to anybody since
  const tape = (from, start, seed) => {
    const S = new Sim({ seed, diff: 'swim' });
    S.p.hp = S.p.max = 300;
    Object.assign(S, JSON.parse(from));
    start(S);
    const b = bot(S, SKILL.ok, rng(seed));
    for (let i = 0; i < 60 * 40 && S.state === 'fight'; i++) ((S.ev.length = 0), S.step(b()));
    return JSON.stringify([S.p.x, S.p.z, S.p.hp, S.seed, S.gt, S.kid, ...S.enemies.map((e) => [e.x, e.hp, e.post])]);
  };
  let same = 0;
  for (const st of K.WAYS)
    for (const g of FOUR) {
      const kid = Kf.make(grown(g, st));
      kid.tie = 0.83;
      const A = JSON.stringify({ kid }),
        W = (S) => S.startWaves([['skit', 'spear'], ['eel']], 1),
        q = JSON.stringify({ kidIs: { ...K.sum({ ...K.blank(), n: 1, lead: st }), proper: 1 } }),
        D = (S) => S.startMaster('kid', 0),
        a1 = tape(A, W, g + 3),
        d1 = tape(q, D, g + 3);
      K.install({ style: K.WAYS[(g + 1) % 6], name: 'Somebody else' });
      if (a1 === tape(A, W, g + 3) && d1 === tape(q, D, g + 3)) same++;
    }
  ok('a fight with it, or against it, can be written down as plain data', same === 24, `${same} of 24`);
  // it never finishes anybody
  const sim = new Sim({ seed: 5 });
  sim.kid = Kf.make(grown(3, 'quick'));
  sim.startWaves([['shell']], 0);
  const e = sim.enemies[0];
  for (let i = 0; i < 60 * 30; i++) {
    sim.kid.dmg = sim.kid.post = 500;
    sim.p.inv = 9;
    sim.step({ mx: 0, mz: 0 });
  }
  ok(
    'left to itself it cannot kill anybody or break them',
    e.hp > 0 && e.st !== 'broken' && e.st !== 'dead',
    `${e.hp.toFixed(1)} health left`,
  );
  // and three falls is enough for one room, never for good
  const s2 = new Sim({ seed: 9 }),
    q = { ...grown(0, 'quick'), dodge: 0, parry: 0 };
  s2.kid = Kf.make(q);
  s2.startWaves([['skit', 'skit', 'skit']], 0);
  for (let i = 0; i < 60 * 240 && s2.kid.st !== 'out'; i++) {
    s2.p.inv = 9;
    s2.p.x = 9;
    s2.step({ mx: 0, mz: 0 });
    if (s2.kid.st === 'idle') s2.enemies.forEach((o) => o.st === 'idle' && ((s2.kid.x = o.x + 1), (s2.kid.z = o.z)));
  }
  ok('three falls and it sits out the room', s2.kid.st === 'out' && s2.kid.run.fell === 3);
  s2.startWaves([['skit']], 0);
  ok('and it is back for the next', s2.kid.st === 'idle' && s2.kid.falls === 0);
}
{
  const R = Object.fromEntries(['poor', 'new', 'ok', 'good'].map((sk) => [sk, K.WAYS.map((st) => duel(sk, st, 10))])),
    w = (sk) => R[sk].reduce((a, r) => a + r.won, 0) / 6;
  ok('the last duel can go either way', w('poor') > 0.3 && w('new') > 0.35 && w('new') < 0.85 && w('ok') > 0.7 && w('good') > w('new'), `poor ${w('poor').toFixed(2)}, new ${w('new').toFixed(2)}, ok ${w('ok').toFixed(2)}, good ${w('good').toFixed(2)}`); // prettier-ignore
  ok('and is fought properly', Object.values(R).flat().every((r) => !r.late && r.t > 9)); // prettier-ignore
  const D = Object.keys(BLADES).map((b) =>
    JSON.stringify(K.duelDef({ ...K.sum(K.blank()), blade: b, ate: [] }).strings[0].steps),
  );
  ok('its cut is made of the sword you carried', new Set(D).size === D.length);
}
process.exit(bad ? 1 : 0);
