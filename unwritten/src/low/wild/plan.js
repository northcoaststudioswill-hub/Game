// Where the Low Country's lives keep (low/wild.js). Plain numbers, no THREE: the map, the tests and whoever puts
// rock between the places may read it.
//
//   ROUTE    the drays' round: a closed line past every place, outside every SITES circle. Two herds go round it.
//            It wants about 2.5 m clear either side; where something stands on it they edge round (drays.js).
//   HAUNTS   the screeds' levels: ground they have scraped flat and keep so. Nobody else goes there.
//   BEATS    the stretches of road the whisks sweep.      FLOCKS   where the riddles sift.
//   WIND     the way the wind blows here: out of the west (the dunes are combed by it: low/height.js).

import { SITES } from './../plan.js';

export const WIND = { x: 0.97, z: 0.243 };

export const ROUTE = [
  [629, -32], [646, -58], [675, -74], [709, -74], [754, -79], [770, -78], [787, -67], [790, -52], [781, -35], [771, -1], [767, 12], [770, 35],
  [797, 69], [805, 81], [809, 104], [794, 112], [767, 95], [733, 92], [706, 95], [686, 72], [667, 72], [655, 67], [628, 51], [617, 42],
  [603, 13], [588, 6], [562, 16], [540, 21], [528, 10], [524, 0], [527, -10], [540, -27], [564, -30], [593, -37],
];
/** Where the herds stand a while, as they did when there was someone to unload them: the points of ROUTE nearest the places. */
export const STOPS = [[676, -66], [766, 12], [790, 111], [688, 76], [628, 50], [606, 13]];

export const HAUNTS = [{ x: 735, z: -30 }, { x: 745, z: 50 }, { x: 515, z: -85 }, { x: 870, z: 135 }];
export const LEVEL_R = 13;

/** road: plan.js ROADS id; near [x, z]: the beat's middle is the road's nearest point to it. */
export const BEATS = [
  { road: 'long', near: [520, 23], n: 3 }, { road: 'long', near: [596, 6], n: 2 }, { road: 'blank', near: [664, -45], n: 3 },
  { road: 'kiln', near: [728, 6], n: 3 }, { road: 'town', near: [676, 56], n: 3 }, { road: 'hill', near: [806, 78], n: 2 }, { road: 'rows', near: [634, 36], n: 2 },
];
export const FLOCKS = [[588, -58], [700, -30], [656, 98], [826, -76], [782, 78]];

/** Metres out from the nearest place's own ground (below 0 inside one). */
export function siteOut(x, z) { let b = 1e9; for (const k in SITES) { const s = SITES[k], d = Math.hypot(x - s.x, z - s.z) - s.r; if (d < b) b = d; } return b; }
/** Metres out from the nearest screed's level (below 0 on it). */
export function levelOut(x, z) { let b = 1e9; for (const h of HAUNTS) { const d = Math.hypot(x - h.x, z - h.z) - LEVEL_R; if (d < b) b = d; } return b; }
