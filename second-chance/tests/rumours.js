// Who does Mr. Tally work for: the rumours heard on Friday's street are noted, carried into the weekend with the
// rest of Friday, listed in the notebook, and on Sunday put to Tally's face at a mark, one at a time, to the end.
//   node tests/rumours.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const shots = process.argv[2] || null;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  const snap = async n => { if (shots) { await page.evaluate(() => SC.gfx.render()); await page.waitForTimeout(150); await page.screenshot({ path: path.join(shots, n + '.png') }); } };
  await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1500);
  const res = {};
  // Friday: everything else the three pairs might say already heard, so each one's next is the rumour
  res.friday = await page.evaluate(() => {
    SC.manual = true; const S = SC.story, pl = SC.player, step = n => { for (let i = 0; i < n; i++) SC.tick(1 / 30); };
    const heard = {}; ['shots', 'blood', 'bike', 'chase', 'landing', 'splash', 'funeral', 'trucks', 'sunday', 'police', 'masks', 'timed'].forEach(k => { heard['fh_' + k] = 1; });
    localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'landing', flags: Object.assign({ intro: 1, path: 'ember', co_intro: 1, co_fight: 1, e_alley: 1, e_street: 1, clue_bike: 1, e_pier: 1, e_yard: 1 }, heard), path: 'ember', rank: 1, echoes: 3, time: 900, scrip: 60, up: {} }));
    SC.ui.closeMenu(); S.load(); step(10); const toasts = [], t0 = SC.ui.toast; SC.ui.toast = function (t, d) { if (/TALLY WORK FOR/.test(t)) toasts.push(t); return t0.apply(this, arguments); };
    for (const pr of S.fpairs.filter(p => ['lethe', 'pier', 'south'].includes(p.sp.id))) { pl.place(pr.mx, 0, pr.mz - 3.2 * Math.sign(pr.mz - 12) || pr.mz - 3, 0); pl.setState('idle'); step(20);
      step(400);
      pl.place(pr.mx + 20, 0, 12, 0); step(10); }
    SC.ui.toast = t0; return { rum: Object.keys(SC.flags).filter(k => k.startsWith('rum_')).sort().join(' '), toasts };
  });
  // the end of Friday, then straight on to Saturday: the rumours come too
  res.carried = await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('second-chance-save-v2')); d.flags.boss = 1; localStorage.setItem('second-chance-save-v2', JSON.stringify(d));
    SC.toAct('weekend', 'new'); for (let i = 0; i < 30; i++) SC.tick(1 / 30);
    return Object.keys(SC.flags).filter(k => k.startsWith('rum_')).sort().join(' ');
  });
  // Sunday, with four more heard on the weekend: the notebook card, then the mark and ASK TALLY
  res.sunday = await page.evaluate(() => {
    const S = SC.story, U = SC.ui, pl = SC.player, I = SC.input, step = n => { for (let i = 0; i < n; i++) SC.tick(1 / 30); };
    const fl = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, debrief: 1, e_crypt: 1, list: 1, sunday: 1, josie_note: 1, v_canal: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, tip_usher: 1, rum_bank: 1, rum_judge: 1, rum_woman: 1, rum_nobody: 1 };
    Object.keys(SC.flags).forEach(k => { if (k.startsWith('rum_')) fl[k] = 1; });
    localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'canal', at: 'cross' }, flags: fl, path: 'ember', rank: 2, echoes: 9, time: 2500, scrip: 50, up: {} }));
    U.closeMenu(); S.load(); step(20); while (U.blocking()) { U.tap(); step(6); }
    S.openBoard('jobs'); const card = (document.querySelector('.nb') || {}).textContent || ''; U.menuFns.x(); step(2);
    const out = { card: /WHO DOES TALLY WORK FOR\?/.test(card) && /ASK TALLY/.test(card), scrip0: pl.scrip, said: [] };
    I.press('interact'); step(3); if (!U.menuOpen || !U.menuFns.a) { out.err = 'no ASK TALLY at the mark'; return out; }
    U.menuFns.a(); step(2); let n = 0;
    while (n++ < 400 && (U.dlg || !U.menuOpen)) { if (U.dlg && U.dlg.choosing) U.pick(0); else if (U.dlg) { const t = document.getElementById('dlgTx') || document.getElementById('dlg'); if (t && !out.said.includes(t.textContent)) out.said.push(t.textContent.slice(0, 90)); U.tap(); } step(4); if (!U.dlg && U.menuOpen) break; }
    out.put = SC.flags.tally_put; out.n = SC.flags.put_n; out.paid = pl.scrip - out.scrip0; out.backAtMark = !!U.menuOpen;
    out.slip = out.said.some(s => /Who told you about her/.test(s)); out.eighth = out.said.some(s => /^Not me/.test(s));
    return out;
  });
  await snap('rumours-end');
  console.log(JSON.stringify(res, null, 1)); console.log(errs.length ? 'ERRORS ' + errs.join('\n') : 'no console errors');
  const R = res, pass = R.friday.rum === 'rum_captain rum_devil rum_names' && R.friday.toasts.length === 3 && R.carried === R.friday.rum && R.sunday.card && R.sunday.put && R.sunday.n === 7 && R.sunday.paid === 70 && R.sunday.slip && R.sunday.eighth && !errs.length;
  console.log(pass ? 'PASS' : 'FAIL'); await browser.close(); process.exit(pass ? 0 : 1);
})();
