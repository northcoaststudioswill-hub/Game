// What this land was used for, before (traces.js): where each trace lies, by hand. No THREE in here. All of it is kept
// off the roads, the places, what lies past the Blank's last line (nothing was ever laid there), the drays' round, the screeds' levels and the big rock (tools/checks/low-forms.mjs).
//
//   WALLS    field walls of picked stones, tumbled: points [x, z]; gates: how far along (0..1) there was a way through
//   HOLES    a line of posts long gone: the holes, and the stones that packed them; stump: the one still in its hole
//   GUTTER   the stone gutter that took water to the fields in the north-east, and its trough. The road was laid over its head
//   HEAPS    what came out of the kiln wrong: [x, z, r, height]. The sherds lie thick round them (scatter.js)
//   LINES    a mason's line on its pegs, set out for a wall that was not begun (pegs.js): [x0, z0, x1, z1]

export const WALLS = [
  { pts: [[608, -72], [592, -78], [572, -77], [553, -82], [534, -89], [520, -90]], gates: [0.62], h: 0.62 },
  { pts: [[501, 47], [511, 47], [524, 56], [535, 71]], gates: [0.34], h: 0.56 },
  { pts: [[794, -84], [811, -80], [830, -78], [848, -80], [862, -76]], gates: [0.36], h: 0.66 },
  { pts: [[812, 172], [826, 175], [842, 184], [858, 184]], gates: [0.5], h: 0.55 },
  { pts: [[812, 196], [828, 204], [846, 206], [862, 215]], gates: [], h: 0.5 },
];
export const HOLES = [
  { a: [647, -49], b: [628, -84], n: 14, stump: 9 },
  { a: [816, 181], b: [850, 196], n: 13, stump: 4 },
];
export const GUTTER = [[798, -67], [803, -72], [812, -73], [828, -71], [845, -74]];
export const HEAPS = [[745, 25.5, 4.2, 1.35], [790, 79, 5.4, 1.9], [781.5, 66.5, 3.4, 1.15], [822.5, 101, 3.8, 1.25]];
export const LINES = [[677, 20, 693, 32], [534, 43, 548, 53]];
/** The one cup that came right: on the east side of the second heap, near its top; up: how high over the land. The trough's middle. */
export const CUP = { x: 792.1, z: 79.5, up: 1.62 };
export const GUTTER_END = { x: 846.1, z: -74.2 };
