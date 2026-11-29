// walking the market: letting go eases to a stop instead of halting dead; a sharp turn is made mostly on the spot; arriving at a stall
// stops on it without sliding past; feet keep pace with the ground; and a passer-by steps round you instead of stopping in your face
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1000, height: 650 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  R.r = await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); G.state.toured = 1; const W = G.world, w = W.walker, k = G.input.keys, hub = W.get('hub'); let t = 50; const step = n => { for (let i = 0; i < n; i++) { t += 1 / 60; W.updateWalk(1 / 60, t, false); hub.update(t, 1 / 60); } };
    const out = {}; w.x = 10; w.z = 6; w.target = null;
    k.KeyD = true; step(60); const fullStep = (() => { const x0 = w.x, z0 = w.z; step(1); return Math.hypot(w.x - x0, w.z - z0); })(); out.stride = +(w.stride || 0).toFixed(2); out.rate = +(w.wrate || 0).toFixed(1);
    k.KeyD = false; const x1 = w.x, z1 = w.z; step(2); out.stillMoving = w.moving; step(40); out.coast = +Math.hypot(w.x - x1, w.z - z1).toFixed(2); out.stopped = !w.moving;
    k.KeyD = true; step(60); k.KeyD = false; k.KeyA = true; { const x0 = w.x, z0 = w.z; step(1); out.turnStep = +(Math.hypot(w.x - x0, w.z - z0) / fullStep).toFixed(2); } step(40); k.KeyA = false; step(40);
    const sp = hub.spots.find(s => s.act && s.x > -50 && Math.hypot(s.x - w.x, s.z - w.z) > 3); let went = 0; const go0 = sp.go; sp.go = () => { went = 1; }; W.walkTo(sp); for (let i = 0; i < 900 && !went; i++) step(1); const at = [w.x, w.z]; step(40); sp.go = go0;
    out.arrived = went; out.slid = +Math.hypot(w.x - at[0], w.z - at[1]).toFixed(2);
    // a passer-by: stand in the middle of a walker's line (the one along the bottom of the market)
    const lines = [[[1.5, 5.4], [21.4, 5.2]]]; w.x = 8; w.z = 20.35; w.target = null; let minD = 9, moved = 0, last = null; const vis = []; hub.scene.traverse(o => { if (o.userData.isChar && o !== w.char.root) vis.push(o); });
    const p0 = vis.map(o => [o.position.x, o.position.z]); for (let i = 0; i < 480; i++) { if (G.talk) G.talkApi.skip(); w.x = 8; w.z = 20.35; t += 1 / 60; hub.update(t, 1 / 60); } out.movers = vis.filter((o, i) => Math.hypot(o.position.x - p0[i][0], o.position.z - p0[i][1]) > 0.05).map(o => o.position.x.toFixed(1) + ',' + o.position.z.toFixed(1)).join(' ');
    const walker0 = vis.filter((o, i) => Math.hypot(o.position.x - p0[i][0], o.position.z - p0[i][1]) > 0.05 && Math.abs(o.position.z - 20.35) < 1.3).slice(0, 1); for (let i = 0; i < 1800; i++) { if (G.talk) G.talkApi.skip(); w.x = 8; w.z = 20.35; t += 1 / 60; hub.update(t, 1 / 60); walker0.forEach(o => { const d = Math.hypot(o.position.x - w.x, o.position.z - w.z); if (d < minD) minD = d; }); if (walker0[0]) { const px = walker0[0].position.x; if (last != null && Math.abs(px - last) > 0.001) moved++; last = px; } }
    out.passerMin = +minD.toFixed(2); out.passerMoving = moved; out.passers = walker0.length; return out; });
  console.log(JSON.stringify(R));
  const r = R.r, ok = r.stillMoving && r.stopped && r.coast > 0.05 && r.coast < 0.9 && r.turnStep < 0.6 && r.arrived && r.slid < 0.1 && r.stride >= 0.7 && r.rate > 4 && (!r.passers || (r.passerMin > 0.7 && r.passerMoving > 300));
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
