// Half Up Front: everything you can see. Felt puppets, junk, sets.
// Nothing here knows the rules of the game; game.js asks for models and moves them.
'use strict';
const Art = (() => {
  const T = THREE;
  // hex colours below are what you see on screen; the renderer lights them in linear space
  if ('enabled' in T.ColorManagement) T.ColorManagement.enabled = true; else T.ColorManagement.legacyMode = false;

  // ---------- materials ----------
  // One shader patch gives felt its fibres and fuzzy edge, and junk its grime.
  const NOISE = `
    varying vec3 vOP;
    float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
      return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  // Anything standing between a camera and the player it follows gets dithered away.
  const VIEW = { uSpot: { value: new T.Vector3(0, 0, -1) }, uCut: { value: 0 } };
  const CUT_HEAD = 'uniform vec3 uSpot; uniform float uCut;';
  const CUT = `
    if(uCut>.5){ float fd=-uSpot.z, d=vViewPosition.z; if(d<fd-.75){ float tt=d/fd; vec2 off=-vViewPosition.xy-uSpot.xy*tt; float rr=mix(.32,1.2,tt);
      float keep=smoothstep(rr*.62,rr,length(off*vec2(1.,.8))); float dth=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(keep<.995 && keep<dth+.02) discard; } float nr=smoothstep(1.4,3.6,d); if(nr<.995 && nr<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))+.01) discard; }`;
  const mats = [], waterT = { value: 0 };
  function seeThrough(m) {
    const old = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => {
      if (old) old(sh, r); Object.assign(sh.uniforms, VIEW);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + CUT_HEAD).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + CUT);
    }; const k = m.customProgramCacheKey; m.customProgramCacheKey = () => 'cut' + (old ? k.call(m) : ''); mats.push(m); return m;
  }
  function patched(params, grain, bump, rim, scale) {
    const m = new T.MeshStandardMaterial(Object.assign({ vertexColors: true }, params));
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float fib=vn(vOP*vec3(${(26 * scale).toFixed(1)},${(17 * scale).toFixed(1)},${(26 * scale).toFixed(1)}));
          float blot=vn(vOP*${(3.1 * scale).toFixed(1)});
          diffuseColor.rgb*=1.+(fib-.5)*${grain.toFixed(3)}+(blot-.5)*${(grain * .22).toFixed(3)};`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          normal=normalize(normal+(vec3(fib,vn(vOP.zxy*22.),vn(vOP.yzx*22.))-.5)*${bump.toFixed(3)});`)
        .replace('#include <output_fragment>', `
          float rimK=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.2);
          outgoingLight+=diffuseColor.rgb*rimK*${rim.toFixed(3)};
          #include <output_fragment>`);
    };
    m.customProgramCacheKey = () => [grain, bump, rim, scale].join();
    return seeThrough(m);
  }
  const MAT = {
    felt: patched({ roughness: 1 }, .2, .6, .7, 1.6),
    junk: patched({ roughness: .9 }, .26, .16, .06, .7),
    gloss: patched({ roughness: .28, metalness: .08 }, .1, .04, .12, .5),
    glow: new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(1.9, 1.9, 1.9) }),
    water: seeThrough(new T.MeshStandardMaterial({ vertexColors: true, roughness: .04, metalness: .1 })),
    clear: seeThrough(new T.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .5, roughness: .08, depthWrite: false })),
    lawn: patched({ roughness: 1 }, .5, .5, .1, .12),
    metal: patched({ roughness: .32, metalness: .85 }, .16, .08, 0, .5),
    window: new T.MeshBasicMaterial({ vertexColors: true })
  };
  { const W = MAT.water, cut = W.onBeforeCompile; W.onBeforeCompile = (sh, r) => { cut(sh, r); sh.uniforms.uT = waterT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT;\n' + NOISE).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec2 wq=vOP.xz*5.; float w1=vn(vec3(wq+uT*.7,uT*.6)),w2=vn(vec3(wq.yx*1.3-uT*.6,uT*.5+4.)); normal=normalize(normal+vec3(w1-.5,w2-.5,0.)*.55);`).replace('#include <output_fragment>', 'outgoingLight+=vec3(.5,.8,.95)*pow(max(0.,1.-abs(w1-w2)*7.),3.)*.35;\n#include <output_fragment>'); }; W.customProgramCacheKey = () => 'water'; }
  // Fuzz: the same mesh drawn again and again, a hair further out, with most of it missing.
  const FUZZ = { stuff: [.016, 95, .46], felt: [.013, 74, .47], hair: [.045, 50, .44], plush: [.034, 58, .45] }, SHELLS = 6, fur = {};
  // All the layers go to the graphics card in one trip: it draws the mesh n times and works out for itself which layer it is on.
  // n is how many layers this mesh gets right now: 6, 3 or 2. [spacing, first]
  const LAYERS = { 6: [1, 1], 3: [2, 2], 2: [3, 2] }, SAME = (() => { const a = new Float32Array(SHELLS * 16); for (let i = 0; i < SHELLS; i++) for (let k = 0; k < 4; k++) a[i * 16 + k * 5] = 1; return new T.InstancedBufferAttribute(a, 16); })();
  function fuzzy(f, n) { if (!n) { f.visible = false; return; } n = n >= SHELLS ? SHELLS : n >= 3 ? 3 : 2; f.visible = true; if (f.count !== n) { f.count = n; f.material = furMat(f.userData.kind, n); } }
  function furMesh(g, kind) { const f = new T.InstancedMesh(g, furMat(kind, 3), 0); f.instanceMatrix = SAME; f.count = 3; f.frustumCulled = true; f.receiveShadow = true; f.userData.fur = 1; f.userData.kind = kind; f.visible = false; return f; }
  function furMat(kind, n) {
    const key = kind + n; if (fur[key]) return fur[key];
    const [len, freq, thr] = FUZZ[kind], m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
    const uF = { value: new T.Vector4(len, 0, freq, thr) }, uL = { value: new T.Vector2(LAYERS[n][0] / SHELLS, LAYERS[n][1] / SHELLS) }; // one program for all of it; only these numbers change
    m.onBeforeCompile = sh => {
      sh.uniforms.uF = uF; sh.uniforms.uL = uL;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying float vQ; uniform vec4 uF; uniform vec2 uL;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vOP=position; vQ=float(gl_InstanceID)*uL.x+uL.y; float fq=uF.x*vQ; transformed+=normal*fq; transformed.y-=fq*vQ*.55; transformed.x+=sin(position.y*31.)*fq*vQ*.3;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uF; varying float vQ;\n' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
        float hr=vn(vOP*uF.z)*.72+vn(vOP*uF.z*.37+7.)*.28; if(hr<uF.w+vQ*.2) discard; diffuseColor.rgb*=.74+vQ*.42;`)
        .replace('#include <output_fragment>', 'outgoingLight+=diffuseColor.rgb*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.)*.55;\n#include <output_fragment>');
    };
    m.customProgramCacheKey = () => 'fur'; return fur[key] = seeThrough(m);
  }
  MAT.hair = patched({ roughness: 1 }, .34, .7, .5, 1.8); MAT.stuff = patched({ roughness: 1 }, .1, .5, .55, 3.2); MAT.plush = patched({ roughness: 1 }, .16, .6, .6, 1.4);
  MAT.junk.side = MAT.gloss.side = T.DoubleSide;

  // ---------- geometry helpers ----------
  const col = c => new T.Color(c);
  let SEG = 1; const sg = (n, m = 5) => Math.max(m, Math.round(n * SEG)); // extras are sewn with fewer stitches
  const G = {
    ball: (r, a = 18, b = 12) => new T.SphereGeometry(r, sg(a), sg(b, 4)),
    dome: (r, t0, t1, a = 20) => new T.SphereGeometry(r, sg(a), sg(a / 2.4, 5), 0, Math.PI * 2, t0 * Math.PI, (t1 - t0) * Math.PI),
    cyl: (a, b, h, s = 16) => new T.CylinderGeometry(a, b, h, sg(s, 4)),
    cone: (r, h, s = 16) => new T.ConeGeometry(r, h, s),
    torus: (r, t, s = 20) => new T.TorusGeometry(r, t, sg(8, 4), sg(s, 8)),
    // a head of hair in one piece, shaped to the skull. The hairline: f down the forehead, up over the ear, then down behind it to the nape at n
    line(w, f, n, ear = 1.32) { const S = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }; return f + (ear - f) * S((w - .6) / .75) + (n - ear) * S((w - 1.62) / .55); },
    scalp(f, n, fat = .025, ear, a = 38) {
      const g = new T.SphereGeometry(1, sg(a, 12), sg(11, 6), 0, Math.PI * 2, 0, 3), p = g.attributes.position, m = g.attributes.normal, A = .45 + fat, B = .504 + fat, C = .414 + fat, v = new T.Vector3();
      for (let i = 0; i < p.count; i++) { const u = g.attributes.uv.getX(i) * Math.PI * 2, w = Math.abs(u - Math.PI), t = (1 - g.attributes.uv.getY(i)) * G.line(w, f, n, ear), x = -Math.sin(t) * Math.sin(u), y = Math.cos(t), z = -Math.sin(t) * Math.cos(u); p.setXYZ(i, x * A, y * B, z * C); v.set(x / A, y / B, z / C).normalize(); m.setXYZ(i, v.x, v.y, v.z); }
      return g;
    },
    // hair that hangs: a curtain round the back of the head, w to either side, from y0 down to y1. It goes round the jaw, never through it
    drape(w, y0, y1, A, C, thick, flare = 1.06) {
      const n = sg(26, 12), P = [[y0 + .1, .9], [y0, .985], [y0 - .12, 1], [(y0 + y1) / 2, 1 + (flare - 1) * .5], [y1 + .1, flare], [y1 + .03, flare * .985], [y1, flare * .94], [y1 + .02, -1], [(y0 + y1) / 2, -1], [y0, -1]];
      const g = new T.PlaneGeometry(1, 1, n, P.length - 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const c = i % (n + 1), q = P[Math.floor(i / (n + 1))], a = (c / n * 2 - 1) * w, end = c === 0 || c === n, f = q[1] < 0 ? (end ? .97 : 1 - thick) : end ? Math.min(.97, q[1]) : q[1]; p.setXYZ(i, -Math.sin(a) * A * f, q[0], -Math.cos(a) * C * f); }
      g.computeVertexNormals(); return g;
    },
    // part of a ring lying flat, from a to b, where 0 is the right ear and half pi is the nose
    arc: (r, t, a, b, s = 24) => { const g = new T.TorusGeometry(r, t, sg(8, 4), sg(s, 8), b - a); g.rotateZ(a); return g; },
    // a beard: round the jaw and stops at the ears, thinning as it gets there
    beard() { const g = new T.SphereGeometry(.49, sg(30), sg(12, 5), -.12, Math.PI + .24, .6 * Math.PI, .4 * Math.PI), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 - .13 * T.MathUtils.clamp((.16 - p.getZ(i)) / .2, 0, 1); p.setX(i, p.getX(i) * k); } return g; },
    cap: (r, l) => new T.CapsuleGeometry(r, l, sg(4, 2), sg(10, 6)),
    raw: (w, h, d) => new T.BoxGeometry(w, h, d),
    // a box with soft corners: foam, mattresses, tins
    box(w, h, d, r = .05) {
      r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
      if (r <= .0125) return new T.BoxGeometry(w, h, d); /* corners nobody could see: 12 triangles, not 300 */
      const g = new T.BoxGeometry(w, h, d, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal;
      const snap = (v, half) => {
        const i = Math.round((v / (half * 2) + .5) * 5);
        return [-half, -half + r * .35, -half + r, half - r, half - r * .35, half][i];
      };
      const a = new T.Vector3(), b = new T.Vector3();
      for (let i = 0; i < p.count; i++) {
        a.set(snap(p.getX(i), w / 2), snap(p.getY(i), h / 2), snap(p.getZ(i), d / 2));
        b.set(T.MathUtils.clamp(a.x, r - w / 2, w / 2 - r), T.MathUtils.clamp(a.y, r - h / 2, h / 2 - r), T.MathUtils.clamp(a.z, r - d / 2, d / 2 - r));
        a.sub(b).normalize(); b.addScaledVector(a, r);
        p.setXYZ(i, b.x, b.y, b.z); n.setXYZ(i, a.x, a.y, a.z);
      }
      return g;
    },
    wave(w, h, amp, waves, seg = 48) {
      const g = new T.PlaneGeometry(w, h, seg, 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w + .5) * Math.PI * 2 * waves) * amp);
      g.computeVertexNormals(); return g;
    }
  };

  for (const n of ['ball', 'dome', 'cyl', 'cone', 'torus', 'cap', 'raw', 'box', 'wave']) { const f = G[n].bind(G), memo = {}; G[n] = (...a) => { const k = a.join() + '|' + SEG; return memo[k] || (memo[k] = f(...a)); }; }

  // Collects parts, then welds them into one mesh per material so crowds stay cheap.
  class Kit {
    constructor() { this.parts = []; }
    add(g, c, p = [0, 0, 0], r = [0, 0, 0], s = 1, k = 'junk') {
      const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)),
        Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
      this.parts.push({ g, c: col(c), m, k }); return this;
    }
    put(kit, p, ry = 0, s = 1) { const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s)); for (const q of kit.parts) this.parts.push({ g: q.g, c: q.c, k: q.k, m: m.clone().multiply(q.m) }); return this; }
    build(shadow = true, fuzz = 0) {
      const out = new T.Group(), by = {};
      for (const p of this.parts) (by[p.k] = by[p.k] || []).push(p);
      for (const k in by) {
        let nv = 0, ni = 0; for (const q of by[k]) { const g = q.g, n = g.attributes.position.count; nv += n; ni += g.index ? g.index.count : n; }
        const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), nm = new T.Matrix3(); let v = 0, o = 0;
        for (const q of by[k]) {
          const p = q.g.attributes.position.array, n = q.g.attributes.normal.array, ix = q.g.index && q.g.index.array, c = p.length / 3, e = q.m.elements, f = nm.getNormalMatrix(q.m).elements;
          for (let i = 0; i < c; i++) {
            const a = i * 3, b = (v + i) * 3, x = p[a], y = p[a + 1], z = p[a + 2], X = n[a], Y = n[a + 1], Z = n[a + 2];
            P[b] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[b + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[b + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
            const nx = f[0] * X + f[3] * Y + f[6] * Z, ny = f[1] * X + f[4] * Y + f[7] * Z, nz = f[2] * X + f[5] * Y + f[8] * Z, l = Math.hypot(nx, ny, nz) || 1; N[b] = nx / l; N[b + 1] = ny / l; N[b + 2] = nz / l;
            C[b] = q.c.r; C[b + 1] = q.c.g; C[b + 2] = q.c.b;
          }
          if (ix) for (let i = 0; i < ix.length; i++) I[o++] = ix[i] + v; else for (let i = 0; i < c; i++) I[o++] = i + v; v += c;
        }
        const bg = new T.BufferGeometry(), BA = T.BufferAttribute;
        bg.setAttribute('position', new BA(P, 3)); bg.setAttribute('normal', new BA(N, 3)); bg.setAttribute('color', new BA(C, 3)); bg.setIndex(new BA(I, 1));
        const me = new T.Mesh(bg, MAT[k]);
        me.castShadow = shadow && k !== 'glow' && k !== 'clear' && k !== 'window'; me.receiveShadow = k !== 'glow' && k !== 'window';
        out.add(me);
        if (fuzz && FUZZ[k]) out.add(furMesh(bg, k));
      }
      return out;
    }
  }

  // ---------- painted lettering ----------
  const texCache = {};
  const signMats = {}, signMat = key => signMats[key] || (signMats[key] = seeThrough(new T.MeshStandardMaterial({ map: texCache[key], roughness: .8 })));
  function sign(text, bg, fg, w, h, opt = {}) {
    const key = [text, bg, fg, w, h, opt.font, opt.wob].join('|');
    if (!texCache[key]) {
      const c = document.createElement('canvas'), S = opt.res || 160;
      c.width = Math.round(w * S); c.height = Math.round(h * S);
      const x = c.getContext('2d');
      x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
      if (opt.border) { x.strokeStyle = fg; x.lineWidth = c.height * .05; x.strokeRect(c.height * .07, c.height * .07, c.width - c.height * .14, c.height * .86); }
      const lines = text.split('\n');
      let fs = c.height * .74 / lines.length;
      const face = opt.font || '"Bagel Fat One",Impact,sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fg;
      x.font = fs + 'px ' + face;
      const widest = Math.max(...lines.map(l => x.measureText(l).width));
      if (widest > c.width * .88) fs *= c.width * .88 / widest;
      x.font = fs + 'px ' + face;
      lines.forEach((l, i) => {
        x.save(); x.translate(c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * fs * 1.08);
        if (opt.wob) x.rotate((i % 2 ? 1 : -1) * .02);
        x.fillText(l, 0, fs * .04); x.restore();
      });
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
      texCache[key] = t;
    }
    const m = new T.Mesh(new T.PlaneGeometry(w, h), opt.lit
      ? new T.MeshBasicMaterial({ map: texCache[key] })
      : signMat(key));
    m.receiveShadow = !opt.lit;
    return m;
  }

  // ---------- puppets ----------
  // Foam head with a hinged mouth, ping-pong eyes with real lids, tube arms, four fingers.
  // `look` holds the wardrobe. The camera is usually behind them, so their backs matter.
  function backPrint(text, fg, y, r, h, wide) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), ls = text.split('\n'); let fs = 200 / ls.length;
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = fs + 'px "Bagel Fat One",Impact,sans-serif'; const w = Math.max(...ls.map(l => x.measureText(l).width)); if (w > 480) fs *= 480 / w; x.font = fs + 'px "Bagel Fat One",Impact,sans-serif'; x.fillStyle = fg;
    ls.forEach((l, i) => x.fillText(l, 256, 128 + (i - (ls.length - 1) / 2) * fs * 1.02));
    x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1500; i++) { x.globalAlpha = Math.random() * .7; x.fillRect(Math.random() * 512, Math.random() * 256, 2, 5); }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 20, 1, true, Math.PI - wide / 2, wide), seeThrough(new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .25, roughness: 1 }))); m.position.y = y; return m;
  }
  function puppet(look, fuzz = 1, extra = 0) { SEG = extra ? .62 : 1; try { return sew(look, fuzz); } finally { SEG = 1; } }
  function sew(look, fuzz) {
    const L = Object.assign({ skin: '#f0b48c', top: '#888', legs: '#3b4a78', shoe: '#33282a', fat: 1, tall: 1, lid: -.5 }, look);
    const root = new T.Group(), body = new T.Group(), head = new T.Group(); root.add(body);
    const F = 'felt', H = 'hair', cut = 1.13, dark = c => '#' + col(c).multiplyScalar(.55).getHexString(), b = new Kit();
    const stitch = (n, f, c, k = b) => { for (let i = 0; i < n; i++) { const [p, r] = f(i / (n - 1), i); k.add(G.raw(.012, .042, .012), c, p, r, 1, 'junk'); } };
    b.add(G.ball(.4, 30, 20), L.top, [0, .72, 0], [0, 0, 0], [L.fat, 1.05, .86 * L.fat], F);
    b.add(G.cyl(.36, .33, .22, 26), L.legs, [0, .42, 0], [0, 0, 0], [L.fat, 1, .86 * L.fat], F);
    if (!L.overalls && !L.robe) { b.add(G.cyl(.372, .368, .055, 26), L.belt || dark(L.legs), [0, .53, 0], [0, 0, 0], [L.fat, 1, .87 * L.fat], 'junk').add(G.box(.11, .075, .03, .012), '#e0b850', [0, .53, .33 * L.fat], [0, 0, 0], 1, 'metal'); for (const s of [-1, 1]) b.add(G.box(.13, .13, .03, .02), dark(L.legs), [s * .15, .43, -.285 * L.fat], [.1, 0, 0], 1, F); }
    if (L.robot) b.add(G.cyl(.1, .1, .16, 14), '#3b8f78', [0, 1.05, 0], [0, 0, 0], 1, 'metal').add(G.torus(.11, .02, 14), '#8fd8c4', [0, 1.05, 0], [1.57, 0, 0], 1, 'metal');
    else {
      b.add(G.dome(.45, .612, 1, 30), L.skin, [0, 1.3, 0], [0, 0, 0], [1, 1.05, .92], F).add(G.arc(.425, .022, -.1, 3.24), L.lip || '#c8705e', [0, cut - .02, 0], [1.57, 0, 0], [1, .92, 1], F);
      b.add(G.cyl(.415, .415, .02, 30), '#5a1420', [0, cut, 0], [0, 0, 0], [1, 1, .92], F).add(G.ball(.17, 16, 10), '#e86a7a', [0, cut + .005, .2], [0, 0, 0], [1.15, .2, 1.1], F);
      for (let i = -2; i < 3; i++) b.add(G.box(.062, .055, .035, .015), '#fffdf2', [i * .07, cut + .025, .375 - Math.abs(i) * .014], [0, i * .12, 0], 1, 'gloss');
    }
    const z = .33 * L.fat, bz = -.34 * L.fat, y0 = .74;
    stitch(9, t => [[.41 * L.fat * Math.cos((t - .5) * 1.7), .72 + Math.sin((t - .5) * 1.7) * .4, .02], [0, 0, (t - .5) * -1.7 + .0]], dark(L.top)); stitch(9, t => [[-.41 * L.fat * Math.cos((t - .5) * 1.7), .72 + Math.sin((t - .5) * 1.7) * .4, .02], [0, 0, (t - .5) * 1.7]], dark(L.top));
    // clothes, front and back
    if (L.hoodie) {
      b.add(G.torus(.3, .1, 26), L.hoodie, [0, 1.0, -.05], [1.45, 0, 0], [1, .85, 1], F).add(G.ball(.25, 20, 12), L.hoodie, [0, 1.0, -.31], [.35, 0, 0], [1.05, .62, .6], F).add(G.ball(.18, 14, 10), dark(L.hoodie), [0, 1.05, -.31], [.35, 0, 0], [1.05, .5, .55], F);
      b.add(G.box(.4, .2, .09, .04), L.hoodie, [0, .62, z], [-.12, 0, 0], 1, F); stitch(8, t => [[(t - .5) * .36, .715, z + .045], [0, 0, 1.57]], '#fff2c0');
      for (const s of [-1, 1]) b.add(G.cyl(.013, .013, .22, 8), '#fff8e0', [s * .08, .84, z + .03], [-.2, 0, s * .1], 1, F).add(G.cyl(.018, .018, .035, 8), '#c0c4c8', [s * .092, .725, z + .06], [0, 0, 0], 1, 'metal');
    }
    if (L.overalls) {
      b.add(G.box(.46, .36, .1, .04), L.overalls, [0, .7, z], [-.08, 0, 0], 1, F).add(G.box(.24, .16, .04, .02), dark(L.overalls), [0, .72, z + .05], [-.08, 0, 0], 1, F); stitch(6, t => [[(t - .5) * .2, .79, z + .075], [0, 0, 1.57]], '#ffd890');
      b.add(G.cyl(.375, .372, .13, 26), L.overalls, [0, .55, 0], [0, 0, 0], [L.fat, 1, .87], F);
      for (const s of [-1, 1]) {
        b.add(G.box(.09, .34, .05, .02), L.overalls, [s * .19, .94, z - .06], [-.5, 0, 0], 1, F).add(G.cyl(.038, .038, .03, 14), '#ffd23c', [s * .17, .85, z + .06], [1.5, 0, 0], 1, 'metal');
        b.add(G.box(.09, .56, .05, .02), L.overalls, [s * .09, .84, bz + .015], [.22, 0, s * -.42], 1, F).add(G.box(.15, .15, .03, .02), dark(L.overalls), [s * .16, .47, bz + .03], [.1, 0, 0], 1, F);
      }
      b.add(G.ball(.06, 10, 8), '#ffe45c', [.13, .8, z + .08], [0, 0, 0], [1, 1, .4], F); for (let i = 0; i < 6; i++) b.add(G.ball(.035, 8, 6), '#fff', [.13 + Math.cos(i * 1.047) * .065, .8 + Math.sin(i * 1.047) * .065, z + .075], [0, 0, 0], [1, 1, .4], F);
    }
    if (L.zip) {
      b.add(G.box(.03, .54, .03, .01), L.zip, [0, .74, z + .03], [-.05, 0, 0], 1, 'metal').add(G.box(.035, .07, .02, .008), '#d8dce0', [0, .9, z + .05], [0, 0, 0], 1, 'metal').add(G.torus(.26, .065, 24), L.collar || L.top, [0, 1.02, 0], [1.5, 0, 0], 1, F);
      for (const s of [-1, 1]) b.add(G.box(.17, .13, .035, .02), dark(L.top), [s * .21, .64, z - .015], [-.05, s * .5, 0], 1, F).add(G.ball(.018, 8, 6), '#ffd23c', [s * .21, .67, z + .02], [0, 0, 0], 1, 'metal');
      b.add(G.torus(.385 * L.fat, .012, 34), dark(L.top), [0, .92, 0], [1.57, 0, 0], [.92, .8, 1], F);
    }
    if (L.robot) { b.add(G.box(.46, .4, .14, .04), '#c8d2d0', [0, .74, bz - .02], [0, 0, 0], 1, 'metal').add(G.box(.36, .1, .05, .02), '#12302c', [0, .85, bz - .1], [0, 0, 0], 1, 'gloss'); for (let i = 0; i < 4; i++) b.add(G.box(.055, .055, .03, .01), i < 3 ? '#6dfff0' : '#ff5a4a', [(i - 1.5) * .08, .85, bz - .12], [0, 0, 0], 1, 'glow'); for (let i = 0; i < 3; i++) b.add(G.box(.3, .025, .03, .008), '#58646a', [0, .74 - i * .055, bz - .09], [0, 0, 0], 1, 'gloss'); for (const s of [-1, 1]) b.add(G.box(.035, .5, .02, .01), '#f0e8ff', [s * .39, .74, .06], [0, 0, 0], 1, F); }
    if (L.tag) { b.add(G.box(.2, .12, .02, .01), '#fff', [.2, .82, z + .015], [-.2, .35, 0], 1, 'gloss').add(G.box(.2, .035, .024, .005), '#e02a2a', [.2, .862, z + .008], [-.2, .35, 0], 1, 'gloss').add(G.box(.13, .02, .022, .004), '#26262e', [.205, .81, z + .02], [-.2, .35, 0], 1, 'gloss'); }
    if (L.tools) { for (const s of [-1, 1]) b.add(G.box(.14, .17, .1, .03), '#7a4a26', [s * .38 * L.fat, .47, .06], [0, 0, 0], 1, 'junk'); b.add(G.cyl(.02, .02, .3, 8), '#d8dce0', [.38 * L.fat, .6, .06], [0, 0, .1], 1, 'metal').add(G.cyl(.035, .035, .15, 10), '#f0b428', [-.38 * L.fat, .6, .05], [0, 0, -.1], 1, 'gloss').add(G.torus(.075, .034, 16), '#b9bec4', [-.2, .47, bz - .03], [0, .3, 0], 1, 'gloss'); }
    if (L.chain) { for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; b.add(G.ball(.026, 8, 6), '#ffc933', [Math.cos(a) * .23, .9 - Math.sin(a) * .15 + (Math.sin(a) < 0 ? .04 : 0), .09 + Math.sin(a) * .22], [0, 0, 0], 1, 'metal'); } b.add(G.cyl(.08, .08, .03, 20), '#ffc933', [0, .73, z + .07], [1.45, 0, 0], 1, 'metal').add(G.box(.05, .07, .02, .01), '#c88a10', [0, .73, z + .09], [-.12, 0, 0], 1, 'metal'); }
    if (L.tie) { b.add(G.box(.36, .36, .05, .03), '#fff', [0, .84, z - .03], [-.15, 0, 0], 1, F).add(G.box(.1, .32, .04, .02), L.tie, [0, .74, z + .03], [-.08, 0, 0], 1, F).add(G.box(.09, .08, .05, .02), L.tie, [0, .92, z], [-.2, 0, 0], 1, F); for (const s of [-1, 1]) b.add(G.box(.13, .42, .05, .02), dark(L.top), [s * .16, .82, z - .015], [-.12, s * .3, s * .3], 1, F); }
    if (L.sash) b.add(G.torus(.405, .05, 34), L.sash, [0, .67, 0], [.2, .3, .75], [1, 1, .9], F).add(G.ball(.08, 10, 8), '#ffd23c', [-.22, .55, z + .02], [0, 0, 0], [1, 1, .4], 'metal');
    if (L.vest) { for (const s of [-1, 1]) b.add(G.box(.2, .46, .1, .05), L.vest, [s * .22, .72, z - .06], [-.05, s * .5, 0], 1, F); b.add(G.ball(.43, 28, 18), L.vest, [0, .73, -.045], [0, 0, 0], [L.fat, .97, .87 * L.fat], F); }
    if (L.robe) b.add(G.cone(.5, .9, 28), L.top, [0, .5, 0], [0, 0, 0], [1, 1, .9], F);
    if (L.pack) { b.add(G.box(.5, .5, .2, .08), L.pack, [0, .8, bz - .06], [.06, 0, 0], 1, F).add(G.box(.36, .2, .07, .03), dark(L.pack), [0, .68, bz - .18], [.06, 0, 0], 1, F).add(G.cyl(.012, .012, .7, 6), '#26262e', [.2, 1.3, bz - .1], [-.15, 0, -.1], 1, 'metal').add(G.box(.16, .3, .035, .02), '#16161c', [.24, 1.75, bz - .16], [-.15, .5, .1], 1, 'gloss').add(G.box(.13, .24, .01, .004), '#7af0ff', [.245, 1.75, bz - .14], [-.15, .5, .1], 1, 'glow').add(G.torus(.13, .022, 24), '#ffffff', [.24, 1.98, bz - .16], [0, .5, 0], 1, 'glow').add(G.ball(.04, 10, 8), '#ff2a2a', [-.18, .96, bz - .16], [0, 0, 0], 1, 'glow'); }
    if (L.baby) { // Saphhy, in the carrier, seeing everything
      b.add(G.ball(.24, 18, 14), '#6a5a9a', [0, .78, bz - .14], [0, 0, 0], [1.1, 1, .85], F).add(G.ball(.21, 20, 16), '#f6c6a4', [0, 1.1, bz - .16], [0, 0, 0], [1, .95, .92], F).add(G.dome(.215, 0, .36, 20), '#e8703a', [0, 1.11, bz - .15], [.25, 0, 0], [1, 1, .95], 'hair').add(G.cone(.05, .16, 8), '#e8703a', [0, 1.36, bz - .14], [0, 0, .2], 1, 'hair').add(G.torus(.04, .02, 10), '#ffe45c', [0, 1.3, bz - .14], [1.57, 0, 0], 1, F);
      for (const q of [-1, 1]) b.add(G.ball(.062, 14, 10), '#fffdf6', [q * .075, 1.14, bz - .335], [0, 0, 0], [1, 1.1, .6], 'gloss').add(G.ball(.032, 10, 8), '#191417', [q * .07, 1.135, bz - .372], [0, 0, 0], [1, 1, .5], 'gloss').add(G.ball(.04, 8, 6), '#ef8274', [q * .13, 1.05, bz - .32], [0, 0, 0], [1, .7, .4], F).add(G.cap(.045, .1), '#f6c6a4', [q * .26, .86, bz - .2], [.6, 0, q * .9], 1, F).add(G.cap(.05, .08), '#ffe45c', [q * .13, .56, bz - .22], [.4, 0, q * .2], 1, F).add(G.box(.07, .4, .04, .02), '#6a5a9a', [q * .24, .86, z - .065], [-.3, 0, 0], 1, F);
      b.add(G.ball(.03, 8, 6), '#e8705a', [0, 1.045, bz - .355], [0, 0, 0], [1.2, .7, .5], F);
    }
    if (L.cape) { for (let i = 0; i < 9; i++) { const a = (i - 4) * .27; b.add(G.box(.17, .88, .05, .02), i % 2 ? L.cape : dark(L.cape), [Math.sin(a) * .47, .66, -Math.cos(a) * .44], [.14, -a, a * -.1], 1, F); } b.add(G.torus(.3, .07, 24), '#f4ead0', [0, 1.02, -.03], [1.5, 0, 0], [1.05, .9, 1], 'plush').add(G.ball(.06, 12, 8), '#e8b83a', [0, .98, z], [0, 0, 0], [1, 1, .6], 'metal').add(G.torus(.13, .03, 18), '#b8862a', [0, .74, -.515], [.14, 0, 0], 1, 'metal'); for (let i = 0; i < 6; i++) b.add(G.ball(.032, 8, 6), '#e8b83a', [Math.cos(i * 1.047) * .13, .74 + Math.sin(i * 1.047) * .13, -.53], [0, 0, 0], 1, 'metal'); }
    if (L.board) b.add(G.box(.34, .44, .03, .015), '#a8743a', [.33, .74, z + .02], [-.15, -.35, .1], 1, 'junk').add(G.box(.28, .36, .015, .005), '#fffdf4', [.335, .73, z + .042], [-.15, -.35, .1], 1, 'junk').add(G.box(.13, .05, .04, .012), '#c8ccd0', [.31, .93, z + .03], [-.15, -.35, .1], 1, 'metal');
    if (L.clock) { b.add(G.cyl(.25, .25, .05, 32), '#e0b850', [0, .78, bz - .1], [1.45, 0, 0], 1, 'metal').add(G.cyl(.215, .215, .06, 32), '#fffbe8', [0, .78, bz - .105], [1.45, 0, 0], 1, 'gloss').add(G.box(.025, .15, .015, .005), '#1c1626', [.0, .84, bz - .148], [-.12, 0, 0], 1, 'gloss').add(G.box(.025, .11, .015, .005), '#1c1626', [.045, .76, bz - .14], [-.12, 0, 1.1], 1, 'gloss'); for (let i = 0; i < 12; i++) b.add(G.ball(i % 3 ? .011 : .02, 8, 6), '#1c1626', [Math.sin(i * .5236) * .175, .78 + Math.cos(i * .5236) * .175, bz - .137 + Math.cos(i * .5236) * .02], [0, 0, 0], 1, 'junk'); }
    if (L.belly) b.add(G.ball(.3, 22, 14), L.top, [0, .62, .16], [0, 0, 0], 1, F).add(G.box(.03, .3, .02, .008), L.zip, [0, .62, .465], [0, 0, 0], 1, 'metal');
    if (L.patch) b.add(G.box(.18, .18, .03, .01), L.patch, [-.2, .58, z], [0, -.4, .2], 1, F);
    if (L.beard) { const hd = L.hat === 'hood'; b.add(G.beard(), L.beard, [0, 1.29, hd ? .1 : .02], [0, 0, 0], [hd ? .96 : 1, 1.12, hd ? .78 : .96], H); }
    if (!L.robot) b.add(G.arc(.41, .02, 3.3, 6.12), L.skin, [0, cut + .004, 0], [1.57, 0, 0], [1, .92, 1], F); /* the join at the back of the neck */
    body.add(b.build(true, fuzz)); if (L.back) { const p = backPrint(L.back, L.backc || '#fff8e0', L.hoodie ? .67 : y0, .425 * L.fat, .3, 1.5); p.scale.z = .87; body.add(p); }

    // head: everything above the mouth, hinged at the back
    const h = new Kit(), hz = .3, at = (x, y, zz) => [x, y - cut, zz + hz]; let lids = null, pupils = null;   // pivot sits at (0, cut, -hz)
    if (L.robot) {
      h.add(G.box(.86, .72, .66, .1), L.skin, at(0, 1.5, 0), [0, 0, 0], 1, 'gloss').add(G.box(.72, .5, .05, .04), '#2f8a70', at(0, 1.48, .31), [0, 0, 0], 1, 'gloss').add(G.box(.66, .44, .06, .03), '#0c2420', at(0, 1.48, .325), [0, 0, 0], 1, 'gloss');
      for (const s of [-1, 1]) {
        h.add(G.cyl(.12, .12, .1, 20), '#3b8f78', at(s * .46, 1.48, 0), [0, 0, 1.57], 1, 'metal').add(G.cyl(.07, .07, .13, 16), '#c8f0e4', at(s * .47, 1.48, 0), [0, 0, 1.57], 1, 'metal');
        for (const y of [1.2, 1.78]) h.add(G.ball(.026, 10, 8), '#d8e8e2', at(s * .37, y, .31), [0, 0, 0], 1, 'metal').add(G.ball(.026, 10, 8), '#d8e8e2', at(s * .37, y, -.31), [0, 0, 0], 1, 'metal');
      }
      for (let i = 0; i < 5; i++) h.add(G.box(.44, .025, .03, .008), '#2f8a70', at(0, 1.35 + i * .06, -.335), [0, 0, 0], 1, 'gloss'); h.add(G.box(.3, .1, .02, .01), '#ffe45c', at(-.16, 1.72, -.335), [0, 0, .12], 1, 'gloss').add(G.raw(.3, .02, .01), '#8a6a3a', at(.2, 1.24, .332), [0, 0, .5], 1, 'junk');
      const p = new Kit(); for (const s of [-1, 1]) p.add(G.box(.12, .16, .03, .02), '#6dfff0', [s * .15, .06, 0], [0, 0, 0], 1, 'glow'); p.add(G.box(.26, .05, .03, .02), '#6dfff0', [0, -.12, 0], [0, 0, 0], 1, 'glow'); pupils = p.build(false); pupils.position.set(...at(0, 1.48, .358)); pupils.userData.bot = 1;
    } else {
      h.add(G.dome(.45, 0, .605, 34), L.skin, at(0, 1.3, 0), [0, 0, 0], [1, 1.12, .92], F).add(G.cyl(.404, .404, .02, 30), '#74202c', at(0, cut + .014, 0), [0, 0, 0], [1, 1, .92], F).add(G.arc(.425, .024, -.1, 3.24), L.lip || '#c8705e', at(0, cut + .006, 0), [1.57, 0, 0], [1, .92, 1], F);
      h.add(G.ball(.095, 18, 12), L.nose || L.skin, at(0, 1.33, .44), [0, 0, 0], [1.15, .95, 1], F);
      for (const s of [-1, 1]) {
        if (!L.shades) h.add(G.ball(.158, 26, 18), '#fffdf6', at(s * .165, 1.5, .32), [0, 0, 0], [1, 1.08, .75], 'gloss');
        h.add(G.ball(.085, 14, 8), '#ef8274', at(s * .3, 1.29, .3), [0, s * .6, 0], [1, .7, .3], F); if (L.hat !== 'hood') h.add(G.ball(.1, 14, 10), L.skin, at(s * .44, 1.38, 0), [0, 0, 0], [.6, 1, .8], F).add(G.ball(.055, 10, 8), dark(L.skin), at(s * .475, 1.38, .03), [0, 0, 0], [.5, 1, .8], F);
        if (L.brow && !['cap', 'helmet', 'visor'].includes(L.hat)) h.add(G.cap(...(['band', 'crownlet', 'hood'].includes(L.hat) ? [.018, .13] : [.03, .15])), L.brow, ['band', 'crownlet', 'hood'].includes(L.hat) ? at(s * .17, 1.612, .432) : at(s * .17, 1.7, .335), [0, 0, 1.57 + s * -(L.mad || .1)], 1, ['band', 'crownlet', 'hood'].includes(L.hat) ? F : H);
      }
      if (L.freckles) for (let i = 0; i < 6; i++) h.add(G.ball(.013, 6, 5), '#b86a4a', at((i % 2 ? 1 : -1) * (.24 + (i % 3) * .035), 1.35 + (i % 3) * .02, .365 - (i % 3) * .02), [0, 0, 0], 1, 'junk');
      if (!L.hair) stitch(10, t => { const a = -1.45 + t * 1.5; return [at(0, 1.3 + Math.cos(a) * .512, Math.sin(a) * .423), [a, 0, 1.571]]; }, dark(L.skin), h);
      if (!L.shades) {
        const p = new Kit(); for (const s of [-1, 1]) p.add(G.ball(.072, 18, 12), '#120e12', [s * .148, 0, 0], [0, 0, 0], [1, 1, .42], 'gloss').add(G.ball(.02, 8, 6), '#ffffff', [s * .148 - .024, .028, .028], [0, 0, 0], [1, 1, .5], 'glow'); pupils = p.build(false); pupils.position.set(...at(0, 1.49, .428));
        const l = new Kit(), lc = '#' + col(L.skin).multiplyScalar(1.02).getHexString(); for (const s of [-1, 1]) l.add(G.dome(.172, 0, .5, 22), L.lidc || lc, [s * .165, 0, 0], [0, 0, 0], [1, 1.08, .84], F); lids = l.build(false); lids.position.set(...at(0, 1.5, .322)); lids.rotation.x = L.lid;
      }
    }
    if (L.shades) { for (const s of [-1, 1]) h.add(G.box(.36, .24, .1, .08), '#0c0b10', at(s * .185, 1.5, .37), [0, s * .14, 0], 1, 'gloss').add(G.box(.05, .06, .42, .02), '#0c0b10', at(s * .42, 1.55, .16), [0, s * -.12, 0], 1, 'gloss'); h.add(G.box(.1, .05, .06, .02), '#0c0b10', at(0, 1.55, .42), [0, 0, 0], 1, 'gloss'); }
    if (L.glasses) { for (const s of [-1, 1]) h.add(G.torus(.188, .03, 34), L.glasses, at(s * .19, 1.5, .41), [0, s * .1, 0], 1, 'gloss').add(G.box(.03, .035, .36, .013), L.glasses, at(s * .405, 1.52, .23), [0, s * .05, 0], 1, 'gloss'); h.add(G.box(.08, .035, .04, .01), L.glasses, at(0, 1.52, .44), [0, 0, 0], 1, 'gloss').add(G.box(.09, .07, .05, .01), '#f4f0e6', at(-.4, 1.52, .27), [0, .1, .2], 1, 'gloss'); }
    if (L.stache) for (const s of [-1, 1]) h.add(G.cap(.08, .16), L.stache, at(s * .13, 1.21, .42), [0, 0, 1.57 + s * .35], [1, 1, .8], H).add(G.ball(.05, 10, 8), L.stache, at(s * .27, 1.17, .38), [0, 0, 0], 1, H);
    const topper = new Kit(); // whatever has to come off before another hat goes on
    // hair
    const covers = ['cap', 'helmet', 'hood', 'sun', 'visor'].includes(L.hat), tight = L.hat === 'cap' || L.hat === 'helmet', hair = covers && ['curls', 'spikes', 'swoop', 'bun', 'mohawk'].includes(L.hair) ? 'buzz' : L.hair;
    // a spot in that hair: v = 0 at the crown to 1 at the hairline, q = round from the nose
    const onHead = (v, q, f, n, fat) => { const w = Math.abs(Math.atan2(Math.sin(q), Math.cos(q))), t = v * G.line(w, f, n); return at(Math.sin(t) * Math.sin(q) * (.45 + fat), 1.3 + Math.cos(t) * (.504 + fat), Math.sin(t) * Math.cos(q) * (.414 + fat)); };
    if (hair === 'buzz') h.add(G.scalp(covers ? .8 : .95, 2.0, covers ? .034 : .036), L.hairc, at(0, 1.3, 0), [0, 0, 0], 1, H);
    if (tight && (hair === 'long' || hair === 'bob')) h.add(G.scalp(.8, 1.95, .036), L.hairc, at(0, 1.3, 0), [0, 0, 0], 1, H).add(hair === 'long' ? G.drape(1.3, 1.32, .68, .495, .475, .08) : G.drape(1.45, 1.32, 1.0, .5, .48, .1, 1.1), L.hairc, at(0, 0, 0), [0, 0, 0], 1, H);
    if (hair === 'bob' && !tight) {
      h.add(G.scalp(.95, 2.0, .056, 1.4), L.hairc, at(0, 1.3, 0), [0, 0, 0], 1, H).add(G.drape(1.95, 1.42, 1.0, .53, .5, .17, 1.07), L.hairc, at(0, 0, 0), [0, 0, 0], 1, H);
      for (const s of [-1, 1]) h.add(G.cap(.062, .3), L.hairc, at(s * .482, 1.25, .16), [.05, 0, s * .06], [.9, 1, 1.15], H);
    }
    if (hair === 'curls') { h.add(G.scalp(.78, 1.95, .03), L.hairc, at(0, 1.3, 0), [0, 0, 0], 1, H); for (let i = 0; i < 48; i++) { const p = .97 * Math.sqrt((i + .5) / 48), o = p > .8 ? .82 : 1; h.add(G.torus(.088, .06, 12), L.hairc, onHead(p, i * 2.4, .66, 1.98, o < 1 ? .045 : .065), [i * 2.4, i, 0], o, H); } }
    if (hair === 'spikes') h.add(G.scalp(.86, 2.0, .036), L.hairc, at(0, 1.3, 0), [0, 0, 0], 1, H);
    if (hair === 'spikes') for (let i = 0; i < 15; i++) { const a = ((i % 5) - 2) * .5, d = Math.floor(i / 5); topper.add(G.cone(.12, .46, 10), L.hairc, at(Math.sin(a) * .36, 1.68 + Math.cos(a) * .24 - d * .05, .16 - d * .2), [-d * .4 + .2, 0, -a], 1, H); }
    if (hair === 'swoop') h.add(G.scalp(.88, 2.05, .034), L.hairc, at(0, 1.3, 0), [0, 0, 0], 1, H).add(G.cap(.12, .42), L.hairc, at(.06, 1.78, .22), [0, .2, 1.4], 1, H);
    if (hair === 'long' && !tight) h.add(G.scalp(1.0, 2.0, .056, 1.4), L.hairc, at(0, 1.3, 0), [0, 0, 0], 1, H).add(G.drape(1.35, 1.38, L.cape ? .74 : .66, .51, .49, .1, L.cape ? 1.13 : 1.06), L.hairc, at(0, 0, 0), [0, 0, 0], 1, H);
    if (hair === 'bun') h.add(G.scalp(.93, 2.05, .032), L.hairc, at(0, 1.3, 0), [0, 0, 0], 1, H).add(G.ball(.2, 16, 12), L.hairc, at(0, 1.9, -.1), [0, 0, 0], 1, H).add(G.torus(.13, .03, 16), '#ff7fa8', at(0, 1.8, -.09), [1.57, 0, 0], 1, F);
    if (hair === 'mohawk' || hair === 'crop') h.add(G.scalp(.95, 1.98, hair === 'crop' ? .034 : .01), hair === 'crop' ? L.hairc : '#' + col(L.skin).multiplyScalar(.72).getHexString(), at(0, 1.3, 0), [0, 0, 0], 1, F); /* shaved, not bald */
    if (hair === 'mohawk') for (let i = 0; i < 12; i++) { const a = -.6 + i * .225; h.add(G.ball(.13, 10, 8), L.hairc, at(0, 1.3 + Math.cos(a) * .53, -Math.sin(a) * .44), [-a, 0, 0], [.6, 1.4 - Math.max(0, i - 7) * .13, 1], H); }
    // hats. Every one of them is tipped back: high in front so the eyes are clear, low behind.
    // tip(y, z, a) is a tilted table to build on: put(x, y, z) gives the place, and rx is the lean to add to whatever stands there
    const hat = L.hat, hc = L.hatc, W = 'junk', tip = (y0, z0, a) => { const c = Math.cos(a), q = Math.sin(a); return { a, put: (x, y, z) => at(x, y0 + y * c - z * q, z0 + y * q + z * c) }; }, big = hair && !covers ? 1.13 : 1;
    // stitches lying down around a ring
    const sewn = (t, n, rx, rz, y, c, l = 1) => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.283 * l; h.add(G.box(.05, .014, .014, .004), c, t.put(Math.cos(a) * rx, y, Math.sin(a) * rz), [t.a, -a + 1.571, 0], 1, 'junk'); } };
    if (hat === 'sun') {
      for (let i = 0; i < 7; i++) h.add(G.torus(.5 + i * .062, .036, 44), i % 2 ? hc : '#e4be62', at(0, 1.69 - i * .008, -.02), [1.62, 0, 0], 1, W); for (let i = 0; i < 7; i++) { const a = i / 7 * 1.5; h.add(G.torus(.45 * Math.cos(a), .042, 36), i % 2 ? hc : '#e4be62', at(0, 1.72 + Math.sin(a) * .36, -.02), [1.62, 0, 0], 1, W); }
      h.add(G.ball(.12, 14, 8), hc, at(0, 2.07, -.02), [0, 0, 0], [1, .4, 1], W).add(G.cyl(.488, .492, .1, 32), L.hatb || '#d8452f', at(0, 1.775, -.02), [.05, 0, 0], 1, F).add(G.box(.12, .3, .03, .012), L.hatb || '#d8452f', at(.06, 1.62, -.62), [.9, 0, .2], 1, F).add(G.box(.12, .26, .03, .012), L.hatb || '#d8452f', at(-.07, 1.63, -.6), [.9, 0, -.25], 1, F);
      h.add(G.ball(.05, 10, 8), '#ffe45c', at(.3, 1.8, .36), [0, 0, 0], 1, F); for (let i = 0; i < 7; i++) h.add(G.ball(.045, 10, 6), '#fff', at(.3 + Math.cos(i * .9) * .07, 1.8 + Math.sin(i * .9) * .07, .35), [0, 0, 0], [1, 1, .5], F);
    }
    if (hat === 'cap') {
      const t = tip(1.43, -.02, -.22); h.add(G.dome(.5, 0, .44, 32), hc, at(0, 1.43, -.02), [t.a, 0, 0], [1, 1, .95], F).add(G.cyl(.36, .37, .042, 32), hc, at(0, 1.655, .39), [.13, 0, 0], [1.02, 1, .95], F).add(G.cyl(.355, .345, .018, 32), dark(hc), at(0, 1.628, .388), [.13, 0, 0], [1.02, 1, .95], F).add(G.ball(.045, 10, 8), hc, t.put(0, .505, 0), [0, 0, 0], [1, .7, 1], F);
      // six seams, sewn flat, from the button down to the edge
      for (let q = 0; q < 6; q++) { const c = q * 1.047 + .52; for (let i = 0; i < 6; i++) { const a = .24 + i * .185, p = t.put(Math.sin(a) * Math.cos(c) * .507, Math.cos(a) * .507, Math.sin(a) * Math.sin(c) * .483); h.add(G.box(.05, .013, .012, .004), dark(hc), p, [t.a, -c, -a], 1, 'junk'); } }
      const k = t.put(0, .14, -.457); h.add(G.box(.2, .05, .03, .012), dark(hc), k, [t.a + .3, 0, 0], 1, F).add(G.box(.04, .07, .035, .01), '#e0b850', [k[0] + .02, k[1], k[2] - .008], [t.a + .3, 0, 0], 1, 'metal');
    }
    if (hat === 'visor') { // band and brim, bald on top
      h.add(G.cyl(.335, .432, .15, 32), hc, at(0, 1.65, -.01), [-.1, 0, 0], [1, 1, .95], F).add(G.cyl(.42, .42, .045, 32), hc, at(0, 1.668, .37), [.2, 0, 0], [1.08, 1, .9], F).add(G.cyl(.4, .4, .02, 32), '#2f7a4a', at(0, 1.64, .37), [.2, 0, 0], [1.06, 1, .88], F).add(G.torus(.42, .02, 34), '#c85a14', at(0, 1.668, .37), [1.77, 0, 0], [1.08, .9, 1], F);
      sewn(tip(1.65, -.01, -.1), 18, .392, .372, .0, '#ffd8a0');
      h.add(G.box(.24, .1, .06, .03), '#f4f0e6', at(0, 1.55, -.42), [0, 0, 0], 1, F).add(G.box(.05, .13, .07, .01), '#d8dce0', at(.03, 1.55, -.43), [0, 0, 0], 1, 'metal').add(G.ball(.07, 14, 8), '#fff2e6', at(-.13, 1.778, .06), [0, 0, .3], [1.5, .25, 1], 'gloss');
      for (let i = 0; i < 13; i++) { const a = 3.5 + i / 12 * 2.42; h.add(G.ball(.075, 8, 6), L.stache, at(Math.cos(a) * .43, 1.4, Math.sin(a) * .39), [0, 0, 0], [1, 1.2, .8], H); }
      for (let i = 0; i < 3; i++) h.add(G.cyl(.006, .006, .16, 5), L.stache, at(i * .04 - .04, 1.87, -.04), [.3, 0, (i - 1) * -.4], 1, 'junk');
    }
    if (hat === 'bucket') {
      h.add(G.cyl(.4, .5, .26, 32), hc, at(0, 1.96, 0), [0, 0, 0], 1, F).add(G.cyl(.5, .66, .1, 32), hc, at(0, 1.83, 0), [0, 0, 0], 1, F).add(G.cyl(.503, .508, .05, 32), '#7a3fc0', at(0, 1.88, 0), [0, 0, 0], 1, F); topper.add(G.cyl(.015, .015, .26, 8), '#aab', at(0, 2.18, 0), [0, 0, .1], 1, 'metal').add(G.ball(.06, 14, 10), '#ff4a3a', at(-.01, 2.33, 0), [0, 0, 0], 1, 'glow');
      { const t = tip(1.885, 0, 0); sewn(t, 30, .55, .55, -.018, '#b8a8d8'); sewn(t, 34, .62, .62, -.062, '#b8a8d8'); }
    }
    if (hat === 'helmet') { const t = tip(1.437, -.025, -.16); h.add(G.dome(.53, 0, .455, 32), hc, at(0, 1.437, -.025), [t.a, 0, 0], [1, .95, 1], 'gloss').add(G.torus(.525, .025, 36), dark(hc), t.put(0, .071, 0), [1.571 + t.a, 0, 0], 1, 'gloss').add(G.box(.14, .14, .02, .01), '#ffe45c', at(0, 1.732, .413), [-.6, 0, .785], 1, 'gloss'); }
    if (hat === 'crown') { h.add(G.cyl(.32, .32, .1, 24), '#ffd23c', at(0, 1.78, -.02), [0, 0, 0], 1, 'metal'); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; h.add(G.cone(.09, .26, 6), '#ffd23c', at(Math.cos(a) * .3, 1.92, Math.sin(a) * .28 - .02), [0, 0, 0], 1, 'metal').add(G.ball(.035, 8, 6), i % 2 ? '#e02a5a' : '#2f8fe0', at(Math.cos(a) * .3, 2.06, Math.sin(a) * .28 - .02), [0, 0, 0], 1, 'gloss'); } }
    if (hat === 'band') { const snug = !hair || ['buzz', 'crop', 'mohawk', 'spikes'].includes(hair), bx = snug ? .425 : hair === 'curls' ? .5 : .465, q = snug ? .985 : .95, bz = snug ? .025 : -.01; h.add(G.cyl(bx - .012, bx + .012, .1, 30), hc, at(0, 1.62, bz), [0, 0, 0], [1, 1, q], F).add(G.cyl(bx + .004, bx + .014, .03, 30), '#e84c3d', at(0, 1.62, bz), [0, 0, 0], [1, 1, q], F); }
    if (hat === 'foil') h.add(G.cone(.42, .6, 9), '#c9ced6', at(0, 1.98, 0), [0, 0, .08], 1, 'metal');
    if (hat === 'crownlet') { topper.add(G.cyl(.415, .445, .1, 30), '#e8b83a', at(0, 1.66, -.055), [-.08, 0, 0], [1, 1, 1.04], 'metal'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; topper.add(G.cone(.07, .17, 6), '#e8b83a', at(Math.cos(a) * .415, 1.78, Math.sin(a) * .43 - .062), [0, 0, 0], 1, 'metal'); } }
    if (hat === 'hood') { const t = tip(1.355, -.085, -.84); h.add(G.dome(.51, 0, .57, 34), hc, at(0, 1.355, -.085), [t.a, 0, 0], [1, 1.14, 1.03], F).add(G.torus(.495, .042, 40), dark(hc), t.put(0, .51 * 1.14 * Math.cos(1.791), 0), [1.571 + t.a, 0, 0], [1, 1.03, 1], F); }
    if (L.headset) { h.add(G.arc(.5, .028, -.08, 3.22, 30), '#26262e', at(0, 1.4, -.01), [0, 0, 0], [.985, .93, 1.7], 'gloss'); for (const s of [-1, 1]) h.add(G.cyl(.12, .12, .1, 18), '#26262e', at(s * .48, 1.4, 0), [0, 0, 1.57], 1, 'gloss'); h.add(G.cyl(.013, .013, .6, 6), '#26262e', at(.427, 1.27, .285), [1.929, 0, .512], 1, 'gloss').add(G.ball(.042, 10, 8), '#26262e', at(.27, 1.185, .54), [0, 0, 0], 1, F); }
    const crown = topper.parts.length ? topper.build(true, fuzz) : null; if (crown) head.add(crown); head.add(h.build(true, fuzz)); if (lids) head.add(lids); if (pupils) head.add(pupils); head.position.set(0, cut, -hz); body.add(head);

    // limbs
    const slv = L.sleeve || L.top, hand = L.robot ? '#c8d2d0' : L.glove || L.skin, hk = L.robot ? 'metal' : F;
    const arm = s => {
      const g = new T.Group(), k = new Kit(); k.add(G.cap(.098, .3), slv, [0, -.17, 0], [0, 0, 0], 1, F).add(G.cyl(.112, .118, .07, 18), dark(slv), [0, -.36, 0], [0, 0, 0], 1, F).add(G.ball(.105, 16, 12), hand, [0, -.46, 0], [0, 0, 0], [1, 1.05, .8], hk);
      for (let i = 0; i < 3; i++) k.add(G.cap(.036, .07), hand, [(i - 1) * .062, -.575 + Math.abs(i - 1) * .015, .01], [0, 0, (i - 1) * .16], 1, hk); k.add(G.cap(.036, .06), hand, [-s * .1, -.46, .05], [-.3, 0, -s * .9], 1, hk);
      g.add(k.build(true, fuzz)); g.position.set(s * .37 * L.fat, .95, 0); body.add(g); return g;
    }, leg = s => {
      const g = new T.Group(), k = new Kit(); k.add(G.cap(.115, .18), L.legs, [0, -.1, 0], [0, 0, 0], 1, F).add(G.cyl(.124, .128, .05, 18), dark(L.legs), [0, -.2, 0], [0, 0, 0], 1, F);
      k.add(G.box(.21, .13, .34, .06), L.shoe, [0, -.265, .06], [0, 0, 0], 1, L.robot ? 'gloss' : 'junk').add(G.box(.225, .045, .36, .02), L.sole || '#f4f0e6', [0, -.325, .06], [0, 0, 0], 1, 'junk'); for (let i = 0; i < 3; i++) k.add(G.box(.1, .016, .016, .005), '#fff', [0, -.2 - i * .006, .1 + i * .045], [0, 0, i % 2 ? .25 : -.25], 1, 'junk');
      g.add(k.build(true, fuzz)); g.position.set(s * .17, .4, 0); body.add(g); return g;
    };
    const arms = [arm(-1), arm(1)], legs = [leg(-1), leg(1)]; root.scale.setScalar(1.06 * L.tall);
    // stuffing that pops out when they get hurt, and the tape that puts it back. It is on their back, where you can see it.
    const st = new Kit(); [[-.2, .86, .13], [-.27, .78, .1], [-.13, .8, .1], [-.21, .72, .08]].forEach(([x, y, r]) => st.add(G.ball(r, 10, 8), '#fffaf0', [x, y, bz * .98], [0, 0, 0], 1, 'plush')); const stuffing = st.build(true, fuzz); stuffing.visible = false; body.add(stuffing);
    const tp = new Kit(); for (const r of [.6, -.6]) tp.add(G.box(.36, .11, .03, .01), '#c2c0ba', [-.2, .8, bz * 1.12], [.05, .3, r], 1, 'gloss'); const taped = tp.build(); taped.visible = false; body.add(taped);
    for (const g of [...legs, crown]) if (g) g.traverse(o => { o.userData.keep = 1; }); // shoes and crowns can be seen from across the lot
    const furs = [], fine = [], soft = new Set([MAT.felt, MAT.hair]); root.traverse(o => { if (o.userData.fur != null) furs.push(o); else if (o.isMesh) { if (!soft.has(o.material) && !(L.robot && o.material === MAT.gloss) && o.material !== MAT.plush && !(L.hat === 'sun' && o.material === MAT.junk && o.geometry.attributes.position.count > 2500)) o.castShadow = false; if (!o.userData.keep && (o.material === MAT.junk && o.geometry.attributes.position.count < 2500 || o.material === MAT.metal)) fine.push(o); } });
    return { root, body, head, topper: crown, arms, legs, stuffing, taped, lids, pupils, furs, fine, px: pupils ? pupils.position.clone() : null, look: L };
  }

  const LOOKS = {
    zeke: { skin: '#f3bd94', top: '#e0a820', hoodie: '#c98f14', legs: '#3d5a99', hair: 'buzz', hairc: '#f2d878', glasses: '#17151b', shoe: '#e84c3d', back: 'SHIP\nIT', backc: '#fff4c8', lid: -.62 },
    june: { skin: '#e9a67e', top: '#e86a5a', overalls: '#3f6fc4', legs: '#3f6fc4', hair: 'bob', hairc: '#1d1a20', hat: 'sun', hatc: '#f0d080', shoe: '#d8b23a', freckles: 1, lid: -.42 },
    gary: { skin: '#dba07a', top: '#b08850', zip: '#6d5230', legs: '#544a3c', hair: 'buzz', hairc: '#5a3a26', hat: 'cap', hatc: '#d8322c', shades: 1, beard: '#5a3a26', shoe: '#6a4a2a', fat: 1.12, back: 'DRAIN\nDADDIES', backc: '#fff0d0', tools: 1 },
    cache: { robot: 1, skin: '#58d8b0', top: '#7a3fc0', legs: '#7a3fc0', zip: '#f0e8ff', collar: '#5f2d9c', chain: 1, hat: 'bucket', hatc: '#f2f6f4', shoe: '#f4f0f6' },
    brick: { skin: '#eeae88', top: '#20a0a8', zip: '#0d5f66', legs: '#20a0a8', hat: 'visor', hatc: '#f08030', stache: '#5a3218', brow: '#5a3218', tag: 1, belly: 1, fat: 1.22, tall: 1.12, shoe: '#4a3020', back: 'BOSS', backc: '#ffd890', tools: 1, lid: -.4 },
    glenn: { skin: '#f4c2a2', top: '#26305e', tie: '#d63a3a', sash: '#b8a8e8', legs: '#26305e', hair: 'swoop', hairc: '#f2f2f4', brow: '#e8e8ec' },
    kael: { skin: '#f0c4a0', top: '#8a3a34', belt: '#4a2c1a', legs: '#3a3440', shoe: '#5a3a24', hair: 'long', hairc: '#e8b84a', hat: 'crownlet', cape: '#a83a34', board: 1, brow: '#b8862a', mad: .15, lid: -.25 },
    mort: { skin: '#cdb6a8', top: '#5a4a98', robe: 1, legs: '#4a3c80', shoe: '#2a2340', hat: 'hood', hatc: '#5a4a98', beard: '#f4f2f6', brow: '#f4f2f6', mad: .4, lid: .05, clock: 1, lip: '#a88478' },
    trish: { skin: '#f3b896', baby: 1, top: '#d84878', legs: '#4a4458', hair: 'curls', hairc: '#d8441e', brow: '#a8330f', mad: .35 },
    vern: { skin: '#e8b498', top: '#e8e4da', vest: '#c0322c', legs: '#4a4f58', hair: 'buzz', hairc: '#a8a8a8', hat: 'cap', hatc: '#8898a8', brow: '#9a9a9a', tag: 1 },
    volt: { skin: '#eeb48c', top: '#f06828', zip: '#fff', legs: '#22222c', hair: 'spikes', hairc: '#2fc4f0', chain: 1, pack: '#2a2a36', shoe: '#ffffff', lid: -.6 },
    desmond: { skin: '#8a5a3c', top: '#9ccf2c', legs: '#30343c', hair: 'crop', hairc: '#22160f', hat: 'band', hatc: '#ffffff', brow: '#2a1a12' },
    sum: { skin: '#f2c4a4', top: '#d6b24a', legs: '#7a5f1e', hair: 'long', hairc: '#ecd488', hat: 'crown', brow: '#a08430', mad: .4 },
    todd: { skin: '#e2a47c', top: '#5b7a3a', zip: '#33451f', legs: '#5b7a3a', hair: 'buzz', hairc: '#5a3a1e', hat: 'helmet', hatc: '#4c6a30', brow: '#5a3a1e', mad: -.3 },
    hal: { skin: '#f0c4a4', top: '#26305e', tie: '#d63a3a', legs: '#26305e', hair: 'swoop', hairc: '#eceef2', brow: '#d8d8e0', headset: 1, lid: -.1 },
    nigel: { skin: '#b0744e', top: '#7a2430', zip: '#e0b850', legs: '#2a2228', hair: 'buzz', hairc: '#2a1a14', beard: '#2a1a14', brow: '#2a1a14', headset: 1, lid: .1 }
  };
  const pick = (a, r) => a[Math.floor(r() * a.length)];
  function randomLook(r = Math.random) {
    const L = {
      skin: pick(['#f3bd94', '#e0a078', '#b87850', '#8a5a3c', '#6b432c', '#f0cdb0', '#9fd08a', '#8fb8e8', '#d8a0e0'], r),
      top: pick(['#e84c3d', '#3f8ed8', '#f4b83a', '#5fb85a', '#a05cc8', '#ef7fa8', '#f4f0e4', '#2c8f88', '#f08030'], r),
      legs: pick(['#33406e', '#5a4636', '#3a3a42', '#7a3a4a', '#4a6a5a'], r),
      hair: pick(['buzz', 'bob', 'curls', 'long', 'bun', 'mohawk', 'swoop', null], r),
      hairc: pick(['#2a1c18', '#6a3a1e', '#e8c060', '#d85a24', '#9a9aa4', '#3aa8a0', '#e85a98'], r),
      hat: pick([null, null, null, 'cap', 'band'], r), hatc: pick(['#7a6ad0', '#3f8ed8', '#5fb85a', '#f4b83a'], r),
      brow: pick([null, '#3a2418'], r), stache: pick([null, null, null, '#4a2c1a'], r),
      glasses: pick([null, null, null, '#2a2a30'], r), fat: .9 + r() * .35, tall: .84 + r() * .26, freckles: r() < .25, lid: -.7 + r() * .75, shoe: pick(['#33282a', '#e84c3d', '#f4f0e6', '#3f6fc4', '#7a4a2a'], r),
      patch: pick([null, null, '#fff0a0', '#7ad0e0'], r)
    }; if (L.hat === 'cap') L.glasses = null; return L; // the brim is exactly where the glasses would be
  }

  function beef() {
    const F = 'plush', k = new Kit(), g = new T.Group(), c = '#f4ead8', br = '#8a5230';
    k.add(G.ball(.36, 16, 12), c, [0, .42, -.1], [0, 0, 0], [.95, .85, 1.35], F);
    k.add(G.ball(.2, 10, 8), br, [.16, .56, -.3], [0, 0, 0], [1, .8, 1.2], F);
    for (const x of [-.2, .2]) for (const z of [-.4, .22]) k.add(G.cap(.09, .14), c, [x, .15, z], [0, 0, 0], 1, F);
    k.add(G.torus(.29, .045, 26), '#d8322c', [0, .545, .17], [-.6, 0, 0], 1, F).add(G.cyl(.05, .05, .02, 14), '#ffd23c', [0, .29, .375], [1.2, 0, 0], 1, 'metal');
    g.add(k.build(true, 1));
    const h = new Kit();
    h.add(G.ball(.34, 16, 12), c, [0, 0, 0], [0, 0, 0], [1.1, .92, .95], F);
    h.add(G.ball(.2, 12, 8), br, [.17, .1, .08], [0, 0, 0], [1, 1, .9], F);
    for (const s of [-1, 1]) {
      h.add(G.ball(.16, 12, 8), '#fff6e8', [s * .11, -.12, .27], [0, 0, 0], [1, .8, .8], F);
      h.add(G.ball(.1, 12, 8), '#fffdf6', [s * .14, .1, .27], [0, 0, 0], [1, 1.1, .7], 'gloss');
      h.add(G.ball(.05, 8, 6), '#191417', [s * .13, .09, .335], [0, 0, 0], [1, 1, .5], 'gloss');
      h.add(G.ball(.13, 10, 8), br, [s * .33, .18, -.02], [0, 0, s * -.7], [.55, 1.1, .8], F);
    }
    h.add(G.ball(.075, 10, 8), '#2a1c1c', [0, .0, .37], [0, 0, 0], [1.3, .9, .8], 'gloss');
    const head = h.build(true, 1); head.position.set(0, .74, .38); g.add(head);
    return { root: g, head };
  }
  function goat() {
    const k = new Kit(), F = 'plush', c = '#e8e4dc';
    k.add(G.ball(.3, 12, 10), c, [0, .48, 0], [0, 0, 0], [.8, .8, 1.3], F).add(G.ball(.19, 12, 8), c, [0, .78, .38], [.3, 0, 0], [.8, .9, 1.25], F);
    for (const s of [-1, 1]) {
      k.add(G.cone(.05, .24, 7), '#8a7a60', [s * .09, 1.0, .28], [-.5, 0, s * -.2], 1, 'junk').add(G.ball(.07, 8, 6), c, [s * .2, .84, .3], [0, 0, s * .4], [1.4, .5, .7], F);
      k.add(G.ball(.055, 8, 6), '#ffd84a', [s * .11, .84, .52], [0, 0, 0], 1, 'gloss').add(G.box(.06, .02, .02, .005), '#191417', [s * .12, .84, .572], [0, 0, 0], 1, 'gloss');
      for (const z of [-.24, .24]) k.add(G.cap(.05, .26), '#cfc9bc', [s * .14, .18, z], [0, 0, 0], 1, F);
    }
    k.add(G.cone(.06, .2, 7), '#b8b0a0', [0, .6, .56], [2.9, 0, 0], 1, F);
    return { root: k.build(true, 1) };
  }
  // The Grand Organ. Keyboard for teeth, a heart you can see when it opens up, still wearing the sash.
  function grandOrgan() {
    const root = new T.Group(), body = new T.Group(), top = new T.Group(), pipes = [], W = '#7a2c22', gold = '#e8b83a', M = 'metal'; root.add(body);
    const b = new Kit(); b.add(G.box(5.2, 2.2, 2.4, .2), W, [0, 2.0, 0], [0, 0, 0], 1, 'gloss').add(G.box(5.5, .28, 2.7, .08), gold, [0, 3.02, 0], [0, 0, 0], 1, M).add(G.box(5.5, .3, 2.7, .08), gold, [0, .95, 0], [0, 0, 0], 1, M).add(G.box(4.5, .5, 1.9, .1), '#3a0d14', [0, 3.0, .15], [0, 0, 0], 1, 'felt').add(G.ball(1, 24, 14), '#e0486a', [0, 3.12, .5], [0, 0, 0], [1.5, .28, .85], 'felt');
    for (let i = 0; i < 14; i++) b.add(G.box(.3, .5, .34, .05), '#fffdf2', [(i - 6.5) * .325, 3.3, 1.12], [-.08, 0, 0], 1, 'gloss'); for (const i of [0, 1, 3, 4, 5, 7, 8, 10, 11, 12]) b.add(G.box(.17, .34, .3, .04), '#1a141c', [(i - 6) * .325, 3.42, 1.0], [-.08, 0, 0], 1, 'gloss');
    for (let i = 0; i < 5; i++) b.add(G.cyl(.17, .17, .16, 20), i % 2 ? '#fffdf2' : gold, [(i - 2) * .85, 1.55, 1.24], [1.57, 0, 0], 1, M).add(G.ball(.09, 12, 8), ['#e02a2a', '#2fa84a', '#3f8ef0'][i % 3], [(i - 2) * .85, 1.55, 1.36], [0, 0, 0], 1, 'glow');
    b.add(G.box(.75, 5.0, .12, .04), '#b8a8e8', [.1, 2.2, 1.28], [0, 0, -1.05], 1, 'felt'); for (const [x, z] of [[-2.1, .8], [2.1, .8], [-2.1, -.8], [2.1, -.8]]) b.add(G.cyl(.13, .2, 1.2, 14), gold, [x, .45, z], [0, 0, x * .06], 1, M).add(G.ball(.3, 16, 10), W, [x * 1.04, .12, z], [0, 0, 0], [1.2, .5, 1.3], 'gloss');
    for (const s of [-1, 1]) { b.add(G.cyl(.55, .75, .5, 22), gold, [s * 2.95, 2.4, .1], [0, 0, s * -1.57], 1, M).add(G.cyl(.42, .5, .52, 22), '#2a1216', [s * 3.0, 2.4, .1], [0, 0, s * -1.57], 1, 'junk'); } body.add(b.build());
    const vt = sign('VOTE ME', '#b8a8e8', '#3a2450', 2.1, .52); vt.position.set(.1, 2.2, 1.36); vt.rotation.z = .52; body.add(vt);
    const t = new Kit(); t.add(G.box(5.2, 1.0, 2.4, .2), W, [0, .55, 1.15], [0, 0, 0], 1, 'gloss').add(G.box(5.4, .24, 2.6, .08), gold, [0, .1, 1.15], [0, 0, 0], 1, M).add(G.box(5.4, .22, 2.6, .08), gold, [0, 1.05, 1.15], [0, 0, 0], 1, M).add(G.box(4.5, .12, 1.9, .05), '#3a0d14', [0, .0, 1.2], [0, 0, 0], 1, 'felt'); for (let i = 0; i < 14; i++) t.add(G.box(.3, .34, .3, .05), '#fffdf2', [(i - 6.5) * .325, -.1, 2.24], [.06, 0, 0], 1, 'gloss');
    for (const s of [-1, 1]) t.add(G.ball(.52, 28, 20), '#fffdf6', [s * .95, .75, 2.25], [0, 0, 0], [1, 1, .6], 'gloss').add(G.ball(.2, 18, 12), '#17101a', [s * .88, .7, 2.55], [0, 0, 0], [1, 1, .5], 'gloss').add(G.ball(.06, 8, 6), '#fff', [s * .88 - .07, .79, 2.66], [0, 0, 0], 1, 'glow').add(G.box(1.15, .3, .5, .1), W, [s * .98, 1.12, 2.4], [0, 0, s * .32], 1, 'gloss');
    top.add(t.build()); top.position.set(0, 3.28, -1.15); body.add(top);
    const hs = [1.6, 2.2, 2.9, 3.7, 4.3, 3.7, 2.9, 2.2, 1.6]; hs.forEach((h, i) => { const k = new Kit(), r = .2 + h * .022; k.add(G.cyl(r, r * .9, h, 22), i % 2 ? '#f0c85a' : '#d8a23a', [0, h / 2, 0], [0, 0, 0], 1, M).add(G.torus(r, .045, 22), '#fff0b8', [0, h, 0], [1.57, 0, 0], 1, M).add(G.cyl(r * .86, r * .86, .03, 20), '#1c0f12', [0, h + .01, 0], [0, 0, 0], 1, 'junk').add(G.box(r * 1.25, .3, .08, .03), '#1c0f12', [0, .55, r * .92], [0, 0, 0], 1, 'junk').add(G.cone(r * .95, .35, 20), gold, [0, -.1, 0], [3.14, 0, 0], 1, M); const g = k.build(); g.position.set((i - 4) * .56, 1.1, .7 - Math.abs(i - 4) * .05); top.add(g); pipes.push(g); });
    const hk = new Kit(); hk.add(G.ball(.5, 20, 14), '#ff3a5a', [0, 0, 0], [0, 0, 0], [1.1, .95, .8], 'glow'); const heart = hk.build(false); heart.position.set(0, 3.35, -.35); body.add(heart); root.add(body);
    return { root, body, top, pipes, heart };
  }
  function spawn() { // glitch creatures, in hats
    const k = new Kit(), cs = ['#ff4ad0', '#3af0e0', '#8a5aff']; for (let i = 0; i < 4; i++) k.add(G.box(.52 - i * .03, .17, .42, .04), cs[i % 3], [(i % 2 ? .06 : -.05) * (i + 1) * .5, .3 + i * .17, 0], [0, i * .12, 0], 1, 'felt');
    k.add(G.ball(.13, 14, 10), '#fffdf6', [-.12, .72, .21], [0, 0, 0], [1, 1, .7], 'gloss').add(G.ball(.08, 12, 8), '#fffdf6', [.14, .68, .22], [0, 0, 0], [1, 1, .7], 'gloss').add(G.ball(.055, 10, 8), '#191417', [-.11, .72, .3], [0, 0, 0], [1, 1, .5], 'gloss').add(G.ball(.035, 8, 6), '#191417', [.14, .68, .275], [0, 0, 0], [1, 1, .5], 'gloss');
    k.add(G.cyl(.27, .27, .035, 20), '#26262e', [0, .92, 0], [0, 0, .1], 1, 'felt').add(G.cyl(.16, .17, .26, 20), '#26262e', [-.01, 1.06, 0], [0, 0, .1], 1, 'felt').add(G.cyl(.173, .175, .06, 20), '#ffd24a', [0, .97, 0], [0, 0, .1], 1, 'felt'); for (const s of [-1, 1]) k.add(G.cap(.05, .14), '#26262e', [s * .13, .13, 0], [0, 0, 0], 1, 'felt').add(G.cap(.04, .16), cs[s > 0 ? 1 : 0], [s * .32, .5, .06], [-.5, 0, s * .6], 1, 'felt');
    for (let i = 0; i < 5; i++) k.add(G.raw(.09, .05, .05), cs[i % 3], [Math.sin(i * 2.3) * .42, .3 + i * .15, Math.cos(i * 3) * .2], [0, 0, 0], 1, 'glow'); return { root: k.build(true, 1) };
  }
  // what people leave with. Each is pinned to the puppet's body
  const GIFT = {
    balloon(k, c) { k.add(G.ball(.36, 20, 16), c, [.55, 2.75, 0], [0, 0, 0], [1, 1.15, 1], 'gloss').add(G.cone(.06, .1, 8), c, [.55, 2.31, 0], [0, 0, 0], 1, 'gloss').add(G.cyl(.008, .008, 1.7, 5), '#fff8e0', [.52, 1.45, .02], [0, 0, -.04], 1, 'junk'); },
    ring(k) { k.add(G.torus(.5, .17, 26), '#ffd02e', [0, .62, 0], [1.57, 0, 0], 1, 'gloss').add(G.ball(.19, 16, 12), '#ffd02e', [0, .92, .56], [0, 0, 0], 1, 'gloss').add(G.cone(.08, .2, 10), '#f07820', [0, .9, .8], [1.57, 0, 0], [1.3, 1, .6], 'gloss'); for (const s of [-1, 1]) k.add(G.ball(.035, 8, 6), '#191417', [s * .1, .98, .7], [0, 0, 0], 1, 'gloss'); },
    sushi(k) { k.add(G.cyl(.34, .26, .06, 22), '#fffdf6', [0, .86, .66], [0, 0, 0], 1, 'gloss'); for (let i = 0; i < 4; i++) k.add(G.cyl(.09, .09, .1, 14), '#26402e', [(i % 2 - .5) * .24, .94, .58 + Math.floor(i / 2) * .2], [0, 0, 0], 1, 'felt').add(G.cyl(.07, .07, .11, 12), '#fffaf0', [(i % 2 - .5) * .24, .945, .58 + Math.floor(i / 2) * .2], [0, 0, 0], 1, 'felt').add(G.cyl(.03, .03, .12, 8), ['#ff7a5a', '#6fc05a'][i % 2], [(i % 2 - .5) * .24, .95, .58 + Math.floor(i / 2) * .2], [0, 0, 0], 1, 'felt'); },
    bag(k) { k.add(G.ball(.32, 18, 14), '#c89a5a', [0, .72, .62], [0, 0, 0], [1, .95, .85], 'felt').add(G.cyl(.12, .16, .14, 14), '#c89a5a', [0, 1.05, .62], [0, 0, 0], 1, 'felt').add(G.torus(.13, .03, 14), '#7a4a26', [0, 1.0, .62], [1.57, 0, 0], 1, 'felt').add(G.box(.05, .26, .03, .01), '#2f7f3f', [0, .74, .9], [0, 0, 0], 1, 'felt').add(G.torus(.075, .025, 12), '#2f7f3f', [0, .79, .895], [0, 0, 0], 1, 'felt').add(G.torus(.075, .025, 12), '#2f7f3f', [0, .69, .895], [0, 0, 0], 1, 'felt'); },
    bouquet(k) { k.add(G.cone(.16, .4, 12), '#fffaf0', [0, .78, .6], [3.4, 0, 0], 1, 'felt'); for (let i = 0; i < 9; i++) k.add(G.ball(.09, 10, 8), ['#ff7fa8', '#fff', '#e84c6d'][i % 3], [Math.cos(i * 2.4) * .06 * Math.sqrt(i), 1.03 + (i % 3) * .03, .56 + Math.sin(i * 2.4) * .06 * Math.sqrt(i)], [0, 0, 0], 1, 'felt'); for (let i = 0; i < 7; i++) k.add(G.ball(.17, 10, 8), '#ffffff', [(i - 3) * .13, 1.55 - Math.abs(i - 3) * .04, -.42], [0, 0, 0], [1, 1.5, .4], 'felt'); }
  }, gifts = {};
  function gift(kind, i = 0) { const c = ['#ff4a5a', '#3f8ef0', '#ffd02e', '#8a4ae0', '#5fc05a'][i % 5], key = kind + (kind === 'balloon' ? c : ''); if (!gifts[key]) { const k = new Kit(); GIFT[kind](k, c); gifts[key] = k.build(); } return gifts[key].clone(); }
  function piccoling() {
    const k = new Kit();
    [[0, 1, .13], [-.19, .72, .1], [.19, .8, .1]].forEach(([x, h, r], i) => {
      k.add(G.cyl(r, r * .8, h, 16), ['#e0b04a', '#d0a040', '#d8a848'][i], [x, .35 + h / 2, 0], [0, 0, 0], 1, 'gloss').add(G.torus(r, r * .2, 18), '#8a5a28', [x, .35 + h, 0], [1.571, 0, 0], 1, 'gloss').add(G.cyl(r * .9, r * .9, .02, 14), '#1c1210', [x, .355 + h, 0], [0, 0, 0], 1, 'junk');
      k.add(G.torus(r * .97, r * .13, 16), '#8a5a28', [x, .74, 0], [1.571, 0, 0], 1, 'gloss').add(G.cone(r * .82, .12, 14), '#8a5a28', [x, .3, 0], [3.1416, 0, 0], 1, 'gloss');
      if (i) k.add(G.box(r * 1.1, .07, .05, .015), '#1c1210', [x, .55, r * .82], [0, 0, 0], 1, 'junk').add(G.box(r * 1.3, .03, .06, .01), '#f4d484', [x, .6, r * .84], [.5, 0, 0], 1, 'gloss');
    });
    k.add(G.box(.17, .1, .05, .02), '#1c1210', [0, .9, .115], [0, 0, 0], 1, 'junk').add(G.box(.2, .03, .06, .01), '#f4d484', [0, .965, .125], [.5, 0, 0], 1, 'gloss'); for (let i = 0; i < 3; i++) k.add(G.cone(.022, .05, 4), '#fff6e0', [(i - 1) * .05, .925, .145], [3.1416, 0, 0], 1, 'gloss');
    for (const s of [-1, 1]) {
      k.add(G.ball(.075, 14, 10), '#2a1810', [s * .075, 1.12, .095], [0, 0, 0], [1, 1, .6], 'gloss').add(G.ball(.05, 12, 8), '#ff6a2a', [s * .075, 1.12, .125], [0, 0, 0], [1, 1, .5], 'glow').add(G.ball(.02, 8, 6), '#1c0a06', [s * .068, 1.115, .15], [0, 0, 0], [.7, 1.3, .5], 'junk').add(G.box(.12, .035, .05, .012), '#5a3414', [s * .08, 1.2, .135], [0, 0, s * .42], 1, 'junk');
      k.add(G.cyl(.022, .022, .3, 6), '#4a3018', [s * .13, .17, 0], [0, 0, s * .25], 1, 'junk').add(G.ball(.06, 10, 6), '#4a3018', [s * .17, .035, .04], [0, 0, 0], [.9, .55, 1.5], 'junk');
    }
    return { root: k.build() };
  }

  // ---------- junk ----------
  // Every piece faces +z and stands on y=0. Walls are about 2.6 wide and 2.4 tall.
  // The side the customers never see: a grille, a socket, a cable that has been taped, and a warning somebody stuck on
  function rear(k, x, y, w, h, z, dark = '#2a2c34') {
    const n = Math.max(3, Math.round(h / .11)); k.add(G.box(w, h, .03, .012), dark, [x, y, z], [0, 0, 0], 1, 'gloss');
    for (let i = 0; i < n; i++) k.add(G.box(w * .86, .035, .03, .01), '#8f979e', [x, y + ((i + .5) / n - .5) * h * .9, z - .02], [.5, 0, 0], 1, 'gloss');
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(G.ball(.018, 6, 4), '#d8dce0', [x + a * w * .46, y + b * h * .45, z - .018], [0, 0, 0], 1, 'gloss');
  }
  function cable(k, x, y, z, side = 1) {
    k.add(G.box(.16, .16, .05, .02), '#e8e4da', [x, y, z], [0, 0, 0], 1, 'gloss').add(G.box(.1, .1, .07, .02), '#2a2c34', [x, y, z - .03], [0, 0, 0], 1, 'gloss');
    k.add(G.cyl(.022, .022, y - .03, 6), '#2a2c34', [x, y / 2, z - .05], [0, 0, 0], 1, 'gloss').add(G.cyl(.022, .022, .4, 6), '#2a2c34', [x + side * .2, .03, z - .05], [0, 0, 1.571], 1, 'gloss');
    k.add(G.cyl(.034, .034, .1, 8), '#e9e2d0', [x, y * .45, z - .05], [0, 0, 0], 1, 'felt');
  }
  function warn(k, x, y, z, t = 0) { k.add(G.box(.24, .24, .012, .004), '#ffd23c', [x, y, z], [0, 0, t], 1, 'gloss').add(G.box(.035, .1, .014, .004), '#26262e', [x, y + .025, z - .004], [0, 0, t], 1, 'gloss').add(G.box(.035, .035, .014, .004), '#26262e', [x + .06 * Math.sin(t), y - .06, z - .004], [0, 0, t], 1, 'gloss'); }
  const DRAW = {
    tin(k, c) {
      k.add(G.wave(2.6, 2.3, .06, 13, 78), '#a9b7bf', [0, 1.17, .02], [0, 0, 0], 1, 'gloss');
      k.add(G.wave(.8, .9, .065, 4, 24), '#b8683a', [-.7, .5, .03], [0, 0, 0], 1, 'junk');
      k.add(G.wave(1.0, .7, .065, 5, 30), c[0], [.62, 1.75, .035], [0, 0, 0], 1, 'junk');
      for (const y of [.35, 2.0]) { k.add(G.box(2.6, .13, .1, .02), '#8a5f38', [0, y, -.09]); for (let i = 0; i < 7; i++) k.add(G.ball(.032, 7, 5), '#dfe5e8', [(i - 3) * .4, y, .085], [0, 0, 0], [1, 1, .6], 'gloss'); }
    },
    mattress(k, c) {
      k.add(G.box(2.4, 2.35, .42, .18), '#f3ead6', [0, 1.18, 0], [0, 0, 0], 1, 'felt');
      for (let i = -3; i <= 3; i++) k.add(G.box(.09, 2.2, .02, .01), i % 2 ? '#7fa8d8' : c[0], [i * .33, 1.18, .21], [0, 0, 0], 1, 'felt');
      for (let i = 0; i < 9; i++) k.add(G.ball(.045, 8, 6), '#c9b48c', [(i % 3 - 1) * .7, .5 + Math.floor(i / 3) * .7, .225], [0, 0, 0], [1, 1, .5], 'felt');
      k.add(G.ball(.3, 14, 8), '#d8b868', [.55, .62, .2], [0, 0, 0], [1.2, .8, .08], 'felt');
      for (let i = 0; i < 9; i++) k.add(G.ball(.05, 8, 6), '#c9b48c', [(i % 3 - 1) * .7, .5 + Math.floor(i / 3) * .7, -.215], [0, 0, 0], [1, 1, .5], 'felt');
      k.add(G.box(.5, .42, .03, .01), '#8fb0d0', [-.62, 1.52, -.215], [0, 0, .12], 1, 'felt').add(G.box(.3, .2, .02, .005), '#fffdf4', [.8, .2, -.225], [0, 0, -.1], 1, 'felt').add(G.box(.2, .02, .022, .004), '#c0322c', [.8, .24, -.228], [0, 0, -.1], 1, 'felt').add(G.box(.2, .02, .022, .004), '#8a8078', [.8, .19, -.228], [0, 0, -.1], 1, 'felt');
    },
    curtain(k, c) {
      k.add(G.cyl(.04, .04, 2.7, 8), '#c4ccd2', [0, 2.35, 0], [0, 0, 1.57], 1, 'gloss');
      for (const s of [-1, 1]) { k.add(G.cyl(.05, .05, 2.4, 8), '#c4ccd2', [s * 1.27, 1.2, 0], [0, 0, 0], 1, 'gloss'); k.add(G.cyl(.18, .22, .08, 12), '#8a9298', [s * 1.27, .04, 0], [0, 0, 0], 1, 'gloss'); }
      k.add(G.wave(2.4, 2.1, .1, 7, 70), '#9fdce8', [0, 1.24, .02], [0, 0, 0], 1, 'junk');
      for (let i = 0; i < 9; i++) {
        const x = (i % 3 - 1) * .75 + (Math.floor(i / 3) % 2) * .2, y = .55 + Math.floor(i / 3) * .65;
        k.add(G.ball(.12, 10, 8), '#ffd02e', [x, y, .14], [0, 0, 0], [1.2, .8, .4]).add(G.ball(.075, 8, 6), '#ffd02e', [x + .11, y + .12, .15], [0, 0, 0], [1, 1, .5]).add(G.cone(.03, .08, 6), '#f07820', [x + .21, y + .11, .15], [0, 0, -1.57]);
      }
    },
    cardboard(k, c) {
      [[-.68, .45, 1.2, .9], [.62, .5, 1.25, 1.0], [-.3, 1.32, 1.4, .82], [.86, 1.34, .8, .66], [.1, 2.05, 1.3, .62]].forEach(([x, y, w, h], i) => {
        k.add(G.box(w, h, .62, .03), ['#c99a62', '#b98850', '#d2a56e'][i % 3], [x, y, (i % 2) * .05], [0, (i % 3 - 1) * .05, 0]);
        k.add(G.box(.14, h * 1.005, .64, .01), '#e2c89a', [x, y, (i % 2) * .05], [0, (i % 3 - 1) * .05, 0]);
        k.add(G.box(w * .34, .05, .01, .003), '#6b4322', [x + w * .26, y - h * .26, .33 + (i % 2) * .05]);
        k.add(G.box(w * .24, .05, .01, .003), '#6b4322', [x + w * .26, y - h * .36, .33 + (i % 2) * .05]);
      });
    },
    plywood(k, c) {
      [2.35, 2.1, 2.45, 2.2, 2.3].forEach((h, i) => k.add(G.box(.48, h, .1, .015), ['#d9a562', '#c8904c', '#e2b478', '#bd8644', '#d49c58'][i], [(i - 2) * .51, h / 2, 0], [0, 0, (i % 2 ? 1 : -1) * .012]));
      k.add(G.box(2.6, .2, .09, .015), '#a8743a', [0, .5, .09], [0, 0, .02]).add(G.box(2.6, .2, .09, .015), c[0], [0, 1.72, .09], [0, 0, -.03]);
      k.add(G.box(2.5, .16, .07, .015), '#8a5f38', [0, .62, -.08], [0, 0, 0]).add(G.box(2.5, .16, .07, .015), '#8a5f38', [0, 1.62, -.08], [0, 0, 0]).add(G.box(2.35, .15, .06, .015), '#a8743a', [0, 1.12, -.12], [0, 0, .42]);
      for (const [x, y] of [[-.98, .9], [.55, 1.95], [.02, .35]]) k.add(G.ball(.05, 8, 6), '#7a4a22', [x, y, .048], [0, 0, 0], [1, 1.5, .16]).add(G.ball(.05, 8, 6), '#7a4a22', [-x, y, -.048], [0, 0, 0], [1, 1.5, .16]);
      for (let i = 0; i < 10; i++) k.add(G.ball(.03, 6, 4), '#6a6a70', [(i % 5 - 2) * .51, i < 5 ? .5 : 1.72, .145], [0, 0, 0], 1, 'gloss');
    },
    carpet(k, c) {
      for (const s of [-1, 1]) k.add(G.box(.12, 2.5, .12, .02), '#a8743a', [s * 1.2, 1.25, -.06]);
      k.add(G.box(2.5, .12, .12, .02), '#a8743a', [0, 2.44, -.06]);
      k.add(G.box(2.2, 2.25, .09, .03), '#a8452c', [0, 1.28, .03], [0, 0, 0], 1, 'felt').add(G.box(1.9, 1.95, .02, .008), '#c79a72', [0, 1.28, -.02], [0, 0, 0], 1, 'felt').add(G.box(.44, .3, .02, .005), '#fffdf4', [.62, .55, -.034], [0, 0, .06], 1, 'felt').add(G.box(.3, .03, .022, .004), '#c0322c', [.62, .6, -.037], [0, 0, .06], 1, 'felt').add(G.box(2.3, .07, .06, .01), '#8a5f38', [0, 1.3, -.08], [0, 0, .8]);
      k.add(G.box(1.86, 1.9, .03, .01), '#e8a23c', [0, 1.28, .075], [0, 0, 0], 1, 'felt').add(G.box(1.6, 1.64, .03, .01), '#5a2c3a', [0, 1.28, .09], [0, 0, 0], 1, 'felt');
      for (let i = 0; i < 4; i++) k.add(G.ball(.32, 16, 8), i % 3 ? '#e8a23c' : c[0], [(i % 2 - .5) * .78, .9 + Math.floor(i / 2) * .78, .1], [0, 0, 0], [1, 1, .1], 'felt');
      for (let i = 0; i < 14; i++) k.add(G.box(.07, .16, .03, .01), '#f0d8a8', [(i - 6.5) * .16, .1, .04], [0, 0, 0], 1, 'felt');
    },
    noodles(k, c) {
      const cs = ['#ff5fa0', '#38c8f0', '#ffe03c', '#6fdc5a', '#ff8a30', '#a070f0'];
      for (let i = 0; i < 10; i++) { const h = 2.1 + ((i * 7) % 5) * .1; k.add(G.cyl(.125, .125, h, 12), cs[i % 6], [(i - 4.5) * .262, h / 2, 0], [0, 0, 0], 1, 'felt').add(G.cyl(.05, .05, .02, 10), '#3a3040', [(i - 4.5) * .262, h + .005, 0]); }
      for (const y of [.6, 1.6]) k.add(G.box(2.7, .13, .3, .03), '#b9bec4', [0, y, 0], [0, 0, 0], 1, 'gloss');
    },
    bubble(k, c) {
      for (const s of [-1, 1]) k.add(G.box(.13, 2.4, .13, .02), '#c8904c', [s * 1.22, 1.2, 0]);
      for (const y of [.1, 2.35]) k.add(G.box(2.55, .13, .13, .02), '#c8904c', [0, y, 0]);
      k.add(G.box(2.35, 2.2, .03, .01), '#cfeaf5', [0, 1.22, 0], [0, 0, 0], 1, 'clear');
      for (let i = 0; i < 88; i++) k.add(G.ball(.09, 7, 5), '#f2fcff', [(i % 11 - 5) * .21 + (Math.floor(i / 11) % 2) * .06, .32 + Math.floor(i / 11) * .26, .03], [0, 0, 0], [1, 1, .55], 'gloss');
    },
    // --- things with a plug ---
    dryer(k) {
      for (const s of [-1, 1]) { k.add(G.box(1.0, 1.35, 1.0, .07), '#eef0ee', [s * .53, .68, 0], [0, 0, 0], 1, 'gloss').add(G.torus(.32, .06, 22), '#a9b0b6', [s * .53, .62, .5], [0, 0, 0], 1, 'gloss').add(G.cyl(.3, .3, .04, 20), s > 0 ? '#5a88b8' : '#d86a50', [s * .53, .62, .5], [1.57, 0, 0], 1, 'gloss'); k.add(G.box(.8, .16, .05, .02), '#38b0a8', [s * .53, 1.18, .5], [0, 0, 0], 1, 'gloss'); }
      for (const s of [-1, 1]) { rear(k, s * .53, .85, .62, .4, -.505, '#9aa2a8'); k.add(G.cyl(.13, .13, .14, 14), '#5a626a', [s * .53, .36, -.53], [1.571, 0, 0], 1, 'gloss'); k.add(G.cyl(.05, .05, .04, 12), '#fffdf4', [s * .76, 1.18, .53], [1.571, 0, 0], 1, 'gloss'); k.add(G.box(.05, .16, .06, .02), '#6a727a', [s * .53 + .3, .62, .54], [0, 0, 0], 1, 'gloss').add(G.ball(.24, 12, 8), s > 0 ? '#ff9ac0' : '#ffe07a', [s * .53, .55, .5], [0, 0, .3], [1, .55, .12], 'felt'); }
      k.add(G.torus(.36, .085, 18), '#c4ccd2', [0, .36, -.56], [0, 0, 0], [1.45, .5, 1], 'gloss'); cable(k, .92, .5, -.52, -1); warn(k, -.12, 1.16, -.512, .1);
      k.add(G.box(.7, .26, .5, .1), '#e86a9a', [-.4, 1.46, .1], [0, .3, .05], 1, 'felt').add(G.box(.5, .2, .4, .08), '#f4d44a', [.5, 1.44, 0], [0, -.3, 0], 1, 'felt');
    },
    slushie(k) {
      k.add(G.box(1.9, .8, .95, .06), '#d8d4cc', [0, .4, 0], [0, 0, 0], 1, 'gloss');
      rear(k, -.3, .42, .9, .46, -.48); cable(k, .62, .4, -.49, -1); warn(k, .3, .56, -.482, -.12); k.add(G.box(1.8, .05, .3, .02), '#8f979e', [0, .1, .56], [0, 0, 0], 1, 'gloss');
      for (const s of [-1, 0, 1]) k.add(G.cyl(.215, .19, .56, 18), ['#ff4a6a', '#2f8ff0', '#6fdc5a'][s + 1], [s * .58, 1.12, 0], [0, 0, 0], 1, 'felt').add(G.ball(.2, 14, 8), ['#ff8aa0', '#7fc0ff', '#a8f090'][s + 1], [s * .58, 1.4, 0], [0, 0, 0], [1, .4, 1], 'felt').add(G.cyl(.25, .22, .75, 18), ['#ff2a50', '#1470e8', '#3fc020'][s + 1], [s * .58, 1.2, 0], [0, 0, 0], 1, 'clear').add(G.torus(.225, .02, 18), '#c4ccd2', [s * .58, .83, 0], [1.571, 0, 0], 1, 'gloss').add(G.ball(.035, 7, 5), ['#ff4a6a', '#2f8ff0', '#6fdc5a'][s + 1], [s * .58, .6, .52], [0, 0, 0], [1, 1.6, 1], 'gloss').add(G.cyl(.28, .28, .1, 18), '#e83a3a', [s * .58, 1.62, 0], [0, 0, 0], 1, 'gloss').add(G.box(.1, .14, .16, .03), '#2a2a30', [s * .58, .72, .5], [0, 0, 0], 1, 'gloss');
    },
    vending(k, c) {
      k.add(G.box(1.35, 2.2, .85, .06), c[0], [0, 1.1, 0], [0, 0, 0], 1, 'gloss').add(G.box(.86, 1.5, .04, .02), '#1e2a38', [-.16, 1.3, .42], [0, 0, 0], 1, 'gloss').add(G.box(.22, .5, .04, .02), '#d8dce0', [.48, 1.3, .43], [0, 0, 0], 1, 'gloss');
      const cs = ['#ffd23c', '#ff5a4a', '#5fd86a', '#ff8ac0']; for (let i = 0; i < 12; i++) k.add(G.box(.18, .26, .1, .03), cs[(i * 5) % 4], [-.44 + (i % 4) * .19, .76 + Math.floor(i / 4) * .46, .46], [0, 0, 0], 1, 'gloss');
      k.add(G.box(.7, .18, .05, .02), '#10151c', [-.16, .3, .42], [0, 0, 0], 1, 'gloss');
      for (let i = 0; i < 3; i++) k.add(G.box(.82, .03, .12, .01), '#8f979e', [-.16, .61 + i * .46, .45], [0, 0, 0], 1, 'gloss'); k.add(G.box(.18, .26, .08, .03), '#ff5a4a', [.03, .52, .47], [0, 0, .7], 1, 'gloss');
      for (let i = 0; i < 9; i++) k.add(G.box(.045, .045, .03, .01), '#4a5660', [.42 + (i % 3) * .06, 1.36 + Math.floor(i / 3) * .06, .46], [0, 0, 0], 1, 'gloss'); k.add(G.box(.12, .02, .03, .005), '#10151c', [.48, 1.24, .46], [0, 0, 0], 1, 'gloss').add(G.box(.12, .1, .03, .01), '#10151c', [.48, 1.13, .46], [0, 0, 0], 1, 'gloss');
      rear(k, 0, 1.55, .95, .7, -.43); rear(k, -.25, .45, .5, .4, -.43); cable(k, .42, .5, -.44, -1); warn(k, .42, .98, -.435, .14);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.add(G.box(.02, .07, .7, .008), ['#fff4d8', '#ffd23c', '#fff4d8'][i], [s * .676, .5 + i * .13, 0], [0, 0, 0], 1, 'gloss');
    },
    turret(k) {
      const C = ['#ff4a4a', '#ffd23c', '#3f8ef0'];
      for (let i = 0; i < 4; i++) k.add(G.torus(.62, .27, 22), C[i % 3], [0, .28 + i * .42, 0], [1.57, 0, 0], 1, 'gloss');
      for (let i = 0; i < 3; i++) k.add(G.cap(.1, .12), '#5a2ea0', [Math.sin(i * 2.09 + .35) * .84, 1.32, Math.cos(i * 2.09 + .35) * .84], [0, i * 2.09 + .35, 0], [1, 1, .45], 'gloss');
      for (let i = 0; i < 9; i++) k.add(G.ball(.075, 9, 6), i % 2 ? '#ffd23c' : '#ff4a4a', [Math.sin(i * .698) * .84, 1.8, Math.cos(i * .698) * .84], [0, 0, 0], 1, 'gloss');
      k.add(G.cyl(.09, .11, .18, 12), '#fffdf4', [-.35, .3, -.86], [1.571, 0, .3], 1, 'gloss').add(G.box(.34, .26, .03, .01), '#5fd8d0', [.4, .72, -.83], [0, -.45, .15], 1, 'felt');
      k.add(G.cyl(.6, .6, 1.7, 18), '#ffe89a', [0, .9, 0], [0, 0, 0], 1, 'gloss').add(G.cone(.85, .85, 20), '#8a4ae0', [0, 2.22, 0], [0, 0, 0], 1, 'gloss').add(G.box(.4, .24, .02, .01), '#ffe03c', [.2, 2.78, 0], [0, 0, 0], 1, 'felt').add(G.cyl(.02, .02, .4, 6), '#ddd', [0, 2.7, 0], [0, 0, 0], 1, 'gloss');
    },
    blower(k) {
      k.add(G.cyl(.72, .72, .75, 24), '#ffc81e', [0, .85, 0], [1.57, 0, 0], 1, 'gloss').add(G.cyl(.55, .55, .78, 22), '#26262e', [0, .85, 0], [1.57, 0, 0], 1, 'gloss');
      for (let i = 0; i < 5; i++) k.add(G.box(.18, .5, .05, .02), '#d8dce0', [Math.sin(i * 1.257) * .27, .85 + Math.cos(i * 1.257) * .27, .4], [0, .5, -i * 1.257], 1, 'gloss');
      for (const r0 of [.2, .4]) k.add(G.torus(r0, .014, 22), '#c4ccd2', [0, .85, .44], [0, 0, 0], 1, 'gloss'); k.add(G.ball(.09, 10, 8), '#c4ccd2', [0, .85, .43], [0, 0, 0], [1, 1, .5], 'gloss');
      k.add(G.cyl(.3, .36, .2, 18), '#8f979e', [0, .85, -.46], [-1.571, 0, 0], 1, 'gloss'); for (let i = 0; i < 8; i++) k.add(G.box(.05, .16, .1, .015), '#5a626a', [Math.sin(i * .785) * .43, .85 + Math.cos(i * .785) * .43, -.4], [0, 0, -i * .785], 1, 'gloss');
      cable(k, -.55, .32, -.42, -1); k.add(G.cyl(.345, .345, .09, 18), '#e0a800', [1.1, 1.064, 0], [0, 0, 1.2], 1, 'gloss').add(G.cyl(.25, .25, .02, 18), '#26262e', [1.147, 1.046, 0], [0, 0, 1.2], 1, 'gloss');
      k.add(G.box(1.5, .2, .9, .05), '#26262e', [0, .1, 0]).add(G.cyl(.3, .3, .8, 16), '#ffc81e', [.75, 1.2, 0], [0, 0, 1.2], 1, 'gloss');
    },
    tub(k) {
      k.add(G.cyl(.98, .92, .95, 26), '#a8683a', [0, .48, 0]);
      for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; k.add(G.box(.05, .92, .03, .01), '#7a4522', [Math.sin(a) * .97, .48, Math.cos(a) * .97], [0, a, 0]); }
      for (const y of [.2, .75]) k.add(G.torus(.975, .035, 28), '#c4ccd2', [0, y, 0], [1.57, 0, 0], 1, 'gloss');
      k.add(G.cyl(.88, .88, .02, 30), '#2fb4e0', [0, .958, 0], [0, 0, 0], 1, 'water').add(G.torus(.93, .055, 30), '#c98a50', [0, .965, 0], [1.571, 0, 0], 1);
      k.add(G.torus(.3, .012, 20), '#bfeefc', [.35, .97, .3], [1.571, 0, 0], 1, 'gloss').add(G.torus(.17, .01, 16), '#bfeefc', [.35, .97, .3], [1.571, 0, 0], 1, 'gloss');
      k.add(G.cyl(.04, .04, .34, 8), '#c4ccd2', [-.55, 1.08, -.74], [0, 0, 0], 1, 'gloss').add(G.cyl(.04, .04, .26, 8), '#c4ccd2', [-.5, 1.25, -.64], [1.2, -.6, 0], 1, 'gloss'); for (const s of [-1, 1]) k.add(G.ball(.055, 8, 6), s > 0 ? '#e02020' : '#2f8ff0', [-.55 + s * .13, 1.05, -.76 + s * .04], [0, 0, 0], 1, 'gloss');
      k.add(G.box(.42, .06, .3, .025), '#ff8ab0', [-.05, 1.0, -.92], [.2, 0, 0], 1, 'felt').add(G.box(.42, .34, .05, .02), '#ff8ab0', [-.05, .84, -1.02], [0, 0, 0], 1, 'felt');
      for (let i = 0; i < 12; i++) k.add(G.ball(.08 + (i % 3) * .035, 8, 6), '#eafaff', [Math.sin(i * 2.4) * .2 * Math.sqrt(i), .95, Math.cos(i * 2.4) * .2 * Math.sqrt(i)], [0, 0, 0], 1, 'gloss');
      k.add(G.ball(.13, 12, 9), '#ffd02e', [.35, 1.03, .3], [0, 0, 0], [1.15, .85, 1], 'gloss').add(G.ball(.085, 10, 8), '#ffd02e', [.42, 1.17, .36], [0, 0, 0], 1, 'gloss').add(G.cone(.035, .09, 8), '#f07820', [.485, 1.16, .425], [1.571, 0, -.78], 1, 'gloss'); for (const s of [-1, 1]) k.add(G.ball(.016, 6, 5), '#191417', [.42 + (s > 0 ? .075 : .015), 1.195, .36 + (s > 0 ? .015 : .075)], [0, 0, 0], 1, 'gloss');
    },
    boiler(k) {
      k.add(G.cyl(.55, .55, 1.6, 20), '#c8602e', [0, 1.0, 0], [0, 0, 0], 1, 'gloss').add(G.dome(.55, 0, .5), '#c8602e', [0, 1.8, 0], [0, 0, 0], [1, .6, 1], 'gloss');
      for (const y of [.5, 1.1, 1.7]) k.add(G.torus(.56, .04, 22), '#7a3818', [0, y, 0], [1.57, 0, 0], 1, 'gloss');
      for (const y of [.62, 1.58]) for (let i = 0; i < 14; i++) k.add(G.ball(.028, 6, 5), '#f0a070', [Math.sin(i / 14 * 6.283) * .555, y, Math.cos(i / 14 * 6.283) * .555], [0, 0, 0], 1, 'gloss');
      for (let i = 0; i < 3; i++) k.add(G.cyl(.06, .09, .24, 10), '#5a2a14', [Math.sin(i * 2.09 + 1) * .4, .11, Math.cos(i * 2.09 + 1) * .4], [0, 0, 0], 1, 'gloss');
      k.add(G.box(.42, .34, .05, .02), '#a9b7bf', [.05, 1.32, -.55], [0, 0, .12], 1, 'gloss'); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(G.ball(.022, 6, 4), '#5a626a', [.05 + a * .16 - b * .015, 1.32 + b * .12 + a * .02, -.578], [0, 0, 0], 1, 'gloss');
      k.add(G.cyl(.07, .07, .2, 10), '#ffc933', [-.12, 2.18, 0], [0, 0, 0], 1, 'gloss').add(G.box(.26, .04, .05, .015), '#e02020', [-.05, 2.28, 0], [0, 0, .2], 1, 'gloss').add(G.torus(.2, .025, 20), '#ffc933', [0, 1.4, .585], [0, 0, 0], 1, 'gloss');
      k.add(G.cyl(.2, .2, .06, 18), '#fff', [0, 1.4, .56], [1.57, 0, 0], 1, 'gloss').add(G.box(.02, .16, .02, .005), '#e02020', [.03, 1.43, .6], [0, 0, -.6], 1, 'gloss');
      k.add(G.cyl(.09, .09, 1.2, 10), '#b8bec4', [.75, 1.3, 0], [0, 0, 0], 1, 'gloss').add(G.cyl(.09, .09, .5, 10), '#b8bec4', [.55, 1.88, 0], [0, 0, 1.57], 1, 'gloss').add(G.torus(.16, .03, 14), '#e02020', [.75, 1.0, .12], [0, 0, 0], 1, 'gloss');
    },
    hay(k) {
      [[-.5, .3], [.5, .3], [0, .88]].forEach(([x, y], i) => { k.add(G.box(1.0, .58, .8, .1), ['#e8c04a', '#d8ac38', '#f0cc5c'][i], [x, y, 0], [0, 0, 0], 1, 'felt'); for (const s of [-1, 1]) k.add(G.box(.04, .6, .82, .01), '#b05a2a', [x + s * .25, y, 0]); });
      for (let i = 0; i < 14; i++) k.add(G.box(.02, .3, .02, .004), '#f0d870', [Math.sin(i * 3.1) * .9, 1.15 + (i % 3) * .06, Math.cos(i * 2.2) * .3], [i, 0, i * .7]);
    },
    feeder(k) {
      k.add(G.cyl(.38, .42, .07, 20), '#a82424', [0, .035, 0], [0, 0, 0], 1, 'gloss').add(G.torus(.42, .04, 24), '#ffc933', [0, 1.23, 0], [1.571, 0, 0], 1, 'gloss').add(G.ball(.09, 10, 8), '#ffc933', [0, 2.24, 0], [0, 0, 0], 1, 'gloss').add(G.box(.26, .05, .08, .015), '#fffdf4', [0, .95, .43], [0, 0, .5], 1, 'gloss').add(G.box(.44, .26, .02, .008), '#a82424', [0, .95, -.36], [0, 0, 0], 1, 'gloss').add(G.box(.07, .07, .03, .01), '#ffc933', [.13, .95, -.375], [0, 0, 0], 1, 'gloss');
      k.add(G.cyl(.1, .16, .8, 12), '#d83a3a', [0, .4, 0], [0, 0, 0], 1, 'gloss').add(G.box(.8, .5, .7, .06), '#d83a3a', [0, .95, 0], [0, 0, 0], 1, 'gloss').add(G.ball(.55, 20, 14), '#fff2c8', [0, 1.62, 0], [0, 0, 0], 1, 'clear');
      for (let i = 0; i < 26; i++) k.add(G.ball(.1, 6, 5), ['#c8884a', '#e0a860', '#a86a34'][i % 3], [Math.sin(i * 2.4) * .33, 1.35 + (i % 6) * .08, Math.cos(i * 2.4) * .33]);
      k.add(G.dome(.4, 0, .4), '#d83a3a', [0, 1.8, 0], [0, 0, 0], 1, 'gloss').add(G.cyl(.12, .12, .08, 14), '#c4ccd2', [0, .95, .38], [1.57, 0, 0], 1, 'gloss');
    },
    hibachi(k) {
      k.add(G.box(2.0, .85, 1.0, .06), '#3a3a44', [0, .43, 0], [0, 0, 0], 1, 'gloss').add(G.box(1.8, .08, .8, .03), '#14141a', [0, .88, 0], [0, 0, 0], 1, 'gloss');
      for (let i = 0; i < 9; i++) k.add(G.ball(.06, 8, 6), i % 2 ? '#ff5a14' : '#ff9a2e', [-.72 + (i % 5) * .11, .93, -.12 + Math.floor(i / 5) * .2], [i, 0, 0], [1, .6, 1], 'glow');
      for (let i = 0; i < 4; i++) k.add(G.cyl(.1, .1, .1, 12), '#f8f4ea', [.2 + i * .22, .97, .1], [0, 0, 0], 1, 'felt').add(G.cyl(.05, .05, .11, 8), ['#ff7a5a', '#6fc05a'][i % 2], [.2 + i * .22, .975, .1], [0, 0, 0], 1, 'felt');
      k.add(G.box(2.0, .12, .1, .03), '#c02a2a', [0, .7, .5], [0, 0, 0], 1, 'gloss'); for (let i = 0; i < 4; i++) k.add(G.cyl(.05, .06, .06, 12), '#ffc933', [-.75 + i * .5, .7, .57], [1.571, 0, 0], 1, 'gloss').add(G.box(.015, .05, .02, .004), '#26262e', [-.75 + i * .5, .72, .605], [0, 0, 0], 1, 'gloss');
      k.add(G.box(.3, .02, .2, .008), '#d8dce0', [.62, .935, -.2], [0, .4, 0], 1, 'gloss').add(G.cyl(.02, .02, .34, 8), '#7a4522', [.88, .96, -.3], [0, .4, 1.5], 1).add(G.cyl(.1, .1, .3, 12), '#c02a2a', [-.8, 1.07, -.32], [0, 0, 0], 1, 'gloss').add(G.cone(.05, .12, 10), '#fffdf4', [-.8, 1.28, -.32], [0, 0, 0], 1, 'gloss');
      rear(k, -.35, .45, .9, .42, -.505); k.add(G.cyl(.17, .17, .5, 14), '#e8ece8', [.55, .3, -.62], [0, 0, 0], 1, 'gloss').add(G.dome(.17, 0, .5), '#e8ece8', [.55, .55, -.62], [0, 0, 0], [1, .5, 1], 'gloss').add(G.cyl(.05, .05, .1, 8), '#ffc933', [.55, .66, -.62], [0, 0, 0], 1, 'gloss'); warn(k, .55, .32, -.79, 0);
    },
    sushi(k) {
      k.add(G.box(2.1, .9, .8, .05), '#c02a2a', [0, .45, 0]).add(G.box(2.3, .1, 1.0, .03), '#e2b478', [0, .94, .05]);
      k.add(G.ball(.3, 14, 10), '#ff8a5a', [-.55, 1.16, 0], [0, 0, 0], [1.7, .55, .7], 'gloss').add(G.cone(.2, .3, 4), '#ff8a5a', [-1.08, 1.16, 0], [0, 0, 1.57], [1, 1, .3], 'gloss').add(G.ball(.05, 8, 6), '#191417', [-.18, 1.22, .16], [0, 0, 0], 1, 'gloss');
      for (let i = 0; i < 11; i++) k.add(G.box(.05, .74, .03, .01), '#8a1c1c', [(i - 5) * .19, .46, .405]); k.add(G.box(.62, .74, .72, .02), '#8a5f38', [-.5, .4, -.08]); for (let i = 0; i < 3; i++) k.add(G.box(.62, .16, .04, .012), '#d9a562', [-.5, .2 + i * .22, -.45]).add(G.box(.62, .16, .04, .012), '#c8904c', [.45, .2 + i * .22, -.45]);
      for (const s of [-1, 1]) k.add(G.cone(.1, .2, 4), '#e8683a', [-.52, 1.3, s * .02], [0, 0, s * .1], [1, 1, .3], 'gloss'); 
      for (let i = 0; i < 5; i++) k.add(G.box(.42, .26, .02, .008), i % 2 ? '#26305e' : '#f4efe0', [(i - 2) * .45, 1.8, -.3], [.08, 0, 0], 1, 'felt');
      // Kevin. Nobody explains it.
      for (let i = 0; i < 4; i++) k.add(G.cyl(.04, .04, .8, 8), '#c4ccd2', [.4 + i * .17, 1.02, 0], [1.57, 0, 0], 1, 'gloss');
      k.add(G.cap(.1, .5), '#b8482c', [.66, 1.15, .02], [1.57, 0, 0], 1, 'gloss');
      for (const s of [-1, 1]) k.add(G.cyl(.03, .03, 1.3, 6), '#e8dcc0', [s * 1.05, 1.55, -.3]);
      k.add(G.box(2.3, .4, .05, .02), '#26305e', [0, 2.1, -.3], [0, 0, 0], 1, 'felt');
    },
    slots(k) {
      for (const s of [-1, 1]) {
        k.add(G.box(.92, 1.75, .8, .1), s > 0 ? '#c8242c' : '#e0a01e', [s * .5, .88, 0], [0, 0, 0], 1, 'gloss').add(G.box(.7, .38, .05, .02), '#fffbe8', [s * .5, 1.15, .4], [0, 0, 0], 1, 'glow');
        for (let i = -1; i < 2; i++) k.add(G.ball(.085, 8, 6), ['#e02020', '#3aa84a', '#f0c020'][(i + 1 + (s > 0 ? 1 : 0)) % 3], [s * .5 + i * .22, 1.15, .43], [0, 0, 0], [1, 1, .4], 'gloss');
        rear(k, s * .5, 1.1, .6, .6, -.41); k.add(G.cyl(.2, .23, .08, 16), '#c4ccd2', [s * .5, 1.79, 0], [0, 0, 0], 1, 'gloss').add(G.ball(.15, 14, 10), s > 0 ? '#ff7a5a' : '#ffc040', [s * .5, 1.9, 0], [0, 0, 0], 1, 'gloss').add(G.box(.78, .46, .04, .02), '#ffc933', [s * .5, 1.15, .392], [0, 0, 0], 1, 'gloss').add(G.box(.7, .26, .04, .02), s > 0 ? '#ffc933' : '#c8242c', [s * .5, 1.53, .395], [0, 0, 0], 1, 'gloss'); for (let i = 0; i < 3; i++) k.add(G.cyl(.045, .05, .04, 10), ['#ff4a4a', '#fffdf4', '#3f8ef0'][i], [s * .5 + (i - 1) * .18, .82, .41], [1.571, 0, 0], 1, 'gloss').add(G.cone(.07, .14, 5), '#fffbe8', [s * .5 + (i - 1) * .2, 1.53, .42], [0, 0, i * 1.2], [1, 1, .3], 'gloss');
        k.add(G.box(.02, .02, .02, .005), '#c4ccd2', [s * .5, .7, .4], [0, 0, 0], 1, 'gloss').add(G.box(.6, .16, .12, .03), '#c4ccd2', [s * .5, .5, .42], [0, 0, 0], 1, 'gloss');
      }
      cable(k, .5, .5, -.42, -1); warn(k, -.5, .5, -.412, -.1); for (let i = 0; i < 5; i++) k.add(G.cyl(.05, .05, .02, 12), '#ffd24a', [-.62 + i * .06, .6 + (i % 2) * .015, .44], [.2, 0, 0], 1, 'gloss');
      k.add(G.cyl(.035, .035, .6, 8), '#c4ccd2', [1.05, 1.2, 0], [0, 0, -.2], 1, 'gloss').add(G.ball(.1, 10, 8), '#e02020', [1.12, 1.52, 0], [0, 0, 0], 1, 'gloss');
    },
    wheel(k) {
      const cs = ['#e83a3a', '#f8f0d8', '#2f8f58', '#f8c82c'];
      for (let i = 0; i < 8; i++) { const g = new T.CylinderGeometry(.92, .92, .12, 6, 1, false, i * Math.PI / 4, Math.PI / 4); k.add(g, cs[i % 4], [0, 1.35, 0], [1.57, 0, 0], 1, 'gloss'); }
      k.add(G.torus(.94, .07, 28), '#ffc933', [0, 1.35, 0], [0, 0, 0], 1, 'gloss').add(G.ball(.14, 10, 8), '#ffc933', [0, 1.35, .08], [0, 0, 0], 1, 'gloss');
      for (let i = 0; i < 16; i++) k.add(G.cyl(.025, .025, .12, 8), '#fffdf4', [Math.sin(i * .3927) * .86, 1.35 + Math.cos(i * .3927) * .86, .1], [1.571, 0, 0], 1, 'gloss');
      for (let i = 0; i < 8; i++) { const a = i * .7854 + .3927, x = Math.sin(a) * .58, y = 1.35 + Math.cos(a) * .58; k.add(G.box(.2, .13, .02, .008), i % 4 === 3 ? '#26262e' : '#fffdf4', [x, y, .066], [0, 0, -a], 1, 'gloss').add(G.box(.12, .03, .022, .006), i % 4 === 3 ? '#ff5a4a' : '#2f7f3f', [x, y, .07], [0, 0, -a], 1, 'gloss'); }
      k.add(G.cyl(.16, .16, .16, 14), '#5a3014', [0, 1.35, -.13], [1.571, 0, 0]).add(G.box(1.0, .1, .1, .02), '#8a5a30', [0, .45, -.2]); for (let i = 0; i < 4; i++) k.add(G.box(1.7, .07, .03, .01), '#a86a34', [0, 1.35, -.075], [0, 0, i * .7854]);
      for (const s of [-1, 1]) k.add(G.box(.14, 1.5, .14, .03), '#7a4522', [s * .4, .7, -.18], [0, 0, s * .3]).add(G.box(.5, .09, .5, .02), '#5a3014', [s * .56, .05, -.12]);
      k.add(G.cone(.12, .26, 8), '#e02020', [0, 2.36, .1], [3.14, 0, 0], 1, 'gloss');
    },
    altar(k) {
      for (const s of [-1, 1]) k.add(G.cyl(.09, .09, 1.7, 10), '#fbf6ee', [s * .95, .85, 0]);
      const arch = new T.TorusGeometry(.95, .09, 8, 20, Math.PI); k.add(arch, '#fbf6ee', [0, 1.65, 0]);
      for (let i = 0; i < 17; i++) { const a = i / 16 * Math.PI; k.add(G.ball(.15, 8, 6), ['#ff7fa8', '#fff', '#e84c6d', '#6fb85a'][i % 4], [Math.cos(a) * .95, 1.65 + Math.sin(a) * .95, .08], [0, 0, 0], 1, 'felt'); }
      k.add(G.box(.44, .05, .3, .015), '#5a2c3a', [0, 1.0, .02], [.15, 0, 0], 1, 'felt'); for (const s of [-1, 1]) { k.add(G.box(.2, .03, .27, .01), '#fffdf4', [s * .1, 1.03, .02], [.15, 0, s * .08], 1, 'felt').add(G.cyl(.045, .05, .2, 10), '#fff6da', [s * .38, 1.05, -.08], [0, 0, 0], 1, 'felt').add(G.ball(.03, 8, 6), '#ffb040', [s * .38, 1.19, -.08], [0, 0, 0], [1, 1.7, 1], 'glow').add(G.cyl(.16, .18, .08, 14), '#ffd0dc', [s * .95, .04, 0], [0, 0, 0], 1, 'gloss'); for (let i = 0; i < 6; i++) k.add(G.box(.2, .04, .2, .012), '#ff9ab8', [s * .95, .3 + i * .24, 0], [.35, .3, 0], 1, 'felt'); }
      k.add(G.box(1.0, .95, .5, .05), '#fbf6ee', [0, .48, 0]).add(G.box(.5, .97, .52, .02), '#ffd0dc', [0, .5, 0], [0, 0, 0], 1, 'felt');
    },
    cake(k) {
      [[.85, .5, .55], [.62, .45, 1.03], [.4, .4, 1.45]].forEach(([r, h, y], i) => {
        k.add(G.cyl(r, r, h, 26), i % 2 ? '#ffd0dc' : '#fffaf0', [0, y, 0], [0, 0, 0], 1, 'felt');
        for (let j = 0; j < 14; j++) k.add(G.ball(.085, 8, 6), '#ff8fb0', [Math.sin(j / 14 * 6.283) * r, y - h / 2 + .06, Math.cos(j / 14 * 6.283) * r], [0, 0, 0], 1, 'felt');
      });
      k.add(G.cyl(.95, .7, .3, 20), '#c4ccd2', [0, .15, 0], [0, 0, 0], 1, 'gloss');
      k.add(G.cap(.07, .14), '#26262e', [-.1, 1.82, 0], [0, 0, 0], 1, 'felt').add(G.cap(.07, .14), '#fff', [.1, 1.82, 0], [0, 0, 0], 1, 'felt').add(G.ball(.07, 8, 6), '#f0b48c', [-.1, 1.99, 0], [0, 0, 0], 1, 'felt').add(G.ball(.07, 8, 6), '#f0b48c', [.1, 1.99, 0], [0, 0, 0], 1, 'felt');
    },
    cone(k) { k.add(G.cone(.3, .8, 16), '#ff7a1e', [0, .44, 0], [0, 0, 0], 1, 'gloss').add(G.cyl(.155, .2, .14, 16), '#fff', [0, .42, 0], [0, 0, 0], 1, 'gloss').add(G.box(.7, .07, .7, .02), '#e86410', [0, .04, 0]); }
  };
  // what each kind of junk is like to live with
  const KINDS = {
    tin: { n: 'Tin', trait: 'strong, loud', hp: 145, burn: 0 }, mattress: { n: 'Mattress', trait: 'soft, shrugs off kicks', hp: 100, burn: .6 },
    curtain: { n: 'Shower curtain', trait: 'goes up like paper', hp: 75, burn: 1.6 }, cardboard: { n: 'Cardboard', trait: 'it is cardboard', hp: 70, burn: 1.4 },
    plywood: { n: 'Plywood', trait: 'honest wood', hp: 110, burn: .8 }, carpet: { n: 'Carpet', trait: 'soaks up spills', hp: 95, burn: .7 },
    noodles: { n: 'Pool noodles', trait: 'bendy', hp: 90, burn: .5 }, bubble: { n: 'Bubble wrap', trait: 'fragile', hp: 80, burn: .5 },
    dryer: { n: 'Dryer Six', fix: 1, hp: 120, burn: .3 }, slushie: { n: 'Slushie machine', fix: 1, hp: 105, burn: 0 }, vending: { n: 'Vending machine', fix: 1, hp: 120, burn: .2 },
    turret: { n: 'Bouncy turret', fix: 1, hp: 95, burn: .4 }, blower: { n: 'Air blower', fix: 1, hp: 110, burn: .3 }, tub: { n: 'Hot tub', fix: 1, hp: 120, burn: 0 },
    boiler: { n: 'Boiler', fix: 1, hp: 115, burn: .8 }, hay: { n: 'Hay', fix: 1, hp: 85, burn: 1.8 }, feeder: { n: 'Feed machine', fix: 1, hp: 105, burn: .2 },
    hibachi: { n: 'Hibachi', fix: 1, hp: 115, burn: 1.6 }, sushi: { n: 'Sushi bar', fix: 1, hp: 105, burn: .5 }, slots: { n: 'Slot machines', fix: 1, hp: 115, burn: .4 },
    wheel: { n: 'The wheel', fix: 1, hp: 100, burn: .5 }, altar: { n: 'Altar', fix: 1, hp: 95, burn: .7 }, cake: { n: 'Wedding cake', fix: 1, hp: 80, burn: .3 }
  };
  const geoCache = {};
  // a piece of junk, with the last business's name still on it
  // Welds every strip on a piece into one mesh, so a well-loved wall costs one draw instead of eight
  function weld(strips) {
    let n = 0, m = 0; const ms = strips.map(s => { s.updateMatrix(); const g = s.children[0].geometry; n += g.attributes.position.count; m += g.index.count; return [g, s.matrix]; }), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), I = new Uint16Array(m), v = new T.Vector3(), nm = new T.Matrix3(); let o = 0, q = 0;
    for (const [g, M] of ms) { const p = g.attributes.position, r = g.attributes.normal, c = g.attributes.color; nm.getNormalMatrix(M); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M).toArray(P, (o + i) * 3); v.fromBufferAttribute(r, i).applyMatrix3(nm).normalize().toArray(N, (o + i) * 3); v.fromBufferAttribute(c, i).toArray(C, (o + i) * 3); } for (let i = 0; i < g.index.count; i++) I[q++] = g.index.array[i] + o; o += p.count; g.dispose(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(I, 1)); const me = new T.Mesh(g, MAT.gloss); me.receiveShadow = true; const w = new T.Group(); w.add(me); return w;
  }
  function junk(kind, from) {
    const key = kind + from.id;
    if (!geoCache[key]) { const k = new Kit(); DRAW[kind](k, from.colors); geoCache[key] = k.build(); }
    const g = new T.Group(), inner = geoCache[key].clone(); g.add(inner);
    const s = sign(from.short, from.colors[0], from.colors[1], 1.15, .34, { border: 1 });
    const F = KINDS[kind].fix;
    const spot = { dryer: [0, 1.2, .54], slushie: [0, .36, .5], vending: [0, 2.02, .47], turret: [0, .85, .92], blower: [0, .22, .5], tub: [0, .5, 1.02], boiler: [0, .8, .6], hay: [0, .62, .45], feeder: [0, .72, .42], hibachi: [0, .38, .56], sushi: [0, 2.1, -.25], slots: [0, .18, .46], wheel: [0, .3, .1], altar: [0, .66, .3], cake: [0, .2, .92], carpet: [-.3, 2.1, .13], curtain: [.4, .4, .2], noodles: [.2, 1.1, .16], tin: [-.3, 1.15, .13], bubble: [.2, .5, .16], cardboard: [-.32, 1.36, .37], plywood: [-.35, 1.12, .085], mattress: [-.35, 1.2, .262] }[kind] || [-.35, 1.2, .3];
    s.position.set(...spot); s.rotation.z = ((key.length * 7) % 9 - 4) * .018; g.add(s);
    g.userData = { inner, fix: F };
    return g;
  }
  function tapeStrip() { // torn at both ends
    const w = .36 + Math.random() * .3, h = .19, sh = new T.Shape(), n = 6; sh.moveTo(-w / 2, -h / 2); sh.lineTo(w / 2, -h / 2); for (let i = 1; i <= n; i++) sh.lineTo(w / 2 + (i % 2 ? .028 : 0), -h / 2 + h * i / n); sh.lineTo(-w / 2, h / 2); for (let i = 1; i <= n; i++) sh.lineTo(-w / 2 - (i % 2 ? .028 : 0), h / 2 - h * i / n);
    const g = new T.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: false }), k = new Kit(), c = ['#c6c4be', '#b6b4b0', '#d2d0c8'][Math.floor(Math.random() * 3)]; k.add(g, c, [0, 0, 0], [0, 0, 0], 1, 'gloss'); for (const y of [-.055, 0, .055]) k.add(G.raw(w * .98, .006, .002), '#8e8c88', [0, y, .014], [0, 0, 0], 1, 'gloss'); return k.build(false);
  }
  const cone = () => { const k = new Kit(); DRAW.cone(k); return k.build(); };

  // ---------- fires, puddles, cash, phone ----------
  function puddle() {
    const k = new Kit();
    k.add(G.ball(.7, 20, 8), '#46b8e0', [0, 0, 0], [0, 0, 0], [1.1, .035, .85], 'water').add(G.ball(.4, 16, 8), '#46b8e0', [.55, 0, .25], [0, 0, 0], [1, .04, 1], 'water').add(G.ball(.3, 14, 8), '#6fd0f0', [-.2, .02, -.1], [0, 0, 0], [1, .03, .7], 'water');
    return k.build(false);
  }
  function cash() {
    const k = new Kit(); k.add(G.box(.5, .05, .26, .015), '#5fc06a', [0, .05, 0], [0, 0, 0], 1, 'felt').add(G.cyl(.08, .08, .06, 12), '#d8f4c8', [0, .055, 0], [0, 0, 0], 1, 'felt').add(G.box(.52, .02, .28, .01), '#2f7f3f', [0, .03, 0], [0, 0, 0], 1, 'felt').add(G.box(.09, .06, .285, .012), '#fff4d8', [.15, .052, 0], [0, 0, 0], 1, 'felt').add(G.box(.05, .062, .015, .004), '#2f7f3f', [0, .056, 0], [0, .5, 0], 1, 'felt'); for (const a of [-1, 1]) k.add(G.ball(.02, 6, 4), '#2f7f3f', [-.2, .075, a * .09], [0, 0, 0], [1, .3, 1], 'felt');
    return k.build();
  }
  function pumpProp() {
    const k = new Kit(); DRAW.blower(k); k.add(G.cyl(.05, .05, 1.0, 8), '#c4ccd2', [-.55, 1.6, 0], [0, 0, .3], 1, 'gloss').add(G.box(.7, .1, .1, .03), '#d8322c', [-.7, 2.1, 0], [0, 0, .3], 1, 'gloss');
    const g = k.build(), s = sign('AIR IS FREE', '#c0322c', '#fff', 1.3, .3, { border: 1 }); s.position.set(0, .18, .5); g.add(s); return g;
  }
  function passProp() {
    const k = new Kit(); k.add(G.box(2.0, .8, .8, .05), '#26305e', [0, .4, 0]).add(G.box(2.2, .1, 1.0, .03), '#e2b478', [0, .85, 0]);
    for (let i = 0; i < 3; i++) { k.add(G.cyl(.27, .2, .06, 18), '#fffdf6', [(i - 1) * .64, .94, .05], [0, 0, 0], 1, 'gloss'); for (const s of [-1, 1]) k.add(G.ball(.1, 10, 8), s > 0 ? '#ff7a5a' : '#f8f4ea', [(i - 1) * .64 + s * .09, 1.02, .05], [0, 0, 0], [1, .7, 1.3], 'felt'); }
    k.add(G.box(1.8, .56, .1, .02), '#161c3a', [0, .4, -.38]).add(G.box(1.8, .04, .14, .01), '#e2b478', [0, .4, -.4]); for (let i = 0; i < 3; i++) for (let j = 0; j < 3 + i % 2; j++) k.add(G.cyl(.15, .11, .03, 14), '#fffdf6', [(i - 1) * .52, .44 + j * .035, -.42], [0, 0, 0], [1, 1, .5], 'gloss');
    k.add(G.dome(.075, 0, .5), '#ffc933', [.98, .9, .3], [0, 0, 0], 1, 'gloss').add(G.ball(.02, 6, 5), '#c4ccd2', [.98, .985, .3], [0, 0, 0], 1, 'gloss');
    const g = k.build(), s = sign('ORDER UP', '#ffe0d0', '#26305e', 1.4, .34, { border: 1 }); s.position.set(0, .42, .42); g.add(s); return g;
  }
  function plate() { const k = new Kit(); k.add(G.cyl(.27, .2, .06, 18), '#fffdf6', [0, 0, 0], [0, 0, 0], 1, 'gloss').add(G.ball(.1, 10, 8), '#ff7a5a', [.09, .08, 0], [0, 0, 0], [1, .7, 1.3], 'felt').add(G.ball(.1, 10, 8), '#f8f4ea', [-.09, .08, 0], [0, 0, 0], [1, .7, 1.3], 'felt'); return k.build(); }
  function phone() {
    const k = new Kit(); k.add(G.box(.42, .75, .09, .05), '#26262e', [0, .45, 0], [0, 0, 0], 1, 'gloss').add(G.box(.35, .6, .02, .01), '#ff5a8a', [0, .46, .05], [0, 0, 0], 1, 'glow').add(G.box(.15, .15, .03, .03), '#4a4a56', [.1, .7, -.05], [0, 0, 0], 1, 'gloss').add(G.ball(.04, 10, 8), '#0c0c14', [.1, .7, -.065], [0, 0, 0], [1, 1, .5], 'gloss').add(G.box(.3, .1, .012, .004), '#f4efe0', [-.02, .3, -.047], [0, 0, .3], 1, 'felt').add(G.box(.26, .02, .014, .004), '#e8a0b0', [-.02, .3, -.049], [0, 0, .3], 1, 'felt').add(G.ball(.055, 10, 6), '#ffd23c', [-.08, .55, -.045], [0, 0, 0], [1, 1, .15], 'gloss');
    const g = k.build(), s = sign('HER', '#ff5a8a', '#fff', .32, .18, { lit: 1 }); s.position.set(0, .5, .065); g.add(s); return g;
  }
  function till() {
    const k = new Kit();
    k.add(G.box(1.3, .8, .8, .05), '#a8683a', [0, .4, 0]).add(G.box(.9, .32, .6, .05), '#20a0a8', [0, .97, 0], [0, 0, 0], 1, 'gloss').add(G.box(.8, .3, .1, .03), '#20a0a8', [0, 1.26, -.15], [-.3, 0, 0], 1, 'gloss').add(G.box(.6, .16, .04, .01), '#c8ffb0', [0, 1.28, -.09], [-.3, 0, 0], 1, 'glow');
    for (let i = 0; i < 9; i++) k.add(G.box(.1, .05, .08, .015), '#fff4d8', [(i % 3 - 1) * .16, 1.15, .02 + Math.floor(i / 3) * .11], [0, 0, 0], 1, 'gloss');
    k.add(G.box(.84, .14, .04, .015), '#187a82', [0, .9, .3], [0, 0, 0], 1, 'gloss').add(G.box(.2, .03, .04, .01), '#fff4d8', [0, .9, .33], [0, 0, 0], 1, 'gloss').add(G.box(.18, .3, .012, .004), '#fffdf4', [.3, 1.52, -.17], [-.35, 0, .05], 1, 'felt'); for (let i = 0; i < 4; i++) k.add(G.box(.11, .012, .014, .003), '#9a948a', [.3 - i * .003, 1.44 + i * .05, -.155 - i * .018], [-.35, 0, .05], 1, 'felt');
    k.add(G.box(1.0, .5, .5, .02), '#6b4322', [0, .42, -.16]).add(G.box(1.04, .05, .04, .01), '#c98a50', [0, .42, -.415]); for (let i = 0; i < 3; i++) k.add(G.box(.24, .14, .06, .02), ['#5fc06a', '#e8e0d0', '#c99a62'][i], [(i - 1) * .3, .52, -.405], [0, 0, (i - 1) * .06], 1, 'felt'); k.add(G.box(.5, .12, .03, .01), '#187a82', [0, .97, -.305], [0, 0, 0], 1, 'gloss');
    const g = k.build(), s = sign('TILL', '#f8c82c', '#26262e', .9, .36, { border: 1 }); s.position.set(0, .42, .42); g.add(s); return g;
  }

  // ---------- the set ----------
  function floorTex(kind, colors) {
    const c = document.createElement('canvas'); c.width = 2816; c.height = 1434;
    const x = c.getContext('2d'); x.scale(2, 1434 / 832); const W = 1408, H = 832, R = (a, b) => a + Math.random() * (b - a);
    const speck = (n, cs, s) => { for (let i = 0; i < n; i++) { x.fillStyle = cs[i % cs.length]; x.globalAlpha = R(.05, .22); x.fillRect(R(0, W), R(0, H), R(1, s), R(1, s)); } x.globalAlpha = 1; };
    const check = (a, b, s) => { for (let j = 0; j * s < H; j++) for (let i = 0; i * s < W; i++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s, j * s, s, s); } };
    if (kind === 'lot') { x.fillStyle = '#6d7480'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffe07a'; for (let i = 0; i < 7; i++) x.fillRect(120 + i * 200, 560, 12, 230); speck(9000, ['#fff', '#23262e'], 5); }
    if (kind === 'pool') { check('#7fd4e0', '#9fe2ea', 44); x.fillStyle = '#2f7fb0'; for (let i = 0; i < 4; i++) x.fillRect(0, 100 + i * 200, W, 22); speck(5000, ['#fff', '#2a6a80'], 5); }
    if (kind === 'grass') { x.fillStyle = '#7ab84a'; x.fillRect(0, 0, W, H); for (let i = 0; i < 5000; i++) { x.strokeStyle = ['#5f9c38', '#98d060', '#88c454'][i % 3]; x.lineWidth = 3; const a = R(0, W), b = R(0, H); x.beginPath(); x.moveTo(a, b); x.lineTo(a + R(-6, 6), b - R(6, 16)); x.stroke(); } }
    if (kind === 'kitchen') { check('#f4ece0', '#d84a42', 64); speck(5000, ['#5a2a20', '#fff'], 5); }
    if (kind === 'casino') { x.fillStyle = '#7a1c3c'; x.fillRect(0, 0, W, H); for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) { x.fillStyle = ['#e8a82c', '#3a9a9a', '#e85a7a'][(i + j) % 3]; x.beginPath(); x.arc(50 + i * 98 + (j % 2) * 49, 50 + j * 98, 22, 0, 7); x.fill(); x.fillStyle = '#7a1c3c'; x.beginPath(); x.arc(50 + i * 98 + (j % 2) * 49, 50 + j * 98, 10, 0, 7); x.fill(); } speck(6000, ['#fff', '#200'], 5); }
    if (kind === 'chapel') { for (let i = 0; i < 18; i++) { x.fillStyle = ['#c99a68', '#bd8c58', '#d2a676'][i % 3]; x.fillRect(0, i * 47, W, 45); } x.fillStyle = '#e8839c'; x.fillRect(W / 2 - 130, 0, 260, H); x.fillStyle = '#fff0f4'; x.fillRect(W / 2 - 130, 0, 12, H); x.fillRect(W / 2 + 118, 0, 12, H); speck(6000, ['#fff', '#4a2a10'], 5); }
    if (kind === 'patch') { const P = ['#6d7480', '#7fd4e0', '#7ab84a', '#d84a42', '#7a1c3c', '#e8839c', '#c99a68', '#f4ece0']; for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { x.fillStyle = P[(i * 3 + j * 5) % 8]; x.fillRect(i * 176, j * 168, 176, 168); x.strokeStyle = '#fff8e0'; x.lineWidth = 5; x.setLineDash([16, 12]); x.strokeRect(i * 176 + 6, j * 168 + 6, 164, 156); } x.setLineDash([]); speck(8000, ['#fff', '#222'], 5); }
    // the Dome's shadow never leaves the ground
    x.strokeStyle = 'rgba(20,20,60,.13)'; x.lineWidth = 9;
    for (let i = -2; i < 9; i++) { x.beginPath(); x.moveTo(i * 210, 0); x.quadraticCurveTo(i * 210 + 90, H / 2, i * 210 - 20, H); x.stroke(); }
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(0, i * 200 + 30); x.quadraticCurveTo(W / 2, i * 200 + 100, W, i * 200 + 20); x.stroke(); }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 16; return t;
  }
  const PROPS = {
    pump(k, x, z) { k.add(G.box(.8, 1.7, .6, .08), '#e8e4da', [x, .85, z], [0, 0, 0], 1, 'gloss').add(G.box(.82, .4, .62, .05), '#c0322c', [x, 1.75, z], [0, 0, 0], 1, 'gloss').add(G.box(.5, .4, .04, .02), '#1e2a38', [x, 1.2, z + .31], [0, 0, 0], 1, 'gloss').add(G.torus(.3, .035, 14), '#26262e', [x + .5, .9, z], [0, 1.2, 0], 1, 'gloss'); },
    lamp(k, x, z) { k.add(G.cyl(.06, .09, 3.6, 8), '#4a5058', [x, 1.8, z], [0, 0, 0], 1, 'gloss').add(G.ball(.24, 12, 8), '#fff0b0', [x, 3.7, z], [0, 0, 0], 1, 'glow').add(G.cone(.4, .3, 12), '#4a5058', [x, 3.95, z], [0, 0, 0], 1, 'gloss'); },
    tree(k, x, z) { k.add(G.cyl(.14, .2, 1.2, 8), '#8a5a34', [x, .6, z]); [[0, 1.7, .7], [-.4, 1.45, .5], [.42, 1.5, .5], [.05, 2.25, .5]].forEach(([a, b, r], i) => k.add(G.ball(r, 14, 10), ['#4f9c4a', '#5fb05a', '#458c42', '#74c46a'][i], [x + a, b, z], [0, 0, 0], 1, 'felt')); },
    dumpster(k, x, z) { k.add(G.box(1.7, 1.1, 1, .05), '#3a7a5a', [x, .6, z], [0, 0, 0], 1, 'gloss').add(G.box(1.8, .1, 1.1, .03), '#26262e', [x, 1.22, z - .1], [-.25, 0, 0], 1, 'gloss').add(G.ball(.35, 10, 8), '#f4f0e4', [x + .3, 1.2, z + .1], [0, 0, 0], 1, 'felt'); },
    ladder(k, x, z) { for (const s of [-1, 1]) k.add(G.cyl(.05, .05, 2.2, 8), '#d4dade', [x + s * .3, 1.1, z], [0, 0, 0], 1, 'gloss'); for (let i = 0; i < 4; i++) k.add(G.cyl(.04, .04, .6, 8), '#d4dade', [x, .4 + i * .45, z], [0, 0, 1.57], 1, 'gloss'); },
    crates(k, x, z) { [[0, .4, 0, .8], [.75, .3, .15, .6], [.1, 1.08, .05, .56]].forEach(([a, y, b, w], i) => { k.add(G.box(w, w, w, .02), ['#c8904c', '#b87c3c', '#d8a45c'][i], [x + a, y, z + b], [0, i * .3, 0]); for (const q of [-1, 1]) k.add(G.box(w * 1.04, w * .13, w * 1.04, .01), '#8a5a2c', [x + a, y + q * w * .42, z + b], [0, i * .3, 0]); }); },
    barrel(k, x, z, c = '#2f7fd8') { k.add(G.cyl(.38, .38, 1.05, 22), c, [x, .53, z], [0, 0, 0], 1, 'gloss'); for (const y of [.12, .53, .95]) k.add(G.torus(.385, .03, 24), '#e8e4da', [x, y, z], [1.57, 0, 0], 1, 'metal'); },
    flamingo(k, x, z) { k.add(G.ball(.26, 16, 12), '#ff7fa8', [x, 1.0, z], [0, 0, .2], [1.35, .9, .8], 'felt').add(G.cyl(.02, .02, 1, 6), '#e0b850', [x - .06, .5, z], [0, 0, 0], 1, 'metal').add(G.cyl(.02, .02, 1, 6), '#e0b850', [x + .08, .5, z], [0, 0, 0], 1, 'metal').add(G.torus(.17, .05, 14), '#ff7fa8', [x + .32, 1.3, z], [0, 0, 0], 1, 'felt').add(G.ball(.1, 12, 8), '#ff7fa8', [x + .42, 1.5, z], [0, 0, 0], 1, 'felt').add(G.cone(.05, .16, 8), '#26262e', [x + .54, 1.47, z], [0, 0, -1.9], 1, 'gloss'); },
    parasol(k, x, z, c = '#ff5a4a') { k.add(G.cyl(.05, .05, 2.8, 10), '#f4f0e6', [x, 1.4, z]); for (let i = 0; i < 8; i++) k.add(new T.ConeGeometry(1.35, .6, 3, 1, true, i * Math.PI / 4, Math.PI / 4), i % 2 ? c : '#fff8ea', [x, 2.75, z], [0, 0, 0], 1, 'junk'); k.add(G.ball(.08, 10, 8), c, [x, 3.08, z], [0, 0, 0], 1, 'gloss').add(G.cyl(.55, .5, .07, 22), '#fff8ea', [x, .85, z], [0, 0, 0], 1, 'gloss').add(G.cyl(.12, .1, .24, 12), c, [x + .2, 1.0, z + .1], [0, 0, 0], 1, 'gloss'); },
    planter(k, x, z) { k.add(G.box(1.5, .45, .5, .04), '#a8683a', [x, .23, z]); for (let i = 0; i < 9; i++) { const a = x + (i - 4) * .16, y = .58 + (i % 3) * .09; k.add(G.cyl(.015, .015, .3, 5), '#4f9c4a', [a, y - .14, z]).add(G.ball(.09, 10, 8), ['#ff7fa8', '#ffe45c', '#fff', '#e84c3d'][i % 4], [a, y, z + (i % 2) * .1], [0, 0, 0], 1, 'felt').add(G.ball(.04, 8, 6), '#ffc02e', [a, y, z + (i % 2) * .1 + .07], [0, 0, 0], 1, 'felt'); } },
    hydrant(k, x, z) { k.add(G.cyl(.17, .2, .6, 16), '#e02a2a', [x, .32, z], [0, 0, 0], 1, 'gloss').add(G.dome(.18, 0, .5), '#e02a2a', [x, .62, z], [0, 0, 0], 1, 'gloss').add(G.cyl(.08, .08, .52, 12), '#e0b850', [x, .45, z], [0, 0, 1.57], 1, 'metal').add(G.cyl(.25, .25, .06, 16), '#b81c1c', [x, .04, z], [0, 0, 0], 1, 'gloss'); },
    lantern(k, x, z, c = '#ff5a4a') { k.add(G.cyl(.04, .05, 2.6, 8), '#5a3a26', [x, 1.3, z]).add(G.ball(.34, 18, 12), c, [x, 2.45, z], [0, 0, 0], [1, .85, 1], 'glow').add(G.cyl(.16, .16, .08, 12), '#26262e', [x, 2.75, z]).add(G.cyl(.16, .16, .08, 12), '#26262e', [x, 2.15, z]); },
    fence(k, x, z) { for (let i = 0; i < 6; i++) k.add(G.box(.2, .9, .07, .03), '#fbf6ee', [x + (i - 2.5) * .34, .45, z]); for (const y of [.3, .65]) k.add(G.box(2.1, .1, .05, .02), '#e8e0d0', [x, y, z - .05]); }
  };
  const SETS = {
    lot: [['pump', -9.4, -4.4], ['pump', -7.9, -4.4], ['lamp', 9.9, -4.9], ['barrel', 8.3, -4.9], ['barrel', 7.5, -5.1, '#e8a020'], ['hydrant', -10.6, 2.6], ['crates', 9.6, .8], ['lamp', -10.6, 4.9]],
    pool: [['ladder', -8.6, -4.8], ['ladder', 8.6, -4.8], ['parasol', -10.2, -3.4], ['parasol', 10.1, -3.6, '#2f8fe0'], ['flamingo', 7.2, -5], ['flamingo', -7.2, -5], ['flamingo', 9.9, 1.4], ['lamp', -10.6, 4.9]],
    grass: [['tree', -9.6, -4.6], ['tree', 9.8, -4.9], ['fence', -7.0, -5.2], ['fence', 7.2, -5.2], ['planter', -4.4, -5.4], ['planter', 4.4, -5.4], ['barrel', 9.9, 1.3, '#a8683a'], ['crates', -10.4, -2.6], ['tree', -10.6, 5]],
    kitchen: [['dumpster', -8.8, -4.7], ['lantern', 7.2, -5], ['lantern', -6.7, -5.1], ['lantern', 9.9, 1.2, '#ffb03a'], ['crates', 9.2, -4.7], ['barrel', -10.4, -2.8, '#c02a2a'], ['lantern', -10.6, 4.9, '#ffb03a']],
    casino: [['lamp', -9.8, -4.8], ['lamp', 9.8, -4.8], ['planter', -7.6, -5.2], ['planter', 7.6, -5.2], ['barrel', 9.9, 1.2, '#e0b01e'], ['lantern', -10.6, 4.9, '#ff5fa0'], ['crates', -10.4, -2.9]],
    chapel: [['tree', -9.6, -4.8], ['tree', 9.6, -4.8], ['fence', 7.4, -5.2], ['fence', -7.4, -5.2], ['planter', -4.4, -5.4], ['planter', 4.4, -5.4], ['planter', 10, 1.2], ['lantern', -10.6, 4.9, '#ffd0e0']],
    patch: [['dumpster', -8.8, -4.8], ['pump', 8.4, -4.8], ['tree', 10, -4.9], ['flamingo', -10.4, -3.1], ['parasol', -6.8, -5.4], ['crates', 9.7, 1.0], ['lantern', -10.6, 4.9], ['barrel', 6.9, -5.1]]
  };
  function setPiece(kind) {
    const g = new T.Group(), ft = floorTex(kind);
    const f = new T.Mesh(new T.PlaneGeometry(22, 11.2), seeThrough(new T.MeshStandardMaterial({ map: ft, bumpMap: ft, bumpScale: .012, roughness: kind === 'pool' || kind === 'kitchen' ? .35 : .92 })));
    f.rotation.x = -Math.PI / 2; f.position.set(0, .012, -.2); f.receiveShadow = true; g.add(f);
    const k = new Kit(); for (const [n, x, z, c] of SETS[kind]) PROPS[n](k, x, z, c);
    const rz = () => Math.random() * 10.4 - 5.5, rx = () => Math.random() * 21 - 10.5;
    if (kind === 'grass') for (let i = 0; i < 420; i++) { const x = rx(), z = rz(), c = ['#5f9c38', '#88c454', '#74b04a', '#98d060'][i % 4]; for (let j = 0; j < 3; j++) k.add(G.cone(.035, .2 + (i % 5) * .03, 4), c, [x + (j - 1) * .06, .1, z + (j % 2) * .05], [(j - 1) * .25, i, (j - 1) * -.3]); if (i % 14 === 0) k.add(G.ball(.06, 8, 6), ['#fff', '#ffe45c', '#ff8fb0'][i % 3], [x, .22, z], [0, 0, 0], 1, 'felt'); }
    if (kind === 'chapel') for (let i = 0; i < 90; i++) k.add(G.ball(.075, 7, 5), ['#ff9fb8', '#fff', '#ffc4d4'][i % 3], [(Math.random() - .5) * 4.4, .03, rz()], [Math.random(), i, 0], [1.2, .18, .8], 'felt');
    if (kind === 'casino') for (let i = 0; i < 34; i++) k.add(G.cyl(.11, .11, .035, 14), ['#e02a3a', '#2f7fd8', '#fff', '#2fa84a'][i % 4], [rx(), .03 + (i % 6 === 0 ? .03 : 0), rz()], [0, i, 0], 1, 'gloss');
    if (kind === 'lot') for (let i = 0; i < 26; i++) k.add(G.ball(.05 + Math.random() * .05, 6, 5), ['#8a909a', '#5a606a'][i % 2], [rx(), .03, rz()], [i, i, 0], [1, .6, 1]);
    if (kind === 'kitchen') for (let i = 0; i < 22; i++) k.add(G.ball(.05, 7, 5), ['#fff', '#ff8a5a', '#6fc05a'][i % 3], [rx(), .03, rz()], [0, i, 0], [1.6, .5, .8], 'felt');
    // kerb stones, laid by somebody in a hurry
    const st = ['#cfc8ba', '#c2baaa', '#d8d2c4']; for (let i = 0; i < 23; i++) for (const z of [-5.95, 5.55]) if (z < 0 || i < 20) k.add(G.box(.92, .2, .3, .05), st[(i * 7) % 3], [(i - 11) * .97, .06, z], [0, (i % 5 - 2) * .012, 0]);
    for (let i = 0; i < 12; i++) for (const x of [-11.15, 11.15]) if (x < 0 || i < 9) k.add(G.box(.3, .2, .92, .05), st[(i * 5) % 3], [x, .06, (i - 5.5) * .97 - .2], [0, (i % 5 - 2) * .012, 0]);
    // bulbs on a wire
    for (const s of [-1, 1]) { k.add(G.cyl(.05, .07, 4.4, 10), '#7a4a26', [s * 7.0, 2.2, -5.3]).add(G.cyl(.05, .07, 4.4, 10), '#7a4a26', [s * 6.6, 2.2, 5.1]); }
    const cs = ['#ffe08a', '#ff8a7a', '#8ae0ff', '#a8f08a', '#ffb0e0'], wire = (a, b, n) => { for (let i = 0; i <= n; i++) { const t = i / n, y = 4.3 - Math.sin(t * Math.PI) * .75, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (i < n) { const u = (i + 1) / n, y2 = 4.3 - Math.sin(u * Math.PI) * .75, dx = (b[0] - a[0]) / n, dz = (b[1] - a[1]) / n, dy = y2 - y, L = Math.hypot(dx, dy, dz); const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx, dy, dz).normalize()), e = new T.Euler().setFromQuaternion(q); k.add(new T.CylinderGeometry(.012, .012, L, 4), '#26262e', [x + dx / 2, y + dy / 2, z + dz / 2], [e.x, e.y, e.z], 1, 'junk'); } if (i && i < n) k.add(G.ball(.075, 10, 8), cs[i % 5], [x, y - .1, z], [0, 0, 0], 1, 'glow').add(G.cyl(.035, .035, .07, 8), '#26262e', [x, y - .01, z], [0, 0, 0], 1, 'junk'); } };
    wire([-7, -5.3], [7, -5.3], 18); wire([-7, -5.3], [-6.6, 5.1], 13); wire([7, -5.3], [6.6, 5.1], 13);
    // the way in
    for (const s of [-1, 1]) k.add(G.box(.2, 2.7, .2, .04), '#d8322c', [11.3, 1.35, 4.1 + s * 1.15], [0, 0, 0], 1, 'gloss').add(G.ball(.17, 14, 10), '#ffe45c', [11.3, 2.85, 4.1 + s * 1.15], [0, 0, 0], 1, 'glow');
    g.add(k.build()); for (const s of [-1, 1]) { const q = sign(s > 0 ? 'NO REFUNDS' : 'COME IN', '#ffe45c', '#26262e', 2.3, .5, { border: 1 }); q.position.set(11.3 + s * .11, 2.45, 4.1); q.rotation.y = s * Math.PI / 2; g.add(q); }
    return g;
  }

  // one of everything, for warming up the graphics card: some of it does not turn up until job six
  function samples() { const g = G.box(1, 1, 1, .1), o = []; for (const k in MAT) { const m = new T.Mesh(g, MAT[k]); m.receiveShadow = k !== 'glow' && k !== 'window'; o.push(m); } for (const k in FUZZ) for (const n of [6, 3, 2]) { const f = furMesh(g, k); f.material = furMat(k, n); o.push(f); } return o; }
  return { samples, T, MAT, waterT, VIEW, mats, seeThrough, SHELLS, fuzzy, G, Kit, sign, puppet, LOOKS, randomLook, beef, goat, spawn, grandOrgan, gift, piccoling, junk, KINDS, tapeStrip, cone, weld, puddle, cash, pumpProp, passProp, plate, phone, till, setPiece };
})();
