// The way down against the dragon, real inputs. node tools/test-dragon.mjs [careful|slow|careless|hopper] [startFloor] ; FILM=name EVERY=2 films it; V=1 logs
import { openGame } from './lib.mjs'; import { start, end } from './film.mjs'; import { walkDown } from './down-bot.mjs';
const [style = 'careful', from = '4', seed = '1'] = process.argv.slice(2); const g = await openGame({ level: 'store', floor: 4, phase: 'up', q: 'low', w: 640, h: 360, params: 'nocine=1' }); if (!(await g.eval(() => !!G.booted))) { console.log(await g.eval(() => G.errors)); process.exit(2); } if (process.env.FILM) await start(g);
await g.eval(([from]) => {
  for (let f = 0; f < 5; f++) G.events.emit('centre:break', { floor: f }); G.test.run(4, {}); for (const e of G.foes.encounters) e.skip?.();   const V = G.THREE.Vector3, P = G.player, f0 = +from, sp = f0 === 4 ? [0, 44.6, -23.6] : f0 === 3 ? [9, 33.1, -18] : f0 === 2 ? [-9, 22.1, 18] : f0 === 1 ? [9, 11.1, -18] : [-9, .1, 18]; P.teleport(new V(...sp), f0 % 2 ? Math.PI / 2 : -Math.PI / 2); G.game.setCheckpoint(P.pos.clone(), P.yaw); G.game.setPhase('down'); P.cup.take(); G.cam.snap();
}, [from]);
const r = await walkDown(g, { style, seed: +seed, max: +process.env.MAX || 260, log: !!process.env.V });
console.log('RESULT', style, seed, JSON.stringify(r)); if (process.env.FILM) await end(g); await g.close(); process.exit(r.finished === (style !== 'careless') ? 0 : 1);
