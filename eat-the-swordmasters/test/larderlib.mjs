// Three saves for the larder: somebody new, somebody half way, and somebody who has been everywhere. Made from the tables, so that anything new is in the last one
import '../src/sim.js';
import '../src/growth.js';
import '../src/roadarts.js';
import '../src/upperarts.js';
import { MASTERS, ENEMIES, BLADES, TECHS, ENDINGS } from '../src/data.js';
import { FUSIONS, DUETS, FORKS, MAST } from '../src/forge.js';
import { MUTATIONS, DEEP } from '../src/data.js';
import { PINS } from '../src/liverules.js';
import { FINDS, WANTS } from '../src/wants.js';
import { CHAPTERS } from '../src/tale.js';
import { ALL } from '../src/strangers.js';
import { ARCS } from '../src/talepeople.js';
const map = (L, v) => Object.fromEntries(L.map((k) => [k, v]));
const pace = (o = {}) => ({ v: 1, rooms: 300, homes: 40, all: 3, last: -1, open: {}, ...o });
const opt = { opt: { cap: 0 } };
export const FRESH = {
  tutDone: 1,
  led: { blade: 'drowned', blades: ['drowned'], m: {}, deeds: { hunt: 1, kill: 5, kill_skit: 4, kill_spear: 1, parry: 6 } },
};
export const MID = {
  tutDone: 1,
  shore: { hunts: 9 },
  led: {
    blade: 'needle',
    blades: ['drowned', 'needle', 'penance'],
    m: { reed: { ate: 3, spared: 1 }, toad: { ate: 0, spared: 1 }, abbot: { ate: 1, spared: 2 }, thread: { ate: 1, spared: 0 } },
    deeds: { hunt: 9, died: 14, kill: 160, kill_skit: 60, kill_spear: 30, kill_jelly: 20, kill_shell: 12, kill_eel: 4, kill_clam: 3, master_reed: 4, clean_reed: 1, tech_reed: 5, fuse_reef: 1, met_student: 1, met_grave: 1, met_gambler: 2, mut_eye: 1, mut_long: 2 }, // prettier-ignore
    pace: pace({ rooms: 90, homes: 9, all: 2 }),
    mast: { drowned: { lv: 1, n: 3 }, needle: { lv: 2, n: 0 } },
    pell: { n: 2 },
    lard: { v: 1, met: { reed: 9, abbot: 5, lamp: 2 }, fell: { reed: 5, abbot: 2, lamp: 2 }, quick: { reed: 48.2, abbot: 71 }, ph: { lamp: 1 }, tune: {}, seen: {} }, // prettier-ignore
  },
};
export const FULL = {
  tutDone: 1,
  shore: { hunts: 60 },
  ends: { ...map(Object.keys(ENDINGS), 1), supper: 1, tide: 1 },
  led: {
    blade: 'drowned',
    blades: Object.keys(BLADES),
    best: 1400,
    rush: 200,
    m: Object.fromEntries(Object.keys(MASTERS).map((k, i) => [k, { ate: 2 + (i % 3), spared: 3 + (i % 4) }])),
    deeds: {
      hunt: 60, won: 20, died: 80, kill: 4000, parry: 3000, eat: 900, upper: 4, floor: 5,
      ...Object.fromEntries(Object.keys(ENEMIES).map((k, i) => ['kill_' + k, 5 + i])),
      ...map(['hat', 'guest', 'second', 'snatch', 'post'].map((k) => 'kill_' + k), 2),
      ...map(Object.keys(MASTERS).flatMap((k) => ['master_' + k, 'clean_' + k]), 2),
      ...map(Object.keys(TECHS).map((k) => 'tech_' + k), 9),
      ...map(FUSIONS.map((f) => 'fuse_' + f.id), 1),
      ...map(DUETS.map((f) => 'duet_' + f.id), 1),
      ...map(Object.keys(FORKS).flatMap((k) => FORKS[k].map((f) => `fork_${k}_${f.id}`)), 1),
      ...map([...MUTATIONS, ...DEEP].map((f) => 'mut_' + f.id), 1),
      ...map(ALL().map((f) => 'met_' + f.id), 1),
      ...map(['end_more', 'end_landing', 'end_bottom', 'end_eater', 'end_school', 'end_between'], 1),
    }, // prettier-ignore
    pace: pace(),
    mast: Object.fromEntries(Object.keys(MAST).map((k) => [k, { lv: 3, n: 0, form: 0 }])),
    pell: { n: 9 },
    grow: { v: 1, n: 60, want: [], met: map(WANTS.map((w) => w.id), 1), open: {}, finds: FINDS.map((f) => f.id), way: 'plain', worn: null, turn: {}, told: [], news: [], late: {} }, // prettier-ignore
    tide: {
      best: 11,
      done: 11,
      heard: map(['pool', 'mirror', 'chair', 'place'], 1),
      met: {},
      freed: {},
      open: 1,
      below: 2,
      at: 0,
    },
    road: { n: 5, done: 3, last: '', kept: 2, sat: 1, asked: 1, day: 0, met: {} },
    upper: {
      v: 1,
      up: 5,
      top: 3,
      ends: { more: 1, landing: 1, bottom: 1 },
      met: {},
      dust: 1,
      told: 3,
      made: 1,
      day: 0,
      short: 1,
    },
    wide: { seen: {}, people: {}, riv: map(['nettle', 'plank', 'bunting'], { n: 4, kind: 2, died: 3, all: 80, sword: 'pair' }) },
    live: { v: 1, s: 5, h: 1, pins: map(PINS.map((q) => q.id), 1), slate: {}, said: {}, eve: {}, word: {}, tide: null, light: { i: 6, up: 1, day: 1, n: 2 }, owe: [], snail: 0, big: 0 }, // prettier-ignore
    kid: { v: 2, st: 'away', n: 3, wait: 3, past: [
      { name: 'Elbow', way: 'seat', sword: 'needle', cut: 'It is the elbow.', style: 'parry', n: 1 },
      { name: 'Chin', way: 'garden', sword: 'oar', cut: 'I went round.', style: 'dash', n: 2 },
      { name: 'Left', way: 'eaten', sword: 'stub', cut: 'Is it always like this?', style: 'heavy', n: 3 },
    ] }, // prettier-ignore
    tale: { v: 1, open: map(CHAPTERS.map((q) => q.id), 3), shut: map(CHAPTERS.map((q) => q.id), 6), trace: { 0: 'reed', 1: 'abbot', 2: 'thread', 3: 'lamp' }, arc: Object.fromEntries(Object.keys(ARCS).map((k, i) => [k, { i: i % 5 ? ARCS[k].length : 1, st: '', w: {}, end: null, day: 0, n: 0 }])), bag: [], day: 0, told: 0, still: 0, sig: '', at: 0, top: 1, twice: 0, how: 'done', free: 0, pend: null }, // prettier-ignore
    pellrun: { v: 1, n: 6, won: 2, buttons: 300, last: {}, caught: { y_drowned: 3 }, met: map(['reed', 'toad', 'abbot'], { n: 3, kept: 1, back: 1 }), rack: null, part: 6, told: map(['weather', 'excuse', 'post', 'three', 'room', 'outside', 'wet', 'a_click', 'a_knock', 'both'], 1), ends: { click: 1, knock: 1 }, best: 5, taught: 1, up: 5, wets: 4, by: null, run: null }, // prettier-ignore
    ring: { v: 1, n: 9, has: { ring: 1, trials: 1, album: 1 } },
    lard: { v: 1, met: map(Object.keys(MASTERS), 9), fell: map(Object.keys(MASTERS), 4), quick: map(Object.keys(MASTERS), 41.5), ph: {}, tune: {}, seen: {} }, // prettier-ignore
  },
};
void opt;
export const SAVES = { fresh: FRESH, mid: MID, full: FULL };
