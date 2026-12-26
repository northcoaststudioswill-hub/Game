// whitcomb. Data behind map.js. The one hand-made map, as data. Metres, x east, z south, camera looks north. No imports, no logic beyond lookups.
// The Tether (a fallen elevator cable) and the hull walls fold the walk; five doors, each opening only from its far side, unfold it.
// Solids are all one of two shapes: segment with half-thickness w  {x1,z1,x2,z2,w,h,kind}   circle {x,z,r,h,kind}
// kind: rim | tether | hull | ring (arena wall) | shard (broken dish) | rock | mast (antenna base) | wreck

export const BOUNDS = { x0: -104, z0: -106, x1: 104, z1: 106 };
export const SPAWN = { x: 0, z: 79, yaw: Math.PI };            // facing door 1, which is shut
export const FIRST_ECHO = { x: 9, z: 79.5, yaw: 1.57 };        // the stranger's echo you wake beside, swinging at a husk
export const RIM = [[-30, 97], [10, 100], [50, 93], [82, 70], [98, 36], [96, -6], [88, -44], [60, -76], [28, -98], [-16, -100], [-54, -84], [-84, -56], [-98, -14], [-96, 28], [-78, 64]];

const line = (kind, w, h, pts) => pts.slice(1).map((p, i) => ({ kind, w, h, x1: pts[i][0], z1: pts[i][1], x2: p[0], z2: p[1] }));
const arc = (kind, w, h, cx, cz, r, a0, a1, n) => line(kind, w, h, Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.sin(a) * r, cz + Math.cos(a) * r]; // 0 deg = south, 90 = east
}));

export const WALLS = [
  ...line('rim', 1.6, 7, [...RIM, RIM[0]]),
  // the Cradle: the crash corridor you wake in. Door 1 is its north wall.
  ...line('hull', .6, 3.4, [[-30, 97], [-19, 75], [-2.8, 69]]),
  ...line('hull', .6, 3.4, [[2.8, 69], [16, 71], [34, 68], [46, 61], [41, 47], [24, 44]]),
  // the Tether: east to west across the whole moon, broken open in the east
  ...line('tether', 1.5, 5, [[-97, 19], [-69, 15]]),
  ...line('tether', 1.5, 5, [[-63, 14], [-36, 10.5], [-8, 8]]),
  ...line('tether', 1.5, 5, [[-2, 7.5], [24, 5], [52, 4]]),
  ...line('tether', 1.5, 5, [[72, 7], [97, 0]]),
  // west wall of the Dishfield
  ...line('hull', .7, 3.6, [[-36, 10.5], [-39, -14], [-34, -33]]),
  // the Bulkhead: north wall. Door 4, door 5 and the boss gate are its holes.
  ...line('hull', .9, 4.2, [[-89, -48], [-62.5, -52]]),
  ...line('hull', .9, 4.2, [[-56.5, -52.5], [-34, -52], [6, -50]]),
  ...line('hull', .9, 4.2, [[12, -50], [44, -46]]),
  ...line('hull', .9, 4.2, [[50, -45.4], [88, -43]]),
  // blocks the short way from the gate to the last arena, so door 4 is worth opening
  ...line('hull', .7, 3.6, [[17, -49.4], [21.5, -60]]),
  // arena rings
  ...arc('ring', .8, 2.6, -68, -14, 15.5, 14, 346, 22),          // Splicer, mouth faces south
  ...arc('ring', .8, 2.6, 34, -67, 14.5, 58, 390, 22),           // Counterweight, mouth faces south-east
  // the shattered Dish: three curved shards round the coolant seep
  ...arc('shard', .5, 4.6, 8, -20, 13, 20, 95, 6),
  ...arc('shard', .5, 6.2, 8, -20, 13, 135, 215, 7),
  ...arc('shard', .5, 3.4, 8, -20, 13, 250, 320, 5),
  // wrecks that make corners to be ambushed round
  ...line('wreck', .9, 2.2, [[22, 88], [30, 82]]),
  ...line('wreck', .9, 2.2, [[50, 82], [60, 78]]),
  ...line('wreck', .9, 2.2, [[62, 44], [72, 52]]),
  ...line('wreck', .9, 2.2, [[-50, -28], [-44, -22]]),
  ...line('wreck', .9, 2.2, [[30, -2], [38, -12]]),
];

const c = (kind, h, list) => list.map(([x, z, r]) => ({ kind, h, x, z, r }));
export const ROCKS = [
  ...c('rock', 2.6, [[-12, 84, 2.4], [38, 80, 1.8], [68, 64, 3], [70, 24, 4], [84, 18, 3], [54, 26, 2.2], [30, 30, 2.6], [-26, 26, 2.8], [-60, 54, 3.4], [-82, 34, 3.6], [-34, 62, 2.6],
    [82, -14, 3.6], [70, -22, 2], [42, -36, 2.4], [-18, -8, 2.8], [-24, -36, 3], [26, -40, 2], [-16, -44, 1.6], [66, -4, 2.2],
    [-88, -34, 3], [-50, -4, 2], [-44, 4, 1.6], [-56, -42, 2.6], [-90, 6, 2.4], [-76, -40, 2]]),
  ...c('mast', 9, [[-4, -66, .7], [-12, -80, .7], [2, -84, .7], [-22, -62, .7], [-34, -76, .7], [-44, -64, .7], [-40, -84, .7], [12, -90, .7], [8, -72, .7], [-66, -62, .7], [60, -62, .7]]),
  ...c('mast', 14, [[-28, -90, 1.2]]),                           // the one antenna still standing: north landmark
];

// footprints of the big things stories.js draws
ROCKS.push(...c('prop', 2, [[18.5, 84, .6], [18.5, 76.8, .6], [21.9, 76.1, .6], [25.3, 82.6, .6], [25.3, 75.4, .6], [28.7, 74.8, .6],
  [47.5, 71.5, 1.1], [50.4, 73.6, .9], [58.5, 70.5, 1], [60.1, 71.1, .9], [5.2, 72.3, .7], [6.6, 72.5, .5], [-4.5, 82.5, 1.3], [-6, 83.3, 1.2],
  [-19.3, 40.3, 1.6], [-21.2, 41, 1.6], [-23, 41.7, 1.6], [-13.5, 53.5, 1.5], [-15, 54.3, 1.4], [-12, 52.7, 1.4], [15, 52.5, 2.3], [12, -20.5, 1.1], [13.4, -21.6, 1.1],
  [-50, -34, 1.2], [-86, -16, 1.3], [-44.5, -20.5, 1], [-78, 5, 1.1], [-48, 5, 1.4], [-86, -28, 1.4], [-60, -34, 1.4]]));
for (let i = 0; i < 5; i++) { ROCKS.push(...c('prop', 2, [[-48 + i * 2.3, -68.5, .6], [-48 + i * 2.3, -72.9, .7], [-48 + i * 2.3, -77.3, .6]])); ROCKS.push(...c('prop', 1, [[29.5 + i * 2.1, 57 + i * .25, .4]])); }
for (let i = 0; i < 3; i++) for (const s of [-1, 1]) if (!(i === 1 && s === 1) && !(i === 2 && s === -1)) ROCKS.push({ kind: 'prop', h: 3, x: 40 + i * 5 + s * 5.2 * Math.cos(1.2), z: 29 - i * 1.6 - s * 5.2 * Math.sin(1.2), r: .6 });

// Doors. The wall runs across (x1,z1)-(x2,z2). `far` is the only side it opens from; `near` is where you will first meet it, locked.
// gate: opens for everyone once that boss has been killed, from either side.
const door = (id, name, x1, z1, x2, z2, far, o = {}) => {
  const x = (x1 + x2) / 2, z = (z1 + z2) / 2, L = Math.hypot(x2 - x1, z2 - z1), nx = -(z2 - z1) / L, nz = (x2 - x1) / L;
  const s = far === 'north' ? Math.sign(-nz) : Math.sign(nz);  // unit normal pointing at the far side
  return { id, name, x1, z1, x2, z2, x, z, w: .5, h: 3.4, nx: nx * s, nz: nz * s, yaw: Math.atan2(nx * s, nz * s), farSide: far,
    far: { x: x + nx * s * 2.6, z: z + nz * s * 2.6 }, near: { x: x - nx * s * 2.6, z: z - nz * s * 2.6 }, gate: null, ...o };
};
export const DOORS = [
  door('d1', 'Cradle door', -2.8, 69, 2.8, 69, 'north', { saves: 'back where you woke' }),
  door('d2', 'Winch door', -69, 15, -63, 14, 'north', { saves: 'First Relay to the Splicer' }),
  door('d3', 'Dish door', -8, 8, -2, 7.5, 'north', { saves: 'First Relay to the Dishfield' }),
  door('d4', 'Bulkhead door', 44, -46, 50, -45.4, 'north', { saves: 'Dish Relay to Counterweight' }),
  door('d5', 'Yard door', -62.5, -52, -56.5, -52.5, 'north', { saves: 'Array to the Winchyard' }),
  door('g1', 'Splicer gate', 6, -50, 12, -50, 'north', { gate: 'splicer' }),
];
export const farSideOf = (d, p) => (p.x - d.x) * d.nx + (p.z - d.z) * d.nz > 0; // true when p stands where the door can be opened

export const SHRINES = [
  { id: 'r1', name: 'First Relay', x: -7, z: 57, yaw: 0, respawn: { x: -5, z: 59 } },
  { id: 'r2', name: 'Dish Relay', x: 56, z: -33, yaw: 0, respawn: { x: 54.5, z: -31 } },
  { id: 'r3', name: 'Array Relay', x: -20, z: -72, yaw: 0, respawn: { x: -18, z: -70 } },
];

// mouth: where the fog wall stands while the fight is on (a segment solid). enter: just inside it.
export const ARENAS = [
  { id: 'splicer', boss: 'splicer', x: -68, z: -14, r: 14.2, bossAt: { x: -68, z: -19 }, enter: { x: -68, z: -2.5 }, outside: { x: -67, z: 5 },
    mouth: { x1: -71.8, z1: 1, x2: -64.2, z2: 1, w: .4, h: 3 } },
  { id: 'counterweight', boss: 'counterweight', x: 34, z: -67, r: 13.2, bossAt: { x: 31, z: -69 }, enter: { x: 42.2, z: -58.8 }, outside: { x: 46.5, z: -54.5 },
    mouth: { x1: 46.3, z1: -59.3, x2: 41.3, z2: -54.4, w: .4, h: 3 } },
];
export const inArena = (x, z, pad = 0) => ARENAS.find(a => Math.hypot(x - a.x, z - a.z) < a.r + pad) || null;

// Enemy placement. Ids are stable. leash: how far from home it will chase. Never two new kinds at once.
const e = (id, kind, x, z, yaw, leash = 20) => ({ id, kind, x, z, yaw, leash });
export const SPAWNS = [
  // Cradle: one husk facing the stranger's echo, then one that has its back to you, then the bend
  e('c1', 'husk', 13.5, 79.5, -1.57, 16), e('c2', 'husk', 43, 76, 1.4), e('c3', 'husk', 55, 60, .3),
  // First Relay yard and flats
  e('f1', 'husk', 28, 38, 1.2), e('f2', 'skitter', 60, 34, -.6), e('f3', 'skitter', -38, 40, 1.3), e('f4', 'husk', -56, 32, .8), e('f5', 'husk', -80, 48, 1.5), e('f6', 'pavise', 63, 14, 0, 16),
  // Dishfield: a pavise in the gap, stitchers behind the shards
  e('d1', 'husk', 58, -14, .2), e('d2', 'skitter', 74, -30, -1), e('d3', 'stitcher', 8, -20, .6, 18), e('d4', 'skitter', 2, -12, .3), e('d5', 'husk', -12, -26, 1.2), e('d6', 'pavise', -22, -44, 1.5), e('d7', 'husk', 20, 0, -.6), e('d8', 'husk', -24, -2, .9),
  // Winchyard: stitchers live here, they come from the Splicer
  e('w1', 'stitcher', -46, -36, 1.2), e('w2', 'husk', -46, -14, 3.0), e('w3', 'stitcher', -48, 2, 2.6), e('w4', 'skitter', -88, -4, 1.4), e('w5', 'pavise', -84, -40, 1), e('w6', 'husk', -58, 7, 1.5, 14),
  // Array: everything, together
  e('a1', 'pavise', 6, -60, .1), e('a2', 'stitcher', 0, -72, .4), e('a3', 'skitter', 14, -84, -.4), e('a4', 'skitter', 30, -90, -1.5), e('a5', 'husk', 56, -72, -2.2), e('a6', 'husk', -36, -66, 1.4), e('a7', 'stitcher', -52, -74, 1.4), e('a8', 'pavise', -60, -60, .5),
];
export const RAID_FROM = [{ x: 88, z: 24 }, { x: -76, z: 41 }, { x: -20, z: 20 }, { x: 60, z: 8 }, { x: 84, z: -26 }]; // raiders on a base start at the nearest one 25 m or more away

// Resource nodes. kind: scrap | coolant. amt = tier (1 near home, 3 in the Array).
const n = (kind, amt, list) => list.map(([x, z], i) => ({ id: kind[0] + amt + '_' + i, kind, amt, x, z, r: kind === 'scrap' ? 1 : .8 }));
export const NODES = [
  ...n('scrap', 1, [[9.5, 74.2], [31, 74], [62, 70], [-16, 48], [10, 46], [14, 62], [-30, 50], [-44, 56], [-20, 34], [6, 26], [38, 20], [46, 34], [76, 38], [86, 30], [-54, 24], [-70, 42], [-88, 20]]),
  ...n('coolant', 1, [[66, 58], [-2, 38], [-42, 28], [80, 48], [-68, 28]]),
  ...n('scrap', 2, [[48, -6], [80, -30], [66, -36], [32, -30], [-8, -4], [-28, -20], [-10, -38], [-28, 4], [-46, -46], [-82, -28], [-90, -20], [-80, 8], [14, -4]]),
  ...n('coolant', 2, [[8, -24], [12, -17], [88, -2], [-32, -46], [-52, -20], [-92, -6]]),
  ...n('scrap', 3, [[-6, -58], [-14, -92], [16, -78], [56, -54], [-50, -70], [-32, -58], [-70, -58], [40, -86]]),
  ...n('coolant', 3, [[-24, -84], [4, -92], [-54, -76], [66, -52]]),
];

export const ZONES = [ // first match wins; ground: hex the floor blends to
  { id: 'cradle', name: 'The Cradle', ground: '#2a2a2e', poly: [[-30, 97], [-19, 75], [-2.8, 69], [16, 71], [34, 68], [46, 61], [70, 79], [50, 93], [10, 100]] },
  { id: 'array', name: 'The Array', ground: '#23272f', poly: [[-89, -48], [-59, -52], [9, -50], [47, -45.7], [88, -43], [60, -76], [28, -98], [-16, -100], [-54, -84], [-84, -56]] },
  { id: 'winch', name: 'The Winchyard', ground: '#2e2723', poly: [[-97, 19], [-36, 10.5], [-39, -14], [-34, -33], [-34, -52], [-59, -52], [-89, -48], [-100, -14]] },
  { id: 'dish', name: 'The Dishfield', ground: '#34332f', poly: [[-36, 10.5], [52, 4], [72, 7], [97, 0], [96, -6], [88, -43], [47, -45.7], [9, -50], [-34, -52], [-34, -33], [-39, -14]] },
  { id: 'flats', name: 'The Flats', ground: '#2b2c2e', poly: [[-97, 19], [-36, 10.5], [52, 4], [72, 7], [97, 0], [98, 36], [82, 70], [70, 79], [46, 61], [34, 68], [16, 71], [-2.8, 69], [-19, 75], [-30, 97], [-78, 64], [-96, 28]] },
];
export const inPoly = (x, z, p) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; };
export const zoneAt = (x, z) => ZONES.find(q => inPoly(x, z, q.poly)) || ZONES[4];

// Good building ground: open, level, near nodes. Drawn as faint survey marks. You may build outside them too.
export const PLOTS = [{ x: -44, z: 44, r: 11 }, { x: 14, z: 34, r: 10 }, { x: 78, z: 30, r: 8 }, { x: 34, z: -22, r: 8 }, { x: -68, z: 56, r: 7 }];
export const canBuild = (x, z) => { // walls/rocks are checked by collide.js
  if (!inPoly(x, z, RIM) || zoneAt(x, z).id === 'cradle' || inArena(x, z, 6)) return false;
  for (const s of SHRINES) if (Math.hypot(x - s.x, z - s.z) < 8) return false;
  for (const d of DOORS) if (Math.hypot(x - d.x, z - d.z) < 8) return false;
  return Math.hypot(x - 62, z - 5) > 12 && Math.hypot(x + 35, z + 42) > 10; // the two open gaps stay open
};
// Things tall enough to steer by. view/render may dress them however they like; the footprints above already collide.
export const LANDMARKS = [
  { id: 'dish', kind: 'dish', x: 8, z: -20, r: 13 }, { id: 'antenna', kind: 'antenna', x: -28, z: -90, h: 14 },
  { id: 'winch', kind: 'winch', x: -68, z: -14, r: 15.5 }, { id: 'ballast', kind: 'ballast', x: 34, z: -67, r: 14.5 }, { id: 'pod', kind: 'pod', x: -7, z: 81, r: 0 },
];
