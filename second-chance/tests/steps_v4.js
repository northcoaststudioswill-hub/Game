// v0.4: the chase both ways, and the talk with Nell all three ways.
module.exports = async (page, shot) => {
  const ev = (f, a) => page.evaluate(f, a);
  const out = {};
  await ev(() => { SC.manual = true; window.ST = s => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) SC.tick(1 / 60); };
    window.LOAD = (flags, at, yaw) => { localStorage.setItem('second-chance-save-v1', JSON.stringify({ v: 1, cp: 'alley', flags: Object.assign({ intro: 1, path: 'tether', ch_1: 1, call_wake: 1, tip_scrip: 1 }, flags), path: 'tether', rank: 1, echoes: 1, time: 0, scrip: 30, up: {} }));
      if (SC.ui.menuOpen) SC.ui.closeMenu(); SC.story.load(); SC.player.place(at[0], at[1], at[2], yaw); SC.cam.snapBehind(yaw); ST(0.5); };
    window.TAPS = () => { let n = 0; while ((SC.ui.blocking() || !SC.player.control) && n++ < 400) { if (SC.ui.dlg && SC.ui.dlg.choosing) SC.ui.pick(window.PICK || 0); else SC.ui.tap(); ST(0.12); } }; });
  // the chase, lost: nobody touches him
  out.escape = await ev(() => { LOAD({ e_alley: 1, clue_otis: 1 }, [-20, 0, 12], 0); SC.story.objective(); SC.story.runnerStart();
    const r = SC.story.runner, log = []; let n = 0, maxY = 0;
    while (SC.story.runner && n++ < 60 * 45) { SC.tick(1 / 60); maxY = Math.max(maxY, r.pos.y); if (n % 300 === 0) log.push(r.state + '@' + r.pos.x.toFixed(1) + ',' + r.pos.y.toFixed(1) + ',' + r.pos.z.toFixed(1)); }
    return { gone: !SC.story.runner, secs: (n / 60).toFixed(1), maxY: maxY.toFixed(1), key: !!SC.flags.key, chase: SC.flags.chase, log }; });
  await page.waitForTimeout(300); await shot('x01-escaped-radio');
  // the chase, won: catch him on the ground
  out.caught = await ev(() => { LOAD({ e_alley: 1 }, [-3, 0, 12], 0); SC.story.runnerStart(); ST(0.9); const r = SC.story.runner; ST(0.6);
    SC.player.place(r.pos.x - Math.sin(r.yaw) * 1.4, 0, r.pos.z - Math.cos(r.yaw) * 1.4, r.yaw); SC.input.press('attack'); ST(0.3); const st = r.state; ST(1.3); return { st }; });
  await page.waitForTimeout(300); await shot('x02-caught');
  out.caught.after = await ev(() => { TAPS(); return { key: !!SC.flags.key, clue: !!SC.flags.clue_runner, scrip: SC.player.scrip, runner: !!SC.story.runner, control: SC.player.control }; });
  // the docket, then the talk on the roof, three ways
  for (const k of [0, 1, 2]) {
    out['talk' + k] = await ev(k => { window.PICK = k;
      LOAD({ e_alley: 1, e_street: 1, key: 1, gate: 1, e_yard: 1, breaker: 1, e_wh: 1, clue_ledger: 1, ledger: 1 }, [-28.0, 4, -11.3], 0);
      SC.input.press('interact'); ST(0.1); TAPS(); const docket = !!SC.flags.clue_docket;
      SC.player.pos.set(-6, 8.4, -13); SC.player.place(-6, 8.4, -13); ST(0.2); const asked = SC.ui.blocking();
      SC.player.hp = 30; SC.player.meter = 0; TAPS();
      return { docket, asked, mood: SC.flags.nell_mood, hp: SC.player.hp, meter: SC.player.meter, warning: !!SC.flags.clue_warning }; }, k);
    if (k === 2) { await page.waitForTimeout(200); }
  }
  // the confrontation on screen, with the replies up
  await ev(() => { window.PICK = 0; LOAD({ e_alley: 1, e_street: 1, key: 1, gate: 1, e_yard: 1, breaker: 1, e_wh: 1, clue_ledger: 1, ledger: 1, clue_docket: 1 }, [-6, 8.4, -13], -1.57); ST(0.2);
    let n = 0; while (!(SC.ui.dlg && SC.ui.dlg.choosing) && n++ < 40) { SC.ui.tap(); ST(0.12); } });
  await page.waitForTimeout(300); await shot('x03-confront');
  console.log(JSON.stringify(out, null, 1));
};
