// The hours, the weather, and everything about them that a fight, a save or a bot has to know. Also: what is hidden, the slates on the stair,
// the light, and what the tide brings. No DOM. The words people say are in livetalk.js; what any of it looks like, livesky.js and liveplaces.js.
//
// An hour and a weather are one string, 'dusk.rain'. A hunt starts at some hour and every floor is one later, so nothing on the way up is
// at the hour it was last time. The weather may turn half way up a floor. run.live is plain data, saved with the run:
//   h  the hour of the first floor     s  a number the weather is worked out from     q  how much of it there is: 0 none, 1 hours, 2 everything
//   on  1: it changes fights as well   slate, owe: see below
import { Exact as Math } from './exact.js';
const DT = 1 / 60,
  has = Object.hasOwn,
  obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
export const HOURS = ['dawn', 'day', 'dusk', 'night'],
  SKIES = ['clear', 'rain', 'wind', 'fog'];
export const hash = (...L) => {
  let h = 2166136261;
  for (const v of L) for (const c of String(v)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
};
const at = (L, u) => L[Math.min(L.length - 1, Math.floor(u * L.length))];
// ---------------------------------------------------------------- what hour it is, and what it is doing
// last: led.live, for the hour the last hunt began at. hunts: how many there have been
export function plan(run, rnd, last = {}, hunts = 9) {
  const q = hunts < 1 ? 0 : hunts < 2 ? 1 : 2,
    h = q ? ((last.h ?? 1) + 1 + Math.floor(rnd() * 3)) % 4 : 1;
  return (run.live = { v: 1, h, s: Math.floor(rnd() * 1e9), q, on: 0, owe: [] });
}
const spell = (s, f, i) => {
  // about a third of the time it is not doing anything
  const u = hash(s, f, i);
  return u < 0.31 ? 'clear' : u < 0.55 ? 'rain' : u < 0.77 ? 'wind' : 'fog';
};
export function airOf(run) {
  const L = run && run.live;
  if (!L || !L.q) return { h: 'day', w: 'clear' };
  const f = run.road ? 20 + (run.road.step || 0) : run.upper ? 5 + run.upper.f : run.floor || 0,
    i = (run.room || 0) > 1 ? 1 : 0;
  let w = spell(L.s, f, 0);
  if (i && !run.road) {
    const u = spell(L.s, f, 1);
    w = u === w ? at(SKIES.filter((k) => k !== w), hash(L.s, f, 2)) : u; // prettier-ignore
  }
  return { h: HOURS[(L.h + (run.road ? Math.floor(f / 2) : f)) % 4], w: L.q > 1 ? w : 'clear' };
}
// how the shore is today. force: an evening knows what hour it is
export function shoreAir(day, seed = 1, force = null) {
  const h = HOURS[(day * 3 + Math.floor(day / 4)) % 4],
    w = day < 3 ? 'clear' : spell(seed + 77, day, 0);
  return { h, w, ...force };
}
// ---------------------------------------------------------------- what it does to a fight. sim.livewx is { h, w, a }, or nothing at all
// Small, the same for everybody, and always after a warning. Nothing here ever hurts, moves a mark, or changes a glint.
//   rain   whoever is knocked slides further                 wind   it leans on everybody at once, the way the grass is already going
//   fog    from far enough away they do not begin            dusk   with the low sun behind you, a parry shakes them a little more
//   night  they take a moment longer to see you
export const SAY = {
  rain: ['Rain', 'Whoever is knocked back slides'],
  wind: ['Wind', 'It leans on everybody. Watch which way things blow'],
  fog: ['Fog', 'They cannot start on what they cannot see'],
  dusk: ['Low sun', 'Keep it behind you, and parry'],
  night: ['Night', 'They take a moment longer to see you'],
};
export const mendWx = (q) =>
  q && HOURS.includes(q.h) && SKIES.includes(q.w) ? { h: q.h, w: q.w, a: q.a < 0 ? -1 : 1 } : undefined;
export const GUST = { every: 9, warn: 1, len: 1.3, v: 1.5 };
export const wxFor = (run) => {
  if (!run || !run.live || !run.live.on) return undefined;
  const q = airOf(run);
  return { ...q, a: hash(run.live.s, 'a') < 0.5 ? 1 : -1 };
};
// three people whom nobody ever used to meet, because of what had to be done first. Each of them is out in the weather that they like
export function outIn(run, deeds = {}) {
  const f = [0, 1, 2, 3].flatMap((floor) => [0, 2].map((room) => airOf({ ...run, road: undefined, upper: undefined, floor, room }).w));
  run.seek = run.seek || [];
  run.open = run.open || [];
  for (const [id, w] of [['nurse', 'rain'], ['huff', 'wind'], ['angler', 'fog']]) {
    if (!f.includes(w)) continue;
    if (!run.open.includes('stranger:' + id)) run.open.push('stranger:' + id);
    if (!deeds['met_' + id] && !run.seek.length) run.seek.push(id);
  }
} // prettier-ignore
export const sunZ = -30; // where the low sun is: at the back, off to the side the wind comes from
const leaning = (S, g) => Math.sin((Math.min(1, g / GUST.len) * Math.PI) / 1) * GUST.v * S.livewx.a;
export function step(S) {
  const W = S.livewx;
  if (!W) return;
  const p = S.p;
  if (W.w === 'rain') {
    if (p.st === 'hurt') ((p.x += p.vx * DT * 0.3), (p.z += p.vz * DT * 0.3));
    for (const e of S.enemies)
      if (e.st !== 'dead' && !(e.d && e.d.heavy) && !e.kup) ((e.x += e.vx * DT * 0.3), (e.z += e.vz * DT * 0.3));
  } else if (W.w === 'wind' && S.state === 'fight') {
    const u = (S.gt + 4) % GUST.every,
      g = u - GUST.warn;
    if (u < DT) S.emit('lgust', { a: W.a, warn: 1 });
    if (g >= 0 && g < DT) S.emit('lgust', { a: W.a });
    if (g >= 0 && g < GUST.len) {
      const v = leaning(S, g) * DT;
      if ((p.st === 'free' || p.st === 'guard') && !p.rooted && !(p.y > 0.6)) p.x += v * (p.st === 'guard' ? 0.35 : 1);
      for (const e of S.enemies)
        if ((e.st === 'idle' || e.st === 'stag') && !e.kup && !e.off) e.x += v * (e.master || (e.d && e.d.heavy) ? 0.35 : 1);
    }
  } else if (W.w === 'fog') {
    for (const e of S.enemies)
      if (e.st === 'idle' && !e.master && e.cool < 0.2 && Math.hypot(e.x - p.x, e.z - p.z) > 8.6) e.cool = 0.2;
  }
  if (W.h === 'night') for (const e of S.enemies) if (!e.lvsaw && e.spawnT > 0 && !e.master) ((e.lvsaw = 1), (e.cool += 0.3));
}
// the sun is behind you when they have to look past you to see it
export function parried(S) {
  const W = S.livewx,
    e = S.foe;
  if (!W || W.h !== 'dusk' || !e || !e.postMax || e.st === 'broken' || e.st === 'dead') return;
  const p = S.p,
    dx = e.x - p.x,
    dz = e.z - p.z,
    sx = W.a * 14 - p.x,
    sz = sunZ - p.z,
    k = (dx * sx + dz * sz) / ((Math.hypot(dx, dz) || 1) * (Math.hypot(sx, sz) || 1));
  if (k > -0.35) return;
  e.post += Math.min(9, e.postMax * 0.05);
  S.emit('lsun', { x: e.x, z: e.z, e });
}

// ---------------------------------------------------------------- slates. Somebody hangs one up in an ordinary room, now and then. id: the trial it is
// most like, so doing one opens the way to that one. r: what happened in this room (see Tally). Nothing is lost by not doing it
export const SLATES = [
  { id: 'five', say: 'Parry five', n: 5, k: 'parry' },
  { id: 'red', say: 'Slip through three', n: 3, k: 'slip' },
  { id: 'plates', say: 'Eat two of them', n: 2, k: 'eat' },
  { id: 'slow', say: 'Knock two over with nothing but parries', n: 2, k: 'tipped' },
  { id: 'nothurt', say: 'Do not put your guard up', no: 'guard' },
  { id: 'rooted', say: 'Do not dash', no: 'dash' },
  { id: 'judge', say: 'No more than twenty five cuts', most: 25, k: 'cut' },
  { id: 'arts', say: 'Finish two with an art', n: 2, k: 'art' },
  { id: 'crowd', say: 'Have two on the floor at once', n: 2, k: 'both' },
  { id: 'polite', say: 'Four parries in a row', n: 4, k: 'streak' },
  { id: 'timer', say: 'Be done in fifty seconds', most: 50, k: 't' },
  { id: 'one', say: 'Do not be touched', no: 'hurt' },
];
export const SLATE = Object.fromEntries(SLATES.map((s) => [s.id, s]));
export const left = (q, r) =>
  q.n ? Math.max(0, q.n - (r[q.k] || 0)) : q.no ? ((r[q.no] || 0) > 0 ? -1 : 0) : (r[q.k] || 0) > q.most ? -1 : 0;
// 'done' the moment it is, 'gone' the moment it cannot be, or null. over: the room is
export const judge = (q, r, over) => (left(q, r) < 0 ? 'gone' : q.n ? (left(q, r) === 0 ? 'done' : null) : over ? 'done' : null);
// which to hang up next: the ones never done, easiest first, and never the one that was up last
export function slateFor(run, done, rnd) {
  const L = run.live;
  if (!L || run.room == null || (L.hung && L.hung.key === run.floor * 10 + run.room)) return L && L.hung ? L.hung.id : null;
  const key = run.floor * 10 + run.room;
  if (rnd() > 0.42) return ((L.hung = { key, id: null }), null);
  const pool = SLATES.filter((s) => !done[s.id] && s.id !== L.slate).slice(0, 4),
    q = pool.length ? at(pool, rnd()) : at(SLATES.filter((s) => s.id !== L.slate), rnd()); // prettier-ignore
  L.slate = q.id;
  L.hung = { key, id: q.id };
  return q.id;
}
export class Tally {
  constructor() {
    Object.assign(this, { parry: 0, slip: 0, eat: 0, tipped: 0, guard: 0, dash: 0, cut: 0, art: 0, both: 0, streak: 0, t: 0, hurt: 0, cuts: {} }); // prettier-ignore
  }
  on(v, S) {
    const id = v.e && v.e.id;
    if (v.k === 'parry') ((this.parry++), (this.streak = Math.max(this.streak, S.p.streak)));
    else if (v.k === 'slip') this.slip++;
    else if (v.k === 'bite') this.eat++;
    else if (v.k === 'swing') this.cut++;
    else if (v.k === 'dash') this.dash++;
    else if (v.k === 'hurt' || v.k === 'block') (this.hurt += v.k === 'hurt' ? v.d || 1 : 0), v.k === 'block' && this.guard++;
    else if (v.k === 'hit') id && (this.cuts[id] = v.how || 'cut'); // the last thing that got to them, which is what did it if they go down
    else if (v.k === 'break') {
      if (!this.cuts[id]) this.tipped++;
      this.both = Math.max(this.both, S.enemies.filter((e) => e.st === 'broken').length);
    } else if (v.k === 'kill' && this.cuts[id] === 'tech') this.art++;
    if (v.k === 'parry') this.guard++;
  } // prettier-ignore
}

// ---------------------------------------------------------------- what is hidden
// Each is one small thing in one place that does something if you are kind to it, or rude to it, or only there at the right time. Nobody mentions
// them. What you come away with goes in the tin, and the tin is a musical box: every thing in it is a pin on the drum. Until they are all
// there the tune has holes in it, and that is the only place that says how many.
//   on     the place: a floor and which of its rooms ('m' is where the master sits), or 'shore'
//   when   an hour or a weather, or several        past   something that has to be in the tin already
//   do     stand: be still beside it for n seconds    cut, tap (raise your guard), bump (walk into it): n times     the rest have their own ways
//   gives  hp (a little more health), charge, heal: for this hunt, or the next one if you are at home
export const PINS = [
  { id: 'frog', on: 'reeds0', when: ['rain'], do: 'stand', n: 2, gives: 'heal', name: 'A leaf, sat on', say: 'It got on, and stayed until it had finished' },
  { id: 'sock', on: 'reeds0', when: ['wind'], do: 'bump', n: 1, gives: 'hp', name: 'A sock', say: 'One of eight. They have stopped looking' },
  { id: 'egg', on: 'reeds1', when: ['dawn', 'day'], do: 'stand', n: 3, gives: 'hp', name: 'Half an eggshell', say: 'It only needed somebody to sit by it. It thinks that you are its mother' },
  { id: 'post', on: 'reeds2', do: 'cut', n: 7, gives: 'charge', name: 'A splinter', say: 'You hit it seven times. It bowed' },
  { id: 'gap', on: 'reedsm', do: 'stand', n: 3, gives: 'heal', name: 'A label with no name on it', say: 'There was a gap in the row. It is about your width' },
  { id: 'match', on: 'abbey0', when: ['dusk', 'night'], do: 'cut', n: 3, gives: 'charge', name: 'One match', say: 'You put it out three times. Somebody small handed you the matches' },
  { id: 'lid', on: 'abbey1', do: 'cut', n: 4, gives: 'heal', name: 'A lid that fits nothing', say: 'It was not the pot that was rattling' },
  { id: 'ship', on: 'abbey2', when: ['fog', 'night'], do: 'tap', n: 3, gives: 'charge', name: 'A brass button', say: 'Three short. You gave it three back. It is still telling people' },
  { id: 'bow', on: 'abbeym', when: ['dawn', 'fog'], do: 'stand', n: 3, gives: 'hp', name: 'A bell with no tongue', say: 'You stood under it. It thought that it had rung' },
  { id: 'shuttle', on: 'weir0', when: ['wind', 'day'], do: 'cut', n: 3, gives: 'charge', name: 'A shuttle', say: 'It had been going back and forth since before there was any cloth' },
  { id: 'halves', on: 'weir1', do: 'bump', n: 2, gives: 'hp', name: 'Both halves of a button', say: 'They rolled off in opposite directions, and met round the back' },
  { id: 'scale', on: 'weir2', when: ['night', 'rain'], do: 'cut', n: 2, gives: 'heal', name: 'A scale', say: 'It had got caught among the swords. It swam off, upwards' },
  { id: 'warm', on: 'deep0', past: 'match', do: 'stand', n: 2.5, gives: 'heal', name: 'A wick', say: 'It was the only one out. You had a match' },
  { id: 'tooth', on: 'deep1', do: 'tap', n: 2, gives: 'hp', name: 'A very large tooth', say: 'It winked first' },
  { id: 'boat', on: 'deep2', do: 'bump', n: 1, gives: 'charge', name: 'A paper boat', say: 'There was one adrift for everybody. This was yours. It has gone on ahead' },
  { id: 'crumb', on: 'stair0', do: 'cut', n: 5, gives: 'heal', name: 'A crumb', say: 'Five clean plates. One of them was not quite' },
  { id: 'handle', on: 'wheel1', do: 'bump', n: 2, gives: 'hp', name: 'A handle', say: 'It had been going to fall since Tuesday. You caught the last one' },
  { id: 'cup', on: 'wheel2', do: 'room', n: 1, gives: 'heal', name: 'A cup the size of a thimble', say: 'You were asked in' },
  { id: 'house', on: 'glass', do: 'follow', n: 3, gives: 'hp', name: 'A house, empty', say: 'You were both going the same way. It has moved' },
  { id: 'pencil', on: 'boards', do: 'stand', n: 3, gives: 'charge', name: 'The end of a pencil', say: 'Somebody had drawn round where you would be. You fitted' },
  { id: 'feather', on: 'spit', do: 'stand', n: 3, gives: 'hp', name: 'A grey feather', say: 'There was a post missing. You are about the right height' },
  { id: 'cork', on: 'open', past: 'ship', do: 'cut', n: 1, gives: 'charge', name: 'A cork', say: '“Have you got this?” it said. “Three short, if you have”' },
  // on the sand
  { id: 'star', on: 'shore', when: ['night'], do: 'star', n: 9, gives: 'charge', name: 'A warm stone', say: 'It came down quite near. It said that it was sorry' },
  { id: 'skim', on: 'shore', when: ['clear', 'fog'], do: 'skim', n: 3, gives: 'hp', name: 'A flat stone', say: 'You cut the sea, and the cut went on by itself. Eleven. The sea was counting' },
  { id: 'round', on: 'shore', when: ['dusk', 'night'], do: 'round', n: 3, gives: 'heal', name: 'A pinch of sand', say: 'Three times round the fire. By the second, there was somebody behind you' },
  { id: 'crab', on: 'shore', past: 'sock', do: 'crab', n: 4, gives: 'hp', name: 'A very small key', say: 'It had the other seven' },
  { id: 'bird', on: 'shore', past: 'egg', when: ['dawn', 'day'], do: 'bird', n: 5, gives: 'charge', name: 'What the bird said', say: 'It said it, and you said it back. It has told everybody that you can talk' },
  { id: 'corner', on: 'shore', past: 'pencil', do: 'picture', n: 1, gives: 'heal', name: 'The corner of a picture', say: 'You put yourself in. You are the one at the back' },
]; // prettier-ignore
export const PIN = Object.fromEntries(PINS.map((q) => [q.id, q]));
// the tune, a note for each: steps of a scale from C, and how long. It is only a small one
export const TUNE = [
  [4, 1], [5, 1], [6, 1], [7, 2], [4, 1], [6, 1.5], [5, 0.5], [4, 1], [2, 3],
  [4, 1], [5, 1], [6, 1], [8, 2], [7, 1], [6, 1], [5, 1], [4, 1], [5, 3],
  [7, 1], [8, 1], [9, 1], [11, 2], [9, 1], [8, 1], [7, 1], [6, 1], [5, 1], [4, 3],
]; // prettier-ignore
const MAJ = [0, 2, 4, 5, 7, 9, 11];
export const pitch = (n) => 261.63 * globalThis.Math.pow(2, (MAJ[n % 7] + 12 * Math.floor(n / 7)) / 12);
export const count = (L) => PINS.filter((q) => (L.pins || {})[q.id]).length;
export const full = (L) => count(L) === PINS.length;
const fits = (q, air) => !q.when || q.when.includes(air.h) || q.when.includes(air.w);
// what is hidden in the place you are standing in, today
export const hidden = (key, air, pins = {}) => PINS.find((q) => (q.on === key || (key.startsWith(q.on) && /^(glass|boards|spit|open)$/.test(q.on))) && !pins[q.id] && fits(q, air) && (!q.past || pins[q.past])) || null; // prettier-ignore
// one of them, being tried. see: { d (how far away you are), still, cut, tap, bump, dt }. Gives back 'on' when something has happened, 'done'
export class Try {
  constructor(q) {
    Object.assign(this, { q, v: 0, near: 0 });
  }
  step(s) {
    const { q } = this;
    if (this.v >= q.n) return null;
    this.near = s.d < 2.3;
    const was = this.v;
    if (q.do === 'stand') this.v = this.near && s.still ? this.v + s.dt : Math.max(0, this.v - s.dt * 2);
    else if (q.do === 'cut' ? s.cut : q.do === 'tap' ? s.tap && s.d < 4.2 : q.do === 'bump' ? s.bump : false) this.v++;
    return this.v >= q.n ? 'done' : this.v > was && q.do !== 'stand' ? 'on' : null;
  }
}

// ---------------------------------------------------------------- the light. After the last ending there is somewhere to put one
// Each part wants one thing that is up the stair, and nearly all of them want a particular sort of evening. is(e): e is { k: 'master' | 'room' | 'home', air, ... }
export const LIGHT = [
  { id: 'stones', want: 'Beat a master in the rain', mark: ['STONES', 'IN THE RAIN'], is: (e) => e.k === 'master' && e.air.w === 'rain', by: 'abbot', got: 'Stones. They are better wet. They stay where you put them.' },
  { id: 'steps', want: 'Climb three floors in one hunt', mark: ['STEPS', 'THREE FLOORS'], is: (e) => e.k === 'master' && e.n >= 3, by: 'joiner', got: 'Steps, on the inside. There are nineteen. He stopped at nineteen.' },
  { id: 'wall', want: 'Clear a room at dawn and not be hurt', mark: ['A WALL', 'AT DAWN'], is: (e) => e.k === 'room' && e.air.h === 'dawn' && !e.hurt, by: 'clay', got: 'A wall. It leans a bit. It is leaning towards the sea, to hear.' },
  { id: 'glass', want: 'Beat a master at night', mark: ['GLASS', 'AT NIGHT'], is: (e) => e.k === 'master' && e.air.h === 'night', by: 'lamp', got: 'Glass, all the way round. Everybody has looked through it at everybody.' },
  { id: 'bell', want: 'Clear a room in the fog', mark: ['A BELL', 'IN THE FOG'], is: (e) => e.k === 'room' && e.air.w === 'fog', by: 'clock', got: 'A bell, for when it is no use looking.' },
  { id: 'oil', want: 'Spare somebody at dusk', mark: ['OIL', 'AT DUSK'], is: (e) => e.k === 'master' && !e.ate && e.air.h === 'dusk', by: 'cook', got: 'Oil. It smells of supper. Whoever is out there will know what time it is.' },
  { id: 'lit', want: 'Come home, and light it', mark: ['LIGHT IT', ''], is: (e) => e.k === 'lit', by: null, got: '' },
]; // prettier-ignore
export const wanted = (L) => (L.light ? LIGHT[Math.min(L.light.i, LIGHT.length)] || null : null);
// something has been done. Gives back the part, if that was what was wanted
export function built(L, e) {
  const q = L.light && !L.light.up && wanted(L);
  if (!q || !q.is(e)) return null;
  L.light.up = 1; // it goes up when you are next at home
  return q;
}
// who has come in by it, once it is lit: one more every so often, for good
export const CALLERS = 7;

// ---------------------------------------------------------------- what the tide brings. One thing on every day that is not the last day, whichever way
// the clock has gone. The next one is the next one however long you were away, so nothing is ever missed, and there is nothing to be had by meddling
export const DECK = 20;
const order = (seed, i) => {
  // the whole of it, in an order of your own, and then all of it again in another
  const r = Math.floor(i / DECK),
    L = Array.from({ length: DECK }, (_, k) => k).sort((a, b) => hash(seed, r, a) - hash(seed, r, b));
  return L[i % DECK];
};
export function tide(L, today) {
  const t = L.tide || (L.tide = { d: '', i: -1, got: 1 });
  if (t.d === today) return t.got ? null : order(L.s, t.i);
  // whatever was not picked up is still there tomorrow
  t.d = today;
  if (t.got) ((t.i += 1), (t.got = 0));
  return order(L.s, t.i);
}

// ---------------------------------------------------------------- what is kept: led.live
export const blank = (s = 1) => ({
  v: 1,
  s,
  h: 1,
  pins: {},
  slate: {},
  said: {},
  eve: {},
  word: {},
  tide: null,
  light: null,
  owe: [],
  snail: 0,
  big: 0,
});
const nums = (o) => Object.fromEntries(Object.entries(obj(o)).filter(([, v]) => Number.isFinite(v)));
export function mend(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const n = (v, d) => (Number.isFinite(v) ? v : d),
    L = { ...blank(), ...o, v: 1, s: n(o.s, 1), h: ((n(o.h, 1) % 4) + 4) % 4 };
  L.pins = Object.fromEntries(Object.entries(nums(o.pins)).filter(([k]) => has(PIN, k)));
  L.slate = Object.fromEntries(Object.entries(nums(o.slate)).filter(([k]) => has(SLATE, k)));
  for (const k of ['said', 'eve', 'word']) L[k] = nums(o[k]);
  L.owe = mendOwe(o.owe);
  for (const k of ['snail', 'big']) L[k] = Math.max(0, n(o[k], 0));
  const t = obj(o.tide);
  L.tide = o.tide ? { d: String(t.d || '').slice(0, 12), i: Math.max(-1, n(t.i, -1) | 0), got: t.got === 0 ? 0 : 1 } : null;
  const l = obj(o.light);
  L.light = o.light ? { i: Math.max(0, Math.min(LIGHT.length, n(l.i, 0) | 0)), up: l.up ? 1 : 0, day: n(l.day, 0), n: Math.max(0, Math.min(CALLERS, n(l.n, 0) | 0)) } : null; // prettier-ignore
  return L;
}
const mendOwe = (L) => (Array.isArray(L) ? L : []).filter((k) => ['hp', 'charge', 'heal'].includes(k)).slice(0, 9);
export function mendLive(r) {
  const L = r.live;
  if (!L || typeof L !== 'object' || !Number.isFinite(L.h) || !Number.isFinite(L.s)) return void delete r.live;
  r.live = { ...L, v: 1, h: ((L.h % 4) + 4) % 4, q: [0, 1, 2].includes(L.q) ? L.q : 2, on: L.on ? 1 : 0, owe: mendOwe(L.owe) };
  if (L.hung && !((L.hung.id === null || has(SLATE, L.hung.id || '')) && Number.isFinite(L.hung.key))) delete r.live.hung;
  if (L.slate && !has(SLATE, L.slate)) delete r.live.slate;
}
// between fights only: what is owed is paid out. Gives back what there is to say about it
export function pay(sim, L) {
  const p = sim.p,
    n = (k) => L.filter((q) => q === k).length,
    out = [];
  if (n('hp')) ((p.max += 6 * n('hp')), (p.hp += 6 * n('hp')), out.push(`+${6 * n('hp')} health`));
  if (n('charge')) ((p.meter = Math.min(sim.meterCap, p.meter + n('charge'))), out.push('an art charge'));
  if (n('heal')) (sim.heal(25 * n('heal')), out.push('a rest'));
  return out;
}
