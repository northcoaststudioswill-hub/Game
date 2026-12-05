// Resonant Ceramic, part 1: sculpting with distance fields.
//
// A Hollowfolk body is described the way a sculptor works clay: a few soft masses blended into one
// another (smooth union), and openings pushed right through them (smooth subtraction), so a chamber
// is a real tunnel with walls, thickness and rounded lips. These functions build that description as
// plain closures p -> signed distance (metres, negative inside). meshField() in mesher.js turns one
// into a smooth triangle mesh once, at load; nothing here runs per frame.

export const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

/** Ellipsoid (approximate distance, accurate near the surface). */
export function ellipsoid(cx, cy, cz, rx, ry, rz) {
  const ix = 1 / rx, iy = 1 / ry, iz = 1 / rz, ix2 = ix * ix, iy2 = iy * iy, iz2 = iz * iz;
  return (x, y, z) => {
    const px = x - cx, py = y - cy, pz = z - cz;
    const k0 = Math.sqrt(px * px * ix2 + py * py * iy2 + pz * pz * iz2);
    const k1 = Math.sqrt(px * px * ix2 * ix2 + py * py * iy2 * iy2 + pz * pz * iz2 * iz2);
    return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
  };
}

/** Rotated ellipsoid: rotation by yaw (about y) then pitch (about x) then roll (about z), given as a 3x3 row-major matrix. */
export function ellipsoidR(cx, cy, cz, rx, ry, rz, m) {
  const e = ellipsoid(0, 0, 0, rx, ry, rz);
  return (x, y, z) => {
    const px = x - cx, py = y - cy, pz = z - cz;
    return e(m[0] * px + m[3] * py + m[6] * pz, m[1] * px + m[4] * py + m[7] * pz, m[2] * px + m[5] * py + m[8] * pz);
  };
}

/** Round cone: a capsule from a (radius ra) to b (radius rb). Exact. */
export function cone(a, b, ra, rb) {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const l2 = bax * bax + bay * bay + baz * baz, rr = ra - rb, a2 = l2 - rr * rr, il2 = 1 / l2;
  return (x, y, z) => {
    const pax = x - a[0], pay = y - a[1], paz = z - a[2];
    const yy = pax * bax + pay * bay + paz * baz, zz = yy - l2;
    const qx = pax * l2 - bax * yy, qy = pay * l2 - bay * yy, qz = paz * l2 - baz * yy;
    const x2 = qx * qx + qy * qy + qz * qz, y2 = yy * yy * l2, z2 = zz * zz * l2;
    const k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - rb;
    if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - ra;
    return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - ra;
  };
}

/**
 * A chamber: an elliptical tunnel through the body along a direction (default z, front to back),
 * flared at both ends so its lips roll outward. Used with smooth subtraction.
 * o: { c:[x,y,z], rx, ry, dir:[x,y,z] (unit), tilt (rotation of the ellipse about dir), flare }
 */
export function tunnel(o) {
  const [cx, cy, cz] = o.c, d = o.dir || [0, 0, 1];
  // basis u, v perpendicular to d
  let ux = 1, uy = 0, uz = 0;
  if (Math.abs(d[0]) > 0.9) { ux = 0; uy = 1; }
  let dot = ux * d[0] + uy * d[1] + uz * d[2];
  ux -= d[0] * dot; uy -= d[1] * dot; uz -= d[2] * dot;
  let l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l;
  let vx = d[1] * uz - d[2] * uy, vy = d[2] * ux - d[0] * uz, vz = d[0] * uy - d[1] * ux;
  const t = o.tilt || 0, c = Math.cos(t), s = Math.sin(t);
  const Ux = ux * c + vx * s, Uy = uy * c + vy * s, Uz = uz * c + vz * s, Vx = vx * c - ux * s, Vy = vy * c - uy * s, Vz = vz * c - uz * s;
  const rx = o.rx, ry = o.ry, flare = o.flare ?? 0.6, half = o.half ?? 0.08, len = o.len || 0;
  return (x, y, z) => {
    const px = x - cx, py = y - cy, pz = z - cz;
    const a = px * Ux + py * Uy + pz * Uz, b = px * Vx + py * Vy + pz * Vz, w = px * d[0] + py * d[1] + pz * d[2];
    const g = 1 + flare * Math.max(0, Math.abs(w) / half - 0.35) ** 2;     // wider toward the mouths
    const k0 = Math.sqrt((a * a) / (rx * rx * g * g) + (b * b) / (ry * ry * g * g));
    const v = (k0 - 1) * Math.min(rx, ry) * g;
    return len ? Math.max(v, Math.abs(w) - len) : v;      // len: only this far either side of c (else it flares on forever)
  };
}

/** Smooth union of a list of fields with one blend radius, or [field, k] pairs. */
export function blend(parts, k) {
  return (x, y, z) => {
    let d = 1e9;
    for (const p of parts) { if (Array.isArray(p)) d = smin(d, p[0](x, y, z), p[1]); else d = smin(d, p(x, y, z), k); }
    return d;
  };
}

/** Rotation matrix (row-major 3x3) for yaw, pitch, roll (applied as R = Ry * Rx * Rz). */
export function rot(yaw = 0, pitch = 0, roll = 0) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll), sz = Math.sin(roll);
  // Ry * Rx * Rz
  return [
    cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx,
    cx * sz, cx * cz, -sx,
    -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx,
  ];
}

/** Value noise in 3D (deterministic, cheap), 0..1. Used for surface lumps and pigment. */
export function noise3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
  const h = (a, b, c) => { let n = (a * 374761393 + b * 668265263 + c * 1274126177) | 0; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return (n & 0xffff) / 65535; };
  const l = (a, b, t) => a + (b - a) * t;
  return l(
    l(l(h(ix, iy, iz), h(ix + 1, iy, iz), ux), l(h(ix, iy + 1, iz), h(ix + 1, iy + 1, iz), ux), uy),
    l(l(h(ix, iy, iz + 1), h(ix + 1, iy, iz + 1), ux), l(h(ix, iy + 1, iz + 1), h(ix + 1, iy + 1, iz + 1), ux), uy), uz);
}
export const fbm3 = (x, y, z, o = 3) => { let a = 0, s = 0.5, f = 1; for (let i = 0; i < o; i++) { a += s * noise3(x * f, y * f, z * f); f *= 2.03; s *= 0.5; } return a / (1 - Math.pow(0.5, o)); };

/** Rounded box centred at c with half sizes h and corner radius r, rotated by yaw about y. */
export function roundBox(cx, cy, cz, hx, hy, hz, r, yaw = 0) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return (x, y, z) => {
    const px = x - cx, py = y - cy, pz = z - cz;
    const lx = Math.abs(px * c - pz * s) - hx + r, ly = Math.abs(py) - hy + r, lz = Math.abs(px * s + pz * c) - hz + r;
    const ox = Math.max(lx, 0), oy = Math.max(ly, 0), oz = Math.max(lz, 0);
    return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(Math.max(lx, ly, lz), 0) - r;
  };
}

/** Torus in the xz plane (ring radius R, tube radius r), optionally squashed vertically by sy. */
export function torus(cx, cy, cz, R, r, sy = 1) {
  return (x, y, z) => { const q = Math.hypot(x - cx, z - cz) - R; return Math.hypot(q, (y - cy) / sy) - r; };
}
