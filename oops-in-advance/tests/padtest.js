const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
const OUT = OUTDIR + '/ui/'; _fs.mkdirSync(OUT, { recursive: true });
const fake = () => {
  const mk = () => ({ id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', timestamp: 0,
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })), axes: [0, 0, 0, 0],
    vibrationActuator: { type: 'dual-rumble', playEffect: (t, o) => { window.__rum.push(o); return Promise.resolve('complete'); } } });
  window.__rum = []; window.__pad = mk(); window.__on = false;
  navigator.getGamepads = () => [window.__on ? window.__pad : null, null, null, null];
  window.__plug = on => { window.__on = on; const e = new Event(on ? 'gamepadconnected' : 'gamepaddisconnected'); e.gamepad = window.__pad; window.dispatchEvent(e); };
};
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const run = async (pre) => {
    const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
    const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.addInitScript(fake);
    if (pre) await pg.addInitScript(pre);
    await pg.goto(GAME); await pg.waitForTimeout(600);
    return pg;
  };
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  let pg = await run();
  const btn = async (i, ms = 70) => { await pg.evaluate(i => { __pad.buttons[i].pressed = true; __pad.buttons[i].value = 1; }, i); await pg.waitForTimeout(ms); await pg.evaluate(i => { __pad.buttons[i].pressed = false; __pad.buttons[i].value = 0; }, i); await pg.waitForTimeout(70); };
  const st = () => pg.evaluate(() => ({ st: G.st, top: uiTop() && uiTop().id, sel: uiTop() && uiTop().sel, input: INPUT, pads: PADS.length, toasts: TOASTS.map(t => t.msg) }));
  await pg.screenshot({ path: OUT + '01-title.png' });
  await pg.evaluate(() => __plug(true)); await pg.waitForTimeout(150);
  let s = await st(); ok(s.pads === 1 && s.toasts.some(t => /Xbox Wireless Controller connected/.test(t)), 'connect detected + toast ' + JSON.stringify(s));
  ok((await pg.evaluate(() => __rum.length)) > 0, 'welcome rumble');
  await pg.screenshot({ path: OUT + '02-title-pad.png' });
  await btn(0); s = await st(); ok(s.st === 'ui' && s.top === 'files', 'A opens file select ' + JSON.stringify(s));
  await pg.waitForTimeout(400); await pg.screenshot({ path: OUT + '03-files-empty.png' });
  // stick right with deadzone: tiny push ignored, big push moves
  await pg.evaluate(() => { __pad.axes[0] = 0.15; }); await pg.waitForTimeout(100); s = await st(); ok(s.sel === 0, 'deadzone ignores small stick');
  await pg.evaluate(() => { __pad.axes[0] = 0.9; }); await pg.waitForTimeout(60); await pg.evaluate(() => { __pad.axes[0] = 0; }); await pg.waitForTimeout(60);
  s = await st(); ok(s.sel === 1, 'stick moves file cursor ' + s.sel);
  await btn(14); s = await st(); ok(s.sel === 0, 'dpad left');
  await btn(0); s = await st(); ok(s.top === 'main' && (await pg.evaluate(() => SLOT)) === 1, 'new file 1 -> main ' + JSON.stringify(s));
  ok(await pg.evaluate(() => !!localStorage.getItem('oia-slot-1')), 'slot 1 written');
  await pg.waitForTimeout(300); await pg.screenshot({ path: OUT + '04-main.png' });
  await btn(13); await btn(13); await btn(13); await btn(13); s = await st(); ok(s.sel === 4, 'dpad down to Options');
  await btn(0); s = await st(); ok(s.top === 'options', 'options open');
  const m0 = await pg.evaluate(() => SET.music); await btn(15); ok((await pg.evaluate(() => SET.music)) === m0 + 1, 'right raises music');
  await btn(14); await btn(13); await btn(13); await btn(13); await pg.waitForTimeout(100);
  await pg.screenshot({ path: OUT + '05-options.png' });
  await btn(1); s = await st(); ok(s.top === 'main', 'B backs to main');
  ok(await pg.evaluate(() => !!JSON.parse(localStorage.getItem('oia-set'))), 'settings saved');
  // controller test
  await btn(13); await btn(13); await btn(0); s = await st(); ok(s.top === 'padtest', 'controller test open ' + JSON.stringify(s));
  await pg.evaluate(() => { __pad.buttons[0].pressed = true; __pad.buttons[0].value = 1; __pad.buttons[7].value = 0.6; __pad.axes[0] = -0.7; __pad.axes[3] = 0.5; }); await pg.waitForTimeout(100);
  await pg.screenshot({ path: OUT + '06-padtest.png' });
  await pg.evaluate(() => { __pad.buttons[0].pressed = false; __pad.buttons[0].value = 0; __pad.buttons[7].value = 0; __pad.axes[0] = 0; __pad.axes[3] = 0; }); await pg.waitForTimeout(60);
  const r0 = await pg.evaluate(() => __rum.length);
  await pg.evaluate(() => { __pad.buttons[4].pressed = true; }); await pg.waitForTimeout(50); await pg.evaluate(() => { __pad.buttons[5].pressed = true; }); await pg.waitForTimeout(60);
  await pg.evaluate(() => { __pad.buttons[4].pressed = false; __pad.buttons[5].pressed = false; }); await pg.waitForTimeout(60);
  ok((await pg.evaluate(() => __rum.length)) > r0, 'LB+RB rumble test');
  await btn(1); s = await st(); ok(s.top === 'padtest', 'tap of B stays in test');
  await btn(1, 900); s = await st(); ok(s.top === 'main', 'hold B leaves test ' + JSON.stringify(s));
  // how to play
  await btn(12); await btn(0); s = await st(); ok(s.top === 'howto', 'howto'); await pg.waitForTimeout(100); await pg.screenshot({ path: OUT + '07-howto.png' }); await btn(1);
  // continue -> play
  await pg.evaluate(() => { uiTop().sel = 0; }); await btn(0); s = await st(); ok(s.st === 'cards', 'Continue starts episode 1 ' + s.st);
  await btn(9); await pg.waitForTimeout(100); s = await st();
  for (let k = 0; k < 6 && s.st !== 'play'; k++) { await btn(0); await pg.waitForTimeout(400); s = await st(); }
  ok(s.st === 'play', 'reached play ' + s.st);
  await pg.waitForTimeout(200); await pg.screenshot({ path: OUT + '08-play-hint.png' });
  // A jumps
  const y0 = await pg.evaluate(() => G.p.y); await pg.evaluate(() => { __pad.buttons[0].pressed = true; }); await pg.waitForTimeout(150);
  ok((await pg.evaluate(() => G.p.y)) < y0 - 4, 'A jumps'); await pg.evaluate(() => { __pad.buttons[0].pressed = false; }); await pg.waitForTimeout(500);
  const x0 = await pg.evaluate(() => G.p.x); await pg.evaluate(() => { __pad.axes[0] = 1; }); await pg.waitForTimeout(300); await pg.evaluate(() => { __pad.axes[0] = 0; });
  ok((await pg.evaluate(() => G.p.x)) > x0 + 10, 'stick walks');
  const r1 = await pg.evaluate(() => __rum.length); await pg.evaluate(() => sfx.hurt()); ok((await pg.evaluate(() => __rum.length)) > r1, 'hurt rumbles');
  // menu pauses
  await btn(9); s = await st(); ok(s.st === 'pause' && s.top === 'pause', 'Menu pauses'); await pg.waitForTimeout(100); await pg.screenshot({ path: OUT + '09-pause.png' });
  await btn(9); s = await st(); ok(s.st === 'play', 'Menu resumes');
  // unplug auto-pauses
  await pg.evaluate(() => __plug(false)); await pg.waitForTimeout(150); s = await st();
  ok(s.st === 'pause' && s.pads === 0 && s.toasts.some(t => /disconnected/.test(t)), 'unplug pauses ' + JSON.stringify(s));
  await pg.screenshot({ path: OUT + '10-unplugged.png' });
  await pg.evaluate(() => __plug(true)); await pg.waitForTimeout(150); await btn(1); s = await st(); ok(s.st === 'play', 'B resumes');
  // pause -> quit to main menu
  await btn(9); for (let k = 0; k < 6; k++) await btn(13); await btn(0); s = await st(); ok(s.top === 'confirm', 'quit confirm');
  await pg.waitForTimeout(100); await pg.screenshot({ path: OUT + '11-confirm.png' });
  await btn(13); await btn(0); s = await st(); ok(s.st === 'ui' && s.top === 'main', 'quit to main');
  // files: copy 1 -> 2, then erase 2
  await pg.evaluate(() => { SAVE.eps[0].clear = 1; SAVE.eps[1].reached = 2; writeSave(); });
  await pg.evaluate(() => { uiTop().sel = SCREENS.main.items().findIndex(i => i.label === 'Change file'); }); await btn(0); s = await st(); ok(s.top === 'files', 'change file');
  await btn(0); s = await st(); ok(s.top === 'fileact', 'file 1 actions');
  await btn(13); await btn(0); s = await st(); ok(s.top === 'copyto', 'copy to');
  await btn(0); ok(await pg.evaluate(() => !!readSlot(2) && readSlot(2).eps[0].clear === 1), 'copied to 2');
  ok((await st()).sel === 1, 'cursor on copy target'); await pg.waitForTimeout(400); await pg.screenshot({ path: OUT + '12-files.png' });
  await btn(0); await btn(13); await btn(13); await btn(0); s = await st(); ok(s.top === 'confirm', 'erase confirm');
  await btn(13); await btn(0); ok(await pg.evaluate(() => !readSlot(2)), 'erased 2');
  ok(await pg.evaluate(() => !!readSlot(1) && SLOT === 1), 'file 1 intact');
  // keyboard still works: Escape from files -> title
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100); s = await st(); ok(s.st === 'title', 'Esc -> title ' + JSON.stringify(s));
  ok(s.input === 'keys', 'input switched to keys');
  await pg.waitForTimeout(250); await pg.keyboard.press('KeyZ'); await pg.waitForTimeout(100); await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(60); await pg.keyboard.press('Enter'); await pg.waitForTimeout(100);
  s = await st(); ok(s.top === 'main' && (await pg.evaluate(() => SLOT)) === 2, 'keyboard: new file 2 ' + JSON.stringify(s) + await pg.evaluate(() => SLOT));
  await pg.waitForTimeout(200); await pg.screenshot({ path: OUT + '13-main-keys.png' });
  // dev menu with the pad: View + LB
  await pg.evaluate(() => { __pad.buttons[8].pressed = true; __pad.buttons[4].pressed = true; }); await pg.waitForTimeout(60); await pg.evaluate(() => { __pad.buttons[8].pressed = false; __pad.buttons[4].pressed = false; }); await pg.waitForTimeout(60);
  s = await st(); ok(s.st === 'ui', 'View+LB does nothing in a player build (no ?dev) ' + s.st);
  await pg.close();
  // migration of the old single save
  pg = await run(() => { if (!sessionStorage.x) { sessionStorage.x = 1; localStorage.clear(); localStorage.setItem('oia-save', JSON.stringify({ eps: [{ clear: 1 }, { clear: 1 }, { reached: 3 }], timeline: 0 })); } });
  ok(await pg.evaluate(() => SLOT === 1 && SAVE.eps[1].clear === 1 && SAVE.eps.length === 7 && resumeAt().ep === 2 && resumeAt().act === 3), 'old save migrates into file 1');
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
