const { chromium } = require('playwright'); const fs = require('fs');
// two Xbox pads, split-screen, started and driven from the pads alone
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.addInitScript(() => { const mk = i => ({ id: 'Xbox Wireless Controller', index: i, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
    const pads = window.__pads = [mk(0), mk(1)]; navigator.getGamepads = () => pads; window.__btn = (n, i, v) => { pads[n].buttons[i].pressed = !!v; pads[n].buttons[i].value = v ? 1 : 0; }; });
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const tap = async (n, i, hold = 300) => { await p.evaluate(([n, i]) => window.__btn(n, i, 1), [n, i]); await p.waitForTimeout(hold); await p.evaluate(([n, i]) => window.__btn(n, i, 0), [n, i]); await p.waitForTimeout(500); };
  const out = {};
  await p.evaluate(() => { window.__ph.SET.players = '2'; }); await tap(0, 9); await p.waitForTimeout(4000);
  out.start = await p.evaluate(() => ({ state: window.__ph.G.state, coop: window.__ph.G.coop, hint: document.getElementById('hint').innerText.slice(0, 200) }));
  const pos0 = await p.evaluate(() => window.__ph.PL.map(q => [q.pos.x, q.pos.z]));
  await p.evaluate(() => { window.__pads[1].axes[1] = -1; }); await p.waitForTimeout(1500); await p.evaluate(() => { window.__pads[1].axes[1] = 0; });
  const pos1 = await p.evaluate(() => window.__ph.PL.map(q => [q.pos.x, q.pos.z]));
  out.p1moved = Math.hypot(pos1[0][0] - pos0[0][0], pos1[0][1] - pos0[0][1]).toFixed(2); out.p2moved = Math.hypot(pos1[1][0] - pos0[1][0], pos1[1][1] - pos0[1][1]).toFixed(2);
  await tap(0, 5); await p.waitForTimeout(400); out.weapons = await p.evaluate(() => window.__ph.PL.map(q => q.weapon));
  await p.evaluate(() => window.__btn(1, 7, 1)); await p.waitForTimeout(800); out.p2fired = await p.evaluate(() => window.__ph.PL[1].mag); await p.evaluate(() => window.__btn(1, 7, 0));
  await p.screenshot({ path: '/home/user/pipehollow/pt-coop2pad.png' });
  await tap(1, 9); out.paused = await p.evaluate(() => window.__ph.G.state); await tap(1, 1); out.resumed = await p.evaluate(() => window.__ph.G.state);
  console.log(JSON.stringify({ out, errs }, null, 1)); await b.close();
})();
