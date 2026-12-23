// The keeper's numbers, apart from how it moves (keeper.js). Seconds, metres, radians, and the game's own damage
// (his health is 100; a light blow of his is about 1, a heavy 3 and up; the pug-mill has 46, but he can stay at this one longer).

export const KEEPER = {
  hp: 68,
  low: 0.5,                     // below this share of it, it shuts the gate
  fast: 0.84,                   // ... and its wind-ups and pauses take this much as long
  W: 1.15, H: 3.55,             // from its middle to each foot; to the top of its beam
  frontK: 0.7, backK: 1.3,      // what a blow counts on the slab, and at its back
  // walking: one foot stands, and the whole frame turns on it and brings the other round
  step: { t: 0.52, turn: 0.4, most: 1.15, rest: 0.07 },
  // the drop: the slab wound up tooth by tooth, let go, and the frame's weight thrown after it
  drop: { wind: 1.0, tell: 0.36, fall: 0.15, near: 2.9, reach: 2.25, half: 1.12, lunge: 0.75, dmg: 22, push: 8, stuck: 1.55, jam: 2.4, open: 1.5 },
  // the swing: it stands on one foot and takes the other all the way round
  swing: { wind: 0.78, tell: 0.34, go: 0.62, arc: 3.7, near: 3.3, r0: 0.75, r1: 2.95, h: 2.4, dmg: 16, push: 9, rec: 0.75, reel: 1.75, open: 1.45 },
  // the surge: the slab set in the water and shoved
  surge: { wind: 0.95, tell: 0.4, speed: 7.2, reach: 13, half: 2.7, far: 4.6, every: 5.5, dmg: 13, push: 7, rec: 0.7 },
  // the gate shut: how long the court takes to fill and empty, how long it stays full if he leaves it, how long between
  flood: { rise: 5.5, fall: 2.6, hold: 30, every: 24, drag: 3.6, open: 1.6 },
  pause: 0.55,                  // between one stroke and the next
  leave: 17.2,                  // he is this far from the middle and up on the street: it goes back to its place
  mendPerS: 0.3,
};
