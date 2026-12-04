const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const coop = process.argv[2] === '2';
  await p.evaluate(coop => { const H = window.__ph; H.SET.players = coop ? '2' : '1'; H.startGame(); for (const q of H.PL) q.hp = 1e6; H.G.waveActive = false; H.G.toSpawn = []; for (const m of H.foes.slice()) { m.hp = -1; H.killFoe(m); }
    const P0 = H.PL[0], fw = (d, s) => P0.pos.clone().set(P0.pos.x - Math.sin(P0.yaw) * d + Math.cos(P0.yaw) * s, 0, P0.pos.z - Math.cos(P0.yaw) * d - Math.sin(P0.yaw) * s);
    const a = H.spawnFoe('scout', fw(16, -6)), c = H.spawnFoe('walker', fw(22, 5)), d = H.spawnFoe('heavy', fw(34, -2));
    for (const m of [a, c, d]) { m.stun = 99; } a.hp = a.maxHp * .18; c.elite = true; c.perk = 'armored'; c.hp = c.maxHp * .62; d.intent = '→ JUNE'; d.labelDirty = true;
    if (coop) { H.PL[1].pos.copy(P0.pos); H.PL[1].pos.x += 2; H.PL[1].yaw = P0.yaw; } window.__t = [a, c, d]; }, coop);
  await p.waitForTimeout(2500);
  await p.evaluate(() => { const H = window.__ph, [a, c, d] = window.__t; H.damageFoe ? 0 : 0; c.hp -= c.maxHp * .22; d.hp -= d.maxHp * .3; });
  await p.waitForTimeout(250); await p.screenshot({ path: '/home/user/pipehollow/plates-' + (coop ? 'coop' : 'solo') + '.png' });
  console.log(JSON.stringify(errs)); await b.close();
})();
