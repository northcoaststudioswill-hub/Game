// Enemies getting round things: Dez on one side of a parked car (and of the crate stack by the Lethe's side door),
// a Hollow on the other. Each must find a clear line to him within four seconds, not wait out the fight behind it.
//   node tests/pathing.js
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const page = await b.newPage();
  await page.goto('file://' + (process.argv[2] || path.resolve(__dirname, '../index.html'))); await page.waitForTimeout(1500);
  const txt = await page.evaluate(() => { SC.manual = true; const pl = SC.player; SC.ui.closeMenu(); SC.state = 'play'; pl.setPath('ember'); pl.control = true; const out = [];
    for (const [kind, ex, ez, px, pz] of [['bruiser', -30.5, 12.8, -30.5, 15.8], ['hollow', -31, 12.6, -31, 16.0], ['hollow', -2.5, 23.2, -2.5, 25.6]]) {
      SC.clearEnemies(); pl.place(px, 0, pz, Math.PI); pl.setState('idle'); const e = SC.spawnEnemy(kind, ex, 0, ez, null); e.state = 'chase'; e.model.group.scale.set(1, 1, 1); e.cool = 99;
      let t = 0; for (; t < 8; t += 1 / 30) { SC.tick(1 / 30); const dd = e.pos.distanceTo(pl.pos); if (dd < 4.2 && SC.world.ray(e.pos.x, 0.6, e.pos.z, (pl.pos.x - e.pos.x) / dd, 0, (pl.pos.z - e.pos.z) / dd, dd, true) >= dd - 0.7) break; pl.hp = pl.maxHp(); }
      out.push(kind + ' from ' + ex + ',' + ez + ': ' + (t < 8 ? 'clear line to Dez in ' + t.toFixed(1) + ' s' : 'STUCK at ' + e.pos.x.toFixed(1) + ',' + e.pos.z.toFixed(1))); }
    return out.join('\n'); });
  console.log(txt); const pass = !/STUCK/.test(txt) && txt.split('\n').every(l => !/in ([4-9]|\d\d)\./.test(l)); console.log(pass ? 'PASS' : 'FAIL'); await b.close(); process.exit(pass ? 0 : 1); })();
