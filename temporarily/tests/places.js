// screenshots of the one-of-a-kind places, a night with Gary, and the morning paper
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1440, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/P-' + n + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.click('#ng'); await p.click('[data-df="1"]'); await p.click('#nx'); await p.waitForTimeout(600);
await p.evaluate(() => { const T = __tm, S = T.S; S.jar = 2000; const f = () => T.LOTS.map((l, i) => i).filter(i => !S.b['L' + i] && T.lotOpen(i)); const near = (x, y) => f().sort((a, b) => Math.hypot(T.LOTS[a].x - x, T.LOTS[a].y - y) - Math.hypot(T.LOTS[b].x - x, T.LOTS[b].y - y))[0];
  [['gutter', 130, 330], ['tide', 230, 330], ['lucky', 240, 220], ['church', 120, 220], ['hoa', 230, 380], ['six', 130, 380]].forEach(([k, x, y]) => T.build(k, near(x, y))); T.placeTower('gary', 10); T.placeTower('brick', 11); T.placeTower('june', 8); S.jar = 300; T.ui(); });
await p.keyboard.press('8'); await p.waitForTimeout(300); await sh('1-places-sheet'); await p.keyboard.press('Escape'); await p.click('#nx').catch(() => {});
await p.evaluate(() => { const C = __tm.CAM; C.d = 330; C.el = .62; C.az = 1.1; C.z = 20; C.x = 0; }); await p.waitForTimeout(1800); await sh('2-places');
const said = await p.evaluate(() => { const T = __tm, out = []; T.S.day = 3; T.startNight(); for (let i = 0; i < 900; i++) { T.step(.05); } return T.S.stats.gary || 0; });
await p.evaluate(() => { const C = __tm.CAM; C.d = 360; C.el = .7; }); await p.waitForTimeout(800); await sh('3-night');
await p.evaluate(() => { const T = __tm; T.FAST = true; let g = 0; while (T.S.phase === 'night' && !T.S.over && g++ < 300) T.run(2); T.FAST = false; T.S.phase = 'night'; T.S.day--; }); await p.evaluate(() => { const T = __tm; T.S.phase = 'day'; T.S.day++; T.startNight(); T.R.q = []; T.R.en = []; T.step(.05); }); await p.waitForTimeout(800); await sh('4-morning');
console.log(JSON.stringify({ errs, gary: said, econ: await p.evaluate(() => __tm.economy().lines) })); await b.close(); })();
