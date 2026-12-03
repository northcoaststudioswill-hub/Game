'use strict';
// Starhaven (3D): Chapter 4, the Night of Glass. They came home a day ahead of the glass, and it was not enough: it
// comes down on Starhaven out of the sky. The Lamp Road is hers while the Five hold the wall, the Library and the
// roofs: three houses burning, four townsfolk caught in glass where they stood, glasslings coming up out of the
// cobbles round both. And when the road is clear, the thing at the North Gate: the Glass Herald, a knight of black
// glass with a blade for an arm. Its glass is too hard to cut, except in light (her ward) or when a parried sweep
// leaves it reeling; it calls glass down out of the sky on her, and calls its glasslings to it when it is hurt.
// Built on the city of Chapter 1 and the hub (S.star, at x around SX); its glasslings are the roofs' (S.roofs.spawn).
(function (S) {
  const Sg = S.siege = { built: false, active: false, foes: [], fires: [], cocoons: [], rain: [], streaks: [], herald: null };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const A = () => S.actors, SX = () => S.star.SX, H = (x, z) => S.star.height(x, z);
  const gm = () => S.gfx.mat('#1a1230', { emissive: '#2a1450', ei: 0.7 });
  // where things are along the Lamp Road (lx across the road, z up it; the house fronts are at 5.2 either side)
  Sg.FIRES = [{ id: 'f1', z: 32, sd: -1 }, { id: 'f2', z: 5.2, sd: 1 }, { id: 'f3', z: -14.9, sd: -1 }];
  Sg.COCOONS = [{ id: 'sf1', look: 'folk2', over: { top: '#8a6a9a', shawl: '#c8a8e8' }, lx: -2.2, z: 22.5 }, { id: 'sf2', look: 'folk1', over: { top: '#7a4a5a', apron: '#e8dcc8' }, lx: 2.4, z: -0.2 },
    { id: 'sf3', look: 'folk4', over: { top: '#d8803a' }, lx: -2.2, z: -9.5 }, { id: 'sf4', look: 'folk3', over: { top: '#4a6a8a' }, lx: 2.0, z: -28 }];
  Sg.GATE = { lx: 0, z: -41.5 };
  Sg.road = (x, z) => [S.clamp(x, SX() - 4.7, SX() + 4.7), S.clamp(z, -40.6, 47)];   // the road between the house fronts, from the gate to the square

  // ---------------------------------------------------------------- smoke: soft dark puffs that rise and thin
  let smokeTex = null;
  function smokeMat() {
    if (!smokeTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31);
      gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); smokeTex = new THREE.CanvasTexture(c); }
    return new THREE.SpriteMaterial({ map: smokeTex, color: '#3a2c3a', transparent: true, opacity: 0.5, depthWrite: false });
  }

  // ---------------------------------------------------------------- the place, on fire
  Sg.build = function () {
    if (Sg.built) return; Sg.built = true; const X = SX(), scene = S.gfx.scene;
    // the burning houses: flames in the windows and on the roof, smoke going up, an orange glow on the street
    Sg.fires = Sg.FIRES.map(f => {
      const hs = S.star.houses.filter(h => h.sd === f.sd).sort((a, b) => Math.abs(a.z - f.z) - Math.abs(b.z - f.z))[0], y = hs.y, hb = hs.floors * 2.7 + 0.6, fx = X + f.sd * 5.3;
      const g = new THREE.Group(); scene.add(g); const flames = [];
      const put = (x, yy, z, s) => { const fl = S.gfx.flame(s, '#ff7a28'); fl.position.set(x, yy, z); g.add(fl); flames.push(fl); return fl; };
      for (let fl = 0; fl < hs.floors; fl++) for (const dz of [-1.35, 1.35]) if ((fl + (dz > 0 ? 1 : 0) + hs.floors) % 3 !== 0) put(fx - f.sd * 0.1, y + 1.0 + fl * 2.7, hs.z + dz, 0.95 + (fl % 2) * 0.2);   // out of the windows, most of them
      // and up off the roof: on both slopes (the ridge runs back from the street, the slopes fall to either side), and over the ridge
      for (const [ax, dz, sz] of [[-2.2, -1.7, 2.1], [0.2, 1.6, 2.4], [1.9, -1.3, 1.8], [-0.6, 0.9, 1.6], [2.4, 1.9, 1.5]]) put(hs.x + f.sd * ax, y + hb + 5 * (1 - Math.abs(dz) / 3.3) - 0.3, hs.z + dz, sz);
      put(hs.x - f.sd * 1, y + hb + 4.6, hs.z, 1.4);
      const glow = S.gfx.glowSprite('#ff8a3a', 11, 0.5); glow.position.set(fx - f.sd * 1.5, y + 3, hs.z); g.add(glow); const glow2 = S.gfx.glowSprite('#ff6a28', 12, 0.45); glow2.position.set(hs.x, y + hb + 3, hs.z); g.add(glow2);
      const smoke = []; for (let i = 0; i < 9; i++) { const sp = new THREE.Sprite(smokeMat()); sp.userData.k = i / 9; g.add(sp); smoke.push(sp); }
      const spot = { x: X + f.sd * 3.4, z: hs.z };   // where she stands to put it out
      return { id: f.id, sd: f.sd, house: hs, g, flames, glow, glow2, smoke, spot, top: V(hs.x, y + hb + 4, hs.z), out: false, k: 1, packed: false };
    });
    // the gate: shut, its leaf to be broken
    const gd = (S.story.DOORS || []).find(d => d.id === 'wall'); if (gd && S.star.door) Sg.gateG = S.star.door(gd, false);
    // glass coming down out of the sky over the city: thin bright streaks, falling and falling again
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 3.2, 4), new THREE.MeshBasicMaterial({ color: '#d8b8ff', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.rotation.z = 0.35; scene.add(m); Sg.streaks.push({ m, t: Math.random() * 3, sp: 14 + Math.random() * 8 }); }
    // glass grown up out of the cobbles here and there: where it came down
    for (let i = 0; i < 26; i++) { const z = -38 + S.rnd(i * 5 + 1) * 80, lx = (i % 2 ? 1 : -1) * (3.1 + S.rnd(i * 7 + 3) * 1.6), y = H(X + lx, z), s = 0.16 + S.rnd(i * 3) * 0.28;   // along the house fronts, out of her way
      const c = M(new THREE.OctahedronGeometry(s, 0), '#1a1230', { mat: gm(), inkCol: '#b89aff', inkW: 0.7 }); c.scale.y = 1.8; c.position.set(X + lx, y + s * 0.6, z); c.rotation.set(S.rnd(i) * 0.6 - 0.3, S.rnd(i * 11), S.rnd(i * 13) * 0.6 - 0.3); scene.add(c); }
  };
  Sg.fireTick = function (dt) {
    const t = S.now || 0;
    for (const f of Sg.fires) {
      if (f.out) { f.k = Math.max(0, f.k - dt * 0.8); }
      f.flames.forEach((fl, i) => { fl.visible = f.k > 0.02; fl.scale.setScalar(Math.max(0.01, f.k) * (1 + Math.sin(t * 9 + i * 1.7) * 0.08)); });
      f.glow.material.opacity = 0.5 * f.k; f.glow2.material.opacity = 0.45 * f.k;
      if (f.k > 0.3 && Math.random() < dt * 9 && Math.abs(A().player.pos.z - f.house.z) < 40) { const fl = f.flames[Math.floor(Math.random() * f.flames.length)]; S.fx.burst(fl.position.clone().add(V(0, 0.8, 0)), ['#ffb060', '#ff7a28', '#ffe0a0'], 1, 1.2, 0.07, { up: 2.4, life: 1.4, drag: 0.6 }); }   // sparks going up
      f.smoke.forEach((sp, i) => { const u = (sp.userData.k + t * 0.09) % 1, sk = f.out ? Math.max(f.k, 0.25) : 1; sp.position.set(f.top.x + Math.sin(u * 5 + i) * 0.6 + u * 2.5, f.top.y + u * 9, f.top.z + Math.cos(u * 4 + i) * 0.5);
        sp.scale.setScalar(1.2 + u * 4); sp.material.opacity = (1 - u) * 0.45 * sk * Math.min(1, u * 6); sp.material.color.set(f.out ? '#9a98a8' : '#5a3a44'); });   // put out, it still smokes a while: pale steam
    }
    for (const s of Sg.streaks) { s.t += dt; const X = SX(), k = (s.t * s.sp) % 60, i = Sg.streaks.indexOf(s); s.m.position.set(X - 30 + ((i * 37) % 60) - k * 0.36, 70 - k, -40 + ((i * 23) % 90)); s.m.visible = Sg.active; }
  };

  // ---------------------------------------------------------------- the townsfolk in glass
  function cocoonModel() {
    const g = new THREE.Group(), shell = new THREE.Group(); g.add(shell);
    const cm = new THREE.MeshToonMaterial({ color: '#6a4ab8', emissive: '#3a1a7a', emissiveIntensity: 0.6, transparent: true, opacity: 0.34, gradientMap: S.gfx.gmap, depthWrite: false });
    for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, r = 0.55 + (i % 3) * 0.08, h = 1.2 + (i % 4) * 0.35;
      const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), cm); c.scale.set(0.8, h / 0.6, 0.8); c.position.set(Math.sin(a) * r, h * 0.48, Math.cos(a) * r); c.rotation.set(Math.cos(a) * 0.25, a, -Math.sin(a) * 0.25); shell.add(c); S.gfx.ink(c, 0.7, '#c8a8ff'); }
    const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), cm); cap.scale.set(1, 1.3, 1); cap.position.y = 2.1; shell.add(cap); S.gfx.ink(cap, 0.7, '#c8a8ff');
    const glow = S.gfx.glowSprite('#b48aff', 3.2, 0.35); glow.position.y = 1.1; g.add(glow);
    g.userData = { shell, glow, mat: cm }; return g;
  }
  function addCocoon(c) {
    const X = SX(), x = X + c.lx, z = c.z, y = H(x, z), a = A();
    let n = a.npcs.find(q => q.id === c.id); if (!n) n = a.addNpc(c.id, c.look, x, z, 0, { over: c.over, talk: null });
    Object.assign(n, { hidden: false, fixed: true, pose: 'kneel', walkTo: null, patrol: null, talk: null, talkR: 2.2 }); n.pos.set(x, y, z); n.yaw = c.lx < 0 ? Math.PI / 2 : -Math.PI / 2;
    const g = cocoonModel(); g.position.set(x, y, z); S.gfx.scene.add(g);
    const w = { id: 'w' + a.wolves.length, kind: 'cocoon', mod: Sg, g, pos: V(x, y, z), yaw: 0, hp: 4, maxHp: 4, state: 'idle', t: 0, st: 0, aggro: true, aimY: 1.1, h: 2.2, size: 1, readable: true, npc: n, def: c, col: S.world.circle(x, z, 0.9, 2.4), packed: false };
    a.wolves.push(w); Sg.cocoons.push(w); return w;
  }
  Sg.addCocoon = addCocoon;
  function cocoonTick(w, dt) {
    w.t += dt; const U = w.g.userData, el = w.t - w.st;
    if (w.state === 'idle') { U.glow.material.opacity = 0.3 + Math.sin(w.t * 2.4) * 0.08; U.shell.rotation.y = Math.sin(w.t * 0.7) * 0.05; if (w.crack > 0) { w.crack -= dt; U.shell.position.x = Math.sin(w.t * 60) * 0.03 * w.crack; } }
    else if (w.state === 'dead') { U.shell.children.forEach((c, i) => { c.position.y -= dt * (2 + i % 3); c.position.x *= 1 + dt * 2; c.position.z *= 1 + dt * 2; c.scale.multiplyScalar(1 - dt * 1.6); }); U.glow.material.opacity = Math.max(0, 0.35 - el);
      if (el > 0.9 && !w.gone) { w.gone = true; S.gfx.scene.remove(w.g); } }
  }
  function cocoonHurt(w, dmg, nx, nz, o) {
    if (w.dead) return false; o = o || {};
    w.hp -= o.ward ? 2 : Math.max(0.5, dmg); w.crack = 0.3; S.fx.flash(w.g, 0.09); S.audio.sfx(o.ward ? 'ward' : 'crack');
    S.fx.burst(V(w.pos.x, w.pos.y + 1.2, w.pos.z), ['#c8a8ff', '#ffffff'], 10, 3, 0.14, { life: 0.4 });
    w.g.userData.mat.opacity = 0.34 * (0.45 + 0.55 * w.hp / w.maxHp);
    if (w.hp <= 0) { w.dead = true; w.state = 'dead'; w.st = w.t; w.noTarget = true; if (S.cam.lock === w) S.cam.lock = null; w.col.r = 0; S.audio.sfx('crumble');
      S.fx.burst(V(w.pos.x, w.pos.y + 1.2, w.pos.z), ['#c8a8ff', '#ffffff', '#ffe8a0'], 36, 4.5, 0.22, { life: 0.8 }); S.fx.shockwave && S.fx.shockwave(V(w.pos.x, w.pos.y + 0.1, w.pos.z), '#c8a8ff', 2.4, 0.5);
      S.story.event('cocoonFree', w); }
    return true;
  }

  // ---------------------------------------------------------------- glasslings in the street
  // each on its own floor: the road climbs, so its height is wherever it stands
  Sg.glass = function (x, z) {
    const ref = { y0: H(x, z) }, ar = { y: () => ref.w ? H(ref.w.pos.x, ref.w.pos.z) : ref.y0, clamp: Sg.road, foes: () => Sg.foes };
    const w = S.roofs.spawn(x - SX(), z, ar, SX()); ref.w = w; w.yaw = Math.atan2(A().player.pos.x - x, A().player.pos.z - z); return w;
  };
  // a pack, when she first comes near a fire or a cocoon: up out of the cobbles round it
  function packs() {
    const p = A().player;
    for (const f of Sg.fires) if (!f.packed && !f.out && Math.hypot(p.pos.x - f.spot.x, p.pos.z - f.spot.z) < 9.5) { f.packed = true; const d = p.pos.z > f.spot.z ? -1 : 1; Sg.glass(f.spot.x - f.sd * 1.5, f.spot.z + d * 2.5); S.story.event('pack', f); }
    for (const c of Sg.cocoons) if (!c.packed && !c.dead && Math.hypot(p.pos.x - c.pos.x, p.pos.z - c.pos.z) < 10) { c.packed = true; const sd = c.def.lx < 0 ? 1 : -1; Sg.glass(c.pos.x + sd * 2.6, c.pos.z - 1.8); Sg.glass(c.pos.x + sd * 1.2, c.pos.z + 2.4); S.story.event('pack', c); }
  }

  // ---------------------------------------------------------------- the fires, put out
  Sg.douse = function (f) {
    if (f.out) return; f.out = true; const at = V(f.top.x, f.top.y - 2, f.top.z);
    S.fx.burst(at, ['#8ad8ff', '#ffffff', '#4aa8e8'], 60, 6, 0.25, { life: 1.1, grav: 6 }); S.fx.shockwave && S.fx.shockwave(V(f.spot.x, f.house.y + 0.1, f.spot.z), '#8ad8ff', 4, 0.8);
    for (const fl of f.flames) S.fx.burst(fl.position.clone(), ['#8ad8ff', '#ffffff'], 10, 2.5, 0.16, { life: 0.7, grav: 4 });
    S.audio.sfx('ward'); S.audio.sfx('gust');
  };

  // ---------------------------------------------------------------- the Glass Herald
  function heraldModel() {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const m = S.gfx.mat('#140c26', { emissive: '#2a1450', ei: 0.75 }), o = (w) => ({ mat: m, inkCol: '#d0a8ff', inkW: w || 1.2 });
    const legs = [-1, 1].map(sd => { const l = M(new THREE.CylinderGeometry(0.2, 0.09, 1.6, 5), '#140c26', o()); l.position.set(sd * 0.34, 0.8, 0); body.add(l); return l; });
    const hip = M(new THREE.OctahedronGeometry(0.45, 0), '#140c26', o()); hip.scale.set(1.3, 0.6, 0.9); hip.position.y = 1.65; body.add(hip);
    const torso = M(new THREE.IcosahedronGeometry(0.62, 0), '#140c26', o(1.4)); torso.scale.set(1.2, 1.35, 0.8); torso.position.y = 2.5; body.add(torso);
    for (const sd of [-1, 1]) { const pd = M(new THREE.ConeGeometry(0.34, 0.8, 4), '#140c26', o()); pd.position.set(sd * 0.82, 3.05, 0); pd.rotation.z = -sd * 1.15; body.add(pd); }
    const helm = M(new THREE.OctahedronGeometry(0.32, 0), '#140c26', o()); helm.scale.set(0.9, 1.35, 0.95); helm.position.y = 3.55; body.add(helm);
    for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42, sp = M(new THREE.ConeGeometry(0.07, 0.6 - Math.abs(i - 2) * 0.12, 4), '#140c26', o(0.8)); sp.position.set(Math.sin(a) * 0.24, 3.95, Math.cos(a) * 0.1 - 0.05); sp.rotation.z = -a * 0.6; body.add(sp); }   // a crown of shards
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.05), S.gfx.glow('#ffffff')); visor.position.set(0, 3.55, 0.27); body.add(visor);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), S.gfx.glow('#c8a8ff')); core.position.set(0, 2.55, 0.48); body.add(core);
    // the right arm ends in a blade; the left is a fist it calls the sky down with
    const armR = new THREE.Group(); armR.position.set(0.85, 3.0, 0); body.add(armR);
    { const up = M(new THREE.CylinderGeometry(0.13, 0.1, 1.2, 5), '#140c26', o()); up.position.y = -0.6; armR.add(up);
      const bl = M(new THREE.ConeGeometry(0.16, 2.7, 4), '#1a1230', { mat: S.gfx.mat('#2a1a4a', { emissive: '#6a3ac8', ei: 0.9 }), inkCol: '#f0e0ff', inkW: 1.2 }); bl.rotation.x = Math.PI; bl.scale.z = 0.35; bl.position.y = -1.2 - 1.35; armR.add(bl); }
    const armL = new THREE.Group(); armL.position.set(-0.85, 3.0, 0); body.add(armL);
    { const up = M(new THREE.CylinderGeometry(0.13, 0.1, 1.2, 5), '#140c26', o()); up.position.y = -0.6; armL.add(up); const fist = M(new THREE.OctahedronGeometry(0.2, 0), '#140c26', o()); fist.position.y = -1.3; armL.add(fist); }
    // a cloak of hanging shards behind
    for (let i = 0; i < 7; i++) { const c = M(new THREE.ConeGeometry(0.16, 1.9 - Math.abs(i - 3) * 0.18, 3), '#140c26', o(0.7)); c.rotation.x = Math.PI + 0.12; c.position.set((i - 3) * 0.24, 2.0, -0.45); body.add(c); }
    const soft = new THREE.Mesh(new THREE.SphereGeometry(2.1, 16, 10), new THREE.MeshBasicMaterial({ color: '#ffe8a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); soft.position.y = 2.1; g.add(soft);
    g.userData = { body, legs, armR, armL, core, soft, visor }; return g;
  }
  Sg.heraldModel = heraldModel;   // (the studio can show it on its own)
  Sg.spawnHerald = function () {
    const X = SX(), g = heraldModel(); S.gfx.scene.add(g); const z = -45;
    const w = { id: 'w' + A().wolves.length, kind: 'herald', mod: Sg, g, pos: V(X, H(X, z), z), yaw: 0, hp: 30, maxHp: 30, state: 'enter', t: 0, st: 0, aggro: true, aimY: 2.4, h: 4, size: 1.6, boss: true, name: 'THE GLASS HERALD', soft: 0, next: 0 };
    A().wolves.push(w); Sg.foes.push(w); Sg.herald = w; g.position.copy(w.pos); return w;
  };
  // the gate goes in: its leaf and bars burst, and nothing holds the way any more
  Sg.breakGate = function (quiet) {
    const g = Sg.gateG, X = SX(); if (!g || Sg.gateBroken) return; Sg.gateBroken = true;
    for (const c of g.children.slice()) { const p = c.geometry && c.geometry.parameters; if (p && ((p.width > 4 && p.width < 4.5 && p.height > 3) || (p.width < 0.1 && p.height > 3))) c.visible = false; }
    const cl = S.world.colliders.find(c => c.box && Math.abs(c.x - X) < 0.6 && Math.abs(c.z - Sg.GATE.z) < 0.8 && c.hw > 2); if (cl) cl.off = true; if (quiet) return;
    const at = V(X, H(X, Sg.GATE.z) + 1.8, Sg.GATE.z); S.fx.burst(at, ['#4a3020', '#e8c070', '#c8a8ff', '#ffffff'], 70, 8, 0.3, { life: 1.2, grav: 8 }); S.cam.shake(1.2); S.audio.sfx('slam'); S.audio.sfx('crumble');
  };
  Sg.updateFoe = function (w, dt) {
    if (w.kind === 'cocoon') return cocoonTick(w, dt);
    const p = A().player, g = w.g, U = g.userData; w.t += dt; const el = w.t - w.st; w.parryWin = false;
    const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz) || 0.01, face = Math.atan2(dx, dz), wind = 1.0 * S.diff().windup;
    const go = (st) => { w.state = st; w.st = w.t; };
    w.softT = Math.max(0, (w.softT || 0) - dt);
    const lit = w.state === 'stagger' || w.softT > 0 || S.ash.wardNear(V(w.pos.x, w.pos.y, w.pos.z), 3);
    w.soft = S.damp(w.soft, lit ? 1 : 0, 6, dt); U.soft.material.opacity = w.soft * 0.24; U.core.material.color.set(w.soft > 0.5 ? '#ffe8a0' : w.state === 'windup' ? '#ffffff' : '#c8a8ff');
    let walk = 0;
    const rest = k => { U.body.rotation.y = S.damp(U.body.rotation.y, 0, k, dt); U.armR.rotation.x = S.damp(U.armR.rotation.x, -0.35, k, dt); U.armR.rotation.z = S.damp(U.armR.rotation.z, 0, k, dt); U.armL.rotation.x = S.damp(U.armL.rotation.x, -0.15, k, dt); U.armR.rotation.y = S.damp(U.armR.rotation.y, 0, k, dt); };
    if (w.state === 'enter') { w.yaw = 0; w.pos.z += 1.7 * dt; walk = 1; rest(6); if (w.pos.z > -37.5) { go('roar'); S.audio.sfx('howl'); S.cam.shake(0.8); S.ui.boss(w); } }
    else if (w.state === 'roar') { U.armR.rotation.x = S.damp(U.armR.rotation.x, -2.6, 6, dt); U.armL.rotation.x = S.damp(U.armL.rotation.x, -2.6, 6, dt); if (el > 1.3) { go('stalk'); S.story.event('heraldWake', w); } }
    else if (w.state === 'stalk') {
      rest(6); w.yaw = S.dampAng(w.yaw, face, 4, dt); if (d > 3.1) { w.pos.x += dx / d * 2.1 * dt; w.pos.z += dz / d * 2.1 * dt; walk = 1; }
      const f = w.hp / w.maxHp;
      if (f < 0.5 && !w.sum1) { w.sum1 = true; go('summon'); }
      else if (f < 0.25 && !w.sum2) { w.sum2 = true; go('summon'); }
      else if (el > 1.2 && d < 4.4 && !A().wolves.some(q => q.kind === 'glassling' && !q.dead && (q.state === 'windup' || q.state === 'strike'))) { go('windup'); S.fx.warn(w, wind); S.audio.sfx('draw'); w.ph = (w.ph || 0) + 1; }
      else if (el > 2.6 && (d >= 4.4 || (w.ph || 0) % 3 === 2)) { go('rain'); w.rained = false; w.ph = (w.ph || 0) + 1; } }
    else if (w.state === 'windup') {   // the blade drawn back across its body, and a beat
      w.yaw = S.dampAng(w.yaw, face, 6, dt); const k = Math.min(1, el / wind); U.body.rotation.y = 1.0 * k; U.armR.rotation.x = -0.35 - 1.2 * k; U.armR.rotation.z = 0.5 * k;
      if (el > wind - 0.3) w.parryWin = true;
      if (el > wind) { go('sweep'); w.hitDone = false; S.fx.unwarn(w); S.audio.sfx('swing'); } }
    else if (w.state === 'sweep') {   // the blade comes round, wide
      if (el < 0.14) w.parryWin = true; const k = Math.min(1, el / 0.28); U.body.rotation.y = 1.0 - 2.3 * k; U.armR.rotation.x = -1.55; U.armR.rotation.z = 0.5;
      if (!w.hitDone && el > 0.12) { w.hitDone = true; const fwd = (dx * Math.sin(w.yaw) + dz * Math.cos(w.yaw)) / d;
        if (d < 4.1 && fwd > -0.2 && p.inv <= 0 && p.state !== 'roll' && p.state !== 'parry') A().hurtPlayer(dx / d, dz / d); S.cam.shake(0.3); }
      if (el > 0.55) go('recover'); }
    else if (w.state === 'recover') { rest(3); if (el > 1.0) go('stalk'); }
    else if (w.state === 'rain') {   // the left fist up: glass out of the sky, where she is and round her
      w.yaw = S.dampAng(w.yaw, face, 4, dt); U.armL.rotation.x = S.damp(U.armL.rotation.x, -2.9, 8, dt);
      if (!w.rained && el > 0.45) { w.rained = true; const n = 3 + (w.hp < w.maxHp * 0.5 ? 2 : 0); S.audio.sfx('chime');
        for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, r = i === 0 ? 0 : 1.6 + Math.random() * 2.4, c = Sg.road(p.pos.x + Math.sin(a) * r + (i === 0 ? p.vx * 0.5 : 0), p.pos.z + Math.cos(a) * r + (i === 0 ? p.vz * 0.5 : 0)); Sg.dropGlass(c[0], c[1], 1.3 + i * 0.12); } }
      if (el > 1.5) go('stalk'); }
    else if (w.state === 'summon') { U.armL.rotation.x = S.damp(U.armL.rotation.x, -2.4, 6, dt); U.armR.rotation.x = S.damp(U.armR.rotation.x, -2.4, 6, dt);
      if (!w.summoned && el > 0.6) { w.summoned = true; for (const sd of [-1, 1]) Sg.glass(S.clamp(w.pos.x + sd * 3, SX() - 4.5, SX() + 4.5), w.pos.z + 1.2); S.audio.sfx('ashRise'); S.cam.shake(0.4); S.story.event('heraldSummon', w); }
      if (el > 1.5) { w.summoned = false; go('stalk'); } }
    else if (w.state === 'stagger') { rest(4); U.body.rotation.z = Math.sin(w.t * 22) * 0.06; if (el > 2.3) { U.body.rotation.z = 0; go('stalk'); } }
    else if (w.state === 'dead') { const k = Math.min(1, el / 1.6); U.body.rotation.x = -k * 0.4; U.body.position.y = -k * 1.2; g.scale.setScalar(1 - k * 0.6);
      if (Math.random() < dt * 30) S.fx.mote(V(w.pos.x + (Math.random() - 0.5) * 2, w.pos.y + Math.random() * 3, w.pos.z + (Math.random() - 0.5) * 2), '#c8a8ff', 0.3, 0.6);
      if (el > 1.6 && !w.gone) { w.gone = true; S.gfx.scene.remove(g); } return; }
    if (w.state !== 'enter') { const c = Sg.road(w.pos.x, w.pos.z); w.pos.x = c[0]; w.pos.z = Math.min(c[1], 30); }
    w.pos.y = H(w.pos.x, w.pos.z); g.position.copy(w.pos); g.rotation.y = w.yaw;
    U.legs.forEach((l, i) => { l.rotation.x = walk ? Math.sin(w.t * 6 + i * Math.PI) * 0.35 : S.damp(l.rotation.x, 0, 8, dt); });
  };
  Sg.onParry = function (w, p) {
    if (w.kind !== 'herald') return; S.fx.unwarn(w); w.state = 'stagger'; w.st = w.t; w.parried = (w.parried || 0) + 1; S.story.event('heraldParry', w);
  };
  Sg.hurt = function (w, dmg, nx, nz, o) {
    if (w.kind === 'cocoon') return cocoonHurt(w, dmg, nx, nz, o);
    o = o || {}; if (w.dead || w.state === 'enter' || w.state === 'roar') return false;
    if (o.ward) { w.softT = 3; w.soft = 1; S.fx.unwarn(w); w.state = 'stagger'; w.st = w.t; S.story.event('heraldWard', w); return true; }   // through her ward: the light gets into its glass and it reels
    if (w.soft < 0.5) { const p = A().player, at = V((w.pos.x + p.pos.x) / 2, w.pos.y + 1.6, (w.pos.z + p.pos.z) / 2); S.fx.burst(at, ['#ffffff', '#c8a8ff'], 12, 3, 0.18, { life: 0.3 }); S.audio.sfx('clang'); A().hitstop = 0.04; S.story.event('heraldHard', w); return false; }
    w.hp -= dmg * (w.state === 'stagger' ? 1.5 : 1); S.fx.flash(w.g, 0.09); S.audio.sfx('hit'); S.ui.boss(w);
    S.fx.burst(V(w.pos.x, w.pos.y + 2.4, w.pos.z), ['#ffe8a0', '#c8a8ff', '#ffffff'], 12, 3, 0.2, { life: 0.4 });
    if (w.hp <= 0) { w.hp = 0; w.dead = true; w.state = 'dead'; w.st = w.t; w.noTarget = true; S.fx.unwarn(w); if (S.cam.lock === w) S.cam.lock = null; S.ui.boss(null); S.fx.slow(0.25, 1.2); S.cam.shake(1.4); S.audio.sfx('crumble'); S.audio.sfx('howl');
      S.fx.burst(V(w.pos.x, w.pos.y + 2.2, w.pos.z), ['#c8a8ff', '#ffe8a0', '#1a1230', '#ffffff'], 90, 8, 0.35, { life: 1.3 });
      for (const q of Sg.foes) if (q !== w && !q.dead && q.kind === 'glassling') { q.broken = true; if (q.state === 'climb') { q.state = 'stalk'; q.st = q.t; } if (q.state !== 'shattered') S.roofs.hurt(q, 99, 0, 1, {}); }   // its glasslings go with it
      S.story.event('heraldDown', w); }
    return true;
  };

  // ---------------------------------------------------------------- glass out of the sky: a ring where it will land, then the shard
  Sg.dropGlass = function (x, z, delay) {
    const y = H(x, z) + 0.06, ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.15, 28), new THREE.MeshBasicMaterial({ color: '#ff6ab8', transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, y, z); S.gfx.scene.add(ring);
    const fill = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: '#ff6ab8', transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
    fill.rotation.x = -Math.PI / 2; fill.position.set(x, y + 0.01, z); fill.scale.setScalar(0.01); S.gfx.scene.add(fill);
    const shard = M(new THREE.ConeGeometry(0.35, 2.4, 4), '#1a1230', { mat: S.gfx.mat('#2a1a4a', { emissive: '#6a3ac8', ei: 1 }), inkCol: '#f0e0ff', inkW: 1 }); shard.rotation.x = Math.PI; shard.visible = false; S.gfx.scene.add(shard);
    Sg.rain.push({ x, z, y, t: 0, delay: delay || 1.3, ring, fill, shard, hit: false });
  };
  function rainTick(dt) {
    const p = A().player;
    for (const r of Sg.rain) {
      r.t += dt; const k = Math.min(1, r.t / r.delay); r.fill.scale.setScalar(Math.max(0.01, k)); r.ring.material.opacity = 0.5 + Math.sin(r.t * 18) * 0.2;
      if (r.t > r.delay - 0.18 && !r.hit) { r.shard.visible = true; const f = S.clamp((r.t - (r.delay - 0.18)) / 0.18, 0, 1); r.shard.position.set(r.x, r.y + 1.2 + (1 - f) * 12, r.z); }
      if (r.t >= r.delay && !r.hit) { r.hit = true; r.shard.position.set(r.x, r.y + 0.6, r.z); S.fx.burst(V(r.x, r.y + 0.5, r.z), ['#c8a8ff', '#ffffff', '#ff8ac8'], 18, 4, 0.18, { life: 0.5 }); S.audio.sfx('crumble'); S.cam.shake(0.25);
        const d = Math.hypot(p.pos.x - r.x, p.pos.z - r.z); if (d < 1.15 && p.inv <= 0 && p.state !== 'roll' && p.state !== 'parry' && !(S.flags.invulnerable)) A().hurtPlayer((p.pos.x - r.x) / (d || 1), (p.pos.z - r.z) / (d || 1)); }
      if (r.hit) { r.ring.material.opacity = Math.max(0, 0.6 - (r.t - r.delay) * 2); r.fill.material.opacity = Math.max(0, 0.28 - (r.t - r.delay)); r.shard.scale.y = Math.max(0.01, 1 - (r.t - r.delay) * 1.6); }
      if (r.t > r.delay + 0.7) { r.done = true; S.gfx.scene.remove(r.ring, r.fill, r.shard); }
    }
    Sg.rain = Sg.rain.filter(r => !r.done);
  }
  Sg.clearRain = function () { for (const r of Sg.rain) S.gfx.scene.remove(r.ring, r.fill, r.shard); Sg.rain = []; };

  // ---------------------------------------------------------------- every frame
  Sg.tick = function (dt) {
    if (!Sg.built) return; Sg.fireTick(dt); rainTick(dt);
    if (S.star.ash && Sg.active) S.star.ash.visible = true;
    if (Sg.herald && Sg.herald.dead) for (const q of Sg.foes) if (!q.dead && q.kind === 'glassling' && q.state !== 'climb' && q.state !== 'shattered') { q.broken = true; S.roofs.hurt(q, 99, 0, 1, {}); }   // nothing of its glass outlives it
    if (!Sg.active || S.story.busy) return; packs();
  };
  Sg.left = () => ({ fires: Sg.fires.filter(f => !f.out).length, cocoons: Sg.cocoons.filter(c => !c.dead).length });
})(window.SH);
