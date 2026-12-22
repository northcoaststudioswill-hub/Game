// The finale (Friday, one week), end to end, without printing the story: Thursday's end card goes ON TO FRIDAY; the
// Lethe; the alley at 11:47; the hearing (two testimonies, each with a PRESS and a wrong PRESENT); a reload in the
// middle of it; the fight (three waves, its bosses); a reload during the fight; then each of the three endings from
// the same save, each to its own end card.   node tests/finale.js [shotsDir] [index.html]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null, idx = 'file://' + path.resolve(process.argv[3] || path.join(__dirname, '../index.html'));
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: +process.env.VW || 1280, height: +process.env.VH || 640 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const shot = async n => { if (!dir) return; await page.evaluate(() => { SC.manual = false; }); await page.waitForTimeout(400); await page.screenshot({ path: path.join(dir, 'fin-' + n + '.jpg'), quality: 72 }); await page.evaluate(() => { SC.manual = true; }); };
  const flags = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, front: 1, knocked: 1, word: 1, inside: 1, opened: 1, counted: 1, order: 1, list: 1, e_crypt: 1, debrief: 1,
    v_canal: 1, v_market: 1, v_chapel: 1, sunday: 1, josie_note: 1, josie_done: 1, hask_ok: 1, key: 1, hask_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, burned: 1, monday: 1, m_nell: 1, m_grey: 1, c_card: 1, tip_grey: 1,
    midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_inside: 1, m_met: 1, m_deal: 1, deal: 'took', c_first: 1, ch_m7: 1, ch_m12: 1, tuesday: 1, t_otis: 1, c_ghost: 1, c_tab: 1, t_confess: 1, t_close: 1, otis: 'saved',
    td_met: 1, td_tab: 2, cs_part_done: 1, cs_part_told: 1, bc_card: 1, bc_ticket: 1, bc_tally: 1, bc_glass: 1, bc_abernethy: 1, bc_iggy: 1, wednesday: 1, w_aber: 1, w_office: 1, w_gate: 1, w_file: 1, w_docket: 1, w_fight: 1, w_out: 1, w_terms: 1, w_josie: 1,
    bc_plea: 1, bc_docket: 1, bc_terms: 1, bc_hand: 1, thursday: 1, u_nell: 1, u_josie: 1, u_court: 1, u_t1: 1, u_t2: 1, u_t3: 1, u_t4: 1, u_t5: 1, u_verdict: 1, u_tut: 1, bc_log: 1, bc_copy: 1, bc_struck: 1 };
  await page.goto(idx); await page.waitForTimeout(800);
  await page.evaluate(f => { localStorage.clear(); localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'roof', flags: { intro: 1, boss: 1, path: 'ember' }, path: 'ember', rank: 1, echoes: 12, time: 1800, scrip: 60, up: {} }));
    localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'canal', at: 'bridge' }, flags: f, path: 'ember', rank: 2, echoes: 12, time: 8000, scrip: 200, up: { hp: 2, dmg: 1 } })); localStorage.setItem('second-chance-act', 'weekend'); }, flags);
  await page.goto(idx, { timeout: 120000 }); await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const U = SC.ui; SC.manual = true; const ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
    const isCard = () => !!document.querySelector('#menu:not(.hide) .card.trial:not(.ev)'), isEv = () => !!document.querySelector('#menu:not(.hide) .card.trial.ev');
    window.T = { ST, isCard, isEv, pick: 0,
      run(n) { for (let k = 0; k < (n || 600); k++) { if (SC.cine.active()) SC.cine.skip(); else if (U.dlg && U.dlg.choosing) U.pick(T.pick); else if (U.dlg) U.tap(); else if (isCard()) return 'card'; else if (isEv()) return 'ev'; else if (U.menuOpen) return 'menu'; else if (!U.blocking() && SC.player.control) return 'free'; ST(0.2); } return 'stuck'; },
      go(id) { const it = SC.world.interacts.find(i => i.id === id && (!i.when || i.when())); if (!it) return 'no ' + id + ' in ' + SC.world.areaId; const pl = SC.player; pl.pos.set(it.x, it.y || 0, it.z); pl.vel.set(0, 0, 0); ST(0.3); it.act(); return ''; },
      kill() { for (let w = 0; w < 4 && SC.story.enc; w++) { ST(1.6); SC.enemies.slice().forEach(e => { e.hp = 0; e.state = 'dead'; }); ST(3); SC.enemies.slice().forEach(e => { if (e.state === 'dead') e.remove(); }); ST(1.6); } },
      st: () => ({ area: SC.world.areaId, night: SC.story.night(), obj: (document.getElementById('obj') || {}).textContent || '', control: SC.player.control, enc: SC.story.enc ? SC.story.enc.id : null, f: Object.keys(SC.flags).filter(k => /^f_/.test(k)).join(',') }) };
    U.menuFns.c(); ST(2); T.run(); ST(0.5);
  });
  const st = () => page.evaluate(() => T.st());
  let s = await st(); check(s.night === 'thu', 'CONTINUE: after Thursday: ' + JSON.stringify(s));
  await page.evaluate(() => { SC.story.startFinale(); T.ST(0.5); T.run(); T.ST(1); }); s = await st();
  check(s.night === 'fin' && s.area === 'block' && s.control && /lethe/i.test(s.obj), 'Friday, one week, opens on Ferry Street: ' + JSON.stringify(s)); await shot('01-street');
  let w = await page.evaluate(() => { const e = T.go('flethe'); const w = T.run(); T.ST(1); return e || w; }); s = await st();
  check(w === 'free' && /11:47|eleven forty-seven/i.test(s.obj), 'the Lethe: ' + w + ' ' + JSON.stringify(s)); await shot('02-lethe');
  w = await page.evaluate(() => { T.go('falley'); T.ST(1); return T.run(); }); s = await st();
  check(w === 'card', 'the alley at 11:47: the hearing opens: ' + w); await shot('03-hearing');
  for (let t = 0; t < 2; t++) {
    const r = await page.evaluate(() => {
      const tr = SC.story.trial, TR = tr.set[tr.i], out = { topic: TR.topic };
      SC.ui.menuFns.q(); out.press = T.run(); const c0 = tr.cred; SC.ui.menuFns.e(); T.ST(0.1);
      const leads = SC.LEADS.filter(l => SC.flags['bc_' + l.id]), right = TR.st.find(x => x.contra).contra, wi = leads.findIndex(l => l.id !== right);
      SC.ui.menuFns['x' + wi](); out.wrong = T.run(); out.drop = c0 - tr.cred;
      const k = TR.st.findIndex(x => x.contra); while (tr.k !== k) SC.ui.menuFns.n(); SC.ui.menuFns.e(); T.ST(0.1);
      const ri = leads.findIndex(l => l.id === right); out.has = ri >= 0; SC.ui.menuFns['x' + ri](); out.after = T.run(); out.won = !!SC.flags[TR.id]; return out; });
    check(r.press === 'card' && r.wrong === 'card' && r.drop === 1 && r.has && r.won, 'testimony ' + (t + 1) + ': ' + JSON.stringify(r));
    if (t === 0) { const re = await page.evaluate(() => { SC.ui.closeMenu(); SC.story.trial.on = false; SC.story.load(); T.ST(2); return { w: T.run(), i: SC.story.trial.i, area: SC.world.areaId }; });
      check(re.w === 'card' && re.i === 1 && re.area === 'block', 'reload in the middle of the hearing resumes it: ' + JSON.stringify(re)); }
  }
  await page.evaluate(() => { T.ST(2.5); }); s = await st(); check(s.enc === 'fin' && s.f.indexOf('f_ruled') >= 0, 'the fight starts: ' + JSON.stringify(s)); await shot('04-fight');
  // a death mid-fight comes back to the fight
  const re2 = await page.evaluate(() => { T.ST(2); SC.story.load(); T.ST(3); return { enc: SC.story.enc ? SC.story.enc.id : null, area: SC.world.areaId }; });
  check(re2.enc === 'fin', 'reload during the fight restarts it: ' + JSON.stringify(re2));
  await page.evaluate(() => { T.kill(); T.ST(2); T.run(); T.ST(1); }); s = await st();
  check(!s.enc && s.f.indexOf('f_fight') >= 0 && /calder/i.test(s.obj), 'the fight is won: ' + JSON.stringify(s));
  const save = await page.evaluate(() => localStorage.getItem('second-chance-p2-v1'));
  for (let e = 0; e < 3; e++) {
    const r = await page.evaluate(([e, save]) => { localStorage.setItem('second-chance-p2-v1', save); SC.ui.closeMenu(); SC.story.load(); T.ST(2); T.run(); T.pick = e;
      const x = T.go('fchoice'); T.run(800); T.ST(2); const w = T.run(800); T.pick = 0;
      return { x, w, end: SC.flags.f_end, done: !!SC.flags.f_done, area: SC.world.areaId, h2: (document.querySelector('#menu:not(.hide) .card h2') || {}).textContent || '', sub: (document.querySelector('#menu:not(.hide) .card .sub') || {}).textContent || '' }; }, [e, save]);
    check(!r.x && r.w === 'menu' && r.done && /THE END/.test(r.h2) && ['live', 'others', 'pen'][e] === r.end, 'ending ' + (e + 1) + ': ' + JSON.stringify({ end: r.end, area: r.area, h2: r.h2, w: r.w }));
    await shot('05-end-' + (e + 1));
  }
  check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' / ') : ''));
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
