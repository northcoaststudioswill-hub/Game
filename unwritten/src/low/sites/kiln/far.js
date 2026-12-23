// The kiln from across the country: the line of backs up the hill, the terraces under them, the stack, and its smoke.
// Two meshes and a handful of points, under three thousand triangles. The far sheet of land (land.js) has only the
// bare hill; here it is brought down to where the near ground is, so the terraces do not stand in it.

import * as THREE from 'three';
import { TAU, lerp, clamp01 } from '../../../core/math.js';
import { ROW, mergeSed } from '../../../world/strata.js';
import { CH, TERR, STACK, DOOR, ROCK, YARD, BROW, PATCH, FLUE, wx, wz, toS, toP, terrW, groundH } from './plan.js';
import { lowField } from '../../height.js';
import { shell, rib, face, sheet, Skin, brickH } from './geo.js';
import { mats } from './build.js';

/** A plain box in the kiln's frame, no bottom. */
function crate(K, s0, s1, p0, p1, y0, y1, h0 = 0.3, k = 0.3) {
  const c = [[s0, p0], [s1, p0], [s1, p1], [s0, p1]], v = (q, y) => K.l(q[0], q[1], y, h0 + (y - y0) * k, 0.8);
  for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; K.q(v(a, y0), v(a, y1), v(b, y1), v(b, y0)); }
  K.q(v(c[0], y1), v(c[3], y1), v(c[2], y1), v(c[1], y1));
}

export function buildFar(site, group) {
  const S = site.world.strata, M = site.M || (site.M = mats(site.world)), brick = [], pale = [], K = new Skin(), KB = new Skin();
  CH.forEach((C, k) => {
    brick.push(shell(S, C, { yBot: k ? CH[k - 1].f : YARD - 0.5, seg: k === 5 ? 20 : 14, rows: 7, inner: false, c0: k * 0.37, seed: k * 7 + 1, amp: 0,
      hole: (ds, dp, y) => (k < 5 && ds > 0 && Math.hypot((C.s + ds - CH[k + 1].s) / CH[k + 1].a, dp / CH[k + 1].b) < 0.8) || (k === 1 && dp > 1.5 && Math.abs(ds) < 5 && y > C.f + 3) }));
    for (const ds of k === 0 ? [-3] : k === 5 ? [-6, 6] : [-3.4, 1.2]) pale.push(rib(S, C, ds, { w: 0.9, out: 0.35, n: 12, y0: C.f }));
    if (k) for (const sd of [-1, 1]) crate(KB, C.s - 0.2, C.s + 1.4, sd > 0 ? C.b - 0.4 : -C.b - 1.4, sd > 0 ? C.b + 1.4 : -C.b + 0.4, C.f, C.f + 5, 2.1, 0.12);
  });
  for (const [i, T] of TERR.entries()) {
    const W = terrW(T.s0 + 0.1) - 0.45, s0 = T.s0 - 0.75, low = i ? TERR[i - 1].y : YARD;
    pale.push(face(S, [[s0, -W], [s0, W]], low - 0.5, T.y, -1, 0, { row: ROW.ARCH, seg: 9, rowH: 3, amp: 0, cy: 0.3 }));
    if (i < 5) for (const sd of [-1, 1]) pale.push(face(S, [[s0, sd * W], [T.s1 - 0.75, sd * W]], T.y - 7, T.y, 0, sd, { row: ROW.ARCH, seg: 14, rowH: 4, amp: 0, cy: 0.3 }));
    if (i < 5) pale.push(sheet(S, s0, T.s1 - 0.75, -W, W, T.y - 0.02, { seg: 12, coord: () => 1.6 }));
  }
  // the fire-mouth's front, the flue, the rock
  crate(K, 9.4, 11.2, -5, 5, YARD - 0.5, YARD + 6.6); crate(K, 9.4, 11.2, -2.2, 2.2, YARD + 6, YARD + 8.4); for (const sd of [-1, 1]) crate(K, 7.4, 11.3, sd * 5.8 - 0.9, sd * 5.8 + 0.9, YARD - 0.5, YARD + 5.4);
  crate(K, 87, 94, -1.7, 1.7, BROW - 2, FLUE.y1); pale.push(K.done()); brick.push(KB.done());
  // the stack
  const st = new Skin(), n = 12, H = STACK.H, R = [[0, STACK.r + 0.5], [2, STACK.r], [7, 2.75], [7.3, 3.0], [13, 2.45], [13.5, 2.7], [19, 2.1], [22.6, 1.85], [H, 2.45]]; let prev = null;
  for (const [h, r] of R) { const ring = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; ring.push(st.v(wx(STACK.s, 0) + Math.cos(a) * r, STACK.y0 + h, wz(STACK.s, 0) + Math.sin(a) * r, h > 22 || Math.abs(h - 13.3) < 0.4 ? 3.68 : brickH(h * 0.09 + 0.1), 0.7)); } if (prev) for (let i = 0; i < n; i++) st.q(prev[i], ring[i], ring[i + 1], prev[i + 1]); prev = ring; }
  brick.push(st.done());
  const rock = new Skin(), x = wx(ROCK.s, ROCK.p) + 0.8, z = wz(ROCK.s, ROCK.p) + 1.2; prev = null;
  for (const [h, r] of [[-1, 6.9], [4, 6.4], [8, 6.0], [11.5, 4.8], [13.2, 2.8], [13.6, 0.1]]) { const ring = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU, y = BROW + h; ring.push(rock.v(x + Math.cos(a) * r * 1.25 * (1 + 0.12 * Math.sin(a * 3)), y, z + Math.sin(a) * r, 0.2 + h * 0.2, 0.7)); } if (prev) for (let i = 0; i < 10; i++) rock.q(prev[i], ring[i], ring[i + 1], prev[i + 1]); prev = ring; }
  pale.push(rock.done()); void DOOR; void clamp01; void lerp;
  const a = site.mesh(mergeSed(brick), M.brick, { parent: group, name: 'low-kiln-far-brick', cast: false }), b = site.mesh(mergeSed(pale), M.dressed, { parent: group, name: 'low-kiln-far-pale', cast: false });
  a.receiveShadow = b.receiveShadow = false;
  // (from close under it the near parts show; from far the two are the same outline)
  lowerSheet(site.low.land);
}

/** The far sheet's own samples over the kiln, set to the near ground's (and under every floor of it). */
function lowerSheet(land) {
  const g = land.farMesh && land.farMesh.geometry; if (!g) return; const P = g.attributes.position; let any = false;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i); if (x < PATCH.x0 + 1 || x > PATCH.x1 - 1 || z < PATCH.z0 + 1 || z > PATCH.z1 - 1) continue;
    let y = 1e9; for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) y = Math.min(y, groundH(x + a, z + b, lowField(x + a, z + b)));
    const s = toS(x, z), p = toP(x, z); if (s > 18 && s < 90 && Math.abs(p) < 21) y -= 1.2;
    if (y < P.getY(i)) { P.setY(i, y - 0.12); any = true; }
  }
  if (any) { P.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); }
}
