'use strict';
// Starhaven (3D): the Dawnhold, the Dawn House's seat Above the Horizon. Always early morning: the sun sits on the
// rim of the world and never clears it. White stone and gold, blossom that never finishes falling, a sea of cloud
// all round. An avenue of arcades from the top of the Stair to the fountain court; the dressing pavilion in the
// west garden; Rowan's painting terrace on the east, over the clouds; and to the north the great gate, which does
// not open outward. It is built only when Wren first arrives, far from the world Below (z around DZ).
(function (S) {
  const DZ = 420, B = { x0: -27, x1: 27, z0: -36, z1: 24 };
  const Dn = S.dawn = { DZ, built: false, petals: null, fountain: null, thorns: [], eclipse: null };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);

  // the ground: level paving in the court and along the avenue, lawns that swell a little, and beyond the walls the
  // land falls away into cloud
  Dn.height = function (x, z) {
    const lz = z - DZ, inside = x > B.x0 - 2 && x < B.x1 + 2 && lz > B.z0 - 2 && lz < B.z1 + 2;
    if (S.garden && S.garden.inside(x, lz)) return S.garden.height(x, lz);
    if (!inside) return -8;
    let h = (S.noise2(x * 0.1, lz * 0.1) - 0.5) * 0.9;
    const pave = Math.max(x > 21 && Math.abs(lz - 2) < 2.2 ? 1 : 0, Math.abs(x) < 4.5 && lz < 0 ? 1 : 0, Math.hypot(x, lz) < 12 ? 1 : 0, Math.abs(x - 16) < 6 && Math.abs(lz - 4) < 5 ? 1 : 0, Math.abs(x) < 4 && lz > 0 ? 1 : 0);
    return pave ? 0 : Math.max(0, h * 0.7);
  };
  Dn.bounds = B;
  Dn.isPaved = (x, lz) => (S.garden && S.garden.isPaved(x, lz)) || (Math.abs(x) < 4.5 && lz < 0) || Math.hypot(x, lz) < 12 || (Math.abs(x - 16) < 6 && Math.abs(lz - 4) < 5) || (Math.abs(x) < 4 && lz > 0);

  Dn.build = function () {
    if (Dn.built) return; Dn.built = true;
    const scene = S.gfx.scene, W = S.world, put = (o, x, lz, r) => { o.position.set(x, W.height(x, DZ + lz), DZ + lz); if (r) o.rotation.y = r; scene.add(o); return o; };
    // the ground: pale gold paving and spring lawn, starred with flowers
    { const geo = new THREE.PlaneGeometry(64, 70, 96, 105); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, DZ - 6);
      const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), lawn = new THREE.Color('#a8d88a'), lawnL = new THREE.Color('#d0eca0'), pave = new THREE.Color('#f6ecd8'), joint = new THREE.Color('#e2d0b0');
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), lz = z - DZ; pos.setY(i, Dn.height(x, z) - 0.01);
        if (Dn.isPaved(x, lz)) { c.copy(pave); if ((Math.floor(x * 0.9) + Math.floor(lz * 0.9)) % 2 === 0) c.lerp(joint, 0.35); if (Math.abs(Math.hypot(x, lz) - 6) < 0.35 || Math.abs(Math.hypot(x, lz) - 11.6) < 0.35) c.set('#e8c070'); }
        else { c.copy(lawn).lerp(lawnL, S.noise2(x * 0.4, lz * 0.4)); }
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
      const g = new THREE.Mesh(geo, S.gfx.texMat('#ffffff', 'paving', 22, 24, { vc: true })); g.receiveShadow = true; scene.add(g); }
    // the lawns: grass that leans in the wind, and flowers standing in it (but not in the hedges, nor under a wall)
    Dn.planted = () => S.garnish.lawn(B.x0 + 0.4, B.x1 - 0.4, DZ + B.z0 + 0.4, DZ + B.z1 - 0.6, W.height, (x, z) => !Dn.isPaved(x, z - DZ), 3400, 700, 31);

    // the walls round it all, gold along the top; the gate in the north wall
    const wall = (x, lz, len, r) => { put(S.props.wall(len, 5), x, lz, r); W.box(x, DZ + lz, len / 2, 0.5, -r, 6); };
    wall(-15.5, B.z1 + 1, 23, 0); wall(15.5, B.z1 + 1, 23, 0);
    wall(B.x0 - 1, -6, 62, Math.PI / 2); wall(B.x1 + 1, -19, 36, Math.PI / 2); wall(B.x1 + 1, 15, 20, Math.PI / 2);   /* the east wall, with the arch to the Sun Garden in it */
    Dn.gate = put(S.props.gate(), 0, B.z1 + 1, 0); W.box(0, DZ + B.z1 + 1, 4, 0.5, 0, 6);
    // the south edge, over the clouds: a low balustrade with a gap where the Stair arrives
    for (const sd of [-1, 1]) { const g = new THREE.Group(); put(g, sd * 15.25, B.z0, 0);
      const rail = M(new THREE.BoxGeometry(23.5, 0.18, 0.5), '#fbf6ec'); rail.position.y = 1.0; g.add(rail);
      for (let i = 0; i < 24; i++) { const b = M(new THREE.CylinderGeometry(0.1, 0.14, 0.9, 8), '#f4ecdc', { ink: i % 4 === 0 }); b.position.set(-11.5 + i, 0.45, 0); g.add(b); }
      W.box(sd * 15.25, DZ + B.z0, 11.8, 0.3, 0, 1.2); }
    // the top of the Stair, going down into the cloud
    { const st = S.props.stair(14, 0.72, 1.0); st.rotation.y = Math.PI; st.position.set(0, -9.55, DZ + B.z0 - 14.2); st.userData.steps.forEach(s => s.visible = true); scene.add(st); }
    // the avenue of arcades, from the Stair to the court
    for (const sd of [-1, 1]) { const a = S.props.arcade(20, 4.2, 5); put(a, sd * 6.2, -22, Math.PI / 2); W.box(sd * 6.2, DZ - 22, 10.6, 0.55, Math.PI / 2, 6); }
    // the fountain court, its blossom trees, benches of white stone
    Dn.fountain = put(S.props.fountain(), 0, 0); W.circle(0, DZ, 3.5, 1);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.52, x = Math.cos(a) * 9, lz = Math.sin(a) * 9; if (lz < -5 && Math.abs(x) < 6) continue; put(S.props.blossomTree(4.6, i * 7 + 1), x, lz, a); W.circle(x, DZ + lz, 0.4, 5); }
    for (let i = 0; i < 14; i++) { const x = S.lerp(B.x0 + 2, B.x1 - 2, S.rnd(i * 4.1 + 90)), lz = S.lerp(B.z0 + 6, B.z1 - 3, S.rnd(i * 2.7 + 90)); if (Dn.isPaved(x, lz) || Math.hypot(x, lz) < 14 || Math.abs(x) < 8) continue; put(S.props.blossomTree(3.6 + S.rnd(i) * 1.8, i * 13 + 5, i % 3 ? null : ['#ffe8b0', '#fff4d8', '#ffd8a0']), x, lz, S.rnd(i) * 6); W.circle(x, DZ + lz, 0.4, 5); }
    // the west garden: a dressing pavilion, six columns under a gold dome
    { const g = new THREE.Group(); put(g, -16, 4);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, c = S.props.column(3.2); c.position.set(Math.cos(a) * 3, 0, Math.sin(a) * 3); g.add(c); W.circle(-16 + Math.cos(a) * 3, DZ + 4 + Math.sin(a) * 3, 0.4, 4); }
      const dome = M(new THREE.SphereGeometry(3.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#e8c070', { emissive: '#6a4a10', ei: 0.2 }); dome.position.y = 3.9; dome.scale.y = 0.6; g.add(dome);
      const lining = new THREE.Mesh(new THREE.SphereGeometry(3.3, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe2c4', side: THREE.BackSide })); lining.position.y = 3.88; lining.scale.y = 0.6; g.add(lining);   // painted inside: a pale morning, with gold ribs up to a sun
      for (let i = 0; i < 12; i++) { const rb = new THREE.Mesh(new THREE.TorusGeometry(3.24, 0.035, 4, 14, Math.PI / 2), S.gfx.glow('#e0a850')); const h = new THREE.Group(); h.position.y = 3.88; h.scale.y = 0.6; h.rotation.y = i / 12 * Math.PI * 2; h.add(rb); g.add(h); }
      { const sun = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), S.gfx.glow('#ffc860')); sun.rotation.x = Math.PI / 2; sun.position.y = 5.72; g.add(sun); }
      const ring = M(new THREE.TorusGeometry(3.3, 0.2, 6, 24), '#fbf6ec'); ring.rotation.x = Math.PI / 2; ring.position.y = 3.9; g.add(ring);
      const floor = M(new THREE.CylinderGeometry(3.5, 3.6, 0.2, 24), '#f6ecd8'); floor.position.y = 0.1; g.add(floor);
      const screen = new THREE.Group(); screen.position.set(-1.2, 0, -1.2); screen.rotation.y = 0.8; g.add(screen);   // a folding screen, painted with three suns
      for (let i = 0; i < 3; i++) { const p = M(new THREE.BoxGeometry(0.9, 2.0, 0.05), ['#f8d8e0', '#fff0d0', '#e0d8f8'][i], { inkW: 0.6 }); p.position.set(-0.9 + i * 0.9, 1.1, 0); p.rotation.y = (i - 1) * 0.35; screen.add(p);
        const sun = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), S.gfx.glow('#e8c070')); sun.position.set(-0.9 + i * 0.9, 1.4, 0.03); sun.rotation.y = (i - 1) * 0.35; screen.add(sun); }
      const gown = M(new THREE.ConeGeometry(0.5, 1.5, 12, 1, true), '#fff6e8', { side: THREE.DoubleSide }); gown.position.set(1.2, 0.95, -1.4); g.add(gown); Dn.gown = gown;   // the gown, waiting on its stand
      const stand = M(new THREE.CylinderGeometry(0.04, 0.04, 1.9, 5), '#c8a050', { ink: false }); stand.position.set(1.2, 0.95, -1.4); g.add(stand); }
    // the east terrace over the clouds: Rowan's easel, a table of paints from three Houses, a balustrade
    { Dn.easel = put(S.props.easel(), 17.5, 5.5, -2.2); W.circle(17.5, DZ + 5.5, 0.6, 2);
      const t = new THREE.Group(); put(t, 19.5, 3.2, -0.6); const top = M(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 16), '#fbf6ec'); top.position.y = 0.85; t.add(top);
      const leg = M(new THREE.CylinderGeometry(0.08, 0.14, 0.85, 8), '#e8c070', { ink: false }); leg.position.y = 0.42; t.add(leg);
      [['#ffd27a', 'Dawn'], ['#9a7aff', 'Dusk'], ['#ff7a4a', 'Cinder']].forEach(([c], i) => { const j = M(new THREE.CylinderGeometry(0.11, 0.12, 0.22, 10), '#fbf6ec', { inkW: 0.5 }); j.position.set(-0.32 + i * 0.32, 1.0, 0); t.add(j);
        const p = new THREE.Mesh(new THREE.CircleGeometry(0.1, 12), S.gfx.glow(c)); p.rotation.x = -Math.PI / 2; p.position.set(-0.32 + i * 0.32, 1.115, 0); t.add(p); });
      W.circle(19.5, DZ + 3.2, 0.8, 1); }
    // clipped hedges along the avenue's lawns, and topiary suns in gold-green
    { const hedges = [], tops = [];
      for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const lz = -31 + i * 3.4, x = sd * 9.0; hedges.push({ x, y: W.height(x, DZ + lz) + 0.45, z: DZ + lz, sx: 1, sy: 1, sz: 1 }); W.box(x, DZ + lz, 0.5, 1.4, 0, 1); }
      for (const [x, lz] of [[-10.5, -3], [10.5, -3], [-10.5, 13], [10.5, 13], [-4.5, 17], [4.5, 17]]) { tops.push({ x, y: W.height(x, DZ + lz) + 1.1, z: DZ + lz, s: 0.7 }); W.circle(x, DZ + lz, 0.6, 2); }
      S.decor.inst(new THREE.BoxGeometry(1.0, 0.9, 2.8), '#5aa86a', hedges);
      S.decor.inst(new THREE.IcosahedronGeometry(1, 1), '#7ac87a', tops, { flat: true });
      S.decor.inst(new THREE.CylinderGeometry(0.3, 0.38, 0.6, 10), '#e8c070', tops.map(t => ({ x: t.x, y: t.y - 0.95, z: t.z }))); }
    // a lily pool by the pavilion, gold fish moving under the pads
    { const px = -16, pz = DZ + 14; const rim = M(new THREE.TorusGeometry(3.2, 0.22, 6, 32), '#fbf6ec'); rim.rotation.x = Math.PI / 2; rim.position.set(px, 0.12, pz); scene.add(rim);
      const water = new THREE.Mesh(new THREE.CircleGeometry(3.1, 32), S.gfx.mat('#7ac0e0', { op: 0.85 })); water.rotation.x = -Math.PI / 2; water.position.set(px, 0.05, pz); scene.add(water); W.circle(px, pz, 3.3, 0.5);
      const pads = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.8 + (i % 3) * 0.7; pads.push({ x: px + Math.cos(a) * r, y: 0.08, z: pz + Math.sin(a) * r, s: 0.5 + (i % 2) * 0.2, sy: 0.05 }); }
      S.decor.inst(new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1, false, 0.3, Math.PI * 1.85), '#5ab070', pads, { ink: false });
      S.decor.inst(new THREE.SphereGeometry(0.12, 8, 6), '#ffb8d0', pads.filter((p, i) => i % 3 === 0).map(p => ({ x: p.x, y: 0.18, z: p.z, s: 1, sy: 0.8 })), { ink: false });
      Dn.fish = []; for (let i = 0; i < 4; i++) { const f = M(new THREE.ConeGeometry(0.08, 0.32, 6), '#ffa040', { ink: false }); f.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(f); g.position.set(px, 0.04, pz); scene.add(g); Dn.fish.push({ g, ph: i * 1.6, c: V(px, 0, pz) }); } }
    // gold sun banners hung on the inside of the walls
    { const hung = []; const c = document.createElement('canvas'); c.width = 64; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#fff6e8'; g.fillRect(0, 0, 64, 160); g.fillStyle = '#e8c070'; g.fillRect(0, 0, 64, 8); g.fillRect(0, 150, 64, 10);
      g.beginPath(); g.arc(32, 70, 16, 0, 6.3); g.fill(); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillRect(32 + Math.cos(a) * 22 - 2, 70 + Math.sin(a) * 22 - 2, 4, 4); }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      for (const [x, lz, r] of [[B.x0 - 0.5, -24, Math.PI / 2], [B.x0 - 0.5, -8, Math.PI / 2], [B.x0 - 0.5, 8, Math.PI / 2], [B.x1 + 0.5, -24, -Math.PI / 2], [B.x1 + 0.5, -8, -Math.PI / 2], [B.x1 + 0.5, 12, -Math.PI / 2], [-12, B.z1 + 0.5, Math.PI], [12, B.z1 + 0.5, Math.PI]]) {
        const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.4), new THREE.MeshBasicMaterial({ map: tex })); b.position.set(x, 2.9, DZ + lz); b.rotation.y = r; scene.add(b); hung.push(b.position); }
      scene.updateMatrixWorld(true); const wp = V(), off = []; scene.traverse(o => { if (o.userData.vine) { wp.setFromMatrixPosition(o.matrixWorld); if (hung.some(h => Math.hypot(h.x - wp.x, h.z - wp.z) < 1.5)) off.push(o); } }); for (const o of off) o.parent.remove(o); }   // the roses are kept clear of the banners
    // ---- the palace of the Dawn House, rising behind the west wall: a white facade with tall arched windows, gold
    // sun discs, two towers and a great gold dome, all catching the low sun
    { const pg = new THREE.Group(); pg.position.set(B.x0 - 12, 0, DZ - 4); pg.rotation.y = Math.PI / 2; scene.add(pg);
      const body = M(new THREE.BoxGeometry(34, 16, 8), '#fbf6ec', { inkW: 1.4 }); body.position.y = 8; pg.add(body);
      const cornice = M(new THREE.BoxGeometry(35, 0.8, 9), '#e8c070', { ink: false }); cornice.position.y = 16.2; pg.add(cornice);
      for (let i = 0; i < 9; i++) { const x = -14 + i * 3.5; const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5), S.gfx.glow('#ffe8b0')); win.position.set(x, 8.5, 4.05); pg.add(win);
        const arch = new THREE.Mesh(new THREE.CircleGeometry(0.8, 14, 0, Math.PI), S.gfx.glow('#ffe8b0')); arch.position.set(x, 11, 4.05); pg.add(arch);
        const col = M(new THREE.CylinderGeometry(0.35, 0.4, 14, 10), '#f4ecdc'); col.position.set(x + 1.75, 7, 4.4); pg.add(col); }
      const dome = M(new THREE.SphereGeometry(7, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#e8c070', { emissive: '#7a5010', ei: 0.35, inkW: 1.4 }); dome.position.y = 16.5; pg.add(dome);
      const drum = M(new THREE.CylinderGeometry(7.2, 7.2, 3, 24), '#fbf6ec'); drum.position.y = 16.5; pg.add(drum);
      const lantern = M(new THREE.CylinderGeometry(0.8, 1, 3, 10), '#fbf6ec'); lantern.position.y = 24.5; pg.add(lantern);
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), S.gfx.glow('#fff0b0')); top.position.y = 26.8; pg.add(top); const tg = S.gfx.glowSprite('#fff0b0', 8, 0.7); tg.position.y = 26.8; pg.add(tg);
      for (const sd of [-1, 1]) { const tw = M(new THREE.CylinderGeometry(2.4, 2.8, 24, 14), '#fbf6ec', { inkW: 1.3 }); tw.position.set(sd * 18, 12, 0); pg.add(tw);
        const cap = M(new THREE.ConeGeometry(3.2, 7, 14), '#e8c070', { emissive: '#7a5010', ei: 0.3 }); cap.position.set(sd * 18, 27.5, 0); pg.add(cap);
        const sun = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), S.gfx.glow('#ffd27a')); sun.position.set(sd * 18, 18, 2.85); pg.add(sun); const sg = S.gfx.glowSprite('#ffd27a', 6, 0.6); sg.position.copy(sun.position); pg.add(sg);
        for (let k = 0; k < 4; k++) { const w2 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.2), S.gfx.glow('#ffe8b0')); w2.position.set(sd * 18, 6 + k * 5, 2.82); pg.add(w2); } }
      const bigSun = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), S.gfx.glow('#ffd27a')); bigSun.position.set(0, 13.4, 4.1); pg.add(bigSun);
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, ray = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 1.4), S.gfx.glow('#ffd27a')); ray.position.set(Math.cos(a) * 3.6, 13.4 + Math.sin(a) * 3.6, 4.1); ray.rotation.z = a - Math.PI / 2; pg.add(ray); }
      Dn.palace = pg; }
    // in the court: four sun-bearers in white stone on gold-banded plinths, holding up the Dawn's sun
    for (const [x, lz] of [[-7.5, -7.5], [7.5, -7.5], [-7.5, 7.5], [7.5, 7.5]]) {
      const g = new THREE.Group(); g.position.set(x, 0, DZ + lz); g.rotation.y = Math.atan2(-x, -lz); scene.add(g); W.circle(x, DZ + lz, 0.9, 4);
      const plinth = M(new THREE.BoxGeometry(1.4, 1.2, 1.4), '#f4ecdc'); plinth.position.y = 0.6; g.add(plinth);
      const band = M(new THREE.BoxGeometry(1.46, 0.14, 1.46), '#e8c070', { ink: false }); band.position.y = 1.1; g.add(band);
      const robe = M(new THREE.ConeGeometry(0.5, 2.2, 12), '#fbf6ec'); robe.position.y = 2.3; g.add(robe);
      const head = M(new THREE.SphereGeometry(0.24, 12, 10), '#fbf6ec'); head.position.y = 3.6; g.add(head);
      for (const sd of [-1, 1]) { const arm = M(new THREE.CylinderGeometry(0.08, 0.1, 1.1, 6), '#fbf6ec'); arm.position.set(sd * 0.28, 3.7, 0); arm.rotation.z = sd * -0.35; g.add(arm); }
      const sun = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), S.gfx.glow('#ffd27a')); sun.position.y = 4.45; g.add(sun); const sg = S.gfx.glowSprite('#ffd27a', 2.4, 0.7); sg.position.y = 4.45; g.add(sg); }
    // grand steps up to a terrace before the west wall, where a gilded door stands shut in the stone
    { const g = new THREE.Group(); g.position.set(B.x0 + 4, 0, DZ - 6); scene.add(g);
      for (let i = 0; i < 5; i++) { const s = M(new THREE.BoxGeometry(2.2 - i * 0.2, 0.2, 8 - i * 0.4), '#f4ecdc', { inkW: 0.8 }); s.position.set(-i * 0.4, 0.1 + i * 0.2, 0); g.add(s); }
      const door = M(new THREE.BoxGeometry(0.2, 4.2, 2.6), '#e8c070', { emissive: '#6a4a10', ei: 0.3 }); door.position.set(-2.95, 3.0, 0); g.add(door);
      const darch = M(new THREE.TorusGeometry(1.4, 0.18, 6, 16, Math.PI), '#fbf6ec'); darch.rotation.y = Math.PI / 2; darch.position.set(-2.9, 5.0, 0); g.add(darch);
      W.box(B.x0 + 3.2, DZ - 6, 1.1, 4, 0, 1.2); }
    // the sun on the rim of the world, never clearing it; and the sea of cloud all round
    { const sun = S.gfx.glowSprite('#fff0c0', 70, 0.9); sun.position.set(140, -4, DZ - 10); scene.add(sun); const sun2 = S.gfx.glowSprite('#ffb890', 160, 0.45); sun2.position.copy(sun.position); scene.add(sun2); Dn.sun = [sun, sun2]; }
    for (let i = 0; i < 70; i++) { const a = S.rnd(i * 3.1) * Math.PI * 2, r = 36 + S.rnd(i * 7.7) * 90, c = S.gfx.glowSprite(i % 3 ? '#ffffff' : '#ffe8f0', 22 + S.rnd(i) * 30, 0.75); c.material.blending = THREE.NormalBlending; c.position.set(Math.cos(a) * r, -9 - S.rnd(i * 2) * 6, DZ + Math.sin(a) * r); c.scale.y *= 0.45; if (c.position.x > 20 && c.position.x < 90 && Math.abs(c.position.z - DZ + 6) < 44) c.position.x += 75;   /* not up through the garden */ scene.add(c); }
    // shafts of morning light, slanting in from the low sun over the east wall
    Dn.rays = [];
    for (let i = 0; i < 7; i++) { const c = document.createElement('canvas'); c.width = 16; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.3, 'rgba(255,240,200,0.55)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 16, 128);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4 + (i % 3), 40), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
      m.position.set(8 + i * 2.4, 8, DZ - 22 + i * 7.5); m.rotation.set(0, Math.PI / 2 - 0.25, -1.15); scene.add(m); Dn.rays.push(m); }
    // light through the arcades, falling across the avenue
    for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const sh = S.decor.shaft(12, 2.2, '#fff0c8', 0.26); sh.position.set(sd * 4.2, 4.2, DZ - 30 + i * 4); sh.rotation.set(0, Math.PI / 2, sd * -0.75); scene.add(sh); }
    // butterflies, pale gold and rose, wandering the lawns
    Dn.flies = [];
    for (let i = 0; i < 12; i++) { const g = new THREE.Group(), col = i % 3 ? '#ffe8a8' : '#ffb8d0'; for (const sd of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.09, 8), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); w.position.x = sd * 0.08; g.add(w); }
      scene.add(g); Dn.flies.push({ g, c: V(S.lerp(B.x0 + 4, B.x1 - 4, S.rnd(i * 3.1)), 0, DZ + S.lerp(B.z0 + 6, B.z1 - 4, S.rnd(i * 5.3))), ph: i * 1.3 }); }
    S.garden.build(); Dn.planted();
    // petals, always falling
    { const n = 260, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 50; p[i * 3 + 1] = Math.random() * 12; p[i * 3 + 2] = DZ + (Math.random() - 0.5) * 60; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); Dn.petals = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffc8d8', size: 0.13, transparent: true, opacity: 0.9, depthWrite: false })); Dn.petals.frustumCulled = false; scene.add(Dn.petals); }
  };

  // the harp, by the avenue's end: a gold frame and strings that catch the light
  Dn.addHarp = function (x, lz, r) {
    if (Dn.harp) return; const g = new THREE.Group(), D = DZ; g.position.set(x + Math.sin(r) * 0.55, S.world.height(x, D + lz), D + lz + Math.cos(r) * 0.55); g.rotation.y = r + Math.PI / 2; S.gfx.scene.add(g);
    const pts = [V(0, 0.1, 0), V(0.05, 0.8, 0), V(0.25, 1.4, 0), V(0.6, 1.55, 0)]; g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.04, 6), '#e8c070', { emissive: '#6a4a10', ei: 0.3 }));
    g.add(M(new THREE.CylinderGeometry(0.05, 0.08, 1.2, 6), '#c8a050')).position.set(0.55, 0.85, 0);
    for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 3), S.gfx.glow('#fff8e0')); const xx = 0.1 + i * 0.065, top = 0.85 + Math.sin((xx / 0.6) * 1.5) * 0.65; s.scale.y = top - 0.2; s.position.set(xx, 0.2 + (top - 0.2) / 2, 0); g.add(s); }
    Dn.harp = { g, x, z: D + lz, t: 0, i: 0 };
  };
  // the doves: a flock wheeling over the fountain, a few on its rim; they go when the light does
  Dn.addDoves = function () {
    const D = DZ; Dn.doves = [];
    for (let i = 0; i < 14; i++) { const g = new THREE.Group(), body = M(new THREE.SphereGeometry(0.14, 8, 6), '#ffffff', { inkW: 0.6 }); body.scale.set(0.8, 0.7, 1.4); g.add(body);
      const head = M(new THREE.SphereGeometry(0.08, 8, 6), '#ffffff', { ink: false }); head.position.set(0, 0.08, 0.18); g.add(head);
      const beak = M(new THREE.ConeGeometry(0.02, 0.06, 4), '#e8a070', { ink: false }); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.07, 0.27); g.add(beak);
      const wings = []; for (const sd of [-1, 1]) { const w = new THREE.Group(); w.position.x = sd * 0.08; g.add(w); const p = M(new THREE.PlaneGeometry(0.42, 0.2), '#f4f6ff', { side: THREE.DoubleSide, inkW: 0.5 }); p.rotation.x = -Math.PI / 2; p.position.x = sd * 0.21; w.add(p); wings.push(w); }
      const perched = i < 4; S.gfx.scene.add(g);
      Dn.doves.push({ g, wings, perched, a: i / 14 * 6.28, r: 6 + (i % 4) * 1.5, h: 6 + (i % 3) * 1.5, sp: 0.35 + (i % 5) * 0.05, ph: i, home: perched ? V(Math.cos(i * 1.6) * 1.0, S.world.height(0, D) + 2.55, D + Math.sin(i * 1.6) * 1.0) : null, flee: null });
    }
  };
  Dn.scatterDoves = function () { for (const d of Dn.doves || []) { d.perched = false; d.flee = V(Math.cos(d.a) * 2, 3 + Math.random() * 2, Math.sin(d.a) * 2); } };
  // Rowan's light: a gold flare in his raised hand
  Dn.flare = function (who) {
    if (!who) { if (Dn.flareS) Dn.flareS.visible = false; return; }
    if (!Dn.flareS) { Dn.flareS = S.gfx.glowSprite('#fff0b0', 7, 0.9); S.gfx.scene.add(Dn.flareS); } Dn.flareS.visible = true; Dn.flareWho = who;
    S.fx.burst(new THREE.Vector3(who.pos.x, who.pos.y + 2.4, who.pos.z), ['#fff0b0', '#ffd27a', '#ffffff'], 24, 5, 0.3, { life: 0.9 });
  };

  // the Eclipse: the light goes, black glass grows up through the paving, and something in the sky looks down
  Dn.spawnThorn = function (x, lz, h, delay) { const t = S.props.thorn(h); t.position.set(x, S.world.height(x, DZ + lz) - h, DZ + lz); t.rotation.set((Math.random() - 0.5) * 0.4, Math.random() * 6, (Math.random() - 0.5) * 0.4); S.gfx.scene.add(t); Dn.thorns.push({ t, h, y0: t.position.y, k: -(delay || 0) }); return t; };
  Dn.mend = function () { for (const th of Dn.thorns) S.gfx.scene.remove(th.t); Dn.thorns.length = 0; Dn.darken = Dn.harpStop = false; if (Dn.eclipse) Dn.eclipse.visible = false; };   // three months on: the glass cleared away, and the harp playing
  Dn.showEclipse = function () { if (!Dn.eclipse) { Dn.eclipse = S.props.eclipse(); Dn.eclipse.position.set(0, 48, DZ + 95); S.gfx.scene.add(Dn.eclipse); } Dn.eclipse.visible = true; Dn.eclipseK = 0; };

  Dn.tick = function (dt, t) {
    if (!Dn.built) return;
    if (Dn.fountain) S.props.tickFountain(Dn.fountain, t); S.garden.tick(dt, t);
    for (const f of Dn.fish || []) { const a = t * 0.5 + f.ph; f.g.position.set(f.c.x + Math.cos(a) * 1.8, 0.04, f.c.z + Math.sin(a * 1.3) * 1.6); f.g.rotation.y = Math.atan2(-Math.sin(a) * 1.8, Math.cos(a * 1.3) * 2.1); }
    for (const r of Dn.rays || []) { r.material.opacity = (Dn.darken ? 0 : 0.5) + Math.sin(t * 0.4 + r.position.z) * (Dn.darken ? 0 : 0.2); }
    for (const f of Dn.flies || []) { const a = t * 0.6 + f.ph; f.g.position.set(f.c.x + Math.sin(a) * 2.2 + Math.sin(a * 2.3) * 0.6, 0.9 + Math.sin(a * 1.7) * 0.5, f.c.z + Math.cos(a * 0.8) * 2.2); f.g.rotation.y = a; const fl = Math.sin(t * 18 + f.ph) * 1.1; f.g.children[0].rotation.y = fl; f.g.children[1].rotation.y = -fl; f.g.visible = !Dn.darken; }
    if (!Dn.doves) Dn.addDoves();
    for (const d of Dn.doves) {   // wheel, flap, perch, flee
      const g = d.g; let flap = 1;
      if (d.flee) { g.position.addScaledVector(d.flee, dt); d.flee.y += dt * 0.6; g.rotation.y = Math.atan2(d.flee.x, d.flee.z); if (g.position.y > 40) g.visible = false; }
      else if (d.perched) { g.position.copy(d.home); g.rotation.y = d.ph; flap = 0; g.children[1].position.y = 0.08 + Math.abs(Math.sin(t * 2 + d.ph)) * 0.03; }
      else { d.a += dt * d.sp; g.position.set(Math.cos(d.a) * d.r, S.world.height(0, DZ) + d.h + Math.sin(t + d.ph) * 0.5, DZ + Math.sin(d.a) * d.r); g.rotation.y = -d.a; g.rotation.z = -0.35; }
      const w = flap ? Math.sin(t * (d.flee ? 22 : 12) + d.ph) * 0.8 : 0.1; d.wings[0].rotation.z = w; d.wings[1].rotation.z = -w;
    }
    if (Dn.harp && !Dn.harpStop) { const p = S.actors.player, dd = Math.hypot(p.pos.x - Dn.harp.x, p.pos.z - Dn.harp.z); Dn.harp.t -= dt; if (dd < 16 && Dn.harp.t <= 0) { Dn.harp.t = 0.32 + (Dn.harp.i % 4 === 3 ? 0.3 : 0); const seq = [0, 2, 4, 5, 4, 2, 3, 1, 0, 4, 5, 7, 6, 4, 2, 0]; S.audio.harp(seq[Dn.harp.i++ % seq.length], S.clamp(1 - dd / 16, 0, 1)); } }
    if (Dn.flareS && Dn.flareS.visible && Dn.flareWho) { const w = Dn.flareWho; Dn.flareS.position.set(w.pos.x, w.pos.y + 2.35, w.pos.z); Dn.flareS.scale.setScalar(6 + Math.sin(t * 9) * 0.8); }
    if (Dn.petals) Dn.petals.material.color.lerp(new THREE.Color(Dn.darken ? '#2a1a3a' : '#ffc8d8'), Math.min(1, dt * 0.8));   // in the dark, the petals fall as ash
    if (Dn.petals) { const a = Dn.petals.geometry.attributes.position.array, c = S.gfx.camera.position;
      for (let i = 0; i < a.length; i += 3) { a[i] += (Math.sin(t * 0.7 + i) * 0.4 + 0.35) * dt; a[i + 1] -= dt * (0.5 + (i % 5) * 0.08); a[i + 2] += Math.cos(t * 0.5 + i * 0.3) * 0.3 * dt; if (a[i + 1] < -1) { a[i + 1] = 11; a[i] = c.x + (Math.random() - 0.5) * 50; a[i + 2] = c.z + (Math.random() - 0.5) * 50; } }
      Dn.petals.geometry.attributes.position.needsUpdate = true; }
    for (const th of Dn.thorns) { if (th.k >= 1) continue; th.k += dt * 2.2; const k = S.clamp(th.k, 0, 1); th.t.position.y = th.y0 + th.h * (1 - Math.pow(1 - k, 3)); if (th.k > 0 && th.k - dt * 2.2 <= 0) { S.audio.sfx('crack'); S.fx.burst(new THREE.Vector3(th.t.position.x, th.y0 + th.h, th.t.position.z), ['#8a6aff', '#2a1450', '#ffffff'], 6, 3, 0.18, { up: 2, life: 0.5, grav: 4 }); } }
    if (Dn.eclipse && Dn.eclipse.visible) { Dn.eclipseK = Math.min(1, (Dn.eclipseK || 0) + dt * 0.25); Dn.eclipse.position.y = 30 + Dn.eclipseK * 18; Dn.eclipse.children[0].material.rotation += dt * 0.1; Dn.eclipse.lookAt(S.gfx.camera.position); }   // it always looks at you
  };
})(window.SH);
