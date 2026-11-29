// Monday and Tuesday from a save: every checkpoint loads where it should, with an objective, and the pause menu, the map,
// the notebook and the board open and close there without a console error; and CONTINUE on the title goes back in.
//   node tests/nights.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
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
  const res = [];
  for (const [name, cp, add, area] of points) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
    const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1200);
    // the way a player comes back: the title, then CONTINUE
    const r = await page.evaluate(([cp, add]) => {
      localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp, flags: Object.assign({}, add, { __base: 1 }), path: 'shade', rank: 2, echoes: 12, time: 6000, scrip: 90, up: { hp: 1 } }));
      return null; }, [cp, Object.assign({}, base, add)]);
    await page.evaluate(() => { localStorage.setItem('second-chance-act', 'weekend'); });
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1500);
    const out = await page.evaluate(() => { SC.manual = true; const ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); }, U = SC.ui;
      const o = { title: !!(U.menuOpen && U.menuFns && U.menuFns.c) }; if (!o.title) return o;
      U.menuFns.c(); ST(3); let n = 0; while (n++ < 30 && U.blocking()) { U.tap(); ST(0.3); } ST(1);
      o.area = SC.world.areaId; o.tod = SC.gfx.tod.id; o.objective = (document.getElementById('obj') || {}).textContent || ''; o.control = SC.player.control;
      U.pause(); ST(0.2); o.pause = !!U.menuOpen; const keys = U.menuFns ? Object.keys(U.menuFns) : [];
      if (U.menuFns && U.menuFns.m) { U.menuFns.m(); ST(0.2); o.map = !!document.getElementById('amapCv') || /MAP|STREET/.test(document.getElementById('menu').textContent); }
      U.closeMenu(); U.paused = false; ST(0.2);
      SC.story.openBoard('jobs'); ST(0.2); o.notebook = (document.querySelector('.nb') || {}).textContent ? true : false; o.jobs = Array.from(document.querySelectorAll('.nb .job h4')).map(h => h.textContent).join(' | ');
      U.menuFns.tc(); ST(0.2); o.board = !!U.menuOpen; U.closeMenu(); ST(0.2); return o; });
    if (shots) { await page.evaluate(() => { SC.story.openMap(() => {}); }); await page.waitForTimeout(250); await page.screenshot({ path: path.join(shots, 'map-' + name.replace(/[^a-z]+/gi, '-') + '.png') }); }
    out.name = name; out.errs = errs; out.ok = out.title && out.area === area && out.objective.length > 3 && out.pause && out.map && out.notebook && out.board && !errs.length; res.push(out);
    console.log(JSON.stringify(out)); await page.close();
  }
  const pass = res.every(r => r.ok); console.log(pass ? 'PASS' : 'FAIL'); await browser.close(); process.exit(pass ? 0 : 1);
})();
