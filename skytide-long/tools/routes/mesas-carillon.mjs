// The carillon in one flight: garden tower, ten gongs, the summit gong, the great bell.
import { CARILLON } from '../../game/src/world/carillon.js';
export default [['go', -29, -19, { cp: 1 }], ['go', -26, -36, { r: 2 }], ['go', -24, -45, { r: .3, done: 'G.player.pos.y > 30', t: 6 }], ['go', -31, -51, { y: 33, r: 2 }], ...CARILLON.map(([x, y, z]) => ['ring', x, y, z]), ['ring', 0, 47.8, -93.5], ['ring', 0, 54.4, -104], ['until', 'B.clear', { t: 70 }]];
