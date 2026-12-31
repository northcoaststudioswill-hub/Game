/* WORLD / STREET: Ferry Street, all of it, from the map.
     makeStreet(map)  ->  { parts, tris, hash }     see mesh.js. No THREE and no page, so tools and Node tests can have the street too
       part = { group: 'street' | 'tonight', kind, chunk, lod: 0 always | 1 not on a phone, moves, position, normal, color, tone, index }
       moves: what makes this piece a piece by itself: 'lamp:id' (shines with that lamp), 'neon:id', 'door:id', 'ladder:id', 'thing:id'
     EXTRA_SOLIDS     thin things a body should not walk through: they stop feet and nothing else (open: they never block a line of sight), so every proof
                      the puzzle designer has made about who could see whom stays exactly as it was
     SCENERY_LAMPS    lights the map does not have, because nothing in the evening turns on them. They count for the picture and never for world.lit() */
import { Mesher } from './mesh.js';
import { road } from './road.js';
import { north } from './north.js';
import { south, CLOCK } from './south.js';
import { alley } from './alley.js';
import { roof } from './roof.js';
import { city } from './city.js';
import { THINGS } from './things.js';
export { CLOCK, THINGS };

export const SCENERY_LAMPS = [
  { id: 'lethe_in', kind: 'bulb', scenery: true, at: [-10.5, 2.5, 12.95], aim: [-10.5, 0.9, 14.6], power: 26, range: 9, angle: 78, color: '#ffdca0' },
  { id: 'kitchen', kind: 'bulb', scenery: true, on: false, at: [-4.1, 2.1, 16.35], aim: [-3.2, 0.6, 16.45], power: 6, range: 6, angle: 78, color: '#ffe2b0' }
];
const post = (id, x, y, z, w, h, d = w, o = {}) => ({ id, at: [x, y, z], size: [w, h, d], open: true, walk: false, hidden: true, ...o });
export const EXTRA_SOLIDS = [
  post('lamp_post', 17.4, 0.15, 0.62, 0.3, 4), post('tram_post', -19.3, 0.15, 1.75, 0.12, 3), post('bollard_w', -3.05, 0.15, 9.32, 0.22, 0.95), post('bollard_e', 3, 0.15, 9.32, 0.22, 0.95), post('hydrant', -12.4, 0.15, 9.6, 0.32, 0.8),
  post('spoil_a', -28.5, 0, 3.1, 1.7, 0.6, 1.4), post('spoil_b', -28.6, 0, 8.2, 1.5, 0.5, 1.1), post('barrier', -27.35, 0, 3, 0.4, 1, 2), post('ice_crate', -13.35, 0.15, 0.95, 0.7, 0.45, 0.5, { walk: true }), post('mattress', 2.58, 0, 34.1, 0.34, 1.75, 1.5),
  post('roof_case', 14.7, 6.4, 19.75, 0.5, 0.34, 0.42, { walk: true }), post('roof_case_b', 14.25, 6.4, 19.2, 0.5, 0.42, 0.42, { walk: true }), post('roof_chair', 11, 6.4, 13.6, 0.42, 0.9), post('loft', 16.4, 6.4, 27.6, 2.5, 1.6, 1), post('line_a', 11.4, 6.4, 29.6, 0.12, 2.1), post('line_b', 11.6, 6.4, 35.6, 0.12, 2.1),
  post('vent_a', 4.4, 6.4, 14.6, 0.2, 0.8), post('vent_b', 12.6, 6.4, 15.3, 0.2, 1), post('vent_c', 5.2, 6.4, 24.6, 0.2, 0.9), post('vent_d', 13.6, 6.4, 32.6, 0.2, 0.8)
];
/* what is too big to see through. A thing and the solid of the same name come and go together (world/index.js), and it is in nobody's line of sight that night: it was not there */
export const BIG_SOLIDS = [post('long_car', 26.75, 0, 8.02, 5.2, 1.6, 1.62, { open: false })];
export function makeStreet(map) {
  const m = new Mesher(); road(m, map); north(m); south(m); alley(m); roof(m); city(m);
  for (const t of map.things || []) if (THINGS[t.id]) m.set({ group: 'tonight', chunk: 'things', moves: 'thing:' + t.id }, () => m.at(t.at[0], t.at[1], t.at[2], 0, () => THINGS[t.id](m)));
  return m.finish();
}
