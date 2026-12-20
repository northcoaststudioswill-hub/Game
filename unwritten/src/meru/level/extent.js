// Where Ahn-Meru's ground lies, for the far meshes that must make room for it (distant.js). Only the plan here,
// so anything can read it.

import { MESH as DESCENT_MESH } from '../../descent/level/extent.js';

/** Ahn-Meru's height table and mesh: plan.js MESH (a little over at the east and south), its west edge put on the Descent's table's
 *  grid (0.6 m from x 184, z -52) so the two meshes share their samples where they meet. */
export const TABLE = { x0: 253.6, z0: -4, st: 0.6, nx: 182, nz: 169 };
TABLE.x1 = TABLE.x0 + (TABLE.nx - 1) * TABLE.st; TABLE.z1 = TABLE.z0 + (TABLE.nz - 1) * TABLE.st;

/** The Descent's table (descent/level/ground.js groundTable): x 184 to 272.2, z -52 to 50. */
export const DTABLE = { x0: DESCENT_MESH.x0, z0: DESCENT_MESH.z0, x1: DESCENT_MESH.x0 + 147 * 0.6, z1: DESCENT_MESH.z1 };

const inRect = (R, x, z) => x >= R.x0 && x <= R.x1 && z >= R.z0 && z <= R.z1;
/** True where one of the two levels' own ground meshes lies over the low country (the Descent's or Ahn-Meru's). */
export const underLevels0 = (x, z) => inRect(DTABLE, x, z) || inRect(TABLE, x, z);
/** True where the low country lies under the two levels' ground with room to spare (`margin`, at least one far
 *  cell), so distant.js may sink it out of the way there without a hollow showing at the edge. */
export function underLevels(x, z, margin = 16) {
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!underLevels0(x + i * margin, z + j * margin)) return false;
  return true;
}
