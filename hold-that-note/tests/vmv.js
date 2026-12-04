const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  await p.evaluate(() => { const H = window.__ph; H.SET.players = '2'; H.startGame(); });
  await p.waitForTimeout(2000);
  const V = eval(process.argv[2]); let i = 0;
  for (const v of V) { await p.evaluate(v => Object.assign(window.__ph.VM2, v), v); await p.waitForTimeout(1200); await p.screenshot({ path: 'vmv-' + (i++) + '.png', clip: { x: 0, y: 0, width: 640, height: 720 } }); }
  console.log(JSON.stringify(errs)); await b.close();
})();
