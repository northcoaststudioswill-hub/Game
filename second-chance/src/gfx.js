'use strict';
/* SECOND CHANCE - gfx: renderer, low-key noir lighting (soft two-tone shading, lamp pools, wet reflections, a film grade), drawn textures, static batching, effects. */
(function () {
  const G = SC.gfx = {};
  const INK = 0x07070d;
  G.INK = INK;
  G.uDot = { value: 5 };
  G.uKey = { value: new THREE.Vector3(0.50, 0.56, 0.72) };   // a cold moon behind cloud
  const AMBIENT = [0.125, 0.14, 0.185];
  G.worldInk = false;          // no ink shells: shape comes from light now
  /* three.js draws a see-through, two-sided material in two passes, back faces then front, and marks it changed before
     each, so it looks its shader up again twice a frame: for every lamp's cone of light, the searchlights, the window
     shafts. That was 100+ KB of garbage a frame on a street. Light that is added on does not care what order it is
     drawn in, so those draw in one pass, the same picture. */
  THREE.Material.prototype.onBeforeRender = function () {
    if (this.side === THREE.DoubleSide && this.transparent && this.blending === THREE.AdditiveBlending && !this.forceSinglePass) this.forceSinglePass = true;
  };
  /* the same in the shadow pass: one depth material draws every caster, and each switch between a figure (skinned) and
     the street (not) looks its shader up again, 50 KB a frame. The figures get a depth material of their own. */
  THREE.SkinnedMesh.prototype.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });

  G.init = function (canvas) {
    const r = G.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    G.quality = 1;
    const s = G.scene = new THREE.Scene();
    s.background = new THREE.Color(0x05070a);
    s.fog = new THREE.FogExp2(0x0b0f15, 0.0135);
    G.camera = new THREE.PerspectiveCamera(SC.T.camFov, 1, 0.25, 500);
    s.add(G.camera);

    G.amb = new THREE.AmbientLight(new THREE.Color(AMBIENT[0], AMBIENT[1], AMBIENT[2]), Math.PI);
    s.add(G.amb);
    const k = G.uKey.value;
    const sun = G.sun = new THREE.DirectionalLight(new THREE.Color(k.x, k.y, k.z), Math.PI);
    G.sunDir = new THREE.Vector3(0.553, 0.754, 0.352).normalize();
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const c = sun.shadow.camera; c.left = -30; c.right = 30; c.top = 30; c.bottom = -30; c.near = 1; c.far = 160;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
    s.add(sun); s.add(sun.target);

    // one moving light that the powers flash
    G.flash = new THREE.PointLight(0xffffff, 0, 16, 2);
    s.add(G.flash);
    G.flashT = 0;

    // light falls off a surface in a soft step: lit, a short half-tone, then black. No flat cel bands.
    G.gradient = (function () {
      const N = 64, d = new Uint8Array(N * 4), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
      for (let i = 0; i < N; i++) { const t = i / (N - 1), v = Math.round(255 * (0.78 * ss(0.5, 0.64, t) + 0.22 * ss(0.62, 0.95, t))); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
      const t = new THREE.DataTexture(d, N, 1, THREE.RGBAFormat);
      t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
    })();

    G.outlineMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, fog: true });
    buildTextures();
    buildMaterials();
    buildSky();
    buildRain();
    buildSplash(); buildRefl();
    buildPost();
    G.resize();
  };

  /* The surface material. Soft two-tone light from the moon, plus up to eight nearby lamps (street lamps, neon, windows)
     added by hand so there can be dozens in the level for the cost of eight; a cold rim on people; and on wet ground,
     each lamp's glint and a little of the sky. */
  G.uRim = { value: new THREE.Vector3(0.30, 0.36, 0.5) };
  const NL = 8;
  G.uLampP = { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -999, 0, 1)) };
  G.uLampC = { value: Array.from({ length: NL }, () => new THREE.Vector3()) };
  G.uWet = { value: 1 };
  /* free what a removed group holds on the GPU: its geometry, materials and their textures, all but the shared ones
     (the toon ramp, the named textures, anything marked userData.keep). Something freed and used again is simply sent again. */
  G.dispose = function (root) {
    const keep = new Set([G.gradient].concat(Object.values(G.tex || {}))), mats = new Set();
    const skels = new Set(), more = new Set();
    root.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); [].concat(o.material || []).forEach(m => mats.add(m));
      if (o.isSkinnedMesh && o.skeleton) skels.add(o.skeleton); if (o.userData.textures) o.userData.textures().forEach(t => more.add(t)); });
    skels.forEach(s => s.dispose()); more.forEach(t => { if (!keep.has(t)) t.dispose(); });
    mats.forEach(m => { if (m.userData && m.userData.keep) return; for (const k in m) { const v = m[k]; if (v && v.isTexture && !keep.has(v) && !v.userData.keep) v.dispose(); } m.dispose(); });
    // and let go of any figure in it: the list of every figure made would otherwise hold each dead Hollow's drawn faces
    // (half a megabyte apiece) until the next area, and Friday's block never changes area
    if (SC.humanoids && SC.humanoids.length) { const gone = new Set(); root.traverse(o => gone.add(o)); SC.humanoids = SC.humanoids.filter(h => !gone.has(h.group)); }
  };
  G.toon = function (opts) {
    const rim = opts && opts.rim, wet = opts && opts.wet; if (opts && ('rim' in opts || 'wet' in opts)) { opts = Object.assign({}, opts); delete opts.rim; delete opts.wet; }
    const m = new THREE.MeshToonMaterial(Object.assign({ gradientMap: G.gradient }, opts));
    m.defines = Object.assign(m.defines || {}, rim ? { SC_RIM: 1 } : {}, wet ? { SC_WET: 1 } : {});
    m.onBeforeCompile = function (sh) {
      sh.uniforms.uRim = G.uRim; sh.uniforms.uLampP = G.uLampP; sh.uniforms.uLampC = G.uLampC; sh.uniforms.uWet = G.uWet;
      sh.fragmentShader = 'uniform vec3 uRim;\nuniform vec4 uLampP[' + NL + '];\nuniform vec3 uLampC[' + NL + '];\nuniform float uWet;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', [
        '{',
        '  vec3 scV = normalize(vViewPosition), scP = -vViewPosition;',
        '  float scF = 1.0 - max(dot(scV, normal), 0.0);',
        '  for (int i = 0; i < ' + NL + '; i++) {',
        '    vec3 scD = uLampP[i].xyz - scP; float scR = length(scD); scD /= max(scR, 0.001);',
        '    float scA = clamp(1.0 - scR / uLampP[i].w, 0.0, 1.0); scA *= scA;',
        '    float scN = 0.12 + 0.88 * smoothstep(-0.05, 0.4, dot(normal, scD));',
        '    outgoingLight += diffuseColor.rgb * uLampC[i] * min(scA, 0.7) * scN * 0.85;',
        '    #ifdef SC_WET',
        '    float scS = pow(max(dot(normal, normalize(scD + scV)), 0.0), 70.0);',
        '    outgoingLight += uLampC[i] * scS * clamp(1.0 - scR / (uLampP[i].w * 2.6), 0.0, 1.0) * 0.55 * uWet;',
        '    #endif',
        '  }',
        '  #ifdef SC_WET',
        '  outgoingLight += vec3(0.05, 0.06, 0.08) * pow(scF, 5.0) * uWet;',
        '  #endif',
        '  #ifdef SC_RIM',
        '  outgoingLight += uRim * (0.3 + 0.7 * diffuseColor.rgb) * smoothstep(0.6, 0.78, scF) * clamp(normal.y * 0.9 + 0.75, 0.0, 1.0);',
        '  #endif',
        '}',
        '#include <opaque_fragment>'
      ].join('\n'));
    };
    return m;
  };
  /* lamps: anything in the level that throws light. The eight nearest the action are handed to the shader each frame. */
  G.lamps = []; G.lampScale = 1;
  G.addLamp = function (x, y, z, color, power, radius, flicker) { const l = { p: new THREE.Vector3(x, y, z), c: new THREE.Color(color), k: power === undefined ? 1 : power, r: radius || 9, on: true, f: flicker || 0, d: 0 }; G.lamps.push(l); return l; };
  const _lp = new THREE.Vector3(), _near = [];
  function updateLamps(focus) {
    const cam = G.camera, t = performance.now() / 1000; cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    _near.length = 0;
    for (const l of G.lamps) { if (!l.on) continue; l.d = l.p.distanceTo(focus) - l.r * 0.6; if (l.d < 26) _near.push(l); }
    _near.sort((a, b) => a.d - b.d);
    for (let i = 0; i < NL; i++) {
      const l = _near[i], P = G.uLampP.value[i], C = G.uLampC.value[i];
      if (!l) { P.set(0, -999, 0, 1); C.set(0, 0, 0); continue; }
      _lp.copy(l.p).applyMatrix4(cam.matrixWorldInverse); P.set(_lp.x, _lp.y, _lp.z, l.r);
      const k = G.lampScale * l.k * (l.f ? 1 - l.f * (0.5 + 0.5 * Math.sin(t * 13 + l.p.x) * Math.sin(t * 7.3 + l.p.z)) : 1) * Math.min(1, Math.max(0, (26 - l.d) / 6));
      C.set(l.c.r * k, l.c.g * k, l.c.b * k);
    }
  }

  /* ---------- drawn textures ---------- */
  const TEX = G.tex = {};
  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    t.anisotropy = 4;
    return t;
  }
  G.canvasTex = canvasTex;
  function inkLine(g, rnd, x0, y0, x1, y1, w) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14));
    g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0);
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      g.lineTo(x0 + (x1 - x0) * t + (rnd() - 0.5) * 0.6, y0 + (y1 - y0) * t + (rnd() - 0.5) * 0.6);
    }
    g.stroke();
  }
  function hatch(g, x, y, w, h, gap, lw) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineWidth = lw; g.beginPath();
    for (let i = -h; i < w; i += gap) { g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); }
    g.stroke(); g.restore();
  }

  /* weather on a wall: soot down from the top, streaks where the rain runs, a scatter of pits */
  function grime(g, w, h, seed, k) {
    const rnd = SC.seeded(seed); k = k === undefined ? 1 : k;
    for (let i = 0; i < 26 * k; i++) { const x = rnd() * w, l = h * (0.2 + rnd() * 0.7), ww = 2 + rnd() * 9, gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, 'rgba(6,7,10,' + (0.1 + rnd() * 0.16) + ')'); gr.addColorStop(1, 'rgba(6,7,10,0)'); g.fillStyle = gr; g.fillRect(x, 0, ww, l); }
    for (let i = 0; i < 6 * k; i++) { const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 50, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(6,7,10,' + (0.08 + rnd() * 0.12) + ')'); gr.addColorStop(1, 'rgba(6,7,10,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.fillStyle = 'rgba(6,7,10,0.22)'; for (let i = 0; i < 160 * k; i++) g.fillRect(rnd() * w, rnd() * h, 1, 1 + rnd() * 2);
  }
  function buildTextures() {
    const ink = 'rgba(8,9,12,0.5)';
    TEX.brick = canvasTex(256, 256, (g, w, h) => {
      const rnd = SC.seeded(7);
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineCap = 'round';
      const rows = 8, rh = h / rows;
      for (let r = 0; r < rows; r++) {
        if (rnd() < 0.8) inkLine(g, rnd, 0, r * rh, w, r * rh, 2.2);
        const off = (r % 2) * 32;
        for (let x = off; x < w + 1; x += 64) if (rnd() < 0.72) inkLine(g, rnd, x, r * rh, x, (r + 1) * rh, 2);
        for (let x = off; x < w; x += 64) if (rnd() < 0.13) { g.fillStyle = 'rgba(7,7,13,0.22)'; g.fillRect(x + 2, r * rh + 2, 60, rh - 3); }
        for (let x = off; x < w; x += 64) if (rnd() < 0.3) { g.fillStyle = 'rgba(7,7,13,' + (0.05 + rnd() * 0.12) + ')'; g.fillRect(x + 2, r * rh + 2, 60, rh - 3); }
      }
      grime(g, w, h, 301);
    }, true);
    TEX.win = canvasTex(512, 512, (g, w, h) => {
      const rnd = SC.seeded(21);
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
      g.strokeStyle = ink; g.lineCap = 'round';
      for (let i = 0; i < 26; i++) { const y = rnd() * h, x = rnd() * w; inkLine(g, rnd, x, y, x + 20 + rnd() * 60, y, 1.6); }
      const cols = 4, rows = 3, cw = w / cols, ch = h / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = c * cw + cw * 0.22, y = r * ch + ch * 0.2, ww = cw * 0.56, hh = ch * 0.58;
        const lit = rnd() < 0.17;
        g.fillStyle = '#0a0b0e'; g.fillRect(x - 5, y - 5, ww + 10, hh + 10);
        g.fillStyle = lit ? '#f0cc84' : '#0c1017'; g.fillRect(x, y, ww, hh);
        if (lit) { const dn = hh * (0.3 + rnd() * 0.6); g.fillStyle = 'rgba(40,26,10,0.55)'; for (let by = y + 2; by < y + dn; by += 5) g.fillRect(x, by, ww, 2.6); if (rnd() < 0.4) { g.fillStyle = 'rgba(20,14,8,0.8)'; g.fillRect(x + ww * (0.15 + rnd() * 0.5), y + hh * 0.45, ww * 0.2, hh * 0.55); } }   // blinds, and sometimes somebody standing there
        if (!lit) { g.fillStyle = '#1a212c'; g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x + ww * 0.55, y); g.lineTo(x + ww * 0.8, y); g.lineTo(x + ww * 0.25, y + hh); g.fill(); }
        g.fillStyle = ink; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x, y + hh * 0.5 - 2, ww, 4);
        g.fillRect(x - 10, y + hh + 5, ww + 20, 7);
      }
      g.lineWidth = 3; g.beginPath(); for (let r = 0; r <= rows; r++) { g.moveTo(0, r * ch); g.lineTo(w, r * ch); } g.stroke();
      grime(g, w, h, 303, 1.6);
    }, true);
    TEX.asphalt = canvasTex(256, 256, (g, w, h) => {
      const rnd = SC.seeded(3);
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(7,7,13,0.5)';
      for (let i = 0; i < 150; i++) g.fillRect(rnd() * w, rnd() * h, 1.5 + rnd() * 2.5, 1.5 + rnd() * 2);
      g.strokeStyle = 'rgba(7,7,13,0.75)'; g.lineCap = 'round';
      for (let i = 0; i < 5; i++) { let x = rnd() * w, y = rnd() * h; for (let k = 0; k < 4; k++) { const nx = x + (rnd() - 0.5) * 60, ny = y + (rnd() - 0.5) * 60; inkLine(g, rnd, x, y, nx, ny, 1.6); x = nx; y = ny; } }
    }, true);
    TEX.concrete = canvasTex(256, 256, (g, w, h) => {
      const rnd = SC.seeded(11);
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineCap = 'round';
      inkLine(g, rnd, 0, 1, w, 1, 3); inkLine(g, rnd, 1, 0, 1, h, 3);
      for (let i = 0; i < 4; i++) { const x = rnd() * w, y = rnd() * h; inkLine(g, rnd, x, y, x + (rnd() - 0.5) * 70, y + rnd() * 50, 1.5); }
      g.fillStyle = 'rgba(7,7,13,0.4)'; for (let i = 0; i < 40; i++) g.fillRect(rnd() * w, rnd() * h, 2, 2);
      grime(g, w, h, 305, 0.8);
    }, true);
    TEX.crate = canvasTex(128, 128, (g, w, h) => {
      const rnd = SC.seeded(5);
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineCap = 'round';
      for (let x = 26; x < w; x += 26) inkLine(g, rnd, x, 12, x, h - 12, 2);
      g.lineWidth = 7; g.beginPath(); g.moveTo(14, 14); g.lineTo(w - 14, h - 14); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(16, 16); g.lineTo(w - 16, h - 16); g.stroke();
      g.strokeStyle = ink; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12);
      g.lineWidth = 2; g.strokeRect(17, 17, w - 34, h - 34);
    }, true);
    TEX.container = canvasTex(256, 128, (g, w, h) => {
      const rnd = SC.seeded(9);
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineCap = 'round';
      for (let x = 16; x < w; x += 16) { g.globalAlpha = 0.8; inkLine(g, rnd, x, 8, x, h - 8, x % 32 ? 1.5 : 3); }
      g.globalAlpha = 1; g.lineWidth = 12; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = 'rgba(7,7,13,0.25)'; g.fillRect(8, h - 30, w - 16, 22);
      grime(g, w, h, 307, 0.7);
    }, true);
    TEX.metal = canvasTex(128, 128, (g, w, h) => {
      const rnd = SC.seeded(13);
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineCap = 'round';
      for (let y = 8; y < h; y += 16) inkLine(g, rnd, 0, y, w, y, 2.2);
      g.fillStyle = 'rgba(7,7,13,0.18)'; for (let y = 8; y < h; y += 32) g.fillRect(0, y, w, 8);
      grime(g, w, h, 309, 0.5);
    }, true);
    TEX.roof = canvasTex(256, 256, (g, w, h) => {
      const rnd = SC.seeded(17);
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(7,7,13,0.55)';
      for (let i = 0; i < 260; i++) { g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.8 + rnd() * 1.6, 0, 7); g.fill(); }
      g.strokeStyle = ink; inkLine(g, rnd, 0, 2, w, 2, 3);
    }, true);
    TEX.wood = canvasTex(128, 128, (g, w, h) => {
      const rnd = SC.seeded(19);
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineCap = 'round';
      for (let y = 0; y <= h; y += 32) inkLine(g, rnd, 0, y, w, y, 3.5);
      for (let i = 0; i < 12; i++) { const x = rnd() * w, y = rnd() * h; inkLine(g, rnd, x, y, x + 20 + rnd() * 30, y, 1.2); }
    }, true);
    TEX.sky = canvasTex(256, 256, (g, w, h) => {
      const bands = ['#0a0d2a', '#10163a', '#1a2156', '#2a2a70', '#48358a', '#7a4690'];
      const bh = h / bands.length;
      bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * bh, w, bh + 1); });
      for (let i = 1; i < bands.length; i++) {
        g.fillStyle = bands[i];
        for (let r = 0; r < 3; r++) for (let x = 0; x < w; x += 8) {
          g.beginPath(); g.arc(x + (r % 2) * 4, i * bh - 4 - r * 7, 3 - r * 0.9, 0, 7); g.fill();
        }
      }
    }, true);
    TEX.skyline = canvasTex(256, 256, (g, w, h) => {
      const rnd = SC.seeded(31);
      g.fillStyle = '#0b0d24'; g.fillRect(0, 0, w, h);
      for (let y = 6; y < h; y += 14) for (let x = 6; x < w; x += 12) {
        if (rnd() < 0.24) { g.fillStyle = rnd() < 0.8 ? '#f2c14e' : '#7ad9ff'; g.fillRect(x, y, 6, 8); }
      }
    }, true);

    // effect sheets
    TEX.burst = canvasTex(256, 256, (g, w, h) => {     // a flash: hot core, a few thin rays
      const rnd = SC.seeded(41); g.translate(w / 2, h / 2);
      const r = g.createRadialGradient(0, 0, 0, 0, 0, 120); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.22, 'rgba(255,255,255,0.75)'); r.addColorStop(0.5, 'rgba(255,255,255,0.18)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(-128, -128, 256, 256);
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + rnd() * 0.4, l = 70 + rnd() * 54; g.save(); g.rotate(a); const lg = g.createLinearGradient(0, 0, l, 0); lg.addColorStop(0, 'rgba(255,255,255,0.9)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(0, -5); g.lineTo(l, 0); g.lineTo(0, 5); g.fill(); g.restore(); }
    });
    TEX.puff = canvasTex(128, 128, (g, w, h) => {      // smoke and steam
      [[64, 70, 40, 0.5], [42, 76, 28, 0.4], [88, 74, 30, 0.4], [56, 50, 28, 0.36], [78, 50, 26, 0.34]].forEach(b => { const r = g.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]); r.addColorStop(0, 'rgba(255,255,255,' + b[3] + ')'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
    });
    TEX.ink = canvasTex(128, 128, (g, w, h) => {
      const rnd = SC.seeded(43); g.fillStyle = '#07070d'; g.translate(64, 64);
      g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = 30 + rnd() * 30 * (i % 2 ? 1 : 0.35); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
      for (let i = 0; i < 9; i++) { const a = rnd() * 7, r = 48 + rnd() * 12; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 2 + rnd() * 4, 0, 7); g.fill(); }
    });
    TEX.ring = canvasTex(256, 256, (g, w, h) => {      // a mark on the ground: two fine circles and the points of a compass
      g.translate(128, 128); g.strokeStyle = '#ffffff';
      g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 98, 0, 7); g.stroke();
      g.lineWidth = 2.4; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r0 = i % 12 === 0 ? 84 : i % 4 === 0 ? 92 : 96; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * 104, Math.sin(a) * 104); g.stroke(); }
    });
    TEX.slash = canvasTex(256, 128, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.beginPath(); g.moveTo(6, 110); g.quadraticCurveTo(128, -40, 250, 110); g.quadraticCurveTo(128, 34, 6, 110); g.closePath(); g.fillStyle = gr; g.fill();
    });
    TEX.disc = canvasTex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 60); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.8, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
    // soft light: a pool on the ground, and the shaft that falls from a lamp
    TEX.glow = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    TEX.shaft = canvasTex(8, 128, (g) => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0.05)'); g.fillStyle = r; g.fillRect(0, 0, 8, 128); });
    TEX.shadowBlob = canvasTex(64, 64, (g) => { g.fillStyle = '#07070d'; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill(); });
    const glyph = (ch, fill) => canvasTex(128, 128, (g) => {
      g.font = '700 104px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 14; g.fillStyle = fill; g.fillText(ch, 64, 70); g.shadowBlur = 5; g.fillText(ch, 64, 70);
    });
    TEX.mark = glyph('?', '#f2ead8'); TEX.alert = glyph('!', '#ff3b30');
    TEX.up = canvasTex(128, 128, (g) => {
      g.lineJoin = 'round'; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 10; g.strokeStyle = '#f2ead8'; g.lineWidth = 9;
      [34, 70].forEach(y => { g.beginPath(); g.moveTo(30, y + 28); g.lineTo(64, y); g.lineTo(98, y + 28); g.stroke(); });
    });
    TEX.lock = canvasTex(128, 128, (g) => {
      g.translate(64, 64); g.lineCap = 'butt';
      [['#07070d', 13], ['#ffffff', 6]].forEach(s => {
        g.strokeStyle = s[0]; g.lineWidth = s[1];
        for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, 44, i * Math.PI / 2 + 0.35, i * Math.PI / 2 + 1.22); g.stroke(); }
      });
      g.fillStyle = '#07070d'; g.beginPath(); g.moveTo(0, -20); g.lineTo(14, -38); g.lineTo(-14, -38); g.fill();
      g.fillStyle = '#ff3b30'; g.beginPath(); g.moveTo(0, -24); g.lineTo(9, -36); g.lineTo(-9, -36); g.fill();
    });
    TEX.chain = canvasTex(64, 32, (g) => {
      g.strokeStyle = '#07070d'; g.lineWidth = 11; g.strokeRect(9, 8, 46, 16);
      g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.strokeRect(9, 8, 46, 16);
    });
    TEX.sigil = {};
    Object.keys(SC.PATHS).forEach(id => { TEX.sigil[id] = canvasTex(256, 256, g => SC.drawSigil(g, id, 256, true)); });
  }

  /* The three path marks. Also used by the menus, so it draws on any 2D context. */
  SC.drawSigil = function (g, id, size, ring) {
    const s = size / 256; g.save(); g.scale(s, s); g.translate(128, 128); g.lineJoin = 'round'; g.lineCap = 'round';
    const pass = (col, extra) => {
      g.strokeStyle = col; g.fillStyle = col;
      if (ring) { g.lineWidth = 8 + extra; g.beginPath(); g.arc(0, 0, 108, 0, 7); g.stroke(); g.lineWidth = 3 + extra; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.stroke(); }
      g.lineWidth = 13 + extra;
      if (id === 'ember') {
        g.beginPath(); g.moveTo(0, -74); g.bezierCurveTo(54, -20, 60, 36, 0, 70); g.bezierCurveTo(-60, 36, -30, -6, -22, -30); g.bezierCurveTo(-10, -10, 4, -20, 0, -74); g.stroke();
        g.beginPath(); g.moveTo(0, 6); g.lineTo(0, 44); g.stroke();
      } else if (id === 'shade') {
        g.beginPath(); g.arc(-6, 0, 62, 0.9, 5.4); g.stroke();
        g.beginPath(); g.arc(22, 0, 44, 2.1, 4.2); g.stroke();
        g.beginPath(); g.moveTo(34, -14); g.lineTo(34, 14); g.stroke();
      } else {
        g.beginPath(); g.ellipse(0, -40, 22, 30, 0, 0, 7); g.stroke();
        g.beginPath(); g.ellipse(0, 40, 22, 30, 0, 0, 7); g.stroke();
        g.beginPath(); g.moveTo(0, -18); g.lineTo(0, 18); g.stroke();
        g.beginPath(); g.moveTo(-50, 0); g.lineTo(50, 0); g.stroke();
      }
    };
    pass('#07070d', 12); pass('#ffffff', 0);
    g.restore();
  };

  /* ---------- materials for the static world ---------- */
  const MATS = G.mats = {};
  function buildMaterials() {
    const def = (name, tex, tile, o) => {
      o = o || {};
      MATS[name] = {
        mat: o.mat || G.toon({ vertexColors: true, map: tex || null, transparent: !!o.alpha, opacity: o.alpha || 1, wet: !!o.wet }),
        tile: tile || [1, 1], fit: !!o.fit, cast: o.cast !== false, receive: o.receive !== false
      };
    };
    def('flat');
    def('brick', TEX.brick, [4, 3.2]);
    def('win', TEX.win, [12, 10.2]);
    def('asphalt', TEX.asphalt, [8, 8], { wet: true });
    def('concrete', TEX.concrete, [4, 4], { wet: true });
    def('crate', TEX.crate, [1, 1], { fit: true });
    def('container', TEX.container, [1, 1], { fit: true });
    def('metal', TEX.metal, [2, 2]);
    def('roof', TEX.roof, [6, 6], { wet: true });
    def('wood', TEX.wood, [1.6, 1.6]);
    def('glass', null, [1, 1], { cast: false, mat: new THREE.MeshBasicMaterial({ color: 0x7f97b0, transparent: true, opacity: 0.2, depthWrite: false }) });
    def('glow', null, [1, 1], { cast: false, receive: false, mat: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }) });
  }

  /* ---------- static batcher: the whole level becomes a handful of draw calls ---------- */
  G.Batch = function () { this.groups = {}; this.ol = { pos: [], idx: [] }; };
  const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _m3 = new THREE.Matrix3(), _c = new THREE.Color();
  G.Batch.prototype.add = function (matName, geo, matrix, color, outline) {
    const g = this.groups[matName] || (this.groups[matName] = { pos: [], nor: [], uv: [], col: [], idx: [] });
    const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
    const base = g.pos.length / 3;
    _m3.getNormalMatrix(matrix); _c.set(color);
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(matrix); g.pos.push(_v.x, _v.y, _v.z);
      _n.fromBufferAttribute(n, i).applyMatrix3(_m3).normalize(); g.nor.push(_n.x, _n.y, _n.z);
      g.uv.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
      g.col.push(_c.r, _c.g, _c.b);
    }
    const ix = geo.index;
    if (ix) for (let i = 0; i < ix.count; i++) g.idx.push(base + ix.getX(i)); else for (let i = 0; i < p.count; i++) g.idx.push(base + i);
    if (outline && G.worldInk) {
      geo.computeBoundingBox(); const bb = geo.boundingBox, o = this.ol, ob = o.pos.length / 3;
      const cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2, cz = (bb.min.z + bb.max.z) / 2;
      const sx = 1 + 2 * outline / Math.max(0.01, bb.max.x - bb.min.x), sy = 1 + 2 * outline / Math.max(0.01, bb.max.y - bb.min.y), sz = 1 + 2 * outline / Math.max(0.01, bb.max.z - bb.min.z);
      for (let i = 0; i < p.count; i++) {
        _v.fromBufferAttribute(p, i); _v.set(cx + (_v.x - cx) * sx, cy + (_v.y - cy) * sy, cz + (_v.z - cz) * sz).applyMatrix4(matrix);
        o.pos.push(_v.x, _v.y, _v.z);
      }
      if (ix) for (let i = 0; i < ix.count; i++) o.idx.push(ob + ix.getX(i)); else for (let i = 0; i < p.count; i++) o.idx.push(ob + i);
    }
  };
  const _mx = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();
  G.mx = function (x, y, z, ry, rx, rz) { _e.set(rx || 0, ry || 0, rz || 0, 'YXZ'); _q.setFromEuler(_e); return _mx.compose(_p.set(x, y, z), _q, _s).clone(); };
  /* A box whose texture is laid out in world metres, so bricks stay brick-sized on any wall. */
  G.Batch.prototype.box = function (matName, cx, cy, cz, w, h, d, color, o) {
    o = o || {};
    const geo = new THREE.BoxGeometry(w, h, d), md = MATS[matName], uv = geo.attributes.uv;
    if (md.tile && !md.fit) {
      const tu = md.tile[0], tv = md.tile[1];
      const rep = [[d / tu, h / tv], [d / tu, h / tv], [w / tu, d / tu], [w / tu, d / tu], [w / tu, h / tv], [w / tu, h / tv]];
      for (let f = 0; f < 6; f++) {
        let ru = rep[f][0], rv = rep[f][1];
        if (o.snap) { ru = Math.max(1, Math.round(ru * 4) / 4); rv = Math.max(1 / 3, Math.round(rv * 3) / 3); }
        for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * ru, uv.getY(i) * rv); }
      }
    }
    this.add(matName, geo, G.mx(cx, cy, cz, o.ry, o.rx, o.rz), color, o.outline === undefined ? 0.06 : o.outline);
    geo.dispose();
  };
  G.Batch.prototype.build = function (parent) {
    const out = [];
    Object.keys(this.groups).forEach(name => {
      const g = this.groups[name], md = MATS[name], geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(g.nor, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(g.col, 3));
      geo.setIndex(g.idx);
      const m = new THREE.Mesh(geo, md.mat); m.castShadow = md.cast; m.receiveShadow = md.receive;
      if (name === 'glass') m.renderOrder = 5;
      parent.add(m); out.push(m);
    });
    if (this.ol.pos.length) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(this.ol.pos, 3)); geo.setIndex(this.ol.idx);
      const m = new THREE.Mesh(geo, G.outlineMat); parent.add(m); out.push(m);
    }
    return out;
  };

  /* A loose mesh with its own ink shell, for things that move (doors, pickups, props that break). */
  G.inked = function (geo, mat, t) {
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
    geo.computeBoundingBox(); const bb = geo.boundingBox; t = t === undefined ? 0.05 : t;
    if (t > 0 && G.worldInk) {
      const o = new THREE.Mesh(geo, G.outlineMat);
      o.scale.set(1 + 2 * t / Math.max(0.01, bb.max.x - bb.min.x), 1 + 2 * t / Math.max(0.01, bb.max.y - bb.min.y), 1 + 2 * t / Math.max(0.01, bb.max.z - bb.min.z));
      o.position.set((bb.min.x + bb.max.x) / 2 * (1 - o.scale.x), (bb.min.y + bb.max.y) / 2 * (1 - o.scale.y), (bb.min.z + bb.max.z) / 2 * (1 - o.scale.z));
      m.add(o); m.userData.outline = o;
    }
    return m;
  };

  /* ---------- the sky and the city beyond the map: a low cloud ceiling lit from underneath, three ranks of buildings
     fading into the murk, a bridge over the river, searchlights on the cloud, and an elevated train that goes by ---------- */
  function strip(seed, o) {
    return canvasTex(2048, 256, (g, w, h) => {
      const rnd = SC.seeded(seed); g.clearRect(0, 0, w, h);
      let x = 0;
      while (x < w) {
        const bw = Math.min(w - x, o.w[0] + rnd() * (o.w[1] - o.w[0])), bh = h * (o.h[0] + rnd() * rnd() * (o.h[1] - o.h[0])), top = h - bh, gap = rnd() < 0.2 ? 2 + rnd() * 8 : 0;
        g.fillStyle = o.body; g.fillRect(x, top, bw - gap, bh);
        // a step back near the top, a tank, a mast with a red lamp
        if (rnd() < 0.4 && bw > 34) { const sw = bw * (0.4 + rnd() * 0.3), sh = 8 + rnd() * 26; g.fillRect(x + (bw - sw) / 2, top - sh, sw, sh); if (rnd() < 0.5) { g.fillRect(x + bw / 2 - 1, top - sh - 16 - rnd() * 22, 2, 40); g.fillStyle = 'rgba(255,60,48,' + o.lit + ')'; g.fillRect(x + bw / 2 - 1.5, top - sh - 18 - rnd() * 16, 3, 3); g.fillStyle = o.body; } }
        else if (rnd() < 0.3) { const tx = x + 6 + rnd() * (bw - 22); g.fillRect(tx, top - 9, 10, 9); g.fillRect(tx + 1, top - 12, 8, 3); g.fillRect(tx + 1, top - 3, 1.5, 3); g.fillRect(tx + 7.5, top - 3, 1.5, 3); }
        // windows: most of the city is asleep; what is awake is in runs along a floor
        const cw = o.cell[0], ch = o.cell[1], dark = rnd() < 0.25;
        for (let wy = top + 5; wy < h - 4; wy += ch) { let run = 0;
          for (let wx = x + 3; wx < x + bw - gap - cw; wx += cw) {
            if (run > 0) run--; else if (rnd() < (dark ? o.p * 0.25 : o.p)) run = 1 + (rnd() * 3 | 0); else continue;
            const c = rnd(); g.fillStyle = (c < 0.78 ? 'rgba(226,186,118,' : c < 0.92 ? 'rgba(244,226,180,' : 'rgba(150,186,214,') + (o.lit * (0.5 + rnd() * 0.5)) + ')'; g.fillRect(wx, wy, cw - 1.6, ch - 2.6);
          } }
        x += bw;
      }
      // haze swallows the feet of everything
      const hz = g.createLinearGradient(0, h * 0.62, 0, h); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(1, o.haze); g.globalCompositeOperation = 'source-atop'; g.fillStyle = hz; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    }, true);
  }
  function buildSky() {
    const s = G.scene, sky = new THREE.Group(); G.sky = sky; s.add(sky);
    const ct = canvasTex(1024, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05070a'); gr.addColorStop(0.4, '#0e131a'); gr.addColorStop(0.7, '#222a34'); gr.addColorStop(0.86, '#3c444e'); gr.addColorStop(1, '#514a3c');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const rnd = SC.seeded(203);
      for (let i = 0; i < 110; i++) { const x = rnd() * w, y = h * (0.18 + rnd() * 0.72), rx = 50 + rnd() * 170, ry = 7 + rnd() * 20, a = 0.05 + rnd() * 0.1, light = rnd() < 0.5;
        [x, x - w, x + w].forEach(xx => { g.save(); g.translate(xx, y); g.scale(1, ry / rx); const r = g.createRadialGradient(0, 0, 0, 0, 0, rx); r.addColorStop(0, light ? 'rgba(120,132,148,' + (a * 1.5) + ')' : 'rgba(0,0,0,' + (a * 2.6) + ')'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); }); }
    }, true);
    ct.repeat.set(2, 1);
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(330, 330, 280, 40, 1, true), new THREE.MeshBasicMaterial({ map: ct, side: THREE.BackSide, fog: false, depthWrite: false }));
    dome.position.y = 108; dome.renderOrder = -10; sky.add(dome); G.dome = dome;
    // the moon, somewhere behind all that
    const spr = (size, col, op, x, y, z, order) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: col, transparent: true, opacity: op, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); m.scale.set(size, size, 1); m.position.set(x, y, z); m.renderOrder = order || -9; sky.add(m); return m; };
    G.moon = [spr(150, 0x8a9ab0, 0.3, -150, 124, -210), spr(34, 0xdfe6f0, 0.5, -150, 124, -210)];
    // three ranks of city
    const ring = (tex, R, H, y, rep, order, off) => { const t = tex; t.repeat.set(rep, 1); t.offset.x = off || 0; const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 56, 1, true), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, fog: false, depthWrite: false })); m.position.y = y + H / 2; m.renderOrder = order; sky.add(m); return m; };
    G.rings = [];
    G.rings.push(ring(strip(31, { w: [40, 120], h: [0.3, 0.98], body: '#232b36', cell: [5, 6], p: 0.07, lit: 0.42, haze: 'rgba(60,68,78,0.9)' }), 300, 200, -14, 3, -8, 0.13));
    G.rings.push(ring(strip(57, { w: [34, 100], h: [0.25, 0.9], body: '#141a22', cell: [6, 8], p: 0.14, lit: 0.75, haze: 'rgba(40,46,54,0.8)' }), 245, 150, -12, 3, -7, 0.4));
    G.rings.push(ring(strip(83, { w: [30, 90], h: [0.2, 0.82], body: '#07090c', cell: [9, 11], p: 0.19, lit: 1.0, haze: 'rgba(18,21,26,0.7)' }), 190, 96, -9, 4, -6, 0));
    G.domeNight = ct;
    // the bridge, east over the river: two towers, the cables, a string of lamps along the deck
    const bt = canvasTex(1024, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#1a2029'; const deck = h * 0.7;
      g.fillRect(0, deck, w, 7); for (let x = 0; x < w; x += 46) g.fillRect(x, deck, 3, h - deck);
      [w * 0.3, w * 0.7].forEach(tx => { g.fillRect(tx - 9, h * 0.12, 6, h); g.fillRect(tx + 3, h * 0.12, 6, h); for (let y = h * 0.16; y < deck; y += 30) g.fillRect(tx - 9, y, 18, 3); });
      g.lineWidth = 2.2; const cable = (x0, x1) => { g.beginPath(); g.moveTo(x0, h * 0.13); g.quadraticCurveTo((x0 + x1) / 2, deck * 1.35, x1, h * 0.13); g.stroke(); };
      cable(w * 0.3, w * 0.7); g.beginPath(); g.moveTo(w * 0.3, h * 0.13); g.quadraticCurveTo(w * 0.12, deck * 0.9, 0, deck); g.stroke(); g.beginPath(); g.moveTo(w * 0.7, h * 0.13); g.quadraticCurveTo(w * 0.88, deck * 0.9, w, deck); g.stroke();
      g.lineWidth = 1; for (let x = w * 0.3 + 14; x < w * 0.7; x += 14) { const t = (x - w * 0.3) / (w * 0.4), y = h * 0.13 + (deck - h * 0.13) * 0.92 * 4 * t * (1 - t); g.beginPath(); g.moveTo(x, y); g.lineTo(x, deck); g.stroke(); }
      for (let x = 8; x < w; x += 20) { g.fillStyle = 'rgba(240,208,140,0.85)'; g.fillRect(x, deck - 4, 2.4, 2.4); }
      [w * 0.3, w * 0.7].forEach(tx => { g.fillStyle = 'rgba(255,60,48,0.95)'; g.fillRect(tx - 2, h * 0.1, 4, 4); });
    });
    const br = new THREE.Mesh(new THREE.CylinderGeometry(176, 176, 74, 24, 1, true, Math.PI / 2 - 0.5, 1.0), new THREE.MeshBasicMaterial({ map: bt, side: THREE.BackSide, transparent: true, fog: false, depthWrite: false, opacity: 0.9 }));
    br.position.y = 26; br.renderOrder = -5.5; sky.add(br);
    // searchlights working the underside of the cloud
    G.beams = [[2.3, 0.0], [5.2, 1.7], [0.6, 3.1]].map(b => { const geo = new THREE.PlaneGeometry(9, 230); geo.translate(0, 115, 0); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: TEX.shaft, color: 0x9fb0c8, transparent: true, opacity: 0.085, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      m.material.map = TEX.shaft.clone(); m.material.map.flipY = false; m.material.map.needsUpdate = true; m.position.set(Math.sin(b[0]) * 235, 6, Math.cos(b[0]) * 235); m.rotation.y = b[0] + Math.PI; m.renderOrder = -6.5; m.userData = { a: b[0], ph: b[1] }; sky.add(m); return m; });
    // the elevated line to the north-west, and the train
    const el = new THREE.Group(), dark = new THREE.MeshBasicMaterial({ color: 0x040507, fog: false }), A0 = Math.PI * 1.02, A1 = Math.PI * 1.62, RE = 150;
    const deckM = new THREE.Mesh(new THREE.CylinderGeometry(RE, RE, 1.6, 40, 1, true, A0, A1 - A0), new THREE.MeshBasicMaterial({ color: 0x040507, fog: false, side: THREE.BackSide })); deckM.position.y = 19; el.add(deckM);
    for (let a = A0 + 0.03; a < A1; a += 0.075) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 26, 1.4), dark); p.position.set(Math.sin(a) * RE, 6, Math.cos(a) * RE); el.add(p); }
    const tt = canvasTex(512, 32, (g, w, h) => { g.fillStyle = '#05070a'; g.fillRect(0, 0, w, h); for (let c = 0; c < 4; c++) for (let i = 0; i < 9; i++) { g.fillStyle = i % 4 === 3 ? 'rgba(240,214,150,0.35)' : 'rgba(240,214,150,0.95)'; g.fillRect(c * 128 + 8 + i * 12.6, 9, 9, 12); } });
    const train = new THREE.Mesh(new THREE.CylinderGeometry(RE - 0.4, RE - 0.4, 3.4, 16, 1, true, 0, 0.3), new THREE.MeshBasicMaterial({ map: tt, fog: false, side: THREE.BackSide })); train.position.y = 21.6; el.add(train);
    el.renderOrder = -5; sky.add(el); G.train = { m: train, a0: A0, a1: A1, t: 18 };
  }
  function updateSky(rdt) {
    const t = performance.now() / 1000;
    if (G.beams) G.beams.forEach(b => { b.rotation.z = Math.sin(t * 0.11 + b.userData.ph) * 0.55; b.rotation.x = Math.sin(t * 0.07 + b.userData.ph * 2) * 0.12; });
    const tr = G.train; if (tr) { tr.t -= rdt; const k = 1 - tr.t / 16; tr.m.visible = tr.t < 16 && tr.t > 0; if (tr.m.visible) tr.m.rotation.y = tr.a0 - 0.3 + (tr.a1 - tr.a0 + 0.3) * k; if (tr.t <= 0) tr.t = 16 + SC.rand(34, 70); }
  }

  /* ---------- rain: flat white strokes, comic style ---------- */
  let rain;
  function buildRain() {
    const N = 620, pos = new Float32Array(N * 6), d = [];
    for (let i = 0; i < N; i++) d.push({ x: SC.rand(-18, 18), y: SC.rand(0, 16), z: SC.rand(-18, 18), s: SC.rand(22, 30) });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xaab6c8, transparent: true, opacity: 0.3, fog: false }));
    m.frustumCulled = false; G.scene.add(m); rain = { m, pos, d, N };
  }
  function updateRain(dt) {
    const c = G.camera.position, p = rain.pos;
    for (let i = 0; i < rain.N; i++) {
      const d = rain.d[i]; d.y -= d.s * dt; d.x -= d.s * 0.16 * dt;
      if (d.y < -1) { d.y = 15 + Math.random() * 3; d.x = SC.rand(-18, 18); d.z = SC.rand(-18, 18); }
      const x = c.x + d.x, y = c.y - 4 + d.y, z = c.z + d.z, hide = SC.world && SC.world.underRoof(x, y, z), j = i * 6;
      p[j] = x; p[j + 1] = hide ? -50 : y; p[j + 2] = z; p[j + 3] = x + 0.15; p[j + 4] = hide ? -50 : y + 0.95; p[j + 5] = z;
    }
    rain.m.geometry.attributes.position.needsUpdate = true;
  }

  /* ---------- wet streets: a ring where each drop lands, and lightning over the river ---------- */
  let splash;
  const _sm = new THREE.Matrix4(), _sq = new THREE.Quaternion(), _sv = new THREE.Vector3(), _ss = new THREE.Vector3(), _sc = new THREE.Color();
  function buildSplash() {
    const N = 48, geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const tex = canvasTex(64, 64, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.beginPath(); g.arc(32, 32, 25, 0, 7); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(32, 32, 13, 0, 7); g.stroke(); });
    const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), N);
    m.frustumCulled = false; m.renderOrder = 4; const d = [];
    for (let i = 0; i < N; i++) { d.push({ x: 0, y: -99, z: 0, t: 9, life: 0.4, s: 0.4 }); m.setColorAt(i, _sc.setScalar(0)); m.setMatrixAt(i, _sm.makeScale(0, 0, 0)); }
    G.scene.add(m); splash = { m, d, N, i: 0, acc: 0 };
  }
  G.splashAt = function (x, y, z, size, life) { const s = splash, d = s.d[s.i]; s.i = (s.i + 1) % s.N; d.x = x; d.y = y + 0.04; d.z = z; d.t = 0; d.life = life || 0.38; d.s = size || 0.4; };
  function updateSplash(dt, focus) {
    const s = splash, W = SC.world;
    if (W && dt > 0 && rain && rain.m.visible && G.tod.id === 'night') { s.acc += dt * 34; let n = 0;
      while (s.acc >= 1 && n++ < 4) { s.acc -= 1; const x = focus.x + SC.rand(-13, 13), z = focus.z + SC.rand(-13, 13), y = W.ground(x, z, focus.y + 0.6);
        if (Math.abs(y - focus.y) < 3 && !W.underRoof(x, y + 0.5, z)) G.splashAt(x, y, z, SC.rand(0.22, 0.5)); } }
    for (let i = 0; i < s.N; i++) {
      const d = s.d[i]; if (d.t > d.life) { if (d.y > -90) { d.y = -99; s.m.setMatrixAt(i, _sm.makeScale(0, 0, 0)); } continue; }
      d.t += dt; const k = Math.min(1, d.t / d.life), sc = d.s * (0.25 + 0.75 * k);
      s.m.setMatrixAt(i, _sm.compose(_sv.set(d.x, d.y, d.z), _sq, _ss.set(sc, 1, sc))); s.m.setColorAt(i, _sc.setScalar((1 - k) * 0.55));
    }
    s.m.instanceMatrix.needsUpdate = true; s.m.instanceColor.needsUpdate = true;
  }
  /* ---------- wet streets: every lamp laid on the ground in a long broken streak toward the eye, the way a wet road
     shows a street light. Only on wet ground in the open, never indoors, never over water. ---------- */
  let refl;
  const _rc = new THREE.Color(), _cand = [];
  function buildRefl() {
    const tex = canvasTex(64, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.3)'); gr.addColorStop(0.88, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0.35)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const hg = g.createLinearGradient(0, 0, w, 0); hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(0.5, 'rgba(0,0,0,1)'); hg.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = hg; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'destination-out'; const rnd = SC.seeded(77); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.25 + rnd() * 0.55) + ')'; g.fillRect(0, rnd() * h * 0.92, w, 1 + rnd() * 3); }
    });
    const N = 22, geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), N);
    m.frustumCulled = false; m.renderOrder = 3; for (let i = 0; i < N; i++) { m.setMatrixAt(i, _sm.makeScale(0, 0, 0)); m.setColorAt(i, _rc.setScalar(0)); }
    G.scene.add(m); refl = { m, N, t: 0 };
  }
  function updateRefl(rdt) {
    if (!refl) return; const W = SC.world, cam = G.camera.position; refl.t += rdt;
    const wet = G.tod.id === 'night' ? 1 : G.tod.id === 'sunday' || G.tod.id === 'monday' ? 0.8 : 0.35;
    _cand.length = 0;
    if (W && W.ground && G.post.on) for (const l of G.lamps) { if (!l.on) continue; const dx = l.p.x - cam.x, dz = l.p.z - cam.z, d = Math.hypot(dx, dz); if (d > 34) continue; _cand.push([l, d]); }
    _cand.sort((a, b) => b[0].k / (b[1] + 4) - a[0].k / (a[1] + 4));
    let n = 0;
    for (let i = 0; i < _cand.length && n < refl.N; i++) {
      const l = _cand[i][0], dist = _cand[i][1], gy = W.ground(l.p.x, l.p.z, l.p.y - 0.25), h = l.p.y - gy;
      if (h < 0.7 || h > 12 || !W.dry(l.p.x, l.p.z, gy) || W.surface(l.p.x, gy, l.p.z) !== 'wet' || W.underRoof(l.p.x, gy + 0.6, l.p.z)) continue;
      let dx = cam.x - l.p.x, dz = cam.z - l.p.z; const dc = Math.hypot(dx, dz); if (dc < 1.6) continue; dx /= dc; dz /= dc;
      const L = SC.clamp(1.4 + h * 1.7, 2.4, Math.min(15, dc * 0.85)), w = 0.45 + 0.3 * Math.min(2, l.k), k = G.lampScale * l.k * wet * 0.95 * SC.clamp((34 - dist) / 10, 0, 1) * (0.9 + 0.1 * Math.sin(refl.t * 3 + l.p.x));
      _sq.setFromAxisAngle(_ss.set(0, 1, 0), Math.atan2(dx, dz));
      refl.m.setMatrixAt(n, _sm.compose(_sv.set(l.p.x + dx * L * 0.5, gy + 0.035, l.p.z + dz * L * 0.5), _sq, _ss.set(w, 1, L)));
      refl.m.setColorAt(n, _rc.copy(l.c).multiplyScalar(k)); n++;
    }
    _sq.identity();
    for (let i = n; i < refl.N; i++) refl.m.setMatrixAt(i, _sm.makeScale(0, 0, 0));
    refl.m.instanceMatrix.needsUpdate = true; refl.m.instanceColor.needsUpdate = true;
  }
  G.boltT = 0; G.boltNext = 30;
  /* the time of day. Night is the game; dawn is a grey morning after rain, with the city lights going out. */
  G.tod = { id: 'night', bg: [0.02, 0.027, 0.04], amb: 1, bolts: true };
  G.setTime = function (id) {
    const night = id !== 'dawn', s = G.scene; G.boltK = undefined; G.boltT = 0;
    G.tod = night ? { id: 'night', bg: [0.02, 0.027, 0.04], amb: 1, bolts: true } : { id: 'dawn', bg: [0.36, 0.38, 0.41], amb: 2.2, bolts: false };
    s.background.setRGB(G.tod.bg[0], G.tod.bg[1], G.tod.bg[2]);
    s.fog.color.set(night ? 0x0b0f15 : 0x6c7580); s.fog.density = night ? 0.0135 : 0.0095;
    G.amb.color.setRGB(night ? 0.125 : 0.2, night ? 0.14 : 0.21, night ? 0.185 : 0.24); G.amb.intensity = Math.PI * G.tod.amb;
    if (night) { G.uKey.value.set(0.5, 0.56, 0.72); G.sunDir.set(0.553, 0.754, 0.352).normalize(); G.sun.intensity = Math.PI; }
    else { G.uKey.value.set(1.0, 0.8, 0.64); G.sunDir.set(0.86, 0.32, 0.4).normalize(); G.sun.intensity = Math.PI * 0.65; }   // any stronger and a pale coat facing it burns out to yellow
    G.sun.color.setRGB(G.uKey.value.x, G.uKey.value.y, G.uKey.value.z);
    G.lampScale = night ? 1 : 0.22;
    if (!G.domeDawn) G.domeDawn = canvasTex(1024, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3b434d'); gr.addColorStop(0.45, '#5f6873'); gr.addColorStop(0.72, '#8d8f93'); gr.addColorStop(0.86, '#b7a596'); gr.addColorStop(1, '#c9ab92');
      g.fillStyle = gr; g.fillRect(0, 0, w, h); const rnd = SC.seeded(211);
      for (let i = 0; i < 90; i++) { const x = rnd() * w, y = h * (0.15 + rnd() * 0.6), rx = 60 + rnd() * 200, ry = 8 + rnd() * 18, a = 0.08 + rnd() * 0.12;
        [x, x - w, x + w].forEach(xx => { g.save(); g.translate(xx, y); g.scale(1, ry / rx); const r = g.createRadialGradient(0, 0, 0, 0, 0, rx); r.addColorStop(0, rnd() < 0.5 ? 'rgba(210,205,200,' + a + ')' : 'rgba(40,46,54,' + a + ')'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); }); }
    }, true);
    if (G.dome) { G.dome.material.map = night ? G.domeNight : G.domeDawn; G.dome.material.map.repeat.set(2, 1); G.dome.material.needsUpdate = true; }
    (G.rings || []).forEach((r, i) => r.material.color.setScalar(night ? 1 : [2.6, 2.3, 2.0][i]));
    (G.moon || []).forEach(m => { m.visible = night; });
    (G.beams || []).forEach(m => { m.visible = night; });
    if (G.train) G.train.m.material.color.setScalar(night ? 1 : 0.5);
    if (rain) { rain.m.material.opacity = night ? 0.3 : 0.16; rain.m.visible = id !== 'sunday' && id !== 'monday'; }
    G.post.sat = night ? 0.2 : 0.3;
    /* Sunday night: the rain has stopped and the canal breathes a mist; no thunder, the lamps haloed */
    /* Monday night: dry, a low violet fog off the river, the lamps soft in it */
    if (id === 'monday') { G.tod = { id: 'monday', bg: [0.05, 0.045, 0.062], amb: 1.15, bolts: false }; s.background.setRGB(0.05, 0.045, 0.062); s.fog.color.set(0x1d1a26); s.fog.density = 0.024; G.amb.intensity = Math.PI * 1.15; G.post.bloom = 1.1; G.post.sat = 0.16; }
    if (id === 'sunday') { G.tod = { id: 'sunday', bg: [0.035, 0.042, 0.052], amb: 1.1, bolts: false }; s.background.setRGB(0.035, 0.042, 0.052); s.fog.color.set(0x161b22); s.fog.density = 0.021; G.amb.intensity = Math.PI * 1.1; G.post.bloom = 1.05; }
    else G.post.bloom = 0.85;
  };
  G.lightning = function () { G.boltT = 0.55; SC.after ? SC.after(0.5, () => SC.audio.sfx('thunder')) : SC.audio.sfx('thunder'); };
  function updateBolt(rdt) {
    if (SC.state === 'play' && rdt > 0 && G.tod.bolts) { G.boltNext -= rdt; if (G.boltNext <= 0) { G.boltNext = SC.rand(40, 85); G.lightning(); } }
    let k = 0;
    if (G.boltT > 0) { G.boltT -= rdt; const t = G.boltT; k = t > 0.47 ? 1 : t > 0.4 ? 0.15 : t > 0.3 ? 0.85 : Math.max(0, t / 0.3) * 0.5; }
    if (k !== G.boltK) { G.boltK = k; const b = G.tod.bg; G.amb.intensity = Math.PI * G.tod.amb * (1 + 1.5 * k); if (G.dome) G.dome.material.color.setScalar(1 + 1.6 * k); G.scene.background.setRGB(b[0] + 0.3 * k, b[1] + 0.33 * k, b[2] + 0.42 * k); }
  }

  /* ---------- effects: pooled sprites and ground decals ---------- */
  const FX = G.fx = { live: [], pool: { s: [], g: [] } };
  const wordTex = {};
  const groundGeo = new THREE.PlaneGeometry(1, 1); groundGeo.rotateX(-Math.PI / 2);
  FX.spawn = function (o) {
    const ground = !!o.ground, pool = FX.pool[ground ? 'g' : 's'];
    let m = pool.pop();
    if (!m) {
      m = ground ? new THREE.Mesh(groundGeo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false }))
        : new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false }));
    }
    const mat = m.material; mat.map = o.tex; mat.color.set(o.color === undefined ? 0xffffff : o.color);
    mat.depthTest = o.depthTest !== false; mat.opacity = o.alpha === undefined ? 1 : o.alpha;
    mat.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; mat.needsUpdate = true;
    if (ground) m.rotation.y = o.rot || 0; else mat.rotation = o.rot || 0;
    m.position.copy(o.pos); m.renderOrder = o.order || (ground ? 2 : 20);
    const f = { m, ground, t: 0, life: o.life || 0.5, s0: o.size || 1, s1: o.grow === undefined ? (o.size || 1) : o.grow, ax: o.aspect || 1,
      vel: o.vel || null, spin: o.spin || 0, a0: mat.opacity, pop: !!o.pop, hold: o.hold === undefined ? 0.55 : o.hold, follow: o.follow || null, real: !!o.real };
    scaleFx(f, 0); G.scene.add(m); FX.live.push(f); return f;
  };
  function scaleFx(f, k) {
    let s = SC.lerp(f.s0, f.s1, SC.easeOut(k));
    if (f.pop) { const u = Math.min(1, k * 5); s = f.s0 * (u < 1 ? 0.4 + 0.85 * u : 1.25 - 0.25 * Math.min(1, (k - 0.2) * 5)); if (k > 0.4) s = f.s0 * (1 + (k - 0.4) * 0.15); }
    if (f.ground) f.m.scale.set(s * f.ax, 1, s); else f.m.scale.set(s * f.ax, s, 1);
  }
  FX.update = function (dt, rdt) {
    for (let i = FX.live.length - 1; i >= 0; i--) {
      const f = FX.live[i]; f.t += f.real ? rdt : dt; const k = f.t / f.life;
      if (k >= 1) { G.scene.remove(f.m); FX.pool[f.ground ? 'g' : 's'].push(f.m); FX.live.splice(i, 1); continue; }
      scaleFx(f, k);
      if (f.vel) f.m.position.addScaledVector(f.vel, dt);
      if (f.follow) f.m.position.copy(f.follow);
      if (f.spin) { if (f.ground) f.m.rotation.y += f.spin * dt; else f.m.material.rotation += f.spin * dt; }
      f.m.material.opacity = f.a0 * (k < f.hold ? 1 : 1 - (k - f.hold) / (1 - f.hold));
    }
  };
  const _fp = new THREE.Vector3();
  /* A hit used to print a word. Now it is a flash of light and nothing else. */
  FX.word = function (text, pos, fill, size) {
    _fp.copy(pos); _fp.x += SC.rand(-0.2, 0.2); _fp.y += SC.rand(0.1, 0.4);
    return FX.spawn({ tex: TEX.burst, pos: _fp, size: (size || 1.6) * 0.7, life: 0.2, grow: (size || 1.6) * 1.5, depthTest: false, order: 30, rot: SC.rand(0, 3), hold: 0.3, real: true, add: true, color: fill || 0xffffff });
  };
  FX.burst = function (pos, color, size) {
    return FX.spawn({ tex: TEX.burst, pos, size: (size || 1) * 0.6, grow: (size || 1) * 1.5, life: 0.18, color: color === undefined ? 0xffffff : color, depthTest: false, order: 29, rot: SC.rand(0, 3), hold: 0.4 });
  };
  FX.puff = function (pos, n, size, color) {
    for (let i = 0; i < (n || 3); i++) {
      _fp.copy(pos); _fp.x += SC.rand(-0.4, 0.4); _fp.z += SC.rand(-0.4, 0.4); _fp.y += SC.rand(0.1, 0.35);
      FX.spawn({ tex: TEX.puff, pos: _fp, size: (size || 0.7) * SC.rand(0.6, 1), grow: (size || 0.7) * 1.7, life: SC.rand(0.35, 0.6), color: color === undefined ? 0xffffff : color, vel: new THREE.Vector3(SC.rand(-0.8, 0.8), SC.rand(0.4, 1.2), SC.rand(-0.8, 0.8)), rot: SC.rand(0, 6), hold: 0.4 });
    }
  };
  FX.ink = function (pos, n, size) {
    for (let i = 0; i < (n || 4); i++) {
      _fp.copy(pos); _fp.x += SC.rand(-0.5, 0.5); _fp.z += SC.rand(-0.5, 0.5); _fp.y += SC.rand(0.2, 1.5);
      FX.spawn({ tex: TEX.ink, pos: _fp, size: (size || 1) * SC.rand(0.5, 1), grow: (size || 1) * 1.8, life: SC.rand(0.3, 0.55), vel: new THREE.Vector3(SC.rand(-1, 1), SC.rand(0, 1.6), SC.rand(-1, 1)), rot: SC.rand(0, 6), spin: SC.rand(-3, 3), hold: 0.5 });
    }
  };
  FX.ring = function (pos, color, r0, r1, life) {
    _fp.copy(pos); _fp.y += 0.06;
    return FX.spawn({ tex: TEX.ring, pos: _fp, ground: true, size: r0 * 2, grow: r1 * 2, life: life || 0.5, color, rot: SC.rand(0, 6), spin: 1.5, hold: 0.5 });
  };
  FX.slash = function (pos, yaw, color, size, tilt) {
    _fp.copy(pos);
    const f = FX.spawn({ tex: TEX.slash, pos: _fp, ground: true, size: (size || 2) * 0.7, grow: (size || 2) * 1.1, aspect: 1.9, life: 0.2, color, rot: yaw, hold: 0.35 });
    f.m.rotation.set(tilt || 0, yaw, 0, 'YXZ'); return f;
  };
  FX.light = function (pos, color, intensity, time) {
    G.flash.position.copy(pos); G.flash.position.y += 1.2; G.flash.color.set(color); G.flashI = intensity; G.flashT = G.flashT0 = time || 0.35;
  };

  /* ---------- per-frame and housekeeping ---------- */
  const _sp = new THREE.Vector3();
  G.update = function (dt, rdt, focus) {
    FX.update(dt, rdt);
    updateRain(rdt); updateSplash(dt, focus); updateRefl(rdt); updateBolt(rdt); updateSky(rdt);
    if (G.flashT > 0) { G.flashT -= rdt; G.flash.intensity = Math.max(0, G.flashI * G.flashT / G.flashT0); } else G.flash.intensity = 0;
    // shadow box follows the action, snapped so the edges do not crawl
    const snap = 60 / 2048 * 4; _sp.set(Math.round(focus.x / snap) * snap, 0, Math.round(focus.z / snap) * snap);
    G.sun.target.position.copy(_sp); G.sun.position.copy(_sp).addScaledVector(G.sunDir, 80);
    G.sky.position.set(G.camera.position.x, 0, G.camera.position.z);
  };
  /* ---------- the film: the picture is drawn to a buffer, then graded. Mostly black and white, the warm colours kept
     (a red coat, a neon sign, a lit window), bright things bloom into the rain, grain and a vignette over it all. ---------- */
  const post = G.post = { on: true, sat: 0.2, grain: 0.05, bloom: 0.85, vig: 1.0, sh: new THREE.Vector3(0.86, 0.94, 1.1), hi: new THREE.Vector3(1.05, 1.0, 0.93) };
  /* each night graded like its own film stock: the colour the shadows lean to, the colour the lights lean to, and the
     edge of light on people takes the night's colour too. Moderate: the picture stays close to black and white */
  const GRADE = {
    fri: { sh: [0.8, 0.92, 1.16], hi: [1.04, 1.0, 0.94], rim: [0.3, 0.4, 0.62] },          // blue-black
    sat: { sh: [0.94, 0.95, 0.99], hi: [1.02, 1.0, 0.97], rim: [0.42, 0.43, 0.46] },        // ash
    dawn: { sh: [0.95, 0.96, 1.0], hi: [1.05, 1.0, 0.95], rim: [0.5, 0.48, 0.46] },         // a grey morning
    sun: { sh: [0.98, 0.9, 0.82], hi: [1.12, 0.99, 0.82], rim: [0.6, 0.42, 0.24] },         // sodium-orange mist
    mon: { sh: [0.95, 0.86, 1.12], hi: [1.05, 0.97, 1.07], rim: [0.46, 0.34, 0.62] },        // violet fog
    tue: { sh: [0.82, 1.0, 0.92], hi: [1.0, 1.05, 0.95], rim: [0.28, 0.5, 0.4] },           // green-black rain
    wed: { sh: [0.9, 0.9, 0.98], hi: [1.08, 1.02, 0.92], rim: [0.56, 0.48, 0.32] },         // marble and brass
    thu: { sh: [0.96, 0.86, 0.86], hi: [1.08, 1.0, 0.94], rim: [0.62, 0.32, 0.26] }         // oxblood
  };
  G.GRADE = GRADE; let gradeOf = null;
  G.grade = function (id) {
    const g = GRADE[id] || GRADE.fri; if (gradeOf === id) return; gradeOf = id;
    post.sh.set(g.sh[0], g.sh[1], g.sh[2]); post.hi.set(g.hi[0], g.hi[1], g.hi[2]); G.uRim.value.set(g.rim[0], g.rim[1], g.rim[2]).multiplyScalar(1.35);
  };
  function buildPost() {
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false;
    post.scene = new THREE.Scene(); post.scene.add(quad); post.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); post.quad = quad;
    const vs = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    post.bright = mk('uniform sampler2D t; uniform vec2 px; varying vec2 vUv; void main() { vec3 c = vec3(0.0); for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 2 ? -1.0 : 1.0, i < 2 ? -1.0 : 1.0) * px; c += min(texture2D(t, vUv + o).rgb, vec3(4.0)); } c *= 0.25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(0.38, 0.95, l), 1.0); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
    post.blur = mk('uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main() { vec3 c = texture2D(t, vUv).rgb * 0.204; c += (texture2D(t, vUv + d * 1.41).rgb + texture2D(t, vUv - d * 1.41).rgb) * 0.304; c += (texture2D(t, vUv + d * 3.29).rgb + texture2D(t, vUv - d * 3.29).rgb) * 0.094; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
    post.film = mk([
      'uniform sampler2D t; uniform sampler2D b; uniform float time, sat, grain, bloom, vig; uniform vec2 res; uniform vec3 shT, hiT; varying vec2 vUv;',
      'float h(vec2 p) { p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }',
      'void main() {',
      '  vec3 c = texture2D(t, vUv).rgb + texture2D(b, vUv).rgb * bloom;',
      '  c = pow(max(c, 0.0), vec3(0.4545));',
      '  float l = dot(c, vec3(0.299, 0.587, 0.114)), mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));',
      '  float warm = smoothstep(0.1, 0.3, c.r - max(c.g * 0.9, c.b * 1.05)) * smoothstep(0.12, 0.32, mx) * smoothstep(0.55, 0.8, (mx - mn) / max(mx, 0.001));',   // reds, ambers, fire
      '  float lit = smoothstep(0.6, 0.98, mx) * smoothstep(0.1, 0.4, mx - mn);',                              // anything that is itself a light
      '  vec3 g = mix(vec3(l), c, clamp(sat + warm * 0.75 + lit * 0.5, 0.0, 1.0));',
      '  g *= mix(shT, hiT, smoothstep(0.1, 0.75, l));',                                                     // the night's shadows, the night's lights
      '  g = mix(g, g * g * (3.0 - 2.0 * g), 0.6);',
      '  g = max(g - 0.012, 0.0) * 1.03;',
      '  vec2 q = vUv - 0.5; g *= 1.0 - vig * smoothstep(0.32, 0.95, length(q * vec2(1.0, 0.82))) * 0.62;',
      '  g += (h(vUv * res * 0.5 + fract(time) * 71.0) - 0.5) * grain * (1.2 - l);',
      '  gl_FragColor = vec4(g, 1.0);',
      '}'].join('\n'), { t: { value: null }, b: { value: null }, time: { value: 0 }, sat: { value: post.sat }, grain: { value: post.grain }, bloom: { value: post.bloom }, vig: { value: post.vig }, res: { value: new THREE.Vector2() }, shT: { value: post.sh }, hiT: { value: post.hi } });
  }
  function sizePost(w, h) {
    const T = THREE.HalfFloatType, mk = (ww, hh, o) => new THREE.WebGLRenderTarget(Math.max(2, ww | 0), Math.max(2, hh | 0), Object.assign({ type: T, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, o));
    ['rt', 'a', 'c'].forEach(k => { if (post[k]) post[k].dispose(); });
    post.rt = mk(w, h, { depthBuffer: true, samples: G.quality >= 1 ? 4 : 0 }); post.a = mk(w / 4, h / 4); post.c = mk(w / 4, h / 4);
    post.film.uniforms.res.value.set(w, h); post.bright.uniforms.px.value.set(1 / w, 1 / h);
  }
  const _foc = new THREE.Vector3();
  G.render = function () {
    const r = G.renderer; updateLamps(SC.player ? _foc.copy(SC.player.pos) : G.camera.position);
    if (!post.on || !post.rt) { r.setRenderTarget(null); r.render(G.scene, G.camera); return; }
    r.setRenderTarget(post.rt); r.render(G.scene, G.camera);
    const pass = (mat, to) => { post.quad.material = mat; r.setRenderTarget(to); r.render(post.scene, post.cam); };
    if (G.quality >= 1) {
      post.bright.uniforms.t.value = post.rt.texture; pass(post.bright, post.a);
      post.blur.uniforms.t.value = post.a.texture; post.blur.uniforms.d.value.set(1 / post.a.width, 0); pass(post.blur, post.c);
      post.blur.uniforms.t.value = post.c.texture; post.blur.uniforms.d.value.set(0, 1 / post.a.height); pass(post.blur, post.a);
      post.blur.uniforms.t.value = post.a.texture; post.blur.uniforms.d.value.set(2.2 / post.a.width, 0); pass(post.blur, post.c);
      post.blur.uniforms.t.value = post.c.texture; post.blur.uniforms.d.value.set(0, 2.2 / post.a.height); pass(post.blur, post.a);
    }
    // the night's grade; grain and the vignette heavier in a cinematic, and off altogether if the player asks
    G.grade(G.tod.id === 'dawn' ? 'dawn' : SC.story && SC.story.night ? SC.story.night() : 'fri');
    const film = !SC.settings || SC.settings.film !== false, cine = SC.ui && SC.ui.cineOn;
    const u = post.film.uniforms; u.t.value = post.rt.texture; u.b.value = post.a.texture; u.bloom.value = G.quality >= 1 ? post.bloom : 0; u.time.value = performance.now() / 1000; u.sat.value = post.sat;
    u.grain.value = film ? post.grain * (cine ? 2.2 : 1) : 0; u.vig.value = film ? post.vig * (cine ? 1.3 : 1) : 0.25;
    pass(post.film, null);
  };
  G.resize = function () {
    const w = window.innerWidth, h = window.innerHeight, pr = Math.min(window.devicePixelRatio || 1, G.quality >= 1 ? 2 : 1.25);
    G.renderer.setPixelRatio(pr); G.renderer.setSize(w, h, false);
    G.camera.aspect = w / h; G.portrait = h > w; G.camera.updateProjectionMatrix();
    if (post.film) sizePost(Math.round(w * pr), Math.round(h * pr));
  };
  G.setQuality = function (q) {
    G.quality = q; const n = q >= 1 ? 2048 : 1024;
    if (G.sun.shadow.mapSize.x !== n) { G.sun.shadow.mapSize.set(n, n); if (G.sun.shadow.map) { G.sun.shadow.map.dispose(); G.sun.shadow.map = null; } }
    G.resize();
  };
  /* Copies what the camera sees right now into a picture. The story panels are made with this. */
  G.snap = function (w, h) {
    G.render();
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const src = G.renderer.domElement, sa = src.width / src.height, da = w / h;
    let sw = src.width, sh = src.height; if (sa > da) sw = sh * da; else sh = sw / da;
    c.getContext('2d').drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, w, h);
    return c.toDataURL('image/jpeg', 0.86);
  };
})();
