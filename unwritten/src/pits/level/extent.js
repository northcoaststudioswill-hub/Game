// Where the Clay Pits' own ground lies, for the far meshes that must make room for it (distant.js) and for the
// level itself. Only the plan here, so anything can read it.

/** The Clay Pits' height table and mesh: plan.js MESH, on Ahn-Meru's table's grid (0.6 m from x 253.6, z -4, so
 *  the two share their samples where they overlap, x 358 to 362.2), a little over at the north and south so its
 *  edges are Ahn-Meru's. */
export const TABLE = { x0: 358.0, z0: -12.4, st: 0.6, nx: 188, nz: 183 };
TABLE.x1 = TABLE.x0 + (TABLE.nx - 1) * TABLE.st; TABLE.z1 = TABLE.z0 + (TABLE.nz - 1) * TABLE.st;   // 470.2, 96.8
/** The column of this table where Ahn-Meru's table ends (x 362.2): west of it the two overlap. */
export const MERU_I = 7;

/** True where the Clay Pits' table lies over the low country. */
export const underPits = (x, z) => x >= TABLE.x0 && x <= TABLE.x1 && z >= TABLE.z0 && z <= TABLE.z1;
