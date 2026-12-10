// the set dressing: an overview by day, close-ups of each prop, the statue and the sticker, the barrel fire at night
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1440, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/W-' + n + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.click('#ng'); await p.click('[data-df="1"]'); await p.click('#nx'); await p.waitForTimeout(600);
await p.evaluate(() => { const T = __tm; T.S.statue = 1; T.S.sticker = 1; for (const k of ['S', 'E', 'W', 'N']) T.S.dist[k] = 1; T.ui(); document.getElementById('side').style.display = 'none'; });
await p.waitForTimeout(1500); await sh('0-overview');
const at = await p.evaluate(() => __tm.G.decoAt.map(q => q.map(Math.round))); console.error(JSON.stringify(at));
const names = ['temp1', 'temp2', 'temp3', 'yukon', 'chalk', 'zj', 'garden', 'beefhouse', 'ring', 'tower', 'podium', 'crate', 'fire', 'pond', 'dale', 'statue'];
for (let i = 0; i < at.length; i++) { await p.evaluate(L => { const C = __tm.CAM; C.d = names_d(L); C.el = .42; C.az = 1.5708; C.x = L[0] - 180; C.z = L[1] - 275; function names_d() { return 95; } }, at[i]); await p.waitForTimeout(900); await sh((i + 1 < 10 ? '0' : '') + (i + 1) + '-' + names[i]); }
await p.evaluate(() => { const C = __tm.CAM; C.d = 700; C.el = .5; C.az = 1.5708; C.x = 0; C.z = -60; }); await p.waitForTimeout(900); await sh('20-sticker');
await p.evaluate(() => { const T = __tm; T.S.day = 3; T.startNight(); const C = T.CAM; C.d = 140; C.el = .4; C.x = -180; C.z = 115; }); await p.waitForTimeout(7000); await sh('21-fire-night');
console.log(JSON.stringify({ errs, n: at.length })); await b.close(); })();
