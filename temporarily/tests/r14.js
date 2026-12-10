// free placement: stake a new lot anywhere next to a road; turn buildings
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R14-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400); for (let i = 0; i < 4 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); }
const out = {};
// find valid spots on a grid, nearest the middle first, and how many there are
out.grid = await p.evaluate(() => { const T = __tm; let ok = [], why = {}; for (let x = 20; x < 340; x += 8) for (let y = 30; y < 520; y += 8) { const w = T.xWhy(x, y); if (!w) ok.push([x, y]); else why[w] = (why[w] || 0) + 1; } ok.sort((a, b) => Math.hypot(a[0] - 180, a[1] - 300) - Math.hypot(b[0] - 180, b[1] - 300)); window.__ok = ok; return { n: ok.length, why, first: ok.slice(0, 3) }; });
out.jar0 = await p.evaluate(() => { __tm.S.jar = 500; return __tm.S.jar; });
await p.click('[data-k="diner"]'); await p.waitForTimeout(200);
// pick a spot that's on screen
const spot = await p.evaluate(() => { for (const [x, y] of __ok) { const s = __tm.screenAt(x, y); if (s && s[0] > 260 && s[0] < innerWidth - 40 && s[1] > 90 && s[1] < innerHeight - 200) return { x, y, s }; } return null; });
out.spot = spot;
if (spot) { await p.mouse.move(spot.s[0], spot.s[1]); await p.waitForTimeout(400); out.hover = await p.evaluate(() => __tm.hover); await sh('1-ghost'); await p.mouse.click(spot.s[0], spot.s[1]); await p.waitForTimeout(400); }
out.after = await p.evaluate(() => { const T = __tm, S = T.S, i = T.LOTS.length - 1; return { lots: T.LOTS.length, n0: T.NLOT0, xl: S.xl, b: S.b['L' + i], jar: S.jar, pads: T.PADS.length }; });
await sh('2-staked');
// no building chosen: click open ground -> NEW LOT picker
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
const spot2 = await p.evaluate(() => { for (const [x, y] of __ok) { if (__tm.xWhy(x, y)) continue; const s = __tm.screenAt(x, y); if (s && s[0] > 260 && s[0] < innerWidth - 40 && s[1] > 90 && s[1] < innerHeight - 200) { const h = __tm.pickAt(s[0], s[1]); if (h && h.ground) return { x, y, s }; } } return null; });
if (spot2) { await p.mouse.move(spot2.s[0], spot2.s[1]); await p.waitForTimeout(300); await sh('1b-ground'); await p.mouse.click(spot2.s[0], spot2.s[1]); await p.waitForTimeout(400); out.picker = await p.evaluate(() => [document.querySelector('#sheet h2') && document.querySelector('#sheet h2').innerText, [...document.querySelectorAll('#sheet [data-k] .cost')].slice(0, 2).map(e => e.innerText)]); await sh('1c-newlot'); out.dbg = await p.evaluate(s2 => ({ h: __tm.pickAt(s2[0], s2[1]), why: __tm.xWhy(...__ok[0]), lots: __tm.LOTS.length, xl: __tm.S.xl.length }), spot2.s); if (await p.$('#sheet [data-k="home"]')) await p.click('#sheet [data-k="home"]'); await p.waitForTimeout(300); out.after2 = await p.evaluate(() => ({ lots: __tm.LOTS.length, xl: __tm.S.xl.length, b: __tm.S.b['L' + (__tm.LOTS.length - 1)] })); }
// a bad spot: in the middle of a road
out.bad = await p.evaluate(() => [__tm.xWhy(180, 300), __tm.xWhy(180, 30), __tm.survey('home', 180, 300)]);
// turn it
out.turn = await p.evaluate(() => { const T = __tm, id = 'L' + (T.LOTS.length - 1); const r0 = T.G.b[id] && T.G.b[id].rotation.y; T.turnLot(id); return [r0, T.G.b[id] && T.G.b[id].rotation.y, T.S.lrot[id]]; });
await p.evaluate(() => { const T = __tm; T.lotSheet ? 0 : 0; });
// reload keeps it
await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.waitForTimeout(300); const c = await p.$('#ct'); if (c) await c.click(); await p.waitForTimeout(600);
out.reload = await p.evaluate(() => { const T = __tm, S = T.S; if (!S) return null; const i = T.LOTS.length - 1; return { lots: T.LOTS.length, xl: S.xl && S.xl.length, b: S.b['L' + i] && S.b['L' + i].kind, rot: T.G.b['L' + i] && T.G.b['L' + i].rotation.y, lrot: S.lrot }; });
await sh('3-reload');
// a second stake costs more; then a new town wipes them
out.cost2 = await p.evaluate(() => __tm.xCost());
console.log(JSON.stringify({ errs, out })); await b.close(); })();
