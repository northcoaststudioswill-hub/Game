// Where somebody is lying, for the feet of everybody else (OURS). The fallen stay where they fell (char/fallen.js), so there is a
// field of them to walk through. Nobody is stopped by one: a foot is set down beside him and not in him, it is lifted over him on the
// way, and whoever comes to a stand on the spot shifts off it. Each is two lengths, head to hip and hip to heel, as wide as he is there.
import * as THREE from 'three';

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
export function lieOf(f) {
  const B = f.c.bones, h = f.headPos(), p = B.pelvis.getWorldPosition(new THREE.Vector3()); B.footR.getWorldPosition(_a); B.footL.getWorldPosition(_b);
  return { x: p.x, z: p.z, w: 0, segs: [[h.x, h.z, p.x, p.z, 0.25, 0.22], [p.x, p.z, _a.x, _a.z, 0.13, 0.15], [p.x, p.z, _b.x, _b.z, 0.13, 0.15]] };
}
// how far (x, z) is from a length of somebody, and which way is out
const off = (s, x, z, o) => { const dx = s[2] - s[0], dz = s[3] - s[1], L = dx * dx + dz * dz || 1e-6, u = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / L)); o.x = x - s[0] - dx * u; o.z = z - s[1] - dz * u; o.d = Math.hypot(o.x, o.z); if (o.d < 0.01) { const l = Math.sqrt(L); o.x = -dz / l; o.z = dx / l; o.k = 1; } else o.k = 1 / o.d; return o; };
const _o = { x: 0, z: 0, d: 0, k: 1 }, FAR = 1.7 * 1.7, near = (q, x, z) => (q.x - x) ** 2 + (q.z - z) ** 2 < FAR;
// how high a foot has to go here to go over him
export function heightOver(L, x, z) { let y = 0; for (const q of L) if (near(q, x, z)) for (const s of q.segs) y = Math.max(y, s[5] * q.w * (1 - ss(s[4] * 0.6, s[4] + 0.1, off(s, x, z, _o).d))); return y; }
// the nearest place to (x, z) where a foot can be put down; `out` is given it
export function beside(L, x, z, out) { out.x = x; out.z = z; for (const q of L) if (q.w > 0.5 && near(q, x, z)) for (const s of q.segs) { const o = off(s, out.x, out.z, _o), r = s[4] + 0.09; if (o.d < r) { const m = (r - (o.d < 0.01 ? 0 : o.d)) * o.k; out.x += o.x * m; out.z += o.z * m; } } return out; }
// which way somebody standing here shifts, and how much he wants to (0 to 1)
export function aside(L, x, z, out) { out.x = out.z = 0; for (const q of L) if (q.w > 0.5 && near(q, x, z)) for (const s of q.segs) { const o = off(s, x, z, _o), r = s[4] + 0.24, k = 1 - o.d / r; if (k > 0) { out.x += o.x * o.k * k; out.z += o.z * o.k * k; } } const l = Math.hypot(out.x, out.z); if (l > 1) { out.x /= l; out.z /= l; } return out; }
