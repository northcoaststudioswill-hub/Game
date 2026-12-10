// tutorial, TONIGHT preview, the night report, Triston, the headliner, playtest notes
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/N-' + n + '.png' }); const tut = () => p.evaluate(() => document.getElementById('tut').classList.contains('on') ? document.getElementById('tut').innerText.replace(/\n/g, ' | ') : '(hidden)');
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400);
const T = []; T.push(await tut()); await sh('1-tut');
await p.click('[data-mode="cast"]'); await p.waitForTimeout(300); T.push(await tut());
await p.evaluate(() => { __tm.placeTower('brick', 0); __tm.ui(); }); await p.waitForTimeout(300); T.push(await tut());
await p.evaluate(() => { __tm.S.jar += 200; __tm.build('home', 3); __tm.build('home', 4); __tm.ui(); }); await p.waitForTimeout(300); T.push(await tut()); await sh('2-tonight');
const ton = await p.evaluate(() => document.getElementById('tonight').innerText);
await p.waitForTimeout(7600); T.push(await tut());
await p.evaluate(() => __tm.startNight()); await p.waitForTimeout(500); T.push(await tut()); await sh('3-tut-night');
// run the night through and read the report
await p.evaluate(() => { const T = __tm; T.FAST = true; let g = 0; while (T.S.phase === 'night' && g++ < 400) T.run(2); T.FAST = false; }); const nightOver = await p.evaluate(() => __tm.S.phase);
await p.evaluate(() => { const T = __tm, S = T.S; S.day--; S.phase = 'night'; T.R.q = []; T.R.en = []; T.R.count = 30; T.R.fed = 27; T.R.dlog = [{ id: 'L3', n: 'HOUSE ON LOT 3', by: '3 STRIDERS', from: 'EAST', cov: [] }, { id: 'gas', n: 'THE GAS-N-GO', by: '2 PICCOLINGS', from: 'SOUTH', cov: ['BRICK'], can: true }]; T.step(.05); }); await p.waitForTimeout(400);
const rep = await p.evaluate(() => (document.querySelector('.card.rep') || {}).innerText); await p.evaluate(() => document.querySelector('.card.rep') && document.querySelector('.card.rep').scrollIntoView()); await sh('4-report'); await p.evaluate(() => document.getElementById('nx').click()); await p.waitForTimeout(300); T.push(await tut());
// Triston
await p.evaluate(() => { const S = __tm.S; S.tris = S.day; __tm.G.tris.say = .5; }); await p.waitForTimeout(3000); const tr = await p.evaluate(() => { const m = __tm.G.tris.m.position; const C = __tm.CAM; C.d = 110; C.el = .3; C.x = m.x; C.z = m.z; return { vis: __tm.G.tris.m.visible, bub: __tm.R.bub.filter(b => b.at).map(b => b.text) }; }); await p.waitForTimeout(400); await sh('5-triston');
// the headliner
await p.evaluate(() => { const T = __tm, t = T.S.towers[0]; t.lvl = 3; T.S.jar = 999; T.ui(); }); await p.evaluate(() => __tm.towerSheet ? __tm.towerSheet(0) : null); await p.waitForTimeout(200); const hl = await p.evaluate(() => { const o = document.getElementById('o4'); if (!o) return 'no button'; o.click(); return __tm.S.towers[0].star; }); await sh('6-headliner');
// notes
await p.evaluate(() => document.getElementById('nx') && document.getElementById('nx').click()); await p.click('#notes'); await p.fill('#nt', 'Night two felt too easy. Triston is great.'); await p.click('#ns'); await p.waitForTimeout(200); await sh('7-notes'); const nlog = await p.evaluate(() => JSON.parse(localStorage.getItem('temporarily_log')).map(l => l.k).join(','));
console.log(JSON.stringify({ errs, T, ton, nightOver, rep, tr, hl, nlog }, null, 1)); await b.close(); })();
