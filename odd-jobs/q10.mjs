import { makeEnv, loadGame } from './dom.mjs';
const env = makeEnv({}); const oj = loadGame(env, '/home/user/oddjobs/index.html');
env.frames(5); env.el('tNew').onclick(); oj.skipTalk(); env.frames(60);
const O = env.g.window.__oj, Z = env.g.window.__oj10;
const blk = (x, z, p) => O.COLL.some(b => x > b.x0 - p && x < b.x1 + p && z > b.z0 - p && z < b.z1 + p);
for (const w of Z.WASH10) { const pts = []; for (let t = -12; t <= 12; t += 2) pts.push(w.along === 'x' ? [w.x + t, w.z] : [w.x, w.z + t]); console.log(w.id, 'lane blocked', pts.filter(([x, z]) => blk(x, z, 1)).length, 'props near', O.world ? 'ok' : ''); }
for (const p of Z.G10.parked) console.log(p.H.id, p.c.x.toFixed(1), p.c.z.toFixed(1), 'blocked', blk(p.c.x, p.c.z, 1.5), 'open dirs', [0, 1, 2, 3].filter(k => !blk(p.c.x + [8, -8, 0, 0][k], p.c.z + [0, 0, 8, -8][k], 1.5)).length);
