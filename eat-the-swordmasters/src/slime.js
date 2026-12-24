// What you are made of. Goo is one body: a head, a web, sixteen arms, and whatever strings and drops are hanging off it, all in a
// single shape that is worked out again every frame and drawn see-through in four calls. Wet is what it leaves on everything else.
// Rules of this file: nothing here changes a fight, and nothing is made while one is going on.
import * as THREE from 'three';
import { C, V, G, QUAD, clamp, lerp, damp, TAU } from './gfx.js';
const { sin, cos, PI, abs, max, min, hypot, exp, sqrt, random } = Math;
const LIMBS = 16, // eight legs, six round the mouth, two for swords
  STR = 14, // strings and drops
  ITEMS = 10;
let lean = false, // is the machine struggling?
  star = null; // whoever is cut finely while it is
const lip = new WeakMap();
// 1: only whoever is biggest in the picture is cut finely. 2: nobody is, unless they fill it (the title, somebody's face)
export const thrift = (on) => (lean = on);
// how finely it is all cut: once for a fight, and once for when you fill the picture. Which corner belongs to which triangle never
// changes, so every body shares it. HU, HV: the head, round and up. SEG, RAD: a limb, along and round. WU, WV: the web. SS, SR: a string
const cutTo = (HU, HV, SEG, RAD, WU, WV, SS, SR) => {
  const nHead = (HU + 1) * (HV + 1),
    oL = nHead,
    oW = oL + LIMBS * (SEG + 1) * RAD,
    oS = oW + WU * WV,
    N = oS + STR * (SS + 1) * SR,
    I = [];
  for (let j = 0; j < HV; j++)
    for (let i = 0; i < HU; i++) {
      const a = j * (HU + 1) + i,
        b = a + HU + 1;
      if (j) I.push(a, b, a + 1);
      if (j < HV - 1) I.push(a + 1, b, b + 1);
    }
  const tube = (o, n, S, R) => {
    for (let i = 0; i < n; i++)
      for (let s = 0; s < S; s++)
        for (let r = 0; r < R; r++) {
          const a = o + (i * (S + 1) + s) * R + r,
            b = o + (i * (S + 1) + s) * R + ((r + 1) % R);
          I.push(a, b, a + R, b, b + R, a + R);
        }
  };
  tube(oL, LIMBS, SEG, RAD);
  for (let r = 0; r < WV - 1; r++)
    for (let i = 0; i < WU; i++) {
      const a = oW + r * WU + i,
        b = oW + r * WU + ((i + 1) % WU);
      I.push(a, a + WU, b, b, a + WU, b + WU);
    }
  tube(oS, STR, SS, SR);
  const round = (n) => Float64Array.from({ length: n * 2 }, (_, i) => (i & 1 ? sin : cos)(((i >> 1) / n) * TAU));
  return {
    HU,
    HV,
    SEG,
    RAD,
    WU,
    WV,
    SS,
    SR,
    nHead,
    oL,
    oW,
    oS,
    N,
    I: new Uint16Array(I),
    CR: round(RAD),
    CS: round(SR),
    spare: [],
  };
};
const FAR = cutTo(26, 18, 20, 8, 32, 6, 8, 6),
  NEAR = cutTo(52, 36, 48, 20, 96, 12, 16, 14);
// aK: how much this is head (1) and not limb (0). aT: how thick its ink is, how far along it is, and which way round it that is.
// aG: which way round the light is, there. Worked out for the curve and not for the flat bits it is made of, so the shine has no corners
const VERT = `attribute vec3 aC;attribute float aK;attribute vec2 aG;attribute vec4 aT;uniform mat4 uHi;varying vec3 vN,vV,vW,vC,vP,vR;varying vec4 vT;varying vec2 vG;varying float vK;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vV=cameraPosition-w.xyz;vC=aC;vK=aK;vT=aT;vG=aG;
vP=(uHi*vec4(position,1.)).xyz;vR=-(mat3(uHi)*vV);vV=normalize(vV);gl_Position=projectionMatrix*viewMatrix*w;}`;
// Light goes in at the top left and comes out at the far side, so: a hard white wet mark, the body, a band of shade, and a glow where
// the light leaves. The middle is a window: what is behind you shows through it, and what is inside you floats in it.
const FRAG = `uniform vec2 uMid;uniform vec3 uDeep,uGlowC,uRim,uFog,uL,uUnder;uniform float uLift,uFlash,uDot,uA,uT,uOpen,uNear;uniform vec4 uSil;uniform vec4 uSee[2];
uniform vec4 uIt[${ITEMS}],uIc[${ITEMS}];uniform float uIr[${ITEMS}];
varying vec3 vN,vV,vW,vC,vP,vR;varying vec4 vT;varying vec2 vG;varying float vK;
vec4 thing(float k,vec2 p,vec3 c){float l=length(p);vec3 D=c*uDeep*.55;
if(k<.5){float a=step(.7,l)*step(l,.97)+step(length(p-vec2(-.3,.32)),.2);return vec4(mix(c,vec3(1.),.75),min(a,1.));}
if(k<1.5){vec2 q=p*vec2(.98,1.12+.1*sin(p.x*4.));l=length(q);if(l>.95)return vec4(0.);vec3 r=l>.8?D:p.y<-.18-.25*p.x?c*.72:c;vec2 e=vec2(abs(p.x)-.31,p.y-.12);float o=length(e);if(o<.24)r=vec3(1.);if(length(e-vec2(.03,-.04))<.12)r=vec3(.1,.05,.17);return vec4(r,1.);}
if(k<2.5){float x=p.x,h=.62*(1.-abs(x+.1));float a=step(abs(p.y),.09)*step(abs(x),.8)+step(abs(p.y),h)*step(fract(x*3.4),.42)*step(abs(x+.12),.5)+step(length(p-vec2(.66,0.)),.27)-step(length(p-vec2(.7,.06)),.09);a+=step(abs(x+.82),.14)*step(abs(p.y),.34);return vec4(c,step(.5,a));}
if(k<3.5){float w=.24*(1.-pow(abs(p.x),2.5));float a=step(abs(p.y),w);return vec4(abs(p.y)>w-.08?D:p.y>0.?vec3(1.):c,a*step(abs(p.x),.97));}
if(k<4.5){float a=step(.36,l)*step(l,.92);return vec4(l>.8||l<.48?D:c,a);}
if(k>5.5){float x=p.x,y=p.y,a=0.;vec3 r=c;
if(k<6.5){a=step(abs(y),.085)*step(abs(x+.35),.6);float o=length(vec2((x-.5)/.46,y/.3));a+=step(o,1.);r=o<1.&&abs(x-.5)<.07?vec3(1.):o>.76&&o<1.?D:c;}
else if(k<7.5){float o=length(p-vec2(0.,-.34)),q=abs(length(p-vec2(-.42,.3))-.42);a=step(o,.52)+step(q,.075)*step(0.,y-.12)+step(abs(x),.12)*step(abs(y-.2),.12);r=o<.52?(abs(y+.34)<.07?vec3(1.,.95,.8):o>.42?D:c):vec3(1.,.93,.85);}
else if(k<8.5){a=step(abs(x),.88)*step(abs(y),.58);float v=abs(y-.52+abs(x)*.75);r=length(p-vec2(0.,-.06))<.2?vec3(1.,.18,.3):v<.07||abs(x)>.79||abs(y)>.49?vec3(.35,.2,.5):vec3(1.,.96,.86);}
else if(k<9.5){vec2 e=p-vec2(0.,.34);float an=atan(e.x,-e.y);a=step(abs(length(e)-.4),.14)*(1.-step(-2.9,an)*step(an,-.35))+step(abs(x),.14)*step(abs(y+.24),.2)+step(length(p-vec2(0.,-.76)),.19);}
else{float w1=.2*(1.-pow(abs(x-.08),2.5)),w2=.2*(1.-pow(abs(x+.08),2.5));float g=step(abs(y-.24),w1)*step(abs(x-.08),.92),h=step(abs(y+.24),w2)*step(abs(x+.08),.92);a=g+h*step(.3,fract(x*4.));r=g>.5?vec3(.2,.13,.5):c;}
return vec4(r,step(.5,a));}
float an=atan(p.x,p.y+.75);l=length(p-vec2(0.,-.75));float a=step(l,1.5+.08*cos(an*18.))*step(abs(an),.78);return vec4(fract(an*2.9+.5)<.24||l>1.4?D:c,a);}
bool u0(vec2 v){return dot(v,v)>.2;}
void main(){
if(uOpen>.5){vec2 g0=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float d0=length(fract(g0)-.5);for(int i=0;i<2;i++){vec4 s=uSee[i];if(s.w>0.&&1./gl_FragCoord.w<s.z&&d0>.72*smoothstep(.45,1.,length((gl_FragCoord.xy-s.xy)*vec2(1.,.8))/s.w))discard;}}
vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;n=normalize(n+mix(.02,.07,vK)*sin(vW.yzx*7.+vec3(uT*2.1,uT*1.7,-uT*2.4)));
float d=dot(n,uL),f=1.-max(dot(n,vV),0.);
vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(g)-.5);
vec3 b=vC+uLift*vec3(.13,.2,.11),sh=b*uDeep;
float lit=smoothstep(-.05,.05,d-.02+(.42-dt)*.5);
vec3 c=mix(sh,b,lit);
float out1=dot(n,vec3(.80,-.30,.52));
float gl=smoothstep(-.04,.04,out1-mix(.80,.62,vK)+(.42-dt)*.34);
c=mix(c,uGlowC,gl*mix(.6,.92,vK));
float win=(1.-smoothstep(.40,.54,f+(dt-.36)*.22))*mix(.22,smoothstep(-.3,.14,vP.y),vK),a=mix(1.,uA,win);
// suckers, two rows down the inside
if(uNear>.5&&vK<.02&&vT.x>.995&&vT.y<.93){float an=atan(vT.w,-vT.z);vec2 q=vec2((fract(vT.y*mix(15.,30.,vT.y))-.5)*2.3,(abs(an)-.62)/.42);float l=length(q);
if(l<1.){vec3 pale=mix(b,vec3(1.,.80,.93),.72);c=l>.78?sh:l<.38?mix(b,uGlowC,.6)*.82:pale*mix(.8,1.,lit);a=1.;}}
if(vK>.5){
vec3 ln=normalize(mat3(1.)*vP*vec3(1.,.55,1.)),rd=normalize(vR);rd=normalize(rd-.22*ln);
vec3 X=normalize(cross(rd,vec3(0.,1.,0.))),Y=cross(X,rd);float best=9.;vec3 ic=c;
for(int i=0;i<${ITEMS};i++){vec4 q=uIt[i];if(q.w<.012)continue;vec3 o=q.xyz-vP;float t=dot(o,rd);vec3 e=rd*t-o;float r2=dot(e,e);
if(r2>q.w*q.w||t>best||t<-.12)continue;vec2 p=vec2(dot(e,X),dot(e,Y))/q.w;float s1=sin(uIr[i]),c1=cos(uIr[i]);p=vec2(c1*p.x-s1*p.y,s1*p.x+c1*p.y);
vec4 k=thing(uIc[i].a,p,uIc[i].rgb);if(k.a>.5){best=t;ic=mix(k.rgb,b,uIc[i].a<.5?.35:.1+.3*smoothstep(.1,1.2,t));}}
if(best<8.){c=ic;a=.97;}}
c=mix(c,uRim,smoothstep(.66,.74,f)*step(-.2,d)*(1.-gl)*.85);
vec3 H=normalize(uL+vV);float s=dot(n,H);vec3 T=normalize(cross(H,vec3(.35,.2,1.)));float q=dot(n,T);
float w1=smoothstep(.0,.014,s-.948)*step(.045,abs(q-.13))*step(.5,vK);
// on a limb the shine runs along the curve: one long lick, thin at both ends, and a dab after it
if(vK<.02&&vT.x>.02&&u0(vT.zw)){float u=vT.y,k1=(u-.46)/.22,k2=(u-.745)/.045,on=dot(normalize(vT.zw),vG),fw=fwidth(on)+.0015;
float e1=mix(.972,.982,u)+.012*(1.-uNear)+.03*k1*k1*k1*k1,e2=.982+.02*k2*k2;w1=max(w1,max(smoothstep(e1-fw,e1+fw,on)*step(abs(k1),1.),smoothstep(e2-fw,e2+fw,on)*step(abs(k2),1.)*uNear));}
float w2=step(.5,vK)*smoothstep(.0,.01,dot(n,normalize(H+T*-.62-vec3(0.,.28,0.)))-.9925);
float wet=max(w1,w2);c=mix(c,vec3(1.),wet);a=max(a,wet);
c=max((c-(1.-a)*uUnder)/a,0.);
c=mix(c,uSil.rgb,uSil.a);c=mix(c,vec3(1.),uSil.a>.95?step(.01,uFlash):uFlash);a=max(a,max(uSil.a,uFlash));
c=mix(c,uFog,smoothstep(15.,46.,length(vW.xz-uMid)));gl_FragColor=vec4(c,a);}`;
const V0 = `void main(){gl_Position=projectionMatrix*viewMatrix*(modelMatrix*vec4(position,1.));}`;
const depthM = new THREE.ShaderMaterial({ transparent: true, colorWrite: false, vertexShader: V0, fragmentShader: `void main(){gl_FragColor=vec4(1.);}` }), // prettier-ignore
  hullM = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.BackSide,
    uniforms: { uOut: G.uOut, uFog: G.uFog, uMid: G.uMid, uSil: G.uSil },
    // the line stands a little behind the shape it goes round, so that two arms that touch have no line between them and no splinters of
    // one. Down at the floor it does not, or feet would have no edge
    vertexShader: `uniform vec2 uMid;attribute vec4 aT;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);float back=.30*smoothstep(.02,.35,w.y);w.xyz+=normalize(mat3(modelMatrix)*normal)*.036*aT.x;if(back<.1&&w.y>-.08)w.y=max(w.y,.008);vD=length(w.xz-uMid);vec4 v=viewMatrix*w,p=projectionMatrix*v,q=projectionMatrix*(v-vec4(0.,0.,back,0.));gl_Position=vec4(p.xy,q.z/q.w*p.w,p.w);}`,
    fragmentShader: `uniform vec3 uOut,uFog;varying float vD;void main(){gl_FragColor=vec4(mix(uOut,uFog,smoothstep(15.,46.,vD)),1.);}`,
  }),
  shadeM = (col) => {
    // light that has been through you is still partly your colour
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      stencilWrite: true,
      stencilFunc: THREE.EqualStencilFunc,
      stencilRef: 0,
      stencilZPass: THREE.IncrementStencilOp,
      uniforms: { uL: G.uLs, uC: G.uShCol, uK: { value: col } },
      vertexShader: `uniform vec3 uL;void main(){vec4 w=modelMatrix*vec4(position,1.);w.xz-=uL.xz/uL.y*max(w.y,0.);w.y=.02;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `uniform vec3 uC,uK;void main(){gl_FragColor=vec4(mix(uC,uK,.45),.42);}`,
    });
    return m;
  },
  // and it gathers in a bright spot in the middle of the shadow, the way it does under a glass
  poolM = (col) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      stencilWrite: true, // scenes.js knows a shadow by this
      stencilFunc: THREE.AlwaysStencilFunc,
      uniforms: { uC: { value: col }, uDot: G.uDot, uT: G.uT },
      vertexShader: `varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform vec3 uC;uniform float uDot,uT;void main(){float a=atan(v.x,v.y),l=length(v)+.09*sin(a*3.+uT*1.7)+.06*sin(a*5.-uT*2.3);vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;if(l>.62+(.4-length(fract(g)-.5))*.7)discard;gl_FragColor=vec4(uC,.5);}`,
    });
// what each thing you eat looks like once it is in there: [shape, turn speed]
export const SHAPE = { bubble: 0, body: 1, bone: 2, blade: 3, ring: 4, shell: 5 };
const W3 = new Float64Array(3),
  _a = V(),
  _b = V(),
  _m = new THREE.Matrix4(),
  _q = new THREE.Quaternion(),
  _w = V();
const smooth = (a, b, x) => ((x = clamp((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x));

export class Goo {
  // rig: a Squid. col: { skin, deep, tip, glow, rim }
  constructor(rig, col, S = 1, o = {}) {
    this.rig = rig;
    this.S = S;
    this.col = { skin: C(col.skin), tip: C(col.tip) };
    this.cam = null; // whoever is looking, as of the last picture
    this.sets = {};
    this.take(FAR);
    const skin = this.col.skin;
    const D = C(col.deep);
    this.u = {
      uHi: { value: new THREE.Matrix4() },
      uDeep: { value: V(D.r / max(skin.r, 0.04), D.g / max(skin.g, 0.04), D.b / max(skin.b, 0.04)).clampScalar(0, 1.4) },
      uGlowC: { value: C(col.glow) },
      uRim: { value: C(col.rim) },
      uFlash: { value: 0 },
      uA: { value: o.a ?? 0.7 },
      uOpen: { value: o.open ? 1 : 0 },
      uNear: { value: 0 },
      uIt: { value: Array.from({ length: ITEMS }, () => new THREE.Vector4()) },
      uIc: { value: Array.from({ length: ITEMS }, () => new THREE.Vector4()) },
      uIr: { value: new Array(ITEMS).fill(0) },
      uFog: G.uFog,
      uMid: G.uMid,
      uL: G.uL,
      uDot: G.uDot,
      uT: G.uT,
      uSil: G.uSil,
      uSee: G.uSee,
      uUnder: G.uUnder,
      uLift: G.uLift,
    };
    this.mat = new THREE.ShaderMaterial({ transparent: true, uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG });
    const mk = (m, r) => {
      const q = new THREE.Mesh(this.geo, m);
      q.frustumCulled = false;
      q.renderOrder = r;
      rig.w.add(q);
      return q;
    };
    this.meshes = [mk(depthM, 3), mk(hullM, 3.01), mk(this.mat, 3.02), mk(shadeM(C(col.skin)), 1)];
    this.meshes[2].onBeforeRender = (R, sc, cam) => (this.cam = eye = cam);
    this.pool = new THREE.Mesh(QUAD, poolM(C(col.glow)));
    this.pool.renderOrder = 1.1;
    this.pool.frustumCulled = false;
    rig.w.add(this.pool);
    // the soft part. lag: where the rest of you has got to, compared with you
    this.lag = V();
    this.lv = V();
    this.lp = null;
    this.pv = V();
    this.rip = 0;
    this.rt = 0;
    this.ry = 0;
    this.sag = 0;
    this.gulp = 9;
    this.bul = new Float32Array(LIMBS).fill(9);
    this.t = random() * 9;
    this.drip = Array.from({ length: 5 }, (_, i) => ({ a: i * 1.26 + random(), l: random() * 0.2, v: 0.05 + random() * 0.09 }));
    this.str = Array.from({ length: STR }, () => ({ on: 0, was: 0, t: 0.5, T: 0.5, r: 0.5, far: 0.5, A: null, B: null, a: V(), b: V(), m: V(), v: V() })); // prettier-ignore
    this.n = 0;
    this.items = [];
    this.onDrop = null; // where a drop landed
    this.L = { x: 0, y: 0, z: 0, m: 0, ux: 0, uy: 0, uz: 0 };
    this.put(SHAPE.ring, 0xffc93d, 0.15, 0); // from the one who drowned
    for (let i = 0; i < 3; i++) this.put(SHAPE.bubble, col.glow, 0.05 + 0.025 * i, 0);
  }
  // the arrays it is drawn from, cut one way or the other. Kept and handed on, never made in a fight
  take(D) {
    let B = this.sets[D.SEG];
    if (!B) {
      B = this.sets[D.SEG] = D.spare.pop() || buffers(D);
      const a = B.aC.array,
        { skin, tip } = this.col,
        paint = (i, k) => {
          a[i * 3] = lerp(skin.r, tip.r, k);
          a[i * 3 + 1] = lerp(skin.g, tip.g, k);
          a[i * 3 + 2] = lerp(skin.b, tip.b, k);
        };
      for (let i = 0; i < D.nHead; i++) paint(i, 0.3 * smooth(0.1, -0.6, B.rest[i * 3 + 1]));
      for (let i = 0; i < D.oW - D.oL; i++) paint(D.oL + i, 0.2 + (0.8 * (((i / D.RAD) | 0) % (D.SEG + 1))) / D.SEG);
      for (let i = 0; i < D.oS - D.oW; i++) paint(D.oW + i, 0.2 + (0.4 * ((i / D.WU) | 0)) / D.WV);
      for (let i = D.oS; i < D.N; i++) paint(i, 0.35);
      B.aC.needsUpdate = true;
    }
    Object.assign(this, { D, geo: B.geo, aP: B.aP, aN: B.aN, aG: B.aG, P: B.aP.array, N: B.aN.array, H: B.aG.array, rest: B.rest, hp: B.hp, mid: B.mid }); // prettier-ignore
    this.P.fill(-99, D.oS * 3);
    if (this.meshes) {
      for (const m of this.meshes) m.geometry = B.geo;
      this.u.uNear.value = D === NEAR ? 1 : 0;
    }
  }
  // how big you are in the picture decides how finely you are cut
  fine() {
    const c = this.cam || eye;
    if (!c || !c.isPerspectiveCamera) return;
    const r = this.rig,
      p = c.position,
      far = hypot(p.x - r.px, p.y - r.py - 1, p.z - r.pz),
      px = (innerHeight * this.S) / (2 * Math.tan((c.fov * PI) / 360) * far),
      // where the machine is struggling, only the biggest one in the picture gets it
      spare = !lean || !star || star === this || px > star.px * 1.2 || star.D !== NEAR,
      D = spare && px > (this.D === NEAR ? 88 : 104) * (lean > 1 ? 2.2 : 1) ? NEAR : FAR;
    this.px = px;
    if (D === NEAR) star = this;
    else if (star === this) star = null;
    if (D !== this.D) this.take(D);
  }
  // somebody else can have them now
  free() {
    if (star === this) star = null;
    for (const k in this.sets) {
      const B = this.sets[k];
      if (B.D.spare.length < 4) B.D.spare.push(B);
    }
    this.sets = {};
  }
  // something goes in. T: seconds it lasts, or 0 to stay
  put(shape, col, r, T = 40, from = null) {
    if (this.items.length >= ITEMS) {
      const i = this.items.findIndex((q) => q.T && q !== this.tok);
      this.items.splice(i < 0 ? ITEMS - 1 : i, 1);
    }
    const c = C(col),
      q = {
        k: shape,
        c,
        r,
        T,
        t: 0,
        p: from ? from.clone() : V((random() - 0.5) * 0.4, (random() - 0.4) * 0.5, (random() - 0.5) * 0.4),
        v: V(),
        a: random() * TAU,
        w: (random() - 0.5) * 1.6,
        h: shape === 0 ? 9 : [0.16, -0.1, 0.04, -0.2, 0.2][this.items.length % 5],
        o: random() * TAU,
      };
    if (from) q.v.set(0, 2.4, -1.2);
    this.items.push(q);
    return q;
  }
  // it goes down: a lump up the mouth arms, a full head, and there it is, looking out
  // the sword you are carrying, and a small idea of it inside you
  token(id, col) {
    if (this.tok) this.items = this.items.filter((q) => q !== this.tok);
    this.tok = null;
    const k = { oar: 6, clapper: 7, reply: 8, question: 9, after: 10 }[id];
    if (k) this.tok = this.put(k, col, 0.24, 0);
  }
  swallow(shape, col, r) {
    this.gulp = 0;
    for (let i = 8; i < 14; i++) this.bul[i] = -0.05 * (i % 3);
    this.lv.y -= 5;
    this.wave(1);
    return this.put(shape, col, r, 38, V(0, -0.45, 0.35));
  }
  wave(k, y = 0) {
    this.rip = min(1.3, max(this.rip, k));
    this.rt = 0;
    this.ry = y;
  }
  // a push on the soft part, in the world's directions
  shove(x, y, z, k = 0.6) {
    this.lv.x += x;
    this.lv.y += y;
    this.lv.z += z;
    this.wave(k);
  }
  // any place on the head at rest, moved to where the goo has it now
  warp(o, x, y, z) {
    W3[0] = x;
    W3[1] = y;
    W3[2] = z;
    this.bend();
    return o.set(W3[0], W3[1], W3[2]);
  }
  // the same for the place in W3, without making anything
  bend() {
    let x = W3[0],
      y = W3[1],
      z = W3[2];
    const L = this.L,
      u = clamp((y + 0.5) / 1.5, 0, 1);
    // hanging
    const s = this.sag,
      fat = 1 + s * 0.3 * smooth(0.35, -0.5, y) - s * 0.08 * u;
    x *= fat;
    z *= fat;
    y *= max(0.36, 1 - s * 0.26); // and when there is nothing left holding it up, a puddle
    // a mouthful on its way up
    if (this.gulp < 0.5) {
      const c = lerp(-0.6, 0.5, this.gulp / 0.5),
        k = 1 + 0.36 * exp(-(((y - c) / 0.24) ** 2)) * (1 - this.gulp);
      x *= k;
      z *= k;
    }
    // up and down
    const v = clamp(1 + this.lag.y * 0.55, 0.6, 1.5),
      vi = 1 / sqrt(v);
    y *= v;
    x *= vi;
    z *= vi;
    if (L.m > 0.004) {
      // pulled out behind like toffee: the top leans, the back draws out to a point
      const c = (x * L.ux + y * L.uy + z * L.uz) / 0.62,
        back = max(0, c),
        pull = L.m * (0.12 + 0.42 * u * u + 1.05 * back * back),
        px = x - c * 0.62 * L.ux,
        py = y - c * 0.62 * L.uy,
        pz = z - c * 0.62 * L.uz,
        thin = 1 - 1 / (1 + 0.75 * L.m * back);
      x += L.ux * pull - px * thin;
      y += L.uy * pull - py * thin;
      z += L.uz * pull - pz * thin;
    }
    // breathing, and whatever hit it still going round
    const t = this.t,
      w =
        1 +
        0.032 * sin(y * 4.2 - t * 3.1) +
        0.016 * sin(x * 5 + t * 2.3) +
        this.rip * 0.13 * sin(abs(y - this.ry) * 9 - this.rt * 27) * exp(-abs(y - this.ry) * 0.7);
    W3[0] = x * w;
    W3[1] = y;
    W3[2] = z * w;
  }
  motion(dt, x, z, sag) {
    this.t += dt;
    this.fine();
    if (!this.lp) this.lp = V(x, 0, z);
    const dx = x - this.lp.x,
      dz = z - this.lp.z;
    this.lp.set(x, 0, z);
    if (dt > 0) {
      let vx = dx / dt,
        vz = dz / dt;
      if (hypot(dx, dz) > 2.4) vx = vz = 0; // put somewhere else, not moved
      // the soft part does not know yet
      this.lv.x -= (vx - this.pv.x) * 0.55;
      this.lv.z -= (vz - this.pv.z) * 0.55;
      this.pv.set(vx, 0, vz);
      const far = hypot(vx, vz) > 11;
      if (far) {
        // too fast to follow: most of it stays where it was until you stop, and then it all arrives at once
        this.lag.x -= vx * dt * 0.62;
        this.lag.z -= vz * dt * 0.62;
      }
      const K = far ? 45 : 170;
      // it is never quite still
      const t = this.t;
      this.lv.x += 10 * sin(t * 1.9) * dt;
      this.lv.z += 9 * sin(t * 1.4 + 1) * dt;
      this.lv.y += 13 * sin(t * 2.7) * dt;
      const n = max(1, Math.ceil(dt / 0.009)),
        h = dt / n;
      for (let i = 0; i < n; i++) {
        this.lv.x += (-this.lag.x * K - this.lv.x * 6) * h;
        this.lv.z += (-this.lag.z * K - this.lv.z * 6) * h;
        this.lv.y += (-this.lag.y * 190 - this.lv.y * 7) * h;
        this.lag.addScaledVector(this.lv, h);
      }
      const m = hypot(this.lag.x, this.lag.z);
      if (m > 1.5) ((this.lag.x *= 1.5 / m), (this.lag.z *= 1.5 / m));
      this.lag.y = clamp(this.lag.y, -0.7, 0.8);
    }
    this.rt += dt;
    this.rip *= exp(-4.2 * dt);
    this.gulp += dt;
    this.sag = damp(this.sag, sag, 3, dt);
    for (let i = 0; i < LIMBS; i++) if (this.bul[i] < 2) this.bul[i] += dt * 3.2;
  }
  // head: the group everything on the head hangs from
  drawHead(dt, head) {
    const { HU, HV, nHead } = this.D,
      S = this.S,
      g = this.rig.g,
      R = this.rest,
      H = this.hp;
    g.updateMatrix();
    head.updateMatrix();
    _m.multiplyMatrices(g.matrix, head.matrix);
    this.u.uHi.value.copy(_m).invert();
    // the same pull, seen from the head
    const L = this.L,
      h = this.u.uHi.value.elements,
      lx = this.lag.x,
      lz = this.lag.z;
    L.x = (h[0] * lx + h[8] * lz) / S;
    L.y = (h[1] * lx + h[9] * lz) / S;
    L.z = (h[2] * lx + h[10] * lz) / S;
    L.m = hypot(L.x, L.y, L.z);
    const li = L.m ? 1 / L.m : 0;
    L.ux = L.x * li;
    L.uy = L.y * li;
    L.uz = L.z * li;
    // drops gather along the bottom edge, get heavy and go
    for (const d of this.drip) {
      d.l += d.v * dt * (1 + this.sag * 3);
      if (d.l > 0.34) {
        this.warp(_a, sin(d.a) * 0.42, -0.62, cos(d.a) * 0.42).applyMatrix4(_m);
        this.drop(_a, 0, -0.4, 0, 0.075 * S);
        d.l = 0;
        d.a = random() * TAU;
        d.v = 0.05 + random() * 0.1;
      }
    }
    // where the bottom edge is, and which way round, worked out once for each shape there is
    let E = lip.get(R);
    if (!E) {
      lip.set(R, (E = new Float32Array(nHead * 3)));
      for (let i = 0; i < nHead * 3; i += 3)
        if (R[i + 1] < -0.2) {
          E[i] = smooth(-0.2, -0.45, R[i + 1]) * smooth(-0.62, -0.5, R[i + 1]);
          E[i + 1] = Math.atan2(R[i], R[i + 2]);
        }
    }
    for (let i = 0; i < nHead * 3; i += 3) {
      W3[0] = R[i];
      W3[1] = R[i + 1];
      W3[2] = R[i + 2];
      this.bend();
      const k = E[i];
      if (k) {
        const an = E[i + 1];
        for (let n = 0; n < 5; n++) {
          const d = this.drip[n];
          let q = abs(an - d.a) % TAU;
          if (q > PI) q = TAU - q;
          if (q < 0.5) W3[1] -= d.l * k * exp(-q * q * 30);
        }
      }
      H[i] = W3[0] * S;
      H[i + 1] = W3[1] * S;
      H[i + 2] = W3[2] * S;
    }
    // which way each bit of it faces, from its neighbours
    const e = _m.elements,
      P = this.P,
      M = this.N,
      W = HU + 1;
    for (let j = 0; j <= HV; j++)
      for (let i = 0; i <= HU; i++) {
        const k = (j * W + i) * 3,
          l = (j * W + (i ? i - 1 : HU - 1)) * 3,
          r = (j * W + (i < HU ? i + 1 : 1)) * 3,
          u = (max(0, j - 1) * W + i) * 3,
          d = (min(HV, j + 1) * W + i) * 3;
        let ax = H[r] - H[l],
          ay = H[r + 1] - H[l + 1],
          az = H[r + 2] - H[l + 2];
        const bx = H[d] - H[u],
          by = H[d + 1] - H[u + 1],
          bz = H[d + 2] - H[u + 2];
        let nx = by * az - bz * ay,
          ny = bz * ax - bx * az,
          nz = bx * ay - by * ax,
          q = nx * nx + ny * ny + nz * nz;
        if (q < 1e-9) ((nx = 0), (ny = j ? -1 : 1), (nz = 0), (q = 1));
        q = 1 / sqrt(q);
        nx *= q;
        ny *= q;
        nz *= q;
        const x = H[k],
          y = H[k + 1],
          z = H[k + 2];
        P[k] = e[0] * x + e[4] * y + e[8] * z + e[12];
        P[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
        P[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        M[k] = e[0] * nx + e[4] * ny + e[8] * nz;
        M[k + 1] = e[1] * nx + e[5] * ny + e[9] * nz;
        M[k + 2] = e[2] * nx + e[6] * ny + e[10] * nz;
      }
    this.carry(head);
    this.inside(dt);
    // the bright spot
    const u = G.uLs.value,
      p = this.pool,
      r = this.rig,
      hy = r.py + 1.1 * S;
    p.position.set(
      r.px - (u.x / u.y) * hy + this.lag.x * 0.6,
      r.py > 0.05 || r.py > -0.05 ? 0.028 : r.py,
      r.pz - (u.z / u.y) * hy + this.lag.z * 0.6,
    );
    p.scale.set(0.44 * S * (1 + this.sag * 0.2), 1, 0.4 * S);
  }
  // whatever is worn on the head goes where the head goes
  carry(head) {
    const S = this.S,
      L = head.children;
    for (let i = 0; i < L.length; i++) {
      const c = L[i];
      if (!c.isMesh && c.children.length && c.position.lengthSq() < 1e-6) {
        for (let j = 0; j < c.children.length; j++) this.hang(c.children[j], c.rotation.y ? c.quaternion : null, S);
      } else this.hang(c, null, S);
    }
  }
  hang(o, turn, S) {
    let k = o.userData.goo;
    if (!k) k = o.userData.goo = { r: V(1e9), at: V(1e9) };
    if (!k.at.equals(o.position)) k.r.copy(o.position); // somebody else has moved it: that is where it belongs now
    _b.copy(k.r);
    if (turn) _b.applyQuaternion(turn);
    _b.multiplyScalar(1 / S);
    this.warp(_a, _b.x, _b.y, _b.z).multiplyScalar(S);
    if (turn) _a.applyQuaternion(_q.copy(turn).invert());
    o.position.copy(_a);
    k.at.copy(_a);
  }
  // things float, swill about when you stop short, and slowly stop being there
  inside(dt) {
    const U = this.u,
      L = this.L,
      t = this.t;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const q = this.items[i];
      q.t += dt;
      if (q.T && q.t > q.T) {
        this.items.splice(i, 1);
        continue;
      }
      const b = q.k === 0;
      // where it would like to be
      const o = q.o,
        ty = b ? 0.62 : q.h + 0.06 * sin(t * 0.9 + o),
        tx = 0.2 * sin(t * (b ? 0.8 : 0.33) + o),
        tz = -0.12 - max(0, ty) * 0.5 + 0.18 * cos(t * 0.41 + o * 2);
      q.v.x += ((tx - q.p.x) * 9 + L.x * 26 - q.v.x * 3) * dt;
      q.v.y += ((ty - q.p.y) * (b ? 0.8 : 7) - this.lag.y * 14 + L.y * 20 - q.v.y * 3) * dt;
      q.v.z += ((tz - q.p.z) * 9 + L.z * 26 - q.v.z * 3) * dt;
      q.p.addScaledVector(q.v, dt);
      if (b && q.p.y > 0.55) {
        q.p.set((random() - 0.5) * 0.5, -0.45, (random() - 0.5) * 0.4);
        q.v.set(0, 0.2, 0);
      }
      // kept in
      const y = clamp(q.p.y, -0.42, 0.72),
        m = max(0.06, 0.44 - max(0, y) * 0.42 - q.r * 0.5),
        zc = -max(0, y) * 0.55,
        h = hypot(q.p.x, q.p.z - zc);
      q.p.y = y;
      if (h > m) ((q.p.x *= m / h), (q.p.z = zc + ((q.p.z - zc) * m) / h));
      q.a += (q.w + (b ? 0 : L.m * 6 * (q.w > 0 ? 1 : -1))) * dt;
    }
    for (let i = 0; i < ITEMS; i++) {
      const q = this.items[i],
        v = U.uIt.value[i];
      if (!q) {
        v.w = 0;
        continue;
      }
      const left = q.T ? clamp((q.T - q.t) / q.T, 0, 1) : 1,
        full = min(1, q.t * 5 + (q.T ? 0.4 : 1)),
        r = q.r * full * (q.T ? 0.35 + 0.65 * sqrt(left) : 1) * (left < 0.04 ? left * 25 : 1);
      this.warp(_a, q.p.x, q.p.y, q.p.z).multiplyScalar(this.S);
      v.set(_a.x, _a.y, _a.z, r * this.S);
      U.uIc.value[i].set(q.c.r, q.c.g, q.c.b, q.k);
      // standing up, more or less, unless it is only a thing
      U.uIr.value[i] = q.k === 1 || q.k > 7.5 ? 0.5 * sin(q.a) : q.a;
    }
  }
  // ---- limbs. at() lays down the places one goes by, and vine() grows it along them
  at(x, y, z) {
    const o = this.n++ * 3;
    K3[o] = x;
    K3[o + 1] = y;
    K3[o + 2] = z;
    return this;
  }
  to(v) {
    return this.at(v.x, v.y, v.z);
  }
  // round the handle of a sword, from whichever side it comes. from: where the elbow is
  grip(sword, from) {
    _q.copy(sword.quaternion).invert();
    _b.copy(from).sub(sword.position).applyQuaternion(_q);
    const a0 = Math.atan2(_b.z, _b.x);
    for (let k = 0; k < 7; k++) {
      const a = a0 + 0.5 + k * 1.45,
        r = k ? 0.15 : 0.24;
      this.to(
        _b
          .set(cos(a) * r, -0.36 + k * 0.048, sin(a) * r)
          .applyQuaternion(sword.quaternion)
          .add(sword.position),
      );
    }
    return this;
  }
  // i: which limb. r0, r1: how thick at the body and at the tip. (ox, oy, oz): which way its back faces where it starts
  vine(i, r0, r1, ox, oy, oz) {
    const { SEG, RAD, oL } = this.D,
      n = this.n,
      mid = this.mid,
      t = this.t,
      bl = this.bul[i],
      S = this.S,
      plump = this.D === FAR ? 1.16 : 1, // a small picture needs a rounder leg
      hx = this.rig.px,
      hy = this.rig.head ? this.rig.py + this.rig.head.position.y - 0.08 * S : 0,
      hz = this.rig.pz;
    this.n = 0;
    F3[0] = ox;
    F3[1] = oy;
    F3[2] = oz;
    for (let s = 0; s <= SEG; s++) {
      const u = s / SEG;
      curve(u ** (this.D === FAR ? 1.35 : 1.65), n);
      const o = (i * (SEG + 1) + s) * 3;
      mid[o] = Q[0];
      mid[o + 1] = Q[1];
      mid[o + 2] = Q[2];
      // thick where it leaves you, then a long even taper
      let r = r1 + (r0 - r1) * (1 - u) ** 1.15 * plump * (1 + 0.035 * sin(u * 9 - t * 4 + i * 1.9));
      // it swells into the body, and faces the way the body faces there, so that there is no saying where one stops
      const dx = Q[0] - hx,
        dy = (Q[1] - hy) * 0.95,
        dz = Q[2] - hz,
        d = (sqrt(dx * dx + dy * dy + dz * dz) - r * 0.4) / (0.62 * S),
        root = u < 0.45 ? 1 - smooth(0.8, 1.32, d) : 0;
      r *= 1 + 0.32 * root;
      if (bl > -0.2 && bl < 1.2) r += 0.085 * S * exp(-51 * (1 - u - bl) * (1 - u - bl)); // a lump on its way up
      Q[6] = r;
      Q[7] = 0;
      if (s >= SEG - 2) {
        // a round end, not a cut one
        const e = s === SEG ? 1 : s === SEG - 1 ? 0.8 : 0.4;
        Q[6] = r * sqrt(max(0.0004, 1 - e * e));
        Q[7] = e * 0.95;
      }
      Q[8] = hx;
      Q[9] = hy;
      Q[10] = hz;
      Q[11] = root * 0.75;
      this.ring(oL + (i * (SEG + 1) + s) * RAD, RAD);
    }
  }
  // the old way in: four places, the middle two of which only pull
  limb(i, a, b, c, d, r0, r1) {
    this.to(a).to(b).to(c).to(d);
    this.vine(i, r0, r1, a.x - this.rig.px, 0.2, a.z - this.rig.pz);
  }
  // one ring of a tube. Q: where, which way it is going, how thick, how far round its end, and what it swells out of. F3: which way is out
  ring(o, R) {
    const P = this.P,
      M = this.N,
      H = this.H,
      x = Q[0],
      y = Q[1],
      z = Q[2],
      tx = Q[3],
      ty = Q[4],
      tz = Q[5],
      r = Q[6],
      end = Q[7],
      side = sqrt(1 - end * end),
      root = Q[11],
      low = this.rig.py < -0.05 ? -99 : 0.012, // in the water there is no floor
      C1 = R === this.D.RAD ? this.D.CR : this.D.CS;
    // carried along from the last one and only straightened, so that it never twists
    let ax = F3[0],
      ay = F3[1],
      az = F3[2],
      q = ax * tx + ay * ty + az * tz;
    ax -= tx * q;
    ay -= ty * q;
    az -= tz * q;
    q = ax * ax + ay * ay + az * az;
    if (q < 1e-6) {
      ax = abs(ty) > 0.9 ? 1 : 0;
      ay = ax ? 0 : 1;
      az = 0;
      q = ax * tx + ay * ty;
      ax -= tx * q;
      ay -= ty * q;
      az -= tz * q;
      q = ax * ax + ay * ay + az * az;
    }
    q = 1 / sqrt(q);
    F3[0] = ax *= q;
    F3[1] = ay *= q;
    F3[2] = az *= q;
    const bx = ty * az - tz * ay,
      by = tz * ax - tx * az,
      bz = tx * ay - ty * ax,
      L = G.uL.value,
      c = this.cam || eye;
    // half way between the light and the eye, seen from inside the tube
    let hx = 0,
      hy = 1,
      hz = 0;
    if (c) {
      hx = c.position.x - x;
      hy = c.position.y - y;
      hz = c.position.z - z;
      q = 1 / (sqrt(hx * hx + hy * hy + hz * hz) || 1);
      hx = hx * q + L.x;
      hy = hy * q + L.y;
      hz = hz * q + L.z;
    }
    q = hx * tx + hy * ty + hz * tz;
    hx -= tx * q;
    hy -= ty * q;
    hz -= tz * q;
    q = 1 / (sqrt(hx * hx + hy * hy + hz * hz) || 1);
    q *= min(1, 1.4 / q); // looking straight down it there is no such place
    hx *= q;
    hy *= q;
    hz *= q;
    const g0 = ax * hx + ay * hy + az * hz,
      g1 = bx * hx + by * hy + bz * hz;
    for (let k = 0; k < R; k++) {
      H[(o + k) * 2] = g0;
      H[(o + k) * 2 + 1] = g1;
      const e = C1[k * 2],
        s = C1[k * 2 + 1],
        X = ax * e + bx * s,
        Y = ay * e + by * s,
        Z = az * e + bz * s,
        j = (o + k) * 3,
        px = x + X * r,
        py = max(low, y + Y * r), // it rests on the floor, and goes flat where it does
        pz = z + Z * r;
      let nx = X * side + tx * end,
        ny = Y * side + ty * end,
        nz = Z * side + tz * end;
      if (root > 0.01) {
        let vx = px - Q[8],
          vy = py - Q[9],
          vz = pz - Q[10];
        const w = root / (sqrt(vx * vx + vy * vy + vz * vz) || 1);
        nx = nx * (1 - root) + vx * w;
        ny = ny * (1 - root) + vy * w;
        nz = nz * (1 - root) + vz * w;
        const l = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1);
        nx *= l;
        ny *= l;
        nz *= l;
      }
      M[j] = nx;
      M[j + 1] = ny;
      M[j + 2] = nz;
      P[j] = px;
      P[j + 1] = py;
      P[j + 2] = pz;
    }
  }
  // the skin between the legs: hangs from the head, holds on to each leg, and draws up in a curve between them
  web() {
    const { SEG, WU, WV, oW } = this.D,
      P = this.P,
      M = this.N,
      mid = this.mid,
      S = this.S,
      cx = this.rig.px,
      cz = this.rig.pz,
      per = WU / 8,
      rows = WV - 2; // and the last one turned under, to give the edge something to be the edge of
    for (let r = 0; r < WV; r++) {
      const v = min(1, r / rows),
        f = (0.12 + 0.44 * v) * SEG,
        f0 = f | 0,
        k = f - f0,
        lip = r > rows;
      for (let i = 0; i < WU; i++) {
        const l = (i / per) | 0,
          h = i / per - l,
          a = (l * (SEG + 1) + f0) * 3,
          b = (((l + 1) & 7) * (SEG + 1) + f0) * 3,
          e = h * h * (3 - 2 * h),
          arch = 4 * h * (1 - h),
          j = (oW + r * WU + i) * 3;
        let x = lerp(lerp(mid[a], mid[a + 3], k), lerp(mid[b], mid[b + 3], k), h),
          y = lerp(lerp(mid[a + 1], mid[a + 4], k), lerp(mid[b + 1], mid[b + 4], k), e),
          z = lerp(lerp(mid[a + 2], mid[a + 5], k), lerp(mid[b + 2], mid[b + 5], k), h);
        // a string from one leg to the next would cut the corner; skin bows out a little at the top and draws in at the edge
        const out = 0.93 + arch * (0.03 - 0.16 * v);
        x = cx + (x - cx) * out;
        z = cz + (z - cz) * out;
        y += S * arch * v * v * 0.2 + 0.012 * arch * sin(this.t * 3 + i);
        if (lip) {
          x = lerp(x, cx, 0.16);
          z = lerp(z, cz, 0.16);
          y += 0.035 * S;
        }
        P[j] = x;
        P[j + 1] = this.rig.py < -0.05 ? y : max(0.02, y);
        P[j + 2] = z;
      }
    }
    for (let r = 0; r < WV; r++)
      for (let i = 0; i < WU; i++) {
        const j = (oW + r * WU + i) * 3,
          l = (oW + r * WU + ((i + WU - 1) % WU)) * 3,
          n = (oW + r * WU + ((i + 1) % WU)) * 3,
          u = (oW + max(0, r - 1) * WU + i) * 3,
          d = (oW + min(WV - 1, r + 1) * WU + i) * 3,
          ax = P[n] - P[l],
          ay = P[n + 1] - P[l + 1],
          az = P[n + 2] - P[l + 2],
          bx = P[d] - P[u],
          by = P[d + 1] - P[u + 1],
          bz = P[d + 2] - P[u + 2];
        let x = by * az - bz * ay,
          y = bz * ax - bx * az,
          z = bx * ay - by * ax;
        const q = 1 / (sqrt(x * x + y * y + z * z) || 1);
        M[j] = x * q;
        M[j + 1] = y * q;
        M[j + 2] = z * q;
      }
  }
  slot() {
    let b = null;
    for (const s of this.str) {
      if (!s.on) return s;
      if (!b || s.t / s.T > b.t / b.T) b = s;
    }
    return b;
  }
  // a string between two places that may both be moving. A, B: (v) => sets v. far: how long before it breaks
  string(A, B, r = 0.05, far = 2.2, T = 1) {
    const s = this.slot();
    s.on = 1;
    s.A = A;
    s.B = B;
    s.r = r;
    s.far = far;
    s.T = T;
    s.t = 0;
    A(s.a);
    B(s.b);
    s.m.lerpVectors(s.a, s.b, 0.5);
    s.v.set(0, 0, 0);
    return s;
  }
  drop(p, vx, vy, vz, r = 0.07) {
    const s = this.slot();
    s.on = 2;
    s.r = r;
    s.T = 2;
    s.t = 0;
    s.a.copy(p);
    s.v.set(vx, vy, vz);
  }
  strings(dt) {
    const { oS, SS, SR } = this.D,
      P = this.P;
    Q[7] = Q[11] = 0;
    for (let i = 0; i < STR; i++) {
      const s = this.str[i],
        o = oS + i * (SS + 1) * SR;
      if (!s.on) {
        if (s.was) P.fill(-99, o * 3, (o + (SS + 1) * SR) * 3);
        s.was = 0;
        continue;
      }
      s.was = 1;
      s.t += dt;
      F3[0] = 0.3;
      F3[1] = 1;
      F3[2] = 0.2;
      if (s.on === 2) {
        s.v.y -= 15 * dt;
        s.a.addScaledVector(s.v, dt);
        if (s.a.y < 0.03) {
          s.on = 0;
          this.onDrop && this.onDrop(s.a.x, s.a.z, s.r);
        }
        const v = min(0.5, s.v.length() * 0.05),
          l = s.v.length() || 1;
        for (let k = 0; k <= SS; k++) {
          // fat end first
          const u = k / SS,
            r = s.r * sin(PI * u ** 0.6) * 1.1,
            h = (u - 0.3) * (s.r * 2 + v);
          const x = s.a.x - (s.v.x / l) * h,
            y = s.a.y - (s.v.y / l) * h,
            z = s.a.z - (s.v.z / l) * h;
          Q[0] = x;
          Q[1] = max(0.02, y);
          Q[2] = z;
          Q[3] = -s.v.x / l;
          Q[4] = -s.v.y / l;
          Q[5] = -s.v.z / l;
          Q[6] = r;
          Q[7] = -cos(PI * u ** 0.6) * 0.98;
          this.ring(o + k * SR, SR);
        }
        Q[7] = 0;
        continue;
      }
      if (s.on === 1) {
        s.A(s.a);
        s.B(s.b);
        const d = s.a.distanceTo(s.b);
        if (d > s.far || s.t > s.T) {
          // it goes. Each end keeps its half
          const q = this.slot();
          s.on = 3;
          s.t = 0;
          s.T = 0.2;
          if (q !== s) {
            q.on = 3;
            q.A = q.B = s.B;
            q.r = s.r;
            q.t = 0;
            q.T = 0.2;
          }
          q.a.copy(s.b);
          q.m.copy(s.m);
          this.drop(s.m, s.v.x * 0.2, 0.5, s.v.z * 0.2, s.r * 1.1);
          continue;
        }
        // slack hangs down, tight does not
        _a.lerpVectors(s.a, s.b, 0.5);
        _a.y -= 0.35 * max(0, 1 - d / s.far) * min(1, d);
        s.v.x += ((_a.x - s.m.x) * 260 - s.v.x * 9) * dt;
        s.v.y += ((_a.y - s.m.y) * 260 - s.v.y * 9) * dt;
        s.v.z += ((_a.z - s.m.z) * 260 - s.v.z * 9) * dt;
        s.m.addScaledVector(s.v, dt);
        if (s.m.distanceTo(_a) > 1) s.m.copy(_a);
        const thin = clamp(1.15 - d / s.far, 0.16, 1);
        for (let k = 0; k <= SS; k++) {
          const u = k / SS,
            v = 1 - u;
          // through the middle, thick where it holds on, with a bead where it is thinnest
          const x = s.a.x * v * v + (2 * s.m.x - (s.a.x + s.b.x) / 2) * 2 * v * u + s.b.x * u * u,
            y = s.a.y * v * v + (2 * s.m.y - (s.a.y + s.b.y) / 2) * 2 * v * u + s.b.y * u * u,
            z = s.a.z * v * v + (2 * s.m.z - (s.a.z + s.b.z) / 2) * 2 * v * u + s.b.z * u * u,
            e = (2 * u - 1) ** 2,
            r = s.r * lerp(thin * 0.75 + 0.55 * exp(-((u - 0.45) ** 2) * 160) * (1 - thin), 2.1, e * e);
          Q[0] = x;
          Q[1] = y;
          Q[2] = z;
          Q[3] = (s.b.x - s.a.x) / (d || 1);
          Q[4] = (s.b.y - s.a.y) / (d || 1);
          Q[5] = (s.b.z - s.a.z) / (d || 1);
          Q[6] = r;
          this.ring(o + k * SR, SR);
        }
        continue;
      }
      // half of one, going home
      const u0 = s.t / s.T;
      if (u0 >= 1) {
        s.on = 0;
        continue;
      }
      (s.A || s.B)(s.a);
      _a.copy(s.m)
        .sub(s.a)
        .multiplyScalar((1 - u0) * (1 - u0));
      const l = _a.length() || 1;
      for (let k = 0; k <= SS; k++) {
        const u = k / SS;
        Q[0] = s.a.x + _a.x * u;
        Q[1] = s.a.y + _a.y * u + 0.05 * sin(u * 9 + s.t * 60) * (1 - u0);
        Q[2] = s.a.z + _a.z * u;
        Q[3] = _a.x / l;
        Q[4] = _a.y / l;
        Q[5] = _a.z / l;
        Q[6] = s.r * lerp(1.8, 0.7, u) * sin(PI * min(1, u * 0.9 + 0.1));
        this.ring(o + k * SR, SR);
      }
    }
  }
  done() {
    this.aP.needsUpdate = this.aN.needsUpdate = this.aG.needsUpdate = true;
  }
}
const Q = new Float64Array(12),
  K3 = new Float64Array(20 * 3), // the places a limb goes by
  F3 = new Float64Array(3);
let eye = null; // the camera, whoever it last drew
// where a smooth line through (near) the first n places is, u of the way along, and which way it is going. Into Q
function curve(u, n) {
  // the very ends of it hardly move, and the curl at the tip is a lot of places close together: most of the rings go on the long part
  const U = lerp(0.3, n + 0.8, u),
    i = U | 0,
    f = U - i,
    g = 1 - f,
    b0 = (g * g * g) / 6,
    b1 = (3 * f * f * f - 6 * f * f + 4) / 6,
    b2 = (-3 * f * f * f + 3 * f * f + 3 * f + 1) / 6,
    b3 = (f * f * f) / 6,
    h = f,
    m = 1 - h,
    d0 = -m * m,
    d1 = 3 * h * h - 4 * h,
    d2 = -3 * h * h + 2 * h + 1,
    d3 = h * h,
    top = n - 1,
    p0 = min(top, max(0, i - 2)) * 3,
    p1 = min(top, max(0, i - 1)) * 3,
    p2 = min(top, i) * 3,
    p3 = min(top, i + 1) * 3;
  let l = 0;
  for (let k = 0; k < 3; k++) {
    Q[k] = K3[p0 + k] * b0 + K3[p1 + k] * b1 + K3[p2 + k] * b2 + K3[p3 + k] * b3;
    const t = K3[p0 + k] * d0 + K3[p1 + k] * d1 + K3[p2 + k] * d2 + K3[p3 + k] * d3;
    if (t) l += t * t;
    T3[k] = t;
  }
  if (l < 1e-10) return; // as it was
  l = 1 / sqrt(l);
  Q[3] = T3[0] * l;
  Q[4] = T3[1] * l;
  Q[5] = T3[2] * l;
}
const T3 = new Float64Array(3);
// everything one body needs to be drawn, cut this finely. What never changes is filled in here
function buffers(D) {
  const { HU, HV, SEG, RAD, WU, WV, SS, SR, nHead, oL, oW, oS, N } = D,
    at = (n, d) => {
      const b = new THREE.BufferAttribute(new Float32Array(N * n), n);
      return d ? b.setUsage(THREE.DynamicDrawUsage) : b;
    },
    geo = new THREE.BufferGeometry(),
    B = { D, geo, aP: at(3, 1), aN: at(3, 1), aG: at(2, 1), aC: at(3), rest: new Float32Array(nHead * 3), hp: new Float32Array(nHead * 3), mid: new Float32Array(LIMBS * (SEG + 1) * 3) }, // prettier-ignore
    aK = at(1),
    aT = at(4),
    T = aT.array;
  geo.setIndex(new THREE.BufferAttribute(D.I, 1));
  for (const [k, a] of Object.entries({ position: B.aP, normal: B.aN, aG: B.aG, aC: B.aC, aK, aT })) geo.setAttribute(k, a);
  // the head at rest, in its own space
  for (let j = 0; j <= HV; j++)
    for (let i = 0; i <= HU; i++) {
      const th = (j / HV) * PI,
        ph = (i / HU) * TAU,
        n = j * (HU + 1) + i;
      let x = -cos(ph) * sin(th) * 0.6,
        y = cos(th) * 0.6,
        z = sin(ph) * sin(th) * 0.6;
      const u = max(0, y);
      z -= u * u * 1.3;
      y *= 1 + u * 0.72;
      x *= 1.03 - u * 0.4;
      if (y < 0) ((x *= 1 - y * 0.12), (z *= 1 - y * 0.12)); // fuller below, like anything soft that is standing up
      B.rest.set([x, y, z], n * 3);
      // towards the bottom it turns into what is under it: no line, and drawn the way a limb is
      aK.array[n] = smooth(-0.56, -0.24, y);
      T[n * 4] = smooth(-0.5, -0.2, y);
    }
  for (let i = 0; i < LIMBS; i++)
    for (let s = 0; s <= SEG; s++)
      for (let r = 0; r < RAD; r++) {
        const u = s / SEG;
        T.set([smooth(0.1, 0.3, u), u, D.CR[r * 2], D.CR[r * 2 + 1]], (oL + (i * (SEG + 1) + s) * RAD + r) * 4);
      }
  for (let r = 0; r < WV; r++)
    for (let i = 0; i < WU; i++) T[(oW + r * WU + i) * 4] = r >= WV - 2 ? sin((PI * (i % (WU / 8))) / (WU / 8)) : 0;
  for (let i = 0; i < STR * (SS + 1); i++)
    for (let r = 0; r < SR; r++)
      T.set([0.98, 0.2 + (0.45 * (i % (SS + 1))) / SS, D.CS[r * 2], D.CS[r * 2 + 1]], (oS + i * SR + r) * 4);
  return B;
}

// ---------------------------------------------------------------- what you leave on everything else
const TN = 96, // places remembered along the trail
  BN = 40; // drops and puddles on the floor
const DRY = 6.5; // seconds until there is nothing left to see
const trailFrag = (shape) => `varying vec4 v;uniform vec3 uC,uC2;uniform float uT,uDot;
void main(){float age=(uT-v.w)/${DRY.toFixed(1)};if(age>=1.||v.w<0.)discard;${shape}
vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(g)-.5);
float dry=smoothstep(.25,1.,age);if(e>1.-dry*.35)discard;if(dt<.78*dry)discard;
vec3 c=e>.8?uC:uC2;float a=e>.8?.5:.3;if(w>.5&&dry<.5){c=vec3(1.);a=.95;}gl_FragColor=vec4(c,a);}`;
const _e = new THREE.Matrix4();

export class Wet {
  // ctx: scene, fx, you(), rig(e), sim(), still()
  constructor(ctx) {
    Object.assign(this, ctx);
    const uC = { value: C(0x6a25c8) },
      uC2 = { value: C(0xb476ff) };
    this.uC = uC;
    // the way you came
    {
      const g = (this.tg = new THREE.BufferGeometry()),
        P = (this.tp = new Float32Array(TN * 2 * 3)),
        A = (this.ta = new Float32Array(TN * 2 * 4)),
        I = [];
      for (let i = 0; i < TN; i++) {
        const a = i * 2,
          b = ((i + 1) % TN) * 2;
        I.push(a, b, a + 1, b, b + 1, a + 1);
      }
      A.fill(-1);
      g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage));
      g.setAttribute('at', new THREE.BufferAttribute(A, 4).setUsage(THREE.DynamicDrawUsage));
      g.setIndex(I);
      this.trail = new THREE.Mesh(
        g,
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: { uC, uC2, uT: G.uT, uDot: G.uDot },
          vertexShader: `attribute vec4 at;varying vec4 v;void main(){v=at;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);if(at.w<0.)gl_Position=vec4(2.,2.,2.,1.);}`,
          fragmentShader: trailFrag(
            `if(v.z<.5)discard;float x=v.x/v.z,e=abs(x)/(.74+.13*sin(v.y*2.9)+.1*sin(v.y*6.7+x));if(e>1.)discard;float w=step(abs(x+.42+.05*sin(v.y*4.)),.055)*step(.35,fract(v.y*.45));`,
          ),
        }),
      );
      this.trail.frustumCulled = false;
      this.trail.renderOrder = 0.6;
      this.ti = 0;
      this.tl = null;
      this.ts = 0;
    }
    // where a drop fell, and where you have been standing
    {
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', QUAD.attributes.position);
      g.index = QUAD.index;
      this.ba = new Float32Array(BN * 4).fill(-1); // x, z, r, when
      g.setAttribute('at', new THREE.InstancedBufferAttribute(this.ba, 4).setUsage(THREE.DynamicDrawUsage));
      g.instanceCount = BN;
      this.blobs = new THREE.Mesh(
        g,
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: { uC, uC2, uT: G.uT, uDot: G.uDot },
          vertexShader: `attribute vec4 at;varying vec4 v;uniform float uT;void main(){v=vec4(position.xz,at.x*7.+at.y*3.,at.w);float k=min(1.,.35+(uT-at.w)*7.);gl_Position=projectionMatrix*viewMatrix*vec4(at.x+position.x*at.z*k,.026,at.y+position.z*at.z*k,1.);if(at.w<0.)gl_Position=vec4(2.,2.,2.,1.);}`,
          fragmentShader: trailFrag(
            `float an=atan(v.x,v.y),l=length(v.xy),e=l/(.8+.11*sin(an*3.+v.z)+.08*sin(an*5.-v.z*2.));if(e>1.)discard;float w=step(length((v.xy-vec2(-.3,-.32))*vec2(1.,1.5)),.2)+step(length(v.xy-vec2(-.02,-.5)),.075);`,
          ),
        }),
      );
      this.blobs.frustumCulled = false;
      this.blobs.renderOrder = 0.61;
      this.bi = 0;
    }
    this.scene.add(this.trail, this.blobs);
    this.t = 0;
    this.live = 0; // until when there is anything on the floor to draw
    this.stand = 0;
    this.seen = null;
    this.stuck = new WeakMap();
    this.edge = null;
  }
  // its shaders, for warm.js
  warmed(g) {
    g.add(new THREE.Mesh(this.trail.geometry, this.trail.material), new THREE.Mesh(this.blobs.geometry, this.blobs.material));
    if (!this.edge) this.edge = edges();
  }
  clear() {
    this.ta.fill(-1);
    this.ba.fill(-1);
    this.tg.attributes.at.needsUpdate = this.blobs.geometry.attributes.at.needsUpdate = true;
    this.tl = null;
    this.live = 0;
    this.prey = null;
    if (this.edge) this.edge.className = '';
  }
  splat(x, z, r) {
    if (hypot(x / 11.4, z / 8) > 0.97) return;
    this.ba.set([x, z, r, this.t], this.bi * 4);
    this.bi = (this.bi + 1) % BN;
    this.blobs.geometry.attributes.at.needsUpdate = true;
    this.live = this.t + DRY;
  }
  // one more step of the trail. broken: it does not join on to the last
  step(x, z, w, broken) {
    const L = this.tl,
      i = this.ti,
      A = this.ta,
      P = this.tp;
    let dx = L ? x - L.x : 0,
      dz = L ? z - L.z : 1;
    const d = hypot(dx, dz) || 1;
    dx /= d;
    dz /= d;
    this.ts += d;
    for (let k = 0; k < 2; k++) {
      const s = (k ? 1 : -1) * w,
        j = i * 2 + k;
      P[j * 3] = x + dz * s;
      P[j * 3 + 1] = 0.022;
      P[j * 3 + 2] = z - dx * s;
      A[j * 4] = k ? 1 : -1;
      A[j * 4 + 1] = this.ts;
      A[j * 4 + 2] = broken ? 0 : 1;
      A[j * 4 + 3] = this.t;
      // and nothing yet beyond it
      A[(((i + 1) % TN) * 2 + k) * 4 + 3] = -1;
    }
    this.ti = (i + 1) % TN;
    this.tl = { x, z };
    this.tg.attributes.position.needsUpdate = this.tg.attributes.at.needsUpdate = true;
    this.live = this.t + DRY;
  }
  // is there still something wet here to stick in?
  wetAt(x, z) {
    for (let i = 1; i < TN; i += 3) {
      const j = i * 2,
        w = this.ta[j * 4 + 3];
      if (w < 0 || this.t - w > DRY * 0.5) continue;
      const px = (this.tp[j * 3] + this.tp[j * 3 + 3]) / 2,
        pz = (this.tp[j * 3 + 2] + this.tp[j * 3 + 5]) / 2;
      if ((px - x) ** 2 + (pz - z) ** 2 < 0.45) return true;
    }
    return false;
  }
  body(e) {
    const r = this.rig(e);
    return r && (r.q || r);
  }
  // some of you, left on them. It keeps to their shape because their own ink is what draws it (batch.js)
  dab(e, x, y, z, r) {
    const b = this.body(e);
    if (!b || !b.bt || !b.bt.goo) return;
    const L = b.gooD || (b.gooD = []),
      p = _a.set(x, y, z).applyMatrix4(_e.copy(b.g.matrixWorld).invert());
    if (L.length > 2) L.shift();
    L.push({ x: p.x, y: p.y, z: p.z, r, t: 0 });
  }
  smear(b, dt) {
    const L = b.gooD;
    if (!L || !b.bt) return;
    for (let i = L.length - 1; i >= 0; i--) {
      const d = L[i];
      d.t += dt;
      d.y -= dt * 0.1 * min(1, d.t);
      if (d.t > 5) L.splice(i, 1);
    }
    for (let i = 0; i < 3; i++) {
      const d = L[i],
        v = b.bt.goo[i];
      if (!d) {
        v.w = 0;
        continue;
      }
      _a.set(d.x, d.y, d.z).applyMatrix4(b.g.matrixWorld);
      v.set(_a.x, _a.y, _a.z, d.r * min(1, 0.5 + d.t * 6) * clamp((5 - d.t) / 1.5, 0, 1));
    }
  }
  tie(A, B, r, far, T) {
    if (!this.still()) this.you().goo.string(A, B, r, far, T);
  }
  // round the edge of the picture, for a moment, when something goes in. big: 0 to 1
  lick(big) {
    if (!this.edge) this.edge = edges();
    const E = this.edge;
    E.className = '';
    void E.offsetWidth;
    E.style.setProperty('--k', (0.42 + 0.58 * big).toFixed(2));
    E.className = 'on' + (this.still() ? ' calm' : '') + (big > 0.8 ? '' : ' few'); // most of the time only along the top
  }
  event(v) {
    const you = this.you(),
      g = you.goo,
      p = this.sim().p,
      e = v.e,
      f = this['on_' + v.k];
    if (f && g) f.call(this, v, p, e, g, you);
  }
  on_hit(v, p, e, g, you) {
    if (!e || v.how === 'ink') return;
    const hv = v.how === 'heavy' || v.how === 'tech',
      a = v.a,
      ro = e.r * 0.85,
      y = 0.75 + random() * 0.6,
      x = e.x - sin(a) * ro,
      z = e.z - cos(a) * ro;
    this.dab(e, x, y, z, hv ? 0.3 : 0.2); // no more than that: what the blade did is underneath (hitplay.js)
    // the blade comes away with a string on it
    const s = you.sword,
      k = 0.7 + random() * 0.6;
    this.tie(
      (o) => o.set(0, k, 0).applyQuaternion(s.quaternion).add(s.position),
      (o) => o.set(e.x - sin(a) * ro, y, e.z - cos(a) * ro),
      hv ? 0.06 : 0.045,
      hv ? 3.1 : 2.4,
      0.5,
    );
    g.shove(-sin(a) * 1.4, hv ? -3 : -1, -cos(a) * 1.4, hv ? 0.8 : 0.35);
  }
  on_parry(v, p, e, g, you) {
    g.shove(sin(v.a) * -9, -8, cos(v.a) * -9, 1.25);
    if (!e) return;
    const s = you.sword;
    this.tie(
      (o) => o.set(0, 0.8, 0).applyQuaternion(s.quaternion).add(s.position),
      (o) => {
        const b = this.body(e),
          w = b && b.sword;
        return w ? o.set(0, 0.7, 0).applyQuaternion(w.quaternion).add(w.position) : o.set(e.x, 1.2, e.z);
      },
      0.05,
      2.6,
      0.6,
    );
  }
  on_block(v, p, e, g) {
    g.shove(sin(v.a || 0) * -5, -5, cos(v.a || 0) * -5, 0.8);
  }
  on_hurt(v, p, e, g) {
    const a = v.a ?? p.a + PI;
    g.shove(sin(a) * 9, -7, cos(a) * 9, 1.3);
    for (let i = 0; i < 4; i++)
      g.drop(_w.set(p.x, 0.9 + random() * 0.6, p.z), sin(a + random() * 1.6 - 0.8) * (3 + random() * 3), 2 + random() * 2, cos(a + random() * 1.6 - 0.8) * (3 + random() * 3), 0.07 + random() * 0.05); // prettier-ignore
  }
  on_dash(v, p, e, g) {
    // some of you would rather have stayed
    const x = p.x,
      z = p.z;
    this.splat(x, z, 0.62);
    for (let i = 0; i < 2; i++) {
      const k = i ? 0.3 : -0.3;
      this.tie(
        (o) => o.set(g.rig.px, 0.5, g.rig.pz),
        (o) => o.set(x + cos(v.a) * k, 0.03, z - sin(v.a) * k),
        0.075,
        3.2 + i * 0.5,
        0.7,
      );
    }
  }
  on_eat(v, p, e, g) {
    this.prey = { e, t: 0 };
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7;
      this.tie(
        (o) => o.set(sin(a) * 0.25, 1.05, 0.5).applyMatrix4(g.rig.g.matrix),
        (o) => {
          const k = this.prey ? this.prey.k || 1 : 1;
          return o.set(e.x + cos(a) * e.r * 0.7 * k, 0.9 + 0.5 * sin(a * 2), e.z + sin(a) * e.r * 0.7 * k);
        },
        0.06,
        3.4,
        0.5,
      );
    }
  }
  on_bite(v, p, e, g) {
    const k = e.k,
      col = this.ink(k),
      S = { spear: 'blade', eel: 'bone', shell: 'shell', clam: 'shell', bell: 'ring', huff: 'bone' }[k] || 'body';
    g.swallow(SHAPE[S], col, e.master ? 0.27 : 0.24);
    for (let i = 0; i < 2; i++) g.put(SHAPE.bubble, 0xffb8f0, 0.05 + 0.03 * random(), 9, _w.set(random() * 0.3 - 0.15, -0.3, 0.1)); // prettier-ignore
    this.lick(e.master ? 1 : 0.4);
    if (!e.master && this.prey) this.prey.in = 1;
  }
  on_dead(v, p, e, g) {
    g.wave(1.2);
    for (let i = 0; i < 5; i++)
      this.splat(p.x + sin(i * 1.3) * 0.55 * min(1, i), p.z + cos(i * 1.3) * 0.5 * min(1, i), 1 - i * 0.08);
  }
  on_heal(v, p, e, g) {
    g.wave(0.5);
  }
  on_tech(v, p, e, g) {
    g.shove(0, 7, 0, 0.9);
  }
  on_swing(v, p, e, g) {
    g.shove(cos(p.a) * (v.c.flip ? 2.4 : -2.4), 0.5, -sin(p.a) * (v.c.flip ? 2.4 : -2.4), 0.2);
  }
  on_break(v, p, e, g) {
    g.shove(0, 5, 0, 0.6);
  }
  // after every body has been moved: whatever is being eaten comes to the mouth and gets smaller
  mouth(dt) {
    const Q = this.prey;
    if (!Q) return;
    const p = this.sim().p,
      e = Q.e,
      b = this.body(e);
    Q.t += dt;
    if (!b || !b.w || Q.t > 1.6 || (p.st !== 'eat' && !Q.in)) {
      if (b && b.w && !Q.in) (b.w.scale.setScalar(1), b.w.position.set(0, 0, 0));
      return void (this.prey = null);
    }
    if (Q.in) return void b.vis(false);
    const u = clamp((p.t - 0.14) / 0.28, 0, 1),
      k = (Q.k = 1 - (e.master ? 0.12 : 0.72) * u * u),
      a = p.a,
      wob = this.still() ? 1 : 1 + 0.1 * u * sin(Q.t * 60);
    _a.set(p.x + sin(a) * 0.75, 0.95, p.z + cos(a) * 0.75);
    b.g.position.lerp(_a, 1 - k);
    b.g.scale.multiplyScalar(k * wob);
    b.w.scale.setScalar(k * wob);
    b.w.position.copy(_a).multiplyScalar(1 - k * wob);
  }
  // o: { on: you are somewhere with a floor, foes, r: how wide you are }
  update(dt, o) {
    this.t = G.uT.value;
    const you = this.you(),
      g = you.goo,
      T = this.t,
      p = this.sim().p;
    if (g && this.seen !== g) {
      this.seen = g;
      this.tl = null;
      g.onDrop = (x, z, r) => this.splat(x, z, r * 2.6);
    }
    this.trail.visible = this.blobs.visible = o.on && T < this.live;
    if (!o.on || !g) return void (this.tl = null);
    if (dt > 0) {
      const y = p.y || 0,
        L = this.tl,
        d = L ? hypot(p.x - L.x, p.z - L.z) : 9;
      if (y > 0.3 || p.st === 'dead') this.tl = null;
      else if (d > (p.st === 'dash' ? 0.5 : 0.3)) {
        this.step(p.x, p.z, p.st === 'dash' ? 0.34 : 0.44, d > 2.2);
        this.stand = 0;
      } else if ((this.stand += dt) > 1.1) {
        // stay anywhere long enough and there is a puddle
        this.stand = -2.4;
        this.splat(p.x + (random() - 0.5) * 0.3, p.z + 0.2, 0.75 + random() * 0.2);
      }
    }
    for (const e of o.foes) {
      const b = this.body(e);
      if (!b) continue;
      this.smear(b, dt);
      if (e.st === 'dead' || (e.y || 0) > 0.4 || dt <= 0) continue;
      let s = this.stuck.get(e);
      if (!s) this.stuck.set(e, (s = { x: e.x, z: e.z, n: 0.3 }));
      s.n -= dt;
      const m = hypot(e.x - s.x, e.z - s.z);
      if (m < 0.35) continue;
      s.x = e.x;
      s.z = e.z;
      if (s.n > 0 || T > this.live || !this.wetAt(e.x, e.z)) continue;
      s.n = 0.55;
      const x = e.x + (random() - 0.5) * 0.4,
        z = e.z + (random() - 0.5) * 0.4;
      this.tie(
        (q) => q.set(e.x, 0.42, e.z),
        (q) => q.set(x, 0.03, z),
        0.06,
        1.5,
        1,
      );
    }
  }
}
// eight pieces of you that ran down the glass. Drawn once, moved by the browser
function edges() {
  const E = document.createElement('div'),
    s = document.createElement('style');
  E.id = 'lick';
  E.setAttribute('aria-hidden', 'true');
  s.textContent = `#lick{position:fixed;inset:0;z-index:5;pointer-events:none;overflow:hidden;visibility:hidden}#lick.on{visibility:visible;animation:lk 1.5s forwards}@keyframes lk{to{visibility:hidden}}
#lick svg{position:absolute;width:calc(var(--w)*var(--k,1)*min(1vw,1.7vh));height:auto;overflow:visible;transform-origin:50% 0}#lick.on svg{animation:lkd 1.45s var(--d) both cubic-bezier(.3,0,.5,1)}#lick.calm svg{animation-name:lkf}#lick.few svg:nth-child(n+4){display:none}
@keyframes lkd{0%{transform:rotate(var(--r)) translateY(-70%) scale(1.1,.3)}9%{transform:rotate(var(--r)) translateY(-6%) scale(1.12,.92)}16%{transform:rotate(var(--r)) translateY(-14%) scale(.96,1.06)}55%{transform:rotate(var(--r)) translateY(-16%) scale(.92,1.22);opacity:1}100%{transform:rotate(var(--r)) translateY(-95%) scale(.6,1.1);opacity:1}}@keyframes lkf{0%,60%{opacity:.8}100%{opacity:0}}`;
  document.head.append(s);
  const D = [
    'M-10 0H110Q104 30 92 34 84 38 82 58 80 74 72 74 63 74 63 56 62 40 54 40 46 40 45 62 44 92 33 92 22 92 23 60 23 38 14 34 -2 30 -10 0Z',
    'M0 0H100Q96 24 82 28 72 32 71 48 70 66 60 66 50 66 50 46 49 32 38 32 27 32 26 44 25 56 17 56 8 56 9 40 9 24 0 0Z',
  ];
  [
    [6, -2, 30, 0, 0],
    [40, -3, 24, 0, 1],
    [74, -2, 32, 0, 0],
    [101, 26, 26, 90, 1],
    [101, 70, 30, 90, 0],
    [-1, 60, 28, -90, 1],
    [-1, 22, 22, -90, 0],
  ].forEach(([x, y, w, r, k], i) => {
    const q = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    q.setAttribute('viewBox', '0 0 100 95');
    q.innerHTML = `<path d="${D[k]}" fill="#7a35dc" stroke="#1b0d2b" stroke-width="4"/><path d="M14 9Q30 14 56 11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="68" cy="11" r="3" fill="#fff"/><path d="${k ? 'M58 44q-1 8 0 13' : 'M36 58q-2 14-4 22'}" fill="none" stroke="#ff6fd0" stroke-width="5" stroke-linecap="round"/>`;
    q.style.cssText = `--w:${w};--r:${r}deg;--d:${(i * 0.035).toFixed(3)}s;left:${x}%;top:${y}%;margin-left:${r ? `calc(var(--w)*var(--k,1)*min(-.5vw,-.85vh))` : 0}`;
    E.append(q);
  });
  document.body.append(E);
  return E;
}
