// EAT THE SWORDMASTERS: every fight, technique, mutation and line of text.
// One rule holds for every attack in the game: the blade glints, then GLINT seconds later it lands,
// exactly where the ground mark is. Gold can be parried. Red has to be dodged.
export const GLINT = 0.34;

const arc = (r, a) => ({ t: 'arc', r, a });
const line = (len, w) => ({ t: 'line', len, w });
const disc = (r) => ({ t: 'disc', r });

export const ENEMIES = {
  skit: {
    name: 'Reedling',
    hp: 44,
    post: 32,
    speed: 3.9,
    r: 0.5,
    keep: 2.1,
    cd: [0.6, 1.3],
    strings: [
      { range: 3.4, steps: [{ pre: 0.3, shape: arc(2.3, 1.9), dmg: 10, lunge: 1.6, rec: 0.6 }] },
      {
        range: 3.6,
        w: 0.6,
        steps: [
          { pre: 0.3, shape: arc(2.3, 1.9), dmg: 9, lunge: 1.4, rec: 0.1 },
          { pre: 0.12, shape: arc(2.3, 1.9), dmg: 9, lunge: 1.2, rec: 0.7, flip: 1 },
        ],
      },
    ],
  },
  spear: {
    name: 'Stilt',
    hp: 54,
    post: 36,
    speed: 3.1,
    r: 0.5,
    keep: 4.2,
    cd: [0.7, 1.5],
    strings: [{ range: 6.5, steps: [{ pre: 0.42, shape: line(5.6, 0.95), dmg: 13, lunge: 1.4, rec: 0.75 }] }],
  },
  jelly: {
    name: 'Lampling',
    hp: 36,
    post: 24,
    speed: 2.2,
    r: 0.55,
    keep: 7,
    float: 1,
    cd: [1.5, 2.6],
    strings: [
      { range: 14, steps: [{ pre: 0.5, proj: { n: 1, speed: 7.2 }, dmg: 10, rec: 0.8 }] },
      { range: 14, w: 0.5, steps: [{ pre: 0.5, proj: { n: 3, speed: 6.4, spread: 0.55 }, dmg: 9, rec: 1.0 }] },
    ],
  },
  shell: {
    name: 'Barnacle',
    hp: 130,
    post: 78,
    speed: 2.1,
    r: 0.85,
    keep: 2.4,
    heavy: 1,
    cd: [0.8, 1.5],
    strings: [
      { range: 4, steps: [{ pre: 0.62, shape: arc(3.2, 2.5), dmg: 17, lunge: 1.2, rec: 0.8 }] },
      { range: 4, steps: [{ pre: 0.72, shape: disc(2.9), red: 1, dmg: 21, rec: 1.1 }] },
    ],
  },
  eel: {
    name: 'Ribbon',
    hp: 60,
    post: 38,
    speed: 4.6,
    r: 0.5,
    keep: 5,
    cd: [0.8, 1.5],
    strings: [
      { range: 8.5, steps: [{ pre: 0.5, shape: line(7.6, 1.2), charge: 1, red: 1, dmg: 15, rec: 0.9 }] },
      {
        range: 7,
        steps: [
          { pre: 0.32, shape: line(5.6, 1.1), charge: 1, dmg: 11, rec: 0.25 },
          { pre: 0.2, shape: line(5.6, 1.1), charge: 1, dmg: 11, rec: 0.9 },
        ],
      },
    ],
  },
  bell: {
    name: 'Toller',
    hp: 72,
    post: 44,
    speed: 1.9,
    r: 0.6,
    keep: 6,
    cd: [1.8, 2.8],
    strings: [{ range: 12, steps: [{ pre: 0.6, ring: { v: 5.6, max: 9 }, dmg: 12, rec: 1.2 }] }],
  },
  clam: {
    name: 'Snapper',
    hp: 48,
    post: 30,
    speed: 1.6,
    r: 0.6,
    keep: 3.4,
    cd: [0.8, 1.6],
    strings: [
      { range: 9, steps: [{ pre: 0.35, shape: disc(2.0), dig: 1, leap: 1, dmg: 12, rec: 1.0 }] },
      {
        range: 9,
        w: 0.6,
        steps: [
          { pre: 0.35, shape: disc(2.0), dig: 1, leap: 1, dmg: 10, rec: 0.1 },
          { pre: 0.2, shape: disc(2.0), dig: 1, leap: 1, dmg: 10, rec: 1.2 },
        ],
      },
    ],
  },
  urchin: {
    name: 'Burr',
    hp: 105,
    post: 58,
    speed: 3.0,
    r: 0.8,
    keep: 3.2,
    heavy: 1,
    cd: [0.9, 1.7],
    strings: [
      { range: 9, steps: [{ pre: 0.55, shape: line(7.4, 1.7), charge: 1, red: 1, dmg: 15, rec: 0.9 }] },
      { range: 3.4, w: 1.6, steps: [{ pre: 0.3, shape: disc(2.6), dmg: 12, rec: 0.8 }] },
    ],
  },
  nurse: {
    name: 'Midwife',
    hp: 46,
    post: 30,
    speed: 2.6,
    r: 0.55,
    keep: 7.5,
    float: 1,
    nurse: 1,
    cd: [2.2, 3.4],
    strings: [{ range: 14, steps: [{ pre: 0.6, proj: { n: 1, speed: 6 }, dmg: 8, rec: 1.0 }] }],
  },
  // swells and bursts. Cut it down near its friends and it bursts on them instead.
  huff: {
    name: 'Huff',
    hp: 26,
    post: 40,
    speed: 2.9,
    r: 0.55,
    keep: 1.6,
    pop: 2.7,
    cd: [0.5, 1.0],
    strings: [{ range: 3.2, steps: [{ pre: 0.95, shape: disc(2.7), red: 1, burst: 1, dmg: 16, rec: 0.6 }] }],
  },
  // fishes for you. If the hook lands you arrive in front of it.
  angler: {
    name: 'Angler',
    hp: 62,
    post: 40,
    speed: 2.4,
    r: 0.6,
    keep: 6.2,
    cd: [1.1, 2.0],
    strings: [
      {
        range: 8.5,
        steps: [
          { pre: 0.5, shape: line(8.2, 0.9), pull: 1, dmg: 7, rec: 1.1, recHit: 0.1 },
          { need: 1, pre: 0.3, shape: arc(2.8, 2.6), dmg: 12, rec: 0.9 },
        ],
      },
    ],
  },
  // what is left of the Twice-Born after you have eaten one of them
  half: {
    name: 'The Other One',
    hp: 150,
    post: 90,
    speed: 3.6,
    r: 0.6,
    keep: 4.4,
    heavy: 1,
    cd: [1.6, 2.6],
    strings: [
      { range: 8, steps: [{ pre: 0.45, shape: line(7.4, 1.0), dmg: 7, lunge: 1.4, rec: 0.9 }] },
      { range: 5, steps: [{ pre: 0.4, shape: arc(3.0, 2.2), dmg: 7, lunge: 1.8, rec: 0.9 }] },
    ],
  },
};

export const MASTERS = {
  reed: {
    name: 'Mother Reed',
    epithet: 'She has stood on one leg for a hundred years',
    hp: 640,
    post: 190,
    speed: 3.3,
    r: 0.7,
    keep: 4.6,
    cd: [0.3, 0.75],
    intro: ['You smell of my student.', 'You smell of my student from the inside.'],
    down: 'My knees have gone. How strange. Go on, then, tide-thing. Do it, or do not.',
    eat: 'She tastes of cold mornings. You know now why she stood on one leg: the other was always already moving.',
    spare:
      'She sits in the shallows and laughs until she coughs. “Weight in the back foot,” she says. “Do you have a back foot?”',
    strings: [
      { range: 7.5, steps: [{ pre: 0.42, shape: line(6.4, 1.0), dmg: 15, lunge: 1.8, rec: 0.6 }] },
      {
        range: 7,
        steps: [
          { pre: 0.36, shape: line(5.8, 1.0), dmg: 11, lunge: 1.2, rec: 0.05 },
          { pre: 0.14, shape: line(5.8, 1.0), dmg: 11, lunge: 1.2, rec: 0.05 },
          { pre: 0.3, shape: line(6.8, 1.1), dmg: 14, lunge: 1.8, rec: 0.8 },
        ],
      },
      { range: 4.4, steps: [{ pre: 0.4, shape: arc(3.7, 2.7), dmg: 14, lunge: 0.6, rec: 0.7 }] },
      { range: 3.4, w: 0.8, steps: [{ pre: 0.5, shape: disc(3.0), red: 1, dmg: 18, rec: 0.7 }] },
      {
        p: 2,
        range: 12,
        w: 1.4,
        steps: [
          { pre: 0.5, shape: disc(2.4), leap: 1, red: 1, dmg: 19, rec: 0.12 },
          { pre: 0.24, shape: arc(3.7, 2.7), dmg: 13, lunge: 1, rec: 0.8 },
        ],
      },
      {
        p: 2,
        range: 6,
        steps: [
          { pre: 0.3, shape: arc(3.7, 2.7), dmg: 12, lunge: 0.8, rec: 0.05 },
          { pre: 0.2, shape: arc(3.7, 2.7), dmg: 12, lunge: 0.8, rec: 0.05, flip: 1 },
          { pre: 0.45, shape: line(6.8, 1.1), dmg: 16, lunge: 1.8, rec: 0.9 },
        ],
      },
      {
        // the reed bed: five thrusts at once, with room to stand between them
        p: 2,
        range: 10,
        w: 1.2,
        steps: [
          { pre: 0.55, shape: line(9, 0.8), fan: { n: 5, gap: 0.42 }, dmg: 13, rec: 0.35 },
          { pre: 0.3, shape: line(9, 0.8), fan: { n: 4, gap: 0.42 }, dmg: 13, rec: 0.9 },
        ],
      },
    ],
  },
  toad: {
    name: 'Old Verdict',
    epithet: 'He is still considering his first case',
    hp: 600,
    post: 190,
    speed: 0,
    r: 1.35,
    keep: 3,
    heavy: 1,
    cd: [1.0, 1.7],
    intro: ['I have judged every duel on this sand. I have not finished.', 'Take your time. I am going to take mine.'],
    down: 'Point. Yours. You have no idea how long I have wanted to give that to somebody.',
    eat: 'He does not hurry, even now. Inside him is every duel ever fought here, in order, and he was fair about all of them.',
    spare:
      '“Next time,” he says, “try not moving.” You wait for the rest of it. Some hours later he opens one eye. “There,” he says. “You see?”',
    strings: [
      {
        range: 14,
        w: 1.3,
        steps: [
          { pre: 0.6, shape: line(9.4, 1.0), pull: 1, open: 1, dmg: 9, rec: 1.5, recHit: 0.1 },
          { need: 1, pre: 0.42, shape: disc(3.1), red: 1, dmg: 17, rec: 0.9 },
        ],
      },
      { range: 30, w: 1.1, steps: [{ pre: 0.75, shape: disc(3.0), leap: 4.6, red: 1, dmg: 21, rec: 1.1 }] },
      { range: 5.4, w: 1.2, steps: [{ pre: 0.55, shape: arc(4.5, 2.9), dmg: 17, rec: 0.95 }] },
      { greed: 1, range: 6, steps: [{ pre: 0.34, shape: disc(3.2), dmg: 17, rec: 0.8 }] },
      {
        p: 2,
        range: 30,
        w: 1.3,
        steps: [
          { pre: 0.6, shape: disc(2.8), leap: 4.6, red: 1, dmg: 19, rec: 0.1 },
          { pre: 0.34, shape: disc(2.8), leap: 4.6, red: 1, dmg: 19, rec: 0.1 },
          { pre: 0.4, shape: arc(4.5, 2.9), dmg: 17, rec: 1.2 },
        ],
      },
      {
        // the long wait: nothing at all, and then everything
        p: 2,
        range: 30,
        steps: [
          { pre: 1.5, shape: disc(3.4), leap: 5.8, red: 1, dmg: 23, rec: 0.05 },
          { pre: 0.2, ring: { v: 5.4, max: 9 }, dmg: 14, rec: 1.4 },
        ],
      },
      {
        p: 2,
        range: 14,
        steps: [
          { pre: 0.5, shape: line(9.4, 1.0), dmg: 13, rec: 0.12 },
          { pre: 0.3, shape: line(9.4, 1.0), pull: 1, open: 1, dmg: 10, rec: 1.5, recHit: 0.1 },
          { need: 1, pre: 0.42, shape: disc(3.1), red: 1, dmg: 17, rec: 0.9 },
        ],
      },
    ],
  },
  abbot: {
    name: 'The Abbot of Shells',
    epithet: 'He owes nobody an apology',
    hp: 790,
    post: 245,
    speed: 2.4,
    r: 1.15,
    keep: 3,
    heavy: 1,
    cd: [0.35, 0.8],
    intro: ['I have been hit by the sea every day of my life.', 'You are a very small part of it.'],
    down: 'Ah. A crack. I had wondered what I kept in there.',
    eat: 'It takes a long time. Inside the shell is another, and inside that a soft old man humming a hymn. You know the hymn now.',
    spare: 'He turns the broken plate over in his hands. “Air,” he says, astonished. “It gets in.”',
    strings: [
      { range: 5, steps: [{ pre: 0.62, shape: arc(4.2, 2.9), dmg: 16, lunge: 1, rec: 0.8 }] },
      {
        range: 5,
        steps: [
          { pre: 0.55, shape: arc(4.2, 2.9), dmg: 13, lunge: 1, rec: 0.1 },
          { pre: 0.4, shape: arc(4.2, 2.9), dmg: 13, lunge: 1, rec: 0.1, flip: 1 },
          { pre: 0.6, shape: disc(3.7), red: 1, dmg: 21, rec: 1.1 },
        ],
      },
      { range: 11, w: 0.9, steps: [{ pre: 0.62, shape: line(9.5, 2.3), charge: 1, red: 1, dmg: 19, rec: 1.0 }] },
      {
        p: 2,
        range: 13,
        w: 1.3,
        steps: [
          { pre: 0.6, ring: { v: 6, max: 11 }, dmg: 12, rec: 0.1 },
          { pre: 0.5, ring: { v: 6, max: 11 }, dmg: 12, rec: 0.1 },
          { pre: 0.6, ring: { v: 6, max: 11 }, red: 1, dmg: 15, rec: 1.2 },
        ],
      },
      {
        p: 2,
        range: 13,
        steps: [
          { pre: 0.55, shape: disc(3.0), leap: 1, red: 1, dmg: 19, rec: 0.1 },
          { pre: 0.35, shape: disc(3.0), leap: 1, red: 1, dmg: 19, rec: 1.2 },
        ],
      },
      {
        // the procession: he goes into the shell and rolls. The last pass is gold, and worth waiting for
        p: 2,
        range: 14,
        w: 1.2,
        steps: [
          { pre: 0.6, shape: line(11, 2.2), charge: 1, roll: 1, red: 1, dmg: 16, rec: 0.1 },
          { pre: 0.4, shape: line(11, 2.2), charge: 1, roll: 1, red: 1, dmg: 16, rec: 0.1 },
          { pre: 0.5, shape: line(11, 2.2), charge: 1, roll: 1, big: 3, dmg: 14, rec: 1.3 },
        ],
      },
    ],
  },
  thread: {
    name: 'The Twice-Born',
    epithet: 'Two bodies, one opinion',
    hp: 940,
    post: 250,
    speed: 3.9,
    r: 0.65,
    keep: 4,
    echo: 1,
    cd: [0.3, 0.7],
    intro: ['There were two of us in the egg.', 'There are two of us still. Look behind you.'],
    down: 'Which of us did you beat? No. Tell me. Which?',
    eat: 'You eat one and the other is simply gone, like a held breath. Now there is a second one of you, standing where you are not looking.',
    spare: 'They lean on each other, back to back. “We never learned to stand,” they say. “Only to lean.”',
    strings: [
      {
        range: 9,
        steps: [
          { pre: 0.36, shape: arc(3.1, 2.2), dmg: 13, lunge: 3, rec: 0.05 },
          { pre: 0.2, shape: arc(3.1, 2.2), echo: 1, dmg: 13, lunge: 3, rec: 0.7 },
        ],
      },
      {
        range: 9,
        steps: [
          { pre: 0.34, shape: line(8, 1.0), echo: 1, dmg: 13, lunge: 1, rec: 0.02 },
          { pre: 0.12, shape: line(8, 1.0), dmg: 13, lunge: 1, rec: 0.8 },
        ],
      },
      {
        range: 5,
        steps: [
          { pre: 0.32, shape: arc(3.1, 2.4), dmg: 11, lunge: 1.4, rec: 0.03 },
          { pre: 0.14, shape: arc(3.1, 2.4), dmg: 11, lunge: 1.2, flip: 1, rec: 0.03 },
          { pre: 0.14, shape: arc(3.1, 2.4), echo: 1, dmg: 11, lunge: 3, rec: 0.7 },
        ],
      },
      {
        p: 2,
        range: 11,
        w: 1.4,
        steps: [
          { pre: 0.5, shape: line(10, 1.4), charge: 1, echo: 1, red: 1, dmg: 17, rec: 0.02 },
          { pre: 0.3, shape: line(10, 1.4), charge: 1, red: 1, dmg: 17, rec: 0.9 },
        ],
      },
      {
        p: 2,
        range: 9,
        steps: [
          { pre: 0.3, shape: arc(3.1, 2.4), dmg: 11, lunge: 3, rec: 0.02 },
          { pre: 0.12, shape: arc(3.1, 2.4), echo: 1, dmg: 11, lunge: 3, rec: 0.02 },
          { pre: 0.12, shape: arc(3.1, 2.4), dmg: 11, lunge: 1.4, flip: 1, rec: 0.02 },
          { pre: 0.4, shape: disc(3.2), red: 1, dmg: 18, rec: 0.9 },
        ],
      },
      {
        // agreed: both of them, at the same moment, from both sides
        p: 2,
        range: 11,
        w: 1.2,
        steps: [
          { pre: 0.5, shape: line(9, 1.0), both: 1, dmg: 13, rec: 0.1 },
          { pre: 0.34, shape: line(9, 1.0), both: 1, dmg: 13, rec: 0.1 },
          { pre: 0.5, shape: line(9, 1.5), both: 1, red: 1, dmg: 16, rec: 1.0 },
        ],
      },
    ],
  },
  cook: {
    name: 'Auntie Salt',
    epithet: 'She would like to know how you intend to season her',
    hp: 800,
    post: 240,
    speed: 2.9,
    r: 1.1,
    keep: 2.8,
    heavy: 1,
    cd: [0.35, 0.8],
    intro: ['You ate her raw? Standing up?', 'Wash your hands. All of them.'],
    down: 'Thigh first. Then the shoulder. Don’t you dare use the good salt.',
    eat: 'You follow the instructions. She is right about everything. You will never again be able to eat without thinking.',
    spare: 'She hands you a bowl. She does not say anything. She watches you until it is empty, and then she fills it.',
    strings: [
      {
        range: 4.6,
        steps: [
          { pre: 0.36, shape: arc(3.1, 1.7), dmg: 8, lunge: 1.4, rec: 0.03 },
          { pre: 0.1, shape: arc(3.1, 1.7), dmg: 8, lunge: 1.2, flip: 1, rec: 0.03 },
          { pre: 0.36, shape: arc(3.5, 2.4), dmg: 13, lunge: 1.4, rec: 1.0 },
        ],
      },
      { range: 13, w: 0.8, steps: [{ pre: 0.5, zones: { n: 4, r: 1.7 }, red: 1, dmg: 15, rec: 0.7 }] },
      {
        range: 5,
        steps: [
          { pre: 0.55, shape: arc(4.1, 2.9), dmg: 13, lunge: 0.8, rec: 0.1 },
          { pre: 0.4, ring: { v: 5.4, max: 9 }, dmg: 10, rec: 1.0 },
        ],
      },
      // a plate goes out and comes back. You may send it back either time
      { range: 13, w: 0.9, steps: [{ pre: 0.5, proj: { n: 1, speed: 9.5, back: 0.75, r: 0.5 }, dmg: 10, rec: 0.8 }] },
      { opener: 1, range: 30, steps: [{ pre: 0.9, zones: { n: 7, r: 1.5 }, red: 1, dmg: 12, rec: 1.0 }] },
      {
        p: 2,
        range: 5,
        w: 1.3,
        steps: [
          { pre: 0.3, shape: arc(3.1, 1.7), dmg: 8, lunge: 1.4, rec: 0 },
          { pre: 0.08, shape: arc(3.1, 1.7), dmg: 8, lunge: 1.2, flip: 1, rec: 0 },
          { pre: 0.08, shape: arc(3.1, 1.7), dmg: 8, lunge: 1.2, rec: 0 },
          { pre: 0.5, shape: disc(3.5), red: 1, dmg: 16, rec: 1.2 },
        ],
      },
      {
        p: 2,
        range: 11,
        steps: [
          { pre: 0.55, shape: line(8.6, 2.1), charge: 1, red: 1, dmg: 17, rec: 0.05 },
          { pre: 0.3, zones: { n: 5, r: 1.6 }, red: 1, dmg: 13, rec: 0.9 },
        ],
      },
      {
        // the whole dinner service
        p: 2,
        range: 13,
        w: 1.2,
        steps: [
          { pre: 0.5, proj: { n: 3, spread: 0.9, speed: 9, back: 0.8, r: 0.5 }, dmg: 9, rec: 0.5 },
          { pre: 0.4, shape: arc(4.1, 2.9), dmg: 13, lunge: 2.4, rec: 1.0 },
        ],
      },
    ],
  },
  puppet: {
    name: 'Little Marrow',
    epithet: 'Somebody is very good at this, and it is not him',
    hp: 880,
    post: 235,
    speed: 4.4,
    r: 0.6,
    keep: 3.6,
    cd: [0.3, 0.7],
    intro: ['Hello! I am a brave swordsman!', '...', 'Up here, dear. No. Higher.'],
    down: 'The strings have gone slack. For the first time, he is the one holding the sword.',
    eat: 'There is nothing in him but sawdust and one long thread. You swallow the thread. Somewhere above you, something lets go in surprise.',
    spare: 'He takes a step. Nobody pulled him. He looks at his foot for a long time, and then takes another.',
    strings: [
      { range: 8, steps: [{ pre: 0.12, shape: line(6.2, 1.0), dmg: 14, lunge: 2, rec: 0.6 }] },
      {
        range: 6,
        steps: [
          { pre: 0.95, shape: arc(3.4, 2.5), dmg: 16, lunge: 2.4, rec: 0.03 },
          { pre: 0.08, shape: arc(3.4, 2.5), dmg: 13, lunge: 1.4, flip: 1, rec: 0.7 },
        ],
      },
      {
        range: 6,
        w: 1.1,
        steps: [
          { pre: 0.3, shape: disc(2.9), dmg: 13, rec: 0.05 },
          { pre: 0.7, shape: disc(2.9), dmg: 15, rec: 0.7 },
        ],
      },
      {
        range: 13,
        w: 0.9,
        steps: [
          { pre: 0.4, zones: { n: 3, r: 2.2 }, red: 1, dmg: 19, rec: 0.3 },
          { pre: 0.12, shape: line(6.2, 1.0), dmg: 14, lunge: 2.4, rec: 0.7 },
        ],
      },
      {
        p: 2,
        range: 12,
        w: 1.3,
        steps: [
          { pre: 0.3, shape: line(8.4, 1.2), charge: 1, dmg: 14, rec: 0.03 },
          { pre: 0.6, shape: line(8.4, 1.2), charge: 1, dmg: 14, rec: 0.03 },
          { pre: 0.1, shape: line(8.4, 1.2), charge: 1, dmg: 14, rec: 0.8 },
        ],
      },
      {
        p: 2,
        range: 13,
        steps: [
          { pre: 0.35, zones: { n: 6, r: 1.8 }, red: 1, dmg: 18, rec: 0.1 },
          { pre: 0.3, shape: disc(2.6), leap: 1, red: 1, dmg: 20, rec: 0.9 },
        ],
      },
      {
        // picked up by the strings and swung, there and back
        p: 2,
        range: 8,
        w: 1.2,
        steps: [
          { pre: 0.9, shape: arc(6.4, 2.3), lift: 1, dmg: 15, rec: 0.05 },
          { pre: 0.5, shape: arc(6.4, 2.3), lift: 1, flip: 1, dmg: 15, rec: 0.05 },
          { pre: 0.2, shape: arc(6.4, 2.3), lift: 1, dmg: 15, rec: 1.0 },
        ],
      },
    ],
  },
  lamp: {
    name: 'The Lantern Duelist',
    epithet: 'Nobody has ever seen them land',
    hp: 860,
    post: 225,
    speed: 3.6,
    r: 0.7,
    keep: 7,
    float: 1,
    cd: [0.3, 0.7],
    intro: ['Down there you were hungry in the dark.', 'I will show you what you look like.'],
    down: 'The oil is low. Do you want the light, or do you want me to keep it?',
    eat: 'You swallow the flame whole. It goes on burning. From now on you will always be a little bit visible.',
    spare: 'They set the lantern down between you. It is a very ordinary lantern.',
    strings: [
      { range: 15, steps: [{ pre: 0.42, proj: { n: 5, speed: 7.6, spread: 1.0 }, dmg: 11, rec: 0.7 }] },
      {
        range: 15,
        steps: [
          { pre: 0.36, proj: { n: 1, speed: 11 }, dmg: 11, rec: 0.02 },
          { pre: 0.1, proj: { n: 1, speed: 11 }, dmg: 11, rec: 0.02 },
          { pre: 0.1, proj: { n: 1, speed: 11 }, dmg: 11, rec: 0.7 },
        ],
      },
      { range: 5, w: 1.6, steps: [{ pre: 0.4, shape: disc(3.1), dmg: 14, rec: 0.6 }] },
      { range: 15, w: 0.9, steps: [{ pre: 0.4, zones: { n: 4, r: 1.7 }, red: 1, dmg: 16, rec: 0.7 }] },
      {
        p: 2,
        range: 15,
        w: 1.3,
        steps: [
          { pre: 0.4, tele: 1, shape: arc(3.4, 2.6), dmg: 15, lunge: 1, rec: 0.05 },
          { pre: 0.3, proj: { n: 3, speed: 9, spread: 0.6 }, dmg: 11, rec: 0.8 },
        ],
      },
      {
        p: 2,
        range: 15,
        steps: [
          { pre: 0.4, zones: { n: 6, r: 1.6 }, red: 1, dmg: 16, rec: 0.1 },
          { pre: 0.4, proj: { n: 7, speed: 7.4, spread: 1.7 }, dmg: 11, rec: 0.9 },
        ],
      },
      {
        // the carousel: rings of flame that turn a little each time
        p: 2,
        range: 15,
        w: 1.2,
        steps: [
          { pre: 0.5, proj: { n: 11, speed: 5.6, spread: 5.71 }, dmg: 10, rec: 0.1 },
          { pre: 0.3, proj: { n: 10, speed: 5.6, spread: 5.65 }, dmg: 10, rec: 0.1 },
          { pre: 0.3, proj: { n: 11, speed: 5.6, spread: 5.71 }, dmg: 10, rec: 1.0 },
        ],
      },
    ],
  },
  moth: {
    name: 'The Understudy',
    epithet: 'She has been ready to go on for years',
    hp: 860,
    post: 225,
    speed: 4.0,
    r: 0.7,
    keep: 5,
    float: 1,
    vain: 1,
    cd: [0.35, 0.8],
    intro: ['Are you watching? I will not begin until you are watching.', 'I know every part. Tonight I am playing all of them.'],
    down: 'Was that the end? Nobody told me which scene was the end.',
    eat: 'She is mostly dust and other people’s lines. You will find yourself bowing at odd moments. It is not the worst thing to have caught.',
    spare: 'She waits for the applause. There is only you. You put your tentacles together, badly, for quite a long time.',
    strings: [
      {
        range: 9,
        steps: [
          { feint: 1, pre: 0.5, show: line(8, 1.1), rec: 0.08 },
          { pre: 0.22, shape: line(8, 1.2), charge: 1, dmg: 15, rec: 0.75 },
        ],
      },
      {
        range: 6,
        steps: [
          { pre: 0.38, shape: arc(3.3, 2.4), dmg: 14, lunge: 2.6, rec: 0.03 },
          { feint: 1, pre: 0.4, show: arc(3.3, 2.4), flip: 1, rec: 0.03 },
          { pre: 0.2, shape: arc(3.3, 2.4), dmg: 15, lunge: 1.8, flip: 1, rec: 0.8 },
        ],
      },
      {
        range: 9,
        w: 1.1,
        steps: [
          { pre: 0.42, shape: disc(2.9), dust: { n: 4, r: 1.7 }, dmg: 15, rec: 0.4 },
          { pre: 0.6, light: 1, red: 1, dmg: 17, rec: 0.8 },
        ],
      },
      { enter: 1, range: 30, w: 0.8, steps: [{ pre: 0.95, up: 1, leap: 1, shape: disc(2.7), red: 1, dmg: 20, rec: 0.9 }] },
      {
        p: 2,
        range: 12,
        w: 1.3,
        steps: [
          { pre: 0.42, shape: line(8.6, 1.2), charge: 1, dust: { n: 2, r: 1.6 }, dmg: 14, rec: 0.04 },
          { feint: 1, pre: 0.45, show: line(8, 1.1), rec: 0.04 },
          { pre: 0.14, shape: line(8.6, 1.2), charge: 1, dust: { n: 2, r: 1.6 }, dmg: 14, rec: 0.3 },
          { pre: 0.5, light: 1, red: 1, dmg: 17, rec: 0.9 },
        ],
      },
      {
        // the finale. She has rehearsed it more than the rest
        p: 2,
        range: 30,
        w: 1.1,
        steps: [
          { pre: 0.9, up: 1, leap: 1, shape: disc(2.7), red: 1, dmg: 19, rec: 0.05 },
          { pre: 0.24, shape: arc(3.5, 2.6), dmg: 14, lunge: 1.8, rec: 0.03 },
          { feint: 1, pre: 0.4, show: arc(3.5, 2.6), flip: 1, rec: 0.03 },
          { pre: 0.16, shape: arc(3.5, 2.6), dmg: 15, lunge: 1.8, flip: 1, rec: 1.0 },
        ],
      },
    ],
  },
  first: {
    name: 'The One Who Ate First',
    epithet: 'Your tide-mate. Your elder. Your mirror.',
    hp: 1350,
    post: 310,
    speed: 4.2,
    r: 0.8,
    keep: 3.4,
    echoP: 3,
    cd: [0.25, 0.6],
    intro: ['Sit down. You must be full.', 'No? Then you know why I never stopped either.'],
    down: 'Oh, good. I was so tired of chewing.',
    strings: [
      {
        range: 5.5,
        steps: [
          { pre: 0.32, shape: arc(3.3, 2.3), dmg: 13, lunge: 1.8, rec: 0.03 },
          { pre: 0.14, shape: arc(3.3, 2.3), dmg: 13, lunge: 1.4, flip: 1, rec: 0.03 },
          { pre: 0.32, shape: line(6.6, 1.1), dmg: 16, lunge: 1.8, rec: 0.75 },
        ],
      },
      {
        range: 8,
        steps: [
          { pre: 0.36, shape: line(6.6, 1.1), dmg: 14, lunge: 1.8, rec: 0.05 },
          { pre: 0.34, shape: disc(3.1), red: 1, dmg: 19, rec: 0.8 },
        ],
      },
      { range: 14, w: 0.8, steps: [{ pre: 0.4, proj: { n: 5, speed: 8, spread: 1.0 }, dmg: 12, rec: 0.6 }] },
      {
        p: 2,
        range: 13,
        w: 1.1,
        steps: [
          { pre: 0.45, shape: disc(2.7), leap: 1, red: 1, dmg: 19, rec: 0.05 },
          { pre: 0.2, ring: { v: 6.5, max: 10 }, dmg: 14, rec: 0.8 },
        ],
      },
      {
        p: 2,
        range: 12,
        steps: [
          { pre: 0.5, shape: line(9.5, 1.9), charge: 1, red: 1, dmg: 19, rec: 0.05 },
          { pre: 0.24, shape: arc(3.6, 2.7), dmg: 14, lunge: 2.4, rec: 0.8 },
        ],
      },
      {
        p: 3,
        range: 10,
        w: 1.4,
        steps: [
          { pre: 0.26, shape: arc(3.3, 2.3), dmg: 12, lunge: 3, rec: 0.02 },
          { pre: 0.12, shape: arc(3.3, 2.3), echo: 1, dmg: 12, lunge: 3, rec: 0.02 },
          { pre: 0.12, shape: arc(3.3, 2.3), dmg: 12, lunge: 1.4, flip: 1, rec: 0.02 },
          { pre: 0.36, shape: line(8, 1.2), echo: 1, dmg: 15, lunge: 1, rec: 0.9 },
        ],
      },
      {
        p: 3,
        range: 14,
        steps: [
          { pre: 0.4, zones: { n: 6, r: 1.6 }, red: 1, dmg: 17, rec: 0.05 },
          { pre: 0.3, tele: 1, shape: arc(3.6, 2.6), dmg: 15, lunge: 1, rec: 0.9 },
        ],
      },
      {
        // breathing in: walk against it, then dash
        p: 2,
        range: 14,
        w: 0.9,
        steps: [{ pre: 1.1, suck: 2.8, shape: disc(4.1), red: 1, dmg: 20, rec: 1.2 }],
      },
    ],
  },
};

export const TECHS = {
  cut: { name: 'The Drowned Cut', from: 'the first one', desc: 'Throw a crescent of tide that passes through everything.' },
  reed: {
    name: 'Reed Through Water',
    from: 'Mother Reed',
    desc: 'Cross the arena in one thrust. Nothing can touch you while you travel.',
  },
  toad: {
    name: 'Verdict',
    from: 'Old Verdict',
    desc: 'Leave the ground and come down on somebody. Nothing can touch you in between.',
  },
  abbot: {
    name: 'Tide Bell',
    from: 'The Abbot of Shells',
    desc: 'Ring yourself. Everyone close is staggered and shots are wiped away.',
  },
  thread: { name: 'Second Self', from: 'The Twice-Born', desc: 'Another you fights beside you for seven seconds.' },
  cook: { name: 'Rolling Boil', from: 'Auntie Salt', desc: 'Steam pours off you for five seconds and scalds anyone near.' },
  puppet: {
    name: 'Pull',
    from: 'Little Marrow',
    desc: 'Hook everyone in reach and drag them together in front of you, helpless.',
  },
  lamp: { name: 'Five Lanterns', from: 'The Lantern Duelist', desc: 'Five flames circle you, then hunt.' },
  moth: {
    name: 'Stand-In',
    from: 'The Understudy',
    desc: 'A you made of dust goes on in your place for four seconds. Everyone believes it, and nobody guards against you. Then it bursts.',
  },
};
export const LESSONS = {
  reed: { name: 'Back Foot', desc: 'Your parry window is much wider.' },
  toad: { name: 'Say Nothing', desc: 'Stand still for a moment, or hold your guard, and your next cut lands twice as hard.' },
  abbot: { name: 'Let It In', desc: '+40 health, and you heal 15 after every fight.' },
  thread: { name: 'Lean', desc: 'Every third parry strikes back on its own.' },
  cook: { name: 'Seconds', desc: 'Everything you kill heals you a little.' },
  puppet: { name: 'Own Two Feet', desc: 'The first cut on an unhurt enemy hits 70% harder.' },
  lamp: { name: 'Ordinary Light', desc: 'You always hold one more technique charge, and start fights with one.' },
  moth: {
    name: 'A Small Audience',
    desc: 'Parry or dodge five times without being hurt and somebody throws you flowers. Heals 12.',
  },
};

// style: the way of fighting it belongs to (STYLES in forge.js). What grows out of what is there too.
export const MUTATIONS = [
  { id: 'eye', style: 'parry', name: 'Quick Eye', desc: 'Your parry window is 35% wider, and parries fill your arts faster.' },
  { id: 'reverb', style: 'parry', name: 'Reverb', desc: 'Every parry sends out a cutting ring.' },
  {
    id: 'streak',
    style: 'parry',
    name: 'Cruel Geometry',
    desc: 'Each parry in a row adds 8% damage, up to five. Getting hurt resets it.',
  },
  {
    id: 'answer',
    style: 'parry',
    name: 'An Answer',
    desc: 'After a parry, your next cut crosses the room to whoever you parried and hits twice as hard.',
  },
  {
    id: 'root',
    style: 'still',
    name: 'Taproot',
    desc: 'Stand still and you take root: cuts reach further and hit 30% harder, and nothing moves you.',
  },
  {
    id: 'crust',
    style: 'still',
    name: 'Barnacle Crust',
    desc: 'Blocking costs you almost nothing, and cuts whoever hit your guard.',
  },
  { id: 'long', style: 'still', name: 'Long Arm', desc: 'Your blade reaches 22% further.' },
  {
    id: 'slick',
    style: 'dash',
    name: 'Slick Skin',
    desc: 'You can dash again much sooner, and run faster for a second afterwards.',
  },
  { id: 'wake', style: 'dash', name: 'Ink Wake', desc: 'Dashing leaves ink that burns and slows.' },
  { id: 'twodash', style: 'dash', name: 'Spare Siphon', desc: 'You hold a second dash.' },
  {
    id: 'slip',
    style: 'dash',
    name: 'Slippery Grudge',
    desc: 'After dodging through an attack, your next cut does double damage.',
  },
  { id: 'gaff', style: 'dash', name: 'Hooks', desc: 'Dash through somebody and you cut them on the way.' },
  {
    id: 'sac',
    style: 'art',
    name: 'Second Ink Sac',
    desc: 'You hold one more art charge, they fill 40% faster, and you start every fight with one.',
  },
  {
    id: 'rote',
    style: 'art',
    name: 'By Rote',
    desc: 'After an art, your next cut is the last one in the chain, and gives back a third of the charge.',
  },
  { id: 'spit', style: 'throw', name: 'Spitting', desc: 'The last cut in a chain also spits a shell that hunts.' },
  { id: 'splinter', style: 'throw', name: 'Splinter', desc: 'Shots you parry come back as three.' },
  { id: 'hot', style: 'blood', name: 'Hot Blood', desc: 'Below 40% health you hit 45% harder.' },
  {
    id: 'hearts',
    style: 'blood',
    name: 'Three Hearts',
    desc: 'Once per floor, a killing blow leaves you on 25 health.',
  },
  {
    id: 'spite',
    style: 'blood',
    name: 'Spite',
    desc: 'When you are hurt you burst. Everyone close is hurt back, and you gain half a charge.',
  },
  {
    id: 'brood',
    style: 'brood',
    name: 'Brood Pouch',
    desc: 'A small thing fights beside you. Break a stance and another hatches for a while.',
  },
  {
    id: 'doting',
    style: 'brood',
    name: 'Doting',
    desc: 'Parry and the egg on your back hatches a small thing. All of them bite when you parry.',
  },
  { id: 'stomach', style: 'heavy', name: 'Second Stomach', desc: '+30 maximum health. Heals 30 now.' },
  { id: 'beak', style: 'heavy', name: 'Greedy Beak', desc: 'Eating a broken enemy heals 10 more.' },
  { id: 'barbs', style: 'heavy', name: 'Barbed Suckers', desc: 'The last cut in a chain hits 60% harder.' },
  { id: 'under', style: 'heavy', name: 'Undertow', desc: 'The last cut drags enemies into you.' },
  {
    id: 'brittle',
    style: 'heavy',
    name: 'Brittle Truth',
    desc: 'You break stances 30% faster, and they take longer to get up.',
  },
];

export const FLOORS = [
  {
    id: 'reeds',
    name: 'The Reed Flats',
    master: 'reed',
    waves: [
      [
        ['skit', 'skit'],
        ['skit', 'skit', 'spear'],
      ],
      [
        ['spear', 'skit'],
        ['skit', 'spear', 'skit'],
        ['spear', 'spear', 'skit'],
      ],
    ],
  },
  {
    id: 'abbey',
    name: 'The Shell Abbey',
    master: 'abbot',
    waves: [
      [
        ['skit', 'jelly', 'skit'],
        ['shell', 'jelly'],
      ],
      [
        ['shell', 'skit', 'skit'],
        ['spear', 'jelly', 'jelly'],
        ['shell', 'shell'],
      ],
    ],
  },
  {
    id: 'weir',
    name: 'The Thread Weir',
    master: 'thread',
    waves: [
      [
        ['eel', 'skit', 'skit'],
        ['eel', 'spear', 'jelly'],
        ['eel', 'eel'],
      ],
      [
        ['bell', 'eel', 'skit'],
        ['eel', 'eel', 'spear'],
        ['bell', 'shell', 'skit'],
      ],
    ],
  },
  {
    id: 'deep',
    name: 'The Lantern Deep',
    master: 'lamp',
    waves: [
      [
        ['jelly', 'jelly', 'eel', 'skit'],
        ['shell', 'bell', 'skit'],
        ['eel', 'eel', 'jelly'],
      ],
      [
        ['shell', 'eel', 'jelly'],
        ['bell', 'spear', 'eel', 'skit'],
        ['shell', 'shell', 'jelly', 'eel'],
      ],
    ],
  },
  { id: 'stair', name: 'The Top of the Stair', master: 'first', waves: [] },
];

export const DIFFS = {
  tide: {
    name: 'Low tide',
    desc: 'More time to react, softer hits. For the story.',
    dmg: 0.55,
    glint: 1.35,
    parry: 1.5,
    hp: 0.85,
  },
  swim: {
    name: 'Open water',
    desc: 'The intended fight. The better you do, the more of it they show you.',
    dmg: 1,
    glint: 1,
    parry: 1,
    hp: 1,
  },
  abyss: { name: 'The trench', desc: 'Faster, harder, crueller.', dmg: 1.6, glint: 0.86, parry: 0.85, hp: 1.2 },
};

// the four cards over the water, before anything
export const OPENING = [
  'You were a thing in the tide.',
  'A swordmaster drowned in you. It was nobody’s fault. You ate them.',
  'Now you know one cut, and that they had teachers.',
  'You have never been hungry like this before.',
];
export const ENDINGS = {
  eater: {
    title: 'The One Who Ate',
    text: [
      'You eat the last of them. It takes until morning.',
      'There is a chair at the top of the stair, still warm. You sit.',
      'Down in the shallows, something small has just found a body, and a sword, and an appetite.',
      'You have time. You are not even hungry. You practise saying it: sit down. You must be full.',
    ],
  },
  school: {
    title: 'The School of the Tide',
    text: [
      'You put the sword down first. It is the hardest cut you know.',
      'They come up the stair one at a time: {who}.',
      'None of them knows how to teach a thing with no feet. They argue about it until dark.',
      'You are still hungry. Somebody brings soup.',
    ],
  },
  between: {
    title: 'Half a Mouthful',
    text: [
      'You leave them breathing. You are not sure whose decision that was.',
      'There are other people in you now, and they do not all agree. One wants to stand on one leg. One is humming.',
      'You walk back down the stair to the water and stop with the tide around you, neither in nor out.',
      'It is a good place to stand. You will need the balance.',
    ],
  },
};

// Six swords. Each is a different rhythm. You start with one; beating a master finds the next, and the last is found by parrying.
// What each one teaches you is in MAST in forge.js.
// Step fields: pre/act/rec seconds, r reach, a arc in radians, step lunge, post stance damage, heavy, flip, thrust (narrow and long), shot (throws a flame).
export const BLADES = {
  drowned: {
    name: 'The Drowned Blade',
    from: null,
    desc: 'Two cuts and a haul. Good at everything.',
    combo: [
      { pre: 0.06, act: 0.09, rec: 0.2, r: 2.5, a: 2.4, dmg: 10, step: 0.55 },
      { pre: 0.06, act: 0.09, rec: 0.2, r: 2.5, a: 2.4, dmg: 10, step: 0.55, flip: 1 },
      { pre: 0.13, act: 0.1, rec: 0.3, r: 2.95, a: 2.9, dmg: 19, step: 0.95, heavy: 1 },
    ],
  },
  needle: {
    name: 'Heron’s Needle',
    from: 'reed',
    desc: 'Long, straight thrusts. Fight from where they cannot reach.',
    combo: [
      { pre: 0.07, act: 0.08, rec: 0.2, r: 3.7, a: 0.55, dmg: 10, step: 0.35, thrust: 1 },
      { pre: 0.05, act: 0.08, rec: 0.2, r: 3.7, a: 0.55, dmg: 10, step: 0.35, thrust: 1 },
      { pre: 0.16, act: 0.1, rec: 0.32, r: 4.6, a: 0.6, dmg: 24, step: 1.3, thrust: 1, heavy: 1 },
    ],
  },
  penance: {
    name: 'Penance',
    from: 'abbot',
    desc: 'Two slow blows. Breaks stances like nothing else.',
    combo: [
      { pre: 0.17, act: 0.11, rec: 0.28, r: 3.1, a: 2.8, dmg: 19, post: 0.95, step: 0.7, heavy: 1 },
      { pre: 0.24, act: 0.12, rec: 0.38, r: 3.4, a: 3.1, dmg: 30, post: 0.95, step: 0.9, heavy: 1, flip: 1 },
    ],
  },
  pair: {
    name: 'Left and Right',
    from: 'thread',
    desc: 'Four quick cuts. Short reach, and arts charge faster.',
    combo: [
      { pre: 0.04, act: 0.07, rec: 0.13, r: 2.15, a: 2.2, dmg: 7, step: 0.6, gain: 2 },
      { pre: 0.03, act: 0.07, rec: 0.13, r: 2.15, a: 2.2, dmg: 7, step: 0.6, flip: 1, gain: 2 },
      { pre: 0.03, act: 0.07, rec: 0.13, r: 2.15, a: 2.2, dmg: 7, step: 0.6, gain: 2 },
      { pre: 0.09, act: 0.09, rec: 0.24, r: 2.5, a: 5.4, dmg: 15, step: 0.7, heavy: 1, flip: 1, gain: 2 },
    ],
  },
  wick: {
    name: 'The Wick',
    from: 'lamp',
    desc: 'Every third cut throws a flame that hunts.',
    combo: [
      { pre: 0.06, act: 0.08, rec: 0.2, r: 2.35, a: 2.1, dmg: 9, step: 0.5 },
      { pre: 0.06, act: 0.08, rec: 0.2, r: 2.35, a: 2.1, dmg: 9, step: 0.5, flip: 1 },
      { pre: 0.12, act: 0.1, rec: 0.28, r: 2.6, a: 2.6, dmg: 11, step: 0.4, heavy: 1, shot: 17 },
    ],
  },
  stub: {
    name: 'The Unfinished Sword',
    from: null,
    how: 'Parry eight blows in a row without being hurt.',
    desc: 'Nobody finished it. Every parry adds a length, being hurt snaps one off. At full length the last cut spends it all.',
    combo: [
      { pre: 0.05, act: 0.08, rec: 0.19, r: 1.9, a: 2.2, dmg: 9, step: 0.6 },
      { pre: 0.05, act: 0.08, rec: 0.19, r: 1.9, a: 2.2, dmg: 9, step: 0.6, flip: 1 },
      { pre: 0.12, act: 0.1, rec: 0.28, r: 2.1, a: 2.8, dmg: 16, step: 0.9, heavy: 1 },
    ],
  },
};
// Deep mutations break a rule each. Only the stronger enemies carry them.
export const DEEP = [
  {
    id: 'tongue',
    style: 'parry',
    name: 'Red Tongue',
    desc: 'You can parry red attacks, if you are early enough to be brave and late enough to be right.',
  },
  {
    id: 'memory',
    style: 'parry',
    name: 'Perfect Memory',
    desc: 'A parry gives back your dash, and your next cut is the last one in the chain.',
  },
  {
    id: 'slack',
    style: 'still',
    name: 'Slack Water',
    desc: 'Stand still and the water near you stops. Shots hang in it, stances sag. Move, and the shots are yours.',
  },
  { id: 'husk', style: 'dash', name: 'Left Behind', desc: 'Dashing leaves a husk of you that bursts.' },
  { id: 'law', style: 'art', name: 'Tide Law', desc: 'Every third art is free.' },
  { id: 'knives', style: 'throw', name: 'Stomach of Knives', desc: 'Eating a broken enemy spits five hunting blades.' },
  {
    id: 'homesick',
    style: 'throw',
    name: 'Homesick',
    desc: 'Everything you throw comes round and hits once more.',
  },
  {
    id: 'famine',
    style: 'blood',
    name: 'Famine',
    desc: 'Your health never goes above half. You hit 25% harder and every cut that lands feeds you.',
  },
  {
    id: 'queen',
    style: 'brood',
    name: 'Something Bigger',
    desc: 'Two small things fight beside you, and eating hatches more. When there are three, they climb on each other.',
  },
  {
    id: 'hunger',
    style: 'heavy',
    name: 'It Grows',
    desc: 'Each thing you have eaten this run adds 1.5% damage, up to 45%.',
  },
];
// What each master says if they know what you did to the one before. Most of these are also a promise: see bond() in run.js.
export const HEARD = {
  // the first floor has nobody below it, so these two remember other hunts
  reed: {
    past: {
      ate: ['You have done this before. My knees remember, even if I do not.', 'Again, then. From the back foot.'],
      spared: ['You came back. You are still leaning forward.', 'Good. That gives us something to do.'],
      toad: ['The toad says he is still thinking about you.', 'I would not wait for it. Draw.'],
    },
  },
  toad: {
    past: {
      ate: ['I believe I was in the middle of a sentence.', 'It will come to me. Sit. Or do not sit.'],
      spared: ['Ah. You. I have nearly decided.', 'Do that again, from the beginning, and slower.'],
      reed: ['The heron asked me to rule on what you did to her.', 'I said I would need to see it again.'],
    },
  },
  abbot: {
    toad: {
      ate: [
        'He was deciding something about me. It had been nineteen years.',
        'Now I will never know. Novices. Come and stand with me.',
      ],
      spared: [
        'The judge sent his clerk to watch us. Do not wave at it.',
        'A clean parry counts for more today. His rule. Not mine.',
      ],
    },
    ate: [
      'I know that hymn you hum. No. That is not a hymn. That is how she breathed.',
      'I would rather not do this alone. Novices. Come and stand with me.',
    ],
    spared: [
      'She sent word. She says you lean too far forward.',
      'She told you which hand I start with, too. I can see it on your face.',
    ],
  },
  cook: {
    toad: {
      ate: ['A toad that age wants six hours on a low flame.', 'You did not even take his hat off. Stand there. This is hot.'],
      spared: ['He has had his supper here since before there was a stair.', 'He says you can wait. Nobody can wait. Sit.'],
    },
    ate: ['You ate her raw? Standing up?', 'Then you can have the pot the same way.'],
    spared: ['She told me you left her alone. Good. She is all gristle.', 'You must be starving. Sit.'],
  },
  puppet: {
    ate: [
      'Hello! I am a brave swordsman! I heard what you did!',
      'He did not hear anything, dear. I did. I have brought spare hands.',
    ],
    spared: ['Hello! I am told you are kind!', 'We will see how kind, dear. Mind his elbows.'],
    met: ['Hello again! I have a bruise! It is mine!', 'He will not stop showing it to people, dear. It has slowed him down.'],
  },
  thread: {
    cook: {
      ate: ['We used to have supper on the ninth day.', 'It is the ninth day.'],
      spared: ['She sent us soup. She said to give you some.', 'Also the first cut. She was very firm about it. Go on.'],
    },
    ate: ['The Abbot always answered letters.', 'He has not answered this one. We think we know why.'],
    spared: [
      'The Abbot has a draught now. He is delighted. He told us everything.',
      'He says you are owed a first cut. Go on. We will hold still.',
    ],
    met: ['You met one of us on the stair.', 'We are both limping. That is how it works.'],
  },
  lamp: {
    puppet: {
      ate: [
        'Something is feeling around in the dark up here for a small sword.',
        'When it hears us it will come down. It will not mind who it lands on.',
      ],
      spared: [
        'A small wooden man walked past. He says he will be back to help you.',
        'I dimmed the light so he would not see me crying. Come on, then.',
      ],
    },
    ate: [
      'One of them came to me, looking for the other half.',
      'I said it could stand here with me. I did not know what else to say.',
    ],
    spared: ['They walk side by side now. I saw them from up here.', 'It did not look like leaning. Wait. Before we start.'],
  },
  moth: {
    puppet: {
      ate: [
        'I had a supporting player. Small. Wooden. The back row adored him.',
        'His manager is in tonight. He leans over the stage. He will not mind who he lands on.',
      ],
      spared: [
        'He came to the stage door on his own two feet. We were both in tears.',
        'He says if it goes on too long he will walk on and help you. That is not in the script.',
      ],
    },
    ate: [
      'They were a double act, you know. Now they are an act.',
      'I have given the other one a part. It has no lines. It only looks at you.',
    ],
    spared: [
      'They sat in the front row, side by side, and did not look at me once.',
      'It was the best night of my life. Wait. Before we start.',
    ],
  },
  first: {
    moth: {
      ate: ['She had one good line left, and now it is in you.', 'I had her too, once. Watch. I still know the steps.'],
      spared: ['I can hear clapping. Down there. For her.', 'I never thought of that. I never once thought of that.'],
    },
    ate: ['Even the lantern. I can see it in you from here.', 'I had one too, once. Look.'],
    spared: ['You let the lantern go out on its own. How strange.', 'I never thought of that. I never once thought of that.'],
  },
};
// Offered before the fight, if you left the right person alive. fx codes are read by bond() in run.js.
export const TERMS = {
  cook: {
    text: ['She puts a bowl down in front of you, and one in front of herself.', '“Nobody fights hungry in my kitchen.”'],
    opts: [
      { t: 'Eat with her', d: 'Heal fully. So does she: 8% more health.', id: 'yes' },
      { t: 'Leave it', d: 'She takes it personally. Her stance is 25% weaker, and she starts with the pot.', id: 'no' },
    ],
  },
  lamp: {
    text: ['“I would like to see you without all of it,” they say. “Shall we put the lights out?”'],
    opts: [
      { t: 'Lights out', d: 'You use no arts. They drop no fire, and have 8% less health.', id: 'yes' },
      { t: 'Leave them on', d: 'You both fight as you are.', id: 'no' },
    ],
  },
  moth: {
    text: ['“Could we try it plain?” she says. “No dust. No tricks. I have never dared.”'],
    opts: [
      { t: 'Plain', d: 'You use no arts. She uses no dust, and has 8% less health.', id: 'yes' },
      { t: 'The full show', d: 'You both fight as you are.', id: 'no' },
    ],
  },
};
// When somebody cannot wait for their own floor and comes down to find you.
export const EARLY = {
  thread: {
    name: 'One of the Twice-Born',
    epithet: 'Has come without the other one',
    intro: ['The other one said to wait.', 'I have never done anything on my own before. Hold still.'],
    left: ['It looks behind itself for somebody to agree with, and goes.', 'Upstairs, two people begin to limp.'],
  },
  puppet: {
    name: 'Little Marrow',
    epithet: 'Is supposed to be upstairs',
    intro: [
      'Hello! I got out! Are you the kind one?',
      'He is not meant to be down here, dear. Send him back when you have finished.',
    ],
    left: [
      '“That was my first one!” he shouts, going up through the ceiling.',
      'He will be slower tomorrow. He is very proud of why.',
    ],
  },
};
// The rival. It lives in the scabbard your sword came out of. It cannot be eaten and it does not give up.
// n on a string: the meeting it first turns up. c: only if this is how you beat it last time.
export const HUNTER = {
  name: 'Pell',
  epithet: 'Has the scabbard. Would like the sword.',
  hp: 330,
  post: 125,
  speed: 4.3,
  r: 0.6,
  keep: 3.4,
  cd: [0.5, 1.1],
  strings: [
    {
      range: 5.5,
      steps: [
        { pre: 0.4, shape: arc(3.4, 2.4), dmg: 14, lunge: 1.8, rec: 0.06 },
        { pre: 0.28, shape: arc(3.4, 2.4), dmg: 14, lunge: 1.4, flip: 1, rec: 0.8 },
      ],
    },
    { range: 8, steps: [{ pre: 0.42, shape: line(6.6, 1.0), dmg: 15, lunge: 2, rec: 0.7 }] },
    {
      range: 11,
      w: 0.9,
      steps: [
        { pre: 0.42, shape: disc(2.3), leap: 1, dmg: 12, rec: 0.06 },
        { pre: 0.24, shape: disc(2.3), leap: 1, dmg: 12, rec: 0.9 },
      ],
    },
    {
      n: 3,
      range: 7,
      steps: [
        { pre: 0.36, shape: line(6.6, 1.0), dmg: 14, lunge: 1.6, rec: 0.05 },
        { pre: 0.2, shape: arc(3.4, 2.4), dmg: 14, lunge: 1.4, rec: 0.05 },
        { pre: 0.4, shape: disc(2.6), leap: 1, red: 1, dmg: 18, rec: 0.9 },
      ],
    },
    {
      c: 'parry',
      range: 6,
      w: 1.6,
      steps: [
        { pre: 0.36, shape: arc(3.4, 2.4), dmg: 14, lunge: 1.6, rec: 0.05 },
        { pre: 0.4, shape: disc(2.9), red: 1, dmg: 18, rec: 0.9 },
      ],
    },
    { c: 'cut', range: 9, w: 1.6, steps: [{ pre: 0.36, shape: line(8.4, 1.0), dmg: 15, lunge: 0.6, rec: 0.7 }] },
    { c: 'art', range: 14, w: 1.6, steps: [{ pre: 0.45, proj: { n: 3, speed: 8, spread: 0.5 }, dmg: 11, rec: 0.7 }] },
    {
      c: 'dash',
      range: 7,
      w: 1.6,
      steps: [
        { pre: 0.36, shape: line(6.6, 1.0), dmg: 14, lunge: 1.4, rec: 0.02 },
        { pre: 0.12, shape: arc(4.2, 3.4), dmg: 15, lunge: 1.8, rec: 0.9 },
      ],
    },
  ],
  learned: {
    parry: 'You knock everything away. So I have brought something red.',
    cut: 'You like to stand close. I have decided to be further off.',
    art: 'I have waxed the scabbard. Your tricks will only half stick.',
    dash: 'You always jump aside. I have been practising where you land.',
  },
  again: ['No, no. Take your time. I live here.', 'Ready? You do not look ready. Neither do I.'],
  meet: [
    {
      intro: [
        'Excuse me. That is my sword.',
        'It used to be in my scabbard. I live in the scabbard. It is complicated. Put it down.',
      ],
      left: [
        '“It is fine,” it says, from inside. “It is a very roomy scabbard. That is what is wrong with it.”',
        'It hops away down the stair and hits every step.',
      ],
    },
    {
      intro: ['I have been practising on a post.', 'The post was very good.'],
      left: [
        '“The one you ate used to talk to me,” it says. “Through the lacquer. Mostly about the weather.”',
        'It waits a moment, in case you have anything to add.',
      ],
    },
    {
      intro: ['Do they still talk about the weather? In you?', 'Never mind. Draw.'],
      left: [
        'You tell it what the weather is. It listens with its whole body.',
        '“Yes,” it says. “That is just how they would have put it.”',
      ],
    },
    {
      intro: ['I have worked something out, and I do not like it.', 'If the sword goes back in here, there is no room for me.'],
      left: [
        '“So I am not sure what I have been asking you for,” it says.',
        'You sit on the step together. Neither of you brings it up.',
      ],
    },
    {
      intro: ['I have swept. I have aired the place out.', 'If you win, you can put it in. Once. I only want to hear it.'],
      left: [
        'It climbs out. It is much smaller than you thought, and does not know where to put its arms.',
        'You slide the sword home. It clicks.',
        'Neither of you says anything. It is the best sound either of you has ever heard.',
        'Then it pulls the sword out again and hands it to you, handle first. “Too cramped,” it says, climbing in. “I like it empty.”',
      ],
      end: 'Pell has sharpened it. It did not mention this. Your blade cuts 12% harder on every hunt from now on.',
    },
  ],
  after: [
    {
      intro: ['I was passing.', 'I was not passing. Draw.'],
      left: ['“Better,” it says, meaning itself.', 'It leaves you half a rice cake. The other half has been eaten very neatly.'],
    },
    {
      intro: ['I told the post about you.', 'It was not surprised.'],
      left: [
        '“Listen,” it says, and holds the scabbard to where your ear would be. You can hear the sea. You both know it is not the sea.',
        'It leaves something warm on the step.',
      ],
    },
    {
      intro: ['It is raining up there. I thought you would want to know.', 'One of you would.'],
      left: ['“Tell them it cleared up,” it says.', 'You do. You feel somebody be glad about it.'],
    },
  ],
};
export const POOLS = [
  [
    'The pool is warm. Something the size of a coin swims up and looks at you.',
    'You look at it. You decide, together, that today is not the day.',
  ],
  [
    'Someone has left a pair of sandals at the edge, side by side, very neat.',
    'You move one of them a little. Then you move it back.',
  ],
  [
    'You practise saying your name. You do not have one, so you practise saying theirs.',
    'The water says it back without the hard parts.',
  ],
  ['Your reflection has more arms than you remember.', 'You count them twice and choose to be pleased.'],
];

// Which masters can hold each floor. Beating either one finds that floor's sword.
export const SEATS = [['reed', 'toad'], ['abbot', 'cook'], ['thread', 'puppet'], ['lamp', 'moth'], ['first']];
export const SCHOOL = {
  reed: 'the one who stands',
  toad: 'the one who is still thinking about it',
  abbot: 'the one who cracked',
  cook: 'the one with the ladle',
  thread: 'the two who lean',
  puppet: 'the small one, walking by himself',
  lamp: 'the one with the lamp',
  moth: 'the one who was ready to go on',
};
// People you meet instead of a fight. fx codes are resolved in run.js.
export const STRANGERS = [
  {
    id: 'student',
    k: 'skit',
    name: 'A reedling, practising',
    text: [
      'It is making the same cut over and over. The cut is wrong.',
      'It has not noticed you. Its feet are bleeding a little.',
    ],
    opts: [
      {
        t: 'Show it the right way',
        d: 'It takes all night. Lose 20 health.',
        fx: 'teach',
        then: 'By morning the cut is still wrong, but it is wrong in a way that might be on purpose.',
      },
      { t: 'Eat it', d: 'Gain 15 maximum health.', fx: 'eatstudent', then: 'It tastes of effort.' },
      { t: 'Leave it to its feet', d: 'Nothing happens.', fx: 'none', then: 'You hear the same cut behind you for a long time.' },
    ],
  },
  {
    id: 'collector',
    k: 'jelly',
    name: 'A collector of appetites',
    text: ['“I will give you something from very deep,” it says. “I only want a little of your roundness.”'],
    opts: [
      {
        t: 'Trade',
        d: 'Lose 30 maximum health. Gain a deep mutation.',
        fx: 'trade',
        then: 'It pockets something. You feel narrower, and much, much older.',
      },
      { t: 'Keep your shape', d: 'Heal 25.', fx: 'heal25', then: '“Sensible,” it says, disappointed.' },
    ],
  },
  {
    id: 'grave',
    k: null,
    name: 'A sword standing in a grave',
    text: ['Someone has polished it every day. Someone was here this morning.'],
    opts: [
      {
        t: 'Take the edge from it',
        d: 'Your blade cuts 24% harder. Everything hurts you 12% more.',
        fx: 'rob',
        then: 'It comes away easily. That is somehow worse.',
      },
      {
        t: 'Polish it',
        d: 'Heal fully.',
        fx: 'full',
        then: 'You find the cloth under a stone. You put it back folded the same way.',
      },
    ],
  },
  {
    id: 'gambler',
    k: 'clam',
    name: 'A snapper with two cups',
    text: ['“One cup has a pearl. One has my eye. I honestly forget.”'],
    opts: [
      { t: 'Lift the left cup', d: 'Even odds: +35 maximum health, or lose 35 health.', fx: 'bet', then: '' },
      { t: 'Lift the right cup', d: 'Even odds: +35 maximum health, or lose 35 health.', fx: 'bet', then: '' },
      {
        t: 'Decline',
        d: 'Gain one art charge.',
        fx: 'charge',
        then: '“Nobody ever plays,” says the snapper, and gives you something for stopping.',
      },
    ],
  },
  {
    id: 'argument',
    k: 'shell',
    name: 'Two barnacles, mid-argument',
    text: [
      '“Tell him,” says one, “that a good fighter hits first.”',
      '“Tell HIM,” says the other, “that a good fighter is still here at the end.”',
    ],
    opts: [
      { t: 'Hit first', d: 'Your blade cuts 12% harder.', fx: 'whet', then: 'The first one is unbearable about it.' },
      { t: 'Still here', d: '+20 maximum health.', fx: 'max20', then: 'The second one simply nods, which is also unbearable.' },
    ],
  },
  {
    id: 'elder',
    k: 'elder',
    name: 'Someone your own shape',
    text: [
      'It is much bigger than you, and it is sitting very still, facing the stair.',
      '“Are you full yet?” it asks, without turning round.',
    ],
    opts: [
      {
        t: '“Yes.”',
        d: 'Heal fully. +10 maximum health.',
        fx: 'yes',
        then: '“No, you are not,” it says. “But it is good to practise.”',
      },
      {
        t: '“No.”',
        d: 'Your blade cuts 12% harder. Lose 25 health.',
        fx: 'no',
        then: '“No,” it agrees. You sit together until the tide turns.',
      },
    ],
  },
  {
    id: 'quitter',
    k: 'spear',
    name: 'A stilt without a spear',
    text: ['“I was going to be a master. Then one day I lost, and it was fine.”', '“Would you like to know how to do that?”'],
    opts: [
      {
        t: 'Learn how to lose',
        d: 'Gain Three Hearts: once per floor, survive a killing blow.',
        fx: 'hearts',
        then: 'It is mostly breathing.',
      },
      {
        t: 'Ask what happened to the spear',
        d: 'Gain Long Arm: your blade reaches 22% further.',
        fx: 'long',
        then: '“Oh, it is around,” the stilt says. “Here, look, hold it further back.”',
      },
    ],
  },
];
