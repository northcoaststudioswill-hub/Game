// Everything the clapper can latch onto or the bell can ring registers here.
// target = { pos:Vector3 (live reference), radius, kind:'enemy'|'gong'|'bell'|'hook'|'boss'|'breakable', active:true,
//            bounce:1 (multiplier on the pop you get), onRing(info), onLatch(), owner }
export function createTargets() {
  const list = new Set();
  return {
    list,
    add(t) { t.active ??= true; t.bounce ??= 1; t.radius ??= 1; list.add(t); return t; },
    remove(t) { t.active = false; list.delete(t); },
    clear() { list.clear(); },
    // best target near a ray: smallest angle, then distance. returns target or null
    aim(origin, dir, maxDist = 16, maxAngle = 0.45) {
      let best = null, score = Infinity;
      for (const t of list) {
        if (!t.active) continue;
        const dx = t.pos.x - origin.x, dy = t.pos.y - origin.y, dz = t.pos.z - origin.z, d = Math.hypot(dx, dy, dz);
        if (d > maxDist + t.radius || d < 0.5) continue;
        const a = Math.acos(Math.min(1, Math.max(-1, (dx * dir.x + dy * dir.y + dz * dir.z) / d))) - Math.atan2(t.radius, d);
        if (a > maxAngle) continue;
        const s = Math.max(0, a) * 14 + d * 0.35;
        if (s < score) { score = s; best = t; }
      }
      return best;
    },
    near(pos, r) { const out = []; for (const t of list) if (t.active && t.pos.distanceTo(pos) <= r + t.radius) out.push(t); return out; },
  };
}
