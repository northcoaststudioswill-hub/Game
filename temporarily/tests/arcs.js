// the season arcs sheet, a finished arc, and a second season's fresh arcs
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1440, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/A-' + n + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.click('#ng'); await p.click('[data-df="1"]'); await p.click('#nx'); await p.waitForTimeout(600);
await p.evaluate(() => { const T = __tm; T.S.jar = 2000; T.ui(); }); await p.keyboard.press('o'); await p.waitForTimeout(300); await sh('1-sheet');
const r = await p.evaluate(() => { const T = __tm, S = T.S, A = T.seasonArcs(), k = A.on[0], out = []; for (let d = 0; d < 3; d++) { out.push(T.arcBeat(k)); out.push(T.arcBeat(k)); S.day++; } T.openArcs(); return { k, out, buff: S.buff, at: A.at, cand: S.cand, cans: S.cans }; });
await p.waitForTimeout(300); await sh('2-done');
const r2 = await p.evaluate(() => { const T = __tm, S = T.S; S.day += 3; S.season = 1; T.renew(); const A = T.seasonArcs(); T.openArcs(); return { season: S.season, on: A.on, buff: S.buff, done: S.arcsDone }; }); await p.waitForTimeout(300); await sh('3-season2');
console.log(JSON.stringify({ errs, r, r2 }, null, 1)); await b.close(); })();
