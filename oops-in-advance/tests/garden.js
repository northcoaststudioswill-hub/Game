const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(GAME); await pg.waitForFunction(() => FONTS_OK);
  console.log(await pg.evaluate(() => { const r = [];
    SAVE.eps.forEach((e, i) => { e.clear = 1; e.reached = EPISODES[i].acts.length; e.ids = {}; for (const [k] of KEEP[i]) e.ids[k] = 1; }); SAVE.timeline = 0;
    // back from an episode replay, never touching the credits
    toMenu(2); r.push('after replay: ' + G.st + ' (' + (G.cards[0] || {}).who + ')');
    for (let i = 0; i < 4000 && G.st === 'cards'; i++) { if (i % 40 === 0) { press('jump'); } else if (i % 40 === 2) release('jump'); step(); }
    r.push('then: ' + G.st + ' menuSel ' + G.menuSel + ' garden ' + SPECIALS[1].ok());
    toMenu(0); r.push('second time: ' + G.st); return r.join(' | '); }));
  console.log('errs', errs); await b.close();
})();
