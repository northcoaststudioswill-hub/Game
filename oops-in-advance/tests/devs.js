const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [name, d] of [['ipad', devices['iPad Pro 11 landscape']], ['ipadp', devices['iPad Pro 11']], ['iphl', devices['iPhone 13 landscape']], ['galaxy', devices['Galaxy S9+']]]) {
    const ctx = await b.newContext({ ...d, deviceScaleFactor: 1 }); await ctx.setOffline(true); const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(name + ': ' + e.message));
    await pg.goto(GAME); await pg.waitForFunction(() => FONTS_OK);
    await pg.evaluate(() => { startEpisode(1, 0, true); G.cardsDone && G.cardsDone(); startPlay(); for (let i = 0; i < 90; i++) step(); G.cap = []; });
    await pg.waitForTimeout(300); await pg.screenshot({ path: `scr/dev_${name}.png` }); await ctx.close();
  }
  console.log('errs', errs); await b.close();
})();
