// THE LAND (Moss). One grid of heights for the whole country, 14 m a cell, x to the east, z to the south, the snow in the north, the sea in the south at height 0. Your nights are written INTO the grid, so any number of them costs nothing.
// Read through a smooth spline: no edges, the same in the picture and under the wheels. No three.js, it runs in node.
import { SIZE, N as M, LO, HI, DATA, BEDS } from './country.js';
import { flood } from './flood.js';
export { SIZE, BEDS }; export const N = 512, CELL = SIZE / N, NN = N * N, HALF = SIZE / 2;
export const first = new Float32Array(NN), H = new Float32Array(NN), D = new Float32Array(NN).fill(-6), FX = new Float32Array(NN), FZ = new Float32Array(NN);   // the land before you; as it is now; depth of water (below 0: dry); which way the water runs, m/s
export const X = i => (i + .5) * CELL - HALF, cellOf = (x, z) => { const i = Math.min(N - 1, Math.max(0, Math.floor((x + HALF) / CELL))), j = Math.min(N - 1, Math.max(0, Math.floor((z + HALF) / CELL))); return j * N + i; };
function spline(A, n, c, x, z) { let u = (x + HALF) / c - .5, v = (z + HALF) / c - .5; if (u < 1) u = 1; else if (u > n - 2.01) u = n - 2.01; if (v < 1) v = 1; else if (v > n - 2.01) v = n - 2.01; const i = u + .5 | 0, j = v + .5 | 0, s = u - i, t = v - j, a0 = .5 * (.5 - s) * (.5 - s), a1 = .75 - s * s, a2 = 1 - a0 - a1, b0 = .5 * (.5 - t) * (.5 - t), b1 = .75 - t * t, b2 = 1 - b0 - b1, k = j * n + i;
  return b0 * (a0 * A[k - n - 1] + a1 * A[k - n] + a2 * A[k - n + 1]) + b1 * (a0 * A[k - 1] + a1 * A[k] + a2 * A[k + 1]) + b2 * (a0 * A[k + n - 1] + a1 * A[k + n] + a2 * A[k + n + 1]); }
export const land = (x, z) => spline(H, N, CELL, x, z), depth = (x, z) => spline(D, N, CELL, x, z), was = (x, z) => spline(first, N, CELL, x, z);
// the same read for shaders: r height, g depth of water, ba which way it runs. `gridAt` is nine fetches: once in the vertex shader, once in the fragment shader is enough
export const GLSL = `uniform highp sampler2D uGrid;
vec4 gridAt(vec2 p){ vec2 u=clamp((p+${HALF.toFixed(1)})/${CELL.toFixed(1)}-.5,vec2(1.),vec2(${(N - 2.01).toFixed(2)})); ivec2 i=ivec2(u+.5); vec2 s=u-vec2(i); vec3 a=vec3(.5*(.5-s.x)*(.5-s.x),.75-s.x*s.x,.5*(.5+s.x)*(.5+s.x)), b=vec3(.5*(.5-s.y)*(.5-s.y),.75-s.y*s.y,.5*(.5+s.y)*(.5+s.y)); vec4 r=vec4(0.); for(int y=0;y<3;y++) r+=b[y]*(a.x*texelFetch(uGrid,i+ivec2(-1,y-1),0)+a.y*texelFetch(uGrid,i+ivec2(0,y-1),0)+a.z*texelFetch(uGrid,i+ivec2(1,y-1),0)); return r; }
`;
// ---- a bed: a soft trench along a line, never uphill. P: [x, z, height of the plain, half width, depth]
export function carve(A, P, touched, pow = 1) { let low = 1e9; for (let n = 0; n < P.length - 1; n++) { const a = P[n], b = P[n + 1], R = Math.max(a[3], b[3]) * 1.5, i0 = Math.max(1, ((Math.min(a[0], b[0]) - R + HALF) / CELL) | 0), i1 = Math.min(N - 2, ((Math.max(a[0], b[0]) + R + HALF) / CELL) | 0), j0 = Math.max(1, ((Math.min(a[1], b[1]) - R + HALF) / CELL) | 0), j1 = Math.min(N - 2, ((Math.max(a[1], b[1]) + R + HALF) / CELL) | 0), dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; const ya = Math.min(low, a[2] - a[4]), yb = Math.min(ya, b[2] - b[4]); low = ya;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X(i), z = X(j), t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l)), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), w = a[3] + (b[3] - a[3]) * t; if (d > w * 1.5) continue; const dep = a[4] + (b[4] - a[4]) * t, y = ya + (yb - ya) * t + dep * Math.pow(d * d / (w * w), pow), k = j * N + i; if (y < A[k]) { A[k] = y; touched?.add(k); } } } }
export const wide = a => 11 + Math.min(24, 2.1 * Math.sqrt(a / 100)), deep = a => 2 + Math.min(2.2, .2 * Math.sqrt(a / 100));
export const stamps = [], bed = new Uint8Array(NN);   // bed: here a river has already worn its way
export function bedNear(x, z, r = 45) { let b = null, m = r; for (const P of BEDS) for (let i = 0; i < P.length - 1; i++) { const a = P[i], c = P[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], l = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l)), X0 = a[0] + dx * t, Z0 = a[1] + dz * t, d = Math.hypot(x - X0, z - Z0); if (d < m) { const k = cellOf(X0, Z0); if (!FX[k] && !FZ[k]) continue; m = d;   // only a bed where the flood really comes
      const q = Math.sqrt(l); b = { x: X0, z: Z0, dx: dx / q, dz: dz / q, d, area: a[3], w: wide(a[3]) }; } } return b; }   // the middle of the nearest old bed and which way it falls
export function build() {   // the country as it was before the first night
  const raw = atob(DATA), q = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) q[i] = raw.charCodeAt(i); const u = new Uint16Array(q.buffer), A = new Float32Array(M * M); for (let i = 0; i < A.length; i++) A[i] = LO + u[i] / 65535 * (HI - LO);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) first[j * N + i] = spline(A, M, SIZE / M, X(i), X(j));
  const dug = { add(k) { bed[k] = 1; } };
  // broad soft floors first, then the bed itself in the middle of them, a few metres deep
  for (const P of BEDS) { const e = a => Math.min(1, a / 2500); carve(first, P.map(p => [p[0], p[1], p[2] + 9, 75 + 65 * e(p[3]), 9]), null, 2.4); } for (const P of BEDS) carve(first, P.map(p => [p[0], p[1], p[2], wide(p[3]), deep(p[3])]), dug);
  const { F } = flood(first, N, k => first[k] < 0 && (k / N | 0) > N * .75); for (let k = 0; k < NN; k++) if (F[k] - first[k] < 3.5) first[k] = Math.max(first[k], F[k]);   // puddles of the grid are not lakes
  H.set(first);
}
// a night: you lie down and stay. {x, z, h, w, dish, long, yaw}: gauss with a hollow on top, w in metres; long > 1 is a body lying on its side
export function stamp(s) { if (s.h < 0 && s.kind !== 'hollow') { const i = stamps.findIndex(o => Math.hypot(o.x - s.x, o.z - s.z) < 2); if (i >= 0) stamps.splice(i, 1); } else stamps.push(s); const { x, z, h, w, dish = 0, long = 1, yaw = 0 } = s, R = w * long * 3.6, c = Math.cos(yaw), e = Math.sin(yaw), i0 = Math.max(0, ((x - R + HALF) / CELL) | 0), i1 = Math.min(N - 1, ((x + R + HALF) / CELL) | 0), j0 = Math.max(0, ((z - R + HALF) / CELL) | 0), j1 = Math.min(N - 1, ((z + R + HALF) / CELL) | 0); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = X(i) - x, dz = X(j) - z, a = (dx * c + dz * e) / long, b = -dx * e + dz * c, q = (a * a + b * b) / (2 * w * w); if (q < 7) { const u = h * Math.exp(-q) - dish * Math.exp(-4 * q), k = j * N + i; H[k] += u; if (Math.abs(u) > 1) bed[k] = 0; } } return s; }
build();
