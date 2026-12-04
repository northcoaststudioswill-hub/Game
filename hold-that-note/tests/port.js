const { chromium, devices } = require('playwright'); const fs = require('fs');
// node port.js prefix [file]  -> portrait shots: title, in-game, pause, door pick, game over
(async () => {
  const pre = process.argv[2] || '/home/user/pipehollow/pt-port', F = process.argv[3] || 'index.html', dev = process.argv[4] || 'iPhone 13';
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices[dev] }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/' + F); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  await p.touchscreen.tap(10, 10); await p.waitForTimeout(800); await p.screenshot({ path: pre + '-title.png' });
  await p.evaluate(() => { const H = window.__ph; H.SET.players = '1'; H.startGame(); H.PL[0].hp = 1e6; }); await p.waitForTimeout(3000);
  await p.evaluate(() => { const H = window.__ph, P0 = H.PL[0]; const fw = (d, s) => P0.pos.clone().set(P0.pos.x - Math.sin(P0.yaw) * d + Math.cos(P0.yaw) * s, 0, P0.pos.z - Math.cos(P0.yaw) * d - Math.sin(P0.yaw) * s); const m = H.spawnFoe('walker', fw(18, 2)); m.stun = 99; });
  await p.waitForTimeout(2500); await p.screenshot({ path: pre + '-game.png' });
  await p.evaluate(() => window.__ph.pauseGame()); await p.waitForTimeout(600); await p.screenshot({ path: pre + '-pause.png' }); await p.evaluate(() => window.__ph.resumeGame());
  await p.evaluate(() => { const H = window.__ph; H.offerTunings && H.offerTunings(); }); await p.waitForTimeout(900); await p.screenshot({ path: pre + '-pick.png' });
  await p.evaluate(() => { const H = window.__ph; H.G.pick && H.chooseTuning(0); H.gameOver('silence'); }); await p.waitForTimeout(2600); await p.screenshot({ path: pre + '-over.png' });
  console.log(JSON.stringify({ errs, vp: p.viewportSize(), body: await p.evaluate(() => document.body.className) })); await ctx.close(); await b.close();
})();
