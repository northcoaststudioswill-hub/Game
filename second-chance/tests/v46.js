// v0.46: Nell's radio nudges (three minutes, then the way at five) on Friday and on Monday, the habits, and WHO'S WHO.
//   node tests/v46.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const idx = 'file://' + path.resolve(__dirname, '../index.html');
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  for (const ci of [1, 8]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(idx); await page.waitForTimeout(700); await page.evaluate(() => localStorage.clear()); await page.goto(idx); await page.waitForTimeout(1300);
    const r = await page.evaluate(async i => {
      const U = SC.ui; SC.manual = true; const ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
      SC.allChapters = true; U.menuFns.o(); ST(0.1); U.menuFns['c' + i](); ST(0.1); U.menuFns.ember(); for (let w = 0; w < 150 && !SC.chapterReady; w++) { ST(0.1); await new Promise(r => setTimeout(r, 60)); } ST(1);
      let k = 0; while (k++ < 200 && (U.blocking() || SC.cine.active() || !SC.player.control)) { if (SC.cine.active()) SC.cine.skip(); else if (U.blocking()) U.tap(); ST(0.25); }
      const S = SC.story, o = { night: S.night ? S.night() : 'fri', obj: S.lastObj };
      U.radioStop(); S.objT = 177; ST(4); o.first = (document.getElementById('radNm') || {}).innerHTML + ' | ' + document.getElementById('radTx').textContent;
      U.radioStop(); S.objT = 292; ST(12); o.busy = !!(S.enc || S.scene || SC.cine.active() || U.blocking() || !S.goal); o.dbg = JSON.stringify({ objT: S.objT, key: S.lastObj, h1: S.flags()['hint_' + S.lastObj], h2: S.flags()['hint2_' + S.lastObj], goal: S.goal, ctl: SC.player.control, tips: SC.tipsOn() }); o.second = (document.getElementById('radNm') || {}).innerHTML + ' | ' + document.getElementById('radTx').textContent;
      o.known = Object.keys(S.known ? S.known() : {});
      return o;
    }, ci);
    check(/NELL/.test(r.first) && r.first.length > 20, r.night + ' "' + r.obj + '": three minutes in, Nell: ' + r.first.slice(0, 110));
    check(r.busy || (/NELL/.test(r.second) && /yards|on top of it|few steps/.test(r.second)), r.night + ': five minutes in, the way: ' + (r.dbg || '') + ' ' + (r.busy ? '(the objective moved on to one with nowhere to point, or a scene started: no hint, as it should be)' : r.second.slice(0, 110)));
    check(r.known.length > 0, r.night + ': WHO\'S WHO knows ' + r.known.join(', '));
    // open WHO'S WHO from the notebook
    const shown = await page.evaluate(() => { SC.story.openBoard(); const U = SC.ui; if (U.menuFns.tw) U.menuFns.tw(); else if (U.menuFns.cast) U.menuFns.cast(); return [...document.querySelectorAll('.castpg .who b')].map(b => b.textContent); });
    check(shown.length > 0, r.night + ': the page shows ' + shown.join(', '));
    if (dir) { await page.evaluate(() => { SC.manual = false; }); await page.waitForTimeout(300); await page.screenshot({ path: path.join(dir, 'whoswho-' + r.night + '.png') }); }
    check(!errs.length, r.night + ': no page errors ' + errs.join(' | '));
    await page.close();
  }
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
