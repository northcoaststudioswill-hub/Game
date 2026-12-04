const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  await p.addStyleTag({ content: 'body > *:not(canvas){opacity:0!important}' });
  await p.evaluate(() => { const H = window.__ph; H.SET.quality = 'high'; H.SET.players = '1'; H.startGame(); H.G.interT = 1e9; H.G.waveActive = false; H.G.toSpawn = []; for (const m of H.foes.slice()) { m.hp = -1; H.killFoe(m); } const P = H.PL[0]; P.hp = 1e6; P.pos.set(0, 0, 10); });
  await p.waitForTimeout(2500);
  // a fixed third-person shot through the replay camera
  const shot = async (x, y, z, a, sc, name, wait = 900) => { await p.evaluate(([x, y, z, a, sc]) => { const R = window.__ph.REPLAY; R.t = 999; R.r = 0; R.c = window.__ph.camera.position.clone().set(x, y, z); R.a = a; R.sc = sc; }, [x, y, z, a, sc]); await p.waitForTimeout(wait); await p.evaluate(() => { window.__ph.REPLAY.r = 0; }); await p.screenshot({ path: name }); };
  await shot(-15, 2, 30, Math.PI * .85, 1.1, 'st2-podium.png', 1500);
  await shot(18, 10, 40, Math.PI * .9, 2.2, 'st2-giant.png', 1500);
  await shot(-47, 10, -10, Math.PI * .45, 2.2, 'st2-bleach.png', 1500);
  // crew close-ups: normal, duck, run, down
  await shot(15, 1.5, 3, -1.9, .55, 'st2-crew-op.png');
  await p.evaluate(() => { const H = window.__ph; const m = H.spawnFoe('walker', { x: 26, y: 0, z: 10 }); m.riseT = m.riseD; m.introT = 0; m.fireT = 99; m.actCd = 99; m.speed = 0; window.__w = m; });
  await shot(15, 1.5, 3, -1.9, .55, 'st2-crew-duck.png', 1800);
  await p.evaluate(() => { window.__w.pos.set(19, window.__w.pos.y, 6); });
  await shot(15, 1.5, 3, -1.9, .9, 'st2-crew-run.png', 2500);
  await p.evaluate(() => { for (const m of window.__ph.foes.slice()) { m.hp = -1; window.__ph.killFoe(m); } const H = window.__ph, S = H.STUDIO; H.studioShot({ kind: 'crew', ref: S.crew[1] }, S.crew[1].g.position.clone(), H.PL[0]); H.studioShot({ kind: 'cam', ref: S.cams[1] }, S.cams[1].hp.clone(), H.PL[0]); });
  await shot(-14, 1.5, -21, 2.6, .7, 'st2-crew-down.png', 1500);
  // lamp shot + red light show at dusk
  await p.evaluate(() => { const H = window.__ph, S = H.STUDIO; H.studioShot({ kind: 'lamp', ref: S.beams[1] }, S.beams[1].wp.clone(), H.PL[0]); H.G.wave = 9; H.G.dusk = .85; });
  await shot(-20, 14, 8, 2.2, 1.0, 'st2-lamp.png', 1500);
  await p.evaluate(() => { const H = window.__ph; const m = H.spawnFoe('boss', { x: 0, y: 0, z: -30 }); m.riseT = m.riseD; m.introT = 0; m.fireT = 99; m.actCd = 99; window.__b = m; });
  await shot(0, 6, -8, 0, 4.5, 'st2-red.png', 1500);
  const sh = await p.evaluate(() => ({ show: window.__ph.STUDIO.showT, k: window.__ph.STUDIO.showK }));
  await p.evaluate(() => { const H = window.__ph, m = window.__b; m.hp = -1; H.killFoe(m); H.REPLAY.t = 0; });
  await p.evaluate(() => { const H = window.__ph; H.REPLAY.t = 0; });
  await shot(0, 6, -8, 0, 4.5, 'st2-gold.png', 1500);
  const sh2 = await p.evaluate(() => ({ show: window.__ph.STUDIO.showT, k: window.__ph.STUDIO.showK }));
  console.log(JSON.stringify({ sh, sh2, errs })); await b.close();
})();
