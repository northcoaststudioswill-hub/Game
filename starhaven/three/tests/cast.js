// close-ups of the cast and a wolf, in a line in the square
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const out = process.argv[2];
  await page.evaluate(() => { SH.ui.title(false); const A = SH.actors; document.getElementById('hud').style.display = 'none';
    const ids = ['wren', 'nessa', 'lissa', 'corvin', 'rowan'];
    A.npcs.forEach(n => n.hidden = true); const p = A.player; p.pos.set(-30, 0, -30);
    window.__line = ids.map((id, i) => { const n = A.addNpc('x' + id, id, -6 + i * 3, -6, 0, { fixed: true }); n.yaw = 0; return n; });
    const w = A.addWolf(9, -6); w.yaw = -0.6; w.state = 'crouch-pose';
    SH.cam.cine(new THREE.Vector3(1.5, 1.7, 1.5), new THREE.Vector3(1.5, 1.0, -6), 50); SH.gfx.setHour('dusk'); });
  await page.waitForTimeout(800); await page.screenshot({ path: out + '/cast-line.png' });
  for (const [i, id] of ['wren', 'rowan'].entries()) { await page.evaluate(([i]) => { const n = window.__line[i]; SH.cam.cine(new THREE.Vector3(n.pos.x + 0.25, n.h * 0.9, n.pos.z + 1.15), new THREE.Vector3(n.pos.x, n.h * 0.86, n.pos.z), 32); }, [i === 0 ? 0 : 4]); await page.waitForTimeout(500); await page.screenshot({ path: out + '/cast-' + id + '.png' }); }
  await page.evaluate(() => { const n = window.__line[0]; SH.cam.cine(new THREE.Vector3(n.pos.x + 1.15, n.h * 0.9, n.pos.z + 0.1), new THREE.Vector3(n.pos.x, n.h * 0.86, n.pos.z), 32); }); await page.waitForTimeout(500); await page.screenshot({ path: out + '/cast-wren-side.png' });
  console.log(errs); await b.close(); })();
