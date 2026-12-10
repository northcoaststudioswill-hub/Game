// daytime stragglers: they come, the cast deal with them, nothing goes dark, tonight's wave is unchanged
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/../vendor/three.module.js') }));
const sh = n => p.screenshot({ path: __dirname + '/../shots/R4-' + n + '.png' });
await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('temporarily_tut', '1'); }); await p.reload(); await p.waitForFunction(() => window.__tm && __tm.S !== undefined); await p.click('#ng'); await p.click('[data-df="1"]'); await p.waitForTimeout(300); await p.click('#nx'); await p.waitForTimeout(400);
const out = {};
out.day1 = await p.evaluate(() => __tm.dayOn());
out.sim = await p.evaluate(() => { const T = __tm, S = T.S; S.jar = 300; T.placeTower('june', 10); T.placeTower('trish', 8); T.placeTower('brick', 9); S.day = 2; const W = () => { const sd = S.seed, q = T.wave(S.day); S.seed = sd; return q; }; const before = JSON.stringify(W().map(e => e.t + e.pipe + e.at.toFixed(2))); let max = 0, popped = 0, minf = 1, fed0 = T.R.fed || 0;
  for (let i = 0; i < 180 * 20; i++) { T.dayStep(.05); max = Math.max(max, T.R.en.length); for (const id of T.BID) { const b = S.b[id]; if (!b.kind || T.KIND[b.kind].noise) minf = Math.min(minf, b.noise / T.maxNoise(b)); } }
  const dark = Object.keys(S.b).filter(id => S.b[id].dark).length, after = JSON.stringify(W().map(e => e.t + e.pipe + e.at.toFixed(2)));
  return { spawned: T.R.dayN, alive: T.R.en.length, maxAlive: max, fed: (T.R.fed || 0) - fed0, dark, minNoiseFrac: +minf.toFixed(2), waveUnchanged: before === after, phase: S.phase, over: S.over }; });
// a live one on screen for a shot
await p.evaluate(() => { const T = __tm; T.R.dsT = 0; T.dayStep(.05); T.R.dsT = 0; T.dayStep(.05); for (let i = 0; i < 60; i++) T.dayStep(.05); const e = T.R.en[0]; if (e) { const C = T.CAM; C.x = e.x - 180; C.z = e.y - 275; C.d = 260; C.el = .7; } }); await p.waitForTimeout(1500); await sh('1-day-straggler');
out.night = await p.evaluate(() => { const T = __tm; T.startNight(); return { en: T.R.en.length, q: T.R.q.length }; });
console.log(JSON.stringify({ errs, out }, null, 1)); await b.close(); })();
