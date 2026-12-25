// node tools/look.mjs <Name> <level|place> <q> <sec> "x,y,z,tx,ty,tz" ...   several pictures from one load; "p:" = relative to her, "game" = game camera. PRE='js' runs first, W/H size, PARAMS
import { openGame } from './lib.mjs';
const [name, where = 'plain', q = 'low', sec = '0.3', ...cams] = process.argv.slice(2), lvl = /^(plain|gym)$/.test(where);
const g = await openGame({ level: lvl ? where : 'plain', at: lvl ? null : where, q, w: +(process.env.W || 960), h: +(process.env.H || 540), params: process.env.PARAMS || '' }); const err = await g.eval(() => G.errors.slice(0, 6)); if (err.length) console.log('ERR', err.join('\n').slice(0, 3000));
if (process.env.PRE) console.log('PRE', JSON.stringify(await g.eval(process.env.PRE))); await g.run(+sec); let i = 0;
for (const c of cams.length ? cams : ['game']) { if (c !== 'game') await g.eval(c => { const rel = c.startsWith('p:'), v = c.replace('p:', '').split(',').map(Number), o = rel ? G.player.pos : { x: 0, y: 0, z: 0 }; G.camera.position.set(v[0] + o.x, v[1] + o.y, v[2] + o.z); G.camera.lookAt(v[3] + o.x, v[4] + o.y, v[5] + o.z); G.camera.updateMatrixWorld(); }, c); console.log(await g.shot(`${name}-${i++}`), JSON.stringify(await g.eval(() => G.art.info))); }
console.log(JSON.stringify(await g.state()), (await g.eval(() => G.errors.slice(0, 4))).join('\n').slice(0, 2500)); await g.close();
