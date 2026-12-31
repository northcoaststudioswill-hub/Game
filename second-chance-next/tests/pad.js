// The Xbox controller suite, through a simulated Xbox pad: in court the shoulders step through the testimony, X
// presses and Y presents, B goes back; the notebook's tabs follow LB/RB; a tapped B does not skip a scene but a held
// one does; the loud moments rumble and kick the triggers, at the strength the player chose; the drawn controller map
// opens from the pause menu.   node tests/pad.js [shotsDir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || null;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  await page.addInitScript(() => {
    const pad = window.PAD = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), fx: [],
      vibrationActuator: { effects: ['dual-rumble', 'trigger-rumble'], playEffect: (k, o) => { window.PAD.fx.push([k, o]); return Promise.resolve('complete'); } } };
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad, null, null, null], configurable: true });
  });
  const idx = 'file://' + path.resolve(__dirname, '../index.html');
  await page.goto(idx); await page.waitForTimeout(800); await page.evaluate(() => localStorage.clear()); await page.goto(idx); await page.waitForTimeout(1400);
  await page.evaluate(() => {
    const ST = s => { for (let k = 0; k < Math.round(s * 30); k++) SC.tick(1 / 30); };
    window.T = { ST,
      // press a button for a few frames and let it go, the way a thumb does
      tap(i, hold) { PAD.buttons[i].pressed = true; PAD.buttons[i].value = 1; ST(hold || 0.1); PAD.buttons[i].pressed = false; PAD.buttons[i].value = 0; ST(0.12); },
      card: () => !!document.querySelector('#menu:not(.hide) .card.trial:not(.ev)'), ev: () => !!document.querySelector('#menu:not(.hide) .card.trial.ev') };
  });
  // into court from the chapter select, then let the opening scenes play through on A
  await page.evaluate(() => { SC.ui.closeMenu(); SC.startChapter(SC.CHAPTERS.find(c => c.n === 18), 'ember'); });
  await page.waitForTimeout(3000);
  const court = await page.evaluate(() => { SC.manual = true; T.tap(0); for (let k = 0; k < 300 && !T.card(); k++) { if (SC.cine.active()) SC.cine.skip(); else T.tap(0); }
    const tr = SC.story.trial, out = { card: T.card(), device: SC.input.device, k0: tr.k };
    T.tap(5); out.rb = tr.k; T.tap(4); out.lb = tr.k; T.tap(5); T.tap(5); out.rb2 = tr.k;
    T.tap(2); out.pressOpen = !!SC.ui.dlg; for (let k = 0; k < 30 && SC.ui.dlg; k++) T.tap(0); out.back = T.card();
    T.tap(3); out.evOpen = T.ev(); T.tap(1); out.evBack = T.card();
    out.glyphs = Array.from(document.querySelectorAll('#menu .card.trial kbd.gp')).map(k => k.textContent).join(' '); return out; });
  check(court.card && court.device === 'pad', 'court on a pad: ' + JSON.stringify({ card: court.card, device: court.device }));
  check(court.rb === court.k0 + 1 && court.lb === court.k0 && court.rb2 === court.k0 + 2, 'RB and LB step through the testimony: ' + JSON.stringify(court));
  check(court.pressOpen && court.back, 'X presses the witness, and the card comes back');
  check(court.evOpen && court.evBack, 'Y opens the case to present, B closes it');
  check(/LB/.test(court.glyphs) && /RB/.test(court.glyphs) && /X/.test(court.glyphs) && /Y/.test(court.glyphs), 'the buttons show the pad\'s own names: ' + court.glyphs);
  if (dir) { await page.evaluate(() => { SC.manual = false; }); await page.waitForTimeout(300); await page.screenshot({ path: path.join(dir, 'pad-court.jpg'), quality: 75 }); await page.evaluate(() => { SC.manual = true; }); }
  // rumble, from the sound: the gavel kicks the triggers; SOFT is half; OFF is nothing
  const rum = await page.evaluate(() => { const out = {}; PAD.fx.length = 0; SC.settings.rumble = true; SC.audio.sfx('gavel', 1);
    out.full = PAD.fx.map(f => f[0] + ':' + (f[1].strongMagnitude || f[1].rightTrigger || 0).toFixed(2)).join(' ');
    PAD.fx.length = 0; SC.input._rT = 0; SC.settings.rumble = 0.5; SC.audio.sfx('gavel', 1); out.soft = PAD.fx.map(f => f[0] + ':' + (f[1].strongMagnitude || f[1].rightTrigger || 0).toFixed(2)).join(' ');
    PAD.fx.length = 0; SC.input._rT = 0; SC.settings.rumble = false; SC.audio.sfx('gavel', 1); out.off = PAD.fx.length; SC.settings.rumble = true; return out; });
  check(/dual-rumble:0\.55/.test(rum.full) && /trigger-rumble:0\.50/.test(rum.full) && /dual-rumble:0\.28/.test(rum.soft) && rum.off === 0, 'the gavel rumbles and kicks the trigger; SOFT halves it; OFF is still: ' + JSON.stringify(rum));
  // a scene: a tapped B leaves it playing, a held B skips it
  const sk = await page.evaluate(() => { SC.ui.closeMenu(); SC.story.trial.on = false; SC.cine('thu.end', () => {}); T.ST(0.3); const out = { on: SC.cine.active() };
    T.tap(1, 0.1); out.afterTap = SC.cine.active(); T.tap(1, 0.9); out.afterHold = SC.cine.active(); return out; });
  check(sk.on && sk.afterTap && !sk.afterHold, 'a tapped B does not skip a scene; held, it does: ' + JSON.stringify(sk));
  // the notebook: RB and LB move between its tabs
  const nb = await page.evaluate(() => { for (let k = 0; k < 40 && SC.ui.blocking(); k++) { if (SC.cine.active()) SC.cine.skip(); else T.tap(0); }
    SC.story.openBoard('jobs'); T.ST(0.2);
    const page = () => { const M = document.getElementById('menu'), h2 = M.querySelector('.card.nb h2'); return M.querySelector('.castpg') ? 'cast' : M.querySelector('.board') ? 'clues' : h2 && /CASES/.test(h2.textContent) ? 'cases' : h2 ? 'jobs' : '?'; };
    const seen = [page()]; for (let k = 0; k < 4; k++) { T.tap(5); seen.push(page()); } T.tap(4); seen.push(page()); SC.ui.closeMenu(); return seen; });
  check(nb.join(' ') === 'jobs clues cast cases jobs cases', 'the notebook\'s four pages follow RB round, and LB back: ' + nb.join(' '));
  // the controller map from the pause menu
  const pm = await page.evaluate(() => { SC.ui.pause(); T.ST(0.2); SC.ui.menuFns.pc(); T.ST(0.2); const svg = !!document.querySelector('#menu .padmap'), txt = document.querySelector('#menu .padmap') ? document.querySelector('#menu .padmap').textContent : '';
    T.tap(1); const back = !!document.querySelector('#menu [data-go="pc"]'); return { svg, labels: ['LT', 'RB', 'VIEW', 'MENU', 'RIGHT STICK'].every(w => txt.indexOf(w) >= 0), back }; });
  check(pm.svg && pm.labels && pm.back, 'the controller map opens from the pause menu, labelled, and B goes back: ' + JSON.stringify(pm));
  if (dir) { await page.evaluate(() => { SC.ui.menuFns.pc(); SC.manual = false; }); await page.waitForTimeout(300); await page.screenshot({ path: path.join(dir, 'pad-map.jpg'), quality: 75 }); }
  check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' / ') : ''));
  console.log(ok ? 'PASS' : 'FAIL'); await browser.close(); process.exit(ok ? 0 : 1);
})();
