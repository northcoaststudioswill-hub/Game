// CPU profile of the staged crowd (see tests/chars.js): node tests/chars-prof.js [tier] [deck]  -> JS self time per frame by function
const path = require('path'); const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), THREE_JS = path.join(__dirname, 'vendor', 'three.min.js');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await b.newPage({ viewport: { width: 480, height: 270 } });
  await p.route('**/three@0.149.0/build/three.min.js', (r) => r.fulfill({ path: THREE_JS, contentType: 'application/javascript' }));
  p.on('pageerror', (e) => console.log('ERR', e.message));
  const tier = process.argv[2] || '2';
  await p.addInitScript((tier) => { localStorage.setItem('nh.testSink', 'bow'); localStorage.setItem('nh.testBombs', '0'); localStorage.setItem('nh.testCrowd', '1'); localStorage.setItem('nh.gfx', tier); localStorage.setItem('nh.testFam', 'together');
    let s = 12345; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, tier);
  await p.goto('file://' + path.join(ROOT, 'flood-test.html')); await p.waitForTimeout(1800); p.setDefaultTimeout(180000); await p.click('#startBtn'); await p.waitForTimeout(5000);
    const line = (dk) => p.evaluate((dk) => {
    const G = window.__G(), D = window.__DECKS[dk], E = G.ezra; let best = null; const co = (D.cors || []).filter((c) => c[2] >= 14 && c[3] >= 1.5).sort((a, b) => b[2] - a[2])[0]; if (co) best = [co[0] + 7, co[1] + co[3] / 2, Math.min(30, co[2] - 9)];
    for (let len = 36; len >= 12 && !best; len -= 4) for (let z = 4; z <= 16 && !best; z += 0.5) for (let x = 6; x + len < 88 && !best; x += 1) { if (!D.coll.some((c) => c.x0 < x + len && c.x1 > x - 1.5 && c.z0 < z + 1.3 && c.z1 > z - 1.3)) best = [x, z, len]; }
    if (!best) best = [20, 10, 30];
    if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D.group.add(E.m.root); window.__api.showDeck(dk); } E.x = best[0]; E.z = best[1]; E.vx = E.vz = 0; G.trail.length = 0; G.pleaT = 999; window.__api.CAM.yaw = Math.PI / 2; window.__api.CAM.pitch = 0.12;
    const es = G.ents.filter((e) => !e.family && e.state !== 'escaped' && e.state !== 'lost' && e.state !== 'trapped' && e.state !== 'pinned').sort((a, b) => (a.id < b.id ? -1 : 1)).slice(0, 14);
    es.forEach((e, i) => { if (e.m.root.parent) e.m.root.parent.remove(e.m.root); e.deck = dk; D.group.add(e.m.root); e.x = best[0] + 2.5 + i * (best[2] - 3) / 13; e.z = best[1] + (i % 2 ? 0.5 : -0.5); e.vx = e.vz = 0; e.state = 'idle'; if (e.trail) e.trail.length = 0; });
    return best; }, dk);
  const dk = process.argv[3] || 'C'; p.setDefaultTimeout(180000); await line(dk); await p.waitForTimeout(4000); await line(dk); const iv = setInterval(() => line(dk).catch(() => {}), 1500);
  const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 500 }); await c.send('Profiler.start');
  const f0 = await p.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const st = () => { n++; if (performance.now() - t0 > 6000) res(n); else requestAnimationFrame(st); }; requestAnimationFrame(st); }));
  const { profile } = await c.send('Profiler.stop'); clearInterval(iv);
  const self = {}, total = profile.endTime - profile.startTime; const byId = {}; profile.nodes.forEach((n) => { byId[n.id] = n; });
  const dts = profile.timeDeltas; profile.samples.forEach((id, i) => { const n = byId[id], k = (n.callFrame.functionName || '(anon)') + ':' + n.callFrame.lineNumber; self[k] = (self[k] || 0) + dts[i]; });
  console.log('frames', f0, 'ms/frame', (6000 / f0).toFixed(1), 'stats', JSON.stringify(await p.evaluate(() => window.__chars && window.__chars.stats())));
  const tot = Object.entries(self).filter(([k]) => !/:-1$/.test(k)).reduce((a, [, v]) => a + v, 0); console.log('JS total', (tot / 1000 / f0).toFixed(2), 'ms/frame (page script only: no GL driver time, no idle)');
  Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, +(process.env.TOP || 28)).forEach(([k, v]) => console.log((v / 1000 / f0).toFixed(2).padStart(7), 'ms/frame ', k));
  await b.close();
})();
