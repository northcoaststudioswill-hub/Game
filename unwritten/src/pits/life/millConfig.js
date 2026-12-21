// The hard fight's numbers, kept apart from how the mill moves (mill.js), what it leaves on the floor (work.js)
// and how it meets the game's combat (foe.js), so that tuning it touches only this.
//
// Units: seconds, metres, and the game's own damage (his health is 100; a light blow of his is about power 1,
// a heavy 3 and up; the Striker has 34, the Setter 40).

export const MILL = {
  hp: 46,                       // a little more than the Setter's 40
  hurtLow: 0.4,                 // below this share of hp it works faster, and a column comes twice
  fast: 0.76,                   // ... its wind-ups and pauses take this much as long, its crank turns 1 / fast quicker
  // its body: a squat barrel
  height: 1.45, R: 0.72,
  dieHalf: 0.95,                // a blow from within this angle (rad) of its face meets the die, wet and thin-walled
  dieK: 1.3, barrelK: 0.75,     // what a blow counts on the die, and on the thick fired barrel
  plungeK: 1.2,                 // a plunge onto it while it is open
  // getting about: it churns itself along over the wet clay; quicker in the water
  walk: { speed: 1.65, turn: 1.7 },
  water: { speed: 1.45, slap: 8.0, slick: 0.7 },   // in the pool: quicker, its slap runs further, blows glance off it
  crank: { rate: 3.6 },         // rad / s while it hunts (the blades knock once a turn)
  // the column: pushed straight out of the die at him, shin to hip high; turned by a blow met at its head
  column: { wind: 0.78, tell: 0.32, tellWater: 0.24, fly: 0.24, reach: 4.6, r: 0.22, h: 0.95, dmg: 18, push: 8, rec: 0.75, near: 4.3, min: 1.5, hold: 0.95, whiffOpen: 1.3 },   // (hold: a column that met nothing stands out of the die this long before it breaks off, open)
  // the slap: rocked back on its foot and dropped, a ring running out over the wet floor: jump it as it comes
  slap: { wind: 0.62, tell: 0.3, speed: 5.2, r: 4.8, h: 0.34, dmg: 12, push: 6, rec: 0.6, near: 3.4, again: 0.4 },
  // a gout of slip coughed up and lobbed at where he is: it clogs his feet (a slow); a dodge shakes it off
  lob: { wind: 0.55, tell: 0.25, fly: 0.85, r: 1.05, slowS: 2.4, slowK: 0.5, patchR: 1.15, patchLife: 6, patchS: 0.9, patchK: 0.62, min: 3.2, max: 10, lead: 0.5 },   // (lead: how far ahead of him it throws, as a share of where he will be when it lands; all of it worn low)
  // the draw: it squats and draws the floor's clay in to its foot, and him with it by the legs (a hold: no turning it)
  draw: { wind: 0.62, tell: 0.36, r: 2.05, rWater: 2.6, rec: 0.85, near: 2.3 },
  // held, his legs in the clay, drawn in to its foot: each time the crank's arm comes round to him the clay gives
  // a moment; a strike or a dodge made then pulls him free, anything else only jams the blades a while
  held: { pull: 0.75, against: 1.08, most: 3.3, pass: 0.8, window: 0.3, miss: 0.55, cost: 0.4, sink: 0.3, knead: 0.9, dmg: 20, throwV: 4.8 },   // (cost: a struggle at the wrong moment brings the kneading this much nearer)
  // the rush: the crank races, and it runs straight at where he was, a long way, and is spent after
  rush: { wind: 0.62, speed: 6.4, most: 8.5, dmg: 14, push: 9, far: 6.2, every: 7 },
  // where it is open (a blow counts this much more) and for how long
  choke: { dur: 1.6, open: 1.7 },   // its column turned: the cut stub jammed in its die, it stalls
  freed: { dur: 1.2, open: 1.45 },  // he pulled free: clogged, it lurches
  thrown: { dur: 1.0, open: 1.2 },  // it has thrown him off
  spent: { dur: 0.95, open: 1.25 }, // after a rush
  swallow: { dur: 1.0, open: 1.3 }, // taking in a column lying on the floor
  drink: { dur: 2.0, open: 1.4 },   // gone dry, at the water's edge drinking
  dry: { per: 1 / 26, low: 0.32, brittle: 0.6, brittleK: 1.15 },  // out of the water it dries this much a second; this dry, it goes to drink; drier than brittle, blows count more
  parryS: 0.45,                 // a blow begun at most this long before the column's head reaches him, after the tell, cuts it
  leaveR: 4.2,                  // he is this far off the floor (up the ramp): it goes back to its work, and mends
  mendPerS: 0.25,
};

/** What a stroke does to him, by kind. */
export const HURT = { column: MILL.column.dmg, slap: MILL.slap.dmg, knead: MILL.held.dmg, rush: MILL.rush.dmg };
