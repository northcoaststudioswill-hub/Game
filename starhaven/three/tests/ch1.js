// Starhaven 3D Chapter 1 (first part): the Dawnhold three months on, Caelum calling in the debt, the comet flight,
// Starhaven with its lights out, Mirelle, and following Caelum up the Lamp Road to the square.
// Usage: node starhaven/three/tests/ch1.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/ch1'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a).catch(() => null);   // the slice ends by reloading the page; that's expected
  const shot = n => page.screenshot({ path: `${out}/${n}.png` });
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f).catch(() => false)) return true; await page.waitForTimeout(150); } return false; };
  const log = {};
  await ev(() => { SH.test.auto = true; SH.test.hold = 30; SH.start(); }); await until(() => SH.story.ready, 60000); await until(() => !SH.story.busy, 20000);
  await ev(() => { SH.test.pageHold = 1400; SH.test.hold = 600; SH.story.jumpCh1(); });
  await until(() => document.querySelector('#page h3').textContent.indexOf('CHAPTER 1') >= 0 && document.getElementById('page').classList.contains('show'), 20000); await shot('01-card');
  await until(() => document.getElementById('d-text').textContent.indexOf('Every canvas') >= 0, 30000); await page.waitForTimeout(400); await shot('02-terrace');
  await until(() => document.getElementById('d-name').textContent === 'CAELUM', 30000); await page.waitForTimeout(300); await shot('03-caelum-arrives');
  await until(() => document.querySelector('#page h3').textContent === 'THE FLIGHT', 60000); await ev(() => { SH.test.pageHold = 60; });
  await page.waitForTimeout(2500); await shot('04-comets');
  await until(() => document.getElementById('d-text').textContent.indexOf('Starhaven. Slate') >= 0, 30000); await page.waitForTimeout(300); await shot('05-starhaven');
  await until(() => !SH.story.busy, 60000); await ev(() => { SH.test.hold = 30; });
  await ev(() => { const p = SH.actors.player; SH.cam.snapBehind(); SH.cam.yaw = 0; }); await page.waitForTimeout(900); await shot('06-lamp-road');
  // Mirelle
  await ev(() => { const p = SH.actors.player, m = SH.actors.npcs.find(n => n.id === 'mirelle'); p.pos.set(m.pos.x + 1.4, 0, m.pos.z - 1.4); p.yaw = -0.8; SH.cam.snapBehind(); SH.cam.yaw = -0.4; }); await page.waitForTimeout(700);
  await ev(() => { SH.test.hold = 500; SH.story.interact(); }); await page.waitForTimeout(900); await shot('07-mirelle'); await until(() => !SH.story.busy, 30000); await ev(() => { SH.test.hold = 30; });
  // follow Caelum up the road: keep stepping in behind him
  for (let i = 0; i < 150; i++) {
    const done = await ev(() => { const p = SH.actors.player, c = SH.actors.npcs.find(n => n.id === 'caelum'); if (SH.flags.ch1Square) return true; if (!c.walkTo) { p.pos.set(c.pos.x - 0.6, 0, c.pos.z - 3.5); p.yaw = 0; SH.cam.snapBehind(); SH.cam.yaw = 0; } return false; });
    if (done) { await ev(() => { SH.test.hold = 2500; }); break; } if (i === 6) await shot('08-following'); await page.waitForTimeout(1000);
  }
  log.square = await until(() => SH.flags.ch1Square, 20000);
  await until(() => document.getElementById('d-text').textContent.indexOf('Lamp Square') >= 0, 20000); await page.waitForTimeout(400); await shot('09-square');
  console.log(JSON.stringify(log)); console.log('errors', errs.slice(0, 6)); await b.close();
})();
