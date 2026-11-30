// How long each minigame lasts with 4 CPUs (target: roughly 20 to 45 seconds).
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const res = {};
  await Promise.all((process.argv[2] || 'fidget,vacuum').split(',').map(async id => { const pg = await b.newPage();
    await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&speed=12&mini=' + id);
    await pg.waitForTimeout(+(process.argv[3] || 45) * 1000); res[id] = await pg.evaluate(() => (window.__minilog || []).map(x => x[1]));
    res[id + '_err'] = await pg.evaluate(() => window.__err || 'none'); res[id + '_grabs'] = await pg.evaluate(() => [window.__grabs || 0, window.__throws || 0, window.__hangs || 0, window.__kicks || 0, window.__climbs || 0, window.__specials || 0]); }));
  console.log(JSON.stringify(res)); await b.close(); })();
