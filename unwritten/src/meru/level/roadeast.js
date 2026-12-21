// The Makers' road out of Ahn-Meru east (meru/plan.js WAY_ON): from the spire floor's edge out between domes 8 and 0
// to where the Clay Pits' ground takes it on (pits/plan.js WAY_IN 'road-east-end'). Drifted with sand, deepest in
// the gap between the domes, thinning as it goes east; walked. Its line and its floor here, with no other imports,
// so Ahn-Meru's ground (meru/level/ground.js) and the Clay Pits' (pits/level/field.js) cut the same road.

import { smoothstep, fbm2 } from '../../core/math.js';
import { ARENA, WAY_ON } from '../plan.js';

const RD = { x: WAY_ON.toward.x - WAY_ON.x, z: WAY_ON.toward.z - WAY_ON.z }; { const l = Math.hypot(RD.x, RD.z); RD.x /= l; RD.z /= l; }
const node = (x, z, y, w) => ({ x, z, y, w });
/** The road's line: a at the spire floor's edge, b where the Clay Pits' way in starts (half widths w). */
export const ROAD_EAST = { a: node(WAY_ON.x - RD.x * 13.5, WAY_ON.z - RD.z * 13.5, ARENA.y, 2.4), b: node(WAY_ON.x + RD.x * 32, WAY_ON.z + RD.z * 32, -66.4, 2.4) };
export const ROAD_EAST_L = Math.hypot(ROAD_EAST.b.x - ROAD_EAST.a.x, ROAD_EAST.b.z - ROAD_EAST.a.z);

/** The sand in it at t (0 at the spire floor, 1 at its east end): drifted up out of the spire floor's edge,
 *  deepest in the gap between the domes, thinning out east of them to a skin over the road's own bed. */
export const roadSand = (t) => { const s = t * ROAD_EAST_L; return 3.1 * smoothstep(0, 9, s) * (1 - 0.85 * smoothstep(14, 44, s)); };
/** The walked floor of the road at t, at (x, z) (the sand's top, rippled a little). */
export const roadEastY = (t, x, z) => ROAD_EAST.a.y + (ROAD_EAST.b.y - ROAD_EAST.a.y) * t + roadSand(t) + 0.25 * (fbm2(x * 0.18 + 3, z * 0.18, 2) - 0.5);
