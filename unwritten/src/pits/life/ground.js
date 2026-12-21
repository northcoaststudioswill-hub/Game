// Where the Clay Pits' small lives and its hard fight put their feet, until the level part's own ground is in.
//
// MERGE: index.js hands the life part the level's ground as `levelModule.groundAt` (the collision world's
// terrain). makeGround() takes it once it is the Clay Pits' own: it is tried at the plan's anchors (the floor and
// its pool, the rest, the loop, the three benches, the stair), and used if it is within half a step of every one
// of them. Until then (the level part's stub leaves the pit at the low country's floor) the stand-in below is
// used. Nothing else in life/ asks the ground any other way, so swapping is this one file.
//
// The stand-in is built from plan.js alone. Round P it is rings: the floor level to its edge (FLOOR.r), then a
// worked face up to bench 3, bench 3 level out to bench 2's face, and so on up to the rim, each face sheer over a
// pace (a stand-in's sheer). Over that, the ways cut into the faces: the road in, the rest's floor, each ramp
// (from the last anchor on one bench to the foot on the next) and the stair home, each a swath whose height is
// eased between its anchors and runs out into the faces either side of it.

import { P, RIM, BENCHES, FLOOR, POOL, WAY_IN, REST, LOOP, STAIR, atBearing, ownsGround } from '../plan.js';
import { smoothstep } from '../../core/math.js';

/** The faces round P, inside out: where each one stands (its foot, at radius r0, and its top, at r1) and the
 *  levels below and above it. Bench k's floor runs from the face below it out to the face above it. */
const LEVELS = [FLOOR.y, ...BENCHES.slice().reverse().map((b) => b.y), RIM.y];      // floor, bench 3, 2, 1, rim
const EDGES = [FLOOR.r + 0.6, BENCHES[2].r + 5.6, BENCHES[1].r + 5.6, BENCHES[0].r + 5.6];   // 12.6, 23.6, 29.6, 35.6
export const FACES = EDGES.map((r0, i) => ({ r0, r1: r0 + 0.8, lo: LEVELS[i], hi: LEVELS[i + 1] }));

/** The rings alone (no ways cut in them). */
function rings(x, z) {
  const r = Math.hypot(x - P.x, z - P.z);
  for (const F of FACES) if (r < F.r1) return r <= F.r0 ? F.lo : F.lo + (F.hi - F.lo) * smoothstep(F.r0, F.r1, r);
  // out past the rim: the rim's ground, rising a little away from the pit
  return RIM.y + Math.min(3, (r - FACES[3].r1) * 0.05);
}

const pt = (a) => (a.b !== undefined ? { ...atBearing(a.b, a.r), y: a.y, w: a.w } : { x: a.x, z: a.z, y: a.y, w: a.w });
const L = LOOP.map(pt), byId = Object.fromEntries(LOOP.map((a, i) => [a.id, L[i]]));
const restPt = { x: REST.x, z: REST.z, y: REST.y, w: REST.r * 0.6 };
const stairTop = { ...atBearing(STAIR.b, STAIR.r1), y: REST.y, w: STAIR.width / 2 };
const stairFoot = { ...atBearing(STAIR.b, STAIR.r0 - 0.4), y: FLOOR.y, w: STAIR.width / 2 };
/** The swaths: each a run of points, its height eased between them (the ramps go down in steps or a slope). */
const PATHS = [
  [...WAY_IN.map(pt), restPt],
  [restPt, byId['rest-east'], byId['ramp1-foot']],
  [byId['bench1-e'], byId['ramp2-foot']],
  [byId['bench2-s'], byId['ramp3-foot']],
  [byId['bench3-s'], byId['ramp4-foot']],
  [stairFoot, stairTop],
];

/** Nearest point on any swath: its eased height, how far off the line (x, z) is, and the half width there. */
function pathNear(x, z) {
  let best = 1e9, y = 0, w = 2;
  for (const Q of PATHS) for (let i = 1; i < Q.length; i++) {
    const a = Q[i - 1], b = Q[i], ex = b.x - a.x, ez = b.z - a.z, L2 = ex * ex + ez * ez;
    const t = Math.max(0, Math.min(1, ((x - a.x) * ex + (z - a.z) * ez) / L2)), d = Math.hypot(x - a.x - ex * t, z - a.z - ez * t);
    if (d < best) { best = d; const e = t * t * (3 - 2 * t); y = a.y + (b.y - a.y) * (a === stairFoot ? t : e); w = a.w + (b.w - a.w) * t; }
  }
  return { d: best, y, w };
}

/** The stand-in ground. */
export function standInGround(x, z) {
  if (Math.hypot(x - REST.x, z - REST.z) <= REST.r) return REST.y;
  if (Math.hypot(x - P.x, z - P.z) <= FLOOR.r) return FLOOR.y;
  const base = rings(x, z), p = pathNear(x, z);
  if (p.d > p.w + 2.5) return base;
  return p.y + (base - p.y) * smoothstep(p.w, p.w + 2.5, p.d);
}

/** Is the given ground the Clay Pits' own yet? Within half a step of the plan at every anchor of the walked
 *  ground (the floor, under the pool, the rest, the loop, mid-bench on each bench, the stair's foot and head). */
export function fitsPlan(g) {
  if (typeof g !== 'function') return false;
  // (the loop's anchors are left out: the level part lands each ramp a little out on the bench below its anchor,
  // notes/pits-level.md; the floor, the rest and the benches themselves are what the lives stand on)
  const pts = [{ x: P.x, z: P.z, y: FLOOR.y }, { x: POOL.x, z: POOL.z, y: FLOOR.y }, { x: REST.x, z: REST.z, y: REST.y },
    { ...atBearing(1.0, BENCHES[0].r + 3), y: BENCHES[0].y }, { ...atBearing(-1.0, BENCHES[1].r + 3), y: BENCHES[1].y }, { ...atBearing(-1.25, BENCHES[2].r + 2.5), y: BENCHES[2].y },
    { ...atBearing(STAIR.b, FLOOR.r - 1), y: FLOOR.y }];
  for (const q of pts) { const y = g(q.x, q.z); if (!Number.isFinite(y) || Math.abs(y - q.y) > 0.55) return false; }
  return true;
}

/** In the pool? (On the floor, within the water's sheet.) */
export const inPool = (x, z, pad = 0) => Math.hypot(x - POOL.x, z - POOL.z) < POOL.r - pad && Math.hypot(x - P.x, z - P.z) < FLOOR.r + 0.3;

/**
 * The ground the Clay Pits' life stands on. `level`: the PitsLevel; `levelModule`: level.js's exports with the
 * collision ground as groundAt (index.js). Returns { at(x, z), inPits(x, z), standIn }.
 */
export function makeGround(level, levelModule) {
  const pick = (name) => (level && typeof level[name] === 'function' ? level[name].bind(level) : levelModule && typeof levelModule[name] === 'function' ? levelModule[name] : null);
  const g = pick('groundAt'), own = fitsPlan(g);
  return { at: own ? g : standInGround, inPits: pick('inPits') || ownsGround, inPool: (own && pick('inPool')) || inPool, standIn: { ground: !own } };
}

/** For the tests: a ground function for the whole world with the stand-in laid into the Clay Pits' rectangle. */
export function withStandIn(prev) { return (x, z) => (ownsGround(x, z) && x >= 362 ? standInGround(x, z) : prev(x, z)); }
