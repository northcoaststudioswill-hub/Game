// What the longer climb adds to the ordinary tables: five swords, small creatures, people who come back, things that grow in you.
// Importing this puts them where everybody else already is (data.js, below.js), so the sim, saves and larder need to know nothing.
//
// New step fields for a sword's cut, all explained in wideforge.js:
//   push    sends people off, and into each other       near    closer than this it hardly hurts     vault  over the top of them
//   late    the cut lands a moment after the swing      call    everything that is late lands now    reply  begun as a blow lands, it answers
//   hook    brings them all the way to you              turn    spins them round, back towards you   whirl  each one in a row is quicker
//   side    carries you round them                      let     lets go of the far end               again  what has landed lands twice
import { BLADES, ENEMIES, MUTATIONS, DEEP } from './data.js';
import { FOES } from './below.js';
const arc = (r, a) => ({ t: 'arc', r, a }),
  line = (len, w) => ({ t: 'line', len, w }),
  disc = (r) => ({ t: 'disc', r }),
  K = (pre, act, rec, r, a, dmg, step, o) => ({ pre, act, rec, r, a, dmg, step, ...o });

// ================================================================ five swords, each found by doing something and not by beating anybody
export const WBLADES = {
  oar: {
    name: 'The Long Oar',
    from: null,
    how: 'Cross on the ferry, and leave nobody aboard.',
    desc: 'Two wide strokes that send people off, into the water or each other. Then plant it, and go over the top of them.',
    combo: [
      K(0.12, 0.14, 0.2, 3.35, 3.5, 13, 1.15, { push: 10 }),
      K(0.1, 0.14, 0.22, 3.35, 3.5, 13, 1.15, { push: 10, flip: 1 }),
      K(0.17, 0.2, 0.26, 2.8, 6.28, 25, 3.2, { heavy: 1, vault: 1, thru: 1 }),
    ],
  },
  clapper: {
    name: 'The Clapper',
    from: null,
    how: 'Ring every bell at vespers, in the right order.',
    desc: 'Out of a bell, on a rope. Round and round, quicker each time. Close in it hardly hurts: stand back.',
    combo: [
      K(0.15, 0.17, 0.12, 3.8, 6.28, 12, 0, { near: 1.75, whirl: 1 }),
      K(0.13, 0.17, 0.12, 3.8, 6.28, 12, 0, { near: 1.75, whirl: 1 }),
      K(0.12, 0.17, 0.12, 3.9, 6.28, 13, 0, { near: 1.75, whirl: 1 }),
      K(0.18, 0.1, 0.36, 4.5, 0.95, 34, 0.2, { near: 1.75, heavy: 1, slam: 1 }),
    ],
  },
  reply: {
    name: 'The Reply',
    from: null,
    how: 'Answer every gust when the wind gets up.',
    desc: 'Thin, and very polite. Begin to cut just as a gold blow lands, and the cut answers it for you.',
    combo: [
      K(0.05, 0.1, 0.15, 2.75, 1.7, 9, 0.7, { reply: 1 }),
      K(0.04, 0.08, 0.14, 2.75, 1.7, 8, 0.5, { flip: 1 }),
      K(0.04, 0.08, 0.14, 2.75, 1.7, 8, 0.5),
      K(0.2, 0.1, 0.26, 3.5, 0.8, 22, 1.6, { heavy: 1, thrust: 1 }),
    ],
  },
  question: {
    name: 'The Question',
    from: null,
    how: 'Speak to six different people on the stair.',
    desc: 'Hooks them to you, turns them round, and asks again. A back that is turned to you is hurt half as much again.',
    combo: [
      K(0.09, 0.1, 0.17, 4.1, 1.3, 9, 0, { hook: 1, post: 0.9 }),
      K(0.07, 0.1, 0.17, 2.7, 2.7, 11, 0.2, { turn: 1, flip: 1 }),
      K(0.13, 0.1, 0.27, 2.9, 2.2, 23, 0.7, { heavy: 1, rip: 1 }),
    ],
  },
  after: {
    name: 'Afterwards',
    from: null,
    how: 'Be good to somebody small who keeps coming back.',
    desc: 'Nothing happens when it passes. Then it does, where it passed. The last one puts the sword away, and all of it lands at once.',
    combo: [
      K(0.03, 0.06, 0.13, 3.0, 2.5, 12, 0.6, { late: 0.62 }),
      K(0.03, 0.06, 0.13, 3.0, 2.5, 12, 0.6, { late: 0.62, flip: 1 }),
      K(0.03, 0.06, 0.13, 3.0, 2.5, 12, 0.6, { late: 0.62 }),
      K(0.11, 0.08, 0.28, 2.3, 2.6, 14, 0.2, { heavy: 1, call: 1 }),
    ],
  },
};
// what each of them teaches: two moves and a second form, in the same shape as MAST in forge.js
export const WMAST = {
  oar: {
    moves: [
      { id: 'off', on: 'dash', name: 'Shove Off', desc: 'Cut out of a dash: one long push. Whoever is on the end of it goes a long way.', c: K(0.06, 0.11, 0.24, 4.4, 0.8, 16, 0.8, { heavy: 1, thrust: 1, push: 22 }) }, // prettier-ignore
      { id: 'wash', on: 'hold', name: 'Wash', desc: 'Keep holding cut: pull back. Let go, and the stroke makes a wave that crosses the room.', c: K(0.08, 0.14, 0.32, 3.4, 3.6, 17, 0.4, { heavy: 1, push: 14, far: 0.6, more: 18, wash: 1 }) }, // prettier-ignore
    ],
    form: {
      name: 'Against the Stream',
      desc: 'Every stroke carries you round them. The third lands from behind.',
      combo: [
        K(0.1, 0.13, 0.17, 3.0, 2.9, 12, 0.1, { push: 3, side: 2.6 }),
        K(0.09, 0.13, 0.17, 3.0, 2.9, 12, 0.1, { push: 3, side: 2.6 }),
        K(0.12, 0.13, 0.26, 3.2, 3.2, 26, 0.7, { heavy: 1, side: 2.4, behind: 1 }),
      ],
    },
    deeds: [
      { k: 'flung', n: 10, t: 'Send somebody into somebody else, or off the edge' },
      { k: 'two', n: 14, t: 'Hit two of them with one stroke' },
      { k: 'master', n: 2, t: 'Beat a master with it' },
    ],
  },
  clapper: {
    moves: [
      { id: 'peal', on: 'hold', name: 'Peal', desc: 'Keep holding cut: it goes on going round over your head. Let go, and it lands as far off as you waited.', c: K(0.06, 0.1, 0.36, 4.2, 1.0, 24, 0, { heavy: 1, near: 1.2, slam: 1, spin: 1, far: 3.4, more: 26 }) }, // prettier-ignore
      { id: 'backtoll', on: 'parry', name: 'Answering Bell', desc: 'Cut straight after a parry: it swings out from where the blades met, and everybody near is rung.', c: K(0.05, 0.14, 0.24, 3.9, 6.28, 20, 0, { heavy: 1, post: 1.5 }) }, // prettier-ignore
    ],
    form: {
      name: 'Off the Rope',
      desc: 'The last one lets go. It goes from one of them to the next, and then comes looking for you.',
      combo: [
        K(0.13, 0.16, 0.11, 3.6, 6.28, 11, 0, { near: 1.75, whirl: 1 }),
        K(0.11, 0.16, 0.11, 3.6, 6.28, 11, 0, { near: 1.75, whirl: 1 }),
        K(0.14, 0.08, 0.26, 2.4, 1.2, 12, 0.2, { heavy: 1, let: 5 }),
      ],
    },
    deeds: [
      { k: 'far', n: 30, t: 'Catch someone with the far end of it' },
      { k: 'break', n: 8, t: 'Break a stance' },
      { k: 'chain', n: 10, t: 'Land all four of the chain' },
    ],
  },
  reply: {
    moves: [
      { id: 'saying', on: 'parry', name: 'As I Was Saying', desc: 'Cut straight after a parry, or an answer: you were in the middle of something. Three points, in one breath.', c: K(0.04, 0.18, 0.18, 3.6, 0.9, 11, 2.2, { heavy: 1, thrust: 1, multi: 3 }) }, // prettier-ignore
      { id: 'respect', on: 'dash', name: 'With Respect', desc: 'Cut out of a dash: past them, with a bow. This one can answer too.', c: K(0.05, 0.13, 0.17, 3.0, 2.6, 17, 3.4, { heavy: 1, thru: 1, reply: 2 }) }, // prettier-ignore
    ],
    form: {
      name: 'After You',
      desc: 'Cut somebody who is about to cut you and it lands twice as hard. Otherwise it hardly likes to.',
      combo: [
        K(0.05, 0.1, 0.15, 2.9, 1.7, 9, 0.8, { reply: 1, yield: 1 }),
        K(0.04, 0.08, 0.14, 2.9, 1.7, 9, 0.6, { flip: 1, yield: 1 }),
        K(0.14, 0.1, 0.24, 3.6, 0.8, 22, 1.6, { heavy: 1, thrust: 1, yield: 1 }),
      ],
    },
    deeds: [
      { k: 'reply', n: 6, t: 'Answer a blow by cutting into it' },
      { k: 'afterparry', n: 10, t: 'Cut whoever you just answered' },
      { k: 'neat', n: 1, t: 'Beat a master and be hurt no more than twice' },
    ],
  },
  question: {
    moves: [
      { id: 'why', on: 'dash', name: 'Why', desc: 'Cut out of a dash: everybody near you is hooked at once.', c: K(0.05, 0.12, 0.2, 4.2, 6.28, 11, 0, { hook: 1, heavy: 1, post: 0.9 }) }, // prettier-ignore
      { id: 'goon', on: 'hold', name: 'Go On', desc: 'Keep holding cut: lean back and let the hook out. The longer you wait, the further off they can be.', c: K(0.05, 0.12, 0.26, 4.6, 0.7, 20, 0, { hook: 1, heavy: 1, far: 5.5, more: 16 }) }, // prettier-ignore
    ],
    form: {
      name: 'Rhetorical',
      desc: 'It does not wait for an answer. Whoever the last cut leaves goes on losing their footing for a while.',
      combo: [
        K(0.08, 0.1, 0.15, 3.7, 1.4, 9, 0, { hook: 1, post: 0.9 }),
        K(0.1, 0.1, 0.27, 3.0, 2.4, 21, 0.6, { heavy: 1, turn: 1, leak: 1, flip: 1 }),
      ],
    },
    deeds: [
      { k: 'turned', n: 14, t: 'Cut somebody who has their back to you' },
      { k: 'reach', n: 24, t: 'Hook someone from as far away as it goes' },
      { k: 'twice', n: 2, t: 'Break the same master twice in one fight' },
    ],
  },
  after: {
    moves: [
      { id: 'already', on: 'dash', name: 'Already', desc: 'Cut out of a dash: the whole way you came is cut, in a moment.', c: K(0.03, 0.06, 0.18, 2.4, 1, 20, 0.2, { heavy: 1, path: 0.34 }) }, // prettier-ignore
      { id: 'hindsight', on: 'parry', name: 'Hindsight', desc: 'Cut straight after a parry: everything that is late lands now, and then once more.', c: K(0.05, 0.08, 0.2, 3.1, 2.8, 18, 0.9, { heavy: 1, call: 1, again: 1 }) }, // prettier-ignore
    ],
    form: {
      name: 'Later Still',
      desc: 'Nothing lands until you stop cutting. Every one that is waiting makes all of them worse.',
      combo: [
        K(0.03, 0.06, 0.11, 3.0, 2.5, 9, 0.6, { late: 9 }),
        K(0.03, 0.06, 0.11, 3.0, 2.5, 9, 0.6, { late: 9, flip: 1 }),
      ],
    },
    deeds: [
      { k: 'late', n: 40, t: 'Hit someone who thought you had missed' },
      { k: 'afterdash', n: 8, t: 'Cut someone in the moment after a dash' },
      { k: 'double', n: 6, t: 'Put two of them out within a second' },
    ],
  },
};
Object.assign(BLADES, WBLADES);
