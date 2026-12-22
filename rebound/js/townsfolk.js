// TOWNSFOLK: the people of the world: Scrap City's plaza, market, streets, diner, drive-in and rail yard, and every
// district past the tunnels. Eight species, a couple of dozen outfits, and everyone is doing something: minding a
// stall, queueing, busking, sweeping, reading the paper, fishing, filming the park, walking the dog (js/pets.js).
//   · They notice Kip: within a few metres they turn their heads to watch him, and some wave.
//   · They get out of the way: ride at someone and they hop aside, then drift back.
//   · They cheer: bank a big combo near them and they throw their arms up. ("People round here notice
//     that," as Nana says.) Bail in front of them and they wince.
//   · They talk, to each other and to Kip (js/chatter.js).
// Nobody blocks a line: they have no collision, and the bot townsfolk.txt checks every path and spot is
// clear of anything solid. Everything is instanced (js/folkparts.js), and people far from the camera aren't drawn.
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { FAN_SPOTS } from './rep.js';
import { KitSet, gearParts, faceParts, wearParts, heldParts, torsoGeo, legGeo, shoeGeo, armGeo, handGeo, HEAD_Y } from './folkparts.js';

const PI = Math.PI, ring = (x, z, r, n = 14) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * PI * 2) * r, z + Math.sin(i / n * PI * 2) * r]);
// walking routes: [points, loop?, walkers]; go: walk (default), jog, tag (kids chasing each other); y: look for the ground from here down
export const ROUTES = [
  { name: 'fountain', area: 'plaza', pts: Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * PI * 2) * 8.6, 4 + Math.sin(i / 16 * PI * 2) * 8.6]), loop: true, n: 3 },
  { name: 'west plaza', area: 'plaza', pts: [[-25, -8.5], [-14, -8.5], [-14, 9.5], [-25, 9.5]], loop: true, n: 3 },
  { name: 'Gutter Street', area: 'street', pts: [[-30, 30.6], [20, 30.6]], loop: false, n: 4 },
  { name: 'the diner', area: 'diner', pts: [[52, 48.6], [66, 48.6]], loop: false, n: 2 },
  { name: 'the dock', area: 'yard', pts: [[68, 106.6], [104, 106.6]], loop: false, n: 2 },
  { name: 'Rust Avenue', area: 'street', pts: [[-119.4, -11.5], [-119.4, 3.4]], loop: false, n: 3 },
  { name: 'the canal road', area: 'street', pts: [[-48, -58.4], [-6, -58.4]], loop: false, n: 2, go: 'jog' },
  { name: 'the waste ground', area: 'street', pts: ring(-52, 72, 4.4), loop: true, n: 3, go: 'tag' },
  // the Galleria: shoppers, once there's something to shop for (need: how many shops must be open; js/mall.js)
  { name: 'the mall floor', area: 'mall', pts: [[-94.6, -21], [-62.4, -21], [-62.4, -9.4], [-62.4, 21], [-94.6, 21]], loop: true, n: 6, need: [1, 2, 3, 4, 5, 6] },
  { name: 'the balcony', area: 'mall', pts: [[-94.4, -22], [-94.4, 22]], loop: false, n: 3, y: 8, need: [2, 4, 7] },
  { name: 'the boardwalk', area: 'pier', pts: [[962, 110], [962, 146], [1001, 146], [1001, 110]], loop: true, n: 5 },
  { name: 'the tide line', area: 'pier', pts: [[1054, 84], [1054, 118]], loop: false, n: 2, go: 'jog' },
  { name: 'the pier', area: 'pier', pts: [[1040, 130.4], [1062, 130.4]], loop: false, n: 2, y: 9 },
  { name: 'the works yard', area: 'works', pts: [[3166, -13.5], [3192, -13.5]], loop: false, n: 2, need: ['shift', 'shift'] }, // back on the night shift (js/shift.js)
  { name: 'the north yard', area: 'works', pts: [[3178, -51.5], [3222, -51.5]], loop: false, n: 2, need: ['shift', 'shift'] },
  { name: 'the dam road', area: 'dam', pts: [[1772, -121], [1880, -121]], loop: false, n: 2 },
  { name: 'the pool deck', area: 'dam', pts: [[1825, -103], [1861, -103], [1861, -81], [1825, -81]], loop: true, n: 2 },
  { name: 'the brick plaza', area: 'hill', pts: [[-1052, -93.5], [-978, -93.5], [-978, -82], [-1052, -82]], loop: true, n: 4 },
  { name: 'the terrace', area: 'hill', pts: [[-1088, -145], [-1061, -145], [-1061, -117], [-1088, -117]], loop: true, n: 3, y: 40 },
  { name: 'platform one', area: 'station', pts: [[-1877, 110], [-1852, 110]], loop: false, n: 2, y: 6 },
  { name: 'the long platform', area: 'station', pts: [[-1886, 173.5], [-1804, 173.5]], loop: false, n: 3, y: 6 },
  { name: 'the flats road', area: 'flats', pts: [[-2574, 143.6], [-2574, 112]], loop: false, n: 2 },
];
// people with a place to be: [x, z, yaw (the way they face), what they do, more]; the acts are in ACTS below
export const SPOTS = [
  // the market stalls: a keeper behind each counter, a customer or two in front
  [-55, -2.75, 0, 'serve', { top: 40, hat: 23 }], [-49.5, -2.75, 0, 'serve', { top: 40, hat: 28 }], [-44, -2.75, 0, 'serve', { top: 40, hat: 26 }],
  [-49.8, 0.3, PI, 'shop', { held: 62 }], [-48.7, 0.6, PI + 0.4, 'point'], [-44.3, 0.5, PI - 0.2, 'shop', { bottom: 50, strap: 56 }],
  [-54.6, 0.7, PI + 0.1, 'shop', { kid: 1, held: 68 }], [-55.6, 0.9, PI - 0.1, 'shop', { bottom: 51, held: 62 }],
  // the food cart: the vendor and a customer
  [14.7, 9.6, -PI / 2, 'cook', { top: 40, hat: 26, held: 69 }], [11.7, 9.2, PI / 2, 'eat', { held: 74 }],
  // the picnic tables
  [13.1, 24.78, 0, 'sit', { held: 61 }], [14.1, 26.22, PI, 'sit', { mode: 'read', strap: 58 }], [17.7, 21.8, 0.2, 'sit', { mode: 'book', held: 71, hat: 23 }],
  // two chatting by the east benches
  [9.6, 13.2, -2.3, 'talk', { grp: 1 }], [10.5, 12.4, 0.8, 'talk', { grp: 1, held: 61 }],
  // the busker by the west plaza, and who's stopped to listen
  [-11.2, -12.2, 0.35, 'busk', { strap: 57, hat: 21, sp: 5, top: 0 }], [-9.2, -9.3, -2.5, 'dance', { kid: 1, bottom: 50, hat: 27 }], [-11.4, -8.9, PI, 'clap', { bottom: 51, hat: 30 }], [-12.6, -9.7, 2.6, 'film', { held: 60 }],
  // Shop Row: window shoppers, and somebody doing the windows
  [-38.4, -34.1, PI, 'shop', { held: 62, bottom: 51 }], [-37.3, -33.8, PI + 0.3, 'talkto', { grp: 2, hat: 20 }], [18.5, -34.4, PI, 'squeegee', { held: 76, top: 47, hat: 31 }], [-4.6, -33.8, 0.6, 'talk', { grp: 3, held: 62 }], [-3.8, -32.8, -2.5, 'talk', { grp: 3, strap: 55 }],
  // watching the skatepark, and the court
  [38.4, -17.4, 0.1, 'watch', { hat: 31, held: 77 }], [39.7, -17.2, -0.2, 'film', { held: 66, hat: 21, top: 43 }], [33.2, 27.4, PI / 2, 'watch', { kid: 1, hat: 20 }], [33.3, 29.2, PI / 2 + 0.2, 'eat', { held: 67 }],
  // bus stop 3 on Gutter Street
  [-36.6, 31.2, 0, 'wait', { top: 45, strap: 56 }], [-39.2, 31.1, 0.3, 'read', { strap: 58, hat: 20 }], [-41, 31.6, 0.2, 'wait', { held: 73, bottom: 51 }],
  // the diner's front, and its side tables
  [58.2, 48.9, PI / 2, 'talk', { grp: 4 }], [59.4, 49.0, -PI / 2, 'talk', { grp: 4, held: 61 }], [69.6, 57.2, -PI / 2, 'eat', { held: 74, hat: 24, top: 41 }],
  // the drive-in snack bar queue
  [-69, 105.0, PI, 'wait', { hat: 20 }], [-69.2, 106.1, PI, 'phone', { held: 60, top: 43 }], [-68.8, 107.2, PI, 'wait', { bottom: 50 }], [-67.9, 107.5, PI + 0.3, 'fidget', { kid: 1, held: 68 }],
  // the Rail Yard: a worker on the dock with a clipboard, and one with a broom
  [76, 105.4, PI / 2, 'clip', { held: 65, hat: 24, top: 41 }], [90, 105.3, 0.2, 'sweep', { held: 64, hat: 24, top: 47 }],
  // Lot 9, Rust Avenue, the half-court, the Deep End
  [-62.4, -39.2, 0.4, 'clip', { held: 65, hat: 20, top: 41 }], [-121.4, -14, PI / 2, 'lean', { hat: 36, top: 48 }], [-121, -26, PI / 2, 'water', { held: 72, hat: 23, top: 40 }], [107.0, 44.6, PI / 2, 'watch', { hat: 25, top: 43 }], [107.0, 46.2, PI / 2, 'clap'], [104.4, 69.6, -PI / 2, 'read', { strap: 58, hat: 23 }], [103.4, 88, -1.2, 'talk', { grp: 5 }], [102.3, 88.7, 1.6, 'talk', { grp: 5, eyes: 36 }],
  // the Galleria's keepers and customers: each comes with a shop
  [-77.3, -24.6, 0, 'cook', { need: 'pretzel', area: 'mall', top: 40, hat: 26, held: 69, sp: 6 }], [-76.6, -21.9, PI, 'eat', { need: 'pretzel', area: 'mall' }], [-75.7, -21.4, PI - 0.3, 'wait', { need: 'pretzel', area: 'mall', kid: 1 }], [-80.9, -23.2, PI, 'shop', { need: 'pretzel', area: 'mall', held: 62 }],
  [-89.7, -24.6, 0, 'serve', { need: 'hats', area: 'mall', top: 45, hat: 23, sp: 8 }], [-93.2, -23.3, PI, 'shop', { need: 'hats', area: 'mall', hat: 29 }], [-92.1, -23, PI + 0.3, 'phone', { need: 'hats', area: 'mall', held: 60, hat: 22 }],
  [-64.7, -24.6, 0, 'serve', { need: 'round', area: 'mall', top: 40, hat: 28, sp: 1 }], [-68.2, -23.2, PI, 'point', { need: 'round', area: 'mall', kid: 1, held: 68 }],
  [-80.7, 24.6, PI, 'serve', { need: 'shoes', area: 'mall', top: 48, eyes: 35, sp: 4 }], [-77.3, 23.2, 0, 'shop', { need: 'shoes', area: 'mall', held: 62, bottom: 51 }], [-76.2, 23, 0.2, 'fidget', { need: 'shoes', area: 'mall', kid: 1 }],
  [-93.1, 24.6, PI, 'serve', { need: 'tapes', area: 'mall', top: 43, hat: 31, eyes: 35, sp: 5 }], [-89.7, 23.2, 0, 'read', { need: 'tapes', area: 'mall', strap: 58 }], [-68.1, 24.6, PI, 'serve', { need: 'glow', area: 'mall', bottom: 51, hat: 30, eyes: 36, sp: 3 }], [-64.8, 23.1, 0, 'film', { need: 'glow', area: 'mall', held: 60 }],
  [-96.6, -1.7, PI / 2, 'serve', { need: 'arcade', area: 'mall', y: 8, top: 47, hat: 31, sp: 2 }], [-94.6, 1.5, -PI / 2, 'dance', { need: 'arcade', area: 'mall', y: 8, kid: 1 }], [-94.2, 2.7, -PI / 2, 'watch', { need: 'arcade', area: 'mall', y: 8, held: 77, kid: 1 }],
  [-71.4, 1.2, 1.4, 'talk', { need: 3, area: 'mall', grp: 8, held: 62 }], [-70.4, 1.7, -2, 'talk', { need: 3, area: 'mall', grp: 8, strap: 55 }], [-87, 13, 2.6, 'busk', { need: 4, area: 'mall', strap: 57, hat: 23, sp: 8 }], [-85.8, 10.9, -0.6, 'dance', { need: 5, area: 'mall', bottom: 50 }], [-88.6, 11.2, 0.8, 'clap', { need: 4, area: 'mall' }], [-63.6, 5.6, 0.9, 'clip', { need: 7, area: 'mall', held: 65, top: 45 }],
  // Rust Flats: people who come out here for the quiet
  [-2571, 126.4, 0.5, 'talk', { grp: 9, hat: 24, top: 41 }], [-2570.2, 127.5, -2.4, 'talk', { grp: 9, held: 61, top: 47 }], [-2600.6, 111.4, PI, 'clip', { held: 65, top: 41, hat: 20 }], [-2579.2, 122.4, -PI / 2, 'watch', { held: 77, hat: 31 }], [-2579, 126, -PI / 2, 'film', { held: 66 }], [-2632, 62, 0.6, 'kite', { kid: 1, hat: 20 }], [-2634.6, 60.6, 0.8, 'point', { hat: 23 }], [-2646, 74, 2.2, 'busk', { strap: 57, hat: 20 }], [-2592, 41, 0.2, 'sweep', { held: 64, top: 47, hat: 24 }], [-2572, 40.6, -0.4, 'read', { strap: 58, hat: 23 }], [-2790, 8, 2.9, 'eat', { held: 74 }], [-2788.6, 8.4, 3.0, 'watch', { hat: 21 }], [-2786, 7.2, 3.1, 'film', { held: 66 }],
  // the Ironworks, once it's theirs again (js/shift.js)
  ...[[-17.4, 53.4, 0.3, 'clip', { top: 41, held: 65 }], [11, 50.4, 2.6, 'talk', { grp: 21, top: 47, held: 61 }], [12, 49.2, -0.7, 'talk', { grp: 21, top: 41 }], [13.2, 50.6, -1.9, 'talk', { grp: 21, top: 47 }], [-35, 47, 1.2, 'eat', { top: 47, held: 74 }], [-33.6, 47.8, -2.1, 'eat', { top: 41, held: 74 }], [-34, -15.4, 0.6, 'sweep', { top: 41, held: 64 }], [23, 32.2, PI, 'film', { kid: 1, held: 0 }], [31.6, 32.4, PI, 'clap', { top: 47 }], [-6.6, -60.6, 0.4, 'lean', { top: 41, held: 61 }], [9, -86, -2.62, 'photo', { held: 66, top: 47 }], [-12, -84, 2.5, 'point', { top: 41 }]].map(([x, z, yaw, act, o]) => [3200 + x, z, yaw, act, { need: 'shift', hat: o.kid ? 20 : 24, ...o }]),
  // Saltwater Pier: the kiosk, the beach, the end of the pier
  [983, 93.2, 0, 'wait', { hat: 23 }], [984.6, 93.0, 0.1, 'eat', { held: 67, kid: 1 }], [1022, 112, PI / 2, 'lie', { strap: 78, eyes: 36 }], [1024.5, 114.4, PI / 2, 'lie', { strap: 78, eyes: 36, bottom: 0 }], [1035, 147, 2.4, 'dig', { kid: 1, hat: 23 }], [1036.4, 146.2, -2, 'dig', { kid: 1 }], [1049, 151, PI / 2, 'surfer', { held: 75, eyes: 36 }], [1096.4, 119, PI / 2, 'fish', { held: 70, hat: 23, y: 9 }], [1096.4, 125, PI / 2, 'fish', { held: 70, hat: 20, y: 9 }], [1000.5, 151, 1.4, 'film', { held: 66, hat: 23 }], [975, 136, -0.6, 'busk', { strap: 57, hat: 36, eyes: 36 }], [976.4, 138.4, -2.6, 'dance', { bottom: 50 }],
  // Coyote Dam: the filling station, the motel pool, tourists
  [1794, -167, 2.2, 'clip', { held: 65, top: 47, hat: 20 }], [1866.4, -146, -2.6, 'film', { held: 66, hat: 23 }], [1868, -146.2, -2.8, 'point', { hat: 23, eyes: 36 }], [1798, -122, PI, 'thumb', { held: 73, hat: 21 }], [1828, -108, 0.2, 'sweep', { held: 64, top: 40 }], [1845, -108.4, 0, 'lie', { strap: 78, eyes: 36 }], [1866, -94, 0.4, 'read', { strap: 58, hat: 23 }],
  // Mission Hill: the fountain, the vines, the plaza
  [-1043, -172.4, PI, 'talk', { grp: 6, bottom: 50 }], [-1041.8, -172.2, -2.2, 'talk', { grp: 6, held: 61 }], [-1070, -165, 1.2, 'water', { held: 72, hat: 23, top: 47 }], [-1016, -90.4, PI, 'busk', { strap: 57, hat: 23 }], [-1014.4, -92.6, 0.2, 'clap', { bottom: 51 }], [-1017.6, -92.8, 0.4, 'dance', { kid: 1 }], [-1034, -85.4, 1.5, 'watch', { held: 77, hat: 31 }], [-1070, -83, 0.5, 'photo', { held: 66 }], [-985, -86, -1.4, 'read', { strap: 58 }],
  // Junction Yard: people still waiting for a train
  [-1868, 111, 0, 'wait', { held: 73, hat: 20, y: 6 }], [-1862, 111.4, 0.2, 'read', { strap: 58, y: 6 }], [-1834, 111, 0, 'wait', { bottom: 51, held: 73, y: 6 }], [-1832.9, 111.2, 0, 'fidget', { kid: 1, y: 6 }], [-1820, 111, PI, 'sweep', { held: 64, top: 41, hat: 24, y: 6 }], [-1874, 134.4, 1, 'talk', { grp: 7 }], [-1873, 135, -2, 'talk', { grp: 7, strap: 55 }], [-1850, 172.4, PI, 'phone', { held: 60, y: 6 }], [-1822, 172.2, PI, 'sleep', { strap: 0, hat: 23, y: 6 }],
];
const SHIRT = [0xd8483a, 0x3f7fc4, 0xf0c33c, 0x5fae7b, 0xe8e1d0, 0x8a5ac8, 0x2f8a8a, 0xe07a3a, 0x50607a, 0xe87aa8];
const PANTS = [0x2a2a3a, 0x3a4a6a, 0x5a4636, 0x2f3a2f, 0x6a6a72, 0x8a6a4a];
const SHOE = [0xf4f1ea, 0x1f1c24, 0xd8483a, 0x3f7fc4, 0xf0c33c];
const ACC = [0xe0504a, 0x3f8fd4, 0xf2c23c, 0x2fa89a, 0x6a4ac0, 0xf07a3a, 0xe8e1d0, 0xff6fae, 0x4a5470];
// fur by species: cat, dog, bear, mouse, fox, pig, duck, sheep
const FURS = [[0xe8a04a, 0x6a6a74, 0xe8e0d0, 0x4a4048], [0xc89a62, 0x8a5a3a, 0xe8d8b8, 0x5a4a44], [0x7a5238, 0xb07a4a, 0x4a3a38], [0x9a9aa4, 0xc8b8a8, 0xe8e4de], [0xe0743a, 0xc85a30], [0xf0a8a0, 0xe8b8a8], [0xf8f4e8, 0xffe08a, 0x6a9a8a], [0x5a4a48, 0xd8c8b0]];
const DRAW = 40, NEAR = 13, MAXV = 56; // metres: how far people are drawn, how far they keep an ink line; the most drawn at once

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ================================================================ what people do
// A pose is 19 numbers: each arm [swing, turn in, spread, elbow], then lean, turn, roll, head pitch, head turn, lift,
// then each leg [hip, knee], then head tilt. Acts fill one in; the crowd eases from pose to pose.
const L = 0, R = 4, LEAN = 8, TURN = 9, ROLL = 10, HX = 11, HY = 12, LIFT = 13, HL = 14, KL = 15, HR = 16, KR = 17, HZ = 18, NP = 19;
const arm = (A, k, a, b, c, d) => { A[k] = a; A[k + 1] = b; A[k + 2] = c; A[k + 3] = d; };
const S = Math.sin, now = (t, p, every, len) => { const k = (t + p.phase * 5) % every; return k < len ? S(k / len * PI) : 0; }; // a thing done now and then
const seat = (A) => { A[HL] = A[HR] = -1.5; A[KL] = A[KR] = 1.45; A[LIFT] = -0.47; };
const beat = (t) => Math.abs(S(t * PI * 1.9));
export const ACTS = {
  idle(A, p, t) { arm(A, L, 0.04 + S(t * 1.1 + p.phase) * 0.04, 0, 0.12, -0.18); arm(A, R, p.held === 62 || p.held === 73 ? 0.02 : 0.06, 0, 0.13, p.held === 62 || p.held === 73 ? -0.05 : -0.2); A[ROLL] = S(t * 0.45 + p.phase) * 0.035; A[HY] = S(t * 0.37 + p.phase * 2) * 0.45; A[HX] = S(t * 0.8 + p.phase) * 0.04; },
  fidget(A, p, t) { ACTS.idle(A, p, t); const k = now(t, p, 7, 1.6), j = now(t, p, 5, 0.8); arm(A, L, -2.4 * k, 0.3, 0.2, -0.7 * k); A[LIFT] = j * Math.abs(S(t * 11)) * 0.16; A[TURN] = S(t * 1.7 + p.phase) * 0.35; if (p.held === 68) arm(A, R, -1.2, 0.1, 0.1, -0.5); },
  serve(A, p, t) { const k = now(t, p, 6.5, 2.2), w = S(t * 7) * k; arm(A, L, -0.75 - k * 0.5, 0.25, 0.12, -0.75 + w * 0.3); arm(A, R, -0.75, 0.25, 0.12 + k * 0.4, -0.75 - w * 0.3); A[LEAN] = 0.1; A[HY] = S(t * 0.6 + p.phase) * 0.5; A.talk = k; },
  cook(A, p, t) { const k = S(t * 6); arm(A, L, -0.6, 0.4, 0.1, -0.9); arm(A, R, -0.7, 0.2, 0.1, -0.75 + k * 0.18); A[LEAN] = 0.14; A[HX] = 0.32; A[HY] = S(t * 0.5) * 0.2; },
  shop(A, p, t) { ACTS.idle(A, p, t); const k = now(t, p, 8, 2.6); arm(A, L, -0.3 - k * 0.9, 0.5, 0.1, -1.3 - k * 0.5); A[LEAN] = 0.06 + k * 0.12; A[HX] = 0.16; A[HY] = S(t * 0.7 + p.phase) * 0.4; if (p.held === 68) arm(A, R, -1.1, 0.1, 0.1, -0.5); },
  point(A, p, t) { ACTS.idle(A, p, t); const k = now(t, p, 6, 2.4); arm(A, R, -1.45 * k, 0.1, 0.12, -0.2); A[HX] = 0.05; A.talk = k; },
  eat(A, p, t) { const k = now(t, p, 3.6, 1.3); arm(A, L, -0.1, 0, 0.12, -0.3); arm(A, R, -0.6 - k * 0.4, 0.55, 0.05, -1.5 - k * 0.35); A[HX] = 0.05 + k * 0.12; A.munch = 1 - k; },
  talk(A, p, t) { // take turns: whoever's turn it is waves their hands about
    const turn = Math.floor((t + p.grp * 7.3) / 3.1) % 2 === (p.seat || 0) % 2, a = S(t * 5.1 + p.phase), b = S(t * 3.7 + p.phase); if (turn) { arm(A, L, -0.55 + a * 0.3, 0.1, 0.3 + b * 0.12, -1.0 + b * 0.4); arm(A, R, p.held ? -0.35 : -0.6 - a * 0.3, 0.1, 0.25, p.held ? -1.2 : -1.0 - b * 0.4); A[HX] = a * 0.07; A[HZ] = b * 0.08; A[LEAN] = 0.05; A.talk = 1; } else { arm(A, L, -0.15, 0.7, 0.05, -1.55); arm(A, R, -0.15, 0.7, 0.05, -1.55); if (p.held) arm(A, R, -0.35, 0.3, 0.1, -1.4); A[HX] = Math.max(0, S(t * 3.4 + p.phase)) * 0.14; A[ROLL] = 0.03; }
  },
  talkto(A, p, t) { ACTS.talk(A, { ...p, grp: p.grp || 0, seat: 0 }, t); A[TURN] = -0.7; },
  busk(A, p, t) { const k = S(t * PI * 3.8); arm(A, L, -0.95, -0.15, 0.3, -1.15); arm(A, R, -0.35, 0.75, 0.15, -1.1 + k * 0.28); A[HX] = beat(t) * 0.14; A[HZ] = S(t * PI * 0.95) * 0.14; A[ROLL] = S(t * PI * 0.95) * 0.05; A[KR] = beat(t) * 0.25; A[HR] = -beat(t) * 0.12; A.sing = 1; },
  dance(A, p, t) { const k = S(t * PI * 1.9 + p.phase), b = beat(t); arm(A, L, -1.9 + k * 0.7, 0.1, 0.5, -0.7); arm(A, R, -1.9 - k * 0.7, 0.1, 0.5, -0.7); A[LIFT] = b * 0.1; A[TURN] = S(t * 0.95 * PI + p.phase) * 0.6; A[ROLL] = k * 0.12; A[HL] = -Math.max(0, k) * 0.6; A[KL] = Math.max(0, k) * 0.9; A[HR] = -Math.max(0, -k) * 0.6; A[KR] = Math.max(0, -k) * 0.9; A.glad = 1; },
  clap(A, p, t) { const k = beat(t) * 0.35; arm(A, L, -1.0, 0.35 + k, 0, -0.75); arm(A, R, -1.0, 0.35 + k, 0, -0.75); A[HZ] = S(t * PI * 0.95 + p.phase) * 0.1; A[LIFT] = beat(t) * 0.02; A.glad = 1; },
  film(A, p, t) { arm(A, L, -1.05, 0.55, 0.05, -0.95); arm(A, R, -1.05, 0.3, 0.05, -1.0); A[TURN] = S(t * 0.5 + p.phase) * 0.25; A[HX] = 0.04; },
  photo(A, p, t) { ACTS.film(A, p, t); const k = now(t, p, 5, 2.2); A[HL] = A[HR] = -k * 0.7; A[KL] = A[KR] = k * 1.25; A[LIFT] = -k * 0.12; A[LEAN] = k * 0.15; },
  watch(A, p, t) { ACTS.idle(A, p, t); if (p.held === 77) arm(A, R, -0.35, -0.2, 0.25, -0.9); else arm(A, R, -0.15, 0.7, 0.05, -1.55); if (p.held !== 77) arm(A, L, -0.15, 0.7, 0.05, -1.55); const k = now(t, p, 9, 1.4); A[HX] = k * 0.15; A[HY] = S(t * 0.8 + p.phase) * 0.55; },
  wait(A, p, t) { ACTS.idle(A, p, t); const k = now(t, p, 8, 2.0), tap = (t * 2.6 + p.phase) % 6 < 3 ? Math.max(0, S(t * 9)) : 0; arm(A, L, -0.55 * k, 0.75 * k, 0.1, -0.2 - 1.45 * k); A[HX] = k * 0.35; if (k < 0.2) A[HY] = S(t * 0.5 + p.phase) * 0.9; A[HR] = -tap * 0.12; A[KR] = tap * 0.14; },
  read(A, p, t) { arm(A, L, -0.85, 0.35, 0.22, -0.95); arm(A, R, -0.85, 0.35, 0.22, -0.95); A[HX] = 0.26; A[HY] = S(t * 0.9 + p.phase) * 0.16; const k = now(t, p, 11, 1.2); A[LEAN] = -k * 0.06; A[HX] -= k * 0.3; },
  sit(A, p, t) { if (p.mode === 'read') ACTS.read(A, p, t); else if (p.mode === 'book') { arm(A, L, -0.5, 0.65, 0.05, -1.15); arm(A, R, -0.5, 0.35, 0.05, -1.25); A[HX] = 0.38; } else if (p.held === 61) { const k = now(t, p, 7, 1.8); arm(A, L, -0.6, 0.3, 0.1, -0.5); arm(A, R, -0.6 - k * 0.4, 0.45, 0.05, -1.0 - k * 0.8); A[HX] = -k * 0.12; A[HY] = S(t * 0.4 + p.phase) * 0.6; } else { arm(A, L, -0.6, 0.2, 0.1, -0.45); arm(A, R, -0.6, 0.2, 0.1, -0.45); } seat(A); const k = S(t * 1.8 + p.phase); if (p.kid) A[KL] = 1.45 + k * 0.4, A[KR] = 1.45 - k * 0.4; },
  phone(A, p, t) { arm(A, L, -0.15, 0.7, 0.05, -1.5); arm(A, R, -0.55, 0.45, 0.05, -1.45 + S(t * 9) * 0.02); A[HX] = 0.38; A[ROLL] = 0.04; const k = now(t, p, 9, 1.5); A[HX] -= k * 0.3; A.glad = k > 0.3; },
  clip(A, p, t) { const k = S(t * 11) * (now(t, p, 6, 3) > 0.1 ? 0.12 : 0); arm(A, R, -0.55, 0.45, 0.05, -1.05); arm(A, L, -0.75, 0.75 + k, 0, -1.15); const u = now(t, p, 7, 2.2); A[HX] = 0.36 - u * 0.45; A[HY] = u * S(t * 1.3) * 0.7; },
  sweep(A, p, t) { const k = S(t * 2.5 + p.phase); arm(A, L, -0.95, 0.5, 0, -0.5); arm(A, R, -0.6, 0.45, 0, -0.55); A[TURN] = k * 0.42; A[LEAN] = 0.2; A[HX] = 0.24; A.brush = k; },
  squeegee(A, p, t) { const k = S(t * 1.5); arm(A, L, -1.7 + k * 0.35, 0.35, 0, -0.5); arm(A, R, -2.0 + k * 0.45, 0.25, 0, -0.35); A[HX] = -0.3; A.wipe = k; },
  water(A, p, t) { arm(A, L, 0.05, 0, 0.15, -0.3); arm(A, R, -0.95, 0.1, 0.05, -0.35); A[LEAN] = 0.18; A[HX] = 0.3; A[TURN] = S(t * 0.7 + p.phase) * 0.35; A.pour = 1; },
  lean(A, p, t) { ACTS.idle(A, p, t); arm(A, L, -0.15, 0.7, 0.05, -1.55); arm(A, R, -0.15, 0.7, 0.05, -1.55); A[LEAN] = -0.1; A[HR] = -0.45; A[KR] = 0.95; },
  kite(A, p, t) { const k = S(t * 1.3 + p.phase); arm(A, L, -2.2 + k * 0.15, 0.3, 0.1, -0.5); arm(A, R, -2.35 + k * 0.2, 0.3, 0.1, -0.35); A[LEAN] = -0.12 + k * 0.05; A[HX] = -0.42; A[HY] = k * 0.2; A.glad = 1; },
  thumb(A, p, t) { ACTS.idle(A, p, t); arm(A, L, -1.35 + S(t * 2) * 0.08, -0.4, 0.2, -0.1); A[HY] = 0.6; },
  dig(A, p, t) { const k = S(t * 4 + p.phase); arm(A, L, -1.1 + k * 0.3, 0.2, 0, -0.35); arm(A, R, -1.1 - k * 0.3, 0.2, 0, -0.35); A[HL] = A[HR] = -1.9; A[KL] = A[KR] = 2.4; A[LIFT] = -0.42; A[LEAN] = 0.3; A[HX] = 0.1; },
  fish(A, p, t) { const k = now(t, p, 12, 1.4); arm(A, L, -0.8 - k * 0.6, 0.45, 0, -0.75); arm(A, R, -0.6 - k * 0.6, 0.35, 0, -0.95); A[LEAN] = -k * 0.15; A[HY] = S(t * 0.4 + p.phase) * 0.4; A.rod = 0.9 - k * 0.7; },
  surfer(A, p, t) { ACTS.idle(A, p, t); arm(A, R, -0.1, -0.5, 0.75, -0.7); arm(A, L, -1.9 * now(t, p, 9, 3), 0.7, 0.2, -1.6 * now(t, p, 9, 3) - 0.15); },
  lie(A, p, t) { A[LEAN] = -1.53; arm(A, L, -2.7, 0.3, 0.45, -1.4); arm(A, R, 0.05, 0, 0.3, -0.2); A[LIFT] = 0.21; A[HL] = -0.75; A[KL] = 1.3; A[HX] = 0.3; A[HR] = S(t * 1.4 + p.phase) * 0.04; A.lie = 1; },
  sleep(A, p, t) { arm(A, L, -0.15, 0.7, 0.05, -1.55); arm(A, R, -0.15, 0.7, 0.05, -1.55); A[HX] = 0.5 + S(t * 0.9) * 0.06; A[ROLL] = S(t * 0.45) * 0.05; A.doze = 1; },
  walk(A, p, t) {
    const jog = p.go !== 'walk', ph = p.ph, w = S(ph), k = jog ? 0.85 : 0.5, held = p.held; A[HL] = -w * k; A[HR] = w * k; A[KL] = 0.12 + Math.max(0, Math.cos(ph)) * (jog ? 1.5 : 0.8); A[KR] = 0.12 + Math.max(0, -Math.cos(ph)) * (jog ? 1.5 : 0.8); A[LIFT] = Math.abs(Math.cos(ph)) * (jog ? 0.1 : 0.035) - 0.02; A[LEAN] = jog ? 0.16 : 0.03; A[TURN] = w * 0.07; A[ROLL] = Math.cos(ph) * 0.03;
    arm(A, L, w * (jog ? 0.9 : 0.5), 0.1, 0.1, jog ? -1.4 : -0.3 - Math.max(0, -w) * 0.25); arm(A, R, -w * (jog ? 0.9 : 0.5), 0.1, 0.1, jog ? -1.4 : -0.3 - Math.max(0, w) * 0.25);
    if (held === 60) { arm(A, R, -0.55, 0.45, 0.05, -1.45); A[HX] = 0.32; } else if (held === 61 || held === 67) arm(A, R, -0.4 - w * 0.06, 0.35, 0.05, -1.35); else if (held === 62 || held === 73) arm(A, R, -w * 0.18, 0, 0.14, -0.05); else if (held === 68) arm(A, R, -1.0, 0.1, 0.1, -0.6); else if (held === 71) { arm(A, R, -0.5, 0.35, 0.05, -1.25); A[HX] = 0.34; } if (p.dog) arm(A, L, -0.45, 0, 0.15, -0.5);
    if (p.go === 'tag') { arm(A, L, -1.5 + w * 0.5, 0, 0.5, -0.2); arm(A, R, -1.5 - w * 0.5, 0, 0.5, -0.2); A.glad = 1; }
  },
};

export class Townsfolk {
  constructor(game) {
    this.g = game; this.people = []; this.cheerT = 0; this.blocked = [];
    const r = rng(7), r2 = rng(19), pick = (a) => a[Math.floor(r() * a.length)], pick2 = (a) => a[Math.floor(r2() * a.length)]; // looks drawn from their own stream: who stands where stays put
    const col = (h) => new THREE.Color(h), some = (chance, list) => (r2() < chance ? pick2(list) : 0); let last = 0;
    const mk = (o) => {
      let sp = o.sp; if (!sp) { do sp = 1 + Math.floor(r2() * 8); while (sp === last); } last = sp; // never two of a kind side by side
      const kid = !!o.kid, p = { x: 0, z: 0, y: 0, yaw: 0, ox: 0, oz: 0, hop: 0, head: 0, cheer: 0, ouch: 0, wave: 0, waveCD: r() * 8, say: 0, phase: r() * 6.28, ph: r() * 6.28, h: kid ? 0.66 + r() * 0.08 : 0.92 + r() * 0.18, w: kid ? 1 : 0.86 + r2() * 0.34, big: kid ? 1.22 : 1,
        sp, shirt: col(pick(SHIRT)), pants: col(pick(PANTS)), fur: col(pick2(FURS[sp - 1])), shoe: col(pick2(SHOE)), acc: col(pick2(ACC)), go: 'walk', act: 'idle',
        hat: some(0.5, sp === 7 || sp === 8 ? [20, 23, 25] : [20, 21, 22, 23, 25, 27, 29, 30, 31]), eyes: some(0.2, [35, 35, 36]), top: some(0.6, [43, 44, 45, 46, 46, 47, 48]), bottom: some(0.25, [50, 51]), strap: some(0.2, [55, 56]), held: 0, pose: new Float32Array(NP), fresh: true, ...o };
      if (p.sp === 1 || p.hat === 36) p.hat = p.hat === 36 ? 0 : p.hat; if (p.strap >= 57 && p.top === 48) p.top = 0; this.people.push(p); return p;
    };
    const CARRY = [60, 61, 62, 0, 0, 67, 71, 0, 62];
    for (const rt of ROUTES) {
      const segs = [], pts = rt.loop ? [...rt.pts, rt.pts[0]] : rt.pts; let len = 0;
      for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az); segs.push({ ax, az, bx, bz, l, s0: len }); len += l; }
      rt.segs = segs; rt.len = len; const go = rt.go || 'walk';
      for (let k = 0; k < rt.n; k++) { const p = mk({ rt, area: rt.area, need: rt.need?.[k], s: (go === 'tag' ? k * 2.1 : (k + r() * 0.5) / rt.n * (rt.loop ? len : len * 2)), speed: go === 'jog' ? 2.6 + r() * 0.4 : go === 'tag' ? 3.1 : 1.0 + r() * 0.4, go, act: 'walk', kid: go === 'tag', stop: 6 + r() * 14 }); if (go === 'walk') p.held = pick2(CARRY); else { p.strap = p.bottom = 0; p.hat = go === 'jog' ? 25 : p.hat; } }
    }
    const seats = {}; for (const [x, z, yaw, act, o = {}] of [...SPOTS, ...FAN_SPOTS]) { const p = mk({ x, z, yaw, home: yaw, act, area: x > 2600 ? 'works' : x < -2000 ? 'flats' : x > 700 && x < 1300 ? 'pier' : x > 1500 ? 'dam' : x < -1500 ? 'station' : x < -700 ? 'hill' : z > 95 && x > 50 ? 'yard' : z > 45 && x > 40 ? 'diner' : Math.abs(x) < 60 && z < 28 && z > -36 ? 'plaza' : 'street', ...o }); if (o.fan !== undefined) { p.shirt.set(0xf29d2a); p.acc.set(0xf29d2a); } if (o.grp) { p.seat = seats[o.grp] || 0; seats[o.grp] = p.seat + 1; } }
    for (const p of this.people) if (!p.rt) p.y = this.groundAt(p.x, p.z, this.topOf(p)); // ground heights for the standers
    this.check(); this.build();
  }
  topOf(p) { const s = SPOTS.find((q) => q[0] === p.x && q[1] === p.z); return s?.[4]?.y ?? 3; }
  groundAt(x, z, yMax = 3) { return this.g.world.ground(x, z, yMax, this._g || (this._g = { normal: new THREE.Vector3() })).y; }

  // a route point and its heading at distance s
  routeAt(rt, s) {
    let d = rt.loop ? ((s % rt.len) + rt.len) % rt.len : ((s % (rt.len * 2)) + rt.len * 2) % (rt.len * 2), back = false;
    if (!rt.loop && d > rt.len) { d = rt.len * 2 - d; back = true; }
    const sg = rt.segs.find((q) => d <= q.s0 + q.l) || rt.segs[rt.segs.length - 1];
    const t = (d - sg.s0) / sg.l, dx = sg.bx - sg.ax, dz = sg.bz - sg.az;
    return [sg.ax + dx * t, sg.az + dz * t, Math.atan2(back ? -dx : dx, back ? -dz : dz)];
  }

  // every route and spot must be clear of anything solid (for the bot, and as a guard while building)
  check() {
    const cw = this.g.world, bad = this.blocked;
    const solidAt = (x, z, top) => {
      const y = this.groundAt(x, z, top);
      for (const c of cw.colliders) {
        if (c.y1 < y + 0.3 || c.y0 > y + 1.5) continue;
        const [lx, lz] = c.toLocal(x, z); if (c.inside(lx, lz)) return true;
      }
      return false;
    };
    for (const rt of ROUTES) for (let s = 0; s < rt.len; s += 0.5) { const [x, z] = this.routeAt(rt, s); if (solidAt(x, z, rt.y || 3)) { bad.push(`${rt.name} @${x.toFixed(1)},${z.toFixed(1)}`); break; } }
    for (const p of this.people) if (!p.rt && solidAt(p.x, p.z, this.topOf(p))) bad.push(`spot @${p.x},${p.z}`);
  }

  build() {
    const mat = toon(0xffffff, { cache: false }), low = this.g.low, V = this.max = low ? 30 : MAXV;
    const mk = (geo, m, n) => { const im = new THREE.InstancedMesh(geo, m, n); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; im.count = 0; this.g.scene.add(im); return im; };
    this.torso = mk(torsoGeo(), mat, V); this.headM = mk(new THREE.SphereGeometry(0.25, 13, 8).translate(0, HEAD_Y, 0), mat, V); this.legs = mk(legGeo(), mat, V * 4); this.arms = mk(armGeo(), mat, V * 4); this.shoes = mk(shoeGeo(), mat, V * 2); this.hands = mk(handGeo(), mat, V * 2);
    this.blob = mk(new THREE.CircleGeometry(0.42, 16).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }), V);
    const sc = this.g.scene; this.gear = new KitSet(sc, gearParts(), V, !low); this.face = new KitSet(sc, faceParts(), V, false); this.wear = new KitSet(sc, wearParts(), 24, !low); this.held = new KitSet(sc, heldParts(), 16, !low); this.kits = [this.gear, this.face, this.wear, this.held];
    this.tinted = [this.torso, this.headM, this.legs, this.arms, this.shoes, this.hands]; for (const im of this.tinted) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(im.count * 3 || im.instanceMatrix.count * 3), 3);
    // an ink outline like Kip's: the same shapes drawn again, back faces only, a little fatter; they share the poses
    this.inks = low ? [] : [this.torso, this.headM, this.legs, this.arms, this.shoes, this.hands].map((o) => { const im = mk(o.geometry, outline(0.013), 1); im.instanceMatrix = o.instanceMatrix; im.instanceColor = null; im._of = o; return im; });
    this._B = new THREE.Matrix4(); this._M = new THREE.Matrix4(); this._N = new THREE.Matrix4(); this._O = new THREE.Matrix4(); this._e = new THREE.Euler(); this._A = new Float32Array(NP);
  }

  // a big banked combo near people: they cheer
  // somebody who only turns up once a shop (or enough of them) is open
  away(p) { const m = this.g.mall; if (p.need === undefined) return false; if (p.need === 'rep3') return !(this.g.rep?.rank >= 3); if (p.need === 'shift') return this.g.act3?.s.step !== 'done'; return !(m && (typeof p.need === 'string' ? m.isOpen(p.need) : m.count >= p.need)); }
  onBank(score) {
    if (score < 1500) return;
    const P = this.g.player.pos; let n = 0;
    for (const p of this.people) if (!p.hid && Math.hypot(p.x + p.ox - P.x, p.z + p.oz - P.z) < 16) { p.cheer = 1.6 + Math.random() * 0.4; n++; }
    if (n >= 3 && this.cheerT <= 0 && !this.g.opening?.hush) { this.g.hud.toast(['The crowd goes wild!', 'Somebody whistles!', 'People are watching!'][Math.floor(Math.random() * 3)], 'good'); this.cheerT = 12; }
    this.lastCheer = n; if (n) this.g.chatter?.crowd('cheer', score);
  }
  // Kip goes down hard: people near wince
  onBail() { const P = this.g.player.pos; let n = 0; for (const p of this.people) if (!p.hid && Math.hypot(p.x + p.ox - P.x, p.z + p.oz - P.z) < 13) { p.ouch = 1.3 + Math.random() * 0.4; n++; } if (n) this.g.chatter?.crowd('ouch'); return n; }
  // whoever is nearest to a point and could say something
  nearest(at, R = 6, ok = null) { let b = null, bd = R; for (const p of this.people) { if (p.hid) continue; const d = Math.hypot(p.x + p.ox - at.x, p.z + p.oz - at.z); if (d < bd && Math.abs(p.y - at.y) < 3 && (!ok || ok(p))) { b = p; bd = d; } } return b; }

  update(dt) {
    const g = this.g, P = g.player, kp = P.pos, cam = g.camera.position, t = this.time = g.entities?.time ?? 0;
    this.cheerT -= dt; const bail = P.state === 'bail'; if (bail && !this._bail) this.onBail(); this._bail = bail;
    const fast = P.speedH > 2.2, quiet = g.cine?.on || g.dlg || g.opening?.hush; let vis = 0;
    const far = this._far ||= [], near = this._near ||= []; far.length = near.length = 0;
    for (const p of this.people) {
      if (p.need !== undefined && (p.hid = this.away(p))) { p.fresh = true; p.dd = 1e9; continue; }
      // walk the route (people pause while Kip is right next to them, and stop now and then of their own accord)
      if (p.rt) {
        const hold = p.cheer > 0 || p.ouch > 0 || p.wave > 0, by = Math.hypot(p.x - kp.x, p.z - kp.z) < 2.2, rest = p.go === 'walk' && (p.stop -= dt) < 0; if (p.stop < -3.2) p.stop = 9 + Math.random() * 16;
        p.walking = !by && !hold && !rest; if (p.walking) { p.s += p.speed * dt; p.ph += p.speed * dt * (p.go === 'walk' ? 4.6 : 3.4) / p.h; }
        const [x, z, yaw] = this.routeAt(p.rt, p.s); p.x = x; p.z = z; p.yaw += wrap(yaw - p.yaw) * Math.min(1, dt * 6);
      }
      const wx = p.x + p.ox, wz = p.z + p.oz, cx = cam.x - wx, cz = cam.z - wz, dd = cx * cx + cz * cz; p.dd = dd; p.cheer -= dt; p.ouch -= dt; p.hop -= dt; p.wave -= dt; p.say -= dt; p.waveCD -= dt;
      if (dd > DRAW * DRAW) { p.fresh = true; if (Math.abs(p.ox) + Math.abs(p.oz) > 0.02 && dd < 1e4) { p.ox *= 1 - Math.min(1, dt * 0.8); p.oz *= 1 - Math.min(1, dt * 0.8); } continue; }
      if (p.rt) { p._gy = (p._gy ?? 0) - dt; if (p._gy <= 0) { p._gy = 0.3; p.y = this.groundAt(p.x, p.z, p.rt.y || 3); } }
      // Kip close: turn the head to watch; ride at them and they hop aside
      const dx = kp.x - wx, dz = kp.z - wz, d = Math.hypot(dx, dz), level = Math.abs(kp.y - p.y) < 4, sees = d < 9 && level && p.act !== 'sleep' && p.act !== 'lie';
      const want = sees ? wrap(Math.atan2(dx, dz) - p.yaw) : 0; p.head += (clamp(want, -1.1, 1.1) - p.head) * Math.min(1, dt * 5); p.look = sees && Math.abs(want) < 2 ? 1 : 0;
      if (d < 1.7 && fast && Math.abs(kp.y - p.y) < 2) {
        const k = (1.9 - d) / (d || 1); p.ox -= dx * k * Math.min(1, dt * 10); p.oz -= dz * k * Math.min(1, dt * 10);
        if (p.hop <= 0) { p.hop = 0.35; p.dodged = (p.dodged || 0) + 1; p.shock = 1.1; if (!quiet) g.chatter?.dodge(p); }
      } else if (d > 3) { p.ox *= 1 - Math.min(1, dt * 0.8); p.oz *= 1 - Math.min(1, dt * 0.8); }
      p.shock = (p.shock || 0) - dt; if (d < 5.5 && level && !quiet && !fast && p.waveCD <= 0 && Math.abs(want) < 1.2 && !['busk', 'sit', 'sleep', 'lie', 'read', 'film', 'dance', 'cook'].includes(p.act)) { p.waveCD = 26 + Math.random() * 25; if (p.held !== 73) p.wave = 1.5; }
      if (g.shopCard?.on && d < 2.4 && p.act !== 'serve') continue; // room at the counter while he's trying things on
      if (dd < 200 && g.cine?.blocks(wx, wz) && !g.cine.scene?.cast?.includes(p)) continue; /* (unless they're in the scene) */ (dd > NEAR * NEAR ? far : near).push(p); // the near ones fill the front slots: only they get an ink outline
    }
    if (near.length + far.length > this.max) far.sort((a, b) => a.dd - b.dd); const lim = this.max; for (const k of this.kits) k.start();
    for (const p of near) if (vis < lim) this.pose(p, vis++, t, dt, true); const nn = vis; for (const p of far) if (vis < lim) this.pose(p, vis++, t, dt, false); for (const k of this.kits) k.finish();
    for (const im of this.tinted) { const k = im.instanceMatrix.count / lim; im.count = vis * k; im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; }
    this.blob.count = vis; this.blob.instanceMatrix.needsUpdate = true; for (const im of this.inks) im.count = nn * (im._of.instanceMatrix.count / lim); this.visible = vis;
  }

  pose(p, i, t, dt, near) {
    const A = this._A, C = p.pose, e = this._e, B = this._B, M = this._M, N = this._N, O = this._O; A.fill(0); A.talk = A.sing = A.munch = A.glad = A.doze = A.lie = A.brush = A.wipe = A.rod = 0;
    const cheer = p.cheer > 0, ouch = p.ouch > 0 && !cheer, act = p.rt ? (p.walking ? 'walk' : 'idle') : p.act; (ACTS[act] || ACTS.idle)(A, p, t);
    if (p.rt && !p.walking && p.held === 60) ACTS.phone(A, p, t); if (p.look && !A.lie && !A.sing) { A[HY] = 0; A[HX] *= 0.3; }
    const seated = act === 'sit' || act === 'dig' || A.lie;
    if (cheer) { const k = S(t * 10 + p.phase); arm(A, L, -2.75 + k * 0.2, 0, 0.3, -0.25 - k * 0.2); arm(A, R, -2.75 - k * 0.2, 0, 0.3, -0.25 + k * 0.2); if (!seated) A[LIFT] = Math.abs(S(t * 9 + p.phase)) * 0.18; A[HX] = -0.12; } else if (ouch) { arm(A, L, -2.3, 0.75, 0.25, -2.1); arm(A, R, -2.3, 0.75, 0.25, -2.1); A[HX] = 0.12; A[LEAN] += 0.08; } else if (p.shock > 0 && !seated) { arm(A, L, -1.9, 0, 0.7, -0.6); arm(A, R, -1.9, 0, 0.7, -0.6); A[LEAN] = -0.14; } else if (p.wave > 0 && !A.lie) arm(A, L, -2.5, 0, 0.35 + S(t * 11) * 0.3, -0.45);
    const k = p.fresh ? 1 : Math.min(1, dt * 13), kl = p.fresh ? 1 : Math.min(1, dt * 28); p.fresh = false; for (let q = 0; q < NP; q++) C[q] += (A[q] - C[q]) * (q >= HL && q <= KR ? kl : k);
    // the body, and everything hung off it
    const hop = p.hop > 0 ? S((0.35 - p.hop) / 0.35 * PI) * 0.3 : 0, h = p.h, w = p.w, breath = S(t * 1.7 + p.phase) * 0.008, x = p.x + p.ox, z = p.z + p.oz;
    e.set(C[LEAN], p.yaw + C[TURN], C[ROLL], 'YXZ'); B.makeRotationFromEuler(e).scale(_s.setScalar(h)); B.setPosition(x, p.y + hop + C[LIFT] * h, z);
    const put = (im, n, m, c) => { im.setMatrixAt(n, m); if (c) im.instanceColor.setXYZ(n, c.r, c.g, c.b); }, kinds = (set, ...list) => { for (const k of list) if (k) set.put(k, M, p.fur, p.acc, near); };
    const joint = (out, base, px, py, pz, rx, ry, rz) => { e.set(rx, ry, rz, 'XYZ'); O.makeRotationFromEuler(e); O.setPosition(px, py, pz); return out.multiplyMatrices(base, O); };
    M.copy(B).scale(_s.set(w, 1 + breath, w)); put(this.torso, i, M, p.shirt); const close = near || p.dd < 576; if (close) kinds(this.wear, p.sp, p.top, p.bottom, p.strap); else kinds(this.wear, p.top, p.bottom, p.strap > 56 ? p.strap : 0); // small things go first with distance
    // the head turns about the neck
    e.set(C[HX], clamp(p.head * p.look + C[HY], -1.2, 1.2), C[HZ], 'YXZ'); O.makeRotationFromEuler(e); O.scale(_s.setScalar(p.big)); O.setPosition(0, 1.21, 0); M.multiplyMatrices(B, O); O.makeTranslation(0, -1.21, 0); M.multiply(O); put(this.headM, i, M, p.fur); kinds(this.gear, p.sp, p.hat, close ? p.eyes : 0);
    const blink = (t * 0.9 + p.phase * 3) % 3.4 < 0.12, talk = p.say > 0 || A.talk > 0.4 || A.sing || A.munch, flap = S(t * (A.munch ? 9 : 17) + p.phase) > 0; kinds(this.face, A.doze || blink ? 2 : p.shock > 0 || ouch ? 4 : cheer || A.glad ? 3 : 1, p.sp === 7 ? 0 : p.shock > 0 || ouch ? 12 : cheer ? 11 : talk && flap ? 11 : 10);
    // two arms and two legs, each in two pieces
    for (const sd of [0, 1]) {
      const sg = sd ? 1 : -1, a = sd ? R : L, hl = sd ? HR : HL, n = i * 4 + sd * 2;
      joint(M, B, sg * (0.165 * w + 0.045), 1.085, 0, C[a], -C[a + 1] * sg, C[a + 2] * sg); put(this.arms, n, M, p.shirt); joint(N, M, 0, -0.232, 0, C[a + 3], 0, 0); put(this.arms, n + 1, N, p.top === 45 || p.top === 48 || p.top === 43 ? p.shirt : p.fur); put(this.hands, i * 2 + sd, N, p.fur);
      if (sd) { joint(M, N, 0, -0.265, 0, 0, 0, 0); if (p.held === 64) { joint(M, B, 0.02 + A.brush * 0.1, 0.72, 0.4, -0.32, 0, A.brush * 0.3); } else if (p.held === 76) joint(M, B, 0.05 + A.wipe * 0.25, 1.75, 0.42, 2.9, 0, A.wipe * 0.25); else if (p.held === 68) { const v = _v.setFromMatrixPosition(M); M.makeRotationFromEuler(e.set(S(t * 1.1 + p.phase) * 0.12 - (p.walking ? 0.2 : 0), p.yaw, S(t * 0.9 + p.phase) * 0.12, 'YXZ')).scale(_s.setScalar(0.95)).setPosition(v); } else if (p.held === 70) { const v = _v.setFromMatrixPosition(M); M.makeRotationFromEuler(e.set(A.rod, p.yaw, 0, 'YXZ')).setPosition(v); } else if (p.held === 75) joint(M, B, 0.42, 1.02, 0.02, 0, PI / 2, 0); else if (p.held === 77) joint(M, N, 0, -0.27, 0.02, 1.35, 0, 0); kinds(this.held, p.held); }
      joint(M, B, sg * 0.092 * w, 0.6, 0, C[hl], 0, sg * 0.02); put(this.legs, n, M, p.pants); joint(N, M, 0, -0.262, 0, C[hl + 1], 0, 0); put(this.legs, n + 1, N, p.pants); put(this.shoes, i * 2 + sd, N, p.shoe);
    }
    O.makeScale(A.lie ? 0.001 : h, h, h); O.setPosition(x, p.y + 0.03, z); this.blob.setMatrixAt(i, O); p.hy = p.y + (HEAD_Y + 0.42) * h * (A.lie ? 0.4 : 1) + C[LIFT] * h;
  }
}
const _s = new THREE.Vector3(1, 1, 1), _v = new THREE.Vector3();
