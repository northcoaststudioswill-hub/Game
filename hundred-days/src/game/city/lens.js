/**
 * What gets between the lens and her. Lamps, trees and stalls fade as wholes (World.updateFades). What is fixed to a house, or
 * stands in one piece with the street (awnings, ivy, lanterns, sills, garden walls, the bridge's piers) can't: it is one mesh
 * with the walls. So it is told apart here, once, when the city is built, and then goes point by point: whatever is close to
 * the lens, or close to the line from the lens to her. The walls themselves never go; the camera keeps out of those.
 */
import * as THREE from 'three';

/** The number such things carry where a prop carries its own (id 0: never fades). */
export const FIXED_ID = 1;
export const lens = { uEye: { value: new THREE.Vector4() }, uWho: { value: new THREE.Vector3() } }; // uEye.w: 1 while there is somebody to be seen
/** In the fragment shader: 1 stays, 0 goes. The way is wide at the lens and narrow by the time it gets to her, so what she is holding on to stays. */
export const LENS_FRAG = `
uniform vec4 uEye; uniform vec3 uWho;
float lensFade(vec3 p) {
  if (uEye.w < 0.5) return 1.0;
  vec3 d = uWho - uEye.xyz, q = p - uEye.xyz; float t = clamp(dot(q, d) / max(dot(d, d), 0.01), 0.0, 0.9), r = mix(0.95, 0.2, t / 0.9);
  return smoothstep(r * 0.5, r, length(q - d * t)) * smoothstep(0.6, 1.4, length(q));
}`;

const C = 0.8; // metres a cell, for asking whether anything is near at all
/** Go through a kit before it is flushed. solids: the houses' boxes; base(x, z): the ground. Returns near(eye, who). */
export function tellApart(k, solids, { cx = 0, cz = 0, half = 52, base = () => 0, not = () => false } = {}) {
  const N = Math.ceil((2 * half) / C), H = 24, x0 = cx - half, z0 = cz - half, grid = new Uint8Array(N * N * H), G = 4, M = Math.ceil((2 * half) / G), by = Array.from({ length: M * M }, () => []);
  for (const s of solids) { const r = Math.hypot(s.hw, s.depth / 2) + 0.5, x = s.x - s.s * s.depth / 2, z = s.z - s.c * s.depth / 2; for (let j = Math.max(0, Math.floor((z - r - z0) / G)); j <= Math.min(M - 1, (z + r - z0) / G); j++) for (let i = Math.max(0, Math.floor((x - r - x0) / G)); i <= Math.min(M - 1, (x + r - x0) / G); i++) by[j * M + i].push(s); }
  const out = (x, z) => { const i = Math.floor((x - x0) / G), j = Math.floor((z - z0) / G); if (i < 0 || j < 0 || i >= M || j >= M) return false; for (const s of by[j * M + i]) { const rx = x - s.x, rz = z - s.z, a = rx * s.c - rz * s.s, b = rx * s.s + rz * s.c; if (Math.abs(a) < s.hw + 0.03 && b < 0.03 && b > -s.depth - 0.03) return false; } return true; };
  const mark = (ax, ay, az, bx, by_, bz) => { const I = (v, o, n) => Math.max(0, Math.min(n - 1, Math.floor((v - o) / C))); for (let y = I(ay, -4, H); y <= I(by_, -4, H); y++) for (let z = I(az, z0, N); z <= I(bz, z0, N); z++) for (let x = I(ax, x0, N); x <= I(bx, x0, N); x++) grid[(y * N + z) * N + x] = 1; };
  for (const [key, b] of k.bins) {
    if (/far/.test(key)) continue; const P = b.pos, W = b.mat; let n = 0;
    for (let i = 0; i < b.ni; i += 3) {
      const l = b.idx[i], m = b.idx[i + 1], o = b.idx[i + 2], p = l * 3, q = m * 3, r = o * 3; let go = false;
      if (W[l * 4 + 3] <= 1 && W[m * 4 + 3] <= 1 && W[o * 4 + 3] <= 1) {
        const x = (P[p] + P[q] + P[r]) / 3, z = (P[p + 2] + P[q + 2] + P[r + 2]) / 3, top = Math.max(P[p + 1], P[q + 1], P[r + 1]), y = base(x, z);
        if (top > y + 0.6 && (P[p + 1] + P[q + 1] + P[r + 1]) / 3 > y + 0.35 && top < 15 && !not(x, z)) go = out(P[p], P[p + 2]) || out(P[q], P[q + 2]) || out(P[r], P[r + 2]);
        if (go) mark(Math.min(P[p], P[q], P[r]), Math.min(P[p + 1], P[q + 1], P[r + 1]), Math.min(P[p + 2], P[q + 2], P[r + 2]), Math.max(P[p], P[q], P[r]), top, Math.max(P[p + 2], P[q + 2], P[r + 2]));
      }
      if (go) { W[l * 4 + 3] = W[m * 4 + 3] = W[o * 4 + 3] = FIXED_ID; b.see(l, m, o); } else { b.idx[n++] = l; b.idx[n++] = m; b.idx[n++] = o; }
    }
    b.ni = n;
  }
  const full = (x, y, z) => { const i = Math.floor((x - x0) / C), j = Math.floor((z - z0) / C), h = Math.floor((y + 4) / C); for (let b = Math.max(0, h - 1); b <= Math.min(H - 1, h + 1); b++) for (let q = Math.max(0, j - 1); q <= Math.min(N - 1, j + 1); q++) for (let p = Math.max(0, i - 1); p <= Math.min(N - 1, i + 1); p++) if (grid[(b * N + q) * N + p]) return true; return false; };
  return (eye, who) => { const dx = who.x - eye.x, dy = who.y - eye.y, dz = who.z - eye.z, n = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) / 1.2)); for (let i = 0; i < n; i++) if (full(eye.x + (dx * i) / n, eye.y + (dy * i) / n, eye.z + (dz * i) / n)) return true; return false; };
}
