// Starhaven 3D smoke test: boots, starts, walks, takes screenshots, reports page errors.
// Usage: node starhaven/three/tests/smoke.js [outDir]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2500);
  await page.screenshot({ path: out + '/00-title.png' });
  await page.evaluate(() => { SH.test.fast = true; SH.test.auto = true; SH.start(); });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: out + '/01-intro.png' });
  console.log(JSON.stringify(await page.evaluate(() => SH.test.state())));
  console.log('errors', errs.slice(0, 8)); await b.close();
})();
