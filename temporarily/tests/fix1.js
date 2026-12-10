// checks for the bug-tester fixes (building + nights)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const closeVeil = async () => { for (let i = 0; i < 6 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); } };
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400); await closeVeil();
const out = {};
// find a valid ground spot
const spot = () => p.evaluate(() => { const T = __tm; for (let x = 23; x < 360; x += 9) for (let y = 43; y < 560; y += 9) if (!T.xWhy(x, y)) return [x, y]; return null; });
// 1: build -> goal pays -> UNDO must not refund in full
out.undo = await p.evaluate(async () => { const T = __tm, S = T.S; S.jar = 70; let sp = null; for (let x = 23; x < 360 && !sp; x += 9) for (let y = 43; y < 560 && !sp; y += 9) if (!T.xWhy(x, y)) sp = [x, y]; const before = Object.keys(S.b).length; T.survey('home', sp[0], sp[1]); T.ui(); const id = Object.keys(S.b).find(k => S.b[k].kind === 'home' && S.b[k].day === S.day && S.b[k].gk !== undefined && !['L11', 'L18'].includes(k)); const j1 = S.jar; T.demolish ? T.demolish(id) : null; return { goals: S.stats.goals, j1, j2: S.jar, id, built: Object.keys(S.b).length - before }; });
// 2: moveB cleared at nightfall
out.moveB = await p.evaluate(() => { const T = __tm; T.moveB = 'L15'; T.FAST = true; T.startNight(); const m = T.moveB; for (let i = 0; i < 6000 && T.S.phase === 'night'; i++) { if (T.R.it) T.R.it = null; T.step(1 / 30); } T.FAST = false; return m; });
await closeVeil();
// 3: permits count standing buildings only; moved-from lots vanish
out.permit = await p.evaluate(() => { const T = __tm, S = T.S; S.jar = 2000; const c0 = T.xCost(); let sp = null; for (let x = 23; x < 360 && !sp; x += 9) for (let y = 43; y < 560 && !sp; y += 9) if (!T.xWhy(x, y)) sp = [x, y]; T.survey('diner', sp[0], sp[1]); const c1 = T.xCost(); const id = 'L' + (T.NLOT0 + S.xl.length - 1); let sp2 = null; for (let x = 23; x < 360 && !sp2; x += 9) for (let y = 43; y < 560 && !sp2; y += 9) if (!T.xWhy(x, y) && Math.hypot(x - sp[0], y - sp[1]) > 60) sp2 = [x, y]; const r = T.moveTo(id, sp2[0], sp2[1]); const c2 = T.xCost(); const back = T.xWhy(sp[0], sp[1]); return { c0, c1, c2, r, back, xl: S.xl.length, sv: S.xl[0] }; });
// 6: lot shape survives a reload with a new road nearby
out.shape0 = await p.evaluate(() => { const T = __tm, S = T.S; return S.xl.map((e, i) => { const l = T.LOTS[T.NLOT0 + i]; return [l.door, +l.rot.toFixed(2)]; }); });
await p.evaluate(() => __tm.save && __tm.save());
await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.waitForTimeout(500);
await p.click('#ct').catch(() => {}); await p.waitForTimeout(600); await closeVeil();
out.shape1 = await p.evaluate(() => { const T = __tm, S = T.S; return S && S.xl.map((e, i) => { const l = T.LOTS[T.NLOT0 + i]; return [l.door, +l.rot.toFixed(2)]; }); });
// 4: places sheet with permit
out.places = await p.evaluate(() => { const T = __tm, S = T.S; S.jar = 95; let sp = null; for (let x = 23; x < 360 && !sp; x += 9) for (let y = 43; y < 560 && !sp; y += 9) if (!T.xWhy(x, y)) sp = [x, y]; T.placesSheet ? T.placesSheet(-1, sp) : null; const btn = document.querySelector('#sheet [data-k="pier"]'); return btn ? [btn.disabled, btn.querySelector('.cost').innerText] : 'no placesSheet export'; });
await closeVeil();
// night fixes: finish clears interruption; counts include spawns
out.finish = await p.evaluate(() => { const T = __tm; T.startNight(); T.R.it = { fake: 1 }; document.getElementById('intr').classList.add('on'); T.finish('dark'); return [document.getElementById('intr').classList.contains('on'), !!T.R.it, T.S.peak]; });
console.log(JSON.stringify({ errs, out }, null, 0)); await b.close(); })();
