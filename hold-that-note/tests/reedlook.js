const { chromium } = require('playwright'); const fs = require('fs');
// node tests/reedlook.js <prefix> [types]  -> close-up photo-camera shots of each Reedkin type going about its business (player is invulnerable)
(async () => { const pre = process.argv[2] || '/home/user/pipehollow/pt-reed', types = (process.argv[3] || 'scout,walker,heavy,jumper,flyer,conductor,boss').split(',');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 800, height: 520 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph);
  await p.evaluate(() => { const H = window.__ph; H.SET.players = '1'; H.startGame(); H.G.interT = 999; H.PL[0].hp = 1e6; H.PL[0].maxHp = 1e6; });
  for (const ty of types) {
    await p.evaluate(ty => { const H = window.__ph; H.foes.slice().forEach(m => { H.scene.remove(m.root); H.scene.remove(m.label); }); H.foes.length = 0; H.PL[0].hp = 1e6; const P0 = H.PL[0]; const m = H.spawnFoe(ty, P0.pos.clone().set(P0.pos.x + 26, 0, P0.pos.z - 18)); window.__m = m;
      const k = m.scale; H.G.photo = { p: () => [m.pos.x + Math.sin(m.yaw + .9) * 15 * k, m.pos.y + 6 * k, m.pos.z + Math.cos(m.yaw + .9) * 15 * k], l: () => [m.pos.x, m.pos.y + 4.6 * k, m.pos.z], fov: 42 }; }, ty);
    for (let i = 0; i < 3; i++) { await p.evaluate(() => { const H = window.__ph; if (H.G.state === 'paused') H.resumeGame(); H.PL[0].hp = 1e6; document.getElementById('hud').style.visibility = 'hidden'; }); await p.waitForTimeout(i ? 1600 : 2600); await p.screenshot({ path: pre + '-' + ty + i + '.png' }); }
  }
  console.log(JSON.stringify({ errs })); await b.close(); })();
