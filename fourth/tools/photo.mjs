// The photograph as it will be kept: bots dress the two, sunset, pose, flash. node tools/photo.mjs [q] [name] [ours] [seed]  (Vera)
import { openGame } from './lib.mjs';
const [q = 'high', name = 'Vera-photo', ours = '3', seed = '4'] = process.argv.slice(2), g = await openGame({ level: 'town', q, seed: +seed, w: 1200, h: 750 });
await g.eval(n => { const S = G.loot.SMALL.map(s => s.id), O = G.loot.OURS.map(s => s.id); for (let i = 0; i < 9; i++) G.loot.give(i % 2, S[(i * 7 + 3) % S.length]); for (let i = 0; i < n; i++) G.loot.both(O[(i * 5 + +G.game.seed) % O.length]); G.test.run(.5); G.game.sun = 1; G.art.sun(1); document.getElementById('ui').style.display = 'none'; G.game.photograph(); }, +ours);
for (const [t, k] of [[1, 0], [1.9, 1], [1.2, 2]]) { await g.run(t); await g.shot(name + '-' + k); }
console.log(JSON.stringify(await g.eval(() => ({ ...G.art.info, sun: G.art.U.uSun.value.toArray().map(v => +v.toFixed(2)), cam: G.camera.position.toArray().map(v => +v.toFixed(1)), fov: G.camera.fov, errors: G.errors.slice(0, 2) })))); await g.close();
