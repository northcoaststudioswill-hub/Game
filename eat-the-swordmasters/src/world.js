// Five arenas, each one flat colour idea with its own ground pattern and skyline.
import * as THREE from 'three';
import { C, V, G, ink, part, QUAD, lathe, ball, TAU } from './gfx.js';
import { ARENA } from './sim.js';
export const PAL = {
  tide: {
    floor: 0xf4dfae,
    line: 0xe6b878,
    edge: 0xc4704f,
    water: 0x159a9c,
    wave: 0x6fe0cf,
    fog: 0x8fe3d2,
    sun: 0xff5a3c,
    sh: 0x5a2a4a,
    out: 0x1b0d2b,
    prop: 0x0d5d6b,
    prop2: 0xff6f4e,
    pat: 0,
  },
  reeds: {
    floor: 0xfff0c9,
    line: 0xf2cf8e,
    edge: 0xe0705a,
    water: 0x18b0a4,
    wave: 0x86f0d2,
    fog: 0xa5f0d8,
    sun: 0xff5a3c,
    sh: 0x6a2f4a,
    out: 0x1b0d2b,
    prop: 0x0f6d6d,
    prop2: 0xff6f4e,
    pat: 0,
  },
  abbey: {
    floor: 0xffd3c2,
    line: 0xf5a894,
    edge: 0xa32c56,
    water: 0xe05a4e,
    wave: 0xff9a78,
    fog: 0xffb596,
    sun: 0xffe07a,
    sh: 0x6d1d4c,
    out: 0x260a26,
    prop: 0xa82f58,
    prop2: 0xffe3b8,
    pat: 1,
  },
  weir: {
    floor: 0xc9c4ff,
    line: 0xa39bf2,
    edge: 0x4a35b8,
    water: 0x3a2aa0,
    wave: 0x7a68f0,
    fog: 0x8d7df5,
    sun: 0xffffff,
    sh: 0x2a1670,
    out: 0x140a33,
    prop: 0x2a1c80,
    prop2: 0xff7fb4,
    pat: 2,
  },
  deep: {
    floor: 0x2f8f93,
    line: 0x3fb0ab,
    edge: 0x0e3f55,
    water: 0x0a2c48,
    wave: 0x1a5a74,
    fog: 0x0f3f5c,
    sun: 0xffc93d,
    sh: 0x03202f,
    out: 0x04121f,
    prop: 0x072236,
    prop2: 0xffc93d,
    pat: 3,
  },
  stair: {
    floor: 0xfff7ee,
    line: 0xf1d9d2,
    edge: 0xc21d3a,
    water: 0xf0344a,
    wave: 0xff6b70,
    fog: 0xff8a80,
    sun: 0x1c0a26,
    sh: 0x5e1030,
    out: 0x1c0a26,
    prop: 0xb51236,
    prop2: 0xfff7ee,
    pat: 4,
  },
};
const FISH = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 1.5);
  s.quadraticCurveTo(0.75, 0.7, 0.32, -0.6);
  s.lineTo(0.75, -1.5);
  s.lineTo(0, -1.05);
  s.lineTo(-0.75, -1.5);
  s.lineTo(-0.32, -0.6);
  s.quadraticCurveTo(-0.75, 0.7, 0, 1.5);
  const g = new THREE.ShapeGeometry(s, 8);
  g.rotateX(Math.PI / 2);
  g.scale(1, 1, 1);
  return g;
})();
export class World {
  constructor(scene) {
    this.scene = scene;
    this.g = null;
    this.id = null;
  }
  set(id) {
    if (this.id === id) return;
    this.id = id;
    if (this.g) {
      this.scene.remove(this.g);
      this.g.traverse((o) => {
        if (o.geometry && o.geometry !== QUAD) o.geometry.dispose();
      });
    }
    const P = PAL[id],
      g = (this.g = new THREE.Group());
    this.scene.add(g);
    G.uFog.value.set(P.fog);
    G.uShCol.value.set(P.sh);
    G.uOut.value.set(P.out);
    this.scene.background = C(P.fog);
    const w = new THREE.Mesh(
      QUAD,
      new THREE.ShaderMaterial({
        uniforms: {
          uT: G.uT,
          a: { value: C(P.water) },
          b: { value: C(P.wave) },
          uFog: G.uFog,
          c: { value: C(P.water).multiplyScalar(0.78) },
        },
        vertexShader: `varying vec2 v;void main(){v=position.xz*90.;gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,0.,v.y,1.);}`,
        fragmentShader: `varying vec2 v;uniform float uT;uniform vec3 a,b,c,uFog;float h(vec2 p){return sin(p.x*.55+uT*.5)+sin(p.y*.7-uT*.4+p.x*.2)+sin((p.x+p.y)*.36+uT*.3)+.6*sin(p.x*1.3-p.y*.9+uT*.7);}
void main(){float e=length(v/vec2(${(ARENA.x + 1.3).toFixed(1)},${(ARENA.z + 1.3).toFixed(1)}));float k=h(v)*.5+e*3.2-uT*.35;float l=abs(fract(k)-.5);float t=smoothstep(.055,.04,l)*(1.-smoothstep(1.,4.,e)*.6);vec3 q=mix(c,a,step(.2,fract(k*.5)));q=mix(q,b,t);q=mix(q,b,smoothstep(1.09,1.05,e)*.9);q=mix(q,uFog,smoothstep(18.,52.,length(v)));gl_FragColor=vec4(q,1.);}`,
      }),
    );
    w.position.y = -0.7;
    w.frustumCulled = false;
    g.add(w);
    this.water = w;
    const rx = ARENA.x + 0.75,
      rz = ARENA.z + 0.75,
      fg = new THREE.CylinderGeometry(1, 0.97, 0.75, 72);
    const side = new THREE.Mesh(fg, ink(P.edge, { shade: C(P.edge).multiplyScalar(0.7) }));
    side.scale.set(rx, 1, rz);
    side.position.y = -0.385;
    g.add(side);
    const f = new THREE.Mesh(
      QUAD,
      new THREE.ShaderMaterial({
        uniforms: { a: { value: C(P.floor) }, b: { value: C(P.line) }, c: { value: C(P.edge) }, uDot: G.uDot },
        vertexShader: `varying vec2 v;void main(){v=position.xz*vec2(${rx},${rz});gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,0.,v.y,1.);}`,
        fragmentShader: `varying vec2 v;uniform vec3 a,b,c;uniform float uDot;float L(float d,float w){return smoothstep(w+fwidth(d),w,abs(d));}
void main(){float e=length(v/vec2(${rx},${rz}));if(e>1.)discard;float p=0.;
${[
  'float r=length(v*vec2(1.,1.35)+vec2(0.,1.));p=L(fract(r*.62+.12*sin(v.x*.8))-.5,.03);p*=step(.12,fract(atan(v.x,v.y+.7)*2.2+floor(r*.62)*.37));',
  'vec2 q=v*.72;q.x+=mod(floor(q.y),2.)*.5;vec2 k=fract(q)-vec2(.5,0.);p=max(L(length(k)-.5,.03),L(length(k)-.3,.02));',
  'p=max(L(fract((v.x+v.y*.6)*.5)-.5,.018),L(fract((v.x-v.y*.6)*.5)-.5,.018));p=max(p,step(length(fract(vec2(v.x+v.y*.6,v.x-v.y*.6)*.5)-.5),.09));',
  'float r=length(v*vec2(1.,1.4));p=max(L(fract(r*.4)-.5,.02),L(fract(atan(v.x,v.y*1.4)*TAUI*12.)-.5,.03/max(r*.3,.4))*step(3.,r));'.replace(
    'TAUI',
    '0.159155',
  ),
  'float r=length(v*vec2(1.,1.4));float an=atan(v.x,v.y*1.4);p=L(fract(r*.33+an*.159155)-.5,.022);p=max(p,step(length(v*vec2(1.,1.4)),1.1));',
][P.pat]
  .replace(/^/, '{')
  .replace(/$/, '}')}
vec3 q=mix(a,b,p);vec2 gg=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(gg)-.5);q=mix(q,b,step(dt,.42*smoothstep(.62,1.,e)));q=mix(q,c,smoothstep(.972,.976,e));gl_FragColor=vec4(q,1.);}`,
        extensions: { derivatives: true },
      }),
    );
    f.frustumCulled = false;
    f.renderOrder = -1;
    g.add(f);
    const sun = new THREE.Mesh(
      new THREE.CircleGeometry(13, 64),
      new THREE.MeshBasicMaterial({ color: C(P.sun), toneMapped: false }),
    );
    sun.position.set(4, 9, -58);
    g.add(sun);
    this.sun = sun;
    let s = 7;
    const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const A = ink(P.prop),
      B = ink(P.prop2),
      put = (geo, m, x, y, z, sc = 1, r = [0, 0, 0]) => {
        const o = part(geo, m, { sh: false, p: [x, y, z], s: sc, r });
        g.add(o);
        return o;
      };
    const ringPos = (r0, r1, back = 0) => {
      let a, r, x, z;
      do {
        a = R() * TAU;
        r = r0 + R() * (r1 - r0);
        x = Math.sin(a) * r * 1.15;
        z = Math.cos(a) * r * 0.85;
      } while (z > back && Math.abs(x) < 15);
      return [x, z];
    };
    // shapes passing under the water, and things left around the rim
    this.fish = [];
    const fm = new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide,
      color: C(P.water).multiplyScalar(0.6),
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      toneMapped: false,
    });
    for (let i = 0; i < 7; i++) {
      const big = i === 0;
      const f = new THREE.Mesh(FISH, fm);
      f.position.y = -0.66;
      f.renderOrder = 0;
      f.userData = {
        r: 11.5 + R() * 9,
        a: R() * TAU,
        v: (0.05 + R() * 0.07) * (R() < 0.5 ? -1 : 1) * (big ? 0.4 : 1),
        s: big ? 3.4 : 0.7 + R() * 0.6,
      };
      f.scale.setScalar(f.userData.s);
      g.add(f);
      this.fish.push(f);
    }
    {
      const DR = {
        0: () => [new THREE.ConeGeometry(0.07, 1.3, 4), A, 1],
        1: () => [
          lathe(
            [
              [0, 0],
              [0.42, 0.05],
              [0.46, 0.22],
              [0.3, 0.4],
              [0.34, 0.5],
              [0.14, 0.72],
              [0, 0.8],
            ],
            10,
          ),
          B,
          1,
        ],
        2: () => [
          lathe(
            [
              [0, 0],
              [0.4, 0],
              [0.4, 0.1],
              [0.18, 0.16],
              [0.18, 0.52],
              [0.4, 0.58],
              [0.4, 0.68],
              [0, 0.68],
            ],
            12,
          ),
          B,
          1,
        ],
        3: () => [ball(0.26, 10, 8), B, 1],
        4: () => [new THREE.ConeGeometry(0.12, 1.5, 4), A, 1],
      }[P.pat];
      const [geo, mt] = DR();
      if (P.pat === 0 || P.pat === 4) geo.translate(0, 0.6, 0);
      if (P.pat === 3) geo.translate(0, 0.2, 0);
      for (let c = 0; c < 9; c++) {
        const a = R() * TAU;
        for (let i = 0; i < 2 + R() * 4; i++) {
          const b = a + (R() - 0.5) * 0.24,
            k = 1.0 + R() * 0.035,
            x = Math.sin(b) * (ARENA.x + 0.35) * k,
            z = Math.cos(b) * (ARENA.z + 0.35) * k;
          if (z > 5.2) continue;
          g.add(part(geo, mt, { p: [x, 0, z], s: 0.7 + R() * 0.7, r: [(R() - 0.5) * 0.5, R() * 6, (R() - 0.5) * 0.5] }));
        }
      }
    }
    this.sway = [];
    if (id === 'reeds' || id === 'tide') {
      const rg = new THREE.ConeGeometry(0.09, 1, 5);
      rg.translate(0, 0.5, 0);
      const hd = ball(0.18, 8, 6);
      for (let i = 0; i < 46; i++) {
        const [x, z] = ringPos(13.5, 27, -4),
          h = 2.5 + R() * 4.5;
        const t = new THREE.Group();
        t.position.set(x, -0.8, z);
        t.add(part(rg, A, { sh: false, s: [1.4, h, 1.4] }));
        if (i % 3 === 0) t.add(part(hd, B, { sh: false, p: [0, h * 0.9, 0], s: [1, 3, 1] }));
        t.rotation.z = (R() - 0.5) * 0.25;
        g.add(t);
        this.sway.push(t);
      }
    }
    if (id === 'abbey') {
      const c = lathe(
        [
          [0.8, 0],
          [0.65, 0.4],
          [0.5, 3],
          [0.62, 5.4],
          [0.95, 6],
          [0.5, 6.4],
          [0.2, 7.6],
          [0, 8],
        ],
        10,
      );
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * 0.5 + (i / 8) * Math.PI;
        put(c, i % 2 ? A : B, Math.sin(a) * 15.6, -1, -Math.cos(a) * 11.5 - 1, 0.8 + R() * 0.35, [0, 0, (R() - 0.5) * 0.15]);
      }
      const sh = new THREE.TorusGeometry(3.2, 0.45, 8, 24, Math.PI);
      for (let i = 0; i < 3; i++) put(sh, A, (i - 1) * 10, -1, -17 - Math.abs(i - 1) * -2, 1.2);
    }
    if (id === 'weir') {
      const c = new THREE.CylinderGeometry(0.22, 0.3, 11, 6);
      const ps = [];
      for (let i = 0; i < 12; i++) {
        const a = -Math.PI * 0.62 + (i / 11) * Math.PI * 1.24,
          x = Math.sin(a) * 16,
          z = -Math.cos(a) * 12.5;
        put(c, A, x, 4, z, 1, [0, 0, (R() - 0.5) * 0.2]);
        ps.push([x, z]);
      }
      const L = [];
      for (let i = 0; i < 40; i++) {
        const a = ps[(R() * 12) | 0],
          b = ps[(R() * 12) | 0];
        if (a[1] > 2 || b[1] > 2 || a === b || a[1] + b[1] > -11) continue;
        L.push(a[0], 3 + R() * 6, a[1], b[0], 3 + R() * 6, b[1]);
      }
      const lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3));
      g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: C(P.prop2), toneMapped: false })));
    }
    if (id === 'deep') {
      const po = new THREE.CylinderGeometry(0.1, 0.16, 1, 6);
      po.translate(0, 0.5, 0);
      const lm = ink(P.prop2, { glow: 1, rim: 0xffffff }),
        lb = ball(0.5, 12, 10);
      for (let i = 0; i < 26; i++) {
        const [x, z] = ringPos(13.5, 25, -3),
          h = 2 + R() * 5;
        const t = new THREE.Group();
        t.position.set(x, -0.8, z);
        t.add(part(po, A, { sh: false, s: [1, h, 1] }), part(lb, lm, { sh: false, p: [0, h, 0], s: 0.6 + R() * 0.6 }));
        t.rotation.z = (R() - 0.5) * 0.3;
        g.add(t);
        this.sway.push(t);
      }
    }
    if (id === 'stair') {
      for (let i = 0; i < 9; i++)
        put(new THREE.BoxGeometry(13 - i * 0.9, 0.7, 2), i % 2 ? A : B, 0, -0.6 + i * 0.7, -11.5 - i * 1.7);
      const bl = new THREE.ConeGeometry(0.3, 6, 4);
      bl.scale(1, 1, 0.35);
      for (let i = 0; i < 24; i++) {
        const [x, z] = ringPos(14, 25, -2);
        if (Math.abs(x) < 8) continue;
        put(bl, i % 4 ? B : A, x, 1 + R(), z, 0.7 + R() * 0.7, [Math.PI + (R() - 0.5) * 0.5, R() * 3, (R() - 0.5) * 0.5]);
      }
    }
  }
  update(t) {
    G.uT.value = t;
    this.fish &&
      this.fish.forEach((f, i) => {
        const u = f.userData,
          a = u.a + t * u.v;
        f.position.x = Math.sin(a) * u.r * 1.25;
        f.position.z = Math.cos(a) * u.r * 0.85;
        f.rotation.y = a + (u.v > 0 ? Math.PI / 2 : -Math.PI / 2) + 0.18 * Math.sin(t * 3 + i);
      });
    this.sway &&
      this.sway.forEach((s, i) => {
        s.rotation.x = 0.05 * Math.sin(t * 1.2 + i);
      });
  }
}
