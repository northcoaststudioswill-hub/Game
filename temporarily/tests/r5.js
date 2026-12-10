// night resume after reload, late upgrades, hints, dark feedback, colour-blind markers, portraits, low graphics
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R5-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400);
const out = {}; await p.evaluate(() => { window.__noAutoQ = 1; });
// portraits in the CAST bar
await p.evaluate(() => { __tm.setMode('cast'); }); await p.waitForTimeout(400); out.portraits = await p.evaluate(() => document.querySelectorAll('#chips img.pt').length); await sh('1-cast-bar');
// a night, saved partway, survives a reload
out.before = await p.evaluate(() => { const T = __tm, S = T.S; S.jar = 400; T.placeTower('june', 10); T.placeTower('trish', 8); T.placeTower('brick', 9); S.day = 3; T.startNight(); for (let i = 0; i < 400; i++) T.step(.05); return { t: +T.R.t.toFixed(1), en: T.R.en.length, q: T.R.q.length, fed: T.R.fed || 0, saved: !!localStorage.getItem('temporarily_tdR') }; });
await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.waitForTimeout(300); out.ctLabel = await p.evaluate(() => (document.getElementById('ct') || {}).innerText);
await p.click('#ct'); await p.waitForTimeout(400); await sh('2-were-back');
out.after = await p.evaluate(() => { const T = __tm, S = T.S; return { phase: S.phase, t: +T.R.t.toFixed(1), en: T.R.en.length, q: T.R.q.length, fed: T.R.fed || 0, sheet: document.querySelector('#sheet h2').innerText }; });
out.finish = await p.evaluate(() => { const T = __tm, S = T.S; document.getElementById('nx').click(); T.FAST = true; let g = 0; while (S.phase === 'night' && !S.over && g++ < 400) T.run(1); T.FAST = false; return { phase: S.phase, day: S.day, over: S.over, tdR: localStorage.getItem('temporarily_tdR') }; });
await p.evaluate(() => { const n = document.getElementById('nx'); n && n.click(); });
// late upgrades in the Jar
out.jar = await p.evaluate(() => { const T = __tm, S = T.S; S.phase = 'day'; S.over = null; S.day = 6; S.jar = 900; const t = S.towers[0], a = T.stats(t); const r = ['mics', 'cater', 'writers'].map(id => T.buyJar(id)); const z = T.stats(t); return { bought: r, up: S.up, dmg: [+a.dmg.toFixed(2), +z.dmg.toFixed(2)], rate: [+a.rate.toFixed(2), +z.rate.toFixed(2)] }; });
// hint for a bit
out.hint = await p.evaluate(() => { const T = __tm, S = T.S; S.towers[0].lvl = 3; S.jar = 900; T.ui(); return document.getElementById('coach').innerText; });
// colour-blind markers + mood map
await p.evaluate(() => { const T = __tm; T.SET.cb = 1; T.setMode('build'); T.moodMap = true; T.ui(); }); await p.waitForTimeout(600); await sh('3-cb-moodmap');
// a landmark goes dark at night: flash + shake
await p.evaluate(() => { const T = __tm; T.moodMap = false; T.startNight(); T.goDark('gas'); }); await p.waitForTimeout(120); await sh('4-dark-flash');
out.flash = await p.evaluate(() => ({ flash: __tm.R.flash, shake: __tm.R.shake }));
// low graphics
await p.evaluate(() => { const T = __tm; T.SET.lo = 1; T.setApply(); }); await p.waitForTimeout(600); await sh('5-low');
console.log(JSON.stringify({ errs, out }, null, 1)); await b.close(); })();
