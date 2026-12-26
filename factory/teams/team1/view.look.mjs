export default async ({ page, shot, sleep }) => {
  const ev = (f, a) => page.evaluate(f, a), until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms && !(await ev(f))) await sleep(200); };
  await ev(() => { window.__hour = .35; document.getElementById('start').click(); const G = __game.G; G.flags.step = 3; G.flags.sawMast = 1; G.flags.site = 0; __game.mods.build.setHearth(8, 132); __game.teleport(56, 92); });
  await until(() => __game.G.player.dead, 12000); await shot('v1-hook');
  await until(() => __game.G.walkers.some(w => w.pose === 'rise' && w.p > .5), 9000); await shot('v2-rise'); await until(() => __game.G.walkers.some(w => w.kind === 'husk' && w.pose === 'walk'), 8000); await sleep(1800); await shot('v3-walk');
  await until(() => __game.G.mode === 'play', 12000); await sleep(1500); await shot('v4-awake');
  await ev(() => { const h = __game.G.walkers.find(w => w.kind === 'husk'); __game.teleport(h.x + Math.sin(h.yaw) * 6, h.z + Math.cos(h.yaw) * 6); }); await sleep(3500); await shot('v5-duel');
};
