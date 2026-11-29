// Screenshots of each screen for a visual check. Usage: node tests/shots.js <outdir>
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2]; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const url = 'file://' + path.resolve(__dirname, '../index.html');
  await pg.goto(url); await pg.waitForTimeout(600); await pg.screenshot({ path: out + '/01-title.png' });
  await pg.keyboard.press('Space'); await pg.waitForTimeout(400); await pg.keyboard.press('Space'); await pg.waitForTimeout(300);
  await pg.screenshot({ path: out + '/02-join.png' });
  await pg.keyboard.press('Space'); await pg.waitForTimeout(300); await pg.keyboard.press('Space'); await pg.waitForTimeout(300); await pg.keyboard.press('Enter');
  // human P1 plays; wait for the hand menu
  for (let i = 0; i < 40; i++) { const k = await pg.evaluate(() => DRAWER.G && DRAWER.G.ui && !DRAWER.G.ui.cpu && DRAWER.G.ui.kind); if (k === 'hand') break; await pg.keyboard.press('Space'); await pg.waitForTimeout(400); }
  await pg.keyboard.press('KeyD'); await pg.waitForTimeout(300);
  await pg.screenshot({ path: out + '/03-board-hand.png' });
  // run on: keep pressing A, capture minigame + results
  let shots = { intro: 0, play: 0, results: 0 }, n = 4;
  for (let i = 0; i < 400 && (shots.play < 2 || !shots.results); i++) {
    const s = await pg.evaluate(() => { const sc = DRAWER.scene; if (sc === BOARD) return 'board'; const src = String(sc.draw); return src.includes('press A') && src.includes('READY') ? 'intro' : src.includes('results') ? 'results' : 'play'; });
    if (s === 'intro' && !shots.intro) { await pg.waitForTimeout(300); await pg.screenshot({ path: out + `/0${n++}-intro.png` }); shots.intro = 1; }
    if (s === 'play' && shots.play < 2) { await pg.waitForTimeout(6000); await pg.screenshot({ path: out + `/0${n++}-play.png` }); shots.play++; shots.intro = 0; }
    if (s === 'results' && !shots.results) { await pg.screenshot({ path: out + `/0${n++}-results.png` }); shots.results = 1; }
    await pg.keyboard.down('Space'); await pg.waitForTimeout(60); await pg.keyboard.up('Space'); await pg.waitForTimeout(250);
  }
  await pg.screenshot({ path: out + `/0${n++}-board-later.png` });
  console.log('err:', await pg.evaluate(() => window.__err || 'none'));
  await b.close();
})();
