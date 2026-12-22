// The newer screens on a phone held sideways: the crossing with WAGERS and ASK TALLY, Tally's list of wagers, the
// conversation where Dez puts the rumours to him (eight choices), the notebook, and a long note at the top. Each is
// photographed and measured: anything that runs off the screen with no way to scroll to it is a failure.
//   node tests/phone_ui.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const shots = process.argv[2] || null, res = {};
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [w, h] of [[740, 360], [568, 320]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto('file://' + path.resolve(__dirname, '../index.html') + '#part2'); await page.waitForTimeout(1500);
    await page.touchscreen.tap(30, 30);
    const shot = async n => { if (shots) { await page.waitForTimeout(250); await page.screenshot({ path: path.join(shots, w + '-' + n + '.png') }); } };
    // what does not fit: visible things inside the open layer whose box leaves the screen, unless a scrolling box holds them
    const measure = () => page.evaluate(() => {
      const W = innerWidth, H = innerHeight, bad = [];
      const scroller = el => { for (let a = el.parentElement; a; a = a.parentElement) { const cs = getComputedStyle(a); if (/(auto|scroll)/.test(cs.overflowY) && a.scrollHeight > a.clientHeight + 1) return a; } return null; };
      for (const sel of ['#menu [data-go]', '#menu h2', '#dlgCh .ch', '#dlg', '#toast.on', '#obj']) document.querySelectorAll(sel).forEach(el => {
        if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return; const r = el.getBoundingClientRect(); if (!r.width) return;
        const off = r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1; if (!off) return;
        const sc = scroller(el); if (sc) { const s = sc.getBoundingClientRect(); if (s.top >= -1 && s.bottom <= H + 1) return; }
        bad.push(sel + ' "' + el.textContent.trim().slice(0, 30) + '" [' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(',') + ']'); });
      // the card itself must fit: a list inside it may scroll (the notebook's columns), the card may not
      document.querySelectorAll('#menu .card').forEach(c => { if (c.offsetParent && c.scrollHeight > c.clientHeight + 2) bad.push('the card scrolls: ' + c.scrollHeight + ' > ' + c.clientHeight); });
      return bad; });
    const ev = (f, a) => page.evaluate(f, a); const r = res[w + 'x' + h] = {};
    await ev(() => { SC.manual = true; SC.settings.recaps = false; window.ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); };
      const fl = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, debrief: 1, e_crypt: 1, list: 1, sunday: 1, josie_note: 1, v_canal: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, tip_usher: 1, wager_seen: 1, wager_1: 1, wager_2: 1, gang_seen: 1, pick_seen: 1, rosa_met: 1, hat: 1, rosa_done: 1 };
      ['names', 'bank', 'judge', 'captain', 'devil', 'woman', 'nobody'].forEach(k => { fl['rum_' + k] = 1; });
      localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'canal', at: 'cross' }, flags: fl, path: 'ember', rank: 2, echoes: 9, time: 2500, scrip: 50, up: {} }));
      SC.ui.closeMenu(); SC.story.load(); ST(1); while (SC.ui.blocking()) { SC.ui.tap(); ST(0.2); } ST(4); });
    await ev(() => { SC.input.press('interact'); ST(0.2); }); r.crossing = await measure(); await shot('crossing');
    await ev(() => { SC.ui.menuFns.w(); ST(0.2); let n = 0; while (n++ < 20 && SC.ui.dlg && !SC.ui.dlg.choosing) { SC.ui.tap(); ST(0.4); } }); r.wagers = await measure(); await shot('wagers');
    await ev(() => { SC.ui.pick(SC.ui.dlg.choices ? SC.ui.dlg.choices.length - 1 : 3); ST(0.5); let n = 0; while (n++ < 20 && SC.ui.blocking() && !SC.ui.menuOpen) { SC.ui.tap(); ST(0.3); } });
    await ev(() => { if (SC.ui.menuFns && SC.ui.menuFns.a) SC.ui.menuFns.a(); ST(0.2); let n = 0; while (n++ < 20 && SC.ui.dlg && !SC.ui.dlg.choosing) { SC.ui.tap(); ST(0.4); } SC.ui.pick(0); ST(0.3); n = 0; while (n++ < 20 && SC.ui.dlg && !SC.ui.dlg.choosing) { SC.ui.tap(); ST(0.4); } });
    r.rumours = await measure(); await shot('rumours');
    await ev(() => { let n = 0; while (n++ < 400 && SC.ui.blocking() && !SC.ui.menuOpen) { if (SC.ui.dlg && SC.ui.dlg.choosing) SC.ui.pick(0); else SC.ui.tap(); ST(0.15); } if (SC.ui.menuOpen && SC.ui.menuFns.x) SC.ui.menuFns.x(); ST(0.3); });
    await ev(() => { SC.story.openBoard('jobs'); ST(0.2); }); r.notebook = await measure(); await shot('notebook');
    await ev(() => { SC.ui.menuFns.x(); ST(0.2); SC.ui.toast('*WHO DOES TALLY WORK FOR?* A WOMAN. OLD MONEY, UP A HILL THE CITY HASN\'T GOT. (6 OF 7)', 5); SC.ui.objective('TALLY\'S WAGER: THE LONG ODDS · 117 S · DON\'T GET HIT'); ST(0.3); }); r.toast = await measure(); await shot('toast');
    // Monday: Mrs. Calder's questions (up to six replies), her terms, and the card at the end of the night
    await ev(() => { if (SC.ui.menuOpen && SC.ui.menuFns.x) SC.ui.menuFns.x(); const fl = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, sunday: 1, ending: 1, burned: 1, monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_inside: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, tally_put: 1 };
      localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'house', at: 'study' }, flags: fl, path: 'ember', rank: 2, echoes: 15, time: 6400, scrip: 150, up: {} }));
      SC.ui.closeMenu(); SC.story.load(); ST(1); while (SC.ui.blocking()) { SC.ui.tap(); ST(0.2); } ST(4); const pl = SC.player; pl.place(0, 3.6, -14.8, Math.PI); SC.input.press('interact'); ST(0.3);
      let n = 0; while (n++ < 40 && SC.ui.dlg && !SC.ui.dlg.choosing) { SC.ui.tap(); ST(0.4); } SC.ui.pick(0); ST(0.3); n = 0; while (n++ < 40 && SC.ui.dlg && !SC.ui.dlg.choosing) { SC.ui.tap(); ST(0.4); } });
    r.holloway = await measure(); await shot('holloway');
    await ev(() => { let n = 0; while (n++ < 400 && !SC.ui.menuOpen) { if (SC.ui.dlg && SC.ui.dlg.choosing) SC.ui.pick(0); else SC.ui.tap(); ST(0.3); } ST(0.3); }); r.endMonday = await measure(); await shot('end-of-monday');
    r.errs = errs; await page.close();
  }
  console.log(JSON.stringify(res, null, 1));
  const pass = Object.values(res).every(s => Object.entries(s).every(([k, v]) => !v.length));
  console.log(pass ? 'PASS' : 'FAIL'); await browser.close(); process.exit(pass ? 0 : 1);
})();
