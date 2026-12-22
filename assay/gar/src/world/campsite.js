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
const foot = [...CAMP.tents.map(t => [t, 1.36, 1.95]), ...CAMP.behind.map(t => [t, 1.36, 1.28])].concat([[CAMP.pump, 1.0, 1.75], [CAMP.stores, 0.72, 0.5], [CAMP.pack, 0.25, 0.25]]);
export const campBare = (x, z, m = 0) => foot.some(([[a, b, r], w, d]) => { const dx = x - a, dz = z - b, c = Math.cos(r), s = Math.sin(r); return Math.abs(dx * c - dz * s) < w + m && Math.abs(dx * s + dz * c) < d + m; });
