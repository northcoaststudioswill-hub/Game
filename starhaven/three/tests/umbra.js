// Starhaven 3D Umbra: waking in the cell, Caelum's debt of light, the glass bridge, the Weighing, the way to the Climb.
// Usage: node starhaven/three/tests/umbra.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/umbra'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a); const shot = n => page.screenshot({ path: `${out}/${n}.png` });
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f)) return true; await page.waitForTimeout(150); } return false; };
  const log = {};
  await ev(() => { SH.test.auto = true; SH.test.hold = 30; SH.start(); }); await until(() => SH.story.ready, 60000); await until(() => !SH.story.busy, 20000);
  await ev(() => { SH.test.hold = 700; SH.story.jumpUmbra(); }); await page.waitForTimeout(3800); await shot('01-wake');
  await until(() => document.getElementById('d-name').textContent === 'CAELUM', 40000); await page.waitForTimeout(300); await shot('02-caelum');
  await until(() => !SH.story.busy, 40000); await ev(() => { SH.test.hold = 30; });
  await ev(() => { const p = SH.actors.player, Z = SH.umbra.UZ; p.pos.set(-3.6, 0, Z + 1.6); p.yaw = -1.6; SH.cam.snapBehind(); SH.cam.yaw = -1.3; }); await page.waitForTimeout(800); await shot('03-cell');
  await ev(() => { SH.test.hold = 600; SH.story.interact(); }); await until(() => SH.actors.player.wrist, 40000); await page.waitForTimeout(300); await shot('04-debt');
  await until(() => SH.flags.debt && !SH.story.busy, 40000); await ev(() => { SH.test.hold = 30; });
  log.hp = await ev(() => SH.actors.player.hp); log.door = await ev(() => SH.umbra.open.door);
  // walk out over the bridge
  await ev(() => { const p = SH.actors.player, Z = SH.umbra.UZ; p.pos.set(0, 0, Z + 3.5); p.yaw = 0; SH.cam.snapBehind(); p.auto = { x: 0, z: Z + 17.5 }; p.autoSpeed = 0.6; });
  await page.waitForTimeout(2500); await shot('05-bridge');
  await until(() => SH.flags.vaelSpoke && !SH.story.busy, 40000); log.crossed = await ev(() => SH.actors.player.pos.z - SH.umbra.UZ);
  await ev(() => { const p = SH.actors.player, Z = SH.umbra.UZ; p.auto = null; p.pos.set(3, 0, Z + 18.5); p.yaw = -0.4; SH.cam.snapBehind(); SH.cam.yaw = -0.3; }); await page.waitForTimeout(900); await shot('06-weighing');
  for (const al of ['father', 'paint', 'nessa']) await ev(async (id) => { const a = SH.umbra.altars.find(q => q.id === id), p = SH.actors.player; p.pos.set(a.x * 0.75, 0, SH.umbra.UZ + 24 + (a.z - SH.umbra.UZ - 24) * 0.75); SH.test.step(2); SH.story.interact(); await new Promise(r => { const t = setInterval(() => { if (!SH.story.busy) { clearInterval(t); r(); } }, 50); }); }, al);
  await ev(() => { const p = SH.actors.player, Z = SH.umbra.UZ; p.pos.set(0, 0, Z + 21.2); p.yaw = 0; SH.cam.snapBehind(); SH.test.choice = 2; SH.test.hold = 400; SH.story.interact(); });
  await page.waitForTimeout(2600); await shot('07-giving');
  await until(() => SH.umbra.open.north && !SH.story.busy, 40000); await ev(() => { SH.test.hold = 30; SH.test.choice = 0; }); log.gave = await ev(() => SH.flags.gave);
  await ev(() => { const p = SH.actors.player, Z = SH.umbra.UZ; p.pos.set(0, 0, Z + 30); p.yaw = 0; SH.cam.snapBehind(); }); await page.waitForTimeout(900); await shot('08-way-on');
  await ev(() => { const p = SH.actors.player, Z = SH.umbra.UZ; p.pos.set(0, 0, Z + 46); SH.test.pageHold = 1500; }); await until(() => document.querySelector('#page h3').textContent.indexOf('CONTINUED') >= 0, 30000); await shot('09-end');
  console.log(JSON.stringify(log)); console.log('errors', errs.slice(0, 6)); await b.close();
})();
