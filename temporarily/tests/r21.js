// the morning after, houses that grow, the episode beat, double-click focus
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); }); p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R21-' + n + '-' + vw + '.png' });
const closeVeil = async () => { for (let i = 0; i < 6 && await p.evaluate(() => document.getElementById('veil').classList.contains('on')); i++) { await p.click('#nx').catch(() => {}); await p.waitForTimeout(300); } };
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400); await closeVeil();
const out = {};
out.beat = await p.evaluate(() => __tm.S.ep && __tm.S.ep.beat);
// post the lead (if they can be) and one more right on the path
out.post = await p.evaluate(() => { const T = __tm, S = T.S, P = T.tonightPlan()[0]; S.jar = 500; const mid = P.segs[Math.floor(P.segs.length * .6)][0]; const pads = T.padList().sort((a, b) => Math.hypot(T.PADS[a][0] - mid[0], T.PADS[a][1] - mid[1]) - Math.hypot(T.PADS[b][0] - mid[0], T.PADS[b][1] - mid[1])); const who = S.ep.beat ? S.ep.beat.who : 'june'; const r = [T.placeTower(who, pads[0])]; r.push(T.placeTower(who === 'zeke' ? 'june' : 'zeke', pads[1])); return [who, r]; });
// play the night out, without FAST so the morning sheet opens
out.night = await p.evaluate(() => { const T = __tm; T.startNight(); let i = 0; for (; i < 6000 && T.S.phase === 'night'; i++) { if (T.R.it) T.R.it = null; T.step(1 / 30); } return [i, T.S.phase, T.S.day]; });
await p.waitForTimeout(600);
out.sheet = await p.evaluate(() => { const s = document.getElementById('sheet'); return { open: document.getElementById('veil').classList.contains('on'), after: /THE MORNING AFTER/.test(s.innerText), map: !!s.querySelector('svg.amap'), bars: s.querySelectorAll('.mbar').length, why: s.querySelectorAll('.why span').length, tip: (s.querySelector('.tipx') || {}).innerText, who: [...s.querySelectorAll('.afb')].map(e => e.innerText.replace(/\n/g, ' ')), beat: [...s.querySelectorAll('.goal')].map(e => e.innerText) }; });
await p.evaluate(() => { const r = document.querySelector('#sheet .card.rep'); if (r) r.scrollIntoView(); });
await p.waitForTimeout(300); await sh('1-morning-after');
await p.evaluate(() => { const r = document.querySelector('#sheet .tipx'); if (r) r.scrollIntoView({ block: 'end' }); });
await p.waitForTimeout(300); await sh('2-money-mood');
await closeVeil();
// growth: a full, happy house becomes apartments on its own
out.grow = await p.evaluate(() => { const T = __tm, S = T.S; const id = Object.keys(S.b).find(k => S.b[k].kind === 'home' && S.b[k].lvl === 1); if (!id) return 'no home'; S.b[id].occ = 5; const Ec = { mood: { [id]: { h: 90 } }, res: 5, emp: 5, jobs: 5 }; let r = []; for (let i = 0; i < 30 && S.b[id].lvl === 1; i++) r = T.growTown(Ec); return [id, S.b[id].lvl, r[0] || '']; });
// the night panel shows the beat
out.panel = await p.evaluate(() => { const T = __tm; T.FAST = true; T.startNight(); T.ui(); const t = document.getElementById('tonight').innerText; for (let i = 0; i < 6000 && T.S.phase === 'night'; i++) { if (T.R.it) T.R.it = null; T.step(1 / 30); } T.FAST = false; return t; });
await closeVeil(); await p.waitForTimeout(500);
// double-click a building: the first click opens it, the second flies there
await p.evaluate(() => { __tm.CAM.d = 900; });
await p.waitForTimeout(400);
const hs = await p.evaluate(() => __tm.screenOf('hall'));
out.pick = await p.evaluate(h => JSON.stringify(__tm.pickAt(h[0], h[1])) + ' ' + __tm.S.phase + ' ' + document.getElementById('veil').classList.contains('on'), hs); await p.mouse.dblclick(hs[0], hs[1]); await p.waitForTimeout(250);
out.dbl = await p.evaluate(() => ({ veil: document.getElementById('veil').classList.contains('on'), camt: __tm.CAMT, d: Math.round(__tm.CAM.d) }));
console.log(JSON.stringify({ errs, out })); await b.close(); })();
