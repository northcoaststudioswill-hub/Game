const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const [e, a] = (process.argv[2] || '4.1').split('.').map(Number);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  await pg.goto(GAME); await pg.waitForTimeout(400);
  await pg.evaluate(([e, a]) => { startEpisode(e, a, true); G.cardsDone && G.cardsDone(); startPlay(); for (let k = 0; k < 30; k++) step(); for (let i = 0; i < 60; i++) { T++; draw(); } }, [e, a]);
  const s = await pg.context().newCDPSession(pg); await s.send('Profiler.enable'); await s.send('Profiler.setSamplingInterval', { interval: 100 }); await s.send('Profiler.start');
  const ms = await pg.evaluate(() => { const t = performance.now(); G.p.inv = 1e5; for (let i = 0; i < 200; i++) { T++; G.p.inv = 1e5; step(); draw(); } window.__st = G.st; return (performance.now() - t) / 200; });
  const { profile } = await s.send('Profiler.stop');
  const self = {}, byId = {}; profile.nodes.forEach(n => byId[n.id] = n);
  const cnt = {}; profile.samples.forEach(id => cnt[id] = (cnt[id] || 0) + 1);
  for (const n of profile.nodes) { const k = n.callFrame.functionName + ':' + n.callFrame.lineNumber; self[k] = (self[k] || 0) + (cnt[n.id] || 0); }
  // inclusive
  const incl = {}; const tot = n => { let c = cnt[n.id] || 0; for (const ch of n.children || []) c += tot(byId[ch]); const k = n.callFrame.functionName; incl[k] = (incl[k] || 0) + c; return c; }; tot(profile.nodes[0]);
  const all = profile.samples.length; console.log('ms/frame', ms.toFixed(2));
  console.log('SELF', Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k} ${(v / all * 100).toFixed(1)}%`).join('\n'));
  console.log('INCL', Object.entries(incl).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `${k} ${(v / all * 100).toFixed(1)}%`).join(' | '));
  await b.close();
})();
