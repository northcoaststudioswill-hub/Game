const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.addInitScript(() => { const pad = window.__pad = { id: 'Xbox', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [pad]; window.__btn = (i, v) => { pad.buttons[i].pressed = !!v; }; });
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  await p.evaluate(() => window.__btn(9, 1)); await p.waitForTimeout(400); await p.evaluate(() => window.__btn(9, 0)); await p.waitForTimeout(2500);
  const a = await p.evaluate(() => ({ st: window.__ph.G.state, lockless: window.__ph.G.lockless, locked: !!document.pointerLockElement }));
  await p.mouse.click(640, 360); await p.waitForTimeout(800);
  const c = await p.evaluate(() => ({ st: window.__ph.G.state, lockless: window.__ph.G.lockless, locked: !!document.pointerLockElement }));
  console.log(JSON.stringify({ a, c, errs })); await b.close();
})();
