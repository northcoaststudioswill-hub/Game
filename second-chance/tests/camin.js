// The camera indoors: Dez stood at a grid of places in the courthouse and the house on the Rise, the camera swung all the
// way round at each; counts the frames where the lens is inside a wall, or closer to Dez than 1.1 m.   node tests/camin.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const runs = [[14, 'court', [[-8, 6], [0, 6], [8, 6], [-8, -4], [0, -4], [9.4, -6, 2.1], [-8, -12], [-4, -16], [2, 4.2 - 4.2 - 13, 4.2], [7.8, -16, 4.2], [0.8, -22, 4.2]]], [12, 'house', [[0, 6], [-6, 0], [6, 0], [0, -6, 1.8], [0, -14, 3.6], [-6, -18, 3.6], [6, -12, 3.6]]]];
  let total = 0, inWall = 0, close = 0; const worst = [];
  for (const [n, area, pts] of runs) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(800);
    await p.evaluate(n => { SC.settings.recaps = false; SC.ui.closeMenu(); SC.startChapter(SC.CHAPTERS.find(c => c.n === n), 'ember'); }, n);
    for (let k = 0; k < 60 && !(await p.evaluate(() => SC.chapterReady)); k++) await p.waitForTimeout(250);
    const r = await p.evaluate(([area, pts]) => new Promise(res => { SC.manual = true; const ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); };
      for (let i = 0; i < 300 && (SC.ui.blocking() || SC.cine.active()); i++) { if (SC.cine.active()) SC.cine.skip(); else if (SC.ui.menuOpen) SC.ui.closeMenu(); else SC.ui.tap(); ST(0.2); }
      const go = () => { const out = { total: 0, wall: 0, close: 0, bad: [] }, pl = SC.player, cam = SC.cam, c = SC.gfx.camera, W = SC.world;
        if (W.areaId !== area) return res({ err: 'area ' + W.areaId });
        if (W.chambersDoor) { W.chambersDoor.open = true; W.chambersDoor.sol.on = false; }
        pts.forEach(q => { const y = q[2] || 0; pl.pos.set(q[0], y, q[1]); pl.vel.set(0, 0, 0); pl.setState('idle'); cam.snapBehind(0); ST(0.5);
          for (let a = 0; a < 24; a++) { cam.yaw = a / 24 * Math.PI * 2; for (let pi = 0; pi < 2; pi++) { cam.pitch = pi ? 0.7 : 0.15; ST(0.25); out.total++;
            const w = W.inSolid(c.position.x, c.position.y, c.position.z, 0.02), d = c.position.distanceTo(new THREE.Vector3(pl.pos.x, pl.pos.y + 1.5, pl.pos.z));
            if (w) out.wall++; if (d < 1.1) out.close++; if ((w || d < 1.1) && out.bad.length < 6) out.bad.push(area + ' at ' + q.join(',') + ' yaw ' + (a * 15) + (pi ? ' high' : ' low') + (w ? ' IN WALL' : '') + ' d=' + d.toFixed(2)); } } });
        res(out); };
      if (SC.world.areaId === area) go(); else { SC.story.go(area, Object.keys(SC.world.AREAS[area].spawns)[0]); let k = 0; const w = () => { ST(0.3); if (SC.world.areaId === area || k++ > 40) { ST(1); go(); } else setTimeout(w, 5); }; w(); } }), [area, pts]);
    if (r.err) { console.log('FAIL ' + r.err); continue; }
    total += r.total; inWall += r.wall; close += r.close; worst.push(...r.bad); console.log(area + ': ' + r.total + ' frames, ' + r.wall + ' in a wall, ' + r.close + ' too close'); await p.close();
  }
  worst.forEach(w => console.log('  ' + w));
  const ok = inWall / total < 0.01; console.log((ok ? 'PASS' : 'FAIL') + ' (' + inWall + ' of ' + total + ' in a wall)'); await b.close(); process.exit(ok ? 0 : 1);
})();
