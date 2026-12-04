// A fake Xbox controller joins, picks a character, starts, and plays a few turns with A.
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { const btn = () => ({ pressed: false, value: 0 });
    window.__pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, btn) }; window.__pads = [window.__pad, null, null, null]; });
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?speed=3');
  const press = async (i, ms = 1500) => { await pg.evaluate(i => __pad.buttons[i].pressed = true, i); await pg.waitForTimeout(ms); await pg.evaluate(i => __pad.buttons[i].pressed = false, i); await pg.waitForTimeout(ms); };
  await pg.waitForFunction(() => window.DRAWER && DRAWER.scene && String(DRAWER.scene.draw).includes('Click anywhere'), null, { timeout: 180000 }); await pg.waitForTimeout(1000); await press(0);
  const on = async t => { for (let k = 0; k < 80; k++) { if (await pg.evaluate(t => String(DRAWER.scene.draw).includes(t), t)) return; await pg.waitForTimeout(1500); } throw new Error('never reached: ' + t); };   // wait for each screen: fixed waits were flaky
  await on('party board game'); await pg.waitForTimeout(1000); await press(0); await on('Who is playing'); await pg.waitForTimeout(1000); await press(0);   // title, join
  await press(0); await press(15); await press(0); await press(9);          // confirm the account, pick next character, lock in, START
  // the three how-to-play pages come first: A on each
  for (let k = 0; k < 12 && !(await pg.evaluate(() => !!DRAWER.G)); k++) await press(0);
  const seats = await pg.evaluate(() => DRAWER.SEATS().map(s => [s.dev, s.cpu, s.char]));
  console.log('seats', JSON.stringify(seats));
  for (let i = 0; i < 6; i++) { await press(0); }
  const st = await pg.evaluate(() => ({ round: DRAWER.G.round, p1: DRAWER.G.players[0].hand, pos: DRAWER.G.players[0].pos, err: window.__err || 'none' }));
  console.log(JSON.stringify(st), errs.length ? errs : 'no page errors'); await b.close(); })();
