'use strict';
// Starhaven (3D): the things in the world, built from toon volumes and inked. Hollowmere's cottages (timber and
// stone under snow, a warm window, smoke), the pines of the Winter Wood (drawn many at once), the well, the Accord
// stone, snares, the white Stair that comes down out of the sky, the Horizon's curtain, and the low star.
(function (S) {
  const P = S.props = {};
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);

  // ---- a cottage: stone footing, timber walls, a steep roof heavy with snow, a chimney, a door and a lit window
  P.cottage = function (o) {
    const g = new THREE.Group(), w = o.w || 6, d = o.d || 5, h = o.h || 2.8, rh = o.rh || 2.4, wall = o.wall || '#7a5a44', roof = o.roof || '#4a3a48';
    const base = M(new THREE.BoxGeometry(w + 0.3, 0.6, d + 0.3), '#6a6a78'); base.position.y = 0.3; g.add(base);
    const body = M(new THREE.BoxGeometry(w, h, d), wall); body.position.y = 0.6 + h / 2; g.add(body);
    // timber framing: dark beams on the long walls
    for (const sz of [-1, 1]) for (let i = 0; i <= 3; i++) { const b = M(new THREE.BoxGeometry(0.16, h, 0.12), '#3a2a20', { ink: false }); b.position.set(-w / 2 + i * w / 3, 0.6 + h / 2, sz * (d / 2 + 0.04)); g.add(b); }
    { const b = M(new THREE.BoxGeometry(w, 0.16, 0.12), '#3a2a20', { ink: false }); b.position.set(0, 0.6 + h * 0.55, d / 2 + 0.05); g.add(b); }
    // the roof: a triangular prism, and the snow lying on it a little proud of the slates
    const shape = new THREE.Shape(); shape.moveTo(-w / 2 - 0.5, 0); shape.lineTo(0, rh); shape.lineTo(w / 2 + 0.5, 0); shape.lineTo(-w / 2 - 0.5, 0);
    const rg = new THREE.ExtrudeGeometry(shape, { depth: d + 0.8, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.8) / 2);
    const r = M(rg, roof); r.position.y = 0.6 + h; r.rotation.y = Math.PI / 2; r.scale.x = d / w > 1 ? 1 : 1; g.add(r);
    const sg = new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.55, 0.15); s.lineTo(0, rh + 0.16); s.lineTo(w / 2 + 0.55, 0.15); s.lineTo(w / 2 + 0.3, 0.32); s.lineTo(0, rh + 0.02); s.lineTo(-w / 2 - 0.3, 0.32); return s; })(), { depth: d + 0.9, bevelEnabled: false }); sg.translate(0, 0, -(d + 0.9) / 2);
    const snow = M(sg, '#f4f6ff', { ink: false }); snow.position.y = 0.6 + h; snow.rotation.y = Math.PI / 2; g.add(snow);
    // gable ends
    const gab = new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(0, rh * 0.95); s.lineTo(d / 2, 0); return s; })());
    for (const sx of [-1, 1]) { const gm = M(gab, wall, { side: THREE.DoubleSide, ink: false }); gm.position.set(sx * (w / 2 + 0.01), 0.6 + h, 0); gm.rotation.y = Math.PI / 2; g.add(gm); }
    // chimney and its smoke
    const ch = M(new THREE.BoxGeometry(0.7, 1.8, 0.7), '#6a6470'); ch.position.set(w * 0.25, 0.6 + h + rh * 0.6, -d * 0.2); g.add(ch);
    if (o.smoke !== false) { const sm = P.smoke(); sm.position.set(w * 0.25, 0.6 + h + rh * 0.6 + 1, -d * 0.2); g.add(sm); g.userData.smoke = sm; }
    // the door and the window, on the front (+Z)
    const door = M(new THREE.BoxGeometry(1.0, 1.9, 0.12), '#4a2e1c'); door.position.set(-w * 0.18, 0.6 + 0.95, d / 2 + 0.06); g.add(door);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), S.gfx.glow(o.dark ? '#2a2236' : '#ffcf8a')); win.position.set(w * 0.22, 0.6 + h * 0.58, d / 2 + 0.07); g.add(win);
    const fr = M(new THREE.BoxGeometry(1.06, 0.1, 0.1), '#3a2a20', { ink: false }); fr.position.set(w * 0.22, 0.6 + h * 0.58, d / 2 + 0.1); g.add(fr);
    const fr2 = M(new THREE.BoxGeometry(0.1, 0.9, 0.1), '#3a2a20', { ink: false }); fr2.position.copy(fr.position); g.add(fr2);
    if (!o.dark) { const gl = S.gfx.glowSprite('#ffb060', 2.2, 0.35); gl.position.set(w * 0.22, 0.6 + h * 0.58, d / 2 + 0.4); g.add(gl); g.userData.win = win; g.userData.glow = gl; }
    g.userData.w = w; g.userData.d = d;
    return g;
  };

  // ---- smoke: a few soft puffs that rise, drift and fade, recycled
  P.smoke = function () {
    const g = new THREE.Group(); g.userData.puffs = [];
    if (!P.puffTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 5; i++) { const gx = 22 + (i % 3) * 10, gy = 24 + (i >> 1) * 8, gr = x.createRadialGradient(gx, gy, 1, gx, gy, 18); gr.addColorStop(0, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); } P.puffTex = new THREE.CanvasTexture(c); }   // a soft, lumpy puff
    for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.puffTex, color: '#d8d4e4', transparent: true, opacity: 0.4, depthWrite: false })); s.userData.k = i / 6; g.add(s); g.userData.puffs.push(s); }
    return g;
  };
  P.tickSmoke = function (g, dt, t) {
    for (const s of g.userData.puffs) { s.userData.k = (s.userData.k + dt * 0.12) % 1; const k = s.userData.k; s.position.set(Math.sin(t * 0.3 + k * 6) * 0.4 + k * 1.6, k * 5, 0); const sc = 0.6 + k * 2; s.scale.set(sc, sc, 1); s.material.opacity = 0.45 * (1 - k); }
  };

  // ---- pines, many at once: a trunk, three tiers of boughs, and snow on each tier
  P.pines = function (list) {
    const g = new THREE.Group(), n = list.length;
    const parts = [
      [new THREE.CylinderGeometry(0.16, 0.24, 1.6, 6), '#4a3428', (t, h) => [0, 0.8 * h, 0, h * 0.9]],
    ];
    for (let i = 0; i < 3; i++) {
      const rr = 1.5 - i * 0.38, hh = 1.9 - i * 0.3, y = 1.4 + i * 1.15;
      parts.push([new THREE.ConeGeometry(rr, hh, 8), i % 2 ? '#2e4a4a' : '#264040', (t, h) => [0, y * h, 0, h]]);
      parts.push([new THREE.ConeGeometry(rr * 0.82, hh * 0.42, 8), '#eef2fc', (t, h) => [0, (y + hh * 0.34) * h, 0, h]]);
    }
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    parts.forEach(([geo, col, place], pi) => {
      const im = new THREE.InstancedMesh(geo, S.gfx.mat(col), n); im.castShadow = true; im.receiveShadow = pi > 0;
      list.forEach((t, i) => { const [x, y, z, h] = place(t, t.h); q.setFromAxisAngle(up, t.rot || 0); sc.set(h * (t.w || 1), h, h * (t.w || 1)); pos.set(t.x + x, t.y + y, t.z + z); mtx.compose(pos, q, sc); im.setMatrixAt(i, mtx); });
      im.instanceMatrix.needsUpdate = true; if (pi % 2 === 1 || pi === 0) S.gfx.inkMany(im, 1.1); g.add(im);
    });
    return g;
  };

  // ---- the well at the heart of the square
  P.well = function () {
    const g = new THREE.Group();
    const ring = M(new THREE.CylinderGeometry(1.15, 1.25, 0.9, 16, 1, true), '#8a8a9a', { side: THREE.DoubleSide }); ring.position.y = 0.45; g.add(ring);
    const lip = M(new THREE.TorusGeometry(1.18, 0.14, 6, 18), '#a8a8b8'); lip.rotation.x = Math.PI / 2; lip.position.y = 0.9; g.add(lip);
    const water = new THREE.Mesh(new THREE.CircleGeometry(1.1, 16), S.gfx.glow('#1a2240')); water.rotation.x = -Math.PI / 2; water.position.y = 0.3; g.add(water);
    for (const sx of [-1, 1]) { const p = M(new THREE.BoxGeometry(0.18, 2.2, 0.18), '#5a3e2a'); p.position.set(sx * 1.05, 1.1, 0); g.add(p); }
    const beam = M(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 6), '#5a3e2a'); beam.rotation.z = Math.PI / 2; beam.position.y = 2.0; g.add(beam);
    const rs = new THREE.Shape(); rs.moveTo(-1.5, 0); rs.lineTo(0, 0.8); rs.lineTo(1.5, 0); const rf = M(new THREE.ExtrudeGeometry(rs, { depth: 1.2, bevelEnabled: false }), '#4a3a48'); rf.position.set(0, 2.15, -0.6); g.add(rf);
    const bucket = M(new THREE.CylinderGeometry(0.22, 0.18, 0.3, 8), '#7a5638'); bucket.position.set(0.3, 1.35, 0); g.add(bucket);
    return g;
  };

  // ---- the Accord stone: white stone that never takes the snow, a sun on one face and a moon on the other
  P.accordStone = function () {
    const g = new THREE.Group();
    const s = M(new THREE.BoxGeometry(1.0, 2.4, 0.5), '#f0f0f8', { inkW: 1.3 }); s.position.y = 1.2; g.add(s);
    const top = M(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 12, 1, false, 0, Math.PI), '#f0f0f8'); top.rotation.z = Math.PI / 2; top.rotation.y = Math.PI / 2; top.position.y = 2.4; g.add(top);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), S.gfx.glow('#d8a040')); sun.position.set(0, 1.7, 0.26); g.add(sun);
    for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.14), S.gfx.glow('#d8a040')); const a = i / 8 * Math.PI * 2; r.position.set(Math.cos(a) * 0.32, 1.7 + Math.sin(a) * 0.32, 0.26); r.rotation.z = a - Math.PI / 2; g.add(r); }
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), S.gfx.glow('#8a9ac8')); moon.position.set(0, 1.7, -0.26); moon.rotation.y = Math.PI; g.add(moon);
    // the words cut under the sun: WHAT IS PUT OUT BELOW IS PAID FOR IN LIGHT, in the sky's script
    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#5a5a78'; x.lineWidth = 3; x.lineCap = 'round';
    for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const bx = 10 + i * 19, by = 14 + r * 22; let h = (r * 31 + i * 7) * 2654435761 >>> 0; const rr = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296); x.beginPath(); x.moveTo(bx + rr() * 10, by + rr() * 14); for (let k = 0; k < 3; k++) x.lineTo(bx + rr() * 12, by + rr() * 16); x.stroke(); }
    const words = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true })); words.position.set(0, 0.85, 0.26); g.add(words);
    return g;
  };

  P.fence = function (len) {
    const g = new THREE.Group(), n = Math.max(2, Math.round(len / 1.6));
    for (let i = 0; i <= n; i++) { const p = M(new THREE.BoxGeometry(0.14, 1.1, 0.14), '#5a3e2a'); p.position.set(-len / 2 + i * len / n, 0.55, 0); g.add(p); const sn = M(new THREE.BoxGeometry(0.2, 0.1, 0.2), '#f4f6ff', { ink: false }); sn.position.set(p.position.x, 1.14, 0); g.add(sn); }
    for (const y of [0.45, 0.85]) { const r = M(new THREE.BoxGeometry(len, 0.1, 0.08), '#6a4a32'); r.position.y = y; g.add(r); }
    return g;
  };
  P.crate = function () { const g = new THREE.Group(); const c = M(new THREE.BoxGeometry(0.8, 0.8, 0.8), '#8a6440'); c.position.y = 0.4; g.add(c); const s = M(new THREE.BoxGeometry(0.82, 0.08, 0.82), '#f4f6ff', { ink: false }); s.position.y = 0.82; g.add(s); return g; };
  P.woodpile = function () { const g = new THREE.Group(); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const l = M(new THREE.CylinderGeometry(0.16, 0.16, 1.2, 7), i % 2 ? '#7a5638' : '#6a4a30'); l.rotation.x = Math.PI / 2; l.position.set(-0.5 + i * 0.34 + r * 0.17, 0.17 + r * 0.3, 0); g.add(l); } return g; };
  P.rock = function (s) { const r = M(new THREE.DodecahedronGeometry(s, 0), '#6a6a80', { flat: true }); r.scale.y = 0.6; r.position.y = s * 0.25; const g = new THREE.Group(); g.add(r); const sn = M(new THREE.SphereGeometry(s * 0.8, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.35), '#f4f6ff', { ink: false }); sn.position.y = s * 0.3; g.add(sn); return g; };
  // a snare: a bent sapling and a loop of cord, with whatever it caught (or nothing)
  P.snare = function (caught) {
    const g = new THREE.Group(); const st = M(new THREE.CylinderGeometry(0.04, 0.05, 1.2, 5), '#5a3e2a'); st.position.y = 0.6; st.rotation.z = 0.5; g.add(st);
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 4, 12), S.gfx.glow('#c8b890')); loop.rotation.x = Math.PI / 2; loop.position.set(0.35, 0.05, 0); g.add(loop);
    if (caught) { const r = M(new THREE.SphereGeometry(0.2, 8, 6), '#c8c0b8'); r.scale.set(1.4, 0.8, 0.9); r.position.set(0.35, 0.16, 0); g.add(r); g.userData.rabbit = r; }
    return g;
  };
  // the Horizon: where the sky comes down to the ground, a standing curtain of light
  P.horizon = function (len, h) {
    const geo = new THREE.PlaneGeometry(len, h, 60, 1);
    const mat = new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, open: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: [
        'uniform float t; uniform float open; varying vec2 vU;',
        'void main(){ float x = vU.x * 40.0; float band = 0.5 + 0.5 * sin(x * 1.7 + t * 0.6) * sin(x * 0.53 - t * 0.31);',
        '  float ht = 0.55 + 0.35 * sin(x * 0.37 + t * 0.2); float a = smoothstep(ht, 0.0, vU.y) * (0.18 + 0.3 * band) * (1.0 + open * 1.5);',
        '  vec3 c = mix(vec3(0.6,1.0,0.86), vec3(0.75,0.68,1.0), 0.5 + 0.5 * sin(x * 0.21 + t * 0.15)); c = mix(c, vec3(1.0,0.75,0.85), 0.3 * sin(x * 0.11));',
        '  gl_FragColor = vec4(c * a, a); }'].join('\n'),
    });
    const m = new THREE.Mesh(geo, mat); m.position.y = h / 2; m.userData.mat = mat; return m;
  };
  // the white Stair: steps of stone that never takes the snow, coming down out of the sky one by one
  P.stair = function (n, rise, run) {
    const g = new THREE.Group(); g.userData.steps = [];
    for (let i = 0; i < n; i++) {
      const s = M(new THREE.BoxGeometry(2.6, 0.32, run * 1.05), '#f6f6ff', { inkW: 1.2, emissive: '#fff4dc', ei: 0.35 }); s.position.set(0, i * rise + 0.16, -i * run); s.visible = false; g.add(s); g.userData.steps.push(s);
      if (i % 3 === 0) { const gl = S.gfx.glowSprite('#fff4dc', 4, 0.25); gl.position.set(0, 0.6, 0); s.add(gl); }
    }
    return g;
  };
  // the low star: a ball of white light trailing a veil, humming one note
  P.lowStar = function () {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), S.gfx.glow('#ffffff')); g.add(core);
    const halo = S.gfx.glowSprite('#fff4dc', 4.5, 0.9); g.add(halo);
    const halo2 = S.gfx.glowSprite('#cfd6ff', 9, 0.35); g.add(halo2);
    g.userData.veil = [];
    for (let i = 0; i < 8; i++) { const v = S.gfx.glowSprite(i % 2 ? '#cfd6ff' : '#fff6d8', 1.4 - i * 0.12, 0.5 - i * 0.05); g.add(v); g.userData.veil.push(v); }
    const light = new THREE.PointLight('#e8ecff', 2.2, 18, 1.6); g.add(light); g.userData.light = light;
    g.userData.core = core; g.userData.halo = halo;
    return g;
  };
  // a waystone, pale against the dark, its names cut into it (the save points Above; one stands at the edge of the wood)
  P.arrow = function () { const g = new THREE.Group(); const s = M(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 4), '#8a6a3a', { ink: false }); s.rotation.x = Math.PI / 2; g.add(s); const h = M(new THREE.ConeGeometry(0.05, 0.12, 4), '#c8d0e0', { ink: false }); h.rotation.x = Math.PI / 2; h.position.z = 0.5; g.add(h); return g; };
})(window.SH);
