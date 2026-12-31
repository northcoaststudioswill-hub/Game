/* FIGHT: the picture. The whole of a fight is told by which arm goes back, so the one thing this camera is for is that Dez is never in front of the man he is
   looking at: it stands off to one side of the line between them, Dez on one third of the picture and the other man on the other, low enough to have the wet in
   it. It never cuts and never takes the stick away: it goes round by itself only when the player's other thumb is resting, and changes shoulder only when a wall
   or the second man makes the other side better, and then slowly. Which way it looks is player.view, so "up" on the stick is always into the picture. */
import { turnTo } from '../core/game.js';
const FAN = [[0, 0], [0.16, 0], [-0.16, 0], [0, 0.1], [0, -0.06]];
export function makeRig(game, F) {
  const { player, world, input, settings } = game, p = player.body, eye = player.view, c = { x: 0, y: 0, z: 0, d: 3.8, s: 0.5 }, q = { x: 0, y: 0, z: 0, d: 3.8, s: 0.5, yaw: 0, pitch: 0.14 }, t = { n: 0, foe: null, far: 0, cx: 0, cz: 0 }; let yaw = 0, pitch = 0.16, idle = 9, side = 1, hold = 0, off = 0.34;
  const room = (x, y, z, a, b, d) => { let m = d; for (let i = 0; i < FAN.length; i++) { const u = a + FAN[i][0], v = b + FAN[i][1], k = Math.cos(v); m = Math.min(m, world.ray(x, y, z, -Math.sin(u) * k, Math.sin(v), -Math.cos(u) * k, d + 0.25) - 0.25); } return Math.max(0.55, m); };
  /* somebody standing between the lens and Dez: it comes in past his shoulder, or, choosing a side, goes round the other way */
  function front(x, z, d) { const sy = Math.sin(yaw), cy = Math.cos(yaw); for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m.state === 'down') continue; const dx = m.body.x - x, dz = m.body.z - z, back = -(dx * sy + dz * cy), off = Math.abs(dx * cy - dz * sy); if (back > 0.9 && back < d + 0.5 && off < 0.62) d = Math.max(1.7, Math.min(d, back - 0.42)); } return d; }
  function behind(a) { const sy = Math.sin(a), cy = Math.cos(a); let n = 0; for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m.state === 'down') continue; const dx = m.body.x - c.x, dz = m.body.z - c.z, back = -(dx * sy + dz * cy); if (back > 0.7 && back < 4 && Math.abs(dx * cy - dz * sy) < 0.8) n += 1.6; } return n; }
  /* who it is about: whoever is coming at him, else whoever he is facing, else the nearest */
  function look() { let best = null, bs = 1e9, far = 0, n = 0, x = 0, z = 0; for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m.state === 'down' && !m.spent) continue; const dx = m.body.x - p.x, dz = m.body.z - p.z, d = Math.sqrt(dx * dx + dz * dz); if (d > 9) continue; n++; x += dx; z += dz; far = Math.max(far, Math.min(5, d)); const s = d - (m === t.foe ? 0.8 : 0) - (m.state === 'windup' && m.know ? 1.6 : 0) - (m === F.dez.foe && F.dez.state ? 1.5 : 0); if (s < bs) { bs = s; best = m; } } t.foe = best; t.n = n; t.far = far; t.cx = n ? x / n : 0; t.cz = n ? z / n : 0; }
  return {
    enter() { yaw = q.yaw = eye.yaw; pitch = q.pitch = eye.pitch; idle = 9; look(); c.x = q.x = p.x; c.y = q.y = p.y; c.z = q.z = p.z; c.d = q.d = 3.4; c.s = q.s = 0.42; side = 1; hold = 0; },
    fixed(dt) {
      for (const k in c) q[k] = c[k]; q.yaw = yaw; q.pitch = pitch; look(); idle = input.lookX || input.lookY ? 0 : idle + dt; yaw = eye.yaw; pitch = Math.max(-0.35, Math.min(0.7, eye.pitch)); hold -= dt; const D = F.dez, foe = t.foe, ease = r => 1 - Math.exp(-r * dt);
      const k = Math.min(0.9, Math.hypot(t.cx, t.cz) * 0.32) / (Math.hypot(t.cx, t.cz) || 1); c.x += (p.x + t.cx * k - c.x) * ease(8); c.z += (p.z + t.cz * k - c.z) * ease(8); c.y += (p.y - c.y) * ease(8);
      const less = settings.get('motion') === 'less', wait = input.device === 'keys' ? 0.6 : 0.4; if (foe && idle > wait) {
        const fx = foe.body.x - p.x, fz = foe.body.z - p.z, d = Math.sqrt(fx * fx + fz * fz) || 1, to = Math.atan2(fx, fz);
        /* which side of the line. Room for the lens first, then the side the other man is not on */
        if (hold <= 0) { const a = room(c.x, c.y + 1.5, c.z, to + off, 0.12, 3.8) - behind(to + off), b = room(c.x, c.y + 1.5, c.z, to - off, 0.12, 3.8) - behind(to - off), now = side > 0 ? a : b, then = side > 0 ? b : a; if (then > now + 0.9) { side = -side; hold = 2.2; } }
        off = 0.34 + 0.72 * Math.max(0, Math.min(1, (3 - d) / 2)); const want = to + side * off, a = turnTo(yaw, want), slack = d < 3 ? 0.05 : 0.3, wide = Math.abs(a) - slack; if (wide > 0) yaw += Math.sign(a) * Math.min(wide * 4.2, less ? 1.2 : 2.4) * dt;
      }
      if (idle > 1.2) pitch += (0.2 - pitch) * ease(1); eye.yaw = yaw; eye.pitch = pitch; const wantD = D.by ? 3 : D.state === 'hold' ? 3.3 : 3.5 + Math.min(1.2, t.far * 0.26); c.s += (side * 0.66 - c.s) * ease(2.6); const cy = Math.cos(yaw), sy = Math.sin(yaw), x = c.x - cy * c.s, z = c.z + sy * c.s, r = Math.min(room(x, c.y + 1.58, z, yaw, pitch, wantD), front(x, z, wantD)); c.d += (r - c.d) * (r < c.d ? ease(14) : ease(2.4));
    },
    view(o, a) {
      const m = k => q[k] + (c[k] - q[k]) * a, w = q.yaw + turnTo(q.yaw, yaw) * a, v = q.pitch + (pitch - q.pitch) * a, cp = Math.cos(v), sp = Math.sin(v), sy = Math.sin(w), cy = Math.cos(w), s = m('s'), d = m('d'), x = m('x') - cy * s, y = m('y') + 1.58, z = m('z') + sy * s; o.x = x - sy * cp * d; o.y = Math.max(0.16, y + sp * d); o.z = z - cy * cp * d; o.tx = x + sy * cp * 4; o.ty = y - sp * 4 - 0.16; o.tz = z + cy * cp * 4; o.fov = 48;
    }
  };
}
