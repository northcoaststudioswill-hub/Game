// Phone check: an emulated iPhone, upright (default) or sideways ('land'), taps through title and join with the on-screen controller and screenshots each step.
//   node tests/phone.js <out dir> [land]
const { chromium, devices } = require('playwright'); const path = require('path');
const OUT = process.argv[2], land = process.argv[3] === 'land';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const dev = land ? devices['iPhone 13 landscape'] : devices['iPhone 13'];
  const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1 }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve('/home/user/Game/drawer/index.html')); await pg.waitForTimeout(2500);
  const box = async id => pg.evaluate(id => { const r = PAD.btns[id].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id);
  const tap = async id => { const [x, y] = await box(id); await pg.touchscreen.tap(x, y); await pg.waitForTimeout(700); };
  await pg.touchscreen.tap(100, 100); await pg.waitForTimeout(2500);
  await pg.screenshot({ path: OUT + '/1-title.png' });
  await tap('a'); for (let i = 0; i < 6 && !(await pg.evaluate(() => String(DRAWER.scene && DRAWER.scene.draw).includes('Who is playing'))); i++) await tap('a'); await pg.waitForTimeout(9000); await tap('a'); await pg.waitForTimeout(3000);
  // stick right once via mouse drag in the left zone
  const vw = pg.viewportSize(); const z = await pg.evaluate(() => { const r = PAD.zone.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await pg.mouse.move(z[0], z[1]); await pg.mouse.down(); await pg.mouse.move(z[0] + 60, z[1], { steps: 3 }); await pg.waitForTimeout(500); await pg.mouse.up();
  await pg.waitForTimeout(800);
  await pg.screenshot({ path: OUT + '/2-join.png' });
  const seat = await pg.evaluate(() => IN.touch.conn);
  await tap('a'); await pg.waitForTimeout(3000); await tap('start'); await pg.waitForTimeout(40000);
  await pg.screenshot({ path: OUT + '/3-board.png' });
  console.log('touch conn', seat, 'errs', errs.slice(0, 3), await pg.evaluate(() => [UPRIGHT, SC, OY, window.__err || '']));
  await b.close();
})();
