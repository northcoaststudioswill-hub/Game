// Screenshot any page state: node tests/look.js "<query>" <out.png> <seconds>
const { chromium } = require('playwright'); const path = require('path');
(async () => { const [q, out, secs] = process.argv.slice(2); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + q); await pg.waitForTimeout(+secs * 1000);
  await pg.screenshot({ path: out }); console.log(q, 'err:', await pg.evaluate(() => window.__err || 'none'), errs.slice(0, 3).join(' | ')); await b.close(); })();
