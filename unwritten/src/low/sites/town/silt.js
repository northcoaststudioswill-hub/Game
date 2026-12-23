// What the water put down and what it pulled over: silt banked in every dead corner, against walls, down one side of
// the steps and in at the doors; dressed stones that came off the walls' heads, lying where they fell. The silt is
// drawn with the ground (town.js merges the two), so it dries and cracks as the ground does. Nothing here stops him:
// a bank is no higher than his shin where he can come at it.

import * as THREE from 'three';
import { lerp, clamp01, makeRng, noise2, smoothstep } from '../../../core/math.js';
import { D, EDGE_BOT, EDGE_TOP, PLOTS, STAIRS, TOWER, WORKS, CAUSEWAY, COURT, COURT_R, A0, A1, T4, at, yawAt, edgeR } from './shape.js';
import { inPlot, quarter } from './build.js';

class Skin {
  constructor(strata) { this.S = strata; this.p = []; this.i = []; this.m = []; }
  /** A sheet of (nx+1) by (nz+1) points; f(u, v) => [x, y, z]. */
  sheet(nx, nz, f, m = 0.8) {
    const o = this.p.length / 3; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { this.p.push(...f(i / nx, j / nz)); this.m.push(m); }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = o + i * (nz + 1) + j, b = a + nz + 1; this.i.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  done() {
    const n = this.p.length / 3, g = new THREE.BufferGeometry(), sed = new Float32Array(n * 3); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i), 1));
    // (every triangle looks up)
    const P = this.p, I = g.index.array; for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3; if ((P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2]) < 0) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } }
    g.computeVertexNormals(); for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; sed[i * 3] = y + this.S.warp(x, y, z); sed[i * 3 + 1] = 0.78; sed[i * 3 + 2] = this.m[i]; }
    g.setAttribute('aSed', new THREE.BufferAttribute(sed, 3)); return g;
  }
}

/** Yields between pieces; returns { geo }. small: Blocks a quarter, for the stones. */
export function* silt(strata, small, ground) {
  const K = new Skin(strata), rng = makeRng(5517);
  /** Against a wall: (x, z) the middle of its foot, local z out from it; w long, d deep, h high at the wall. */
  const bank = (x, z, yaw, w, d, h, y, seed = 0) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), nx = Math.max(2, Math.ceil(w / 0.75));
    K.sheet(nx, 3, (u, v) => { const n = noise2(u * w * 0.8 + seed, seed * 1.7), e = Math.min(1, u * 5, (1 - u) * 5), k = h * (0.45 + 0.75 * n) * (0.35 + 0.65 * e), q = 1 - v, lx = (u - 0.5) * w, lz = -0.05 + v * d * (0.6 + 0.65 * n); return [x + lx * c + lz * s, y - 0.03 + k * q * q * (1 + 0.5 * v), z - lx * s + lz * c]; });
  };
  /** A round low heap. */
  const mound = (x, z, r, h, y, seed) => K.sheet(9, 3, (u, v) => { const a = u * Math.PI * 2, R = r * v * (0.8 + 0.4 * noise2(Math.cos(a) * 1.3 + seed, Math.sin(a) * 1.3)); return [x + Math.cos(a) * R, y - 0.03 + h * (1 - v * v), z + Math.sin(a) * R]; });
  const stones = (a, r, y, n, wide, big = 1) => { const B = small[quarter(a > 154 ? a - 360 : a)]; for (let i = 0; i < n; i++) { const [x, z] = at(a, r, (rng() - 0.5) * wide, (rng() - 0.35) * wide * 0.5), q = big * (0.6 + rng() * 0.7), hx = 0.26 * q, hz = 0.17 * q, hy = 0.24 * q, lie = rng(); B.box(x, z, hx, hz, rng() * 6.28, y - 0.07, y - 0.07 + hy, { h: 90 + rng() * 9, ch: 0.045, tiltX: (rng() - 0.5) * (lie > 0.5 ? 0.9 : 0.25), tiltZ: (rng() - 0.5) * 0.4, k: 0.7 }); } };

  // the streets: every stretch of a terrace's back wall that nothing stands against
  for (let k = 0; k < 4; k++) {
    const taken = [...PLOTS.filter((p) => p.k === k).map((p) => { const h = p.w / 2 / p.r / D; return [p.a - h, p.a + h]; }), ...STAIRS.filter((s) => s.k === k).map((s) => { const h = (s.w + 0.4) / s.r / D; return [s.a - h, s.a + h]; })];
    if (k === 2) taken.push([TOWER.a - 11, TOWER.a + 11]); taken.sort((a, b) => a[0] - b[0]); let a = A0 + 0.5;
    for (const [q0, q1] of [...taken, [A1 - 0.5, 0]]) {
      const w = (q0 - a) * D * edgeR(k, (a + q0) / 2);
      if (w > 0.5) { const m = Math.max(1, Math.round(w / 5)); for (let i = 0; i < m; i++) { const am = lerp(a, q0, (i + 0.5) / m), [x, z] = at(am, edgeR(k, am) - 0.72), ww = w / m, narrow = ww < 3; bank(x, z, yawAt(am), ww * 1.04, narrow ? 1.7 : 1.3, narrow ? 0.62 : 0.34, EDGE_BOT[k], am); if (k && rng() < 0.55) stones(am, edgeR(k, am) - 1.3, EDGE_BOT[k], 2 + (rng() * 3 | 0), Math.min(2.4, ww)); } }
      a = Math.max(a, q1);
    }
    yield;
  }
  // the houses: along their fronts to either side of the door, in at a door here and there, along one side
  for (const P of PLOTS) {
    if (P.kind === 'yard') continue; const yaw = yawAt(P.a), hw = P.w / 2, dl = P.door, r = makeRng(77 + P.i * 13), f = P.kind === 'house' ? P.front - 0.02 : P.d;
    for (const [l0, l1] of [[-hw, dl - 0.75], [dl + 0.75, hw]]) if (l1 - l0 > 0.6) { const [x, z] = inPlot(P, (l0 + l1) / 2, f); bank(x, z, yaw, l1 - l0, 0.75, 0.10 + r() * 0.24, P.y, P.i * 3 + l0); }
    if (P.kind === 'house') {
      if (r() < 0.45 && P.k) { const [x, z] = inPlot(P, dl + 0.1, f); bank(x, z, yaw, 1.5, 1.1, 0.34 + r() * 0.2, P.y + 0.06, P.i); }
      for (const sg of [-1, 1]) if (r() < 0.6) { const [x, z] = inPlot(P, sg * hw, P.d * 0.5); bank(x, z, yaw + sg * Math.PI / 2, P.d * 0.95, 0.7, 0.42, P.y, P.i + sg); }
    } else {
      // (indoors: along the back, and thick in the corner away from the door)
      const [x, z] = inPlot(P, 0, 0.0); bank(x, z, yaw, P.w - 0.5, 0.62, 0.16, P.y + 0.04, P.i); const [cx, cz] = inPlot(P, -Math.sign(dl) * (hw - 0.42), P.d - 0.42); bank(cx, cz, yaw + Math.PI, 1.9, 0.8, 0.26, P.y + 0.04, P.i + 5);
      if (P.k) stones(P.a, P.r - P.d - 0.7, P.y, 4, P.w * 0.8);
    }
  }
  yield;
  // the stairs: down one side of each, and a low fan at its foot
  for (const [i, S] of STAIRS.entries()) {
    const sg = i & 1 ? 1 : -1, n = 5; if (S.k) K.sheet(n, 2, (u, v) => { const lx = sg * (S.w - v * (0.34 + 0.4 * noise2(u * 5 + i, 2))), lz = u * (S.len - 0.2), y = lerp(S.top, S.bot, clamp01((lz - 0.1) / S.len)) - 0.26 + 0.36 * (1 - v) * (0.6 + 0.6 * noise2(u * 4, i * 2.2)); const [x, z] = at(S.a, S.r, lx, lz); return [x, y, z]; });
    const [fx, fz] = at(S.a, S.r, sg * 0.5, S.len + 0.35); mound(fx, fz, 1.5, S.k === 4 ? 0.15 : 0.075, S.bot + 0.02, i);
    for (const q of [-1, 1]) { const [x, z] = at(S.a, S.r, q * (S.w + 0.34), S.len * 0.42); bank(x, z, yawAt(S.a) + q * Math.PI / 2, S.len * 0.95, 0.95, 0.42, S.bot, i * 3 + q); }
  }
  yield;
  // the court: bars of it along the wall, standing a little out of what water is left
  for (let i = 0; i < 26; i++) {
    const b = WORKS.a + 11 + i * 13.0, q = b > 154 ? b - 360 : b; if (b > WORKS.a + 349) break; if (STAIRS.some((S) => S.k === 4 && Math.abs(S.a - q) < 9 )) continue; const n = noise2(i * 0.7, 4.4); if (n < 0.3) continue;
    const [x, z] = at(b, COURT_R - 0.72); bank(x, z, yawAt(b), 3.5, 1.1 + n * 1.5, 0.2 + n * 0.5, COURT, i); if (n > 0.62) stones(b, COURT_R - 1.4, COURT, 3, 2.2, 1.15);
  }
  // round the tower's foot, the works' and the causeway's piers
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, x = TOWER.x + Math.cos(a) * (TOWER.r + 0.1), z = TOWER.z + Math.sin(a) * (TOWER.r + 0.1), g = ground(x + Math.cos(a) * 0.5, z + Math.sin(a) * 0.5); bank(x, z, Math.atan2(Math.cos(a), Math.sin(a)), 2.7, 0.7, 0.3, g, i); }
  for (const r of CAUSEWAY.piers) for (const sg of [-1, 1]) { const [x, z] = at(WORKS.a, r, sg * 1.15), g = ground(...at(WORKS.a, r, sg * 1.6)); bank(x, z, yawAt(WORKS.a) + sg * Math.PI / 2, 2.2, 1.1, 0.5, g - 0.05, r + sg); }
  yield;
  // the lowest terrace's open side, and the foot of the south slope: stones and long low bars
  for (let i = 0; i < 16; i++) { const a = -8 + i * 10.4 + rng() * 5; if (Math.abs(a - WORKS.a) < 13) continue; const r = 18.5 + rng() * 6, [x, z] = at(a, r), g = ground(x, z); mound(x, z, 1.0 + rng() * 1.7, 0.16 + rng() * 0.12, g, i); if (rng() < 0.6) stones(a, r, g, 2 + (rng() * 2 | 0), 2.5, 1.3); }
  void T4; void EDGE_TOP; void smoothstep; return { geo: K.done() };
}
