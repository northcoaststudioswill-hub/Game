// Starhaven 3D Chapter 1 end: Caelum's roof, the sketchbook, the Tether, your answer, the Dawn's banners.
// Usage: node starhaven/three/tests/roof.js outDir [choice 0|1|2]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/roof', choice = +(process.argv[3] || 0); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a).catch(() => null), shot = n => page.screenshot({ path: `${out}/${n}.png` }).catch(() => {});
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f).catch(() => false)) return true; await page.waitForTimeout(150); } return false; };
  await ev(() => { SH.test.auto = true; SH.test.hold = 10; SH.test.pageHold = 30; SH.start(); }); await until(() => SH.story.ready, 60000); await until(() => !SH.story.busy, 20000);
  await ev((c) => { SH.test.hold = 900; SH.test.pageHold = 1200; SH.test.choice = c; SH.story.jumpRoofTest(); }, choice);
  const at = async (txt, n) => { await until(t => document.getElementById('d-text').textContent.indexOf(t) >= 0, 90000, txt); await page.waitForTimeout(500); await shot(n); };
  await until(() => document.getElementById('d-text').textContent.indexOf('To the debt. Paid') >= 0, 90000); await page.waitForTimeout(500); await shot('01-toast');
  await until(() => document.getElementById('d-text').textContent.indexOf('sketchbook') >= 0, 60000); await page.waitForTimeout(500); await shot('02-sketchbook');
  await until(() => document.getElementById('d-text').textContent.indexOf('thread of light') >= 0, 60000); await page.waitForTimeout(500); await shot('03-tether');
  await until(() => document.getElementById('d-text').textContent.indexOf('line of gold') >= 0, 90000); await page.waitForTimeout(500); await shot('04-banners');
  await until(() => document.querySelector('#page h3').textContent.indexOf('END OF CHAPTER 1') >= 0, 90000); await shot('05-end');
  console.log(JSON.stringify({ tether: await ev(() => SH.flags.tether) })); console.log('errors', errs.slice(0, 6)); await b.close();
})();
