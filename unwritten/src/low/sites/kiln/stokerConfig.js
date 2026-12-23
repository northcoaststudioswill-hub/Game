// The Stoker's numbers, apart from how it moves (stoker.js) and how it meets the game's combat (foe.js).
// Units: seconds, metres, radians, and the game's own damage (his health is 100; a light blow of his is about 1).
//
// It is a pole hung over a post, a fork at its long end and a clay weight on a rope at its short one: a see-saw. Its
// angle `lift` is above the level (+: the fork up and the weight down where he can get at it).

export const STOKER = {
  hp: 54, low: 0.45, fast: 0.8,            // below this share of hp it wastes less time (its waits take `fast` as long)
  pivot: 2.35, L: 8.1, S: 3.1, rope: 0.95, // the post's height; the pole's long end and short end; the weight's rope
  down: -0.265, up: 0.62, rest: 0.05,      // lift: fork on the floor; raised to strike; waiting
  turn: 0.75, turnLow: 1.0,                // how fast it comes round to him: he can run round it
  weightK: 0.85, openK: 1.4, forkK: 1.15,   // what a blow counts on the weight, on the weight grounded, on the fork stuck
  weightR: 0.62, reachY: 2.25,
  wakeR: 9.2, leaveS: 5,
  gap: 0.9,                                // between one thing and the next
  slam:  { wind: 1.2, tell: 0.34, fall: 0.24, r0: 2.4, half: 0.72, halfTip: 1.05, dmg: 18, push: 8, stuck: 1.55, rise: 0.6 },
  sweep: { wind: 0.95, back: 0.6, turn: 4.7, dur: 1.55, again: 3.7, wait: 0.42, dmg: 14, push: 9, r0: 2.7, near: 0.55, rec: 0.8 },
  toss:  { wind: 1.0, tell: 0.3, fly: 1.0, r: 1.75, dmg: 12, push: 4, burn: 5, burnR: 1.35, burnS: 4.5, tick: 0.6, rec: 0.7, lead: 0.7, fan: 0.55 },
  stoke: { wind: 1.7, tell: 0.45, v: 8.0, r0: 2.0, r1: 6.4, r1Low: 7.4, h: 0.85, dmg: 16, push: 8, rec: 0.9, hotS: 7, hotR: 3.5, hotDmg: 4, every: 11 },
  choke: { go: 0.8, dur: 3.4, back: 0.9, spent: 26, other: 13 },   // a damper dropped: it goes up to it, its weight on the floor, open; that one and the other then stay up a while
  turned: { dur: 2.6 },                    // its fork met as it fell: thrown up, the weight down on the floor
  parryS: 0.45,
};
