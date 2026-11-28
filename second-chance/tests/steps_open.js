// The opening, start to finish: the set-up page, the street, the alley, the three shots, the death page, the wake.
module.exports = async (page, shot) => {
  const ev = f => page.evaluate(f);
  await ev(() => { localStorage.clear(); SC.manual = true; SC.settings.tips = true; SC.story.title();
    window.TICK = n => { for (let i = 0; i < n; i++) SC.tick(1 / 30); SC.gfx.render(); };
    window.GO = (x, z, max) => { const p = SC.player, c = SC.cam; let n = 0; while (n++ < (max || 400) && p.control && Math.hypot(x - p.pos.x, z - p.pos.z) > 0.5) { const wx = (x - p.pos.x), wz = (z - p.pos.z), d = Math.hypot(wx, wz), cy = c.yaw; SC.input.script = { x: -wx / d * Math.cos(cy) + wz / d * Math.sin(cy), y: wx / d * Math.sin(cy) + wz / d * Math.cos(cy) }; SC.tick(1 / 30); } SC.input.script = null; SC.gfx.render(); };
    SC.ui.menuFns.n(); SC.ui.menuFns.g(); TICK(3); });
  const taps = async (n, wait) => { for (let i = 0; i < n; i++) { await ev(() => { SC.ui.tap(); TICK(10); }); await page.waitForTimeout(wait || 320); } };
  await taps(3); await page.waitForTimeout(500); await shot('o01-who-he-is');
  await taps(1); await ev(() => TICK(45)); await shot('o02-off-the-bike');
  await ev(() => TICK(40)); await shot('o03-nell');
  await ev(() => { let n = 0; while (n++ < 12 && !(SC.ui.dlg && SC.ui.dlg.i === 2)) { SC.ui.tap(); TICK(6); } TICK(50); }); await shot('o04-shapes');
  await ev(() => { let n = 0; while (n++ < 30 && !SC.player.control) { if (SC.ui.blocking()) SC.ui.tap(); TICK(6); } TICK(40); }); await shot('o05-street-control');
  await ev(() => { GO(1, 14.5); TICK(4); }); await shot('o06-running');
  await ev(() => { GO(0.2, 24); TICK(6); }); await shot('o07-alley');
  await ev(() => { GO(0.3, 36); TICK(30); }); await shot('o08-dead-end');
  await ev(() => TICK(28)); await shot('o09-shape');
  await ev(() => TICK(33)); await shot('o10-aim');
  await ev(() => TICK(13)); await shot('o11-one');
  await ev(() => TICK(40)); await shot('o12-down');
  await ev(() => TICK(75)); await shot('o13-satchel');
  await ev(() => { let n = 0; while (n++ < 200 && !SC.ui.pg) TICK(3); }); await taps(2); await page.waitForTimeout(500); await shot('o14-death-page');
  await taps(1); await ev(() => TICK(60)); await shot('o15-wake');
  const rep = await ev(() => { let n = 0; while (n++ < 200 && !SC.flags.intro) { if (SC.ui.blocking()) SC.ui.tap(); TICK(8); } TICK(30); return { intro: !!SC.flags.intro, control: SC.player.control, at: [SC.player.pos.x.toFixed(1), SC.player.pos.z.toFixed(1)], pro: !!SC.story.pro, coach: SC.story.co.step }; });
  console.log('OPEN', JSON.stringify(rep)); await shot('o16-after');
};
