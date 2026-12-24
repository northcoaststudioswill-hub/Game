// The map of the shore: where everybody lives, and how to ask for a place. No DOM, no three.js.
//
// The island is made of quarters. Each has one thing in the middle that everybody knows it by, and people live round that. The island is only
// as big as the quarters that have somebody in them, so the first evenings are not spent crossing empty sand.
//
// To put something on the shore, from any build(S) or HERE[id]:
//   const [x, z] = S.plot('kettle', { in: 'fire', r: 0.6 });     a clear bit of sand in that quarter, always the same one for the same shore
//     in    foot (of the stair) fire school front stage loom harbour terrace
//     r     how much room it takes, in metres, with you able to walk round it
//     at    [x, z]: as near as it can get to exactly there instead
//     from  'abbot': beside somebody who lives there
//   and then S.put(...), S.thing({ id, x, z, r, ... }) as ever. Whatever is asked for later goes round it.
// To give somebody a home that is always theirs: a line in HOMES here, with the quarter it makes the island grow for.
const { sin, cos, abs, max, min, hypot, atan2, sqrt, PI } = Math;
const TAU = PI * 2;
export const N = 2.7; // how square the island is: 2 is an oval
export const blob = (a) => 1 + 0.03 * sin(3 * a + 1) + 0.02 * sin(5 * a + 0.4) + 0.009 * sin(9 * a + 2);

// x, z, how far it reaches; name is what the list calls it
export const QUARTERS = {
  foot: { name: 'By the stair', wide: [0, -4.2, 4], tall: [0, -8.6, 4] },
  fire: { name: 'Round the fire', wide: [-6.6, 1.6, 4.6], tall: [-3.4, -0.6, 4] },
  school: { name: 'The school', wide: [7.4, 0.6, 4.4], tall: [3.8, -1.8, 4] },
  front: { name: 'Along the front', wide: [1.2, 6.4, 4.4], tall: [0.6, 5.6, 4] },
  stage: { name: 'The theatre', wide: [-14.6, 1.0, 4.8], tall: [-3.4, 10.6, 4.4] },
  loom: { name: 'The loom and the lights', wide: [14.4, 0.4, 4.8], tall: [3.6, 12.6, 4.4] },
  harbour: { name: 'The harbour', wide: [21.4, 2.4, 4.8], tall: [2.0, 20.4, 5] },
  terrace: { name: 'The terrace', wide: [-22.0, 1.0, 4.8], tall: [-1.6, 28.4, 5] },
};
// who lives where. [quarter, x, z on a wide screen, x, z on a tall one]
export const HOMES = {
  cook: ['fire', -8.6, -1.6, -5.4, -2.6],
  abbot: ['fire', -9.6, 4.6, -5.3, 3.5],
  first: ['fire', -11.4, 1.0, -5.6, 7.0],
  toad: ['school', 9.4, 5.3, 4.9, 3.9],
  student: ['school', 5.2, 1.7, 2.7, 0.7],
  reed: ['front', 4.6, 8.7, 7.0, 7.6],
  thread: ['loom', 13.6, -3.2, 4.2, 10.4],
  lamp: ['loom', 14.6, 3.4, 4.8, 15.0],
  moth: ['stage', -14.8, -3.4, -4.2, 11.2],
  puppet: ['stage', -14.6, 5.4, -1.8, 16.0],
  pen: ['harbour', 19.6, 1.8, -5.0, 19.8],
  horse: ['harbour', 17.4, 7.2, 1.6, 23.0],
  house: ['harbour', 23.6, -4.6, 6.8, 20.6],
  raft: ['harbour', 24.4, 5.8, 6.9, 25.2],
  rest: ['harbour', 27.4, -6.2, 11.0, 15.4],
  clay: ['terrace', -20.4, 4.9, -5.0, 25.6],
  grower: ['terrace', -21.4, -2.6, -5.0, 31.2],
  onion: ['terrace', -25.0, 1.4, 4.6, 29.4],
  joiner: ['terrace', -17.4, -6.1, 5.4, 33.6],
  clock: ['foot', 11.8, -7.7, 6.6, -11.4],
};
// everything that is there from the beginning, or was put there on purpose. shore.js reads these as S.L
const FIXED = {
  wide: {
    pitch: 0.62, far: -21, sun: [-6.5, 6.4], see: [10.9, 8.3], come: [1.3, 4.5],
    stair: [0, -7.5], blades: [5.3, -5.7, 1.12], gong: [-3.7, -6.0], larder: [-7.3, -5.2], post: [10.6, -4.6],
    fire: [-5.6, 0.5], school: [8.1, -1.6], spare: [1.6, 4.0], writing: [0.3, -1.0],
    cord: [-3.6, -2.9], pool: [-1.0, 3.2], plank: [-2.8, 7.9],
    tents: [[-11.0, -4.8], [13.2, 7.0], [-12.0, 8.0]], lights: [[2.6, 3.4], [-3.6, 5.6], [11.6, -1.4], [-10.9, -1.2], [17.2, -0.6]],
  },
  tall: {
    pitch: 0.82, far: -29, sun: [-2.4, 5.6], see: [8.2, 12.8], come: [1.3, 6.4],
    stair: [0, -13.4], blades: [4.0, -10.3, 0.86], gong: [-3.2, -11.3], larder: [-4.9, -9.2], post: [6.9, -7.4],
    fire: [-2.4, -1.4], school: [4.8, -4.4], spare: [0.2, -5.0], writing: [0.7, -5.3],
    cord: [-3.1, -5.6], pool: [-1.2, 3.6], plank: [1.4, 9.6],
    tents: [[-6.3, -6.2], [6.4, 1.2], [6.6, 12.4]], lights: [[1.7, 2.6], [-2.0, 7.4], [1.7, -4.6], [2.1, 13.4], [-1.6, 21.0]],
  },
}; // prettier-ignore
export const LAY = { wide: { ...FIXED.wide }, tall: { ...FIXED.tall } };
for (const [k, [, a, b, c, d]] of Object.entries(HOMES)) ((LAY.wide[k] = [a, b]), (LAY.tall[k] = [c, d]));
export const quarterOf = (id) => (HOMES[id] || [])[0] || null;

// how big the island has to be for whoever is on it. used: ids from HOMES (or anything with a place in LAY)
const SMALL = { wide: [-12.9, 12.9, -8.3, 9.4], tall: [-8.3, 8.3, -14.3, 12.2] },
  ROOM = { wide: [3.4, 2.4], tall: [2.6, 3.6] }, // sand beyond the last of them
  WET = ['reed', 'raft', 'house', 'rest', 'clock']; // who would rather stand in the water
export function lay(shape, used = []) {
  const L = { ...LAY[shape] },
    [mx, mz] = ROOM[shape];
  let [x0, x1, z0, z1] = SMALL[shape];
  for (const k of used) {
    const p = LAY[shape][k];
    if (!p || k === 'rest') continue;
    const w = WET.includes(k) ? 0.35 : 1;
    if (shape === 'wide') ((x0 = min(x0, p[0] - mx * w)), (x1 = max(x1, p[0] + mx * w)));
    else z1 = max(z1, p[1] + mz * w);
  }
  L.cx = (x0 + x1) / 2;
  L.cz = (z0 + z1) / 2;
  L.rx = (x1 - x0) / 2;
  L.rz = (z1 - z0) / 2;
  return L;
}
// 1 at the edge of the sand, less inside
export function edge(L, x, z) {
  const u = (x - (L.cx || 0)) / L.rx,
    v = (z - (L.cz || 0)) / L.rz;
  return (abs(u) ** N + abs(v) ** N) ** (1 / N) / blob(atan2(u, v));
}
// the point on the rim that way (a: 0 is towards you), k of the way out
export function rim(L, a, k = 1) {
  const s = sin(a),
    c = cos(a),
    d = (k * blob(a)) / (abs(s) ** N + abs(c) ** N) ** (1 / N);
  return [(L.cx || 0) + s * L.rx * d, (L.cz || 0) + c * L.rz * d];
}
// the ways people walk: from the foot of the stair to the middle of each quarter that has anybody in it. Nothing is put down on them
export function paths(L, shape, quarters) {
  const [sx, sz] = L.stair,
    P = [];
  if (shape === 'wide') {
    P.push([[sx, sz + 1.2], [0, -2.2], [0.4, 2.2], [1.2, 5.4]]);
    if (quarters.has('fire') || quarters.has('stage') || quarters.has('terrace')) P.push([[0.3, 1.8], [-3.0, 2.7], [-7.4, 2.4], [-9.4, 2.2]]);
    if (quarters.has('stage') || quarters.has('terrace')) P.push([[-9.4, 2.2], [-13.4, 1.6], [-16.6, 1.0]]);
    if (quarters.has('terrace')) P.push([[-16.6, 1.0], [-20.6, 1.4], [-22.6, 1.8]]);
    if (quarters.has('school') || quarters.has('loom') || quarters.has('harbour')) P.push([[0.4, 1.8], [3.8, 3.5], [7.4, 3.0], [10.4, 2.9]]);
    if (quarters.has('loom') || quarters.has('harbour')) P.push([[10.4, 2.9], [13.4, 0.6], [16.6, 0.8]]);
    if (quarters.has('harbour')) P.push([[16.6, 0.8], [19.4, 4.6], [22.8, 5.2]]);
  } else {
    const z = max(...[...quarters].map((q) => ({ foot: -4, school: 1, fire: 3, front: 8, stage: 13, loom: 14, harbour: 22.5, terrace: 31 })[q] ?? 0));
    P.push([[sx, sz + 1.2], [0, -7.5], [0.3, -2.6], [0.6, 2.0], [0.4, 6.2]].filter((p) => p[1] <= max(6.3, z)));
    if (z > 8) P.push([[0.4, 6.2], [1.2, 10.4], [1.0, 13.6]]);
    if (z > 14) P.push([[1.0, 13.6], [1.4, 18.0], [0.4, 21.4]]);
    if (z > 23) P.push([[0.4, 21.4], [0.4, 26.4], [0.2, 30.4]]);
  }
  return P;
} // prettier-ignore
const far = (P, x, z) => {
  let b = 99;
  for (const L of P)
    for (let i = 1; i < L.length; i++) {
      const [ax, az] = L[i - 1],
        [bx, bz] = L[i],
        dx = bx - ax,
        dz = bz - az,
        u = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      b = min(b, hypot(x - ax - dx * u, z - az - dz * u));
    }
  return b;
};
// a clear bit of sand. See the top of this file
export function place(S, id, o = {}) {
  const L = S.L,
    r = o.r ?? 0.7,
    q = QUARTERS[o.in || (o.from && quarterOf(o.from)) || 'front'],
    [qx, qz, R] = S.tall ? q.tall : q.wide,
    [hx, hz] = o.at || (o.from && L[o.from]) || [qx, qz],
    taken = (S.taken ||= []),
    close = !!(o.at || o.from);
  let b = [hx, hz],
    bs = 1e9;
  for (let i = 0; i < 260; i++) {
    const a = i * 2.4,
      d = 0.4 * sqrt(i),
      x = hx + sin(a) * d,
      z = hz + cos(a) * d;
    let c = d * (close ? 1 : 0.35) + (close ? 0 : 3 * max(0, d - R));
    c += 90 * max(0, edge(L, x, z) + (r + 0.2) / min(L.rx, L.rz) - 0.95);
    for (const q of S.solid) c += 9 * max(0, q.r + r + 0.7 - hypot(q.x - x, q.z - z));
    for (const q of S.free || []) c += 9 * max(0, q.r + r + 0.3 - hypot(q.x - x, q.z - z));
    for (const q of taken) c += 9 * max(0, q.r + r + 0.6 - hypot(q.x - x, q.z - z));
    c += 9 * max(0, r + 0.6 - far(S.ways || [], x, z));
    // not in front of somebody's face, and not where the words in the sand are
    for (const A of S.actors) if (abs(A.x - x) < r + 1.1 && z > A.z && z - A.z < 3.4) c += 6;
    c += 9 * max(0, 1.7 + r - hypot((L.writing[0] - x) * 0.7, L.writing[1] - z));
    if (c < bs) ((bs = c), (b = [x, z]));
  }
  taken.push({ id, x: b[0], z: b[1], r });
  return b;
}
export { TAU };
