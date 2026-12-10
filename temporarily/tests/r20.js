// tonight's plan on the map, and the camera
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); }); p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R20-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400); for (let i = 0; i < 4 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); }
const out = {};
for (let i = 0; i < 4 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); }
await p.waitForTimeout(800);
out.plan0 = await p.evaluate(() => (__tm.tonightPlan() || []).map(r => [r.pipe, r.target, Math.round(r.cov * 100), r.segs.length]));
out.coach0 = await p.evaluate(() => document.getElementById('coach').innerText);
await sh('1-plan-empty');
// post two cast along the path and look again
out.post = await p.evaluate(() => { const T = __tm, S = T.S, P = T.tonightPlan()[0]; S.jar = 500; const mid = P.segs[Math.floor(P.segs.length * .6)][0]; const pads = T.padList().sort((a, b) => Math.hypot(T.PADS[a][0] - mid[0], T.PADS[a][1] - mid[1]) - Math.hypot(T.PADS[b][0] - mid[0], T.PADS[b][1] - mid[1])); return [T.placeTower('june', pads[0]), T.placeTower('zeke', pads[1])]; });
await p.waitForTimeout(400);
out.plan1 = await p.evaluate(() => (__tm.tonightPlan() || []).map(r => [r.pipe, r.target, Math.round(r.cov * 100)]));
out.coach1 = await p.evaluate(() => document.getElementById('coach').innerText);
await sh('2-plan-covered');
// camera buttons
const d0 = await p.evaluate(() => __tm.CAM.d); await p.click('#camb [data-cam="in"]'); await p.waitForTimeout(1200); const d1 = await p.evaluate(() => __tm.CAM.d);
await p.click('#camb [data-cam="r"]'); await p.waitForTimeout(1200); const az = await p.evaluate(() => __tm.CAM.az);
await p.click('#camb [data-cam="home"]'); await p.waitForTimeout(300); out.cam = { d0: Math.round(d0), d1: Math.round(d1), az: +az.toFixed(2), home: await p.evaluate(() => [Math.round(__tm.CAM.d), +__tm.CAM.az.toFixed(2)]) };
// double-click town hall to focus on it
const hs = await p.evaluate(() => __tm.screenAt(__tm.B.hall.x, __tm.B.hall.y)); await p.mouse.dblclick(hs[0], hs[1]); await p.waitForTimeout(200); out.dbl = await p.evaluate(() => __tm.CAMT); await p.keyboard.press('Escape'); await p.evaluate(() => document.getElementById('nx') && document.getElementById('nx').click());
await p.waitForTimeout(1500);
// start the night: the camera glides to the action
await p.evaluate(() => __tm.defaultCam && __tm.defaultCam()); out.night = await p.evaluate(() => { __tm.startNight(); return __tm.CAMT; }); await p.waitForTimeout(2500); await sh('3-night-framed');
console.log(JSON.stringify({ errs, out })); await b.close(); })();
