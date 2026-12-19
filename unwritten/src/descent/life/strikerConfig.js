// The hard fight's numbers, kept apart from how the Striker moves (striker.js) and how it meets the game's
// combat (foe.js), so that tuning it, or handing it to the combat part's spawn API at merge, touches only this.
//
// Units: seconds, metres, and the game's own damage (his health is 100; a light blow of his is about power 1,
// a heavy 3 and up, a ray shot 2.2 and up; a Scrawl has 3, the Sitter 18).

export const STRIKER = {
  hp: 34,                      // about twenty light blows, far fewer read and turned
  hurtHalf: 0.45,              // below this share of hp it strikes again sooner and twice ("harder")
  // its body
  haft: 2.45,                  // foot to the head's axis
  headR: 0.25, headLen: 1.05,  // the clay head across the top
  reachR: 0.42,                // how near a fist must come to the haft to touch it
  // getting about: a hop on its foot
  hop: { every: 0.62, everyHurt: 0.46, len: 0.85, lift: 0.22, dur: 0.3 },
  // the stroke from above: it leans back (the tell comes near the end of the lean), then falls forward round
  // its foot and the head comes down a haft's length off
  overhead: { wind: 0.8, windHurt: 0.58, tellAt: 0.68, fall: 0.3, lie: 0.55, lever: 0.75, dmg: 22, push: 7, hitR: 1.05, shockR: 2.1, shockDmg: 6 },
  // close in, under the stroke: it leans low to one side and swings the head round its foot at shin height
  sweep: { wind: 0.55, tellAt: 0.55, spin: 0.85, turns: 1.15, lever: 0.6, dmg: 15, push: 8, r0: 0.2, r1: 2.95, height: 0.55 },
  // under it too long: it rises on its foot and drops, and the floor jumps round it (jump it, or dodge out)
  stamp: { wind: 0.5, tellAt: 0.55, drop: 0.12, lift: 0.42, rec: 0.55, dmg: 11, push: 10, r: 2.3, hug: 1.4 },
  // after it has hit him it stays bent toward him, listening; it gets nothing back and comes again harder
  listen: { dur: 1.1, angerStep: 0.15, angerMax: 0.45 },
  // turned (his blow met the stroke as it came, or landed on it during the tell): it goes over on its side
  over: { dur: 2.4, open: 1.6, lever: 0.9 },
  open: { down: 1.3 },         // lying with its head on the floor after a stroke: a little easier to break
  plungeK: 1.25,               // a plunge onto it while it lies over (on top of the shockwave's own power)
  leaveR: 3.5,                 // he is this far outside the round: it goes back to its place
  mendPerS: 0.2,               // and mends this much a second while he is away (not while he is in the round)
  wakeToast: 8,
};

/** What a stroke does to him, by kind (the adapter turns these into the game's hurt). */
export const HURT = { overhead: STRIKER.overhead.dmg, shock: STRIKER.overhead.shockDmg, sweep: STRIKER.sweep.dmg, stamp: STRIKER.stamp.dmg };
