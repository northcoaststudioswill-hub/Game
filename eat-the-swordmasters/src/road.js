// The coast: the way out of the shore that does not go up. A journey across a small drawn map, with the sea coming along behind.
// Everything about it that is not a picture is in here, so the bots travel it too. The words are here because they are most of it.
//
// A journey is a place to be and a number of steps taken. The map is worked out from the seed, never saved. The water turns with every
// step: low, coming in, high, going out. Sand is under water when it is high, a raft sits on the mud when it is low, and the cliff path
// is always there and takes twice as long. The thing following you takes a step whenever the water turns.
// Losing here is not dying. It picks you up, carries you back two places, and looks after something of yours until you come for it.
import { isCoast } from './roaddata.js';
import { MASTERS, TECHS, LESSONS } from './data.js';
import { land } from './roadsim.js';
import { TRAITS, claim } from './run.js';
import { has, habit, newTide } from './tides.js';
import { mutation } from './forge.js';
import * as D from './deeds.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const rng = (s) => () => {
  let t = (s += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// ---------------------------------------------------------------- places
export const REGION = {
  spit: { name: 'The Long Way Over', sub: 'There is only one way to go, and somebody is coming the other way', who: 'horse' },
  ring: { name: 'The Plughole', sub: 'Mind the middle', who: 'pen' },
  bank: { name: 'What Is Left of It', sub: 'It was bigger this morning', who: 'house' },
  back: { name: 'Somebody Large', sub: 'It does not mind. It may turn over', who: null },
  deck: { name: 'The Good Ship', sub: 'It is still going, in its way', who: null },
  open1: { name: 'As Far as It Goes', sub: '', who: 'rest' },
};
export const SEATOF = Object.fromEntries(Object.keys(REGION).map((k) => [REGION[k].who, k]));
const BETWEEN = ['back', 'deck'];
export const LEGS = 3,
  ENDCOL = LEGS * 4 + 1;
// how strong things are on each stretch, counted in floors of the stair
export const DEPTH = [0.4, 1.7, 3, 3.9];
export const WATER = ['Low water', 'Coming in', 'High water', 'Going out'];
export const WAYS = {
  sand: { name: 'Over the sand', shut: 'Under water', open: (w) => w !== 2, cost: 1 },
  raft: { name: 'By raft', shut: 'The raft is sitting on the mud', open: (w) => w !== 0, cost: 1 },
  path: { name: 'The cliff path', shut: '', open: () => true, cost: 2 },
};
export const KINDS = {
  hunt: { name: 'Noise', gives: 'Grow something' },
  elite: { name: 'No noise at all', gives: 'Grow something deep' },
  whet: { name: 'A good stone', gives: 'Your blade cuts 12% harder' },
  shell: { name: 'Eggs', gives: '+20 maximum health' },
  pool: { name: 'Nobody about', gives: 'Heal most wounds, one art charge' },
  someone: { name: 'Somebody', gives: 'Hard to say' },
  flotsam: { name: 'Something washed up', gives: 'It may be yours' },
  deep: { name: 'Something under the pier', gives: 'A deep mutation, and +25 maximum health' },
  master: { name: 'Somebody waiting', gives: '' },
  end: { name: 'It is in front of you', gives: '' },
  start: { name: 'The shore', gives: '' },
};
export const FIGHTS = ['hunt', 'elite', 'whet', 'shell', 'deep', 'master', 'end'];
const NAMES = {
  spit: ['The First Post', 'The Second Post', 'Halfway, They Say', 'A Bench', 'The Post That Is Not There', 'A Gate, on Its Own', 'Three Hats', 'The Other Bench'], // prettier-ignore
  ring: ['Goat Lawn', 'The Loud Hole', 'A Letterbox', 'Nobody’s Tennis Net', 'The Quiet Side', 'The Other Quiet Side', 'A Picnic, Abandoned', 'Lost Property'], // prettier-ignore
  bank: ['Yesterday’s Island', 'The Dry Bit', 'A Doormat', 'Low Teeth', 'Four Chairs', 'The Bit That Was the Garden', 'An Umbrella Stand', 'Breakfast'], // prettier-ignore
  back: ['The Shoulder', 'The Other Shoulder', 'An Ear, Probably', 'The Warm Part', 'Where It Is Ticklish', 'The Small of It', 'A Barnacle Village'], // prettier-ignore
  open1: ['As Far as It Goes'],
  deck: ['The Sharp End', 'The Blunt End', 'The Captain’s Trousers', 'The Rail', 'Ballast', 'The Bell Nobody Rings', 'Steerage', 'Where the Mast Was'], // prettier-ignore
};
// ---------------------------------------------------------------- the map
export function chart(R) {
  if (R._map && R._seed === R.seed) return R._map;
  const r = rng(R.seed),
    pick = (L) => L[(r() * L.length) | 0],
    N = [],
    E = [],
    used = {},
    name = (g) => {
      const L = NAMES[g].filter((n) => !used[n]),
        n = pick(L.length ? L : NAMES[g]);
      used[n] = 1;
      return n;
    },
    put = (c, lane, kind, region, o = {}) => {
      const q = { id: N.length, c, lane, kind, region, name: kind === 'start' ? 'The shore' : name(region), leg: clamp((c - 1) >> 2, 0, 3), w: (r() - 0.5) * 0.5, h: (r() - 0.5) * 0.7, ...o }; // prettier-ignore
      N.push(q);
      return q;
    };
  put(0, 1, 'start', 'spit');
  const tw = 1 + ((r() * 2) | 0), // which stretch has the pier, and which the bar
    bt = r() < 0.5 ? 0 : 1;
  for (let i = 0; i < LEGS; i++) {
    const own = R.order[i],
      mid = BETWEEN[(i + bt) % 2],
      lanes = (n) => (n > 2 ? [0, 1, 2] : pick([[0, 1], [1, 2], [0, 2]])); // prettier-ignore
    const A = lanes(2 + (r() < 0.45 ? 1 : 0));
    A.forEach((l) => put(i * 4 + 1, l, pick(l === 2 ? ['hunt', 'elite', 'shell'] : l ? ['hunt', 'hunt', 'whet'] : ['hunt', 'whet', 'shell']), l === 2 ? mid : i ? R.order[i - 1] : own)); // prettier-ignore
    const B = lanes(3),
      bk = [pick(['someone', 'someone', 'whet']), pick(['hunt', 'elite', 'hunt']), pick(['flotsam', 'hunt', 'elite'])];
    B.forEach((l) => put(i * 4 + 2, l, bk[l], l === 1 ? pick([mid, own]) : l ? mid : own));
    if (i === tw - 1) {
      const q = N.find((n) => n.c === i * 4 + 2 && n.lane === 1);
      Object.assign(q, { kind: 'deep', only: 0, name: 'Under the Pier', region: mid });
    }
    const C = lanes(3),
      rest = (r() * 3) | 0;
    C.forEach((l) => put(i * 4 + 3, l, l === rest ? 'pool' : l === (rest + 1) % 3 ? pick(['someone', 'hunt', 'flotsam']) : pick(['hunt', 'elite', 'shell', 'whet']), l === 2 ? mid : own)); // prettier-ignore
    if (i === 2 - (tw - 1)) {
      const q = N.find((n) => n.c === i * 4 + 3 && n.lane === 2);
      Object.assign(q, { only: 2, name: 'Over the Bar', kind: q.kind === 'pool' ? 'pool' : 'flotsam', gift: 1 });
    }
    put(i * 4 + 4, 1, 'master', own, { who: REGION[own].who, name: REGION[own].name });
  }
  put(ENDCOL, 1, 'end', 'open1', { who: 'rest', name: 'As Far as It Goes' });
  const kind = (a, b) => (a.lane === 2 || b.lane === 2 ? 'raft' : a.lane === 0 || b.lane === 0 ? 'path' : 'sand');
  for (const a of N)
    for (const b of N) {
      if (b.c !== a.c + 1) continue;
      const lone = N.filter((q) => q.c === a.c).length === 1 || N.filter((q) => q.c === b.c).length === 1;
      if (lone || Math.abs(a.lane - b.lane) <= 1) E.push({ a: a.id, b: b.id, way: b.kind === 'end' ? 'path' : kind(a, b) });
    }
  // what can only be reached at low water is not reached by raft
  for (const e of E) if (N[e.b].only === 0 && e.way === 'raft') e.way = 'sand';
  // nowhere is a dead end
  for (const a of N)
    if (a.kind !== 'end' && !E.some((e) => e.a === a.id)) {
      const b = N.filter((q) => q.c === a.c + 1).sort((p, q) => Math.abs(p.lane - a.lane) - Math.abs(q.lane - a.lane))[0];
      E.push({ a: a.id, b: b.id, way: 'path' });
    }
  for (const b of N)
    if (b.c && !E.some((e) => e.b === b.id)) {
      const a = N.filter((q) => q.c === b.c - 1).sort((p, q) => Math.abs(p.lane - b.lane) - Math.abs(q.lane - b.lane))[0];
      E.push({ a: a.id, b: b.id, way: 'path' });
    }
  const M = { N, E };
  // worked out again whenever it is needed, and kept out of the save
  Object.defineProperty(R, '_map', { value: M, configurable: true, enumerable: false, writable: true });
  Object.defineProperty(R, '_seed', { value: R.seed, configurable: true, enumerable: false, writable: true });
  return M;
}
export const node = (R, id = R.at) => chart(R).N[id] || chart(R).N[0];
export const water = (R) => (R.w0 + R.step) % 4;
const SEAT0 = ['spit', 'ring', 'bank'];
const shuffle = (r, L) => {
  const a = L.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (r() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export function newRoad(rnd, led = {}) {
  const last = (led.road || {}).last || '';
  let order = shuffle(rnd, SEAT0);
  // a first journey meets them in the order that teaches best. After that never the same way twice running
  if (!((led.road || {}).n > 0)) order = SEAT0.slice();
  else for (let i = 0; i < 9 && order.join() === last; i++) order = shuffle(rnd, SEAT0);
  return { v: 1, seed: (rnd() * 1e9) | 0, order, at: 0, step: 0, w0: (rnd() * 4) | 0, sea: -2, done: {}, path: [0], kept: [], fell: 0, taken: 0, grown: [], met: [] }; // prettier-ignore
}
// everywhere you could go from here, and why not if you could not
export function ways(R) {
  const M = chart(R),
    w = water(R),
    here = node(R);
  return M.E.filter((e) => e.a === here.id || e.b === here.id)
    .map((e) => {
      const to = M.N[e.a === here.id ? e.b : e.a],
        W = WAYS[e.way],
        cost = W.cost,
        then = (w + cost) % 4;
      let no = '';
      if (to.c <= Math.floor(R.sea) && to.id) no = 'It is there';
      else if (to.kind === 'start') no = 'Not yet';
      else if (!W.open(w)) no = W.shut;
      else if (to.only != null && w !== to.only) no = to.only ? 'Only at high water' : 'Only at low water';
      // you cannot go past somebody who has been waiting
      else if (to.c > here.c && ['master', 'end'].includes(here.kind) && !R.done[here.id]) no = 'Not yet';
      return { to, way: e.way, cost, no, then, back: to.c < here.c };
    })
    .sort((a, b) => a.back - b.back || a.to.lane - b.to.lane);
}
function turn(R, n) {
  R.step += n;
  // it does not go past you. It stops, and waits to be noticed
  R.sea = Math.min(node(R).c, R.sea + n * (R.sea < 0 ? 0.75 : 1));
}
export function wait(R) {
  turn(R, 1);
  return R.sea >= node(R).c;
}
export function travel(R, id) {
  const q = ways(R).find((x) => x.to.id === id && !x.no);
  if (!q) return null;
  R.at = id;
  R.path.push(id);
  turn(R, q.cost);
  return q;
}
// has it caught up? It is only ever as far as you are
export const here = (R) => R.sea >= node(R).c - 0.01;
export const gap = (R) => Math.max(0, node(R).c - R.sea);
export function shoo(R) {
  // it goes back out, a little way, when it has seen that you are all right
  if (here(R)) R.sea = node(R).c - 2;
}
// it has picked you up
const KEEPERS = ['stomach', 'hearts'];
export function carry(sim, run) {
  const R = run.road,
    c = node(R).c,
    P = R.path;
  while (P.length > 1 && node(R, P[P.length - 1]).c > Math.max(0, c - 2)) P.pop();
  R.at = P[P.length - 1];
  R.sea = node(R).c - 2;
  R.fell++;
  R.taken++;
  R.step++;
  // the last thing you grew. Nothing that something else has grown out of
  const p = sim ? sim.p : run.p,
    L = R.grown.filter((m) => p.mut[m] && !KEEPERS.includes(m)),
    m = L[L.length - 1];
  if (m && R.kept.length < 6) {
    delete p.mut[m];
    p.fus = Object.fromEntries(Object.entries(p.fus || {}).filter(([f]) => !fusesOf(f).includes(m)));
    R.kept.push(m);
    R.grown = R.grown.filter((q) => q !== m);
  }
  p.hp = p.max;
  p.saved = 0;
  return m || null;
}
import { FUSE } from './forge.js';
const fusesOf = (f) => (FUSE[f] ? FUSE[f].of : []);
// one of your things, back
export function giveBack(sim, run) {
  const R = run.road,
    m = R.kept.pop();
  if (!m) return null;
  sim.p.mut[m] = 1;
  R.grown.push(m);
  return mutation(m);
}
// it was bitten, and let go of something: the rules have put it back in you (roadsim.js), and this writes it down
export function given(run, id) {
  const R = run.road;
  R.kept = R.kept.filter((m) => m !== id);
  if (!R.grown.includes(id)) R.grown.push(id);
  return mutation(id);
}
// ---------------------------------------------------------------- what is there
const COST = { hop: 0.36, brolly: 1.5, splice: 2.5, moor: 1.7, skim: 1.2, bellow: 1.4, limp: 1.3, ditto: 1.8, skit: 1, spear: 1.3, clam: 1.1, eel: 1.6, urchin: 1.9, jelly: 1, shell: 2.2, bell: 1.7, angler: 1.6, huff: 1.1 }; // prettier-ignore
const POOL = {
  spit: ['skim', 'splice', 'spear', 'hop', 'eel', 'skit'],
  ring: ['skim', 'moor', 'brolly', 'jelly', 'hop', 'spear'],
  bank: ['limp', 'moor', 'hop', 'clam', 'urchin', 'huff'],
  back: ['hop', 'limp', 'ditto', 'bellow', 'skit', 'shell'],
  deck: ['brolly', 'bellow', 'splice', 'ditto', 'hop', 'angler'],
};
export const NEWFOLK = ['hop', 'brolly', 'splice', 'moor', 'skim', 'bellow', 'limp', 'ditto'];
const HEAVY = ['shell', 'urchin', 'moor'];
export function crowd(rnd, R, q, met) {
  const P = POOL[q.region] || POOL.spit,
    d = DEPTH[q.leg],
    out = [],
    n = q.leg || q.c > 1 ? 3 : 2,
    fresh = P.filter((k) => NEWFOLK.includes(k) && !met.includes(k)),
    star = fresh.length ? fresh[(rnd() * fresh.length) | 0] : null, // somebody you have not seen before comes in on their own
    old = P.filter((k) => !NEWFOLK.includes(k) || met.includes(k) || k === star);
  for (let j = 0; j < n; j++) {
    if (!j && star) {
      out.push(star === 'hop' ? Array(5).fill('hop') : star === 'splice' ? ['splice', 'splice'] : [star]);
      continue;
    }
    let b = 2.4 + d * 0.72 + j * 0.45;
    const w = [];
    while (b > 0.85 && w.length < 4) {
      const c = old.filter((k) => COST[k] <= b + 0.2 && w.filter((x) => x === k).length < 2 && !(k === 'splice' && w.includes('splice')) && !(k === 'huff' && !w.length) && !(HEAVY.includes(k) && w.some((x) => HEAVY.includes(x)))), // prettier-ignore
        k = c[(rnd() * c.length) | 0];
      if (!k) break;
      if (k === 'hop') {
        if (w.includes('hop')) break;
        w.push(...Array(3 + (q.leg > 0 ? 1 : 0)).fill('hop'));
      } else if (k === 'splice') w.push('splice', 'splice');
      else w.push(k);
      b -= COST[k] * (k === 'hop' ? 3.4 : 1);
    }
    out.push(w.length ? w : ['skit']);
  }
  if (q.kind === 'elite' || q.kind === 'deep') {
    const L = P.filter(
        (k) => !['hop', 'splice', 'bell', 'jelly', 'huff', 'ditto'].includes(k) && (!NEWFOLK.includes(k) || met.includes(k)),
      ),
      k = L.length ? L[(rnd() * L.length) | 0] : 'spear',
      t = Object.keys(TRAITS)[(rnd() * 3) | 0];
    out.splice(1, out.length - 1, [k + ':' + t, ...(q.leg ? ['hop', 'hop', 'hop'] : [])]);
  }
  return out;
}
// the rules of the tide you set out on, where they mean anything out here
export function roadRules(run, master) {
  const T = {};
  if (!run.tide) return T;
  T.eased = true;
  T.feint = has(run, 'feint');
  T.rise = has(run, 'rise') && !master;
  T.red = has(run, 'red') && !master && node(run.road).c === 4 * node(run.road).leg + 2 && node(run.road).kind === 'hunt';
  T.turns = has(run, 'both');
  if (master && has(run, 'heard') && node(run.road).kind === 'master') T.learned = habit(run);
  return T;
}
// walks into the place you are standing at. Same for the page and the bots
export function arrive(sim, run, rnd) {
  const R = run.road,
    q = node(R);
  sim.bare = false;
  sim.T = roadRules(run, false);
  sim.A = land(q.region);
  sim.hunter = run.hunt;
  sim.helpers = [];
  const W = crowd(rnd, R, q, R.met);
  if (has(run, 'crown') && !['elite', 'deep'].includes(q.kind)) {
    const L = W[W.length - 1],
      i = L.findIndex((k) => !['hop', 'splice', 'huff', 'jelly', 'bell'].includes(k));
    if (i >= 0) L[i] += '^' + Object.keys(TRAITS)[(rnd() * 3) | 0];
  }
  W.flat().forEach(
    (k) => NEWFOLK.includes(k.split(/[:^]/)[0]) && !R.met.includes(k.split(/[:^]/)[0]) && R.met.push(k.split(/[:^]/)[0]),
  );
  // somebody hopping along the coast road
  const H = run.hunt;
  if (H && !H.done && q.leg >= 1 && q.kind === 'hunt')
    W.splice(1, W.length - 1, ['@pell', ...(has(run, 'post') ? ['post'] : [])]);
  const wet = here(R);
  if (wet) sim.T.flood = true;
  sim.mercy = mercy(run);
  sim.startWaves(W, DEPTH[q.leg], wet ? 'shells' : null, null);
  if (q.region === 'spit') Object.assign(sim.p, { x: -6, z: 0.6, a: Math.PI / 2 });
  if (q.region === 'ring') Object.assign(sim.p, { x: 0, z: 5, a: Math.PI });
  return { W, wet, q };
}
export const mercy = (run) => 1 - Math.min(0.5, 0.125 * (run.road.fell || 0));
// how whoever you met last out here has changed the next one
export function owes(run) {
  const L = run.road.fates || {},
    ks = Object.keys(L),
    k = ks[ks.length - 1];
  return k ? { k, how: L[k] } : null;
}
export function meetMaster(sim, run) {
  const R = run.road,
    q = node(R),
    o = owes(run),
    B = {};
  sim.bare = false;
  sim.T = roadRules(run, true);
  sim.A = land(q.region);
  sim.helpers = [];
  if (o && q.who !== 'rest') {
    if (o.how === 'ate') B.open = MASTERS[q.who].strings[MASTERS[q.who].strings.length - 1];
    if (o.how === 'spared' && o.k === 'pen') B.tell = 1;
    if (o.how === 'spared' && o.k === 'house') B.gift = 1;
  }
  if ((R.fates || {}).horse === 'spared' && q.who !== 'horse') sim.helpers = ['cavalry'];
  if (q.who === 'rest') B.kept = R.kept.slice();
  sim.mercy = mercy(run);
  return sim.startMaster(q.who, DEPTH[q.leg], B);
}
export function settle(run, k, eat) {
  const R = run.road;
  R.fates = { ...(R.fates || {}), [k]: eat ? 'ate' : 'spared' };
}
// a place is dealt with
export function cleared(sim, run) {
  const R = run.road,
    q = node(R);
  R.done[q.id] = 1;
  shoo(R);
  if (q.kind === 'deep') {
    sim.p.max += 25;
    sim.p.hp += 25;
  }
}
// the same, with what main.js hands out itself. Returns 'deep', 'grow' or null
export function takings(sim, run) {
  const q = node(run.road);
  cleared(sim, run);
  if (['whet', 'shell'].includes(q.kind)) claim(sim, q.kind);
  return { hunt: 'grow', elite: 'deep', deep: 'deep' }[q.kind] || null;
}
export function restHere(sim, run) {
  run.road.done[run.road.at] = 1;
  sim.heal(sim.p.max * 0.7);
  sim.p.meter = Math.min(sim.meterCap, sim.p.meter + 1);
}
// ---------------------------------------------------------------- setting out
export const arts = (led) => Object.keys(TECHS).filter((k) => k !== 'cut' && led.m && led.m[k] && led.m[k].ate > 0);
export const lessons = (home) => home.filter((k) => LESSONS[k]);
export function pack(p, art, lesson) {
  if (art && !p.techs.includes(art)) p.techs.push(art);
  if (art) p.tech = art;
  if (lesson) {
    p.lesson[lesson] = 1;
    if (lesson === 'abbot') {
      p.max += 40;
      p.hp += 40;
    }
    if (lesson === 'lamp') p.meter = Math.min(p.meterMax + 1, p.meter + 1);
  }
}
export function begin(rnd, run, led, tide = 0) {
  run.road = newRoad(rnd, led);
  run.after = 1;
  run.spec = [];
  newTide(rnd, run, tide, led.deeds || {});
  run.wet = -1;
  return run;
}
// what to call where you are
export const name = (run) => (node(run.road).kind === 'start' ? 'the raft' : node(run.road).name);
// ---------------------------------------------------------------- saves
export const blankRoad = () => ({ n: 0, done: 0, last: '', kept: 0, sat: 0, asked: 0, day: 0, met: {} });
const num = (v, d, a, b) => (Number.isFinite(v) ? clamp(v, a, b) : d);
export function mendRoadLed(o) {
  o = o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  const B = blankRoad();
  for (const k of ['n', 'done', 'sat', 'asked', 'day']) B[k] = num(o[k], 0, 0, 1e6);
  B.last = typeof o.last === 'string' ? o.last : '';
  B.met = o.met && typeof o.met === 'object' && !Array.isArray(o.met) ? { ...o.met } : {};
  return { ...o, ...B };
}
// a journey in progress. null if there is nothing there to go on with
export function mendRoad(R) {
  if (!R || typeof R !== 'object' || !Number.isFinite(R.seed)) return null;
  const O =
      Array.isArray(R.order) && R.order.length === LEGS && SEAT0.every((k) => R.order.includes(k)) ? R.order : SEAT0.slice(),
    q = { ...R, v: 1, order: O, seed: R.seed | 0 },
    n = chart(q).N.length,
    ids = (L) => (Array.isArray(L) ? L.filter((i) => Number.isInteger(i) && i >= 0 && i < n) : []);
  q.at = Number.isInteger(R.at) && R.at >= 0 && R.at < n ? R.at : 0;
  q.step = num(R.step, 0, 0, 9999) | 0;
  q.w0 = num(R.w0, 0, 0, 3) | 0;
  q.sea = num(R.sea, -2, -4, node(q).c);
  q.fell = num(R.fell, 0, 0, 999) | 0;
  q.taken = num(R.taken, 0, 0, 999) | 0;
  q.path = ids(R.path);
  if (q.path[q.path.length - 1] !== q.at) q.path.push(q.at);
  q.done = Object.fromEntries(Object.entries(R.done && typeof R.done === 'object' ? R.done : {}).filter(([k, v]) => +k < n && v));
  q.kept = (Array.isArray(R.kept) ? R.kept : []).filter((m) => mutation(m)).slice(0, 6);
  q.grown = (Array.isArray(R.grown) ? R.grown : []).filter((m) => mutation(m));
  q.met = (Array.isArray(R.met) ? R.met : []).filter((k) => typeof k === 'string');
  q.fates = Object.fromEntries(Object.entries(R.fates && typeof R.fates === 'object' ? R.fates : {}).filter(([k, v]) => isCoast(k) && ['ate', 'spared'].includes(v))); // prettier-ignore
  return q;
}

// ------------------------------------------------------------------ what the people out here ask about afterwards
export function heed(d, v) {
  const e = v.e,
    to = (k, n = 1) => !!D.add(d, k, n);
  if (v.k === 'gallop') return to('most_met_gallop', v.n);
  if (v.k === 'volley') return !e && to('most_volley', v.n);
  if (v.k === 'delivered') return e.k === 'pen' && e.st === 'broken' && to('feat_returned');
  if (v.k === 'trod') return to('most_trod', v.n);
  if (v.k === 'splash') return to('feat_overboard');
  return false;
}
export const unlifted = (run) => !run.road.taken && !!D.add(run.deeds, 'feat_unlifted');
