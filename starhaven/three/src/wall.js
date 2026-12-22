'use strict';
// Starhaven (3D): Chapter 2, night on the north wall (built far off, at x around WX). A long wall-walk high over the
// dark, crenellations on the north side, the lit city behind. The Iron King's glass comes up the north face on
// ladders it grows as it climbs: glasslings, in waves, and then the Glasswright's Hound, sent to find her.
// The Five fight beside her, each with one thing they do: Iris calls where the next ladder will be (a gold beam a
// moment early); Garrick bashes the nearest with his shield; Thane speaks a word in the old tongue that breaks shards for good;
// Vesper's shadows pin one in place.
// The Hound: a great dog of black glass. Its glass only softens in light: lure it into a painted ward and it can be
// cut; out of the light every cut rings off it. Its pounce can be parried.
(function (S) {
  const WX = 2100, Y = 6, HALF = 19;
  const W = S.wall = { WX, Y, built: false, active: false, foes: [], wave: 0 };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const A = () => S.actors;
  W.LADDERS = [-14, -5, 5, 14];   // where the glass climbs, in local x
  W.inside = (x, z) => Math.abs(x - WX) < HALF + 1 && Math.abs(z) < 3.2;
  W.height = (x, z) => W.inside(x, z) ? Y : -20;
  W.clamp = (x, z) => [S.clamp(x, WX - HALF - 0.6, WX + HALF + 0.6), S.clamp(z, -2.65, 2.55)];   // right up to the rail, the battlements and the towers' feet, not short of them
  W.ARENA = { y: () => Y, clamp: (x, z) => W.clamp(x, z), foes: () => W.foes };

  // ---------------------------------------------------------------- the place
  W.build = function () {
    if (W.built) return; W.built = true; const scene = W.scene = new THREE.Group(); S.gfx.scene.add(scene);
    const put = (o, lx, z, y, r) => { o.position.set(WX + lx, y || 0, z); if (r) o.rotation.y = r; scene.add(o); return o; };
    const stone = S.gfx.texMat('#6a6078', 'stone', 10, 2), dark = S.gfx.texMat('#4a4258', 'stone', 10, 3);
    { const body = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 + 4, Y + 14, 6.4), dark); body.receiveShadow = true; S.gfx.ink(body, 1.2); put(body, 0, 0, (Y - 14) / 2);
      const walk = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2 + 4, 6.4), S.gfx.texMat('#8a8098', 'paving', 14, 2)); walk.rotation.x = -Math.PI / 2; walk.receiveShadow = true; put(walk, 0, 0, Y + 0.01); }
    // crenellations on the north side, a low rail on the city side
    for (let x = -HALF - 1; x <= HALF + 1; x += 1.6) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.3, 0.5), stone); m.castShadow = true; S.gfx.ink(m, 0.6); put(m, x, 3.05, Y + 0.65); }
    { const rail = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 + 4, 0.7, 0.3), stone); S.gfx.ink(rail, 0.6); put(rail, 0, -3.05, Y + 0.35); }
    // braziers along the walk (the defenders' light), and towers at each end
    for (const x of [-16, -8, 0, 8, 16]) { const br = M(new THREE.CylinderGeometry(0.35, 0.22, 0.5, 8), '#3a2c24', { inkW: 0.5 }); put(br, x, -2.2, Y + 0.8); const st = M(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 5), '#2a2020', { ink: false }); put(st, x, -2.2, Y + 0.3);
      const coal = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 10), S.gfx.glow('#c8401a')); put(coal, x, -2.2, Y + 1.04); const fl = S.gfx.flame(0.42); put(fl, x, -2.2, Y + 1.05); if (S.gfx.glowSprite) put(S.gfx.glowSprite('#ff9a48', 2.6, 0.6), x, -2.2, Y + 1.2); }
    for (const sd of [-1, 1]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, Y + 22, 10), S.gfx.texMat('#5a5070', 'stone', 3, 6)); S.gfx.ink(tw, 1.2); put(tw, sd * (HALF + 4), 0, (Y + 22) / 2 - 12);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(4, 5, 10), S.gfx.texMat('#2a2048', 'shingle', 3, 2)); S.gfx.ink(cap, 1); put(cap, sd * (HALF + 4), 0, Y + 12.5); }
    // a wall that is held: the Dusk House's banners on the city rail, crates and bundles of arrows between the braziers,
    // spears leaned ready, a rack of shields at each tower
    for (const x of [-12, -4, 4, 12]) { const pole = M(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 6), '#2a2034', { ink: false }); put(pole, x, -3.05, Y + 1.6);
      const bn = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.6), new THREE.MeshToonMaterial({ color: '#4a2e7a', side: THREE.DoubleSide, gradientMap: S.gfx.gmap })); put(bn, x + 0.48, -3.05, Y + 2.3); W.banners = W.banners || []; W.banners.push(bn);
      const st = new THREE.Mesh(new THREE.CircleGeometry(0.2, 5), new THREE.MeshBasicMaterial({ color: '#d0d4f0', side: THREE.DoubleSide })); put(st, x + 0.48, -3.0, Y + 2.5); }
    for (const x of [-12.2, -4.2, 3.8, 11.8]) { 
      const bu = new THREE.Group(); put(bu, x + 1.5, -2.6, Y); for (let k = 0; k < 9; k++) { const ar = M(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 4), '#8a6a3a', { ink: false }); ar.position.set((k % 3 - 1) * 0.05, 0.45, (Math.floor(k / 3) - 1) * 0.05); ar.rotation.z = (k % 3 - 1) * 0.06; bu.add(ar);
          const fl = M(new THREE.ConeGeometry(0.03, 0.08, 3), '#f0f0f8', { ink: false }); fl.position.set(ar.position.x, 0.92, ar.position.z); bu.add(fl); }
        const tie = M(new THREE.TorusGeometry(0.1, 0.015, 4, 10), '#5a3a2a', { ink: false }); tie.rotation.x = Math.PI / 2; tie.position.y = 0.4; bu.add(tie); }
    for (const sd of [-1, 1]) { for (let k = 0; k < 3; k++) { const sp = M(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 5), '#5a4030', { ink: false }); sp.rotation.z = sd * 0.25; put(sp, sd * (HALF - 0.8) - sd * k * 0.3, -2.7, Y + 1.15);
        const tip = M(new THREE.ConeGeometry(0.05, 0.25, 4), '#c8c8d8', { ink: false }); tip.rotation.z = sd * 0.25; put(tip, sd * (HALF - 0.8) - sd * k * 0.3 - sd * 0.3, -2.7, Y + 2.35); }
      for (let k = 0; k < 3; k++) { const sh = M(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 14), ['#4a2e7a', '#6a6a7a', '#7a3a3a'][k], { inkW: 0.5 }); sh.rotation.set(Math.PI / 2 - 0.2, 0, 0); put(sh, sd * (HALF - 2.2) + k * 0.55 * -sd, -2.75, Y + 0.45); } }
    // ---- the stone itself: each merlon capped and stepped, snow on the tops and drifted at their feet, an arrow slit
    // in every other one, moss in the joints; a worn path down the middle of the walk, warm pools of firelight under
    // the braziers, lanterns hung along the rail between the banners (all flat or out of the way of a fight)
    { const deco = new THREE.Group(); scene.add(deco); const put = (o, lx, z, y, r) => { o.position.set(WX + lx, y || 0, z); if (r) o.rotation.y = r; deco.add(o); return o; };
      const snow = '#eef0fa', capC = '#8a84a0';
      let i = 0; for (let x = -HALF - 1; x <= HALF + 1; x += 1.6, i++) {
        const cap = M(new THREE.BoxGeometry(1.04, 0.12, 0.62), capC, { inkW: 0.4 }); put(cap, x, 3.05, Y + 1.36);
        const sn = M(new THREE.BoxGeometry(0.92, 0.1, 0.5), snow, { ink: false }); put(sn, x + (S.rnd(i) - 0.5) * 0.06, 3.05, Y + 1.47);
        const dr = M(new THREE.SphereGeometry(0.5, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), snow, { ink: false }); dr.scale.set(1.1 + S.rnd(i + 9) * 0.6, 0.22, 0.55); put(dr, x + 0.8, 2.7, Y);
        if (i % 2 === 0) { const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.62), new THREE.MeshBasicMaterial({ color: '#120c1e' })); put(sl, x, 2.79, Y + 0.72, Math.PI); const sl2 = sl.clone(); put(sl2, x, 3.31, Y + 0.72); }
        if (i % 3 === 1) { const ms = M(new THREE.BoxGeometry(0.5, 0.08, 0.06), '#4a5a4a', { ink: false }); put(ms, x + 0.1, 2.79, Y + 0.12); } }
      for (let x = -HALF; x <= HALF; x += 2.3) { const dr = M(new THREE.SphereGeometry(0.4, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), snow, { ink: false }); dr.scale.set(1.4, 0.18, 0.45); put(dr, x + S.rnd(x + 50) * 0.8, -2.8, Y); }
      const path = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2 + 2, 1.5), new THREE.MeshBasicMaterial({ color: '#a89ab8', transparent: true, opacity: 0.22, depthWrite: false })); path.rotation.x = -Math.PI / 2; put(path, 0, -0.3, Y + 0.015);
      for (const x of [-16, -8, 0, 8, 16]) { const pool = new THREE.Mesh(new THREE.CircleGeometry(1.8, 24), new THREE.MeshBasicMaterial({ color: '#ff9a48', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; put(pool, x, -1.8, Y + 0.02); }
      for (const x of [-8, 0, 8]) { const hook = M(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5), '#2a2034', { ink: false }); put(hook, x, -3.05, Y + 1.25);
        const arm = M(new THREE.BoxGeometry(0.04, 0.04, 0.5), '#2a2034', { ink: false }); put(arm, x, -2.85, Y + 1.78);
        const lan = M(new THREE.CylinderGeometry(0.12, 0.1, 0.26, 6), '#3a2c3a', { inkW: 0.4 }); put(lan, x, -2.62, Y + 1.56); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), S.gfx.glow('#ffd890')); put(gl, x, -2.62, Y + 1.56);
        if (S.gfx.glowSprite) put(S.gfx.glowSprite('#ffc070', 1.6, 0.5), x, -2.62, Y + 1.56); }
      S.gfx.mergeStatic(deco); }
    // the city behind, lit; the dark north in front, and far off a cold glitter where the glass is waking
    W.beyond(put);
    for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.4 + (i % 4) * 0.3, 0), S.gfx.glow('#9a8aff', 0.7)); put(s, -60 + i * 4, 60 + (i * 17 % 30), 2 + (i % 5)); }
    // the glass ladders up the north face: thin and bright, growing when a wave comes
    W.ladderMeshes = W.LADDERS.map(x => { const g = new THREE.Group(); put(g, x, 3.6, 0);
      for (const sx of [-0.4, 0.4]) { const r = M(new THREE.BoxGeometry(0.08, Y + 6, 0.08), '#2a1a48', { mat: S.gfx.mat('#2a1a48', { emissive: '#5a3aa8', ei: 0.8 }), inkCol: '#b89aff', inkW: 0.8 }); r.position.set(sx, (Y + 6) / 2 - 6, 0); g.add(r); }
      for (let y = -5; y < Y; y += 0.7) { const rung = M(new THREE.BoxGeometry(0.8, 0.06, 0.06), '#2a1a48', { mat: S.gfx.mat('#2a1a48', { emissive: '#5a3aa8', ei: 0.8 }), ink: false }); rung.position.y = y; g.add(rung); }
      g.scale.y = 0.01; g.visible = false; return g; });
    // Iris's call: a gold beam where the next one climbs
    W.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 14, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); S.gfx.scene.add(W.beam);
  };
  // ---------------------------------------------------------------- what the wall is for: the city it keeps, and what it keeps out
  W.beyond = function (put) {
    const D = S.decor, T = S.town, R = k => S.rnd(k + 400), st = '#6a6078', lt = '#9a90b0', dk = '#4a4258';
    // the wall itself goes on, past both towers, as far as the air lets her see
    { const P = D.painter(); for (const sd of [-1, 1]) { P.at(WX + sd * 72, 0, 0); P.box(dk, 90, 20, 6.4, 0, -4.4, 0); P.box(lt, 90, 0.3, 6.7, 0, 5.4, 0); for (let k = -44; k <= 44; k += 2.2) P.box(st, 1.2, 1.4, 0.6, k, 6.2, 3); P.box(st, 90, 0.7, 0.3, 0, 5.9, -3.05);
        for (const k of [-24, 14]) { const x = k * sd; P.cyl(st, 3.4, 3.9, 27, 10, x, 0, 0); P.cyl(lt, 4, 3.5, 0.8, 10, x, 12, 0); P.add(new THREE.ConeGeometry(4.3, 5.4, 10), '#2a2048', x, 16, 0); } } P.done({ cast: false, inkW: 1 });
    }
    // the two towers at the ends of the walk: a door she can see was used tonight, slits with a light in them, stone rings, a gallery under the roof
    { const P = D.painter(), G = D.painter(); for (const sd of [-1, 1]) { const cx = WX + sd * (HALF + 4); P.at(cx, Y, 0, -sd * Math.PI / 2);   /* +z here is toward her */
        P.box(lt, 2.1, 3, 0.5, 0, 1.4, 3.25); P.box('#3a2a30', 1.5, 2.5, 0.5, 0, 1.25, 3.34); for (const x of [-0.5, 0, 0.5]) P.box('#5a4048', 0.42, 2.4, 0.5, x, 1.2, 3.38); for (const y of [0.6, 1.8]) P.box('#26222e', 1.44, 0.12, 0.5, 0, y, 3.42); P.arch(lt, 1.05, 0.2, 0.5, 0, 2.9, 3.3); P.box('#8a8098', 2.6, 0.16, 1, 0, 0.08, 3.6);
        for (const y of [4.2, 8.6]) P.cyl(lt, 3.5, 3.6, 0.3, 10, 0, y, 0); P.cyl(lt, 4, 3.3, 0.8, 10, 0, 9.6, 0); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; P.box(st, 0.9, 0.9, 0.5, Math.sin(a) * 3.8, 10.4, Math.cos(a) * 3.8, { ry: a }); }
        G.at(cx, Y, 0, -sd * Math.PI / 2); for (const [x, y, a] of [[0, 6.2, 0], [-1.9, 5.4, -0.6], [1.9, 7.2, 0.6]]) { P.box(lt, 0.7, 1.6, 0.3, Math.sin(a) * 3.2, y, Math.cos(a) * 3.2, { ry: a }); G.box('#ffc878', 0.3, 1.1, 0.1, Math.sin(a) * 3.36, y, Math.cos(a) * 3.36, { ry: a }); } }
      P.done({ cast: false, inkW: 0.7 }); G.done({ ink: false, cast: false, mat: new THREE.MeshBasicMaterial({ vertexColors: true }) }); }
    // what the watch has left along the walk: crates, a barrel of water, a coil of rope, a bench, blankets, a pot on its iron
    D.inst(D.crateGeo(), '#ffffff', [[-13.6, -2.5, 0.2, 0], [-5.6, -2.55, -0.1, 0], [-5.55, -2.5, 0.5, 0.72], [2.4, -2.5, 0.15, 0], [10.4, -2.55, 0.3, 0], [18.2, 2.3, 0.4, 0], [-18.4, 2.2, -0.3, 0]].map(q => ({ x: WX + q[0], y: Y + 0.36 + q[3], z: q[1], ry: q[2], c: '#8a6448' })), { mat: D.tinted('#ffffff'), inkW: 0.4 });
    D.inst(D.barrelGeo(), '#ffffff', [[-10.2, -2.55], [6, -2.6], [14, -2.55]].map(q => ({ x: WX + q[0], y: Y + 0.5, z: q[1], c: '#7a5842' })), { mat: D.tinted('#ffffff'), inkW: 0.4 });
    { const P = D.painter(); P.at(WX, Y, 0); for (const x of [-7.2, 9.6]) { P.box('#6a4a38', 1.7, 0.1, 0.42, x + 1, 0.46, -2.62); for (const q of [-0.65, 0.65]) P.box('#4a3428', 0.12, 0.44, 0.36, x + 1 + q, 0.22, -2.62); P.box('#7a4a5c', 0.6, 0.14, 0.44, x + 1.4, 0.58, -2.62); P.box('#4a5a8a', 0.5, 0.1, 0.42, x + 1.36, 0.7, -2.62); }
      for (const x of [-15, 1.2, 12.8]) for (let k = 0; k < 3; k++) P.add(new THREE.TorusGeometry(0.26 - k * 0.03, 0.05, 5, 12), k % 2 ? '#b09468' : '#c0a478', x, 0.05 + k * 0.09, 2.5, { rx: Math.PI / 2 });
      for (let k = 0; k < 9; k++) P.box(k % 3 ? '#8a8098' : '#a49ab4', 0.3 + R(k) * 0.24, 0.2 + R(k + 9) * 0.14, 0.26, -17 + k * 4.2 + R(k + 20), 0.1, 2.55 + R(k + 30) * 0.12, { ry: R(k + 40) * 3 }); P.done({ inkW: 0.4 }); }
    // the flags of the walk are not one grey sheet: some stones paler, some sunk, snow in the joints
    { const a = [], b = []; for (let k = 0; k < 120; k++) { const x = -HALF + R(k + 60) * HALF * 2, z = -2.6 + R(k + 160) * 5; (k % 3 ? a : b).push({ x: WX + x, y: Y + 0.014 + (k % 5) * 0.0012, z, rx: -Math.PI / 2, ry: 0, sx: k % 3 ? 0.9 + R(k) * 0.5 : 0.5 + R(k) * 1.1, sy: k % 3 ? 0.5 + R(k + 5) * 0.3 : 0.12, c: ['#7a7090', '#a094b4', '#6e6686'][k % 3] }); }
      const g = new THREE.PlaneGeometry(1, 1); D.inst(g, '#ffffff', a, { ink: false, cast: false, mat: new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: S.gfx.gmap, transparent: true, opacity: 0.42, depthWrite: false }) }); D.inst(g, '#eef0fa', b, { ink: false, cast: false, mat: S.gfx.mat('#eef0fa', {}) }); }
    // the city, below on its own ground: rows of roofs going back from the foot of the wall, streets with their lamps lit
    const gy = (x, z) => -12.5 + S.clamp((-z - 12) / 90, 0, 1) * 7 + (S.noise2(x * 0.02, z * 0.03) - 0.5) * 2, near = (x, z) => gy(x, z) - 0.3;
    T.land(WX, -90, near, 260, 174, { a: '#565280', b: '#403c66' });
    const rows = []; for (let k = 0; k < 9; k++) rows.push(...T.rows(WX - 78 + (k % 2) * 4, WX + 78, -13 - k * 9.2, -13 - k * 9.2, { y: near, far: () => k > 3, seed: 11 + k * 3, lit: 0.42, mix: k < 2 ? ['tall', 'hip', 'wide', 'tall', 'shop'] : undefined, step: 9.8 })); rows.forEach((h, i) => { if (i % 2) h.ry += Math.PI; }); T.houses(rows, { seed: 5 });
    const la = []; for (let k = 0; k < 8; k++) for (let j = 0; j < 8; j++) { const x = WX - 63 + j * 18 + R(k * 9 + j) * 4, z = -17.6 - k * 9.2; la.push([x, near(x, z), z]); } T.lamps(la);
    // the north: a white slope going down into the dark, dead trees, stones, the road nobody takes now, and its milestones
    const ny = (x, z) => -13 - S.clamp((z - 6) / 80, 0, 1) * 6 + (S.noise2(x * 0.035, z * 0.035) - 0.5) * 5; T.land(WX, 82, ny, 260, 160, { a: '#c8ccec', b: '#8e94c8', tex: 'snow', tile: 9 });
    const tr = [], stn = [], pine = []; for (let k = 0; k < 90; k++) { const x = WX + (R(k + 300) - 0.5) * 190, z = 12 + R(k + 420) * 84; if (Math.abs(x - WX - Math.sin(z * 0.05) * 14) < 4) continue; if (k % 3 === 0) tr.push([x, ny(x, z) - 0.2, z, 0.9 + R(k) * 1.1]); else if (k % 3 === 1) stn.push({ x, y: ny(x, z) + 0.2, z, s: 0.6 + R(k) * 1.6, ry: k, sy: 0.7 }); else pine.push({ x, y: ny(x, z) - 0.3, z, s: 0.9 + R(k) * 0.9, ry: k, c: ['#5a6a98', '#4a5a88', '#6a7aa8'][k % 9 / 3 | 0] }); }
    T.trees(tr, { bare: true, cols: ['#3a3450', '#46405c'] }); D.inst(new THREE.DodecahedronGeometry(0.8, 0), '#7a7aa4', stn, { inkW: 0.6, cast: false });
    { const P = D.painter(); P.cyl('#6a5a6a', 0.2, 0.3, 1.4, 6, 0, 0.7, 0); for (let k = 0; k < 4; k++) { P.add(new THREE.ConeGeometry(2 - k * 0.42, 2.2, 8), '#ffffff', 0, 2 + k * 1.25, 0); P.add(new THREE.ConeGeometry(1.5 - k * 0.34, 0.8, 8), '#ffffff', 0, 2.8 + k * 1.25, 0); } D.inst(P.geo(), '#ffffff', pine, { mat: D.tinted('#ffffff'), inkW: 0.7, cast: false }); }
    { const g = new THREE.PlaneGeometry(4.4, 90, 4, 46); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + 52, x = WX + Math.sin(z * 0.05) * 14 + p.getX(i); p.setXYZ(i, x, ny(x, z) + 0.14, z); } g.computeVertexNormals(); const m = new THREE.Mesh(g, S.gfx.texMat('#6a6a9a', 'cobble', 1, 20)); m.receiveShadow = true; S.gfx.scene.add(m); }
  };
  W.growLadder = function (i, on) { const g = W.ladderMeshes[i]; g.visible = true; g.userData.on = on; };

  // ---------------------------------------------------------------- the Five, each with their move
  W.ALLY = { garrick: { x: -9 }, iris: { x: 9 }, thane: { x: 2, z: -1.6 }, vesper: { x: -2, z: -1.6 } };
  const ally = id => A().npcs.find(n => n.id === id);
  W.allyTick = function (dt) {
    const live = W.foes.filter(w => !w.dead && w.state !== 'shattered' && w.state !== 'climb');
    // Garrick: every few seconds, a shield-bash into the nearest one to him
    const g = ally('garrick'); W.gT = (W.gT == null ? 4 : W.gT) - dt;
    if (g && !g.hidden) { const home = V(WX + W.ALLY.garrick.x, Y, 0.6);
      if (W.gHit) { const t = W.gHit; t.k += dt / 0.35; g.pos.lerpVectors(t.from, t.to, Math.min(1, t.k)); g.fig.anim.mode = 'attack'; g.fig.anim.k = Math.min(1, t.k); if (t.k >= 1) { const w = t.w; if (!w.dead && w.state !== 'shattered') { (w.mod || S.roofs).hurt(w, w.kind === 'hound' ? 0 : 1, Math.sin(g.yaw), Math.cos(g.yaw), { bash: true }); if (w.kind === 'hound') { w.state = 'stagger'; w.st = w.t; } }
          S.fx.burst(V(w.pos.x, Y + 1, w.pos.z), ['#ffd890', '#ffffff'], 14, 3, 0.2, { life: 0.4 }); S.audio.sfx('thud'); S.cam.shake(0.25); W.gHit = null; S.story.event('allyGarrick'); } }
      else { const t = live.filter(w => w.kind !== 'hound' || w.state === 'prowl').sort((a, b) => a.pos.distanceTo(g.pos) - b.pos.distanceTo(g.pos))[0];
        if (W.gT < 0 && t && t.pos.distanceTo(g.pos) < 9) { W.gT = 5 + Math.random() * 2; g.yaw = Math.atan2(t.pos.x - g.pos.x, t.pos.z - g.pos.z); W.gHit = { w: t, k: 0, from: g.pos.clone(), to: t.pos.clone().addScaledVector(V(Math.sin(g.yaw), 0, Math.cos(g.yaw)), -1.1) }; }
        else { g.pos.lerp(home, Math.min(1, dt * 1.5)); g.fig.anim.mode = 'idle'; if (t) g.yaw = S.dampAng(g.yaw, Math.atan2(t.pos.x - g.pos.x, t.pos.z - g.pos.z), 4, dt); } }
      g.fig.anim.armed = true; g.yFix = Y; }
    // Thane: a word in the old tongue, gold letters in the air over the shards, and they break for good (or the Hound's glass softens for a moment)
    W.tT = (W.tT == null ? 6 : W.tT) - dt; const th = ally('thane');
    if (th && !th.hidden && W.tT < 0) { const sh = W.foes.filter(w => !w.dead && w.state === 'shattered'), hd = W.foes.find(w => w.kind === 'hound' && !w.dead && w.state !== 'climb'), t = sh[0] || hd || live[0];
      if (t) { W.tT = 8 + Math.random() * 2; if (t.state === 'shattered') t.broken = true; else if (t.kind === 'hound') t.softT = 3; else { S.roofs.hurt(t, 1, 0, 1, { word: true }); if (!t.dead && t.state !== 'shattered') { t.state = 'stagger'; t.st = t.t; } }   /* shards break for good; a whole one cracks and reels; the Hound's glass softens */
        const gl = S.gfx.glowSprite ? S.gfx.glowSprite('#ffe8a0', 2.6, 1) : null; if (gl) { gl.position.set(t.pos.x, Y + 1.6, t.pos.z); S.gfx.scene.add(gl); setTimeout(() => S.gfx.scene.remove(gl), 700); }
        S.fx.burst(V(t.pos.x, Y + 1.4, t.pos.z), ['#ffe8a0', '#ffffff', '#c8a8ff'], 22, 3, 0.22, { life: 0.6 }); S.audio.sfx('word'); th.pose = 'cheer'; setTimeout(() => { th.pose = null; }, 600); S.story.event('allyThane'); } }
    // Vesper: his shadows pin one
    W.vT = (W.vT == null ? 5 : W.vT) - dt; const ve = ally('vesper');
    if (ve && !ve.hidden && W.vT < 0) { W.vT = 7 + Math.random() * 2; const hd = W.foes.find(w => w.kind === 'hound' && !w.dead && w.state === 'prowl');
      if (hd) { hd.state = 'bound'; hd.st = hd.t; S.fx.burst(V(hd.pos.x, Y + 1, hd.pos.z), ['#0e0818', '#4a3a7a'], 20, 3, 0.3, { life: 0.6 }); S.audio.sfx('thud'); S.story.event('vesperBind', hd); } else S.roofs.bindOne(W.foes); }
    for (const id of ['iris', 'thane', 'vesper']) { const n = ally(id); if (n && !n.hidden) { n.yFix = Y; const t = live[0]; if (t) n.yaw = S.dampAng(n.yaw, Math.atan2(t.pos.x - n.pos.x, t.pos.z - n.pos.z), 3, dt); n.fig.anim.armed = id !== 'thane'; } }
  };
  // Iris calls the next ladder: a gold beam there for a moment before they come
  W.call = function (i) { const x = WX + W.LADDERS[i]; W.beam.position.set(x, Y + 5, 2.6); W.beam.material.opacity = 0.55; W.beamT = 1.8; S.audio.sfx('chime'); S.story.event('irisCall', i); };
  // a wave: Iris calls, the ladders grow, and they come over the parapet
  W.startWave = function (n) {
    W.wave = n; W.waveDone = false; const lad = n === 1 ? [1, 2] : [0, 1, 2, 3], per = n === 1 ? 2 : [2, 1, 2, 1]; W.pending = lad.reduce((s, li, k) => s + (Array.isArray(per) ? per[k] : per), 0);
    lad.forEach((li, k) => setTimeout(() => { if (!W.active) return; W.call(li); W.growLadder(li, true);
      const cnt = Array.isArray(per) ? per[k] : per; for (let c = 0; c < cnt; c++) setTimeout(() => { if (!W.active) return; const w = S.roofs.spawn(W.LADDERS[li] + (c - 0.5) * 1.4, 2.2, W.ARENA, WX); w.yaw = Math.PI; W.pending--; if (c === cnt - 1) setTimeout(() => W.growLadder(li, false), 1500); }, 1600 + c * 900); }, k * 2200));
  };

  // ---------------------------------------------------------------- the Glasswright's Hound
  W.houndModel = () => houndModel();   // (the studio shows it on its own)
  // ---- the Glasswright's Hound: a hound of black glass the size of a cart horse, on a real four-legged skeleton.
  // Shoulders, elbows, wrists; a jaw full of shard teeth that opens; spines down its back that bristle when it means
  // it; a tail of shards that never stops; claws. The core in its chest is what the light softens.
  function houndModel() {
    const B = S.brig, gm = () => S.gfx.mat('#160e2a', { emissive: '#2a1450', ei: 0.7 }), mo = w => ({ mat: gm(), inkCol: '#c8a8ff', inkW: w || 1.1 });
    const facet = (geo, sx, sy, sz, w) => { const m = M(geo, '#160e2a', mo(w)); m.scale.set(sx, sy, sz); return m; };
    const R = B.quad({ h: 1.55, len: 1.75, neck: 0.75, w: 0.42, leg: [0.82, 0.74, 0.34], r: 0.13, col: '#160e2a', colD: '#160e2a', mo: mo(1), sides: 5 });
    const J = R.J, g = R.g;
    // the deep chest and the narrow hips, joined by a ribbed waist; the core, glowing through the ribs
    { const ch = facet(new THREE.IcosahedronGeometry(0.72, 0), 0.95, 1.0, 1.15, 1.4); ch.position.set(0, -0.05, 0.05); J.chest.g.add(ch); R.chestMesh = ch; R.chestS = ch.scale.clone();
      const hp = facet(new THREE.IcosahedronGeometry(0.55, 0), 0.95, 0.85, 1.05); hp.position.set(0, 0.02, -0.05); J.hips.g.add(hp);
      const waist = facet(new THREE.OctahedronGeometry(0.45, 0), 0.75, 0.65, 1.9); waist.position.set(0, -0.02, -0.82); J.chest.g.add(waist);
      for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const rb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.55, 0.03), S.gfx.glow('#b48aff')); rb.position.set(sd * 0.5, -0.1, 0.35 - i * 0.22); rb.rotation.z = sd * 0.35; J.chest.g.add(rb); R.glow(rb, { pulse: 0.3 }); }
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), S.gfx.glow('#c8a8ff')); core.position.set(0, -0.15, 0.62); J.chest.g.add(core); R.glow(core, { hot: '#ffffff', scale: 0.5, pulse: 0.4 }); R.core = core;
      const cg = S.gfx.glowSprite('#b48aff', 1.8, 0.5); core.add(cg); R.glow(cg, { scale: 0.5, pulse: 0.5 });
      // a ruff of shards round the neck
      for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.6, sp = facet(new THREE.ConeGeometry(0.1, 0.6, 4), 1, 1, 0.6, 0.7); sp.position.set(Math.sin(a) * 0.5, 0.3 + Math.cos(a) * 0.12, 0.45 + Math.cos(a) * 0.05); sp.rotation.set(-0.9, 0, -a * 0.6); J.chest.g.add(sp); } }
    // the spines down its back, half on the chest, half on the hips; they stand up when it bristles
    R.spines = []; for (let i = 0; i < 8; i++) { const par = i < 5 ? J.chest.g : J.hips.g, z = i < 5 ? 0.35 - i * 0.28 : 0.3 - (i - 5) * 0.3, hgt = 0.75 - Math.abs(i - 3) * 0.07;
      const pv = new THREE.Group(); pv.position.set(0, i < 5 ? 0.62 : 0.42, z); par.add(pv); const sp = facet(new THREE.ConeGeometry(0.1, hgt, 4), 1, 1, 0.5, 0.8); sp.position.y = hgt / 2; pv.add(sp); pv.rotation.x = -0.9; R.spines.push(pv); }
    // the head: a long faceted skull, a muzzle, ears laid back, eyes of light, and a jaw of teeth that opens
    { const sk = facet(new THREE.OctahedronGeometry(0.36, 0), 0.85, 0.75, 1.15); sk.position.set(0, 0.08, 0.1); J.head.g.add(sk);
      const mz = facet(new THREE.ConeGeometry(0.24, 0.75, 5), 1, 1, 0.75); mz.rotation.x = Math.PI / 2; mz.position.set(0, 0.0, 0.55); J.head.g.add(mz);
      for (const sd of [-1, 1]) { const ear = facet(new THREE.ConeGeometry(0.11, 0.5, 4), 1, 1, 0.6, 0.8); ear.position.set(sd * 0.2, 0.32, -0.05); ear.rotation.set(-0.7, 0, -sd * 0.3); J.head.g.add(ear);
        const eye = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), S.gfx.glow('#ffffff')); eye.position.set(sd * 0.17, 0.12, 0.38); J.head.g.add(eye); const es = S.gfx.glowSprite('#e8d8ff', 0.45, 0.8); eye.add(es); R.glow(es, { scale: 1.2 }); }
      J.jaw.g.position.set(0, -0.1, 0.15);
      const jw = facet(new THREE.ConeGeometry(0.2, 0.7, 5), 1, 1, 0.5); jw.rotation.x = Math.PI / 2; jw.position.set(0, -0.06, 0.38); J.jaw.g.add(jw);
      for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.13, 3), S.gfx.glow('#e8d8ff')); t.position.set((i - 2) * 0.06, 0.04, 0.3 + Math.abs(i - 2) * -0.04 + 0.12); J.jaw.g.add(t); }
      for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.13, 3), S.gfx.glow('#e8d8ff')); t.rotation.x = Math.PI; t.position.set((i - 2) * 0.06, -0.12, 0.62 + Math.abs(i - 2) * -0.05); J.head.g.add(t); }
      const mouth = S.gfx.glowSprite('#c05aff', 0.9, 0); mouth.position.set(0, -0.08, 0.5); J.head.g.add(mouth); R.mouth = mouth;
      const nk = facet(new THREE.OctahedronGeometry(0.3, 0), 0.9, 0.9, 1.5); nk.position.set(0, 0.25, 0.25); nk.rotation.x = -0.75; J.neck.g.add(nk); }
    // claws on every paw, and plates on the forelegs
    for (const n of ['fl', 'fr', 'bl', 'br']) { for (let i = 0; i < 3; i++) { const c = facet(new THREE.ConeGeometry(0.035, 0.18, 3), 1, 1, 1, 0.5); c.rotation.x = Math.PI / 2 + 0.4; c.position.set((i - 1) * 0.07, -0.08, 0.27); J[n + '3'].g.add(c); }
      const pl = facet(new THREE.OctahedronGeometry(0.16, 0), 0.9, 1.6, 0.8); pl.position.set(0, -0.3, 0.08); J[n + '1'].g.add(pl); }
    // the tail: six shards, each swinging off the last
    { const links = B.chain(J.tail1.g, 6, 0.32, i => { const c = facet(new THREE.ConeGeometry(0.11 - i * 0.012, 0.42, 4), 1, 1, 0.6, 0.6); c.rotation.x = Math.PI; c.position.y = -0.16; return c; }, 0, 0, 0);
      R.tail = R.dangle(J.hips.g, links, { gain: 0.05, k: 30, c: 4, max: 0.8, lag: 0.8, sway: 0.08 }); }
    const soft = new THREE.Mesh(new THREE.SphereGeometry(1.9, 16, 10), new THREE.MeshBasicMaterial({ color: '#ffe8a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); soft.position.y = 1.4; g.add(soft);
    const sh = S.gfx.blob(1.4); sh.position.y = 0.03; g.add(sh);
    R.rest('neck', -0.35, 0, 0).rest('head', 0.45, 0, 0);
    R.begin(); R.update(0.016, { gait: 'quad' });
    g.userData = { body: R.body, core: R.core, soft, R }; return g;
  }
  W.spawnHound = function () {
    const g = houndModel(); S.gfx.scene.add(g); W.growLadder(3, true); W.call(3);
    const w = { id: 'w' + A().wolves.length, kind: 'hound', mod: W, g, pos: V(WX + W.LADDERS[3], Y, 2), yaw: Math.PI, hp: 26, maxHp: 26, state: 'climb', t: 0, st: 0, aggro: true, aimY: 1.4, h: 2.4, size: 2, boss: true, name: 'THE GLASSWRIGHT\'S HOUND', soft: 0 };
    A().wolves.push(w); W.foes.push(w); W.hound = w; return w;
  };
  W.updateFoe = function (w, dt) {
    const p = A().player, g = w.g, U = g.userData, R = U.R, B = S.brig; w.t += dt; const el = w.t - w.st; w.parryWin = false;
    const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz) || 0.01, face = Math.atan2(dx, dz), wind = 0.9 * S.diff().windup;
    w.softT = Math.max(0, (w.softT || 0) - dt); w.soft = S.damp(w.soft, S.ash.wardNear(V(w.pos.x, Y, w.pos.z), 2.8) || w.softT > 0 ? 1 : 0, 5, dt); U.soft.material.opacity = w.soft * 0.28; U.core.material.color.set(w.soft > 0.5 ? '#ffe8a0' : '#c8a8ff');
    let speed = 0, tell = 0, bristle = 0.15, jaw = 0.05, breath = 0.3, lift = 0, pitch = 0, roll = 0; R.begin();
    const go = st => { w.state = st; w.st = w.t; };
    if (w.state === 'climb') {   // up over the parapet: forelegs hooked over the stones, hauling the rest after
      const k = Math.min(1, el / 1.4); g.position.y = Y - 3 + k * 3; pitch = -0.7 * (1 - k); R.set('fl1', -1.3 * (1 - k), 0, 0).set('fr1', -1.1 * (1 - k), 0, 0).set('fl2', 0.6 * (1 - k), 0, 0).set('fr2', 0.8 * (1 - k), 0, 0); jaw = 0.3;
      if (el > 1.4) { go('roar'); S.audio.sfx('howl'); S.cam.shake(0.6); S.ui.boss(w); R.squash(0.3); } }
    else if (w.state === 'roar') {   // reared up on its forelegs braced, head flung up, jaws wide, every spine up
      const k = B.ease.snap(el / 0.35); pitch = -0.25 * k; R.set('neck', -0.9 * k, 0, 0).set('head', -0.2 * k, 0, 0).set('fl1', -0.4 * k, 0, 0.15 * k).set('fr1', -0.4 * k, 0, -0.15 * k); jaw = 0.75 * k; bristle = 1; tell = 0.5 + Math.sin(el * 30) * 0.3; breath = 1;
      if (el > 1.2) go('prowl'); }
    else if (w.state === 'prowl') {   // along the wall toward her, low, shoulders rolling; stopped, it stares and shows its teeth
      w.yaw = S.dampAng(w.yaw, face, 5, dt); if (d > 4.5) { w.pos.x += dx / d * 4.2 * dt; w.pos.z += dz / d * 4.2 * dt; speed = 4.2; } else { jaw = 0.2 + Math.sin(w.t * 3) * 0.05; bristle = 0.5; R.set('neck', -0.15, 0, 0).set('head', 0.6, 0, 0); }
      lift = -0.08;
      if (el > 1.6 && d < 3.0 && (w.bites || 0) < 2 && Math.random() < dt * 2) { go('bite'); w.bites = (w.bites || 0) + 1; w.hitDone = false; S.fx.warn(w, 0.5 * S.diff().windup); S.audio.sfx('growl'); }
      else if (el > 1.6 && d < 8) { go('crouch'); w.bites = 0; S.fx.warn(w, wind); S.audio.sfx('growl'); } }
    else if (w.state === 'crouch') {   // coiled: the haunches down, the head low and forward, everything along its back stood up
      w.yaw = S.dampAng(w.yaw, face, 8, dt); const k = B.ease.anticip(el / wind); tell = k * (el > wind - 0.3 ? 1 : 0.6); bristle = 0.3 + 0.7 * k; jaw = 0.15 + 0.3 * k;
      lift = -0.35 * k; pitch = -0.12 * k; R.set('bl1', 0.35 + 0.55 * k, 0, 0).set('br1', 0.35 + 0.55 * k, 0, 0).set('bl2', -0.7 - 0.75 * k, 0, 0).set('br2', -0.7 - 0.75 * k, 0, 0).set('bl3', 0.35 + 0.35 * k, 0, 0).set('br3', 0.35 + 0.35 * k, 0, 0)
        .set('fl1', -0.15 - 0.3 * k, 0, 0).set('fr1', -0.15 - 0.3 * k, 0, 0).set('fl2', 0.25 + 0.55 * k, 0, 0).set('fr2', 0.25 + 0.55 * k, 0, 0).set('neck', 0.05 * k, 0, 0).set('head', 0.5, 0, 0);
      if (R.tail) R.tail.back = -0.6 * k;   // the tail goes out straight behind
      if (el > wind - 0.3) w.parryWin = true;
      if (el > wind) { go('pounce'); w.ldx = dx / d; w.ldz = dz / d; w.hitDone = false; S.fx.unwarn(w); S.audio.sfx('swing'); R.squash(-0.35); } }
    else if (w.state === 'pounce') {   // all of it in the air: forelegs reaching, hind legs thrown out behind, jaws open
      if (el < 0.12) w.parryWin = true; const sp = 13, k = Math.min(1, el / 0.45); w.pos.x += w.ldx * sp * dt; w.pos.z += w.ldz * sp * dt; lift = Math.sin(k * Math.PI) * 1.2; pitch = -0.35 + 0.7 * k; jaw = 0.85; bristle = 1;
      R.set('fl1', -1.5, 0, 0).set('fr1', -1.4, 0, 0).set('fl2', 0.2, 0, 0).set('fr2', 0.3, 0, 0).set('bl1', 1.1, 0, 0).set('br1', 1.0, 0, 0).set('bl2', 0.1, 0, 0).set('br2', 0.1, 0, 0).set('neck', 0.1, 0, 0).set('head', 0.3, 0, 0);
      if (!w.hitDone && Math.hypot(p.pos.x - w.pos.x, p.pos.z - w.pos.z) < 1.9 && p.inv <= 0 && p.state !== 'roll' && p.state !== 'parry') { w.hitDone = true; A().hurtPlayer(w.ldx, w.ldz); }
      if (el > 0.45) { go('land'); S.cam.shake(0.4); S.audio.sfx('slam'); R.squash(0.4); S.fx.burst(V(w.pos.x, Y + 0.2, w.pos.z), ['#c8a8ff', '#ffffff', '#8a84a8'], 18, 4, 0.2, { up: 2, life: 0.6, grav: 8 }); S.fx.shockwave && S.fx.shockwave(V(w.pos.x, Y + 0.05, w.pos.z), '#c8a8ff', 2.6, 0.5); } }
    else if (w.state === 'land') {   // a moment after landing, open: forelegs buckled, head down, shaking it off
      const k = 1 - B.ease.anticip(el / 0.9); lift = -0.35 * k; pitch = 0.2 * k; R.set('fl2', 0.25 + 0.9 * k, 0, 0).set('fr2', 0.25 + 0.9 * k, 0, 0).set('fl1', -0.15 - 0.4 * k, 0, 0).set('fr1', -0.15 - 0.4 * k, 0, 0).set('head', 0.5 + 0.3 * k, Math.sin(el * 26) * 0.35 * k, 0); breath = 1; jaw = 0.3;
      if (el > 1.0) go('prowl'); }
    else if (w.state === 'bite') {   // close in: the head drawn back, the jaws wide; then a snap and a lunge
      w.yaw = S.dampAng(w.yaw, face, 9, dt); const W2 = 0.5 * S.diff().windup;
      if (el < W2) { const k = B.ease.anticip(el / W2); tell = k; jaw = 0.9 * k; bristle = 0.6; lift = -0.1 * k; R.set('neck', -0.45 * k, 0, 0).set('head', 0.2, 0, 0); R.rootZ = -0.3 * k; if (el > W2 - 0.25) w.parryWin = true; }
      else { const k = B.ease.snap((el - W2) / 0.12); jaw = 0.9 * (1 - k); lift = 0.16 * k; R.set('neck', 0.35 * k, 0, 0).set('head', 0.55, 0, 0); R.rootZ = 0.55 * k; if (el - W2 < 0.08) w.parryWin = true;
        if (!w.hitDone && el - W2 > 0.06) { w.hitDone = true; S.fx.unwarn(w); S.audio.sfx('swing'); const fwd = (dx * Math.sin(w.yaw) + dz * Math.cos(w.yaw)) / d; if (d < 3.0 && fwd > 0.3 && p.inv <= 0 && p.state !== 'roll' && p.state !== 'parry') A().hurtPlayer(dx / d, dz / d); } }
      if (el > W2 + 0.55) go('prowl'); }
    else if (w.state === 'stagger' || w.state === 'bound') {   // reeling: legs splayed, its head swinging, the glass shivering
      const sh = Math.sin(w.t * 25) * (w.state === 'bound' ? 0.05 : 0.09); roll = sh; lift = -0.2; jaw = 0.4; breath = 1; R.set('head', 0.7, Math.sin(w.t * 7) * 0.4, 0.2).set('fl1', -0.1, 0, 0.3).set('fr1', -0.1, 0, -0.3).set('bl1', 0.35, 0, 0.25).set('br1', 0.35, 0, -0.25);
      if (el > (w.state === 'bound' ? 2.0 : 1.5)) go('prowl'); }
    else if (w.state === 'dead') {   // the legs go out from under it, it sinks flat on the stones, its head down, and then it is glass
      const k = B.ease.anticip(el / 0.6), k2 = S.clamp((el - 0.6) / 0.6, 0, 1); roll = 0.3 * k; lift = -0.95 * k; jaw = 0.5; R.set('neck', 0.45 * k, 0, 0).set('head', 0.35, 0.3 * k, 0)
        .set('fl1', -1.35 * k, 0, 0.25 * k).set('fr1', -1.35 * k, 0, -0.25 * k).set('fl2', 0.1, 0, 0).set('fr2', 0.1, 0, 0).set('bl1', 1.4 * k, 0, 0.3 * k).set('br1', 1.4 * k, 0, -0.3 * k).set('bl2', -0.1, 0, 0).set('br2', -0.1, 0, 0);
      g.scale.setScalar(1 - k2 * 0.9); R.body.rotation.set(0, 0, roll); R.tell(0); R.update(dt, { gait: 'quad', breath: 0 }); R.body.position.y += lift; g.position.set(w.pos.x, Y, w.pos.z); g.rotation.y = w.yaw; houndPlant(w);
      if (el > 1.2 && !w.gone) { w.gone = true; S.gfx.scene.remove(g); } return; }
    const c = W.clamp(w.pos.x, w.pos.z); w.pos.x = c[0]; w.pos.z = c[1];
    if (w.state !== 'climb') g.position.set(w.pos.x, Y, w.pos.z); else { g.position.x = w.pos.x; g.position.z = w.pos.z; }
    g.rotation.y = w.yaw; if (w.soft > 0.4) tell = Math.max(tell, 0.3);
    R.set('jaw', jaw, 0, 0); for (const sp of R.spines) sp.rotation.x = S.damp(sp.rotation.x, -0.9 + bristle * 0.75, 10, dt); if (R.mouth) R.mouth.material.opacity = jaw * 0.7;
    if (R.tail && w.state !== 'crouch') R.tail.back = S.damp(R.tail.back, w.state === 'prowl' && speed ? -0.2 : 0.25, 4, dt);
    R.body.rotation.x = S.damp(R.body.rotation.x, pitch, 10, dt); R.body.rotation.z = S.damp(R.body.rotation.z, roll, 12, dt);
    R.tell(tell); R.update(dt, { speed, stride: 1.4, full: 4, look: V(p.pos.x, p.pos.y + 1, p.pos.z), lookMax: 0.8, breath, gait: 'quad' }); R.body.position.y += lift;
    houndPlant(w);
  };
  // whatever the pose, its paws and jaw stay on the stones: if any would go under, the body rides up instead
  const _hv = new THREE.Vector3();
  function houndPlant(w) {
    if (w.state === 'climb') return; const R = w.g.userData.R; w.g.updateMatrixWorld(true); let low = Infinity;
    for (const n of ['flP', 'frP', 'blP', 'brP']) { R.P[n].getWorldPosition(_hv); low = Math.min(low, _hv.y - 0.08 * w.g.scale.y); }
    R.J.jaw.g.getWorldPosition(_hv); low = Math.min(low, _hv.y - 0.25 * w.g.scale.y);
    R.J.chest.g.getWorldPosition(_hv); low = Math.min(low, _hv.y - 0.95 * w.g.scale.y); R.J.head.g.getWorldPosition(_hv); low = Math.min(low, _hv.y - 0.3 * w.g.scale.y);   // the bite drops the chest and head low: never into the road
    if (low < Y) R.body.position.y += (Y - low) / Math.max(0.1, w.g.scale.y);
  }
  W.onParry = function (w, p) { if (w.kind !== 'hound') return S.roofs.onParry(w, p); w.state = 'stagger'; w.st = w.t; S.fx.unwarn(w); w.parried = (w.parried || 0) + 1; S.story.event('houndParry'); };
  W.hurt = function (w, dmg, nx, nz, o) {
    if (w.kind !== 'hound') return S.roofs.hurt(w, dmg, nx, nz, o);
    o = o || {}; if (w.dead || w.state === 'climb') return false;
    if (o.ward) { w.softT = 3.5; w.soft = 1; w.state = 'stagger'; w.st = w.t; S.fx.unwarn(w); S.story.event('houndWard'); return true; }   // it crossed her ward: the light gets into its glass, and it reels
    if (w.soft < 0.5) {   // out of the light, every cut rings off it
      const p = A().player, at = V((w.pos.x + p.pos.x) / 2, Y + 1.3, (w.pos.z + p.pos.z) / 2); S.fx.burst(at, ['#ffffff', '#c8a8ff'], 12, 3, 0.18, { life: 0.3 }); S.audio.sfx('clang'); A().hitstop = 0.04; S.story.event('houndHard'); return false; }
    w.hp -= dmg * (w.state === 'stagger' || w.state === 'land' || w.state === 'bound' ? 1.5 : 1); S.fx.flash(w.g, 0.09); S.audio.sfx('hit'); S.ui.boss(w); if (w.g.userData.R) w.g.userData.R.flinch(nx, nz, 0.7);
    S.fx.burst(V(w.pos.x, Y + 1.4, w.pos.z), ['#ffe8a0', '#c8a8ff', '#ffffff'], 12, 3, 0.2, { life: 0.4 });
    if (w.hp <= 0) { w.hp = 0; w.dead = true; w.state = 'dead'; w.st = w.t; S.fx.unwarn(w); S.ui.boss(null); S.fx.slow(0.25, 1); S.cam.shake(1.2); S.audio.sfx('crumble'); S.audio.sfx('howl');
      S.fx.burst(V(w.pos.x, Y + 1.4, w.pos.z), ['#c8a8ff', '#ffe8a0', '#1a1230', '#ffffff'], 80, 7, 0.35, { life: 1.2 }); S.story.event('houndDown', w); }
    return true;
  };
  W.tick = function (dt) { if (W.banners) { const t = S.now || 0; W.banners.forEach((b, i) => { b.rotation.y = Math.sin(t * 1.7 + i) * 0.25 * (0.6 + S.wind(t)); }); }
    if (!W.built) return;
    if (W.beamT > 0) { W.beamT -= dt; W.beam.material.opacity = Math.max(0, Math.min(0.55, W.beamT * 0.5)); }
    for (const g of W.ladderMeshes || []) { if (!g.visible) continue; g.scale.y = S.damp(g.scale.y, g.userData.on ? 1 : 0.01, 2.5, dt); if (!g.userData.on && g.scale.y < 0.05) g.visible = false; }
    if (!W.active || S.story.busy) return; W.allyTick(dt);
    const left = W.foes.filter(w => !w.dead).length;
    if (W.wave > 0 && !W.waveDone && left === 0 && W.pending === 0) { W.waveDone = true; S.story.event('waveDone', W.wave); }
  };
})(window.SH);
