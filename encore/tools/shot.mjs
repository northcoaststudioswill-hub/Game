// node tools/shot.mjs <name> [floor 0-4 | gym | arena] [seconds] [q] [camera "x,y,z,tx,ty,tz"]
import { openGame } from './lib.mjs';
const [name, where = '0', sec = '1', q = 'low', cam] = process.argv.slice(2), n = /^\d$/.test(where);
const g = await openGame({ level: n ? 'store' : where, floor: n ? +where : null, q }); await g.run(+sec);
if (cam) await g.eval(c => { const [x, y, z, a, b, d] = c.split(',').map(Number); G.camera.position.set(x, y, z); G.camera.lookAt(a, b, d); G.camera.updateMatrixWorld(); }, cam);
console.log(await g.shot(name), JSON.stringify(await g.state()));
console.log(JSON.stringify(await g.eval(() => ({ calls: G.renderer?.info.render.calls, tris: G.renderer?.info.render.triangles, programs: G.renderer?.info.programs.length, errors: G.errors.slice(0, 5) }))));
await g.close();
