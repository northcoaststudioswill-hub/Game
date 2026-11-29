// Starhaven 3D: the Dusk city's street from where you'd stand: the townhouses, banners, people, cats; then with a lamp
// lit, so the houses near it wake. Usage: node starhaven/three/tests/starhaven.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/starhaven'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a); const shot = n => page.screenshot({ path: `${out}/${n}.png` });
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f)) return true; await page.waitForTimeout(150); } return false; };
  await ev(() => { SH.test.auto = true; SH.test.hold = 10; SH.test.pageHold = 30; SH.test.fast = true; SH.start(); }); await until(() => SH.story.ready, 60000); await until(() => !SH.story.busy, 20000);
  await ev(() => SH.story.jumpCh1()); await until(() => SH.story.lead != null && !SH.story.busy, 120000);
  await ev(() => { document.getElementById('hud').style.visibility = 'hidden'; });
  const X = 500, views = [['01-road-low', X, -34, 0], ['02-houses', X + 1.5, -18, -0.5], ['03-chalk-door', X - 2.5, -17.5, -1.2], ['04-mid-road', X, 0, 0.15], ['05-upper', X - 1, 20, 0.1], ['06-square', X, 36, 0]];
  for (const [n, x, z, yaw] of views) { await ev(([x, z, yaw]) => { const p = SH.actors.player; p.pos.set(x, 0, z); p.yaw = yaw; SH.cam.snapBehind(); SH.cam.yaw = yaw; }, [x, z, yaw]); await page.waitForTimeout(900); await shot(n); }
  await ev(() => { for (const l of SH.star.lamps.slice(0, 2)) SH.star.light(l); const p = SH.actors.player; p.pos.set(500, 0, -30); p.yaw = 0; SH.cam.snapBehind(); SH.cam.yaw = 0; }); await page.waitForTimeout(1200); await shot('07-two-lamps-lit');
  await ev(() => { const c = SH.star.cats[1]; SH.cam.cine(new THREE.Vector3(c.x - 1.2, c.g.position.y + 0.9, c.z + 1.2), new THREE.Vector3(c.x, c.g.position.y + 0.3, c.z), 40); }); await page.waitForTimeout(600); await shot('08-cat');
  console.log('errors', errs.slice(0, 6)); await b.close();
})();
