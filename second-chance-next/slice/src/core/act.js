/* Things in reach, and places that notice you.
   act.add({ id, at: [x,y,z] | () => mover, r: 1.8, label: 'Otis', verb: 'Talk', when: 'condition', layer: 'tonight', mode: 'street', effects: [...] | run() })
   Exactly one thing is "best" at a time: near, and in front. The interface pins one label to it. The player department calls act.use().
   act.zone({ id, at: [x,z], r | size: [w,d], y: [lo,hi], when, once: true, effects | run }) fires when the player steps in. */
export function makeAct(game) {
  let things = [], zones = []; const inside = new Set(), done = new Set();
  const where = t => typeof t.at === 'function' ? t.at() : t.pos;
  const A = {
    best: null, things: () => things,
    /* the player department may do the choosing: choose(things) gives one of them, or null */
    choose: null,
    add(t) { t.r = t.r ?? 1.8; if (Array.isArray(t.at)) t.pos = { x: t.at[0], y: t.at[1], z: t.at[2] }; things = things.filter(o => o.id !== t.id).concat(t); return () => A.remove(t.id); },
    zone(z) { zones = zones.filter(o => o.id !== z.id).concat(z); return () => { zones = zones.filter(o => o !== z); }; },
    remove(id) { things = things.filter(t => t.id !== id); if (A.best && A.best.id === id) { A.best = null; game.bus.emit('act.focus', null); } },
    pos: where,
    use() { const b = A.best; if (!b) return false; game.bus.emit('act.use', b.id); if (b.run) b.run(b); else game.rules.run(b.effects); return true; },
    clear() { things = []; zones = []; A.reset(); inside.clear(); done.clear(); },
    reset() { inside.clear(); done.clear(); if (A.best) { A.best = null; game.bus.emit('act.focus', null); } },
    save: () => [...done], load(o) { for (const i of o) done.add(i); },
    fixed() {
      const p = game.player.body, L = game.layers.now, m = game.mode.now; let best = A.choose ? A.choose(things) : null, bs = 1e9; const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
      if (!A.choose) for (let i = 0; i < things.length; i++) {
        const t = things[i]; if (!(t.r > 0) || (t.layer || 'tonight') !== L || (t.mode || 'street') !== m) continue; const q = where(t); if (!q || Math.abs(q.y - p.y) > 1.6) continue;
        const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (d > t.r || !game.rules.test(t.when)) continue;
        const s = d - 0.6 * (dx * fx + dz * fz) / (d || 1); if (s < bs) { bs = s; best = t; }
      }
      if (best !== A.best) { A.best = best; game.bus.emit('act.focus', best); }
      for (let i = 0; i < zones.length; i++) {
        const z = zones[i], c = z.at, on = (z.layer || 'tonight') === L && (!z.y || (p.y >= z.y[0] && p.y <= z.y[1])) && (z.r ? Math.hypot(p.x - c[0], p.z - c[1]) < z.r : Math.abs(p.x - c[0]) < z.size[0] / 2 && Math.abs(p.z - c[1]) < z.size[1] / 2);
        if (on && !inside.has(z.id)) { if (done.has(z.id) || !game.rules.test(z.when)) continue; inside.add(z.id); if (z.once !== false) done.add(z.id); if (z.run) z.run(z); else game.rules.run(z.effects); } else if (!on && inside.has(z.id)) inside.delete(z.id);
      }
    }
  };
  return A;
}
