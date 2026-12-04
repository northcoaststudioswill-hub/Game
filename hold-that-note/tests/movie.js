const { chromium, devices } = require('playwright'); const fs = require('fs');
// node tests/movie.js <prefix> [device] [coop]  -> one screenshot per shot of the cold open, then checks skip and the hand-off to the show
(async () => {
  const pre = process.argv[2] || '/home/user/pipehollow/pt-mov', dev = process.argv[3], coop = process.argv[4] === 'coop';
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext(dev && dev !== '-' ? { ...devices[dev] } : { viewport: { width: 1280, height: 720 } }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  if (dev && dev !== '-') { await p.touchscreen.tap(10, 10); await p.waitForTimeout(500); }
  const n = await p.evaluate(c => { const H = window.__ph; if (c) { H.SET.players = '2'; } H.G.coop = !!c; H.playMovie(true); return H.MOV().length; }, coop);
  const out = [];
  for (let i = 0; i < n; i++) {
    const at = await p.evaluate(i => { const H = window.__ph; H.mShot(i); const S = H.MOV()[i]; H.MOVIE.st = S.reed ? 4.9 : S.d * .62; return S.d; }, i);
    await p.waitForTimeout(i === 4 ? 9000 : 1500);
    await p.screenshot({ path: pre + '-' + String(i).padStart(2, '0') + '.png' });
    out.push(await p.evaluate(() => ({ st: window.__ph.G.state, cap: document.getElementById('mcap').textContent.slice(0, 40), props: window.__ph.MOVIE.props.length })));
  }
  // skip with a key: the show should start
  await p.keyboard.press('KeyX'); await p.waitForTimeout(1500);
  const after = await p.evaluate(() => ({ st: window.__ph.G.state, seen: window.__ph.META.introSeen, foes: window.__ph.foes.length, movieHidden: document.getElementById('movie').classList.contains('hidden') }));
  if (after.st !== 'playing' || !after.seen || after.foes || !after.movieHidden) errs.push('handoff ' + JSON.stringify(after)); if (out.some(o => o.st !== 'movie' || !o.cap)) errs.push('shot');
  console.log(JSON.stringify({ errs, out, after })); await ctx.close(); await b.close();
})();
