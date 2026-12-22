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
  // ---- the Glass Herald: a knight of black glass, four metres of it, on a real skeleton. Faceted plate over every
  // limb, a seam of light at every joint; a crown of shards; a cloak of hanging shards that swings when it moves; the
  // right forearm a blade, the left a fist of glass it calls the sky down with. The core in its chest is what the
  // light softens.
  function heraldModel() {
    const B = S.brig, glassM = () => S.gfx.mat('#140c26', { emissive: '#2a1450', ei: 0.75 }), mo = (w, c) => ({ mat: glassM(), inkCol: c || '#d0a8ff', inkW: w || 1.1 });
    const facet = (geo, sx, sy, sz, w) => { const m = M(geo, '#140c26', mo(w)); m.scale.set(sx, sy, sz); return m; };
    const R = B.humanoid({ h: 1.92, thigh: 0.98, shin: 0.92, foot: 0.6, spine: 0.5, chest: 0.78, neck: 0.24, shoulder: 0.66, upper: 0.78, fore: 0.72, hipW: 0.3, r: 0.15, col: '#140c26', mo: mo(1), sides: 5, noFeet: true });
    const J = R.J, g = R.g, seam = (len, col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, len, 0.03), S.gfx.glow(col || '#b48aff')); return m; };
    // pelvis and the plates that hang off it
    { const pel = facet(new THREE.OctahedronGeometry(0.42, 0), 1.25, 0.55, 0.85); J.hips.g.add(pel);
      const tas = []; for (const [x, z, ry] of [[-0.32, 0.2, -0.3], [0.32, 0.2, 0.3], [0, 0.32, 0], [-0.4, -0.15, -1.2], [0.4, -0.15, 1.2]]) { const lk = B.chain(J.hips.g, 1, 0, () => { const t = facet(new THREE.ConeGeometry(0.15, 0.7, 4), 1, 1, 0.35, 0.8); t.rotation.x = Math.PI; t.position.y = -0.35; return t; }, x, -0.12, z); lk[0].rotation.y = ry; tas.push(lk); }
      for (const lk of tas) R.dangle(J.hips.g, lk, { gain: 0.05, k: 60, c: 7, max: 0.7, sway: 0.02 }); }
    // the body: belly, a great faceted chest that breathes, ribs of light, the core
    { const ab = facet(new THREE.IcosahedronGeometry(0.38, 0), 1.0, 1.1, 0.75); ab.position.y = 0.28; J.spine.g.add(ab);
      const ch = facet(new THREE.IcosahedronGeometry(0.62, 0), 1.25, 1.1, 0.82, 1.4); ch.position.y = 0.42; J.chest.g.add(ch); R.chestMesh = ch; R.chestS = ch.scale.clone();
      for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const rb = seam(0.42); rb.rotation.z = sd * (0.9 - i * 0.12); rb.position.set(sd * (0.25 + i * 0.05), 0.2 + i * 0.17, 0.43 - i * 0.03); J.chest.g.add(rb); R.glow(rb, { hot: '#ffffff', pulse: 0.3 }); }
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), S.gfx.glow('#c8a8ff')); core.position.set(0, 0.42, 0.5); J.chest.g.add(core); R.glow(core, { hot: '#ffffff', scale: 0.5, pulse: 0.4 });
      const cg = S.gfx.glowSprite('#b48aff', 1.6, 0.55); core.add(cg); R.glow(cg, { scale: 0.6, pulse: 0.5 });
      R.core = core; R.coreGlow = cg;
      // the gorget, round the neck
      const gor = facet(new THREE.CylinderGeometry(0.3, 0.42, 0.2, 6), 1, 1, 0.9); gor.position.y = 0.76; J.chest.g.add(gor); }
    // the head: a tall helm, a slit of light, a crown of shards that grows out of it
    { const helm = facet(new THREE.OctahedronGeometry(0.3, 0), 0.9, 1.4, 1.0); helm.position.y = 0.28; J.head.g.add(helm);
      const brow = facet(new THREE.BoxGeometry(0.42, 0.08, 0.3), 1, 1, 1, 0.8); brow.position.set(0, 0.36, 0.1); J.head.g.add(brow);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.05), S.gfx.glow('#ffffff')); visor.position.set(0, 0.26, 0.27); J.head.g.add(visor); R.visor = visor;
      for (const sd of [-1, 1]) { const vg = S.gfx.glowSprite('#e8d8ff', 0.5, 0.8); vg.position.set(sd * 0.09, 0.26, 0.29); J.head.g.add(vg); R.glow(vg, { scale: 1.2 }); }
      for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.36, hgt = 0.75 - Math.abs(i - 3) * 0.13, sp = facet(new THREE.ConeGeometry(0.065, hgt, 4), 1, 1, 1, 0.7); sp.position.set(Math.sin(a) * 0.25, 0.6 + hgt * 0.35, Math.cos(a) * 0.1 - 0.06); sp.rotation.set(-0.12, 0, -a * 0.7); J.head.g.add(sp); } }
    // shoulders: two plates each, stacked, and a spike
    for (const sd of ['L', 'R']) { const s = sd === 'L' ? -1 : 1, sh = J['sh' + sd].g;
      const p1 = facet(new THREE.ConeGeometry(0.38, 0.55, 5), 1, 1, 0.95); p1.position.set(s * 0.12, 0.05, 0); p1.rotation.z = -s * 1.2; sh.add(p1);
      const p2 = facet(new THREE.ConeGeometry(0.3, 0.42, 5), 1, 1, 0.9, 0.8); p2.position.set(s * 0.2, -0.17, 0); p2.rotation.z = -s * 1.45; sh.add(p2);
      const spk = facet(new THREE.ConeGeometry(0.06, 0.5, 4), 1, 1, 1, 0.7); spk.position.set(s * 0.12, 0.3, -0.05); spk.rotation.z = -s * 0.35; sh.add(spk);
      // knees and elbows: a cap with light in the seam
      const kc = facet(new THREE.OctahedronGeometry(0.17, 0), 1, 1.2, 1.1); kc.position.set(0, 0.02, 0.1); J['kn' + sd].g.add(kc);
      const ks = seam(0.2); ks.rotation.z = Math.PI / 2; ks.position.set(0, -0.08, 0.13); J['kn' + sd].g.add(ks); R.glow(ks, { pulse: 0.3 });
      const ec = facet(new THREE.OctahedronGeometry(0.13, 0), 1, 1.1, 1); ec.position.set(0, 0, -0.06); J['el' + sd].g.add(ec);
      // greaves and thigh plates, with a vein of light down each
      const gv = facet(new THREE.OctahedronGeometry(0.2, 0), 0.9, 2.2, 0.8); gv.position.set(0, -0.45, 0.06); J['kn' + sd].g.add(gv);
      const vn = seam(0.55); vn.position.set(s * 0.1, -0.45, 0.13); J['th' + sd].g.add(vn); R.glow(vn, { pulse: 0.25 });
      // sabatons: long, pointed
      const ft = facet(new THREE.ConeGeometry(0.15, 0.68, 4), 1, 1, 0.55); ft.rotation.x = Math.PI / 2; ft.position.set(0, -0.08, 0.2); J['an' + sd].g.add(ft); }
    // the blade, out of the right forearm where a hand would be: long, flat, an edge of light
    { const bg = new THREE.Group(); J.wrR.g.add(bg); R.bladeG = bg;
      const bl = M(new THREE.ConeGeometry(0.17, 2.6, 4), '#1a1230', { mat: S.gfx.mat('#2a1a4a', { emissive: '#6a3ac8', ei: 0.9 }), inkCol: '#f0e0ff', inkW: 1.2 }); bl.rotation.x = Math.PI; bl.scale.z = 0.3; bl.position.y = -1.3; bg.add(bl);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.4, 0.02), S.gfx.glow('#f0e0ff')); edge.position.set(0, -1.25, 0.055); bg.add(edge); R.glow(edge, { hot: '#ffffff', scale: 0.6 });
      const gd = facet(new THREE.OctahedronGeometry(0.16, 0), 1.6, 0.6, 1); bg.add(gd); R.blade = bl; R.edge = edge; }
    // the left hand: a fist of three shards, knuckles that light when it calls the sky
    { const fg = new THREE.Group(); J.wrL.g.add(fg); fg.position.y = -0.1; const fist = facet(new THREE.OctahedronGeometry(0.2, 0), 1, 1.1, 1); fg.add(fist); R.fist = fg;
      for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), S.gfx.glow('#c8a8ff')); k.position.set((i - 1) * 0.1, -0.12, 0.16); fg.add(k); R.glow(k, { hot: '#ffffff', scale: 1.0 }); }
      const fgl = S.gfx.glowSprite('#c8a8ff', 1.2, 0); fg.add(fgl); R.fistGlow = fgl; }
    // the cloak: seven strips of hanging shards from the back of the chest, three to a strip, each swinging off the last
    { R.cloak = []; for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.2, n = 3, len = 0.62 - Math.abs(i - 3) * 0.04;
        const links = B.chain(J.chest.g, n, len, k => { const c = facet(new THREE.ConeGeometry(0.13 - k * 0.025, len + 0.12, 3), 1, 1, 0.5, 0.7); c.rotation.x = Math.PI; c.position.y = -len / 2; return c; }, x, 0.62, -0.44 - Math.abs(i - 3) * 0.02);
        links[0].rotation.set(0.12, 0, (i - 3) * 0.04); R.dangle(J.chest.g, links, { gain: 0.04, k: 38, c: 5.5, max: 0.6, lag: 0.7, sway: 0.03, back: 0.06 }); R.cloak.push(links); } }
    const soft = new THREE.Mesh(new THREE.SphereGeometry(2.1, 16, 10), new THREE.MeshBasicMaterial({ color: '#ffe8a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); soft.position.y = 2.1; g.add(soft);
    const sh = S.gfx.blob(1.3); sh.position.y = 0.03; g.add(sh);
    // its resting stance: blade low and forward, the fist loose
    R.rest('shR', -0.3, 0, 0.18).rest('elR', -0.35, 0, 0).rest('wrR', -0.55, 0, 0).rest('shL', -0.12, 0, -0.22).rest('elL', -0.55, 0, 0).rest('chest', 0.08, 0, 0).rest('head', -0.05, 0, 0);
    R.begin(); R.update(0.016, {});
    g.userData = { body: R.body, core: R.core, soft, visor: R.visor, R }; return g;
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
  // the slam's line on the road, where the blade will come down
  function slamLine(w) {
    if (!w.line) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 6.2), new THREE.MeshBasicMaterial({ color: '#ff6ab8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.rotation.x = -Math.PI / 2; S.gfx.scene.add(m); w.line = m; }
    return w.line;
  }
  Sg.updateFoe = function (w, dt) {
    if (w.kind === 'cocoon') return cocoonTick(w, dt);
    const p = A().player, g = w.g, U = g.userData, R = U.R, B = S.brig; w.t += dt; const el = w.t - w.st; w.parryWin = false;
    const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz) || 0.01, face = Math.atan2(dx, dz), wind = 1.0 * S.diff().windup;
    const go = (st) => { w.state = st; w.st = w.t; };
    w.softT = Math.max(0, (w.softT || 0) - dt);
    const lit = w.state === 'stagger' || w.softT > 0 || S.ash.wardNear(V(w.pos.x, w.pos.y, w.pos.z), 3);
    w.soft = S.damp(w.soft, lit ? 1 : 0, 6, dt); U.soft.material.opacity = w.soft * 0.24; U.core.material.color.set(w.soft > 0.5 ? '#ffe8a0' : w.state === 'windup' || w.state === 'slam' ? '#ffffff' : '#c8a8ff');
    let speed = 0, breath = 0, tell = 0, look = V(p.pos.x, p.pos.y + 1.4, p.pos.z); R.begin();
    if (w.state === 'enter') { w.yaw = 0; w.pos.z += 1.7 * dt; speed = 1.7; R.set('head', -0.15, null, null); if (w.pos.z > -37.5) { go('roar'); S.audio.sfx('howl'); S.cam.shake(0.8); S.ui.boss(w); R.squash(0.3); } }
    else if (w.state === 'roar') {   // up to its full height, arms flung wide, the crown thrown back
      const k = B.ease.snap(el / 0.4); R.set('chest', -0.4 * k, 0, 0).set('head', -0.5 * k, 0, 0).set('shL', -2.3 * k, 0, -0.7 * k).set('shR', -2.3 * k, 0, 0.7 * k).set('elL', -0.2, 0, 0).set('elR', -0.2, 0, 0); tell = 0.6 + Math.sin(el * 30) * 0.3; breath = 1;
      if (el > 1.3) { go('stalk'); S.story.event('heraldWake', w); } }
    else if (w.state === 'stalk') {
      w.yaw = S.dampAng(w.yaw, face, 4, dt); if (d > 3.1) { w.pos.x += dx / d * 2.1 * dt; w.pos.z += dz / d * 2.1 * dt; speed = 2.1; }
      R.set('chest', 0.14, null, null); breath = 0.2;   // leaning into it, the blade dragged low
      if (speed && Math.random() < dt * 6) { const tip = R.blade.getWorldPosition(V()); if (tip.y < w.pos.y + 0.6) S.fx.mote(tip, '#d8b8ff', 0.08, 0.3); }
      const f = w.hp / w.maxHp;
      if (f < 0.5 && !w.sum1) { w.sum1 = true; go('summon'); }
      else if (f < 0.25 && !w.sum2) { w.sum2 = true; go('summon'); }
      else if (el > 1.2 && d < 4.4 && !A().wolves.some(q => q.kind === 'glassling' && A().attacking(q))) { go('windup'); S.fx.warn(w, wind); S.audio.sfx('draw'); w.ph = (w.ph || 0) + 1; }
      else if (el > 1.8 && d >= 3.6 && d < 7.5 && (w.ph || 0) % 2 === 1) { go('slam'); w.slammed = false; w.ph = (w.ph || 0) + 1; w.slamYaw = face; S.audio.sfx('draw'); }
      else if (el > 2.6 && (d >= 4.4 || (w.ph || 0) % 3 === 2)) { go('rain'); w.rained = false; w.ph = (w.ph || 0) + 1; } }
    else if (w.state === 'windup') {   // coiling: weight down and back, the body turned away, the blade drawn high and wide behind, the empty hand out to aim
      w.yaw = S.dampAng(w.yaw, face, 6, dt); const k = B.ease.anticip(el / wind); tell = k * (el > wind - 0.3 ? 1 : 0.6);
      R.rootY = -0.32 * k; R.set('spine', 0, 0.45 * k, 0).set('chest', 0.1, 0.65 * k, -0.08 * k).set('shR', -1.5 * k, 0.3 * k, 1.25 * k).set('elR', -0.7 * k, 0, 0).set('wrR', 0.2 * k, 0, 0)
        .set('shL', -1.1 * k, 0, -0.35 * k).set('elL', -0.25, 0, 0); R.addTo('thL', -0.3 * k, 0, 0); R.addTo('thR', 0.25 * k, 0, 0);
      if (el > wind - 0.3) w.parryWin = true;
      if (el > wind) { go('sweep'); w.hitDone = false; S.fx.unwarn(w); S.audio.sfx('swing'); R.squash(-0.25); S.fx.slash(V(w.pos.x, w.pos.y, w.pos.z), w.yaw, { a0: -1.35, a1: 1.35, tilt: 0.12, r0: 1.3, r1: 4.3, y: 1.35, dur: 0.22, col: '#c8a8ff' }); } }
    else if (w.state === 'sweep') {   // the blade comes round, wide, with its whole body behind it: a step in, the turn carried past
      if (el < 0.14) w.parryWin = true; const k = B.ease.snap(el / 0.2); tell = 0.4 * (1 - k);
      R.rootY = -0.3 + 0.15 * k; R.rootZ = 0.45 * k; R.set('spine', 0, 0.45 - 1.0 * k, 0).set('chest', 0.2 * k, 0.65 - 1.55 * k, 0.1 * k).set('shR', -1.5, 0.3 - 0.5 * k, 1.25 - 1.9 * k).set('elR', -0.7 + 0.6 * k, 0, 0)
        .set('shL', -0.6, 0, -1.0 * k).set('head', 0, -0.4 * k, 0); R.addTo('thL', -0.5 * k, 0, 0); R.addTo('thR', 0.3, 0, 0);
      if (!w.hitDone && el > 0.12) { w.hitDone = true; const fwd = (dx * Math.sin(w.yaw) + dz * Math.cos(w.yaw)) / d;
        if (d < 4.1 && fwd > -0.2 && p.inv <= 0 && p.state !== 'roll' && p.state !== 'parry') A().hurtPlayer(dx / d, dz / d); S.cam.shake(0.3); }
      if (el > 0.55) go('recover'); }
    else if (w.state === 'recover') {   // spent: the blade sags to the stones, the chest heaves, then it gathers itself
      const k = 1 - B.ease.anticip(el / 1.0); breath = 1; R.rootZ = 0.45 * k; R.rootY = -0.15 * k; R.set('chest', 0.32 * k, -0.4 * k, 0).set('shR', -0.5, 0, 0.3 * k).set('elR', -0.2, 0, 0).set('head', 0.2 * k, null, null);
      if (el > 1.0) go('stalk'); }
    else if (w.state === 'slam') {   // both hands on the blade, high over its head, up on its toes; then down, all of it, along a line
      w.yaw = el < 0.5 ? S.dampAng(w.yaw, face, 5, dt) : w.yaw; const W = 0.95 * S.diff().windup, k = B.ease.anticip(el / W), L = slamLine(w), fx = Math.sin(w.yaw), fz = Math.cos(w.yaw);
      L.position.set(w.pos.x + fx * 3.8, w.pos.y + 0.08, w.pos.z + fz * 3.8); L.rotation.z = -w.yaw; L.material.opacity = el < W ? 0.15 + 0.45 * k + Math.sin(el * 24) * 0.12 * k : Math.max(0, 0.6 - (el - W) * 2);
      if (el < W) { tell = k; R.rootY = 0.12 * k; R.set('chest', -0.35 * k, 0, 0).set('head', -0.25 * k, 0, 0).set('shR', -2.95 * k, 0, 0.15).set('elR', -0.5 * k, 0, 0).set('wrR', -0.6 * k, 0, 0).set('shL', -2.85 * k, 0, 0.15 * k).set('elL', -0.6 * k, 0, 0).set('anL', 0.3 * k, 0, 0).set('anR', 0.3 * k, 0, 0); }
      else { const s = B.ease.snap((el - W) / 0.14); R.rootY = -0.45 * s; R.rootZ = 0.6 * s; R.set('chest', 0.75 * s - 0.35 * (1 - s), 0, 0).set('head', 0.2 * s, 0, 0).set('shR', -2.95 + 2.1 * s, 0, 0.15).set('elR', -0.5 + 0.4 * s, 0, 0).set('wrR', -0.6 + 0.3 * s, 0, 0).set('shL', -2.85 + 2.0 * s, 0, 0.15).set('elL', -0.5, 0, 0); R.addTo('thL', -0.45 * s, 0, 0); R.addTo('thR', 0.35 * s, 0, 0);
        if (!w.slammed && el > W + 0.1) { w.slammed = true; S.audio.sfx('slam'); S.audio.sfx('crumble'); S.cam.shake(0.9); R.squash(0.35);
          for (let i = 1; i <= 6; i++) { const at = V(w.pos.x + fx * i, w.pos.y + 0.1, w.pos.z + fz * i); setTimeout(() => { S.fx.burst(at.clone().setY(at.y + 0.3), ['#c8a8ff', '#ffffff', '#1a1230'], 10, 3.5, 0.18, { up: 3, life: 0.6, grav: 9 }); S.fx.shockwave && S.fx.shockwave(at, '#c8a8ff', 1.4, 0.4); }, i * 45); }
          const along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (along > -0.3 && along < 6.6 && side < 1.05 && p.inv <= 0 && p.state !== 'roll' && !p.air) A().hurtPlayer(fz * (dx * fz - dz * fx > 0 ? 1 : -1), -fx * (dx * fz - dz * fx > 0 ? 1 : -1)); } }
      if (el > W + 1.1) { L.material.opacity = 0; go('recover'); } }
    else if (w.state === 'rain') {   // the fist up at the sky, the head back; the fist comes down, and the sky comes with it
      w.yaw = S.dampAng(w.yaw, face, 4, dt); const up = B.ease.snap(el / 0.35), dn = B.ease.snap((el - 0.42) / 0.12);
      R.set('shL', -2.95 * up + 1.6 * dn, 0, -0.15).set('elL', -0.15 - 0.6 * dn, 0, 0).set('chest', -0.25 * up + 0.35 * dn, 0.2 * up, 0).set('head', -0.55 * up + 0.5 * dn, null, null); R.rootY = -0.3 * dn; for (const n of ['L', 'R']) { R.addTo('th' + n, -0.5 * dn, 0, 0); R.addTo('kn' + n, 1.0 * dn, 0, 0); R.addTo('an' + n, -0.5 * dn, 0, 0); }   /* at the knees, not through the road */ tell = up * (1 - dn * 0.5);
      U.R.fistGlow.material.opacity = 0.8 * up * (1 - dn * 0.6); U.R.fistGlow.scale.setScalar(1.2 + Math.sin(el * 30) * 0.2);
      if (!w.rained && el > 0.45) { w.rained = true; const n = 3 + (w.hp < w.maxHp * 0.5 ? 2 : 0); S.audio.sfx('chime'); R.squash(0.2); S.cam.shake(0.25);
        for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, r = i === 0 ? 0 : 1.6 + Math.random() * 2.4, c = Sg.road(p.pos.x + Math.sin(a) * r + (i === 0 ? p.vx * 0.5 : 0), p.pos.z + Math.cos(a) * r + (i === 0 ? p.vz * 0.5 : 0)); Sg.dropGlass(c[0], c[1], 1.3 + i * 0.12); } }
      if (el > 1.5) { U.R.fistGlow.material.opacity = 0; go('stalk'); } }
    else if (w.state === 'summon') {   // down on one knee, both hands to the road, and the road gives up its glass
      const k = B.ease.anticip(el / 0.5) * (1 - B.ease.anticip((el - 1.1) / 0.4)); R.rootY = -0.85 * k; tell = 0.7 * k;
      R.set('thL', -1.45 * k, 0, 0).set('knL', 1.5 * k, 0, 0).set('anL', 0, 0, 0).set('thR', 0.15 * k, 0, 0).set('knR', 1.9 * k, 0, 0).set('anR', 0.4 * k, 0, 0).set('chest', 0.5 * k, 0, 0).set('shL', -0.85 * k, 0, -0.2).set('elL', -0.1, 0, 0).set('shR', -1.05 * k, 0, 0.3).set('elR', -0.2, 0, 0).set('wrR', -0.2, 0, 0).set('head', 0.2 * k, null, null);
      if (!w.summoned && el > 0.6) { w.summoned = true; for (const sd of [-1, 1]) Sg.glass(S.clamp(w.pos.x + sd * 3, SX() - 4.5, SX() + 4.5), w.pos.z + 1.2); S.audio.sfx('ashRise'); S.cam.shake(0.4); S.story.event('heraldSummon', w);
        S.fx.shockwave && S.fx.shockwave(V(w.pos.x, w.pos.y + 0.1, w.pos.z), '#c8a8ff', 4.5, 0.7); }
      if (el > 1.5) { w.summoned = false; go('stalk'); } }
    else if (w.state === 'stagger') {   // the light is in its glass: it reels back, a knee goes, the head lolls, the core burns gold
      const k = B.ease.snap(el / 0.25) * (1 - B.ease.anticip((el - 1.8) / 0.5)), sh = Math.sin(w.t * 22) * 0.05; breath = 1; R.rootY = -0.35 * k; R.rootZ = -0.3 * k;
      R.set('chest', -0.4 * k, 0.2 * k, sh).set('head', -0.3 * k, 0.4 * k, 0.25 * k + sh).set('shR', -0.6 * k, 0, 0.9 * k).set('elR', -0.2, 0, 0).set('shL', -0.3 * k, 0, -0.9 * k); R.addTo('thR', -0.35 * k, 0, 0); R.addTo('thL', 0.2 * k, 0, 0);
      if (el > 2.3) go('stalk'); }
    else if (w.state === 'dead') {   // to its knees; forward; and then it is glass on the stones
      const k = B.ease.anticip(el / 0.7), k2 = S.clamp((el - 0.7) / 0.9, 0, 1); R.rootY = -0.86 * k; R.set('thL', -0.15 * k, 0, 0).set('knL', 1.62 * k, 0, 0).set('anL', 0.5 * k, 0, 0).set('thR', -0.1 * k, 0, 0).set('knR', 1.62 * k, 0, 0).set('anR', 0.5 * k, 0, 0).set('chest', 0.45 * k + 0.35 * k2, 0, 0).set('head', 0.55 * k, 0, 0.25 * k).set('shR', -1.0 * k, 0, 0.3).set('elR', -0.1, 0, 0).set('wrR', 0, 0, 0).set('shL', 0.15, 0, -0.25).set('elL', -0.2, 0, 0);
      g.scale.setScalar(1 - k2 * k2 * 0.7); R.update(dt, { breath: 0 }); g.position.copy(w.pos); g.rotation.y = w.yaw;
      if (Math.random() < dt * 30) S.fx.mote(V(w.pos.x + (Math.random() - 0.5) * 2, w.pos.y + Math.random() * 3, w.pos.z + (Math.random() - 0.5) * 2), '#c8a8ff', 0.3, 0.6);
      if (w.line) w.line.material.opacity = 0;
      if (el > 1.6 && !w.gone) { w.gone = true; S.gfx.scene.remove(g); if (w.line) S.gfx.scene.remove(w.line); } return; }
    if (w.state !== 'slam' && w.line) w.line.material.opacity = Math.max(0, w.line.material.opacity - dt * 3);
    if (w.soft > 0.4) tell = Math.max(tell, 0.3);
    if (w.state !== 'enter') { const c = Sg.road(w.pos.x, w.pos.z); w.pos.x = c[0]; w.pos.z = Math.min(c[1], 30); }
    w.pos.y = H(w.pos.x, w.pos.z); g.position.copy(w.pos); g.rotation.y = w.yaw;
    R.tell(tell); R.update(dt, { speed, stride: 1.9, full: 2.1, look, breath, heavy: 1.4, armSwing: 0.35 });
  };
  Sg.onParry = function (w, p) {
    if (w.kind !== 'herald') return; S.fx.unwarn(w); w.state = 'stagger'; w.st = w.t; w.parried = (w.parried || 0) + 1; S.story.event('heraldParry', w);
  };
  Sg.hurt = function (w, dmg, nx, nz, o) {
    if (w.kind === 'cocoon') return cocoonHurt(w, dmg, nx, nz, o);
    o = o || {}; if (w.dead || w.state === 'enter' || w.state === 'roar') return false;
    if (o.ward) { w.softT = 3; w.soft = 1; S.fx.unwarn(w); w.state = 'stagger'; w.st = w.t; S.story.event('heraldWard', w); return true; }   // through her ward: the light gets into its glass and it reels
    if (w.soft < 0.5) { const p = A().player, at = V((w.pos.x + p.pos.x) / 2, w.pos.y + 1.6, (w.pos.z + p.pos.z) / 2); S.fx.burst(at, ['#ffffff', '#c8a8ff'], 12, 3, 0.18, { life: 0.3 }); S.audio.sfx('clang'); A().hitstop = 0.04; if (w.g.userData.R) w.g.userData.R.flinch(nx, nz, 0.25); S.story.event('heraldHard', w); return false; }
    w.hp -= dmg * (w.state === 'stagger' ? 1.5 : 1); S.fx.flash(w.g, 0.09); S.audio.sfx('hit'); S.ui.boss(w); if (w.g.userData.R) w.g.userData.R.flinch(nx, nz, 0.8);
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
