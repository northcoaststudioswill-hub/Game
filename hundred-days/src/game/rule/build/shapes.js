/** Shapes all the cities share: flags, paint on the stones, figures, cloths, trestles, baskets, lanterns. Few triangles each: a whole city has about eight thousand. */
import * as THREE from 'three';
import { F, tint } from '../../city/kit.js';

export const PI = Math.PI, E = PI / 2;
export const C = {
  blue: '#2f568c', deep: '#21406f', white: '#ece8dc', sky: '#7fa9d6', // the Watch
  sun: '#edb62f', cream: '#f4e9c8', leaf: '#7f9a45', plum: '#7d4a63', // the Same Share
  raw: '#d3a56a', pine: '#e6c48e', canvas: '#ece2cb', rust: '#a5603a', teal: '#3f7f78', dust: '#c9ab7a', // the Menders
};
/** Kept swept when it snows: a roughness nothing else has, which the city's material knows (surfaces.js, LHD_TROD). */
export const SWEPT = 246 / 255;
export const wood = (c, r = 0.75) => tint(F.wood, c, { r }), paint = (c, r = 0.6) => tint(F.paint, c, { r }), cloth = (c) => tint(F.cloth, c);

/** A hanging cloth seen from both sides, top edge at y, w wide, h long; tail: 'swallow' | 'point' | null. It stirs more the lower down. */
export function hang(k, x, y, z, yaw, w, h, col, { band = null, tail = null, n = 4, sway = 1, bottom = null } = {}) {
  k.with({ cast: false }, () => k.at(x, y, z, yaw, () => {
    const face = (x0, x1, y0, y1, s0, s1, z0 = 0) => { for (const s of [1, -1]) { const q = [[x0, y1], [x1, y1], [x1, y0], [x0, y0]], a = s > 0 ? q : [q[1], q[0], q[3], q[2]], sw = s > 0 ? [s1, s1, s0, s0] : [s1, s1, s0, s0]; k.begin(); let i0; a.forEach((p, i) => { k.sway = sw[i] * sway; const j = k.v(p[0], p[1], z0 * s, 0, 0, s, p[0] * 0.8, p[1] * 0.8); if (!i) i0 = j; }); k.t(i0, i0 + 1, i0 + 2); k.t(i0, i0 + 2, i0 + 3); } };
    const hh = tail ? h - w * 0.55 : h; for (let i = 0; i < n; i++) { const a = -hh * i / n, b = -hh * (i + 1) / n, s0 = 4 + 26 * i / n, s1 = 4 + 26 * (i + 1) / n; // (sway belongs to an edge, so strips stay joined)
      k.use(cloth(col)); face(-w / 2, w / 2, a, b, s0, s1); if (band) { k.use(cloth(band)); face(-w * 0.09, w * 0.09, a, b, s0, s1, 0.006); } }
    if (tail) for (const s of [1, -1]) { k.sway = 32 * sway; k.use(cloth(bottom || col)); const y1 = -hh, y2 = -h; const T = (a, b, c) => { const g = s > 0 ? [a, b, c] : [a, c, b]; k.begin(); let i0; g.forEach((p, i) => { k.sway = (p[1] === y1 ? 30 : 36) * sway; const j = k.v(p[0], p[1], 0, 0, 0, s, p[0] * 0.8, p[1] * 0.8); if (!i) i0 = j; }); k.t(i0, i0 + 1, i0 + 2); };
      if (tail === 'point') T([-w / 2, y1], [0, y2], [w / 2, y1]); else { T([-w / 2, y1], [-w / 2, y2], [0, y1]); T([0, y1], [w / 2, y2], [w / 2, y1]); } }
    k.sway = 0; if (bottom && !tail) { k.use(cloth(bottom)); face(-w / 2, w / 2, -h, -h - 0.12, 30 * sway, 31 * sway); } k.sway = 0;
  }));
}
/** Each bench round the Heartwell: fn(i) in the bench's own frame, fading with it. */
export function benches(k, W, fn) { for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * PI * 2, x = Math.cos(a) * 8, z = Math.sin(a) * 8, p = W.props.findIndex((q) => Math.abs(q.x - x) < 0.8 && Math.abs(q.z - z) < 0.8 && q.caps.length === 1 && Math.abs(q.caps[0].ay - 0.5) < 0.01); k.with({ prop: Math.max(0, p) }, () => k.at(x, 0, z, Math.atan2(-Math.cos(a), -Math.sin(a)), () => fn(i))); } }
/** Paint on the stones: a straight stroke w wide. */
/** (put down in lengths, no two quite alike, with a crack of stone between them) */
export function stripe(k, x0, z0, x1, z1, w, col, y = 0.014) { const D = Math.hypot(x1 - x0, z1 - z0); if (D > 3) { const n = Math.min(24, Math.round(D / 1.35)), c = new THREE.Color(); for (let i = 0; i < n; i++) { const a = i / n + (i ? 0.012 / D : 0), b = (i + 1) / n - (i < n - 1 ? 0.012 / D : 0), v = 0.9 + 0.2 * Math.abs(Math.sin(i * 7.3 + x0 + z0)); c.set(col).multiplyScalar(v); stripe(k, x0 + (x1 - x0) * a, z0 + (z1 - z0) * a, x0 + (x1 - x0) * b, z0 + (z1 - z0) * b, w * (0.97 + 0.03 * Math.sin(i * 3.1)), `#${c.getHexString()}`, y); } return; }
  const L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L * w / 2, nz = (x1 - x0) / L * w / 2; k.use(paint(col, SWEPT)); k.with({ cast: false }, () => k.quad([x0 + nx, y, z0 + nz], [x1 + nx, y, z1 + nz], [x1 - nx, y, z1 - nz], [x0 - nx, y, z0 - nz], null, [0, 1, 0])); }
export function arc(k, r, a0, a1, w, col, { y = 0.014, seg = 0, x = 0, z = 0, dash = 0 } = {}) {
  k.use(paint(col, SWEPT)); const n = seg || Math.max(3, Math.ceil(Math.abs(a1 - a0) * r / 0.7)), p = (a, q) => [x + Math.cos(a) * q, y, z + Math.sin(a) * q];
  k.with({ cast: false }, () => { for (let i = 0; i < n; i++) { if (dash && i % 2) continue; const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; k.quad(p(b, r - w / 2), p(b, r + w / 2), p(a, r + w / 2), p(a, r - w / 2), null, [0, 1, 0]); } });
}
/** A patch of something on the ground with a ragged edge: sawdust, a spill. */
export function patch(k, x, z, r, col, { y = 0.012, seg = 22, rough = 0.2, seed = 1 } = {}) { k.use(tint(F.soil, col, { r: 1 })); k.with({ cast: false }, () => { const p = []; for (let i = 0; i < seg; i++) { const a = i / seg * PI * 2, q = r * (1 - rough + rough * 2 * Math.abs(Math.sin(i * 12.9898 * seed + seed) * 0.5 + 0.25)); p.push([x + Math.cos(a) * q, y, z + Math.sin(a) * q]); } k.begin(); for (let i = 0; i < seg; i++) { const a = p[i], b = p[(i + 1) % seg]; k.quad([x, y, z], [x, y, z], b, a, [[x, z], [x, z], [b[0], b[2]], [a[0], a[2]]], [0, 1, 0]); } for (let i = 0; i < 26; i++) { const a = i * 2.4 + seed, q = r * (1.02 + 0.55 * Math.abs(Math.sin(i * 5.7 + seed))), s = 0.03 + 0.05 * Math.abs(Math.sin(i * 3.3)), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; k.quad([X - s, y, Z], [X, y, Z + s * 0.7], [X + s, y, Z], [X, y, Z - s * 0.8], null, [0, 1, 0]); } }); }

const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
const LN = { a: [0, 1, 1, 1], b: [1, 1, 1, 0.5], c: [1, 0.5, 1, 0], d: [1, 0, 0, 0], e: [0, 0, 0, 0.5], f: [0, 0.5, 0, 1], g: [0, 0.5, 1, 0.5] };
/** A number in brush strokes, upright, facing +z, h high, centred on (x, y). */
export function number(k, n, x, y, z, h, col, t = 0.16) {
  const s = String(n), w = h * 0.52, gap = h * 0.26, W = s.length * w + (s.length - 1) * gap; k.use(paint(col, 0.8)); k.with({ cast: false }, () => { [...s].forEach((c, i) => { const ox = x - W / 2 + i * (w + gap) - (c === '1' ? w * 0.4 : 0), oy = y - h / 2; for (const q of SEG[c]) { const [a, b, d, e] = LN[q]; const X0 = ox + a * w, Y0 = oy + b * h, X1 = ox + d * w, Y1 = oy + e * h, l = Math.hypot(X1 - X0, Y1 - Y0), u = (X1 - X0) / l * t * h / 2, v = (Y1 - Y0) / l * t * h / 2; k.quad([X0 - u + v, Y0 - v - u, z], [X1 + u + v, Y1 + v - u, z], [X1 + u - v, Y1 + v + u, z], [X0 - u - v, Y0 - v + u, z], null, [0, 0, 1]); } }); });
}
/** Chalk tallies on a wall: fives, struck through. */
export function tally(k, x, y, z, n, s = 0.16, col = '#f7f4ea') {
  k.use(paint(col, 1)); const bar = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0), u = -(y1 - y0) / l * w / 2, v = (x1 - x0) / l * w / 2; k.quad([x0 - u, y0 - v, z], [x1 - u, y1 - v, z], [x1 + u, y1 + v, z], [x0 + u, y0 + v, z], null, [0, 0, 1]); };
  k.with({ cast: false }, () => { for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), c = i % 5, gx = x + (g % 3) * s * 2.6, gy = y - Math.floor(g / 3) * s * 1.7; if (c < 4) bar(gx + c * s * 0.42 + (i % 3) * 0.006, gy, gx + c * s * 0.42 - (i % 2) * 0.008, gy + s * 1.2, s * 0.13); else bar(gx + s * 1.5, gy + s * 0.12, gx - s * 0.2, gy + s * 1.02, s * 0.13); } });
}
/** A turned post with rings of paint and a brass ball: h high. */
export function mast(k, x, z, h, a, b, { r = 0.05, n = 7, bands = 4, ball = true } = {}) {
  k.at(x, 0, z, 0, () => { k.use(paint(b)); k.lathe([[r * 2.4, 0], [r * 2.4, 0.04], [r * 1.5, 0.1], [r, 0.14]], n + 2); for (let i = 0; i < bands; i++) { k.use(paint(i % 2 ? b : a, 0.45)); const y0 = 0.14 + (h - 0.14) * i / bands, y1 = 0.14 + (h - 0.14) * (i + 1) / bands; k.lathe([[r, y0], [r, y1]], n); } if (ball) { k.use(F.brass); k.with({ cast: false }, () => k.at(0, h, 0, 0, () => k.lathe([[r * 1.2, 0], [r * 0.6, r * 0.7], [r * 1.5, r * 2], [r * 1.1, r * 3.2], [0, r * 3.7]], n))); } });
}
/** A rope between two points, sagging. */
export function rope(k, a, b, sag, col, r = 0.022, n = 6) { const p = []; for (let i = 0; i <= n; i++) { const t = i / n; p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); } k.use(cloth(col)); k.with({ cast: false }, () => k.tube(p, r, r < 0.02 ? 3 : 4)); return p; }
/** A beam from a to b. */
export function spar(k, a, b, r0, r1, fin, n = 6) { k.use(fin); k.tube([a, b], [r0, r1], n, { caps: true }); }
/** Squared timber from a to b, w thick. */
export function timber(k, a, b, w, fin, d = w) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A), L = D.length(), yaw = Math.atan2(D.x, D.z), pitch = Math.acos(D.y / L); k.use(fin); k.at(...a, yaw, () => k.box(0, L / 2, 0, w, L, d, 'lrtbfk'), pitch);
}
/** A paper lantern to hang: glass in the light of slot 30 (always a little, more at night). */
export function lamp(k, x, y, z, s, col) { k.at(x, y, z, 0, () => { k.with({ cast: false, glow: 30, lit: 235 }, () => { k.use(paint(col, 0.5)); k.lathe([[0.05 * s, -0.16 * s], [0.13 * s, -0.05 * s], [0.12 * s, 0.07 * s], [0.04 * s, 0.14 * s]], 6); }); k.use(F.darkwood); k.with({ cast: false }, () => k.lathe([[0.055 * s, 0.13 * s], [0, 0.18 * s]], 4)); }); }
/** A basket on its handle, with something in it. */
export function basket(k, x, y, z, s = 1, fill = C.sun) { k.at(x, y, z, x, () => { k.with({ cast: false }, () => { k.use(tint(F.plank, '#b98a4c', { r: 0.9 })); k.lathe([[0, 0.01], [0.13 * s, 0], [0.2 * s, 0.19 * s]], 7); k.use(cloth(fill)); k.lathe([[0.19 * s, 0.17 * s], [0, 0.26 * s]], 6); k.use(wood('#8a6236')); for (const e of [-1, 1]) k.tube([[e * 0.18 * s, 0.17 * s, 0], [0, 0.46 * s, 0]], 0.012 * s, 3); }); }); }
/** A sheet of sailcloth between four corners, sagging: a b along the front, d c along the back. */
export function sail(k, a, b, c, d, sag, col, n = 5, m = 3) {
  const P = (u, w) => { const q = [0, 1, 2].map((i) => (a[i] * (1 - u) + b[i] * u) * (1 - w) + (d[i] * (1 - u) + c[i] * u) * w); q[1] -= sag * 4 * u * (1 - u) * (0.55 + 0.45 * 4 * w * (1 - w)); return q; };
  k.use(cloth(col)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = [P(i / n, j / m), P((i + 1) / n, j / m), P((i + 1) / n, (j + 1) / m), P(i / n, (j + 1) / m)]; k.with({ sway: 5 }, () => { k.quad(p[0], p[1], p[2], p[3]); }); k.with({ cast: false, sway: 5 }, () => { const l = p.map((q) => [q[0], q[1] - 0.012, q[2]]); k.quad(l[1], l[0], l[3], l[2]); }); }
}
