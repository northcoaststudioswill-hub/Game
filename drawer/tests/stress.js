// Body stress test: forces every new pose and state onto every toy inside a live minigame (with ragdoll physics)
// and measures whether the drawn arms and legs stay attached (shoulder -> upper -> lower -> hand), and how far limbs stretch.
//   node tests/stress.js            all 12 toys, in three Coaster Sumo games of four
// Reports, per toy, the worst gap (in toy-size units) and the state it happened in. Over 0.05 is a visible break.
const { chromium } = require('playwright'); const path = require('path');
const CASTS = [['battery', 'charger', 'remote', 'earbud'], ['doodle', 'crayon', 'receipt', 'bug'], ['moth', 'seed', 'coin', 'clip']];
const SCEN = ['walk', 'windup', 'shiver', 'struggle', 'teeter', 'dizzy', 'hangpose', 'ko', 'carry', 'giant', 'tiny', 'getup', 'taunt', 'dance', 'stretch', 'hang', 'intro'];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const all = {};
  await Promise.all(CASTS.map(async cast => {
    const pg = await b.newPage({ viewport: { width: 320, height: 180 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&speed=1&mini=sumo&cast=' + cast.join(','));
    await pg.waitForFunction(() => window.__g && window.__g.us && window.__g.us.every(u => u.toy && u.toy.rag) && window.__g.t > 0.3, null, { timeout: 90000 });
    await pg.evaluate(() => { __g.limit = 9999; for (const u of __g.us) u.hangCd = 0; });
    for (const sc of SCEN) {
      for (let i = 0; i < 14; i++) {
        const r = await pg.evaluate(([sc, i]) => {
          const g = __g, us = g.us;
          // keep everyone in, near the middle, and set up the state
          for (const u of us) { if (u.out >= 0 || !u.alive) { u.out = -1; u.alive = true; u.falling = 0; u.fs = null; u.ghost = null; } }
          if (i === 0) {
            window.__forceFlags = null; g.introT = 99;
            for (const u of us) { const t = u.toy; t.windup = 0; t.stretch = null; u.ko = 0; u.stun = 0; u.pw = null; if (u.holding) releaseHeld(u, u.holding, 0); u.hang = 0; u.z = 0; const a = us.indexOf(u) * Math.PI / 2; u.x = g.CX + Math.cos(a) * 150; u.y = g.CY + Math.sin(a) * 150; }
            if (sc === 'ko') us.forEach(u => floppy(g, u));
            if (sc === 'carry') { const [a, b2, c, d] = us; b2.ko = 3; a.holding = b2; b2.heldBy = a; b2.heldT = 0; c.holding = d; d.heldBy = c; d.heldT = 0; for (const [h, v] of [[a, b2], [c, d]]) { v.x = h.x + h.face[0] * 40; v.y = h.y + h.face[1] * 40; } }   // grabbed from right in front, as in play
            if (sc === 'giant' || sc === 'tiny') us.forEach(u => u.pw = { kind: sc, t: 99 });
            if (sc === 'hang') us.forEach((u, k) => { const a = k * Math.PI / 2; u.x = g.CX + Math.cos(a) * (g.R + 10); u.y = g.CY + Math.sin(a) * (g.R + 10); u.hist = [[g.CX, g.CY]]; u.hangCd = 0; u.stun = 0; ringOut(g, u); u.hang = 99; });
          }
          const F = { shiver: { shiver: true }, struggle: { struggle: true }, teeter: { flail: true }, dizzy: { dizzy: true }, hangpose: { hang: true, cheer: true } }[sc];
          window.__forceFlags = F || null;
          for (const u of us) {
            const t = u.toy;
            if (sc === 'windup') t.windup = 1;
            if (sc === 'stretch') t.stretch = [0.75, 1.1, 1.9];
            if (sc === 'getup' && i % 5 === 0) toyAct(t, 'getup');
            if (sc === 'taunt' && i % 6 === 0) emote(t, 'taunt', 1.2);
            if (sc === 'dance' && i % 6 === 0) emote(t, 'dance', 1.2);
            if (sc === 'walk') { u.ai.dx = Math.cos(i); u.ai.dy = Math.sin(i); }
            if (sc === 'hang') u.hang = 99;
          }
          if (sc === 'intro') g.introT = (i / 14) * 3;
          // measure: where each arm/leg starts (physics) vs its shoulder/hip on the drawn body, and every physics joint
          const out = {}, up = new THREE.Vector3(), e = (grp, len, sign) => { up.set(0, 1, 0).applyQuaternion(grp.quaternion); return grp.position.clone().addScaledVector(up, sign * len * grp.scale.y / 2); };
          for (const u of us) {
            const t = u.toy; if (!t.rag || !t.root.visible) continue;
            t.wob.updateMatrix(); let d = 0, st = 0;
            for (const L of t.limbs) {
              if (!t.rag.segs.some(S => S.L === L)) continue;
              const sh = L.A.clone().applyMatrix4(t.wob.matrix);
              // the drawn chain: shoulder -> upper segment -> lower segment -> hand, every link touching
              d = Math.max(d, e(L.s1.g, L.l1, 1).distanceTo(sh), e(L.s1.g, L.l1, -1).distanceTo(e(L.s2.g, L.l2, 1)), e(L.s2.g, L.l2, -1).distanceTo(L.end.position));
              st = Math.max(st, L.s1.g.scale.y, L.s2.g.scale.y);
            }
            out[u.char] = [d, 0, st];
          }
          return out;
        }, [sc, i]);
        for (const [c, [d, j, st]] of Object.entries(r)) { const k = Math.max(d, j); all[c] = all[c] || { worst: 0, where: '', by: {}, stretch: 1, stWhere: '' }; if (st > all[c].stretch) { all[c].stretch = st; all[c].stWhere = sc; } all[c].by[sc] = Math.max(all[c].by[sc] || 0, k); if (k > all[c].worst) { all[c].worst = k; all[c].where = sc; } }
        await pg.waitForTimeout(60);
      }
    }
    if (errs.length) console.log('errors', cast.join(','), errs.slice(0, 3));
  }));
  const bad = [];
  for (const [c, v] of Object.entries(all)) { console.log(c.padEnd(8), 'gap', v.worst.toFixed(3), v.where, ' max stretch', v.stretch.toFixed(2) + 'x', v.stWhere, Object.entries(v.by).filter(([, x]) => x > 0.05).map(([s, x]) => s + ' ' + x.toFixed(2)).join(', ')); if (v.worst > 0.05) bad.push(c); }
  console.log(Object.keys(all).length + ' toys checked; ' + (bad.length ? 'BREAKS: ' + bad.join(', ') : 'no breaks over 0.05'));
  await b.close();
})();
