/* FIGURES: the skeleton everybody shares. 38 joints of the old game's rig, plus four fingers and a thumb a hand and two eyes.
   Bodies differ in where the joints rest (body.rest), never in which joints there are, so every pose fits everybody.
   Rest: standing straight, arms hanging, palms to the thighs, facing +z, origin on the ground between the feet. Metres at sculpt height.
   Everything is worked out here in flat arrays, in the figure's own space (x left hand side, y up, z forward): no scene objects, no garbage. */
const T = [                                     /* name, parent, x, y, z from the parent */
  ['hips', '', 0, 0.96, 0], ['spine', 'hips', 0, 0.1, 0], ['spine2', 'spine', 0, 0.11, 0], ['chest', 'spine2', 0, 0.09, 0], ['neck', 'chest', 0, 0.27, 0], ['head', 'neck', 0, 0.07, 0],
  ['eyeL', 'head', 0.0358, 0.1595, 0.094], ['eyeR', 'head', -0.0358, 0.1595, 0.094], ['hair', 'head', 0, 0.12, -0.1], ['lock', 'head', 0, 0.26, 0.02]
];
for (const [S, s] of [['L', 1], ['R', -1]]) {
  T.push(['cl' + S, 'chest', 0.06 * s, 0.2, 0], ['sh' + S, 'cl' + S, 0.155 * s, 0, 0], ['el' + S, 'sh' + S, 0, -0.29, 0], ['ha' + S, 'el' + S, 0, -0.26, 0], ['thu' + S, 'ha' + S, -0.006 * s, -0.022, 0.03], ['thu2' + S, 'thu' + S, -0.008 * s, -0.034, 0.022]);
  for (const [n, z, l] of [['in', 0.0285, 0.9], ['mi', 0.01, 1], ['ri', -0.0085, 0.95], ['pi', -0.0265, 0.78]]) T.push([n + S, 'ha' + S, 0.002 * s, -0.083, z], [n + '2' + S, n + S, -0.006 * s, -0.04 * l, 0]);
}
for (const [S, s] of [['L', 1], ['R', -1]]) T.push(['th' + S, 'hips', 0.1 * s, -0.04, 0], ['shn' + S, 'th' + S, 0, -0.44, 0], ['ft' + S, 'shn' + S, 0, -0.42, 0], ['to' + S, 'ft' + S, 0, -0.035, 0.12]);
T.push(['tailL', 'hips', 0.13, -0.02, 0.02], ['tailL2', 'tailL', 0, -0.29, 0.03], ['tailR', 'hips', -0.13, -0.02, 0.02], ['tailR2', 'tailR', 0, -0.29, 0.03], ['tailB', 'hips', 0, -0.02, -0.1], ['tailB2', 'tailB', 0, -0.29, 0], ['sc1', 'chest', 0, 0.25, -0.13], ['sc2', 'sc1', 0, 0, -0.27], ['sc3', 'sc2', 0, 0, -0.27]);
export const NAMES = T.map(t => t[0]), NJ = NAMES.length, J = Object.fromEntries(NAMES.map((n, i) => [n, i])), PARENT = Int16Array.from(T, t => t[1] ? J[t[1]] : -1);
/* where the joints rest. o: { hips: [x, y, z], ... } moves some of them (from the parent, at sculpt height) */
export function makeRest(o) { const r = new Float32Array(NJ * 3); T.forEach((t, i) => { const p = o && o[t[0]] || t.slice(2); r.set(p, i * 3); }); return r; }
export function bindOf(rest) { const b = new Float32Array(NJ * 3); for (let i = 0; i < NJ; i++) for (let k = 0; k < 3; k++) b[i * 3 + k] = rest[i * 3 + k] + (PARENT[i] < 0 ? 0 : b[PARENT[i] * 3 + k]); return b; }
export const REST = makeRest(), BIND = bindOf(REST), SCULPT_HEIGHT = 1.86;

/* one figure's joints. e: Euler angles x y z for each joint (order as three.js 'XYZ'); p, q: where each joint is in the figure's space */
export class Joints {
  constructor(rest = REST, k = 1) { this.rest = rest; this.bind = bindOf(rest); this.k = k; this.e = new Float32Array(NJ * 3); this.l = new Float32Array(NJ * 4); this.p = new Float32Array(NJ * 3); this.q = new Float32Array(NJ * 4); this.m = new Float32Array(NJ * 16); this.to = new Float64Array(6); this.hipX = this.hipY = this.hipZ = 0; const r = (a, b) => Math.hypot(rest[a * 3], rest[a * 3 + 1], rest[a * 3 + 2]) + Math.hypot(rest[b * 3], rest[b * 3 + 1], rest[b * 3 + 2]); this.leg = r(J.shnL, J.ftL); this.len = new Float64Array(NJ); for (let i = 0; i < NJ; i++) this.len[i] = Math.hypot(rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2]) * k; }
  take(o) { const e = this.e; for (let i = 0; i < e.length; i++) e[i] = o[i]; }
  /* joints a..b-1 from their angles, given that their parents are already right */
  run(a = 0, b = NJ) {
    const { e, l, p, q, rest, k } = this;
    for (let i = a; i < b; i++) {
      const x = e[i * 3] * 0.5, y = e[i * 3 + 1] * 0.5, z = e[i * 3 + 2] * 0.5, c1 = Math.cos(x), c2 = Math.cos(y), c3 = Math.cos(z), s1 = Math.sin(x), s2 = Math.sin(y), s3 = Math.sin(z), o = i * 4;
      l[o] = s1 * c2 * c3 + c1 * s2 * s3; l[o + 1] = c1 * s2 * c3 - s1 * c2 * s3; l[o + 2] = c1 * c2 * s3 + s1 * s2 * c3; l[o + 3] = c1 * c2 * c3 - s1 * s2 * s3; this.hang(i);
    }
    return this;
  }
  /* put joint i on its parent, with the local turn it already has in l */
  hang(i) {
    const { l, p, q, rest, k } = this, o = i * 4, j = PARENT[i], r = i * 3, rx = rest[r] * k, ry = rest[r + 1] * k, rz = rest[r + 2] * k;
    if (j < 0) { p[r] = rx + this.hipX; p[r + 1] = ry + this.hipY; p[r + 2] = rz + this.hipZ; q[o] = l[o]; q[o + 1] = l[o + 1]; q[o + 2] = l[o + 2]; q[o + 3] = l[o + 3]; return; }
    const u = j * 4, ax = q[u], ay = q[u + 1], az = q[u + 2], aw = q[u + 3], tx = 2 * (ay * rz - az * ry), ty = 2 * (az * rx - ax * rz), tz = 2 * (ax * ry - ay * rx), s = j * 3;
    p[r] = p[s] + rx + aw * tx + ay * tz - az * ty; p[r + 1] = p[s + 1] + ry + aw * ty + az * tx - ax * tz; p[r + 2] = p[s + 2] + rz + aw * tz + ax * ty - ay * tx;
    const bx = l[o], by = l[o + 1], bz = l[o + 2], bw = l[o + 3]; q[o] = ax * bw + aw * bx + ay * bz - az * by; q[o + 1] = ay * bw + aw * by + az * bx - ax * bz; q[o + 2] = az * bw + aw * bz + ax * by - ay * bx; q[o + 3] = aw * bw - ax * bx - ay * by - az * bz;
  }
  /* the matrices a skinned mesh wants: from the sculpted rest pose to now */
  skin() {
    const { p, q, m, bind, k } = this;
    for (let i = 0; i < NJ; i++) {
      const o = i * 4, x = q[o], y = q[o + 1], z = q[o + 2], w = q[o + 3], xx = x * x, yy = y * y, zz = z * z, xy = x * y, xz = x * z, yz = y * z, wx = w * x, wy = w * y, wz = w * z, d = i * 16, b = i * 3;
      const a = (1 - 2 * (yy + zz)) * k, e = 2 * (xy + wz) * k, f = 2 * (xz - wy) * k, g = 2 * (xy - wz) * k, h = (1 - 2 * (xx + zz)) * k, j = 2 * (yz + wx) * k, l = 2 * (xz + wy) * k, n = 2 * (yz - wx) * k, r = (1 - 2 * (xx + yy)) * k, bx = bind[b], by = bind[b + 1], bz = bind[b + 2];
      m[d] = a; m[d + 1] = e; m[d + 2] = f; m[d + 3] = 0; m[d + 4] = g; m[d + 5] = h; m[d + 6] = j; m[d + 7] = 0; m[d + 8] = l; m[d + 9] = n; m[d + 10] = r; m[d + 11] = 0;
      m[d + 12] = p[b] - a * bx - g * by - l * bz; m[d + 13] = p[b + 1] - e * bx - h * by - n * bz; m[d + 14] = p[b + 2] - f * bx - j * by - r * bz; m[d + 15] = 1;
    }
  }
  /* two bones to where this.to says: x y z, then which way the middle leans. See reach() below */
  solve(a, b, c, bend) { return bones2(this, a, b, c, bend); }
  /* a point fixed to joint i (from the joint, at sculpt height) in the figure's space */
  point(i, x, y, z, out) { const { p, q, k } = this, o = i * 4, ax = q[o], ay = q[o + 1], az = q[o + 2], aw = q[o + 3]; x *= k; y *= k; z *= k; const tx = 2 * (ay * z - az * y), ty = 2 * (az * x - ax * z), tz = 2 * (ax * y - ay * x), s = i * 3; out[0] = p[s] + x + aw * tx + ay * tz - az * ty; out[1] = p[s + 1] + y + aw * ty + az * tx - ax * tz; out[2] = p[s + 2] + z + aw * tz + ax * ty - ay * tx; return out; }
}
/* turn whose own y is (yx,yy,yz) and whose own z leans toward the hint, written into q at o */
export function aim(q, o, yx, yy, yz, hx, hy, hz) {
  let xx = yy * hz - yz * hy, xy = yz * hx - yx * hz, xz = yx * hy - yy * hx, n = Math.sqrt(xx * xx + xy * xy + xz * xz); if (n < 1e-6) { xx = 1; xy = xz = 0; n = 1; } xx /= n; xy /= n; xz /= n;
  const zx = xy * yz - xz * yy, zy = xz * yx - xx * yz, zz = xx * yy - xy * yx, t = xx + yy + zz; let s;
  if (t > 0) { s = 0.5 / Math.sqrt(t + 1); q[o + 3] = 0.25 / s; q[o] = (yz - zy) * s; q[o + 1] = (zx - xz) * s; q[o + 2] = (xy - yx) * s; }
  else if (xx > yy && xx > zz) { s = 2 * Math.sqrt(1 + xx - yy - zz); q[o + 3] = (yz - zy) / s; q[o] = 0.25 * s; q[o + 1] = (yx + xy) / s; q[o + 2] = (zx + xz) / s; }
  else if (yy > zz) { s = 2 * Math.sqrt(1 + yy - xx - zz); q[o + 3] = (zx - xz) / s; q[o] = (yx + xy) / s; q[o + 1] = 0.25 * s; q[o + 2] = (zy + yz) / s; }
  else { s = 2 * Math.sqrt(1 + zz - xx - yy); q[o + 3] = (xy - yx) / s; q[o] = (zx + xz) / s; q[o + 1] = (zy + yz) / s; q[o + 2] = 0.25 * s; }
}
/* two bones to a point: a thigh and a shin (bend +1: the middle goes toward the hint) or an arm (bend -1: away from it). Joint a, a+1, and a+2 lands on x y z.
   Returns how far short it fell. The end keeps its own turn in the world until you set it */
export function reach(S, a, b, c, x, y, z, hx, hy, hz, bend) { const t = S.to; t[0] = x; t[1] = y; t[2] = z; t[3] = hx; t[4] = hy; t[5] = hz; return bones2(S, a, b, c, bend); }
function bones2(S, a, b, c, bend) {
  const { p, q, rest, k, to } = S, x = to[0], y = to[1], z = to[2], hx = to[3], hy = to[4], hz = to[5], A = a * 3, l1 = S.len[b], l2 = S.len[c]; let dx = x - p[A], dy = y - p[A + 1], dz = z - p[A + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; const far = d, max = (l1 + l2) * 0.9992, min = Math.abs(l1 - l2) + 0.02; if (d > max) d = max; else if (d < min) d = min; dx /= far; dy /= far; dz /= far;
  let t = hx * dx + hy * dy + hz * dz, ux = hx - dx * t, uy = hy - dy * t, uz = hz - dz * t; const n = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1; ux = ux / n * bend; uy = uy / n * bend; uz = uz / n * bend;
  const ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), kx = p[A] + (dx * ca + ux * sa) * l1, ky = p[A + 1] + (dy * ca + uy * sa) * l1, kz = p[A + 2] + (dz * ca + uz * sa) * l1, ex = p[A] + dx * d, ey = p[A + 1] + dy * d, ez = p[A + 2] + dz * d;
  aim(q, a * 4, (p[A] - kx) / l1, (p[A + 1] - ky) / l1, (p[A + 2] - kz) / l1, hx, hy, hz); aim(q, b * 4, (kx - ex) / l2, (ky - ey) / l2, (kz - ez) / l2, hx, hy, hz);
  p[b * 3] = kx; p[b * 3 + 1] = ky; p[b * 3 + 2] = kz; p[c * 3] = ex; p[c * 3 + 1] = ey; p[c * 3 + 2] = ez; return far - d;
}
/* q[o] = yaw about y, then pitch about x */
export function yawPitch(q, o, yaw, pitch) { const a = yaw * 0.5, b = pitch * 0.5, sy = Math.sin(a), cy = Math.cos(a), sx = Math.sin(b), cx = Math.cos(b); q[o] = cy * sx; q[o + 1] = sy * cx; q[o + 2] = -sy * sx; q[o + 3] = cy * cx; }
export function slerpTo(q, o, x, y, z, w, t) { let d = q[o] * x + q[o + 1] * y + q[o + 2] * z + q[o + 3] * w; const s = d < 0 ? -t : t, u = 1 - t; q[o] = q[o] * u + x * s; q[o + 1] = q[o + 1] * u + y * s; q[o + 2] = q[o + 2] * u + z * s; q[o + 3] = q[o + 3] * u + w * s; d = Math.sqrt(q[o] * q[o] + q[o + 1] * q[o + 1] + q[o + 2] * q[o + 2] + q[o + 3] * q[o + 3]) || 1; q[o] /= d; q[o + 1] /= d; q[o + 2] /= d; q[o + 3] /= d; }
