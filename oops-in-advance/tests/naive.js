// a new player: hold right, hop every so often. Where do they get hurt?
const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  await pg.goto(GAME); await pg.waitForFunction(() => FONTS_OK);
  const ep = +(process.argv[2] || 0), act = +(process.argv[3] || 0);
  console.log(await pg.evaluate(([ep, act]) => { const log = [];
    const H = hurt, D = die; window.hurt = c => { log.push(`hurt ${c} x${G.p.x | 0} t${G.t | 0}`); return H(c); }; window.die = c => { log.push(`DIE ${c} x${G.p.x | 0}`); return D(c); };
    startEpisode(ep, act, true); G.cardsDone && G.cardsDone(); startPlay(); G.cap = [];
    for (let f = 0; f < 60 * 40; f++) { if (G.st !== 'play') { if (G.st === 'dead' || G.st === 'cards') { press('jump'); step(); release('jump'); } else if (G.st !== 'play') { step(); } continue; }
      press('right'); if (f % 70 === 0) press('jump'); if (f % 70 === 14) release('jump'); step(); }
    log.push(`end st ${G.st} x${G.p.x | 0} of ${G.L.w * 16 | 0}? lives ${G.lives}`); return log.join('\n'); }, [ep, act]));
  await b.close();
})();
