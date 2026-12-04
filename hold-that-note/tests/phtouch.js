const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ ...devices['iPhone 13 landscape'] }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  await p.touchscreen.tap(400, 300); await p.waitForTimeout(500);
  const r = await p.evaluate(() => ({ touch: document.body.classList.contains('touch'), last: window.__ph.INPUT.last, rows: [...document.querySelectorAll('#opts-title .optlab')].map(e => e.textContent), kt: window.__ph.keyTxt('Hook [3] or pulse [E]') }));
  console.log(JSON.stringify({ r, errs })); await b.close(); })();
