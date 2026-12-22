// House Violet's camp, laid out once: the props are built from this, the days' stops and people stand against it (main.js, nights.js),
// and `node tools/camp-check.mjs` says if any of them has come to stand inside another. x east, z south.
// Canon: a fire ring of nine stones, a cut woodpile walked past for three days, a pump house south-west of the fire, two cairns, the
// standard, the Assayers' board and their cache, a tent with a campaign chest, a tent with a child's slate, the stores under an
// oilcloth beside the woodpile. Where each stands is OURS, and so are the three tents behind: two do not hold forty.
import { tentSolids, pumpSolids, turn } from './isle.js';
export const CAMP = {
  fire: [3.3, 9.6],
  tents: [[0.7, 12.9, 2.47], [6.0, 13.2, -2.5]],                       // the chest's, and the slate's: doors to the fire
  behind: [[-2.7, 16.4, 2.75], [2.7, 17.4, 3.1], [8.3, 17.0, -2.75]],
  board: [6.2, 7.6, -0.5], wood: [8.8, 6.4, 0.5], stores: [7.35, 5.6, 0.25], pack: [0.75, 7.0, 0.6],
  pump: [-6.4, 10.8, 1.26], cairns: [[-3.2, 3.6], [-1.9, 4.3]], stand: [7.6, 11.2], cache: [-9.5, 6.5, 0.9],
};
export function campSolids(L = CAMP) {
  const S = [], put = (p, r, low) => S.push(low ? [p[0], p[1], r, 1] : [p[0], p[1], r]);
  for (const t of [...L.tents, ...L.behind]) for (const s of tentSolids(t)) S.push(s);
  for (const s of pumpSolids(L.pump)) S.push(s);
  for (const x of [-0.8, -0.27, 0.27, 0.8]) put(turn(L.board, x, 0), 0.32);
  for (const x of [-0.35, 0.35]) for (const z of [-0.4, 0.4]) put(turn(L.wood, x, z), 0.42);
  for (const x of [-0.35, 0.35]) put(turn(L.stores, x, 0), 0.38, 1);
  put(L.cairns[0], 0.46); put(L.cairns[1], 0.38); put(L.stand, 0.2, 1); put(L.cache, 0.55); put(L.fire, 0.45, 1);
  return S;
}
// where nothing grows: under a groundsheet, under the stores
// and at a door, where boots go
const foot = [...CAMP.tents.map(t => [t, 1.36, 1.95]), ...CAMP.behind.map(t => [t, 1.36, 1.28])].concat([[CAMP.pump, 1.0, 1.75], [CAMP.stores, 0.72, 0.5], [CAMP.pack, 0.25, 0.25], [CAMP.wood, 0.7, 0.68], [CAMP.cache, 0.45, 0.45], ...CAMP.cairns.map(c => [[...c, 0], 0.32, 0.32])]);
export const campBare = (x, z, m = 0) => foot.some(([[a, b, r], w, d]) => { const dx = x - a, dz = z - b, c = Math.cos(r), s = Math.sin(r); return Math.abs(dx * c - dz * s) < w + m && Math.abs(dx * s + dz * c) < d + m; });
// The wood line, where the firewood is (the words): what the camp's pile was cut from. Stumps, one trunk half sawn into lengths, a
// short stack nobody carried. And at the bend, a drowned tree the river left where it turns. Round the edge of the fights, not in them. OURS.
export const FELLED = { stumps: [[31.7, 14.4, 0.3], [29.4, 17.7, 0.36], [33.0, 10.6, 0.27], [25.4, 19.1, 0.31], [32.9, 17.6, 0.24]], trunk: [27.6, 20.4, 0.32], stack: [31.6, 12.2, -0.9], drift: [21.9, -5.7, 0.2] };
export const fellBare = (x, z, m = 0) => FELLED.stumps.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + m) || [[FELLED.trunk, 3.2], [FELLED.stack, 0.7], [FELLED.drift, 2.6]].some(([[a, b, r], L]) => { const dx = x - a, dz = z - b; return Math.abs(dx * Math.cos(r) - dz * Math.sin(r)) < L + m && Math.abs(dx * Math.sin(r) + dz * Math.cos(r)) < 0.4 + m; });
