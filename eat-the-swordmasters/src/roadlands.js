// The places along the coast: ground that is not an oval, water that knows where the ground is, and what stands about in each.
// Adds itself to the same tables rooms.js fills (PAL, ROOMSET, SEAT, HUSH), so world.js and scenes.js can go there by name.
// The outline is worked out in the shader from the same numbers roadsim.js uses, so what you see is exactly what you can stand on.
import * as THREE from 'three';
import { C, G, QUAD, TAU, clamp, damp } from './gfx.js';
import { PAL, BIRD, OWN, AIRS } from './world.js';
import { ROOMSET, SEAT, GLSL, PTS, HAT, lantern, boat, stairway } from './rooms.js';
import { HUSH } from './scenes.js';
import { LIFE, Kit, cyl, cone, box, orb, hoop, spun, sword, poly, disc, ribbon } from './kit.js';
import { LAND } from './roadsim.js';
const { sin, cos, PI, abs, max, min } = Math;
const mix = (a, b, k) => C(a).lerp(C(b), k).getHex();

Object.assign(PAL, {
  spit: { floor: 0xfbf7ec, line: 0xc3cdf0, edge: 0x3546b0, water: 0x2350dc, wave: 0x9cbcff, fog: 0xffdf4f, sun: 0xffffff, sh: 0x3a3580, out: 0x171040, prop: 0x2a3aa8, prop2: 0xff5a7a }, // prettier-ignore
  ring: { floor: 0xa2dc58, line: 0x74bd42, edge: 0xfff3dc, water: 0x14447c, wave: 0x74b4e8, fog: 0xcfeaff, sun: 0xffc83d, sh: 0x22603c, out: 0x122046, prop: 0x1d4f8a, prop2: 0xff5a3c }, // prettier-ignore
  bank: { floor: 0x8a7ea6, line: 0x6d6090, edge: 0x3a2f58, water: 0xfff1dc, wave: 0xe0b896, fog: 0xffdcb4, sun: 0xff3b2f, sh: 0x2a1d44, out: 0x1a1030, prop: 0x3a2f58, prop2: 0xff5a4a }, // prettier-ignore
  back: { floor: 0x86bff0, line: 0x5f9cd8, edge: 0x235a9c, water: 0x0f6f7f, wave: 0x6fe0cf, fog: 0xffb9d2, sun: 0xfff4dc, sh: 0x1f4a84, out: 0x101a3a, prop: 0x2a66ac, prop2: 0xffe08a }, // prettier-ignore
  deck: { floor: 0xf2dcae, line: 0xc99c6a, edge: 0x7a3f3a, water: 0x0f7f5a, wave: 0x7fe8a8, fog: 0xe0508f, sun: 0xffd36b, sh: 0x5a2a3c, out: 0x230a2c, prop: 0x5a1f52, prop2: 0xffd36b }, // prettier-ignore
  open1: { floor: 0xc6f0f4, line: 0x92d2ea, edge: 0x3a8ccc, water: 0x1a3a80, wave: 0x5f94e0, fog: 0xffc4a4, sun: 0xfff6dc, sh: 0x2f5a90, out: 0x141a44, prop: 0x2f5a9c, prop2: 0xff7a5a }, // prettier-ignore
});
PAL.open2 = { ...PAL.open1, fog: 0xff9f9a, floor: 0xb4e4f4, water: 0x162c70 };
PAL.open3 = { ...PAL.open1, fog: 0xfff0c0, floor: 0xe4fbf2, water: 0x2a62b8, sun: 0xffffff };
Object.assign(HUSH, { spit: [0xffb43d, 0xff5a7a], ring: [0x2f6fb0, 0xffc83d], bank: [0x7a2f5a, 0xff7a5a], back: [0x7a4ab0, 0xffe08a], deck: [0x5a1f6a, 0xffd36b], open1: [0x5a4ab8, 0xfff4dc], open2: [0x5a4ab8, 0xfff4dc], open3: [0xffd9a0, 0xffffff] }); // prettier-ignore
Object.assign(BIRD, { spit: [0xffffff, 0x171040], ring: [0xffffff, 0x122046], bank: [0x1a1030, 0xffdcb4], back: [0xffffff, 0x101a3a], deck: [0xffffff, 0x230a2c], open1: [0xffffff, 0x141a44], open2: [0xffffff, 0x141a44], open3: [0xffffff, 0x141a44] }); // prettier-ignore

// ================================================================ the ground
const SD = `uniform vec4 uA,uB,uH[5];uniform vec4 uM;
float one(vec2 v,vec4 a){float r=a.w;if(r>0.){vec2 q=abs(v)-vec2(a.x-r,max(.01,a.y-r));return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float d=(length(v/a.xy)-1.)*min(a.x,a.y);if(a.z>0.)d=max(d,(1.-length(v/vec2(a.z,a.z*uM.y)))*a.z*uM.y);return d;}
float sd(vec2 v){float s=uM.z;float d=one(v/s,uA)*s;if(uM.x<1.)d=mix(one(v,uB),d,uM.x);for(int i=0;i<5;i++)if(uH[i].z>0.)d=max(d,uH[i].z-length(v-uH[i].xy));return d;}`;
const shapeU = () => ({
  uA: { value: new THREE.Vector4(10, 7, 0, 0) }, // half sizes, half width of the hole, corner (0: an oval)
  uB: { value: new THREE.Vector4(10, 7, 0, 0) },
  uM: { value: new THREE.Vector4(1, 0.7, 1, 0) }, // how far from B to A, how round the hole is, size, how wet
  uH: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) },
});
const SH = shapeU(),
  DOT = `vec2 gg=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(gg)-.5);`;
const tops = {},
  FLATV = `varying vec2 v;uniform vec2 uS;void main(){v=position.xz*uS;gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,0.,v.y,1.);}`;
const topMat = (key, art, id) =>
  tops[key] ||
  (tops[key] = new THREE.ShaderMaterial({
    uniforms: { ...SH, a: { value: C(0) }, b: { value: C(0) }, c: { value: C(0) }, d: { value: C(0) }, w: { value: C(0) }, w2: { value: C(0) }, uT: G.uT, uDot: G.uDot, uS: { value: new THREE.Vector2(16, 11) }, ...AIRS.u }, // prettier-ignore
    vertexShader: FLATV,
    fragmentShader: `varying vec2 v;uniform vec3 a,b,c,d,w,w2;uniform float uDot,uT;${GLSL}${SD}${AIRS.gl ? AIRS.gl(id) : ''}
float hw(vec2 p){return sin(p.x*.8+uT*.7)+sin(p.y*1.1-uT*.6+p.x*.3)+.7*sin(p.x*1.7-p.y*1.2+uT);}
void main(){float D=sd(v);if(D>0.)discard;float p=0.,s=0.,hl=0.;{${art}}
vec3 q=mix(a,b,clamp(p,0.,1.));${DOT}q=mix(q,vec3(1.),step(dt,hl*.72)*.5);q*=mix(vec3(1.),d,step(dt,s*.72));
q=mix(q,b,step(dt,.44*smoothstep(-2.1,-.1,D)));${AIRS.gl ? 'q=air(q,v,dt);' : ''}
if(uM.w>.01){float k=hw(v)*.5+D*.5,l=abs(fract(k)-.5),f=fwidth(k);float t=(1.-smoothstep(.035,.035+f,l))*step(.25,fract(k*.5+v.x*.05));vec3 z=mix(w,w2,.14*step(.5,fract(k*.5)));z=mix(z,mix(w2,vec3(1.),.6),t);q=mix(q,z,uM.w*max(.5,t*.95));}
q=mix(q,c,smoothstep(-.21,-.19,D));gl_FragColor=vec4(q,1.);}`,
  }));
const wallM = new THREE.ShaderMaterial({
  uniforms: { ...SH, a: { value: C(0) }, uDot: G.uDot, uS: { value: new THREE.Vector2(16, 11) } },
  vertexShader: `varying vec2 v;uniform vec2 uS;varying float y;void main(){v=position.xz*uS;y=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,0.,v.y,1.);}`,
  fragmentShader: `varying vec2 v;varying float y;uniform vec3 a;uniform float uDot;${SD}void main(){if(sd(v*(1.-y*.012))>0.)discard;${DOT}gl_FragColor=vec4(a*mix(1.,.72,step(dt,.2-y*.75)),1.);}`,
});
const seas = {};
const SEAS = {
  // long combers, all going the same way
  spit: `k=v.y*.62+.5*sin(v.x*.16+uT*.2)+.22*sin(v.x*.5-uT*.5)-uT*.18+rp;l=abs(fract(k)-.5);t=smoothstep(.07,.05,l)*step(.3,fract(v.x*.05+floor(k)*.37));tn=step(.5,fract(k*.5));`,
  ring: `float an=atan(v.x,v.y*1.4);k=length(v*vec2(1.,1.4))<4.6?length(v*vec2(1.,1.4))*1.1+uT*.7+an*.31831:sd(v)*.42-uT*.25+.35*sin(an*5.+uT*.3)+rp;l=abs(fract(k)-.5);t=smoothstep(.055,.04,l)*step(.2,fract(an*1.4+floor(k)*.29));tn=step(.35,fract(k*.5));`,
  // milk
  bank: `vec2 q=v*vec2(.3,.55);k=sin(q.x+uT*.2+sin(q.y*1.3))+cos(q.y*1.2-uT*.25+sin(q.x*.8))+sd(v)*.18;l=abs(fract(k*.8)-.5);t=smoothstep(.045,.03,l);tn=step(.12,fract(k*.4));`,
  back: `k=h(v*.9)*.5-uT*.3+rp;l=abs(fract(k)-.5);t=smoothstep(.06,.045,l);tn=step(.3,fract(k*.5));`,
  deck: `k=v.x*.3+v.y*.7+.6*sin(v.x*.35-uT*.7)+.3*sin(v.y*.9+uT)+rp;l=abs(fract(k)-.5);t=smoothstep(.09,.06,l)*step(.35,fract(v.x*.08-uT*.05+floor(k)*.41));tn=step(.5,fract(k*.5));`,
  // it is nearly still. It is only breathing
  open: `k=length(v*vec2(.55,1.))*.24-uT*.12+.1*sin(atan(v.x,v.y)*7.)+rp;l=abs(fract(k)-.5);t=smoothstep(.04,.028,l);tn=step(.5,fract(k*.5));`,
};
const seaMat = (id) =>
  seas[id] ||
  (seas[id] = new THREE.ShaderMaterial({
    uniforms: { ...SH, ...LIFE, uT: G.uT, uFog: LIFE.uSky, a: { value: C(0) }, b: { value: C(0) }, c: { value: C(0) }, uS: { value: new THREE.Vector2(90, 90) } }, // prettier-ignore
    vertexShader: FLATV,
    fragmentShader: `varying vec2 v;uniform float uT;uniform vec4 uImp[4];uniform vec3 a,b,c,uFog;${SD}
float h(vec2 p){return sin(p.x*.55+uT*.5)+sin(p.y*.7-uT*.4+p.x*.2)+sin((p.x+p.y)*.36+uT*.3)+.6*sin(p.x*1.3-p.y*.9+uT*.7);}
void main(){float D=sd(v),k,l,t,tn,rp=0.;for(int i=0;i<4;i++){float A=uT-uImp[i].z;if(A<4.){float L=length(v-uImp[i].xy)-4.-A*12.;rp+=uImp[i].w*exp(-A*1.3-L*L*.45);}}
{${SEAS[id]}}vec3 q=mix(c,a,tn);q=mix(q,b,t*mix(.9,.55,smoothstep(3.,16.,D)));
float f=.26+.09*sin(v.x*2.7+uT*2.)+.07*sin(v.y*3.9-uT*2.6)+.08*sin(uT*.8+v.x*.4);q=mix(q,b,smoothstep(f+.12,f,D)*.95);q=mix(q,vec3(1.),smoothstep(.09,.05,abs(D-f-.4-.2*sin(uT*.7+v.x*.5-v.y*.3)))*.55);
q=mix(q,uFog,smoothstep(18.,52.,length(v)));gl_FragColor=vec4(q,1.);}`,
  }));
const put = (u, L, s = 1) => u.set(L.x * s, L.z * s, L.hole ? L.hole[0] : 0, L.kind === 'bar' ? L.r : 0);
// some scenes happen a long way out. Then there is no ground for the foam to be round
const afloat = (on) => (SH.uM.value.z = on ? 0.001 : 1);
// world.set calls this instead of laying the usual oval
function base(id, sea) {
  return (W, P, add, art, key) => {
    put(SH.uA.value, LAND[id]);
    put(SH.uB.value, LAND[id]);
    SH.uM.value.set(1, LAND[id].hole ? LAND[id].hole[1] / LAND[id].hole[0] : 0.7, 1, 0);
    SH.uH.value.forEach((h) => h.set(0, 0, 0, 0));
    W.grow = null;
    const wm = seaMat(sea),
      water = add(QUAD, wm, 0.3);
    water.position.y = -0.7;
    wm.uniforms.a.value.set(P.water);
    wm.uniforms.b.value.set(P.wave);
    wm.uniforms.c.value.set(P.water).multiplyScalar(sea === 'bank' ? 0.965 : 0.84);
    wallM.uniforms.a.value.set(P.edge);
    const walls = [];
    for (let i = 0; i < 6; i++) {
      const m = add(QUAD, wallM, 0.21 + i * 0.008);
      m.position.y = -0.09 - i * 0.115;
      walls.push(m);
    }
    const tm = topMat(key, art, id),
      u = tm.uniforms;
    u.a.value.set(P.floor);
    u.b.value.set(P.line);
    u.c.value.set(P.edge);
    u.d.value.set(P.sh).lerp(C(0xffffff), 0.78);
    u.w.value.set(P.water);
    u.w2.value.set(P.wave);
    const top = add(QUAD, tm, 0.2);
    W.water = water;
    return [...walls, top];
  };
}
OWN.base = base;
// every frame: the ground as the sim has it
const seen = { k: 1, wet: 0, mix: 1, id: null, h: [] };
export function follow(A, wet, dt) {
  if (!A || !A.id) return;
  if (seen.id !== A.id) {
    // it changes shape slowly enough to watch
    if (A.was && A.was.id === seen.id) {
      SH.uB.value.copy(SH.uA.value);
      seen.mix = 0;
    } else seen.mix = 1;
    seen.id = A.id;
    seen.h = [];
    put(SH.uA.value, LAND[A.id]);
  }
  seen.mix = min(1, seen.mix + dt * 0.9);
  seen.wet = damp(seen.wet, wet ? 1 : 0, 2, dt);
  const L = LAND[A.id];
  SH.uM.value.set(seen.mix * seen.mix * (3 - 2 * seen.mix), L.hole ? L.hole[1] / L.hole[0] : 0.7, A.k, seen.wet);
  SH.uH.value.forEach((v, i) => {
    const h = A.holes[i];
    if (!h) return v.set(0, 0, 0, 0);
    // it goes quickly, and it comes back slowly
    const u = min(1, h.t / 0.22, max(0, (h.T - h.t) / 0.8));
    v.set(h.x, h.z, h.r * u * (1 + 0.02 * sin(h.t * 5)), 0);
  });
}
export const landId = () => seen.id;

// ================================================================ pieces
const gull = (f, x, y, z, s, c) => f.add(ribbon([[-1, 0.3], [-0.45, 0.42], [0, 0], [0.45, 0.42], [1, 0.3]], 0.1, 0.04), c, { p: [x, y, z], s, haze: -9 }); // prettier-ignore
const stake = (k, x, z, h, P, c, o = {}) => {
  k.add(cyl(0.8, 1, 6), c, { p: [x, -0.8, z], s: [0.13, h + 0.8, 0.13], ...o });
};
const hatOn = (k, x, y, z, s, c, P, r = [0, 0, 0.12]) => {
  k.add(spun('hat', HAT, 14), c, { p: [x, y, z], s, r });
  k.add(cyl(1, 1, 12), P.prop2, { p: [x, y + 0.16 * s, z], s: [0.6 * s, 0.13 * s, 0.6 * s], r });
};
const bench = (k, x, z, a, P) => {
  const c = cos(a),
    s = sin(a),
    b = (dx, y, dz, w, h, d, col, rx = 0) =>
      k.add(box(), col, { p: [x + dx * c + dz * s, y, z - dx * s + dz * c], s: [w, h, d], r: [rx, a, 0, 'YXZ'] });
  b(0, 0.62, 0, 2.2, 0.12, 0.6, P.prop2);
  b(0, 1.05, -0.32, 2.2, 0.34, 0.1, P.prop2);
  for (const e of [-0.9, 0.9]) b(e, 0.28, 0, 0.12, 0.6, 0.5, P.prop);
};
const chair = (k, x, y, z, a, c, s = 1, l = 0) => {
  const C0 = cos(a),
    S0 = sin(a),
    b = (dx, dy, dz, w, h, d) =>
      k.add(box(), c, { p: [x + (dx * C0 + dz * S0) * s, y + dy * s, z + (-dx * S0 + dz * C0) * s], s: [w * s, h * s, d * s], r: [0, a, l] }); // prettier-ignore
  b(0, 0.9, 0, 0.9, 0.12, 0.9);
  b(0, 1.7, -0.4, 0.9, 0.9, 0.1);
  for (const e of [-0.38, 0.38]) for (const f of [-0.38, 0.38]) b(e, 0.4, f, 0.1, 1.0, 0.1);
};
const letterbox = (k, x, z, s, c, P) => {
  k.add(cyl(1, 1, 14), c, { p: [x, 0, z], s: [0.42 * s, 1.5 * s, 0.42 * s] });
  k.add(orb(14, 8), c, { p: [x, 1.5 * s, z], s: [0.48 * s, 0.26 * s, 0.48 * s] });
  k.add(cyl(1, 1, 14), P.out, { p: [x, 0, z], s: [0.45 * s, 0.24 * s, 0.45 * s] });
  k.add(box(), P.out, { p: [x, 1.16 * s, z + 0.42 * s], s: [0.42 * s, 0.09 * s, 0.05], glow: 1 });
  k.add(box(), 0xfff4dc, { p: [x, 0.8 * s, z + 0.43 * s], s: [0.32 * s, 0.24 * s, 0.03] });
};
const cottage = (k, x, y, z, s, a, c, P) => {
  k.add(box(), c, { p: [x, y + 0.6 * s, z], s: [1.4 * s, 1.2 * s, 1.1 * s], r: [0, a, 0] });
  k.add(cone(4), P.prop2, { p: [x, y + 1.15 * s, z], s: [1.25 * s, 0.95 * s, 1.05 * s], r: [0, a + PI / 4, 0] });
  k.add(box(), 0xffd23d, { p: [x + sin(a) * 0.56 * s, y + 0.66 * s, z + cos(a) * 0.56 * s], s: [0.32 * s, 0.36 * s, 0.06], r: [0, a, 0], glow: 1 }); // prettier-ignore
  k.add(cyl(1, 1, 6), P.out, { p: [x + 0.35 * s, y + 1.5 * s, z], s: [0.1 * s, 0.7 * s, 0.1 * s] });
};
const mover = (W, f, fn) => {
  const k = new Kit();
  f(k);
  const o = k.flat();
  W.g.add(o);
  W.movers.push({ o, fn });
};
const cliffs = (f, R, z, h, white, green, gap) => {
  let x = -60;
  while (x < 60) {
    const w = 7 + R() * 9,
      hh = h * (0.55 + R() * 0.6);
    if (!(x + w > gap[0] && x < gap[1])) {
      f.add(poly([[0, 0], [w, 0], [w - 0.7, hh], [w * 0.5, hh + 0.5, 0.6, hh - 0.2]]), white, { p: [x, -1.4, z], haze: 1.2 }); // prettier-ignore
      f.add(poly([[0.5, hh - 0.35], [w * 0.5, hh + 0.35, w - 0.6, hh - 0.2], [w - 0.4, hh + 0.35], [w * 0.5, hh + 1.1, 0.3, hh + 0.25]]), green, { p: [x, -1.4, z + 0.1], haze: -9 }); // prettier-ignore
      for (let i = 0; i < 3; i++) f.add(poly([[0, 0], [0.12, 0], [0.3, -hh * 0.5], [0.16, -hh * 0.5]]), mix(white, green, 0.3), { p: [x + 1 + R() * (w - 2), -1.4 + hh * 0.9, z + 0.12], haze: -9 }); // prettier-ignore
    }
    x += w * 0.92;
  }
};

// ================================================================ The Long Way Over
const road = (k, R, P) => {
  // it carries on in both directions, slightly under the sea
  for (const e of [-1, 1])
    for (let i = 0; i < 7; i++)
      k.add(box(), i % 2 ? P.floor : mix(P.floor, P.line, 0.5), { p: [e * (14.4 + i * 2.1), -0.62 - i * 0.035, 0.14 * sin(i * 3)], s: [1.85, 0.42, 4.9 - i * 0.1], r: [0.03 * sin(i * 2), 0.04 * sin(i), e * 0.02] }); // prettier-ignore
};
const spit = [0, 1].map((n) => ({
  wx: 'spray',
  wxc: 0xffffff,
  fg: 'reed',
  sun: n ? [-13, 9, 6] : [11, 10.5, 9],
  floor: `vec2 q=v;q.x+=.5*mod(floor(q.y*.95),2.)*1.7;vec2 g=vec2(fract(q.x/1.7)-.5,fract(q.y*.95)-.5);p=max(L(abs(g.x)-.5,.012),L(abs(g.y)-.5,.02));p*=step(.12,hh(floor(vec2(q.x/1.7,q.y*.95))));hl=.5*step(.82,hh(floor(vec2(q.x/1.7,q.y*.95))+3.));float w=fract(v.x*.11+uT*.05);p=max(p,.0*w);`,
  base: base('spit', 'spit'),
  afloat,
  build(k, f, R, P, W) {
    road(k, R, P);
    for (let i = 0; i < 9; i++) {
      const x = -12 + i * 3 + (R() - 0.5) * 0.5,
        h = 2.0 + R() * 0.7,
        c = i % 3 === 1 ? P.prop2 : P.prop;
      if (i === 4 + n) continue; // the post that is not there
      stake(k, x, -3.15, h, P, c, { r: [0, 0, (R() - 0.5) * 0.14] });
      k.add(cyl(1, 1, 7), 0xffffff, { p: [x, h - 0.55, -3.15], s: [0.16, 0.24, 0.16] });
      if ((i * 5 + n * 3) % 7 < 2) hatOn(k, x, h, -3.15, 0.55, 0xffe6b0, P);
    }
    for (const x of [-10.5, -4.6, 5.2, 11]) stake(k, x, 3.25, 0.5, P, P.prop);
    if (n) bench(k, 3.2, -4.6, 0.15, P);
    else k.add(sword(), 0xf6fbff, { p: [-7.4, -0.05, -3.0], s: 1.1, r: [0.1, 0.6, 0.2] });
    // the other shore, and how far away it is
    const q = mix(P.fog, P.prop, 0.42),
      q2 = mix(P.fog, P.prop, 0.26);
    f.add(poly([[-60, 0], [60, 0], [60, 1.6], [30, 2.6, 12, 1.4], [-10, 0.5, -30, 1.8], [-48, 2.6, -60, 1.2]]), q2, { p: [0, -1.2, -58], haze: 0.4 }); // prettier-ignore
    for (let i = 0; i < 26; i++) f.add(poly([[-0.05, 0], [0.05, 0], [0.05, 1], [-0.05, 1]]), q, { p: [-4 + i * i * 0.075 + i * 0.25, -1.1, -52 + i * 0.5], s: [1 + i * 0.12, 1.4 + i * 0.12, 1], haze: -9 }); // prettier-ignore
    for (const [x, y, s] of [[-14, 12, 1.6], [-10.5, 13.4, 1.1], [5, 15, 1.3], [22, 12, 1.5]]) gull(f, x, y, -40, s, P.out); // prettier-ignore
    mover(W, (g) => boat(g, 0, 0, 0, 1.6, 0, mix(P.fog, P.prop, 0.6), P), (o, t) => o.position.set(28 - ((t * 0.3) % 60), -0.9 + 0.1 * sin(t), -36)); // prettier-ignore
    W.perch = [[-9, 2.55, -3.15], [6, 2.45, -3.15], [9, 2.4, -3.15], [2.4, 1.25, -4.9]].filter((_, i) => i < 3 + n); // prettier-ignore
  },
}));
const spitM = {
  ...spit[0],
  sun: [3.4, 7.6, 11],
  build(k, f, R, P, W) {
    spit[1].build(k, f, R, P, W);
    // a finishing post, with bunting. She put it up herself
    for (const e of [-1, 1]) k.add(cyl(0.8, 1, 7), P.prop2, { p: [e * 3.4, -0.8, -4.4], s: [0.2, 5.4, 0.2] });
    k.add(box(), P.prop2, { p: [0, 4.5, -4.4], s: [7.2, 0.7, 0.2] });
    for (let i = 0; i < 12; i++) k.add(box(), i % 2 ? 0xffffff : P.out, { p: [-3.0 + i * 0.545, 4.66 - (i % 2) * 0.32, -4.28], s: [0.5, 0.3, 0.06] }); // prettier-ignore
    for (let i = 0; i < 15; i++) k.add(cone(3), [P.prop2, 0xffffff, 0x17b3a4][i % 3], { p: [-9.5 + i * 1.36, 3.5 - 0.6 * sin((i % 7) * 0.52), -3.9], s: [0.2, 0.5, 0.05], r: [PI, 0, 0], sway: 1.4, base: 4.2, ph: i }); // prettier-ignore
  },
};
// ================================================================ The Plughole
const TURF = `float r=length(v*vec2(1.,1.4));p=L(fract(r*.5+.1*sin(atan(v.x,v.y)*6.))-.5,.03)*step(.25,fract(atan(v.x,v.y)*3.+floor(r*.5)*.4));vec2 c=floor(v*1.3);vec2 g=fract(v*1.3)-.5;float z=hh(c);p=max(p,step(.72,z)*F(abs(g.x+(z-.5)*.4)-.03-.05*g.y)*step(abs(g.y),.22));hl=.55*step(.93,hh(c+9.))*step(length(g),.16)*2.;`;
const ringDress = (k, R, P, n) => {
  // chalk, all round the lip
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * TAU + R() * 0.1,
      s = 1.02;
    k.add(orb(7, 5), i % 4 ? 0xfff6e6 : 0xe4dcd0, { p: [sin(a) * 3.22 * s, -0.12, cos(a) * 2.27 * s], s: [0.3 + R() * 0.16, 0.16 + R() * 0.05, 0.24], r: [0, a, 0] }); // prettier-ignore
  }
  for (const [x, z, s] of n ? [[-8.6, -6.2, 1], [8.8, -6.0, 0.95]] : [[-9.4, -5.4, 1]]) letterbox(k, x, z, s, P.prop2, P); // prettier-ignore
  for (let i = 0; i < 7; i++) {
    const a = -1.3 + i * 0.43,
      x = sin(a) * 10.4,
      z = -cos(a) * 8.1;
    if (i % 2) k.add(cone(5), mix(P.floor, P.sh, 0.35), { p: [x, -0.2, z], s: [0.7, 1.1 + R() * 0.5, 0.7], sway: 0.3 });
    k.add(orb(8, 6), i % 3 ? 0xffffff : P.prop2, { p: [x + 0.7, 0.05, z + 0.3], s: 0.16, sway: 0.5 });
  }
};
const goat = (f, x, y, z, s, c, c2) => {
  f.add(poly([[-0.9, 0.7], [0.5, 0.75], [0.75, 1.35], [0.62, 1.9], [0.9, 1.42], [1.25, 1.28], [1.2, 1.05], [0.95, 1.0], [0.85, 0.55], [0.7, 0], [0.55, 0], [0.5, 0.35], [-0.5, 0.35], [-0.55, 0], [-0.72, 0], [-0.8, 0.45], [-1.05, 0.85]]), c, { p: [x, y, z], s: [s, abs(s), 1], haze: -9 }); // prettier-ignore
  void c2;
};
const ring = [0, 1].map((n) => ({
  wx: 'fluff',
  wxc: 0xffffff,
  fg: 'reed',
  sun: n ? [12, 14, 5.5] : [-10, 12, 7],
  floor: TURF,
  base: base('ring', 'ring'),
  afloat,
  build(k, f, R, P, W) {
    ringDress(k, R, P, n);
    cliffs(f, R, -50, 9, mix(P.fog, 0xffffff, 0.75), mix(P.fog, P.line, 0.75), n ? [-16, 8] : [2, 24]);
    cliffs(f, R, -40, 5, 0xfffaf0, mix(P.floor, P.line, 0.6), n ? [-34, 16] : [-14, 30]);
    if (!n) {
      f.add(poly([[-7, 0], [-6, 3.4, -2, 3.9], [2, 4.4, 5, 3.6], [7, 2.8, 8, 0]]), 0xfffaf0, { p: [20, -1.4, -39.5], haze: 1 }); // prettier-ignore
      f.add(poly([[-6.4, 3.0], [-3, 4.0, 0, 4.1], [4, 4.2, 6.6, 2.6], [5, 5.0, 1, 5.0], [-4, 5.0, -6.4, 3.0]]), mix(P.floor, P.line, 0.6), { p: [20, -1.4, -39.4], haze: -9 }); // prettier-ignore
      goat(f, 18, 3.3, -39.6, 1.2, P.out);
      goat(f, 21.8, 3.25, -39.6, -0.9, P.out);
    } else for (const [x, y, s] of [[-9, 13, 1.5], [-5, 14.5, 1], [14, 11, 1.4]]) gull(f, x, y, -40, s, P.out); // prettier-ignore
    W.steam.push([0, -0.9, 0, 0.42]);
    W.perch = [[-9.4, 1.72, -5.4], [7, -0.02, -6.6], [8.2, -0.02, -6.1]]; // prettier-ignore
  },
}));
const ringM = {
  ...ring[1],
  floor:
    TURF +
    `p=max(p,L(abs(v.x)-6.8,.035)*step(abs(v.y),4.2));p=max(p,L(abs(v.y)-4.2,.035)*step(abs(v.x),6.8));p=max(p,L(v.x,.035)*step(2.4,abs(v.y))*step(abs(v.y),4.2));`,
  build(k, f, R, P, W) {
    ring[0].build(k, f, R, P, W);
    letterbox(k, 9.2, -5.6, 1, P.prop2, P);
    // his side: a chair, a desk, and a very tall in-tray
    chair(k, 3.0, 0, -8.4, 0.3, P.prop, 1.1);
    k.add(box(), P.prop, { p: [0, 1.25, -8.9], s: [3.2, 0.16, 1.3] });
    for (const e of [-1.4, 1.4]) k.add(box(), P.prop, { p: [e, 0.4, -8.9], s: [0.16, 1.7, 1.1] });
    for (let i = 0; i < 17; i++) k.add(box(), [0xfff4dc, 0xffd9e4, 0xd8ecff, 0xffe9a8][i % 4], { p: [-0.85 + 0.09 * sin(i * 2.3), 1.42 + i * 0.13, -8.9 + 0.05 * cos(i * 3)], s: [0.95, 0.1, 0.65], r: [0, 0.2 * sin(i * 1.9), 0] }); // prettier-ignore
    k.add(cyl(0.7, 1, 10), 0x2a1a5e, { p: [0.55, 1.33, -8.7], s: [0.2, 0.32, 0.2] });
    k.add(cone(4), 0xffffff, { p: [0.55, 1.6, -8.7], s: [0.07, 0.95, 0.07], r: [0, 0, -0.35] });
  },
};
// ================================================================ What Is Left of It
const SAND = `float r=v.y*1.05+.5*sin(v.x*.5+.6)+.2*sin(v.x*1.2+v.y*.3);p=L(fract(r)-.5,.035)*step(.3,hh(vec2(floor(r),floor(v.x*.22+floor(r)*.37))));float o=length(v*vec2(1.,1.42));p=max(p,L(fract(o*.24)-.5,.012)*.7);hl=.4*step(.9,hh(floor(v*3.)))*step(length(fract(v*3.)-.5),.2)*2.;`;
const roofs = (f, R, P, z, y, n, c) => {
  for (let i = 0; i < n; i++) {
    const x = -44 + (i / n) * 88 + R() * 3,
      w = 2 + R() * 2.4,
      h = 1.4 + R() * 1.6;
    f.add(poly([[-w, 0], [w, 0], [0, h]]), c, { p: [x, y - R() * 1.2, z], r: [0, 0, (R() - 0.5) * 0.25], haze: 0.1 }); // prettier-ignore
    if (i % 2) f.add(poly([[-0.35, 0], [0.35, 0], [0.35, h + 0.9], [-0.35, h + 0.9]]), c, { p: [x + w * 0.45, y - 0.6, z + 0.05], haze: 0.1 }); // prettier-ignore
  }
};
const bank = [0, 1].map((n) => ({
  wx: 'fluff',
  wxc: 0xff8a6a,
  fg: 'shell',
  sun: n ? [8, 7, 9] : [-7, 8, 12],
  floor: SAND,
  base: base('bank', 'bank'),
  afloat,
  build(k, f, R, P, W) {
    // the rest of the garden
    chair(k, -8.6, -1.1, -8.0, 0.5, P.prop, 1.1, 0.12);
    chair(k, 10.4, -1.5, -7.0, -0.7, P.prop, 1.1, -0.2);
    if (n) {
      k.add(cyl(1, 0.8, 12), P.prop2, { p: [5.4, -0.7, -8.6], s: [0.4, 1.5, 0.4] });
      for (let i = 0; i < 3; i++) k.add(cone(6), [P.prop2, 0xffd36b, P.prop][i], { p: [5.3 + i * 0.14, 0.3, -8.6 + i * 0.1], s: [0.13, 1.9, 0.13], r: [0.1 * i, 0, -0.2 + i * 0.22] }); // prettier-ignore
    } else {
      // a gate, still shut
      for (const e of [-1, 1]) k.add(cyl(1, 1, 7), P.prop, { p: [4.6 + e * 1.4, -0.8, -8.9], s: [0.16, 2.9, 0.16] });
      for (let i = 0; i < 6; i++) k.add(box(), 0xfff1dc, { p: [3.55 + i * 0.42, 0.75 + 0.12 * sin(i * 0.63 * PI), -8.9], s: [0.2, 1.7, 0.09] }); // prettier-ignore
      for (const y of [0.35, 1.15]) k.add(box(), 0xfff1dc, { p: [4.6, y, -8.86], s: [2.7, 0.14, 0.1] });
    }
    for (let i = 0; i < 9; i++) k.add(orb(8, 6), i % 2 ? P.prop : mix(P.prop, P.floor, 0.35), { p: [sin(i * 2.4) * (11 + i % 3), -0.7, -7.6 - (i % 4) * 0.8], s: [0.6 + R() * 0.5, 0.45, 0.5] }); // prettier-ignore
    roofs(f, R, P, -46, -1.4, 13, mix(P.fog, P.prop, 0.36));
    roofs(f, R, P, -38, -1.9, 8, mix(P.fog, P.prop, 0.6));
    for (const [x, y, s] of [[-15, 11, 1.3], [16, 13, 1.1]]) gull(f, x, y, -40, s, P.out); // prettier-ignore
    W.perch = [[-8.6, 0.85, -8.4], [10.3, 0.4, -7.4], [4.2, 1.7, -8.9], [5.4, 1.7, -8.9]].slice(n ? 0 : 0, n ? 2 : 4); // prettier-ignore
  },
}));
const bankM = {
  ...bank[0],
  sun: [2.5, 8, 14],
  build(k, f, R, P, W) {
    bank[1].build(k, f, R, P, W);
    // a line of washing, and a towel put out
    for (const e of [-1, 1]) k.add(cyl(0.8, 1, 7), P.prop, { p: [e * 5.6 - 1, -0.8, -9.4], s: [0.15, 4.5, 0.15] });
    k.add(cyl(1, 1, 5), 0xfff1dc, { p: [4.6, 3.4, -9.4], s: [0.03, 11.2, 0.03], r: [0, 0, PI / 2] });
    for (let i = 0; i < 8; i++) k.add(box(), [0xfff1dc, P.prop2, 0xffd36b, 0xffa9c4][i % 4], { p: [-5.6 + i * 1.32, 2.65, -9.4], s: [0.95, 1.35, 0.05], sway: 1.5, base: 3.5, ph: i * 0.7 }); // prettier-ignore
  },
};
// ================================================================ Somebody Large
const HIDE = `vec2 q=v*vec2(.5,.8);p=L(fract(v.y*.62+.35*sin(v.x*.34))-.5,.022)*step(.22,fract(v.x*.07+floor(v.y*.62)*.31));vec2 c=floor(v*.62),g=fract(v*.62)-.5;float z=hh(c);float d=length(g-(vec2(hh(c+3.),hh(c+7.))-.5)*.5);p=max(p,step(.62,z)*max(L(d-.2*z,.03),F(d-.07)));hl=.5*step(.86,z)*step(d,.3)*1.4;`;
const village = (k, R, P, L) => L.forEach(([x, z, s], i) => cottage(k, x, -0.05, z, s, (i % 3) * 0.3 - 0.3, i % 2 ? 0xfff4dc : 0xffd9e4, P)); // prettier-ignore
const back = [0, 1].map((n) => ({
  wx: 'rise',
  wxc: 0xffffff,
  fg: 'reed',
  sun: n ? [9, 13, 6] : [-6, 10, 10],
  floor: HIDE,
  base: base('back', 'back'),
  afloat,
  build(k, f, R, P, W) {
    const big = mix(P.fog, P.prop, 0.75),
      far = mix(P.fog, P.prop, 0.4);
    // the rest of it, going down and coming up
    f.add(poly([[-9, 0], [-5, 5, 0, 5.4], [6, 5.4, 10, 0]]), big, { p: [n ? -24 : 25, -1.8, -34], haze: 0.3 }); // prettier-ignore
    f.add(poly([[-7, 0], [-3, 3.4, 0, 3.6], [4, 3.6, 7, 0]]), far, { p: [n ? -38 : 40, -1.8, -42], haze: 0.3 }); // prettier-ignore
    mover(
      W,
      (q) => q.add(poly([[-0.8, 0], [-0.5, 3.4, -4.4, 5.6], [-1.6, 5.8, 0, 4.4], [1.6, 5.8, 4.4, 5.6], [0.5, 3.4, 0.8, 0]]), big, { haze: 0.2 }), // prettier-ignore
      (o, t) => {
        o.position.set(n ? -36 : 37, -2.6 + 1.4 * sin(t * 0.4), -36);
        o.rotation.z = 0.12 * sin(t * 0.4 + 1);
        o.scale.setScalar(1.25);
      },
    );
    village(k, R, P, n ? [[-9.6, -4.9, 0.8], [-7.6, -5.9, 0.95], [-5.4, -6.3, 0.7], [9.2, -5.0, 0.85]] : [[7.2, -5.9, 0.85], [9.3, -4.9, 1], [-9.8, -4.7, 0.75]]); // prettier-ignore
    for (let i = 0; i < 16; i++) {
      const a = -1.45 + R() * 2.9;
      k.add(cone(7), i % 3 ? 0xfff4dc : P.prop2, { p: [sin(a) * 10.7, -0.15, -cos(a) * 5.85], s: [0.2 + R() * 0.16, 0.26 + R() * 0.2, 0.2 + R() * 0.16] }); // prettier-ignore
    }
    // it breathes
    W.steam.push([n ? 3.5 : -3.2, -0.2, -6.4, 0.75]);
    k.add(hoop(0.16, TAU, 18), P.edge, { p: [n ? 3.5 : -3.2, 0, -6.4], s: [0.75, 0.5, 0.6], r: [-PI / 2, 0, 0] });
    for (const [x, y, s] of [[-12, 12, 1.4], [-8.6, 13.2, 1], [19, 10.5, 1.2]]) gull(f, x, y, -40, s, P.out); // prettier-ignore
    W.perch = [[-1, 0, -5.7], [0.4, 0, -5.8], [5.2, 0, -5.1], [-6, 0, -4.7]]; // prettier-ignore
  },
}));
// ================================================================ The Good Ship
const PLANK = `float y=v.y*.92;float r=floor(y);p=L(abs(fract(y)-.5)-.5,.025);float x=v.x*.23+hh(vec2(r,2.))*3.;p=max(p,L(abs(fract(x)-.5)-.5,.006));p=max(p,.5*L(fract(y*3.+.12*sin(v.x*.7+r*3.))-.5,.02)*step(.72,hh(vec2(r,floor(x)))));vec2 h0=vec2(fract(x)-.03,fract(y)-.5);p=max(p,F(length(h0*vec2(4.,1.))-.06));s=.4*step(.86,hh(vec2(floor(x),r)));`;
const deck = [0, 1].map((n) => ({
  wx: 'lint',
  wxc: 0xffe9b0,
  fg: 'thread',
  sun: n ? [-11, 9.5, 8] : [7, 9, 11],
  floor: PLANK,
  base: base('deck', 'deck'),
  afloat,
  build(k, f, R, P, W) {
    // the rail along the back, most of it
    for (let i = 0; i < 12; i++) {
      const x = -10.2 + i * 1.86;
      if ((i + n * 4) % 6 === 3) continue;
      k.add(cyl(0.8, 1, 7), P.prop, { p: [x, -0.1, -4.75], s: [0.15, 1.3 + R() * 0.15, 0.15], r: [0, 0, (R() - 0.5) * 0.12] });
      k.add(orb(8, 6), P.prop2, { p: [x, 1.32, -4.75], s: 0.17 });
      if ((i + 1 + n * 4) % 6 !== 3 && i < 11) k.add(box(), P.prop, { p: [x + 0.93, 1.02 + 0.03 * sin(i * 3), -4.75], s: [1.9, 0.12, 0.14], r: [0, 0, 0.05 * sin(i * 5)] }); // prettier-ignore
    }
    // what is left of the mast, and the sail, which has its own ideas
    const mx = n ? 5.4 : -5.2;
    k.add(cyl(0.7, 1, 10), P.prop, { p: [mx, -0.8, -6.4], s: [0.42, 9, 0.42], r: [0, 0, n ? 0.12 : -0.1] });
    for (let i = 0; i < 9; i++) k.add(box(), i % 3 ? 0xfff1d8 : P.prop2, { p: [mx + (n ? -0.6 : 0.6) + (n ? -1 : 1) * (0.5 + i * 0.52), 4.7 + 0.22 * sin(i) - i * 0.1, -6.35], s: [0.56, 3.0 - i * 0.2, 0.06], r: [0, 0.25 * sin(i * 0.9), 0.05], sway: 1.5, base: 7.2, ph: i * 0.35 }); // prettier-ignore
    for (const e of [-1, 1]) k.add(cyl(1, 1, 5), P.out, { p: [mx + e * 2.6, 0.3, -5.4], s: [0.035, 6.4, 0.035], r: [-0.1, 0, e * 0.42] }); // prettier-ignore
    if (n) {
      k.add(cyl(1, 1, 14), P.prop2, { p: [-8.2, 0, -5.6], s: [0.75, 1.0, 0.75] });
      k.add(cyl(1, 1, 14), P.prop, { p: [-8.2, 0.3, -5.6], s: [0.8, 0.14, 0.8] });
    } else {
      // trousers, on a line
      k.add(cyl(1, 1, 5), P.out, { p: [9.6, 2.9, -5.6], s: [0.03, 5.2, 0.03], r: [0, 0, PI / 2] });
      for (const e of [-0.24, 0.24])
        k.add(box(), 0xffffff, { p: [7.2 + e, 2.1, -5.6], s: [0.4, 1.5, 0.12], sway: 1.8, base: 2.9, ph: 3 });
      k.add(box(), 0xffffff, { p: [7.2, 2.78, -5.6], s: [0.95, 0.3, 0.14], sway: 1.8, base: 2.9, ph: 3 });
    }
    // others that nearly made it
    const c = mix(P.fog, P.prop, 0.45),
      c2 = mix(P.fog, P.prop, 0.28);
    for (const [x, z, s, r, q] of [
      [-26, -44, 2.2, 0.4, c],
      [18, -48, 2.6, -0.3, c2],
      [34, -42, 1.8, 0.7, c],
    ]) {
      // prettier-ignore
      f.add(poly([[-4, 2.4], [-3, 0, 0, -0.4], [3, 0, 4.6, 2.8], [3.6, 2.2], [-3.4, 1.9]]), q, { p: [x, -1.2, z], s: [s, s, 1], r: [0, 0, r], haze: 0.4 }); // prettier-ignore
      f.add(poly([[-0.14, 0], [0.14, 0], [0.08, 6], [-0.08, 6]]), q, { p: [x, -0.6, z + 0.05], s: [s, s, 1], r: [0, 0, r + 0.12], haze: -9 }); // prettier-ignore
      f.add(poly([[0, 0], [2.4, 0.4], [0.3, 3.2]]), q, { p: [x - r * 3, 2.4 * s, z + 0.04], s: [s, s, 1], r: [0, 0, r + 0.12], haze: -9 }); // prettier-ignore
    }
    W.perch = [[-10.2, 1.5, -4.75], [-2.76, 1.5, -4.75], [0.96, 1.5, -4.75], [8.4, 1.5, -4.75]].filter((_, i) => i !== (n ? 1 : 2)); // prettier-ignore
  },
}));
// ================================================================ As Far as It Goes
const STILL = `float r=length(v*vec2(1.,1.42));float a=atan(v.x,v.y);p=L(fract(r*.42-uT*.06+.05*sin(a*5.))-.5,.022)*step(.15,fract(a*2.+floor(r*.42-uT*.06)*.37));hl=.6*smoothstep(.0,1.,sin(v.x*.5+v.y*1.4-uT*.4)*.5+.2);`;
const open = (id) => ({
  wx: 'rise',
  wxc: 0xffffff,
  fg: 'reed',
  sun: id === 'open3' ? [0, 9, 13] : id === 'open2' ? [-6, 4, 9] : [6, 5.5, 8],
  floor: STILL,
  base: base(id, 'open'),
  afloat,
  build(k, f, R, P, W) {
    // the way you came, all of it, very small
    const c = mix(P.fog, P.prop, 0.32),
      c2 = mix(P.fog, P.prop, 0.44);
    stairway(f, -23, -0.6, -56, 1.05, c, c2, 5);
    f.add(
      poly([
        [-13, 0],
        [13, 0],
        [10, 0.7, 2, 0.8],
        [-8, 1.0, -13, 0],
      ]),
      c2,
      { p: [-23, -0.9, -55], haze: -9 },
    );
    f.add(disc(10), 0xffd23d, { p: [-18.6, 0.6, -54.8], s: 0.22, haze: -9 });
    for (let i = 0; i < 9; i++) f.add(ribbon([[-6 - R() * 9, 0], [0, 0.2], [7 + R() * 9, 0]], 0.03, 0.14), mix(P.fog, 0xffffff, 0.6), { p: [(R() - 0.5) * 70, 8 + i * 1.6, -57], haze: -9 }); // prettier-ignore
    for (const [x, y, s] of [[10, 13, 0.9], [13, 14, 0.7]]) gull(f, x, y, -40, s, c2); // prettier-ignore
    W.perch = [];
  },
});
Object.assign(ROOMSET, { spit, ring, bank, back, deck, open1: [open('open1')], open2: [open('open2')], open3: [open('open3')] });
Object.assign(SEAT, { spit: spitM, ring: ringM, bank: bankM, back: back[0], deck: deck[0], open1: open('open1'), open2: open('open2'), open3: open('open3') }); // prettier-ignore
void clamp;
void PTS;
void lantern;
