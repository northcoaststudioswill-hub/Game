'use strict';
// Starhaven (3D): the picture after the picture. The scene is drawn into a high-precision buffer, then:
//  - bloom: everything brighter than the snow (glows, lamps, stars, the Eclipse's fire, additive light) is pulled
//    out, blurred at half and quarter size, and laid back over the top, so light spills the way anime draws it;
//  - depth of field, in staged shots only: what is far from the subject softens into a blurred copy;
//  - an anime grade: a touch more saturation, shadows lifted toward violet, highlights warmed, a soft vignette and a
//    fine moving grain. Then out to the screen in sRGB.
// It turns itself off on Smooth (and when Auto has had to give up shadows), and the plain render is used instead.
(function (S) {
  const G = S.gfx, P = G.post = { on: true, focus: 8, dof: 0, bloom: 0.42, threshold: 0.88 };
  let rtScene, rtHalfA, rtHalfB, rtQA, rtQB, rtQC, quad, qScene, qCam, mats = {}, w0 = 0, h0 = 0, failed = false;
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  function mat(fs, uniforms) { return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false }); }
  function rt(w, h, depth) {
    const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: !!depth });
    if (depth) { t.depthTexture = new THREE.DepthTexture(w, h); t.depthTexture.type = THREE.UnsignedIntType; }
    return t;
  }
  function setup() {
    qScene = new THREE.Scene(); qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qScene.add(quad);
    mats.down = mat('uniform sampler2D tex; uniform vec2 px; varying vec2 vUv; void main(){ vec3 c = texture2D(tex, vUv + px * vec2(-0.5,-0.5)).rgb + texture2D(tex, vUv + px * vec2(0.5,-0.5)).rgb + texture2D(tex, vUv + px * vec2(-0.5,0.5)).rgb + texture2D(tex, vUv + px * vec2(0.5,0.5)).rgb; gl_FragColor = vec4(c * 0.25, 1.0); }', { tex: { value: null }, px: { value: new THREE.Vector2() } });
    mats.bright = mat('uniform sampler2D tex; uniform float th; varying vec2 vUv; void main(){ vec3 c = texture2D(tex, vUv).rgb; float l = max(c.r, max(c.g, c.b)); float k = smoothstep(th, th + 0.35, l); gl_FragColor = vec4(c * k, 1.0); }', { tex: { value: null }, th: { value: P.threshold } });
    mats.blur = mat('uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 c = texture2D(tex, vUv).rgb * 0.227027; c += texture2D(tex, vUv + dir * 1.3846).rgb * 0.316216; c += texture2D(tex, vUv - dir * 1.3846).rgb * 0.316216; c += texture2D(tex, vUv + dir * 3.2308).rgb * 0.070270; c += texture2D(tex, vUv - dir * 3.2308).rgb * 0.070270; gl_FragColor = vec4(c, 1.0); }', { tex: { value: null }, dir: { value: new THREE.Vector2() } });
    mats.out = mat([
      'uniform sampler2D tex, soft, bloomA, bloomB, depth; uniform float bloom, dof, focus, near, far, t, aspect;',
      'varying vec2 vUv;',
      'float lin(float d){ return near * far / (far - d * (far - near)); }',
      'vec3 toSRGB(vec3 c){ c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + t) * 43758.5453); }',
      'void main(){',
      '  vec3 c = texture2D(tex, vUv).rgb;',
      // a gentle sharpen, so detail and line read on a small screen
      '  vec2 px = 1.0 / vec2(textureSize(tex, 0));',
      '  vec3 nb = texture2D(tex, vUv + vec2(px.x, 0.0)).rgb + texture2D(tex, vUv - vec2(px.x, 0.0)).rgb + texture2D(tex, vUv + vec2(0.0, px.y)).rgb + texture2D(tex, vUv - vec2(0.0, px.y)).rgb;',
      '  c = max(c + (c - nb * 0.25) * 0.35, 0.0);',
      '  if (dof > 0.001) { float z = lin(texture2D(depth, vUv).r); float coc = clamp(abs(z - focus) / (focus * 1.1) - 0.2, 0.0, 0.75) * dof; c = mix(c, texture2D(soft, vUv).rgb, coc); }',
      '  vec3 b = texture2D(bloomA, vUv).rgb * 0.6 + texture2D(bloomB, vUv).rgb * 0.9; c += b * bloom;',
      // the grade: saturation, shadows toward violet, highlights toward warm, a gentle shoulder on the brightest
      '  float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, 1.12);',
      '  c += vec3(0.004, 0.001, 0.012) * (1.0 - smoothstep(0.0, 0.2, l)); c *= mix(vec3(1.0), vec3(1.035, 1.0, 0.955), smoothstep(0.5, 1.0, l));',
      '  c = min(c, 1.0) + max(c - 1.0, 0.0) * 0.25;',
      '  vec2 q = vUv - 0.5; q.x *= aspect; float v = smoothstep(0.95, 0.35, length(q)); c *= mix(0.86, 1.0, v); c = mix(c * vec3(0.96, 0.93, 1.02), c, v);',
      '  vec3 o = toSRGB(c) + (hash(vUv * 731.0) - 0.5) * 0.022;',
      '  gl_FragColor = vec4(o, 1.0);',
      '}'].join('\n'), { tex: { value: null }, soft: { value: null }, bloomA: { value: null }, bloomB: { value: null }, depth: { value: null }, bloom: { value: P.bloom }, dof: { value: 0 }, focus: { value: 8 }, near: { value: 0.1 }, far: { value: 600 }, t: { value: 0 }, aspect: { value: 1 } });
  }
  function sizes() {
    const R = G.renderer, s = new THREE.Vector2(); R.getDrawingBufferSize(s); const w = s.x, h = s.y; if (w === w0 && h === h0) return; w0 = w; h0 = h;
    for (const t of [rtScene, rtHalfA, rtHalfB, rtQA, rtQB, rtQC]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); }
    rtScene = rt(w, h, true); rtScene.samples = 4;   // linear light, high precision: glows can go past white and bloom
    rtHalfA = rt(w >> 1, h >> 1); rtHalfB = rt(w >> 1, h >> 1); rtQA = rt(w >> 2, h >> 2); rtQB = rt(w >> 2, h >> 2); rtQC = rt(w >> 2, h >> 2);
  }
  function pass(m, target) { quad.material = m; G.renderer.setRenderTarget(target); G.renderer.render(qScene, qCam); }
  function blur(src, tmp, w, h, k) { mats.blur.uniforms.tex.value = src.texture; mats.blur.uniforms.dir.value.set(k / w, 0); pass(mats.blur, tmp); mats.blur.uniforms.tex.value = tmp.texture; mats.blur.uniforms.dir.value.set(0, k / h); pass(mats.blur, src); }
  P.render = function () {
    const R = G.renderer;
    if (!quad) setup(); sizes();
    // where to focus: in a staged shot, on what the shot looks at; otherwise no depth of field at all
    const cam = S.cam, cine = cam && cam.mode === 'cine' && cam.shot;
    P.dof = S.damp(P.dof, cine && S.settings.dof ? 1 : 0, 4, 1 / 60); P.bloom = S.settings.bloom ? 0.42 : 0; if (S.settings.calm) P.bloom *= 0.6; if (cine) P.focus = S.damp(P.focus, Math.max(1.5, G.camera.position.distanceTo(cam.shot.look)), 6, 1 / 60);
    R.setRenderTarget(rtScene); R.render(G.scene, G.camera);
    const w = rtScene.width, h = rtScene.height;
    mats.down.uniforms.tex.value = rtScene.texture; mats.down.uniforms.px.value.set(1 / w, 1 / h); pass(mats.down, rtHalfA);   // half size
    if (P.dof > 0.01) blur(rtHalfA, rtHalfB, w >> 1, h >> 1, 1.6);                                                              // the soft copy, for depth of field
    mats.bright.uniforms.tex.value = rtHalfA.texture; mats.bright.uniforms.th.value = P.threshold; pass(mats.bright, rtQA);       // the light, at quarter size
    blur(rtQA, rtQB, w >> 2, h >> 2, 1.0); blur(rtQA, rtQB, w >> 2, h >> 2, 2.2);                                              // wide and soft
    mats.down.uniforms.tex.value = rtQA.texture; mats.down.uniforms.px.value.set(4 / w, 4 / h); pass(mats.down, rtQB); blur(rtQB, rtQC, w >> 2, h >> 2, 4.0); blur(rtQB, rtQC, w >> 2, h >> 2, 6.0);   // an even wider halo
    const u = mats.out.uniforms; u.tex.value = rtScene.texture; u.soft.value = rtHalfA.texture; u.bloomA.value = rtQA.texture; u.bloomB.value = rtQB.texture; u.depth.value = rtScene.depthTexture;
    u.bloom.value = P.bloom; u.dof.value = P.dof; u.focus.value = P.focus; u.near.value = G.camera.near; u.far.value = G.camera.far; u.t.value = (S.now || 0) % 100; u.aspect.value = w / h;
    pass(mats.out, null);
  };
  // ---- a live portrait: a small render of someone's own head and shoulders, three-quarter on, read back into a 2D
  // canvas (the dialogue's round frame), so it shows their face as it really is right now: expression, blink, mouth
  // Only they and the lights are drawn, not the whole place again; and the picture is asked for and collected a frame or two
  // later, when the graphics card has it ready. (Waiting for it made the game miss a beat nine times a second, in every talk.)
  let rtP = null, pCam = null, pBuf = null, pImg = null, pbo = null, wait = null, bustT = 0;
  const room4 = N => { if (rtP && rtP.width === N) return; if (rtP) rtP.dispose(); rtP = new THREE.WebGLRenderTarget(N, N, { samples: 4 }); rtP.texture.colorSpace = THREE.SRGBColorSpace; pBuf = new Uint8Array(N * N * 4); pImg = new ImageData(N, N); pCam = new THREE.PerspectiveCamera(24, 1, 0.05, 200); };
  const last = new WeakMap();   // each person's latest portrait, to put up at once when they speak again
  function framePic(canvas, fig) {   // onto the page, over the dark
    const N = canvas.width; for (let y = 0; y < N; y++) pImg.data.set(pBuf.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);   // the GPU's rows are upside down
    const c = framePic.c = framePic.c || document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').putImageData(pImg, 0, 0);
    const g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createRadialGradient(N * 0.5, N * 0.4, 4, N * 0.5, N * 0.5, N * 0.7); gr.addColorStop(0, '#4a4080'); gr.addColorStop(1, '#141028'); g.fillStyle = gr; g.fillRect(0, 0, N, N); g.drawImage(c, 0, 0);
    if (fig) { let k = last.get(fig); if (!k) last.set(fig, k = document.createElement('canvas')); if (k.width !== N) k.width = k.height = N; k.getContext('2d').drawImage(canvas, 0, 0); }
  }
  // someone begins a line: the face they had last, now, and how they look as they say it a frame or two later. Only their first
  // line ever has to wait for the graphics card (it was every line, and each was a dropped beat on a phone)
  G.bustStart = function (fig, canvas) { const k = last.get(fig); if (!k || k.width !== canvas.width) return G.bust(fig, canvas); const g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(k, 0, 0); bustT = 0; };
  G.bust = function (fig, canvas, later) {   // (G.portrait already means 'held upright'). later: do not wait for it
    const R = G.renderer, N = canvas.width; room4(N); if (later && wait) return;
    const J = fig.J, hr = J.headR || fig.H * 0.08, head = new THREE.Vector3(0, hr * 0.85, 0).applyMatrix4(J.head.matrixWorld), yaw = fig.group.rotation.y + 0.42;
    pCam.position.set(head.x + Math.sin(yaw) * hr * 10, head.y - hr * 0.05, head.z + Math.cos(yaw) * hr * 10); pCam.lookAt(head.x, head.y - hr * 0.75, head.z);
    const was = R.shadowMap.autoUpdate, cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), fog = G.scene.fog, fn = fog.near, ff = fog.far, off = []; for (const o of G.scene.children) if (o.visible && !o.isLight && o !== fig.group) { let l = false; if (!o.isMesh && !o.isInstancedMesh && !o.isSprite) o.traverse(q => { if (q.isLight) l = true; }); if (!l) { o.visible = false; off.push(o); } }
    R.shadowMap.autoUpdate = false; fog.near = 60; fog.far = 400; R.setClearColor('#000000', 0); R.setRenderTarget(rtP); R.clear();
    try { R.render(G.scene, pCam);
      if (!later) { R.readRenderTargetPixels(rtP, 0, 0, N, N, pBuf); if (wait) { R.getContext().deleteSync(wait.s); wait = null; } framePic(canvas, fig); }
      else { const gl = R.getContext(), fb = R.properties.get(rtP).__webglFramebuffer; R.state.bindFramebuffer(gl.FRAMEBUFFER, fb); if (!pbo) pbo = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.bufferData(gl.PIXEL_PACK_BUFFER, N * N * 4, gl.STREAM_READ); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); wait = { s: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), canvas, fig }; gl.flush(); }
    } finally { R.setRenderTarget(null); R.setClearColor(cc, ca); R.shadowMap.autoUpdate = was; fog.near = fn; fog.far = ff; for (const o of off) o.visible = true; }
  };
  // once a frame, after the picture is drawn: collect a portrait that is ready, and every tenth of a second ask for the next
  G.bustTick = function (dt, fig, canvas) {
    if (wait) { const gl = G.renderer.getContext(), r = gl.clientWaitSync(wait.s, 0, 0); if (r === gl.TIMEOUT_EXPIRED) return; gl.deleteSync(wait.s); const w = wait; wait = null; if (r !== gl.WAIT_FAILED && w.fig === fig && w.canvas === canvas && w.canvas.width === rtP.width) { gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, pBuf); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); framePic(canvas, w.fig); } }
    if (!fig) return; bustT -= dt; if (bustT <= 0) { bustT = 0.1; G.bust(fig, canvas, true); }
  };
  // a portrait taken in a little studio of its own, for someone who is not here to be seen (or whom this machine cannot
  // afford to draw twice): their own head, in the mood of the line, against the dark. look: what they look like (see rig.js)
  const sitters = new Map(); let room = null, lamp = null; G.hasSat = key => sitters.has(key);
  const taken = new Map();   // and each is only taken once in each mood
  G.headshot = function (key, look, expr, canvas) {
    const tk = key + '|' + expr + '|' + canvas.width, had = taken.get(tk); if (had) { const g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(had, 0, 0); return true; }
    if (!room) { room = new THREE.Scene(); lamp = new THREE.DirectionalLight('#fff0dc', 2.6); lamp.position.set(2.4, 3, 4); room.add(lamp, lamp.target); room.add(new THREE.HemisphereLight('#c8c4f0', '#4a3a58', 1.5)); }
    const C = G.camera, was = C.position.clone(), fp = G.fadeP.value.clone(); let f = sitters.get(key), n = 2;
    if (!f) { if (sitters.size > 14) { const [k0, f0] = sitters.entries().next().value; room.remove(f0.group); sitters.delete(k0); } f = S.rig.build('', Object.assign({}, look, { idle: null, carry: null })); room.add(f.group); f.group.rotation.y = -0.42; sitters.set(key, f); n = 24; }
    for (const q of sitters.values()) q.group.visible = q === f; C.position.set(0, 1.5, 2); C.updateMatrixWorld(); f.anim.speed = 0; for (let i = 0; i < n + 10; i++) { f.anim.storyExpr = 'calm'; f.st.blinkT = 2; f.st.look = [0, 0]; f.st.lookT = 9; f.update(1 / 30); } for (let i = 0; i < 30; i++) f.J.headRig.update(S.rig.EXPR[expr] || {}, 0, 0, 0, 0, 1 / 30);   /* the mood is in the face; the hands stay down */ C.position.copy(was); C.updateMatrixWorld(); G.fadeP.value.set(0, 0, 0);
    room.updateMatrixWorld(true); const R = G.renderer, N = canvas.width; room4(N);
    const hr = f.J.headR, h = new THREE.Vector3(0, hr * 0.85, 0).applyMatrix4(f.J.head.matrixWorld); pCam.position.set(h.x, h.y - hr * 0.05, h.z + hr * 10); pCam.lookAt(h.x, h.y - hr * 0.6, h.z);
    const auto = R.shadowMap.autoUpdate, cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(); R.shadowMap.autoUpdate = false; R.setClearColor('#000000', 0); R.setRenderTarget(rtP); R.clear(); R.render(room, pCam); R.readRenderTargetPixels(rtP, 0, 0, N, N, pBuf); R.setRenderTarget(null); R.setClearColor(cc, ca); R.shadowMap.autoUpdate = auto; G.fadeP.value.copy(fp);
    const c = document.createElement('canvas'); c.width = c.height = N; for (let y = 0; y < N; y++) pImg.data.set(pBuf.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4); c.getContext('2d').putImageData(pImg, 0, 0);
    const g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createRadialGradient(N * 0.5, N * 0.4, 4, N * 0.5, N * 0.5, N * 0.7); gr.addColorStop(0, '#4a4080'); gr.addColorStop(1, '#141028'); g.fillStyle = gr; g.fillRect(0, 0, N, N); g.drawImage(c, 0, 0);
    { if (taken.size > 40) taken.delete(taken.keys().next().value); const k = document.createElement('canvas'); k.width = k.height = N; k.getContext('2d').drawImage(canvas, 0, 0); taken.set(tk, k); } return true;
  };
  // drawing: through the post pipeline when the picture setting can afford it, plainly otherwise
  const plain = G.render;
  // the paints of everything in the place she is about to see, made ready without holding the page up (she is reading a card)
  G.ready = function () { const R = G.renderer, on = P.on && !failed && G.q.shadows; try { if (on) { if (!quad) setup(); sizes(); R.setRenderTarget(rtScene); } const w = R.compileAsync(G.scene, G.camera); return Promise.race([w, new Promise(r => setTimeout(r, 5000))]).catch(() => {}); } catch (e) { return Promise.resolve(); } finally { R.setRenderTarget(null); } };
  // on a phone (Medium and below) the shadows are drawn afresh every other frame: a third of a frame's drawing was shadows.
  // At once, though, when the light has jumped to somewhere new: a cut in a scene, a new place
  let shN = 0; const shAt = new THREE.Vector3();
  function shade() { const M = G.renderer.shadowMap, t = G.key.target.position; M.autoUpdate = false; if (G.tier > 2 || !G.key.shadow.map || shN++ % 2 === 0 || shAt.distanceToSquared(t) > 1) { M.needsUpdate = true; shAt.copy(t); } }
  G.render = function () { shade();
    if (!P.on || failed || !G.q.shadows) return plain();
    try { P.render(); } catch (e) { failed = true; console.warn('post off:', e); G.renderer.setRenderTarget(null); plain(); }
  };
})(window.SH);
