const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const r = {};
  r.a = await p.evaluate(async () => {
    const H = window.__ph, G = H.G, o = {}; const wait = ms => new Promise(f => setTimeout(f, ms));
    H.SET.quality = 'low'; H.SET.players = '2'; H.applyQuality(); H.startGame(); G.lockless = true; await wait(500);
    o.coop = G.coop; o.body = document.body.className; G.interT = 999;
    G.wave = 4; G.waveActive = true; const f1 = H.spawnFoe('walker', { x: -6, y: 0, z: -4 }), f2 = H.spawnFoe('flyer', { x: 8, y: 0, z: 0 });
    H.PL[0].pitch = .1; H.PL[1].pitch = .1; H.PL[1].yaw = -.3;
    // P2 fires via shared keyboard
    window.dispatchEvent(new Event('x')); document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' })); document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
    await wait(2500); o.p2ammo = H.PL[1].rifleAmmo; o.p2z = H.PL[1].pos.z; o.bolts = H.bolts.length;
    document.dispatchEvent(new KeyboardEvent('keyup', { code: 'Enter' })); document.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp' }));
    return o;
  });
  await p.screenshot({ path: 'coop1.png' });
  r.b = await p.evaluate(async () => {
    const H = window.__ph, G = H.G, o = {}; const wait = ms => new Promise(f => setTimeout(f, ms));
    H.use(H.PL[1]); H.hurtPlayer(999); H.use(H.PL[0]); o.p2down = H.PL[1].down; o.state = G.state;
    H.PL[0].pos.copy(H.PL[1].pos); H.PL[0].pos.x += 1; for (const m of H.foes.slice()) H.killFoe(m, 'head'); G.waveActive = true; G.toSpawn = ['walker']; G.spawnT = 99;
    await wait(600); o.reviveT = H.PL[1].reviveT; await wait(200);
    return o;
  });
  await p.screenshot({ path: 'coop2.png' });
  r.c = await p.evaluate(async () => {
    const H = window.__ph, G = H.G, o = {}; const wait = ms => new Promise(f => setTimeout(f, ms));
    H.PL[1].reviveT = 2.99; await wait(700); o.p2downAfter = H.PL[1].down; o.p2hp = H.PL[1].hp;
    H.use(H.PL[0]); H.selectWeapon(2); H.throwCharge(); H.selectWeapon(3); H.fireHarpoon(); H.firePulse(); H.PL[0].inp.dash = true; await wait(500);
    H.use(H.PL[1]); H.hurtPlayer(9999); H.use(H.PL[0]); H.hurtPlayer(9999); o.end = G.state; await wait(2200); return o;
  });
  await p.screenshot({ path: 'coop3.png' });
  r.errs = errs; console.log(JSON.stringify(r)); await b.close();
})();
