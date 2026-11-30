// Show check: a real practice round (Space = ready) with the round cut short; screenshots the drop-in intro and the photo finish.
//   node tests/show.js mug
const { chromium } = require('playwright'); const S = '/tmp/claude-0/-home-user/1870a152-f5a8-55ec-b7ee-554d50c5c408/scratchpad/';
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const id = process.argv[2];
const pg = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto('file:///home/user/Game/drawer/index.html?speed=1&mini=' + id); await pg.waitForTimeout(4000);
await pg.keyboard.press('Space'); let shots = { intro: 0, photo: 0, reel: 0 }; const t0 = Date.now();
while (Date.now() - t0 < 400000 && !(shots.photo)) { await pg.waitForTimeout(80);
  const st = await pg.evaluate(() => { const g = window.__g; if (!g) return {}; if (g.t > 0.5 && !g.cut) { g.cut = 1; g.limit = g.t + 1.5; } return { intro: g.introT > 0.9 && g.introT < 2.2, photo: !!(g.photo && g.photo.t > 0.4), reel: !!(g.reel && g.reel.on), hl: (g.highlights || []).length, done: g.done }; });
  if (st.intro && !shots.intro) { shots.intro = 1; await pg.screenshot({ path: S + 'show-intro.png' }); }
  if (st.photo && !shots.photo) { shots.photo = 1; await pg.screenshot({ path: S + 'show-photo.png' }); }
  if (st.reel && !shots.reel) { shots.reel = 1; await pg.screenshot({ path: S + 'show-reel.png' }); }
  if (st.done && Date.now() % 7 === 0) console.log('hl', st.hl);
}
console.log(shots, errs.slice(0, 3), await pg.evaluate(() => window.__err || '')); await b.close(); })();
