// the town is the defense: cast work out of buildings
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R11-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400);
const out = {};
out.open = await p.evaluate(() => { const T = __tm; return { spots: T.padList().length, lots: T.padList().filter(i => T.padB(i)[0] === 'L').map(i => T.S.b[T.padB(i)].kind) }; });
// select June and click on a built diner on screen
await p.evaluate(() => { __tm.S.jar = 900; }); 
const target = await p.evaluate(() => { const T = __tm, S = T.S, id = Object.keys(S.b).find(k => S.b[k].kind === 'diner'); return { id }; });
out.target = target;
// pick June from the chips, then click the diner building on screen
await p.evaluate(() => { __tm.S.jar = 900; __tm.ui(); }); await p.click('[data-mode="cast"]'); await p.waitForTimeout(150); await p.click('[data-c="june"]'); await p.waitForTimeout(400); await sh('1-placing');
const xy = await p.evaluate((id) => __tm.screenOf ? __tm.screenOf(id) : null, target.id);
out.xy = xy;
if (xy) { await p.mouse.click(xy[0], xy[1]); await p.waitForTimeout(300); }
out.placed = await p.evaluate(() => __tm.S.towers.map(t => [t.id, __tm.padB(t.pad)]));
// stats notes for June at the diner, and somebody at a landmark
out.notes = await p.evaluate(() => { const T = __tm, S = T.S; if (!S.towers.length) T.placeTower('june', T.padOfB(Object.keys(S.b).find(k => S.b[k].kind === 'diner'))); T.placeTower('brick', T.padOfB('drain')); return S.towers.map(t => [t.id, T.stats(t).notes.filter(n => /WORKS|CROWD/.test(n)), +T.stats(t).dmg.toFixed(1), +T.stats(t).rate.toFixed(2)]); });
await p.evaluate(() => { __tm.ui(); __tm.towerSheet(__tm.S.towers[0].pad); }); await p.waitForTimeout(300); await sh('2-sheet'); await p.evaluate(() => document.getElementById('nx').click());
// dark building: June stops
out.dark = await p.evaluate(() => { const T = __tm, S = T.S, t = S.towers[0], bid = T.padB(t.pad); S.cans = 0; T.FAST = false; T.startNight(); T.goDark(bid); const before = T.R.shots ? T.R.shots.length : 0; return { dark: S.b[bid].dark, note: T.stats(t).notes.filter(n => /DARK/.test(n)) }; });
await p.evaluate(() => { const T = __tm, S = T.S; T.FAST = true; let g = 0; while (S.phase === 'night' && !S.over && g++ < 500) T.run(1); T.FAST = false; while (document.getElementById('veil').classList.contains('on') && document.getElementById('nx')) document.getElementById('nx').click(); });
// demolish the diner: June goes home
out.demo = await p.evaluate(() => { const T = __tm, S = T.S, t = S.towers.find(q => q.id === 'june'); if (!t) return 'june gone already'; const bid = T.padB(t.pad); S.b[bid].dark = false; const j = S.jar; T.demolish(bid); return { june: S.towers.some(q => q.id === 'june'), refund: S.jar - j }; });
// an old save with tape-X pads gets moved onto building spots
out.migrate = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('temporarily_td')); delete s.stage; s.towers = [{ id:'zeke', pad:9, lvl:1 }, { id:'vern', pad:16, lvl:2 }]; localStorage.setItem('temporarily_td', JSON.stringify(s)); return true; });
await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ct'); await p.waitForTimeout(300);
out.migrated = await p.evaluate(() => __tm.S.towers.map(t => [t.id, t.pad, __tm.padB(t.pad), __tm.padOpen(t.pad)]));
console.log(JSON.stringify({ errs, out }, null, 1)); await b.close(); })();
