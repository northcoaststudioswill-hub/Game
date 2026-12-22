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
    down: "My knees have gone. How strange. Go on, then, tide-thing. Do it or don't.",
    eat: 'She tastes of cold mornings. You know now why she stood on one leg: the other was always already moving.',
    spare:
      'She sits in the shallows and laughs until she coughs. "Weight in the back foot," she says. "Do you have a back foot?"',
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
    spare: 'He turns the broken plate over in his hands. "Air," he says, astonished. "It gets in."',
    strings: [
      { range: 5, steps: [{ pre: 0.62, shape: arc(4.2, 2.9), dmg: 17, lunge: 1, rec: 0.8 }] },
      {
        range: 5,
        steps: [
          { pre: 0.55, shape: arc(4.2, 2.9), dmg: 14, lunge: 1, rec: 0.1 },
          { pre: 0.4, shape: arc(4.2, 2.9), dmg: 14, lunge: 1, rec: 0.1, flip: 1 },
          { pre: 0.6, shape: disc(3.7), red: 1, dmg: 22, rec: 1.1 },
        ],
      },
      { range: 11, w: 0.9, steps: [{ pre: 0.62, shape: line(9.5, 2.3), charge: 1, red: 1, dmg: 20, rec: 1.0 }] },
      {
        p: 2,
        range: 13,
        w: 1.3,
        steps: [
          { pre: 0.6, ring: { v: 6, max: 11 }, dmg: 13, rec: 0.1 },
          { pre: 0.5, ring: { v: 6, max: 11 }, dmg: 13, rec: 0.1 },
          { pre: 0.6, ring: { v: 6, max: 11 }, red: 1, dmg: 16, rec: 1.2 },
        ],
      },
      {
        p: 2,
        range: 13,
        steps: [
          { pre: 0.55, shape: disc(3.0), leap: 1, red: 1, dmg: 20, rec: 0.1 },
          { pre: 0.35, shape: disc(3.0), leap: 1, red: 1, dmg: 20, rec: 1.2 },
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
    spare: 'They lean on each other, back to back. "We never learned to stand," they say. "Only to lean."',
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
    ],
  },
  cook: {
    name: 'Auntie Salt',
    epithet: 'She would like to know how you intend to season her',
    hp: 790,
    post: 240,
    speed: 2.9,
    r: 1.1,
    keep: 2.8,
    heavy: 1,
    cd: [0.35, 0.8],
    intro: ['You ate her raw? Standing up?', 'Wash your hands. All of them.'],
    down: 'Thigh first. Then the shoulder. Do not you dare use the good salt.',
    eat: 'You follow the instructions. She is right about everything. You will never again be able to eat without thinking.',
    spare: 'She hands you a bowl. She does not say anything. She watches you until it is empty, and then she fills it.',
    strings: [
      {
        range: 4.6,
        steps: [
          { pre: 0.34, shape: arc(3.1, 1.7), dmg: 10, lunge: 1.4, rec: 0.02 },
          { pre: 0.08, shape: arc(3.1, 1.7), dmg: 10, lunge: 1.2, flip: 1, rec: 0.02 },
          { pre: 0.08, shape: arc(3.1, 1.7), dmg: 10, lunge: 1.2, rec: 0.02 },
          { pre: 0.34, shape: arc(3.5, 2.4), dmg: 15, lunge: 1.4, flip: 1, rec: 0.9 },
        ],
      },
      { range: 13, w: 0.8, steps: [{ pre: 0.5, zones: { n: 4, r: 1.7 }, red: 1, dmg: 16, rec: 0.7 }] },
      {
        range: 5,
        steps: [
          { pre: 0.55, shape: arc(4.1, 2.9), dmg: 15, lunge: 0.8, rec: 0.1 },
          { pre: 0.3, ring: { v: 5.6, max: 9 }, dmg: 12, rec: 0.9 },
        ],
      },
      {
        p: 2,
        range: 5,
        w: 1.3,
        steps: [
          { pre: 0.3, shape: arc(3.1, 1.7), dmg: 9, lunge: 1.4, rec: 0 },
          { pre: 0.05, shape: arc(3.1, 1.7), dmg: 9, lunge: 1.2, flip: 1, rec: 0 },
          { pre: 0.05, shape: arc(3.1, 1.7), dmg: 9, lunge: 1.2, rec: 0 },
          { pre: 0.05, shape: arc(3.1, 1.7), dmg: 9, lunge: 1.2, flip: 1, rec: 0 },
          { pre: 0.45, shape: disc(3.6), red: 1, dmg: 20, rec: 1.1 },
        ],
      },
      {
        p: 2,
        range: 11,
        steps: [
          { pre: 0.55, shape: line(8.6, 2.1), charge: 1, red: 1, dmg: 18, rec: 0.05 },
          { pre: 0.3, zones: { n: 5, r: 1.6 }, red: 1, dmg: 15, rec: 0.9 },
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
      { range: 8, steps: [{ pre: 0.12, shape: line(6.2, 1.0), dmg: 13, lunge: 2, rec: 0.6 }] },
      {
        range: 6,
        steps: [
          { pre: 0.95, shape: arc(3.4, 2.5), dmg: 15, lunge: 2.4, rec: 0.03 },
          { pre: 0.08, shape: arc(3.4, 2.5), dmg: 12, lunge: 1.4, flip: 1, rec: 0.7 },
        ],
      },
      {
        range: 6,
        w: 1.1,
        steps: [
          { pre: 0.3, shape: disc(2.9), dmg: 12, rec: 0.05 },
          { pre: 0.7, shape: disc(2.9), dmg: 14, rec: 0.7 },
        ],
      },
      {
        range: 13,
        w: 0.9,
        steps: [
          { pre: 0.4, zones: { n: 3, r: 2.2 }, red: 1, dmg: 17, rec: 0.3 },
          { pre: 0.12, shape: line(6.2, 1.0), dmg: 13, lunge: 2.4, rec: 0.7 },
        ],
      },
      {
        p: 2,
        range: 12,
        w: 1.3,
        steps: [
          { pre: 0.3, shape: line(8.4, 1.2), charge: 1, dmg: 13, rec: 0.03 },
          { pre: 0.6, shape: line(8.4, 1.2), charge: 1, dmg: 13, rec: 0.03 },
          { pre: 0.1, shape: line(8.4, 1.2), charge: 1, dmg: 13, rec: 0.8 },
        ],
      },
      {
        p: 2,
        range: 13,
        steps: [
          { pre: 0.35, zones: { n: 6, r: 1.8 }, red: 1, dmg: 16, rec: 0.1 },
          { pre: 0.3, shape: disc(2.6), leap: 1, red: 1, dmg: 18, rec: 0.9 },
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
};
export const LESSONS = {
  reed: { name: 'Back Foot', desc: 'Your parry window is much wider.' },
  abbot: { name: 'Let It In', desc: '+40 health, and you heal 15 after every fight.' },
  thread: { name: 'Lean', desc: 'Every third parry strikes back on its own.' },
  cook: { name: 'Seconds', desc: 'Everything you kill heals you a little.' },
  puppet: { name: 'Own Two Feet', desc: 'The first cut on an unhurt enemy hits 70% harder.' },
  lamp: { name: 'Ordinary Light', desc: 'You always hold one more technique charge, and start fights with one.' },
};

export const MUTATIONS = [
  { id: 'long', name: 'Long Arm', desc: 'Your blade reaches 22% further.' },
  { id: 'stomach', name: 'Second Stomach', desc: '+30 maximum health. Heals 30 now.' },
  { id: 'barbs', name: 'Barbed Suckers', desc: 'The third cut in a chain hits 60% harder.' },
  { id: 'slick', name: 'Slick Skin', desc: 'You can dash again much sooner.' },
  { id: 'wake', name: 'Ink Wake', desc: 'Dashing leaves ink that burns and slows.' },
  { id: 'beak', name: 'Greedy Beak', desc: 'Eating a broken enemy heals 10 more.' },
  { id: 'eye', name: 'Quick Eye', desc: 'Your parry window is 35% wider.' },
  { id: 'reverb', name: 'Reverb', desc: 'Every parry sends out a cutting ring.' },
  { id: 'brittle', name: 'Brittle Truth', desc: 'You break stances 30% faster.' },
  { id: 'hot', name: 'Hot Blood', desc: 'Below 40% health you hit 45% harder.' },
  { id: 'hearts', name: 'Three Hearts', desc: 'Once per floor, a killing blow leaves you on 25 health.' },
  { id: 'twodash', name: 'Spare Siphon', desc: 'You hold a second dash.' },
  { id: 'splinter', name: 'Splinter', desc: 'Shots you parry come back as three.' },
  { id: 'slip', name: 'Slippery Grudge', desc: 'After dodging through an attack, your next cut does double damage.' },
  { id: 'under', name: 'Undertow', desc: 'The third cut drags enemies into you.' },
  { id: 'streak', name: 'Cruel Geometry', desc: 'Each parry in a row adds 8% damage, up to five. Getting hurt resets it.' },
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
  swim: { name: 'Open water', desc: 'The intended fight.', dmg: 1, glint: 1, parry: 1, hp: 1 },
  abyss: { name: 'The trench', desc: 'Faster, harder, crueller.', dmg: 1.4, glint: 0.86, parry: 0.85, hp: 1.1 },
};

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

// Five swords. Each is a different rhythm. You start with one; beating a master finds the next.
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
    name: "Heron's Needle",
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
      { pre: 0.17, act: 0.11, rec: 0.28, r: 3.1, a: 2.8, dmg: 20, post: 1.05, step: 0.7, heavy: 1 },
      { pre: 0.24, act: 0.12, rec: 0.38, r: 3.4, a: 3.1, dmg: 31, post: 1.05, step: 0.9, heavy: 1, flip: 1 },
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
};
// Deep mutations break a rule each. Only the stronger enemies carry them.
export const DEEP = [
  {
    id: 'tongue',
    name: 'Red Tongue',
    desc: 'You can parry red attacks, if you are early enough to be brave and late enough to be right.',
  },
  { id: 'knives', name: 'Stomach of Knives', desc: 'Eating a broken enemy spits five hunting blades.' },
  { id: 'memory', name: 'Perfect Memory', desc: 'A parry gives back your dash, and your next cut is the last one in the chain.' },
  { id: 'law', name: 'Tide Law', desc: 'Every third art is free.' },
  { id: 'hunger', name: 'It Grows', desc: 'Each thing you have eaten this run adds 1.5% damage, up to 45%.' },
  { id: 'husk', name: 'Left Behind', desc: 'Dashing leaves a husk of you that bursts.' },
];
// What each master says if they know what you did to the one before.
export const HEARD = {
  abbot: {
    ate: ['I know that hymn you hum. No. That is not a hymn. That is how she breathed.', 'You are a very small part of the sea.'],
    spared: ['She sent word. She says you lean too far forward.', 'She is right. Come here and be corrected.'],
  },
  cook: {
    ate: ['You ate her raw? Standing up?', 'Wash your hands. All of them.'],
    spared: ['She told me you left her alone. Good. She is all gristle.', 'You must be starving. Draw.'],
  },
  puppet: {
    ate: ['Hello! I am a brave swordsman! I heard what you did!', 'He did not hear anything, dear. I did.'],
    spared: ['Hello! I am told you are kind!', 'We will see how kind, dear. Mind his elbows.'],
  },
  thread: {
    cook: {
      ate: ['We used to have supper on the ninth day.', 'It is the ninth day.'],
      spared: ['She sent us soup. She said to give you some.', 'Afterwards.'],
    },
    ate: ['The Abbot always answered letters.', 'He has not answered this one. We think we know why.'],
    spared: [
      'The Abbot has a draught now. He is delighted. He told us everything.',
      'He told us you hesitate before the third cut.',
    ],
  },
  lamp: {
    puppet: {
      ate: ['Something is feeling around in the dark up here for a small sword.', 'I have not told it. Should I tell it?'],
      spared: [
        'A small wooden man walked past. He was very proud of it.',
        'I dimmed the light so he would not see me crying. Come on, then.',
      ],
    },
    ate: ['One of them came to me, looking for the other half.', 'I did not know what to say. Show me what to say.'],
    spared: [
      'They walk side by side now. I saw them from up here.',
      'It did not look like leaning. Come. Let me see how you did it.',
    ],
  },
  first: {
    ate: ['Even the lantern. I can see it in you from here.', 'Then you know why I never stopped either.'],
    spared: ['You let the lantern go out on its own. How strange.', 'I never thought of that. I never once thought of that.'],
  },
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
export const SEATS = [['reed'], ['abbot', 'cook'], ['thread', 'puppet'], ['lamp'], ['first']];
export const SCHOOL = {
  reed: 'the one who stands',
  abbot: 'the one who cracked',
  cook: 'the one with the ladle',
  thread: 'the two who lean',
  puppet: 'the small one, walking by himself',
  lamp: 'the one with the lamp',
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
    text: ['"I will give you something from very deep," it says. "I only want a little of your roundness."'],
    opts: [
      {
        t: 'Trade',
        d: 'Lose 30 maximum health. Gain a deep mutation.',
        fx: 'trade',
        then: 'It pockets something. You feel narrower, and much, much older.',
      },
      { t: 'Keep your shape', d: 'Heal 25.', fx: 'heal25', then: '"Sensible," it says, disappointed.' },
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
    text: ['"One cup has a pearl. One has my eye. I honestly forget."'],
    opts: [
      { t: 'Lift the left cup', d: 'Even odds: +35 maximum health, or lose 35 health.', fx: 'bet', then: '' },
      { t: 'Lift the right cup', d: 'Even odds: +35 maximum health, or lose 35 health.', fx: 'bet', then: '' },
      {
        t: 'Decline',
        d: 'Gain one art charge.',
        fx: 'charge',
        then: '"Nobody ever plays," says the snapper, and gives you something for stopping.',
      },
    ],
  },
  {
    id: 'argument',
    k: 'shell',
    name: 'Two barnacles, mid-argument',
    text: [
      '"Tell him," says one, "that a good fighter hits first."',
      '"Tell HIM," says the other, "that a good fighter is still here at the end."',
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
      '"Are you full yet?" it asks, without turning round.',
    ],
    opts: [
      {
        t: '"Yes."',
        d: 'Heal fully. +10 maximum health.',
        fx: 'yes',
        then: '"No, you are not," it says. "But it is good to practise."',
      },
      {
        t: '"No."',
        d: 'Your blade cuts 12% harder. Lose 25 health.',
        fx: 'no',
        then: '"No," it agrees. You sit together until the tide turns.',
      },
    ],
  },
  {
    id: 'quitter',
    k: 'spear',
    name: 'A stilt without a spear',
    text: ['"I was going to be a master. Then one day I lost, and it was fine."', '"Would you like to know how to do that?"'],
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
        then: '"Oh, it is around," the stilt says. "Here, look, hold it further back."',
      },
    ],
  },
];
