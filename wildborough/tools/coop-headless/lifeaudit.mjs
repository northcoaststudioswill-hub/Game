// What would you see if you stood near each resident at different hours? Clock at its real speed, everyone already where their
// timetable puts them. node --import ./reg.mjs lifeaudit.mjs [shard of]
import { start } from './common.mjs';
const S = await start({}), g = S.g, p = S.P(0), sh = +process.argv[2] || 0, of = +process.argv[3] || 1; const GEN = new Set(['gesture', 'nod', 'think', 'watch', 'shrug', 'hips', 'scan', 'stretch', 'wipe', 'tinker', 'wave', 'celebrate', 'interact']);
const wu = g.weather.update.bind(g.weather); g.weather.update = (dt) => { wu(dt); g.weather.now.rain = 0; }; g.state.day = Math.max(3, g.state.day);
const list = g.npcs.list.filter((_, i) => i % of === sh), tot = {}, wk = {}, wet = [];
for (const n of list) { const by = {};
  for (const h of [8.5, 10.5, 12.3, 14.5, 16.5, 18.6]) { g.state.hour = h; g.npcs.place(n, true); n.poi = null; n.eventDest = null; const at = { ...n.pos }; 
    for (let k = 0; k < 13; k++) { if (n.visible && n.loc === 'world' && Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) > 14) { p.teleport(n.pos.x + 9, Math.max(0.5, g.world.height(n.pos.x + 9, n.pos.z + 4)), n.pos.z + 4, 'world'); } S.step(70);
      if (n.visible && n.loc === 'world' && n.pos.y < -0.4 && !wet.includes(n.id)) wet.push(n.id);
      const a = n.anim.action, J = n.job, k2 = !n.visible ? 'indoors' : n.chatWith ? 'chatting' : J && J.phase === 'do' || a && !GEN.has(a) ? 'doing' : n.poi && n.poi.phase === 'do' ? 'resting' : n.speed > 0.3 ? 'walking' : 'standing';
      const w = n.entry[2]; (by[w] = by[w] || {})[k2] = (by[w][k2] || 0) + 1; tot[k2] = (tot[k2] || 0) + 1; if (w === 'work') wk[k2] = (wk[k2] || 0) + 1; } }
  const f = (o) => { const s = Object.values(o).reduce((a, b) => a + b, 0); return Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / s * 100).toFixed(0)}`).join(', '); };
  console.log(`${n.id.padEnd(9)} ${Object.entries(by).map(([k, v]) => `${k}: ${f(v)}`).join('  |  ')}`); }
console.log('ALL', JSON.stringify(tot), 'WORK', JSON.stringify(wk), wet.length ? 'UNDER WATER: ' + wet.join() : ''); process.exit();
