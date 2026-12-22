// Screenshots of men going over railings: node tests/shots_edges.js <dir>
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || '.';
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const base = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, debrief: 1, e_crypt: 1, list: 1, sunday: 1, josie_done: 1, book: 1, e_lock: 1, mercy: 1, ending: 1, burned: 1, v_canal: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, tip_grey: 1, monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1, m_met: 1, m_deal: 1, deal: 'took', tuesday: 1 };
  const shots = [['e1-in-the-cut', { area: 'canal', at: 'start' }, [-11.5, 7.8], ['grey', -10, 0, 5.3], [0.35, -1], 0.32],
    ['e2-overboard', { area: 'block', at: 'landing' }, [55, 12.8], ['hollow', 56, 0, 11.3], [0.2, -1], 0.3]];
  for (const [name, cp, at, foe, push, t] of shots) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(900);
    await page.evaluate(([cp, fl]) => { localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp, flags: fl, path: 'shade', rank: 2, echoes: 12, time: 6000, scrip: 90, up: { hp: 1 } })); localStorage.setItem('second-chance-act', 'weekend'); }, [cp, base]);
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1300);
    await page.evaluate(([at, foe, push, t]) => { SC.manual = true; const ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); };
      SC.ui.menuFns.c(); ST(3); let n = 0; while (n++ < 30 && SC.ui.blocking()) { SC.ui.tap(); ST(0.3); }
      const pl = SC.player, L = Math.hypot(push[0], push[1]), dx = push[0] / L, dz = push[1] / L; pl.place(at[0], foe[2], at[1], Math.atan2(dx, dz)); SC.cam.snapBehind(Math.atan2(dx, dz)); ST(0.3);
      const e = SC.spawnEnemy(foe[0], foe[1], foe[2], foe[3], null); ST(1.4); e.pos.set(foe[1], foe[2], foe[3]); e.vel.set(0, 0, 0); e.state = 'chase'; e.cool = 9;
      pl.setState('attack'); e.hit(12, dx, dz, { heavy: true }); ST(t); }, [at, foe, push, t]);
    await page.screenshot({ path: path.join(dir, name + '.jpg'), quality: 82 }); console.log(name); await page.close();
  }
  await browser.close();
})();
