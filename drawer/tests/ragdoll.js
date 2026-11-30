// Plays minigames headless and measures how far any ragdoll joint ever separates (in world units; toys are ~2 tall),
// and the worst gap in the DRAWN arms and legs (shoulder -> upper -> lower -> hand), which is what players see.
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
          // limbs are drawn rubbery (each segment stretches between shoulder, elbow and hand), so check the drawn chain itself
          t.wob.updateMatrix(); const up = new THREE.Vector3(), e = (grp, len, sg) => { up.set(0, 1, 0).applyQuaternion(grp.quaternion); return grp.position.clone().addScaledVector(up, sg * len * grp.scale.y / 2); };
          for (const S of rag.segs) { const L = S.L, sh = L.A.clone().applyMatrix4(t.wob.matrix); draw = Math.max(draw, e(L.s1.g, L.l1, 1).distanceTo(sh), e(L.s1.g, L.l1, -1).distanceTo(e(L.s2.g, L.l2, 1)), e(L.s2.g, L.l2, -1).distanceTo(L.end.position)); }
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
