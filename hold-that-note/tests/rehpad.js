const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.addInitScript(() => { const pad = window.__pad = { id: 'Xbox Wireless Controller', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [pad]; window.__btn = (i, v) => { pad.buttons[i].pressed = !!v; pad.buttons[i].value = v ? 1 : 0; }; });
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const tap = async (i, hold = 300) => { await p.evaluate(i => window.__btn(i, 1), i); await p.waitForTimeout(hold); await p.evaluate(i => window.__btn(i, 0), i); await p.waitForTimeout(500); };
  await tap(5); await tap(4); await p.screenshot({ path: '/home/user/pipehollow/pt-title-play.png' });
  await p.evaluate(() => window.__ph.startRehearsal ? window.__ph.startRehearsal() : document.getElementById('rehbtn').click()); await p.waitForTimeout(4000);
  const texts = [];
  texts.push(await p.evaluate(() => document.body.innerText.match(/.*(stick|move).*/i)?.[0]));
  await p.screenshot({ path: '/home/user/pipehollow/pt-reh.png' });
  await tap(9); await p.waitForTimeout(800); await p.screenshot({ path: '/home/user/pipehollow/pt-pause.png' });
  const pauseTxt = await p.evaluate(() => document.getElementById('pause').innerText.slice(0, 800));
  console.log(JSON.stringify({ texts, pauseTxt, errs })); await b.close();
})();
