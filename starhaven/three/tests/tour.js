// Starhaven 3D tour: plays the prologue start to finish with shortcuts, screenshotting each beat.
// Usage: node starhaven/three/tests/tour.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/tour'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const shot = async (n) => { await page.screenshot({ path: `${out}/${n}.png` }); };
  const ev = (f, a) => page.evaluate(f, a);
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f)) return true; await page.waitForTimeout(150); } return false; };
  await ev(() => { SH.test.auto = true; SH.test.hold = 250; SH.start(); });
  await page.waitForTimeout(1600); await shot('01-intro');
  await until(() => SH.story.ready, 60000);
  await ev(() => { SH.test.hold = 30; const p = SH.actors.player; p.pos.set(-9, 0, 9.5); p.yaw = 2.5; SH.cam.snapBehind(); SH.cam.yaw = -0.6; });
  await page.waitForTimeout(900); await shot('02-home');
  // a talk with Nessa, held on screen
  await ev(() => { SH.test.hold = 1200; SH.story.interact(); }); await page.waitForTimeout(900); await shot('03-nessa'); await until(() => !SH.story.busy, 30000);
  await ev(() => { SH.test.hold = 30; const p = SH.actors.player; p.pos.set(15, 0, -1); p.yaw = 1.2; SH.cam.snapBehind(); SH.cam.yaw = 1.0; });
  await page.waitForTimeout(900); await shot('04-stone');
  await ev(() => { const p = SH.actors.player; p.pos.set(49, 0, 10.5); p.yaw = 1.4; SH.cam.snapBehind(); SH.cam.yaw = 1.2; });
  await page.waitForTimeout(1500); await shot('05-wood');
  await ev(() => { SH.story.interact(); }); await until(() => !SH.story.busy);
  await ev(() => { const p = SH.actors.player; p.pos.set(78, 0, -13.6); SH.cam.snapBehind(); SH.story.interact(); }); await until(() => !SH.story.busy);
  await page.waitForTimeout(1800); await shot('06-wolves');
  await ev(() => { SH.cam.toggleLock(); SH.input.press('attack'); }); await page.waitForTimeout(250); await shot('07-cut');
  await ev(() => { for (const w of SH.actors.wolves) if (!w.boss) SH.actors.hurtWolf(w, 9, 1, 0); }); await until(() => !SH.story.busy && SH.story.step === 'hum');
  await ev(() => { const p = SH.actors.player; p.pos.set(95, 0, 0); p.yaw = Math.PI / 2; SH.cam.snapBehind(); }); await page.waitForTimeout(400);
  await ev(() => { SH.test.hold = 600; }); await page.waitForTimeout(700); await shot('08-star-reveal');
  await until(() => !SH.story.busy && SH.story.step === 'star');
  await ev(() => { SH.test.hold = 30; const p = SH.actors.player; p.pos.set(104, 0, 3); p.yaw = Math.PI / 2; SH.cam.snapBehind(); SH.cam.toggleLock(); SH.input.held.bow = true; });
  await page.waitForTimeout(700); await shot('09-bow');
  await ev(() => { SH.input.held.bow = false; }); await page.waitForTimeout(1500); await shot('10-fall');
  await ev(() => { SH.test.hold = 900; SH.test.pageHold = 1500; });
  await until(() => document.getElementById('page').classList.contains('show'), 60000); await shot('11-palm');
  await until(() => SH.story.step === 'dawn', 30000); await page.waitForTimeout(2500); await shot('12-square');
  await until(() => SH.story.stair && SH.story.stair.userData.steps[0].visible, 40000); await page.waitForTimeout(1500); await shot('13-stair');
  await until(() => SH.actors.npcs.some(n => n.id === 'rowan') && SH.actors.npcs.find(n => n.id === 'rowan').fixed, 60000); await page.waitForTimeout(600); await shot('14-rowan');
  await until(() => SH.story.step === 'stair', 90000); await page.waitForTimeout(800); await shot('15-walk');
  console.log(JSON.stringify(await ev(() => SH.test.state())));
  console.log('errors', errs.slice(0, 6)); await b.close();
})();
