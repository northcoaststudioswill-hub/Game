const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(GAME); await pg.waitForFunction(() => FONTS_OK);
  const out = await pg.evaluate(() => { const log = [];
    SAVE.eps.forEach((e, i) => { e.clear = 1; e.reached = EPISODES[i].acts.length; e.ids = {}; for (const [k] of KEEP[i]) e.ids[k] = 1; e.share = 9.9; });
    if ('seen' in SAVE) {} writeSave();
    log.push('pct ' + EPISODES.map((_, i) => epPct(i)).join(',') + (typeof seasonPct === 'function' ? ' season ' + seasonPct() : ''));
    openMain(); const items = SCREENS.main.items(UI.stack[UI.stack.length - 1]); log.push('main: ' + items.map(i => i.label + (i.dis && i.dis() ? '(locked)' : '')).join(' | '));
    uiPush('extras'); const ex = SCREENS.extras.items({}); log.push('extras: ' + ex.map(i => i.label + (i.dis && i.dis() ? '(locked)' : '')).join(' | '));
    return log; });
  out.forEach(l => console.log(l));
  await pg.screenshot({ path: 'scr/full_extras.png' });
  // walk every extras row
  const n = await pg.evaluate(() => SCREENS.extras.items({}).length);
  for (let i = 0; i < n; i++) {
    const lab = await pg.evaluate(i => { openMain(); uiPush('extras'); const it = SCREENS.extras.items(UI.stack[UI.stack.length - 1])[i]; if (it.go && !(it.dis && it.dis())) it.go(UI.stack[UI.stack.length - 1]); for (let k = 0; k < 400; k++) { T++; step(); draw(); } return it.label + ' -> ' + G.st; }, i);
    console.log(lab); await pg.screenshot({ path: `scr/full_x${i}.png` });
  }
  console.log('errs', errs); await b.close();
})();
