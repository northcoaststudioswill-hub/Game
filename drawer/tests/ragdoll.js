// Plays minigames headless and measures how far any ragdoll joint ever separates (in world units; toys are ~2 tall).
const { chromium } = require('playwright'); const path = require('path');
(async () => { const ids = (process.argv[2] || 'brawl,stapler,fidget').split(','), secs = +(process.argv[3] || 40);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all(ids.map(async id => {
    const pg = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&speed=3&mini=' + id);
    let worst = 0, worstDraw = 0, limpSeen = 0, samples = 0; const t0 = Date.now();
    while (Date.now() - t0 < secs * 1000) {
      const r = await pg.evaluate(() => {
        if (typeof WORLD === 'undefined' || !WORLD || !WORLD.physToys) return null;
        let mx = 0, limp = 0, draw = 0;
        for (const rag of WORLD.physToys) {
          if (rag.limp) limp++;
          // what you SEE: where each arm/leg starts vs where its shoulder/hip is on the drawn body (in toy-size units)
          const t = rag.t; if (!t.root.visible) continue; t.root.updateMatrixWorld(true);
          for (const S of rag.segs) { const st = S.b1.pointToWorldFrame(S.c1.pivotB), sh = t.wob.localToWorld(S.L.A.clone()); draw = Math.max(draw, Math.hypot(st.x - sh.x, st.y - sh.y, st.z - sh.z) / rag.sc); }
          for (const c of WORLD.phys.constraints) {
            const a = c.bodyA.pointToWorldFrame(c.pivotA), bb = c.bodyB.pointToWorldFrame(c.pivotB);
            mx = Math.max(mx, a.distanceTo(bb));
          }
        }
        return { mx, limp, draw, n: WORLD.physToys.length };
      });
      if (r) { worst = Math.max(worst, r.mx); worstDraw = Math.max(worstDraw, r.draw); limpSeen += r.limp; samples++; }
      await pg.waitForTimeout(150);
    }
    console.log(id, JSON.stringify({ worstJointGap: +worst.toFixed(3), worstDrawnGap: +worstDraw.toFixed(3), limpSamples: limpSeen, samples, errs: errs.slice(0, 3), err: await pg.evaluate(() => window.__err || 'none') }));
  }));
  await b.close(); })();
