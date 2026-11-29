// Starhaven 3D saving and chapters: the title's chapter list (wide and tall), starting at the Umbra from it, and
// CONTINUE appearing after a reload. Usage: node starhaven/three/tests/chapters.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/chapters'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 } }); const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const url = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html');
  await page.goto(url); await page.waitForTimeout(2000);
  const log = { continueBefore: await page.isVisible('#continue') };
  await page.click('#chapters-btn'); await page.waitForTimeout(300); await page.screenshot({ path: `${out}/01-chapters-wide.png` });
  await page.evaluate(() => { SH.test.auto = true; SH.test.hold = 30; SH.test.pageHold = 30; });
  await page.click('#chapters button:nth-child(3)');   // THE UMBRA
  await page.waitForFunction(() => SH.story.step === 'umbra', null, { timeout: 30000 }); await page.waitForTimeout(3500); await page.screenshot({ path: `${out}/02-started-at-umbra.png` });
  log.aurelle = await page.evaluate(() => !!(SH.actors.player.over && SH.actors.player.over.skirt));
  await page.goto(url); await page.waitForTimeout(2000);
  log.continueAfter = await page.isVisible('#continue'); await page.click('#chapters-btn'); await page.waitForTimeout(300); await page.screenshot({ path: `${out}/03-continue.png` });
  const tall = await ctx.newPage(); await tall.setViewportSize({ width: 390, height: 844 }); await tall.route(/fonts\./, r => r.abort()); await tall.goto(url); await tall.waitForTimeout(2000);
  await tall.click('#chapters-btn'); await tall.waitForTimeout(300); await tall.screenshot({ path: `${out}/04-chapters-tall.png` });
  console.log(JSON.stringify(log)); console.log('errors', errs.slice(0, 6)); await b.close();
})();
