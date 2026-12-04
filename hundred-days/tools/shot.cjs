// Screenshot helper for development checks.
// usage: node tools/shot.cjs <url> <out.png> [width height]
const { chromium } = require('playwright');
(async () => {
  const [url, out, w = 1200, h = 800] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  const logs = [];
  page.on('console', (m) => logs.push(m.type() + ': ' + m.text()));
  page.on('pageerror', (e) => logs.push('PAGEERROR: ' + e.message + '\n' + e.stack));
  await page.goto(url);
  try { await page.waitForFunction('window.__done === true', null, { timeout: 120000 }); } catch (e) { logs.push('TIMEOUT'); }
  await page.waitForTimeout(300);
  await page.screenshot({ path: out });
  const st = await page.evaluate(() => JSON.stringify(window.__stats || null));
  console.log(logs.join('\n'));
  console.log('stats', st);
  await browser.close();
})();
