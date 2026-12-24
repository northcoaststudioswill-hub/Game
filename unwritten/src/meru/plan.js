// Ahn-Meru: the second level, the low hollow at the end of the Makers' road (WORLD.md "Ahn-Meru"). Reached from
// the Descent's bend by a cleft through the ridge that hid it. This file is the shared plan the level is built to:
// every part (the ground and the loop, the rest area, what lives and fights here) builds to these anchors so the
// parts meet. Change an anchor only here, and only when every part can follow it.
//
// World axes as everywhere (layout.js): +x east, -z north. Heights in metres, the same space as layout.js and
// descent/plan.js.
//
// The shape of it, as the Descent's: a way in, a rest first, a loop out and round, one hard fight, a shortcut
// home that opens only from the fight's side.
//
//            outer-nw ── outer-n ── caved (dome 1) ── tip-foot
//              │                                        │ (up the shell heap onto the fallen spire top)
//           rest-north                                  ▼
//              │                                  the top walk, west along the fallen top
//   road-end ─ REST (Brann's dome, dome 4) ── DOOR ── ARENA (the spire floor) ◀── drop off the top's broken end
//      │
//   cleft-foot ─ cleft ─ cleft-mouth ─ the Descent's bend (descent/plan.js LOOP 'turn')

/** The centre of Ahn-Meru: the broken spire stands here (layout.js SITE.ahnMeru). */
export const A = { x: 300, z: 36 };

/** The spire: what is left of it standing. Base radius at the floor, flaring at its foot; broken off at `h`. */
export const SPIRE = { x: 300, z: 36, r: 7.5, flare: 1.6, h: 58, y0: -64.0 };

/** The ring of chamber-domes round the hollow: nine, centres on a circle of radius R about A, at angles
 *  k / 9 * 2π + a0 (k = 0..8, the same angles distant.js always drew them at). Three are caved in (k = 1, 4, 7):
 *  their shells lie round them in heaps. Whole ones stand about `h` tall; the ring is drawn in here to R 30 and
 *  dome radius 7 so there is a way between them. */
export const RING = { R: 30, a0: 0.3, n: 9, r: 7, h: 11, caved: [1, 4, 7] };
export const domeAt = (k) => { const a = k / RING.n * Math.PI * 2 + RING.a0; return { k, a, x: A.x + Math.cos(a) * RING.R, z: A.z + Math.sin(a) * RING.R, caved: RING.caved.includes(k) }; };

/** The spire's top: fallen out of the ring between domes 0 and 1, lying from its broken end near the spire foot
 *  (`base`, radius r0) to its tip out past the ring (`tip`, radius r1). Its top is walked (the top walk); its broken
 *  end stands over the spire floor, a drop he cannot climb back up. */
export const FALLEN = { base: { x: 309.5, z: 43.3, r0: 4.2 }, tip: { x: 340.4, z: 65.5, r1: 1.7 }, sink: 0.35 };

/** The way in from the Descent: off the bend, through a cleft in the ridge, down rough steps to where the Makers'
 *  old road comes out, and on to the rest. `y` is the floor there; between points it is stepped (the ground part
 *  cuts the steps; no step over 0.5). The first two points are the Descent's ground (descent/level/ground.js
 *  adds them to its network); from `cleft` on it is Ahn-Meru's. */
export const WAY_IN = [
  { id: 'turn',        x: 246,   z: 8,    w: 4,   y: -55.5 },  // descent/plan.js LOOP 'turn'
  { id: 'cleft-mouth', x: 250,   z: 12.5, w: 2.2, y: -55.8 },
  { id: 'cleft',       x: 256,   z: 17.5, w: 1.8, y: -58.4 },
  { id: 'cleft-foot',  x: 262,   z: 22,   w: 2.4, y: -61.2 },
  { id: 'road-end',    x: 265,   z: 27,   w: 3.2, y: -61.9 },  // the old road's last laid flags come out here
  { id: 'rest-west',   x: 264.6, z: 33.5, w: 2.6, y: -62.5 },
];

/** The rest area: Brann's dome (ring dome 4, caved). Its floor is level at `y` everywhere within `r` of its centre.
 *  Open to the west (the way in) and the north (the loop out); the east doorway is the shortcut (DOOR). */
export const REST = { x: 270.0, z: 37.5, r: 6.5, y: -62.6 };

/** The loop, in order, out of the rest and round outside the ring to the fallen spire top. */
export const LOOP = [
  { id: 'rest-north', x: 268,   z: 46,   w: 2.5, y: -62.7 },
  { id: 'outer-nw',   x: 266,   z: 58,   w: 3.5, y: -63.4 },
  { id: 'outer-n',    x: 290,   z: 75,   w: 3.5, y: -64.6 },
  { id: 'caved',      x: 315,   z: 64,   w: 4,   y: -65.0 },   // through caved dome 1: in at its north side, out at its east
  { id: 'tip-foot',   x: 341.5, z: 69.5, w: 3,   y: -65.6 },   // the shell heap here goes up onto the fallen top's tip
];

/** The top walk: along the fallen spire top from its tip up to its broken end (heights are the walked surface). */
export const TOP_WALK = [
  { id: 'tip',   x: 339.5, z: 64.9, w: 0.9, y: -62.4 },
  { id: 'mid',   x: 325,   z: 54.4, w: 1.3, y: -60.6 },
  { id: 'break', x: 311.5, z: 44.7, w: 1.6, y: -58.4 },   // the broken end: from here he drops to the spire floor
];

/** The hard fight: the spire floor, a level ring round the spire's foot at `y` from rIn to rOut about A.
 *  One way in (the drop off the fallen top's broken end, north-east), one way out (west, to DOOR). */
export const ARENA = { x: 300, z: 36, rIn: 9.5, rOut: 20, y: -64.0 };

/** Home by the shortcut: west off the spire floor to Brann's dome's east doorway, shut by a dry-laid door that
 *  falls inward only from the spire side. O = (sin yaw, cos yaw) points out of the rest area toward the arena. */
export const SHORTCUT = [{ id: 'arena-west', x: 281.5, z: 36.9, w: 2.2, y: -63.6 }];
export const DOOR = { x: 276.8, z: 37.2, yaw: Math.PI / 2, width: 2.0 };

/** The way on, east: the Makers' road leaves the ring between domes 8 and 0, toward the rows still asleep down
 *  the valley. Drifted with sand, and walked: out to the Clay Pits (meru/level/roadeast.js cuts it), once the Setter is still. */
export const WAY_ON = { x: 333, z: 35, toward: { x: 420, z: 40 } };

/** Ahn-Meru's own ground covers this rectangle, except the Descent's (west of x 272 and more than AHN_CUT from A). */
export const MESH = { x0: 254, x1: 362, z0: -4, z1: 96 };
export const AHN_CUT = 45;   // = descent/level/extent.js AHN.cut
export const ownsGround = (x, z) => x >= MESH.x0 && x <= MESH.x1 && z >= MESH.z0 && z <= MESH.z1 && (x > 272 || Math.hypot(x - A.x, z - A.z) < AHN_CUT);

/** The whole level lies in here. */
export const BOUNDS = { x0: 256, x1: 350, z0: 8, z1: 84 };
