// map.js (doyle): where everything is, as data. The ferry never moves: x -15..15, z 0 (bow, the ramp) to 66 (stern). The beach is z < -10.
import { groundAt as ground } from './world-ground.js';
import { G } from './state.js';

export const DECK = 2, BRIDGE = 5.2;
export const HULL = { x: 15, z0: 0, z1: 66, gaps: [27, 51] };
/** The Captain doesn't fit through his own door any more. He stands at the foot of the wheelhouse stairs, and his fight is the after deck. */
export const BOSS = { x: 0, z: 46.4, yaw: Math.PI, area: { x0: -13.6, x1: 13.6, z0: 32, z1: 53.4 } };
export const PLOTS = [{ n: 14, x: 9, z: 9 }, { n: 7, x: -9, z: 9 }, { n: 9, x: -9, z: 21 }, { n: 3, x: 9, z: 21 }, { n: 21, x: -9, z: 33 }, { n: 11, x: 9, z: 33 }, { n: 16, x: -9, z: 45 }, { n: 28, x: 9, z: 45 }];
export const bayAt = (x, z) => PLOTS.find((p) => Math.abs(x - p.x) <= 4.5 && Math.abs(z - p.z) <= 4.5) || null;
export const CORD = { x: 0, y: BRIDGE + 2.2, z: 60 };
export const SPAWN = { x: 3, z: -46, yaw: 0 };                       // on the beach, facing the ferry
export const POI = { shore: { name: 'The beach', ...SPAWN, r: 14 }, boat: { name: 'The ferry', x: 0, z: 30, r: 34 }, bridge: { name: 'Wheelhouse', x: 0, z: 58, r: 6 } };
export const SITES = PLOTS.map((p) => ({ plot: p.n, x: p.x, z: p.z })), PLACES = [];
export const STOPS = ['fair', 'caravans', 'yard', 'hotel'];

/** Height of the ferry under x,z, or -99 */
export function deckAt(x, z) {
  if (z < 0) return z >= -10 && Math.abs(x) <= 4.5 && G.trip.ramp > .5 ? DECK + z * .15 : -99;
  if (z > HULL.z1 || Math.abs(x) > HULL.x) return -99;
  if (Math.abs(x) <= 6 && z >= 54 && z <= 63) return BRIDGE;
  if (Math.abs(x) <= 3 && z >= 48 && z < 54) return DECK + (z - 48) / 6 * (BRIDGE - DECK);
  return DECK;
}
export const onBeam = () => false;
/** Shut while the ramp is up. voyage.js adds and removes it. */
export const GATE = { x: 0, z: -.25, hx: 4.6, hz: .3, y0: 0, y1: 5 };
export function mapSolids() {
  const out = [], rail = (z0, z1) => { for (const s of [-1, 1]) out.push({ x: s * 14.2, z: (z0 + z1) / 2, hx: .2, hz: (z1 - z0) / 2, y0: 0, y1: 3, rail: true }); };
  rail(0, 25.5); rail(28.5, 49.5); rail(52.5, 66);
  for (const s of [-1, 1]) { out.push({ x: s * 9.6, z: -.1, hx: 5, hz: .25, y0: 0, y1: 3.2, rail: true }); out.push({ x: s * 6, z: 58.5, hx: .2, hz: 4.6, y0: BRIDGE - 1, y1: BRIDGE + 2.8 }, { x: s * 3.8, z: 54, hx: 2.3, hz: .2, y0: BRIDGE - 1, y1: BRIDGE + 2.8 }, { x: s * 3.15, z: 51, hx: .12, hz: 3, y0: DECK, y1: 3.2, rail: true }); }
  out.push({ x: 0, z: 63, hx: 6, hz: .2, y0: BRIDGE - 1, y1: BRIDGE + 2.8 }, { x: 0, z: 65.8, hx: 14.4, hz: .25, y0: 0, y1: 3, rail: true });
  return out;
}

// ---------- what lies about on the beach. Filled again for every stop by dress(), read by actions.js
export const NODES = [], LOOT = [], GUARDS = [], CRITTERS = [], ANIMALS = [];
const MIX = {   // how many of each, per place
  fair: { trunk: 15, rock: 5, scrapore: 6, barrel: 12, fibre: 12 }, caravans: { trunk: 24, rock: 7, scrapore: 3, barrel: 7, fibre: 16 },
  yard: { trunk: 8, rock: 6, scrapore: 14, barrel: 20, fibre: 6 }, hotel: { trunk: 14, rock: 12, scrapore: 7, barrel: 9, fibre: 9 },
};
const LOOTS = { fair: [['fair', 5], ['road', 2]], caravans: [['camp', 6], ['drift', 2]], yard: [['road', 5], ['lobby', 3]], hotel: [['lobby', 3], ['casino', 3], ['room', 3], ['vault', 1]] };
/** Lay out stop n. solids and spots come from stops.js when it has them. */
export function dress(n, place, solids = [], spots = null) {
  let sd = 1107 + n * 7919; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, tag = 's' + n; NODES.length = LOOT.length = GUARDS.length = CRITTERS.length = ANIMALS.length = 0;
  const hit = (x, z, r) => solids.some((s) => s.r ? Math.hypot(x - s.x, z - s.z) < s.r + r : Math.hypot(x - s.x, z - s.z) < Math.hypot(s.hx, s.hz) + r), free = (x, z, r, gap) => ground(x, z) > .25 && !(Math.abs(x) < 9 && z > -34) && !hit(x, z, r) && NODES.every((q) => Math.hypot(q.x - x, q.z - z) > gap);
  const put = (kind, x, z, scale = 1) => NODES.push({ id: tag + 'n' + NODES.length, kind, x: +x.toFixed(2), z: +z.toFixed(2), yaw: +(R() * 6.28).toFixed(2), scale: +scale.toFixed(2) });
  put('trunk', 9.5, -24, 1.05); put('fibre', 7, -20); put('barrel', -9.5, -22); put('trunk', -11, -31); put('rock', 12, -33, .9);   // always something by the ramp
  for (const kind in MIX[place]) for (let i = 0, g = 0; i < MIX[place][kind] && g < 600; g++) { const x = (R() - .5) * 128, z = -18 - Math.pow(R(), .8) * 108; if (free(x, z, 1.2, kind === 'fibre' ? 1.8 : 3)) { put(kind, x, z, .85 + R() * .4); i++; } }
  if (spots) for (const s of spots) LOOT.push({ id: tag + 'L' + LOOT.length, yaw: R() * 6, ...s });
  else for (const [table, k] of LOOTS[place]) for (let i = 0, g = 0; i < k && g < 200; g++) { const a = R() * 6.28, d = table === 'vault' ? 6 : 10 + R() * 34, x = Math.sin(a) * d, z = -75 + Math.cos(a) * d; if (free(x, z, 1, 2) && LOOT.every((q) => Math.hypot(q.x - x, q.z - z) > 4)) { LOOT.push({ id: tag + 'L' + LOOT.length, x, z, yaw: R() * 6, table }); i++; } }
  const spot = (r0, r1) => { for (let g = 0; g < 80; g++) { const a = R() * 6.28, d = r0 + R() * (r1 - r0), x = Math.sin(a) * d, z = -78 + Math.cos(a) * d * .8; if (free(x, z, 1.2, 1.5) && z < -40) return { x, z }; } return { x: 20, z: -70 }; };
  const arms = { fair: ['spear', 'cutter'], caravans: [], yard: ['cutter', 'pipegun', 'maul'], hotel: ['cutter', 'spear', 'pipegun', 'cutter', 'maul'] }[place]; arms.forEach((weapon, i) => { const s = spot(4, 20), q = spot(4, 20); GUARDS.push({ id: tag + 'g' + i, ...s, yaw: R() * 6, weapon, patrol: i % 2 ? null : [s, q] }); });
  for (let i = 0; i < (place === 'caravans' ? 5 : 3); i++) CRITTERS.push({ ...spot(24, 54), weak: i === 0 }); for (let i = 0; i < 2; i++) ANIMALS.push(spot(26, 56));
}
dress(0, 'fair');
