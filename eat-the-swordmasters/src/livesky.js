// What an hour and a weather look like: other inks for every place, where the sun is, shadows that get long, light on the floor in the shape of
// whatever it came through, rain that rings, fog that lies along the edge and never over anybody. world.js asks for all of it through AIRS.
import * as THREE from 'three';
import { C, G, TAU } from './gfx.js';
import { AIRS } from './world.js';
import { Kit, WX, poly, disc, ribbon, weather } from './kit.js';
const { sin, cos, PI, max, abs, random } = Math;
const mix = (a, b, k) => C(a).lerp(C(b), k).getHex();

// ---------------------------------------------------------------- inks. Day is how each place was drawn to begin with
const T = (fog, water, wave, sun, floor, line, prop, more) => ({ fog, water, wave, sun, floor, line, prop, ...more });
export const INKS = {
  reeds: {
    dawn: T(0xffc9b8, 0x5fb4b4, 0xfff0dc, 0xff7a5a, 0xffeadb, 0xf5c6aa, 0x2f6f7c),
    dusk: T(0xff8f55, 0x7c3a78, 0xffb765, 0xffe67a, 0xffdda0, 0xeaa562, 0x4f2558, { sh: 0x5a2450 }),
    night: T(0x25457a, 0x12355c, 0x5aa6c4, 0xf7f0d4, 0xd6e2f6, 0xa4badf, 0x0d2a4a, {
      sh: 0x22305e,
      edge: 0x4a5a96,
      prop2: 0xe07a6a,
    }),
  },
  abbey: {
    dawn: T(0xffe0b4, 0xe59a8e, 0xfff3dc, 0xff9a4a, 0xffe3d2, 0xf4c0a8, 0xb5506e),
    dusk: T(0xb8386a, 0x7c2054, 0xff8a5c, 0xffc84a, 0xffd2c8, 0xf2a698, 0x5c153e, { prop2: 0xffcf86 }),
    night: T(0x33276a, 0x241850, 0xa86a9c, 0xffeab4, 0xe4c2de, 0xc191c2, 0x431c50, { prop2: 0xecc4b4, sh: 0x34184c }),
  },
  weir: {
    dawn: T(0xffb4c8, 0x7464cc, 0xffd6e4, 0xfff4a8, 0xe6daff, 0xc3b2f4, 0x4c329c),
    dusk: T(0xff7664, 0x561c7c, 0xff9c96, 0xffe278, 0xdebaf4, 0xba90e6, 0x36135c),
    night: T(0x191350, 0x100a38, 0x5a5ad0, 0xd6e6ff, 0xaab2f2, 0x7f8ae2, 0x0d0930, { prop2: 0xe872b4 }),
  },
  // it is always dark down there. It is not always the same dark
  deep: {
    dawn: T(0x2a8580, 0x0f5058, 0x5cc4a4, 0xfff0b0, 0x1e6e7a, 0x3a9c98, 0x0b3c46),
    dusk: T(0x5c2c60, 0x2c143e, 0x9a4e78, 0xff7f3c, 0x1b6a78, 0x3a8090, 0x230c30),
    night: T(0x061a32, 0x030d20, 0x1c5274, 0xffd65a, 0x1b6c7a, 0x2a8892, 0x020a16),
  },
  stair: {
    dawn: T(0xffcaa4, 0xff7f5c, 0xffc49a, 0xe02a52, 0xfff5e4, 0xf5d8c0, 0xd83a4a),
    dusk: T(0x7c1846, 0x4e0c32, 0xff5f5a, 0xffb83d, 0xffe2cc, 0xf0b8a0, 0x3c0826, { prop2: 0xffe2cc }),
    night: T(0x241040, 0x160828, 0xc23a62, 0xf0344a, 0xead8ee, 0xcdaad4, 0x5a1038),
  },
  wheel: {
    dawn: T(0xff9d7c, 0xd8603c, 0xffd2a4, 0xfff4b0, 0xf6f2d6, 0xcfd2a4, 0x86406c),
    dusk: T(0x64288a, 0xb8443c, 0xffa070, 0xffa23c, 0xf2e4d0, 0xccb6a8, 0x3c1660),
    night: T(0x0d1450, 0x7c2a40, 0xe0806a, 0xfff0cc, 0xd2dfe8, 0x92b2ca, 0x080c34),
  },
  glass: {
    dawn: T(0xa4dcac, 0x2f8060, 0xc8f0b8, 0xfff2b4, 0xffdce0, 0xf2b0c0, 0x2f7450),
    dusk: T(0xc0662c, 0x4c3a1c, 0xf0ac48, 0xff5a3c, 0xffd2d0, 0xf0a0a0, 0x5c3a1a),
    night: T(0x0b2c44, 0x061c2c, 0x3c8c9c, 0xe4f2ff, 0xdac0ea, 0xb28cd2, 0x06202e, { prop2: 0xe87a4a }),
  },
  // after dark it is a blueprint
  boards: {
    dawn: T(0xffe2d6, 0x809cf0, 0xffffff, 0xff9474, 0xffe4b6, 0xf0bc84, 0x5c7ae0),
    dusk: T(0xffb27a, 0x5a4abc, 0xffd4a4, 0xff5f4a, 0xffd896, 0xe2a062, 0x5a3a9c),
    night: T(0x1c3c9c, 0x12287a, 0x9cc0ff, 0xf7f1e4, 0xf0dab4, 0xc8a284, 0x9cbcff, { prop2: 0xff9484 }),
  },
};
const SOFT = {
  dawn: { fog: [0xffd2c4, 0.6], water: [0xffc4b4, 0.22], wave: [0xffffff, 0.3], floor: [0xffe8de, 0.28], sun: [0xff8a5c, 0.6] },
  dusk: { fog: [0xff8652, 0.66], water: [0x5a2a7c, 0.45], wave: [0xffb46c, 0.55], floor: [0xffcc96, 0.28], line: [0xe09a60, 0.3], prop: [0x4a1f58, 0.45], sun: [0xffe67a, 0.8] },
  night: { fog: [0x16245c, 0.84], water: [0x0c1844, 0.66], wave: [0x6a90d8, 0.35], floor: [0xb9c9f2, 0.4], line: [0x8aa0d8, 0.4], prop: [0x0e1a44, 0.6], sun: [0xf4f0d8, 0.85] },
}; // prettier-ignore
// what each of them goes when it is wet
const WET = {
  reeds: 0x3f86a4,
  abbey: 0x9a4a86,
  weir: 0x3f5cc0,
  deep: 0x1c4a6c,
  stair: 0x9c2460,
  wheel: 0x1c2c8c,
  glass: 0x0c5a5c,
  boards: 0x6c8ce0,
};
const lum = (c) => ((c = C(c)), c.r * 0.3 + c.g * 0.59 + c.b * 0.11);
export function dress(P, id, air) {
  if (!air) return P;
  const Q = { ...P },
    I = (INKS[id] || {})[air.h];
  if (I) Object.assign(Q, I);
  else for (const [k, [c, u]] of Object.entries(SOFT[air.h] || {})) Q[k] = mix(P[k], c, k === 'floor' && lum(P.floor) < 0.56 ? 0 : u); // prettier-ignore
  const dark = lum(Q.fog) < 0.4;
  if (air.h === 'night' || air.h === 'dusk') Q.win = 0xffd65a; // somebody is in
  if (air.w === 'rain') {
    Q.fog = mix(Q.fog, dark ? 0x101a2e : WET[id] || 0x5f7fa8, dark ? 0.3 : air.h === 'dawn' ? 0.32 : 0.44);
    Q.sun = mix(Q.sun, Q.fog, 0.62);
    Q.water = mix(Q.water, 0x1c3450, 0.22);
    Q.wave = mix(Q.wave, Q.fog, 0.25);
  } else if (air.w === 'fog') {
    Q.fog = mix(Q.fog, dark ? 0x6a7aa8 : 0xf4f0ec, 0.45);
    Q.sun = mix(Q.sun, Q.fog, 0.45);
    Q.water = mix(Q.water, Q.fog, 0.36);
    Q.wave = mix(Q.wave, Q.fog, 0.4);
    Q.prop = mix(Q.prop, Q.fog, 0.18);
  } else if (air.w === 'wind') Q.wave = mix(Q.wave, 0xffffff, 0.35);
  return Q;
}

// ---------------------------------------------------------------- what is on the floor
// uAir: clouds going over, the shape the light came through, rain, how much of the dark is lit. uWay: where the light comes from
const U = {
  uAir: { value: new THREE.Vector4(0, 0, 0, 0) },
  uWay: { value: new THREE.Vector2(1, 0) },
  uAirC: { value: C(0xffffff) },
};
// 1 where something is standing in the light. q has been turned so that the light comes straight down it
const THROUGH = {
  reeds: `vec2 r=vec2(q.x*.9+.12*sin(q.y*.5),0.);float n=floor(r.x),u=fract(r.x)-.5,h=hh(vec2(n,3.));k=step(abs(u-.2*(h-.5)),.06+.05*h)*step(q.y,-1.+7.*h);k=max(k,step(length(vec2(u-.2*(h-.5),(q.y+1.-7.*h)*.55)),.17)*step(.4,h));`,
  abbey: `vec2 r=vec2(fract(q.x*.2+.5)-.5,q.y);float w=.27-.02*step(0.,r.y);k=1.-step(abs(r.x),w)*step(-5.,r.y)*step(r.y,1.+3.2*sqrt(max(0.,1.-r.x*r.x/(w*w))));k=max(k,step(abs(r.x),.014));k=max(k,step(abs(fract(r.y*.4)-.5),.03));`,
  weir: `vec2 r=abs(fract(rot(q,.785)*.42+.06*vec2(sin(q.y),sin(q.x)))-.5);k=step(.45,max(r.x,r.y));`,
  deep: `float c=sin(q.x*1.1+uT*.5+1.6*sin(q.y*.6+uT*.3))+sin(q.y*1.3-uT*.4+1.4*sin(q.x*.7));k=1.-smoothstep(.22,.1,abs(fract(c*.5)-.5));`,
  stair: `float n=floor(q.x*.55),u=fract(q.x*.55)-.5,h=hh(vec2(n,7.));k=step(abs(u),.1*smoothstep(3.6*h+1.,-7.,q.y));k=max(k,step(abs(u),.24)*step(abs(q.y+4.8-h),.16));`,
  wheel: `float n=floor(q.x*.42),u=fract(q.x*.42)-.5,h=hh(vec2(n,5.));k=step(abs(u),.3*sqrt(max(0.,1.-pow((q.y+4.-2.*h)/3.4,2.))))*step(.3,h);`,
  glass: `vec2 r=abs(fract(q*vec2(.32,.24))-.5);k=step(.46,max(r.x,r.y));float a=atan(q.x-3.,q.y+2.),l=length(q-vec2(3.,-2.));k=max(k,step(l,3.6*abs(sin(a*2.5))+.4));`,
  boards: `vec2 r=q*.5;k=max(step(abs(fract(r.x*.6)-.5),.05),step(abs(fract((r.x+r.y)*.42)-.5),.035));k*=step(q.y,3.);`,
};
// the coast borrows whichever is nearest
const LIKE = {
  spit: 'reeds',
  ring: 'reeds',
  bank: 'glass',
  back: 'wheel',
  deck: 'weir',
  open1: 'deep',
  open2: 'deep',
  open3: 'deep',
};
const RING = `uniform vec4 uAir;
float rng1(vec2 p,float k){vec2 c=floor(p),g=fract(p)-.5;float z=hh(c+k*7.),u=fract(uT*.95+z);g-=.36*(vec2(hh(c+k),hh(c+k+3.+floor(uT*.95+z)))-.5);return L(length(g)-.32*u,.016)*(1.-u)*step(.42,hh(c+floor(uT*.95+z)));}
float rings(vec2 v){return max(rng1(v*.62,1.),rng1(v*.8+3.7,2.));}`;
export const airGL = (id) => `${RING}
uniform vec2 uWay;uniform vec3 uAirC;
vec3 air(vec3 z,vec2 v,float dt){float s=0.;if(uAir.x>0.){float c=sin(v.x*.21-uT*.34*uWay.x)+sin(v.y*.33+v.x*.13-uT*.12)+.5*sin(v.x*.5+v.y*.2-uT*.5*uWay.x);s=uAir.x*smoothstep(.5,1.1,c);}
if(uAir.y>0.){float k=0.;vec2 q=v;q.x-=uWay.y*v.y;q.x*=uWay.x;{${THROUGH[LIKE[id] || id] || THROUGH.weir}}s=max(s,uAir.y*k);}
if(uAir.w>0.)s=max(s,uAir.w*smoothstep(3.2,8.6,length((v-vec2(.8*sin(uT*.2),-.4))*vec2(.86,1.2))));
z*=mix(vec3(1.),uAirC,step(dt,s*.72));if(uAir.z>0.)z=mix(z,vec3(1.),rings(v)*uAir.z);return z;}`;

// ---------------------------------------------------------------- what comes down, or goes by
const HX = `float x=mod(r.x*46.-uT*uA2*(6.+6.*r.w),46.)-23.;`;
Object.assign(WX, {
  pour: { n: 150, a: 0.5, vs: `float y=13.-mod(r.y*13.+uT*21.,13.);c=vec3(mix(-19.,19.,r.x)-y*.16,y,mix(-16.,7.,r.z));c+=vec3(q.x*.017-q.y*.06,q.y*(.34+r.w*.36),0.);` },
  // round lights that are not all on
  fly: { n: 16, a: 1, round: 1, vs: `float on=smoothstep(.55,.75,sin(uT*(.7+r.w)+r.x*40.));c=vec3(mix(-15.,15.,r.x)+1.4*sin(uT*.3+r.w*20.),.5+2.4*r.y+.5*sin(uT*.5+r.x*9.),mix(-13.,3.,r.z));c.xy+=q*(.05+.03*r.w)*on;` },
  leaf: { n: 26, a: 1, vs: `${HX.replace('uA2', '1.')}float an=uT*(2.+3.*r.w)+r.y*9.;c=vec3(x,.3+r.y*5.+.7*sin(uT*1.6+r.w*20.),mix(-14.,4.,r.z));vec2 z=q*vec2(.13,.055*abs(cos(an*.8))+.01);c.xy+=mat2(cos(an),sin(an),-sin(an),cos(an))*z;` },
  leaf2: { n: 26, a: 1, vs: `${HX.replace('uA2', '-1.')}float an=uT*(2.+3.*r.w)+r.y*9.;c=vec3(x,.3+r.y*5.+.7*sin(uT*1.6+r.w*20.),mix(-14.,4.,r.z));vec2 z=q*vec2(.13,.055*abs(cos(an*.8))+.01);c.xy+=mat2(cos(an),sin(an),-sin(an),cos(an))*z;` },
  drip: { n: 30, a: 1, round: 1, vs: `float u=fract(r.y+uT*(.42+.2*r.w));c=vec3(mix(-15.,15.,r.x),9.*(1.-u*u),mix(-14.,4.,r.z));c.xy+=q*vec2(.05,.05+.13*u);` },
  snow: { n: 70, a: 1, round: 1, vs: `float y=10.-mod(r.y*10.+uT*(.6+.5*r.w),10.);c=vec3(mix(-19.,19.,r.x)+.8*sin(uT*.6+r.w*30.),y,mix(-16.,5.,r.z));c.xy+=q*(.035+.05*r.w);` },
}); // prettier-ignore
const FALL = {
  reeds: { rain: ['pour', 0xeafcff], wind: ['leaf', 0xffb04a], night: ['fly', 0xfff27a] },
  abbey: { rain: ['pour', 0xffeedd], wind: ['leaf', 0xffe3b8], night: ['rise', 0xffd66a] },
  weir: { rain: ['pour', 0xffffff], wind: ['leaf', 0xff7fb4] },
  deep: { rain: ['snow', 0xcff4e8], wind: ['leaf', 0x7fe0d0], night: ['fly', 0xffd65a] },
  stair: { rain: ['pour', 0xffd2d2], wind: ['leaf', 0xb51236] },
  wheel: { rain: ['drip', 0xffa060], wind: ['leaf', 0xffd2a4] },
  glass: { rain: ['drip', 0xd8fbff], wind: ['leaf', 0xff9ac4], night: ['fly', 0xd8ff7a] },
  boards: { rain: ['pour', 0x2f6be0], wind: ['leaf', 0xffffff] },
};
export function falls(id, air, D) {
  const L = [],
    F = FALL[id] || { rain: ['pour', 0xffffff], wind: ['leaf', 0xffffff], night: ['fly', 0xfff2a0] },
    w = air && F[air.w];
  if (w) L.push([w[0] === 'leaf' && air.a > 0 ? 'leaf2' : w[0], w[1]]);
  else if (air && air.h === 'night' && F.night && air.w === 'clear') L.push(F.night);
  if (D.wx && !(w && D.wx === 'rain') && L.length < 2 && (!w || air.w === 'fog')) L.push([D.wx, D.wxc]);
  return L.filter(([k], i) => L.findIndex((q) => q[0] === k) === i);
}

// ---------------------------------------------------------------- the sky, and where things are in it
const SUN = { dawn: (s, a) => [-a * max(7, abs(s[0]) + 3), 3.2, s[2] * 0.86], dusk: (s, a) => [a * max(6, abs(s[0]) * 0.9), 2.6, s[2] * 1.28], night: (s, a) => [-a * max(6, abs(s[0])), 14, max(3, s[2] * 0.42)] }; // prettier-ignore
export function sun(D, id, air) {
  const f = air && SUN[air.h];
  if (!f || D.mouth) return D.sun;
  const s = f(D.sun, air.a || 1);
  // some of them have two
  if (D.sun[3]) s[3] = (s[2] * D.sun[3]) / D.sun[2];
  return s;
}
// things added to the skyline: f is flat, and goes with everything else that never moves
function above(f, R, P, id, air, D) {
  if (air.h === 'night' && id !== 'deep') {
    const c = mix(P.fog, 0xffffff, 0.75);
    for (let i = 0; i < 46; i++) {
      const s = 0.07 + 0.13 * R() * R();
      f.add(poly([[0, 1], [0.24, 0.24], [1, 0], [0.24, -0.24], [0, -1], [-0.24, -0.24], [-1, 0], [-0.24, 0.24]]), c, { p: [(R() - 0.5) * 92, 7 + R() * 28, -57], s: s * 1.7, haze: -9 }); // prettier-ignore
    }
    if (!D.mouth) {
      const [x, y, r] = D.sun; // and somebody has had some of it
      f.add(disc(30), P.fog, { p: [x + r * 0.42, y + r * 0.2, -59.5], s: r * 0.88, haze: -9 });
    }
  }
  if (air.w === 'rain')
    for (let i = 0; i < 7; i++) {
      // a front, coming over in pieces
      const x = -44 + i * 14 + R() * 6,
        w = 7 + R() * 5,
        c = mix(P.fog, i % 2 ? 0x1c2c48 : 0xffffff, i % 2 ? 0.16 : 0.1);
      f.add(poly([[-w, 0], [-w * 1.1, 2.2, -w * 0.6, 2.4], [-w * 0.3, 4.2, w * 0.2, 3.4], [w * 0.9, 3.6, w * 0.9, 1.6], [w * 1.2, 0.8, w, 0]]), c, { p: [x, 14 + (i % 3) * 3.4, -56 + i * 0.1], haze: -9 }); // prettier-ignore
    }
}
// long banks of it. They come as far as the edge of the floor and stop, out of politeness
function banks(W, P, air) {
  const c = mix(P.fog, 0xffffff, 0.42),
    c2 = mix(P.fog, 0xffffff, 0.2);
  for (const [z, y, h, col, v, n] of [[-24, -0.9, 3.6, c2, 0.5, 7], [-11.6, -1.0, 1.55, c, 0.8, 11]]) {
    const k = new Kit(),
      w = 62 / n;
    for (let i = -n; i < n * 2; i++)
      k.add(poly([[-w * 0.62, -2], [-w * 0.62, h * 0.4], [-w * 0.45, h * (0.8 + 0.25 * sin(i * 2.7)), 0, h * (0.86 + 0.2 * sin(i * 2.7))], [w * 0.46, h * 0.9, w * 0.62, h * 0.4], [w * 0.62, -2]]), col, { p: [i * w, 0, 0.004 * (i % 2)], haze: -9 }); // prettier-ignore
    const o = k.flat();
    W.g.add(o);
    W.movers.push({ o, fn: (o, t) => o.position.set((((t * v * (air.a || 1)) % 62) + 62) % 62 - 31, y + 0.1 * sin(t * 0.5 + z), z) }); // prettier-ignore
  }
} // prettier-ignore

// what wind looks like from a long way off
function wisps(W, P, air) {
  const c = mix(P.fog, 0xffffff, 0.55);
  for (let j = 0; j < 2; j++) {
    const k = new Kit();
    for (let i = 0; i < 4; i++) {
      const x = i * 17 + j * 7,
        y = 4 + ((i * 5 + j * 3) % 11),
        l = 5 + ((i * 3) % 4);
      k.add(ribbon([[x - l, y], [x - l * 0.4, y + 0.5], [x + l * 0.3, y - 0.2], [x + l * 0.8, y + 0.2], [x + l * 0.98, y + 1.1], [x + l * 0.74, y + 1.5], [x + l * 0.6, y + 1.0]], 0.05, 0.22), c, { haze: -9 }); // prettier-ignore
    }
    const o = k.flat(),
      s = air.a || 1;
    o.scale.x = s;
    W.g.add(o);
    W.movers.push({ o, fn: (o, t) => o.position.set(s * (((t * (13 + j * 5)) % 130) - 90), 0.6 * sin(t * 0.7 + j), -40 - j * 3) }); // prettier-ignore
  }
} // prettier-ignore

let last = null;
// ---------------------------------------------------------------- how the light falls. G.uLs is only for shadows, so nobody's face is ever in the dark
const LS = { dawn: (a) => [0.75 * a, 0.62, 0.2], day: () => [-0.5, 0.95, 0.42], dusk: (a) => [0.42 * a, 0.52, -0.62], night: (a) => [0.42 * a, 0.95, -0.2] }; // prettier-ignore
export function shine(air) {
  last = AIRS.last = air;
  const h = air ? air.h : 'day',
    a = (air && air.a) || 1,
    wet = air && air.w === 'rain';
  G.uLs.value.set(...LS[h](a)).normalize();
  if (air && (wet || air.w === 'fog')) G.uLs.value.lerp(G.uL.value, 0.6).normalize();
  const low = h === 'dusk' || h === 'dawn',
    grey = wet || (air && air.w === 'fog');
  U.uWay.value.set(h === 'dawn' ? -a : a, 0.45);
  U.uAir.value.set(
    !air ? 0 : air.w === 'wind' ? 0.34 : h === 'day' && air.w === 'clear' ? 0.2 : wet ? 0.16 : 0,
    low && !grey ? (h === 'dusk' ? 0.36 : 0.22) : 0,
    wet ? 0.75 : 0,
    h === 'night' ? 0.42 : 0,
  );
}
const hue = { dawn: 0xc8a8d8, day: 0xa8b0dc, dusk: 0xb87a9c, night: 0x8f94d6 };

// ---------------------------------------------------------------- rain on a mark: it is drawn a second time, in splashes
const N = 26,
  drops = { m: null, L: Array.from({ length: N }, () => ({ t: 9, x: 0, z: 0 })), i: 0 };
const _m = new THREE.Matrix4();
export function splash(scene, fx, dt, on) {
  if (!drops.m) {
    if (!on) return;
    const g = new THREE.RingGeometry(0.72, 1, 14);
    g.rotateX(-PI / 2);
    drops.m = new THREE.InstancedMesh(
      g,
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, depthWrite: false }),
      N,
    );
    drops.m.frustumCulled = false;
    drops.m.renderOrder = 2.95;
    scene.add(drops.m);
  }
  let any = 0;
  for (let i = 0; i < N; i++) {
    const d = drops.L[i];
    d.t += dt / 0.34;
    if (d.t >= 1 && on && fx.marks.length) {
      const M = fx.marks[(i + drops.i++) % fx.marks.length],
        q = M.material.uniforms,
        k = q.uK.value,
        a = M.rotation.y;
      let x, z;
      if (k === 1) {
        const u = random();
        x = (i % 2 ? 1 : -1) * q.uW.value;
        z = u * q.uLn.value;
      } else {
        const b = k ? random() * TAU : (random() - 0.5) * 2 * q.uA.value;
        x = sin(b) * q.uR.value;
        z = cos(b) * q.uR.value;
      }
      d.t = random() * 0.3;
      d.x = M.position.x + x * cos(a) + z * sin(a);
      d.z = M.position.z - x * sin(a) + z * cos(a);
    }
    const s = d.t < 1 ? 0.06 + 0.2 * d.t : 0;
    if (s) any = 1;
    _m.makeScale(s, 1, s).setPosition(d.x, 0.045, d.z);
    drops.m.setMatrixAt(i, _m);
  }
  drops.m.visible = !!any;
  drops.m.instanceMatrix.needsUpdate = true;
}

Object.assign(AIRS, {
  u: U,
  shine,
  gl: airGL,
  ring: `float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float L(float d,float w){return 1.-smoothstep(w,w+fwidth(d),abs(d));}${RING}`,
  dress,
  sun,
  // the last thing before the skyline is made. Everything that hangs about in the air, too
  build(W, f, R, P, id, air, D) {
    shine(air);
    U.uAirC.value.set(air ? hue[air.h] : 0xffffff);
    if (!air) return;
    above(f, R, P, id, air, D);
    if (air.w === 'fog') banks(W, P, air);
    if (air.w === 'wind') wisps(W, P, air);
  },
  fall: (id, air, D) => falls(id, air, D).map(([k, c]) => weather(k, c)),
  // grass leans further when there is something to lean on
  wind: (t) => (last && last.w === 'wind' ? 1.9 + 0.9 * sin(t * 0.7) : last && last.w === 'fog' ? 0.35 : 1),
}); // prettier-ignore

// ---------------------------------------------------------------- the shore. LIGHT is shore.js's three; there is a fourth, and each of them can be rained on
const DAWN = { sky: 0xffd9c8, sky2: 0xe6b8d8, sea: 0x5aa4b8, sea2: 0x4a90ac, wave: 0xfff0dc, shal: 0x9ad8cc, sand: 0xfff0e0, line: 0xf4cdb4, wet: 0xdcae98, foam: 0xffffff, sun: 0xff8a5c, sh: 0x6a4a78, out: 0x1b0d2b, dark: 0x2a6a78, wood: 0xb86a50 }; // prettier-ignore
export function lightFor(LIGHT, air) {
  const P = { ...{ dawn: DAWN, day: LIGHT[1], dusk: LIGHT[0], night: LIGHT[2] }[air.h] },
    n = air.h === 'night',
    to = (k, c, u) => (P[k] = mix(P[k], c, u));
  P.night = n;
  if (air.w === 'rain') {
    const g = n ? 0x2a2a6c : { dawn: 0x9a90b8, day: 0x5f98a8, dusk: 0xa0688c }[air.h];
    for (const k of ['sky', 'sky2']) to(k, g, 0.6);
    for (const k of ['sea', 'sea2', 'shal']) to(k, g, 0.3);
    to('sand', g, 0.16);
    to('line', g, 0.18);
    to('sun', P.sky, 0.6);
  } else if (air.w === 'fog') {
    const g = n ? 0x9a94d8 : 0xf6f0ee;
    for (const k of ['sky', 'sky2']) to(k, g, 0.55);
    for (const k of ['sea', 'sea2', 'wave']) to(k, g, 0.34);
    to('sun', P.sky, 0.55);
  }
  if (air.storm) {
    for (const k of ['sky', 'sky2', 'sea', 'sea2']) to(k, 0x15103c, 0.45);
    to('sand', 0x6a6ab8, 0.35);
  }
  return P;
}
// everything that hangs over it. far: how far away the sea stops
export function overShore(S, P, air) {
  const far = S.L.far,
    f = new Kit(),
    over = new THREE.Group(), // all of it is a long way off, or falling on you, so it comes along
    run = [() => over.position.set(G.uMid.value.x, 0, 0)],
    add = (k, fn, z = 0) => {
      const o = k.flat();
      o.renderOrder = -0.5;
      o.position.z = z;
      over.add(o);
      if (fn) run.push((t) => fn(o, t));
    };
  S.g.add(over);
  let s = 91;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (air.h === 'night' && air.w !== 'rain')
    for (let i = 0; i < 60; i++) f.add(poly([[0, 1], [0.24, 0.24], [1, 0], [0.24, -0.24], [0, -1], [-0.24, -0.24], [-1, 0], [-0.24, 0.24]]), mix(P.sky, 0xffffff, 0.8), { p: [(R() - 0.5) * 80, 1.2 + R() * 24, far + 0.12], s: 0.07 + 0.15 * R() * R(), haze: -9 }); // prettier-ignore
  if (air.w === 'rain')
    for (let i = 0; i < 8; i++) {
      const w = 5 + R() * 5;
      f.add(poly([[-w, 0], [-w * 1.1, 1.6, -w * 0.6, 1.7], [-w * 0.3, 3, w * 0.2, 2.4], [w * 0.9, 2.6, w * 0.9, 1.1], [w * 1.2, 0.5, w, 0]]), mix(P.sky, i % 2 ? 0x1c2450 : 0xffffff, i % 2 ? 0.22 : 0.14), { p: [-32 + i * 9 + R() * 4, 5.4 + (i % 3) * 2, far + 0.14 + i * 0.01], haze: -9 }); // prettier-ignore
    }
  if (f.I.length) add(f);
  if (air.w === 'fog')
    for (const [z, y, h, u, v] of [[far + 0.6, -0.6, 2.6, 0.35, 0.35], [S.L.cz - S.L.rz - 3.4, -0.5, 1.3, 0.6, -0.5]]) {
      const k = new Kit();
      for (let i = -7; i < 14; i++) k.add(poly([[-4, -1], [-4, h * 0.4], [-2.6, h * (0.85 + 0.2 * sin(i * 2.7)), 0, h * (0.9 + 0.2 * sin(i * 2.7))], [3, h * 0.95, 4, h * 0.4], [4, -1]]), mix(P.sky, 0xffffff, u), { p: [i * 6.2, 0, 0.004 * (i % 2)], haze: -9 }); // prettier-ignore
      add(k, (o, t) => o.position.set((((t * v) % 43.4) + 43.4) % 43.4 - 21.7, y + 0.08 * sin(t * 0.5), z)); // prettier-ignore
    }
  // somebody going past, a long way out
  const b = new Kit(),
    c = mix(P.sky, P.dark, 0.6);
  b.add(poly([[-1.6, 0.55], [-1.2, 0], [1.2, 0], [1.7, 0.6]]), c, { haze: -9 }).add(poly([[0, 0.7], [0, 2.7], [1.3, 0.9]]), mix(P.sky, 0xffffff, 0.7), { haze: -9 }).add(poly([[-0.12, 0.6], [-0.12, 2.4], [-1.1, 0.85]]), mix(P.sky, P.sun, 0.7), { haze: -9 }); // prettier-ignore
  if (air.h === 'night') b.add(disc(10), 0xffe27a, { p: [0.1, 2.85, 0.02], s: 0.16, haze: -9 });
  add(b, (o, t) => (o.position.set(((t * 0.35 + 9) % 60) - 30, -0.1 + 0.07 * sin(t), far + 0.4), (o.rotation.z = 0.04 * sin(t * 0.8))));
  if (!S.calm) {
    const w = { rain: ['pour', 0xffffff], wind: ['leaf', 0xffffff] }[air.w] || (air.h === 'night' && ['fly', 0xfff2a0]);
    if (w) {
      const m = weather(w[0] === 'leaf' && air.a > 0 ? 'leaf2' : w[0], w[1]);
      over.add(m);
      run.push(() => (m.position.z = G.uMid.value.y));
    }
  }
  return run;
} // prettier-ignore
