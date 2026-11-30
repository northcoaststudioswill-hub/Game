// Checks the board landmarks: the three shortcuts and the three hazards.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&speed=12&toys'); await pg.waitForTimeout(1500);
  const res = await pg.evaluate(async () => {
    const out = {};
    SEATS = ['remote', 'seed', 'clip', 'coin'].map(c => ({ dev: null, cpu: true, char: c, look: randomLook() })); newGame(10);
    const p = G.players[0]; window.cpuTakesShortcut = () => true;
    out.spaces = LOOP.length;
    p.pos = 4; p.coins = 10; await moveSteps(p, 2); out.zipline = p.pos === 14 && p.coins === 8;
    await landOn(p); out.pageSlide = p.pos === BOOK_FOOT && p.coins === 6;
    p.pos = 17; p.coins = 10; await moveSteps(p, 1); out.canTunnel = p.pos === 25 && p.coins === 10;   // -3 for the tunnel, +3 Gate payday
    p.pos = 32; p.coins = 10; await moveSteps(p, 1); out.ashHop = p.pos === 45 && p.coins === 8;
    p.pos = 20; p.coins = 10; await landOn(p); out.canRoll = p.coins === 7 && LOOP[22].pile === 3;
    p.pos = 39; p.coins = 10; p.fans = 2; await landOn(p); out.ashPit = p.coins === 6 && p.fans === 2;
    p.coins = 1; await landOn(p); out.ashPitFan = p.fans === 1;
    return out;
  });
  console.log(JSON.stringify(res), errs.length ? errs : 'no errors');
  await b.close();
})();
