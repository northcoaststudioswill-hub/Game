// The shape of the whole game, first launch to last ending, and the one thing worth doing next. Rules only: no DOM, no three.js.
// The words are in taletalk.js, the people in talepeople.js, and taleplay.js puts all of it on the page.
//
// It is led.tale (see blank). A chapter is open once you have been told its question and shut once it is answered. The six down the
// middle come in order. The coast, the step and the student hang off the side, and can be done whenever they can be done.
import * as D from './deeds.js';
import { FLOORS, MASTERS, SEATS } from './data.js';
import { TIDES, MAXTIDE } from './tides.js';
import { CLUES, NEED } from './below.js';
import { READY } from './kid.js';
import { PAGES, SAND, HALF, HELP, WAS, LAST } from './taletalk.js';
import * as P from './talepeople.js';
import { wanted } from './liverules.js';
const has = Object.hasOwn,
  obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}),
  nums = (o) => Object.fromEntries(Object.entries(obj(o)).filter(([, v]) => Number.isFinite(v))),
  n0 = (v) => (Number.isFinite(v) ? Math.max(0, v) : 0);

// is there anything above the chair yet? Whoever builds it may simply say so
export const ABOVE = { here: () => true }; // there is: upper*.js. (A test can say otherwise)

// ---------------------------------------------------------------- the order of everything
//   q       what the player is wondering while it is open
//   opens   c, T => may it begin? c is facts() below, T is led.tale
//   shuts   for the ones at the side: is it answered? One in the middle is answered when a later one opens
//   shore   what it leaves on the sand, for good      stair   what is different on the way up, while it is the newest one open
//   tune    what the shore plays from here on
// To move something, move its line. test/tale.mjs walks this in every order there is.
export const CHAPTERS = [
  { id: 'bite', name: 'An Appetite', q: 'What was she doing there?', opens: () => true, shore: 'sand', tune: 'shore' },
  { id: 'student', name: 'Somebody’s Student', q: 'Who had the whistle?', opens: (c) => c.homes >= 2, shore: 'stick', stair: 'ask' },
  { id: 'chair', name: 'Up, Up, Up', q: 'What happened to her?', opens: (c) => c.traces >= 3 || c.floor >= 4, shore: 'sandals', stair: 'sandals' },
  { id: 'water', name: 'High Water', q: 'Why are you still hungry?', opens: (c) => c.ended, shore: 'tideline', stair: 'kelp', tune: 'shore2' },
  { id: 'raft', side: 1, name: 'Along', q: 'What has been following you?', opens: (c) => c.ended && c.road.seen, shuts: (c) => c.road.done, shore: 'scarf', stair: 'scarf' },
  { id: 'step', side: 1, name: 'Under', q: 'Who is knocking?', opens: (c) => c.ended && c.step.seen, shuts: (c) => c.step.done, shore: 'hats', stair: 'hats' },
  { id: 'kid', side: 1, name: 'After You', q: 'Who comes after you?', opens: (c) => c.kid.st === 'here' || c.kid.past > 0, shuts: (c) => c.kid.past > 0, shore: 'stickup', stair: 'stick' },
  { id: 'night', name: 'Everybody at Once', q: 'Which door?', opens: (c, T) => sides(T) >= 2 || (sides(T) === 1 && c.homes - lastShut(T) >= PATIENCE), shore: 'lights', stair: 'lights', tune: 'shore3' },
  { id: 'door', name: 'Behind the Chair', q: 'What was she so frightened of?', opens: (c, T) => c.above && (c.pell.done || c.homes - T.open.night >= 2), shore: 'climb', stair: 'lights' },
  { id: 'after', name: 'Only a Door', q: '', opens: (c, T) => (c.above ? T.open.door != null && !!T.top : c.pell.done), shore: 'two', stair: 'lights', tune: 'shore3' },
]; // prettier-ignore
export const CH = Object.fromEntries(CHAPTERS.map((s) => [s.id, s]));
export const SPINE = CHAPTERS.filter((s) => !s.side),
  SIDES = CHAPTERS.filter((s) => s.side).map((s) => s.id),
  PATIENCE = 3; // with one of the three answered, how many times you come home before the story stops waiting for the third
export const sides = (T) => SIDES.filter((k) => T.shut[k] != null).length;
const lastShut = (T) => Math.max(0, ...SIDES.map((k) => T.shut[k] ?? 0));
// which of the ones down the middle you are in
export const now = (T) => [...SPINE].reverse().find((s) => T.open[s.id] != null) || SPINE[0];
// how far along: 0 at the start, 3 after a first ending, 4 with one of the side ones answered, 5 the night, 6 the door, 7 after it all
const RANK = { bite: 0, student: 1, chair: 2, water: 3, night: 5, door: 6, after: 7 };
export const rank = (T) => {
  const r = RANK[now(T).id];
  return r === 3 && sides(T) ? 4 : r;
};

// ---------------------------------------------------------------- what is kept
export const blank = () => ({
  v: 1,
  open: { bite: 0 }, // chapter: which homecoming it opened at
  shut: {},
  trace: {}, // floor: which master told you about her
  arc: {}, // talepeople.js
  bag: [], // things you have been asked to carry
  day: 0, // the last day somebody told you a part of their story, and how many that day
  told: 0,
  still: 0, // times home since anything moved
  sig: '',
  at: 0, // when you were last here, by the clock on the wall
  top: 0, // you have been through the door
  twice: 0,
  how: null,
  free: 0,
  pend: null, // a page somebody walked out of half way: it is told again, from the top
});
export function mend(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const b = blank(),
    T = { ...b, ...o };
  for (const k of ['open', 'shut']) T[k] = Object.fromEntries(Object.entries(nums(o[k])).filter(([id]) => has(CH, id)));
  T.open.bite = T.open.bite ?? 0;
  T.trace = Object.fromEntries(Object.entries(obj(o.trace)).filter(([f, k]) => SEATS[f] && has(MASTERS, k)));
  T.arc = P.mend(o.arc);
  T.bag = P.mendBag(o.bag, T.arc);
  for (const k of ['day', 'told', 'still', 'at', 'top', 'twice', 'free']) T[k] = n0(o[k]);
  T.sig = typeof o.sig === 'string' ? o.sig : '';
  T.how = typeof o.how === 'string' ? o.how.slice(0, 20) : null;
  T.pend = o.pend && has(CH, o.pend.id) && ['open', 'shut'].includes(o.pend.what) ? { id: o.pend.id, what: o.pend.what } : null;
  return T;
}
// somebody who has been playing since before there was a story: what they have plainly done is done, and nobody makes a fuss of it
export function begin(c) {
  const T = blank(),
    h = c.homes;
  if (c.hunts < 2) return T;
  const upto = c.ended ? 3 : c.floor >= 4 ? 2 : 0;
  SPINE.slice(0, upto).forEach((s) => ((T.open[s.id] = h), (T.shut[s.id] = h)));
  if (!upto) return T;
  if (!c.ended) delete T.shut[SPINE[upto - 1].id];
  if (c.ended)
    for (const k of SIDES)
      if (CH[k].opens(c, T)) {
        T.open[k] = h;
        if (CH[k].shuts(c)) T.shut[k] = h;
      }
  return T;
}

// ---------------------------------------------------------------- how things stand
// o: { led, ends, homes: who lives on the shore, has: (id) => is it out yet (unfold.js), run: the hunt that is half done, if any }
export function facts(o) {
  const led = o.led || {},
    e = o.ends || {},
    t = led.tide || {},
    K = led.kid || {},
    T = led.tale || {},
    d = led.deeds || {},
    is = o.has || (() => true),
    past = (K.past || []).length,
    heard = CLUES.filter((k) => (t.heard || {})[k]).length,
    ended = !!(e.eater || e.school || e.between || e.supper || e.tide);
  const c = {
    led,
    T,
    ends: e,
    homes: o.n ?? ((led.pace || {}).homes || 0),
    hunts: D.get(d, 'hunt'),
    floor: Math.max(D.get(d, 'floor') - (Object.keys(led.m || {}).length ? 0 : 1), 0, ended ? 5 : 0),
    ended,
    home: o.homes || [],
    has: is,
    run: o.run || null,
    by: (led.grow || {}).by || null,
    last: (led.grow || {}).last || null,
    diff: o.diff || 'swim',
    traces: Object.keys(T.trace || {}).length,
    road: { seen: is('road') || !!(led.road || {}).n || !!e.tide, done: !!e.tide },
    step: {
      seen: (is('clues') && heard > 0) || !!t.open || !!t.below,
      heard,
      ready: is('clues') && ended && heard >= NEED,
      open: !!t.open,
      done: (t.below || 0) > 0 || !!e.supper,
    },
    kid: {
      st: K.st || 'away',
      at: K.at || 0,
      age: K.age || 0,
      no: !!(K.said || {}).asked,
      past,
      taught: !!K.taught,
      last: past ? K.past[past - 1] : null,
    },
    tide: { best: t.best || 0, set: t.set || 0, done: t.done || 0, out: is('tides') },
    above: !!ABOVE.here(),
    // what the light on the rocks is waiting for, if there is one (liverules.js)
    light: is('llight') && led.live && led.live.light && !led.live.light.up ? (wanted(led.live) || { id: null }).id : null,
  };
  c.rank = T.open ? rank(T) : 0;
  c.day = o.day ?? 0;
  c.met = o.met || (() => true);
  c.pell = { n: (led.pell || {}).n || 0, ...P.pellState(T, c) };
  return c;
}

// ---------------------------------------------------------------- turning a page
// what is waiting to be told, at a homecoming: { id, what: 'open' | 'shut' }, or null
export function due(T, c) {
  for (const k of SIDES) if (T.shut[k] == null && (T.open[k] != null || CH[k].opens(c, T)) && CH[k].shuts(c)) return { id: k, what: 'shut' };
  // there was nothing behind the chair when you finished, and now there is
  if (c.above && T.open.after != null && T.open.door == null) return { id: 'door', what: 'open' };
  const at = SPINE.indexOf(now(T));
  for (let i = SPINE.length - 1; i > at; i--) {
    const s = SPINE[i];
    // nobody skips the night, or the door
    if (i > at + 1 && RANK[s.id] > 3 && !(s.id === 'after' && !c.above && now(T).id === 'night')) continue;
    if (s.opens(c, T)) return { id: s.id, what: 'open' };
  }
  return null;
} // prettier-ignore
// what unfold.js calls it
export const step = (T, q) => (q ? q.id + (q.id === 'after' && T.twice ? '2' : '') : null);
// it has been told
export function turn(T, q, c) {
  if (!q) return T;
  if (q.what === 'shut') {
    T.open[q.id] = T.open[q.id] ?? c.homes;
    T.shut[q.id] = c.homes;
  } else {
    if (q.id === 'door' && T.open.after != null) {
      delete T.open.after;
      T.twice = 1; // you will have to finish again. Nobody minds
    }
    for (const s of SPINE) {
      if (s.id === q.id) break;
      if (s.id === 'door' && !c.above) continue;
      T.open[s.id] = T.open[s.id] ?? c.homes;
      T.shut[s.id] = T.shut[s.id] ?? c.homes;
    }
    T.open[q.id] = c.homes;
  }
  T.still = 0;
  return T;
}
// the side ones begin by themselves, the day there is something to see. Gives back the first that did
export function wake(T, c) {
  let got = null;
  for (const k of SIDES)
    if (T.open[k] == null && CH[k].opens(c, T)) {
      T.open[k] = c.homes;
      got = got || k;
    }
  return got;
}
// the cards for it: [[picture, line], ...]
export const page = (T, q, c) => PAGES[q.id](c, T).filter(Boolean);

// the first time a floor's master sees you while you are asking after her
export function asked(T, c, f, k) {
  if (T.open.student == null || T.shut.student != null || T.trace[f] || f > 3 || !SEATS[f] || !SEATS[f].includes(k)) return null;
  T.trace[f] = k;
  return P.TRACE[k];
}
// every time you come home
export function home(T, c, when = 0) {
  const sig = [c.floor, c.traces, Object.keys(c.ends).length, Object.keys(T.shut).length, c.step.heard, c.step.open ? 1 : 0, Math.floor(c.kid.at / 4), c.kid.past, c.tide.best, P.moved(T)].join(); // prettier-ignore
  T.still = sig === T.sig ? T.still + 1 : 0;
  T.sig = sig;
  if (when) T.at = when;
  return T;
}

// ---------------------------------------------------------------- what is worth doing now
// One answer, always one that can be done today. at: the thing on the shore it is about (shore.js ids)
const inHunt = (c) => c.run && !c.run.below && !c.run.ring && !c.run.rush;
const NEXT = [
  // part of the way along the coast, and it is the coast that matters
  { id: 'cont', at: 'raft', if: (c, T) => inHunt(c) && c.run.road && now(T).id === 'water' && !c.road.done },
  { id: 'up', at: 'stair', if: (c, T) => now(T).id === 'bite' },
  { id: 'ask', at: 'stair', if: (c, T) => now(T).id === 'student' },
  { id: 'top', at: 'stair', if: (c, T) => now(T).id === 'chair' },
  // after a first ending. Whatever is nearest to being finished, and never the same one if there is nothing to be done about it today
  { id: 'duel', at: 'kid', if: (c, T) => side(c, T) && c.kid.st === 'here' && c.kid.at >= READY && c.kid.age === 3 },
  { id: 'cold', at: 'kid', if: (c, T) => side(c, T) && c.kid.st === 'asking' && !c.kid.no },
  { id: 'under', at: 'understep', if: (c, T) => side(c, T) && c.step.open && !c.step.done },
  { id: 'knock', at: 'stair', if: (c, T) => side(c, T) && c.step.ready && !c.step.open && !c.step.done },
  { id: 'along', at: 'raft', if: (c, T) => side(c, T) && c.road.seen && !c.road.done },
  { id: 'listen', at: 'stair', if: (c, T) => side(c, T) && !c.step.done && c.step.seen && !c.step.ready },
  { id: 'teach', at: 'kid', if: (c, T) => side(c, T) && c.kid.st === 'here' && !c.kid.taught },
  { id: 'grow', at: 'stair', if: (c, T) => side(c, T) && c.kid.st === 'here' },
  { id: 'again', at: 'stair', if: (c, T) => side(c, T) },
  { id: 'pell', at: 'pell', if: (c, T) => now(T).id === 'night' && !c.pell.done },
  { id: 'door', at: 'stair', if: (c, T) => now(T).id === 'door' },
];
const side = (c, T) => now(T).id === 'water';
// nothing is left that has to be done. These are only things that are there, one a day, and only the ones that are
export const FREE = [
  { id: 'f_kid', at: 'kid', if: (c) => c.kid.st === 'asking' || (c.kid.st === 'here' && c.kid.at >= READY) },
  { id: 'f_raft', at: 'raft', if: (c) => c.road.seen && !c.road.done },
  { id: 'f_step', at: 'understep', if: (c) => c.step.open && !c.step.done },
  { id: 'f_arc', at: (c, T) => P.anyone(T, c), if: (c, T) => !!P.anyone(T, c) },
  { id: 'f_bag', at: 'stair', if: (c, T) => T.bag.length > 0 },
  { id: 'f_light', at: (c) => (c.light === 'lit' ? 'light' : 'stair'), if: (c) => c.light != null },
  { id: 'f_tide', at: 'water', if: (c) => c.tide.out && c.tide.best > c.tide.done && c.tide.done < MAXTIDE },
  { id: 'f_school', at: 'stair', if: (c) => !c.ends.school },
  { id: 'f_eater', at: 'stair', if: (c) => !c.ends.eater },
  { id: 'f_pell', at: 'pell', if: (c, T) => rank(T) >= 5 },
  { id: 'f_sit', at: (c) => c.home[c.homes % c.home.length], if: (c) => c.home.length > 0 },
  { id: 'f_none', at: 'stair', if: () => true },
];
export function next(T, c) {
  const val = (v) => (typeof v === 'function' ? v(c, T) : v);
  let q = NEXT.find((s) => s.if(c, T));
  if (!q) {
    // one that is there today, going round, so that no two days say the same if they need not
    const L = FREE.filter((s) => s.if(c, T)),
      M = L.length > 1 ? L.filter((s) => s.id !== 'f_none') : L;
    q = M[c.homes % M.length];
  }
  const w = SAND[q.id](c, T),
    // a hunt half done keeps, and it is nearly always the way to whatever this is
    half = inHunt(c) && !c.run.road && HALF[q.id] != null;
  return { id: q.id, at: val(q.at), mark: w[0], say: half ? HALF.at(c) + HALF[q.id] : w[1], yours: now(T).id === 'after' };
}
// everything the sand has to say, when you stop and read it: never more than three lines
export function read(T, c) {
  const q = next(T, c),
    L = [q.say],
    h = T.still >= 3 && now(T).id !== 'after' ? help(T, c) : null,
    b = T.bag[0];
  if (h) L.push(h);
  if (b) L.push(P.still(b, T));
  return { ...q, lines: L.slice(0, 3) };
}
// somebody who is not getting anywhere. What keeps sending them home, and after that, that the water can be lower
export function help(T, c) {
  if (T.still >= 5 && c.diff !== 'tide' && T.still % 2) return HELP.post;
  return (c.by && HELP[c.by]) || HELP.any[T.still % HELP.any.length];
}
export const LONG = 9 * 864e5; // how long is a while
export const away = (T, when) => T.at > 0 && when - T.at > LONG;
// where you were, for somebody who has been gone a while. Three or four lines, the last of them what to do
export const were = (T, c) => [...WAS(c, T, now(T)), next(T, c).say];

// ---------------------------------------------------------------- for whoever makes the last ending. See DESIGN.md
export function finale(T, c, save = () => {}) {
  const m = c.led.m || {},
    K = Object.keys(MASTERS).filter((k) => k !== 'kid'),
    gone = K.filter((k) => (m[k] || {}).ate && !c.home.includes(k)),
    L = c.kid.last,
    f = {
      ready: T.open.door != null,
      brings: { scarf: c.road.done, words: c.step.done, pupil: !!L && L.way !== 'eaten' },
      words: c.step.done ? 'We will go through together' : null,
      order: SIDES.filter((k) => T.shut[k] != null).sort((a, b) => T.shut[a] - T.shut[b]),
      home: c.home.slice(),
      gone,
      pell: P.endOf(T, 'pell'),
      kid: L ? { name: L.name, way: L.way } : null,
      nobody: c.step.done,
      first: c.home.includes('first') ? 'home' : gone.includes('first') ? 'gone' : null,
      kind: gone.length >= 5 ? 'fed' : gone.length <= 1 ? 'kept' : 'both',
      tune: 'uplast',
      done(how) {
        if (T.top) return;
        T.top = 1;
        T.how = typeof how === 'string' ? how.slice(0, 20) : 'through';
        save(T);
      },
    };
  f.say = LAST(f);
  return f;
}
// anything that names a tide or a trial should be able to
export const tideName = (n) => (TIDES[n - 1] ? TIDES[n - 1].name.toLowerCase() : 'slack water');
