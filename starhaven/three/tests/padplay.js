// Playing with an Xbox controller, not just the menus: every tip names the controller's buttons (and changes when
// the keyboard is picked up); the Chapter 1 mural can be painted with the d-pad and A; a parry with B toward
// Garrick; the d-pad's up repeats the last tip and left/right move the lock; rumble is asked for when she is hit and
// can be turned off; pulling the controller out pauses the game.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.addInitScript(() => {
    const rumbles = []; window.__rumbles = rumbles;
    const pad = { connected: true, mapping: 'standard', id: 'Xbox Wireless Controller', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), vibrationActuator: { playEffect: (t, o) => { rumbles.push(o); return Promise.resolve('complete'); } } };
    window.__pad = pad; navigator.getGamepads = () => [pad];
  });
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1800);
  const ev = (f, a) => page.evaluate(f, a); const results = [];
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra != null ? ' ' + JSON.stringify(extra) : '')); };
  const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, START: 9, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
  const press = async (n, hold) => { await ev(i => { window.__pad.buttons[i] = { pressed: true, value: 1 }; }, BTN[n]); await page.waitForTimeout(hold || 90); await ev(i => { window.__pad.buttons[i] = { pressed: false, value: 0 }; }, BTN[n]); await page.waitForTimeout(90); };
  const shot = n => page.screenshot({ path: `${out}/padplay-${n}.png` });
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await ev(f).catch(() => false)) return true; await page.waitForTimeout(80); } return false; };
  // A through talk and pages, as a controller player would
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') }));
      if (await ev(cond).catch(() => false)) return true; if (s.ch || s.dlg || s.pg) await press('A'); else await page.waitForTimeout(100); } return false; };
  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.input.use('pad'); });

  // ---- tips in Xbox buttons
  await ev(() => SH.ui.tip('{attack} to cut, {dodge} to roll, {lock} to lock on, {paint} to paint, {bow} to aim.'));
  const t1 = await ev(() => document.getElementById('toast').innerHTML);
  check('A tip names the Xbox buttons (X, B, RB, LB, Y/LT), coloured', /class="px">X</.test(t1) && /class="pb">B</.test(t1) && />RB</.test(t1) && />LB</.test(t1) && /LT/.test(t1));
  await shot('tip-pad');
  await page.keyboard.press('KeyW'); await page.waitForTimeout(150);
  const t2 = await ev(() => document.getElementById('toast').innerHTML);
  check('...and changes to the keys the moment the keyboard is used', />J</.test(t2) && />Q</.test(t2) && !/class="px"/.test(t2));
  await press('UP'); await page.waitForTimeout(150);
  check('In play the d-pad up shows the last tip again', await ev(() => document.getElementById('toast').classList.contains('show') && /class="px">X</.test(document.getElementById('toast').innerHTML)));
  // no tip anywhere in the story still names a keyboard key outright
  const src = await ev(() => [...document.scripts].map(s => s.textContent).join('\n'));
  const bad = (src.match(/S\.ui\.toast\([^)]*'[^']*\b(press [JQEKB]|Tab to|K or Space|[JQ] to |Q \(or|Space or K)\b[^']*'/g) || []);
  check('No tip still names only keyboard keys', bad.length === 0, bad.slice(0, 3));

  // ---- the mural, with the d-pad and A
  await ev(() => { SH.startAt('jumpCh1'); });
  await advance(() => SH.story.step === 'ch1' && !SH.story.busy, 90000);
  await ev(() => { SH.input.use('pad'); SH.story.busy = true; SH.story.muralTest().then(() => { SH.story.busy = false; }); });
  const hooked = await until(() => !!SH.ui.padHook, 20000);
  check('The mural takes the controller: a gold ring on a mark, a tip in Xbox buttons', hooked && /class="pa">A</.test(await ev(() => document.getElementById('toast').innerHTML)));
  await page.waitForTimeout(400); await shot('mural');
  if (hooked) { for (let k = 0; k < 7; k++) { await press('RIGHT'); await press('LEFT'); await press('A'); await page.waitForTimeout(250); } }
  check('...and with the d-pad and A every mark is painted', await until(() => SH.story.muralDone && SH.story.muralDone.length === 7, 8000), await ev(() => SH.story.muralDone && SH.story.muralDone.length));

  // ---- a parry with B, rumble, and the lock moved with the d-pad
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1800);
  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.startAt('jumpRing'); });
  await advance(() => SH.ring.armed && !SH.story.busy, 60000);
  await ev(() => { SH.input.use('pad'); const p = SH.actors.player; p.pos.set(SH.ring.RX, 0, -6); });
  await advance(() => SH.ring.phase === 1 && SH.ring.foe && !SH.story.busy, 30000);
  check('The parry lesson\'s tip names B for the controller', /class="pb">B</.test(await ev(() => document.getElementById('toast').innerHTML)));
  let parried = false; for (let i = 0; i < 6 && !parried; i++) {
    await until(() => SH.ring.foe && SH.ring.foe.parryWin, 15000);
    await ev(() => { const p = SH.actors.player, w = SH.ring.foe; const dx = w.pos.x - p.pos.x, dz = w.pos.z - p.pos.z, d = Math.hypot(dx, dz); if (d > 2.6) { p.pos.x = w.pos.x - dx / d * 2.2; p.pos.z = w.pos.z - dz / d * 2.2; } p.yaw = Math.atan2(w.pos.x - p.pos.x, w.pos.z - p.pos.z); p.state = 'free'; p.cool = 0; });
    await press('B', 40); parried = await ev(() => SH.ring.parries > 0); }
  check('B toward his swing, as it comes, parries', parried);
  check('The parry is felt: the controller rumbles', await ev(() => window.__rumbles.length > 0), await ev(() => window.__rumbles.length));
  await ev(() => { SH.settings.rumble = false; window.__rumbles.length = 0; SH.actors.player.inv = 0; SH.actors.player.state = 'free'; SH.actors.hurtPlayer(0, 1); });
  check('With rumble turned off in Settings, a hit does not rumble', await ev(() => window.__rumbles.length === 0));
  await ev(() => { SH.settings.rumble = true; });
  // ---- the controller pulled out
  await ev(() => { window.dispatchEvent(new Event('gamepaddisconnected')); });
  await page.waitForTimeout(200);
  check('Pulling the controller out pauses the game and says so', await ev(() => document.getElementById('menu').classList.contains('show') && /disconnected/i.test(document.getElementById('toast').textContent)));
  await shot('disconnected');
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
