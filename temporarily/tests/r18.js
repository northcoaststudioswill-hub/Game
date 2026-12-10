// move a building, Tony's and Spin City, the creek
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); }); p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R18-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400); for (let i = 0; i < 4 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); }
const out = {};
for (let i = 0; i < 4 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); }
out.names = await p.evaluate(() => Object.keys(__tm.S.b).filter(id => __tm.S.b[id].named).map(id => [id, __tm.S.b[id].named]));
const din = await p.evaluate(() => Object.keys(__tm.S.b).find(id => __tm.S.b[id].kind === 'diner'));
out.post = await p.evaluate(din => { const T = __tm; T.S.jar = 500; return T.placeTower('june', T.padOfB(din)); }, din);
await p.evaluate(din => __tm.lotSheet ? 0 : 0, din);
out.sheet = await p.evaluate(din => { __tm.act({ b: din }); return [...document.querySelectorAll('#sheet .opt b')].map(e => e.innerText); }, din);
await sh('1-sheet');
await p.evaluate(() => document.getElementById('o4').click()); await p.waitForTimeout(1500);
const spot = await p.evaluate(() => { const T = __tm; for (let x = 23; x < 340; x += 6) for (let y = 43; y < 520; y += 6) { if (T.xWhy(x, y)) continue; const s = T.screenAt(x, y); if (s[0] < 270 || s[0] > innerWidth - 40 || s[1] < 100 || s[1] > innerHeight - 220) continue; const h = T.pickAt(s[0], s[1]); if (h && h.ground && !T.xWhy(h.ground[0], h.ground[1])) return { s }; } return null; });
if (spot) { await p.mouse.move(spot.s[0], spot.s[1]); await p.waitForTimeout(300); await sh('2-moving'); await p.mouse.click(spot.s[0], spot.s[1]); await p.waitForTimeout(500); }
out.after = await p.evaluate(din => { const T = __tm, S = T.S, nid = Object.keys(S.b).find(id => S.b[id].kind === 'diner'); const t = S.towers.find(t => t.id === 'june'); return { old: !!S.b[din], nid, named: S.b[nid] && S.b[nid].named, june: t && T.padB(t.pad), moveB: T.moveB }; }, din);
await sh('3-moved');
out.creek = await p.evaluate(() => (__tm.G.decoAt || []).length);
console.log(JSON.stringify({ errs, out })); await b.close(); })();
