// The shape of a climb when you are Pell, and what is kept of it afterwards. Shared by the page and the bots. Rules only, no DOM.
// led.pellrun is everything (see blankLed); led.pellrun.run is the climb you are in the middle of, and nobody else's save is touched by it.
import { MASTERS, DIFFS } from './data.js';
import { waves, HAZ, ease } from './run.js';
import { hazFor } from './widerun.js';
import { PLACES, put } from './wideground.js';
import { land, HOMEGROUND } from './roadsim.js';
import { DRAWS, FINDS, FIND, FOLDS, MENDS, LASTS, LAST, KINDS } from './pelldata.js';
import { PellSim, blankPell, mendPell } from './pellsim.js';
import { habits, mendHabits } from './pellslime.js';
const own = Object.hasOwn,
  num = (v, d, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d),
  obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}),
  pick = (rnd, L) => L[Math.min(L.length - 1, Math.floor(rnd() * L.length))];
export { ease };

// who may be sitting at the end of each floor. Only the first two of each are certain: the rest have to have been met by whoever you are after
export const SEATS = [['reed', 'toad', 'horse'], ['abbot', 'cook', 'pen'], ['thread', 'puppet', 'house', 'clay'], ['lamp', 'moth', 'clock', 'grower', 'onion'], ['first', 'joiner']]; // prettier-ignore
const SURE = [2, 2, 2, 2, 1];
export const ROOMS = [3, 4, 4, 4, 1]; // before whoever is sitting there
export const TOP = 4;
export const rooms = (run, f = run.floor) => ROOMS[f];
const FOLK = [
  ['pod', 'cask'],
  ['crock', 'ladle'],
  ['kite', 'stitch'],
  ['snuff', 'pane'],
];

// ---------------------------------------------------------------- ways on
export const DOORS = {
  pl_stairs: { name: 'More stairs', gives: 'Something useful', desc: 'There is somebody on them.' },
  pl_crowd: { name: 'A crowd', gives: 'Something rather good, and a button', desc: 'One of them is wearing a crown, and means it.' },
  pl_stone: { name: 'A doorstep', gives: 'Everything you draw is 12% harder', desc: 'It is good for sharpening. It is taken.' },
  pl_line: { name: 'A washing line', gives: 'Mends most of you', desc: 'Nobody is about. It is a good drying day.' },
  pl_box: { name: 'Lost property', gives: 'A blade, for three rooms', desc: 'A box with a slot in it. You are good at slots.' },
  pl_knock: { name: 'A closed door', gives: 'Hard to say', desc: 'You could knock.' },
  pl_basket: { name: 'A mending basket', gives: 'The other half of something you have', desc: 'Somebody has left a needle in the arm of the chair.' },
}; // prettier-ignore
export const fights = (d) => ['pl_stairs', 'pl_crowd', 'pl_stone'].includes(d);
export function offers(rnd, run, sim) {
  const o = ['pl_stairs'],
    a = ['pl_crowd', 'pl_stone'];
  if (!run.lined && run.floor + run.room > 0) a.push('pl_line');
  if (!run.boxed && run.floor > 0) a.push('pl_box');
  if (!run.knocked) a.push('pl_knock');
  if (!run.mended && halves(sim.p.pell).length) a.push('pl_basket');
  // somebody who is hardly holding together is always shown the washing
  if (a.includes('pl_line') && sim.p.hp < sim.p.max * 0.45) o.push(...a.splice(a.indexOf('pl_line'), 1));
  while (o.length < 3 && a.length) o.push(a.splice(Math.floor(rnd() * a.length), 1)[0]);
  if (run.floor === 0 && run.room === 1 && run.first) return ['pl_stairs', 'pl_line'];
  return o;
}
// things you have one half of
export const halves = (q) => [
  ...new Set(FOLDS.filter((f) => q.has[f.of[0]] !== q.has[f.of[1]]).map((f) => (q.has[f.of[0]] ? f.of[1] : f.of[0]))),
];
export function draft(rnd, q, deep, n = 3, not = []) {
  const left = FINDS.filter((f) => !q.has[f.id] && !not.includes(f.id)),
    from = left.filter((f) => (deep ? f.deep : !f.deep)),
    L = (from.length >= n ? from : [...from, ...left.filter((f) => !from.includes(f))]).slice(),
    kin = halves(q),
    out = [];
  while (out.length < n && L.length) {
    const w = L.map(
      (f) => (kin.includes(f.id) ? 2.4 : 1) * (from.includes(f) ? 1 : 0.2) * (out.some((o) => o.f === f.f) ? 0.45 : 1),
    );
    let r = rnd() * w.reduce((a, b) => a + b, 0),
      i = 0;
    while (i < L.length - 1 && (r -= w[i]) > 0) i++;
    out.push(L.splice(i, 1)[0]);
  }
  return out;
}
const GAIN = { coat: (p) => ((p.max += 25), (p.hp += 25)), button: (p) => (p.pell.button = 1) };
// puts it where it goes, and says what it folded into, if it did
export function take(sim, id) {
  const p = sim.p,
    q = p.pell;
  if (!FIND[id] || q.has[id]) return null;
  q.has[id] = 1;
  if (GAIN[id]) GAIN[id](p);
  const f = FOLDS.find((z) => !q.fold[z.id] && z.of.every((k) => q.has[k]));
  if (f) q.fold[f.id] = 1;
  return f || null;
}
// a sword that has been put down in front of you
export function keep(sim, run, k) {
  const q = sim.p.pell;
  if (!q.kept.includes(k)) q.kept.push(k);
  run.eaten.push(k);
}
export function giveBack(sim, run, k) {
  const p = sim.p;
  p.pell.mend[k] = 1;
  if (k === 'abbot') ((p.max += 35), (p.hp += 35));
  sim.heal(p.max * 0.5);
  run.spared.push(k);
}

// ---------------------------------------------------------------- a climb
export function newRun(rnd, led = {}, diff = 'swim') {
  const L = mendLed(led.pellrun),
    m = obj(led.m),
    seats = SEATS.map((s, f) => {
      const a = s.filter((k, i) => i < SURE[f] || m[k]),
        nu = a.filter((k) => !L.met[k]);
      // somebody new first, and the first time it is always her
      return !L.n && !f ? 'reed' : f === TOP && !(L.won && m.joiner) ? 'first' : pick(rnd, nu.length ? nu : a);
    }),
    // it is ahead of you on some floors and behind you on the others, and nobody is ever sure which
    way = [0, 1, 2, 3, 4].map((f) => (f === 4 ? 1 : !L.n ? (f % 2 ? 1 : 0) : rnd() < 0.5 ? 1 : 0)),
    a = rnd() < 0.5 ? 0 : 1,
    b = 2 + Math.floor(rnd() * 2);
  return {
    v: 1, pellrun: 1, first: L.n ? 0 : 1, seats, way, prints: !L.n ? [[1, 1], [3, 2]] : [[a, a ? 1 + Math.floor(rnd() * 3) : 2], [b, 1 + Math.floor(rnd() * 3)]],
    floor: 0, room: 0, door: 'pl_stairs', diff, deaths: 0, fell: 0, time: 0, eaten: [], spared: [], deeds: {}, met: [], came: {}, terms: {},
    lined: 0, boxed: 0, knocked: 0, mended: 0, looked: 0, lend: 0, buttons: 0, caught: {}, beat: 0, you: habits(led), p: null,
  }; // prettier-ignore
}
export function newSim(run, seed, led) {
  const sim = new PellSim({ seed, diff: run.diff }),
    p = sim.p;
  if (run.p) Object.assign(p, JSON.parse(JSON.stringify(run.p)));
  else outfit(p, mendLed((led || {}).pellrun));
  sim.pellyou = run.you;
  return sim;
}
// what you set out with
export function outfit(p, L) {
  p.pell = blankPell();
  p.pell.last = { ...L.last };
  if (L.last.hook) p.pell.rack = L.rack;
  p.max = p.hp = 100 + (L.last.coat1 ? 12 : 0) + (L.last.coat2 ? 14 : 0);
  if (L.last.tin) p.pell.button = 1;
}
export const snap = (sim, run) => (run.p = { hp: Math.ceil(sim.p.hp), max: sim.p.max, whet: sim.p.whet || 0, curse: sim.p.curse || 0, pell: mendPell(sim.p.pell) }); // prettier-ignore
export const isPrints = (run) => run.floor < TOP && fights(run.door) && run.door !== 'pl_crowd' && (run.prints || []).some((q) => q && q[0] === run.floor && q[1] <= run.room && !q[2]); // prettier-ignore
export function enter(sim, run, rnd) {
  const f = Math.min(3, run.floor),
    p = sim.p;
  sim.pellyou = run.you;
  sim.pellway = run.way[run.floor] ? 1 : undefined;
  if (run.room === 0) run.fell ? (p.pell.give = 1) : newFloor(sim, run);
  if (run.lend > 0) {
    if (!run.fell && --run.lend <= 0) p.pell.lend = null;
  } else p.pell.lend = null;
  const key = run.floor * 10 + run.room;
  let g = run.at && run.at.key === key ? run.at.g : null;
  if (!(run.at && run.at.key === key)) {
    const L = Object.keys(PLACES).filter((k) => PLACES[k].f === f && !(run.ground || []).includes(k));
    g = run.first && run.floor === 0 ? null : rnd() < 0.7 && L.length ? pick(rnd, L) : null;
    run.at = { key, g };
    if (g) run.ground = [...(run.ground || []), g].slice(-4);
  }
  let W = waves(
    rnd,
    f,
    Math.min(2, (run.room * 2) / Math.max(1, rooms(run) - 1)),
    run.door === 'pl_crowd' ? 'elite' : 'hunt',
    FOLK[f],
  );
  // the first few rooms are for getting the hang of it, and everybody in them has something to catch
  if (run.first && run.floor === 0) W = [[['skit'], ['skit', 'skit']], [['skit', 'spear'], ['skit', 'skit']], [['clam', 'skit'], ['spear', 'skit', 'skit']]][run.room]; // prettier-ignore
  // it takes a scabbard rather longer to get through people than it takes something with teeth. There are more of them, too
  if (run.floor && run.door !== 'pl_crowd') W = [...W, waves(rnd, f, 1, 'hunt', FOLK[f])[1]];
  if (run.floor && run.door === 'pl_crowd') W = [waves(rnd, f, 1, 'hunt', FOLK[f])[1], ...W];
  if (isPrints(run)) W = [W[0], ['@slimy']];
  ground(sim, g);
  sim.startWaves(W, run.floor, hazFor(g, run.first && run.floor < 2 ? null : HAZ[f]));
  return { ground: g };
}
// what there is to stand on. With nothing said it is the ordinary oval, whatever was there before: somebody's island may have been sinking
export function ground(sim, g) {
  if (g) return put(sim, g);
  if (sim.A.id) sim.A = { x: 11, z: 7.6, kind: 'oval', k: 1, holes: [], t: 0 };
}
export function newFloor(sim, run) {
  run.lined = run.boxed = run.knocked = run.mended = run.looked = 0;
  sim.p.pell.give = 1;
}
export function enterMaster(sim, run, last) {
  const k = last ? 'slimy' : run.seats[run.floor],
    L = HOMEGROUND[k];
  sim.pellyou = run.you;
  sim.pellway = undefined;
  if (last) sim.p.pell.lend = null;
  sim.p.pell.give = 1;
  ground(sim, null);
  if (L) sim.A = land(L);
  const e = sim.startMaster(k, run.floor, null);
  e.spawnT = 0;
  // somebody whose sword you gave back has come to see how you are getting on
  if (last && sim.p.pell.last.visitors && run.spared.length) e.hp -= e.max * 0.1;
  return e;
}
// between one room and the next
export const rest = (sim) => sim.heal(sim.p.max * (0.2 + (sim.p.pell.last.kettle0 ? 0.07 : 0)));
export const MEETS = ['post', 'moth0', 'kid0', 'odds', 'boot', 'umbrella', 'whistle', 'prints', 'landlord', 'button', 'two', 'weather', 'elder', 'clerk']; // prettier-ignore
// what a choice at somebody's door does. rnd because some of them do not know either
export function resolve(sim, run, fx, rnd) {
  const p = sim.p,
    max = (n) => ((p.max = Math.max(40, p.max + n)), (p.hp = Math.min(p.max, p.hp + Math.max(0, n)))),
    hurt = (n) => (p.hp = Math.max(1, p.hp - n)),
    find = (deep) => {
      const f = draft(rnd, p.pell, deep, 1)[0];
      if (!f) return null;
      const j = take(sim, f.id);
      return { find: f.id, fold: j && j.id };
    };
  switch (fx) {
    case 'max20': return void max(20);
    case 'heal': return void sim.heal(p.max * 0.45);
    case 'full': return void sim.heal(999);
    case 'whet': return void p.whet++;
    case 'whet2': return void ((p.whet += 2), (p.curse = (p.curse || 0) + 1));
    case 'button': return void (run.buttons += 2);
    case 'find': return find(0);
    case 'deep': return (hurt(30), find(1));
    case 'trade': return (max(-20), find(1));
    case 'bet':
      if (rnd() < 0.5) return find(1);
      return void hurt(25);
    case 'lend': {
      const k = pick(rnd, Object.keys(DRAWS).filter((q) => DRAWS[q].m && !p.pell.kept.includes(q)));
      p.pell.lend = k;
      run.lend = 5;
      return { blade: k };
    }
    case 'half': {
      const L = halves(p.pell);
      if (!L.length) return find(0);
      const id = pick(rnd, L),
        j = take(sim, id);
      return { find: id, fold: j && j.id };
    }
    default: return null;
  }
} // prettier-ignore

// ---------------------------------------------------------------- what is kept
// caught: blade -> how often. met: master -> { n, kept, back }. part: how much of the story has been told. ends: which endings
export const blankLed = () => ({ v: 1, n: 0, won: 0, buttons: 0, last: {}, caught: {}, met: {}, rack: null, part: 0, told: {}, ends: {}, best: 0, taught: 0, up: 0, wets: 0, by: null, run: null }); // prettier-ignore
export function mendLed(o) {
  o = obj(o);
  const b = blankLed(),
    c = (x, T, f) => Object.fromEntries(Object.entries(obj(x)).filter(([k, v]) => own(T, k) && f(v))),
    L = { ...o, ...b };
  for (const k of ['n', 'won', 'buttons', 'part', 'best', 'taught', 'up', 'wets']) L[k] = Math.floor(num(o[k], 0, 0, 1e6));
  L.last = Object.fromEntries(Object.keys(c(o.last, LAST, (v) => v)).map((k) => [k, 1]));
  L.caught = c(o.caught, DRAWS, (v) => Number.isFinite(v) && v > 0);
  L.met = Object.fromEntries(Object.entries(obj(o.met)).filter(([k, v]) => own(MENDS, k) && v && typeof v === 'object').map(([k, v]) => [k, { n: num(v.n, 1, 0, 1e5), kept: num(v.kept, 0, 0, 1e5), back: num(v.back, 0, 0, 1e5) }])); // prettier-ignore
  L.told = Object.fromEntries(
    Object.entries(obj(o.told))
      .filter(([k, v]) => /^\w{1,20}$/.test(k) && v)
      .map(([k]) => [k, 1]),
  );
  L.ends = Object.fromEntries(['click', 'knock'].filter((k) => obj(o.ends)[k]).map((k) => [k, 1]));
  L.rack = typeof o.rack === 'string' && own(DRAWS, o.rack) && L.caught[o.rack] ? o.rack : null;
  L.by = typeof o.by === 'string' ? o.by.slice(0, 20) : null;
  L.run = mendRun(o.run);
  return L;
}
export function mendRun(r) {
  r = obj(r);
  if (r.v !== 1 || !r.pellrun) return null;
  const ok = (L) => (Array.isArray(L) ? [...new Set(L.filter((k) => typeof k === 'string' && own(MENDS, k)))] : []),
    p = r.p && typeof r.p === 'object' ? r.p : null;
  if (!Array.isArray(r.seats) || r.seats.length !== SEATS.length || r.seats.some((k, f) => !SEATS[f].includes(k))) return null;
  const o = { ...r, floor: num(r.floor, 0, 0, TOP) | 0, diff: own(DIFFS, r.diff) ? r.diff : 'swim', door: own(DOORS, r.door) ? r.door : 'pl_stairs', eaten: ok(r.eaten), spared: ok(r.spared), deeds: {}, terms: {}, came: {}, met: (Array.isArray(r.met) ? r.met : []).filter((k) => MEETS.includes(k)), you: mendHabits(r.you) }; // prettier-ignore
  o.room = num(r.room, 0, 0, ROOMS[o.floor] + (o.floor === TOP ? 1 : 0)) | 0;
  for (const k of ['deaths', 'fell', 'time', 'lined', 'boxed', 'knocked', 'mended', 'looked', 'lend', 'buttons', 'first', 'beat']) o[k] = num(r[k], 0, 0, 1e6);
  o.way = [0, 1, 2, 3, 4].map((f) => (Array.isArray(r.way) && r.way[f] ? 1 : 0));
  o.prints = (Array.isArray(r.prints) ? r.prints : []).filter((q) => Array.isArray(q) && q.every(Number.isFinite)).slice(0, 4);
  o.caught = Object.fromEntries(Object.entries(obj(r.caught)).filter(([k, v]) => own(DRAWS, k) && Number.isFinite(v)));
  o.ground = (Array.isArray(r.ground) ? r.ground : []).filter((k) => own(PLACES, k));
  o.at = r.at && Number.isFinite(r.at.key) && (r.at.g === null || own(PLACES, r.at.g)) ? { key: r.at.key, g: r.at.g } : null;
  o.p = p && { hp: 0, max: num(p.max, 100, 40, 900), whet: num(p.whet, 0, -5, 60), curse: num(p.curse, 0, -5, 60), pell: mendPell(p.pell) };
  if (o.p) o.p.hp = num(p.hp, o.p.max, 1, o.p.max);
  return o;
} // prettier-ignore
// what a climb comes to when it is over, however it ended. Gives back the new ledger and what to say about it
export function settle(L0, run, how) {
  const L = mendLed(L0),
    was = Object.keys(L.caught).length,
    got = { buttons: 0, blades: [], how };
  for (const [k, n] of Object.entries(run.caught || {})) {
    if (!L.caught[k]) got.blades.push(k);
    L.caught[k] = (L.caught[k] || 0) + n;
  }
  for (const k of run.eaten) if (L.met[k]) L.met[k].kept++;
  for (const k of run.spared) if (L.met[k]) L.met[k].back++;
  // one for each person at the end of a floor, one for each three blades nobody had shown you before, and whatever was lying about
  got.buttons = run.buttons + run.eaten.length + run.spared.length + Math.ceil(got.blades.length / 3) + (how === 'won' ? 4 : 0);
  L.buttons += got.buttons;
  L.n++;
  L.up = Math.max(L.up, how === 'won' ? 6 : run.floor + (run.eaten.length + run.spared.length > run.floor ? 1 : 0));
  if (how === 'won') {
    L.won++;
    if (!L.best || run.time < L.best) L.best = Math.round(run.time);
  }
  L.by = how === 'fell' ? run.by || null : null;
  L.run = null;
  void was;
  return { L, got };
}
export const canBuy = (L, id) =>
  !!LAST[id] && !L.last[id] && L.buttons >= LAST[id].cost && (!LAST[id].after || !!L.last[LAST[id].after]);
export function buy(L, id) {
  if (!canBuy(L, id)) return false;
  L.buttons -= LAST[id].cost;
  L.last[id] = 1;
  return true;
}
export const forSale = (L) => LASTS.filter((l) => !L.last[l.id] && (!l.after || L.last[l.after]));
void KINDS;
