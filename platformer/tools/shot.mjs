// node tools/shot.mjs <name> <level> [seconds] [q] [camera "x,y,z,tx,ty,tz"]
import { openGame } from './lib.mjs';
const [name, level = 'mesas', sec = '1', q = 'low', cam] = process.argv.slice(2);
const g = await openGame({ level, q }); await g.run(+sec);
if (cam) await g.eval(c => { const [x, y, z, a, b, d] = c.split(',').map(Number); G.camera.position.set(x, y, z); G.camera.lookAt(a, b, d); G.camera.updateMatrixWorld(); }, cam);
console.log(await g.shot(name), JSON.stringify(await g.state()));
console.log(JSON.stringify(await g.eval(() => ({ calls: G.renderer?.info.render.calls, tris: G.renderer?.info.render.triangles, errors: G.errors.slice(0, 5) }))));
await g.close();
