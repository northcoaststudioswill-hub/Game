// A body is thirty small shapes, each drawn three times: ink, outline, shadow. This draws the whole body in three calls instead of
// ninety. The shapes stay in the scene and keep being moved, hidden and recoloured one by one; just before the picture is drawn, where
// they are and what colour they are goes into a small texture that one merged shape reads. Nothing that animates needs to know.
import * as THREE from 'three';
import { G, FSU, FSM, outM, shM } from './gfx.js';
const TX = 7, // texels a part: three rows of its matrix, what to draw, three inks
  LIVE = new Set();
// what a fight has done to somebody (hitbody.js), for all of them at once, whatever they are made of:
//   uHk  the top of them gives and comes back: how far (x, z), from what height, and one over how tall
//   uHd, uHe  two dents: where and how wide, and which way and how deep
//   uHn, uHa, uHb  up to eight marks: where and how big, and which way they run and what sort: 1 a cut, 2 a crack, 3 a dent's edge,
//     4 a hole, 5 a burn, 6 a tear, 7 a piece gone out of it
//   and for the last moment of somebody small, two halves: uHp the line between them, uHq where each has got to, uHi what is inside
const MARKS = 8;
const READ = `uniform highp sampler2D uP;attribute float aI;uniform vec4 uHk;uniform vec4 uHd[2];uniform vec3 uHe[2];
vec4 T(int k){return texelFetch(uP,ivec2(k,int(aI+.5)),0);}
vec3 at(vec3 p){vec4 q=vec4(p,1.);vec3 w=vec3(dot(T(0),q),dot(T(1),q),dot(T(2),q));
float h=max(0.,w.y-uHk.z)*uHk.w;w.xz+=uHk.xy*h*h;
for(int i=0;i<2;i++)if(uHd[i].w>0.){float k=1.-min(1.,length(w-uHd[i].xyz)/uHd[i].w);w+=uHe[i]*k*k*(3.-2.*k);}return w;}
vec3 turn(vec3 n){return vec3(dot(T(0).xyz,n),dot(T(1).xyz,n),dot(T(2).xyz,n));}
const vec4 AWAY=vec4(2.,2.,2.,1.);`;
const HOLE = `uniform vec4 uSee[2];uniform float uDot;
bool open(float o){if(o<.5)return false;vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(g)-.5);
for(int i=0;i<2;i++){vec4 s=uSee[i];if(s.w>0.&&1./gl_FragCoord.w<s.z&&dt>.72*smoothstep(.45,1.,length((gl_FragCoord.xy-s.xy)*vec2(1.,.8))/s.w))return true;}return false;}`;
// a bit of the hero's slime on somebody (slime.js): it lies on their own shape, runs down it, and has an edge and a shine
const GOO = `if(uGo[0].w+uGo[1].w+uGo[2].w>0.){float q=0.;for(int i=0;i<3;i++){vec3 e=vW-uGo[i].xyz;e.y*=e.y<0.?.45+.3*sin(vW.x*13.+vW.z*9.):1.3;q=max(q,uGo[i].w-length(e));}
if(q>0.){vec3 h=normalize(uL+normalize(vV));c=q<.035?uGoo*.35:lit>.5?uGoo:uGoo*.62;c=mix(c,vec3(1.),step(.9,dot(n,h))*step(.05,q));}}`,
  // u goes along the mark and v across it. Everything is ink or the lip of something, and there is not one slow sum in it
  WOUND = `if(uHn>0){vec3 Hm=uCol*vC;for(int i=0;i<${MARKS};i++){if(i>=uHn)break;vec3 e=vW-uHa[i].xyz;float R=uHa[i].w,q2=dot(e,e);if(q2>R*R)continue;
vec3 t=uHb[i].xyz;float k=uHb[i].w,u=dot(e,t)/R,v=dot(e,cross(n,t))/R,o=abs(v);
if(k<1.5||(k>5.5&&k<6.5)){float j=k>5.5?abs(fract(u*4.+.2)-.5)*.16:0.,w=(k>5.5?.15:.085)*(1.-u*u)-j;if(o<w)c=v>w*.3?mix(Hm,vec3(1.),.7):uHo;else if(o<w+.045&&v<0.)c=uHo;}
else if(k<2.5){float z=(abs(fract(u*2.3+.13)-.5)-.25)*.62,w=.055*(1.-abs(u));bool a=abs(v-z)<w;float p=v-z;a=a||(u>.08&&abs(p-(u-.08)*.85)<w*.8)||(u<-.1&&abs(p+(u+.1)*1.05)<w*.8)||(abs(u+.34)<w*.7&&p>0.&&p<.4);if(a)c=uHo;else if(abs(v-z+.05)<w)c=mix(c,vec3(1.),.4);}
else if(k<3.5){float r=sqrt(q2)/R;if(r<.92&&v*.55+u*.2<-.12-(.42-dt)*.25)c=mix(uShade*.7,Hm,.2);else if(r>.8&&r<.9&&v>.1)c=mix(Hm,vec3(1.),.5);}
else if(k<4.5){float r=sqrt(q2)/R;if(r<.42)c=uShade*.3;else if(r<.6)c=uHo;else if(r<.74&&v>0.)c=mix(Hm,vec3(1.),.6);}
else if(k>6.5){float r=max(max(abs(u+.12*v),abs(.5*u+.87*v)),abs(.62*u-.8*v))+.1*step(0.,u-v);if(r<.56)c=dt<.3?uHo:mix(uShade*.45,uHo,.45);else if(r<.63)c=uHo;else if(r<.78&&v<.1)c=mix(Hm,vec3(1.),.65);else if(r<.83)c=uHo;}
else{float r=sqrt(q2)/R+(abs(fract(u*2.7+v)-.5)-.25)*.3;if(r<.62)c=uHo;else if(r<.8&&dt<.42)c=mix(uHo,uCol,.35);else if(r<.86)c=vec3(1.,.55,.2);}}}`,
  FSG = FSM.replace('float f=1.', WOUND + GOO + 'float f=1.');
// cut in two: which half this is, and how far from the line
const HALF = `uniform vec4 uHp;uniform mat4 uHq[2];varying float vQ;
vec3 half2(vec3 w,inout vec3 m){float s=float(gl_InstanceID)*2.-1.;vQ=(dot(w,uHp.xyz)-uHp.w)*s;m=mat3(uHq[gl_InstanceID])*m;return (uHq[gl_InstanceID]*vec4(w,1.)).xyz;}
`,
  HALFV = `vec3 hm=vec3(0.,1.,0.);`;
const inkMat = (hole, side, goo, hit, two) =>
  new THREE.ShaderMaterial({
    side: two ? THREE.DoubleSide : side,
    uniforms: {
      uP: { value: null },
      ...hit,
      uHo: G.uOut,
      uFog: G.uFog,
      uMid: G.uMid,
      uL: G.uL,
      uDot: G.uDot,
      uSil: G.uSil,
      uSee: G.uSee,
      uGo: { value: goo },
      uGoo: G.uGoo,
    },
    vertexShader: `${READ}${two ? HALF : ''}
attribute vec3 aC;varying vec3 vN,vV,vW,vC;flat varying vec4 A,B,D;flat varying float vO;
void main(){vec4 f=T(3);if(f.x<.5){gl_Position=AWAY;return;}A=T(4);B=T(5);D=T(6);vO=f.w;vC=aC;
vW=at(position);vN=normalize(turn(normal));vec3 g=vW;${two ? 'g=half2(vW,vN);' : ''}vV=normalize(cameraPosition-g);gl_Position=projectionMatrix*viewMatrix*vec4(g,1.);}`,
    fragmentShader:
      (hole ? HOLE : 'uniform float uDot;') +
      (two ? 'varying float vQ;uniform vec3 uHi;' : '') +
      FSU.replace(
        /uniform vec3 [^;]+;uniform float [^;]+;/,
        `uniform vec3 uFog,uL,uGoo,uHo;uniform vec4 uGo[3];uniform int uHn;uniform vec4 uHa[${MARKS}],uHb[${MARKS}];`,
      ) +
      `flat varying vec4 A,B,D;flat varying float vO;
#define uCol A.rgb
#define uGloss A.a
#define uShade B.rgb
#define uGlow B.a
#define uRim D.rgb
#define uFlash D.a
#define uAlpha 1.
void main(){${hole ? 'if(open(vO))discard;' : ''}${two ? 'if(vQ<0.)discard;' : ''}${FSG}${two ? 'if(!gl_FrontFacing)gl_FragColor=vec4(mix(uHi*.72,uHi,step(.5,fract(length(gl_FragCoord.xy)/uDot*.17)+lit*.4)),1.);if(vQ<.035)gl_FragColor=vec4(uHo,1.);' : ''}}`,
  });
const edgeMat = (hole, hit, two) =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uP: { value: null },
      ...hit,
      uOut: G.uOut,
      uFog: G.uFog,
      uMid: G.uMid,
      uW: outM.uniforms.uW,
      uDot: G.uDot,
      uSee: G.uSee,
    },
    vertexShader: `${READ}${two ? HALF : ''}
uniform vec2 uMid;uniform float uW;varying float vD;flat varying float vO;void main(){vec4 f=T(3);if(f.y<.5){gl_Position=AWAY;return;}vO=f.w;vec3 w=at(position)+normalize(turn(normal))*uW;${two ? HALFV + 'w=half2(w,hm);' : ''}vD=length(w.xz-uMid);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `${hole ? HOLE : ''}${two ? 'varying float vQ;' : ''}uniform vec3 uOut,uFog;varying float vD;flat varying float vO;void main(){${hole ? 'if(open(vO))discard;' : ''}${two ? 'if(vQ<0.)discard;' : ''}gl_FragColor=vec4(mix(uOut,uFog,smoothstep(15.,46.,vD)),1.);}`,
  });
const shadeMat = (hit, two) => {
  const m = shM.clone();
  m.uniforms = { uP: { value: null }, ...hit, uL: G.uLs, uC: G.uShCol };
  if (two) m.fragmentShader = m.fragmentShader.replace('void main(){', 'varying float vQ;void main(){if(vQ<0.)discard;');
  m.vertexShader = `${READ}${two ? HALF : ''}
uniform vec3 uL;void main(){if(T(3).z<.5){gl_Position=AWAY;return;}vec3 w=at(position);${two ? HALFV + 'w=half2(w,hm);' : ''}w.xz-=uL.xz/uL.y*max(w.y,0.);w.y=.02;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  return m;
};
// one or more groups drawn together. o: { g, w } like a body, or { g } alone. o.solid: never opens up
const v4 = (n) => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 0)),
  marks = () => ({
    uHk: { value: new THREE.Vector4(0, 0, 0, 0.45) },
    uHd: { value: v4(2) },
    uHe: { value: [new THREE.Vector3(), new THREE.Vector3()] },
    uHn: { value: 0 },
    uHa: { value: v4(MARKS) },
    uHb: { value: v4(MARKS) },
    uHp: { value: new THREE.Vector4(0, 1, 0, 0) },
    uHq: { value: [new THREE.Matrix4(), new THREE.Matrix4()] },
    uHi: { value: new THREE.Color(0xfff4dc) },
  });
// the shaders for two halves, and for somebody large opening up in front of whoever is behind them, for warm.js: built once, so that nobody waits for them in a fight
export function halves(g) {
  const h = marks(),
    q = new THREE.PlaneGeometry(0.1, 0.1);
  q.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(12).fill(1), 3));
  q.setAttribute('aI', new THREE.BufferAttribute(new Float32Array(4), 1));
  const goo = v4(3),
    tex = new THREE.DataTexture(new Float32Array(TX * 4), TX, 1, THREE.RGBAFormat, THREE.FloatType);
  [
    inkMat(0, 0, goo, h, 1),
    edgeMat(0, h, 1),
    shadeMat(h, 1),
    inkMat(1, THREE.FrontSide, goo, h),
    inkMat(1, THREE.DoubleSide, goo, h),
    inkMat(0, THREE.DoubleSide, goo, h),
    edgeMat(1, h),
  ].forEach((m) => {
    m.uniforms.uP.value = tex;
    const o = new THREE.Mesh(q, m);
    o.frustumCulled = false;
    g.add(o);
  });
}
export function batch(o) {
  o.bt = {
    L: [],
    roots: [o.g, o.w].filter(Boolean),
    M: null,
    solid: 0,
    goo: v4(3),
    hit: marks(),
    two: 0, // in two halves
  };
  o.bt.roots.forEach((r) => (r.userData.bt = 1));
  LIVE.add(o);
  return o;
}
// back to one by one, or gone
export function unbatch(o) {
  const b = o.bt;
  if (!b) return;
  LIVE.delete(o);
  drop(b);
  b.L.forEach((p) => [p.m, p.o, p.s].forEach((q) => q && q.layers.enable(0)));
  b.roots.forEach((r) => (r.userData.bt = 0));
  o.bt = null;
}
function drop(b) {
  if (!b.M) return;
  b.M.forEach((m) => {
    m.removeFromParent();
    m.geometry.dispose();
  });
  b.mats.forEach((m) => m && m.dispose());
  b.tex.dispose();
  b.M = null;
}
const F = []; // this body's parts, in order, as found this frame
let n = 0;
function walk(o, on, top) {
  if (o.userData.bt && !top) return;
  if (o.userData.btm) return;
  on = on && o.visible;
  const m = o.material;
  if (o.isMesh && !o.isInstancedMesh && m.ink) {
    const f = F[n] || (F[n] = {});
    n++;
    f.m = o;
    f.on = on;
    f.o = f.s = null;
    for (const c of o.children) {
      if (c.material === outM) f.o = c;
      else if (c.material === shM) f.s = c;
    }
  }
  const C = o.children;
  for (let i = 0; i < C.length; i++)
    if (C[i].children.length || (C[i].material !== outM && C[i].material !== shM)) walk(C[i], on);
}
const dyn = (g) => g.attributes.position.usage === THREE.DynamicDrawUsage;
function build(b) {
  drop(b);
  // the shapes that are rebuilt every frame go first, so only they are sent again
  b.L = F.slice(0, n)
    .map((f, i) => ({ m: f.m, o: f.o, s: f.s, g: f.m.geometry, i, d: dyn(f.m.geometry), v: -1, c: -1 }))
    .sort((x, y) => y.d - x.d || x.i - y.i);
  let V = 0;
  const I = [[], [], [], []]; // ink, outline, shadow, and ink on things seen from both sides
  b.L.forEach((p) => {
    const a = p.g.attributes.position.count,
      ix = p.g.index;
    p.at = V;
    p.n = a;
    const N = ix ? ix.count : a;
    for (let k = 0; k < 3; k++)
      if (!k || (k === 1 ? p.o : p.s)) {
        const to = I[!k && p.m.material.side === THREE.DoubleSide ? 3 : k];
        for (let i = 0; i < N; i++) to.push((ix ? ix.array[i] : i) + V);
      }
    V += a;
    [p.m, p.o, p.s].forEach((q) => q && q.layers.disableAll());
  });
  b.dynN = b.L.filter((p) => p.d).reduce((s, p) => s + p.n, 0);
  const at = (z, u) => new THREE.BufferAttribute(new Float32Array(V * z), z).setUsage(u || THREE.StaticDrawUsage),
    A = (b.A = { position: at(3, THREE.DynamicDrawUsage), normal: at(3, THREE.DynamicDrawUsage), aC: at(3), aI: at(1) });
  A.aC.array.fill(1);
  b.L.forEach((p, r) => A.aI.array.fill(r, p.at, p.at + p.n));
  b.row = new Float32Array(b.L.length * TX * 4);
  b.tex = new THREE.DataTexture(b.row, TX, Math.max(1, b.L.length), THREE.RGBAFormat, THREE.FloatType);
  // the ones that can open up throw pixels away, which stops a graphics card skipping hidden ones, so they are only used when needed
  const f = THREE.FrontSide,
    d = THREE.DoubleSide;
  const h = b.hit;
  b.mats = [
    inkMat(0, f, b.goo, h),
    edgeMat(0, h),
    shadeMat(h),
    inkMat(0, d, b.goo, h),
    inkMat(1, f, b.goo, h),
    edgeMat(1, h),
    0,
    inkMat(1, d, b.goo, h),
  ];
  b.half = null;
  b.mats.forEach((m) => m && (m.uniforms.uP.value = b.tex));
  b.M = b.mats.slice(0, 4).map((mat, k) => {
    const g = new THREE.InstancedBufferGeometry(); // one of them, or two halves of one
    g.instanceCount = 1;
    for (const q in A) if (k % 3 === 0 || q !== 'aC') if (k !== 2 || q !== 'normal') g.setAttribute(q, A[q]);
    g.setIndex(I[k]);
    const m = new THREE.Mesh(g, mat);
    m.frustumCulled = false;
    m.userData.btm = 1;
    m.renderOrder = k === 2 ? 1 : 0;
    b.roots[b.roots.length - 1].add(m);
    m.updateMatrixWorld();
    return m;
  });
}
function fill(b) {
  const A = b.A,
    R = b.row;
  let part = 0,
    all = 0,
    any = [0, 0, 0];
  b.L.forEach((p, r) => {
    const g = p.g.attributes;
    if (g.position.version !== p.v) {
      p.v = g.position.version;
      A.position.array.set(g.position.array, p.at * 3);
      A.normal.array.set(g.normal.array, p.at * 3);
      p.d ? (part = 1) : (all = 1);
    }
    if (g.aC && g.aC.version !== p.c) {
      p.c = g.aC.version;
      A.aC.array.set(g.aC.array, p.at * 3);
      A.aC.needsUpdate = true;
    }
    const f = F[p.i],
      e = p.m.matrixWorld.elements,
      u = p.m.material.uniforms,
      j = r * TX * 4,
      on = f.on ? 1 : 0;
    R[j] = e[0];
    R[j + 1] = e[4];
    R[j + 2] = e[8];
    R[j + 3] = e[12];
    R[j + 4] = e[1];
    R[j + 5] = e[5];
    R[j + 6] = e[9];
    R[j + 7] = e[13];
    R[j + 8] = e[2];
    R[j + 9] = e[6];
    R[j + 10] = e[10];
    R[j + 11] = e[14];
    any[0] |= R[j + 12] = on;
    any[1] |= R[j + 13] = on && p.o && p.o.visible ? 1 : 0;
    any[2] |= R[j + 14] = on && p.s && p.s.visible ? 1 : 0;
    R[j + 15] = b.solid ? 0 : 1;
    if (!on) return;
    let c = u.uCol.value;
    R[j + 16] = c.r;
    R[j + 17] = c.g;
    R[j + 18] = c.b;
    R[j + 19] = u.uGloss.value;
    c = u.uShade.value;
    R[j + 20] = c.r;
    R[j + 21] = c.g;
    R[j + 22] = c.b;
    R[j + 23] = u.uGlow.value;
    c = u.uRim.value;
    R[j + 24] = c.r;
    R[j + 25] = c.g;
    R[j + 26] = c.b;
    R[j + 27] = u.uFlash.value;
  });
  if (any[0]) b.tex.needsUpdate = true;
  if (b.sore || b.dents) sore(b);
  if (all || part)
    for (const a of [A.position, A.normal]) {
      if (all) a.clearUpdateRanges();
      else if (!a.updateRanges.length) a.addUpdateRange(0, b.dynN * 3);
      a.needsUpdate = true;
    }
  const h = !b.solid && G.uSee.value.some((q) => q.w > 0) ? 4 : 0;
  if (b.two && !b.half) {
    b.half = [inkMat(0, 0, b.goo, b.hit, 1), edgeMat(0, b.hit, 1), shadeMat(b.hit, 1)];
    b.half.forEach((m) => (m.uniforms.uP.value = b.tex));
    b.mats.push(...b.half);
  }
  b.M.forEach((m, k) => {
    m.visible = !!any[k % 3] && m.geometry.index.count > 0;
    m.geometry.instanceCount = b.two ? 2 : 1;
    if (b.two) m.material = b.half[k % 3];
    else if (k !== 2) m.material = b.mats[k + h];
    else m.material = b.mats[2];
  });
}
// where the marks have got to, now that everything has been moved. Each stays on the part it was made in
const _v = new THREE.Vector3(),
  _w = new THREE.Vector3();
function sore(b) {
  const H = b.hit,
    k = H.uHk.value,
    put = (q) => {
      _v.copy(q.p).applyMatrix4(q.m.matrixWorld);
      const h = Math.max(0, _v.y - k.z) * k.w;
      _v.x += k.x * h * h;
      _v.z += k.y * h * h;
      _w.copy(q.d).transformDirection(q.m.matrixWorld);
    };
  let n = 0;
  for (const q of b.sore || []) {
    if (!q.m.visible) continue;
    put(q);
    H.uHa.value[n].set(_v.x, _v.y, _v.z, q.R);
    H.uHb.value[n++].set(_w.x, _w.y, _w.z, q.k);
  }
  H.uHn.value = n;
  for (let i = 0; i < 2; i++) {
    const q = b.dents && b.dents[i];
    if (!q) {
      H.uHd.value[i].w = 0;
      continue;
    }
    put(q);
    H.uHd.value[i].set(_v.x, _v.y, _v.z, q.R);
    // inwards: across the way it runs, and away from whoever did it
    H.uHe.value[i].copy(q.in).transformDirection(q.m.matrixWorld).multiplyScalar(q.deep);
  }
}
let into = null; // which scene is being drawn: there is another one behind the menus (menustand.js)
const shown = (o) => {
  for (; o; o = o.parent) {
    if (!o.visible) return false;
    if (o.isScene) return !into || o === into;
  }
  return false;
};
// called once a frame, after everything has been moved and before it is drawn
export function gather(_, scene) {
  into = scene || null;
  for (const o of LIVE) {
    const b = o.bt;
    if (!b.roots.some(shown)) continue;
    n = 0;
    for (const r of b.roots) walk(r, shown(r.parent), true);
    let same = b.M && b.L.length === n;
    if (same) for (const p of b.L) if (F[p.i].m !== p.m || p.m.geometry !== p.g) same = false;
    if (!n) {
      drop(b);
      b.L = [];
      continue;
    }
    if (!same) build(b);
    fill(b);
  }
}
export function install(R, scene) {
  if (!R.capabilities.isWebGL2) return LIVE.clear();
  scene.onBeforeRender = gather;
}
