// Which prompt wins in front of each door, at every hour, on festival and normal days? Anything but the door is suspect.
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out; const P1 = S.P(0);
const doors = [...g.interactions.items.entries()].filter(([id, it]) => it.loc === 'world' && id.startsWith('door_'));
const bad = {};
const days = [g.state.day]; for (let d = g.state.day; d < g.state.day + 60 && days.length < 8; d++) if (g.festivals && g.festivals.today && (() => { const o = g.state.day; g.state.day = d; const f = g.festivals.today(); g.state.day = o; return f; })()) days.push(d);
out('days ' + days.join(','));
for (const day of days) for (const h of [7, 10, 13, 16, 19, 21.5, 23.5, 1]) {
  g.state.day = day; g.state.hour = h; S.step(20);
  for (const [id, it] of doors) {
    const q = it.pos(); if (!q) continue;
    for (const [dx, dz] of [[0, 1.2], [1.2, 0], [0, -1.2], [-1.2, 0]]) {
      S.place(0, q.x + dx, q.z + dz, Math.atan2(-dx, -dz)); S.step(1);
      const n = g.interactions.nearest(P1); if (!n) continue;
      if (n.it.id !== id) { const k = n.it.id.replace(/\d+$/, ''); const qq = typeof n.it.pos === 'function' ? n.it.pos() : n.it.pos; const d = Math.hypot(qq.x - P1.pos.x, qq.z - P1.pos.z); if (d < 0.3 || (n.it.prio || 0) >= 1) { const key = `${k} (prio ${n.it.prio}, d ${d.toFixed(1)})`; (bad[key] = bad[key] || new Set()).add(id + '@' + h); } }
    }
  }
}
for (const [k, v] of Object.entries(bad)) out(k + ': ' + [...v].slice(0, 6).join(' ') + (v.size > 6 ? ` +${v.size - 6}` : ''));
out('errors ' + (g.playtest.errors.length + S.errors.length));
process.exit(0);
