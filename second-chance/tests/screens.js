// Menus and HUD at a phone held upright and on a desktop: the title, the pause menu, the notebook, the cases page, the
// map, a conversation, the court's cross-examination and its case list, the controller map. Saves a screenshot of each
// and reports anything that runs off the screen, and an objective line that runs under the HUD's buttons.   VW=390 VH=844 node tests/screens.js <dir>   (default: both sizes)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || require('os').tmpdir(), idx = 'file://' + path.resolve(__dirname, '../index.html');
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const sizes = process.env.VW ? [[+process.env.VW, +process.env.VH]] : [[390, 844], [1920, 1080]];
  let ok = true; const report = [];
  for (const [w, h] of sizes) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: w < 600, isMobile: w < 600 });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(idx); await page.waitForTimeout(700); await page.evaluate(() => localStorage.clear()); await page.goto(idx); await page.waitForTimeout(1400);
    const measure = () => page.evaluate(() => { const W = innerWidth, H = innerHeight, bad = [];
      for (const sel of ['#menu [data-go]', '#menu h2', '#dlg', '#dlgCh .ch', '#obj', '#hud .btn', '#caseBtn']) document.querySelectorAll(sel).forEach(el => {
        if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return; const r = el.getBoundingClientRect(); if (!r.width) return;
        if (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1) { let a = el.parentElement, sc = false; for (; a; a = a.parentElement) { const cs = getComputedStyle(a); if (/(auto|scroll)/.test(cs.overflowY) && a.scrollHeight > a.clientHeight + 1) { sc = true; break; } } if (!sc) bad.push(sel + ' "' + el.textContent.trim().slice(0, 24) + '"'); } });
      document.querySelectorAll('#menu .card').forEach(c => { if (c.offsetParent && c.scrollHeight > c.clientHeight + 2 && getComputedStyle(c).overflowY !== 'auto') bad.push('card clipped'); });
      // the objective line must keep clear of the HUD's buttons (it once ran under NOTES)
      const o = document.getElementById('obj'), or = o && o.textContent && o.offsetParent ? o.getBoundingClientRect() : null;
      if (or) ['caseBtn', 'pause'].forEach(id => { const e = document.getElementById(id); if (!e.offsetParent) return; const r = e.getBoundingClientRect(); if (r.width && Math.min(or.right, r.right) > Math.max(or.left, r.left) && Math.min(or.bottom, r.bottom) > Math.max(or.top, r.top)) bad.push('#obj under #' + id); });
      const rot = document.getElementById('rotate'); return { bad, rotate: !!(rot && getComputedStyle(rot).display !== 'none' && rot.offsetParent) }; });
    const snap = async n => { await page.waitForTimeout(350); await page.screenshot({ path: path.join(dir, w + 'x' + h + '-' + n + '.jpg'), quality: 70 }); const m = await measure(); report.push(w + 'x' + h + ' ' + n + ': ' + (m.bad.length ? 'OFF SCREEN ' + m.bad.join(', ') : 'fits') + (m.rotate ? ' (rotate prompt showing)' : '')); if (m.bad.length) ok = false; };
    await snap('title');
    await page.evaluate(() => { SC.settings.recaps = false; SC.ui.closeMenu(); SC.startChapter(SC.CHAPTERS.find(c => c.n === 18), 'ember'); }); await page.waitForTimeout(3500);
    await page.evaluate(() => { SC.manual = true; const ST = s => { for (let i = 0; i < s * 30; i++) SC.tick(1 / 30); }; window.ST = ST;
      for (let i = 0; i < 300; i++) { if (document.querySelector('#menu:not(.hide) .card.trial')) break; if (SC.cine.active()) SC.cine.skip(); else if (SC.ui.dlg) SC.ui.tap(); ST(0.2); } SC.manual = false; });
    await snap('trial');
    await page.evaluate(() => { SC.ui.menuFns.e(); }); await snap('trial-case');
    await page.evaluate(() => { SC.ui.menuFns.b(); SC.ui.menuFns.q(); }); await snap('dialogue');
    await page.evaluate(() => { SC.manual = true; for (let i = 0; i < 40 && SC.ui.dlg; i++) { SC.ui.tap(); ST(0.1); } SC.ui.closeMenu(); SC.story.trial.on = false; SC.manual = false; });
    await page.evaluate(() => { SC.ui.pause(); }); await snap('pause');
    await page.evaluate(() => { SC.ui.menuFns.pc(); }); await snap('controller');
    await page.evaluate(() => { SC.ui.closeMenu(); SC.ui.paused = false; SC.story.openBoard('jobs'); }); await snap('notebook');
    await page.evaluate(() => { SC.ui.closeMenu(); SC.ui.casesPage(() => {}); }); await snap('cases');
    await page.evaluate(() => { SC.ui.closeMenu(); SC.story.openMap(() => {}); }); await snap('map');
    await page.evaluate(() => { SC.ui.closeMenu(); SC.ui.freeze = false; }); await snap('hud');
    await page.evaluate(() => { document.getElementById('caseBtn').classList.remove('hide'); SC.ui.objective('Hask. The Owl Diner, at the counter. Then the paddles at Lock 4.'); }); await snap('hud-objective');
    if (errs.length) { ok = false; report.push(w + 'x' + h + ' ERRORS ' + errs.slice(0, 3).join(' | ')); }
    await page.close();
  }
  report.forEach(r => console.log(r)); console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
