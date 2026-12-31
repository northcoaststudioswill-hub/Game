/* FIGHT: the picture. Over his shoulder, low enough to have the wet in it, far enough back to hold him and whoever matters. It never cuts and never
   takes the stick away: it only leans toward the men when the player's other thumb is resting. */
import { turnTo } from '../core/game.js';
export function makeRig(game, F) {
  const { player, world, input } = game, p = player.body, c = { x: 0, y: 0, z: 0, d: 3.6, px: 0, py: 0, pz: 0, pd: 3.6, reach: 3.6 }; let idle = 0, fresh = true;
  const pivot = o => { let n = 0, x = 0, z = 0, far = 0; for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m.state === 'down' && !m.spent) continue; const dx = m.body.x - p.x, dz = m.body.z - p.z, d = Math.sqrt(dx * dx + dz * dz); if (d > 6) continue; x += dx; z += dz; n++; far = Math.max(far, d); } if (n) { x /= n; z /= n; const l = Math.sqrt(x * x + z * z) || 1, k = Math.min(0.85, l * 0.34) / l; x *= k; z *= k; } o.tx = p.x + x; o.tz = p.z + z; o.want = F.dez.by ? 2.9 : 3.35 + Math.min(1.1, far * 0.24); o.n = n; o.ax = x; o.az = z; }, t = { tx: 0, tz: 0, want: 3.6, n: 0, ax: 0, az: 0 };
  return {
    enter() { pivot(t); c.x = c.px = p.x; c.y = c.py = p.y; c.z = c.pz = p.z; c.d = c.pd = c.reach = 3.4; idle = 0; fresh = true; },
    fixed(dt) {
      c.px = c.x; c.py = c.y; c.pz = c.z; c.pd = c.reach; pivot(t); const k = 1 - Math.exp((fresh ? -10 : -7) * dt); c.x += (t.tx - c.x) * k; c.z += (t.tz - c.z) * k; c.y += (p.y - c.y) * k; c.d += (t.want - c.d) * (1 - Math.exp(-2.5 * dt)); const v = player.view;
      idle = input.lookX || input.lookY ? 0 : idle + dt; if (idle > 0.7 && t.n && !F.dez.quiet) { const a = turnTo(v.yaw, Math.atan2(t.ax, t.az)), wide = Math.abs(a) - 0.42; if (wide > 0) v.yaw += Math.sign(a) * Math.min(wide, 1) * 1.9 * dt; } if (idle > 1.5) v.pitch += (0.15 - v.pitch) * (1 - Math.exp(-0.8 * dt));
      const cp = Math.cos(v.pitch), sp = Math.sin(v.pitch), sy = Math.sin(v.yaw), cy = Math.cos(v.yaw), side = 0.5, x = c.x - cy * side, z = c.z + sy * side, w = Math.max(0.7, world.ray(x, c.y + 1.5, z, -sy * cp, sp, -cy * cp, c.d + 0.3) - 0.3); c.reach += (w - c.reach) * (w < c.reach ? 1 - Math.exp(-22 * dt) : 1 - Math.exp(-3 * dt));
    },
    view(o, a) { const v = player.view, cp = Math.cos(v.pitch), sp = Math.sin(v.pitch), sy = Math.sin(v.yaw), cy = Math.cos(v.yaw), side = 0.5, x = c.px + (c.x - c.px) * a - cy * side, y = c.py + (c.y - c.py) * a + 1.5, z = c.pz + (c.z - c.pz) * a + sy * side, d = c.pd + (c.reach - c.pd) * a; o.x = x - sy * cp * d; o.y = Math.max(0.14, y + sp * d); o.z = z - cy * cp * d; o.tx = x + sy * cp * 4; o.ty = y - sp * 4 - 0.12; o.tz = z + cy * cp * 4; o.fov = 50; }
  };
}
