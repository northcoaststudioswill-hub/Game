// close-ups of the cast cutouts, by day and at night mid-fight
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1440, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/C-' + n + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.click('#ng'); await p.click('[data-df="1"]'); await p.click('#nx'); await p.waitForTimeout(400);
await p.evaluate(() => { const T = __tm, S = T.S; S.jar = 3000; [['zeke', 8], ['june', 9], ['brick', 10], ['gary', 11], ['cache', 6], ['glenn', 7], ['trish', 2], ['vern', 3], ['volt', 4], ['rhett', 5]].forEach(([id, pad]) => T.placeTower(id, pad)); T.ui(); });
await p.evaluate(() => { const C = __tm.CAM; C.d = 250; C.el = .32; C.az = 1.5708; C.x = 0; C.z = -40; }); await p.waitForTimeout(2500); await sh('1-day');
await p.evaluate(() => { const C = __tm.CAM; C.d = 200; C.el = .3; C.az = 1.5708; C.x = 0; C.z = 30; }); await p.waitForTimeout(1500); await sh('2-close');
await p.evaluate(() => { const T = __tm; T.S.day = 3; T.startNight(); for (let i = 0; i < 260; i++) T.step(.05); const C = T.CAM; C.d = 330; C.el = .5; C.az = 1.5708; C.z = 30; C.x = 0; }); await p.waitForTimeout(7000); await sh('3-night');
console.log(JSON.stringify({ errs })); await b.close(); })();
