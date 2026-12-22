/*
  New Horizon character builder, shared by the opening and the flood test.
  NH_PEOPLE.make(look, scale) -> parts { root, fig, legL, legR, kneeL, kneeR, armL, armR, elbowL, elbowR, head, face, ring, blink }
  NH_PEOPLE.express(parts, kind, dt)   kind: calm | worried | fear | relief | smile | laugh
  NH_PEOPLE.bend(parts, walk, phase, opts)   knees and elbows follow the walk; opts.sit, opts.swim
  look: cloth, skin, hair, pants, style (coat | gown | work | suit), hairStyle (short | bun | long | curly | wavy | bald | crop),
        accent (shawl/blanket colour), blanket, bag, child, beard, eye
*/
(function (root) {
  var T = root.THREE;
  var cache = {};
  function canvasTex(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; return t; }
  var TEX = typeof document === 'undefined' ? {} : {
    fabric: canvasTex(128, 128, function (x, w, h) {
      var img = x.createImageData(w, h);
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
        var weave = ((i + j) % 4 < 2 ? 6 : -6) + ((i - j + 128) % 6 < 3 ? 4 : -4), fold = Math.sin(i / w * Math.PI * 6 + Math.sin(j / 19) * 0.8) * 16, n = (Math.random() - 0.5) * 14;
        var v = Math.max(0, Math.min(255, 222 + weave + fold + n)), k = (i + j * w) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 255;
      }
      x.putImageData(img, 0, 0);
    }),
    hair: canvasTex(64, 128, function (x, w, h) {
      x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 90; i++) { var xx = Math.random() * w, l = 30 + Math.random() * 90; x.strokeStyle = 'rgba(' + (Math.random() < 0.5 ? '255,255,255' : '40,40,40') + ',' + (0.15 + Math.random() * 0.25) + ')'; x.lineWidth = 1 + Math.random(); x.beginPath(); x.moveTo(xx, Math.random() * h); x.bezierCurveTo(xx + 4, 40, xx - 4, 80, xx + (Math.random() - 0.5) * 8, Math.random() * h + l); x.stroke(); }
    })
  };
  // normal maps so fabric weave, folds and hair strands catch the light
  function normalFrom(tex, k) {
    if (!tex || !tex.image) return null; var c = tex.image, w = c.width, h = c.height, src = c.getContext('2d').getImageData(0, 0, w, h).data;
    var out = document.createElement('canvas'); out.width = w; out.height = h; var o2 = out.getContext('2d'), img = o2.createImageData(w, h);
    function H(x, y) { x = (x + w) % w; y = (y + h) % h; return src[(x + y * w) * 4] / 255; }
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var dx = (H(x - 1, y) - H(x + 1, y)) * k, dy = (H(x, y - 1) - H(x, y + 1)) * k, l = Math.hypot(dx, dy, 1), i = (x + y * w) * 4; img.data[i] = (dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255; }
    o2.putImageData(img, 0, 0); var t = new T.CanvasTexture(out); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  if (typeof document !== 'undefined') {
    // tailored wool: twill weave, a long drape, side seams with stitching, and creases bunched at both ends where joints bend
    TEX.fabric = canvasTex(256, 256, function (x, w, h) {
      var img = x.createImageData(w, h);
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
        var u = i / w, v = j / h, weave = ((i + j) % 4 < 2 ? 5 : -5) + ((i - j + 256) % 6 < 3 ? 3 : -3);
        var drape = Math.sin(u * Math.PI * 10 + Math.sin(v * 7 + u * 3) * 1.1) * 10 * (0.4 + 0.6 * v);
        var ends = Math.max(0, 1 - v / 0.13) + Math.max(0, (v - 0.87) / 0.13), crease = Math.sin(v * 150 + Math.sin(u * 40) * 2.5) * 16 * ends;
        var seam = 0, du = Math.min(Math.abs(u - 0.25), Math.abs(u - 0.75)); if (du < 0.006) seam = -40; else if (du < 0.013) seam = (j % 6 < 3 ? -16 : 6);
        var val = Math.max(0, Math.min(255, 220 + weave + drape + crease + seam + (Math.random() - 0.5) * 10)), k = (i + j * w) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = val; img.data[k + 3] = 255;
      }
      x.putImageData(img, 0, 0);
    });
    // silk gowns: soft pleats that fan out toward the hem, a band of lace at the hem and the waist
    TEX.gown = canvasTex(256, 256, function (x, w, h) {
      var img = x.createImageData(w, h);
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
        var u = i / w, v = j / h, pleat = Math.sin(u * Math.PI * 28) * 14 + Math.sin(u * Math.PI * 9 + v * 2) * 8, val = 214 + pleat + (Math.random() - 0.5) * 6;
        var band = Math.min(v, 1 - v); if (band < 0.09) { var lc = Math.sin(i * 0.8) * Math.sin(j * 0.8), ring = Math.abs(Math.sin(i * 0.25) + Math.sin(j * 0.5)); val = 228 + (lc > 0.45 ? 26 : -10) + (ring < 0.15 ? 20 : 0); if (band > 0.08) val = 170; }
        var k = (i + j * w) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.max(0, Math.min(255, val)); img.data[k + 3] = 255;
      }
      x.putImageData(img, 0, 0);
    });
    // skin: fine pores and a little unevenness, only in the normals
    TEX.skin = canvasTex(128, 128, function (x, w, h) { var img = x.createImageData(w, h); for (var i = 0; i < w * h; i++) { var v = 200 + (Math.random() - 0.5) * 60; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; } x.putImageData(img, 0, 0); x.globalAlpha = 0.5; x.filter = 'blur(0.6px)'; x.drawImage(x.canvas, 0, 0); });
  }
  if (TEX.fabric) { TEX.fabricN = normalFrom(TEX.fabric, 3.5); TEX.hairN = normalFrom(TEX.hair, 2.5); TEX.gownN = normalFrom(TEX.gown, 3); TEX.skinN = normalFrom(TEX.skin, 1.2); if (TEX.skinN) TEX.skinN.repeat.set(4, 4); }
  var LASH = new T.BoxGeometry(0.03, 0.003, 0.006), LASHM = new T.MeshBasicMaterial({ color: 0x140C08 }), FLINE = new T.BoxGeometry(0.05, 0.0025, 0.003), TEAR = new T.CapsuleGeometry(0.0035, 0.01, 3, 6);
  function mat(c, o) { var k = c + JSON.stringify(o || {}); if (!cache[k]) cache[k] = new T.MeshLambertMaterial(Object.assign({ color: c }, o || {})); return cache[k]; }
  function interp(pts, k) { var out = []; for (var i = 0; i < pts.length - 1; i++) for (var j = 0; j < k; j++) { var u = j / k; out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]); } out.push(pts[pts.length - 1]); return out; }
  function lathe(pts, seg) { return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 14); }
  function limb(pts, seg) { var a = [[0.0005, pts[0][1] + 0.02]].concat(pts.map(function (p) { return [p[0], p[1]]; })).concat([[0.0005, pts[pts.length - 1][1] - 0.02]]); return new T.LatheGeometry(a.reverse().map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 16); }
  var LIMB = {
    thigh: limb([[0.06, 0.03], [0.079, 0.0], [0.08, -0.06], [0.074, -0.15], [0.064, -0.24], [0.057, -0.3], [0.05, -0.33]]),
    shin: limb([[0.05, 0.035], [0.057, 0.0], [0.063, -0.07], [0.061, -0.12], [0.05, -0.2], [0.039, -0.27], [0.035, -0.3]]),
    upper: limb([[0.04, 0.045], [0.054, 0.015], [0.053, -0.05], [0.048, -0.15], [0.042, -0.23], [0.04, -0.27]]),
    fore: limb([[0.036, 0.03], [0.041, 0.0], [0.044, -0.06], [0.04, -0.13], [0.032, -0.2], [0.029, -0.235]])
  };
  var G = {
    thigh: new T.CapsuleGeometry(0.074, 0.21, 6, 14), shin: new T.CapsuleGeometry(0.058, 0.22, 6, 14), knee: new T.SphereGeometry(0.06, 12, 10), trap: new T.SphereGeometry(0.1, 16, 10), shoe: new T.CapsuleGeometry(0.042, 0.1, 4, 8),
    upper: new T.CapsuleGeometry(0.047, 0.185, 6, 14), fore: new T.CapsuleGeometry(0.038, 0.175, 6, 14), elbowJ: new T.SphereGeometry(0.046, 12, 10), cuff: new T.TorusGeometry(0.042, 0.009, 6, 14),
    palm: new T.SphereGeometry(0.036, 10, 8), thumb: new T.CapsuleGeometry(0.012, 0.03, 3, 6),
    joint: new T.SphereGeometry(0.058, 12, 10), pelvis: new T.CylinderGeometry(0.12, 0.13, 0.12, 16), neck: new T.CylinderGeometry(0.042, 0.05, 0.1, 12),
    head: lathe([[0.001, -0.12], [0.028, -0.117], [0.052, -0.106], [0.07, -0.086], [0.082, -0.058], [0.093, -0.026], [0.1, 0.004], [0.101, 0.035], [0.103, 0.062], [0.096, 0.094], [0.078, 0.122], [0.045, 0.139], [0.001, 0.144]], 32),
    cheekbone: new T.SphereGeometry(0.03, 10, 8), browRidge: new T.CapsuleGeometry(0.012, 0.07, 3, 8),
    ear: new T.SphereGeometry(0.024, 10, 8), nose: new T.CapsuleGeometry(0.0125, 0.03, 4, 8), noseTip: new T.SphereGeometry(0.017, 10, 8), nostril: new T.SphereGeometry(0.008, 6, 4),
    white: new T.SphereGeometry(0.0175, 14, 10), iris: new T.SphereGeometry(0.0108, 12, 8), pupil: new T.SphereGeometry(0.005, 8, 6), glint: new T.SphereGeometry(0.0022, 6, 4),
    lid: new T.SphereGeometry(0.0195, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), lowerLid: new T.SphereGeometry(0.0192, 14, 6, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38),
    brow: new T.TorusGeometry(0.026, 0.0042, 6, 14, Math.PI * 0.72), lipArc: new T.TorusGeometry(0.019, 0.0058, 8, 16, Math.PI),
    lipU: new T.CapsuleGeometry(0.005, 0.028, 4, 8), mouthIn: new T.CircleGeometry(0.016, 16), cheek: new T.CircleGeometry(0.02, 12),
    cap: new T.SphereGeometry(0.118, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), capShort: new T.SphereGeometry(0.115, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    fringe: new T.CapsuleGeometry(0.02, 0.1, 3, 8),
    bun: new T.SphereGeometry(0.056, 12, 10), curl: new T.SphereGeometry(0.038, 10, 8), strand: new T.CapsuleGeometry(0.028, 0.18, 4, 8),
    longBack: new T.LatheGeometry([[0.001, -0.24], [0.06, -0.22], [0.095, -0.1], [0.112, 0.02], [0.1, 0.08], [0.001, 0.1]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 18, Math.PI * 0.42, Math.PI * 1.16),
    beard: new T.SphereGeometry(0.08, 16, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
    gown: lathe(interp([[0.118, 0.8], [0.15, 0.68], [0.21, 0.46], [0.28, 0.22], [0.335, 0.015]], 4), 40),
    coatTail: lathe(interp([[0.128, 0.79], [0.152, 0.7], [0.182, 0.55], [0.205, 0.41]], 3), 28), lapel: new T.BoxGeometry(0.03, 0.17, 0.012),
    sash: new T.TorusGeometry(0.12, 0.017, 6, 24), belt: new T.TorusGeometry(0.121, 0.013, 6, 24), buckle: new T.BoxGeometry(0.03, 0.022, 0.01),
    shawl: lathe(interp([[0.07, 1.1], [0.15, 1.07], [0.21, 0.98], [0.23, 0.9]], 3), 28), blanket: lathe(interp([[0.06, 1.12], [0.17, 1.08], [0.25, 0.92], [0.27, 0.62]], 3), 28),
    pack: new T.BoxGeometry(0.2, 0.25, 0.1), strap: new T.BoxGeometry(0.025, 0.26, 0.012), button: new T.SphereGeometry(0.009, 6, 4), tie: new T.BoxGeometry(0.028, 0.14, 0.01),
    ring: new T.RingGeometry(0.3, 0.38, 28),
    hatBand: new T.CylinderGeometry(0.115, 0.118, 0.04, 20), brimFront: new T.BoxGeometry(0.11, 0.01, 0.07), beret: new T.CylinderGeometry(0.13, 0.12, 0.035, 20),
    capTall: new T.CylinderGeometry(0.11, 0.112, 0.065, 20), toque: new T.CylinderGeometry(0.1, 0.095, 0.15, 16), puff: new T.SphereGeometry(0.11, 12, 8),
    brimWide: new T.CylinderGeometry(0.2, 0.2, 0.012, 24), crown: new T.CylinderGeometry(0.095, 0.105, 0.075, 18), veil: new T.CylinderGeometry(0.19, 0.2, 0.2, 20, 1, true),
    wrap: new T.SphereGeometry(0.122, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), knot: new T.SphereGeometry(0.04, 8, 6), nurse: new T.BoxGeometry(0.11, 0.035, 0.07),
    beanie: new T.SphereGeometry(0.12, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), bowl: new T.SphereGeometry(0.11, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    pearls: new T.TorusGeometry(0.07, 0.011, 8, 28), stud: new T.SphereGeometry(0.009, 8, 6), brooch: new T.SphereGeometry(0.014, 8, 6), medal: new T.CylinderGeometry(0.018, 0.018, 0.006, 12),
    lens: new T.TorusGeometry(0.022, 0.004, 6, 16), bridge: new T.BoxGeometry(0.025, 0.004, 0.004), apron: new T.BoxGeometry(0.22, 0.38, 0.012), pouch: new T.BoxGeometry(0.06, 0.07, 0.04),
    band: new T.TorusGeometry(0.108, 0.008, 6, 24), cup: new T.CylinderGeometry(0.03, 0.03, 0.025, 12), goggle: new T.CylinderGeometry(0.022, 0.022, 0.02, 12),
    satchel: new T.BoxGeometry(0.15, 0.12, 0.05), steth: new T.TorusGeometry(0.075, 0.006, 6, 20, Math.PI * 1.3), epaul: new T.BoxGeometry(0.08, 0.02, 0.06),
    iris: new T.CircleGeometry(0.0106, 28), crease: new T.RingGeometry(0.0205, 0.0235, 18, 1, Math.PI * 0.15, Math.PI * 0.7), fingers: new T.CapsuleGeometry(0.017, 0.045, 4, 8), collarPt: new T.BoxGeometry(0.045, 0.032, 0.008), flap: new T.BoxGeometry(0.07, 0.022, 0.012), neckline: new T.CircleGeometry(0.055, 3), puff: new T.SphereGeometry(0.066, 12, 10), crease2: new T.BoxGeometry(0.005, 0.2, 0.004),
    neckScarf: new T.TorusGeometry(0.058, 0.026, 8, 18), collar: new T.TorusGeometry(0.048, 0.01, 6, 18), sling: new T.BoxGeometry(0.07, 0.05, 0.2), belly: new T.SphereGeometry(0.12, 16, 12)
  };
  var GAITS = { normal: { stride: 1, arm: 0.8, bob: 1, lean: 0, rate: 1 }, brisk: { stride: 1.1, arm: 1, bob: 1, lean: 0.05, rate: 1.15 }, heavy: { stride: 0.85, arm: 0.6, bob: 1.5, lean: 0.04, rate: 0.88 },
    shuffle: { stride: 0.5, arm: 0.3, bob: 0.5, lean: 0.12, rate: 0.8 }, light: { stride: 1, arm: 0.9, bob: 1.3, lean: -0.02, rate: 1.2 }, proud: { stride: 0.9, arm: 0.45, bob: 0.7, lean: -0.07, rate: 0.95 },
    nervous: { stride: 0.9, arm: 1.25, bob: 1.1, lean: 0.09, rate: 1.3 } };
  function ripple(geo, top, amt, n) { var p = geo.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), k = Math.max(0, (top - y)) * amt; if (r < 0.01) continue; var nr = r + Math.sin(a * n) * k; p.setXYZ(i, x / r * nr, y, z / r * nr); } geo.computeVertexNormals(); }
  G.tails = new T.LatheGeometry(interp([[0.13, 0.79], [0.155, 0.7], [0.17, 0.56], [0.172, 0.42], [0.16, 0.3]], 3).map(function (q) { return new T.Vector2(q[0], q[1]); }), 16, Math.PI * 0.62, Math.PI * 0.76);
  G.gownTrain = (function () { var gg = G.gown.clone(), pp = gg.attributes.position; for (var i = 0; i < pp.count; i++) { var x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), r = Math.hypot(x, z) || 1, back = Math.max(0, -z / r), k = Math.max(0, (0.32 - y) / 0.3); pp.setZ(i, z - back * back * k * 0.42); pp.setY(i, Math.max(0.012, y - back * k * 0.02)); } gg.computeVertexNormals(); return gg; })();
  ripple(G.gown, 0.8, 0.045, 11); ripple(G.gownTrain, 0.8, 0.045, 11); ripple(G.coatTail, 0.79, 0.04, 9); ripple(G.blanket, 1.1, 0.035, 8);
  function painterly(mm) {
    mm.onBeforeCompile = function (sh) {
      sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  { vec3 nN = normalize(vNormal); float fr = pow(1.0 - clamp(abs(dot(nN, normalize(vViewPosition))), 0.0, 1.0), 2.4); gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(1.08, 0.98, 0.9) + vec3(0.16, 0.11, 0.07), fr * 0.55); }');
    };
    mm.customProgramCacheKey = function () { return 'nh-painterly'; };
    return mm;
  }
  function skinMat(c) {
    var k = 'skin' + c; if (cache[k]) return cache[k];
    var mm = new T.MeshStandardMaterial({ color: c, roughness: 0.52, metalness: 0, emissive: shade(c, 0.09), envMapIntensity: 0.35 }); if (TEX.skinN) { mm.normalMap = TEX.skinN; mm.normalScale = new T.Vector2(0.22, 0.22); }
    mm.onBeforeCompile = function (sh) {
      sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  { vec3 nN = normalize(vNormal); float ndv = clamp(abs(dot(nN, normalize(vViewPosition))), 0.0, 1.0); float fr = pow(1.0 - ndv, 2.2); gl_FragColor.rgb += vec3(0.22, 0.07, 0.04) * fr * 0.55 + vec3(0.05, 0.015, 0.01) * (1.0 - ndv); gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(1.05, 0.97, 0.93), 0.5); }');
    };
    mm.customProgramCacheKey = function () { return 'nh-skin'; };
    return cache[k] = mm;
  }
  function faceSkin(c, kind) {
    var k = 'face' + c + kind; if (cache[k]) return cache[k]; var base = skinMat(c), mm = base.clone(); mm.map = facePaint(kind); mm.onBeforeCompile = base.onBeforeCompile; mm.customProgramCacheKey = base.customProgramCacheKey;
    if (mm.map) mm.map.wrapS = T.ClampToEdgeWrapping; return cache[k] = mm;
  }
  function hairMat(c, lift) {
    var k = 'hairm' + c + (lift || 1); if (cache[k]) return cache[k];
    var mm = new T.MeshStandardMaterial({ color: shade(c, lift || 1), roughness: 0.55, metalness: 0.02, side: T.DoubleSide }); if (TEX.hair) { mm.map = TEX.hair; if (TEX.hairN) { mm.normalMap = TEX.hairN; mm.normalScale = new T.Vector2(0.9, 0.9); } }
    mm.onBeforeCompile = function (sh) {
      sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  { vec3 nN = normalize(vNormal); float ndv = abs(dot(nN, normalize(vViewPosition))); float band = pow(max(0.0, 1.0 - abs(ndv - 0.42) * 3.2), 3.0) * smoothstep(-0.2, 0.6, nN.y); gl_FragColor.rgb += mix(gl_FragColor.rgb * 1.6, vec3(0.32, 0.26, 0.2), 0.45) * band * 0.55; float rim = pow(1.0 - ndv, 3.0); gl_FragColor.rgb += vec3(0.12, 0.09, 0.06) * rim * 0.6; }');
    };
    mm.customProgramCacheKey = function () { return 'nh-hair'; };
    return cache[k] = mm;
  }
  function smat(c, o, tex) { var k = 's' + c + JSON.stringify(o || {}) + (tex || ''); if (!cache[k]) { var mm = painterly(new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.82, metalness: 0 }, o || {}))); if (tex && TEX[tex]) { mm.map = TEX[tex]; if (TEX[tex + 'N']) { mm.normalMap = TEX[tex + 'N']; mm.normalScale = new T.Vector2(0.7, 0.7); } } cache[k] = mm; } return cache[k]; }
  var EYEW = new T.MeshBasicMaterial({ color: 0xEEE8DE }), PUP = new T.MeshBasicMaterial({ color: 0x0A0806 }), GLINT = new T.MeshBasicMaterial({ color: 0xFFFFFF }), MOUTH = new T.MeshBasicMaterial({ color: 0x2A0E0C, side: T.DoubleSide });
  function shade(c, k) { var col = new T.Color(c); col.multiplyScalar(k); return col.getHex(); }
  var HEADS = {};
  function headGeo(fem, child, F) {
    F = F || {}; var key = (fem ? 'f' : 'm') + (child ? 'c' : '') + JSON.stringify(F); if (HEADS[key]) return HEADS[key]; var fv = function (k) { return F[k] || 0; }, eg = 0.034 + 0.003 * fv('eyeGap');
    // a finer head (3x the rings, 64 around) so the sculpt below has the vertices to show a nose, lips and a jaw
    var prof = [[0.001, -0.12], [0.028, -0.117], [0.052, -0.106], [0.07, -0.086], [0.082, -0.058], [0.093, -0.026], [0.1, 0.004], [0.101, 0.035], [0.103, 0.062], [0.096, 0.094], [0.078, 0.122], [0.045, 0.139], [0.001, 0.144]];
    var geo = lathe(interp(prof, 3), 64), p = geo.attributes.position, male = !fem && !child;
    function gs(x, y, cx, cy, r) { var dx = x - cx, dy = y - cy; return Math.exp(-(dx * dx + dy * dy) / (2 * r * r)); }
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i), front = Math.max(0, Math.min(1, z / 0.06));
      if (y < -0.02) { var k = Math.min(1, (-0.02 - y) / 0.1); x *= 1 - (child ? 0.12 : (fem ? 0.24 : 0.18)) * k; if (z < 0) z *= 1 - 0.28 * k; }
      if (y > 0 && Math.abs(x) > 0.07) x *= 0.97;
      if (z < 0 && y > -0.02) z *= 1.04;
      if (front > 0) {
        z -= 0.0095 * front * (gs(x, y, -eg, 0.012, 0.0135) + gs(x, y, eg, 0.012, 0.0135));          // eye sockets
        z += (fem || child ? 0.002 : 0.005) * (1 + 0.5 * fv('brow')) * front * gs(0, y, 0, 0.04, 0.008) * (Math.abs(x) < 0.065 ? 1 : 0); // brow ridge
        z += 0.0045 * (1 + 0.45 * fv('bridge')) * front * gs(x, y, 0, 0.02, 0.009);                                                      // bridge of the nose
        z += 0.006 * front * gs(x, y, 0, -0.062, 0.022);                                                     // the mouth sits forward
        z += 0.008 * (1 + 0.5 * fv('chin')) * front * gs(x, y, 0, -0.108, 0.017); y -= 0.004 * (1 + 0.6 * fv('chin')) * front * gs(x, y, 0, -0.108, 0.017);    // chin
        var cb = (fem ? 0.007 : 0.005) * (1 + 0.6 * fv('cheek')) * front; x += cb * (gs(x, y, 0.06, -0.008, 0.016) - gs(x, y, -0.06, -0.008, 0.016)); // cheekbones
        // the nose: a ridge from the bridge to a rounded tip, wider toward the bottom, with the wings of the nostrils
        if (y < 0.026 && y > -0.05) { var u = (0.026 - y) / 0.064, nh = (child ? 0.7 : 1) * (u < 0.78 ? 0.005 + 0.019 * Math.pow(u / 0.78, 1.3) : 0.024 * Math.max(0, 1 - (u - 0.78) / 0.22 * 1.15)), nw = (0.0065 + 0.0065 * u) * (1 + 0.3 * fv('noseW')); nh *= 1 + 0.35 * fv('noseL');
          z += nh * front * Math.exp(-x * x / (2 * nw * nw)); }
        z += 0.0055 * front * (gs(x, y, 0.0145, -0.031, 0.0062) + gs(x, y, -0.0145, -0.031, 0.0062));            // nostril wings
        z -= 0.0016 * front * gs(x * 2.2, y, 0, -0.046, 0.0055); z += 0.0009 * front * (gs(x, y, 0.0055, -0.046, 0.003) + gs(x, y, -0.0055, -0.046, 0.003)); // philtrum
        var lp = 1 + 0.45 * fv('lips'); z += (fem ? 0.0048 : 0.0038) * lp * front * gs(x * 0.42, y, 0, -0.0585, 0.0055); z += (fem ? 0.0055 : 0.0045) * lp * front * gs(x * 0.45, y, 0, -0.0715, 0.0065); // lips
        var nl = function (sd) { var ax = sd * 0.019, ay = -0.034, bx = sd * 0.033, by = -0.07, vx = bx - ax, vy = by - ay, t2 = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))), dx = x - ax - vx * t2, dy = y - ay - vy * t2; return Math.exp(-(dx * dx + dy * dy) / (2 * 0.0035 * 0.0035)); };
        z -= (child ? 0.0006 : 0.0022) * front * (nl(1) + nl(-1));                                         // smile lines
        z -= 0.0018 * front * (gs(x, y, 0.034, -0.012, 0.008) + gs(x, y, -0.034, -0.012, 0.008));              // under the eyes
      }
      if (y < -0.055 && y > -0.11 && Math.abs(x) > 0.035) x *= 1 + ((male ? 0.07 : 0.02) + 0.05 * fv('jaw')) * gs(0, y, 0, -0.085, 0.014);  // the jaw
      if (Math.abs(z) < 0.04 && y > 0.02 && y < 0.08) x *= 1 - 0.035 * gs(0, y, 0, 0.05, 0.016);               // temples
      p.setXYZ(i, x, y, z);
    }
    // face-centred UVs for the painted skin: u round the head (front = 0.5), v up it
    var uv = geo.attributes.uv; for (var ui = 0; ui < p.count; ui++) uv.setXY(ui, 0.5 + Math.atan2(p.getX(ui), p.getZ(ui)) / (Math.PI * 2), (p.getY(ui) + 0.13) / 0.29);
    geo.computeVertexNormals(); HEADS[key] = geo; return geo;
  }
  var IRIS = {};
  function irisTex(c) {
    if (IRIS[c] || typeof document === 'undefined') return IRIS[c];
    var col = new T.Color(c), hx = function (k) { var cc = col.clone().multiplyScalar(k); return 'rgb(' + Math.min(255, cc.r * 255 | 0) + ',' + Math.min(255, cc.g * 255 | 0) + ',' + Math.min(255, cc.b * 255 | 0) + ')'; };
    IRIS[c] = canvasTex(64, 64, function (x, w) {
      var g = x.createRadialGradient(32, 32, 6, 32, 32, 32); g.addColorStop(0, hx(1.6)); g.addColorStop(0.55, hx(1.1)); g.addColorStop(0.85, hx(0.75)); g.addColorStop(1, hx(0.3)); x.fillStyle = g; x.beginPath(); x.arc(32, 32, 32, 0, 6.3); x.fill();
      for (var i = 0; i < 70; i++) { var a = Math.random() * 6.28, r0 = 9 + Math.random() * 4, r1 = 18 + Math.random() * 12; x.strokeStyle = Math.random() < 0.5 ? 'rgba(255,240,200,.18)' : 'rgba(0,0,0,.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(32 + Math.cos(a) * r0, 32 + Math.sin(a) * r0); x.lineTo(32 + Math.cos(a) * r1, 32 + Math.sin(a) * r1); x.stroke(); }
      x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 3; x.beginPath(); x.arc(32, 32, 30.5, 0, 6.3); x.stroke();
      x.fillStyle = '#060404'; x.beginPath(); x.arc(32, 32, 10, 0, 6.3); x.fill();
      x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(39, 24, 3.2, 0, 6.3); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(26, 39, 1.6, 0, 6.3); x.fill();
    });
    return IRIS[c];
  }
  // ---- proportion styles (one is picked for the whole cast), body builds, and a face for every person
  var STYLES = {
    current: { head: 1, neck: 0, shoulder: 1, limb: 1, eye: 1, waist: 1 },
    painted: { head: 0.86, neck: 0.016, shoulder: 1.05, limb: 0.94, eye: 0.92, waist: 0.94 },
    heroic: { head: 0.76, neck: 0.036, shoulder: 1.15, limb: 0.85, eye: 0.88, waist: 0.84 },
    storybook: { head: 1.22, neck: -0.008, shoulder: 0.92, limb: 1.14, eye: 1.32, waist: 1.06 }
  };
  var STYLE = STYLES.painted, STYLE_NAME = 'painted';
  function setStyle(n) { if (STYLES[n]) { STYLE = STYLES[n]; STYLE_NAME = n; } }
  var BUILDS = {
    average: { chest: 1, waist: 1, hip: 1, limb: 1, sh: 1, stoop: 0 },
    slim: { chest: 0.92, waist: 0.86, hip: 0.94, limb: 0.86, sh: 0.95, stoop: 0 },
    broad: { chest: 1.1, waist: 1.0, hip: 1.02, limb: 1.12, sh: 1.1, stoop: 0 },
    heavy: { chest: 1.12, waist: 1.3, hip: 1.17, limb: 1.16, sh: 1.05, stoop: 0.03 },
    elderly: { chest: 0.95, waist: 1.06, hip: 1.0, limb: 0.88, sh: 0.94, stoop: 0.17 }
  };
  function hashOf(id) { var h = 7; id = String(id || 'x'); for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100003; return h; }
  function rand(id, k) { var x = Math.sin(hashOf(id) * 12.9898 + k * 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }
  function buildOf(o) {
    if (o.build && BUILDS[o.build]) return o.build; if (o.id === 'ezra') return 'average'; if (o.id === 'noor') return 'slim'; if (o.child) return 'average'; if (o.elder || (o.age || 0) >= 62) return 'elderly';
    var tr = o.traits || []; if (tr.indexOf('strong') >= 0) return 'broad';
    return ['average', 'slim', 'average', 'broad', 'heavy', 'slim', 'average'][hashOf(o.id || o.cloth) % 7];
  }
  // faces: -1..1 sliders. The family are set by hand so they read at a glance; everyone else is seeded from their id
  var FACES = {
    ezra: { noseL: 0.45, noseW: 0.1, bridge: 0.6, jaw: 0.7, chin: 0.35, brow: 0.5, eyeSize: -0.25, eyeTilt: -0.1, eyeGap: 0.1, lips: -0.2, lipW: 0.1, cheek: 0.2 },
    noor: { noseL: -0.25, noseW: -0.35, bridge: 0.1, jaw: -0.45, chin: 0.15, brow: -0.2, eyeSize: 0.5, eyeTilt: 0.45, eyeGap: 0.1, lips: 0.65, lipW: 0.1, cheek: 0.65 },
    ila: { noseL: -0.7, noseW: -0.2, bridge: -0.5, jaw: -0.6, chin: -0.3, brow: -0.3, eyeSize: 0.75, eyeTilt: 0.2, eyeGap: 0.15, lips: 0.25, lipW: -0.2, cheek: 0.6 }
  };
  function faceOf(o) {
    var f = o.face || FACES[o.id]; if (f) return f; var id = o.id || ('' + o.cloth + o.hair + o.skin), out = {};
    ['noseL', 'noseW', 'bridge', 'jaw', 'chin', 'brow', 'eyeSize', 'eyeTilt', 'eyeGap', 'lips', 'lipW', 'cheek'].forEach(function (k, i) { out[k] = Math.round(rand(id, i + 1) * 70) / 100; });
    return out;
  }
  // painted skin on the face only: blush on the cheeks, warmth at the nose and ears, shadow under the eyes, optional freckles or age
  var FACEPAINT = {};
  function facePaint(kind) {
    if (FACEPAINT[kind] || typeof document === 'undefined') return FACEPAINT[kind];
    var U = function (x) { return 0.5 + Math.atan2(x, 0.085) / (Math.PI * 2); }, V = function (y) { return (y + 0.13) / 0.29; };
    return FACEPAINT[kind] = canvasTex(/_hd/.test(kind) ? 512 : 256, /_hd/.test(kind) ? 512 : 256, function (x, w, h) {
      x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h);
      function blob(u, v, r, col) { var g2 = x.createRadialGradient(u * w, (1 - v) * h, 0, u * w, (1 - v) * h, r * w); g2.addColorStop(0, col); g2.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, h); }
      [-1, 1].forEach(function (sd) { blob(U(sd * 0.058), V(-0.016), 0.07, 'rgba(225,120,110,0.42)'); blob(U(sd * 0.034), V(-0.006), 0.035, 'rgba(150,110,120,0.35)'); blob(U(sd * 0.1), V(0.0), 0.05, 'rgba(225,130,115,0.35)'); blob(U(sd * 0.03), V(0.03), 0.03, 'rgba(170,120,120,0.25)'); });
      blob(U(0), V(-0.03), 0.035, 'rgba(225,125,115,0.4)'); blob(U(0), V(-0.075), 0.05, 'rgba(190,140,130,0.2)'); blob(U(0), V(0.09), 0.09, 'rgba(255,240,230,0.25)');
      x.fillStyle = 'rgba(0,0,0,0.03)'; for (var i = 0; i < 1400; i++) x.fillRect(Math.random() * w, Math.random() * h, 1, 1);
      if (/^freckle/.test(kind)) { x.fillStyle = 'rgba(140,80,50,0.45)'; for (var f2 = 0; f2 < 70; f2++) { var a = (Math.random() - 0.5) * 0.14, yy = -0.03 + Math.random() * 0.04; x.beginPath(); x.arc(U(a) * w, (1 - V(yy)) * h, 0.6 + Math.random() * 1.1, 0, 6.3); x.fill(); } }
      if (/^elder/.test(kind)) { [-1, 1].forEach(function (sd) { blob(U(sd * 0.036), V(-0.012), 0.04, 'rgba(120,90,100,0.4)'); }); x.fillStyle = 'rgba(120,80,50,0.3)'; for (var s2 = 0; s2 < 18; s2++) { x.beginPath(); x.arc(U((Math.random() - 0.5) * 0.18) * w, (1 - V(0.02 + Math.random() * 0.1)) * h, 1 + Math.random() * 2, 0, 6.3); x.fill(); } }
      // shape the face: shadowed sockets, a lit nose bridge, smile lines and a lip shadow; stubble on men; pores up close
      [-1, 1].forEach(function (sd) { blob(U(sd * 0.034), V(0.012), 0.045, 'rgba(90,60,60,0.16)'); blob(U(sd * 0.036), V(-0.004), 0.03, 'rgba(110,70,80,0.12)'); blob(U(sd * 0.03), V(-0.045), 0.03, 'rgba(120,80,70,0.12)'); });
      blob(U(0), V(0.0), 0.02, 'rgba(255,245,235,0.25)'); blob(U(0), V(-0.098), 0.03, 'rgba(90,60,55,0.12)');
      if (/_m/.test(kind)) { x.fillStyle = 'rgba(40,30,25,0.10)'; for (var sb = 0; sb < (/_hd/.test(kind) ? 9000 : 2600); sb++) { var a2 = (Math.random() - 0.5) * 0.2, yy2 = -0.13 + Math.random() * 0.075; if (yy2 > -0.065 && Math.abs(a2) < 0.03) continue; x.fillRect(U(a2) * w, (1 - V(yy2)) * h, 1, 1); } }
      if (/_hd/.test(kind)) { x.fillStyle = 'rgba(0,0,0,0.035)'; for (var pp = 0; pp < 12000; pp++) x.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
    });
  }
  var TORSO = {};
  function torsoGeo(fem, bn) {
    var B = BUILDS[bn] || BUILDS.average, key = (fem ? 'f' : 'm') + (bn || 'average') + STYLE_NAME; if (TORSO[key]) return TORSO[key];
    var pts = fem ? [[0.001, 0.72], [0.134, 0.73], [0.138, 0.78], [0.11, 0.86], [0.138, 0.93], [0.148, 0.98], [0.146, 1.02], [0.108, 1.07], [0.045, 1.1], [0.001, 1.105]]
      : [[0.001, 0.72], [0.118, 0.73], [0.124, 0.8], [0.12, 0.86], [0.148, 0.94], [0.168, 1.0], [0.166, 1.04], [0.12, 1.08], [0.05, 1.11], [0.001, 1.115]];
    var wst = B.waist * STYLE.waist; pts = pts.map(function (q) { var y = q[1], f = y < 0.8 ? B.hip : y < 0.87 ? B.hip + (wst - B.hip) * (y - 0.8) / 0.07 : y < 0.95 ? wst + (B.chest - wst) * (y - 0.87) / 0.08 : B.chest; return [q[0] * f, y]; });
    TORSO[key] = lathe(pts, 22); return TORSO[key];
  }

  function make(o, scale) {
    var g = new T.Group(), fig = g;
    var fem = o.fem != null ? o.fem : (o.style === 'gown' || o.hairStyle === 'bun' || o.hairStyle === 'long' || o.hairStyle === 'wavy');
    var cloth = smat(o.cloth, null, 'fabric'), skin = skinMat(o.skin), hairM = hairMat(o.hair), pants = smat(o.pants || 0x2B2620, null, 'fabric');
    var shoeM = smat(o.shoe || 0x1A1410, { roughness: 0.5 }), dbl = function (c) { return smat(c, { side: T.DoubleSide }, 'fabric'); };
    function add(geo, m, x, y, z, par, sh) { var mm = new T.Mesh(geo, m); mm.position.set(x, y, z || 0); mm.castShadow = sh !== false; (par || g).add(mm); return mm; }
    function pivot(x, y, z, par) { var p = new T.Group(); p.position.set(x, y, z || 0); (par || g).add(p); return p; }
    var bn = buildOf(o), B = BUILDS[bn], F = faceOf(o), lk = B.limb * STYLE.limb;
    var gown = o.style === 'gown', hipX = (fem ? 0.078 : 0.072) * B.hip, shX = (fem ? 0.163 : 0.185) * B.sh * (o.child ? 1 : STYLE.shoulder);
    var gloveM = gown && o.gloves !== false ? smat(o.gloveColor || 0xF2ECE0, { roughness: 0.55 }) : null, handM = gloveM || skin;
    function leg(side) {
      var hip = pivot(side * hipX, 0.66, 0);
      var th = add(LIMB.thigh, pants, 0, 0, 0, hip); th.scale.set(lk, 1, 0.92 * lk); if (gown) th.visible = false;
      var knee = pivot(0, -0.3, 0, hip);
      add(LIMB.shin, gown ? skin : pants, 0, 0, 0, knee).scale.set(lk, 1, 0.94 * lk);
      var sh = add(G.shoe, shoeM, 0, -0.305, 0.035, knee); sh.rotation.x = Math.PI / 2; sh.scale.set(1, 1, 0.7);
      var ank = pivot(0, -0.285, 0, knee); ank.attach(sh);
      return [hip, knee, ank];
    }
    var L = leg(-1), Rg = leg(1);
    add(G.pelvis, gown ? cloth : pants, 0, 0.7, 0).scale.set((fem ? 1.08 : 1) * B.hip, 1, 0.82 * B.hip);
    var torso = add(torsoGeo(fem, bn), cloth, 0, 0, 0); torso.scale.set(1, 1, 0.72 * (0.85 + 0.15 * B.chest));
    var sleeve = gown ? skin : cloth, bare = o.style === 'work';
    function arm(side) {
      add(G.joint, sleeve, side * (shX - 0.025), 1.035, 0).scale.set(0.92, 0.82, 0.85);
      var sh = pivot(side * shX, 1.03, 0); sh.rotation.z = side * 0.12;
      add(LIMB.upper, sleeve, 0, 0, 0, sh).scale.set(lk, 1, 0.94 * lk);
      var el = pivot(0, -0.255, 0, sh); el.rotation.x = -0.3;
      add(LIMB.fore, gloveM || (bare ? skin : sleeve), 0, 0, 0, el).scale.set(lk * (gloveM ? 1.04 : 1), 1, 0.92 * lk);
      if (!gown) { var cf = add(G.cuff, bare ? sleeve : smat(shade(o.cloth, 0.75)), 0, bare ? -0.02 : -0.205, 0, el); cf.rotation.x = Math.PI / 2; cf.scale.set(0.82, 0.82, 0.7); }
      var palm = add(G.palm, handM, 0, -0.25, 0.004, el); palm.scale.set(0.72, 1.12, 0.52); palm.userData.hand = 'palm';
      var fg = add(G.fingers, handM, 0, -0.29, 0.01, el, false); fg.scale.set(1.25, 1, 0.62); fg.rotation.x = 0.35;
      var th = add(G.thumb, handM, side * -0.026, -0.235, 0.016, el); th.rotation.z = side * 0.6;
      var wr = pivot(0, -0.225, 0, el); el.updateMatrixWorld(true); [palm, th, fg].forEach(function (h) { wr.attach(h); });
      return [sh, el, wr];
    }
    var AL = arm(-1), AR = arm(1);
    var tr = add(G.trap, cloth, 0, 1.055, -0.01); tr.scale.set((fem ? 1.45 : 1.7) * B.sh * (o.child ? 1 : STYLE.shoulder), 0.42, 0.8 * B.chest);
    add(G.neck, skin, 0, 1.12, 0).scale.set(o.child ? 1 : 0.9, o.child ? 1 : 1.15, o.child ? 1 : 0.95);
    var cloths = [];
    // head and face
    var head = pivot(0, 1.205, 0);
    var hd = add(headGeo(fem, o.child, F), faceSkin(o.skin, (o.freckles || (!o.elder && hashOf(o.id || o.cloth) % 6 === 0) ? 'freckle' : (o.elder || (o.age || 0) >= 60 ? 'elder' : 'base')) + (fem || o.child ? '' : '_m') + (o.detail ? '_hd' : '')), 0, 0, 0, head); hd.scale.set(fem ? 0.94 : 0.98, 1, 0.96);
    add(G.ear, skin, -0.099, 0.005, -0.005, head).scale.set(0.55, 1, 0.8); add(G.ear, skin, 0.099, 0.005, -0.005, head).scale.set(0.55, 1, 0.8);
    var noseM = smat(o.skin, { roughness: 0.55, emissive: shade(o.skin, 0.12) });

    add(G.nostril, smat(shade(o.skin, 0.5)), -0.0085, -0.0345, 0.1035, head, false).scale.set(1, 0.6, 1); add(G.nostril, smat(shade(o.skin, 0.5)), 0.0085, -0.0345, 0.1035, head, false).scale.set(1, 0.6, 1);
    var blush = new T.MeshBasicMaterial({ color: new T.Color(o.skin).lerp(new T.Color(0xC86A5A), 0.35).getHex(), transparent: true, opacity: 0.07, depthWrite: false });
    var ckL = add(G.cheek, blush, -0.05, -0.022, 0.087, head, false); ckL.rotation.y = -0.5; var ckR = add(G.cheek, blush, 0.05, -0.022, 0.087, head, false); ckR.rotation.y = 0.5;
    var IRISM = new T.MeshBasicMaterial({ map: irisTex(o.eye || (fem ? 0x5A3418 : 0x3A2414)) }), CREASEM = new T.MeshBasicMaterial({ color: shade(o.skin, 0.55), transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide }), irisM = null, lidM = smat(shade(o.skin, 0.93), { roughness: 0.62 });
    function eye(side) {
      var x = side * (0.034 + 0.003 * (F.eyeGap || 0)), ey = pivot(x, 0.013, 0.087, head); ey.scale.setScalar((1 + 0.1 * (F.eyeSize || 0)) * (o.child ? 1 : STYLE.eye)); ey.rotation.z = side * 0.08 * (F.eyeTilt || 0);
      var w = add(G.white, EYEW, 0, 0, 0, ey, false); w.scale.set(1.05, 0.66, 0.6);
      var ir = add(G.iris, IRISM, 0, 0, 0.0107, ey, false);
      var cr = add(G.crease, CREASEM, 0, 0.002, 0.009, ey, false); cr.scale.set(1.0, 0.8, 1);
      var lid = add(G.lid, lidM, 0, 0, 0, ey, false); lid.scale.set(1.12, 1.0, 0.7); lid.rotation.x = -1.0;
      var low = add(G.lowerLid, lidM, 0, 0.001, 0, ey, false); low.scale.set(1.1, 1, 0.68);
      var lash = add(LASH, LASHM, 0, 0.012, 0.012, ey, false); lash.scale.set(1, fem || o.child ? 1.3 : 0.6, fem || o.child ? 1 : 0.7); lash.rotation.x = -0.5;
      return { e: ey, w: w, i: ir, lid: lid, lash: lash, low: low };
    }
    var EL = eye(-1), ER = eye(1);
    // age lines, stubble, tears
    var elder = o.elder || (o.age || 0) >= 60;
    if (elder) { var lineM = smat(shade(o.skin, 0.72)); for (var fl = 0; fl < 2; fl++) { var ln = add(FLINE, lineM, 0, 0.07 + fl * 0.016, 0.094 - fl * 0.004, head, false); ln.rotation.x = -0.35; } add(FLINE, lineM, -0.038, -0.045, 0.085, head, false).rotation.set(0, -0.6, 1.1); add(FLINE, lineM, 0.038, -0.045, 0.085, head, false).rotation.set(0, 0.6, -1.1); }
    var tearM = new T.MeshPhongMaterial({ color: 0xBFE4F4, transparent: true, opacity: 0.0, shininess: 120, specular: 0xFFFFFF, depthWrite: false });
    var tL = add(TEAR, tearM, -0.036, -0.004, 0.096, head, false), tR = add(TEAR, tearM, 0.036, -0.004, 0.096, head, false);
    var browM = smat(shade(o.hair, o.hair > 0x999999 ? 0.75 : 0.85), { roughness: 0.8 });
    var sockM = new T.MeshBasicMaterial({ color: shade(o.skin, 0.5), transparent: true, opacity: 0.16, depthWrite: false }); [-1, 1].forEach(function (sd) { var so = add(new T.CircleGeometry(0.024, 18, 0, Math.PI), sockM, sd * 0.034, 0.02, 0.0955, head, false); so.scale.set(1.15, 0.55, 1); });
    var bL = add(G.brow, browM, -0.034, 0.044, 0.097, head, false), bR = add(G.brow, browM, 0.034, 0.044, 0.097, head, false); var browBase = 0.044 + 0.003 * (F.brow || 0);
    bL.rotation.z = Math.PI * 0.125; bR.rotation.z = Math.PI * 0.125; bL.scale.set(1.15, fem ? 0.32 : 0.45, 0.8); bR.scale.set(1.15, fem ? 0.32 : 0.45, 0.8);
    var lipC = new T.Color(o.skin).lerp(new T.Color(fem ? 0xA0403A : 0x8A4A3A), fem ? 0.45 : 0.3).getHex(), lipM = smat(lipC, { roughness: 0.4 });
    var mIn = add(G.mouthIn, MOUTH, 0, -0.066, 0.089, head, false); mIn.scale.set(1, 0.12, 1);
    var lipU = add(G.lipU, lipM, 0, -0.06, 0.091, head, false); lipU.rotation.z = Math.PI / 2;
    var lipL = add(G.lipArc, lipM, 0, -0.064, 0.09, head, false); lipL.rotation.z = Math.PI; lipL.scale.set(1, 0.35, 0.6);
    lipU.scale.x *= 1 + 0.15 * (F.lipW || 0); lipL.scale.x *= 1 + 0.15 * (F.lipW || 0);
    var face = { browBase: browBase, ckL: ckL, ckR: ckR, ckY: -0.022, lowL: EL.low, lowR: ER.low, wL: EL.w, wR: ER.w, eL: EL.i, eR: ER.i, pL: EL.e, pR: ER.e, lidL: EL.lid, lidR: ER.lid, bL: bL, bR: bR, m: mIn, lo: lipL, up: lipU, tL: tL, tR: tR, tearM: tearM };
    // hair
    var hs = o.hairStyle || 'short';
    if (o.hat === 'scarf') hs = 'none'; else if (o.hat === 'beanie' && (hs === 'curly' || hs === 'wavy')) hs = 'crop';
    if (hs === 'none') {} else if (hs !== 'bald') { var cap = add(hs === 'crop' || hs === 'short' ? G.capShort : G.cap, hairM, 0, 0.024, 0.004, head); cap.rotation.x = -0.28; cap.scale.set(fem ? 0.99 : 1.02, 1.14, 1.12); }
    else { var sides = add(G.capShort, hairM, 0, -0.01, -0.03, head); sides.rotation.x = -1.4; sides.scale.set(1.04, 0.6, 1.02); }
    if (hs === 'bun') add(G.bun, hairM, 0, 0.07, -0.098, head);
    var hairHi = hairMat(o.hair || 0x2A1C14, 1.35);
    var hairPiv = null;
    if (hs === 'long' || hs === 'wavy') { hairPiv = pivot(0, 0.06, -0.04, head); cloths.push({ p: hairPiv, kind: 'hair', vx: 0, vz: 0, x: 0, z: 0 }); }
    if (hs === 'long' || hs === 'wavy') { add(G.longBack, hairM, 0, -0.08, 0.01, hairPiv).scale.set(1.02, 1, 0.92); add(G.strand, hairM, -0.092, -0.09, 0.03, head); add(G.strand, hairM, 0.092, -0.09, 0.03, head); }
    if (hs === 'long' || hs === 'wavy') for (var st = 0; st < 7; st++) { var sa = -1.2 + st * 0.4, sm = add(G.strand, st % 2 ? hairHi : hairM, Math.sin(sa) * 0.09, -0.21, -Math.cos(sa) * 0.075 + 0.04, hairPiv); sm.rotation.z = Math.sin(sa) * 0.15; sm.scale.set(0.8, 1.1, 0.8); }
    if (hs === 'wavy') for (var w = 0; w < 8; w++) add(G.curl, w % 3 ? hairM : hairHi, (w % 4 - 1.5) * 0.055, -0.25 - Math.floor(w / 4) * 0.045, -0.03, hairPiv);
    if (hs === 'curly') for (var c = 0; c < 18; c++) { var an = c / 18 * Math.PI * 2; var front = Math.sin(an) > 0.45; add(G.curl, c % 4 ? hairM : hairHi, Math.cos(an) * 0.092, front ? 0.1 : 0.06 + Math.sin(c * 1.7) * 0.03, Math.sin(an) * (front ? 0.07 : 0.09) - 0.015, head); }
    if (o.beard) add(G.beard, hairM, 0, -0.028, 0.018, head).scale.set(1.02, 1, 1.05);
    // short hair still moves: a loose fringe on a springy pivot that bounces when running and flattens when wet
    var fringe = null;
    if (hs === 'short' || hs === 'crop' || hs === 'curly') { fringe = pivot(0, 0.104, 0.05, head); cloths.push({ p: fringe, kind: 'hair', vx: 0, vz: 0, x: 0, z: 0 }); for (var fr = 0; fr < 3; fr++) { var fm = add(G.strand, fr === 1 ? hairHi : hairM, (fr - 1) * 0.026, 0.0, 0.0, fringe, false); fm.scale.set(0.42, 0.16, 0.3); fm.rotation.x = -1.35; fm.rotation.z = (fr - 1) * 0.25; } }
    // clothing
    function hang(geo, m, y, scl, kind) { var pv = pivot(0, y, 0); var gg = geo.clone(); var mm = add(gg, m, 0, -y, 0, pv); if (scl) mm.scale.set(scl[0], scl[1], scl[2]); var pa = gg.attributes.position, bot = 9; for (var i = 0; i < pa.count; i++) bot = Math.min(bot, pa.getY(i)); cloths.push({ p: pv, kind: kind, vx: 0, vz: 0, x: 0, z: 0, geo: gg, base: Float32Array.from(pa.array), top: y, bot: bot, time: Math.random() * 10, fr: 0, hipX: hipX }); return mm; }
    if (gown) { hang(o.train === false || o.child ? G.gown : G.gownTrain, smat(o.cloth, { side: T.DoubleSide }, 'gown'), 0.8, null, 'skirt'); add(G.sash, smat(o.accentSash || 0xC79A3E, { roughness: 0.4, metalness: 0.3 }), 0, 0.8, 0).rotation.x = Math.PI / 2; }
    else { add(G.belt, smat(0x2A1E14), 0, 0.765, 0).rotation.x = Math.PI / 2; add(G.buckle, smat(0xC79A3E, { metalness: 0.5, roughness: 0.4 }), 0, 0.765, 0.122, g, false); }
    if (o.style === 'coat' || o.style === 'suit') {
      if (o.style !== 'suit') hang(G.coatTail, dbl(o.cloth), 0.79, [1, 1, 0.8], 'tail');
      var lapM = smat(shade(o.cloth, 0.72));
      var l1 = add(G.lapel, lapM, -0.045, 0.97, 0.108, g, false); l1.rotation.z = -0.35; var l2 = add(G.lapel, lapM, 0.045, 0.97, 0.108, g, false); l2.rotation.z = 0.35;
      for (var b = 0; b < 3; b++) add(G.button, smat(0xC79A3E, { metalness: 0.5, roughness: 0.4 }), 0, 0.92 - b * 0.06, 0.11, g, false);
      if (o.style === 'suit') {
        add(new T.BoxGeometry(0.06, 0.1, 0.008), smat(0xEDE8E0), 0, 1.02, 0.108, g, false);
        if (o.tie) add(G.tie, smat(o.tie), 0, 0.98, 0.113, g, false);
        else { var bw = smat(0xF4F0E6); add(new T.BoxGeometry(0.032, 0.022, 0.012), bw, -0.018, 1.058, 0.112, g, false).rotation.z = 0.35; add(new T.BoxGeometry(0.032, 0.022, 0.012), bw, 0.018, 1.058, 0.112, g, false).rotation.z = -0.35; }
        // evening dress: an ivory waistcoat in the V of the lapels, and tails behind
        var wc = add(new T.BoxGeometry(0.1, 0.17, 0.012), smat(o.waistcoat || 0xEDE4D0, null, 'fabric'), 0, 0.92, 0.112, g, false); for (var wb = 0; wb < 3; wb++) add(G.button, smat(0xC79A3E, { metalness: 0.6, roughness: 0.35 }), 0, 0.97 - wb * 0.045, 0.12, g, false).scale.setScalar(0.7);
        hang(G.tails, dbl(o.cloth), 0.79, [1, 1, 0.85], 'tail');
      }
    }
    if (o.accent) hang(o.blanket ? G.blanket : G.shawl, dbl(o.accent), 1.1, [1, 1, 0.85], o.blanket ? 'blanket' : 'shawl');
    var lux = o.style === 'suit' || o.style === 'coat';
    if (!gown && (lux || o.style === 'work')) { var colM = lux && o.style === 'suit' ? smat(0xEDE8E0) : smat(shade(o.cloth, 0.85), null, 'fabric'); var cp1 = add(G.collarPt, colM, -0.032, 1.095, 0.072, g, false); cp1.rotation.set(-0.5, 0.35, -0.5); var cp2 = add(G.collarPt, colM, 0.032, 1.095, 0.072, g, false); cp2.rotation.set(-0.5, -0.35, 0.5); }
    if (lux) { var flM = smat(shade(o.cloth, 0.8), null, 'fabric'); add(G.flap, flM, -0.085, 0.83, 0.112, g, false).rotation.y = 0.25; add(G.flap, flM, 0.085, 0.83, 0.112, g, false).rotation.y = -0.25; add(G.flap, flM, -0.08, 0.99, 0.12, g, false).scale.set(0.7, 0.8, 1); }
    if (!gown) { var crM = smat(shade(o.pants || 0x2B2620, 0.7)); [L, Rg].forEach(function (lg) { add(G.crease2, crM, 0, -0.155, 0.068, lg[0], false); add(G.crease2, crM, 0, -0.13, 0.055, lg[1], false); }); }
    if (gown) { var nl = add(G.neckline, skin, 0, 1.06, 0.098, g, false); nl.rotation.z = -Math.PI / 2; nl.rotation.x = -0.35; nl.scale.set(0.75, 0.6, 1); add(G.puff, cloth, -shX + 0.005, 1.04, 0).scale.set(0.72, 0.62, 0.72); add(G.puff, cloth, shX - 0.005, 1.04, 0).scale.set(0.72, 0.62, 0.72); }
    // crew: a double-breasted jacket with two rows of brass buttons and a standing collar
    if (o.uniform && !gown) { var bb = smat(0xC79A3E, { metalness: 0.6, roughness: 0.35 }); for (var ub = 0; ub < 4; ub++) [-0.038, 0.038].forEach(function (ux) { add(G.button, bb, ux, 1.0 - ub * 0.06, 0.112, g, false); }); add(G.collar, smat(shade(o.cloth, 0.8)), 0, 1.1, 0).rotation.x = Math.PI / 2; }
    if (o.bag) { add(G.pack, smat(0x5A4430), 0, 0.88, -0.14); add(G.strap, smat(0x3A2A1A), -0.08, 0.93, 0.1, g, false); add(G.strap, smat(0x3A2A1A), 0.08, 0.93, 0.1, g, false); }
    // hats
    var hatC = o.hatColor || shade(o.cloth, 0.8), hm = smat(hatC, null, 'fabric'), ht = o.hat;
    if (ht === 'flat') { add(G.hatBand, hm, 0, 0.1, 0.005, head).scale.set(1, 1, 1.05); add(G.brimFront, hm, 0, 0.088, 0.1, head).rotation.x = 0.15; }
    else if (ht === 'beret') { var br = add(G.beret, hm, 0.01, 0.118, -0.005, head); br.rotation.z = 0.18; }
    else if (ht === 'beanie') { var bn = add(G.beanie, hm, 0, 0.028, -0.004, head); bn.rotation.x = -0.25; bn.scale.set(1.09, 1.2, 1.14); }
    else if (ht === 'captain' || ht === 'officer') { add(G.capTall, smat(ht === 'captain' ? 0xF2F0EA : 0x1D2230), 0, 0.12, 0, head); add(G.band, smat(0xC79A3E, { metalness: 0.5, roughness: 0.4 }), 0, 0.1, 0, head).rotation.x = Math.PI / 2; add(G.brimFront, smat(0x111111, { roughness: 0.3 }), 0, 0.092, 0.1, head).rotation.x = 0.2; }
    else if (ht === 'chef') { add(G.toque, smat(0xF4F2EC), 0, 0.17, 0, head); add(G.puff, smat(0xF4F2EC), 0, 0.27, 0, head).scale.set(1, 0.6, 1); }
    else if (ht === 'scarf') { var wr = add(G.wrap, hm, 0, 0.018, -0.012, head); wr.rotation.x = -0.5; wr.scale.set(1.03, 1.12, 1.1); add(G.knot, hm, 0, -0.02, -0.12, head); }
    else if (ht === 'wide' || ht === 'beekeeper') { add(G.brimWide, hm, 0, 0.085, 0, head); add(G.crown, hm, 0, 0.125, 0, head); if (ht === 'beekeeper') add(G.veil, new T.MeshStandardMaterial({ color: 0xF0EEE6, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }), 0, -0.02, 0, head); }
    else if (ht === 'bowler') { add(G.bowl, hm, 0, 0.07, 0, head).scale.set(1, 1.1, 1.05); add(G.brimWide, hm, 0, 0.075, 0, head).scale.set(0.68, 1, 0.68); }
    else if (ht === 'nurse') add(G.nurse, smat(0xF4F2EC), 0, 0.13, 0.02, head);
    // jewelry
    var gold = smat(0xD9B35A, { metalness: 0.6, roughness: 0.35 });
    if (o.pearls) add(G.pearls, smat(0xF4EEE4, { roughness: 0.3 }), 0, 1.075, 0.01).rotation.x = Math.PI / 2 - 0.25;
    if (o.earrings) { add(G.stud, gold, -0.1, -0.025, 0, head); add(G.stud, gold, 0.1, -0.025, 0, head); }
    if (o.brooch) add(G.brooch, gold, -0.06, 0.99, 0.1);
    if (o.medal) { var md = add(G.medal, gold, -0.08, 0.96, 0.11); md.rotation.x = Math.PI / 2; add(new T.BoxGeometry(0.02, 0.03, 0.004), smat(0x8A2232), -0.08, 0.99, 0.112); }
    // kit
    var ex = o.extras || [];
    if (ex.indexOf('glasses') >= 0) { var gm = smat(0x2A2420, { metalness: 0.4, roughness: 0.4 }); add(G.lens, gm, -0.035, 0.016, 0.1, head, false); add(G.lens, gm, 0.035, 0.016, 0.1, head, false); add(G.bridge, gm, 0, 0.018, 0.103, head, false); }
    if (o.overalls) { var ovM = smat(o.overalls, null, 'fabric'); add(new T.BoxGeometry(0.17, 0.16, 0.012), ovM, 0, 0.9, 0.118, g, false); [-0.06, 0.06].forEach(function (sx) { var st = add(new T.BoxGeometry(0.03, 0.26, 0.012), ovM, sx, 1.0, 0.11 - Math.abs(sx) * 0.1, g, false); st.rotation.z = -sx * 0.6; add(G.button, smat(0xB0B4B8, { metalness: 0.6, roughness: 0.35 }), sx, 0.97, 0.125, g, false); }); }
    if (o.boiler) { add(new T.BoxGeometry(0.012, 0.36, 0.006), smat(0x8A8E92, { metalness: 0.5, roughness: 0.4 }), 0, 0.92, 0.118, g, false); add(new T.BoxGeometry(0.07, 0.05, 0.008), smat(shade(o.boiler, 0.75)), -0.07, 0.98, 0.116, g, false); }
    if (ex.indexOf('rolled') >= 0) [AL, AR].forEach(function (A) { var rc = add(G.cuff, smat(shade(o.cloth, 0.85), null, 'fabric'), 0, -0.07, 0, A[1]); rc.rotation.x = Math.PI / 2; rc.scale.set(1.05, 1.05, 1.4); });
    if (ex.indexOf('apron') >= 0) add(G.apron, smat(o.apronColor || 0xE8E4DA, null, 'fabric'), 0, 0.64, 0.125).scale.set(fem ? 1 : 1.05, 1, 1);
    if (ex.indexOf('toolbelt') >= 0) { add(G.belt, smat(0x5A3A1E), 0, 0.74, 0).rotation.x = Math.PI / 2; add(G.pouch, smat(0x6A4426), -0.1, 0.71, 0.07); add(G.pouch, smat(0x6A4426), 0.1, 0.71, 0.07); }
    if (ex.indexOf('vest') >= 0) { var vs = add(torsoGeo(fem), smat(o.vestColor || shade(o.cloth, 0.55), null, 'fabric'), 0, 0, 0.002); vs.scale.set(1.035, 0.98, 0.75); vs.position.y = 0.012; }
    if (ex.indexOf('goggles') >= 0) { add(G.band, smat(0x3A2A1A), 0, 0.07, 0, head).rotation.x = Math.PI / 2 - 0.25; var gg = smat(0x8AA0A8, { metalness: 0.5, roughness: 0.2 }); add(G.goggle, gg, -0.035, 0.08, 0.09, head).rotation.x = Math.PI / 2 - 0.3; add(G.goggle, gg, 0.035, 0.08, 0.09, head).rotation.x = Math.PI / 2 - 0.3; }
    if (ex.indexOf('headphones') >= 0) { add(G.band, smat(0x222222), 0, 0.02, 0, head); add(G.cup, smat(0x2A2A2A), -0.105, -0.005, 0, head).rotation.z = Math.PI / 2; add(G.cup, smat(0x2A2A2A), 0.105, -0.005, 0, head).rotation.z = Math.PI / 2; }
    if (ex.indexOf('satchel') >= 0) { add(G.satchel, smat(0x6A4A2A), 0.15, 0.66, 0.02); var sst = add(G.strap, smat(0x4A321C), 0.02, 0.9, 0.11, g, false); sst.rotation.z = 0.75; sst.scale.y = 1.9; }
    if (ex.indexOf('stethoscope') >= 0) add(G.steth, smat(0x2A2A2A), 0, 1.06, 0.04).rotation.x = Math.PI / 2 - 0.5;
    if (ex.indexOf('collar') >= 0) add(G.collar, smat(0xF4F2EC), 0, 1.1, 0).rotation.x = Math.PI / 2;
    if (ex.indexOf('epaulettes') >= 0) { add(G.epaul, gold, -shX + 0.02, 1.075, 0); add(G.epaul, gold, shX - 0.02, 1.075, 0); }
    if (ex.indexOf('scarf') >= 0) add(G.neckScarf, smat(o.scarfColor || shade(o.cloth, 1.25), null, 'fabric'), 0, 1.1, 0).rotation.x = Math.PI / 2;
    if (ex.indexOf('sling') >= 0) { add(G.sling, smat(0xF4F2EC), 0, -0.13, 0.03, AR[1]); }
    if (ex.indexOf('pregnant') >= 0) add(G.belly, cloth, 0, 0.83, 0.07).scale.set(0.95, 1.05, 0.85);
    if (o.child) head.scale.setScalar(1.1); else { head.scale.setScalar(0.82); head.position.y = 1.192; }
    // ---- skeleton: pelvis carries the legs and skirts; spine carries the trunk; chest carries arms, neck and head
    g.updateMatrixWorld(true);
    var pelvisJ = new T.Group(); pelvisJ.position.set(0, 0.72, 0); var spineJ = new T.Group(); spineJ.position.set(0, 0.74, 0); var chestJ = new T.Group(); chestJ.position.set(0, 0.22, 0); spineJ.add(chestJ);
    var kids = g.children.slice(); g.add(pelvisJ); g.add(spineJ); g.updateMatrixWorld(true);
    var bb = new T.Box3(), cv = new T.Vector3();
    kids.forEach(function (c) {
      if (c === torso) { spineJ.attach(c); return; }
      bb.setFromObject(c); if (bb.isEmpty()) cv.copy(c.position); else bb.getCenter(cv);
      var y = c === L[0] || c === Rg[0] ? 0 : (c === AL[0] || c === AR[0] || c === head ? 2 : cv.y);
      if (y < 0.79) pelvisJ.attach(c); else if (y < 0.965) spineJ.attach(c); else chestJ.attach(c);
    });
    var RIG = root.NH_RIG ? root.NH_RIG.rerig({ g: g, pelvisJ: pelvisJ, spineJ: spineJ, chestJ: chestJ, head: head, L: L, Rg: Rg, AL: AL, AR: AR, fem: fem, detail: !!o.detail, skin: handM, headScale: o.child ? 1.1 : 0.82 }) : null;
    if (RIG && !o.child) { RIG.N.head.scale.setScalar(STYLE.head); RIG.N.head.position.y += STYLE.neck; RIG.rest.head.y += STYLE.neck; }
    if (RIG) { var N0 = RIG.N; L = [N0.hipL, N0.kneeL, N0.ankleL]; Rg = [N0.hipR, N0.kneeR, N0.ankleR]; AL = [N0.shoulderL, N0.elbowL, N0.wristL]; AR = [N0.shoulderR, N0.elbowR, N0.wristR]; head = N0.head; pelvisJ = N0.pelvis; spineJ = N0.spine2; chestJ = N0.spine4; }
    g.scale.setScalar(scale || 1);
    var rootG = new T.Group(); rootG.add(g);
    var ring = null;
    if (o.ring !== false) { ring = new T.Mesh(G.ring, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; rootG.add(ring); }
    var res = { fringe: fringe, grime0: o.grime0 || 0, cloths: cloths, habitKind: o.habit || null, habitT: 3 + Math.random() * 6, gait: gown ? Object.assign({}, GAITS[o.gait] || GAITS.normal, { stride: (GAITS[o.gait] || GAITS.normal).stride * 0.55 }) : (GAITS[o.gait] || GAITS.normal), root: rootG, fig: fig, torso: torso, ring: ring, legL: L[0], kneeL: L[1], legR: Rg[0], kneeR: Rg[1], armL: AL[0], elbowL: AL[1], armR: AR[0], elbowR: AR[1], ankleL: L[2], ankleR: Rg[2], wristL: AL[2], wristR: AR[2], pelvis: pelvisJ, spine: spineJ, chest: chestJ, child: !!o.child, N: RIG ? RIG.N : null, rest: RIG ? RIG.rest : null, joints: RIG ? RIG.list : null, head: head, face: face, blink: Math.random() * 4, breath: Math.random() * 6, build: bn, stoop: B.stoop };
    // a realistic body over the rig, where one exists for this character (NH_AVATAR, Rocketbox)
    res._skin = o.avatar && o.skin != null && AVS_TONE(o) ? o.skin : null;
    var AVS = root.NH_AVATARS, avId = o.avatar || o.id; if (AVS && root.NH_AVATAR && AVS[avId] && o.avatar !== false) { try { root.NH_AVATAR.attach(res, AVS[avId]); } catch (e) { if (root.console) console.warn('avatar', e); } }
    if (o.lite && !res.avatar) { try { var lt0 = typeof performance !== 'undefined' ? performance.now() : 0; liteBuild(res); if (lt0) LITE_STATS.ms += performance.now() - lt0; } catch (e) { if (root.console) console.warn('lite figure', e); } } // a one-draw-call copy for when this person is far off (see THE LIGHT FIGURE)
    return res;
  }

  function express(m, kind, dt) {
    m._exKind = kind;
    var f = m.face, brow = 0, browY = 0.044, open = 0.12, curve = -0.2, lidOpen = -1.0, wide = 1, AMP = 1.35;
    if (kind === 'fear') { brow = 0.45; browY = 0.052; open = 0.85; curve = -0.6; lidOpen = -1.4; wide = 1.12; }
    else if (kind === 'worried') { brow = 0.3; open = 0.2; curve = -0.45; lidOpen = -1.05; }
    else if (kind === 'relief') { brow = -0.1; open = 0.15; curve = 0.5; lidOpen = -0.9; }
    else if (kind === 'smile') { brow = -0.12; open = 0.12; curve = 0.75; lidOpen = -0.85; }
    else if (kind === 'laugh') { brow = -0.18; open = 0.75; curve = 0.9; lidOpen = -0.7; }
    else if (kind === 'grief') { brow = 0.6; browY = 0.05; open = 0.28; curve = -0.85; lidOpen = -0.8; }
    else if (kind === 'anger') { brow = -0.5; browY = 0.039; open = 0.04; curve = -0.35; lidOpen = -1.12; }
    else if (kind === 'love') { brow = -0.06; open = 0.08; curve = 0.45; lidOpen = -0.82; }
    var pinch = kind === 'grief' || kind === 'fear' ? 0.004 : kind === 'worried' ? 0.002 : kind === 'anger' ? 0.005 : 0, lift = kind === 'smile' || kind === 'laugh' ? 1 : kind === 'love' || kind === 'relief' ? 0.6 : 0;
    brow *= AMP; curve = Math.max(-1, Math.min(1, curve * AMP)); browY = 0.044 + (browY - 0.044) * AMP;
    f.bL.rotation.z = Math.PI * 0.125 - brow; f.bR.rotation.z = Math.PI * 0.125 + brow; f.bL.position.y = f.bR.position.y = browY;
    f.bL.position.x = -0.034 + pinch; f.bR.position.x = 0.034 - pinch; if (f.browBase != null) { f.bL.position.y += f.browBase - 0.044; f.bR.position.y += f.browBase - 0.044; }
    if (f.ckL) { f.ckL.position.y = f.ckR.position.y = f.ckY + 0.006 * lift; f.lowL.scale.y = f.lowR.scale.y = 1 + 0.35 * lift; }
    // lower lip arc: positive curve = smile (U), negative = frown
    f.lo.rotation.z = curve >= 0 ? Math.PI : 0; f.lo.scale.set(1 + Math.abs(curve) * 0.12, 0.18 + Math.abs(curve) * 0.32, 0.6); f.lo.position.y = curve >= 0 ? -0.064 : -0.074;
    f.m.scale.set(0.9 + open * 0.2, open, 1);
    if (kind === 'grief' || kind === 'fear') f.lo.position.y += Math.sin((m.breath || 0) * 17) * 0.0009; if (kind === 'anger') f.lo.scale.y *= 0.6;
    m.blink -= dt || 0; var shut = m.blink < 0.13; if (m.blink < 0) m.blink = 2.2 + Math.random() * 3.5;
    f.lidL.rotation.x = f.lidR.rotation.x = shut ? 0.2 : lidOpen;
    f.wL.scale.y = f.wR.scale.y = 0.66 * wide;
    // breathing
    m.breath = (m.breath || 0) + (dt || 0) * (kind === 'fear' ? 5 : 1.8) * (1 + (m.tiredK || 0) * 1.2);
    if (m.torso) m.torso.scale.set(1 + Math.sin(m.breath) * 0.012, 1, 0.72 + Math.sin(m.breath) * 0.015);
  }

  // the body solver: gait, pelvis, spine and chest, feet and hands. Pages pose the arms; this does the rest.
  function bend(m, walk, phase, o) {
    o = o || {};
    var P = m.pelvis, S = m.spine, C = m.chest, gt = m.gait || GAITS.normal, run = (o.speed || 0) > 2.9 ? Math.min(1, ((o.speed || 0) - 2.9) / 0.8) : 0;
    if (P) { P.rotation.set(0, 0, 0); S.rotation.set(0, 0, 0); C.rotation.set(0, 0, 0); }
    var eb = o.elbow;
    // Greybox is the movement system: its pose() drives pelvis, spine, legs, feet, toes, arms and fingers.
    // Pages that posed the arms on purpose (o.armsPosed) keep those arms on top.
    if (o.swim && m.N && root.NH_RIG && root.GB_MOVES && !o.noGB) { var tnow = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; if ((o.speed || 0) < 0.45 && root.NH_ANIM) root.NH_ANIM.tread(m, tnow + (m.breath || 0)); else { root.NH_RIG.gbAct(m, 'swim', null, o.dt || 1 / 60, tnow, o.speed || 0, m.fig.rotation.y); if (root.NH_ANIM) root.NH_ANIM.swimHead(m); } return; }
    var useGB = !!(m.N && root.NH_RIG && root.GB_MOVES && !o.sit && !o.swim && !o.noGB);
    if (useGB) {
      var keep = o.armsPosed ? ['armL', 'armR', 'elbowL', 'elbowR'].map(function (k) { return m[k].rotation.clone(); }) : null, hr = m.head.rotation.clone();
      root.NH_RIG.gbPose(m, o.dt || 1 / 60, (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, o.speed != null ? o.speed : walk * 2.2, m.fig.rotation.y, o.look);
      if (keep) ['armL', 'armR', 'elbowL', 'elbowR'].forEach(function (k, i) { m[k].rotation.copy(keep[i]); });
      m.head.rotation.x += hr.x; m.head.rotation.z += hr.z;
      if (eb != null) { m.elbowL.rotation.x = eb; m.elbowR.rotation.x = eb; }
    }
    if (useGB) {} else if (o.sit) {
      m.kneeL.rotation.x = m.kneeR.rotation.x = 1.45;
      if (P) { S.rotation.x = 0.06; m.ankleL.rotation.x = -(m.legL.rotation.x + m.kneeL.rotation.x) * 0.9; m.ankleR.rotation.x = -(m.legR.rotation.x + m.kneeR.rotation.x) * 0.9; }
    } else if (o.swim) {
      m.kneeL.rotation.x = 0.5 + Math.sin(phase * 2) * 0.3; m.kneeR.rotation.x = 0.5 - Math.sin(phase * 2) * 0.3;
      if (P) { m.ankleL.rotation.x = m.ankleR.rotation.x = 0.6; S.rotation.y = Math.sin(phase * 2) * 0.12; }
    } else if (walk > 0.05) {
      var A = (0.5 + run * 0.25) * walk * gt.stride, pl = phase, pr = phase + Math.PI;
      m.legL.rotation.x = Math.sin(pl) * A - 0.07 * walk - run * 0.05; m.legR.rotation.x = Math.sin(pr) * A - 0.07 * walk - run * 0.05;
      m.legL.rotation.z = -0.02; m.legR.rotation.z = 0.02;
      var kneeOf = function (p2) { return 0.05 + Math.pow(Math.max(0, Math.sin(p2 - 0.6)), 1.6) * (1.0 + run * 0.8) * walk * gt.stride + Math.pow(Math.max(0, Math.cos(p2 - 5.1)), 4) * 0.16 * walk; };
      m.kneeL.rotation.x = kneeOf(pl); m.kneeR.rotation.x = kneeOf(pr);
      if (P) {
        var footOf = function (hip, kn, p2) { return -(hip + kn) * 0.92 + Math.pow(Math.max(0, Math.sin(p2 - 0.3)), 2) * 0.45 * walk + Math.min(0, Math.sin(p2)) * 0.2 * walk; };
        m.ankleL.rotation.x = footOf(m.legL.rotation.x, m.kneeL.rotation.x, pl); m.ankleR.rotation.x = footOf(m.legR.rotation.x, m.kneeR.rotation.x, pr);
        P.rotation.y = Math.sin(phase) * 0.11 * walk * gt.stride; P.rotation.z = Math.sin(phase) * 0.045 * walk;
        S.rotation.y = -P.rotation.y * 0.5; S.rotation.x = run * 0.18; S.rotation.z = -P.rotation.z * 0.6;
        C.rotation.y = -P.rotation.y * 0.9; C.rotation.x = Math.abs(Math.cos(phase)) * 0.02 * walk;
        m.head.rotation.y -= (S.rotation.y + C.rotation.y + P.rotation.y) * 0.85; m.head.rotation.x -= C.rotation.x + S.rotation.x * 0.7;
      }
      if (eb == null) { m.elbowL.rotation.x = -0.22 - Math.max(0, -m.armL.rotation.x) * 0.55 - run * 1.0; m.elbowR.rotation.x = -0.22 - Math.max(0, -m.armR.rotation.x) * 0.55 - run * 1.0; }
    } else {
      m.idleT = (m.idleT || Math.random() * 10) + 0.016;
      var sh = Math.sin(m.idleT * 0.55), shift = sh * (m.child ? 0.02 : 0.03);
      m.legL.rotation.z = 0.03 + shift * 0.5; m.legR.rotation.z = -0.03 + shift * 0.5;
      m.kneeL.rotation.x = 0.04 + Math.max(0, sh) * 0.1; m.kneeR.rotation.x = 0.04 + Math.max(0, -sh) * 0.1;
      if (P) {
        P.rotation.z = shift; S.rotation.z = -shift * 0.7; C.rotation.z = -shift * 0.3;
        m.breath = m.breath || 0; C.rotation.x = Math.sin(m.breath) * 0.012; S.rotation.x = 0.01;
        m.ankleL.rotation.x = -(m.legL.rotation.x + m.kneeL.rotation.x); m.ankleR.rotation.x = -(m.legR.rotation.x + m.kneeR.rotation.x);
      } else m.fig.rotation.z = shift * 0.6;
      if (eb == null) eb = -0.14;
    }
    if (eb != null && !useGB) { m.elbowL.rotation.x = eb; m.elbowR.rotation.x = eb; }
    var dt2 = o.dt || 0.016;
    if (o.lean && P) S.rotation.x += o.lean;
    if (o.dance && P) { var dz = o.dance * 2.2; P.rotation.z = Math.sin(dz) * 0.07; P.rotation.y = Math.sin(dz * 0.5) * 0.12; S.rotation.z = -P.rotation.z * 0.8; C.rotation.y = -P.rotation.y * 0.6; m.kneeL.rotation.x = 0.08 + Math.max(0, Math.sin(dz)) * 0.18; m.kneeR.rotation.x = 0.08 + Math.max(0, -Math.sin(dz)) * 0.18; m.ankleL.rotation.x = -(m.legL.rotation.x + m.kneeL.rotation.x); m.ankleR.rotation.x = -(m.legR.rotation.x + m.kneeR.rotation.x); m.head.rotation.z = Math.sin(dz) * 0.05; }
    // wading: knees lift high to clear the water, arms rise and push out, body leans in
    if (o.wade > 0.25 && !o.swim && !o.sit && P) {
      var wk = Math.min(1, (o.wade - 0.25) / 0.9), wv = Math.max(0.3, walk);
      m.kneeL.rotation.x += Math.max(0, Math.sin(phase - 0.6)) * 0.7 * wk * wv; m.kneeR.rotation.x += Math.max(0, Math.sin(phase + Math.PI - 0.6)) * 0.7 * wk * wv;
      m.legL.rotation.x -= Math.max(0, -Math.cos(phase)) * 0.45 * wk * wv; m.legR.rotation.x -= Math.max(0, Math.cos(phase)) * 0.45 * wk * wv;
      S.rotation.x += 0.16 * wk; m.armL.rotation.z = -0.35 - 0.3 * wk; m.armR.rotation.z = 0.35 + 0.3 * wk; m.armL.rotation.x = -0.5 * wk + Math.sin(phase) * 0.25; m.armR.rotation.x = -0.5 * wk - Math.sin(phase) * 0.25;
      m.elbowL.rotation.x = m.elbowR.rotation.x = -0.7 * wk;
    }
    // panic: a stumbling sprint, flailing, glancing back over the shoulder
    if (o.panic && walk > 0.05 && P) {
      m.stumT = (m.stumT == null ? 2 + Math.random() * 4 : m.stumT) - dt2; if (m.stumT < -0.45) m.stumT = 2 + Math.random() * 5;
      var st = m.stumT < 0 ? Math.sin((-m.stumT / 0.45) * Math.PI) : 0;
      S.rotation.x += 0.22 + st * 0.45; m.kneeL.rotation.x += st * 0.5; m.kneeR.rotation.x += st * 0.4; m.head.rotation.x += st * 0.3;
      m.lookT = (m.lookT == null ? 1 + Math.random() * 3 : m.lookT) - dt2; if (m.lookT < -0.7) m.lookT = 1.5 + Math.random() * 3;
      if (m.lookT < 0) { var lb = Math.sin((-m.lookT / 0.7) * Math.PI); m.head.rotation.y += (m.lookSide || 1) * 1.25 * lb; C.rotation.y += (m.lookSide || 1) * 0.35 * lb; } else m.lookSide = Math.random() < 0.5 ? -1 : 1;
      m.elbowL.rotation.x = -1.0 + Math.sin(phase * 1.7) * 0.4; m.elbowR.rotation.x = -1.0 + Math.cos(phase * 1.5) * 0.4;
    }
    // limp: the bad (right) leg barely bends and the hip drops onto the good side
    if ((o.limp || m.limpOn) && walk > 0.05 && P) {
      var stanceR = Math.max(0, -Math.sin(phase));
      m.legR.rotation.x *= 0.45; m.kneeR.rotation.x = 0.08 + m.kneeR.rotation.x * 0.25; m.kneeL.rotation.x += stanceR * 0.25;
      P.rotation.z += 0.09 * stanceR; S.rotation.z -= 0.12 * stanceR; m.fig.position.y -= stanceR * 0.03; m.head.rotation.z -= 0.05 * stanceR;
    }
    if (m.N && root.NH_RIG && !useGB) {
      var NN = m.N, fist = o.panic ? 0.7 : (o.swim ? 0.1 : 0.22 + run * 0.7 + (walk > 0.05 ? 0.08 : 0));
      if (P) { NN.spine1.rotation.set(S.rotation.x * 0.4, S.rotation.y * 0.3, S.rotation.z * 0.4); NN.spine3.rotation.set(S.rotation.x * 0.5 + Math.sin(m.breath || 0) * 0.01, S.rotation.y * 0.4, S.rotation.z * 0.5); NN.neck.rotation.set(m.head.rotation.x * 0.35, m.head.rotation.y * 0.35, 0); }
      root.NH_RIG.curl(NN, 'L', m.curlL != null ? m.curlL : fist); root.NH_RIG.curl(NN, 'R', m.curlR != null ? m.curlR : fist);
      root.NH_RIG.feet(NN, o.swim ? 1 : 0); root.NH_RIG.rhythm(NN);
    }
    if (m.stoop && P && !o.swim) { S.rotation.x += m.stoop; C.rotation.x -= m.stoop * 0.55; m.kneeL.rotation.x += m.stoop * 0.3; m.kneeR.rotation.x += m.stoop * 0.3; }
    if (root.NH_ANIM && !o.sit && !o.swim && m.fig) root.NH_ANIM.loco(m, o.dt || 1 / 60, o.speed != null ? o.speed : walk * 2.2, m.fig.rotation.y);
    if (m.wristL) { m.wristL.rotation.x = -m.elbowL.rotation.x * 0.12 + 0.05; m.wristR.rotation.x = -m.elbowR.rotation.x * 0.12 + 0.05; m.wristL.rotation.z = 0.08; m.wristR.rotation.z = -0.08; }
  }


  var SKIN = [0xE0B896, 0xC68E64, 0x8D5A3B, 0xF0CFAE, 0xA8714C, 0x6E4630];
  // roster entry -> builder look, with defaults by group so the whole ship dresses consistently
  function fromRoster(r) {
    var L = r.look || {}, o = Object.assign({}, L, { id: r.id, traits: r.traits || [], skin: SKIN[L.skin || 0], child: !!L.child, age: r.age, elder: (r.traits || []).indexOf('elderly') >= 0 });
    if (!o.hairStyle) { var h = 0; for (var i = 0; i < r.id.length; i++) h = (h * 31 + r.id.charCodeAt(i)) % 997; o.hairStyle = ['short', 'crop', 'short', 'curly'][h % 4]; }
    if (r.group === 'sponsor' && o.style !== 'gown' && !o.child) o.style = 'suit';
    if (r.group === 'worker' && !o.style) o.style = 'work';
    if (r.group === 'refugee' && o.accent) o.blanket = true;
    if (r.group === 'crew' && !o.style) o.style = 'work';
    if (r.group === 'crew' && o.style === 'work') o.uniform = true;
    // workwear that tells you the job at a glance
    var role = (r.role || '').toLowerCase(), ex = (o.extras || []).slice();
    if (/weld|foreman/.test(role)) { o.style = 'work'; o.uniform = false; o.overalls = o.overalls || 0x3A4A62; o.pants = o.overalls; ex.push('goggles', 'rolled'); }
    else if (/stoker|chief engineer/.test(role) || (/^engineer/.test(role) && r.group === 'crew')) { o.style = 'work'; o.uniform = false; o.boiler = o.boiler || (/chief/.test(role) ? 0x24324A : 0x4A4232); o.cloth = o.boiler; o.pants = o.boiler; ex.push('rolled'); o.grime0 = 0.35; }
    else if (/laundry/.test(role)) { o.style = 'work'; o.uniform = false; ex.push('rolled', 'apron'); o.apronColor = o.apronColor || 0xC8C4BA; }
    else if (/deckhand/.test(role)) { o.hat = o.hat || 'beanie'; o.hatColor = o.hatColor || 0x2A3A52; ex.push('rolled'); }
    else if (/cook|galley/.test(role)) { ex.push('scarf'); o.scarfColor = o.scarfColor || 0x9A2A2A; }
    o.extras = ex;
    return o;
  }
  // hands move while someone talks
  function gesture(m, t, k) { k = k == null ? 1 : k; m.armR.rotation.x += (-0.55 - Math.sin(t * 2.7) * 0.3) * k; m.armR.rotation.z += 0.25 * k; m.elbowR.rotation.x = -1.1 - Math.sin(t * 3.4) * 0.3 * k; m.armL.rotation.x += (-0.2 + Math.sin(t * 2.1 + 1) * 0.15) * k; m.head.rotation.z = Math.sin(t * 1.7) * 0.06 * k; }
  // body language layered on top of a pose: fear trembles, worry clasps, grief slumps
  function emote(m, kind, t) {
    if (kind === 'fear') { var j = Math.sin(t * 41) * 0.012 + Math.sin(t * 29) * 0.008; m.fig.rotation.z += j; m.head.rotation.x += 0.08; m.armL.rotation.z -= 0.1; m.armR.rotation.z += 0.1; m.elbowL.rotation.x = Math.min(m.elbowL.rotation.x, -0.9); m.elbowR.rotation.x = Math.min(m.elbowR.rotation.x, -0.9); }
    else if (kind === 'worried') { m.head.rotation.x += 0.06; }
    else if (kind === 'grief') { m.fig.rotation.x = 0.22; m.head.rotation.x = 0.45; m.armL.rotation.set(-1.9, 0, 0.35); m.armR.rotation.set(-1.9, 0, -0.35); m.elbowL.rotation.x = m.elbowR.rotation.x = -2.1; m.fig.rotation.z = Math.sin(t * 3) * 0.02; }
    else if (kind === 'clasp') { m.armL.rotation.set(-0.45, 0, 0.32); m.armR.rotation.set(-0.45, 0, -0.32); m.elbowL.rotation.x = m.elbowR.rotation.x = -1.25; }
  }
  // reach one hand toward a point given in the figure's local x (>0 = the +x side)
  function reach(m, localX, k) { k = k == null ? 1 : k; if (localX > 0) { m.armR.rotation.x = -0.32 * k; m.armR.rotation.z = 0.5 * k; m.elbowR.rotation.x = -0.2; } else { m.armL.rotation.x = -0.32 * k; m.armL.rotation.z = -0.5 * k; m.elbowL.rotation.x = -0.2; } }
  function hug(m) { m.armL.rotation.set(-1.3, 0, 0.42); m.armR.rotation.set(-1.3, 0, -0.42); m.elbowL.rotation.x = m.elbowR.rotation.x = -1.55; m.head.rotation.x = 0.12; }
  // cloth swings on a spring: trails behind when walking, sways with the step, floats in water
  // per-vertex drape: the hem trails, ripples run around it, legs kick the front, water lifts and wet cloth clings
  function drape(m, c, speed, phase, dt, wade) {
    c.time += dt; c.fr = (c.fr + 1) % 2;
    var p = c.geo.attributes.position, a = p.array, b = c.base, span = Math.max(0.05, c.top - c.bot), t = c.time;
    var sp = Math.min(1.4, speed / 2.2), wet = m.wetK || 0, amp = (1 - wet * 0.6), hair = c.kind === 'hair';
    var trail = sp * (c.kind === 'skirt' ? 0.085 : 0.06) * amp, sway = Math.sin(phase) * 0.028 * Math.min(1, sp * 1.5) * amp;
    var kickL = Math.max(0, Math.sin(phase)) * sp, kickR = Math.max(0, -Math.sin(phase)) * sp;
    var bill = wade > 0.35 && !hair ? Math.min(0.3, (wade - 0.35) * 0.35) : 0, cling = wet * (wade < 0.35 ? 0.13 : 0);
    var flut = (0.004 + sp * 0.012) * amp;
    // what never changes for a vertex (how far out and round it sits, how far down the cloth) is worked out once
    var pre = c.pre; if (!pre) { pre = c.pre = new Float64Array(a.length / 3 * 5); for (var q = 0, j0 = 0; q < a.length; q += 3, j0 += 5) { var hq = Math.max(0, Math.min(1, (c.top - b[q + 1]) / span)); pre[j0] = Math.hypot(b[q], b[q + 2]); pre[j0 + 1] = Math.atan2(b[q + 2], b[q]); pre[j0 + 2] = hq; pre[j0 + 3] = Math.pow(hq, 1.5); pre[j0 + 4] = Math.exp(-Math.pow(Math.abs(b[q]) - c.hipX, 2) / 0.004); } }
    for (var i = 0, j = 0; i < a.length; i += 3, j += 5) {
      var x = b[i], y = b[i + 1], z = b[i + 2], h = pre[j + 2], r = pre[j];
      if (r < 0.0001) continue;
      var ang = pre[j + 1], h2 = h * h, h15 = pre[j + 3];
      var nr = r * (1 + bill * h - cling * h) + Math.sin(ang * 7 + t * 5.5 + phase * 0.5) * flut * h2 + Math.sin(ang * 3 - t * 2.1) * 0.004 * h2;
      var nx = x / r * nr, nz = z / r * nr;
      nz -= trail * h15; nx += sway * h15;
      if (c.kind === 'skirt' && z > 0) { var side = x < 0 ? kickL : kickR, near = pre[j + 4]; nz += side * 0.11 * h * near; }
      a[i] = nx; a[i + 1] = y + (bill > 0 ? bill * 0.15 * h2 : 0); a[i + 2] = nz;
    }
    p.needsUpdate = true; if (c.fr === 0) c.geo.computeVertexNormals();
  }
  function clothTick(m, speed, phase, dt, wade) {
    if (!m.cloths || !m.cloths.length) return;
    dt = Math.min(0.05, dt || 0.016);
    m.cloths.forEach(function (c) {
      var heavy = c.kind === 'blanket' ? 0.6 : (c.kind === 'skirt' ? 1 : (c.kind === 'hair' ? 1.3 : 0.8));
      var tx = Math.min(0.32, speed * 0.09) * heavy + (wade > 0.2 ? 0.1 : 0), tz = Math.sin(phase) * 0.06 * Math.min(1, speed / 2) * heavy;
      if (wade > 0.3 && c.kind === 'skirt') { tx += Math.sin(phase * 0.5 + 1) * 0.05; }
      if (c.kind === 'hair') { tx = Math.min(0.5, speed * 0.12) - (wade > 1.3 ? 0.9 : 0); tz = Math.sin(phase * 0.5) * 0.08 * Math.min(1, speed / 2); if (m.wetK > 0.5 && wade < 1.3) { tx *= 0.3; tz *= 0.3; } }
      c.vx += (tx - c.x) * 40 * dt; c.vz += (tz - c.z) * 40 * dt; c.vx *= 0.86; c.vz *= 0.86; c.x += c.vx * dt * 8; c.z += c.vz * dt * 8;
      c.p.rotation.x = c.geo ? c.x * 0.45 : c.x; c.p.rotation.z = c.geo ? c.z * 0.5 : c.z;
      if (c.geo && !m.clothFar && !(m.avatar && m.avatar.on)) drape(m, c, speed, phase, dt, wade); // not for cloth that is hidden under a realistic body, or far away
      var fl = wade > 0.35 && c.kind === 'skirt' ? 1 + Math.min(0.35, (wade - 0.35) * 0.4) : 1; c.p.scale.set(fl, 1, fl);
    });
  }
  // one small habit each, played every few seconds while standing still
  function habit(m, kind, t, dt) {
    if (!kind) return false;
    m.habitT -= dt || 0.016;
    if (m.habitT > 1.8) return false;
    if (m.habitT < 0) { m.habitT = 6 + Math.random() * 6; return false; }
    var k = Math.sin(Math.max(0, Math.min(1, (1.8 - m.habitT) / 1.8)) * Math.PI), w = Math.sin(t * 9) * 0.06;
    function armTo(arm, el, x, z, e) { arm.rotation.x += (x - arm.rotation.x) * k; arm.rotation.z += (z - arm.rotation.z) * k; el.rotation.x += (e - el.rotation.x) * k; }
    if (kind === 'pearls' || kind === 'collar') armTo(m.armR, m.elbowR, -0.6, -0.55, -2.4 + w);
    else if (kind === 'pocket') armTo(m.armR, m.elbowR, -0.35, -0.35, -1.3 + w);
    else if (kind === 'headphones' || kind === 'cap' || kind === 'hair') armTo(m.armR, m.elbowR, -2.4, 0.2, -1.9 + w);
    else if (kind === 'glasses') armTo(m.armR, m.elbowR, -1.1, -0.45, -2.6);
    else if (kind === 'watch') { armTo(m.armL, m.elbowL, -0.9, 0.35, -1.7); m.head.rotation.x += 0.3 * k; }
    else if (kind === 'wring' || kind === 'pray') { armTo(m.armL, m.elbowL, -0.5, 0.33, kind === 'pray' ? -1.9 : -1.3 + w); armTo(m.armR, m.elbowR, -0.5, -0.33, kind === 'pray' ? -1.9 : -1.3 - w); if (kind === 'pray') m.head.rotation.x += 0.25 * k; }
    else if (kind === 'look') { m.head.rotation.y = Math.sin(t * 1.4) * 0.6 * k; }
    else if (kind === 'cough') { armTo(m.armR, m.elbowR, -0.7, -0.4, -2.3); m.fig.rotation.x += Math.abs(Math.sin(t * 14)) * 0.08 * k; }
    else if (kind === 'belly') { armTo(m.armL, m.elbowL, -0.3, 0.2, -1.2); armTo(m.armR, m.elbowR, -0.3, -0.2, -1.2); }
    else if (kind === 'stretch') { armTo(m.armL, m.elbowL, 0.5, -0.2, -1.6); armTo(m.armR, m.elbowR, 0.5, 0.2, -1.6); m.fig.rotation.x -= 0.08 * k; }
    else if (kind === 'tools' || kind === 'satchel') armTo(m.armR, m.elbowR, -0.15, 0.25, -0.6);
    else if (kind === 'clutch') { armTo(m.armL, m.elbowL, -0.6, 0.3, -1.6); armTo(m.armR, m.elbowR, -0.6, -0.3, -1.6); }
    return true;
  }
  // ---- polish: smoothed joints, wet clothes and hair, shivering
  var JOINTS = ['legL', 'kneeL', 'legR', 'kneeR', 'armL', 'elbowL', 'armR', 'elbowR', 'torso', 'head', 'pelvis', 'spine', 'chest', 'ankleL', 'ankleR', 'wristL', 'wristR'];
  function support(m, side) { var a = side < 0 ? m.armL : m.armR, e = side < 0 ? m.elbowL : m.elbowR; a.rotation.set(-0.35, 0, side * -1.75); e.rotation.x = -1.1; }
  function cough(m, k, t) { if (k <= 0) return; var j = Math.max(0, Math.sin(t * 9)) * k; if (m.spine) m.spine.rotation.x += 0.25 * j; m.head.rotation.x += 0.2 * j; m.armR.rotation.set(-2.0, 0, 0.35); m.elbowR.rotation.x = -2.1; if (m.face) m.face.m.scale.y = 0.3 + j * 0.6; }
  function look(m, wx, wz, k) {
    if (!m.face || !m.face.pL) return; var fig = m.fig, rp = m.root.position, a = Math.atan2(wx - rp.x, wz - rp.z) - fig.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a));
    var head = Math.max(-0.7, Math.min(0.7, a)) * (k == null ? 1 : k), eyes = Math.max(-0.45, Math.min(0.45, a - head * 0.6));
    m._lookY = (m._lookY || 0) + (head * 0.6 - (m._lookY || 0)) * 0.15; m.head.rotation.y = m._lookY; m._eyeY = (m._eyeY || 0) + (eyes - (m._eyeY || 0)) * 0.5; m.face.pL.rotation.y = m.face.pR.rotation.y = m._eyeY;
  }
  function cry(m, on, t, dt) {
    if (!m.face || !m.face.tL) return; var f = m.face; f.cryK = Math.max(0, Math.min(1, (f.cryK || 0) + (on ? dt : -dt * 0.3)));
    f.tearM.opacity = f.cryK * 0.75; var y = -0.004 - ((t * 0.04) % 0.05); f.tL.position.y = y; f.tR.position.y = -0.004 - ((t * 0.04 + 0.025) % 0.05);
  }
  function snap(m) { var s = m._snap || (m._snap = {}); JOINTS.forEach(function (j) { var o = m[j]; if (!o) return; var r = s[j] || (s[j] = [0, 0, 0, false]); r[0] = o.rotation.x; r[1] = o.rotation.y; r[2] = o.rotation.z; }); }
  function smooth(m, dt, rate) {
    var s = m._snap; if (!s) return; var k = Math.min(1, dt * (rate || 14));
    JOINTS.forEach(function (j) { var o = m[j], r = s[j]; if (!o || !r) return; if (!r[3]) { r[3] = true; return; } o.rotation.x = r[0] + (o.rotation.x - r[0]) * k; o.rotation.y = r[1] + (o.rotation.y - r[1]) * k; o.rotation.z = r[2] + (o.rotation.z - r[2]) * k; });
  }
  function turn(m, target, dt) { var cur = m.fig.rotation.y, d = Math.atan2(Math.sin(target - cur), Math.cos(target - cur)); m.fig.rotation.y = cur + d * Math.min(1, dt * 10); }
  function AVS_TONE(o) { return !(o.id === 'ezra' || o.id === 'noor' || o.id === 'ila'); }
  function wet(m, level, dt) {
    m.wetK = Math.max(level > (m.wetK || 0) ? level : 0, (m.wetK || 0) - dt * 0.004);
    var k = m.wetK; if (m.avatar && root.NH_AVATAR) root.NH_AVATAR.wear(m, m.soot || 0, k, m.oil || 0); if (k < 0.02 && !m._wetMats) return;
    var key = Math.round(k * 25); if (key !== m._wetKey) { m._wetKey = key; tint(m); }
    m.cloths && m.cloths.forEach(function (c) { if (c.p && c.p.rotation) c.p.rotation.x *= 1 - 0.5 * k; });
    if (m.fringe) m.fringe.scale.y = 1 - 0.35 * k;
  }
  // colour of every cloth and skin material: darker when wet, pulled toward soot and engine oil as the night goes on
  var SOOT = typeof T !== 'undefined' ? new T.Color(0x241C16) : null;
  function tint(m) {
    var wk = m.wetK || 0, g = Math.min(0.7, 0.45 * (m.soot || 0) + 0.35 * (m.oil || 0));
    if (wk < 0.02 && g < 0.02 && !m._wetMats) return;
    if (!m._wetMats) { m._wetMats = []; m.root.traverse(function (o) { if (!o.isMesh || !o.material || o === m.ring || o.material.transparent && o.material.opacity < 0.5) return; if (o.material.isMeshBasicMaterial) return; if (!o.visible && o.userData.nhHidden) return; if (Array.isArray(o.material)) { o.material = o.material.map(function (mt) { var c2 = mt.clone(); if (!c2.transparent) m._wetMats.push({ mt: c2, c: c2.color.clone(), r: c2.roughness }); return c2; }); return; } o.material = o.material.clone(); m._wetMats.push({ mt: o.material, c: o.material.color.clone(), r: o.material.roughness }); }); }
    m._wetMats.forEach(function (w) { w.mt.color.copy(w.c).multiplyScalar(1 - 0.38 * wk).lerp(SOOT, g); if (w.r != null) w.mt.roughness = w.r - (w.r - 0.3) * wk; });
  }
  // ---- the night on their bodies: soot and oil smudges, cuts and blood that stay, and exhaustion
  var WEARTEX = {};
  function wearTex(kind) {
    if (WEARTEX[kind] || typeof document === 'undefined') return WEARTEX[kind];
    return WEARTEX[kind] = canvasTex(64, 64, function (x, w, h) {
      x.clearRect(0, 0, w, h);
      function spot(px, py, r, col) { var g2 = x.createRadialGradient(px, py, 0, px, py, r); g2.addColorStop(0, col); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, h); }
      if (kind === 'smudge') for (var i = 0; i < 26; i++) spot(w / 2 + (Math.random() - 0.5) * w * 0.6, h / 2 + (Math.random() - 0.5) * h * 0.4, 4 + Math.random() * 12, 'rgba(20,16,12,0.5)');
      else if (kind === 'stain') for (var j = 0; j < 14; j++) spot(w / 2 + (Math.random() - 0.5) * w * 0.5, h / 2 + (Math.random() - 0.5) * h * 0.5, 5 + Math.random() * 14, 'rgba(90,8,10,0.7)');
      else if (kind === 'cut') { x.lineCap = 'round'; x.strokeStyle = 'rgba(130,12,14,0.95)'; x.lineWidth = 4; x.beginPath(); x.moveTo(10, 26); x.quadraticCurveTo(32, 22, 54, 30); x.stroke(); x.strokeStyle = 'rgba(55,0,0,0.95)'; x.lineWidth = 1.5; x.stroke(); var g3 = x.createLinearGradient(0, 28, 0, 64); g3.addColorStop(0, 'rgba(120,10,12,0.85)'); g3.addColorStop(1, 'rgba(120,10,12,0)'); x.fillStyle = g3; x.fillRect(29, 28, 4, 34); }
    });
  }
  function decal(par, kind, x, y, z, sx, sy, ry, rz) { var mt = new T.MeshBasicMaterial({ map: wearTex(kind), transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 }), d = new T.Mesh(new T.PlaneGeometry(sx, sy), mt); d.position.set(x, y, z); d.rotation.set(0, ry || 0, rz || 0); d.renderOrder = 2; par.add(d); return d; }
  // soot and oil: 0..1 each, built up by the page from where you've been (fires, engine decks)
  function wear(m, soot, oil) {
    soot = Math.max(0, Math.min(1, soot)); oil = Math.max(0, Math.min(1, oil + (m.grime0 || 0)));
    var key = Math.round(soot * 20) + '/' + Math.round(oil * 20); if (key === m._wearKey) return; m._wearKey = key; m.soot = soot; m.oil = oil;
    if (m.avatar && root.NH_AVATAR) root.NH_AVATAR.wear(m, soot, m.wetK || 0, oil);
    if ((soot > 0.05 || oil > 0.1) && !m._smudge && m.head && !m.avatar) m._smudge = [decal(m.head, 'smudge', 0.01, 0.055, 0.097, 0.09, 0.05), decal(m.head, 'smudge', -0.05, -0.035, 0.084, 0.06, 0.05, -0.5), decal(m.head, 'smudge', 0.052, -0.03, 0.083, 0.05, 0.045, 0.5), decal(m.chest || m.torso, 'smudge', 0.03, 0.02, 0.118, 0.15, 0.17)];
    if (m._smudge) m._smudge.forEach(function (d, i) { d.material.opacity = Math.min(0.85, (i < 3 ? soot + oil * 0.4 : Math.max(soot, oil)) * 0.9); });
    tint(m);
  }
  // a cut that stays: brow, cheek, forearm, or blood through the shirt
  var CUTS = [['brow', 0.035, 0.07, 0.097, 0.055, 0.07, 0, -0.25], ['cheek', -0.054, -0.015, 0.084, 0.045, 0.06, -0.5, 0.2], ['shirt', 0.05, -0.02, 0.118, 0.11, 0.12, 0, 0]];
  function cut(m, where) {
    m.cuts = m.cuts || []; if (m.cuts.length >= 4) return;
    var spec = where ? CUTS.filter(function (c) { return c[0] === where; })[0] : CUTS[m.cuts.length % CUTS.length]; if (!spec) return;
    if (spec[0] === 'shirt' && m.avatar) { m.grime0 = Math.min(0.6, (m.grime0 || 0) + 0.25); return; }
    if (spec[0] === 'shirt') { var st = decal(m.chest || m.torso, 'stain', spec[1], spec[2], spec[3], spec[4], spec[5]); st.material.opacity = 0.85; m.cuts.push(st); return; }
    if (m.avatar && root.NH_AVATAR) { var ad = root.NH_AVATAR.cut(m, spec[0], wearTex('cut')); if (ad) m.cuts.push(ad); return; }
    if (!m.head) return; var d = decal(m.head, 'cut', spec[1], spec[2], spec[3], spec[4], spec[5], spec[6], spec[7]); d.material.opacity = 0.95; m.cuts.push(d);
  }
  // exhaustion 0..1: shoulders and head drop, the back rounds, breathing gets heavy and fast
  function tired(m, k, t) {
    if (!(k > 0.05)) return; m.tiredK = k;
    if (m.spine) m.spine.rotation.x += 0.16 * k; if (m.chest) m.chest.rotation.x += 0.06 * k;
    m.head.rotation.x += 0.1 * k + Math.sin(t * 2.6) * 0.02 * k;
    if (m.armL) { m.armL.rotation.z -= 0.04 * k; m.armR.rotation.z += 0.04 * k; }
    if (m.torso) { var b = Math.sin(t * (2.2 + 2.6 * k)); m.torso.scale.x *= 1 + b * 0.02 * k; m.torso.scale.z *= 1 + b * 0.03 * k; }
  }
  function shiver(m, k, t) { if (k < 0.3) return; m.fig.rotation.z += Math.sin(t * 38 + m.breath) * 0.012 * k; m.torso.rotation.x += Math.sin(t * 31) * 0.01 * k; if (m.armL) { m.armL.rotation.z -= 0.15 * k; m.armR.rotation.z += 0.15 * k; m.elbowL.rotation.x = Math.min(m.elbowL.rotation.x, -1.3 * k); m.elbowR.rotation.x = Math.min(m.elbowR.rotation.x, -1.3 * k); } }
  // ================= THE FAR FIGURE =================
  // Everyone too far off to read as a person is one small built figure (about 300 triangles), and all of them together
  // are ONE draw call: an instanced mesh whose instances carry their own colours (legs, torso, skin, hair), a walk phase
  // (the legs and arms swing in the vertex shader) and a dissolve (the same screen-door pattern the realistic bodies use,
  // inverted, so the two cross-fade without sorting). farCrowd(cap) -> { mesh, begin(), add(...), end() }.
  function farCrowd(cap) {
    cap = cap || 96; var P = [], NR = [], PT = [], SW = [], mx = new T.Matrix4(), v = new T.Vector3(), nm = new T.Matrix3();
    function put(geo, x, y, z, sx, sy, sz, part, side, piv) {
      var g = geo.index ? geo.toNonIndexed() : geo; mx.compose(new T.Vector3(x, y, z), new T.Quaternion(), new T.Vector3(sx, sy, sz)); nm.getNormalMatrix(mx);
      var p = g.attributes.position, n = g.attributes.normal;
      for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mx); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); NR.push(v.x, v.y, v.z); PT.push(part); SW.push(side, piv); }
      geo.dispose(); if (g !== geo) g.dispose();
    }
    // a figure one unit tall, feet at 0
    var leg = function () { return new T.CylinderGeometry(0.056, 0.036, 0.48, 6, 1); }, arm = function () { return new T.CylinderGeometry(0.038, 0.027, 0.34, 5, 1); };
    put(leg(), -0.062, 0.24, 0, 1, 1, 1, 0, 1, 0.48); put(leg(), 0.062, 0.24, 0, 1, 1, 1, 0, -1, 0.48);
    put(new T.BoxGeometry(0.11, 0.035, 0.16), -0.062, 0.018, 0.03, 1, 1, 1, 0, 1, 0.48); put(new T.BoxGeometry(0.11, 0.035, 0.16), 0.062, 0.018, 0.03, 1, 1, 1, 0, -1, 0.48);
    put(new T.CylinderGeometry(0.128, 0.105, 0.36, 8, 1), 0, 0.655, 0, 1, 1, 0.62, 1, 0, 0);
    put(new T.SphereGeometry(0.05, 5, 3), -0.15, 0.805, 0, 1, 1, 1, 1, 0, 0); put(new T.SphereGeometry(0.05, 5, 3), 0.15, 0.805, 0, 1, 1, 1, 1, 0, 0);
    put(arm(), -0.172, 0.645, 0, 1, 1, 1, 1, -1, 0.815); put(arm(), 0.172, 0.645, 0, 1, 1, 1, 1, 1, 0.815);
    put(new T.SphereGeometry(0.031, 4, 3), -0.172, 0.455, 0.005, 1, 1.25, 1, 2, -1, 0.815); put(new T.SphereGeometry(0.031, 4, 3), 0.172, 0.455, 0.005, 1, 1.25, 1, 2, 1, 0.815);
    put(new T.CylinderGeometry(0.034, 0.042, 0.06, 5, 1), 0, 0.855, 0, 1, 1, 1, 2, 0, 0);
    put(new T.SphereGeometry(0.072, 7, 5), 0, 0.925, 0.004, 0.9, 1.1, 1, 2, 0, 0);
    put(new T.SphereGeometry(0.078, 7, 4, 0, Math.PI * 2, 0, Math.PI * 0.52), 0, 0.93, -0.01, 0.94, 1.1, 1.04, 3, 0, 0);
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(NR, 3)); geo.setAttribute('aPart', new T.Float32BufferAttribute(PT, 1)); geo.setAttribute('aSw', new T.Float32BufferAttribute(SW, 2));
    var cols = [0, 1, 2, 3].map(function (k) { var a = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3); a.setUsage(T.DynamicDrawUsage); geo.setAttribute('aC' + k, a); return a; });
    var anim = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3); anim.setUsage(T.DynamicDrawUsage); geo.setAttribute('aAnim', anim);
    var mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0 }); // the same lighting model as the realistic bodies, so the two match in the same light
    mat.onBeforeCompile = function (sh) {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPart; attribute vec2 aSw; attribute vec3 aC0; attribute vec3 aC1; attribute vec3 aC2; attribute vec3 aC3; attribute vec3 aAnim; varying vec3 vNhC; varying float vNhF;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNhC = aPart < 0.5 ? aC0 : (aPart < 1.5 ? aC1 : (aPart < 2.5 ? aC2 : aC3)); vNhF = aAnim.z;\nfloat nhA = sin(aAnim.x) * aAnim.y * aSw.x, nhCs = cos(nhA), nhSn = sin(nhA); vec3 nhP = transformed - vec3(0.0, aSw.y, 0.0);\ntransformed = vec3(nhP.x, nhP.y * nhCs - nhP.z * nhSn, nhP.y * nhSn + nhP.z * nhCs) + vec3(0.0, aSw.y, 0.0);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNhC; varying float vNhF;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vNhC;\nif (vNhF < 0.999 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) >= vNhF) discard;');
    };
    mat.customProgramCacheKey = function () { return 'nhfar'; };
    var mesh = new T.InstancedMesh(geo, mat, cap); mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    var n = 0, pos = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    return { mesh: mesh, cap: cap, tris: P.length / 9,
      begin: function () { n = 0; },
      // x, y, z in the mesh's parent space; ry facing; h height; c = { legs, torso, skin, hair } (THREE.Color); phase/amp of the walk; k 0..1 how much is showing
      add: function (x, y, z, ry, h, c, phase, amp, k) {
        if (n >= cap) return; pos.set(x, y, z); q.setFromAxisAngle(up, ry); sc.set(h, h, h); mx.compose(pos, q, sc); mesh.setMatrixAt(n, mx);
        cols[0].setXYZ(n, c.legs.r, c.legs.g, c.legs.b); cols[1].setXYZ(n, c.torso.r, c.torso.g, c.torso.b); cols[2].setXYZ(n, c.skin.r, c.skin.g, c.skin.b); cols[3].setXYZ(n, c.hair.r, c.hair.g, c.hair.b);
        anim.setXYZ(n, phase || 0, amp || 0, k == null ? 1 : k); n++;
      },
      end: function () { mesh.count = n; if (n) { mesh.instanceMatrix.needsUpdate = true; cols.forEach(function (a) { a.needsUpdate = true; }); anim.needsUpdate = true; } return n; } };
  }
  // ================= THE LIGHT FIGURE (look.lite) =================
  // A built figure is about a hundred meshes and 16,000 triangles: right for a face across a table, far too much for a
  // guest across a ballroom. make({ lite: true }) also bakes the same figure into ONE mesh: every part at a fraction of
  // its triangles, coloured per vertex, each vertex stuck to the joint its part hangs from (rigid skinning on the same
  // rig), so it stands, sits, walks and dances exactly as the full figure does. NH_PEOPLE.lod(m, 1) shows the light
  // copy and takes the hundred parts out of the scene (nothing to cull or to move); lod(m, 0) puts them back; lod(m, 2)
  // shows a second, lighter copy for people right across a room.
  // What the light copy does not have: cloth and skin textures, a moving face, cloth drape. Pages decide the distance.
  var LITEG = {}, LITEM = null, LITESH = null, LITE_STATS = { figures: 0, tris: 0, farTris: 0, on: 0, ms: 0 };
  function pick(n, want) { var out = [], last = -1; want = Math.max(1, Math.min(n, want)); for (var k = 0; k <= want; k++) { var v = Math.round(k * n / want); if (v !== last) out.push(v); last = v; } return out; }
  // the same shape with fewer rows and columns: lathes (heads, limbs, gowns, capsules), spheres and rings are all grids of vertices
  function liteGeo(geo, far) {
    var key = geo.uuid + (far ? 'f' : ''), c = LITEG[key]; if (c !== undefined) return c || geo;
    var P = geo.parameters, ty = geo.type, pos = geo.attributes.position, nor = geo.attributes.normal, n = pos.count, R = 0, C = 0, at = null, pr = null, pc = null, flip = false;
    if (P && geo.index && nor) {
      // how much to keep goes by the size of the part: an eyelid or a curl keeps a third of its rows, a gown half
      if (!geo.boundingSphere) geo.computeBoundingSphere(); var rad = geo.boundingSphere.radius, f = far ? (rad < 0.03 ? 0.25 : rad < 0.25 ? 0.3 : 0.36) : (rad < 0.03 ? 0.34 : rad < 0.25 ? 0.42 : 0.5);
      if (ty === 'LatheGeometry' || ty === 'CapsuleGeometry') {
        var segs = ty === 'CapsuleGeometry' ? P.radialSegments : P.segments, np = n / (segs + 1), twig = ty === 'CapsuleGeometry' && P.radius < 0.015; // fingers
        if (np === Math.floor(np) && np >= 2) { R = segs; C = np - 1; at = function (r, cc) { return r * np + cc; }; pr = pick(R, Math.min(far ? 12 : 18, Math.max(twig || far && R <= 8 ? 3 : (R <= 8 || far ? 4 : 5), Math.round(R * f)))); pc = pick(C, twig ? 2 : (C <= (far ? 2 : 3) ? C : Math.min(far ? 6 : 10, Math.max(far ? 2 : 3, Math.round(C * f))))); }
      } else if (ty === 'SphereGeometry' && n === (P.widthSegments + 1) * (P.heightSegments + 1)) {
        R = P.heightSegments; C = P.widthSegments; at = function (r, cc) { return r * (C + 1) + cc; }; pr = pick(R, Math.max(P.thetaLength < 3 ? 2 : 3, Math.round(R * f))); pc = pick(C, Math.max(4, Math.round(C * f)));
      } else if (ty === 'TorusGeometry' && n === (P.radialSegments + 1) * (P.tubularSegments + 1)) {
        R = P.radialSegments; C = P.tubularSegments; at = function (r, cc) { return r * (C + 1) + cc; }; pr = pick(R, 3); pc = pick(C, Math.max(far ? 4 : 5, Math.round(C * f))); flip = true;
      }
    }
    if (!at || pr.length * pc.length >= n) { LITEG[key] = null; return geo; }
    var np2 = [], nn2 = [], ix = [], W = pc.length, a = pos.array, b = nor.array;
    for (var i = 0; i < pr.length; i++) for (var j = 0; j < W; j++) { var v = at(pr[i], pc[j]) * 3; np2.push(a[v], a[v + 1], a[v + 2]); nn2.push(b[v], b[v + 1], b[v + 2]); }
    function same(p, q) { return np2[p * 3] === np2[q * 3] && np2[p * 3 + 1] === np2[q * 3 + 1] && np2[p * 3 + 2] === np2[q * 3 + 2]; }
    function tri(p, q, r) { if (same(p, q) || same(q, r) || same(p, r)) return; if (flip) ix.push(p, r, q); else ix.push(p, q, r); }
    for (var i2 = 0; i2 < pr.length - 1; i2++) for (var j2 = 0; j2 < W - 1; j2++) { var p00 = i2 * W + j2, p01 = p00 + 1, p10 = p00 + W, p11 = p10 + 1; tri(p00, p10, p11); tri(p00, p11, p01); }
    var out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(np2, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nn2, 3)); out.setIndex(ix);
    return LITEG[key] = out;
  }
  // the average colour of a painted texture (fabric weave, hair strands, the iris), so the light copy matches without it
  function texAvg(tex) {
    if (!tex) return null; if (tex.userData.nhAvg) return tex.userData.nhAvg; var out = [0.75, 0.75, 0.75];
    try { var im = tex.image, w = Math.min(32, im.width), h = Math.min(32, im.height), cv = document.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext('2d'); x.drawImage(im, 0, 0, w, h); var d = x.getImageData(0, 0, w, h).data, s = [0, 0, 0];
      for (var i = 0; i < d.length; i += 4) for (var k = 0; k < 3; k++) s[k] += Math.pow(d[i + k] / 255, 2.2); out = s.map(function (v) { return v / (d.length / 4); }); } catch (e) {}
    return tex.userData.nhAvg = out;
  }
  function liteColor(mt, out) {
    out.copy(mt.color); var av = texAvg(mt.map); if (av) { out.r *= av[0]; out.g *= av[1]; out.b *= av[2]; }
    if (mt.emissive) { out.r += mt.emissive.r * 0.6; out.g += mt.emissive.g * 0.6; out.b += mt.emissive.b * 0.6; }
    if (mt.isMeshBasicMaterial) out.multiplyScalar(0.8); // unlit parts (the whites of the eyes) are lit in the light copy
    return out;
  }
  function liteBuild(m) {
    var g = m.fig, N = m.N; if (!N || typeof document === 'undefined') return null;
    m.root.updateMatrixWorld(true);
    var joints = [], jix = new Map(); Object.keys(N).forEach(function (k) { jix.set(N[k], -1); });
    var inv = new T.Matrix4().copy(g.matrixWorld).invert(), mx = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3(), col = new T.Color(), sc = new T.Vector3(), parts = [];
    g.traverse(function (o) { if (o.isMesh && o !== m.ring) parts.push(o); });
    if (!LITEM) { LITEM = painterly(new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.8, metalness: 0, side: T.DoubleSide })); LITEM.customProgramCacheKey = function () { return 'nh-painterly-lite'; }; }
    // two copies: "near" (about 2,300 triangles, good from three metres) and "far" (under half of that, no fingers, for across the room)
    function bake(far) {
      var P = [], NR = [], CL = [], SI = [], IX = [], base = 0;
      parts.forEach(function (o) {
        var mt = o.material, shown = true, j = null;
        for (var x = o; x && x !== g; x = x.parent) { if (!x.visible) shown = false; if (!j && x !== o && jix.has(x)) j = x; }
        if (!shown || !mt || !mt.color || Array.isArray(mt) || (mt.transparent && mt.opacity < 0.5)) return;
        if (far && o.geometry.type === 'CapsuleGeometry' && o.geometry.parameters.radius < 0.015) return; // fingers
        var geo = liteGeo(o.geometry, far); if (!geo.attributes.normal) return;
        mx.multiplyMatrices(inv, o.matrixWorld); sc.setFromMatrixScale(mx);
        if (!geo.boundingSphere) geo.computeBoundingSphere(); if (geo.boundingSphere.radius * Math.max(sc.x, sc.y, sc.z) < 0.0085) return; // buttons, nostrils, glints: nothing at this distance
        j = j || N.pelvis; var bi = jix.get(j); if (bi < 0) { bi = joints.length; joints.push(j); jix.set(j, bi); }
        nm.getNormalMatrix(mx); liteColor(mt, col);
        var p = geo.attributes.position, n = geo.attributes.normal;
        for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mx); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); NR.push(v.x, v.y, v.z); CL.push(col.r, col.g, col.b); SI.push(bi, 0, 0, 0); }
        if (geo.index) { var ia = geo.index.array; for (var q = 0; q < ia.length; q += 3) { IX.push(base + ia[q], base + ia[q + 1], base + ia[q + 2]); } }
        else for (var q2 = 0; q2 < p.count; q2 += 3) IX.push(base + q2, base + q2 + 1, base + q2 + 2);
        base += p.count;
      });
      if (!IX.length) return null;
      var geo2 = new T.BufferGeometry(), nv = P.length / 3, sw = new Float32Array(nv * 4); for (var w = 0; w < nv; w++) sw[w * 4] = 1;
      geo2.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo2.setAttribute('normal', new T.Float32BufferAttribute(NR, 3)); geo2.setAttribute('color', new T.Float32BufferAttribute(CL, 3));
      geo2.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4)); geo2.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); geo2.setIndex(IX);
      geo2.boundingSphere = new T.Sphere(new T.Vector3(0, 0.85, 0), 1.6); // generous: a seated or reaching figure must never be culled while part of it shows
      var sm = new T.SkinnedMesh(geo2, LITEM); sm.castShadow = true; sm.visible = false; sm.name = far ? 'nhFar' : 'nhLite'; sm.userData.tris = IX.length / 3; g.add(sm); return sm;
    }
    var near = bake(false), farM = bake(true); if (!near || !farM) return null;
    var sk = new T.Skeleton(joints); near.bind(sk); farM.bind(sk, near.bindMatrix);
    m.lite = { mesh: near, far: farM, parts: parts.map(function (o) { return [o, o.parent, o.visible, o.castShadow]; }), on: false, level: 0, proxy: false, tris: near.userData.tris, farTris: farM.userData.tris };
    LITE_STATS.figures++; LITE_STATS.tris += m.lite.tris; LITE_STATS.farTris += m.lite.farTris;
    return m.lite;
  }
  // proxy (for pages with shadows on): while the full figure shows, the light copy still casts its shadow for it, so the
  // shadow pass draws one mesh per person instead of a hundred. The copy is then in the picture pass too, but writes nothing.
  // level: 0 / false = the full figure, 1 / true = the near copy, 2 = the far copy.
  function lod(m, level, proxy) {
    var L = m.lite; if (!L) return false; level = level === true ? 1 : (level | 0); var on = level > 0; proxy = !on && !!proxy;
    if (L.level === level && L.proxy === proxy) return false;
    if (!LITESH) LITESH = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    if (L.proxy !== proxy) { L.proxy = proxy; for (var k = 0; k < L.parts.length; k++) L.parts[k][0].castShadow = proxy ? false : L.parts[k][3]; }
    L.level = level; L.mesh.visible = level === 1; L.far.visible = level === 2 || proxy; L.far.material = proxy ? LITESH : LITEM; // the shadow stand-in is the far copy
    if (L.on === on) return true; L.on = on; m.clothFar = on; LITE_STATS.on += on ? 1 : -1;
    for (var i = 0; i < L.parts.length; i++) { var o = L.parts[i][0]; if (o.children.length) { o.visible = on ? false : L.parts[i][2]; continue; } if (on) { L.parts[i][1] = o.parent || L.parts[i][1]; if (o.parent) o.parent.remove(o); } else if (L.parts[i][1]) L.parts[i][1].add(o); }
    return true;
  }
  root.NH_PEOPLE = { lod: lod, liteStats: LITE_STATS, farCrowd: farCrowd, wear: wear, cut: cut, tired: tired, tint: tint, support: support, cough: cough, look: look, cry: cry, snap: snap, smooth: smooth, turn: turn, wet: wet, shiver: shiver, clothTick: clothTick, habit: habit, emote: emote, reach: reach, hug: hug, gesture: gesture, GAITS: GAITS, make: make, express: express, bend: bend, fromRoster: fromRoster, SKIN: SKIN, setStyle: setStyle, STYLES: STYLES, BUILDS: BUILDS, style: function () { return STYLE_NAME; } };
})(typeof window !== 'undefined' ? window : this);
