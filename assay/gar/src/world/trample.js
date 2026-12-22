// The ground remembers who has been over it. One small map laid over the place where the fighting is: which way the grass is
// pushed, how flat it lies now, and how far the ground under it is worn. Feet and falling bodies write it; the grass (forest.js)
// and the ground (terrain.js) read it. 128 texels a side over 26 metres, a lookup each: nothing else is drawn for it. OURS.
import * as THREE from 'three';
const N = 128, SIZE = 26, D = new Uint8Array(N * N * 4), W = new Float32Array(N * N), F = new Float32Array(N * N);   // F: flat now; W: worn
const tex = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.needsUpdate = true;
export const TREAD = { uTread: { value: tex }, uTreadAt: { value: new THREE.Vector3(0, 0, 1 / SIZE) } };
let live = false, owed = 0;
export function treadClear(x, z) { TREAD.uTreadAt.value.set(x, z, 1 / SIZE); W.fill(0); F.fill(0); D.fill(0); live = false; owed = 0; tex.needsUpdate = true; }
// x, z in the world; r: how wide; flat: how flat it lies under it, 0 to 1; wear: how much of that stays in the ground
export function tread(x, z, r, flat, wear) {
  const c = TREAD.uTreadAt.value, k = N / SIZE, px = (x - c.x) * k + N / 2, pz = (z - c.y) * k + N / 2, pr = r * k; if (px < 2 || pz < 2 || px > N - 3 || pz > N - 3) return;
  for (let j = Math.max(1, Math.floor(pz - pr)), je = Math.min(N - 2, Math.ceil(pz + pr)); j <= je; j++) for (let i = Math.max(1, Math.floor(px - pr)), ie = Math.min(N - 2, Math.ceil(px + pr)); i <= ie; i++) {
    const dx = i + 0.5 - px, dz = j + 0.5 - pz, d = Math.hypot(dx, dz) / pr; if (d >= 1) continue; const f = 1 - d * d, q = j * N + i;
    if (flat * f > F[q]) { F[q] = flat * f; const l = Math.hypot(dx, dz) || 1; D[q * 4] = 127.5 + dx / l * 127; D[q * 4 + 1] = 127.5 + dz / l * 127; }
    W[q] = Math.min(1, W[q] + wear * f);
  }
  live = true;
}
// and gets up again: the blades in a couple of seconds, as far as the wear lets them; the wear over a few minutes
export function treadTick(dt) {
  if (!live) return; owed += dt; if (owed < 0.03) return; const up = owed * 0.42, mend = owed / 300; owed = 0; let any = false;
  for (let q = 0; q < N * N; q++) { if (F[q] <= 0 && W[q] <= 0) continue; any = true; W[q] = Math.max(0, W[q] - mend); const lo = Math.min(0.92, W[q] * 1.25); F[q] = F[q] > lo ? Math.max(lo, F[q] - up) : lo; D[q * 4 + 2] = F[q] * 255; D[q * 4 + 3] = W[q] * 255; }
  live = any; tex.needsUpdate = true;
}
