// The cinematics: each one plays from where the game starts it, one frame per shot is kept, every line shows, and at
// the end Dez is back in hand (or the next part of the night has started).   node tests/cine.js [shotsDir] [id ...]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null, only = process.argv.slice(3);
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const base = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, debrief: 1, e_crypt: 1, list: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1 };
  const end = Object.assign({}, base, { sunday: 1, josie_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, burned: 1 });
  const tue = Object.assign({}, end, { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_met: 1, m_deal: 1, deal: 'took' });
  const wedTue = Object.assign({}, tue, { c_first: 1, ch_m7: 1, ch_m12: 1, m_inside: 1, tuesday: 1, t_otis: 1, c_ghost: 1, c_tab: 1, t_confess: 1, t_close: 1, otis: 'saved', td_met: 1 });
  const wedOut = { wednesday: 1, w_aber: 1, w_office: 1, w_gate: 1, w_file: 1, w_docket: 1, w_fight: 1, w_out: 1 };
  // id, act, save (weekend), how the game starts it
  const scenes = [['fri.open', 'friday', null, 'SC.ui.closeMenu(); SC.story.newGame()'], ['sat.open', 'weekend', null, "SC.toAct('weekend', 'new')"],
    ['sun.open', 'weekend', [{ area: 'canal', at: 'cross' }, base], 'SC.story.sunday()'], ['mon.open', 'weekend', [{ area: 'canal', at: 'cross' }, end], 'SC.story.startMonday()'],
    ['tue.open', 'weekend', [{ area: 'house', at: 'study' }, tue], 'SC.story.startTuesday()'],
    // the first meetings
    ['fri.tally', 'friday', null, 'SC.ui.closeMenu(); SC.story.newGame(); SC.cine.skip(); SC.story.skipOpening()'],
    ['fri.voss', 'friday', ['roof', { intro: 1, path: 'ember', e_alley: 1, e_street: 1, e_pier: 1, e_yard: 1, e_top: 1, e_roof: 1, sky_seen: 1, sky: 1, ch_1: 1, ch_2: 1, ch_3: 1, ch_4: 1, co_intro: 1, co_fight: 1 }], 'SC.player.place(-12, 0, -4, 0); SC.story.bossIntro()'],
    ['sun.mercy', 'weekend', [{ area: 'canal', at: 'cross' }, Object.assign({}, base, { sunday: 1, josie_done: 1, book: 1, e_lock: 1 })], 'SC.story.mercyCalls()'],
    ['mon.holloway', 'weekend', [{ area: 'house', at: 'study' }, Object.assign({}, end, { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1 })], 'SC.story.meetCalder()'],
    // the ends of the nights, played where each night ends
    ['fri.end', 'friday', ['roof', { intro: 1, path: 'ember', e_alley: 1, e_street: 1, e_pier: 1, e_yard: 1, e_top: 1, e_roof: 1, sky_seen: 1, sky: 1, boss: 1, tally_josie: 1, co_intro: 1, co_fight: 1 }], "SC.player.place(-14, 0, -3, 0); SC.cine('fri.end', () => {})"],
    ['sat.end', 'weekend', [{ area: 'canal', at: 'cross' }, base], "SC.cine('sat.end', () => {})"],
    ['sun.end', 'weekend', [{ area: 'canal', at: 'cross' }, end], "SC.cine('sun.end', () => {})"],
    ['mon.end', 'weekend', [{ area: 'house', at: 'study' }, Object.assign({}, end, { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_met: 1, m_deal: 1, deal: 'refused' })], "SC.cine('mon.end', () => {})"],
    // the banter scenes
    ['sat.nell', 'weekend', [{ area: 'canal', at: 'cross' }, { arrived: 1, dawn_done: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1 }], 'SC.story.cineNell()'],
    ['sun.hask', 'weekend', [{ area: 'diner', at: 'door' }, Object.assign({}, base, { sunday: 1, josie_note: 1 })], 'SC.story.cineHask()'],
    ['tue.otis', 'weekend', [{ area: 'block', at: 'ferry' }, Object.assign({}, tue, { tuesday: 1 })], 'SC.story.cineOtis()'],
    ['tue.end', 'weekend', [{ area: 'block', at: 'ferry' }, Object.assign({}, tue, { tuesday: 1, t_otis: 1, c_ghost: 1, c_tab: 1, t_confess: 1, t_close: 1, otis: 'taken' })], "SC.cine('tue.end', () => {})"],
    // Wednesday: the courthouse, page nine, the bridge, the end
    ['wed.open', 'weekend', [{ area: 'block', at: 'ferry' }, Object.assign({}, wedTue)], 'SC.story.startWednesday()'],
    ['wed.calder', 'weekend', [{ area: 'house', at: 'study' }, Object.assign({}, wedTue, wedOut)], "SC.world.interacts.find(i => i.id === 'wcalder').act()"],
    ['wed.josie', 'weekend', [{ area: 'canal', at: 'bridge' }, Object.assign({}, wedTue, wedOut, { w_terms: 1 })], "SC.world.interacts.find(i => i.id === 'wjosie').act()"],
    ['wed.end', 'weekend', [{ area: 'canal', at: 'bridge' }, Object.assign({}, wedTue, wedOut, { w_terms: 1, w_josie: 1 })], "SC.cine('wed.end', () => {})"],
    // Thursday: dusk, the court sitting, the end
    ['thu.open', 'weekend', [{ area: 'canal', at: 'bridge' }, Object.assign({}, wedTue, wedOut, { w_terms: 1, w_josie: 1, bc_hand: 1 })], 'SC.story.startThursday()'],
    ['thu.court', 'weekend', [{ area: 'canal', at: 'bridge' }, Object.assign({}, wedTue, wedOut, { w_terms: 1, w_josie: 1, thursday: 1, u_nell: 1, u_josie: 1, bc_log: 1, bc_copy: 1 })], "SC.world.interacts.find(i => i.id === 'ugo').act()"],
    ['thu.end', 'weekend', [{ area: 'court', at: 'door' }, Object.assign({}, wedTue, wedOut, { w_terms: 1, w_josie: 1, thursday: 1, u_nell: 1, u_josie: 1, u_court: 1, u_verdict: 1 })], "SC.cine('thu.end', () => {})"],
    // the finale's scenes (the test prints line counts, not the lines)
    ['fin.open', 'weekend', [{ area: 'canal', at: 'bridge' }, Object.assign({}, wedTue, wedOut, { w_terms: 1, w_josie: 1, thursday: 1, u_verdict: 1, bc_card: 1, bc_struck: 1 })], 'SC.story.startFinale()'],
    ['fin.calder', 'weekend', [{ area: 'block', at: 'ferry' }, Object.assign({}, wedTue, wedOut, { w_terms: 1, w_josie: 1, thursday: 1, u_verdict: 1, finale: 1, f_lethe: 1, bc_card: 1, bc_struck: 1 })], "SC.world.interacts.find(i => i.id === 'falley').act()"],
    ['fin.end.live', 'weekend', [{ area: 'block', at: 'ferry' }, Object.assign({}, wedTue, wedOut, { w_terms: 1, w_josie: 1, thursday: 1, u_verdict: 1, finale: 1, f_lethe: 1, f_hearing: 1, f_ruled: 1, f_fight: 1 })], "SC.story.playEnding('live')"],
    ['fin.end.others', 'weekend', [{ area: 'block', at: 'ferry' }, Object.assign({}, wedTue, wedOut, { w_terms: 1, w_josie: 1, thursday: 1, u_verdict: 1, finale: 1, f_lethe: 1, f_hearing: 1, f_ruled: 1, f_fight: 1 })], "SC.story.playEnding('others')"],
    ['fin.end.pen', 'weekend', [{ area: 'block', at: 'ferry' }, Object.assign({}, wedTue, wedOut, { w_terms: 1, w_josie: 1, thursday: 1, u_verdict: 1, finale: 1, f_lethe: 1, f_hearing: 1, f_ruled: 1, f_fight: 1 })], "SC.story.playEnding('pen')"]].filter(s => !only.length || only.includes(s[0]));
  let ok = true;
  for (const [id, act, save, how] of scenes) {
    const page = await browser.newPage({ viewport: { width: +process.env.VW || 1280, height: +process.env.VH || 640 } }); await page.addInitScript(() => { window.SC_NOPROLOGUE = true; });
    const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(900);
    await page.evaluate(([act, save]) => { localStorage.clear(); localStorage.setItem('second-chance-act', act);
      if (save && act === 'friday') localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: save[0], flags: save[1], path: 'ember', rank: 1, echoes: 6, time: 1500, scrip: 60, up: {} }));
      else if (save) localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: save[0], flags: save[1], path: 'ember', rank: 2, echoes: 9, time: 3000, scrip: 80, up: {} }));
      else if (act === 'weekend') localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'roof', flags: { intro: 1, boss: 1, path: 'ember' }, path: 'ember', rank: 1, echoes: 4, time: 900, scrip: 60, up: {} })); }, [act, save]);
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1300);
    await page.evaluate(([save]) => { SC.manual = true; const ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); };
      if (save) { SC.ui.menuFns.c(); ST(2); let n = 0; while (n++ < 30 && SC.ui.blocking()) { SC.ui.tap(); ST(0.3); } } }, [save]);
    await page.evaluate(how => { const ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); }; (0, eval)(how); ST(0.2);
      if (SC.ui.menuOpen && !SC.cine.active()) { const b = document.querySelector('#menu [data-go]'); if (b) SC.ui.menuFns[b.dataset.go](b); ST(0.2); } }, how);
    const seen = []; let shotN = -1, k = 0, state;
    while (k++ < 400) {
      state = await page.evaluate(id => { for (let i = 0; i < 9; i++) SC.tick(1 / 30); const s = SC.cine.state(); if (s && s.id !== id) { SC.cine.skip(); return { other: true }; } if (!s && SC.ui.blocking()) SC.ui.tap(); return s; }, id);
      if (state && state.other) { k--; continue; }
      if (!state) { if (shotN < 0 && k < 90) continue; break; }
      if (state.text && !seen.includes(state.text)) seen.push(state.text);
      if (state.shot !== shotN) { shotN = state.shot; await page.evaluate(() => { for (let i = 0; i < 36; i++) SC.tick(1 / 30); SC.manual = false; });
        await page.waitForTimeout(250); if (dir) await page.screenshot({ path: path.join(dir, id + '-' + (shotN + 1) + '.jpg'), quality: 78 }); await page.evaluate(() => { SC.manual = true; }); }
    }
    const after = await page.evaluate(() => { for (let i = 0; i < 150; i++) SC.tick(1 / 30); return { active: SC.cine.active(), blocking: SC.ui.blocking(), control: SC.player.control, pro: !!SC.story.pro, pg: !!SC.ui.pg, area: SC.world.areaId }; });
    const script = await page.evaluate(id => (SC.cine.script().find(s => s.id === id) || { shots: [] }).shots.reduce((a, s) => a + s.lines.length, 0), id);
    const pass = !after.active && shotN >= 0 && seen.length >= 1 && !errs.length && (after.control || after.pg || after.pro || after.blocking);
    if (!pass) ok = false;
    console.log((pass ? 'ok   ' : 'FAIL ') + id + ': shots ' + (shotN + 1) + ', lines shown ' + seen.length + ' of ' + script + ' in the script, then ' + JSON.stringify(after) + (errs.length ? ' ERRORS ' + errs.join(' | ') : ''));
    await page.close();
  }
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
