const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.addInitScript(() => { const pad = window.__pad = { id: 'Xbox Wireless Controller', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [pad]; window.__btn = (i, v) => { pad.buttons[i].pressed = !!v; pad.buttons[i].value = v ? 1 : 0; }; });
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const tap = async (i, hold = 300) => { await p.evaluate(i => window.__btn(i, 1), i); await p.waitForTimeout(hold); await p.evaluate(i => window.__btn(i, 0), i); await p.waitForTimeout(500); };
  await tap(9); await p.waitForTimeout(4000); await tap(8); await p.waitForTimeout(200);
  const toast = await p.evaluate(() => document.getElementById('toast').textContent); await p.screenshot({ path: '/home/user/pipehollow/pt-flag.png' });
  await p.waitForTimeout(1500); await p.keyboard.press('F8'); await p.waitForTimeout(500);
  const st = await p.evaluate(() => window.__ph.G.state);
  await p.evaluate(() => { const H = window.__ph; H.gameOver('silence'); }); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => ({ flags: window.__ph.G.flags, vs: document.getElementById('gs-vs').innerText, ls: JSON.parse(localStorage.getItem('ph_flags')).length }));
  await p.screenshot({ path: '/home/user/pipehollow/pt-flags-over.png' });
  console.log(JSON.stringify({ toast, st, r, errs }, null, 1)); await b.close();
})();
