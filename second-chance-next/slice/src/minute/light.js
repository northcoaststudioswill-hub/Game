/* MINUTE: the shape of what somebody says he saw. No picture in here: numbers only, so Node can test it.
   A light is one or more cones from one pair of eyes. It stops at walls, and behind a man there is a man-shaped dark.
   Its shape is told by the rain: every drop that hangs in it is lit, and no drop outside it. */
const RAD = Math.PI / 180;
/* the street's own solids, minus the ones this person says he saw straight through */
export function makeSight(world, through) {
  const all = world.solids; if (!through || !through.length) return all; const list = world.map.solids.filter(s => !through.includes(s.id)); return new all.constructor(list);
}
/* everything one light is made of: [{ ex ey ez, dx dy dz, cos, reach }], the first from his eyes, then what else he looked at, then a pool from above */
export function cones(l) {
  const out = [], put = (e, t, cone, reach, pool) => { const x = t[0] - e[0], y = t[1] - e[1], z = t[2] - e[2], n = Math.hypot(x, y, z) || 1; out.push({ ex: e[0], ey: e[1], ez: e[2], dx: x / n, dy: y / n, dz: z / n, half: cone / 2 * RAD, cos: Math.cos(cone / 2 * RAD), reach, pool: !!pool, look: t, cone }); };
  put(l.eye, l.look, l.cone || 40, l.reach || 14); for (const a of l.also || []) put(l.eye, a.look, a.cone || 14, a.reach || l.reach || 14);
  if (l.pool) { const p = l.pool, r = p.r, h = p.at[1]; put(p.at, [p.at[0], 0, p.at[2]], 2 * Math.atan(r / h) / RAD, Math.hypot(r, h) + 0.2, true); } return out;
}
/* how far along the light this point is, or -1 if the light does not get there */
export function reaches(C, sight, x, y, z) {
  for (let i = 0; i < C.length; i++) { const c = C[i], vx = x - c.ex, vy = y - c.ey, vz = z - c.ez, d = Math.sqrt(vx * vx + vy * vy + vz * vz); if (d > c.reach) continue; if (d > 1e-3 && (vx * c.dx + vy * c.dy + vz * c.dz) / d < c.cos) continue; if (sight.sees(c.ex, c.ey, c.ez, x, y, z)) return d; } return -1;
}
/* a person's outline as capsules, in the street: from the "shape" the puzzle designer proves everything with */
export function capsules(f) {
  const a = (f.yaw || 0) * RAD, c = Math.cos(a), s = Math.sin(a), out = []; for (const q of f.shape || []) { const X = (x, z) => f.at[0] + x * c + z * s, Z = (x, z) => f.at[2] - x * s + z * c; out.push([X(q[0], q[2]), f.at[1] + q[1], Z(q[0], q[2]), X(q[3], q[5]), f.at[1] + q[4], Z(q[3], q[5]), Math.max(q[6], q[7])]); } return out;
}
/* does the line e to p pass through one of them? */
export function shadowed(caps, ex, ey, ez, px, py, pz) {
  const ux = px - ex, uy = py - ey, uz = pz - ez, a = ux * ux + uy * uy + uz * uz;
  for (let i = 0; i < caps.length; i++) {
    const q = caps[i], vx = q[3] - q[0], vy = q[4] - q[1], vz = q[5] - q[2], wx = ex - q[0], wy = ey - q[1], wz = ez - q[2], b = ux * vx + uy * vy + uz * vz, c = vx * vx + vy * vy + vz * vz, d = ux * wx + uy * wy + uz * wz, e = vx * wx + vy * wy + vz * wz, D = a * c - b * b;
    let s = D > 1e-9 ? Math.min(1, Math.max(0, (b * e - c * d) / D)) : 0, t = c > 1e-9 ? (b * s + e) / c : 0; t = Math.min(1, Math.max(0, t)); s = Math.min(1, Math.max(0, (b * t - d) / a));
    const x = wx + ux * s - vx * t, y = wy + uy * s - vy * t, z = wz + uz * s - vz * t; if (x * x + y * y + z * z < q[6] * q[6] && s < 0.985) return true;
  } return false;
}
export const under = (cover, x, y, z) => { for (let i = 0; i < cover.length; i++) { const c = cover[i]; if (x > c.x[0] && x < c.x[1] && z > c.z[0] && z < c.z[1] && y > c.y[0] && y < c.y[1]) return true; } return false; };
/* n tries at a drop in the light. Gives { n, at: [x y z bright ...] nearest his eyes first, far: [distance ...], splash: [x y z bright far ...] }.
   A quarter of them hang in the skin of the cone, so its edge is an edge. One that has just reached the ground is a small crown */
export function rainIn(l, world, rng, n, people) {
  const C = cones(l), sight = makeSight(world, l.through), cover = world.map.cover || [], drops = [], splash = []; const size = C.map(c => (1 - c.cos) * c.reach ** 2.3 * (c.pool ? 1.6 : 1)), sum = size.reduce((a, b) => a + b, 0), caps = people.flatMap(capsules);
  for (let k = 0; k < C.length; k++) {
    const c = C[k], want = Math.round(n * size[k] / sum), t = Math.abs(c.dy) > 0.95 ? [1, 0, 0] : [0, 1, 0], ax = t[1] * c.dz - t[2] * c.dy, ay = t[2] * c.dx - t[0] * c.dz, az = t[0] * c.dy - t[1] * c.dx, al = Math.hypot(ax, ay, az), rx = ax / al, ry = ay / al, rz = az / al, ux = c.dy * rz - c.dz * ry, uy = c.dz * rx - c.dx * rz, uz = c.dx * ry - c.dy * rx;
    for (let i = 0; i < want; i++) {
      const skin = rng.next() < 0.27, co = skin ? 1 - (1 - c.cos) * (0.9 + 0.1 * rng.next()) : 1 - (1 - c.cos) * rng.next(), si = Math.sqrt(1 - co * co), f = rng.next() * Math.PI * 2, cf = Math.cos(f) * si, sf = Math.sin(f) * si; const from = c.pool ? 0.4 : 1; let d = from + (c.reach - from) * Math.pow(rng.next(), 0.46);
      const vx = c.dx * co + rx * cf + ux * sf, vy = c.dy * co + ry * cf + uy * sf, vz = c.dz * co + rz * cf + uz * sf; let x = c.ex + vx * d, y = c.ey + vy * d, z = c.ez + vz * d, hit = false;
      const g = world.ground(x, z, 0.9); if (g > -1 && y < g + 0.05) { if (vy >= 0) continue; const q = (g + 0.004 - c.ey) / vy; if (!(q > 0.3 && q < c.reach)) continue; d = q; x = c.ex + vx * d; y = g + 0.004; z = c.ez + vz * d; hit = true; if (world.ground(x, z, 0.9) !== g || rng.next() > 0.62) continue; }
      const above = hit ? y + 0.03 : y; if (under(cover, x, above, z) || !sight.sees(c.ex, c.ey, c.ez, x, above, z) || shadowed(caps, c.ex, c.ey, c.ez, x, above, z)) continue;
      const b = (0.55 + 0.75 * rng.next()) * (1 - 0.55 * (d / c.reach) ** 2) * (skin ? 1.15 : 1); (hit ? splash : drops).push([x, y, z, b, d]);
    }
  }
  const by = (a, b) => a[4] - b[4], flat = L => { L.sort(by); const at = new Float32Array(L.length * 4), far = new Float32Array(L.length); L.forEach((q, i) => { at[i * 4] = q[0]; at[i * 4 + 1] = q[1]; at[i * 4 + 2] = q[2]; at[i * 4 + 3] = q[3]; far[i] = q[4]; }); return { n: L.length, at, far }; };
  return { drops: flat(drops), splash: flat(splash), cones: C, sight, reach: Math.max(...C.map(c => c.reach)) };
}
/* how many of a sorted list are nearer than d */
export function nearer(far, n, d) { let a = 0, b = n; while (a < b) { const m = (a + b) >> 1; if (far[m] <= d) a = m + 1; else b = m; } return a; }
