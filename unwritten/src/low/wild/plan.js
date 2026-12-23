// Where the Low Country's lives keep (low/wild.js). Plain numbers, no THREE: the map, the tests and whoever puts
// rock between the places may read it.
//
//   ROUTE    the drays' round: a closed line past every place, outside every SITES circle. Two herds go round it.
//            It goes through the arch on the long road and over the dry bed where the roads cross it (forms/plan.js).
//            It wants about 2.5 m clear either side; where something stands on it they edge round (drays.js).
//   HAUNTS   the screeds' levels: ground they have scraped flat and keep so. Nobody else goes there.
//   BEATS    the stretches of road the whisks sweep.      FLOCKS   where the riddles sift.
//   WIND     the way the wind blows here: out of the west (the dunes are combed by it: low/height.js).

import { SITES } from './../plan.js';

export const WIND = { x: 0.97, z: 0.243 };

export const ROUTE = [
  [635, -22], [645, -39], [656, -65], [683, -72], [704, -62], [737, -57], [768, -73], [788, -66], [791, -48], [783, -29], [775, 0], [773, 23],
  [783, 36], [797, 52], [802, 72], [810, 101], [797, 111], [774, 96], [727, 92], [694, 84], [681, 70], [676, 66], [668, 55], [654, 50],
  [644, 38], [621, 31], [607, 14], [590, 6], [578, 8], [561, 16], [547, 21], [533, 23], [519, 15], [517, 1], [525, -9], [543, -17],
  [561, -19], [589, -19], [610, -20],
];
/** Where the herds stand a while, as they did when there was someone to unload them: the points of ROUTE nearest the places. */
export const STOPS = [[683, -72], [783, -29], [810, 101], [676, 66], [621, 31], [590, 6]];

export const HAUNTS = [{ x: 742, z: -10 }, { x: 522, z: -45 }, { x: 707, z: 65 }, { x: 857, z: 160 }];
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
