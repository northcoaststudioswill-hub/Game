import { climb } from './cathedral.mjs';
export default [
  ['go', -6, -11, { y: 11, cp: 1 }], ['go', -10, -13, { y: 11 }], ['go', -18, -13, { y: 13.2 }], ['go', -23, -13, { y: 14.4 }], ['ring', -27, 18.4, -13], ['go', -33, -13, { y: 22.4, r: .6, done: 'G.game.stats.relics[0]', t: 8 }], ['wait', .6],
  ['go', -25, -13, { r: 2, t: 6 }], ['go', -18, -13, { y: 13.2 }], ['go', -9, -13, { y: 11, cp: 1 }], ['go', -6, -17.4, { y: 11, r: .8 }], ['go', -5, -29, { y: 6, drop: 40, r: .4, done: 'G.game.stats.relics[1]', t: 8 }], ['go', -3, -28, { r: .1, t: 6, done: 'G.player.pos.y > 9' }], ['go', -7, -14, { y: 11, r: 2.4 }],
];
