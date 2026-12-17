// Thursday, HER COURT, end to end: Wednesday's end card goes ON TO THURSDAY; Nell and the dispatch log; Josie and her
// copy of page nine; midnight at the Hall of Justice; the five cross-examinations, each with a PRESS, one wrong
// PRESENT (credibility drops, the witness goes on), and the right lead at the lie; a reload in the middle of the trial
// comes back to it; the verdict, Tally's pen, the end card, KEEP WALKING.   node tests/thursday.js [shotsDir] [index.html]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null, idx = 'file://' + path.resolve(process.argv[3] || path.join(__dirname, '../index.html'));
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: +process.env.VW || 1280, height: +process.env.VH || 640 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const shot = async n => { if (!dir) return; await page.evaluate(() => { SC.manual = false; }); await page.waitForTimeout(400); await page.screenshot({ path: path.join(dir, 'thu-' + n + '.jpg'), quality: 72 }); await page.evaluate(() => { SC.manual = true; }); };
  const flags = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, front: 1, knocked: 1, word: 1, inside: 1, opened: 1, counted: 1, order: 1, list: 1, e_crypt: 1, debrief: 1,
    v_canal: 1, v_market: 1, v_chapel: 1, sunday: 1, josie_note: 1, josie_done: 1, hask_ok: 1, key: 1, hask_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, monday: 1, m_nell: 1, m_grey: 1, c_card: 1, tip_grey: 1,
    midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_inside: 1, m_met: 1, m_deal: 1, deal: 'took', c_first: 1, ch_m7: 1, ch_m12: 1, tuesday: 1, t_otis: 1, c_ghost: 1, c_tab: 1, t_confess: 1, t_close: 1, otis: 'saved',
    td_met: 1, bc_card: 1, bc_ticket: 1, bc_tally: 1, bc_glass: 1, bc_abernethy: 1, wednesday: 1, w_aber: 1, w_office: 1, w_gate: 1, w_file: 1, w_docket: 1, w_fight: 1, w_out: 1, w_terms: 1, w_josie: 1,
    bc_plea: 1, bc_docket: 1, bc_terms: 1, bc_hand: 1 };
  await page.goto(idx); await page.waitForTimeout(800);
  await page.evaluate(f => { localStorage.clear(); localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'roof', flags: { intro: 1, boss: 1, path: 'ember' }, path: 'ember', rank: 1, echoes: 12, time: 1800, scrip: 60, up: {} }));
    localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'canal', at: 'bridge' }, flags: f, path: 'ember', rank: 2, echoes: 12, time: 7000, scrip: 150, up: { hp: 2, dmg: 1 } })); localStorage.setItem('second-chance-act', 'weekend'); }, flags);
  await page.goto(idx, { timeout: 120000 }); await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const U = SC.ui; SC.manual = true; const ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
    const isCard = () => !!document.querySelector('#menu:not(.hide) .card.trial:not(.ev)'), isEv = () => !!document.querySelector('#menu:not(.hide) .card.trial.ev');
    window.T = { ST, isCard, isEv,
      // run dialogue and scenes until something needs the player: the trial card, the record, a menu, or free control
      run(n) { for (let k = 0; k < (n || 600); k++) { if (SC.cine.active()) SC.cine.skip(); else if (U.dlg && U.dlg.choosing) U.pick(0); else if (U.dlg) U.tap(); else if (isCard()) return 'card'; else if (isEv()) return 'ev'; else if (U.menuOpen) return 'menu'; else if (!U.blocking() && SC.player.control) return 'free'; ST(0.2); } return 'stuck'; },
      go(id) { const it = SC.world.interacts.find(i => i.id === id && (!i.when || i.when())); if (!it) return 'no ' + id + ' in ' + SC.world.areaId; const pl = SC.player; pl.pos.set(it.x, it.y || 0, it.z); pl.vel.set(0, 0, 0); ST(0.3); it.act(); return ''; },
      st: () => ({ area: SC.world.areaId, night: SC.story.night(), obj: (document.getElementById('obj') || {}).textContent || '', control: SC.player.control, u: Object.keys(SC.flags).filter(k => /^u_/.test(k)).join(','), tr: { i: SC.story.trial.i, k: SC.story.trial.k, cred: SC.story.trial.cred } }) };
    U.menuFns.c(); ST(2); T.run(); ST(0.5);
  });
  const st = () => page.evaluate(() => T.st());
  let s = await st(); check(s.night === 'wed' && s.area === 'canal', 'CONTINUE: the end of Wednesday, on the bridge: ' + JSON.stringify(s));
  await page.evaluate(() => { SC.story.startThursday(); T.ST(0.5); T.run(); T.ST(1); }); s = await st();
  check(s.night === 'thu' && s.area === 'canal' && s.control && /witness/i.test(s.obj), 'Thursday opens on Canal Street: ' + JSON.stringify(s)); await shot('01-dusk');
  const step = async (id, want) => { const r = await page.evaluate(id => { const e = T.go(id); const w = T.run(); T.ST(1); return e || (w === 'free' ? '' : w); }, id); const s = await st(); check(!r && (!want || want.test(s.obj)), id + ' -> ' + s.obj + (r ? ' (' + r + ')' : '') + ' u=' + s.u); };
  await step('unell', /josie/i);
  const log = await page.evaluate(() => !!SC.flags.bc_log); check(log, 'Nell hands over the dispatch log');
  await step('ujosie', /midnight/i);
  const copy = await page.evaluate(() => !!SC.flags.bc_copy); check(copy, 'Josie\'s copy of page nine');
  // midnight: to the court, the scene, the first card
  let w = await page.evaluate(() => { T.go('ugo'); T.ST(2); return T.run(); }); s = await st();
  check(w === 'card' && s.area === 'court', 'the court sits; the first testimony: ' + w + ' ' + JSON.stringify(s)); await shot('02-tally');
  // each testimony: press the first statement, present a wrong lead once, then the right one at the lie
  for (let t = 0; t < 5; t++) {
    const r = await page.evaluate(t => {
      const tr = SC.story.trial, TR = SC.story.TRIAL[tr.i], out = { i: tr.i, topic: TR.topic };
      SC.ui.menuFns.q(); out.press = T.run(); out.k0 = tr.k;
      const cred0 = tr.cred; SC.ui.menuFns.e(); T.ST(0.1); out.ev = T.isEv();
      const leads = SC.LEADS.filter(l => SC.flags['bc_' + l.id]), right = TR.st.find(x => x.contra).contra, wrongI = leads.findIndex(l => l.id !== right);
      SC.ui.menuFns['x' + wrongI](); out.afterWrong = T.run(); out.credDrop = cred0 - tr.cred;
      const k = TR.st.findIndex(x => x.contra); while (tr.k !== k) SC.ui.menuFns.n();
      SC.ui.menuFns.e(); T.ST(0.1); const ri = leads.findIndex(l => l.id === right); out.right = right; out.has = ri >= 0; SC.ui.menuFns['x' + ri](); out.after = T.run();
      out.won = !!SC.flags[TR.id]; return out; }, t);
    check(r.press === 'card' && r.ev && r.credDrop === 1 && r.afterWrong === 'card' && r.has && r.won, 'testimony ' + (t + 1) + ', ' + r.topic + ': ' + JSON.stringify(r));
    if (t === 1) await shot('03-docket');
    if (t === 2) {
      await shot('04-calder');
      // a reload in the middle of the trial comes back to it, at the next testimony
      const re = await page.evaluate(() => { SC.ui.closeMenu(); SC.story.load();   // a load must put the running trial down by itself (v1.0.3)
      T.ST(2); const w = T.run(); return { w, area: SC.world.areaId, i: SC.story.trial.i }; });
      check(re.w === 'card' && re.area === 'court' && re.i === 3, 'reload mid-trial resumes at the copy: ' + JSON.stringify(re));
    }
    if (t === 4) break;
  }
  w = await page.evaluate(() => { const w = T.run(); T.ST(3); return w === 'menu' ? w : T.run(); });
  const end = await page.evaluate(() => ({ text: (document.querySelector('.card h2') || {}).textContent || '', verdict: !!SC.flags.u_verdict, struck: !!SC.flags.bc_struck, obj: SC.player.stats.objections, over: SC.player.stats.overruled }));
  check(w === 'menu' && /END OF THURSDAY/.test(end.text) && end.verdict && end.struck && end.obj === 5 && end.over === 5, 'the verdict and the end card: ' + w + ' ' + JSON.stringify(end)); await shot('05-end');
  await page.evaluate(() => { SC.ui.menuFns.k(); T.ST(2); }); s = await st(); check(s.control && s.area === 'canal' && /to be continued|done/i.test(s.obj), 'KEEP WALKING: ' + JSON.stringify(s));
  const nb = await page.evaluate(() => { SC.story.openBoard('jobs'); T.ST(0.2); const j = Array.from(document.querySelectorAll('.nb .job h4')).map(h => h.textContent).join(' | '); SC.ui.closeMenu(); return j; });
  check(/HER COURT/.test(nb), 'notebook: ' + nb);
  check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' / ') : ''));
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
