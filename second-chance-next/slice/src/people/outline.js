/* PEOPLE: two people as black shapes, brought to the same height and laid on each other. Pure arithmetic on the triangles
   (skinned meshes too), so it runs in Node with no picture. Answers shared area over whole area, 0 to 1. */
import * as THREE from 'three';
const W = 96, H = 160, v = new THREE.Vector3();
export function outline(figure, turn = -0.6) {
  const P = [], tris = [], c = Math.cos(turn), s = Math.sin(turn); figure.root.updateMatrixWorld(true); const inv = figure.root.matrixWorld.clone().invert();
  figure.root.traverse(o => { if (!o.isMesh || o.userData.fx) return; const g = o.geometry, n = g.attributes.position.count, base = P.length / 2; for (let i = 0; i < n; i++) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld).applyMatrix4(inv); P.push(v.x * c + v.z * s, v.y); } const I = g.index; const m = I ? I.count : n; for (let i = 0; i < m; i++) tris.push(base + (I ? I.getX(i) : i)); });
  let lo = 1e9, hi = -1e9, l = 1e9, r = -1e9; for (let i = 0; i < P.length; i += 2) { lo = Math.min(lo, P[i + 1]); hi = Math.max(hi, P[i + 1]); l = Math.min(l, P[i]); r = Math.max(r, P[i]); }
  const k = (H - 1) / (hi - lo), out = new Uint8Array(W * H); let sx = 0, n = 0; const mid = (l + r) / 2;
  for (let t = 0; t < tris.length; t += 3) { const q = i => [(P[tris[t + i] * 2] - mid) * k + W / 2, (P[tris[t + i] * 2 + 1] - lo) * k], [a, b, d] = [q(0), q(1), q(2)], A = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); if (Math.abs(A) < 1e-9) continue; const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], d[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], d[1]))), x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], d[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], d[0]))); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = ((b[0] - x) * (d[1] - y) - (b[1] - y) * (d[0] - x)) / A, w = ((d[0] - x) * (a[1] - y) - (d[1] - y) * (a[0] - x)) / A; if (u >= -0.02 && w >= -0.02 && u + w <= 1.02) out[y * W + x] = 1; } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (out[y * W + x]) { sx += x; n++; } const sh = Math.round(sx / n - W / 2), o2 = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x + sh >= 0 && x + sh < W) o2[y * W + x] = out[y * W + x + sh]; return o2;
}
export function overlap(a, b) { const A = outline(a), B = outline(b); let i = 0, u = 0; for (let k = 0; k < A.length; k++) { i += A[k] & B[k]; u += A[k] | B[k]; } return i / u; }
