// What a controller player sees: the cursor on menus, button pictures in prompts and coaching, the pause screen.
//   PADKIND=ps node tests/shot.js <dir> 1280 640 tests/steps_pad.js
module.exports = async (page, shot) => {
  const kind = process.env.PADKIND || 'xbox';
  await page.evaluate(kind => {
    const id = kind === 'ps' ? 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)' : kind === 'nin' ? 'Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)' : 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)';
    const pad = window.PAD = { id, index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), vibrationActuator: { playEffect: () => Promise.resolve() } };
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad], configurable: true });
    SC.manual = true; localStorage.clear(); SC.story.title();
    window.TICK = n => { for (let i = 0; i < n; i++) SC.tick(1 / 30); SC.gfx.render(); };
    window.HIT = i => { pad.buttons[i].pressed = true; pad.buttons[i].value = 1; TICK(2); pad.buttons[i].pressed = false; pad.buttons[i].value = 0; TICK(2); };
    TICK(3); HIT(13); HIT(12);
  }, kind);
  const ev = f => page.evaluate(f);
  await page.waitForTimeout(300); await shot('pad-01-title');
  await ev(() => { HIT(13); HIT(0); }); await page.waitForTimeout(300); await shot('pad-02-howto');
  await ev(() => { HIT(1); HIT(12); HIT(12); HIT(0); }); await page.waitForTimeout(300); await shot('pad-03-newgame');
  await ev(() => { localStorage.setItem('second-chance-save-v1', JSON.stringify({ v: 1, cp: 'alley', flags: { intro: 1 }, path: null, rank: 1, echoes: 0, time: 0 })); SC.ui.closeMenu(); SC.story.load(); TICK(40); });
  await page.waitForTimeout(300); await shot('pad-04-coach-move');
  await ev(() => { SC.debug.warp(0.2, 0, 35.2); TICK(20); }); await shot('pad-05-prompt');
  await ev(() => { HIT(0); TICK(20); }); await page.waitForTimeout(400); await shot('pad-06-path-card');
  await ev(() => { HIT(15); HIT(0); TICK(30); HIT(9); }); await page.waitForTimeout(300); await shot('pad-07-pause');
  await ev(() => { HIT(9); localStorage.setItem('second-chance-save-v1', JSON.stringify({ v: 1, cp: 'alley', flags: { intro: 1, path: 'ember', e_alley: 1, clue_casings: 1, clue_otis: 1, clue_bike: 1, co_fight: 1 }, path: 'ember', rank: 1, echoes: 3, time: 0 })); SC.story.load(); TICK(20); HIT(8); TICK(5); HIT(15); });
  await page.waitForTimeout(400); await shot('pad-08-board');
  await ev(() => { HIT(1); TICK(5); SC.debug.warp(-1.6, 0, 27.6); TICK(15); HIT(0); TICK(60); for (let i = 0; i < 6 && !(SC.ui.dlg && SC.ui.dlg.choosing); i++) { HIT(0); TICK(12); } HIT(13); });
  await page.waitForTimeout(300); await shot('pad-09-reply');
  const rep = await ev(() => ({ device: SC.input.device, kind: SC.input.padKind, focus: SC.ui.focEl ? (SC.ui.focEl.dataset.go || SC.ui.focEl.dataset.k) : null, prompt: document.getElementById('prompt').textContent }));
  console.log('PADUI', JSON.stringify(rep));
};
