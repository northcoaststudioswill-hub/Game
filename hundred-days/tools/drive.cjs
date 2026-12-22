// Drive the lab headlessly: node tools/drive.cjs <query> <outPrefix> '<steps json>'
// steps: [["eval","js"],["wait",ms],["shot","name"]]
const { chromium } = require('playwright');
(async () => {
  const [q, prefix, stepsJson, w = 1280, h = 800] = process.argv.slice(2);
  const browser = await chromium.launch({ args: (process.env.CHROME_ARGS || '').split(' ').filter(Boolean) });
  const page = await browser.newPage(process.env.MOBILE ? { viewport: { width: +w, height: +h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: +w, height: +h } });
  const logs = [];
  page.on('console', (m) => { if (m.type() !== 'log' || logs.length < 40) logs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => logs.push('PAGEERROR: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  await page.goto('file://' + require('path').resolve(__dirname, '..') + '/' + (process.env.PAGE || 'index.html') + (q || ''));
  try { await page.waitForFunction("window.__done === true || /^Error/.test(document.querySelector('#loading p')?.textContent)", null, { timeout: 120000 }); } catch (e) {}
  if (!process.env.PAGE || process.env.LAB) await page.evaluate(require('fs').readFileSync(__dirname + '/cam.js', 'utf8'));
  try { await page.waitForFunction("window.__done === true || /^Error/.test(document.querySelector('#loading p')?.textContent)", null, { timeout: 120000 }); } catch (e) { logs.push('TIMEOUT'); }
  for (const [k, v] of JSON.parse(stepsJson || '[]')) {
    try {
      if (k === 'eval') { const r = await page.evaluate(v); if (r !== undefined) console.log('=>', typeof r === 'string' ? r : JSON.stringify(r)); }
      if (k === 'wait') await page.waitForTimeout(v);
      if (k === 'waitFor') await page.waitForFunction(v, null, { timeout: 600000 });
      if (k === 'shot') await page.screenshot({ path: prefix + v + '.png' });
      if (k === 'view') await page.locator('canvas').first().screenshot({ path: prefix + v + '.png' });
    } catch (e) { logs.push('STEPERR ' + k + ': ' + e.message.slice(0, 300)); }
  }
  console.log(logs.join('\n'));
  await browser.close();
})();
