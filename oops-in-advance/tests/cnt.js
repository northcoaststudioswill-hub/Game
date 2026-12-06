const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  await pg.goto(GAME); await pg.waitForTimeout(400);
  console.log(await pg.evaluate(() => { startEpisode(4, 1, true); G.cardsDone && G.cardsDone(); startPlay(); G.p.inv = 1e5; for (let k = 0; k < 60; k++) step();
    let n = 0, area = 0, fl = 0; const o = runQuad; window.runQuad = function (a, b, c, d) { n++; if (!(a && b && c && d)) return o.apply(this, arguments); const A = Math.abs((a.x * b.y - b.x * a.y) + (b.x * c.y - c.x * b.y) + (c.x * d.y - d.x * c.y) + (d.x * a.y - a.x * d.y)) / 2; area += A; const k = typeof arguments[4] === "string" ? arguments[4] : "grad"; (window.__A = window.__A || {})[k] = (window.__A[k] || 0) + A; return o.apply(this, arguments); };
    const of = runFloor; let rows = 0; window.runFloor = function () { rows++; return of.apply(this, arguments); };
    const t = performance.now(); drawRun(); const ms = performance.now() - t; window.runQuad = o; window.runFloor = of;
    const top = Object.entries(window.__A).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + ":" + (v / 129600).toFixed(1)).join(" "); return top + ` quads ${n} rows ${rows} area ${(area / (480 * 270)).toFixed(1)} screens, mode ${G.run.mode} ${ms.toFixed(1)}ms`; }));
  await b.close();
})();
