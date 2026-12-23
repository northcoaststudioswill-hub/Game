// What grew in the lake. Under the water it stands up and moves with it, laid along the surface where it is longer than
// the water is deep. When the water goes down past it, it comes down with it: off the copings, eaves and stairs it
// hangs, and on the streets it lies the way the last of the water combed it, toward the works. Then it dries, to straw,
// and moves again, a little, when the wind comes. The cords strung from house to house are in here with it, and what
// has caught on them. And the new growth: once the gate stands open (FLAGS.town), cup-reeds come up out of the silt.
//
// One mesh, one draw; all of it is done on the graphics card from the lake's own uniforms (mats.js uTown, uTownB).

import * as THREE from 'three';
import { lerp, makeRng, noise2 } from '../../../core/math.js';
import { D, C, EDGE_BOT, EDGE_TOP, PLOTS, STAIRS, TOWER, WORKS, CAUSEWAY, COURT, COURT_R, A0, A1, at, yawAt, edgeR } from './shape.js';
import { inPlot } from './build.js';

const SEG = 3, GREEN = [[0.19, 0.27, 0.13], [0.25, 0.31, 0.13], [0.15, 0.23, 0.15], [0.31, 0.29, 0.14]];

/** Yields; returns the mesh. ground(x, z). */
export function* weed(uni, shared, ground) {
  const rng = makeRng(3391), pos = [], nor = [], col = [], a1 = [], a2 = [], idx = [];
  /** kind 0 hanging from (x, y, z) off a wall whose face looks along (nx, nz); 1 rooted in the ground, laid along (nx, nz) after; 2 a cord, still; 3 a reed. */
  const strand = (x, y, z, nx, nz, len, w, kind, c = GREEN[rng() * 4 | 0], sag = 0) => {
    const o = pos.length / 3, ph = rng() * 6.283, tx = -nz, tz = nx, n = kind === 3 ? 4 : SEG, k = 0.8 + rng() * 0.4;
    for (let i = 0; i <= n; i++) { const t = i / n, ww = kind === 3 ? w * (i === n ? 2.6 : i === n - 1 ? 1.2 : 1) : w * (1 - 0.75 * t * t) * (i === 0 ? 0.7 : 1); for (const s of [-1, 1]) { pos.push(x + tx * ww * s, y, z + tz * ww * s); nor.push(nx, 0.35, nz); col.push(c[0] * k, c[1] * k, c[2] * k); a1.push(t, len, ph, kind); a2.push(nx, nz, sag, w); } if (i < n) { const b = o + i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
  };
  const hang = (x, y, z, nx, nz, len, w) => { for (let i = 0, n = 2; i < n; i++) { const o = (rng() - 0.5) * 0.22; strand(x - nz * o, y - rng() * 0.03, z + nx * o, nx, nz, len * (0.55 + 0.55 * rng()), w * 0.5, 0); } };
  const cord = (p, q, y0, y1, sag) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(4, Math.round(L / 0.6)), nx = (q[1] - p[1]) / L, nz = -(q[0] - p[0]) / L; for (let up = 0; up < 2; up++) { const o = pos.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, y = lerp(y0, y1, t) - sag * 4 * t * (1 - t), x = lerp(p[0], q[0], t), z = lerp(p[1], q[1], t), w = 0.021; for (const s of [-1, 1]) { pos.push(x + (up ? 0 : nx * w * s), y + (up ? w * s : 0), z + (up ? 0 : nz * w * s)); nor.push(nx, 0.8, nz); col.push(0.42, 0.34, 0.24); a1.push(4 * t * (1 - t), 0, L, 2); a2.push(nx, nz, sag, 0); } if (i < n) { const b = o + i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } }
    for (let i = 0, m = Math.round(L * 3.4); i < m; i++) { const t = (i + rng()) / m; if (noise2(t * L * 0.9, L) < 0.42) continue; const y = lerp(y0, y1, t) - sag * 4 * t * (1 - t), s = rng() < 0.5 ? -1 : 1; strand(lerp(p[0], q[0], t), y + 0.01, lerp(p[1], q[1], t), nx * s, nz * s, 0.25 + rng() * 0.75, 0.012 + rng() * 0.016, 0); } };
  // off the terraces' copings: in curtains, thick and thin
  for (let k = 0; k < 4; k++) { const n = [70, 150, 130, 90][k]; for (let i = 0; i < n; i++) { const a = lerp(A0 + 1, A1 - 1, (i + rng()) / n); if (noise2(a * 0.19, k * 7.7) < 0.40 || STAIRS.some((S) => S.k === k && Math.abs(S.a - a) * D * S.r < S.w + 0.35) || PLOTS.some((P) => P.k === k && Math.abs(P.a - a) * D * P.r < P.w / 2)) continue; const [x, z] = at(a, edgeR(k, a) - 0.82), y = yawAt(a); hang(x, EDGE_TOP[k] - 0.05 - rng() * 0.16, z, Math.sin(y), Math.cos(y), 0.35 + rng() * (k ? 1.1 : 0.5), 0.03 + rng() * 0.045); } yield; }
  for (let i = 0; i < 150; i++) { const a = WORKS.a + 9 + i * 2.28, q = a > 154 ? a - 360 : a; if (noise2(a * 0.13, 31) < 0.45 || STAIRS.some((S) => S.k === 4 && Math.abs(S.a - q) < 9)) continue; const [x, z] = at(a, COURT_R - 0.82), y = yawAt(a); hang(x, -84.66 - rng() * 0.15, z, Math.sin(y), Math.cos(y), 0.4 + rng() * 1.0, 0.035 + rng() * 0.045); }
  // under the eaves, and off the lintels
  for (const P of PLOTS) { if (P.kind !== 'house') continue; const yaw = yawAt(P.a), nx = Math.sin(yaw), nz = Math.cos(yaw), hw = P.w / 2 + 0.24, y = P.eave; for (let i = 0; i < 12; i++) { const lx = (rng() - 0.5) * 2 * hw; if (noise2(lx * 0.9 + P.i * 3, 9) < 0.42) continue; const [x, z] = inPlot(P, lx, P.d + 0.42); hang(x, y, z, nx, nz, 0.2 + rng() * 0.6, 0.025 + rng() * 0.035); } for (let i = 0; i < 3; i++) { const [x, z] = inPlot(P, P.door + (rng() - 0.5) * 1.3, P.front + 0.2); strand(x, P.y + 1.95, z, nx, nz, 0.15 + rng() * 0.45, 0.014, 0); } }
  yield;
  // under the tower's treads, the works' cornice and the causeway
  for (let i = 0; i < 40; i++) { const a = TOWER.a0 + TOWER.turn * (i + rng()) / 54, y = lerp(TOWER.base, TOWER.top, (i + 0.3) / 54) - 0.33; if (y > -76.4) break; const r = TOWER.r + 0.7 + rng() * 0.75; strand(TOWER.x + Math.cos(a) * r, y, TOWER.z + Math.sin(a) * r, Math.cos(a), Math.sin(a), 0.3 + rng() * 0.9, 0.015 + rng() * 0.018, 0); }
  { const y = yawAt(WORKS.a); for (let i = 0; i < 34; i++) { const [x, z] = at(WORKS.a, WORKS.r, (rng() - 0.5) * 5.6, WORKS.hz + 0.3); strand(x, -83.7 - rng() * 0.05, z, Math.sin(y), Math.cos(y), 0.4 + rng() * 1.1, 0.018 + rng() * 0.02, 0); } for (const r of CAUSEWAY.piers) for (const sg of [-1, 1]) for (let i = 0; i < 9; i++) { const [x, z] = at(WORKS.a, r + (rng() - 0.5) * 1.3, sg * 1.2), q = y + sg * Math.PI / 2; strand(x, -76.3 - rng() * 1.6, z, Math.sin(q), Math.cos(q), 0.4 + rng() * 1.2, 0.022, 0); } }
  yield;
  // on the ground, in beds: it lies toward the works' mouth
  const [mx, mz] = at(WORKS.a, COURT_R), bed = (x, z, n, r) => { for (let i = 0; i < n; i++) { const a = rng() * 6.283, d = Math.sqrt(rng()) * r, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, dx = mx - X, dz = mz - Z, l = Math.hypot(dx, dz) || 1, t = (rng() - 0.5) * 0.7, ux = dx / l, uz = dz / l; strand(X, ground(X, Z) + 0.035, Z, ux * Math.cos(t) - uz * Math.sin(t), uz * Math.cos(t) + ux * Math.sin(t), 0.45 + rng() * 0.95, 0.014 + rng() * 0.02, 1); } };
  for (let k = 0; k < 4; k++) for (let i = 0; i < 17; i++) { const a = lerp(A0 + 3, A1 - 3, (i + rng() * 0.8) / 17), rr = (k < 3 ? edgeR(k + 1, a) : COURT_R) + 1.0 + rng() * 1.6; if (STAIRS.some((S) => S.k === k + 1 && Math.abs(S.a - a) * D * rr < 2.4)) continue; const [x, z] = at(a, rr); if (Math.hypot(x - TOWER.x, z - TOWER.z) < TOWER.r + 2.4) continue; bed(x, z, 13, 0.75); } yield;
  for (let i = 0; i < 26; i++) { const a = -12 + rng() * 172, r = 17.5 + rng() * 17; if (Math.abs(a - WORKS.a) < 11) continue; const [x, z] = at(a, r); bed(x, z, 14, 1.0); }
  for (let i = 0; i < 13; i++) { const [x, z] = at(rng() * 360, COURT_R - 1.4 - rng() * 1.2); bed(x, z, 10, 0.6); } yield;
  // the cords between the houses
  for (const [i, j] of LINES) { const P = PLOTS[i], Q = PLOTS[j]; if (!P || !Q || P.k !== Q.k) continue; cord(inPlot(P, P.w / 2 + 0.25, P.d + 0.2), inPlot(Q, -Q.w / 2 - 0.25, Q.d + 0.2), P.eave - 0.02, Q.eave - 0.02, 0.22); }
  yield;
  // the new growth: reeds in the silt of the low streets and round the court, none where he walks most
  for (let i = 0; i < 46; i++) { const low = i % 3, a = low === 2 ? WORKS.a + 14 + rng() * 330 : lerp(A0 + 4, A1 - 2, rng()), r = low === 2 ? COURT_R - 1.05 - rng() * 0.5 : low ? edgeR(3, a) - 0.95 - rng() * 0.5 : edgeR(2, a) - 0.95 - rng() * 0.4, q = a > 154 ? a - 360 : a; if (STAIRS.some((S) => Math.abs(S.a - q) * D * r < 2.2 && Math.abs(S.r - r) < 4) || (low === 1 && a < A0) || PLOTS.some((P) => P.k === 2 && low === 0 && Math.abs(P.a - a) * D * P.r < P.w / 2 + 0.3)) continue; const [x, z] = at(a, r); for (let s = 0, n = 3 + (rng() * 4 | 0); s < n; s++) { const X = x + (rng() - 0.5) * 0.7, Z = z + (rng() - 0.5) * 0.7, b = rng() * 6.283; strand(X, ground(X, Z) - 0.02, Z, Math.cos(b), Math.sin(b), 0.45 + rng() * 0.75, 0.014, 3, rng() < 0.5 ? [0.34, 0.45, 0.20] : [0.44, 0.47, 0.22]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(a1, 4)); g.setAttribute('aV', new THREE.Float32BufferAttribute(a2, 4)); g.setIndex(new THREE.BufferAttribute(pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(C.x, -80, C.z), 50); g.boundingBox = new THREE.Box3(new THREE.Vector3(C.x - 50, -88, C.z - 50), new THREE.Vector3(C.x + 50, -72, C.z + 50));
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTown = uni.uTown; sh.uniforms.uTownB = uni.uTownB; sh.uniforms.uTownP = uni.uTownP; sh.uniforms.uGust = shared.uGust || { value: 0 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aW; attribute vec4 aV; uniform vec4 uTown, uTownB, uTownP; uniform float uGust; varying float vWY; varying float vKind; varying float vRoot;`)
      .replace('#include <begin_vertex>', `vec3 transformed = position; float t = aW.x, len = aW.y, ph = aW.z, T = uTown.w; vRoot = position.y; vKind = aW.w;
        if (aW.w > 2.5) { float gk = clamp(uTownB.z * 1.6 - fract(ph * 1.7) * 0.6, 0.0, 1.0), L = len * gk; float b = 0.12 + 0.10 * uGust + 0.03 * sin(T * 1.3 + ph); transformed.xz += (aV.xy * b * t * t + vec2(uGust, 0.0) * 0.22 * t * t * (1.0 + 0.4 * sin(T * 5.0 + ph))) * L; transformed.y += L * t * (1.0 - 0.18 * t * step(0.99, t)); if (gk < 0.01) transformed = vec3(0.0, -200.0, 0.0); }
        else if (aW.w > 1.5) { float s = sin(T * 0.9 + ph) * 0.03 + uGust * 0.14 * sin(T * 3.1 + ph); transformed.xz += aV.xy * s * t; }
        else {
          float dep = uTown.x - position.y, k = smoothstep(-0.12, 0.30, dep), wet = 1.0 - smoothstep(uTown.y - 0.2, uTown.y + 0.5, position.y);
          float up = min(len * t, max(dep - 0.04, 0.0)), over = len * t - up; float sw = sin(T * 0.8 + ph + t * 2.4) * 0.5 + 0.5 * sin(T * 0.53 + ph * 1.7 + position.x * 0.4);
          vec3 flo = vec3(aV.x, 0.0, aV.y) * (0.07 * t + over * 0.9 + len * t * 0.16 * sw) + vec3(-aV.y, 0.0, aV.x) * len * t * 0.20 * sin(T * 0.62 + ph * 2.0 + t * 1.8); flo.y = up;
          float wind = uGust * (1.0 - wet); vec3 dn;
          if (aW.w < 0.5) { float curl = 0.05 + 0.10 * fract(ph * 3.3) * (1.0 - wet); dn = vec3(aV.x, 0.0, aV.y) * (0.045 + curl * t * t + wind * 0.30 * t * (0.6 + 0.4 * sin(T * 6.0 + ph * 3.0))) + vec3(-aV.y, 0.0, aV.x) * 0.05 * sin(t * 5.0 + ph) * t; dn.y = -len * t * (1.0 - 0.10 * (1.0 - wet)); }
          else { float bend = sin(ph + t * 3.0) * 0.12; dn = vec3(aV.x, 0.0, aV.y) * len * t + vec3(-aV.y, 0.0, aV.x) * bend * len * t; dn.y = 0.012 + (0.02 + 0.05 * fract(ph * 5.1) * (1.0 - wet)) * t + wind * 0.05 * t * sin(T * 7.0 + ph) + dep * 0.0;
            // (a street dries: his feet push it aside)
            vec2 aw = position.xz + dn.xz - uTownP.xz; float ad = length(aw) + 1e-3; dn.xz += aw / ad * (1.0 - smoothstep(0.1, 0.55, ad)) * 0.16 * step(abs(position.y - uTownP.y), 0.5); }
          transformed += mix(dn, flo, k);
        }
        // (none of it across the eye)
        if (aW.w < 1.5) transformed.y -= 60.0 * step(distance((modelMatrix * vec4(position, 1.0)).xyz, cameraPosition), 1.5);
        vWY = transformed.y;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uTown, uTownB; varying float vWY; varying float vKind; varying float vRoot;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vKind < 1.5) { float dry = uTownB.y * smoothstep(uTown.y, uTown.y + 1.2, vRoot); float l = dot(diffuseColor.rgb, vec3(0.333)); diffuseColor.rgb = mix(diffuseColor.rgb * (vRoot < uTown.x ? 1.25 : 0.75), vec3(0.58, 0.47, 0.29) * (0.45 + l * 2.2), dry); }
        { float dep = uTown.x - vWY; if (dep > 0.0) { diffuseColor.rgb *= exp(-dep * vec3(0.30, 0.115, 0.13)); diffuseColor.rgb += vec3(0.010, 0.040, 0.034) * (1.0 - exp(-dep * 0.4)) * (0.15 + 0.85 * uTownB.x); } }`);
  };
  mat.customProgramCacheKey = () => 'low-town-weed';
  const m = new THREE.Mesh(g, mat); m.name = 'low-town-weed'; m.castShadow = false; m.receiveShadow = true; void COURT; return m;
}
/** Which houses a cord goes between (plots, by number). */
const LINES = [[0, 1], [3, 5], [5, 6], [10, 11], [13, 14], [14, 16], [20, 21], [26, 27], [27, 29], [30, 32]];
