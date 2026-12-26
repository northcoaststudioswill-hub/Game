// Where everything stands. Owner: Abara. Skeleton by Doyle.
import { setCaster, setPool } from './shade.js';
import { rng } from './state.js';
export const MAP = {
  bounds: 70, spawn: [0, 3],
  wells: [{ id: 'w1', name: 'Hull Well', x: 5, y: 6 }, { id: 'w2', name: 'Rib Well', x: -30, y: -10 }, { id: 'w3', name: 'Mast Well', x: 28, y: -26 }, { id: 'w4', name: 'Salt Well', x: 14, y: 36 }],
  arenas: { parasol: { x: -46, y: 26, r: 15 }, lamplighter: { x: 48, y: 28, r: 16 } },
  props: [{ id: 'hull', kind: 'hull', x: 0, y: 0, w: 11, d: 3.4, h: 5, rot: 0.2, solid: true }],
  nodes: [], spawns: [{ kind: 'gleaner', x: 9, y: 1 }, { kind: 'gleaner', x: -14, y: -6 }, { kind: 'glint', x: 17, y: -14 }, { kind: 'sexton', x: -22, y: 10 }, { kind: 'tick', x: 16, y: 20 }],
};
const R = rng(7);
for (let i = 0; i < 46; i++) { const a = R() * 6.28, d = 10 + R() * 56, x = Math.cos(a) * d, y = Math.sin(a) * d; if (Object.values(MAP.arenas).some(q => Math.hypot(q.x - x, q.y - y) < q.r)) continue; MAP.props.push({ id: 'p' + i, kind: R() < 0.5 ? 'rib' : 'slab', x, y, w: 1 + R() * 2.4, d: 0.8 + R(), h: 2.2 + R() * 4, rot: R() * 3, solid: true }); }
for (let i = 0; i < 40; i++) { const a = R() * 6.28, d = 6 + R() * 55; MAP.nodes.push({ id: 'n' + i, kind: R() < 0.65 ? 'bone' : 'glass', x: Math.cos(a) * d, y: Math.sin(a) * d, left: 3 }); }
export function initMap() { for (const p of MAP.props) setCaster(p.id, { x: p.x, y: p.y, w: p.w, d: p.d, rot: p.rot, h: p.h }); for (const w of MAP.wells) setPool(w.id, { x: w.x, y: w.y, r: 1.9 }); }
export const solids = []; // extra {id,x,y,w,d,rot} from the base
// Pushes a circle out of every solid. Returns [x,y].
export function blocked(x, y, r) {
  for (const p of [...MAP.props, ...solids]) { if (p.solid === false) continue; const c = Math.cos(-(p.rot || 0)), s = Math.sin(-(p.rot || 0)), dx = x - p.x, dy = y - p.y; let lx = dx * c - dy * s, ly = dx * s + dy * c; const hw = p.w / 2 + r, hd = p.d / 2 + r; if (Math.abs(lx) >= hw || Math.abs(ly) >= hd) continue; if (hw - Math.abs(lx) < hd - Math.abs(ly)) lx = Math.sign(lx || 1) * hw; else ly = Math.sign(ly || 1) * hd; x = p.x + lx * c + ly * s; y = p.y - lx * s + ly * c; }
  const l = Math.hypot(x, y); if (l > MAP.bounds) { x *= MAP.bounds / l; y *= MAP.bounds / l; } return [x, y];
}
