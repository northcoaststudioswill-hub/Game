// THE FIRST TOWN AS DATA (Moss). No three.js in here: levels/town.js builds shape and collision from it, everybody else reads it.
// x east, z SOUTH (harbour), -z north (gate), y up, metres. Sea level of the harbour is y 0. ry: 0 looks south, PI/2 east, PI north, -PI/2 west; front = (sin ry, cos ry).
// house: x, z = middle; w = width of the front; d = depth; y = floor (worked out below); h = eaves above the floor; top = y + h; storeys;
//   roof 'gable' (ridge runs front to back, the gable looks at the street), 'long' (ridge runs along the street), 'flat', 'lean' (falls to the front); rise = ridge above the eaves; over = overhang.
// local(H, lx, ly, lz) turns a place on a house (lx to its right seen from inside looking out, ly above its floor, lz towards the front) into the world.
const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI, S = 0;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const BOUNDS = { x0: -66, x1: 66, z0: -108, z1: 58.5 }, SEA = 0, STEP = 1.5;

// ---- the ground. Main street: quay 2, up to the market 6, up to the church 14
export const street = z => z >= 39 ? 2 : z >= 15 ? lerp(6, 2, (z - 15) / 24) : z >= -9 ? 6 : z >= -39 ? lerp(14, 6, (z + 39) / 30) : 14;
export const CANAL = { x0: 15, x1: 24, z0: -30, z1: 58.5, floor: -.6, water: 0, full: 1.6, gate: [19.5, -.6, -28.4], width: 6, line: [[19.5, -28.5], [19.5, 60]] }   // the walls stand inside: open water from x 16.5 to 22.5;
export const HARBOUR = { water: 0, floor: -.6, quayY: 2, outline: [[-66, 60], [16.5, 60], [22.5, 60], [66, 60], [66, 108], [-66, 108]] };
export const CISTERN = { x0: -13.5, x1: 13.5, z0: -7.5, z1: 13.5, floor: -.6, water: 0, ceil: 4.4, top: 6, well: [6, 3.5, 2.6], door: [15, -.6, 6, 3], grates: [[-1, 8.5], [1.5, -5]], pillars: [[-7, -3], [0, -4.5], [8, -4], [-7, 9], [2, 10]] };
export const TERRACES = { A: { y: 10, x0: -33, x1: -18, z0: -22.5, z1: 18, what: 'gardens and washing' }, B: { y: 14, x0: -48, x1: -33, z0: -36, z1: 15, what: 'gardens, widens into the church square' }, C: { y: 18, x0: -66, x1: -48, z0: -40.5, z1: 9, what: 'the highest gardens, the look-out' }, D: { y: 9, x0: 24, x1: 67, z0: -40.5, z1: -3, what: 'the bakers\' terrace, the ship lies here' } };
// the town is five rectangles [x0, x1, z0, z1]; everything outside them is the rim, cliffs one cannot climb
export const AREAS = [[-66, 66, -40.5, 58.5], [-48, 36, -58.5, -40.5], [-36, 27, -108, -58.5], [-66, 66, 58.5, 400]];
const away = (x, z, [x0, x1, z0, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
export function zone(x, z) {
  if (!AREAS.some(a => away(x, z, a) === 0)) return 'rim'; if (z > BOUNDS.z1) return 'harbour';
  if (x > CANAL.x0 && x < CANAL.x1 && z > CANAL.z0) return 'canal';
  const C = CISTERN; if (x > C.x0 && x < C.x1 && z > C.z0 && z < C.z1) return 'market';
  for (const k of ['A', 'B', 'C', 'D']) { const t = TERRACES[k]; if (x >= t.x0 && x < t.x1 && z > t.z0 && z <= t.z1) return k; }
  if (z < -57) return Math.abs(x) < 7.5 ? 'church' : x < 0 ? 'yard' : 'lane'; if (z < -37.5) return 'square';
  if (x >= 24) return 'shipyard'; if (z > 39) return 'quay'; if (x < -17 && z > 18) return 'fishers'; /* the street's edge stands behind the foot of the fishers' stairs, not in it (Pip) */ if (x < -18) return z > 9 ? 'fishers' : 'square'; return 'street';
}
export function ground(x, z) {
  const k = zone(x, z); if (k === 'harbour') return HARBOUR.floor; if (k === 'canal') return CANAL.floor;
  if (k === 'rim') { let d = 1e9, cx = 0, cz = 0; for (const a of AREAS) { const q = away(x, z, a); if (q < d) { d = q; cx = clamp(x, a[0], a[1]); cz = clamp(z, a[2], a[3]); } } const g = ground(cx, cz); const h = Math.min(46, lerp(g, Math.max(12, g), clamp(d / 5)) + d * 2.1), out = clamp((z - 64 - Math.abs(Math.sin(x * .11)) * 7) / 30); return lerp(h, Math.min(h, -.6 - out * 1.5), out * out * (3 - 2 * out)); }   // round top at 46; both arms fall gently into the sea
  if (TERRACES[k]) return TERRACES[k].y; if (k === 'market') return 6; if (k === 'street') return street(z); if (k === 'fishers' || k === 'quay') return 2;
  if (k === 'shipyard') return x > 33 && x < 45 && z > 42 ? lerp(2, -.6, (z - 42) / 16.5) : 2; if (k === 'yard') return 14 + clamp((-z - 66) / 40) * 2.5; return 14;
}

// the same water in OTTO's words
export const water = { harbour: { y: HARBOUR.water, floor: HARBOUR.floor, out: [0, 1], land: [[[-66, 60], [16.5, 60], [16.5, -28.5], [22.5, -28.5], [22.5, 60], [33, 60], [33, 53], [45, 53], [45, 60], [66, 60], [66, -120], [-66, -120]]] }, canal: { path: CANAL.line, width: CANAL.width, floor: CANAL.floor, full: CANAL.full }, cistern: { box: [CISTERN.x0 + 1, CISTERN.z0 + 1, 16.5, CISTERN.z1 - 1], floor: CISTERN.floor, y: CISTERN.water, ceil: CISTERN.ceil, holes: [CISTERN.well, ...CISTERN.grates.map(g => [...g, .8])] } };

// ---- houses. who = whose it is; dark = nobody comes to the door yet, the window lights up when somebody comes home
const H0 = [
  // the street, west side, looking east
  ['w1', -12.4, 32.5, 8, 8, E, 6.4, 2, 'gable', 3, 'net mender', { dark: true }], ['w2', -8.4, 22.6, 8, 8, E, 7.4, 2, 'gable', 3, 'candle maker'],
  ['w3', -9.3, -14.6, 8, 8, E, 6.2, 2, 'gable', 3, 'Pim and his mother'], ['w4', -10.3, -24.2, 8, 8, E, 6, 2, 'gable', 3, 'rope maker', { dark: true }], ['w5', -8.4, -33.8, 8, 8, E, 5, 1, 'gable', 3, 'bell founder\'s widow'],
  // the street, east side, looking west; behind them the canal
  ['e1', 11.4, 32.5, 7.6, 7, W, 5.6, 2, 'gable', 2.8, 'shell cutter'], ['e2', 7.9, 22.8, 8, 7, W, 8.4, 3, 'gable', 2.8, 'lock keeper', { dark: true }],
  ['post', 9.4, -13.8, 8, 7, W, 6.4, 2, 'gable', 2.8, 'Quill, the post'], ['e4', 8.8, -23.4, 8, 7, W, 5.4, 2, 'gable', 2.8, 'tailor', { dark: true }], ['e5', 7.9, -33, 8, 7, W, 6.2, 2, 'gable', 2.8, 'schoolmistress'],
  // the fishers' row below the terraces, looking at the harbour
  ['f1', -26, 31, 9, 8, S, 4.8, 1, 'long', 2.8, 'Marl, the ferry'], ['f2', -36.6, 30, 9, 8, S, 6.6, 2, 'long', 2.8, 'whalers\' inn'], ['f3', -47, 31, 8.4, 8, S, 4.8, 1, 'long', 2.8, 'smokehouse', { dark: true }],
  ['harbour', -17.5, 47.5, 7.5, 7, E, 4.6, 1, 'flat', 0, 'harbour master', { dark: true }],
  // terrace A: Tolly's own house, washing before it
  ['home', -27.5, -14.5, 7, 7, E, 4.4, 1, 'gable', 2.6, 'Tolly'], ['a2', -29, 11.5, 6.4, 7, E, 4, 1, 'lean', 1.6, 'the gardener'],
  ['b1', -43, 8, 8, 7, E, 5, 2, 'gable', 2.8, 'the weaver', { dark: true }], ['b2', -43, -9.5, 7, 7, E, 4.4, 1, 'gable', 2.6, 'the beekeeper'], ['b3', -43, -25, 8, 7, E, 6.4, 2, 'gable', 2.8, 'the doctor'],
  ['c1', -59, -31, 8, 8, E, 5, 1, 'gable', 3, 'the star watcher', { dark: true }], ['c2', -59.5, -12, 6, 6, E, 8.5, 3, 'flat', 0, 'the dovecote, a look-out'],
  // the church square
  ['clock', -24, -48.5, 9, 8, E, 7.6, 2, 'gable', 3.4, 'Odd, clocks'], ['foundry', 15.5, -48.5, 9, 8, W, 6.4, 2, 'long', 3, 'the bell foundry', { dark: true }],
  // the bakers' terrace; the Hermit's ship lies across the first two
  ['bakery', 30.5, -14, 9, 8, S, 6, 2, 'long', 2.6, 'Bru, the baker'], ['d2', 45.5, -16, 9, 8, S, 6.6, 2, 'long', 2.6, 'the miller', { dark: true }], ['d3', 32, -31.5, 8, 7, S, 5, 1, 'gable', 2.8, 'the brother of the baker', { dark: true }], ['d4', 57, -29, 9, 8, W, 7, 2, 'gable', 3, 'the captains\' house'],
  // the shipyard
  ['rope', 27.5, 9.5, 16, 7, E, 5, 1, 'long', 2.4, 'the rope walk'], ['shed', 58, 10, 14, 10, W, 7, 1, 'lean', 2.6, 'the boat shed'], ['tar', 57, 36, 7, 7, W, 4.4, 1, 'flat', 0, 'the tar house'],
];
export const HOUSES = H0.map(([id, x, z, w, d, ry, h, storeys, roof, rise, who, o = {}]) => {
  const c = Math.round(Math.cos(ry)), s = Math.round(Math.sin(ry)), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], e = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ground(...at(a * w / 2, b * d / 2))), y = +Math.max(...[-1, 0, 1].map(a => ground(...at(a * w * .2, d / 2 + .3)))).toFixed(2);
  return { id, x, z, w, d, ry, y, low: Math.min(...e) - 1, h, top: +(y + h).toFixed(2), storeys, roof, rise, over: .55, who, dark: false, ...o, missing: !!o.dark };
});
export const house = id => HOUSES.find(h => h.id === id);
export const local = (h, lx, ly, lz) => { const c = Math.round(Math.cos(h.ry)), s = Math.round(Math.sin(h.ry)); return [h.x + lx * c + lz * s, h.y + ly, h.z - lx * s + lz * c]; };

// the church: tower of the ending, nave behind it. The whole tower may be seen from everywhere; the gallery is under the clock, the top is shut until the evening song
export const CHURCH = { x: 0, z: -62, y: 14, tower: 9, body: 30, belfry: 41, tip: 58, clock: { pos: [0, 35.4, -57.3], r: 2.6 }, gallery: { y: 31.4, out: 2.6 }, nave: { w: 15, h: 13, rise: 7.5, z0: -100, z1: -66.5 } };
// boards up the west side of the tower: out and in by turns, so none hangs over the way up. The last one reaches round the corner to the gallery
export const BOARDS = [[-6.1, 16.3, -58.6], [-9.2, 18.6, -61], [-6.1, 20.9, -64.2], [-9.2, 23.2, -61.4], [-6.1, 25.5, -58.6], [-8.6, 27.8, -56.2], [-8.2, 30, -52.6]];
// the market hall: posts and a roof, open below
export const HALL = { x: -8.5, z: 3, w: 9, d: 15, y: 6, h: 4.8, rise: 2.4 };
export const SHIP = { pos: [38, 21.4, -15.2], yaw: Math.PI / 2 + .12, L: 28, B: 8, D: 4.6, what: 'the Hermit\'s ship, across the bakery and the mill' };

// ---- ways over the canal, and up
export const BRIDGES = [{ id: 'bridge', a: [14.8, 6, -5.5], b: [24.2, 9, -5.5], w: 5, what: 'market to the bakers, the lock is seen from it' }, { id: 'foot', a: [14.8, 2, 45], b: [24.2, 2, 45], w: 3, what: 'quay to the shipyard' }];
export const STAIRS = [ // a = foot, b = head, at the outer face of the wall
  { id: 'gardens', a: [-12.4, 6, -7.6], b: [-18, 10, -7.6], w: 2.8 }, { id: 'terraceB', a: [-27.4, 10, -5], b: [-33, 14, -5], w: 3 }, { id: 'terraceC', a: [-42.4, 14, -17], b: [-48, 18, -17], w: 3 }, { id: 'churchA', a: [-21.2, 10, -15.4], b: [-21.2, 14, -21], w: 3 },
  { id: 'fishers', a: [-19.6, 2, 31], b: [-19.6, 10, 19.5], w: 3 }, { id: 'yardD', a: [37, 2, 8.6], b: [37, 9, -1.5], w: 3.4 }, { id: 'churchD', a: [26.2, 9, -31.8], b: [26.2, 14, -39], w: 3 },
  { id: 'water1', a: [-8, -.6, 63.8], b: [-8, 2, 60], w: 4 }, { id: 'water2', a: [17.4, -.6, 32], b: [17.4, 2, 37], w: 1.7, land: true },
  { id: 'pier1', a: [9.4, -.6, 92.6], b: [9.4, 2, 88], w: 1.8, land: true }, { id: 'pier2', a: [-33, -.6, 75.4], b: [-33, 2, 70.8], w: 1.8, land: true },
];
export const SLOPE = { from: [-62.5, 18, 10], to: [-61, 2, 45], w: 4, what: 'the long slope: lie down and slide from the highest garden to the harbour' };
// awnings: whoever lands on the cloth is thrown up `up` metres. pos = middle of the front edge line, on the house's front
export const AWNINGS = [
  { id: 'wA', on: 'w2', lx: -1.6, w: 4, up: 7 }, { id: 'eA', on: 'e1', lx: 1.4, w: 4, up: 6.4 }, { id: 'pA', on: 'post', lx: -1, w: 4.4, up: 7 }, { id: 'w4A', on: 'w4', lx: 1.2, w: 4, up: 7 }, { id: 'fA', on: 'f2', lx: 2, w: 4.4, up: 7.4 },
  { id: 'bread', on: 'bakery', lx: -2, w: 4.6, up: 7.2, what: 'Bru\'s loaves cool here' }, { id: 'clA', on: 'clock', lx: 2, w: 4.4, up: 8.6 }, { id: 'hA', on: 'home', lx: 1.8, w: 3, up: 5.6 }, { id: 'foA', on: 'foundry', lx: -2, w: 4.4, up: 7.4 },
];
for (const w of AWNINGS) { const h = house(w.on), g = [-.5, 0, .5].map(k => { const p = local(h, w.lx + k * w.w, 0, h.d / 2 + 1.6); return ground(p[0], p[2]) - h.y; }); w.ly = +(Math.min(...g) * .6 + Math.max(...g) * .4 + 2.7).toFixed(2); }   // ly = height of the cloth's middle over the house's floor: the street falls, and he has to reach it by one jump
// washing lines: a narrow cloth one runs on, and that throws a little
export const LINES = [{ a: [-20.6, 13.2, 9], b: [-20.6, 13.2, -5], up: 4.6 }, { a: [-37, 18, 3.5], b: [-37, 18, -20], up: 4.6 }];

// ---- marks for the others
export const PEOPLE = [
  { id: 'hermit', pos: [43.5, 9, -6.4], yaw: 0 }, { id: 'bru', pos: [35.9, 9, -6], yaw: N }, { id: 'pim', pos: [6, 6.78, 6.36], yaw: 0, ring: { x: 6, z: 3.5, y: 6.78, r: 2.86 } }, { id: 'odd', pos: [-6.4, 14, -46], yaw: .5 },
  { id: 'marl', pos: [-26, 2, 52], yaw: -.3, door: 'sleepers' }, { id: 'quill', pos: [9.4, 16.9, -13.8], yaw: -.5, roof: 'post' }, { id: 'nod', pos: [-11, 14.6, -76], yaw: E },
];
export const DOORS = [ // shut: how many levels before it opens. yaw = the way the door looks
  { id: 'rigging', name: 'The Rigging', pos: [6, 2, 92], yaw: N, open: 0, where: 'the end of the long pier' }, { id: 'scales', name: 'The Scales', pos: [-17.8, 6, 6], yaw: E, open: 0, where: 'the back of the market hall, in the wall of the gardens' },
  { id: 'lock', name: 'Lockhaven', pos: [19.5, -.6, -28.3], yaw: S, open: 0, where: 'the lock at the head of the canal, seen from the bridge' }, { id: 'clock', name: 'The Clockwork', pos: [0, 31.4, -57.2], yaw: S, open: 2, where: 'behind the clock face, from the gallery of the tower' },
  { id: 'sleepers', name: 'The Sleepers', pos: [-30, 2, 74], yaw: N, open: 3, where: 'Marl\'s boat at the short pier' },
];
export const GATE = { pos: [14, 14, -107], yaw: S, w: 8, h: 11, what: 'shut; the way to the next stretch' };
export const PIERS = [{ id: 'long', a: [6, 2, 58], b: [6, 2, 94], w: 5 }, { id: 'short', a: [-30, 2, 58], b: [-30, 2, 76], w: 4 }];
export const NEWMOVE = [{ kind: 'hooks', line: [[24, 17, 30], [33, 18, 34], [42, 18, 38], [51, 16, 40]], where: 'under the arm of the crane' }, { kind: 'heavy', pos: [-52, 18, 3], where: 'a millstone beside the long slope' }, { kind: 'hole', pos: [-33, 10, 5.25], yaw: E, w: 1.5, h: 1.15, where: 'a hole in the wall between the lower and the middle gardens; behind it the DEN' }];
// THE DEN: a room under the middle gardens. In and out only through the hole, without the bell (1.15 m high, as in the playground). What lies in it is KIT's
export const DEN = { x0: -42, x1: -36, z0: 1.5, z1: 9, floor: 10, ceil: 12.7, hole: { x: -33, z: 5.25, w: 1.5, h: 1.15, cell: [4.5, 6] } };
export const CRANE = { pos: [48, 2, 24], h: 17, arm: [[52, 19, 14], [36, 19, 45]] };
// THE EVENING SONG: seven gongs away from every other way. The first hangs beside Nod's bench in the yard; round behind the church, over the ridge of the nave, up to the belfry. One flight; roofs may be touched, the street may not
export const SONG = [[-12.5, 17.6, -80], [-12.4, 21.4, -89], [-9.6, 25.2, -98.5], [-1, 29, -104.4], [8.6, 32.8, -99.6], [5.5, 37.8, -76], [7.6, 41.8, -67.4]].map((pos, i) => ({ id: 's' + (i + 1), pos, song: i }));
// THE ROUND: over all the roofs and back without touching the street, clockwise seen from the harbour's side: east, ship, foundry, clock, down the west row. Gongs only where no roof can be reached by a jump
export const GONGS = [
  { id: 'r1', pos: [18.4, 14.6, 34] }, { id: 'r2', pos: [25.4, 17, 38] }, { id: 'r3', pos: [32, 19, 42] },
  { id: 'r4', pos: [51, 21, 6] }, { id: 'r5', pos: [47, 22.4, -2] }, { id: 'r6', pos: [35.5, 21.6, -23.4] }, { id: 'r7', pos: [24.4, 20, -39] },
  { id: 'r8', pos: [9, 25.4, -47] }, { id: 'r9', pos: [1.4, 26.4, -46.4] }, { id: 'r10', pos: [-6, 27.8, -46.8] },   // over the church square, from the foundry to the clockmaker
];
// WHAT CALLS HIM UP (Pip, after Tess): two at the quay, then the way divides over the market and turns a corner. LEFT over the hall into the gardens, up to the clockmaker; RIGHT to the bakery and the ship. Over the upper street hangs nothing: no straight line to the church
export const CALLS = [{ id: 'c0', pos: [3.4, 12, 34] }, { id: 'c1', pos: [3.6, 11.8, 25.6] }, { id: 'c2', pos: [3.4, 13.4, 17.4] },
  { id: 'l1', pos: [-16, 15.4, 4.4] }, { id: 'l2', pos: [-22.6, 17, -2.6] }, { id: 'l3', pos: [-34.6, 19.4, -17.4] }, { id: 'l4', pos: [-34.4, 24.6, -34] }, { id: 'l5', pos: [-29.6, 26, -41] },
  { id: 'k1', pos: [9.6, 14.4, 10.6] }, { id: 'k2', pos: [16.4, 15.4, 5] }, { id: 'k3', pos: [23.4, 17, -1.4] }];
// the two branches as leaps, for tools/moss-round.mjs
export const LEFT = [['e1', 11.4, 32.5], 'c1', 'c2', ['hall', -8.5, 7], 'l1', 'l2', ['home', -27.5, -14], 'l3', ['b3', -43, -25], 'l4', 'l5', ['clock', -24, -48.5]], RIGHT = [['e1', 11.4, 32.5], 'c1', 'c2', 'k1', 'k2', 'k3', ['bakery', 28, -12.4]];
// THE NEST: a ledge in the cliff over the highest gardens, from which one sees the whole town at once. Three gongs from the roof of the dovecote; nobody points to it
export const NEST = { pos: [-70, 37, -22], r: 4.2, gongs: [{ id: 'n1', pos: [-63.4, 30, -16] }, { id: 'n2', pos: [-65, 33.2, -21.4] }, { id: 'n3', pos: [-66, 36, -25] }] };
export const ROUND = [['e1', 11.4, 32.5], 'r1', 'r2', 'r3', ['arm', 37.4, 42.2], ['crane', 50.6, 16.6], 'r4', 'r5', ['ship', 42, -14.6], 'r6', ['d3', 32, -31.5], 'r7', ['foundry', 15.5, -48.5], 'r8', 'r9', 'r10', ['clock', -22.4, -48.5], ['w5', -8.4, -33.8], ['w4', -10.3, -24.2], ['w3', -9.3, -14.6], ['hall', -8.5, -2.4], ['hall2', -8.5, 8.6], ['w2', -8.4, 22.6], ['w1', -12.4, 32.5], 'c0', ['e1', 10.6, 32.5]];
// what works again: rigging = the crane's lift, scales = the basket from the market to the gardens, lock = the wheel (and the canal fills), clock = the hands, sleepers = the ferry between the piers
export const WORKS = { wheel: { pos: [19.5, 4.4, 10], r: 4.4, w: 3.4, speed: .42 }, crane: { pos: [43.6, 2, 28], y0: 2.15, y1: 18.2, w: 3, time: 11, rope: 19.4 }, basket: { pos: [-15.6, 6, 13], y0: 6.15, y1: 14.2, w: 2.8, time: 9, rope: 22 }, ferry: { a: [-25.6, 0, 73], b: [1.4, 0, 88], time: 24 } };
// domes that throw: the beekeeper's hives, from the middle gardens to the highest; cloches in the lower gardens; floats in the harbour
export const LEDGES = [[21.7, 1.9, -26.4], [21.7, 4.2, -23.2], [21.7, 6.6, -26.4]];   // boards at the head of the canal: the way out for a swimmer
export const DOMES = [[-37.4, -13.6, 1.1, 5], [-40.2, -14.6, 1.1, 6.4], [-45.4, -14.4, 1.1, 8], [-24, -1.4, .9, 4], [-26.6, 2.2, .9, 5.4], [-30.4, .4, .9, 7.4], [-54, -4, 1, 6], [-56, 1.6, 1, 6]];
export const VENTS = [{ pos: [6, -.6, 3.5], height: 11, radius: 2, what: 'out of the cistern through the well' }, { pos: [19.5, -.6, 20], height: 7, radius: 1.1, canal: true }, { pos: [19.5, -.6, -16], height: 12, radius: 1.1, canal: true }, { pos: [-46, -.6, 66], height: 5, radius: 1.5 }, { pos: [44, -.6, 68], height: 5, radius: 1.5 }];
// he arrives out of the sea onto a moored raft between the two piers, face to the town; the water steps are straight ahead
export const RAFT = { pos: [-10, .7, 84], w: 5 };
export const SPAWN = { pos: [-10, .75, 84], yaw: Math.PI };
// whoever comes back through a door stands where he SEES what he has done (Pip): the crane, the basket, the canal and the wheel from the bridge, the hands of the clock, the ferry
const see = (x, y, z, tx, tz) => ({ pos: [x, y, z], yaw: Math.atan2(tx - x, tz - z) });
export const BACK = { rigging: see(6, 2.1, 63, 46, 26), scales: see(-5, 5.9, 15.8, -16, 11.5), lock: see(19.5, 8.5, -5.5, 19.5, 12), clock: see(0, 6.1, -4.5, 0, -57), sleepers: see(-6, 2.1, 56, -13, 84) };
export const spawnAt = id => BACK[id] || SPAWN;
export default { BOUNDS, SEA, STEP, street, CANAL, HARBOUR, water, CISTERN, TERRACES, zone, ground, HOUSES, house, local, AREAS, BOARDS, CHURCH, HALL, SHIP, BRIDGES, STAIRS, SLOPE, AWNINGS, LINES, PEOPLE, DOORS, GATE, PIERS, NEWMOVE, DEN, CRANE, SONG, GONGS, CALLS, NEST, ROUND, WORKS, LEDGES, DOMES, VENTS, LEFT, RIGHT, RAFT, SPAWN, BACK, spawnAt };
