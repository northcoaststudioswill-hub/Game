// Three people to look at the front of the game as: somebody new, somebody a few hunts in, and somebody who has done nearly all of it.
import { STEPS } from '../src/unfold.js';
import { MASTERS, BLADES } from '../src/data.js';
import '../src/widedata.js';
const all = (L, v) => Object.fromEntries(L.map((k) => [k, v]));
export const NEW = null;
export const MID = {
  tutDone: 1,
  opt: { diff: 'swim' },
  shore: { v: 1, day: 5, hunts: 5, home: { reed: 1, toad: 1 }, seen: {}, said: {}, mem: {} },
  led: { m: { reed: { ate: 2, spared: 1 }, toad: { ate: 0, spared: 1 }, abbot: { ate: 1, spared: 0 } }, blades: ['drowned', 'needle', 'penance'], blade: 'needle', deeds: { hunt: 5, kill: 90, parry: 70, floor: 3 }, pace: { v: 1, rooms: 40, homes: 5, all: 2, open: { t_sand: 1, sword: 2, wants: 3, pell: 2, marks: 5 }, last: 1 }, lastHunt: { eaten: ['reed'] }, ring: { v: 1, n: 2, has: { ring: 1, trials: 1 }, got: { five: [1, 0, 0] } }, ship: { marks: { doorman: 1 }, show: [], t: 9100, at: 0 } }, // prettier-ignore
  run: { v: 2, floor: 1, room: 2, seats: ['reed', 'abbot', 'thread', 'lamp', 'first'], eaten: ['reed'], deaths: 2, blade: 'needle', p: { hp: 60, max: 100, mut: { eye: 1 }, techs: ['cut', 'reed'], tech: 'reed', blade: 'needle', lesson: {} } }, // prettier-ignore
};
const M = Object.keys(MASTERS);
export const FULL = {
  tutDone: 1,
  opt: { diff: 'swim' },
  ends: { eater: 1, between: 1, school: 1, tide: 1 },
  shore: { v: 1, day: 34, hunts: 34, home: all(M.filter((k) => !['nobody', 'rest'].includes(k)), 1), seen: {}, said: {}, mem: {} }, // prettier-ignore
  led: { m: all(M, { ate: 2, spared: 3 }), blades: Object.keys(BLADES), blade: 'needle', best: 1405, rush: 611, deeds: { hunt: 34, won: 9, end_school: 1, kill: 900, parry: 900, floor: 5 }, grow: { v: 1, n: 30, way: 'plain', worn: ['hat'], open: { 'way:shrimp': 2, 'way:meal': 3, 'way:walked': 4, 'way:window': 6, 'way:loud': 9 }, ate: 'reed' }, tide: { best: 6, done: 5, set: 2, asked: 6, open: 1, below: 1, heard: { place: 1, spoon: 1, plate: 1 } }, road: { n: 3, done: 1, asked: 1 }, upper: { up: 2, top: 3, short: 1, ends: { more: 1 }, met: {} }, pell: { n: 6, how: 'cut' }, pellrun: { v: 1, n: 3, taught: 1 }, kid: { v: 1, st: 'here', n: 1, at: 4, age: 2, name: 'Bracken', trust: 5, mood: 'fine', sk: { cut: 2, parry: 1, slip: 1 } }, mast: { needle: { lv: 3, n: 0, form: 0 } }, ring: { v: 1, n: 12, has: all(['ring', 'trials', 'book', 'album', 'table', 'two'], 1), got: { five: [1, 1, 0], red: [1, 0, 0] }, table: { best: 7, blade: 'needle' } }, tale: { v: 1, open: { bite: 0, student: 2, chair: 4, water: 8, night: 20, door: 22 }, shut: { bite: 2 } }, pace: { v: 1, rooms: 400, homes: 34, all: 3, open: all(STEPS.map((s) => s.id), 9), last: 1 }, lastHunt: { eaten: ['reed', 'cook', 'moth'] }, ship: { marks: { doorman: 1, streak: 1, pell: 1 }, show: [], t: 81000, at: 0 } }, // prettier-ignore
};
// everybody at once: three places, each with somebody in it
export const KEYS = (a, b, c) => ({
  'eat-the-swordmasters.v1': a,
  'eat-the-swordmasters.v1.2': b,
  'eat-the-swordmasters.v1.3': c,
});
