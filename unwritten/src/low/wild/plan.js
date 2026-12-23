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
  [628, -36], [650, -54], [676, -66], [712, -69], [744, -80], [770, -86], [788, -72], [795, -48], [780, -26], [769, 0], [765, 20], [774, 42],
  [792, 62], [809, 74], [808, 96], [790, 111], [766, 96], [735, 87], [706, 90], [688, 76], [666, 74], [648, 64], [628, 50], [612, 32], [606, 13],
  [588, 9], [560, 16], [535, 22], [510, 20], [497, 4], [506, -17], [535, -28], [566, -26], [598, -27],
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
