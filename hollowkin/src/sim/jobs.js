// Designations (dig / seal), work-point discovery and reservations.
// A designation is a volume; work points are sampled inside it and re-validated against the
// density field, so progress is always the real state of the terrain, never a counter.
import { MAT, MAT_INFO } from '../config.js';

let NEXT_DES = 1;
export const setNextDesId = (n) => { NEXT_DES = n; };
export const getNextDesId = () => NEXT_DES;

export function makeDesignation(kind, a, b, radius, priority = 3) {
  const d = { id: NEXT_DES++, kind, a: { ...a }, b: b ? { ...b } : null, radius, priority, created: 0, points: null, done: false, total: 0, remaining: 0, reserved: new Map() };
  return d;
}

// distance from point to designation shape (sphere or capsule)
export function shapeDist(d, x, y, z) {
  if (!d.b) return Math.hypot(x - d.a.x, y - d.a.y, z - d.a.z) - d.radius;
  const bax = d.b.x - d.a.x, bay = d.b.y - d.a.y, baz = d.b.z - d.a.z;
  const pax = x - d.a.x, pay = y - d.a.y, paz = z - d.a.z;
  let h = (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz || 1);
  h = Math.max(0, Math.min(1, h));
  return Math.hypot(pax - bax * h, pay - bay * h, paz - baz * h) - d.radius;
}
export function shapeCenter(d) { return d.b ? { x: (d.a.x + d.b.x) / 2, y: (d.a.y + d.b.y) / 2, z: (d.a.z + d.b.z) / 2 } : d.a; }
export function shapeExtent(d) { return d.b ? Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y, d.b.z - d.a.z) / 2 + d.radius : d.radius; }

export function samplePoints(d, field) {
  const c = shapeCenter(d), e = shapeExtent(d), s = 0.7;
  const pts = [];
  for (let z = c.z - e; z <= c.z + e; z += s) for (let y = c.y - e; y <= c.y + e; y += s) for (let x = c.x - e; x <= c.x + e; x += s) {
    if (shapeDist(d, x, y, z) > 0) continue;
    if (x < 1.5 || y < 1.5 || z < 1.5) continue;
    pts.push(x, y, z);
  }
  d.points = new Float32Array(pts);
  refreshDesignation(d, field);
}

export function pointPending(d, field, i) {
  const x = d.points[i * 3], y = d.points[i * 3 + 1], z = d.points[i * 3 + 2];
  const v = field.sample(x, y, z);
  if (d.kind === 'dig') {
    if (v <= 0) return false;
    const m = field.materialAt(x, y, z);
    return (MAT_INFO[m]?.hardness ?? 1) < 50; // the Sleeper cannot be excavated
  }
  return v <= 0.2;
}

export function refreshDesignation(d, field) {
  if (!d.points) samplePoints(d, field);
  const n = d.points.length / 3;
  let rem = 0;
  for (let i = 0; i < n; i++) if (pointPending(d, field, i)) rem++;
  if (!d.total) d.total = Math.max(1, rem);
  d.remaining = rem;
  d.done = rem === 0 || (d.kind === 'fill' && rem / d.total < 0.06);
  return d;
}

// Find a reachable stand node from which a pending point of designation d is within reach.
// Uses a Dijkstra flood on the nav graph so the creature only considers truly reachable spots.
export function findWorkSpot(sim, c, d, reach = 2.1) {
  if (!d.points) samplePoints(d, sim.field);
  const c0 = shapeCenter(d), ext = shapeExtent(d) + reach + 1;
  const n = d.points.length / 3;
  const res = sim.nav.search(c.pos, (id, p) => {
    if (Math.hypot(p.x - c0.x, p.y - c0.y, p.z - c0.z) > ext) return false;
    const sx = p.x, sy = p.y + 0.65, sz = p.z;
    // fill: never stand inside the volume being sealed
    if (d.kind === 'fill' && shapeDist(d, sx, p.y + 0.4, sz) < 0.6) return false;
    let best = -1, bd = 1e9;
    for (let i = 0; i < n; i++) {
      const x = d.points[i * 3], y = d.points[i * 3 + 1], z = d.points[i * 3 + 2];
      const dd = Math.hypot(x - sx, y - sy, z - sz);
      if (dd > reach || dd >= bd) continue;
      if (isReservedNear(d, x, y, z, c.id)) continue;
      if (!pointPending(d, sim.field, i)) continue;
      best = i; bd = dd;
    }
    if (best >= 0) { this_best = best; return true; }
    return false;
  }, 9000);
  if (!res) return null;
  const i = this_best;
  return { path: res.path, point: { x: d.points[i * 3], y: d.points[i * 3 + 1], z: d.points[i * 3 + 2] }, index: i };
}
let this_best = -1;

export function isReservedNear(d, x, y, z, selfId) {
  for (const [cid, p] of d.reserved) {
    if (cid === selfId) continue;
    if (Math.hypot(p.x - x, p.y - y, p.z - z) < 1.6) return true;
  }
  return false;
}

// Nearest pending point within reach of a standing creature (used while working in place).
export function nextPointInReach(sim, c, d, reach = 2.2) {
  const n = d.points.length / 3;
  const sx = c.pos.x, sy = c.pos.y + 0.65, sz = c.pos.z;
  let best = -1, bd = 1e9;
  for (let i = 0; i < n; i++) {
    const x = d.points[i * 3], y = d.points[i * 3 + 1], z = d.points[i * 3 + 2];
    const dd = Math.hypot(x - sx, y - sy, z - sz) + Math.abs(y - sy) * 0.3;
    if (dd > reach || dd >= bd) continue;
    if (isReservedNear(d, x, y, z, c.id)) continue;
    if (!pointPending(d, sim.field, i)) continue;
    best = i; bd = dd;
  }
  return best < 0 ? null : { x: d.points[best * 3], y: d.points[best * 3 + 1], z: d.points[best * 3 + 2] };
}

export const DIG_MATERIAL_NAMES = (m) => MAT_INFO[m]?.name ?? 'rock';
export { MAT };
