const { chromium } = require('playwright'); const fs = require('fs');
// node tests/wpnlook.js <prefix>  -> each held weapon at rest, first person, HUD hidden
(async () => { const pre = process.argv[2] || '/home/user/pipehollow/pt-wpn'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1000, height: 600 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph);
  await p.evaluate(() => { const H = window.__ph; H.SET.players = '1'; H.startGame(); H.G.interT = 999; H.PL[0].hp = 1e6; H.PL[0].yaw = 2.4; });
  for (const w of [1, 2, 3, 4, 5]) { await p.evaluate(w => { const H = window.__ph; if (H.G.state === 'paused') H.resumeGame(); H.selectWeapon(w); document.getElementById('hud').style.visibility = 'hidden'; }, w); await p.waitForTimeout(2200); await p.screenshot({ path: pre + '-' + w + '.png' }); }
  console.log(JSON.stringify({ errs })); await b.close(); })();
