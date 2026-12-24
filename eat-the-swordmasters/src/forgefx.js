// What fusions, forks, small things and learned moves look and sound like in a fight. The rules are in forge.js.
// Nothing here is gold or red on the ground: those two belong to blows that are coming for you.
import * as THREE from 'three';
import { ink, part, ball, lathe, bladeGeo, V, TAU, damp } from './gfx.js';
import { MAST } from './forge.js';
const { sin, cos, PI, random } = Math;
let H = null, // { scene, fx, play, cam, you, float, sh, banner }
  M = null;
const mats = () =>
  M ||
  (M = {
    pink: ink(0xff9ad0, { shade: 0xa8206e, gloss: 0.93 }),
    big: ink(0xb07bff, { shade: 0x4a2a9a, gloss: 0.93 }),
    eye: ink(0x1c0a26, { glow: 1 }),
    steel: ink(0xf2fdff, { shade: 0x9fd4ff, glow: 0.55 }),
    coral: ink(0xff8a6b, { shade: 0xb0405a, gloss: 0.95 }),
    kelp: ink(0x3fbf7a, { shade: 0x1a6a55 }),
    husk: ink(0xcbb0ff, { shade: 0x7a4fd0, glow: 0.25 }),
    bell: ink(0xffc27a, { shade: 0xa8483c, gloss: 0.9 }),
    shell: ink(0x9fdcff, { shade: 0x3a7fc0, glow: 0.4 }),
    dark: new THREE.MeshBasicMaterial({ color: 0x2a1a5a, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }),
    swirl: new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uT: { value: 0 }, uA: { value: 1 } },
      vertexShader: `varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float uT,uA;void main(){float r=length(v);if(r>1.)discard;float a=atan(v.x,v.y),s=fract((a*3.+log(r+.05)*6.)/6.2832+uT*1.6);float k=step(.62,s);vec3 c=mix(vec3(.08,.2,.45),vec3(.62,.88,1.),k);gl_FragColor=vec4(c,(k>.5?.7:.22)*uA*smoothstep(1.,.93,r));}`,
    }),
  });
const DISC = new THREE.CircleGeometry(1, 30).rotateX(-PI / 2);
const pal = () => {
  // one small thing: a drop with two eyes and a tail
  const g = new THREE.Group(),
    m = mats();
  const b = part(ball(0.26, 14, 10), m.pink, { p: [0, 0.3, 0], s: [1, 1.1, 1] });
  g.add(b, part(new THREE.ConeGeometry(0.13, 0.42, 7), m.pink, { p: [0, 0.27, -0.27], r: [-PI / 2 - 0.3, 0, 0] }));
  [-1, 1].forEach((s) => g.add(part(ball(0.065, 8, 6), m.eye, { p: [0.1 * s, 0.37, 0.21], out: false, sh: false })));
  const sw = part(bladeGeo(0.62, 0.07, 0.15), m.steel, { p: [0.3, 0.3, 0.08], r: [1.1, 0, 0], sh: false });
  g.add(sw);
  g.userData = { sw, b };
  return g;
};
const brute = () => {
  const g = new THREE.Group(),
    m = mats();
  [
    [0, 0.62, 0, 0.6],
    [0, 1.4, 0.05, 0.46],
    [0, 2.02, 0.08, 0.33],
  ].forEach(([x, y, z, r], i) => {
    g.add(part(ball(r, 18, 12), i % 2 ? m.pink : m.big, { p: [x, y, z] }));
    [-1, 1].forEach((s) => g.add(part(ball(r * 0.2, 8, 6), m.eye, { p: [r * 0.38 * s, y + r * 0.2, z + r * 0.86], out: false, sh: false }))); // prettier-ignore
  });
  [-1, 1].forEach((s) =>
    g.add(part(new THREE.ConeGeometry(0.16, 0.8, 7), m.big, { p: [0.68 * s, 0.9, 0.2], r: [0.9, 0, 0.7 * s] })),
  );
  g.userData = {};
  return g;
};
const husk = () => {
  const g = new THREE.Group(),
    m = mats().husk;
  g.add(part(ball(0.5, 16, 10), m, { p: [0, 1.15, -0.12], s: [0.9, 1.15, 1] }));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.6;
    g.add(part(new THREE.ConeGeometry(0.15, 1.05, 6), m, { p: [sin(a) * 0.42, 0.48, cos(a) * 0.42], r: [cos(a) * -0.5 + PI, 0, sin(a) * 0.5], sh: false })); // prettier-ignore
  }
  return g;
};
const bell = (r = 1) =>
  part(lathe([[0, 1.5], [0.35, 1.45], [0.55, 1.0], [0.62, 0.45], [0.86, 0.06], [0.8, 0], [0.7, 0.06], [0, 0.1]].map((p) => [p[0] * r, p[1] * r]), 20), mats().bell, {}); // prettier-ignore
const coral = () => {
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU,
      h = 0.9 + (i % 3) * 0.35;
    g.add(part(new THREE.CylinderGeometry(0.07, 0.17, h, 6), mats().coral, { p: [sin(a) * 1.05, h / 2 - 0.05, cos(a) * 1.05], r: [cos(a) * -0.25, 0, sin(a) * 0.25], sh: false })); // prettier-ignore
    g.add(part(ball(0.17, 8, 6), mats().coral, { p: [sin(a) * 0.93, h, cos(a) * 0.93], sh: false }));
  }
  return g;
};
const spike = () => part(new THREE.ConeGeometry(0.17, 1, 5).translate(0, 0.5, 0), mats().kelp, { sh: false });
const shell = () => part(new THREE.ConeGeometry(0.15, 0.42, 7), mats().shell, { sh: false });

// a handful of each thing, reused: nothing is built in the middle of a fight after the first time
class Pool {
  constructor(make) {
    this.make = make;
    this.L = [];
    this.n = 0;
  }
  start() {
    this.n = 0;
  }
  get() {
    let o = this.L[this.n];
    if (!o) {
      o = this.make();
      o.traverse((q) => (q.frustumCulled = false));
      this.L.push(o);
    }
    if (o.parent !== H.scene) H.scene.add(o); // it may have been lent (menularderyard.js)
    this.n++;
    o.visible = true;
    return o;
  }
  end() {
    for (let i = this.n; i < this.L.length; i++) this.L[i].visible = false;
  }
}
const P = {
  pal: new Pool(pal),
  brute: new Pool(brute),
  husk: new Pool(husk),
  bell: new Pool(() => bell()),
  coral: new Pool(coral),
  spike: new Pool(spike),
  shell: new Pool(shell),
  eddy: new Pool(() => {
    const m = new THREE.Mesh(DISC, mats().swirl);
    m.renderOrder = 1;
    return m;
  }),
  root: new Pool(() => {
    const g = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(DISC, mats().dark),
        a = (i / 7) * TAU;
      m.scale.set(0.1, 1, 0.5 + (i % 3) * 0.12);
      m.position.set(sin(a) * 0.75, 0.02, cos(a) * 0.75);
      m.rotation.y = a;
      m.renderOrder = 0.6;
      g.add(m);
    }
    return g;
  }),
  blade: new Pool(() => part(bladeGeo(1.3, 0.14, 0.34), ink(0xffd3ea, { shade: 0xa08ad8, glow: 0.5 }), {})),
};
// rings of yours lie under the marks, so a blow that is coming is never hidden by one you have just struck
const under = (...a) => {
  const m = H.fx.ring(...a);
  m.renderOrder = 1.5;
  return m;
};
let spikes = [],
  coralT = 0,
  rootT = 0,
  coralUp = false,
  ghost = null;
// says who had it before, so that it can be given back
export function mount(h) {
  const was = H;
  H = h;
  return was;
}
export function wipe() {
  spikes = [];
  coralT = rootT = 0;
  for (const k in P) (P[k].start(), P[k].end());
}
// every shape once, out of sight, so no shader is compiled mid-fight
export function warmed(g) {
  mats();
  g.add(pal(), brute(), husk(), bell(), coral(), spike(), shell(), new THREE.Mesh(DISC, M.swirl), new THREE.Mesh(DISC, M.dark));
}
const up = (x, z, r, n, T = 0.45) => {
  for (let i = 0; i < n; i++) {
    const a = random() * TAU,
      q = Math.sqrt(random()) * r;
    spikes.push({ x: x + sin(a) * q, z: z + cos(a) * q, h: 1.1 + random() * 0.9, t: -i * 0.012, T, r: (random() - 0.5) * 0.5 });
  }
};
export function event(v, S) {
  const fx = H.fx,
    p = S.p,
    e = v.e,
    puff = (x, z, c, n = 14, o) => fx.burst(x, 0.8, z, n, 0, TAU, 7, c, { s: 0.13, up: 4, ...o }),
    star = (x, z, r, c, y = 1.3) => fx.star(x, y, z, r, c, 0, 0.7, H.cam),
    atBlade = (c, r) => {
      const s = H.you().sword.position;
      star(s.x, s.z, r, c, 1.5);
    };
  switch (v.k) {
    case 'hatch':
      puff(v.x, v.z, 0xff9ad0, 10);
      H.play('step');
      break;
    case 'pile':
      puff(v.x, v.z, 0xb07bff, 26);
      under(v.x, v.z, 0.3, 2.6, 0.5, 0xffffff, 0.4);
      H.play('gong');
      H.float('something bigger', v.x, v.z, 'good');
      break;
    case 'snap':
      if (v.sword) fx.slash(v.x, 0.55, v.z, v.a, 1.0, 2.2, 1, 0xff9ad0, { w: 0.5, T: 0.18, tilt: 0.1 });
      else
        fx.burst(v.x + sin(v.a) * 0.5, 0.6, v.z + cos(v.a) * 0.5, v.big ? 8 : 3, v.a, 1.2, 6, 0xff9ad0, {
          s: v.big ? 0.13 : 0.08,
        });
      break;
    case 'coral':
      coralUp = !!v.up;
      if (v.up) H.play('charge');
      else {
        puff(p.x, p.z, 0xff8a6b, 34, { up: 6, s: 0.18 });
        under(p.x, p.z, 0.5, 3.4, 0.4, 0xffb596, 0.6);
        H.play('break');
        H.sh(0.45);
        H.float('it breaks on you', p.x, p.z, 'good');
      }
      break;
    case 'loose':
      H.play('shot');
      under(p.x, p.z, 1.4, 2.2, 0.25, 0x9fdcff, 0.2);
      break;
    case 'answer':
      fx.pierce(p.x, 1, p.z, p.a, Math.max(1.5, Math.hypot(e.x - p.x, e.z - p.z)), 0xffe45c, 0.22, 0.22);
      H.play('dash');
      break;
    case 'foregone':
      fx.slash(v.x, 1.1, v.z, v.a + PI, 1.9, 3, 1, 0xffffff, { w: 1, T: 0.3 });
      fx.slash(v.x, 1.1, v.z, v.a, 1.9, 3, -1, 0x7de3ff, { w: 0.6, T: 0.4 });
      H.play('heavy');
      break;
    case 'wordup':
      atBlade(0xffe45c, 1);
      H.play('charge');
      break;
    case 'lastword':
      fx.pierce(p.x, 1.1, p.z, v.a, Math.hypot(v.x - p.x, v.z - p.z), 0xffe45c, 0.4, 0.3);
      fx.slash(v.x, 1.2, v.z, v.a + 0.8, 2, 2.6, 1, 0xffffff, { w: 1.1, T: 0.34 });
      H.sh(0.4);
      break;
    case 'redletter':
      star(v.x, v.z, 1.8, 0xffffff);
      under(v.x, v.z, 0.4, 3.2, 0.4, 0xff9ad0, 0.5);
      H.float('returned to sender', v.x, v.z, 'good');
      break;
    case 'nowhere':
      puff(v.x, v.z, 0x5b2a9d, 26);
      H.play('dash');
      break;
    case 'found':
      star(e.x, e.z, 1.9, 0xc9a0ff);
      under(e.x, e.z, 0.3, 2.4, 0.35, 0xc9a0ff, 0.5);
      H.play('heavy');
      H.sh(0.4);
      break;
    case 'eddy':
      H.play('slip');
      break;
    case 'crack':
      under(v.x, v.z, 0.5, 4.8, 0.45, 0xffe6c2, 0.7);
      for (let i = 0; i < 5; i++) fx.pierce(v.x, 0.3, v.z, (i / 5) * TAU + random(), 4.2, 0xffd6a0, 0.24, 0.35);
      H.sh(0.5);
      break;
    case 'blot':
      under(v.x, v.z, 0.2, 1.7, 0.35, 0x9a5bff, 0.5);
      puff(v.x, v.z, 0x3b1a78, 9, { spl: 1, up: 6 });
      H.play('boom');
      break;
    case 'skin':
      fx.slash(v.x, 1, v.z, v.a, 2.1, 2.4, 1, 0xc9a0ff, { w: 0.7, T: 0.24 });
      break;
    case 'chorus':
      under(v.x, v.z, 0.3, 2.2, 0.35, 0xff9ad0, 0.3);
      puff(v.x, v.z, 0xff9ad0, 10);
      H.play('tech', { id: v.id });
      break;
    case 'mine':
      mine(v, fx, puff);
      break;
    case 'spite':
      under(v.x, v.z, 0.4, 3.5, 0.32, 0xff5fa8, 0.7);
      puff(v.x, v.z, 0x7a3bd0, 26, { spl: 1, up: 6 });
      H.play('boom');
      break;
    case 'crust':
      fx.burst(p.x + sin(v.a) * 0.8, 1, p.z + cos(v.a) * 0.8, 12, v.a, 1.6, 9, 0xfff4dc, { s: 0.12 });
      break;
    case 'eldest':
      under(v.x, v.z, 0.3, 2.2, 0.35, 0xb07bff, 0.6);
      H.play('block');
      H.float('not that one', v.x, v.z, 'good');
      break;
    case 'jar':
      under(v.x, v.z, 0.4, 5, 0.45, 0x7de3ff, 0.9);
      H.play('gong');
      H.sh(0.4);
      break;
    case 'knell':
      under(v.x, v.z, 0.4, 5, 0.5, 0x7de3ff, 0.4);
      H.play('gong');
      break;
    case 'tug':
      {
        const a = Math.atan2(v.b.x - v.a.x, v.b.z - v.a.z);
        fx.pierce(v.a.x, 1, v.a.z, a, Math.hypot(v.b.x - v.a.x, v.b.z - v.a.z), 0xff7fb4, 0.1, 0.2);
      }
      break;
    case 'move': {
      const m = Object.values(MAST).flatMap((q) => q.moves).find((q) => q.id === v.m); // prettier-ignore
      if (m) H.float(m.name.toLowerCase(), p.x, p.z, 'good');
      if (v.m === 'cross' || v.m === 'patience') H.sh(0.2);
      break;
    }
    case 'ebb':
      atBlade(0x7de3ff, 0.75);
      H.play('step');
      break;
    case 'flood':
      under(p.x, p.z, 0.6, 3.4, 0.4, 0x7de3ff, 0.5);
      H.play('slip');
      break;
    case 'drawn':
      atBlade(0xffffff, 1);
      H.play('charge');
      break;
    case 'length':
      if (v.all) H.sh(0.5);
      H.play(v.up ? 'block' : v.all ? 'boom' : 'break');
      if (v.up) atBlade(0xffffff, 0.5 + v.n * 0.12);
      break;
    case 'breath':
      H.play('boom');
      break;
    case 'called':
    case 'home':
      H.play(v.k === 'home' ? 'ward' : 'dash');
      break;
    case 'gather':
      under(p.x, p.z, 1.9, 1.3, 0.25, 0x9fdcff, 0.12);
      break;
  }
}
function mine(v, fx, puff) {
  const s = v.shape,
    ring = (c, w = 0.6) => under(v.x, v.z, 0.3, s.r * 1.05, 0.36, c, w);
  switch (v.what) {
    case 'note':
      ring([0x7de3ff, 0xb8f1ff, 0xffffff][v.i || 0], 0.45);
      H.play('ward');
      break;
    case 'kelp':
      up(v.x, v.z, 0.7, 6);
      puff(v.x, v.z, 0x3fbf7a, 6);
      break;
    case 'reeds':
      up(v.x, v.z, 1.1, 7);
      break;
    case 'ghostreed':
      fx.pierce(v.x, 1, v.z, s.a0, s.len, 0xff9ad0, 0.9, 0.3);
      H.play('swing', { n: 2 });
      break;
    case 'quake':
      ring(0xc9a0ff, 0.7);
      puff(v.x, v.z, 0xfff4dc, 20, { up: 7 });
      H.play('boom');
      H.sh(0.45);
      break;
    case 'dust':
    case 'fling':
      ring(0xffecd2);
      puff(v.x, v.z, 0xffecd2, 26);
      H.play('boom');
      break;
    case 'lid':
      ring(0xffffff, 0.9);
      puff(v.x, v.z, 0xffffff, 40, { up: 9, s: 0.2 });
      H.play('boom');
      H.sh(0.5);
      break;
    case 'lantern':
    case 'flambe':
      ring(0x7de3ff, 0.8);
      puff(v.x, v.z, 0xffd23d, v.what === 'lantern' ? 44 : 20, { up: 8, s: 0.18 });
      H.play('boom');
      H.sh(v.what === 'lantern' ? 0.6 : 0.25);
      break;
    case 'dropped':
      ring(0xff7fb4, 0.6);
      puff(v.x, v.z, 0xff7fb4, 22, { up: 7 });
      H.play('boom');
      H.sh(0.5);
      break;
  }
}
// which own shot is which. Yellow is for the ones coming at you, so none of these are
export const kindOf = (s) => (s.great ? 'G' : s.kid ? 'K' : s.knife ? 'N' : s.shell ? 'S' : null);
export function shotMesh(k) {
  mats();
  if (k === 'K') return pal();
  const g = new THREE.Group();
  if (k === 'N') g.add(part(bladeGeo(0.95, 0.11, 0), M.steel, { p: [0, 0, -0.45], r: [PI / 2, 0, 0] }));
  if (k === 'S') g.add(part(new THREE.ConeGeometry(0.2, 0.62, 7), M.shell, { r: [PI / 2, 0, 0] }));
  if (k === 'G') {
    g.add(part(ball(0.72, 20, 14), M.shell, {}));
    g.add(part(ball(0.3, 12, 8), M.eye, { p: [0, 0.62, 0], out: false, sh: false }));
  }
  return g;
}
let was = 0;
export function draw(dt, S, clock, on) {
  if (!H) return;
  const p = S.p,
    fx = H.fx,
    you = H.you();
  for (const k in P) P[k].start();
  if (on) {
    for (const q of S.pals) {
      const o = (q.big ? P.brute : P.pal).get(),
        n = q.snap / 0.22,
        born = Math.min(1, q.t * 3.5),
        old = q.life - q.t < 1 ? Math.max(0.01, q.life - q.t) : 1;
      o.position.set(q.x + sin(q.a) * n * 0.35, (q.on ? 0.9 : 0) + Math.abs(sin(clock * 9 + q.id)) * 0.13 + n * 0.2, q.z + cos(q.a) * n * 0.35); // prettier-ignore
      o.rotation.y = damp(o.rotation.y, o.rotation.y + Math.atan2(sin(q.a - o.rotation.y), cos(q.a - o.rotation.y)), 16, dt);
      o.scale.setScalar((q.big ? 1 : 1.15) * born * old);
      if (o.userData.sw) {
        o.userData.sw.visible = !!p.fus.litter;
        o.userData.sw.rotation.y = -1.4 + n * 2.6;
      }
    }
    if (p.fus.skins)
      for (const h of S.husks) {
        const o = P.husk.get();
        o.position.set(h.x, 0, h.z);
        o.rotation.y = h.a;
        o.scale.setScalar(Math.min(1, 0.5 + h.t * 4) * (1 + 0.03 * sin(clock * 6 + h.x)));
      }
    for (const b of S.bells) {
      const o = P.bell.get();
      o.position.set(b.x, 0.3, b.z);
      o.rotation.z = sin(b.t * 16) * 0.22 * Math.max(0, 1 - b.t * 1.4);
      o.scale.setScalar(1);
    }
    if (p.jar > 0) {
      // it is over you, and you can still see out: three hoops and a cap
      const a = clock * 1.5;
      for (let i = 0; i < 3; i++)
        fx.p(
          p.x + sin(a + i * 2.1) * 1.05,
          0.3 + ((clock * 1.4 + i * 0.5) % 1.7),
          p.z + cos(a + i * 2.1) * 1.05,
          0,
          0.4,
          0,
          0xffc27a,
          0.13,
          0.4,
          0,
        );
      const o = P.bell.get();
      o.position.set(p.x, 2.35 + 0.05 * sin(clock * 3), p.z);
      o.rotation.z = 0;
      o.scale.setScalar(0.42);
    }
    for (const q of S.eddies) {
      const o = P.eddy.get(),
        u = Math.min(1, q.t * 4, (q.T - q.t) * 3);
      o.position.set(q.x, 0.022, q.z);
      o.scale.set(q.r * u, 1, q.r * u);
      if (random() < 0.4) {
        const a = random() * TAU;
        fx.p(q.x + sin(a) * q.r * 0.8, 0.2, q.z + cos(a) * q.r * 0.8, -sin(a) * 4 + cos(a) * 4, 1, -cos(a) * 4 - sin(a) * 4, 0x9fe0ff, 0.1, 0.4, 0); // prettier-ignore
      }
    }
    mats().swirl.uniforms.uT.value = clock;
    const n = p.orbit + p.breath;
    for (let i = 0; i < n; i++) {
      const o = P.shell.get(),
        a = clock * 2.6 + (i / n) * TAU;
      o.position.set(p.x + sin(a) * 1.4, 1 + 0.12 * sin(clock * 5 + i * 2), p.z + cos(a) * 1.4);
      o.rotation.set(PI / 2, 0, -a - PI / 2, 'YXZ');
      o.scale.setScalar(1);
    }
    if (S.away) {
      const o = P.blade.get(),
        A = S.away;
      o.position.set(A.x, A.st === 'stuck' ? 2.35 : 1, A.z); // hilt up, over whoever it is in
      if (A.st === 'stuck') o.rotation.set(PI - 0.35, A.a, 0, 'YXZ');
      else o.rotation.set(PI / 2, clock * 26, 0, 'YXZ');
    }
    if (you.bl === 'pair' && you.sword2) you.sword2.visible = !S.away;
    coralT = damp(coralT, p.coral ? 1 : 0, p.coral ? 12 : 40, dt);
    if (coralT > 0.05) {
      const o = P.coral.get();
      o.position.set(p.x, (coralT - 1) * 1.3, p.z);
      o.rotation.y = 0.4;
    }
    rootT = damp(rootT, p.rooted ? 1 : 0, 14, dt);
    if (rootT > 0.05) {
      const o = P.root.get();
      o.position.set(p.x, 0, p.z);
      o.scale.set(rootT * 1.35, 1, rootT * 1.35);
    }
    for (const f of S.fires)
      if (random() < 0.55) {
        const a = random() * TAU,
          r = Math.sqrt(random()) * f.r;
        fx.p(f.x + sin(a) * r, 0.1, f.z + cos(a) * r, 0, 2.6, 0, random() < 0.5 ? 0xff7a3c : 0xffd23d, 0.2, 0.45, -1);
      }
    for (const e of S.enemies)
      if (e.burn > 0 && e.st !== 'dead' && random() < 0.35)
        fx.p(e.x + (random() - 0.5) * e.r * 1.6, 0.6 + random(), e.z + (random() - 0.5) * e.r * 1.6, 0, 2.4, 0, random() < 0.5 ? 0xff7a3c : 0xffd23d, 0.17, 0.4, -1); // prettier-ignore
    if (p.candle > 0)
      for (let i = 0; i < 5; i++) {
        const a = clock * 2.4 + (i / 5) * TAU;
        fx.p(p.x + sin(a) * 2.1, 1, p.z + cos(a) * 2.1, 0, 1, 0, i % 2 ? 0x7de3ff : 0xffffff, 0.24, 0.2, 0);
      }
    if (p.st === 'atk' && p.c.breath && p.t > p.c.pre && p.t < p.c.pre + p.c.act)
      for (let i = 0; i < 7; i++) {
        const a = p.a + (random() - 0.5) * p.c.a * 0.9,
          v = 8 + random() * 7;
        fx.p(
          p.x + sin(p.a) * 0.9,
          0.9 + random() * 0.4,
          p.z + cos(p.a) * 0.9,
          sin(a) * v,
          random() * 2,
          cos(a) * v,
          [0xffd23d, 0xff7a3c, 0xffffff, 0xff4a2f][i % 4],
          0.36,
          0.3 + random() * 0.12,
          0,
        );
      }
    if (p.frenzy > 0 && random() < 0.6)
      fx.p(p.x + (random() - 0.5) * 1.2, 0.6 + random(), p.z + (random() - 0.5) * 1.2, 0, 2.4, 0, 0xff3f6b, 0.16, 0.5, -1);
    // where they think you are
    was = p.gone > 0 ? was + dt : 0;
    if (p.gone > 0.03 && p.ghost) {
      ghost = P.husk.get();
      ghost.position.set(p.ghost.x, 0, p.ghost.z);
      ghost.rotation.y = p.ghost.a;
      ghost.scale.setScalar(1.05);
      if (random() < 0.5) fx.p(p.x + random() - 0.5, 0.2, p.z + random() - 0.5, 0, 1.5, 0, 0xc9a0ff, 0.13, 0.4, 0);
    }
    if (you.bl === 'stub') you.sword.scale.setScalar(damp(you.sword.scale.y, 0.45 + 0.3 * p.len, 14, dt));
    if (p.orbit || p.breath || p.table > 0 || p.word) {
      const s = you.sword;
      if ((p.table > 0 || p.word) && random() < 0.35) {
        const t = V(0, 1.2, 0).applyQuaternion(s.quaternion).add(s.position);
        fx.p(t.x, t.y, t.z, 0, 0.6, 0, p.word ? 0xffe45c : 0xffffff, 0.12, 0.3, 0);
      }
    }
  }
  for (const s of spikes) {
    s.t += dt;
    if (s.t < 0) continue;
    const o = P.spike.get(),
      u = s.t / s.T;
    o.position.set(s.x, 0, s.z);
    o.rotation.set(s.r, s.x, s.r);
    o.scale.set(1, Math.max(0.01, s.h * Math.min(1, u * 6) * (u > 0.7 ? (1 - u) / 0.3 : 1)), 1);
  }
  spikes = spikes.filter((s) => s.t < s.T);
  for (const k in P) P[k].end();
}
