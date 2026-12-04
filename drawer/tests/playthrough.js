// End-to-end: two humans (keyboard P1 + a fake Xbox pad P2) go title -> join -> a 10-turn game -> winner -> title.
// Both just keep pressing A, which must always move the game forward (no dead ends). Usage: node tests/playthrough.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.addInitScript(() => { const btn = () => ({ pressed: false, value: 0 }); window.__pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, btn) }; window.__pads = [window.__pad, null, null, null]; });
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?speed=8');
  const screen = () => pg.evaluate(() => { const sc = DRAWER.scene; if (!sc) return 'none'; const d = String(sc.draw); return d.includes('party board game') ? 'title' : d.includes('Who is playing') ? 'join' : d.includes('escaped the drawer') ? 'winner' : d.includes('results') ? 'results' : sc === BOARD ? 'board' : d.includes('READY') ? 'intro' : 'minigame'; });
  const key = async (k, ms = 700) => { await pg.keyboard.down(k); await pg.waitForTimeout(ms); await pg.keyboard.up(k); await pg.waitForTimeout(ms); };
  const pad = async (i, ms = 700) => { await pg.evaluate(i => __pad.buttons[i].pressed = true, i); await pg.waitForTimeout(ms); await pg.evaluate(i => __pad.buttons[i].pressed = false, i); await pg.waitForTimeout(ms); };
  await pg.waitForFunction(() => window.DRAWER && DRAWER.scene && String(DRAWER.scene.draw).includes('Click anywhere'), null, { timeout: 180000 });
  await key('Space');
  await pg.waitForFunction(() => String(DRAWER.scene.draw).includes('party board game'), null, { timeout: 60000 });
  await pg.waitForTimeout(1500);
  await key('Space');                                   // title
  await key('Space'); await key('Space'); await key('KeyS'); await key('KeyF'); await key('Space');   // P1 joins, confirms the account, hat, colour, ready
  await pad(0); await pad(0); await pad(15); await pad(13); await pad(3); await pad(0);         // P2 joins, confirms the account, next toy, hat, colour, ready
  await key('KeyS');                                    // 10 turns
  await key('Enter');
  const seen = {}, t0 = Date.now(); let phase = 'start', lastLog = 0, sawWinner = false, backToTitle = false, minis = new Set();
  while (Date.now() - t0 < 50 * 60000) {
    const s = await screen(); seen[s] = (seen[s] || 0) + 1;
    if (s === 'minigame') { const id = await pg.evaluate(() => window.__g && Object.keys(MINIS).find(k => MINIS[k].name && window.__g && true) ); }
    const mini = await pg.evaluate(() => (window.__minilog || []).map(x => x[0]).join(','));
    if (Date.now() - lastLog > 60000) { lastLog = Date.now(); const st = await pg.evaluate(() => DRAWER.G ? `round ${DRAWER.G.round} fans ${DRAWER.G.players.map(p => p.fans)}` : ''); console.log(`${((Date.now() - t0) / 60000).toFixed(1)}m ${s} ${st} minis:[${mini}] err:${errs.length}`); }
    if (s === 'winner') sawWinner = true;
    if (sawWinner && s === 'title') { backToTitle = true; break; }
    await Promise.all([key('Space', 500), pad(0, 500)]);
  }
  const mini = await pg.evaluate(() => (window.__minilog || []).map(x => x[0]));
  console.log(JSON.stringify({ sawWinner, backToTitle, screens: seen, minigamesPlayed: mini, errors: errs.slice(0, 5), err: await pg.evaluate(() => window.__err || 'none') }));
  await b.close(); process.exit(sawWinner && backToTitle && !errs.length ? 0 : 1);
})();
