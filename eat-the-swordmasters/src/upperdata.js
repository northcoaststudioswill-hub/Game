// Who lives above the chair: five masters and ten small people. Importing this puts them in the tables everybody else is in (data.js),
// so the sim, saves and the ledger need to know nothing. Nobody up here ever was a swordmaster. They are the people who make things
// for swordmasters: cups, minutes, lettuces, stairs. And every one of them knew whoever it was that you ate first.
//
// New step fields, all explained in uppersim.js, and all beginning with u so that nobody else has them:
//   uBank   a charge that comes off the edge and goes on    uCross  two lines, crossed on you     uTrail  lands where you have just been
//   uAcross a line across you, and uSame: back along it     uHands  two hands of a clock, a step further round each time
//   uPot    a pot is left on the floor, and rides round     uDaub   leaves wet clay where it lands uPlant  something grows where it lands
//   uSpray  the whole room, except behind something         uBend   a line with corners in it      uForm   what shape he has made himself
import { MASTERS, ENEMIES, TECHS, LESSONS } from './data.js';
import { AWAY } from './roaddata.js';
const arc = (r, a) => ({ t: 'arc', r, a });
const line = (len, w) => ({ t: 'line', len, w });
const disc = (r) => ({ t: 'disc', r });

export const UPFOLK = {
  // it does not stop at the edge. It comes off it, like a ball off a cushion
  top: {
    name: 'Top',
    hp: 58,
    post: 38,
    speed: 4.4,
    r: 0.5,
    keep: 5.4,
    cd: [0.9, 1.7],
    strings: [{ range: 12, steps: [{ pre: 0.5, shape: line(8, 1.15), charge: 1, uBank: 6.5, dmg: 11, rec: 1.0 }] }],
  },
  // while it is ticking, everybody waits for it, and then everybody lands at once
  tock: {
    name: 'Tock',
    hp: 54,
    post: 32,
    speed: 2.1,
    r: 0.55,
    keep: 6.6,
    tock: 1,
    cd: [1.2, 2.0],
    strings: [{ range: 3.4, steps: [{ pre: 0.4, shape: disc(2.5), dmg: 9, rec: 1.0 }] }],
  },
  // what it throws is only clay. It is what you do next, standing on it
  daub: {
    name: 'Dauber',
    hp: 60,
    post: 38,
    speed: 2.7,
    r: 0.6,
    keep: 6.4,
    cd: [1.1, 1.9],
    strings: [
      { range: 13, steps: [{ pre: 0.5, shape: disc(1.7), under: 1, uDaub: 10, dmg: 8, rec: 0.95 }] },
      { range: 3, w: 1.3, steps: [{ pre: 0.34, shape: arc(2.5, 2.3), dmg: 10, lunge: 0.8, rec: 0.8 }] },
    ],
  },
  // cut it down and it is two. Eat it and it is lunch
  pod: {
    name: 'Pod',
    hp: 74,
    post: 34,
    speed: 2.7,
    r: 0.65,
    keep: 2.6,
    splits: 'pip',
    cd: [0.8, 1.5],
    strings: [
      { range: 4, steps: [{ pre: 0.42, shape: arc(2.9, 2.3), dmg: 12, lunge: 1.2, rec: 0.85 }] },
      { range: 7, w: 0.8, steps: [{ pre: 0.5, shape: disc(2.1), leap: 1, dmg: 12, rec: 1.0 }] },
    ],
  },
  pip: {
    name: 'Pip',
    hp: 15,
    post: 12,
    speed: 4.6,
    r: 0.34,
    keep: 1.5,
    cd: [0.6, 1.5],
    strings: [{ range: 2.8, steps: [{ pre: 0.3, shape: arc(1.8, 1.9), dmg: 7, lunge: 1.2, rec: 0.7 }] }],
  },
  // two blades, one either side of you. There is room in all four corners
  snip: {
    name: 'Snips',
    hp: 56,
    post: 36,
    speed: 4.0,
    r: 0.5,
    keep: 3.7,
    cd: [0.8, 1.5],
    strings: [{ range: 7, steps: [{ pre: 0.42, shape: line(6.4, 0.85), uCross: 0.78, dmg: 12, rec: 0.85 }] }],
  },
  // it only ever looks one way. It turns to face you, in its own time
  nod: {
    name: 'Nodder',
    hp: 104,
    post: 60,
    speed: 0,
    r: 0.7,
    keep: 1,
    heavy: 1,
    face: 1,
    turn: 0.024,
    cd: [0.9, 1.5],
    strings: [
      { range: 8, steps: [{ pre: 0.5, shape: arc(6.4, 1.15), uFace: 1, dmg: 14, rec: 0.9 }] },
      { range: 14, w: 0.7, steps: [{ pre: 0.5, uFace: 1, proj: { n: 4, speed: 7, spread: 0.9 }, dmg: 9, rec: 1.0 }] },
    ],
  },
  // it hangs over where you were, and then over where you were after that
  plumb: {
    name: 'Plumb',
    hp: 52,
    post: 32,
    speed: 3.0,
    r: 0.5,
    keep: 5.6,
    float: 1,
    cd: [1.2, 2.0],
    strings: [{ range: 14, steps: [{ pre: 0.45, shape: disc(1.2), uTrail: { n: 4, gap: 0.24, dt: 0.2 }, dmg: 10, rec: 1.2 }] }],
  },
  // nobody has finished drawing it. You cannot cut a drawing. It has to be there to hit you, though
  draft: {
    name: 'Rough Draft',
    hp: 58,
    post: 36,
    speed: 4.4,
    r: 0.5,
    keep: 2.6,
    drawn: 1,
    cd: [0.7, 1.3],
    strings: [
      { range: 4, steps: [{ pre: 0.36, shape: arc(2.8, 2.2), dmg: 11, lunge: 1.8, rec: 1.05 }] },
      { range: 7, steps: [{ pre: 0.4, shape: line(5.8, 1.0), dmg: 12, lunge: 1.6, rec: 1.1 }] },
    ],
  },
  // it does nothing much until you jump. Then it opens, onto wherever you were going
  hinge: {
    name: 'Hinge',
    hp: 88,
    post: 50,
    speed: 3.1,
    r: 0.65,
    keep: 3.6,
    heavy: 1,
    waits: 1,
    cd: [2.4, 3.4],
    strings: [
      { range: 4.4, steps: [{ pre: 0.55, shape: arc(3.6, 2.2), dmg: 13, lunge: 0.8, rec: 1.0 }] },
      { range: 99, ape: 'dash', steps: [{ pre: 0.06, shape: line(4.6, 1.9), uDoor: 1, dmg: 13, rec: 1.0 }] },
    ],
  },
};

const beat = (pre, rec) => ({ pre, rec }); // two of these and a glint come to the same length every time
export const UPPER = {
  // What you got out of the way of is coming round again.
  clay: {
    name: 'Uncle Slip',
    epithet: 'Has never made the same one twice. He has tried',
    hp: 1180,
    post: 245,
    speed: 3.0,
    r: 1.05,
    keep: 3.6,
    heavy: 1,
    cd: [0.4, 0.85],
    intro: ['Do not mind the floor. It goes round.', 'That is her scarf. I used to sell a cup to that scarf.'],
    down: 'There. That is a dent I did not put there. I think I will leave it in.',
    eat: 'He is cool all the way down. Now there is a thumb in there that is not yours, and you find that you cannot leave a thing alone until it is round.',
    spare:
      'He puts a cup in your hand. It is not very good. "Nor was the first one," he says. "Nor any of the others. Mind. It is still wet."',
    strings: [
      { range: 8, steps: [{ pre: 0.44, shape: line(7.4, 1.2), uForm: 'tall', dmg: 14, lunge: 1.4, rec: 0.7 }] },
      {
        range: 5.4,
        steps: [
          { pre: 0.5, shape: arc(4.5, 3.0), uForm: 'bowl', dmg: 13, lunge: 0.6, rec: 0.08 },
          { pre: 0.3, shape: arc(4.5, 3.0), uForm: 'bowl', flip: 1, dmg: 13, lunge: 0.6, rec: 0.85 },
        ],
      },
      { range: 30, w: 1.5, steps: [{ pre: 0.5, uPot: 2, uForm: 'jug', dmg: 12, rec: 0.8 }] },
      {
        range: 9,
        w: 0.9,
        steps: [
          { pre: 0.42, shape: line(7.4, 1.2), uForm: 'tall', dmg: 12, lunge: 1.4, rec: 0.1 },
          { pre: 0.44, shape: disc(3.2), red: 1, uForm: 'lid', dmg: 17, rec: 0.9 },
        ],
      },
      {
        // both handles come off
        p: 2,
        range: 9,
        w: 1.2,
        steps: [
          { pre: 0.5, shape: line(8.4, 1.0), fan: { n: 3, gap: 0.62 }, uForm: 'jug', dmg: 12, rec: 0.12 },
          { pre: 0.36, shape: arc(4.5, 3.0), uForm: 'bowl', dmg: 13, lunge: 1.2, rec: 0.85 },
        ],
      },
      {
        // the whole shelf
        p: 2,
        range: 30,
        w: 1.4,
        steps: [
          { pre: 0.5, uPot: 3, uForm: 'jug', dmg: 12, rec: 0.3 },
          { pre: 0.5, shape: disc(2.8), leap: 3.4, red: 1, uForm: 'lid', dmg: 17, rec: 1.1 },
        ],
      },
      {
        p: 2,
        range: 8,
        steps: [
          { pre: 0.34, shape: line(7.4, 1.2), uForm: 'tall', dmg: 11, lunge: 1.2, rec: 0.06 },
          { pre: 0.3, shape: arc(4.5, 3.0), uForm: 'bowl', dmg: 11, lunge: 1, rec: 0.06 },
          { pre: 0.3, shape: line(7.4, 1.2), uForm: 'tall', dmg: 13, lunge: 1.2, rec: 0.9 },
        ],
      },
    ],
  },
  // Count. It is always the same gap, except for the one where nothing happens.
  clock: {
    name: 'Half Past',
    epithet: 'Is not late. It is not time yet',
    hp: 1080,
    post: 240,
    speed: 3.4,
    r: 0.85,
    keep: 4.4,
    even: 1,
    cd: [0.45, 0.9],
    intro: ['Somebody went by here at half past, counting out loud. I have kept the place.', 'It is still half past. Please do not touch anything.'], // prettier-ignore
    down: 'Oh. That was twenty-five to.',
    eat: 'There is a very small door in you now, and behind it something goes back and forth. You will never again be able to say that you had not noticed the time.',
    spare:
      'You wait with her. It is not for anything. After some time she says: "That was a minute. So that is what one is like."',
    strings: [
      {
        range: 6.4,
        w: 1.2,
        steps: [
          { ...beat(0.3, 0.02), shape: arc(4.2, 2.2), dmg: 10, lunge: 1.4 },
          { ...beat(0.18, 0.02), shape: arc(4.2, 2.2), flip: 1, dmg: 10, lunge: 1.2 },
          { ...beat(0.18, 0.02), shape: arc(4.2, 2.2), dmg: 10, lunge: 1.2 },
          { ...beat(0.18, 0.95), shape: arc(4.2, 2.2), flip: 1, dmg: 12, lunge: 1.2 },
        ],
      },
      {
        // tick, tick, nothing, tick
        range: 8,
        w: 1.2,
        steps: [
          { ...beat(0.3, 0.02), shape: line(7, 1.1), dmg: 11, lunge: 1.2 },
          { ...beat(0.18, 0.02), shape: line(7, 1.1), dmg: 11, lunge: 1.0 },
          { ...beat(0.79, 0.95), shape: line(7, 1.3), dmg: 14, lunge: 1.4 },
        ],
      },
      {
        // there, and back, and there
        range: 30,
        w: 1.3,
        steps: [
          { ...beat(0.6, 0.02), shape: line(15, 1.7), uAcross: 1, red: 1, dmg: 15 },
          { ...beat(0.18, 0.02), shape: line(15, 1.7), uSame: 1, red: 1, dmg: 15 },
          { ...beat(0.18, 0.95), shape: line(15, 1.7), uSame: 1, red: 1, dmg: 15 },
        ],
      },
      { range: 4.4, steps: [{ pre: 0.5, shape: disc(3.0), red: 1, dmg: 16, rec: 0.9 }] },
      {
        // both hands. Walk round with them
        p: 2,
        range: 30,
        w: 1.5,
        steps: [0, 1, 2, 3, 4].map((i) => ({
          ...beat(i ? 0.18 : 0.55, i === 4 ? 1.1 : 0.02),
          shape: line(10, 1.15),
          uHands: i,
          dmg: 12,
        })),
      },
      {
        // it strikes
        p: 2,
        range: 30,
        w: 1.1,
        steps: [
          { ...beat(0.5, 0.02), ring: { v: 5.8, max: 10 }, dmg: 11 },
          { ...beat(0.18, 0.02), ring: { v: 5.8, max: 10 }, dmg: 11 },
          { ...beat(0.18, 0.02), ring: { v: 5.8, max: 10 }, dmg: 11 },
          { ...beat(0.4, 0.95), shape: line(15, 1.7), uAcross: 1, red: 1, dmg: 16 },
        ],
      },
      {
        // quavers
        p: 2,
        range: 6.4,
        w: 1.2,
        steps: [
          { ...beat(0.3, 0.02), shape: arc(4.2, 2.2), dmg: 11, lunge: 1.4 },
          { ...beat(0.18, 0.0), shape: arc(4.2, 2.2), flip: 1, dmg: 9, lunge: 1.0 },
          { ...beat(0.0, 0.0), shape: arc(4.2, 2.2), dmg: 9, lunge: 0.8 },
          { ...beat(0.2, 1.0), shape: line(7, 1.2), dmg: 14, lunge: 1.4 },
        ],
      },
    ],
  },
  // Get behind something.
  grower: {
    name: 'The Under-Gardener',
    epithet: 'There is no Over-Gardener. He has asked',
    hp: 1240,
    post: 255,
    speed: 2.3,
    r: 1.15,
    keep: 4.6,
    heavy: 1,
    turn: 0.07,
    glass: 1,
    cd: [0.45, 0.95],
    intro: ['Mind the lettuces.', 'She used to say good morning to them, going down. One at a time. It took her till lunch.'],
    down: 'You have let a draught in. No, leave it. One or two of them like it.',
    eat: 'It takes all night, and he does not hold it against you. In the morning there is something green behind your eye. It has two leaves. You turn your head so that it can see the sun.',
    spare:
      'He gives you a seed, and you plant it at once, with one of your feet. "Now for the hard part," he says, and the two of you look at the ground.',
    strings: [
      { range: 7.4, steps: [{ pre: 0.46, shape: line(7.6, 1.0), uCross: 0.72, dmg: 14, rec: 0.75 }] },
      { range: 5.4, steps: [{ pre: 0.5, shape: arc(4.7, 2.7), dmg: 14, lunge: 0.6, rec: 0.75 }] },
      {
        range: 30,
        w: 1.2,
        steps: [
          { pre: 0.5, shape: disc(1.8), under: 1, uPlant: 1, dmg: 12, rec: 0.14 },
          { pre: 0.36, shape: disc(1.8), under: 1, uPlant: 1, dmg: 12, rec: 0.8 },
        ],
      },
      // everywhere, except where it is not
      { range: 30, w: 1.5, uShade: 1, steps: [{ pre: 1.25, uSpray: 1, red: 1, dmg: 19, rec: 1.3 }] },
      {
        p: 2,
        range: 30,
        w: 1.7,
        uShade: 1,
        steps: [
          { pre: 1.1, uSpray: 1, red: 1, dmg: 17, rec: 0.3 },
          { pre: 0.3, shape: disc(1.8), under: 1, uPlant: 1, dmg: 12, rec: 0.12 },
          { pre: 1.05, uSpray: 1, red: 1, dmg: 17, rec: 1.3 },
        ],
      },
      {
        // the mowing
        p: 2,
        range: 12,
        w: 1.1,
        steps: [
          { pre: 0.6, shape: line(10, 2.2), charge: 1, uMow: 1, red: 1, dmg: 17, rec: 0.12 },
          { pre: 0.4, shape: arc(4.9, 3.0), dmg: 14, rec: 0.95 },
        ],
      },
      {
        p: 2,
        range: 8,
        steps: [
          { pre: 0.4, shape: line(7.6, 1.0), uCross: 0.72, dmg: 12, rec: 0.1 },
          { pre: 0.3, shape: line(7.6, 1.0), uCross: 0.72, dmg: 12, rec: 0.1 },
          { pre: 0.5, shape: disc(3.2), red: 1, dmg: 17, rec: 0.95 },
        ],
      },
    ],
  },
  // Cut, and then stand somewhere else. He cannot help it.
  onion: {
    name: 'Many Coats',
    epithet: 'Is not upset. It is always like this',
    hp: 1120,
    post: 220,
    speed: 2.8,
    r: 1.25,
    keep: 3.2,
    three: 1,
    weeps: 1,
    cd: [0.4, 0.85],
    intro: ['I am not crying. I want that to be clear before we start.', 'It is only that you have her scarf on, and it is done up the way she did it.'], // prettier-ignore
    down: 'That was the last coat. I always wondered. It is only a smaller one of me.',
    eat: 'You cry the whole time, and you do not know what about. It is the best meal you have ever had. You would not wish it on anybody.',
    spare:
      'You lend him an elbow to cry on, since you have no shoulders. He is there for most of the afternoon. "It was a lovely fight," he says. "It was a lovely fight."',
    strings: [
      {
        range: 5.6,
        steps: [
          { pre: 0.48, shape: arc(4.6, 2.6), dmg: 13, lunge: 0.8, rec: 0.08 },
          { pre: 0.32, shape: arc(4.6, 2.6), flip: 1, dmg: 13, lunge: 0.8, rec: 0.85 },
        ],
      },
      { only: 1, range: 11, steps: [{ pre: 0.6, shape: line(9.6, 2.2), charge: 1, roll: 1, red: 1, dmg: 17, rec: 1.0 }] },
      // it all comes out at once
      { range: 30, w: 0.9, steps: [{ pre: 0.55, ring: { v: 5.2, max: 9 }, dmg: 12, rec: 0.1 }, { pre: 0.2, zones: { n: 3, r: 1.5 }, red: 1, dmg: 13, rec: 0.9 }] }, // prettier-ignore
      { range: 8, steps: [{ pre: 0.42, shape: line(7.4, 1.05), dmg: 13, lunge: 1.4, rec: 0.75 }] },
      {
        // a coat, thrown off. It comes back. It is his
        p: 2,
        range: 13,
        w: 1.2,
        steps: [{ pre: 0.46, proj: { n: 3, spread: 0.95, speed: 8.6, back: 0.85, r: 0.5 }, dmg: 10, rec: 0.7 }],
      },
      {
        p: 2,
        range: 9,
        w: 1.2,
        steps: [
          { pre: 0.42, shape: disc(2.3), leap: 1, red: 1, dmg: 15, rec: 0.08 },
          { pre: 0.24, shape: arc(4.0, 2.6), dmg: 12, lunge: 1.2, rec: 0.75 },
        ],
      },
      {
        // there is not much of him left, and all of it is in a hurry
        p: 3,
        range: 8,
        w: 2.2,
        steps: [
          { pre: 0.24, shape: arc(3.2, 2.3), dmg: 10, lunge: 2.6, rec: 0.02 },
          { pre: 0.12, shape: arc(3.2, 2.3), flip: 1, dmg: 10, lunge: 1.4, rec: 0.02 },
          { pre: 0.12, shape: line(6.4, 1.0), dmg: 11, lunge: 1.8, rec: 0.02 },
          { pre: 0.34, shape: disc(2.6), leap: 1, red: 1, dmg: 15, rec: 0.95 },
        ],
      },
    ],
  },
  // It has a corner in it. Stand in the corner. And when it is over, there is one more.
  joiner: {
    name: 'The Joiner',
    epithet: 'Has very nearly finished',
    hp: 1720,
    post: 300,
    speed: 3.5,
    r: 0.8,
    keep: 4.2,
    three: 1,
    cd: [0.35, 0.75],
    intro: [
      'Mind that one. It is not nailed down.',
      'I had meant to be done before anybody got here. I am always just about to be done.',
    ],
    down: 'No. No, leave it. That was the last nail.',
    eat: 'He folds up very small. You had not expected all the corners.',
    spare: 'He sits down on the top step. It takes him a while, because of the joints. He has never sat on one of them before.',
    strings: [
      { range: 11, w: 1.4, steps: [{ pre: 0.5, shape: line(3.7, 1.15), uBend: { n: 3, a: 0.72 }, dmg: 13, rec: 0.75 }] },
      {
        range: 5,
        steps: [
          { pre: 0.42, shape: arc(3.9, 2.4), dmg: 13, lunge: 1.4, rec: 0.06 },
          { pre: 0.4, shape: disc(2.8), red: 1, dmg: 17, rec: 0.85 },
        ],
      },
      {
        // a saw goes both ways
        range: 30,
        w: 1.1,
        steps: [
          { pre: 0.6, shape: line(13, 1.4), uAcross: 1, dmg: 12, rec: 0.03 },
          { pre: 0.2, shape: line(13, 1.4), uSame: 1, dmg: 12, rec: 0.8 },
        ],
      },
      { range: 30, w: 1.1, steps: [{ pre: 0.5, shape: disc(1.3), uTrail: { n: 5, gap: 0.22, dt: 0.18 }, dmg: 11, rec: 0.85 }] },
      {
        // and one more
        p: 2,
        range: 11,
        w: 1.5,
        steps: [
          { pre: 0.42, shape: line(3.7, 1.15), uBend: { n: 3, a: 0.72 }, dmg: 12, rec: 0.08 },
          { pre: 0.36, shape: line(3.7, 1.15), uBend: { n: 3, a: -0.72 }, dmg: 12, rec: 0.1 },
          { pre: 0.95, shape: disc(2.9), leap: 1, red: 1, uMore: 1, dmg: 18, rec: 0.95 },
        ],
      },
      {
        p: 2,
        range: 5.4,
        w: 1.1,
        steps: [
          { pre: 0.36, shape: arc(3.9, 2.4), dmg: 11, lunge: 1.4, rec: 0.03 },
          { pre: 0.16, shape: arc(3.9, 2.4), flip: 1, dmg: 11, lunge: 1.2, rec: 0.03 },
          { pre: 0.92, shape: arc(4.6, 2.8), uMore: 1, dmg: 16, lunge: 1.8, rec: 0.95 },
        ],
      },
      {
        p: 2,
        range: 30,
        w: 1.1,
        steps: [
          { pre: 0.5, shape: disc(1.3), uTrail: { n: 6, gap: 0.2, dt: 0.16 }, dmg: 11, rec: 0.3 },
          { pre: 0.3, ring: { v: 6, max: 10 }, dmg: 12, rec: 0.9 },
        ],
      },
      {
        // the long rule, all of it
        p: 3,
        range: 13,
        w: 1.7,
        steps: [
          { pre: 0.45, shape: line(3.4, 1.1), uBend: { n: 4, a: 0.8 }, dmg: 12, rec: 0.05 },
          { pre: 0.32, shape: line(3.4, 1.1), uBend: { n: 4, a: -0.8 }, dmg: 12, rec: 0.05 },
          { pre: 0.32, shape: arc(3.9, 2.6), dmg: 12, lunge: 2.2, rec: 0.08 },
          { pre: 0.95, shape: disc(3.0), leap: 1, red: 1, uMore: 1, dmg: 18, rec: 1.1 },
        ],
      },
      {
        p: 3,
        range: 30,
        w: 1.3,
        steps: [
          { pre: 0.5, shape: line(13, 1.4), uAcross: 1, dmg: 12, rec: 0.03 },
          { pre: 0.2, shape: line(13, 1.4), uSame: 1, dmg: 12, rec: 0.03 },
          { pre: 0.34, shape: line(13, 1.4), uAcross: 1, dmg: 12, rec: 0.03 },
          { pre: 0.2, shape: line(13, 1.4), uSame: 1, dmg: 12, rec: 0.1 },
          { pre: 0.9, shape: disc(3.0), red: 1, leap: 1, uMore: 1, dmg: 18, rec: 1.1 },
        ],
      },
    ],
  },
};
export const isUpper = (k) => Object.hasOwn(UPPER, k);
export const UPSEATS = [['clay', 'clock'], ['grower', 'onion'], ['joiner']];

export const UPTECHS = {
  clay: { name: 'Round and Round', from: 'Uncle Slip', desc: 'Everyone near you is carried round you, faster and faster, and then you let go.' },
  clock: { name: 'Half a Moment', from: 'Half Past', desc: 'It stops being any time at all, for two seconds. Whatever you did in them happens afterwards, all at once.' },
  grower: { name: 'Forcing', from: 'The Under-Gardener', desc: 'Something comes up in front of you. Nothing in a straight line gets past it. Cut it down and it falls on somebody.' },
  onion: { name: 'Another Coat', from: 'Many Coats', desc: 'You put on three coats. Each takes one blow for you, and comes off hard.' },
  joiner: { name: 'One More', from: 'The Joiner', desc: 'Whatever art you used last happens again, and a third harder. If you have used none, you find a hammer.' },
}; // prettier-ignore
export const UPLESSONS = {
  clay: { name: 'It Comes Round', desc: 'Slip through a blow and a pot goes back the other way, at whoever threw it.' },
  clock: { name: 'In Time', desc: 'Every fourth cut that lands, lands again a moment later.' },
  grower: { name: 'Somewhere to Stand', desc: 'Every fight starts with two tall things growing near you. Hide behind them, or cut them down on somebody.' },
  onion: { name: 'Wear Something', desc: 'You start every fight in a coat. The first blow only gets the coat.' },
  joiner: { name: 'Good Enough', desc: 'Everybody’s stance breaks an eighth sooner. You had been hitting it more than you needed to.' },
}; // prettier-ignore
export const UPFORKS = {
  clay: [
    { id: 'fired', name: 'Fired', desc: 'They go round in the heat. It burns, and they come out easier to break.' },
    { id: 'glaze', name: 'The Big Wheel', desc: 'It reaches twice as far. Shots go round as well, and come out yours.' },
  ],
  clock: [
    { id: 'snooze', name: 'Snooze', desc: 'Four seconds of it, and you move faster.' },
    { id: 'strike', name: 'Striking', desc: 'When it starts again it strikes, once for every blow you saved up.' },
  ],
  grower: [
    { id: 'bed', name: 'A Whole Bed', desc: 'Three of them, in a row.' },
    { id: 'ripe', name: 'Ripe', desc: 'It does not wait for you. It picks somebody, and falls on them, much harder.' },
  ],
  onion: [
    { id: 'warm', name: 'Warm Ones', desc: 'Every coat that comes off heals 12.' },
    { id: 'five', name: 'All of Them', desc: 'Five coats. Each comes off half as hard.' },
  ],
  joiner: [
    { id: 'twice', name: 'And Another', desc: 'It happens twice more, instead of once.' },
    { id: 'level', name: 'Level', desc: 'Afterwards your next cut is the last one in the chain, and lands twice as hard.' },
  ],
}; // prettier-ignore
export const UPDUETS = [
  { id: 'fair', of: ['reed', 'clay'], name: 'All the Fun', desc: 'You cross the room, and everybody goes round behind you.' },
  { id: 'hedge', of: ['cut', 'grower'], name: 'Hedging', desc: 'The tide goes out, and something comes up all along it.' },
  { id: 'soup', of: ['cook', 'onion'], name: 'Onion Soup', desc: 'Every coat you own, and all of them steaming.' },
];
export const UPGIFTS = {
  cup: { name: 'A cup, slightly out of round', desc: '+15 health for the next hunt', from: 'clay', max: 15 },
  key: { name: 'A winding key', desc: 'One more art charge to start the next hunt', from: 'clock', meter: 1 },
  bean: { name: 'A bean', desc: 'You start the next hunt with Taproot', from: 'grower', mut: 'root' },
  hanky: { name: 'A very large handkerchief', desc: '+12 health for the next hunt', from: 'onion', max: 12 },
  pencil: { name: 'A flat pencil', desc: 'You start the next hunt with Long Arm', from: 'joiner', mut: 'long' },
};
for (const k in UPPER) AWAY.add(k);
for (const [to, from] of [
  [MASTERS, UPPER],
  [ENEMIES, UPFOLK],
  [TECHS, UPTECHS],
  [LESSONS, UPLESSONS],
])
  // prettier-ignore
  for (const k in from) to[k] = to[k] || from[k];
