const { chromium } = require('playwright'); const path = require('path');
(async () => { const [id, out, secs] = process.argv.slice(2); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&speed=1&mini=' + id);
  await pg.waitForTimeout(+secs * 1000); await pg.screenshot({ path: out }); console.log(id, 'err:', await pg.evaluate(() => window.__err || 'none')); await b.close(); })();
