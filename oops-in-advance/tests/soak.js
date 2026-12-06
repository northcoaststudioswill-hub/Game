const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(GAME); await pg.waitForFunction(() => FONTS_OK);
  const r = await pg.evaluate(async () => {
    const sizes = () => { const o = {}; for (const k of Object.keys(window)) { try { const v = window[k]; if (Array.isArray(v)) o[k] = v.length; else if (v instanceof Set || v instanceof Map) o[k] = v.size; } catch (_) {} }
      for (const k in G) { const v = G[k]; if (Array.isArray(v)) o['G.' + k] = v.length; } return o; };
    const snaps = []; const mem = () => performance.memory ? (performance.memory.usedJSHeapSize / 1e6) | 0 : -1;
    for (let lap = 0; lap < 3; lap++) {
      for (let e = 0; e < 7; e++) for (let a = 0; a < EPISODES[e].acts.length; a += 2) {
        startEpisode(e, a, true); G.cardsDone && G.cardsDone(); startPlay(); G.cap = [];
        for (let f = 0; f < 900; f++) { G.p.inv = 99; if (G.run) { press(f % 90 < 3 ? 'jump' : 'none'); } else { press('right'); if (f % 50 === 0) press('jump'); if (f % 50 === 10) release('jump'); if (f % 120 === 30) press('throw'); if (f % 120 === 32) release('throw'); }
          step(); if (f % 4 === 0) draw(); if (G.st === 'dead' || G.st === 'cards' || G.st === 'couch' || G.st === 'wheel' || G.st === 'bonus') { press('jump'); step(); release('jump'); } }
        release('right'); }
      snaps.push({ lap, mem: mem(), s: sizes() });
    }
    return snaps; });
  const [a, , c] = r; const grew = Object.keys(c.s).filter(k => c.s[k] > (a.s[k] || 0) + 20).map(k => `${k}: ${a.s[k]} -> ${c.s[k]}`);
  console.log('heap MB per lap', r.map(x => x.mem).join(' '), '\ngrew:', grew.join(' | ') || 'nothing', '\nbig:', Object.entries(c.s).filter(([, v]) => v > 200).map(([k, v]) => k + '=' + v).join(' '), '\nerrs', errs.slice(0, 5));
  await b.close();
})();
