// Monday and Tuesday from a save: every checkpoint loads where it should, with an objective, and the pause menu, the map,
// the notebook and the board open and close there without a console error; and CONTINUE on the title goes back in.
//   node tests/nights.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
const SC_isWeekend = k => k !== 'friday';
(async () => {
  const shots = process.argv[2] || null;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const base = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, debrief: 1, e_crypt: 1, list: 1, sunday: 1, josie_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, burned: 1, v_canal: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, tip_grey: 1, rum_names: 1 };
  const points = [
    ['monday, dusk', { area: 'canal', at: 'start' }, { monday: 1 }, 'canal'],
    ['monday, after the card', { area: 'canal', at: 'start' }, { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1 }, 'canal'],
    ['the Rise, at the gate', { area: 'hill', at: 'landB' }, { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1 }, 'hill'],
    ['the house', { area: 'house', at: 'hall' }, { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1 }, 'house'],
    ['tuesday', { area: 'block', at: 'ferry' }, { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_met: 1, m_deal: 1, deal: 'took', c_first: 1, tuesday: 1 }, 'block'],
    ['tuesday, Otis taken', { area: 'block', at: 'ferry' }, { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_met: 1, m_deal: 1, deal: 'refused', c_first: 1, tuesday: 1, t_otis: 1, c_ghost: 1, c_tab: 1, t_confess: 1, t_close: 1, otis: 'taken' }, 'block']];
  const tueDone = { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_met: 1, m_deal: 1, deal: 'took', c_first: 1, ch_m7: 1, tuesday: 1, t_otis: 1, c_ghost: 1, c_tab: 1, t_confess: 1, t_close: 1, otis: 'saved', wednesday: 1 };
  points.push(['wednesday, the Hall of Justice', { area: 'court', at: 'door' }, tueDone, 'court'],
    ['wednesday, the records cage', { area: 'court', at: 'records' }, Object.assign({}, tueDone, { w_aber: 1, w_office: 1, w_gate: 1 }), 'court'],
    ['wednesday, the bridge', { area: 'canal', at: 'bridge' }, Object.assign({}, tueDone, { w_aber: 1, w_office: 1, w_gate: 1, w_file: 1, w_docket: 1, w_fight: 1, w_out: 1, w_terms: 1 }), 'canal']);
  const fri = { intro: 1, co_intro: 1, co_fight: 1, tip_scrip: 1, tip_climb: 1, tip_board: 1, e_alley: 1, clue_casings: 1, clue_otis: 1, e_street: 1, clue_runner: 1, clue_bike: 1, ch_1: 1, ch_2: 1 };
  points.unshift(
    ['friday, the alley', 'alley', { path: 'ember', intro: 1, co_intro: 1, co_fight: 1 }, 'block', 'friday'],
    ['friday, the landing', 'landing', Object.assign({ path: 'ember' }, fri), 'block', 'friday'],
    ['friday, Salt Lane', 'lane', Object.assign({ path: 'ember', e_pier: 1, clue_manifest: 1, clue_photo: 1 }, fri), 'block', 'friday'],
    ['friday, the cold store roof', 'roof', Object.assign({ path: 'ember', e_pier: 1, clue_manifest: 1, clue_photo: 1, e_yard: 1, seen_red: 1, v_hideout: 1, e_top: 1, e_roof: 1, sky_seen: 1 }, fri), 'block', 'friday'],
    ['saturday', { area: 'canal', at: 'cross' }, { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1 }, 'canal', 'sat'],
    ['sunday, the diner', { area: 'diner', at: 'door' }, { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, debrief: 1, e_crypt: 1, list: 1, sunday: 1, josie_note: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1 }, 'diner', 'sat']);
  const res = [];
  for (const [name, cp, add, area, kind] of points) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
    const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1200);
    // the way a player comes back: the title, then CONTINUE
    await page.evaluate(([cp, add, kind]) => {
      if (kind === 'friday') { localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp, flags: add, path: 'ember', rank: 1, echoes: 4, time: 900, scrip: 60, up: {} })); localStorage.setItem('second-chance-act', 'friday'); return; }
      localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp, flags: add, path: 'shade', rank: 2, echoes: 12, time: 6000, scrip: 90, up: { hp: 1 } })); localStorage.setItem('second-chance-act', 'weekend');
    }, [cp, kind ? add : Object.assign({}, base, add), kind]);
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1500);
    const out = await page.evaluate(() => { SC.manual = true; const ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); }, U = SC.ui;
      const o = { title: !!(U.menuOpen && U.menuFns && U.menuFns.c) }; if (!o.title) return o;
      U.menuFns.c(); ST(3); let n = 0; while (n++ < 30 && U.blocking()) { U.tap(); ST(0.3); } ST(1);
      o.area = SC.world.areaId; o.tod = SC.gfx.tod.id; o.objective = (document.getElementById('obj') || {}).textContent || ''; o.control = SC.player.control;
      U.pause(); ST(0.2); o.pause = !!U.menuOpen; const keys = U.menuFns ? Object.keys(U.menuFns) : [];
      if (U.menuFns && U.menuFns.m) { U.menuFns.m(); ST(0.2); o.map = !!(document.getElementById('amapCv') || document.getElementById('mapCv')); }
      U.closeMenu(); U.paused = false; ST(0.2);
      SC.story.openBoard('jobs'); ST(0.2); o.notebook = !!U.menuOpen; o.jobs = Array.from(document.querySelectorAll('.nb .job h4')).map(h => h.textContent).join(' | ');
      if (U.menuFns && U.menuFns.tc) { U.menuFns.tc(); ST(0.2); } o.board = !!U.menuOpen; U.closeMenu(); ST(0.2); return o; });
    if (shots && SC_isWeekend(kind)) { await page.evaluate(() => { SC.story.openMap(() => {}); }); await page.waitForTimeout(250); await page.screenshot({ path: path.join(shots, 'map-' + name.replace(/[^a-z]+/gi, '-') + '.png') }); }
    out.name = name; out.errs = errs; out.ok = out.title && out.area === area && out.objective.length > 3 && out.pause && out.map && out.notebook && out.board && !errs.length; res.push(out);
    console.log(JSON.stringify(out)); await page.close();
  }
  const pass = res.every(r => r.ok); console.log(pass ? 'PASS' : 'FAIL'); await browser.close(); process.exit(pass ? 0 : 1);
})();
