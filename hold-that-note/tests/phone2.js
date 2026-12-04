const { chromium, devices } = require('playwright'); const fs = require('fs');
// node phone2.js prefix "{x:.2,y:-.27,z:-.42}" "1,3,5"
(async () => {
  const [pre, vmt, ws] = [process.argv[2], process.argv[3] || '{}', (process.argv[4] || '1').split(',').map(Number)];
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices['iPhone 13 landscape'] }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  await p.evaluate(v => { const H = window.__ph; Object.assign(H.VMT, eval('(' + v + ')')); H.enableTouch && H.enableTouch(); H.SET.players = '1'; H.startGame(); H.PL[0].hp = 1e6; }, vmt);
  for (const w of ws) { await p.evaluate(w => { window.__ph.PL[0].weapon = w; }, w); await p.waitForTimeout(2500); await p.screenshot({ path: `${pre}-w${w}.png` }); }
  console.log(JSON.stringify({ errs })); await ctx.close(); await b.close();
})();
