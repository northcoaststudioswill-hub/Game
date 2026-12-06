const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); await ctx.setOffline(true);
  const pg = await ctx.newPage(); const errs = [], reqs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) reqs.push(r.url()); });
  const t0 = Date.now(); await pg.goto(GAME);
  await pg.waitForFunction(() => FONTS_OK); const ms = Date.now() - t0;
  const ok = await pg.evaluate(() => [document.fonts.check("20px 'Patrick Hand'"), document.fonts.check("20px 'Luckiest Guy'")]);
  await pg.waitForTimeout(500); await pg.screenshot({ path: 'scr/offline_phone.png' });
  console.log('fonts', ok, 'ready in', ms, 'ms; outside requests', reqs, 'errs', errs); await b.close();
})();
