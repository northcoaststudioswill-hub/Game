const { chromium } = require('playwright'); const fs = require('fs');
const F = process.argv[2] || 'index.html';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/' + F); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const r = {};
  r.s1 = await p.evaluate(() => { const H = window.__ph; H.startGame(); const d = H.D(); return [H.G.season, d.hp, d.dmg, document.getElementById('banner').innerText.replace(/\n/g, ' | ')]; });
  await p.evaluate(() => { const H = window.__ph; H.META.wins = 2; H.quitToTitle ? H.quitToTitle() : 0; H.refreshOpts && H.refreshOpts(); });
  await p.waitForTimeout(800); r.title = await p.evaluate(() => document.getElementById('besttxt').textContent);
  r.s3 = await p.evaluate(() => { const H = window.__ph; H.startGame(); const d = H.D(); const before = H.G.score; H.addScore(100); return [H.G.season, +d.hp.toFixed(3), +d.dmg.toFixed(3), +d.count.toFixed(3), H.G.score - before, document.getElementById('banner').innerText.replace(/\n/g, ' | ')]; });
  await p.waitForTimeout(1500); await p.screenshot({ path: '/home/user/pipehollow/pt-season.png' });
  r.after = await p.evaluate(() => { const H = window.__ph; H.setTwist && H.setTwist(3); return H.D().hp; });
  await p.evaluate(() => { window.__ph.META.wins = 0; });
  console.log(JSON.stringify({ r, errs }, null, 1)); await b.close();
})();
