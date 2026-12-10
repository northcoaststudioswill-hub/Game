// the real Mistake Bay: the new places
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); }); p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R17-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400); for (let i = 0; i < 4 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); }
const out = {};
const NEW = ['pier', 'cage', 'mall', 'studio', 'gym', 'yard', 'garden'];
out.built = await p.evaluate(NEW => { const T = __tm, S = T.S; S.jar = 5000; const res = {}; let li = 0; const free = T.LOTS.map((l, i) => i).filter(i => !S.b['L' + i] && T.lotOpen(i)); for (const k of NEW) { let ok = false; while (!ok && li < free.length) ok = T.build(k, free[li++]); res[k] = ok ? 'L' + free[li - 1] : false; } return res; }, NEW);
await p.waitForTimeout(800);
out.econ = await p.evaluate(() => __tm.economy().lines.filter(l => /ROSE|PODCAST/.test(l[0])));
out.places = await p.evaluate(() => { __tm.lotPicker(0); const b = document.getElementById('o-pl'); b.click(); return [...document.querySelectorAll('#sheet [data-k] b')].map(e => e.innerText); });
await sh('1-places'); await p.evaluate(() => document.getElementById('nx') && document.getElementById('nx').click());
// close-ups of each
for (const k of NEW) { const id = out.built[k]; if (!id) continue; await p.evaluate(id => { const T = __tm, L = T.LOTS[+id.slice(1)]; T.CAM.x = L.x - 180; T.CAM.z = L.y - 275; T.CAM.d = 220; T.CAM.el = .6; }, id); await p.waitForTimeout(2500); await sh('2-' + k); }
out.stage = await p.evaluate(() => Object.keys(__tm.STAGE).filter(k => ['pier', 'cage', 'mall', 'studio', 'gym', 'yard', 'garden'].includes(k)));
out.app = await p.evaluate(() => { const a0 = __tm.S.app; __tm.FAST = true; __tm.startNight(); for (let i = 0; i < 3000 && __tm.S.phase === 'night'; i++) __tm.step(1 / 30); return [a0, __tm.S.app, __tm.S.phase]; });
console.log(JSON.stringify({ errs, out })); await b.close(); })();
