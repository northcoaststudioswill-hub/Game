const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  await p.screenshot({ path: 'title.png' });
  const out = await p.evaluate(async () => {
    const H = window.__ph, G = H.G, r = {}; const wait = ms => new Promise(f => setTimeout(f, ms));
    H.SET.quality = 'low'; H.applyQuality(); H.startGame(); G.lockless = true; await wait(300);
    // flyer
    G.wave = 4; G.waveActive = true; G.toSpawn.length = 0;
    const f = H.spawnFoe('flyer', { x: 0, y: 0, z: -20 }); H.player.pos.set(0, 0, 14); H.player.yaw = 0; H.player.pitch = .25;
    await wait(4000); r.flyAlt = f.alt; r.flyY = f.pos.y; r.shots = H.enemyShots.length; r.hp0 = H.player.hp;
    window.__f = f; return r;
  });
  await p.screenshot({ path: 'flyer.png' });
  const out2 = await p.evaluate(async () => {
    const H = window.__ph, G = H.G, r = {}, f = window.__f; const wait = ms => new Promise(f => setTimeout(f, ms));
    f.stun = 3; await wait(1500); r.stunAlt = f.alt; r.tilt = f.tilt; await wait(2500); r.riseAlt = f.alt;
    H.damageFoe(f, 9999, 'head'); r.foes = H.foes.length; G.toSpawn.length = 0;
    await wait(300); r.pick = G.pick && G.pick.map(u => u.id); r.pickVisible = !document.getElementById('pick').classList.contains('hidden'); r.waveActive = G.waveActive;
    return r;
  });
  await p.screenshot({ path: 'pick.png' });
  await p.keyboard.press('Digit2');
  const out3 = await p.evaluate(async () => {
    const H = window.__ph, G = H.G, r = {}; const wait = ms => new Promise(f => setTimeout(f, ms));
    r.names = G.up.names.slice(); r.up = JSON.stringify(G.up); r.pickAfter = G.pick; r.weapon = G.weapon;
    // all upgrades apply without error
    H.UPG.forEach(u => u.f(G.up)); r.up2 = JSON.stringify(G.up); r.maxHp = H.player.maxHp;
    H.firePulse(); H.selectWeapon(1); H.fireRifle(); H.selectWeapon(3); H.fireHarpoon(); H.selectWeapon(2); H.throwCharge();
    r.comp = [4, 5, 6, 8, 10].map(n => { const c = {}; H.composition(n).forEach(t => c[t] = (c[t] || 0) + 1); return n + ':' + JSON.stringify(c); });
    G.wave = 9; G.dusk = .85; H.applyDusk(.85); G.interT = 99; H.player.hp = 999; for (let i = 0; i < 3; i++) H.spawnFoe(['flyer', 'walker', 'scout'][i], { x: -12 + i * 12, y: 0, z: -22 }); G.waveActive = true;
    H.player.pos.set(0, 0, 20); H.player.yaw = 0; H.player.pitch = .2; await wait(2500); return r;
  });
  await p.screenshot({ path: 'night.png' });
  const out4 = await p.evaluate(async () => { const H = window.__ph; H.hurtPlayer(99999); await new Promise(f => setTimeout(f, 2200)); return document.getElementById('gs-up').textContent; });
  await p.screenshot({ path: 'over.png' });
  console.log(JSON.stringify({ out, out2, out3, out4, errs }, null, 1)); await b.close();
})();
