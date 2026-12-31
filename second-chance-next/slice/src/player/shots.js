/* PLAYER: places to stand a camera for two people, worked out from where they are, and never in a wall. Anybody may use these; the talk
   department owns the talking. They fill out.x y z tx ty tz fov and make no garbage, so they may be asked every step.
     over(me, him, out, { side: 1 | -1 | 0, back: 0.8, fov: 34 })   over my shoulder at him. side 0: whichever has room. Returns the side taken, to be kept
     two(a, b, out, { side: 0, fov: 40 })                           both, from the side the light and the walls allow
     low(him, out, { fov: 30, side: 0.5 })                          him, from the height of his hands: for a face that is not to be seen
   me, him: anything with x y z (a mover). The face goes a third of the way in, looking across the empty two thirds. */
const NONE = {};
export function makeShots(game) {
  const { world } = game, room = (x, y, z, dx, dz, far) => Math.max(0, world.ray(x, y, z, dx, 0, dz, far + 0.22, true) - 0.22);
  const probe = { x: 0, y: 0, z: 0, r: 0.16, h: 0.2 }, free = out => { probe.x = out.x; probe.y = out.y - 0.1; probe.z = out.z; if (world.solids.push(probe, 0)) world.solids.push(probe, 0); out.x = probe.x; out.z = probe.z; };
  const S = {
    over(me, him, out, o = NONE) {
      const dx = him.x - me.x, dz = him.z - me.z, d = Math.sqrt(dx * dx + dz * dz) || 1, fx = dx / d, fz = dz / d, y = me.y + 1.62, back = o.back || 0.8; let side = o.side || 0;
      if (!side) { let best = -1; for (let i = 1; i >= -1; i -= 2) { const w = room(me.x, y, me.z, -fz * i, fx * i, 0.5), bx = me.x - fz * i * Math.min(0.42, w), bz = me.z + fx * i * Math.min(0.42, w), s = w + room(bx, y, bz, -fx, -fz, back) + (world.sees(bx, y, bz, him.x, him.y + 1.5, him.z) ? 1 : 0) + (i > 0 ? 0.02 : 0); if (s > best) { best = s; side = i; } } }
      const w = Math.min(0.42, room(me.x, y, me.z, -fz * side, fx * side, 0.5)), sx = me.x - fz * side * w, sz = me.z + fx * side * w, k = room(sx, y, sz, -fx, -fz, back), up = (back - k) * 0.12;
      out.x = sx - fx * k; out.y = y + up; out.z = sz - fz * k; const third = 0.3 * Math.min(1.4, d * 0.6); out.tx = him.x - fz * side * third; out.ty = him.y + 1.46; out.tz = him.z + fx * side * third; out.fov = o.fov || 34; free(out); return side;
    },
    two(a, b, out, o = NONE) {
      const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, y = Math.max(a.y, b.y) + 1.45, dx = b.x - a.x, dz = b.z - a.z, d = Math.sqrt(dx * dx + dz * dz) || 1, rx = -dz / d, rz = dx / d, want = Math.max(2.5, 1.7 + d * 1.1), r = room(cx, y, cz, rx, rz, want), l = room(cx, y, cz, -rx, -rz, want), side = o.side || (r >= l - 0.1 ? 1 : -1), k = side > 0 ? r : l;
      /* a tight place: come off the square, so there is depth instead of room */
      const q = k < want ? (want - k) * 0.55 : 0; out.x = cx + rx * side * k - dx / d * q; out.y = y; out.z = cz + rz * side * k - dz / d * q; if (q && !world.sees(cx, y, cz, out.x, y, out.z)) { out.x = cx + rx * side * k; out.z = cz + rz * side * k; } out.tx = cx; out.ty = y - 0.22; out.tz = cz; out.fov = (o.fov || 40) + Math.min(16, Math.max(0, want - k) * 9); free(out); return side;
    },
    low(him, out, o = NONE) { const s = o.side === undefined ? 0.5 : o.side, a = him.yaw + s, k = room(him.x, him.y + 0.95, him.z, Math.sin(a), Math.cos(a), 1.5); out.x = him.x + Math.sin(a) * k; out.y = him.y + 1.08; out.z = him.z + Math.cos(a) * k; out.tx = him.x; out.ty = him.y + 0.98; out.tz = him.z; out.fov = o.fov || 30; free(out); return s; }
  };
  return S;
}
