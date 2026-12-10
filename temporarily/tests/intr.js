// the night interruption: shows up once, takes a click, times out on its own
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => localStorage.setItem('temporarily_tut', '1')); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx');
const res = [];
for (let n = 0; n < 4; n++) { await p.evaluate(() => { const T = __tm; T.S.jar = 300; if (!T.S.towers.length) { T.placeTower('brick', 2); T.placeTower('june', 3); T.placeTower('zeke', 8); T.build('home', 0); T.build('home', 1); } T.startNight(); });
  const got = await p.evaluate(() => { const T = __tm; let i = 0; while (T.S.phase === 'night' && !T.R.it && i++ < 6000) T.step(.05); return T.R.it ? T.R.it.I.id : 'none'; }); if (n === 0) await p.screenshot({ path: __dirname + '/../shots/I-1.png' });
  const r = n % 2 ? await p.evaluate(() => { let i = 0; while (__tm.R.it && i++ < 400) __tm.step(.05); return 'timeout'; }) : await p.evaluate(() => { document.getElementById('ia').click(); return 'clicked'; });
  const txt = await p.evaluate(() => document.getElementById('intr').innerText.replace(/\n/g, ' | ')); res.push([got, r, txt]);
  await p.evaluate(() => { const T = __tm; let i = 0; while (T.S.phase === 'night' && i++ < 20000) T.step(.05); const nx = document.getElementById('nx'); if (nx) nx.click(); }); }
console.log(JSON.stringify({ errs, res }, null, 1)); await b.close(); })();
