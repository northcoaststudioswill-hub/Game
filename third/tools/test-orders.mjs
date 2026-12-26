// node tools/test-orders.mjs   All six orders of the three walkers. The falls are triggered by script, the ways between them are skated. (Moss)
import { openGame } from './lib.mjs'; const N = ['table', 'heron', 'rib'], P6 = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]; let bad = 0;
for (const o of P6) {
  const g = await openGame({ level: 'plain', q: 'low', params: 'nofoes=1' });
  const r = await g.eval(async o => {
    const L = [], V = G.THREE.Vector3, P = G.player, last = []; G.events.on('last', e => last.push(e.step)); let dead = 0; G.events.on('hunter:touch', () => dead++);
    for (const i of o) { const S = G.foes.walkers[i]; let t = 0, best = 1e9, stuck = 0; const q = new V();
      while (t < 90) { q.copy(S.W.pos); const d = Math.hypot(q.x - P.pos.x, q.z - P.pos.z); best = Math.min(best, d); if (d < 45) break; stuck = P.speed < 1.5 ? stuck + 1 : 0; const a = Math.atan2(q.x - P.pos.x, q.z - P.pos.z) + (stuck > 6 ? 1.6 : 0); G.test.run(.25, { world: { x: Math.sin(a), z: Math.cos(a) }, lift: true, jump: stuck > 3 && stuck % 2 === 0 }); t += .25; }
      S.phase = 'down'; S.down = true; S.W.lie(false); S.gone?.(); G.game.down(S.name);   // what walkers.js finish() does at the end of a real fight
      G.test.run(16, { world: { x: 0, z: 0 } }); const w = G.world.base(P.pos.x, P.pos.z); L.push({ n: S.name, way: +t.toFixed(0), near: +best.toFixed(0), down: S.down, sun: +G.game.sun.toFixed(2), y: +(P.pos.y - w).toFixed(1) }); }
    for (let k = 0; k < 40 && !last.length; k++) G.test.run(1, { world: { x: Math.sin(k), z: Math.cos(k) } }); return { L, stats: G.game.stats.walkers, state: G.game.state, last, touches: dead, errors: G.errors.slice(0, 2) };
  }, o);
  r.L.forEach((l, k) => { l.want = +(1 - .3 * (k + 1)).toFixed(2); });
  const good = r.stats.length === 3 && r.L.every(l => l.down && l.near < 46 && l.sun === l.want) && r.last.length > 0 && !r.errors.length; if (!good) bad++; console.log(good ? 'ok  ' : 'FAIL', o.map(i => N[i]).join(' > '), JSON.stringify(r)); await g.close();
}
console.log('ORDERS', bad ? bad + ' bad' : 'all six ok'); process.exit(bad ? 1 : 0);
