// the town alive: cast idles, day chatter, cars, gulls, ducks, smoke; night searchlights and pipe steam
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/F-' + n + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction(() => window.__tm && __tm.S); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx');
await p.evaluate(() => { const T = __tm; T.S.jar = 900; [['brick', 0], ['zeke', 1], ['june', 2], ['gary', 3], ['trish', 8], ['vern', 9], ['volt', 4], ['cache', 5], ['glenn', 6]].forEach(([id, pd]) => T.placeTower(id, pd)); for (let i = 0; i < 6; i++) T.build('home', i); T.ui(); });
await p.waitForTimeout(9000); await sh('1-day');
const st = await p.evaluate(() => ({ cars: __tm.G.cars && __tm.G.cars.length, gulls: __tm.G.gulls && __tm.G.gulls.length, puffs: (__tm.G.puffs || []).length, bub: __tm.R.bub.map(b => b.who + ': ' + b.text), peds: __tm.G.peds.length }));
// close on the cast
await p.evaluate(() => { const C = __tm.CAM, P = __tm.PADS; C.d = 230; C.el = .22; C.az = 0; C.x = (P[0][0] + P[1][0]) / 2 - 180; C.z = P[0][1] - 275; }); await p.waitForTimeout(2500); await sh('2-cast-a'); await p.waitForTimeout(1600); await sh('2-cast-b');
await p.evaluate(() => { const C = __tm.CAM, P = __tm.PADS; C.x = (P[8][0] + P[9][0]) / 2 - 180; C.z = P[8][1] - 275; }); await p.waitForTimeout(2200); await sh('3-cast-c');
// follow a car
await p.evaluate(() => { const C = __tm.CAM, c = __tm.G.cars[2].m.position; C.d = 80; C.el = .9; C.x = c.x; C.z = c.z; __tm.G.cars.forEach(k => k.w = 99); }); await p.waitForTimeout(300); await sh('4-car');
await p.evaluate(() => { const C = __tm.CAM, c = __tm.G.cars[0].m.position; C.x = c.x; C.z = c.z; }); await p.waitForTimeout(300); await sh('4-van'); await p.evaluate(() => { const C = __tm.CAM, g = __tm.G.gulls[0].m.position; C.d = 120; C.el = .5; C.x = g.x; C.z = g.z; __tm.G.cars.forEach(k => k.w = 0); }); await p.waitForTimeout(200); await sh('4-gull');
// night
await p.evaluate(() => { const C = __tm.CAM; C.d = 640; C.el = .6; C.x = 0; C.z = 0; __tm.startNight(); }); await p.waitForTimeout(6000); await sh('5-night');
const st2 = await p.evaluate(() => ({ puffs: (__tm.G.puffs || []).length, search: __tm.G.search.every(g => g.visible) }));
console.log(JSON.stringify({ errs, st, st2 }, null, 1)); await b.close(); })();
