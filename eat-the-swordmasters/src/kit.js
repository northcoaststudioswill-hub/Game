// Scenery parts: everything static in a room is baked into one inked mesh, one flat skyline and one weather mesh.
// The vertex shader does the living part (wind, shockwaves, things ducking), so a whole room costs a handful of draws.
import * as THREE from 'three';
import { C, G } from './gfx.js';
export const LIFE = {
  uImp: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -99, 0)) }, // x, z, when, how hard
  uAl: { value: 0 }, // 1 when something loud has just happened: onlookers duck
  uWind: { value: 1 },
  uSurge: { value: 0 },
  uSky: { value: C(0xffffff) },
  uHush: { value: 0 }, // how far the skyline has followed the sky into another ink
};
export const IMPULSE = `uniform vec4 uImp[4];uniform float uT,uWind;
vec2 push(vec2 p,float f){vec2 o=vec2(0.);for(int i=0;i<4;i++){vec2 d=p-uImp[i].xy;float L=length(d),a=uT-uImp[i].z-L*.04;if(a>0.&&a<3.)o+=d/max(L,.5)*uImp[i].w*exp(-a*2.3)*cos(a*f)*5./(1.+L*.09);}return o;}`;
const MOVE = `attribute vec4 aS;uniform float uAl;${IMPULSE}
vec3 live(vec3 p){float f=aS.y>50.?38.:7.5;vec2 o=vec2(sin(uT*1.3+aS.y),.6*sin(uT*.9+aS.y*1.7))*uWind;o+=push(p.xz,f)*(aS.y>50.?.5:1.);p.xz+=o*aS.x;p.y-=aS.z*uAl;return p;}`;
const U = (o = {}) => ({ uT: G.uT, uFog: LIFE.uSky, uL: G.uL, uDot: G.uDot, uOut: G.uOut, ...LIFE, ...o });
const kitM = new THREE.ShaderMaterial({
    uniforms: U(),
    vertexShader: `attribute vec3 aC;${MOVE}varying vec3 vN,vC;varying float vD,vG;void main(){vec3 p=live((modelMatrix*vec4(position,1.)).xyz);vN=mat3(modelMatrix)*normal;vC=aC;vG=aS.w;vD=length(p.xz);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform vec3 uFog,uL;uniform float uDot;varying vec3 vN,vC;varying float vD,vG;void main(){float d=dot(normalize(vN),uL);vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(g)-.5);
float lit=max(smoothstep(-.05,.05,d-.12+(.42-dt)*.55),vG);vec3 c=mix(vC*vec3(.416,.353,.573),vC,lit);gl_FragColor=vec4(mix(c,uFog,smoothstep(17.,48.,vD)),1.);}`,
  }),
  kitO = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: U(),
    vertexShader: `${MOVE}varying float vD;void main(){vec3 p=live((modelMatrix*vec4(position,1.)).xyz);p+=normalize(mat3(modelMatrix)*normal)*(.03+.0014*length(p.xz));vD=length(p.xz);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform vec3 uOut,uFog;varying float vD;void main(){gl_FragColor=vec4(mix(uOut,uFog,smoothstep(17.,48.,vD)),1.);}`,
  }),
  flatM = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: U(),
    vertexShader: `attribute vec3 aC;${MOVE}varying vec3 vC;varying float vY,vG;void main(){vec3 p=live((modelMatrix*vec4(position,1.)).xyz);vC=aC;vY=p.y;vG=aS.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    // the foot of every silhouette dissolves into the sky in dots
    fragmentShader: `uniform vec3 uFog;uniform float uDot,uHush;varying vec3 vC;varying float vY,vG;void main(){vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(g)-.5),h=vG<-.95?0.:1.-smoothstep(-1.,vG,vY);gl_FragColor=vec4(mix(mix(vC,uFog,uHush),uFog,step(dt,h*.72)),1.);}`,
  });
const _m = new THREE.Matrix4(),
  _q = new THREE.Quaternion(),
  _e = new THREE.Euler(),
  _p = new THREE.Vector3(),
  _s = new THREE.Vector3(),
  _n = new THREE.Matrix3(),
  _v = new THREE.Vector3(),
  _c = new THREE.Color();
export class Kit {
  constructor() {
    this.P = [];
    this.N = [];
    this.K = [];
    this.S = [];
    this.I = [];
  }
  // o: p r s, sway (how far the free end moves), hang (it is fixed at the top), ph, duck, glow, haze (skyline only)
  add(geo, col, o = {}) {
    const p = o.p || [0, 0, 0],
      s = o.s ?? 1;
    _m.compose(_p.set(...p), _q.setFromEuler(_e.set(...(o.r || [0, 0, 0]))), Array.isArray(s) ? _s.set(...s) : _s.setScalar(s));
    _n.getNormalMatrix(_m);
    const a = geo.attributes.position,
      n = geo.attributes.normal,
      b = this.P.length / 3,
      base = o.base ?? p[1],
      ph = o.ph ?? p[0] * 0.7 + p[2] * 0.4;
    _c.set(col);
    for (let i = 0; i < a.count; i++) {
      _v.fromBufferAttribute(a, i).applyMatrix4(_m);
      this.P.push(_v.x, _v.y, _v.z);
      const h = Math.abs(_v.y - base);
      _v.fromBufferAttribute(n, i).applyMatrix3(_n).normalize();
      this.N.push(_v.x, _v.y, _v.z);
      this.K.push(_c.r, _c.g, _c.b);
      this.S.push(o.sway ? o.sway * Math.pow(h / 4, 1.4) : 0, ph, o.duck || 0, o.haze ?? o.glow ?? 0);
    }
    if (geo.index) for (const i of geo.index.array) this.I.push(i + b);
    else for (let i = 0; i < a.count; i++) this.I.push(i + b);
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry(),
      f = (n, L, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(L, k));
    f('position', this.P, 3);
    f('normal', this.N, 3);
    f('aC', this.K, 3);
    f('aS', this.S, 4);
    g.setIndex(this.I);
    return g;
  }
  // inked and shaded
  mesh() {
    const g = this.geo(),
      G0 = new THREE.Group();
    if (!this.I.length) return G0;
    for (const m of [kitM, kitO]) {
      const o = new THREE.Mesh(g, m);
      o.frustumCulled = false;
      G0.add(o);
    }
    return G0;
  }
  flat() {
    const o = new THREE.Mesh(this.geo(), flatM);
    o.frustumCulled = false;
    o.renderOrder = -2;
    o.visible = !!this.I.length;
    return o;
  }
}
// ------------------------------------------------------------ shared small geometry, made once
const memo = {};
const once = (k, f) => memo[k] || (memo[k] = f());
export const cyl = (a = 1, b = 1, n = 8) =>
  once(`c${a},${b},${n}`, () => new THREE.CylinderGeometry(a, b, 1, n).translate(0, 0.5, 0));
export const cone = (n = 5) => once('k' + n, () => new THREE.ConeGeometry(1, 1, n).translate(0, 0.5, 0));
export const box = () => once('b', () => new THREE.BoxGeometry(1, 1, 1));
export const orb = (a = 10, b = 7) => once(`o${a},${b}`, () => new THREE.SphereGeometry(1, a, b));
export const hoop = (t = 0.1, arc = Math.PI, n = 18) => once(`h${t},${arc},${n}`, () => new THREE.TorusGeometry(1, t, 6, n, arc));
export const spun = (k, pts, n = 12) =>
  once('l' + k, () => {
    const P = pts[0][1] > pts[pts.length - 1][1] ? pts.slice().reverse() : pts;
    return new THREE.LatheGeometry(
      P.map((p) => new THREE.Vector2(...p)),
      n,
    );
  });
export const sword = () =>
  once('sw', () => {
    // stands point down in the ground, hilt up
    const k = new Kit();
    k.add(new THREE.ConeGeometry(0.13, 1.5, 4).scale(1, 1, 0.32), 0, { p: [0, 0.65, 0], r: [Math.PI, 0, 0] });
    k.add(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 8), 0, { p: [0, 1.4, 0] });
    k.add(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 5), 0, { p: [0, 1.62, 0] });
    return k.geo();
  });
// flat shapes for the skyline, drawn with a pen: poly([[x,y],...])
export const poly = (pts) => {
  const s = new THREE.Shape();
  pts.forEach((p, i) => (i ? (p.length > 2 ? s.quadraticCurveTo(...p) : s.lineTo(...p)) : s.moveTo(...p)));
  return new THREE.ShapeGeometry(s, 8);
};
export const disc = (n = 28) => once('d' + n, () => new THREE.CircleGeometry(1, n));
// a flat ribbon along points, tapering from w0 to w1
export const ribbon = (pts, w0, w1 = w0) => {
  const a = [],
    b = [];
  pts.forEach((p, i) => {
    const q = pts[Math.min(i + 1, pts.length - 1)],
      r = pts[Math.max(i - 1, 0)],
      dx = q[0] - r[0],
      dy = q[1] - r[1],
      l = Math.hypot(dx, dy) || 1,
      w = (w0 + ((w1 - w0) * i) / (pts.length - 1)) / 2;
    a.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]);
    b.unshift([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
  });
  return poly([...a, ...b]);
};

// ------------------------------------------------------------ weather: one instanced draw, moved entirely on the GPU
export const WX = {
  rain: {
    n: 90,
    a: 0.34,
    vs: `float y=13.-mod(r.y*13.+uT*21.,13.);c=vec3(mix(-19.,19.,r.x)-y*.16,y,mix(-16.,7.,r.z));c+=vec3(q.x*.016-q.y*.055,q.y*(.3+r.w*.3),0.);`,
  },
  fluff: {
    n: 34,
    a: 1,
    round: 1,
    vs: `float x=mod(r.x*42.+uT*(.5+r.w),42.)-21.;float s=.035+.05*r.w;c=vec3(x,.8+r.y*7.+.5*sin(uT*.8+r.w*20.),mix(-17.,4.,r.z)+sin(uT*.5+r.x*30.));c.xy+=q*s;`,
  },
  rise: {
    n: 40,
    a: 1,
    round: 1,
    vs: `float y=mod(r.y*10.+uT*(.35+.5*r.w),10.);float s=.03+.05*r.w;c=vec3(mix(-19.,19.,r.x)+.4*sin(uT+r.w*30.),y,mix(-17.,5.,r.z));c.xy+=q*s*smoothstep(10.,7.,y)*smoothstep(0.,1.,y);`,
  },
  lint: {
    n: 30,
    a: 1,
    vs: `float x=mod(r.x*42.-uT*(.4+.8*r.w),42.)-21.,an=r.w*6.3+uT*(.4+r.w);c=vec3(x,.8+r.y*7.+.6*sin(uT*.6+r.w*20.),mix(-17.,4.,r.z));vec2 z=vec2(q.x*(.28+.25*r.w),q.y*.017+.09*(1.-q.x*q.x));c.xy+=mat2(cos(an),sin(an),-sin(an),cos(an))*z;`,
    seg: 6,
  },
  ash: {
    n: 44,
    a: 1,
    vs: `float y=9.-mod(r.y*9.+uT*(.5+.5*r.w),9.),an=uT*(1.+r.w*2.)+r.x*30.;c=vec3(mix(-19.,19.,r.x)+.7*sin(uT*.7+r.w*30.),y,mix(-17.,4.,r.z));vec2 z=q*vec2(.09,.05*abs(cos(an*.7))+.008);c.xy+=mat2(cos(an),sin(an),-sin(an),cos(an))*z;`,
  },
  spray: {
    n: 60,
    a: 1,
    round: 1,
    vs: `float u=fract(r.y+uT*(.35+.2*r.w));float s=(.03+.07*r.w)*(1.-u);c=vec3(mix(-20.,20.,r.x)+u*3.,-.6+u*(1.-u)*(10.+8.*r.w),mix(-15.,-10.,r.z)+u*2.);c.xy+=q*s;`,
  },
};
const wxM = {};
export function weather(kind, col) {
  const W = WX[kind];
  let e = wxM[kind];
  if (!e) {
    const g = new THREE.InstancedBufferGeometry(),
      q = new THREE.PlaneGeometry(2, 2, W.seg || 1, 1),
      r = new Float32Array(W.n * 4);
    let s = 11;
    for (let i = 0; i < r.length; i++) r[i] = (s = (s * 16807) % 2147483647) / 2147483647;
    g.index = q.index;
    g.setAttribute('position', q.attributes.position);
    g.setAttribute('r', new THREE.InstancedBufferAttribute(r, 4));
    g.instanceCount = W.n;
    e = wxM[kind] = {
      g,
      m: new THREE.ShaderMaterial({
        transparent: W.a < 1,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { uT: G.uT, uC: { value: C(0) }, uA: { value: W.a } },
        vertexShader: `attribute vec4 r;uniform float uT;varying vec2 q0;void main(){vec2 q=position.xy;q0=q;vec3 c;${W.vs}vec4 e=modelViewMatrix*vec4(c,1.);gl_Position=e.z>-5.5?vec4(2.,2.,2.,1.):projectionMatrix*e;}`,
        fragmentShader: `uniform vec3 uC;uniform float uA;varying vec2 q0;void main(){${W.round ? 'if(dot(q0,q0)>1.)discard;' : ''}gl_FragColor=vec4(uC,uA);}`,
      }),
    };
  }
  e.m.uniforms.uC.value.set(col);
  const o = new THREE.Mesh(e.g, e.m);
  o.frustumCulled = false;
  o.renderOrder = 3;
  return o;
}

// ------------------------------------------------------------ a flock that sits on the rim until something loud happens
export const FLOCK = { uFly: { value: 99 } };
let flockE = null;
export function flock(col, col2, seats) {
  if (!flockE) {
    const g = new THREE.InstancedBufferGeometry(),
      // body as two flat fins and a pair of wings; w marks a wing tip
      P = [
        [-0.1, 0.3, 0, 0, 0.2, 0.3, 0, 0, 0.08, 0.62, 0, 0],
        [-0.42, 0.5, 0, 0, -0.1, 0.3, 0, 0, 0.1, 0.62, 0, 0],
        [0.02, 0.56, 0, 0, 0.2, 0.42, 0, 0, 0.26, 0.95, 0, 0],
        [0.17, 0.82, 0, 0, 0.5, 0.84, 0, 0, 0.24, 0.98, 0, 0],
        [0.0, 0, 0, 0, 0.05, 0, 0, 0, 0.04, 0.36, 0, 0],
        [-0.12, 0.42, 0.02, 0, 0.18, 0.44, 0.02, 0, -0.24, 0.5, 0.05, 1],
        [-0.12, 0.42, -0.02, 0, 0.18, 0.44, -0.02, 0, -0.24, 0.5, -0.05, -1],
      ].flat(),
      n = 9,
      s = new Float32Array(n * 4),
      d = new Float32Array(n);
    g.setAttribute('p', new THREE.Float32BufferAttribute(P, 4));
    const O = [];
    for (let i = 0; i < P.length; i += 12) {
      const cx = (P[i] + P[i + 4] + P[i + 8]) / 3,
        cy = (P[i + 1] + P[i + 5] + P[i + 9]) / 3;
      for (const j of [0, 4, 8]) {
        const x = P[i + j] - cx,
          y = P[i + j + 1] - cy,
          l = Math.hypot(x, y) || 1;
        O.push((x / l) * 0.09, (y / l) * 0.09, 0);
      }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(O, 3)); // how far the ink sits outside the bird
    g.setAttribute('seat', new THREE.InstancedBufferAttribute(s, 4));
    g.setAttribute('rnd', new THREE.InstancedBufferAttribute(d, 1));
    const m = (k) =>
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms: { uT: G.uT, ...FLOCK, uC: { value: C(0) }, uK: { value: k } },
        vertexShader: `attribute vec4 p,seat;attribute float rnd;uniform float uT,uFly,uK;void main(){float a=max(0.,uFly-rnd*.35),up=step(.001,a)*step(uFly,20.),back=smoothstep(12.,14.,uFly);
float hop=(1.-up)*max(0.,sin(uT*2.+rnd*40.)-.93)*3.;vec3 q=p.xyz+position*uK;if(p.w!=0.){float w=up*(1.-back)*sin(uT*26.+rnd*9.);q.y+=w*.55+up*.1;q.z+=p.w*up*.55*(1.-back);q.x-=.1;}
q.z-=q.y*.45;q.x*=seat.w;q*=1.15;float g=a*(1.-back);vec3 c=seat.xyz+vec3(seat.w*(g*4.+g*g*3.),hop+g*3.4+g*g*1.2,-g*(1.+rnd*2.))+q;if(uFly>6.&&uFly<12.)c.y=-40.;c.z-=uK*.03;gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}`,
        fragmentShader: `uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);}`,
      });
    flockE = { g, m: m(0), o: m(1), n };
  }
  const { g, n } = flockE,
    S = g.attributes.seat,
    D = g.attributes.rnd;
  for (let i = 0; i < n; i++) {
    const q = seats[i];
    S.setXYZW(i, q ? q[0] : 0, q ? q[1] : -50, q ? q[2] : 0, q && q[0] < 0 ? -1 : 1);
    D.setX(i, (i * 0.37) % 1);
  }
  S.needsUpdate = D.needsUpdate = true;
  g.instanceCount = Math.min(n, seats.length);
  flockE.m.uniforms.uC.value.set(col);
  flockE.o.uniforms.uC.value.set(col2);
  const G0 = new THREE.Group();
  for (const m of [flockE.o, flockE.m]) {
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    G0.add(o);
  }
  return G0;
}
