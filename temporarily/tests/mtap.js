// on a phone: tap outside closes, skipping the meeting takes the free option
const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const ctx = await b.newContext(devices['iPhone SE']), p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.waitForTimeout(400);
const on = () => p.evaluate(() => document.getElementById('veil').classList.contains('on')), out = {};
await p.tap('#veil', { position: { x: 10, y: 10 } }); out.titleStaysAfterOutsideTap = await on();
await p.tap('#ng'); await p.tap('[data-df="1"]'); await p.tap('#nx'); out.afterIntro = await on();
await p.tap('#b-town'); out.townOpen = await on(); await p.tap('#veil', { position: { x: 10, y: 10 } }); out.townClosedByOutsideTap = !(await on());
await p.evaluate(() => { const T = __tm; T.placeTower('june', 10); T.placeTower('brick', 8); T.FORCE_EV = 'volt'; T.FAST = true; T.startNight(); let g = 0; while (T.S.phase === 'night' && g++ < 400) T.run(2); T.FAST = false; T.S.phase = 'day'; T.startNight(); T.R.q = []; T.R.en = []; T.step(.05); });
await p.waitForTimeout(300); out.morningOpen = await on(); out.label = await p.evaluate(() => document.getElementById('nx').textContent); const app0 = await p.evaluate(() => __tm.S.app);
await p.tap('#nx'); await p.waitForTimeout(300); out.morningClosed = !(await on()); out.toast = await p.evaluate(() => document.getElementById('toast').textContent); out.appDelta = await p.evaluate(() => __tm.S.app) - app0;
await p.tap('#b-mort'); await p.tap('#nx'); out.mortClosed = !(await on());
console.log(JSON.stringify({ errs, out }, null, 1)); await b.close(); })();
