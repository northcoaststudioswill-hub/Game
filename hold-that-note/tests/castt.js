const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  await p.addStyleTag({ content: '#hud > *:not(#topleft){opacity:0!important}' });
  const out = {};
  await p.evaluate(() => { const H = window.__ph; H.SET.players = '1'; H.startGame(); H.G.interT = 1e9; H.G.waveActive = false; H.G.toSpawn = []; for (const m of H.foes.slice()) { m.hp = -1; H.killFoe(m); } H.PL[0].hp = 1e6; H.PL[0].maxHp = 1e6;
    H.CPAIRS.push(['marcus', 'erin', ['Line one from Marcus.', 'Line two from Erin.', 'Line three from Marcus.']]); const c = H.CAST.marcus; c.nt = 0; });
  await p.waitForTimeout(3000);
  out.chat = await p.evaluate(() => { const H = window.__ph, m = H.CAST.marcus, e = H.CAST.erin; return { mst: m.st, est: e.st, mpos: [m.x.toFixed(1), m.z.toFixed(1)], dist: Math.hypot(m.x - e.x, m.z - e.z).toFixed(1), line: m.line + '|' + e.line }; });
  // look at them
  await p.evaluate(() => { const H = window.__ph, e = H.CAST.erin, P = H.PL[0]; P.pos.set(e.x + 6, H.heightAt(e.x + 6, e.z + 4), e.z + 4); P.yaw = Math.atan2(6, 4); P.pitch = -.15; });
  await p.waitForTimeout(6000); await p.screenshot({ path: 'cast-chat.png' });
  out.chat2 = await p.evaluate(() => { const H = window.__ph, m = H.CAST.marcus, e = H.CAST.erin; return { mst: m.st, est: e.st, dist: Math.hypot(m.x - e.x, m.z - e.z).toFixed(1), line: m.line + '|' + e.line }; });
  // a scout near June -> flee
  await p.evaluate(() => { const H = window.__ph, j = H.CAST.june; const m = H.spawnFoe('scout', { x: j.x + 6, y: 0, z: j.z }); m.riseT = m.riseD; m.introT = 0; m.fireT = 99; m.speed = 0; window.__s = m; window.__j0 = [j.x, j.z]; });
  await p.waitForTimeout(2500);
  out.flee = await p.evaluate(() => { const j = window.__ph.CAST.june; return { st: j.st, moved: Math.hypot(j.x - window.__j0[0], j.z - window.__j0[1]).toFixed(1) }; });
  // hunter: force June as target
  await p.evaluate(() => { const H = window.__ph, j = H.CAST.june, m = window.__s; m.aim0 = m.aim; m.aim = 'cast'; m.castT = j; m.fireT = 99; });
  await p.waitForTimeout(6000);
  out.hunt = await p.evaluate(() => { const H = window.__ph, j = H.CAST.june, m = window.__s; return { hp: +j.hp.toFixed(1), out: j.out, d: Math.hypot(m.pos.x - j.x, m.pos.z - j.z).toFixed(1), bite: m.bite }; });
  // write out + revive
  await p.evaluate(() => { const H = window.__ph; for (const m of H.foes.slice()) { m.hp = -1; H.killFoe(m); } const g = H.CAST.gary; H.writeOut(g); const P = H.PL[0]; P.pos.set(g.x + 1.5, H.heightAt(g.x + 1.5, g.z), g.z + 4); P.yaw = Math.atan2(1.5, 4) ; P.pitch = -.3; });
  await p.waitForTimeout(800); await p.screenshot({ path: 'cast-out.png' });
  const ot = await p.evaluate(() => ({ out: window.__ph.CAST.gary.out, box: document.getElementById('castbox').textContent }));
  await p.evaluate(() => { const H = window.__ph, g = H.CAST.gary, P = H.PL[0]; P.pos.set(g.x + 1, H.heightAt(g.x + 1, g.z), g.z + 1); });
  await p.waitForTimeout(9000);
  out.revive = { before: ot, after: await p.evaluate(() => ({ out: window.__ph.CAST.gary.out, rev: window.__ph.CAST.gary.rev, line: window.__ph.CAST.gary.line, box: document.getElementById('castbox').textContent })) };
  // explosion bowls people over
  await p.evaluate(() => { const H = window.__ph, s = H.CAST.sav; H.explode(H.camera.position.clone().set(s.x + 1, H.heightAt(s.x, s.z) + 1, s.z), 6, 0, false, H.PL[0]); window.__sb = s.bowlT; });
  out.bowl = await p.evaluate(() => window.__sb);
  // boss -> crowd up
  await p.evaluate(() => { const H = window.__ph; const m = H.spawnFoe('boss', { x: 30, y: 0, z: -40 }); m.riseT = m.riseD; m.introT = 0; m.fireT = 99; m.actCd = 99; m.speed = 0; });
  await p.waitForTimeout(8000);
  out.watch = await p.evaluate(() => window.__ph.castList.filter(c => c.st === 'watch').map(c => c.key));
  await p.evaluate(() => { const H = window.__ph, P = H.PL[0]; P.pos.set(-30, H.heightAt(-30, 6), 6); P.yaw = Math.atan2(8, 7); P.pitch = -.05; });
  await p.waitForTimeout(6000); await p.screenshot({ path: 'cast-watch.png' });
  out.watch2 = await p.evaluate(() => window.__ph.castList.filter(c => c.st === 'watch').map(c => [c.key, Math.hypot(c.x + 38, c.z + 1).toFixed(0)]));
  console.log(JSON.stringify({ out, errs }, null, 1)); await b.close();
})();
