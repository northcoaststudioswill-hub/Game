// The Clay Pits: the third level, east of Ahn-Meru down the Makers' road (WORLD.md). Where the Makers dug the clay
// they made their jars of: a great pit worked down in benches, each bench a ring of floor under a sheer worked face,
// with standing water in the bottom where the sunk river comes up. This file is the shared plan the level is built
// to: every part (the ground and the loop, the rest area, what lives and fights here) builds to these anchors so
// the parts meet. Change an anchor only here, and only when every part can follow it.
//
// World axes as everywhere (layout.js): +x east, -z north. Heights in metres, the same space as layout.js,
// descent/plan.js and meru/plan.js. Bearings round the pit are Math.atan2(z - P.z, x - P.x).
//
// The shape of it, as the Descent's and Ahn-Meru's: a way in, a rest first, a loop out and round, one hard fight,
// a shortcut home that opens only from the fight's side. Here the loop is a spiral: down the benches one ring at a
// time, round the pit each time, to the floor; the shortcut is a straight stair cut up the pit's side to the rest.
//
//   Ahn-Meru's spire floor ── the road east (meru/level/ground.js ROAD_EAST; shut by the Setter's work until it
//   is beaten) ── WAY_IN ── REST (the pit-head, on the rim) ── down to bench 1 ── round ── bench 2 ── round ──
//   bench 3 ── round ── the floor (ARENA) ── STAIR straight back up to the rest (opened from below only)

/** The middle of the pit. */
export const P = { x: 412, z: 40 };

/** The rim and the benches: rings about P. Each bench is a level floor from its own r out to the face of the one
 *  above (the rim for bench 1); the floor is a disc. Faces between them are sheer, worked, about 4 m. A spoil bank
 *  along each bench's open edge keeps him from stepping off it (the benches are walked round, not dropped down). */
export const RIM = { r: 36, y: -73.0 };
export const BENCHES = [
  { id: 'bench1', r: 30, y: -77.0 },
  { id: 'bench2', r: 24, y: -81.0 },
  { id: 'bench3', r: 18, y: -85.0 },
];
export const FLOOR = { r: 12, y: -89.0 };
/** Standing water on the floor's east half: a shallow sheet (his feet are in it, nothing more). */
export const POOL = { x: 418, z: 41, r: 8, y: -88.85 };

/** The way in: from where Ahn-Meru's road east ends (meru ROAD_EAST.b) on along the road, half lost under sand,
 *  down to the rest at the pit's west rim. Stepped or ramped between points as needed (no step over 0.5). */
export const WAY_IN = [
  { id: 'road-east-end', x: 364.9, z: 36.8, w: 2.4, y: -66.4 },  // = meru/level/ground.js ROAD_EAST.b
  { id: 'sand-road',     x: 366.5, z: 44,   w: 2.6, y: -69.2 },
  { id: 'rest-west',     x: 368,   z: 50,   w: 2.6, y: -71.2 },
];

/** The rest area: the pit-head, on the west rim, looking out over the pit. Level at `y` within `r`. */
export const REST = { x: 372, z: 48, r: 6.5, y: -71.4 };

/** The loop: a spiral down the benches. `b` is the bearing about P, `y` the floor there; ramps between benches are
 *  cut into the faces (steps or a slope he can walk), going down in the direction of travel. */
export const LOOP = [
  { id: 'rest-east',   b: 2.75, r: 35,  w: 2.4, y: -72.6 },  // off the rest onto the head of the first ramp
  { id: 'ramp1-foot',  b: 2.25, r: 30.5, w: 2.4, y: -77.0 }, // down the face to bench 1
  { id: 'bench1-n',    b: 1.30, r: 32.5, w: 3.0, y: -77.0 },
  { id: 'bench1-e',    b: 0.40, r: 32.5, w: 3.0, y: -77.0 },
  { id: 'ramp2-foot',  b: -0.30, r: 24.5, w: 2.4, y: -81.0 }, // down to bench 2
  { id: 'bench2-s',    b: -1.60, r: 26.5, w: 2.6, y: -81.0 },
  { id: 'ramp3-foot',  b: -2.55, r: 18.5, w: 2.2, y: -85.0 }, // down to bench 3
  { id: 'bench3-s',    b: -1.70, r: 20.5, w: 2.2, y: -85.0 },
  { id: 'ramp4-foot',  b: -0.90, r: 12.5, w: 2.2, y: -89.0 }, // down to the floor: the one way in to the fight
];
export const atBearing = (b, r) => ({ x: P.x + Math.cos(b) * r, z: P.z + Math.sin(b) * r });

/** The hard fight: the pit floor, level at FLOOR.y within FLOOR.r of P (the pool on its east half). */
export const ARENA = { x: P.x, z: P.z, r: FLOOR.r, y: FLOOR.y };

/** Home by the shortcut: a straight stair cut up through the benches from the floor's west edge to the rest, at
 *  bearing `b`. Shut at its foot by something opened from the floor side only (the ground part chooses and builds it;
 *  progress flag 'pitsStair'). From above he can see down it to the shut foot. */
export const STAIR = { b: 2.92, r0: 12, r1: 35.5, width: 2.2, rise: 0.5 };
export const DOOR = { ...atBearing(2.92, 13.2), yaw: 2.92, width: 2.2 };

/** The road goes on east past the pit, along its north side, toward the far low country: seen, not walked yet. */
export const WAY_ON = { x: 452, z: 22, toward: { x: 560, z: 10 } };

/** The Clay Pits' own ground covers this rectangle (Ahn-Meru's table ends at x 362; this one starts at x 358 and
 *  owns everything from there east). */
export const MESH = { x0: 358, x1: 470, z0: -12, z1: 96 };
export const ownsGround = (x, z) => x >= MESH.x0 && x <= MESH.x1 && z >= MESH.z0 && z <= MESH.z1;

/** The whole level lies in here. */
export const BOUNDS = { x0: 360, x1: 460, z0: -6, z1: 90 };
