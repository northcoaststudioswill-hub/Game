const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  await pg.goto(GAME); await pg.waitForFunction(() => FONTS_OK);
  console.log(await pg.evaluate(() => { const out = [];
    for (const hold of [3, 8, 16]) for (const at of [332, 340, 346, 350]) {
      startEpisode(0, 0, true); G.cardsDone && G.cardsDone(); startPlay(); G.cap = []; G.p.inv = 999; G.p.x = 330; for (const s of G.spawns || []) s.dead = 1; let jumped = 0, f0 = 0, ok = null;
      for (let f = 0; f < 400; f++) { press('right'); if (!jumped && G.p.x >= at) { press('jump'); jumped = 1; f0 = f; } if (jumped && f === f0 + hold) release('jump'); step(); if (G.p.dead || G.st !== 'play') { ok = false; break; } if (G.p.x > 420 && G.p.onG !== false && G.p.y < 220) { ok = true; break; } }
      out.push(`tap${hold} at${at}:${ok === null ? '?' + (G.p.x | 0) : ok ? 'ok' : 'FELL'}`); release('jump'); release('right'); }
    return out.join('  '); }));
  await b.close();
})();
