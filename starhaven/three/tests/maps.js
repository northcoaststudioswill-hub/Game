// Starhaven 3D maps: a look at every area from where you would stand in it.
// Usage: node starhaven/three/tests/maps.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/maps'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a);
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f)) return true; await page.waitForTimeout(150); } return false; };
  await ev(() => { SH.test.auto = true; SH.test.hold = 30; SH.start(); }); await until(() => SH.story.ready, 60000);
  await ev(() => { document.getElementById('hud').style.visibility = 'hidden'; SH.flags.invulnerable = 1; for (const w of SH.actors.wolves) w.state = w.boss ? 'sleep' : 'prowl'; });
  const spots = [['01-square', -2, 9, 2.6, 2.8], ['02-lanes', 6, -6, -2.2, -2.5], ['03-stall', -2, -9, -2.6, -2.4], ['04-road', 23, -1, 1.6, 1.5], ['05-wood-edge', 47, 0, 1.6, 1.4],
    ['06-creek', 55, 'road', 1.5, 1.35], ['07-deep-wood', 84, 'road', 1.7, 2.1], ['08-glade', 101, 4, 1.7, 1.6], ['09-den', 118, -15, 2.3, 2.2]];
  for (const [n, x, z, yaw, cy] of spots) {
    await ev(([x, z, yaw, cy]) => { if (z === 'road') z = SH.world.roadZ(x); SH.flags.wolvesAwake = 0; const p = SH.actors.player; p.pos.set(x, SH.world.height(x, z), z); p.yaw = yaw; SH.cam.snapBehind(); SH.cam.yaw = cy; }, [x, z, yaw, cy]);
    await page.waitForTimeout(900); await page.screenshot({ path: `${out}/${n}.png` });
  }
  console.log('errors', errs); await b.close();
})();
