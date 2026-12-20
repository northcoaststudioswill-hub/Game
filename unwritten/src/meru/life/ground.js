// Where Ahn-Meru's small lives and its hard fight put their feet, until the level part's own ground is in.
//
// MERGE: index.js hands the life part the level's ground as `levelModule.groundAt` (the collision world's
// terrain). makeGround() takes it once it is Ahn-Meru's own: it is tried at the plan's anchors (the rest
// floor, the spire floor, the loop, the shortcut), and used if it is within a step of every one of them. Until
// then (the level part's stub leaves the hollow at the low country's flat floor) the stand-in below is used.
// Nothing else in life/ asks the ground any other way, so swapping is this one file.
//
// The stand-in is built from plan.js alone: the rest floor and the spire floor level (REST, ARENA), the way in,
// the loop and the shortcut as swaths whose height is eased between their anchors, and the floor between them
// eased from the nearest of those, rising a little into the banks off a swath's edge.

import { A, REST, ARENA, WAY_IN, LOOP, SHORTCUT, DOOR, FALLEN, ownsGround } from '../plan.js';

const PATHS = [
  [...WAY_IN.slice(1), { x: REST.x, z: REST.z, y: REST.y, w: REST.r }],
  [{ x: REST.x, z: REST.z, y: REST.y, w: REST.r }, ...LOOP],
  [{ x: DOOR.x, z: DOOR.z, y: REST.y, w: DOOR.width / 2 + 0.6 }, ...SHORTCUT, { x: A.x - ARENA.rOut, z: A.z, y: ARENA.y, w: 3 }],
];

/** Nearest point on any swath: its eased height, how far off the line (x, z) is, and the half width there. */
function pathNear(x, z) {
  let best = 1e9, y = REST.y, w = 3;
  for (const P of PATHS) for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], ex = b.x - a.x, ez = b.z - a.z, L2 = ex * ex + ez * ez;
    const t = Math.max(0, Math.min(1, ((x - a.x) * ex + (z - a.z) * ez) / L2)), px = a.x + ex * t, pz = a.z + ez * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < best) { best = d; const e = t * t * (3 - 2 * t); y = a.y + (b.y - a.y) * e; w = a.w + (b.w - a.w) * t; }
  }
  return { d: best, y, w };
}

/** The stand-in ground. */
export function standInGround(x, z) {
  const dr = Math.hypot(x - REST.x, z - REST.z), da = Math.hypot(x - ARENA.x, z - ARENA.z);
  if (dr <= REST.r) return REST.y;
  if (da <= ARENA.rOut) return ARENA.y;
  const p = pathNear(x, z), off = Math.max(0, p.d - p.w);
  // the spire floor's own edge eases out into the hollow's floor
  const ya = ARENA.y + Math.max(0, da - ARENA.rOut) * 0.04;
  const k = Math.min(1, off / 6);
  return (p.y + off * 0.12) * (1 - k) + Math.min(ya, p.y + off * 0.12) * k;
}

/** Is the given ground Ahn-Meru's own yet? Within a step of the plan at every anchor of the walked floor. */
export function fitsPlan(g) {
  if (typeof g !== 'function') return false;
  const pts = [{ x: REST.x, z: REST.z, y: REST.y }, { x: ARENA.x + (ARENA.rIn + ARENA.rOut) / 2, z: ARENA.z, y: ARENA.y }, { x: ARENA.x - 14, z: ARENA.z - 6, y: ARENA.y }, ...LOOP, ...SHORTCUT];
  for (const p of pts) { const y = g(p.x, p.z); if (!Number.isFinite(y) || Math.abs(y - p.y) > 0.55) return false; }
  return true;
}

/** The fallen top's broken end, as a capsule on the floor: is (x, z) under it (with `pad`)? */
export function underFallen(x, z, pad = 0) {
  const B = FALLEN.base, T = FALLEN.tip, ex = T.x - B.x, ez = T.z - B.z, L = Math.hypot(ex, ez);
  const s = ((x - B.x) * ex + (z - B.z) * ez) / L;
  if (s < -pad || s > L + pad) return false;
  const u = Math.max(0, Math.min(1, s / L)), r = B.r0 + (T.r1 - B.r0) * u;
  const lat = Math.abs((x - B.x) * ez - (z - B.z) * ex) / L;
  return lat < r + pad;
}

/**
 * The ground Ahn-Meru's life stands on. `level`: the MeruLevel; `levelModule`: level.js's exports with the
 * collision ground as groundAt (index.js). Returns { at(x, z), inMeru(x, z), standIn }.
 */
export function makeGround(level, levelModule) {
  const pick = (name) => (level && typeof level[name] === 'function' ? level[name].bind(level) : levelModule && typeof levelModule[name] === 'function' ? levelModule[name] : null);
  const g = pick('groundAt'), own = fitsPlan(g);
  const inM = pick('inMeru') || ownsGround;
  return { at: own ? g : standInGround, inMeru: inM, standIn: { ground: !own } };
}

/** Push p (x, z) out from under the fallen top's broken end (with `pad`), the shorter way: sideways off its
 *  flank, or back off its end toward the spire. True if it moved. */
export function outOfFallen(p, pad = 0) {
  const B = FALLEN.base, T = FALLEN.tip, ex = T.x - B.x, ez = T.z - B.z, L = Math.hypot(ex, ez), ux = ex / L, uz = ez / L;
  const s = (p.x - B.x) * ux + (p.z - B.z) * uz;
  if (s < -pad || s > L + pad) return false;
  const u = Math.max(0, Math.min(1, s / L)), r = B.r0 + (T.r1 - B.r0) * u + pad;
  const lat = (p.x - B.x) * -uz + (p.z - B.z) * ux;
  if (Math.abs(lat) >= r) return false;
  const side = r - Math.abs(lat), back = s + pad;
  if (back < side) { p.x -= ux * back; p.z -= uz * back; }
  else { const k = (lat >= 0 ? 1 : -1) * side; p.x += -uz * k; p.z += ux * k; }
  return true;
}
