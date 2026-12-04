// Splash -> title -> join (hold Down: turns must stop at 10) -> board -> pause -> help -> resume.
const { chromium } = require('playwright'); const path = require('path');
(async () => { const out = process.argv[2] || '.';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?speed=6');
  const key = async (k, ms = 700) => { await pg.keyboard.down(k); await pg.waitForTimeout(ms); await pg.keyboard.up(k); await pg.waitForTimeout(ms); };
  const drawHas = t => pg.evaluate(t => window.DRAWER && DRAWER.scene && String(DRAWER.scene.draw).includes(t), t);
  await pg.waitForFunction(() => window.DRAWER && DRAWER.scene && String(DRAWER.scene.draw).includes('Click anywhere'), null, { timeout: 180000 });
  await pg.screenshot({ path: out + '/splash.png' });
  await key('Space');
  await pg.waitForFunction(() => String(DRAWER.scene.draw).includes('party board game'), null, { timeout: 60000 });
  await pg.waitForTimeout(1000); await key('Space');
  await pg.waitForFunction(() => String(DRAWER.scene.draw).includes('Who is playing'), null, { timeout: 60000 });
  await key('Space'); await key('Space'); await key('Space');   // join, confirm the account, lock in
  await key('KeyS', 6000);                                     // hold Down a long time
  const turnsText = await pg.evaluate(() => { const c = document.getElementById('c'); return null; });
  await key('Enter');
  // the three how-to-play pages come first: A on each
  for (let k = 0; k < 12 && !(await pg.evaluate(() => !!(DRAWER.G && DRAWER.G.turns))); k++) { await pg.waitForTimeout(1500); await key('Space'); }
  await pg.waitForFunction(() => window.DRAWER && DRAWER.G && DRAWER.G.turns, null, { timeout: 60000 });
  const turns = await pg.evaluate(() => DRAWER.G.turns);
  await pg.waitForTimeout(3000);
  const t0 = await pg.evaluate(() => T);
  await key('Enter');                                          // pause
  const paused = await pg.evaluate(() => !!PAUSE);
  await pg.screenshot({ path: out + '/pause.png' });
  await pg.waitForTimeout(2000); const t1 = await pg.evaluate(() => T);
  await key('KeyS', 250); await key('Space', 250);             // How to play (short taps: a long hold auto-repeats past it)
  const help = await pg.evaluate(() => PAUSE && PAUSE.help);
  await pg.screenshot({ path: out + '/pausehelp.png' });
  await key('Space');                                          // back
  await key('KeyW', 250); await key('Space', 250);             // Resume
  const resumed = await pg.evaluate(() => !PAUSE);
  await pg.waitForTimeout(2000); const t2 = await pg.evaluate(() => T);
  console.log(JSON.stringify({ turns, paused, frozen: Math.abs(t1 - t0) < 1.0 && t1 >= t0, help, resumed, runsAgain: t2 > t1, errs }));
  await b.close(); })();
