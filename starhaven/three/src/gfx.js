'use strict';
// Starhaven (3D): how the world is drawn. Toon shading in three flat tones, an ink line round everything solid
// (an inverted hull, as SOOTBORN's g3.js and Second Chance draw it), a painted sky, fog in the colour of the hour,
// and a quality setting that backs off by itself on a slow phone.
(function (S) {
  const G = S.gfx = {};
  // how a surface is smoothed (its normals), done straight over the numbers: hair, cloth and faces are smoothed again every
  // frame, and the library's own way, a vector object at a time, was a fifth of the work of a frame. The answer is the same.
  { const slow = THREE.BufferGeometry.prototype.computeVertexNormals, plain = a => a && !a.isInterleavedBufferAttribute && a.array instanceof Float32Array && a.itemSize === 3 && !a.normalized;
    THREE.BufferGeometry.prototype.computeVertexNormals = function () {
      const P = this.attributes.position; let N = this.attributes.normal; if (!plain(P) || N && !plain(N) || N && N.count < P.count) return slow.call(this);
      if (!N) { N = new THREE.BufferAttribute(new Float32Array(P.count * 3), 3); this.setAttribute('normal', N); } else N.array.fill(0);
      const p = P.array, n = N.array, I = this.index ? this.index.array : null, c = I ? I.length : P.count;
      for (let i = 0; i + 2 < c; i += 3) { const a = (I ? I[i] : i) * 3, b = (I ? I[i + 1] : i + 1) * 3, d = (I ? I[i + 2] : i + 2) * 3, bx = p[b], by = p[b + 1], bz = p[b + 2], ux = p[d] - bx, uy = p[d + 1] - by, uz = p[d + 2] - bz, vx = p[a] - bx, vy = p[a + 1] - by, vz = p[a + 2] - bz, x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
        n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[d] += x; n[d + 1] += y; n[d + 2] += z; }
      for (let i = 0, e = P.count * 3; i < e; i += 3) { const x = n[i], y = n[i + 1], z = n[i + 2], l = Math.sqrt(x * x + y * y + z * z) || 1; n[i] = x / l; n[i + 1] = y / l; n[i + 2] = z / l; }
      N.needsUpdate = true; }; }
  G.q = { auto: true, dpr: Math.min(window.devicePixelRatio || 1, 2), shadows: true, ink: true };
  // ---- graphics levels. Each sets how many pixels are drawn, the shadows, the effects, how far away the outlines
  // and the face's bones still work, and how finely the bodies are built (cells per body height, for the body and
  // for the hands). Auto picks one from the device, then steps down by itself if the frames come late.
  G.TIERS = [
    { name: 'Lowest', dpr: 0.6, shadows: false, map: 512, post: false, aa: false, ink: 7, face: 4, body: 95, hand: 300 },
    { name: 'Low', dpr: 0.8, shadows: false, map: 512, post: false, aa: false, ink: 10, face: 6, body: 115, hand: 380 },
    { name: 'Medium', dpr: 1, shadows: true, map: 512, post: true, aa: false, ink: 14, face: 8, body: 135, hand: 450 },
    { name: 'High', dpr: 1.5, shadows: true, map: 1024, post: true, aa: true, ink: 18, face: 9, body: 150, hand: 520 },
    { name: 'Ultra', dpr: 2, shadows: true, map: 2048, post: true, aa: true, ink: 28, face: 12, body: 170, hand: 600 }];
  // what this device is, as well as a page can tell: a phone or not, its memory and cores, and the name of its GPU
  G.detect = function () {
    const ua = navigator.userAgent || '', mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || '')), mem = navigator.deviceMemory || 0, cores = navigator.hardwareConcurrency || 0;
    let gpu = ''; try { const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl'); const ext = gl && gl.getExtension('WEBGL_debug_renderer_info'); gpu = gl ? String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) : ''; const lose = gl && gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (e) {}
    let t;
    if (/SwiftShader|llvmpipe|Software|Microsoft Basic/i.test(gpu)) t = 0;   // no GPU at all
    else if (mobile) {
      const adr = /Adreno[^\d]*(\d{3})/i.exec(gpu), mali = /Mali-G(\d+)/i.exec(gpu);
      if (/Apple/i.test(gpu) || /iPhone|iPad|Mac/i.test(ua)) t = (window.devicePixelRatio || 1) >= 3 ? 2 : 2;   // an iPhone or iPad: Medium, and Auto steps down if it must
      else if (adr) { const n = +adr[1]; t = n >= 730 ? 3 : n >= 640 ? 2 : 1; }
      else if (mali) { const n = +mali[1]; t = n >= 710 || (n >= 76 && n < 100) ? 2 : 1; }
      else if (/Xclipse|Immortalis/i.test(gpu)) t = 3;
      else t = 1;
      if (mem && mem <= 3) t = Math.min(t, 1); if (cores && cores <= 4) t = Math.min(t, 1);
    } else {
      if (/NVIDIA|GeForce|RTX|Radeon|AMD|Apple M\d|Apple GPU/i.test(gpu)) t = 4;
      else if (/Intel|UHD|Iris|Mali|Adreno/i.test(gpu)) t = 3;
      else t = 3;
      if (mem && mem <= 4) t = Math.min(t, 2);
    }
    G.device = { mobile, mem, cores, gpu, tier: t }; return t;
  };
  G.tier = 3; G.T = G.TIERS[3];
  // choose the level: from the setting (a number), or the device's own (Auto)
  G.pickTier = function () { const s = S.settings || {}, g = s.graphics; G.q.auto = g == null || g === 'auto'; G.tier = G.q.auto ? (G.device ? G.device.tier : G.detect()) : S.clamp(+g, 0, 4); G.T = G.TIERS[G.tier]; return G.tier; };
  // make a level true now: pixels, shadows, the shadow map's size, the effects
  G.applyTier = function (t) {
    G.tier = t; const T = G.T = G.TIERS[t]; if (!G.renderer) return;
    G.q.dpr = Math.min(window.devicePixelRatio || 1, T.dpr); G.resize();
    if (G.q.shadows !== T.shadows) { G.q.shadows = T.shadows; G.renderer.shadowMap.enabled = T.shadows; G.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
    if (G.key && G.key.shadow.mapSize.x !== T.map) { G.key.shadow.mapSize.set(T.map, T.map); if (G.key.shadow.map) { G.key.shadow.map.dispose(); G.key.shadow.map = null; } }
    if (G.post) G.post.on = T.post && !(S.settings && S.settings.calm && false);
    document.body.classList.toggle('lofi', !T.shadows);
  };

  G.init = function () {
    const cv = document.getElementById('gl');
    G.detect(); G.pickTier();
    const R = G.renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: G.T.aa, powerPreference: 'high-performance' });
    // a phone short of memory can take the picture away (the GPU context is lost): rather than a frozen frame, say so and
    // start the page again where she was (the part, from its last checkpoint)
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); S.logError && S.logError('the picture was lost (webgl context)'); const f = document.getElementById('fade'); f.classList.add('on');
      S.ui && S.ui.toast && S.ui.toast('The picture was lost. Starting again where you were...'); setTimeout(() => { const last = S.save && S.save.get().last; if (S.go && last && S.playing) S.go(last, true); else location.reload(); }, 1500); }, false);
    R.outputColorSpace = THREE.SRGBColorSpace;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    G.scene = new THREE.Scene();
    G.camera = new THREE.PerspectiveCamera(S.T.camFov, 1, 0.1, 600);
    // three tones: shadow, mid, lit. Hard steps, like paint laid flat with a brush
    const tones = new Uint8Array([172, 172, 255, 255]);   // anime cel: two clean tones, the shade light and soft, never mud
    G.gmap = new THREE.DataTexture(tones, 4, 1, THREE.RedFormat); G.gmap.minFilter = G.gmap.magFilter = THREE.NearestFilter; G.gmap.needsUpdate = true;
    // skin: a gentler step, so a face is never half in shadow (two tones, the shade only a little darker)
    G.gmapSkin = new THREE.DataTexture(new Uint8Array([232, 255]), 2, 1, THREE.RedFormat); G.gmapSkin.minFilter = G.gmapSkin.magFilter = THREE.NearestFilter; G.gmapSkin.needsUpdate = true;
    // light: a sky above, the ground's bounce below, and one key light that casts shadows
    G.hemi = new THREE.HemisphereLight(0xd8e0ff, 0x8a7aa8, 1.25); G.rim = { value: new THREE.Color('#ffe8f0') }; G.scene.add(G.hemi);
    G.key = new THREE.DirectionalLight(0xfff0dc, 1.6); G.key.position.set(-30, 40, 20); G.key.castShadow = true;
    G.key.shadow.mapSize.set(G.T.map, G.T.map); const sc = G.key.shadow.camera; sc.left = sc.bottom = -24; sc.right = sc.top = 24; sc.near = 1; sc.far = 120; G.key.shadow.bias = -0.0015;
    G.scene.add(G.key); G.scene.add(G.key.target);
    G.scene.fog = new THREE.Fog(0x8890b8, 30, 150);
    makeSky(); makePaper();
    window.addEventListener('resize', G.resize); G.q.dpr = Math.min(window.devicePixelRatio || 1, G.T.dpr); G.q.shadows = G.T.shadows; R.shadowMap.enabled = G.T.shadows; G.resize();
  };

  G.resize = function () {
    const w = window.innerWidth, h = window.innerHeight;
    G.renderer.setPixelRatio(G.q.dpr); G.renderer.setSize(w, h, false);
    G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); G.portrait = h > w;
  };

  // ---- materials: one toon material per colour, shared
  const mats = {};
  G.mat = function (color, o) {
    o = o || {}; const key = color + '|' + (o.emissive || '') + '|' + (o.vc ? 1 : 0) + '|' + (o.side || '') + '|' + (o.flat ? 1 : 0) + '|' + (o.op || '') + '|' + (o.skin ? 1 : 0) + (o.soft ? '|s' + o.soft : '');
    if (mats[key]) return mats[key];
    const m = new THREE.MeshToonMaterial({ color, gradientMap: o.skin ? G.gmapSkin : G.gmap, vertexColors: !!o.vc });
    if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei || 1; }
    if ((!o.flat || o.soft) && !o.vc) G.rimify(m, o.skin ? 0.35 : 0.5, o.soft);
    if (o.side) m.side = o.side; if (o.flat) m.flatShading = true;
    if (o.op) { m.transparent = true; m.opacity = o.op; m.depthWrite = false; }
    return (mats[key] = m);
  };
  // ---- hand-painted textures, drawn once on canvases: light, multiplied over the colour of whatever wears them
  const texs = {};
  function paint(name) {
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); let h = 7 + name.length * 131; const r = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, N, N);
    if (name === 'snow') {   // soft drifts brushed in lavender, and a scatter of glints
      for (let i = 0; i < 60; i++) { const x = r() * N, y = r() * N, w = 30 + r() * 70, gr = g.createRadialGradient(x, y, 0, x, y, w); gr.addColorStop(0, 'rgba(190,190,235,0.16)'); gr.addColorStop(1, 'rgba(190,190,235,0)'); g.fillStyle = gr; g.fillRect(x - w, y - w, w * 2, w * 2); }
      g.strokeStyle = 'rgba(170,170,220,0.14)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = r() * N, y = r() * N; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 6, x + 40 + r() * 30, y + r() * 6); g.stroke(); }
      g.fillStyle = 'rgba(150,150,210,0.25)'; for (let i = 0; i < 220; i++) g.fillRect(r() * N, r() * N, 1.5, 1.5);
    } else if (name === 'cobble') {   // rounded stones in rows, with dark joints
      g.fillStyle = 'rgba(60,50,90,0.45)'; g.fillRect(0, 0, N, N);
      for (let row = 0; row < 8; row++) for (let col = 0; col < 7; col++) { const w = N / 7, hh = N / 8, x = col * w + (row % 2) * w / 2 + (r() - 0.5) * 6, y = row * hh + (r() - 0.5) * 4, v = 225 + r() * 30;
        g.fillStyle = `rgb(${v},${v},${v + 4})`; g.beginPath(); g.ellipse(x + w / 2, y + hh / 2, w * 0.44, hh * 0.4, (r() - 0.5) * 0.3, 0, 6.3); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(x + w * 0.42, y + hh * 0.36, w * 0.18, hh * 0.1, -0.3, 0, 6.3); g.fill(); }
    } else if (name === 'planks') {   // deck boards: long planks with dark seams, staggered butt joints, grain and a nail at each end
      const n = 8, w = N / n; for (let i = 0; i < n; i++) { const y = i * w, tone = 0.92 + r() * 0.12; g.fillStyle = `rgba(${Math.round(255 * tone)},${Math.round(250 * tone)},${Math.round(240 * tone)},1)`; g.fillRect(0, y, N, w);
        for (let k = 0; k < 5; k++) { g.strokeStyle = 'rgba(120,80,40,0.10)'; g.lineWidth = 1; g.beginPath(); const gy = y + 3 + r() * (w - 6); g.moveTo(0, gy); g.bezierCurveTo(N * 0.3, gy + (r() - 0.5) * 4, N * 0.7, gy + (r() - 0.5) * 4, N, gy); g.stroke(); }
        g.fillStyle = 'rgba(60,36,20,0.55)'; g.fillRect(0, y, N, 2); const jx = (i % 2 ? 0.25 : 0.7) * N + (r() - 0.5) * 30; g.fillRect(jx, y, 2, w);
        g.fillStyle = 'rgba(50,40,36,0.5)'; for (const nx of [jx - 6, jx + 6]) { g.beginPath(); g.arc(nx, y + w * 0.5, 1.4, 0, Math.PI * 2); g.fill(); } }
    } else if (name === 'shingle') {   // overlapping rounded shingles, darker at their lower edge
      for (let row = 0; row < 6; row++) for (let col = 0; col < 7; col++) { const w = N / 6, hh = N / 6, x = col * w - (row % 2) * w / 2, y = row * hh, gr = g.createLinearGradient(0, y, 0, y + hh);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.75, 'rgba(225,222,240,1)'); gr.addColorStop(1, 'rgba(150,140,190,1)'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + w - 2, y); g.lineTo(x + w - 2, y + hh * 0.7); g.quadraticCurveTo(x + w / 2, y + hh * 1.05, x + 2, y + hh * 0.7); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(70,55,110,0.4)'; g.lineWidth = 1.5; g.stroke(); }
    } else if (name === 'stone') {   // ashlar blocks with mortar lines and a little texture in each
      g.fillStyle = 'rgba(90,80,130,0.35)'; g.fillRect(0, 0, N, N);
      for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++) { const w = N / 3.6, hh = N / 6, x = col * w - (row % 2) * w / 2 + 2, y = row * hh + 2, v = 232 + r() * 23;
        g.fillStyle = `rgb(${v},${v},${Math.min(255, v + 6)})`; g.fillRect(x, y, w - 4, hh - 4); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(x, y, w - 4, 3); }
    } else if (name === 'plaster') {   // soft mottling, a few hairline cracks
      for (let i = 0; i < 70; i++) { const x = r() * N, y = r() * N, w = 20 + r() * 50, gr = g.createRadialGradient(x, y, 0, x, y, w); gr.addColorStop(0, `rgba(${r() < 0.5 ? '200,170,150' : '180,170,210'},0.13)`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - w, y - w, w * 2, w * 2); }
      g.strokeStyle = 'rgba(120,100,120,0.25)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { let x = r() * N, y = r() * N; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 20; y += 6 + r() * 10; g.lineTo(x, y); } g.stroke(); }
    } else if (name === 'grass') {   // short brushed blades and a few flower dots
      for (let i = 0; i < 600; i++) { const x = r() * N, y = r() * N, v = r(); g.strokeStyle = v < 0.5 ? 'rgba(80,140,80,0.22)' : 'rgba(255,255,220,0.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 5 - r() * 5); g.stroke(); }
    } else if (name === 'paving') {   // large square flags, gold-veined
      g.fillStyle = 'rgba(180,150,110,0.35)'; g.fillRect(0, 0, N, N);
      for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) { const s = N / 3, v = 238 + r() * 17; g.fillStyle = `rgb(${v},${Math.round(v * 0.985)},${Math.round(v * 0.95)})`; g.fillRect(col * s + 2, row * s + 2, s - 4, s - 4);
        g.strokeStyle = 'rgba(210,170,90,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(col * s + r() * s, row * s + 4); g.quadraticCurveTo(col * s + r() * s, row * s + s / 2, col * s + r() * s, row * s + s - 4); g.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  G.tex = function (name, rx, ry) { const k = name + rx + 'x' + ry; if (texs[k]) return texs[k]; const base = texs[name] || (texs[name] = paint(name)); const t = base.clone(); t.needsUpdate = true; t.repeat.set(rx || 1, ry || rx || 1); return (texs[k] = t); };
  const tmats = {};
  G.texMat = function (color, name, rx, ry, o) {   // a toon material wearing one of the painted textures
    o = o || {}; const k = color + name + rx + 'x' + ry + (o.vc ? 'v' : '') + (o.side || ''); if (tmats[k]) return tmats[k];
    const m = new THREE.MeshToonMaterial({ color, map: G.tex(name, rx, ry), gradientMap: G.gmap, vertexColors: !!o.vc }); if (o.side) m.side = o.side; if (!o.vc) G.rimify(m, 0.4); return (tmats[k] = m);
  };
  // a flame: a teardrop of fire with a hot core, licking upward; it flickers by itself as it is drawn
  let flameGeo = null;
  G.flame = function (size, col, core) {
    if (!flameGeo) { const pts = [[0, 0], [0.42, 0.12], [0.5, 0.34], [0.4, 0.62], [0.22, 0.92], [0.07, 1.2], [0, 1.32]].map(p => new THREE.Vector2(p[0], p[1])); flameGeo = new THREE.LatheGeometry(pts, 9); }
    const g = new THREE.Group(), s = size || 0.3;
    const o = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: col || '#ff8a30', transparent: true, opacity: 0.88, depthWrite: false, blending: THREE.AdditiveBlending, fog: true }));
    const c = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: core || '#fff2b0', fog: true }));
    o.scale.setScalar(s); c.scale.set(s * 0.5, s * 0.55, s * 0.5); c.position.y = s * 0.04; g.add(o, c);
    const seed = Math.random() * 100; o.raycast = c.raycast = () => {};
    o.onBeforeRender = () => { const t = performance.now() * 0.001 + seed, k = 1 + Math.sin(t * 11.3) * 0.07 + Math.sin(t * 17.1) * 0.05; o.scale.set(s * (1 + Math.sin(t * 9.1) * 0.05), s * k, s * (1 + Math.cos(t * 8.3) * 0.05)); o.rotation.set(Math.sin(t * 3.7) * 0.08, t * 0.9, Math.cos(t * 4.1) * 0.08); c.scale.y = s * 0.55 * (0.92 + (k - 1) * 0.8); };
    return g;
  };
  G.glow = function (color, op) {   // unlit, for things that give off their own light
    const key = 'glow' + color + (op || 1); if (mats[key]) return mats[key];
    return (mats[key] = new THREE.MeshBasicMaterial({ color, transparent: op != null && op < 1, opacity: op == null ? 1 : op, fog: true }));
  };

  // a rim of light round the edge of anything rounded, in the colour of the sky: the anime glow on a cheek or a shoulder
  // what comes between the camera and her thins out to a fine stipple instead of pushing the camera about. `soft` things
  // (trees, posts, bushes; the number is how far out they reach) go as a whole, outline and all, as the line from the eye
  // to her passes under them, so none is ever cut open; anything else only by half, just where she stands behind it
  G.fadeP = { value: new THREE.Vector3() };   // where she is, seen from the camera (0: a staged shot, nothing thins)
  const FADE = 'float fdN = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));\n', NEAR = 'if (smoothstep(0.95, 0.45, length(fdV)) > fdN) discard;\n',
    HALF = ink => 'float fdL = length(fadeP); if (fdL > 1.6) { vec3 fdD = fadeP / fdL; float fdT = dot(fdV, fdD); float fdR = length(fdV - fdD * fdT); if (' + (ink ? 'smoothstep(1.4, 1.0, fdR) * smoothstep(0.3, 0.7, fdL - fdT) * 1.02' : 'smoothstep(0.85, 0.4, fdR) * smoothstep(1.0, 1.5, fdL - fdT) * 0.68') + ' > fdN) discard; }\n',
    GONE = ink => 'if (' + (ink ? 'min(1.02, vWh * 4.0)' : 'vWh * 1.02') + ' > fdN) discard;\n';
  G.inkFade = 'vec3 fdV = vP;\n' + FADE + NEAR + HALF(1);   // (for the outlines of skinned things: they thin away with whatever they are drawn round)
  const WHOLE = r => 'vWh = 0.0; { float fdL = length(fadeP); if (fdL > 0.5) {\n#ifdef USE_INSTANCING\nmat4 fdI = modelViewMatrix * instanceMatrix; float fdS = length(instanceMatrix[0].xyz);\n#else\nmat4 fdI = modelViewMatrix; float fdS = 1.0;\n#endif\n' +
    'vec3 fdU = viewMatrix[1].xyz, fdM = fdI[3].xyz, fdQ = fadeP * max(0.0, 1.0 - 0.8 / fdL); fdM -= fdU * dot(fdM, fdU); fdQ -= fdU * dot(fdQ, fdU); float fdK = clamp(dot(fdM, fdQ) / max(dot(fdQ, fdQ), 0.01), 0.0, 1.0); float fdW = fdS * ' + r.toFixed(2) + '; vWh = smoothstep(fdW + 0.75, fdW + 0.15, length(fdM - fdQ * fdK)); } }\n';
  const softVS = (v, r) => v.replace('void main', 'uniform vec3 fadeP; varying float vWh;\nvoid main').replace(/(void main\s*\(\)\s*\{)/, '$1 ' + WHOLE(r));
  G.time = { value: 0 }; G.gust = { value: 0 };
  // the wind: one breath for the whole world, a slow swell with gusts riding on it
  S.wind = t => 0.35 + 0.25 * Math.sin(t * 0.21) + Math.max(0, Math.sin(t * 0.13 + 1.3)) * 0.6;
  // a material that sways: toon and rim as usual, and its vertices pushed sideways by the wind, more the higher they sit
  G.swayMat = function (color, o) {
    o = o || {}; const m = new THREE.MeshToonMaterial({ color, gradientMap: G.gmap }); if (o.side) m.side = o.side; if (o.laid) m.vertexColors = true; G.rimify(m, 0.5, o.soft || 0.8); const rim = m.onBeforeCompile;
    m.onBeforeCompile = sh => { rim(sh); sh.uniforms.gust = G.gust; sh.uniforms.gT = G.time;
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'uniform float gust; uniform float gT;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip = instanceMatrix[3].xyz;\n#else\nvec3 ip = vec3(0.0);\n#endif\nfloat sw = (sin(gT * 1.4 + ip.x * 0.31 + ip.z * 0.17) * 0.6 + sin(gT * 2.3 + ip.z * 0.4) * 0.25) * gust * max(position.y + 0.8, 0.0) * ' + (o.amp || 0.06).toFixed(3) + ';\ntransformed.x += sw; transformed.z += sw * 0.4;');
      if (o.laid) sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute vec2 sway;\nvoid main() {').replace(/max\(position\.y \+ 0\.8, 0\.0\) \* [\d.]+/, 'sway.x').replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.xyz = color.xyz * mix(vec3(1.0), instanceColor.xyz, sway.y);\n#endif'); };   /* laid: each point says how far it sways, and whether it takes the copy's tint */
    m.customProgramCacheKey = () => 'sway' + (o.amp || 0.06) + 's' + (o.soft || 0.8) + (o.laid ? 'L' : '');
    return m;
  };
  const GOLDS = ['#e8c070', '#ffd27a', '#c8a050', '#e0b050', '#d8a840', '#d8b060', '#ffe09a', '#e8c070'];
  G.rimify = function (m, k, soft) {
    const gold = m.color && GOLDS.some(h => m.color.getHexString() === h.slice(1));   // gold catches a moving glint
    m.onBeforeCompile = sh => {
      sh.uniforms.rimCol = G.rim; sh.uniforms.gT = G.time; sh.uniforms.fadeP = G.fadeP;
      if (soft) { sh.vertexShader = softVS(sh.vertexShader, soft); sh.fragmentShader = 'varying float vWh;\n' + sh.fragmentShader; }
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 rimCol; uniform float gT; uniform vec3 fadeP;\nvoid main() {\nvec3 fdV = -vViewPosition;\n' + FADE + NEAR + (soft ? GONE() : HALF()))
        .replace('#include <opaque_fragment>', gold ? 'float gl = pow(max(0.0, sin(vViewPosition.x * 3.0 + vViewPosition.y * 2.0 - gT * 1.8)), 26.0);\noutgoingLight += vec3(1.0, 0.92, 0.7) * gl * 0.8 + vec3(0.06, 0.04, 0.0);\n#include <opaque_fragment>' : '#include <opaque_fragment>')
        .replace('#include <opaque_fragment>', 'float lr = dot(outgoingLight, vec3(0.333)) / max(dot(diffuseColor.rgb, vec3(0.333)), 0.001);\noutgoingLight *= mix(vec3(0.86, 0.88, 1.1), vec3(1.0), smoothstep(0.5, 0.8, lr));\nfloat rimF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);\noutgoingLight += rimCol * smoothstep(0.25, 0.6, rimF) * ' + k.toFixed(2) + ';\n#include <opaque_fragment>');   // shade goes cool, as anime paints it
    };
    if (soft) m.userData.noBatch = 1;   // it fades by where its own middle is
    m.customProgramCacheKey = () => 'rim' + k + (gold ? 'g' : '') + (soft ? 's' + soft : '');
  };
  // ---- ink: an inverted hull. The same shape drawn again from inside, pushed out along its normals by a width that
  // grows with distance, so the line stays the same thickness on screen. It fades into the fog like everything else.
  const inks = {};
  function inkMat(w, col, soft) {
    const key = w + '|' + col + (soft ? 's' + soft : ''); if (inks[key]) return inks[key];
    const m = new THREE.ShaderMaterial({
      uniforms: { fadeP: G.fadeP, w: { value: w }, col: { value: new THREE.Color(col) }, fogColor: { value: new THREE.Color() }, fogNear: { value: 30 }, fogFar: { value: 150 } },
      vertexShader: 'uniform float w; varying float vD; varying vec3 vP; void main(){ vec4 p = vec4(position,1.0); vec3 nn = normal;\n#ifdef USE_INSTANCING\n p = instanceMatrix * p; nn = mat3(instanceMatrix) * nn;\n#endif\n vec4 mv = modelViewMatrix * p; vec3 n = normalize(normalMatrix * nn); float d = -mv.z; mv.xyz += n * w * clamp(d, 2.0, 40.0) * 0.0032; vD = d; vP = mv.xyz; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 col; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; varying float vD; varying vec3 vP; uniform vec3 fadeP; void main(){ vec3 fdV = vP;\n' + FADE + NEAR + (soft ? GONE(1) : HALF(1)) + ' float f = smoothstep(fogNear, fogFar, vD); gl_FragColor = vec4(mix(col, fogColor, f), 1.0); }',
      side: THREE.BackSide,
    });
    if (soft) { m.vertexShader = softVS(m.vertexShader, soft); m.fragmentShader = 'varying float vWh; ' + m.fragmentShader; }
    m.userData.ink = true; return (inks[key] = m);
  }
  G.ink = function (mesh, w, col) {
    if (!mesh.geometry || !G.q.ink) return mesh;
    const o = new THREE.Mesh(mesh.geometry, inkMat(w || 1, col || (G.post && G.post.on ? '#22162c' : '#3a2840'))); o.userData.isInk = true; o.userData.inkW = w || 1; o.userData.inkCol = col; o.raycast = () => {};
    mesh.add(o); return mesh;
  };
  // the same for many copies of one shape drawn in one call (the pines): the outline shares their placements
  G.inkMany = function (im, w, col, soft) {
    if (!G.q.ink) return im; const o = new THREE.InstancedMesh(im.geometry, inkMat(w || 1, col || (G.post && G.post.on ? '#22162c' : '#3a2840'), soft || 0.5), im.count); o.instanceMatrix = im.instanceMatrix; o.raycast = () => {}; o.frustumCulled = false; im.add(o); return im;
  };
  // a wide sheet of ground, or a crowd of one thing, cut up by where its pieces are, so that what is behind her is not drawn.
  // The same shapes in the same places: a tile shares the sheet's own points, a copy keeps its placement, tint and outline
  G.tiles = function (mesh, n) {
    const g = mesh.geometry, P = g.attributes.position, I = g.index; g.computeBoundingBox(); const b = g.boundingBox, w = (b.max.x - b.min.x) / n || 1, d = (b.max.z - b.min.z) / n || 1, bins = Array.from({ length: n * n }, () => []), root = new THREE.Group(), box = new THREE.Box3(), v = new THREE.Vector3();
    for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), q = I.getX(i + 1), c = I.getX(i + 2), x = (P.getX(a) + P.getX(q) + P.getX(c)) / 3, z = (P.getZ(a) + P.getZ(q) + P.getZ(c)) / 3; bins[Math.min(n - 1, Math.floor((x - b.min.x) / w)) * n + Math.min(n - 1, Math.floor((z - b.min.z) / d))].push(a, q, c); }
    for (const t of bins) { if (!t.length) continue; const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(P.count > 65535 ? new THREE.BufferAttribute(new Uint32Array(t), 1) : new THREE.BufferAttribute(new Uint16Array(t), 1)); box.makeEmpty(); for (const i of t) box.expandByPoint(v.fromBufferAttribute(P, i)); h.boundingBox = box.clone(); h.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      const m = new THREE.Mesh(h, mesh.material); m.receiveShadow = mesh.receiveShadow; m.castShadow = mesh.castShadow; root.add(m); }
    return root;
  };
  G.cells = function (im, size) {
    const at = new Map(), m = new THREE.Matrix4(), c = new THREE.Color(), up = im.parent; for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m); const k = Math.floor(m.elements[12] / size) + ',' + Math.floor(m.elements[14] / size); if (!at.has(k)) at.set(k, []); at.get(k).push(i); }
    const ink = im.children.find(q => q.isInstancedMesh), root = new THREE.Group(), snug = q => { q.frustumCulled = true; q.computeBoundingSphere(); q.boundingSphere.radius += 1.5; };
    for (const list of at.values()) { const q = new THREE.InstancedMesh(im.geometry, im.material, list.length); list.forEach((i, j) => { im.getMatrixAt(i, m); q.setMatrixAt(j, m); if (im.instanceColor) { im.getColorAt(i, c); q.setColorAt(j, c); } }); q.castShadow = im.castShadow; q.receiveShadow = im.receiveShadow; snug(q);
      if (ink) { const o = new THREE.InstancedMesh(ink.geometry, ink.material, list.length); o.instanceMatrix = q.instanceMatrix; o.raycast = () => {}; snug(o); q.add(o); } root.add(q); }
    if (up) { up.remove(im); up.add(root); } im.dispose(); return root;
  };
  G.syncInkFog = function () { const f = G.scene.fog; for (const k in inks) { const u = inks[k].uniforms; u.fogColor.value.copy(f.color); u.fogNear.value = f.near; u.fogFar.value = f.far; } };

  // a mesh with its material and ink in one call
  // still things that share a material, merged into one mesh (and one outline) each: a dressed room draws in a few
  // dozen calls instead of hundreds. Left alone: anything see-through or double-sided, anything that animates itself
  // as it is drawn, anything with more than outlines hanging off it, and anything marked userData.keep.
  G.mergeStatic = function (root) {
    root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), groups = new Map(), drop = [], mw = new THREE.Matrix4(), noop = THREE.Object3D.prototype.onBeforeRender;
    root.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.isInk || o.userData.keep || !o.geometry || !o.geometry.attributes.normal || o.onBeforeRender !== noop) return;
      const m = o.material; if (Array.isArray(m) || m.transparent || m.side === THREE.DoubleSide || o.geometry.attributes.color || o.geometry.morphAttributes.position) return;
      if (o.children.some(c => !c.userData.isInk)) return;
      for (let q = o.parent; q && q !== root; q = q.parent) if (q.userData.keep) return;
      const ink = o.children.find(c => c.userData.isInk), key = m.uuid + '|' + (ink ? ink.userData.inkW + '|' + (ink.userData.inkCol || '') : '-') + '|' + (o.castShadow ? 1 : 0);
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(mw.multiplyMatrices(inv, o.matrixWorld));
      const e = groups.get(key) || { mat: m, list: [], ink, cast: o.castShadow }; e.list.push(g); groups.set(key, e); drop.push(o);
    });
    let n0 = 0;
    for (const [, e] of groups) {
      if (e.list.length < 2) { e.list.forEach(g => g.dispose()); continue; }
      let n = 0; for (const g of e.list) n += g.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let k = 0;
      for (const g of e.list) { pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, k * 2); k += g.attributes.position.count; g.dispose(); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, e.mat); mesh.castShadow = e.cast; mesh.receiveShadow = true; mesh.userData.merged = e.list.length; if (e.ink) G.ink(mesh, e.ink.userData.inkW, e.ink.userData.inkCol); root.add(mesh);
      e.merged = true; n0 += e.list.length;
    }
    // drop only what went into a merged mesh
    const mergedMats = new Set(); for (const [k, e] of groups) if (e.merged) mergedMats.add(k);
    for (const o of drop) { const ink = o.children.find(c => c.userData.isInk), key = o.material.uuid + '|' + (ink ? ink.userData.inkW + '|' + (ink.userData.inkCol || '') : '-') + '|' + (o.castShadow ? 1 : 0); if (mergedMats.has(key) && o.parent) o.parent.remove(o); }
    return n0;
  };
  G.mesh = function (geo, color, o) {
    o = o || {}; const m = new THREE.Mesh(geo, o.mat || G.mat(color, o));
    m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
    if (o.ink !== false) G.ink(m, o.inkW || 1, o.inkCol);
    return m;
  };

  // ---- the sky: a painted gradient dome with stars, set per hour (see G.setHour)
  function makeSky() {
    const geo = new THREE.SphereGeometry(400, 32, 16);
    G.skyMat = new THREE.ShaderMaterial({
      uniforms: { top: { value: new THREE.Color('#2a3060') }, mid: { value: new THREE.Color('#8a8ac0') }, low: { value: new THREE.Color('#e8b8b0') }, stars: { value: 0.6 }, t: { value: 0 },
        sun: { value: new THREE.Vector3(-0.7, 0.35, 0.6).normalize() }, sunCol: { value: new THREE.Color('#ffe0b0') }, sunK: { value: 0 }, cloudK: { value: 0 }, wayK: { value: 0 }, fine: { value: 1 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: [
        'uniform vec3 top, mid, low, sun, sunCol; uniform float stars, t, sunK, cloudK, wayK, fine; varying vec3 vP;',
        'float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }',
        'float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
        'float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1,0)), f.x), mix(h2(i + vec2(0,1)), h2(i + vec2(1,1)), f.x), f.y); }',
        'float fbm(vec2 p){ float a = n2(p) * 0.55; p = p * 2.03 + 7.1; a += n2(p) * 0.27; if (fine > 0.5) { p = p * 2.01 + 3.7; a += n2(p) * 0.13; p = p * 2.05 + 1.3; a += n2(p) * 0.06; } else a += 0.095; return a; }',
        // round stars in cells, a few big ones, each with its own twinkle and a breath of colour
        'vec3 starry(vec3 d, float n, float cut, float r){ vec3 q = d * n, c = floor(q); float s = h3(c); if (s < cut) return vec3(0.0); vec3 o = vec3(h3(c + 3.1), h3(c + 5.7), h3(c + 9.2)) * 0.5 + 0.25; float g = length(fract(q) - o), k = h3(c + 1.7); return mix(vec3(0.78, 0.86, 1.0), vec3(1.0, 0.9, 0.76), k) * smoothstep(r * (0.5 + k), 0.0, g) * (0.65 + 0.35 * sin(t * (1.0 + k * 2.5) + s * 400.0)); }',
        'void main(){ vec3 d = normalize(vP); float y = d.y; vec3 c = y > 0.12 ? mix(mid, top, smoothstep(0.12, 0.75, y)) : mix(low, mid, smoothstep(-0.05, 0.12, y));',
        '  float up = smoothstep(0.03, 0.28, y), sd = max(0.0, dot(d, sun)), cl = 0.0;',
        '  if (stars > 0.02) { vec3 st = starry(d, 70.0, 0.93, 0.2) + starry(d, 34.0, 0.975, 0.17) * 1.5;',
        '    if (wayK > 0.02) { vec3 ax = normalize(vec3(0.45, 0.5, -0.74)); float b = dot(d, ax), w = exp(-b * b * 13.0); vec2 wp = vec2(atan(d.x, d.z) * 1.6 + b * 2.0, b * 5.0); float m = fbm(wp * 1.7 + 4.0), k = w * smoothstep(0.32, 0.8, m); float lane = smoothstep(0.1, 0.0, abs(b + (m - 0.5) * 0.24)) * smoothstep(0.35, 0.6, n2(wp * 2.6));',
        '      c += (mix(vec3(0.24, 0.2, 0.46), vec3(0.46, 0.34, 0.5), m) * k * 0.95 * (1.0 - lane * 0.6)) * wayK * up; st += starry(d, 130.0, 0.8, 0.26) * w * 0.75 * wayK; }',
        '    c += st * stars * up; }',
        '  c += sunCol * sunK * (pow(sd, 5.0) * 0.16 + pow(sd, 42.0) * 0.3);',
        // clouds, painted in two flat tones with a lit edge, flattening toward the horizon
        '  if (cloudK > 0.02 && y > 0.015) { vec2 p = d.xz / (y + 0.16) * 1.15 + vec2(t * 0.006, t * 0.0025); float a = fbm(p), b = fbm(p + normalize(sun.xz + 0.001) * 0.17); float edge = mix(0.7, 0.44, cloudK); cl = smoothstep(edge, edge + 0.055, a) * smoothstep(0.015, 0.1, y) * (1.0 - smoothstep(0.62, 0.95, y) * 0.55);',
        '    float lit = smoothstep(-0.015, 0.035, a - b), core = smoothstep(edge + 0.06, edge + 0.24, a); vec3 hi = mix(low, vec3(1.0), 0.34) * mix(vec3(1.0), sunCol, 0.3) * (1.0 - stars * 0.55), lo = mix(mid, top, 0.3 + core * 0.3); vec3 cc = mix(mix(hi, lo, 0.35 + core * 0.4), hi, lit * (1.0 - core * 0.35)); cc += sunCol * sunK * pow(sd, 10.0) * 0.28 * (1.0 - core * 0.7);',
        '    c = mix(c, min(cc, vec3(0.97)), cl * 0.9); }',
        '  if (sunK > 0.02) c = mix(c, mix(sunCol, vec3(1.0), 0.6) * 1.1, smoothstep(0.99885, 0.9991, sd) * sunK * (1.0 - cl * 0.7));',
        '  c += (h2(gl_FragCoord.xy) - 0.5) / 200.0;',   // a grain finer than the eye, so the long gradients never band
        '  gl_FragColor = vec4(c, 1.0); }'].join('\n'),
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    G.sky = new THREE.Mesh(geo, G.skyMat); G.sky.renderOrder = -10; G.scene.add(G.sky);
  }
  // an hour: the sky's three colours, the fog, the key light and the sky light, all set together
  G.HOURS = {
    tide: { top: '#4a8ad0', mid: '#f0c8b0', low: '#ffd8a0', fog: '#f8dcc0', near: 60, far: 420, key: '#ffd8a8', ki: 1.75, kp: [-50, 26, 20], hemiTop: '#dcecff', hemiLow: '#c8a888', hi: 1.3, stars: 0.0, rim: '#ffd0a0' },
    dusk: { top: '#4a5ac0', mid: '#e0a8c8', low: '#ffc890', fog: '#f0c8b8', near: 30, far: 150, key: '#ffd0a0', ki: 1.65, kp: [-40, 18, 30], hemiTop: '#e4dcff', hemiLow: '#b08898', hi: 1.28, stars: 0.25, rim: '#ffc8a0' },
    gloam: { top: '#34409a', mid: '#b890c0', low: '#f0a890', fog: '#c0a0b8', near: 27, far: 138, key: '#ffc8a8', ki: 1.35, kp: [-46, 14, 26], hemiTop: '#c8c4f4', hemiLow: '#80688c', hi: 1.18, stars: 0.5, rim: '#ffb8a0' },   // Chapter 5's last evening, going: after dusk
    lastlight: { top: '#262e7a', mid: '#7a70b0', low: '#c88aa0', fog: '#8a7ca8', near: 24, far: 128, key: '#e8c8e0', ki: 1.15, kp: [-30, 30, 20], hemiTop: '#b0b4f0', hemiLow: '#5c5080', hi: 1.1, stars: 0.8, rim: '#d8b0d8' },
    hearth: { top: '#0a0818', mid: '#1a1430', low: '#3a2838', fog: '#2a1c24', near: 16, far: 70, key: '#ffd8b0', ki: 0.85, kp: [-6, 30, -14], hemiTop: '#d8c0c8', hemiLow: '#6a4838', hi: 1.15, stars: 0, rim: '#ffc890' },   // inside, by the stove
    night: { top: '#1c2460', mid: '#4a5aa8', low: '#9a8ac8', fog: '#5a5a98', near: 22, far: 120, key: '#d0dcff', ki: 1.1, kp: [30, 50, -20], hemiTop: '#a8b8f0', hemiLow: '#4a4878', hi: 1.1, stars: 1, rim: '#b8c8ff' },
    dawnless: { top: '#2a3070', mid: '#7a78b8', low: '#f0c0c0', fog: '#9a90c0', near: 24, far: 130, key: '#fff0d8', ki: 1.35, kp: [60, 30, 0], hemiTop: '#c8d0ff', hemiLow: '#7a6a98', hi: 1.15, stars: 0.7, rim: '#ffe8d0' },
    morning: { top: '#88b0f0', mid: '#ffc8c0', low: '#ffe8b8', fog: '#ffdcd0', near: 40, far: 170, key: '#ffe4c0', ki: 1.7, kp: [60, 16, 10], hemiTop: '#fff0e8', hemiLow: '#d8a0b0', hi: 1.35, stars: 0, rim: '#ffd8b0' },
    eclipse: { top: '#06040e', mid: '#1e0e3a', low: '#5a2a7a', fog: '#24123e', near: 16, far: 90, key: '#a88aff', ki: 0.75, kp: [0, 50, 60], hemiTop: '#6a4aa8', hemiLow: '#1a1030', hi: 0.8, stars: 0.6, rim: '#b080ff' },
    umbra: { top: '#030108', mid: '#1a0838', low: '#3a1470', fog: '#100424', near: 14, far: 80, key: '#c0a0ff', ki: 1.05, kp: [-20, 40, 20], hemiTop: '#7a5ac8', hemiLow: '#140828', hi: 0.95, stars: 1, rim: '#d0a8ff' },
    starhaven: { top: '#060824', mid: '#1e2468', low: '#4a3880', fog: '#20224e', near: 22, far: 120, key: '#d0c8ff', ki: 1.15, kp: [30, 50, -30], hemiTop: '#8a90e0', hemiLow: '#3a2c40', hi: 1.05, stars: 1, rim: '#ffd890' },
    library: { top: '#0a0818', mid: '#1a1430', low: '#3a2838', fog: '#140e20', near: 14, far: 70, key: '#ffd8a8', ki: 0.95, kp: [10, 40, 10], hemiTop: '#a898d8', hemiLow: '#4a3028', hi: 1.0, stars: 0, rim: '#ffc890' },
    ash: { top: '#0a0818', mid: '#2a1c3c', low: '#6a3448', fog: '#2a1a2e', near: 18, far: 95, key: '#ffd0b0', ki: 1.05, kp: [20, 46, -36], hemiTop: '#9a88c8', hemiLow: '#4a2a30', hi: 1.0, stars: 0.7, rim: '#ffb070' },
    blackout: { top: '#030410', mid: '#0c0e2c', low: '#221a3c', fog: '#0c0c22', near: 12, far: 78, key: '#9aa0e0', ki: 0.78, kp: [30, 50, -30], hemiTop: '#5a60a8', hemiLow: '#1c1626', hi: 0.8, stars: 1, rim: '#b8a8ff' },   // the Lamp Road with every lamp out
    halflit: { top: '#050620', mid: '#161a4c', low: '#3a2c60', fog: '#181a3c', near: 17, far: 100, key: '#c0b8f0', ki: 0.98, kp: [30, 50, -30], hemiTop: '#747ac8', hemiLow: '#2c2234', hi: 0.94, stars: 1, rim: '#ffd890' },
    siege: { top: '#100820', mid: '#3a1838', low: '#a8483a', fog: '#3a1c34', near: 20, far: 110, key: '#ffc8a8', ki: 1.15, kp: [30, 50, -30], hemiTop: '#b090d8', hemiLow: '#4a2430', hi: 1.05, stars: 0.4, rim: '#ffa070' },
    wood: { top: '#4a78e0', mid: '#a8c8f4', low: '#eef4ff', fog: '#d4e0f8', near: 18, far: 100, key: '#f4f8ff', ki: 1.45, kp: [-20, 40, 30], hemiTop: '#dce8ff', hemiLow: '#8a98c8', hi: 1.3, stars: 0.05, rim: '#c8e0ff' },
  };
  G.hour = null;
  // what is in the sky at each hour: how much sun, how much cloud, how much of the river of stars
  const SKY = { tide: [0.9, 0.62, 0], dusk: [1, 0.72, 0], night: [0, 0.28, 0.9], dawnless: [0.3, 0.55, 0.5], morning: [1, 0.7, 0], eclipse: [0, 0.3, 0.3], umbra: [0, 0, 0.8], starhaven: [0, 0.22, 1], library: [0, 0, 0], ash: [0, 0.62, 0.15], blackout: [0, 0.3, 0.7], halflit: [0, 0.25, 0.85], siege: [0, 0.75, 0], wood: [0.5, 0.6, 0] }, _sun = new THREE.Vector3();
  G.setHour = function (name, k) {   // k: 0..1 blend from the current hour (call every frame while it changes)
    const H = G.HOURS[name]; if (!H) return; const a = k == null ? 1 : k, c = new THREE.Color();
    const mix = (target, hex) => target.lerp(c.set(hex), a);
    mix(G.skyMat.uniforms.top.value, H.top); mix(G.skyMat.uniforms.mid.value, H.mid); mix(G.skyMat.uniforms.low.value, H.low);
    G.skyMat.uniforms.stars.value = S.lerp(G.skyMat.uniforms.stars.value, H.stars, a);
    { const U = G.skyMat.uniforms, K = SKY[name] || [0, 0.4, H.stars]; U.sunK.value = S.lerp(U.sunK.value, K[0], a); U.cloudK.value = S.lerp(U.cloudK.value, K[1], a); U.wayK.value = S.lerp(U.wayK.value, K[2], a); mix(U.sunCol.value, H.key); U.sun.value.lerp(_sun.set(H.kp[0], Math.min(H.kp[1], Math.hypot(H.kp[0], H.kp[2]) * 0.55), H.kp[2]).normalize(), a).normalize(); U.fine.value = G.tier >= 2 ? 1 : 0; }
    mix(G.scene.fog.color, H.fog); G.scene.fog.near = S.lerp(G.scene.fog.near, H.near, a); G.scene.fog.far = S.lerp(G.scene.fog.far, H.far, a);
    mix(G.key.color, H.key); G.key.intensity = S.lerp(G.key.intensity, H.ki, a);
    mix(G.hemi.color, H.hemiTop); mix(G.hemi.groundColor, H.hemiLow); G.hemi.intensity = S.lerp(G.hemi.intensity, H.hi, a);
    if (H.rim) G.rim.value.lerp(c.set(H.rim), a);
    G.keyOff = H.kp; if (a >= 1) G.hour = name; G.syncInkFog();
  };

  // ---- paper grain over the picture (CSS, multiplied), as in the 2D game
  function makePaper() {
    const p = document.createElement('canvas'); p.width = p.height = 128; const g = p.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
    let h = 12345; const r = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 2600; i++) { const v = 222 + Math.floor(r() * 33); g.fillStyle = 'rgb(' + v + ',' + (v - 4) + ',' + (v - 12) + ')'; g.fillRect(r() * 128, r() * 128, 1 + r() * 1.5, 1 + r()); }
    document.getElementById('stage').style.setProperty('--paper-tex', 'url(' + p.toDataURL() + ')');
  }

  // ---- a soft round shadow under someone, for when the shadow map is off or too coarse to show feet
  let blobTex = null;
  G.blob = function (r) {
    if (!blobTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(10,6,24,0.55)'); gr.addColorStop(1, 'rgba(10,6,24,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); blobTex = new THREE.CanvasTexture(c); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m;
  };
  // a glow sprite: light that spills into the air round a bright thing
  let glowTex = null;
  // a soft aura round a person: a plain round falloff, no sparkle rays (the rays, at a person's size, read as a column of haze)
  let auraTex = null;
  G.auraSprite = function (color, size, op) {
    if (!auraTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); auraTex = new THREE.CanvasTexture(c); }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: auraTex, color, transparent: true, opacity: op == null ? 0.5 : op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    s.scale.set(size, size, 1); return s;
  };
  G.glowTexture = function () { if (!auraTex) G.auraSprite('#ffffff', 1, 0); return auraTex; };   // a soft round dot, for motes in the air
  G.glowSprite = function (color, size, op) {
    if (!glowTex) {   // a glow in layers: a hot core, a soft falloff, and faint four-point sparkle rays
      const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 1, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.08, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.42)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      for (const [a, len] of [[0, 1], [Math.PI / 2, 1], [Math.PI / 4, 0.45], [-Math.PI / 4, 0.45]]) { g.save(); g.translate(64, 64); g.rotate(a); const lg = g.createLinearGradient(-64 * len, 0, 64 * len, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.35)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.fillRect(-64 * len, -1.2, 128 * len, 2.4); g.restore(); }
      glowTex = new THREE.CanvasTexture(c); }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op == null ? 0.8 : op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    s.scale.set(size, size, 1); return s;
  };

  // ---- quality: if frames come late for a few seconds, draw fewer pixels, then drop the shadow map
  let acc = 0, n = 0, tAcc = 0;
  G.watch = function (dt) {
    // only once she is playing (not the title, not a loading hitch), ignoring single long frames (a shader compiling, the
    // tab in the background); two slow stretches in a row before a step down, and never more than two below the device's own
    if (!G.q.auto || !S.playing) return; G.warm = (G.warm || 0) + dt; if (G.warm < 5 || dt >= 0.05) return;
    acc += dt; n++; tAcc += dt; if (tAcc < 3) return;
    const avg = acc / n; acc = n = tAcc = 0; G.slow = avg > 1 / 30 ? (G.slow || 0) + 1 : 0;
    const floor = Math.max(0, (G.device ? G.device.tier : 2) - 2);
    if (G.slow >= 2 && G.tier > floor) { G.applyTier(G.tier - 1); G.stepped = (G.stepped || 0) + 1; G.slow = 0; }   // slow: one level down (and again, if still slow)
  };

  // the Picture setting: Auto watches the frame rate; Sharp always draws everything; Smooth draws fewer pixels, no shadows
  G.setQuality = function () { const t = G.pickTier(); G.applyTier(t); };   // from the Graphics setting
  G.render = function () { G.time.value = S.now || 0; G.gust.value = S.wind(S.now || 0); G.renderer.render(G.scene, G.camera); };
})(window.SH);
