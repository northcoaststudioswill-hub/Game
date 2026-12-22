// Screenshots of Monday's and Tuesday's side things: node tests/shots_mtx.js <dir>
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || '.';
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const base = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, debrief: 1, e_crypt: 1, list: 1, sunday: 1, josie_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, burned: 1, hask_done: 1, pruitt_done: 1, v_canal: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, tip_grey: 1, monday: 1 };
  const tue = { m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_met: 1, m_deal: 1, deal: 'took', c_first: 1, tuesday: 1, t_otis: 1, c_ghost: 1 };
  const shots = [
    ['m1-dusk-talk', { area: 'canal', at: 'start' }, {}, [-7.4, 14.2, -2.2], null, 5],
    ['m2-final-notice', { area: 'canal', at: 'start' }, { m_nell: 1, m_grey: 1, c_card: 1, midnight: 1 }, [34.8, -13.5, Math.PI], 'interact', 1.2],
    ['t1-flood-board', { area: 'block', at: 'ferry' }, tue, [62.9, 12, Math.PI / 2], 'interact', 2.6],
    ['t2-walter-ames', { area: 'block', at: 'ferry' }, Object.assign({ t_name: 1 }, tue), [-13.9, 27.2, -0.6], 'interact', 5.2]];
  for (const [name, cp, add, at, act, secs] of shots) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1000);
    await page.evaluate(([cp, add]) => { localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp, flags: add, path: 'shade', rank: 2, echoes: 12, time: 6000, scrip: 90, up: { hp: 1 } })); localStorage.setItem('second-chance-act', 'weekend'); }, [cp, Object.assign({}, base, add)]);
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1500);
    await page.evaluate(([at, act, secs]) => { SC.manual = true; const ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); }, U = SC.ui;
      U.menuFns.c(); ST(3); let n = 0; while (n++ < 30 && U.blocking()) { U.tap(); ST(0.3); } ST(1);
      SC.player.place(at[0], SC.player.pos.y, at[1], at[2]); SC.cam.snapBehind(at[2]); ST(0.6);
      if (act) { SC.input.press(act); ST(0.2); } ST(secs); SC.manual = false; }, [at, act, secs]);
    await page.waitForTimeout(400); await page.screenshot({ path: path.join(dir, name + '.jpg'), quality: 82 });
    console.log(name, errs.length ? errs : 'ok'); await page.close();
  }
  await browser.close();
})();
