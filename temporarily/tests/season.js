// the time-slot picker, winning the finale, and renewing for season 2
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1440, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/S-' + n + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.click('#ng'); await p.waitForTimeout(300); await sh('1-slots');
await p.click('[data-df="2"]'); await p.waitForTimeout(300); const jar = await p.evaluate(() => __tm.S.jar); await p.click('#nx');
await p.evaluate(() => { const T = __tm, S = T.S; S.day = S.domeDay - 1; S.jar = 900; ['june', 'trish', 'brick', 'gary', 'zeke', 'cache'].forEach((id, i) => T.placeTower(id, [10, 11, 8, 9, 2, 3][i])); });
await p.evaluate(() => { const T = __tm; T.FAST = true; T.startNight(); T.R.q = []; T.R.en = []; T.step(.05); let g = 0; T.startNight(); T.R.q = []; T.R.en = []; T.FAST = false; T.step(.05); }); await p.waitForTimeout(800); await sh('2-finale');
await p.click('#renew').catch(e => errs.push('no renew button: ' + e.message)); await p.waitForTimeout(800); await sh('3-renewed'); await p.click('#nx'); await p.waitForTimeout(1200); await sh('4-season2');
console.log(JSON.stringify({ errs, jar, s: await p.evaluate(() => ({ season: __tm.S.season, day: __tm.S.day, dome: __tm.S.domeDay, cand: __tm.S.cand, over: __tm.S.over })) })); await b.close(); })();
