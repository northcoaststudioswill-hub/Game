// the creek, landmark rooms
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); }); p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R19-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400); for (let i = 0; i < 4 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); }
const out = {};
for (let i = 0; i < 4 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); }
out.dist = await p.evaluate(() => { __tm.act({ dist: 'W' }); return document.getElementById('sheet').innerText.slice(0, 300); });
out.rowk = await p.evaluate(() => /row k/i.test(document.documentElement.innerHTML + JSON.stringify(__tm.D)));
await p.evaluate(() => document.getElementById('nx') && document.getElementById('nx').click());
out.room = await p.evaluate(() => { __tm.S.jar = 999; __tm.act({ b: 'hall' }); const a = document.querySelector('#sheet #o1').innerText; document.querySelector('#sheet #o1').click(); __tm.act({ b: 'hall' }); return [a, document.querySelector('#sheet h2').innerText]; });
await sh('1-room');
console.log(JSON.stringify({ errs, out })); await b.close(); })();
