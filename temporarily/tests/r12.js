// roadwork: cones on roads steer the Reedkin; bars lure them
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R12-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400);
const out = {};
// the route from the south pipe to City Hall, before and after coning the road it uses
out.route = await p.evaluate(() => { const T = __tm, S = T.S; S.jar = 500; const r0 = T.route('s1', 'c').slice(); const k = T.ckey('s2', 'c'); const ok = T.toggleCone(k); const r1 = T.route('s1', 'c').slice(); return { before: r0, after: r1, ok, cones: S.cones, max: T.coneMax(), jar: S.jar }; });
// click mode: press 0, click a road on screen
await p.evaluate(() => __tm.ui()); await p.keyboard.press('0'); await p.waitForTimeout(200); out.coach = await p.evaluate(() => document.getElementById('coach').innerText);
const xy = await p.evaluate(() => { const T = __tm, N1 = [180, 190], N2 = [270, 190]; const r = document.querySelector('canvas').getBoundingClientRect(); return null; });
// pick a point midway along w1-c on screen via the existing projection helper (screen of a pad near it is fine), use screenOf hall as a fallback
const pt = await p.evaluate(() => { const T = __tm; return T.screenAt ? T.screenAt(135, 300) : null; });
if (pt) { await p.mouse.click(pt[0], pt[1]); await p.waitForTimeout(300); }
out.afterClick = await p.evaluate(() => __tm.S.cones.slice());
await p.waitForTimeout(600); await sh('1-cones');
// a night: Reedkin walk through and around, no errors, and they are slowed on coned roads
out.night = await p.evaluate(() => { const T = __tm, S = T.S; ['june', 'brick', 'zeke'].forEach((id, i) => T.placeTower(id, [10, 8, 9][i])); const f0 = S.stats.fed; T.FAST = true; T.startNight(); let g = 0; while (S.phase === 'night' && !S.over && g++ < 500) T.run(1); T.FAST = false; return { fed: S.stats.fed - f0, phase: S.phase, over: S.over }; });
await p.evaluate(() => { while (document.getElementById('veil').classList.contains('on') && document.getElementById('nx')) document.getElementById('nx').click(); });
// bar lure: a piccoling picks a lit bar over a nearer house
out.lure = await p.evaluate(() => { const T = __tm, S = T.S; const homes = Object.keys(S.b).filter(k => S.b[k].kind === 'home'); const id = homes[homes.length - 1]; S.b[id].kind = 'bar'; T.ui(); const tgt = {}; for (const pp of ['s1', 'w1', 'e1', 'n1']) { const e = { t:'pic', node: pp, x: 0, y: 0 }; T.target ? T.target(e, pp) : null; tgt[pp] = e.target; } S.b[id].kind = 'home'; return { bar: id, tgt }; });
// remove a cone gets $10 back
out.remove = await p.evaluate(() => { const T = __tm, S = T.S, j = S.jar, k = S.cones[0]; T.toggleCone(k); return { refund: S.jar - j, left: S.cones.length }; });
console.log(JSON.stringify({ errs, out }, null, 1)); await b.close(); })();
