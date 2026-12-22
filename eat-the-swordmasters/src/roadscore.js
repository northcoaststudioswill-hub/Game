// The music along the coast, added to the same book (score.js). The hunger motif again, 1 5 4 2, but out here it is walking somewhere:
// the map plays it in five, the horse as a call, the letters as a question with the answer missing, the house as a waltz in a front room.
// What is following you hums it an octave down, a bar late, and in the last part you are in time with each other.
import { THEMES, STINGS } from './score.js';
Object.assign(THEMES, {
  // the map. Five to a bar, because nobody walks evenly on sand
  coast: {
    gain: 1.32, bpm: 92, bar: 20, cuts: [0, 12], root: 48, mode: 'mixo', lead: 'hum', oct: 1, pad: 'organ', comp: 'gut',
    A: '0/4 4/6 3/2 1/8 | 2/4 3/4 1/4 0/8 | 0/4 4/6 5/2 4/8 | 6/4 5/4 4/12 | 7/6 6/2 5/4 4/8 | 3/4 4/4 3/4 1/8 | 2/4 1/4 0/4 1/8 | 0/12 ./8',
    a: '0 6|2 0|0 0|3 2|0 0|3 6|0 6|0 0',
    B: '4/8 5/4 6/8 | 5/6 4/2 3/12 | 4/8 5/4 7/8 | 8/4 7/4 4/12 | 5/8 4/4 3/8 | 1/4 2/4 3/4 1/8 | 0/4 4/6 3/2 1/8 | 0/12 ./8',
    b: '0 6|3 3|0 0|0 2|3 3|6 6|0 6|0 0',
    form: 'AABA', compPat: 'x...x...x...x...x...', bassPat: 'r...........5.......',
    drums: ['k: k...........k....... / s: ....s...s.......s...', 'w: ..x...x...x...x...x.', 'm: ................m.m. / t: ............t.......'],
    amb: 'surf',
  },
  // a road with water on both sides
  spit: {
    gain: 0.88, bpm: 138, bar: 12, cuts: [0, 6], root: 50, mode: 'lydian', lead: 'glass', oct: 1, pad: 'organ', comp: 'gut',
    A: '0/2 2/2 4/2 7/6 | 6/4 4/2 6/6 | 7/2 6/2 4/2 2/6 | 4/12 | 0/2 2/2 4/2 8/6 | 7/4 6/2 4/6 | 5/2 4/2 2/2 1/6 | 0/8 ./4',
    a: '0 0|4 4|0 0|0 0|0 1|4 4|5 1|0 0',
    B: '8/6 7/6 | 5/4 4/2 5/6 | 6/6 4/6 | 2/12 | 8/6 9/6 | 7/4 5/2 4/6 | 4/2 2/2 1/2 2/6 | 0/8 ./4',
    b: '1 0|5 5|4 0|0 0|1 5|0 0|0 4|0 0',
    form: 'AABA', compPat: 'x..x..x..x..', bassPat: 'r.....5.....',
    drums: ['k: K.....k..... / s: ..s..s..s..s', 't: ...t.....t.. / w: x.xx.xx.xx.x', 'm: .........mmm / c: x..x..x..x..'],
    amb: 'heights',
  },
  // a round. Somebody on the other side is always half a bar behind
  ring: {
    gain: 0.95, bpm: 108, bar: 16, cuts: [0, 8], root: 53, mode: 'major', lead: 'wood', oct: 1, pad: null, comp: 'gut',
    A: '0/4 2/2 4/2 3/4 1/4 | 2/8 0/8 | 4/4 2/2 0/2 1/4 3/4 | 2/12 ./4 | 0/4 2/2 4/2 5/4 3/4 | 4/8 2/8 | 1/4 3/4 4/4 1/4 | 0/12 ./4',
    a: '0 4|0 0|0 4|0 0|0 3|0 0|4 4|0 0',
    B: '7/8 4/8 | 5/6 4/2 3/8 | 4/8 2/8 | 3/6 2/2 1/8 | 5/8 7/8 | 4/6 2/2 0/8 | 1/4 3/4 4/8 | 0/12 ./4',
    b: '0 0|3 3|0 0|4 4|3 3|0 0|4 4|0 0',
    form: 'AABB', compPat: 'x.....x.x...x...', bassPat: 'r.......5.......',
    drums: ['w: x.....x...x..... / k: k.......k.......', 's: ..s...s...s...s. / c: ....x.......x...', 'm: ..............mm / w: ..x...x...x...x.'],
    amb: 'surf',
  },
  // the last dry bit
  bank: {
    gain: 1.2, bpm: 74, bar: 12, cuts: [0], root: 45, mode: 'harm', lead: 'reed', oct: 1, pad: 'organ', comp: 'bell',
    A: '4/8 3/4 | 2/12 | 5/8 4/4 | 2/12 | 4/4 2/4 0/4 | 3/8 5/4 | 4/6 1/6 | 0/8 ./4',
    a: '0|0|3|0|0|3|4|0',
    B: '7/8 4/4 | 5/12 | 3/8 5/4 | 4/12 | 2/8 4/4 | 3/8 5/4 | 1/6 4/6 | 0/8 ./4',
    b: '0|3|3|0|0|3|4|0',
    form: 'ABA', compPat: 'x.......x...', bassPat: 'r.....5.....',
    drums: ['k: k........... / s: ....s...s...', 'w: ......x...x. / t: ........t...', 'k: ......k..... / m: ..........mm'],
    amb: 'surf',
  },
  // on somebody's back, or somebody's boat. Either way it goes up and down
  cross: {
    gain: 1.05, bpm: 116, bar: 16, cuts: [0, 8], root: 47, mode: 'dorian', lead: 'horn', oct: 1, pad: null, comp: 'gut',
    A: '0/6 0/2 4/4 4/4 | 3/4 4/4 3/2 2/2 1/4 | 1/6 1/2 3/4 5/4 | 4/8 2/8 | 7/6 6/2 5/4 4/4 | 3/4 2/4 1/4 3/4 | 4/4 2/4 1/4 -1/4 | 0/8 ./8',
    a: '0 0|3 1|1 3|0 0|0 0|3 1|0 4|0 0',
    B: '4/4 7/4 7/8 | 6/4 5/4 4/8 | 3/4 6/4 6/8 | 5/4 4/4 2/8 | 4/4 7/4 9/8 | 8/4 7/4 6/8 | 5/4 3/4 1/4 3/4 | 0/8 ./8',
    b: '0 0|6 2|3 6|3 0|0 2|1 6|3 1|0 0',
    form: 'AABA', compPat: 'x...x.x.x...x.x.', bassPat: 'r.....5.r.....5.',
    drums: ['k: K.......k....... / t: ....t.......t...', 's: s.s.s.s.s.s.s.s. / w: ..x.....x.....x.', 'm: ......mm......mm / c: x..x..x...x..x..'],
    amb: 'creaks',
  },
  // she has practised this. It is a call to arms, and it is slightly early
  horse: {
    gain: 0.64, bpm: 168, bar: 12, cuts: [0, 6], root: 48, mode: 'major', lead: 'horn', oct: 1, pad: null, comp: 'gut',
    A: '4/2 4/1 4/1 7/8 | 4/2 4/1 4/1 9/8 | 7/3 8/3 9/3 7/3 | 4/12 | 4/2 4/1 4/1 7/8 | 5/2 5/1 5/1 7/8 | 9/3 8/3 7/3 6/3 | 7/8 ./4',
    a: '0 0|0 0|0 0|4 4|0 0|3 3|0 4|0 0',
    B: '2/6 4/6 | 5/6 3/6 | 1/6 3/6 | 4/12 | 2/6 4/6 | 5/6 7/6 | 6/3 5/3 4/3 1/3 | 0/8 ./4',
    b: '0 0|3 3|1 1|4 4|0 0|3 3|4 4|0 0',
    form: 'AABA', compPat: 'x.xx.xx.xx.x', bassPat: 'R..r..5..r..',
    drums: ['w: x.xx.xx.xx.x / k: K.....k.....', 't: ...T.....T.. / s: s.ss.ss.ss.s', 'k: ...k.k...k.k / m: .........mmm'],
    amb: 'heights',
  },
  // two bars of question and two of nobody answering. In the second lesson, somebody does
  pen: {
    gain: 1, bpm: 122, bar: 16, cuts: [0, 8], root: 51, mode: 'bright', lead: 'gut', oct: 2, pad: null, comp: 'wood',
    A: '0/2 1/2 2/2 4/2 4/8 | 5/4 4/4 2/8 | ./16 | ./8 1/2 2/2 1/2 0/2 | 0/2 1/2 2/2 4/2 7/8 | 8/4 7/4 5/8 | ./16 | ./8 4/4 0/4',
    a: '0 0|1 0|0 0|1 0|0 0|1 5|1 1|0 0',
    B: '4/6 5/2 4/8 | 2/6 4/2 2/8 | 1/6 2/2 5/8 | 4/12 ./4 | 7/6 8/2 7/8 | 5/6 7/2 5/8 | 4/4 2/4 1/4 -1/4 | 0/12 ./4',
    b: '0 0|0 0|1 1|0 0|0 0|5 5|0 4|0 0',
    form: 'AABA', compPat: '..x...x...x...x.', bassPat: 'r...5...r...5...',
    drums: ['w: x.......x....... / c: ....x.......x...', 'k: K.....k.K.....k. / s: ..s...s...s...s.', 't: ....T.......T..T / w: ..xx..xx..xx..xx'],
    amb: 'surf',
  },
  // a waltz in the front room, with the good curtains drawn
  house: {
    gain: 1.08, bpm: 126, bar: 12, cuts: [0], root: 46, mode: 'major', lead: 'reed', oct: 1, pad: 'organ', comp: 'gut',
    A: '4/8 2/4 | 4/8 5/4 | 4/4 3/4 1/4 | 3/12 | 3/8 1/4 | 3/8 4/4 | 3/4 2/4 1/4 | 2/8 ./4',
    a: '0|0|4|4|4|4|4|0',
    B: '7/8 5/4 | 4/8 2/4 | 3/4 4/4 5/4 | 4/12 | 7/8 8/4 | 7/4 5/4 3/4 | 2/4 4/4 1/4 | 0/8 ./4',
    b: '3|0|3|0|0|3|4|0',
    form: 'AABB', compPat: '....x...x...', bassPat: 'R...........',
    drums: ['k: K........... / t: ....t...t...', 's: ....s.s.s.s. / w: x...........', 'k: ......k..... / m: ........m.m.'],
    amb: 'creaks',
  },
  // all of it, coming in. The tune over its own late echo, and at last over itself
  rest: {
    gain: 0.92, bpm: 116, bar: 24, cuts: [0, 12], root: 45, mode: 'dorian', lead: 'hum', oct: 1, pad: 'organ', comp: 'bell', canon: 12,
    A: '0/12 4/12 | 3/6 1/18 | 0/12 4/12 | 5/6 4/18 | 7/12 4/12 | 3/6 5/6 4/12 | 2/6 1/6 0/12 | 0/18 ./6',
    a: '0 0|3 1|0 0|3 0|0 0|3 0|0 0|0 0',
    B: '4/12 7/12 | 6/6 4/18 | 5/12 7/12 | 4/24 | 7/12 9/12 | 8/6 6/18 | 4/6 2/6 1/12 | 0/18 ./6',
    b: '0 0|2 2|3 3|0 0|0 0|6 6|0 4|0 0',
    form: 'ABA', compPat: 'x.....x.....x.....x.....', bassPat: 'R.....5.....r.....5.....',
    drums: ['k: K...........k........... / s: ......s.....s.....s.....', 't: ............T........... / m: ..................m..m..', 'w: x..x..x..x..x..x..x..x.. / k: ......k.........k.......'],
    amb: 'surf',
  },
}); // prettier-ignore
Object.assign(STINGS, {
  // out, and all the way home, and out again
  andback: {
    bpm: 80, mode: 'major', lead: 'hum', oct: 1, alt: 'glass',
    n: [[0, 0, 4], [4, 4, 4], [3, 8, 2], [1, 10, 6], [0, 18, 6], [4, 26, 4], [7, 30, 14]],
    c: [[2, 18, 6], [2, 30, 14], [4, 30, 14]],
    low: [[0, 0, 8], [4, 8, 8], [0, 18, 8], [0, 30, 14]],
    duck: 10,
  },
}); // prettier-ignore
export const tune = (id) => ({ back: 'cross', deck: 'cross', open1: 'rest', open2: 'rest', open3: 'rest' })[id] || id;
