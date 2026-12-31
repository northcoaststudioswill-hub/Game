/* TALK: "Where am I going?" She cannot see him, so he says where he is and which way he is looking, and she works it out from that.
   content/places/<map>.json has the names of places as he would say them, and her answers. */
export function makeWhere(game) {
  const { content, world, player } = game, D = Math.PI * 2;
  const inBox = (b, x, y, z) => x >= b.x[0] && x <= b.x[1] && z >= b.z[0] && z <= b.z[1] && y >= b.y[0] && y <= b.y[1];
  const W = {
    list: () => world.map && content.places && content.places[world.map.id] || null,
    /* some places nobody speaks in */
    hush() { const L = W.list(), b = player.body; if (!L) return false; for (let i = 0; i < L.hush.length; i++) if (inBox(L.hush[i], b.x, b.y, b.z)) return true; return false; },
    here() { const L = W.list(), b = player.body; let best = null, bd = 1e9; for (const p of L.places) { const d = Math.hypot(p.at[0] - b.x, (p.at[1] - b.y) * 1.6, p.at[2] - b.z) / (p.r || 4); if (d < 1 && d < bd) { bd = d; best = p; } } return best || L.nowhere; },
    facing() { const L = W.list(), a = ((player.body.yaw % D) + D) % D, k = Math.round(a / (Math.PI / 2)) % 4; return L.facing[k]; },
    /* ahead, behind, left, right, up, down or here; near or far */
    way(m) {
      const b = player.body, dx = m.x - b.x, dz = m.z - b.z, d = Math.hypot(dx, dz), dy = m.y - b.y; if (d < 2.6 && Math.abs(dy) < 1.5) return 'here'; if (dy > 1.6) return 'up'; if (dy < -1.6) return 'down';
      let a = Math.atan2(dx, dz) - b.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const side = Math.abs(a) < 0.75 ? 'ahead' : Math.abs(a) > 2.3 ? 'behind' : a > 0 ? 'left' : 'right'; return side + (d < 14 ? '_near' : '_far');
    },
    /* a small conversation, made on the spot */
    talk() {
      const s = game.flow.goal(), L = W.list(); if (!s || !L) return null; const lines = [{ who: 'dez', say: L.ask.say, voice: L.ask.voice }, { who: 'nell', say: s.goal, voice: 'nell_goal_' + s.id }];
      if (s.at && world.marks()[s.at] && !W.hush()) { const p = W.here(), f = W.facing(), w = L.ways[W.way(world.mark(s.at))]; lines.push({ who: 'dez', say: `${p.say}${f.say}`, voice: p.voice + '+' + f.voice }, { who: 'nell', say: w.say, voice: w.voice }); }
      return { id: 'nell_where', radio: true, who: ['dez', 'nell'], start: 'a', nodes: { a: { lines, end: true } } };
    }
  };
  return W;
}
