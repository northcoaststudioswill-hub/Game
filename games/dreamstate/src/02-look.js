
  /* ================================================================ LOOK
     The picture of a late-PS1 / early-PS2 experimental game, made on top of the engine's renderer:
     - a low internal resolution scaled up with hard pixels (the canvas is drawn small and stretched);
     - vertex snapping to that resolution (polygons wobble a little as they move), and a dream warp that bends
       geometry when the dream grows unstable;
     - colour quantised to 15 bits with an ordered dither, a palette hue shift, saturation and an age tint
       (sepia for places "decades older");
     - textures painted in code on small canvases with nearest-neighbour sampling;
     - a painted sky dome (gradients, a low sun or an eye, stars, cloud bands, stripes or checks for the plain).
     All materials share one set of uniforms (U), so a mirror, a mutation or instability changes everything at once. */
  DS.module('look', (ds) => {
    const R = gb.render, renderer = R.renderer, scene = R.scene, camera = R.camera;
    renderer.shadowMap.enabled = false;
    R.sun.castShadow = false;
    camera.far = 420; camera.near = 0.12; camera.fov = 66; camera.updateProjectionMatrix();
    const U = {
      dsTime: { value: 0 }, dsSnap: { value: new T.Vector2(160, 120) }, dsWarp: { value: 0 }, dsHue: { value: 0 },
      dsSat: { value: 1 }, dsTint: { value: new T.Vector4(1, 0.82, 0.6, 0) }, dsBright: { value: 1 }
    };
    const LOOK = { res: Number(QS.get('res')) || 300, snap: 0.5, hueTarget: 0, satTarget: 1, warpTarget: 0, ageTarget: 0, brightTarget: 1 };

    // ---- the low resolution: the drawing buffer is ~LOOK.res pixels tall, stretched with hard edges
    function applyRes() {
      const h = window.innerHeight || 600;
      const pr = clamp(LOOK.res / h, 0.12, 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(window.innerWidth, h, false);
      // a phone held upright sees too little sideways at the same vertical angle: open the view up
      const aspect = window.innerWidth / h;
      camera.fov = aspect < 1 ? lerp(84, 66, clamp(aspect, 0.4, 1) * 1.6 - 0.6) : 66; camera.aspect = aspect; camera.updateProjectionMatrix();
      const buf = renderer.getDrawingBufferSize(new T.Vector2());
      U.dsSnap.value.set(buf.x * LOOK.snap, buf.y * LOOK.snap);
    }
    R.canvas.style.imageRendering = 'pixelated';
    window.addEventListener('resize', () => setTimeout(applyRes, 0));
    applyRes();

    // ---- the material patch
    const VERT_HEAD = 'uniform float dsTime; uniform vec2 dsSnap; uniform float dsWarp;\n';
    const FRAG_HEAD = 'uniform float dsHue; uniform float dsSat; uniform vec4 dsTint; uniform float dsBright;\n' +
      'const float DS_BY[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);\n';
    const WARP = `#include <begin_vertex>
      if (dsWarp > 0.0) { vec4 dsW = modelMatrix * vec4(transformed, 1.0);
        transformed += vec3(sin(dsTime * 1.3 + dsW.z * 0.31 + dsW.y * 0.2), sin(dsTime * 0.8 + dsW.x * 0.23) * 0.6, cos(dsTime * 1.1 + dsW.x * 0.27 + dsW.y * 0.15)) * dsWarp * (0.25 + 0.04 * length(dsW.xz - cameraPosition.xz)); }`;
    const SNAP = `#include <project_vertex>
      gl_Position.xy = floor(gl_Position.xy / gl_Position.w * dsSnap + 0.5) / dsSnap * gl_Position.w;`;
    const GRADE = `#include <dithering_fragment>
      { vec3 c = gl_FragColor.rgb * dsBright;
        float Y = dot(c, vec3(0.299, 0.587, 0.114)), I = dot(c, vec3(0.596, -0.274, -0.322)), Q = dot(c, vec3(0.211, -0.523, 0.312));
        float h = atan(Q, I + 1e-6) + dsHue, ch = sqrt(I * I + Q * Q) * dsSat;
        I = ch * cos(h); Q = ch * sin(h);
        c = vec3(Y + 0.956 * I + 0.621 * Q, Y - 0.272 * I - 0.647 * Q, Y - 1.106 * I + 1.703 * Q);
        c = mix(c, dsTint.rgb * Y * 1.25, dsTint.a);
        int bi = int(mod(gl_FragCoord.y, 4.0)) * 4 + int(mod(gl_FragCoord.x, 4.0));
        c = floor(clamp(c, 0.0, 1.0) * 31.0 + DS_BY[bi] / 16.0) / 31.0;
        gl_FragColor.rgb = c; }`;
    function patch(m, opts) {
      opts = opts || {};
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = VERT_HEAD + sh.vertexShader.replace('#include <begin_vertex>', opts.noWarp ? '#include <begin_vertex>' : WARP).replace('#include <project_vertex>', SNAP);
        sh.fragmentShader = FRAG_HEAD + sh.fragmentShader.replace('#include <dithering_fragment>', GRADE);
      };
      m.customProgramCacheKey = () => 'ds-psx' + (opts.noWarp ? '-nw' : '');
      return m;
    }
    const MATS = new Map();
    // A material: lit (Lambert, the vertex-lit look) or glowing (unlit). key caches it.
    function mat(map, color, o) {
      o = o || {};
      const key = (map ? map.uuid : '-') + '|' + (color === undefined ? '' : color) + '|' + JSON.stringify(o);
      if (MATS.has(key)) return MATS.get(key);
      const p = { map: map || null, color: color === undefined ? 0xffffff : color, side: o.double ? T.DoubleSide : o.back ? T.BackSide : T.FrontSide, fog: o.fog !== false };
      if (o.transparent) { p.transparent = true; p.opacity = o.opacity === undefined ? 1 : o.opacity; p.depthWrite = !!o.depthWrite; }
      if (o.alphaTest) p.alphaTest = o.alphaTest;
      if (o.vertexColors) p.vertexColors = true;
      let m;
      if (o.glow) m = new T.MeshBasicMaterial(p);
      else { m = new T.MeshLambertMaterial(p); if (o.emissive) { m.emissive = new T.Color(o.emissive); m.emissiveIntensity = o.emissiveIntensity || 1; if (map && o.emissiveMap !== false) m.emissiveMap = map; } }
      patch(m, o);
      m.userData.tile = o.tile || (map && map.userData.tile) || 2;
      MATS.set(key, m);
      return m;
    }

    // ---- painted textures
    const TEX = new Map();
    const hex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);
    const shade = (c, k) => {   // lighten (k > 0) or darken (k < 0) a 0xRRGGBB colour
      let r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
      if (k > 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; } else { r *= 1 + k; g *= 1 + k; b *= 1 + k; }
      return hex((Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b));
    };
    function noise(g, S, r, c, amount, size) {
      size = size || 1;
      for (let i = 0; i < S * S * amount / (size * size); i++) {
        g.fillStyle = shade(c, r.range(-0.18, 0.14));
        g.fillRect(Math.floor(r() * S), Math.floor(r() * S), size, size);
      }
    }
    const PAINT = {
      siding(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.25);
        for (let y = 0; y < S; y += 8) { g.fillStyle = shade(o.c, -0.22); g.fillRect(0, y + 7, S, 1); g.fillStyle = shade(o.c, 0.12); g.fillRect(0, y, S, 1); } },
      brick(g, S, r, o) { g.fillStyle = hex(o.m || 0xb8b0a4); g.fillRect(0, 0, S, S);
        for (let y = 0, row = 0; y < S; y += 8, row++) for (let x = (row % 2) * -8; x < S; x += 16) { g.fillStyle = shade(o.c, r.range(-0.2, 0.1)); g.fillRect(x + 1, y + 1, 14, 6); } },
      shingle(g, S, r, o) { g.fillStyle = shade(o.c, -0.3); g.fillRect(0, 0, S, S);
        for (let y = 0, row = 0; y < S; y += 8, row++) for (let x = (row % 2) * -4; x < S; x += 8) { g.fillStyle = shade(o.c, r.range(-0.15, 0.1)); g.fillRect(x, y, 7, 7); g.fillStyle = shade(o.c, -0.35); g.fillRect(x, y + 6, 7, 1); } },
      asphalt(g, S, r, o) { g.fillStyle = hex(o.c || 0x45464d); g.fillRect(0, 0, S, S); noise(g, S, r, o.c || 0x45464d, 0.6);
        for (let i = 0; i < 3; i++) { g.strokeStyle = shade(o.c || 0x45464d, -0.35); g.beginPath(); let x = r() * S, y = r() * S; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += r.range(-9, 9); y += r.range(-9, 9); g.lineTo(x, y); } g.stroke(); } },
      concrete(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.5);
        for (let i = 0; i < 4; i++) { g.globalAlpha = 0.12; g.fillStyle = shade(o.c, -0.4); g.beginPath(); g.arc(r() * S, r() * S, r.range(4, 14), 0, TAU); g.fill(); g.globalAlpha = 1; }
        if (o.seams) { g.fillStyle = shade(o.c, -0.3); g.fillRect(0, 0, S, 1); g.fillRect(0, 0, 1, S); } },
      stucco(g, S, r, o) { PAINT.concrete(g, S, r, o); g.globalAlpha = 0.16;
        for (let i = 0; i < 9; i++) { g.fillStyle = shade(o.c, -0.5); g.fillRect(Math.floor(r() * S), Math.floor(r() * S * 0.4), 1 + Math.floor(r() * 2), Math.floor(r.range(10, 40))); } g.globalAlpha = 1; },
      grass(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S);
        for (let i = 0; i < S * 5; i++) { g.fillStyle = shade(o.c, r.range(-0.3, 0.2)); g.fillRect(Math.floor(r() * S), Math.floor(r() * S), 1, 2 + Math.floor(r() * 2)); } },
      sand(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.9); },
      check(g, S, r, o) { const n = o.n || 2, s = S / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = hex((x + y) % 2 ? o.a : o.b); g.fillRect(x * s, y * s, s, s); } noise(g, S, r, o.a, 0.04); },
      tile(g, S, r, o) { const n = o.n || 4, s = S / n; g.fillStyle = hex(o.g || 0x8a8a8a); g.fillRect(0, 0, S, S);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = o.alt && (x + y) % 2 ? o.alt : o.c; g.fillStyle = shade(c, r.range(-0.05, 0.05)); g.fillRect(x * s + 1, y * s + 1, s - 1, s - 1); } },
      carpet(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.8);
        g.fillStyle = hex(o.p || shade(o.c, 0.25)); for (let y = 4; y < S; y += 16) for (let x = 4 + (y % 32 ? 8 : 0); x < S; x += 16) { g.fillRect(x, y, 3, 3); g.fillRect(x + 1, y - 1, 1, 5); g.fillRect(x - 1, y + 1, 5, 1); } },
      wallpaper(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.1);
        const p = typeof o.p === 'number' ? hex(o.p) : o.p || shade(o.c, -0.2); g.fillStyle = p; g.strokeStyle = p;
        if (o.motif === 'stripes') for (let x = 0; x < S; x += 16) g.fillRect(x, 0, 5, S);
        else if (o.motif === 'stars') for (let i = 0; i < 9; i++) { const x = (i % 3) * S / 3 + S / 6 + ((i / 3 | 0) % 2) * 8, y = (i / 3 | 0) * S / 3 + S / 6; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? 2 : 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
        else if (o.motif === 'diamonds') for (let y = 0; y < S; y += 16) for (let x = 0; x < S; x += 16) { g.beginPath(); g.moveTo(x + 8, y + 2); g.lineTo(x + 14, y + 8); g.lineTo(x + 8, y + 14); g.lineTo(x + 2, y + 8); g.closePath(); g.stroke(); }
        else for (let i = 0; i < 6; i++) { const x = r() * S, y = r() * S; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 3, y + Math.sin(k * 1.26) * 3, 2, 0, TAU); g.fill(); } } },
      wood(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S);
        for (let x = 0; x < S; x += 2) { g.fillStyle = shade(o.c, Math.sin(x * 0.4 + r() * 2) * 0.12 - 0.05); g.fillRect(x, 0, 1, S); }
        if (o.planks) for (let x = 0; x < S; x += S / 4) { g.fillStyle = shade(o.c, -0.4); g.fillRect(x, 0, 1, S); g.fillRect(x, (x * 7) % S, S / 4, 1); } },
      plaster(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.15, 2); },
      metal(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); for (let y = 0; y < S; y++) { g.fillStyle = shade(o.c, r.range(-0.1, 0.1)); g.fillRect(0, y, S, 1); }
        if (o.rivets) { g.fillStyle = shade(o.c, -0.4); for (let y = 4; y < S; y += 16) { g.fillRect(3, y, 2, 2); g.fillRect(S - 5, y, 2, 2); } } },
      window(g, S, r, o) { const fr = hex(o.frame || 0xf2efe6); g.fillStyle = fr; g.fillRect(0, 0, S, S);
        const gc = o.lit ? (o.glass || 0xffd27a) : (o.glass || 0x2a3348);
        const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, shade(gc, o.lit ? 0.25 : 0.2)); gr.addColorStop(1, shade(gc, o.lit ? -0.1 : -0.3));
        g.fillStyle = gr; g.fillRect(5, 5, S - 10, S - 10);
        if (o.curtain) { g.fillStyle = hex(o.curtain); g.fillRect(5, 5, S * 0.22, S - 10); g.fillRect(S - 5 - S * 0.22, 5, S * 0.22, S - 10); }
        if (o.figure) { g.fillStyle = 'rgba(20,15,25,.85)'; g.beginPath(); g.arc(S * 0.55, S * 0.42, S * 0.07, 0, TAU); g.fill(); g.fillRect(S * 0.47, S * 0.5, S * 0.16, S * 0.45); }
        g.fillStyle = fr; g.fillRect(S / 2 - 2, 0, 4, S); g.fillRect(0, S / 2 - 2, S, 4);
        if (!o.lit) { g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(8, S - 12); g.lineTo(S / 2 - 6, 8); g.lineTo(S / 2 - 2, 8); g.lineTo(12, S - 12); g.fill(); } },
      door(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.1);
        g.strokeStyle = shade(o.c, -0.3); g.lineWidth = 2; g.strokeRect(S * 0.18, S * 0.08, S * 0.64, S * 0.36); g.strokeRect(S * 0.18, S * 0.52, S * 0.64, S * 0.4);
        if (o.glass) { g.fillStyle = hex(o.glass); g.fillRect(S * 0.24, S * 0.12, S * 0.52, S * 0.28); }
        g.fillStyle = hex(o.knob || 0xd8c070); g.beginPath(); g.arc(S * 0.78, S * 0.5, S * 0.045, 0, TAU); g.fill(); },
      leaves(g, S, r, o) { g.fillStyle = shade(o.c, -0.25); g.fillRect(0, 0, S, S);
        for (let i = 0; i < 70; i++) { g.fillStyle = shade(o.c, r.range(-0.25, 0.25)); g.beginPath(); g.arc(r() * S, r() * S, r.range(2, 6), 0, TAU); g.fill(); } },
      bark(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); for (let x = 0; x < S; x += 3) { g.fillStyle = shade(o.c, r.range(-0.3, 0.1)); g.fillRect(x, 0, 2, S); } },
      water(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S);
        for (let i = 0; i < 40; i++) { g.fillStyle = shade(o.c, r.range(0.05, 0.35)); g.fillRect(Math.floor(r() * S), Math.floor(r() * S), Math.floor(r.range(3, 10)), 1); } },
      stripes(g, S, r, o) { const n = o.n || 4; for (let i = 0; i < n; i++) { g.fillStyle = hex(i % 2 ? o.a : o.b); if (o.v) g.fillRect(i * S / n, 0, S / n, S); else g.fillRect(0, i * S / n, S, S / n); } },
      noise(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, o.k || 0.5); },
      tatami(g, S, r, o) { g.fillStyle = hex(o.c || 0xb9b07a); g.fillRect(0, 0, S, S); for (let y = 0; y < S; y += 2) { g.fillStyle = shade(o.c || 0xb9b07a, r.range(-0.12, 0.08)); g.fillRect(0, y, S, 1); }
        g.fillStyle = '#2e3a2a'; g.fillRect(0, 0, S, 4); g.fillRect(0, S - 4, S, 4); },
      fabric(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); g.globalAlpha = 0.35; g.fillStyle = hex(o.p || 0xffffff);
        for (let x = 0; x < S; x += 16) g.fillRect(x, 0, 4, S); for (let y = 0; y < S; y += 16) g.fillRect(0, y, S, 4); g.globalAlpha = 1; },
      blob(g, S, r, o) { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, o.inner || 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); },
      glowdot(g, S, r, o) { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, hex(o.c)); gr.addColorStop(0.35, hex(o.c) + '88'); gr.addColorStop(1, hex(o.c) + '00'); g.fillStyle = gr; g.fillRect(0, 0, S, S); },
      cloud(g, S, r, o) { g.clearRect(0, 0, S, S); for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(255,255,255,' + r.range(0.15, 0.4) + ')'; g.beginPath(); g.ellipse(S * r.range(0.2, 0.8), S * r.range(0.4, 0.65), S * r.range(0.08, 0.2), S * r.range(0.05, 0.12), 0, 0, TAU); g.fill(); } },
      tree(g, S, r, o) {   // a painted tree on a transparent card (distant trees, palms)
        g.clearRect(0, 0, S, S); g.fillStyle = hex(o.trunk || 0x4a3626); g.fillRect(S * 0.46, S * 0.5, S * 0.08, S * 0.5);
        for (let i = 0; i < 26; i++) { g.fillStyle = shade(o.c, r.range(-0.3, 0.2)); g.beginPath(); g.arc(S * (0.5 + r.range(-0.3, 0.3)), S * (0.35 + r.range(-0.25, 0.2)), S * r.range(0.07, 0.15), 0, TAU); g.fill(); } },
      palm(g, S, r, o) { g.clearRect(0, 0, S, S); g.strokeStyle = hex(o.trunk || 0x8a6a48); g.lineWidth = S * 0.05; g.beginPath(); g.moveTo(S * 0.5, S); g.quadraticCurveTo(S * 0.42, S * 0.6, S * 0.52, S * 0.25); g.stroke();
        g.strokeStyle = hex(o.c); g.lineWidth = S * 0.04; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.45; g.beginPath(); g.moveTo(S * 0.52, S * 0.25); g.quadraticCurveTo(S * 0.52 + Math.cos(a) * S * 0.25, S * 0.12 + Math.sin(a) * S * 0.1, S * 0.52 + Math.cos(a) * S * 0.42, S * 0.3 + Math.abs(Math.cos(a)) * S * 0.18); g.stroke(); } },
      static(g, S, r, o) { for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) { const v = Math.floor(r() * 255); g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(x, y, 2, 2); } }
    };
    function canvasTex(S, draw, o) {
      const c = document.createElement('canvas'); c.width = c.height = S;
      const g = c.getContext('2d');
      draw(g, S);
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.magFilter = T.NearestFilter; t.minFilter = o && o.smooth ? T.LinearMipmapLinearFilter : T.NearestMipmapNearestFilter;
      t.colorSpace = T.SRGBColorSpace;
      t.userData.canvas = c; t.userData.tile = (o && o.tile) || 2;
      return t;
    }
    // tex('siding', { c: 0xa8d0c0 }, { size: 64, tile: 2 }) -> a cached texture; tile = metres per repeat.
    function tex(kind, o, opts) {
      o = o || {}; opts = opts || {};
      const key = kind + JSON.stringify(o) + (opts.size || 64);
      if (TEX.has(key)) return TEX.get(key);
      const r = rngOf('tex', key);
      const t = canvasTex(opts.size || 64, (g, S) => PAINT[kind](g, S, r, o), opts);
      t.userData.tile = opts.tile || { brick: 2, siding: 2, shingle: 2, check: 2, tile: 2, carpet: 2, grass: 4, sand: 4, asphalt: 4, concrete: 3, stucco: 3 }[kind] || 2;
      if (['tree', 'palm', 'cloud', 'blob', 'glowdot'].includes(kind)) { t.wrapS = t.wrapT = T.ClampToEdgeWrapping; }
      TEX.set(key, t);
      return t;
    }
    // A sign, a poster or a label: text painted on a card.
    function textTex(text, o) {
      o = o || {};
      const key = 'text|' + text + JSON.stringify(o);
      if (TEX.has(key)) return TEX.get(key);
      const W = o.w || 256, H = o.h || 64;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
      g.fillStyle = o.bg === undefined ? '#1a1a2a' : typeof o.bg === 'number' ? hex(o.bg) : o.bg; g.fillRect(0, 0, W, H);
      if (o.border) { g.strokeStyle = typeof o.border === 'number' ? hex(o.border) : o.border; g.lineWidth = Math.max(2, H * 0.06); g.strokeRect(g.lineWidth, g.lineWidth, W - g.lineWidth * 2, H - g.lineWidth * 2); }
      const lines = String(text).split('\n');
      const size = o.size || Math.floor(H / (lines.length + 0.6));
      g.font = (o.weight || 'bold') + ' ' + size + 'px ' + (o.font || '"Trebuchet MS", "Arial Rounded MT Bold", sans-serif');
      g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach((ln, i) => {
        const y = H / 2 + (i - (lines.length - 1) / 2) * size * 1.05;
        if (o.glow) { g.shadowColor = typeof o.fg === 'number' ? hex(o.fg) : (o.fg || '#fff'); g.shadowBlur = size * 0.35; }
        g.fillStyle = typeof o.fg === 'number' ? hex(o.fg) : (o.fg || '#f4efe4');
        g.fillText(ln, W / 2, y, W * 0.92);
      });
      const t = new T.CanvasTexture(c);
      t.magFilter = T.NearestFilter; t.minFilter = T.LinearFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace;
      TEX.set(key, t);
      return t;
    }
    // A texture whose canvas is redrawn as it plays (TV static, a channel showing another place).
    function liveTex(S, drawFrame, fps) {
      const t = canvasTex(S, () => {}, { smooth: false });
      t.minFilter = T.NearestFilter; t.generateMipmaps = false;
      const g = t.userData.canvas.getContext('2d'); let acc = 0;
      t.userData.tick = (dt) => { acc += dt; if (acc < 1 / (fps || 12)) return; acc = 0; drawFrame(g, S); t.needsUpdate = true; };
      drawFrame(g, S); t.needsUpdate = true;
      LIVE.add(t);
      return t;
    }
    const LIVE = new Set();
    const staticFrame = (g, S) => { const im = g.createImageData(S, S); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = v * 0.9; im.data[i + 1] = v; im.data[i + 2] = v * 1.05; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); };

    // ---- the sky dome
    const skyU = {
      top: { value: new T.Color(0x2b2050) }, mid: { value: new T.Color(0xe7859a) }, bot: { value: new T.Color(0xf6b57c) },
      ground: { value: new T.Color(0x3a2b3a) }, sunDir: { value: new T.Vector3(0.2, 0.08, -1).normalize() }, sunCol: { value: new T.Color(0xffd9a0) },
      sunSize: { value: 0.06 }, sunKind: { value: 0 }, stars: { value: 0 }, clouds: { value: 0.4 }, cloudCol: { value: new T.Color(0xffc0b0) },
      pattern: { value: 0 }, patA: { value: new T.Color(0xffffff) }, patB: { value: new T.Color(0x000000) }, horizon: { value: 0.5 },
      time: U.dsTime, hue: U.dsHue, sat: U.dsSat, tint: U.dsTint, eyeLook: { value: new T.Vector3(0, 0, 1) }, bright: U.dsBright
    };
    const skyMat = new T.ShaderMaterial({
      uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: `varying vec3 vDir; void main() { vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
      fragmentShader: `uniform vec3 top, mid, bot, ground, sunDir, sunCol, cloudCol, patA, patB, eyeLook; uniform float sunSize, sunKind, stars, clouds, pattern, horizon, time, hue, sat, bright; uniform vec4 tint;
        varying vec3 vDir;
        float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
        const float BY[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
        void main() {
          vec3 d = normalize(vDir); float y = d.y;
          vec3 c = y > 0.0 ? mix(mid, top, pow(clamp(y / max(horizon, 0.05), 0.0, 1.0), 0.8)) : mix(mid, ground, clamp(-y * 4.0, 0.0, 1.0));
          c = mix(c, bot, exp(-abs(y) * 14.0) * 0.85);
          float az = atan(d.x, d.z);
          if (pattern > 0.5 && pattern < 1.5) { float s = step(0.5, fract(y * 9.0 + time * 0.02)); c = mix(c, mix(patA, patB, s), 0.55 * smoothstep(0.02, 0.2, y)); }
          if (pattern > 1.5 && pattern < 2.5) { float s = step(0.5, fract(az * 6.0 / 6.2832 * 4.0)) == step(0.5, fract(y * 6.0)) ? 1.0 : 0.0; c = mix(c, mix(patA, patB, s), 0.45 * smoothstep(0.0, 0.3, y)); }
          if (pattern > 2.5) { float s = step(0.5, fract(az * 3.0 / 3.1416 + log(max(1.0 - y, 0.01)) * 3.0 - time * 0.05)); c = mix(c, mix(patA, patB, s), 0.5 * smoothstep(0.05, 0.4, y)); }
          if (clouds > 0.0 && y > -0.02) {
            vec2 cp = vec2(az * 3.0 + time * 0.004, y * 14.0);
            float n = vnoise(cp * vec2(2.0, 1.0)) * 0.6 + vnoise(cp * vec2(5.0, 2.0)) * 0.4;
            float band = smoothstep(0.55 - clouds * 0.25, 0.85, n) * smoothstep(0.0, 0.08, y) * (1.0 - smoothstep(0.3, 0.7, y));
            c = mix(c, cloudCol, band * 0.85);
          }
          if (stars > 0.0 && y > 0.0) { vec2 sp = floor(vec2(az * 140.0, y * 140.0)); float s = step(0.996, h21(sp)) * stars * smoothstep(0.0, 0.25, y); c += vec3(s) * (0.6 + 0.4 * sin(time * 3.0 + h21(sp + 3.0) * 30.0)); }
          float sd = dot(d, normalize(sunDir));
          if (sunKind < 2.5) {
            float disc = smoothstep(1.0 - sunSize * 0.03, 1.0 - sunSize * 0.024, sd);
            c += sunCol * pow(max(sd, 0.0), 24.0) * 0.45;
            if (sunKind < 0.5) c = mix(c, sunCol, disc);
            if (sunKind > 0.5 && sunKind < 1.5) {   // an eye: white, an iris that follows eyeLook
              vec3 e1 = normalize(cross(normalize(sunDir), vec3(0, 1, 0))), e2 = cross(e1, normalize(sunDir));
              vec2 q = vec2(dot(d, e1), dot(d, e2)) / (sunSize * 0.34);
              float lid = step(length(q * vec2(0.7, 1.6)), 1.0) * step(0.0, sd);
              vec2 look = vec2(dot(eyeLook, e1), dot(eyeLook, e2)) * 0.45;
              float iris = step(length(q - look), 0.48), pupil = step(length(q - look), 0.2);
              c = mix(c, vec3(0.95, 0.93, 0.88), lid); c = mix(c, sunCol * 0.7, lid * iris); c = mix(c, vec3(0.05), lid * pupil);
            }
            if (sunKind > 1.5) { float ring = smoothstep(0.02, 0.0, abs(acos(clamp(sd, -1.0, 1.0)) - sunSize * 0.35)); c = mix(c, sunCol, ring); }
          }
          float Y = dot(c, vec3(0.299, 0.587, 0.114)), I = dot(c, vec3(0.596, -0.274, -0.322)), Q = dot(c, vec3(0.211, -0.523, 0.312));
          float hh = atan(Q, I + 1e-6) + hue, ch = sqrt(I * I + Q * Q) * sat; I = ch * cos(hh); Q = ch * sin(hh);
          c = vec3(Y + 0.956 * I + 0.621 * Q, Y - 0.272 * I - 0.647 * Q, Y - 1.106 * I + 1.703 * Q);
          c = mix(c, tint.rgb * Y * 1.25, tint.a) * bright;
          int bi = int(mod(gl_FragCoord.y, 4.0)) * 4 + int(mod(gl_FragCoord.x, 4.0));
          c = floor(clamp(c, 0.0, 1.0) * 31.0 + BY[bi] / 16.0) / 31.0;
          gl_FragColor = vec4(c, 1.0);
        }`
    });
    const skyMesh = new T.Mesh(new T.SphereGeometry(380, 32, 16), skyMat);
    skyMesh.renderOrder = -10; skyMesh.frustumCulled = false; skyMesh.userData.noBatch = true;
    scene.add(skyMesh);

    const toCol = (c) => c instanceof T.Color ? c : new T.Color(c);
    // setSky({ top, mid, bot, ground, sun: [azimuthDeg, elevationDeg], sunCol, sunSize, sunKind, stars, clouds, cloudCol, pattern, patA, patB, horizon, fog: [color, near, far], hemi: [sky, ground, k], light: [color, k] })
    function setSky(s) {
      for (const k of ['top', 'mid', 'bot', 'ground', 'sunCol', 'cloudCol', 'patA', 'patB']) if (s[k] !== undefined) skyU[k].value.copy(toCol(s[k]));
      for (const k of ['sunSize', 'stars', 'clouds', 'pattern', 'horizon']) if (s[k] !== undefined) skyU[k].value = s[k];
      if (s.sunKind !== undefined) skyU.sunKind.value = { disc: 0, eye: 1, ring: 2, none: 3 }[s.sunKind] !== undefined ? { disc: 0, eye: 1, ring: 2, none: 3 }[s.sunKind] : s.sunKind;
      if (s.sun) {
        const az = s.sun[0] * Math.PI / 180, el = s.sun[1] * Math.PI / 180;
        skyU.sunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
        R.sun.position.copy(skyU.sunDir.value).multiplyScalar(50); R.sun.target.position.set(0, 0, 0);
      }
      if (s.fog) { R.sky.fog.color.copy(toCol(s.fog[0])); R.sky.fog.near = s.fog[1]; R.sky.fog.far = s.fog[2]; R.sky.air.copy(toCol(s.fog[0])); }
      if (s.hemi) { R.hemi.color.copy(toCol(s.hemi[0])); R.hemi.groundColor.copy(toCol(s.hemi[1])); R.hemi.intensity = s.hemi[2]; }
      if (s.light) { R.sun.color.copy(toCol(s.light[0])); R.sun.intensity = s.light[1]; }
    }
    // The engine's camera phase moves the sun toward what it follows; the dream's sun keeps its own direction.
    const sunFix = () => { R.sun.position.copy(camera.position).addScaledVector(skyU.sunDir.value, 50); R.sun.target.position.copy(camera.position); };

    // ---- per-frame: uniforms ease toward their targets; the sky follows the camera
    gb.phase('camera', (dt, t) => {
      U.dsTime.value = t;
      U.dsHue.value = damp(U.dsHue.value, LOOK.hueTarget, 0.8, dt);
      U.dsSat.value = damp(U.dsSat.value, LOOK.satTarget, 0.8, dt);
      U.dsWarp.value = damp(U.dsWarp.value, LOOK.warpTarget, 0.6, dt);
      U.dsTint.value.w = damp(U.dsTint.value.w, LOOK.ageTarget, 0.8, dt);
      U.dsBright.value = damp(U.dsBright.value, LOOK.brightTarget, 1.5, dt);
      for (const tx of LIVE) tx.userData.tick(dt);
    });
    gb.render.beforeDraw(() => { skyMesh.position.copy(camera.position); sunFix(); });

    return { U, LOOK, applyRes, mat, tex, textTex, liveTex, staticFrame, canvasTex, PAINT, hex, shade, setSky, skyU, skyMesh, patch,
      dropLive: (t) => LIVE.delete(t),
      // Set at once (no easing): used when a new place appears behind a transition.
      snapGrade: () => { U.dsHue.value = LOOK.hueTarget; U.dsSat.value = LOOK.satTarget; U.dsWarp.value = LOOK.warpTarget; U.dsTint.value.w = LOOK.ageTarget; U.dsBright.value = LOOK.brightTarget; } };
  });
