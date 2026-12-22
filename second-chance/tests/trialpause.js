// The trial's testimony card has a way to the pause menu: ESC (or the pad's MENU), and a MENU button for touch.
// RESUME, or ESC again, brings the same card back; the pause menu leaves out the case board there.   node tests/trialpause.js [shotsDir]
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const idx = 'file://' + path.resolve(__dirname, '../index.html'), dir = process.argv[2], shot = dir && path.join(dir, 'trial-card.png');
  if (dir) require('fs').mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(idx); await p.waitForTimeout(600); await p.evaluate(() => localStorage.clear()); await p.goto(idx); await p.waitForTimeout(1200);
  await p.evaluate(() => { SC.settings.recaps = false; SC.ui.closeMenu(); SC.allChapters = true; SC.startChapter(SC.CHAPTERS.find(c => c.n === 18), 'ember'); });
  for (let k = 0; k < 80 && !(await p.evaluate(() => SC.chapterReady && !!document.querySelector('#menu .card.trial'))); k++) {
    await p.evaluate(() => { if (SC.cine.active()) SC.cine.skip(); else if (SC.ui.dlg || SC.ui.pg) SC.ui.tap(); }); await p.waitForTimeout(250); }
  const card = () => p.evaluate(() => { const c = document.querySelector('#menu .card.trial .stmt'); return c ? c.textContent : null; });
  const st0 = await card(); check(!!st0, 'the trial card is up: ' + st0);
  if (shot) await p.screenshot({ path: shot });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  let r = await p.evaluate(() => ({ paused: SC.ui.paused, board: !!document.querySelector('#menu [data-go="b"]'), map: !!document.querySelector('#menu [data-go="m"]') }));
  check(r.paused && !r.board && r.map, 'ESC on the card opens the pause menu, without the case board: ' + JSON.stringify(r));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  check(await card() === st0 && !(await p.evaluate(() => SC.ui.paused)), 'ESC again brings the same card back');
  await p.click('#menu [data-go="n"]'); await p.waitForTimeout(200); const st1 = await card();
  await p.click('#menu [data-go="pm"]'); await p.waitForTimeout(300);
  check(await p.evaluate(() => SC.ui.paused), 'the MENU button on the card pauses');
  await p.click('#menu [data-go="m"]'); await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  check(await p.evaluate(() => SC.ui.paused && !!document.querySelector('#menu [data-go="r"]')), 'the map from that pause comes back to the pause');
  await p.click('#menu [data-go="r"]'); await p.waitForTimeout(300);
  check(await card() === st1 && st1 !== st0, 'RESUME brings back the card it paused on');
  r = await p.evaluate(() => { SC.ui.closeMenu(); SC.ui.pause(); const has = !!document.querySelector('#menu [data-go="b"]'); SC.ui.menuFns.r(); return { has, open: SC.ui.menuOpen }; });
  check(r.has && !r.open, 'a plain pause still has the case board and RESUME just closes it: ' + JSON.stringify(r));
  check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(ok ? 'PASS' : 'FAIL'); await b.close(); process.exit(ok ? 0 : 1);
})();
