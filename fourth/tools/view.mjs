// Pictures of the real town from the game camera. node tools/view.mjs <name> [q] "place,place" [sun] [seconds]   env FREE="x,y,z,tx,ty,tz" for a free camera  (Vera)
import { openGame } from './lib.mjs';
const [name, q = 'low', places = 'square', sun = '0', sec = '1.5'] = process.argv.slice(2); let i = 0;
const g = await openGame({ level: process.env.LEVEL || 'town', q, sun: +sun, w: +(process.env.W || 960), h: +(process.env.H || 540), params: process.env.DAY ? 'day=' + process.env.DAY : '' });
for (const p of places.split(',')) {
  await g.eval(([p, sec]) => { const s = G.game.level.places.find(x => x.name === p) || G.game.level.spawn; G.duo.teleport(s.pos, s.yaw || 0); G.cam.snap(); G.test.run(+sec, [{ move: { x: .4, y: .5 } }, { move: { x: -.3, y: .2 } }]); }, [p, sec]);
  if (process.env.FREE) await g.eval(f => { const [x, y, z, a, b, c] = f.split(',').map(Number); G.camera.position.set(x, y, z); G.camera.lookAt(a, b, c); G.camera.updateMatrixWorld(); }, process.env.FREE);
  await g.shot(name + '-' + i++); if (process.env.V) console.log(p, JSON.stringify(await g.eval(() => ({ ...G.art.info, programs: G.renderer.info.programs.length, errors: G.errors.slice(0, 2).map(e => e.slice(0, 300)) }))));
}
console.log(await g.eval(() => (G.game.level.places || []).map(p => p.name).join()));
await g.close();
