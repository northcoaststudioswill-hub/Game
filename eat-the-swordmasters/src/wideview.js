// What the new places and set pieces look like: posts, pools, grass, jars, bells, a river, a pot, a ferry, and something very large under
// the floor. The rules are in wideground.js and wideset.js, and everything drawn here is where they say it is, the size they say it is.
import * as THREE from 'three';
import { C, V, G, ink, part, Strands, Feet, clamp, lerp, damp, TAU, lathe, ball, bladeGeo } from './gfx.js';
import { batch, unbatch } from './batch.js';
import { RIGS, INKCOL, Squid } from './rigs.js';
import { MASTERS, GLINT } from './data.js';
import { LAND } from './roadsim.js';
import { PAL } from './world.js';
import './widerigs.js';
const { sin, cos, PI, max, min, abs, random } = Math;
const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n),
  mixc = (a, b, k) => C(a).lerp(C(b), k).getHex(),
  _a = V(),
  _b = V(),
  _c = V(),
  UP = V(0, 1, 0);
// ---------------------------------------------------------------- flat things on the floor, printed like the rest of it
const FLATS = {};
const flatM = (k, art, more = {}) =>
  FLATS[k] ||
  (FLATS[k] = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uT: G.uT, uDot: G.uDot, a: { value: C(0) }, b: { value: C(0) }, c: { value: C(0) }, uK: { value: 1 }, ...more },
    vertexShader: `varying vec2 v;varying vec2 w;void main(){v=position.xz;w=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v,w;uniform float uT,uDot,uK;uniform vec3 a,b,c;void main(){vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(g)-.5),an=atan(v.x,v.y);${art}}`,
  }));
const DISC = new THREE.CircleGeometry(1.08, 56).rotateX(-PI / 2),
  SQ = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2);
const ART = {
  // wobbling edge, a lip of ink, rings going out
  pool: `float r=length(v)+.022*sin(an*5.+uT)+.018*sin(an*9.-uT*1.4);if(r>1.)discard;float k=fract(length(v*vec2(1.,1.1))*2.6-uT*.28);vec3 q=mix(a,b,step(.84,k)*step(r,.9));q=mix(q,vec3(1.),step(length(v-vec2(-.42,-.38))+.1*sin(an*3.),.16)*.75);q=mix(q,c,step(.945,r));gl_FragColor=vec4(q,1.);`,
  high: `float r=length(v);if(r>1.)discard;vec2 s=v-vec2(.05,-.07);float l=length(s);vec3 q=a;float o=.96;if(l>.93){q=c;o=mix(.92,.0,step(.0,r-1.));}else{q=mix(a,b,step(.90,l)+step(abs(l-.74),.012)+step(abs(l-.5),.012));q=mix(q,vec3(1.),step(dt,.2*smoothstep(.9,.0,l)));}gl_FragColor=vec4(q,o);`,
  vent: `float r=length(v)+.03*sin(an*7.);if(r>1.)discard;float k=r/ .62;vec3 q=mix(a,b,.6);float o=.0;if(r<.62){o=1.;q=mix(c,b,step(dt,.55*k*k)*.6);if(r>.55)q=c;}else{float cr=step(.93,abs(sin(an*3.5+.6*sin(r*14.))))*step(r,.98);o=cr*.9;q=c;}gl_FragColor=vec4(q,o);`,
  river: `float x=w.x,z=v.y;float e=1.+.03*sin(x*1.3+uT*2.)+.02*sin(x*2.9-uT*3.);if(abs(z)>e||length(w/vec2(11.1,7.7))>1.)discard;float k=fract(x*.16-uT*.5+.12*sin(z*5.+x*.4)+z*z*.2),l=step(.93,fract(z*2.3+.3*sin(x*.5-uT*1.6)));vec3 q=mix(a,b,max(step(.88,k)*step(.3,fract(z*1.7+floor(x*.16-uT*.5)*.37)),l*step(.5,k)));q=mix(q,c,step(e-.1,abs(z)));gl_FragColor=vec4(q,1.);`,
  soup: `float r=length(v);if(r>1.)discard;float k=fract(an*.955/2.+r*1.6-uT*.18);vec3 q=mix(a,b,step(.7,k)*.7);for(int i=0;i<4;i++){float f=float(i);vec2 o=vec2(sin(f*2.4+floor(uT*.7+f*.25)*2.1),cos(f*3.7+floor(uT*.7+f*.25)*1.3))*.6;float u=fract(uT*.7+f*.25),m=length(v-o);q=mix(q,vec3(1.,.95,.75),step(abs(m-.17*u),.02)*step(u,.92));}q=mix(q,c,step(.93,r));gl_FragColor=vec4(q,1.);`,
  glow: `float r=length(v);if(r>1.)discard;float o=step(dt,.62*(1.-r))*uK;if(o<.5)discard;gl_FragColor=vec4(a,.75);`,
  shade: `float r=length(v*vec2(1.,1.15)+vec2(.05*sin(v.y*9.+uT*2.),0.));if(r>1.)discard;float o=step(dt,.8*(1.-r)+.1)*uK;if(o<.5)discard;gl_FragColor=vec4(c,.8);`,
  // furrows, and something coming up in them
  plot: `float r=length(v);if(r>1.)discard;float k=fract(v.y*2.4+.5),f=step(.5,k);vec3 q=a;float o=0.;if(r>.93){q=c;o=1.;}else if(r>.86){q=b;o=.9;}else if(abs(k-.5)<.07){q=c;o=.85;}else{vec2 s=vec2(fract(v.x*4.+floor(v.y*2.4+.5)*.5)-.5,k-.62);float l=min(length((s-vec2(.09,0.))*vec2(1.,2.)),length((s+vec2(.09,0.))*vec2(1.,2.)));if(l<.15){q=mix(a,b,step(dt,.3));o=1.;}else o=step(dt,.16)*.6;}if(o<.05)discard;gl_FragColor=vec4(q,o);`,
  steps: `float x=w.x+uT*2.7;float k=fract(x*.5);vec3 q=mix(a,b,step(.5,fract(floor(x*.5)*.5)));float o=.0;if(k<.07){q=c;o=1.;}else if(k<.2){q=vec3(1.);o=.35;}else o=step(.5,fract(floor(x*.5)*.5))*.35;gl_FragColor=vec4(q,o);`,
  hot: `float r=length(v)+.05*sin(an*5.+uT*1.3)+.03*sin(an*8.-uT*2.);if(r>1.)discard;float k=step(.5,fract((v.x+v.y)*3.));vec3 q=mix(a,b,k*.55);float u=fract(uT*.9),m=length(v-vec2(.25*sin(floor(uT*.9)*2.7),.25*cos(floor(uT*.9)*1.9)));q=mix(q,vec3(1.,.95,.7),step(abs(m-.22*u),.045));q=mix(q,c,step(.88,r));gl_FragColor=vec4(q,uK);`,
};
const ground = (k, art, x, z, sx, sz, cols, y = 0.014, ro = 0.45) => {
  const mat = flatM(k, ART[art]),
    m = new THREE.Mesh(art === 'river' || art === 'steps' ? SQ : DISC, mat);
  mat.uniforms.a.value.set(cols[0]);
  mat.uniforms.b.value.set(cols[1]);
  mat.uniforms.c.value.set(cols[2]);
  m.position.set(x, y, z);
  m.scale.set(sx, 1, sz);
  m.renderOrder = ro;
  m.frustumCulled = false;
  m.userData.keep = 1;
  return m;
};
// ---------------------------------------------------------------- things that stand up
const inks = {};
const mat = (c, o) => inks[c + JSON.stringify(o || 0)] || (inks[c + JSON.stringify(o || 0)] = ink(c, o));
const POST = {
  reeds(g, r, i, P) {
    // a mooring post, wound with rope, that somebody has hung a boot on
    g.add(
      part(cyl(r * 0.78, r * 0.95, 1.75, 12), mat(0xb5703a, { shade: 0x5e2a3a, gloss: 0.98 }), {
        p: [0, 0.85, 0],
        r: [0, 0, 0.05 * (i % 2 ? 1 : -1)],
      }),
    );
    g.add(part(cyl(r * 0.82, r * 0.8, 0.14, 12), mat(0xffe0a8, { shade: 0xc08a6a }), { p: [0, 1.76, 0], sh: false }));
    for (let j = 0; j < 3; j++) g.add(part(new THREE.TorusGeometry(r * 0.9, 0.075, 7, 20), mat(0xfff0cf, { shade: 0xb98a6a }), { p: [0, 0.75 + j * 0.15, 0], r: [PI / 2 + 0.08, 0, 0], sh: false })); // prettier-ignore
    if (i % 2) g.add(part(ball(0.16, 10, 8), mat(0xff6f4e), { p: [r * 0.95, 1.1, 0.1], s: [0.8, 1.4, 1] }));
    void P;
  },
  abbey(g, r, i, P) {
    // a pillar grown like a shell, broken off at the top. There is a candle on it
    const c = mat(0xffe3c0, { shade: 0xc06a7a, rim: 0xffffff, gloss: 0.97 });
    g.add(part(lathe([[r * 1.15, 0], [r * 0.95, 0.16], [r * 0.78, 0.3], [r * 0.7, 1.0], [r * 0.8, 1.55], [r * 1.05, 1.75], [r * 0.95, 1.9], [0, 1.85]], 14), c, {})); // prettier-ignore
    for (let j = 0; j < 7; j++) {
      const a = (j / 7) * TAU;
      g.add(
        part(cyl(0.05, 0.06, 1.2, 5), mat(0xa82f58), { p: [sin(a) * r * 0.76, 0.95, cos(a) * r * 0.76], sh: false, out: false }),
      );
    }
    g.add(part(cyl(0.1, 0.12, 0.32 + 0.1 * (i % 3), 8), mat(0xffffff), { p: [0.1, 2.0, 0], sh: false }), part(new THREE.ConeGeometry(0.08, 0.26, 6), mat(0xffc400, { glow: 1 }), { p: [0.1, 2.3 + 0.05 * (i % 3), 0], sh: false })); // prettier-ignore
    void P;
  },
  weir(g, r, i, P) {
    // a bobbin, stood on its end
    const w = mat(0xe8b48a, { shade: 0x8a4a6a, gloss: 0.96 }),
      t = mat(i % 2 ? 0xff5fa0 : 0x7de3ff, { shade: i % 2 ? 0x9a1f6a : 0x3a6ac0 });
    g.add(
      part(cyl(r * 1.05, r * 1.15, 0.2, 18), w, { p: [0, 0.1, 0] }),
      part(cyl(r * 1.05, r * 1.05, 0.2, 18), w, { p: [0, 1.6, 0] }),
    );
    g.add(
      part(
        lathe(
          [
            [0, 0.2],
            [r * 0.6, 0.2],
            [r * 0.95, 0.55],
            [r * 1.0, 0.85],
            [r * 0.95, 1.2],
            [r * 0.6, 1.5],
            [0, 1.5],
          ],
          18,
        ),
        t,
        {},
      ),
    );
    for (let j = 0; j < 4; j++) g.add(part(new THREE.TorusGeometry(r * (0.95 - abs(j - 1.5) * 0.06), 0.028, 5, 22), mat(0xffffff), { p: [0, 0.5 + j * 0.24, 0], r: [PI / 2 + 0.12, 0, 0], sh: false, out: false })); // prettier-ignore
    void P;
  },
  deep(g, r, i, P) {
    // a rock, and what lives on it with its light on
    const m = mat(0x2f8a9a, { shade: 0x0a3a56, rim: 0x9ff0ff, gloss: 0.97 }),
      k = ball(1, 12, 8);
    g.add(part(k, m, { p: [0, 0.55, 0], s: [r, 0.95, r * 0.95], r: [0, i, 0.12] }), part(k, m, { p: [r * 0.28, 1.15, -0.1], s: [r * 0.62, 0.7, r * 0.6], r: [0.2, i * 2, -0.2] })); // prettier-ignore
    for (let j = 0; j < 4; j++) {
      const a = j * 1.7 + i;
      g.add(part(lathe([[0.16, 0], [0.12, 0.12], [0.07, 0.2], [0, 0.2]], 8), mat(0xffe0b0, { shade: 0xb06a6a }), { p: [sin(a) * r * 0.8, 0.55 + 0.25 * j, cos(a) * r * 0.75], r: [cos(a) * 1.1, 0, -sin(a) * 1.1], sh: false })); // prettier-ignore
    }
    g.add(part(ball(0.13, 10, 8), mat(0xffc93d, { glow: 1, rim: 0xffffff }), { p: [r * 0.3, 2.0, 0], sh: false }), part(cyl(0.02, 0.03, 0.3, 5), mat(0x072236), { p: [r * 0.3, 1.82, 0], sh: false })); // prettier-ignore
    void P;
  },
};
const JAR = {
  pot(g) {
    g.add(part(lathe([[0, 0], [0.42, 0.03], [0.62, 0.3], [0.6, 0.62], [0.7, 0.72], [0.66, 0.78], [0.54, 0.74], [0, 0.7]], 18), mat(0x3b57b0, { shade: 0x1d2a6b, gloss: 0.93 }), {})); // prettier-ignore
    g.add(part(cyl(0.54, 0.54, 0.04, 18), mat(0xffa02e, { glow: 0.9 }), { p: [0, 0.74, 0], sh: false, out: false }));
    [-1, 1].forEach((k) => g.add(part(new THREE.TorusGeometry(0.13, 0.04, 6, 12), mat(0x3b57b0, { shade: 0x1d2a6b }), { p: [0.68 * k, 0.55, 0], r: [0, PI / 2, 0] }))); // prettier-ignore
  },
  lamp(g) {
    g.add(part(lathe([[0, 0], [0.34, 0.02], [0.48, 0.25], [0.5, 0.6], [0.34, 0.9], [0.3, 1.02], [0, 1.02]], 18), mat(0xffd76a, { shade: 0xff8a3c, glow: 0.65, rim: 0xffffff, gloss: 0.88 }), {})); // prettier-ignore
    g.add(part(cyl(0.34, 0.31, 0.14, 14), mat(0xff4f6b, { shade: 0x9a1a4a }), { p: [0, 1.08, 0] }), part(new THREE.TorusGeometry(0.47, 0.03, 5, 18), mat(0xffffff), { p: [0, 0.42, 0], r: [PI / 2, 0, 0], sh: false, out: false })); // prettier-ignore
  },
  spool(g) {
    const w = mat(0xe8b48a, { shade: 0x8a4a6a });
    g.add(part(cyl(0.52, 0.56, 0.13, 16), w, { p: [0, 0.07, 0] }), part(cyl(0.52, 0.52, 0.13, 16), w, { p: [0, 0.98, 0] }), part(lathe([[0, 0.13], [0.34, 0.13], [0.5, 0.5], [0.34, 0.92], [0, 0.92]], 16), mat(0xff4f8b, { shade: 0x8c1a7c }), {})); // prettier-ignore
    for (let j = 0; j < 3; j++) g.add(part(new THREE.TorusGeometry(0.46 - abs(j - 1) * 0.05, 0.022, 5, 18), mat(0xffd0e4), { p: [0, 0.35 + j * 0.17, 0], r: [PI / 2 + 0.15, 0, 0], sh: false, out: false })); // prettier-ignore
  },
  sheaf(g) {
    const m = mat(0xffc93d, { shade: 0xc06a2a }),
      q = mat(0xffe28a, { shade: 0xd08a3a });
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        r = 0.3 * Math.sqrt(i / 13);
      g.add(part(new THREE.ConeGeometry(0.1, 1.75, 5), i % 3 ? m : q, { p: [sin(a) * r * 1.5, 0.88, cos(a) * r * 1.5], r: [cos(a) * r * 0.75, 0, -sin(a) * r * 0.75], sh: i < 3 })); // prettier-ignore
    }
    g.add(
      part(new THREE.TorusGeometry(0.31, 0.07, 6, 16), mat(0xff5a4a, { shade: 0x9a1a4a }), {
        p: [0, 0.78, 0],
        r: [PI / 2, 0, 0],
        sh: false,
      }),
    );
  },
};
const bellG = (g, n) => {
  // a frame on three legs, and something to hit
  const w = mat(0xa82f58, { shade: 0x4a1238 }),
    b = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    g.add(part(cyl(0.05, 0.07, 2.3, 6), w, { p: [sin(a) * 0.42, 1.1, cos(a) * 0.42], r: [-cos(a) * 0.36, 0, sin(a) * 0.36] }));
  }
  const k = 1.1 - n * 0.1;
  b.position.y = 1.85;
  b.add(part(lathe([[0, 0.02], [0.12 * k, 0], [0.24 * k, -0.12], [0.3 * k, -0.5], [0.48 * k, -0.82], [0.5 * k, -0.9], [0.42 * k, -0.9], [0, -0.75]], 18), mat(0xffb73d, { shade: 0x9a3a2a, rim: 0xfff0c0, gloss: 0.91 }), {})); // prettier-ignore
  b.add(part(ball(0.11, 10, 8), mat(0xff3b5c), { p: [0, -0.95 * k, 0], sh: false }));
  g.add(b);
  g.userData.b = b;
};
const grassG = (g, r) => {
  // tall enough to stand in, and it never hides a mark: it is drawn on the far side of you, and thin
  const N = Math.round(26 * (r / 1.7)),
    m = [mat(0x12a88f, { shade: 0x0a5a5a }), mat(0x0f8f7a, { shade: 0x0a4a50 }), mat(0x5fcf8a, { shade: 0x1a7a5a })];
  g.userData.L = [];
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996,
      q = Math.sqrt((i + 0.6) / N) * r * 0.94,
      h = 1.15 + 0.5 * abs(sin(i * 7.3)),
      s = part(bladeGeo(h, 0.07, 0.3), m[i % 3], { p: [sin(a) * q, 0, cos(a) * q], r: [0, a + 1.2, 0], sh: i % 4 === 0 });
    s.userData.q = q;
    g.add(s);
    g.userData.L.push(s);
  }
};

// ================================================================ the page's one object for all of that
export class Ground {
  // c: scene, fx, world, sim(), rig(e), cam, still()
  constructor(c) {
    this.c = c;
    this.L = [];
    this.puds = [];
    this.g = null;
  }
  wipe() {
    if (this.g) {
      this.L.forEach((o) => this.drop(o));
      this.c.scene.remove(this.g);
      this.g.traverse((o) => o.geometry && !o.userData.keep && o.geometry.dispose && o.geometry.dispose());
    }
    this.g = null;
    this.L = [];
    this.puds.forEach((m) => this.c.scene.remove(m));
    this.puds = [];
    (this.pl || []).forEach((m) => this.c.scene.remove(m));
    this.pl = [];
  }
  build(S) {
    this.wipe();
    const g = (this.g = new THREE.Group()),
      id = this.c.world.id,
      P = this.c.world.P || PAL[id] || PAL.reeds;
    this.c.scene.add(g);
    this.P = P;
    this.id = id;
    S.wst.forEach((q) => this.add(q));
  }
  add(q) {
    const { g, P, id } = this;
    {
      const o = { q, g: null, t: 0, k: 1 };
      if (q.k === 'pool')
        g.add((o.f = ground('pool', 'pool', q.x, q.z, q.r, q.r, [id === 'deep' ? 0x2fb0c8 : 0x4fc8dc, 0xc8fff4, P.edge], 0.013 + q.i * 0.0004))); // prettier-ignore
      else if (q.k === 'high')
        g.add(
          (o.f = ground(
            'high',
            'high',
            q.x,
            q.z,
            q.r,
            q.r,
            [mixc(P.floor, 0xffffff, id === 'deep' ? 0.22 : 0.5), P.line, mixc(P.edge, P.sh, 0.4)],
            0.012,
          )),
        );
      else if (q.k === 'vent') g.add((o.f = ground('vent', 'vent', q.x, q.z, q.r, q.r, [P.floor, 0xff7a5a, 0x04121f], 0.013)));
      else if (q.k === 'river')
        g.add((o.f = ground('river', 'river', 0, (q.z0 + q.z1) / 2, 11.4, (q.z1 - q.z0) / 2, [0x4a7cf0, 0xd8ecff, P.edge], 0.013))); // prettier-ignore
      else {
        const b = (o.g = new THREE.Group());
        b.position.set(q.x, 0, q.z);
        if (q.k === 'post') (POST[id] || POST.reeds)(b, q.r, q.i, P);
        if (q.k === 'jar') JAR[q.w](b);
        if (q.k === 'bell') bellG(b, q.n);
        if (q.k === 'grass') {
          grassG(b, q.r);
          g.add((o.f = ground('gr' + (id === 'deep'), 'shade', q.x, q.z, q.r * 1.02, q.r * 1.02, [0, 0, 0x0f8f7a], 0.012)));
        }
        b.traverse((m) => (m.frustumCulled = false));
        this.c.scene.add(b);
        o.bt = { g: b, solid: 0 };
        batch(o.bt);
        o.own = b;
      }
      this.L.push(o);
    }
  }
  drop(o) {
    if (o.bt) unbatch(o.bt);
    if (o.own) {
      this.c.scene.remove(o.own);
      o.own.traverse((m) => m.geometry && m.geometry.dispose());
    }
    if (o.f) this.g.remove(o.f);
    o.bt = o.own = o.f = null;
  }
  draw(dt, S, t, face) {
    for (const o of this.L) if (o.own) o.own.visible = !face || o.q.z < face.z + 0.4 || abs(o.q.x - face.x) > 6;
    if (!this.g && (S.wst.length || S.wpud.length || S.wplots.length)) this.build(S);
    if (!this.g) return;
    const { fx } = this.c,
      p = S.p;
    // whatever has turned up since
    for (const q of S.wst) if (q.own && !q.seen0) ((q.seen0 = 1), this.L.some((o) => o.q === q) || this.add(q));
    this.plots(S);
    for (const o of this.L) {
      const q = o.q;
      if (q.gone && (o.own || o.f)) {
        this.drop(o);
        continue;
      }
      if (q.k === 'grass' && o.own) {
        // it leans out of the way of whoever is in it
        for (const s of o.own.userData.L) {
          const x = q.x + s.position.x,
            z = q.z + s.position.z,
            d = max(0.2, Math.hypot(x - p.x, z - p.z)),
            w = max(0, 1 - d / 1.2) * 0.9,
            on = s.userData.q < q.r;
          s.visible = on;
          if (!on) continue;
          s.rotation.x = damp(s.rotation.x, ((z - p.z) / d) * w + 0.09 * sin(t * 2 + x), 12, dt);
          s.rotation.z = damp(s.rotation.z, -((x - p.x) / d) * w + 0.07 * sin(t * 1.6 + z), 12, dt);
        }
        if (o.f) o.f.scale.set(q.r, 1, q.r);
      }
      if (q.k === 'bell' && o.own) {
        o.sw = (o.sw || 0) * Math.exp(-2.2 * dt);
        o.own.userData.b.rotation.z = o.sw * sin(t * 9);
      }
      if (q.k === 'jar' && o.own && random() < 0.1) {
        if (q.w === 'pot')
          fx.p(q.x + (random() - 0.5) * 0.6, 0.9, q.z + (random() - 0.5) * 0.5, 0, 1.5, 0, 0xffffff, 0.16, 0.7, -0.6);
        if (q.w === 'lamp')
          fx.p(q.x + (random() - 0.5) * 0.6, 0.6 + random() * 0.5, q.z + 0.3, 0, 0.9, 0, 0xffe07a, 0.07, 0.6, -0.4);
      }
      if (q.k === 'vent') {
        const u = (q.t + q.ph) % 5.2;
        if (u > 4.2 && random() < 0.5)
          fx.p(q.x + (random() - 0.5) * 1.2, 0.1, q.z + (random() - 0.5) * 1.2, 0, 2, 0, 0xffc9a0, 0.12, 0.6, -1);
      }
    }
    // hot soup, where it landed
    const L = S.wpud;
    while (this.puds.length < L.length) {
      const m = ground('hot', 'hot', 0, 0, 1, 1, [0xff8a2e, 0xff4a2a, 0x7a1030], 0.03, 1.4);
      this.c.scene.add(m);
      this.puds.push(m);
    }
    this.puds.forEach((m, i) => {
      const q = L[i];
      m.visible = !!q;
      if (!q) return;
      const u = min(1, q.t * 6, (q.T - q.t) * 2);
      m.position.set(q.x, 0.03 + i * 0.0006, q.z);
      m.scale.set(q.r * u, 1, q.r * u);
      if (random() < 0.12)
        fx.p(q.x + (random() - 0.5) * q.r, 0.1, q.z + (random() - 0.5) * q.r, 0, 1.4, 0, 0xffffff, 0.12, 0.6, -0.6);
    });
  }
  // ground of yours
  plots(S) {
    const L = S.wplots;
    this.pl = this.pl || [];
    while (this.pl.length < L.length) {
      const m = ground('plot', 'plot', 0, 0, 1, 1, [0x5fcf5a, 0xd8ffb0, 0x1f7a4a], 0.017, 0.55);
      this.c.scene.add(m);
      this.pl.push(m);
    }
    this.pl.forEach((m, i) => {
      const q = L[i];
      m.visible = !!q;
      if (!q) return;
      q.t0 = (q.t0 || 0) + 1 / 60;
      const u = min(1, q.t0 * 4);
      m.position.set(q.x, 0.017 + i * 0.0005, q.z);
      m.scale.set(q.r * u, 1, q.r * u);
    });
  }
  // something here has been hit
  event(v) {
    const { fx } = this.c,
      find = (i) => this.L.find((o) => o.q.i === i);
    if (v.k === 'wrung') {
      const o = find(v.i);
      if (o) o.sw = 0.7;
      fx.ring(v.x, v.z, 0.5, 5.4, 0.55, 0xffe9b8, 0.5, 0.3);
      fx.ring(v.x, v.z, 0.3, 3.4, 0.5, 0xffffff, 0.2, 1.2);
    }
  }
}

// ================================================================ set pieces: one maker each. It gives back f(dt, t, g, S) and, if it has any, ev(v)
// a light, drawn after whatever the dark has been drawn over
const flame = (col, r, h) => {
  const g = new THREE.Group();
  [
    [0x1c0a26, 1.28, 0],
    [col, 1, 0.02],
    [0xffffff, 0.5, 0.04],
  ].forEach(([k, q, z], i) => {
    const s = new THREE.Shape();
    s.moveTo(0, h * (0.5 + q * 0.6));
    s.quadraticCurveTo(r * 1.5 * q, h * 0.35, r * 0.75 * q, h * 0.02);
    s.quadraticCurveTo(0, -h * 0.16 * q, -r * 0.75 * q, h * 0.02);
    s.quadraticCurveTo(-r * 1.5 * q, h * 0.35, 0, h * (0.5 + q * 0.6));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 8), new THREE.MeshBasicMaterial({ color: k, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); // prettier-ignore
    m.position.z = z;
    m.renderOrder = 3.1 + i * 0.01;
    m.frustumCulled = false;
    g.add(m);
  });
  g.rotation.x = -0.5; // towards whoever is looking
  return g;
};
const STUFF = {};
const group = (c) => {
  const g = new THREE.Group();
  c.scene.add(g);
  return g;
};
const chair = (g, x, z, a, col, s = 1) => {
  const q = new THREE.Group(),
    m = mat(col, { shade: mixc(col, 0x2a0a30, 0.55) });
  q.position.set(x, 0, z);
  q.rotation.y = a;
  q.scale.setScalar(s);
  q.add(part(new THREE.BoxGeometry(0.9, 0.12, 0.85), m, { p: [0, 0.75, 0] }), part(new THREE.BoxGeometry(0.9, 1.1, 0.1), m, { p: [0, 1.35, -0.4], r: [-0.08, 0, 0] })); // prettier-ignore
  for (const e of [-0.36, 0.36]) for (const f of [-0.34, 0.34]) q.add(part(cyl(0.045, 0.05, 0.75, 6), m, { p: [e, 0.37, f] }));
  g.add(q);
  return q;
};
STUFF.ferry = (c, S, G0) => {
  const g = group(c),
    she = RIGS.ferry(c.scene),
    o = { k: 'ferry', x: 5.9, z: -0.2, a: -PI / 2 + 0.5, st: 'idle', t: 0, spawnT: 0, flash: 0, y: -0.15, d: { r: 0.6 } },
    wood = mat(0xd98a4a, { shade: 0x7a3040 }),
    // the raft itself: logs, and a rail at the back
    A = LAND.p_ferry;
  for (const k of [-1, 1]) {
    g.add(part(cyl(0.17, 0.2, 1.1, 9), wood, { p: [k * (A.x - 0.3), 0.4, -A.z + 0.2] }));
    g.add(part(ball(0.2, 10, 8), mat(0xff5a4a), { p: [k * (A.x - 0.3), 1.0, -A.z + 0.2] }));
  }
  // what goes past
  const by = Array.from({ length: 9 }, (_, i) => {
    const q = new THREE.Group(),
      far = i % 3 === 0;
    for (let j = 0; j < 4; j++) q.add(part(bladeGeo(1.8 + 0.6 * sin(j * 4 + i), 0.12, 0.25), mat(j % 2 ? 0x12a88f : 0x0f8f7a, { shade: 0x0a5a5a }), { p: [(j - 1.5) * 0.35, -0.9, 0.2 * sin(j * 5)], r: [0, j, 0] })); // prettier-ignore
    q.position.set(0, 0, far ? 5.6 + (i % 2) : -5.4 - (i % 4) * 0.8);
    q.userData.x = -14 + i * 3.6;
    g.add(q);
    return q;
  });
  const wake = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(
      SQ,
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }),
    );
    m.renderOrder = 0.35;
    g.add(m);
    m.userData.i = i;
    return m;
  });
  g.traverse((m) => (m.frustumCulled = false));
  return {
    f(dt, t, q) {
      const v = q.done ? 0 : q.t < 2 ? q.t / 2 : q.t > q.T - 3 ? max(0.1, (q.T - q.t) / 3) : 1;
      by.forEach((b) => {
        b.userData.x -= v * 3.4 * dt;
        if (b.userData.x < -17) b.userData.x += 33;
        b.position.x = b.userData.x;
      });
      wake.forEach((m, i) => {
        const u = (t * 0.7 * v + i / 3) % 1;
        m.position.set(-A.x - 0.6 - u * 6, -0.66, (i - 1) * 1.5);
        m.scale.set(0.7 + u, 1, 0.05 + 0.03 * i);
        m.material.opacity = 0.75 * (1 - u) * v;
      });
      c.world.g.rotation.z = c.still() ? 0 : -(q.lean || 0) * 0.02;
      o.t += dt;
      she.update(o, dt, GLINT);
    },
    end() {
      c.world.g.rotation.z = 0;
      she.dispose();
      c.scene.remove(g);
    },
  };
};
STUFF.wind = (c) => {
  const g = group(c);
  let gust = 0,
    dir = 0;
  return {
    f(dt) {
      gust = max(0, gust - dt * 0.9);
      for (let i = 0; i < 2; i++)
        if (random() < 0.35 + gust) {
          const x = -13 * sin(dir) + (random() - 0.5) * 18 * cos(dir),
            z = -9 * cos(dir) - (random() - 0.5) * 12 * sin(dir),
            v = 14 + 16 * gust;
          c.fx.p(x, 0.4 + random() * 2.4, z, sin(dir) * v, 0.6, cos(dir) * v, random() < 0.3 ? 0xffc93d : random() < 0.5 ? 0x12a88f : 0xffffff, 0.09, 1.1, 0.5); // prettier-ignore
        }
    },
    ev(v) {
      if (v.k === 'wgust') {
        dir = v.a;
        gust = 1;
      }
    },
    end: () => c.scene.remove(g),
  };
};
STUFF.soup = (c) => {
  const g = group(c),
    H = LAND.p_pot.hole,
    P = c.world.P,
    iron = mat(0x3b57b0, { shade: 0x1a2260, rim: 0xa8c0ff, gloss: 0.93 });
  const rim = part(new THREE.TorusGeometry(1, 0.13, 10, 44), iron, { r: [PI / 2, 0, 0] });
  rim.scale.set(H[0] * 1.02, H[1] * 1.02, 1.4);
  rim.position.y = 0.06;
  g.add(rim);
  const top = ground('soup', 'soup', 0, 0, H[0] * 0.98, H[1] * 0.98, [0xff9a3c, 0xffd06a, 0x8a2030], -0.02, 0.26);
  g.add(top);
  for (const k of [-1, 1])
    g.add(part(new THREE.TorusGeometry(0.3, 0.08, 8, 16), iron, { p: [k * (H[0] + 0.32), 0.12, 0], r: [PI / 2, 0, 0] }));
  // the spoon goes round by itself
  const sp = part(cyl(0.07, 0.09, 3.2, 8), mat(0xe8b070, { shade: 0x8a4040 }), {});
  g.add(sp);
  g.traverse((m) => (m.frustumCulled = false));
  void P;
  let bob = 0;
  return {
    f(dt, t) {
      bob = damp(bob, 0, 4, dt);
      const a = t * 1.1;
      sp.position.set(sin(a) * H[0] * 0.55, 0.9, cos(a) * H[1] * 0.55);
      sp.rotation.set(cos(a) * -0.5, 0, sin(a) * 0.5);
      rim.position.y = 0.06 + 0.12 * bob * abs(sin(t * 20));
      if (random() < 0.6)
        c.fx.p((random() - 0.5) * H[0] * 1.5, 0.1, (random() - 0.5) * H[1] * 1.4, 0, 2.2, 0, 0xffffff, 0.24, 0.9, -0.8);
    },
    ev(v) {
      if (v.k === 'splash') {
        bob = 1;
        for (let i = 0; i < 3; i++)
          c.fx.burst(v.x * 0.5, 0.2, v.z * 0.5, 9, 0, TAU, 4, i ? 0xffb03c : 0xffffff, { up: 9, s: 0.16, T: 0.8 });
        c.fx.ring(0, 0, 1.2, 3.2, 0.4, 0xffc070, 0.4);
        c.play('wsplash');
      }
      if (v.k === 'wboil') {
        bob = 1.4;
        c.fx.burst(0, 0.3, 0, 26, 0, TAU, 5, 0xffa03c, { up: 7, s: 0.15 });
        c.play('boom');
      }
    },
    end: () => c.scene.remove(g),
  };
};
STUFF.vespers = (c, S) => {
  const g = group(c),
    fl = flame(0x4fd0ff, 0.42, 1.25),
    halo = ground('glowb', 'glow', 0, 0, 2.6, 2.6, [0x4fd0ff, 0, 0], 0.02, 1.2);
  g.add(fl, halo);
  fl.frustumCulled = false;
  return {
    f(dt, t, q, S0) {
      const b = S0.wst.find((o) => o.k === 'bell' && o.n === q.on);
      fl.visible = halo.visible = !!b && !!q.open;
      if (!b) return;
      fl.position.set(damp(fl.position.x, b.x, 12, dt), 2.35 + 0.1 * sin(t * 6), damp(fl.position.z, b.z, 12, dt));
      fl.scale.set(1 + 0.15 * sin(t * 13), 1 + 0.25 * sin(t * 9), 1);
      halo.position.set(b.x, 0.02, b.z);
      halo.scale.setScalar(2.5 + 0.25 * sin(t * 5));
      halo.scale.y = 1;
      if (random() < 0.5) c.fx.p(b.x + (random() - 0.5) * 0.5, 2.6, b.z, 0, 2, 0, 0x7de3ff, 0.11, 0.5, -1);
    },
    ev(v) {
      if (v.k === 'wright') {
        c.play('wbell', { n: v.n });
        c.float(`${v.i}`, c.sim().p.x, c.sim().p.z, 'good');
      }
      if (v.k === 'wsour') {
        c.play('gong');
        c.float('not that one', v.x, v.z, 'dim');
      }
    },
    end: () => c.scene.remove(g),
  };
};
STUFF.mirror = (c) => {
  const q = new Squid(c.scene, {
      c: { skin: 0xff6aa8, deep: 0x9a1f7a, tip: 0xfff0f8, cloth: 0x3a2fb0, eye: 0xffffff },
      rim: 0xffd8ec,
    }),
    o = {};
  q.setBlade(c.you().bl || 'drowned');
  // the seam down the middle of the floor, that neither of you can see past
  return {
    f(dt, t, G0, S) {
      const p = S.p,
        w = G0.w;
      if (q.bl !== p.blade) q.setBlade(p.blade);
      Object.assign(o, {
        x: w.x,
        z: w.z,
        a: w.a,
        st: p.st === 'dead' ? 'dead' : p.st === 'eat' ? 'free' : p.st,
        t: p.t,
        combo: p.combo,
        c: p.c,
        y: p.y || 0,
        flash: w.inv > 0.85 ? 0.6 : 0,
        low: 0,
      });
      q.vis(!(w.inv > 0.3 && w.inv < 0.85 && Math.floor(t * 22) % 2 && !c.still()));
      q.update(o, dt);
      if (random() < 0.25)
        c.fx.p((random() - 0.5) * 0.3, random() * 2.4, (random() - 0.5) * 13, 0, 0.6, 0, 0xffb8dc, 0.06, 0.8, -0.3);
    },
    ev(v) {
      if (v.k === 'wtwincut')
        c.fx.slash(v.x, 1.0, v.z, v.a, v.c.r, min(v.c.a, 5), v.c.flip ? -1 : 1, 0xff9ad0, { w: 0.9, T: 0.24 });
      if (v.k === 'wtwin') {
        c.play('hurt');
        c.fx.burst(v.x, 1, v.z, 12, 0, TAU, 6, 0xff6aa8, { spl: 1, s: 0.12 });
        c.float('that was you as well', v.x, v.z, 'dim');
      }
      if (v.k === 'wtwinparry') {
        c.fx.star(v.x, 1.2, v.z, 1.1, 0xffc400, 0, 0, c.cam);
        c.float('both of you', v.x, v.z, 'good');
      }
    },
    end: () => q.dispose(),
  };
};
STUFF.pairs = (c) => {
  const st = new Strands(6, 12, 5, mat(0xff5fa0, { shade: 0x9a1f6a }), { sh: false }),
    kn = Array.from({ length: 6 }, () => {
      const g = new THREE.Group();
      g.add(part(new THREE.TorusGeometry(0.3, 0.09, 8, 18), mat(0xff5fa0, { shade: 0x9a1f6a }), { p: [0, 0.2, 0], r: [PI / 2 - 0.3, 0, 0] }), part(new THREE.TorusGeometry(0.2, 0.07, 8, 16), mat(0xffc0dc, { shade: 0xb04a8a }), { p: [0.05, 0.36, 0], r: [0.7, 0.6, 0] })); // prettier-ignore
      c.scene.add(g);
      return g;
    });
  c.scene.add(st.mesh);
  return {
    f(dt, t, G0, S) {
      let n = 0;
      const by = {};
      for (const e of S.enemies) if (e.st !== 'dead' && e.pair != null) (by[e.pair] = by[e.pair] || []).push(e);
      const dn = G0.dn || [];
      kn.forEach((k, i) => {
        const q = dn[i];
        k.visible = !!q;
        if (!q) return;
        // it winds itself up again
        const u = q.t / 4.5;
        k.position.set(q.x, 0.05 + 0.1 * u * abs(sin(t * (4 + 20 * u))), q.z);
        k.rotation.y = t * (1 + 9 * u * u);
        k.scale.setScalar(1 + 0.4 * u);
        (by[q.p] = by[q.p] || []).push({ x: q.x, z: q.z, low: 1 });
      });
      for (const k in by) {
        const [a, b] = by[k];
        if (!b || n > 5) continue;
        _a.set(a.x, a.low ? 0.3 : 1.1, a.z);
        _b.set(b.x, b.low ? 0.3 : 1.1, b.z);
        _c.lerpVectors(_a, _b, 0.5).y -= 0.55 - 0.1 * sin(t * 5 + n);
        _c.y = max(0.1, _c.y);
        st.bez(n++, _a, _c, _c, _b, 0.035, 0.035);
      }
      for (; n < 6; n++) st.bez(n, _a.set(0, -9, 0), _a, _a, _a, 0.001, 0.001);
      st.done();
    },
    ev(v) {
      if (v.k === 'wtogether') {
        const a = Math.atan2(v.x1 - v.x, v.z1 - v.z);
        c.fx.pierce(v.x, 0.8, v.z, a, max(1, Math.hypot(v.x1 - v.x, v.z1 - v.z)), 0xff9ad0, 0.4, 0.4);
        c.play('ward');
        c.float('together', v.x, v.z, 'good');
      }
    },
    end() {
      c.scene.remove(st.mesh);
      st.geo.dispose();
      kn.forEach((k) => c.scene.remove(k));
    },
  };
};
STUFF.chains = (c, S, G0) => {
  const g = group(c),
    iron = mat(0x7a94c8, { shade: 0x2a3a78, rim: 0xe0f0ff, gloss: 0.92 }),
    // it, underneath
    big = ground('big', 'shade', 0, 0, 5.4, 2.7, [0, 0, 0x04121f], 0.016, 0.5),
    ps = G0.ch.map((q, i) => {
      const p = new THREE.Group();
      p.position.set(q.x, 0, q.z);
      p.add(part(new THREE.TorusGeometry(0.42, 0.13, 9, 20), iron, { p: [0, 0.38, 0], r: [0, i, 0] }), part(cyl(0.5, 0.62, 0.22, 12), mat(0x2f8a9a, { shade: 0x0a3a56 }), { p: [0, 0.08, 0] })); // prettier-ignore
      const L = [];
      for (let j = 0; j < 7; j++) {
        const a = Math.atan2(-q.x, -q.z),
          d = 0.7 + j * 0.42,
          k = part(new THREE.TorusGeometry(0.2, 0.065, 7, 12), iron, { p: [sin(a) * d, 0.12, cos(a) * d], r: [j % 2 ? PI / 2 : 0.25, a + PI / 2, 0], s: [1.25, 1, 1], sh: j < 4 }); // prettier-ignore
        p.add(k);
        L.push(k);
      }
      p.userData.L = L;
      g.add(p);
      return p;
    }),
    // two rows of teeth, that come up through the floor
    jaw = new THREE.Group(),
    N = 11;
  g.add(big, jaw);
  const T = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU,
      q = part(new THREE.ConeGeometry(0.42, 1.9, 6).translate(0, 0.6, 0), mat(0xfff4dc, { shade: 0xc98aa0 }), {
        p: [sin(a) * 2.5, 0, cos(a) * 2.5],
      });
    q.rotation.set(cos(a) * -0.35, 0, sin(a) * 0.35);
    jaw.add(q);
    T.push(q);
  }
  jaw.visible = false;
  g.traverse((m) => (m.frustumCulled = false));
  let bt = 9,
    x = 0,
    z = 0;
  return {
    f(dt, t, q, S0) {
      const b = q.bite,
        p = S0.p;
      x = damp(x, b ? b.x : p.x * 0.6 + 3 * sin(t * 0.7), b ? 4 : 1.1, dt);
      z = damp(z, b ? b.z : p.z * 0.6 + 2 * cos(t * 0.6), b ? 4 : 1.1, dt);
      const u = b ? b.t / b.T : 0;
      big.position.set(x, 0.016, z);
      big.rotation.y = 0.5 * sin(t * 0.4);
      big.scale.set(5.4 - 2.4 * u, 1, 2.7 - 0.2 * u);
      bt += dt;
      jaw.visible = bt < 0.6;
      if (jaw.visible) {
        const k = bt < 0.08 ? bt / 0.08 : 1 - clamp((bt - 0.2) / 0.4, 0, 1);
        jaw.position.y = -2.1 + 2.0 * k;
        T.forEach((o, i) => {
          const a = (i / N) * TAU,
            r = lerp(2.5, 1.2, k);
          o.position.set(sin(a) * r, 0, cos(a) * r);
        });
      }
      ps.forEach((o, i) => {
        const h = q.ch[i].hp;
        o.userData.L.forEach((l, j) => (l.visible = h > 1 ? true : h > 0 ? j % 3 !== 2 : j < 2));
        o.position.y = h > 0 ? 0.05 * abs(sin(t * 3 + i)) * (b ? 1 : 0) : -0.18;
        o.rotation.z = h > 0 ? 0 : 0.35;
      });
    },
    ev(v) {
      if (v.k === 'wbite') {
        bt = 0;
        jaw.position.set(v.x, -2, v.z);
        c.play('bite');
        c.play('boom');
        c.sh(0.6);
        c.fx.burst(v.x, 0.2, v.z, 30, 0, TAU, 7, 0x5fd0e0, { up: 10, s: 0.18, T: 0.8 });
      }
      if (v.k === 'wchain') {
        c.play('break');
        c.fx.burst(v.x, 0.6, v.z, 16, 0, TAU, 8, 0xd0e0ff, { up: 7, s: 0.12 });
        c.fx.star(v.x, 0.9, v.z, 1.3, 0xffc400, 0.4, 1, c.cam);
        c.float(v.hp ? 'nearly' : 'that one is through', v.x, v.z, 'good');
      }
      if (v.k === 'wrise') c.play('red');
    },
    end: () => c.scene.remove(g),
  };
};
STUFF.wicks = (c, S, G0) => {
  const g = group(c),
    L = G0.L.map((q) => {
      const o = new THREE.Group();
      o.position.set(q.x, 0, q.z);
      o.add(part(lathe([[0.42, 0], [0.4, 0.1], [0.12, 0.22], [0.09, 1.15], [0.34, 1.3], [0.38, 1.42], [0, 1.36]], 14), mat(0xe8b070, { shade: 0x8a4040, gloss: 0.94 }), {})); // prettier-ignore
      const f = part(new THREE.ConeGeometry(0.24, 0.85, 8).translate(0, 0.42, 0), mat(0xffd24a, { glow: 1, rim: 0xffffff }), {
          p: [0, 1.42, 0],
          sh: false,
        }),
        s = part(ball(0.09, 8, 6), mat(0x3a2a5a), { p: [0, 1.5, 0], sh: false }),
        h = ground('glowl' + q.x.toFixed(0), 'glow', q.x, q.z, 3.6, 3.6, [0xffd98a, 0, 0], 0.02, 0.6);
      f.position.set(0, 1.45, 0);
      o.add(f, s);
      g.add(o, h);
      return { f, s, h, u: q.on ? 1 : 0 };
    });
  g.traverse((m) => (m.frustumCulled = false));
  let dark = 0;
  return {
    f(dt, t, q) {
      q.L.forEach((l, i) => {
        const o = L[i],
          on = l.on > 0,
          low = l.on < 2.5;
        o.u = damp(o.u, on ? (low ? 0.45 + 0.2 * sin(t * 17) : 1) : 0, 10, dt);
        o.f.visible = o.u > 0.03;
        o.s.visible = !o.f.visible;
        o.f.scale.set(o.u * (1 + 0.1 * sin(t * 15 + i)), o.u * (1 + 0.18 * sin(t * 11 + i * 2)), o.u);
        o.h.visible = o.u > 0.05;
        o.h.material.uniforms.uK.value = 1;
        o.h.scale.set(3.7 * o.u, 1, 3.7 * o.u);
        if (!on && random() < 0.1) c.fx.p(l.x, 1.6, l.z, 0.2, 1.2, 0, 0x8a9ac8, 0.12, 1, -0.5);
      });
      // the fewer there are, the closer the dark comes
      dark = damp(dark, q.open ? 1 - (q.lit ?? 2) / 4 : 0, 3, dt);
      c.dim(dark);
    },
    ev(v) {
      if (v.k === 'wlit') {
        c.play('shot');
        c.fx.burst(v.x, 1.5, v.z, 14, 0, TAU, 4, 0xffd24a, { up: 6, s: 0.13 });
      }
      if (v.k === 'wout') {
        c.play('empty');
        c.float('out', v.x, v.z, 'dim');
      }
      if (v.k === 'wnibble') c.float('something had a bit of you', v.x, v.z, 'dim');
    },
    end() {
      c.dim(0);
      c.scene.remove(g);
    },
  };
};
STUFF.flight = (c) => {
  const g = group(c),
    A = LAND.p_flight,
    P = c.world.P,
    st = ground('steps', 'steps', 0, 0, A.x - 0.12, A.z - 0.12, [P.floor, P.line, P.edge], 0.013, 0.42);
  g.add(st);
  // a door at the top of it, with somebody's coat on the hook
  const w = mat(0xc21d3a, { shade: 0x5e1030 }),
    d = new THREE.Group();
  d.position.set(A.x + 0.4, 0, 0);
  for (const k of [-1, 1]) d.add(part(new THREE.BoxGeometry(0.4, 4.2, 0.4), w, { p: [0, 2.0, k * 2.1] }));
  d.add(part(new THREE.BoxGeometry(0.46, 0.5, 5.0), w, { p: [0, 4.2, 0] }), part(ball(0.35, 14, 10), mat(0xffc93d, { glow: 1 }), { p: [-0.2, 3.5, 0], sh: false })); // prettier-ignore
  g.add(d);
  g.traverse((m) => (m.frustumCulled = false));
  return { f() {}, end: () => c.scene.remove(g) };
};
STUFF.seats = (c, S, G0, run) => {
  const g = group(c),
    all = [...((run && run.eaten) || []).map((k) => [k, 0]), ...((run && run.spared) || []).map((k) => [k, 1])].filter(([k]) => MASTERS[k] && RIGS[k]).slice(-4), // prettier-ignore
    A = [],
    col = [0xc21d3a, 0x3a2f8a, 0x0f8f7a, 0xe07a2a];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 4.0,
      z = -6.0 - abs(i - 1.5) * -0.5,
      q = all[i];
    chair(g, x, z - 0.4, 0, col[i], 1.25);
    if (q && q[1]) {
      const r = RIGS[q[0]](c.scene);
      A.push({ r, o: { k: q[0], x: x + 0.1, z: z + 0.7, a: 0.15 * (1.5 - i), y: 0, st: 'kneel', t: 0, spawnT: 0, flash: 0, d: MASTERS[q[0]], ex: x + 1, ez: z, ea: 0 } }); // prettier-ignore
    }
  }
  g.traverse((m) => (m.frustumCulled = false));
  return {
    f(dt) {
      for (const a of A) {
        a.o.t += dt;
        a.r.update(a.o, dt, GLINT);
      }
    },
    ev(v) {
      if (v.k !== 'wlend') return;
      const w = INKCOL[v.who] ?? 0xffffff;
      c.fx.slash(v.x, 1.4, v.z, random() * TAU, 3, 2.6, 1, w, { w: 1.4, T: 0.35 });
      c.float(MASTERS[v.who].name, v.x, v.z, 'good');
      c.play('ally');
      c.sh(0.25);
    },
    end() {
      A.forEach((a) => a.r.dispose());
      c.scene.remove(g);
    },
  };
};
export const stage = (k, c, S, g, run) => (STUFF[k] ? STUFF[k](c, S, g, run) : null);
// what is standing about at a stop where nobody fights. Behind whoever it is, or beside them
export function errandProps(id) {
  const g = new THREE.Group(),
    wood = mat(0xc07a4a, { shade: 0x5e2a3a, gloss: 0.97 }),
    put = (geo, m, p, r, o = {}) => (g.add(part(geo, m, { p, ...(r ? { r } : {}), ...o })), g.children[g.children.length - 1]);
  if (id === 'cloak') {
    for (const k of [0, 1]) put(cyl(0.06, 0.08, 2.7, 8), wood, [2.5 + k * 3.4, 1.35, -1.2]);
    put(cyl(0.05, 0.05, 3.7, 8), wood, [4.2, 2.68, -1.2], [0, 0, PI / 2]);
    [0xff5a4a, 0x2f55d0, 0xffd23d, 0x8234e0, 0x37c6b0].forEach((c, i) => {
      const m = mat(c, { shade: mixc(c, 0x1a0a30, 0.55), side: THREE.DoubleSide }),
        x = 2.95 + i * 0.62;
      put(lathe([[0.08, 1.35], [0.26, 1.15], [0.24, 0.6], [0.4 + 0.05 * (i % 2), 0]], 12), m, [x, 1.05 - 0.12 * (i % 3), -1.2 + 0.05 * (i % 2)], [0, 0, 0.05 * (i % 2 ? 1 : -1)], { s: [1, 1, 0.55] }); // prettier-ignore
      put(new THREE.TorusGeometry(0.09, 0.02, 5, 10, PI * 1.4), mat(0x2a1330), [x, 2.55, -1.2], [0, 0, 0.4], { sh: false });
    });
    put(
      lathe(
        [
          [0, 0],
          [0.34, 0.02],
          [0.38, 0.85],
          [0.3, 0.85],
          [0, 0.1],
        ],
        14,
      ),
      mat(0xb0402c, { shade: 0x5e1030 }),
      [3.1, 0, 0.4],
    );
    [0.25, -0.1, -0.35].forEach((l, i) =>
      put(cyl(0.05, 0.05, 0.5, 6), mat([0x2a1330, 0xffc93d, 0xff5a7a][i]), [3.1 + l * 0.5, 1.15, 0.4], [0, 0, -l * 0.7]),
    );
  }
  if (id === 'loan') {
    put(
      lathe(
        [
          [0, 0],
          [0.4, 0.02],
          [0.14, 0.14],
          [0.11, 1.0],
          [0.2, 1.1],
          [0, 1.1],
        ],
        12,
      ),
      wood,
      [0.35, 0, 1.6],
    );
    put(new THREE.BoxGeometry(1.1, 0.08, 0.75), mat(0x9a1a4a, { shade: 0x4a0a2a }), [0.35, 1.2, 1.6], [0.45, 0.3, 0]);
    for (const k of [-1, 1]) put(new THREE.BoxGeometry(0.5, 0.09, 0.66), mat(0xfff4dc, { shade: 0xd0a0b0 }), [0.35 + 0.25 * k, 1.28, 1.6 - 0.07 * k], [0.45, 0.3, 0.1 * k], { sh: false }); // prettier-ignore
    for (let i = 0; i < 6; i++) put(cyl(0.16, 0.16, 0.06, 12), mat(i % 2 ? 0xffc93d : 0xe08a4a, { shade: 0x9a4a2a, gloss: 0.92 }), [3.6 + 0.04 * sin(i * 3), 0.05 + i * 0.065, 1.4], null, { sh: !i }); // prettier-ignore
  }
  if (id === 'seed') {
    put(
      lathe(
        [
          [0, 0],
          [0.36, 0],
          [0.5, 0.62],
          [0.58, 0.64],
          [0.58, 0.8],
          [0.46, 0.8],
          [0, 0.72],
        ],
        18,
      ),
      mat(0xe0703c, { shade: 0x8a2a3a, gloss: 0.95 }),
      [1.5, 0, 0.6],
    );
    put(cyl(0.45, 0.45, 0.04, 16), mat(0x3a1a2a), [1.5, 0.76, 0.6], null, { sh: false });
    put(bladeGeo(0.75, 0.05, 0.3), mat(0x5fcf5a, { shade: 0x1f7a4a }), [1.5, 0.76, 0.6]);
    for (const k of [-1, 1])
      put(
        bladeGeo(0.42, 0.16, 0.5),
        mat(k > 0 ? 0x9be04a : 0x5fcf5a, { shade: 0x1f7a4a }),
        [1.5, 1.25, 0.55],
        [0.2, k * 1.4, -k * 0.9],
      );
    put(ball(0.11, 12, 8), mat(0xff9ad0, { shade: 0xa8206e, gloss: 0.9 }), [1.5, 1.55, 0.4]);
    put(new THREE.BoxGeometry(0.5, 0.36, 0.02), mat(0xfff4dc, { shade: 0xd0a0b0 }), [1.72, 0.42, 1.16], [-0.12, 0.25, -0.1]);
    for (let i = 0; i < 3; i++) put(new THREE.BoxGeometry(0.34 - 0.08 * i, 0.03, 0.02), mat(0x5b3a8a), [1.72, 0.5 - i * 0.09, 1.185 + i * 0.011], [-0.12, 0.25, -0.1], { out: false, sh: false }); // prettier-ignore
  }
  if (id === 'signs') {
    put(cyl(0.08, 0.1, 3.4, 8), wood, [3.6, 1.7, 0.1]);
    [
      [2.9, 0xffc93d, -0.12, 1],
      [2.3, 0xff5a4a, 0.1, -1],
    ].forEach(([y, c, t, k]) => {
      const s = new THREE.Shape();
      [
        [-0.85, -0.2],
        [0.6, -0.2],
        [0.95, 0],
        [0.6, 0.2],
        [-0.85, 0.2],
      ].forEach(([x, q], i) => s[i ? 'lineTo' : 'moveTo'](x * k, q));
      const q = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
      q.setIndex(Array.from({ length: q.attributes.position.count }, (_, i) => i));
      put(q, mat(c, { shade: 0x9a2a4a }), [3.6 + 0.2 * k, y, 0.2], [0, 0, t]);
    });
    for (const k of [-1, 1]) put(cyl(0.045, 0.05, 2.6, 6), wood, [2.4 + k * 0.3, 1.25, -0.5], [-0.22, 0, 0]);
    for (let i = 0; i < 6; i++)
      put(cyl(0.03, 0.03, 0.62, 5), wood, [2.4, 0.35 + i * 0.38, -0.3 - i * 0.085], [0, 0, PI / 2], { sh: false });
  }
  if (id === 'pawn') {
    put(new THREE.BoxGeometry(3.6, 1.0, 0.7), wood, [2.5, 0.5, 1.35]);
    put(new THREE.BoxGeometry(3.8, 0.1, 0.86), mat(0xffe3b8, { shade: 0xc08a7a }), [2.5, 1.04, 1.35]);
    put(
      new THREE.SphereGeometry(0.2, 14, 7, 0, TAU, 0, PI / 2),
      mat(0xffc93d, { shade: 0xb5602b, gloss: 0.9 }),
      [1.35, 1.1, 1.35],
    );
    put(ball(0.045, 8, 6), mat(0xff5a4a), [1.35, 1.32, 1.35], null, { sh: false });
    [[3.3, 0x7de3ff], [3.75, 0xff9ad0], [2.85, 0x9be04a]].forEach(([x, c], i) => put(lathe([[0, 0], [0.15, 0], [0.18, 0.3], [0.1, 0.4], [0.12, 0.46], [0, 0.46]], 12), mat(c, { shade: mixc(c, 0x2a0a40, 0.5), gloss: 0.88 }), [x, 1.09, 1.3 + 0.1 * (i % 2)])); // prettier-ignore
  }
  g.traverse((m) => (m.frustumCulled = false));
  return g;
}
void Feet;
void UP;
