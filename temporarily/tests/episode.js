// an episode end to end: the pilot, act two with the booth, the tag and the next episode; Brick's visor; the landmarks up close
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1440, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/E-' + n + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(400); await sh('1-pilot');
await p.click('#nx'); await p.evaluate(() => { const T = __tm; T.S.jar = 500; T.placeTower('brick', 10); T.placeTower('zeke', 8); T.placeTower('june', 9); T.placeTower('gary', 11); T.ui(); });
await p.evaluate(() => { const C = __tm.CAM, P = __tm.PADS[10]; C.d = 90; C.el = .25; C.az = 1.5708; C.x = P[0] - 180; C.z = P[1] - 275; }); await p.waitForTimeout(1500); await sh('2-brick');
await p.evaluate(() => { const C = __tm.CAM; C.d = 640; C.el = .7; C.x = 0; C.z = 0; __tm.startNight(); }); await p.waitForTimeout(700); await sh('3-act-two');
await p.waitForTimeout(6500); await sh('4-booth');
const mid = await p.evaluate(() => { const T = __tm; for (let i = 0; i < 400; i++) T.step(.05); return T.R.lines; }); await p.waitForTimeout(400); await sh('5-booth-later');
await p.evaluate(() => { const T = __tm; T.FAST = true; let g = 0; while (T.S.phase === 'night' && g++ < 400) T.run(2); T.FAST = false; T.S.phase = 'night'; T.S.day--; }); await p.evaluate(() => { const T = __tm; T.S.phase = 'day'; T.S.day++; });
const ep = await p.evaluate(() => { const T = __tm, S = T.S; S.day--; S.phase = 'night'; T.R.q = []; T.R.en = []; T.step(.05); return { ep: S.ep, tag: !!document.querySelector('.boothc') }; }); await p.waitForTimeout(500); await sh('6-morning-top'); await p.evaluate(() => document.querySelector('.tc') && document.querySelector('.tc').scrollIntoView()); await p.waitForTimeout(200); await sh('7-morning-episode');
await p.evaluate(() => document.getElementById('nx').click());
const L = [['hall', 0, -40], ['stand', 0, -30], ['gas', 0, -30], ['data', 0, -30], ['drain', 0, -40], ['living', 0, -40]]; let i = 0;
for (const [id] of L) { await p.evaluate(id => { const T = __tm, B = T.B[id], C = T.CAM; C.d = 125; C.el = .26; C.x = B.x - 180; C.z = B.y - 275; C.az = T.G.b[id].rotation.y; document.getElementById('side').style.display = 'none'; }, id); await p.waitForTimeout(1100); await sh('8' + 'abcdef'[i++] + '-' + id); }
console.log(JSON.stringify({ errs, mid, ep }, null, 1)); await b.close(); })();
