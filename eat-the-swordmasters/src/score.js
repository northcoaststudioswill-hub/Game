// The music, written down. No audio in here: this file is only notes, so it can be checked in node (test/score.mjs).
//
// One tune runs through everything: the hunger motif, scale steps 1 5 4 2, a leap up and a sag back down that stops short of home.
// The title states it plainly. Each floor bends it into its own mode and metre, and the first eater plays it against its own mirror.
//
// Melody: "step/length" with lengths in 16ths, 0 is the root, 7 the octave, "." a rest, "+" a semitone up. "|" ends a bar.
// A piece is its form, played through three times (TURNS), and never the same way twice: whoever has the tune changes, the middle is worked out
// from the first eight bars (develop), and one time round begins with almost nobody playing. So it is three to six minutes before anything repeats.
// Chords: scale steps per bar; two or three share the bar at the theme's cuts. Patterns have one character per 16th.
const MODE = {
  major: [0, 2, 4, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixo: [0, 2, 4, 5, 7, 9, 10],
  minor: [0, 2, 3, 5, 7, 8, 10],
  phryg: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  harm: [0, 2, 3, 5, 7, 8, 11],
  spice: [0, 1, 4, 5, 7, 8, 10],
  bright: [0, 2, 4, 6, 7, 9, 10],
};
// gain evens the themes out, from measurement (test/audio.mjs).
// Drum lines: k low skin, t brushed skin, w wood, c clack, s shaker, m tom, b bell. A capital is an accent.
// drums[0] plays in a fight, drums[1] is added for a master, drums[2] for the second lesson.
// who plays what, if it is not under their own name, and what the air is like in places that are not in the book. Filled by talescore.js
export const MAP = {},
  AIR = {};
export const THEMES = {
  // the title and the shallows. The tune, plainly.
  tide: {
    gain: 1.3,
    bpm: 76,
    bar: 16,
    cuts: [0, 8],
    root: 50,
    mode: 'dorian',
    lead: 'glass',
    oct: 2,
    pad: 'organ',
    comp: 'gut',
    A: '0/3 4/3 3/2 1/8 | 2/3 3/3 1/2 0/8 | 0/3 4/3 5/2 4/8 | 6/3 5/3 3/2 4/8 | 7/3 6/3 5/2 4/8 | 3/3 4/3 3/2 1/8 | 2/2 1/2 0/2 -1/2 0/8 | ./16',
    a: '0 6|2 0|0 4|6 4|3 0|6 4|2 0|0 4',
    B: '4/6 5/2 6/8 | 5/3 4/3 3/2 4/8 | 4/6 5/2 6/8 | 8/3 7/3 5/2 4/8 | 2/3 3/3 4/2 3/8 | 1/3 2/3 3/2 1/8 | 0/3 4/3 3/2 1/8 | 2/2 1/2 0/2 -1/2 0/8',
    b: '4 2|3 0|4 2|6 4|2 3|6 4|0 6|2 0',
    form: 'AABA',
    compPat: 'x.....x...x.x...',
    bassPat: 'r.......5.......',
    drums: ['k: k.....k...k..... / s: ..s...s...s...s.', 't: ....t.......t...', 'w: x..x..x.x..x..x.'],
    amb: 'surf',
  },
  // floor 1: wind over water, a lilt in three
  reeds: {
    gain: 1,
    bpm: 112,
    bar: 12,
    cuts: [0, 6],
    root: 50,
    mode: 'mixo',
    lead: 'gut',
    oct: 2,
    pad: 'organ',
    comp: 'gut',
    A: '0/2 4/4 3/2 1/4 | 2/2 3/2 1/2 0/6 | 0/2 4/4 5/2 4/4 | 6/2 5/2 3/2 4/6 | 7/2 4/2 5/2 6/4 5/2 | 4/2 2/2 3/2 4/6 | 3/2 2/2 1/2 3/2 2/2 1/2 | 0/8 ./4',
    a: '0 4|0 0|0 0|6 4|0 6|0 0|3 4|0 0',
    B: '5/4 3/2 5/4 7/2 | 6/4 5/2 4/6 | 5/4 3/2 1/4 3/2 | 4/10 ./2 | 5/4 3/2 5/4 7/2 | 8/4 7/2 6/6 | 5/2 4/2 3/2 1/2 2/2 3/2 | 0/2 4/4 3/2 1/4',
    b: '3 3|6 0|3 1|4 4|3 3|6 6|3 4|0 4',
    form: 'AABA',
    compPat: 'x.x...x.x...',
    bassPat: 'r.....5...o.',
    drums: ['k: K.....k..... / t: ....t.....t. / s: s.s.S.s.s.S.', 'm: ..........mm / w: x..x..x..x..', 'c: ..x.x...x.x.'],
    amb: 'reeds',
  },
  // floor 2: an old hymn in a cold room, half time
  abbey: {
    gain: 1.18,
    bpm: 92,
    bar: 16,
    cuts: [0, 8],
    root: 45,
    mode: 'minor',
    lead: 'hum',
    oct: 1,
    pad: 'organ',
    comp: 'bell',
    A: '0/8 4/4 3/4 | 1/12 ./4 | 2/8 3/4 1/4 | 0/12 ./4 | 2/8 3/4 4/4 | 5/8 4/8 | 3/4 2/4 1/4 2/4 | 0/16',
    a: '0 3|4 4|2 4|5 0|2 6|5 2|3 4|0 0',
    B: '4/4 5/4 4/4 2/4 | 3/8 1/8 | 2/4 3/4 4/4 6/4 | 5/12 4/4 | 7/6 6/2 5/4 4/4 | 5/6 4/2 3/8 | 2/4 1/4 0/4 1/4 | 0/16',
    b: '0 2|3 4|2 6|3 3|5 3|3 6|2 4|0 0',
    form: 'ABAB',
    compPat: 'x.......x.......',
    bassPat: 'r.......r...5...',
    drums: [
      'k: K.........k..... / t: ........T....... / s: s...s...s...s...',
      'm: ..........m...m. / b: B...............',
      'w: x...x...x...x.x. / k: ......k.......k.',
    ],
    amb: 'drips',
  },
  // floor 3: seven beats, plucked lines crossing
  weir: {
    gain: 0.9,
    bpm: 128,
    bar: 14,
    cuts: [0, 8],
    root: 47,
    mode: 'minor',
    lead: 'gut',
    oct: 1,
    pad: null,
    comp: 'wood',
    A: '0/2 4/2 3/2 1/2 2/2 3/2 1/2 | 0/8 ./6 | 0/2 4/2 5/2 4/2 3/2 4/2 2/2 | 1/8 ./6 | 2/2 6/2 5/2 3/2 4/2 5/2 3/2 | 4/8 2/6 | 3/2 2/2 1/2 0/2 1/2 2/2 -1/2 | 0/8 ./6',
    a: '0 6|0 0|0 3|4 4|2 3|4 2|5 6|0 0',
    B: '7/4 6/4 4/6 | 5/4 4/4 2/6 | 3/4 4/4 5/6 | 4/14 | 7/4 8/4 6/6 | 5/4 6/4 4/6 | 2/4 3/4 1/6 | 0/8 ./6',
    b: '0 2|3 2|3 5|4 4|0 6|5 4|2 4|0 0',
    form: 'AABA',
    compPat: 'x.x.x.x.x.x.x.',
    bassPat: 'r...5...o.5...',
    drums: [
      'k: K.......k..... / t: ....t.......t. / s: s.s.s.s.S.s.S.',
      'c: ..x...x...x..x / m: ............mm',
      'w: xx.xx.xxx.xxx.',
    ],
    amb: 'creaks',
  },
  // floor 4: lanterns under water. The raised fourth makes the motif float.
  deep: {
    gain: 1.1,
    bpm: 100,
    bar: 16,
    cuts: [0, 8],
    root: 40,
    mode: 'lydian',
    lead: 'glass',
    oct: 2,
    pad: 'organ',
    comp: 'glass',
    A: '0/3 4/3 3/2 1/8 | 2/3 3/3 1/2 2/8 | 4/3 6/3 5/2 4/8 | 5/12 ./4 | 7/3 6/3 4/2 5/8 | 3/3 4/3 5/2 3/8 | 2/3 1/3 0/2 1/8 | 0/12 ./4',
    a: '0 1|1 2|4 2|5 5|0 5|1 1|5 1|0 0',
    B: '4/8 3/8 | 1/8 2/8 | 5/8 4/4 3/4 | 4/16 | 8/8 7/8 | 6/8 5/8 | 2/4 3/4 1/8 | 0/16',
    b: '4 1|1 2|5 1|4 4|1 5|6 5|2 1|0 0',
    form: 'ABAB',
    compPat: 'x..x..x...x..x..',
    bassPat: 'r.....r...5.....',
    drums: [
      'k: K.....k...k..... / s: ....s.......s.s. / w: ...x......x.....',
      't: ....t.......t...',
      'm: ......m.......mm / s: s.s...s.s.s...s.',
    ],
    amb: 'bubbles',
  },
  // floor 5: five beats up, and no landing
  stair: {
    gain: 0.88,
    bpm: 132,
    bar: 20,
    cuts: [0, 8, 12],
    root: 48,
    mode: 'spice',
    lead: 'reed',
    oct: 1,
    pad: null,
    comp: 'gut',
    A: '0/3 4/3 3/2 1/4 0/8 | 2/3 3/3 1/2 0/12 | 0/3 4/3 5/2 4/4 3/8 | 5/3 4/3 3/2 1/12 | 7/3 6/3 5/2 4/4 5/8 | 6/3 5/3 3/2 1/4 3/8 | 1/3 3/3 5/2 4/4 1/8 | 0/12 ./8',
    a: '0 1 0|0|0 0 3|3 1 1|0 0 3|6 1 3|1 0 1|0',
    B: '4/8 5/4 4/8 | 3/8 4/4 3/8 | 1/8 3/4 1/8 | 0/20 | 7/8 8/4 7/8 | 6/8 7/4 5/8 | 3/3 4/3 5/2 3/4 1/8 | 0/20',
    b: '0 3 0|1 0 3|1 1 6|0|0 1 0|6 3 3|3 3 1|0',
    form: 'AABA',
    compPat: 'x..x..x.x...x..x..x.',
    bassPat: 'r..r..5.r...r..5..o.',
    drums: [
      'k: K..k....k...K....... / t: ......t.......t..... / s: s.s.s.s.s.s.s.s.s.s.',
      'm: ................m.mm / c: ...x..x.......x..x..',
      'w: x.xx.xx.x.xxx.xx.xx.',
    ],
    amb: 'heights',
  },
  // home. The motif in the major, with nowhere to be.
  shore: {
    gain: 1.15,
    bpm: 78,
    bar: 12,
    cuts: [0, 4, 8],
    root: 55,
    mode: 'major',
    lead: 'gut',
    oct: 1,
    pad: 'organ',
    comp: 'glass',
    A: '0/4 4/4 3/4 | 1/8 ./4 | 2/4 3/4 1/4 | 0/8 ./4 | 2/4 4/4 5/4 | 4/8 2/4 | 3/4 1/4 -1/4 | 0/12',
    a: '0 0 3|1|0 3 4|0|0 0 3|0|3 1 4|0',
    B: '5/4 5/2 4/2 3/4 | 4/8 2/4 | 3/4 3/2 2/2 1/4 | 4/12 | 7/4 6/2 5/2 4/4 | 5/8 3/4 | 2/4 1/4 -1/4 | 0/12',
    b: '5 5 3|0|3 3 1|4|0 5 0|3|0 4 4|0',
    form: 'ABA',
    compPat: '..x...x.x...',
    bassPat: 'r.......5...',
    drums: ['s: s...s...s...', 'k: k...........', 'w: ....x...x...'],
    amb: 'surf',
  },

  // ---- masters
  // Mother Reed: stands on one leg, so the bar does too. Quick, then a very long pose.
  reed: {
    gain: 1.1,
    bpm: 138,
    bar: 12,
    cuts: [0, 6],
    root: 52,
    mode: 'dorian',
    lead: 'reed',
    oct: 1,
    pad: null,
    comp: 'gut',
    A: '0/2 4/2 3/2 1/6 | 1/2 2/2 0/2 ./6 | 0/2 4/2 5/2 4/6 | 6/2 5/2 3/2 4/6 | 7/2 ./2 7/2 6/2 5/2 4/2 | 3/2 ./2 3/2 2/2 3/2 4/2 | 5/2 4/2 3/2 2/2 1/2 -1/2 | 0/6 ./6',
    a: '0 6|0 0|0 4|6 4|0 3|3 0|3 6|0 0',
    B: '4/12 | 5/6 3/6 | 6/12 | 4/6 ./6 | 7/12 | 8/6 6/6 | 5/2 4/2 3/2 1/6 | 0/6 ./6',
    b: '0 4|3 3|6 4|4 4|0 3|6 6|3 6|0 0',
    form: 'AABA',
    compPat: '....x.....x.',
    bassPat: 'R.........5.',
    drums: ['k: K........... / s: ....s...s...', 't: ....t...t... / k: ..........k.', 'c: ..x.x.x.x.x. / m: .........m.m'],
    amb: 'reeds',
  },
  // The Abbot of Shells: a hymn with a weight tied to it
  abbot: {
    gain: 1.04,
    bpm: 80,
    bar: 16,
    cuts: [0, 8],
    root: 43,
    mode: 'phryg',
    lead: 'hum',
    oct: 1,
    pad: 'organ',
    comp: 'bell',
    A: '0/4 0/4 4/8 | 3/4 2/4 1/8 | 2/4 2/4 5/8 | 4/12 ./4 | 5/4 4/4 3/8 | 3/4 2/4 1/8 | 0/4 1/4 2/4 1/4 | 0/16',
    a: '0 0|0 1|2 5|0 0|5 3|6 1|0 1|0 0',
    B: '7/8 6/4 5/4 | 6/8 4/8 | 5/8 4/4 3/4 | 4/16 | 3/8 5/8 | 4/8 2/8 | 1/8 3/4 1/4 | 0/16',
    b: '0 5|6 0|5 3|0 0|3 5|2 0|1 1|0 0',
    form: 'AAB',
    compPat: 'x...............',
    bassPat: 'R...r...R...r.5.',
    drums: [
      'k: K.......K....... / m: ............m.m.',
      't: ....T.......T... / b: B...............',
      'k: ..k...k...k...k. / w: ....x..x....x..x',
    ],
    amb: 'drips',
  },
  // Auntie Salt: a kitchen at the dinner hour
  cook: {
    gain: 0.92,
    bpm: 148,
    bar: 16,
    cuts: [0, 8],
    root: 48,
    mode: 'bright',
    lead: 'wood',
    oct: 2,
    pad: null,
    comp: 'gut',
    A: '0/2 0/2 4/2 4/2 3/2 3/2 1/4 | 2/2 3/2 1/2 2/2 0/8 | 0/2 0/2 4/2 4/2 5/2 4/2 5/4 | 6/2 5/2 4/2 3/2 4/8 | 7/3 6/1 5/2 4/2 5/3 4/1 3/2 1/2 | 2/2 4/2 2/2 4/2 5/8 | 4/2 3/2 1/2 3/2 2/2 1/2 0/2 1/2 | 0/4 ./4 4/2 4/2 0/4',
    a: '0 1|1 0|0 5|4 0|0 1|0 5|1 0|0 0',
    B: '5/6 4/2 5/2 6/2 5/4 | 4/6 3/2 4/8 | 3/6 2/2 3/2 4/2 3/4 | 2/4 4/4 2/8 | 5/6 4/2 5/2 6/2 7/4 | 8/6 7/2 6/8 | 5/2 3/2 5/2 3/2 4/2 2/2 1/4 | 0/8 ./8',
    b: '5 5|0 0|1 1|0 0|5 5|1 4|1 0|0 0',
    form: 'AABA',
    compPat: '..x...x...x...x.',
    bassPat: 'r...5...r...5...',
    drums: [
      'k: K.......k....... / t: ....t.......t... / s: ..s...s...s...s.',
      'c: x.x...xxx.x...x. / t: ..t...t...t...t.',
      'w: xxx.xxx.xxx.xxxx',
    ],
    amb: 'boil',
  },
  // The Twice-Born: everything is said twice, half a bar apart, once from each side
  thread: {
    gain: 0.93,
    bpm: 122,
    bar: 16,
    cuts: [0, 8],
    root: 54,
    mode: 'minor',
    lead: 'gut',
    oct: 1,
    pad: null,
    comp: 'wood',
    canon: 8,
    A: '0/3 4/3 3/2 2/6 0/2 | 4/3 3/3 2/2 0/8 | 0/3 4/3 6/2 4/6 2/2 | 6/3 4/3 3/2 4/8 | 7/3 6/3 4/2 6/6 4/2 | 4/3 3/3 2/2 3/8 | 2/3 3/3 4/2 2/6 0/2 | -1/3 0/3 2/2 0/8',
    a: '0 0|0 0|0 2|2 0|0 2|3 3|2 0|6 0',
    B: '7/8 ./8 | 6/8 ./8 | 4/8 ./8 | 3/4 2/4 ./8 | 2/8 ./8 | 4/8 ./8 | 1/4 2/4 1/4 -1/4 | 0/16',
    b: '0 0|2 2|0 0|3 3|5 5|2 2|6 4|0 0',
    form: 'AABA',
    compPat: 'x...x.x...x.x...',
    bassPat: 'r..r..5.r..r..o.',
    drums: [
      'k: K.....k.K.....k. / s: ..s...s...s...s.',
      't: ....t.......t... / w: x..x....x..x....',
      'c: ....x..x....x..x / m: ..............mm',
    ],
    amb: 'creaks',
  },
  // Little Marrow: a music box with a hitch in its step
  puppet: {
    gain: 1.06,
    bpm: 156,
    bar: 12,
    cuts: [0, 4, 8],
    root: 57,
    mode: 'harm',
    lead: 'glass',
    oct: 1,
    pad: null,
    comp: 'wood',
    A: '0/2 ./2 4/4 3/4 | 1/4 ./2 1/2 1/4 | 2/2 ./2 3/4 1/4 | 0/4 ./8 | 4/2 ./2 5/4 4/4 | 3/4 ./2 3/2 4/4 | 5/2 4/2 3/2 2/2 1/2 -1/2 | 0/4 ./2 0/1 0/1 0/4',
    a: '0 0 3|4|0 3 4|0|0 3 0|3 3 4|5 0 4|0',
    B: '7/4 6/4 7/4 | 4/12 | 5/4 4/4 3/4 | 1/12 | 2/4 1/4 2/4 | 3/8 5/4 | 4/2 ./4 1/2 ./4 | 0/4 ./8',
    b: '0 4 0|0|5 0 3|4|0 4 0|3|4|0',
    form: 'AABA',
    compPat: '....x...x...',
    bassPat: 'r...........',
    drums: ['k: K........... / w: ....x...x...', 'c: ....x....x.x / t: ........t...', 'm: ..m...m...m. / s: s.s.s.s.s.s.'],
    amb: 'creaks',
  },
  // The Lantern Duelist: something small and lit, going round
  lamp: {
    gain: 1.12,
    bpm: 116,
    bar: 16,
    cuts: [0, 8],
    root: 49,
    mode: 'dorian',
    lead: 'reed',
    oct: 1,
    pad: 'organ',
    comp: 'glass',
    A: '0/6 4/2 3/8 | 1/6 2/2 1/8 | 0/6 4/2 5/8 | 4/12 ./4 | 7/6 6/2 5/4 4/4 | 6/6 5/2 4/8 | 3/4 2/4 1/4 -1/4 | 0/16',
    a: '0 3|6 4|0 3|0 4|0 3|6 2|3 6|0 0',
    B: '4/2 3/2 4/2 5/2 4/8 | 4/2 3/2 2/2 3/2 1/8 | 2/2 1/2 2/2 3/2 4/8 | 5/8 3/8 | 7/2 6/2 7/2 8/2 7/8 | 6/4 5/4 4/8 | 3/3 2/3 1/2 -1/8 | 0/16',
    b: '0 2|2 6|2 4|3 3|0 3|6 0|3 6|0 0',
    form: 'ABAB',
    compPat: 'x.x.x.x.x.x.x.x.',
    arp: 1,
    bassPat: 'r.....r.5.......',
    drums: [
      'k: K.....k....k.... / s: ..s...s...s...s.',
      't: ....t.......t..t / b: ........b.......',
      'w: x..x..x..x..x.x. / m: ..............mm',
    ],
    amb: 'bubbles',
  },
  // The One Who Ate First: your tune, and your tune upside down
  first: {
    gain: 0.72,
    bpm: 138,
    bar: 16,
    cuts: [0, 8],
    root: 50,
    mode: 'harm',
    lead: 'reed',
    oct: 1,
    pad: 'organ',
    comp: 'gut',
    mirror: 1,
    A: '0/3 4/3 3/2 1/8 | 7/3 3/3 4/2 6/8 | 2/3 3/3 1/2 0/8 | 5/3 4/3 6/2 7/8 | 7/3 6/3 5/2 4/8 | 3/3 4/3 3/2 1/8 | 2/2 1/2 0/2 -1/2 0/2 1/2 2/2 4/2 | 0/8 4/4 0/4',
    a: '0 4|3 4|0 0|4 0|0 4|3 4|0 0|0 0',
    B: '4/8 5/4 4/4 | 3/8 4/4 3/4 | 2/8 1/8 | 0/16 | 7/8 9/4 8/4 | 8/8 6/8 | 5/4 4/4 3/4 1/4 | 0/16',
    b: '0 5|3 3|5 4|0 0|0 0|4 4|3 4|0 0',
    form: 'AABA',
    compPat: 'x..x..x.x..x..x.',
    bassPat: 'R..r..5.R..r..o.',
    drums: [
      'k: K..k....K..k.... / t: ....T.......T... / s: s.s.s.s.s.s.s.s.',
      'm: ......m.......mm / c: ..x..x....x..x..',
      'k: ......k.......k. / w: x.xxx.xxx.xxx.xx',
    ],
    amb: 'heights',
  },
  // a judge with all the time in the world
  toad: {
    gain: 1.38,
    bpm: 63,
    bar: 16,
    cuts: [0, 8],
    root: 48,
    mode: 'dorian',
    lead: 'horn',
    oct: 0,
    pad: 'organ',
    comp: 'wood',
    A: '0/8 ./8 | 4/4 3/4 ./8 | 1/12 ./4 | ./16 | 2/4 3/4 4/8 | 6/8 5/8 | 4/4 ./4 2/4 1/4 | 0/8 ./8',
    a: '0 0|0 0|6 6|0 0|2 2|6 3|0 4|0 0',
    B: '7/8 4/8 | 5/12 ./4 | 6/8 3/8 | 4/12 ./4 | 3/4 3/4 3/8 | 2/4 2/4 1/8 | 0/4 1/4 -1/8 | 0/8 ./8',
    b: '0 0|3 3|6 3|0 0|3 3|2 4|0 6|0 0',
    form: 'AB',
    compPat: '............x.x.',
    bassPat: 'R.......r.......',
    drums: [
      'k: K......k........ / w: ............w.w.',
      'm: ....m.......m... / b: B...............',
      'k: ..k...k...k...k. / s: s.s.s.s.s.s.s.s.',
    ],
    amb: 'drips',
  },
  // an actor, mostly entrances
  moth: {
    gain: 1.08,
    bpm: 112,
    bar: 16,
    cuts: [0, 8],
    root: 55,
    mode: 'harm',
    lead: 'reed',
    oct: 1,
    pad: null,
    comp: 'gut',
    A: '4/6 5/1 4/1 3/2 2/2 4/4 | 3/6 4/1 3/1 2/8 | 1/6 2/1 1/1 0/2 -1/2 1/4 | 0/8 ./8 | 7/6 8/1 7/1 6/2 5/2 4/4 | 5/6 4/2 3/8 | 2/2 3/2 2/2 1/2 -1/4 1/4 | 0/4 ./4 7/2 ./2 0/4',
    a: '0 0|3 0|4 4|0 0|0 4|5 3|0 4|0 0',
    B: '7/8 ./8 | 0/1 1/1 2/1 3/1 4/1 5/1 6/1 7/1 8/8 | 7/8 ./8 | 5/4 4/4 3/8 | 4/8 ./8 | 2/2 1/2 0/2 1/2 2/8 | 1/4 3/4 6/8 | 7/4 0/12',
    b: '0 0|0 4|3 3|3 3|0 0|0 0|4 4|0 0',
    form: 'AABA',
    compPat: 'x..x..x.x..x..x.',
    bassPat: 'R..r..5.........',
    drums: [
      'k: K..k..k.K..k.... / c: ......x.......x.',
      't: ....t.......t... / c: x.xx....x.xxx...',
      's: s.s.s.s.s.s.s.s. / m: ..............mm',
    ],
    amb: 'heights',
  },
  // ---- under the bottom step
  // the tune upside down: a leap down and a climb back. Nine to a bar, and most of it is waiting
  under: {
    gain: 1.25,
    bpm: 84,
    bar: 18,
    cuts: [0, 6, 12],
    root: 47,
    mode: 'minor',
    lead: 'glass',
    oct: 2,
    pad: 'organ',
    comp: 'bell',
    A: '0/6 -3/4 -2/8 | -1/12 ./6 | 0/6 -3/4 -4/8 | -5/12 ./6 | 0/6 2/4 1/8 | -1/6 -2/4 -3/8 | -5/6 -3/6 -1/6 | 0/12 ./6',
    a: '0|4|0|2|0|4|2 2 4|0',
    B: '4/12 2/6 | 3/12 ./6 | 1/12 2/6 | 0/12 ./6 | 4/6 5/4 4/8 | 2/12 0/6 | -1/6 1/6 -1/6 | 0/12 ./6',
    b: '0|3|4|0|0 3 0|0|4|0',
    form: 'ABA',
    compPat: 'x...........x.....',
    bassPat: 'r...........5.....',
    drums: [
      'w: x...x...x......... / s: ..............s.s.',
      'k: K...........k..... / t: ............T.....',
      'm: ..............mm.m / k: ......k...........',
    ],
    amb: 'drips',
  },
  // Nobody. It knocks three times, and waits, and the tune is what it would say if it could. In the last part it nearly gets home
  nobody: {
    gain: 0.96,
    bpm: 144,
    bar: 18,
    cuts: [0, 6, 12],
    root: 47,
    mode: 'dorian',
    lead: 'hum',
    oct: 1,
    pad: 'organ',
    comp: 'wood',
    A: '0/2 ./2 0/2 ./2 0/2 ./8 | 4/6 3/4 1/8 | 0/2 ./2 0/2 ./2 0/2 ./8 | 4/6 5/4 4/8 | 2/2 ./2 2/2 ./2 2/2 ./8 | 6/6 5/4 3/8 | 2/6 1/6 -1/6 | 0/12 ./6',
    a: '0|0 0 4|0|0 3 0|2|2 3 3|2 4 4|0',
    B: '7/6 6/4 4/8 | 5/12 3/6 | 4/6 5/4 6/8 | 4/12 ./6 | 7/6 8/4 7/8 | 5/6 4/6 3/6 | 0/6 4/4 3/8 | 1/6 0/12',
    b: '0 2 0|3|2 3 4|0|0|3 0 3|0 0 3|4 0 0',
    form: 'AABA',
    compPat: 'x...x...x.......x.',
    bassPat: 'R.....r.....5...r.',
    drums: [
      'k: K...k...k......... / s: s.s.s.s.s.s.s.s.s.',
      't: ............T..... / m: ..............m.m.',
      'w: x..x..x..x..x..xx. / c: ..x..x..x..x..x..x',
    ],
    amb: 'drips',
  },
  // anyone who has not been given a tune yet
  other: {
    gain: 0.95,
    bpm: 124,
    bar: 16,
    cuts: [0, 8],
    root: 52,
    mode: 'dorian',
    lead: 'reed',
    oct: 1,
    pad: 'organ',
    comp: 'gut',
    A: '0/2 0/2 4/4 3/2 3/2 1/4 | 2/4 3/2 1/2 0/8 | 0/2 0/2 4/4 5/2 4/2 4/4 | 6/4 5/2 3/2 4/8 | 7/2 7/2 6/4 5/2 4/2 5/4 | 3/2 4/2 3/2 2/2 1/8 | 2/4 1/4 0/4 -1/4 | 0/8 ./8',
    a: '0 6|2 0|0 4|6 4|3 3|3 6|2 6|0 0',
    B: '4/8 3/8 | 1/8 ./8 | 5/8 4/8 | 4/16 | 7/8 5/8 | 6/8 4/8 | 2/4 3/4 1/8 | 0/16',
    b: '0 3|6 6|3 4|4 4|0 3|6 4|2 6|0 0',
    form: 'AABA',
    compPat: 'x...x.x...x.x...',
    bassPat: 'r..r..5.r.....o.',
    drums: [
      'k: K..k....K..k.... / s: ..s...s...s...s.',
      't: ....T.......T... / w: x..x..x.x..x..x.',
      'm: ......m.......mm / c: ....x..x....x..x',
    ],
    amb: 'surf',
  },
};
// Short pieces over whatever is playing, in its key unless they bring a mode. [scale step, start, length] in 16ths, by voice.
export const STINGS = {
  chain: {
    bpm: 200,
    lead: 'glass',
    oct: 2,
    n: [
      [0, 0, 2],
      [4, 1, 2],
      [7, 2, 4],
    ],
  },
  chain2: {
    bpm: 200,
    lead: 'glass',
    oct: 2,
    n: [
      [0, 0, 2],
      [4, 1, 2],
      [7, 2, 2],
      [11, 3, 6],
    ],
    low: [[0, 0, 6]],
  },
  break: {
    bpm: 150,
    lead: 'gut',
    oct: 1,
    n: [
      [7, 0, 2],
      [4, 1, 2],
      [0, 2, 6],
    ],
    low: [[0, 0, 8]],
  },
  eat: {
    bpm: 104,
    lead: 'horn',
    oct: 0,
    n: [
      [4, 0, 2],
      [3, 2, 2],
      [1, 4, 2],
      [0, 6, 8],
    ],
    low: [[0, 6, 8]],
    duck: 2,
  },
  spare: {
    bpm: 96,
    mode: 'major',
    lead: 'hum',
    oct: 1,
    n: [
      [0, 0, 3],
      [4, 3, 3],
      [3, 6, 2],
      [1, 8, 4],
      [2, 12, 10],
    ],
    low: [
      [0, 0, 8],
      [4, 8, 4],
      [0, 12, 10],
    ],
    duck: 4,
  },
  floor: {
    bpm: 108,
    lead: 'theme',
    oct: 2,
    n: [
      [0, 0, 3],
      [4, 3, 3],
      [3, 6, 2],
      [1, 8, 8],
      [8, 8, 8],
    ],
    low: [
      [0, 0, 8],
      [4, 8, 8],
    ],
    bell: 1,
    duck: 2,
  },
  death: {
    bpm: 60,
    lead: 'hum',
    oct: 1,
    n: [
      [4, 0, 3],
      [3, 3, 3],
      [1, 6, 2],
      [0, 8, 10],
    ],
    low: [
      [0, 0, 4],
      [-3, 4, 4],
      [-7, 8, 10],
    ],
    duck: 5,
  },
  win: {
    bpm: 132,
    lead: 'theme',
    oct: 2,
    n: [
      [0, 0, 2],
      [2, 2, 2],
      [4, 4, 6],
    ],
    low: [[0, 0, 4]],
  },
  eater: {
    bpm: 72,
    mode: 'phryg',
    lead: 'horn',
    oct: 0,
    n: [
      [0, 0, 3],
      [4, 3, 3],
      [3, 6, 2],
      [1, 8, 8],
      [0, 16, 16],
    ],
    low: [
      [0, 0, 8],
      [1, 8, 8],
      [-7, 16, 16],
    ],
    bell: 1,
    duck: 9,
  },
  school: {
    bpm: 84,
    mode: 'major',
    lead: 'hum',
    oct: 1,
    n: [
      [0, 0, 3],
      [4, 3, 3],
      [3, 6, 2],
      [1, 8, 4],
      [2, 12, 4],
      [4, 16, 4],
      [5, 20, 4],
      [4, 24, 14],
    ],
    alt: 'gut',
    c: [
      [2, 16, 4],
      [3, 20, 4],
      [2, 24, 14],
      [7, 24, 14],
    ],
    low: [
      [0, 0, 8],
      [4, 8, 4],
      [0, 12, 4],
      [0, 16, 4],
      [3, 20, 4],
      [0, 24, 14],
    ],
    duck: 9,
  },
  // the only time the tune is let all the way home
  supper: {
    bpm: 72,
    mode: 'major',
    lead: 'gut',
    oct: 1,
    n: [
      [0, 0, 2],
      [0, 2, 2],
      [0, 4, 4],
      [0, 10, 3],
      [4, 13, 3],
      [3, 16, 2],
      [1, 18, 6],
      [0, 24, 16],
    ],
    alt: 'hum',
    c: [
      [2, 10, 8],
      [-1, 18, 6],
      [2, 24, 16],
    ],
    low: [
      [0, 0, 8],
      [0, 10, 8],
      [4, 18, 6],
      [0, 24, 16],
    ],
    duck: 10,
  },
  between: {
    bpm: 72,
    mode: 'dorian',
    lead: 'glass',
    oct: 2,
    n: [
      [0, 0, 3],
      [4, 3, 3],
      [3, 6, 2],
      [1, 8, 8],
      [0, 18, 3],
      [4, 21, 3],
      [1, 24, 12],
    ],
    low: [
      [0, 0, 8],
      [6, 8, 8],
      [0, 18, 6],
      [4, 24, 12],
    ],
    duck: 8,
  },
};

export const deg = (T, d, mode) => {
  const M = MODE[mode || T.mode],
    n = Math.floor(d);
  return T.root + M[((n % 7) + 7) % 7] + 12 * Math.floor(n / 7);
};
const notes = (s, bar) => {
  const L = [];
  s.split('|').forEach((b, i) => {
    let t = 0;
    for (const w of b.trim().split(/\s+/)) {
      const [d, n] = w.split('/');
      if (d !== '.') L.push({ t: i * bar + t, d: +d, n: +n });
      t += +n;
    }
    if (t !== bar) throw new Error(`bar ${i + 1} is ${t} long, not ${bar}: ${b}`);
  });
  return L;
};
// eight bars more, made of the first sixteen: the opening a fourth higher, the third line where it was, the second tune's opening a step down, and
// the last line, left hanging. The chords move with the tune, so whatever agreed before still agrees
function develop(T) {
  const line = (s) => s.split('|').map((b) => b.trim()),
    A = line(T.A),
    a = line(T.a),
    B = line(T.B),
    b = line(T.b),
    up = (s, k) => s.replace(/(^| )(-?\d+)(?=\/|\s|$)/g, (_, w, d) => w + (+d + k)),
    chord = (s, k) => s.split(/\s+/).map((d) => (+d + k + 14) % 7).join(' '),
    top = (L) => Math.max(...L.join(' ').split(/\s+/).map((w) => (w[0] === '.' ? -9 : +w.split('/')[0]))),
    hi = T.oct > 1 ? 7 : 10,
    k = top(A.slice(0, 2)) + 3 > hi ? -4 : 3,
    j = top(B.slice(0, 2)) - 1 > hi ? -8 : -1;
  return {
    m: [up(A[0], k), up(A[1], k), A[4], A[5], up(B[0], j), up(B[1], j), A[6], up(A[1], 0)].join(' | '),
    c: [chord(a[0], k), chord(a[1], k), a[4], a[5], chord(b[0], j), chord(b[1], j), a[6], a[1]].join('|'),
  };
} // prettier-ignore
export const TURNS = 3;
// if a theme does not say who else might like the tune
const ALT = { gut: 'reed', glass: 'hum', hum: 'gut', reed: 'gut', wood: 'glass', horn: 'reed' };
// Turns a theme into a list of events per 16th. ev: {i instrument, m midi, n length in 16ths, v loudness, l lowest layer, p side, r role,
// x how hot the fight has to be}
// layer 0 calm, 1 fight, 2 master, 3 second lesson
const done = new Map();
export function compile(id) {
  if (done.has(id)) return done.get(id);
  const T = THEMES[id] || THEMES.other,
    B = T.bar,
    // one of them comes back a last time, after the middle
    form = T.C ? T.form : T.form + 'C' + T.form[0],
    turns = T.turns || TURNS,
    once = form.length * 8 * B,
    steps = once * turns,
    out = Array.from({ length: steps }, () => []),
    put = (t, e) => out[((t % steps) + steps) % steps].push(e),
    sec = {},
    dev = T.C ? { m: T.C, c: T.c } : develop(T),
    src = { A: [T.A, T.a], B: [T.B, T.b], C: [dev.m, dev.c] };
  for (const k of 'ABC') {
    const over = (T.over || {})[k];
    sec[k] = {
      n: notes(src[k][0], B),
      c: src[k][1].split('|').map((c) => c.trim().split(/\s+/).map(Number)),
      o: over ? notes(over, B) : null,
    };
  }
  const dr = T.drums.map((d) =>
    d.split('/').map((q) => {
      const [k, p] = q.split(':').map((x) => x.trim());
      if (p.length !== B) throw new Error(`${id} drum ${k} is ${p.length} long, not ${B}`);
      return [k, p];
    }),
  );
  for (const k of ['compPat', 'bassPat']) if (T[k].length !== B) throw new Error(`${id} ${k} is ${T[k].length} long`);
  const alt = T.alt || ALT[T.lead],
    drop = (i, m) => (['hum', 'horn', 'reed', 'gut'].includes(i) && m > 82 ? m - 12 : i === 'wood' && m < 60 ? m + 12 : m);
  for (let turn = 0; turn < turns; turn++)
    form.split('').forEach((k, s) => {
      const S = sec[k],
        n0 = turn * form.length + s, // which section this is, counting from the very beginning
        t0 = turn * once + s * 8 * B,
        again = s > 0 && form[s - 1] === k,
        mode = T.modes ? T.modes[turn % T.modes.length] : T.mode,
        dg = (d) => deg(T, d, mode),
        // the second time round somebody else has it. The third time it begins with hardly anybody
        who = turn === 1 ? (s % 2 ? T.lead : alt) : k === 'C' && turn !== 2 ? alt : T.lead,
        thin = turn === 2 && s === 0,
        rich = turn === 2 && s > 0 && !T.canon;
      // the tune. In the calm it is played every other section, so a long rest is not nagged at.
      for (const q of S.n) {
        const m = drop(who, dg(q.d) + 12 * T.oct),
          low = n0 % 2 ? 2 : 0;
        put(t0 + q.t, { i: who, m, n: q.n, v: thin ? 0.8 : 0.9, l: low, p: T.canon ? -1 : 0, r: 'lead' });
        if (T.canon) put(t0 + q.t + T.canon, { i: who, m, n: q.n, v: 0.72, l: Math.max(1, low), p: 1, r: 'canon' });
        // second lesson: the tune gains its upper octave on long notes only
        if (q.n >= 4) put(t0 + q.t, { i: 'glass', m: m + (m > 74 ? 0 : 12), n: q.n, v: 0.4, l: 3, p: 1, r: 'double' });
        // and later on somebody underneath, a sixth away
        else if (rich && q.n >= 2 && T.lead !== 'glass')
          put(t0 + q.t, { i: 'gut', m: drop('gut', dg(q.d - 5) + 12 * T.oct), n: q.n, v: 0.3, l: 2, p: -1, r: 'under', x: 0.5 });
      }
      // the other tune, over the top of a fight; or by itself, in the calm, where the first one is resting
      if (S.o)
        for (const q of S.o)
          put(t0 + q.t, {
            i: alt === who ? T.lead : alt,
            m: drop(alt === who ? T.lead : alt, dg(q.d) + 12 * T.oct),
            n: q.n,
            v: 0.62,
            l: T.at && n0 % 2 ? 0 : T.at && turn ? 1 : 2,
            p: 1,
            r: 'over',
          });
      S.c.forEach((c, b) => {
        const bt = t0 + b * B,
          at = c.length === 1 ? [0] : c.length === T.cuts.length ? T.cuts : [T.cuts[0], T.cuts[T.cuts.length - 1]],
          chord = (t) => c[at.filter((x) => x <= t).length - 1],
          tri = (d, lo) =>
            [0, 2, 4]
              .map((x) => {
                let m = dg(d + x);
                while (m < lo) m += 12;
                while (m >= lo + 12) m -= 12;
                return m;
              })
              .sort((x, y) => x - y);
        at.forEach((a, j) => {
          const n = (at[j + 1] ?? B) - a;
          if (T.pad || thin)
            for (const m of tri(c[j], [53, 57, 50][turn % 3]))
              put(bt + a, { i: T.pad || 'organ', m, n, v: 0.36, l: 0, p: 0, r: 'pad' });
          // a slow inner line, answering the tune when it repeats
          if ((again || k !== 'A') && !(S.o && T.at)) {
            const m = tri(c[j], 60);
            put(bt + a, {
              i: T.mirror ? 'horn' : 'hum',
              m: m[T.mirror ? (b + j) % 3 : (1 + turn) % 3] - (T.mirror ? 12 : 0),
              n,
              v: 0.42,
              l: 2,
              p: 1,
              r: 'inner',
            });
          }
        });
        let ai = 0;
        for (let t = 0; t < B; t++) {
          const d = chord(t),
            arp = turn === 1 ? !T.arp : !!T.arp; // the second time round, chords come apart, and broken ones come together
          if (T.compPat[t] === 'x' && !(thin && t)) {
            const m = tri(d, [57, 60, 55][turn % 3]);
            (arp ? [m[[0, 1, 2, 1][ai++ % 4]] + (turn === 1 && ai % 8 > 4 ? 12 : 0)] : m).forEach((x, j) =>
              put(bt + t, {
                i: T.comp,
                m: x,
                n: 2,
                v: arp ? 0.5 : 0.34,
                l: arp || t === 0 ? 0 : 1,
                p: j % 2 ? 1 : -1,
                r: 'comp',
              }),
            );
          }
          const bp = T.bassPat[t];
          if (bp !== '.' && !(thin && t && bp !== 'R')) {
            let m = dg(d + (bp === '5' ? 4 : 0)) + (bp === 'o' ? 12 : 0);
            while (m > 50) m -= 12;
            while (m < 33) m += 12;
            put(bt + t, { i: 'bass', m, n: 4, v: bp === 'R' ? 1 : 0.8, l: t === 0 ? 0 : 1, p: 0, r: 'bass' });
          } else if (t % 4 === 2 && !thin) {
            // when it is really going, the bass does not stand still
            let m = dg(d);
            while (m > 50) m -= 12;
            while (m < 33) m += 12;
            put(bt + t, { i: 'bass', m, n: 2, v: 0.42, l: 2, p: 0, r: 'drive', x: 0.7 });
          }
          dr.forEach((L, l) =>
            L.forEach(([ch, q]) => {
              // the sticks go back the way they came, the second time round
              const p = turn === 1 && (ch === 'w' || ch === 'c') ? [...q].reverse().join('') : q;
              if (p[t] === '.') return;
              // every fourth bar breathes, every eighth fills
              if (ch === 's' && b % 4 === 3 && t >= B - 4) return;
              // the third time round begins with sticks and seeds only, unless it is somebody with a name
              const soft = thin && 'ktmb'.includes(ch) && b < 6;
              put(bt + t, {
                i: 'd' + ch,
                m: ch === 'm' ? 60 - (t % 3) * 3 : 60,
                n: 1,
                v: p[t] < 'a' ? 1 : 0.7,
                l: soft ? Math.max(2, l + 1) : l + 1,
                p: ch === 'c' ? 1 : ch === 'w' ? -1 : 0,
                r: 'drum',
              });
            }),
          );
        }
        if (b === 7)
          [4, 3, 2, 1].forEach((x, j) =>
            put(bt + B - x, { i: 'dm', m: n0 % 2 ? 58 + j * 2 : 64 - j * 3, n: 1, v: 0.5 + j * 0.12, l: 1, p: 0, r: 'drum' }),
          );
      });
    });
  const r = { id, T, steps, once, turns, step: 60 / T.bpm / 4, ev: out, bars: steps / B };
  done.set(id, r);
  return r;
}
// one sting as a flat list: {i, m, t seconds, d seconds, v}
export function sting(k, over = 'tide') {
  const S = STINGS[k],
    T = THEMES[over] || THEMES.other,
    s = 60 / S.bpm / 4,
    L = [],
    lead = S.lead === 'theme' ? T.lead : S.lead,
    base = { ...T, root: 48 + ((T.root - 48 + 120) % 12) }, // same key, a comfortable octave
    mode = S.mode,
    add = (n, i, o, v) => n.forEach(([d, t, l]) => L.push({ i, m: deg(base, d, mode) + 12 * o, t: t * s, d: l * s, v }));
  add(S.n, lead, S.oct, 1);
  if (S.c) add(S.c, S.alt, S.oct, 0.7);
  if (S.low) add(S.low, 'bass', -1, 1);
  if (S.bell) L.push({ i: 'bell', m: base.root + 12, t: 0, d: 2, v: 0.8 });
  return { L, duck: S.duck || 0, len: Math.max(...L.map((x) => x.t + x.d)) };
}
