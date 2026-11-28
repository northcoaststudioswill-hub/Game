// v0.8: the wet street. Puddles, rain rings, Otis breathing steam, and a lightning flash (checked by number too).
module.exports = async (page, shot) => {
  const ev = f => page.evaluate(f);
  await ev(() => { localStorage.setItem('second-chance-save-v1', JSON.stringify({ v: 1, cp: 'alley', flags: { intro: 1, path: 'ember', e_alley: 1 }, path: 'ember', rank: 1, echoes: 0, time: 0 })); SC.settings.tips = false; SC.ui.closeMenu(); SC.story.load(); });
  await page.waitForTimeout(1500); await shot('w01-alley');
  await ev(() => { SC.debug.warp(-0.6, 0, 28.6); SC.player.yaw = Math.PI * 0.6; SC.cam.snapBehind(); });
  await page.waitForTimeout(3600); await shot('w02-otis');
  const rep = await ev(() => {
    SC.manual = true; const G = SC.gfx, step = n => { for (let i = 0; i < n; i++) SC.tick(1 / 30); G.render(); };
    SC.debug.warp(0.5, 0, 33); SC.player.yaw = Math.PI; SC.cam.snapBehind(); step(20);
    const before = G.amb.intensity; G.lightning(); step(1); const during = G.amb.intensity; window.STEPW = step;
    return { before: +before.toFixed(2), during: +during.toFixed(2) };
  });
  console.log('LIGHTNING', JSON.stringify(rep)); await shot('w03-lightning');
  const after = await ev(() => { STEPW(30); return +SC.gfx.amb.intensity.toFixed(2); }); console.log('AFTER', after); await shot('w04-after');
};
