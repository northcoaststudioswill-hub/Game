// The hands on the controls, with real keys and a simulated Xbox pad: the pad's MENU and the P key pause a scene
// (frozen) and never skip it; a key held from walking does not walk a menu's cursor; mashing E or A through talk does
// not start it again; B and ESC take a choice's way out ("Not tonight."); a counter pressed after the roll is a
// counter, and one stopped by a stall finds nothing on the far side; a scene's SKIP label follows the device.
//   node tests/controls.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null; if (dir) require('fs').mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  await page.addInitScript(() => {
    // the page's clock follows the game's ticks, so a key pressed between two ticks is as fresh as it would be in play
    const real = performance.now.bind(performance); window.__vt = { on: false, t: 0 }; performance.now = () => window.__vt.on ? window.__vt.t : real();
    const pad = window.PAD = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), vibrationActuator: { effects: ['dual-rumble'], playEffect: () => Promise.resolve('complete') } };
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad, null, null, null], configurable: true });
  });
  const idx = 'file://' + path.resolve(__dirname, '../index.html');
  await page.goto(idx); await page.waitForTimeout(800); await page.evaluate(() => localStorage.clear()); await page.goto(idx); await page.waitForTimeout(1400);
  await page.evaluate(() => {
    SC.manual = true; window.__vt.t = performance.now(); window.__vt.on = true;   // the game moves only when the test says so
    const tk = SC.tick; SC.tick = dt => { window.__vt.t += dt * 1000; return tk(dt); };
    const ST = window.ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
    window.T = { tap(i, hold) { PAD.buttons[i].pressed = true; PAD.buttons[i].value = 1; ST(hold || 0.1); PAD.buttons[i].pressed = false; PAD.buttons[i].value = 0; ST(0.15); } };
  });
  const ST = s => page.evaluate(s => ST(s), s);
  const chapter = async n => {
    await page.evaluate(n => { SC.settings.recaps = false; SC.allChapters = true; SC.ui.closeMenu(); SC.startChapter(SC.CHAPTERS.find(c => c.n === n), 'ember'); }, n);
    for (let k = 0; k < 120 && !(await page.evaluate(() => { ST(0.1); return SC.chapterReady; })); k++) await page.waitForTimeout(120);
    await page.evaluate(() => { const U = SC.ui; ST(1); for (let k = 0; k < 400 && (U.blocking() || SC.cine.active() || !SC.player.control); k++) { if (SC.cine.active()) SC.cine.skip(); else if (U.dlg && U.dlg.choosing) U.pick(0); else if (U.menuOpen) break; else U.tap(); ST(0.2); } });
  };
  const where = () => page.evaluate(() => { const U = SC.ui, h = document.querySelector('#menu h2'); return U.menuOpen ? (h ? h.textContent : 'MENU') : U.dlg ? (U.dlg.choosing ? 'CHOICE' : 'TALK') : 'GAME'; });

  await chapter(17);
  // a scene: MENU pauses it where it is, B goes back to it, VIEW leaves it alone; P pauses it too
  let r = await page.evaluate(() => { SC.cine('thu.end', () => {}); ST(0.5); T.tap(0); ST(0.3);
    const o = {}, line = () => JSON.stringify(SC.cine.state()); T.tap(9); o.paused = SC.ui.paused; o.on = SC.cine.active(); const a = line(); ST(2); o.frozen = a === line();
    o.noSkipItem = !document.querySelector('#menu [data-go="sk"],#menu [data-go="sp"],#menu [data-go="c"]');
    o.label = document.getElementById('cineSkip').textContent; T.tap(1); o.back = !SC.ui.paused && SC.cine.active(); T.tap(8); o.view = SC.cine.active() && !SC.ui.menuOpen; return o; });
  check(r.paused && r.on && r.frozen && r.noSkipItem && r.back && r.view, 'the pad\'s MENU pauses a scene, frozen, and B goes back to it; VIEW leaves it be: ' + JSON.stringify(r));
  check(/HOLD B TO SKIP/.test(r.label), 'on a pad the scene says to hold B to skip it: ' + r.label);
  await page.keyboard.press('KeyP'); await ST(0.1);
  r = await page.evaluate(() => ({ paused: SC.ui.paused, on: SC.cine.active(), label: document.getElementById('cineSkip').textContent }));
  await page.keyboard.press('Escape'); await ST(0.1); r.resumed = await page.evaluate(() => !SC.ui.paused && SC.cine.active());
  check(r.paused && r.on && r.resumed, 'P pauses a scene too, and ESC goes back to it: ' + JSON.stringify(r));
  check(!/HOLD/.test(r.label), 'on the keyboard the label is a plain SKIP again: ' + r.label);
  await page.evaluate(() => { SC.cine.skip(); ST(1); });

  // walking up to Tally's mark, W held, and S caught down as well: the keys' own repeats don't run the cursor down the ledger
  await page.evaluate(() => { const m = SC.world.interacts.find(i => i.label === 'THE MARK' && (!i.when || i.when())); SC.debug.warp(m.x, m.y, m.z + 3); SC.player.yaw = Math.PI; SC.cam.snapBehind(Math.PI); ST(0.3); });
  await page.keyboard.down('KeyW');
  for (let k = 0; k < 40 && !(await page.evaluate(() => { ST(1 / 30); const p = document.getElementById('prompt'); return !!p.textContent && !p.classList.contains('hide'); })); k++);
  await page.keyboard.down('KeyS'); await ST(0.1); await page.keyboard.press('KeyE'); await ST(0.3);
  const f0 = await page.evaluate(() => SC.ui.menuOpen && SC.ui.focEl && SC.ui.focEl.dataset.go);
  for (let k = 0; k < 12; k++) { await page.keyboard.down('KeyS'); await ST(1 / 30); }   // the OS repeating a held key
  const f1 = await page.evaluate(() => SC.ui.focEl && SC.ui.focEl.dataset.go); await page.keyboard.up('KeyW'); await page.keyboard.up('KeyS');
  await page.keyboard.press('KeyS'); await ST(0.1); const f2 = await page.evaluate(() => SC.ui.focEl && SC.ui.focEl.dataset.go);
  check(!!f0 && f1 === f0 && f2 !== f0, 'a held S does not walk the ledger\'s cursor; a fresh press does: ' + [f0, f1, f2].join(' > '));

  // the wagers: B takes "Not tonight." and the ledger comes back
  await page.evaluate(() => { const F = SC.ui.menuOpen && SC.ui.menuFns; if (F && F.w) F.w(); ST(0.3); });
  for (let k = 0; k < 10 && (await where()) === 'TALK'; k++) await page.evaluate(() => T.tap(0));
  const w0 = await where(); await page.evaluate(() => T.tap(1)); await ST(0.4);
  for (let k = 0; k < 6 && (await where()) === 'TALK'; k++) await page.evaluate(() => T.tap(0));
  const w1 = await where(); await page.keyboard.press('Escape'); await ST(0.4);
  check(w0 === 'CHOICE' && w1 === 'THE CROSSING' && !(await page.evaluate(() => SC.story.enc)), 'B on the wagers says "Not tonight." and goes back to the ledger: ' + w0 + ' > ' + w1);
  await page.evaluate(() => { SC.ui.closeMenu(); ST(0.5); });

  // a counter pressed once the roll is over is a counter (30), not a jab; one that runs into Nell's stall finds nothing
  await chapter(7);
  r = await page.evaluate(() => { const pl = SC.player, o = {};
    SC.debug.warp(-30, 0, 12); pl.yaw = Math.PI / 2; SC.cam.snapBehind(Math.PI / 2); ST(0.3);
    let e = SC.spawnEnemy('hollow', -28.2, 0, 12, null); e.cool = 0;
    for (let i = 0; i < 200 && !(e.state === 'windup' && e.st > e.K.wind - 0.04); i++) SC.tick(1 / 30);
    SC.input.script = { x: 1, y: 0 }; SC.input.press('dodge'); SC.tick(1 / 30); SC.input.script = null;
    for (let i = 0; i < 30 && pl.state === 'dodge'; i++) SC.tick(1 / 30);
    o.window = pl.counterT > 0; const hp = e.hp; SC.input.press('attack'); SC.tick(1 / 30); o.state = pl.state; ST(0.6); o.dmg = hp - e.hp;
    SC.clearEnemies(); SC.debug.warp(-22.6, 0, 8.0); pl.yaw = Math.PI / 2; pl.setState('idle'); ST(0.3);
    e = SC.spawnEnemy('hollow', -17.4, 0, 8.0, null); e.cool = 99; e.K = Object.assign({}, e.K, { speed: 0 }); ST(0.1);
    o.wall = SC.world.ray(pl.pos.x, 1, pl.pos.z, 1, 0, 0, 5, true) < 5; pl.counterT = 0.9; const hp2 = e.hp; SC.input.press('attack'); ST(0.8); o.through = hp2 - e.hp;
    SC.clearEnemies(); return o; });
  check(r.window && r.state === 'counter' && r.dmg === 30, 'attack after a late dodge\'s roll is the counter, for 30: ' + JSON.stringify(r));
  check(r.wall && r.through === 0, 'a counter that runs into the stall does not land on the far side');

  // mashing E through talk: it does not open the same talk again
  await chapter(13);
  await page.evaluate(() => { SC.story.flags().t_otis = 1; SC.debug.warp(-11, 0, 27.6); SC.player.yaw = 0; SC.cam.snapBehind(0); ST(0.4); });
  let opens = 0, was = false, after = -1;
  for (let k = 0; k < 40; k++) {
    if (after < 2) { await page.keyboard.down('KeyE'); await ST(0.06); await page.keyboard.up('KeyE'); } else await ST(0.06);
    await ST(0.14); const d = await page.evaluate(() => !!SC.ui.dlg);
    if (d && !was) opens++; was = d; if (k > 0 && !d && after < 0) after = 0; else if (after >= 0) after++; }
  check(opens === 1, 'E mashed through a talk, and twice past its end, opens it once: ' + opens);

  check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
