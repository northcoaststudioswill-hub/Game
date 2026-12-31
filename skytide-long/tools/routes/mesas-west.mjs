// From the shelf over the gorge and on to the west island in one flight: two gongs, the middle island, three gongs over the crumbling plates.
import { WESTWARD } from '../../game/src/world/carillon.js';
export default [['go', 1, 62], ['go', 0, 48], ['ring', 0, 14.2, 37.6], ['ring', 0, 15, 30], ['go', 0, 21, { y: 12 }], ['go', 3, 19, { cp: 1 }], ['until', '1', { t: 1 }], ...WESTWARD.map(p => ['ring', ...p]), ['go', -31, 3, { y: 15.5 }]];
