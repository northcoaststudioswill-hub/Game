// reactive episodes and settings
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R3-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400);
const out = {};
await p.evaluate(() => { const T = __tm; T.S.jar = 900; T.REG.forEach((id, i) => T.placeTower(id, i)); T.S.day = 3; });
// a night where June's stand goes dark -> the fallout
out.fall = await p.evaluate(() => { const T = __tm, S = T.S; T.startNight(); T.R.count = 20; T.R.fed = 14; T.R.dlog = [{ id: 'stand', n: "JUNE'S FARM STAND", by: '3 STRIDERS', from: 'SOUTH', cov: [] }]; T.R.q = []; T.R.en = []; T.step(.05); return { hook: S.ep.hook, title: S.ep.title, lead: S.ep.lead }; });
await p.waitForTimeout(400); await p.evaluate(() => document.getElementById('nx').click()); await p.waitForTimeout(300);
out.ep = await p.evaluate(() => { const c = [...document.querySelectorAll('.card.ep')].map(x => x.innerText.slice(0, 160)); return c; });
await p.evaluate(() => { const e = [...document.querySelectorAll('.eph')].find(x => /FALLOUT/.test(x.innerText)); if (e) e.scrollIntoView(); }); await sh('1-fallout');
// a perfect night -> victory lap, and the pay shows in the tag
out.lap = await p.evaluate(() => { const T = __tm, S = T.S; document.getElementById('nx') && document.getElementById('nx').click(); S.phase = 'day'; const j = S.jar; T.startNight(); T.R.count = 12; T.R.fed = 12; T.R.dlog = []; T.R.q = []; T.R.en = []; T.step(.05); return { hook: S.ep.hook && S.ep.hook.k, title: S.ep.title, paid: S.jar - j }; });
await p.waitForTimeout(400); out.tag = await p.evaluate(() => (document.querySelector('.goal') || {}).innerText);
await p.evaluate(() => { const n = document.getElementById('nx'); while (document.getElementById('veil').classList.contains('on') && document.getElementById('nx')) document.getElementById('nx').click(); });
// settings
await p.waitForTimeout(300); await p.click('#setb'); await p.waitForTimeout(200); await p.click('[data-s="big"]'); await p.click('[data-s="wait"]'); await p.waitForTimeout(200); await sh('2-settings');
out.set = await p.evaluate(() => ({ big: document.body.classList.contains('big'), saved: localStorage.getItem('temporarily_set') }));
await p.evaluate(() => document.getElementById('nx').click()); await p.waitForTimeout(200); await sh('3-header');
console.log(JSON.stringify({ errs, out }, null, 1)); await b.close(); })();
