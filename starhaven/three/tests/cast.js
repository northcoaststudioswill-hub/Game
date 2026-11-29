// The whole cast and a wolf in a line on the east road, then a close-up of every face.
// Usage: node starhaven/three/tests/cast.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/cast'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ids = ['wren', 'nessa', 'lissa', 'corvin', 'rowan', 'folk1', 'folk2', 'folk3', 'folk4'];
  await page.evaluate((ids) => {
    SH.ui.title(false); const A = SH.actors; document.getElementById('hud').style.display = 'none';
    A.npcs.forEach(n => n.hidden = true); A.player.pos.set(-30, 0, -30); A.player.fig.group.visible = false;
    window.__line = ids.map((id, i) => { const x = 28 + i * 1.6, z = SH.world.roadZ(x) - 0.5; const n = A.addNpc('x' + id, id, x, z, 0, { fixed: true }); n.yaw = 0; return n; });
    const w = A.wolves[0]; w.pos.set(28 + ids.length * 1.6 + 0.8, 0, SH.world.roadZ(43) - 0.5); w.yaw = -0.6; w.state = 'pose';
    SH.cam.cine(new THREE.Vector3(35.2, 1.55, 6.2), new THREE.Vector3(35.2, 0.95, -0.5), 46); SH.gfx.setHour('dusk');
  }, ids);
  await page.waitForTimeout(900); await page.screenshot({ path: out + '/cast-line.png' });
  for (const [i, id] of ids.entries()) {
    await page.evaluate((i) => { const n = window.__line[i], y = n.pos.y + n.h * 0.9; SH.cam.cine(new THREE.Vector3(n.pos.x + 0.22, y + 0.02, n.pos.z + 1.1), new THREE.Vector3(n.pos.x, y - 0.03, n.pos.z), 30); }, i);
    await page.waitForTimeout(450); await page.screenshot({ path: `${out}/face-${id}.png` });
  }
  // a three-quarter view of Wren and Rowan, full length
  for (const [i, id] of [[0, 'wren'], [4, 'rowan'], [3, 'corvin']]) {
    await page.evaluate((i) => { const n = window.__line[i], y = n.pos.y; SH.cam.cine(new THREE.Vector3(n.pos.x + 1.4, y + n.h * 0.7, n.pos.z + 2.6), new THREE.Vector3(n.pos.x, y + n.h * 0.52, n.pos.z), 38); }, i);
    await page.waitForTimeout(450); await page.screenshot({ path: `${out}/full-${id}.png` });
  }
  console.log('errors', errs); await b.close();
})();
