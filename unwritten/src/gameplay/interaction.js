// Interaction: anything the player can reach for registers here. Encounters and
// narrative triggers use the same registry (an entry may be a silent volume).

export class InteractionSystem {
  constructor() { this.items = []; this.current = null; }

  /** item: { id, position (Vector3), radius, prompt, enabled?, facing? (default true), onInteract(game), onEnter?, onLeave? } */
  add(item) { item.enabled = item.enabled !== false; this.items.push(item); return item; }
  remove(id) { this.items = this.items.filter((i) => i.id !== id); }

  update(pos, yaw) {
    let best = null, bestD = 1e9;
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    for (const it of this.items) {
      if (!it.enabled) continue;
      const dx = it.position.x - pos.x, dz = it.position.z - pos.z, d = Math.hypot(dx, dz);
      const inside = d < it.radius && Math.abs(it.position.y - pos.y - 1.0) < 2.2;
      if (it.onEnter && inside && !it._in) it.onEnter();
      if (it.onLeave && !inside && it._in) it.onLeave();
      it._in = inside;
      if (!inside || !it.onInteract) continue;
      if (it.facing !== false && d > 0.5 && (dx * fx + dz * fz) / d < 0.1) continue;
      if (d < bestD) { bestD = d; best = it; }
    }
    this.current = best;
    return best;
  }
}
