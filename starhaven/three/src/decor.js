'use strict';
// Starhaven (3D): set dressing. What makes a place feel lived in or wild: in Hollowmere, lantern posts, bunting
// strung across the square, icicles under the eaves, a market stall, a cart, barrels, washing on a line and a
// snowman the children made; on the East Road a signpost and milestones; in the Winter Wood birches, bare oaks,
// berry bushes, ice crystals, drifting motes of light and low mist. Glitter on the snow everywhere. Everything that
// repeats is instanced, so the whole of it costs a few dozen draws.
(function (S) {
  const D = S.decor = {};
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  let motes, glitter, mist = [];

  // many copies of one shape: [{x, y, z, s, ry, rx, rz, sy}] -> one instanced mesh, inked
  function inst(geo, col, list, o) {
    o = o || {}; const im = new THREE.InstancedMesh(geo, o.mat || S.gfx.mat(col, o), list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = V(), p = V();
    list.forEach((t, i) => { e.set(t.rx || 0, t.ry || 0, t.rz || 0, 'YXZ'); q.setFromEuler(e);   /* turn to face, then tilt */ const s = t.s || 1; sc.set(s * (t.sx || 1), s * (t.sy || 1), s * (t.sz || 1)); p.set(t.x, t.y, t.z); m.compose(p, q, sc); im.setMatrixAt(i, m); if (t.c) im.setColorAt(i, new THREE.Color(t.c)); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = o.cast !== false; im.receiveShadow = true; if (o.ink !== false) S.gfx.inkMany(im, o.inkW || 1, null, o.soft); S.gfx.scene.add(im); return im;
  }
  D.inst = inst;
  // many small parts, each its own colour, painted into one shape: a stall with everything on it, a wall with its arches.
  // However much is on it, it is one draw, and one more for the outline. at(): where the next parts are measured from.
  D.painter = function () {
    const parts = [], base = new THREE.Matrix4(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = V(), p = V();
    const P = { at(x, y, z, ry) { base.makeRotationY(ry || 0).setPosition(x, y, z); return P; },
      add(geo, col, x, y, z, o) { o = o || {}; const g = geo.index ? geo.toNonIndexed() : geo.clone(), s = o.s || 1; e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); m.compose(p.set(x, y, z), q.setFromEuler(e), sc.set(s * (o.sx || 1), s * (o.sy || 1), s * (o.sz || 1))).premultiply(base); g.applyMatrix4(m); parts.push([g, new THREE.Color(col)]); return P; },
      box(col, w, h, d, x, y, z, o) { return P.add(new THREE.BoxGeometry(w, h, d), col, x, y, z, o); },
      cyl(col, r0, r1, h, n, x, y, z, o) { return P.add(new THREE.CylinderGeometry(r0, r1, h, n), col, x, y, z, o); },
      ball(col, r, x, y, z, o) { return P.add(new THREE.IcosahedronGeometry(r, r < 0.12 ? 0 : 1), col, x, y, z, o); },
      arch(col, r, t, d, x, y, z, o) { return P.add(new THREE.TorusGeometry(r, t, 4, 10, Math.PI), col, x, y, z, Object.assign({ sz: d / (t * 2) }, o)); },   // half a ring, standing: over a door, round a niche
      geo() { let n = 0; for (const [g] of parts) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let k = 0;
        for (const [g, c] of parts) { pos.set(g.attributes.position.array, k); nor.set(g.attributes.normal.array, k); for (let i = 0; i < g.attributes.position.array.length; i += 3) { const A = g.attributes.color; col[k + i] = c.r * (A ? A.array[i] : 1); col[k + i + 1] = c.g * (A ? A.array[i + 1] : 1); col[k + i + 2] = c.b * (A ? A.array[i + 2] : 1); } k += g.attributes.position.array.length; g.dispose(); }
        const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.BufferAttribute(col, 3));
        const uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = Math.abs(nor[i * 3]), b = Math.abs(nor[i * 3 + 1]), c = Math.abs(nor[i * 3 + 2]), u = a > c && a > b ? pos[i * 3 + 2] : pos[i * 3], v = b > a && b > c ? pos[i * 3 + 2] : pos[i * 3 + 1]; uv[i * 2] = u / 3; uv[i * 2 + 1] = v / 3; } G.setAttribute('uv', new THREE.BufferAttribute(uv, 2));   /* a painted texture, laid on at three metres to the repeat */ return G; },
      done(o) { const mesh = S.gfx.mesh(P.geo(), '#ffffff', Object.assign({ mat: S.gfx.mat('#ffffff', { vc: true }), inkW: 0.6 }, o)); S.gfx.scene.add(mesh); return mesh; } };
    return P;
  };
  // a crate that was nailed together, and a barrel with its hoops: shapes for inst(), tinted by whatever colour they are given
  const shapes = {}; D.tinted = col => S.gfx.mat(col, { vc: true });
  D.crateGeo = function () { if (shapes.crate) return shapes.crate; const P = D.painter(), w = '#ffffff', d = '#a89a92';
    P.box(d, 0.62, 0.64, 0.62, 0, 0, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.box(w, 0.1, 0.7, 0.1, sx * 0.3, 0, sz * 0.3);
    for (const y of [-0.3, 0.3]) for (const s of [-1, 1]) { P.box(w, 0.5, 0.1, 0.06, 0, y, s * 0.32); P.box(w, 0.06, 0.1, 0.5, s * 0.32, y, 0); } for (const s of [-1, 1]) P.box(w, 0.08, 0.62, 0.05, 0, 0, s * 0.315, { rz: 0.7 }); P.box(w, 0.5, 0.04, 0.16, 0, 0.32, -0.16); P.box(w, 0.5, 0.04, 0.16, 0, 0.32, 0.1);
    return (shapes.crate = P.geo()); };
  D.barrelGeo = function () { if (shapes.barrel) return shapes.barrel; const P = D.painter(); P.add(new THREE.LatheGeometry([[0, -0.5], [0.27, -0.5], [0.34, -0.22], [0.36, 0], [0.34, 0.22], [0.28, 0.5], [0.24, 0.5], [0.24, 0.44], [0, 0.44]].map(q => new THREE.Vector2(q[0], q[1])), 12), '#ffffff', 0, 0, 0);
    for (const [y, r] of [[-0.36, 0.315], [-0.14, 0.355], [0.14, 0.355], [0.36, 0.32]]) P.add(new THREE.CylinderGeometry(r, r, 0.06, 12, 1, true), '#6a6670', 0, y, 0); return (shapes.barrel = P.geo()); };
  // ivy up a wall: [{ x, y, z, face, w, h, seed }], each a patch w wide and h high, its foot at x, y, z, the wall facing 'face'
  D.ivy = function (list) {
    if (!shapes.leaf) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.09, 0, -0.075, 0.01, 0.03, 0, -0.1, 0.012, 0.075, 0.01, 0.03], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); shapes.leaf = g; }
    const out = [], R = S.rnd, cols = ['#3f7058', '#5c8a5c', '#2f5a4a', '#74965a'];
    for (const v of list) { const fx = Math.sin(v.face), fz = Math.cos(v.face), rx = fz, rz = -fx; let k = v.seed * 91;
      for (let s = 0; s < Math.round(v.w * 2.6); s++) { let u = (R(k++) - 0.5) * v.w * 0.8, y = 0, lean = (R(k++) - 0.5) * 0.5; const top = v.h * (0.35 + 0.65 * R(k++)) * (1 - Math.abs(u) / v.w * 0.7);   // each stem climbs its own way, and puts out leaves as it goes
        while (y < top) { y += 0.07 + R(k++) * 0.06; lean += (R(k++) - 0.5) * 0.35; lean *= 0.93; u += lean * 0.09; const o = 0.05 + R(k++) * 0.09, j = (R(k++) - 0.5) * 0.3; out.push({ x: v.x + rx * (u + j) + fx * o, y: v.y + y, z: v.z + rz * (u + j) + fz * o, ry: v.face + (R(k++) - 0.5) * 1.2, rx: -0.25 - R(k++) * 0.5, rz: (R(k++) - 0.5) * 1.6, s: 0.8 + R(k++) * 0.9 - y / v.h * 0.3, c: cols[Math.floor(R(k++) * 4)] }); } } }
    return inst(shapes.leaf, '#ffffff', out, { ink: false, cast: false, mat: S.gfx.mat('#ffffff', { side: THREE.DoubleSide, flat: true }) }); };

  // a pool of light lying on the snow (additive, flat), under lanterns and in front of lit windows
  let poolTex = null;
  D.pool = function (r, col, op) {
    if (!poolTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); poolTex = new THREE.CanvasTexture(c); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: poolTex, color: col, transparent: true, opacity: op == null ? 0.5 : op, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m;
  };
  // a shaft of light: a long soft additive plane, brighter in the middle, fading at both ends
  let shaftTex = null;
  D.shaft = function (len, w, col, op) {
    if (!shaftTex) { const c = document.createElement('canvas'); c.width = 32; c.height = 128; const g = c.getContext('2d'); const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(0.25, 'rgba(255,255,255,0.8)'); v.addColorStop(0.75, 'rgba(255,255,255,0.5)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 32, 128);
      g.globalCompositeOperation = 'destination-in'; const hgrad = g.createLinearGradient(0, 0, 32, 0); hgrad.addColorStop(0, 'rgba(0,0,0,0)'); hgrad.addColorStop(0.5, 'rgba(0,0,0,1)'); hgrad.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hgrad; g.fillRect(0, 0, 32, 128); shaftTex = new THREE.CanvasTexture(c); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshBasicMaterial({ map: shaftTex, color: col, transparent: true, opacity: op == null ? 0.35 : op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.renderOrder = 3; return m;
  };
  D.shafts = [];
  D.build = function () {
    const W = S.world, H = W.height, scene = S.gfx.scene, put = W.put;
    const rnd = S.rnd;

    // ================================================================ Hollowmere
    // lantern posts round the square and down the lanes: an iron post, a little house of glass, a warm glow
    const lamps = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.35, r = 15.5; lamps.push([Math.cos(a) * r, Math.sin(a) * r]); }
    lamps.push([24, -2.2], [-30, 4], [-18, 22]);
    const lampList = lamps.filter(([x, z]) => !W.homes.some(h => Math.hypot(h.position.x - x, h.position.z - z) < 4.6));
    const posts = [], heads = [];
    for (const [x, z] of lampList) {
      const y = H(x, z); posts.push({ x, y: y + 1.3, z, sy: 1 }); heads.push({ x, y: y + 2.75, z });
      const gl = S.gfx.glowSprite('#ffc070', 2.6, 0.55); gl.position.set(x, y + 2.75, z); scene.add(gl);
      const pool = D.pool(3.2, '#ffb860', 0.45); pool.position.set(x, y + 0.04, z); scene.add(pool);
      W.circle(x, z, 0.18, 2.5);
    }
    inst(new THREE.CylinderGeometry(0.06, 0.09, 2.6, 6), '#3a3448', posts);
    inst(new THREE.BoxGeometry(0.34, 0.42, 0.34), '#ffd890', heads, { mat: S.gfx.glow('#ffd890') });
    inst(new THREE.ConeGeometry(0.3, 0.26, 4), '#3a3448', heads.map(h => ({ x: h.x, y: h.y + 0.33, z: h.z, ry: Math.PI / 4 })));
    inst(new THREE.ConeGeometry(0.24, 0.12, 4), '#f4f6ff', heads.map(h => ({ x: h.x, y: h.y + 0.43, z: h.z, ry: Math.PI / 4 })), { ink: false });

    // bunting: strings of little pastel flags sagging across the square between the cottages
    const flagCols = ['#ff8a9a', '#ffd27a', '#8ad8c0', '#9ab8ff', '#d8a0f0', '#fff4dc'];
    const flags = [], strings = [];
    const spans = [[V(-15, 0, 9), V(13, 0, 12)], [V(-13, 0, -12), V(12, 0, -13)], [V(-4, 0, 21), V(0, 0, -20)]];
    spans.forEach(([a, b], si) => {
      a = a.clone(); b = b.clone(); a.y = H(a.x, a.z) + 4.6; b.y = H(b.x, b.z) + 4.6; const n = Math.floor(a.distanceTo(b) / 0.9), pts = [];
      for (let i = 0; i <= n; i++) { const k = i / n, p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI) * 0.9; pts.push(p); if (i > 0 && i < n) flags.push({ x: p.x, y: p.y - 0.2, z: p.z, ry: Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2, c: flagCols[(i + si) % flagCols.length] }); }
      strings.push(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#5a4a5a' })));
    });
    strings.forEach(l => scene.add(l));
    { const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([-0.2, 0.2, 0, 0.2, 0.2, 0, 0, -0.25, 0], 3)); fg.computeVertexNormals();
      inst(fg, '#ffffff', flags, { side: THREE.DoubleSide, ink: false, cast: false, mat: new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }) }); }

    // icicles hanging from the front eaves of every cottage
    const ic = [];
    for (const h of W.homes) {
      const w = h.userData.w, d = h.userData.d, top = h.position.y + 0.6 + 2.8, n = Math.floor(w / 0.32);
      for (let i = 0; i < n; i++) { if (rnd(i * 7.3 + h.position.x) < 0.35) continue; const lx = -w / 2 + 0.2 + i * (w - 0.4) / n, lz = d / 2 + 0.38, len = 0.25 + rnd(i * 3.1 + h.position.z) * 0.45;
        const c = Math.cos(h.rotation.y), s = Math.sin(h.rotation.y); ic.push({ x: h.position.x + lx * c + lz * s, y: top - len / 2 + 0.05, z: h.position.z - lx * s + lz * c, sy: len / 0.5, rx: Math.PI }); }
    }
    inst(new THREE.ConeGeometry(0.05, 0.5, 5), '#d8ecff', ic, { emissive: '#7aa8e0', ei: 0.25, ink: false, cast: false });

    // a market stall by the south lane: a striped awning over a table of apples and jars
    { const g = new THREE.Group(), x = -5.5, z = -14.2; put(g, x, z, 0.35);
      for (const [px, pz] of [[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]]) { const p = M(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 6), '#7a5440'); p.position.set(px, 1.15, pz); g.add(p); }
      for (let i = 0; i < 6; i++) { const s = M(new THREE.BoxGeometry(0.46, 0.06, 1.6), i % 2 ? '#fff4e8' : '#e86a7a', { ink: i === 0 }); s.position.set(-1.15 + i * 0.46, 2.35 + (i % 2) * 0.001, 0.05); s.rotation.x = -0.18; g.add(s); }
      const tb = M(new THREE.BoxGeometry(2.6, 0.12, 1.1), '#a87850'); tb.position.set(0, 0.85, 0.1); g.add(tb);
      const skirt = M(new THREE.BoxGeometry(2.62, 0.75, 0.04), '#6a8ad8'); skirt.position.set(0, 0.45, 0.66); g.add(skirt);
      for (let i = 0; i < 3; i++) { const cr = M(new THREE.BoxGeometry(0.6, 0.22, 0.45), '#8a6440'); cr.position.set(-0.85 + i * 0.85, 1.02, 0.1); g.add(cr);
        for (let j = 0; j < 6; j++) { const ap = M(new THREE.SphereGeometry(0.075, 8, 6), i === 1 ? '#f0c040' : '#e04848', { ink: false }); ap.position.set(-0.85 + i * 0.85 + (j % 3 - 1) * 0.16, 1.16, 0.02 + (j > 2 ? 0.16 : 0)); g.add(ap); } }
      for (let i = 0; i < 4; i++) { const jar = M(new THREE.CylinderGeometry(0.07, 0.08, 0.2, 8), ['#d89a40', '#a84a6a', '#e8d080', '#6a9a4a'][i]); jar.position.set(-1.0 + i * 0.6, 1.18, 0.5); g.add(jar); }
      W.box(x, z, 1.5, 0.8, -0.35, 2.4); }

    // a cart with a broken wheel, leaning by the road out of the square, and barrels here and there
    { const g = new THREE.Group(), x = 18.5, z = 5.5; put(g, x, z, -0.5);
      const bed = M(new THREE.BoxGeometry(2.4, 0.5, 1.4), '#8a6040'); bed.position.y = 0.75; bed.rotation.z = 0.08; g.add(bed);
      const sn = M(new THREE.BoxGeometry(2.3, 0.12, 1.3), '#f4f6ff', { ink: false }); sn.position.y = 1.04; sn.rotation.z = 0.08; g.add(sn);
      for (const sd of [-1, 1]) { const wh = M(new THREE.TorusGeometry(0.48, 0.07, 6, 16), '#5a3e2a'); wh.position.set(0.2, 0.5 - (sd > 0 ? 0.14 : 0), sd * 0.78); wh.rotation.y = 0; if (sd > 0) wh.rotation.x = 0.35; g.add(wh);
        for (let k = 0; k < 4; k++) { const sp = M(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 4), '#5a3e2a', { ink: false }); sp.position.copy(wh.position); sp.rotation.set(wh.rotation.x, 0, k * Math.PI / 4); g.add(sp); } }
      const sh = M(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 5), '#6a4a30'); sh.rotation.z = Math.PI / 2 - 0.25; sh.position.set(-2.1, 0.45, 0); g.add(sh);
      W.circle(x, z, 1.4, 1.4); }
    const barrels = [];
    for (const [x, z] of [[-11, 13.6], [-10.2, 14.1], [9.5, -14.8], [10.4, -15.3], [15.2, 13.8], [-20.5, -3.2], [3.5, -17.6]]) { barrels.push({ x, y: H(x, z) + 0.45, z, ry: x }); W.circle(x, z, 0.4, 1); }
    inst(new THREE.CylinderGeometry(0.36, 0.32, 0.9, 10), '#9a6a44', barrels);
    inst(new THREE.TorusGeometry(0.36, 0.03, 4, 14), '#3a3448', barrels.flatMap(b => [{ x: b.x, y: b.y + 0.28, z: b.z, rx: Math.PI / 2 }, { x: b.x, y: b.y - 0.28, z: b.z, rx: Math.PI / 2 }]), { ink: false });
    inst(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 10), '#f4f6ff', barrels.map(b => ({ x: b.x, y: b.y + 0.48, z: b.z })), { ink: false });

    // washing on a line behind the Hale cottage, frozen stiff
    { const a = V(-20.5, 0, 13.5), b = V(-16.5, 0, 16.8); a.y = H(a.x, a.z); b.y = H(b.x, b.z);
      for (const p of [a, b]) { const po = M(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 5), '#6a4a30'); po.position.set(p.x, p.y + 1.1, p.z); scene.add(po); W.circle(p.x, p.z, 0.12, 2); }
      const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10, p = a.clone().lerp(b, k); p.y = S.lerp(a.y, b.y, k) + 2.1 - Math.sin(k * Math.PI) * 0.25; pts.push(p); }
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#d8d0c0' })));
      [['#f4ecd8', 0.6, 0.8], ['#6a8ad8', 0.45, 0.6], ['#e86a7a', 0.5, 0.5], ['#2f8f7a', 0.55, 0.75]].forEach(([c, w, h], i) => { const k = 0.2 + i * 0.2, p = pts[Math.round(k * 10)];
        const cl = M(new THREE.PlaneGeometry(w, h), c, { side: THREE.DoubleSide, inkW: 0.6 }); cl.position.set(p.x, p.y - h / 2, p.z); cl.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2; cl.rotation.z = (i % 2 ? 0.05 : -0.04); scene.add(cl); }); }

    // the children's snowman, with a scarf and a carrot nose
    { const g = new THREE.Group(), x = 7.8, z = 8.2; put(g, x, z, -2.3);
      [[0.55, 0.5], [0.4, 1.25], [0.28, 1.8]].forEach(([r, y]) => { const b = M(new THREE.SphereGeometry(r, 14, 10), '#f6f8ff'); b.position.y = y; g.add(b); });
      const nose = M(new THREE.ConeGeometry(0.05, 0.28, 6), '#f08a30', { ink: false }); nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.8, 0.36); g.add(nose);
      for (const sd of [-1, 1]) { const e = M(new THREE.SphereGeometry(0.04, 6, 4), '#2a2030', { ink: false }); e.position.set(sd * 0.1, 1.9, 0.25); g.add(e);
        const arm = M(new THREE.CylinderGeometry(0.02, 0.03, 0.7, 4), '#6a4a30', { ink: false }); arm.position.set(sd * 0.55, 1.35, 0); arm.rotation.z = sd * -1.0; g.add(arm); }
      const sc = M(new THREE.TorusGeometry(0.3, 0.07, 6, 14), '#e86a7a'); sc.rotation.x = Math.PI / 2; sc.position.y = 1.55; g.add(sc);
      const hat = M(new THREE.CylinderGeometry(0.17, 0.2, 0.26, 10), '#3a3448'); hat.position.y = 2.15; hat.rotation.z = 0.15; g.add(hat);
      W.circle(x, z, 0.55, 2); }

    // benches by the well
    for (const [x, z, r] of [[3.2, -2.6, 0.9], [-3.4, 2.4, 0.9 + Math.PI]]) { const g = new THREE.Group(); put(g, x, z, r);
      const s = M(new THREE.BoxGeometry(1.8, 0.1, 0.45), '#9a6a44'); s.position.y = 0.48; g.add(s);
      for (const sx of [-0.7, 0.7]) { const l = M(new THREE.BoxGeometry(0.1, 0.48, 0.4), '#6a4a30', { ink: false }); l.position.set(sx, 0.24, 0); g.add(l); }
      const sn = M(new THREE.BoxGeometry(1.7, 0.06, 0.4), '#f4f6ff', { ink: false }); sn.position.y = 0.56; g.add(sn); W.box(x, z, 0.9, 0.25, -r, 0.6); }

    // snow drifted up against every cottage wall, and a warm glow at each lit doorway
    { const drifts = [];
      for (const h of W.homes) { const q = h.quaternion, w = h.userData.w, d = h.userData.d;
        for (const [sx, sz, len, rot] of [[0, -1, w, 0], [-1, 0, d, Math.PI / 2], [1, 0, d, Math.PI / 2]]) for (let k = 0; k < 3; k++) {
          const lp = new THREE.Vector3(sx * (w / 2 + 0.25), 0, sz * (d / 2 + 0.25)).add(new THREE.Vector3(sx ? 0 : (k - 1) * len * 0.3, 0, sx ? (k - 1) * len * 0.3 : 0)).applyQuaternion(q).add(h.position);
          drifts.push({ x: lp.x, y: H(lp.x, lp.z) + 0.05, z: lp.z, s: 1, sx: len * 0.22, sy: 0.35 + rnd(k + lp.x) * 0.2, sz: 0.55, ry: h.rotation.y + rot }); }
        if (h.userData.glow) { const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q), r = new THREE.Vector3(1, 0, 0).applyQuaternion(q), dp = h.position.clone().addScaledVector(f, d / 2 + 0.2).addScaledVector(r, -w * 0.18);
          const gl = S.gfx.glowSprite('#ffb860', 2.4, 0.45); gl.position.set(dp.x, H(dp.x, dp.z) + 1.4, dp.z); scene.add(gl); const pl = D.pool(2.2, '#ffb060', 0.45); pl.position.set(dp.x + f.x * 0.9, H(dp.x, dp.z) + 0.04, dp.z + f.z * 0.9); scene.add(pl); } }
      inst(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#f6f8ff', drifts, { ink: false }); }
    // by every lit door: a pot of winter heather, and at some, a sack of flour or a pair of boots left out
    { const pots = [], heather = [], sacks = [];
      for (const h of W.homes) { const f = new THREE.Vector3(0, 0, 1).applyQuaternion(h.quaternion), r = new THREE.Vector3(1, 0, 0).applyQuaternion(h.quaternion), d = h.userData.d, w = h.userData.w;
        for (const sd of [-1, 1]) { const p = h.position.clone().addScaledVector(f, d / 2 + 0.45).addScaledVector(r, -w * 0.18 + sd * 0.85); p.y = H(p.x, p.z); pots.push({ x: p.x, y: p.y + 0.2, z: p.z });
          for (let k = 0; k < 5; k++) heather.push({ x: p.x + (rnd(k + p.x) - 0.5) * 0.25, y: p.y + 0.45 + rnd(k * 3 + p.z) * 0.1, z: p.z + (rnd(k * 7 + p.x) - 0.5) * 0.25, s: 0.9 + rnd(k) * 0.5, c: k % 2 ? '#c87ac8' : '#e8a0d8' }); }
        if (rnd(h.position.x) < 0.6) { const p = h.position.clone().addScaledVector(f, d / 2 + 0.6).addScaledVector(r, w * 0.35); sacks.push({ x: p.x, y: H(p.x, p.z) + 0.28, z: p.z, ry: rnd(p.z) * 3, sy: 0.85 }); } }
      inst(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 10), '#b8664a', pots);
      inst(new THREE.IcosahedronGeometry(0.09, 0), '#ffffff', heather, { ink: false, cast: false });
      inst(new THREE.SphereGeometry(0.3, 10, 8), '#d8c8a8', sacks); }
    // ================================================================ the East Road
    // a signpost where the road leaves the village, its arms painted with where they go
    { const g = new THREE.Group(), x = 26, z = W.roadZ(26) + 3.2; put(g, x, z, 0);
      const p = M(new THREE.CylinderGeometry(0.08, 0.1, 2.8, 6), '#6a4a30'); p.position.y = 1.4; g.add(p);
      const sign = (text, y, dir) => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x2 = c.getContext('2d'); x2.fillStyle = '#c89a68'; x2.fillRect(0, 0, 256, 64); x2.strokeStyle = '#5a3a24'; x2.lineWidth = 6; x2.strokeRect(3, 3, 250, 58);
        x2.fillStyle = '#3a2418'; x2.font = 'bold 30px Georgia, serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText(text, 128 - dir * 10, 34);
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
        const b = M(new THREE.BoxGeometry(1.5, 0.36, 0.06), '#c89a68', { inkW: 0.7 }); b.position.set(dir * 0.62, y, 0); g.add(b);
        for (const sd of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.34), new THREE.MeshBasicMaterial({ map: tex })); f.position.set(dir * 0.62, y, sd * 0.035); if (sd < 0) f.rotation.y = Math.PI; g.add(f); }
        const tip = M(new THREE.ConeGeometry(0.18, 0.3, 3), '#c89a68', { inkW: 0.7 }); tip.rotation.z = -dir * Math.PI / 2; tip.position.set(dir * 1.5, y, 0); g.add(tip); };
      sign('WINTER WOOD', 2.35, 1); sign('HOLLOWMERE', 1.9, -1);
      const cap = M(new THREE.ConeGeometry(0.16, 0.14, 6), '#f4f6ff', { ink: false }); cap.position.y = 2.86; g.add(cap);
      W.circle(x, z, 0.2, 3); }
    // milestones along the road, and a run of broken fence
    const stones = [];
    for (let x = 30; x < 120; x += 11) { const sd = (x / 11) % 2 > 1 ? 1 : -1, z = W.roadZ(x) + sd * 3.6; if (W.isCreek(x, z)) continue; stones.push({ x, y: H(x, z) + 0.35, z, ry: x }); W.circle(x, z, 0.3, 0.8); }
    inst(new THREE.CylinderGeometry(0.22, 0.28, 0.8, 6), '#b8b4d0', stones, { soft: 0.25 });
    inst(new THREE.SphereGeometry(0.22, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), '#f4f6ff', stones.map(s => ({ x: s.x, y: s.y + 0.38, z: s.z, sy: 0.5 })), { ink: false, soft: 0.25 });
    for (let i = 0; i < 4; i++) { const x = 31 + i * 3, z = W.roadZ(x) - 3.4; const f = S.props.fence(2.6); put(f, x, z, -0.05 + i * 0.03); if (i === 2) f.rotation.z = 0.25; }

    // ================================================================ the Winter Wood
    const inWood = (x, z) => x > 42 && x < 146 && Math.abs(z) < 44 && Math.abs(z - W.roadZ(x)) > 4.5 && !W.isCreek(x, z) && Math.hypot(x - 114, z) > 9 && Math.hypot(x - 90, z + 26) > 8 && Math.hypot(x - W.den.x, z - W.den.z) > 7;
    const freeOfPines = (x, z, r) => !W.pineList.some(p => Math.abs(p.x - x) < r && Math.abs(p.z - z) < r && Math.hypot(p.x - x, p.z - z) < r);
    // birches: white trunks with dark marks, bare twigs, a few last gold leaves
    { const bt = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, 32, 128); g.fillStyle = '#3a3448';
        for (let i = 0; i < 14; i++) { const y = (i * 37) % 128, w = 6 + (i * 13) % 14; g.fillRect((i * 11) % 32, y, w, 2 + (i % 3)); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
      const bm = new THREE.MeshToonMaterial({ map: bt, gradientMap: S.gfx.gmap }); S.gfx.rimify(bm, 0.4, 0.3);
      const trunks = [], twigs = [], leaves = [];
      for (let i = 0; i < 400 && trunks.length < 70; i++) { const x = S.lerp(44, 144, rnd(i * 5.7 + 3)), z = S.lerp(-42, 42, rnd(i * 9.3 + 1)); if (!inWood(x, z) || !freeOfPines(x, z, 1.6)) continue;
        const h = 4 + rnd(i * 2.1) * 3, y = H(x, z), lean = (rnd(i * 4.4) - 0.5) * 0.15; trunks.push({ x, y: y + h / 2, z, sy: h, rz: lean, ry: rnd(i) * 6 }); W.circle(x, z, 0.2, h);
        for (let k = 0; k < 4; k++) { const ty = y + h * (0.55 + k * 0.12), a = rnd(i * 3 + k) * 6.28; twigs.push({ x: x + Math.sin(a) * 0.35, y: ty, z: z + Math.cos(a) * 0.35, ry: a, rz: 0.9, s: 1 - k * 0.15 });
          if (rnd(i * 7 + k) < 0.5) leaves.push({ x: x + Math.sin(a) * 0.8, y: ty + 0.4, z: z + Math.cos(a) * 0.8, s: 0.8 + rnd(i + k) * 0.5, c: rnd(i * 2 + k) < 0.5 ? '#ffd27a' : '#f0a050' }); } }
      inst(new THREE.CylinderGeometry(0.11, 0.16, 1, 7), '#ffffff', trunks, { mat: bm, soft: 0.3 });
      inst(new THREE.CylinderGeometry(0.015, 0.035, 1.1, 4), '#5a4a50', twigs.map(t => ({ x: t.x, y: t.y + 0.35, z: t.z, ry: t.ry, rx: 0.6, s: t.s })), { ink: false, soft: 0.8 });
      inst(new THREE.IcosahedronGeometry(0.22, 0), '#ffffff', leaves, { ink: false, flat: true, soft: 1.0 }); }
    // bare oaks: dark, crooked, their branches holding snow
    { const tr = [], br = [], sn = [];
      for (let i = 0; i < 300 && tr.length < 26; i++) { const x = S.lerp(44, 144, rnd(i * 6.1 + 11)), z = S.lerp(-42, 42, rnd(i * 2.9 + 7)); if (!inWood(x, z) || !freeOfPines(x, z, 2.4)) continue;
        const h = 3 + rnd(i) * 1.6, y = H(x, z); tr.push({ x, y: y + h / 2, z, sy: h, ry: rnd(i * 3) * 6 }); W.circle(x, z, 0.35, h);
        for (let k = 0; k < 4; k++) { const a = k / 4 * 6.28 + rnd(i + k), up = 0.55 + rnd(i * k + 1) * 0.45, L = 1.6 + rnd(k * 9 + i) * 1.0, by0 = y + h * (0.72 + k * 0.07);   // a branch leaves the trunk and rises outward
          const bx = x + Math.sin(a) * Math.sin(up) * L * 0.5, bz = z + Math.cos(a) * Math.sin(up) * L * 0.5, by = by0 + Math.cos(up) * L * 0.5;
          br.push({ x: bx, y: by, z: bz, ry: a, rx: up, sy: L }); sn.push({ x: bx, y: by + 0.09, z: bz, ry: a, rx: up, sy: L * 0.75 }); } }
      inst(new THREE.CylinderGeometry(0.22, 0.34, 1, 7), '#5a4650', tr, { soft: 0.4 });
      inst(new THREE.CylinderGeometry(0.05, 0.12, 1, 5), '#5a4650', br, { soft: 1.0 });
      inst(new THREE.CylinderGeometry(0.03, 0.08, 1, 5), '#f4f6ff', sn, { ink: false, soft: 1.0 }); }
    // berry bushes: round, dark teal under a cap of snow, studded with red berries
    { const bu = [], caps = [], berries = [];
      const tryBush = (x, z, i) => { const s = 0.6 + rnd(i * 3.3) * 0.5, y = H(x, z); bu.push({ x, y: y + s * 0.45, z, s, sy: 0.75 }); caps.push({ x, y: y + s * 0.62, z, s: s * 0.92, sy: 0.4 });
        for (let k = 0; k < 7; k++) { const a = k * 0.9 + i, e = 0.2 + (k % 3) * 0.2; berries.push({ x: x + Math.sin(a) * s * 0.95 * Math.cos(e), y: y + s * 0.45 + Math.sin(e) * s * 0.6, z: z + Math.cos(a) * s * 0.95 * Math.cos(e), s: 0.9 + (k % 2) * 0.3 }); } };
      let n = 0; for (let i = 0; i < 600 && n < 70; i++) { const x = S.lerp(30, 144, rnd(i * 8.1 + 2)), z = S.lerp(-42, 42, rnd(i * 4.7 + 5)); if ((x > 42 && !inWood(x, z)) || Math.abs(z - W.roadZ(x)) < 3.2 || (x <= 42 && Math.abs(z - W.roadZ(x)) > 9) || W.isCreek(x, z) || !freeOfPines(x, z, 1.3)) continue; tryBush(x, z, i); n++; }
      inst(new THREE.IcosahedronGeometry(1, 1), '#2f6e6a', bu, { flat: true, soft: 0.8 });
      inst(new THREE.IcosahedronGeometry(1, 1), '#f4f6ff', caps, { ink: false, flat: true, soft: 0.8 });
      inst(new THREE.SphereGeometry(0.06, 6, 4), '#e8384a', berries, { soft: 0.6, ink: false, cast: false, emissive: '#801020', ei: 0.4 }); }
    // ice crystals growing out of the snow by the creek and round the glade, glowing faintly blue
    { const cr = [];
      const cluster = (x, z, i) => { const y = H(x, z); for (let k = 0; k < 4; k++) cr.push({ x: x + (rnd(i * 3 + k) - 0.5) * 0.7, y: y + 0.2, z: z + (rnd(i * 5 + k) - 0.5) * 0.7, s: 0.5 + rnd(i + k * 2) * 0.7, sy: 1.8 + rnd(k + i) * 1.4, rx: (rnd(i * k) - 0.5) * 0.6, rz: (rnd(i + k * 7) - 0.5) * 0.6 }); };
      for (let i = 0; i < 9; i++) { const z = -36 + i * 9 + rnd(i) * 3; const x = 64 + Math.sin(z * 0.08) * 3 + (i % 2 ? 4.2 : -4.2); if (Math.abs(z - W.roadZ(x)) < 5) continue; cluster(x, z, i); }
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + 0.4, x = 114 + Math.cos(a) * 13, z = Math.sin(a) * 13; if (Math.abs(z - W.roadZ(x)) < 5) continue; cluster(x, z, i + 20); }
      inst(new THREE.OctahedronGeometry(0.22, 0), '#cfe8ff', cr, { emissive: '#6a9ae8', ei: 0.55, flat: true, inkW: 0.6, cast: false });
      cr.filter((c, i) => i % 4 === 0).forEach(c => { const g = S.gfx.glowSprite('#a8d0ff', 2.2, 0.35); g.position.set(c.x, c.y + 0.3, c.z); scene.add(g); }); }
    // god rays: shafts of light slanting down through gaps in the pines, and out of the lit windows of the village
    for (let i = 0; i < 18; i++) { const x = S.lerp(46, 140, rnd(i * 4.4 + 70)), z = S.lerp(-34, 34, rnd(i * 2.6 + 70)); if (!inWood(x, z)) continue;
      const sh = D.shaft(18, 1.6 + rnd(i) * 1.6, '#fff4dc', 0.22); sh.position.set(x, H(x, z) + 7, z); sh.rotation.set(0, rnd(i * 3) * 6.28, 0.45); scene.add(sh); D.shafts.push({ m: sh, base: 0.22, ph: i, below: true });
      const sh2 = sh.clone(); sh2.rotation.y += Math.PI / 2; scene.add(sh2); D.shafts.push({ m: sh2, base: 0.22, ph: i + 0.5, below: true }); }
    for (const h of W.homes) { if (!h.userData.glow) continue; const w = new THREE.Vector3(); h.userData.win.getWorldPosition(w); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(h.quaternion);
      const sh = D.shaft(4.2, 1.1, '#ffc880', 0.28); sh.position.copy(w).addScaledVector(f, 1.6).add(new THREE.Vector3(0, -0.9, 0)); sh.lookAt(sh.position.clone().add(new THREE.Vector3(-f.z, 0, f.x))); sh.rotateZ(1.0); scene.add(sh); D.shafts.push({ m: sh, base: 0.28, ph: h.position.x, below: true }); }
    // low mist lying in the hollows of the wood
    for (let i = 0; i < 16; i++) { const x = S.lerp(48, 140, rnd(i * 3.7 + 50)), z = S.lerp(-36, 36, rnd(i * 6.1 + 50)); const m = S.gfx.glowSprite('#e8eaff', 14 + rnd(i) * 8, 0.18); m.material.blending = THREE.NormalBlending; m.position.set(x, H(x, z) + 0.9, z); m.scale.y *= 0.35; scene.add(m); mist.push(m); }

    // motes of light drifting in the wood, and glitter on the snow round the camera
    D.air();
  };
  // what drifts in the air near her, wherever she is
  D.air = function () { if (motes) return; const scene = S.gfx.scene;
    motes = particles(220, 26, 6, '#fff2c8', 0.16, true);
    glitter = particles(500, 22, 0.15, '#ffffff', 0.07, false);
  };

  function particles(n, spread, hgt, col, size, drift) {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), ph = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * spread * 2; p[i * 3 + 1] = Math.random() * hgt; p[i * 3 + 2] = (Math.random() - 0.5) * spread * 2; ph[i] = Math.random() * 6.28; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, col: { value: new THREE.Color(col) }, size: { value: size * 380 }, k: { value: 1 } },
      vertexShader: 'attribute float ph; uniform float t, size; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float tw = 0.5 + 0.5 * sin(t * (1.5 + fract(ph * 7.0) * 3.0) + ph * 9.0); vA = pow(tw, 4.0); gl_PointSize = size * (0.4 + vA * 0.8) / -mv.z; }',
      fragmentShader: 'uniform vec3 col; uniform float k; varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d); float a = smoothstep(0.5, 0.0, r); float st = max(1.0 - abs(d.x) * 9.0, 0.0) * smoothstep(0.5, 0.0, abs(d.y)) + max(1.0 - abs(d.y) * 9.0, 0.0) * smoothstep(0.5, 0.0, abs(d.x)); gl_FragColor = vec4(col, (a * 0.6 + st * 0.6) * vA * k); }',
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.userData = { spread, drift }; S.gfx.scene.add(pts); return pts;
  }
  function wrapAround(pts, c, dt, groundY) {
    const a = pts.geometry.attributes.position.array, s = pts.userData.spread, ph = pts.geometry.attributes.ph.array;
    for (let i = 0; i < a.length; i += 3) {
      if (pts.userData.drift) { a[i] += Math.sin(S.now * 0.3 + ph[i / 3]) * dt * 0.25; a[i + 1] += Math.sin(S.now * 0.5 + ph[i / 3] * 2) * dt * 0.15; }
      if (a[i] - c.x > s) a[i] -= 2 * s; else if (a[i] - c.x < -s) a[i] += 2 * s;
      if (a[i + 2] - c.z > s) a[i + 2] -= 2 * s; else if (a[i + 2] - c.z < -s) a[i + 2] += 2 * s;
      if (groundY) a[i + 1] = S.world.height(a[i], a[i + 2]) + 0.04 + (ph[i / 3] % 0.1);
    }
    pts.geometry.attributes.position.needsUpdate = true;
  }
  let gT = 0;
  // footprints she leaves in the snow, fading after a while
  const prints = []; let lastPrint = null, printSide = 1, printMat = null;
  function footprint(p) {
    if (!printMat) printMat = new THREE.MeshBasicMaterial({ color: '#b8b4dc', transparent: true, opacity: 0.55, depthWrite: false });
    const m = prints.length >= 70 ? prints.shift().m : new THREE.Mesh(new THREE.CircleGeometry(0.09, 8), printMat.clone());
    const sx = Math.cos(p.yaw) * 0.12 * printSide; printSide *= -1;
    m.position.set(p.pos.x + sx, S.world.height(p.pos.x, p.pos.z) + 0.03, p.pos.z - Math.sin(p.yaw) * 0.12 * -printSide); m.rotation.set(-Math.PI / 2, 0, -p.yaw); m.scale.set(1, 1.6, 1); m.material.opacity = 0.55;
    if (!m.parent) S.gfx.scene.add(m); prints.push({ m, age: 0 });
  }
  // crows over the wood, and a fox that bolts across the road the first time she comes near
  let crows = null, fox = null;
  function makeCrows() {
    crows = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(), body = S.gfx.mesh(new THREE.SphereGeometry(0.16, 8, 6), '#1e1a2a', { inkW: 0.5 }); body.scale.set(0.8, 0.7, 1.5); g.add(body);
      const ws = []; for (const sd of [-1, 1]) { const w = new THREE.Group(); w.position.x = sd * 0.08; g.add(w); const pl = S.gfx.mesh(new THREE.PlaneGeometry(0.5, 0.2), '#1e1a2a', { side: THREE.DoubleSide, ink: false }); pl.rotation.x = -Math.PI / 2; pl.position.x = sd * 0.25; w.add(pl); ws.push(w); }
      S.gfx.scene.add(g); crows.push({ g, ws, a: i * 0.7, r: 10 + (i % 3) * 4, h: 16 + (i % 4) * 2, sp: 0.16 + (i % 3) * 0.04, cx: 85 + (i % 2) * 15, cz: (i % 3 - 1) * 12 }); }
  }
  function makeFox() {
    const g = new THREE.Group(), fur = '#e0743a', M = (geo, c, o) => S.gfx.mesh(geo, c, o);
    const body = M(new THREE.CapsuleGeometry(0.15, 0.45, 4, 8), fur); body.rotation.x = Math.PI / 2; body.position.y = 0.36; g.add(body);
    const head = M(new THREE.ConeGeometry(0.15, 0.36, 7), fur); head.rotation.x = Math.PI / 2; head.position.set(0, 0.46, 0.42); g.add(head);
    for (const sd of [-1, 1]) { const e = M(new THREE.ConeGeometry(0.05, 0.14, 4), '#3a2a20', { ink: false }); e.position.set(sd * 0.07, 0.6, 0.32); g.add(e); }
    const tail = M(new THREE.ConeGeometry(0.11, 0.5, 7), fur); tail.rotation.x = -Math.PI / 2 - 0.4; tail.position.set(0, 0.42, -0.5); g.add(tail);
    const tip = M(new THREE.SphereGeometry(0.07, 6, 5), '#ffffff', { ink: false }); tip.position.set(0, 0.6, -0.74); g.add(tip);
    const legs = []; for (const [x, z] of [[-0.08, 0.2], [0.08, 0.2], [-0.08, -0.2], [0.08, -0.2]]) { const l = M(new THREE.CylinderGeometry(0.03, 0.025, 0.3, 5), '#3a2a20', { ink: false }); l.position.set(x, 0.15, z); g.add(l); legs.push(l); }
    g.visible = false; S.gfx.scene.add(g); fox = { g, legs, run: false, t: 0 };
  }
  D.tick = function (dt, t) {
    const pl = S.actors.player, gust = S.wind(t);
    for (const sw of S.props.swayers || []) { sw.g.rotation.z = Math.sin(t * 1.1 + sw.ph) * 0.03 * gust; sw.g.rotation.x = Math.sin(t * 0.8 + sw.ph * 2) * 0.02 * gust; }
    // footprints, in the snow Below only
    if (pl && !S.world.inDawn(pl.pos.z) && !S.world.inUmbra(pl.pos.z) && !S.world.inStar(pl.pos.x) && !pl.air) {
      if (!lastPrint) lastPrint = pl.pos.clone(); if (pl.pos.distanceTo(lastPrint) > 0.55) { footprint(pl); lastPrint.copy(pl.pos); } }
    for (const f of prints) { f.age += dt; if (f.age > 16) f.m.material.opacity = Math.max(0, 0.55 - (f.age - 16) * 0.1); }
    if (!crows) { makeCrows(); makeFox(); }
    const below = pl && pl.pos.x > 30 && pl.pos.x < 160 && Math.abs(pl.pos.z) < 80;
    for (const c of crows) { c.g.visible = below; if (!below) continue; c.a += dt * c.sp; c.g.position.set(c.cx + Math.cos(c.a) * c.r, c.h + Math.sin(t * 0.7 + c.a) * 0.6, c.cz + Math.sin(c.a) * c.r); c.g.rotation.y = -c.a; c.g.rotation.z = -0.3; const w = Math.sin(t * 9 + c.a * 5) * 0.7; c.ws[0].rotation.z = w; c.ws[1].rotation.z = -w; }
    if (below && Math.random() < dt * 0.25) S.audio.sfx('caw');
    if (pl && pl.pos.x > 38 && pl.pos.x < 60 && Math.random() < dt * 0.3) S.audio.sfx('chirp');
    // the fox: once, as she first reaches the edge of the wood
    if (fox && !fox.done && pl && pl.pos.x > 43 && pl.pos.x < 60 && Math.abs(pl.pos.z) < 30) { fox.done = true; fox.run = true; fox.t = 0; fox.g.visible = true; fox.x0 = pl.pos.x + 7; S.audio.sfx('yelp'); }
    if (fox && fox.run) { fox.t += dt; const z = S.world.roadZ(fox.x0) - 9 + fox.t * 7, x = fox.x0 + Math.sin(fox.t * 2) * 0.6; fox.g.position.set(x, S.world.height(x, z), z); fox.g.rotation.y = 0.1;
      fox.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 22 + (i % 2) * Math.PI) * 0.7); fox.g.children[0].position.y = 0.36 + Math.abs(Math.sin(t * 22)) * 0.04; if (fox.t > 3) { fox.run = false; fox.g.visible = false; } }
    if (!motes) return; const c = S.gfx.camera.position, p = S.actors.player;
    motes.material.uniforms.t.value = t; glitter.material.uniforms.t.value = t;
    const woodK = p ? S.clamp((p.pos.x - 40) / 10, 0, 1) : 0; motes.material.uniforms.k.value = woodK; motes.visible = woodK > 0.01;
    wrapAround(motes, c, dt, false); if (motes.visible) { const wood = c.x < 300 && !S.world.inDawn(c.z) && !S.world.inUmbra(c.z), base = p.pos.y;   /* the ground under each of them is only asked for in the wood; anywhere else, hers will do */ const a = motes.geometry.attributes.position.array; for (let i = 1; i < a.length; i += 3) { const gy = wood ? S.world.height(a[i - 1], a[i + 1]) : base; if (a[i] < gy + 0.3) a[i] = gy + 5.5; if (a[i] > gy + 6) a[i] = gy + 0.4; } }
    glitter.visible = !S.world.inDawn(c.z) && !S.world.inUmbra(c.z) && !S.world.inStar(c.x);
    gT -= dt; if (gT <= 0) { gT = 0.25; wrapAround(glitter, c, 0, true); }   // the glitter lies on the snow; re-laid round the camera four times a second
    for (const s of D.shafts) { s.m.visible = s.below ? (!S.world.inDawn(c.z) && !S.world.inUmbra(c.z) && !S.world.inStar(c.x)) : true; s.m.material.opacity = s.base * (0.75 + Math.sin(t * 0.4 + s.ph) * 0.25) * (S.gfx.skyMat.uniforms.stars.value > 0.6 ? 0.3 : 1); }   // they breathe, and dim at night
    for (const m of mist) m.material.opacity = 0.14 + Math.sin(t * 0.2 + m.position.x) * 0.05;
  };
})(window.SH);
