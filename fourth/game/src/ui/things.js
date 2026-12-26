// Small pictures of Pip's things for the album: in colour if they were ever photographed, an empty paper outline if not. Drawn from the real bodies, no second set of art. (Echo)
import { geometries } from '../chars/things.js';
export const NINE = ['piano', 'venus', 'bicycle', 'arch', 'boat', 'bear', 'drum', 'bath', 'sofa'], RARE = ['tiara', 'veil', 'birdcage', 'cake', 'lampshade', 'colander', 'helmet', 'divingmask', 'trophy'];
const cache = {}, css = (r, g, b, k) => { const f = v => Math.round(255 * Math.min(1, (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055))); return `rgb(${Math.round(f(r) * k + 39 * (1 - k))},${Math.round(f(g) * k + 65 * (1 - k))},${Math.round(f(b) * k + 143 * (1 - k))})`; };
export function picture(id, had, S = 132) {
  const key = id + (had ? 1 : 0); if (cache[key]) return cache[key]; const g = geometries()[id]; if (!g) return ''; const P = g.attributes.position, C = g.attributes.color, I = g.index, n = I ? I.count : P.count, cy = Math.cos(.55), sy = Math.sin(.55), cp = Math.cos(.3), sp = Math.sin(.3), V = [];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), X = x * cy + z * sy, Z = -x * sy + z * cy, Y = y * cp - Z * sp; V.push([X, Y, y * sp + Z * cp]); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  const k = (S - 16) / Math.max(x1 - x0, y1 - y0), ox = S / 2 - (x0 + x1) / 2 * k, oy = S / 2 + (y0 + y1) / 2 * k, T = [], c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'); q.lineJoin = 'round';
  for (let i = 0; i < n; i += 3) { const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, d = I ? I.getX(i + 2) : i + 2; T.push([a, b, d, V[a][2] + V[b][2] + V[d][2]]); } T.sort((a, b) => a[3] - b[3]);
  const path = t => { q.beginPath(); for (let j = 0; j < 3; j++) { const v = V[t[j]]; q[j ? 'lineTo' : 'moveTo'](ox + v[0] * k, oy - v[1] * k); } q.closePath(); };
  if (had) for (const t of T) { const [a, b, d] = t, u = V[a], v = V[b], w = V[d], nx = (v[1] - u[1]) * (w[2] - u[2]) - (v[2] - u[2]) * (w[1] - u[1]), ny = (v[2] - u[2]) * (w[0] - u[0]) - (v[0] - u[0]) * (w[2] - u[2]), nz = (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]), l = Math.hypot(nx, ny, nz) || 1, lit = (nx * -.5 + ny * .75 + Math.abs(nz) * .35) / l > .12; q.fillStyle = q.strokeStyle = C ? css(C.getX(a), C.getY(a), C.getZ(a), lit ? 1 : .72) : '#17336b'; q.lineWidth = .7; path(t); q.fill(); q.stroke(); }
  else { q.strokeStyle = q.fillStyle = '#17336b'; q.lineWidth = 6; for (const t of T) { path(t); q.stroke(); } q.strokeStyle = q.fillStyle = '#fff6df'; q.lineWidth = 1; for (const t of T) { path(t); q.fill(); q.stroke(); } }
  return cache[key] = c.toDataURL();
}
