// node tools/views.mjs <prefix> <level> <q> "name:x,y,z,tx,ty,tz" ...   several still pictures from one boot
import { openGame } from './lib.mjs';
const [prefix, level, q, ...views] = process.argv.slice(2); const g = await openGame({ level, q, floor: +(process.env.FLOOR || 0), phase: process.env.PHASE || 'up' }); await g.run(.6);
for (const v of views) { const [n, c] = v.split(':'); if (c) await g.eval(c => { const [x, y, z, a, b, d] = c.split(',').map(Number); G.camera.position.set(x, y, z); G.camera.lookAt(a, b, d); G.camera.updateMatrixWorld(); }, c); console.log(await g.shot(prefix + '-' + n)); }
console.log(JSON.stringify(await g.eval(() => ({ calls: G.renderer.info.render.calls, tris: G.renderer.info.render.triangles, errors: G.errors.slice(0, 6) })))); await g.close();
