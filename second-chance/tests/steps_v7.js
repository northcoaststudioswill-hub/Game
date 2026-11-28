// v0.7: a new player's first minutes (title, how to play, the new-game card, every coach step), and Josie's room.
module.exports = async (page, shot) => {
  const ev = (f, a) => page.evaluate(f, a);
  const snap = async n => { await page.waitForTimeout(260); await shot(n); };
  const out = {};
  await ev(() => { localStorage.clear(); SC.settings.tips = true; SC.manual = true; window.ST = s => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) SC.tick(1 / 60); };
    window.TAPS = () => { let n = 0; while ((SC.ui.blocking() || !SC.player.control) && n++ < 500) { if (SC.ui.menuOpen) break; if (SC.ui.dlg && SC.ui.dlg.choosing) SC.ui.pick(0); else SC.ui.tap(); ST(0.12); } };
    window.WALK = (x, z, max) => { const p = SC.player; let n = 0; while (n++ < (max || 900)) { const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); if (d < 0.4) break;
      const cy = SC.cam.yaw, wx = dx / d, wz = dz / d; SC.input.script = { x: -wx * Math.cos(cy) + wz * Math.sin(cy), y: wx * Math.sin(cy) + wz * Math.cos(cy) }; SC.tick(1 / 60); } SC.input.script = null; };
    SC.story.title(); });
  await snap('o01-title');
  await ev(() => SC.ui.menuFns.h()); await snap('o02-howto');
  await ev(() => { SC.ui.menuFns.x(); SC.ui.menuFns.n(); }); await snap('o03-newrun');
  out.start = await ev(() => { SC.ui.menuFns.g(); let n = 0; while (SC.ui.pg && n++ < 10) { SC.ui.pg.t = 0; SC.ui.tap(); } ST(3.6); TAPS(); ST(1.5); return { coach: SC.story.co.step }; });
  await snap('o04-coach-move');
  out.steps = await ev(() => { const log = [SC.story.co.step];
    WALK(0, 36); log.push(SC.story.co.step);
    for (let i = 0; i < 90; i++) { SC.input.script = { x: 0, y: 0, lx: 0.03 }; SC.tick(1 / 60); } SC.input.script = null; ST(0.2); log.push(SC.story.co.step);
    return log; });
  await snap('o05-coach-clue');
  out.steps2 = await ev(() => { WALK(1.5, 39.4); SC.input.press('interact'); ST(0.1); let n = 0; while ((SC.ui.blocking() || SC.echo.on || !SC.player.control) && n++ < 3000) { if (SC.ui.blocking()) { SC.ui.tap(); ST(0.12); } else ST(1 / 60); }
    ST(0.5); const after = SC.story.co.step; WALK(0, 34.3); SC.input.press('interact'); ST(0.1); SC.ui.menuFns.ember(); ST(2.4); ST(1.6); return { afterClue: after, fight: SC.story.co.step, passive: SC.combat.passive }; });
  await snap('o06-coach-combo');
  out.fight = await ev(() => { const p = SC.player, log = [SC.story.co.step]; const E = () => SC.enemies.filter(e => e.hittable());
    // walk up and land a combo
    let n = 0; while (SC.story.co.step === 'combo' && n++ < 900) { const e = E()[0]; if (!e) break; const d = Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z);
      if (d > 2.4) { const cy = SC.cam.yaw, wx = (e.pos.x - p.pos.x) / d, wz = (e.pos.z - p.pos.z) / d; SC.input.script = { x: -wx * Math.cos(cy) + wz * Math.sin(cy), y: wx * Math.sin(cy) + wz * Math.cos(cy) }; } else { SC.input.script = null; if (n % 9 === 0) SC.input.press('attack'); } SC.tick(1 / 60); }
    SC.input.script = null; log.push(SC.story.co.step); ST(0.4); return log; });
  await snap('o07-coach-dodge');
  out.fight2 = await ev(() => { const p = SC.player, log = []; let n = 0;
    while (SC.story.co.step === 'dodge' && n++ < 1200) { const f = SC.story.co.foe; if (f && f.state === 'windup' && f.st > f.K.wind * 2.6 - 0.25 && p.state !== 'dodge') { SC.input.script = { x: 1, y: 0 }; SC.input.press('dodge'); } SC.tick(1 / 60); SC.input.script = null; }
    log.push(SC.story.co.step); SC.input.press('power'); ST(1.4); log.push(SC.story.co.step); return { log, passive: SC.combat.passive, coached: !!SC.flags.co_fight, hp: p.hp }; });
  await snap('o08-after-coach');
  // the pointers on the page
  out.callouts = await ev(() => { ST(0.5); return Object.keys(SC.flags).filter(k => k.startsWith('cl_')); });
  // Josie's room
  out.room = await ev(() => { localStorage.setItem('second-chance-save-v1', JSON.stringify({ v: 1, cp: 'yard', flags: { intro: 1, co_intro: 1, co_fight: 1, path: 'shade', ch_1: 1, ch_2: 1, call_wake: 1, e_alley: 1, e_street: 1, key: 1, gate: 1, e_yard: 1, seen_red: 1, tip_scrip: 1, cl_power: 1, cl_obj: 1, cl_pause: 1 }, path: 'shade', rank: 1, echoes: 3, time: 300, scrip: 20, up: {} }));
    SC.ui.closeMenu(); SC.story.load(); SC.player.place(28, 0, -19, Math.PI); SC.cam.snapBehind(Math.PI); ST(0.3);
    WALK(28, -21.2); SC.input.press('interact'); ST(3.5); const up = SC.player.pos.y.toFixed(2);
    WALK(27, -36); WALK(27, -38.5); SC.input.press('interact'); ST(0.1); TAPS(); const wall = !!SC.flags.clue_hideout;
    WALK(30.8, -25); ST(0.6); const iou = !!SC.flags.iou_10; WALK(29, -31); WALK(29, -33); return { up, wall, iou, district: (SC.story.districtAt(SC.player.pos.x, SC.player.pos.y, SC.player.pos.z) || {}).id }; });
  await snap('o09-josie-room');
  out.echo = await ev(() => { SC.input.press('interact'); ST(2.0); return { on: SC.echo.on }; });
  await snap('o10-josie-echo');
  out.echo2 = await ev(() => { let n = 0; while ((SC.echo.on || SC.ui.blocking() || !SC.player.control) && n++ < 3000) { if (SC.ui.blocking()) { SC.ui.tap(); ST(0.12); } else ST(1 / 60); } return { done: !!SC.flags.echo_josie, control: SC.player.control }; });
  console.log(JSON.stringify(out, null, 1));
};
