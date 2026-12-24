// A body is thirty small shapes, each drawn three times: ink, outline, shadow. This draws the whole body in three calls instead of
// ninety. The shapes stay in the scene and keep being moved, hidden and recoloured one by one; just before the picture is drawn, where
// they are and what colour they are goes into a small texture that one merged shape reads. Nothing that animates needs to know.
import * as THREE from 'three';
import { G, FSU, FSM, outM, shM } from './gfx.js';
const TX = 7, // texels a part: three rows of its matrix, what to draw, three inks
  LIVE = new Set();
const READ = `uniform highp sampler2D uP;attribute float aI;
vec4 T(int k){return texelFetch(uP,ivec2(k,int(aI+.5)),0);}
vec3 at(vec3 p){vec4 q=vec4(p,1.);return vec3(dot(T(0),q),dot(T(1),q),dot(T(2),q));}
vec3 turn(vec3 n){return vec3(dot(T(0).xyz,n),dot(T(1).xyz,n),dot(T(2).xyz,n));}
const vec4 AWAY=vec4(2.,2.,2.,1.);`;
const HOLE = `uniform vec4 uSee[2];uniform float uDot;
bool open(float o){if(o<.5)return false;vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(g)-.5);
for(int i=0;i<2;i++){vec4 s=uSee[i];if(s.w>0.&&1./gl_FragCoord.w<s.z&&dt>.72*smoothstep(.45,1.,length((gl_FragCoord.xy-s.xy)*vec2(1.,.8))/s.w))return true;}return false;}`;
// a bit of the hero's slime on somebody (slime.js): it lies on their own shape, runs down it, and has an edge and a shine
const GOO = `if(uGo[0].w+uGo[1].w+uGo[2].w>0.){float q=0.;for(int i=0;i<3;i++){vec3 e=vW-uGo[i].xyz;e.y*=e.y<0.?.45+.3*sin(vW.x*13.+vW.z*9.):1.3;q=max(q,uGo[i].w-length(e));}
if(q>0.){vec3 h=normalize(uL+normalize(vV));c=q<.035?uGoo*.35:lit>.5?uGoo:uGoo*.62;c=mix(c,vec3(1.),step(.9,dot(n,h))*step(.05,q));}}`,
  FSG = FSM.replace('float f=1.', GOO + 'float f=1.');
const inkMat = (hole, side, goo) =>
  new THREE.ShaderMaterial({
    side,
    uniforms: {
      uP: { value: null },
      uFog: G.uFog,
      uMid: G.uMid,
      uL: G.uL,
      uDot: G.uDot,
      uSil: G.uSil,
      uSee: G.uSee,
      uGo: { value: goo },
      uGoo: G.uGoo,
    },
    vertexShader: `${READ}
attribute vec3 aC;varying vec3 vN,vV,vW,vC;flat varying vec4 A,B,D;flat varying float vO;
void main(){vec4 f=T(3);if(f.x<.5){gl_Position=AWAY;return;}A=T(4);B=T(5);D=T(6);vO=f.w;vC=aC;
vW=at(position);vN=normalize(turn(normal));vV=normalize(cameraPosition-vW);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader:
      (hole ? HOLE : 'uniform float uDot;') +
      FSU.replace(/uniform vec3 [^;]+;uniform float [^;]+;/, 'uniform vec3 uFog,uL,uGoo;uniform vec4 uGo[3];') +
      `flat varying vec4 A,B,D;flat varying float vO;
#define uCol A.rgb
#define uGloss A.a
#define uShade B.rgb
#define uGlow B.a
#define uRim D.rgb
#define uFlash D.a
#define uAlpha 1.
void main(){${hole ? 'if(open(vO))discard;' : ''}${FSG}}`,
  });
const edgeMat = (hole) =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uP: { value: null }, uOut: G.uOut, uFog: G.uFog, uMid: G.uMid, uW: outM.uniforms.uW, uDot: G.uDot, uSee: G.uSee },
    vertexShader: `${READ}
uniform vec2 uMid;uniform float uW;varying float vD;flat varying float vO;void main(){vec4 f=T(3);if(f.y<.5){gl_Position=AWAY;return;}vO=f.w;vec3 w=at(position)+normalize(turn(normal))*uW;vD=length(w.xz-uMid);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `${hole ? HOLE : ''}uniform vec3 uOut,uFog;varying float vD;flat varying float vO;void main(){${hole ? 'if(open(vO))discard;' : ''}gl_FragColor=vec4(mix(uOut,uFog,smoothstep(15.,46.,vD)),1.);}`,
  });
const shadeMat = () => {
  const m = shM.clone();
  m.uniforms = { uP: { value: null }, uL: G.uL, uC: G.uShCol };
  m.vertexShader = `${READ}
uniform vec3 uL;void main(){if(T(3).z<.5){gl_Position=AWAY;return;}vec3 w=at(position);w.xz-=uL.xz/uL.y*max(w.y,0.);w.y=.02;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  return m;
};
// one or more groups drawn together. o: { g, w } like a body, or { g } alone. o.solid: never opens up
export function batch(o) {
  o.bt = { L: [], roots: [o.g, o.w].filter(Boolean), M: null, solid: 0, goo: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) };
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
  b.mats = [
    inkMat(0, f, b.goo),
    edgeMat(0),
    shadeMat(),
    inkMat(0, d, b.goo),
    inkMat(1, f, b.goo),
    edgeMat(1),
    0,
    inkMat(1, d, b.goo),
  ];
  b.mats.forEach((m) => m && (m.uniforms.uP.value = b.tex));
  b.M = b.mats.slice(0, 4).map((mat, k) => {
    const g = new THREE.BufferGeometry();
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
  if (all || part)
    for (const a of [A.position, A.normal]) {
      if (all) a.clearUpdateRanges();
      else if (!a.updateRanges.length) a.addUpdateRange(0, b.dynN * 3);
      a.needsUpdate = true;
    }
  const h = !b.solid && G.uSee.value.some((q) => q.w > 0) ? 4 : 0;
  b.M.forEach((m, k) => {
    m.visible = !!any[k % 3] && m.geometry.index.count > 0;
    if (k !== 2) m.material = b.mats[k + h];
  });
}
const shown = (o) => {
  for (; o; o = o.parent) {
    if (!o.visible) return false;
    if (o.isScene) return true;
  }
  return false;
};
// called once a frame, after everything has been moved and before it is drawn
export function gather() {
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
