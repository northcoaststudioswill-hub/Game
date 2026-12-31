// node tools/test-boss-mash.mjs   The same question for the Hermit: what does running at it and hammering throw (and jump) get you? (Knox)
import { openGame } from './lib.mjs';
const g = await openGame({ level: 'hermit' });
for (const k of [.17, .23, .31, .4]) console.log('beat', k, JSON.stringify(await g.eval(async k => { await G.game.startLevel('hermit'); G.test.run(.1); const P = G.player, L = []; let hurts = 0, deaths = 0, t = 0; const on = [G.events.on('player:hurt', () => hurts++), G.events.on('player:death', () => deaths++), G.events.on('boss:hit', e => L.push(`${t.toFixed(0)}s p${e.phase ?? ''} ${e.by}${e.rode ? ' rode' : ''} (hurt ${hurts}, died ${deaths})`)), G.events.on('boss:phase', e => L.push(`${t.toFixed(0)}s PHASE ${e.phase}`))];
  while (t < 120 && !G.combat.boss.dead) { t += 1 / 60; const B = G.combat.boss, T = [...G.targets.list].filter(x => x.active && !x.noAim).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0], to = T ? T.pos : B.base, x = to.x - P.pos.x, z = to.z - P.pos.z, d = Math.hypot(x, z) || 1; G.test.run(1 / 60, { world: { x: x / d, z: z / d }, throw: (t % k) < 1 / 30, jump: (t % .9) < .35 }); }
  on.forEach(f => f()); return { won: G.combat.boss.dead, t: +t.toFixed(0), hurts, deaths, L }; }, k)));
await g.close();
