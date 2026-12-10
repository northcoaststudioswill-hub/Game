// more Mistake Bay: twist nights, MEANWHILE solo bits, cutaways, the arcs' own scenes
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R6-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400);
const out = {};
await p.evaluate(() => { const T = __tm; T.S.jar = 900; ['june', 'trish', 'brick', 'zeke', 'cache', 'volt', 'vern', 'glenn'].forEach((id, i) => T.placeTower(id, [10, 8, 9, 2, 3, 0, 1, 11][i])); T.S.day = 4; });
// every twist, a full night each
out.tw = await p.evaluate(() => { const T = __tm, S = T.S, r = {}; for (const t of T.D.twists) { S.phase = 'day'; S.over = null; for (const id in S.b) S.b[id].dark = false; S.tw = { day: S.day, k: t.k }; const j = S.jar, a = S.app; T.FAST = true; T.startNight(); let g = 0; while (S.phase === 'night' && !S.over && g++ < 400) T.run(1); T.FAST = false; r[t.k] = S.phase + ' jar' + (S.jar - j) + ' app' + (S.app - a); S.day = 4; } return r; });
// a morning with a twist and a cutaway
await p.evaluate(() => { const T = __tm, S = T.S; S.phase = 'day'; S.over = null; S.tw = { day: S.day, k: 'sprouts' }; T.newEp(); S.tw = { day: S.day, k: 'sprouts' }; S.ep.cut = 3; T.morning([['g', 'TEST']], T.economy()); }); await p.waitForTimeout(400);
out.morn = await p.evaluate(() => [...document.querySelectorAll('.card.ep .eph')].map(x => x.innerText));
await p.evaluate(() => { const e = [...document.querySelectorAll('.eph')].find(x => /TWIST/.test(x.innerText)); e && e.scrollIntoView(); }); await sh('1-twist');
await p.evaluate(() => { const e = [...document.querySelectorAll('.eph')].find(x => /CUTAWAY/.test(x.innerText)); e && e.scrollIntoView(); }); await sh('2-cutaway');
await p.evaluate(() => { while (document.getElementById('veil').classList.contains('on') && document.getElementById('nx')) document.getElementById('nx').click(); });
out.ton = await p.evaluate(() => document.getElementById('tonight').innerText);
// MEANWHILE
await p.evaluate(() => { const S = __tm.S; S.mw = { day: S.day, t: 0, p: __tm.soloPick() }; }); await p.waitForTimeout(1500); out.mwBtn = await p.evaluate(() => document.getElementById('mw').innerText); await sh('3-mw-button');
await p.click('#mw'); await p.waitForTimeout(300); out.mw = await p.evaluate(() => document.getElementById('sheet').innerText.slice(0, 400)); await sh('4-meanwhile');
await p.evaluate(() => document.getElementById('nx').click());
// arcs with the show's scenes: buy beats on every arc that has one
out.arcs = await p.evaluate(() => { const T = __tm, S = T.S, r = {}; for (const k of Object.keys(T.ARCS)) for (let i = 0; i <= 3; i++) r[k + i] = T.arcScene(k, i).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 70); return r; });
await p.evaluate(() => { const T = __tm, S = T.S; S.jar = 2000; const A = T.seasonArcs(); T.openArcs(); const k = A.on.find(k => T.arcScene(k, 0)); const btn = document.querySelector('[data-a="' + k + '"]'); btn && btn.click(); }); await p.waitForTimeout(300); out.arcSheet = await p.evaluate(() => document.getElementById('sheet').innerText.slice(0, 300)); await sh('5-arc-beat');
console.log(JSON.stringify({ errs, out }, null, 1)); await b.close(); })();
