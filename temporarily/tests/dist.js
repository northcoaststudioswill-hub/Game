// screenshots of the bigger bay and opening a district
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1440, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/D-' + n + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.click('#ng'); await p.click('[data-df="1"]'); await p.click('#nx'); await p.waitForTimeout(1200); await sh('1-bay');
const hub = await p.evaluate(() => { const T = __tm, S = T.S; S.jar = 400; const f = () => T.LOTS.map((l, i) => i).filter(i => !S.b['L' + i] && T.lotOpen(i)); f().slice(0, 9).forEach((i, n) => T.build(n % 3 ? 'home' : 'diner', i)); Object.values(S.b).forEach(b => { if (b.kind === 'home') b.occ = 5; }); T.ui(); return T.DIST.W.hub; });
await p.keyboard.press('h'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-d]').scrollIntoView()); await sh('2-expand');
await p.click('[data-d=W]'); await p.waitForTimeout(400); await p.evaluate(() => { const C = __tm.CAM; C.d = 520; C.el = .7; }); await p.waitForTimeout(1500); await sh('3-west');
console.log(JSON.stringify({ errs, dist: await p.evaluate(() => __tm.S.dist) })); await b.close(); })();
