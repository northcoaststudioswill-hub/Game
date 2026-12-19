// Where the Descent's own ground lies, for the far meshes that must make room for it (distant.js) and for the
// level itself (ground.js, level.js). No imports, so anything can read it.

/** The level's ground table and mesh cover this rectangle; outside it the far low country (distant.js) shows. */
export const MESH = { x0: 184, x1: 272, z0: -52, z1: 50 };

/** Ahn-Meru (layout.js SITE.ahnMeru): within `cut` of it the level's ground stops and the far ground carries
 *  its broken ring of domes, so the level never reaches it. */
export const AHN = { x: 300, z: 36, cut: 45 };

/** True where the far low country lies under the level's own ground, with room to spare (one far cell, about
 *  16 m), so distant.js may sink it out of the way there without showing a hollow at the edge. */
export function underLevel(x, z, margin = 16) {
  return x > MESH.x0 + margin && x < MESH.x1 - margin && z > MESH.z0 + margin && z < MESH.z1 - margin && Math.hypot(x - AHN.x, z - AHN.z) > AHN.cut + margin;
}
