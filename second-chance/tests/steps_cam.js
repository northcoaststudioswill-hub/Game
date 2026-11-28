// Camera stress test: stand Dez at hundreds of places he really goes, swing the camera all the way round at three
// heights, and count the frames where the lens is inside something solid or close enough for the near plane to cut it.
//   node tests/shot.js <dir> 1280 640 tests/steps_cam.js
module.exports = async (page, shot) => {
  const route = require('./route.json');
  const rep = await page.evaluate(route => {
    localStorage.setItem('second-chance-save-v1', JSON.stringify({ v: 1, cp: 'alley', flags: { intro: 1, path: 'ember', e_alley: 1, e_street: 1, e_yard: 1, e_wh: 1, e_roof: 1, e_pier: 1, key: 1, gate: 1, breaker: 1, hatch: 1, ledger: 1, co_fight: 1, co_done: 1, tip_power: 1 }, path: 'ember', rank: 1, echoes: 0, time: 0 }));
    SC.settings.tips = false; SC.ui.closeMenu(); SC.story.load(); SC.manual = true; SC.debug.flags(['gate', 'hatch', 'breaker']);
    const pl = SC.player, cam = SC.cam, W = SC.world, L = W.solids, k = SC.gfx.camera.position, DT = 1 / 30;
    const pts = route.filter((p, i) => i % (+(window.CAMSTEP || 3)) === 0);
    const out = { points: pts.length, frames: 0, inside: 0, near: 0, close: 0, minD: 99, worst: [], shots: [], closeAt: [] };
    const test = () => { let hit = 0;
      for (let i = 0; i < L.length; i++) { const q = L[i]; if (!q.on || !q.cam) continue; const top = q.ramp ? W.topAt(q, k.x, k.z) : q.y1;
        if (k.x > q.x0 - 0.28 && k.x < q.x1 + 0.28 && k.z > q.z0 - 0.28 && k.z < q.z1 + 0.28 && k.y > q.y0 - 0.28 && k.y < top + 0.28) { hit = Math.max(hit, (k.x > q.x0 && k.x < q.x1 && k.z > q.z0 && k.z < q.z1 && k.y > q.y0 && k.y < top) ? 2 : 1); if (hit === 2) break; } }
      return hit; };
    for (const p of pts) {
      pl.place(p[0], p[1], p[2], 0); cam.snapBehind(); for (let i = 0; i < 6; i++) SC.tick(DT);
      for (let pi = 0; pi < 3; pi++) for (let yi = 0; yi < 12; yi++) {
        cam.yaw = yi / 12 * Math.PI * 2; cam.pitch = [0.05, 0.3, 0.75][pi]; cam.sinceLook = 0;
        for (let i = 0; i < 9; i++) { SC.tick(DT); cam.sinceLook = 0;
          if (i < 2) continue; const h = test(); out.frames++;
          const d = Math.hypot(k.x - pl.pos.x, k.y - (pl.pos.y + 1), k.z - pl.pos.z); if (d < out.minD) out.minD = +d.toFixed(2); if (d < 1.2) { out.close++; if (i === 8 && out.closeAt.length < 16) out.closeAt.push('pl ' + p.join(',') + ' yaw ' + cam.yaw.toFixed(2) + ' pitch ' + cam.pitch + ' d ' + d.toFixed(2) + ' lift ' + cam.lift.toFixed(2) + ' swing ' + cam.swing); }
          if (h === 2) { out.inside++; if (i === 8 && out.worst.length < 10) out.worst.push('pl ' + p.join(',') + ' yaw ' + cam.yaw.toFixed(2) + ' pitch ' + cam.pitch + ' cam ' + k.x.toFixed(1) + ',' + k.y.toFixed(1) + ',' + k.z.toFixed(1)); if (i === 8 && out.shots.length < 4 && Math.random() < 0.15) out.shots.push([p, cam.yaw, cam.pitch]); }
          else if (h === 1) out.near++; }
      }
    }
    return out;
  }, route);
  const shots = rep.shots; delete rep.shots; console.log('CAM', JSON.stringify(rep, null, 1));
  for (let i = 0; i < shots.length; i++) {
    await page.evaluate(s => { const pl = SC.player, cam = SC.cam; pl.place(s[0][0], s[0][1], s[0][2], 0); cam.snapBehind(); cam.yaw = s[1]; cam.pitch = s[2]; for (let j = 0; j < 12; j++) { SC.tick(1 / 30); cam.sinceLook = 0; } SC.gfx.render(); }, shots[i]);
    await shot('cam-inside-' + i);
  }
};
