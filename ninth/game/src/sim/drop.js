// HOW FAR DOWN IS IT (Finn): seconds until the free fall meets the land, and how hard. Plain numbers, for the ear and for whoever wants it.
//   drop(S, g) -> {t seconds, into m/s straight into the ground} or null when nothing is coming within `ahead`
const o = {}, n = {};
export function drop(S, g = 20, ahead = 1.8, dt = .06) {
  const b = S.body, L = S.land; if (!b || b.ground || S.her?.planted || !L?.height) return null; let { x, y, z } = b.p, vx = b.v.x, vy = b.v.y, vz = b.v.z;
  for (let t = 0; t < ahead; t += dt) { const y0 = y - L.height(x, z); x += vx * dt; y += vy * dt - g * dt * dt / 2; z += vz * dt; vy -= g * dt; const y1 = y - L.height(x, z); if (y1 <= 0) { L.normal(x, z, n); o.t = t + dt * Math.min(1, Math.max(0, y0 / (y0 - y1 || 1))); o.into = -(vx * n.x + vy * n.y + vz * n.z); return o; } } return null;
}
// what the ear gets of it: 0 = nothing to fear, 1 = the ground is here. A soft landing makes no sound at all
export const alarm = d => !d || d.into < 11 ? 0 : Math.max(0, 1 - d.t / 1.3) * Math.min(1, (d.into - 11) / 6);
