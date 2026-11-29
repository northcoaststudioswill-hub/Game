// The game on a phone held upright and held sideways, with touch controls: title, play, dialogue
const { chromium, devices } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const out = process.argv[2];
  for (const [name, vp] of [['tall', { width: 390, height: 844 }], ['wide', { width: 844, height: 390 }]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
    await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1800);
    await page.screenshot({ path: `${out}/${name}-0-title.png` });
    await page.evaluate(async () => { SH.test.auto = true; SH.test.hold = 99999; SH.start(); });
    await page.waitForTimeout(2500); await page.screenshot({ path: `${out}/${name}-1-dialog.png` });
    await page.evaluate(async () => { SH.test.hold = 20; SH.ui.tap(); for (let i = 0; i < 200 && !SH.story.ready; i++) await new Promise(r => setTimeout(r, 100)); const p = SH.actors.player; p.pos.set(-9, 0, 9.5); SH.cam.snapBehind(); SH.cam.yaw = -0.8; });
    await page.waitForTimeout(1200); await page.screenshot({ path: `${out}/${name}-2-play.png` });
    await page.evaluate(() => SH.ui.key('pause')); await page.waitForTimeout(400); await page.screenshot({ path: `${out}/${name}-3-menu.png` });
    console.log(name, errs); await ctx.close(); }
  await b.close(); })();
