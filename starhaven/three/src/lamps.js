// Chapter 4, part 2: The Lamplighter. When the Herald broke, every lamp on the Lamp Road went out, and what was left of
// its glass grew up the posts and closed over the lamps like a fist. She cuts each one out and paints its flame back
// by hand. Each lamp has its own trouble: one is only glass; one has a pack sleeping round it; one is fed by a heart of
// glass high over a door, out of a sword's reach; one stands under the broken gate, where the sky is not finished.
// A lit lamp does a ward's work: shards lying in its light do not crawl back together. Last, the wall in the square.
(function (S) {
  'use strict';
  const Lp = S.lampl = { built: false, active: false, shells: [], heart: null, wall: null, wallOpen: false, rainT: 0 };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const A = () => S.actors, SX = () => S.star.SX, H = (x, z) => S.star.height(x, z);
  Lp.DEFS = [{ hp: 6, pack: 2, rain: true }, { hp: 5, pack: 1, heart: true }, { hp: 5, pack: 3 }, { hp: 4 }];   // by lamp, north to south
  Lp.LIGHT = 8.5;   // how far a lit lamp's light keeps shards down
  const glassMat = () => new THREE.MeshToonMaterial({ color: '#2a1a4c', emissive: '#4a1a8a', emissiveIntensity: 0.55, transparent: true, opacity: 0.86, gradientMap: S.gfx.gmap });

  // glass grown up a lamp post: crystals climbing it in a spiral, and a fist of them shut round the lamp itself
  function shellModel() {
    const g = new THREE.Group(), shell = new THREE.Group(), mat = glassMat(); g.add(shell);
    const add = (r, x, y, z, sy, rot) => { const c = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), mat); c.scale.set(1, sy, 1); c.position.set(x, y, z); c.rotation.set(rot, rot * 2.3, -rot * 0.7); c.castShadow = true; shell.add(c); S.gfx.ink(c, 0.7, '#b89aff'); return c; };
    for (let i = 0; i < 12; i++) { const a = i * 1.9, y = 0.25 + i * 0.27, r = 0.3 - i * 0.008; add(r, Math.sin(a) * 0.2, y, Math.cos(a) * 0.2, 1.5 + (i % 3) * 0.3, (i % 5) * 0.14 - 0.25); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(0.34, Math.sin(a) * 0.55, 0.3, Math.cos(a) * 0.55, 1.4 + (i % 2) * 0.5, a * 0.2); }   // where it came up out of the cobbles
    add(0.62, 0, 3.95, 0, 1.35, 0.2); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(0.26, Math.sin(a) * 0.5, 3.95 + (i % 2 ? 0.25 : -0.2), Math.cos(a) * 0.5, 2.0, a); }
    const glow = S.gfx.glowSprite('#c05aff', 2.6, 0.3); glow.position.y = 3.95; g.add(glow);
    g.userData = { shell, glow, mat }; return g;
  }
  function addShell(lamp, i) {
    const a = A(), def = Lp.DEFS[i], y = H(lamp.x, lamp.z), g = shellModel(); g.position.set(lamp.x, y, lamp.z); S.gfx.scene.add(g);
    const w = { id: 'w' + a.wolves.length, kind: 'lampglass', mod: Lp, g, pos: V(lamp.x, y, lamp.z), yaw: 0, hp: def.hp, maxHp: def.hp, state: 'idle', t: i * 1.7, st: 0, aggro: true, aimY: 1.3, h: 2.6, size: 1.1, readable: true, lamp, li: i, def, packed: false, col: S.world.circle(lamp.x, lamp.z, 0.7, 2.6) };
    a.wolves.push(w); Lp.shells.push(w);
    if (def.heart) addHeart(w);
    return w;
  }
  // the heart: a knot of bright glass high on the house front behind the lamp, and a thread of glass down to the shell
  function addHeart(shell) {
    const a = A(), lamp = shell.lamp, sd = Math.sign(lamp.lx), x = SX() + sd * 4.95, y = H(lamp.x, lamp.z) + 6.1, z = lamp.z + 1.2, g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), S.gfx.glow('#ff6ac8')); core.scale.y = 1.4; g.add(core);
    for (let i = 0; i < 5; i++) { const an = i / 5 * Math.PI * 2, c = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), glassMat()); c.scale.y = 2.2; c.position.set(0, Math.sin(an) * 0.42, Math.cos(an) * 0.42); c.rotation.x = an; g.add(c); S.gfx.ink(c, 0.7, '#ffb0e8'); }
    const glow = S.gfx.glowSprite('#ff6ac8', 3.4, 0.6); g.add(glow); g.position.set(x, y, z); S.gfx.scene.add(g);
    const pts = [V(lamp.x, H(lamp.x, lamp.z) + 4.5, lamp.z), V((lamp.x + x) / 2, y - 1.3, lamp.z + 0.6), V(x - sd * 0.2, y, z)];
    const thread = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.035, 5), S.gfx.glow('#ff8ad8')); S.gfx.scene.add(thread);
    const w = { id: 'w' + a.wolves.length, kind: 'lampheart', mod: Lp, g, pos: V(x - sd * 0.25, y, z), yaw: 0, hp: 1, maxHp: 1, state: 'idle', t: 0, st: 0, aggro: true, aimY: 0, h: 0.8, size: 1.3, readable: true, shell, thread, core, glow };
    a.wolves.push(w); Lp.heart = w; return w;
  }

  // lamps: `lit` is the list of lamp numbers already relit (a checkpoint); every other lamp gets its glass
  Lp.build = function (lit) {
    for (const w of Lp.shells) { w.dead = true; w.gone = true; S.gfx.scene.remove(w.g); if (w.col) w.col.r = 0; } Lp.shells = [];
    if (Lp.heart) { S.gfx.scene.remove(Lp.heart.g, Lp.heart.thread); Lp.heart.dead = true; Lp.heart.gone = true; Lp.heart = null; }
    Lp.built = true; Lp.wallOpen = false; Lp.rainT = 0;
    S.star.lamps.forEach((l, i) => { if (!(lit || []).includes(i)) addShell(l, i); });
  };
  Lp.left = () => S.star.lamps.filter(l => !l.lit).length;
  Lp.glassNear = (p, r) => S.siege.foes.some(w => !w.dead && w.kind === 'glassling' && w.state !== 'shattered' && Math.hypot(w.pos.x - p.x, w.pos.z - p.z) < r);

  Lp.updateFoe = function (w, dt) {
    w.t += dt; const el = w.t - w.st;
    if (w.kind === 'lampheart') {
      if (w.dead) { if (!w.gone && el > 0.4) { w.gone = true; S.gfx.scene.remove(w.g); } return; }
      w.g.rotation.x += dt * 1.4; w.g.rotation.y += dt * 0.6; const k = 1 + Math.sin(w.t * 5) * 0.12; w.core.scale.set(k, 1.4 * k, k); w.glow.material.opacity = 0.5 + Math.sin(w.t * 5) * 0.2; w.thread.material.opacity = 1; return; }
    const U = w.g.userData;
    if (w.state === 'idle') { U.glow.material.opacity = (w.def.wall ? 0 : 0.26) + Math.sin(w.t * 1.8) * 0.07; if (w.crack > 0) { w.crack -= dt; U.shell.position.x = Math.sin(w.t * 60) * 0.035 * w.crack; } }
    else if (w.state === 'dead') { U.shell.children.forEach((c, i) => { if (c.isMesh && c.geometry.type !== 'OctahedronGeometry') return; c.position.y -= dt * (2.5 + i % 4); c.position.x *= 1 + dt * 1.6; c.position.z *= 1 + dt * 1.6; c.rotation.x += dt * 3; c.scale.multiplyScalar(Math.max(0, 1 - dt * 1.5)); });
      U.glow.material.opacity = Math.max(0, 0.3 - el); if (el > 1.1 && !w.gone) { w.gone = true; S.gfx.scene.remove(w.g); } }
  };
  Lp.hurt = function (w, dmg, nx, nz, o) {
    o = o || {}; if (w.dead) return false;
    if (w.kind === 'lampheart') {
      if (!o.arrow) { if (!(Lp.toldT > 0)) { Lp.toldT = 2.5; S.story.event('heartHigh', w); } return false; }
      w.dead = true; w.state = 'dead'; w.st = w.t; w.noTarget = true; if (S.cam.lock === w) S.cam.lock = null; S.gfx.scene.remove(w.thread); S.audio.sfx('crack'); S.audio.sfx('crumble');
      S.fx.burst(w.pos.clone(), ['#ff6ac8', '#ffffff', '#c8a8ff'], 40, 5, 0.22, { life: 0.9, grav: 5 }); S.fx.shockwave && S.fx.shockwave(w.pos.clone(), '#ff8ad8', 2.6, 0.5, true);
      S.story.event('heartDown', w); return true; }
    if (w.def.wall && !Lp.wallOpen) return false;
    if (w.def.heart && Lp.heart && !Lp.heart.dead) {   // fed from above: it closes as fast as she cuts
      S.audio.sfx('clang'); S.fx.burst(V(w.pos.x, w.pos.y + 1.3, w.pos.z), ['#ff8ad8', '#ffffff'], 8, 2.5, 0.14, { life: 0.3 }); A().hitstop = 0.04; S.story.event('shellHard', w); return false; }
    w.hp -= o.ward ? 2 : Math.max(0.5, dmg); w.crack = 0.3; S.fx.flash(w.g, 0.09); S.audio.sfx(o.ward ? 'ward' : 'crack');
    const mid = w.def.wall ? V(A().player.pos.x, w.pos.y + 1.6, w.pos.z) : V(w.pos.x, w.pos.y + 1.3, w.pos.z);
    S.fx.burst(mid, ['#c8a8ff', '#ffffff', '#6a3ac8'], 12, 3.2, 0.15, { life: 0.4 });
    if (w.def.wall) { S.cam.shake(0.35); Lp.wall.cracks(1 - w.hp / w.maxHp); S.story.event('wallHit', w); }
    if (w.hp <= 0) { w.dead = true; w.state = 'dead'; w.st = w.t; w.noTarget = true; if (S.cam.lock === w) S.cam.lock = null; if (w.col) w.col.r = 0; S.audio.sfx('crumble');
      if (w.def.wall) { Lp.wall.shatter(); S.story.event('wallDown', w); return true; }
      S.fx.burst(V(w.pos.x, w.pos.y + 3.9, w.pos.z), ['#c8a8ff', '#ffffff', '#6a3ac8'], 30, 4.5, 0.22, { life: 0.9, grav: 6 }); S.fx.burst(mid, ['#c8a8ff', '#2a1a4c'], 26, 4, 0.2, { life: 0.8, grav: 6 });
      S.story.event('shellDown', w); }
    return true;
  };

  // ---------------------------------------------------------------- the wall in the square: black glass over her mural
  function kingTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.clearRect(0, 0, 512, 256);
    const cx = 256, line = 'rgba(214,190,255,0.9)';
    x.lineJoin = 'round'; x.lineWidth = 2.2; x.strokeStyle = line; x.fillStyle = 'rgba(4,2,10,0.96)'; x.shadowColor = '#a070ff'; x.shadowBlur = 14;
    x.beginPath(); x.moveTo(cx - 20, 92); x.lineTo(cx - 48, 104); x.lineTo(cx - 58, 128); x.lineTo(cx - 74, 256); x.lineTo(cx + 74, 256); x.lineTo(cx + 58, 128); x.lineTo(cx + 48, 104); x.lineTo(cx + 20, 92); x.closePath(); x.fill(); x.stroke();   // the long coat
    x.beginPath(); x.ellipse(cx, 70, 17, 24, 0, 0, Math.PI * 2); x.fill(); x.stroke();   // the head: too narrow
    x.beginPath(); x.moveTo(cx - 19, 54); for (let i = 0; i < 5; i++) { x.lineTo(cx - 15 + i * 7.5, 20 + (i % 2 ? 10 : 0) - (i === 2 ? 8 : 0)); x.lineTo(cx - 11.2 + i * 7.5, 50); } x.lineTo(cx + 19, 54); x.closePath(); x.fill(); x.stroke();   // the crown: shards
    x.shadowBlur = 0; x.strokeStyle = 'rgba(214,190,255,0.35)'; x.lineWidth = 1; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(cx - 40 + i * 13, 132); x.lineTo(cx - 56 + i * 18.5, 256); x.stroke(); }   // folds, like facets
    x.shadowColor = '#ffffff'; x.shadowBlur = 16; x.fillStyle = '#ffffff'; for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(cx + sd * 6.5, 68, 2.6, 1.5, 0, 0, Math.PI * 2); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function crackTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, x: c.getContext('2d'), t, n: 0 };
  }
  // the glass comes over the wall (at once, on a reload), and with it something to hit
  Lp.growWall = function (now) {
    if (Lp.wall) return Lp.wall; const X = SX(), Wz = S.star.WALL.z, y = H(X, Wz), a = A(), g = new THREE.Group(); g.position.set(X, y, Wz - 0.47); g.rotation.y = Math.PI; S.gfx.scene.add(g);
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.6), new THREE.MeshBasicMaterial({ color: '#0c0618', transparent: true, opacity: 0, fog: false })); sheet.position.y = 3.2; g.add(sheet);
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.6), new THREE.MeshBasicMaterial({ color: '#7a4ad8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sheen.position.set(0, 3.2, 0.01); g.add(sheen);
    const king = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 5.6), new THREE.MeshBasicMaterial({ map: kingTex(), transparent: true, opacity: 0, depthWrite: false, fog: false })); king.position.set(0, 3.2, 0.03); g.add(king);
    const ck = crackTex(), cracks = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.6), new THREE.MeshBasicMaterial({ map: ck.t, transparent: true, depthWrite: false, fog: false })); cracks.position.set(0, 3.2, 0.05); g.add(cracks);
    const glow = S.gfx.glowSprite('#8a5aff', 15, 0); glow.position.set(0, 3.2, 1.4); g.add(glow);
    const shell = new THREE.Group(); g.add(shell);
    const w = { id: 'w' + a.wolves.length, kind: 'lampglass', mod: Lp, g, pos: V(X, y, Wz - 0.9), yaw: 0, hp: 7, maxHp: 7, state: 'idle', t: 0, st: 0, aggro: true, aimY: 1.6, h: 5, size: 3.4, readable: true, def: { wall: true }, noTarget: true };
    g.userData = { shell, glow, mat: sheet.material }; a.wolves.push(w);
    Lp.wall = { g, sheet, sheen, king, glow, foe: w, k: now ? 1 : 0, kingK: 0, kingOn: false, gone: false,
      cracks(f) { const x = ck.x, n = Math.round(f * 7); while (ck.n < n) { ck.n++; let px = 120 + S.rnd(ck.n * 7) * 272, py = 60 + S.rnd(ck.n * 13) * 130; x.strokeStyle = 'rgba(240,230,255,0.9)'; x.lineWidth = 1.6; x.shadowColor = '#c8a8ff'; x.shadowBlur = 6;
          for (let b = 0; b < 5; b++) { let ax = px, ay = py, an = S.rnd(ck.n * 3 + b) * 6.28; x.beginPath(); x.moveTo(ax, ay); for (let s = 0; s < 6; s++) { an += (S.rnd(ck.n + b * 5 + s) - 0.5) * 1.1; ax += Math.cos(an) * 26; ay += Math.sin(an) * 20; x.lineTo(ax, ay); } x.stroke(); } } ck.t.needsUpdate = true; },
      shatter() { this.gone = true; const at = V(X, y + 3.2, Wz - 0.8); S.cam.shake(1.1); S.fx.slow && S.fx.slow(0.3, 0.9); S.audio.sfx('slam');
        for (let i = -3; i <= 3; i++) S.fx.burst(V(X + i * 1.8, y + 1.5 + ((i + 3) % 3) * 1.4, Wz - 0.8), ['#c8a8ff', '#ffffff', '#1a1230', '#6a3ac8'], 26, 6, 0.3, { life: 1.2, grav: 9 });
        S.fx.shockwave && S.fx.shockwave(at, '#c8a8ff', 7, 0.9, true); S.gfx.scene.remove(g); } };
    return Lp.wall;
  };
  Lp.showKing = on => { if (Lp.wall) Lp.wall.kingOn = on; };
  Lp.openWall = () => { Lp.wallOpen = true; if (Lp.wall) Lp.wall.foe.noTarget = false; };
  Lp.clearWall = () => { const wl = Lp.wall; if (!wl) return; if (!wl.gone) S.gfx.scene.remove(wl.g); wl.foe.dead = true; wl.foe.gone = true; Lp.wall = null; Lp.wallOpen = false; };

  // people come out to a lamp that is lit again, and stand looking up at it
  const FOLK = [['folk1', { top: '#6a5a9a', apron: null, beard: null }], ['folk2', { top: '#8a6a9a', shawl: '#c8a8e8' }], ['folk4', { top: '#d8803a' }], ['folk2', { top: '#5a7a9a', shawl: '#e8dcc8' }]];
  Lp.wake = function (li, now) {
    const lamp = S.star.lamps[li], a = A(), X = SX();
    for (let k = 0; k < 2; k++) { const [look, over] = FOLK[(li + k) % 4], sd = k ? 1 : -1, hz = lamp.z + (k ? 3.6 : -3.2), id = 'lit' + li + k, tx = X + sd * (2.9 + k * 0.5), tz = hz + 0.4;
      let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, X + sd * 5.0, hz, sd > 0 ? -Math.PI / 2 : Math.PI / 2, { over, talk: null });
      Object.assign(n, { hidden: false, fixed: false, pose: null, patrol: null, walkSpeed: 1.2 }); n.fig.anim.storyExpr = 'joy'; n.lookUp = lamp;
      if (now) { n.pos.set(tx, H(tx, tz), tz); n.walkTo = null; } else { n.pos.set(X + sd * 5.0, H(X + sd * 5.0, hz), hz); n.walkTo = { x: tx, z: tz }; }
      n.yaw = n.home = Math.atan2(lamp.x - tx, lamp.z - tz); }
  };

  // ---------------------------------------------------------------- every frame
  Lp.tick = function (dt) {
    if (!Lp.built) return; const p = A().player; if (Lp.toldT > 0) Lp.toldT -= dt;
    const wl = Lp.wall; if (wl && !wl.gone) { wl.k = Math.min(1, wl.k + dt / 2.6); wl.kingK = S.clamp(wl.kingK + (wl.kingOn ? dt / 1.8 : -dt / 0.6), 0, 1); wl.foe.t += 0;
      wl.sheet.material.opacity = wl.k * 0.95; wl.sheen.material.opacity = wl.k * (0.07 + Math.sin(performance.now() / 700) * 0.03); wl.king.material.opacity = wl.kingK; wl.glow.material.opacity = wl.k * 0.3 + wl.kingK * 0.15; }
    // lamplight does a ward's work
    for (const q of S.siege.foes) if (!q.dead && !q.broken && q.kind === 'glassling' && q.state === 'shattered' && S.star.lamps.some(l => l.lit && Math.hypot(l.x - q.pos.x, l.z - q.pos.z) < Lp.LIGHT)) { q.broken = true; S.story.event('lampBroke', q); }
    if (!Lp.active || S.story.busy) return;
    for (const w of Lp.shells) { if (w.dead) continue; const d = Math.hypot(p.pos.x - w.pos.x, p.pos.z - w.pos.z);
      if (!w.packed && d < 9) { w.packed = true; const n = w.def.pack || 0, sd = -Math.sign(w.lamp.lx);
        for (let k = 0; k < n; k++) S.siege.glass(w.pos.x + sd * (1.6 + (k % 2) * 2.2), w.pos.z + (k - (n - 1) / 2) * 2.6 + (p.pos.z > w.pos.z ? -1.2 : 1.2));
        S.story.event('lampNear', w); }
      if (w.def.rain && d < 13) { Lp.rainT -= dt; if (Lp.rainT <= 0) { Lp.rainT = 2.8; const [ax, az] = S.siege.road(p.pos.x + (p.vx || 0) * 0.5, p.pos.z + (p.vz || 0) * 0.5); S.siege.dropGlass(ax, az, 1.5);
          const [bx, bz] = S.siege.road(w.pos.x + (Math.random() - 0.5) * 7, w.pos.z + (Math.random() - 0.5) * 9); S.siege.dropGlass(bx, bz, 1.9); if (!w.rained) { w.rained = true; S.story.event('lampRain', w); } } } }
  };
})(window.SH);
