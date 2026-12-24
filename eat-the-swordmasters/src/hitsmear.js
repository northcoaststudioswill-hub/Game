// What a blade leaves in the air while it is going: one sheet of ink from where it started to where it is, and it is where the blade is,
// always. When the blade stops in somebody so does this. Every sword has a hand of its own: water, chalk, fire, a hair, a brush.
import * as THREE from 'three';
import { C, V, G, clamp, lerp } from './gfx.js';
import { tip } from './hitsword.js';
const { sin, cos, min, max } = Math;
const N = 34,
  MAX = 7;
//        0 sheet  1 water  2 fire  3 rough  4 two hairs  5 brush  6 ribbon
export const HANDS = {
  drowned: { k: 1, c: 0x7de3ff, c2: 0x2a7fd0, w: 1.3 },
  needle: { k: 0, c: 0xffd9a0, c2: 0xffb060, w: 0.5 },
  penance: { k: 5, c: 0xff9a5c, c2: 0xc2412f, w: 1.5 },
  pair: { k: 4, c: 0xff9ad0, c2: 0xd23f9a, w: 1.05 },
  wick: { k: 2, c: 0xffd23d, c2: 0xff5a1f, w: 1.25 },
  stub: { k: 3, c: 0xe8ffd0, c2: 0x9fbf5a, w: 1.2 },
  oar: { k: 1, c: 0x37e0c0, c2: 0x148a9a, w: 1.7 },
  clapper: { k: 0, c: 0xffb347, c2: 0xd2622a, w: 0.7 },
  reply: { k: 4, c: 0xcdb0ff, c2: 0x7a4fe0, w: 0.7 },
  question: { k: 6, c: 0xff8a5a, c2: 0xc23a6a, w: 1.3 },
  after: { k: 4, c: 0x8dffd0, c2: 0x2ab59a, w: 0.4 },
}; // prettier-ignore
const mat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uH: { value: 0 }, uB: { value: 0 }, uAge: { value: 0 }, uK: { value: 0 }, uS: { value: 0 }, uC: { value: C(0xffffff) }, uD: { value: C(0x888888) }, uO: G.uOut, uDot: G.uDot }, // prettier-ignore
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    // x: along the way it went. y: 0 at the point of the blade, 1 as far in as it is wide. L: 0 at the tail and 1 at the blade
    fragmentShader: `varying vec2 v;uniform float uH,uB,uAge,uK,uS,uDot;uniform vec3 uC,uD,uO;
float tri(float x){return abs(fract(x)-.5)*2.;}
float h1(float n){return fract(n*.3183099+.1+fract(n*.71)*fract(n*1.37));}
void main(){if(v.x>uH||v.x<uB)discard;float L=(v.x-uB)/max(uH-uB,.02),x=v.x*uS,y=v.y,w=L*L*(3.-2.*L);w=mix(.2,1.,w)*(1.-.45*uAge);
vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(g)-.5);vec3 c;
if(uK<.5){if(y>w)discard;float q=y/w;c=q<.42?vec3(1.):q<.8?uC:uD;if(q<.07||q>.9)c=uO;}
else if(uK<1.5){float e=w*(1.-.3*tri(x*.8+y*.25)*(1.-.3*L));if(y>e)discard;float q=y/e;c=q<.3?vec3(1.):q<.72?uC:uD;if(abs(q-.52-.07*tri(x*1.7))<.035)c=vec3(1.);if(q<.055||q>.91)c=uO;}
else if(uK<2.5){float e=w*(.52+.48*tri(x*1.1-uAge*2.+y*.7)*(1.2-L*.4));if(y>e)discard;float q=y/e;c=q<.34?vec3(1.):q<.66?uC:uD;if(q<.05||q>.92)c=uO;}
else if(uK<3.5){float n=floor(x*2.4),e=w*(.55+.45*h1(n));if(y>e||(h1(n+3.)>.45+L*.7))discard;float q=y/e,b=fract(x*2.4);c=q<.45?vec3(1.):q<.8?uC:uD;if(q<.07||q>.88||b<.07||b>.93)c=uO;}
else if(uK<4.5){float a=y/w;bool o=a<.36,i=a>.56&&a<.86;if(!(o||i))discard;float q=o?a/.36:(a-.56)/.3;c=o?(q<.5?vec3(1.):uC):uC;if(q<.16||q>.84)c=uO;}
else if(uK<5.5){float s=y*7.,n=floor(s),b=fract(s);if(y>w*1.05||h1(n+1.)>.35+L*1.1||(b>.8&&L<.75))discard;float q=y/w;c=q<.36?vec3(1.):q<.74?uC:uD;if(q<.045||q>.95||b>.86)c=uO;}
else{float m=.5+.3*tri(x*.35+.25)-.15,e=abs(y-m*w)/(w*.34);if(e>1.)discard;c=e<.45?vec3(1.):uC;if(e>.8)c=uO;}
if(dt>.95-smoothstep(.45,1.,uAge)*.95)discard;gl_FragColor=vec4(c,1.);}`,
  });
const _p = V();
export class Smears {
  constructor(scene) {
    this.scene = scene;
    this.L = Array.from({ length: MAX }, () => {
      const g = new THREE.BufferGeometry(),
        P = new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3).setUsage(THREE.DynamicDrawUsage),
        U = new Float32Array((N + 1) * 4),
        I = [];
      for (let i = 0; i <= N; i++) {
        U.set([i / N, 0, i / N, 1], i * 4);
        if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      g.setAttribute('position', P);
      g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      g.setIndex(I);
      const m = new THREE.Mesh(g, mat());
      m.frustumCulled = false;
      m.visible = false;
      m.renderOrder = 5;
      scene.add(m);
      return { m, P, on: 0, t: 0 };
    });
  }
  warmed(g) {
    const m = new THREE.Mesh(this.L[0].m.geometry, this.L[0].m.material);
    m.frustumCulled = false;
    g.add(m);
  }
  clear() {
    this.L.forEach((s) => (s.m.visible = false, s.on = 0)); // prettier-ignore
  }
  // of: the hand that is drawing it (hitsword.js). far: how far the blade reaches. o: { hand, c, c2, w, back: how far behind the blade }
  draw(of, p, B, c, far, o) {
    const s = this.L.find((q) => !q.on) || this.L.reduce((a, b) => (b.t > a.t ? b : a)),
      A = s.P.array,
      a = p.a + (o.turn || 0),
      sn = sin(a),
      cs = cos(a),
      W = o.w * (o.heavy ? 1.3 : 1);
    let len = 0,
      lx = 0,
      lz = 0;
    for (let i = 0; i <= N; i++) {
      const w = i / N;
      tip(B, o.flip != null ? { ...c, flip: o.flip } : c, w, far, _p);
      const k = max(0.06, 1 - W / far),
        up = B.go === 'chop',
        j = i * 6,
        put = (x, y, z, n) => {
          A[j + n] = x * cs + z * sn;
          A[j + n + 1] = y;
          A[j + n + 2] = -x * sn + z * cs;
        };
      put(_p.x, _p.y, _p.z, 0);
      if (up) put(_p.x * k, lerp(1.0, _p.y, k), _p.z * k, 3);
      else put(_p.x * k, lerp(0.95, _p.y, k) + 0.02, _p.z * k, 3);
      if (i) len += Math.hypot(_p.x - lx, _p.z - lz);
      lx = _p.x;
      lz = _p.z;
    }
    s.P.needsUpdate = true;
    const u = s.m.material.uniforms;
    u.uK.value = o.k;
    u.uS.value = max(2.5, len);
    u.uC.value.set(o.c);
    u.uD.value.set(o.c2);
    u.uH.value = u.uB.value = u.uAge.value = 0;
    Object.assign(s, {
      on: 1,
      t: 0,
      of,
      id: of.id,
      p,
      x: p.x,
      z: p.z,
      late: o.late || 0,
      T: o.heavy ? 0.27 : 0.21,
      h: 0,
      b: 0,
      go: 0,
      out: o.out ?? 1,
    });
    s.m.position.set(p.x, 0, p.z);
    s.m.visible = false;
    return s;
  }
  update(dt, slow) {
    for (const s of this.L) {
      if (!s.on) continue;
      const u = s.m.material.uniforms,
        live = s.of.id === s.id && s.of.t < 5;
      s.t += dt;
      if (!live && s.h < 0.04 && s.t > 0.04) {
        // called off before it began
        s.on = 0;
        s.m.visible = false;
        continue;
      }
      if (live) {
        // u: 1 is the middle of the way. It is behind you on its way to being gathered, and that is not drawn
        const w = s.of.u / 2 - s.late;
        s.h = max(s.h, clamp(w < 0.5 ? w * w * 2 : w, 0, 1));
        s.m.position.set(s.p.x, 0, s.p.z);
      } else s.h = min(1, s.h + dt * 9);
      s.m.visible = s.h > 0.02;
      if (s.h >= 0.999 || !live) s.go += dt * slow;
      s.b = max(s.b, clamp(s.h - s.out, 0, 1), clamp((s.go / s.T - 0.12) * 1.15, 0, 1));
      u.uH.value = s.h;
      u.uB.value = s.b;
      u.uAge.value = clamp(s.go / s.T, 0, 1);
      if (s.go >= s.T || s.t > 1.5) ((s.on = 0), (s.m.visible = false));
    }
  }
}
void cos;
