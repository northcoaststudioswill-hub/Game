// Interactables: anything a player can press X on. Systems register them; players query the nearest.
// { id, loc, pos: ()=>{x,y,z} | {x,y,z}, r, label(p) → string|null, act(p), prio }
export class Interactions {
  constructor() { this.items = new Map(); }
  add(it) { if (!('loc' in it)) it.loc = 'world'; it.r = it.r || 2.2; it.prio = it.prio || 0; this.items.set(it.id, it); return it; }
  remove(id) { this.items.delete(id); }
  nearest(p) {
    let best = null, bestScore = Infinity;
    const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    for (const it of this.items.values()) {
      if (it.loc !== p.loc) continue;
      const q = typeof it.pos === 'function' ? it.pos() : it.pos; if (!q) continue;
      const dx = q.x - p.pos.x, dz = q.z - p.pos.z; if (dx > it.r || dx < -it.r || dz > it.r || dz < -it.r) continue;
      const d = Math.hypot(dx, dz);
      if (d > it.r || Math.abs((q.y ?? p.pos.y) - p.pos.y) > 3.5) continue;
      const label = it.label(p); if (!label) continue;
      const facing = d > 0.01 ? (dx * fx + dz * fz) / d : 1;
      const score = d - facing * 0.8 - it.prio * 2;
      if (score < bestScore) { bestScore = score; best = { it, label }; }
    }
    return best;
  }
}
