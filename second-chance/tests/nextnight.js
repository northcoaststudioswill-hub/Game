// A finished night whose end card was closed (KEEP WALKING, TITLE, or the game shut on it) still leads on: after a
// reload and CONTINUE, the objective says the night is done and the pause menu offers the next night, which starts.
// Also Friday: the game shut on Friday's end card comes back to a way on to Saturday.   node tests/nextnight.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const idx = 'file://' + path.resolve(__dirname, '../index.html');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  // chapter to start in, flags that finish its night, the flag the next night sets, the button's label
  const RUNS = [[8, { ending: 1, burned: 1, mercy: 1 }, 'monday', 'ON TO MONDAY'], [12, { m_met: 1, m_deal: 1, deal: 'took' }, 'tuesday', 'ON TO TUESDAY'],
    [13, { t_otis: 1, c_ghost: 1, c_tab: 1, t_confess: 1, t_close: 1, otis: 'saved' }, 'wednesday', 'ON TO WEDNESDAY'],
    [16, { w_josie: 1 }, 'thursday', 'ON TO THURSDAY'], [18, { u_t1: 1, u_t2: 1, u_t3: 1, u_t4: 1, u_t5: 1, u_verdict: 1 }, 'finale', 'ON TO FRIDAY']];
  for (const [n, done, next, label] of RUNS) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(idx); await p.waitForTimeout(600); await p.evaluate(() => localStorage.clear()); await p.goto(idx); await p.waitForTimeout(1200);
    await p.evaluate(n => { SC.settings.recaps = false; SC.ui.closeMenu(); SC.startChapter(SC.CHAPTERS.find(c => c.n === n), 'ember'); }, n);
    for (let k = 0; k < 60 && !(await p.evaluate(() => SC.chapterReady)); k++) await p.waitForTimeout(250);
    await p.waitForTimeout(800);
    await p.evaluate(done => { const F = SC.story.flags(); if (SC.story.trial) SC.story.trial.on = false; SC.ui.closeMenu(); Object.assign(F, done); SC.story.saveNow(); }, done);
    await p.goto(idx); await p.waitForTimeout(1300);
    const r = await p.evaluate(([next, label]) => new Promise(res => { SC.settings.recaps = false; SC.ui.menuFns.c(); SC.manual = true; const ST = s => { for (let i = 0; i < s * 30; i++) SC.tick(1 / 30); };
      for (let i = 0; i < 200 && (SC.ui.blocking() || SC.cine.active()); i++) { if (SC.cine.active()) SC.cine.skip(); else if (SC.ui.menuOpen) SC.ui.closeMenu(); else SC.ui.tap(); ST(0.2); }
      ST(1); const obj = (document.getElementById('obj') || {}).textContent || ''; SC.ui.pause();
      const btn = [...document.querySelectorAll('#menu [data-go="nx"]')].map(e => e.textContent)[0] || '';
      if (SC.ui.menuFns.nx) SC.ui.menuFns.nx(); let k = 0; const w = () => { ST(0.5); if (SC.story.flags()[next] || k++ > 40) res({ obj, btn, started: !!SC.story.flags()[next] }); else setTimeout(w, 5); }; w(); }), [next, label]);
    check(/done/i.test(r.obj) && r.btn === label && r.started && !errs.length, 'chapter ' + n + ' finished, reloaded: ' + JSON.stringify(r) + (errs.length ? ' ERRORS ' + errs.join(' | ') : ''));
    await p.close();
  }
  console.log(ok ? 'PASS' : 'FAIL'); await b.close(); process.exit(ok ? 0 : 1);
})();
