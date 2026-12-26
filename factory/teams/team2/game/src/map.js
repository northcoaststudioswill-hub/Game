// map.js: the country. Every tall thing is a sundial, so landmarks are placed for the shade they walk round. Owner: Abara.
import { setCaster, setPool } from './shade.js';
import { rng } from './state.js';
export const MAP = {
  bounds: 70, spawn: [0, 3],
  wells: [{ id: 'w1', name: 'Lander Sump', x: 5.5, y: 6.5 }, { id: 'w2', name: 'Array Sump', x: -30, y: -10 }, { id: 'w3', name: 'Mast Sump', x: 24, y: -30 }, { id: 'w4', name: 'Salt Sump', x: 14, y: 36 }, { id: 'w5', name: 'Shield Sump', x: -9.5, y: 15.5 }],
  arenas: { parasol: { x: -26, y: 24, r: 13 }, lamplighter: { x: 48, y: 28, r: 16 } },
  props: [], nodes: [], spawns: [],
};
const R = rng(7), A = Object.values(MAP.arenas); let n = 0;
const near = (x, y, m) => MAP.wells.some(w => Math.hypot(w.x - x, w.y - y) < m);
const put = (kind, x, y, w, d, h, rot = 0, o = {}) => { const p = { id: 'p' + n++, kind, x, y, w, d, h, rot, solid: !(o.z0 > 1.6), ...o }; MAP.props.push(p); return p; };
const inArena = (x, y, m = 0) => A.some(q => Math.hypot(q.x - x, q.y - y) < q.r + m);
const loose = (kind, x, y, w, d, h, rot, o) => { if (!inArena(x, y, 1) && !near(x, y, 2.6 + Math.max(w, d) / 2)) put(kind, x, y, w, d, h, rot, o); };

// 1. The lander, broken in three. You wake in its shade, whichever side that is today.
put('hull', -1.2, -.6, 7.6, 3.1, 4.3, .12, { ts: .82, tag: 'LN-07' }); put('hull', 5.1, -.3, 3.6, 2.7, 3.1, -.22, { ts: .74, lx: .5 }); put('fin', -5.6, -1.5, 3, .5, 8.6, .16, { ts: .4, lx: -1.5, tag: '07' });
put('strut', 8.4, 1.4, .5, .5, 3.8, .3, { ts: .6, lx: -1.1 }); put('strut', 9.7, .7, .5, .5, 3.2, .3, { ts: .6, lx: -1 }); put('strut', 11, .1, .5, .5, 2.3, .3, { ts: .6, lx: -.8 }); put('crate', -6.8, 4.2, 1.7, 1.2, 1.3, .5); put('crate', 1.4, 11.6, 2.1, 1.3, 1.6, -.3);
// 2. West: the array. Long parallel shade, a corridor that swings shut.
for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = -48 + i * 8.4 + (j % 2) * 2.2, y = -27 + j * 6.4; if (R() < .2) loose('panel', x, y, 5.6, .5, 1.3, R() * .5 - .2, { ly: -.4 }); else loose('panel', x, y, 6, .4, 3 + R() * .8, .05 * (R() - .5), { ly: -1.1 }); }
// 3. North-east: the relay mast. Its shadow is the longest clock hand in the country.
put('mast', 28, -36, 1.8, 1.8, 13, .5, { ts: .3 }); put('dish', 33.5, -33, 4.6, .7, 4.8, -.5, { ts: .9, ly: -.8 }); put('dish', 20, -41, 3.6, .6, 3.6, .4, { ly: -.7 }); put('crate', 31, -40.5, 3, 2.2, 2.4, .1, { tag: 'RLY 2' }); put('crate', 25.6, -41.5, 2.2, 1.8, 1.8, .8);
// 4. East: tank farm and the pipes that fed it.
for (const [x, y, r, h] of [[36, -8, 2.5, 4.6], [42.4, -5.4, 2.5, 4.6], [38.6, -1, 1.9, 3.6], [46, -11.5, 2, 5.2], [33.4, 2.6, 1.3, 2.4]]) put('tank', x, y, r * 2, r * 2, h, 0, { r, tag: 'H2O' });
put('strut', 30, -5.6, 7, .6, 1, .32); put('strut', 28.8, -1.6, .6, .6, 4.2, .1, { ts: .7 });
// 5. South: salt stacks. Old rock, deep dark, room to be ambushed.
for (const [x, y, w, d, h, r] of [[4, 32, 4.6, 3, 5.4, .3], [22, 40, 5.4, 3.4, 6.4, -.4], [9.5, 45, 6, 3, 4.8, .1], [-4, 42, 3.2, 3.8, 7, .7], [20, 29, 3, 2.4, 4, .9], [28, 48, 4, 3, 5, .2], [-10, 33, 3.6, 2.4, 3.6, -.3], [0, 53, 7, 3, 6, .15]]) loose('slab', x, y, w, d, h, r, { ts: .68, lx: (R() - .5) * 1.4, ly: (R() - .5) * .8 });
// 6. North: cargo that fell out on the way down.
for (const [x, y, w, d, h, r, t] of [[-6, -20, 5, 2.3, 2.5, .3, 'C-114'], [-1.6, -24.6, 5, 2.3, 2.5, -.5, 'C-115'], [8, -17, 5, 2.3, 2.5, 1.2, 'C-120'], [-13, -31, 5, 2.3, 4.9, .1, 'C-098'], [5, -36, 5, 2.3, 2.5, .8, 'C-131'], [-22, -44, 5, 2.3, 2.5, -.2, 'C-077'], [10, -50, 5, 2.3, 4.9, .4, 'C-140']]) loose('crate', x, y, w, d, h, r, { tag: t });
// 7. The two grounds where something waits. The first is bare on purpose: bring no shade, there is only its own.
for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .1, q = MAP.arenas.parasol; put('strut', q.x + Math.cos(a) * (q.r + 1.3), q.y + Math.sin(a) * (q.r + 1.3), .5, .5, 1.1 + (i % 3) * .25, a, { ts: .6 }); }
for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .4, q = MAP.arenas.lamplighter; put('pylon', q.x + Math.cos(a) * 8, q.y + Math.sin(a) * 8, 1.5, 1.5, 4.4, a, { ts: .8, tag: 'H' + (i + 1) }); }
for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, q = MAP.arenas.lamplighter; put('panel', q.x + Math.cos(a) * (q.r + 1.6), q.y + Math.sin(a) * (q.r + 1.6), 2.6, .35, 1.7, a + 1.57, { lx: Math.cos(a) * .5, ly: Math.sin(a) * .5 }); }
// 8. Stepping stones: wherever the land is bare, one thing to run to. Never more than a dash apart, never a carpet.
for (let gx = -64; gx <= 64; gx += 9.2) for (let gy = -64; gy <= 64; gy += 9.2) {
  const x = gx + (R() - .5) * 5, y = gy + (R() - .5) * 5, d = Math.hypot(x, y); if (d > 66 || d < 9 || inArena(x, y, 2) || near(x, y, 4) || MAP.props.some(p => Math.hypot(p.x - x, p.y - y) < 5.2 + p.w / 2)) continue; const t = R(), r = R() * 3;
  if (y > 18 || t < .34) put('slab', x, y, 1.6 + R() * 2.6, 1.3 + R() * 1.4, 2.4 + R() * 3, r, { ts: .55 + R() * .25, lx: (R() - .5) * 1.4, ly: (R() - .5) * .8 });
  else if (t < .56) put('pylon', x, y, 1.2, 1, 3.4 + R() * 2, r, { ts: .75, lx: (R() - .5) * .9, tag: 'P' + n }); else if (t < .78) put('panel', x, y, 3.8, .4, 2.6 + R(), r * .4 - .5, { ly: -.8 }); else put('hull', x, y, 3 + R() * 2, .7, 2.8 + R() * 1.6, r, { ts: .8, lx: (R() - .5) * 1.4 });
}
// gather points sit at the foot of things, where the dark comes and goes
for (let i = 0, k = 0; k < 64 && i < 900; i++) { const p = MAP.props[Math.floor(R() * MAP.props.length)], a = R() * 6.283, s = Math.max(p.w, p.d) / 2 + .7 + R() * 1.7, x = p.x + Math.cos(a) * s, y = p.y + Math.sin(a) * s; if (Math.hypot(x, y) > 66 || near(x, y, 2.2) || inArena(x, y, -3) || MAP.nodes.some(q => Math.hypot(q.x - x, q.y - y) < 3) || blockedBy(x, y, .4)) continue; MAP.nodes.push({ id: 'n' + k, kind: k < 5 ? (k % 3 === 2 ? 'glass' : 'bone') : R() < .62 ? 'bone' : 'glass', x: k < 4 ? [-8.5, 9.5, 3.5, -3][k] : x, y: k < 4 ? [2.2, 4.4, 9.6, -5][k] : y, left: 3 }); k++; }
for (const [k, x, y] of [['gleaner', 10.5, 2.8], ['gleaner', -10.5, -7], ['gleaner', -4, -17], ['gleaner', 12, -14], ['gleaner', -25, -20], ['gleaner', -38, -14], ['gleaner', 32, 6], ['gleaner', 18, 24], ['gleaner', -44, 14], ['gleaner', 6, 40], ['gleaner', 26, -20], ['gleaner', -20, -38], ['glint', 18, -12], ['glint', -36, -4], ['glint', 31, -29], ['glint', 40, 3], ['glint', 24, 34], ['glint', 4, -42], ['sexton', -30, 4], ['sexton', 39, -14], ['sexton', 0, 37], ['sexton', 12, -36], ['tick', 17, 16], ['tick', -6, 24], ['tick', -30, -34], ['tick', 48, -2], ['tick', 28, 40]]) MAP.spawns.push({ kind: k, x, y });

export function initMap() { for (const p of MAP.props) setCaster(p.id, { x: p.x, y: p.y, w: p.w, d: p.d, r: p.r, rot: p.rot, h: p.h, z0: p.z0, ts: p.ts, lx: p.lx, ly: p.ly }); for (const w of MAP.wells) setPool(w.id, { x: w.x, y: w.y, r: 1.9 }); }
export const solids = []; // extra {id,x,y,w,d,rot} from the base
// Pushes a circle out of every solid. Returns [x,y].
function push(p, x, y, r) {
  const dx = x - p.x, dy = y - p.y, far = Math.max(p.w, p.d) * .75 + r; if (p.solid === false || Math.abs(dx) > far || Math.abs(dy) > far) return null;
  if (p.r) { const l = Math.hypot(dx, dy) || .01, m = p.r + r; return l < m ? [p.x + dx / l * m, p.y + dy / l * m] : null; }
  const c = Math.cos(-(p.rot || 0)), s = Math.sin(-(p.rot || 0)); let lx = dx * c - dy * s, ly = dx * s + dy * c; const hw = p.w / 2 + r, hd = p.d / 2 + r; if (Math.abs(lx) >= hw || Math.abs(ly) >= hd) return null;
  if (hw - Math.abs(lx) < hd - Math.abs(ly)) lx = Math.sign(lx || 1) * hw; else ly = Math.sign(ly || 1) * hd; return [p.x + lx * c + ly * s, p.y - lx * s + ly * c];
}
function blockedBy(x, y, r) { return MAP.props.some(p => push(p, x, y, r)); }
export function blocked(x, y, r) {
  for (const L of [MAP.props, solids]) for (const p of L) { const q = push(p, x, y, r); if (q) [x, y] = q; }
  const l = Math.hypot(x, y); if (l > MAP.bounds) { x *= MAP.bounds / l; y *= MAP.bounds / l; } return [x, y];
}
