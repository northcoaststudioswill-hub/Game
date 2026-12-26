// node tools/shot.mjs <name> [town|gym|place] [seconds] [q] [camera "x,y,z,tx,ty,tz"]   player 1 plants while player 2 runs round
import { openGame } from './lib.mjs';
const [name, where = 'town', sec = '1', q = 'low', cam] = process.argv.slice(2), lvl = /^(town|gym)$/.test(where);
const g = await openGame({ level: lvl ? where : 'town', at: lvl ? null : where, q, seed: 7 }); await g.run(.3, [{}, { move: { x: 1, y: 0 } }]); await g.run(+sec, [{ hold: true }, { move: { x: .4, y: 1 } }]);
if (cam) await g.eval(c => { const [x, y, z, a, b, d] = c.split(',').map(Number); G.camera.position.set(x, y, z); G.camera.lookAt(a, b, d); G.camera.updateMatrixWorld(); }, cam);
console.log(await g.shot(name), JSON.stringify(await g.state()));
console.log(JSON.stringify(await g.eval(() => ({ calls: G.renderer?.info.render.calls, tris: G.renderer?.info.render.triangles, programs: G.renderer?.info.programs.length, errors: G.errors.slice(0, 5) })))); await g.close();
