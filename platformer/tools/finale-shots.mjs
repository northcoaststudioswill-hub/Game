// The cathedral's end: ring, fall, eyes. (Knox)
import { openGame } from './lib.mjs';
const g = await openGame({ level: 'cathedral', q: process.argv[2] || 'high' });
await g.eval(() => { const v = (x, y, z) => new G.THREE.Vector3(x, y, z); G.player.teleport(v(10, 86.1, -73), Math.PI); G.combat.flood.start(); G.combat.flood._set(79); G.test.run(.4); const E = [...G.entities].find(e => 'stage' in e && e.target); window.E = E; });
await g.shot('Knox-f0'); await g.eval(() => { G.player.teleport(new G.THREE.Vector3(4, 93, -70)); E.target.onRing({}); G.test.run(.5); }); await g.shot('Knox-f1');
await g.eval(() => { G.test.run(4, {}, 60, () => E.stage < 2); G.test.run(.75); }); await g.shot('Knox-f2'); await g.eval(() => G.test.run(.75)); await g.shot('Knox-f3');
await g.eval(() => { G.test.run(5, {}, 60, () => E.stage < 4); G.test.run(1); }); await g.shot('Knox-f4'); await g.eval(() => G.test.run(1.6)); await g.shot('Knox-f5');
console.log(await g.eval(() => [E.stage, ...G.errors.slice(0, 4)])); await g.close();
