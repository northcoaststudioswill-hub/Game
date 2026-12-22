'use strict';
// Starhaven (3D): the Ash Yard, the burned quarter of Starhaven (built far off, at x around AX). The Dawn burned it in
// the last war and the ash never left; on bad nights it gets up and walks. Two falls where cellars caved in, with the
// faint lines of the bridges that were there (she paints them back); a yard sealed by walls of ash while it fights her;
// a square where the Ash Warden sits on its heap.
// The ash that walks: wisps (floating embers in a shell of ash; they spit embers, which a cut sends straight back)
// and brutes (slow, a burnt door for a shield: get round it, or catch it after a slam). They live in the actors'
// wolf list with a `kind`, so lock-on, cuts and arrows all find them.
// Her paint: a ward of light laid across her path. It burns ash, stops embers and anything charging through it, and
// is the only thing that strips the Warden's armour.
(function (S) {
  const AX = 800, B = { x0: -14, x1: 14, z0: -30, z1: 74 };
  const Ash = S.ash = { AX, bounds: B, built: false, wards: [], bolts: [], armed: false, checkpoint: -24 };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const A = () => S.actors;
  // the two falls, and the bridges that can be painted over them (in local x)
  Ash.PITS = [{ z0: 2, z1: 8, bx0: -1.7, bx1: 1.7, painted: false }, { z0: 36, z1: 41, bx0: -6.7, bx1: -3.3, painted: false }];
  Ash.SPOTS = [{ x: AX, z: 0.4, pit: 0 }, { x: AX - 5, z: 33.4, pit: 1 }];
  // the walls of ash that rise while the yard fights her
  Ash.SEALS = [{ z: 9.4, on: false }, { z: 34.6, on: false }, { z: 43.2, on: false }];
  Ash.ZONES = [
    { id: 'a', trigger: -15, waves: [[['wisp', -3, -5], ['wisp', 3.5, -3]]], seals: [] },
    { id: 'b', trigger: 12, waves: [[['brute', -3, 24], ['brute', 3.5, 25]], [['brute', 0, 29], ['wisp', -7, 18], ['wisp', 7, 20], ['wisp', 0, 31]]], seals: [0, 1], check: 11 },
    { id: 'c', trigger: 46, boss: true, seals: [2], check: 44.5 },
  ];
  Ash.height = function (x, z) { const lx = x - AX; if (lx < B.x0 - 3 || lx > B.x1 + 3 || z < B.z0 - 3 || z > B.z1 + 3) return -12; return 0; };
  Ash.blocked = function (x, z) {
    const lx = x - AX;
    for (const p of Ash.PITS) if (z > p.z0 && z < p.z1 && !(p.painted && lx > p.bx0 && lx < p.bx1)) return true;
    for (const s of Ash.SEALS) if (s.on && Math.abs(z - s.z) < 0.7) return true;
    return false;
  };

  const FRONTS = [];   // where the burnt houses stand along the street (side, z): what a brute behind its door runs into
  // ---------------------------------------------------------------- the place
  Ash.build = function () {
    if (Ash.built) return; Ash.built = true; const scene = new THREE.Group(); S.gfx.scene.add(scene); const put = (o, lx, z, r) => { o.position.set(AX + lx, 0, z); if (r) o.rotation.y = r; scene.add(o); return o; };
    // the yard's edges, where she stops: broken walls of burnt brick along both sides and across the back (her limit was invisible)
    { const br = S.gfx.texMat('#3a2e34', 'stone', 6, 1);
      for (const [x, z, w, d] of [[B.x0 - 0.4, (B.z0 + B.z1) / 2, 0.6, B.z1 - B.z0 + 1], [B.x1 + 0.4, (B.z0 + B.z1) / 2, 0.6, B.z1 - B.z0 + 1], [0, B.z0 - 0.4, B.x1 - B.x0 + 1.4, 0.6], [0, B.z1 + 0.4, B.x1 - B.x0 + 1.4, 0.6]]) {
        const n = Math.max(1, Math.round(Math.max(w, d) / 3)); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n - 0.5, h = 1.1 + ((k * 37) % 7) * 0.22;
          const seg = new THREE.Mesh(new THREE.BoxGeometry(w > d ? w / n * 0.96 : w, h, w > d ? d : d / n * 0.96), br); seg.castShadow = true; S.gfx.ink(seg, 0.7); seg.position.set(AX + x + (w > d ? u * w : 0), h / 2, z + (w > d ? 0 : u * d)); scene.add(seg); } } }
    // the ground: old cobbles under grey ash, darker where the fires were
    { const geo = new THREE.PlaneGeometry(36, 112, 36, 112); geo.rotateX(-Math.PI / 2); geo.translate(AX, 0, 22);
      const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), a = new THREE.Color('#6a6470'), b = new THREE.Color('#3a3440'), sq = new THREE.Color('#5a5464');
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) - AX, z = pos.getZ(i), n = Math.sin(x * 0.7 + z * 0.3) * Math.cos(z * 0.5 - x * 0.2);
        c.copy(a).lerp(b, S.clamp(0.4 + n * 0.4, 0, 1)); if (z > 44 && Math.hypot(x, z - 58) < 13) c.lerp(sq, 0.5); if (Math.abs(x) > 9) c.lerp(b, 0.4); col.set([c.r, c.g, c.b], i * 3); }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const m = new THREE.Mesh(geo, S.gfx.texMat('#ffffff', 'cobble', 9, 28, { vc: true })); m.receiveShadow = true; scene.add(m); }
    // the burned houses down both sides: shells of wall, roofs fallen in, a few beams left, windows still glowing
    const glowAt = [], BURNT = [];
    const shell = (lx, z, w, h, d, r) => {
      const g = new THREE.Group(); put(g, lx, z, r);
      BURNT.push({ x: AX + lx, y: -0.05, z, ry: r, k: 'burnt', s: w / 5.4, c: ['#5c5462', '#54505e', '#645860'][BURNT.length % 3], lit: 0.35 });   // the house itself, out of the same kit as the rest of the quarter
      for (const x of [-1.6, 1.4]) glowAt.push([g, x, 1.6, d / 2 - 0.4]);   /* the glows are gathered into one draw, below */
      S.world.box(AX + lx, z, 3.05, w / 2 + 0.1, 0, 7);   // its walls are walls: she goes round it, and so does everything else
      return g;
    };
    for (let z = -26; z < 70; z += 9) { if (z > 40 && z < 72) continue; shell(-11.5, z + 2, 5, 5.5, 6, Math.PI / 2); shell(11.5, z - 1, 5, 6, 6, -Math.PI / 2); FRONTS.push([-1, z + 2], [1, z - 1]); }
    { scene.updateMatrixWorld(true); const pts = new Float32Array(glowAt.length * 3); glowAt.forEach(([g, x, y, z], i) => { const v = V(x, y, z).applyMatrix4(g.matrixWorld); pts.set([v.x, v.y, v.z], i * 3); });
      const c = document.createElement('canvas'); c.width = c.height = 64; const gx = c.getContext('2d'), gr = gx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,150,70,0.8)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 64, 64);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      const glows = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 1.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 })); scene.add(glows); }
    // the square: a ring of broken columns, and the heap the Warden sits on
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, h = 1.5 + (i * 37 % 5) * 0.5; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, h, 10), S.gfx.texMat('#5a5462', 'stone', 1, 2)); c.castShadow = true; S.gfx.ink(c, 1); put(c, Math.sin(a) * 14, 58 + Math.cos(a) * 14); c.position.y = h / 2;
      if (i % 3 === 0) { const top = M(new THREE.BoxGeometry(1.1, 0.35, 1.1), '#4a4452'); top.position.set(AX + Math.sin(a) * 14 + 0.5, 0.18, 58 + Math.cos(a) * 14 + 0.6); top.rotation.set(0.3, a, 0.2); scene.add(top); } }
    { const heap = M(new THREE.SphereGeometry(3.4, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#4e4856'); heap.scale.set(1, 0.4, 0.8); put(heap, 0, 68); }
    // ash drifts against the walls, charred beams in the street, a cart burned where it stood
    for (let i = 0; i < 26; i++) { const z = -26 + i * 3.7, sd = i % 2 ? 1 : -1, dg = new THREE.SphereGeometry(1.2 + (i % 3) * 0.4, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2), dp = dg.attributes.position; for (let v = 0; v < dp.count; v++) { const a = Math.atan2(dp.getZ(v), dp.getX(v)), w = 1 + Math.sin(a * 3 + i) * 0.16 + Math.sin(a * 7 + i * 2.3) * 0.08; dp.setXYZ(v, dp.getX(v) * w, dp.getY(v) * (0.8 + Math.sin(dp.getX(v) * 2.6 + i) * 0.22), dp.getZ(v) * w); } dg.computeVertexNormals(); const dr = M(dg, ['#5a5462', '#4e4856', '#625a68'][i % 3], { ink: false }); dr.scale.set(1.5, 0.42, 1.05);   /* drifted, not poured */ put(dr, sd * (8.4 + (i % 2) * 0.6), z); }
    for (const [lx, z, r] of [[-5, -12, 0.6], [6, 15, -0.4], [-6.5, 27, 1.2], [5, 48, 0.3], [-8, 62, -0.8]]) { const bm = M(new THREE.BoxGeometry(3.2, 0.26, 0.26), '#2a201c'); put(bm, lx, z, r); bm.position.y = 0.13; }
    { const cart = new THREE.Group(); put(cart, 7.2, -9, 0.5); const bed = M(new THREE.BoxGeometry(1.6, 0.4, 2.4), '#2e2420'); bed.position.y = 0.7; bed.rotation.z = 0.15; cart.add(bed);
      for (const sd of [-1, 1]) { const wh = M(new THREE.TorusGeometry(0.42, 0.07, 6, 12), '#241c18'); wh.position.set(sd * 0.85, 0.42, 0.4); wh.rotation.y = Math.PI / 2; cart.add(wh); } }
    // the gate she comes in by: two burnt posts and a fallen arch
    for (const sd of [-1, 1]) { const post = M(new THREE.BoxGeometry(0.7, 4.2, 0.7), '#3a3440'); put(post, sd * 4.2, -27); post.position.y = 2.1; }
    { const arch = M(new THREE.BoxGeometry(9.4, 0.6, 0.7), '#3a3440'); put(arch, 0, -27.6, 0); arch.position.y = 1.0; arch.rotation.z = 0.12; }
    // the falls: black holes with fire far below, the faint lines of the bridges that were there
    Ash.pitMeshes = Ash.PITS.map((p, i) => {
      const g = new THREE.Group(); scene.add(g);
      const hole = new THREE.Mesh(new THREE.PlaneGeometry(B.x1 - B.x0 + 8, p.z1 - p.z0), new THREE.MeshBasicMaterial({ color: '#07050c', fog: false })); hole.rotation.x = -Math.PI / 2; hole.position.set(AX, 0.02, (p.z0 + p.z1) / 2); g.add(hole);
      for (let k = 0; k < 6; k++) { const s = S.gfx.glowSprite('#ff5a1a', 5, 0.35); s.position.set(AX - 12 + k * 4.8, -0.6, (p.z0 + p.z1) / 2); g.add(s); }
      for (const zz of [p.z0, p.z1]) { const lip = M(new THREE.BoxGeometry(B.x1 - B.x0 + 8, 0.3, 0.4), '#2a2430'); lip.position.set(AX, 0.05, zz); g.add(lip); }
      const marks = []; for (let k = 0; k < 5; k++) { const zz = p.z0 + (k + 0.5) / 5 * (p.z1 - p.z0); const mk = new THREE.Mesh(new THREE.PlaneGeometry(p.bx1 - p.bx0, 0.18), new THREE.MeshBasicMaterial({ color: '#c8b4ff', transparent: true, opacity: 0.3, depthWrite: false, fog: false })); mk.rotation.x = -Math.PI / 2; mk.position.set(AX + (p.bx0 + p.bx1) / 2, 0.06, zz); g.add(mk); marks.push(mk); }
      return { g, marks, planks: [] };
    });
    // the walls of ash
    Ash.sealMeshes = Ash.SEALS.map(s => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(B.x1 - B.x0 + 4, 4.5), new THREE.MeshBasicMaterial({ map: ashTex(), color: '#8a8494', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
      m.position.set(AX, 2.2, s.z); m.visible = false; scene.add(m); return m;
    });
    // embers going up, ash coming down
    { const N = 260, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = AX + (Math.random() - 0.5) * 30; pos[i * 3 + 1] = Math.random() * 12; pos[i * 3 + 2] = -28 + Math.random() * 100; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      Ash.embers = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ff9a4a', size: 0.09, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })); Ash.embers.frustumCulled = false; scene.add(Ash.embers);
      const g2 = new THREE.BufferGeometry(), pos2 = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos2[i * 3] = AX + (Math.random() - 0.5) * 30; pos2[i * 3 + 1] = Math.random() * 14; pos2[i * 3 + 2] = -28 + Math.random() * 100; }
      g2.setAttribute('position', new THREE.BufferAttribute(pos2, 3)); Ash.fall = new THREE.Points(g2, new THREE.PointsMaterial({ color: '#b8b0c0', size: 0.07, transparent: true, opacity: 0.7, depthWrite: false })); Ash.fall.frustumCulled = false; scene.add(Ash.fall); }
    // dead trees, burned black where they stood, a few coals still in the forks
    for (const [lx, z, r] of [[-7.4, -18, 0.3], [7.8, -4, 1.2], [-7.8, 14, 2.1], [8, 30, 0.8], [-9, 48, 2.6], [10, 66, 1.4], [-6.6, 39, 0.2]]) {
      const t = new THREE.Group(); put(t, lx, z, r); const bark = '#1e1618';
      const tr = M(new THREE.CylinderGeometry(0.12, 0.26, 3.6, 7), bark); tr.position.y = 1.8; tr.rotation.z = 0.08; t.add(tr);
      for (let i = 0; i < 4; i++) { const br = M(new THREE.CylinderGeometry(0.04, 0.09, 1.4 - i * 0.2, 5), bark, { inkW: 0.6 }); br.position.set(Math.sin(i * 2.1) * 0.35, 2.2 + i * 0.4, Math.cos(i * 2.1) * 0.35); br.rotation.set(Math.cos(i * 2.1) * 0.9, 0, -Math.sin(i * 2.1) * 0.9); t.add(br); }
      const coal = S.gfx.glowSprite('#ff6a20', 0.6, 0.6); coal.position.set(0.1, 2.3, 0.1); t.add(coal); }
    // the Dusk lamps of the ward, bent by the heat, their glass cracked and dark
    for (const [lx, z, lean] of [[-4.2, -20, 0.25], [4.2, -8, -0.4], [-4.2, 18, 0.5], [4.2, 30, -0.2], [-4.6, 46, 0.35]]) {
      const l = new THREE.Group(); put(l, lx, z); const pole = M(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 6), '#2a2836'); pole.position.y = 1.6; l.add(pole); l.rotation.z = lean;
      const cage = M(new THREE.OctahedronGeometry(0.26, 0), '#3a3650'); cage.position.y = 3.3; cage.scale.y = 1.3; l.add(cage); }
    // banners of the Dusk House, scorched and torn, still hanging off what is left of the walls
    for (const [lx, z] of [[-9.1, -15.5], [9.1, 2], [-9.1, 20.5], [9.1, 26], [-9.1, 33], [9.1, -21]]) {
      const bg = new THREE.PlaneGeometry(0.9, 2.2, 3, 6), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const y = bp.getY(i), x = bp.getX(i); if (y < -0.7) bp.setY(i, y + (Math.sin(x * 17 + lx) * 0.5 + 0.5) * 0.5); }
      bg.computeVertexNormals(); const b = new THREE.Mesh(bg, S.gfx.swayMat('#4a3a7a', { side: THREE.DoubleSide, amp: 0.18 })); b.position.set(AX + lx, 3.4, z); b.rotation.y = lx < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(b);
      const star = new THREE.Mesh(new THREE.CircleGeometry(0.18, 8), S.gfx.glow('#c8b4ff', 0.35)); star.position.set(0, 0.3, 0.01); b.add(star); }
    // cracks in the street with the fire still in them
    { const parts = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      for (let i = 0; i < 16; i++) { const z = -22 + i * 5.6 + Math.sin(i * 3) * 1.5, lx = Math.sin(i * 2.3) * 6; if ((z > 1.5 && z < 8.5) || (z > 35.5 && z < 41.5)) continue;
        const pg = new THREE.PlaneGeometry(0.12, 1.4 + (i % 3) * 0.6).toNonIndexed(); m4.compose(V(AX + lx, 0.03, z), q.setFromEuler(e.set(-Math.PI / 2, 0, i * 1.3)), V(1, 1, 1)); pg.applyMatrix4(m4); parts.push(pg); }
      let n = 0; parts.forEach(g => n += g.attributes.position.count); const pa = new Float32Array(n * 3); let k = 0; parts.forEach(g => { pa.set(g.attributes.position.array, k * 3); k += g.attributes.position.count; });
      const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(pa, 3));
      Ash.crackMesh = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: '#ff7a2a', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); scene.add(Ash.crackMesh); }
    // smoke going up from the worst of it, slowly
    Ash.smoke = []; { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(40,34,48,0.55)'); gr.addColorStop(1, 'rgba(40,34,48,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(c);
      for (const [lx, z] of [[-11.5, -6], [11.5, 17], [-11.5, 29], [3, 70]]) for (let k = 0; k < 6; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); scene.add(sp); Ash.smoke.push({ sp, x: AX + lx, z, k: k / 6 }); } }
    // the ward's bell tower, burned down to a stump, and its bell melted at the foot
    { const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 7, 10), S.gfx.texMat('#4a4452', 'stone', 2, 4)); tw.castShadow = true; S.gfx.ink(tw, 1); put(tw, -3, 73); tw.position.y = 3.5;
      const brk = M(new THREE.ConeGeometry(1.5, 1.8, 6), '#3a3440'); brk.position.set(AX - 3.3, 7.6, 73); brk.rotation.z = 0.5; scene.add(brk);
      const bell = M(new THREE.SphereGeometry(0.9, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#6a4a2a'); bell.scale.set(1.3, 0.45, 1.1); put(bell, 9, 50); }
    // what the people of the ward left: a chalked door, a child's drawing
    { const door = new THREE.Group(); put(door, -8.6, -14, Math.PI / 2); const slab = M(new THREE.BoxGeometry(1.1, 2.1, 0.1), '#3a2a22'); slab.position.y = 1.05; door.add(slab);
      const chalk = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.6), new THREE.MeshBasicMaterial({ map: chalkTex('names'), transparent: true })); chalk.position.set(0, 1.1, 0.06); door.add(chalk);
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), new THREE.MeshBasicMaterial({ map: chalkTex('sky'), transparent: true })); pic.position.set(AX + 8.85, 1.5, 27); pic.rotation.y = -Math.PI / 2; scene.add(pic); }
    Ash.LORE = [{ x: AX - 7.6, z: -14 }, { x: AX + 7.6, z: 27 }, { x: AX + 7.5, z: 50 }];
    // ---- what was here before: a street people lived on. Nothing of it is in her way (it keeps to the walls, or lies flat)
    { const D = S.decor, rnd = k => S.rnd(k + 900), skip = z => (z > 0.5 && z < 9.5) || (z > 34.5 && z < 42.5), char = '#2a2220', col = i => ['#5a4a44', '#6a4a40', '#4a4450', '#7a5a4c'][i % 4];
      // brick and tile come down from the houses, thickest against the walls, a scatter across the street
      const br = [], ti = [], peb = []; for (let i = 0; i < 260; i++) { const z = -26 + rnd(i) * 96, sd = rnd(i + 300) < 0.5 ? -1 : 1, near = rnd(i + 600), x = sd * (6.4 + near * near * -3.2 + rnd(i + 50) * 2.2); if (skip(z)) continue; br.push({ x: AX + x, y: 0.05, z, ry: rnd(i + 9) * 6, rz: (rnd(i + 4) - 0.5) * 0.5, s: 0.7 + rnd(i + 7) * 0.6, c: col(i) }); if (i % 3 === 0) ti.push({ x: AX + x * 0.92, y: 0.03, z: z + 0.6, ry: rnd(i + 2) * 6, rx: (rnd(i + 3) - 0.5) * 0.4, s: 0.8 + rnd(i) * 0.5 }); if (i % 2) peb.push({ x: AX + (rnd(i + 81) - 0.5) * 13, y: 0.02, z, s: 0.5 + rnd(i + 5) }); }
      D.inst(new THREE.BoxGeometry(0.34, 0.14, 0.17), '#ffffff', br, { ink: false }); D.inst(new THREE.BoxGeometry(0.36, 0.03, 0.26), '#3a2c4a', ti, { ink: false }); D.inst(new THREE.DodecahedronGeometry(0.06, 0), '#6a6270', peb, { ink: false, cast: false });
      // gutters down both sides, their kerbs lifted by the heat
      for (const sd of [-1, 1]) for (let z = -25; z < 45; z += 1.55) { if (skip(z)) continue; const k = M(new THREE.BoxGeometry(0.34, 0.2, 1.46), '#5a5464', { inkW: 0.4 }); put(k, sd * 7.0, z, (rnd(z + 60) - 0.5) * 0.07); k.position.y = 0.06 + rnd(z + 90) * 0.05; k.rotation.z = (rnd(z + 33) - 0.5) * 0.14; }
      // beams leaning where a floor came down, still holding a line of coals along the underside
      for (const [x, z, r, l] of [[-7.9, -21, 0.5, 4.4], [7.9, 13, -0.6, 3.8], [-7.8, 24, 0.7, 4.6], [7.9, 45, -0.5, 4.2], [8.2, -14, -0.7, 3.6]]) { const g = new THREE.Group(); put(g, x, z, r); for (let k = 0; k < 3; k++) { const b = M(new THREE.BoxGeometry(0.22, l - k * 0.5, 0.22), char, { inkW: 0.6 }); b.position.set((k - 1) * 0.42, (l - k * 0.5) * 0.42, 0); b.rotation.set(0.1 * k, 0, (x < 0 ? 1 : -1) * (0.5 + k * 0.1)); g.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(0.05, l * 0.5, 0.05), S.gfx.glow('#ff7a2a')); c.position.copy(b.position); c.position.z += 0.13; c.rotation.copy(b.rotation); g.add(c); } }
      // a row of market stalls, down to their frames, one awning still half on
      for (const [x, z, r] of [[-7.6, 11.5, 0.04], [-7.6, 15.2, -0.06], [7.7, 21.2, 0.08]]) { const g = new THREE.Group(); put(g, x, z, r); for (const [a, b] of [[-0.6, -1.1], [0.6, -1.1], [-0.6, 1.1], [0.6, 1.1]]) { const h = 1.4 + rnd(a * 7 + b * 3 + z) * 1.0, p = M(new THREE.BoxGeometry(0.1, h, 0.1), char, { inkW: 0.5 }); p.position.set(a, h / 2, b); p.rotation.x = (rnd(z + a) - 0.5) * 0.14; g.add(p); } const t = M(new THREE.BoxGeometry(1.3, 0.08, 2.3), '#3a2c26', { inkW: 0.5 }); t.position.y = 0.8; t.rotation.z = 0.07; g.add(t);
        for (let k = 0; k < 5; k++) { const p = M(new THREE.CylinderGeometry(0.11, 0.08, 0.2, 8), ['#7a4a3a', '#5a5a6a', '#8a6a4a'][k % 3], { ink: false }); p.position.set(-0.35 + (k % 2) * 0.6, k === 3 ? 0.12 : 0.94, -0.9 + k * 0.42); if (k > 2) p.rotation.x = 1.5; g.add(p); } }
      // shop signs on their brackets, the paint gone from all but one
      for (const [sd, z, c] of [[-1, -7.5, 0], [1, 17, 1], [-1, 31, 2], [1, -23, 0]]) { const g = new THREE.Group(); put(g, sd * 8.3, z); const a = M(new THREE.BoxGeometry(1.0, 0.05, 0.05), '#1e1a20', { ink: false }); a.position.set(-sd * 0.5, 2.9, 0); g.add(a); const s = M(new THREE.BoxGeometry(0.7, 0.5, 0.05), c === 1 ? '#7a5a34' : '#2e2622', { inkW: 0.5 }); s.position.set(-sd * 0.62, 2.55, 0); s.rotation.x = c === 2 ? 0.5 : 0.05; g.add(s); if (c === 1) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 5, 12, 5.2), S.gfx.glow('#c89a50')); l.position.set(-sd * 0.62, 2.55, 0.04); g.add(l); } }
      // the things people dropped, or came back to look for: a chair, a pot, a trunk with its lid up, a small pair of boots, a toy horse
      { const g = new THREE.Group(); put(g, -6.6, -4.6, 0.7); const w = '#4a342a'; const s = M(new THREE.BoxGeometry(0.5, 0.06, 0.5), w, { inkW: 0.5 }); s.position.y = 0.45; g.add(s); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { const l = M(new THREE.BoxGeometry(0.05, 0.45, 0.05), w, { ink: false }); l.position.set(a, 0.22, b); g.add(l); } const bk = M(new THREE.BoxGeometry(0.5, 0.6, 0.05), w, { inkW: 0.5 }); bk.position.set(0, 0.78, -0.23); g.add(bk); }
      { const g = new THREE.Group(); put(g, 6.7, 11.4, -0.9); const t = M(new THREE.BoxGeometry(1.0, 0.5, 0.6), '#5a3e2e', { inkW: 0.6 }); t.position.y = 0.25; g.add(t); const l = M(new THREE.BoxGeometry(1.0, 0.08, 0.6), '#6a4a36', { inkW: 0.5 }); l.position.set(0, 0.76, -0.3); l.rotation.x = -1.2; g.add(l); ['#8a5a7a', '#5a7a9a', '#c8b48a'].forEach((c, k) => { const f = M(new THREE.BoxGeometry(0.28, 0.1, 0.4), c, { ink: false }); f.position.set(-0.3 + k * 0.3, 0.53, 0.02); f.rotation.y = 0.2 * k; g.add(f); }); }
      for (const k of [0, 1]) { const b = M(new THREE.BoxGeometry(0.09, 0.14, 0.2), '#6a4434', { inkW: 0.3 }); put(b, 6.2 + k * 0.16, 13.0, 0.4 + k * 0.2); b.position.y = 0.07; }
      { const g = new THREE.Group(); put(g, -6.1, 28.4, 0.8); const c = '#c8a878', b = M(new THREE.BoxGeometry(0.12, 0.12, 0.28), c, { inkW: 0.4 }); b.position.y = 0.22; g.add(b); const h = M(new THREE.BoxGeometry(0.08, 0.16, 0.1), c, { inkW: 0.3 }); h.position.set(0, 0.34, 0.15); h.rotation.x = 0.5; g.add(h); for (const a of [-0.1, 0.1]) { const r = M(new THREE.TorusGeometry(0.2, 0.015, 4, 10, 1.6), '#8a4a3a', { ink: false }); r.position.set(a * 0.5, 0.2, 0); r.rotation.set(0, Math.PI / 2, -2.4); g.add(r); } }
      // the fountain in the square, dry, its bowl split; the heat has turned its rim to glass
      { const g = new THREE.Group(); put(g, 8.6, 58); const bowl = M(new THREE.CylinderGeometry(1.5, 1.2, 0.55, 14, 1, true), '#6a6474', { side: THREE.DoubleSide }); bowl.position.y = 0.3; g.add(bowl); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.07, 6, 26, 5.4), S.gfx.glow('#7a5ab8')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.58; g.add(rim); const st = M(new THREE.CylinderGeometry(0.16, 0.26, 1.3, 9), '#6a6474', { inkW: 0.6 }); st.position.y = 0.65; st.rotation.z = 0.12; g.add(st); S.world.circle(AX + 8.6, 58, 1.5, 1.2); }
      // and by the gate, what the people who lived here have done since: a shelf of names, candles that somebody keeps lit,
      // and the first green thing to come up through the ash
      { const g = new THREE.Group(); put(g, 7.4, -19.4, -Math.PI / 2); for (let k = 0; k < 3; k++) { const s = M(new THREE.BoxGeometry(2.6 - k * 0.5, 0.16, 0.34), '#6a6474', { inkW: 0.5 }); s.position.set(0, 0.16 + k * 0.3, -k * 0.24); g.add(s); }
        const wx = [], fl = []; for (let k = 0; k < 22; k++) { const t = k % 3, x = (rnd(k + 40) - 0.5) * (2.3 - t * 0.5), h = 0.08 + rnd(k + 41) * 0.14, c = M(new THREE.CylinderGeometry(0.035, 0.04, h, 7), ['#f4ead0', '#e8d8f0', '#f0d8c8'][k % 3], { ink: false }); c.position.set(x, 0.24 + t * 0.3 + h / 2, -t * 0.24 + (rnd(k + 42) - 0.5) * 0.18); g.add(c); const f = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), S.gfx.glow('#ffd890')); f.scale.y = 1.7; f.position.set(c.position.x, c.position.y + h / 2 + 0.035, c.position.z); g.add(f); }
        for (const x of [-0.7, 0.1, 0.8]) { const q = S.gfx.glowSprite('#ffb860', 1.3, 0.4); q.position.set(x, 0.7, 0); g.add(q); }
        for (let k = 0; k < 7; k++) { const p = M(new THREE.PlaneGeometry(0.22, 0.28), '#e8dcc0', { ink: false, side: THREE.DoubleSide }); p.position.set(-1.0 + k * 0.33, 1.25 + (k % 3) * 0.2, -0.62); p.rotation.z = (rnd(k + 70) - 0.5) * 0.3; g.add(p); }
        const back = M(new THREE.BoxGeometry(2.7, 1.7, 0.1), '#3a302c', { inkW: 0.6 }); back.position.set(0, 0.95, -0.7); g.add(back); }
      { const lf = [], bl = []; for (let i = 0; i < 46; i++) { const a = rnd(i + 200) * 6.28, r = rnd(i + 201) * 1.3, x = AX + 6.7 + Math.sin(a) * r * 0.5, z = -17.2 + Math.cos(a) * r; lf.push({ x, y: 0.07, z, ry: a, s: 0.6 + rnd(i) * 0.7 }); if (i % 4 === 0) bl.push({ x, y: 0.2, z, s: 0.8 + rnd(i + 3) * 0.5 }); } D.inst(new THREE.ConeGeometry(0.035, 0.18, 4), '#5a9a5a', lf, { ink: false, cast: false }); D.inst(new THREE.DodecahedronGeometry(0.045, 0), '#c8a0ff', bl, { ink: false, cast: false, emissive: '#6a4aa8', ei: 0.5 }); }
      // the rest of the quarter, gone the same way: roofless gables against the sky, a few still alight behind
      { const T = S.town, R = k => S.rnd(k + 700), gy = (X, z) => { const d = Math.max(0, Math.abs(X - AX) - 18, -32 - z, z - 77); return d < 0.5 ? -0.5 : -0.1 + (S.noise2(X * 0.06, z * 0.06) - 0.5) * Math.min(3, d * 0.2); };
        T.land(AX, 22, gy, 240, 250, { a: '#4c4654', b: '#352f3e' }); const keep = (X, z) => !(Math.abs(X - AX) < 22.5 && z > -38 && z < 84), far = (X, z) => Math.abs(X - AX) > 48 || z < -52 || z > 100;
        const rest = T.rows(AX - 90, AX + 90, -72, 122, { y: gy, keep, far, step: 11, street: 20, seed: 9, mix: ['burnt', 'burnt', 'burnt', 'tower', 'burnt', 'hip'], pal: ['#4a4450', '#443e4c', '#524a54'], lit: 0.1 }); for (const h of rest) if (h.k !== 'burnt') h.lit = 0; T.houses(rest.concat(BURNT), { glow: ['#ff7a30', '#e86a28', '#ff9a48'], seed: 4 });
        const tr = [], hp = []; for (let k = 0; k < 40; k++) { const sd = k % 2 ? 1 : -1, x = AX + sd * (20 + R(k) * 46), z = -40 + R(k + 50) * 120; (k % 3 ? hp : tr).push(k % 3 ? { x, y: gy(x, z) - 0.2, z, s: 1 + R(k + 9) * 2, sy: 0.35, ry: k, c: ['#5a5462', '#4e4856', '#3a3440'][k % 3] } : [x, gy(x, z), z, 1 + R(k) * 0.6]); } T.trees(tr, { bare: true, cols: ['#1e1618', '#2a2026'] }); D.inst(new THREE.IcosahedronGeometry(1, 1), '#ffffff', hp, { ink: false, cast: false }); } }
    // warm light from the fires, low
    for (const z of [-10, 20, 56]) { const l = new THREE.PointLight('#ff8a40', 1.6, 26, 1.6); l.position.set(AX, 2.5, z); scene.add(l); }
    mergeStatic(scene);
  };
  // the ruins never move: every solid piece that shares a material is merged into one mesh (and one outline), so the
  // whole yard draws in a few dozen calls instead of hundreds. Anything see-through, swaying or alive is left alone.
  function mergeStatic(root) {
    root.updateMatrixWorld(true); const groups = new Map(), drop = [];
    root.traverse(o => {
      if (!o.isMesh || o.userData.isInk || o.userData.keep || !o.geometry || !o.geometry.attributes.normal) return;
      const m = o.material; if (Array.isArray(m) || m.transparent || m.side === THREE.DoubleSide || o.geometry.attributes.color) return;
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
      const e = groups.get(m) || { list: [], ink: false }; e.list.push(g); e.ink = e.ink || o.children.some(c => c.userData.isInk); groups.set(m, e); drop.push(o);
    });
    for (const o of drop) { if (o.parent) o.parent.remove(o); }
    for (const [mat, e] of groups) {
      let n = 0; for (const g of e.list) n += g.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let k = 0;
      for (const g of e.list) { pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, k * 2); k += g.attributes.position.count; g.dispose(); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; if (e.ink) S.gfx.ink(mesh, 1); root.add(mesh);
    }
  }
  function chalkTex(kind) {   // chalk on a door: names in many hands; or a child's drawing of the sky with faces in the stars
    const c = document.createElement('canvas'); c.width = 256; c.height = kind === 'names' ? 448 : 160; const g = c.getContext('2d'); g.strokeStyle = g.fillStyle = 'rgba(235,230,245,0.85)'; g.lineWidth = 3; g.lineCap = 'round';
    if (kind === 'names') { const N = ['Odile', 'Joss & Tessaly', 'old Fen', 'Marrow', 'Isa', 'Cole', 'the twins', 'Wenna', 'Pell', 'Ysolde', 'Harrow', 'Lin', 'Ma']; N.forEach((n, i) => { g.font = (18 + (i * 7) % 9) + 'px ' + (i % 2 ? 'Georgia' : 'cursive'); g.save(); g.translate(20 + (i * 37) % 60, 34 + i * 31); g.rotate(((i * 13) % 7 - 3) * 0.03); g.fillText(n, 0, 0); g.restore(); }); g.font = '20px cursive'; g.fillText('Ner', 40, 440); }
    else { g.strokeRect(30, 80, 50, 50); g.beginPath(); g.moveTo(25, 82); g.lineTo(55, 52); g.lineTo(85, 82); g.stroke(); g.strokeRect(48, 105, 14, 25);
      g.beginPath(); g.ellipse(120, 124, 14, 8, 0, 0, 6.3); g.stroke(); g.beginPath(); g.moveTo(108, 118); g.lineTo(104, 108); g.lineTo(114, 116); g.stroke();
      for (let i = 0; i < 6; i++) { const x = 140 + (i * 41) % 110, y = 20 + (i * 29) % 60; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 - 1.57, r = k % 2 ? 5 : 12; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.stroke(); g.fillRect(x - 3, y - 2, 2, 2); g.fillRect(x + 2, y - 2, 2, 2); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  let _ashTex = null;
  function ashTex() {
    if (_ashTex) return _ashTex; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(60,54,70,0)'); gr.addColorStop(0.35, 'rgba(70,64,80,0.75)'); gr.addColorStop(1, 'rgba(40,34,48,0.95)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 220; i++) { g.fillStyle = i % 7 ? 'rgba(150,140,160,0.25)' : 'rgba(255,140,60,0.6)'; g.fillRect((i * 97) % 256, 20 + (i * 53) % 108, 2 + (i % 4), 2); }
    _ashTex = new THREE.CanvasTexture(c); _ashTex.wrapS = THREE.RepeatWrapping; _ashTex.colorSpace = THREE.SRGBColorSpace; return _ashTex;
  }
  let _wardTex = null;
  function wardTex() {   // a brushstroke of light: bright at the foot, feathering up into nothing, with the bristle streaks
    if (_wardTex) return _wardTex; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 128, 0, 0); gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(0.25, 'rgba(255,210,120,0.75)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    g.globalCompositeOperation = 'destination-in'; const ed = g.createLinearGradient(0, 0, 256, 0); ed.addColorStop(0, 'rgba(0,0,0,0)'); ed.addColorStop(0.12, 'rgba(0,0,0,1)'); ed.addColorStop(0.88, 'rgba(0,0,0,1)'); ed.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ed; g.fillRect(0, 0, 256, 128);
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,230,0.18)'; g.fillRect(10 + i * 6, 40 + (i * 37) % 60, 2, 128); }
    _wardTex = new THREE.CanvasTexture(c); _wardTex.colorSpace = THREE.SRGBColorSpace; return _wardTex;
  }

  // ---------------------------------------------------------------- the ash that walks
  Ash.wispModel = () => wispModel(); Ash.bruteModel = o => bruteModel(o);   // (the studio shows them on their own)
  function wispModel() {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const shell = M(new THREE.IcosahedronGeometry(0.3, 0), '#2e2834', { inkW: 0.8 }); body.add(shell);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), S.gfx.glow('#ffa040')); core.position.z = 0.12; body.add(core);
    const halo = S.gfx.glowSprite('#ff8a30', 1.2, 0.75); body.add(halo);
    const eyes = []; for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.02), S.gfx.glow('#ffe080')); e.position.set(sd * 0.1, 0.06, 0.29); e.rotation.z = sd * 0.3; body.add(e); eyes.push(e); }
    const flakes = []; for (let i = 0; i < 6; i++) { const f = M(new THREE.TetrahedronGeometry(0.07), '#3a3440', { ink: false }); body.add(f); flakes.push(f); }
    const sh = S.gfx.blob(0.35); sh.position.y = 0.02; g.add(sh);
    g.userData = { body, core, halo, eyes, flakes, shadow: sh }; return g;
  }
  // ---- a brute of the ash: a hunched thing of fused rubble, all shoulders and fists, with the fire showing through its
  // seams. A short neck sunk between the shoulders, long arms, short thick legs. A brute carries a burnt door for a
  // shield; the Warden wears a crown of black spines and a gold cape gone to rags, with a sun on it.
  function bruteModel(o) {
    o = o || {}; const B = S.brig, rock = o.col || '#3e3844', rockD = '#2a2430', mo = { inkW: 1.0 };
    const R = B.humanoid({ h: 0.64, thigh: 0.33, shin: 0.31, foot: 0.4, spine: 0.32, chest: 0.72, neck: 0.06, neckZ: 0.22, shoulder: 0.7, upper: 0.6, fore: 0.58, hipW: 0.3, r: 0.17, col: rock, colD: rockD, mo, sides: 5 });
    const J = R.J, g = R.g, lump = (r, col, det) => M(new THREE.IcosahedronGeometry(r, det || 0), col || rock, mo);
    // the chest: one great slab hunched forward, the belly under it, and the fire inside showing through the seams
    const ch = lump(0.74, rock, 1); ch.position.set(0, 0.34, 0.06); ch.scale.set(1.08, 0.85, 0.8); J.chest.g.add(ch); R.chestMesh = ch; R.chestS = ch.scale.clone();
    const bl = lump(0.48); bl.position.set(0, 0.12, 0.02); bl.scale.set(1.1, 0.9, 0.9); J.spine.g.add(bl);
    const hp = lump(0.42); hp.scale.set(1.3, 0.7, 0.9); J.hips.g.add(hp);
    const fire = S.gfx.glowSprite('#ff7a2a', 1.6, 0.35); fire.position.set(0, 0.3, 0.3); J.chest.g.add(fire); R.glow(fire, { scale: 0.4, pulse: 0.5 });
    const cracks = []; for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.45, 0.04), S.gfx.glow('#ff6a20')); const a = -1.2 + i * 0.5; c.position.set(Math.sin(a) * 0.66, 0.2 + (i % 3) * 0.17, Math.cos(a) * 0.5 + 0.06); c.rotation.set(0.2, a, 0.4 - (i % 2) * 0.8); J.chest.g.add(c); cracks.push(c); R.glow(c, { hot: '#ffe8a0', pulse: 0.3 }); }
    // a ridge of broken stone down its back
    for (let i = 0; i < 5; i++) { const r = lump(0.16 - i * 0.015, rockD); r.position.set((i % 2 - 0.5) * 0.12, 0.62 - i * 0.16, -0.5 + i * 0.02); r.scale.set(1, 1.5, 0.8); r.rotation.x = -0.6; J.chest.g.add(r); }
    // the head, sunk between the shoulders: a heavy brow, a jaw of rubble, two eyes of fire
    const head = J.head.g; { const sk = lump(0.3); sk.position.set(0, 0.06, 0.04); sk.scale.set(1.05, 0.85, 1); head.add(sk); const br = lump(0.2, rockD); br.position.set(0, 0.16, 0.18); br.scale.set(1.6, 0.5, 0.8); head.add(br); const jw = lump(0.2, rockD); jw.position.set(0, -0.13, 0.12); jw.scale.set(1.3, 0.6, 1.0); head.add(jw); }
    const eyes = []; for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), S.gfx.glow(o.eye || '#ff7a2a')); e.position.set(sd * 0.12, 0.07, 0.27); head.add(e); eyes.push(e); const s = S.gfx.glowSprite(o.eye || '#ff7a2a', 0.4, 0.7); e.add(s); R.glow(s, { scale: 1.2 }); }
    // boulders for shoulders, rock round the arms, and fists like millstones
    for (const sd of [-1, 1]) { const n = sd < 0 ? 'L' : 'R';
      const sh = lump(0.34, rock, 0); sh.position.set(sd * 0.06, 0.04, 0); sh.scale.set(1.1, 0.9, 1); J['sh' + n].g.add(sh);
      const up = lump(0.24); up.position.y = -0.3; up.scale.set(1, 1.3, 1); J['sh' + n].g.add(up);
      const fa = lump(0.22); fa.position.y = -0.3; fa.scale.set(1, 1.4, 1); J['el' + n].g.add(fa);
      const fist = lump(0.33, rock, 0); fist.position.y = -0.16; J['wr' + n].g.add(fist);
      for (let k = 0; k < 3; k++) { const kn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), S.gfx.glow('#ff6a20')); kn.position.set((k - 1) * 0.13, -0.38, 0.16); J['wr' + n].g.add(kn); }
      const th = lump(0.25); th.position.y = -0.14; th.scale.set(1, 1.2, 1); J['th' + n].g.add(th); }
    // the brute's burnt door
    let shield = null;
    if (o.shield) { shield = new THREE.Group(); shield.position.set(0.08, -0.62, 0.02); J.elL.g.add(shield);
      const door = M(new THREE.BoxGeometry(1.05, 0.12, 1.45), '#2a1c16'); shield.add(door);
      for (const z of [-0.45, 0.45]) { const band = M(new THREE.BoxGeometry(1.1, 0.15, 0.1), '#5a5262', { ink: false }); band.position.z = z; shield.add(band); }
      const scorch = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6), S.gfx.glow('#ff5a1a', 0.45)); scorch.rotation.x = Math.PI / 2; scorch.position.set(0.15, -0.07, 0.1); shield.add(scorch); }
    // the Warden: a crown of black spines and a gold cape in rags, with its sun
    let cape = null;
    if (o.cape) { cape = []; for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.2, links = B.chain(J.chest.g, 3, 0.42, k => { const c = M(new THREE.BoxGeometry(0.2, 0.44, 0.03), k === 2 && i % 2 ? '#8a6020' : '#a8782a', { inkW: 0.5 }); c.position.y = -0.22; if (i === 2 && k === 0) { const sun = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), S.gfx.glow('#ffd890', 0.55)); sun.position.set(0.1, -0.05, -0.02); sun.rotation.y = Math.PI; c.add(sun); } return c; }, x, 0.66, -0.52);
        cape.push(R.dangle(J.chest.g, links, { gain: 0.035, k: 26, c: 4, max: 0.9, lag: 0.85, sway: 0.04, back: 0.18 })); }
      for (let i = 0; i < 5; i++) { const sp = M(new THREE.ConeGeometry(0.07, 0.5, 5), '#241c22'); const a = -0.9 + i * 0.45; sp.position.set(Math.sin(a) * 0.24, 0.3, Math.cos(a) * 0.12 - 0.05); sp.rotation.z = -a * 0.5; head.add(sp); } }
    const sh = S.gfx.blob(1.0); sh.position.y = 0.02; g.add(sh);
    R.rest('chest', 0.22, 0, 0).rest('head', -0.2, 0, 0).rest('shL', -0.1, 0, -0.25).rest('shR', -0.1, 0, 0.25).rest('elL', -0.35, 0, 0).rest('elR', -0.35, 0, 0);
    R.stiff('shL', 60, 10).stiff('shR', 60, 10).stiff('elL', 60, 10).stiff('elR', 60, 10);
    R.begin(); R.update(0.016, {});
    g.userData = { body: R.body, head, eyes, cracks, armL: J.shL.g, armR: J.shR.g, legs: [J.thL.g, J.thR.g], shield, cape, R, shellAt: J.chest.g }; return g;
  }
  // a foe out of the ash: it rises out of the ground where it stood
  Ash.spawn = function (kind, lx, z, o) {
    o = o || {}; const x = AX + lx, boss = kind === 'warden';
    const g = kind === 'wisp' ? wispModel() : bruteModel({ shield: kind === 'brute', cape: boss, eye: boss ? '#ffe8a0' : null, col: boss ? '#36303e' : null });
    const size = kind === 'wisp' ? 1 : kind === 'brute' ? 1.25 : 2.2; if (kind !== 'wisp') g.scale.setScalar(size / 1.25 * (boss ? 1 : 1));
    S.gfx.scene.add(g);
    const hp = kind === 'wisp' ? 2 : kind === 'brute' ? 6 : 30;
    const w = { id: 'w' + A().wolves.length, kind, g, pos: V(x, kind === 'wisp' ? 1.1 : 0, z), yaw: Math.PI, hp, maxHp: hp, state: boss ? 'sleep' : 'rise', t: 0, st: 0, ph: Math.random() * 6, aggro: !boss, aimY: kind === 'wisp' ? 0.5 : 1.2 * size / 1.25,
      h: size, size: kind === 'wisp' ? 0.8 : size, boss, name: boss ? 'THE ASH WARDEN' : null, home: V(x, 0, z), zone: o.zone, fireT: 1.5 + Math.random() * 1.5 };
    if (!boss) { S.fx.burst(V(x, 0.3, z), ['#8a8494', '#5a5464', '#ff8a3a'], 18, 2.5, 0.3, { up: 2, life: 0.8, grav: 3 }); S.audio.sfx('ashRise'); }
    A().wolves.push(w); return w;
  };

  // ---- how each kind moves and fights (called for each foe with a kind from the actors' update)
  Ash.updateFoe = function (w, dt) {
    const p = A().player, g = w.g, U = g.userData; w.t += dt;
    const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz) || 0.01, face = Math.atan2(dx, dz), el = w.t - w.st;
    if (w.state === 'dead') {   // it falls back into ash: forward onto its fists, and then it is a heap
      const k = S.clamp(el / 0.9, 0, 1); if (U.R) { const R = U.R, q = S.brig.ease.anticip(el / 0.5); R.begin(); R.rootY = -0.45 * q; R.rootZ = 0.3 * q; R.set('chest', 0.22 + 0.7 * q, 0, 0.15 * q).set('head', 0.4 * q, 0, 0).set('shL', -0.9 * q, 0, -0.3).set('shR', -0.9 * q, 0, 0.3).set('elL', -0.2, 0, 0).set('elR', -0.2, 0, 0); R.tell(0); R.update(dt, { breath: 0 }); } g.scale.setScalar((w.kind === 'wisp' ? 1 : w.size / 1.25) * (1 - k * 0.85)); g.position.y = w.pos.y - k * (w.kind === 'wisp' ? 1 : 0.6);
      if (el > 0.9 && !w.gone) { w.gone = true; S.gfx.scene.remove(g); } return;
    }
    let sp = 0;
    if (w.kind === 'wisp') {
      if (w.state === 'rise') { if (el > 0.6) { w.state = 'drift'; w.st = w.t; } }
      else if (w.state === 'drift') {   // round her at a distance, then gather an ember
        const side = (parseInt(w.id.slice(1)) % 2 ? 1 : -1), tang = face + Math.PI / 2 * side; let mx = Math.sin(tang) * 0.8, mz = Math.cos(tang) * 0.8;
        mx += dx / d * (d - 7) * 0.4; mz += dz / d * (d - 7) * 0.4; const m = Math.hypot(mx, mz) || 1; w.pos.x += mx / m * 2.6 * dt; w.pos.z += mz / m * 2.6 * dt;
        w.fireT -= dt; if (w.fireT < 0 && d < 13 && t0() - (Ash.lastFire || -9) > 0.8) { Ash.lastFire = t0(); w.state = 'charge'; w.st = w.t; S.fx.warn(w, 0.7 * S.diff().windup); S.audio.sfx('emberCharge'); }   /* never two at once */
      } else if (w.state === 'charge') { U.core.scale.setScalar(1 + el * 1.6); if (el > 0.7 * S.diff().windup) { U.core.scale.setScalar(1); S.fx.unwarn(w); fire(w, p); w.state = 'drift'; w.st = w.t; w.fireT = (2.2 + Math.random() * 1.4) * S.diff().gap; } }
      else if (w.state === 'hurt') { A().thrown(w, dt, 6.3, (x, z) => S.world.resolve(x, z, 0.35)); if (el > 0.35) { w.state = 'drift'; w.st = w.t; } }
      w.yaw = S.dampAng(w.yaw, face, 6, dt);
      const r = S.world.resolve(w.pos.x, w.pos.z, 0.35); w.pos.x = r[0]; w.pos.z = r[1];
      const rise = w.state === 'rise' ? S.smooth(S.clamp(el / 0.6, 0, 1)) : 1;
      g.position.set(w.pos.x, w.pos.y - (1 - rise) * 1.6 + Math.sin(w.t * 2.4 + w.ph) * 0.15, w.pos.z); g.rotation.y = w.yaw;
      U.shadow.position.y = -g.position.y + 0.03; U.body.rotation.z = Math.sin(w.t * 1.7) * 0.15;
      U.flakes.forEach((f, i) => { const a = w.t * 2 + i * 1.05; f.position.set(Math.cos(a) * 0.45, Math.sin(a * 1.3) * 0.18, Math.sin(a) * 0.45); f.rotation.set(a, a * 0.7, 0); });
      U.halo.material.opacity = w.state === 'charge' ? 1 : 0.7 + Math.sin(w.t * 5) * 0.1;
      if (Math.random() < dt * 8) S.fx.mote(V(g.position.x, g.position.y - 0.2, g.position.z), '#ff8a3a', 0.08, 0.5);
      return;
    }
    // the brutes and the Warden
    const boss = w.kind === 'warden', s = w.size;
    if (w.state === 'rise') { if (el > 0.8) { w.state = 'walk'; w.st = w.t; } }
    else if (w.state === 'sleep') { if (Ash.zoneOn && Ash.zoneOn.boss && p.pos.z > 47) { w.state = 'roar'; w.st = w.t; w.aggro = true; S.audio.sfx('howl'); S.cam.shake(0.8); S.ui.boss(w); S.cam.lock = w; S.story.event('wardenWake', w); } }
    else if (w.state === 'roar') { w.yaw = S.dampAng(w.yaw, face, 4, dt); if (el > 1.4) { w.state = 'walk'; w.st = w.t; } }
    else if (w.state === 'walk') {
      w.yaw = S.dampAng(w.yaw, face, boss ? 2.2 : 2.6, dt); sp = boss ? 2.4 : 1.9;
      const reach = boss ? 4.0 : 2.7;
      if (boss && w.armour && d > 6 && el > 1.2) { w.state = 'crouch'; w.st = w.t; S.fx.warn(w, 0.8 * S.diff().windup); S.audio.sfx('growl'); }
      else if (boss && !w.armour && (w.cycle || 0) % 3 === 2 && el > 1) { w.state = 'call'; w.st = w.t; S.audio.sfx('howl'); }
      else if (!boss && d > 4.4 && d < 10.5 && el > 1.2 && ramClear(w, p, d)) { w.state = 'brace'; w.st = w.t; w.locked = false; Ash.lastRam = t0(); const wu = braceT(); S.fx.warn(w, wu, { col: '#ffb040' }); S.fx.lane(w, wu, laneLen(w, face), 1.9); A().tellGold(); S.audio.sfx('scrape'); }   // she is keeping her distance: the door up, and it comes for her
      else if (d < reach && (boss || !A().wolves.some(q => q !== w && q.kind === 'brute' && A().attacking(q)))) { w.state = 'raise'; w.st = w.t; w.chain = boss ? 2 : 1; S.fx.warn(w, (boss ? 0.8 : 0.75) * S.diff().windup); S.audio.sfx('growl'); }
    } else if (w.state === 'raise') { w.yaw = S.dampAng(w.yaw, face, boss ? 3 : 1.5, dt); if (el > (boss ? 0.8 : 0.75) * S.diff().windup) { w.state = 'slam'; w.st = w.t; slam(w, p); } }
    else if (w.state === 'slam') { if (el > 0.3) { w.chain--; if (w.chain > 0) { w.state = 'raise'; w.st = w.t; S.fx.warn(w, 0.55); w.st -= 0.25; } else { w.state = 'stuck'; w.st = w.t; w.cycle = (w.cycle || 0) + 1; } } }
    else if (w.state === 'stuck') { if (el > (boss ? 1.9 : 1.3)) { w.state = 'walk'; w.st = w.t; } }
    else if (w.state === 'call') { if (el > 1.2) { const n = A().wolves.filter(q => q.kind === 'wisp' && !q.dead).length; for (let i = 0; i < Math.min(2, 3 - n); i++) Ash.spawn('wisp', (i ? 7 : -7), 58 + (i ? 4 : -4), { zone: 'c' }); w.state = 'walk'; w.st = w.t; w.cycle = (w.cycle || 0) + 1; } }
    else if (w.state === 'brace') {   // the door up in front of it, one foot raking the ground, twice; the lane on the ground turns with it, and then it has chosen, and does not turn any more
      const wu = braceT(), k = el / wu; if (k < 0.66) w.yaw = S.dampAng(w.yaw, face, 5, dt); else if (!w.locked) { w.locked = true; const q = S.fx.lane(w, wu * 0.34, laneLen(w, w.yaw), 1.9, '#ff5a3a'); q.set = 1; q.t = q.dur; S.audio.sfx('scrape'); }
      if (Math.random() < dt * 16) S.fx.burst(V(w.pos.x - Math.sin(w.yaw) * 0.7, 0.1, w.pos.z - Math.cos(w.yaw) * 0.7), ['#8a8494', '#c8c0d0', '#ff8a3a'], 2, 1.8, 0.22, { up: 1, life: 0.5, grav: 3, dir: V(-Math.sin(w.yaw), 0, -Math.cos(w.yaw)) });
      if (k >= 1) { S.fx.unwarn(w); w.state = 'ram'; w.st = w.t; w.cdx = Math.sin(w.yaw); w.cdz = Math.cos(w.yaw); w.hitDone = false; w.ramK = 0; S.audio.sfx('growl'); S.audio.sfx('roll'); } }
    else if (w.state === 'ram') ram(w, p, dt, el, dx, dz);
    else if (w.state === 'crouch') { w.yaw = S.dampAng(w.yaw, face, 8, dt); if (el > 0.8 * S.diff().windup) { w.state = 'charge'; w.st = w.t; w.cdx = dx / d; w.cdz = dz / d; S.audio.sfx('roll'); } }
    else if (w.state === 'charge') {   // straight at her, fast; it cannot turn
      w.pos.x += w.cdx * 12 * dt; w.pos.z += w.cdz * 12 * dt; w.yaw = Math.atan2(w.cdx, w.cdz);
      if (d < 1.4 * s * 0.6 && p.inv <= 0 && p.state !== 'roll') A().hurtPlayer(w.cdx, w.cdz);
      if (Math.random() < dt * 20) S.fx.burst(V(w.pos.x, 0.2, w.pos.z), ['#8a8494', '#ff8a3a'], 2, 1.5, 0.25, { up: 1, life: 0.5 });
      if (el > 1.1) { w.state = 'walk'; w.st = w.t; w.cycle = (w.cycle || 0) + 1; }
    } else if (w.state === 'hurt') { A().thrown(w, dt, 9.75, (x, z) => S.world.resolve(x, z, 0.55 * s)); if (el > 0.3) { w.state = w.prevState === 'stuck' ? 'stuck' : 'walk'; w.st = w.t - (w.prevState === 'stuck' ? 0.6 : 0); } }
    if (w.bareT > 0) { w.bareT -= dt; if (w.bareT <= 0 && w.hp > 0) { w.armour = true; armourLook(w, true); S.ui.toast('The ash closes over it again.'); } }
    if (sp) { w.pos.x += Math.sin(w.yaw) * sp * dt; w.pos.z += Math.cos(w.yaw) * sp * dt; }
    const r = S.world.resolve(w.pos.x, w.pos.z, 0.55 * s); w.pos.x = r[0]; w.pos.z = r[1];
    if (boss) { w.pos.z = Math.max(w.pos.z, 45.5); }
    else if (w.zone === 'b') { w.pos.z = S.clamp(w.pos.z, 10.5, 33.8); }
    // the body: a heavy walk, the fists up over its head, down with the whole weight
    { const before = Math.sin(w.ph); w.ph += dt * sp * 1.8; if (sp && Math.sign(before) !== Math.sign(Math.sin(w.ph)) && d < 16) S.audio.sfx('stomp'); }
    const rise = w.state === 'rise' ? S.smooth(S.clamp(el / 0.8, 0, 1)) : 1, R = U.R, B = S.brig, brute = w.kind === 'brute'; let tell = 0, breath = 0.4, speed = sp, look = V(p.pos.x, p.pos.y + 1.2, p.pos.z); R.begin();
    if (w.state !== 'ram') w.nearHit = false;
    const guard = () => { if (brute) R.set('shL', -0.6, 0.15, -0.1).set('elL', -0.95, 0, 0); };   // the door up before it
    if (w.state === 'rise') { const k = 1 - rise; R.set('chest', 0.22 + 0.5 * k, 0, 0).set('shL', -1.6 * k, 0, -0.3).set('shR', -1.9 * k, 0, 0.3).set('elL', -0.6 * k, 0, 0).set('elR', -0.4 * k, 0, 0); }   // clawing up out of the ash
    else if (w.state === 'sleep') { R.rootY = -0.3; R.set('chest', 0.6, 0, 0).set('head', 0.35, 0, 0).set('shL', 0.15, 0, -0.1).set('shR', 0.15, 0, 0.1).set('elL', -0.2, 0, 0).set('elR', -0.2, 0, 0); breath = 1; look = null; }   // slumped on its heap, breathing
    else if (w.state === 'roar' || w.state === 'call') {   // up to its full height, head back; then it beats its chest
      const k = B.ease.over(Math.min(1, el / 0.4)), beat = w.state === 'roar' && el > 0.55, bt = Math.sin(el * 14); tell = 0.5 + Math.sin(el * 25) * 0.3; breath = 1; look = null;
      R.rootY = 0.05 * k; R.set('chest', -0.3 * k, 0, 0).set('head', -0.55 * k, 0, 0);
      if (beat) { R.set('shL', -1.3 - 0.35 * Math.max(0, bt), 0.6, -0.15).set('elL', -1.9, 0, 0).set('shR', -1.3 - 0.35 * Math.max(0, -bt), -0.6, 0.15).set('elR', -1.9, 0, 0); if (Math.abs(bt) > 0.97 && Math.random() < 0.5) S.cam.shake(0.15); }
      else R.set('shL', -2.3 * k, 0, -0.9 * k).set('elL', -0.4, 0, 0).set('shR', -2.3 * k, 0, 0.9 * k).set('elR', -0.4, 0, 0); }
    else if (w.state === 'raise') {   // both fists up over its head, up on its toes, the fire in it showing
      const k = B.ease.anticip(el / ((boss ? 0.8 : 0.75) * S.diff().windup * 0.7)); tell = k; R.rootY = 0.08 * k; R.set('chest', 0.22 - 0.55 * k, 0, 0).set('head', -0.2 - 0.25 * k, 0, 0).set('shL', -2.85 * k, 0, -0.2 * k).set('shR', -2.85 * k, 0, 0.2 * k).set('elL', -0.35 - 0.5 * k, 0, 0).set('elR', -0.35 - 0.5 * k, 0, 0); }
    else if (w.state === 'slam') {   // down with the whole weight: the fists into the ground, the body after them
      const s = B.ease.snap(Math.min(1, el / 0.12)); R.rootY = -0.15 * s; R.rootZ = 0.15 * s; R.set('chest', -0.33 + 1.15 * s, 0, 0).set('head', -0.45 + 0.6 * s, 0, 0).set('shL', -2.85 + 2.35 * s, 0, -0.2).set('shR', -2.85 + 2.35 * s, 0, 0.2).set('elL', -0.85 + 0.6 * s, 0, 0).set('elR', -0.85 + 0.6 * s, 0, 0);
      if (el < dt * 1.5) R.squash(-0.3); }
    else if (w.state === 'stuck') {   // its fists caught in the ground: hauling, its back open
      const pull = Math.max(0, Math.sin(w.t * 5)) * 0.15; R.rootY = -0.3 + pull * 0.4; R.rootZ = 0.25; R.set('chest', 0.82 - pull, 0, Math.sin(w.t * 9) * 0.04).set('head', 0.15, 0, 0).set('shL', -0.5 + pull, 0, -0.25).set('shR', -0.5 + pull, 0, 0.25).set('elL', -0.25, 0, 0).set('elR', -0.25, 0, 0); breath = 1; look = null; }
    else if (w.state === 'crouch') {   // down low with its arms flung back, the head down like a bull
      const k = B.ease.anticip(el / (0.8 * S.diff().windup)); tell = k; R.rootY = -0.3 * k; R.set('chest', 0.22 + 0.55 * k, 0, 0).set('head', -0.2 - 0.3 * k, 0, 0).set('shL', 0.8 * k, 0, -0.3).set('shR', 0.8 * k, 0, 0.3).set('elL', -0.3, 0, 0).set('elR', -0.3, 0, 0); R.addTo('thL', -0.3 * k, 0, 0); }
    else if (w.state === 'brace') {   // sunk down behind the door, the head just over the top of it, the free fist back, and the foot going
      const k = B.ease.anticip(el / (braceT() * 0.45)), paw = Math.max(0, Math.sin(el * 11)) * (w.locked ? 0.25 : 1); tell = 0.35 + 0.65 * k; R.rootY = -0.2 * k; R.rootZ = -0.14 * k; R.set('chest', 0.22 + 0.4 * k, 0.25 * k, 0).set('head', -0.2 - 0.3 * k, -0.2 * k, 0).set('shL', -0.6 - 0.75 * k, 0.35 * k, -0.1).set('elL', -0.95 + 0.3 * k, 0, 0).set('shR', 0.95 * k, 0, 0.45 * k).set('elR', -1.0 * k, 0, 0); R.addTo('thR', (0.55 - paw * 0.75) * k, 0, 0); R.addTo('knR', paw * 0.7 * k, 0, 0); R.addTo('thL', -0.35 * k, 0, 0); }
    else if (w.state === 'ram') { speed = 9; tell = 0.8; R.rootY = -0.14; R.rootZ = 0.18; R.set('chest', 0.72, 0.2, 0).set('head', -0.5, -0.15, 0).set('shL', -1.35, 0.35, -0.1).set('elL', -0.6, 0, 0).set('shR', 0.7 + Math.sin(w.t * 16) * 0.4, 0, 0.4).set('elR', -0.9, 0, 0); }
    else if (w.state === 'charge') { speed = 9; R.set('chest', 0.75, 0, 0).set('head', -0.4, 0, 0).set('shL', 0.9, 0, -0.4).set('shR', 0.9, 0, 0.4).set('elL', -0.4, 0, 0).set('elR', -0.4, 0, 0); tell = 0.4; }
    else if (w.state === 'hurt') { const k = Math.max(0, 1 - el / 0.3); R.set('chest', 0.22 - 0.35 * k, 0, Math.sin(el * 30) * 0.12 * k); guard(); }
    else guard();
    if (U.cape) for (const c of U.cape) c.back = S.damp(c.back, w.state === 'charge' ? -0.9 : w.state === 'sleep' ? 0.5 : 0.18, 4, dt);
    U.cracks.forEach((c, i) => c.material.opacity = w.state === 'stuck' ? 0.6 + Math.sin(w.t * 12 + i) * 0.4 : 1);
    g.position.set(w.pos.x, -(1 - rise) * 2.2 * (s / 1.25), w.pos.z); g.rotation.y = w.yaw;
    R.tell(tell); R.update(dt, { speed, stride: 1.2, full: 2.2, look, lookMax: 0.5, breath, heavy: 1.7, armSwing: 0.5 });
    w.warned = w.state === 'raise' || w.state === 'crouch' || w.state === 'charge' || w.state === 'brace' || w.state === 'ram';   // (what the lock and the list of foes on screen go red by)
    if (w.state !== 'raise' && w.state !== 'crouch' && w.state !== 'charge' && w.state !== 'walk' && w.state !== 'brace') S.fx.unwarn(w);
  };
  // ---- the brute's rush, behind its door. It cannot turn once it has started: step off the lane and it goes by, its back to
  // her; and if there is a wall at the end of the lane, the door goes into it and stays there
  const RAM = 11.5, braceT = () => 1.0 * S.diff().windup;
  const solidAt = (x, z) => { const r = S.world.resolve(x, z, 0.65); return Math.hypot(r[0] - x, r[1] - z) > 0.12 || S.world.inAsh(x) && (Ash.blocked(x, z) || houseAt(x, z)); }, houseAt = (x, z) => FRONTS.some(([sd, hz]) => (x - AX) * sd > 7.7 && Math.abs(z - hz) < 2.8);
  const pitAt = (x, z) => S.world.inAsh(x) && Ash.PITS.some(q => z > q.z0 - 0.5 && z < q.z1 + 0.5 && !(q.painted && x - AX > q.bx0 && x - AX < q.bx1));
  function laneLen(w, yaw) { const sx = Math.sin(yaw), sz = Math.cos(yaw); let l = 1; while (l < 14 && !solidAt(w.pos.x + sx * l, w.pos.z + sz * l)) l += 0.5; return l + 0.4; }
  function ramClear(w, p, d) {   // one at a time, not too often, and never when something solid (or a fall) is in between
    if (t0() - (Ash.lastRam || -9) < 5 * S.diff().gap || A().wolves.some(q => q !== w && q.kind === 'brute' && A().attacking(q))) return false;
    for (let l = 1; l < d; l += 0.6) { const x = S.lerp(w.pos.x, p.pos.x, l / d), z = S.lerp(w.pos.z, p.pos.z, l / d); if (solidAt(x, z) || pitAt(x, z)) return false; } return true;
  }
  function ram(w, p, dt, el, dx, dz) {
    const v = RAM * Math.min(1, 0.45 + el * 4), nx = w.pos.x + w.cdx * v * dt, nz = w.pos.z + w.cdz * v * dt, r = S.world.resolve(nx, nz, 0.65), wall = ((r[0] - w.pos.x) * w.cdx + (r[1] - w.pos.z) * w.cdz) < v * dt * 0.5 || S.world.inAsh(nx) && Ash.blocked(nx, nz) && !pitAt(nx, nz) || S.world.inAsh(nx) && houseAt(nx, nz) && !houseAt(w.pos.x, w.pos.z) || w.zone === 'b' && (nz < 10.5 || nz > 33.8);
    const ahead = dx * w.cdx + dz * w.cdz, off = Math.abs(dx * w.cdz - dz * w.cdx); w.yaw = Math.atan2(w.cdx, w.cdz); w.nearHit = ahead > 0 && off < 1.6 && ahead < 1.2 + RAM * 0.3;
    if (!w.hitDone && ahead > -0.4 && ahead < 1.5 && off < 1.05 && p.inv <= 0 && p.state !== 'roll' && !p.air) { w.hitDone = true; w.ramK = Math.max(w.ramK, 0.9); A().hurtPlayer(w.cdx, w.cdz, { k: 1.7 }); S.audio.sfx('stomp'); S.fx.chips(V(p.pos.x, 1, p.pos.z), 'wood', 8, 4, V(w.cdx, 0.2, w.cdz), 0); }
    for (const q of A().wolves) if (q !== w && !q.dead && !q.gone && !q.boss && q.rammed !== w.st) { const qx = q.pos.x - w.pos.x, qz = q.pos.z - w.pos.z; if (Math.hypot(qx, qz) < 1.3 && qx * w.cdx + qz * w.cdz > 0) { q.rammed = w.st; A().hurtWolf(q, 1, w.cdx, w.cdz, { fin: true, kb: 8, stag: 0.6 }); } }   // anything of its own that is standing in the way is not standing there afterwards
    if (wall) return crash(w, p);
    if (pitAt(nx, nz)) w.ramK = 1; else { w.pos.x = nx; w.pos.z = nz; }
    if (Math.random() < dt * 40) S.fx.burst(V(w.pos.x, 0.15, w.pos.z), ['#8a8494', '#c8c0d0', '#ff8a3a'], 2, 1.8, 0.26, { up: 1, life: 0.55, grav: 3 }); { const n = Math.floor(el / 0.16); if (n !== w.stepN) { w.stepN = n; S.audio.sfx('stomp'); S.cam.shake(0.12 * S.clamp(1.6 - Math.hypot(dx, dz) / 9, 0, 1)); } }
    w.ramK += dt / 1.3; if (w.ramK >= 1) { w.state = 'stuck'; w.st = w.t + 0.1; w.nearHit = false; S.audio.sfx('scrape'); }   // spent, bent over its knees, and facing the wrong way
  }
  function crash(w, p) {
    const at = V(w.pos.x + w.cdx * 0.9, 1.1, w.pos.z + w.cdz * 0.9), near = S.clamp(1.5 - Math.hypot(p.pos.x - w.pos.x, p.pos.z - w.pos.z) / 14, 0.2, 1); w.state = 'stuck'; w.st = w.t + 1.2; w.nearHit = false; w.crashed = (w.crashed || 0) + 1; w.hp = Math.max(1, w.hp - 1); S.fx.unwarn(w); S.fx.flash(w.g, 0.09); if (w.g.userData.R) { w.g.userData.R.squash(0.35); w.g.userData.R.flinch(-w.cdx, -w.cdz, 1.4); }
    S.audio.sfx('crash'); S.cam.shake(0.8 * near); if (S.cam.kick) S.cam.kick(w.cdx, w.cdz, 0.16 * near); S.input.rumble(0.6 * near, 160); A().hitstop = Math.max(A().hitstop || 0, 0.06 * near);
    S.fx.chips(at, 'wood', 16, 4.5, V(-w.cdx * 0.7, 0.3, -w.cdz * 0.7), 0); S.fx.chips(at, 'ash', 8, 3.5, V(-w.cdx * 0.4, 0.3, -w.cdz * 0.4), 0); S.fx.burst(at, ['#8a8494', '#c8c0d0', '#ff8a3a'], 22, 4.5, 0.34, { up: 1.6, life: 0.8, grav: 3 }); S.fx.shockwave(at, '#ffc890', 2.4, 0.35, true);
    if (!Ash.toldRam) { Ash.toldRam = 1; S.ui.toast('Its door is fast in the wall. Now!'); }
  }
  function fire(w, p) {   // an ember, spat at where she is
    const from = V(w.g.position.x, w.g.position.y, w.g.position.z), to = V(p.pos.x, p.pos.y + 1.0, p.pos.z), vel = to.sub(from).normalize().multiplyScalar(8.5);
    const s = S.gfx.glowSprite('#ff8a30', 0.7, 1); s.position.copy(from); S.gfx.scene.add(s);
    const core = S.gfx.glowSprite('#fff0c0', 0.25, 1); s.add(core);
    Ash.bolts.push({ g: s, pos: from, vel, life: 3, from: w, friendly: false }); S.audio.sfx('spit');
  }
  function slam(w, p) {   // the fists come down: a ring of ash runs out across the ground
    const boss = w.kind === 'warden', R = boss ? 4.3 : 2.7, fx = w.pos.x + Math.sin(w.yaw) * (boss ? 2 : 1.1), fz = w.pos.z + Math.cos(w.yaw) * (boss ? 2 : 1.1);
    S.fx.shockwave(V(fx, 0.1, fz), '#ffa060', R, 0.45); S.fx.burst(V(fx, 0.2, fz), ['#8a8494', '#5a5464', '#ff8a3a'], boss ? 30 : 18, boss ? 6 : 4, 0.3, { up: 2.4, life: 0.7, grav: 5 });
    S.cam.shake(boss ? 0.9 : 0.5); S.audio.sfx('slam');
    const d = Math.hypot(p.pos.x - fx, p.pos.z - fz);
    if (d < R && p.state !== 'roll' && !p.air && p.inv <= 0) A().hurtPlayer((p.pos.x - fx) / (d || 1), (p.pos.z - fz) / (d || 1));
    if (boss) for (const q of A().wolves) if (q.kind === 'wisp' && !q.dead) { /* its own wisps flinch from the blow */ q.state = 'hurt'; q.st = q.t; q.kx = 0; q.kz = 0; }
  }
  function armourLook(w, on) {
    const U = w.g.userData; U.cracks.forEach(c => c.visible = !on); U.eyes.forEach(e => e.material = S.gfx.glow(on ? '#9a90a8' : '#ffe8a0'));
    if (!w.shellM) { w.shellM = new THREE.Mesh(new THREE.IcosahedronGeometry(0.86, 1), new THREE.MeshBasicMaterial({ map: ashTex(), color: '#a8a0b0', transparent: true, opacity: 0.7, depthWrite: false })); w.shellM.position.set(0, 0.3, 0.05); w.shellM.scale.set(1.1, 0.95, 0.95); (U.shellAt || U.body).add(w.shellM); }
    w.shellM.visible = on;
  }

  // ---- when a cut (or an arrow, or a ward) lands on one of them. Returns false if it was turned aside.
  Ash.hurt = function (w, dmg, nx, nz, o) {
    o = o || {}; if (w.dead || w.state === 'sleep' && !o.ward) return false;
    const strong = o.fin || o.ctr || o.special || o.ward;
    if (o.arrow && o.fin && w.kind === 'brute' && w.state !== 'stuck') { w.state = 'stuck'; w.st = w.t + 0.7; S.cam.shake(0.25); }   // a full draw rocks a brute back on its heels: a moment to get round it
    const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw), front = -(nx * fx + nz * fz) > 0.35;
    if (w.kind === 'brute' && w.state !== 'stuck' && w.state !== 'hurt' && front && !strong) { guardFx(w); if (!Ash.toldShield) { Ash.toldShield = 1; S.ui.tip('The door takes every cut from the front. Get round it, or {dodge} into its slam to throw it open.', 6500); } return false; }   // the first clang: what to do instead
    if (w.kind === 'warden') {
      if (w.armour && !o.ward) { guardFx(w, true); if (!Ash.toldArmour) { Ash.toldArmour = 1; S.ui.toast('The ash closes over every cut. Make it charge through your paint!'); } return false; }
      if (o.ward && w.armour) { w.armour = false; w.bareT = 6; armourLook(w, false); w.state = 'stuck'; w.st = w.t; S.fx.burst(V(w.pos.x, 1.6, w.pos.z), ['#ffe8a0', '#ffffff', '#ff8a3a'], 40, 6, 0.35, { life: 0.8 }); S.cam.shake(1); S.fx.slow(0.3, 0.5); S.ui.toast('The paint burns its ash away. Cut it now!'); dmg = 3; }
      if (w.state === 'stuck') dmg = Math.ceil(dmg * 1.5);
    }
    w.hp -= dmg; S.fx.flash(w.g, 0.09); S.fx.unwarn(w); if (w.g.userData.R) w.g.userData.R.flinch(nx, nz, w.boss ? 0.5 : 0.8 * S.clamp((o.kb || 5) / 5, 0.8, 1.7));
    S.fx.burst(V(w.pos.x, w.kind === 'wisp' ? w.g.position.y : 1.0 * w.size, w.pos.z), ['#8a8494', '#c8c0d0', '#ff8a3a'], 12, 3, 0.24, { up: 1.2, life: 0.55, grav: 4 });
    if (w.boss) S.ui.boss(w);
    if (w.hp <= 0) { w.dead = true; w.state = 'dead'; w.st = w.t; S.audio.sfx('crumble'); if (w.boss) S.audio.sfx('howl'); S.fx.burst(V(w.pos.x, 1, w.pos.z), ['#8a8494', '#5a5464', '#ffb060'], w.boss ? 80 : 26, w.boss ? 8 : 4, 0.3, { up: 2, life: 1.2, grav: 2 });
      if (w.boss) { S.ui.boss(null); S.fx.slow(0.25, 1); S.cam.shake(1.2); S.story.event('wardenDown', w); } else Ash.foeDown(w); return true; }
    if (w.boss && !w.half && w.hp <= w.maxHp / 2) { w.half = true; w.armour = true; armourLook(w, true); w.state = 'roar'; w.st = w.t; S.audio.sfx('howl'); S.story.event('wardenHalf', w); return true; }
    if (w.kind === 'wisp' || (w.kind === 'brute' && w.state !== 'stuck')) { w.prevState = w.state; w.state = 'hurt'; w.st = w.t; w.struck = null; const kb = (w.kind === 'wisp' ? (o.arrow ? 9 : 5) : 2) * (o.kb ? o.kb / 5 : 1); w.kx = nx * kb; w.kz = nz * kb; }   // (thrown as hard as the blow: o.kb from her cut's weight)
    else { w.kx = nx; w.kz = nz; }
    if (w.kind !== 'wisp') S.audio.sfx('growl'); else if (!o.kb) S.audio.sfx('hit'); return true;
  };
  // parried: a brute or the Warden thrown off balance, fists wide, open to her blades for a moment
  Ash.onParry = function (w, p) { S.fx.unwarn(w); if (w.kind === 'brute' || w.kind === 'warden') { w.state = 'stuck'; w.st = w.t; w.chain = 0; S.cam.shake(0.4); } };
  function guardFx(w, armour) {
    const p = A().player, at = V((w.pos.x + p.pos.x) / 2, 1.1, (w.pos.z + p.pos.z) / 2);
    S.fx.burst(at, armour ? ['#a8a0b0', '#ffffff'] : ['#ffffff', '#ffd890', '#a8a0b0'], 14, 4, 0.2, { life: 0.3 }); S.audio.sfx(armour ? 'thud' : 'clang'); S.cam.shake(0.25); A().hitstop = 0.05;
    const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz) || 1; p.pos.x += dx / d * 0.35; p.pos.z += dz / d * 0.35;
    if (!armour && !Ash.toldGuard) { Ash.toldGuard = 1; S.ui.toast('Its door turns your cuts. Get round it, catch it after a slam, or finish a combo.'); }
  }

  // ---------------------------------------------------------------- her paint
  Ash.paintWard = function (p) {
    const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), c = V(p.pos.x + fx * 2.1, p.pos.y || 0, p.pos.z + fz * 2.1), half = 2.3 * (S.T.wardScale || 1);   /* on whatever floor she stands on: the yard, a gallery, a roof, the wall */
    const g = new THREE.Group(); g.position.copy(c); g.rotation.y = p.yaw; S.gfx.scene.add(g);
    const mat = new THREE.MeshBasicMaterial({ map: wardTex(), color: '#ffe4a8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, 2.1), mat); wall.position.y = 1.05; g.add(wall);
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(half * 1.8, 1.5), mat); inner.position.set(0, 0.75, 0.12); wall.add(inner); inner.position.y = -0.3;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, 1.0), mat); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.04; g.add(floor);
    for (const sd of [-1, 1]) { const post = S.gfx.glowSprite('#fff0c0', 1.3, 0.9); post.position.set(sd * half, 0.9, 0); g.add(post); const tip = S.gfx.glowSprite('#ffd27a', 0.6, 1); tip.position.set(sd * half, 1.9, 0); g.add(tip); }
    const ward = { id: 'k' + Math.random(), c, u: V(Math.cos(p.yaw), 0, -Math.sin(p.yaw)), n: V(fx, 0, fz), half, g, mat, wall, t: 0, life: 6 * (S.T.wardScale || 1), side: {}, hit: {} };
    Ash.wards.push(ward); if (Ash.wards.length > 2) killWard(Ash.wards[0]);
    S.audio.sfx('ward'); S.story.event && S.story.event('ward', ward); S.fx.burst(V(c.x, c.y + 0.6, c.z), ['#fff0c0', '#ffd27a', '#c8a8ff'], 20, 3, 0.25, { life: 0.6 });
    for (const w of A().wolves) if (!w.dead) ward.side[w.id] = Math.sign((w.pos.x - c.x) * fx + (w.pos.z - c.z) * fz) || 1;
    if (S.hud) S.hud.did('paint');
  };
  function killWard(wd) { wd.dead = true; S.gfx.scene.remove(wd.g); wd.mat.dispose(); }
  // the bridge: planks of light laid across the fall, one at a time, from her side
  Ash.paintBridge = async function (i, instant) {
    const P = Ash.PITS[i], pm = Ash.pitMeshes[i], n = 8, w = P.bx1 - P.bx0, mat = new THREE.MeshBasicMaterial({ map: wardTex(), color: '#ffe0a0', transparent: true, opacity: 0.95, side: THREE.DoubleSide, fog: false });
    for (let k = 0; k < n; k++) {
      const z = P.z0 - 0.2 + (k + 0.5) / n * (P.z1 - P.z0 + 0.4), pl = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, (P.z1 - P.z0 + 0.4) / n * 0.86), new THREE.MeshToonMaterial({ color: '#ffd890', emissive: '#c88a30', emissiveIntensity: 0.9, gradientMap: S.gfx.gmap }));
      pl.position.set(AX + (P.bx0 + P.bx1) / 2, 0.02, z); S.gfx.ink(pl, 0.8); pm.g.add(pl); pm.planks.push(pl);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.5), mat); glow.position.set(0, 0.3, 0); pl.add(glow);
      if (instant) continue; S.fx.burst(V(pl.position.x, 0.3, z), ['#fff0c0', '#ffd27a'], 8, 2, 0.2, { life: 0.5 }); S.audio.harp && S.audio.harp(k + 2);
      await new Promise(r => setTimeout(r, S.test && S.test.fast ? 20 : 140));
    }
    for (const mk of pm.marks) mk.visible = false;
    for (const sd of [-1, 1]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, P.z1 - P.z0 + 0.4), S.gfx.glow('#fff0c0')); rail.position.set(AX + (sd < 0 ? P.bx0 : P.bx1), 0.7, (P.z0 + P.z1) / 2); pm.g.add(rail); }
    P.painted = true;
  };
  // the seals: walls of ash that rise behind and ahead of her while a yard fights, and fall when it is quiet
  Ash.seal = function (i, on) { const s = Ash.SEALS[i]; s.on = on; s.fade = on ? 1 : -1; Ash.sealMeshes[i].visible = true; S.audio.sfx('rumble'); if (!on) S.fx.burst(V(AX, 1.5, s.z), ['#8a8494', '#c8c0d0'], 30, 4, 0.3, { life: 1, grav: 1 }); };

  // ---------------------------------------------------------------- the yards: waves, and the quiet after
  Ash.zoneOn = null;
  function startZone(z) {
    z.started = true; z.wave = 0; Ash.zoneOn = z; for (const i of z.seals) Ash.seal(i, true);
    if (z.check != null) Ash.checkpoint = z.check;
    if (z.boss) { const w = Ash.spawn('warden', 0, 66, { zone: 'c' }); w.yaw = Math.PI; Ash.warden = w; return; }
    spawnWave(z);
  }
  function spawnWave(z) { z.foes = z.waves[z.wave].map(([k, x, zz]) => Ash.spawn(k, x, zz, { zone: z.id })); if (z.wave > 0) S.ui.toast(z.id === 'b' ? 'More of them, out of the ash.' : 'Another!');
    else if (z.id === 'a') S.ui.tip('They spit embers. {attack} just as one reaches you to send it back, or {dodge} through it.', 7000); }   // the first wisps: what to do about them, before the first ember lands
  Ash.foeDown = function () {
    const z = Ash.zoneOn; if (!z || z.boss || !z.foes) return;
    if (z.foes.every(w => w.dead)) {
      if (z.wave + 1 < z.waves.length) { z.wave++; setTimeout(() => { if (Ash.zoneOn === z) spawnWave(z); }, 1200); }
      else { z.done = true; Ash.zoneOn = null; for (const i of z.seals) Ash.seal(i, false); S.story.event('ashClear', z.id); }
    }
  };
  // she went down: back to where the last yard began, with that yard as it was
  Ash.resetZone = function () {
    for (const b of Ash.bolts) S.gfx.scene.remove(b.g); Ash.bolts = []; for (const wd of Ash.wards) killWard(wd); Ash.wards = [];
    const z = Ash.zoneOn; if (!z) return;
    for (const w of A().wolves) if (w.kind && !w.dead && !w.gone) { w.dead = true; w.gone = true; S.gfx.scene.remove(w.g); S.fx.unwarn(w); }
    S.ui.boss(null); if (S.cam.lock && S.cam.lock.kind) S.cam.lock = null;
    z.started = false; Ash.zoneOn = null; for (const i of z.seals) Ash.seal(i, false); Ash.toldArmour = 0;
  };

  // ---------------------------------------------------------------- every frame
  const t0 = () => S.now || 0;
  // is a point within a ward's light? (along it, and close to its face, on the same floor)
  Ash.wardNear = function (pos, reach) { return Ash.wards.some(wd => !wd.dead && Math.abs((pos.y || 0) - wd.c.y) < 1.5 && Math.abs((pos.x - wd.c.x) * wd.u.x + (pos.z - wd.c.z) * wd.u.z) < wd.half + 0.6 && Math.abs((pos.x - wd.c.x) * wd.n.x + (pos.z - wd.c.z) * wd.n.z) < (reach || 1.6)); };
  Ash.tick = function (dt) {
    wardTick(dt);
    if (!Ash.built) return; const p = A().player; if (!p) return;
    // paint comes back slowly on its own (quickly while the Warden wears its ash: a ward is the only way through it,
    // so she must never be left without one)
    if (S.flags.canPaint && S.world.inAsh(p.pos.x)) p.ink = Math.min(S.T.inkMax, (p.ink || 0) + dt * (Ash.warden && Ash.warden.armour && !Ash.warden.dead ? 0.4 : 0.07));
    const t = S.now || 0;
    // the drifting air
    { const e = Ash.embers.geometry.attributes.position.array; for (let i = 0; i < e.length; i += 3) { e[i + 1] += dt * (0.6 + (i % 7) * 0.1); e[i] += Math.sin(t + i) * dt * 0.2; if (e[i + 1] > 12) e[i + 1] = 0; } Ash.embers.geometry.attributes.position.needsUpdate = true;
      const f = Ash.fall.geometry.attributes.position.array; for (let i = 0; i < f.length; i += 3) { f[i + 1] -= dt * (0.5 + (i % 5) * 0.08); f[i] += Math.sin(t * 0.7 + i) * dt * 0.3; if (f[i + 1] < 0) f[i + 1] = 14; } Ash.fall.geometry.attributes.position.needsUpdate = true; }
    Ash.crackMesh.material.opacity = 0.55 + 0.3 * Math.sin(t * 1.3);
    for (const q of Ash.smoke) { q.k = (q.k + dt * 0.06) % 1; const k = q.k; q.sp.position.set(q.x + Math.sin(k * 5 + q.z) * 0.6 + k * 1.5, 3 + k * 12, q.z); q.sp.scale.setScalar(2 + k * 6); q.sp.material.opacity = Math.sin(k * Math.PI) * 0.8; }
    // the faint lines of the bridges breathe; the seals rise and fall
    Ash.pitMeshes.forEach((pm, i) => { if (!Ash.PITS[i].painted) pm.marks.forEach((m, k) => m.material.opacity = 0.18 + 0.16 * Math.max(0, Math.sin(t * 2 - k * 0.6))); });
    Ash.SEALS.forEach((s, i) => { const m = Ash.sealMeshes[i]; if (!m.visible) return; m.material.opacity = S.clamp(m.material.opacity + (s.fade || 0) * dt * 1.6, 0, 0.92); m.material.map.offset.x = t * 0.05; m.position.y = 2.2 + (s.on ? 0 : -(1 - m.material.opacity / 0.92) * 2); if (!s.on && m.material.opacity <= 0) m.visible = false; });
    // the yards wake as she walks into them
    if (Ash.armed && !S.story.busy) for (const z of Ash.ZONES) if (!z.started && !z.done && p.pos.z > z.trigger && Ash.zoneReady(z)) startZone(z);
    Ash.tick2(dt);
  };
  // the wards: they grow in, hold, fade; they burn what crosses them and turn what charges
  function wardTick(dt) {
    const t = S.now || 0;
    for (const wd of Ash.wards) {
      if (wd.dead) continue; wd.t += dt; const k = wd.t < 0.25 ? wd.t / 0.25 : wd.t > wd.life - 1 ? (wd.life - wd.t) : 1; wd.mat.opacity = Math.max(0, k) * (0.92 + Math.sin(t * 9) * 0.08); wd.g.children.forEach(c => { if (c.isSprite) c.material.opacity = Math.max(0, k) * 0.9; }); wd.wall.scale.x = Math.min(1, wd.t / 0.2);
      if (Math.random() < dt * 10) S.fx.mote(V(wd.c.x + wd.u.x * (Math.random() - 0.5) * 4.4, wd.c.y + 0.2 + Math.random() * 1.6, wd.c.z + wd.u.z * (Math.random() - 0.5) * 4.4), '#ffe0a0', 0.1, 0.6);
      if (wd.t >= wd.life) { killWard(wd); continue; }
      for (const w of A().wolves) {
        if (w.dead || w.gone || w.state === 'sleep') continue; const rx = w.pos.x - wd.c.x, rz = w.pos.z - wd.c.z, a = rx * wd.u.x + rz * wd.u.z, s = rx * wd.n.x + rz * wd.n.z, sz = (w.kind === 'wisp' ? 0.3 : 0.35 * (w.size || 1));
        if (Math.abs(a) > wd.half + sz) { wd.side[w.id] = Math.sign(s) || 1; continue; }
        const was = wd.side[w.id] || Math.sign(s) || 1;
        if (Math.abs(s) < 0.45 + sz || Math.sign(s) !== was) {
          // push it back to its own side, and burn it, once per ward
          const out = was * (0.5 + sz + 0.1) - s; w.pos.x += wd.n.x * out; w.pos.z += wd.n.z * out;
          if (!wd.hit[w.id]) { wd.hit[w.id] = 1; const charging = w.state === 'charge' || w.state === 'lunge' || w.state === 'ram';
            S.fx.burst(V(w.pos.x, (w.pos.y || 0) + 1, w.pos.z), ['#fff0c0', '#ffd27a', '#ff8a3a'], 16, 3.5, 0.28, { life: 0.5 }); S.audio.sfx('wardBurn'); S.cam.shake(0.3);
            if (w.kind) (w.mod || Ash).hurt(w, w.kind === 'brute' ? 2 : 1, wd.n.x * was, wd.n.z * was, { ward: true, charging });
            else A().hurtWolf(w, 1, wd.n.x * was, wd.n.z * was);
            if ((w.kind === 'warden' || w.kind === 'brute') && charging && !w.dead) { w.state = 'stuck'; w.st = w.t; }
          }
        } else wd.side[w.id] = Math.sign(s) || 1;
      }
    }
    Ash.wards = Ash.wards.filter(w => !w.dead);
  }
  Ash.clearWards = function () { for (const wd of Ash.wards) killWard(wd); Ash.wards = []; };
  Ash.tick2 = function (dt) {
    const p = A().player;
    // the embers in the air: they burn her, a ward eats them, a cut sends them back
    for (const b of Ash.bolts) {
      if (b.dead) continue; b.life -= dt; b.pos.addScaledVector(b.vel, dt); b.g.position.copy(b.pos); if (Math.random() < dt * 30) S.fx.mote(b.pos, b.friendly ? '#9fe8ff' : '#ff8a3a', 0.1, 0.25);
      if (b.life < 0 || b.pos.y < 0.05) { b.dead = true; continue; }
      for (const wd of Ash.wards) { const rx = b.pos.x - wd.c.x, rz = b.pos.z - wd.c.z; if (Math.abs(rx * wd.u.x + rz * wd.u.z) < wd.half && Math.abs(rx * wd.n.x + rz * wd.n.z) < 0.35 && b.pos.y < 2) { b.dead = true; S.fx.burst(b.pos, ['#fff0c0', '#ffd27a'], 8, 2, 0.2, { life: 0.4 }); break; } }
      if (b.dead) continue;
      const dx = b.pos.x - p.pos.x, dz = b.pos.z - p.pos.z, dh = Math.hypot(dx, dz);
      if (!b.friendly) {
        if (p.state === 'attack' && p.k > 0.12 && p.k < 0.7 && dh < 1.9 && (dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)) > -0.2) {   // cut back at whoever spat it
          b.friendly = true; const tg = b.from && !b.from.dead ? b.from : null; const to = tg ? V(tg.g.position.x, tg.g.position.y, tg.g.position.z) : V(b.pos.x + Math.sin(p.yaw) * 10, b.pos.y, b.pos.z + Math.cos(p.yaw) * 10);
          b.vel = to.sub(b.pos).normalize().multiplyScalar(14); b.life = 2; b.g.material.color.set('#7fd8ff'); S.fx.burst(b.pos, ['#9fe8ff', '#ffffff'], 10, 3, 0.2, { life: 0.3 }); S.audio.sfx('deflect'); A().hitstop = 0.05;
          if (!Ash.toldDeflect) { Ash.toldDeflect = 1; S.ui.toast('Cut an ember and it flies back at whoever spat it.'); } continue;
        }
        if (dh < 0.55 && Math.abs(b.pos.y - (p.pos.y + 1)) < 1 && p.inv <= 0 && p.state !== 'roll') { b.dead = true; A().hurtPlayer(b.vel.x / 8.5, b.vel.z / 8.5); S.fx.burst(b.pos, ['#ff8a3a', '#ffd27a'], 10, 2, 0.2, { life: 0.4 }); }
      } else for (const w of A().wolves) { if (w.dead || !w.kind) continue; const wy = w.kind === 'wisp' ? w.g.position.y : 1.2 * w.size; if (Math.hypot(w.pos.x - b.pos.x, w.pos.z - b.pos.z) < 0.6 * (w.size || 1) + 0.3 && Math.abs(wy - b.pos.y) < 1.2 * (w.size || 1)) { b.dead = true; Ash.hurt(w, 2, b.vel.x / 14, b.vel.z / 14, { special: true }); A().player.ink = Math.min(3, (A().player.ink || 0) + 0.34); break; } }
    }
    for (const b of Ash.bolts) if (b.dead && b.g.parent) S.gfx.scene.remove(b.g);
    Ash.bolts = Ash.bolts.filter(b => !b.dead);
  };
  // a yard only wakes once the story has shown her what she needs for it
  Ash.zoneReady = z => z.id === 'a' || (z.id === 'b' && Ash.PITS[0].painted) || (z.id === 'c' && Ash.PITS[1].painted);
})(window.SH);
