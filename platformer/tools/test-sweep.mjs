// Is the Hermit's sweep fair? Stand at two ranges, jump when the claw is N metres away. (Knox)
import { openGame } from './lib.mjs';
const g = await openGame({ level: 'hermit' }); await g.eval(() => { G.player.teleport(new G.THREE.Vector3(0, .1, 15), Math.PI); G.test.run(3); });
for (const r of [10, 14, 18]) { const row = []; for (const N of [3, 4, 5, 6, 7, 8, 10, 12, 14]) row.push(N + ':' + await g.eval(([r, N]) => { const B = G.combat.boss; B._skip(2); for (const e of [...G.combat.enemies]) G.combat.queue.push([...G.entities].find(x => x.ctl === e)); let hurt = 0, why = ''; const off = G.events.on('player:hurt', () => { hurt++; const w = B.claws[1]; why += ' ' + B.state + '/' + w.mode + ' t' + w.t.toFixed(2) + ' y' + G.player.pos.y.toFixed(1) + ' d' + w.pos.distanceTo(G.player.pos).toFixed(1); G.player.health = 4; });
  G.test.run(.1); G.player.teleport(new G.THREE.Vector3(0, .1, r), Math.PI); G.test.run(1.4); G.player.teleport(new G.THREE.Vector3(0, .1, r), Math.PI); hurt = 0; why = ''; B._do('sweep'); G.test.run(.02); const w = B.claws.find(w => w.sweep);
  let j = 0; G.test.run(4.2, () => ({ jump: (j ||= w.mode === 'sweep' && w.pos.distanceTo(G.player.pos) < N) }), 60, () => w.mode !== 'stuck'); off(); return hurt ? 'HIT' + why : 'ok'; }, [r, N])); console.log('range', r, row.join('  ')); }
await g.close();
