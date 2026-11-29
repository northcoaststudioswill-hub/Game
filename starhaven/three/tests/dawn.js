// Starhaven 3D Dawnhold: from the top of the Stair, dressed as Aurelle, the gate that will not open, the painting,
// and the Eclipse taking Rowan. Usage: node starhaven/three/tests/dawn.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/dawn'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a); const shot = n => page.screenshot({ path: `${out}/${n}.png` });
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f)) return true; await page.waitForTimeout(150); } return false; };
  const log = {};
  await ev(() => { SH.test.auto = true; SH.test.hold = 30; SH.start(); }); await until(() => SH.story.ready, 60000); await until(() => !SH.story.busy, 20000);
  await ev(() => { SH.test.hold = 600; SH.story.jumpDawn(); }); await page.waitForTimeout(2500); await shot('01-arrive');
  await until(() => SH.story.busy && document.getElementById('d-name').textContent === 'LORD ROWAN', 30000); await page.waitForTimeout(400); await shot('02-rowan-welcome');
  await until(() => !SH.story.busy, 40000); await ev(() => { SH.test.hold = 30; }); log.step = await ev(() => SH.story.step);
  // the avenue and the court, walking
  await ev(() => { const p = SH.actors.player, D = SH.dawn.DZ; p.pos.set(0, 0, D - 24); p.yaw = 0; SH.cam.snapBehind(); }); await page.waitForTimeout(1200); await shot('03-avenue');
  await ev(() => { const p = SH.actors.player, D = SH.dawn.DZ; p.pos.set(-2, 0, D - 13); p.yaw = 0.2; SH.cam.snapBehind(); }); await page.waitForTimeout(1200); await shot('04-court');
  // dressed
  await ev(() => { const p = SH.actors.player, D = SH.dawn.DZ; p.pos.set(-12.8, 0, D + 3.4); p.yaw = -1.6; SH.cam.snapBehind(); SH.cam.yaw = -1.2; }); await page.waitForTimeout(600); await shot('05-pavilion');
  await ev(() => { SH.test.hold = 30; SH.story.interact(); }); await until(() => SH.flags.dressed && !SH.story.busy, 30000);
  await ev(() => { const p = SH.actors.player, D = SH.dawn.DZ; p.pos.set(-9, 0, D + 9); p.yaw = 2.6; p.fig.group.position.copy(p.pos); SH.cam.cine(new THREE.Vector3(p.pos.x + Math.sin(p.yaw) * 2.6 + 0.6, p.pos.y + 1.3, p.pos.z + Math.cos(p.yaw) * 2.6), new THREE.Vector3(p.pos.x, p.pos.y + 1.0, p.pos.z), 38); }); await page.waitForTimeout(700); await shot('06-aurelle'); await ev(() => SH.cam.endCine(0.1));
  // the gate
  await ev(() => { const p = SH.actors.player, D = SH.dawn.DZ; p.pos.set(-1, 0, D + 18.5); p.yaw = 0; SH.cam.snapBehind(); }); await page.waitForTimeout(900); await shot('07-gate');
  await ev(() => { SH.test.hold = 30; SH.story.interact(); }); await until(() => SH.flags.sawGate && !SH.story.busy, 20000);
  // the painting, then the Eclipse
  await ev(() => { const p = SH.actors.player, D = SH.dawn.DZ, r = SH.actors.npcs.find(n => n.id === 'rowan'); r.walkTo = null; r.pos.set(16.3, 0, D + 4.2); p.pos.set(14.6, 0, D + 3.0); p.yaw = 1; SH.cam.snapBehind(); SH.cam.yaw = 0.9; }); await page.waitForTimeout(900); await shot('08-terrace');
  await ev(() => { const p = SH.actors.player, D = SH.dawn.DZ; SH.cam.cine(new THREE.Vector3(3, 2.2, D - 2), new THREE.Vector3(7.6, 1.3, D - 6.2), 48); }); await page.waitForTimeout(700); await shot('08b-harpist-doves');
  await ev(() => { const D = SH.dawn.DZ; SH.cam.cine(new THREE.Vector3(-2.5, 1.9, D + 6.5), new THREE.Vector3(-4.6, 1.4, D + 10.2), 42); }); await page.waitForTimeout(500); await shot('08c-courtiers'); await ev(() => SH.cam.endCine(0.1));
  await ev(() => { SH.test.hold = 30; SH.test.pageHold = 1600; SH.story.interact(); }); await until(() => document.getElementById('page').classList.contains('show'), 30000); await page.waitForTimeout(300); await shot('09-painting');
  await until(() => SH.story.step === 'eclipse', 20000); await ev(() => { SH.test.hold = 900; }); await page.waitForTimeout(4500); await shot('10-eclipse');
  await until(() => document.getElementById('d-text').textContent.indexOf('Rowan raises') >= 0, 40000); await page.waitForTimeout(500); await shot('10b-flare');
  await until(() => document.getElementById('d-text').textContent.indexOf('ROWAN') >= 0, 30000); await shot('11-rowan-taken');
  await until(() => document.getElementById('page').classList.contains('show') && document.querySelector('#page h3').textContent.indexOf('END') >= 0, 60000); await shot('12-end');
  log.painted = await ev(() => SH.flags.painted); log.dressed = await ev(() => SH.flags.dressed);
  console.log(JSON.stringify(log)); console.log('errors', errs.slice(0, 6)); await b.close();
})();
