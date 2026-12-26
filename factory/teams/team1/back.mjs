// Back to a door, camera on it: the prompt must be there, and with the camera away it must not. Owner: marchetti.
export default async ({ page, sleep }) => {
  await page.setViewportSize({ width: 720, height: 405 }); await sleep(1800);
  await page.evaluate(() => { window.__step = .2; window.__hour = .3; __off.start(); }); await sleep(600);
  for (const [n, body, cam] of [['back turned, camera on the door', 0, Math.PI], ['both facing it', Math.PI, Math.PI], ['both facing away', 0, 0]]) {
    await page.evaluate(([body, cam]) => { const p = __off.G.player, d = Object.values(__off.W.pieces).find(q => q.k === 'door' && q.plot === 7), a = d.r * Math.PI / 2; __off.tp(d.x + Math.sin(a) * 1.9, d.z + Math.cos(a) * 1.9); p.target = null; p.hp = 100; p.yaw = a + body; __off.mods.camera.cam.yaw = a + cam; }, [body, cam]); await sleep(900);
    console.log(n, '->', await page.evaluate(() => { const e = document.querySelector('#prompt'); return e.hidden ? '(none)' : e.textContent; }));
  }
  console.log(await page.evaluate(() => JSON.stringify([...__off.broken])));
};
