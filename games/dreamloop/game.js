/* DREAMLOOP: a first-person dream built straight on WebGL (three.js), with no game engine underneath.
   Built by build.py from src/ (do not edit game.js by hand).

   Every place is made with a different technique, so the dream never settles into one way of being drawn:
     the folds      a raymarched fractal (signed distance fields in a fragment shader, depth written for the rest)
     the lanterns   thousands of painted sprites in layers, a night market in a forest, lit by its lanterns
     the swarm      a landscape of a quarter of a million particles; beings made of particles dense enough to see
     the dunes      endless shader terrain displaced on the GPU, under an aurora, lit by drifting lights
     the one lamp   a dark house lit only by your torch and a swinging bulb, with real shadows
   Over all of them a chain of filters (feedback trails, chromatic split, kaleidoscope, warp, grain, posterise ...)
   changes with the place and with how unstable the dream has become.

   Modules: DL.module('name', (dl) => { ...; return { shared } }), reached as dl.name. In the page: window.dreamloop. */
(function () {
  'use strict';
  const T = THREE;
  const $ = (id) => document.getElementById(id);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const damp = (cur, target, rate, dt) => lerp(cur, target, 1 - Math.exp(-rate * dt));
  const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (err) { return new URLSearchParams(''); } })();
  function hash(...parts) {
    let h = 2166136261 >>> 0;
    for (const p of parts) { const s = String(p); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= 0x9e; h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function mulberry(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function rngOf(...parts) {
    const r = mulberry(hash(...parts));
    const R = () => r();
    R.range = (a, b) => a + (b - a) * r();
    R.int = (a, b) => Math.floor(a + (b - a + 1) * r());
    R.pick = (arr) => arr[Math.floor(r() * arr.length)];
    R.chance = (p) => r() < p;
    R.sign = () => (r() < 0.5 ? -1 : 1);
    R.weighted = (entries) => { let sum = 0; for (const e of entries) sum += Math.max(0, e[1]); if (sum <= 0) return entries.length ? entries[0][0] : null; let x = r() * sum; for (const e of entries) { x -= Math.max(0, e[1]); if (x <= 0) return e[0]; } return entries[entries.length - 1][0]; };
    R.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    R.fork = (...more) => rngOf(r(), ...more);
    return R;
  }
  const seedText = (n) => (n >>> 0).toString(16).toUpperCase().padStart(8, '0').replace(/(....)(....)/, '$1-$2');
  const parseSeed = (s) => { if (s === null || s === undefined || s === '') return null; const t = String(s).replace(/-/g, ''); return /^[0-9a-fA-F]{1,8}$/.test(t) ? parseInt(t, 16) >>> 0 : hash(s); };
  const freshSeed = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] >>> 0; } catch (err) { return (Math.random() * 4294967296) >>> 0; } };
  // Value noise and fbm, the same numbers on the CPU as in the shaders (GLSL: dl.gfx.NOISE), so the ground you stand
  // on is the ground you see.
  const fract = (x) => x - Math.floor(x);
  const h2 = (x, y) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453123);
  function vnoise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function fbm(x, y, oct) { let v = 0, a = 0.5, f = 1; for (let i = 0; i < (oct || 4); i++) { v += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; } return v; }

  const DL = { defs: [] };
  DL.module = (name, factory) => { DL.defs.push({ name, factory }); };

  /* ================================================================ CORE
     The renderer, the loop, input on every device, the walker, and the filter chain.

     Loop: dl.core.phase('input' | 'think' | 'move' | 'update' | 'camera' | 'render' | 'ui', (dt, t) => ...)
     Picture: the scene is drawn small into a render target (with depth), then a post shader reads it together with
       the previous finished frame (feedback) and applies the filters; the result is drawn to the screen with hard pixels.
     Walker: a body that walks on whatever the place says is ground: world.ground(x, z, y) returns the highest
       surface at or below her feet, world.blocked(x, z, y) whether the body would be inside something. Places built
       from boxes can use core.boxes instead. */
  DL.module('core', (dl) => {
    const PHASES = ['input', 'think', 'move', 'update', 'camera', 'render', 'ui'];
    const RUN = Object.fromEntries(PHASES.map((p) => [p, []]));
    const TIME = { t: 0, frame: 0 };
    const phase = (name, f) => { RUN[name].push(f); return f; };

    // ---- renderer and the low-resolution target
    const canvas = $('view');
    const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    renderer.autoClear = true;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(72, 1, 0.05, 900);
    camera.rotation.order = 'YXZ';
    const PIC = { lines: Number(QS.get('res')) || 360, w: 2, h: 2 };
    const mkRT = (w, h, depth) => { const rt = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: depth ? T.HalfFloatType : T.UnsignedByteType });
      if (depth) { rt.depthTexture = new T.DepthTexture(w, h); rt.depthTexture.type = T.UnsignedIntType; } return rt; };
    let rtScene = mkRT(2, 2, true), rtA = mkRT(2, 2), rtB = mkRT(2, 2);

    // ---- the filters: one shader, many switches (dl.core.F holds their live values)
    const F = { feedback: 0, chroma: 0.002, kaleido: 0, warp: 0, grain: 0.06, vignette: 0.55, scan: 0, poster: 0, hue: 0, sat: 1, mirror: 0, invert: 0,
      flash: 0, flashCol: new T.Color(1, 1, 1), pixel: 1, bloom: 0.35, edge: 0, swirl: 0, ghost: 0, contrast: 1, bright: 1, tint: new T.Color(1, 1, 1), tintK: 0 };
    const FT = {};   // targets the live values ease toward
    const postMat = new T.ShaderMaterial({
      uniforms: { tScene: { value: null }, tPrev: { value: null }, tDepth: { value: null }, uRes: { value: new T.Vector2(2, 2) }, uTime: { value: 0 },
        uFeedback: { value: 0 }, uChroma: { value: 0 }, uKaleido: { value: 0 }, uWarp: { value: 0 }, uGrain: { value: 0 }, uVignette: { value: 0 }, uScan: { value: 0 },
        uPoster: { value: 0 }, uHue: { value: 0 }, uSat: { value: 1 }, uMirror: { value: 0 }, uInvert: { value: 0 }, uFlash: { value: 0 }, uFlashCol: { value: new T.Color() },
        uBloom: { value: 0 }, uEdge: { value: 0 }, uSwirl: { value: 0 }, uGhost: { value: 0 }, uContrast: { value: 1 }, uBright: { value: 1 }, uTint: { value: new T.Color() }, uTintK: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `precision highp float;
        uniform sampler2D tScene, tPrev; uniform vec2 uRes; uniform float uTime, uFeedback, uChroma, uKaleido, uWarp, uGrain, uVignette, uScan, uPoster, uHue, uSat,
          uMirror, uInvert, uFlash, uBloom, uEdge, uSwirl, uGhost, uContrast, uBright, uTintK; uniform vec3 uFlashCol, uTint; varying vec2 vUv;
        float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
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
          vec2 dir = (uv - 0.5) * uChroma * 4.0;
          vec3 c = vec3(texture2D(tScene, uv + dir).r, texture2D(tScene, uv).g, texture2D(tScene, uv - dir).b);
          if (uBloom > 0.0) { vec3 b = vec3(0.0); vec2 px = 1.0 / uRes;
            for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; b += max(texture2D(tScene, uv + vec2(cos(a), sin(a)) * px * 3.0).rgb - 0.6, 0.0); }
            c += b * uBloom * 0.5; }
          if (uEdge > 0.0) { vec2 px = 1.0 / uRes; vec3 l = texture2D(tScene, uv - vec2(px.x, 0)).rgb, r = texture2D(tScene, uv + vec2(px.x, 0)).rgb, u = texture2D(tScene, uv + vec2(0, px.y)).rgb, d = texture2D(tScene, uv - vec2(0, px.y)).rgb;
            float e = length(r - l) + length(u - d); c = mix(c, vec3(e) * vec3(1.0, 0.9, 1.2), uEdge); }
          c = hueRot(c, uHue);
          c = (c - 0.5) * uContrast + 0.5;
          c = mix(c, uTint * dot(c, vec3(.299, .587, .114)) * 1.4, uTintK);
          // feedback: the last finished frame, drawn again behind this one, a little larger (trails, smears, ghosts)
          if (uFeedback > 0.0) { vec2 q = (vUv - 0.5) * 0.992 + 0.5; vec3 prev = texture2D(tPrev, q).rgb; c = max(c, prev * uFeedback); }
          if (uGhost > 0.0) { vec3 g = texture2D(tPrev, vUv + vec2(sin(uTime) * 0.01, 0.0)).rgb; c = mix(c, g, uGhost); }
          c *= uBright;
          if (uPoster > 0.0) c = floor(c * uPoster + 0.5) / uPoster;
          if (uScan > 0.0) c *= 1.0 - uScan * (0.5 + 0.5 * sin(gl_FragCoord.y * 3.1416));
          c += (h21(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * uGrain;
          float v = length(vUv - 0.5); c *= 1.0 - uVignette * smoothstep(0.35, 0.85, v);
          if (uInvert > 0.0) c = mix(c, 1.0 - c, uInvert);
          c = mix(c, uFlashCol, uFlash);
          gl_FragColor = vec4(c, 1.0);
        }`,
      depthTest: false, depthWrite: false
    });
    const blitMat = new T.ShaderMaterial({ uniforms: { tSrc: { value: null } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main() { gl_FragColor = texture2D(tSrc, vUv); }', depthTest: false, depthWrite: false });
    const quadGeo = new T.PlaneGeometry(2, 2);
    const postScene = new T.Scene(), postQuad = new T.Mesh(quadGeo, postMat); postQuad.frustumCulled = false; postScene.add(postQuad);
    const blitScene = new T.Scene(), blitQuad = new T.Mesh(quadGeo, blitMat); blitQuad.frustumCulled = false; blitScene.add(blitQuad);
    const orthoCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    function resize() {
      const W = window.innerWidth, H = window.innerHeight;
      renderer.setSize(W, H, false);
      const k = clamp(PIC.lines / H, 0.15, 1.5);
      PIC.w = Math.max(64, Math.round(W * k)); PIC.h = Math.max(48, Math.round(H * k));
      for (const rt of [rtScene, rtA, rtB]) rt.dispose();
      rtScene = mkRT(PIC.w, PIC.h, true); rtA = mkRT(PIC.w, PIC.h); rtB = mkRT(PIC.w, PIC.h);
      for (const rt of [rtA, rtB]) { rt.texture.magFilter = T.NearestFilter; }
      postMat.uniforms.uRes.value.set(PIC.w, PIC.h);
      camera.aspect = W / H;
      camera.fov = camera.aspect < 1 ? lerp(88, 72, clamp(camera.aspect * 1.6 - 0.6, 0, 1)) : 72;
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize); resize();

    const BEFORE = [], stats = { calls: 0, tris: 0 };
    phase('render', (dt, t) => {
      for (const f of BEFORE) f(dt, t);
      renderer.setRenderTarget(rtScene); renderer.render(scene, camera);
      stats.calls = renderer.info.render.calls; stats.tris = renderer.info.render.triangles;
      // ease the filters
      for (const [k, v] of Object.entries(FT)) if (typeof v === 'number') F[k] = damp(F[k], v, 2.2, dt);
      const U = postMat.uniforms;
      U.tScene.value = rtScene.texture; U.tPrev.value = rtB.texture; U.uTime.value = t;
      U.uFeedback.value = F.feedback; U.uChroma.value = F.chroma; U.uKaleido.value = Math.round(F.kaleido); U.uWarp.value = F.warp; U.uGrain.value = F.grain;
      U.uVignette.value = F.vignette; U.uScan.value = F.scan; U.uPoster.value = F.poster; U.uHue.value = F.hue; U.uSat.value = F.sat; U.uMirror.value = F.mirror;
      U.uInvert.value = F.invert; U.uFlash.value = F.flash; U.uFlashCol.value.copy(F.flashCol); U.uBloom.value = F.bloom; U.uEdge.value = F.edge; U.uSwirl.value = F.swirl;
      U.uGhost.value = F.ghost; U.uContrast.value = F.contrast; U.uBright.value = F.bright; U.uTint.value.copy(F.tint); U.uTintK.value = F.tintK;
      renderer.setRenderTarget(rtA); renderer.render(postScene, orthoCam);
      blitMat.uniforms.tSrc.value = rtA.texture;
      renderer.setRenderTarget(null); renderer.render(blitScene, orthoCam);
      const s = rtA; rtA = rtB; rtB = s;   // this frame becomes the next frame's "previous"
    });
    // Set filters: at once (now) or easing toward (to).
    const filters = { now: (o) => { for (const [k, v] of Object.entries(o)) { if (v && v.isColor) F[k].copy(v); else { F[k] = v; delete FT[k]; } } },
      to: (o) => { for (const [k, v] of Object.entries(o)) { if (v && v.isColor) F[k].copy(v); else FT[k] = v; } } };

    // ---- input: keyboard and mouse, touch, controllers, as named actions
    const ACTIONS = [], byName = {};
    const one = { mx: 0, my: 0, lookX: 0, lookY: 0, dYaw: 0, dPitch: 0, device: '', _pressed: new Set(), _held: new Set(), _queue: new Set(),
      pressed(n) { return this._pressed.has(n); }, held(n) { return this._held.has(n); }, consume(n) { const h = this._pressed.has(n); this._pressed.delete(n); return h; } };
    const LOOK = { mouse: 0.0042, touch: 0.006, pad: 2.6, dead: 0.16 };
    const live = (a) => !a.when || a.when(one);
    function setDevice(d) { if (one.device === d) return; one.device = d; document.body.classList.toggle('touch', d === 'touch'); $('touch').hidden = d !== 'touch'; }
    function action(name, opts) {
      const a = Object.assign({ name, keys: [], pad: null, mouse: null, mouseLocked: false, touch: null, when: null, held: false }, opts);
      if (byName[name]) ACTIONS.splice(ACTIONS.indexOf(byName[name]), 1);
      ACTIONS.push(a); byName[name] = a;
      if (a.touch) makeTouch(a);
      return a;
    }
    const keys = new Set();
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.metaKey || e.altKey) return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      keys.add(e.code); setDevice('kbm');
      for (const a of ACTIONS) if (a.keys.includes(e.code) && live(a)) one._queue.add(a.name);
    });
    window.addEventListener('keyup', (e) => keys.delete(e.code));
    window.addEventListener('blur', () => keys.clear());
    const touch = { stick: null, look: null, ox: 0, oy: 0, x: 0, y: 0, lx: 0, ly: 0 };
    const mouseDown = new Set();
    let dragging = false, lastX = 0, lastY = 0;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') {
        setDevice('kbm'); mouseDown.add(e.button);
        for (const a of ACTIONS) if (a.mouse === e.button && (!a.mouseLocked || document.pointerLockElement === canvas) && live(a)) one._queue.add(a.name);
        dragging = true; lastX = e.clientX; lastY = e.clientY;
        if (canvas.requestPointerLock && !document.pointerLockElement && dl.director && dl.director.state === 'dream') { try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) { /* optional */ } }
      } else {
        setDevice('touch');
        if (e.clientX < innerWidth * 0.5 && touch.stick === null) { touch.stick = e.pointerId; touch.ox = e.clientX; touch.oy = e.clientY; touch.x = touch.y = 0; const s = $('stick'); s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; }
        else if (touch.look === null) { touch.look = e.pointerId; touch.lx = e.clientX; touch.ly = e.clientY; }
      }
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* optional */ }
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') {
        if (document.pointerLockElement === canvas) { one.dYaw -= e.movementX * LOOK.mouse; one.dPitch -= e.movementY * LOOK.mouse; }
        else if (dragging) { one.dYaw -= (e.clientX - lastX) * LOOK.mouse; one.dPitch -= (e.clientY - lastY) * LOOK.mouse; lastX = e.clientX; lastY = e.clientY; }
      } else if (e.pointerId === touch.stick) {
        let dx = e.clientX - touch.ox, dy = e.clientY - touch.oy; const len = Math.hypot(dx, dy), R = 56;
        if (len > R) { dx *= R / len; dy *= R / len; }
        touch.x = dx / R; touch.y = dy / R; $('knob').style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      } else if (e.pointerId === touch.look) {
        one.dYaw -= (e.clientX - touch.lx) * LOOK.touch; one.dPitch -= (e.clientY - touch.ly) * LOOK.touch; touch.lx = e.clientX; touch.ly = e.clientY;
      }
    });
    function pointerEnd(e) {
      if (e.pointerType === 'mouse') dragging = false;
      if (e.pointerId === touch.stick) { touch.stick = null; touch.x = touch.y = 0; $('knob').style.transform = ''; $('stick').style.left = ''; $('stick').style.top = ''; }
      if (e.pointerId === touch.look) touch.look = null;
    }
    canvas.addEventListener('pointerup', pointerEnd); canvas.addEventListener('pointercancel', pointerEnd);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') mouseDown.delete(e.button); });
    const touchHeld = new Set(), touchLatch = new Set();
    function makeTouch(a) {
      const id = 'b-' + a.name; let b = $(id);
      if (!b) { b = document.createElement('button'); b.id = id; b.type = 'button'; $('pad').appendChild(b); }
      b.textContent = a.touch.label; b.className = 'slot-' + (a.touch.slot || 'extra');
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); setDevice('touch'); touchHeld.add(a.name);
        if (a.touch.toggle) { if (touchLatch.has(a.name)) touchLatch.delete(a.name); else touchLatch.add(a.name); b.classList.toggle('on', touchLatch.has(a.name)); }
        if (live(a)) one._queue.add(a.name);
      });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => touchHeld.delete(a.name));
    }
    const padPrev = [];
    const dz = (v) => { const a = Math.abs(v); return a < LOOK.dead ? 0 : Math.sign(v) * (a - LOOK.dead) / (1 - LOOK.dead); };
    function readPad() {
      let list = []; try { list = (navigator.getGamepads && navigator.getGamepads()) || []; } catch (err) { /* none */ }
      const gp = Array.from(list).find((g) => g && g.connected);
      if (!gp) return { mx: 0, my: 0, lx: 0, ly: 0 };
      const out = { mx: dz(gp.axes[0] || 0), my: -dz(gp.axes[1] || 0), lx: dz(gp.axes[2] || 0), ly: dz(gp.axes[3] || 0) };
      gp.buttons.forEach((btn, i) => {
        const down = !!(btn && (btn.pressed || btn.value > 0.5)), was = !!padPrev[i]; padPrev[i] = down;
        if (down) setDevice('pad');
        for (const a of ACTIONS) if (a.pad === i && live(a)) { if (down && !was) one._queue.add(a.name); if (down && a.held) one._held.add(a.name); }
      });
      if (out.mx || out.my || out.lx || out.ly) setDevice('pad');
      return out;
    }
    phase('input', () => {
      one._held.clear();
      const pad = readPad();
      const k = (c) => keys.has(c) ? 1 : 0;
      let mx = pad.mx + k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft') + touch.x;
      let my = pad.my + k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown') - touch.y;
      const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
      one.mx = mx; one.my = my; one.lookX = pad.lx; one.lookY = pad.ly;
      for (const a of ACTIONS) {
        if (!a.held && !(a.touch && a.touch.toggle)) continue;
        if ((a.keys.some((c) => keys.has(c)) || touchHeld.has(a.name) || touchLatch.has(a.name) || (a.mouse !== null && mouseDown.has(a.mouse))) && live(a)) one._held.add(a.name);
      }
      one._pressed = one._queue; one._queue = new Set();
    });

    // ---- the walker
    const body = { pos: new T.Vector3(), vel: new T.Vector3(), yaw: 0, pitch: 0, grounded: true, visY: 0, eye: 1.6, scale: 1, R: 0.3, H: 1.7, STEP: 0.4,
      walk: 2.6, run: 5.0, jump: 5.4, gravity: 17, float: 0, frozen: false };
    const boxes = [];   // { x0, x1, z0, z1, y0, y1 } colliders for places built from blocks
    const WORLD = { ground: null, blocked: null, room: 400 };
    function boxBlocked(x, z, y) {
      for (const b of boxes) { if (x + body.R <= b.x0 || x - body.R >= b.x1 || z + body.R <= b.z0 || z - body.R >= b.z1) continue; if (b.y0 >= y + body.H * body.scale - 0.05 || b.y1 <= y + body.STEP) continue; return true; }
      return false;
    }
    function groundAt(x, z, y) {
      let g = WORLD.ground ? WORLD.ground(x, z, y) : 0;
      for (const b of boxes) { if (x + body.R * 0.7 <= b.x0 || x - body.R * 0.7 >= b.x1 || z + body.R * 0.7 <= b.z0 || z - body.R * 0.7 >= b.z1) continue; if (b.y1 <= y + body.STEP && b.y1 > g) g = b.y1; }
      return g;
    }
    const blocked = (x, z, y) => Math.abs(x) > WORLD.room || Math.abs(z) > WORLD.room || boxBlocked(x, z, y) || (WORLD.blocked ? WORLD.blocked(x, z, y) : false);
    action('jump', { keys: ['Space'], pad: 0, touch: { label: 'JUMP', slot: 'jump' }, held: true });
    action('run', { keys: ['ShiftLeft', 'ShiftRight'], pad: 7, touch: { label: 'RUN', slot: 'sprint', toggle: true }, held: true });
    phase('move', (dt) => {
      if (body.frozen) return;
      const P = body;
      P.yaw += one.dYaw - one.lookX * LOOK.pad * dt; one.dYaw = 0;
      P.pitch = clamp(P.pitch + one.dPitch - one.lookY * LOOK.pad * 0.7 * dt, -1.4, 1.4); one.dPitch = 0;
      const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
      const top = (one.held('run') ? P.run : P.walk) * Math.max(0.35, P.scale);
      const wx = (fx * one.my + rx * one.mx) * top, wz = (fz * one.my + rz * one.mx) * top;
      const acc = P.grounded ? 9 : 2.2;
      P.vel.x = damp(P.vel.x, wx, acc, dt); P.vel.z = damp(P.vel.z, wz, acc, dt);
      if (one.pressed('jump') && (P.grounded || P.float > 0)) { P.vel.y = P.jump * (P.float > 0 ? 0.6 : 1); P.grounded = false; }
      P.vel.y -= P.gravity * dt;
      if (P.float > 0) P.vel.y = Math.max(P.vel.y, -1.2);
      const nx = P.pos.x + P.vel.x * dt; if (!blocked(nx, P.pos.z, P.pos.y)) P.pos.x = nx; else P.vel.x *= -0.1;
      const nz = P.pos.z + P.vel.z * dt; if (!blocked(P.pos.x, nz, P.pos.y)) P.pos.z = nz; else P.vel.z *= -0.1;
      const ny = P.pos.y + P.vel.y * dt;
      const g = groundAt(P.pos.x, P.pos.z, Math.max(P.pos.y, ny));
      const snap = P.grounded && P.vel.y <= 0 && P.pos.y - g <= P.STEP + 0.05;
      if (P.vel.y <= 0 && (ny <= g || snap)) { if (!P.grounded && P.vel.y < -9) dl.audio && dl.audio.play('thud', { k: 0.5 }); P.pos.y = g; P.vel.y = 0; P.grounded = true; }
      else { P.pos.y = ny; P.grounded = false; }
      P.visY = Math.abs(P.visY - P.pos.y) > 1.2 ? P.pos.y : damp(P.visY, P.pos.y, 16, dt);
    });
    function place(x, y, z, yaw) { body.pos.set(x, y, z); body.vel.set(0, 0, 0); body.visY = y; body.yaw = yaw || 0; body.pitch = 0; body.grounded = false; }

    // ---- the loop, and test stepping
    const TEST = { hold: false, stepping: false, render: false, dt: 1 / 60 };
    let last = performance.now(), errors = 0;
    function frameBody(now) {
      if (TEST.hold && !TEST.stepping) return;
      const dt = TEST.stepping ? TEST.dt : clamp((now - last) / 1000, 0, 0.05);
      last = now; TIME.t += dt; TIME.frame++;
      for (const p of PHASES) { if (p === 'render' && TEST.stepping && !TEST.render) continue; for (const f of RUN[p]) f(dt, TIME.t); }
    }
    function frame(now) { try { frameBody(now); } catch (err) { if (errors++ < 5) console.error(err); } requestAnimationFrame(frame); }
    requestAnimationFrame(frame);
    const test = {
      hold: (v) => { TEST.hold = v !== false; },
      step: (n, o) => { TEST.stepping = true; TEST.render = !!(o && o.render); try { for (let i = 0; i < (n || 1); i++) frameBody(performance.now()); } finally { TEST.stepping = false; TEST.render = false; } },
      seconds: (s, o) => test.step(Math.round(s / TEST.dt), o)
    };
    const tap = (el, fn) => { if (el) el.addEventListener('click', (e) => { e.preventDefault(); fn(e); }); };
    return { lastFrame: () => rtB, phase, TIME, renderer, scene, camera, canvas, PIC, F, filters, resize, beforeDraw: (f) => BEFORE.push(f), stats, action, one, LOOK, body, boxes, WORLD, groundAt, blocked, place, test, tap, get rtScene() { return rtScene; } };
  });

  /* ================================================================ PSYCHE
     The persistent subconscious. Ten hidden variables (0..1) that the player never sees as meters, plus memories:
     places, beings, touched things, links, photographs of places, and an archive of past dreams. Saved on the device.

     Behaviour nudges the variables (dl.psyche.observe(event, amount)); the variables shape what comes next (bias()).
     Each dream starts by drifting the variables a little toward a slow-moving temperament, so the subconscious keeps
     a character of its own while the player changes it. */
  DL.module('psyche', (dl) => {
    const KEY = 'dreamloop-psyche-v1';
    const VARS = ['familiarity', 'curiosity', 'anxiety', 'isolation', 'nostalgia', 'absurdity', 'attachment', 'repetition', 'avoidance', 'instability'];
    const BASE = { familiarity: 0.08, curiosity: 0.5, anxiety: 0.18, isolation: 0.3, nostalgia: 0.42, absurdity: 0.2, attachment: 0.3, repetition: 0.08, avoidance: 0.2, instability: 0.15 };
    function fresh() {
      return { version: 1, worldSeed: freshSeed(), dreams: 0, totalTime: 0, v: Object.assign({}, BASE), temper: Object.assign({}, BASE),
        places: {}, beings: {}, objects: {}, links: {}, photos: [], archive: [], marks: {}, anomalies: {} };
    }
    let S = fresh(), canSave = true;
    function load() {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) { const d = JSON.parse(raw); if (d && d.version === 1 && d.v) S = Object.assign(fresh(), d); }
      } catch (err) { canSave = false; }
      for (const k of VARS) if (typeof S.v[k] !== 'number' || !isFinite(S.v[k])) S.v[k] = BASE[k];
    }
    function save() {
      if (!canSave || dl.dev && dl.dev.noSave) return;
      try {
        if (S.archive.length > 40) S.archive = S.archive.slice(-40);
        if (S.photos.length > 14) S.photos = S.photos.slice(-14);
        localStorage.setItem(KEY, JSON.stringify(S));
      } catch (err) {   // full: drop the oldest photographs and try once more
        try { S.photos = S.photos.slice(-4); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e2) { /* the dream goes on unsaved */ }
      }
    }
    function reset() { S = fresh(); save(); }
    load();

    // A nudge saturates softly: pushing up gets harder near 1, down harder near 0.
    function nudge(name, amount) {
      if (!(name in S.v) || !amount) return;
      const v = S.v[name];
      S.v[name] = clamp(v + amount * (amount > 0 ? 1 - v : v), 0, 1);
      session.delta[name] = (session.delta[name] || 0) + amount;
    }
    // What the dreamer's behaviour says. Called by the player, the beings, links and the director.
    const RULES = {
      touch: { curiosity: 0.035, avoidance: -0.01 },
      link: { instability: 0.025, curiosity: 0.01 },
      irrational: { absurdity: 0.05, instability: 0.02 },
      revisit: { familiarity: 0.05, repetition: 0.03 },
      newPlace: { curiosity: 0.03, familiarity: -0.015 },
      loop: { repetition: 0.05, anxiety: 0.015 },
      idle: { isolation: 0.012, anxiety: -0.01, instability: -0.01 },
      run: { anxiety: 0.006, curiosity: 0.002 },
      approach: { attachment: 0.03, avoidance: -0.02 },
      flee: { avoidance: 0.035, anxiety: 0.015 },
      follow: { attachment: 0.04, nostalgia: 0.02 },
      home: { nostalgia: 0.05, attachment: 0.015 },
      dark: { anxiety: 0.03, isolation: 0.01 },
      sky: { absurdity: 0.012, isolation: 0.008 },
      water: { nostalgia: 0.01, anxiety: -0.008 },
      fall: { anxiety: 0.03, instability: 0.04 },
      mirror: { familiarity: -0.02, absurdity: 0.025 },
      falseWake: { instability: 0.06, familiarity: 0.02 },
      deeper: { instability: 0.07, isolation: 0.02 },
      music: { nostalgia: 0.02 },
      crowd: { isolation: -0.02, anxiety: 0.01 },
      empty: { isolation: 0.02 },
      calm: { instability: -0.03, anxiety: -0.02 }
    };
    function observe(event, k) {
      const r = RULES[event]; if (!r) return;
      k = k === undefined ? 1 : k;
      for (const [name, a] of Object.entries(r)) nudge(name, a * k);
      session.events[event] = (session.events[event] || 0) + 1;
    }

    // Derived knobs the rest of the dream reads. Never shown as numbers to the player.
    function bias() {
      const v = S.v;
      return {
        mutation: clamp(v.familiarity * 0.55 + v.instability * 0.45 + v.repetition * 0.15, 0, 1),   // how much a known place changes
        darkness: clamp(v.anxiety * 0.8 + v.isolation * 0.2, 0, 1),
        emptiness: clamp(v.isolation * 0.8 + v.avoidance * 0.2, 0, 1),
        homeward: clamp(v.nostalgia * 0.8 + v.attachment * 0.2, 0, 1),
        irrational: clamp(0.12 + v.absurdity * 0.55 + v.instability * 0.2, 0, 0.85),
        loops: clamp(v.repetition * 0.7 + v.anxiety * 0.2, 0, 1),
        approach: clamp(0.5 + (v.attachment - v.avoidance) * 0.6, 0, 1),   // beings come closer (1) or keep away (0)
        warp: clamp(v.instability * 0.9 + v.absurdity * 0.2, 0, 1),
        novelty: clamp(v.curiosity * 0.7 - v.familiarity * 0.3 + 0.2, 0, 1),
        watchers: clamp(v.anxiety * 0.5 + v.avoidance * 0.3 + v.familiarity * 0.2, 0, 1)
      };
    }

    // The session: what this dream has added. Kept separate so the journal can describe it.
    let session = { delta: {}, events: {}, start: null };
    function beginDream() {
      // The temperament moves slowly toward who the dreamer has been; the variables drift a little toward it.
      for (const k of VARS) {
        S.temper[k] = lerp(S.temper[k], S.v[k], 0.12);
        S.v[k] = lerp(S.v[k], S.temper[k], 0.18);
      }
      session = { delta: {}, events: {}, start: Object.assign({}, S.v) };
      S.dreams++;
      return S.dreams;
    }
    // Memory helpers.
    function place(id) { return S.places[id] || (S.places[id] = { visits: 0, time: 0, first: S.dreams, last: 0, touched: 0, seed: hash(S.worldSeed, 'place', id) }); }
    function being(id) { return S.beings[id] || (S.beings[id] = { seen: 0, met: 0, touched: 0, dreams: [], followed: 0 }); }
    function sawBeing(id) {
      const b = being(id);
      if (b.dreams[b.dreams.length - 1] !== S.dreams) { b.dreams.push(S.dreams); if (b.dreams.length > 30) b.dreams.shift(); b.seen++; }
      return b;
    }
    function touched(key) { S.objects[key] = (S.objects[key] || 0) + 1; return S.objects[key]; }
    function linked(from, to, via) { const k = from + '>' + to; const l = S.links[k] || (S.links[k] = { n: 0, via: {} }); l.n++; l.via[via] = (l.via[via] || 0) + 1; return l; }
    // The thing touched most across all dreams: it starts turning up where it doesn't belong.
    function obsession() {
      let best = null, n = 2;
      for (const [k, c] of Object.entries(S.objects)) if (c > n) { best = k; n = c; }
      return best;
    }
    return { VARS, BASE, RULES, get state() { return S; }, get v() { return S.v; }, get session() { return session; },
      load, save, reset, nudge, observe, bias, beginDream, place, being, sawBeing, touched, linked, obsession,
      replace: (d) => { S = Object.assign(fresh(), d); save(); } };
  });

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

  /* ================================================================ AUDIO
     Every sound is made in the browser (Web Audio), like the engine's own sound, so the game ships no audio files.

     - beds: a place's ambience, made of layers (wind, hum, waves, crickets, cicadas, traffic, crowd, drone, choir,
       fountain, gulls, rain, room, static). A new place crossfades its bed in.
     - music: sparse and generative. The dreamer's motif is made from the world seed and follows them through every
       dream; each place plays it on its own instrument, at its own pace. Music slows with instability, changes
       instrument, is cut off, falls silent, or comes out of an object (a radio, a phone, a music box) instead.
     - voices: syllables through vowel formants: distant conversations, muffled talk through walls, announcements.
     - familiar sounds, slightly wrong: a doorbell, a phone, a school chime, a level crossing, an ice-cream van,
       a mall chime, a train horn, a dog.
     Sounds placed in the world are panned and quietened by distance from the camera. */
  DL.module('audio', (dl) => {
    const A = { ctx: null, on: true, volume: 0.8, rate: 1, layers: [], loops: [], timers: [], muffle: 0 };
    let master, comp, lowpass, verb, verbIn, busAmb, busMusic, busFx, noiseBuf, pinkBuf;
    function unlock() {
      if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {}); return true; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try { A.ctx = new AC(); } catch (err) { return false; }
      const c = A.ctx;
      master = c.createGain(); master.gain.value = A.volume;
      lowpass = c.createBiquadFilter(); lowpass.type = 'lowpass'; lowpass.frequency.value = 18000; lowpass.Q.value = 0.4;
      comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
      master.connect(lowpass); lowpass.connect(comp); comp.connect(c.destination);
      // A long, soft reverb: everything in a dream is a little far away.
      verb = c.createConvolver(); const len = c.sampleRate * 3.2, ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      verb.buffer = ir; verbIn = c.createGain(); verbIn.gain.value = 0.32; verbIn.connect(verb); verb.connect(master);
      busAmb = bus(0.7, 0.15); busMusic = bus(0.55, 0.45); busFx = bus(0.9, 0.3);
      noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      pinkBuf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate); { const d = pinkBuf.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2) * 0.9; } }
      return true;
    }
    function bus(g, send) { const b = A.ctx.createGain(); b.gain.value = g; b.connect(master); const s = A.ctx.createGain(); s.gain.value = send; b.connect(s); s.connect(verbIn); return b; }
    const now = () => A.ctx.currentTime;
    const ok = () => !!A.ctx && A.on;

    // ---- small building blocks
    function env(g, t0, a, peak, d, sustain, r, end) {   // attack / decay / release on a gain param
      g.setValueAtTime(0.0001, t0); g.linearRampToValueAtTime(peak, t0 + a);
      if (d) g.exponentialRampToValueAtTime(Math.max(0.0001, peak * sustain), t0 + a + d);
      if (end) { g.setValueAtTime(Math.max(0.0001, peak * (d ? sustain : 1)), end); g.exponentialRampToValueAtTime(0.0001, end + r); }
    }
    function noiseSrc(pink) { const s = A.ctx.createBufferSource(); s.buffer = pink ? pinkBuf : noiseBuf; s.loop = true; s.loopStart = Math.random(); return s; }
    // A positional output: gain and pan follow a world position relative to the camera every frame.
    function placeAt(pos, out, range) {
      const g = A.ctx.createGain(), p = A.ctx.createStereoPanner ? A.ctx.createStereoPanner() : null;
      g.connect(p || out); if (p) p.connect(out);
      const rec = { g, p, pos: pos ? pos.clone ? pos.clone() : new T.Vector3(pos[0], pos[1], pos[2]) : null, range: range || 30, input: g, dead: false };
      if (rec.pos) { A.loops.push(rec); spatial(rec); }
      return rec;
    }
    const camRight = new T.Vector3(), toS = new T.Vector3();
    function spatial(rec) {
      const cam = dl.core.camera;
      toS.subVectors(rec.pos, cam.position);
      const d = toS.length();
      const k = clamp(1 - d / rec.range, 0, 1);
      rec.g.gain.setTargetAtTime(k * k * (rec.level === undefined ? 1 : rec.level), now(), 0.08);
      if (rec.p) { camRight.set(1, 0, 0).applyQuaternion(cam.quaternion); rec.p.pan.setTargetAtTime(clamp(toS.normalize().dot(camRight), -0.9, 0.9), now(), 0.08); }
    }

    // ---- voices (synth instruments)
    const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const INST = {
      musicbox(t, f, d, g, out) { tone(t, f, 'sine', 0.002, 1.6, g, out); tone(t, f * 4.01, 'sine', 0.002, 0.4, g * 0.25, out); },
      epiano(t, f, d, g, out) { const c = A.ctx, o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), a = c.createGain();
        m.frequency.value = f * 1.0; mg.gain.setValueAtTime(f * 1.4, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 1.2); m.connect(mg); mg.connect(o.frequency);
        o.frequency.value = f; env(a.gain, t, 0.005, g, 2.2, 0.01); o.connect(a); a.connect(out); o.start(t); m.start(t); o.stop(t + 2.4); m.stop(t + 2.4); },
      flute(t, f, d, g, out) { const c = A.ctx, o = c.createOscillator(), a = c.createGain(), v = c.createOscillator(), vg = c.createGain();
        o.type = 'triangle'; o.frequency.value = f; v.frequency.value = 5.2; vg.gain.value = f * 0.008; v.connect(vg); vg.connect(o.frequency);
        env(a.gain, t, 0.09, g * 0.8, 0, 1, 0.25, t + d); o.connect(a); a.connect(out); o.start(t); v.start(t); o.stop(t + d + 0.4); v.stop(t + d + 0.4); },
      organ(t, f, d, g, out) { const c = A.ctx, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; lp.connect(out);
        for (const [m, k] of [[1, 1], [2, 0.5], [3, 0.25]]) tone(t, f * m, 'square', 0.03, d, g * k * 0.25, lp, d); },
      strings(t, f, d, g, out) { const c = A.ctx, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.connect(out);
        for (const det of [-6, 0, 7]) { const o = c.createOscillator(), a = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; env(a.gain, t, 0.5, g * 0.22, 0, 1, 0.9, t + d); o.connect(a); a.connect(lp); o.start(t); o.stop(t + d + 1.2); } },
      marimba(t, f, d, g, out) { tone(t, f, 'sine', 0.002, 0.5, g, out); tone(t, f * 3.9, 'sine', 0.001, 0.08, g * 0.3, out); },
      bell(t, f, d, g, out) { for (const [m, k, dd] of [[1, 1, 3], [2.76, 0.4, 1.6], [5.4, 0.25, 0.8], [0.5, 0.3, 3.5]]) tone(t, f * m, 'sine', 0.002, dd, g * k * 0.6, out); },
      toy(t, f, d, g, out) { tone(t, f, 'square', 0.002, 0.3, g * 0.3, out); tone(t, f * 2, 'sine', 0.002, 0.6, g * 0.3, out); },
      choir(t, f, d, g, out) { voiceTone(t, f, d, g, out, ['a', 'o', 'u'][Math.floor(Math.random() * 3)]); },
      square(t, f, d, g, out) { tone(t, f, 'square', 0.004, d, g * 0.22, out, d); }
    };
    function tone(t, f, type, a, decay, g, out, hold) {
      const c = A.ctx, o = c.createOscillator(), e = c.createGain();
      o.type = type; o.frequency.value = f;
      if (hold) env(e.gain, t, a, g, 0, 1, 0.12, t + hold); else env(e.gain, t, a, g, decay, 0.001);
      o.connect(e); e.connect(out); o.start(t); o.stop(t + (hold || 0) + decay + 0.3);
      return o;
    }
    const VOWELS = { a: [800, 1150], e: [400, 1600], i: [300, 2300], o: [450, 800], u: [325, 700] };
    function voiceTone(t, f, d, g, out, vowel) {
      const c = A.ctx, o = c.createOscillator(), e = c.createGain(), F = VOWELS[vowel] || VOWELS.a;
      o.type = 'sawtooth'; o.frequency.value = f;
      const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 4.6; vg.gain.value = f * 0.01; v.connect(vg); vg.connect(o.frequency);
      env(e.gain, t, 0.35, g * 0.5, 0, 1, 0.7, t + d);
      for (const fr of F) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = 9; o.connect(b); b.connect(e); }
      e.connect(out); o.start(t); v.start(t); o.stop(t + d + 1); v.stop(t + d + 1);
    }

    // ---- familiar sounds, slightly wrong
    const SFX = {
      doorbell(t, out, k) { INST.bell(t, NOTE(76), 1, 0.5 * k, out); INST.bell(t + 0.55, NOTE(72), 1, 0.5 * k, out); },
      phone(t, out, k) { for (let i = 0; i < 2; i++) { const c = A.ctx, o1 = c.createOscillator(), o2 = c.createOscillator(), e = c.createGain(), am = c.createOscillator(), ag = c.createGain();
        o1.frequency.value = 440; o2.frequency.value = 482; am.frequency.value = 20; ag.gain.value = 0.5; am.connect(ag); ag.connect(e.gain);
        env(e.gain, t + i * 0.55, 0.01, 0.12 * k, 0, 1, 0.05, t + i * 0.55 + 0.42); o1.connect(e); o2.connect(e); e.connect(out);
        for (const o of [o1, o2, am]) { o.start(t + i * 0.55); o.stop(t + i * 0.55 + 0.6); } } },
      chime(t, out, k) { [64, 60, 62, 55, 55, 62, 64, 60].forEach((n, i) => INST.bell(t + i * 0.62 * A.rate, NOTE(n), 1, 0.35 * k, out)); },
      crossing(t, out, k) { for (let i = 0; i < 6; i++) { tone(t + i * 0.42, 740, 'square', 0.002, 0.35, 0.08 * k, out); tone(t + i * 0.42, 1110, 'sine', 0.002, 0.3, 0.06 * k, out); } },
      icecream(t, out, k) { [72, 74, 76, 72, 76, 77, 79, 0, 79, 77, 76, 74, 72].forEach((n, i) => { if (n) INST.toy(t + i * 0.24 * A.rate, NOTE(n) * (1 + Math.sin(i) * 0.012), 0.2, 0.5 * k, out); }); },
      mallchime(t, out, k) { [79, 76, 72].forEach((n, i) => INST.bell(t + i * 0.45, NOTE(n), 1, 0.4 * k, out)); },
      horn(t, out, k) { for (const n of [58, 62]) tone(t, NOTE(n), 'sawtooth', 0.1, 0, 0.07 * k, out, 1.6); },
      bark(t, out, k) { for (let i = 0; i < 2; i++) burst(t + i * 0.28, 0.12, 700, 4, 0.5 * k, out, 900); },
      knock(t, out, k) { for (let i = 0; i < 3; i++) burst(t + i * 0.2, 0.06, 220, 2, 0.7 * k, out); },
      thud(t, out, k) { tone(t, 70, 'sine', 0.002, 0.4, 0.6 * k, out); burst(t, 0.08, 300, 1, 0.3 * k, out); },
      creak(t, out, k) { const c = A.ctx, o = c.createOscillator(), e = c.createGain(), b = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(140, t + 0.6);
        b.type = 'bandpass'; b.frequency.value = 900; b.Q.value = 6; env(e.gain, t, 0.05, 0.25 * k, 0, 1, 0.2, t + 0.6); o.connect(b); b.connect(e); e.connect(out); o.start(t); o.stop(t + 1); },
      whoosh(t, out, k) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), e = c.createGain(); b.type = 'bandpass'; b.Q.value = 1.4; b.frequency.setValueAtTime(300, t); b.frequency.exponentialRampToValueAtTime(3000, t + 0.9); b.frequency.exponentialRampToValueAtTime(200, t + 1.8);
        env(e.gain, t, 0.6, 0.45 * k, 0, 1, 0.9, t + 0.9); s.connect(b); b.connect(e); e.connect(out); s.start(t); s.stop(t + 2); },
      swell(t, out, k) { for (const n of [48, 55, 60, 64, 71]) { const c = A.ctx, o = c.createOscillator(), e = c.createGain(); o.type = 'sine'; o.frequency.value = NOTE(n); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.06 * k, t + 1.6); e.gain.exponentialRampToValueAtTime(0.0001, t + 1.9); o.connect(e); e.connect(out); o.start(t); o.stop(t + 2); } },
      tapestop(t, out, k) { const c = A.ctx, o = c.createOscillator(), e = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.4); env(e.gain, t, 0.01, 0.2 * k, 0, 1, 0.3, t + 1.3); o.connect(e); e.connect(out); o.start(t); o.stop(t + 1.8); },
      heartbeat(t, out, k) { for (let i = 0; i < 2; i++) tone(t + i * 0.22, 52, 'sine', 0.005, 0.25, 0.5 * k, out); },
      blip(t, out, k) { tone(t, 1320, 'sine', 0.002, 0.15, 0.12 * k, out); },
      touch(t, out, k) { INST.bell(t, NOTE(84 + Math.floor(Math.random() * 3) * 2), 1, 0.12 * k, out); },
      splash(t, out, k) { burst(t, 0.35, 1800, 0.6, 0.35 * k, out); },
      static(t, out, k) { burst(t, 0.6, 3000, 0.3, 0.18 * k, out); },
      choir(t, out, k) { const r = Math.floor(Math.random() * 3); for (const n of [[57, 60, 64], [55, 59, 62], [53, 57, 60]][r]) voiceTone(t, NOTE(n + 12), 3.2, 0.45 * k, out, ['o', 'a', 'u'][r]); },
      chimeUp(t, out, k) { [72, 76, 79, 84].forEach((n, i) => INST.bell(t + i * 0.12, NOTE(n), 1, 0.25 * k, out)); },
      hum(t, out, k) { tone(t, 55, 'sine', 0.8, 0, 0.25 * k, out, 2.5); tone(t, 82.5, 'sine', 0.8, 0, 0.12 * k, out, 2.5); }
    };
    function burst(t, d, f, q, g, out, f2) {
      const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), e = c.createGain();
      b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q;
      env(e.gain, t, 0.005, g, d, 0.01); s.connect(b); b.connect(e); e.connect(out); s.start(t); s.stop(t + d + 0.1);
    }
    // play('doorbell', { at: [x, y, z] | Vector3, k, range, delay })
    function play(name, o) {
      if (!ok() || !SFX[name]) return;
      o = o || {};
      let out = busFx;
      if (o.at) { const r = placeAt(o.at, busFx, o.range || 40); out = r.input; setTimeout(() => { r.dead = true; }, 9000); }
      if (o.muffled) { const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(out); out = lp; }
      SFX[name](now() + (o.delay || 0), out, o.k === undefined ? 1 : o.k);
    }

    // ---- talk: a run of syllables with a pitch contour, through vowel formants
    function speak(o) {
      if (!ok()) return 0;
      o = o || {};
      const c = A.ctx, r = rngOf('speak', o.seed === undefined ? Math.random() : o.seed);
      let out = busFx;
      if (o.at) { const rec = placeAt(o.at, busFx, o.range || 22); out = rec.input; setTimeout(() => { rec.dead = true; }, (o.dur || 3) * 1000 + 3000); }
      if (o.muffled || o.radio) { const lp = c.createBiquadFilter(); lp.type = o.radio ? 'bandpass' : 'lowpass'; lp.frequency.value = o.radio ? 1400 : 650; lp.Q.value = o.radio ? 1.2 : 0.5; lp.connect(out); out = lp; }
      const base = o.pitch || r.range(105, 230), dur = o.dur || r.range(1.6, 3.6), rate = (o.rate || 1) * A.rate;
      let t = now() + (o.delay || 0) + 0.05, end = t + dur;
      while (t < end) {
        const sd = r.range(0.07, 0.19) / rate, vow = r.pick(Object.keys(VOWELS)), F = VOWELS[vow];
        const osc = c.createOscillator(), e = c.createGain();
        osc.type = 'sawtooth';
        const f0 = base * (1 + Math.sin((t - end + dur) * 2.3) * 0.12 + r.range(-0.06, 0.06));
        osc.frequency.setValueAtTime(f0, t); osc.frequency.linearRampToValueAtTime(f0 * r.range(0.9, 1.08), t + sd);
        env(e.gain, t, 0.015, (o.k || 0.5) * 0.16, 0, 1, 0.04, t + sd);
        for (const fr of F) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr * r.range(0.9, 1.1) * (o.child ? 1.25 : 1); b.Q.value = 7; osc.connect(b); b.connect(e); }
        e.connect(out); osc.start(t); osc.stop(t + sd + 0.1);
        t += sd + (r.chance(0.18) ? r.range(0.12, 0.4) / rate : 0.01);
      }
      return dur;
    }

    // ---- ambience beds: layers that loop until the place changes
    const LAYER = {
      wind(o) { const c = A.ctx, s = noiseSrc(true), b = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        b.type = 'bandpass'; b.frequency.value = o.f || 400; b.Q.value = 0.8; l.frequency.value = 0.07; lg.gain.value = (o.f || 400) * 0.6; l.connect(lg); lg.connect(b.frequency);
        g.gain.value = (o.k || 0.5) * 0.5; s.connect(b); b.connect(g); s.start(); l.start(); return { out: g, nodes: [s, l] }; },
      hum(o) { const c = A.ctx, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; lp.connect(g); g.gain.value = (o.k || 0.4) * 0.12;
        const a = c.createOscillator(), b = c.createOscillator(); a.type = 'sawtooth'; a.frequency.value = o.f || 60; b.type = 'sine'; b.frequency.value = (o.f || 60) * 2.003; a.connect(lp); b.connect(lp);
        const s = noiseSrc(true), sb = c.createBiquadFilter(); sb.type = 'lowpass'; sb.frequency.value = 700; const sg = c.createGain(); sg.gain.value = 0.6; s.connect(sb); sb.connect(sg); sg.connect(g);
        a.start(); b.start(); s.start(); return { out: g, nodes: [a, b, s] }; },
      waves(o) { const c = A.ctx, s = noiseSrc(true), lp = c.createBiquadFilter(), g = c.createGain(), sw = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        lp.type = 'lowpass'; lp.frequency.value = 900; l.frequency.value = o.rate || 0.11; lg.gain.value = 0.45; l.connect(lg); lg.connect(sw.gain); sw.gain.value = 0.55;
        g.gain.value = (o.k || 0.6) * 0.9; s.connect(lp); lp.connect(sw); sw.connect(g); s.start(); l.start(); return { out: g, nodes: [s, l] }; },
      rain(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(); b.type = 'highpass'; b.frequency.value = 1800; g.gain.value = (o.k || 0.5) * 0.25; s.connect(b); b.connect(g); s.start(); return { out: g, nodes: [s] }; },
      fountain(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = 2400; b.Q.value = 0.5; g.gain.value = (o.k || 0.5) * 0.4; s.connect(b); b.connect(g); s.start(); return { out: g, nodes: [s], at: o.at }; },
      drone(o) { const c = A.ctx, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.bright || 600; lp.connect(g); g.gain.value = (o.k || 0.5) * 0.07;
        const nodes = (o.notes || [36, 43, 48, 55]).map((n, i) => { const x = c.createOscillator(); x.type = i % 2 ? 'triangle' : 'sawtooth'; x.frequency.value = NOTE(n); x.detune.value = (i - 1.5) * 5; x.connect(lp); x.start(); return x; });
        const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.05; lg.gain.value = 300; l.connect(lg); lg.connect(lp.frequency); l.start(); nodes.push(l);
        return { out: g, nodes }; },
      choir(o) { const c = A.ctx, g = c.createGain(); g.gain.value = (o.k || 0.4) * 0.25; const nodes = [];
        for (const n of o.notes || [57, 60, 64]) { const x = c.createOscillator(); x.type = 'sawtooth'; x.frequency.value = NOTE(n); x.detune.value = Math.random() * 12 - 6;
          for (const fr of VOWELS[o.vowel || 'o']) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = 10; x.connect(b); b.connect(g); } x.start(); nodes.push(x); }
        return { out: g, nodes }; },
      room(o) { return LAYER.hum({ f: 50, k: (o.k || 0.3) * 0.5 }); },
      static(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = 2500; b.Q.value = 0.4; g.gain.value = (o.k || 0.3) * 0.15; s.connect(b); b.connect(g); s.start(); return { out: g, nodes: [s], at: o.at }; },
      // Event layers: a timer fires a little sound now and then.
      crickets(o) { return { every: [0.15, 0.9], fire: (t, out) => { const f = (o.f || 4200) * (1 + Math.random() * 0.06); for (let i = 0; i < 3; i++) tone(t + i * 0.045, f, 'sine', 0.003, 0.03, (o.k || 0.4) * 0.05, out); } }; },
      cicadas(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(), am = c.createOscillator(), ag = c.createGain(), sw = c.createOscillator(), swg = c.createGain();
        b.type = 'bandpass'; b.frequency.value = 5200; b.Q.value = 3; am.frequency.value = 38; ag.gain.value = 0.5; am.connect(ag); ag.connect(g.gain); g.gain.value = 0.5;
        sw.frequency.value = 0.09; swg.gain.value = 0.45; const out = c.createGain(); out.gain.value = (o.k || 0.4) * 0.22; sw.connect(swg); swg.connect(out.gain);
        s.connect(b); b.connect(g); g.connect(out); s.start(); am.start(); sw.start(); return { out, nodes: [s, am, sw] }; },
      traffic(o) { return { every: [4, 11], fire: (t, out) => { const c = A.ctx, s = noiseSrc(true), lp = c.createBiquadFilter(), e = c.createGain(); lp.type = 'lowpass'; lp.frequency.value = 500;
        e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime((o.k || 0.4) * 0.35, t + 2.2); e.gain.exponentialRampToValueAtTime(0.0001, t + 4.6); s.connect(lp); lp.connect(e); e.connect(out); s.start(t); s.stop(t + 4.8); } }; },
      gulls(o) { return { every: [3, 9], fire: (t, out) => { for (let i = 0; i < 3; i++) { const c = A.ctx, x = c.createOscillator(), e = c.createGain(); x.type = 'triangle'; x.frequency.setValueAtTime(1500, t + i * 0.3); x.frequency.exponentialRampToValueAtTime(900, t + i * 0.3 + 0.25);
        env(e.gain, t + i * 0.3, 0.02, (o.k || 0.4) * 0.05, 0.25, 0.01); x.connect(e); e.connect(out); x.start(t + i * 0.3); x.stop(t + i * 0.3 + 0.4); } } }; },
      birds(o) { return { every: [1.5, 6], fire: (t, out) => { for (let i = 0; i < 4; i++) tone(t + i * 0.09, 2600 + Math.random() * 1400, 'sine', 0.003, 0.06, (o.k || 0.3) * 0.05, out); } }; },
      crowd(o) { return { every: [0.6, 1.6], fire: () => speak({ dur: 1.4 + Math.random() * 1.5, k: (o.k || 0.3) * 0.5, muffled: true, delay: Math.random() * 0.3 }) }; },
      talk(o) { return { every: [6, 16], fire: () => speak({ at: o.at, dur: 2 + Math.random() * 3, k: o.k || 0.5, muffled: o.muffled !== false, range: o.range || 18 }) }; },
      dogs(o) { return { every: [9, 26], fire: (t, out) => SFX.bark(t, out, (o.k || 0.3) * 0.4) }; },
      clock(o) { return { every: [1, 1], fire: (t, out) => burst(t, 0.02, 3000, 3, (o.k || 0.3) * 0.25, out) }; },
      chimes(o) { return { every: [2, 7], fire: (t, out) => { const n = [84, 86, 88, 91, 93]; for (let i = 0; i < 3; i++) INST.bell(t + i * Math.random() * 0.6, NOTE(n[Math.floor(Math.random() * n.length)]), 1, (o.k || 0.3) * 0.12, out); } }; },
      distant(o) { return { every: [14, 40], fire: (t, out) => { const n = o.sounds || ['horn', 'crossing', 'chime', 'icecream', 'doorbell']; SFX[n[Math.floor(Math.random() * n.length)]](t, out, (o.k || 0.3) * 0.35); } }; }
    };
    let BED = [];
    function setBed(layers, fade) {
      if (!ok()) { A.pendingBed = layers; return; }
      fade = fade === undefined ? 2.5 : fade;
      const old = BED; BED = [];
      for (const L of old) stopLayer(L, fade);
      for (const spec of layers || []) {
        const def = LAYER[spec.type]; if (!def) continue;
        const L = def(spec) || {};
        L.spec = spec;
        const out = spec.at ? placeAt(spec.at, busAmb, spec.range || 30) : { input: busAmb };
        L.place = spec.at ? out : null;
        L.gain = A.ctx.createGain(); L.gain.gain.setValueAtTime(0.0001, now()); L.gain.gain.exponentialRampToValueAtTime(1, now() + Math.max(0.05, fade));
        L.gain.connect(out.input);
        if (L.out) L.out.connect(L.gain);
        if (L.every) L.next = now() + Math.random() * L.every[1];
        BED.push(L);
      }
    }
    function stopLayer(L, fade) {
      if (!L.gain) return;
      const t = now();
      try { L.gain.gain.cancelScheduledValues(t); L.gain.gain.setValueAtTime(Math.max(0.0001, L.gain.gain.value), t); L.gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, fade)); } catch (err) { /* ok */ }
      setTimeout(() => { for (const n of L.nodes || []) { try { n.stop(); } catch (err) { /* already stopped */ } } try { L.gain.disconnect(); } catch (err) { /* gone */ } if (L.place) L.place.dead = true; }, (fade + 0.2) * 1000);
      L.every = null;
    }

    // ---- music: the dreamer's motif, played sparsely
    const MODES = { lydian: [0, 2, 4, 6, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], major: [0, 2, 4, 5, 7, 9, 11], penta: [0, 2, 4, 7, 9], minor: [0, 2, 3, 5, 7, 8, 10], whole: [0, 2, 4, 6, 8, 10], japanese: [0, 1, 5, 7, 8] };
    const MUS = { piece: null, next: 0, step: 0, phrase: 0, silentUntil: 0, src: null, out: null, motif: null };
    function motif() {
      if (MUS.motif) return MUS.motif;
      const r = rngOf('motif', dl.psyche.state.worldSeed);
      const len = r.int(5, 8), notes = [], durs = [];
      let d = r.int(0, 4);
      for (let i = 0; i < len; i++) { notes.push(d); durs.push(r.pick([1, 1, 1, 2, 2, 3])); d += r.pick([-2, -1, 1, 1, 2, 3, -3, 0]); d = clamp(d, -2, 9); }
      MUS.motif = { notes, durs, mode: r.pick(['lydian', 'dorian', 'major', 'penta']), root: r.int(57, 64) };
      return MUS.motif;
    }
    // piece: { inst, tempo (beats/s), transpose, mode, transform: normal|slow|reverse|fragment|invert, density 0..1, bass, at (a world position) }
    function setMusic(piece) {
      MUS.piece = piece;
      if (MUS.src) { MUS.src.dead = true; MUS.src = null; }
      if (!ok() || !piece) return;
      MUS.out = busMusic;
      if (piece.at) { MUS.src = placeAt(piece.at, busMusic, piece.range || 26); MUS.out = MUS.src.input; }
      MUS.next = now() + (piece.delay || 1.5); MUS.step = 0; MUS.phrase = 0;
    }
    function noteFreq(deg, mode, root, transpose) {
      const sc = MODES[mode] || MODES.major, n = sc.length;
      const oct = Math.floor(deg / n), idx = ((deg % n) + n) % n;
      return NOTE(root + (transpose || 0) + oct * 12 + sc[idx]);
    }
    function musicTick() {
      const P = MUS.piece; if (!P || !ok()) return;
      const t = now();
      if (t < MUS.silentUntil) return;
      while (MUS.next < t + 0.25) {
        const M = motif();
        let notes = M.notes, durs = M.durs;
        if (P.transform === 'reverse') { notes = notes.slice().reverse(); durs = durs.slice().reverse(); }
        if (P.transform === 'invert') notes = notes.map((x) => 6 - x);
        const len = P.transform === 'fragment' ? Math.min(3, notes.length) : notes.length;
        const beat = 1 / ((P.tempo || 1.6) * A.rate * (P.transform === 'slow' ? 0.55 : 1));
        if (MUS.step >= len) {
          MUS.step = 0; MUS.phrase++;
          // sparse: rests between phrases, sometimes a long silence
          const rest = beat * (4 + Math.random() * 8) + (Math.random() < 0.25 * (1 - (P.density || 0.5)) ? 8 + Math.random() * 18 : 0);
          MUS.next += rest;
          if (P.bass) INST.strings(MUS.next, noteFreq(0, M.mode || P.mode, M.root - 24, P.transpose), beat * 6, 0.5, MUS.out);
          continue;
        }
        const i = MUS.step;
        if (Math.random() < (P.density === undefined ? 0.85 : 0.55 + P.density * 0.45)) {
          const f = noteFreq(notes[i] + (P.octave || 0) * 7, P.mode || M.mode, M.root, P.transpose) * (P.detune ? 1 + (Math.random() - 0.5) * P.detune : 1);
          (INST[P.inst] || INST.musicbox)(MUS.next, f, beat * durs[i] * 0.9, (P.k || 0.5), MUS.out);
          if (P.harmony && Math.random() < 0.5) (INST[P.inst] || INST.musicbox)(MUS.next, noteFreq(notes[i] - 2, P.mode || M.mode, M.root, P.transpose), beat * durs[i] * 0.9, (P.k || 0.5) * 0.5, MUS.out);
        }
        MUS.next += beat * durs[i];
        MUS.step++;
      }
    }
    const silence = (s) => { if (A.ctx) MUS.silentUntil = now() + s; };

    // ---- each frame: positional sounds follow the camera; event layers fire; the music schedules ahead
    dl.core.phase('ui', (dt) => {
      if (!A.ctx) return;
      for (let i = A.loops.length - 1; i >= 0; i--) { const r = A.loops[i]; if (r.dead) { try { r.g.disconnect(); } catch (err) { /* gone */ } A.loops.splice(i, 1); } else spatial(r); }
      const t = now();
      for (const L of BED) if (L.every && t >= L.next) { L.fire(L.next, L.gain); L.next = t + (L.every[0] + Math.random() * (L.every[1] - L.every[0])) / A.rate; }
      musicTick();
      lowpass.frequency.setTargetAtTime(lerp(18000, 500, A.muffle), t, 0.2);
    });
    const setMuffle = (k) => { A.muffle = clamp(k, 0, 1); };
    const setRate = (r) => { A.rate = clamp(r, 0.3, 1.5); };
    const fadeAll = (s) => { if (!A.ctx) return; master.gain.cancelScheduledValues(now()); master.gain.setValueAtTime(master.gain.value, now()); master.gain.linearRampToValueAtTime(0.0001, now() + s); };
    const restore = (s) => { if (!A.ctx) return; master.gain.cancelScheduledValues(now()); master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now()); master.gain.linearRampToValueAtTime(A.on ? A.volume : 0, now() + (s || 0.5)); };
    const toggle = () => { A.on = !A.on; if (A.ctx) master.gain.value = A.on ? A.volume : 0; return A.on; };
    // A sound that keeps playing from a place (a radio, a ringing phone, a TV): returns { stop }.
    function loopAt(pos, kind, o) {
      if (!ok()) return { stop() {} };
      o = o || {};
      const rec = placeAt(pos, busFx, o.range || 16);
      let alive = true, next = now();
      const tick = () => {
        if (!alive) return;
        if (now() >= next) {
          if (kind === 'phone') { SFX.phone(now(), rec.input, o.k || 1); next = now() + 3; }
          else if (kind === 'talk') { next = now() + 4 + Math.random() * 3; speakInto(rec.input, o); }
          else if (kind === 'static') { burst(now(), 1.2, 2600, 0.3, (o.k || 0.4) * 0.15, rec.input); next = now() + 1.1; }
          else if (SFX[kind]) { SFX[kind](now(), rec.input, o.k || 1); next = now() + (o.every || 5); }
        }
        if (alive) setTimeout(tick, 120);
      };
      tick();
      return { stop() { alive = false; rec.dead = true; }, rec };
    }
    function speakInto(out, o) {   // talk routed through an existing positional output
      const c = A.ctx, r = rngOf('talk', Math.random()), base = o.pitch || r.range(110, 220);
      let t = now() + 0.05; const end = t + 2 + r() * 2;
      const lp = c.createBiquadFilter(); lp.type = o.radio ? 'bandpass' : 'lowpass'; lp.frequency.value = o.radio ? 1500 : 900; lp.connect(out);
      while (t < end) { const sd = r.range(0.07, 0.18), F = VOWELS[r.pick(Object.keys(VOWELS))]; const osc = c.createOscillator(), e = c.createGain(); osc.type = 'sawtooth'; osc.frequency.value = base * r.range(0.9, 1.12);
        env(e.gain, t, 0.015, (o.k || 0.5) * 0.18, 0, 1, 0.04, t + sd); for (const fr of F) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = 7; osc.connect(b); b.connect(e); } e.connect(lp); osc.start(t); osc.stop(t + sd + 0.1); t += sd + (r.chance(0.2) ? 0.25 : 0.01); }
    }
    return { A, unlock, play, speak, setBed, setMusic, silence, setMuffle, setRate, fadeAll, restore, toggle, loopAt, motif, INST, SFX, LAYER,
      get music() { return MUS.piece; }, get ctx() { return A.ctx; },
      pending: () => { if (A.pendingBed) { const b = A.pendingBed; A.pendingBed = null; setBed(b, 1); } if (MUS.piece && !MUS.out) setMusic(MUS.piece); } };
  });

  /* ================================================================ WORLD
     The place registry and the container one visit lives in.

       dl.world.define({ id, name, short, color, motifs, anomalies, look(m) -> { sky, fog, filters }, bed(m), music(m, r), build(w, m, r) })

     build() fills w: w.add(object3d), w.each((dt, t) => ...), w.touch({ at, r, verb, motifs, key, use, gaze, bump, reach }),
     w.anchor(name, x, y, z, yaw, tags), w.zone({ x0, x1, z0, z1, y0, y1 }, enter, leave), w.box(...) colliders, and
     w.ground / w.blocked for how the walker stands in it (a height function, a distance field, or boxes). */
  DL.module('world', (dl) => {
    const PLACES = {}, ORDER = [];
    function define(p) { PLACES[p.id] = Object.assign({ motifs: {}, anomalies: [] }, p); ORDER.push(p.id); }
    const V = new T.Vector3();
    function makeWorld(m, r) {
      const root = new T.Group(); dl.core.scene.add(root);
      const w = { root, m, r, touches: [], anchors: {}, anchorList: [], updaters: [], zones: [], disposers: [], boxes: [], ground: null, blocked: null, data: {}, lights: [], disposed: false,
        add(o) { root.add(o); return o; },
        each(f) { w.updaters.push(f); return f; },
        onDispose(f) { w.disposers.push(f); },
        touch(spec) { const t = Object.assign({ r: 0.6, verb: 'touch', motifs: [], reach: 3.5, gaze: 0, gazeT: 0, bump: false, live: true, used: 0 }, spec); t.key = t.key || (t.motifs[0] || 'thing') + ':' + w.touches.length; w.touches.push(t); return t; },
        untouch(t) { t.live = false; const i = w.touches.indexOf(t); if (i >= 0) w.touches.splice(i, 1); },
        anchor(name, x, y, z, yaw, tags) { const a = { name, x, y, z, yaw: yaw || 0, tags: tags || [] }; w.anchors[name] = a; w.anchorList.push(a); return a; },
        zone(area, enter, leave) { const z = Object.assign({ y0: -1e9, y1: 1e9, in: false }, area, { enter, leave }); w.zones.push(z); return z; },
        box(x0, y0, z0, x1, y1, z1) { const b = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) }; w.boxes.push(b); return b; },
        light(color, k, dist, x, y, z, shadow) { const l = new T.PointLight(color, k, dist, 1.4); l.position.set(x, y, z); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.002; } root.add(l); w.lights.push(l); return l; },
        posOf(t) { return typeof t.at === 'function' ? t.at(V) : t.at.isVector3 ? t.at : t.at.getWorldPosition ? t.at.getWorldPosition(V) : V.set(t.at[0], t.at[1], t.at[2]); },
        update(dt, t) {
          for (const f of w.updaters.slice()) { try { f(dt, t); } catch (err) { console.error(err); } }
          const P = dl.core.body.pos;
          for (const z of w.zones.slice()) {
            const inside = P.x > z.x0 && P.x < z.x1 && P.z > z.z0 && P.z < z.z1 && P.y >= z.y0 && P.y <= z.y1;
            if (inside && !z.in) { z.in = true; if (z.enter) z.enter(z); } else if (!inside && z.in) { z.in = false; if (z.leave) z.leave(z); }
          }
        },
        dispose() {
          if (w.disposed) return; w.disposed = true;
          for (const f of w.disposers) { try { f(); } catch (err) { console.error(err); } }
          root.traverse((o) => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.material && o.material.userData && o.material.userData.own) o.material.dispose(); });
          root.removeFromParent();
          w.touches.length = 0; w.zones.length = 0; w.updaters.length = 0;
        }
      };
      return w;
    }
    // Mount a world on the walker: its ground, its walls, its boxes.
    function mount(w) {
      const C = dl.core;
      C.WORLD.ground = w.ground; C.WORLD.blocked = w.blocked; C.WORLD.room = w.room || 400;
      C.boxes.length = 0; for (const b of w.boxes) C.boxes.push(b);
    }
    return { define, PLACES, ORDER, get: (id) => PLACES[id], list: () => ORDER.slice(), makeWorld, mount };
  });

  /* ================================================================ BEINGS
     Inhabitants made of particles: thousands of glowing points sampled over a body (capsules for a torso, head and
     limbs), so dense they read as figures. Limbs swing in the vertex shader (each point knows its part and pivot);
     a scatter value blows the body apart into a cloud and back. They keep identities across dreams (the psyche).

       keeper    a tall cloaked figure carrying a light; walks ahead and waits; follow it and it takes you somewhere
       choir     five small figures in a ring who hum when you come near
       echo      you, twenty seconds ago, walking where you walked
       stag      a stag of light that runs when you come close
       whale     a whale drifting through the sky
       watcher   far off, faceless; closer each time you look away; gone when you get there
       sleeper   someone asleep on the ground; lie down beside them and the dream goes deeper
       moths     a cloud that gathers into a face when you stand still */
  DL.module('beings', (dl) => {
    const NAMES = { keeper: 'the one who carries a light', choir: 'the little choir', echo: 'someone walking where I had walked', stag: 'the stag made of light',
      whale: 'the whale in the sky', watcher: 'the tall one far away', sleeper: 'someone sleeping', moths: 'the moths that made a face' };
    const LIST = [];
    const V = new T.Vector3(), V2 = new T.Vector3();

    // ---- bodies as capsules: [ax, ay, az, bx, by, bz, radius, part]
    function humanoid(h, o) {
      o = o || {}; const k = h / 1.75, w = o.wide || 1;
      return { segs: [
        [0, 0.95 * k, 0, 0, 1.42 * k, 0, 0.16 * k * w, 0],                 // torso
        [0, 1.6 * k, 0, 0, 1.62 * k, 0, 0.12 * k, 1],                     // head
        [-0.22 * k * w, 1.4 * k, 0, -0.26 * k * w, 0.85 * k, 0.02, 0.05 * k, 2], [0.22 * k * w, 1.4 * k, 0, 0.26 * k * w, 0.85 * k, 0.02, 0.05 * k, 3],
        [-0.1 * k, 0.92 * k, 0, -0.11 * k, 0.04, 0, 0.065 * k, 4], [0.1 * k, 0.92 * k, 0, 0.11 * k, 0.04, 0, 0.065 * k, 5]
      ].concat(o.cloak ? [[0, 1.3 * k, 0, 0, 0.1, 0, 0.34 * k, 0]] : []).concat(o.extra || []),
      pivots: [[0, 0, 0], [0, 1.45 * k, 0], [-0.22 * k * w, 1.4 * k, 0], [0.22 * k * w, 1.4 * k, 0], [-0.1 * k, 0.92 * k, 0], [0.1 * k, 0.92 * k, 0], [0, 0, 0]] };
    }
    function stagShape() {
      const segs = [[0, 1.1, -0.55, 0, 1.15, 0.5, 0.26, 0], [0, 1.3, 0.55, 0, 1.75, 0.85, 0.09, 0], [0, 1.8, 0.85, 0, 1.75, 1.15, 0.1, 1],
        [-0.15, 1.0, 0.4, -0.15, 0.03, 0.42, 0.05, 2], [0.15, 1.0, 0.4, 0.15, 0.03, 0.42, 0.05, 3], [-0.15, 1.0, -0.45, -0.15, 0.03, -0.5, 0.05, 4], [0.15, 1.0, -0.45, 0.15, 0.03, -0.5, 0.05, 5]];
      for (const s of [-1, 1]) { segs.push([s * 0.08, 1.9, 0.85, s * 0.35, 2.4, 0.75, 0.025, 6], [s * 0.35, 2.4, 0.75, s * 0.55, 2.7, 0.9, 0.02, 6], [s * 0.25, 2.25, 0.78, s * 0.45, 2.35, 1.05, 0.02, 6], [s * 0.42, 2.55, 0.8, s * 0.3, 2.85, 0.6, 0.018, 6]); }
      return { segs, pivots: [[0, 0, 0], [0, 1.75, 0.85], [-0.15, 1.0, 0.4], [0.15, 1.0, 0.4], [-0.15, 1.0, -0.45], [0.15, 1.0, -0.45], [0, 1.8, 0.85]] };
    }
    function whaleShape() {
      const segs = [];
      for (let i = 0; i < 8; i++) { const z0 = -6 + i * 1.6, r = Math.sin((i + 0.5) / 8 * Math.PI) * 1.9 + 0.3; segs.push([0, 0, z0, 0, -0.1, z0 + 1.6, r, 0]); }
      segs.push([0, 0, -6, -2.2, 0.2, -7.4, 0.25, 6], [0, 0, -6, 2.2, 0.2, -7.4, 0.25, 6], [-1.4, -0.6, 2, -3.6, -1.2, 0.8, 0.22, 2], [1.4, -0.6, 2, 3.6, -1.2, 0.8, 0.22, 3]);
      return { segs, pivots: [[0, 0, 0], [0, 0, 0], [-1.4, -0.6, 2], [1.4, -0.6, 2], [0, 0, 0], [0, 0, 0], [0, 0, -6]] };
    }
    function sample(shape, n, r) {
      const segs = shape.segs, weights = segs.map((s) => Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]) * s[6] + s[6] * s[6] * 2);
      const total = weights.reduce((a, b) => a + b, 0);
      const pos = new Float32Array(n * 3), rnd = new Float32Array(n * 3), part = new Float32Array(n);
      const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), q = new T.Vector3();
      for (let i = 0; i < n; i++) {
        let x = r() * total, si = 0; while (x > weights[si] && si < segs.length - 1) { x -= weights[si]; si++; }
        const s = segs[si]; a.set(s[0], s[1], s[2]); b.set(s[3], s[4], s[5]);
        const t = r(); q.lerpVectors(a, b, t);
        d.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(s[6] * (0.75 + r() * 0.25));
        q.add(d);
        pos.set([q.x, q.y, q.z], i * 3); rnd.set([r(), r(), r()], i * 3); part[i] = s[7];
      }
      return { pos, rnd, part };
    }
    function particleBody(shape, n, colA, colB, r, o) {
      o = o || {};
      const s = sample(shape, n, r);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(s.pos, 3)); geo.setAttribute('aRand', new T.BufferAttribute(s.rnd, 3)); geo.setAttribute('aPart', new T.BufferAttribute(s.part, 1));
      const mat = new T.ShaderMaterial({
        uniforms: { uLimb: { value: [0, 0, 0, 0, 0, 0, 0] }, uPivot: { value: shape.pivots.map((p) => new T.Vector3(p[0], p[1], p[2])) }, uScatter: { value: o.scatter || 0 }, uTime: { value: 0 },
          uSize: { value: o.size || 0.06 }, uColA: { value: new T.Color(colA) }, uColB: { value: new T.Color(colB) }, uAlpha: { value: o.alpha || 0.9 }, tGlow: { value: dl.gfx.GLOW }, uSwirl: { value: 0 } },
        vertexShader: `attribute vec3 aRand; attribute float aPart; uniform float uLimb[7]; uniform vec3 uPivot[7]; uniform float uScatter, uTime, uSize, uSwirl; uniform vec3 uColA, uColB; varying vec3 vCol; varying float vA;
          void main() {
            int pi = int(aPart + 0.5); float ang = 0.0; vec3 pv = vec3(0.0);
            for (int i = 0; i < 7; i++) { if (i == pi) { ang = uLimb[i]; pv = uPivot[i]; } }
            vec3 p = position - pv; float c = cos(ang), s = sin(ang); p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c) + pv;
            p += (aRand - 0.5) * 0.035 * sin(uTime * 3.0 + aRand.x * 40.0);
            vec3 cloud = p + (aRand - 0.5) * vec3(7.0, 5.0, 7.0) + vec3(sin(uTime * 0.5 + aRand.y * 9.0), aRand.z * 3.0 + sin(uTime * 0.3 + aRand.x * 7.0), cos(uTime * 0.4 + aRand.z * 9.0));
            p = mix(p, cloud, uScatter);
            if (uSwirl > 0.0) { float a = uSwirl * (aRand.x - 0.5) * 6.0 + uTime * uSwirl; p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz; }
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = min(14.0, uSize * (900.0 / max(0.3, -mv.z)) * (0.5 + aRand.z));
            gl_Position = projectionMatrix * mv;
            vCol = mix(uColA, uColB, aRand.y) * (0.8 + 0.4 * sin(uTime * 2.0 + aRand.x * 30.0));
            vA = 1.0 - uScatter * 0.5;
          }`,
        fragmentShader: `uniform sampler2D tGlow; uniform float uAlpha; varying vec3 vCol; varying float vA;
          void main() { float g = texture2D(tGlow, gl_PointCoord).a; if (g < 0.02) discard; gl_FragColor = vec4(vCol * g, g * uAlpha * vA); }`,
        transparent: true, depthWrite: false, blending: T.AdditiveBlending
      });
      mat.userData.own = true;
      const pts = new T.Points(geo, mat); pts.frustumCulled = false;
      pts.userData.mat = mat;
      return pts;
    }
    function shapeFor(kind) {
      switch (kind) {
        case 'keeper': return humanoid(2.3, { cloak: true, wide: 0.9 });
        case 'watcher': return humanoid(3.0, { wide: 0.7 });
        case 'echo': return humanoid(1.7);
        case 'sleeper': return humanoid(1.7);
        case 'stag': return stagShape();
        case 'whale': return whaleShape();
        default: return humanoid(1.0, { wide: 1.2 });
      }
    }
    const COLORS = { keeper: [0xffc070, 0xff7040], watcher: [0x6a7aff, 0x101040], echo: [0x80ffe0, 0x4080ff], sleeper: [0xb0a0ff, 0xffd0f0], stag: [0xf0f8ff, 0x80c0ff], whale: [0x60a0ff, 0xc0f0ff], choir: [0xffe0a0, 0xffa0d0], moths: [0xf0e8d8, 0xffd0a0] };
    const COUNT = { keeper: 4200, watcher: 3500, echo: 3200, sleeper: 3000, stag: 3800, whale: 14000, choir: 1200 };

    const P0 = () => dl.core.body.pos;
    const groundY = (x, z, y) => dl.core.groundAt(x, z, y === undefined ? 50 : y + 0.5);
    const distP = (o) => Math.hypot(o.position.x - P0().x, o.position.z - P0().z);
    function stepToward(b, tx, tz, speed, dt) {
      const o = b.obj, dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz);
      if (d < 0.05) return 0;
      const st = Math.min(d, speed * dt), nx = o.position.x + dx / d * st, nz = o.position.z + dz / d * st;
      const gy = groundY(nx, nz, o.position.y);
      if (gy > o.position.y + 0.6) { b.blocked = (b.blocked || 0) + dt; return 0; }
      b.blocked = 0; o.position.x = nx; o.position.z = nz; o.position.y = damp(o.position.y, gy, 10, dt);
      o.rotation.y += angDiff(o.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 5);
      b.phase = (b.phase || 0) + st * 3;
      return st;
    }
    function walk(b, amt) { const L = b.mat.uniforms.uLimb.value, s = Math.sin(b.phase || 0) * amt; L[2] = -s * 0.8; L[3] = s * 0.8; L[4] = s; L[5] = -s; }
    const facePlayer = (b, dt, k) => { const o = b.obj; o.rotation.y += angDiff(o.rotation.y, Math.atan2(P0().x - o.position.x, P0().z - o.position.z)) * Math.min(1, dt * (k || 2)); };

    // ---- the echo needs her past: a ring of positions, sampled ten times a second
    const TRAIL = { pts: [], t: 0 };
    dl.core.phase('update', (dt) => {
      if (!dl.director || dl.director.state !== 'dream') return;
      TRAIL.t += dt; if (TRAIL.t < 0.1) return; TRAIL.t = 0;
      const B = dl.core.body; TRAIL.pts.push([B.pos.x, B.pos.y, B.pos.z, B.yaw]); if (TRAIL.pts.length > 600) TRAIL.pts.shift();
    });

    const BEHAVE = {
      keeper(b, dt, t) {
        const d = distP(b.obj), w = b.world;
        if (!b.data.goal || Math.hypot(b.obj.position.x - b.data.goal[0], b.obj.position.z - b.data.goal[1]) < 0.8 || b.blocked > 0.6) b.data.goal = ahead(b);
        if (d > 12) { facePlayer(b, dt); walk(b, 0); }
        else { const mv = stepToward(b, b.data.goal[0], b.data.goal[1], d < 4 ? 1.6 : 0.9, dt); walk(b, mv ? 0.45 : 0); if (mv && d < 8) b.data.followed = (b.data.followed || 0) + dt; }
        b.light.position.set(b.obj.position.x + Math.sin(b.obj.rotation.y) * 0.5, b.obj.position.y + 1.6, b.obj.position.z + Math.cos(b.obj.rotation.y) * 0.5);
        b.light.intensity = 2.2 + Math.sin(t * 7) * 0.2;
        if (b.data.followed > 20 && !b.data.done) { b.data.done = true; dl.psyche.observe('follow'); dl.psyche.being('keeper').followed++; dl.director.link({ kind: 'light', motifs: ['light', 'home', 'warm'], key: 'being:keeper', delay: 1, label: 'followed the one who carries a light' }); }
      },
      choir(b, dt, t) {
        const d = distP(b.obj);
        b.data.figs.forEach((f, i) => { f.rotation.y = Math.atan2(P0().x - (b.obj.position.x + f.position.x), P0().z - (b.obj.position.z + f.position.z)); f.userData.mat.uniforms.uTime.value = t; f.position.y = Math.sin(t * 2 + i) * 0.05; });
        const near = d < 9;
        if (near && !b.data.singing) { b.data.singing = dl.audio.loopAt(b.obj.position.clone().setY(1), 'choir', { k: 0.6, range: 16, every: 4.5 }); dl.director.note('choir'); }
        if (!near && b.data.singing) { b.data.singing.stop(); b.data.singing = null; }
        b.mat.uniforms.uScatter.value = damp(b.mat.uniforms.uScatter.value, b.data.scatter ? 1 : 0, 1.5, dt);
        for (const f of b.data.figs) f.userData.mat.uniforms.uScatter.value = b.mat.uniforms.uScatter.value;
      },
      echo(b, dt, t) {
        const lag = b.data.lag || 200;   // twenty seconds behind
        const n = TRAIL.pts.length;
        if (n < lag) { b.obj.visible = false; return; }
        b.obj.visible = true;
        const p = TRAIL.pts[n - lag], q = TRAIL.pts[Math.min(n - 1, n - lag + 1)];
        const k = TRAIL.t / 0.1;
        b.obj.position.set(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k));
        b.obj.rotation.y = p[3] + Math.PI;
        const sp = Math.hypot(q[0] - p[0], q[2] - p[2]) * 10;
        b.phase = (b.phase || 0) + sp * dt * 3; walk(b, Math.min(0.5, sp * 0.15));
        if (!b.data.noted && distP(b.obj) < 10 && dl.player.sees(b.obj.position, 1)) { b.data.noted = true; dl.anomaly.seen('echoSelf'); }
      },
      stag(b, dt, t) {
        const d = distP(b.obj);
        if (d < 7 || b.data.flee > 0) {
          if (!b.data.flee) b.data.flee = 3;
          b.data.flee -= dt;
          const ax = b.obj.position.x - P0().x, az = b.obj.position.z - P0().z, L = Math.hypot(ax, az) || 1;
          const mv = stepToward(b, b.obj.position.x + ax / L * 4, b.obj.position.z + az / L * 4, 6.5, dt); walk(b, mv ? 0.9 : 0);
          if (b.blocked > 0.3) { b.data.flee = 0; b.data.cornered = true; }
          if (b.data.flee <= 0) b.data.flee = 0;
        } else { walk(b, 0); b.mat.uniforms.uLimb.value[6] = Math.sin(t * 0.7) * 0.15; facePlayer(b, dt, 0.6); }
      },
      whale(b, dt, t) {
        const c = b.data.c, a = (b.data.a += dt * 0.025);
        b.obj.position.set(c.x + Math.cos(a) * 40, c.y + Math.sin(a * 2) * 3, c.z + Math.sin(a) * 40);
        b.obj.rotation.y = -a; b.obj.rotation.z = Math.sin(a * 3) * 0.1;
        const L = b.mat.uniforms.uLimb.value; L[6] = Math.sin(t * 0.8) * 0.4; L[2] = Math.sin(t * 0.6) * 0.3; L[3] = -L[2];
        if (!b.data.noted && dl.core.body.pitch > 0.5 && dl.player.sees(b.obj.position, 8)) { b.data.noted = true; dl.director.note('whale'); dl.audio.play('swell', { k: 0.6 }); }
      },
      watcher(b, dt, t) {
        facePlayer(b, dt, 1);
        const see = dl.player.sees(V.copy(b.obj.position).setY(b.obj.position.y + 2), 1.5);
        const d = distP(b.obj);
        if (see) { b.data.seenT = (b.data.seenT || 0) + dt; b.data.away = 0; } else b.data.away = (b.data.away || 0) + dt;
        if (d < 8 && see) { b.mat.uniforms.uScatter.value = damp(b.mat.uniforms.uScatter.value, 1, 2, dt); if (b.mat.uniforms.uScatter.value > 0.95) gone(b); return; }
        if (!see && b.data.away > 4 && b.data.seenT > 1) {
          b.data.seenT = 0; b.data.moves = (b.data.moves || 0) + 1;
          const ang = Math.atan2(b.obj.position.x - P0().x, b.obj.position.z - P0().z) + (Math.random() - 0.5) * 0.7, nd = Math.max(10, d * 0.65);
          const nx = P0().x + Math.sin(ang) * nd, nz = P0().z + Math.cos(ang) * nd;
          b.obj.position.set(nx, groundY(nx, nz), nz);
          if (b.data.moves === 3) dl.anomaly.seen('stalker');
        }
      },
      sleeper(b, dt, t) {
        const d = distP(b.obj), near = clamp(1 - d / 6, 0, 1);
        b.mat.uniforms.uSize.value = 0.05 + Math.sin(t * 1.2) * 0.008;
        dl.audio.setMuffle(Math.max(dl.audio.A.muffle, near * 0.55));
        dl.core.F.bright = Math.min(dl.core.F.bright, 1 - near * 0.3);
      },
      moths(b, dt, t) {
        const still = dl.player.PL.still > 2.5;
        const face = dl.player.forward();
        b.data.target.copy(P0()).addScaledVector(V2.set(face.x, 0, face.z).normalize(), 5.5).setY(P0().y + 1.7);
        b.obj.position.lerp(b.data.target, dt * 0.4);
        b.obj.lookAt(dl.core.camera.position);
        b.mat.uniforms.uScatter.value = damp(b.mat.uniforms.uScatter.value, still ? 0 : 1, still ? 0.8 : 2, dt);
        if (still && b.mat.uniforms.uScatter.value < 0.2 && !b.data.noted) { b.data.noted = true; dl.director.note('mothface'); dl.audio.speak({ dur: 1.4, k: 0.4, pitch: 150, muffled: true }); }
      }
    };
    function ahead(b) {
      const w = b.world, P = P0(), o = b.obj.position;
      for (let i = 0; i < 10; i++) { const a = Math.atan2(o.x - P.x, o.z - P.z) + (Math.random() - 0.5) * 1.4, d = 5 + Math.random() * 6; const x = o.x + Math.sin(a) * d, z = o.z + Math.cos(a) * d; if (!dl.core.blocked(x, z, groundY(x, z) + 0.1) && Math.abs(groundY(x, z) - o.y) < 2) return [x, z]; }
      return [o.x + (Math.random() - 0.5) * 6, o.z + (Math.random() - 0.5) * 6];
    }
    function gone(b) { b.gone = true; b.obj.visible = false; if (b.touch) b.world.untouch(b.touch); dl.audio.play('swell', { k: 0.3 }); dl.director.note('vanished', b.kind); }

    // ---- who appears
    const CHANCE = {
      keeper: (b, P) => 0.25 + b.homeward * 0.3 + (P.motifs.light || 0) * 0.2,
      choir: (b, P) => 0.2 + (P.motifs.music || 0) * 0.3 + (1 - b.emptiness) * 0.1,
      echo: (b, P) => 0.15 + b.loops * 0.5,
      stag: (b, P) => 0.2 + (P.motifs.forest || 0) * 0.35,
      whale: (b, P) => P.open ? 0.15 + (P.motifs.sky || 0) * 0.3 + dl.psyche.v.absurdity * 0.2 : 0,
      watcher: (b, P) => 0.15 + b.watchers * 0.4,
      sleeper: (b, P) => 0.12 + (P.motifs.sleep || 0) * 0.3 + dl.psyche.v.isolation * 0.15,
      moths: (b, P) => 0.15 + (P.motifs.light || 0) * 0.15 + dl.psyche.v.instability * 0.2
    };
    function populate(w, m, r) {
      const b = dl.psyche.bias(), P = dl.world.get(m.place), cast = [];
      for (const [kind, f] of Object.entries(CHANCE)) {
        if ((P.noBeings || []).includes(kind)) continue;
        let c = f(b, P);
        if (dl.director.D.record && dl.director.D.record.beings[kind]) c += 0.3;
        if (m.anoms.has('echoSelf') && kind === 'echo') c = 1;
        c *= 1 - b.emptiness * 0.45;
        if (r.chance(clamp(c, 0, 0.92))) cast.push(kind);
      }
      for (const kind of r.shuffle(cast).slice(0, Math.round(5 - b.emptiness * 3))) { try { spawn(kind, w, m, r.fork(kind)); } catch (err) { console.error('being ' + kind, err); } }
    }
    function anchorFor(w, r, tags) { const l = w.anchorList.filter((a) => tags.some((t) => a.tags.includes(t))); const L = l.length ? l : w.anchorList; return L.length ? r.pick(L) : { x: 0, y: 0, z: 0 }; }
    function spawn(kind, w, m, r) {
      const P = P0(), col = COLORS[kind] || [0xffffff, 0x8080ff];
      let obj, mat;
      const b = { kind, world: w, data: {}, name: NAMES[kind] };
      if (kind === 'choir') {
        obj = new T.Group(); const figs = [];
        for (let i = 0; i < 5; i++) { const f = particleBody(humanoid(1.0, { wide: 1.2 }), COUNT.choir, col[0], col[1], r.fork(i), { size: 0.05 }); const a = i / 5 * TAU; f.position.set(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4); obj.add(f); figs.push(f); }
        b.data.figs = figs; mat = figs[0].userData.mat;
      } else if (kind === 'moths') {
        const face = { segs: [[0, 0, 0, 0, 0.01, 0, 0.9, 0], [-0.32, 0.15, 0.6, -0.3, 0.15, 0.6, 0.1, 1], [0.32, 0.15, 0.6, 0.3, 0.15, 0.6, 0.1, 1], [-0.25, -0.35, 0.6, 0.25, -0.35, 0.6, 0.06, 1]], pivots: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]] };
        obj = particleBody(face, 2500, col[0], col[1], r, { size: 0.025, scatter: 1, alpha: 0.6 }); mat = obj.userData.mat;
        b.data.target = new T.Vector3(); obj.position.set(P.x + 4, P.y + 3, P.z + 4);
      } else {
        obj = particleBody(shapeFor(kind), COUNT[kind] || 3000, col[0], col[1], r, { size: kind === 'whale' ? 0.12 : 0.055 }); mat = obj.userData.mat;
      }
      b.obj = obj; b.mat = mat;
      if (kind === 'whale') { b.data.c = new T.Vector3(P.x, P.y + 26, P.z); b.data.a = r.range(0, TAU); obj.scale.setScalar(1.6); }
      else if (kind !== 'moths') {
        const a = kind === 'watcher' ? anchorFor(w, r, ['far', 'watch']) : kind === 'sleeper' ? anchorFor(w, r, ['sleep', 'being']) : kind === 'echo' ? { x: P.x, z: P.z } : anchorFor(w, r, ['being', 'spawn']);
        let x = a.x + r.range(-2, 2), z = a.z + r.range(-2, 2);
        if (kind === 'watcher' && Math.hypot(x - P.x, z - P.z) < 18) { const ang = Math.atan2(x - P.x, z - P.z) || r.range(0, TAU); x = P.x + Math.sin(ang) * 22; z = P.z + Math.cos(ang) * 22; }
        obj.position.set(x, groundY(x, z), z); obj.rotation.y = Math.atan2(P.x - x, P.z - z);
        if (kind === 'sleeper') { obj.rotation.set(0, r.range(0, TAU), 0); obj.rotateZ(Math.PI / 2); obj.position.y += 0.18; }
      }
      if (kind === 'keeper') { b.light = new T.PointLight(0xffb060, 2.2, 14, 1.5); w.add(b.light); }
      if (kind === 'echo') b.data.lag = r.int(150, 260);
      w.add(obj);
      if (!['whale', 'moths', 'echo'].includes(kind)) b.touch = w.touch({ at: (v) => v.copy(obj.position).setY(obj.position.y + (kind === 'sleeper' ? 0.3 : 1.1)), r: kind === 'watcher' ? 1.2 : 0.8, reach: kind === 'watcher' ? 5 : 3, key: 'being:' + kind, verb: VERB[kind], motifs: MOTIF[kind], being: true, use: () => touchBeing(b) });
      LIST.push(b);
      dl.psyche.sawBeing(kind);
      b.rec = dl.director.note('being', { id: kind, name: NAMES[kind] });
      return b;
    }
    const VERB = { keeper: 'reach for the light', choir: 'join them', stag: 'reach out', watcher: 'reach out', sleeper: 'lie down beside', echo: 'touch your own shoulder' };
    const MOTIF = { keeper: ['light', 'home'], choir: ['music', 'warm'], stag: ['forest', 'light'], watcher: ['night', 'empty'], sleeper: ['sleep'], echo: ['loop', 'mirror'] };
    function touchBeing(b) {
      const mem = dl.psyche.being(b.kind); mem.touched++; mem.met++;
      if (b.rec) b.rec.touched++;
      dl.psyche.observe('approach');
      switch (b.kind) {
        case 'keeper': dl.director.link({ kind: 'light', motifs: ['light', 'warm'], key: 'being:keeper', label: 'took the light from the one who carries it' }); break;
        case 'choir': b.data.scatter = true; dl.audio.play('swell', { k: 0.8 }); dl.director.link({ kind: 'sky', motifs: ['music', 'sky'], key: 'being:choir', delay: 2.2, label: 'joined the little choir' }); break;
        case 'stag': b.mat.uniforms.uScatter.value = 1; dl.director.link({ kind: 'thing', motifs: ['forest', 'light'], key: 'being:stag', delay: 0.8, label: 'touched the stag made of light' }); break;
        case 'watcher': dl.psyche.observe('dark'); dl.director.link({ kind: 'being', motifs: ['night', 'empty'], key: 'being:watcher', label: 'touched the tall one' }); break;
        case 'sleeper': dl.director.deeper(); dl.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'being:sleeper', label: 'lay down beside someone sleeping', resolved: deeperTarget() }); break;
      }
    }
    function deeperTarget() {
      const r = rngOf('deeper', dl.director.seed, dl.director.transitions);
      const id = r.pick(dl.world.list().filter((p) => !dl.world.get(p).hidden));
      const m = dl.dream.mutation(id, { rng: r.fork('m'), force: { warped: true } });
      return { place: id, m, entrance: ['sleep', 'spawn'], kind: 'sleep', style: 'blink', reason: 'deeper' };
    }
    function update(dt, t) {
      for (const b of LIST) {
        if (b.gone) continue;
        b.mat.uniforms.uTime.value = t;
        const f = BEHAVE[b.kind]; if (f) { try { f(b, dt, t); } catch (err) { console.error(err); } }
        if (b.rec && !['whale', 'moths', 'echo'].includes(b.kind)) {
          const d = distP(b.obj);
          if (d < 5 && !b.metNear) { b.metNear = true; b.rec.near++; dl.psyche.being(b.kind).met++; }
          if (d < 4) b.wasClose = true;
          if (b.wasClose && d > 10 && dl.player.PL.speed > 4) { b.wasClose = false; dl.psyche.observe('flee'); }
        }
      }
    }
    function clear() { for (const b of LIST) if (b.data.singing) b.data.singing.stop(); LIST.length = 0; }
    function shift(dx, dz) { for (const b of LIST) if (['keeper', 'stag', 'moths'].includes(b.kind)) { b.obj.position.x += dx; b.obj.position.z += dz; b.data.goal = null; } for (const p of TRAIL.pts) { p[0] += dx; p[2] += dz; } }
    return { NAMES, LIST, CHANCE, particleBody, humanoid, shapeFor, populate, spawn, update, clear, shift, deeperTarget, TRAIL, COLORS };
  });

  /* ================================================================ PLACE: the folds (a raymarched fractal)
     A cathedral of Menger folds repeating to the horizon, drawn entirely in a fragment shader by sphere-tracing a
     signed distance field. The shader writes depth, so particles, beings and lights sit inside it correctly. The same
     distance field runs in JavaScript: it is what you stand on and what stops you.
     Anomalies: the folds rearrange behind your back (foldShift), the walls breathe (foldBreath). */
  DL.module('folds', (dl) => {
    // ---- the distance field, CPU side (must match the GLSL below)
    const mod = (x, m) => x - m * Math.floor(x / m);
    function sdBox(x, y, z, b) { const qx = Math.abs(x) - b, qy = Math.abs(y) - b, qz = Math.abs(z) - b; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, Math.max(qy, qz)), 0); }
    function menger(x, y, z, it) {
      let d = sdBox(x, y, z, 1), s = 1;
      for (let i = 0; i < it; i++) {
        const ax = mod(x * s, 2) - 1, ay = mod(y * s, 2) - 1, az = mod(z * s, 2) - 1; s *= 3;
        const rx = Math.abs(1 - 3 * Math.abs(ax)), ry = Math.abs(1 - 3 * Math.abs(ay)), rz = Math.abs(1 - 3 * Math.abs(az));
        const c = (Math.min(Math.max(rx, ry), Math.max(ry, rz), Math.max(rz, rx)) - 1) / s;
        d = Math.max(d, c);
      }
      return d;
    }
    function makeMap(P) {
      return (x, y, z) => {
        let qx = mod(x + P.C * 0.5, P.C) - P.C * 0.5, qz = mod(z + P.C * 0.5, P.C) - P.C * 0.5;
        const a = P.twist * y, c = Math.cos(a), s = Math.sin(a); const tx = c * qx - s * qz; qz = s * qx + c * qz; qx = tx;
        const S = P.S * P.breath;
        return Math.min(y, menger(qx / S, (y - P.S / 3) / S, qz / S, P.it) * S * 0.9);
      };
    }
    const GLSL = `
      uniform float uS, uC, uTwist, uIt, uBreath;
      float sdBox(vec3 p, float b) { vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
      float menger(vec3 p) { float d = sdBox(p, 1.0), s = 1.0;
        for (int i = 0; i < 4; i++) { if (float(i) >= uIt) break; vec3 a = mod(p * s, 2.0) - 1.0; s *= 3.0; vec3 r = abs(1.0 - 3.0 * abs(a));
          float c = (min(max(r.x, r.y), min(max(r.y, r.z), max(r.z, r.x))) - 1.0) / s; d = max(d, c); }
        return d; }
      float map(vec3 p) {
        vec3 q = p; q.xz = mod(q.xz + uC * 0.5, uC) - uC * 0.5;
        float a = uTwist * p.y; q.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xz;
        float S = uS * uBreath;
        return min(p.y, menger(vec3(q.x, p.y - uS / 3.0, q.z) / S) * S * 0.9); }`;

    dl.world.define({
      id: 'folds', name: 'a cathedral of folds', short: 'the folds', color: '#b070ff', open: true,
      motifs: { sky: 0.6, eye: 0.6, empty: 0.6, height: 0.8, light: 0.7, music: 0.5, mirror: 0.5, stairs: 0.4, loop: 0.6 },
      anomalies: ['foldShift', 'foldBreath'],
      look: (m) => ({ sky: { top: 0x05030f, mid: 0x1a0a30, bot: 0x40205a, stars: 1, nebula: 1, aurora: 0, moonSize: 0.02 },
        filters: { bloom: 0.6, chroma: 0.003, feedback: 0.25, grain: 0.05, vignette: 0.6 } }),
      bed: () => [{ type: 'drone', notes: [33, 40, 45, 52], k: 0.5, bright: 500 }, { type: 'choir', notes: [57, 64, 69], vowel: 'u', k: 0.15 }, { type: 'wind', f: 200, k: 0.25 }],
      music: (m, r) => ({ inst: r.pick(['bell', 'choir', 'strings']), tempo: 0.7, transform: r.pick(['slow', 'normal', 'invert']), k: 0.45, density: 0.45 }),
      build(w, m, r) {
        const lr = rngOf('folds', m.layoutSeed);
        const P = { S: lr.pick([7.5, 9, 10.5]) * (m.scale || 1), C: 0, twist: m.anoms.has('foldShift') ? lr.pick([0, 0.012, -0.018]) : lr.chance(0.3) ? lr.range(-0.02, 0.02) : 0, it: lr.pick([2, 3, 3, 4]), breath: 1 };
        P.C = P.S * 2 + lr.range(4, 10);
        const map = makeMap(P);
        w.data.map = map; w.data.P = P;
        const pal = dl.gfx.palUniforms(lr.int(0, 5) + (m.hueShift || 0));
        const L = 4, lp = Array.from({ length: L }, () => new T.Vector3()), lc = Array.from({ length: L }, (_, i) => new T.Color().setHSL((lr() + i * 0.25) % 1, 0.8, 0.6));
        const C = dl.core;
        const mat = new T.ShaderMaterial({
          uniforms: { uInvProj: { value: new T.Matrix4() }, uCamWorld: { value: new T.Matrix4() }, uProj: { value: new T.Matrix4() }, uView: { value: new T.Matrix4() }, uRes: { value: new T.Vector2() }, uTime: { value: 0 },
            uS: { value: P.S }, uC: { value: P.C }, uTwist: { value: P.twist }, uIt: { value: P.it }, uBreath: { value: 1 }, uFar: { value: 140 },
            uPA: { value: pal[0] }, uPB: { value: pal[1] }, uPC: { value: pal[2] }, uPD: { value: pal[3] }, uFog: { value: new T.Color(0x20103a) }, uLP: { value: lp }, uLC: { value: lc }, uAge: { value: m.age || 0 } },
          vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
          fragmentShader: `precision highp float; ${dl.gfx.NOISE} ${GLSL}
            uniform mat4 uInvProj, uCamWorld, uProj, uView; uniform vec2 uRes; uniform float uTime, uFar, uAge; uniform vec3 uPA, uPB, uPC, uPD, uFog; uniform vec3 uLP[4]; uniform vec3 uLC[4];
            vec3 nrm(vec3 p) { vec2 e = vec2(0.01, -0.01); return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }
            void main() {
              vec2 ndc = gl_FragCoord.xy / uRes * 2.0 - 1.0;
              vec4 v = uInvProj * vec4(ndc, 1.0, 1.0); vec3 rd = normalize((uCamWorld * vec4(v.xyz / v.w, 0.0)).xyz), ro = cameraPosition;
              float t = 0.05, glow = 0.0; int steps = 0;
              for (int i = 0; i < 120; i++) { vec3 p = ro + rd * t; float d = map(p); glow += exp(-d * 3.0) * 0.012; if (d < 0.0015 * t + 0.002) break; t += d; steps = i; if (t > uFar) break; }
              if (t > uFar) discard;
              vec3 p = ro + rd * t, n = nrm(p);
              float ao = 1.0 - float(steps) / 120.0;
              float band = p.y * 0.06 + dlFbm(p.xz * 0.05, 3) * 0.6 + floor(mod(p.x * 0.5, 3.0)) * 0.1;
              vec3 base = dlPal(band + uTime * 0.01, uPA, uPB, uPC, uPD);
              if (p.y < 0.01) base = mix(vec3(0.05, 0.04, 0.08), base * 0.4, step(0.5, fract((floor(p.x * 0.5) + floor(p.z * 0.5)) * 0.5)));
              vec3 col = base * (0.12 + 0.35 * max(n.y, 0.0)) * ao;
              for (int i = 0; i < 4; i++) { vec3 l = uLP[i] - p; float d2 = dot(l, l); col += base * uLC[i] * max(dot(n, normalize(l)), 0.0) * 6.0 / (1.0 + d2 * 0.25); }
              col += pow(1.0 - max(dot(n, -rd), 0.0), 3.0) * base * 0.35;
              col += glow * dlPal(uTime * 0.02, uPA, uPB, uPC, uPD) * 0.25;
              col = mix(col, uFog, smoothstep(10.0, uFar, t));
              col = mix(col, vec3(dot(col, vec3(0.3, 0.59, 0.11))) * vec3(1.1, 0.95, 0.75), uAge);
              gl_FragColor = vec4(col, 1.0);
              vec4 clip = uProj * uView * vec4(p, 1.0);
              gl_FragDepth = clip.z / clip.w * 0.5 + 0.5;
            }`,
          depthWrite: true, depthTest: true
        });
        mat.userData.own = true;
        const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; quad.renderOrder = -50;
        w.add(quad);
        // drifting lights in the corridors (they light the field, and can be touched)
        const orbs = [];
        for (let i = 0; i < L; i++) {
          const o = { home: new T.Vector3(lr.range(-1, 1) * P.C, 1.5, lr.range(-1, 1) * P.C), ph: lr.range(0, TAU) };
          const s = new T.Mesh(new T.SphereGeometry(0.18, 10, 8), new T.MeshBasicMaterial({ color: lc[i] })); s.material.userData.own = true; w.add(s); o.mesh = s;
          orbs.push(o);
          w.touch({ at: s, r: 0.5, key: 'folds:light', verb: 'catch the light', motifs: ['light', 'sky'], use: () => dl.director.link({ kind: 'light', motifs: ['light', 'sky'], key: 'folds:light', label: 'caught a drifting light in the folds' }) });
        }
        // spores: thousands of drifting points in the palette
        const N = 5000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), pc = new T.Color();
        for (let i = 0; i < N; i++) { pos.set([lr.range(-60, 60), lr.range(0, 20), lr.range(-60, 60)], i * 3); pc.setHSL((0.7 + lr() * 0.3) % 1, 0.8, 0.65); col.set([pc.r, pc.g, pc.b], i * 3); }
        const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(pos, 3)); sg.setAttribute('color', new T.BufferAttribute(col, 3));
        const spores = new T.Points(sg, new T.PointsMaterial({ size: 0.12, map: dl.gfx.GLOW, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
        spores.material.userData.own = true; spores.frustumCulled = false; w.add(spores);
        // a door of light standing in a corridor; a pool of mercury on a floor; seeds glowing in alcoves
        const free = (x, z) => map(x, 0.9, z) > 0.8 && map(x, 1.6, z) > 0.8;
        const spot = (k) => { for (let i = 0; i < 200; i++) { const x = lr.range(-1.5, 1.5) * P.C, z = lr.range(-1.5, 1.5) * P.C; if (free(x, z) && Math.hypot(x, z) > k) return [x, z]; } return [k, 0]; };
        const [dx, dz] = spot(6);
        const door = new T.Mesh(new T.PlaneGeometry(1.2, 2.3), new T.MeshBasicMaterial({ color: 0xfff4e0, side: T.DoubleSide })); door.material.userData.own = true; door.position.set(dx, 1.15, dz); door.rotation.y = lr.range(0, TAU); w.add(door);
        w.touch({ at: door, r: 0.8, key: 'folds:door', verb: 'walk into the light', bump: true, bumpR: 0.8, motifs: ['door', 'light'], use: () => dl.director.link({ kind: 'door', motifs: ['door', 'light'], key: 'folds:door', label: 'walked into a door of light' }) });
        const [px, pz] = spot(10);
        const pool = new T.Mesh(new T.CircleGeometry(1.4, 24), new T.MeshBasicMaterial({ color: 0xc8d8f0 })); pool.material.userData.own = true; pool.rotation.x = -Math.PI / 2; pool.position.set(px, 0.02, pz); w.add(pool);
        w.touch({ at: pool, r: 1.2, key: 'folds:pool', verb: 'step in', bump: true, bumpR: 1.1, motifs: ['water', 'mirror', 'fall'], use: () => dl.director.link({ kind: 'fall', motifs: ['water', 'mirror', 'fall'], key: 'folds:pool', label: 'stepped into a pool of mercury and kept going' }) });
        // where to stand: cell centres and corridors that are free
        const starts = [];
        for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const x = i * P.C, z = k * P.C; if (free(x, z)) starts.push([x, z]); }
        if (!starts.length) starts.push(spot(0));
        w.anchor('start', starts[0][0], 0, starts[0][1], lr.range(0, TAU), ['spawn']);
        starts.slice(1).forEach((s, i) => w.anchor('cell' + i, s[0], 0, s[1], lr.range(0, TAU), ['spawn', 'being']));
        for (let i = 0; i < 4; i++) { const s = spot(8); w.anchor('spot' + i, s[0], 0, s[1], 0, ['being', 'sleep', i ? 'far' : 'watch']); }
        w.anchor('sky', starts[0][0], 14, starts[0][1], 0, ['sky']);
        // standing in the field: the ground is found by marching down; walls are where the field is near
        w.ground = (x, z, y) => { let s = y + 0.45; for (let i = 0; i < 40; i++) { const d = map(x, s, z); if (d < 0.02) return s - d; s -= Math.max(d, 0.03); if (s < -1) return -50; } return -50; };
        w.blocked = (x, z, y) => map(x, y + 0.6, z) < 0.28 || map(x, y + 1.5, z) < 0.28;
        // each frame: the camera matrices, the lights drifting, the walls breathing
        let lastFwd = null, shifts = 0;
        w.each((dt, t) => {
          const cam = C.camera; cam.updateMatrixWorld();
          mat.uniforms.uInvProj.value.copy(cam.projectionMatrixInverse); mat.uniforms.uCamWorld.value.copy(cam.matrixWorld); mat.uniforms.uProj.value.copy(cam.projectionMatrix); mat.uniforms.uView.value.copy(cam.matrixWorldInverse);
          mat.uniforms.uRes.value.set(C.PIC.w, C.PIC.h); mat.uniforms.uTime.value = t;
          orbs.forEach((o, i) => { o.mesh.position.set(o.home.x + Math.sin(t * 0.21 + o.ph) * 6, 1.2 + Math.sin(t * 0.7 + o.ph) * 0.6, o.home.z + Math.cos(t * 0.17 + o.ph) * 6); lp[i].copy(o.mesh.position); });
          spores.rotation.y = t * 0.01;
          if (m.anoms.has('foldBreath')) {
            const nb = 1 + Math.sin(t * 0.25) * 0.05, B = C.body.pos, keep = P.breath; P.breath = nb;
            if (map(B.x, B.y + 0.6, B.z) < 0.3 || map(B.x, B.y + 1.5, B.z) < 0.3) P.breath = keep;
            mat.uniforms.uBreath.value = P.breath;
            if (t > 20 && !w.data.breathSeen) { w.data.breathSeen = true; dl.anomaly.seen('foldBreath'); }
          }
          // the folds rearrange behind your back: turn round and they are not what they were
          if (m.anoms.has('foldShift')) {
            const f = dl.player.forward();
            if (!lastFwd) lastFwd = f.clone();
            if (f.dot(lastFwd) < -0.5) {
              lastFwd.copy(f);
              const old = { twist: P.twist, it: P.it };
              P.twist = lr.range(-0.03, 0.03); P.it = lr.pick([2, 3, 4]);
              const B = C.body.pos;
              if (map(B.x, B.y + 0.6, B.z) < 0.35 || map(B.x, B.y + 1.5, B.z) < 0.35) Object.assign(P, old);
              else { mat.uniforms.uTwist.value = P.twist; mat.uniforms.uIt.value = P.it; if (++shifts === 2) dl.anomaly.seen('foldShift'); }
            }
          }
        });
      }
    });
    return { makeMap };
  });

  /* ================================================================ PLACE: the lanterns (layered sprites)
     A night market on a path through a forest, made almost entirely of painted cut-outs: thousands of billboard
     sprites (trees, grass, stalls, paper lanterns, masked figures, foxes, moths, kites) in one instanced draw, lit by
     the lanterns themselves. The ground is a height field; the world repeats every 150 m along the path, so the
     path can loop without a seam.
     Anomalies: the cut-outs show other drawings on their backs (paperBacks), lanterns creep after you while unseen
     (lanternFollow), the path comes round again (endlessPath), figures turn into other things when you look away
     (spriteSwap). */
  DL.module('lanterns', (dl) => {
    const PER = 150, K = TAU / PER;
    const pathX = (z) => Math.sin(z * K * 2) * 9 + Math.sin(z * K * 5 + 1) * 3;
    function height(x, z) {
      const raw = (fbm(x * 0.03 + Math.cos(z * K) * 4 + 10, Math.sin(z * K) * 4 + 10, 4) - 0.5) * 7;
      const d = Math.abs(x - pathX(z));
      return raw * smooth((d - 2.5) / 8) + 0.0;
    }
    dl.world.define({
      id: 'lanterns', name: 'a night market in a forest', short: 'the lantern market', color: '#ff9040',
      motifs: { light: 1, forest: 1, warm: 0.8, crowd: 0.5, home: 0.4, music: 0.5, toy: 0.5, night: 0.7, mask: 0.6, water: 0.3, childhood: 0.5 },
      anomalies: ['paperBacks', 'lanternFollow', 'endlessPath', 'spriteSwap'],
      look: (m) => ({ sky: { top: 0x02030a, mid: 0x0a1428, bot: 0x2a2440, stars: 1, nebula: 0.2, aurora: 0, moonSize: 0.025, moonDir: [0.4, 0.35, -1] },
        fog: [0x0c1220, 6, 48], hemi: 0.9, filters: { bloom: 0.55, chroma: 0.002, feedback: 0.12, grain: 0.06, vignette: 0.65 } }),
      bed: (m) => [{ type: 'crickets', k: 0.5 }, { type: 'wind', f: 300, k: 0.2 }, { type: 'crowd', k: 0.15 }, { type: 'chimes', k: 0.4 }, { type: 'distant', sounds: ['chime', 'crossing'], k: 0.2 }],
      music: (m, r) => ({ inst: r.pick(['flute', 'marimba', 'musicbox']), tempo: 1.4, k: 0.45, density: 0.6, transpose: r.pick([0, 2, -3]) }),
      build(w, m, r) {
        const lr = rngOf('lanterns', m.layoutSeed), C = dl.core;
        const dens = m.sparse ? 0.45 : 1;
        // ---- the ground: periodic along z, a lighter path winding through it
        const ZL = 115, geo = new T.PlaneGeometry(150, ZL * 2, 110, 170); geo.rotateX(-Math.PI / 2);
        const pa = geo.attributes.position, colors = new Float32Array(pa.count * 3), c = new T.Color();
        for (let i = 0; i < pa.count; i++) {
          const x = pa.getX(i), z = pa.getZ(i), h = height(x, z); pa.setY(i, h);
          const d = Math.abs(x - pathX(z)), path = 1 - smooth((d - 1.6) / 1.4);
          c.setRGB(0.07 + fbm(x * 0.3, z * 0.3, 2) * 0.05, 0.12 + fbm(x * 0.2 + 3, z * 0.2, 2) * 0.07, 0.09); c.lerp(new T.Color(0.32, 0.25, 0.18), path);
          colors.set([c.r, c.g, c.b], i * 3);
        }
        geo.setAttribute('color', new T.BufferAttribute(colors, 3)); geo.computeVertexNormals();
        const ground = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })); ground.material.userData.own = true; w.add(ground);
        // ---- the sprites
        const field = dl.gfx.spriteField(dl.gfx.atlas(m.layoutSeed % 7));
        const ZS = PER / 2;   // items are generated in one period, then copied past each end
        const items = [];
        const put = (cell, x, z, wd, ht, o) => items.push([cell, x, z, wd, ht, o || {}]);
        const flip = m.anoms.has('paperBacks');
        for (let i = 0; i < 2600 * dens; i++) {
          const z = lr.range(-ZS, ZS), side = lr.sign(), x = pathX(z) + side * lr.range(4, 60);
          const kind = lr.pick(['pine', 'pine', 'round', 'willow']), s = lr.range(5, 10);
          put(kind, x, z, s * 0.7, s, { sway: lr.range(0.2, 0.6), tint: [lr.range(0.7, 1), lr.range(0.8, 1), lr.range(0.8, 1)], back: flip ? lr.pick(['figure', 'mask', 'fox', 'moth']) : undefined, tree: true });
        }
        for (let i = 0; i < 2200 * dens; i++) { const z = lr.range(-ZS, ZS), x = pathX(z) + lr.sign() * lr.range(1.5, 30); put(lr.chance(0.75) ? 'grass' : 'bush', x, z, lr.range(0.8, 1.6), lr.range(0.6, 1.1), { sway: 0.5 }); }
        for (let i = 0; i < 140; i++) { const z = lr.range(-ZS, ZS), x = pathX(z) + lr.sign() * lr.range(3, 25); put('mushroom', x, z, 0.8, 0.8, { glow: 0.85 }); }
        // stalls with strings of lanterns, figures behind the counters, gates over the path
        const stalls = [], lanterns = [];
        for (let z = -ZS + 4; z < ZS; z += lr.range(7, 11)) {
          const side = lr.sign(), x = pathX(z) + side * 3.6;
          put('stall', x, z, 3.2, 3.0, { glow: 0.25 });
          if (lr.chance(0.7)) put(lr.chance(0.5) ? 'figure' : 'mask', x + side * 0.6, z + 0.3, 1.0, lr.chance(0.5) ? 1.9 : 1.0, { figure: true });
          stalls.push({ x, z, side, item: lr.pick(STALL) });
          for (let k = 0; k < 4; k++) { const lx = lerp(x, pathX(z) - side * 3.6, k / 3), ly = 3.2 + Math.sin(k / 3 * Math.PI) * -0.4; put('lantern', lx, z, 0.8, 0.9, { glow: 1, sway: 0.3, y: ly, lantern: true }); lanterns.push([lx, ly, z]); }
          if (lr.chance(0.3)) put('glyph', x - side * 0.2, z - 1.2, 0.6, 2.2, { glow: 0.2 });
          if (lr.chance(0.4)) put('lamp', pathX(z) - side * 2.6, z + 2, 1.2, 4.2, { glow: 1, lantern: true });
        }
        const gates = [];
        for (let z = -ZS + 20; z < ZS; z += 37) { put('gate', pathX(z), z, 7, 6.4, { glow: 0.15 }); gates.push(z); }
        for (let i = 0; i < 12; i++) { const z = lr.range(-ZS, ZS); put('fox', pathX(z) + lr.sign() * lr.range(3, 12), z, 1.2, 1.2, { figure: true }); }
        for (let i = 0; i < 14; i++) { const z = lr.range(-ZS, ZS); put('kite', pathX(z) + lr.range(-30, 30), z, 2, 2.4, { y: lr.range(14, 26), sway: 0.8, glow: 0.4 }); }
        // copy the near ends past the far ends (the path repeats every period)
        const all = items.slice();
        for (const it of items) { if (it[2] < -ZS + 40) all.push([it[0], it[1], it[2] + PER, it[3], it[4], it[5]]); else if (it[2] > ZS - 40) all.push([it[0], it[1], it[2] - PER, it[3], it[4], it[5]]); }
        const trees = [], figures = [], lanternIdx = [];
        for (const [cell, x, z, wd, ht, o] of all) {
          const y = o.y !== undefined ? height(x, z) + o.y : height(x, z) - 0.05;
          const i = field.add(cell, x, y, z, wd, ht, o);
          if (o.tree) trees.push([x, z]);
          if (o.figure) figures.push(i);
          if (o.lantern) lanternIdx.push(i);
        }
        if (flip) field.mat.uniforms.uFlip.value = 1;
        w.add(field.build());
        // fireflies
        const N = 1800, fp = new Float32Array(N * 3);
        for (let i = 0; i < N; i++) { const z = lr.range(-ZS - 40, ZS + 40); fp.set([pathX(z) + lr.range(-25, 25), 0, z], i * 3); fp[i * 3 + 1] = height(fp[i * 3], z) + lr.range(0.3, 4); }
        const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3));
        const flies = new T.Points(fg, new T.PointsMaterial({ size: 0.09, color: 0xd8ff80, map: dl.gfx.GLOW, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
        flies.material.userData.own = true; flies.frustumCulled = false; w.add(flies);
        // four real lights follow the nearest lanterns (they light the ground); six light the sprites
        const pls = [0, 1, 2, 3].map(() => w.light(0xffa050, 1.6, 12, 0, -50, 0));
        let lightT = 0;
        // ---- touchables: stalls, gates, a pond, the figures
        for (const s of stalls) w.touch({ at: new T.Vector3(s.x, height(s.x, s.z) + 1.2, s.z), r: 1.4, reach: 3.5, key: 'lanterns:' + s.item.key, verb: s.item.verb, motifs: s.item.motifs, use: () => s.item.use(s) });
        for (const z of gates) w.zone({ x0: pathX(z) - 2.5, x1: pathX(z) + 2.5, z0: z - 0.4, z1: z + 0.4 }, () => {
          w.data.gatesPassed = (w.data.gatesPassed || 0) + 1;
          dl.audio.play('chimeUp', { k: 0.5 });
          C.filters.to({ hue: C.F.hue + 0.5 });
          if (w.data.gatesPassed >= 3) dl.director.link({ kind: 'door', motifs: ['door', 'red', 'light'], key: 'lanterns:gate', label: 'walked under the third gate' });
        });
        const pz = lr.range(-40, 40), px = pathX(pz) + 9;
        const pond = new T.Mesh(new T.CircleGeometry(3.2, 28), new T.MeshBasicMaterial({ color: 0x18304a })); pond.material.userData.own = true; pond.rotation.x = -Math.PI / 2; pond.position.set(px, height(px, pz) + 0.05, pz); w.add(pond);
        const moonIn = new T.Mesh(new T.CircleGeometry(0.5, 16), new T.MeshBasicMaterial({ color: 0xfff4d0 })); moonIn.material.userData.own = true; moonIn.rotation.x = -Math.PI / 2; moonIn.position.set(px + 0.8, pond.position.y + 0.01, pz - 0.6); w.add(moonIn);
        w.touch({ at: moonIn, r: 0.8, reach: 4, key: 'lanterns:pond', verb: 'reach for the moon', motifs: ['water', 'sky', 'night'], use: () => dl.director.link({ kind: 'water', motifs: ['water', 'sky'], key: 'lanterns:pond', label: 'reached for the moon in the pond' }) });
        // ---- standing: the height field; trees and stalls stop you
        const grid = new Map(), cellOf = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4);
        for (const [x, z] of trees) { const k = cellOf(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z]); }
        w.ground = (x, z) => height(x, z);
        w.blocked = (x, z) => { if (Math.abs(x) > 72) return true; for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const l = grid.get((Math.floor(x / 4) + i) + ',' + (Math.floor(z / 4) + k)); if (l) for (const t of l) if (Math.hypot(t[0] - x, t[1] - z) < 0.55) return true; } return false; };
        for (const s of stalls) w.box(s.x - 1.2, height(s.x, s.z) - 1, s.z - 1.0, s.x + 1.2, height(s.x, s.z) + 1.2, s.z + 1.0);
        // ---- anchors
        w.anchor('start', pathX(-50), height(pathX(-50), -50), -50, Math.PI, ['spawn']);
        w.anchor('mid', pathX(0), height(pathX(0), 0), 0, Math.PI, ['spawn', 'being']);
        w.anchor('pond', px - 4, height(px - 4, pz), pz, -Math.PI / 2, ['water', 'spawn', 'sleep']);
        w.anchor('far', pathX(40), height(pathX(40), 40), 40, 0, ['far', 'watch', 'being']);
        w.anchor('forest', pathX(10) + 14, height(pathX(10) + 14, 10), 10, 0, ['being', 'sleep']);
        w.anchor('sky', pathX(-30), 16, -30, Math.PI, ['sky']);
        // ---- each frame
        const camP = C.camera.position;
        w.each((dt, t) => {
          field.tick(t, C.scene.fog);
          // the six lanterns nearest her light the cut-outs; four light the ground
          lightT -= dt;
          if (lightT <= 0) {
            lightT = 0.4;
            const near = lanterns.map((l) => [l, (l[0] - camP.x) ** 2 + (l[2] - camP.z) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, 6);
            near.forEach((q, i) => { field.lights.pos[i].set(q[0][0], q[0][1], q[0][2]); field.lights.col[i].setRGB(1.6, 0.8, 0.35); if (pls[i]) pls[i].position.set(q[0][0], q[0][1] - 0.3, q[0][2]); });
            field.mat.uniforms.uAmb.value.setRGB(0.24, 0.26, 0.38);
          }
          const fpos = fg.attributes.position.array; for (let i = 0; i < N; i += 7) fpos[i * 3 + 1] += Math.sin(t * 2 + i) * 0.004; fg.attributes.position.needsUpdate = true;
          // the path comes round again
          if (m.anoms.has('endlessPath')) {
            const B = C.body.pos;
            if (B.z > ZS) { B.z -= PER; dl.beings.shift(0, -PER); loopSeen(); } else if (B.z < -ZS) { B.z += PER; dl.beings.shift(0, PER); loopSeen(); }
          }
          if (m.anoms.has('lanternFollow') && lanternIdx.length) {
            for (let n = 0; n < 6; n++) {
              const i = lanternIdx[(Math.floor(t * 10) * 6 + n) % lanternIdx.length], it = field.items[i];
              if (dl.player.sees(new T.Vector3(it.x, it.y, it.z), 0.6)) continue;
              const dx = camP.x - it.x, dz = camP.z - it.z, d = Math.hypot(dx, dz);
              if (d > 3 && d < 30) { field.move(i, it.x + dx / d * 0.05, it.y, it.z + dz / d * 0.05); w.data.crept = (w.data.crept || 0) + 1; if (w.data.crept === 400) dl.anomaly.seen('lanternFollow'); }
            }
          }
          if (m.anoms.has('spriteSwap') && figures.length && Math.random() < dt * 2) {
            const i = figures[Math.floor(Math.random() * figures.length)], it = field.items[i];
            if (!dl.player.sees(new T.Vector3(it.x, it.y + 0.8, it.z), 1)) { field.setCell(i, lr.pick(['figure', 'mask', 'fox', 'moth', 'lantern'])); w.data.swaps = (w.data.swaps || 0) + 1; if (w.data.swaps === 8) dl.anomaly.seen('spriteSwap'); }
          }
          if (flip && !w.data.flipSeen && t > 15) { w.data.flipSeen = true; dl.anomaly.seen('paperBacks'); }
        });
        function loopSeen() { m.loops = (m.loops || 0) + 1; dl.anomaly.seen('endlessPath'); dl.psyche.observe('loop'); }
      }
    });
    // What the stalls hold.
    const STALL = [
      { key: 'mask', verb: 'try on a mask', motifs: ['mask', 'mirror', 'eye'], use: () => { dl.core.filters.now({ flash: 0.6 }); dl.core.filters.to({ flash: 0, kaleido: 0 }); dl.director.link({ kind: 'mirror', motifs: ['mask', 'mirror'], key: 'lanterns:mask', delay: 0.8, label: 'tried on a paper mask' }); } },
      { key: 'goldfish', verb: 'take the goldfish', motifs: ['water', 'childhood', 'warm'], use: () => dl.director.link({ kind: 'water', motifs: ['water', 'childhood'], key: 'lanterns:goldfish', label: 'carried a goldfish in a bag' }) },
      { key: 'sweets', verb: 'take a sweet', motifs: ['childhood', 'warm', 'home'], use: () => dl.director.link({ kind: 'home', motifs: ['childhood', 'home'], key: 'lanterns:sweets', label: 'ate a sweet from the stall' }) },
      { key: 'paperlantern', verb: 'light a lantern', motifs: ['light', 'sky'], use: () => dl.director.link({ kind: 'sky', motifs: ['light', 'sky'], key: 'lanterns:sky', delay: 1, label: 'lit a lantern and went up with it' }) },
      { key: 'fortune', verb: 'draw a fortune', motifs: ['paper', 'eye'], use: () => dl.ui.letter(dl.ui.fortune()) },
      { key: 'windup', verb: 'wind the bird', motifs: ['toy', 'sky', 'machine'], use: () => { dl.audio.play('chimeUp'); dl.director.link({ kind: 'thing', motifs: ['toy', 'sky'], key: 'lanterns:bird', delay: 1.2, label: 'wound up a tin bird' }); } }
    ];
    return { height, pathX };
  });

  /* ================================================================ PLACE: the swarm (particles)
     A valley made of particles: about a quarter of a million points lie where the ground would be and shine in the
     palette of the place. A river of points flows down the valley floor, islands of points float overhead, a tree of
     points stands in the middle. Points shy away from you as you walk through them. Nothing here is a surface.
     Anomalies: the ground dissolves under your feet (dissolve), a shape from the last place forms out of the swarm
     (particleCopy), the river flows up into the sky (riverUp). */
  DL.module('swarm', (dl) => {
    const riverX = (z) => Math.sin(z * 0.035) * 14 + Math.sin(z * 0.011 + 2) * 9;
    function height(x, z) {
      const base = fbm(x * 0.018 + 3, z * 0.018 + 7, 5) * 16 - 5 + Math.abs(x) * 0.08;
      const r = Math.abs(x - riverX(z));
      return base - 4.5 * (1 - smooth(r / 9));
    }
    const WATER = (x, z) => height(x, z) < -3.2;
    const TERRAIN_VS = `attribute vec3 aCol; attribute float aR; uniform float uTime, uSize, uDissolve, uDissolveR; uniform vec3 uPlayer, uDissolveAt; varying vec3 vCol; varying float vA;
      void main() {
        vec3 p = position;
        vec3 d = p - uPlayer; float r = length(d.xz);
        p.y += exp(-r * r * 0.35) * 0.9 * (0.5 + aR);                       // they shy away from her
        p.xz += normalize(d.xz + 0.0001) * exp(-r * r * 0.5) * 0.6;
        p.y += sin(uTime * (0.6 + aR) + aR * 50.0) * 0.06;
        if (uDissolve > 0.0) { float q = length(p.xz - uDissolveAt.xz); float k = smoothstep(uDissolveR, uDissolveR * 0.3, q) * uDissolve; p.y -= k * k * (6.0 + aR * 18.0); }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = min(12.0, uSize * (700.0 / max(0.5, -mv.z)) * (0.6 + aR * 0.8));
        gl_Position = projectionMatrix * mv;
        vCol = aCol * (0.75 + 0.35 * sin(uTime * 1.7 + aR * 31.0)); vA = 1.0;
      }`;
    const GLOW_FS = `uniform sampler2D tGlow; varying vec3 vCol; varying float vA; void main() { float g = texture2D(tGlow, gl_PointCoord).a; if (g < 0.03) discard; gl_FragColor = vec4(vCol * g, g * vA); }`;
    function pointsMat(extra) {
      const m = new T.ShaderMaterial({ uniforms: Object.assign({ uTime: { value: 0 }, uSize: { value: 0.075 }, uPlayer: { value: new T.Vector3() }, uDissolve: { value: 0 }, uDissolveR: { value: 6 }, uDissolveAt: { value: new T.Vector3() }, tGlow: { value: dl.gfx.GLOW } }, extra || {}),
        vertexShader: TERRAIN_VS, fragmentShader: GLOW_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
      m.userData.own = true; return m;
    }
    function cloud(n, fn, mat) {
      const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), rr = new Float32Array(n), v = new T.Vector3(), c = new T.Color();
      for (let i = 0; i < n; i++) { fn(i, v, c); pos.set([v.x, v.y, v.z], i * 3); col.set([c.r, c.g, c.b], i * 3); rr[i] = (i * 0.618034) % 1; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aCol', new T.BufferAttribute(col, 3)); g.setAttribute('aR', new T.BufferAttribute(rr, 1));
      const p = new T.Points(g, mat); p.frustumCulled = false; return p;
    }
    dl.world.define({
      id: 'swarm', name: 'a valley made of light', short: 'the swarm', color: '#40e0c0', open: true,
      motifs: { light: 0.9, sky: 0.7, water: 0.6, forest: 0.6, empty: 0.5, music: 0.4, crowd: 0.4, fall: 0.5, loop: 0.3 },
      anomalies: ['dissolve', 'particleCopy', 'riverUp'],
      look: (m) => ({ sky: { top: 0x020208, mid: 0x0a0a24, bot: 0x1a2040, stars: 1, nebula: 0.5, aurora: 0.8, auroraA: 0x40ffc0, auroraB: 0x8040ff, moonSize: 0.0 },
        fog: [0x060814, 18, 120], filters: { bloom: 0.8, chroma: 0.004, feedback: 0.42, grain: 0.04, vignette: 0.6 } }),
      bed: () => [{ type: 'wind', f: 180, k: 0.35 }, { type: 'drone', notes: [38, 45, 50, 57], k: 0.35, bright: 900 }, { type: 'birds', k: 0.15 }, { type: 'fountain', k: 0.3, at: [0, -3, 0], range: 40 }],
      music: (m, r) => ({ inst: r.pick(['bell', 'epiano', 'marimba']), tempo: 1.0, k: 0.4, density: 0.5, octave: 1, transform: r.pick(['normal', 'reverse']) }),
      build(w, m, r) {
        const lr = rngOf('swarm', m.layoutSeed), C = dl.core;
        const pal = dl.gfx.PALS[lr.int(0, 5)], pc = (t, c) => c.setRGB(pal[0][0] + pal[1][0] * Math.cos(TAU * (pal[2][0] * t + pal[3][0])), pal[0][1] + pal[1][1] * Math.cos(TAU * (pal[2][1] * t + pal[3][1])), pal[0][2] + pal[1][2] * Math.cos(TAU * (pal[2][2] * t + pal[3][2])));
        const dens = m.sparse ? 0.5 : 1;
        const tMat = pointsMat();
        // ---- the ground: points on the height field, coloured by height
        const NG = Math.round(220000 * dens), R = 68;
        const ground = cloud(NG, (i, v, c) => { const x = lr.range(-R, R), z = lr.range(-R, R), h = height(x, z); v.set(x, h + lr.range(-0.05, 0.12), z); pc((h + 6) / 22 + lr.range(-0.05, 0.05), c); c.multiplyScalar(0.85); }, tMat);
        w.add(ground);
        // ---- the river: points flowing down the valley (or up into the sky)
        const NR = 16000, up = m.anoms.has('riverUp');
        const rMat = new T.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uUp: { value: up ? 1 : 0 }, tGlow: { value: dl.gfx.GLOW }, uSize: { value: 0.05 } },
          vertexShader: `attribute vec3 aCol; attribute float aR; uniform float uTime, uUp, uSize; varying vec3 vCol; varying float vA;
            float rx(float z) { return sin(z * 0.035) * 14.0 + sin(z * 0.011 + 2.0) * 9.0; }
            void main() { float z = mod(position.z + uTime * (3.0 + aR * 2.0) + 90.0, 180.0) - 90.0; vec3 p = vec3(rx(z) + position.x, position.y, z);
              if (uUp > 0.5) { float k = smoothstep(-20.0, 60.0, z); p.y += k * k * 40.0; p.x += sin(z * 0.2 + uTime) * k * 4.0; }
              vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = uSize * (700.0 / max(0.5, -mv.z)); gl_Position = projectionMatrix * mv; vCol = aCol; vA = 1.0; }`,
          fragmentShader: GLOW_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
        rMat.userData.own = true;
        const river = cloud(NR, (i, v, c) => { const z = lr.range(-90, 90); v.set(lr.range(-3.5, 3.5), -3.4 + lr.range(0, 0.25), z); c.setRGB(0.3, 0.6, 1.0); }, rMat);
        w.add(river);
        // ---- islands of points floating overhead
        const isles = [];
        for (let k = 0; k < 4; k++) {
          const cx = lr.range(-50, 50), cz = lr.range(-50, 50), cy = lr.range(16, 28), rad = lr.range(5, 9);
          const isle = cloud(5000, (i, v, c) => { const a = lr.range(0, TAU), rr = Math.sqrt(lr()) * rad, h = (1 - rr / rad) * lr.range(-4, 0.6); v.set(Math.cos(a) * rr, h, Math.sin(a) * rr); pc(0.6 + h * 0.05, c); }, tMat);
          isle.position.set(cx, cy, cz); w.add(isle); isles.push(isle);
        }
        // ---- the tree of points
        const tx = lr.range(-10, 10), tz = lr.range(-10, 10), ty = height(tx, tz);
        const branches = [];
        (function grow(x, y, z, dx, dy, dz, len, depth) {
          const x2 = x + dx * len, y2 = y + dy * len, z2 = z + dz * len; branches.push([x, y, z, x2, y2, z2, depth]);
          if (depth >= 5) return;
          for (let k = 0; k < 3; k++) { const a = lr.range(0, TAU), s = lr.range(0.4, 0.8); const nx = dx + Math.cos(a) * s, nz = dz + Math.sin(a) * s, ny = dy * 0.8 + 0.25, L = Math.hypot(nx, ny, nz); grow(x2, y2, z2, nx / L, ny / L, nz / L, len * 0.68, depth + 1); }
        })(tx, ty, tz, 0, 1, 0, 9, 0);
        const tree = cloud(34000, (i, v, c) => {
          const b = branches[Math.floor(lr() * branches.length)], t = lr(), rad = Math.max(0.08, 1.4 * Math.pow(0.6, b[6]));
          const a = lr.range(0, TAU); v.set(lerp(b[0], b[3], t) + Math.cos(a) * rad * lr(), lerp(b[1], b[4], t), lerp(b[2], b[5], t) + Math.sin(a) * rad * lr());
          if (b[6] >= 4 && lr.chance(0.6)) { v.x += lr.range(-1.5, 1.5); v.y += lr.range(-1, 1.5); v.z += lr.range(-1.5, 1.5); c.setRGB(1.0, 0.45, 0.75); } else c.setRGB(0.55, 0.4, 0.9);
        }, tMat);
        w.add(tree);
        const heart = new T.Mesh(new T.SphereGeometry(0.5, 12, 8), new T.MeshBasicMaterial({ color: 0xffe0f0 })); heart.material.userData.own = true; heart.position.set(tx, ty + 2.2, tz + 1.5); w.add(heart);
        w.touch({ at: heart, r: 0.7, key: 'swarm:heart', verb: 'hold the light in the tree', motifs: ['light', 'forest', 'warm'], use: () => dl.director.link({ kind: 'light', motifs: ['light', 'forest'], key: 'swarm:heart', label: 'held the light inside the tree of points' }) });
        // ---- a door drawn in points, standing on a hill
        const dxp = lr.range(25, 45) * lr.sign(), dzp = lr.range(-40, 40), dyp = height(dxp, dzp);
        const door = cloud(2500, (i, v, c) => { const side = Math.floor(lr() * 4), t = lr(); const pts = [[-0.6 + t * 1.2, 2.3], [-0.6, t * 2.3], [0.6, t * 2.3], [-0.6 + t * 1.2, 0]][side]; v.set(pts[0], pts[1], lr.range(-0.05, 0.05)); c.setRGB(1, 0.95, 0.8); }, tMat);
        door.position.set(dxp, dyp, dzp); door.rotation.y = lr.range(0, TAU); w.add(door);
        w.touch({ at: new T.Vector3(dxp, dyp + 1.1, dzp), r: 0.8, bump: true, bumpR: 0.7, key: 'swarm:door', verb: 'walk through', motifs: ['door', 'light'], use: () => dl.director.link({ kind: 'door', motifs: ['door', 'light'], key: 'swarm:door', label: 'walked through a door drawn in light' }) });
        // ---- a shape from the last place, forming out of the swarm
        if (m.anoms.has('particleCopy')) {
          const sx = lr.range(-30, 30), sz = lr.range(20, 40), sy = height(sx, sz);
          const house = cloud(9000, (i, v, c) => { const f = lr(); if (f < 0.7) { const face = Math.floor(lr() * 4), u = lr.range(-4, 4), h = lr.range(0, 5); v.set(face < 2 ? u : (face === 2 ? -4 : 4), h, face < 2 ? (face ? -3 : 3) : u * 0.75); } else { const u = lr.range(-4.4, 4.4), q = lr(); v.set(u, 5 + (1 - Math.abs(q * 2 - 1)) * 3, (q * 2 - 1) * 3.4); } c.setRGB(1, 0.85, 0.6); }, tMat);
          house.position.set(sx, sy, sz); w.add(house);
          w.touch({ at: new T.Vector3(sx, sy + 2, sz + 3), r: 2, key: 'swarm:copy', verb: 'go in', motifs: ['home', 'door'], use: () => dl.director.link({ kind: 'home', motifs: ['home', 'door'], key: 'swarm:copy', label: 'went into a house made of points' }) });
          w.zone({ x0: sx - 12, x1: sx + 12, z0: sz - 12, z1: sz + 12 }, () => dl.anomaly.seen('particleCopy'));
        }
        // ---- standing on it: the height field; the tree trunk stops you; the river takes you
        let dissolving = 0, dissolveAt = null, timeHere = 0;
        w.ground = (x, z) => (dissolveAt && Math.hypot(x - dissolveAt.x, z - dissolveAt.z) < dissolving * 5) ? -60 : height(x, z);
        w.blocked = (x, z) => Math.hypot(x - tx, z - tz) < 1.6 || Math.abs(x) > 67 || Math.abs(z) > 67;
        const riverZone = { t: 0 };
        // ---- anchors
        const spot = (x, z) => [x, height(x, z), z];
        const s0 = spot(riverX(-40) + 12, -40);
        w.anchor('start', s0[0], s0[1], s0[2], Math.PI * 0.8, ['spawn']);
        const s1 = spot(tx + 8, tz + 8); w.anchor('tree', s1[0], s1[1], s1[2], Math.PI * 1.25, ['spawn', 'being', 'sleep']);
        const s2 = spot(riverX(30) + 8, 30); w.anchor('bank', s2[0], s2[1], s2[2], -Math.PI / 2, ['water', 'spawn', 'being']);
        const s3 = spot(dxp * 0.8, dzp); w.anchor('hill', s3[0], s3[1], s3[2], 0, ['far', 'watch', 'being']);
        w.anchor('sky', s0[0], s0[1] + 18, s0[2], 0, ['sky']);
        // ---- each frame
        w.each((dt, t) => {
          for (const mt of [tMat, rMat]) mt.uniforms.uTime.value = t;
          tMat.uniforms.uPlayer.value.copy(C.body.pos);
          isles.forEach((s, i) => { s.rotation.y = t * 0.03 * (i % 2 ? 1 : -1); s.position.y += Math.sin(t * 0.3 + i) * 0.003; });
          tree.rotation.y = 0;
          // into the river
          if (WATER(C.body.pos.x, C.body.pos.z) && C.body.grounded) { riverZone.t += dt; if (riverZone.t > 1.2) { riverZone.t = -99; dl.director.link({ kind: 'water', motifs: ['water', 'light'], key: 'swarm:river', label: 'waded into the river of light' }); } }
          // the ground gives way
          timeHere += dt;
          if (m.anoms.has('dissolve') && timeHere > 45 && !dissolveAt && C.body.grounded) { dissolveAt = C.body.pos.clone(); tMat.uniforms.uDissolveAt.value.copy(dissolveAt); dl.audio.play('whoosh'); dl.anomaly.seen('dissolve'); }
          if (dissolveAt) { dissolving = Math.min(1.6, dissolving + dt * 0.25); tMat.uniforms.uDissolve.value = Math.min(1, dissolving); tMat.uniforms.uDissolveR.value = 2 + dissolving * 6; }
          if (up && !w.data.upSeen && C.body.pitch > 0.4) { w.data.upSeen = true; dl.anomaly.seen('riverUp'); }
        });
      }
    });
    return { height, riverX };
  });

  /* ================================================================ PLACE: the dunes (shader terrain)
     Endless dunes at night under an aurora. The ground is a grid that travels with you, raised into dunes and
     ripples (heights on the CPU, so you walk on what you see; ripples, sparkle and light in the shader). Lights
     drift over the sand. Monoliths with glowing writing, a ring of stones, two hands coming up out of the sand, a
     television half buried, a ladder into the sky, a lamp post with a bench.
     Anomalies: the dunes breathe (duneBreath), a door on the horizon that stays on the horizon until you stop
     (horizonDoor), a lake that is never closer (mirage), sand falling from the sky (sandfall). */
  DL.module('dunes', (dl) => {
    function height(x, z) {
      const warp = fbm(x * 0.008 + 5, z * 0.008 + 9, 2) * 6;
      return fbm(x * 0.012, z * 0.012, 4) * 14 - 6 + 3 * Math.pow(Math.abs(Math.sin(x * 0.05 + warp + z * 0.015)), 1.5);
    }
    dl.world.define({
      id: 'dunes', name: 'dunes under an aurora', short: 'the dunes', color: '#e0a860', open: true,
      motifs: { sky: 0.9, empty: 1, night: 0.8, light: 0.5, fall: 0.3, eye: 0.4, travel: 0.6, door: 0.4, water: 0.2 },
      anomalies: ['duneBreath', 'horizonDoor', 'mirage', 'sandfall'],
      look: (m) => ({ sky: { top: 0x01020a, mid: 0x0a1030, bot: 0x2a2a50, stars: 1, nebula: 0.3, aurora: 1.2, auroraA: 0x30ff90, auroraB: 0xff40c0, moonSize: 0.03, moonDir: [-0.5, 0.25, -1] },
        fog: [0x0a1028, 30, 190], filters: { bloom: 0.4, chroma: 0.0025, feedback: 0.15, grain: 0.07, vignette: 0.55 } }),
      bed: () => [{ type: 'wind', f: 260, k: 0.55 }, { type: 'wind', f: 900, k: 0.15 }, { type: 'drone', notes: [36, 43, 47], k: 0.2, bright: 400 }, { type: 'distant', sounds: ['horn', 'chime'], k: 0.2 }],
      music: (m, r) => ({ inst: r.pick(['flute', 'strings', 'choir']), tempo: 0.8, k: 0.4, density: 0.4, transpose: -5, bass: true }),
      build(w, m, r) {
        const lr = rngOf('dunes', m.layoutSeed), C = dl.core;
        const breath = { k: 1 };
        // ---- the travelling ground
        const SIZE = 280, SEG = 150, geo = new T.PlaneGeometry(SIZE, SIZE, SEG, SEG); geo.rotateX(-Math.PI / 2);
        const base = geo.attributes.position.array.slice();
        const centre = new T.Vector2(1e9, 1e9);
        function recentre(cx, cz) {
          centre.set(Math.round(cx / 8) * 8, Math.round(cz / 8) * 8);
          const p = geo.attributes.position;
          for (let i = 0; i < p.count; i++) { const x = base[i * 3] + centre.x, z = base[i * 3 + 2] + centre.y; p.setXYZ(i, x, height(x, z), z); }
          p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
        }
        const L = 4, lp = Array.from({ length: L }, () => new T.Vector3(0, -99, 0)), lc = Array.from({ length: L }, (_, i) => new T.Color().setHSL(0.08 + i * 0.12, 0.9, 0.6));
        const mat = new T.ShaderMaterial({
          uniforms: { uTime: { value: 0 }, uBreath: { value: 1 }, uMoon: { value: new T.Vector3(-0.5, 0.35, -1).normalize() }, uLP: { value: lp }, uLC: { value: lc }, uFog: { value: new T.Color(0x0a1028) }, uFogFar: { value: 190 },
            uSand: { value: new T.Color(m.hueShift ? 0xc890e0 : 0xd8b080) } },
          vertexShader: `uniform float uBreath; varying vec3 vW; varying vec3 vN; varying float vD;
            void main() { vec3 p = position; p.y *= uBreath; vW = p; vN = normal; vec4 mv = modelViewMatrix * vec4(p, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
          fragmentShader: `${dl.gfx.NOISE} uniform float uTime, uFogFar; uniform vec3 uMoon, uFog, uSand; uniform vec3 uLP[4]; uniform vec3 uLC[4]; varying vec3 vW; varying vec3 vN; varying float vD;
            void main() {
              vec3 n = normalize(vN);
              float rip = sin(vW.x * 2.6 + vW.z * 0.9 + dlFbm(vW.xz * 0.3, 2) * 6.0) * 0.5 + 0.5;
              vec3 sand = uSand * (0.8 + rip * 0.2) * (0.85 + dlFbm(vW.xz * 0.05, 3) * 0.3);
              vec3 c = sand * (0.08 + 0.55 * max(dot(n, uMoon), 0.0)) * vec3(0.55, 0.65, 1.0);
              for (int i = 0; i < 4; i++) { vec3 l = uLP[i] - vW; c += sand * uLC[i] * max(dot(n, normalize(l)), 0.0) * 10.0 / (1.0 + dot(l, l) * 0.2); }
              float sp = step(0.985, dlH2(floor(vW.xz * 18.0))) * (0.5 + 0.5 * sin(uTime * 3.0 + vW.x * 9.0)); c += vec3(sp) * 0.5 * max(dot(n, uMoon), 0.0);
              c += vec3(0.05, 0.15, 0.1) * max(n.y, 0.0) * 0.4;
              c = mix(c, uFog, smoothstep(30.0, uFogFar, vD));
              gl_FragColor = vec4(c, 1.0); }`
        });
        mat.userData.own = true;
        const ground = new T.Mesh(geo, mat); ground.frustumCulled = false; w.add(ground);
        recentre(0, 0);
        const H = (x, z) => height(x, z) * breath.k;
        // ---- things in the sand
        const glyphMat = new T.ShaderMaterial({ uniforms: { uTime: { value: 0 } }, vertexShader: 'varying vec3 vP; varying vec3 vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          fragmentShader: `${dl.gfx.NOISE} uniform float uTime; varying vec3 vP; varying vec3 vN; void main() { vec2 g = floor(vec2(vP.x + vP.z, vP.y) * 4.0); float on = step(0.6, dlH2(g)) * step(0.15, fract((vP.y + uTime * 0.3) * 0.5));
            float lit = 0.06 + 0.2 * max(dot(normalize(vN), normalize(vec3(-0.5, 0.35, -1.0))), 0.0); vec3 c = vec3(0.03, 0.03, 0.05) + vec3(lit * 0.2) + vec3(0.3, 0.9, 1.0) * on * (0.6 + 0.4 * sin(uTime * 2.0 + g.y)); gl_FragColor = vec4(c, 1.0); }` });
        glyphMat.userData.own = true;
        const things = [];
        const placeAt = (x, z) => [x, height(x, z), z];
        for (let i = 0; i < 7; i++) {
          const [x, y, z] = placeAt(lr.range(-110, 110), lr.range(-110, 110)), hh = lr.range(6, 14);
          const mono = new T.Mesh(new T.BoxGeometry(2, hh, 0.7), glyphMat); mono.position.set(x, y + hh / 2 - 1, z); mono.rotation.y = lr.range(0, TAU); w.add(mono);
          w.box(x - 1.1, y - 2, z - 1.1, x + 1.1, y + hh, z + 1.1); things.push(['monolith', x, z]);
          w.touch({ at: new T.Vector3(x, y + 1.5, z), r: 1.2, reach: 3.5, key: 'dunes:monolith', verb: 'read the writing', gaze: 2.5, motifs: ['eye', 'night', 'sky'], use: () => { dl.audio.play('hum'); dl.director.link({ kind: 'thing', motifs: ['eye', 'sky'], key: 'dunes:monolith', delay: 1, label: 'read the writing on a monolith' }); } });
        }
        // a ring of stones
        { const [cx, cy, cz] = placeAt(lr.range(-40, 40), lr.range(30, 60)); const stone = new T.MeshLambertMaterial({ color: 0x5a5060 }); stone.userData.own = true;
          for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = cx + Math.cos(a) * 9, z = cz + Math.sin(a) * 9, y = height(x, z); const s = new T.Mesh(new T.BoxGeometry(1.4, 4.5, 0.9), stone); s.position.set(x, y + 1.6, z); s.rotation.y = -a; w.add(s); w.box(x - 0.8, y - 1, z - 0.8, x + 0.8, y + 4, z + 0.8); }
          w.anchor('ring', cx, cy, cz, 0, ['being', 'sleep', 'spawn']);
          w.touch({ at: new T.Vector3(cx, cy + 0.3, cz), r: 1.5, reach: 3, key: 'dunes:ring', verb: 'lie down in the circle', motifs: ['sleep', 'sky', 'night'], use: () => { dl.director.deeper(); dl.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'dunes:ring', label: 'lay down in the ring of stones', resolved: dl.beings.deeperTarget() }); } }); }
        // two hands coming up out of the sand
        { const [hx, hy, hz] = placeAt(lr.range(-70, -30), lr.range(-60, 0)); const skin = new T.MeshLambertMaterial({ color: 0xd8c0b0 }); skin.userData.own = true;
          for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(hx + s * 5, hy - 1, hz); g.rotation.z = s * 0.15; w.add(g);
            const arm = new T.Mesh(new T.CylinderGeometry(1.1, 1.3, 7, 10), skin); arm.position.y = 3.5; g.add(arm);
            const palm = new T.Mesh(new T.BoxGeometry(2.6, 2.8, 1.0), skin); palm.position.y = 8.2; g.add(palm);
            for (let f = 0; f < 4; f++) { const fi = new T.Mesh(new T.CylinderGeometry(0.28, 0.3, 2.4, 6), skin); fi.position.set(-0.95 + f * 0.63, 10.7 - (f === 0 || f === 3 ? 0.3 : 0), 0); fi.rotation.x = 0.25; g.add(fi); }
            const th = new T.Mesh(new T.CylinderGeometry(0.3, 0.32, 2, 6), skin); th.position.set(s * -1.5, 8.6, 0.2); th.rotation.z = s * 0.9; g.add(th);
            w.box(hx + s * 5 - 1.4, hy - 2, hz - 1.4, hx + s * 5 + 1.4, hy + 8, hz + 1.4); }
          w.touch({ at: new T.Vector3(hx, hy + 1, hz), r: 2.5, reach: 4, key: 'dunes:hands', verb: 'stand between the hands', motifs: ['home', 'warm', 'sleep'], use: () => dl.director.link({ kind: 'home', motifs: ['home', 'warm'], key: 'dunes:hands', label: 'stood between two hands in the sand' }) });
          w.anchor('hands', hx, hy, hz + 8, Math.PI, ['spawn', 'being']); }
        // a television half buried, showing somewhere
        { const [x, y, z] = placeAt(lr.range(10, 40), lr.range(-30, 10)); const tv = new T.Mesh(new T.BoxGeometry(1.6, 1.2, 1.2), new T.MeshLambertMaterial({ color: 0x3a3430 })); tv.material.userData.own = true; tv.position.set(x, y + 0.3, z); tv.rotation.set(0.2, lr.range(0, TAU), 0.1); w.add(tv);
          const ph = dl.director.photoFor('dunes', lr);
          const scr = new T.Mesh(new T.PlaneGeometry(1.2, 0.9), new T.MeshBasicMaterial({ map: ph ? ph.tex : dl.gfx.textTex('·  ·  ·', { bg: '#202830', fg: '#c0d0e0' }) })); scr.material.userData.own = true; scr.position.z = 0.61; tv.add(scr);
          w.touch({ at: scr, r: 0.8, gaze: 2, reach: 4, key: 'dunes:tv', verb: 'watch', motifs: ['photo', 'machine'], use: () => ph ? dl.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'dunes:tv', label: 'watched a television buried in the sand' }) : dl.director.link({ kind: 'thing', motifs: ['machine'], key: 'dunes:tv', label: 'watched static in the sand' }) }); }
        // a ladder into the sky
        { const [x, y, z] = placeAt(lr.range(-20, 20), lr.range(-80, -50)); const wood = new T.MeshLambertMaterial({ color: 0x8a6a48 }); wood.userData.own = true;
          for (const s of [-0.5, 0.5]) { const rail = new T.Mesh(new T.BoxGeometry(0.12, 60, 0.12), wood); rail.position.set(x + s, y + 30, z); w.add(rail); }
          for (let k = 0; k < 120; k++) { const rung = new T.Mesh(new T.BoxGeometry(1, 0.08, 0.08), wood); rung.position.set(x, y + 0.4 + k * 0.5, z); w.add(rung); }
          w.touch({ at: new T.Vector3(x, y + 1.2, z), r: 0.8, key: 'dunes:ladder', verb: 'climb', motifs: ['sky', 'height', 'stairs'], use: () => dl.director.link({ kind: 'sky', motifs: ['sky', 'height'], key: 'dunes:ladder', label: 'climbed the ladder into the sky' }) }); }
        // a lamp post and a bench, somewhere to wait
        { const [x, y, z] = placeAt(lr.range(30, 60), lr.range(20, 60)); const iron = new T.MeshLambertMaterial({ color: 0x202024 }); iron.userData.own = true;
          const post = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 4, 6), iron); post.position.set(x, y + 2, z); w.add(post);
          const bulb = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), new T.MeshBasicMaterial({ color: 0xfff0c0 })); bulb.material.userData.own = true; bulb.position.set(x, y + 4.1, z); w.add(bulb);
          const bench = new T.Mesh(new T.BoxGeometry(1.8, 0.1, 0.5), iron); bench.position.set(x + 1, y + 0.45, z); w.add(bench);
          w.light(0xffe0a0, 2.5, 18, x, y + 3.8, z);
          w.anchor('lamp', x + 2, y, z + 2, 0, ['spawn', 'being', 'sleep', 'far']);
          w.touch({ at: bench, r: 1, key: 'dunes:bench', verb: 'sit and wait', motifs: ['travel', 'empty', 'night'], use: () => { dl.director.D.left += 30; dl.audio.play('horn', { k: 0.5 }); dl.director.link({ kind: 'vehicle', motifs: ['travel'], key: 'dunes:bench', delay: 5, label: 'sat on a bench in the desert until something came' }); } }); }
        // drifting lights
        const orbs = [];
        for (let i = 0; i < L; i++) { const o = new T.Mesh(new T.SphereGeometry(0.15, 8, 6), new T.MeshBasicMaterial({ color: lc[i] })); o.material.userData.own = true; w.add(o); orbs.push({ o, ph: lr.range(0, TAU), r: lr.range(6, 16) }); }
        // the horizon door, the mirage, falling sand
        let door = null, lake = null, sand = null;
        if (m.anoms.has('horizonDoor')) { door = new T.Mesh(new T.PlaneGeometry(1.4, 2.6), new T.MeshBasicMaterial({ color: 0xfff6e8, side: T.DoubleSide, fog: false })); door.material.userData.own = true; w.add(door); door.userData.d = 70; door.userData.dir = new T.Vector3(1, 0, 0);
          w.touch({ at: door, r: 1, bump: true, bumpR: 1, key: 'dunes:horizondoor', verb: 'go through', motifs: ['door', 'travel', 'sky'], use: () => dl.director.link({ kind: 'door', motifs: ['door', 'travel'], key: 'dunes:horizondoor', label: 'reached the door on the horizon' }) }); }
        if (m.anoms.has('mirage')) { lake = new T.Mesh(new T.CircleGeometry(14, 32), new T.MeshBasicMaterial({ color: 0x9ad0ff, transparent: true, opacity: 0.75, fog: false })); lake.material.userData.own = true; lake.rotation.x = -Math.PI / 2; w.add(lake); lake.userData.gaze = 0; }
        if (m.anoms.has('sandfall')) { const N = 3000, sp = new Float32Array(N * 3); for (let i = 0; i < N; i++) sp.set([lr.range(-30, 30), lr.range(0, 40), lr.range(-30, 30)], i * 3); const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
          sand = new T.Points(sg, new T.PointsMaterial({ size: 0.06, color: 0xe8c890 })); sand.material.userData.own = true; sand.frustumCulled = false; w.add(sand); }
        // ---- standing
        w.ground = (x, z) => H(x, z);
        // ---- anchors
        w.anchor('start', 0, height(0, 0), 0, lr.range(0, TAU), ['spawn']);
        for (let i = 0; i < 3; i++) { const x = lr.range(-60, 60), z = lr.range(-60, 60); w.anchor('far' + i, x, height(x, z), z, 0, ['far', 'watch', 'being']); }
        w.anchor('sky', 0, height(0, 0) + 20, 0, 0, ['sky']);
        // ---- each frame
        const camP = C.camera.position;
        w.each((dt, t) => {
          const B = C.body.pos;
          if (Math.abs(B.x - centre.x) > 24 || Math.abs(B.z - centre.y) > 24) recentre(B.x, B.z);
          mat.uniforms.uTime.value = t; glyphMat.uniforms.uTime.value = t;
          if (m.anoms.has('duneBreath')) { breath.k = 1 + Math.sin(t * 0.18) * 0.2; mat.uniforms.uBreath.value = breath.k; if (t > 25 && !w.data.breathSeen) { w.data.breathSeen = true; dl.anomaly.seen('duneBreath'); } }
          orbs.forEach((q, i) => { const a = t * 0.12 + q.ph; q.o.position.set(B.x + Math.cos(a) * q.r, 0, B.z + Math.sin(a * 1.3) * q.r); q.o.position.y = H(q.o.position.x, q.o.position.z) + 1.5 + Math.sin(t + i) * 0.4; lp[i].copy(q.o.position); });
          const f = dl.player.forward(); f.y = 0; f.normalize();
          if (door) {   // stays on the horizon while you move; comes to you when you stand still
            if (dl.player.PL.still > 3) door.userData.d = Math.max(2, door.userData.d - dt * 4); else if (dl.player.PL.speed > 0.5) door.userData.d = Math.min(70, door.userData.d + dt * 6);
            if (dl.player.PL.speed > 0.5 || !w.data.doorSet) { door.userData.dir.lerp(f, w.data.doorSet ? dt * 0.02 : 1).normalize(); w.data.doorSet = true; }
            const x = B.x + door.userData.dir.x * door.userData.d, z = B.z + door.userData.dir.z * door.userData.d;
            door.position.set(x, H(x, z) + 1.3, z); door.lookAt(B.x, door.position.y, B.z);
            if (door.userData.d < 20 && !w.data.doorSeen) { w.data.doorSeen = true; dl.anomaly.seen('horizonDoor'); }
          }
          if (lake) {   // never closer
            const x = B.x + f.x * 45, z = B.z + f.z * 45;
            lake.position.x = damp(lake.position.x, x, 0.4, dt); lake.position.z = damp(lake.position.z, z, 0.4, dt); lake.position.y = H(lake.position.x, lake.position.z) + 0.4;
            lake.material.opacity = 0.5 + Math.sin(t * 2) * 0.1;
            lake.userData.gaze = dl.player.PL.still > 0.5 && dl.player.gazeAt(lake.position) > 0.97 ? lake.userData.gaze + dt : 0;
            if (lake.userData.gaze > 5 && !w.data.lakeDone) { w.data.lakeDone = true; dl.anomaly.seen('mirage'); dl.director.link({ kind: 'water', motifs: ['water', 'travel'], key: 'dunes:mirage', label: 'looked at the lake until it was there' }); }
          }
          if (sand) { sand.position.set(camP.x, 0, camP.z); const a = sand.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 3) { a[i + 1] -= dt * 6; if (a[i + 1] < camP.y - 10) a[i + 1] += 50; } sand.geometry.attributes.position.needsUpdate = true; if (!w.data.sandSeen && t > 5) { w.data.sandSeen = true; dl.anomaly.seen('sandfall'); } }
        });
      }
    });
    return { height };
  });

  /* ================================================================ PLACE: the house with one lamp (lighting)
     A dark house of nine rooms at night, lit by nothing but the torch you carry, one bulb swinging on its cord, a
     television, and moonlight through the windows: real lights casting real shadows. Wallpaper, a bed, a kitchen, a
     piano, photographs on the walls. The dream begins and ends in its bedroom.
     Anomalies: a corridor that goes on for ever (houseLoops), things that exist only in the torchlight (onlyInLight),
     the bulb goes out when you look away (bulbOut), a ceiling that rises while you are not looking up (roomGrows),
     and the false awakening (falseAwakening). */
  DL.module('lamp', (dl) => {
    function merge(list) {
      let n = 0; const parts = list.map((p) => { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; n += g.attributes.position.count; return { g, m: p.m }; });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), v = new T.Vector3(), nm = new T.Matrix3(); let o = 0;
      for (const { g, m } of parts) { nm.getNormalMatrix(m); const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); pos.set([v.x, v.y, v.z], (o + i) * 3); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], (o + i) * 3); uv.set([U.getX(i), U.getY(i)], (o + i) * 2); }
        o += P.count; g.dispose(); }
      const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('uv', new T.BufferAttribute(uv, 2)); return out;
    }
    function paper(kind, a, b, r) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
      g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; g.strokeStyle = b;
      if (kind === 'stripes') for (let x = 0; x < 128; x += 16) g.fillRect(x, 0, 6, 128);
      else if (kind === 'flowers') for (let i = 0; i < 12; i++) { const x = (i % 4) * 32 + 16 + (Math.floor(i / 4) % 2) * 16, y = Math.floor(i / 4) * 43 + 20; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 5, y + Math.sin(k * 1.26) * 5, 4, 0, TAU); g.fill(); } }
      else if (kind === 'diamond') for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) { g.beginPath(); g.moveTo(x + 16, y + 4); g.lineTo(x + 28, y + 16); g.lineTo(x + 16, y + 28); g.lineTo(x + 4, y + 16); g.closePath(); g.stroke(); }
      else if (kind === 'wood') { for (let x = 0; x < 128; x += 2) { g.fillStyle = 'rgba(0,0,0,' + (0.05 + Math.abs(Math.sin(x * 0.3 + r() * 2)) * 0.12) + ')'; g.fillRect(x, 0, 1, 128); } g.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 1, 128); }
      else for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(0,0,0,' + r() * 0.06 + ')'; g.fillRect(r() * 128, r() * 128, 2, 2); }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
    }
    dl.world.define({
      id: 'lamp', name: 'a house with one lamp', short: 'the house with one lamp', color: '#e8c070',
      motifs: { home: 1, night: 0.9, sleep: 0.8, childhood: 0.6, door: 0.7, window: 0.6, mirror: 0.5, light: 0.5, music: 0.3, empty: 0.4, loop: 0.5 },
      anomalies: ['houseLoops', 'onlyInLight', 'bulbOut', 'roomGrows'], noBeings: ['whale'],
      look: (m) => ({ sky: { visible: false }, hemi: 0.1, fog: [0x020203, 4, 26], filters: { bloom: 0.45, chroma: 0.002, feedback: 0.08, grain: 0.1, vignette: 0.75, contrast: 1.1 } }),
      bed: () => [{ type: 'room', k: 0.4 }, { type: 'clock', k: 0.35 }, { type: 'wind', f: 220, k: 0.15 }, { type: 'talk', at: [6, 1.5, 6], k: 0.3, range: 10 }],
      music: (m, r) => ({ inst: r.pick(['musicbox', 'epiano']), tempo: 1.0, k: 0.35, density: 0.45, octave: 1 }),
      build(w, m, r) {
        const lr = rngOf('lamp', m.layoutSeed), C = dl.core;
        const H = 3 * (m.scale || 1), RS = 6, HALF = 9;
        const STATIC = new Map();
        const mat = (key, make) => { if (!STATIC.has(key)) STATIC.set(key, { mat: make(), list: [] }); return STATIC.get(key); };
        const block = (mk, x0, y0, z0, x1, y1, z1, solid) => {
          const sx = Math.abs(x1 - x0), sy = Math.abs(y1 - y0), sz = Math.abs(z1 - z0); if (sx < 0.01 || sy < 0.01 || sz < 0.01) return;
          const g = new T.BoxGeometry(sx, sy, sz), uv = g.attributes.uv, dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
          for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / 1.5, uv.getY(k) * dims[f][1] / 1.5); }
          mk.list.push({ geo: g, m: new T.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2) });
          if (solid !== false) w.box(x0, y0, z0, x1, y1, z1);
        };
        const std = (o) => () => { const M = new T.MeshStandardMaterial(Object.assign({ roughness: 0.85, metalness: 0 }, o)); M.userData.own = true; return M; };
        const papers = [['stripes', '#6a7a5a', '#5a6a4a'], ['flowers', '#8a6a7a', '#a88a96'], ['diamond', '#4a5a7a', '#6a7aa0'], ['plain', '#a89a80', '#000'], ['stripes', '#9a7050', '#806040'], ['flowers', '#5a7a8a', '#7a9aaa']];
        const floorM = mat('floor', std({ map: paper('wood', '#5a3a26', '#000', lr) }));
        const ceilM = mat('ceil', std({ color: 0x8a8478 }));
        const roomPaper = [];
        for (let i = 0; i < 9; i++) { const p = lr.pick(papers); roomPaper.push(mat('paper' + i, std({ map: paper(p[0], p[1], p[2], lr) }))); }
        // floors and ceilings
        block(floorM, -HALF, -0.2, -HALF, HALF, 0, HALF);
        const ceilY = { v: H };
        // walls: internal walls with doorways (a spanning tree of rooms, plus a few more), outer walls with windows
        const open = new Set();
        const key = (a, b) => a < b ? a + '|' + b : b + '|' + a;
        const visited = new Set([4]), stack = [4];
        while (stack.length) { const c = stack[stack.length - 1], ix = c % 3, iz = Math.floor(c / 3); const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [ix + a, iz + b]).filter(([a, b]) => a >= 0 && a < 3 && b >= 0 && b < 3).map(([a, b]) => b * 3 + a).filter((q) => !visited.has(q));
          if (!nb.length) { stack.pop(); continue; } const nx = lr.pick(nb); open.add(key(c, nx)); visited.add(nx); stack.push(nx); }
        for (let i = 0; i < 3; i++) { const a = lr.int(0, 8), b = a + (lr.chance(0.5) ? 1 : 3); if (b < 9 && (b - a === 3 || Math.floor(a / 3) === Math.floor(b / 3))) open.add(key(a, b)); }
        const T2 = 0.15, DW = 1.2, DH = 2.2;
        const wallX = (x, z0, z1, mk, hole) => { if (!hole) return block(mk, x - T2, 0, z0, x + T2, H, z1); const c = (z0 + z1) / 2; block(mk, x - T2, 0, z0, x + T2, H, c - hole.w / 2); block(mk, x - T2, 0, c + hole.w / 2, x + T2, H, z1); block(mk, x - T2, hole.y1, c - hole.w / 2, x + T2, H, c + hole.w / 2); if (hole.y0) block(mk, x - T2, 0, c - hole.w / 2, x + T2, hole.y0, c + hole.w / 2); };
        const wallZ = (z, x0, x1, mk, hole) => { if (!hole) return block(mk, x0, 0, z - T2, x1, H, z + T2); const c = (x0 + x1) / 2; block(mk, x0, 0, z - T2, c - hole.w / 2, H, z + T2); block(mk, c + hole.w / 2, 0, z - T2, x1, H, z + T2); block(mk, c - hole.w / 2, hole.y1, z - T2, c + hole.w / 2, H, z + T2); if (hole.y0) block(mk, c - hole.w / 2, 0, z - T2, c + hole.w / 2, hole.y0, z + T2); };
        const door = { w: DW, y1: DH }, win = { w: 1.4, y0: 0.9, y1: 2.1 };
        for (let iz = 0; iz < 3; iz++) for (let ix = 0; ix < 2; ix++) { const a = iz * 3 + ix; wallX(-HALF + (ix + 1) * RS, -HALF + iz * RS, -HALF + (iz + 1) * RS, roomPaper[a], open.has(key(a, a + 1)) ? door : null); }
        for (let iz = 0; iz < 2; iz++) for (let ix = 0; ix < 3; ix++) { const a = iz * 3 + ix; wallZ(-HALF + (iz + 1) * RS, -HALF + ix * RS, -HALF + (ix + 1) * RS, roomPaper[a], open.has(key(a, a + 3)) ? door : null); }
        const windows = [];
        for (let i = 0; i < 3; i++) {
          const zc = -HALF + i * RS + RS / 2, xc = -HALF + i * RS + RS / 2;
          const wW = lr.chance(0.6), wE = lr.chance(0.6);
          wallX(-HALF, -HALF + i * RS, -HALF + (i + 1) * RS, roomPaper[i * 3], wW ? win : null); if (wW) windows.push([-HALF, zc, Math.PI / 2]);
          wallX(HALF, -HALF + i * RS, -HALF + (i + 1) * RS, roomPaper[i * 3 + 2], wE ? win : null); if (wE) windows.push([HALF, zc, -Math.PI / 2]);
          wallZ(-HALF, -HALF + i * RS, -HALF + (i + 1) * RS, roomPaper[i], i === 1 ? door : null);                         // the front door (south, middle)
          wallZ(HALF, -HALF + i * RS, -HALF + (i + 1) * RS, roomPaper[6 + i], i === 1 && m.anoms.has('houseLoops') ? door : (lr.chance(0.5) ? win : null));
        }
        // moonlight in the windows: pale panes, and a cold light falling in through one of them
        const paneMat = new T.MeshBasicMaterial({ color: 0x5a6a9a }); paneMat.userData.own = true;
        for (const [x, z, ry] of windows) { const p = new T.Mesh(new T.PlaneGeometry(1.4, 1.2), paneMat); p.position.set(x + Math.sin(ry) * 0.2, 1.5, z); p.rotation.y = ry; w.add(p);
          w.touch({ at: p, r: 0.7, key: 'lamp:window', verb: 'climb out', motifs: ['window', 'night'], use: () => dl.director.link({ kind: 'window', motifs: ['window', 'night'], key: 'lamp:window', label: 'climbed out of a window into the night' }) }); }
        if (windows.length) { const [x, z, ry] = windows[0]; const moon = new T.SpotLight(0x8090ff, 18, 16, 0.6, 0.6, 1.5); moon.position.set(x + Math.sin(ry) * -4, 4, z + Math.cos(ry) * -4); moon.target.position.set(x + Math.sin(ry) * 3, 0, z); w.add(moon); w.add(moon.target); }
        // the front door
        const fd = new T.Mesh(new T.PlaneGeometry(DW, DH), new T.MeshStandardMaterial({ color: 0x5a3020, roughness: 0.7 })); fd.material.userData.own = true; fd.position.set(0, DH / 2, -HALF - 0.16); w.add(fd);
        w.touch({ at: fd, r: 0.7, key: 'lamp:frontdoor', verb: 'open the front door', motifs: ['door', 'home', 'night'], use: () => dl.director.link({ kind: 'door', motifs: ['door', 'home'], key: 'lamp:frontdoor', label: 'opened the front door of the house' }) });
        // ---- the rooms' contents
        const roles = lr.shuffle(['kitchen', 'living', 'piano', 'study', 'bath', 'nursery', 'store', 'hall']);
        const roomOf = []; for (let i = 0; i < 9; i++) roomOf.push(i === 1 ? 'bedroom' : roles.pop() || 'hall');
        const wood = mat('wood', std({ color: 0x6a4a34 })), cloth = mat('cloth', std({ color: 0xa04a4a })), white = mat('white', std({ color: 0xd8d4cc })), dark = mat('dark', std({ color: 0x1a1818 }));
        const furn = (mk, cx, cz, ox, oz, sx, sy, sz, y0) => block(mk, cx + ox - sx / 2, y0 || 0, cz + oz - sz / 2, cx + ox + sx / 2, (y0 || 0) + sy, cz + oz + sz / 2);
        let bedLamp = null, bedAt = null, tvAt = null, pianoAt = null, mirrorAt = null, photoSpots = [];
        roomOf.forEach((role, i) => {
          const cx = -HALF + (i % 3) * RS + RS / 2, cz = -HALF + Math.floor(i / 3) * RS + RS / 2;
          if (role === 'bedroom') { furn(wood, cx, cz, 1.6, 1.2, 1.4, 0.45, 2.1); furn(cloth, cx, cz, 1.6, 1.3, 1.36, 0.15, 1.9, 0.45); furn(white, cx, cz, 1.6, 0.45, 0.9, 0.12, 0.4, 0.6); furn(wood, cx, cz, 0.6, -0.2, 0.5, 0.6, 0.5); bedAt = [cx + 1.6, cz + 1.2]; bedLamp = [cx + 0.6, cz - 0.2]; }
          if (role === 'kitchen') { furn(wood, cx, cz, 0, 0, 1.6, 0.75, 1.0); furn(white, cx, cz, -2.3, 2.3, 0.8, 1.8, 0.7); furn(white, cx, cz, 0.5, 2.5, 3, 0.9, 0.6); w.touch({ at: new T.Vector3(cx - 2.3, 1, cz + 2.3), r: 0.6, key: 'lamp:fridge', verb: 'open the fridge', motifs: ['cold', 'home', 'light'], use: () => dl.director.link({ kind: 'cold', motifs: ['cold', 'light'], key: 'lamp:fridge', label: 'opened the fridge in the dark kitchen' }) }); }
          if (role === 'living') { furn(cloth, cx, cz, 0, 1.8, 2.2, 0.8, 0.9); furn(dark, cx, cz, 0, -2.3, 1.2, 0.9, 0.6); tvAt = [cx, cz - 2.3]; }
          if (role === 'piano') { furn(dark, cx, cz, 0, 2.2, 1.6, 1.3, 0.7); pianoAt = [cx, cz + 2.2]; }
          if (role === 'study') { furn(wood, cx, cz, 1.8, 0, 1.4, 0.75, 0.8); for (let k = 0; k < 3; k++) furn(wood, cx, cz, -2.6, -1.8 + k * 1.8, 0.4, 2.2, 1.6); }
          if (role === 'bath') { furn(white, cx, cz, 1.8, 1.6, 1.6, 0.6, 0.8); mirrorAt = [cx - 2.82, cz, Math.PI / 2]; }
          if (role === 'nursery') { furn(white, cx, cz, 1.6, -1.6, 1.2, 0.9, 0.7); }
          if (role === 'store') { for (let k = 0; k < 6; k++) furn(wood, cx, cz, lr.range(-2, 2), lr.range(-2, 2), 0.7, 0.6 + (k % 3) * 0.3, 0.7); }
          if (lr.chance(0.7)) photoSpots.push([cx + lr.range(-1.5, 1.5), cz - RS / 2 + 0.17, 0]);
        });
        // build the merged house
        for (const { mat: M, list } of STATIC.values()) { if (!list.length) continue; const mesh = new T.Mesh(merge(list), M); mesh.castShadow = true; mesh.receiveShadow = true; w.add(mesh); }
        // a ceiling (separate, so it can rise)
        const ceil = new T.Mesh(new T.PlaneGeometry(HALF * 2, HALF * 2), ceilM.mat); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; ceil.receiveShadow = true; w.add(ceil);
        w.box(-HALF, H, -HALF, HALF, H + 0.3, HALF);
        // the bulb, swinging on its cord, in the middle room
        const bulbPivot = new T.Group(); bulbPivot.position.set(0, H, 0); w.add(bulbPivot);
        const cord = new T.Mesh(new T.BoxGeometry(0.01, 0.9, 0.01), dark.mat); cord.position.y = -0.45; bulbPivot.add(cord);
        const bulb = new T.Mesh(new T.SphereGeometry(0.07, 10, 8), new T.MeshBasicMaterial({ color: 0xfff0c0 })); bulb.material.userData.own = true; bulb.position.y = -0.95; bulbPivot.add(bulb);
        const bulbL = new T.PointLight(0xffd8a0, 14, 16, 1.7); bulbL.castShadow = true; bulbL.shadow.mapSize.set(512, 512); bulbL.shadow.bias = -0.003; bulbL.position.y = -1.0; bulbPivot.add(bulbL);
        w.touch({ at: bulb, r: 0.4, key: 'lamp:bulb', verb: 'pull the cord', motifs: ['light', 'home'], use: () => { bulbL.visible = !bulbL.visible; bulb.visible = bulbL.visible; dl.audio.play('knock', { k: 0.3 }); if (!bulbL.visible) dl.director.link({ kind: 'light', motifs: ['light', 'night'], key: 'lamp:bulb', delay: 2.5, label: 'pulled the light cord and stood in the dark' }); } });
        // the one lamp that is still on, by the bed
        if (bedLamp) { const shade = new T.Mesh(new T.CylinderGeometry(0.14, 0.24, 0.26, 10, 1, true), new T.MeshBasicMaterial({ color: 0xffd8a0, side: T.DoubleSide })); shade.material.userData.own = true; shade.position.set(bedLamp[0], 0.85, bedLamp[1]); w.add(shade);
          const bl = new T.PointLight(0xffb870, 16, 10, 1.5); bl.castShadow = true; bl.shadow.mapSize.set(256, 256); bl.shadow.bias = -0.003; bl.position.set(bedLamp[0], 0.9, bedLamp[1]); w.add(bl); w.data.bedLamp = bedLamp;
          w.touch({ at: shade, r: 0.35, key: 'lamp:bedlamp', verb: 'switch it off', motifs: ['light', 'sleep', 'home'], use: () => { bl.visible = shade.visible = false; dl.director.link({ kind: 'sleep', motifs: ['sleep', 'light'], key: 'lamp:bedlamp', delay: 1.5, label: 'switched off the last lamp' }); } }); }
        // the television glow, the piano, the mirror, the bed, photographs
        if (tvAt) { const ph = dl.director.photoFor('lamp', lr); const scr = new T.Mesh(new T.PlaneGeometry(0.9, 0.7), new T.MeshBasicMaterial({ map: ph ? ph.tex : dl.gfx.textTex('', { bg: '#30406a' }) })); scr.material.userData.own = true; scr.position.set(tvAt[0], 0.95, tvAt[1] + 0.31); w.add(scr);
          const tvL = new T.PointLight(0x6a8aff, 3, 7, 1.5); tvL.position.set(tvAt[0], 1, tvAt[1] + 0.9); w.add(tvL); w.each((dt, t) => { tvL.intensity = 2.5 + Math.sin(t * 9) * Math.sin(t * 3.1) * 1.2; });
          w.touch({ at: scr, r: 0.5, gaze: 2, key: 'lamp:tv', verb: 'watch', motifs: ['photo', 'machine', 'light'], use: () => ph ? dl.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'lamp:tv', label: 'watched the television until it was a place' }) : dl.director.link({ kind: 'thing', motifs: ['machine'], key: 'lamp:tv', label: 'watched the blue television' }) }); }
        if (pianoAt) w.touch({ at: new T.Vector3(pianoAt[0], 1, pianoAt[1] - 0.3), r: 0.7, key: 'lamp:piano', verb: 'play a note', motifs: ['music', 'home'], use: () => { dl.psyche.observe('music'); dl.audio.setMusic({ inst: 'epiano', tempo: 0.9, k: 0.6, at: new T.Vector3(pianoAt[0], 1, pianoAt[1]), range: 14, transform: 'slow' }); } });
        if (mirrorAt) { const mm = new T.Mesh(new T.PlaneGeometry(0.8, 1.2), new T.MeshStandardMaterial({ color: 0xc8d0d8, metalness: 1, roughness: 0.05 })); mm.material.userData.own = true; mm.position.set(mirrorAt[0], 1.5, mirrorAt[1]); mm.rotation.y = mirrorAt[2]; w.add(mm);
          w.touch({ at: mm, r: 0.5, gaze: 2.2, key: 'lamp:mirror', verb: 'look into it', motifs: ['mirror', 'eye'], use: () => { dl.anomaly.seen('mirror'); dl.psyche.observe('mirror'); dl.core.filters.now({ mirror: 1, flash: 0.7 }); dl.core.filters.to({ flash: 0 }); dl.director.note('mirrored'); } }); }
        if (bedAt) w.touch({ at: new T.Vector3(bedAt[0], 0.6, bedAt[1]), r: 0.9, key: 'lamp:bed', verb: 'go back to sleep', motifs: ['sleep', 'home'], use: () => { dl.director.deeper(); dl.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'lamp:bed', label: 'went back to sleep inside the dream', resolved: dl.beings.deeperTarget() }); } });
        for (const [x, z] of photoSpots) { const ph = dl.director.photoFor('__any', rngOf('wall', x, z)); if (!ph) continue; const f = new T.Mesh(new T.PlaneGeometry(0.64, 0.48), new T.MeshStandardMaterial({ map: ph.tex, roughness: 0.6 })); f.material.userData.own = true; f.position.set(x, 1.6, z); w.add(f);
          const fr = new T.Mesh(new T.PlaneGeometry(0.76, 0.6), wood.mat); fr.position.set(x, 1.6, z - 0.005); w.add(fr);
          w.touch({ at: f, r: 0.4, gaze: 1.6, reach: 2.6, key: 'lamp:photo', verb: 'look closer', motifs: ['photo', 'home'], use: () => dl.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'lamp:photo', label: 'looked into a photograph on the wall' }) }); }
        // ---- things that are only there in the torchlight
        const torch = dl.player.torch;
        if (m.anoms.has('onlyInLight')) {
          const lit = new T.ShaderMaterial({ uniforms: { uTP: { value: new T.Vector3() }, uTD: { value: new T.Vector3() }, uCol: { value: new T.Color(0xe8e0f0) } },
            vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
            fragmentShader: 'uniform vec3 uTP, uTD, uCol; varying vec3 vW; void main() { vec3 d = vW - uTP; float k = dot(normalize(d), normalize(uTD)); if (k < 0.9 || length(d) > 12.0) discard; gl_FragColor = vec4(uCol * smoothstep(0.9, 0.97, k) / (1.0 + length(d) * 0.15), 1.0); }', side: T.DoubleSide });
          lit.userData.own = true;
          for (let i = 0; i < 6; i++) { const f = dl.beings.humanoid(1.75); const g = new T.Group();
            for (const s of f.segs) { const a = new T.Vector3(s[0], s[1], s[2]), b = new T.Vector3(s[3], s[4], s[5]); const len = a.distanceTo(b) + s[6] * 2; const cyl = new T.Mesh(new T.CapsuleGeometry(s[6], Math.max(0.01, len - s[6] * 2), 4, 8), lit); cyl.position.copy(a).add(b).multiplyScalar(0.5); cyl.lookAt(b); cyl.rotateX(Math.PI / 2); g.add(cyl); }
            const rx = lr.int(0, 8); g.position.set(-HALF + (rx % 3) * RS + RS / 2 + lr.range(-1.5, 1.5), 0, -HALF + Math.floor(rx / 3) * RS + RS / 2 + lr.range(-1.5, 1.5)); g.rotation.y = lr.range(0, TAU); w.add(g); }
          const writing = new T.Mesh(new T.PlaneGeometry(4, 1), lit); writing.position.set(0, 1.6, HALF - 0.17); writing.rotation.y = Math.PI; w.add(writing);
          w.each(() => { lit.uniforms.uTP.value.copy(torch.position); lit.uniforms.uTD.value.subVectors(torch.target.position, torch.position); });
          w.zone({ x0: -HALF, x1: HALF, z0: -HALF, z1: HALF }, () => setTimeout(() => dl.anomaly.seen('onlyInLight'), 6000));
        }
        // ---- a corridor that goes on for ever (through the north door)
        if (m.anoms.has('houseLoops')) {
          const seg = 6, len = seg * 5, z0 = HALF, cw = 1.2;
          const corr = mat('corr', std({ map: paper('stripes', '#5a4a3a', '#4a3a2a', lr) })), cfl = mat('cfloor', floorM.mat ? () => floorM.mat : null);
          for (let k = 0; k < 5; k++) { const zz = z0 + k * seg; block(corr, -cw - T2, 0, zz, -cw + T2, H, zz + seg); block(corr, cw - T2, 0, zz, cw + T2, H, zz + seg); block(cfl, -cw, -0.2, zz, cw, 0, zz + seg); }
          block(corr, -cw, 0, z0 + len - T2, cw, H, z0 + len + T2);
          for (const q of [corr, cfl]) { const cm = new T.Mesh(merge(q.list), q.mat); cm.receiveShadow = true; w.add(cm); q.list = []; }
          const cc = new T.Mesh(new T.PlaneGeometry(cw * 2, len), ceilM.mat); cc.rotation.x = Math.PI / 2; cc.position.set(0, H, z0 + len / 2); w.add(cc);
          const sconces = [];
          for (let k = 0; k < 5; k++) { const s = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), new T.MeshBasicMaterial({ color: 0xffd090 })); s.material.userData.own = true; s.position.set(cw - 0.2, 2, z0 + 3 + k * seg); w.add(s); sconces.push(s); }
          const cl = new T.PointLight(0xffc880, 4, 9, 1.8); w.add(cl);
          let loops = 0;
          w.each(() => {
            const B = C.body.pos;
            cl.position.set(0.5, 2, z0 + 3 + Math.round((B.z - z0 - 3) / seg) * seg);
            if (B.z > z0 + seg * 3 && Math.abs(B.x) < cw) {
              B.z -= seg * 2; loops++; dl.anomaly.seen('houseLoops'); dl.psyche.observe('loop');
              if (loops === 3) sconces.forEach((s) => s.material.color.set(0x60a0ff));
              if (loops === 5) C.filters.to({ hue: C.F.hue + 1.2, warp: 0.004 });
              if (loops >= 7) dl.director.link({ kind: 'edge', motifs: ['loop', 'empty', 'night'], key: 'lamp:corridor', label: 'walked the corridor until it let me go' });
            }
          });
        }
        // ---- the bulb goes out while you look away; the ceiling rises while you do not look up
        w.each((dt, t) => {
          bulbPivot.rotation.z = Math.sin(t * 1.1) * 0.22; bulbPivot.rotation.x = Math.sin(t * 0.7) * 0.12;
          bulbPivot.position.y = ceilY.v;
          if (m.anoms.has('bulbOut')) { const seen = dl.player.sees(bulb.getWorldPosition(new T.Vector3()), 0.3); if (!seen && Math.random() < dt * 0.25) { bulbL.visible = !bulbL.visible; bulb.visible = bulbL.visible; if (!w.data.bulbSeen) { w.data.bulbSeen = true; dl.anomaly.seen('bulbOut'); } } }
          if (m.anoms.has('roomGrows') && C.body.pitch < 0.4) { ceilY.v = Math.min(H * 3, ceilY.v + dt * 0.03); ceil.position.y = ceilY.v; if (ceilY.v > H + 1 && !w.data.growSeen && C.body.pitch > 0.3) { w.data.growSeen = true; dl.anomaly.seen('roomGrows'); } }
        });
        // ---- standing: flat floor inside, the boxes are the walls
        w.ground = (x, z) => (Math.abs(x) <= HALF + 0.3 && z >= -HALF - 0.3 && z <= HALF + (m.anoms.has('houseLoops') ? 31 : 0.3)) ? 0 : -60;
        w.room = 60;
        // ---- anchors
        const bc = bedAt || [0, 0];
        w.anchor('start', bc[0] - 1.2, 0, bc[1] - 0.3, Math.PI / 2, ['spawn', 'sleep']);
        w.anchor('hall', 0, 0, -HALF + 1.5, Math.PI, ['spawn', 'door', 'home']);
        w.anchor('middle', 0.8, 0, 0.8, lr.range(0, TAU), ['spawn', 'being']);
        for (let i = 0; i < 3; i++) { const q = lr.int(0, 8); w.anchor('room' + i, -HALF + (q % 3) * RS + RS / 2, 0, -HALF + Math.floor(q / 3) * RS + RS / 2, 0, ['being', 'sleep', i === 0 ? 'far' : 'watch']); }
        w.data.bed = bc;
      }
    });
    return {};
  });

  /* ================================================================ DREAM: mutations and associations
     mutation(id, o) -> m: how a place has changed since last time. Traits change how it is built (bigger, thinner,
     rearranged, lighter) or how it is seen (the filters: older, inside out, folded into a pattern, smeared, like an
     old broadcast, mirrored, bending, drawn in lines, darker). Some visits are exactly as before.
     resolve(touch) -> where a touch leads: symbolic links first (a photograph, home, light, water, sky, sleep, an
     earlier place decades older), then motif scoring against every place with the subconscious, memory and each
     object's hidden affinity, and sometimes no reason at all. Same seed and subconscious, same answers. */
  DL.module('dream', (dl) => {
    const TRAITS = {
      older: { w: () => 0.45, apply: (m, r) => { m.age = r.range(0.45, 0.8); m.filters.tintK = m.age * 0.7; m.filters.grain = 0.14; m.filters.tint = new T.Color(1.1, 0.95, 0.72); }, note: 'older' },
      enormous: { w: (b) => 0.3 + b.warp * 0.3, apply: (m, r) => { m.scale = r.pick([1.5, 1.9]); }, note: 'enormous' },
      sparse: { w: (b) => 0.2 + b.emptiness * 0.6, apply: (m) => { m.sparse = true; }, note: 'thinned out' },
      recolor: { w: (b) => 0.35 + b.warp * 0.3, apply: (m, r) => { m.hueShift = r.int(1, 5); m.filters.hue = r.range(0.8, 2.6) * r.sign(); }, note: 'the wrong colour' },
      inverted: { w: (b) => 0.08 + b.warp * 0.3, apply: (m) => { m.filters.invert = 0.85; }, note: 'inside out' },
      kaleido: { w: (b) => 0.1 + b.warp * 0.4, apply: (m, r) => { m.filters.kaleido = r.pick([4, 6, 8]); }, note: 'folded into a pattern' },
      trails: { w: (b) => 0.2 + b.loops * 0.4, apply: (m) => { m.filters.feedback = 0.86; }, note: 'smeared with trails' },
      broadcast: { w: (b) => 0.2 + b.homeward * 0.2, apply: (m) => { m.filters.scan = 0.45; m.filters.poster = 7; m.filters.chroma = 0.006; }, note: 'like an old broadcast' },
      mirrored: { w: (b) => 0.15 + b.warp * 0.2, apply: (m) => { m.filters.mirror = 1; }, note: 'mirrored' },
      light: { w: (b) => 0.15 + b.warp * 0.3, apply: (m, r) => { m.gravity = r.pick([0.3, 0.45]); }, note: 'light as a feather' },
      warped: { w: (b) => b.warp * 0.8 + 0.05, apply: (m, r) => { m.filters.warp = r.range(0.006, 0.02); m.filters.swirl = r.range(-0.5, 0.5); }, note: 'bending' },
      lines: { w: (b) => 0.1 + b.novelty * 0.2, apply: (m) => { m.filters.edge = 0.75; }, note: 'drawn in lines' },
      moved: { w: (b) => 0.2 + b.mutation * 0.4, apply: (m, r) => { m.layoutSeed = hash(m.layoutSeed, 'moved', r()); m.moved = true; }, note: 'rearranged' },
      dim: { w: (b) => 0.15 + b.darkness * 0.6, apply: (m) => { m.filters.bright = 0.6; m.filters.vignette = 0.9; }, note: 'darker' }
    };
    const CLASH = { inverted: ['lines'], lines: ['inverted'], kaleido: ['mirrored'], mirrored: ['kaleido'] };
    function mutation(id, o) {
      o = o || {};
      const P = dl.world.get(id), mem = dl.psyche.place(id), b = dl.psyche.bias();
      const r = o.rng || rngOf('mutate', dl.director.seed, id, dl.director.transitions);
      const m = { place: id, visit: mem.visits, normal: false, layoutSeed: mem.layoutSeed || mem.seed, scale: 1, sparse: false, hueShift: 0, age: 0, gravity: 1, filters: {},
        anoms: new Set(), loops: 0, notes: [], traits: [] };
      const forced = Object.keys(o.force || {});
      const first = mem.visits === 0;
      if (!forced.length && r.chance(first ? 0.6 : 0.18 + (1 - b.mutation) * 0.22)) { m.normal = true; m.notes.push(first ? 'as it is' : 'exactly as before'); }
      else {
        const want = forced.length ? 0 : first ? 1 : 1 + (r.chance(b.mutation) ? 1 : 0) + (r.chance(b.warp * 0.6) ? 1 : 0);
        const taken = new Set();
        const take = (k) => { if (!TRAITS[k] || taken.has(k) || (CLASH[k] || []).some((c) => taken.has(c))) return; taken.add(k); TRAITS[k].apply(m, r); m.traits.push(k); m.notes.push(TRAITS[k].note); };
        for (const k of forced) take(k);
        for (let i = 0; i < want; i++) take(r.weighted(Object.keys(TRAITS).map((k) => [k, TRAITS[k].w(b)])));
      }
      if (o.older) { take2(m, r); }
      if (m.moved) mem.layoutSeed = m.layoutSeed;
      const nA = m.normal ? (r.chance(0.35) ? 1 : 0) : r.int(1, 2 + Math.round(b.warp * 2));
      for (const a of r.shuffle(P.anomalies || []).slice(0, nA)) m.anoms.add(a);
      for (const a of o.anoms || []) m.anoms.add(a);
      return m;
    }
    function take2(m, r) { if (!m.traits.includes('older')) { TRAITS.older.apply(m, r); m.traits.push('older'); } m.age = Math.max(m.age, 0.75); m.filters.tintK = 0.6; m.notes.push('decades older'); }
    const describe = (m) => m.notes.length ? m.notes.join(', ') : 'as it is';

    // ---- associations
    const ENTRY = { door: ['door', 'spawn'], home: ['door', 'home', 'spawn'], window: ['window', 'spawn'], fall: ['sky'], sky: ['sky'], edge: ['spawn'], vehicle: ['spawn'],
      photo: ['photo', 'spawn'], cold: ['spawn'], sleep: ['sleep', 'spawn'], water: ['water', 'spawn'], light: ['spawn'], thing: ['spawn'], being: ['spawn'], mirror: ['spawn'], phone: ['spawn'] };
    const STYLE = { door: 'flash', home: 'flash', window: 'develop', fall: 'fall', sky: 'fall', edge: 'fade', vehicle: 'smear', photo: 'develop', cold: 'white', sleep: 'blink',
      water: 'melt', light: 'kaleido', thing: 'flash', being: 'blink', mirror: 'kaleido', phone: 'static', irrational: 'melt' };
    const SYMBOL = { home: 'lamp', sleep: 'lamp', light: ['lanterns', 'folds'], water: ['swarm', 'lanterns'], sky: ['folds', 'dunes', 'swarm'], cold: ['dunes'] };
    function score(id, touch, cur, b, r) {
      const P = dl.world.get(id), mem = dl.psyche.place(id);
      let s = 0.25;
      for (const mo of touch.motifs || []) s += (P.motifs[mo] || 0) * 1.1;
      s += b.homeward * ((P.motifs.home || 0) + (P.motifs.childhood || 0)) * 0.6 + b.darkness * (P.motifs.night || 0) * 0.6 + b.emptiness * (P.motifs.empty || 0) * 0.5;
      s += dl.psyche.v.absurdity * (P.motifs.sky || 0) * 0.5;
      s += mem.visits === 0 ? b.novelty * 0.8 : dl.psyche.v.familiarity * 0.4;
      if (id === cur) s += b.loops * 0.9 - 0.55;
      const l = dl.psyche.state.links[cur + '>' + id];
      if (l && touch.key && l.via[touch.key]) s += dl.psyche.v.familiarity * 1.2 + 0.2;
      if (rngOf('affinity', dl.psyche.state.worldSeed, touch.key || 'thing').pick(dl.world.list()) === id) s += 0.7;
      if ((dl.director.visited[id] || 0) > 0) s -= 0.25 * (1 - b.loops);
      return Math.max(0.02, s * r.range(0.75, 1.25));
    }
    function resolve(touch) {
      const D = dl.director, cur = D.place ? D.place.id : null;
      const r = rngOf('link', D.seed, D.transitions, touch.key || touch.kind);
      const b = dl.psyche.bias(), places = dl.world.list();
      let place = null, mo = {}, kind = touch.kind || 'thing', reason = 'association', irrational = false;
      if (kind === 'photo' && touch.photo) { place = touch.photo.place; reason = 'into the photograph'; }
      else if (kind === 'vehicle') { const past = Object.entries(dl.psyche.state.places).filter(([id, p]) => p.visits > 0 && id !== cur && dl.world.get(id)).map(([id]) => id); place = past.length ? r.pick(past) : r.pick(places.filter((p) => p !== cur)); mo = { older: true }; reason = 'an earlier place, decades older'; }
      else if (kind === 'cold') { place = r.pick(places.filter((p) => p !== cur)); mo = { force: { recolor: true, dim: true } }; reason = 'cold'; }
      else if (kind === 'mirror') { place = cur || r.pick(places); mo = { force: { mirrored: true, recolor: true } }; reason = 'the other side of the mirror'; }
      else if (SYMBOL[kind] && r.chance(0.65)) { const s = SYMBOL[kind]; place = Array.isArray(s) ? r.pick(s) : s; reason = kind; }
      if (!place && r.chance(b.irrational * 0.5)) { place = r.pick(places); irrational = true; reason = 'no reason'; mo = { force: Object.fromEntries(r.shuffle(Object.keys(TRAITS)).slice(0, r.int(1, 3)).map((k) => [k, true])) }; }
      if (!place) place = r.weighted(places.map((id) => [id, score(id, touch, cur, b, r)]));
      if (touch.forcePlace) place = touch.forcePlace;
      const m = mutation(place, Object.assign({ rng: r.fork('m') }, mo));
      return { place, m, entrance: ENTRY[kind] || ['spawn'], kind, style: irrational ? STYLE.irrational : STYLE[kind] || 'flash', irrational, reason };
    }
    function explain(touch) {
      const D = dl.director, cur = D.place ? D.place.id : null, b = dl.psyche.bias(), r = rngOf('explain', D.seed, D.transitions, touch.key || touch.kind);
      return dl.world.list().map((id) => [id, Number(score(id, touch, cur, b, r).toFixed(2))]).sort((a, c) => c[1] - a[1]);
    }
    return { TRAITS, mutation, describe, resolve, explain, ENTRY, STYLE };
  });

  /* ================================================================ ANOMALY: the generic ones, and the record of what was seen
     Place anomalies live in their places (the folds, lanterns, swarm, dunes and the house). These apply anywhere:
       echoSelf      you, twenty seconds ago (a being)
       rewind        the dream loops: you are pulled back along the path you walked
       stillWorld    when you stand still, everything stops
       kaleidoStare  stare at something and the view folds around it
       trailPaint    moving leaves trails of light behind everything
       wrongSky      the sky of another place
       shrink        you grow small
       photoFrame    a photograph hanging in the air; step into it
       mirrorWorld   halfway through, the world is mirrored
       floatPatch    a place where you float */
  DL.module('anomaly', (dl) => {
    const NAMES = {
      foldShift: 'the folds rearranged behind me', foldBreath: 'the walls were breathing', paperBacks: 'they had other faces on the back', lanternFollow: 'the lanterns came closer when I looked away',
      endlessPath: 'the path came round again', spriteSwap: 'they changed when I looked away', dissolve: 'the ground came apart under me', particleCopy: 'something from before, made of light',
      riverUp: 'the river ran up into the sky', duneBreath: 'the dunes were breathing', horizonDoor: 'a door on the horizon that waited for me to stop', mirage: 'a lake that was never closer',
      sandfall: 'sand falling out of the sky', houseLoops: 'the corridor went on for ever', onlyInLight: 'things that were only there in the torchlight', bulbOut: 'the bulb went out when I looked away',
      roomGrows: 'the ceiling was higher every time', falseAwakening: 'woke up (but not really)', echoSelf: 'someone walking where I had walked', rewind: 'the dream went back',
      stillWorld: 'everything stopped when I did', kaleidoStare: 'staring folded the world', trailPaint: 'everything left trails', wrongSky: 'the sky of somewhere else', shrink: 'I grew small',
      photoFrame: 'a photograph hanging in the air', mirrorWorld: 'the world turned over like a page', floatPatch: 'a place where I floated', stalker: 'it came closer each time', mirror: 'the mirror changed things', letter: 'read a fortune'
    };
    const GENERIC = {
      echoSelf: { w: (b) => 0.25 + b.loops * 0.6 }, rewind: { w: (b) => 0.2 + b.loops * 0.5 + b.warp * 0.2 }, stillWorld: { w: (b) => 0.2 + b.emptiness * 0.3 }, kaleidoStare: { w: (b) => 0.25 + b.warp * 0.3 },
      trailPaint: { w: (b) => 0.2 }, wrongSky: { w: (b) => 0.2 + b.novelty * 0.2 }, shrink: { w: (b) => 0.15 + b.warp * 0.2 }, photoFrame: { w: () => dl.psyche.state.photos.length ? 0.5 : 0 },
      mirrorWorld: { w: (b) => 0.12 + b.warp * 0.3 }, floatPatch: { w: (b) => 0.2 + b.warp * 0.2 }
    };
    let LIVE = [];
    const seen = (id) => dl.director.note('anomaly', id);
    function prepare(m, r) {
      const b = dl.psyche.bias(), n = m.normal ? (r.chance(0.4) ? 1 : 0) : r.int(1, 2) + (r.chance(b.warp) ? 1 : 0);
      for (let i = 0; i < n; i++) { const id = r.weighted(Object.entries(GENERIC).filter(([k]) => !m.anoms.has(k)).map(([k, g]) => [k, g.w(b)])); if (id) m.anoms.add(id); }
    }
    function generic(w, m, r) {
      LIVE = [];
      const spots = w.anchorList.filter((a) => a.tags.includes('spawn') || a.tags.includes('being'));
      const spot = (d) => { const a = spots.length ? r.pick(spots) : { x: 0, y: 0, z: 0 }; const ang = r.range(0, TAU); return { x: a.x + Math.cos(ang) * d, z: a.z + Math.sin(ang) * d }; };
      for (const id of m.anoms) { const f = MAKE[id]; if (!f) continue; try { const live = f(w, m, r.fork(id), spot); if (live) { live.id = id; LIVE.push(live); } } catch (err) { console.error('anomaly ' + id, err); } }
    }
    const C = () => dl.core;
    const MAKE = {
      rewind(w, m, r) {   // after a while the dream goes back: she is drawn backwards along her own path
        let t = 0, state = 0, idx = 0; const at = r.range(40, 90);
        return { update(dt) {
          t += dt;
          if (state === 0 && t > at && dl.beings.TRAIL.pts.length > 120) { state = 1; idx = dl.beings.TRAIL.pts.length - 1; C().body.frozen = true; C().filters.to({ invert: 0.25, feedback: 0.9, hue: C().F.hue + 0.8 }); dl.audio.play('tapestop'); dl.audio.setRate(0.5); seen('rewind'); dl.psyche.observe('loop'); }
          if (state === 1) {
            idx -= dt * 40; const p = dl.beings.TRAIL.pts[Math.max(0, Math.floor(idx))];
            if (p) { C().body.pos.set(p[0], p[1], p[2]); C().body.visY = p[1]; C().body.yaw = p[3]; }
            if (idx < dl.beings.TRAIL.pts.length - 150 || idx <= 0) { state = 2; C().body.frozen = false; C().body.vel.set(0, 0, 0); C().filters.to(dl.director.baseFilters()); dl.audio.setRate(1); dl.beings.TRAIL.pts.length = Math.max(0, Math.floor(idx)); }
          }
        } };
      },
      stillWorld() {
        let still = false;
        return { update() { const s = dl.player.PL.still > 1.5; if (s !== still) { still = s; dl.director.D.timeScale = s ? 0.02 : 1; C().filters.to({ sat: s ? 0.2 : (dl.director.baseFilters().sat || 1) }); if (s) { seen('stillWorld'); dl.audio.silence(3); } } } };
      },
      kaleidoStare() {
        let stare = 0;
        return { update(dt) {
          const tg = dl.player.PL.target;
          stare = tg && dl.player.PL.speed < 0.3 ? stare + dt : Math.max(0, stare - dt * 2);
          const k = stare > 2.5 ? 6 : (dl.director.baseFilters().kaleido || 0);
          if (C().F.kaleido !== k) { C().filters.now({ kaleido: k }); if (k) seen('kaleidoStare'); }
          C().filters.now({ swirl: stare > 2.5 ? Math.min(1.5, (stare - 2.5) * 0.4) : (dl.director.baseFilters().swirl || 0) });
        } };
      },
      trailPaint() { C().filters.to({ feedback: 0.93 }); let n = 0; return { update(dt) { n += dt; if (n > 8 && n < 9) seen('trailPaint'); } }; },
      wrongSky(w, m, r) {
        const others = dl.world.list().filter((id) => id !== m.place);
        const L = dl.world.get(r.pick(others)).look(m);
        if (L.sky && L.sky.visible !== false) dl.gfx.setSky(Object.assign({ visible: true }, L.sky));
        let n = false; return { update() { if (!n && C().body.pitch > 0.5) { n = true; seen('wrongSky'); } } };
      },
      shrink(w, m, r) {
        let t = 0; const at = r.range(15, 50), dur = r.range(30, 60);
        return { update(dt) { t += dt; const B = C().body; const want = t > at && t < at + dur ? 0.35 : 1; B.scale = damp(B.scale, want, 0.6, dt); if (want < 1 && !this.n) { this.n = true; seen('shrink'); } } };
      },
      photoFrame(w, m, r, spot) {
        const ph = dl.director.photoFor(m.place, r); if (!ph) return null;
        const s = spot(r.range(4, 8)), y = C().groundAt(s.x, s.z, 60) + 1.6;
        const frame = new T.Mesh(new T.PlaneGeometry(1.6, 1.2), new T.MeshBasicMaterial({ map: ph.tex, side: T.DoubleSide })); frame.material.userData.own = true; frame.position.set(s.x, y, s.z); w.add(frame);
        const border = new T.Mesh(new T.PlaneGeometry(1.8, 1.4), new T.MeshBasicMaterial({ color: 0xf4f0e6, side: T.DoubleSide })); border.material.userData.own = true; border.position.set(0, 0, -0.01); frame.add(border);
        w.touch({ at: frame, r: 0.9, bump: true, bumpR: 0.9, key: 'photoframe', verb: 'step into it', motifs: ['photo'], use: () => { seen('photoFrame'); dl.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'photoframe', label: 'stepped into a photograph hanging in the air' }); } });
        return { update(dt, t) { frame.lookAt(C().camera.position); frame.position.y = y + Math.sin(t) * 0.1; } };
      },
      mirrorWorld(w, m, r) { let t = 0; const at = r.range(30, 80); return { update(dt) { t += dt; if (t > at && !this.d) { this.d = true; C().filters.now({ mirror: 1, flash: 0.8 }); C().filters.to({ flash: 0 }); dl.audio.play('swell'); seen('mirrorWorld'); } } }; },
      floatPatch(w, m, r, spot) {
        const s = spot(r.range(6, 12)), R = 5;
        const N = 1500, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = r.range(0, TAU), d = Math.sqrt(r()) * R; pos.set([s.x + Math.cos(a) * d, C().groundAt(s.x, s.z, 60) + r.range(0, 6), s.z + Math.sin(a) * d], i * 3); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
        const pts = new T.Points(g, new T.PointsMaterial({ size: 0.08, color: 0xc0e0ff, map: dl.gfx.GLOW, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); pts.material.userData.own = true; w.add(pts);
        let inside = false;
        return { update(dt, t) { pts.rotation.y = t * 0.05; const B = C().body.pos, now = Math.hypot(B.x - s.x, B.z - s.z) < R; if (now !== inside) { inside = now; C().body.float = now ? 1 : 0; C().body.gravity = now ? 3 : 17 * (dl.director.m.gravity || 1); if (now) { seen('floatPatch'); dl.audio.play('swell', { k: 0.4 }); } } } };
      }
    };
    function update(dt, t) { for (const a of LIVE) if (a.update) { try { a.update(dt, t); } catch (err) { console.error(err); } } }
    return { NAMES, GENERIC, MAKE, prepare, generic, update, seen, get live() { return LIVE; } };
  });

  /* ================================================================ DIRECTOR
     One dream: falling asleep, visits, links and their transitions (done through the filter chain), the dream
     thinning out, a false awakening now and then, waking, and the record the journal reads. 3 to 10 minutes. */
  DL.module('director', (dl) => {
    const C = dl.core;
    const D = { state: 'title', seed: 0, transitions: 0, place: null, m: null, world: null, record: null, left: 0, length: 0, t: 0, visited: {},
      trans: null, freeze: false, depth: 0, nodeIndex: -1, photoTimer: 0, falseWakes: 0, timeScale: 1, base: {} };
    const lids = $('dl-lids');
    const hemi = new T.HemisphereLight(0xb0b0ff, 0x202020, 0.3); C.scene.add(hemi);
    const FILTER_BASE = { feedback: 0, chroma: 0.002, kaleido: 0, warp: 0, grain: 0.06, vignette: 0.55, scan: 0, poster: 0, hue: 0, sat: 1, mirror: 0, invert: 0, flash: 0, bloom: 0.35, edge: 0, swirl: 0, ghost: 0, contrast: 1, bright: 1, tintK: 0, tint: new T.Color(1, 1, 1), flashCol: new T.Color(1, 1, 1) };

    function chooseLength(r) { const v = dl.psyche.v; return clamp(r.range(180, 600) * (1 - v.instability * 0.35) * (1 + v.attachment * 0.25 - v.anxiety * 0.15), 170, 620); }
    function chooseEntry(r) {
      if (dl.psyche.state.dreams <= 1) return 'lanterns';
      const b = dl.psyche.bias();
      return r.weighted(dl.world.list().filter((id) => id !== 'lamp').map((id) => { const mem = dl.psyche.place(id), P = dl.world.get(id);
        let w = 1 + (mem.visits ? dl.psyche.v.familiarity : b.novelty) + b.homeward * (P.motifs.home || 0) + dl.psyche.v.absurdity * (P.motifs.sky || 0) * 0.6;
        if (mem.last === dl.psyche.state.dreams - 1) w *= 0.6 + b.loops; return [id, w]; }));
    }
    function startDream(seed, opts) {
      opts = opts || {};
      dl.audio.unlock(); dl.audio.restore(0.5);
      dl.journal.hide(); dl.ui.title(false);
      D.seed = seed === undefined || seed === null ? freshSeed() : seed >>> 0;
      const n = dl.psyche.beginDream(), r = rngOf('dream', D.seed);
      D.transitions = 0; D.visited = {}; D.depth = 0; D.falseWakes = 0; D.t = 0; D.timeScale = 1;
      D.length = D.left = opts.length || chooseLength(r);
      D.record = { n, seed: D.seed, started: Date.now(), nodes: [], edges: [], beings: {}, events: [], anoms: {}, depthMax: 0, ended: null };
      D.state = 'dream';
      const first = opts.place || chooseEntry(r);
      runTransition('asleep', () => visit(first, dl.dream.mutation(first, { rng: r.fork('m0') }), ['spawn'], null), 2.4);
    }
    function baseFilters() { return D.base; }
    function visit(id, m, entrance, via) {
      const P = dl.world.get(id); if (!P) return;
      if (D.world) { D.world.dispose(); D.world = null; }
      dl.ui.hideLetter(); dl.beings.clear(); dl.beings.TRAIL.pts.length = 0;
      C.body.float = 0; C.body.scale = 1; C.body.frozen = false; D.timeScale = 1;
      const mem = dl.psyche.place(id), r = rngOf('visit', D.seed, D.transitions, id);
      D.place = P; D.m = m;
      dl.anomaly.prepare(m, r.fork('anoms'));
      const w = dl.world.makeWorld(m, r.fork('world'));
      try { P.build(w, m, r.fork('build')); } catch (err) { console.error('dreamloop: could not build ' + id, err); }
      D.world = w;
      // how the place is seen: sky, fog, light, the filters (the place's own, then the mutation's)
      const L = P.look(m);
      dl.gfx.setSky(Object.assign({ visible: true, stars: 0, nebula: 0, aurora: 0, moonSize: 0.02 }, L.sky || {}));
      C.scene.fog = L.fog ? new T.Fog(L.fog[0], L.fog[1] * (m.scale || 1), L.fog[2] * (m.scale || 1)) : null;
      C.scene.background = new T.Color(L.fog ? L.fog[0] : 0x000000);
      hemi.intensity = L.hemi !== undefined ? L.hemi : id === 'lamp' ? 0.04 : 0.35;
      dl.player.torch.visible = id === 'lamp';
      D.base = Object.assign({}, FILTER_BASE, L.filters || {}, m.filters || {});
      D.base.warp = (D.base.warp || 0) + dl.psyche.bias().warp * 0.004;
      C.filters.now(D.base);
      if (m.filters.tint) C.F.tint.copy(m.filters.tint);
      dl.anomaly.generic(w, m, r.fork('generic'));
      dl.world.mount(w);
      C.body.gravity = 17 * (m.gravity || 1);
      dl.audio.setBed(P.bed(m), via ? 1.2 : 3);
      chooseMusic(P, m, r.fork('music'), via);
      let a = null;
      for (const tg of entrance || ['spawn']) { const cand = w.anchorList.filter((q) => q.tags.includes(tg)); if (cand.length) { a = r.pick(cand); break; } }
      a = a || w.anchors.start || { x: 0, y: 0, z: 0, yaw: 0 };
      C.place(a.x, a.y, a.z, a.yaw);
      dl.player.enable(true);
      dl.beings.populate(w, m, r.fork('beings'));
      const known = mem.visits > 0; mem.visits++; mem.last = dl.psyche.state.dreams;
      dl.psyche.observe(known ? 'revisit' : 'newPlace');
      if ((P.motifs.home || 0) > 0.7) dl.psyche.observe('home', 0.5);
      if ((P.motifs.empty || 0) > 0.5 || m.sparse) dl.psyche.observe('empty', 0.5);
      if ((P.motifs.night || 0) > 0.7 || m.filters.bright < 1) dl.psyche.observe('dark', 0.5);
      D.visited[id] = (D.visited[id] || 0) + 1;
      const node = { i: D.record.nodes.length, place: id, name: P.short, notes: m.notes.slice(), t: Math.round(D.t), known, depth: D.depth, color: P.color, anoms: [...m.anoms] };
      D.record.nodes.push(node);
      if (via) D.record.edges.push({ from: D.nodeIndex, to: node.i, label: via.label || via.key || via.kind, kind: via.kind, irrational: !!via.irrational, reason: via.reason });
      D.nodeIndex = node.i; D.photoTimer = 2.5;
      if (dl.dev) dl.dev.refresh();
    }
    function chooseMusic(P, m, r, via) {
      const cur = dl.audio.music, b = dl.psyche.bias(), roll = r();
      if (via && cur && roll < 0.22) { D.record.events.push({ t: D.t, what: 'the music followed' }); return; }
      if (roll < 0.32 + b.emptiness * 0.15) { dl.audio.setMusic(null); dl.audio.silence(20); return; }
      const piece = P.music(m, r);
      if (r.chance(b.warp * 0.5)) piece.transform = r.pick(['slow', 'reverse', 'fragment', 'invert']);
      if (r.chance(0.2)) piece.inst = r.pick(['musicbox', 'epiano', 'flute', 'organ', 'strings', 'marimba', 'bell', 'toy', 'choir']);
      dl.audio.setMusic(piece);
    }
    function link(touch) {
      if (D.state !== 'dream' || D.trans) return false;
      const go = () => {
        if (D.state !== 'dream' || D.trans) return;
        const res = touch.resolved || dl.dream.resolve(touch);
        D.transitions++;
        dl.psyche.observe('link'); if (res.irrational) dl.psyche.observe('irrational');
        if (touch.kind === 'fall' || touch.kind === 'sky') { dl.psyche.observe('fall'); D.left = Math.max(30, D.left - 20); }
        if (touch.kind === 'home') dl.psyche.observe('home');
        if (D.place) dl.psyche.linked(D.place.id, res.place, touch.key || touch.kind);
        const via = { label: touch.label, key: touch.key, kind: touch.kind, irrational: res.irrational, reason: res.reason };
        runTransition(res.style, () => visit(res.place, res.m, res.entrance, via), res.style === 'fall' ? 1.8 : 1.3, dl.world.get(res.place).color);
      };
      if (touch.delay) D.pending = setTimeout(go, touch.delay * 1000); else go();
      return true;
    }
    // ---- transitions: the filters cover the change, then let go
    function runTransition(style, mid, dur, color) {
      D.trans = { style, mid, dur: dur || 1.3, t: 0, done: false, color: new T.Color(color || '#ffffff') };
      dl.audio.play({ fall: 'whoosh', static: 'static', asleep: 'swell', melt: 'tapestop', kaleido: 'chimeUp' }[style] || 'swell', { k: 0.5 });
    }
    function tickTransition(dt) {
      const X = D.trans; if (!X) return;
      X.t += dt;
      const k = X.t / X.dur, cover = k < 1 ? smooth(k) : 1 - smooth(k - 1), F = C.F, B = D.base;
      switch (X.style) {
        case 'flash': F.flash = cover; F.flashCol.copy(X.color); break;
        case 'develop': F.flash = cover; F.flashCol.setRGB(1, 0.98, 0.9); F.bloom = (B.bloom || 0.35) + cover * 2; break;
        case 'white': F.flash = cover; F.flashCol.setRGB(1, 1, 1); break;
        case 'fade': F.bright = (B.bright || 1) * (1 - cover); break;
        case 'smear': F.feedback = Math.max(B.feedback || 0, cover * 0.98); F.warp = (B.warp || 0) + cover * 0.03; F.flash = cover * cover * 0.6; F.flashCol.copy(X.color); break;
        case 'fall': F.swirl = cover * 3; F.feedback = cover * 0.95; F.flash = Math.max(0, cover - 0.6) * 2.5; F.flashCol.setRGB(0, 0, 0); C.body.pitch = lerp(C.body.pitch, -1.3, cover * 0.08); break;
        case 'melt': C.PIC.lines = lerp(dl.ui.baseLines(), 22, cover); C.resize(); F.flash = Math.max(0, cover - 0.85) * 6; F.flashCol.copy(X.color); break;
        case 'static': F.scan = cover; F.grain = (B.grain || 0.06) + cover * 0.9; F.flash = Math.max(0, cover - 0.7) * 3; F.flashCol.setRGB(0.5, 0.5, 0.5); break;
        case 'kaleido': F.kaleido = cover > 0.05 ? 6 + Math.round(cover * 6) : (B.kaleido || 0); F.swirl = cover * 2; F.flash = Math.max(0, cover - 0.75) * 4; F.flashCol.copy(X.color); break;
        case 'blink': case 'asleep': lids.style.setProperty('--lid', (cover * 51) + '%'); if (X.style === 'asleep') F.bright = 1 - cover; break;
      }
      if (!X.done && k >= 1) { X.done = true; try { X.mid(); } catch (err) { console.error(err); } }
      if (k >= 2) {
        D.trans = null; lids.style.setProperty('--lid', '0%');
        if (X.style === 'melt') { C.PIC.lines = dl.ui.baseLines(); C.resize(); }
        C.filters.now(Object.assign({}, D.base, { flash: 0 }));
      }
    }
    // ---- the loop
    C.phase('update', (dt) => {
      tickTransition(dt);
      if (D.state !== 'dream') return;
      D.t += dt;
      const sdt = dt * D.timeScale;
      D.tt = (D.tt || 0) + sdt;
      if (D.world) D.world.update(sdt, D.tt);
      dl.beings.update(sdt, D.tt);
      dl.anomaly.update(dt, D.tt);
      if (D.place) dl.psyche.place(D.place.id).time += dt;
      if (D.photoTimer > 0 && !D.trans) { D.photoTimer -= dt; if (D.photoTimer <= 0) capture(); }
      if (!D.freeze && !D.trans) D.left -= dt;
      const thin = clamp(1 - D.left / 25, 0, 1);
      dl.audio.setMuffle(Math.max(thin * 0.7, D.wakeK || 0));
      dl.audio.setRate(1 - thin * 0.35 - dl.psyche.v.instability * 0.1);
      if (!D.trans) { C.F.bright = (D.base.bright || 1) * (1 + thin * 0.5 + (D.wakeK || 0) * 0.6); C.F.ghost = thin * 0.5; }
      if (D.left <= 0 && !D.trans) end();
    });
    function end() {
      const r = rngOf('end', D.seed, D.transitions, D.falseWakes);
      if (D.depth > 0) { D.depth--; D.left = 70; note('surfaced'); link({ kind: 'thing', key: 'surface', label: 'surfaced from a dream within the dream', resolved: dl.beings.deeperTarget() }); return; }
      if (D.falseWakes < 1 && r.chance(0.28 + dl.psyche.v.instability * 0.4)) {
        D.falseWakes++; D.left = 75 + r.range(0, 60); dl.psyche.observe('falseWake'); note('falseWake');
        const m = dl.dream.mutation('lamp', { rng: r.fork('fw'), anoms: ['falseAwakening'] });
        D.transitions++;
        runTransition('asleep', () => { visit('lamp', m, ['sleep', 'spawn'], { label: 'woke up', kind: 'sleep', reason: 'a false awakening' }); falseAwakening(); }, 2.2);
        return;
      }
      wake('the dream ended');
    }
    function falseAwakening() {
      dl.ui.caption('You wake up.', 3.5); dl.audio.play('chime', { k: 0.4, delay: 1 });
      let t = 0, stage = 0;
      D.world.each((dt) => { t += dt;
        if (stage === 0 && t > 20) { stage = 1; C.filters.to({ hue: C.F.hue + 0.7 }); }
        if (stage === 1 && t > 34) { stage = 2; dl.anomaly.seen('falseAwakening'); dl.audio.speak({ dur: 2.4, k: 0.4, muffled: true }); C.filters.to({ warp: 0.01, feedback: 0.5 }); dl.audio.setMusic({ inst: 'musicbox', tempo: 0.7, transform: 'reverse', k: 0.4 }); } });
    }
    function wake(reason) {
      if (D.state !== 'dream') return;
      D.state = 'waking'; clearTimeout(D.pending);
      D.record.ended = reason; dl.ui.hideLetter();
      dl.audio.play('tapestop'); dl.audio.fadeAll(2.2);
      runTransition('white', () => {
        finish();
        dl.player.enable(false);
        if (D.world) { D.world.dispose(); D.world = null; }
        dl.beings.clear();
        D.state = 'journal';
        dl.audio.setBed([], 0.5); dl.audio.setMusic(null);
        dl.journal.show(D.summary);
      }, 2.2, '#fffaf0');
    }
    function wakePull(k) { D.wakeK = clamp(k / 2.2, 0, 1); }
    function finish() {
      const R = D.record, ps = dl.psyche;
      const entry = { n: R.n, seed: R.seed, seedText: seedText(R.seed), when: R.started, secs: Math.round(D.t), nodes: R.nodes, edges: R.edges, beings: R.beings, events: R.events.slice(0, 40),
        anoms: R.anoms, ended: R.ended, depthMax: R.depthMax, delta: Object.assign({}, ps.session.delta), mood: dl.journal.classify(ps.session.delta, R), photo: R.photo || null };
      ps.state.archive.push(entry); ps.state.totalTime += D.t; ps.save();
      D.summary = entry; return entry;
    }
    function note(what, data) {
      const R = D.record; if (!R) return;
      if (what === 'touch') { if (data && data.label !== false) R.events.push({ t: Math.round(D.t), what: 'touched', key: data.key, verb: data.verb }); return; }
      if (what === 'being') { const b = R.beings[data.id] || (R.beings[data.id] = { id: data.id, name: data.name, seen: 0, near: 0, touched: 0, places: [] }); b.seen++; if (D.place && !b.places.includes(D.place.short)) b.places.push(D.place.short); return b; }
      if (what === 'anomaly') { R.anoms[data] = (R.anoms[data] || 0) + 1; dl.psyche.state.anomalies[data] = (dl.psyche.state.anomalies[data] || 0) + 1; return; }
      R.events.push({ t: Math.round(D.t), what, data: typeof data === 'string' ? data : undefined });
    }
    // ---- photographs: the last finished frame, shrunk, kept in the psyche
    const PHOTO_TEX = new Map();
    function capture() {
      if (!D.place || D.state !== 'dream') return;
      try {
        const rt = C.lastFrame(), W = rt.width, H = rt.height, px = new Uint8Array(W * H * 4);
        C.renderer.readRenderTargetPixels(rt, 0, 0, W, H, px);
        const src = document.createElement('canvas'); src.width = W; src.height = H; const sg = src.getContext('2d'), im = sg.createImageData(W, H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((H - 1 - y) * W + x) * 4, d = (y * W + x) * 4; im.data[d] = px[s]; im.data[d + 1] = px[s + 1]; im.data[d + 2] = px[s + 2]; im.data[d + 3] = 255; }
        sg.putImageData(im, 0, 0);
        const c = document.createElement('canvas'); c.width = 128; c.height = 96; const g = c.getContext('2d');
        const sw = Math.min(W, H * 4 / 3), sh = sw * 0.75; g.drawImage(src, (W - sw) / 2, (H - sh) / 2, sw, sh, 0, 0, 128, 96);
        const url = c.toDataURL('image/jpeg', 0.72);
        const ph = { id: hash(url.slice(-200), D.seed, D.transitions) + '', place: D.place.id, notes: D.m.notes.slice(0, 2), dream: D.record.n, url };
        dl.psyche.state.photos.push(ph);
        if (!D.record.photo) D.record.photo = url;
        const node = D.record.nodes[D.nodeIndex]; if (node && !node.photo) node.photo = url;
      } catch (err) { console.warn('dreamloop: no photograph', err); }
    }
    function photoTex(ph) {
      if (PHOTO_TEX.has(ph.id)) return PHOTO_TEX.get(ph.id);
      const img = new Image(), c = document.createElement('canvas'); c.width = 128; c.height = 96;
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
      img.onload = () => { c.getContext('2d').drawImage(img, 0, 0, 128, 96); t.needsUpdate = true; };
      img.src = ph.url; PHOTO_TEX.set(ph.id, t); return t;
    }
    function photoFor(notPlace, r) {
      const list = dl.psyche.state.photos.filter((p) => p.place !== notPlace && dl.world.get(p.place));
      if (!list.length) return null;
      const ph = (r || rngOf('photo', D.seed, D.transitions, notPlace)).pick(list);
      return Object.assign({ tex: photoTex(ph) }, ph);
    }
    function deeper() { D.depth++; D.record.depthMax = Math.max(D.record.depthMax, D.depth); D.left += 60; dl.psyche.observe('deeper'); note('deeper'); }
    return { D, startDream, visit, link, wake, wakePull, note, finish, capture, photoFor, photoTex, deeper, runTransition, baseFilters,
      get seed() { return D.seed; }, get transitions() { return D.transitions; }, get place() { return D.place; }, get m() { return D.m; },
      get world() { return D.world; }, get visited() { return D.visited; }, get state() { return D.state; }, get summary() { return D.summary; } };
  });

  /* ================================================================ PLAYER
     The dreamer in first person: the camera at the walker's eyes (with a step bob, and lower when small), a torch
     for the dark house, and touching. Things are found by direction, not by ray, so a raymarched wall, a cloud of
     particles and a painted sprite can all be touched the same way: whatever lies nearest the middle of the view,
     within reach, is outlined by the crosshair. Some things are touched by walking into them, some by looking. */
  DL.module('player', (dl) => {
    const C = dl.core, B = C.body, cam = C.camera;
    const PL = { enabled: false, target: null, speed: 0, still: 0, bob: 0, look: { sky: 0 }, hold: 0, wakeHeld: false };
    C.action('dlTouch', { keys: ['KeyE', 'Enter'], pad: 2, mouse: 0, mouseLocked: true, touch: { label: 'TOUCH', slot: 'extra' } });
    C.action('dlWake', { keys: ['Escape', 'Backspace'], pad: 9, held: true });
    // the torch: a spotlight held at the eyes (only lit in the dark house)
    const torch = new T.SpotLight(0xfff0d8, 30, 22, 0.42, 0.55, 1.6);
    torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.shadow.bias = -0.0015; torch.shadow.camera.near = 0.2;
    C.scene.add(torch, torch.target); torch.visible = false;
    const fwd = new T.Vector3(), tmp = new T.Vector3();
    C.phase('camera', (dt, t) => {
      const sp = Math.hypot(B.vel.x, B.vel.z); PL.speed = sp;
      PL.bob += dt * sp * 2.2 * (B.grounded ? 1 : 0);
      const eye = B.visY + B.eye * B.scale + Math.sin(PL.bob) * 0.03 * Math.min(1, sp / 3);
      cam.position.set(B.pos.x, eye, B.pos.z);
      cam.rotation.set(B.pitch, B.yaw, PL.roll || 0);
      cam.updateMatrixWorld();
      cam.getWorldDirection(fwd);
      torch.position.copy(cam.position).addScaledVector(fwd, 0.2).add(tmp.set(0.15, -0.15, 0).applyQuaternion(cam.quaternion));
      torch.target.position.copy(cam.position).addScaledVector(fwd, 6);
      torch.intensity = 30 * (0.96 + Math.sin(t * 13) * 0.02);
      // steps
      if (PL.enabled && B.grounded && sp > 0.8) { PL.stepT = (PL.stepT || 0) + dt * sp; if (PL.stepT > 1.6) { PL.stepT = 0; dl.audio.play('knock', { k: 0.06 + sp * 0.01 }); } }
    });
    const frustum = new T.Frustum(), pm = new T.Matrix4(), sphere = new T.Sphere();
    function sees(p, r) { pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); frustum.setFromProjectionMatrix(pm); sphere.center.copy(p); sphere.radius = r || 0.5; return frustum.intersectsSphere(sphere); }
    function gazeAt(p) { cam.getWorldDirection(fwd); tmp.subVectors(p, cam.position).normalize(); return fwd.dot(tmp); }
    function pick(w) {
      if (!w) return null;
      cam.getWorldDirection(fwd);
      let best = null, bs = 0;
      for (const t of w.touches) {
        if (!t.live) continue;
        const p = w.posOf(t); tmp.subVectors(p, cam.position); const d = tmp.length();
        if (d > (t.reach || 3.5) + t.r) continue;
        const ang = Math.acos(clamp(fwd.dot(tmp.normalize()), -1, 1)), allow = Math.atan2(t.r, Math.max(d, 0.3)) + 0.04;
        if (ang > allow) continue;
        const s = 1 - ang / allow; if (s > bs) { bs = s; best = { rec: t, dist: d }; }
      }
      return best;
    }
    const cross = $('dl-cross'), label = $('dl-label');
    function use(rec, how) {
      if (!rec || !rec.live) return;
      rec.used++;
      dl.psyche.observe('touch'); dl.psyche.touched(rec.key); dl.director.note('touch', rec);
      dl.audio.play('touch', { k: 0.6 });
      try { rec.use && rec.use(rec, how); } catch (err) { console.error(err); }
    }
    C.phase('update', (dt) => {
      if (!PL.enabled) { if (cross) cross.className = 'off'; return; }
      const w = dl.director.world, hit = pick(w);
      PL.target = hit;
      if (cross) cross.className = hit ? 'on' : '';
      const txt = hit ? hit.rec.verb : '';
      if (label.textContent !== txt) label.textContent = txt;
      if (C.one.consume('dlTouch') && hit && !hit.rec.gaze) use(hit.rec, 'press');
      if (w) for (const t of w.touches.slice()) {
        if (!t.live) continue;
        const p = w.posOf(t);
        if (t.gaze) {
          const looking = p.distanceTo(cam.position) < (t.reach || 3.5) + t.r && hit && hit.rec === t;
          t.gazeT = looking ? t.gazeT + dt : Math.max(0, t.gazeT - dt * 2);
          if (looking) label.textContent = t.verb + ' ' + '.'.repeat(1 + Math.floor(t.gazeT * 3) % 3);
          if (t.gazeT >= t.gaze) { t.gazeT = 0; use(t, 'gaze'); }
        }
        if (t.bump) { const near = Math.hypot(p.x - B.pos.x, p.z - B.pos.z) < (t.bumpR || 0.9) && Math.abs(p.y - (B.pos.y + 0.9)) < 2.2; if (near && !t.inside) { t.inside = true; use(t, 'bump'); } else if (!near) t.inside = false; }
      }
      // waking on purpose
      PL.hold = C.one.held('dlWake') || PL.wakeHeld ? PL.hold + dt : 0;
      dl.director.wakePull(PL.hold);
      if (PL.hold > 2.2) { PL.hold = 0; dl.director.wake('chose to wake'); }
      // behaviour for the subconscious
      if (PL.speed < 0.2) { PL.still += dt; if (PL.still > 12 && !PL.stillN) { PL.stillN = true; dl.psyche.observe('idle'); } } else { PL.still = 0; PL.stillN = false; }
      if (PL.speed > 4.2) { PL.runT = (PL.runT || 0) + dt; if (PL.runT > 5) { PL.runT = 0; dl.psyche.observe('run'); } }
      if (B.pitch > 0.9) { PL.look.sky += dt; if (PL.look.sky > 4) { PL.look.sky = 0; dl.psyche.observe('sky'); dl.director.note('sky'); } }
      if (B.pos.y < -14) dl.director.link({ kind: 'fall', motifs: ['fall'], key: 'void', label: 'fell out of the world' });
    });
    const moon = $('dl-moon');
    if (moon) { moon.addEventListener('pointerdown', (e) => { PL.wakeHeld = true; e.preventDefault(); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) moon.addEventListener(ev, () => { PL.wakeHeld = false; }); }
    return { PL, torch, sees, gazeAt, use, pick, get pos() { return B.pos; },
      enable: (on) => { PL.enabled = on; B.frozen = !on; document.body.classList.toggle('dl-awake', !on); if (!on && document.pointerLockElement) document.exitPointerLock(); },
      forward: () => cam.getWorldDirection(new T.Vector3()) };
  });

  /* ================================================================ UI and JOURNAL
     ui: the title (lying in bed at night), captions, letters, the awake state.
     journal: after waking, a page about the dream: when, how long, the seed, an abstract classification of its mood
     (never an explanation), the places with what had changed, who was there and in how many dreams they have been,
     what happened, and a map of how one place led to another. "All dreams" shows every place ever visited and every
     link ever found. Sleep again starts a new dream at once; "this dream again" replays its seed. */
  DL.module('ui', (dl) => {
    const title = $('dl-title'), cap = $('dl-caption'), letter = $('dl-letter');
    function showTitle(on) {
      title.hidden = !on;
      document.body.classList.toggle('dl-titled', !!on);
      if (on) {
        const S = dl.psyche.state;
        $('dl-count').textContent = S.dreams ? S.dreams + (S.dreams === 1 ? ' dream' : ' dreams') + ' so far' : '';
        $('dl-t-journal').hidden = !S.archive.length;
      }
    }
    let capT = null;
    function caption(text, secs) { cap.textContent = text; cap.hidden = false; cap.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => { cap.classList.remove('on'); setTimeout(() => { cap.hidden = true; }, 900); }, (secs || 3) * 1000); }
    let letterOpen = false;
    function showLetter(text, o) {
      o = o || {};
      if (o.voice) { caption('· · ·', o.secs || 3); return; }
      letter.querySelector('p').textContent = text;
      letter.hidden = false; letterOpen = true;
      setTimeout(() => { letterOpen = 'closable'; }, 600);
    }
    const closeLetter = () => { if (letterOpen === 'closable') { letter.hidden = true; letterOpen = false; } };
    letter.addEventListener('pointerdown', closeLetter);
    dl.core.phase('ui', () => { if (letterOpen === 'closable' && (dl.core.one.pressed('dlTouch') || dl.core.one.pressed('jump'))) closeLetter(); });
    // Title buttons
    function bindTitle() {
      dl.core.tap($('dl-t-sleep'), () => { const s = parseSeed($('dl-seed').value); dl.director.startDream(s); });
      dl.core.tap($('dl-t-journal'), () => { dl.audio.unlock(); const A = dl.psyche.state.archive; dl.journal.show(A[A.length - 1], { fromTitle: true }); });
      $('dl-seed').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') dl.director.startDream(parseSeed(e.target.value)); });
    }
    // The title scene: the bedroom at night, seen from the pillow.
    const TS = { on: false, a: null };
    // The title scene: the house with one lamp at night, seen from the bed; the bulb swinging.
    function titleScene() {
      const m = dl.dream.mutation('lamp', { rng: rngOf('title', dl.psyche.state.dreams) });
      m.anoms = new Set(); m.normal = true; m.filters = {}; m.notes = [];
      if (dl.director.world) dl.director.world.dispose();
      const P = dl.world.get('lamp'), w = dl.world.makeWorld(m, rngOf('title-world'));
      P.build(w, m, rngOf('title-build'));
      dl.world.mount(w);
      const D = dl.director.D; D.world = w; D.place = P; D.m = m; D.state = 'title';
      const L = P.look(m); dl.gfx.setSky({ visible: false }); dl.core.scene.fog = new T.Fog(L.fog[0], L.fog[1], L.fog[2]);
      dl.core.filters.now(Object.assign({}, L.filters, { flash: 0, mirror: 0, kaleido: 0, invert: 0, hue: 0, sat: 1, bright: 1, feedback: 0.2 }));
      dl.player.torch.visible = false;
      dl.player.enable(false);
      TS.a = w.anchors.start; TS.bed = w.data.bed;
      if (TS.on) return;
      TS.on = true;
      const cam = dl.core.camera;
      dl.core.phase('camera', (dt, t) => {
        const S = dl.director.state; if (S !== 'title' && S !== 'journal') return;
        if (dl.director.world) dl.director.world.update(dt, t);
        const bed = TS.bed || [0, 0];
        cam.position.set(bed[0] + 0.1, 1.0, bed[1] + 0.6);
        cam.lookAt(bed[0] - 2.4 + Math.sin(t * 0.05) * 0.4, 1.3, bed[1] - 2.6);
        cam.rotateZ(0.1); cam.updateMatrixWorld();
      });
    }
    function fortune() {
      const r = rngOf('fortune', dl.director.seed, dl.director.transitions, Math.random()), S = dl.psyche.state;
      const most = Object.entries(S.places).sort((a, b) => b[1].visits - a[1].visits)[0];
      const name = most && dl.world.get(most[0]) ? dl.world.get(most[0]).short : 'the lantern market';
      const lines = ['You will come back to ' + name + '.', 'Someone is walking the way you walked.', 'The light you follow is following you.', 'Do not count the gates.',
        'What you lost is in the house with one lamp.', 'It is later than you think, and earlier.', 'A door will wait for you to stop.', 'Small luck. Large weather.',
        'The whale remembers your name.', 'Everything you touch remembers you.'];
      return r.shuffle(lines).slice(0, r.int(1, 2)).join('\n\n');
    }
    const baseLines = () => Number(QS.get('res')) || BASE.lines;
    const BASE = { lines: 360 };
    function awake() { showTitle(false); }
    const hideLetter = () => { letter.hidden = true; letterOpen = false; cap.classList.remove('on'); cap.hidden = true; };
    return { title: showTitle, caption, letter: showLetter, hideLetter, bindTitle, titleScene, awake, fortune, baseLines, BASE };
  });

  DL.module('journal', (dl) => {
    const box = $('dl-journal');
    const WORDS = {
      familiarity: ['RETURNING', 'UNRECOGNISED'], curiosity: ['OPENING', 'CLOSED'], anxiety: ['TIGHTENING', 'LOOSENING'], isolation: ['ALONE', 'ACCOMPANIED'],
      nostalgia: ['AMBER', 'FORGETTING'], absurdity: ['UPSIDE', 'LEVEL'], attachment: ['HELD', 'LET GO'], repetition: ['CIRCLING', 'ONWARD'],
      avoidance: ['TURNED AWAY', 'FACING'], instability: ['SHIFTING', 'SETTLING']
    };
    const LINES = ['Something was left on.', 'It was warm for a while.', 'The way back was not the way in.', 'There was a smell like rain on a road.',
      'Someone else had been there first.', 'It went on longer than it should have.', 'The colours were wrong in a gentle way.', 'Everything was nearly where it belonged.',
      'Nobody said anything.', 'It was all at the same distance.', 'There was a sound under the other sounds.', 'It felt like being expected.', 'The light did not come from anywhere.'];
    // An abstract classification of the dream from how it moved the subconscious. Not an interpretation.
    function classify(delta, R) {
      const top = Object.entries(delta).filter(([, v]) => Math.abs(v) > 0.001).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2);
      const words = top.length ? top.map(([k, v]) => WORDS[k][v > 0 ? 0 : 1]) : ['STILL', 'UNMARKED'];
      const r = rngOf('mood', R.seed, R.nodes.length);
      const cols = R.nodes.map((n) => n.color).filter(Boolean);
      return { words, colors: cols.length ? cols.slice(0, 5) : ['#8a8ad8'], line: r.pick(LINES) };
    }
    const fmtTime = (s) => Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' s';
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let current = null, viewAll = false;
    function show(entry, opts) {
      opts = opts || {};
      dl.ui.title(false);
      box.hidden = false; document.body.classList.add('dl-journal-open');
      if (!entry) { box.querySelector('.dl-j-body').innerHTML = '<p class="dim">No dreams yet.</p>'; return; }
      current = entry; viewAll = false;
      render();
      box.scrollTop = 0;
    }
    function render() {
      const e = current, S = dl.psyche.state;
      const when = new Date(e.when);
      const places = e.nodes.map((n) => `<li><span class="dot" style="background:${n.color}"></span><b>${esc(n.name)}</b>${n.notes.length ? ', ' + esc(n.notes.join(', ')) : ''}${n.depth ? ' <i>(deeper)</i>' : ''}${n.known ? '' : ' <i>· new</i>'}</li>`).join('');
      const beings = Object.values(e.beings).map((b) => { const mem = S.beings[b.id]; const nd = mem ? mem.dreams.length : 1; return `<li><b>${esc(b.name)}</b>${b.places.length ? ', in ' + esc(b.places.join(' and ')) : ''}<span class="dim"> · ${nd > 1 ? 'in ' + nd + ' dreams now' : 'for the first time'}</span>${b.touched ? ' · touched' : ''}</li>`; }).join('') || '<li class="dim">no one</li>';
      const seen = Object.keys(e.anoms).map((k) => `<li>${esc(dl.anomaly.NAMES[k] || k)}</li>`).join('');
      const happened = e.edges.map((x) => `<li>${esc(x.label || x.kind)}${x.irrational ? ' <i>(for no reason)</i>' : ''}</li>`).join('') + seen;
      const grad = e.mood.colors.length > 1 ? `linear-gradient(90deg, ${e.mood.colors.join(', ')})` : e.mood.colors[0];
      const n = S.archive.length, idx = S.archive.indexOf(e);
      box.querySelector('.dl-j-body').innerHTML = `
        <header><div><h1>Dream ${e.n}</h1><p class="dim">${when.toLocaleDateString()} · ${fmtTime(e.secs)} · seed ${e.seedText}${e.depthMax ? ' · ' + (e.depthMax + 1) + ' levels deep' : ''}</p></div>
        ${e.photo ? `<img class="dl-j-photo" src="${e.photo}" alt="">` : ''}</header>
        <div class="dl-mood" style="background:${grad}"><span>${esc(e.mood.words.join(' · '))}</span></div>
        <p class="dl-line">${esc(e.mood.line)}</p>
        <div class="dl-cols">
          <section><h2>Places</h2><ul>${places}</ul></section>
          <section><h2>Who was there</h2><ul>${beings}</ul></section>
        </div>
        <section><h2>What happened</h2><ul class="dl-happened">${happened || '<li class="dim">nothing that could be named</li>'}</ul></section>
        <section><h2>Map <button type="button" class="dl-link" id="dl-j-all">${viewAll ? 'this dream' : 'all dreams'}</button></h2><canvas id="dl-map" width="760" height="300"></canvas></section>
        <p class="dim small">${e.ended === 'chose to wake' ? 'You chose to wake.' : 'The dream ended.'}</p>
        <nav class="dl-j-nav">${idx > 0 ? '<button type="button" id="dl-j-prev">‹ earlier</button>' : ''}${idx >= 0 && idx < n - 1 ? '<button type="button" id="dl-j-next">later ›</button>' : ''}</nav>`;
      drawMap($('dl-map'), viewAll ? null : e);
      const b = (id, f) => { const el = $(id); if (el) dl.core.tap(el, f); };
      b('dl-j-all', () => { viewAll = !viewAll; render(); });
      b('dl-j-prev', () => { current = S.archive[idx - 1]; render(); });
      b('dl-j-next', () => { current = S.archive[idx + 1]; render(); });
    }
    // The dream map: this dream's places as a chain of nodes, links drawn between them; or every place and every link ever.
    function drawMap(cv, e) {
      if (!cv) return;
      const W = cv.clientWidth || 760, H = 300, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
      const g = cv.getContext('2d'); g.scale(dpr, dpr);
      g.fillStyle = '#0f0e18'; g.fillRect(0, 0, W, H);
      // faint stars
      const sr = rngOf('mapstars', e ? e.seed : 0); g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 60; i++) g.fillRect(sr() * W, sr() * H, 1, 1);
      g.font = '11px ui-monospace, Menlo, monospace'; g.textAlign = 'center';
      if (!e) {   // every place, every link ever found
        const S = dl.psyche.state, ids = dl.world.list().filter((id) => S.places[id] && S.places[id].visits);
        const pos = {};
        ids.forEach((id, i) => { const a = i / ids.length * TAU - Math.PI / 2; pos[id] = [W / 2 + Math.cos(a) * Math.min(W * 0.36, 260), H / 2 + Math.sin(a) * 110]; });
        for (const [k, l] of Object.entries(S.links)) {
          const [a, c] = k.split('>'); if (!pos[a] || !pos[c]) continue;
          g.strokeStyle = 'rgba(240,220,255,' + Math.min(0.85, 0.15 + l.n * 0.08) + ')'; g.lineWidth = Math.min(5, 0.6 + l.n * 0.4);
          g.beginPath(); g.moveTo(pos[a][0], pos[a][1]);
          if (a === c) g.arc(pos[a][0], pos[a][1] - 22, 16, Math.PI * 0.6, Math.PI * 2.4); else g.quadraticCurveTo(W / 2, H / 2, pos[c][0], pos[c][1]);
          g.stroke();
        }
        for (const id of ids) { const P = dl.world.get(id), v = S.places[id].visits; g.fillStyle = P.color; g.beginPath(); g.arc(pos[id][0], pos[id][1], 8 + Math.min(16, v * 1.5), 0, TAU); g.fill(); g.fillStyle = '#e8e4f0'; g.fillText(P.short, pos[id][0], pos[id][1] + 34); }
        return;
      }
      const N = e.nodes.length;
      const pts = e.nodes.map((n, i) => {
        const cols = Math.min(N, Math.max(3, Math.ceil(Math.sqrt(N * 2.5)))), row = Math.floor(i / cols), c = i % cols, cx = row % 2 ? cols - 1 - c : c;
        const jr = rngOf('mapj', e.seed, i);
        return [90 + cx * ((W - 180) / Math.max(1, cols - 1)), 50 + row * 82 + jr.range(-12, 12) + n.depth * 16];
      });
      for (const x of e.edges) {
        const a = pts[x.from], c = pts[x.to]; if (!a || !c) continue;
        g.strokeStyle = x.irrational ? 'rgba(255,120,200,.7)' : 'rgba(230,225,255,.55)'; g.lineWidth = 1.5; g.setLineDash(x.kind === 'sleep' ? [3, 4] : x.irrational ? [8, 4] : []);
        g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + c[0]) / 2, Math.min(a[1], c[1]) - 30, c[0], c[1]); g.stroke(); g.setLineDash([]);
        g.fillStyle = 'rgba(230,225,255,.7)'; g.fillText(GLYPH[x.kind] || '·', (a[0] + c[0]) / 2, Math.min(a[1], c[1]) - 18);
      }
      e.nodes.forEach((n, i) => {
        const [x, y] = pts[i];
        g.fillStyle = n.color; g.beginPath(); g.arc(x, y, 15, 0, TAU); g.fill();
        g.strokeStyle = n.known ? '#ffffff' : '#ffe080'; g.lineWidth = n.known ? 1 : 2; g.stroke();
        g.fillStyle = '#e8e4f0'; g.fillText(n.name.replace('the ', ''), x, y + 30);
        if (n.notes.length && !n.notes.includes('as it is') && !n.notes.includes('exactly as before')) { g.fillStyle = 'rgba(232,228,240,.55)'; g.fillText(n.notes[0], x, y + 43); }
        g.fillStyle = '#0f0e18'; g.fillText(String(i + 1), x, y + 4);
      });
    }
    const GLYPH = { light: '✦', sky: '↑', mirror: '◫', door: '▯', home: '⌂', window: '▦', fall: '↓', edge: '…', vehicle: '⇢', photo: '▣', cold: '❄', sleep: 'z', water: '≈', phone: '☏', thing: '◇', being: '☺', stairs: '⌸', dog: '◔' };
    function hide() { box.hidden = true; document.body.classList.remove('dl-journal-open'); }
    function bind() {
      dl.core.tap($('dl-j-sleep'), () => dl.director.startDream(null));
      dl.core.tap($('dl-j-again'), () => { if (current) dl.director.startDream(current.seed); });
      dl.core.tap($('dl-j-close'), () => { hide(); dl.ui.titleScene(); dl.ui.title(true); });
    }
    return { show, hide, classify, bind, drawMap, get current() { return current; } };
  });

  /* ================================================================ DEV
     Developer mode, kept apart from the game: open it with the backquote key (`), F9, ?dev in the address, or by
     tapping the top-left corner five times. It shows what the player never sees and lets you push the dream around:
     - the seed, the place, its mutation and anomalies, the time left; freeze or extend the dream
     - the ten hidden variables as sliders, and the derived bias
     - go to any place (with chosen traits and anomalies), spawn any being, false-awaken, end the dream
     - why the thing in the crosshair would lead where it leads (the association scores)
     - simulate dreams (the entry place, five touches and where they lead), without playing them
     - export, import or reset the saved subconscious; play without saving; the resolution */
  DL.module('dev', (dl) => {
    const panel = $('dl-dev');
    const DEV = { open: false, noSave: false, colliders: false, sel: { traits: new Set(), anoms: new Set() } };
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    function toggle(on) {
      DEV.open = on === undefined ? !DEV.open : on;
      panel.hidden = !DEV.open; document.body.classList.toggle('dl-dev-open', DEV.open);
      if (DEV.open) { build(); refresh(); if (document.pointerLockElement) document.exitPointerLock(); }
    }
    window.addEventListener('keydown', (e) => { if ((e.code === 'Backquote' || e.code === 'F9') && !e.repeat) { e.preventDefault(); toggle(); } });
    let taps = 0, tapT = 0;
    window.addEventListener('pointerdown', (e) => { if (e.clientX < 60 && e.clientY < 60) { const n = performance.now(); taps = n - tapT < 600 ? taps + 1 : 1; tapT = n; if (taps >= 5) { taps = 0; toggle(); } } });

    function build() {
      const places = dl.world.list().map((id) => `<button type="button" data-go="${id}">${id}</button>`).join('');
      const traits = Object.keys(dl.dream.TRAITS).map((k) => `<label><input type="checkbox" data-trait="${k}">${k}</label>`).join('');
      const placeAn = [...new Set(dl.world.list().flatMap((id) => dl.world.get(id).anomalies || []))];
      const anoms = placeAn.concat(Object.keys(dl.anomaly.GENERIC), ['falseAwakening']).map((k) => `<label><input type="checkbox" data-anom="${k}">${k}</label>`).join('');
      const beings = Object.keys(dl.beings.CHANCE).map((k) => `<button type="button" data-being="${k}">${k}</button>`).join('');
      const vars = dl.psyche.VARS.map((k) => `<div class="ds-var"><span>${k}</span><input type="range" min="0" max="1" step="0.01" data-var="${k}"><output data-out="${k}"></output></div>`).join('');
      panel.innerHTML = `
        <header><b>DREAMLOOP · developer</b><button type="button" data-act="close">close</button></header>
        <section><h3>Dream</h3><div id="dl-dev-now" class="mono"></div>
          <div class="row"><button type="button" data-act="freeze">freeze timer</button><button type="button" data-act="more">+60 s</button><button type="button" data-act="end">end now</button>
          <button type="button" data-act="fwake">false awakening</button><button type="button" data-act="deeper">go deeper</button><button type="button" data-act="wake">wake</button></div>
          <div class="row"><input id="dl-dev-seed" placeholder="seed (hex or words)"><button type="button" data-act="seed">dream this seed</button><button type="button" data-act="new">new dream</button></div></section>
        <section><h3>Go to a place</h3><div class="row">${places}</div><details><summary>traits for the next visit</summary><div class="chk">${traits}</div></details><details><summary>anomalies for the next visit</summary><div class="chk">${anoms}</div></details></section>
        <section><h3>Beings</h3><div class="row">${beings}</div></section>
        <section><h3>Subconscious</h3>${vars}<div id="dl-dev-bias" class="mono small"></div></section>
        <section><h3>In the crosshair</h3><div id="dl-dev-target" class="mono small">nothing</div></section>
        <section><h3>Simulate</h3><div class="row"><button type="button" data-act="sim">simulate 12 dreams</button></div><pre id="dl-dev-sim" class="mono small"></pre></section>
        <section><h3>Save</h3><div class="row"><button type="button" data-act="export">export</button><button type="button" data-act="import">import</button><button type="button" data-act="reset">reset subconscious</button>
          <label><input type="checkbox" data-act="nosave">don't save</label></div>
          <div class="row"><span class="small">resolution</span><input type="range" min="120" max="720" step="10" data-act="res"></div><textarea id="dl-dev-io" class="mono small" rows="3" placeholder="exported save appears here; paste one to import"></textarea></section>`;
      panel.querySelectorAll('[data-var]').forEach((el) => el.addEventListener('input', () => { dl.psyche.state.v[el.dataset.var] = Number(el.value); refresh(); }));
      panel.querySelectorAll('[data-trait]').forEach((el) => el.addEventListener('change', () => { el.checked ? DEV.sel.traits.add(el.dataset.trait) : DEV.sel.traits.delete(el.dataset.trait); }));
      panel.querySelectorAll('[data-anom]').forEach((el) => el.addEventListener('change', () => { el.checked ? DEV.sel.anoms.add(el.dataset.anom) : DEV.sel.anoms.delete(el.dataset.anom); }));
      panel.querySelectorAll('[data-go]').forEach((el) => el.addEventListener('click', () => go(el.dataset.go)));
      panel.querySelectorAll('[data-being]').forEach((el) => el.addEventListener('click', () => { const w = dl.director.world; if (w && dl.director.state === 'dream') dl.beings.spawn(el.dataset.being, w, dl.director.m, rngOf('devbeing', Math.random())); }));
      panel.querySelectorAll('[data-act]').forEach((el) => el.addEventListener(el.type === 'checkbox' || el.type === 'range' ? 'input' : 'click', () => act(el.dataset.act, el)));
      panel.querySelector('[data-act=res]').value = dl.core.PIC.lines;
      panel.querySelector('[data-act=nosave]').checked = DEV.noSave;
      panel.querySelectorAll('input, textarea').forEach((el) => el.addEventListener('keydown', (e) => e.stopPropagation()));
    }
    function go(id) {
      const D = dl.director;
      if (D.state !== 'dream') D.startDream(null, { place: id });
      else {
        const m = dl.dream.mutation(id, { force: Object.fromEntries([...DEV.sel.traits].map((k) => [k, true])), anoms: [...DEV.sel.anoms] });
        dl.director.link({ kind: 'thing', key: 'dev', label: 'went there (developer)', resolved: { place: id, m, entrance: ['spawn'], kind: 'thing', style: 'flash', reason: 'developer' } });
      }
    }
    function act(a, el) {
      const D = dl.director;
      if (a === 'close') toggle(false);
      if (a === 'freeze') { D.D.freeze = !D.D.freeze; el.textContent = D.D.freeze ? 'unfreeze timer' : 'freeze timer'; }
      if (a === 'more') D.D.left += 60;
      if (a === 'end') D.D.left = 0.01;
      if (a === 'wake') D.wake('chose to wake');
      if (a === 'deeper' && D.state === 'dream') { D.deeper(); D.link({ kind: 'sleep', key: 'dev', label: 'went deeper (developer)', resolved: dl.beings.deeperTarget() }); }
      if (a === 'fwake' && D.state === 'dream') { const m = dl.dream.mutation('lamp', { anoms: ['falseAwakening'], force: { night: true } }); D.link({ kind: 'sleep', key: 'dev', label: 'woke up (developer)', resolved: { place: 'lamp', m, entrance: ['sleep'], kind: 'sleep', style: 'asleep', reason: 'false awakening' } }); }
      if (a === 'seed') D.startDream(parseSeed($('dl-dev-seed').value));
      if (a === 'new') D.startDream(null);
      if (a === 'sim') $('dl-dev-sim').textContent = simulate(12);
      if (a === 'export') $('dl-dev-io').value = JSON.stringify(dl.psyche.state);
      if (a === 'import') { try { dl.psyche.replace(JSON.parse($('dl-dev-io').value)); refresh(); } catch (err) { $('dl-dev-io').value = 'could not read that: ' + err.message; } }
      if (a === 'reset' && confirm('Forget every dream and start the subconscious over?')) { dl.psyche.reset(); build(); refresh(); }
      if (a === 'nosave') DEV.noSave = el.checked;
            if (a === 'res') { dl.core.PIC.lines = dl.ui.BASE.lines = Number(el.value); dl.core.resize(); }
    }
    // A dream played without playing it: an entry place, then five touches of random things, resolved as the dream would.
    function simulate(n) {
      const D = dl.director.D, keep = { seed: D.seed, tr: D.transitions, visited: D.visited, place: D.place };
      const saved = JSON.stringify(dl.psyche.state);
      const lines = [];
      try {
        for (let i = 0; i < n; i++) {
          const seed = hash('sim', i, Date.now()); D.seed = seed; D.transitions = 0; D.visited = {};
          const r = rngOf('dream', seed);
          let id = dl.psyche.state.dreams <= 1 && i === 0 ? 'lanterns' : r.weighted(dl.world.list().filter((p) => p !== 'lamp').map((p) => [p, 1 + dl.psyche.place(p).visits * dl.psyche.v.familiarity]));
          const first = dl.dream.mutation(id, { rng: r.fork('m0') });
          const chain = [id + (first.notes.length ? ' (' + first.notes.join(', ') + ')' : '')];
          D.place = dl.world.get(id);
          for (let k = 0; k < 5; k++) {
            const kinds = ['door', 'thing', 'window', 'fall', 'cold', 'vehicle', 'home', 'phone'], kind = r.pick(kinds);
            const motifs = r.shuffle(Object.keys(dl.world.get(id).motifs)).slice(0, 2);
            const res = dl.dream.resolve({ kind, motifs, key: id + ':' + kind });
            D.transitions++; D.visited[res.place] = (D.visited[res.place] || 0) + 1;
            chain.push('-' + kind + (res.irrational ? '?' : '') + '-> ' + res.place + (res.m.notes.length ? ' (' + res.m.notes.join(', ') + ')' : '') + (res.m.anoms.size ? ' [' + [...res.m.anoms].join(' ') + ']' : ''));
            id = res.place; D.place = dl.world.get(id);
          }
          lines.push(seedText(seed) + ': ' + chain.join(' '));
        }
      } finally {
        dl.psyche.replace(JSON.parse(saved));
        D.seed = keep.seed; D.transitions = keep.tr; D.visited = keep.visited; D.place = keep.place;
      }
      return lines.join('\n');
    }
    function refresh() {
      if (!DEV.open) return;
      const D = dl.director, v = dl.psyche.v;
      const m = D.m;
      $('dl-dev-now').innerHTML = esc(`seed ${seedText(D.seed)} · ${D.state} · ${D.place ? D.place.id : '-'} · visit ${m ? m.visit + 1 : '-'} · depth ${D.D.depth}`) + '<br>' +
        esc(m ? 'mutation: ' + (m.notes.join(', ') || 'none') + ' · scale ' + m.scale + ' · age ' + m.age.toFixed(2) + ' · gravity ' + m.gravity : '') + '<br>' +
        esc(m ? 'anomalies: ' + [...m.anoms].join(', ') : '') + '<br>' +
        esc(`time left ${Math.round(D.D.left)} s of ${Math.round(D.D.length)} · transitions ${D.transitions} · beings: ${dl.beings.LIST.map((b) => b.kind).join(', ') || 'none'}`);
      for (const k of dl.psyche.VARS) { const el = panel.querySelector(`[data-var=${k}]`), o = panel.querySelector(`[data-out=${k}]`); if (el && document.activeElement !== el) el.value = v[k]; if (o) o.textContent = v[k].toFixed(2); }
      const b = dl.psyche.bias();
      $('dl-dev-bias').textContent = Object.entries(b).map(([k, x]) => k + ' ' + x.toFixed(2)).join(' · ') + ' · dreams ' + dl.psyche.state.dreams + ' · photos ' + dl.psyche.state.photos.length;
      const tg = dl.player.PL.target;
      $('dl-dev-target').textContent = tg ? `${tg.rec.key} (${tg.rec.verb}; ${tg.rec.motifs.join(', ')})\n` + dl.dream.explain({ kind: 'thing', motifs: tg.rec.motifs, key: tg.rec.key }).map((q) => q[0] + ' ' + q[1]).join(' · ') : 'nothing';
    }
    let acc = 0;
    dl.core.phase('ui', (dt) => { if (!DEV.open) return; acc += dt; if (acc > 0.5) { acc = 0; refresh(); } });
    if (QS.has('dev')) setTimeout(() => toggle(true), 300);
    return Object.assign(DEV, { toggle, refresh, simulate, get noSave() { return DEV.noSave; } });
  });

  /* ================================================================ START
     Start every module in order, then lie awake in the house with one lamp until the player falls asleep. */
  const dl = { T, DL };
  for (const d of DL.defs) {
    try { dl[d.name] = d.factory(dl) || {}; } catch (err) { console.error('dreamloop: module ' + d.name + ' failed to start', err); throw err; }
  }
  dl.ui.BASE.lines = dl.core.PIC.lines;
  dl.ui.bindTitle(); dl.journal.bind();
  dl.ui.titleScene();
  dl.ui.title(true);
  const unlock = () => { dl.audio.unlock(); dl.audio.pending(); };
  window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
  if (QS.has('play')) setTimeout(() => dl.director.startDream(parseSeed(QS.get('seed')), { place: QS.get('place') || undefined }), 50);
  window.dreamloop = dl;
})();
