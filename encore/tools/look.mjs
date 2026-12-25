// node tools/look.mjs <Name> <level> <q> <sec> "x,y,z,tx,ty,tz" ["..."]   several pictures from one page load; "p:dx,dy,dz,tx,ty,tz" = relative to the player; "game" = game camera
import { openGame } from './lib.mjs'; import fs from 'fs';
const [name, level = '0', q = 'low', sec = '0.2', ...cams] = process.argv.slice(2);
const g = await openGame({ level: /^\d$/.test(level) ? 'store' : level, floor: /^\d$/.test(level) ? +level : null, phase: process.env.PHASE, q, params: process.env.PARAMS || '', stub: process.env.GAL ? { 'world/index.js': fs.readFileSync(process.env.GAL, 'utf8') } : process.env.STUB ? { 'stock/index.js': `export default function create(G) { const push = new G.THREE.Vector3(); return { add() { }, collide() { push.set(0, 0, 0); return { push, broke: 0, value: 0, blocked: false, clonk: false }; }, blast() { return { broke: 0, value: 0 }; }, litterAt() { return 0; }, state() { return null; }, restore() { } }; }` } : {}, w: +(process.env.W || 960), h: +(process.env.H || 540) }); const err = await g.eval(() => G.errors.slice(0, 6)); if (err.length) console.log('ERR', err.join('\n').slice(0, 3000));
if (await g.eval(() => !!G.game)) {
  await g.run(+sec); let i = 0; if (process.env.TP) { await g.eval(v => { const [x, y, z] = v.split(',').map(Number); G.player.teleport(new G.THREE.Vector3(x, y, z), Math.PI); }, process.env.TP); await g.run(.4); }
  if (process.env.PRE) console.log('PRE', JSON.stringify(await g.eval(process.env.PRE)));
  for (const c of cams.length ? cams : ['game']) {
    if (c !== 'game') await g.eval(c => { const rel = c.startsWith('p:'), v = c.replace('p:', '').split(',').map(Number), o = rel ? G.player.pos : { x: 0, y: 0, z: 0 }; G.camera.position.set(v[0] + o.x, v[1] + o.y, v[2] + o.z); G.camera.lookAt(v[3] + o.x, v[4] + o.y, v[5] + o.z); G.camera.updateMatrixWorld(); }, c);
    console.log(await g.shot(`${name}-${i++}`), JSON.stringify(await g.eval(() => G.art.info)));
  }
  console.log(JSON.stringify(await g.state()), (await g.eval(() => G.errors.slice(0, 4))).join('\n').slice(0, 2500));
}
await g.close();
