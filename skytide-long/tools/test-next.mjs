// After a great bell, the next place must start at its own spawn (Echo's bug #159). node tools/test-next.mjs
import { openGame } from './lib.mjs';
const g = await openGame({ level: 'mesas', w: 320, h: 180 }); let bad = 0;
for (const [from, to] of [['mesas', 'wrecks'], ['wrecks', 'deep'], ['deep', 'cathedral'], ['mesas', 'hermit']]) {
  const r = await g.eval(async ([from, to]) => { await G.game.startLevel(from); G.test.run(.2, {}); const t = [...G.targets.list].filter(t => t.kind === 'bell' && !t.noAim).at(-1); t.onRing({ pos: t.pos, dir: new G.THREE.Vector3(0, 0, -1), kind: 'zip', chain: 1, power: 1, radius: 5, target: t }); G.test.run(4.5, {}); const was = G.game.state + '/' + G.cam.cinematic; const at = G.player.pos.clone(); const l = await G.game.startLevel(to); G.test.run(.1, {}); return { was, off: G.player.pos.distanceTo(l.spawn.pos), old: at.distanceTo(l.spawn.pos), st: G.player.state, cine: G.cam.cinematic }; }, [from, to]);
  const ok = r.off < 3 && r.was === 'clear/finish'; bad += !ok; console.log(`${ok ? 'PASS' : 'FAIL'}  ${from} -> ${to}: ${r.off.toFixed(1)} m from spawn (bell was ${r.old.toFixed(0)} m away), before: ${r.was}, now ${r.st}`);
}
console.log(await g.eval(() => G.errors.slice(0, 3))); await g.close(); process.exit(bad ? 1 : 0);
