// node tools/views.mjs <prefix> <q> "name:x,y,z,tx,ty,tz" ...   pictures from free cameras (Moss)
import { openGame } from './lib.mjs'; const [pre, q, ...v] = process.argv.slice(2), g = await openGame({ level: 'town', q, sun: process.env.SUN, seed: 7 }); await g.run(.3);
for (const s of v) { const [n, c] = s.split(':'); await g.eval(c => { const [x, y, z, a, b, d] = c.split(',').map(Number); G.camera.position.set(x, y, z); G.camera.lookAt(a, b, d); G.camera.updateMatrixWorld(); }, c); await g.shot(`${pre}-${n}`); }
console.log(JSON.stringify(await g.eval(() => ({ calls: G.renderer?.info.render.calls, tris: G.renderer?.info.render.triangles, col: G.physics.triangles, spots: G.game.level.spots.length, errors: G.errors.slice(0, 4) })))); await g.close();
