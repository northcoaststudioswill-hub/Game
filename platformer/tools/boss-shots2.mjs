// node tools/boss-shots2.mjs [q]  Pictures of phases 2 and 3, played by the test bot's rules. (Knox)
import { openGame } from './lib.mjs';
const g = await openGame({ level: 'hermit', q: process.argv[2] || 'low' });
const until = (f, max = 20, input) => g.eval(([f, max, input]) => { const F = new Function('B', 'P', 'return ' + f); return G.test.run(max, () => { G.player.health = 4; return input || {}; }, 60, () => !F(G.combat.boss, G.player)); }, [f, max, input]);
await g.eval(() => { G.player.teleport(new G.THREE.Vector3(2, .1, 24), Math.PI); G.cam.snap(); }); await until('B.phase === 1', 5);
await g.eval(() => { G.combat.boss._skip(2); const p = G.combat.boss.posts[0].pos.clone().multiplyScalar(1.32); G.player.teleport(p, Math.atan2(-p.x, -p.z)); G.cam.snap(); });
await until("B.state === 'cTell'", 8); await until('false', .8); await g.shot('Knox-p1'); await until("B.state === 'charge'", 4); await until('false', .3); await g.shot('Knox-p2');
await until("B.state === 'crash'", 4); await until('false', .75); await g.shot('Knox-p3'); await until("B.post?.lean > .8", 3); await until('false', .4);
await g.eval(() => { const B = G.combat.boss, o = B.post.pos.clone().sub(B.base).setY(0).normalize(), p = B.post.pos.clone().addScaledVector(o, 5); G.player.teleport(p, Math.atan2(-o.x, -o.z)); G.cam.snap(); G.test.run(.75, () => ({ world: { x: -o.x, z: -o.z }, jump: G.player.pos.y < 2.3 })); }); await g.shot('Knox-p4');
await g.eval(() => { const B = G.combat.boss; B._skip(3); const p = B.posts[1].pos.clone().setY(3); G.player.teleport(p, Math.atan2(-p.x, -p.z)); G.cam.snap(); }); await until("B.claws.some(w => w.mode === 'tell' && w.t > .6)", 12); await g.shot('Knox-p5');
await g.eval(() => { const B = G.combat.boss, w = B.claws.find(w => w.mode === 'tell'); const i = B.posts.reduce((m, q) => q.pos.distanceTo(w.mark) < m.pos.distanceTo(w.mark) ? q : m).i, p = B.posts[(i + 1) % 8].pos.clone().setY(3); G.player.teleport(p, Math.atan2(-p.x, -p.z)); G.test.run(1, {}, 60, () => w.mode !== 'stuck'); G.player.teleport(w.pos.clone().add({ x: 0, y: 1.2, z: 0 }), Math.atan2(-w.pos.x, -w.pos.z)); G.cam.snap(); });
await until("B.claws.some(w => w.mode === 'ride' && w.t > 1.6)", 5); console.log(await g.eval(() => [G.player.pos.y, G.combat.boss.crownLit, G.player.grounded, G.player.aimTarget === G.combat.boss.crown])); await g.shot('Knox-p6');
console.log(JSON.stringify(await g.eval(() => G.errors.slice(0, 4))), JSON.stringify(await g.eval(() => [G.renderer.info.render.calls, G.renderer.info.render.triangles, G.art.info]))); await g.close();
