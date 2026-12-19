// Where the Descent's small lives and its hard fight put their feet, until the ground part's own ground is in.
//
// MERGE: the level part exports groundAt(x, z) (and may export parapetTop(x, side) and parapetRuns(side)).
// makeGround() takes them when they are there (on the DescentLevel instance, or as exports of level.js passed
// in as `levelModule`) and falls back to the stand-in below only for what is missing. Nothing else in life/
// asks the ground any other way, so swapping is this one file.
//
// The stand-in is built from plan.js alone: the stair's treads (STAIR), the level floors of the rest area and
// the arena (REST, ARENA), and a gentle swath along the loop and the shortcut whose height is eased between
// the anchors, the way plan.js describes them (the wash going down east, the ruin row on a rise, down to the
// narrows and the arena, and back up the low cut to the rest area's door).

import { STAIR, REST, ARENA, LOOP, SHORTCUT, DOOR } from '../plan.js';
import { WAY_END } from '../../world/layout.js';
import { MID } from '../level/ground.js';
import { smoothstep, fbm2 } from '../../core/math.js';

const S = STAIR;
/** Top of tread i (0 at the head, N-1 at the foot), as plan.js has it: the last tread's top is footY. */
export const treadTop = (i) => S.topY - (i + 1) * S.rise;
/** Which tread (x) is over, or -1 off the stair's run. */
export const treadAt = (x) => (x < S.x0 || x >= S.x0 + S.N * S.run ? -1 : Math.floor((x - S.x0) / S.run));
/** On the stair's walked width. */
export const onStair = (x, z) => treadAt(x) >= 0 && Math.abs(z - S.z) <= S.halfWidth;

// the walked line of the loop and the shortcut, with the height the ground eases through at each point
// (rest-east level with the rest floor, the wash a little down, the ruin row up on its rise, the turn at its
// foot, the narrows down to the arena floor; the shortcut climbs back from the arena to the door)
const H = { 'rest-east': REST.y, wash: REST.y - 1.1, 'ruin-row': REST.y - 0.2, turn: REST.y - 1.9, 'gate-in': ARENA.y + 0.4,
  'arena-west': ARENA.y, cut: ARENA.y + 1.6 };
const PATHS = [
  [{ x: REST.x, z: REST.z, y: REST.y, w: REST.r }, ...LOOP.map((p) => ({ ...p, y: H[p.id] })), { x: ARENA.x, z: ARENA.z, y: ARENA.y, w: ARENA.r }],
  [{ x: ARENA.x, z: ARENA.z, y: ARENA.y, w: ARENA.r }, ...SHORTCUT.map((p) => ({ ...p, y: H[p.id] })), { x: DOOR.x, z: DOOR.z, y: REST.y, w: DOOR.width / 2 + 0.6 }],
];

/** Nearest point on the loop or the shortcut: its eased height, how far off the line (x, z) is, and the floor's half width there. */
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

/** The stand-in ground: treads on the stair, the two level floors, the eased swath along the loop and the shortcut. */
export function standInGround(x, z) {
  const i = treadAt(x);
  if (i >= 0 && Math.abs(z - S.z) <= S.halfWidth + 0.4) return treadTop(i);
  if (x < S.x0) return S.topY;
  const dr = Math.hypot(x - REST.x, z - REST.z), da = Math.hypot(x - ARENA.x, z - ARENA.z);
  if (dr <= REST.r) return REST.y;
  if (da <= ARENA.r) return ARENA.y;
  const p = pathNear(x, z);
  // off the floor's edge the ground rises a little into the banks (so nothing is put down in a hole)
  return p.y + Math.max(0, p.d - p.w) * 0.35;
}

// ---- the stair's parapets (stand-in: the same courses firstStratum.js lays, see "low parapets either side")
const X0 = WAY_END + 0.15, X1 = X0 + S.N * S.run;
// (runs that fell here and there, and both sides' runs across the fallen stretch half way down: level/ground.js MID)
const runFallen = (k, s) => (k > 2 && (k * 7 + (s > 0 ? 3 : 0)) % 5 === 0) || (k * 8 <= MID.fall1 && k * 8 + 8 > MID.fall0);
/** The parapet runs still standing on side s (-1 north, +1 south): [{ x0, x1, k }], in order, eight treads each. */
export function standInParapetRuns(s) {
  const out = [];
  for (let a = 0, k = 0; a < S.N; a += 8, k++) if (!runFallen(k, s)) out.push({ x0: X0 + a * S.run, x1: X0 + Math.min(S.N, a + 8) * S.run - 0.15, k });
  return out;
}
/** The top of the parapet on side s at x (its z is STAIR.z + s * 2.25), or null where a stretch has fallen. */
export function standInParapetTop(x, s) {
  if (x < X0 || x > X1) return null;
  const k = Math.floor((x - X0) / (8 * S.run)); if (runFallen(k, s)) return null;
  const stairTop = S.topY - Math.max(0, (x - X0) / S.run) * S.rise;
  return stairTop + 0.62 - 0.4 * smoothstep(0.3, 1, (x - X0) / (X1 - X0)) * (0.6 + 0.4 * fbm2(x * 0.3, s * 5, 2));
}
export const PARAPET_Z = (s) => S.z + s * 2.25;

/**
 * The ground the Descent's life stands on. `level`: the DescentLevel; `levelModule`: level.js's exports, if the
 * merge passes them. Returns { at(x, z), parapetTop(x, s), parapetRuns(s), standIn } where standIn says which
 * parts are still the stand-in.
 */
export function makeGround(level, levelModule) {
  const pick = (name) => (level && typeof level[name] === 'function' ? level[name].bind(level) : levelModule && typeof levelModule[name] === 'function' ? levelModule[name] : null);
  const g = pick('groundAt'), pt = pick('parapetTop'), pr = pick('parapetRuns');
  return { at: g || standInGround, parapetTop: pt || standInParapetTop, parapetRuns: pr || standInParapetRuns, standIn: { ground: !g, parapets: !pt } };
}
