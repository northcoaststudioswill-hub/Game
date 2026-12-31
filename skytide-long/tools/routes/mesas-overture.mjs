// The first ten seconds for whoever throws at once: arch, beach, shelf.
import { OVERTURE } from '../../game/src/world/carillon.js';
export default [['go', -2, 124, { r: 2 }], ...OVERTURE.map(p => ['ring', ...p]), ['ring', 0, 8.9, 84], ['go', 1, 71]];
