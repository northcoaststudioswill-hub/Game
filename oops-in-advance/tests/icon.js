const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto(GAME); await pg.waitForTimeout(1200);
  const urls = await pg.evaluate(() => [180, 64].map(N => {
    G.st = 'none'; const c = document.createElement('canvas'); c.width = c.height = N; cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, N, N);
    try { const k = N / 64; cx.scale(k, k);
      cx.fillStyle = '#2a1d28'; cx.beginPath(); cx.roundRect ? cx.roundRect(0, 0, 64, 64, 14) : cx.rect(0, 0, 64, 64); cx.fill();
      cx.fillStyle = '#ffd23a'; cx.beginPath(); cx.arc(32, 32, 27, 0, 7); cx.fill(); cx.save(); cx.beginPath(); cx.arc(32, 32, 27, 0, 7); cx.clip();
      bust('zeke', 32, 58, 1.55); cx.restore(); cx.strokeStyle = '#2a1d28'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(32, 32, 27, 0, 7); cx.stroke();
    } finally { cx.restore(); }
    c.getContext('2d').drawImage(cx.canvas, 0, 0, N, N, 0, 0, N, N);
    return c.toDataURL('image/png'); }));
  require('fs').writeFileSync('icons.json', JSON.stringify(urls)); urls.forEach((u, i) => require('fs').writeFileSync(`icon${i}.png`, Buffer.from(u.split(',')[1], 'base64')));
  console.log(urls.map(u => u.length)); await b.close();
})();
