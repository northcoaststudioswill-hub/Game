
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
