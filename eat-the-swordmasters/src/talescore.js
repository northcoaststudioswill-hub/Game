// The rest of the music, added to the same book (score.js). Two tunes run through all of it now.
// Yours is the hunger motif, 1 5 4 2: a leap up, and a sag that stops short of home. Hers is the whistle, 5 6 8 5: three steps, breathing in, and
// back to where she was. She is in the writing, in the scabbard and under the step. At the very end they are played together, and yours goes home.
//
// A theme may carry `over`: a second tune, played by `alt` on top of the first once a fight is properly on. `modes`: what it is played in, turn by turn.
// at: 1 means that this is a place, with its own air (AIR); a master keeps the air of wherever it is.
//
// ---- For the floors above the chair: up1 up2 up3 are places, upm1 to upm5 are masters, uplast is the last of it and upopen is what is on the far side.
// ---- Give them out in MAP: MAP.somefloor = 'up1'; MAP.somemaster = 'upm3'. Anything not in MAP and not in the book plays 'other'.
import { THEMES, STINGS, MAP, AIR } from './score.js';
Object.assign(THEMES, {
  // the first thing anybody hears. The tune, as if it were about somebody important
  title: {
    gain: 1.26, bpm: 80, bar: 16, cuts: [0, 8], root: 45, mode: 'dorian', lead: 'horn', alt: 'hum', oct: 1, pad: 'organ', comp: 'gut', at: 1,
    A: '0/6 4/6 3/4 | 1/12 ./4 | 2/6 3/6 1/4 | 0/12 ./4 | 0/6 4/6 5/4 | 7/8 6/8 | 4/6 3/6 1/4 | 2/12 ./4',
    a: '0 0|4 4|0 6|0 0|0 3|0 4|0 4|0 0',
    B: '4/8 5/8 | 7/12 4/4 | 5/6 4/6 3/4 | 1/16 | 4/8 6/8 | 8/8 7/8 | 5/6 3/6 1/4 | 0/16',
    b: '0 3|0 0|3 3|4 4|4 4|4 3|3 6|0 0',
    form: 'ABA', compPat: 'x...x.x...x.x...', bassPat: 'r.......5.......',
    drums: ['k: K.......k....... / s: ....s.......s.s.', 't: ....t.......t...', 'm: ............m.m. / w: x.....x...x.....'],
    amb: 'surf',
  },
  // a page being turned. Hers, for the first time
  chapter: {
    gain: 1.3, bpm: 66, bar: 12, cuts: [0], root: 50, mode: 'dorian', lead: 'glass', alt: 'hum', oct: 1, pad: 'organ', comp: 'gut', at: 1,
    A: '4/4 5/4 7/4 | 4/8 ./4 | 4/4 5/4 8/4 | 7/8 ./4 | 4/4 5/4 7/4 | 3/4 2/4 1/4 | 2/4 1/4 -1/4 | 0/8 ./4',
    a: '0|0|4|3|0|1|4|0',
    B: '7/6 6/2 5/4 | 4/12 | 5/6 4/2 3/4 | 2/12 | 3/4 4/4 5/4 | 4/4 2/4 0/4 | 1/8 -1/4 | 0/12',
    b: '3|0|3|0|3|0|4|0',
    form: 'ABA', compPat: 'x...x...x...', bassPat: 'r...........',
    drums: ['s: ....s...s...', 'k: k...........', 'w: x...x...x...'],
    amb: 'surf',
  },
  // home, after the top. The same tune in the wrong light
  shore2: {
    gain: 1.2, bpm: 70, bar: 12, cuts: [0, 4, 8], root: 52, mode: 'dorian', lead: 'hum', alt: 'glass', oct: 1, pad: 'organ', comp: 'gut', at: 1,
    A: '0/4 4/4 3/4 | 1/8 ./4 | 2/4 3/4 1/4 | 0/8 ./4 | 2/4 4/4 5/4 | 4/8 2/4 | 3/4 1/4 -1/4 | 0/12',
    a: '0 0 3|6|0 3 6|0|0 0 3|0|3 6 4|0',
    B: '4/6 5/2 7/4 | 4/8 2/4 | 3/6 4/2 5/4 | 4/12 | 7/4 6/4 4/4 | 5/8 3/4 | 2/4 1/4 -1/4 | 0/12',
    b: '0|0|3|0|0 4 4|3|0 4 4|0',
    form: 'ABA', compPat: 'x.....x.x...', bassPat: 'r.......5...',
    drums: ['s: s.....s.....', 'k: k.....k.....', 'w: ..x...x...x.'],
    amb: 'surf',
  },
  // home, with everybody in it. Both tunes, and room for them
  shore3: {
    gain: 1.14, bpm: 86, bar: 12, cuts: [0, 4, 8], root: 53, mode: 'major', lead: 'hum', alt: 'glass', oct: 1, pad: 'organ', comp: 'gut', arp: 1, at: 1,
    A: '0/4 4/4 3/4 | 1/8 2/4 | 3/4 5/4 4/4 | 2/8 0/4 | 2/4 4/4 5/4 | 7/8 5/4 | 4/4 2/4 1/4 | 0/12',
    a: '0 0 3|4|3 3 0|0|0 0 3|3|0 0 4|0',
    B: '4/4 5/4 7/4 | 4/8 2/4 | 4/4 5/4 8/4 | 7/12 | 9/4 7/4 5/4 | 4/8 2/4 | 1/4 3/4 -1/4 | 0/12',
    b: '0 3 0|0|0 3 4|0|0 0 3|0|4|0',
    over: { A: '7/12 | 6/8 8/4 | 7/8 9/4 | 9/12 | 9/8 10/4 | 10/8 7/4 | 9/8 8/4 | 7/12', B: '0/4 3/4 2/4 | 0/12 | 0/4 3/4 6/4 | 4/12 | 2/8 3/4 | 0/12 | 1/8 4/4 | 2/12' },
    form: 'ABA', compPat: 'x.x.x.x.x.x.', bassPat: 'r.......5...',
    drums: ['s: s...s...s... / k: k...........', 'w: ....x...x.x.', 't: ........t...'],
    amb: 'surf',
  },
  // the table laid all the way down the beach
  night: {
    gain: 1.1, bpm: 92, bar: 16, cuts: [0, 8], root: 48, mode: 'major', lead: 'gut', alt: 'glass', oct: 1, pad: 'organ', comp: 'wood', at: 1,
    A: '0/4 4/4 3/4 1/4 | 2/8 0/8 | 0/4 4/4 5/4 7/4 | 4/12 ./4 | 5/4 4/4 3/4 5/4 | 4/8 2/8 | 3/4 1/4 -1/4 1/4 | 0/12 ./4',
    a: '0 4|0 0|0 3|0 0|3 3|0 0|4 4|0 0',
    B: '4/6 5/2 7/8 | 6/4 5/4 4/8 | 3/6 4/2 5/8 | 4/8 2/8 | 4/6 5/2 7/8 | 7/4 8/4 5/8 | 4/4 2/4 1/4 -1/4 | 0/16',
    b: '0 0|4 0|3 3|0 0|0 0|3 3|0 4|0 0',
    over: { A: '7/8 6/8 | 9/16 | 7/16 | 9/8 7/8 | 7/8 10/8 | 9/16 | 8/8 6/8 | 7/16', B: '9/16 | 8/8 7/8 | 7/8 10/8 | 9/16 | 9/16 | 10/16 | 9/8 8/8 | 7/16' },
    form: 'AABA', compPat: 'x.x...x.x...x.x.', bassPat: 'r.......5.......',
    drums: ['k: k.......k....... / s: ..s...s...s...s.', 't: ....t.......t...', 'w: x..x..x...x.x...'],
    amb: 'snaps',
  },
  // ---------------------------------------------------------------- the student. Seven to a bar: it keeps nearly falling over
  kid: {
    gain: 0.98, bpm: 126, bar: 14, cuts: [0, 6], root: 55, mode: 'major', lead: 'wood', alt: 'gut', oct: 1, pad: null, comp: 'gut', at: 1,
    A: '0/2 2/2 4/2 2/4 ./4 | 0/2 2/2 4/2 5/4 ./4 | 4/2 3/2 2/2 1/4 ./4 | 2/6 ./8 | 0/2 2/2 4/2 2/4 ./4 | 0/2 2/2 4/2 7/4 ./4 | 6/2 4/2 3/2 1/4 ./4 | 0/6 ./8',
    a: '0 0|0 3|0 4|0 0|0 0|0 0|4 4|0 0',
    B: '4/4 5/2 4/4 2/4 | 3/4 4/2 3/4 1/4 | 2/4 3/2 2/4 0/4 | 1/6 ./8 | 4/4 5/2 4/4 2/4 | 5/4 6/2 7/4 5/4 | 4/4 2/2 1/4 -1/4 | 0/6 ./8',
    b: '0 0|3 1|0 0|4 4|0 0|3 3|0 4|0 0',
    form: 'AABA', compPat: 'x.....x...x...', bassPat: 'r.....5.......',
    drums: ['w: x.....x....... / s: ..s.s...s.s.s.', 'k: K.....k....... / c: ..........x.x.', 't: ......t....... / m: ............mm'],
    amb: 'surf',
  },
  // the same tune, with its feet under it
  kidduel: {
    gain: 0.75, bpm: 140, bar: 16, cuts: [0, 8], root: 53, mode: 'dorian', lead: 'reed', alt: 'gut', oct: 1, pad: null, comp: 'gut',
    A: '0/2 2/2 4/2 2/2 4/4 ./4 | 0/2 2/2 4/2 5/2 7/8 | 6/2 5/2 4/2 3/2 4/4 1/4 | 2/8 ./8 | 0/2 2/2 4/2 2/2 4/4 0/4 | 7/2 6/2 5/2 4/2 5/8 | 6/4 4/2 3/2 1/4 3/4 | 0/8 ./8',
    a: '0 0|0 0|4 4|0 0|0 0|0 3|4 6|0 0',
    B: '4/4 5/4 4/4 2/4 | 3/4 4/4 3/8 | 5/4 6/4 5/4 7/4 | 4/8 2/8 | 7/4 8/4 9/8 | 8/4 6/4 4/8 | 5/4 3/4 1/4 3/4 | 0/16',
    b: '0 0|3 3|3 3|0 0|0 0|4 4|3 6|0 0',
    over: { A: '7/16 | 9/8 7/8 | 8/8 6/8 | 9/16 | 7/16 | 9/8 10/8 | 8/8 6/8 | 7/16', B: '7/8 9/8 | 10/16 | 7/8 10/8 | 9/16 | 9/16 | 8/8 6/8 | 7/8 8/8 | 7/16' },
    form: 'AABA', compPat: 'x..x..x.x..x..x.', bassPat: 'R..r..5.r..r..o.',
    drums: ['k: K..k....K..k.... / s: s.s.s.s.s.s.s.s.', 't: ....T.......T..t / w: x..x..x.x..x..x.', 'm: ......m.......mm / c: ....x..x....x..x'],
    amb: 'surf',
  },
  // ---------------------------------------------------------------- Pell. Two hops and a landing. The middle is what it remembers
  pell: {
    gain: 0.81, bpm: 146, bar: 10, cuts: [0, 6], root: 50, mode: 'minor', lead: 'gut', alt: 'glass', oct: 1, pad: null, comp: 'wood',
    A: '4/2 4/2 2/2 4/4 | 3/2 3/2 1/2 3/4 | 2/2 2/2 0/2 2/4 | 1/4 ./6 | 4/2 4/2 2/2 4/4 | 5/2 5/2 3/2 5/4 | 4/2 3/2 2/2 1/2 -1/2 | 0/4 ./6',
    a: '0 0|6 6|0 0|4 4|0 0|3 3|0 4|0 0',
    B: '4/4 5/2 7/4 | 4/10 | 4/4 5/2 8/4 | 7/10 | 5/4 4/2 3/4 | 2/10 | 3/4 1/2 -1/4 | 0/4 ./6',
    b: '0 0|0 0|0 4|3 3|3 3|0 0|6 4|0 0',
    form: 'AABA', compPat: 'x...x.x...', bassPat: 'r...5.r...',
    drums: ['k: K.....k... / s: ..s.s...s.', 'w: x...x.x... / t: ......t...', 'c: x.x.x.x.x. / m: ........mm'],
    amb: 'rain',
  },
  // all of it, this time. The hop has got slower, and she is there the whole way through
  pelllast: {
    gain: 0.85, bpm: 132, bar: 20, cuts: [0, 12], root: 50, mode: 'dorian', modes: ['minor', 'dorian', 'major'], lead: 'reed', alt: 'glass', oct: 1, pad: 'organ', comp: 'gut',
    A: '4/4 4/4 2/4 4/8 | 3/4 3/4 1/4 3/8 | 2/4 2/4 0/4 2/8 | 1/8 ./12 | 4/4 4/4 2/4 4/8 | 5/4 5/4 3/4 5/8 | 4/4 2/4 0/4 1/4 -1/4 | 0/12 ./8',
    a: '0 0|3 1|0 0|4 4|0 0|3 3|0 4|0 0',
    B: '4/8 5/4 7/8 | 4/20 | 4/8 5/4 8/8 | 7/20 | 5/8 4/4 3/8 | 2/20 | 3/8 1/4 -1/8 | 0/12 ./8',
    b: '0 0|0 0|0 4|3 3|3 3|0 0|1 4|0 0',
    over: { A: '7/12 9/8 | 7/12 5/8 | 9/12 7/8 | 6/12 8/8 | 7/12 9/8 | 10/12 7/8 | 9/12 8/8 | 7/20', B: '0/12 2/8 | 2/12 0/8 | 2/12 4/8 | 3/12 5/8 | 7/12 5/8 | 4/12 2/8 | 5/12 1/8 | 2/20' },
    form: 'ABA', compPat: 'x...x.x...x...x.x...', bassPat: 'R...r.5...r...r.5...',
    drums: ['k: K.....k...K.....k... / s: ..s.s...s...s.s...s.', 't: ............T....... / w: x...x.x...x...x.x...', 'm: ................m.mm / c: ..x...x...x...x...x.'],
    amb: 'rain',
  },
  // ---------------------------------------------------------------- under the step
  // nine places. Each of them gets one bar of it
  nine: {
    gain: 1.05, bpm: 120, bar: 18, cuts: [0, 6, 12], root: 47, mode: 'minor', lead: 'wood', alt: 'reed', oct: 1, pad: null, comp: 'gut', at: 1,
    A: '0/2 2/2 4/2 3/6 5/6 | 4/2 3/2 1/2 0/6 ./6 | 0/2 2/2 4/2 6/6 5/6 | 4/12 ./6 | 7/2 6/2 4/2 5/6 3/6 | 4/2 2/2 0/2 1/6 ./6 | 2/2 1/2 0/2 -1/6 1/6 | 0/12 ./6',
    a: '0 3 3|0|0 4 3|0|0 3 3|0 4 4|0 4 4|0',
    B: '4/12 2/6 | 3/12 ./6 | 3/12 5/6 | 4/12 ./6 | 5/12 7/6 | 6/6 4/6 1/6 | 4/6 1/6 -1/6 | 0/12 ./6',
    b: '0|6|3|0|3|4|0 4 4|0',
    form: 'AABA', compPat: '......x.x...x.x...', bassPat: 'r.....r.....5.....',
    drums: ['w: x.x.x.......x.x.x.', 'k: K.....k.....k..... / s: ......s.s...s.s...', 't: ............T..... / c: x..x..x..x..x..x..'],
    amb: 'drips',
  },
  // hers, all of it. It only happens once, and she is there
  her: {
    gain: 1.35, bpm: 62, bar: 12, cuts: [0], root: 50, mode: 'major', lead: 'hum', alt: 'gut', oct: 1, pad: 'organ', comp: 'glass', at: 1,
    A: '4/4 5/4 7/4 | 4/12 | 4/4 5/4 8/4 | 7/12 | 5/4 4/4 3/4 | 2/8 4/4 | 3/4 1/4 -1/4 | 0/12',
    a: '0|0|4|3|3|0|4|0',
    B: '7/4 8/4 9/4 | 8/8 6/4 | 5/4 7/4 10/4 | 7/12 | 9/4 8/4 7/4 | 5/8 3/4 | 4/4 2/4 0/4 | 1/12',
    b: '0|4|3|0|0|3|0|4',
    form: 'ABA', compPat: 'x.....x.....', bassPat: 'r...........',
    drums: ['s: ......s.....', 'k: k...........', 'w: ......x...x.'],
    amb: 'drips',
  },
  // ---------------------------------------------------------------- how a hunt ends
  // everybody inside, and one chair. The tune goes round and round it
  alone: {
    gain: 1.42, bpm: 58, bar: 16, cuts: [0, 8], root: 43, mode: 'phryg', lead: 'horn', alt: 'hum', oct: 1, pad: 'organ', comp: 'bell', at: 1,
    A: '0/8 4/8 | 3/8 1/8 | 0/16 | ./16 | 4/8 5/8 | 4/8 3/8 | 1/8 0/8 | 0/16',
    a: '0 0|1 1|0 0|0 0|0 1|0 1|1 0|0 0',
    B: '7/8 5/8 | 4/16 | 5/8 3/8 | 1/16 | 7/8 8/8 | 5/8 4/8 | 3/8 1/8 | 0/16',
    b: '0 5|0 0|3 3|1 1|0 1|5 0|1 1|0 0',
    form: 'ABA', compPat: 'x...............', bassPat: 'r...............',
    drums: ['k: K...............', 'm: ............m...', 'b: B...............'],
    amb: 'heights',
  },
  // nobody can agree how to teach it. They are all right
  school: {
    gain: 1.12, bpm: 100, bar: 12, cuts: [0], root: 53, mode: 'major', lead: 'gut', alt: 'wood', oct: 1, pad: 'organ', comp: 'wood', at: 1,
    A: '0/2 2/2 4/4 3/4 | 1/8 2/4 | 3/2 4/2 5/4 4/4 | 2/8 ./4 | 4/2 5/2 7/4 5/4 | 4/8 2/4 | 3/4 1/4 -1/4 | 0/8 ./4',
    a: '0|4|3|0|0|0|4|0',
    B: '5/6 4/2 3/4 | 4/8 0/4 | 5/6 7/2 5/4 | 4/12 | 7/6 5/2 3/4 | 4/4 2/4 0/4 | 1/4 3/4 -1/4 | 0/12',
    b: '3|0|3|0|3|0|4|0',
    over: { A: '7/12 | 8/12 | 7/8 9/4 | 9/12 | 7/8 9/4 | 7/12 | 8/12 | 7/12', B: '7/12 | 7/8 9/4 | 10/12 | 9/12 | 10/12 | 9/12 | 8/12 | 7/12' },
    form: 'AABA', compPat: 'x.x.x...x.x.', bassPat: 'r.......5...',
    drums: ['s: s...s...s... / w: ..x...x...x.', 'k: K.....k.....', 'c: ....x...x.x.'],
    amb: 'surf',
  },
  // one foot in. Every time it is about to say major or minor, it does not
  half: {
    gain: 1.2, bpm: 72, bar: 16, cuts: [0, 8], root: 50, mode: 'mixo', modes: ['mixo', 'dorian'], lead: 'glass', alt: 'reed', oct: 1, pad: 'organ', comp: 'gut', at: 1,
    A: '0/6 4/2 3/8 | 1/16 | 0/6 4/2 6/8 | 4/16 | 0/6 4/2 7/8 | 5/8 3/8 | 4/8 1/8 | 0/16',
    a: '0 3|6 6|0 4|0 0|0 0|3 3|0 4|0 0',
    B: '4/8 5/8 | 7/8 5/8 | 4/8 1/8 | 3/16 | 4/8 5/8 | 8/8 6/8 | 4/8 1/8 | 0/16',
    b: '0 3|3 3|0 4|6 6|0 3|6 6|0 4|0 0',
    form: 'ABA', compPat: 'x...x...x...x...', bassPat: 'r.......5.......',
    drums: ['s: ....s.......s...', 'k: k.......k.......', 'w: ..x...x...x...x.'],
    amb: 'surf',
  },
  // a bowl, for nobody
  soup: {
    gain: 1.42, bpm: 76, bar: 12, cuts: [0], root: 48, mode: 'major', lead: 'hum', alt: 'gut', oct: 1, pad: 'organ', comp: 'glass', at: 1,
    A: '0/2 ./2 0/2 ./2 0/4 | 4/8 3/4 | 0/2 ./2 0/2 ./2 0/4 | 2/12 | 4/2 ./2 4/2 ./2 4/4 | 5/8 4/4 | 3/4 1/4 -1/4 | 0/12',
    a: '0|0|0|0|0|3|4|0',
    B: '7/8 5/4 | 4/8 2/4 | 3/8 5/4 | 4/12 | 7/8 9/4 | 8/8 6/4 | 4/4 2/4 1/4 | 0/12',
    b: '3|0|3|0|0|4|0|0',
    form: 'ABA', compPat: '..x...x...x.', bassPat: 'r...........',
    drums: ['w: x...x...x...', 's: ..s...s...s.', 'k: k...........'],
    amb: 'snaps',
  },
  // out, and home, and out again, and home
  back: {
    gain: 1.25, bpm: 96, bar: 20, cuts: [0, 12], root: 48, mode: 'major', lead: 'hum', alt: 'glass', oct: 1, pad: 'organ', comp: 'gut', at: 1,
    A: '0/4 4/6 3/2 1/8 | 2/4 3/4 1/4 0/8 | 0/4 4/6 5/2 7/8 | 4/12 2/8 | 5/6 4/6 3/8 | 4/4 2/4 0/4 2/8 | 3/4 1/8 -1/8 | 0/20',
    a: '0 4|0 0|0 3|0 0|3 3|0 0|4 4|0 0',
    B: '4/8 5/4 7/8 | 9/12 7/8 | 8/8 6/4 4/8 | 5/20 | 4/8 5/4 7/8 | 10/8 9/4 7/8 | 8/8 4/4 6/8 | 7/20',
    b: '0 0|0 0|4 4|3 3|0 0|3 3|4 4|0 0',
    over: { A: '7/12 6/8 | 9/12 7/8 | 7/12 10/8 | 9/20 | 10/12 7/8 | 9/20 | 8/12 6/8 | 7/20', B: '2/12 4/8 | 4/12 2/8 | 4/12 1/8 | 3/12 0/8 | 2/12 4/8 | 5/12 3/8 | 4/12 1/8 | 2/20' },
    form: 'ABA', compPat: 'x...x...x...x...x...', bassPat: 'r...........5.......',
    drums: ['k: k...........k....... / s: ....s...s.......s...', 'w: ..x...x...x...x...x.', 't: ............t.......'],
    amb: 'surf',
  },
  // ---------------------------------------------------------------- above the chair
  // a room that is mostly draught
  up1: {
    gain: 1, bpm: 108, bar: 14, cuts: [0, 6], root: 52, mode: 'lydian', lead: 'glass', alt: 'reed', oct: 1, pad: 'organ', comp: 'wood', at: 1,
    A: '4/6 7/8 | 6/2 5/2 4/2 2/8 | 4/6 8/8 | 7/8 ./6 | 4/6 7/8 | 9/2 8/2 7/2 6/8 | 5/2 4/2 2/2 1/8 | 0/8 ./6',
    a: '0 0|4 0|0 4|0 0|0 0|0 4|5 1|0 0',
    B: '2/6 4/8 | 5/6 1/8 | 2/6 0/8 | 1/14 | 4/6 6/8 | 8/6 6/8 | 4/2 2/2 0/2 1/8 | 0/8 ./6',
    b: '0 0|5 1|0 0|1 1|4 4|4 4|0 1|0 0',
    form: 'AABA', compPat: 'x...x.x.x...x.', bassPat: 'r.....5.......',
    drums: ['k: K.....k....... / s: ..s.s...s.s.s.', 't: ......t....... / w: x..x..x..x..x.', 'm: ..........m.mm / c: x.x.x.x.x.x.x.'],
    amb: 'draught',
  },
  // somebody has been here a long time, and has kept it very neat
  up2: {
    gain: 1.15, bpm: 96, bar: 18, cuts: [0, 6, 12], root: 45, mode: 'harm', lead: 'reed', alt: 'glass', oct: 1, pad: 'organ', comp: 'glass', at: 1,
    A: '4/6 5/2 4/4 2/6 | 3/6 4/2 3/4 1/6 | 2/6 3/2 2/4 0/6 | 1/12 ./6 | 4/6 5/2 4/4 7/6 | 6/6 4/6 1/6 | 2/6 1/6 -1/6 | 0/12 ./6',
    a: '0|3 3 1|0|4|0|4|0 4 4|0',
    B: '7/12 4/6 | 5/12 3/6 | 6/12 4/6 | 1/12 ./6 | 7/12 9/6 | 8/6 6/6 4/6 | 3/6 1/6 -1/6 | 0/12 ./6',
    b: '0|3|4|4|0|4|4|0',
    form: 'ABAB', compPat: 'x.x.x.......x.x...', bassPat: 'r.....r.....5.....',
    drums: ['k: K.....k.....k..... / s: ....s.....s.....s.', 't: ............T..... / w: x.....x..x..x.....', 'c: x..x..x..x..x..x.. / m: ..............m.m.'],
    amb: 'clock',
  },
  // the last flight. The tune is climbing now, a step at a time, and it does not stop to sag
  up3: {
    gain: 0.8, bpm: 144, bar: 16, cuts: [0, 8], root: 47, mode: 'dorian', lead: 'reed', alt: 'horn', oct: 1, pad: 'organ', comp: 'gut', at: 1,
    A: '0/4 4/4 3/4 1/4 | 2/4 4/4 4/8 | 1/4 5/4 4/4 3/4 | 3/8 5/8 | 2/4 6/4 4/4 4/4 | 4/8 7/8 | 6/4 5/4 4/4 1/4 | 0/8 ./8',
    a: '0 6|0 0|1 6|3 3|4 4|0 0|4 4|0 0',
    B: '7/8 9/8 | 8/4 6/4 4/8 | 5/8 7/8 | 6/16 | 7/8 9/8 | 10/4 9/4 7/8 | 8/4 6/4 4/4 1/4 | 0/16',
    b: '0 0|4 4|3 3|4 4|0 0|3 3|4 4|0 0',
    form: 'AABA', compPat: 'x.xx.xx.x.xx.xx.', bassPat: 'R..r..r.R..r..5.',
    drums: ['k: K...k...K...k... / s: s.s.s.s.s.s.s.s.', 't: ....T.......T... / w: x..x..x...x..x..', 'm: ............mmmm / c: ..x.x...x.x...x.'],
    amb: 'hollow',
  },
  // five for whoever is up there. One of them is heavy, one is quick, one is not quite there, one is kind, one is late
  upm1: {
    gain: 0.95, bpm: 104, bar: 16, cuts: [0, 8], root: 41, mode: 'phryg', lead: 'horn', alt: 'hum', oct: 1, pad: 'organ', comp: 'bell',
    A: '0/2 0/2 0/4 3/4 1/4 | 0/8 ./8 | 0/2 0/2 0/4 4/4 3/4 | 1/12 ./4 | 5/2 5/2 5/4 4/4 3/4 | 1/4 3/4 0/8 | 1/2 1/2 1/4 0/4 -1/4 | 0/8 ./8',
    a: '0 1|0 0|0 3|1 1|3 3|1 0|1 6|0 0',
    B: '7/12 5/4 | 4/8 0/8 | 5/12 3/4 | 1/16 | 7/8 8/8 | 5/8 3/8 | 1/4 3/4 6/8 | 0/16',
    b: '5 5|0 0|3 3|1 1|5 1|3 3|1 6|0 0',
    form: 'AABA', compPat: 'x.......x.......', bassPat: 'R.r.R...r.....5.',
    drums: ['k: K.k.K.......k... / m: ............m.m.', 't: ....T.......T... / b: B...............', 'k: ..k...k...k...k. / w: x..x..x.x..x..x.'],
    amb: 'hollow',
  },
  upm2: {
    gain: 0.72, bpm: 164, bar: 12, cuts: [0, 6], root: 57, mode: 'minor', lead: 'wood', alt: 'gut', oct: 1, pad: null, comp: 'gut',
    A: '4/1 5/1 4/2 2/2 0/6 | 3/1 4/1 3/2 1/2 -1/6 | 4/1 5/1 4/2 2/2 4/6 | 5/6 3/6 | 7/1 8/1 7/2 5/2 3/6 | 4/1 5/1 4/2 2/2 0/6 | 1/2 3/2 6/2 4/6 | 0/6 ./6',
    a: '0 0|6 6|0 0|3 3|3 3|0 0|6 4|0 0',
    B: '7/6 5/6 | 4/12 | 6/6 4/6 | 1/6 3/6 | 7/6 9/6 | 8/6 6/6 | 5/2 3/2 1/2 6/6 | 0/12',
    b: '3 3|0 0|4 4|6 6|0 0|4 4|3 4|0 0',
    form: 'AABA', compPat: 'x..x..x..x.x', bassPat: 'r..r..5..r..',
    drums: ['k: K..k..K..k.. / s: s.ss.ss.ss.s', 't: ...T.....T.. / c: x.x.x.x.x.x.', 'm: .........mmm / w: xx.xx.xx.xx.'],
    amb: 'draught',
  },
  upm3: {
    gain: 1.05, bpm: 126, bar: 14, cuts: [0, 8], root: 51, mode: 'harm', lead: 'glass', alt: 'wood', oct: 1, pad: 'organ', comp: 'wood', mirror: 1,
    A: '0/2 ./2 4/2 ./2 6/6 | 7/4 4/4 ./6 | 0/2 ./2 3/2 ./2 5/6 | 4/8 ./6 | 7/2 ./2 5/2 ./2 3/6 | 2/4 4/4 ./6 | 1/2 ./2 3/2 ./2 -1/6 | 0/8 ./6',
    a: '0 4|0 0|3 3|0 0|3 3|0 0|4 4|0 0',
    B: '7/8 6/6 | 8/8 6/6 | 7/8 5/6 | 4/14 | 9/8 7/6 | 8/8 4/6 | 3/8 1/6 | 0/14',
    b: '0 4|4 4|3 3|0 0|0 0|4 4|4 4|0 0',
    form: 'ABAB', compPat: '..x...x...x.x.', bassPat: 'r.....r.5.....',
    drums: ['k: K.......k..... / w: ..x...x...x...', 't: ........T..... / s: s.s.s.s.s.s.s.', 'c: x..x..x.x..x.. / m: ..........m.m.'],
    amb: 'hollow',
  },
  upm4: {
    gain: 1.1, bpm: 112, bar: 20, cuts: [0, 12], root: 50, mode: 'mixo', lead: 'hum', alt: 'gut', oct: 1, pad: 'organ', comp: 'gut',
    A: '0/6 2/2 4/4 5/8 | 4/12 2/8 | 3/6 4/2 5/4 7/8 | 4/12 ./8 | 7/6 6/2 5/4 3/8 | 4/6 2/2 0/4 2/8 | 1/6 3/2 1/4 6/8 | 0/12 ./8',
    a: '0 3|0 0|3 3|0 0|3 3|0 0|6 6|0 0',
    B: '4/12 5/8 | 7/12 4/8 | 6/12 8/8 | 5/20 | 4/12 5/8 | 7/12 9/8 | 8/6 6/6 3/8 | 0/20',
    b: '0 3|0 0|6 6|3 3|0 3|0 0|6 6|0 0',
    form: 'AABA', compPat: 'x...x...x...x...x...', bassPat: 'r.....r.....5.......',
    drums: ['k: K.....k.....k....... / s: ..s...s...s...s...s.', 't: ............T....... / w: x...x...x...x...x...', 'm: ................m.m. / c: ..x...x...x...x...x.'],
    amb: 'draught',
  },
  upm5: {
    gain: 0.88, bpm: 150, bar: 18, cuts: [0, 6, 12], root: 48, mode: 'spice', lead: 'reed', alt: 'horn', oct: 1, pad: null, comp: 'bell', canon: 6,
    A: '0/2 4/2 3/2 1/6 ./6 | 0/2 4/2 5/2 4/6 ./6 | 7/2 5/2 4/2 3/6 ./6 | 1/12 ./6 | 0/2 4/2 3/2 1/6 ./6 | 5/2 4/2 3/2 5/6 ./6 | 4/2 3/2 1/2 0/6 ./6 | 0/12 ./6',
    a: '0 1 1|0|0 3 3|1|0 1 1|3|0|0',
    B: '7/6 ./6 5/6 | 4/12 ./6 | 5/6 ./6 3/6 | 1/12 ./6 | 7/6 ./6 8/6 | 5/12 ./6 | 3/6 1/6 ./6 | 0/12 ./6',
    b: '5|0|3|1|5 5 1|3|1|0',
    form: 'AABA', compPat: 'x.....x.....x.....', bassPat: 'R..r..r..r..5..r..',
    drums: ['k: K.....K.....k..k.. / s: s.s.s.s.s.s.s.s.s.', 't: ......T.....T..... / w: x..x..x..x..x..x..', 'm: ..............mmmm / c: x.xx.xx.xx.xx.xx.x'],
    amb: 'hollow',
  },
  // the last of it. Yours, and hers on top. It starts in the dark and goes round until it is not
  uplast: {
    gain: 0.68, bpm: 138, bar: 16, cuts: [0, 8], root: 50, mode: 'harm', modes: ['harm', 'dorian', 'major'], lead: 'horn', alt: 'glass', oct: 1, pad: 'organ', comp: 'gut',
    A: '0/3 4/3 3/2 1/8 | 2/3 3/3 1/2 0/8 | 0/3 4/3 5/2 7/8 | 6/3 5/3 4/2 1/8 | 7/3 6/3 5/2 4/8 | 5/3 4/3 3/2 1/8 | 2/2 1/2 0/2 -1/2 1/4 -1/4 | 0/12 ./4',
    a: '0 4|0 0|0 0|4 4|0 0|3 4|0 4|0 0',
    B: '4/8 5/4 7/4 | 4/12 2/4 | 4/8 5/4 8/4 | 7/16 | 9/8 7/4 5/4 | 8/8 6/4 4/4 | 3/4 1/4 6/8 | 7/16',
    b: '0 3|0 0|0 4|0 0|0 3|4 4|4 4|0 0',
    over: { A: '7/8 8/8 | 9/16 | 7/8 9/8 | 8/8 6/8 | 9/8 7/8 | 7/8 8/8 | 9/8 8/8 | 7/16', B: '7/8 10/8 | 9/16 | 9/8 6/8 | 9/16 | 7/8 10/8 | 11/8 8/8 | 8/16 | 9/16' },
    form: 'AABA', compPat: 'x..x..x.x..x..x.', bassPat: 'R..r..5.R..r..o.',
    drums: ['k: K..k....K..k.... / s: s.s.s.s.s.s.s.s.', 't: ....T.......T... / w: x..x..x...x..x..', 'k: ......k.......k. / m: ......m.......mm'],
    amb: 'hollow',
  },
  // the other side of it. Both of them, slowly, and yours gets all the way back down
  upopen: {
    gain: 1.32, bpm: 72, bar: 12, cuts: [0, 6], root: 50, mode: 'major', lead: 'hum', alt: 'glass', oct: 1, pad: 'organ', comp: 'gut', arp: 1, at: 1,
    A: '0/6 4/6 | 3/6 1/6 | 0/12 | ./12 | 0/6 4/6 | 5/6 7/6 | 4/6 1/6 | 0/12',
    a: '0 0|4 4|0 0|0 0|0 0|3 3|0 4|0 0',
    B: '4/4 5/2 7/6 | 4/12 | 4/4 5/2 8/6 | 7/12 | 9/6 7/6 | 5/6 3/6 | 4/6 1/6 | 0/12',
    b: '0 0|0 0|0 4|3 3|0 0|3 3|0 4|0 0',
    over: { A: '7/12 | 8/6 6/6 | 4/4 5/2 7/6 | 4/12 | 9/12 | 10/12 | 9/6 8/6 | 7/12', B: '0/6 2/6 | 2/12 | 0/6 4/6 | 5/12 | 4/12 | 3/6 0/6 | 2/6 -1/6 | 2/12' },
    form: 'ABA', compPat: 'x.x.x.x.x.x.', bassPat: 'r...........',
    drums: ['s: ......s.....', 'k: k...........', 'w: ......x...x.'],
    amb: 'surf',
  },
}); // prettier-ignore
Object.assign(STINGS, {
  // a page, opening
  turn: { bpm: 72, mode: 'dorian', lead: 'glass', oct: 2, n: [[4, 0, 2], [5, 2, 2], [7, 4, 8]], low: [[0, 4, 8]], bell: 1, duck: 2 },
  // and one that has been answered
  shut: { bpm: 72, mode: 'major', lead: 'glass', oct: 2, alt: 'hum', n: [[4, 0, 2], [5, 2, 2], [7, 4, 4], [4, 8, 2], [2, 10, 2], [0, 12, 10]], c: [[2, 4, 6], [0, 12, 10]], low: [[0, 4, 6], [0, 12, 10]], duck: 5 },
  // stopping to read the sand
  sand: { bpm: 84, lead: 'glass', oct: 2, n: [[4, 0, 2], [5, 2, 2], [7, 4, 6]] },
  // somebody remembers her
  whistle: { bpm: 96, lead: 'reed', oct: 2, n: [[4, 0, 2], [5, 2, 2], [7, 4, 5], [4, 9, 6]], duck: 1.5 },
  // yours, and it goes home
  through: { bpm: 66, mode: 'major', lead: 'hum', oct: 1, alt: 'glass', n: [[0, 0, 4], [4, 4, 4], [3, 8, 2], [1, 10, 6], [0, 16, 20]], c: [[7, 0, 8], [8, 10, 6], [4, 16, 3], [5, 19, 3], [7, 22, 14]], low: [[0, 0, 8], [4, 10, 6], [0, 16, 20]], bell: 1, duck: 10 },
}); // prettier-ignore
// who plays what, when it is not what they are called
Object.assign(MAP, {
  kid: 'kidduel',
  kidsmall: 'kid',
  ending_eater: 'alone',
  ending_school: 'school',
  ending_between: 'half',
  ending_supper: 'soup',
  ending_tide: 'back',
  // above the chair: three places, and the five who live there
  wheel: 'up1',
  glass: 'up2',
  boards: 'up3',
  clay: 'upm1',
  joiner: 'upm2',
  onion: 'upm3',
  grower: 'upm4',
  clock: 'upm5',
});
Object.assign(AIR, {
  coast: 'gulls',
  spit: 'wind',
  ring: 'gulls',
  bank: 'surf',
  cross: 'rope',
  house: 'clock',
  rest: 'wind',
  kidduel: null,
});
