// The places above the chair. Nothing up here is finished with: a potter's wheel the size of a room, a glasshouse where everything is
// forced, and the top of a stair that so far is mostly a drawing of one. Adds itself to the same tables rooms.js fills, so world.js and
// scenes.js can go there by name. What moves in them is told by the sim, through follow().
import * as THREE from 'three';
import { C, G, QUAD, TAU, clamp, damp } from './gfx.js';
import { PAL, BIRD, AIRS } from './world.js';
import { ROOMSET, SEAT, GLSL, HAT, PTS } from './rooms.js';
import { HUSH } from './scenes.js';
import { Kit, LIFE, cyl, cone, box, orb, hoop, spun, sword, poly, disc, ribbon } from './kit.js';
import { LAND } from './roadsim.js';
import { PLANK } from './uppersim.js';
const { sin, cos, PI, abs, max, min, floor } = Math;
const mix = (a, b, k) => C(a).lerp(C(b), k).getHex();

Object.assign(PAL, {
  // wet clay under a dark blue sky: the one place up here where it is always half past
  wheel: { floor: 0xe9f1da, line: 0xa8d2bf, edge: 0x2b45c8, water: 0xd8603c, wave: 0xffa878, fog: 0x2c40b4, sun: 0xfff0cc, sh: 0x2a2478, out: 0x120a33, prop: 0x1a2578, prop2: 0xffb347 }, // prettier-ignore
  // everything in it is trying to get out
  glass: { floor: 0xffcbe0, line: 0xf09cc6, edge: 0xa02a72, water: 0x0d5a44, wave: 0x3fb87a, fog: 0x127552, sun: 0xffd84a, sh: 0x6a1f5e, out: 0x0a1c26, prop: 0x0b4a3a, prop2: 0xff7a2f }, // prettier-ignore
  // it has not been coloured in yet
  boards: { floor: 0xffdc96, line: 0xe9ab62, edge: 0xb65a3c, water: 0x2f6be0, wave: 0xd4e8ff, fog: 0xf7f1e4, sun: 0xffc22f, sh: 0x5a3a7c, out: 0x1b1444, prop: 0x3a68d8, prop2: 0xff5a4a }, // prettier-ignore
});
Object.assign(HUSH, { wheel: [0xe8774c, 0xfff0cc], glass: [0xff9ac4, 0xffd84a], boards: [0xffc98a, 0xff5a4a] });
Object.assign(BIRD, { wheel: [0xfff0cc, 0x120a33], glass: [0xffcbe0, 0x0a1c26], boards: [0xffffff, 0x3a68d8] });

// ================================================================ a floor that goes round
const TURN = { value: 0 },
  R0 = new THREE.Vector2(LAND.wheel.x + 0.75, LAND.wheel.z + 0.75),
  DOT = `vec2 gg=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(gg)-.5);`,
  FLAT = `varying vec2 v;uniform vec2 uS;void main(){v=position.xz*uS;gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,0.,v.y,1.);}`;
const tops = {};
const wheelTop = (key, art) =>
  tops[key] ||
  (tops[key] = new THREE.ShaderMaterial({
    uniforms: { a: { value: C(0) }, b: { value: C(0) }, c: { value: C(0) }, d: { value: C(0) }, k: { value: C(0) }, uT: G.uT, uDot: G.uDot, uTurn: TURN, uS: { value: R0 }, ...AIRS.u }, // prettier-ignore
    vertexShader: FLAT,
    // q is where this bit of the floor was before any of it started moving, in the same squashed circle the sim turns people round in
    fragmentShader: `varying vec2 v;uniform vec2 uS;uniform vec3 a,b,c,d,k;uniform float uDot,uT,uTurn;${GLSL}${AIRS.gl ? AIRS.gl('wheel') : ''}
void main(){vec2 n=v/uS;float e=length(n);if(e>1.)discard;float cs=cos(uTurn),sn=sin(uTurn);vec2 q=vec2(n.x*cs-n.y*sn,n.y*cs+n.x*sn);float r=length(q)*10.,an=atan(q.x,q.y);float p=0.,s=0.,hl=0.,bl=0.;{${art}}
vec3 z=mix(a,b,clamp(p,0.,1.));z=mix(z,k,clamp(bl,0.,1.));${DOT}z=mix(z,vec3(1.),step(dt,hl*.72)*.6);z*=mix(vec3(1.),d,step(dt,s*.72));z=mix(z,b,step(dt,.4*smoothstep(.7,1.,e)));${AIRS.gl ? 'z=air(z,v,dt);' : ''}
z=mix(z,c,smoothstep(.968,.972,e));gl_FragColor=vec4(z,1.);}`,
  }));
const wheelSide = new THREE.ShaderMaterial({
  uniforms: { a: { value: C(0) }, b: { value: C(0) }, uL: G.uL, uDot: G.uDot, uTurn: TURN },
  vertexShader: `varying vec3 n;varying float y;varying float an;void main(){n=normal;y=position.y;an=atan(position.x,position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  // glaze, run down over the edge
  fragmentShader: `varying vec3 n;varying float y;varying float an;uniform vec3 a,b,uL;uniform float uDot,uTurn;void main(){${DOT}float t=an-uTurn;float dr=.16+.1*sin(t*9.)+.12*sin(t*17.+1.)+.05*sin(t*31.);float l=smoothstep(-.05,.05,dot(normalize(n),uL)-.12+(.42-dt)*.55);vec3 q=mix(b,a,step(-dr,y));gl_FragColor=vec4(q*mix(.68,1.,l),1.);}`,
});
const EDGE = new THREE.CylinderGeometry(1, 0.95, 1.15, 90),
  UNDER = new THREE.CylinderGeometry(0.42, 0.5, 6, 40);
const seaM = {};
// slip, slack water full of leaves, and a drawing
const SEAS = {
  wheel: `float e=length(v/vec2(11.4,8.2)),an=atan(v.x,v.y*1.3);k=e*2.6-uT*.12+.12*sin(an*3.+uT*.2)+.05*sin(an*11.-uT*.6)+rp;l=abs(fract(k)-.5);t=smoothstep(.09,.07,l)*step(.16,fract(an*1.6+floor(k)*.31));tn=step(.5,fract(k*.5));`,
  glass: `vec2 q=v*.42;vec2 id=floor(q);vec2 g=fract(q)-.5+.18*vec2(sin(uT*.3+id.y*3.),cos(uT*.24+id.x*2.));float h0=fract(sin(dot(id,vec2(12.9,78.2)))*437.5);float rr=.2+.2*h0;l=length(g);float ca=atan(g.x,g.y)+h0*6.3;float pad=step(l,rr)*step(.42,abs(ca)+step(l,.03))*step(.35,h0);k=l;t=pad*.9;tn=step(.5,fract(sin(v.x*.5+uT*.3)*.5+v.y*.22+rp));`,
  boards: `vec2 g=abs(fract(v*.5)-.5),h=abs(fract(v*.1)-.5);float f=fwidth(v.x)*.5;l=0.;k=0.;t=max(smoothstep(.02+f,.02,g.x)+smoothstep(.02+f,.02,g.y),0.)*.42;t=max(t,max(smoothstep(.006+f*.2,.006,h.x),smoothstep(.006+f*.2,.006,h.y)));float c0=abs(length(v-vec2(-15.,-13.))-7.);t=max(t,step(c0,.05)*step(.4,fract(atan(v.x+15.,v.y+13.)*9.)));tn=1.;`,
};
const seaMat = (id) =>
  seaM[id] ||
  (seaM[id] = new THREE.ShaderMaterial({
    uniforms: { ...LIFE, uT: G.uT, uFog: LIFE.uSky, a: { value: C(0) }, b: { value: C(0) }, c: { value: C(0) }, uS: { value: new THREE.Vector2(90, 90) } }, // prettier-ignore
    extensions: { derivatives: true },
    vertexShader: FLAT,
    fragmentShader: `varying vec2 v;uniform float uT;uniform vec4 uImp[4];uniform vec3 a,b,c,uFog;
void main(){float k,l,t,tn,rp=0.;for(int i=0;i<4;i++){float A=uT-uImp[i].z;if(A<4.){float L=length(v-uImp[i].xy)-5.-A*13.;rp+=uImp[i].w*exp(-A*1.3-L*L*.45);}}
{${SEAS[id]}}vec3 q=mix(c,a,tn);q=mix(q,b,clamp(t,0.,1.));q=mix(q,uFog,smoothstep(20.,54.,length(v)));gl_FragColor=vec4(q,1.);}`,
  }));
const sea = (id, P, add, W, y = -0.7) => {
  const m = seaMat(id),
    w = add(QUAD, m, 0.3);
  w.position.y = y;
  m.uniforms.a.value.set(P.water);
  m.uniforms.b.value.set(P.wave);
  m.uniforms.c.value.set(P.water).multiplyScalar(0.84);
  W.water = w;
  return w;
};
const wheelBase = (W, P, add, art, key) => {
  const water = sea('wheel', P, add, W, -1.1),
    side = add(EDGE, wheelSide, 0.25),
    under = add(UNDER, wheelSide, 0.26),
    m = wheelTop(key, art),
    u = m.uniforms,
    top = add(QUAD, m, 0.2);
  side.scale.set(R0.x, 1, R0.y);
  side.position.y = -0.585;
  under.scale.set(R0.x, 1, R0.y);
  under.position.y = -4;
  wheelSide.uniforms.a.value.set(P.edge);
  wheelSide.uniforms.b.value.set(mix(P.floor, 0xd8603c, 0.4));
  u.a.value.set(P.floor);
  u.b.value.set(P.line);
  u.c.value.set(P.edge);
  u.k.value.set(0x5f84ea);
  u.d.value.set(P.sh).lerp(C(0xffffff), 0.78);
  return [water, side, under, top];
};

// ================================================================ planks
// One mesh each, so that somebody can take them away
const PL = { L: [], at: null },
  STRIP = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const plankBase = (W, P, add) => {
  const water = sea('boards', P, add, W, -5.2),
    n = Math.round((LAND.boards.x * 2) / PLANK),
    g = new THREE.Group();
  W.g.add(g);
  PL.L = [];
  for (let i = 0; i < n; i++) {
    const k = new Kit(),
      h = (j) => abs(sin(i * 12.9 + j * 78.2) * 43.7) % 1,
      z = LAND.boards.z,
      l = z * 2 + 0.55 + h(1) * 0.5,
      c = [P.floor, mix(P.floor, P.line, 0.34), mix(P.floor, 0xffffff, 0.3)][(i * 5) % 3],
      ln = mix(c, P.line, 0.75),
      w = PLANK - 0.07;
    k.add(box(), c, { p: [0, -0.16, 0.1 * (h(2) - 0.5)], s: [w, 0.32, l], glow: 1 });
    k.add(box(), P.edge, { p: [0, -0.2, l / 2 + 0.02], s: [w, 0.24, 0.04] });
    // grain, a knot or two, and somebody's nails
    for (let j = 0; j < 4; j++) k.add(STRIP, ln, { p: [-0.72 + j * 0.46 + 0.1 * h(j + 3), 0.006, (h(j + 7) - 0.5) * 2], s: [0.05, 1, l * (0.45 + 0.45 * h(j + 11))], glow: 1 }); // prettier-ignore
    if (h(5) > 0.45) k.add(disc(16), ln, { p: [0.5 - h(6), 0.007, (h(8) - 0.5) * 6], s: [0.17, 0.26, 1], r: [-PI / 2, 0, 0], glow: 1 }); // prettier-ignore
    for (const a of [-0.68, 0.68]) for (const b of [-1, 1]) k.add(disc(8), P.out, { p: [a, 0.008, b * (z - 0.35)], s: 0.062, r: [-PI / 2, 0, 0], glow: 1 }); // prettier-ignore
    const m = k.mesh();
    m.position.x = -LAND.boards.x + PLANK * (i + 0.5);
    g.add(m);
    // what is holding it up
    const q = new Kit();
    if (i % 2 === 0) for (const b of [-1, 1]) {
      q.add(cyl(1, 1, 6), P.prop, { p: [0, -5.4, b * 3.2], s: [0.16, 5.15, 0.16], r: [b * 0.09, 0, 0] });
      q.add(box(), P.prop, { p: [0, -2.6, b * 0.0], s: [0.12, 0.16, 7.2], r: [b * 0.5, 0, 0] });
    }
    const f = q.mesh();
    f.position.x = m.position.x;
    g.add(f);
    PL.L.push({ m, f, x: m.position.x, on: 1, t: 9, y: 0, r: 0, i });
  }
  PL.at = null;
  return [water, g];
}; // prettier-ignore

// ================================================================ every frame: the floor as the sim has it
let away = 0;
export function follow(A, dt, shudder = true) {
  if (!A || !A.up) return;
  if (A.up === 'wheel') TURN.value = A.turn;
  if (A.up !== 'boards') return;
  for (const q of PL.L) {
    const on = q.x > A.lo && q.x < A.hi,
      going = A.going && (A.going > 0 ? q.x - A.lo < PLANK : A.hi - q.x < PLANK);
    if (on !== !!q.on) {
      q.on = on ? 1 : 0;
      q.t = 0;
    }
    q.t += dt;
    let y = 0,
      r = 0,
      rx = 0;
    if (q.on) {
      // down it comes, and somebody hits it twice
      const u = q.t / 0.26;
      y = u < 1 ? 5 * (1 - u * u) : 0.12 * abs(sin((u - 1) * 5)) * max(0, 1 - (u - 1) * 0.5);
      r = u < 1 ? 0.5 * (1 - u) : 0;
      if (going && shudder) {
        const k = clamp(1 - A.next / 1.5, 0, 1);
        y = -0.03 - 0.06 * k + 0.05 * k * sin(q.t * 61);
        r = 0.035 * k * sin(q.t * 47);
      }
    } else {
      y = -(q.t * 1.5 + q.t * q.t * 13);
      r = q.t * 1.6 * (q.i % 2 ? 1 : -1);
      rx = q.t * 1.1;
    }
    q.m.visible = q.on || q.t < 1;
    q.f.visible = q.on && q.t > 0.1;
    q.m.position.y = y;
    q.m.rotation.set(rx, 0, r);
  }
  void away;
}
// a whole floor, for scenes that are only looking at it
export const rest = () => {
  TURN.value = 0;
  for (const q of PL.L) Object.assign(q, { on: 1, t: 9 });
  follow({ up: 'boards', lo: -99, hi: 99 }, 0);
};
// for scenes: how far round it has gone
export const spin = (a) => (TURN.value = a);

// ================================================================ pieces
const pot = (k, x, y, z, s, c, c2, w = 0) => {
  // none of them quite the same
  const n = abs(floor(w * 7)) % 4,
    P = [
      [[0, 0], [0.34, 0], [0.5, 0.24], [0.52, 0.5], [0.34, 0.78], [0.3, 0.9], [0.4, 1.0], [0, 0.98]],
      [[0, 0], [0.3, 0], [0.34, 0.1], [0.58, 0.44], [0.62, 0.6], [0.5, 0.6], [0, 0.4]],
      [[0, 0], [0.38, 0], [0.42, 0.36], [0.4, 0.72], [0.44, 0.78], [0, 0.76]],
      [[0, 0], [0.24, 0], [0.46, 0.34], [0.34, 0.66], [0.16, 0.86], [0.16, 1.16], [0.24, 1.24], [0, 1.22]],
    ][n]; // prettier-ignore
  k.add(spun('up' + n, P, 14), c, { p: [x, y, z], s: [s * (1 + 0.1 * sin(w * 9)), s, s], r: [0, w * 5, 0.07 * sin(w * 13)] });
  if (n !== 1) k.add(hoop(0.1, TAU, 14), c2, { p: [x, y + s * 0.5, z], s: [s * 0.5, s * 0.5, s * 0.6], r: [PI / 2, 0, 0], glow: 0.4 }); // prettier-ignore
};
const rack = (k, R, x, z, a, n, h, P, full = 1) => {
  // shelves, for things to dry on
  const ca = cos(a),
    sa = sin(a),
    at = (d, y, e = 0) => [x + d * ca + e * sa, y, z - d * sa + e * ca];
  const W2 = 1.7;
  for (const e of [-W2, W2]) for (const f of [-0.3, 0.3]) k.add(box(), P.prop, { p: at(e, h * 0.5 - 0.5, f), s: [0.13, h + 0.9, 0.13], r: [0, a, 0] }); // prettier-ignore
  for (let j = 0; j < n; j++) {
    const y = 0.35 + (j * (h - 0.5)) / max(1, n - 1);
    k.add(box(), mix(P.prop, 0x6a4ad0, 0.5), { p: at(0, y, 0), s: [W2 * 2 + 0.5, 0.12, 0.85], r: [0, a, 0] });
    for (let i = 0; i < 5; i++) {
      if (R() > full) continue;
      const c = [0xf39a6a, 0xfff0dc, 0xe8774c, 0x6f9cff, 0xffc98a][floor(R() * 5)];
      pot(k, ...at(-1.36 + i * 0.68, y + 0.06, 0.05), 0.46 + R() * 0.12, c, [0x2f5fe0, 0xfff4dc][floor(R() * 2)], R() * 3);
    }
  }
};
const kiln = (k, x, y, z, s, c, c2, P, W) => {
  k.add(spun('kiln', [[0, 0], [1, 0], [1.08, 0.5], [0.9, 1.3], [0.5, 2.1], [0.34, 3.2], [0.42, 3.3], [0, 3.3]], 18), c, { p: [x, y, z], s }); // prettier-ignore
  for (const h of [0.55, 1.28])
    k.add(hoop(0.07, TAU, 20), c2, { p: [x, y + h * s, z], s: [(h < 1 ? 1.1 : 0.92) * s, s, s], r: [PI / 2, 0, 0] });
  k.add(poly([[-0.34, 0], [0.34, 0], [0.34, 0.5], [0.2, 0.82, 0, 0.84], [-0.2, 0.82, -0.34, 0.5]]), 0xffc22f, { p: [x, y + 0.02, z + 1.06 * s], s, glow: 1 }); // prettier-ignore
  k.add(poly([[-0.2, 0], [0.2, 0], [0.2, 0.36], [0, 0.6], [-0.2, 0.36]]), 0xff5a2f, { p: [x, y + 0.02, z + 1.09 * s], s, glow: 1 }); // prettier-ignore
  void P;
  if (W) W.steam.push([x, y + 3.3 * s, z, 0.55 * s]);
};
const bucket = (k, x, y, z, s, c, c2) => {
  k.add(
    spun(
      'buck',
      [
        [0, 0],
        [0.62, 0],
        [0.82, 1.0],
        [0.74, 1.0],
        [0.6, 0.72],
        [0, 0.72],
      ],
      16,
    ),
    c,
    { p: [x, y, z], s },
  );
  k.add(disc(20), c2, { p: [x, y + 0.76 * s, z], s: 0.7 * s, r: [-PI / 2, 0, 0], glow: 1 });
  k.add(hoop(0.05, PI, 16), c, { p: [x, y + 1.0 * s, z], s: 0.78 * s, r: [0.5, 0.4, 0] });
};
const far = (f, L, c, z, o = {}) => f.add(poly(L), c, { p: [0, -1.4, z], haze: 1, ...o });
const mover = (W, f, fn, flat = true) => {
  const k = new Kit();
  f(k);
  const o = flat ? k.flat() : k.mesh();
  W.g.add(o);
  W.movers.push({ o, fn });
};
// ================================================================ The Slow Wheel
const jarShape = (x, w, h, k = 0) => [[x - w * 0.6, 0], [x + w * 0.6, 0], [x + w * 1.5, h * 0.34, x + w * 0.9, h * 0.66], [x + w * 0.5, h * 0.8], [x + w * (0.5 + k), h], [x - w * (0.5 + k), h], [x - w * 0.5, h * 0.8], [x - w * 0.9, h * 0.66], [x - w * 1.5, h * 0.34, x - w * 0.6, 0]]; // prettier-ignore
const potSky = (f, R, P, n) => {
  const a = mix(P.fog, P.prop, 0.42),
    b = mix(P.fog, 0x6f84f0, 0.34),
    c = mix(P.fog, 0x8fa4ff, 0.2);
  // jars as big as towns, with their lights on
  for (let i = 0; i < 9; i++) {
    const x = -50 + i * 12.5 + (R() - 0.5) * 5;
    far(f, jarShape(x, 3.4 + R() * 2.4, 10 + R() * 9, R() * 0.4), c, -56);
  }
  for (let i = 0; i < 8; i++) {
    const x = -44 + i * 12.4 + (R() - 0.5) * 6 + n * 3,
      w = 2.4 + R() * 1.8,
      h = 6 + R() * 7;
    if (abs(x) < 5) continue;
    far(f, jarShape(x, w, h, R() * 0.6), b, -48);
    // handles
    if (R() > 0.4) f.add(ribbon([[x + w * 0.9, h * 0.62], [x + w * 2.1, h * 0.7], [x + w * 1.6, h * 0.36], [x + w * 1.05, h * 0.3]], 0.6, 0.42), b, { p: [0, -1.4, -48], haze: -9 }); // prettier-ignore
    for (let j = 0; j < 4; j++) f.add(disc(8), 0xffe9a8, { p: [x + (R() - 0.5) * w * 1.5, -1.4 + h * (0.24 + R() * 0.4), -47.9], s: [0.17, 0.26, 1], haze: -9 }); // prettier-ignore
  }
  for (let i = 0; i < 26; i++) f.add(disc(6), 0xfff4dc, { p: [(R() - 0.5) * 96, 9 + R() * 26, -58], s: 0.07 + R() * 0.12, haze: -9 }); // prettier-ignore
  void a;
};
const THROW = `float sp=r*1.05-an*.159155;p=L(fract(sp)-.5,.03)*step(.12,fract(an*1.3+floor(sp-an*.0)*.37));hl=.5*step(.86,fract(sp*.5))*step(r,9.);`;
const wheel = [
  {
    wx: 'fluff', wxc: 0xffc9a0, fg: 'ladle', sun: [-9.5, 12, 5.6], floor: THROW + `bl=.8*L(r-8.7,.05)*1.;bl=max(bl,.55*L(r-8.2,.03));`,
    base: wheelBase,
    build(k, f, R, P, W) {
      potSky(f, R, P, 0);
      rack(k, R, -6.6, -8.9, 0.2, 3, 3.2, P);
      rack(k, R, 6.9, -8.8, -0.22, 3, 3.0, P, 0.8);
      kiln(k, 1.6, -1.1, -11.6, 1.25, 0xe8774c, 0x9a2f4a, P, W);
      bucket(k, -10.6, -0.95, -6.6, 0.95, 0x8a94c8, 0xe8774c);
      bucket(k, 11.4, -0.95, -5.6, 0.8, 0x8a94c8, 0xfff0dc);
      W.perch = [[-7.6, 2.95, -8.8], [-5.8, 2.95, -9.1], [6.2, 2.75, -8.9]];
    },
  },
  {
    // a plate, before anybody has eaten off it
    wx: 'fluff', wxc: 0xffc9a0, fg: 'shell', sun: [10, 14, 4.6],
    floor: `p=L(fract(r*.62)-.5,.02)*step(.1,fract(an*2.+floor(r*.62)*.4));float n8=an*1.27324;float pe=abs(fract(n8)-.5)*2.;bl=.75*L(r-5.2-1.5*pe*pe,.06)*step(r,7.);bl=max(bl,.6*L(r-2.4-.7*pe,.05));bl=max(bl,.8*(L(r-7.6,.06)+L(r-8.9,.05)));bl=max(bl,.6*step(abs(fract(n8*2.)-.5),.1)*step(abs(r-8.25),.22));`,
    base: wheelBase,
    build(k, f, R, P, W) {
      potSky(f, R, P, 1);
      // a stack that somebody is going to regret
      for (const [x, z, n, l] of [[-8.6, -8.2, 9, 0.05], [-6.7, -9.3, 6, -0.07], [8.8, -8.4, 7, -0.06]]) {
        let X = x;
        for (let i = 0; i < n; i++) {
          k.add(spun('dish', [[0, 0], [0.5, 0], [1.15, 0.28], [1.1, 0.34], [0.5, 0.12], [0, 0.1]], 20), [0xfff0dc, 0x6f9cff, 0xffc98a, 0xf39a6a][(i * 3) % 4], { p: [X, -0.9 + i * 0.36, z], s: [0.95, 1.2, 0.95], r: [0, 0, l * i * 0.4] }); // prettier-ignore
          X += l * (i + 1) * 0.4;
        }
      }
      rack(k, R, 1.0, -10.2, 0, 2, 2.0, P, 0.9);
      kiln(k, 13.4, -1.1, -9.4, 1.0, 0xe8774c, 0x9a2f4a, P, W);
      bucket(k, -11.6, -0.95, -5.2, 0.8, 0x8a94c8, 0x6f9cff);
      W.perch = [[-8.2, 2.6, -8.2], [8.2, 1.8, -8.4], [0.2, 1.75, -10.1]];
    },
  },
  {
    // the seconds, which nobody wants, and nobody can bring themselves to break
    wx: 'fluff', wxc: 0xffc9a0, fg: 'ladle', sun: [0, 11, 7.4],
    floor: `float sp=r*.8+an*.159155*2.;p=L(fract(sp)-.5,.035);vec2 c=floor(q*5.+.5),g=fract(q*5.+.5)-.5;float z=hh(c);float d=length(g*vec2(1.,1.4));p=max(p,step(.55,z)*max(L(d-.22,.02),step(abs(g.x)+abs(g.y-.05),.05)));bl=.7*L(r-9.,.05);`,
    base: wheelBase,
    build(k, f, R, P, W) {
      potSky(f, R, P, 2);
      for (let i = 0; i < 24; i++) {
        const a = -1.32 + i * 0.115,
          e = 1.1 + (i % 3) * 0.11;
        pot(k, sin(a) * 12.1 * e, -1.0, -cos(a) * 8.6 * e, 0.75 + R() * 0.6, [0xf39a6a, 0xfff0dc, 0xe8774c, 0x6f9cff, 0xffc98a][i % 5], [0x2f5fe0, 0xfff4dc, 0x9a2f4a][i % 3], R() * 3); // prettier-ignore
      }
      // one that turned out very large by mistake, and has a door in it now
      k.add(spun('big', [[0, 0], [1.6, 0], [2.3, 1.2], [2.2, 2.3], [1.3, 3.3], [1.1, 3.8], [1.4, 4.1], [0, 4.0]], 26), 0x5f84ea, { p: [-9.2, -1.1, -10.8], s: 1.05 }); // prettier-ignore
      k.add(hoop(0.06, TAU, 26), 0xfff0dc, { p: [-9.2, 1.0, -10.8], s: [2.5, 2.5, 2.4], r: [PI / 2, 0, 0] });
      k.add(poly([[-0.45, 0], [0.45, 0], [0.45, 0.9], [0.3, 1.35, 0, 1.4], [-0.3, 1.35, -0.45, 0.9]]), 0xffd86a, { p: [-8.6, -0.7, -8.45], r: [0, 0.25, 0], s: 1.15, glow: 1 }); // prettier-ignore
      W.perch = [[-9.6, 3.2, -10.2], [-8.6, 3.2, -10.2], [7.6, 0.1, -7.4]];
    },
  },
]; // prettier-ignore
const CLOCKART = `float t12=fract(an*1.909859+.5)-.5,big=step(.5,1.-step(.34,abs(fract(an*.63662+.5)-.5)*4.));p=L(r-4.,.035)*step(.3,fract(an*6.));bl=step(abs(t12)*r*.52,mix(.07,.17,big))*step(abs(r-8.),mix(.35,.62,big))*.9;bl=max(bl,.7*L(r-9.05,.05));bl=max(bl,.7*L(r-6.9,.03));bl=max(bl,step(r,.5)*.8);p=max(p,L(fract(r*.5)-.5,.012)*.6);`;
const wheelM = {
  wx: 'fluff', wxc: 0xffc9a0, fg: 'ladle', sun: [3.2, 9.5, 9],
  floor: `float isc=0.;` + THROW,
  base(W, P, add, art, key) {
    // whose floor it is depends on who you ask. They have agreed not to discuss it
    const c = W.key && /clock$/.test(W.key);
    return wheelBase(W, P, add, c ? CLOCKART : THROW + `bl=.8*L(r-8.7,.05);bl=max(bl,.45*step(r,1.3)*L(fract(r*2.5)-.5,.1));`, key + (c ? 'c' : ''));
  },
  build(k, f, R, P, W, who) {
    potSky(f, R, P, 0.5);
    if (who === 'clock') {
      // the inside of what she got out of
      for (const [x, y, z, s, n, d] of [[-9.5, 3.4, -13, 3.6, 16, 1], [-4.4, 6.6, -14.5, 2.2, 11, -1.6], [10.2, 4.4, -13.5, 4.2, 18, -0.9], [5.0, 1.4, -13, 1.9, 10, 2]])
        mover(W, (q) => {
          q.add(hoop(0.16, TAU, 34), P.prop2, { s });
          q.add(cyl(1, 1, 18), P.prop2, { p: [0, 0, -0.1], s: [s * 0.24, 0.3, s * 0.24], r: [PI / 2, 0, 0] });
          for (let i = 0; i < n; i++) q.add(box(), P.prop2, { p: [sin((i / n) * TAU) * s * 1.15, cos((i / n) * TAU) * s * 1.15, 0], s: [0.34 + s * 0.05, 0.44 + s * 0.05, 0.3], r: [0, 0, (-i / n) * TAU] }); // prettier-ignore
          for (let i = 0; i < 5; i++) q.add(box(), 0xd8842f, { p: [sin((i / 5) * TAU) * s * 0.55, cos((i / 5) * TAU) * s * 0.55, 0], s: [0.2, s * 0.86, 0.2], r: [0, 0, (-i / 5) * TAU] }); // prettier-ignore
        }, (o, t) => { o.position.set(x, y, z); o.rotation.z = floor(t * 1.64) * 0.2 * d + 0.2 * d * min(1, ((t * 1.64) % 1) * 7); }, false);
      W.perch = [[-10.5, 0, -6.4], [10.8, 0, -6.2]];
    } else {
      rack(k, R, -7.6, -8.8, 0.24, 4, 4.4, P);
      rack(k, R, 8.0, -8.7, -0.24, 4, 4.4, P);
      kiln(k, 0, -1.1, -12.6, 1.7, 0xe8774c, 0x9a2f4a, P, W);
      bucket(k, -3.6, -1.0, -9.6, 1.0, 0x8a94c8, 0xe8774c);
      bucket(k, 3.8, -1.0, -9.4, 0.85, 0x8a94c8, 0x6f9cff);
      W.perch = [[-8.6, 4.1, -8.7], [-7.0, 4.1, -9.0], [7.4, 4.1, -8.8], [8.8, 4.1, -8.6]];
    }
  },
}; // prettier-ignore

// ================================================================ The Forcing House
const cabbage = (k, x, y, z, s, c, c2, P) => {
  void P;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + x;
    k.add(orb(8, 6), i % 2 ? c : c2, { p: [x + sin(a) * 0.62 * s, y + 0.36 * s, z + cos(a) * 0.62 * s], s: [0.5 * s, 0.5 * s, 0.16 * s], r: [-0.75, a, 0, 'YXZ'], sway: 0.1 }); // prettier-ignore
  }
  k.add(orb(10, 8), mix(c, 0xffffff, 0.35), { p: [x, y + 0.5 * s, z], s: 0.52 * s });
};
const frond = (f, x, y, z, s, a, c, c2) => {
  // a leaf as big as a boat
  f.add(poly([[0, 0], [1.1, 0.9, 1.0, 2.4], [0.9, 3.9, 0, 5.2], [-0.9, 3.9, -1.0, 2.4], [-1.1, 0.9, 0, 0]]), c, { p: [x, y, z], s: [s, s, 1], r: [0, 0, a], haze: -9, sway: 0.4, base: y }); // prettier-ignore
  f.add(ribbon([[0, 0.1], [0.05, 2.4], [0, 4.9]], 0.16, 0.03), c2, { p: [x, y, z + 0.02], s: [s, s, 1], r: [0, 0, a], haze: -9, sway: 0.4, base: y }); // prettier-ignore
  for (let i = 0; i < 5; i++) for (const e of [-1, 1]) f.add(ribbon([[0, 0], [e * 0.4, 0.34], [e * 0.72, 0.8]], 0.07, 0.02), c2, { p: [x - sin(a) * (0.9 + i * 0.75) * s, y + cos(a) * (0.9 + i * 0.75) * s, z + 0.02], s: [s, s, 1], r: [0, 0, a], haze: -9, sway: 0.4, base: y }); // prettier-ignore
};
const panes = (f, R, P, k = 0) => {
  // the house itself: a great many arches, one behind another, and the outside is somewhere past that
  const a = mix(P.fog, 0xeaffd8, 0.5),
    b = mix(P.fog, 0xeaffd8, 0.3),
    g = mix(P.fog, P.prop, 0.45),
    g2 = mix(P.fog, 0x3fb87a, 0.4);
  for (const [w, h, z, c, t] of [
    [30, 25, -60, b, 0.55],
    [38, 31, -52, a, 0.8],
  ]) {
    const arch = (r) => { const L = []; for (let i = 0; i <= 18; i++) { const an = -PI / 2 + (i / 18) * PI; L.push([sin(an) * w * r, 5 + cos(an) * (h - 5) * r]); } return [[-w * r, -1], ...L, [w * r, -1]]; }; // prettier-ignore
    f.add(ribbon(arch(1), t), c, { p: [0, -1, z], haze: -9 });
    f.add(ribbon(arch(0.72), t * 0.6), c, { p: [0, -1, z], haze: -9 });
    f.add(ribbon(arch(0.42), t * 0.6), c, { p: [0, -1, z], haze: -9 });
    for (let i = -4; i <= 4; i++) { const an = (i / 4.6) * PI * 0.5; f.add(ribbon([[sin(an) * w * 0.12, 5 + cos(an) * h * 0.1], [sin(an) * w, 5 + cos(an) * (h - 5)]], t * 0.55), c, { p: [0, -1, z], haze: -9 }); } // prettier-ignore
  }
  for (let i = 0; i < 9; i++) frond(f, -36 + i * 9 + (R() - 0.5) * 4 + k * 2, -2, -46 + (i % 2) * 2, 1.7 + R() * 1.4, (R() - 0.5) * 0.9 - (i - 4) * 0.09, i % 2 ? g : g2, i % 2 ? g2 : g); // prettier-ignore
};
const bed = (k, R, x, z, a, w, P, c) => {
  k.add(box(), 0xa85a3c, { p: [x, -0.25, z], s: [w, 0.75, 1.5], r: [0, a, 0] });
  k.add(box(), 0x4a1c3a, { p: [x, 0.14, z], s: [w - 0.2, 0.08, 1.3], r: [0, a, 0] });
  const n = floor(w / 1.15);
  for (let i = 0; i < n; i++) {
    const d = -w / 2 + (i + 0.5) * (w / n);
    c(x + cos(a) * d, 0.12, z - sin(a) * d, i);
  }
};
const beanpole = (k, R, x, z, h, P, c) => {
  for (const e of [-0.5, 0.5]) k.add(cyl(0.8, 1, 6), 0xd88a4a, { p: [x + e, -0.8, z], s: [0.09, h + 0.8, 0.09], r: [0, 0, e * 0.1 * (4 / h)] }); // prettier-ignore
  for (let i = 0; i < 9; i++) {
    const y = 0.2 + (i / 9) * h * 0.92,
      a = i * 1.9;
    k.add(orb(8, 5), i % 2 ? 0x3fae5a : 0x2a8a50, { p: [x + sin(a) * 0.42 * (1 - y / h / 1.5), y, z + cos(a) * 0.3], s: [0.42, 0.36, 0.12], r: [0.2, a, 0.3], sway: 0.3, base: 0, ph: x }); // prettier-ignore
    if (i % 3 === 1) k.add(orb(7, 5), c, { p: [x + sin(a + 2) * 0.46, y - 0.1, z + 0.3], s: [0.12, 0.34, 0.12], sway: 0.3, base: 0, ph: x }); // prettier-ignore
  }
};
const MOSS = `vec2 c=floor(v*.9),g=fract(v*.9)-.5;float z=hh(c);float d=length(g-(vec2(hh(c+3.),hh(c+7.))-.5)*.4);p=step(.5,z)*L(d-.13-.1*z,.025);p=max(p,step(.82,z)*F(d-.05));hl=.6*step(.88,hh(c+11.))*step(d,.3);`;
const TILES = `vec2 q=v*.55;q.x+=.5*mod(floor(q.y*1.1547),2.);vec2 g=abs(fract(vec2(q.x,q.y*1.1547))-.5);p=max(L(g.x-.5,.014),L(g.y-.5,.018));vec2 c=floor(vec2(q.x,q.y*1.1547));hl=.55*step(.86,hh(c));s=.35*step(.9,hh(c+5.));p=max(p,step(.93,hh(c+2.))*L(length(fract(vec2(q.x,q.y*1.1547))-.5)-.24,.02));`;
const ROWS = `float r0=v.y*.62+.22*sin(v.x*.4);p=L(fract(r0)-.5,.03);vec2 c=floor(vec2(v.x*.8,r0)),g=fract(vec2(v.x*.8,r0))-.5;p=max(p,step(.4,hh(c))*F(abs(g.x)*1.6+abs(g.y+.1)-.1));hl=.4*step(.84,hh(c+4.))*step(length(g),.3)*1.4;`;
const glass = [
  {
    wx: 'rise', wxc: 0xffe9a8, fg: 'reed', sun: [-8, 15, 5], floor: MOSS,
    build(k, f, R, P, W) {
      panes(f, R, P, 0);
      bed(k, R, -6.4, -9.1, 0.14, 7, P, (x, y, z, i) => cabbage(k, x, y, z, 0.95 + 0.2 * (i % 2), i % 3 ? 0x6fcf5a : 0xb84ad0, i % 3 ? 0x3fae5a : 0x7a2aa0, P)); // prettier-ignore
      bed(k, R, 6.8, -9.0, -0.14, 6, P, (x, y, z, i) => cabbage(k, x, y, z, 0.95 + 0.2 * (i % 2), 0x8fdc6a, 0x3fae5a, P));
      beanpole(k, R, 0.3, -9.8, 4.6, P, 0xff4a6a);
      beanpole(k, R, 11.6, -6.6, 3.6, P, 0xff4a6a);
      W.perch = [[-3.4, 0.2, -9.6], [3.6, 0.2, -9.6]];
    },
  },
  {
    // tomatoes. They have been told about windows
    wx: 'rise', wxc: 0xffe9a8, fg: 'reed', sun: [9, 12.5, 6.5], floor: TILES,
    build(k, f, R, P, W) {
      panes(f, R, P, 1);
      for (const [x, z, s] of [[-9.2, -7.8, 1.7], [-6.0, -9.6, 1.15], [8.6, -8.4, 1.9], [11.6, -5.6, 0.95]]) {
        k.add(spun('ftub', [[0, 0], [0.55, 0], [0.72, 0.8], [0.85, 0.82], [0.85, 1.05], [0.7, 1.05], [0, 0.95]], 18), 0xe0603c, { p: [x, -0.8, z], s });
        k.add(cyl(0.6, 1, 7), 0x2a8a50, { p: [x, 0, z], s: [0.12 * s, 1.9 * s, 0.12 * s], sway: 0.1 });
        for (let i = 0; i < 8; i++) {
          const a = i * 2.4,
            y = 0.5 * s + i * 0.21 * s;
          k.add(orb(8, 5), i % 2 ? 0x3fae5a : 0x2a8a50, { p: [x + sin(a) * 0.5 * s, y, z + cos(a) * 0.4 * s], s: [0.5 * s, 0.12 * s, 0.34 * s], r: [0.3, a, 0.2], sway: 0.12, base: 0 }); // prettier-ignore
          if (i % 2) k.add(orb(12, 9), i % 4 === 1 ? 0xff4a3a : 0xffa52f, { p: [x + sin(a + 1.2) * 0.55 * s, y - 0.1 * s, z + 0.3 + cos(a) * 0.2], s: 0.25 * s, sway: 0.12, base: 0 }); // prettier-ignore
        }
      }
      // steps, a can, and somebody's gloves
      for (let i = 0; i < 3; i++) k.add(box(), i % 2 ? 0xfff0dc : 0xd88a4a, { p: [1.8, -0.4 + i * 0.5, -9 - i * 0.55], s: [2.2 - i * 0.3, 0.5, 0.6] });
      bucket(k, 1.8, 0.85, -10.2, 0.6, 0xa8bcd8, 0x3f8ad8);
      W.perch = [[-0.6, 0.1, -8.9], [3.4, 0.1, -8.9]];
    },
  },
  {
    // where he keeps the ones that did not stop
    wx: 'rise', wxc: 0xffe9a8, fg: 'thread', sun: [0, 16.5, 4.2], floor: ROWS,
    build(k, f, R, P, W) {
      panes(f, R, P, 2);
      const gourd = (x, z, s, c, c2) => {
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU;
          k.add(orb(10, 9), i % 2 ? c : c2, { p: [x + sin(a) * 0.5 * s, -0.7 + 0.72 * s, z + cos(a) * 0.42 * s], s: [0.52 * s, 0.76 * s, 0.5 * s] });
        }
        k.add(cyl(0.7, 1, 7), 0x2a8a50, { p: [x, -0.7 + 1.35 * s, z], s: [0.14 * s, 0.5 * s, 0.14 * s], r: [0, 0, 0.3] });
      };
      gourd(-8.4, -9.4, 2.5, 0xff8a2f, 0xffa84a);
      gourd(-4.6, -9.9, 1.3, 0xffd23d, 0xffe27a);
      gourd(7.8, -9.6, 1.9, 0xb8e05a, 0xd8f08a);
      gourd(10.9, -7.0, 1.0, 0xff8a2f, 0xffa84a);
      // a rosette, second prize
      k.add(disc(18), 0x2f5fe0, { p: [-8.2, 1.9, -7.35], s: 0.5, glow: 1 });
      k.add(disc(14), 0xfff4dc, { p: [-8.2, 1.9, -7.3], s: 0.3, glow: 1 });
      for (const e of [-1, 1]) k.add(box(), 0x2f5fe0, { p: [-8.2 + e * 0.18, 1.3, -7.36], s: [0.2, 0.9, 0.04], r: [0, 0, e * 0.2], glow: 1 });
      beanpole(k, R, 2.6, -9.6, 4.2, P, 0xffd23d);
      W.perch = [[-8.8, 2.8, -9.2], [7.6, 2.1, -9.3]];
    },
  },
]; // prettier-ignore
const glassM = {
  wx: 'rise', wxc: 0xffe9a8, fg: 'reed', sun: [2, 12, 9.5], floor: MOSS + `float o=length(v*vec2(1.,1.42));p=max(p,L(o-6.4,.05));p=max(p,L(o-6.0,.025));`,
  build(k, f, R, P, W, who) {
    panes(f, R, P, 0);
    const c = who === 'onion' ? [0xf4a63c, 0xe2508c] : [0x6fcf5a, 0x3fae5a];
    bed(k, R, -7.2, -8.7, 0.2, 7.4, P, (x, y, z, i) =>
      who === 'onion'
        ? (k.add(orb(12, 9), c[i % 2], { p: [x, y + 0.42, z], s: [0.46, 0.44, 0.46] }), k.add(cone(6), c[i % 2], { p: [x, y + 0.7, z], s: [0.2, 0.5, 0.2] }), [-1, 0, 1].forEach((e) => k.add(cone(5), 0x3fae5a, { p: [x + e * 0.05, y + 1.0, z], s: [0.07, 1.1, 0.07], r: [0, 0, -e * 0.35], sway: 0.6, base: 0, ph: i }))) // prettier-ignore
        : cabbage(k, x, y, z, 1.05, c[0], c[1], P),
    );
    bed(k, R, 7.4, -8.7, -0.2, 7, P, (x, y, z, i) => cabbage(k, x, y, z, 0.9 + 0.15 * (i % 2), i % 2 ? 0xb84ad0 : 0x8fdc6a, i % 2 ? 0x7a2aa0 : 0x3fae5a, P)); // prettier-ignore
    if (who === 'onion') {
      // washing: every coat he has ever taken off
      for (const e of [-1, 1]) k.add(cyl(0.8, 1, 7), 0xd88a4a, { p: [e * 4.4, -0.8, -10.4], s: [0.14, 5.4, 0.14] });
      k.add(cyl(1, 1, 5), 0xfff4dc, { p: [4.4, 4.3, -10.4], s: [0.03, 8.8, 0.03], r: [0, 0, PI / 2] });
      for (let i = 0; i < 6; i++) k.add(spun('coat', [[0.16, 1.3], [0.4, 1.0], [0.72, 0.4], [0.62, 0]], 10), [0xf4a63c, 0xe2508c, 0xffd487][i % 3], { p: [-3.5 + i * 1.4, 2.95, -10.4], s: [0.62, 1, 0.24], sway: 1.1, base: 4.3, ph: i }); // prettier-ignore
    } else {
      beanpole(k, R, -1.4, -10.0, 5.0, P, 0xff4a6a);
      beanpole(k, R, 1.6, -10.2, 5.4, P, 0xffd23d);
    }
    W.perch = [[-10.6, 0.2, -7.6], [10.8, 0.2, -7.6], [-3.9, 0.2, -9.6], [4.2, 0.2, -9.6]];
  },
}; // prettier-ignore

// ================================================================ The Unfinished Stair
const pencil = (f, L, c, z, w = 0.14, o = {}) => f.add(ribbon(L, w), c, { p: [0, 0, z], haze: -9, ...o });
const dashed = (f, a, b, c, z, n = 12, w = 0.12) => {
  for (let i = 0; i < n; i++) {
    const u = i / n,
      v = u + 0.55 / n;
    pencil(f, [[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]], c, z, w); // prettier-ignore
  }
};
const drawing = (f, R, P, k) => {
  // the rest of it, in pencil. Some of it has been rubbed out
  const b = mix(P.fog, P.prop, 0.62),
    b2 = mix(P.fog, P.prop, 0.34),
    r = mix(P.fog, P.prop2, 0.75);
  const flight = (x, y, n, s, d, c, z, w) => {
    const L = [[x, y]];
    for (let i = 0; i < n; i++) {
      L.push([x + d * (i + 0) * s, y + (i + 1) * s * 0.62]);
      L.push([x + d * (i + 1) * s, y + (i + 1) * s * 0.62]);
    }
    for (let i = 1; i < L.length; i++) pencil(f, [L[i - 1], L[i]], c, z, w);
    pencil(
      f,
      [
        [x + d * 0.4 * s, y - 0.8 * s],
        [x + d * (n + 0.3) * s, y + (n - 0.9) * s * 0.62],
      ],
      c,
      z,
      w * 0.7,
    );
  };
  flight(k % 2 ? 14 : -30, 0, 14, 2.1, k % 2 ? -1 : 1, b2, -58, 0.16);
  flight(k % 2 ? -34 : 30, 2, 11, 2.4, k % 2 ? 1 : -1, b, -52, 0.2);
  // how big it all is, with arrows
  for (const [x0, x1, y] of [
    [-22, -7, 19.5],
    [9, 25, 15.5],
  ]) {
    pencil(
      f,
      [
        [x0, y],
        [x1, y],
      ],
      r,
      -50,
      0.12,
    );
    for (const [x, e] of [
      [x0, 1],
      [x1, -1],
    ]) {
      pencil(
        f,
        [
          [x + e * 0.9, y + 0.42],
          [x, y],
          [x + e * 0.9, y - 0.42],
        ],
        r,
        -50,
        0.12,
      );
      pencil(
        f,
        [
          [x, y - 1.5],
          [x, y + 1],
        ],
        r,
        -50,
        0.09,
      );
    }
    f.add(disc(20), P.fog, { p: [(x0 + x1) / 2, y, -49.95], s: [1.7, 0.7, 1], haze: -9 });
    for (let i = 0; i < 3; i++) pencil(f, [[(x0 + x1) / 2 - 0.9 + i * 0.75, y + 0.38], [(x0 + x1) / 2 - 0.9 + i * 0.75 + 0.3 * (R() - 0.5), y - 0.38]], r, -49.9, 0.13); // prettier-ignore
  }
  // circles somebody made with a cup
  for (const [x, y, s] of [
    [-13, 26, 4.4],
    [18, 27, 6],
  ]) {
    const L = [];
    for (let i = 0; i <= 34; i++) L.push([x + cos((i / 34) * TAU) * s, y + sin((i / 34) * TAU) * s]);
    for (let i = 0; i < 34; i++) if (i % 6 !== k % 6) pencil(f, [L[i], L[i + 1]], b2, -57, 0.12);
    dashed(f, [x - s * 1.4, y], [x + s * 1.4, y], b2, -57, 9, 0.09);
    dashed(f, [x, y - s * 1.4], [x, y + s * 1.4], b2, -57, 9, 0.09);
  }
  dashed(f, [-60, -1], [60, -1], b2, -56, 40, 0.12);
};
const ladder = (k, x, y, z, h, a, c) => {
  for (const e of [-0.42, 0.42]) k.add(box(), c, { p: [x + e, y + h / 2, z], s: [0.13, h, 0.13], r: [a, 0, 0] });
  for (let i = 1; i < h / 0.62; i++) k.add(cyl(1, 1, 6), c, { p: [x + 0.42, y + i * 0.62, z + sin(a) * (i * 0.62 - h / 2)], s: [0.05, 0.84, 0.05], r: [0, 0, PI / 2] }); // prettier-ignore
};
const trestle = (k, x, y, z, w, h, c, c2) => {
  for (const e of [-1, 1]) for (const f of [-1, 1]) k.add(box(), c, { p: [x + e * w * 0.4, y + h / 2, z + f * 0.32], s: [0.13, h * 1.04, 0.13], r: [f * -0.24, 0, 0] }); // prettier-ignore
  k.add(box(), c2, { p: [x, y + h + 0.05, z], s: [w, 0.14, 0.5] });
};
const flightUp = (k, x, y, z, n, P, w = 2.6) => {
  // the next few. There is no next one after that
  for (let i = 0; i < n; i++)
    k.add(box(), i % 2 ? P.floor : mix(P.floor, P.line, 0.4), { p: [x, y + i * 0.55, z - i * 0.95], s: [w, 0.2, 1.05] });
  for (const e of [-1, 1]) k.add(box(), P.edge, { p: [x + e * w * 0.44, y - 0.35 + (n - 1) * 0.275, z - (n - 1) * 0.475], s: [0.16, 0.3, n * 1.1], r: [0.525, 0, 0] }); // prettier-ignore
};
const boards = [0, 1, 2].map((n) => ({
  wx: 'ash', wxc: 0xffdc96, fg: 'sword', sun: [[-10, 12, 5.4], [9, 9, 7], [2, 16, 4.4]][n], floor: '', base: plankBase,
  build(k, f, R, P, W) {
    drawing(f, R, P, n);
    if (n === 0) {
      flightUp(k, -5.4, 0.35, -6.6, 6, P);
      trestle(k, 5.4, -0.9, -7.0, 3.4, 1.9, 0xc97a4a, P.floor);
      for (let i = 0; i < 4; i++) k.add(box(), i % 2 ? P.floor : mix(P.floor, P.line, 0.5), { p: [5.4 + 0.1 * i, 1.16 + i * 0.16, -7.0], s: [4.2, 0.14, 0.34 + 0.1 * (i % 2)], r: [0, 0.05 * (i - 1.5), 0] }); // prettier-ignore
      ladder(k, 10.4, -3, -7.4, 8, -0.16, 0xc97a4a);
    } else if (n === 1) {
      // four newels and nothing for them to be the end of
      for (let i = 0; i < 6; i++) {
        const x = -10 + i * 4;
        k.add(cyl(0.85, 1, 8), i % 3 === 1 ? P.prop2 : 0xe8a860, { p: [x, -4.6, -6.6], s: [0.3, 6.4, 0.3] });
        k.add(orb(12, 9), i % 3 === 1 ? P.floor : P.prop2, { p: [x, 2.05, -6.6], s: 0.42 });
        if (i % 2 === 0 && i < 5) k.add(box(), P.floor, { p: [x + 2, 1.2, -6.6], s: [3.9, 0.17, 0.2], r: [0, 0, 0.03 * (i - 2)] });
      }
      flightUp(k, 6.2, 0.35, -8.2, 4, P, 2.2);
    } else {
      // tools, each where it was put down
      trestle(k, -6.2, -0.9, -7.0, 4.4, 1.9, 0xc97a4a, P.floor);
      k.add(box(), 0xf4f8ff, { p: [-5.4, 1.22, -7], s: [1.7, 0.04, 0.42], r: [0, 0.3, 0] });
      k.add(hoop(0.2, TAU, 14), P.prop2, { p: [-6.7, 1.3, -6.85], s: [0.26, 0.26, 0.3], r: [PI / 2, 0, 0.3] });
      bucket(k, -8.0, 1.08, -7.0, 0.5, 0xa8bcd8, 0xfff0dc);
      trestle(k, 3.2, -0.9, -7.6, 3.2, 2.5, 0xc97a4a, P.floor);
      ladder(k, 8.2, -3, -7.2, 9, -0.2, 0xc97a4a);
      flightUp(k, 11.4, -0.4, -7.6, 5, P, 2.0);
    }
    // a crane made of two sticks and a good idea
    k.add(box(), 0xc97a4a, { p: [n === 1 ? -11.6 : 0.6, 1.6, -9.4], s: [0.22, 9, 0.22] });
    k.add(box(), 0xc97a4a, { p: [n === 1 ? -9.9 : 2.3, 5.4, -9.4], s: [0.2, 4.8, 0.2], r: [0, 0, -0.95] });
    k.add(cyl(1, 1, 5), P.prop2, { p: [n === 1 ? -8.0 : 4.2, 3.4, -9.4], s: [0.035, 3.3, 0.035], sway: 1.0, base: 6.7 });
    k.add(box(), P.floor, { p: [n === 1 ? -8.0 : 4.2, 3.2, -9.4], s: [2.4, 0.2, 0.8], sway: 1.0, base: 6.7 });
    W.perch = [[[-5.4, 1.6, -9], [4.4, 1.7, -7]], [[-10, 2.45, -6.6], [-2, 2.45, -6.6], [6, 2.45, -6.6]], [[-7.2, 1.15, -7], [2.6, 1.75, -7.6]]][n]; // prettier-ignore
  },
})); // prettier-ignore
const boardsM = {
  wx: 'ash', wxc: 0xffdc96, fg: 'sword', sun: [0, 13, 9], floor: '', base: plankBase,
  build(k, f, R, P, W) {
    drawing(f, R, P, 0);
    // the last flight, and where it stops
    flightUp(k, 0, 0.35, -6.8, 9, P, 4.4);
    for (const e of [-1, 1]) {
      k.add(cyl(0.85, 1, 8), P.prop2, { p: [e * 2.9, -4.6, -6.6], s: [0.32, 6.8, 0.32] });
      k.add(orb(14, 10), P.floor, { p: [e * 2.9, 2.5, -6.6], s: 0.5 });
      trestle(k, e * 8.2, -0.9, -7.2, 3.6, 2.0, 0xc97a4a, P.floor);
    }
    ladder(k, 11.2, -3, -7.0, 9, -0.18, 0xc97a4a);
    // his hat, on a nail, and next to it a smaller nail
    k.add(spun('hat', HAT, 14), 0xffe6b0, { p: [-8.8, 1.3, -7.1], s: 0.55 });
    k.add(spun('jar', PTS.jar, 12), 0x3b57b0, { p: [-7.4, 1.26, -7.2], s: 0.6 });
    for (let i = 0; i < 3; i++) k.add(box(), i % 2 ? P.floor : P.line, { p: [8.2, 1.36 + i * 0.16, -7.2], s: [3.8, 0.14, 0.4], r: [0, 0.06 * (i - 1), 0] }); // prettier-ignore
    W.perch = [[-2.9, 3.0, -6.6], [2.9, 3.0, -6.6], [9.4, 1.8, -7.2]];
  },
}; // prettier-ignore
Object.assign(ROOMSET, { wheel, glass, boards });
Object.assign(SEAT, { wheel: wheelM, glass: glassM, boards: boardsM });
void damp;
void sword;
