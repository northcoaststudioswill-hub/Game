const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const out = {};
  await p.evaluate(() => { const H = window.__ph; H.SET.players = '1'; H.startGame(); H.G.lockless = true; H.G.interT = 999; H.G.waveActive = false; H.G.toSpawn = []; for (const m of H.foes.slice()) { m.hp = -1; H.killFoe(m); } const P = H.PL[0]; P.pos.set(0, H.heightAt(0, 14), 14); P.hp = 1e6; P.yaw = 0; P.pitch = -.05;
    window.__m = H.spawnFoe('walker', { x: 0, y: 0, z: -6 }); window.__m.fireT = 99; window.__m.actCd = 99; });
  await p.waitForTimeout(1300); out.rise = await p.evaluate(() => { const m = window.__m, H = window.__ph; return [+m.riseT.toFixed(2), +(m.pos.y - H.heightAt(m.pos.x, m.pos.z)).toFixed(2)]; }); await p.screenshot({ path: 'anim-rise.png' });
  await p.waitForTimeout(5000); out.risen = await p.evaluate(() => { const m = window.__m, H = window.__ph; return [+m.riseT.toFixed(2), +(m.pos.y - H.heightAt(m.pos.x, m.pos.z)).toFixed(2)]; });
  // hit reaction
  out.hit = await p.evaluate(async () => { const H = window.__ph, m = window.__m; m.fireT = 99; m.actCd = 99; const c = H.camera.position.clone(); const pt = m.pos.clone(); pt.y += 7; H.damageFoe(m, 60, 'head', pt); await new Promise(r => setTimeout(r, 120)); return { sp: Object.fromEntries(Object.entries(m.sp).map(([k, v]) => [k, +v.toFixed(3)])), notes: H.notesFx.length, rx: +m.P.torso.rotation.x.toFixed(3), hx: +m.P.head.rotation.x.toFixed(3) }; });
  await p.waitForTimeout(250); await p.screenshot({ path: 'anim-hit.png' });
  // reload: drain mag then hold fire
  out.mag0 = await p.evaluate(() => { const P = window.__ph.PL[0]; P.mag = 1; P.yaw = 1.2; return [P.mag, P.rifleAmmo]; });
  await p.evaluate(() => { window.__ph.PL[0].md = true; }); await p.waitForTimeout(1500); await p.evaluate(() => { window.__ph.PL[0].md = false; });
  out.rl1 = await p.evaluate(() => { const P = window.__ph.PL[0]; return { mag: P.mag, res: P.rifleAmmo, reloading: P.reloading, t: +P.reloadT.toFixed(2), ej: P.ejected }; });
  await p.waitForFunction(() => { const P = window.__ph.PL[0]; return P.reloading && P.reloadT > .4; }, null, { timeout: 20000 }); await p.screenshot({ path: 'anim-reload.png' });
  await p.waitForFunction(() => !window.__ph.PL[0].reloading, null, { timeout: 30000 });
  out.rl2 = await p.evaluate(() => { const P = window.__ph.PL[0]; return { mag: P.mag, res: P.rifleAmmo, over: P.overN, spent: window.__ph.debris.filter(d => d.steam !== undefined).length }; });
  // perfect reload
  await p.evaluate(() => { const H = window.__ph, P = H.PL[0]; P.mag = 3; H.use(P); H.startReload(); });
  await p.waitForFunction(() => { const P = window.__ph.PL[0]; return P.reloadT / 1.5 > .47; }, null, { timeout: 20000 });
  out.perf = await p.evaluate(() => { const H = window.__ph, P = H.PL[0]; H.use(P); const u = +(P.reloadT / 1.5).toFixed(2); H.startReload(); return { u, reloading: P.reloading, mag: P.mag, over: P.overN }; });
  // jam
  await p.evaluate(() => { const H = window.__ph, P = H.PL[0]; P.mag = 0; P.overN = 0; H.use(P); H.startReload(); H.startReload(); });
  out.jam = await p.evaluate(() => { const P = window.__ph.PL[0]; return { jam: +P.rlJam.toFixed(2), reloading: P.reloading }; });
  await p.waitForTimeout(400); await p.screenshot({ path: 'anim-jam.png' });
  // scorch from a wall hit + kill
  out.kill = await p.evaluate(async () => { const H = window.__ph, m = window.__m; H.scorch(m.pos.x + 3, m.pos.z + 3, .6, 0x58f0e8); const n0 = H.debris.length; m.lastHitX = .5; H.damageFoe(m, 99999, 'head', m.pos.clone().setY(m.pos.y + 7)); return { dead: m.dead, debris: H.debris.length - n0, notes: H.notesFx.length, scorch: H.scorches.length }; });
  await p.evaluate(() => { const H = window.__ph, P = H.PL[0]; P.yaw = 0; }); await p.waitForTimeout(700); await p.screenshot({ path: 'anim-death.png' });
  console.log(JSON.stringify({ out, errs })); await b.close();
})();
