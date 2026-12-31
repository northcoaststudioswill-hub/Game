import { openGame } from './lib.mjs'; import fs from 'fs'; const out = process.argv[2]; const g = await openGame({ level: 'wrecks', q: 'medium', w: 960, h: 540 });
const names = []; for (const [n, wait] of [['down', .3], ['leaves', 1.3], ['mid', 2.0]]) { await g.eval(async w => { const P = G.player; if (w === .3) { P.teleport(new G.THREE.Vector3(80, 45.8, 3.4), 0); G.cam.snap?.(); } G.test.run(w, {}); }, wait); names.push(n); await g.page.evaluate(() => G.test.draw()); await g.page.screenshot({ path: `${out}-${n}.png` }); }
await g.close(); process.exit(0);
