// The second half of the stair: where you are on it, who is in each room, what they know about you, and how it can end. No DOM, so bots
// can climb it. Everything about one climb is run.upper, and everything that lasts is led.upper.
//   run.upper  v, f (0 to 2: which floor), seats (three masters), fates ({ clay: 'ate' }), met (who has been explained), from ('chair'
//              if you came up the short way), won (the Joiner has put his hammer down), end (which ending has begun)
//   led.upper  v, up (times you have moved the chair), top (highest you have been, 1 to 3), ends ({ more, landing, bottom }), dust
//              (you have looked at what came down the stair), met (creatures), day and made (what the Joiner has built on the shore)
import { UPSEATS, UPPER, UPFOLK } from './upperdata.js';
import { MASTERS } from './data.js';
import { land } from './roadsim.js';
import { TRAITS, claim } from './run.js';
import { has, habit } from './tides.js';
export const UPROOMS = 3; // and then somebody
export const UPFLOORS = [
  { id: 'wheel', name: 'The Slow Wheel' },
  { id: 'glass', name: 'The Forcing House' },
  { id: 'boards', name: 'The Unfinished Stair' },
];
export const LAW = {
  wheel: 'The floor goes round',
  glass: 'Things grow where blows land. Hide behind them. Cut them down',
  boards: 'It is still being built. Keep up',
};
// how much everybody up here brings, on the same scale as the floors below (the one in the chair is 4)
export const DEPTH = [4.8, 5.4, 6.0];
const FALL = [5.0, 5.4, 5.8];

// ================================================================ who is in each room
// Written out by hand, because it matters who stands next to whom. A Tock is only frightening in company; clay wants somebody to
// knock into it; a Hinge wants somebody who makes you jump. n: earliest room it turns up in
const W = [
  [
    { w: ['top'], n: 0, first: 'top' },
    { w: ['daub', 'skit'], n: 0, first: 'daub' },
    { w: ['top', 'top'], n: 1 },
    { w: ['tock', 'skit', 'skit'], n: 1, first: 'tock' },
    { w: ['daub', 'top'], n: 1 },
    { w: ['skit', 'spear', 'skit'], n: 0 },
    { w: ['daub', 'spear', 'skit'], n: 1 },
    { w: ['tock', 'spear', 'spear'], n: 1 },
    { w: ['tock', 'top', 'spear'], n: 2 },
    { w: ['daub', 'top', 'clam'], n: 2 },
    { w: ['tock', 'daub', 'top'], n: 2 },
    { w: ['top', 'top', 'jelly'], n: 2 },
  ],
  [
    { w: ['pod'], n: 0, first: 'pod' },
    { w: ['snip'], n: 0, first: 'snip' },
    { w: ['nod', 'skit'], n: 0, first: 'nod' },
    { w: ['snip', 'jelly', 'jelly'], n: 1 }, // something to hide behind, and a reason to
    { w: ['pod', 'snip'], n: 1 },
    { w: ['nod', 'snip'], n: 1 },
    { w: ['nod', 'jelly', 'pod'], n: 2 },
    { w: ['pod', 'pod'], n: 2 },
    { w: ['snip', 'snip', 'spear'], n: 2 },
    { w: ['nod', 'nod', 'pip', 'pip'], n: 2 },
    { w: ['eel', 'snip', 'jelly'], n: 1 }, // and one that will run into them
    { w: ['pod', 'spear', 'spear'], n: 1 },
  ],
  [
    { w: ['draft'], n: 0, first: 'draft' },
    { w: ['plumb', 'skit'], n: 0, first: 'plumb' },
    { w: ['hinge'], n: 0, first: 'hinge' },
    { w: ['draft', 'draft'], n: 1 },
    { w: ['hinge', 'spear', 'skit'], n: 1 },
    { w: ['plumb', 'draft'], n: 1 },
    { w: ['hinge', 'plumb'], n: 1 },
    { w: ['top', 'draft', 'plumb'], n: 2 },
    { w: ['hinge', 'eel', 'draft'], n: 2 },
    { w: ['tock', 'draft', 'draft'], n: 2 },
    { w: ['plumb', 'snip', 'draft'], n: 2 },
    { w: ['hinge', 'snip', 'pod'], n: 2 },
  ],
];
export const NEWCOMERS = Object.keys(UPFOLK);
const KEEN = [
  ['top', 'daub', 'spear', 'urchin'],
  ['snip', 'pod', 'nod', 'eel'],
  ['draft', 'hinge', 'snip', 'top'],
]; // who may wear a crown // prettier-ignore
export function crowd(rnd, run) {
  const { f, met = [] } = run.upper,
    r = run.room,
    n = r ? 3 : 2,
    out = [],
    pick = (L) => L[(rnd() * L.length) | 0];
  // somebody you have not seen before comes in on their own, or near enough
  const fresh = W[f].filter((q) => q.first && !met.includes(q.first));
  if (fresh.length) out.push(pick(fresh).w.slice());
  // nobody turns up in company before you have been introduced
  const known = (q) => q.w.every((k) => !NEWCOMERS.includes(k) || k === 'pip' || met.includes(k) || out.flat().includes(k));
  while (out.length < n) {
    const j = out.length,
      L = W[f].filter((q) => q.n <= Math.min(2, r + (j > 1 ? 1 : 0)) && q.n >= r - 1 && known(q) && q.w.length > (j ? 1 : 0) && !out.some((o) => o.join() === q.w.join())), // prettier-ignore
      any = W[f].filter(known);
    out.push((L.length ? pick(L) : any.length ? pick(any) : { w: ['skit', 'spear', 'skit'] }).w.slice());
  }
  if (run.door === 'elite') {
    const L = KEEN[f].filter((k) => !NEWCOMERS.includes(k) || met.includes(k)),
      k = pick(L.length ? L : ['spear']);
    out.splice(1, out.length - 1, [k + ':' + pick(Object.keys(TRAITS)), 'skit']);
  }
  return out;
}
// the rules of the tide you set out on, where they mean anything up here
export function upRules(run, master) {
  const T = {};
  if (!run.tide) return T;
  T.eased = true;
  T.feint = has(run, 'feint') && !master;
  T.turns = has(run, 'both');
  T.rise = has(run, 'rise') && !master;
  if (master && run.upper.f < 2 && has(run, 'heard')) T.learned = habit(run);
  if (master && run.upper.f === 2 && has(run, 'last')) T.crowd = run.upper.seats.slice(0, 2);
  return T;
}
// walks into the room you are standing at the door of. Same for the page and the bots
export function enterRoom(sim, run, rnd) {
  const X = run.upper,
    F = UPFLOORS[X.f];
  sim.bare = !!run.bare;
  sim.T = upRules(run, false);
  sim.A = land(F.id);
  sim.helpers = [];
  const L = crowd(rnd, run),
    names = L.flat().map((k) => k.split(/[:^]/)[0]),
    fresh = NEWCOMERS.filter((k) => names.includes(k) && !X.met.includes(k) && k !== 'pip');
  if (has(run, 'crown') && run.door !== 'elite') {
    const w = L[L.length - 1],
      i = w.findIndex((k) => KEEN[X.f].includes(k));
    if (i >= 0) w[i] += '^' + Object.keys(TRAITS)[(rnd() * 3) | 0];
  }
  X.met.push(...fresh);
  sim.startWaves(L, DEPTH[X.f], null, null);
  return { L, fresh, F };
}
export const master = (run) => run.upper.seats[run.upper.f];
// who is standing beside them, and what whoever you met last has changed. The words for it are in uppertalk.js
export const fate = (run) => {
  const X = run.upper;
  const k = X.f ? X.seats[X.f - 1] : 'first',
    how = X.f ? (X.fates || {})[k] : X.from === 'chair' ? null : (run.eaten || []).includes('first') ? 'ate' : (run.spared || []).includes('first') ? 'spared' : null; // prettier-ignore
  return how ? { k, how } : null;
};
export function pactOf(run) {
  const X = run.upper,
    k = master(run),
    o = fate(run),
    B = {};
  if (k === 'joiner') {
    // everybody you let go on the way up is on the stair behind you
    B.id = 'nearly';
    B.allies = (run.spared || []).filter((q) => q !== 'joiner' && MASTERS[q]).slice(-10);
    if (o && o.how === 'ate') B.open = MASTERS[o.k].strings[MASTERS[o.k].strings.length - 1];
    if (o && o.how === 'spared') B.tell = 1;
    return B;
  }
  if (!o) return null;
  if (o.k === 'first') return o.how === 'ate' ? { id: 'crumbs', hp: 1.05 } : { id: 'seat', gift: 1 };
  if (o.k === 'clay') return o.how === 'ate' ? { id: 'nocups', open: 'first' } : { id: 'cups', hp: 0.9 };
  if (o.k === 'clock') return o.how === 'ate' ? { id: 'stopped', with: k === 'onion' ? ['pip', 'pip'] : ['snip'] } : { id: 'minute', tell: 2 };
  return null;
} // prettier-ignore
export function enterMaster(sim, run) {
  const X = run.upper,
    k = master(run);
  sim.bare = !!run.bare;
  sim.T = upRules(run, true);
  sim.A = land(UPFLOORS[X.f].id);
  if (k === 'joiner') Object.assign(sim.A, { lo: -8, hi: 8 });
  sim.helpers = [];
  // he said he would see how it ended
  if (X.chair && k !== 'joiner') sim.helpers = ['chair'];
  const e = sim.startMaster(k, FALL[X.f], pactOf(run));
  sim.p.z = 3.9;
  return e;
}
export function settle(run, k, eat) {
  const X = run.upper;
  X.fates = { ...(X.fates || {}), [k]: eat ? 'ate' : 'spared' };
}
// the three ways on. What the ordinary doors give is what they give up here
export function offers(rnd, run) {
  const shy = run.shy || [],
    L = ['hunt', 'elite', 'whet', 'shell', ...(run.pooled ? [] : ['pool']), ...(run.metNow ? [] : ['stranger'])].filter((k) => !shy.includes(k)),
    o = [rnd() < 0.5 || shy.includes('elite') ? 'hunt' : 'elite'],
    r = L.filter((k) => k !== o[0]);
  while (o.length < 3 && r.length) o.push(r.splice((rnd() * r.length) | 0, 1)[0]);
  // somebody is up here who would like a word
  if (!run.metNow && r.includes('stranger') && rnd() < 0.5) o[2] = 'stranger';
  run.shut = [];
  return o;
} // prettier-ignore
export { claim };

// ================================================================ getting there
export function begin(rnd, run, led, from = null) {
  const m = led.m || {},
    met = Object.keys(((led.upper || {}).met) || {}),
    seen = (k) => m[k] && m[k].ate + m[k].spared;
  run.upper = {
    v: 1,
    f: 0,
    // somebody you have not met, if there is anybody
    seats: UPSEATS.map((s) => {
      const n = s.filter((k) => !seen(k)),
        L = n.length ? n : s;
      return L[(rnd() * L.length) | 0];
    }),
    fates: {},
    met: met.filter((k) => NEWCOMERS.includes(k)),
    d0: run.deaths || 0, // how often you had fallen before you got here
    from,
  };
  run.floor = 4; // as far as anything below the chair is concerned, you are still at the top of it
  run.room = 0;
  run.door = 'hunt';
  run.pooled = run.metNow = 0;
  run.fell = 0;
  return run;
} // prettier-ignore
export function onward(run) {
  const X = run.upper;
  X.f = Math.min(2, X.f + 1);
  run.room = 0;
  run.door = 'hunt';
  run.pooled = run.metNow = 0;
  run.fell = 0;
}
export const nameOf = (run) => UPFLOORS[run.upper.f].name;

// ================================================================ how it ends
// Which of the three ways down there is, and why. home: who lives on the shore. T: led.tide. Everybody may eat him; everybody may tell him
// that it is finished; but only somebody who has been under the bottom step can tell him about the step she had not counted
export const ENDS = ['more', 'landing', 'bottom'];
export function choices(run, led) {
  const T = led.tide || {};
  return { more: true, landing: true, bottom: (T.below || 0) > 0 };
}
// everything the end has to know, worked out once, as plain data
export function reckon(run, led, home, o = {}) {
  const all = ['reed', 'toad', 'abbot', 'cook', 'thread', 'puppet', 'lamp', 'moth', 'first', 'clay', 'clock', 'grower', 'onion'],
    m = led.m || {},
    was = (k) => (run.spared || []).includes(k) || (home.includes(k) && !(run.eaten || []).includes(k)),
    ate = (k) => !was(k) && ((run.eaten || []).includes(k) || (m[k] && m[k].ate > 0));
  return {
    home: all.filter(was),
    gone: all.filter(ate),
    coast: ['horse', 'pen', 'house'].filter((k) => home.includes(k)),
    sea: !!((led.road || {}).done > 0),
    under: !!((led.tide || {}).below > 0),
    pell: Math.min(9, (led.pell || {}).n || 0),
    kid: o.kid || null, // { name, how: 'here' | 'done', way }
    n: ENDS.filter((k) => ((led.upper || {}).ends || {})[k]).length,
  };
}

// ================================================================ saves
export const blankUp = () => ({ v: 1, up: 0, top: 0, ends: {}, met: {}, dust: 0, told: 0, made: 0, day: 0, short: 0 });
const num = (v, d, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d),
  obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}),
  counts = (o) => Object.fromEntries(Object.entries(obj(o)).filter(([, v]) => Number.isFinite(v)));
export function mendUpLed(o) {
  o = obj(o);
  const B = blankUp();
  for (const k of ['up', 'top', 'dust', 'told', 'made', 'day', 'short']) B[k] = num(o[k], 0, 0, 1e6);
  B.top = Math.min(3, B.top);
  B.ends = Object.fromEntries(Object.entries(counts(o.ends)).filter(([k]) => ENDS.includes(k)));
  B.met = counts(o.met);
  return { ...o, ...B };
}
// a climb in progress. null if there is nothing there to go on with
export function mendUp(X) {
  if (!X || typeof X !== 'object' || Array.isArray(X)) return null;
  const q = { ...X, v: 1 };
  q.f = num(X.f, 0, 0, 2) | 0;
  q.seats = UPSEATS.map((s, i) => (Array.isArray(X.seats) && s.includes(X.seats[i]) ? X.seats[i] : s[0]));
  q.fates = Object.fromEntries(Object.entries(obj(X.fates)).filter(([k, v]) => Object.hasOwn(UPPER, k) && ['ate', 'spared'].includes(v))); // prettier-ignore
  q.met = (Array.isArray(X.met) ? X.met : []).filter((k) => NEWCOMERS.includes(k));
  q.from = X.from === 'chair' ? 'chair' : null;
  q.won = X.won && q.f === 2 ? 1 : 0;
  q.end = q.won && ENDS.includes(X.end) ? X.end : null;
  return q;
}
