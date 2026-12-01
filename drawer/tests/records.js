// Records check: plays a short CPU board game where every seat has an account (?recall), then prints what was recorded.
//   node tests/records.js [turns]
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 480, height: 270 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&recall&speed=6&turns=' + (process.argv[2] || 3));
  const t0 = Date.now(); while (Date.now() - t0 < 900000 && !(await pg.evaluate(() => !!window.__done))) await pg.waitForTimeout(3000);
  const r = await pg.evaluate(() => PROFILES ? PROFILES.map(q => ({ games: q.games, wins: q.wins, places: q.places, bank: q.bank, fame: q.fame, level: profLevel(q), minis: Object.keys(q.minis).length, fight: q.fight, board: q.board, last: q.history[0] })) : null);
  console.log(JSON.stringify(r, null, 1), '\nfinished:', await pg.evaluate(() => JSON.stringify(window.__done || null)), 'errors:', errs.slice(0, 3));
  await b.close(); })();
