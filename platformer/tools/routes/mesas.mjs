// Must match the spiral formula in game/src/world/levels/mesas.js
const c01 = x => Math.min(1, Math.max(0, x)), R = y => 24 * (.94 + .2 * c01((44 - y) / 28) ** 2 + .02) + 2.1, P = (deg, y, o = 0) => { const a = deg * Math.PI / 180, r = R(y) + o; return [+(Math.cos(a) * r).toFixed(1), +(-100 + Math.sin(a) * r).toFixed(1), y]; };
const go = (deg, y, o = {}) => { const p = P(deg, y, o.off); return ['go', p[0], p[1], { y, r: 1.6, ...o }]; }, drift = (deg, y) => { const p = P(deg, y, 2.2); return ['ring', p[0], y, p[1]]; };
const rv = (deg, o, top, step) => { const p = P(deg, 30, o); return [p[0], p[1], 24, top - 2, step]; };
export const rescue = [rv(-15, 4.6, 36.5, 29), rv(-122, 5, 42.5, 36)];
export default [
  ['go', 0, 108], ['go', 0, 94], ['ring', 0, 8.9, 84], ['go', 1, 71], ['go', 4, 68.5, { cp: 1 }], ['go', 0, 48],
  ['ring', 0, 14.2, 37.6], ['ring', 0, 15, 30], ['go', 0, 21, { y: 12 }], ['go', 3, 19, { cp: 1 }], ['go', -6, 16.5],
  ['go', -12.6, 14.6, { r: 1.6 }], ['go', -18.6, 11, { r: 1.6 }], ['go', -24.4, 6.8, { r: 1.6 }], ['go', -30, 3, { cp: 1 }], ['slam', -34, -4.6], ['go', -34, -4.6, { done: 'G.player.pos.y > 37', r: .1, t: 14 }], ['go', -33, -14, { r: 2 }],
  ['go', -36, -15, { cp: 1 }], ['go', -16, -44, { r: 2 }], ['go', 3, -58, { r: 2 }], ['go', 4, -68, { r: 2 }],
  go(76, 25), go(60, 26.3), go(40, 27.6), go(25, 28.7), ['until', '(G.world.time / 7 % 1) < .04', { t: 8 }], ['go', ...P(12, 29.6).slice(0, 2), { y: 29.6, r: 1.4 }], ['until', '(G.world.time / 7 % 1) > .5', { t: 8 }], go(-22, 32.4), go(-26, 33, { cp: 1, off: -.8 }), go(-45, 34), go(-69, 35.2),
  drift(-85, 38), drift(-101, 39.2), drift(-117, 40.2), go(-133, 37.8), go(-136, 38.2, { cp: 1, off: -.8 }), go(-155, 38.6), go(-175, 39.2), go(-195, 39.9), go(-215, 40.6), go(-230, 41), go(-243, 41.6, { done: 'G.player.pos.y > 45', r: .1, off: -.3 }),
  ['go', -8, -88, { y: 44, r: 2 }], ['go', 0, -86, { y: 44 }], ['ring', 0, 47.8, -93.5], ['ring', 0, 54.4, -104], ['until', 'B.clear', { t: 70 }],
];
