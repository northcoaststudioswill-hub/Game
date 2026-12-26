// Must match ledge() in game/src/world/levels/cathedral.js
const CZ = -70, W = 13, F = CZ + W, Bk = CZ - W, at = (p, d = 4.5) => { const s = Math.floor(p), f = 11 - 22 * (p - s), q = W - 1 - d / 2; return s === 0 ? [f, F - 1 - d / 2] : s === 1 ? [-q, CZ + f] : s === 2 ? [-f, Bk + 1 + d / 2] : [q, CZ - f]; };
const L = (p, y, o = {}) => { const [x, z] = at(p, o.d); return ['go', +x.toFixed(2), +z.toFixed(2), { y, r: 1.3, ...o }]; };
// The route bot is about travel: it breaks the foes of a fight by command, wave by wave. The fights themselves are tested by test-fight.mjs.
const CLEAR = id => ['until', `(() => { const f = [...G.combat.encounters].find(e => e.id === '${id}'); for (const e of f.foes) if (!e.ctl.dead) e.ctl.smash(); return f.state === 'clear'; })()`, { t: 12 }];
export const climb = [
  ['go', 6, CZ + 6, { y: 8, cp: 1 }], ['ring', 0, 12.4, CZ, { shot: 1 }], ['go', -5, CZ + 6, { y: 8 }], L(1.15, 10.3), L(1.5, 12.6), L(1.85, 14.9), L(2.17, 17), L(2.5, 19), L(2.83, 21.1), L(3.2, 23.2, { shot: 1 }), L(3.62, 25.4), L(3.7, 25.4, { cp: 1 }),
  ['ring', 4.5, 28.6, -65], ['ring', -2.8, 31, -66.5], L(1.3, 31.4), L(1.72, 33.4), ['go', -2, -76, { r: 1.5, t: 6, done: 'G.player.grounded && Math.abs(G.player.pos.x) < 5.4 && G.player.pos.y > 33 && G.player.stateTime > .05' }], L(3.12, 37), L(3.5, 39.2), L(3.86, 41.2), L(.3, 43, { cp: 1, shot: 1 }),
  ['ring', 5, 46.8, -64.5], ['ring', -1.5, 50, -63], ['ring', -6.5, 53.2, -68.5], ['ring', -2, 56.4, -75, { shot: 1 }], ['ring', 5, 59.6, -74], L(3.3, 60), L(3.4, 60, { cp: 1, shot: 1 }),
  L(3.78, 61.2), L(.2, 63.2), L(.6, 65.4), L(1.05, 67.7), L(1.5, 70, { shot: 1 }), ['ring', -6, 72.6, -76], ['ring', .5, 74.2, -77.5], L(2.86, 74, { r: 1.8 }), L(3.35, 75.6), L(3.42, 75.6, { cp: 1 }),
  L(3.8, 77.2), L(.14, 79), L(.46, 80.9), L(.82, 82.7), L(1.25, 84.8), ['go', -9, Bk + 3.4, { y: 86 }], ['go', -6, Bk + 3.4, { y: 86, cp: 1 }],
];
// the sponge on every floor: [x, z, y, out above y, step to go on with]
export const rescue = [[-4, -74.5, 8, 14.6, 40], [-4.6, -72.6, 24.7, 32.5, 49], [2.2, -62.4, 59.2, 64.5, 64], [3, -63.2, 74.8, 80.5, 74]];
export default [
  ['go', 2, 118], ['go', 5, 108], ['go', 6, 101, { y: 4.6 }], ['go', 6, 92, { cp: 1 }], ['go', 0, 84], ['go', 0, 74], ['go', 0, 60, { shot: 1 }], CLEAR('yard'), ['wait', 1.6],
  ['go', 2, 46, { cp: 1 }], ['go', -6, 38, { y: 6.4 }], ['go', -11.5, 34, { y: 8.8 }], ['go', -12, 29.2, { y: 11.2 }], ['ring', -4.4, 16.4, 32], ['ring', 3, 19.4, 32], ['go', 0, 27.2, { y: 19.6, r: 1.4 }], ['go', 4, 22, { y: 18.6, cp: 1, shot: 1 }],
  ['go', 0, 19.6, { y: 18.6 }], ['go', 0, 11, { y: 13.6, r: 2 }], ['ring', 4.6, 16.6, 6.4], ['go', 0, 0, { y: 13.9, r: 2, shot: 1 }], ['go', -5, -10.5, { y: 11, cp: 1, shot: 1 }], ['go', -4, -15, { y: 11 }], ['ring', -.5, 14.6, -19], ['ring', 5.2, 16.4, -21.5], ['go', 10, -23, { y: 16 }], ['go', 9, -31, { y: 16 }], ['ring', 5, 14, -36], ['go', 6, -44, { y: 8 }], ['go', 8, -45, { y: 8, cp: 1 }], ['go', 0, -48, { y: 8 }], ['wait', .4],
  CLEAR('dais'), ['wait', 1.8], ['go', 0, -58, { y: 8 }], ...climb,
  ['go', 7, Bk + 3.4, { y: 86 }], ['go', W - 3, CZ - 3, { y: 86 }], ['ring', W - 5, 90.4, CZ + 2], ['ring', 0, 97.8, CZ, { shot: 1 }], ['until', 'B.clear', { t: 70 }],
];
