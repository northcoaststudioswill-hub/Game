// The town from across the country: the bowl in coarse steps, the houses as blocks, the tower, the works, and one
// flat sheet of water. Shown only while the town itself is put away.

import * as THREE from 'three';
import { ROW, gridSurface, stratify, mergeSed } from '../../../world/strata.js';
import { disc } from '../../../world/sedgen.js';
import { C, height, PLOTS, TOWER, WORKS, CAUSEWAY, T1, at, yawAt } from './shape.js';
import { Blocks } from './mason.js';

export function buildFar(site, group, level) {
  const S = site.world.strata, R = [0.01, 15.2, 15.6, 20.6, 22, 28, 29.4, 36.4, 38, 45.4, 47.2, 52, 58], na = 48;
  // (its rim a little under the country's own sheet, which covers the same ground from far off)
  const bowl = gridSurface(na, R.length - 1, (u, v, p) => { const r = R[Math.round(v * (R.length - 1))], [x, z] = at(u * 360, r); p.set(x, r > 50 ? -74.35 : height(x, z, -74) - (r > 45 ? 0.25 : 0), z); }, true);
  { const N = bowl.attributes.normal; let s = 0; for (let i = 0; i < N.count; i++) s += N.getY(i); if (s < 0) { const a = bowl.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } bowl.computeVertexNormals(); } }
  stratify(bowl, S, { row: ROW.STONE, amp: 0, seed: 3 });
  site.mesh(bowl, site.world.mats.terrain, { cast: false, parent: group, name: 'low-town-far-bowl' });
  const B = new Blocks(), box = (x, z, hx, hz, yaw, y0, y1, o) => B.box(x, z, hx, hz, yaw, y0, y1, { ch: 0, ...o });
  for (const P of PLOTS) if (P.kind === 'house') { const [x, z] = at(P.a, P.r, 0, P.d / 2), y = yawAt(P.a); box(x, z, P.w / 2, P.d / 2, y, P.y, P.y + 2.7, { h: 90 + P.i, top: false }); box(x, z, P.w / 2 + 0.3, P.d / 2 + 0.35, y, P.y + 2.7, P.y + 4, { h: 93 + P.i, taper: 0.3 }); }
  void T1;
  const T = TOWER; B.turned(T.x, T.z, 0, [[T.r + 0.15, -85], [T.r, T.top], [T.r + 0.1, T.top + 0.8], [1.3, T.top + 0.81], [1.3, T.top + 2.4], [T.r + 0.3, T.top + 2.5], [T.r * 0.55, T.top + 3.6], [0, T.top + 4.6]], 12, { h: 90 });
  for (let i = 0; i < 9; i++) { const a = T.a0 + T.turn * (i + 0.5) / 9; box(T.x + Math.cos(a) * 3.1, T.z + Math.sin(a) * 3.1, 0.75, 1.1, Math.atan2(-Math.sin(a), Math.cos(a)), -82.4 + (T.top + 82.4) * i / 9, -82.4 + (T.top + 82.4) * (i + 1) / 9, { h: 91 + i }); }
  const W = WORKS, V = CAUSEWAY; box(W.x, W.z, W.hx, W.hz, W.yaw, -86, W.deck + 0.4, { h: 90 });
  for (const s of [-1, 1]) { const [x, z] = at(W.a, W.r, s * 1.25, 0.2); box(x, z, 0.34, 0.38, W.yaw, W.deck, W.deck + 4.3, { h: 90 }); } { const [x, z] = at(W.a, W.r, -0.9, 0.2); box(x, z, 3.5, 0.4, W.yaw, W.deck + 4.25, W.deck + 5.1, { h: 95 }); }
  { const [x, z] = at(W.a, (V.r0 + V.r1) / 2); box(x, z, V.hw, (V.r1 - V.r0) / 2, W.yaw, V.y - 0.85, V.y, { h: 90, bottom: true }); for (const r of V.piers) { const [px, pz] = at(W.a, r); box(px, pz, 1.1, 0.75, W.yaw, -86, V.y - 0.8, { h: 90 }); } }
  site.mesh(mergeSed([B.build()]), site.world.mats.arch, { cast: false, parent: group, name: 'low-town-far' });
  const g = disc(S, { x: C.x, z: C.z, y: 0, r: 46.5, r0: 0, rings: 1, nu: 40 }), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#5f8f88', roughness: 0.18, metalness: 0.1 })); m.name = 'low-town-far-lake'; m.position.y = level; group.add(m); return m;
}
