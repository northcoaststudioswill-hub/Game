// new roads: lay a dead-end street, build along it
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); }); p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R16-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400); for (let i = 0; i < 4 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); }
const out = {};
out.e0 = await p.evaluate(() => { __tm.S.jar = 1000; return __tm.E.length; });
await p.keyboard.press('0'); await p.waitForTimeout(200);
const spot = await p.evaluate(() => { const T = __tm; for (let x = 20; x < 340; x += 6) for (let y = 40; y < 520; y += 6) { const pl = T.roadPlan(x, y); if (pl.why || !pl.Q) continue; const s = T.screenAt(x, y); if (s[0] > 280 && s[0] < innerWidth - 60 && s[1] > 100 && s[1] < innerHeight - 220) { const h = T.pickAt(s[0], s[1]); if (h && h.road) return { x, y, s, pl: { a: pl.a, b: pl.b, node: pl.node, e: pl.e } }; } } return null; });
out.spot = spot;
if (spot) { await p.mouse.move(spot.s[0], spot.s[1]); await p.waitForTimeout(400); await sh('1-preview'); await p.mouse.click(spot.s[0], spot.s[1]); await p.waitForTimeout(500); await sh('2-laid'); }
out.after = await p.evaluate(() => { const T = __tm, S = T.S; return { rd: S.rd, e: T.E.length, n: Object.keys(T.N).filter(k => /^r\d/.test(k)), jar: S.jar, adj: T.ADJ['r0e'] }; });
// build along it
await p.keyboard.press('Escape');
out.lot = await p.evaluate(() => { const T = __tm, S = T.S, e = T.N['r0e']; if (!e) return null; for (let a = 0; a < 6.28; a += .3) for (const d of [26, 32, 38]) { const x = e[0] + Math.cos(a) * d, y = e[1] + Math.sin(a) * d; if (!T.xWhy(x, y)) { const why = T.survey('home', x, y); const L = T.LOTS[T.LOTS.length - 1]; return { why, door: L.door, kind: S.b['L' + (T.LOTS.length - 1)] && S.b['L' + (T.LOTS.length - 1)].kind }; } } return 'none'; });
// a Reedkin from the first pipe can get to it
out.route = await p.evaluate(() => { const T = __tm, L = T.LOTS[T.LOTS.length - 1]; const r = T.route('pb', L.door); return { n: r.length, len: Math.round(r.len) }; });
// a night on the new road
await p.evaluate(() => { __tm.FAST = true; __tm.startNight(); for (let i = 0; i < 2000 && __tm.S.phase === 'night'; i++) __tm.step(1 / 30); });
out.night = await p.evaluate(() => ({ phase: __tm.S.phase, day: __tm.S.day }));
await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.waitForTimeout(300); const c = await p.$('#ct'); if (c) await c.click(); await p.waitForTimeout(800);
out.reload = await p.evaluate(() => { const T = __tm, S = T.S; return S ? { rd: (S.rd || []).length, e: T.E.length, n: Object.keys(T.N).filter(k => /^r\d/.test(k)) } : null; });
for (let i = 0; i < 4 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); }
await p.waitForTimeout(500); await sh('3-reload');
// a new town wipes them
await p.evaluate(() => __tm.newGame(5, 1)); out.fresh = await p.evaluate(() => ({ e: __tm.E.length, n: Object.keys(__tm.N).filter(k => /^r\d/.test(k)).length, lots: __tm.LOTS.length }));
await p.waitForTimeout(300);
console.log(JSON.stringify({ errs, out })); await b.close(); })();
