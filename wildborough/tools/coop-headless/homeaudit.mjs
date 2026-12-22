// An evening indoors: go into the inn and each home and see who's there and what they do. node --import ./reg.mjs homeaudit.mjs
import { start } from './common.mjs';
const S = await start({}), g = S.g, p = S.P(0), GEN = new Set(['gesture', 'nod', 'think', 'watch', 'shrug', 'hips', 'scan', 'stretch', 'wipe']); g.weather.now.rain = 0;
for (const n of g.npcs.list) g.npcs.rec(n.id).friendship = [6, 6];
for (const [id, bid] of [['inn', 'inn'], ['res1', 'res1'], ['res2', 'res2'], ['res3', 'res3']]) for (const [d, h] of [[8, 19.6], [8, 20.6], [9, 21.5]]) {
  g.state.day = d; g.state.hour = h - 0.05; for (const q of S.g.players) if (q && q.loc !== 'world') g.interiors.exit(q); S.step(5); g.npcs.placeAll(true); S.step(2); (g.interiors.visits || (g.interiors.visits = {}))[bid] = { day: d, host: g.npcs.list.find((n) => n.def.home === bid).id };
  g.interiors.enter(p, id); g.state.hour = h; const c = {}, who = new Set(); let t = 0; for (let k = 0; k < 40; k++) { S.step(30); g.state.hour = h + k * 0.003; if (p.loc !== id) break; for (const n of g.npcs.list) if (n.inside === id) { who.add(n.id + (n.def.home === bid || n.def.work === bid ? '' : '*')); t++; const a = n.anim.action, s = n.chatWith ? 'chatting' : n.job && n.job.phase === 'do' ? n.job.s.act : a && !GEN.has(a) ? a : n.speed > 0.3 ? 'walking' : n.activity === 'sit' ? 'sitting' : 'standing'; c[s] = (c[s] || 0) + 1; } }
  console.log(`${id.padEnd(5)} ${h}  ${who.size} in (${[...who].join(' ')})  ${Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / t * 100).toFixed(0)}%`).join(', ')}`); }
console.log('* = visiting'); process.exit();
