const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  await p.evaluate(() => { const H = window.__ph; H.SET.players = '2'; H.startGame(); H.PL[0].hp = H.PL[1].hp = 1e6; H.G.interT = .1; });
  await p.waitForTimeout(4000);
  await p.evaluate(() => { const H = window.__ph, V = (x, z) => H.PL[0].pos.clone().set(x, 0, z);
    const P0 = H.PL[0], P1 = H.PL[1]; P1.pos.set(P0.pos.x + 5, P0.pos.y, P0.pos.z + 3);
    for (let i = 0; i < 4; i++) H.spawnFoe(['scout', 'heavy', 'walker', 'flyer'][i] || 'scout', V(P0.pos.x + Math.sin(P0.yaw + Math.PI) * 18 + i * 4 - 6, P0.pos.z + Math.cos(P0.yaw + Math.PI) * 18));
    P1.yaw = P0.yaw + .4;
    H.say('june', 'Gary, are you okay? Blink twice.', true); H.say('brick', 'Bro. BRO. Everybody act natural.', true); });
  await p.waitForTimeout(6000);
  for (const v of ['full', 'thin', 'off']) { await p.evaluate(v => { for (const x of ['full', 'thin', 'off']) document.body.classList.toggle('tv2-' + x, x === v); }, v); await p.waitForTimeout(700); await p.screenshot({ path: '/home/user/pipehollow/split-tv-' + v + '.png' }); }
  console.log(JSON.stringify({ errs, w: await p.evaluate(() => [window.__ph.G.wave, window.__ph.foes.length]) })); await b.close();
})();
