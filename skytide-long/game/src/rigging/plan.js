// THE RIGGING AS DATA (Moss). No three.js in here. levels/rigging.js builds from it; world/wind.js (Dov) makes yards, sails and gusts move; rigging/buoy.js is part 3 (Dov).
// ONE RULE: every ring of his turns the wind, and with it every yard by a quarter. State 0 = ALONG (north and south, z), state 1 = ACROSS (east and west, x).
// x east, z south, y up, sea at y 0. Quarters: 0 = +z south, 1 = +x east, 2 = -z north, 3 = -x west. A yard's arm a points to `at` in state 0 and to `at + turn` in state 1.
// Round the great mast in the middle (0, 0): the TENDER south, the SISTERS east, the OPEN WATER north, the FLAGSHIP itself.
export const SEA = 0, DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]], q4 = n => ((n % 4) + 4) % 4;
export const dirOf = (y, s) => DIR[q4(y.at + s * (y.turn ?? 1))];
export const endOf = (y, s, d = y.arms[0]) => { const [x, z] = dirOf(y, s); return [y.pos[0] + x * d, y.pos[1], y.pos[2] + z * d]; };
// ---- THE SHIPS, in Ida's frame: every ship in its own, z forward to the bow, 0 in the middle; at(ship, x, y, z) gives the world. The masts of the wood stand on them.
// decks are flat; holes [x0, x1, z0, z1]; gaps in the bulwark [side, z0, z1]: a plank lies there; stairs from (z0, y0) up to (z1, y1)
export const SHIPS = [
  { id: 'tender', pos: [0, 95], yaw: Math.PI, L: 48, B: 10.4, keel: -5, lean: 0, broken: [-10.6, 5.6], decks: [{ id: 'aft', y: 3, z0: -24, z1: -11, rail: 1, open: [null, { w: 1.5, h: 1.15 }] }, { id: 'bow', y: 3, z0: 6, z1: 24, rail: 1 }, { id: 'cabin', y: .4, z0: -23, z1: -8.8, rail: 0 }], stairs: [], things: [] },
  { id: 'sisterA', pos: [50, 19], yaw: Math.PI, L: 68, B: 13, keel: -5, lean: 0, decks: [{ id: 'quarter', y: 6.2, z0: -34, z1: -21, rail: 1 }, { id: 'waist', y: 3.4, z0: -21, z1: 11, rail: 1, gaps: [[-1, 5.4, 8.6], [-1, -18.6, -15.4]] }, { id: 'fore', y: 5.4, z0: 11, z1: 34, rail: 1 }],
    stairs: [{ x: -4, w: 2.2, z0: -16.4, y0: 3.4, z1: -21, y1: 6.2 }, { x: 4, w: 2.2, z0: 7.4, y0: 3.4, z1: 11, y1: 5.4 }], things: [{ kind: 'galley', x: 0, y: 3.4, z: -9.7, w: 7.4, d: 9.6, h: 3.2, doors: [[-1, 0], [1, 0]] }, { kind: 'cannon', x: 3.6, y: 6.2, z: -29 }] },
  { id: 'sisterB', pos: [72, 19], yaw: Math.PI, L: 68, B: 14, keel: -5, lean: 0, overgrown: true, decks: [{ id: 'main', y: 3.8, z0: -34, z1: 20, rail: 1, holes: [[-3.6, 3.6, 3, 12]], gaps: [[1, 5.4, 8.6], [1, -18.6, -15.4]] }, { id: 'fore', y: 5.8, z0: 20, z1: 34, rail: 1 }, { id: 'hold', y: -1.4, z0: -12, z1: 20, rail: 0 }],
    stairs: [{ x: 2.2, w: 2.2, z0: 3.6, y0: -1.4, z1: 12, y1: 3.8 }, { x: -4.4, w: 2.2, z0: 16.6, y0: 3.8, z1: 20, y1: 5.8 }], things: [{ kind: 'hatch', x: 0, y: 3.8, z: 7.5 }] },
  { id: 'flagship', pos: [-30, 0], yaw: -Math.PI / 2, L: 76, B: 17, keel: -7, lean: 0, decks: [{ id: 'quarter', y: 8, z0: -38, z1: -18, rail: 1.1 }, { id: 'waist', y: 4, z0: -18, z1: 19, rail: 1.1 }, { id: 'fore', y: 6.8, z0: 19, z1: 38, rail: 1.1 }, { id: 'cabin', y: 4, z0: -37.4, z1: -18, rail: 0 }],
    stairs: [{ x: -5.6, w: 2.4, z0: -11.6, y0: 4, z1: -18, y1: 8 }, { x: 5.6, w: 2.4, z0: 14.4, y0: 4, z1: 19, y1: 6.8 }], things: [{ kind: 'cabin', z0: -37.4, z1: -18, door: [0, 2.6, 2.9], window: 'the whole stern' }, { kind: 'helm', x: 0, y: 8, z: -25 }, { kind: 'cannon', x: 5.4, y: 4, z: -12 }, { kind: 'figurehead' }] },
];
export const ship = id => SHIPS.find(s => s.id === id);
export const at = (s, x, y, z) => { const c = Math.round(Math.cos(s.yaw)), n = Math.round(Math.sin(s.yaw)); return [s.pos[0] + x * c + z * n, y, s.pos[1] - x * n + z * c]; };
export const PLANKS = [{ a: [55.6, 3.5, 12], b: [66, 3.9, 12], w: 2.4 }, { a: [55.6, 3.5, 36], b: [66, 3.9, 36], w: 2.4 }];   // from Sister to Sister
// nets at the foot of a mast: up through the disc above. Whoever has fallen is back at his mast in a second
// again: whoever has already stood on that disc higher up on the same mast is thrown straight back to it (guest 8: a fall onto the flagship's deck cost half a minute)
// the first one goes from rail to rail: whoever runs from the bridge towards the mast is on it (Ada: from 1.6 m beside the middle 15 of 24 ran past). w, d = size, 3.2 if nothing is said; to = where it carries him, else straight up
export const NETS = [{ pos: [0, 3.2, 80.2], up: 7.9, w: 7.4, d: 2.4, to: [0, 9.2, 79.5] }, { pos: [52, 3.6, 38], up: 10.2 }, { pos: [51.1, 3.6, 20], up: 12.1 }, { pos: [51.1, 5.6, 2], up: 17.2 }, { pos: [73.1, 4, 38], up: 11.7 }, { pos: [73.1, 4, 2], up: 15.7 }, { pos: [-40, 4.2, 1.8], up: 14.7, again: 'fmtop' }, { pos: [-20.3, 4.2, 1.3], up: 16.7, again: 'half' }];
// cannon that shoot HIM: hop in, ring, and he flies. Only back, never on: from the flagship to the Sisters, from the Sisters to the tender
export const CANNONS = [{ id: 'k1', pos: [-18, 4, 5.4], to: [50, 6.2, 46], over: 20 }, { id: 'k2', pos: [46.4, 6.2, 48], to: [0, 3, 84], over: 13 }];
// the boarding net before the bow: down while the wind blows along, up while it blows across. Neither leap nor throw gets past it, only a drop
export const GATE = { x: 8.6, z: 89.4, y0: .2, y1: 15.5, back: 9 };
export const CATCH = { pos: [0, 1.2, 63.6], w: 7.4, l: 12.2, to: [0, 3, 79], over: 3.6 };   // the catch net low under the bow sail. Whoever knows nothing took the boat that lay here for the next step (guest 1): so it is dull, thin, and close to the water
export const HELM = { pos: [-5, 8, 0] }, LANTERNS = [{ pos: [72, 2.2, 23], reach: 16 }, { pos: [72, 2.2, 5.6], reach: 14 }];

// ---- places one stands on that never move. post = it remembers him; land = where the swell brings him back to
export const NESTS = [ // discs round a mast, top at y
  { id: 'r1', pos: [10, 13.5, 52], r: 3.2, land: true, yaw: 2.2 },
  { id: 'a1', pos: [50, 12, 38], r: 3.2, post: true, yaw: Math.PI }, { id: 'a2', pos: [50, 13.95, 20], r: 1.9 }, { id: 'a3', pos: [50, 20.95, 2], r: 1.9 }, { id: 'atop', pos: [50, 30, 2], r: 4, rim: [2.45, 3.83], post: true, yaw: Math.PI },
  { id: 'b1', pos: [72, 13.95, 38], r: 1.9 }, { id: 'b2', pos: [72, 15.95, 20], r: 1.9 }, { id: 'b3', pos: [72, 17.95, 2], r: 1.9 },
  { id: 'b1mid', pos: [72, 26, 38], r: 2.4 }, { id: 'look', pos: [72, 38, 38], r: 2.6, what: 'the crow\'s nest from which one sees the town' },
  { id: 'fm', pos: [-20, 17, 0], r: 3.2, post: true, yaw: Math.PI / 2 }, { id: 'm1', pos: [0, 18.95, 0], r: 2.6 }, { id: 'half', pos: [0, 39, 0], r: 4.2, post: true, yaw: Math.PI / 2 },
  { id: 'mz', pos: [22, 41.95, 0], r: 2.2 }, { id: 'fmtop', pos: [-20, 47, 0], r: 3.8, land: true, yaw: Math.PI / 2 }, { id: 'm58', pos: [0, 57.95, 0], r: 2.4 }, { id: 'finch', pos: [0, 76, 0], r: 4, land: true, yaw: 0 },
];
export const MASTS = [ // [x, z, foot, top, radius]
  [0, 78, 2, 25, .45], [10, 52, -8, 25, .45], [50, 38, -8, 27, .5], [50, 20, -8, 33, .5], [50, 2, -8, 41, .5], [72, 38, -8, 45, .5], [72, 20, -8, 31, .5], [72, 2, -8, 27, .5], [-20, 0, -8, 56, .6], [0, 0, -8, 88, .95], [22, 0, -8, 50, .6],
  // the wood round about: nobody has to go there
  [-34, 74, -8, 30, .45], [-22, 92, -8, 26, .45], [30, 78, -8, 34, .45], [34, 100, -8, 28, .45], [92, 30, -8, 36, .45], [96, 6, -8, 30, .45], [88, -22, -8, 40, .45], [-62, 30, -8, 38, .45], [-86, 8, -8, 32, .45], [-52, 58, -8, 28, .45], [-74, -40, -8, 36, .45], [30, -28, -8, 30, .45], [-30, 36, -8, 34, .45],
];
// ---- what turns
export const YARDS = [
  // 1 the tender: the bridge, then the one over the bow
  // the drawbridge: along, it stands out to the side, and a boarding net hangs before the bow; he drops, the net goes up, the bridge swings across the gap
  { id: 'bridge', pos: [0, 3.05, 106.3], arms: [17.9, .5], at: 1, w: 1.8 },
  { id: 'bow', pos: [0, 9.2, 78], arms: [7.5, 7.5], at: 0, nest: 2.6 },
  // 2 the Sisters, inside: over the yards, two metres higher each time
  { id: 'A1', pos: [50, 12.02, 38], arms: [8.2, 8.2], at: 0 }, { id: 'A2', pos: [50, 14, 20], arms: [8.2, 8.2], at: 0 }, { id: 'B1', pos: [72, 14, 38], arms: [8.2, 8.2], at: 0 }, { id: 'B2', pos: [72, 16, 20], arms: [8.2, 8.2], at: 0 }, { id: 'B3', pos: [72, 18, 2], arms: [8.2, 8.2], at: 0 }, { id: 'A3', pos: [50, 21, 2], arms: [8.2, 8.2], at: 1 },
  // outside: hoops on the yards' arms
  { id: 'O1', pos: [50, 19, 38], arms: [8.4, 1.4], at: 2, w: .7, hang: [{ type: 'hoop', id: 'o1', d: 8, drop: 1.3 }] }, { id: 'O2', pos: [50, 23.2, 20], arms: [8.4, 1.4], at: 3, w: .7, hang: [{ type: 'hoop', id: 'o2', d: 8, drop: 1.3 }] }, { id: 'O3', pos: [50, 26.8, 2], arms: [8.4, 1.4], at: 2, w: .7, hang: [{ type: 'hoop', id: 'o3', d: 8, drop: 1.3 }] },
  // 4 the flagship. Round the great mast: on every arm he rides a quarter, rings, and the next one comes under him
  { id: 'F1', pos: [-20, 17.02, 0], arms: [8.6, 8.6], at: 0 }, { id: 'M1', pos: [0, 19, 0], arms: [8.6, 8.6], at: 1 },
  ...[2, 3, 0, 1].map((at, i) => ({ id: 'S' + (i + 1), pos: [0, 19 + 4.6 * (i + 1), 0], arms: [9, 1.2], at, turn: -1 })),
  { id: 'M6', pos: [0, 39.02, 0], arms: [9.4, 9.4], at: 0 }, { id: 'Z1', pos: [22, 42, 0], arms: [8.4, 8.4], at: 0 },
  // the last climb: hoop, arm, sail, all together
  { id: 'T1', pos: [0, 51.6, 0], arms: [9, 9], at: 3, w: .7, hang: [{ type: 'hoop', id: 't1', d: 8.6, drop: 1.3 }, { type: 'hoop', id: 't1b', d: -8.6, drop: 1.3 }] }, { id: 'T2', pos: [0, 58, 0], arms: [8.8, 8.8], at: 1 }, { id: 'T3', pos: [0, 63.4, 0], arms: [8.8, 1.2], at: 0 },
];
// to = where a full sail throws him; the level works out how fast. wind = in which it is full
export const SAILS = [
  { id: 's1', pos: [0, 5.6, 64.4], size: [6, 5], wind: 0, to: [9.4, 13.5, 53], over: 3 },
  { id: 's2', pos: [50, 21.4, -11], size: [6, 5], wind: 1, to: [50, 30, 0], over: 2.6, firm: true },   // firm: it throws him back against the stick he still holds
  { id: 'bs', pos: [72, 5, 26.4], size: [5, 4.5], wind: 0, to: [72, 15.95, 21], over: 2 },
  { id: 'sb', pos: [84, 14, 38], size: [5, 6], wind: 1, to: [73.6, 26, 38], over: 2.4 },
  { id: 'sf', pos: [-31, 11.4, -14], size: [6, 6], wind: 0, to: [-21.4, 17, -1.4], over: 2.6 },
  // the outside of the flagship: a sail throws him to a gong, the gong turns the wind, the next sail fills under him
  { id: 'u1', pos: [-10, 19, 10], size: [5.5, 5.5], wind: 1, to: [-5, 27.4, 14.4], over: .6 }, { id: 'u2', pos: [1, 26, 15], size: [5.5, 5.5], wind: 0, to: [7.4, 34.6, 13], over: .6 }, { id: 'u3', pos: [12.6, 32.4, 9.4], size: [5.5, 5.5], wind: 1, to: [2.2, 39, 2.6], over: 3 },
  // the great flight: from the mizzen high over the whole wood to the foremast; at its top he passes Finch
  { id: 'great', pos: [34.4, 42.4, 3], size: [6, 9], wind: 1, to: [-19.4, 47, 1], over: 23, via: 5 },
  { id: 'v1', pos: [-8.4, 65, 8.4], size: [6, 6], wind: 1, to: [-1.8, 76, 2], over: 3 },
];
export const GUSTS = [
  { id: 'g1', a: [12, 15, 51], b: [47, 13, 40], r: 5.5, wind: 1, gain: 1.33 }, { id: 'g2', a: [33, 50, 0], b: [-18, 50, 0], r: 7, wind: 1, gain: 1.33 },
];
export const GONGS = [ // hang still
  { id: 'n1', pos: [0, 7, 85.4], from: 88.6 },   // answers only on the bow
  { id: 'n2', pos: [61, 22, 2] }, { id: 'n3', pos: [41, 19.4, 28.6] }, { id: 'n4', pos: [41, 23.4, 10.6] }, { id: 'n5', pos: [44, 28.4, -5.4] },
  { id: 'lk1', pos: [75, 29.6, 40.4] }, { id: 'lk2', pos: [71, 33, 41.6] }, { id: 'lk3', pos: [68.6, 36.6, 39] },
  { id: 'm0', pos: [-10.4, 21.2, 0] }, ...[2, 3, 0].map((q, i) => ({ id: 'd' + (i + 1), pos: [DIR[q][0] * 11.3, 19 + 4.6 * (i + 1) + 3.3, DIR[q][1] * 11.3] })), { id: 'd0', pos: [11.2, 22.2, 0] },
  { id: 'u1g', pos: [-4.4, 28.2, 15] }, { id: 'u2g', pos: [8, 35.2, 13.4] },
  { id: 'c1', pos: [-14, 49.6, 7.6] }, { id: 'c2', pos: [0, 54.8, -9.6] }, { id: 'c3', pos: [11, 61.2, 0] }, { id: 'c4', pos: [0, 66.6, 11.2] },
];
export const HOOPS = [{ id: 'h1', pos: [32.4, 18.6, 43.8] }];   // on ropes, still
export const DECKS = { stern: [-4.5, 4.5, 106, 118.5], bow: [-4.5, 4.5, 75.5, 89], y: 3 };   // the tender, broken in the middle
export const STAY = { from: [50.4, 29.95, -2.2], to: [56.1, 12.1, -41.6], w: 2.4, mouth: [5, 4.2, 3.2, 2.5], what: 'the slope from the Sisters down to the open water' };
export const RAFTS = [{ id: 'north', pos: [56.6, 12, -45], r: 3.4, post: true, yaw: 3.01 }, { id: 'west', pos: [-46, 8, -38], r: 4.6, land: true, yaw: .8 }];   // begin and end of Dov's part
export const SPRIT = { from: [-46.8, 7.4, -35.8], to: [-55.4, 11, -20], r: .8 };
export const BUOY = { x0: -45, x1: 60, z0: -125, z1: -55, from: [56.6, 12, -45], to: [-46, 8, -38] };
// the ways as leaps, for tools/moss-rig.mjs: [what, id, state it wants on leaving]
// the flight home: at once out over the wood, the Sisters before him, along Finch's string of lamps backwards, over the Sisters and down to the tender. Always something of his own way under him
export const HOME = [[-22, 79, 0], [-16, 77.6, 1.5], [-4, 70, 3.4], [12, 60, 4], [30, 51, 3.6], [49, 44.5, -1], [54.6, 38, 12], [54, 34, 24], [53, 30, 38], [44, 26.5, 47], [27, 25.5, 51.5], [12, 27, 55], [4, 25, 66], [2.4, 22.5, 79], [3.8, 13.4, 96], [1.4, 6.5, 107], [0, 3.4, 113]];
// where one may begin, for 'Start anywhere' (Hana)
export const START = [{ name: 'The Sisters', pos: [50, 12, 40.2], yaw: Math.PI }, { name: 'The open water', pos: [56.6, 12, -44], yaw: 3.01 }, { name: 'The flagship', pos: [-42, 17, 1.8], yaw: Math.PI / 2 }, { name: 'Just below Finch', pos: [-42, 47, 1.6], yaw: Math.PI / 2 }];
export const DOOR = { pos: [0, 3, 118.2], yaw: Math.PI }, SPAWN = { pos: [0, 3.1, 113], yaw: Math.PI };
export const SPOONS = [{ id: 'spoon1', pos: [0, 1.1, 110], where: 'the captain\'s cabin under the quarterdeck, through the hole' }, { id: 'spoon2', pos: [68.6, -.3, 27.6], where: 'in the dark hold of the second Sister; ring the lantern' }, { id: 'spoon3', pos: null, where: 'Dov\'s open water' }, { id: 'spoon4', pos: [72, 39.2, 36.6], where: 'beside the look-out' }, { id: 'spoon5', pos: [4, 5.6, 0], where: 'on the captain\'s table before the great window' }];
// the flagship and all that hangs on her stand 22 m west of where they were drawn: far enough that nobody leaps over from the top of the Sisters and misses the open water
const WEST = -22, FLAG = new Set('fm m1 half mz fmtop m58 finch F1 M1 S1 S2 S3 S4 M6 Z1 T1 T2 T3 sf u1 u2 u3 great v1 g2 m0 d0 d1 d2 d3 u1g u2g c1 c2 c3 c4'.split(' '));
for (const l of [NESTS, YARDS, GONGS, SAILS, GUSTS]) for (const o of l) if (FLAG.has(o.id)) for (const k of ['pos', 'to', 'a', 'b']) if (o[k]) o[k][0] += WEST;
for (const m of MASTS) if (m[1] === 0) m[0] += WEST;
export const GREAT = [WEST, 0];   // the great mast
export default { GATE, CATCH, GREAT, START, SHIPS, ship, at, PLANKS, NETS, CANNONS, HELM, LANTERNS, SEA, DIR, dirOf, endOf, NESTS, MASTS, YARDS, SAILS, GUSTS, GONGS, HOOPS, DECKS, STAY, RAFTS, SPRIT, BUOY, HOME, DOOR, SPAWN, SPOONS };
