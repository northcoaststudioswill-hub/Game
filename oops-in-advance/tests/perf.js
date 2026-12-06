const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(GAME); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => { const res = [];
    const time = (lab, n = 90) => { const t = performance.now(); for (let i = 0; i < n; i++) { T++; draw(); } res.push([lab, (performance.now() - t) / n]); };
    G.st = 'title'; time('title');
    toMenu && toMenu(); time('menu');
    for (let e = 0; e < 7; e++) for (let a = 0; a < EPISODES[e].acts.length; a++) { try { startEpisode(e, a, true); G.cardsDone && G.cardsDone(); startPlay(); for (let k = 0; k < 30; k++) step(); time(`play ${e}.${a}${G.L.run ? ' run' : ''}`, 40); } catch (er) { res.push([`play ${e}.${a} ERR ${er.message}`, 0]); } }
    startEpisode(0, 0); time('cards');
    return res; });
  r.sort((a, b) => b[1] - a[1]); r.slice(0, 14).forEach(([l, t]) => console.log(t.toFixed(2).padStart(6), 'ms', l));
  console.log('median', r[r.length >> 1][1].toFixed(2), 'errs', errs.slice(0, 5));
  await b.close();
})();
