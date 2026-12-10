// early / mid / late game: the opening goals, the bits (all 20 fire at night), bleachers, the Keynote
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/PH-' + n + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400);
const out = {};
out.goals0 = await p.evaluate(() => { __tm.ui(); return __tm.S.goals ? __tm.S.goals.map(g => g.k) : document.getElementById('goals') && document.getElementById('goals').innerText; });
await sh('1-early-goals');
out.goals1 = await p.evaluate(() => { const T = __tm, S = T.S; T.placeTower('june', 10); T.placeTower('trish', 11); S.jar += 300; T.placeTower('brick', 9); T.upTower(10); const f = T.LOTS.map((l, i) => i).filter(i => !S.b['L' + i] && T.lotOpen(i)); T.build('diner', f[0]); T.ui(); return { goals: S.goals.map(g => g.k), jar: S.jar, done: S.gdone }; });
// day 4: every bit, two seasons of nights in fast mode
out.bits = await p.evaluate(() => { const T = __tm, S = T.S; S.day = 4; S.jar = 9999; const pads = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; S.towers = []; T.REG.forEach((id, i) => { S.towers.push({ id, pad: pads[i], lvl: 3, blue: false }); });
  const res = {}; for (const w of ['a', 'b']) { S.towers.forEach(t => { t.bit = null; }); S.phase = 'day'; S.towers.forEach(t => T.learnBit(t.pad, w)); res[w] = S.towers.filter(t => t.bit === w).length; T.FAST = true; T.startNight(); let g = 0; while (S.phase === 'night' && !S.over && g++ < 400) T.run(1); T.FAST = false; res[w + 'night'] = S.phase + ' ' + (S.report ? S.report.fed + '/' + S.report.total : ''); S.day = 4; }
  return res; });
await p.evaluate(() => { __tm.towerSheet(0); }); await p.waitForTimeout(250); await sh('2-bit-chosen');
await p.evaluate(() => { const t = __tm.S.towers.find(t => t.id === 'cache'); t.bit = null; __tm.towerSheet(t.pad); }); await p.waitForTimeout(250); out.sheet = await p.evaluate(() => document.getElementById('sheet').innerText.slice(0, 600)); await sh('3-bit-choice');
await p.evaluate(() => document.getElementById('nx').click());
// day 6: bleachers
out.bleach = await p.evaluate(() => { const T = __tm, S = T.S; S.day = 5; const locked = !T.kOpen('bleach'); S.day = 6; const f = T.LOTS.map((l, i) => i).filter(i => !S.b['L' + i] && T.lotOpen(i)).sort((a, b) => Math.hypot(T.LOTS[a].x - 180, T.LOTS[a].y - 470) - Math.hypot(T.LOTS[b].x - 180, T.LOTS[b].y - 470)); const c = [T.kCost('bleach')]; T.build('bleach', f[0]); c.push(T.kCost('bleach')); T.build('bleach', f[1]); c.push(T.kCost('bleach')); T.ui(); return { locked, costs: c, have: Object.values(S.b).filter(b => b.kind === 'bleach').length, lots: [f[0], f[1]] }; });
await p.waitForTimeout(600); await p.evaluate(() => { const T = __tm, L = T.LOTS[+Object.keys(T.S.b).find(id => T.S.b[id].kind === 'bleach').slice(1)], C = T.CAM; C.d = 160; C.el = .55; }); await p.waitForTimeout(800); await sh('4-bleachers');
// bleachers alone hit things
out.blnight = await p.evaluate(() => { const T = __tm, S = T.S; const keep = S.towers; S.towers = []; T.startNight(); let shots = 0, g = 0; T.FAST = false; while (S.phase === 'night' && g++ < 120) { T.step(.25); shots += T.R.shots.filter(s => s.col === '#3a56d8' && s.t > .1).length; } const r = { fedByBleachersAlone: T.R.fed || 0, en: T.R.en.length }; T.FAST = true; let h = 0; while (S.phase === 'night' && !S.over && h++ < 400) T.run(1); T.FAST = false; S.towers = keep; S.over = null; for (const id in S.b) S.b[id].dark = false; return r; });
// day 8: the Keynote
out.key = await p.evaluate(() => { const T = __tm, S = T.S; S.phase = 'day'; S.day = 8; S.domeDay = 11; const q = T.wave(8); return q.filter(e => e.t === 'key').length; });
await p.evaluate(() => { const T = __tm, S = T.S; S.day = 7; T.morning([['g', 'TEST']], T.economy()); }); await p.waitForTimeout(400); out.morn = await p.evaluate(() => document.getElementById('sheet').innerText.slice(0, 900)); await sh('5-morning');
await p.evaluate(() => { document.getElementById('nx').click(); const T = __tm, S = T.S; S.day = 8; S.phase = 'day'; T.startNight(); T.R.q = T.R.q.filter(e => e.t === 'key').map(e => Object.assign(e, { at: 0 })); }); await p.waitForTimeout(500);
out.hype = await p.evaluate(() => { const T = __tm; let hy = 0; for (let i = 0; i < 60; i++) { T.step(.25); if (T.R.hype > 0) hy++; } const e = T.R.en.find(e => e.t === 'key'); return { key: !!e, hyped: hy, fl: T.R.fl.map(f => f.text).slice(-5) }; });
await p.evaluate(() => { const T = __tm, e = T.R.en.find(e => e.t === 'key'); if (e) { const C = T.CAM; C.d = 150; C.el = .5; } }); await p.waitForTimeout(800); await sh('6-keynote');
console.log(JSON.stringify({ errs, out }, null, 1)); await b.close(); })();
