/* POST: screen looks drawn over the whole picture with one shader (no cost until a game asks for one).
   Game file: "post": { "look": "film" } or any values: { "grain": 0.06, "vignette": 0.5, "chroma": 0.002, "bloom": 0.3,
   "poster": 0, "dither": 0, "scan": 0, "edge": 0, "hue": 0, "sat": 1, "contrast": 1, "bright": 1, "tint": "#ffd8a0",
   "tintK": 0, "shafts": 0, "warp": 0, "swirl": 0, "kaleido": 0, "mirror": 0, "feedback": 0, "ghost": 0, "invert": 0, "lines": 0, "tear": 0 }. "tear" tears the picture into sliding bands (a broken signal).
   "lines" draws the scene that many pixels tall with hard pixels (240 = old console, 0 = full sharpness).
   Looks: film, noir, retro (low-res, 15-bit dither), vhs, dream, trippy, comic (ink edges, flat colour), sunset, cold,
   night (city grade), sepia, glitch (torn bands, split colour, dropped blocks), sketch (pencil hatching on paper), clean (off). Values ease toward their targets, so changes are smooth.
   Kit: post(values, secs) eases to values; postLook(name, secs); postNow(values); postFlash(colour, secs);
   postTransition('flash' | 'fade' | 'static' | 'melt' | 'swirl' | 'glitch', secs, then) plays a short wipe and calls then in the middle;
   postGlitch(secs, strength) a short burst of broken signal; postImpact(secs) an inverted two-tone ink frame for a big hit; postOff(); postState(). Events: postLook (name). */
GB.module('post', { needs: ['render'] }, (gb) => {
  const { renderer, scene, camera } = gb.render;
  const BASE = { feedback: 0, chroma: 0, kaleido: 0, warp: 0, grain: 0, vignette: 0, scan: 0, poster: 0, dither: 0, hue: 0, sat: 1, mirror: 0, invert: 0,
    flash: 0, bloom: 0, edge: 0, swirl: 0, ghost: 0, contrast: 1, bright: 1, tintK: 0, tear: 0, sketch: 0, impact: 0, shafts: 0 };
  const LOOKS = {
    clean: {},
    film: { grain: 0.07, vignette: 0.55, chroma: 0.0015, bloom: 0.25, contrast: 1.06, sat: 0.92, tint: '#ffe6c4', tintK: 0.12 },
    noir: { grain: 0.09, vignette: 0.7, sat: 0, contrast: 1.35, bloom: 0.2 },
    sepia: { grain: 0.06, vignette: 0.6, sat: 0, tint: '#d9b380', tintK: 0.85, contrast: 1.05 },
    retro: { lines: 240, dither: 31, vignette: 0.25, sat: 1.1 },
    vhs: { lines: 300, chroma: 0.006, scan: 0.25, grain: 0.1, warp: 0.002, sat: 1.25, vignette: 0.4, bloom: 0.3 },
    dream: { bloom: 0.8, feedback: 0.55, chroma: 0.003, sat: 1.2, vignette: 0.5, warp: 0.004, tint: '#ffd0ff', tintK: 0.15 },
    trippy: { feedback: 0.8, chroma: 0.008, warp: 0.012, hue: 0.6, sat: 1.6, swirl: 0.4, bloom: 0.5 },
    comic: { edge: 0.55, poster: 5, sat: 1.35, contrast: 1.1 },
    sunset: { tint: '#ff9a5a', tintK: 0.28, bloom: 0.45, vignette: 0.45, sat: 1.15 },
    cold: { tint: '#9ec8ff', tintK: 0.25, sat: 0.8, contrast: 1.08, vignette: 0.4 },
    night: { tint: '#7fa8ff', tintK: 0.2, bloom: 0.6, chroma: 0.002, contrast: 1.15, sat: 1.25, vignette: 0.5, grain: 0.04 },
    glitch: { tear: 0.35, chroma: 0.004, scan: 0.12, grain: 0.06, contrast: 1.1 },
    sketch: { sketch: 1, vignette: 0.25 }
  };
  const F = Object.assign({ tint: new T.Color(1, 1, 1), flashCol: new T.Color(1, 1, 1), lines: 0 }, BASE), FT = {};
  const ST = { on: false, look: null, lines: 0 };
  const mkRT = (w, h) => new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType });
  let rtScene = null, rtA = null, rtB = null, W = 2, H = 2;
  const U = { uSun: { value: new T.Vector3(0.5, 0.8, 0) }, uSky: { value: new T.Color() }, tScene: { value: null }, tPrev: { value: null }, uRes: { value: new T.Vector2(2, 2) }, uTime: { value: 0 }, uFlashCol: { value: new T.Color() }, uTint: { value: new T.Color() } };
  for (const k of Object.keys(BASE)) U['u' + k[0].toUpperCase() + k.slice(1)] = { value: 0 };
  const postMat = new T.ShaderMaterial({
    uniforms: U, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `precision highp float;
      uniform sampler2D tScene, tPrev; uniform vec2 uRes; uniform float uTime, uFeedback, uChroma, uKaleido, uWarp, uGrain, uVignette, uScan, uPoster, uDither,
        uHue, uSat, uMirror, uInvert, uFlash, uBloom, uEdge, uSwirl, uGhost, uContrast, uBright, uTintK, uTear, uSketch, uImpact, uShafts; uniform vec3 uSun, uSky; uniform vec3 uFlashCol, uTint; varying vec2 vUv;
      vec3 tx(vec2 p) { return pow(max(texture2D(tScene, p).rgb, 0.0), vec3(0.4545)); }   // the scene target holds linear colour: to screen colour
      float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      float bayer(vec2 p) { vec2 q = mod(floor(p), 4.0); int i = int(q.x + q.y * 4.0);
        float m[16]; m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;
        for (int k = 0; k < 16; k++) if (k == i) return m[k] / 16.0 - 0.47; return 0.0; }
      vec3 hueRot(vec3 c, float a) { float Y = dot(c, vec3(.299, .587, .114)), I = dot(c, vec3(.596, -.274, -.322)), Q = dot(c, vec3(.211, -.523, .312));
        float h = atan(Q, I + 1e-6) + a, ch = sqrt(I * I + Q * Q) * uSat; I = ch * cos(h); Q = ch * sin(h);
        return vec3(Y + .956 * I + .621 * Q, Y - .272 * I - .647 * Q, Y - 1.106 * I + 1.703 * Q); }
      void main() {
        vec2 uv = vUv;
        if (uMirror > 0.5) uv.x = uv.x < 0.5 ? uv.x : 1.0 - uv.x;
        if (uKaleido > 0.5) { vec2 p = uv - 0.5; p.x *= uRes.x / uRes.y; float a = atan(p.y, p.x), r = length(p), seg = 6.2832 / uKaleido;
          a = mod(a, seg); a = abs(a - seg * 0.5); p = vec2(cos(a), sin(a)) * r; p.x /= uRes.x / uRes.y; uv = p + 0.5; }
        if (uSwirl != 0.0) { vec2 p = uv - 0.5; float r = length(p), a = uSwirl * smoothstep(0.6, 0.0, r); p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p; uv = p + 0.5; }
        if (uWarp > 0.0) uv += (vec2(n2(uv * 6.0 + uTime * 0.3), n2(uv * 6.0 - uTime * 0.27 + 7.0)) - 0.5) * uWarp;
        float tb = 0.0;   // tear: torn bands slide sideways, colour splits, blocks drop out (a broken signal)
        if (uTear > 0.0) { float tk = floor(uTime * 14.0), band = floor(uv.y * 22.0 + h21(vec2(tk, 1.0)) * 9.0);
          if (h21(vec2(band, tk)) < uTear * 0.55) { tb = 1.0; uv.x = fract(uv.x + (h21(vec2(band, tk + 3.0)) - 0.5) * uTear * 0.3); } }
        vec2 dir = (uv - 0.5) * uChroma * 4.0 + vec2(tb * uTear * 0.012, 0.0);
        vec3 c = vec3(tx(uv + dir).r, tx(uv).g, tx(uv - dir).b);
        if (uBloom > 0.0) { vec3 b = vec3(0.0); vec2 px = 1.0 / uRes;
          for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; b += max(tx(uv + vec2(cos(a), sin(a)) * px * 3.0) - 0.6, 0.0); }
          c += b * uBloom * 0.5; }
        if (uEdge > 0.0) { vec2 px = 1.0 / uRes; vec3 l = tx(uv - vec2(px.x, 0)), r = tx(uv + vec2(px.x, 0)),
          u = tx(uv + vec2(0, px.y)), d = tx(uv - vec2(0, px.y));
          float e = smoothstep(0.12, 0.35, length(r - l) + length(u - d)); c = mix(c, vec3(0.06, 0.05, 0.08), e * uEdge * 1.6); }
        if (uShafts > 0.0 && uSun.z > 0.0) {   // sun shafts: bright sky streaked toward the sun's place on screen, through gaps in trees and doorways
          vec2 sd = (uSun.xy - vUv) / 28.0; vec2 sp = vUv; float acc = 0.0, w = 1.0;
          for (int i = 0; i < 28; i++) { sp += sd; vec3 sc = tx(clamp(sp, 0.001, 0.999)); float sky = 1.0 - smoothstep(0.03, 0.09, length(sc - uSky)), glow = exp(-2.2 * length((sp - uSun.xy) * vec2(uRes.x / uRes.y, 1.0)));
            acc += max(smoothstep(0.78, 0.95, dot(sc, vec3(0.299, 0.587, 0.114))), sky * glow) * w; w *= 0.94; }
          float near = smoothstep(1.2, 0.0, length((vUv - uSun.xy) * vec2(uRes.x / uRes.y, 1.0)));
          c += vec3(1.0, 0.88, 0.62) * acc / 14.0 * uShafts * uSun.z * (0.35 + 0.65 * near); }
        c = hueRot(c, uHue);
        c = (c - 0.5) * uContrast + 0.5;
        c = mix(c, uTint * dot(c, vec3(.299, .587, .114)) * 1.4, uTintK);
        if (uFeedback > 0.0) { vec2 q = (vUv - 0.5) * 0.992 + 0.5; vec3 prev = texture2D(tPrev, q).rgb; c = max(c, prev * uFeedback); }
        if (uGhost > 0.0) { vec3 g = texture2D(tPrev, vUv + vec2(sin(uTime) * 0.01, 0.0)).rgb; c = mix(c, g, uGhost); }
        if (uSketch > 0.0) {   // pencil on paper: hatching by tone, darker crossings in shadow, ink on the edges
          vec2 px = 1.0 / uRes, f = gl_FragCoord.xy; float L = dot(c, vec3(0.3, 0.59, 0.11));
          float wob = n2(f * 0.05 + floor(uTime * 4.0)) * 2.0;
          float h1 = step(0.4, fract((f.x + f.y + wob) / 7.0)), h2 = step(0.4, fract((f.x - f.y + wob) / 7.0)), h3 = step(0.5, fract((f.x + wob) / 5.0));
          float ink = 0.0; ink += (1.0 - h1) * smoothstep(0.62, 0.45, L); ink += (1.0 - h2) * smoothstep(0.4, 0.25, L); ink += (1.0 - h3) * smoothstep(0.2, 0.08, L);
          vec3 l = tx(uv - vec2(px.x, 0)), r = tx(uv + vec2(px.x, 0)), u = tx(uv + vec2(0, px.y)), d = tx(uv - vec2(0, px.y));
          float e = smoothstep(0.08, 0.3, length(r - l) + length(u - d));
          vec3 paper = vec3(0.96, 0.94, 0.88) - n2(f * 0.3) * 0.04, lead = vec3(0.22, 0.22, 0.26);
          vec3 sk = mix(paper, lead, clamp(ink * 0.45 + e * 0.9, 0.0, 1.0));
          sk = mix(sk, sk * mix(vec3(1.0), c / max(L, 0.05), 0.25), 0.6);   // a light wash of the real colour
          c = mix(c, sk, uSketch); }
        c *= uBright;
        if (uPoster > 0.0) c = floor(c * uPoster + 0.5) / uPoster;
        if (uDither > 0.0) c = floor(c * uDither + 0.5 + bayer(gl_FragCoord.xy)) / uDither;
        if (uScan > 0.0) c *= 1.0 - uScan * (0.5 + 0.5 * sin(gl_FragCoord.y * 3.1416));
        c += (h21(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * uGrain;
        float v = length(vUv - 0.5); c *= 1.0 - uVignette * smoothstep(0.35, 0.85, v);
        if (uTear > 0.0) { vec2 blk = floor(vUv * vec2(18.0, 10.0)); float r = h21(blk + floor(uTime * 9.0)); if (r < uTear * 0.06) c = r < uTear * 0.03 ? vec3(c.g, c.b, c.r) : vec3(dot(c, vec3(0.33)) > 0.5 ? 1.0 : 0.0); }
        if (uImpact > 0.0) {   // an impact frame: the picture as two inked tones, inverted, with warm colours kept as orange (a big hit)
          float L = dot(c, vec3(0.299, 0.587, 0.114)), ink = 1.0 - step(0.5, L);
          float warm = smoothstep(0.18, 0.35, c.r - c.b) * step(0.45, c.r);
          vec3 two = mix(vec3(0.075, 0.065, 0.07), vec3(0.93, 0.9, 0.84), ink); two = mix(two, vec3(1.0, 0.45, 0.22), warm * 0.9);
          c = mix(c, two, uImpact); }
        if (uInvert > 0.0) c = mix(c, 1.0 - c, uInvert);
        c = mix(c, uFlashCol, uFlash);
        gl_FragColor = vec4(c, 1.0);
      }`
  });
  const blitMat = new T.ShaderMaterial({ uniforms: { tSrc: { value: null } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main() { gl_FragColor = texture2D(tSrc, vUv); }' });
  const quad = new T.PlaneGeometry(2, 2), ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postScene = new T.Scene(), blitScene = new T.Scene();
  for (const [sc, m] of [[postScene, postMat], [blitScene, blitMat]]) { const q = new T.Mesh(quad, m); q.frustumCulled = false; sc.add(q); }

  function size() {
    const v = new T.Vector2(); renderer.getDrawingBufferSize(v);
    const lines = Math.round(F.lines || 0);
    const k = lines > 0 ? Math.min(1, lines / v.y) : 1;
    const w = Math.max(64, Math.round(v.x * k)), h = Math.max(48, Math.round(v.y * k));
    if (rtScene && w === W && h === H) return;
    W = w; H = h; ST.lines = lines;
    for (const rt of [rtScene, rtA, rtB]) if (rt) rt.dispose();
    rtScene = mkRT(W, H); rtA = mkRT(W, H); rtB = mkRT(W, H);
    const hard = lines > 0 ? T.NearestFilter : T.LinearFilter;
    for (const rt of [rtA, rtB, rtScene]) { rt.texture.magFilter = hard; }
    U.uRes.value.set(W, H);
  }
  gb.on('resize', () => { if (ST.on) size(); });

  const SUN = new T.Vector3(), SUN2 = new T.Vector3();
  function draw(dt, t) {
    if (Math.round(F.lines || 0) !== ST.lines) size();
    renderer.setRenderTarget(rtScene); renderer.render(scene, camera);
    for (const k of Object.keys(BASE)) U['u' + k[0].toUpperCase() + k.slice(1)].value = F[k];
    U.uKaleido.value = Math.round(F.kaleido); U.uDither.value = F.dither > 0.5 ? Math.round(F.dither) : 0; U.uPoster.value = F.poster > 0.5 ? F.poster : 0;
    U.uTint.value.copy(F.tint); U.uFlashCol.value.copy(F.flashCol); U.uTime.value = t;
    if (F.shafts > 0) {   // where the sun is on screen (z: how much it faces the camera)
      const sun = gb.render.sun, d = SUN.copy(sun.position).sub(sun.target.position).normalize(), fwd = camera.getWorldDirection(SUN2);
      const facing = d.dot(fwd); SUN2.copy(camera.position).addScaledVector(d, 500).project(camera);
      if (scene.background && scene.background.isColor) U.uSky.value.copy(scene.background).convertLinearToSRGB();
      U.uSun.value.set(SUN2.x * 0.5 + 0.5, SUN2.y * 0.5 + 0.5, facing > 0 ? Math.min(1, facing * 1.6) * Math.min(1, sun.intensity / 1.2) : 0);
    }
    U.tScene.value = rtScene.texture; U.tPrev.value = rtB.texture;
    renderer.setRenderTarget(rtA); renderer.render(postScene, ortho);
    blitMat.uniforms.tSrc.value = rtA.texture;
    renderer.setRenderTarget(null); renderer.render(blitScene, ortho);
    const s = rtA; rtA = rtB; rtB = s;
  }
  // values ease in the ui phase (it runs when the world is frozen, and in tests that step without drawing)
  gb.phase('ui', (dt) => {
    if (!ST.on) return;
    if (Math.round(F.lines || 0) !== ST.lines) size();
    for (const k of Object.keys(FT)) { F[k] = damp(F[k], FT[k], FT._rate || 2.2, dt); if (Math.abs(F[k] - FT[k]) < 1e-4) { F[k] = FT[k]; delete FT[k]; } }
    if (FL.t > 0) { FL.t -= dt; F.flash = Math.max(0, FL.t / FL.d); }
  });
  function on() { if (ST.on) return; ST.on = true; size(); gb.render.setDraw(draw); }
  const FL = { t: 0, d: 1 };
  const colour = (v) => (v && v.isColor ? v : new T.Color(v));
  // the values a look or a values object asks for, with everything it leaves out going back to plain
  function targets(o, full) {
    const out = full ? Object.assign({}, BASE, { lines: 0 }) : {};
    for (const [k, v] of Object.entries(o || {})) if (k in BASE || k === 'lines') out[k] = +v; else if (k === 'tint') out.tint = colour(v);
    return out;
  }
  function apply(o, secs, full) {
    on();
    const tg = targets(o, full);
    if (tg.tint) { F.tint.copy(tg.tint); delete tg.tint; }
    if ('lines' in tg) { F.lines = tg.lines; delete tg.lines; }   // resolution changes at once (it is a new picture size)
    if (!secs) { for (const [k, v] of Object.entries(tg)) { F[k] = v; delete FT[k]; } return; }
    for (const [k, v] of Object.entries(tg)) FT[k] = v;
    Object.defineProperty(FT, '_rate', { value: 4.6 / Math.max(0.05, secs), enumerable: false, configurable: true, writable: true });
  }
  function look(name, secs) {
    const L = LOOKS[String(name || '').toLowerCase()]; if (!L) return false;
    ST.look = name; apply(L, secs, true);
    if (name === 'clean' && !secs) off();
    gb.emit('postLook', name); return true;
  }
  function flash(col, secs) { on(); F.flashCol.copy(colour(col || '#ffffff')); F.flash = 1; FL.t = FL.d = Math.max(0.05, secs || 0.3); }
  // a short wipe: goes out, calls then() at the middle, comes back
  function transition(kind, secs, then) {
    secs = secs || 0.8; on();
    const half = secs / 2, keep = {};
    const OUT = { fade: { bright: 0 }, static: { grain: 0.9, scan: 0.6, chroma: 0.02, sat: 0 }, melt: { warp: 0.08, feedback: 0.9, bright: 0.2 },
      swirl: { swirl: 6, bright: 0 }, glitch: { tear: 1, chroma: 0.02, bright: 0.3 }, flash: null }[kind] || { bright: 0 };
    if (!OUT) { flash('#ffffff', secs); if (then) setTimeout(then, 1); return; }
    for (const k of Object.keys(OUT)) keep[k] = k in FT ? FT[k] : F[k];
    apply(OUT, half);
    let tt = 0, mid = false;
    const step = gb.phase('ui', (dt) => {
      if (tt > secs * 1.6) return; tt += dt;
      if (!mid && tt >= half) { mid = true; if (then) then(); apply(keep, half); }
    });
    return step;
  }
  // a short burst of broken signal (a hard hit, a teleport, a lie found out), then back to the look
  const GL = { t: 0, d: 1, k: 0 };
  function glitch(secs, k) { on(); GL.d = GL.t = Math.max(0.05, secs || 0.4); GL.k = k == null ? 0.8 : k; }
  gb.phase('ui', (dt) => { if (GL.t > 0) { GL.t -= dt; const base = 'tear' in FT ? FT.tear : (ST.look && LOOKS[ST.look] && LOOKS[ST.look].tear) || 0; F.tear = Math.max(base, GL.k * Math.max(0, GL.t / GL.d)); } });
  // an impact frame: a few frames of inverted two-tone ink; the post pass turns itself on for it and off again after
  const IM = { t: 0, wasOn: true };
  function impact(secs) { IM.wasOn = IM.t > 0 ? IM.wasOn : ST.on; on(); IM.t = Math.max(IM.t, secs || 0.07); F.impact = 1; }
  gb.phase('ui', (dt) => { if (IM.t <= 0) return; IM.t -= gb.time && gb.time.raw != null ? gb.time.raw : dt; if (IM.t <= 0) { F.impact = 0; if (!IM.wasOn && !ST.look && !Object.keys(FT).length) off(); } });
  function off() { if (!ST.on) return; ST.on = false; gb.render.setDraw(null); for (const rt of [rtScene, rtA, rtB]) if (rt) rt.dispose(); rtScene = rtA = rtB = null; ST.look = null; }

  const cfg = gb.config.post;
  if (cfg) { if (typeof cfg === 'string') look(cfg); else { if (cfg.look) look(cfg.look); const rest = Object.assign({}, cfg); delete rest.look; if (Object.keys(rest).length) apply(rest, 0); } }

  // the last finished picture's colour at (u, v) 0..1, for tests and tools
  function sample(u, v) { if (!rtB) return null; const px = new Uint16Array(4); renderer.readRenderTargetPixels(rtB, Math.floor(u * (W - 1)), Math.floor(v * (H - 1)), 1, 1, px);
    return Array.from(px.slice(0, 3), (h) => +T.DataUtils.fromHalfFloat(h).toFixed(3)); }
  return { LOOKS, F, look, off, sample, size: () => (ST.on ? [W, H] : null),
    kit: { post: (o, secs) => apply(o, secs == null ? 1 : secs), postNow: (o) => apply(o, 0), postLook: look, postFlash: flash, postGlitch: (secs, k) => glitch(secs, k), postTransition: transition, postOff: off, postImpact: (secs) => impact(secs),
      postLooks: () => Object.keys(LOOKS), postState: () => ({ on: ST.on, look: ST.look, lines: ST.lines, size: [W, H], values: Object.fromEntries(Object.keys(BASE).map((k) => [k, +F[k].toFixed(3)])) }) } };
});
