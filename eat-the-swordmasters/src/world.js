// The place: sky, sun, water, floor and whatever src/rooms.js puts in it. One bold palette per floor; rooms may swap a few inks.
import * as THREE from 'three';
import { C, G, QUAD, TAU, clamp, damp } from './gfx.js';
import { ARENA } from './sim.js';
import { Kit, LIFE, FLOCK, weather, flock, poly, ribbon, disc } from './kit.js';
import { ROOMSET, SEAT, GLSL } from './rooms.js';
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
  },
  deep: {
    floor: 0x1b6c7a, // dark enough that everything pink still shows on it for people who see pink and teal as one
    line: 0x268590,
    edge: 0x0e3f55,
    water: 0x0a2c48,
    wave: 0x1a5a74,
    fog: 0x0f3f5c,
    sun: 0xffc93d,
    sh: 0x03202f,
    out: 0x04121f,
    prop: 0x072236,
    prop2: 0xffc93d,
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
const RX = ARENA.x + 0.75,
  RZ = ARENA.z + 0.75,
  DOT = `vec2 gg=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(gg)-.5);`,
  FLAT = `varying vec2 v;uniform vec2 uS;void main(){v=position.xz*uS;gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,0.,v.y,1.);}`,
  WPH = { value: 0 };
// how each floor draws its water
const WATER = [
  `k=h(v)*.5+e*3.2-uT*.35+rp*.8;l=abs(fract(k)-.5);t=smoothstep(.055,.04,l)*(1.-smoothstep(1.,4.,e)*.6);tn=step(.2,fract(k*.5));`,
  `vec2 q=v*.36+vec2(uT*.05,.12*sin(uT*.5+v.x*.2)+rp*.25);q.x+=mod(floor(q.y),2.)*.5;vec2 g=fract(q)-vec2(.5,0.);l=length(g);t=max(smoothstep(.04,.025,abs(l-.47)),smoothstep(.03,.02,abs(l-.3)))*(1.-smoothstep(1.2,4.,e)*.7);tn=step(.13,l);`,
  `k=v.y*1.1+.5*sin(v.x*.22+uT*.25)+.2*sin(v.x*.7-uT*.4)+rp*1.2;l=abs(fract(k)-.5);t=smoothstep(.05,.03,l)*(1.-smoothstep(1.,4.,e)*.5);tn=step(.5,fract(k*.25));`,
  `k=h(v*.8)*.5+e*2.4-uT*.2+rp*.8;l=abs(fract(k)-.5);t=smoothstep(.06,.045,l)*step(.45,fract(v.x*.09+sin(v.y*.6)*.4+uT*.02))*(1.-smoothstep(1.,4.,e)*.5);tn=step(.35,fract(k*.5));`,
  `float d=max(abs(v.x)*.72,abs(v.y));k=d*.42+rp*.3;l=fract(k);t=step(l,.1)*(1.-smoothstep(1.5,5.,e)*.5);tn=step(.55,l)*step(.5,fract(k*.5))+step(l,.55);`,
];
const mats = {};
const cache = (k, f) => mats[k] || (mats[k] = f());
const waterMat = (kind) =>
  cache(
    'w' + kind,
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          ...LIFE,
          uT: G.uT,
          uFog: LIFE.uSky,
          a: { value: C(0) },
          b: { value: C(0) },
          c: { value: C(0) },
          uS: { value: new THREE.Vector2(90, 90) },
          ...AIRS.u,
        },
        vertexShader: FLAT,
        fragmentShader: `varying vec2 v;uniform float uT,uSurge;uniform vec4 uImp[4];uniform vec3 a,b,c,uFog;${AIRS.ring || ''}float h(vec2 p){return sin(p.x*.55+uT*.5)+sin(p.y*.7-uT*.4+p.x*.2)+sin((p.x+p.y)*.36+uT*.3)+.6*sin(p.x*1.3-p.y*.9+uT*.7);}
void main(){float e=length(v/vec2(${(ARENA.x + 1.3).toFixed(1)},${(ARENA.z + 1.3).toFixed(1)})),k,l,t,tn,rp=0.;
for(int i=0;i<4;i++){float A=uT-uImp[i].z;if(A<4.){float L=length(v-uImp[i].xy)-5.-A*13.;rp+=uImp[i].w*exp(-A*1.3-L*L*.45);}}
{${WATER[kind]}}vec3 q=mix(c,a,tn);q=mix(q,b,max(t,smoothstep(.3,.36,rp)*step(1.,e)));float an=atan(v.x,v.y),f=1.065+uSurge*(.09+.05*sin(an*23.+uT*2.)+.03*sin(an*41.-uT*3.));q=mix(q,b,smoothstep(f+.03,f-.01,e)*.9);${airOn('if(uAir.z>0.)q=mix(q,mix(b,vec3(1.),.5),rings(v*.8)*uAir.z*step(1.04,e)*step(length(v),24.));')}q=mix(q,uFog,smoothstep(18.,52.,length(v)));gl_FragColor=vec4(q,1.);}`,
      }),
  );
const floorMat = (key, art, id) =>
  cache(
    'f' + key,
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          a: { value: C(0) },
          b: { value: C(0) },
          c: { value: C(0) },
          d: { value: C(0) },
          uT: G.uT,
          uDot: G.uDot,
          uPh: WPH,
          uS: { value: new THREE.Vector2(RX, RZ) },
          ...AIRS.u,
        },
        vertexShader: FLAT,
        fragmentShader: `varying vec2 v;uniform vec3 a,b,c,d;uniform float uDot,uT,uPh;${GLSL}${airGL(id)}
void main(){float e=length(v/vec2(${RX},${RZ}));if(e>1.)discard;float p=0.,s=0.,hl=0.;{${art}}
vec3 q=mix(a,b,clamp(p,0.,1.));${DOT}q=mix(q,vec3(1.),step(dt,hl*.72)*.5);q*=mix(vec3(1.),d,step(dt,s*.72));q=mix(q,b,step(dt,.42*smoothstep(.62,1.,e)));${airOn('q=air(q,v,dt);')}
if(uPh>0.){float an=atan(v.x/${RX},v.y/${RZ})*.159155*26.;float w=abs(fract(an)-.5)*2.;q=mix(q,mix(a,c,.34),step(1.-uPh*(.03+.13*(1.-w)),e));}
q=mix(q,c,smoothstep(.972,.976,e));gl_FragColor=vec4(q,1.);}`,
      }),
  );
const edgeMat = () =>
  cache(
    'edge',
    () =>
      new THREE.ShaderMaterial({
        uniforms: { a: { value: C(0) }, uL: G.uL, uDot: G.uDot },
        vertexShader: `varying vec3 n;void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec3 n;uniform vec3 a,uL;uniform float uDot;void main(){${DOT}float l=smoothstep(-.05,.05,dot(normalize(n),uL)-.12+(.42-dt)*.55);gl_FragColor=vec4(a*mix(.7,1.,l),1.);}`,
      }),
  );
// sky: one flat ink, clouds cut from a second, dots where they meet the sea
const skyMat = () =>
  cache(
    'sky',
    () =>
      new THREE.ShaderMaterial({
        depthWrite: false,
        uniforms: { a: { value: C(0) }, b: { value: C(0) }, uT: G.uT, uDot: G.uDot },
        vertexShader: `varying vec2 v;void main(){vec4 w=modelMatrix*vec4(position,1.);v=w.xy;gl_Position=projectionMatrix*viewMatrix*w;}`,
        fragmentShader: `varying vec2 v;uniform vec3 a,b;uniform float uT,uDot;float cl(float x,float y,float s,float w){float n=sin(x*.09+s)+.6*sin(x*.19+s*2.3)+.35*sin(x*.41-s);return step(abs(v.y-y-.5*floor(n*2.)*.5),w*smoothstep(.2,1.3,n));}
void main(){${DOT}float h=smoothstep(11.,-2.,v.y);float m=step(dt,h*.62);m=max(m,cl(v.x-uT*.16,21.,1.,1.7));m=max(m,cl(v.x-uT*.1+20.,14.5,3.4,1.1));m=max(m,cl(v.x-uT*.22,29.,5.1,2.2));gl_FragColor=vec4(mix(a,b,m),1.);}`,
      }),
  );
const sunMat = (mode) =>
  cache(
    'sun' + mode,
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { a: { value: C(0) }, b: { value: C(0) }, uDot: G.uDot, uPh: WPH, uT: G.uT },
        vertexShader: `varying vec2 v;void main(){v=position.xy*1.04;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*1.04,1.);}`,
        fragmentShader: `varying vec2 v;uniform vec3 a,b;uniform float uDot,uPh,uT;void main(){float r=length(v);${
          mode
            ? `float an=atan(v.x,v.y)*.159155;if(r>1.)discard;vec3 q=a;float o=uPh*.74,w=abs(fract(an*18.+.02*sin(uT))-.5)*2.;q=mix(q,b,step(r,o));q=mix(q,vec3(1.,.97,.93),step(o-.34*uPh*(1.-w),r)*step(r,o));q=mix(q,a,step(r,o*.36));gl_FragColor=vec4(q,1.);`
            : `if(r>1.)discard;${DOT}float k=length(v-vec2(-.2,.24));gl_FragColor=vec4(mix(a,b,step(dt,.62*smoothstep(.86,1.3,k))),1.);`
        }}`,
      }),
  );
const steamMat = () =>
  cache(
    'steam',
    () =>
      new THREE.ShaderMaterial({
        depthWrite: false,
        transparent: true,
        uniforms: { uT: G.uT, a: { value: C(0) } },
        vertexShader: `attribute vec4 at;attribute float rn;uniform float uT;varying vec2 q;void main(){q=position.xy;float u=fract(uT*.22+rn);vec3 c=at.xyz+vec3(sin(u*5.+rn*30.)*.35*at.w,u*3.6*at.w,0.);c.xy+=q*at.w*(.22+.5*u)*smoothstep(1.,.55,u)*smoothstep(0.,.1,u);gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}`,
        fragmentShader: `varying vec2 q;uniform vec3 a;void main(){if(dot(q,q)>1.)discard;gl_FragColor=vec4(a,1.);}`,
      }),
  );
// ------------------------------------------------------------ the frame edge: flat ink pieces in the two lower corners
const FG = {
  reed(k, R, a, b) {
    for (let i = 0; i < 7; i++) {
      const x = -0.03 + i * 0.065 + R() * 0.03,
        h = (0.62 - i * 0.07) * (0.75 + R() * 0.4);
      k.add(
        poly([
          [x - 0.03, -0.1],
          [x + 0.02, h * 0.6, x + 0.1, h],
          [x + 0.05, h * 0.5, x + 0.025, -0.1],
        ]),
        i % 3 === 1 ? b : a,
        { sway: 0.5, base: 0, ph: i },
      );
    }
  },
  shell(k, R, a, b) {
    for (const [x, h, w] of [
      [0.03, 0.36, 0.05],
      [0.13, 0.22, 0.042],
      [0.22, 0.12, 0.036],
    ]) {
      k.add(
        poly([
          [-w, 0],
          [w, 0],
          [w * 0.86, h],
          [w * 0.4, h - 0.02],
          [-w * 0.2, h + 0.012],
          [-w * 0.86, h - 0.01],
        ]),
        a,
        { p: [x, -0.02, 0] },
      );
      k.add(
        poly([
          [0, 0],
          [0.034, 0.03, 0, 0.105],
          [-0.034, 0.03, 0, 0],
        ]),
        0xffc400,
        { p: [x, h - 0.005, 0], sway: 6, base: h, ph: x * 40 },
      );
    }
  },
  ladle(k, R, a, b) {
    for (const [x, h, r, l] of [
      [0.06, 0.5, 0.062, -0.12],
      [0.17, 0.38, 0.05, -0.2],
      [0.27, 0.24, 0.042, -0.3],
    ]) {
      const o = { sway: 0.2, base: 0, ph: x * 20, r: [0, 0, l], p: [x, -0.1, 0] };
      k.add(
        poly([
          [-0.011, 0],
          [0.011, 0],
          [0.011, h],
          [-0.011, h],
        ]),
        a,
        o,
      );
      k.add(disc(18), a, { ...o, p: [x - Math.sin(l) * h, -0.1 + Math.cos(l) * h, 0], s: [r, r * 1.25, 1] });
      k.add(disc(18), b, { ...o, p: [x - Math.sin(l) * h + 0.004, -0.1 + Math.cos(l) * h, 0.001], s: [r * 0.62, r * 0.85, 1] });
    }
  },
  thread(k, R, a, b) {
    for (let i = 0; i < 3; i++)
      k.add(
        ribbon(
          [
            [-0.05, 0.6 - i * 0.13],
            [0.13, 0.27 - i * 0.07],
            [0.44 - i * 0.1, -0.06],
          ],
          0.013,
        ),
        i === 1 ? b : a,
        { sway: 0.4, base: 0, ph: 60 + i },
      );
    k.add(
      poly([
        [0, 0.3],
        [0.075, 0.22, 0.06, 0.1],
        [0.04, 0, 0, -0.02],
        [-0.04, 0, -0.06, 0.1],
        [-0.075, 0.22, 0, 0.3],
      ]),
      a,
      { p: [0.12, 0.04, 0.001], r: [0, 0, 0.35] },
    );
    for (let i = 0; i < 3; i++)
      k.add(
        ribbon(
          [
            [-0.055, 0],
            [0, -0.012],
            [0.055, 0],
          ],
          0.01,
        ),
        b,
        { p: [0.105 - i * 0.022, 0.1 + i * 0.07, 0.002], r: [0, 0, 0.35] },
      );
  },
  lamp(k, R, a, b) {
    k.add(
      ribbon(
        [
          [0.05, -0.1],
          [0.04, 0.42],
          [0.1, 0.54],
          [0.2, 0.53],
          [0.22, 0.47],
        ],
        0.03,
        0.018,
      ),
      a,
    );
    k.add(disc(16), b, { p: [0.22, 0.36, 0.001], s: [0.062, 0.075, 1], sway: 6, base: 0.5, ph: 1 });
    k.add(
      poly([
        [-0.045, 0],
        [0.045, 0],
        [0.03, 0.03],
        [-0.03, 0.03],
      ]),
      a,
      { p: [0.22, 0.43, 0.002] },
    );
    k.add(
      poly([
        [-0.1, -0.1],
        [0.36, -0.1],
        [0.24, 0.05, -0.1, 0.07],
      ]),
      a,
    );
  },
  sword(k, R, a, b) {
    for (let i = 0; i < 3; i++) {
      const o = { p: [0.03 + i * 0.13, -0.1, i * 0.001], r: [0, 0, 0.16 - i * 0.2], s: 1 - i * 0.18 };
      k.add(
        poly([
          [-0.022, 0],
          [0.022, 0],
          [0.026, 0.42],
          [0.05, 0.42],
          [0.05, 0.45],
          [0.014, 0.45],
          [0.014, 0.6],
          [-0.014, 0.6],
          [-0.014, 0.45],
          [-0.05, 0.45],
          [-0.05, 0.42],
          [-0.026, 0.42],
        ]),
        i === 1 ? b : a,
        o,
      );
    }
  },
};
const fgMat = () =>
  new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uT: G.uT, uWind: LIFE.uWind, uK: { value: new THREE.Vector4(1, 1, 0, 0) } }, // side, aspect, hidden, drift
    vertexShader: `attribute vec3 aC;attribute vec4 aS;uniform float uT,uWind;uniform vec4 uK;varying vec3 c;void main(){c=aC;vec2 p=position.xy;p.x+=sin(uT*1.1+aS.y)*aS.x*uWind*.35;p*=min(1.,uK.y*.72);p.x-=uK.z*.7;p.y-=uK.z*.25;gl_Position=vec4(uK.x*(1.-p.x/uK.y)+uK.w,p.y-1.,0.,1.);}`,
    fragmentShader: `varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}`,
  });
// what grows at the very front of the picture is not drawn until the camera lines up with it, which may be in the middle of something: see warm.js
export function warmed(g) {
  const q = new THREE.PlaneGeometry(0.1, 0.1);
  q.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(12), 3));
  q.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(16), 4));
  const m = new THREE.Mesh(q, fgMat());
  m.material.uniforms.uK.value.z = 9; // a long way off the side
  m.frustumCulled = false;
  g.add(m);
}
export const BIRD = {
  tide: [0xffffff, 0x1b0d2b],
  reeds: [0xffffff, 0x1b0d2b],
  abbey: [0xfff1cf, 0x260a26],
  weir: [0xff7fb4, 0x140a33],
  deep: [0xffc93d, 0x04121f],
  stair: [0x1c0a26, 0xfff7ee],
};
// livesky.js puts here what an hour and a weather do to a place. of(id): { h, w, a }, or nothing for the day it was drawn on
export const AIRS = { of: null, u: {}, gl: null };
const airGL = (id) => (AIRS.gl ? AIRS.gl(id) : ''),
  airOn = (s) => (AIRS.gl ? s : '');
const _p = new THREE.Vector3();
// There is one lot of inks for every World there is, and the lights are everybody's. Whoever wants another one for a while (the larder: menularderplace.js)
// asks for the loan of them, and calls what comes back when it is done: then they are all as they were
export function lend() {
  const L = [],
    air = AIRS.last,
    of = AIRS.of,
    live = AIRS.live,
    keep = (u) => {
      const v = u.value;
      L.push([u, v && v.clone ? v.clone() : Array.isArray(v) ? v.map((q) => q.clone()) : v]);
    };
  for (const m of Object.values(mats)) m.uniforms ? Object.values(m.uniforms).forEach(keep) : keep({ value: m.color });
  [G, LIFE, FLOCK, AIRS.u].forEach((o) => Object.values(o).forEach(keep));
  keep(WPH);
  return () => {
    if (AIRS.shine) AIRS.shine(air);
    Object.assign(AIRS, { of, live });
    for (const [u, v] of L) {
      if (Array.isArray(v)) v.forEach((q, i) => u.value[i].copy(q));
      else if (v && v.copy && u.value.copy) u.value.copy(v);
      else u.value = v;
    }
  };
}
// roadlands.js puts its way of laying other shapes of ground here
export const OWN = { base: null, sea: { reeds: 'back', abbey: 'back', weir: 'deck', deep: 'open' } };
export class World {
  constructor(scene) {
    this.scene = scene;
    this.g = null;
    this.id = null;
    this.key = null;
    this.t = 0;
    this.ii = 0;
    this.al = 0;
    this.surge = 0;
    this.phaseTo = 0;
    this.calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.fg = [1, -1].map((s) => {
      const m = new THREE.Mesh(new THREE.BufferGeometry(), fgMat());
      m.frustumCulled = false;
      m.renderOrder = 30;
      m.material.uniforms.uK.value.set(s, 1, 1, 0);
      m.visible = false;
      scene.add(m);
      return m;
    });
  }
  // room: which of the floor's rooms this is. master: the master's key, when this is their seat.
  // g: the shape of the ground, if it is not the usual oval (LAND in roadsim.js)
  set(id, room = 0, master = null, g0 = null) {
    this.args = [id, room, master, g0]; // for whoever goes somewhere else and wants to come back (menuyard.js)
    const set = ROOMSET[id],
      v = room % set.length,
      air = AIRS.of ? AIRS.of(id) : null,
      D0 = master ? SEAT[id] : set[v],
      D1 = g0 && OWN.base && !D0.base ? { ...D0, base: OWN.base(g0, OWN.sea[id] || 'open') } : D0,
      D = air ? { ...D1, sun: AIRS.sun(D1, id, air) } : D1,
      key = id + (master || v) + (g0 || ''),
      ak = air ? air.h + air.w + air.a : '';
    if (this.key === key && this.ak === ak) return this.rest();
    this.ak = ak;
    this.air = air;
    this.v = master ? 'm' : v;
    this.id = id;
    this.key = key;
    if (this.g) {
      this.scene.remove(this.g);
      this.g.traverse((o) => {
        if (o.geometry && o.geometry !== QUAD && !o.userData.keep) o.geometry.dispose();
      });
    }
    const P0 = { ...PAL[id], ...D.pal },
      P = (this.P = air ? AIRS.dress(P0, id, air) : P0),
      g = (this.g = new THREE.Group());
    this.D = D;
    this.scene.add(g);
    G.uFog.value.set(P.fog);
    LIFE.uSky.value.set(P.fog);
    G.uShCol.value.set(P.sh);
    G.uOut.value.set(P.out);
    G.uUnder.value.set(P.floor);
    // on a dark floor the edge of a mark is pale, and you are a lighter purple
    const f = G.uUnder.value,
      dark = f.r * 0.3 + f.g * 0.59 + f.b * 0.11 < 0.45;
    G.uEdge.value.set(dark ? 0xfff4dc : 0x1a0d2b);
    G.uLift.value = dark ? 1 : 0;
    this.scene.background = C(P.fog);
    this.phaseTo = WPH.value = 0;
    FLOCK.uFly.value = 99;
    this.movers = [];
    this.steam = [];
    this.perch = [];
    const add = (geo, mat, o = 0, keep = true) => {
      const m = new THREE.Mesh(geo, mat);
      m.frustumCulled = false;
      m.renderOrder = o;
      m.userData.keep = keep;
      g.add(m);
      return m;
    };
    // nearest first: whatever a body or the floor already covers is never painted twice
    const sky = add(SKYG, skyMat(), 0.4);
    sky.position.set(0, 26, -74);
    sky.material.uniforms.a.value.set(P.fog);
    sky.material.uniforms.b.value.set(P.fog).lerp(C(id === 'deep' ? P.wave : 0xffffff), id === 'deep' ? 0.35 : 0.3);
    const own = D.base && D.base(this, P, add, D.floor, master ? id + 'm' : key); // ground of another shape: roadlands.js
    const wm = waterMat(D.water ?? 0),
      wu = wm.uniforms;
    wu.a.value.set(P.water);
    wu.b.value.set(P.wave);
    wu.c.value.set(P.water).multiplyScalar(0.78);
    if (!own) {
      this.water = add(QUAD, wm, 0.3);
      this.water.position.y = -0.7;
    }
    const side = add(EDGEG, edgeMat(), 0.25);
    side.visible = !own;
    side.scale.set(RX, 1, RZ);
    side.position.y = -0.385;
    side.material.uniforms.a.value.set(P.edge);
    const fm = floorMat(own ? 'none' : master ? id + 'm' : key, own ? '' : D.floor, id),
      fu = fm.uniforms;
    fu.a.value.set(P.floor);
    fu.b.value.set(P.line);
    fu.c.value.set(P.edge);
    fu.d.value.set(P.sh).lerp(C(0xffffff), 0.78);
    const top = add(QUAD, fm, 0.2);
    top.visible = !own;
    const S = D.sun,
      sm = sunMat(D.mouth ? 1 : 0);
    sm.uniforms.a.value.set(P.sun);
    sm.uniforms.b.value.set(D.mouth ? 0xf0344a : C(P.sun).lerp(C(P.fog), 0.45));
    this.suns = [S, S[3] && [-S[0], S[1], S[3]]].filter(Boolean).map((q) => {
      const s = add(DISC, sm, -5);
      s.position.set(q[0], q[1], -60);
      s.scale.setScalar(q[2]);
      return s;
    });
    this.sun = this.suns[0];
    let s = 7 + v * 131 + (master ? 977 : 0);
    const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5; i++) R();
    // shapes passing under the water
    const fk = cache(
      'fish',
      () =>
        new THREE.MeshBasicMaterial({
          side: THREE.DoubleSide,
          forceSinglePass: true, // or three.js draws it twice, and works out its shader again both times, every frame
          transparent: true,
          opacity: 0.75,
          depthWrite: false,
          toneMapped: false,
        }),
    );
    fk.color.set(P.water).multiplyScalar(0.6);
    this.fish = [];
    for (let i = 0; i < 6; i++) {
      const f = add(FISH, fk),
        big = i === 0;
      f.position.y = -0.66;
      f.userData = {
        keep: true,
        r: 11.5 + R() * 9,
        a: R() * TAU,
        v: (0.05 + R() * 0.07) * (R() < 0.5 ? -1 : 1) * (big ? 0.4 : 1),
        s: big ? 3.4 : 0.7 + R() * 0.6,
      };
      f.scale.setScalar(f.userData.s);
      this.fish.push(f);
    }
    const mid = new Kit(),
      far = new Kit();
    D.build(mid, far, R, P, this, master);
    if (AIRS.build) AIRS.build(this, far, R, P, id, air, D);
    if (AIRS.live) AIRS.live(this, id, P, air);
    this.far = far.flat();
    const near = mid.mesh();
    g.add(this.far, near);
    this.land = own ? [own[0], own[1], near, ...own.slice(2)] : [side, top, near];
    if (!this.calm)
      for (const w of air ? AIRS.fall(id, air, D) : D.wx ? [weather(D.wx, D.wxc)] : []) {
        w.userData.keep = true;
        g.add(w);
      }
    if (this.steam.length) this.puffs(g);
    if (this.perch.length) {
      const f = flock(...BIRD[id], this.perch);
      f.traverse((o) => (o.userData.keep = true));
      g.add(f);
    }
    this.fg.forEach((m, i) => {
      const k = new Kit(),
        a = C(P.out).getHex(),
        b = id === 'deep' ? 0xffc93d : C(P.out).lerp(C(P.prop), 0.75).getHex();
      FG[D.fg || 'reed'](k, R, a, b, i);
      m.geometry.dispose();
      m.geometry = k.geo();
    });
  }
  puffs(g) {
    const n = 5,
      b = new THREE.InstancedBufferGeometry(),
      q = new THREE.CircleGeometry(1, 14),
      at = [],
      rn = [];
    b.index = q.index;
    b.setAttribute('position', q.attributes.position);
    for (const p of this.steam)
      for (let i = 0; i < n; i++) {
        at.push(...p);
        rn.push((i + 0.37 * (p[0] % 1)) / n);
      }
    b.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(at), 4));
    b.setAttribute('rn', new THREE.InstancedBufferAttribute(new Float32Array(rn), 1));
    b.instanceCount = rn.length;
    const m = new THREE.Mesh(b, steamMat());
    m.material.uniforms.a.value.set(this.P.fog).lerp(C(0xffffff), 0.72);
    m.frustumCulled = false;
    m.renderOrder = -1.5;
    g.add(m);
  }
  // something hit something. s: 0.2 a good cut, 0.5 a break, 1 a master falling
  impact(x, z, s = 0.3) {
    if (this.calm) return;
    LIFE.uImp.value[(this.ii = (this.ii + 1) % 4)].set(x, z, this.t, s);
    if (s >= 0.4) {
      this.al = 2.2;
      if (FLOCK.uFly.value > 16) FLOCK.uFly.value = 0;
    }
  }
  phase(n) {
    this.phaseTo = this.D && this.D.mouth ? clamp((n - 1) / 2, 0, 1) : 0;
  }
  // undo whatever a scene did to the sky
  rest() {
    this.phaseTo = WPH.value = 0;
    this.suns.forEach((m, i) => {
      const S = this.D.sun;
      m.position.set(i ? -S[0] : S[0], S[1], -60);
      m.scale.setScalar(i ? S[3] : S[2]);
    });
    this.hush(0, 0);
    this.far.visible = true;
    this.dry(true);
  }
  // some scenes happen out on open water
  dry(on) {
    if (this.D && this.D.afloat) this.D.afloat(!on);
    this.land.forEach((o) => (o.visible = on));
  }
  // the sky (and whatever fades into it) goes over to another ink for a scene; 0 puts it back
  hush(col, k = 1, sun = null) {
    LIFE.uHush.value = this.id === 'deep' ? 0 : k * 0.45;
    const P = this.P,
      f = C(P.fog).lerp(C(col), k),
      u = skyMat().uniforms,
      m = this.sun.material.uniforms;
    for (const c of [LIFE.uSky.value, G.uFog.value, u.a.value, this.scene.background]) c.copy(f);
    u.b.value.copy(f).lerp(C(0xffffff), 0.16);
    const s = C(P.sun).lerp(C(sun ?? P.sun), k);
    m.a.value.copy(s);
    if (!this.D.mouth) m.b.value.copy(s).lerp(f, 0.45);
  }
  update(t) {
    const dt = clamp(t - this.t, 0, 0.1);
    this.t = t;
    G.uT.value = t;
    this.al = Math.max(0, this.al - dt);
    LIFE.uAl.value = damp(LIFE.uAl.value, this.al > 0.5 ? 1 : 0, this.al > 0.5 ? 14 : 2.2, dt);
    LIFE.uWind.value = this.calm ? 0 : (0.75 + 0.45 * Math.sin(t * 0.31)) * (AIRS.wind ? AIRS.wind(t) : 1);
    this.surge = this.D.surge && !this.calm ? Math.pow(Math.max(0, Math.sin(t * 0.7)), 5) : 0;
    LIFE.uSurge.value = this.surge;
    if (FLOCK.uFly.value < 90) FLOCK.uFly.value += dt;
    WPH.value = damp(WPH.value, this.phaseTo, 2, dt);
    const T = this.calm ? 20 : t;
    for (const m of this.movers) m.fn(m.o, T);
    if (!this.calm)
      this.fish.forEach((f, i) => {
        const u = f.userData,
          a = u.a + t * u.v;
        f.position.x = Math.sin(a) * u.r * 1.25;
        f.position.z = Math.cos(a) * u.r * 0.85;
        f.rotation.y = a + (u.v > 0 ? Math.PI / 2 : -Math.PI / 2) + 0.18 * Math.sin(t * 3 + i);
      });
  }
  // corner pieces slide out of frame before a fighter can stand behind them
  frame(cam, on, L, drift, dt) {
    this.fg.forEach((m) => {
      const u = m.material.uniforms.uK.value,
        w = 0.62 / cam.aspect;
      let hide = on && !this.unlit ? 0 : 1;
      if (on)
        for (const f of L)
          for (const y of [0, 2.2]) {
            _p.set(f.x, y, f.z).project(cam);
            if (_p.x * u.x > 1 - w * 1.5 && _p.y < -0.12) hide = 1;
          }
      u.y = cam.aspect;
      u.z = damp(u.z, hide, hide ? 11 : 2.5, dt);
      u.w = -drift * 0.012;
      m.visible = u.z < 0.97;
    });
  }
}
const DISC = new THREE.CircleGeometry(1, 64),
  SKYG = new THREE.PlaneGeometry(300, 84),
  EDGEG = new THREE.CylinderGeometry(1, 0.97, 0.75, 72);
