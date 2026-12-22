// Teal's island, laid out once: the props are built from this, the night's stops and rounds are written against it (nights.js),
// and `node tools/isle-check.mjs` says if any of them has come to stand inside another. Offsets from the middle: x east, z south.
// Canon: the only pump house in the valley, north; the vent stack; a gas line off it for four lamps; three tents, the captain's
// with his cadets ranked on a board; their standard at the east end; four cairns behind the pump house; a patron's crate; and
// their board on the south bank, facing the ford. Where each stands is OURS. Two people can pass between any two of them.
export const ISLAND = {
  stack: [0, 0], stackR: 2.2, stair: [2.75, 0.25], riser: [-2.19, 1.2, -1.07],           // the foot of it, and where the keeper's stair comes down
  pump: [-5.3, -3.0, 0.5],                                    // and the way its door looks
  tents: [[-8.5, 1.3, 1.2], [5.3, -4.0, -0.5], [6.5, 3.7, -0.9]],   // the captain's; hers with the letter; and one more
  stand: [9.5, -0.4], crate: [8.7, -3.7],
  cairns: [[-3.9, -5.7, 0.7, 1], [-2.7, -5.95, 2.0, 0.85], [-1.5, -5.6, 1.1, 0.9], [-3.2, -6.75, 2.9, 0.8]],
  lamps: [[-6.9, -0.4], [3.5, 2.0], [7.7, 0.5], [-8.0, -3.4]],
  cook: [3.8, 6.0], rank: [-6.9, 3.5, 0.55], board: [6.7, 15.0, -0.5],
  // thirty cadets asleep: three tents do not hold thirty. The rest lie in the open, off the paths, on the nights he comes
  beds: [[-8.9, -0.9, 1.5], [-9.2, 4.3, 0.5], [-6.9, 5.8, 0.9], [-4.4, 6.75, 0.15], [9.4, 4.4, 0.7], [6.4, 6.5, 1.1], [2.4, -6.2, 1.35], [8.2, -5.5, 0.9], [10.9, 1.6, 0.1], [-6.9, -5.4, 0.4]],
  paths: [[2.8, 8.4, 0.6, 4.4], [0.6, 4.4, -3.4, 1.6], [0.6, 4.4, 4.2, 2.8], [-3.4, 1.6, -4.4, -1.4], [-4.4, -1.4, -2.4, -4.4], [-3.4, 1.6, -6.0, 2.2], [4.2, 2.8, 3.9, -1.4], [3.9, -1.4, 8.6, -0.6, 0.7], [3.9, -1.4, -0.4, -4.3], [-0.4, -4.3, -2.4, -4.4], [8.6, -0.6, 8.0, -2.9], [4.2, 2.8, 4.6, 5.0], [0, 0, 0, 0, 2.6]],
};
// what a man walks into, as circles [x, z, radius]; a fourth value marks what is too low to hide behind
export const turn = ([x, z, a], lx, lz) => [x + Math.cos(a) * lx + Math.sin(a) * lz, z - Math.sin(a) * lx + Math.cos(a) * lz];
export const pumpSolids = (p) => [[-0.55, -0.35, 0.8], [0.55, -0.35, 0.8], [-0.6, 0.35, 0.7], [0.6, 0.35, 0.7], [1.55, 0.05, 0.3], [1.55, 0.55, 0.3]].map(([x, z, r]) => [...turn(p, x, z), r]);
export const tentSolids = (t) => [[-0.62, -0.62, 0.72], [0.62, -0.62, 0.72], [-0.62, 0.62, 0.72], [0.62, 0.62, 0.72], [0, 0, 1.0]].map(([x, z, r]) => [...turn(t, x, z), r]);
export function islandSolids(L = ISLAND) {
  const S = [], put = (p, r, low) => S.push(low ? [p[0], p[1], r, 1] : [p[0], p[1], r]);
  put(L.stack, L.stackR); put(L.stair, 0.5); put(L.riser, 0.2, 1);
  S.push(...pumpSolids(L.pump));
  for (const t of L.tents) { S.push(...tentSolids(t)); for (const z of [-2.0, 2.0]) put(turn(t, 0, z), 0.12, 1); }
  put(L.stand, 0.25); put(L.crate, 0.5, 1); for (const [x, z, , s] of L.cairns) put([x, z], 0.42 * s, 1);
  for (const l of L.lamps) put(l, 0.14, 1);
  put(L.cook, 0.42, 1); for (const [x, z, lx, lz] of [[-0.95, 0.35, 0.3, 0.42], [0.1, -1.0, 0.5, 0.05]]) for (const k of [-0.7, 0, 0.7]) put([L.cook[0] + x + lx * k, L.cook[1] + z + lz * k], 0.17, 1); for (const s of [-0.75, 0, 0.75]) { put(turn(L.rank, s * 0.7, 0), 0.2, 1); put(turn(L.board, s * 1.2, 0), 0.25, 1); }
  return S;
}
export const bedSolids = (L = ISLAND) => L.beds.flatMap(b => [-0.5, 0.05, 0.6].map(z => { const p = turn(b, 0, z); return [p[0], p[1], 0.34, 1]; }));
