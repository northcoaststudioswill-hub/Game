// Under the bottom step, printed in negative: the paper is black, the line is cream, and the only colour is whoever is standing there.
// Also what a room looks like with the water up, with the lamp out, and with a very small fire in it.
import * as THREE from 'three';
import { C, G, QUAD, part, ink } from './gfx.js';
import { ARENA } from './sim.js';
import { PAL } from './world.js';
import { ROOMSET, SEAT, PTS, HAT } from './rooms.js';
import { HUSH } from './scenes.js';
import { cyl, cone, orb, spun, sword, poly } from './kit.js';
const { sin, cos, PI } = Math;
const mix = (a, b, k) => C(a).lerp(C(b), k).getHex();
const RX = ARENA.x + 0.75,
  RZ = ARENA.z + 0.75,
  INK = 0x120c1e,
  CREAM = 0xf3e8d2;
PAL.under = { floor: 0x1b1430, line: 0xf3e8d2, edge: 0xe6d8bd, water: 0x0d0818, wave: 0x8a7fb8, fog: 0x130c22, sun: 0xff7a55, sh: 0x8a78c8, out: 0xf3e8d2, prop: 0x241a40, prop2: 0xf3e8d2 }; // prettier-ignore
HUSH.under = [0x3a2a5c, 0xff7a55];
const rim = (a, e = 1.03) => [sin(a) * RX * e, -cos(a) * RZ * e];
// the stair, from the side nobody sees. s: size of a step
function underside(f, x, y, z, s, n, line = CREAM, fill = 0x1d1434) {
  for (let i = 0; i < n; i++) {
    const X = x - i * s * 1.5,
      Y = y - i * s * 0.92,
      w = s * 3.4;
    f.add(poly([[0, 0], [w, 0], [w * 1.12, s * 0.95], [w * 0.12, s * 0.95]]), line, { p: [X, Y, z + i * 0.05], haze: -9 }); // prettier-ignore
    f.add(poly([[s * 0.09, s * 0.1], [w - s * 0.02, s * 0.1], [w * 1.12 - s * 0.14, s * 0.85], [w * 0.12 + s * 0.05, s * 0.85]]), i % 2 ? fill : INK, { p: [X, Y, z + i * 0.05 + 0.02], haze: -9 }); // prettier-ignore
  }
}
// where you came in: the only warm thing down here
function gap(f, x, y, z, s) {
  f.add(poly([[-3.2 * s, 0], [2.6 * s, 0.35 * s], [2.4 * s, 1.25 * s], [-3.0 * s, 0.9 * s]]), 0xff7a55, { p: [x, y, z], haze: -9 }); // prettier-ignore
  f.add(poly([[-2.9 * s, 0.2 * s], [2.2 * s, 0.52 * s], [2.1 * s, 0.86 * s], [-2.8 * s, 0.6 * s]]), 0xffd9a8, { p: [x, y, z + 0.02], haze: -9 }); // prettier-ignore
}
const rays = (f, x, y, z, w, h, c) => {
  for (let i = 0; i < 4; i++) f.add(poly([[-0.16 * w + i * 0.12 * w, 0], [-0.1 * w + i * 0.12 * w, 0], [-1.0 * w + i * 0.62 * w, -h], [-1.3 * w + i * 0.62 * w, -h]]), c, { p: [x, y, z], haze: -9 }); // prettier-ignore
};
const pair = (k, x, z, a, strap, s = 1) => {
  for (const e of [-1, 1]) {
    const px = x + cos(a) * 0.2 * e * s,
      pz = z - sin(a) * 0.2 * e * s;
    k.add(orb(10, 6), 0xd9925a, { p: [px, 0.05, pz], s: [0.14 * s, 0.05, 0.3 * s], r: [0, a, 0] });
    k.add(orb(8, 5), strap, { p: [px + sin(a) * 0.05, 0.1, pz + cos(a) * 0.05], s: [0.15 * s, 0.07, 0.07 * s], r: [0, a, 0] });
  }
};
const strawhat = (k, x, y, z, s, band, r = [0, 0, 0]) => {
  k.add(spun('hat', HAT, 14), 0x5d4c94, { p: [x, y, z], s, r });
  k.add(cyl(1, 1, 12), mix(0x5d4c94, band, 0.45), { p: [x, y + 0.16 * s, z], s: [0.6 * s, 0.13 * s, 0.6 * s], r });
};
// roots, or string, or whatever hangs under a stair
const hang = (k, R, x, z, n, c = CREAM) => {
  for (let i = 0; i < n; i++) {
    const l = 1.6 + R() * 3.4,
      px = x + (R() - 0.5) * 3,
      pz = z + (R() - 0.5) * 1.6;
    k.add(cone(4), c, {
      p: [px, 8.6, pz],
      s: [0.05, l + 2.2, 0.05],
      r: [PI, 0, (R() - 0.5) * 0.14],
      sway: 0.22,
      base: 8.6,
      ph: R() * 6,
    });
  }
};
const BAND = [0xff3b2f, 0x23c7c0, 0xff7fb4, 0xffc400, 0x7b5cff, 0x9be04a, 0xff5a3c, 0x3f7bff];
// nine places laid round the table, which is the floor
const PLACES = `float r=length(v/vec2(${RX.toFixed(2)},${RZ.toFixed(2)}));p=max(L(r-.93,.008),L(r-.27,.005));p=max(p,L(r-.25,.004)*step(.35,fract(atan(v.x,v.y)*9.)));for(int i=0;i<9;i++){float a=(float(i)+.5)/9.*TA+3.14159;vec2 c=vec2(sin(a)*4.6,cos(a)*3.55);float d=length(v-c);p=max(p,max(L(d-.78,.035),L(d-.5,.02)));vec2 q=rot(v-c,-a);p=max(p,F(max(abs(abs(q.x)-1.08)-.035,abs(q.y)-.46)));}`;
const rooms = [
  {
    // the other side of the bottom step
    wx: 'rise',
    wxc: 0xb9a8f0,
    fg: 'thread',
    sun: [6, 40, 0.01],
    water: 0,
    floor: `float y=v.y+.35*sin(v.x*.5);p=L(fract(y*.62)-.5,.02)*step(.2,fract(v.x*.13+floor(y*.62)*.37));p*=.8;p=max(p,L(length(v*vec2(1.,1.35))-3.1,.03)*step(.3,fract(atan(v.x,v.y)*3.)));`,
    build(k, f, R, P, W) {
      underside(f, 13, 25, -56, 3.6, 13);
      gap(f, 17.5, 22.6, -55, 1.5);
      rays(f, 17.5, 22.2, -55.4, 9, 26, 0x2f2046);
      for (const [x, z] of [[-12, -11], [-5, -12.5], [6, -12], [13, -10], [-17, -6], [18, -5]]) hang(k, R, x, z, 6); // prettier-ignore
      // everyone who came down took them off at the edge
      for (let i = 0; i < 17; i++) {
        const a = -1.55 + i * 0.194,
          [x, z] = rim(a, 0.99);
        pair(k, x, z - 0.1, a * 0.4, BAND[i % 8], 1.05);
      }
    },
  },
  {
    // the table
    pal: { floor: 0x231a3e },
    wx: 'rise',
    wxc: 0xb9a8f0,
    fg: 'ladle',
    sun: [6, 40, 0.01],
    water: 1,
    floor: PLACES,
    build(k, f, R, P, W) {
      underside(f, 4, 30, -58, 2.4, 9);
      gap(f, 9.4, 28.2, -57, 0.9);
      // shelves of bowls, all the way back, all clean
      for (let y = 0; y < 4; y++) {
        f.add(poly([[-46, 0], [46, 0], [46, 0.28], [-46, 0.28]]), 0x8a7fb8, { p: [0, 1 + y * 5.2, -46], haze: -9 }); // prettier-ignore
        for (let i = 0; i < 22; i++) {
          const x = -42 + i * 4 + (y % 2) * 1.4,
            s = 1 + 0.35 * sin(i * 2.7 + y);
          f.add(poly([[-1.1, 1.3], [-0.9, 0.3, -0.35, 0.14], [-0.35, 0], [0.35, 0], [0.35, 0.14], [0.9, 0.3, 1.1, 1.3]]), y === 1 && i === 13 ? 0xff3b2f : i % 5 ? 0x2c2048 : 0x4a3a78, { p: [x, 1.28 + y * 5.2, -45.8], s: [s, s, 1], haze: -9 }); // prettier-ignore
        }
      }
      for (const [x, z] of [[-14, -9], [14, -9], [-18, -4], [18, -4]]) hang(k, R, x, z, 5); // prettier-ignore
    },
  },
  {
    // somewhere she could sit by herself
    wx: 'rise',
    wxc: 0xb9a8f0,
    fg: 'reed',
    sun: [6, 40, 0.01],
    water: 2,
    floor: `float r=length((v-vec2(1.6,.4))*vec2(1.,1.5));p=L(fract(r*.55-uT*.05)-.5,.022)*smoothstep(7.5,2.,r);p=max(p,L(r-2.1,.03));hl=0.;`,
    build(k, f, R, P, W) {
      underside(f, 13, 25, -56, 3.0, 12);
      gap(f, 8, 21, -55, 1.7);
      rays(f, 7.6, 20.6, -55.4, 8, 26, 0x3a2850);
      for (const [x, z] of [[-13, -9], [-8, -12], [12, -11], [17, -6]]) hang(k, R, x, z, 5); // prettier-ignore
      // reeds, from underneath, which is only roots
      k.add(sword(), 0xf3e8d2, { p: [-7.6, 0, -6.4], s: 1.3, r: [0, 0.5, 0.2] });
      pair(k, 3.4, -1.0, 0.2, 0xff3b2f, 1.1);
    },
  },
];
const seat = {
  // where it lives. Stacks of hats, looked after
  wx: 'rise',
  wxc: 0xffe2a0,
  fg: 'sword',
  sun: [0, 40, 0.01],
  water: 4,
  pal: { floor: 0x1b1430, water: 0x0b0716 },
  floor: `float r=length(v*vec2(1.,1.42));p=L(fract(r*.31+.06*sin(atan(v.x,v.y)*3.))-.5,.016);float a=atan(v.x,v.y);p=max(p,L(a-1.1-.24*sin(r*.9)-.1*sin(r*2.3),.012+.0*r)*step(1.6,r)*.9);p=max(p,L(a+2.2+.2*sin(r*1.1),.01)*step(4.,r)*.9);p=max(p,F(length(v*vec2(1.,1.42))-.34));`,
  build(k, f, R, P, W) {
    underside(f, 6, 36, -60, 1.3, 9);
    gap(f, 7.2, 34.4, -59, 0.5);
    for (let i = 0; i < 15; i++) {
      // far stacks
      const x = -40 + i * 5.8 + R() * 2,
        n = 5 + ((R() * 9) | 0),
        s = 1.3 + R() * 0.8;
      if (Math.abs(x) < 5) continue;
      for (let j = 0; j < n; j++)
        f.add(poly([[-1.5, 0], [-0.4, 0.3, 0, 1.0], [0.4, 0.3, 1.5, 0]]), j % 2 ? 0x3a2c62 : 0x2a1f4c, { p: [x + 0.15 * sin(j * 2 + i), j * 0.62 * s - 1, -44 + j * 0.01], s: [s, s, 1], haze: -9 }); // prettier-ignore
    }
    for (const [x, z, n, s] of [[-11.6, -8.6, 9, 1.15], [-8.2, -11, 14, 1.2], [8.6, -10.8, 12, 1.2], [12.2, -8.2, 7, 1.15], [-15.4, -4.2, 6, 1.1], [15.6, -4, 10, 1.1]]) // prettier-ignore
      for (let j = 0; j < n; j++) strawhat(k, x + 0.12 * sin(j * 1.7 + x), -0.5 + j * 0.42 * s, z, s, BAND[(j * 3 + ((x * 7) | 0) + 80) % 8], [0.05 * sin(j * 2.1), j, 0.05 * cos(j * 1.3)]); // prettier-ignore
    for (let i = 0; i < 15; i++) {
      const a = -1.4 + i * 0.2,
        [x, z] = rim(a, 0.995);
      if (i % 3 === 1) k.add(spun('bowl', PTS.bowl, 12), 0xf3e8d2, { p: [x, 0, z], s: 0.62 });
      else pair(k, x, z, a * 0.4, BAND[(i * 5) % 8], 1.05);
    }
  },
};
ROOMSET.under = rooms;
SEAT.under = seat;

// ------------------------------------------------------------ the water is up
let wetM = null;
export function flood(world, on) {
  if (world.wet) {
    world.wet.parent && world.wet.parent.remove(world.wet);
    world.wet = null;
  }
  const near = world.land && world.land[2];
  if (near) near.position.y = on ? -0.3 : 0;
  if (!on) return;
  wetM =
    wetM ||
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uT: G.uT, a: { value: C(0) }, b: { value: C(0) }, uS: { value: new THREE.Vector2(RX, RZ) } },
      vertexShader: `varying vec2 v;uniform vec2 uS;void main(){v=position.xz*uS;gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,0.,v.y,1.);}`,
      fragmentShader: `varying vec2 v;uniform float uT;uniform vec3 a,b;float h(vec2 p){return sin(p.x*.8+uT*.7)+sin(p.y*1.1-uT*.6+p.x*.3)+.7*sin(p.x*1.7-p.y*1.2+uT);}
void main(){float e=length(v/vec2(${RX},${RZ}));if(e>.985)discard;float k=h(v)*.5+e*2.,l=abs(fract(k)-.5),w=fwidth(k);float t=1.-smoothstep(.035,.035+w,l);t*=step(.25,fract(k*.5+v.x*.05));float tn=step(.5,fract(k*.5));vec3 c=mix(a,b,.14*tn);c=mix(c,mix(b,vec3(1.),.6),t);gl_FragColor=vec4(c,max(.5+.08*tn,t*.95));}`,
    });
  wetM.uniforms.a.value.set(world.P.water);
  wetM.uniforms.b.value.set(world.P.wave);
  const m = (world.wet = new THREE.Mesh(QUAD, wetM));
  m.position.y = 0.26;
  m.frustumCulled = false;
  m.renderOrder = 0.8;
  m.userData.keep = true;
  world.g.add(m);
}

// ------------------------------------------------------------ the lamp is out. The place goes to one dark ink; people are drawn after it
export class Dark {
  constructor(scene) {
    this.scene = scene;
    this.on = false;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        blending: THREE.MultiplyBlending,
        premultipliedAlpha: true,
        uniforms: { c: { value: C(0x1c1738) } },
        vertexShader: `void main(){gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader: `uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}`,
      }),
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = -0.5;
    this.m.visible = false;
    scene.add(this.m);
    this.eyes = [];
  }
  set(world, on) {
    this.on = world.unlit = on;
    this.m.visible = on;
    if (!on) this.eyes.forEach((e) => (e.visible = false));
    if (world.land && world.land[2]) world.land[2].children.forEach((o) => (o.renderOrder = on ? -0.9 : 0));
    // the ground has to be there before the dark falls on it, whatever order it is usually painted in
    if (world.g)
      world.g.children.forEach((o) => {
        const u = o.userData;
        if (on && o.renderOrder < 1 && u.lit === undefined) ((u.lit = o.renderOrder), (o.renderOrder -= 1.6));
        else if (!on && u.lit !== undefined) ((o.renderOrder = u.lit), delete u.lit);
      });
    if (world.g)
      world.g.children.forEach((o) => (o.renderOrder === 3 || (o.isGroup && o !== (world.land || [])[2])) && (o.visible = !on));
  }
  // who can be seen: anyone attacking, hurt or open. Everyone else is a pair of eyes
  draw(sim, rigs, cam) {
    if (!this.on) return;
    let n = 0;
    for (const e of sim.enemies) {
      const r = rigs.get(e.id),
        lit =
          ['glint', 'act', 'broken', 'stag', 'dead', 'kneel'].includes(e.st) ||
          e.flash > 0 ||
          (e.st === 'rec' && e.t < 0.3) ||
          e.spawnT > 0.3;
      if (r) (r.q || r).vis ? r.vis(lit) : 0;
      if (lit || e.st === 'dead') continue;
      let m = this.eyes[n];
      if (!m) {
        m = this.eyes[n] = new THREE.Group();
        const w = new THREE.MeshBasicMaterial({ color: 0xfff4dc, toneMapped: false }),
          q = new THREE.CircleGeometry(0.115, 14);
        for (const k of [-1, 1]) {
          const c = new THREE.Mesh(q, w);
          c.position.x = 0.19 * k;
          c.scale.y = 1.3;
          m.add(c);
        }
        this.scene.add(m);
      }
      n++;
      m.visible = true;
      m.position.set(e.x + Math.sin(e.a) * 0.3, 1.25 + 0.05 * Math.sin(e.t * 3) + (e.y || 0), e.z + Math.cos(e.a) * 0.3);
      m.quaternion.copy(cam.quaternion);
      const bl = (sim.t + e.id * 0.7) % 2.3 < 0.1 ? 0.1 : 1;
      m.scale.set(1, bl * (e.st === 'pre' ? 0.55 : 1), 1);
    }
    for (; n < this.eyes.length; n++) this.eyes[n].visible = false;
  }
}

// ------------------------------------------------------------ a very small fire, and the circle you have to stand in
export class Fire {
  constructor(scene, g) {
    this.scene = scene;
    this.g = new THREE.Group();
    this.g.position.set(g.x, 0, g.z);
    scene.add(this.g);
    const wood = ink(0x8a4a3a, { shade: 0x4a1f3a });
    for (let i = 0; i < 4; i++)
      this.g.add(
        part(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 6), wood, {
          p: [sin(i * 1.57 + 0.4) * 0.16, 0.12, cos(i * 1.57 + 0.4) * 0.16],
          r: [1.25, i * 1.57 + 0.4, 0],
        }),
      );
    this.fl = [0xff5a2f, 0xffa51f, 0xfff0a0].map((c, i) => {
      const m = part(new THREE.ConeGeometry(0.34 - i * 0.1, 1.0 - i * 0.24, 7), ink(c, { glow: 1, rim: 0xfff4c0 }), {
        out: i === 0,
        sh: false,
      });
      m.geometry.translate(0, 0.5 - i * 0.12, 0);
      m.position.set(0, 0.14, i * 0.08);
      this.g.add(m);
      return m;
    });
    this.ring = new THREE.Mesh(
      QUAD,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { r: { value: g.r }, k: { value: 0 }, on: { value: 0 }, uT: G.uT },
        vertexShader: `varying vec2 v;uniform float r;void main(){v=position.xz*r*1.06;gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,0.,v.y,1.);}`,
        fragmentShader: `varying vec2 v;uniform float r,k,on,uT;void main(){float d=length(v);if(d>r*1.04)discard;float a=fract(atan(v.x,-v.y)*.159155+1.);float b=step(r-.24,d),o=step(r-.02,d)+step(d,r-.22)*b;float lit=step(a,k);vec3 c=mix(vec3(.11,.05,.17),vec3(1.,.77,.0),lit);float al=b;if(b<.5){float s=step(.5,fract(d*1.4-uT*.8));c=vec3(1.,.86,.45);al=on*(.16+.1*s);}if(o>.5&&b>.5){c=vec3(.11,.05,.17);}gl_FragColor=vec4(c,al);}`,
      }),
    );
    this.ring.position.y = 0.02;
    this.ring.renderOrder = 1.5;
    this.ring.frustumCulled = false;
    this.g.add(this.ring);
    this.k = 0.25;
  }
  update(g, t, dt, fx) {
    const u = this.ring.material.uniforms,
      v = g.v / g.need;
    u.k.value = v;
    u.on.value = g.in ? 1 : 0;
    this.k += ((0.35 + v * 1.1) * (g.in ? 1 : 0.6) - this.k) * Math.min(1, dt * 5);
    this.fl.forEach((m, i) => {
      m.scale.set(this.k * (1 + 0.1 * sin(t * 13 + i * 2)), this.k * (1 + 0.22 * sin(t * 17 + i * 1.7)), this.k);
      m.rotation.y = t * (1 + i);
    });
    this.ring.visible = !g.done;
    if (Math.random() < 0.3 + v * 0.4)
      fx.p(
        this.g.position.x + (Math.random() - 0.5) * 0.4,
        0.5 + this.k,
        this.g.position.z,
        0,
        2.4,
        0,
        Math.random() < 0.5 ? 0xffc400 : 0xff5a2f,
        0.09,
        0.7,
        -1,
      );
  }
  dispose() {
    this.scene.remove(this.g);
    this.g.traverse((o) => o.geometry && o.geometry !== QUAD && o.geometry.dispose());
  }
}
