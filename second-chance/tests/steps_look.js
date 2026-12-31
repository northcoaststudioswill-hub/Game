// The look, place by place: one frame from each part of the map, for judging light, palette and the far background.
//   node tests/shot.js <dir> 1280 640 tests/steps_look.js        (ONLY=street,roof to take some of them)
const VIEWS = [
  ['alley', 0.4, 0, 40, Math.PI, 0.12],          // down Halloran Alley to the street
  ['street-e', -22, 0, 12, -Math.PI / 2, 0.1],   // Ferry Street, looking east to the river
  ['street-w', 30, 0, 12, Math.PI / 2, 0.1],     // and west
  ['landing', 49, 0, 12, -Math.PI / 2, 0.06],    // the landing and the water
  ['quay', 47.6, 0, 2.5, Math.PI, 0.08],         // the quay, looking north to Salt Lane
  ['lane', 45, 0, -8.5, -Math.PI / 2, 0.1],      // Salt Lane
  ['yard', 30, 0, -8.5, -Math.PI / 2, 0.12],     // the wharf yard, from the river side
  ['hall', 2, 0, -6.5, Math.PI / 2, 0.16],       // inside the shed
  ['roof', -14, 9, -26, -Math.PI / 2, 0.02],     // the roofs, looking at the hotel
  ['top', 4, 11, -34, -Math.PI / 2, 0.05],       // the hotel roof
  ['top-s', 15, 11, -42, 0, 0.02],               // from the hotel roof back over the city
  ['river', 63, 0, 12, Math.PI / 2, 0.04],       // the end of the pier, the bridge and the far shore
  ['north', 10, 11, -30, Math.PI * 1.25, 0.0],   // from the hotel roof toward the elevated line
  ['bar', -6, 0, 23, Math.PI * 0.72, 0.1]        // the Lethe
];
module.exports = async (page, shot) => {
  const only = (process.env.ONLY || '').split(',').filter(Boolean);
  await page.evaluate(() => { localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'alley', flags: { intro: 1, path: 'ember', e_alley: 1, clue_otis: 1, e_street: 1, clue_bike: 1, e_pier: 1, clue_manifest: 1, gate: 1, e_yard: 1, seen_red: 1, v_hideout: 1, e_top: 1, e_roof: 1, sky_seen: 1 }, path: 'ember', rank: 1, echoes: 0, time: 0 })); SC.settings.tips = false; SC.ui.closeMenu(); SC.story.load(); });
  await page.waitForTimeout(1200);
  for (const v of VIEWS) {
    if (only.length && !only.includes(v[0])) continue;
    await page.evaluate(v => { SC.manual = true; SC.enemies.slice().forEach(e => SC.removeEnemy && SC.removeEnemy(e)); SC.debug.warp(v[1], v[2], v[3]); SC.player.yaw = v[4]; SC.cam.snapBehind(); if (SC.cam.pitch !== undefined) SC.cam.pitch = v[5]; for (let i = 0; i < 40; i++) SC.tick(1 / 30); SC.gfx.render(); }, v);
    await shot('look-' + v[0]);
  }
};
