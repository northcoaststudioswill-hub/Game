// combos: build next to the right things
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R13-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400);
const out = {};
out.start = await p.evaluate(() => __tm.combos(true).map(c => c.k + ':' + c.ids.length));
// find a cluster of 3 free lots close together and build shops; find free lots around a park spot
out.build = await p.evaluate(() => { const T = __tm, S = T.S; S.jar = 3000; const L = T.LOTS, free = i => !S.b['L' + i] && T.lotOpen(i), d = (a, b) => Math.hypot(L[a].x - L[b].x, L[a].y - L[b].y); let tri = null; for (let a = 0; a < L.length && !tri; a++) if (free(a)) for (let b = 0; b < L.length && !tri; b++) if (b !== a && free(b) && d(a, b) <= 66) for (let c = 0; c < L.length; c++) if (c !== a && c !== b && free(c) && (d(c, a) <= 66 || d(c, b) <= 66)) { tri = [a, b, c]; break; } const r = { tri }; if (tri) { T.build('diner', tri[0]); T.build('bar', tri[1]); r.pick = T.wouldCombo('mic', tri[2]); T.build('mic', tri[2]); } r.combos = T.combos(true).map(c => c.k + ':' + c.ids.length); r.lines = T.economy().lines.filter(l => /COMBO/.test(l[0])); return r; });
// lot picker hint on another free lot next to the strip
await p.evaluate(() => { const T = __tm, S = T.S, L = T.LOTS; const strip = T.combos(true).find(c => c.k === 'strip'); if (!strip) return; let best = -1, bd = 1e9; L.forEach((l, i) => { if (S.b['L' + i] || !T.lotOpen(i)) return; const dd = Math.min(...strip.ids.map(id => { const ax = L[+id.slice(1)]; return Math.hypot(l.x - ax.x, l.y - ax.y); })); if (dd < bd) { bd = dd; best = i; } }); T.lotPicker ? T.lotPicker(best) : null; }); await p.waitForTimeout(300); out.picker = await p.evaluate(() => [...document.querySelectorAll('#sheet [data-k] b')].map(e => e.innerText).filter(t => /MAKES|GROWS/.test(t))); await sh('1-picker');
await p.evaluate(() => { const e = document.getElementById('nx'); e && e.click(); });
// lot sheet of a strip member
await p.evaluate(() => { const T = __tm, c = T.combos(true).find(c => c.k === 'strip' || c.k === 'scene'); if (c) T.lotSheet ? T.lotSheet(c.ids[0]) : null; }); await p.waitForTimeout(300); out.sheet = await p.evaluate(() => document.getElementById('sheet').innerText.slice(0, 600)); await sh('2-lot-sheet');
await p.evaluate(() => { const e = document.getElementById('nx'); e && e.click(); });
// a cast member at the mic in the scene gets the bonus
out.cast = await p.evaluate(() => { const T = __tm, S = T.S, c = T.combos(true).find(c => c.k === 'scene'); if (!c) return 'no scene'; const pad = T.padOfB(c.ids[1]); T.placeTower('cache', pad); const t = S.towers.find(q => q.id === 'cache'); return t ? T.stats(t).notes.filter(n => /SCENE|STRIP|WORKS/.test(n)) : 'not placed'; });
// a night runs, morning pays combos
out.night = await p.evaluate(() => { const T = __tm, S = T.S, j = S.jar; T.FAST = true; T.startNight(); let g = 0; while (S.phase === 'night' && !S.over && g++ < 500) T.run(1); T.FAST = false; return { phase: S.phase, day: S.day }; });
console.log(JSON.stringify({ errs, out }, null, 1)); await b.close(); })();
