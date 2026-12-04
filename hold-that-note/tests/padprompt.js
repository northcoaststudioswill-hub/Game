const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.addInitScript(() => { const pad = window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [pad]; window.__btn = (i, v) => { pad.buttons[i].pressed = !!v; pad.buttons[i].value = v ? 1 : 0; }; });
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const tap = async (i, hold = 400) => { await p.evaluate(i => window.__btn(i, 1), i); await p.waitForTimeout(hold); await p.evaluate(i => window.__btn(i, 0), i); await p.waitForTimeout(500); };
  const out = {}; const st = () => p.evaluate(() => ({ last: window.__ph.INPUT.last, pad: window.__ph.usePad(), touch: document.body.classList.contains('touch'), slots: ['slot1','slot2','slot3','slot5','slot6','slot4'].map(i => document.querySelector('#' + i + ' .k').textContent).join(' '), go: document.getElementById('padgo').textContent }));
  out.load = await st();
  await tap(5); out.afterRB = await st(); await p.screenshot({ path: '/home/user/pipehollow/pt-title-pad.png' });
  await tap(4);
  await tap(9); await p.waitForTimeout(5000); out.game = await st();
  out.kt = await p.evaluate(() => [window.__ph.keyTxt('Hook [3] or pulse [E] them'), window.__ph.keyTxt('Tip: hold left click with a gongshell'), document.querySelector('#hype').lastChild.textContent]);
  await p.screenshot({ path: '/home/user/pipehollow/pt-game-pad.png' });
  await p.mouse.move(500, 500); await p.mouse.move(700, 600, { steps: 8 }); await p.waitForTimeout(300); out.mouse = await st();
  out.kt2 = await p.evaluate(() => window.__ph.keyTxt('Hook [3] or pulse [E] them'));
  // a stray tap on a touch-screen laptop
  await p.evaluate(() => window.dispatchEvent(new Event('touchstart'))); await p.waitForTimeout(300); out.strayTouch = await st();
  await tap(0); out.backToPad = await st(); out.state = await p.evaluate(() => window.__ph.G.state);
  console.log(JSON.stringify({ out, errs }, null, 1)); await b.close();
})();
