// Terrain: a heightfield mesh sampled from an analytic height function. The same
// function is the collision ground, so what you see is what you stand on.
// The grid is denser around a focus point (the play space) and relaxes outward.

import * as THREE from 'three';
import { clamp01 } from '../core/math.js';

/** The grid's sample positions: denser around (cx, cz), relaxing outward. */
export function terrainGrid(o) {
  const { x0, x1, z0, z1, nx, nz, cx, cz } = o, focus = o.focus ?? 0.6;
  const map = (t, a, c, b) => { const s = 2 * t - 1, w = focus * s + (1 - focus) * s * s * s; return w < 0 ? c + w * (c - a) : c + w * (b - c); };
  const xs = new Float32Array(nx + 1), zs = new Float32Array(nz + 1);
  for (let i = 0; i <= nx; i++) xs[i] = map(i / nx, x0, cx, x1);
  for (let j = 0; j <= nz; j++) zs[j] = map(j / nz, z0, cz, z1);
  return { xs, zs };
}

/** o: the grid (see terrainGrid), or explicit sample positions o.xs and o.zs (so two patches can share an edge exactly). */
export function buildTerrainGeometry(strata, heightFn, maskFn, o) {
  const { xs, zs } = o.xs && o.zs ? o : terrainGrid(o);
  const nx = xs.length - 1, nz = zs.length - 1;
  const cols = nx + 1, rows = nz + 1, n = cols * rows;
  const pos = new Float32Array(n * 3), sed = new Float32Array(n * 3);
  const H = new Float32Array(n);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) H[j * cols + i] = heightFn(xs[i], zs[j]);
  const K = 5;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i, x = xs[i], z = zs[j], y = H[k];
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
      // broad cavity: how far the surroundings rise above this point
      let s = 0, c = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ii = Math.min(cols - 1, Math.max(0, i + di * K)), jj = Math.min(rows - 1, Math.max(0, j + dj * K));
        s += H[jj * cols + ii]; c++;
      }
      const rise = s / c - y;
      sed[k * 3] = y + strata.warp(x, y, z);
      sed[k * 3 + 1] = clamp01(0.80 - rise * 0.16);
      sed[k * 3 + 2] = maskFn ? maskFn(x, z) : 0;
    }
  }
  const idx = new Uint32Array(nx * nz * 6);
  let q = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1;
    // alternate the diagonal so terraces do not show a grain
    if ((i + j) & 1) { idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; }
    else { idx[q++] = a; idx[q++] = c; idx[q++] = d; idx[q++] = a; idx[q++] = d; idx[q++] = b; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSed', new THREE.BufferAttribute(sed, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}
