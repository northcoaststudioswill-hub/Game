// What working on it did to the page: a small map of it (a quarter of a metre to a texel), made once from a list of what
// went on where. The paper's shader reads it (page.js).
//
//   r  graphite dragged across it by the side of a hand       g  gone over with whatever they rubbed out with: paler, the tooth down
//   b  walked, knelt and leaned on: grease, and a shine       (a  spare)
//
// Nothing here is scattered. Where a drawing was being done somebody knelt, and leaned on one palm, and dragged a sleeve; from
// the drawing stone to each of them there is a way worn.

import { clamp01, makeRng, noise2, smoothstep } from '../../../core/math.js';
import { PATCH, WAY, COLS, colX, HOUSE, STAIR, HILL_OUT, ISLE, ARCADE, GROVE, JARROW, HANDS } from './plan.js';

export const WT = 0.28, WX = Math.ceil((PATCH.x1 - PATCH.x0) / WT), WZ = Math.ceil((PATCH.z1 - PATCH.z0) / WT);

export function* wear() {
  const A = new Uint8Array(WX * WZ * 4), r = makeRng(8181); for (let i = 3; i < A.length; i += 4) A[i] = 255;
  // a soft stroke from a to b, w wide; f breaks it up along its length
  const stroke = (ch, ax, az, bx, bz, w, k, f = 0) => {
    const ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez || 1e-6, m = w * 1.1;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - m - PATCH.x0) / WT)), i1 = Math.min(WX - 1, Math.ceil((Math.max(ax, bx) + m - PATCH.x0) / WT)), j0 = Math.max(0, Math.floor((Math.min(az, bz) - m - PATCH.z0) / WT)), j1 = Math.min(WZ - 1, Math.ceil((Math.max(az, bz) + m - PATCH.z0) / WT));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = PATCH.x0 + (i + 0.5) * WT - ax, z = PATCH.z0 + (j + 0.5) * WT - az, t = clamp01((x * ex + z * ez) / L2), d = Math.hypot(x - ex * t, z - ez * t); if (d > w) continue;
      let v = k * (1 - smoothstep(w * 0.35, w, d)); if (f) v *= 1 - f + f * smoothstep(0.3, 0.7, noise2((x + ax) * 0.9, (z + az) * 0.9)) * (1 - 0.6 * t);
      const o = (j * WX + i) * 4 + ch; A[o] = Math.min(255, A[o] + v * 255);
    }
  };
  const way = (P, w, k) => { for (let i = 0; i + 1 < P.length; i++) stroke(2, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w, k, 0.35); };
  // somebody kneeling at (x, z), turned to a: two knees, a palm, and the sweep of the arm that drew
  const knelt = (x, z, a, big = 1) => {
    const s = Math.sin(a), c = Math.cos(a), P = (u, v) => [x + c * u + s * v, z - s * u + c * v];
    for (const u of [-0.3, 0.3]) { const [ax, az] = P(u, 0), [bx, bz] = P(u * 1.1, -0.35); stroke(2, ax, az, bx, bz, 0.42, 0.5); }
    { const [ax, az] = P(-0.75, 0.75), [bx, bz] = P(-0.7, 0.95); stroke(2, ax, az, bx, bz, 0.34, 0.6); }
    for (let q = 0; q < 4; q++) { const y = 1.0 + q * 0.35 * big, [ax, az] = P(-0.2 - r() * 0.4, y), [bx, bz] = P((1.3 + r() * 1.3) * big, y + 0.3 + r() * 0.4); stroke(0, ax, az, bx, bz, 0.3 + r() * 0.35, 0.26 + r() * 0.2, 0.7); }
  };
  // a patch rubbed clean: short strokes side by side, all one way
  const rubbed = (x, z, a, l, n) => { const s = Math.sin(a), c = Math.cos(a); for (let q = 0; q < n; q++) { const o = (q - n / 2) * 0.42, e = (r() - 0.5) * 0.7; stroke(1, x + c * o + s * (e - l / 2), z - s * o + c * (e - l / 2), x + c * o + s * (e + l / 2), z - s * o + c * (e + l / 2), 0.33, 0.6 + r() * 0.3, 0.3); stroke(0, x + c * o + s * (e + l / 2), z - s * o + c * (e + l / 2), x + c * o + s * (e + l / 2 + 0.5), z - s * o + c * (e + l / 2 + 0.5), 0.3, 0.2, 0.5); } };

  // the ways between
  way(WAY.slice(0, 7), 1.15, 0.34); way([[702.5, -100], [716, -108], [722, -117], [726.5, -119.3]], 0.7, 0.3); way([[704, -111], [694, -110], [684.4, -113.2]], 0.7, 0.3); way([[701, -95], [690, -95], [674, -99.5], [ARCADE.x + 3, ARCADE.z0 - 3], [ARCADE.x + 3, ARCADE.z0 - 26]], 0.6, 0.26); yield;
  way([[728, -128], [GROVE[0].x - 2.6, GROVE[0].z], [GROVE[3].x - 2.6, GROVE[3].z], [GROVE[6].x - 2.4, GROVE[6].z]], 0.65, 0.3); way([[704, -96], [JARROW.x + 1, JARROW.z + 1.6], [JARROW.x + 17, JARROW.z + 1.5]], 0.6, 0.32); way([[700, -130], [HANDS[0].x + 3, HANDS[0].z]], 0.55, 0.24); yield;
  // at the foot of what they were drawing
  for (const c of COLS) for (const s of [-1, 1]) { const x = colX(c.z) + s * c.half; knelt(x - s * 1.7, c.z + 0.2 * s, s > 0 ? 1.4 : -1.4); if (c.k > 2) rubbed(x + s * 1.2, c.z + 1.2, 0.5 + r(), 1.8, 4); } yield;
  { const H = HOUSE, nx = Math.sin(H.yaw), nz = Math.cos(H.yaw); for (const u of [-4.4, 1.4, 3.6, 5.2]) knelt(H.x + nz * u + nx * 1.5, H.z - nx * u + nz * 1.5, H.yaw + Math.PI); for (const [u, w] of [[-3, 3], [1.5, 5], [4, 2.4]]) rubbed(H.x + nz * u - nx * w, H.z - nx * u - nz * w, H.yaw + 0.4, 2.2, 5); } yield;
  { const dx = Math.sin(STAIR.yaw), dz = Math.cos(STAIR.yaw); for (const v of [1, 4, 9.2, 11.6]) knelt(STAIR.x + dx * v - dz * 2.6, STAIR.z + dz * v + dx * 2.6, STAIR.yaw + 1.5); rubbed(STAIR.x + dx * 9.8, STAIR.z + dz * 9.8, STAIR.yaw, 3.4, 7); } yield;
  for (const t of GROVE) { knelt(t.x - 1.9, t.z + 0.4, 1.4); if (t.k > 1) rubbed(t.x + 1.4, t.z - 0.6, 0.9 + t.k, 1.7, 4); } for (let k = 0; k < 5; k++) { const z = ARCADE.z0 - (k + 0.5) * ARCADE.span; knelt(ARCADE.x + 2.3, z, -1.5); if (k > 1) rubbed(ARCADE.x + 1, z - 2, 0.2 * k, 2.2, 5); } yield;
  for (const h of HANDS) { knelt(h.x + Math.sin(h.a) * -1.7, h.z + Math.cos(h.a) * -1.7, h.a, 1.6); rubbed(h.x + 1.6, h.z - 1.8, h.a + 0.7, 2.4, 6); } for (let i = 0; i < 9; i++) knelt(JARROW.x + 0.5 + i * JARROW.d, JARROW.z + 1.5, Math.PI);
  // the hill: long sweeps of the whole arm, round it
  for (let q = 0; q < 26; q++) { const a = 0.1 + q * 0.24, f = 0.55 + r() * 0.5; stroke(0, HILL_OUT.x + Math.cos(a) * HILL_OUT.rx * f, HILL_OUT.z + Math.sin(a) * HILL_OUT.rz * f, HILL_OUT.x + Math.cos(a + 0.22) * HILL_OUT.rx * f, HILL_OUT.z + Math.sin(a + 0.22) * HILL_OUT.rz * f, 0.5 + r() * 0.5, 0.22, 0.6); } yield;
  // round the island, both sides of the ring: gone over more than anywhere
  for (let q = 0; q < 46; q++) { const a = q * 0.137 + r() * 0.05, R = q & 1 ? ISLE.ring + 1.2 + r() * 2.2 : ISLE.r - 1.2 - r() * 2.5; stroke(q % 3 ? 0 : 1, ISLE.x + Math.cos(a) * R, ISLE.z + Math.sin(a) * R, ISLE.x + Math.cos(a + 0.14) * R, ISLE.z + Math.sin(a + 0.14) * R, 0.5 + r() * 0.6, 0.3, 0.5); if (q % 12 === 11) yield; }
  // and its middle: the squares he keeps to, trodden
  for (let q = 0; q < 14; q++) { const a = q * 0.45; stroke(2, ISLE.x + Math.cos(a) * 3.2, ISLE.z + Math.sin(a) * 3.2, ISLE.x + Math.cos(a + 0.45) * 3.2, ISLE.z + Math.sin(a + 0.45) * 3.2, 0.9, 0.22, 0.4); }
  return A;
}
