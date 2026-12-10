// reasons to start again: the network's record and notes, town plumbing, sequel Reedkin
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const vw = +process.argv[2] || 1280, vh = +process.argv[3] || 800; const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R8-' + n + '-' + vw + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined);
const out = {};
// first town ever: no perk sheet, default plumbing
await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); out.first = await p.evaluate(() => ({ pord: __tm.S.pord || null, p1: __tm.pipe1(), meta: __tm.meta() })); await p.click('#nx');
// pretend three seasons survived, start another town from the title
await p.evaluate(() => { const m = __tm.meta(); m.seasons = 3; m.top = 3; m.fin = ['THE RECALL', 'THE CLIP SHOW']; localStorage.setItem('temporarily_meta', JSON.stringify(m)); localStorage.removeItem('temporarily_td'); });
await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.waitForTimeout(500); await sh('1-title-shelf');
await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); out.perkSheet = await p.evaluate(() => document.getElementById('sheet').innerText.slice(0, 500)); await sh('2-perks');
await p.click('[data-pk="stash"]'); await p.waitForTimeout(400); out.intro = await p.evaluate(() => [...document.querySelectorAll('#sheet .card')].map(c => c.innerText).filter(t => /PLUMBING|NOTE/.test(t))); await p.evaluate(() => { const e = [...document.querySelectorAll('#sheet .card')].find(c => /PLUMBING/.test(c.innerText)); e && e.scrollIntoView(); }); await sh('3-intro');
out.second = await p.evaluate(() => ({ pord: __tm.S.pord, p1: __tm.pipe1(), cans: __tm.S.cans, perk: __tm.S.perk }));
await p.click('#nx');
// night 1 comes from this town's first pipe
out.night1 = await p.evaluate(() => { const T = __tm; const q = T.wave(1); return [...new Set(q.map(e => e.pipe))]; });
// reload keeps the plumbing
await p.evaluate(() => __tm.S && localStorage.setItem('x', '1')); await p.evaluate(() => { const T = __tm; T.S.jar = 900; ['brick', 'zeke', 'june', 'cache', 'volt', 'vern', 'trish', 'glenn'].forEach((id, i) => T.placeTower(id, [10, 8, 9, 2, 3, 0, 1, 11][i])); T.ui(); });
await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ct'); await p.waitForTimeout(300); out.reloaded = await p.evaluate(() => __tm.pipe1()); await p.evaluate(() => { while (document.getElementById('veil').classList.contains('on') && document.getElementById('nx')) document.getElementById('nx').click(); });
// sequels by season
out.vars = await p.evaluate(() => { const T = __tm, S = T.S, r = {}; for (const sn of [1, 2, 3, 4, 6]) { S.season = sn; const c = {}; for (let d = 0; d < 5; d++) for (const e of T.wave(S.s0 + 3 + d)) c[e.v || '-'] = (c[e.v || '-'] || 0) + 1; r['s' + sn] = c; } S.season = 1; return r; });
// a season-4 night, played out, with encores
out.night = await p.evaluate(() => { const T = __tm, S = T.S; S.season = 4; S.day = 5; S.s0 = 1; T.FAST = true; T.startNight(); const q = T.R.q.length, f0 = S.stats.fed, v = T.R.q.filter(e => e.v).length; let g = 0; while (S.phase === 'night' && !S.over && g++ < 500) T.run(1); T.FAST = false; return { queued: q, variants: v, fedAll: S.stats.fed - f0, phase: S.phase, over: S.over }; });
await p.evaluate(() => { while (document.getElementById('veil').classList.contains('on') && document.getElementById('nx')) document.getElementById('nx').click(); });
// a visible night with variants on screen
await p.evaluate(() => { const T = __tm, S = T.S; S.over = null; S.phase = 'day'; for (const id in S.b) S.b[id].dark = false; S.season = 4; T.startNight(); T.R.q.forEach((e, i) => { e.at = .2 + i * .15; e.v = ['remix', 'encore', 'deep'][i % 3]; }); }); await p.waitForTimeout(12000); out.onScreen = await p.evaluate(() => __tm.R.en.filter(e => e.v).map(e => e.v)); await sh('4-variants');
// win: the shelf records it
out.win = await p.evaluate(() => { const T = __tm, S = T.S; T.FAST = true; T.finish('win'); T.FAST = false; return { meta: T.meta(), newFin: S.newFin }; });
await p.evaluate(() => { __tm.S.over = null; }); 
console.log(JSON.stringify({ errs, out }, null, 1)); await b.close(); })();
