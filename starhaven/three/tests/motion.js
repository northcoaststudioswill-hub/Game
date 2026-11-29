// Wren running then stopping, filmed side-on: for the run cycle, the hair and the cloth
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1500);
  const out = process.argv[2];
  await page.evaluate(async () => { SH.test.auto = true; SH.start(); for (let i = 0; i < 200 && !SH.story.ready; i++) await new Promise(r => setTimeout(r, 100));
    document.getElementById('hud').style.display = 'none'; SH.test.frozen = true; const p = SH.actors.player; p.pos.set(-6, 0, -6); p.yaw = Math.PI / 2; SH.cam.yaw = Math.PI / 2; });
  const frames = [];
  for (let f = 0; f < 12; f++) {
    await page.evaluate((f) => { const p = SH.actors.player; SH.input.script = f < 8 ? { x: 1, y: 0 } : { x: 0, y: 0 }; SH.cam.yaw = 0; SH.test.step(f < 8 ? 7 : 5);
      SH.cam.cine(new THREE.Vector3(p.pos.x, 1.2, p.pos.z + 4.2), new THREE.Vector3(p.pos.x, 0.95, p.pos.z), 40); SH.test.render(); }, f);
    await page.screenshot({ path: `${out}/m-${String(f).padStart(2, '0')}.png`, clip: { x: 272, y: 20, width: 300, height: 350 } });
  }
  console.log(errs); await b.close(); })();
