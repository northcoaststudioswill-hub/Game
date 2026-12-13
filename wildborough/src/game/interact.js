// Interactables: anything a player can press X on. Systems register them; players query the nearest.
// { id, loc, pos: ()=>{x,y,z} | {x,y,z}, r, label(p) → string|null, act(p), prio }
const NONE = [];
export class Interactions {
  constructor() { this.items = new Map(); this.dirty = true; }
  add(it) { if (!('loc' in it)) it.loc = 'world'; it.r = it.r || 2.2; it.prio = it.prio || 0; this.items.set(it.id, it); this.dirty = true; return it; }
  remove(id) { if (this.items.delete(id)) this.dirty = true; }
  /** Items sorted by where they are, so a player indoors only looks through that room's handful (residents, whose
   *  whereabouts change, are kept in a short list that's always checked). Rebuilt only when something is added or removed. */
  bucket(loc) {
    if (this.dirty) {
      this.by = new Map(); this.dyn = [];
      for (const it of this.items.values()) { const d = Object.getOwnPropertyDescriptor(it, 'loc'); if (d && d.get) this.dyn.push(it); else { let a = this.by.get(it.loc); if (!a) this.by.set(it.loc, (a = [])); a.push(it); } }
      this.dirty = false;
    }
    return this.by.get(loc) || NONE;
  }
  nearest(p) {
    let best = null, bestScore = Infinity;
    const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), L = this.bucket(p.loc);
    for (let k = 0, n = L.length + this.dyn.length; k < n; k++) {
      const it = k < L.length ? L[k] : this.dyn[k - L.length];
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
