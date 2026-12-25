// node tools/shot.mjs <name> [plain|gym|place name] [seconds] [q] [camera "x,y,z,tx,ty,tz"]   skates forward for the given time first
import { openGame } from './lib.mjs';
const [name, where = 'plain', sec = '1', q = 'low', cam] = process.argv.slice(2), lvl = /^(plain|gym)$/.test(where);
const g = await openGame({ level: lvl ? where : 'plain', at: lvl ? null : where, q }); await g.run(+sec, { move: { x: 0, y: 1 } });
if (cam) await g.eval(c => { const [x, y, z, a, b, d] = c.split(',').map(Number); G.camera.position.set(x, y, z); G.camera.lookAt(a, b, d); G.camera.updateMatrixWorld(); }, cam);
console.log(await g.shot(name), JSON.stringify(await g.state()));
console.log(JSON.stringify(await g.eval(() => ({ calls: G.renderer?.info.render.calls, tris: G.renderer?.info.render.triangles, programs: G.renderer?.info.programs.length, errors: G.errors.slice(0, 5) })))); await g.close();
