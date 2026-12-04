const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const out = {};
  out.rehbtn = await p.evaluate(() => document.getElementById('rehbtn').textContent);
  await p.mouse.click(640, 20); await p.waitForTimeout(2500);
  out.audio = await p.evaluate(() => { const A = window.__ph.A_ref(); return { ctx: !!A.ctx, state: A.ctx && A.ctx.state, mus: !!A.mus, step: window.__ph.MUS.step, gain: A.mus && +A.mus.gain.value.toFixed(3) }; });
  await p.screenshot({ path: 'full-title.png' });
  await p.click('#rehbtn'); await p.waitForTimeout(1500);
  out.reh0 = await p.evaluate(() => ({ reh: window.__ph.G.rehearsal, i: window.__ph.G.reh.i, card: document.querySelector('#rehcard .rt').textContent.slice(0, 60), waves: window.__ph.G.waveActive }));
  await p.evaluate(() => { const R = window.__ph.G.reh; R.moved = 30; R.turned = 5; }); await p.waitForFunction(() => window.__ph.G.reh.i === 1, null, { timeout: 30000 });
  out.reh1 = await p.evaluate(() => window.__ph.G.reh.i);
  await p.evaluate(() => { const H = window.__ph; H.rehNext(); H.rehNext(); }); await p.waitForTimeout(500); // skip jump + dash -> shoot
  out.shoot = await p.evaluate(() => { const H = window.__ph; return { i: H.G.reh.i, dummies: H.G.reh.dummies.length, dummy: H.G.reh.dummies[0] && H.G.reh.dummies[0].dummy }; });
  console.log(JSON.stringify(out)); await p.waitForTimeout(5000); await p.screenshot({ path: 'full-reh.png' }); console.log(await p.evaluate(() => JSON.stringify({ i: window.__ph.G.reh.i, d: window.__ph.G.reh.dummies.length, foes: window.__ph.foes.length })));
  out.dummyStill = await p.evaluate(() => { const m = window.__ph.G.reh.dummies[0]; return [+m.pos.x.toFixed(2), +m.pos.z.toFixed(2), m.fireT]; });
  await p.evaluate(() => { const H = window.__ph; for (const m of H.G.reh.dummies) H.damageFoe(m, 9999, 'head', m.pos.clone()); }); await p.waitForFunction(() => window.__ph.G.reh.i === 4, null, { timeout: 30000 });
  out.afterShoot = await p.evaluate(() => window.__ph.G.reh.i);
  // walk remaining steps via rehNext, checking each init runs
  for (let k = 0; k < 6; k++) { await p.evaluate(() => window.__ph.rehNext()); await p.waitForTimeout(300); }
  out.last = await p.evaluate(() => ({ i: window.__ph.G.reh.i, t: document.querySelector('#rehcard .rt').textContent.slice(0, 40) }));
  await p.evaluate(() => { window.__ph.PL[0].md = false; }); await p.waitForTimeout(500); await p.evaluate(() => { window.__ph.PL[0].md = true; }); await p.waitForTimeout(3000); await p.evaluate(() => { window.__ph.PL[0].md = false; });
  out.live = await p.evaluate(() => ({ reh: window.__ph.G.rehearsal, tut: window.__ph.META.tut, eps: window.__ph.META.eps, state: window.__ph.G.state }));
  // real game: a few kills then game over
  await p.evaluate(() => { const H = window.__ph; H.G.st.shots = 40; H.G.st.hits = 22; H.G.st.perfect = 2; H.G.kills = 7; H.G.st.wk = { bolt: 5, gong: 2 }; H.G.st.combo = 4; H.gameOver('test'); });
  await p.waitForTimeout(3500); out.over = await p.evaluate(() => ({ stats: document.getElementById('gs-stats').innerText.replace(/\n/g, ' | '), career: window.__ph.META.career })); await p.screenshot({ path: 'full-over.png' });
  await p.click('#titlebtn'); await p.waitForTimeout(800);
  out.title = await p.evaluate(() => ({ state: window.__ph.G.state, rehbtn: document.getElementById('rehbtn').textContent, foes: window.__ph.foes.length }));
  await p.click('#tabs button[data-tab=records]'); await p.waitForTimeout(500); await p.screenshot({ path: 'full-records.png' });
  console.log(JSON.stringify({ out, errs }, null, 1)); await b.close();
})();
