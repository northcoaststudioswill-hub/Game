// Under the bottom step. A place that goes down, and who has been living there.
// The sentence was always true: a swordmaster drowned in you, and it was nobody's fault.
//
// How it is found: something knocks under the step at the foot of the stair. Clues are said, never explained (CLUES), and after a
// first ending, once a few have been heard, the knock glints gold like any other blow. Answer three with a parry and the step opens.
// How it is played: you leave the sword on the sand (sim.bare). Parries and slips open people, and an opened one is let go, not eaten.
import { MASTERS } from './data.js';
const arc = (r, a) => ({ t: 'arc', r, a }),
  line = (len, w) => ({ t: 'line', len, w }),
  disc = (r) => ({ t: 'disc', r });

// every place a clue can be heard, once each. NEED of them and an ending, and the step answers
export const CLUES = [
  'pool',
  'mirror',
  'chair',
  'place',
  'elder',
  'hand',
  'sandals',
  'steps',
  'cups',
  'jars',
  'barnacles',
  'student',
  'bowl',
  'plate',
];
export const NEED = 3;
export const heardN = (T) => CLUES.filter((k) => (T.heard || {})[k]).length;
export const ready = (T, ends) => !!T.open || (Object.keys(ends || {}).length > 0 && heardN(T) >= NEED);

// Anyone who is not on the stair proper: people from under it, and the special rooms' own.
export const FOES = {
  // a hat, a pair of sandals, and nothing in between
  hat: {
    name: 'A hat',
    hp: 60,
    post: 34,
    speed: 3.2,
    r: 0.5,
    keep: 3,
    cd: [0.9, 1.6],
    strings: [
      { range: 4.6, steps: [{ pre: 0.4, shape: arc(2.9, 2.0), dmg: 10, lunge: 1.8, rec: 0.7 }] },
      { range: 7, steps: [{ pre: 0.45, shape: line(6.2, 1.0), dmg: 11, lunge: 1.4, rec: 0.8 }] },
      {
        range: 5,
        w: 0.7,
        steps: [
          { pre: 0.4, shape: arc(2.9, 2.0), dmg: 9, lunge: 1.4, rec: 0.1 },
          { pre: 0.4, shape: disc(2.5), red: 1, dmg: 13, rec: 0.9 },
        ],
      },
    ],
  },
  // one of the nine. Keeps its seat and shows you one thing
  guest: {
    name: 'One of the nine',
    hp: 999,
    post: 999,
    speed: 0,
    r: 0.5,
    keep: 1,
    sit: 1,
    cd: [99, 99],
    strings: [{ range: 99, steps: [{ pre: 0.42, shape: line(11, 1.1), dmg: 10, rec: 0.5 }] }],
  },
  nobody: {
    name: 'Nobody',
    epithet: 'Has not eaten',
    hp: 800,
    post: 300,
    speed: 3.0,
    r: 0.95,
    keep: 3.8,
    three: 1,
    cd: [0.35, 0.75],
    intro: ['It is wearing the hats of everyone who ever came down. They have been looked after.', 'It holds out the bowl.'],
    strings: [
      {
        // three arms, one at a time, like somebody laying a table
        range: 7,
        steps: [
          { pre: 0.42, shape: arc(4.0, 2.4), dmg: 12, lunge: 1.6, rec: 0.06 },
          { pre: 0.26, shape: arc(4.0, 2.4), flip: 1, dmg: 12, lunge: 1.4, rec: 0.06 },
          { pre: 0.36, shape: line(7.6, 1.1), dmg: 14.5, lunge: 1.4, rec: 0.8 },
        ],
      },
      // the hats go out, and come home
      {
        range: 14,
        w: 0.9,
        steps: [{ pre: 0.5, proj: { n: 3, spread: 0.8, speed: 8.6, back: 0.85, r: 0.5 }, dmg: 9, rec: 0.9 }],
      },
      {
        // the knock. You have heard it before
        range: 14,
        w: 1.3,
        steps: [
          { pre: 0.45, shape: disc(2.3), under: 1, dmg: 12, rec: 0.14 },
          { pre: 0.1, shape: disc(2.3), under: 1, dmg: 12, rec: 0.14 },
          { pre: 0.1, shape: disc(2.3), under: 1, dmg: 12, rec: 1.0 },
        ],
      },
      { range: 6, w: 0.8, steps: [{ pre: 0.55, shape: disc(3.4), red: 1, dmg: 16, rec: 0.8 }] },
      {
        // it holds out the bowl, and the room goes towards it
        p: 2,
        range: 14,
        w: 1.1,
        steps: [
          { pre: 1.1, suck: 2.6, shape: disc(4.0), red: 1, dmg: 18.5, rec: 0.1 },
          { pre: 0.3, ring: { v: 5.4, max: 10 }, dmg: 12.5, rec: 1.0 },
        ],
      },
      {
        // all the places at the table
        p: 2,
        range: 14,
        steps: [
          { pre: 0.55, shape: line(9.4, 0.8), fan: { n: 5, gap: 0.42 }, dmg: 12.5, rec: 0.3 },
          { pre: 0.3, shape: line(9.4, 0.8), fan: { n: 4, gap: 0.42 }, dmg: 12.5, rec: 0.9 },
        ],
      },
      {
        // three knocks, and the thing that comes when nobody answers
        p: 3,
        range: 14,
        w: 1.3,
        steps: [
          { pre: 0.4, shape: disc(2.3), under: 1, dmg: 12, rec: 0.12 },
          { pre: 0.08, shape: disc(2.3), under: 1, dmg: 12, rec: 0.12 },
          { pre: 0.08, shape: disc(2.3), under: 1, dmg: 12, rec: 0.12 },
          { pre: 0.45, shape: disc(3.1), under: 1, red: 1, dmg: 18.5, rec: 1.1 },
        ],
      },
      {
        p: 3,
        range: 9,
        steps: [
          { pre: 0.36, shape: arc(4.0, 2.4), dmg: 10, lunge: 1.8, rec: 0.04 },
          { pre: 0.14, shape: arc(4.0, 2.4), flip: 1, dmg: 10, lunge: 1.4, rec: 0.04 },
          { pre: 0.14, shape: arc(4.0, 2.4), dmg: 10, lunge: 1.4, rec: 0.04 },
          { pre: 0.42, shape: disc(3.4), red: 1, dmg: 16, rec: 1.0 },
        ],
      },
    ],
  },
  // ---- the special rooms
  second: {
    name: 'The Second',
    epithet: 'Has never been first',
    hp: 4000,
    post: 150,
    speed: 3.6,
    r: 0.55,
    keep: 3.6,
    heavy: 1,
    cd: [0.6, 1.2],
    strings: [
      { range: 7, steps: [{ pre: 0.4, shape: line(6.4, 0.95), dmg: 12, lunge: 1.8, rec: 0.7 }] },
      {
        range: 6,
        steps: [
          { pre: 0.36, shape: arc(3.1, 2.2), dmg: 12, lunge: 1.8, rec: 0.08 },
          { pre: 0.3, shape: arc(3.1, 2.2), flip: 1, dmg: 12, lunge: 1.4, rec: 0.8 },
        ],
      },
      {
        range: 6,
        w: 0.8,
        steps: [
          { pre: 0.36, shape: line(6.4, 0.95), dmg: 12, lunge: 1.4, rec: 0.1 },
          { pre: 0.45, shape: disc(2.7), red: 1, dmg: 12, rec: 0.9 },
        ],
      },
    ],
  },
  snatch: {
    name: 'A thief',
    hp: 130,
    post: 90,
    speed: 6.4,
    r: 0.5,
    keep: 9,
    flee: 1,
    cd: [99, 99],
    strings: [{ range: 0, steps: [] }],
  },
  // Pell has brought the post. The post was very good
  post: {
    name: 'The post',
    hp: 170,
    post: 90,
    speed: 1.5,
    r: 0.55,
    keep: 2.6,
    heavy: 1,
    cd: [1.3, 2.2],
    strings: [
      { range: 4, steps: [{ pre: 0.6, shape: disc(2.7), dmg: 12, rec: 1.0 }] },
      {
        range: 8,
        steps: [
          { pre: 0.5, shape: disc(2.1), leap: 1, dmg: 11, rec: 0.1 },
          { pre: 0.3, shape: disc(2.7), dmg: 11, rec: 1.1 },
        ],
      },
    ],
  },
};
// What is left of somebody you ate: one ink, one or two of their cuts, and the way they stood. Works for any master there will ever be.
const PLAIN = ['shape', 'pre', 'rec', 'dmg', 'red', 'flip', 'lunge', 'charge', 'fan'];
export function shade(k) {
  const M = MASTERS[k],
    ok = M.strings.filter(
      (s) => !s.opener && !s.enter && !s.greed && s.steps.every((q) => Object.keys(q).every((f) => PLAIN.includes(f)) && q.shape),
    );
  return {
    ...M,
    name: 'What you ate of ' + M.name.replace(/^The /, 'the '),
    hp: 150,
    post: 58,
    speed: Math.min(3.2, M.speed || 1.4),
    r: Math.min(0.9, M.r),
    heavy: 1,
    echo: 0,
    vain: 0,
    three: 0,
    cd: [1.1, 1.9],
    strings: (ok.length ? ok : FOES.hat.strings).slice(0, 3).map((s) => ({ ...s, p: 1, w: 1 })),
  };
}
// whoever you have eaten and not let go of, most often eaten first
export const plate = (led, T) =>
  Object.keys(MASTERS)
    .filter((k) => led.m && led.m[k] && led.m[k].ate > 0 && k !== 'first' && !(T.freed || {})[k])
    .sort((a, b) => led.m[b].ate - led.m[a].ate);

export const LEVELS = ['step', 'table', 'her', 'nobody'];
// the first room: up to four of the people you ate, two at a time, with hats for the rest
export function plateWaves(L) {
  const s = L.slice(0, 4).map((k) => '%' + k);
  while (s.length < 3) s.push('hat');
  return [s.slice(0, 1), s.slice(1, 3), s.slice(3)].filter((w) => w.length);
}
// walks into one of the four rooms. The third has nobody to fight in it. Returns false if there is nothing for the sim to do
export function enterBelow(sim, run) {
  sim.bare = true;
  sim.T = {};
  sim.helpers = [];
  const L = LEVELS[run.level];
  if (L === 'step') sim.startWaves(plateWaves(run.plateful || []), 1);
  else if (L === 'table') sim.startWaves([Array(9).fill('guest')], 1, null, { k: 'nine', n: 0 });
  else if (L === 'nobody') sim.startMaster('nobody', 3);
  else return (sim.clearField(), false);
  return true;
}
// what you bring with you is whoever is alive on the shore. home: list of masters living there
export function dress(p, home) {
  Object.assign(p, { max: 120, hp: 120, meter: 0, whet: 0, ate: 0, mut: {}, lesson: {}, techs: ['cut'], tech: 'cut' });
  for (const k of home) if (k !== 'first') p.lesson[k] = 1;
  if (p.lesson.abbot) p.max = p.hp = 150;
  return p;
}
export const TELL = {
  reed: 'You tell it about a leg.',
  toad: 'You tell it about somebody who has nearly decided.',
  abbot: 'You tell it about a draught.',
  cook: 'You tell it about the good salt.',
  thread: 'You tell it about leaning.',
  puppet: 'You tell it about a foot, and then the other foot.',
  lamp: 'You tell it about a very ordinary lantern.',
  moth: 'You tell it about clapping.',
  first: 'You tell it about a chair.',
  horse: 'You tell it about somebody who was late.',
  pen: 'You tell it about getting a letter.',
  house: 'You tell it about clean towels.',
};
// one thing to say each time it lets you close
export function telling(led, n) {
  const L = Object.keys(MASTERS).filter((k) => led.m && led.m[k] && led.m[k].ate + led.m[k].spared);
  if (!L.length) return ['You tell it about the stair.', ''];
  const k = L[n % L.length];
  return [
    TELL[k] || 'You tell it about somebody it would have liked.',
    n ? '' : 'It knows what they taste of. That is all it knows.',
  ];
}
export const TEXT = {
  open: [
    'The step lifts. It is not heavy. It was never fixed.',
    'You put the sword down on the sand, side by side with nothing, so as to have your arms free.',
    'It is dark, and then it is only the other side.',
  ],
  again: ['The step is still open. Somebody has put a stone under it, so that it stays that way.'],
  step: ['Under the bottom step', 'Nobody lives here'],
  how: ['No sword down here', 'Answer them until they open. Then let go'],
  freed: (names) => [
    `${names} ${names.includes(' and ') ? 'go' : 'goes'} up past you, all in one ink, and does not look round.`,
    'You had thought you would feel emptier.',
  ],
  hats: [
    'They go up past you, one after the other. A hat, and a hat, and a hat.',
    'You hold the step open until the last one is through.',
  ],
  table: [
    'There is a table. There are nine of them at it, and they have been there a long time.',
    'The one at the top of the stair ate them, and never asked them anything.',
    'They would each like to show you one cut.',
  ],
  tableB: ['Nine places', 'They would each like to show you one thing'],
  after: [
    'They sit down again. They look better for it.',
    '“We thought nobody was coming,” says one of the hats. “It did. It sits with us. It does not know how to talk.”',
  ],
  her: {
    name: 'Somebody you know',
    text: [
      'One hat has kept apart from the others. It has a red scarf, and a cough.',
      'She is sitting exactly the way you sit. You had thought that was yours.',
    ],
    opts: [
      {
        t: 'Ask her name',
        d: 'Your parry window is wider.',
        fx: 'name',
        then: 'She tells you. It is short. You had been saying it nearly right.',
      },
      {
        t: 'Give her back the scarf',
        d: 'Heal fully. +20 maximum health.',
        fx: 'scarf',
        then: '“It is cold up there,” she says, and does it up for you. You have been tying it wrong this whole time.',
      },
      {
        t: 'Ask how it happened',
        d: 'You begin the next fight with your art ready.',
        fx: 'how',
        then: '“I slipped,” she says. “Something knocked, and I looked down. There was a step I had not counted.”',
      },
    ],
    end: [
      'You say it was nobody’s fault. It is what you have always been told.',
      '“I know,” she says. “It thinks so too. Go and tell it that it was all right.”',
    ],
  },
  phase: ['It knows how all of them tasted', 'It does not know what to do with its hands'],
  down: 'It has put the swords down side by side, very neat. It is still holding out the bowl.',
  eat: ['Eat', 'You are still hungry.', 'You open your mouth. There is nobody there.'],
  spare: ['Spare', 'Leave it be.', 'You get as far as the step. It does not knock. Everybody always leaves it be.'],
  third: ['Take the bowl', 'You know where there is soup.'],
};
export const SUPPER = {
  title: 'Nobody Eats Alone',
  text: (cook) => [
    'You take the bowl. It is much lighter than it looks. There has never been anything in it.',
    cook
      ? 'You carry it up the stair to the shore. Auntie Salt asks who it is for. “Nobody,” you say. She fills it to the top.'
      : 'You carry it up the stair to the shore. The pot is cold, so you light it yourself. It is not a good soup. There is a stone in it.',
    'It eats the way you did, that first night. All at once, and standing up.',
    'Then it stops, and looks into the bowl for a long time. It had not known there would be a bottom.',
    'In the morning there is an extra pair of sandals at the edge of the water, side by side, very neat. They are not wet.',
  ],
};
// Nobody, afterwards. It does not talk. These are read out in order, one a day, and then round again
export const SITS = [
  ['Nobody is sitting on the bottom step. It moves over.'],
  ['You ask if it is full.', 'It shows you the bowl. There is a little left. It is saving it, to find out what that is like.'],
  [
    'It has put all the sandals out in pairs, facing the stair.',
    'One pair faces the other way, in case somebody wants to come back.',
  ],
  ['Someone has been round the empty places with a cloth.', 'Nobody saw who it was.'],
  [
    'You sit together. It knocks on the step, once, very quietly.',
    'You knock back. It is delighted. It does not do it again, so as not to use it up.',
  ],
  [
    'It is wearing your friend’s hat.',
    'It takes it off, and holds it out to you, and puts it back on. You both agree that was the right thing to do.',
  ],
  ['You tell it about the stair. It listens to all of it.', 'Nobody has ever listened to you like that.'],
];
// at the places where somebody you ate used to be, once you have let go of them
export const LESSGONE = {
  reed: 'The footprint is still here. The other one was always already moving.',
  toad: 'The stone is warm, as if somebody had been thinking on it.',
  abbot: 'You can hear humming. It is getting in somewhere.',
  cook: 'The pot has been washed. It was not you.',
  thread: 'The thread has been wound up again, by two people, badly.',
  puppet: 'Something small has been practising here. The other foot is getting better.',
  lamp: 'It is lit. You did not light it.',
  moth: 'The curtain is open. There is a single chair in the front row.',
  first: 'The chair is empty. It looks better empty.',
};
export const lessGone = (k) => LESSGONE[k] || 'Somebody has been here, and wiped their feet.';
// lines that only become clues when you have heard a few of them
export const DARKPOOLS = [
  [
    'The sandals are here again, side by side. They are wet, and they are pointing down.',
    'You look for whoever left them. Nobody is there.',
  ],
  ['Something knocks on the underside of the water. Three times.', 'It waits, the way you wait when it is somebody else’s turn.'],
];
export const MIRROR = [['Your reflection lifts its guard a moment before you do.', 'You lift yours. It seems relieved.']];
export const ENDCLUE = {
  eater: ['chair', 'Under the chair something knocks, three times, and waits. You look. Nobody is there.'],
  between: ['mirror', 'The you in the water lifts its guard first, and holds it there, as if it were your turn.'],
  school: ['bowl', 'There is one bowl too many. It is for nobody, says Auntie, and will not discuss it.'],
};
// what the others say the morning after
export const SUPPERSAY = {
  reed: ['There was somebody by the water last night. I nodded. It nodded back with nine hats.', 'It stands very well.'],
  toad: ['Nobody came to see me.', 'We are going to do it again on Thursday.'],
  abbot: ['I have been told my whole life that nobody listens.', 'I hummed at it for an hour. It is quite true.'],
  cook: ['It washed the bowl. It brought it back.', 'It can have the good salt.'],
  thread: ['Nobody knows which of us is which.', '2:It got it right first time.'],
  puppet: ['Nobody plays with me!', '2:Look at him, dear. Look at his little face.'],
  lamp: ['I left a light on for nobody.', 'It was still there in the morning.'],
  moth: ['Nobody came to the matinée. It sat in the front row and it knew all the words.'],
  first: [
    'I came up out of there, and I never once looked back to see who was holding the step.',
    '*It looks at the bottom of the stair for some time.*',
    'Nobody asks you if you are full, down there. I had forgotten. That is where I got it from.',
  ],
};
