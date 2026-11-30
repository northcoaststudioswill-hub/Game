'use strict';
// Starhaven (3D): Chapter 2, the Library (built far off, at x around LX). A round hall of books three storeys tall
// round an open well, galleries joined by ladders, a dome of painted stars at the top where Thane keeps his desk.
// When the city's lights went out the Eclipse's black glass crept in after the dark: it has grown over the ladders
// and across the galleries, and the upper floors have been dark for a long time.
// Her new paint: the lantern. A light that stays where she leaves it (three at most); it lights the dark around it,
// and black glass in its light softens and melts away.
// She walks one gallery at a time (lvl 0, 1, 2): the ground under her is that gallery's floor, the railings hold her
// to it, and a ladder takes her up or down.
(function (S) {
  const LX = 1500, RAD = 10.6, INNER = 7.0;
  const L = S.lib = { LX, built: false, lvl: 0, LVY: [0, 4.2, 8.4], lanterns: [], armed: false };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const A = () => S.actors;
  const polar = (r, a) => [Math.sin(a) * r, Math.cos(a) * r];
  // the black glass: on which gallery, at what angle round it; melted by a lantern's light
  L.GLASS = [{ lvl: 0, ang: 0.0, r: 9.6, wide: 0.3 }, { lvl: 1, ang: Math.PI / 2, r: 8.8, wide: 0.26 }, { lvl: 1, ang: -Math.PI / 2, r: 8.8, wide: 0.26 }, { lvl: 2, ang: Math.PI / 2, r: 8.8, wide: 0.26 }, { lvl: 2, ang: -Math.PI / 2, r: 8.8, wide: 0.26 }];
  // the ladders: from a gallery up to the next, at an angle round the wall; the glass that covers each foot
  L.LADDERS = [{ from: 0, ang: 0.0, glass: 0 }, { from: 1, ang: Math.PI, glass: -1 }];
  L.height = function (x, z) { const lx = x - LX; if (Math.hypot(lx, z) > RAD + 3) return -12; return L.LVY[L.lvl]; };
  const angOf = (lx, z) => Math.atan2(lx, z);
  L.blocked = function (x, z) {
    const lx = x - LX, r = Math.hypot(lx, z), a = angOf(lx, z);
    for (const g of L.GLASS) if (!g.melted && g.lvl === L.lvl && Math.abs(S.angDiff(a, g.ang)) < g.wide && (g.lvl === 0 ? r > 7.4 : true)) return true;
    return false;
  };
  L.clamp = function (x, z) {
    let lx = x - LX, r = Math.hypot(lx, z) || 1e-4;
    if (r > RAD) { lx *= RAD / r; z *= RAD / r; r = RAD; }
    if (L.lvl > 0 && r < INNER + 0.3) { const k = (INNER + 0.3) / r; lx *= k; z *= k; }   // the railing round the well
    if (L.lvl === 0) for (const [cx, cz, cr] of [[0, 0, 2.4]]) { const dx = lx - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d < cr) { lx = cx + dx / (d || 1) * cr; z = cz + dz / (d || 1) * cr; } }   // the great table
    return [LX + lx, z];
  };

  // ---------------------------------------------------------------- the hall
  L.build = function () {
    if (L.built) return; L.built = true; const scene = L.scene = new THREE.Group(); S.gfx.scene.add(scene);
    L.lights = []; if (S.gfx.tier >= 2) for (let i = 0; i < 3; i++) { const l = new THREE.PointLight('#ffd890', 0, 8, 1.6); l.position.set(LX, -50, 0); scene.add(l); L.lights.push(l); }   // made once, so a new lantern never makes every material rebuild
    const put = (o, lx, z, y, r) => { o.position.set(LX + lx, y || 0, z); if (r) o.rotation.y = r; scene.add(o); return o; };
    const spines = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#2a1c18'; g.fillRect(0, 0, 256, 128);
      const cols = ['#6a2a2e', '#2e4a6a', '#5a4a2a', '#3a5a3a', '#4a2a5a', '#7a5a3a', '#2a2a3a', '#8a6a4a'];
      for (const row of [[4, 58], [66, 120]]) { let x = 2; while (x < 254) { const w = 4 + (x * 7 % 9), h = 40 + (x * 13 % 14); g.fillStyle = cols[(x * 3) % cols.length]; g.fillRect(x, row[1] - h, w, h); g.fillStyle = 'rgba(232,192,112,0.6)'; g.fillRect(x + 1, row[1] - h + 6, w - 2, 2); g.fillRect(x + 1, row[1] - 8, w - 2, 2); x += w + 1; }
        g.fillStyle = '#4a3020'; g.fillRect(0, row[1], 256, 6); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 1); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    // the floor of the hall: a wheel of boards round a compass rose
    { const g = new THREE.CircleGeometry(RAD + 0.6, 48); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, S.gfx.texMat('#8a6a4e', 'shingle', 8, 8)); m.receiveShadow = true; put(m, 0, 0, 0.005);
      const rose = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.5, 48), S.gfx.glow('#c8a060')); rose.rotation.x = -Math.PI / 2; put(rose, 0, 0, 0.02); }
    // the wall: books all the way up, three storeys of them
    for (let l = 0; l < 3; l++) { const h = 4.2; const wall = new THREE.Mesh(new THREE.CylinderGeometry(RAD + 0.9, RAD + 0.9, h, 48, 1, true), new THREE.MeshToonMaterial({ map: spines, side: THREE.BackSide, gradientMap: S.gfx.gmap }));
      put(wall, 0, 0, L.LVY[l] + h / 2); }
    { const crown = new THREE.Mesh(new THREE.CylinderGeometry(RAD + 0.9, RAD + 0.9, 2, 48, 1, true), S.gfx.texMat('#4a3a5a', 'stone', 8, 1, { side: THREE.BackSide })); put(crown, 0, 0, 13.6); }
    // the dome: deep blue, painted with stars, and the eight-pointed star of the Dusk House at the top
    { const dome = new THREE.Mesh(new THREE.SphereGeometry(RAD + 0.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#141a48', side: THREE.BackSide, fog: false })); put(dome, 0, 0, 14.5);
      const pts = []; for (let i = 0; i < 160; i++) { const u = Math.random() * Math.PI * 2, v = Math.random() * 1.3, rr = (RAD + 0.6); pts.push(Math.sin(v) * Math.sin(u) * rr, Math.cos(v) * rr, Math.sin(v) * Math.cos(u) * rr); }
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); const st = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff0c8', size: 0.12, fog: false })); put(st, 0, 0, 14.5); }
    // the galleries: rings of floor with a rail round the well
    for (let l = 1; l < 3; l++) { const y = L.LVY[l];
      const fl = new THREE.Mesh(new THREE.RingGeometry(INNER, RAD + 0.9, 48, 1), S.gfx.texMat('#7a5a40', 'shingle', 6, 6, { side: THREE.DoubleSide })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; put(fl, 0, 0, y);
      const edge = new THREE.Mesh(new THREE.CylinderGeometry(INNER, INNER, 0.4, 48, 1, true), S.gfx.texMat('#5a4030', 'shingle', 6, 1, { side: THREE.DoubleSide })); S.gfx.ink(edge, 0.8); put(edge, 0, 0, y - 0.2);
      for (const yy of [0.55, 1.05]) { const rail = M(new THREE.TorusGeometry(INNER, 0.05, 4, 64), '#c8a060', { inkW: 0.5 }); rail.rotation.x = Math.PI / 2; put(rail, 0, 0, y + yy); }
      for (let i = 0; i < 32; i++) { const [px, pz] = polar(INNER, i / 32 * Math.PI * 2); const post = M(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 5), '#8a6a3a', { ink: false }); put(post, px, pz, y + 0.55); } }
    // the well's orrery: rings of gold, slowly turning, a star at the heart
    { const o = L.orrery = new THREE.Group(); put(o, 0, 0, 7.5);
      for (let i = 0; i < 3; i++) { const ring = M(new THREE.TorusGeometry(1.4 + i * 0.7, 0.04, 6, 48), '#e8c070', { ink: false }); ring.rotation.set(i * 0.7, i * 1.1, 0); o.add(ring); }
      const heart = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), S.gfx.glow('#fff0c8')); o.add(heart); if (S.gfx.glowSprite) o.add(S.gfx.glowSprite('#ffd890', 3, 0.6)); }
    // the great table, its candles, and lecterns about the floor
    { const t = M(new THREE.CylinderGeometry(2.2, 2.2, 0.16, 32), '#5a3a26', { inkW: 0.8 }); put(t, 0, 0, 0.92); const leg = M(new THREE.CylinderGeometry(0.4, 0.7, 0.9, 12), '#3a2618'); put(leg, 0, 0, 0.45);
      for (let i = 0; i < 6; i++) { const [cx, cz] = polar(1.7, i / 6 * Math.PI * 2); const c = M(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 6), '#f4ecdc', { ink: false }); put(c, cx, cz, 1.12); const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), S.gfx.glow('#ffc060')); put(f, cx, cz, 1.3); }
      for (let i = 0; i < 4; i++) { const b = M(new THREE.BoxGeometry(0.5, 0.08, 0.36), ['#6a2a2e', '#2e4a6a', '#5a4a2a', '#4a2a5a'][i], { inkW: 0.4 }); const [bx, bz] = polar(1.0, i * 1.7); put(b, bx, bz, 1.04, i); } }
    if (S.gfx.glowSprite) { const warm = S.gfx.glowSprite('#ffb860', 7, 0.35); put(warm, 0, 0, 1.6); }
    // the ladders: rails and rungs up the wall from one gallery to the next
    for (const ld of L.LADDERS) { const [x, z] = polar(RAD - 0.1, ld.ang), y0 = L.LVY[ld.from], y1 = L.LVY[ld.from + 1], g = new THREE.Group(); put(g, x, z, y0, ld.ang);
      for (const sx of [-0.32, 0.32]) { const r = M(new THREE.BoxGeometry(0.07, y1 - y0 + 1.2, 0.07), '#7a5a3a', { inkW: 0.5 }); r.position.set(sx, (y1 - y0 + 1.2) / 2, 0); g.add(r); }
      for (let y = 0.35; y < y1 - y0 + 1; y += 0.38) { const rung = M(new THREE.BoxGeometry(0.64, 0.05, 0.05), '#8a6a4a', { ink: false }); rung.position.set(0, y, 0); g.add(rung); } }
    // the black glass: a thicket of shards across the way, and a violet glow inside it
    const gm = S.gfx.mat('#140c24', { emissive: '#2a1048', ei: 0.8 });
    L.GLASS.forEach(gl => { const g = new THREE.Group(); const [x, z] = polar(gl.r, gl.ang); put(g, x, z, L.LVY[gl.lvl], gl.ang);
      for (let i = 0; i < 9; i++) { const h = 1.2 + (i * 37 % 10) / 10 * 1.6, sh = M(new THREE.ConeGeometry(0.22 + (i % 3) * 0.08, h, 5), '#140c24', { mat: gm, inkCol: '#9a7aff', inkW: 1.0 }); sh.position.set(((i * 53) % 11) / 11 * 3.2 - 1.6, h / 2, ((i * 29) % 7) / 7 * 1.6 - 0.8); sh.rotation.set(((i * 17) % 5 - 2) * 0.12, i, ((i * 23) % 5 - 2) * 0.14); g.add(sh); }
      if (S.gfx.glowSprite) { const gs = S.gfx.glowSprite('#8a5aff', 2.6, 0.35); gs.position.y = 1; g.add(gs); }
      gl.g = g; gl.melt = 0; });
    // a book left open in a dark alcove of the first gallery, and Thane's desk under the dome
    { const [x, z] = polar(9.6, Math.PI * 0.75); const lec = M(new THREE.BoxGeometry(0.6, 1.1, 0.4), '#4a3020', { inkW: 0.6 }); put(lec, x, z, L.LVY[1] + 0.55, Math.PI * 0.75); const bk = M(new THREE.BoxGeometry(0.62, 0.05, 0.42), '#e8dcc0', { inkW: 0.3 }); put(bk, x, z, L.LVY[1] + 1.14, Math.PI * 0.75); L.BOOK = { x: LX + x, z, lvl: 1 }; }
    { const [x, z] = polar(9.0, 0); const desk = M(new THREE.BoxGeometry(2.6, 0.9, 1.1), '#3a2618', { inkW: 0.8 }); put(desk, x, z, L.LVY[2] + 0.45);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), S.gfx.glow('#9ad8ff')); put(lamp, x - 0.8, z, L.LVY[2] + 1.1); if (S.gfx.glowSprite) put(S.gfx.glowSprite('#9ad8ff', 2, 0.5), x - 0.8, z, L.LVY[2] + 1.1);
      for (let i = 0; i < 5; i++) { const pile = M(new THREE.BoxGeometry(0.4, 0.06 * (i + 2), 0.3), ['#6a2a2e', '#2e4a6a', '#5a4a2a', '#3a5a3a', '#7a5a3a'][i], { inkW: 0.3 }); put(pile, x + 0.2 + i * 0.25 - 0.6, z - 0.1, L.LVY[2] + 0.9 + 0.03 * (i + 2), i * 0.3); } L.DESK = { x: LX + x, z: z - 1.4 }; }
  };

  // ---------------------------------------------------------------- her lantern
  L.paintLantern = function (p) {
    const inL = S.world.inLib(p.pos.x), fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), at = V(p.pos.x + fx * 0.9, (inL ? L.LVY[L.lvl] : p.pos.y) + 1.7, p.pos.z + fz * 0.9);
    const g = new THREE.Group(); g.position.copy(at); S.gfx.scene.add(g);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), S.gfx.glow('#fff4d0')); g.add(core);
    if (S.gfx.glowSprite) g.add(S.gfx.glowSprite('#ffd890', 4.2, 0.75));
    L.lightI = ((L.lightI || 0) + 1) % 3; const light = (L.lights || [])[L.lightI] || null; if (light) { light.position.copy(at); light.intensity = 0; }
    const ln = { g, core, light: inL ? light : null, lvl: inL ? L.lvl : null, pos: at, t: 0 }; L.lanterns.push(ln);
    while (L.lanterns.length > 3) { const o = L.lanterns.shift(); if (o.light && o.light !== light) o.light.intensity = 0; S.fx.burst(o.pos, ['#ffd890', '#ffffff'], 8, 1.5, 0.12, { life: 0.4 }); S.gfx.scene.remove(o.g); }
    S.fx.burst(at, ['#fff4d0', '#ffd890', '#c8a8ff'], 18, 2.4, 0.2, { life: 0.6 }); S.audio.sfx('chime'); S.story.event('lantern');
  };
  L.clearLanterns = function () { for (const o of L.lanterns) S.gfx.scene.remove(o.g); L.lanterns = []; for (const l of L.lights || []) l.intensity = 0; };
  L.setLvl = function (n) { L.lvl = n; };

  // ---------------------------------------------------------------- every frame
  L.tick = function (dt) {
    const p = A().player, t = S.now || 0;
    for (const ln of L.lanterns) if (ln.lvl == null) { ln.t += dt; ln.core.rotation.y += dt * 1.5; ln.g.position.y = ln.pos.y + Math.sin(t * 2 + ln.pos.x) * 0.06; }   // lanterns out in the city
    if (!L.built) return;
    if (L.orrery) { L.orrery.rotation.y += dt * 0.12; L.orrery.children.forEach((c, i) => { if (c.geometry && c.geometry.type === 'TorusGeometry') c.rotation.z += dt * (0.1 + i * 0.05); }); }
    for (const ln of L.lanterns) { if (ln.lvl == null) continue; ln.t += dt; ln.core.rotation.y += dt * 1.5; ln.g.position.y = ln.pos.y + Math.sin(t * 2 + ln.pos.x) * 0.06; if (ln.light) { ln.light.intensity = Math.min(2.2, ln.t * 4); ln.light.position.copy(ln.g.position); } ln.g.visible = Math.abs(ln.lvl - L.lvl) <= 1; }
    if (!S.world.inLib(p.pos.x)) return;
    // glass melts in a lantern's light
    for (const gl of L.GLASS) { if (gl.melted) continue; const [x, z] = polar(gl.r, gl.ang), gx = LX + x;
      const lit = L.lanterns.some(ln => ln.lvl === gl.lvl && Math.hypot(ln.pos.x - gx, ln.pos.z - z) < 3.8);
      if (lit) { gl.melt += dt / 1.6; gl.g.scale.setScalar(Math.max(0.05, 1 - gl.melt)); gl.g.position.y = L.LVY[gl.lvl] - gl.melt * 0.6; if (Math.random() < dt * 20) S.fx.mote(V(gx, L.LVY[gl.lvl] + 0.8, z), '#c8a8ff', 0.3, 0.6);
        if (gl.melt >= 1) { gl.melted = true; gl.g.visible = false; S.fx.burst(V(gx, L.LVY[gl.lvl] + 0.8, z), ['#c8a8ff', '#8a5aff', '#ffffff'], 30, 3, 0.25, { life: 0.8 }); S.audio.sfx('crumble'); S.story.event('glassMelt', gl); } } }
    // the dark of the upper galleries: deep away from a lantern, gone close to one
    const de = document.getElementById('darkedge'); if (de) { let k = 0; if (L.lvl > 0 && L.armed) { let dmin = 99; for (const ln of L.lanterns) if (ln.lvl === L.lvl) dmin = Math.min(dmin, Math.hypot(ln.pos.x - p.pos.x, ln.pos.z - p.pos.z)); k = S.clamp((dmin - 3) / 5, 0, 1) * 0.8; }
      L.darkK = S.damp(L.darkK || 0, k, 3, dt); de.style.opacity = L.darkK.toFixed(3); }
    if (L.armed && !S.story.busy) p.ink = Math.min(3, (p.ink || 0) + dt * 0.45);   // her paint comes back by itself in here: there is nothing to cut
  };
})(window.SH);
