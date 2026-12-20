// The hard fight's numbers, kept apart from how the Setter moves (setter.js), what it sets (rows.js) and how it
// meets the game's combat (foe.js), so that tuning it touches only this.
//
// Units: seconds, metres, and the game's own damage (his health is 100; a light blow of his is about power 1,
// a heavy 3 and up, a ray shot 2.2 and up; the Striker has 34).

export const SETTER = {
  hp: 40,                       // a little more than the Striker: about twenty-five light blows, far fewer read and turned
  hurtLow: 0.4,                 // below this share of hp it works faster, and backhands a sweep it has just made
  fast: 0.74,                   // ... its wind-ups and pauses take this much as long, and it walks this much quicker (1 / fast)
  // its body
  height: 2.75,                 // foot to the top of its head (the spyhole bung)
  shoulder: 2.2,                // the yoke the arms hang from
  bodyR: 0.42,                  // how near a fist must come to its post to touch it
  // getting about on its three feet (a stilt's three points): one foot set down after another
  walk: { speed: 2.15, carry: 1.5, step: 0.16 },
  turn: 2.6,                    // rad / s
  // the sweep: one peel drawn back and swung flat across in front of it at a man's waist
  sweep: { wind: 0.72, tell: 0.14, swing: 0.36, arc: 2.5, reach: 2.9, r0: 0.55, height: 1.0, dmg: 18, push: 7, rec: 0.75, near: 2.65, min: 1.2 },
  // the scoop: both peels laid on the floor in front and run in under him (a grab: it cannot be turned)
  scoop: { wind: 0.78, tell: 0.3, slide: 0.36, reach: 2.85, r0: 0.5, half: 0.95, rec: 0.95, near: 2.8, every: 2 },
  // held on its peels and carried to its row: the peels shift their grip now and then, and a strike or a dodge
  // made just as they shift slips him off them; anything else only tightens it a while
  carry: { lift: 0.45, most: 3.0, shift: 0.8, window: 0.3, miss: 0.6, set: 0.35, dmg: 22, high: 1.45, ahead: 1.15 },
  // the stamp: close in under it too long, it rears on two feet and drops the third, and the floor jumps
  stamp: { wind: 0.62, tell: 0.3, drop: 0.12, rec: 0.55, r: 2.45, dmg: 12, push: 9, hug: 0.7, near: 1.55 },
  reel: { dur: 1.6, open: 1.6 },       // its sweep turned: the peel knocked back, it staggers, open
  free: { dur: 1.25, open: 1.45 },     // he slipped off its peels: it stands with them empty, open
  admire: { dur: 1.35, open: 1.25 },   // it has set him down in the row and stands back to look
  mend: { reach: 6.5, bend: 0.6, lift: 0.4, set: 0.5, open: 1.15, every: 4.5 },   // it re-sets a piece knocked out of a row
  plungeK: 1.2,                 // a plunge onto it while it reels or stands open
  leaveR: 3.5,                  // he is this far off the spire floor: it goes back to its work, and mends a little
  mendPerS: 0.25,
  parryS: 0.45,                 // a blow begun at most this long before the peel reaches him, after the tell, turns it
};

/** What a stroke does to him, by kind. */
export const HURT = { sweep: SETTER.sweep.dmg, set: SETTER.carry.dmg, stamp: SETTER.stamp.dmg };
