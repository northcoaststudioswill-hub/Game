
  /* ================================================================ GFX
     Shared graphics: GLSL noise that matches the CPU's (so displaced ground can be walked on), cosine palettes, a
     sprite atlas painted on a canvas in code, a field of billboard sprites drawn as one instanced mesh (lit by a few
     moving lights, swaying, flipping to their backs), glowing particle materials and the sky dome. */
  DL.module('gfx', (dl) => {
    const NOISE = `
      float dlH2(vec2 p) { return fract(sin(p.x * 127.1 + p.y * 311.7) * 43758.5453123); }
      float dlNoise(vec2 p) { vec2 i = floor(p), f = p - i; vec2 u = f * f * (3.0 - 2.0 * f);
        float a = dlH2(i), b = dlH2(i + vec2(1.0, 0.0)), c = dlH2(i + vec2(0.0, 1.0)), d = dlH2(i + vec2(1.0, 1.0));
        return a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y; }
      float dlFbm(vec2 p, int oct) { float v = 0.0, a = 0.5, f = 1.0; for (int i = 0; i < 6; i++) { if (i >= oct) break; v += a * dlNoise(p * f); f *= 2.03; a *= 0.5; } return v; }
      vec3 dlPal(float t, vec3 a, vec3 b, vec3 c, vec3 d) { return a + b * cos(6.28318 * (c * t + d)); }`;
    const PALS = [   // cosine palettes (a, b, c, d)
      [[0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [1.0, 1.0, 1.0], [0.0, 0.33, 0.67]],
      [[0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [1.0, 1.0, 0.5], [0.8, 0.9, 0.3]],
      [[0.8, 0.5, 0.4], [0.2, 0.4, 0.2], [2.0, 1.0, 1.0], [0.0, 0.25, 0.25]],
      [[0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [1.0, 0.7, 0.4], [0.0, 0.15, 0.2]],
      [[0.4, 0.3, 0.5], [0.5, 0.4, 0.5], [1.0, 1.0, 1.0], [0.3, 0.2, 0.2]],
      [[0.6, 0.5, 0.4], [0.4, 0.4, 0.5], [0.8, 0.8, 0.5], [0.6, 0.3, 0.1]]
    ];
    const palUniforms = (i) => { const p = PALS[((i % PALS.length) + PALS.length) % PALS.length]; return p.map((v) => new T.Vector3(v[0], v[1], v[2])); };

    // ---- the sprite atlas: 4 x 4 cells of 256 px, painted in code
    const CELLS = ['pine', 'round', 'willow', 'lantern', 'stall', 'figure', 'grass', 'gate', 'mushroom', 'lamp', 'kite', 'moth', 'mask', 'fox', 'bush', 'glyph'];
    let ATLAS = null;
    function atlas(seed) {
      if (ATLAS && ATLAS.seed === seed) return ATLAS.tex;
      const S = 256, c = document.createElement('canvas'); c.width = c.height = S * 4;
      const g = c.getContext('2d'), r = rngOf('atlas', seed);
      CELLS.forEach((kind, i) => { g.save(); g.translate((i % 4) * S, Math.floor(i / 4) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip(); PAINT[kind](g, S, r); g.restore(); });
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.magFilter = T.NearestFilter; tex.minFilter = T.LinearMipmapLinearFilter;
      ATLAS = { seed, tex, canvas: c };
      return tex;
    }
    const PAINT = {
      pine(g, S, r) { g.fillStyle = '#3a2a22'; g.fillRect(S * 0.47, S * 0.7, S * 0.06, S * 0.3);
        for (let i = 0; i < 7; i++) { const y = S * (0.1 + i * 0.1), w = S * (0.08 + i * 0.055); g.fillStyle = ['#0f2a26', '#163a30', '#1d4a3a'][i % 3]; g.beginPath(); g.moveTo(S / 2, y - S * 0.06); g.lineTo(S / 2 + w, y + S * 0.1); g.lineTo(S / 2 - w, y + S * 0.1); g.fill(); } },
      round(g, S, r) { g.fillStyle = '#3a2820'; g.fillRect(S * 0.46, S * 0.55, S * 0.08, S * 0.45);
        for (let i = 0; i < 40; i++) { g.fillStyle = ['#1f3a2a', '#2a4a30', '#355a36', '#16301f'][i % 4]; g.beginPath(); g.arc(S * (0.5 + r.range(-0.3, 0.3)), S * (0.35 + r.range(-0.25, 0.18)), S * r.range(0.06, 0.14), 0, TAU); g.fill(); } },
      willow(g, S, r) { g.strokeStyle = '#2a2018'; g.lineWidth = S * 0.05; g.beginPath(); g.moveTo(S / 2, S); g.quadraticCurveTo(S * 0.45, S * 0.6, S * 0.5, S * 0.25); g.stroke();
        for (let i = 0; i < 60; i++) { g.strokeStyle = ['#3a6a4a', '#4a7a50', '#2a5a3a'][i % 3]; g.lineWidth = 2; g.beginPath(); const x = S * (0.5 + r.range(-0.32, 0.32)); g.moveTo(S * 0.5, S * 0.22); g.quadraticCurveTo(x, S * 0.2, x + r.range(-8, 8), S * r.range(0.5, 0.85)); g.stroke(); } },
      lantern(g, S) { const gr = g.createRadialGradient(S / 2, S * 0.5, 0, S / 2, S * 0.5, S * 0.5); gr.addColorStop(0, 'rgba(255,200,120,.55)'); gr.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
        g.fillStyle = '#e8402a'; g.beginPath(); g.ellipse(S / 2, S * 0.5, S * 0.2, S * 0.26, 0, 0, TAU); g.fill();
        g.fillStyle = '#ffd890'; g.beginPath(); g.ellipse(S / 2, S * 0.5, S * 0.13, S * 0.2, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(120,20,10,.6)'; g.lineWidth = 3; for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(S / 2, S * 0.5, Math.abs(k) * S * 0.045 + 1, S * 0.26, 0, 0, TAU); g.stroke(); }
        g.fillStyle = '#1a1010'; g.fillRect(S * 0.42, S * 0.22, S * 0.16, S * 0.04); g.fillRect(S * 0.42, S * 0.74, S * 0.16, S * 0.04); g.fillRect(S * 0.495, 0, S * 0.01, S * 0.22); },
      stall(g, S, r) { g.fillStyle = '#4a2e22'; g.fillRect(S * 0.1, S * 0.45, S * 0.8, S * 0.55); g.fillStyle = '#ffd890'; g.fillRect(S * 0.16, S * 0.52, S * 0.68, S * 0.2);
        for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f0e8d8' : '#c8303a'; g.beginPath(); g.moveTo(S * (0.05 + i * 0.1125), S * 0.3); g.lineTo(S * (0.05 + (i + 1) * 0.1125), S * 0.3); g.lineTo(S * (0.05 + (i + 1) * 0.1125), S * 0.45); g.quadraticCurveTo(S * (0.05 + (i + 0.5) * 0.1125), S * 0.5, S * (0.05 + i * 0.1125), S * 0.45); g.fill(); }
        for (let i = 0; i < 10; i++) { g.fillStyle = ['#f0a030', '#e85a5a', '#8ad0f0', '#f0f0a0'][i % 4]; g.beginPath(); g.arc(S * (0.2 + i * 0.065), S * 0.66, S * 0.025, 0, TAU); g.fill(); } },
      figure(g, S, r) { g.fillStyle = '#16121e'; g.beginPath(); g.ellipse(S / 2, S * 0.2, S * 0.07, S * 0.085, 0, 0, TAU); g.fill();
        g.beginPath(); g.moveTo(S * 0.38, S * 0.3); g.lineTo(S * 0.62, S * 0.3); g.lineTo(S * 0.7, S * 0.95); g.lineTo(S * 0.3, S * 0.95); g.fill();
        g.fillStyle = '#f4f0e6'; g.beginPath(); g.ellipse(S / 2, S * 0.2, S * 0.055, S * 0.07, 0, 0, TAU); g.fill(); g.fillStyle = '#16121e'; g.fillRect(S * 0.475, S * 0.18, S * 0.012, S * 0.012); g.fillRect(S * 0.515, S * 0.18, S * 0.012, S * 0.012); },
      grass(g, S, r) { for (let i = 0; i < 70; i++) { g.strokeStyle = ['#2a4a3a', '#3a5a40', '#1e3a2e'][i % 3]; g.lineWidth = 3; g.beginPath(); const x = r.range(0.1, 0.9) * S; g.moveTo(x, S); g.quadraticCurveTo(x + r.range(-20, 20), S * 0.75, x + r.range(-30, 30), S * r.range(0.45, 0.8)); g.stroke(); } },
      gate(g, S) { g.fillStyle = '#b8342a'; g.fillRect(S * 0.18, S * 0.25, S * 0.08, S * 0.75); g.fillRect(S * 0.74, S * 0.25, S * 0.08, S * 0.75); g.fillRect(S * 0.08, S * 0.16, S * 0.84, S * 0.07); g.fillRect(S * 0.14, S * 0.3, S * 0.72, S * 0.05);
        g.fillStyle = '#1a1414'; g.fillRect(S * 0.04, S * 0.11, S * 0.92, S * 0.05); },
      mushroom(g, S) { g.fillStyle = '#e8e0d0'; g.fillRect(S * 0.44, S * 0.5, S * 0.12, S * 0.5); const gr = g.createRadialGradient(S / 2, S * 0.48, 0, S / 2, S * 0.48, S * 0.4); gr.addColorStop(0, '#80fff0'); gr.addColorStop(1, '#2a6a9a'); g.fillStyle = gr; g.beginPath(); g.ellipse(S / 2, S * 0.5, S * 0.36, S * 0.22, 0, Math.PI, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(S * (0.3 + i * 0.08), S * (0.4 - (i % 2) * 0.05), S * 0.02, 0, TAU); g.fill(); } },
      lamp(g, S) { g.fillStyle = '#1a1818'; g.fillRect(S * 0.48, S * 0.2, S * 0.04, S * 0.8); g.fillRect(S * 0.4, S * 0.18, S * 0.2, S * 0.03);
        const gr = g.createRadialGradient(S / 2, S * 0.12, 0, S / 2, S * 0.12, S * 0.2); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.3, 'rgba(255,240,180,.7)'); gr.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S * 0.4); },
      kite(g, S) { g.fillStyle = '#f0c838'; g.beginPath(); g.moveTo(S / 2, S * 0.05); g.lineTo(S * 0.75, S * 0.35); g.lineTo(S / 2, S * 0.75); g.lineTo(S * 0.25, S * 0.35); g.fill(); g.fillStyle = '#e83a5a'; g.beginPath(); g.moveTo(S / 2, S * 0.05); g.lineTo(S * 0.75, S * 0.35); g.lineTo(S / 2, S * 0.35); g.fill();
        g.strokeStyle = '#f0f0f0'; g.lineWidth = 2; g.beginPath(); g.moveTo(S / 2, S * 0.75); g.bezierCurveTo(S * 0.3, S * 0.85, S * 0.7, S * 0.9, S * 0.5, S); g.stroke(); },
      moth(g, S) { g.fillStyle = '#d8d0c0'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(S / 2 + s * S * 0.18, S * 0.45, S * 0.2, S * 0.14, s * 0.4, 0, TAU); g.fill(); g.beginPath(); g.ellipse(S / 2 + s * S * 0.13, S * 0.62, S * 0.12, S * 0.1, -s * 0.3, 0, TAU); g.fill(); }
        g.fillStyle = '#2a2420'; for (const s of [-1, 1]) { g.beginPath(); g.arc(S / 2 + s * S * 0.2, S * 0.44, S * 0.05, 0, TAU); g.fill(); } g.fillRect(S * 0.48, S * 0.35, S * 0.04, S * 0.35); },
      mask(g, S) { g.fillStyle = '#f4ece0'; g.beginPath(); g.ellipse(S / 2, S / 2, S * 0.3, S * 0.38, 0, 0, TAU); g.fill(); g.fillStyle = '#c8202a'; g.beginPath(); g.ellipse(S * 0.38, S * 0.6, S * 0.06, S * 0.03, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(S * 0.62, S * 0.6, S * 0.06, S * 0.03, 0, 0, TAU); g.fill();
        g.fillStyle = '#16121a'; g.beginPath(); g.moveTo(S * 0.32, S * 0.42); g.quadraticCurveTo(S * 0.4, S * 0.36, S * 0.46, S * 0.44); g.fill(); g.beginPath(); g.moveTo(S * 0.68, S * 0.42); g.quadraticCurveTo(S * 0.6, S * 0.36, S * 0.54, S * 0.44); g.fill(); g.fillRect(S * 0.46, S * 0.72, S * 0.08, S * 0.015); },
      fox(g, S) { g.fillStyle = '#e8782a'; g.beginPath(); g.ellipse(S * 0.5, S * 0.7, S * 0.2, S * 0.12, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(S * 0.3, S * 0.45); g.lineTo(S * 0.36, S * 0.3); g.lineTo(S * 0.44, S * 0.45); g.lineTo(S * 0.5, S * 0.5); g.lineTo(S * 0.3, S * 0.55); g.fill();
        g.fillStyle = '#f8f0e0'; g.beginPath(); g.ellipse(S * 0.78, S * 0.62, S * 0.12, S * 0.05, -0.6, 0, TAU); g.fill(); g.fillStyle = '#1a1010'; g.fillRect(S * 0.36, S * 0.44, S * 0.02, S * 0.02); },
      bush(g, S, r) { for (let i = 0; i < 50; i++) { g.fillStyle = ['#203828', '#2a4830', '#183020'][i % 3]; g.beginPath(); g.arc(S * r.range(0.15, 0.85), S * r.range(0.55, 0.95), S * r.range(0.05, 0.12), 0, TAU); g.fill(); }
        for (let i = 0; i < 8; i++) { g.fillStyle = '#f8e070'; g.beginPath(); g.arc(S * r.range(0.2, 0.8), S * r.range(0.6, 0.9), S * 0.015, 0, TAU); g.fill(); } },
      glyph(g, S, r) { g.fillStyle = '#e8e0cc'; g.fillRect(S * 0.3, 0, S * 0.4, S); g.strokeStyle = '#1a1414'; g.lineWidth = 6;
        for (let k = 0; k < 4; k++) { const y = S * (0.12 + k * 0.22); g.beginPath(); g.moveTo(S * 0.38, y); g.lineTo(S * 0.62, y + r.range(-10, 10)); g.moveTo(S * 0.5, y - 12); g.lineTo(S * 0.5 + r.range(-14, 14), y + 26); g.stroke(); } }
    };

    // ---- a field of billboard sprites (one draw call): sprite(cell, x, y, z, w, h, opts) then build()
    // Lit by up to 6 point lights (positions and colours set each frame) plus an ambient colour; trees sway.
    const MAX_L = 6;
    function spriteField(tex) {
      const items = [];
      const lights = { pos: Array.from({ length: MAX_L }, () => new T.Vector3(0, -999, 0)), col: Array.from({ length: MAX_L }, () => new T.Color(0, 0, 0)) };
      const mat = new T.ShaderMaterial({
        uniforms: { tAtlas: { value: tex }, uTime: { value: 0 }, uAmb: { value: new T.Color(0.25, 0.25, 0.35) }, uLP: { value: lights.pos }, uLC: { value: lights.col },
          fogColor: { value: new T.Color() }, fogNear: { value: 10 }, fogFar: { value: 80 }, uFlip: { value: 0 }, uCam: { value: new T.Vector3() } },
        vertexShader: `attribute vec3 aPos; attribute vec2 aSize; attribute float aCell; attribute float aSway; attribute vec3 aTint; attribute float aGlow; attribute float aBack;
          uniform float uTime, uFlip; uniform vec3 uCam; varying vec2 vUv; varying vec3 vWorld; varying vec3 vTint; varying float vGlow; varying float vFog;
          void main() {
            vec3 to = uCam - aPos; float yaw = atan(to.x, to.z);
            float cell = aCell;
            if (uFlip > 0.5 && aBack >= 0.0 && dot(normalize(vec2(to.x, to.z)), vec2(sin(aSway * 13.0), cos(aSway * 13.0))) < 0.0) cell = aBack;   // seen from behind: another drawing
            vec3 p = vec3(position.x * aSize.x, (position.y + 0.5) * aSize.y, 0.0);
            p.x += sin(uTime * 1.3 + aSway * 6.0) * aSway * p.y * 0.08;
            float c = cos(yaw), s = sin(yaw);
            vec3 w = aPos + vec3(p.x * c, p.y, -p.x * s);
            vWorld = w; vTint = aTint; vGlow = aGlow;
            vUv = (vec2(mod(cell, 4.0), 3.0 - floor(cell / 4.0)) + uv) / 4.0;
            vec4 mv = viewMatrix * vec4(w, 1.0); vFog = -mv.z;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `uniform sampler2D tAtlas; uniform vec3 uAmb; uniform vec3 uLP[${MAX_L}]; uniform vec3 uLC[${MAX_L}]; uniform vec3 fogColor; uniform float fogNear, fogFar;
          varying vec2 vUv; varying vec3 vWorld; varying vec3 vTint; varying float vGlow; varying float vFog;
          void main() {
            vec4 t = texture2D(tAtlas, vUv); if (t.a < 0.45) discard;
            vec3 light = uAmb;
            for (int i = 0; i < ${MAX_L}; i++) { vec3 d = uLP[i] - vWorld; float k = 1.0 / (1.0 + dot(d, d) * 0.08); light += uLC[i] * k; }
            vec3 c = t.rgb * vTint * mix(light, vec3(1.0), vGlow);
            c = mix(c, fogColor, smoothstep(fogNear, fogFar, vFog));
            gl_FragColor = vec4(c, 1.0);
          }`,
        side: T.DoubleSide
      });
      const field = { items, lights, mat, mesh: null,
        add(cell, x, y, z, w, h, o) { o = o || {}; items.push({ cell: typeof cell === 'string' ? CELLS.indexOf(cell) : cell, x, y, z, w, h, sway: o.sway || 0, tint: o.tint || [1, 1, 1], glow: o.glow || 0, back: o.back === undefined ? -1 : (typeof o.back === 'string' ? CELLS.indexOf(o.back) : o.back) }); return items.length - 1; },
        build() {
          const n = items.length, geo = new T.InstancedBufferGeometry();
          const base = new T.PlaneGeometry(1, 1);
          geo.index = base.index; geo.attributes.position = base.attributes.position; geo.attributes.uv = base.attributes.uv;
          const A = (k, size) => { const a = new Float32Array(n * size); geo.setAttribute(k, new T.InstancedBufferAttribute(a, size)); return a; };
          const P = A('aPos', 3), Sz = A('aSize', 2), C = A('aCell', 1), Sw = A('aSway', 1), Tn = A('aTint', 3), G = A('aGlow', 1), B = A('aBack', 1);
          items.forEach((it, i) => { P.set([it.x, it.y, it.z], i * 3); Sz.set([it.w, it.h], i * 2); C[i] = it.cell; Sw[i] = it.sway; Tn.set(it.tint, i * 3); G[i] = it.glow; B[i] = it.back; });
          geo.instanceCount = n;
          const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false;
          field.mesh = mesh; field.geo = geo;
          return mesh;
        },
        move(i, x, y, z) { const a = field.geo.attributes.aPos; a.setXYZ(i, x, y, z); a.needsUpdate = true; items[i].x = x; items[i].y = y; items[i].z = z; },
        setCell(i, cell) { const a = field.geo.attributes.aCell; a.setX(i, typeof cell === 'string' ? CELLS.indexOf(cell) : cell); a.needsUpdate = true; },
        tick(t, fog) { mat.uniforms.uTime.value = t; mat.uniforms.uCam.value.copy(dl.core.camera.position); if (fog) { mat.uniforms.fogColor.value.copy(fog.color); mat.uniforms.fogNear.value = fog.near; mat.uniforms.fogFar.value = fog.far; } }
      };
      return field;
    }

    // ---- glowing particles: Points with size by distance, additive, a colour per particle
    function glowTex() {
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      const t = new T.CanvasTexture(c); return t;
    }
    const GLOW = glowTex();

    // ---- the sky dome: gradient, sun or moon, stars, aurora bands, nebula; follows the camera
    const skyU = { top: { value: new T.Color(0x05040f) }, mid: { value: new T.Color(0x1a1040) }, bot: { value: new T.Color(0x3a2050) }, uTime: { value: 0 },
      moonDir: { value: new T.Vector3(0.3, 0.4, -1).normalize() }, moonCol: { value: new T.Color(0xfff0d0) }, moonSize: { value: 0.03 }, stars: { value: 1 },
      aurora: { value: 0 }, auroraA: { value: new T.Color(0x40ffa0) }, auroraB: { value: new T.Color(0xa040ff) }, nebula: { value: 0 }, below: { value: new T.Color(0x05040a) } };
    const skyMat = new T.ShaderMaterial({ uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false,
      vertexShader: 'varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: `uniform vec3 top, mid, bot, moonDir, moonCol, auroraA, auroraB, below; uniform float uTime, moonSize, stars, aurora, nebula; varying vec3 vDir; ${NOISE}
        void main() { vec3 d = normalize(vDir); float y = d.y;
          vec3 c = y > 0.0 ? mix(mid, top, pow(clamp(y * 1.6, 0.0, 1.0), 0.7)) : mix(mid, below, clamp(-y * 5.0, 0.0, 1.0));
          c = mix(c, bot, exp(-abs(y) * 12.0) * 0.8);
          float az = atan(d.x, d.z);
          if (nebula > 0.0) { float n = dlFbm(vec2(az * 2.0, y * 4.0) + uTime * 0.005, 5); c += vec3(0.6, 0.2, 0.8) * smoothstep(0.45, 0.9, n) * nebula * 0.6 + vec3(0.1, 0.4, 0.6) * smoothstep(0.55, 0.95, dlFbm(vec2(az * 3.0 + 4.0, y * 5.0), 4)) * nebula * 0.5; }
          if (stars > 0.0 && y > -0.05) { vec2 sp = floor(vec2(az * 220.0, y * 220.0)); float s = step(0.994, dlH2(sp)) * stars; c += vec3(s) * (0.5 + 0.5 * sin(uTime * 2.0 + dlH2(sp + 1.0) * 40.0)); }
          if (aurora > 0.0 && y > 0.0) { float band = dlFbm(vec2(az * 3.0, uTime * 0.05), 4); float curtain = smoothstep(0.0, 0.25, y) * smoothstep(0.75, 0.3, y) * smoothstep(0.35, 0.75, dlFbm(vec2(az * 9.0 + band * 3.0, y * 2.0 - uTime * 0.1), 3));
            c += mix(auroraA, auroraB, smoothstep(0.1, 0.6, y)) * curtain * aurora; }
          float md = dot(d, normalize(moonDir)); c += moonCol * smoothstep(1.0 - moonSize, 1.0 - moonSize * 0.8, md) + moonCol * pow(max(md, 0.0), 60.0) * 0.4;
          gl_FragColor = vec4(c, 1.0); }` });
    const sky = new T.Mesh(new T.SphereGeometry(500, 32, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -100;
    dl.core.scene.add(sky);
    dl.core.beforeDraw((dt, t) => { sky.position.copy(dl.core.camera.position); skyU.uTime.value = t; });
    const setSky = (o) => { for (const [k, v] of Object.entries(o)) { if (!skyU[k]) continue; if (skyU[k].value && skyU[k].value.isColor) skyU[k].value.set(v); else if (skyU[k].value && skyU[k].value.isVector3) skyU[k].value.set(v[0], v[1], v[2]).normalize(); else skyU[k].value = v; } sky.visible = o.visible !== false; };

    // A label or a word painted on a canvas texture.
    function textTex(text, o) {
      o = o || {}; const W = o.w || 256, H = o.h || 64, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
      if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); }
      g.font = (o.weight || '600') + ' ' + (o.size || Math.floor(H * 0.6)) + 'px ' + (o.font || 'Georgia, serif'); g.textAlign = 'center'; g.textBaseline = 'middle';
      if (o.glow) { g.shadowColor = o.fg || '#fff'; g.shadowBlur = H * 0.2; }
      g.fillStyle = o.fg || '#fff'; g.fillText(text, W / 2, H / 2, W * 0.95);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    return { NOISE, PALS, palUniforms, CELLS, atlas, spriteField, GLOW, sky, skyU, setSky, textTex, PAINT };
  });
