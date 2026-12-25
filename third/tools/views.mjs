// node tools/views.mjs <prefix> <level> <q> "name:x,y,z,tx,ty,tz" ...   several still pictures from one boot. y is above the ground at x,z when written like +12
import { openGame } from './lib.mjs';
const [prefix, level, q, ...views] = process.argv.slice(2); const g = await openGame({ level, q }); await g.run(.4);
for (const v of views) { const [n, c] = v.split(':'); if (c) await g.eval(c => { const p = c.split(','), n = p.map(Number), G_ = G.world.base || (() => 0); if (p[1][0] === '+') n[1] += G_(n[0], n[2]); if (p[4][0] === '+') n[4] += G_(n[3], n[5]); G.camera.position.set(n[0], n[1], n[2]); G.camera.lookAt(n[3], n[4], n[5]); G.camera.updateMatrixWorld(); }, c); console.log(await g.shot(prefix + '-' + n)); }
console.log(JSON.stringify(await g.eval(() => ({ calls: G.renderer.info.render.calls, tris: G.renderer.info.render.triangles, errors: G.errors.slice(0, 5) })))); await g.close();
