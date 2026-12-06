// UNQUIET: stones. Four knocked-about shapes, every corner nudged, so no rock in the world is a cube or a perfect solid.
import * as THREE from './three.module.min.js';

// rubble: knocked-about stones, every one a little different, faceted rather than cubed
export const ROCKS = [0, 1, 2, 3].map(k => {
  const g = new THREE.IcosahedronGeometry(.5, 0), p = g.attributes.position, seen = new Map();
  let sd = 11 + k * 97; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < p.count; i++) { // move each corner once, the same way everywhere it appears, so the faces stay closed
    const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join();
    if (!seen.has(key)) seen.set(key, [.72 + r() * .45, .6 + r() * .4, .72 + r() * .45]);
    const f = seen.get(key); p.setXYZ(i, p.getX(i) * f[0], Math.max(p.getY(i) * f[1], -.32), p.getZ(i) * f[2]);
  }
  g.setIndex(Array.from({ length: p.count }, (_, i) => i)); g.computeVertexNormals(); return g;
});
// a stone for one place in the world (its own copy, so each can carry its own surface)
export const rock = k => ROCKS[k % 4].clone();
