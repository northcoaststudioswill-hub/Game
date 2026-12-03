// Walk every map: a bot starts each part, then walks Wren (by the stick, as a player would) toward random points
// round where she starts, again and again, and records where she went, where she got stuck, where she fell or left the
// map. It also looks for invisible walls: colliders with nothing drawn standing on them. One top-down sheet per map
// (grey: colliders; magenta: colliders with nothing visible on them; green: where she walked; red: stuck; blue: fell)
// and a summary. Usage: node tests/walk.js OUT_DIR [part ...]   (parts: jumpHub jumpTide ... default: all)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ALL = ['begin', 'jumpDawn', 'jumpUmbra', 'jumpCh1', 'jumpAsh', 'jumpRing', 'jumpLib', 'jumpTether', 'jumpRoofs', 'jumpWall', 'jumpEvening', 'jumpHub', 'jumpTide', 'jumpVault', 'jumpSiege'];
(async () => {
  const out = process.argv[2] || '/tmp/walk', parts = process.argv.length > 3 ? process.argv.slice(3) : ALL; fs.mkdirSync(out, { recursive: true });
  const SEG = +(process.env.SEG || 36), b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const summary = [];
  for (const part of parts) {
    const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
    const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
    const URL = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'), ev = (f, a) => page.evaluate(f, a);
    await page.goto(URL); await ev(() => { localStorage.clear(); localStorage.setItem('starhaven3d.settings', JSON.stringify({ textSpeed: 'instant' })); localStorage.setItem('starhaven3d.howto', '1'); }); await page.goto(URL); await page.waitForTimeout(1000);
    await ev(j => { SH.test.fast = true; SH.startAt(j); }, part);
    const click = async () => { if (await ev(() => SH.ui.blocking()).catch(() => false)) { await page.mouse.click(422, 330).catch(() => {}); return true; } return false; };
    { const t0 = Date.now(); while (Date.now() - t0 < 60000) { if (await click()) { await page.waitForTimeout(100); continue; } if (await ev(() => SH.story.ready && !SH.story.busy && SH.actors.player.control)) break; await page.waitForTimeout(200); } }
    await page.waitForTimeout(500);
    // the walker lives in the page: it steers by the stick, steps the world by hand, and keeps its own notes
    await ev(() => {
      const p = SH.actors.player, W = SH.world, I = SH.input; SH.flags.invulnerable = 1; SH.test.noRender = true;
      for (const w of SH.actors.wolves) if (!w.dead) { w.dead = true; w.gone = true; if (w.g) SH.gfx.scene.remove(w.g); if (w.ring) w.ring.visible = false; if (w.glow) w.glow.visible = false; }   // no fights: only the ground
      const A = window.AUD = { start: { x: p.pos.x, y: p.pos.y, z: p.pos.z }, area: W.areaAt(p.pos.x, p.pos.z).id, path: [], stuck: [], wall: [], falls: [], left: [], seg: null, n: 0 };
      A.newTarget = function () { const r = 4 + Math.random() * 34, a = Math.random() * Math.PI * 2, base = Math.random() < 0.35 ? A.start : p.pos; A.seg = { tx: base.x + Math.sin(a) * r, tz: base.z + Math.cos(a) * r, t: 0, lx: p.pos.x, lz: p.pos.z, lt: 0, y0: p.pos.y }; };
      A.tick = function (frames) {   // walk toward the target for up to `frames` steps; returns 'done' when the segment ends
        for (let i = 0; i < frames; i++) {
          if (SH.story.busy || SH.ui.blocking()) { I.script = null; SH.test.step(1); continue; }
          const s = A.seg, dx = s.tx - p.pos.x, dz = s.tz - p.pos.z, d = Math.hypot(dx, dz);
          if (d < 1 || s.t > 9) { I.script = null; return 'done'; }
          const bs = SH.actors.cameraBasis(), ux = dx / d, uz = dz / d;   // the stick, in the camera's frame
          I.script = { x: ux * bs.rx + uz * bs.rz, y: ux * bs.fx + uz * bs.fz }; const n = Math.hypot(I.script.x, I.script.y) || 1; I.script.x /= n; I.script.y /= n;
          SH.cam.yaw = Math.atan2(-ux, -uz) + 0;   // the camera kept behind her, as a player would
          SH.test.step(1); s.t += 1 / 60; A.n++;
          if (A.n % 6 === 0) A.path.push([p.pos.x, p.pos.z]);
          (s.ys = s.ys || []).push(p.pos.y); if (s.ys.length > 24) s.ys.shift();   // a fall: a sudden drop (2.2 m inside 0.4 s), not a long walk downhill
          if (s.ys[0] - p.pos.y > 2.2 || p.pos.y < -30) { A.falls.push([p.pos.x, p.pos.z, +(s.ys[0] - p.pos.y).toFixed(1)]); I.script = null; return 'done'; }
          const ar = W.areaAt(p.pos.x, p.pos.z).id; if (ar !== A.area) { A.left.push([p.pos.x, p.pos.z, ar]); I.script = null; return 'done'; }
          if (s.t - s.lt > 1.2) { const mv = Math.hypot(p.pos.x - s.lx, p.pos.z - s.lz); if (mv < 0.5) { const q = W.resolve(p.pos.x, p.pos.z, 0.8), wall = Math.hypot(q[0] - p.pos.x, q[1] - p.pos.z) > 0.01; (wall ? A.wall : A.stuck).push([p.pos.x, p.pos.z, p.pos.y]); I.script = null; return 'done'; } s.lx = p.pos.x; s.lz = p.pos.z; s.lt = s.t; }
        }
        return 'go';
      };
    });
    for (let k = 0; k < SEG; k++) {
      await ev(() => AUD.newTarget()); let st = 'go', guard = 0;
      while (st === 'go' && guard++ < 40) { if (await click()) await page.waitForTimeout(80); st = await ev(() => AUD.tick(30)).catch(e => 'err:' + e); }
      if (k % 6 === 5) await ev(() => { const p = SH.actors.player; if (p.hp < 1 || p.state === 'down') { p.hp = SH.T.hearts; p.state = 'free'; } });
    }
    // invisible walls: a ray down onto each collider near here; if the first thing it meets is the ground, nothing is drawn there
    const res = await ev(() => {
      const A = AUD, W = SH.world, rc = new THREE.Raycaster(), visible = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; const m = o.material; return !(m && (m.opacity === 0 || m.visible === false)); };
      const near = W.colliders.filter(c => !c.off && Math.hypot(c.x - A.start.x, c.z - A.start.z) < 70 && !SH.actors.npcs.some(n => n.col === c));
      const meshes = []; SH.gfx.scene.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && !o.isSprite && visible(o)) meshes.push(o); });
      const bare = [];
      for (const c of near) {
        const pts = c.box ? [[0, 0], [c.hw * 0.7, 0], [-c.hw * 0.7, 0], [0, c.hd * 0.7], [0, -c.hd * 0.7]] : [[0, 0]]; let seen = 0;
        for (const [ox, oz] of pts) { const cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0), x = c.x + ox * cs + oz * sn, z = c.z - ox * sn + oz * cs, g = W.height(x, z);
          rc.set(new THREE.Vector3(x, g + 60, z), new THREE.Vector3(0, -1, 0)); rc.far = 80; const hit = rc.intersectObjects(meshes, false).find(h => !h.object.userData.isInk || true);
          if (hit && hit.point.y > g + 0.12) seen++; }
        if (!seen) bare.push(c);
      }
      // the sheet
      const xs = A.path.map(q => q[0]).concat(near.map(c => c.x), [A.start.x]), zs = A.path.map(q => q[1]).concat(near.map(c => c.z), [A.start.z]);
      const x0 = Math.min(...xs) - 4, x1 = Math.max(...xs) + 4, z0 = Math.min(...zs) - 4, z1 = Math.max(...zs) + 4, sc = Math.min(760 / (x1 - x0), 760 / (z1 - z0));
      const cv = document.createElement('canvas'); cv.width = Math.ceil((x1 - x0) * sc) + 40; cv.height = Math.ceil((z1 - z0) * sc) + 60; const g = cv.getContext('2d');
      const X = x => 20 + (x - x0) * sc, Z = z => 40 + (z1 - z) * sc;   // north (lower z) at the bottom: z grows up the sheet
      g.fillStyle = '#14121c'; g.fillRect(0, 0, cv.width, cv.height);
      // the ground's height as a faint shade
      for (let px = 0; px < cv.width - 40; px += 6) for (let pz = 0; pz < cv.height - 60; pz += 6) { const x = x0 + px / sc, z = z1 - pz / sc, h = W.height(x, z); if (h < -8) continue; const v = Math.max(0, Math.min(1, (h - A.start.y + 6) / 16)); g.fillStyle = `rgba(${90 + v * 120},${90 + v * 110},${110 + v * 90},0.35)`; g.fillRect(20 + px, 40 + pz, 6, 6); }
      const drawC = (c, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); if (c.box) { const cs = Math.cos(c.rot), sn = Math.sin(c.rot); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { const lx = a * c.hw, lz = b * c.hd, x = c.x + lx * cs + lz * sn, z = c.z - lx * sn + lz * cs; i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)); }); g.closePath(); } else g.arc(X(c.x), Z(c.z), Math.max(1.5, c.r * sc), 0, 7); g.stroke(); };
      near.forEach(c => drawC(c, '#8a8898', 1)); bare.forEach(c => drawC(c, '#ff40ff', 2.5));
      g.fillStyle = '#5aff8a'; for (const [x, z] of A.path) g.fillRect(X(x) - 1, Z(z) - 1, 2, 2);
      g.fillStyle = '#ff9a3a'; for (const [x, z] of A.wall) g.fillRect(X(x) - 2, Z(z) - 2, 4, 4);
      g.fillStyle = '#ff4a4a'; for (const [x, z] of A.stuck) { g.beginPath(); g.arc(X(x), Z(z), 4, 0, 7); g.fill(); }
      g.strokeStyle = '#4ab0ff'; g.lineWidth = 2; for (const [x, z] of A.falls) { g.beginPath(); g.moveTo(X(x) - 5, Z(z) - 5); g.lineTo(X(x) + 5, Z(z) + 5); g.moveTo(X(x) + 5, Z(z) - 5); g.lineTo(X(x) - 5, Z(z) + 5); g.stroke(); }
      g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(X(A.start.x), Z(A.start.z), 6, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(A.area + '  walked ' + A.path.length + '  odd stops ' + A.stuck.length + '  walls ' + A.wall.length + '  fell ' + A.falls.length + '  left ' + A.left.length + '  bare colliders ' + bare.length + '  (x ' + x0.toFixed(0) + '..' + x1.toFixed(0) + ', z ' + z0.toFixed(0) + '..' + z1.toFixed(0) + ')', 10, 20);
      return { area: A.area, start: A.start, walked: A.path.length, stuck: A.stuck.map(q => q.map(v => typeof v === 'number' ? +v.toFixed(1) : v)), falls: A.falls.map(q => q.map(v => +(+v).toFixed(1))), left: A.left.map(q => [+q[0].toFixed(1), +q[1].toFixed(1), q[2]]),
        bare: bare.map(c => c.box ? { x: +c.x.toFixed(1), z: +c.z.toFixed(1), hw: c.hw, hd: c.hd, h: c.h } : { x: +c.x.toFixed(1), z: +c.z.toFixed(1), r: c.r, h: c.h }), png: cv.toDataURL('image/png'), errors: SH.errors };
    }).catch(e => ({ fail: String(e) }));
    if (res.png) fs.writeFileSync(path.join(out, part + '.png'), Buffer.from(res.png.split(',')[1], 'base64'));
    delete res.png; res.part = part; res.pageErrors = errs; summary.push(res);
    console.log(part, JSON.stringify({ area: res.area, walked: res.walked, stuck: (res.stuck || []).length, falls: (res.falls || []).length, left: (res.left || []).length, bare: (res.bare || []).length, errs: errs.length + ((res.errors || []).length) }));
    await page.close();
  }
  fs.writeFileSync(path.join(out, 'walk.json'), JSON.stringify(summary, null, 1)); await b.close();
})();
