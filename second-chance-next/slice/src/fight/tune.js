/* FIGHT: every number that decides how a fight goes, in one place. Seconds, metres. Health and nerve are out of a man's own total.
   After changing one, run: node tests/fight/bench.mjs */
export const DEZ = {
  health: 100, reach: 1.42, reachWide: 1.95,
  /* land: when the fist arrives. next: when another press is listened to. over: back to guard */
  blows: [{ wind: 'd_wind_jab', hit: 'd_jab', land: 0.1, next: 0.2, over: 0.36, hurt: 1, stop: 3, shake: 0.18, push: 0.12 },
    { wind: 'd_wind_cross', hit: 'd_cross', land: 0.14, next: 0.27, over: 0.45, hurt: 1.3, stop: 4, shake: 0.24, push: 0.18 },
    { wind: 'd_wind_hook', hit: 'd_hook', land: 0.17, next: 0.46, over: 0.58, hurt: 2.2, stop: 7, shake: 0.36, push: 0.55 }],
  counter: { wind: 'd_wind_counter', hit: 'd_counter', land: 0.13, next: 0.42, over: 0.55, hurt: 6.5, stop: 10, shake: 0.55, push: 0.8 },
  string: 0.7,            /* this long without a blow and the string starts again */
  step: { time: 0.28, far: 1.45, early: 0.34 },    /* begun no more than "early" before his fist arrives, it goes under the arm */
  watched: 0.4,         /* what the good blows are worth while his friend is looking: he shouts, and he rides it */
  counterFor: 1.0, unseen: 5, blocked: 0.34,
  grab: { reach: 1.3, time: 0.17, miss: 0.42, hold: 1.25 }, shove: 6.4, bottle: { wind: 0.3, fly: 0.34, far: 11, hurt: 6 },
  quiet: 0.6,             /* how much of his squared-up pace, with "attend" held and nobody looking. Nobody hears it */
  mend: 5, mendAfter: 1.6, mercy: 0.55, down: 2.4,
  softer: 0.62          /* each time he has been knocked flat they hit him this much less hard: she tells him about the goat once, perhaps twice, and not all night */
};
export const KIND = {
  /* he holds people. Slow, long arms, one blow is enough */
  big: { nerve: 52, walk: 1.5, run: 2.7, reach: 1.62, weight: 0.75, matches: 0, moves: ['swing', 'swing', 'hug'], stand: 1.5 },
  /* he has your hat on. Short, quick, always two */
  quick: { nerve: 40, walk: 1.8, run: 3.3, reach: 1.45, weight: 1.05, matches: 3, moves: ['pair', 'pair', 'straight'], stand: 1.38 },
  /* for the engine's own tests: walks at you with his hands down */
  easy: { nerve: 3, walk: 1.7, run: 1.7, reach: 1.5, weight: 1, matches: 0, moves: ['swing'], stand: 1.15, open: true }
};
export const MOVE = {
  swing: { wind: 'm_wind_', hit: 'm_swing_', after: 'm_over_', t: 0.82, hurt: 28, miss: 1.0, done: 0.6, step: 0.5 },
  straight: { wind: 'm_quick_', hit: 'm_straight_', after: 'm_over_', t: 0.58, hurt: 16, miss: 0.85, done: 0.5, step: 0.6 },
  pair: { wind: 'm_quick_', hit: 'm_straight_', after: 'm_over_', t: 0.6, hurt: 11, miss: 0.85, done: 0.4, step: 0.5, then: 'second' },
  second: { wind: 'm_quick_', hit: 'm_straight_', after: 'm_over_', t: 0.42, hurt: 15, miss: 0.95, done: 0.55, step: 0.5 },
  hug: { wind: 'm_wide', hit: 'm_hug', after: 'm_miss_hug', t: 0.86, hurt: 0, miss: 1.1, done: 0, step: 1.1 },
  answer: { wind: 'm_quick_', hit: 'm_straight_', after: 'm_over_', t: 0.3, hurt: 12, miss: 0.8, done: 0.4, step: 0.9, hard: true },
  blind: { wind: 'm_wind_', hit: 'm_swing_', after: 'm_over_', t: 0.66, hurt: 17, miss: 0.95, done: 0.7, step: 0.7 }
};
export const MEN = {
  front: -0.2, frontDark: 0.26, near: 1.6, nearQuiet: 1.0, nearFor: 0.6, far: 14, share: 9, forget: 0.7,
  commit: 0.45,           /* past this part of a wind-up a plain blow does not stop him */
  lock: 0.62,             /* and past this he no longer turns with you */
  gap: [0.7, 1.3], pairLag: 0.3, blocksThen: 2,
  hug: { time: 1.9, hurt: 9, blows: 3 },
  /* what it costs a man's nerve */
  wall: 4, man: 3, thing: 4.5, thrown: 3, friend: 6, heard: 1, friendDown: 2.5, whiff: 0.4, block: 0.12, dark: 0.45, darkAfter: 1.2, upAgain: 6, late: 52, tired: 2.6, steady: 1.5, steadyAfter: 1.4,
  match: { after: 3.2, strike: 0.7, burn: 2.7, light: 3.3 }, blindEvery: 1.3, sorry: 3.2,
  noise: { run: 7.5, walk: 2.1, boots: 2.2, step: 3.2, blow: 7, crash: 12, glass: 18, scuffle: 5 }
};
