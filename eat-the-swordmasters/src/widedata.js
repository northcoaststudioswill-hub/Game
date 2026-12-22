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
      combo: [K(0.03, 0.06, 0.11, 3.0, 2.5, 9, 0.6, { late: 9 }), K(0.03, 0.06, 0.11, 3.0, 2.5, 9, 0.6, { late: 9, flip: 1 })],
    },
    deeds: [
      { k: 'late', n: 40, t: 'Hit someone who thought you had missed' },
      { k: 'afterdash', n: 8, t: 'Cut someone in the moment after a dash' },
      { k: 'double', n: 6, t: 'Put two of them out within a second' },
    ],
  },
};
Object.assign(BLADES, WBLADES);

// ================================================================ ten small ones. Each asks something nobody has asked you yet
export const WFOLK = {
  // asleep. It would like to stay that way, and so would you
  doze: {
    name: 'Dozer', hp: 150, post: 70, speed: 3.4, r: 0.8, keep: 2.4, heavy: 1, sleep: 1, cd: [0.3, 0.7],
    strings: [
      { range: 5, steps: [{ pre: 0.4, shape: arc(3.3, 2.8), dmg: 16, lunge: 2.2, rec: 0.12 }, { pre: 0.3, shape: arc(3.3, 2.8), flip: 1, dmg: 16, lunge: 1.8, rec: 0.8 }] },
      { range: 7, steps: [{ pre: 0.5, shape: disc(2.7), leap: 1, red: 1, dmg: 20, rec: 1.0 }] },
    ],
  },
  // comes at you rolling. Knock it back and it goes through its friends
  cask: {
    name: 'Tumbler', hp: 70, post: 46, speed: 2.6, r: 0.62, keep: 5.4, cask: 1, cd: [1.0, 1.9],
    strings: [{ range: 10, steps: [{ pre: 0.55, shape: line(8.8, 1.4), charge: 1, tumble: 1, dmg: 13, rec: 1.0 }] }],
  },
  // cut it down and there are two. Eat it, and there are none
  pod: {
    name: 'Pod', hp: 46, post: 26, speed: 2.4, r: 0.6, keep: 2.4, split: 'pea', cd: [0.9, 1.7],
    strings: [{ range: 3.8, steps: [{ pre: 0.5, shape: disc(2.1), leap: 1, dmg: 11, rec: 0.9 }] }],
  },
  pea: {
    name: 'Pea', hp: 15, post: 12, speed: 5.0, r: 0.34, keep: 1.5, cd: [0.5, 1.4],
    strings: [{ range: 2.8, steps: [{ pre: 0.3, shape: arc(1.8, 1.9), dmg: 7, lunge: 1.3, rec: 0.6 }] }],
  },
  // lives in a pot. A light cut only makes it ring
  crock: {
    name: 'Lodger', hp: 58, post: 60, speed: 1.9, r: 0.7, keep: 2.2, crock: 2, heavy: 1, cd: [0.9, 1.6],
    strings: [
      { range: 3.8, steps: [{ pre: 0.5, shape: arc(2.8, 2.4), dmg: 13, lunge: 1, rec: 0.8 }] },
      { range: 4.2, w: 0.6, steps: [{ pre: 0.6, shape: disc(2.4), red: 1, dmg: 16, rec: 1.0 }] },
    ],
  },
  // what it throws is hot, and stays where it lands
  ladle: {
    name: 'Ladler', hp: 52, post: 34, speed: 2.7, r: 0.55, keep: 6.4, cd: [1.4, 2.4],
    strings: [
      { range: 11, steps: [{ pre: 0.55, zones: { n: 2, r: 1.35 }, slop: 1, red: 1, dmg: 11, rec: 1.0 }] },
      { range: 3.2, w: 1.4, steps: [{ pre: 0.36, shape: arc(2.6, 2.2), dmg: 10, lunge: 0.8, rec: 0.8 }] },
    ],
  },
  // nobody has ever been hurt by it. Everybody else keeps time to it
  drum: {
    name: 'Drummer', hp: 60, post: 40, speed: 2.4, r: 0.6, keep: 7.4, drum: 1, cd: [2.4, 3.6],
    strings: [{ range: 9, steps: [{ pre: 0.55, ring: { v: 5.2, max: 7 }, dmg: 9, rec: 1.1 }] }],
  },
  // three seams, one after another, and you are in the middle of the cloth
  stitch: {
    name: 'Stitcher', hp: 54, post: 34, speed: 3.0, r: 0.5, keep: 6.2, cd: [1.2, 2.1],
    strings: [
      { range: 11, steps: [{ pre: 0.5, shape: line(11, 0.85), seam: 3, dmg: 11, rec: 1.2 }] },
      { range: 3, w: 1.3, steps: [{ pre: 0.32, shape: line(3.8, 0.9), dmg: 10, lunge: 0.8, rec: 0.7 }] },
    ],
  },
  // up out of reach, until it isn't
  kite: {
    name: 'Kite', hp: 44, post: 26, speed: 3.6, r: 0.55, keep: 5.2, kite: 1, cd: [1.1, 2.0],
    strings: [{ range: 10, steps: [{ pre: 0.55, shape: line(8.4, 1.15), charge: 1, swoop: 1, dmg: 13, rec: 1.9 }] }],
  },
  // it is only after the light you are carrying
  snuff: {
    name: 'Snuffer', hp: 56, post: 36, speed: 4.2, r: 0.5, keep: 3, snuff: 1, cd: [0.8, 1.6],
    strings: [
      { range: 5.4, steps: [{ pre: 0.36, shape: arc(2.7, 2.2), pinch: 1, dmg: 8, lunge: 2.4, rec: 0.8 }] },
      { range: 6, w: 0.5, steps: [{ pre: 0.4, shape: line(5.2, 0.9), charge: 1, pinch: 1, dmg: 9, rec: 0.9 }] },
    ],
  },
  // throw something at it and it is thrown back. It has no answer to a sword
  pane: {
    name: 'Pane', hp: 84, post: 48, speed: 2.5, r: 0.62, keep: 3.6, pane: 1, turn: 0.07, cd: [1.0, 1.8],
    strings: [
      { range: 4.6, steps: [{ pre: 0.42, shape: line(4.6, 1.3), dmg: 13, lunge: 1.4, rec: 0.9 }] },
      { range: 11, w: 0.6, steps: [{ pre: 0.55, proj: { n: 2, speed: 7.4, spread: 0.34 }, dmg: 10, rec: 1.0 }] },
    ],
  },
}; // prettier-ignore
Object.assign(ENEMIES, WFOLK);

// ================================================================ things that grow in you. Each of these is a different way to go about it, and
// none of them is only a number. wide: they turn up when unfold says so (wgrow)
export const WMUTS = [
  {
    id: 'borrow',
    style: 'parry',
    name: 'Borrowed Cut',
    desc: 'After a parry your next cut is theirs as well: the same shape, going the other way, twice as hard.',
  },
  {
    id: 'thin',
    style: 'parry',
    name: 'Thin Skin',
    desc: 'Blows hurt you a quarter more. But any cut of yours stops a small one, even in the middle of the glint.',
  },
  {
    id: 'plot',
    style: 'still',
    name: 'A Plot of Your Own',
    desc: 'Stand still for a second and the ground there is yours. Every cut you make on it lands twice.',
  },
  {
    id: 'swap',
    style: 'dash',
    name: 'Change Places',
    desc: 'Dash into somebody small and you change places. Any blow that was meant for you is theirs now.',
  },
  {
    id: 'wade',
    style: 'dash',
    name: 'At Home',
    desc: 'Whatever you cut down leaves a pool. In a pool your dash comes straight back, and everybody else wades.',
  },
  { id: 'change', style: 'art', name: 'Small Change', desc: 'An art costs half a charge, and is a little over half as strong.' },
  {
    id: 'volley',
    style: 'throw',
    name: 'Keep It Up',
    desc: 'Cut anything of yours that is in the air and it goes again, harder every time.',
  },
  {
    id: 'bag',
    style: 'blood',
    name: 'For Later',
    desc: 'Eating does not heal you. You keep it, up to three. One is eaten by itself when you are nearly done for.',
  },
  {
    id: 'stray',
    style: 'brood',
    name: 'Talk It Round',
    desc: 'Break a small one and leave it be. When it gets up, it is on your side.',
  },
  {
    id: 'skittle',
    style: 'heavy',
    name: 'Skittles',
    desc: 'Whoever you knock back goes further, and knocks over whoever they hit.',
  },
];
export const WDEEPS = [
  { id: 'waltz', style: 'dash', name: 'The Waltz', desc: 'A dash through a gold blow counts as a parry as well.' },
  {
    id: 'vow',
    style: 'art',
    name: 'Vow of Silence',
    desc: 'You use no arts. Press for one and every charge you hold goes into your next cut instead.',
  },
  {
    id: 'ending',
    style: 'heavy',
    name: 'Somebody Else’s Ending',
    desc: 'Your last cut is always the last cut of some other sword. A different one every time.',
  },
];
export const WFUSIONS = [
  { id: 'verbatim', of: ['borrow', 'answer'], style: 'parry', col: 0xffb0d8, name: 'Word for Word', desc: 'The cut you borrowed goes off three times, turning, wherever you are.' },
  { id: 'raw', of: ['thin', 'spite'], style: 'blood', col: 0xff6a5a, name: 'Raw', desc: 'Whenever you are hurt, everybody small in the room loses their place, whatever they were doing.' },
  { id: 'garden', of: ['plot', 'root'], style: 'still', col: 0x9be04a, name: 'Kitchen Garden', desc: 'You may keep three plots. A cut on any one of them comes up on all of them.' },
  { id: 'musical', of: ['swap', 'gaff'], style: 'dash', col: 0xb8a0ff, name: 'Musical Chairs', desc: 'When you change places with somebody, everybody else goes down.' },
  { id: 'spring', of: ['wade', 'wake'], style: 'dash', col: 0x3fc8dc, name: 'Spring Tide', desc: 'Dash through a pool and it gets up and comes with you.' },
  { id: 'coppers', of: ['change', 'sac'], style: 'art', col: 0xffc070, name: 'A Pocketful', desc: 'Every third small art is a whole one, and costs you nothing.' },
  { id: 'rally', of: ['volley', 'spit'], style: 'throw', col: 0x9fe8ff, name: 'Long Rally', desc: 'Whatever you keep up brings another one with it.' },
  { id: 'lunch', of: ['bag', 'beak'], style: 'blood', col: 0xffd9a0, name: 'Packed Lunch', desc: 'Every meal you are carrying makes you hit 12% harder, and there is room for five.' },
  { id: 'school', of: ['stray', 'brood'], style: 'brood', col: 0xff9ad0, name: 'Night School', desc: 'Whoever you talk round stays for the whole fight, and there may be three of them.' },
  { id: 'ninepins', of: ['skittle', 'brittle'], style: 'heavy', col: 0xffe6c2, name: 'Ninepins', desc: 'Anyone knocked over by somebody you knocked over is broken.' },
  { id: 'trip', of: ['waltz', 'slip'], style: 'dash', col: 0x8dffd0, name: 'Excuse Me', desc: 'Whoever you dance out of the way of falls over. Masters only stumble.' },
  { id: 'another', of: ['ending', 'under'], style: 'heavy', col: 0xffb347, name: 'And Another Thing', desc: 'The last cut comes back a moment later, from behind them.' },
  { id: 'loud', of: ['vow', 'barbs'], style: 'heavy', col: 0xc9a0ff, name: 'Out Loud', desc: 'The cut you put your charges into goes right across the room.' },
]; // prettier-ignore
WMUTS.forEach((m) => MUTATIONS.push({ ...m, wide: 1 }));
WDEEPS.forEach((m) => DEEP.push({ ...m, wide: 1 }));
