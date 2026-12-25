// node tools/boss-shots.mjs [q]  Pictures of the fight's key beats. (Knox)
import { openGame } from './lib.mjs';
const g = await openGame({ level: 'hermit', q: process.argv[2] || 'low' });
const until = (f, max = 20) => g.eval(([f, max]) => { const F = new Function('B', 'return ' + f); return G.test.run(max, () => { G.player.health = 4; return {}; }, 60, () => !F(G.combat.boss)); }, [f, max]);
await g.eval(() => { G.player.teleport(new G.THREE.Vector3(2, .1, 17), Math.PI); G.cam.snap(); });
await until("B.claws.some(w => w.mode === 'tell' && w.t > .6)"); await g.shot('Knox-b1-tell');
await until("B.claws.some(w => w.mode === 'stuck' && w.t > .25)"); await g.shot('Knox-b2-stomp');
await g.eval(() => { const B = G.combat.boss; const w = B.claws.find(w => w.mode === 'stuck'); w.target.onRing({}); G.player.teleport(w.pos.clone().add({ x: 0, y: 2.5, z: 1 }), Math.PI); G.player.launch(new G.THREE.Vector3(0, 12, 0)); w.jointT.onRing({}); G.test.run(.3); }); await g.shot('Knox-b3-climb');
await g.eval(() => { G.player.teleport(new G.THREE.Vector3(0, .1, 18), Math.PI); G.combat.boss._skip(2); G.cam.snap(); }); await until("B.state === 'spit' && [...G.entities].some(e => e.shot)", 40); await until('false', .5); await g.shot('Knox-b4-spit');
await g.eval(() => { const B = G.combat.boss; B._skip(3); G.player.teleport(new G.THREE.Vector3(0, 15, 1), Math.PI); for (let i = 0; i < 3 && !B.dead; i++) { B.claws[0].mode = 'tell'; B.claws[0].target.onRing({}); B.crown.onRing({}); } });
await until("B.finale?.state === 'swing' && Math.abs(B.finale.swing) > .15", 5); await until('false', .6); await g.shot('Knox-b5-inside');
await g.eval(() => G.test.run(14, () => ({ throw: Math.abs(G.combat.boss.finale.swing) < .15 }), 60, () => G.combat.boss.finale.state === 'swing')); console.log('pushes', await g.eval(() => G.combat.boss.finale.pushes)); await until('false', 1); await g.shot('Knox-b6-silence'); await until("B.finale.state === 'out'", 5); await until('false', 2); await g.shot('Knox-b7-out');
console.log(JSON.stringify(await g.eval(() => G.errors.slice(0, 4)))); await g.close();
