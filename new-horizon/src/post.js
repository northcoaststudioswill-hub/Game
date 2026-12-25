/*
  New Horizon post-processing: the whole look of a frame after three.js draws it.
  three.js r149's core build has no post stack, so this is our own. NH_POST.render(renderer, scene, camera) replaces renderer.render.

  scene -> target with depth (internal size = canvas * NH_POST.renderScale; MSAA on desktop High and Ultra) ->
    ambient occlusion  (half size, from depth: corners, under furniture, where bodies meet the floor)
    bloom              (quarter size, plus a wide glow and the anamorphic streak at eighth size)
    light shafts       (quarter size, radial blur of the bright pass toward NH_POST.rays, a world point)
    depth of field     (quarter size blurred copy, mixed in by distance from NH_POST.dof.focus)
  -> composite: FXAA, oil-paint (Kuwahara) filter, underwater, colour grade (lift/gamma/gain, split toning, saturation), vignette, film grain.
  Quality: NH_POST.setQuality(0..4) picks the stack (0 none, 1 one composite pass, 2 + bloom, 3 + AO/focus/shafts, 4 + paint);
           NH_POST.renderScale (0.35..1) scales the internal resolution; NH_POST.stats() reports passes and target sizes.
           NH_POST.enabled = false still switches everything off (tests do).

  Also: NH_POST.envMap(renderer, look) makes a reflection environment so brass, glass and wet things reflect a room;
        NH_POST.Mirror makes a planar reflection (ballroom floor, flood water).
  NH_BLOOM is kept as an alias so older code keeps working. Each effect can be switched off; PERF code turns them off in order.
*/
(function (root) {
  var T = root.THREE;
  var P = {
    strength: 0.8, threshold: 0.66,
    ao: { on: true, radius: 0.55, strength: 0.85 },
    dof: { on: true, focus: 4, range: 6, amount: 0.35 },
    rays: null, raysStrength: 0.45,
    ssr: { on: false, strength: 1, water: -99, room: [0.05, 0.045, 0.035], ripple: 0, floor: [0, 1, 0, 0] }, // reflections (a page whose materials write their polish into alpha switches this on)
    paint: 0.65, paintMax: 0.65, grain: 0.035, vignette: 0.32, streak: 0.25,
    grade: { lift: [0.012, 0.008, 0.004], gamma: [1, 1, 1], gain: [1.03, 1.0, 0.95], shadows: [0.02, 0.05, 0.07], highlights: [0.07, 0.04, 0.0], sat: 1.06, contrast: 1.06 },
    ready: false, time: 0,
    // the sinking's extras (all neutral by default, so other pages look as before):
    // exposure: a multiplier before the grade (eyes adjusting to the dark, the white of a blast)
    // under: 0..1 head under water -> wobble, depth murk in underColor, caustics rippling over what you see, shafts from above
    exposure: 1, under: 0, underColor: [0.07, 0.3, 0.28], caustics: 1, underReach: 0.11
  };
  // ---- the stack (round 2: the same look for about half the pixels) ----
  // Every pass is a full-screen draw into a target; P.stats() says how many ran last frame and how big each target is.
  //   scene            internal size = canvas * P.renderScale; 16-bit float when there is bloom, 8-bit sRGB on the lite path
  //   ambient occlusion  half size, 8 taps (12 on Ultra) in a 4x4 pattern, then ONE depth-aware 4x4 box blur   (was 12 taps + 2 blurs)
  //   bloom            quarter size: bright, blur H, blur V; then eighth size: blur H, blur V for the wide glow  (was 5 quarter passes)
  //   streak           one wide horizontal blur at eighth size                                                (was 7 quarter passes)
  //   light shafts     quarter size, 16 taps                                                                  (was 28 taps)
  //   depth of field   quarter size: downsample, blur H, blur V                                               (was 5 half-size passes)
  //   composite        one pass: FXAA (when there is no MSAA), paint, AO, focus, underwater, exposure, glow, grade, vignette, grain
  // Targets a quality level does not use stay 4x4. Nothing is allocated per frame.
  var rtF, rtScene, rtAO, rtAO2, rtA, rtB, rtC, rtD, rtR, rtS, rtD1, rtD2, quadScene, quadCam, quad, M = {}, COMP = {}, CU = null, w = 0, h = 0, sw = 0, sh = 0, sceneKey = '', nPass = 0, lastPass = 0, canFloat = true, bufSize = null;
  var VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  function sm(u, fs, defs) { return new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, defines: defs || {}, depthTest: false, depthWrite: false, toneMapped: false }); }
  var BLUR = 'uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv; void main() { vec3 c = texture2D(tex, vUv).rgb * 0.227; c += texture2D(tex, vUv + dir * 1.385).rgb * 0.316; c += texture2D(tex, vUv - dir * 1.385).rgb * 0.316; c += texture2D(tex, vUv + dir * 3.23).rgb * 0.07; c += texture2D(tex, vUv - dir * 3.23).rgb * 0.07; gl_FragColor = vec4(c, 1.0); }';
  var DEPTH = 'uniform sampler2D tDepth; uniform mat4 projInv; vec3 viewPos(vec2 uv) { float d = texture2D(tDepth, uv).x; vec4 p = projInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.xyz / p.w; }\n';
  // a 2x2 box of bilinear taps: one pass takes a target down to a quarter of its size without shimmer
  var BOX4 = 'vec3 box4(sampler2D t, vec2 uv, vec2 px) { return (texture2D(t, uv + px * vec2(-1.0, -1.0)).rgb + texture2D(t, uv + px * vec2(1.0, -1.0)).rgb + texture2D(t, uv + px * vec2(-1.0, 1.0)).rgb + texture2D(t, uv + px * vec2(1.0, 1.0)).rgb) * 0.25; }\n';
  function target(type) { var r = new T.WebGLRenderTarget(4, 4, { type: type, depthBuffer: false }); r.texture.generateMipmaps = false; return r; }
  // the scene target is rebuilt only when its kind changes (float or 8-bit, MSAA samples), never per frame
  function makeScene(renderer) {
    var gl2 = renderer.capabilities.isWebGL2, hdr = P.hdr !== false && canFloat, ms = gl2 ? (P.msaa == null ? 4 : P.msaa) : 0, key = (hdr ? 'f' : 'b') + ms;
    if (rtScene && key === sceneKey) return;
    if (rtScene) { rtScene.depthTexture.dispose(); rtScene.dispose(); }
    rtScene = new T.WebGLRenderTarget(4, 4, { type: hdr ? T.HalfFloatType : T.UnsignedByteType, samples: ms }); rtScene.texture.generateMipmaps = false;
    if (!hdr) rtScene.texture.encoding = T.sRGBEncoding; // 8 bits spent where the eye needs them: dark corridors do not band
    rtScene.depthTexture = new T.DepthTexture(4, 4); rtScene.depthTexture.type = T.UnsignedIntType;
    sceneKey = key; sw = sh = 0; P.sceneHdr = hdr; P.sceneSamples = ms;
  }
  function init(renderer) {
    var gl2 = renderer.capabilities.isWebGL2, ex = renderer.extensions;
    canFloat = gl2 ? !!(ex.has('EXT_color_buffer_float') || ex.has('EXT_color_buffer_half_float')) : false; // without it a float target is an incomplete framebuffer: a black screen
    var type = canFloat ? T.HalfFloatType : T.UnsignedByteType; bufSize = new T.Vector2();
    makeScene(renderer);
    rtAO = target(T.UnsignedByteType); rtAO2 = target(T.UnsignedByteType);
    rtA = target(type); rtB = target(type); rtC = target(type); rtD = target(type); rtR = target(type); rtS = target(type); rtF = target(type); rtD1 = target(type); rtD2 = target(type);
    M.bright = sm({ tex: { value: null }, th: { value: P.threshold }, px: { value: new T.Vector2() } }, BOX4 + 'uniform sampler2D tex; uniform float th; uniform vec2 px; varying vec2 vUv; void main() {\n#ifdef BOX\n vec3 c = box4(tex, vUv, px);\n#else\n vec3 c = texture2D(tex, vUv).rgb;\n#endif\n float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(th, th + 0.6, l), 1.0); }');
    M.brightBox = sm(M.bright.uniforms, M.bright.fragmentShader, { BOX: 1 });
    M.blur = sm({ tex: { value: null }, dir: { value: new T.Vector2(1, 0) } }, BLUR);
    M.down = sm({ tex: { value: null }, px: { value: new T.Vector2() } }, BOX4 + 'uniform sampler2D tex; uniform vec2 px; varying vec2 vUv; void main() { gl_FragColor = vec4(box4(tex, vUv, px), 1.0); }');
    // scalable ambient obscurance: a spiral of samples around each pixel, in view space, from the depth buffer alone.
    // The spiral's start angle repeats every 4x4 pixels, so one 4x4 box blur removes the pattern exactly.
    var aoU = { tDepth: { value: null }, projInv: { value: new T.Matrix4() }, proj: { value: new T.Matrix4() }, texel: { value: new T.Vector2() }, radius: { value: 0.5 } };
    var aoFS = DEPTH + 'uniform mat4 proj; uniform vec2 texel; uniform float radius; varying vec2 vUv;\n' +
      'void main() { float d0 = texture2D(tDepth, vUv).x; if (d0 >= 0.9999) { gl_FragColor = vec4(1.0); return; }\n' +
      ' vec3 p = viewPos(vUv); vec3 n = normalize(cross(viewPos(vUv + vec2(texel.x, 0.0)) - p, viewPos(vUv + vec2(0.0, texel.y)) - p)); if (dot(n, p) > 0.0) n = -n;\n' +
      ' vec2 cell = mod(floor(gl_FragCoord.xy), 4.0); float rs = radius * proj[1][1] / max(0.1, -p.z) * 0.5, a = mod((cell.y * 4.0 + cell.x) * 5.0, 16.0) * 0.3927, occ = 0.0;\n' +
      ' for (int i = 0; i < TAPS; i++) { float fi = (float(i) + 0.5) / float(TAPS); float ang = a + fi * 6.23; vec2 off = vec2(cos(ang), sin(ang)) * rs * fi;\n' +
      '  vec3 q = viewPos(vUv + off * vec2(texel.x / texel.y, 1.0)); vec3 v = q - p; float vv = dot(v, v); occ += min(1.0, max(0.0, dot(n, normalize(v)) - 0.25) * 1.4 * max(0.0, 1.0 - vv / (radius * radius))); }\n' +
      ' gl_FragColor = vec4(vec3(clamp(1.0 - occ / float(TAPS) * 1.6, 0.0, 1.0)), 1.0); }';
    M.ao = sm(aoU, aoFS, { TAPS: 8 }); M.ao12 = sm(aoU, aoFS, { TAPS: 12 });
    M.aoBlur = sm({ tex: { value: null }, tDepth: { value: null }, texel: { value: new T.Vector2() } },
      'uniform sampler2D tex; uniform sampler2D tDepth; uniform vec2 texel; varying vec2 vUv;\n' +
      'void tap(vec2 o, float d, inout float s, inout float ws) { vec2 uv = vUv + o * texel; float wt = 1.0 / (1.0 + abs(texture2D(tDepth, uv).x - d) * 2000.0); s += texture2D(tex, uv).r * wt; ws += wt; }\n' +
      'void main() { float d = texture2D(tDepth, vUv).x, s = 0.0, ws = 0.0; tap(vec2(-1.5, -1.5), d, s, ws); tap(vec2(0.5, -1.5), d, s, ws); tap(vec2(-1.5, 0.5), d, s, ws); tap(vec2(0.5, 0.5), d, s, ws);\n' +
      ' gl_FragColor = vec4(vec3(s / max(ws, 1e-4)), 1.0); }');
    // reflections in what is on the screen: water, and floors with a polish. A material says how much it reflects in the scene
    // target's alpha (1 = not at all). Water is flat and level, so its pixels are put on the water's plane (P.ssr.water: a world
    // height; the depth buffer holds the floor under it) and rippled a little; a floor takes its slope from the depth buffer.
    // Half size; a miss reflects the picture's softened edge over one colour (P.ssr.room).
    M.ssr = sm({ tex: { value: null }, tDepth: { value: null }, projInv: { value: new T.Matrix4() }, proj: { value: new T.Matrix4() }, texel: { value: new T.Vector2() }, camW: { value: new T.Matrix4() }, upV: { value: new T.Vector3() }, wY: { value: 0 }, clock: { value: 0 }, k: { value: 1 }, room: { value: new T.Vector3() }, rip: { value: 0 }, flr: { value: new T.Vector4(0, 1, 0, 0) } },
      DEPTH + 'uniform sampler2D tex; uniform vec3 room; uniform float rip; uniform vec4 flr; uniform mat4 proj, camW; uniform vec2 texel; uniform vec3 upV; uniform float wY, clock, k; varying vec2 vUv;\n' +
      // the other half of it: lamplight that has struck the water comes up again and runs over whatever stands above it. A web of bright
      // lines, brightest just over the surface, nothing where the deck is dry (flr: the deck's plane; rip: how much light there is to throw)
      'float web(vec2 q, float t) { vec2 i = q; float c = 1.0; for (int n = 0; n < 3; n++) { float s = t * (1.0 - 0.28 * float(n + 1)); i = q + vec2(cos(s - i.x) + sin(s + i.y), sin(s - i.y) + cos(s + i.x)); c += 1.0 / length(vec2(q.x / (sin(i.x + s) * 200.0), q.y / (cos(i.y + s) * 200.0))); } c = 1.17 - pow(c / 3.0, 1.4); return pow(abs(c), 8.0); }\n' +
      'vec4 ripples() { if (rip < 0.01 || wY < -90.0) return vec4(0.0); vec3 p = viewPos(vUv); if (-p.z > 24.0) return vec4(0.0); vec3 q = (camW * vec4(p, 1.0)).xyz; float h = q.y - wY; if (h < 0.02 || h > 3.2) return vec4(0.0);\n' +
      ' float wet = wY + (dot(flr.xz, q.xz) + flr.w) / flr.y; if (wet < 0.04) return vec4(0.0);\n' +
      ' vec3 a = viewPos(vUv + vec2(texel.x * 4.0, 0.0)) - p, a2 = p - viewPos(vUv - vec2(texel.x * 4.0, 0.0)), b = viewPos(vUv + vec2(0.0, texel.y * 4.0)) - p, b2 = p - viewPos(vUv - vec2(0.0, texel.y * 4.0)); vec3 n = normalize(cross(abs(a.z) < abs(a2.z) ? a : a2, abs(b.z) < abs(b2.z) ? b : b2)); if (dot(n, p) > 0.0) n = -n; n = mat3(camW) * n; if (n.y > 0.55) return vec4(0.0); n = floor(n * 6.0 + 0.5) / 6.0;\n' +
      ' vec2 s = q.xz + n.xz * h * 1.3; float w = web(mod(s * 2.3, 6.2832) - 250.0, clock * 0.9) * 4.0 + web(mod(s.yx * 1.45 + 1.7, 6.2832) - 250.0, clock * 0.62) * 2.2;\n' +
      ' float k2 = rip * smoothstep(0.04, 0.3, wet) * smoothstep(0.02, 0.12, h) * exp(-h * 0.45) * (0.55 + 0.45 * smoothstep(0.2, -0.6, n.y)) * (1.0 - smoothstep(12.0, 24.0, -p.z)); return vec4(vec3(-min(w, 1.6) * k2), 0.0); }\n' +
      'void main() { gl_FragColor = vec4(0.0); float rf = 1.0 - texture2D(tex, vUv).a; if (rf < 0.05) { gl_FragColor = ripples(); return; }\n' +
      ' vec3 p = viewPos(vUv), v, n; float water = smoothstep(0.52, 0.6, rf);\n' +
      ' if (water > 0.5) { if (wY < -90.0) return; v = normalize(p); vec3 o = camW[3].xyz, d = mat3(camW) * v; if (d.y > -0.004 || o.y < wY + 0.02) return; float t = (wY - o.y) / d.y; vec3 q = o + d * t; p = v * t; float fd = 1.0 / (1.0 + t * 0.1);\n' +
      '  vec2 w = vec2(sin(q.x * 3.1 + clock * 1.3 + sin(q.z * 2.3 + clock * 0.7) * 1.4), cos(q.z * 3.7 - clock * 1.1 + sin(q.x * 1.9 - clock * 0.5) * 1.4)) * 0.6 + vec2(sin(q.x * 9.0 - q.z * 4.0 + clock * 2.1), cos(q.z * 8.0 + q.x * 5.0 - clock * 1.8)) * 0.25;\n' +
      '  n = normalize(upV + (transpose3(mat3(camW)) * vec3(w.x, 0.0, w.y)) * 0.045 * fd); }\n' +
      ' else { v = normalize(p); vec3 a = viewPos(vUv + vec2(texel.x, 0.0)) - p, a2 = p - viewPos(vUv - vec2(texel.x, 0.0)), b = viewPos(vUv + vec2(0.0, texel.y)) - p, b2 = p - viewPos(vUv - vec2(0.0, texel.y)); n = normalize(cross(abs(a.z) < abs(a2.z) ? a : a2, abs(b.z) < abs(b2.z) ? b : b2)); if (dot(n, v) > 0.0) n = -n; if (dot(n, upV) < 0.8) return; }\n' +
      ' vec3 r = reflect(v, n); vec2 cell = mod(floor(gl_FragCoord.xy), 4.0); float j = mod((cell.y * 4.0 + cell.x) * 5.0, 16.0) / 16.0, s = 0.09 + 0.02 * -p.z, t = s * (0.4 + j), pt = 0.0, kn = 0.0; vec2 hit = vec2(-1.0), last = vUv;\n' +
      ' for (int i = 0; i < STEPS; i++) { if (r.z > 0.35) break; vec3 q = p + r * t; vec4 c = proj * vec4(q, 1.0); vec2 uv = c.xy / c.w * 0.5 + 0.5; if (c.w > 0.0) { last = clamp(uv, 0.03, 0.97); kn = 1.0; } if (c.w <= 0.0 || uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break; float dz = viewPos(uv).z - q.z;\n' +
      '  if (dz > 0.0) { if (dz < (t - pt) * 1.6 + 0.12) { float lo = pt, hi = t; for (int m = 0; m < 4; m++) { float md = (lo + hi) * 0.5; vec3 q2 = p + r * md; vec4 c2 = proj * vec4(q2, 1.0); vec2 u2 = c2.xy / c2.w * 0.5 + 0.5; if (viewPos(u2).z > q2.z) { hi = md; uv = u2; } else lo = md; } hit = uv; break; } }\n' +
      '  pt = t; s *= 1.24; t += s; }\n' +
      // off the edge of the picture, or past the last step: the softened picture where the ray was last seen (a ceiling goes on past the frame), over the
      // room's own light, stronger toward the ceiling; hits near the edge melt into it
      ' float got = hit.x < 0.0 ? 0.0 : 1.0; if (got < 0.5) hit = vUv; vec2 e = smoothstep(vec2(0.0), vec2(0.12), hit) * smoothstep(vec2(0.0), vec2(0.12), 1.0 - hit); float see = got * e.x * e.y; vec3 amb = room * (0.55 + 0.9 * clamp(dot(r, upV), 0.0, 1.0)); if (got > 0.5) last = hit;\n' +
      ' if (kn > 0.5 && see < 0.98) { vec3 far = vec3(0.0); for (int i = 0; i < 6; i++) { float a = float(i) * 1.047 + j * 1.047; far += min(texture2D(tex, clamp(last + vec2(cos(a), sin(a)) * vec2(0.035, 0.05), 0.01, 0.99)).rgb, vec3(1.2)); } amb = mix(amb, far / 6.0, 0.8); } float ct = clamp(dot(n, -v), 0.0, 1.0), fr = pow(1.0 - ct, water > 0.5 ? 4.0 : 2.5);\n' +
      ' float a0 = (water > 0.5 ? (0.10 + 0.80 * fr) * smoothstep(0.5, 0.85, rf) : rf * (0.16 + 0.84 * fr)) * k; see *= 1.0 - 0.6 * smoothstep(2.0, 12.0, t); vec3 col = mix(amb, min(texture2D(tex, hit).rgb, vec3(3.0)), see); a0 *= mix(0.75, 1.0, see); gl_FragColor = vec4(col * a0, a0); }', { STEPS: 14 });
    M.ssr.fragmentShader = M.ssr.fragmentShader.replace('void main()', 'mat3 transpose3(mat3 m) { return mat3(m[0].x, m[1].x, m[2].x, m[0].y, m[1].y, m[2].y, m[0].z, m[1].z, m[2].z); }\nvoid main()');
    // light shafts: march from each pixel toward the light, gathering the bright pass
    M.rays = sm({ tex: { value: null }, light: { value: new T.Vector2() }, k: { value: 0 } },
      'uniform sampler2D tex; uniform vec2 light; uniform float k; varying vec2 vUv; void main() { vec2 d = (light - vUv) / 16.0; vec2 uv = vUv; vec3 c = vec3(0.0); float dec = 1.0;\n' +
      ' for (int i = 0; i < 16; i++) { uv += d; c += texture2D(tex, uv).rgb * dec; dec *= 0.914; } gl_FragColor = vec4(c / 16.0 * k, 1.0); }');
    CU = {
      tex: { value: null }, glow: { value: null }, glow2: { value: null }, rays: { value: null }, streak: { value: null }, ao: { value: null }, refl: { value: null }, dofT: { value: null }, tDepth: { value: null }, projInv: { value: new T.Matrix4() },
      texel: { value: new T.Vector2() }, k: { value: 0.8 }, aoK: { value: 0 }, raysK: { value: 0 }, streakK: { value: 0 }, dofK: { value: 0 }, focus: { value: 4 }, range: { value: 6 },
      dbg: { value: 0 }, paint: { value: 0.6 }, grain: { value: 0.03 }, vig: { value: 0.3 }, time: { value: 0 },
      expo: { value: 1 }, underK: { value: 0 }, causK: { value: 1 }, uwD: { value: 0.11 }, clock: { value: 0 }, uwCol: { value: new T.Vector3() }, camW: { value: new T.Matrix4() },
      lift: { value: new T.Vector3() }, gam: { value: new T.Vector3(1, 1, 1) }, gain: { value: new T.Vector3(1, 1, 1) }, shT: { value: new T.Vector3() }, hiT: { value: new T.Vector3() }, sat: { value: 1 }, con: { value: 1 }
    };
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), M.blur); quad.frustumCulled = false; quadScene = new T.Scene(); quadScene.add(quad); quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    P.ready = true;
  }
  // the composite is compiled per set of effects, so a phone on Medium runs a short shader with no dead branches
  var COMP_FS = DEPTH + [
      'uniform sampler2D tex, glow, glow2, rays, streak, ao, dofT, refl; uniform vec2 texel; uniform float dbg, k, aoK, raysK, streakK, dofK, focus, range, paint, grain, vig, time, sat, con; uniform vec3 lift, gam, gain, shT, hiT; varying vec2 vUv;',
      'uniform float expo, underK, causK, uwD, clock; uniform vec3 uwCol; uniform mat4 camW;',
      // caustics: the bright net that light makes on things under moving water
      'float caus(vec2 p, float t) { p += vec2(sin(p.y * 1.3 + t * 0.7), cos(p.x * 1.1 - t * 0.6)) * 0.55; float a = sin(p.x * 2.6 + t) + sin(p.y * 2.9 - t * 1.2) + sin((p.x + p.y) * 2.1 + t * 0.8) + sin((p.x - p.y) * 1.7 - t * 0.5); return pow(0.5 + 0.5 * sin(a * 1.9), 5.0); }',
      '#ifdef PAINT',
      // Kuwahara: pick the calmest of four neighbourhoods -> flat painted strokes that keep edges
      'vec3 kuwahara(vec2 uv) { vec3 m[4]; vec3 s[4]; for (int q = 0; q < 4; q++) { m[q] = vec3(0.0); s[q] = vec3(0.0); }', ' for (int j = 0; j <= 2; j++) for (int i = 0; i <= 2; i++) { vec2 o = vec2(float(i), float(j)) * texel;', '  vec3 c0 = texture2D(tex, uv + vec2(-o.x, -o.y)).rgb; m[0] += c0; s[0] += c0 * c0; vec3 c1 = texture2D(tex, uv + vec2(o.x, -o.y)).rgb; m[1] += c1; s[1] += c1 * c1;', '  vec3 c2 = texture2D(tex, uv + vec2(-o.x, o.y)).rgb; m[2] += c2; s[2] += c2 * c2; vec3 c3 = texture2D(tex, uv + vec2(o.x, o.y)).rgb; m[3] += c3; s[3] += c3 * c3; }', ' float best = 1e9; vec3 res = vec3(0.0); for (int q = 0; q < 4; q++) { vec3 mm = m[q] / 9.0; vec3 vv = abs(s[q] / 9.0 - mm * mm); float v = vv.r + vv.g + vv.b; if (v < best) { best = v; res = mm; } } return res; }',
      '#endif',
      '#ifdef FXAA',
      // FXAA (the short console form): find the edge from four corner lumas, blur along it. Luma is taken on a square-root
      // curve so a lamp ten times brighter than the wall does not swamp the test. Flat areas leave after five taps.
      'float lum(vec3 c) { return sqrt(dot(min(c, vec3(4.0)), vec3(0.299, 0.587, 0.114))); }',
      'vec3 fxaa(vec2 uv) { vec3 cM = texture2D(tex, uv).rgb; float lNW = lum(texture2D(tex, uv + vec2(-1.0, -1.0) * texel).rgb), lNE = lum(texture2D(tex, uv + vec2(1.0, -1.0) * texel).rgb), lSW = lum(texture2D(tex, uv + vec2(-1.0, 1.0) * texel).rgb), lSE = lum(texture2D(tex, uv + vec2(1.0, 1.0) * texel).rgb), lM = lum(cM);',
      ' float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE))); if (lMax - lMin < max(0.03, lMax * 0.1)) return cM;',
      ' vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE)); float red = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125); dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + red), -8.0, 8.0) * texel;',
      ' vec3 cA = 0.5 * (texture2D(tex, uv - dir * 0.1667).rgb + texture2D(tex, uv + dir * 0.1667).rgb); vec3 cB = cA * 0.5 + 0.25 * (texture2D(tex, uv - dir * 0.5).rgb + texture2D(tex, uv + dir * 0.5).rgb); float lB = lum(cB); return (lB < lMin || lB > lMax) ? cA : cB; }',
      '#endif',
      'float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      'void main() {',
      ' vec2 uvS = vUv; if (underK > 0.0) uvS += underK * 0.0035 * vec2(sin(vUv.y * 31.0 + clock * 2.3), cos(vUv.x * 27.0 + clock * 1.9));',
      '#ifdef FXAA',
      ' vec3 c = fxaa(uvS);',
      '#else',
      ' vec3 c = texture2D(tex, uvS).rgb;',
      '#endif',
      '#ifdef PAINT',
      ' if (paint > 0.01) c = mix(c, kuwahara(uvS), paint);',
      '#endif',
      '#ifdef AO',
      ' c *= mix(1.0, texture2D(ao, vUv).r, aoK);',
      '#endif',
      '#ifdef SSR',
      // a small tent over the half-size reflections, so their 4x4 pattern goes and polished wood is not a mirror
      ' if (underK < 0.5) { vec4 rf = vec4(0.0); float lift = 0.0; vec2 to[5]; to[0] = vec2(0.0); to[1] = vec2(3.0, 1.0); to[2] = vec2(-1.0, 3.0); to[3] = vec2(-3.0, -1.0); to[4] = vec2(1.0, -3.0);' +
      // above nothing: a reflection. Below nothing: how much brighter the light off the water makes what is here; it goes on the full-size
      // picture, so no colour leaks over an edge, and the two are summed apart, so neither eats the other where they meet
      '  for (int i = 0; i < 5; i++) { vec4 q = texture2D(refl, vUv + texel * to[i]) * (i == 0 ? 0.28 : 0.18); if (q.a > 0.0) rf += max(q, vec4(0.0)); else lift += max(-q.g, 0.0); } c = c * (1.0 - rf.a) + rf.rgb; c += min(c, vec3(1.0)) * lift; }',
      '#endif',
      '#ifdef DOF',
      ' { float z = -viewPos(vUv).z; float coc = clamp(abs(z - focus) / range, 0.0, 1.0) * dofK; c = mix(c, texture2D(dofT, vUv).rgb, coc); }',
      '#endif',
      ' if (underK > 0.0) { vec3 vp = viewPos(vUv); float z = min(-vp.z, 60.0); float nearK = exp(-z * 0.14);',
      '  if (causK > 0.0) { vec3 wp = (camW * vec4(vp, 1.0)).xyz; float ca = caus(wp.xz * 0.85 + wp.y * 0.35, clock * 1.6); c += (c * 0.9 + uwCol * 0.25) * ca * causK * underK * nearK; }',
      '  c = mix(c, uwCol, (1.0 - exp(-z * uwD)) * underK * 0.9);',
      '  float sh = pow(max(0.0, sin(vUv.x * 8.0 + vUv.y * 1.6 + sin(clock * 0.35) * 2.0)), 8.0) + 0.6 * pow(max(0.0, sin(vUv.x * 13.0 - vUv.y * 1.1 - clock * 0.22)), 10.0); c += uwCol * sh * smoothstep(0.15, 1.0, vUv.y) * 0.5 * underK; }',
      ' c *= expo;',
      '#ifdef BLOOM',
      ' vec3 g = (texture2D(glow, vUv).rgb * 0.62 + texture2D(glow2, vUv).rgb * 0.5) * k; c = c + g - min(c, vec3(1.0)) * min(g, vec3(1.0)) * 0.5;', // (clamped: a blast's white-hot core used to go negative here and punch a black hole)
      '#endif',
      '#ifdef RAYS',
      ' if (raysK > 0.0) c += texture2D(rays, vUv).rgb * raysK;',
      '#endif',
      '#ifdef STREAK',
      ' c += texture2D(streak, vUv).rgb * vec3(0.75, 0.85, 1.1) * streakK;',
      '#endif',
      // grade: split toning by luminance, lift / gamma / gain, contrast around mid grey, saturation
      // (the tint fades out toward black: added flat it turned every dark coat teal and lifted the night into grey)
      ' float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c += shT * (1.0 - smoothstep(0.0, 0.45, l)) * smoothstep(0.0, 0.09, l) + hiT * smoothstep(0.35, 1.0, l) * 0.6;',
      ' c = pow(max(c * gain + lift * (1.0 - c) * smoothstep(0.0, 0.06, l), 0.0), 1.0 / gam); c *= pow(max(l, 1e-4) / 0.18, con - 1.0); vec3 hh = max(c - 0.78, 0.0); c = min(c, vec3(0.78)) + 0.27 * (1.0 - exp(-hh / 0.27)); l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(mix(vec3(l), c, sat), 0.0);',
      ' vec2 vc = vUv - 0.5; c *= 1.0 - vig * smoothstep(0.25, 0.95, dot(vc, vc) * 2.2);',
      ' float n = hash(vUv * 1024.0 + time) - 0.5;',
      '#ifdef GRAIN',
      ' c *= 1.0 + n * grain * 1.5;', // grain rides the light: in the dark it showed as blue speckle
      '#endif',
      '#ifdef DEBUG',
      ' if (dbg > 0.5 && dbg < 1.5) c = texture2D(ao, vUv).rrr; if (dbg > 1.5 && dbg < 2.5) c = vec3(fract(-viewPos(vUv).z / 4.0)); if (dbg > 2.5) c = texture2D(rays, vUv).rgb * 4.0;',
      '#endif',
      ' gl_FragColor = vec4(c, 1.0);',
      '#include <encodings_fragment>',
      ' gl_FragColor.rgb += n / 255.0;', // half a step of dither after encoding: night gradients stop banding on 8-bit screens
      '}'].join('\n');
  function comp(key) {
    if (COMP[key]) return COMP[key]; var d = {}; key.split(' ').forEach(function (f) { if (f) d[f] = 1; });
    return (COMP[key] = sm(CU, COMP_FS, d));
  }
  function fit(rt, tw, th) { if (rt.width !== tw || rt.height !== th) rt.setSize(tw, th); }
  function size(renderer, aoOn, dofOn, bloomOn, raysOn, streakOn) {
    var v = renderer.getDrawingBufferSize(bufSize); w = v.x; h = v.y;
    var s = Math.max(0.35, Math.min(1, P.renderScale || 1)); if (P.maxPixels > 0 && w * h * s * s > P.maxPixels) s = Math.sqrt(P.maxPixels / (w * h));
    var nw = Math.max(1, Math.round(w * s)), nh = Math.max(1, Math.round(h * s));
    if (nw !== sw || nh !== sh) { sw = nw; sh = nh; rtScene.setSize(sw, sh); rtScene.depthTexture.image.width = sw; rtScene.depthTexture.image.height = sh; }
    P.scaleNow = sw / w;
    var hw = Math.max(1, sw >> 1), hh = Math.max(1, sh >> 1), qw = Math.max(1, sw >> 2), qh = Math.max(1, sh >> 2), ew = Math.max(1, sw >> 3), eh = Math.max(1, sh >> 3);
    if (aoOn) { fit(rtAO, hw, hh); fit(rtAO2, hw, hh); } else { fit(rtAO, 4, 4); fit(rtAO2, 4, 4); }
    if (bloomOn) { fit(rtA, qw, qh); fit(rtB, qw, qh); fit(rtC, ew, eh); fit(rtD, ew, eh); } else { fit(rtA, 4, 4); fit(rtB, 4, 4); fit(rtC, 4, 4); fit(rtD, 4, 4); }
    if (dofOn) { fit(rtD1, qw, qh); fit(rtD2, qw, qh); } else { fit(rtD1, 4, 4); fit(rtD2, 4, 4); }
    if (P.ssr.on && P.quality >= 3) fit(rtF, hw, hh); else fit(rtF, 4, 4);
    if (raysOn) fit(rtR, qw, qh); else fit(rtR, 4, 4);
    if (streakOn) fit(rtS, ew, eh); else fit(rtS, 4, 4);
  }
  function pass(renderer, mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); nPass++; }
  function blurHV(renderer, a, b, sx, sy) { M.blur.uniforms.tex.value = a.texture; M.blur.uniforms.dir.value.set(sx / a.width, 0); pass(renderer, M.blur, b); M.blur.uniforms.tex.value = b.texture; M.blur.uniforms.dir.value.set(0, sy / a.height); pass(renderer, M.blur, a); }
  var lv = T ? new T.Vector3() : null;
  // the post stack is on when the page (or a test) has not switched it off AND the quality level has passes to run
  var postOn = true;
  Object.defineProperty(P, 'enabled', { get: function () { return postOn && P.quality > 0; }, set: function (v) { postOn = !!v; }, enumerable: true });
  P.quality = 4; P.renderScale = 1; P.maxPixels = 0; P.bloom = true; P.hdr = true; P.fxaa = true; P.scaleNow = 1;
  // one knob for an adaptive-quality governor. 0 = no post stack at all (the scene goes straight to the screen)
  //   1 lite: one composite pass (anti-aliasing, underwater, exposure, grade, vignette) from an 8-bit target
  //   2 + bloom and grain     3 + ambient occlusion, focus, light shafts, lens streak     4 + oil-paint filter, 4x MSAA
  // P.renderScale (0.35..1) is the other knob: the scene's internal resolution as a share of the canvas.
  P.setQuality = function (q) {
    q = Math.max(0, Math.min(4, q | 0)); P.quality = q; var mob = false; try { mob = root.NH_GFX && root.NH_GFX.isMobile(); } catch (e) {}
    P.ao.on = q >= 3; P.dof.on = q >= 3; P.paint = q >= 4 ? P.paintMax : 0; P.streak = q >= 3 ? 0.25 : 0; P.raysScale = q >= 3 ? 1 : 0; P.grain = q >= 2 ? 0.035 : 0; P.bloom = q >= 2; P.hdr = q >= 2;
    P.msaa = q >= 4 ? 4 : (q >= 3 && !mob ? 2 : 0); // phones anti-alias in the composite (FXAA): MSAA on a float target is the dearest thing a tile GPU can be asked for
    return q;
  };
  P.setRenderScale = function (s) { P.renderScale = Math.max(0.35, Math.min(1, +s || 1)); return P.renderScale; };
  P.stats = function () {
    var on = P.enabled && P.ready, t = function (n, r) { return r && r.width > 4 ? n + ' ' + r.width + 'x' + r.height : null; };
    var list = on ? [t('scene', rtScene), t('ao', rtAO), t('ao2', rtAO2), t('bloomA', rtA), t('bloomB', rtB), t('wideA', rtC), t('wideB', rtD), t('rays', rtR), t('streak', rtS), t('reflections', rtF), t('dofA', rtD1), t('dofB', rtD2)].filter(Boolean) : [];
    var px = 0; if (on) [rtScene, rtAO, rtAO2, rtA, rtB, rtC, rtD, rtR, rtS, rtD1, rtD2].forEach(function (r) { if (r.width > 4) px += r.width * r.height; });
    return { on: !!on, quality: P.quality, passes: on ? lastPass : 0, scale: +P.scaleNow.toFixed(2), msaa: on ? P.sceneSamples : 0, float: on ? !!P.sceneHdr : false, targets: list, targetPx: px };
  };
  // Build the shaders these objects will need, for the same target and the same lights they will be drawn with, without drawing them.
  // The driver finishes the work on its own threads; asking for a few a frame costs next to nothing, while meeting them all at once in
  // the middle of play stops the picture.
  P.prepare = function (renderer, scene, camera, objs) {
    var was = renderer.getRenderTarget(), px = Object.create(scene); px.traverse = function (cb) { objs.forEach(cb); };
    try { if (P.enabled) { if (!P.ready) init(renderer); makeScene(renderer); renderer.setRenderTarget(rtScene); } else renderer.setRenderTarget(null); renderer.compile(px, camera); } catch (e) { return false; } finally { renderer.setRenderTarget(was); }
    return true;
  };
  // the last pass has a version for each set of effects that is on: under water there are no reflections, and the focus comes and goes
  P.prepareLast = function (renderer) {
    var L = P.lastComp; if (!P.enabled || !L) return false; var was = quad.material;
    [0, 1, 2, 3].forEach(function (v) { quad.material = comp((L[0] ? 'FXAA ' : '') + (P.paint > 0.01 ? 'PAINT ' : '') + (L[1] ? 'AO ' : '') + (P.ssr.on && P.quality >= 3 && (v & 1) ? 'SSR ' : '') + (v & 2 ? 'DOF ' : '') + (L[2] ? 'BLOOM ' : '') + (L[2] && P.raysScale !== 0 ? 'RAYS ' : '') + (L[3] ? 'STREAK ' : '') + (P.grain > 0 ? 'GRAIN ' : '') + (P.debug ? 'DEBUG' : '')); var t = renderer.getRenderTarget(); renderer.setRenderTarget(null); renderer.compile(quadScene, quadCam); renderer.setRenderTarget(t); });
    quad.material = was; return true;
  };
  P.render = function (renderer, scene, camera) {
    if (!P.enabled) { renderer.render(scene, camera); return; }
    var aoOn = !!(P.ao && P.ao.on && P.ao.strength > 0), dofOn = !!(P.dof && P.dof.on && P.dof.amount > 0.01), bloomOn = P.bloom !== false && P.strength > 0, streakOn = bloomOn && P.streak > 0, raysOn = false;
    if (bloomOn && P.rays && P.raysStrength > 0 && P.raysScale !== 0) { lv.copy(P.rays).project(camera); raysOn = lv.z < 1 && Math.abs(lv.x) < 1.6 && Math.abs(lv.y) < 1.6; }
    try { if (!P.ready) init(renderer); makeScene(renderer); size(renderer, aoOn, dofOn, bloomOn, raysOn, streakOn); } catch (e) { postOn = false; renderer.render(scene, camera); return; }
    P.time = (P.time + 0.0137) % 100; nPass = 0;
    renderer.setRenderTarget(rtScene); renderer.render(scene, camera);
    var C = CU, D = rtScene.depthTexture, rk = 0;
    C.projInv.value.copy(camera.projectionMatrixInverse);
    // ambient occlusion: half size, then one blur
    if (aoOn) {
      var am = P.quality >= 4 ? M.ao12 : M.ao, A = am.uniforms; A.tDepth.value = D; A.projInv.value.copy(camera.projectionMatrixInverse); A.proj.value.copy(camera.projectionMatrix); A.texel.value.set(1 / rtAO.width, 1 / rtAO.height); A.radius.value = P.ao.radius;
      pass(renderer, am, rtAO2);
      var B = M.aoBlur.uniforms; B.tDepth.value = D; B.tex.value = rtAO2.texture; B.texel.value.set(1 / rtAO.width, 1 / rtAO.height); pass(renderer, M.aoBlur, rtAO);
    }
    // reflections: half size
    var ssrOn = P.ssr.on && P.quality >= 3 && P.under < 0.5;
    if (ssrOn) { var F = M.ssr.uniforms; F.tex.value = rtScene.texture; F.tDepth.value = D; F.projInv.value.copy(camera.projectionMatrixInverse); F.proj.value.copy(camera.projectionMatrix); F.texel.value.set(1 / sw, 1 / sh); F.camW.value.copy(camera.matrixWorld); F.upV.value.set(0, 1, 0).transformDirection(camera.matrixWorldInverse); F.wY.value = P.ssr.water; F.clock.value = (typeof performance !== 'undefined' ? performance.now() / 1000 : 0) % 1000; F.k.value = P.ssr.strength; F.room.value.fromArray(P.ssr.room); F.rip.value = P.ssr.ripple * P.ssr.strength; F.flr.value.fromArray(P.ssr.floor); pass(renderer, M.ssr, rtF); }
    // depth of field source: the scene at quarter size, blurred. The bright pass reads the same small copy.
    if (dofOn) { M.down.uniforms.tex.value = rtScene.texture; M.down.uniforms.px.value.set(1 / sw, 1 / sh); pass(renderer, M.down, rtD1); }
    if (bloomOn) {
      // bloom, streak and light shafts from the bright pass
      var bm = dofOn ? M.bright : M.brightBox; bm.uniforms.tex.value = dofOn ? rtD1.texture : rtScene.texture; bm.uniforms.th.value = P.threshold * (P.sceneHdr ? 1 : 0.85); bm.uniforms.px.value.set(1 / sw, 1 / sh); pass(renderer, bm, rtA);
      if (raysOn) { M.rays.uniforms.tex.value = rtA.texture; M.rays.uniforms.light.value.set(lv.x * 0.5 + 0.5, lv.y * 0.5 + 0.5); M.rays.uniforms.k.value = 1; pass(renderer, M.rays, rtR); rk = P.raysStrength * (1 - Math.max(0, Math.max(Math.abs(lv.x), Math.abs(lv.y)) - 1) / 0.6); }
      blurHV(renderer, rtA, rtB, 1, 1);
      // the wide glow: the blurred quarter copy, blurred again at an eighth
      M.blur.uniforms.tex.value = rtA.texture; M.blur.uniforms.dir.value.set(1.6 / rtC.width, 0); pass(renderer, M.blur, rtD);
      M.blur.uniforms.tex.value = rtD.texture; M.blur.uniforms.dir.value.set(0, 1.6 / rtC.height); pass(renderer, M.blur, rtC);
      // the lens streak: the same eighth-size copy smeared sideways
      if (streakOn) { M.blur.uniforms.tex.value = rtD.texture; M.blur.uniforms.dir.value.set(3.6 / rtS.width, 0); pass(renderer, M.blur, rtS); }
    }
    if (dofOn) blurHV(renderer, rtD1, rtD2, 1.1, 1.1);
    var fx = P.fxaa !== false && !P.sceneSamples;
    P.lastComp = [fx, aoOn, bloomOn, streakOn, dofOn];
    var cm = comp((fx ? 'FXAA ' : '') + (P.paint > 0.01 ? 'PAINT ' : '') + (aoOn ? 'AO ' : '') + (ssrOn ? 'SSR ' : '') + (dofOn ? 'DOF ' : '') + (bloomOn ? 'BLOOM ' : '') + (bloomOn && P.raysScale !== 0 ? 'RAYS ' : '') + (streakOn ? 'STREAK ' : '') + (P.grain > 0 ? 'GRAIN ' : '') + (P.debug ? 'DEBUG' : ''));
    C.tex.value = rtScene.texture; C.glow.value = rtA.texture; C.glow2.value = rtC.texture; C.rays.value = rtR.texture; C.streak.value = rtS.texture; C.ao.value = rtAO.texture; C.refl.value = rtF.texture; C.dofT.value = rtD1.texture; C.tDepth.value = D;
    C.texel.value.set(1 / sw, 1 / sh); C.k.value = P.strength; C.aoK.value = aoOn ? P.ao.strength : 0; C.raysK.value = rk; C.streakK.value = P.streak; C.dofK.value = dofOn ? P.dof.amount : 0; C.focus.value = P.dof.focus; C.range.value = P.dof.range;
    C.expo.value = P.exposure; C.underK.value = P.under; C.causK.value = P.caustics; C.uwD.value = P.underReach; C.uwCol.value.fromArray(P.underColor); C.camW.value.copy(camera.matrixWorld); C.clock.value = (typeof performance !== 'undefined' ? performance.now() / 1000 : 0) % 1000;
    C.dbg.value = P.debug || 0; C.paint.value = P.paint; C.grain.value = P.grain; C.vig.value = P.vignette; C.time.value = P.time;
    var g = P.grade; C.lift.value.fromArray(g.lift); C.gam.value.fromArray(g.gamma); C.gain.value.fromArray(g.gain); C.shT.value.fromArray(g.shadows); C.hiT.value.fromArray(g.highlights); C.sat.value = g.sat; C.con.value = g.contrast;
    pass(renderer, cm, null); lastPass = nPass;
  };
  // looks: the ballroom is warm gold oil paint; the sinking goes cold teal with red where the emergency lamps burn
  P.LOOKS = {
    gold: { lift: [0.018, 0.01, 0.004], gamma: [1.02, 1, 0.97], gain: [1.05, 1.0, 0.92], shadows: [0.03, 0.02, 0.035], highlights: [0.08, 0.05, 0.0], sat: 1.08, contrast: 1.08 },
    sink: { lift: [0.003, 0.006, 0.008], gamma: [0.99, 1.0, 1.01], gain: [1.02, 1.01, 1.0], shadows: [0.0, 0.018, 0.026], highlights: [0.07, 0.04, 0.005], sat: 1.02, contrast: 1.16 },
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
    var mv2 = new T.Vector2(); rt.texture.generateMipmaps = false; this.texture = rt.texture; this.matrix = new T.Matrix4(); this.scale = opt.scale || 0.5; this.enabled = true;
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
      var v = renderer.getDrawingBufferSize(mv2), sw = Math.max(1, v.x * self.scale | 0), shh = Math.max(1, v.y * self.scale | 0); if (rt.width !== sw || rt.height !== shh) rt.setSize(sw, shh);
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
    if (/Radeon(\(TM\)|™)?\s*(\d{3}M?\s*)?Graphics|Vega (?!56|64)\d+\b|GeForce (MX|GT )/i.test(gpu)) return 2; // graphics built into the processor, or a small laptop chip: the makers' names alone put these on Ultra
    if (/NVIDIA|GeForce|RTX|Radeon|AMD|Apple M\d/i.test(gpu)) return 3;
    if (/Apple|Intel|Iris|UHD|Mali|Adreno/i.test(gpu)) return 2;
    return 2;
  };
  G.maxFor = function () { return G.isMobile() ? 2 : 3; };
  // h: { renderer, setPixelRatio(pr), mirror?, lamps?: [lights that can be switched off on Low], onShadows?(on) }
  G.init = function (h) {
    // checking every shader for errors as it links stalls the frame it is first used in; only when asked (#debug)
    try { h.renderer.debug.checkShaderErrors = /[#&]debug/.test(location.hash); } catch (e) {}
    if (G.perfOn()) setTimeout(function () { G.perfShow(true); }, 0);
    G.h = h; G.choice = lsGet('nh.gfx') || 'auto'; if (/[#&]hq/.test(location.hash)) G.choice = '3';
    var learned = lsGet('nh.gfxLearned');
    var t = G.choice !== 'auto' ? +G.choice : (learned != null ? +learned : G.guess(h.renderer));
    G.apply(Math.max(0, Math.min(3, t))); G.t0 = performance.now();
    return G.tier;
  };
  G.apply = function (t) {
    var h = G.h; if (!h) return; G.tier = t; var dpr = window.devicePixelRatio || 1, mob = G.isMobile();
    var pr = [mob ? 0.8 : 1, mob ? 1.2 : 1.25, mob ? 2 : 1.75, mob ? 2.6 : 2][t]; // (a phone's screen has three pixels to the point: at 1.5 High was soft whatever else it drew)
    // a ceiling on how many pixels a tier may draw, whatever the screen: a tablet or a 4K monitor is not asked for four times a phone's work
    var cw = 0, ch = 0; try { var el = h.renderer.domElement; cw = el.clientWidth || window.innerWidth; ch = el.clientHeight || window.innerHeight; } catch (e) {}
    G.pixelCap = (mob ? [0.6, 1.0, 1.9, 3.0] : [2.1, 2.6, 4.2, 8.3])[t] * 1e6; if (cw > 0 && ch > 0) pr = Math.min(pr, Math.sqrt(G.pixelCap / (cw * ch)));
    h.setPixelRatio(Math.min(dpr, pr));
    // Low: no post stack. Medium: bloom + one composite. High: + AO, focus, shafts, streak. Ultra: + paint and 4x MSAA.
    P.setQuality([0, 2, 3, 4][t]);
    if (h.mirror) h.mirror.enabled = t >= 3 && !P.ssr.on; // the planar mirror draws the whole scene a second time: Ultra only. Below that the water fakes its reflections.
    var sh = t >= 2; if (h.renderer.shadowMap.enabled !== sh) { h.renderer.shadowMap.enabled = sh; if (h.scene) h.scene.traverse(function (o) { if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; }); }); if (h.onShadows) h.onShadows(sh); }
    // Low: every other lamp keeps its glowing bulb but loses its light (each light costs every pixel it touches)
    if (h.lamps) h.lamps.forEach(function (l, i) { l.visible = t >= 1 || i % 2 === 0; });
    G.lowN = G.highN = 0;
    if (G.onChange) G.onChange(t);
  };
  G.set = function (choice) { G.cap = null; G.choice = String(choice); lsSet('nh.gfx', G.choice); if (G.choice !== 'auto') G.apply(+G.choice); else { var l = lsGet('nh.gfxLearned'); G.apply(l != null ? +l : G.guess(G.h.renderer)); } G.settled = false; };
  G.label = function () { return (G.choice === 'auto' ? 'Auto (' + G.names[G.tier] + ')' : G.names[G.tier]); };
  // call once a frame; adjusts only in Auto
  G.tick = function (now) {
    // for the fast step down below (G.fast, set by a page before init): count the frames of this window that were slow, and start the window again after a pause
    var gap = now - (G.last || now); G.last = now; if (gap > 50) G.slowF = (G.slowF || 0) + 1; if (G.fast && gap > 1000) { G.n = 0; G.slowF = 0; G.t0 = now; return; }
    G.n++; if (now - G.t0 < 2500) return; var fps = G.n * 1000 / (now - G.t0), slowF = G.slowF || 0, nF = G.n; G.n = 0; G.slowF = 0; G.t0 = now; G.fps = fps; G.wins = (G.wins || 0) + 1;
    if (G.choice !== 'auto' || document.hidden) return;
    // A frame rate far below playable is not worth a second look, or one tier at a time: after ONE window under 20 fps
    // (most of its frames slow, so not a single stall; never the first window, which holds the shader compiles) go straight
    // to Low, and never climb back to the tier that did this (G.cap), so it cannot swing up and down.
    if (G.fast && fps < 20 && G.tier > 0 && G.wins > 1 && slowF >= nF * 0.6) { G.cap = Math.max(0, G.tier - 1); G.apply(0); lsSet('nh.gfxLearned', '0'); return; }
    if (fps < 30) { G.lowN++; G.highN = 0; } else if (fps > 57) { G.highN++; G.lowN = 0; } else { G.lowN = 0; G.highN = 0; G.settled = true; }
    if (G.lowN >= 2 && G.tier > 0) { G.apply(G.tier - 1); lsSet('nh.gfxLearned', String(G.tier)); }
    else if (G.highN >= 4 && G.tier < Math.min(G.maxFor(), G.cap == null ? 9 : G.cap) && !G.settled) { G.apply(G.tier + 1); lsSet('nh.gfxLearned', String(G.tier)); }
  };
  // ================= PERFORMANCE READOUT =================
  // A small on-screen meter (Options > "Show performance", or #perf in the address): frames per second, the slowest frame
  // of the last second, stalls since the start, the graphics tier and resolution in use, and the graphics chip. Tap it to copy.
  G.perfOn = function () { return lsGet('nh.perf') === '1' || /[#&]perf/.test(location.hash); };
  G.perfShow = function (on) {
    lsSet('nh.perf', on ? '1' : '0'); var el = document.getElementById('nhPerf');
    if (!on) { if (el) el.remove(); return; } if (el) return;
    el = document.createElement('div'); el.id = 'nhPerf';
    el.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99999;font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#cfe;background:rgba(0,0,0,.72);padding:5px 7px;border-radius:5px;white-space:pre;pointer-events:auto;max-width:96vw;overflow:hidden';
    document.body.appendChild(el);
    var last = 0, n = 0, worst = 0, t0 = 0, stalls = 0, since = performance.now(), txt = '';
    el.addEventListener('click', function () { try { navigator.clipboard.writeText(txt); el.style.color = '#fe8'; setTimeout(function () { el.style.color = '#cfe'; }, 500); } catch (e) {} });
    var loop = function (now) {
      if (!el.isConnected) return; requestAnimationFrame(loop);
      if (last) { var ms = now - last; n++; if (ms > worst) worst = ms; if (ms > 120 && !document.hidden) stalls++; }
      last = now; if (!t0) t0 = now; if (now - t0 < 1000) return;
      var fps = n * 1000 / (now - t0), r = G.h && G.h.renderer, w = 0, h = 0, calls = 0, tris = 0, gv = root.__gov && root.__gov.state ? root.__gov.state() : null;
      try { w = r.domElement.width; h = r.domElement.height; calls = r.info.render.calls; tris = r.info.render.triangles; } catch (e) {}
      txt = fps.toFixed(0) + ' fps  worst ' + worst.toFixed(0) + ' ms  stalls ' + stalls + ' in ' + ((now - since) / 1000).toFixed(0) + ' s\n' +
        G.label() + '  ' + w + 'x' + h + (P.scaleNow && P.scaleNow < 1 ? ' x' + P.scaleNow.toFixed(2) : '') + '  post ' + (P.enabled === false ? 'off' : P.quality) + (gv ? '  gov ' + (gv.on ? 'step ' + gv.trim : 'off') : '') + '\n' +
        'last pass ' + calls + ' draws ' + Math.round(tris / 1000) + 'k tris  ' + (r ? r.info.programs.length : 0) + ' shaders\n' + (G.info || '').slice(0, 60) + (G.isMobile() ? '  (mobile)' : '');
      el.textContent = txt; n = 0; worst = 0; t0 = now;
    };
    requestAnimationFrame(loop);
  };
  root.NH_GFX = G;
  root.NH_POST = P; root.NH_BLOOM = P;
})(typeof window !== 'undefined' ? window : this);
