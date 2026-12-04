const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 740, height: 360 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const r = {}; r.touchOn = await p.evaluate(() => [__ph.TOUCH.on, __ph.SET.quality, document.body.className]);
  await p.screenshot({ path: 'm-title.png' });
  await p.evaluate(() => document.getElementById('startbtn').scrollIntoView()); await p.tap('#startbtn'); await p.waitForTimeout(1500);
  r.state = await p.evaluate(() => __ph.G.state);
  const cdp = await ctx.newCDPSession(p); const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const before = await p.evaluate(() => ({ x: __ph.player.pos.x, z: __ph.player.pos.z, yaw: __ph.player.yaw, ammo: __ph.PL[0].rifleAmmo }));
  await T('touchStart', [{ x: 120, y: 250, id: 1 }]); await T('touchMove', [{ x: 120, y: 200, id: 1 }]);
  await T('touchMove', [{ x: 120, y: 200, id: 1 }, { x: 500, y: 150, id: 2 }]).catch(() => {});
  await T('touchStart', [{ x: 120, y: 200, id: 1 }, { x: 500, y: 150, id: 2 }]); await T('touchMove', [{ x: 120, y: 200, id: 1 }, { x: 560, y: 150, id: 2 }]);
  await p.waitForTimeout(1500); await p.screenshot({ path: 'm-play.png' });
  r.mid = await p.evaluate(() => ({ mx: __ph.TOUCH.mx, my: __ph.TOUCH.my, x: __ph.player.pos.x, z: __ph.player.pos.z, yaw: __ph.player.yaw }));
  await T('touchEnd', []); r.before = before; r.afterEnd = await p.evaluate(() => [__ph.TOUCH.mx, __ph.TOUCH.my, __ph.TOUCH.stickId]);
  // fire button hold
  const fb = await p.locator('#tfire').boundingBox(); await T('touchStart', [{ x: fb.x + 40, y: fb.y + 40, id: 3 }]); await p.waitForTimeout(1500); await T('touchEnd', []);
  r.ammoAfter = await p.evaluate(() => __ph.PL[0].rifleAmmo);
  await p.tap('#slot2'); r.weapon = await p.evaluate(() => __ph.PL[0].weapon); await p.tap('#slot4'); r.pulseCd = await p.evaluate(() => __ph.PL[0].pulseCd);
  await p.tap('#tjump'); await p.evaluate(() => { __ph.G.wave = 3; __ph.offerTunings(); __ph.G.waveActive = false; }); await p.waitForTimeout(600); await p.screenshot({ path: 'm-pick.png' });
  await p.tap('.card:nth-child(2)'); r.picked = await p.evaluate(() => [__ph.G.up.names, __ph.G.pick]);
  await p.tap('#tpause'); r.paused = await p.evaluate(() => __ph.G.state); await p.screenshot({ path: 'm-pause.png' });
  r.errs = errs; console.log(JSON.stringify(r)); await b.close();
})();
