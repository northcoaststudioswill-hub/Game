// Who lives along the coast: three masters, what comes at the end of the road, and eight small people who each ask something new of you.
// Importing this puts them into the same tables everybody else is in (data.js), so the sim, saves and larder need to know nothing.
//
// The first journey asked what you do with something you beat. Everyone out here is asking the other half of it: they are all waiting
// for somebody. The Cavalry is waiting to be called. The Correspondent is waiting to hear back. Mrs Vacancy is waiting for somebody to
// stay. And the thing coming along behind you is waiting for you to come home.
//
// New step fields, all explained in roadsim.js:
//   gallop  run at them during the wind-up and glint when close     hind   a kick, for whoever is behind       across  land on the far side
//   rally   a letter that goes back and forth                       sink   the ground it lands on is gone      hold    waits until you are near
//   march   a row of marks, one after another                       surf   lines across the way, one after another
//   shove   knocks you a long way and hardly hurts                  taut   the rope between two of them        moor    leaves an anchor in you
//   tide    the island gets smaller for a while                     go     the whole place changes shape
import { MASTERS, ENEMIES, TECHS, LESSONS } from './data.js';
import { FOES } from './below.js';
const arc = (r, a) => ({ t: 'arc', r, a });
const line = (len, w) => ({ t: 'line', len, w });
const disc = (r) => ({ t: 'disc', r });

export const FOLK = {
  // there are always several of them. One cut each
  hop: {
    name: 'Several',
    hp: 7,
    post: 8,
    speed: 4.7,
    r: 0.3,
    keep: 1.3,
    crowd: 1,
    cd: [0.7, 2.2],
    strings: [{ range: 2.4, steps: [{ pre: 0.3, shape: arc(1.6, 1.8), dmg: 6, lunge: 0.9, rec: 0.7 }] }],
  },
  // hits from the front run off it. Get round it, or answer its cut and blow it inside out
  brolly: {
    name: 'Brolly',
    hp: 66,
    post: 40,
    speed: 2.6,
    r: 0.6,
    keep: 2.4,
    front: 1,
    turn: 0.055,
    cd: [1.0, 1.9],
    strings: [
      { range: 4, steps: [{ pre: 0.46, shape: line(3.7, 1.0), dmg: 11, lunge: 1.3, rec: 1.05 }] },
      { range: 3.4, w: 0.7, steps: [{ pre: 0.5, shape: arc(2.7, 2.2), dmg: 10, lunge: 0.8, rec: 1.05 }] },
    ],
  },
  // two of them on one rope. The rope is the weapon, and the rope can be cut
  splice: {
    name: 'Splice',
    hp: 48,
    post: 34,
    speed: 4.0,
    r: 0.5,
    keep: 3.1,
    rope: 1,
    cd: [1.0, 1.7],
    strings: [
      { range: 9, tied: 1, w: 2, steps: [{ pre: 0.55, shape: line(4, 0.85), taut: 1, dmg: 12, rec: 0.9 }] },
      { range: 3, loose: 1, steps: [{ pre: 0.36, shape: arc(2.3, 2.0), dmg: 9, lunge: 1.2, rec: 0.8 }] },
    ],
  },
  // if it lands, you are tied up like a boat until you cut the chain
  moor: {
    name: 'Mooring',
    hp: 88,
    post: 52,
    speed: 1.9,
    r: 0.7,
    keep: 5.4,
    heavy: 1,
    cd: [1.6, 2.6],
    strings: [
      { range: 10, steps: [{ pre: 0.6, shape: disc(1.6), under: 1, moor: 1, dmg: 9, rec: 1.1 }] },
      { range: 3.2, w: 1.2, steps: [{ pre: 0.5, shape: disc(2.4), dmg: 12, rec: 1.0 }] },
    ],
  },
  // skims stones. They land one, two, three, four, coming towards you
  skim: {
    name: 'Skimmer',
    hp: 42,
    post: 28,
    speed: 3.1,
    r: 0.5,
    keep: 7.2,
    cd: [1.3, 2.2],
    strings: [
      { range: 14, steps: [{ pre: 0.5, shape: disc(1.05), march: { n: 5, gap: 1.75, dt: 0.13, at: 1.7 }, dmg: 10, rec: 1.0 }] },
    ],
  },
  // hardly hurts. You end up somewhere else. Answer it and everybody else does
  bellow: {
    name: 'Bellows',
    hp: 78,
    post: 44,
    speed: 1.7,
    r: 0.75,
    keep: 4.4,
    heavy: 1,
    cd: [1.4, 2.3],
    strings: [{ range: 7, steps: [{ pre: 0.7, shape: arc(6.4, 1.0), shove: 34, dmg: 5, rec: 1.2 }] }],
  },
  // shut while you are close. It cannot hold its breath for ever
  limp: {
    name: 'Limpet',
    hp: 74,
    post: 44,
    speed: 1.5,
    r: 0.65,
    keep: 1.5,
    shut: 1,
    cd: [0.7, 1.4],
    strings: [
      { range: 3.2, steps: [{ pre: 0.42, shape: disc(2.0), dmg: 13, rec: 1.0 }] },
      { range: 13, far: 4.2, steps: [{ pre: 0.5, proj: { n: 1, speed: 6.4 }, dmg: 9, rec: 0.9 }] },
    ],
  },
  // it does what you did, a moment after you did it. If you do nothing, so does it
  ditto: {
    name: 'Ditto',
    hp: 82,
    post: 48,
    speed: 5.4,
    r: 0.55,
    keep: 3,
    ape: 1,
    cd: [99, 99],
    strings: [
      { range: 99, ape: 'swing', steps: [{ pre: 0.14, shape: arc(2.6, 2.3), dmg: 11, lunge: 2.6, rec: 0.35 }] },
      { range: 99, ape: 'heavy', steps: [{ pre: 0.24, shape: arc(3.1, 2.9), dmg: 15, lunge: 3.2, rec: 0.7 }] },
      { range: 99, ape: 'dash', steps: [{ pre: 0.1, shape: line(5.2, 1.0), charge: 1, dmg: 11, rec: 0.5 }] },
      { range: 99, ape: 'tech', steps: [{ pre: 0.3, proj: { n: 3, speed: 7.5, spread: 0.6 }, dmg: 10, rec: 0.6 }] },
    ],
  },
};

export const COAST = {
  // Meet them as they arrive; and do not stand behind a horse.
  horse: {
    name: 'The Cavalry',
    epithet: 'Has arrived. It is just her',
    hp: 740,
    post: 205,
    speed: 4.4,
    r: 0.85,
    keep: 7.5,
    heavy: 1,
    turn: 0.075,
    cd: [0.45, 0.95],
    intro: ['I came as soon as I heard.', 'I have not heard anything yet. I came anyway. Is it you? Are you what it is about?'],
    down: 'So this was it. This was what I was coming for. I am glad it was a fight, and not something I could have missed.',
    eat: 'You keep hearing hooves. It is only your heart. It would like it known that it is on its way.',
    spare:
      '"If you ever need somebody," she says. She waits. You say that you might, on Thursday. She has to go and stand somewhere else for a while.',
    strings: [
      { range: 30, w: 2.2, steps: [{ pre: 3.2, gallop: 11.5, shape: line(8.6, 1.5), charge: 1, dmg: 15, rec: 0.75 }] },
      {
        range: 30,
        w: 1.4,
        steps: [
          { pre: 3.2, gallop: 11.5, shape: line(8.6, 1.5), charge: 1, dmg: 13, rec: 0.35 },
          { pre: 2.2, gallop: 13, shape: line(8.6, 1.5), charge: 1, dmg: 14, rec: 0.95 },
        ],
      },
      { range: 4.6, steps: [{ pre: 0.42, shape: arc(3.7, 2.3), dmg: 14, lunge: 0.8, rec: 0.75 }] },
      { hind: 1, range: 3.4, w: 6, steps: [{ pre: 0.3, hind: 1, shape: arc(3.3, 1.7), red: 1, dmg: 17, rec: 0.6 }] },
      {
        // she has changed her mind about the third one, and then she has not
        p: 2,
        range: 30,
        w: 2,
        steps: [
          { pre: 3.2, gallop: 13, shape: line(8.6, 1.5), charge: 1, dmg: 13, rec: 0.25 },
          { pre: 2.2, gallop: 14, shape: line(8.6, 1.5), charge: 1, dmg: 13, rec: 0.25 },
          { pre: 0.95, rear: 1, shape: line(8.6, 1.9), charge: 1, dmg: 17, rec: 1.25 },
        ],
      },
      {
        // the sea comes over the road, all along it
        p: 2,
        range: 30,
        w: 1.2,
        steps: [
          { pre: 0.75, rear: 1, surf: { n: 6, gap: 2.5, dt: 0.17 }, shape: line(1, 1.15), red: 1, dmg: 15, rec: 0.35 },
          { pre: 2.2, gallop: 13, shape: line(8.6, 1.5), charge: 1, dmg: 14, rec: 0.9 },
        ],
      },
      {
        p: 2,
        range: 4.6,
        steps: [
          { pre: 0.36, shape: arc(3.7, 2.3), dmg: 13, lunge: 0.8, rec: 0.05 },
          { pre: 0.3, shape: disc(3.0), red: 1, dmg: 17, rec: 0.85 },
        ],
      },
    ],
  },
  // Send it back. Keep sending it back.
  pen: {
    name: 'The Correspondent',
    epithet: 'Is waiting to hear back',
    hp: 415,
    post: 160,
    speed: 3.5,
    r: 0.8,
    keep: 9,
    heavy: 1,
    across: 1,
    cd: [0.5, 1.0],
    intro: ['Ah. A reply. After all this time.', 'No, no. Do not come round. Stay there, and send it properly.'],
    down: 'Game, I think. I had the next nine written out. Would you like them? No. No, of course. You would only have to answer.',
    eat: 'Forty years of letters, folded very small. They all begin the same way. Your arm keeps trying to finish one.',
    spare:
      'You write to him. It takes all evening, because you have to go round to his side to post it. He reads it with his back to you. "Well," he says, "they were bound to write in the end."',
    strings: [
      { range: 30, w: 3, steps: [{ pre: 0.55, rally: { n: 1, v: 8.2 }, dmg: 7.5, rec: 0.8 }] },
      { range: 4.4, w: 2, steps: [{ pre: 0.42, shape: arc(4.0, 2.3), dmg: 10, rec: 0.12 }, { pre: 0.34, shape: disc(1.9), leap: 1, across: 1, dmg: 8, rec: 0.7 }] }, // prettier-ignore
      { range: 4.2, steps: [{ pre: 0.55, shape: disc(3.0), red: 1, dmg: 12.5, rec: 0.8 }] },
      { range: 30, w: 0.9, steps: [{ pre: 0.5, zones: { n: 3, r: 1.6 }, red: 1, dmg: 10, rec: 0.7 }] },
      { p: 2, range: 30, w: 3.4, steps: [{ pre: 0.5, rally: { n: 2, v: 9 }, dmg: 7.5, rec: 0.6 }] },
      {
        // two letters, posted a little apart. He has been told this is confusing
        p: 2,
        range: 30,
        w: 1.8,
        steps: [
          { pre: 0.5, rally: { n: 0, v: 8.2 }, dmg: 9, rec: 0.4 },
          { pre: 0.12, rally: { n: 1, v: 8.2 }, dmg: 9, rec: 0.8 },
        ],
      },
      // blots, while he waits for yours. Only while there is something in the air
      { p: 2, during: 1, range: 30, steps: [{ pre: 0.45, zones: { n: 2, r: 1.5 }, red: 1, dmg: 10.5, rec: 0.6 }] },
      {
        p: 2,
        range: 5,
        w: 1.6,
        steps: [
          { pre: 0.36, shape: arc(4.0, 2.3), dmg: 9, rec: 0.06 },
          { pre: 0.2, shape: line(6.4, 1.2), dmg: 9, lunge: 1, rec: 0.1 },
          { pre: 0.34, shape: disc(2.1), leap: 1, across: 1, dmg: 8, rec: 0.9 },
        ],
      },
    ],
  },
  // Every step she takes, there is less to stand on. Choose which bit.
  house: {
    name: 'Mrs Vacancy',
    epithet: 'Rooms by the sea. Sea by the rooms',
    hp: 840,
    post: 230,
    speed: 1.7,
    r: 1.5,
    keep: 3.6,
    heavy: 1,
    wade: 1,
    cd: [0.5, 1.0],
    intro: [
      'Wipe your feet. All of them. I can wait.',
      'It is a nice room. You can hear the sea from it. You can hear it getting nearer.',
    ],
    down: 'I had put a towel out. It is nothing. They never use the towel.',
    eat: 'There is a small lit window in you now. Sometimes at night somebody draws the curtain.',
    spare:
      'You stay the night. In the morning she gives you an egg and does not ask when you are leaving. You leave your scarf on the hook, so that you will have to come back for it.',
    strings: [
      { range: 30, w: 1.8, steps: [{ pre: 0.62, shape: disc(2.0), under: 1, sink: 12, dmg: 14, rec: 0.75 }] },
      {
        range: 30,
        w: 1.4,
        steps: [
          { pre: 0.58, shape: disc(1.8), under: 1, sink: 10, dmg: 12, rec: 0.16 },
          { pre: 0.4, shape: disc(1.8), under: 1, sink: 10, dmg: 12, rec: 0.85 },
        ],
      },
      { range: 6, w: 1.4, steps: [{ pre: 0.46, shape: arc(5.0, 2.3), dmg: 14, rec: 0.7 }] },
      {
        // the mat goes out for you. Then the door
        range: 11,
        w: 1.1,
        steps: [
          { pre: 0.6, shape: line(9.4, 1.2), pull: 1, open: 1, dmg: 8, rec: 1.3, recHit: 0.1 },
          { need: 1, pre: 0.4, shape: disc(3.3), red: 1, dmg: 17, rec: 0.9 },
        ],
      },
      {
        // full up
        p: 2,
        range: 30,
        w: 1.7,
        steps: [
          { pre: 0.9, tide: 11, shape: disc(3.4), red: 1, dmg: 17, rec: 0.1 },
          { pre: 0.4, ring: { v: 5.2, max: 9 }, dmg: 13, rec: 1.1 },
        ],
      },
      {
        p: 2,
        range: 30,
        w: 1.6,
        steps: [
          { pre: 0.5, shape: disc(1.8), under: 1, sink: 9, dmg: 12, rec: 0.1 },
          { pre: 0.34, shape: disc(1.8), under: 1, sink: 9, dmg: 12, rec: 0.1 },
          { pre: 0.5, shape: arc(5.2, 2.5), dmg: 15, rec: 1.0 },
        ],
      },
      {
        // both windows
        p: 2,
        range: 6.4,
        steps: [
          { pre: 0.4, shape: arc(5.0, 2.2), dmg: 12, rec: 0.05 },
          { pre: 0.26, shape: arc(5.0, 2.2), flip: 1, dmg: 12, rec: 0.05 },
          { pre: 0.5, zones: { n: 5, r: 1.4 }, red: 1, dmg: 13, rec: 0.9 },
        ],
      },
    ],
  },
  // It is not angry. It has come to pick you up.
  rest: {
    name: 'The Rest of You',
    epithet: 'Has been looking everywhere',
    hp: 1040,
    post: 300,
    speed: 2.9,
    r: 1.45,
    keep: 4.2,
    heavy: 1,
    three: 1,
    wade: 1,
    cd: [0.35, 0.8],
    intro: [
      'There you are.',
      'Look at you. You have gone all to arms. Come on. Everybody is waiting. It is only me, but I am a great many.',
    ],
    down: 'Oh. You are not lost. I had thought you were lost. I have been so quick.',
    strings: [
      {
        // tidying you up
        range: 7,
        steps: [
          { pre: 0.44, shape: arc(5.2, 2.3), dmg: 10, lunge: 1.2, rec: 0.06 },
          { pre: 0.26, shape: arc(5.2, 2.3), flip: 1, dmg: 10, lunge: 1.2, rec: 0.06 },
          { pre: 0.5, shape: disc(3.7), red: 1, dmg: 14, rec: 0.95 },
        ],
      },
      {
        // come here
        range: 11,
        w: 1.1,
        steps: [
          { pre: 0.55, shape: line(9.8, 1.3), pull: 1, open: 1, dmg: 6, rec: 1.2, recHit: 0.1 },
          { need: 1, pre: 0.4, shape: disc(3.4), red: 1, dmg: 13.5, rec: 0.9 },
        ],
      },
      // the things of yours it has been keeping
      { range: 30, w: 1.4, steps: [{ pre: 0.55, rally: { n: 1, v: 8.6 }, dmg: 9.5, rec: 0.7 }] },
      {
        p: 1,
        range: 30,
        w: 1.1,
        steps: [{ pre: 0.55, shape: disc(1.05), march: { n: 6, gap: 1.8, dt: 0.13, at: 2.2 }, dmg: 9.5, rec: 0.8 }],
      },
      {
        // round and round
        p: 2,
        only: 2,
        range: 30,
        w: 1.8,
        steps: [
          { pre: 0.55, shape: line(9.4, 1.0), fan: { n: 5, gap: 0.9 }, dmg: 11, rec: 0.35 },
          { pre: 0.34, shape: line(9.4, 1.0), fan: { n: 4, gap: 0.9 }, dmg: 11, rec: 0.9 },
        ],
      },
      { p: 2, only: 2, range: 30, w: 1.5, steps: [{ pre: 1.0, suck: 2.4, shape: disc(4.6), red: 1, dmg: 14, rec: 0.1 }, { pre: 0.2, ring: { v: 5.6, max: 10 }, dmg: 10, rec: 1.0 }] }, // prettier-ignore
      { p: 2, only: 2, range: 30, w: 1.2, steps: [{ pre: 0.5, rally: { n: 3, v: 9 }, dmg: 9.5, rec: 0.7 }] },
      {
        // the way home, and it is coming down it
        p: 3,
        range: 30,
        w: 2,
        steps: [
          { pre: 2.6, gallop: 11, shape: line(8.6, 1.9), charge: 1, dmg: 11, rec: 0.3 },
          { pre: 2.2, gallop: 12.5, shape: line(8.6, 1.9), charge: 1, dmg: 11, rec: 0.3 },
          { pre: 0.5, shape: disc(3.6), red: 1, dmg: 14, rec: 1.1 },
        ],
      },
      {
        p: 3,
        range: 30,
        w: 1.4,
        steps: [{ pre: 0.8, surf: { n: 6, gap: 2.5, dt: 0.17 }, shape: line(1, 1.15), red: 1, dmg: 12.5, rec: 0.9 }],
      },
      { p: 3, range: 30, w: 1.3, steps: [{ pre: 0.5, shape: disc(1.9), under: 1, sink: 8, dmg: 10, rec: 0.12 }, { pre: 0.36, shape: disc(1.9), under: 1, sink: 8, dmg: 10, rec: 0.8 }] }, // prettier-ignore
    ],
  },
};
// masters who are not on the first five floors: these, and whoever else puts themselves in here (upperdata.js)
export const AWAY = new Set();
export const isCoast = (k) => Object.hasOwn(COAST, k) || AWAY.has(k);

export const ROADTECHS = {
  horse: {
    name: 'The Cavalry Arrives',
    from: 'The Cavalry',
    desc: 'You whistle. She comes from wherever she is, straight through everybody.',
  },
  pen: {
    name: 'By Return',
    from: 'The Correspondent',
    desc: 'Post a letter to somebody. It comes back. Parry it or cut it and it goes out again, harder.',
  },
  house: {
    name: 'Room for One',
    from: 'Mrs Vacancy',
    desc: 'A house stands up over you for four seconds. Nothing gets in, and it treads on people.',
  },
};
export const ROADLESSONS = {
  horse: { name: 'Be There', desc: 'The first cut of every fight crosses the room to land, three times as hard.' },
  pen: { name: 'Write Back', desc: 'Every parry posts something to whoever is furthest away.' },
  house: { name: 'A Key', desc: 'Once a fight, when you are nearly done, a door opens. Heal 25, and everyone is put outside.' },
};
export const ROADFORKS = {
  horse: [
    {
      id: 'late',
      name: 'Better Late',
      desc: 'She takes a good deal longer to get here. She is sorry. She hits three times as hard.',
    },
    { id: 'troop', name: 'The Rest of the Cavalry', desc: 'She has brought two friends. They do not know her very well.' },
  ],
  pen: [
    { id: 'round', name: 'Round Robin', desc: 'It does not wait for you. Everybody has to pass it on, six times.' },
    { id: 'copies', name: 'In Duplicate', desc: 'Every time you send it, there is one more.' },
  ],
  house: [
    { id: 'let', name: 'Long Let', desc: 'It stays twice as long, and there is soup.' },
    { id: 'evict', name: 'Eviction', desc: 'When it gets up to go, it throws everybody out. Hard.' },
  ],
};
export const ROADGIFTS = {
  shoe: { name: 'A horseshoe, one of one', desc: 'You start the next hunt with Hooks', from: 'horse', mut: 'gaff' },
  stamp: { name: 'A stamp', desc: 'One more art charge to start the next hunt', from: 'pen', meter: 1 },
  soap: { name: 'A very small soap', desc: '+12 health for the next hunt', from: 'house', max: 12 },
};
// it is not somebody you could eat or spare, so it is not in the larder with the people you could
export const REST = COAST.rest;
FOES.rest = REST;
delete COAST.rest;
for (const [to, from] of [
  [MASTERS, COAST],
  [ENEMIES, FOLK],
  [TECHS, ROADTECHS],
  [LESSONS, ROADLESSONS],
])
  // prettier-ignore
  for (const k in from) to[k] = to[k] || from[k];
