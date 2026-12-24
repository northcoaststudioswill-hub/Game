// One tune: Pell, at home, of an evening. It is the two hops and a landing (pell, in talescore.js) with nobody to hop at, over rain,
// and in the middle, where there is a great deal of room, hers.
import { THEMES, MAP } from './score.js';
Object.assign(THEMES, {
  plhome: {
    gain: 1.25, bpm: 72, bar: 10, cuts: [0, 6], root: 50, mode: 'dorian', modes: ['minor', 'dorian', 'dorian'], lead: 'glass', alt: 'hum', oct: 1, pad: 'organ', comp: 'gut', at: 1,
    A: '4/2 4/2 2/2 4/4 | 3/2 3/2 1/2 3/4 | 2/2 2/2 0/2 2/4 | 1/6 ./4 | 4/2 4/2 2/2 4/4 | 5/2 5/2 3/2 5/4 | 4/2 3/2 1/6 | 0/6 ./4',
    a: '0 0|6 6|0 0|4 4|0 0|3 3|0 4|0 0',
    B: '4/4 5/2 7/4 | 4/10 | 4/4 5/2 8/4 | 7/10 | 5/4 4/2 3/4 | 2/10 | 3/4 1/2 -1/4 | 0/6 ./4',
    b: '0 0|0 0|0 4|3 3|3 3|0 0|6 4|0 0',
    form: 'ABA', compPat: 'x.....x...', bassPat: 'r.....5...',
    drums: ['w: x.....x...', 's: ....s....s', 'k: k.........'],
    amb: 'rain',
  },
}); // prettier-ignore
// the wet one, coming up behind you, plays yours. It has never had one of its own that you could hear
MAP.slimy = 'pell';
