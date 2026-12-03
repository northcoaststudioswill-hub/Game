'use strict';
// Starhaven (3D): the far world. Layers of mountains round the edge of everything Below and round Starhaven, each
// layer a little more lost in the sky's colour than the one in front; painted clouds drifting on the horizon,
// shaded like anime cumulus; and an aurora over the wood at night (and always over Starhaven), slow curtains of
// green and violet. Nothing here is solid; it is all scenery, tinted every frame by the hour.
(function (S) {
  const K = S.sky = { sets: [] };
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  let cloudTex = null;
  function makeCloudTex() {   // a puffy cumulus: overlapping round lobes, lit from above, a soft violet underside
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    const lobes = [[60, 80, 34], [100, 62, 44], [150, 58, 48], [196, 76, 36], [128, 88, 40], [80, 92, 28], [176, 92, 30]];
    for (const [x, y, r] of lobes) { const gr = g.createRadialGradient(x, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.7, 'rgba(240,236,255,0.95)'); gr.addColorStop(1, 'rgba(210,200,240,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
    const sh = g.createLinearGradient(0, 70, 0, 128); sh.addColorStop(0, 'rgba(150,140,200,0)'); sh.addColorStop(1, 'rgba(150,140,200,0.55)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 0, 256, 128);
    cloudTex = new THREE.CanvasTexture(c); cloudTex.colorSpace = THREE.SRGBColorSpace;
  }
  // a ring of mountain silhouettes: a jagged band, one mesh per layer
  function range(cx, cz, r, h, seed, n) {
    const pos = [], idx = [], cap = [], cidx = []; const segs = n || 120;
    for (let i = 0; i <= segs; i++) { const a = i / segs * Math.PI * 2, j = S.noise2(i * 0.18 + seed, seed) * 0.8 + S.noise2(i * 0.6 + seed * 3, 1) * 0.35, top = h * (0.45 + j);
      const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, x2 = cx + Math.cos(a) * (r - 0.5), z2 = cz + Math.sin(a) * (r - 0.5); pos.push(x, -30, z, x, top, z);
      const capH = Math.max(0, top - h * 0.62) * 0.9 + 0.5;   // snow lying on the higher peaks, ragged at its lower edge
      cap.push(x2, top - capH * (0.7 + S.noise2(i * 0.9, seed + 5) * 0.6), z2, x2, top + 0.1, z2);
      if (i < segs) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); cidx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#8a88b8', fog: false, side: THREE.DoubleSide })); m.renderOrder = -5; m.frustumCulled = false;
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cap, 3)); cg.setIndex(cidx);
    const cm = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: '#e8eaff', fog: false, side: THREE.DoubleSide })); cm.renderOrder = -4; cm.frustumCulled = false; m.add(cm); m.userData.cap = cm; return m;
  }
  function aurora(cx, cz, r, y) {
    const geo = new THREE.CylinderGeometry(r, r, 26, 64, 1, true, -0.9, 1.8);
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      uniforms: { t: { value: 0 }, k: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float t, k; varying vec2 vUv; void main(){ float x = vUv.x * 9.0; float w = sin(x + t * 0.3) * 0.5 + sin(x * 2.3 - t * 0.2) * 0.3 + sin(x * 5.1 + t * 0.7) * 0.12; float band = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.35 + w * 0.2, 1.0, vUv.y)); float cur = 0.55 + 0.45 * sin(x * 3.0 + t * 0.5 + vUv.y * 4.0); vec3 c = mix(vec3(0.25, 1.0, 0.65), vec3(0.65, 0.4, 1.0), smoothstep(0.2, 0.9, vUv.y)); gl_FragColor = vec4(c * band * cur * k * 0.55, 1.0); }' });
    const m = new THREE.Mesh(geo, mat); m.position.set(cx, y, cz); m.rotation.y = Math.PI / 2; m.frustumCulled = false; return m;
  }
  function set(cx, cz, rBase, opts) {
    const g = new THREE.Group(), layers = [];
    [[rBase, 34, 1], [rBase + 50, 52, 2], [rBase + 105, 74, 3]].forEach(([r, h, i]) => { const m = range(cx, cz, r, h * (opts.hk || 1), i * 7 + (opts.seed || 0)); g.add(m); layers.push({ m, i }); });
    if (!cloudTex) makeCloudTex(); const clouds = [];
    for (let i = 0; i < 14; i++) { const a = S.rnd(i * 3.7 + (opts.seed || 0)) * Math.PI * 2, r = rBase + 20 + S.rnd(i * 5.1) * 120, s = 40 + S.rnd(i) * 50;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, fog: false, depthWrite: false })); sp.scale.set(s, s * 0.5, 1); sp.position.set(cx + Math.cos(a) * r, 26 + S.rnd(i * 9) * 34, cz + Math.sin(a) * r); g.add(sp); clouds.push({ sp, a, r, sp0: 0.002 + S.rnd(i * 2) * 0.004 }); }
    const au = opts.aurora ? aurora(cx + (opts.ax || 0), cz, rBase + 60, 70) : null; if (au) g.add(au);
    S.gfx.scene.add(g); const s = { g, layers, clouds, au, cx, cz, opts }; K.sets.push(s); return s;
  }
  K.build = function () {
    const s = set(50, 0, 190, { aurora: true, ax: 40, seed: 0, region: 'below' });
    // the moon Below: only when the stars are out (the night of the word, the dark before dawn)
    const mg = new THREE.Group(); mg.position.set(-90, 95, -160); s.g.add(mg);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: '#f4f0ff', transparent: true, fog: false })); mg.add(disc);
    for (let i = 0; i < 5; i++) { const cr = new THREE.Mesh(new THREE.CircleGeometry(0.9 + i * 0.5, 16), new THREE.MeshBasicMaterial({ color: '#d0d0ec', transparent: true, fog: false })); cr.position.set(-3 + i * 1.6, 2.5 - (i % 3) * 2.2, 0.05); mg.add(cr); }
    const halo = S.gfx.glowSprite('#c8d0ff', 70, 0.6); mg.add(halo); s.moon = mg;
  };
  K.buildStar = function () { if (K.star) return; K.star = set(S.star.SX, 30, 120, { aurora: true, seed: 50, region: 'star' }); };
  // the Low Town reaches further east than the first ring of mountains stood: the same mountains, set further back
  K.wideStar = function () { if (K.starWide) return; K.starWide = true; if (K.star) { S.gfx.scene.remove(K.star.g); K.sets.splice(K.sets.indexOf(K.star), 1); }
    K.star = set(S.star.SX + 45, -5, 225, { aurora: true, seed: 50, region: 'star', hk: 1.7 }); };
  const _c = new THREE.Color(), _d = new THREE.Color();
  K.tick = function (dt, t) {
    const G = S.gfx, cam = G.camera.position, W = S.world, low = G.skyMat.uniforms.low.value, mid = G.skyMat.uniforms.mid.value, top = G.skyMat.uniforms.top.value, stars = G.skyMat.uniforms.stars.value;
    for (const s of K.sets) {
      const here = s.opts.region === 'star' ? W.inStar(cam.x) : (!W.inStar(cam.x) && !W.inDawn(cam.z) && !W.inUmbra(cam.z)); s.g.visible = here; if (!here) continue;
      // each layer of mountains a little more sky-coloured than the one before it
      for (const L of s.layers) { _d.copy(top).lerp(mid, 0.4).multiplyScalar(0.55); _c.copy(_d).lerp(low, 0.25 + L.i * 0.2); L.m.material.color.copy(_c); if (L.m.userData.cap) L.m.userData.cap.material.color.copy(_c).lerp(_d.set('#ffffff'), 0.55 - stars * 0.25); }
      for (const c of s.clouds) { c.a += dt * c.sp0; c.sp.position.x = s.cx + Math.cos(c.a) * c.r; c.sp.position.z = s.cz + Math.sin(c.a) * c.r; c.sp.material.color.copy(_c.set(1, 1, 1).lerp(low, 0.35).lerp(top, stars * 0.5)); c.sp.material.opacity = 0.9 - stars * 0.45; }
      if (s.moon) { s.moon.lookAt(cam); const k = S.clamp((stars - 0.4) * 2.5, 0, 1); s.moon.visible = k > 0.01; s.moon.children.forEach(c => { if (c.material) c.material.opacity = (c.isSprite ? 0.6 : 1) * k; }); }
      if (s.au) { s.au.material.uniforms.t.value = t; const want = s.opts.region === 'star' ? 1 : S.clamp((stars - 0.3) * 2, 0, 1); s.au.material.uniforms.k.value = S.damp(s.au.material.uniforms.k.value, want, 1.5, dt); s.au.visible = s.au.material.uniforms.k.value > 0.01; }
    }
  };
})(window.SH);
