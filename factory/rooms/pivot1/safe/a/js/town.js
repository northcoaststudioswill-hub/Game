// The flooded resort: buildings made of rooms, trunks, and what stands where. Data and geometry questions only. Owner: marchetti.
import { G, W, CUBE, WORLD, nid, clamp } from './state.js';

let sd = 77; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pick = (l) => l[Math.floor(R() * l.length)];
export const ROOM = {                       // hp of the cube; name is what the door plate says
  bed: { hp: 60, name: 'Bedroom' }, boiler: { hp: 55, name: 'Boiler room' }, kitchen: { hp: 55, name: 'Kitchen' }, tank: { hp: 110, name: 'Water tank' },
  sign: { hp: 70, name: 'Neon sign' }, vault: { hp: 120, name: 'Casino vault' }, ballroom: { hp: 200, name: 'The Ballroom' },
};
export const makeRoom = (type, from = '', hp = 1) => ({ id: nid('r'), k: 'room', type, hp: ROOM[type].hp * hp, maxHp: ROOM[type].hp, lit: true, from });

/** [kind, name, x, z, yaw in quarter turns, w, h, d]. The first one is the first thing you ever hit. */
const PLAN = [
  ['flats', 'Sea View', 0, 62.5, 0, 4, 4, 2], ['flats', 'Bella Vista', -11, 55, 1, 5, 5, 2], ['villa', 'Dunroamin', 9, 58, 0, 2, 2, 2], ['villa', 'The Moorings', 15, 63, 3, 3, 2, 2], ['villa', 'Tide\'s Reach', -17, 68, 0, 2, 1, 2],
  ['flats', 'Marina Court', 22, 44, 1, 6, 5, 2], ['flats', 'Palm Court', -30, 42, 0, 5, 6, 2], ['casino', 'Lucky Seven', 4, 34, 0, 6, 3, 4], ['villa', 'Chez Nous', -14, 34, 1, 2, 2, 3],
  ['flats', 'Ocean Heights', 44, 58, 0, 4, 7, 3], ['villa', 'Journey\'s End', 52, 44, 1, 3, 2, 2], ['flats', 'Costa Blanca', -52, 60, 1, 6, 5, 2], ['villa', 'Sans Souci', -44, 70, 0, 2, 2, 2],
  ['flats', 'Riviera A', 60, 16, 0, 5, 6, 2], ['flats', 'Riviera B', 60, 8, 0, 5, 6, 2], ['casino', 'Golden Tide', -58, 18, 1, 5, 3, 4], ['flats', 'Miramar', -34, 10, 1, 7, 5, 2], ['flats', 'Horizon', 32, 6, 1, 6, 6, 2],
  ['villa', 'Windwhistle', 14, 14, 0, 2, 2, 2], ['villa', 'Last Resort', -8, 12, 3, 3, 1, 2], ['flats', 'Coral Tower', -70, -14, 0, 4, 8, 3], ['flats', 'Pearl Tower', 72, -20, 0, 4, 8, 3],
  ['flats', 'Neptune House', -42, -26, 0, 6, 5, 2], ['flats', 'Triton House', 40, -26, 0, 6, 5, 2], ['casino', 'The Mermaid', 58, -52, 1, 5, 3, 4], ['flats', 'Lagoon', -62, -50, 1, 6, 6, 2],
  ['hotel', 'Grand Hotel', 0, -48, 0, 9, 7, 3],
];
const typeFor = (kind, j, top, front) => {
  const r = R();
  if (kind === 'casino') return top && front && r < 0.6 ? 'sign' : j === 0 && r < 0.3 ? 'vault' : r < 0.2 ? 'kitchen' : 'bed';
  if (kind === 'hotel') return top && front && r < 0.35 ? 'sign' : j === 0 ? (r < 0.4 ? 'boiler' : r < 0.6 ? 'vault' : 'kitchen') : r < 0.1 ? 'kitchen' : 'bed';
  return top && r < 0.18 ? 'tank' : top && front && r < 0.28 ? 'sign' : j === 0 && r < 0.3 ? 'boiler' : r < 0.14 ? 'kitchen' : 'bed';
};
const NUMBERS = { easy: 0.35, villa: 0.55, flats: 0.6, casino: 0.8, hotel: 0.9 };       // how much of its strength a room has while it is still part of a building
/** Puts building n up, whole and new. */
function raise(n) {
  const [kind, name, x, z, q, w, h, d] = PLAN[n], b = { id: 'b' + n, kind, name, x, z, yaw: q * Math.PI / 2, w, h, d, cells: {} };
  for (let i = 0; i < w; i++) for (let k = 0; k < d; k++) { const hh = kind === 'hotel' ? h - (k === d - 1 ? 2 : 0) : h - (R() < 0.2 && n ? 1 : 0); for (let j = 0; j < hh; j++) { const t = n === 0 && j < 3 ? 'bed' : typeFor(kind, j, j === hh - 1, k === d - 1), c = makeRoom(t, name, n === 0 ? NUMBERS.easy : NUMBERS[kind]); c.lit = t === 'sign' || (n === 0 ? R() < 0.75 : R() < 0.42); b.cells[`${i},${j},${k}`] = c; } }
  b.total = Object.keys(b.cells).length; W.buildings[b.id] = b;
  return b;
}
/** Dawn: the tide goes out and leaves new blocks where there was only rubble, never where anybody is looking. */
export function washUp(eyes) {
  let n = 0; for (const b of Object.values(W.buildings)) { const left = Object.keys(b.cells).length; if (left > b.total * 0.45 || (b.woke && !W.flags.hotelDown) || eyes.some((e) => Math.hypot(e.x - b.x, e.z - b.z) < 26)) continue; if (b.woke && Date.now() - W.flags.hotelDown < 20 * 60e3) continue; if (b.kind === 'hotel') W.flags.hotelDown = 0; raise(+b.id.slice(1)); n++; } return n;
}
export function build() {                   // a new resort
  W.buildings = {}; W.trunks = {}; W.loose = {}; sd = 77;
  PLAN.forEach((_, n) => raise(n));
  for (const [cx, cz, r, n] of [[-9, 72, 5, 9], [24, 60, 8, 12], [-32, 58, 9, 14], [12, 46, 7, 10], [-20, 24, 9, 14], [46, 30, 9, 14], [18, -8, 9, 14], [-18, -10, 9, 14], [-56, 38, 9, 12], [74, 40, 9, 12], [-74, 6, 8, 11], [26, -44, 9, 14], [-28, -46, 9, 14], [0, -72, 12, 18], [60, -74, 9, 12], [-60, -74, 9, 12]])
    for (let i = 0; i < n; i++) { const a = R() * 6.283, q = Math.sqrt(R()) * r, x = cx + Math.sin(a) * q, z = cz + Math.cos(a) * q; if (Math.hypot(x, z - 68) < 7 || inBuilding(x, z, 0.6)) continue; const id = nid('t'); W.trunks[id] = { id, k: 'trunk', x: +x.toFixed(2), z: +z.toFixed(2), yaw: +(R() * 6.28).toFixed(2), s: +(0.85 + R() * 0.5).toFixed(2), hp: 30, down: false }; }
}
export const SPAWN = { x: 0, z: 67, yaw: Math.PI };
export const HOMES = [{ no: 3, x: -24, z: 66 }, { no: 7, x: 32, z: 54 }, { no: 9, x: -46, z: 34 }, { no: 11, x: 52, z: 24 }, { no: 16, x: 16, z: -20 }, { no: 21, x: -56, z: -34 }, { no: 28, x: 56, z: -36 }];

// ---- geometry. A cell's centre in the world, and back again
export function cellPos(b, key, out = {}) {
  const [i, j, k] = key.split(',').map(Number), lx = (i - (b.w - 1) / 2) * CUBE, lz = (k - (b.d - 1) / 2) * CUBE, c = Math.cos(b.yaw), s = Math.sin(b.yaw);
  out.x = b.x + lx * c + lz * s; out.z = b.z - lx * s + lz * c; out.y = (b.y || 0) + (j + 0.5) * CUBE; out.i = i; out.j = j; out.k = k; return out;
}
export const local = (b, x, z) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.yaw), s = Math.sin(b.yaw); return { x: dx * c - dz * s, z: dx * s + dz * c }; };
const radius = (b) => Math.hypot(b.w, b.d) * CUBE / 2;
export const buildingsNear = (x, z, r) => Object.values(W.buildings).filter((b) => !b.awake && Math.hypot(b.x - x, b.z - z) < r + radius(b));
export function inBuilding(x, z, r = 0) { for (const b of buildingsNear(x, z, r)) { const l = local(b, x, z); if (Math.abs(l.x) < b.w * CUBE / 2 + r && Math.abs(l.z) < b.d * CUBE / 2 + r) return b; } return null; }
/** Pushes p {x,z} out of whatever still stands. Only the two lowest floors stop a house. */
export function collide(p, r = 0.9) {
  for (const b of buildingsNear(p.x, p.z, r)) for (let pass = 0; pass < 2; pass++) {
    const l = local(b, p.x, p.z), h = CUBE / 2; let best = 0, nx = 0, nz = 0;
    const i0 = Math.max(0, Math.floor((l.x - r) / CUBE + b.w / 2)), i1 = Math.min(b.w - 1, Math.floor((l.x + r) / CUBE + b.w / 2)), k0 = Math.max(0, Math.floor((l.z - r) / CUBE + b.d / 2)), k1 = Math.min(b.d - 1, Math.floor((l.z + r) / CUBE + b.d / 2));
    for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) {
      if (!b.cells[`${i},0,${k}`] && !b.cells[`${i},1,${k}`]) continue;
      const cx = (i - (b.w - 1) / 2) * CUBE, cz = (k - (b.d - 1) / 2) * CUBE, qx = clamp(l.x, cx - h, cx + h), qz = clamp(l.z, cz - h, cz + h); let dx = l.x - qx, dz = l.z - qz, d = Math.hypot(dx, dz);
      if (d < 1e-4) { const ax = l.x - cx, az = l.z - cz; if (Math.abs(ax) > Math.abs(az)) { dx = Math.sign(ax) || 1; dz = 0; } else { dz = Math.sign(az) || 1; dx = 0; } if (r + 0.1 > best) { best = r + 0.1; nx = dx; nz = dz; } }
      else if (r - d > best) { best = r - d; nx = dx / d; nz = dz / d; }
    }
    if (!best) break; const c = Math.cos(b.yaw), s = Math.sin(b.yaw); p.x += (nx * c + nz * s) * best; p.z += (-nx * s + nz * c) * best;
  }
  p.x = clamp(p.x, -WORLD, WORLD); p.z = clamp(p.z, -WORLD, WORLD);
}
/** The room a blow would meet: nearest standing cell in the arc, at about height y. Returns {b, key, x, y, z, room, d} or null */
export function cellHit(x, z, yaw, reach = 2.6, arc = 0.7, y = 1.6) {
  let best = null, bs = 1e9; const q = {};
  for (const b of buildingsNear(x, z, reach)) for (const key in b.cells) {
    cellPos(b, key, q); const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz) - CUBE / 2; if (d > reach) continue;
    let a = Math.abs(Math.atan2(dx, dz) - yaw) % (Math.PI * 2); if (a > Math.PI) a = Math.PI * 2 - a; if (a > arc && d > 0.4) continue;
    const s = d + a * 1.2 + Math.abs(q.y - y) * 0.9; if (s < bs) { bs = s; best = { b, key, x: q.x, y: q.y, z: q.z, room: b.cells[key], d }; }
  }
  return best;
}
export const trunksNear = (x, z, r) => Object.values(W.trunks).filter((t) => !t.down && Math.hypot(t.x - x, t.z - z) < r);
export const looseNear = (x, z, r) => Object.values(W.loose).filter((l) => Math.hypot(l.x - x, l.z - z) < r);
