// ---- trait showcase minigames: one for each trait ----
// Ruler Rush (Speed), Coaster Sumo (Weight), Drawer Quake (Grip), Cap Crusher (Power)

function rulerTexLong(len) {
  return canvasTex(2048, 128, (x, w, h) => {
    x.fillStyle = '#f2d34b'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(0, 6, w, 10);
    x.fillStyle = '#5a4a10';
    for (let i = 0; i <= 200; i++) { const px = i / 200 * w, big = i % 10 === 0; x.fillRect(px, 0, 2, big ? 34 : i % 5 ? 14 : 24); x.fillRect(px, h - (big ? 34 : i % 5 ? 14 : 24), 2, 40); if (big) { x.font = `bold 20px ${FONT}`; x.fillText(String(i / 10), px + 4, 56); } }
  }, [1, 1]);
}

// ---------- Ruler Rush: a race down a long ruler (SPEED) ----------
MINIS.rush = {
  name: 'Ruler Rush', kind: 'RACE · SPEED',
  how: 'Race to the far end of a giant ruler! Sliding erasers sweep across the track: jump over them or get bowled back. Arrow pads give you a boost. Shove, grab and toss the others on the way. Speed matters most here.',
  controls: [['stick', 'Run'], ['A', 'Jump'], ['X', 'Punch'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dash']],
  create(seats) {
    const X0 = 0, XF = 4600, CX = 2300, CY = 400, HW = 170;
    const world = makeWorld({ bg: '#1c120a', camPos: [-44, 15, 13.5], look: [-44, 0, 0.6], shadowBox: 22, sunPos: [6, 16, 9] });
    const g = { CX, CY, world, t: 0, limit: 50, done: false, ranks: null, us: [], fin: [], sweep: [], pads: [] };
    const n = seats.length;
    seats.forEach((s, i) => g.us.push(makeRunner(s, X0 + 90, CY - HW + 60 + i * (2 * HW - 120) / Math.max(1, n - 1))));
    g.us.forEach(u => { u.face = [1, 0]; u.dashCd = 1.2; });
    const L = (XF - X0 + 400) * S3, Wd = HW * 2 * S3;
    const fl = mk(new THREE.PlaneGeometry(L, Wd), mat('#ffffff', { map: rulerTexLong(), r: 0.4, cc: 0.6 }), (X0 - 200 + L / S3 / 2 - CX) * S3, 0, 0, world.scene, false); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
    mk(roundedBox(L, 0.5, Wd + 0.2, 0.1), mat('#d9b52e', { r: 0.5 }), fl.position.x, -0.27, 0, world.scene);
    world.scene.add(floorPlane(160, 60, woodTex('#5a3a22', 'rgba(30,15,5,0.45)', [16, 6]), -1.5));
    const rail = mat('#6a3f22', { r: 0.5, cc: 0.35 });
    for (const sz of [-1, 1]) mk(roundedBox(L, 0.5, 0.3, 0.1), rail, fl.position.x, 0.2, sz * (Wd / 2 + 0.15), world.scene);
    // start and finish lines
    for (const [x, col] of [[X0 + 40, '#ffffff'], [XF, '#e8473f']]) { const m = mk(new THREE.PlaneGeometry(0.4, Wd), new THREE.MeshBasicMaterial({ color: col }), (x - CX) * S3, 0.02, 0, world.scene, false); m.rotation.x = -Math.PI / 2; }
    const arch = new THREE.Group(); arch.position.set((XF - CX) * S3, 0, 0); world.scene.add(arch);
    for (const sz of [-1, 1]) mk(new THREE.CylinderGeometry(0.14, 0.14, 3.4, 10), mat('#e8473f', { cc: 1 }), 0, 1.7, sz * (Wd / 2 + 0.2), arch);
    const flagTex = canvasTex(512, 64, (x, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 32, j * 32, 32, 32); } });
    mk(roundedBox(0.2, 0.7, Wd + 0.6, 0.05), mat('#ffffff', { map: flagTex }), 0, 3.3, 0, arch);
    // sweeping erasers and boost pads
    for (let x = 650, k = 0; x < XF - 250; x += rand(330, 430), k++) { const sp = rand(1.1, 2.0), ph = k * 1.7;
      const m = new THREE.Group(); mk(roundedBox(1.6, 0.7, 1.0, 0.2), mat('#f29bb5', { r: 0.8, cc: 0 }), 0, 0.35, 0, m); mk(roundedBox(0.7, 0.72, 1.02, 0.2), mat('#6fa8dc', { r: 0.7 }), 0.45, 0.36, 0, m); world.scene.add(m);
      g.sweep.push({ x, y: CY, sp, ph, mesh: m, r: 46 });
    }
    for (const x of [900, 1500, 2100, 2700, 3300, 3900]) {
      const y = CY + rand(-HW + 60, HW - 60);
      const pad = mk(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#3fd07a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (const ox of [10, 50]) { c.beginPath(); c.moveTo(ox, 20); c.lineTo(ox + 40, 48); c.lineTo(ox, 76); c.lineTo(ox + 12, 48); c.closePath(); c.fill(); } }) }), (x - CX) * S3, 0.025, (y - CY) * S3, world.scene, false);
      pad.rotation.x = -Math.PI / 2; g.pads.push({ x, y, mesh: pad });
    }
    addCover(g, [['spool', 1000, CY + 90, 40], ['box', 1520, CY - 100, 42], ['book', 2200, CY + 60, 40], ['cap', 2900, CY - 70, 40], ['eraser', 3550, CY + 80, 42], ['spool', 4100, CY - 60, 40]]);
    addToys(g);
    addPhysProps(g, { kinds: ['marble'], n: 12, y: 0, size: 0.2, inside: (x, y) => x > X0 - 200 && x < XF + 200 && Math.abs(y - CY) < HW, spawn: () => [rand(400, XF - 200), CY + rand(-HW + 30, HW - 30)] });
    const ai = u => {
      let dx = 1, dy = 0;
      for (const s of g.sweep) { const ahead = s.x - u.x; if (ahead > 0 && ahead < 170 && Math.abs(s.y - u.y) < 120) { if (ahead < 70 && Math.random() < 0.5) u.ai.jump = true; else dy = Math.sign(u.y - s.y || 1) * 0.7; } }
      for (const o of g.obstacles) { const ahead = o.x - u.x; if (ahead > 0 && ahead < 140 && Math.abs(o.y - u.y) < o.r + 30) dy = Math.sign(u.y - o.y || 1); }
      const pad = g.pads.find(p => p.x - u.x > 0 && p.x - u.x < 260); if (pad && !dy) dy = clamp((pad.y - u.y) / 80, -1, 1) * 0.6;
      if (Math.random() < 0.05) u.ai.dash = true;
      u.ai.dx = dx; u.ai.dy = dy;
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      stepRunners(g, dt, ai, { grab: true, maxV: 300 });
      for (const s of g.sweep) s.y = CY + Math.sin(g.t * s.sp + s.ph) * (HW - 40);
      for (const u of g.us) {
        if (u.out >= 0 || u.heldBy) continue;
        if (u.y < CY - HW + u.vr) { u.y = CY - HW + u.vr; u.ky = Math.abs(u.ky) * 0.4; } if (u.y > CY + HW - u.vr) { u.y = CY + HW - u.vr; u.ky = -Math.abs(u.ky) * 0.4; }
        if (u.x < X0 + u.r) { u.x = X0 + u.r; u.kx = Math.abs(u.kx) * 0.4; }
        if (!(u.z > 25)) for (const s of g.sweep) {
          const dx = u.x - s.x, dy = u.y - s.y; if (Math.abs(dx) < s.r + u.r * 0.6 && Math.abs(dy) < s.r * 0.75 + u.r * 0.6) {
            shove(u, -420, Math.sign(dy || 1) * 160); u.stun = Math.max(u.stun, 0.45); u.knock = [-1, Math.sign(dy || 1) * 0.3]; u.x = s.x - s.r - u.r * 0.6 - 2; sfx('bump'); popText(g, u, 'BONK!', '#ffb0c8');
          }
        }
        for (const p of g.pads) if (Math.abs(u.x - p.x) < 40 && Math.abs(u.y - p.y) < 32 && !(u.padT > g.t)) { u.kx += 520; u.padT = g.t + 0.6; sfx('dash'); popText(g, u, 'ZOOM!', '#7dff8a'); }
        if (u.x >= XF && u.out < 0) {
          u.out = g.t; g.fin.push(u); if (u.holding) releaseHeld(u, u.holding, 0);
          popText(g, u, ['1ST!', '2ND!', '3RD!', '4TH!'][g.fin.length - 1], COLORS[u.seat]); sfx(g.fin.length === 1 ? 'win' : 'ok');
          if (u.toy) emote(u.toy, 'cheer', 2);
        }
      }
      for (const u of g.fin) { u.mvx *= 0.9; u.mvy *= 0.9; u.x += 40 * dt; }
      if (g.fin.length >= g.us.length || g.t >= g.limit) {
        g.done = true; g.ranks = {};
        const rest = g.us.filter(u => !g.fin.includes(u)).sort((a, b) => b.x - a.x);
        g.fin.concat(rest).forEach((u, i) => g.ranks[u.seat] = i);
      }
    };
    world.followG = null;
    world.tick = dt => {
      // the camera rides along with the middle of the pack
      const racing = g.us.filter(u => !g.fin.includes(u)), ref = racing.length ? racing : g.us;
      const mx = ref.reduce((a, u) => a + u.x, 0) / ref.length, cx = (Math.min(XF, mx + 120) - CX) * S3;
      world.cam.look.x = lerp(world.cam.look.x, cx, Math.min(1, dt * 3)); world.cam.pos.x = world.cam.look.x;
      if (!world.sunX0) world.sunX0 = world.sun.position.x; world.sun.position.x = world.sunX0 + world.cam.look.x; world.sun.target.position.x = world.cam.look.x;
      for (const s of g.sweep) { s.mesh.position.set((s.x - CX) * S3, 0, (s.y - CY) * S3); s.mesh.rotation.y = Math.PI / 2 + Math.sin(g.t * s.sp + s.ph) * 0.2; }
      for (const p of g.pads) p.mesh.material.opacity = 1;
      for (const u of g.us) syncToy(g, u, dt, 0, { cheer: g.fin.includes(u) });
    };
    g.draw = () => {
      drawLabels(g);
      // a progress strip at the top: who is where on the ruler
      rr(W / 2 - 300, 64, 600, 14, 7); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
      for (const u of g.us) { const k = clamp((u.x - X0) / (XF - X0), 0, 1); ctx.beginPath(); ctx.arc(W / 2 - 300 + k * 600, 71, 10, 0, 7); ctx.fillStyle = COLORS[u.seat]; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); }
      txt('FINISH', W / 2 + 330, 71, 14, '#fff', 'left', 3);
    };
    return g;
  },
};

// ---------- Coaster Sumo: shove everyone off a shrinking cork coaster (WEIGHT) ----------
MINIS.sumo = {
  name: 'Coaster Sumo', kind: 'SUMO · WEIGHT',
  how: 'No punches, no grabs: just bellies. Belly-bump (A) into the others to shove them off a cork coaster. After 15 seconds the coaster starts to shrink. Heavy toys barely budge; light ones go flying. Last one on wins.',
  controls: [['stick', 'Move'], ['A', 'Belly bump (dash)']],
  create(seats) {
    const K = AK(seats), CX = 640, CY = 400, R0 = 430 * K;
    const world = makeWorld({ bg: '#1c120a', camPos: camK([0, 12.5, 10.5], K), look: camK([0, 0, 0.4], K), shadowBox: 16 * K, sunPos: [5, 15, 8] });
    const g = { hangOK: true, CX, CY, world, t: 0, limit: 45, done: false, ranks: null, us: [], R: R0 };
    const n = seats.length;
    seats.forEach((s, i) => { const a = Math.PI / 4 + i * 2 * Math.PI / n; g.us.push(makeRunner(s, CX + Math.cos(a) * 230, CY + Math.sin(a) * 230)); });
    world.scene.add(floorPlane(100, 100, woodTex('#5a3a22', 'rgba(30,15,5,0.45)', [10, 10]), -3.6));
    // the coaster sits on top of a big jam jar, so falling off is a proper drop
    mk(new THREE.CylinderGeometry(3.3, 3.3, 2.9, 40), mat('#b8323a', { r: 0.25, cc: 1 }), 0, -2.1, 0, world.scene);
    mk(new THREE.CylinderGeometry(3.45, 3.45, 0.35, 40), mat('#d9b24a', { r: 0.35, m: 0.6 }), 0, -0.72, 0, world.scene);
    const corkTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#c89a62'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { x.fillStyle = pick(['#a87a44', '#dcb27c', '#8e6234', '#e6c08c']); x.fillRect(Math.random() * w, Math.random() * h, rand(1, 4), rand(1, 4)); } }, [3, 3]);
    const cork = mk(roundCyl(1, 0.55, 0.12, 64), mat('#ffffff', { map: corkTex, r: 0.9, cc: 0 }), 0, -0.28, 0, world.scene);
    const ring = mk(new THREE.TorusGeometry(1, 0.03, 8, 80), mat('#e8473f', { em: '#e8473f', ei: 0.4 }), 0, 0.01, 0, world.scene, false); ring.rotation.x = Math.PI / 2;
    addToys(g);
    g.edgeDist = u => g.R - Math.hypot(u.x - CX, u.y - CY);
    addPhysProps(g, { kinds: ['cap'], n: 7, y: 0, size: 0.26, ...circProps(CX, CY, () => g.R) });
    const ai = u => {
      const dc = Math.hypot(u.x - CX, u.y - CY);
      if (dc > g.R - 110) { const dx = CX - u.x, dy = CY - u.y; u.ai.dx = dx / dc; u.ai.dy = dy / dc; return; }
      const f = chaseNearest(g, u);
      if (f) { const d = Math.hypot(f.x - u.x, f.y - u.y); u.face = [(f.x - u.x) / (d || 1), (f.y - u.y) / (d || 1)]; if (d < 150 && Math.random() < 0.25) u.ai.dash = true; }
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      g.R = R0 - clamp((g.t - 15) / 22, 0, 1) * 230;
      stepRunners(g, dt, ai, { dash: 520, stunTime: 0.35 });
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; const dx = u.x - CX, dy = u.y - CY, d = Math.hypot(dx, dy) || 1; u.x += dx / d * 150 * dt; u.y += dy / d * 150 * dt; if (u.falling > 1.1) u.alive = false; continue; }
        if (u.z > 0) continue;
        if (Math.hypot(u.x - CX, u.y - CY) > g.R + 4 && !(u.hang > 0)) ringOut(g, u, 0.4);
      }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    world.tick = dt => {
      const r = g.R * S3; cork.scale.set(r, 1, r); ring.scale.set(r * 0.94, r * 0.94, 1);
      ring.material.emissiveIntensity = g.t > 15 && g.R > R0 - 229 ? 0.6 + Math.sin(T * 10) * 0.4 : 0.3;
      for (const u of g.us) syncToy(g, u, dt, u.falling ? -u.falling * u.falling * 8 : 0);
    };
    g.draw = () => { drawLabels(g); if (g.t > 14 && g.t < 17) txt('THE COASTER IS SHRINKING!', W / 2, 100, 30, '#ffcf3a', 'center', 6); };
    return g;
  },
};

// ---------- Drawer Quake: hang on while the drawer shakes and tilts (GRIP) ----------
MINIS.quake = {
  name: 'Drawer Quake', kind: 'HANG ON · GRIP',
  how: 'Someone is yanking the drawer open and shut! Every few seconds it tilts hard and slides everyone toward an edge. Go over and you grab the edge: mash to climb back. Good Grip means longer hangs and fewer mashes. Last one in wins.',
  controls: [['stick', 'Move'], ['A', 'Jump'], ['X', 'Punch'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dash']],
  create(seats) {
    const K = AK(seats), FW = 1040 * K, FH = 620 * K, CX = 640, CY = 400, FX = CX - FW / 2, FY = CY - FH / 2;
    const world = makeWorld({ bg: '#1c120a', camPos: camK([0, 13.5, 11], K), look: camK([0, 0, 0.6], K), shadowBox: 18 * K, sunPos: [5, 16, 9] });
    const g = { hangOK: true, CX, CY, world, t: 0, limit: 50, done: false, ranks: null, us: [], quake: 0, next: 5, dir: [0, 0], warn: 0 };
    const n = seats.length;
    seats.forEach((s, i) => g.us.push(makeRunner(s, CX + (i - (n - 1) / 2) * 170, CY)));
    world.scene.add(floorPlane(100, 100, woodTex('#5a3a22', 'rgba(30,15,5,0.45)', [10, 10]), -3));
    const tray = new THREE.Group(); world.scene.add(tray);
    const fl = floorPlane(FW * S3, FH * S3, linerTexA()); tray.add(fl);
    mk(roundedBox(FW * S3, 0.5, FH * S3, 0.08), mat('#7c4a27', { r: 0.5, cc: 0.4 }), 0, -0.26, 0, tray);
    addCover(g, [['spool', CX - 260, CY - 80, 45], ['eraser', CX + 240, CY + 90, 45]]);
    addToys(g);
    g.edgeDist = u => Math.min(FW / 2 - Math.abs(u.x - CX), FH / 2 - Math.abs(u.y - CY));
    addPhysProps(g, { kinds: ['dice', 'button', 'cap', 'crumb', 'marble'], n: 14, y: 0, ...rectProps(CX, CY, FW / 2, FH / 2) }); g.propForce = () => g.quake > 0 ? [g.dir[0] * 700, g.dir[1] * 700] : null;
    const arrow = mk(new THREE.ConeGeometry(0.6, 1.4, 4), mat('#ffcf3a', { em: '#ffb020', ei: 0.8 }), 0, 3, 0, world.scene, false); arrow.visible = false;
    const edge = (x, y) => { const ex = FW / 2 - Math.abs(x - CX), ey = FH / 2 - Math.abs(y - CY); return ex < ey ? [Math.sign(x - CX) || 1, 0] : [0, Math.sign(y - CY) || 1]; };
    const nearEdge = v => Math.abs(v.x - CX) > FW / 2 - 120 || Math.abs(v.y - CY) > FH / 2 - 110;
    const ai = u => {
      if (g.warn > 0 || g.quake > 0) { u.ai.dx = -g.dir[0]; u.ai.dy = -g.dir[1]; if (nearEdge(u)) u.ai.dash = Math.random() < 0.15; return; }
      if (aiGrabLogic(g, u, edge, v => nearEdge(v) || v.dizzy > 0)) return;
      const f = chaseNearest(g, u); if (f && Math.random() < 0.03) u.ai.dash = true;
      if (nearEdge(u)) { const dx = CX - u.x, dy = CY - u.y, d = Math.hypot(dx, dy) || 1; u.ai.dx = dx / d; u.ai.dy = dy / d; }
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt; g.next -= dt;
      if (g.next <= 0 && g.warn <= 0 && g.quake <= 0) { g.dir = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); g.warn = 1.0; sfx('tick'); }
      if (g.warn > 0) { g.warn -= dt; if (g.warn <= 0) { g.quake = 1.4; SHAKE = 14; sfx('event'); g.next = Math.max(2.2, 5 - g.t * 0.05); } }
      if (g.quake > 0) { g.quake -= dt; const f = 560 + g.t * 10; for (const u of g.us) if (u.alive && !u.falling && u.out < 0 && !u.heldBy && !(u.hang > 0) && !(u.z > 0)) { u.kx += g.dir[0] * f * dt * kbOf(u); u.ky += g.dir[1] * f * dt * kbOf(u); } }
      stepRunners(g, dt, ai, { grab: true });
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; if (u.falling > 1.1) u.alive = false; continue; }
        if (u.heldBy || u.z > 0 || u.hang > 0) continue;
        if (Math.abs(u.x - CX) > FW / 2 + 6 || Math.abs(u.y - CY) > FH / 2 + 6) ringOut(g, u, 0.45);
      }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    world.tick = dt => {
      const k = g.quake > 0 ? 0.12 : g.warn > 0 ? 0.03 : 0;
      tray.rotation.z = lerp(tray.rotation.z, -g.dir[0] * k, 0.2); tray.rotation.x = lerp(tray.rotation.x, g.dir[1] * k, 0.2);
      tray.position.x = g.quake > 0 ? Math.sin(T * 50) * 0.05 : 0;
      arrow.visible = g.warn > 0 || g.quake > 0; arrow.position.set(g.dir[0] * 4, 3 + Math.sin(T * 12) * 0.2, g.dir[1] * 3); arrow.rotation.set(g.dir[1] * Math.PI / 2, 0, -g.dir[0] * Math.PI / 2);
      // toys ride the tilting tray: their ground height follows the tray's slope under them
      const sz = Math.sin(tray.rotation.z), sx = Math.sin(tray.rotation.x);
      for (const u of g.us) { const wx = (u.x - CX) * S3, wz = (u.y - CY) * S3; syncToy(g, u, dt, u.falling ? -u.falling * u.falling * 9 : wx * sz - wz * sx); }
    };
    g.draw = () => { drawLabels(g); if (g.warn > 0) txt('QUAKE INCOMING!', W / 2, 100, 32, '#ffcf3a', 'center', 6); };
    return g;
  },
};

// ---------- Cap Crusher: time your swing and smash bottle caps (POWER) ----------
MINIS.homer = {
  name: 'Cap Crusher', kind: 'SWING · POWER',
  how: 'Rubber-band pitchers fire bottle caps at you. Press X (or A) right as the cap reaches the glowing strike zone to smash it with your pencil bat. Five pitches each: the longest total distance wins. Power makes every hit fly farther.',
  controls: [['X', 'Swing'], ['A', 'Swing too']],
  create(seats) {
    const world = makeWorld({ bg: '#1c120a', camPos: [0, 12, 19], look: [0, 0.5, -3.5], shadowBox: 24, sunPos: [4, 16, 10] });
    const n = seats.length, lanes = [];
    const g = { CX: 0, CY: 0, world, t: 0, limit: 40, done: false, ranks: null, us: [], pitch: 0, total: 5, wait: 1.2, flying: [] };
    world.scene.add(floorPlane(60, 40, woodTex('#7a5232', 'rgba(30,15,5,0.4)', [8, 6]), 0));
    const ZX = -5.2, PX = 9;   // strike zone x, pitcher x
    seats.forEach((s, i) => {
      const lx = (i - (n - 1) / 2) * 3.4;
      const toy = makeToy(SEATS[s].char, SEATS[s].look); toy.root.scale.setScalar(1.2); toy.root.position.set(lx - 0.5, 0, -(ZX - 1.1)); world.scene.add(toy.root);
      const bat = new THREE.Group(); toy.root.add(bat); bat.position.set(0.4, 0.9, 0.2);
      mk(new THREE.CylinderGeometry(0.07, 0.11, 1.5, 6), mat('#f2c533', { cc: 0.6 }), 0, 0.75, 0, bat);
      const zone = mk(new THREE.TorusGeometry(0.45, 0.06, 8, 32), mat('#7dff8a', { em: '#3fd07a', ei: 0.8 }), lx, 0.7, -ZX, world.scene, false);
      const pitcher = new THREE.Group(); pitcher.position.set(lx, 0, -PX); world.scene.add(pitcher);
      for (const dz of [-0.5, 0.5]) mk(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 8), mat('#c9ccd1', { m: 0.8 }), dz, 0.7, 0, pitcher);
      mk(new THREE.TorusGeometry(0.5, 0.04, 6, 24, Math.PI), mat('#d6524a', { r: 0.6 }), 0, 1.3, 0, pitcher);
      const cap = mk(capGeo(0.32, 0.18), [mat(pick(['#3d7be0', '#e8473f', '#3fb35a', '#f2c230']), { m: 0.6, r: 0.3, cc: 1 }), mat('#ffffff'), mat('#999')], 0, 0, 0, world.scene); cap.visible = false;
      const tm = traitMods(SEATS[s].char);
      lanes.push({ seat: s, lx, toy, bat, zone, cap, pow: tm.pow * (1 + crowdBoost(s)), total: 0, best: 0, swing: 0, state: 'idle', cx: PX, cv: 0, delay: 0, last: null, cpuAt: 0 });
    });
    const outfield = mk(new THREE.PlaneGeometry(40, 40), mat('#5fa04a', { r: 0.9, cc: 0 }), 0, 0.01, -31, world.scene, false); outfield.rotation.x = -Math.PI / 2;
    for (let k = 1; k <= 5; k++) { const m = mk(new THREE.PlaneGeometry(40, 0.12), new THREE.MeshBasicMaterial({ color: '#e8f4d8' }), 0, 0.02, -(PX + 2 + k * 4), world.scene, false); m.rotation.x = -Math.PI / 2; }
    // v4.12: a hit cap is a real physics body: it flies, bounces and rolls down its lane, and scores where it stops
    const W3 = window.CANNON ? physWorld(world) : null;
    if (W3) { const fl = new CANNON.Body({ mass: 0 }); fl.addShape(new CANNON.Plane()); fl.quaternion.setFromEuler(-Math.PI / 2, 0, 0); W3.addBody(fl); }
    const CM = 8.7;                                       // centimetres per world unit past the strike zone
    const capBody = (L, vx, vy) => {
      if (!W3) return null;
      if (L.body) W3.removeBody(L.body);
      const b = new CANNON.Body({ mass: 0.2, linearDamping: 0.3, angularDamping: 0.6 });
      b.addShape(new CANNON.Cylinder(0.32, 0.32, 0.18, 12)); b.position.set(L.lx, 0.7, -L.cx);
      b.velocity.set(0, vy, -vx); b.angularVelocity.set(0, 14, 0);   // flies flat and spinning, like a flicked bottle cap: lands and skids, no lucky rolls
      b.linearFactor = new CANNON.Vec3(0, 1, 1);   // stays in its lane
      W3.addBody(b); L.body = b; L.restT = 0; return b;
    };
    const newPitch = () => {
      g.pitch++; const speed = rand(9, 15);
      for (const L of lanes) { L.state = 'wait'; L.delay = rand(0, 0.6); L.cv = speed; L.cx = PX; L.cap.visible = false; L.swung = false; L.cpuAt = ZX + rand(-0.6, 0.6); }
      sfx('tick');
    };
    const hit = (L) => {
      const off = Math.abs(L.cx - ZX), q = clamp(1 - off / 0.9, 0, 1);
      if (q <= 0) { L.last = 'STRIKE'; sfx('no'); return; }
      const dist = Math.round((40 + 120 * q * q) * L.pow);
      L.total += dist; L.best = Math.max(L.best, dist); L.last = dist + ' cm' + (q > 0.85 ? '  PERFECT!' : ''); L.state = 'fly';
      L.fx = L.cx; L.fy = 0.7; L.vx = 6 + dist * 0.12; L.vy = 5 + q * 6; L.cap.visible = true;
      if (capBody(L, L.vx * 0.92, L.vy)) { L.total -= dist; L.pend = dist; L.last = '...'; }   // scored when it stops rolling
      L.hitT = g.t; L.perfect = q > 0.85; L.bounced = true; sfx(q > 0.85 ? 'kick' : 'punch'); if (q > 0.85) { SHAKE = 8; slowmo(0.2); }
      world.puffs.add(new THREE.Vector3(L.lx, 0.8, -L.cx), { n: 10, col: '#fff2b0', glow: '#ffd04a', size: 0.1, spread: 2, up: 2 });
      emote(L.toy, q > 0.6 ? 'cheer' : 'wave', 1);
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      if (g.wait > 0) { g.wait -= dt; if (g.wait <= 0) { if (g.pitch >= g.total) { g.done = true; const order = lanes.slice().sort((a, b) => b.total - a.total); g.ranks = {}; order.forEach((L, i) => g.ranks[L.seat] = i && order[i - 1].total === L.total ? g.ranks[order[i - 1].seat] : i); return; } newPitch(); } return; }
      let busy = false;
      for (const L of lanes) {
        const i = sin(L.seat), press = SEATS[L.seat].cpu ? (L.state === 'pitch' && L.cx <= L.cpuAt) : (i.xp || i.ap);
        if (L.state === 'wait') { busy = true; L.delay -= dt; if (L.delay <= 0) { L.state = 'pitch'; L.cap.visible = true; sfx('whoosh'); } }
        else if (L.state === 'pitch') {
          busy = true; L.cx -= L.cv * dt;
          if (press && !L.swung) { L.swung = true; L.swing = 0.3; toyAct(L.toy, 'punch'); hit(L); if (L.state === 'pitch') L.state = 'miss'; }
          if (L.cx < ZX - 2.2) { if (!L.swung) { L.last = 'STRIKE'; sfx('no'); } L.state = 'done'; L.cap.visible = false; }
        } else if (L.state === 'miss') { busy = true; L.cx -= L.cv * dt; if (L.cx < ZX - 2.2) { L.state = 'done'; L.cap.visible = false; } }
        else if (L.state === 'fly' && L.body) {
          busy = true; const b = L.body; L.fx = -b.position.z; L.fy = b.position.y;
          const v = Math.hypot(b.velocity.y, b.velocity.z); if (b.position.y < 0.6 && v < 0.6) L.restT += dt; else L.restT = 0;
          if (!L.bounced && b.position.y < 0.3 && b.velocity.y > 0.5) { L.bounced = true; sfx('bump'); world.puffs.add(new THREE.Vector3(L.lx, 0.2, -L.fx), { n: 6, col: '#e8f4d8', size: 0.1, spread: 1.2, up: 0.8 }); }
          if (b.position.y > 0.3) L.bounced = false;
          if (L.restT > 0.35 || g.t - (L.hitT || g.t) > 6) {                 // it stopped: measure from the strike zone
            const dist = Math.max(1, Math.round((L.fx - ZX) * CM)); L.total += dist; L.best = Math.max(L.best, dist); L.last = dist + ' cm' + (L.perfect ? '  PERFECT!' : ''); L.state = 'done'; L.perfect = false;
            world.puffs.add(new THREE.Vector3(L.lx, 0.3, -L.fx), { n: 10, col: COLORS[L.seat], glow: COLORS[L.seat], size: 0.1, spread: 1.5, up: 1.5 }); sfx('coin');
          }
        }
        else if (L.state === 'fly') {
          busy = true; L.vy -= 14 * dt; L.fx += L.vx * dt; L.fy += L.vy * dt;
          if (L.fy <= 0.1) { L.fy = 0.1; L.state = 'done'; world.puffs.add(new THREE.Vector3(L.lx, 0.2, -L.fx), { n: 8, col: '#e8f4d8', size: 0.12, spread: 1.5, up: 1 }); }
        }
        if (!SEATS[L.seat].cpu && press && L.state !== 'pitch' && !L.swung && L.state !== 'fly') { L.swing = 0.3; toyAct(L.toy, 'punch'); }
      }
      if (!busy) g.wait = 1.0;
    };
    world.tick = dt => {
      for (const L of lanes) {
        L.swing = Math.max(0, L.swing - dt);
        L.bat.rotation.set(0, 0, L.swing > 0 ? -1.6 + (0.3 - L.swing) / 0.3 * 3.2 : -0.5);
        if (L.state === 'pitch' || L.state === 'miss') { L.cap.position.set(L.lx, 0.7 + Math.sin(L.cx) * 0.05, -L.cx); L.cap.rotation.z += dt * 12; }
        if (L.state === 'fly' || L.state === 'done') { if (L.cap.visible) { if (L.body) { L.cap.position.copy(L.body.position); L.cap.quaternion.copy(L.body.quaternion); } else { L.cap.position.set(L.lx, L.fy, -L.fx); L.cap.rotation.x += dt * 15; } } }
        L.zone.material.emissiveIntensity = L.state === 'pitch' && Math.abs(L.cx - ZX) < 0.9 ? 2 : 0.6;
        L.toy.yaw = Math.PI; toyTick(L.toy, dt, { face: Math.PI, carry: L.swing > 0, cheer: g.done && g.ranks && g.ranks[L.seat] === 0, dance: g.done && g.ranks && g.ranks[L.seat] === 0 ? DANCE[L.toy.id] : null });
      }
    };
    g.draw = () => {
      txt(`Pitch ${Math.min(g.pitch, g.total)} of ${g.total}`, W / 2, 70, 24, '#fff4e0', 'center', 5);
      lanes.forEach((L, i) => {
        const x = W / 2 + (i - (lanes.length - 1) / 2) * 230;
        panel(x - 105, 92, 210, 56, 'rgba(32,20,12,0.85)', COLORS[L.seat], 10, 3);
        txt(`P${L.seat + 1}  ${L.total} cm`, x, 110, 20, '#fff4e0');
        if (L.last) txt(L.last, x, 133, 15, L.last === 'STRIKE' ? '#ff9a8a' : '#7dff8a');
      });
    };
    g.us = lanes.map(L => ({ seat: L.seat, out: -1, alive: true }));   // for anything that looks at g.us
    return g;
  },
};

for (const id of ['rush', 'sumo', 'quake', 'homer']) if (!MINI_IDS.includes(id)) MINI_IDS.push(id);
