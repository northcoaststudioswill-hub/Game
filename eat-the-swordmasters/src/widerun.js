// How long the stair is, and what is on it: how many rooms a floor has, which set piece is in the middle of each, what kind of ground each
// room stands on, who has come looking for you, and the stops where nobody fights and something is decided. No DOM: the page and the bots
// both ask here.
//
// A long hunt has run.wide. A hunt from before has not, and is exactly as long as it was. run.wide is plain data and saved with the run:
//   n     rooms on each of the first four floors        top   1: there is a room before the last master
//   pc    the set piece of each floor                   mid   which stop it is (0 is the first)
//   on    what may turn up: { lands, folk (0 to 2), riv, err, grow }    at  the ground of the room you are in, so that it is the same again
//   riv   who has come: [{ id, f, done }]               err   errands done, and what is still owed: { loan, seed, pawn }
import { PLACES } from './wideground.js';
import { PIECES, piecesOf } from './wideset.js';
import { RIVALS } from './widerivals.js';
import { ERRANDS, errandsOpen } from './wideerrands.js';
export const ROOMS = 3; // fights per floor before the master, on the stair as it first was
// ================================================================ the one place that says how many rooms there are
// f 0 to 3: the floors with rooms. 4: the last master, who may have one room before them. Anything above that is somebody else's stair:
// give run.above a number for it
export function rooms(run, f = (run && run.floor) || 0) {
  const w = run && run.wide;
  if (run && run.upper) return 3; // above the chair (upper.js) every floor is three rooms, and then somebody
  if (f > 4) return typeof (run && run.above) === 'number' ? run.above : ROOMS;
  if (f === 4) return w && w.top ? 1 : 0;
  return (w && w.n) || ROOMS;
}
const has = (o, k) => Object.hasOwn(o, k),
  pick = (rnd, L) => L[(rnd() * L.length) | 0];
// what a hunt is going to be, as far as it is known now. has(id): has it turned up yet (unfold.js)? seen: led.wide.seen, how often each
export function plan(run, rnd, open, seen = {}) {
  const pc = [0, 1, 2, 3, 4].map((f) => {
      const L = piecesOf(f),
        least = Math.min(...L.map((k) => seen[k] || 0)),
        q = L.filter((k) => (seen[k] || 0) === least);
      return pick(rnd, q);
    }),
    who = Object.keys(RIVALS);
  // two of them have come looking for you, and not on the floor Pell is on
  const F = [0, 1, 2, 3].filter((f) => !(run.hunt && run.hunt.f === f)),
    riv = [];
  const met = seen.riv || {};
  who.sort((a, b) => (met[a] || 0) - (met[b] || 0));
  // Somebody part way through what they have to say has come back to say it, and stands lower down, where you will get to them. All three of
  // them have something to say three times, and one of them has something to give you after that (wide.js)
  const begun = who
      .filter((k) => met[k] > 0 && met[k] < 3)
      .sort((a, b) => (b === 'nettle') - (a === 'nettle') || met[b] - met[a]),
    first = who.splice(begun.length && rnd() < 0.75 ? who.indexOf(begun[0]) : rnd() < 0.7 ? 0 : (rnd() * who.length) | 0, 1)[0],
    second = pick(rnd, who),
    a = F.splice((rnd() * Math.min(2, F.length)) | 0, 1)[0],
    b = F[F.length - 1 - ((rnd() * Math.min(2, F.length)) | 0)];
  riv.push({ id: first, f: Math.min(a, b) }, { id: second, f: Math.max(a, b) });
  run.wide = {
    v: 1,
    n: ROOMS,
    top: 0,
    mid: -1,
    pc,
    riv,
    err: {},
    last: [],
    at: null,
    on: { lands: 0, folk: 0, riv: 0, err: 0, grow: 0 },
  };
  lengthen(run, open);
  return run.wide;
}
// called again whenever something new has turned up, so that a stair can be longer at the top than it was at the bottom
export function lengthen(run, open) {
  const w = run.wide;
  if (!w) return;
  const n = open('wlong') ? 5 : open('wpiece') ? 4 : ROOMS;
  w.n = Math.max(w.n, n);
  w.mid = open('wpiece') ? 2 : -1;
  w.top = open('wlong') ? 1 : 0;
  w.on = {
    lands: open('wlands') ? 1 : 0,
    folk: open('wfolk2') ? 2 : open('wfolk') ? 1 : 0,
    riv: open('wrivals') ? 1 : 0,
    err: open('werrands') ? 1 : 0,
    grow: open('wgrow') ? 1 : 0,
  };
}
// everything, for bots and for the ring round the last floor
export const whole = () => true;
// ---------------------------------------------------------------- is this stop the set piece?
export function pieceAt(run, f = run.floor, r = run.room) {
  const w = run.wide;
  if (!w || run.rush || run.road || run.below) return null;
  if (f === 4) return w.top && r === 0 ? w.pc[4] : null;
  return f < 4 && r === w.mid && r < rooms(run, f) ? w.pc[f] : null;
}
export const isPiece = (door) => typeof door === 'string' && door.startsWith('p_') && has(PIECES, door.slice(2));
export const isErrand = (door) => typeof door === 'string' && door.startsWith('e_') && has(ERRANDS, door.slice(2));
// for DOORS in run.js
export const WDOORS = Object.fromEntries([
  ...Object.entries(PIECES).map(([k, q]) => ['p_' + k, { name: q.name, gives: q.gives, desc: q.how[1] }]),
  ...Object.entries(ERRANDS).map(([k, q]) => ['e_' + k, { name: q.name, gives: q.gives, desc: q.desc }]),
]);
export const WTHROUGH = Object.fromEntries([
  ...Object.entries(PIECES).map(([k, q]) => ['p_' + k, q.through]),
  ...Object.entries(ERRANDS).map(([k, q]) => ['e_' + k, q.through]),
]);
// one of the three ways on is sometimes an errand
export function errandDoor(rnd, run) {
  const w = run.wide;
  if (!w || !w.on.err || run.floor > 3) return null;
  const L = errandsOpen(run);
  if (!L.length || w.errF === run.floor || rnd() > 0.72) return null;
  const fresh = L.filter((k) => (run.pacenew || []).includes('e_' + k)); // one you have never stopped at, if there is one
  return 'e_' + pick(rnd, fresh.length ? fresh : L);
}
// ---------------------------------------------------------------- the ground
// call as you walk into an ordinary room. Gives the same answer for the same room, so dying and coming back changes nothing
export function groundFor(run, rnd) {
  const w = run.wide;
  if (!w || !w.on.lands || run.floor > 3 || run.rush || run.road) return null;
  const key = run.floor * 10 + run.room;
  if (w.at && w.at.key === key) return w.at.g;
  const L = Object.keys(PLACES).filter((k) => PLACES[k].f === run.floor && !w.last.includes(k)),
    g = run.room === 0 && run.floor === 0 && !w.last.length ? null : rnd() < 0.8 && L.length ? pick(rnd, L) : null;
  w.at = { key, g };
  if (g) w.last = [...w.last, g].slice(-3);
  return g;
}
export const hazFor = (g, haz) => (g && PLACES[g].haz === false ? null : haz);
// who else may be in a wave, by floor. Half of them come first
const FOLK = [
  [['pod', 'cask'], ['doze']],
  [
    ['crock', 'pod'],
    ['ladle', 'cask'],
  ],
  [
    ['kite', 'stitch'],
    ['drum', 'doze'],
  ],
  [
    ['snuff', 'kite'],
    ['pane', 'drum', 'crock'],
  ],
];
export const folk = (run) => {
  const w = run.wide,
    n = w ? w.on.folk : 0,
    F = FOLK[run.floor];
  return !n || !F ? [] : n > 1 ? F.flat() : F[0];
};
// who has come looking for you in this room, if anybody: '@nettle'
export function rivalAt(run) {
  const w = run.wide;
  if (!w || !w.on.riv || run.rush || run.room < 1 || run.door === 'elite') return null;
  const q = w.riv.find((r) => !r.done && run.floor >= r.f);
  if (!q || w.rivF === run.floor) return null;
  return '@' + q.id;
}
// ---------------------------------------------------------------- saves
export function mendWide(run) {
  const w = run.wide,
    o = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
  if (!o(w)) {
    delete run.wide;
    return;
  }
  const num = (v, d, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v | 0)) : d);
  w.n = num(w.n, ROOMS, ROOMS, 5);
  w.top = w.top ? 1 : 0;
  w.mid = num(w.mid, -1, -1, w.n - 1);
  const pc = Array.isArray(w.pc) ? w.pc : [];
  w.pc = [0, 1, 2, 3, 4].map((f) => (has(PIECES, pc[f] || '') && PIECES[pc[f]].f === f ? pc[f] : piecesOf(f)[0]));
  w.riv = (Array.isArray(w.riv) ? w.riv : []).filter((r) => o(r) && has(RIVALS, r.id || '') && Number.isFinite(r.f));
  w.err = o(w.err) || {};
  w.last = (Array.isArray(w.last) ? w.last : []).filter((k) => has(PLACES, k));
  w.at = o(w.at) && (w.at.g === null || has(PLACES, w.at.g || '')) ? w.at : null;
  const on = o(w.on) || {};
  w.on = {
    lands: num(on.lands, 0, 0, 1),
    folk: num(on.folk, 0, 0, 2),
    riv: num(on.riv, 0, 0, 1),
    err: num(on.err, 0, 0, 1),
    grow: num(on.grow, 0, 0, 1),
  };
}
