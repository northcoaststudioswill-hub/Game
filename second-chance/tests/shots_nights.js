// One frame from each night, Dez in shot near a lamp, to compare the grades and the rim light: node tests/shots_nights.js <dir>
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || '.';
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const base = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, debrief: 1, e_crypt: 1, list: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, tip_grey: 1 };
  const end = Object.assign({}, base, { sunday: 1, josie_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, burned: 1 });
  const nights = [
    ['1-friday', 'friday', ['landing', { intro: 1, path: 'ember', e_alley: 1, e_street: 1, co_intro: 1, co_fight: 1, ch_1: 1, ch_2: 1 }], [40, 0, 11.6, -Math.PI / 2], 'FRIDAY'],
    ['2-saturday', 'weekend', [{ area: 'canal', at: 'cross' }, base], [-8, 0, 11, Math.PI * 0.75], 'SATURDAY'],
    ['3-sunday', 'weekend', [{ area: 'canal', at: 'cross' }, Object.assign({}, base, { sunday: 1, josie_note: 1 })], [-8, 0, 11, Math.PI * 0.75], 'SUNDAY'],
    ['4-monday', 'weekend', [{ area: 'canal', at: 'start' }, Object.assign({}, end, { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1 })], [-8, 0, 11, Math.PI * 0.75], 'MONDAY'],
    ['5-tuesday', 'weekend', [{ area: 'block', at: 'ferry' }, Object.assign({}, end, { monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_met: 1, m_deal: 1, deal: 'took', tuesday: 1 })], [-6, 0, 13.5, Math.PI], 'TUESDAY']];
  for (const [name, act, save, at, day] of nights) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(900);
    await page.evaluate(([act, save]) => { localStorage.clear(); localStorage.setItem('second-chance-act', act);
      if (act === 'friday') localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: save[0], flags: save[1], path: 'ember', rank: 1, echoes: 4, time: 900, scrip: 60, up: {} }));
      else localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: save[0], flags: save[1], path: 'shade', rank: 2, echoes: 9, time: 3000, scrip: 80, up: {} })); }, [act, save]);
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1300);
    await page.evaluate(([at, day]) => { SC.manual = true; const ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); };
      SC.ui.menuFns.c(); ST(2); let n = 0; while (n++ < 40 && (SC.ui.blocking() || SC.cine.active())) { if (SC.cine.active()) SC.cine.skip(); else SC.ui.tap(); ST(0.3); }
      SC.player.place(at[0], at[1], at[2], at[3]); SC.cam.snapBehind(at[3] + 0.5); ST(1.0); SC.ui.chapter(9, 'THE TITLE CARD', day); ST(0.9); SC.manual = false; }, [at, day]);
    await page.waitForTimeout(300); await page.screenshot({ path: path.join(dir, name + '.jpg'), quality: 80 }); console.log(name); await page.close();
  }
  await browser.close();
})();
