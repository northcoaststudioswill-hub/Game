// The bowl's ground as the town draws it: the land patch's own heights (shape.js height, low/land.js), so what he
// sees is what he stands on, but the level streets in large quads instead of a cell at a time (the patch is drawn
// at a quarter of the triangles).

import * as THREE from 'three';
import { clamp, clamp01 } from '../../../core/math.js';
import { mask, own } from './shape.js';

/** A generator (a few ms between yields); returns the geometry. P: the land patch. */
export function* groundGeometry(strata, P) {
  const G = P.G, H = G.h, nx = G.nx, nz = G.nz, cx = nx - 1, cz = nz - 1, st = G.st, y = (i, j) => H[clamp(j, 0, nz - 1) * nx + clamp(i, 0, nx - 1)];
  const pos = [], nor = [], sed = [], idx = [], shared = new Map();
  const vert = (i, j, flat) => {
    const key = (j * nx + i) * 2 + (flat ? 1 : 0); let v = shared.get(key); if (v !== undefined) return v;
    const X = G.x0 + i * st, Z = G.z0 + j * st, Y = at2(i, j); let rise = 0;
    for (const [a, b] of [[8, 0], [-8, 0], [0, 8], [0, -8], [3, 3], [-3, 3], [3, -3], [-3, -3]]) rise += clamp(y(i + a, j + b) - Y, -4, 4);
    pos.push(X, Y, Z); sed.push(Y + strata.warp(X, Y, Z), clamp01(0.8 - rise / 8 * 0.16), mask(X, Z));
    if (flat) nor.push(0, 1, 0); else { const sx = (y(i + 1, j) - y(i - 1, j)) / (2 * st), sz = (y(i, j + 1) - y(i, j - 1)) / (2 * st), l = 1 / Math.hypot(sx, 1, sz); nor.push(-sx * l, l, -sz * l); }
    v = pos.length / 3 - 1; shared.set(key, v); return v;
  };
  const done = new Uint8Array(cx * cz), mine = new Uint8Array(cx * cz);
  for (let j = 0; j < cz; j++) for (let i = 0; i < cx; i++) mine[j * cx + i] = own(G.x0 + (i + 0.5) * st, G.z0 + (j + 0.5) * st) ? 1 : 0;
  const flatAt = (i, j, h) => i < cx && j < cz && mine[j * cx + i] && !done[j * cx + i] && Math.abs(y(i, j) - h) < 0.003 && Math.abs(y(i + 1, j) - h) < 0.003 && Math.abs(y(i, j + 1) - h) < 0.003 && Math.abs(y(i + 1, j + 1) - h) < 0.003;
  const MAX = 5;
  // the bare slopes, where they bend little, in blocks of four cells; the point in the middle of such a block's side
  // is moved onto the side, so the small cells next to it meet it with no crack
  const co = new Uint8Array(cx * cz), over = new Map(), Y0 = y, at2 = (i, j) => { const v = over.get(j * nx + i); return v === undefined ? Y0(i, j) : v; };
  for (let j = 0; j + 1 < cz; j += 2) for (let i = 0; i + 1 < cx; i += 2) {
    if (!mine[j * cx + i] || !mine[j * cx + i + 1] || !mine[(j + 1) * cx + i] || !mine[(j + 1) * cx + i + 1]) continue;
    const a = y(i, j), b = y(i + 2, j), c = y(i, j + 2), e = y(i + 2, j + 2), lo = Math.min(a, b, c, e), hi = Math.max(a, b, c, e); if (hi - lo < 0.01) continue;
    const m = Math.max(Math.abs(y(i + 1, j) - (a + b) / 2), Math.abs(y(i, j + 1) - (a + c) / 2), Math.abs(y(i + 2, j + 1) - (b + e) / 2), Math.abs(y(i + 1, j + 2) - (c + e) / 2), Math.abs(y(i + 1, j + 1) - (a + e) / 2), Math.abs(y(i + 1, j + 1) - (b + c) / 2));
    if (m > 0.07) continue; co[j * cx + i] = 1; done[j * cx + i] = done[j * cx + i + 1] = done[(j + 1) * cx + i] = done[(j + 1) * cx + i + 1] = 1;
    over.set(j * nx + i + 1, (a + b) / 2); over.set((j + 1) * nx + i, (a + c) / 2); over.set((j + 1) * nx + i + 2, (b + e) / 2); over.set((j + 2) * nx + i + 1, (c + e) / 2);
  }
  yield;
  for (let j = 0; j < cz; j++) {
    for (let i = 0; i < cx; i++) {
      if (co[j * cx + i]) { const a = vert(i, j, false), b = vert(i + 2, j, false), c = vert(i, j + 2, false), e = vert(i + 2, j + 2, false); idx.push(a, c, e, a, e, b); continue; }
      if (!mine[j * cx + i] || done[j * cx + i]) continue;
      const h = y(i, j);
      if (flatAt(i, j, h)) {
        let w = 1, d = 1; while (w < MAX && flatAt(i + w, j, h)) w++;
        grow: while (d < MAX) { for (let k = 0; k < w; k++) if (!flatAt(i + k, j + d, h)) break grow; d++; }
        for (let b = 0; b < d; b++) for (let a = 0; a < w; a++) done[(j + b) * cx + i + a] = 1;
        const a = vert(i, j, true), b = vert(i + w, j, true), c = vert(i, j + d, true), e = vert(i + w, j + d, true); idx.push(a, c, e, a, e, b);
      } else {
        const a = vert(i, j, false), b = vert(i + 1, j, false), c = vert(i, j + 1, false), e = vert(i + 1, j + 1, false);
        if ((i + j) & 1) idx.push(a, c, b, b, c, e); else idx.push(a, c, e, a, e, b);
      }
    }
    if (j % 12 === 11) yield;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aSed', new THREE.Float32BufferAttribute(sed, 3));
  g.setIndex(new THREE.BufferAttribute(pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1)); g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}
