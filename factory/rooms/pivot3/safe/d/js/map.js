// map.js (whitcomb): where everything is, as data. Metres, x east, z south, y up. Ground comes from world-ground.js; this file adds decks on top of it.
import { groundAt as ground, WATER, PLACE, landAt } from './world-ground.js';

let sd = 1107; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, J = k => (R() - .5) * 2 * k;
export const SPAWN = { x: 1.5, z: 53, yaw: 0 };              // just off the land, your own hut 42 m ahead and the sea behind it
export const MY_HOUSE = { x: 0, z: 95 };
/** Where each house stands on the first morning; after the first tide the sea decides. n is the number on the key tag; the player's is 14. */
export const PLOTS = [{ n: 7, x: 24, z: 102 }, { n: 3, x: -28, z: 84 }, { n: 16, x: 38, z: 74 }, { n: 11, x: 62, z: 104 }, { n: 21, x: -56, z: 104 }, { n: 28, x: 4, z: 68 }, { n: 9, x: -84, z: 80 }];
export const POI = { // zone names, signs, the map
  shore: { name: 'The Salt', x: 0, z: 140, r: 40 }, pad: { name: 'Ferry Pad', ...PLACE.pad }, wheel: { name: 'Funfair', ...PLACE.wheel }, hotel: { name: 'Grand Hotel', x: 55, z: -122, r: 34 }, forecourt: { name: 'Grand Hotel', ...PLACE.forecourt },
  camp1: { name: 'Caravans', ...PLACE.camp1 }, camp2: { name: 'Caravans', ...PLACE.camp2 },
};

// the same places in the shape main.js copies into state (POI and PLOTS). Edit the ones above, never these.
export const SITES = PLOTS.map(p => ({ plot: p.n, x: p.x, z: p.z }));
export const PLACES = [{ id: 'shore', ...POI.shore }, { id: 'pad', ...POI.pad }, { id: 'fair', ...POI.wheel }, { id: 'hotel', ...POI.hotel }, { id: 'forecourt', ...POI.forecourt }, { id: 'camp1', ...POI.camp1 }, { id: 'camp2', ...POI.camp2 }, { id: 'mast', ...POI.camp2 }]; // no mast on this map: anything still asking for it gets the near caravans

// ---------- the Grand Hotel: four terraces climbing north, all open to the sky. Heights are above HY.
export const HY = ground(55, -120);
const OX = 115, X0 = OX - 80, X1 = OX - 40; // the hotel is drawn round x -60 and shifted by OX
export const HOTEL = {
  x: 55, z: -124, y: HY,
  decks: [
    { id: 'lobby', x0: X0, x1: X1, z0: -115, z1: -103, y: .3 }, { id: 'casino', x0: X0, x1: X1, z0: -125, z1: -115, y: 4.5 },
    { id: 'rooms', x0: X0, x1: X1, z0: -135, z1: -125, y: 9 }, { id: 'ballroom', x0: X0, x1: X1, z0: -149, z1: -135, y: 13.5 },
  ],
  // each climbs north (toward -z) from y0 at z1 to y1 at z0
  ramps: [{ x0: X0, x1: OX - 75, z0: -115, z1: -105.4, y0: .3, y1: 4.5 }, { x0: OX - 45, x1: X1, z0: -125, z1: -117.4, y0: 4.5, y1: 9 }, { x0: X0, x1: OX - 75, z0: -135, z1: -127.4, y0: 9, y1: 13.5 }],
  walls: [], columns: [],
};
const wall = (a0, z0, a1, z1, y, h, k = 'wall') => { const x0 = OX + a0, x1 = OX + a1; HOTEL.walls.push({ k, x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: Math.max(.18, Math.abs(x1 - x0) / 2), hz: Math.max(.18, Math.abs(z1 - z0) / 2), y, h }); };
// front: one door, between the piers. Everybody uses it.
wall(-80, -103, -63.2, -103, .3, 4.2); wall(-56.8, -103, -40, -103, .3, 4.2);
for (const [z0, z1, y] of [[-115, -103, .3], [-125, -115, 4.5], [-135, -125, 9]]) { wall(-80, z0, -80, z1, y, 2.6); wall(-40, z0, -40, z1, y, 2.6); }
wall(-40, -149, -40, -135, 13.5, 2.6); wall(-80, -144.4, -80, -135, 13.5, 2.6); wall(-80, -149, -80, -147.6, 13.5, 2.6); // the gap at z -146 is where the fallen monorail comes in
wall(-80, -149, -40, -149, 13.5, 3.4);
// front parapets. The gap in the middle of each is the fast way down, all three in a line
for (const [z, y] of [[-115, 4.5], [-125, 9], [-135, 13.5]]) { wall(-74.6, z, -62.5, z, y, 1, 'parapet'); wall(-57.5, z, -45.4, z, y, 1, 'parapet'); if (z === -125) { wall(-80, z, -74.6, z, y, 1, 'parapet'); } else wall(-45.4, z, -40, z, y, 1, 'parapet'); }
wall(-64, -110.2, -56, -110.2, .3, 1.2, 'desk'); wall(-71, -112.6, -66, -112.6, .3, 2.6); wall(-54, -112.6, -49, -112.6, .3, 2.6);
wall(-71, -120.4, -65, -120.4, 4.5, 1.2, 'desk'); wall(-55, -120.4, -49.5, -120.4, 4.5, 1.2, 'desk'); wall(-60, -124.6, -60, -121.6, 4.5, 2.6);
for (const x of [-70, -62.6, -55.2, -47.8]) wall(x, -134.6, x, -129.4, 9, 2.6); // the rooms: walk along the front, loot at the back
for (const x of [-73, -67, -53, -47]) HOTEL.columns.push({ x: OX + x, z: -107.4, r: .45, y: .3, h: 4.6 }); for (const x of [-71, -65, -55, -49]) HOTEL.columns.push({ x: OX + x, z: -117.6, r: .4, y: 4.5, h: 3.8 }); for (const x of [-72, -48]) for (const z of [-138.5, -145.5]) HOTEL.columns.push({ x: OX + x, z, r: .55, y: 13.5, h: 3.6 });
/** handrail on the open side of each ramp, following its slope (y0 at z1, y1 at z0) */
HOTEL.rails = HOTEL.ramps.map(r => ({ x: r.x0 === X0 ? r.x1 - .1 : r.x0 + .1, z0: r.z0, z1: r.z1 - .4, y0: r.y0, y1: r.y1, h: 1 }));
/** The way in nobody uses: a monorail beam that fell across the crater rim. Walk up it. */
export const BEAM = { ax: 35.4, az: -146, bx: -12, bz: -160, w: 1.5, ya: HY + 13.5, yb: ground(-12, -160) + .1 };
export const onBeam = (x, z) => { if (x > 34 || x < -14 || z > -140) return false; const b = BEAM, dx = b.bx - b.ax, dz = b.bz - b.az; return Math.abs((x - b.ax) * dz - (z - b.az) * dx) / Math.hypot(dx, dz) < 3; };

/** Where the hotel is now, as an offset from where it was built. hotel.js moves it, everything here follows. */
HOTEL.off = { x: 0, y: 0, z: 0 };
/** Terrace height at a point given in the hotel's own (built) place, or -99 */
const terrace = (x, z) => { let y = -99; if (x >= X0 && x <= X1 && z >= -149 && z <= -103) {
    for (const d of HOTEL.decks) if (z <= d.z1 && z >= d.z0) y = HY + d.y;
    for (const r of HOTEL.ramps) if (x >= r.x0 && x <= r.x1 && z <= r.z1 && z >= r.z0) y = Math.max(y, HY + r.y0 + (r.y1 - r.y0) * (r.z1 - z) / (r.z1 - r.z0));
  } return y; };
/** Height of the deck at x,z, or -99: hotel terraces wherever they are, and the fallen beam */
export function deckAt(x, z) {
  const o = HOTEL.off; let y = terrace(x - o.x, z - o.z); if (y > -50) y += o.y;
  if (x < 38 && x > -16 && z < -140) { const b = BEAM, dx = b.bx - b.ax, dz = b.bz - b.az, L = dx * dx + dz * dz, t = ((x - b.ax) * dx + (z - b.az) * dz) / L; if (t >= -.03 && t <= 1.02 && Math.abs((x - b.ax) * dz - (z - b.az) * dx) / Math.sqrt(L) < b.w) y = Math.max(y, b.ya + (b.yb - b.ya) * Math.min(1, Math.max(0, t))); }
  return y;
}
/** The strip in front of the hotel's only door, once it has come down among people. Nobody's house may block it. */
export const doorstep = (x, z, pad = 0) => { const o = HOTEL.off; return !!o.z && Math.abs(x - 55 - o.x) < 5 + pad && z > -103 + o.z && z < -84 + o.z + pad; };
/** Is x,z over the hotel's footprint, tower and canopy included? pad widens it. */
export const overHotel = (x, z, pad = 0) => { const o = HOTEL.off; return x - o.x > X0 - 1 - pad && x - o.x < X1 + 1 + pad && z - o.z > -163 - pad && z - o.z < -98 + pad; };

// ---------- funfair and caravans: footprints for whoever draws them. The wheel stands on edge, spanning x.
export const FAIR = { wheel: { x: -108, z: 12, r: 15, y: 17 }, booths: [[-92, 34, .3], [-101, 38, .05], [-110, 37, -.2], [-120, 30, 1.2], [-122, 20, 1.6]].map(([x, z, yaw]) => ({ x, z, yaw, hx: 2, hz: 1.4 })), carousel: { x: -98, z: 25, r: 3.6 } };
export const VANS = [[-66, -62, .4], [-54, -60, -.5], [-70, -73, 1.4], [-50, -76, 2], [-61, -83, .1], [3, -28, .5], [17, -27, -.5], [18, -13, 1.5], [2, -12, .2]].map(([x, z, yaw]) => ({ x, z, yaw, hx: 3, hz: 1.35 })); // hx along the length

export const ROADS = [
  [[8, 100], [8, 96], [4, 62], [14, 34], [28, 4], [36, -36], [55, -58], [55, -101]],                       // the main road: shore to the hotel's only door
  [[4, 62], [-30, 48], [-70, 36], [-92, 24]], [[8, 96], [50, 90], [104, 94]], [[104, 94], [112, 60], [92, 20], [60, -10], [36, -36]], [[28, 4], [12, -20], [-24, -44], [-48, -68], [-90, -62], [-126, -52]],
];
// ---------- wrecks on the seabed. Part = a wall you can walk along, in the wreck's own space (x across, z along). wrecks.js draws exactly these.
const W_ = (kind, x, z, yaw, r, parts, loot) => ({ kind, x, z, yaw, r, parts, loot });
const HULL = [{ x: -4, z: -7.4, hx: .3, hz: 5 }, { x: -3.2, z: 6.6, hx: .3, hz: 5.4, yaw: .16 }, { x: 4, z: -8.6, hx: .3, hz: 3.8 }, { x: 3.2, z: 5.6, hx: .3, hz: 6.4, yaw: -.16 }, { x: 0, z: -12.4, hx: 4.2, hz: .3 }, { x: -1.6, z: -3.4, hx: 2.3, hz: .25 }, { x: 1.9, z: 3.2, hx: 1.8, hz: .25 }];
const STACK = [{ x: -4.2, z: 0, hx: 1.25, hz: 3 }, { x: -4, z: 6.8, hx: 1.25, hz: 3, yaw: .2 }, { x: 1.6, z: -3.4, hx: 1.25, hz: 3, yaw: 1.5 }, { x: 3.4, z: 3.2, hx: 1.25, hz: 3, yaw: -.12 }, { x: -1.4, z: 11, hx: 1.25, hz: 3, yaw: 1.2 }];
const TRAM = [{ x: 0, z: -5.4, hx: 1.4, hz: 5 }, { x: 1.7, z: 6, hx: 1.4, hz: 5, yaw: .34 }];
export const WRECKS = [
  W_('hull', -46, 134, .5, 14, HULL, [[0, -10, 'wreck'], [-1.2, 1, 'drift']]), W_('hull', 112, 74, -1.1, 14, HULL, [[0, -10, 'wreck'], [1, -5.6, 'drift']]), W_('hull', -128, 112, 2.3, 14, HULL, [[0, -10, 'wreck']]),
  W_('stack', 60, 142, .7, 11, STACK, [[-1.2, 3.6, 'wreck'], [-1.6, 6, 'drift']]), W_('stack', -64, 62, -.4, 11, STACK, [[-1.2, 3.6, 'wreck']]), W_('stack', 152, 116, 1.9, 11, STACK, [[-1.2, 3.6, 'wreck']]),
  W_('tram', 88, 144, 1.2, 9, TRAM, [[-2.4, 0, 'drift']]), W_('tram', -98, 142, -.7, 9, TRAM, [[-2.4, 0, 'drift']]), W_('tram', 30, 50, 1.5, 9, TRAM, [[-2.4, 0, 'road']]),
];
/** wreck space to world: {x, z} */
export const wreckAt = (w, x, z) => ({ x: w.x + x * Math.cos(w.yaw) + z * Math.sin(w.yaw), z: w.z - x * Math.sin(w.yaw) + z * Math.cos(w.yaw) });
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const roadDist = (x, z) => { let d = 1e9; for (const r of ROADS) for (let i = 1; i < r.length; i++) d = Math.min(d, segD(x, z, r[i - 1], r[i])); return d; };

// ---------- things to hit. kinds: trunk rock (stone, drawn as ore) scrapore barrel fibre
export const NODES = []; const count = {};
const put = (kind, x, z, scale = 1) => { count[kind] = (count[kind] || 0) + 1; NODES.push({ id: kind + count[kind], kind, x: +x.toFixed(2), z: +z.toFixed(2), yaw: +(R() * 6.28).toFixed(2), scale: +scale.toFixed(2) }); };
const steep = (x, z) => Math.max(Math.abs(ground(x + 1, z) - ground(x - 1, z)), Math.abs(ground(x, z + 1) - ground(x, z - 1))) > 1.1;
const open = (x, z, gap) => Math.abs(x) < 192 && Math.abs(z) < 192 && ground(x, z) > WATER + .35 && !steep(x, z) && deckAt(x, z) < -50 && !onBeam(x, z) && roadDist(x, z) > 3.4 && Math.hypot(x - 120, z - 95) > 21 && Math.hypot(x + 105, z - 20) > 27 && Math.hypot(x - 55, z + 72) > 21 && !(x > 28 && x < 82 && z > -156 && z < -94)
  && VANS.every(v => Math.hypot(x - v.x, z - v.z) > 5) && WRECKS.every(w => Math.hypot(x - w.x, z - w.z) > w.r + 1) && Math.hypot(x - MY_HOUSE.x, z - MY_HOUSE.z) > 9 && PLOTS.every(p => Math.hypot(x - p.x, z - p.z) > 9) && !(Math.abs(x) < 6 && z > 44 && z < 120) && NODES.every(n => Math.hypot(n.x - x, n.z - z) > gap);
// the first minute, by hand: a trunk in front of you, fibre at your feet, stone behind it, a barrel by the road
put('trunk', 9, 133, 1.05); put('fibre', -6, 137); put('rock', -9.6, 131.6, .9); put('trunk', 13, 126, .95); put('fibre', 7.4, 138); put('barrel', 7, 121); put('trunk', -11.5, 126, 1.1); put('trunk', 17, 134, 1); put('barrel', -7, 112); put('fibre', -8, 118);
const patch = (kind, x, z, r, n, gap, s0 = .85, s1 = 1.25) => { for (let i = 0, g = 0; i < n && g < n * 14; g++) { const a = R() * 6.283, d = Math.sqrt(R()) * r, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (open(X, Z, gap)) { put(kind, X, Z, s0 + (s1 - s0) * R()); i++; } } };
const GROVES = [[-108, 96, 14, 9], [48, 120, 11, 7], [-20, 30, 15, 11], [110, -20, 18, 13], [-120, -40, 16, 11], [-24, 148, 11, 7], [28, 148, 11, 7], [66, 40, 15, 10], [-60, 4, 15, 10], [-100, 72, 15, 9], [92, 62, 11, 7], [-16, -112, 18, 12], [0, -164, 14, 9], [112, -110, 17, 10], [-96, -112, 18, 10], [160, 84, 15, 8], [-160, 26, 15, 8], [66, -36, 11, 6]];
for (const [x, z, r, n] of GROVES) { patch('trunk', x, z, r, n, 3); patch('fibre', x, z, r + 5, Math.ceil(n * .5), 1.8); }
for (const [x, z, r, n] of [[-22, 122, 9, 3], [24, 120, 9, 3], [-30, 64, 12, 4], [36, 34, 12, 5], [84, 26, 12, 4], [-74, 34, 9, 3], [140, 30, 16, 6], [-40, -20, 14, 5], [20, -76, 12, 4], [-150, -10, 16, 5], [150, -30, 14, 5], [-70, -130, 16, 5]]) patch('rock', x, z, r, n, 3.4, .85, 1.3);
for (const [x, z, r, n] of [[20, 42, 9, 3], [-52, 40, 9, 3], [146, 14, 12, 5], [84, -62, 10, 4], [-22, -140, 13, 5], [104, -146, 15, 5], [-150, -96, 16, 5], [-40, -104, 12, 4], [-170, 60, 12, 4], [170, -100, 14, 5]]) patch('scrapore', x, z, r, n, 3.4, .85, 1.2);
for (const road of ROADS) { let acc = 9, side = 1; for (let i = 1; i < road.length; i++) { const [ax, az] = road[i - 1], [bx, bz] = road[i], L = Math.hypot(bx - ax, bz - az); for (let d = 0; d < L; d += 1) if (++acc > 16) { acc = R() * 4; side = -side; const t = d / L, o = side * (3.6 + R()), x = ax + (bx - ax) * t - (bz - az) / L * o, z = az + (bz - az) * t + (bx - ax) / L * o; if (ground(x, z) > WATER + .4 && deckAt(x, z) < -50 && NODES.every(n => Math.hypot(n.x - x, n.z - z) > 1.8) && VANS.every(v => Math.hypot(x - v.x, z - v.z) > 4.4) && PLOTS.every(p => Math.hypot(x - p.x, z - p.z) > 8)) { put('barrel', x, z); if (R() < .35) put('barrel', x + 1.3, z + J(.8)); } } } }

// ---------- boxes with something in them. tables, poor to rich: drift road fair lobby casino room vault
export const LOOT = [
  ...WRECKS.flatMap(w => w.loot.map(([x, z, table]) => ({ ...wreckAt(w, x, z), table }))), { x: -34, z: 46, table: 'road' }, { x: 33, z: 6, table: 'road' }, { x: 98, z: 24, table: 'road' }, { x: 40, z: -62, table: 'road' },
  { x: -61, z: -68, table: 'camp' }, { x: -57, z: -79, table: 'camp' }, { x: 10, z: -26, table: 'camp' }, { x: 10, z: -11, table: 'camp' },
  { x: -101, z: 34.6, table: 'fair' }, { x: -110, z: 33.4, table: 'fair' }, { x: -118, z: 20, table: 'fair' }, { x: -108, z: 15, table: 'fair' },
  { x: 63, z: -113.8, table: 'lobby' }, { x: 46.5, z: -113.8, table: 'lobby' }, { x: 57.4, z: -123.2, table: 'casino' }, { x: 52, z: -123.4, table: 'casino' }, { x: 38, z: -117, table: 'casino' },
  { x: 49, z: -133.4, table: 'room' }, { x: 56.2, z: -133.4, table: 'room' }, { x: 63.6, z: -133.4, table: 'room' }, { x: 71.5, z: -133.4, table: 'room' },
  { x: 55, z: -147.2, table: 'vault' }, { x: 58.6, z: -147.4, table: 'vault' }, { x: 37.4, z: -148, table: 'room' }, // the last one is at the top of the beam: a thank-you for looking
].map((l, i) => ({ id: 'L' + i, yaw: J(.3), ...l }));

// ---------- who is standing there. weapon ids as in items.js; patrol: walk these in turn
const g = (id, floor, x, z, yaw, weapon, patrol) => ({ id, kind: 'guard', floor, x: OX + x, z, yaw, weapon, patrol: patrol?.map(([X, Z]) => ({ x: OX + X, z: Z })) || null });
export const GUARDS = [
  g('g1', 0, -52, -104.8, .4, 'spear', [[-57, -104.8], [-46, -104.8]]), g('g2', 0, -61, -107, 0, 'cutter'), g('g3', 0, -76.5, -104.3, 1.6, 'pick', [[-73.4, -105.4], [-64, -105.4]]),
  g('g4', 1, -70, -117, 1.6, 'cutter', [[-70, -118.8], [-52, -118.8]]), g('g5', 1, -60, -118.6, 0, 'pipegun'), g('g6', 1, -48, -123, -1.2, 'spear'),
  g('g7', 2, -60, -127.2, 0, 'pipegun'), g('g8', 2, -48, -127, -1.6, 'cutter', [[-46, -127], [-71, -127]]), g('g9', 2, -73, -132, 0, 'maul'),
  g('g10', 3, -68, -137.4, 0, 'pipegun'),
];
export const BOSS = { id: 'boss', floor: 3, x: 55, z: -143, yaw: 0, area: { x0: 36, x1: 74, z0: -148, z1: -135.6 } };
export const CRITTERS = [{ x: -14, z: 118, weak: true }, { x: -100, z: 31 }, { x: -112, z: 27 }, { x: -114, z: 8 }, { x: -92, z: 14 }, { x: -101, z: 4 }, { x: 62, z: 22 }, { x: -40, z: 14 }, { x: 104, z: -34 }, { x: -20, z: -128 }, { x: -110, z: -90 }, { x: 150, z: 70 }];
export const ANIMALS = [{ x: -18, z: 126 }, { x: 26, z: 132 }, { x: -62, z: 112 }, { x: 24, z: 76 }, { x: 80, z: 50 }, { x: 88, z: -12 }, { x: -110, z: -64 }, { x: -130, z: 100 }];

/** Everything on the map that stops a body and never moves. nav.js adds these once. */
export function mapSolids() {
  const out = HOTEL.walls.map(w => ({ x: w.x, z: w.z, hx: w.hx, hz: w.hz, y0: HY + w.y - 5, y1: HY + w.y + w.h }));
  for (const r of HOTEL.rails) out.push({ x: r.x, z: (r.z0 + r.z1) / 2, hx: .1, hz: (r.z1 - r.z0) / 2, y0: HY + r.y0, y1: HY + r.y0 + 1 });
  for (const k of HOTEL.columns) out.push({ x: k.x, z: k.z, r: k.r, y0: HY + k.y, y1: HY + k.y + k.h });
  for (const w of WRECKS) for (const q of w.parts) { const c = wreckAt(w, q.x, q.z); out.push({ ...c, hx: q.hx, hz: q.hz, yaw: w.yaw + (q.yaw || 0), y1: ground(c.x, c.z) + (w.kind === 'hull' ? 3.4 : 2.7) }); }
  for (const b of FAIR.booths) out.push({ ...b, y1: ground(b.x, b.z) + 2.8 });
  for (const v of VANS) out.push({ ...v, y1: ground(v.x, v.z) + 2.7 });
  out.push({ x: FAIR.carousel.x, z: FAIR.carousel.z, r: FAIR.carousel.r, y1: ground(FAIR.carousel.x, FAIR.carousel.z) + 3 }); for (const s of [-1, 1]) out.push({ x: FAIR.wheel.x + s * 5, z: FAIR.wheel.z, r: 1.1, y1: 30 });
  return out;
}
