// The student. A reedling comes to live on the shore, watches what you do, and grows up into somebody. Rules only: no DOM and no
// three.js, so bots can raise a hundred of them. What it says is in kidtalk.js, how it fights beside you in kidfight.js, its body in
// kidrig.js, and kidplay.js puts all of that on the page.
//
// It is led.kid (see blank). st: 'away' nobody has come yet, 'asking' it is at the edge of the water, 'here' it lives with you,
// 'done' it has grown up and what became of it is the last thing in past. It ages by how much you hunt (at), never by the clock.
// w is what it has seen you do. Nothing here ever takes anything away from a player who leaves it alone.
import * as D from './deeds.js';
import { Exact as Math } from './exact.js';
import { MASTERS, TECHS, LESSONS, HEARD, BLADES, DIFFS } from './data.js';
import { SWORDS, NAMES, CUTS, masterWords, STAGES, WAYNAME } from './kidtalk.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  num = (v, d = 0, a = 0, b = 1e6) => (Number.isFinite(v) ? clamp(v, a, b) : d),
  obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}),
  nums = (o) => Object.fromEntries(Object.entries(obj(o)).filter(([, v]) => Number.isFinite(v)));
// the six ways it can turn out to fight. Each is something you do
export const WAYS = ['answer', 'slip', 'quick', 'trick', 'hungry', 'gentle'];
export const AGES = [0, 3, 6.5, 9.5]; // how much of a life has gone by when each age starts
export const READY = 12.5, // and when it wants to fight you properly
  LEAVES = 16; // and when it stops waiting to be asked
export const HABITS = ['fall', 'early', 'empty', 'chew', 'sorry', 'leave', 'show', 'limp', 'hat', 'fast', 'bare', 'wait'];
export const MOODS = ['glad', 'proud', 'sulk', 'sore', 'itchy', 'thinking'];
export const LESSONS_ = ['show', 'hit', 'parry', 'catch', 'still', 'both'];
export const OUTCOMES = ['seat', 'own', 'road', 'school', 'garden', 'eaten'];
const zero = () => Object.fromEntries(WAYS.map((k) => [k, 0]));

export const blank = () => ({
  v: 2,
  st: 'away',
  n: 0, // how many there have been, this one included
  wait: 0, // times you come home before the next one turns up
  at: 0,
  age: 0,
  w: zero(),
  lead: null, // the way that is winning, so it does not change its mind every day
  hab: [],
  blades: {}, // which swords it has watched
  ate: {}, // who it has seen you eat
  spared: {},
  mood: 'glad',
  why: null,
  whom: null, // who it is missing
  trust: 2, // 0 to 10
  did: {}, // lessons, counted
  sk: { parry: 0, slip: 0, both: 0, heart: 0 },
  day: 0, // the day of the last lesson
  taught: 0, // a lesson since the last hunt
  no: 0, // times in a row you have told it not today
  hunts: 0, // hunts together
  fell: 0,
  saved: 0,
  both: 0,
  left: 0,
  sword: null, // its own, once it has found one
  cut: null, // what it calls its cut
  pride: [],
  news: [], // things it means to tell you about, in order
  said: {},
  on: null, // { day, id }: today's moment
  gift: null, // something it has put in your scarf for the next hunt
  past: [],
  told: {}, // what any of them has ever said, so that the next one starts with the rest
  you: null, // how much a kill costs you, lately. It has been watching
});
export function mend(k) {
  const o = obj(k),
    B = blank(),
    list = (L, T) => [...new Set((Array.isArray(L) ? L : []).filter((x) => typeof x === 'string' && (!T || T.includes(x))))];
  const r = {
    ...B,
    ...o,
    st: ['away', 'asking', 'here', 'done'].includes(o.st) ? o.st : 'away',
    w: { ...B.w, ...pick(nums(o.w), WAYS) },
    lead: WAYS.includes(o.lead) ? o.lead : null,
    hab: list(o.hab, HABITS).slice(-2),
    blades: nums(o.blades),
    ate: nums(o.ate),
    spared: nums(o.spared),
    mood: MOODS.includes(o.mood) ? o.mood : 'glad',
    whom: typeof o.whom === 'string' ? o.whom : null,
    did: nums(o.did),
    sk: { ...B.sk, ...pick(nums(o.sk), Object.keys(B.sk)) },
    sword: Object.hasOwn(SWORDS, o.sword) ? o.sword : null,
    cut: typeof o.cut === 'string' ? o.cut.slice(0, 40) : null,
    pride: list(o.pride).slice(-6),
    news: list(o.news).slice(-6),
    said: nums(o.said),
    told: nums(o.told),
    on: o.on && Number.isFinite(o.on.day) && typeof o.on.id === 'string' ? o.on : null,
    gift: Object.hasOwn(GIFTS, o.gift) ? o.gift : null,
    past: (Array.isArray(o.past) ? o.past : []).filter((q) => q && OUTCOMES.includes(q.way)).map(mendPast),
  };
  for (const f of ['n', 'wait', 'at', 'day', 'taught', 'no', 'hunts', 'fell', 'saved', 'both', 'left']) r[f] = num(o[f], B[f]);
  r.you = Number.isFinite(o.you) ? clamp(o.you, 0, 200) : null;
  r.trust = num(o.trust, B.trust, 0, 10);
  // it used to take nearly twice as long about it. Whoever was half way still is
  if (o.v !== 2 && Number.isFinite(o.at)) r.at *= READY / 22;
  r.v = 2;
  r.at = Math.min(r.at, 60);
  r.age = ageOf(r.at);
  if (r.st === 'here' && r.age >= 2 && !r.sword) r.sword = swordFor(r);
  return r;
}
const pick = (o, K) => Object.fromEntries(Object.entries(o).filter(([k]) => K.includes(k)));
const mendPast = (q) => ({
  ...q,
  name: typeof q.name === 'string' ? q.name : NAMES[0],
  style: WAYS.includes(q.style) ? q.style : 'quick',
  second: WAYS.includes(q.second) ? q.second : 'answer',
  sword: Object.hasOwn(SWORDS, q.sword) ? q.sword : 'bone',
  blade: Object.hasOwn(BLADES, q.blade) ? q.blade : 'drowned',
  hab: (Array.isArray(q.hab) ? q.hab : []).filter((h) => HABITS.includes(h)),
  ate: (Array.isArray(q.ate) ? q.ate : []).filter((h) => Object.keys(MASTERS).includes(h)),
  did: nums(q.did),
  met: num(q.met),
  beat: num(q.beat),
  day: num(q.day),
});

// ------------------------------------------------------------ who it is
export const ageOf = (at) => (at >= AGES[3] ? 3 : at >= AGES[2] ? 2 : at >= AGES[1] ? 1 : 0);
export const nameOf = (K) => NAMES[(Math.max(1, K.n) - 1) % NAMES.length];
const ranked = (w) => WAYS.slice().sort((a, b) => w[b] - w[a] || WAYS.indexOf(a) - WAYS.indexOf(b));
// how it fights. Until it has seen enough to have an opinion, it copies whatever is quickest
export const styleOf = (K) => K.lead || (Object.values(K.w).some((v) => v > 0.2) ? ranked(K.w)[0] : 'quick');
export const secondOf = (K) => ranked(K.w).find((k) => k !== styleOf(K));
export const bladeOf = (K) => Object.keys(K.blades).sort((a, b) => K.blades[b] - K.blades[a])[0] || 'drowned';
export const last = (K) => K.past[K.past.length - 1] || null;
const swordFor = (K) => Object.keys(SWORDS).find((s) => SWORDS[s].way === styleOf(K)) || 'bone';
// everything the duel, the stair and the rig need to know about somebody, living here or not
export const sum = (K) => ({
  name: nameOf(K),
  style: styleOf(K),
  second: secondOf(K),
  blade: bladeOf(K),
  sword: K.sword || swordFor(K),
  cut: K.cut || CUTS[styleOf(K)][0],
  hab: K.hab.slice(),
  did: { ...K.did },
  ate: Object.keys(K.ate)
    .sort((a, b) => K.ate[b] - K.ate[a])
    .slice(0, 3),
  kind: Object.keys(K.spared).length >= Object.keys(K.ate).length ? 1 : 0,
  hunts: K.hunts,
  trust: K.trust,
  n: K.n,
});

// ------------------------------------------------------------ watching you
// one hunt's worth of deeds, turned into how much of each way there was in it. About 1 of each is an ordinary hunt
export function watch(d, o = {}) {
  const g = (k) => d[k] || 0,
    k = Math.max(6, g('kill') + 2 * ((o.ate || 0) + (o.spared || 0))),
    m = (o.ate || 0) + (o.spared || 0);
  return {
    answer: clamp(g('parry') / k / 0.62, 0, 2.6),
    slip: clamp(g('slip') / k / 0.17, 0, 2.6),
    quick: clamp(o.time ? (6.2 * k) / o.time : 0.8, 0, 1.7) * (o.rush ? 1.5 : 1) * 0.95,
    trick: clamp(g('tech') / k / 1.25, 0, 2.6),
    hungry: clamp(g('eat') / k / 0.8, 0, 1.6) * 0.45 + (m ? (o.ate / m) * 1.05 : 0),
    gentle: (g('break') > 4 ? clamp(1 - g('eat') / g('break'), 0, 1) * 0.8 : 0) + (m ? (o.spared / m) * 1.45 : 0),
  };
}
// something it picked up that you did not mean to teach it. Each needs a good reason, and it only takes one at a time
export function habit(K, d, o, rnd) {
  const g = (k) => d[k] || 0,
    k = g('kill'),
    L = {
      fall: g('died') >= 2,
      early: g('blocked') >= 12,
      empty: g('empty') >= 7,
      chew: k > 14 && g('eat') / k > 0.95,
      sorry: (o.spared || 0) >= 3,
      leave: K.left >= 2 && o.how === 'left',
      show: g('streak') >= 9,
      limp: g('hurt') >= 480 && g('died') < 2,
      hat: (o.worn || 0) >= 3,
      fast: k > 20 && o.time > 0 && o.time / k < 4.4,
      bare: !!o.bare,
      wait: k > 14 && g('slip') / k < 0.05 && g('parry') / k > 1.05,
    };
  const c = HABITS.filter((h) => L[h] && !K.hab.includes(h) && !K.said['habit_' + h]);
  if (!c.length || rnd() > 0.7) return null;
  return c[(rnd() * c.length) | 0];
}
const since = (now, was) => {
  const o = {};
  for (const k in now) if (Number.isFinite(now[k])) o[k] = k === 'streak' ? now[k] : now[k] - (was[k] || 0);
  return o;
};
// how many hunts a player has been on, this one too
export const huntsOf = (led, run) =>
  D.get(led.deeds, 'hunt') + (run && run.deeds && !run.over && D.get(run.deeds, 'kill') ? 1 : 0);

// ------------------------------------------------------------ coming home
// c: { led, run (may be null), how: 'won' | 'rush' | 'left', day, student: what you did to the one on the stair, home: who lives here, worn, rnd }
// Returns true if anything about it changed.
export function home(K, c) {
  const { run, rnd } = c,
    N = huntsOf(c.led, run);
  let hunted = null;
  if (run && run.deeds) {
    const was = (run.kid && run.kid.was) || {},
      d = since(run.deeds, was.d || {}),
      t = (run.time || 0) - (was.t || 0),
      E = (run.eaten || []).slice(was.e || 0),
      S = (run.spared || []).slice(was.s || 0);
    if (D.get(d, 'kill') + D.get(d, 'died') + E.length + S.length > 0) {
      hunted = { d, t, E, S };
      run.kid = {
        ...(run.kid || {}),
        was: { d: { ...run.deeds }, t: run.time || 0, e: (run.eaten || []).length, s: (run.spared || []).length },
      };
    }
  }
  if (K.st === 'away' || K.st === 'done') {
    if (hunted && K.wait > 0) {
      K.wait--;
      if (K.st === 'done' && last(K)) last(K).day++;
    }
    // never in the first two hunts, and not while somebody else's story is still being told
    if (c.room === false) return !!hunted; // something else is new on the shore today
    if (N < 3 || K.wait > 0 || (!hunted && K.st === 'done')) return !!hunted;
    // eaten it once? somebody else comes, and they take longer about it
    if (c.student === 'eaten' && K.st === 'away' && N < 5) return !!hunted;
    const old = K.past;
    Object.assign(K, { ...blank(), n: K.n + 1, past: old, told: K.told, st: 'asking' });
    return true;
  }
  if (K.st === 'asking' || !hunted) return !!hunted;
  return grow(K, c, hunted);
}
function grow(K, c, { d, t, E, S }) {
  const { run, rnd } = c,
    kills = D.get(d, 'kill') + 6 * (E.length + S.length),
    with_ = !!(run.kid && run.kid.on),
    u = clamp(kills / 50, 0.25, 1.4), // a long hunt is worth more than a short one
    see = watch(d, { ate: E.length, spared: S.length, time: t, rush: run.rush });
  if (c.how === 'left' && !run.over) K.left++;
  if (D.get(d, 'kill') > 5) K.you = K.you == null ? cost(d, run.diff) : K.you * 0.55 + cost(d, run.diff) * 0.45;
  // what it saw, a little more clearly if it was there
  for (const k of WAYS) K.w[k] = K.w[k] * (1 - 0.24 * u) + see[k] * u * (with_ ? 1.15 : 1) * 0.5;
  const R = ranked(K.w);
  if (!K.lead || K.w[R[0]] > K.w[K.lead] * 1.12) K.lead = R[0];
  const b = (run.p && run.p.blade) || run.blade || 'drowned';
  K.blades[b] = (K.blades[b] || 0) + u;
  E.forEach((k) => (K.ate[k] = (K.ate[k] || 0) + 1));
  S.forEach((k) => (K.spared[k] = (K.spared[k] || 0) + 1));
  // time goes by. A little faster for somebody who is being paid attention to
  const was = K.age;
  K.at += u * (0.97 + (K.taught ? 0.22 : 0) + (with_ ? 0.25 : 0));
  K.taught = 0;
  K.age = ageOf(K.at);
  const tell = (id) => K.news.includes(id) || K.news.push(id);
  if (K.age > was) {
    tell('age' + K.age);
    if (K.age === 2) {
      K.sword = swordFor(K);
      tell('sword');
    }
    if (K.age === 3) tell('name');
  }
  // together
  const Q = run.kid || {};
  if (with_) {
    if (!Q.told) K.hunts++;
    Q.told = 1;
    K.trust += 0.8 + (Q.saved ? 0.4 : 0);
  }
  for (const f of ['fell', 'saved', 'both']) K[f] += Q[f] || 0;
  // what it did up there it can do down here
  for (const f of ['slip', 'parry']) K.sk[f] = Math.min(4, K.sk[f] + Math.min(0.5, 0.12 * (Q['n_' + f] || 0)));
  // whose fault is it if somebody who was teaching it is not there any more
  const gone = E.find((k) => (c.lost || []).includes(k));
  const h = habit(K, d, { how: c.how, ate: E.length, spared: S.length, worn: c.worn, time: t, bare: run.bare }, rnd);
  if (h) {
    K.hab = [...K.hab, h].slice(-2);
    tell('habit_' + h);
  }
  // how it is this morning
  K.why = null;
  const set = (m, w = null) => ((K.mood = m), (K.why = w));
  if (gone) {
    set('sulk', 'gone');
    K.whom = gone;
    K.trust -= 0.8;
  } else if (with_ && Q.fell >= 4) set('sore', 'fell');
  else if (with_ && Q.both) set('proud', 'both');
  else if (with_ && Q.first) set('proud', 'first');
  else if (with_ && Q.fell) set('sore', 'one');
  else if (with_) set('glad', 'came');
  else if (K.no >= 2 && K.age > 0) set('sulk', 'left');
  else if (D.get(d, 'died') >= 3) set('thinking', 'died');
  else {
    const L = K.age === 1 ? ['sulk', 'itchy', 'glad', 'thinking', 'proud'] : ['glad', 'thinking', 'itchy', 'proud'];
    set(L[(rnd() * L.length) | 0]);
  }
  for (const f of ['fell', 'saved', 'both', 'first', 'n_slip', 'n_parry']) delete Q[f];
  K.trust = clamp(K.trust, 0, 10);
  if (K.at >= READY && K.age === 3) tell('duel');
  // nobody asked. It is not going to make a fuss about it
  if (K.at >= LEAVES + (K.said.duel ? 3 : 0)) settle(K, 'own', 'never', c.day);
  return true;
}

// ------------------------------------------------------------ living here
export function accept(K, day) {
  K.st = 'here';
  K.mood = 'proud';
  K.why = 'stay';
  K.trust = 3;
  K.said.came = day;
  return K;
}
// what an answer does. fx: { trust, w: { way: n }, mood, pride, hab, gift, cut, heart }
export function apply(K, fx) {
  if (!fx) return K;
  if (fx.trust) K.trust = clamp(K.trust + fx.trust, 0, 10);
  for (const k in fx.w || {}) if (WAYS.includes(k)) K.w[k] += fx.w[k];
  if (fx.mood) ((K.mood = fx.mood), (K.why = fx.why || null));
  if (fx.pride) proud(K, fx.pride);
  if (fx.gift) K.gift = fx.gift;
  if (fx.cut) K.cut = fx.cut;
  if (fx.heart) K.sk.heart += fx.heart;
  if (fx.lose) K.hab = K.hab.filter((h) => h !== fx.lose);
  return K;
}
// things it keeps on a cloth. Six fit
export function proud(K, id) {
  if (!K.pride.includes(id)) K.pride = [...K.pride, id].slice(-6);
}
// what it puts in your scarf. About what anybody on the shore would give you
export const GIFTS = {
  shell: { name: 'A shell, slightly chewed', desc: '+10 health', max: 10 },
  string: { name: 'Some string, wound up', desc: 'One more art charge to start with', meter: 1 },
  tomato: { name: 'A tomato that fell off', desc: '+12 health', max: 12 },
  card: { name: 'A picture of a hill', desc: 'One more art charge to start with', meter: 1 },
};
export function unwrap(K, p) {
  const g = GIFTS[K.gift];
  K.gift = null;
  if (!g) return null;
  if (g.max) ((p.max += g.max), (p.hp += g.max));
  if (g.meter) p.meter = Math.min(p.meterMax, p.meter + g.meter);
  return g;
}

// ---- lessons. One a day counts; it will do more if you like, and learn nothing from them
export function lessonFor(K, c, rnd) {
  if (K.st !== 'here' || K.day === c.day || K.mood === 'sulk') return null;
  const L = [
    ['show', 0, 3],
    ['hit', 0, 1],
    ['catch', 0, 1],
    ['still', 0, 2],
    ['parry', 1, 3],
    ['both', 1, 3],
  ].filter(([k, a, b]) => K.age >= a && K.age <= b && k !== K.lastL && (k !== 'both' || K.hunts || K.age > 1));
  if (!L.length) return 'show';
  // the one it has done least, and nobody has to choose from a list
  const n = Math.min(...L.map(([k]) => K.did[k] || 0)),
    M = L.filter(([k]) => (K.did[k] || 0) === n);
  return M[(rnd() * M.length) | 0][0];
}
// r: { w: what you showed it, good: how well it went 0..1 }
export function learnt(K, id, day, r = {}) {
  const real = K.day !== day;
  if (!real) return false;
  K.day = day;
  K.lastL = id;
  K.taught = 1;
  K.did[id] = (K.did[id] || 0) + 1;
  K.trust = clamp(K.trust + 0.7, 0, 10);
  if (K.mood !== 'proud') ((K.mood = 'glad'), (K.why = 'lesson'));
  for (const k in r.w || {}) if (WAYS.includes(k)) K.w[k] += r.w[k];
  const S = K.sk,
    up = (k, n = 1) => (S[k] = Math.min(4, S[k] + n));
  if (id === 'parry') (up('parry'), (K.w.answer += 0.15));
  if (id === 'catch') (up('slip'), (K.w.slip += 0.15));
  if (id === 'both') up('both');
  if (id === 'hit') (up('heart'), proud(K, 'stone'));
  if (id === 'still') (up('heart', 0.5), (K.w.gentle += 0.12));
  if (!K.gift) K.gift = K.did[id] % 2 ? 'shell' : 'string';
  return true;
}
// ---- the stair
// does it want to come today? Decided once a day, so walking up and down does not change its mind
export function wants(K, day) {
  if (K.st !== 'here' || K.mood === 'sulk' || K.at < 1.4) return false;
  if (K.mood === 'sore' && K.age < 3) return false;
  const h = (day * 2654435761 + K.n * 97) >>> 0;
  return (h % 100) / 100 < [0.45, 0.5, 0.4, 0.45][K.age] + (K.mood === 'itchy' ? 0.4 : 0);
}
// you asked it. It is allowed to say no
export function willing(K) {
  if (K.st !== 'here') return 'gone';
  if (K.mood === 'sulk') return 'sulk';
  if (K.at < 0.6) return 'new';
  if (K.mood === 'sore' && K.age < 2) return 'sore';
  return 'yes';
}
export function answered(K, yes) {
  if (yes) K.no = 0;
  else {
    K.no++;
    K.trust = clamp(K.trust - 0.1, 0, 10);
  }
}
export function setOut(run) {
  run.kid = { ...(run.kid || {}), on: 1 };
}
// everything kidfight.js needs to know to put it in a fight
export const party = (K) => {
  const a = K.age,
    st = styleOf(K);
  return {
    name: nameOf(K),
    age: a,
    style: st,
    second: secondOf(K),
    hab: K.hab,
    dodge: clamp(0.34 + 0.09 * a + 0.05 * K.sk.slip + (st === 'slip' ? 0.14 : 0), 0, 0.88),
    parry: clamp(0.04 + 0.08 * a + 0.06 * K.sk.parry + (st === 'answer' ? 0.16 : 0), 0, 0.6),
    both: a >= 1 ? 1 : 0,
    tie: 1 + 0.08 * K.sk.both + 0.02 * K.trust,
    heart: K.sk.heart,
  };
};

// ------------------------------------------------------------ fighting it
const arc = (r, a) => ({ t: 'arc', r, a }),
  line = (len, w) => ({ t: 'line', len, w }),
  disc = (r) => ({ t: 'disc', r });
// The wrong cut: it goes past, looks finished, and then comes back from the side you had stopped watching. What it is made of is
// whatever sword you carried while it was looking. b: how hard
const WRONG = {
  drowned: (b) => [
    { pre: 0.36, shape: arc(3.1, 2.2), dmg: 11 * b, lunge: 1.8, rec: 0.34 },
    { pre: 0.16, shape: arc(3.5, 2.8), dmg: 14 * b, lunge: 1.2, flip: 1, rec: 0.85, wrong: 1 },
  ],
  needle: (b) => [
    { pre: 0.36, shape: line(6.4, 0.95), dmg: 11 * b, lunge: 1, rec: 0.34 },
    { pre: 0.16, shape: line(7.4, 1.1), dmg: 14 * b, lunge: 1.6, rec: 0.85, wrong: 1 },
  ],
  penance: (b) => [
    { pre: 0.55, shape: disc(2.8), dmg: 14 * b, lunge: 1, rec: 0.42 },
    { pre: 0.3, shape: disc(3.4), dmg: 17 * b, rec: 1.0, wrong: 1 },
  ],
  pair: (b) => [
    { pre: 0.3, shape: arc(2.9, 2.0), dmg: 7 * b, lunge: 1.6, rec: 0.02 },
    { pre: 0.08, shape: arc(2.9, 2.0), dmg: 7 * b, lunge: 1, flip: 1, rec: 0.3 },
    { pre: 0.14, shape: arc(3.4, 3.0), dmg: 13 * b, lunge: 1.4, rec: 0.85, wrong: 1 },
  ],
  wick: (b) => [
    { pre: 0.36, shape: arc(3.0, 2.2), dmg: 10 * b, lunge: 1.6, rec: 0.3 },
    { pre: 0.2, proj: { n: 3, speed: 7.4, spread: 0.6 }, dmg: 9 * b, rec: 0.85, wrong: 1 },
  ],
  stub: (b) => [
    { pre: 0.32, shape: arc(2.4, 2.0), dmg: 8 * b, lunge: 1.6, rec: 0.26 },
    { pre: 0.14, shape: arc(3.0, 2.2), dmg: 10 * b, lunge: 1.2, flip: 1, rec: 0.26 },
    { pre: 0.2, shape: arc(3.8, 2.6), dmg: 14 * b, lunge: 1, rec: 0.9, wrong: 1 },
  ],
  // the five found on a longer climb (widedata.js)
  oar: (b) => [
    { pre: 0.42, shape: arc(3.7, 3.4), dmg: 11 * b, lunge: 1.2, rec: 0.34 },
    { pre: 0.2, shape: arc(3.7, 3.6), dmg: 14 * b, lunge: 1.2, flip: 1, rec: 0.95, wrong: 1 },
  ],
  clapper: (b) => [
    { pre: 0.46, shape: disc(3.1), dmg: 9 * b, rec: 0.2 },
    { pre: 0.2, shape: disc(3.3), dmg: 9 * b, rec: 0.3 },
    { pre: 0.26, shape: line(5.6, 1.5), dmg: 14 * b, rec: 1.0, wrong: 1 },
  ],
  reply: (b) => [
    { pre: 0.32, shape: line(4.6, 0.8), dmg: 9 * b, lunge: 1.2, rec: 0.3 },
    { pre: 0.14, shape: line(6.8, 0.8), dmg: 13 * b, lunge: 1.8, rec: 0.8, wrong: 1 },
  ],
  question: (b) => [
    { pre: 0.36, shape: arc(4.0, 1.3), dmg: 9 * b, lunge: 0.8, rec: 0.3 },
    { pre: 0.18, shape: arc(2.9, 4.6), dmg: 14 * b, lunge: 1.4, flip: 1, rec: 0.9, wrong: 1 },
  ],
  after: (b) => [
    { pre: 0.34, shape: arc(3.2, 2.5), dmg: 10 * b, lunge: 1.6, rec: 0.62 },
    { pre: 0.12, shape: arc(3.4, 2.7), dmg: 14 * b, rec: 0.9, wrong: 1 },
  ],
};
// and what it made of the rest of you
const HOW = {
  answer: (b) => [
    { range: 5, steps: [{ pre: 0.62, shape: arc(3.6, 2.6), dmg: 15 * b, lunge: 1.2, big: 1.5, rec: 0.9 }] },
    { range: 6, greed: 1, steps: [{ pre: 0.34, shape: disc(3), red: 1, dmg: 15 * b, rec: 0.9 }] },
  ],
  slip: (b) => [
    {
      range: 9,
      steps: [
        { pre: 0.38, shape: line(7.4, 1.2), charge: 1, dmg: 11 * b, rec: 0.16 },
        { pre: 0.24, shape: line(7.4, 1.2), charge: 1, dmg: 11 * b, rec: 0.85 },
      ],
    },
    { range: 10, w: 0.7, steps: [{ pre: 0.42, shape: line(8, 1.3), charge: 1, red: 1, dmg: 14 * b, rec: 1 }] },
  ],
  quick: (b) => [
    {
      range: 5,
      w: 1.2,
      steps: [
        { pre: 0.28, shape: arc(2.9, 2.1), dmg: 8 * b, lunge: 1.8, rec: 0.02 },
        { pre: 0.1, shape: arc(2.9, 2.1), dmg: 8 * b, lunge: 1.3, flip: 1, rec: 0.02 },
        { pre: 0.1, shape: arc(2.9, 2.1), dmg: 8 * b, lunge: 1.3, rec: 0.75 },
      ],
    },
    { range: 9, steps: [{ pre: 0.4, shape: disc(2.4), leap: 1, dmg: 12 * b, rec: 0.7 }] },
  ],
  trick: (b) => [
    { range: 12, steps: [{ pre: 0.44, proj: { n: 3, speed: 7.6, spread: 0.55 }, dmg: 9 * b, rec: 0.7 }] },
    { range: 11, w: 0.8, steps: [{ pre: 0.52, ring: { v: 5.6, max: 9 }, dmg: 10 * b, rec: 0.9 }] },
  ],
  hungry: (b) => [
    { range: 9, steps: [{ pre: 0.44, shape: disc(2.5), leap: 1, red: 1, dmg: 14 * b, rec: 0.95 }] },
    {
      range: 4.6,
      steps: [
        { pre: 0.3, shape: arc(2.7, 1.6), dmg: 9 * b, lunge: 1.8, rec: 0.05 },
        { pre: 0.36, shape: arc(2.7, 1.6), dmg: 12 * b, lunge: 1.4, rec: 0.8 },
      ],
    },
  ],
  gentle: (b) => [
    { range: 6, steps: [{ pre: 0.85, shape: arc(3.8, 2.8), dmg: 13 * b, lunge: 1, big: 2, rec: 1.1 }] },
    { range: 7, w: 0.8, steps: [{ pre: 0.5, shape: line(6.4, 1.6), dmg: 10 * b, lunge: 1, rec: 0.9 }] },
  ],
};
const PLAIN_ = ['shape', 'pre', 'rec', 'dmg', 'red', 'flip', 'lunge', 'charge', 'leap', 'ring', 'proj', 'big'];
// q: a sum(). Everything it does up there comes from down here
// b: how hard. Down on the sand it is everything you have against everything it has, and either of you may win
export const PROPER = { hp: 1150, post: 300, b: 1.32 };
export function duelDef(q, hp = PROPER.hp, post = PROPER.post, b = PROPER.b) {
  const W = WRONG[q.blade] || WRONG.drowned,
    M = masterWords(q),
    S = [
      { range: 7, w: 1.5, cut: 1, steps: W(b) },
      ...HOW[q.style](b),
      { ...HOW[q.second](b)[0], w: 0.7 },
      // the second lesson: the same cut, three times over, wrong in a new place each time
      { p: 2, range: 7.5, w: 1.6, cut: 1, steps: [...W(b * 0.85), { pre: 0.4, shape: disc(3), red: 1, dmg: 15 * b, rec: 1 }] },
    ];
  // it was watching when you ate them, and it kept one thing each
  for (const k of q.ate.slice(0, 2)) {
    const s =
      MASTERS[k] &&
      MASTERS[k].strings.find((x) => !x.opener && !x.greed && x.steps.length > 1 && x.steps.every((z) => Object.keys(z).every((f) => PLAIN_.includes(f)))); // prettier-ignore
    if (s) S.push({ ...s, p: 2, w: 0.8, from: k, steps: s.steps.map((z) => ({ ...z, dmg: Math.min(z.dmg, 13) * b, lunge: z.lunge && Math.min(z.lunge, 3) })) }); // prettier-ignore
  }
  return {
    ...M,
    hp,
    post: q.hab.includes('early') ? post * 1.15 : post,
    speed: { slip: 4.9, quick: 4.6, gentle: 3.5, answer: 3.7 }[q.style] || 4.1,
    r: 0.6,
    keep: { needle: 4, wick: 4.6 }[q.blade] || (q.style === 'trick' ? 4.8 : 3.1),
    cd: q.hab.includes('fast') ? [0.25, 0.6] : q.hab.includes('wait') ? [0.6, 1.2] : [0.4, 0.9],
    strings: S,
  };
}
// ---- what became of it
// what it would like, if anybody asked
export const wish = (K) => {
  const s = styleOf(K);
  if (K.trust < 3.2) return 'road';
  if (s === 'gentle') return K.sk.heart >= 2 || !Object.keys(K.ate).length ? 'garden' : 'school';
  if (s === 'answer') return K.trust >= 6 ? 'school' : 'seat';
  return s === 'slip' || s === 'trick' ? 'road' : 'seat';
};
// what you may say to it afterwards. how: 'won' | 'lost' (you did)
export function endings(K, how) {
  const w = wish(K);
  if (how === 'lost') return ['seat', ...(w === 'seat' ? ['road'] : [w])];
  const L = ['seat', w === 'seat' ? 'road' : w];
  if (!L.includes('school') && K.trust >= 4) L.push('school');
  return [...L, 'eaten'];
}
export function settle(K, way, how, day = 0) {
  K.past = [...K.past, { ...sum(K), way, how, day: 0, at: day, met: 0, beat: 0 }].slice(-6);
  const past = K.past,
    n = K.n;
  Object.assign(K, { ...blank(), st: 'done', n, past, told: K.told, wait: 3 });
  return last(K);
}

// ------------------------------------------------------------ up on the stair, afterwards
// Its places in the tables of masters, arts and lessons. They do not enumerate, so nothing that lists masters has to know about it.
const hide = (T, k, v) => Object.defineProperty(T, k, { value: v, writable: true, configurable: true, enumerable: false });
export const SEATFLOOR = 3;
const NOBODY_ = {
  name: NAMES[0],
  style: 'quick',
  second: 'answer',
  blade: 'drowned',
  sword: 'saw',
  cut: CUTS.quick[0],
  hab: [],
  did: {},
  ate: [],
  kind: 1,
  hunts: 0,
  trust: 3,
  n: 1,
  way: 'seat',
  met: 0,
  beat: 0,
};
export const seated = (K) => [...K.past].reverse().find((q) => q.way === 'seat' || q.way === 'own') || null;
// makes MASTERS.kid be this one
// proper: the last duel, down on the sand. Without it, it is up there and somebody's landlord
// like: how good you are, 0 to 1. It learned everything it knows from you, so that is how good it is
// what each of them took out of you, as it would have been in open water
export const cost = (d, diff) => num(d.hurt) / Math.max(12, num(d.kill)) / (DIFFS[diff] || DIFFS.swim).dmg;
export const likeYou = (K, d = {}) => clamp((30 - (K.you ?? cost(d))) / 24, 0, 1);
export const foeDef = (q) => {
  if (!q.proper) return duelDef({ ...NOBODY_, ...q }, 960, 250, 0.98);
  const u = num(q.like, 1, 0, 1);
  return duelDef(
    { ...NOBODY_, ...q },
    PROPER.hp * (0.62 + 0.38 * u),
    PROPER.post * (0.7 + 0.3 * u),
    PROPER.b * (0.55 + 0.45 * u),
  );
};
export function install(q) {
  hide(MASTERS, 'kid', foeDef(q));
  return MASTERS.kid;
}
install(NOBODY_);
hide(TECHS, 'kid', STAGES.tech);
hide(LESSONS, 'kid', STAGES.lesson);
HEARD.first.kid = STAGES.after;
// a new hunt: is it up there today?
export function seat(run, K, rnd) {
  const q = seated(K);
  if (!q || run.rush || !run.seats) return false;
  install(q);
  if (q.met && rnd() > 0.38) return false;
  run.seats = run.seats.slice();
  run.seats[SEATFLOOR] = 'kid';
  return true;
}
// it has been fought, up there
export function metUp(K, eat) {
  const q = seated(K);
  if (!q) return;
  q.met++;
  q.beat = eat ? 2 : 1;
  install(q);
}
// what an old student sends, on some days, if it is that sort
export const parcelDue = (K, day) => {
  const q = last(K) && [...K.past].reverse().find((x) => ['road', 'garden', 'school'].includes(x.way));
  return q && day - (K.post || q.at) >= 3 ? q : null;
};
export { WAYNAME };
