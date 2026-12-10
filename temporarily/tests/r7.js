// the show as written: Mort's drawer, Gary talking, every show arc, the J lines back
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R7-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400);
const out = {};
await p.evaluate(() => { const T = __tm; T.S.jar = 900; ['gary', 'brick', 'zeke', 'june', 'cache', 'volt', 'vern', 'trish'].forEach((id, i) => T.placeTower(id, [10, 8, 9, 2, 3, 0, 1, 11][i])); T.S.day = 4; });
out.jLines = await p.evaluate(() => JSON.stringify(__tm.D).match(/J-lighting/g).length);
out.arcs = await p.evaluate(() => { const T = __tm, r = {}; for (const k of Object.keys(T.ARCS)) r[k] = [0, 1, 2, 3].map(i => T.arcScene(k, i).length > 0 ? 1 : 0).join(''); return r; });
out.garyArc = await p.evaluate(() => __tm.arcScene('garys', 3).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 300));
// a night: Gary's bubbles are his own words now
out.gary = await p.evaluate(() => { const T = __tm, S = T.S, seen = []; T.FAST = false; T.startNight(); for (let i = 0; i < 300 && S.phase === 'night' && !S.over; i++) { T.run(.25); for (const b of T.R.bub || []) if (b.who === 'gary' && !seen.includes(b.text)) seen.push(b.text); } return seen.slice(0, 6); });
await p.evaluate(() => { const T = __tm, S = T.S; T.FAST = true; let g = 0; while (S.phase === 'night' && !S.over && g++ < 400) T.run(1); T.FAST = false; while (document.getElementById('veil').classList.contains('on') && document.getElementById('nx')) document.getElementById('nx').click(); });
// Mort's drawer, all the way
await p.evaluate(() => { const T = __tm, S = T.S; S.phase = 'day'; S.over = null; S.jar = 5000; const A = T.seasonArcs(); A.on = ['drawer', 'garys', 'diane']; T.openArcs(); document.querySelector('[data-a="drawer"]').click(); }); await p.waitForTimeout(300);
out.drawer0 = await p.evaluate(() => document.getElementById('sheet').innerText.slice(0, 400)); await sh('1-drawer');
await p.evaluate(() => { const T = __tm, S = T.S, A = T.seasonArcs(); A.at.drawer = 2; A.last = {}; T.openArcs(); document.querySelector('[data-a="drawer"]').click(); }); await p.waitForTimeout(300);
out.drawerEnd = await p.evaluate(() => document.getElementById('sheet').innerText.slice(0, 900)); await p.evaluate(() => { const e = [...document.querySelectorAll('.eph')].find(x => /FINALE/.test(x.innerText)); e && e.scrollIntoView(); }); await sh('2-drawer-finale');
await p.evaluate(() => { const T = __tm, A = T.seasonArcs(); A.at.garys = 2; A.last = {}; T.openArcs(); document.querySelector('[data-a="garys"]').click(); }); await p.waitForTimeout(300);
await p.evaluate(() => { const e = [...document.querySelectorAll('.eph')].find(x => /FINALE/.test(x.innerText)); e && e.scrollIntoView(); }); await sh('3-gary-finale');
await p.evaluate(() => { const T = __tm; T.openArcs(); }); out.arcsSheet = await p.evaluate(() => document.getElementById('sheet').innerText.slice(0, 600)); await sh('4-season');
console.log(JSON.stringify({ errs, out }, null, 1)); await b.close(); })();
