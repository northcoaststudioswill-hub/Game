/*
  New Horizon post-processing: the whole look of a frame after three.js draws it.
  three.js r149's core build has no post stack, so this is our own. NH_POST.render(renderer, scene, camera) replaces renderer.render.

  scene -> full-size target with depth (MSAA) ->
    ambient occlusion  (half size, from depth: corners, under furniture, where bodies meet the floor)
    bloom + anamorphic streak (quarter size)
    light shafts       (quarter size, radial blur of the bright pass toward NH_POST.rays, a world point)
    depth of field     (half size blurred copy, mixed in by distance from NH_POST.dof.focus)
  -> composite: oil-paint (Kuwahara) filter, colour grade (lift/gamma/gain, split toning, saturation), vignette, film grain.

  Also: NH_POST.envMap(renderer, look) makes a reflection environment so brass, glass and wet things reflect a room;
        NH_POST.Mirror makes a planar reflection (ballroom floor, flood water).
  NH_BLOOM is kept as an alias so older code keeps working. Each effect can be switched off; PERF code turns them off in order.
*/
(function (root) {
  var T = root.THREE;
  var P = {
    enabled: true, strength: 0.8, threshold: 0.66,
    ao: { on: true, radius: 0.55, strength: 0.85 },
    dof: { on: true, focus: 4, range: 6, amount: 0.35 },
    rays: null, raysStrength: 0.45,
    paint: 0.65, grain: 0.035, vignette: 0.32, streak: 0.25,
    grade: { lift: [0.012, 0.008, 0.004], gamma: [1, 1, 1], gain: [1.03, 1.0, 0.95], shadows: [0.02, 0.05, 0.07], highlights: [0.07, 0.04, 0.0], sat: 1.06, contrast: 1.06 },
    ready: false, time: 0,
    // the sinking's extras (all neutral by default, so other pages look as before):
    // exposure: a multiplier before the grade (eyes adjusting to the dark, the white of a blast)
    // under: 0..1 head under water -> wobble, depth murk in underColor, caustics rippling over what you see, shafts from above
    exposure: 1, under: 0, underColor: [0.07, 0.3, 0.28], caustics: 1, underReach: 0.11
  };
  var rtScene, rtAO, rtAO2, rtA, rtB, rtR, rtS, rtD1, rtD2, quadScene, quadCam, quad, M = {}, w = 0, h = 0;
  var VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  function sm(u, fs) { return new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false }); }
  var BLUR = 'uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv; void main() { vec3 c = texture2D(tex, vUv).rgb * 0.227; c += texture2D(tex, vUv + dir * 1.385).rgb * 0.316; c += texture2D(tex, vUv - dir * 1.385).rgb * 0.316; c += texture2D(tex, vUv + dir * 3.23).rgb * 0.07; c += texture2D(tex, vUv - dir * 3.23).rgb * 0.07; gl_FragColor = vec4(c, 1.0); }';
  var DEPTH = 'uniform sampler2D tDepth; uniform mat4 projInv; vec3 viewPos(vec2 uv) { float d = texture2D(tDepth, uv).x; vec4 p = projInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.xyz / p.w; }\n';
  function init(renderer) {
    var gl2 = renderer.capabilities.isWebGL2, type = gl2 ? T.HalfFloatType : T.UnsignedByteType;
    rtScene = new T.WebGLRenderTarget(4, 4, { type: type, samples: gl2 ? (P.msaa == null ? 4 : P.msaa) : 0 });
    rtScene.depthTexture = new T.DepthTexture(4, 4); rtScene.depthTexture.type = T.UnsignedIntType;
    rtAO = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); rtAO2 = rtAO.clone();
    rtA = new T.WebGLRenderTarget(4, 4, { type: type, depthBuffer: false }); rtB = rtA.clone(); rtR = rtA.clone(); rtS = rtA.clone();
    rtD1 = new T.WebGLRenderTarget(4, 4, { type: type, depthBuffer: false }); rtD2 = rtD1.clone();
    M.bright = sm({ tex: { value: null }, th: { value: P.threshold } }, 'uniform sampler2D tex; uniform float th; varying vec2 vUv; void main() { vec3 c = texture2D(tex, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(th, th + 0.6, l), 1.0); }');
    M.blur = sm({ tex: { value: null }, dir: { value: new T.Vector2(1, 0) } }, BLUR);
    M.copy = sm({ tex: { value: null } }, 'uniform sampler2D tex; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tex, vUv).rgb, 1.0); }');
    // scalable ambient obscurance: a spiral of samples around each pixel, in view space, from the depth buffer alone
    M.ao = sm({ tDepth: { value: null }, projInv: { value: new T.Matrix4() }, proj: { value: new T.Matrix4() }, texel: { value: new T.Vector2() }, radius: { value: 0.5 }, seed: { value: 0 } },
      DEPTH + 'uniform mat4 proj; uniform vec2 texel; uniform float radius; uniform float seed; varying vec2 vUv;\n' +
      'float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }\n' +
      'void main() { float d0 = texture2D(tDepth, vUv).x; if (d0 >= 0.9999) { gl_FragColor = vec4(1.0); return; }\n' +
      ' vec3 p = viewPos(vUv); vec3 n = normalize(cross(viewPos(vUv + vec2(texel.x, 0.0)) - p, viewPos(vUv + vec2(0.0, texel.y)) - p)); if (dot(n, p) > 0.0) n = -n;\n' +
      ' float rs = radius * proj[1][1] / max(0.1, -p.z) * 0.5, a = hash(gl_FragCoord.xy) * 6.2832, occ = 0.0;\n' +
      ' for (int i = 0; i < 12; i++) { float fi = (float(i) + 0.5) / 12.0; float ang = a + fi * 7.0 * 6.2832 / 12.0 * 1.7; vec2 off = vec2(cos(ang), sin(ang)) * rs * fi;\n' +
      '  vec3 q = viewPos(vUv + off * vec2(texel.x / texel.y, 1.0)); vec3 v = q - p; float vv = dot(v, v); occ += min(1.0, max(0.0, dot(n, normalize(v)) - 0.25) * 1.4 * max(0.0, 1.0 - vv / (radius * radius))); }\n' +
      ' gl_FragColor = vec4(vec3(clamp(1.0 - occ / 12.0 * 1.6, 0.0, 1.0)), 1.0); }');
    M.aoBlur = sm({ tex: { value: null }, tDepth: { value: null }, dir: { value: new T.Vector2() } },
      'uniform sampler2D tex; uniform sampler2D tDepth; uniform vec2 dir; varying vec2 vUv; void main() { float d = texture2D(tDepth, vUv).x, s = 0.0, wsum = 0.0;\n' +
      ' for (int i = -3; i <= 3; i++) { vec2 uv = vUv + dir * float(i); float dd = texture2D(tDepth, uv).x; float wt = exp(-float(i * i) / 6.0) * (1.0 / (1.0 + abs(dd - d) * 2000.0)); s += texture2D(tex, uv).r * wt; wsum += wt; }\n' +
      ' gl_FragColor = vec4(vec3(s / max(wsum, 1e-4)), 1.0); }');
    // light shafts: march from each pixel toward the light, gathering the bright pass
    M.rays = sm({ tex: { value: null }, light: { value: new T.Vector2() }, k: { value: 0 } },
      'uniform sampler2D tex; uniform vec2 light; uniform float k; varying vec2 vUv; void main() { vec2 d = (light - vUv) / 28.0; vec2 uv = vUv; vec3 c = vec3(0.0); float dec = 1.0;\n' +
      ' for (int i = 0; i < 28; i++) { uv += d; c += texture2D(tex, uv).rgb * dec; dec *= 0.95; } gl_FragColor = vec4(c / 28.0 * k, 1.0); }');
    M.comp = sm({
      tex: { value: null }, glow: { value: null }, rays: { value: null }, streak: { value: null }, ao: { value: null }, dofT: { value: null }, tDepth: { value: null }, projInv: { value: new T.Matrix4() },
      texel: { value: new T.Vector2() }, k: { value: 0.8 }, aoK: { value: 0 }, raysK: { value: 0 }, streakK: { value: 0 }, dofK: { value: 0 }, focus: { value: 4 }, range: { value: 6 },
      dbg: { value: 0 }, paint: { value: 0.6 }, grain: { value: 0.03 }, vig: { value: 0.3 }, time: { value: 0 },
      expo: { value: 1 }, underK: { value: 0 }, causK: { value: 1 }, uwD: { value: 0.11 }, clock: { value: 0 }, uwCol: { value: new T.Vector3() }, camW: { value: new T.Matrix4() },
      lift: { value: new T.Vector3() }, gam: { value: new T.Vector3(1, 1, 1) }, gain: { value: new T.Vector3(1, 1, 1) }, shT: { value: new T.Vector3() }, hiT: { value: new T.Vector3() }, sat: { value: 1 }, con: { value: 1 }
    }, DEPTH + [
      'uniform sampler2D tex, glow, rays, streak, ao, dofT; uniform vec2 texel; uniform float dbg, k, aoK, raysK, streakK, dofK, focus, range, paint, grain, vig, time, sat, con; uniform vec3 lift, gam, gain, shT, hiT; varying vec2 vUv;',
      'uniform float expo, underK, causK, uwD, clock; uniform vec3 uwCol; uniform mat4 camW;',
      // caustics: the bright net that light makes on things under moving water
      'float caus(vec2 p, float t) { p += vec2(sin(p.y * 1.3 + t * 0.7), cos(p.x * 1.1 - t * 0.6)) * 0.55; float a = sin(p.x * 2.6 + t) + sin(p.y * 2.9 - t * 1.2) + sin((p.x + p.y) * 2.1 + t * 0.8) + sin((p.x - p.y) * 1.7 - t * 0.5); return pow(0.5 + 0.5 * sin(a * 1.9), 5.0); }',
      // Kuwahara: pick the calmest of four neighbourhoods -> flat painted strokes that keep edges
      'vec3 kuwahara(vec2 uv) { vec3 m[4]; vec3 s[4]; for (int q = 0; q < 4; q++) { m[q] = vec3(0.0); s[q] = vec3(0.0); }',
      ' for (int j = 0; j <= 2; j++) for (int i = 0; i <= 2; i++) { vec2 o = vec2(float(i), float(j)) * texel;',
      '  vec3 c0 = texture2D(tex, uv + vec2(-o.x, -o.y)).rgb; m[0] += c0; s[0] += c0 * c0; vec3 c1 = texture2D(tex, uv + vec2(o.x, -o.y)).rgb; m[1] += c1; s[1] += c1 * c1;',
      '  vec3 c2 = texture2D(tex, uv + vec2(-o.x, o.y)).rgb; m[2] += c2; s[2] += c2 * c2; vec3 c3 = texture2D(tex, uv + vec2(o.x, o.y)).rgb; m[3] += c3; s[3] += c3 * c3; }',
      ' float best = 1e9; vec3 res = vec3(0.0); for (int q = 0; q < 4; q++) { vec3 mm = m[q] / 9.0; vec3 vv = abs(s[q] / 9.0 - mm * mm); float v = vv.r + vv.g + vv.b; if (v < best) { best = v; res = mm; } } return res; }',
      'float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      'void main() {',
      ' vec2 uvS = vUv; if (underK > 0.0) uvS += underK * 0.0035 * vec2(sin(vUv.y * 31.0 + clock * 2.3), cos(vUv.x * 27.0 + clock * 1.9));',
      ' vec3 c = texture2D(tex, uvS).rgb; if (paint > 0.01) c = mix(c, kuwahara(uvS), paint);',
      ' if (aoK > 0.0) c *= mix(1.0, texture2D(ao, vUv).r, aoK);',
      ' if (dofK > 0.0) { float z = -viewPos(vUv).z; float coc = clamp(abs(z - focus) / range, 0.0, 1.0) * dofK; c = mix(c, texture2D(dofT, vUv).rgb, coc); }',
      ' if (underK > 0.0) { vec3 vp = viewPos(vUv); float z = min(-vp.z, 60.0); float nearK = exp(-z * 0.14);',
      '  if (causK > 0.0) { vec3 wp = (camW * vec4(vp, 1.0)).xyz; float ca = caus(wp.xz * 0.85 + wp.y * 0.35, clock * 1.6); c += (c * 0.9 + uwCol * 0.25) * ca * causK * underK * nearK; }',
      '  c = mix(c, uwCol, (1.0 - exp(-z * uwD)) * underK * 0.9);',
      '  float sh = pow(max(0.0, sin(vUv.x * 8.0 + vUv.y * 1.6 + sin(clock * 0.35) * 2.0)), 8.0) + 0.6 * pow(max(0.0, sin(vUv.x * 13.0 - vUv.y * 1.1 - clock * 0.22)), 10.0); c += uwCol * sh * smoothstep(0.15, 1.0, vUv.y) * 0.5 * underK; }',
      ' c *= expo;',
      ' vec3 g = texture2D(glow, vUv).rgb * k; c = c + g - min(c, vec3(1.0)) * min(g, vec3(1.0)) * 0.5;', // (clamped: a blast's white-hot core used to go negative here and punch a black hole)
      ' if (raysK > 0.0) c += texture2D(rays, vUv).rgb * raysK;',
      ' if (streakK > 0.0) c += texture2D(streak, vUv).rgb * vec3(0.75, 0.85, 1.1) * streakK;',
      // grade: split toning by luminance, lift / gamma / gain, contrast around mid grey, saturation
      ' float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c += shT * (1.0 - smoothstep(0.0, 0.45, l)) + hiT * smoothstep(0.35, 1.0, l);',
      ' c = pow(max(c * gain + lift * (1.0 - c), 0.0), 1.0 / gam); c = (c - 0.18) * con + 0.18; l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(mix(vec3(l), c, sat), 0.0);',
      ' vec2 vc = vUv - 0.5; c *= 1.0 - vig * smoothstep(0.25, 0.95, dot(vc, vc) * 2.2);',
      ' c += (hash(vUv * 1024.0 + time) - 0.5) * grain * (0.12 + 0.88 * smoothstep(0.0, 0.22, dot(c, vec3(0.2126, 0.7152, 0.0722))));', // grain rides the light: in the dark it showed as blue speckle
      ' if (dbg > 0.5 && dbg < 1.5) c = texture2D(ao, vUv).rrr; if (dbg > 1.5 && dbg < 2.5) c = vec3(fract(-viewPos(vUv).z / 4.0)); if (dbg > 2.5) c = texture2D(rays, vUv).rgb * 4.0;',
      ' gl_FragColor = vec4(c, 1.0);',
      '#include <encodings_fragment>',
      '}'].join('\n'));
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), M.comp); quad.frustumCulled = false; quadScene = new T.Scene(); quadScene.add(quad); quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    P.ready = true;
  }
  function size(renderer) {
    var v = renderer.getDrawingBufferSize(new T.Vector2()); if (v.x === w && v.y === h) return; w = v.x; h = v.y;
    rtScene.setSize(w, h); rtScene.depthTexture.image.width = w; rtScene.depthTexture.image.height = h;
    var hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1), qw = Math.max(1, w >> 2), qh = Math.max(1, h >> 2);
    rtAO.setSize(hw, hh); rtAO2.setSize(hw, hh); rtD1.setSize(hw, hh); rtD2.setSize(hw, hh);
    [rtA, rtB, rtR, rtS].forEach(function (r) { r.setSize(qw, qh); });
  }
  function pass(renderer, mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); }
  function blur(renderer, a, b, sx, sy, n) { for (var i = 0; i < n; i++) { M.blur.uniforms.tex.value = a.texture; M.blur.uniforms.dir.value.set((1 + i) * sx / a.width, 0); pass(renderer, M.blur, b); M.blur.uniforms.tex.value = b.texture; M.blur.uniforms.dir.value.set(0, (1 + i) * sy / a.height); pass(renderer, M.blur, a); } }
  var lv = T ? new T.Vector3() : null;
  P.render = function (renderer, scene, camera) {
    if (!P.enabled) { renderer.render(scene, camera); return; }
    try { if (!P.ready) init(renderer); size(renderer); } catch (e) { P.enabled = false; renderer.render(scene, camera); return; }
    P.time = (P.time + 0.0137) % 100;
    renderer.setRenderTarget(rtScene); renderer.render(scene, camera);
    var C = M.comp.uniforms, D = rtScene.depthTexture, aoOn = P.ao && P.ao.on, dofOn = P.dof && P.dof.on && P.dof.amount > 0.01;
    C.projInv.value.copy(camera.projectionMatrixInverse);
    // ambient occlusion
    if (aoOn) {
      var A = M.ao.uniforms; A.tDepth.value = D; A.projInv.value.copy(camera.projectionMatrixInverse); A.proj.value.copy(camera.projectionMatrix); A.texel.value.set(1 / rtAO.width, 1 / rtAO.height); A.radius.value = P.ao.radius; A.seed.value = 0;
      pass(renderer, M.ao, rtAO);
      var B = M.aoBlur.uniforms; B.tDepth.value = D; B.tex.value = rtAO.texture; B.dir.value.set(1.5 / rtAO.width, 0); pass(renderer, M.aoBlur, rtAO2); B.tex.value = rtAO2.texture; B.dir.value.set(0, 1.5 / rtAO.height); pass(renderer, M.aoBlur, rtAO);
    }
    // bloom, streak and light shafts from the bright pass
    M.bright.uniforms.tex.value = rtScene.texture; M.bright.uniforms.th.value = P.threshold; pass(renderer, M.bright, rtA);
    var rk = 0;
    if (P.rays && P.raysStrength > 0 && P.raysScale !== 0) {
      lv.copy(P.rays).project(camera);
      if (lv.z < 1 && Math.abs(lv.x) < 1.6 && Math.abs(lv.y) < 1.6) { M.rays.uniforms.tex.value = rtA.texture; M.rays.uniforms.light.value.set(lv.x * 0.5 + 0.5, lv.y * 0.5 + 0.5); M.rays.uniforms.k.value = 1; pass(renderer, M.rays, rtR); rk = P.raysStrength * (1 - Math.max(0, Math.max(Math.abs(lv.x), Math.abs(lv.y)) - 1) / 0.6); }
    }
    if (P.streak > 0) { M.copy.uniforms.tex.value = rtA.texture; pass(renderer, M.copy, rtS); for (var si = 0; si < 3; si++) { M.blur.uniforms.tex.value = rtS.texture; M.blur.uniforms.dir.value.set((2 + si * 3) / rtS.width, 0); pass(renderer, M.blur, rtB); M.blur.uniforms.tex.value = rtB.texture; M.blur.uniforms.dir.value.set((4 + si * 4) / rtS.width, 0); pass(renderer, M.blur, rtS); } }
    blur(renderer, rtA, rtB, 1, 1, 2);
    // depth of field source: half-size blurred scene
    if (dofOn) { M.copy.uniforms.tex.value = rtScene.texture; pass(renderer, M.copy, rtD1); blur(renderer, rtD1, rtD2, 1.2, 1.2, 2); }
    C.tex.value = rtScene.texture; C.glow.value = rtA.texture; C.rays.value = rtR.texture; C.streak.value = rtS.texture; C.ao.value = rtAO.texture; C.dofT.value = rtD1.texture; C.tDepth.value = D;
    C.texel.value.set(1 / w, 1 / h); C.k.value = P.strength; C.aoK.value = aoOn ? P.ao.strength : 0; C.raysK.value = rk; C.streakK.value = P.streak; C.dofK.value = dofOn ? P.dof.amount : 0; C.focus.value = P.dof.focus; C.range.value = P.dof.range;
    C.expo.value = P.exposure; C.underK.value = P.under; C.causK.value = P.caustics; C.uwD.value = P.underReach; C.uwCol.value.fromArray(P.underColor); C.camW.value.copy(camera.matrixWorld); C.clock.value = (typeof performance !== 'undefined' ? performance.now() / 1000 : 0) % 1000;
    C.dbg.value = P.debug || 0; C.paint.value = P.paint; C.grain.value = P.grain; C.vig.value = P.vignette; C.time.value = P.time;
    var g = P.grade; C.lift.value.fromArray(g.lift); C.gam.value.fromArray(g.gamma); C.gain.value.fromArray(g.gain); C.shT.value.fromArray(g.shadows); C.hiT.value.fromArray(g.highlights); C.sat.value = g.sat; C.con.value = g.contrast;
    pass(renderer, M.comp, null);
  };
  // looks: the ballroom is warm gold oil paint; the sinking goes cold teal with red where the emergency lamps burn
  P.LOOKS = {
    gold: { lift: [0.018, 0.01, 0.004], gamma: [1.02, 1, 0.97], gain: [1.05, 1.0, 0.92], shadows: [0.03, 0.02, 0.035], highlights: [0.08, 0.05, 0.0], sat: 1.08, contrast: 1.08 },
    sink: { lift: [0.003, 0.006, 0.008], gamma: [0.99, 1.0, 1.01], gain: [1.02, 1.01, 1.0], shadows: [0.0, 0.018, 0.026], highlights: [0.07, 0.04, 0.005], sat: 1.02, contrast: 1.1 },
    storm: { lift: [0.0, 0.01, 0.02], gamma: [1, 1, 1.04], gain: [0.96, 1.0, 1.06], shadows: [0.0, 0.03, 0.06], highlights: [0.02, 0.03, 0.04], sat: 0.92, contrast: 1.1 }
  };
  P.look = function (name, k) { var a = P.LOOKS[name]; if (!a) return; k = k == null ? 1 : k; var g = P.grade; ['lift', 'gamma', 'gain', 'shadows', 'highlights'].forEach(function (f) { for (var i = 0; i < 3; i++) g[f][i] += (a[f][i] - g[f][i]) * k; }); g.sat += (a.sat - g.sat) * k; g.contrast += (a.contrast - g.contrast) * k; };

  // ---- reflections: a small lit room baked to a prefiltered environment, so metal and glass have something to reflect
  P.envMap = function (renderer, look) {
    look = look || {}; var s = new T.Scene(), room = new T.Mesh(new T.BoxGeometry(20, 8, 20), new T.MeshBasicMaterial({ color: look.wall || 0x2A1C12, side: T.BackSide })); room.position.y = 3; s.add(room);
    var floor = new T.Mesh(new T.PlaneGeometry(20, 20), new T.MeshBasicMaterial({ color: look.floor || 0x3A2414 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.9; s.add(floor);
    (look.lights || [[0, 6.8, 0, 3, 0xFFE2B0, 3], [6, 3, -6, 1.2, 0xFFC890, 2], [-6, 3, 5, 1.2, 0xFFC890, 2], [8, 2.5, 4, 1.0, 0xFFD8A0, 1.5]]).forEach(function (L) {
      var m = new T.Mesh(new T.SphereGeometry(L[3], 16, 10), new T.MeshBasicMaterial({ color: new T.Color(L[4]).multiplyScalar(L[5]) })); m.position.set(L[0], L[1], L[2]); s.add(m);
    });
    if (look.window) { var wm = new T.Mesh(new T.PlaneGeometry(12, 3), new T.MeshBasicMaterial({ color: look.window, side: T.DoubleSide })); wm.position.set(0, 2.5, -9.9); s.add(wm); }
    var pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.04); pm.dispose(); return rt.texture;
  };

  // ---- planar mirror (three's Reflector, trimmed): renders the scene from below the plane into a texture
  P.Mirror = function (opt) {
    opt = opt || {}; var self = this, rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }), cam = new T.PerspectiveCamera();
    var plane = new T.Plane(), nrm = new T.Vector3(), pos = new T.Vector3(), cpos = new T.Vector3(), rot = new T.Matrix4(), look = new T.Vector3(), clip = new T.Vector4(), view = new T.Vector3(), tgt = new T.Vector3(), q = new T.Vector4();
    this.texture = rt.texture; this.matrix = new T.Matrix4(); this.scale = opt.scale || 0.5; this.enabled = true;
    this.update = function (renderer, scene, camera, p, n, hide) {
      if (!self.enabled) return false; pos.copy(p); nrm.copy(n).normalize(); cpos.setFromMatrixPosition(camera.matrixWorld);
      view.subVectors(pos, cpos); if (view.dot(nrm) > 0) return false;
      view.reflect(nrm).negate(); view.add(pos);
      rot.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(rot).add(cpos);
      tgt.subVectors(pos, look); tgt.reflect(nrm).negate(); tgt.add(pos);
      cam.position.copy(view); cam.up.set(0, 1, 0).applyMatrix4(rot).reflect(nrm); cam.lookAt(tgt); cam.far = camera.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix);
      self.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); self.matrix.multiply(cam.projectionMatrix); self.matrix.multiply(cam.matrixWorldInverse);
      plane.setFromNormalAndCoplanarPoint(nrm, pos); plane.applyMatrix4(cam.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
      var e = cam.projectionMatrix.elements; q.x = (Math.sign(clip.x) + e[8]) / e[0]; q.y = (Math.sign(clip.y) + e[9]) / e[5]; q.z = -1; q.w = (1 + e[10]) / e[14];
      clip.multiplyScalar(2 / clip.dot(q)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1 - (opt.bias || 0.003); e[14] = clip.w;
      var v = renderer.getDrawingBufferSize(new T.Vector2()), sw = Math.max(1, v.x * self.scale | 0), shh = Math.max(1, v.y * self.scale | 0); if (rt.width !== sw || rt.height !== shh) rt.setSize(sw, shh);
      var vis = (hide || []).map(function (o) { var was = o.visible; o.visible = false; return was; }), cur = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate;
      renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.shadowMap.autoUpdate = au; renderer.setRenderTarget(cur);
      (hide || []).forEach(function (o, i) { o.visible = vis[i]; }); return true;
    };
    // a see-through sheet laid over a floor: reflection fades with fresnel, softened by a few taps for polish (roughness)
    this.overlay = function (geo, o2) {
      o2 = o2 || {}; var m = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false,
        uniforms: { tex: { value: rt.texture }, tm: { value: self.matrix }, k: { value: o2.strength || 0.35 }, rough: { value: o2.rough || 0.004 }, tint: { value: new T.Color(o2.tint || 0xFFFFFF) } },
        vertexShader: 'uniform mat4 tm; varying vec4 vR; varying vec3 vW; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vR = tm * wp; gl_Position = projectionMatrix * viewMatrix * wp; }',
        fragmentShader: 'uniform sampler2D tex; uniform float k, rough; uniform vec3 tint; varying vec4 vR; varying vec3 vW; void main() { vec2 uv = vR.xy / vR.w; vec3 c = texture2D(tex, uv).rgb * 0.4;' +
          ' c += texture2D(tex, uv + vec2(rough, 0.0)).rgb * 0.15 + texture2D(tex, uv - vec2(rough, 0.0)).rgb * 0.15 + texture2D(tex, uv + vec2(0.0, rough)).rgb * 0.15 + texture2D(tex, uv - vec2(0.0, rough)).rgb * 0.15;' +
          ' vec3 vd = normalize(cameraPosition - vW); float fr = 0.25 + 0.75 * pow(1.0 - clamp(vd.y, 0.0, 1.0), 3.0); gl_FragColor = vec4(c * tint, k * fr); }' });
      return new T.Mesh(geo, m);
    };
  };
  // a letterbox that slides in for cutscenes and conversations
  P.letterbox = function (on) {
    if (typeof document === 'undefined') return; var b = document.getElementById('nhLetterbox');
    if (!b) { b = document.createElement('div'); b.id = 'nhLetterbox'; b.innerHTML = '<i></i><i></i>'; var st = document.createElement('style'); st.textContent = '#nhLetterbox{position:fixed;inset:0;pointer-events:none;z-index:3}#nhLetterbox i{position:absolute;left:0;right:0;height:0;background:#000;transition:height .7s cubic-bezier(.2,.7,.2,1)}#nhLetterbox i:first-child{top:0}#nhLetterbox i:last-child{bottom:0}#nhLetterbox.on i{height:9vh}'; document.head.appendChild(st); document.body.appendChild(b); }
    b.classList.toggle('on', !!on);
  };

  // ================= GRAPHICS TIERS (NH_GFX) =================
  // Low / Medium / High / Ultra. "Auto" guesses a starting tier from the device, then watches the frame rate and
  // steps down (or back up) until the game holds a steady frame. The tier it settles on is remembered per device.
  var G = { names: ['Low', 'Medium', 'High', 'Ultra'], tier: 1, choice: 'auto', h: null, lowN: 0, highN: 0, n: 0, t0: 0, settled: false, info: '' };
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  G.isMobile = function () { var ua = navigator.userAgent || ''; return /iPhone|iPad|iPod|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (window.matchMedia && matchMedia('(pointer: coarse)').matches); };
  G.guess = function (renderer) {
    var gpu = ''; try { var gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'); gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (e) {}
    G.info = gpu || 'unknown GPU';
    if (/SwiftShader|llvmpipe|Software|Basic Render/i.test(gpu)) return 0;
    if (G.isMobile()) return 1; // phones start at Medium: the post stack at full phone resolution is what made iPhones crawl
    if (/NVIDIA|GeForce|RTX|Radeon|AMD|Apple M\d/i.test(gpu)) return 3;
    if (/Apple|Intel|Iris|UHD|Mali|Adreno/i.test(gpu)) return 2;
    return 2;
  };
  G.maxFor = function () { return G.isMobile() ? 2 : 3; };
  // h: { renderer, setPixelRatio(pr), mirror?, lamps?: [lights that can be switched off on Low], onShadows?(on) }
  G.init = function (h) {
    G.h = h; G.choice = lsGet('nh.gfx') || 'auto'; if (/[#&]hq/.test(location.hash)) G.choice = '3';
    var learned = lsGet('nh.gfxLearned');
    var t = G.choice !== 'auto' ? +G.choice : (learned != null ? +learned : G.guess(h.renderer));
    G.apply(Math.max(0, Math.min(3, t))); G.t0 = performance.now();
    return G.tier;
  };
  G.apply = function (t) {
    var h = G.h; if (!h) return; G.tier = t; var dpr = window.devicePixelRatio || 1, mob = G.isMobile();
    var pr = [mob ? 0.75 : 1, mob ? 1.1 : 1.25, mob ? 1.5 : 1.75, 2][t]; h.setPixelRatio(Math.min(dpr, pr));
    P.enabled = t >= 1; P.ao.on = t >= 2; P.dof.on = t >= 2; P.paint = t >= 3 ? 0.65 : 0; P.streak = t >= 2 ? 0.25 : 0;
    P.raysScale = t >= 2 ? 1 : 0; P.grain = t >= 1 ? 0.035 : 0;
    var ms = t >= 3 ? 4 : t >= 2 ? 2 : 0; if (P.msaa !== ms) { P.msaa = ms; if (rtScene) { rtScene.samples = ms; rtScene.dispose(); } }
    if (h.mirror) h.mirror.enabled = t >= 2;
    var sh = t >= 2; if (h.renderer.shadowMap.enabled !== sh) { h.renderer.shadowMap.enabled = sh; if (h.scene) h.scene.traverse(function (o) { if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; }); }); if (h.onShadows) h.onShadows(sh); }
    // Low: every other lamp keeps its glowing bulb but loses its light (each light costs every pixel it touches)
    if (h.lamps) h.lamps.forEach(function (l, i) { l.visible = t >= 1 || i % 2 === 0; });
    G.lowN = G.highN = 0;
    if (G.onChange) G.onChange(t);
  };
  G.set = function (choice) { G.choice = String(choice); lsSet('nh.gfx', G.choice); if (G.choice !== 'auto') G.apply(+G.choice); else { var l = lsGet('nh.gfxLearned'); G.apply(l != null ? +l : G.guess(G.h.renderer)); } G.settled = false; };
  G.label = function () { return (G.choice === 'auto' ? 'Auto (' + G.names[G.tier] + ')' : G.names[G.tier]); };
  // call once a frame; adjusts only in Auto
  G.tick = function (now) {
    G.n++; if (now - G.t0 < 2500) return; var fps = G.n * 1000 / (now - G.t0); G.n = 0; G.t0 = now; G.fps = fps;
    if (G.choice !== 'auto' || document.hidden) return;
    if (fps < 30) { G.lowN++; G.highN = 0; } else if (fps > 57) { G.highN++; G.lowN = 0; } else { G.lowN = 0; G.highN = 0; G.settled = true; }
    if (G.lowN >= 2 && G.tier > 0) { G.apply(G.tier - 1); lsSet('nh.gfxLearned', String(G.tier)); }
    else if (G.highN >= 4 && G.tier < G.maxFor() && !G.settled) { G.apply(G.tier + 1); lsSet('nh.gfxLearned', String(G.tier)); }
  };
  root.NH_GFX = G;
  root.NH_POST = P; root.NH_BLOOM = P;
})(typeof window !== 'undefined' ? window : this);
