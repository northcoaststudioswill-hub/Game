// Eleven ship's bells in one flight: buried hull to anchor island.
import { SHIPBELLS } from '../../game/src/world/carillon.js';
export default [['go', -131, 0, { r: 2 }], ...SHIPBELLS.map(([x, y, z]) => ['ring', x, y, z]), ['go', -37, 3.5, { cp: 1 }]];
