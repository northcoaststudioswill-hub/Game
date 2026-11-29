// Plays whole all-CPU games headless and reports errors, the winner and timing.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const games = +(process.argv[2] || 3), turns = process.argv[3] || 10;
  let fails = 0;
  for (let n = 0; n < games; n++) {
    const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
    const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.goto('file://' + path.resolve(__dirname, '../index.html') + `?test&speed=12&turns=${turns}`);
    const t0 = Date.now(); let done = null;
    while (Date.now() - t0 < 900000) { done = await pg.evaluate(() => window.__done || (window.__err ? { err: window.__err } : null)); if (done) break; await pg.waitForTimeout(500); }
    const st = await pg.evaluate(() => { const G = DRAWER.G; return G && { round: G.round, players: G.players.map(p => [p.char, p.fans, p.coins, p.lane, p.pos, p.crew.length]), owned: LOOP.filter(s => s.owner != null).length }; });
    console.log(`game ${n + 1}:`, JSON.stringify(done), JSON.stringify(st), `${((Date.now() - t0) / 1000).toFixed(0)}s`, errs.length ? 'ERRORS ' + errs.slice(0, 3).join(' | ') : '');
    if (!done || done.err || errs.length) fails++;
    await pg.close();
  }
  await b.close(); process.exit(fails ? 1 : 0);
})();
