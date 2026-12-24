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
    return m;
  }
  const MAT = {
    felt: patched({ roughness: 1 }, .2, .6, .7, 1.6),
    junk: patched({ roughness: .9 }, .26, .16, .06, .7),
    gloss: patched({ roughness: .28, metalness: .08 }, .1, .04, .12, .5),
    glow: new T.MeshBasicMaterial({ vertexColors: true }),
    clear: new T.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .55, roughness: .15, depthWrite: false })
  };
  MAT.junk.side = MAT.gloss.side = T.DoubleSide;

  // ---------- geometry helpers ----------
  const col = c => new T.Color(c);
  const G = {
    ball: (r, a = 18, b = 12) => new T.SphereGeometry(r, a, b),
    dome: (r, t0, t1, a = 20) => new T.SphereGeometry(r, a, 10, 0, Math.PI * 2, t0 * Math.PI, (t1 - t0) * Math.PI),
    cyl: (a, b, h, s = 16) => new T.CylinderGeometry(a, b, h, s),
    cone: (r, h, s = 16) => new T.ConeGeometry(r, h, s),
    torus: (r, t, s = 20) => new T.TorusGeometry(r, t, 8, s),
    cap: (r, l) => new T.CapsuleGeometry(r, l, 4, 10),
    raw: (w, h, d) => new T.BoxGeometry(w, h, d),
    // a box with soft corners: foam, mattresses, tins
    box(w, h, d, r = .05) {
      r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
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

  // Collects parts, then welds them into one mesh per material so crowds stay cheap.
  class Kit {
    constructor() { this.parts = []; }
    add(g, c, p = [0, 0, 0], r = [0, 0, 0], s = 1, k = 'junk') {
      const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)),
        Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
      this.parts.push({ g, c: col(c), m, k }); return this;
    }
    build(shadow = true) {
      const out = new T.Group(), by = {};
      for (const p of this.parts) (by[p.k] = by[p.k] || []).push(p);
      for (const k in by) {
        const P = [], N = [], C = [];
        for (const q of by[k]) {
          let g = q.g.clone(); g.applyMatrix4(q.m); if (g.index) g = g.toNonIndexed();
          const p = g.attributes.position.array, n = g.attributes.normal.array;
          for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); }
          for (let i = 0; i < p.length; i += 3) C.push(q.c.r, q.c.g, q.c.b);
        }
        const bg = new T.BufferGeometry();
        bg.setAttribute('position', new T.Float32BufferAttribute(P, 3));
        bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
        bg.setAttribute('color', new T.Float32BufferAttribute(C, 3));
        const me = new T.Mesh(bg, MAT[k]);
        me.castShadow = shadow && k !== 'glow' && k !== 'clear'; me.receiveShadow = k !== 'glow';
        out.add(me);
      }
      return out;
    }
  }

  // ---------- painted lettering ----------
  const texCache = {};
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
      const face = opt.font || '"Bowlby One",Impact,sans-serif';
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
      : new T.MeshStandardMaterial({ map: texCache[key], roughness: .9 }));
    m.receiveShadow = !opt.lit;
    return m;
  }

  // ---------- puppets ----------
  // Foam head with a hinged mouth, ping-pong eyes, tube arms. `look` holds the wardrobe.
  function puppet(look) {
    const L = Object.assign({ skin: '#f0b48c', top: '#888', legs: '#3b4a78', shoe: '#33282a', fat: 1, tall: 1 }, look);
    const root = new T.Group(), body = new T.Group(), head = new T.Group();
    root.add(body);
    const F = 'felt', cut = 1.13;
    const b = new Kit();
    b.add(G.ball(.4, 20, 14), L.top, [0, .72, 0], [0, 0, 0], [L.fat, 1.05, .86 * L.fat], F);
    b.add(G.cyl(.36, .33, .22, 18), L.legs, [0, .42, 0], [0, 0, 0], [L.fat, 1, .86 * L.fat], F);
    if (L.robot) {
      b.add(G.box(.2, .16, .2, .04), '#3b8f78', [0, 1.02, 0], [0, 0, 0], 1, 'gloss');
    } else {
      b.add(G.dome(.45, .62, 1), L.skin, [0, 1.3, 0], [0, 0, 0], [1, 1.05, .92], F);          // jaw
      b.add(G.cyl(.41, .41, .02, 20), '#5a1420', [0, cut, 0], [0, 0, 0], [1, 1, .92], F);     // inside of the mouth
      b.add(G.ball(.16, 12, 8), '#e86a7a', [0, cut + .0, .2], [0, 0, 0], [1.1, .2, 1], F);    // tongue
    }
    const z = .33 * L.fat;
    // clothes
    if (L.hoodie) {
      b.add(G.torus(.3, .1, 18), L.hoodie, [0, 1.0, -.05], [1.45, 0, 0], [1, .85, 1], F);
      b.add(G.box(.36, .2, .08, .04), L.hoodie, [0, .6, z], [-.12, 0, 0], 1, F);
      for (const s of [-1, 1]) b.add(G.cyl(.012, .012, .2, 6), '#fff8e0', [s * .08, .84, z + .03], [-.2, 0, s * .1], 1, F);
    }
    if (L.overalls) {
      b.add(G.box(.42, .34, .1, .04), L.overalls, [0, .7, z], [-.08, 0, 0], 1, F);
      for (const s of [-1, 1]) {
        b.add(G.box(.09, .3, .05, .02), L.overalls, [s * .19, .94, z - .06], [-.5, 0, 0], 1, F);
        b.add(G.cyl(.035, .035, .03, 10), '#ffd23c', [s * .16, .84, z + .06], [1.5, 0, 0], 1, 'gloss');
      }
    }
    if (L.zip) {
      b.add(G.box(.03, .5, .03, .01), L.zip, [0, .74, z + .03], [-.05, 0, 0], 1, 'gloss');
      b.add(G.torus(.26, .06, 16), L.collar || L.top, [0, 1.02, 0], [1.5, 0, 0], 1, F);
    }
    if (L.tag) b.add(G.box(.17, .1, .02, .01), '#fff', [.2, .82, z + .015], [-.2, .35, 0], 1, 'gloss');
    if (L.chain) b.add(G.torus(.22, .028, 20), '#ffc933', [0, .9, .1], [1.0, 0, 0], [1, 1.1, 1], 'gloss');
    if (L.chain) b.add(G.cyl(.07, .07, .03, 14), '#ffc933', [0, .72, z + .07], [1.45, 0, 0], 1, 'gloss');
    if (L.tie) { b.add(G.box(.1, .32, .04, .02), L.tie, [0, .76, z + .03], [-.08, 0, 0], 1, F); b.add(G.box(.34, .34, .05, .03), '#fff', [0, .84, z - .03], [-.15, 0, 0], 1, F); }
    if (L.sash) b.add(G.torus(.42, .05, 24), L.sash, [0, .74, 0], [.2, .3, .75], [1, 1, .9], F);
    if (L.vest) for (const s of [-1, 1]) b.add(G.box(.2, .46, .1, .05), L.vest, [s * .22, .72, z - .06], [-.05, s * .5, 0], 1, F);
    if (L.robe) b.add(G.cone(.5, .9, 18), L.top, [0, .5, 0], [0, 0, 0], [1, 1, .9], F);
    if (L.belly) b.add(G.ball(.3, 14, 10), L.top, [0, .62, .16], [0, 0, 0], 1, F);
    if (L.patch) b.add(G.box(.18, .18, .03, .01), L.patch, [-.2, .58, z], [0, -.4, .2], 1, F);
    body.add(b.build());

    // head: everything above the mouth, hinged at the back
    const h = new Kit(), hy = 1.3 - cut, hz = .3;               // pivot sits at (0, cut, -hz)
    const at = (x, y, zz) => [x, y - cut, zz + hz];
    if (L.robot) {
      h.add(G.box(.86, .72, .66, .1), L.skin, at(0, 1.5, 0), [0, 0, 0], 1, 'gloss');
      h.add(G.box(.66, .44, .06, .03), '#12302c', at(0, 1.48, .32), [0, 0, 0], 1, 'gloss');
      for (const s of [-1, 1]) {
        h.add(G.box(.12, .15, .03, .02), '#6dfff0', at(s * .15, 1.54, .36), [0, 0, 0], 1, 'glow');
        h.add(G.cyl(.1, .1, .1, 14), '#3b8f78', at(s * .46, 1.48, 0), [0, 0, 1.57], 1, 'gloss');
        h.add(G.ball(.03, 8, 6), '#2c5f52', at(s * .38, 1.78, .3), [0, 0, 0], 1, 'gloss');
      }
      h.add(G.box(.26, .05, .03, .02), '#6dfff0', at(0, 1.36, .36), [0, 0, 0], 1, 'glow');
    } else {
      h.add(G.dome(.45, 0, .64), L.skin, at(0, 1.3, 0), [0, 0, 0], [1, 1.12, .92], F);
      h.add(G.cyl(.41, .41, .02, 20), '#74202c', at(0, cut + .012, 0), [0, 0, 0], [1, 1, .92], F);
      h.add(G.ball(.085, 12, 8), L.nose || L.skin, at(0, 1.33, .43), [0, 0, 0], [1.1, .95, 1], F);
      for (const s of [-1, 1]) {
        if (!L.shades) {
          h.add(G.ball(.155, 16, 12), '#fffdf6', at(s * .165, 1.5, .32), [0, 0, 0], [1, 1.08, .75], 'gloss');
          h.add(G.ball(.068, 10, 8), '#191417', at(s * .145 + (L.squint || 0), 1.49, .425), [0, 0, 0], [1, 1, .45], 'gloss');
        }
        h.add(G.ball(.075, 10, 6), '#ef8274', at(s * .3, 1.3, .3), [0, s * .6, 0], [1, .7, .35], F);
        h.add(G.ball(.09, 10, 8), L.skin, at(s * .44, 1.38, 0), [0, 0, 0], [.6, 1, .8], F);
        if (L.brow && L.hat !== 'visor') h.add(G.box(.2, .05, .06, .02), L.brow, at(s * .17, 1.69, .33), [0, 0, s * -(L.mad || .1)], 1, F);
      }
    }
    if (L.shades) { h.add(G.box(.72, .22, .12, .05), '#15131a', at(0, 1.5, .36), [0, 0, 0], 1, 'gloss'); h.add(G.box(.94, .06, .3, .02), '#15131a', at(0, 1.55, .14), [0, 0, 0], 1, 'gloss'); }
    if (L.glasses) for (const s of [-1, 1]) h.add(G.torus(.185, .03, 22), L.glasses, at(s * .185, 1.5, .4), [0, s * .1, 0], 1, 'gloss');
    if (L.glasses) h.add(G.box(.08, .035, .04, .01), L.glasses, at(0, 1.52, .43), [0, 0, 0], 1, 'gloss');
    if (L.stache) for (const s of [-1, 1]) h.add(G.cap(.075, .16), L.stache, at(s * .13, 1.21, .41), [0, 0, 1.57 + s * .35], [1, 1, .8], F);
    if (L.beard) { const j = new Kit(); j.add(G.dome(.49, .6, 1), L.beard, [0, 1.29, .02], [0, 0, 0], [1, 1.12, .96], F); body.add(j.build()); }
    // hair
    const hair = L.hair;
    if (hair === 'buzz') h.add(G.dome(.47, 0, .34), L.hairc, at(0, 1.31, -.02), [-.12, 0, 0], [1, 1.12, .95], F);
    if (hair === 'bob') {
      h.add(G.dome(.51, 0, .4), L.hairc, at(0, 1.3, -.04), [-.25, 0, 0], [1, 1.1, .95], F);
      h.add(G.box(.98, .55, .5, .2), L.hairc, at(0, 1.3, -.22), [0, 0, 0], 1, F);
      for (const s of [-1, 1]) h.add(G.box(.18, .52, .4, .08), L.hairc, at(s * .43, 1.3, .02), [0, 0, 0], 1, F);
    }
    if (hair === 'curls') for (let i = 0; i < 26; i++) {
      const a = i * 2.4, r = Math.sqrt(i / 26), y = 1.82 - r * .42;
      h.add(G.ball(.15, 8, 6), L.hairc, at(Math.cos(a) * r * .46, y, Math.sin(a) * r * .4 - .1), [0, 0, 0], 1, F);
    }
    if (hair === 'spikes') for (let i = 0; i < 9; i++) {
      const a = (i - 4) * .33; h.add(G.cone(.12, .42, 7), L.hairc, at(Math.sin(a) * .4, 1.72 + Math.cos(a) * .22, (i % 2) * .16 - .1), [(i % 2) * .3, 0, -a], 1, F);
    }
    if (hair === 'swoop') { h.add(G.dome(.48, 0, .3), L.hairc, at(0, 1.33, -.03), [-.2, 0, -.12], [1.02, 1.1, .97], F); h.add(G.cap(.12, .42), L.hairc, at(.06, 1.78, .22), [0, .2, 1.4], 1, F); }
    if (hair === 'long') { h.add(G.dome(.51, 0, .42), L.hairc, at(0, 1.3, -.05), [-.25, 0, 0], [1, 1.1, .95], F); h.add(G.box(.94, .95, .36, .16), L.hairc, at(0, 1.12, -.28), [0, 0, 0], 1, F); }
    if (hair === 'bun') { h.add(G.dome(.48, 0, .36), L.hairc, at(0, 1.31, -.04), [-.2, 0, 0], [1, 1.1, .95], F); h.add(G.ball(.2, 12, 8), L.hairc, at(0, 1.9, -.1), [0, 0, 0], 1, F); }
    if (hair === 'mohawk') for (let i = 0; i < 6; i++) h.add(G.ball(.12, 8, 6), L.hairc, at(0, 1.78 - Math.abs(i - 2) * .05, .24 - i * .13), [0, 0, 0], [.6, 1.4, 1], F);
    // hats
    const hat = L.hat, hc = L.hatc;
    if (hat === 'sun') {
      h.add(G.cyl(.86, .9, .05, 28), hc, at(0, 1.68, -.02), [.05, 0, 0], 1, 'junk');
      h.add(G.dome(.45, 0, .5), hc, at(0, 1.66, -.02), [.05, 0, 0], [1, .85, 1], 'junk');
      h.add(G.cyl(.462, .462, .11, 24), L.hatb || '#d8452f', at(0, 1.74, -.02), [.05, 0, 0], 1, F);
    }
    if (hat === 'cap') {
      h.add(G.dome(.485, 0, .46), hc, at(0, 1.42, -.02), [-.06, 0, 0], [1, 1, .95], F);
      h.add(G.cyl(.36, .36, .05, 20), hc, at(0, 1.5, .38), [.12, 0, 0], [1, 1, .95], F);
      h.add(G.ball(.05, 8, 6), hc, at(0, 1.91, -.04), [0, 0, 0], 1, F);
    }
    if (hat === 'visor') { // band and brim, bald on top
      h.add(G.cyl(.335, .425, .15, 26), hc, at(0, 1.63, -.01), [-.1, 0, 0], [1, 1, .95], F);
      h.add(G.cyl(.4, .4, .045, 24), hc, at(0, 1.64, .36), [.2, 0, 0], [1.08, 1, .9], F);
      h.add(G.torus(.4, .018, 24), '#c85a14', at(0, 1.64, .36), [1.77, 0, 0], [1.08, .9, 1], F);
      h.add(G.box(.2, .1, .1, .03), '#20a0a8', at(0, 1.55, -.43), [0, 0, 0], 1, F);
      h.add(G.ball(.07, 10, 6), '#fff2e6', at(-.13, 1.775, .06), [0, 0, .3], [1.5, .25, 1], 'gloss');
    }
    if (hat === 'bucket') {
      h.add(G.cyl(.4, .5, .26, 22), hc, at(0, 1.96, 0), [0, 0, 0], 1, F);
      h.add(G.cyl(.5, .66, .1, 22), hc, at(0, 1.83, 0), [0, 0, 0], 1, F);
      h.add(G.cyl(.015, .015, .26, 6), '#888', at(0, 2.18, 0), [0, 0, .1], 1, 'gloss');
      h.add(G.ball(.06, 10, 8), '#ff4a3a', at(-.01, 2.33, 0), [0, 0, 0], 1, 'glow');
    }
    if (hat === 'helmet') h.add(G.dome(.53, 0, .5), hc, at(0, 1.45, -.02), [-.08, 0, 0], [1, .95, 1], F);
    if (hat === 'crown') for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; h.add(G.cone(.09, .26, 5), '#ffd23c', at(Math.cos(a) * .3, 1.88, Math.sin(a) * .28 - .02), [0, 0, 0], 1, 'gloss'); }
    if (hat === 'band') h.add(G.cyl(.462, .47, .1, 22), hc, at(0, 1.62, -.01), [0, 0, 0], [1, 1, .95], F);
    if (hat === 'foil') h.add(G.cone(.42, .6, 9), '#c9ced6', at(0, 1.98, 0), [0, 0, .08], 1, 'gloss');
    if (hat === 'hood') { h.add(G.dome(.55, 0, .62), hc, at(0, 1.34, -.1), [-.5, 0, 0], [1, 1.15, 1], F); }
    head.add(h.build()); head.position.set(0, cut, -hz); body.add(head);

    // limbs
    const limb = (x, y, len, r, c, end, endC, zEnd) => {
      const g = new T.Group(), k = new Kit(), kind = L.robot ? 'gloss' : F;
      k.add(G.cap(r, len), c, [0, -len / 2, 0], [0, 0, 0], 1, F);
      k.add(end, endC, [0, -len - r * .6, zEnd], [0, 0, 0], 1, kind);
      g.add(k.build()); g.position.set(x, y, 0); body.add(g); return g;
    };
    const slv = L.sleeve || L.top, hand = L.robot ? '#c8d2d0' : L.glove || L.skin;
    const arms = [limb(-.37 * L.fat, .95, .34, .095, slv, G.ball(.12, 12, 8), hand, 0), limb(.37 * L.fat, .95, .34, .095, slv, G.ball(.12, 12, 8), hand, 0)];
    const legs = [limb(-.17, .4, .2, .11, L.legs, G.box(.2, .13, .32, .06), L.shoe, .06), limb(.17, .4, .2, .11, L.legs, G.box(.2, .13, .32, .06), L.shoe, .06)];
    root.scale.setScalar(1.06 * L.tall);
    // stuffing that pops out when they get hurt
    const st = new Kit();
    st.add(G.ball(.12, 8, 6), '#fffaf0', [-.3, .82, .16], [0, 0, 0], 1, F).add(G.ball(.09, 8, 6), '#fffaf0', [-.38, .72, .2], [0, 0, 0], 1, F);
    const stuffing = st.build(); stuffing.visible = false; body.add(stuffing);
    const tp = new Kit(); tp.add(G.box(.34, .1, .03, .01), '#b9bec4', [-.3, .78, .24], [0, -.7, .5], 1, 'gloss').add(G.box(.34, .1, .03, .01), '#a9aeb5', [-.3, .78, .245], [0, -.7, -.6], 1, 'gloss');
    const taped = tp.build(); taped.visible = false; body.add(taped);
    return { root, body, head, arms, legs, stuffing, taped, look: L };
  }

  const LOOKS = {
    zeke: { skin: '#f3bd94', top: '#e0a820', hoodie: '#c98f14', legs: '#3d5a99', hair: 'buzz', hairc: '#f2d878', glasses: '#17151b', shoe: '#f4f0e6' },
    june: { skin: '#e9a67e', top: '#e86a5a', overalls: '#3f6fc4', legs: '#3f6fc4', hair: 'bob', hairc: '#1d1a20', hat: 'sun', hatc: '#f0d080', shoe: '#7a4a2a' },
    gary: { skin: '#dba07a', top: '#b08850', zip: '#6d5230', legs: '#544a3c', hat: 'cap', hatc: '#d8322c', shades: 1, beard: '#5a3a26', shoe: '#3a2c20', fat: 1.12 },
    cache: { robot: 1, skin: '#58d8b0', top: '#7a3fc0', legs: '#7a3fc0', zip: '#f0e8ff', collar: '#5f2d9c', chain: 1, hat: 'bucket', hatc: '#f2f6f4', shoe: '#f4f0f6' },
    brick: { skin: '#eeae88', top: '#20a0a8', zip: '#0d5f66', legs: '#20a0a8', hat: 'visor', hatc: '#f08030', stache: '#5a3218', brow: '#5a3218', tag: 1, belly: 1, fat: 1.22, tall: 1.12, shoe: '#4a3020' },
    glenn: { skin: '#f4c2a2', top: '#26305e', tie: '#d63a3a', sash: '#b8a8e8', legs: '#26305e', hair: 'swoop', hairc: '#f2f2f4', brow: '#e8e8ec' },
    trish: { skin: '#f3b896', top: '#d84878', legs: '#4a4458', hair: 'curls', hairc: '#d8441e', brow: '#a8330f', mad: .35 },
    vern: { skin: '#e8b498', top: '#e8e4da', vest: '#c0322c', legs: '#4a4f58', hat: 'cap', hatc: '#8898a8', brow: '#9a9a9a', tag: 1 },
    volt: { skin: '#eeb48c', top: '#f06828', zip: '#fff', legs: '#22222c', hair: 'spikes', hairc: '#2fc4f0', chain: 1 },
    desmond: { skin: '#8a5a3c', top: '#9ccf2c', legs: '#30343c', hat: 'band', hatc: '#ffffff', brow: '#2a1a12' },
    sum: { skin: '#f2c4a4', top: '#d6b24a', legs: '#7a5f1e', hair: 'long', hairc: '#ecd488', hat: 'crown', brow: '#a08430', mad: .4 },
    todd: { skin: '#e2a47c', top: '#5b7a3a', zip: '#33451f', legs: '#5b7a3a', hat: 'helmet', hatc: '#4c6a30', brow: '#5a3a1e', mad: -.3 }
  };
  const pick = (a, r) => a[Math.floor(r() * a.length)];
  function randomLook(r = Math.random) {
    return {
      skin: pick(['#f3bd94', '#e0a078', '#b87850', '#8a5a3c', '#6b432c', '#f0cdb0', '#9fd08a', '#8fb8e8', '#d8a0e0'], r),
      top: pick(['#e84c3d', '#3f8ed8', '#f4b83a', '#5fb85a', '#a05cc8', '#ef7fa8', '#f4f0e4', '#2c8f88', '#f08030'], r),
      legs: pick(['#33406e', '#5a4636', '#3a3a42', '#7a3a4a', '#4a6a5a'], r),
      hair: pick(['buzz', 'bob', 'curls', 'long', 'bun', 'mohawk', 'swoop', null], r),
      hairc: pick(['#2a1c18', '#6a3a1e', '#e8c060', '#d85a24', '#9a9aa4', '#3aa8a0', '#e85a98'], r),
      hat: pick([null, null, null, 'cap', 'band'], r), hatc: pick(['#7a6ad0', '#3f8ed8', '#5fb85a', '#f4b83a'], r),
      brow: pick([null, '#3a2418'], r), stache: pick([null, null, null, '#4a2c1a'], r),
      glasses: pick([null, null, null, '#2a2a30'], r), fat: .9 + r() * .35, tall: .84 + r() * .26,
      patch: pick([null, null, '#fff0a0', '#7ad0e0'], r)
    };
  }

  function beef() {
    const F = 'felt', k = new Kit(), g = new T.Group(), c = '#f4ead8', br = '#8a5230';
    k.add(G.ball(.36, 16, 12), c, [0, .42, -.1], [0, 0, 0], [.95, .85, 1.35], F);
    k.add(G.ball(.2, 10, 8), br, [.16, .56, -.3], [0, 0, 0], [1, .8, 1.2], F);
    for (const x of [-.2, .2]) for (const z of [-.4, .22]) k.add(G.cap(.09, .14), c, [x, .15, z], [0, 0, 0], 1, F);
    k.add(G.torus(.27, .04, 18), '#d8322c', [0, .56, .26], [.5, 0, 0], 1, F);
    g.add(k.build());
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
    const head = h.build(); head.position.set(0, .74, .38); g.add(head);
    return { root: g, head };
  }
  function goat() {
    const k = new Kit(), F = 'felt', c = '#e8e4dc';
    k.add(G.ball(.3, 12, 10), c, [0, .48, 0], [0, 0, 0], [.8, .8, 1.3], F).add(G.ball(.19, 12, 8), c, [0, .78, .38], [.3, 0, 0], [.8, .9, 1.25], F);
    for (const s of [-1, 1]) {
      k.add(G.cone(.05, .24, 7), '#8a7a60', [s * .09, 1.0, .28], [-.5, 0, s * -.2], 1, 'junk').add(G.ball(.07, 8, 6), c, [s * .2, .84, .3], [0, 0, s * .4], [1.4, .5, .7], F);
      k.add(G.ball(.055, 8, 6), '#ffd84a', [s * .11, .84, .52], [0, 0, 0], 1, 'gloss').add(G.box(.06, .02, .02, .005), '#191417', [s * .12, .84, .572], [0, 0, 0], 1, 'gloss');
      for (const z of [-.24, .24]) k.add(G.cap(.05, .26), '#cfc9bc', [s * .14, .18, z], [0, 0, 0], 1, F);
    }
    k.add(G.cone(.06, .2, 7), '#b8b0a0', [0, .6, .56], [2.9, 0, 0], 1, F);
    return { root: k.build() };
  }
  function piccoling() {
    const k = new Kit();
    [[0, 1, .13], [-.17, .72, .1], [.17, .8, .1]].forEach(([x, h, r]) => {
      k.add(G.cyl(r, r * .8, h, 12), '#d8a848', [x, .35 + h / 2, 0], [0, 0, 0], 1, 'gloss').add(G.cyl(r * 1.12, r * 1.12, .06, 12), '#8a5a28', [x, .35 + h, 0], [0, 0, 0], 1, 'gloss');
      k.add(G.box(r * 1.1, .1, .04, .01), '#1c1210', [x, .55, r * .85], [0, 0, 0], 1, 'junk');
    });
    for (const s of [-1, 1]) k.add(G.cyl(.02, .02, .4, 6), '#4a3018', [s * .13, .2, 0], [0, 0, s * .25], 1, 'junk');
    k.add(G.ball(.05, 8, 6), '#ff5a3a', [-.05, .95, .12], [0, 0, 0], 1, 'glow').add(G.ball(.05, 8, 6), '#ff5a3a', [.05, .95, .12], [0, 0, 0], 1, 'glow');
    return { root: k.build() };
  }

  // ---------- junk ----------
  // Every piece faces +z and stands on y=0. Walls are about 2.6 wide and 2.4 tall.
  const DRAW = {
    tin(k, c) {
      k.add(G.wave(2.6, 2.3, .06, 13, 78), '#a9b7bf', [0, 1.17, .02], [0, 0, 0], 1, 'gloss');
      k.add(G.wave(.8, .9, .065, 4, 24), '#b8683a', [-.7, .5, .03], [0, 0, 0], 1, 'junk');
      k.add(G.wave(1.0, .7, .065, 5, 30), c[0], [.62, 1.75, .035], [0, 0, 0], 1, 'junk');
      for (const y of [.35, 2.0]) k.add(G.box(2.6, .13, .1, .02), '#8a5f38', [0, y, -.09]);
    },
    mattress(k, c) {
      k.add(G.box(2.4, 2.35, .42, .18), '#f3ead6', [0, 1.18, 0], [0, 0, 0], 1, 'felt');
      for (let i = -3; i <= 3; i++) k.add(G.box(.09, 2.2, .02, .01), i % 2 ? '#7fa8d8' : c[0], [i * .33, 1.18, .21], [0, 0, 0], 1, 'felt');
      for (let i = 0; i < 9; i++) k.add(G.ball(.045, 8, 6), '#c9b48c', [(i % 3 - 1) * .7, .5 + Math.floor(i / 3) * .7, .225], [0, 0, 0], [1, 1, .5], 'felt');
      k.add(G.ball(.3, 14, 8), '#d8b868', [.55, .62, .2], [0, 0, 0], [1.2, .8, .08], 'felt');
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
      for (let i = 0; i < 10; i++) k.add(G.ball(.03, 6, 4), '#6a6a70', [(i % 5 - 2) * .51, i < 5 ? .5 : 1.72, .145], [0, 0, 0], 1, 'gloss');
    },
    carpet(k, c) {
      for (const s of [-1, 1]) k.add(G.box(.12, 2.5, .12, .02), '#a8743a', [s * 1.2, 1.25, -.06]);
      k.add(G.box(2.5, .12, .12, .02), '#a8743a', [0, 2.44, -.06]);
      k.add(G.box(2.2, 2.25, .09, .03), '#a8452c', [0, 1.28, .03], [0, 0, 0], 1, 'felt');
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
      k.add(G.box(.7, .26, .5, .1), '#e86a9a', [-.4, 1.46, .1], [0, .3, .05], 1, 'felt').add(G.box(.5, .2, .4, .08), '#f4d44a', [.5, 1.44, 0], [0, -.3, 0], 1, 'felt');
    },
    slushie(k) {
      k.add(G.box(1.9, .8, .95, .06), '#d8d4cc', [0, .4, 0], [0, 0, 0], 1, 'gloss');
      for (const s of [-1, 0, 1]) k.add(G.cyl(.25, .22, .75, 18), '#2f8ff0', [s * .58, 1.2, 0], [0, 0, 0], 1, 'gloss').add(G.cyl(.28, .28, .1, 18), '#e83a3a', [s * .58, 1.62, 0], [0, 0, 0], 1, 'gloss').add(G.box(.1, .14, .16, .03), '#2a2a30', [s * .58, .72, .5], [0, 0, 0], 1, 'gloss');
    },
    vending(k, c) {
      k.add(G.box(1.35, 2.2, .85, .06), c[0], [0, 1.1, 0], [0, 0, 0], 1, 'gloss').add(G.box(.86, 1.5, .04, .02), '#1e2a38', [-.16, 1.3, .42], [0, 0, 0], 1, 'gloss').add(G.box(.22, .5, .04, .02), '#d8dce0', [.48, 1.3, .43], [0, 0, 0], 1, 'gloss');
      const cs = ['#ffd23c', '#ff5a4a', '#5fd86a', '#ff8ac0']; for (let i = 0; i < 12; i++) k.add(G.box(.18, .26, .1, .03), cs[(i * 5) % 4], [-.44 + (i % 4) * .19, .76 + Math.floor(i / 4) * .46, .46], [0, 0, 0], 1, 'gloss');
      k.add(G.box(.7, .18, .05, .02), '#10151c', [-.16, .3, .42], [0, 0, 0], 1, 'gloss');
    },
    turret(k) {
      const C = ['#ff4a4a', '#ffd23c', '#3f8ef0'];
      for (let i = 0; i < 4; i++) k.add(G.torus(.62, .27, 22), C[i % 3], [0, .28 + i * .42, 0], [1.57, 0, 0], 1, 'gloss');
      k.add(G.cyl(.6, .6, 1.7, 18), '#ffe89a', [0, .9, 0], [0, 0, 0], 1, 'gloss').add(G.cone(.85, .85, 20), '#8a4ae0', [0, 2.22, 0], [0, 0, 0], 1, 'gloss').add(G.box(.4, .24, .02, .01), '#ffe03c', [.2, 2.78, 0], [0, 0, 0], 1, 'felt').add(G.cyl(.02, .02, .4, 6), '#ddd', [0, 2.7, 0], [0, 0, 0], 1, 'gloss');
    },
    blower(k) {
      k.add(G.cyl(.72, .72, .75, 24), '#ffc81e', [0, .85, 0], [1.57, 0, 0], 1, 'gloss').add(G.cyl(.55, .55, .78, 22), '#26262e', [0, .85, 0], [1.57, 0, 0], 1, 'gloss');
      for (let i = 0; i < 5; i++) k.add(G.box(.18, .5, .05, .02), '#d8dce0', [Math.sin(i * 1.257) * .27, .85 + Math.cos(i * 1.257) * .27, .4], [0, .5, -i * 1.257], 1, 'gloss');
      k.add(G.box(1.5, .2, .9, .05), '#26262e', [0, .1, 0]).add(G.cyl(.3, .3, .8, 16), '#ffc81e', [.75, 1.2, 0], [0, 0, 1.2], 1, 'gloss');
    },
    tub(k) {
      k.add(G.cyl(.98, .92, .95, 26), '#a8683a', [0, .48, 0]);
      for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; k.add(G.box(.05, .92, .03, .01), '#7a4522', [Math.sin(a) * .97, .48, Math.cos(a) * .97], [0, a, 0]); }
      for (const y of [.2, .75]) k.add(G.torus(.975, .035, 28), '#c4ccd2', [0, y, 0], [1.57, 0, 0], 1, 'gloss');
      k.add(G.cyl(.86, .86, .04, 24), '#38c4e8', [0, .92, 0], [0, 0, 0], 1, 'gloss');
      for (let i = 0; i < 12; i++) k.add(G.ball(.08 + (i % 3) * .035, 8, 6), '#eafaff', [Math.sin(i * 2.4) * .2 * Math.sqrt(i), .95, Math.cos(i * 2.4) * .2 * Math.sqrt(i)], [0, 0, 0], 1, 'gloss');
      k.add(G.ball(.13, 10, 8), '#ffd02e', [.35, 1.03, .3], [0, 0, 0], 1, 'gloss').add(G.ball(.08, 8, 6), '#ffd02e', [.42, 1.16, .36], [0, 0, 0], 1, 'gloss');
    },
    boiler(k) {
      k.add(G.cyl(.55, .55, 1.6, 20), '#c8602e', [0, 1.0, 0], [0, 0, 0], 1, 'gloss').add(G.dome(.55, 0, .5), '#c8602e', [0, 1.8, 0], [0, 0, 0], [1, .6, 1], 'gloss');
      for (const y of [.5, 1.1, 1.7]) k.add(G.torus(.56, .04, 22), '#7a3818', [0, y, 0], [1.57, 0, 0], 1, 'gloss');
      k.add(G.cyl(.2, .2, .06, 18), '#fff', [0, 1.4, .56], [1.57, 0, 0], 1, 'gloss').add(G.box(.02, .16, .02, .005), '#e02020', [.03, 1.43, .6], [0, 0, -.6], 1, 'gloss');
      k.add(G.cyl(.09, .09, 1.2, 10), '#b8bec4', [.75, 1.3, 0], [0, 0, 0], 1, 'gloss').add(G.cyl(.09, .09, .5, 10), '#b8bec4', [.55, 1.88, 0], [0, 0, 1.57], 1, 'gloss').add(G.torus(.16, .03, 14), '#e02020', [.75, 1.0, .12], [0, 0, 0], 1, 'gloss');
    },
    hay(k) {
      [[-.5, .3], [.5, .3], [0, .88]].forEach(([x, y], i) => { k.add(G.box(1.0, .58, .8, .1), ['#e8c04a', '#d8ac38', '#f0cc5c'][i], [x, y, 0], [0, 0, 0], 1, 'felt'); for (const s of [-1, 1]) k.add(G.box(.04, .6, .82, .01), '#b05a2a', [x + s * .25, y, 0]); });
      for (let i = 0; i < 14; i++) k.add(G.box(.02, .3, .02, .004), '#f0d870', [Math.sin(i * 3.1) * .9, 1.15 + (i % 3) * .06, Math.cos(i * 2.2) * .3], [i, 0, i * .7]);
    },
    feeder(k) {
      k.add(G.cyl(.1, .16, .8, 12), '#d83a3a', [0, .4, 0], [0, 0, 0], 1, 'gloss').add(G.box(.8, .5, .7, .06), '#d83a3a', [0, .95, 0], [0, 0, 0], 1, 'gloss').add(G.ball(.55, 20, 14), '#fff2c8', [0, 1.62, 0], [0, 0, 0], 1, 'clear');
      for (let i = 0; i < 26; i++) k.add(G.ball(.1, 6, 5), ['#c8884a', '#e0a860', '#a86a34'][i % 3], [Math.sin(i * 2.4) * .33, 1.35 + (i % 6) * .08, Math.cos(i * 2.4) * .33]);
      k.add(G.dome(.4, 0, .4), '#d83a3a', [0, 1.8, 0], [0, 0, 0], 1, 'gloss').add(G.cyl(.12, .12, .08, 14), '#c4ccd2', [0, .95, .38], [1.57, 0, 0], 1, 'gloss');
    },
    hibachi(k) {
      k.add(G.box(2.0, .85, 1.0, .06), '#3a3a44', [0, .43, 0], [0, 0, 0], 1, 'gloss').add(G.box(1.8, .08, .8, .03), '#14141a', [0, .88, 0], [0, 0, 0], 1, 'gloss');
      for (let i = 0; i < 4; i++) k.add(G.cone(.12, .4, 8), i % 2 ? '#ff7a1e' : '#ffc02e', [-.6 + i * .12, 1.08, -.1 + (i % 2) * .15], [0, 0, 0], 1, 'glow');
      for (let i = 0; i < 4; i++) k.add(G.cyl(.1, .1, .1, 12), '#f8f4ea', [.2 + i * .22, .97, .1], [0, 0, 0], 1, 'felt').add(G.cyl(.05, .05, .11, 8), ['#ff7a5a', '#6fc05a'][i % 2], [.2 + i * .22, .975, .1], [0, 0, 0], 1, 'felt');
      k.add(G.box(2.0, .12, .1, .03), '#c02a2a', [0, .7, .5], [0, 0, 0], 1, 'gloss');
    },
    sushi(k) {
      k.add(G.box(2.1, .9, .8, .05), '#c02a2a', [0, .45, 0]).add(G.box(2.3, .1, 1.0, .03), '#e2b478', [0, .94, .05]);
      k.add(G.ball(.3, 14, 10), '#ff8a5a', [-.55, 1.16, 0], [0, 0, 0], [1.7, .55, .7], 'gloss').add(G.cone(.2, .3, 4), '#ff8a5a', [-1.08, 1.16, 0], [0, 0, 1.57], [1, 1, .3], 'gloss').add(G.ball(.05, 8, 6), '#191417', [-.18, 1.22, .16], [0, 0, 0], 1, 'gloss');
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
        k.add(G.ball(.18, 12, 8), '#ffe03c', [s * .5, 1.86, 0], [0, 0, 0], 1, 'glow').add(G.box(.6, .16, .12, .03), '#c4ccd2', [s * .5, .5, .42], [0, 0, 0], 1, 'gloss');
      }
      k.add(G.cyl(.035, .035, .6, 8), '#c4ccd2', [1.05, 1.2, 0], [0, 0, -.2], 1, 'gloss').add(G.ball(.1, 10, 8), '#e02020', [1.12, 1.52, 0], [0, 0, 0], 1, 'gloss');
    },
    wheel(k) {
      const cs = ['#e83a3a', '#f8f0d8', '#2f8f58', '#f8c82c'];
      for (let i = 0; i < 8; i++) { const g = new T.CylinderGeometry(.92, .92, .12, 6, 1, false, i * Math.PI / 4, Math.PI / 4); k.add(g, cs[i % 4], [0, 1.35, 0], [1.57, 0, 0], 1, 'gloss'); }
      k.add(G.torus(.94, .07, 28), '#ffc933', [0, 1.35, 0], [0, 0, 0], 1, 'gloss').add(G.ball(.14, 10, 8), '#ffc933', [0, 1.35, .08], [0, 0, 0], 1, 'gloss');
      for (const s of [-1, 1]) k.add(G.box(.14, 1.5, .14, .03), '#7a4522', [s * .4, .7, -.18], [0, 0, s * .3]);
      k.add(G.cone(.12, .26, 8), '#e02020', [0, 2.36, .1], [3.14, 0, 0], 1, 'gloss');
    },
    altar(k) {
      for (const s of [-1, 1]) k.add(G.cyl(.09, .09, 1.7, 10), '#fbf6ee', [s * .95, .85, 0]);
      const arch = new T.TorusGeometry(.95, .09, 8, 20, Math.PI); k.add(arch, '#fbf6ee', [0, 1.65, 0]);
      for (let i = 0; i < 17; i++) { const a = i / 16 * Math.PI; k.add(G.ball(.15, 8, 6), ['#ff7fa8', '#fff', '#e84c6d', '#6fb85a'][i % 4], [Math.cos(a) * .95, 1.65 + Math.sin(a) * .95, .08], [0, 0, 0], 1, 'felt'); }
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
  function junk(kind, from) {
    const key = kind + from.id;
    if (!geoCache[key]) { const k = new Kit(); DRAW[kind](k, from.colors); geoCache[key] = k.build(); }
    const g = new T.Group(), inner = geoCache[key].clone(); g.add(inner);
    const s = sign(from.short, from.colors[0], from.colors[1], 1.15, .34, { border: 1 });
    const F = KINDS[kind].fix;
    const spot = { dryer: [0, 1.2, .54], slushie: [0, .36, .5], vending: [-.16, 2.08, .45], turret: [0, .85, .92], blower: [0, .22, .5], tub: [0, .5, 1.02], boiler: [0, .8, .6], hay: [0, .62, .45], feeder: [0, .72, .42], hibachi: [0, .38, .56], sushi: [0, 2.1, -.25], slots: [0, .18, .46], wheel: [0, .3, .1], altar: [0, .66, .3], cake: [0, .2, .92], carpet: [-.3, 2.1, .13], curtain: [.4, .4, .2], noodles: [.2, 1.1, .16], tin: [-.3, 1.15, .13], bubble: [.2, .5, .16] }[kind] || [-.35, 1.2, .3];
    s.position.set(...spot); s.rotation.z = ((key.length * 7) % 9 - 4) * .018; g.add(s);
    g.userData = { inner, fix: F };
    return g;
  }
  function tapeStrip() {
    const k = new Kit(), w = .5 + Math.random() * .4;
    k.add(G.box(w, .22, .02, .005), ['#c2c0ba', '#b2b0ac', '#d0cdc6'][Math.floor(Math.random() * 3)], [0, 0, 0], [0, 0, 0], 1, 'gloss');
    return k.build();
  }
  const cone = () => { const k = new Kit(); DRAW.cone(k); return k.build(); };

  // ---------- fires, puddles, cash, phone ----------
  function flame() {
    const g = new T.Group();
    for (let i = 0; i < 5; i++) {
      const k = new Kit(); k.add(G.cone(.24 - i * .02, .75, 7), ['#ff5a14', '#ff8a1e', '#ffc02e', '#ff6a1a', '#ffe07a'][i], [0, .37, 0], [0, 0, 0], 1, 'glow');
      const f = k.build(false); f.position.set((i - 2) * .32, 0, (i % 2) * .16); g.add(f);
    }
    return g;
  }
  function puddle() {
    const k = new Kit();
    k.add(G.ball(.7, 20, 8), '#46b8e0', [0, 0, 0], [0, 0, 0], [1, .03, .8], 'gloss').add(G.ball(.4, 16, 8), '#46b8e0', [.55, 0, .25], [0, 0, 0], [1, .04, 1], 'gloss').add(G.ball(.3, 14, 8), '#6fd0f0', [-.2, .02, -.1], [0, 0, 0], [1, .03, .7], 'gloss');
    return k.build(false);
  }
  function cash() {
    const k = new Kit(); k.add(G.box(.5, .05, .26, .015), '#5fc06a', [0, .05, 0], [0, 0, 0], 1, 'felt').add(G.cyl(.08, .08, .06, 12), '#d8f4c8', [0, .055, 0], [0, 0, 0], 1, 'felt').add(G.box(.52, .02, .28, .01), '#2f7f3f', [0, .03, 0], [0, 0, 0], 1, 'felt');
    return k.build();
  }
  function pumpProp() {
    const k = new Kit(); DRAW.blower(k); k.add(G.cyl(.05, .05, 1.0, 8), '#c4ccd2', [-.55, 1.6, 0], [0, 0, .3], 1, 'gloss').add(G.box(.7, .1, .1, .03), '#d8322c', [-.7, 2.1, 0], [0, 0, .3], 1, 'gloss');
    const g = k.build(), s = sign('AIR IS FREE', '#c0322c', '#fff', 1.3, .3, { border: 1 }); s.position.set(0, .18, .5); g.add(s); return g;
  }
  function passProp() {
    const k = new Kit(); k.add(G.box(2.0, .8, .8, .05), '#26305e', [0, .4, 0]).add(G.box(2.2, .1, 1.0, .03), '#e2b478', [0, .85, 0]);
    for (let i = 0; i < 3; i++) { k.add(G.cyl(.27, .2, .06, 18), '#fffdf6', [(i - 1) * .64, .94, .05], [0, 0, 0], 1, 'gloss'); for (const s of [-1, 1]) k.add(G.ball(.1, 10, 8), s > 0 ? '#ff7a5a' : '#f8f4ea', [(i - 1) * .64 + s * .09, 1.02, .05], [0, 0, 0], [1, .7, 1.3], 'felt'); }
    const g = k.build(), s = sign('ORDER UP', '#ffe0d0', '#26305e', 1.4, .34, { border: 1 }); s.position.set(0, .42, .42); g.add(s); return g;
  }
  function plate() { const k = new Kit(); k.add(G.cyl(.27, .2, .06, 18), '#fffdf6', [0, 0, 0], [0, 0, 0], 1, 'gloss').add(G.ball(.1, 10, 8), '#ff7a5a', [.09, .08, 0], [0, 0, 0], [1, .7, 1.3], 'felt').add(G.ball(.1, 10, 8), '#f8f4ea', [-.09, .08, 0], [0, 0, 0], [1, .7, 1.3], 'felt'); return k.build(); }
  function phone() {
    const k = new Kit(); k.add(G.box(.42, .75, .09, .05), '#26262e', [0, .45, 0], [0, 0, 0], 1, 'gloss').add(G.box(.35, .6, .02, .01), '#ff5a8a', [0, .46, .05], [0, 0, 0], 1, 'glow');
    const g = k.build(), s = sign('HER', '#ff5a8a', '#fff', .32, .18, { lit: 1 }); s.position.set(0, .5, .065); g.add(s); return g;
  }
  function till() {
    const k = new Kit();
    k.add(G.box(1.3, .8, .8, .05), '#a8683a', [0, .4, 0]).add(G.box(.9, .32, .6, .05), '#20a0a8', [0, .97, 0], [0, 0, 0], 1, 'gloss').add(G.box(.8, .3, .1, .03), '#20a0a8', [0, 1.26, -.15], [-.3, 0, 0], 1, 'gloss').add(G.box(.6, .16, .04, .01), '#c8ffb0', [0, 1.28, -.09], [-.3, 0, 0], 1, 'glow');
    for (let i = 0; i < 9; i++) k.add(G.box(.1, .05, .08, .015), '#fff4d8', [(i % 3 - 1) * .16, 1.15, .02 + Math.floor(i / 3) * .11], [0, 0, 0], 1, 'gloss');
    const g = k.build(), s = sign('TILL', '#f8c82c', '#26262e', .9, .36, { border: 1 }); s.position.set(0, .42, .42); g.add(s); return g;
  }

  // ---------- the set ----------
  function floorTex(kind, colors) {
    const c = document.createElement('canvas'); c.width = 1408; c.height = 832;
    const x = c.getContext('2d'), W = c.width, H = c.height, R = (a, b) => a + Math.random() * (b - a);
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
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  function backdropTex() {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 700; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#58b8e8'); g.addColorStop(.75, '#c8ecf0'); g.addColorStop(1, '#ffe8c0'); x.fillStyle = g; x.fillRect(0, 0, 2048, 700);
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 5;
    for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(1024, 720, 130 + i * 145, 690, 0, Math.PI, 0); x.stroke(); }
    for (let i = 1; i < 6; i++) { x.beginPath(); x.ellipse(1024, 720, 1290, 120 * i, 0, Math.PI, 0); x.stroke(); }
    const puff = (a, b, s) => { x.fillStyle = '#fff'; for (const [i, j, r] of [[0, 0, 44], [48, -16, 54], [104, 0, 42], [52, 14, 46]]) { x.beginPath(); x.arc(a + i * s, b + j * s, r * s, 0, 7); x.fill(); } };
    puff(230, 150, 1.1); puff(1500, 110, 1.4); puff(900, 210, .8);
    const hill = (base, amp, colr, ph) => { x.fillStyle = colr; x.beginPath(); x.moveTo(0, 700); for (let i = 0; i <= 2048; i += 16) x.lineTo(i, base - Math.sin(i * .0032 + ph) * amp - Math.sin(i * .009 + ph) * amp * .25); x.lineTo(2048, 700); x.fill(); };
    hill(480, 80, '#8fcf9a', .4); hill(545, 60, '#5fae62', 2.4);
    // Lantern Hill
    x.fillStyle = '#4a9450'; x.beginPath(); x.ellipse(1640, 640, 300, 210, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#6a5a50'; x.fillRect(1622, 350, 36, 90); x.fillStyle = '#ffd85a'; x.fillRect(1606, 280, 68, 74); x.fillStyle = '#c0322c'; x.beginPath(); x.moveTo(1590, 282); x.lineTo(1640, 232); x.lineTo(1690, 282); x.fill();
    x.strokeStyle = '#4a2a10'; x.lineWidth = 5; x.beginPath(); x.moveTo(1636, 282); x.lineTo(1648, 306); x.lineTo(1632, 326); x.lineTo(1644, 354); x.stroke();
    const cs = ['#e86a5a', '#f4b83a', '#5a9ad8', '#e88ab0', '#8a7ad0', '#f4f0e0', '#3aa8a0'];
    for (let i = 0; i < 22; i++) { const a = 40 + i * 92, h = 70 + (i * 37) % 80, y = 610 - h; if (a > 1400 && a < 1850) continue; x.fillStyle = cs[(i * 3) % 7]; x.fillRect(a, y, 78, h + 90); x.fillStyle = '#7a4a3a'; x.beginPath(); x.moveTo(a - 8, y); x.lineTo(a + 39, y - 40); x.lineTo(a + 86, y); x.fill(); x.fillStyle = '#fff2b0'; x.fillRect(a + 14, y + 20, 18, 22); x.fillRect(a + 46, y + 20, 18, 22); }
    hill(668, 14, '#3f8a48', 1);
    x.globalAlpha = .08; for (let i = 0; i < 9000; i++) { x.fillStyle = i % 2 ? '#fff' : '#203040'; x.fillRect(Math.random() * 2048, Math.random() * 700, 3, 3); } x.globalAlpha = 1;
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }
  const PROPS = {
    pump(k, x, z) { k.add(G.box(.8, 1.7, .6, .08), '#e8e4da', [x, .85, z], [0, 0, 0], 1, 'gloss').add(G.box(.82, .4, .62, .05), '#c0322c', [x, 1.75, z], [0, 0, 0], 1, 'gloss').add(G.box(.5, .4, .04, .02), '#1e2a38', [x, 1.2, z + .31], [0, 0, 0], 1, 'gloss').add(G.torus(.3, .035, 14), '#26262e', [x + .5, .9, z], [0, 1.2, 0], 1, 'gloss'); },
    lamp(k, x, z) { k.add(G.cyl(.06, .09, 3.6, 8), '#4a5058', [x, 1.8, z], [0, 0, 0], 1, 'gloss').add(G.ball(.24, 12, 8), '#fff0b0', [x, 3.7, z], [0, 0, 0], 1, 'glow').add(G.cone(.4, .3, 12), '#4a5058', [x, 3.95, z], [0, 0, 0], 1, 'gloss'); },
    tree(k, x, z) { k.add(G.cyl(.14, .2, 1.2, 8), '#8a5a34', [x, .6, z]); [[0, 1.7, .7], [-.4, 1.45, .5], [.42, 1.5, .5], [.05, 2.25, .5]].forEach(([a, b, r], i) => k.add(G.ball(r, 14, 10), ['#4f9c4a', '#5fb05a', '#458c42', '#74c46a'][i], [x + a, b, z], [0, 0, 0], 1, 'felt')); },
    dumpster(k, x, z) { k.add(G.box(1.7, 1.1, 1, .05), '#3a7a5a', [x, .6, z], [0, 0, 0], 1, 'gloss').add(G.box(1.8, .1, 1.1, .03), '#26262e', [x, 1.22, z - .1], [-.25, 0, 0], 1, 'gloss').add(G.ball(.35, 10, 8), '#f4f0e4', [x + .3, 1.2, z + .1], [0, 0, 0], 1, 'felt'); },
    ladder(k, x, z) { for (const s of [-1, 1]) k.add(G.cyl(.05, .05, 2.2, 8), '#d4dade', [x + s * .3, 1.1, z], [0, 0, 0], 1, 'gloss'); for (let i = 0; i < 4; i++) k.add(G.cyl(.04, .04, .6, 8), '#d4dade', [x, .4 + i * .45, z], [0, 0, 1.57], 1, 'gloss'); },
    fence(k, x, z) { for (let i = 0; i < 6; i++) k.add(G.box(.2, .9, .07, .03), '#fbf6ee', [x + (i - 2.5) * .34, .45, z]); for (const y of [.3, .65]) k.add(G.box(2.1, .1, .05, .02), '#e8e0d0', [x, y, z - .05]); }
  };
  const SETS = {
    lot: [['pump', -9.4, -4.2], ['pump', -7.9, -4.2], ['lamp', 9.8, -4.4]], pool: [['ladder', -8.6, -4.5], ['ladder', 8.6, -4.5], ['lamp', 10, -4.6]],
    grass: [['tree', -9.2, -4.3], ['tree', 9.4, -4.6], ['fence', -7.0, -4.8], ['fence', 7.2, -4.8]], kitchen: [['dumpster', -8.8, -4.4], ['lamp', 9.6, -4.4]],
    casino: [['lamp', -9.4, -4.5], ['lamp', 9.4, -4.5]], chapel: [['tree', -9.3, -4.4], ['tree', 9.3, -4.4], ['fence', 7.4, -4.8]], patch: [['dumpster', -8.6, -4.5], ['pump', 8.2, -4.4], ['tree', 9.9, -4.5]]
  };
  function setPiece(kind) {
    const g = new T.Group();
    const f = new T.Mesh(new T.PlaneGeometry(22, 11.2), new T.MeshStandardMaterial({ map: floorTex(kind), roughness: 1 }));
    f.rotation.x = -Math.PI / 2; f.position.set(0, 0, -.2); f.receiveShadow = true; g.add(f);
    const k = new Kit(); for (const [n, x, z] of SETS[kind]) PROPS[n](k, x, z); g.add(k.build());
    const tb = new Kit(); // the table the whole set is standing on
    tb.add(G.box(23, .7, 12.2, .12), '#b98a56', [0, -.37, -.2]); tb.add(G.box(60, .5, 40, .1), '#3a2a34', [0, -6, 6]);
    for (let i = 0; i < 6; i++) tb.add(G.cyl(.09, .09, .06, 10), '#6a6a70', [-10.5 + i * 4.2, -.35, 5.92], [1.57, 0, 0], 1, 'gloss');
    g.add(tb.build(false));
    return g;
  }

  return { T, MAT, G, Kit, sign, puppet, LOOKS, randomLook, beef, goat, piccoling, junk, KINDS, tapeStrip, cone, flame, puddle, cash, pumpProp, passProp, plate, phone, till, setPiece, backdropTex };
})();
