// The camera and clipping sweep: walks every place Dez can stand in every area of both parts and, at each one and
// from four directions, lets the follow camera settle and checks what a player would see:
//   lens   - the camera inside something solid, or close enough for the near plane to cut it
//   close  - the camera nearer than arm's length to Dez (the game's own rule is 1.3 m at the very least)
//   hidden - something solid between the camera and Dez
//   props  - something drawn but not solid (a beam, a sign, an awning) between the camera and Dez's head and chest
//   people - anyone standing inside a wall, a counter or each other
//   node tests/sweep.js [out.json]      (SWEEP=part1 or SWEEP=canal,diner to do only some)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const out = process.argv[2] || null, only = (process.env.SWEEP || '').split(',').filter(Boolean);
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const report = {};
  const jobs = [['part1', '', null], ['canal', '#part2', 'canal'], ['market', '#part2', 'market'], ['chapel', '#part2', 'chapel'], ['diner', '#part2', 'diner'], ['canalSun', '#part2', 'canal'], ['hill', '#part2', 'hill'], ['canalMon', '#part2', 'canal'], ['house', '#part2', 'house']]
    .filter(j => !only.length || only.includes(j[0]));
  for (const [name, hash, area] of jobs) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto('file://' + path.resolve(__dirname, '../index.html') + hash); await page.waitForTimeout(1200);
    const t0 = Date.now();
    const r = await page.evaluate(([area, sunday, monday]) => {
      SC.manual = true; const W = SC.world, pl = SC.player, cam = SC.cam, G = SC.gfx, U = SC.ui;
      localStorage.clear(); U.closeMenu(); SC.state = 'play'; pl.control = true; U.showHud(false);
      if (area) {
        SC.flags = SC.flags || {}; if (sunday) { SC.flags.sunday = 1; SC.flags.josie_done = 1; SC.flags.hask_done = 1; G.setTime('sunday'); } if (area === 'hill' || area === 'house' || monday) { SC.flags.monday = 1; SC.flags.midnight = 1; G.setTime('monday'); }
        SC.story.go ? null : null; W.loadArea(area, null);   // the bare set, no story people: those are checked separately below
      }
      if (!area) Object.keys(W.doors || {}).forEach(k => W.openDoor(k, true));   // Part One: every gate and shutter open, to reach it all
      const L = W.limits || [-45.5, -45.6, 64.6, 49.5], STEP = 1.5;
      // every level something solid offers at (x, z), plus the street
      const levels = (x, z) => { const s = new Set([0]); for (const q of W.solids) if (q.on && x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1) s.add(+(q.ramp ? W.topAt(q, x, z) : q.y1).toFixed(2)); return [...s]; };   // ramps and stairs too
      const free = (x, y, z) => !W.inSolid(x, y + 0.42, z, 0.36) && !W.inSolid(x, y + 1.0, z, 0.36) && !W.inSolid(x, y + 1.7, z, 0.36) && W.dry(x, z, y);
      // flood fill from where the game puts you, over steps a person can take, and up every ladder
      const key = (i, j, y) => i + ',' + j + ',' + Math.round(y * 4);
      const nx = Math.ceil((L[2] - L[0]) / STEP), nz = Math.ceil((L[3] - L[1]) / STEP), seen = new Map(), q = [];
      const cell = (i, j) => [L[0] + (i + 0.5) * STEP, L[1] + (j + 0.5) * STEP];
      const seed = (x, y, z) => { const i = Math.floor((x - L[0]) / STEP), j = Math.floor((z - L[1]) / STEP); if (i < 0 || j < 0 || i >= nx || j >= nz) return; const [cx, cz] = cell(i, j);
        const g = W.ground(cx, cz, y + 0.4); if (free(cx, g, cz)) { const k = key(i, j, g); if (!seen.has(k)) { seen.set(k, [cx, g, cz]); q.push([i, j, g]); } } };
      const sp = area ? Object.values(W.area.spawns) : [[pl.pos.x, pl.pos.y, pl.pos.z], [0, 0, 41], [0, 0, 30]];
      sp.forEach(s => seed(s[0], s[1], s[2]));
      Object.values(W.ladders || {}).forEach(Ld => { seed(Ld.x, Ld.y0, Ld.z); seed(Ld.ex === undefined ? Ld.x : Ld.ex, Ld.y1, Ld.ez === undefined ? Ld.z : Ld.ez); });
      while (q.length) { const [i, j, y] = q.shift();
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const [cx, cz] = cell(a, b);
          const [ox, oz] = cell(i, j);
          for (const g of levels(cx, cz)) { if (Math.abs(g - y) > 0.62) continue; const gg = W.ground(cx, cz, g + 0.05); if (Math.abs(gg - y) > 0.62 || !free(cx, gg, cz)) continue;
            // the step itself must be clear: no thin wall, grille or railing between the two cells
            if (W.ray(ox, y + 0.6, oz, (cx - ox) / STEP, 0, (cz - oz) / STEP, STEP, true) < STEP - 0.05 || W.ray(ox, y + 1.4, oz, (cx - ox) / STEP, 0, (cz - oz) / STEP, STEP, true) < STEP - 0.05) continue;
            const k = key(a, b, gg); if (!seen.has(k)) { seen.set(k, [cx, gg, cz]); q.push([a, b, gg]); } } } }
      const pts = [...seen.values()];
      // the camera, settled, from four sides at every other point
      G.scene.updateMatrixWorld(true);   // nothing has been drawn yet: put every object where it really is before casting rays
      const ray = new THREE.Raycaster(), meshes = []; G.scene.traverse(o => { if (o.isMesh && o.visible && !o.isSprite && o.material && !o.material.transparent && o !== pl.model.group && !o.isInstancedMesh) meshes.push(o); });
      const plMeshes = new Set(); pl.model.group.traverse(o => plMeshes.add(o));
      const props = meshes.filter(m => !plMeshes.has(m));
      const shown = o => { for (let a = o; a; a = a.parent) if (!a.visible) return false; return true; };
      const issues = { lens: [], close: [], hidden: [], props: [], steep: [] }, tally = { lens: 0, close: 0, hidden: 0, props: 0, steep: 0 }; let n = 0;
      const v = new THREE.Vector3(), d = new THREE.Vector3();
      pts.forEach((p, idx) => { if (idx % 2) return;
        for (let k = 0; k < 4; k++) { const yaw = k * Math.PI / 2 + 0.3;
          pl.place(p[0], p[1], p[2], yaw); pl.setState('idle'); pl.vel.set(0, 0, 0); cam.lock = null; cam.mode = 'follow'; cam.snapBehind(yaw); cam.sinceLook = 0;
          for (let f = 0; f < 18; f++) cam.update(1 / 30, 1 / 30);
          const c = G.camera.position, at = [+p[0].toFixed(1), +p[1].toFixed(1), +p[2].toFixed(1), k]; n++;
          const head = v.set(p[0], p[1] + 1.55, p[2]), dist = c.distanceTo(head);
          // looking almost straight down on him: the view a player loses their bearings in
          { const hx = c.x - p[0], hz = c.z - p[2], hy = c.y - (p[1] + 1.15), pit = Math.atan2(hy, Math.hypot(hx, hz)); if (pit > 1.12) { tally.steep++; if (issues.steep.length < 60) issues.steep.push(at.concat(+pit.toFixed(2))); } }
          if (W.inSolid(c.x, c.y, c.z, 0.2)) { tally.lens++; if (issues.lens.length < 60) issues.lens.push(at); }
          if (dist < 1.25) { tally.close++; if (issues.close.length < 60) issues.close.push(at.concat(+dist.toFixed(2))); }
          // solid: the two lines from the lens to his head and to his chest both blocked
          let blocked = 0; for (const hy of [1.55, 1.0]) { d.set(p[0] - c.x, p[1] + hy - c.y, p[2] - c.z); const L2 = d.length(); d.multiplyScalar(1 / L2); if (W.ray(c.x, c.y, c.z, d.x, d.y, d.z, L2 - 0.45) < L2 - 0.5) blocked++; }
          if (blocked === 2) { tally.hidden++; if (issues.hidden.length < 60) issues.hidden.push(at); }
          // drawn: the same two lines against everything on screen that is not him
          let drawn = 0, what = '';
          for (const hy of [1.55, 1.0]) { d.set(p[0] - c.x, p[1] + hy - c.y, p[2] - c.z); const L2 = d.length(); d.multiplyScalar(1 / L2); ray.set(c, d); ray.far = L2 - 0.45; ray.near = 0.05;
            const h = ray.intersectObjects(props, false).filter(x => shown(x.object)); if (h.length) { drawn++; what = (h[0].object.name || h[0].object.material.name || h[0].object.type) + '@' + h[0].point.toArray().map(a => a.toFixed(1)).join(','); } }
          if (drawn === 2 && blocked < 2) { tally.props++; if (issues.props.length < 60) issues.props.push(at.concat(what)); }
        } });
      return { points: pts.length, views: n, tally, issues };
    }, [area, name === 'canalSun', name === 'canalMon']);
    // the story's own people, in their places: anyone inside something solid that is not themselves
    if (area || name === 'part1') {
      r.people = await page.evaluate(([area, sunday]) => {
        const W = SC.world, out = [];
        try {
          if (area) { const F = SC.flags; Object.assign(F, { arrived: 1, met_nell: 1, notebook: 1 }, sunday ? { sunday: 1, josie_note: 1 } : {});
            if (sunday && area === 'canal') Object.assign(F, { josie_done: 1, hask_done: 1 }); SC.story.go(area, Object.keys(W.AREAS[area].spawns)[0]); for (let i = 0; i < 40; i++) SC.tick(1 / 30); }
          const groups = []; SC.gfx.scene.traverse(o => { if (o.userData && o.userData.rig) groups.push(o); });
          const mine = s => s.tag === 'person';
          // a person stands in a solid if one of the world's boxes (not their own small one) covers their feet-to-waist
          for (const W2 of [W]) for (const g of (SC.story.people || [])) { if (!g.on) continue; const x = g.x, y = g.y, z = g.z;
            for (const s of W.solids) { if (!s.on || s === g.sol) continue; if (x > s.x0 + 0.12 && x < s.x1 - 0.12 && z > s.z0 + 0.12 && z < s.z1 - 0.12 && y + 0.9 < s.y1 && y + 1.2 > s.y0) { out.push([g.kind, +x.toFixed(1), +y.toFixed(2), +z.toFixed(1), [s.x0, s.z0, s.x1, s.z1, s.y0, s.y1].map(a => +(+a).toFixed(2)).join(',')]); break; } } }
        } catch (e) { out.push('ERROR ' + e.message); }
        return out;
      }, [area, name === 'canalSun']);
    }
    r.secs = Math.round((Date.now() - t0) / 1000); r.errs = errs; report[name] = r;
    console.log(name, JSON.stringify({ points: r.points, views: r.views, tally: r.tally, people: (r.people || []).length, secs: r.secs, errs: errs.length }));
    await page.close();
  }
  if (out) fs.writeFileSync(out, JSON.stringify(report, null, 1));
  await browser.close();
})();
