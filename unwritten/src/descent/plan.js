// The Descent: the first level, down the Makers' stair from the head of Kolu's Way to its foot, where the
// Second Stratum begins (WORLD.md "Meru-Tann"). This file is the shared plan the level is built to: every
// part (the ground and the loop, the rest area, what lives and fights here) builds to these anchors so the
// parts meet. Change an anchor only here, and only when every part can follow it.
//
// World axes as everywhere: +x east, -z north. Heights in metres, the same space as layout.js.

export const STAIR = {
  x0: 121.55, run: 0.78, rise: 0.5, N: 96, z: 4.6, halfWidth: 1.9,
  topY: -5.97,                 // terrainHeight at SITE.waydown, the landing at the stair head
  footX: 196.4, footY: -53.97, // the last tread's far edge, and its top
  // a landing half way down, where the causeway steps out sideways round a fallen stretch: the one place on
  // the way down to stop, look back up and see the rest area below (no fight on the stair itself)
  midTread: 48,
};

/** The rest area at the stair's foot: the first thing reached, and where the loop comes home. Its floor is
 *  level at `y` everywhere within `r` of the centre (the ground part keeps it so). */
export const REST = { x: 204, z: 6, r: 7.5, y: -54.0 };

/** The loop, in order: out of the rest area east, round through the ruins, to the hard fight, and home by
 *  a shortcut that opens only from its far side. Points are on the walked line; widths are the floor's half
 *  width there. The ground part makes these walkable and joins them; the others place things along them. */
export const LOOP = [
  { id: 'rest-east',  x: 211, z: 8,   w: 3 },     // leaving the rest area by its east side
  { id: 'wash',       x: 220, z: 13,  w: 4 },     // a dry wash going down east, banks either side
  { id: 'ruin-row',   x: 231, z: 21,  w: 5 },     // a row of broken low domes on a rise (no Ahn-Meru itself)
  { id: 'turn',       x: 246, z: 8,   w: 4 },     // the line bends south along the rise's foot
  { id: 'gate-in',    x: 245, z: -7,  w: 3 },     // the narrows before the fight
];

/** The hard fight: a level floor at `y` within `r`; one way in (from gate-in), one way on (the shortcut). */
export const ARENA = { x: 240, z: -19, r: 11, y: -57.5 };

/** Home by the shortcut: out of the arena west along a low cut, to a shut way into the rest area's north
 *  side that is opened from this side only (a dropped slab, a swung door, a lowered lift: the ground part
 *  chooses and builds it; the rest area leaves the gap for it at `door`). */
export const SHORTCUT = [
  { id: 'arena-west', x: 229, z: -17, w: 2.5 },
  { id: 'cut',        x: 216, z: -9,  w: 2.2 },
];
export const DOOR = { x: 206.5, z: -1.2, yaw: Math.PI * 0.85, width: 2.4 };   // the opened-from-outside way in

/** The whole level lies in here; beyond it the low country is only the far view (distant.js). */
export const BOUNDS = { x0: 194, x1: 262, z0: -36, z1: 34 };

/** Ahn-Meru stays where it is, far off (layout.js SITE.ahnMeru, x 300 z 36): seen from the level, never reached in it. */
