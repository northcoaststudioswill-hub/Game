// CHAPTERS on the title: every chapter opens from a fresh page through the menu, a path is picked, and the game is
// playable there (control, an objective, the right area and night). Then BACK TO MY OWN GAME puts the player's own
// save back exactly.   node tests/chapters.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const idx = 'file://' + path.resolve(__dirname, '../index.html');
  const own = JSON.stringify({ v: 1, cp: 'landing', flags: { intro: 1, path: 'tether', e_alley: 1, e_street: 1, mine: 1 }, path: 'tether', rank: 1, echoes: 3, time: 777, scrip: 33, up: {} });
  const n = await (async () => { const p = await browser.newPage(); await p.goto(idx); await p.waitForTimeout(900); const k = await p.evaluate(() => SC.CHAPTERS.length); await p.close(); return k; })();
  let ok = true;
  for (let i = 0; i < n; i++) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(idx); await page.waitForTimeout(700);
    await page.evaluate(own => { localStorage.clear(); localStorage.setItem('second-chance-save-v2', own); localStorage.setItem('second-chance-act', 'friday'); }, own);
    await page.goto(idx); await page.waitForTimeout(1300);
    const r = await page.evaluate(async i => {
      const c = SC.CHAPTERS[i], U = SC.ui; SC.manual = true; const ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
      SC.allChapters = true; U.menuFns.o(); ST(0.1); if (!document.querySelector('.card.chapters')) return { err: 'no chapters menu' };
      U.menuFns['c' + i](); ST(0.1); if (!U.menuFns.ember) return { err: 'no path choice' };
      U.menuFns.ember(); for (let w = 0; w < 150 && !SC.chapterReady; w++) { ST(0.1); await new Promise(r => setTimeout(r, 60)); } ST(1);
      let k = 0; while (k++ < 160 && (U.blocking() || SC.cine.active() || !SC.player.control)) { if (SC.cine.active()) SC.cine.skip(); else if (U.blocking()) U.tap(); ST(0.25); }
      return { ch: c.n + ' ' + c.title, act: SC.act, area: SC.world.areaId, night: SC.story.night ? SC.story.night() : '', control: SC.player.control || !!document.querySelector('#menu:not(.hide) .card.trial'), trial: !!document.querySelector('#menu:not(.hide) .card.trial'), path: SC.player.path, obj: (document.getElementById('obj') || {}).textContent || '', bak: !!localStorage.getItem('second-chance-backup') };
    }, i);
    if (dir) { await page.evaluate(() => { SC.manual = false; }); await page.waitForTimeout(300); await page.screenshot({ path: path.join(dir, 'chapter-' + String(i + 1).padStart(2, '0') + '.jpg'), quality: 70 }); }
    const pass = !r.err && r.control && (r.obj || r.trial) && r.path === 'ember' && r.bak && !errs.length;
    if (!pass) ok = false; console.log((pass ? 'ok   ' : 'FAIL ') + JSON.stringify(r) + (errs.length ? ' ERRORS ' + errs.join(' | ') : ''));
    // the player's own game back, on the last one
    if (i === n - 1) { const back = await page.evaluate(() => { SC.manual = false; return localStorage.getItem('second-chance-backup'); });
      await page.evaluate(() => SC.restoreOwnGame()); await page.waitForTimeout(1500);
      const restored = await page.evaluate(() => localStorage.getItem('second-chance-save-v2'));
      const same = restored === own; if (!same) ok = false; console.log((same ? 'ok   ' : 'FAIL ') + 'BACK TO MY OWN GAME restored the save exactly: ' + same + (back ? '' : ' (no backup was kept)')); }
    await page.close();
  }
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
