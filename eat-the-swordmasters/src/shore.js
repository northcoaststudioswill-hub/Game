// The shore: one small island where the people you spared live. Everything it needs is in this file and shoretalk.js;
// main.js only tells it when to appear, gives it input, and is told when you walk up the stair.
import { nameOf as upName } from './upper.js';
import * as Plots from './firstplots.js';
import { WIDE as FIVE, LENGTH, standing } from './wideblades.js';
import * as THREE from 'three';
import { C, V, G, ink, part, Strands, lathe, ball, bladeGeo, merge, clamp, damp, lerp, TAU } from './gfx.js';
import { RIGS, echoRig, INKCOL } from './rigs.js';
import { MASTERS, ENEMIES, BLADES, DIFFS, FLOORS } from './data.js';
import { arm, tell, mastery } from './forge.js';
import { AIRS } from './world.js';
import * as T from './shoretalk.js';
import { batch, unbatch } from './batch.js';
import { pace, sound, hush } from './babble.js';
const { sin, cos, PI, hypot, atan2, max, min, abs } = Math;
const $ = (id) => document.getElementById(id);
const DT = 1 / 60,
  _v = V();

// three kinds of light, one per day, in turn
const LIGHT = [
  {
    sky: 0xffc199, sky2: 0xff9a80, sea: 0x23809a, sea2: 0x1b6a86, wave: 0xffdca6, shal: 0x57bcae, sand: 0xffeac4, line: 0xf4ca92,
    wet: 0xdf9f78, foam: 0xfff6e2, sun: 0xff4f36, sh: 0x6a2a50, out: 0x1b0d2b, dark: 0x0f5a66, wood: 0xb8643e,
  },
  {
    sky: 0xd3f5dd, sky2: 0x9fe8dc, sea: 0x1ba09f, sea2: 0x14888e, wave: 0xd2ffe9, shal: 0x74dfc6, sand: 0xfff2cf, line: 0xf5d49c,
    wet: 0xe6ae80, foam: 0xffffff, sun: 0xffc12e, sh: 0x5a2a4a, out: 0x1b0d2b, dark: 0x0f6d6d, wood: 0xb8643e,
  },
  {
    sky: 0x8a78f0, sky2: 0x5846c4, sea: 0x342fa0, sea2: 0x292488, wave: 0xb3a6ff, shal: 0x6470dc, sand: 0xe0d6ff, line: 0xbcaaf2,
    wet: 0x9883da, foam: 0xf6f1ff, sun: 0xfff4dc, sh: 0x2a1670, out: 0x140a33, dark: 0x2a1c80, wood: 0x9a5a72, night: true,
  },
]; // prettier-ignore

export { LAY } from './firstplots.js'; // where everything is, and how to ask for a place
export const SIZE = { abbot: 0.72, cook: 0.74, reed: 0.82, first: 0.82, lamp: 0.84, thread: 0.84, puppet: 0.78 };
// how high to hang a word above each of them, before scaling
export const TALL = { reed: 4.5, abbot: 3.1, cook: 3.7, thread: 3.5, puppet: 3.0, lamp: 4.2, first: 3.3 };
export const WIDE = { abbot: 1.5, cook: 1.3, toad: 1.9, moth: 1.2, first: 1.1 };
const HOT = { reed: 0xff3b2f, thread2: 0x1b0d2b, puppet2: 0x2b1f6e };

export class Actor {
  constructor(k, grp, x, z, a, rig, size) {
    this.k = k;
    this.S = size ?? SIZE[k] ?? 0.8;
    this.w = new THREE.Group();
    this.w.scale.setScalar(this.S);
    grp.add(this.w);
    this.rig = rig ? rig(this.w) : RIGS[k](this.w);
    this.q = this.rig.q || this.rig;
    this.home = { x, z, a };
    Object.assign(this, { x, z, a, y: 0, look: null, t: Math.random() * 9 });
    this.o = { k, st: 'idle', t: 0, spawnT: 0, flash: 0, d: ENEMIES[k] || MASTERS[k] || {}, r: 0.7, master: 1, atk: null, y: 0 };
    // at home they carry nothing, so the arms go wherever the person does
    this.arm = null;
    const h0 = this.q.hold;
    if (h0)
      this.q.hold = (s, h, d, dt, e) =>
        this.arm ? h0.call(this.q, s, this.arm[0], this.arm[1], dt, 9) : h0.call(this.q, s, h, d, dt, e);
    [this.q.sword, this.q.sword2, this.q.s2].forEach((s) => s && s.isObject3D && this.disarm(s));
  }
  disarm(s) {
    s.children.forEach((c) => (c.visible = false));
  }
  top() {
    return (TALL[this.k] || 3.2) * this.S + this.y;
  }
  update(dt) {
    const o = this.o,
      s = this.S;
    this.t += dt;
    o.t += dt;
    o.x = this.x / s;
    o.z = this.z / s;
    o.y = this.y / s;
    const a = this.look ?? this.a;
    const d = atan2(sin(a - (this.fa ?? a)), cos(a - (this.fa ?? a)));
    this.fa = (this.fa ?? a) + d * (1 - Math.exp(-5 * dt));
    o.a = this.fa;
    this.rig.update(o, dt, 0.34);
  }
}

export class Shore {
  constructor(d) {
    this.still0 = () => document.body.dataset.still === '1';
    Object.assign(this, d); // scene, cam, fx, audio, input, store, led, setLed, show, panel, sim, you, up, opt, setDiff, larder, clockwork
    this.on = false;
    this.low = 0;
    this.tag = $('sh-chip');
    this.marks = $('sh-marks');
    this.cp = V();
    this.cl = V();
    this.lean = 0;
    addEventListener('pointerdown', (e) => {
      if (!this.on || this.panel()) return;
      if (['c', 'pad', 'touch'].includes(e.target.id))
        this.press = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
    });
    addEventListener('pointerup', (e) => {
      const q = this.press;
      this.press = null;
      if (!q || q.id !== e.pointerId || !this.on || this.panel()) return;
      if (e.timeStamp - q.t < 320 && hypot(e.clientX - q.x, e.clientY - q.y) < 12) this.tap = [e.clientX, e.clientY];
    });
    $('talk').addEventListener('click', (e) => {
      if (!e.target.closest('#talk-o')) this.next();
    });
  }
  // ------------------------------------------------------------ coming and going
  get S() {
    return this.st || (this.st = { ...T.blank(), ...(this.store.get().shore || {}) });
  }
  save() {
    this.store.set({ shore: this.S });
  }
  ctx() {
    const s = this.store.get();
    return T.context(this.S, this.led(), {
      ends: s.ends || {},
      blade: this.led().blade,
      more: this.kept && this.kept.voices(),
      air: this.air0 && this.air0(this),
    });
  }
  note(k, eat) {
    const ch = T.note(this.S, this.led(), k, eat);
    this.save();
    return ch;
  }
  began() {
    T.began(this.S);
    this.save();
  }
  takeGift(p) {
    const g = T.applyGift(p, this.S.gift);
    this.S.gift = null;
    this.save();
    return g;
  }
  enter(o = {}) {
    T.arrive(this.S, o);
    this.save();
    this.on = true;
    this.from = o.from;
    this.keep = [G.uFog.value.clone(), G.uShCol.value.clone(), G.uOut.value.clone(), this.scene.background];
    document.body.dataset.place = 'shore';
    this.coming = o.from || 'left';
    this.build();
    this.coming = null;
    const p = this.sim().p,
      L = this.L;
    [p.x, p.z] = o.from === 'new' ? [0, L.stair[1] + 5.6] : L.come;
    this.landed(o.from !== 'new');
    p.a = PI;
    this.last = null;
    this.goal = null;
    this.hold = 0;
    this.say0 = null;
    this.lean = 0;
    this.swings = 0;
    const c = this.c,
      nu = c.home.filter((k) => !(this.S.said[k] || {}).s?.length);
    $('sh-t').textContent = T.placeName(c);
    this.newcomer = nu.length > 0;
    $('sh-s').textContent = nu.length
      ? T.talkOf(nu[0]).here
      : this.kept && !(this.story && this.story.slip) // once there is writing in the sand, that is the one line there is
        ? this.kept.hint()
        : '';
    $('sh-name').className = 'on';
    this.nameT = 4;
    this.giftUI();
  }
  exit() {
    if (!this.on) return;
    this.on = false;
    hush();
    this.tear();
    [G.uFog.value, G.uShCol.value, G.uOut.value].forEach((v, i) => v.copy(this.keep[i]));
    this.scene.background = this.keep[3];
    G.uMid.value.set(0, 0);
    delete document.body.dataset.place;
    this.tag.className = '';
    $('t-atk').textContent = 'Cut';
    this.low = 0;
  }
  tear() {
    if (!this.g) return;
    this.actors.forEach((a) => a.rig.dispose());
    unbatch(this);
    this.scene.remove(this.g);
    this.g.traverse((o) => {
      if (o.geometry && !o.geometry.keep) o.geometry.dispose();
      if (o.material && o.material.map) o.material.map.dispose();
      if (o === this.sea) o.material.dispose(); // its picture is drawn to the size of the island, so it is of no use to the next one
    });
    this.g = null;
    this.marks.replaceChildren();
  }
  // ------------------------------------------------------------ building it
  build() {
    this.tear();
    const c = (this.c = this.ctx()),
      tall = this.cam.aspect < 0.95,
      shape = tall ? 'tall' : 'wide',
      L = (this.L = Plots.lay(shape, this.folk(c))),
      P = (this.P = this.sky ? this.sky(LIGHT, this) : LIGHT[(this.S.day - 1) % 3]), // live*.js knows what hour it is
      g = (this.g = new THREE.Group());
    this.tall = tall;
    this.taken = [];
    this.free = [];
    this.ways = Plots.paths(L, shape, new Set(['foot', 'fire', 'school', 'front', ...this.folk(c).map(Plots.quarterOf)]));
    this.scene.add(g);
    batch(this);
    G.uFog.value.set(P.sky);
    G.uShCol.value.set(P.sh);
    G.uOut.value.set(P.out);
    this.scene.background = C(P.sky2);
    this.actors = [];
    this.things = [];
    this.solid = [];
    this.trace = [];
    this.run = [];
    this.still = [];
    const M = (this.M = {
      wood: ink(P.wood),
      dark: ink(P.dark),
      red: ink(0xff3b2f, { shade: 0x9a1440 }),
      gold: ink(0xffc93d, { shade: 0xb5602b, gloss: 0.94 }),
      cream: ink(0xfff1d8, { shade: 0xc9a0b8 }),
      stone: ink(0xf7a59b, { shade: 0x9d3b6e }),
      ink: ink(0x2a1330),
      blue: ink(0x3b57b0, { shade: 0x1d2a6b, gloss: 0.94 }),
      pink: ink(0xff7fb4, { shade: 0xa8205e }),
      teal: ink(0x23c7c0, { shade: 0x136a92 }),
      glow: ink(0xffd23d, { glow: 1, rim: 0xffffff }),
      ember: ink(0xff6a2f, { glow: 1, rim: 0xffd23d }),
    });
    this.ground();
    this.tread();
    this.stair();
    this.rack();
    this.larderShelf();
    this.tidePost();
    if (Object.keys(c.ends).length && (!this.kept || this.kept.has('rush'))) this.gong();
    this.litter();
    const led = this.led(),
      p = this.sim().p,
      you = !this.coming ? [p.x, p.z] : this.coming === 'new' ? [0, L.stair[1] + 5.6] : L.come,
      apart = (x, z) => hypot(x - you[0], z - you[1]);
    // Making a body takes a while, so on arriving whoever is far off is made afterwards, one at a time, when nobody is waiting for it.
    // Not whoever something else is about to ask for by name
    const now = new Set(['puppet', ...((this.act = T.moment(c)) ? this.act.m.who : []), this.story ? this.story.aim() : '']);
    this.late = [];
    for (const k of Object.keys(MASTERS)) {
      const at = L[k] || L.spare;
      if (c.is(k)) {
        if (this.coming && apart(...at) > 13 && !now.has(k))
          (this.late.push([k, at]), this.free.push({ x: at[0], z: at[1], r: 1.7 }));
        else this.move(k, at);
      } else if (T.isGone(this.S, led, k)) this.gone(k, at);
    }
    this.grow();
    this.stage();
    if (this.S.student === 'taught' && !(this.kidHere && this.kidHere())) this.student();
    if (this.kept) this.kept.build(this); // keepsakes.js
    this.extra && this.extra(this); // the bottom step, and what is under it: depths.js
    this.bake();
    this.prints();
    this.fit();
    this.babes = [...this.actors].sort((a, b) => apart(a.x, a.z) - apart(b.x, b.z));
    this.dots = this.things
      .filter((t) => t.talk)
      .map((t) => {
        const d = document.createElement('i');
        d.append(document.createElement('u'), document.createElement('u'), document.createElement('u'));
        this.marks.append(d);
        return { t, d };
      });
    this.fresh();
  }
  // one of the ones who were too far off to be worth waiting for
  tardy() {
    const [k, at] = this.late.shift(),
      n = this.actors.length,
      A = this.move(k, at);
    this.babes = this.actors.slice(n);
    const d = document.createElement('i');
    d.append(document.createElement('u'), document.createElement('u'), document.createElement('u'));
    this.marks.append(d);
    this.dots.push({ t: A.thing, d });
    if (A.thing.new()) d.className = 'on';
    if (!this.late.length) this.bake();
  }
  fresh() {
    this.c = this.ctx();
    if (this.story) this.story.fc = null;
    this.dots.forEach(({ t, d }) => (d.className = t.new && t.new() ? 'on' : ''));
  }
  put(geo, m, x, y, z, o = {}) {
    const q = part(geo, m, { p: [x, y, z], ...o });
    (o.to || this.g).add(q);
    if (!o.dyn && !o.to) this.still.push({ q, k: [m.uuid, o.out !== false, o.sh !== false].join(), m, o });
    return q;
  }
  // everything that never moves becomes one mesh per ink, so a full village costs about what an empty beach does
  bake() {
    const B = new Map();
    for (const s of this.still) {
      s.q.updateMatrix();
      const g = new THREE.BufferGeometry();
      for (const a of ['position', 'normal']) g.setAttribute(a, s.q.geometry.attributes[a].clone());
      g.setIndex(s.q.geometry.index);
      g.applyMatrix4(s.q.matrix);
      this.g.remove(s.q);
      B.has(s.k) ? B.get(s.k).L.push(g) : B.set(s.k, { L: [g], s });
    }
    this.still.forEach((s) => s.q.geometry.dispose());
    this.still = [];
    B.forEach(({ L, s }) => {
      const m = part(merge(L), s.m, { out: s.o.out, sh: s.o.sh });
      this.g.add(m);
      // it is never going anywhere, so where it is need not be worked out again
      m.traverse((o) => (o.updateMatrix(), (o.matrixAutoUpdate = false)));
    });
  }
  thing(o) {
    this.things.push(o);
    if (o.r) this.solid.push(o);
    return o;
  }
  // ---- the ground. Its map is firstplots.js
  edge(x, z) {
    return Plots.edge(this.L, x, z);
  }
  rim(a, k) {
    return Plots.rim(this.L, a, k);
  }
  // the same place, brought in until it is no further out than k
  inland(x, z, k = 0.95) {
    const { cx, cz } = this.L,
      e = this.edge(x, z) / k;
    return e > 1 ? [cx + (x - cx) / e, cz + (z - cz) / e] : [x, z];
  }
  // a clear bit of sand for something: S.plot('kettle', { in: 'fire', r: 0.6 }). See firstplots.js
  plot(id, o) {
    return Plots.place(this, id, o);
  }
  // everybody, and everything as big as somebody, that the island has to have room for
  folk(c) {
    const L = Object.keys(MASTERS).filter((k) => c.is(k) || T.isGone(this.S, this.led(), k));
    if ((this.led().road && this.led().road.n) || (this.store.get().run || {}).road) L.push('raft');
    return L;
  }
  ground() {
    const { rx, rz, cx, cz, far, sun } = this.L,
      P = this.P,
      u = { uT: G.uT, uDot: G.uDot, uSun: (this.uSun = { value: sun[0] }), ...AIRS.u };
    for (const k of ['sky', 'sky2', 'sea', 'sea2', 'wave', 'shal', 'sand', 'line', 'wet', 'foam', 'sun'])
      u[k] = { value: C(P[k]) };
    u.pen = { value: C(P.out) };
    const geo = new THREE.PlaneGeometry(2, 2);
    geo.rotateX(-PI / 2);
    const m = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        uniforms: u,
        extensions: { derivatives: true },
        vertexShader: `varying vec2 v;void main(){v=position.xz*130.;gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,0.,v.y,1.);}`,
        fragmentShader: `varying vec2 v;uniform float uT,uDot,uSun;uniform vec3 sky,sky2,sea,sea2,wave,shal,sand,line,wet,foam,sun,pen;
float L(float d,float w){float f=fwidth(d);return smoothstep(w+f,w,abs(d));}
${AIRS.ring ? AIRS.ring.replace(/float L\([^]*?\}/, '') : ''}
float h(vec2 p){return sin(p.x*.55+uT*.42)+sin(p.y*.7-uT*.35+p.x*.2)+sin((p.x+p.y)*.36+uT*.25)+.6*sin(p.x*1.3-p.y*.9+uT*.5);}
void main(){vec2 R=vec2(${rx.toFixed(2)},${rz.toFixed(2)});vec2 n=(v-vec2(${cx.toFixed(2)},${cz.toFixed(2)}))/R;float a=atan(n.x,n.y);
float e=pow(pow(abs(n.x),${Plots.N.toFixed(1)})+pow(abs(n.y),${Plots.N.toFixed(1)}),1./${Plots.N.toFixed(1)})/(1.+.03*sin(3.*a+1.)+.02*sin(5.*a+.4)+.009*sin(9.*a+2.));
float k=(e-1.)*min(R.x,R.y);
vec2 gg=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(gg)-.5);
float far=${(-far).toFixed(1)};vec3 q;
if(-v.y>far){float up=(-v.y-far)/90.;q=mix(sky,sky2,step(dt,.75*smoothstep(.02,.6,up)));}
else{
 float w=h(v)*.5+k*.42-uT*.22;float l=abs(fract(w)-.5);
 q=mix(sea2,sea,step(.24,fract(w*.5)));
 float near=smoothstep(26.,4.,k);
 q=mix(q,wave,smoothstep(.05,.035,l)*mix(.25,.8,near)*step(.18,fract(w*.5+v.x*.013)));
 float sx=abs(v.x-uSun)-(${sun[1].toFixed(1)})*(.35+.65*smoothstep(-8.,-far,v.y));
 float row=v.y*(1.1)+.35*sin(v.x*1.1+uT*.8)+.2*sin(v.x*2.7-uT);
 q=mix(q,sun,step(sx+.9*sin(floor(row)*7.3+uT*.3),0.)*step(.52,fract(row))*step(k,60.)*smoothstep(1.2,2.4,k)*smoothstep(-7.,-9.,v.y));
 float sw=1.7+.35*sin(a*4.+1.)+.18*sin(uT*.6+a*3.);
 q=mix(q,shal,step(k,sw));q=mix(q,wave,L(k-sw,.045));
 float c2=h(v*1.7+4.)*.5;q=mix(q,mix(shal,foam,.55),step(k,sw-.15)*L(fract(c2)-.5,.05));
 float wash=.2+.16*sin(uT*.75+a*2.)+.07*sin(a*13.+uT*.4);
 q=mix(q,foam,step(k,wash+.2));
 q=mix(q,wet,step(k,wash));
 float dry=-.55+.12*sin(a*7.)+.07*sin(a*17.);
 vec3 s=sand;
 float r=v.y*1.05+.55*sin(v.x*.42+.6)+.2*sin(v.x*1.1+v.y*.3);
 float brk=step(.3,fract(sin(floor(r)*12.9)*4.+v.x*.11));
 s=mix(s,line,L(fract(r)-.5,.035)*brk*.9);
 s=mix(s,line,step(dt,.46*smoothstep(-3.4,-.6,k)));
 q=mix(q,s,step(k,dry));
 q=mix(q,pen,L(k-dry,.028)*step(.22,fract(a*3.3+.2*sin(a*9.))));
}
${AIRS.ring ? 'if(uAir.z>0.&&-v.y<far)q=mix(q,vec3(1.),rings(v*.8)*uAir.z*.6*step(length(v),30.));' : ''}
gl_FragColor=vec4(q,1.);}`,
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = 0.3; // after everything that stands on it
    this.g.add((this.sea = m));
    const s = new THREE.Mesh(
      new THREE.CircleGeometry(sun[1], 72),
      new THREE.MeshBasicMaterial({ color: C(P.sun), toneMapped: false }),
    );
    s.position.set(sun[0], sun[1] * 0.22, far + 0.05);
    s.scale.y = 1.25;
    this.g.add(s);
    this.sun = s;
  }
  // where people walk, the sand is trodden flat. It goes to every quarter that has anybody in it, and nothing is ever put down on it
  tread() {
    const v = [],
      ix = [];
    this.ways.forEach((P, n) => {
      const c = new THREE.CatmullRomCurve3(P.map(([x, z]) => V(x, 0, z))),
        m = Math.ceil(c.getLength() / 0.45);
      for (let i = 0; i <= m; i++) {
        const u = i / m,
          p = c.getPoint(u),
          t = c.getTangent(u),
          w = (0.62 + 0.1 * sin(i * 1.7 + n) + 0.05 * sin(i * 4.1)) * min(1, 0.35 + min(i, m - i) * 0.4),
          k = v.length / 3;
        v.push(p.x - t.z * w, 0.006, p.z + t.x * w, p.x + t.z * w, 0.006, p.z - t.x * w);
        if (i < m) ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: C(this.P.line).lerp(C(this.P.sand), 0.35), toneMapped: false, side: THREE.DoubleSide })); // prettier-ignore
    m.renderOrder = -2;
    this.g.add(m);
  }
  stair() {
    const [x, z] = this.L.stair,
      M = this.M,
      n = 17,
      w = 3.7;
    for (let i = 0; i < n; i++)
      this.put(new THREE.BoxGeometry(w - i * 0.05, 0.42, 1.25), i % 2 ? M.red : M.cream, x, 0.12 + i * 0.56, z - 0.4 - i * 1.02, {
        sh: i < 5,
      });
    for (const k of [-1, 1]) {
      this.put(new THREE.CylinderGeometry(0.11, 0.15, 2.5, 7), M.ink, x + k * 2.25, 1.2, z + 0.45);
      this.put(new THREE.ConeGeometry(0.3, 0.5, 4), M.red, x + k * 2.25, 2.7, z + 0.45);
      this.solid.push({ x: x + k * 2.25, z: z + 0.45, r: 0.3 });
    }
    // a cloth over the way in, so it reads as a door
    const cl = new Strands(1, 14, 5, M.red);
    this.g.add(cl.mesh);
    const A = V(x - 2.25, 2.35, z + 0.45),
      B = V(x + 2.25, 2.35, z + 0.45);
    cl.bez(0, A, V(x - 0.8, 1.75, z + 0.5), V(x + 0.8, 1.75, z + 0.5), B, 0.06, 0.06);
    cl.done();
    const tri = new THREE.ConeGeometry(0.2, 0.42, 3);
    for (let i = 1; i < 8; i++) {
      const u = i / 8,
        y = 2.35 - 1.8 * u * (1 - u);
      const f = this.put(tri, i % 2 ? M.gold : M.cream, lerp(A.x, B.x, u), y - 0.2, z + 0.5, {
        r: [PI, 0, 0],
        s: [1, 1, 0.3],
        dyn: 1,
        sh: false,
      });
      this.run.push((t) => (f.rotation.x = PI + 0.25 * sin(t * 2 + i)));
    }
  }
  sword(k) {
    if (FIVE[k]) {
      const g = new THREE.Group(),
        s = standing(k);
      s.rotation.set(PI + 0.05, PI / 2, 0.1, 'YXZ');
      s.position.y = LENGTH[k] * 0.86;
      g.add(s);
      return g;
    }
    const S = { drowned: [1.75, 0.15, 0.2, 0xf2fdff], needle: [2.6, 0.1, 0, 0xfff1d8], penance: [1.75, 0.36, 0.04, 0xffc9a8], pair: [1.3, 0.14, 0.34, 0xffd3ea], wick: [1.65, 0.13, 0.1, 0xffdf6b, 0.5], stub: [0.95, 0.2, 0, 0xe8ffd0] }[k] || [1.7, 0.15, 0.1, 0xffffff], // prettier-ignore
      g = new THREE.Group(),
      m = ink(S[3], { shade: C(S[3]).multiply(C(0x9fb4ff)), glow: 0.5 }),
      one = (r, x) => {
        const s = new THREE.Group();
        s.add(part(bladeGeo(S[0], S[1], S[2], S[4] || 0), m, { r: [PI, 0, 0] }));
        s.add(part(new THREE.CylinderGeometry(0.06, 0.065, 0.46, 7), this.M.ink, { p: [0, 0.22, 0] }));
        s.add(
          part(k === 'penance' ? new THREE.BoxGeometry(0.16, 0.09, 0.5) : new THREE.CylinderGeometry(0.16, 0.16, 0.05, 12), k === 'wick' ? this.M.red : this.M.gold, {}), // prettier-ignore
        );
        s.position.set(x, S[0] * 0.8, 0);
        s.rotation.set(0.05, PI / 2, r, 'YXZ');
        g.add(s);
      };
    if (k === 'pair') {
      one(0.3, 0.2);
      one(-0.3, -0.2);
    } else one(0.1, 0);
    return g;
  }
  rack() {
    const [x, z, room] = this.L.blades,
      K = Object.keys(BLADES).filter((k) => !this.shows || this.shows(k)),
      gap = Math.min(room, (room * 7.2) / (K.length - 1)), // a longer log, and closer together on it
      led = this.led(),
      w = (K.length - 1) * gap;
    this.put(new THREE.CylinderGeometry(0.26, 0.33, w + 1.5, 9), this.M.wood, x, 0.2, z, { r: [0, 0.04, PI / 2] });
    this.put(new THREE.ConeGeometry(0.14, 0.9, 5), this.M.wood, x + w / 2 + 0.5, 0.55, z, { r: [0.2, 0, -0.7] });
    K.forEach((k, i) => {
      const px = x - w / 2 + i * gap,
        has = led.blades.includes(k);
      this.put(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 10), this.M.ink, px, 0.47, z, { sh: false, out: false });
      let s = null;
      // one bead for every step it has taught you
      const q = has && mastery(led.mast, k);
      for (let j = 0; j < (q ? q.lv : 0); j++)
        this.put(new THREE.SphereGeometry(0.075, 10, 8), this.M.gold, px + (j - 1) * 0.2, 0.5, z + 0.24, { sh: false });
      if (has) {
        s = this.sword(k);
        s.position.set(px, 0.16, z);
        s.scale.setScalar(1.2);
        this.g.add(s);
        s.visible = led.blade !== k;
      }
      this.thing({
        id: 'blade_' + k,
        x: px,
        z,
        r: 0,
        reach: 1.7,
        h: 2.4,
        slim: 0.5,
        name: () => (has ? BLADES[k].name : 'An empty place'),
        desc: () =>
          !has
            ? BLADES[k].how || 'For a sword you have not found'
            : this.led().blade === k
              ? 'You are carrying this one. ' + tell(this.led().mast, k)
              : `${BLADES[k].desc} ${tell(this.led().mast, k)}`,
        verb: () => {
          if (!has) return '';
          if (this.led().blade !== k) return 'Take';
          const q = mastery(this.led().mast, k);
          return q && q.second ? (q.form ? 'Go back to the first form' : 'Try ' + q.second.name) : '';
        },
        use: () => {
          if (this.led().blade === k) {
            const m = structuredClone(this.led().mast);
            m[k].form = m[k].form ? 0 : 1;
            this.setLed({ mast: m });
            arm(this.sim().p, m);
            this.you().kick(3);
            this.audio.play('charge');
            return this.fresh();
          }
          this.setLed({ blade: k });
          this.sim().p.blade = k;
          arm(this.sim().p, this.led().mast);
          this.you().setBlade(k);
          this.you().kick(3);
          this.audio.play('charge');
          this.fx.ring(px, z, 0.2, 1.6, 0.4, 0xffffff, 0.3);
          this.things.forEach((t) => t.sword && (t.sword.visible = t.id !== 'blade_' + k));
          this.fresh();
        },
        sword: s,
      });
    });
    for (let i = 0; i < 4; i++) this.solid.push({ x: x - w / 2 + (i * w) / 3, z: z - 0.1, r: 0.45 });
  }
  larderShelf() {
    const [x, z] = this.L.larder,
      M = this.M,
      led = this.led(),
      jar = lathe([[0, 0], [0.24, 0.02], [0.3, 0.2], [0.27, 0.42], [0.17, 0.5], [0.2, 0.56], [0, 0.56]], 12); // prettier-ignore
    this.put(new THREE.BoxGeometry(2.7, 0.14, 0.7), M.wood, x, 0.95, z);
    this.put(new THREE.BoxGeometry(2.7, 0.14, 0.7), M.wood, x, 0.12, z);
    for (const k of [-1, 1]) this.put(new THREE.BoxGeometry(0.16, 1.7, 0.7), M.wood, x + k * 1.3, 0.85, z);
    const E = Object.keys(MASTERS).filter((k) => led.m[k] && led.m[k].ate);
    E.slice(0, 9).forEach((k, i) =>
      this.put(jar, ink(INKCOL[k] || 0xffffff, { gloss: 0.94 }), x - 0.95 + (i % 5) * 0.48, i < 5 ? 1.02 : 0.19, z + 0.05),
    );
    if (!E.length) this.put(jar, M.cream, x - 0.3, 1.02, z);
    this.thing({
      id: 'larder',
      x,
      z,
      r: 1.15,
      reach: 1.5,
      h: 2.2,
      name: () => 'The larder',
      desc: () => (E.length ? 'Everyone you have met, and what became of them' : 'Mostly shelf, so far'),
      verb: () => 'Read',
      use: () => this.larder(),
    });
  }
  tidePost() {
    const [x, z] = this.L.post,
      M = this.M,
      K = Object.keys(DIFFS);
    const at = () => 0.75 + K.indexOf(this.opt.diff) * 0.72;
    this.put(new THREE.CylinderGeometry(0.17, 0.2, 3.1, 8), M.cream, x, 1.2, z);
    K.forEach((k, i) =>
      this.put(new THREE.CylinderGeometry(0.21, 0.21, 0.2, 8), [M.teal, M.gold, M.red][i % 3], x, 0.75 + i * 0.72, z, {
        sh: false,
      }),
    );
    const ring = this.put(new THREE.TorusGeometry(0.42, 0.13, 8, 20), M.red, x, at(), z, { r: [PI / 2, 0, 0], dyn: 1 });
    this.run.push((t, dt) => {
      ring.position.y = damp(ring.position.y, at() + 0.05 * sin(t * 2), 9, dt);
      ring.rotation.z = 0.08 * sin(t * 1.4);
    });
    this.thing({
      id: 'tide',
      x,
      z,
      r: 0.45,
      reach: 1.7,
      h: 3,
      name: () => DIFFS[this.opt.diff].name,
      desc: () => DIFFS[this.opt.diff].desc,
      verb: () => 'Move from',
      use: () => {
        this.setDiff(K[(K.indexOf(this.opt.diff) + 1) % K.length]);
        this.audio.play('ui');
      },
    });
  }
  gong() {
    const [x, z] = this.L.gong,
      M = this.M;
    for (const k of [-1, 1]) this.put(new THREE.CylinderGeometry(0.1, 0.13, 2.6, 7), M.red, x + k * 0.95, 1.2, z);
    this.put(new THREE.BoxGeometry(2.6, 0.18, 0.24), M.red, x, 2.5, z);
    this.put(new THREE.CylinderGeometry(0.72, 0.72, 0.14, 26), M.gold, x, 1.4, z, { r: [PI / 2, 0, 0] });
    this.put(new THREE.CylinderGeometry(0.24, 0.24, 0.2, 16), M.gold, x, 1.4, z + 0.03, { r: [PI / 2, 0, 0], sh: false });
    this.thing({
      id: 'gong',
      x,
      z,
      r: 0.9,
      reach: 1.5,
      h: 2.9,
      name: () => 'Five courses',
      desc: () => 'Every master in a row, against the clock',
      verb: () => 'Ring for',
      use: () => {
        this.audio.play('gong');
        this.leave('rush');
      },
    });
  }
  litter() {
    // things the sea has brought, always the same ones
    let s = 11;
    const R = () => (s = (s * 16807) % 2147483647) / 2147483647,
      M = this.M,
      { cx, cz, rx, rz } = this.L,
      big = (rx * rz) / 110, // more of it on a bigger island
      sh = lathe([[0, 0], [0.26, 0.03], [0.3, 0.12], [0.2, 0.26], [0.22, 0.32], [0.08, 0.48], [0, 0.52]], 9), // prettier-ignore
      rock = ball(0.5, 8, 6);
    for (let i = 0; i < 15 * big; i++) {
      const a = R() * TAU,
        [x, z] = this.rim(a, 0.9 + R() * 0.06);
      if (abs(x) < 3.2 && z < 0) continue;
      if (i % 3) this.put(sh, i % 2 ? M.stone : M.cream, x, 0, z, { s: 0.7 + R() * 0.6, r: [R() * 1.4, R() * 6, R()] });
      else this.put(rock, M.dark, x, 0.05, z, { s: [0.7 + R() * 0.7, 0.4 + R() * 0.3, 0.6 + R() * 0.4], r: [0, R() * 6, 0] });
    }
    const rg = new THREE.ConeGeometry(0.09, 1, 5);
    rg.translate(0, 0.5, 0);
    for (let i = 0; i < 30 * big; i++) {
      const a = (i % 2 ? 1 : -1) * (1.95 + R() * 1.0);
      let [x, z] = this.rim(a, 1 + (2 + R() * 3.4) / min(rx, rz));
      if (abs(x) < 3.4) x += 4 * Math.sign(x || 1);
      this.put(rg, M.dark, x, -0.1, z, { s: [1.3, 1.6 + R() * 2.6, 1.3], r: [0, 0, (R() - 0.5) * 0.3], sh: false });
    }
  }
  // ------------------------------------------------------------ people
  move(k, [x, z]) {
    const A = new Actor(k, this.g, x, z, 0);
    this.actors.push(A);
    const own = this['own_' + k];
    if (own) own.call(this, A, x, z);
    A.thing = this.thing({
      id: k,
      talk: 1,
      get x() {
        return A.x;
      },
      get z() {
        return A.z;
      },
      r: k === 'abbot' || k === 'cook' ? 1.25 : k === 'toad' ? 1.4 : 0.8,
      reach: 2.1,
      get h() {
        return A.top();
      },
      name: () => MASTERS[k].name,
      desc: () => '',
      verb: () => (this.act && !this.act.done && this.act.m.who.includes(k) ? 'Listen to' : 'Talk to'),
      new: () =>
        (this.act && !this.act.done && this.act.m.who.includes(k)) || !!(this.story && this.story.has(k)) || T.waiting(this.c, k),
      use: () => this.talkTo(k),
    });
    return A;
  }
  // somebody else's body, for whoever is furnishing the place
  actor(...o) {
    const A = new Actor(...[o[0], this.g, ...o.slice(1)]);
    this.actors.push(A);
    return A;
  }
  who(k) {
    return this.actors.find((a) => a.k === k);
  }
  steps(k) {
    return this.c.steps(k);
  }
  own_reed(A) {
    A.y = -0.32;
    A.home.a = A.a = -0.5;
    A.arm = [V(0.34, 1.62, 0.55), V(0, 1, 0)];
    let p = 4;
    A.act = (t, dt) => {
      p -= dt;
      A.a = A.home.a + 0.35 * sin(t * 0.21);
      if (p < 0 && !A.look) {
        // now and then she takes a fish, quite casually
        if (!A.o.pk) {
          A.o.pk = 1;
          A.o.st = 'act';
          this.fx.burst(A.x + sin(A.fa) * 1.4, 0.1, A.z + cos(A.fa) * 1.4, 7, 0, TAU, 2.4, this.P.foam, {
            up: 4,
            s: 0.08,
            T: 0.5,
          });
        }
        if (p < -0.4) {
          A.o.st = 'idle';
          A.o.pk = 0;
          p = 7 + Math.random() * 6;
        }
      }
    };
  }
  own_abbot(A, x, z) {
    A.a = A.home.a = 0.5;
    A.o.st = 'kneel';
    A.arm = [V(0.9, 0.6, 1.7), V(0, 1, 0)];
    // one stone on another stone. one more each day, until the night it falls down
    const n = 2 + (this.S.day % 6),
      sx = x + 2.0,
      sz = z + 0.55,
      rock = ball(0.42, 10, 7);
    let y = 0;
    const st = [];
    for (let i = 0; i < n; i++) {
      const s = 1.12 - i * 0.13,
        h = 0.3 * s;
      y += h * 0.9;
      st.push(
        this.put(rock, i % 2 ? this.M.cream : this.M.stone, sx + 0.07 * sin(i * 5), y, sz, {
          s: [s, s * 0.52, s * 0.86],
          r: [0, i, 0.05 * sin(i * 3)],
        }),
      );
      y += h * 0.75;
    }
    this.solid.push({ x: sx, z: sz, r: 0.5 });
    A.act = (t) => {
      const u = (t * 0.16) % 1;
      A.arm[0].set(1.0 + 0.5 * sin(t * 0.5), 0.6 + 0.6 * max(0, sin(u * TAU)), 1.6);
      if (Math.random() < 0.004) this.note1(A);
    };
  }
  note1(A) {
    this.fx.p(A.x + 0.4, A.top() * 0.8, A.z, 0.4, 0.9, 0, 0xfff4dc, 0.1, 1.4, -0.3);
  }
  own_cook(A, x, z) {
    A.a = A.home.a = 0.95;
    A.arm = [V(1.1, 0.8, 1.0), V(0.2, 0.2, 1)];
    A.act = (t, dt) => {
      const c = max(0, sin(t * 5.2)) * (sin(t * 0.7) > -0.2 ? 1 : 0);
      A.arm[0].set(1.15, 0.75 + 0.8 * c, 1.35);
      if (Math.random() < 0.16)
        this.fx.p(
          A.x + (Math.random() - 0.5) * 0.9,
          A.top() * 0.62,
          A.z + (Math.random() - 0.5) * 0.9,
          0,
          1.2,
          0,
          0xffffff,
          0.13,
          1,
          -0.6,
        );
    };
    this.fire(this.L.fire, true);
  }
  fire([x, z], lit, pot = true) {
    const M = this.M,
      rock = ball(0.24, 8, 6);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      this.put(rock, i % 2 ? M.dark : M.stone, x + sin(a) * 0.86, 0.06, z + cos(a) * 0.86, { s: [1, 0.7, 1] });
    }
    for (let i = 0; i < 3; i++)
      this.put(new THREE.CylinderGeometry(0.09, 0.11, 1.3, 6), M.wood, x, 0.16, z, {
        r: [PI / 2 - 0.12, 0, (i / 3) * PI],
        sh: false,
      });
    this.solid.push({ x, z, r: 1 });
    if (!lit) return;
    const fl = [0, 1, 2, 3].map((i) => {
      const g = new THREE.ConeGeometry(0.3 - i * 0.04, 1, 7);
      g.translate(0, 0.5, 0);
      return this.put(g, i < 2 ? M.ember : M.glow, x + 0.2 * sin(i * 2.4), 0.12, z + 0.2 * cos(i * 2.4) + (i > 1 ? 0.14 : 0), {
        dyn: 1,
        sh: false,
        out: i < 2,
      });
    });
    const poles = pot ? 3 : 0;
    for (let i = 0; i < poles; i++) {
      const a = (i / poles) * TAU + 0.5;
      this.put(new THREE.CylinderGeometry(0.05, 0.06, 2.9, 6), M.wood, x + sin(a) * 0.55, 1.35, z + cos(a) * 0.55, {
        r: [-cos(a) * 0.4, 0, sin(a) * 0.4],
      });
    }
    if (pot) this.put(lathe([[0, 0], [0.4, 0.06], [0.56, 0.32], [0.5, 0.6], [0.58, 0.66], [0, 0.6]], 16), M.blue, x, 1.05, z); // prettier-ignore
    this.run.push((t) => {
      fl.forEach((f, i) => f.scale.set(1, (i < 2 ? 0.95 : 0.6) * (1 + 0.22 * sin(t * 9 + i * 2) + 0.12 * sin(t * 17 + i)), 1));
      if (Math.random() < 0.12) this.fx.p(x + (Math.random() - 0.5) * 0.4, 1.8, z, 0.2, 1.5, 0, 0xffffff, 0.12, 1.1, -0.5);
      if (Math.random() < 0.05)
        this.fx.p(x, 0.8, z, (Math.random() - 0.5) * 1.5, 2.6, (Math.random() - 0.5) * 1.5, 0xffc93d, 0.05, 0.8, 0.5);
    });
  }
  own_thread(A, x, z) {
    const M = this.M,
      w = 1.55;
    A.x = A.home.x = x - w;
    A.a = A.home.a = 0.75;
    A.z = A.home.z = z + 0.5;
    const B = (A.two = new Actor('thread', this.g, x + w, z + 0.5, -0.75, echoRig));
    this.actors.push(B);
    B.k = 'thread2';
    this.solid.push({ get x() { return B.x; }, get z() { return B.z; }, r: 0.7 }); // prettier-ignore
    A.arm = [V(0.6, 1.4, 0.7), V(0, 1, 0)];
    B.arm = [V(-0.2, 1.3, 0.9), V(0, 1, 0)];
    for (const k of [-1, 1]) {
      this.put(new THREE.CylinderGeometry(0.09, 0.12, 2.9, 7), M.wood, x + k * 1.7, 1.35, z - 0.7);
      this.solid.push({ x: x + k * 1.7, z: z - 0.7, r: 0.3 });
    }
    this.solid.push({ x, z: z - 0.6, r: 0.6 });
    this.put(new THREE.CylinderGeometry(0.08, 0.08, 3.7, 7), M.wood, x, 2.6, z - 0.7, { r: [0, 0, PI / 2] });
    // the cloth gets longer by a hand every time you have listened to them
    const h = min(2.1, 0.55 + this.steps('thread') * 0.17),
      N = max(2, Math.round(h / 0.22));
    for (let i = 0; i < N; i++) {
      const b = this.put(
        new THREE.BoxGeometry(2.5, 0.2, 0.07),
        i % 3 === 0 ? M.cream : i % 3 === 1 ? M.pink : M.ink,
        x,
        2.45 - i * 0.215,
        z - 0.7,
        { dyn: 1 },
      );
      this.run.push((t) => {
        b.position.z = z - 0.7 + 0.03 * i * sin(t * 1.3 + i * 0.25);
        b.rotation.x = 0.04 * sin(t * 1.3 + i * 0.3);
      });
    }
    A.act = (t) => {
      const back = this.steps('thread') === 9;
      A.arm[0].y = 1.4 + 0.45 * sin(t * 1.7);
      B.arm[0].y = 1.4 + 0.45 * sin(t * 1.7 + (this.steps('thread') > 4 ? 1.4 : 0));
      if (back) {
        A.a = -1.5;
        B.a = 1.5;
      }
    };
  }
  own_puppet(A, x, z) {
    let dir = 1,
      st = 0,
      wait = 1;
    const len = 2.5,
      s = this.steps('puppet');
    const cut = s >= 6;
    A.q.st.mesh.visible = !cut;
    A.arm = [V(0.55, 1.0, 0.5), V(0, 1, 0)];
    // the hand has come down in the world: nearer, smaller, and ending in a cuff
    const L0 = A.q.L.bind(A.q),
      wr = A.q.hand.children[1],
      far = s >= 9 ? 1 : 0;
    A.q.L = (X, Y, Z, o) => (Y > 4.2 ? L0(X - 0.5 - far * 0.9, Y - 1.75 + far * 0.4, Z + 0.7, o) : L0(X, Y, Z, o));
    wr.scale.y = 0.42;
    wr.position.set(0, 0.35, -0.75);
    // and about the size of a hat, so it is not in everybody's way
    const K = 0.5,
      B0 = A.q.fg.bez.bind(A.q.fg),
      H = A.q.hand.position;
    A.q.hand.scale.setScalar(K);
    A.q.fg.bez = (i, a, b, c, d, r0, r1) => {
      for (const p of [a, b, c, d]) p.sub(H).multiplyScalar(K).add(H);
      B0(i, a, b, c, d, r0 * K, r1 * K);
    };
    // a rail, for the days when the ground is unreliable
    const M = this.M;
    for (let i = 0; i < 4; i++) this.put(new THREE.CylinderGeometry(0.06, 0.08, 1, 6), M.wood, x - 3 + i * 2, 0.4, z - 1.15);
    this.put(new THREE.CylinderGeometry(0.055, 0.055, 6.3, 6), M.red, x, 0.88, z - 1.15, { r: [0, 0, PI / 2] });
    A.act = (t, dt) => {
      if (A.look != null || A.guest) {
        A.o.st = 'idle';
        return;
      }
      if (wait > 0) {
        wait -= dt;
        A.o.st = st === 2 ? 'kneel' : 'idle';
        if (wait <= 0) st = 0;
        return;
      }
      A.a = dir * 1.35;
      A.x += dir * dt * 0.95;
      if ((A.x - x) * dir > len) {
        dir *= -1;
        wait = 1.6;
        st = 1;
      } else if (Math.random() < dt * (0.34 - s * 0.028)) {
        wait = 1.5;
        st = 2;
        this.fx.burst(A.x, 0.1, A.z, 6, 0, TAU, 1.6, this.P.line, { up: 2, s: 0.09, T: 0.5 });
      }
    };
  }
  own_lamp(A, x, z) {
    const n = this.steps('lamp'),
      ph = { t: 0, down: 0 };
    A.y = 0.5;
    A.act = (t, dt) => {
      if (A.guest || A.look != null) {
        A.y = damp(A.y, n >= 6 ? 0 : 0.35, 2, dt);
        A.o.st = n >= 6 && A.guest ? 'kneel' : 'idle';
        return;
      }
      // round and round, seeing to the lights; after a while they learn to come down
      ph.t += dt;
      const sit = n >= 6 && ph.t % 17 > 9;
      if (sit) {
        A.o.st = 'kneel';
        A.y = damp(A.y, 0, 1.5, dt);
        return;
      }
      A.o.st = 'idle';
      const q = t * 0.3;
      A.y = damp(A.y, 0.55 + 0.2 * sin(t * 0.8), 2, dt);
      A.x = damp(A.x, x + 1.25 * sin(q), 1.6, dt);
      A.z = damp(A.z, z + 0.7 * cos(q), 1.6, dt);
      A.a = 0.5 * sin(q * 0.7);
    };
  }
  chair(x, z, a) {
    const g = new THREE.Group(),
      M = this.M;
    g.position.set(x, 0, z);
    g.rotation.y = a;
    this.g.add(g);
    const p = (geo, m, X, Y, Z, o = {}) => this.put(geo, m, X, Y, Z, { to: g, ...o });
    p(new THREE.BoxGeometry(1.7, 0.22, 1.4), M.red, 0, 0.62, 0);
    p(new THREE.BoxGeometry(1.7, 2.9, 0.2), M.red, 0, 1.6, -0.7);
    p(new THREE.ConeGeometry(0.5, 0.7, 4), M.gold, 0, 3.35, -0.7, { s: [1.2, 1, 0.3] });
    for (const i of [-1, 1]) for (const k of [-1, 1]) p(new THREE.BoxGeometry(0.18, 0.6, 0.18), M.ink, i * 0.72, 0.28, k * 0.55);
    return g;
  }
  own_first(A, x, z) {
    const out = !!(this.story && this.story.chairless), // it has been burned, or sat on by four people
      off = out || this.steps('first') >= 9,
      a = -0.55;
    if (!out) (this.chair(x, z, a + 0.0), this.solid.push({ x, z, r: 1 }));
    A.a = A.home.a = a;
    A.o.st = 'kneel';
    if (off) {
      A.x = A.home.x = x + 1.9;
      A.z = A.home.z = z + 0.9;
    } else {
      A.y = 0.62;
      A.z = A.home.z = z + 0.12;
    }
    A.arm = [V(0.8, 0.45, 0.5), V(0.4, 0, 1)];
    A.act = (t) => (A.a = a + 0.12 * sin(t * 0.17));
    if (this.c.is('cook')) this.bowl(x + (off ? 0.4 : 1.5), z + 1.9, this.c.S.seen['cook-first-3'] ? 0 : 1);
  }
  bowl(x, z, full) {
    this.put(lathe([[0, 0], [0.18, 0.02], [0.32, 0.2], [0.34, 0.26], [0.28, 0.24], [0, 0.1]], 12), this.M.cream, x, 0, z); // prettier-ignore
    if (full) this.put(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 12), this.M.gold, x, 0.2, z, { sh: false, out: false });
  }
  own_toad(A, x, z) {
    this.put(ball(1, 14, 8), this.M.dark, x, 0, z, { s: [1.9, 0.4, 1.5] });
    A.y = 0.3;
    A.a = A.home.a = -0.3;
    A.act = () => {};
    if (this.steps('toad') >= 8) this.put(new THREE.CylinderGeometry(0.34, 0.4, 0.5, 9), this.M.wood, x + 2, 0.24, z + 0.4);
  }
  own_moth(A, x, z) {
    const M = this.M;
    this.put(new THREE.BoxGeometry(4.2, 0.35, 2.4), M.wood, x, 0.12, z);
    for (const k of [-1, 1]) this.put(new THREE.CylinderGeometry(0.09, 0.1, 3.4, 7), M.gold, x + k * 2, 1.7, z - 1);
    this.put(new THREE.BoxGeometry(4.4, 0.5, 0.2), M.red, x, 3.3, z - 1);
    for (const k of [-1, 1])
      for (let i = 0; i < 3; i++)
        this.put(new THREE.CylinderGeometry(0.17, 0.22, 2.9, 7), M.red, x + k * (1.85 - i * 0.3), 1.7, z - 1);
    for (let i = 0; i < 5; i++) this.put(ball(0.12, 8, 6), M.glow, x - 1.6 + i * 0.8, 0.4, z + 1.15, { sh: false });
    A.y = 0.3;
    A.a = A.home.a = 0.5;
    // it only goes on when somebody is there to see
    A.act = (t, dt) => {
      const p = this.sim().p,
        seen = hypot(p.x - A.x, p.z - A.z) < 6.5;
      A.freeze = !seen && !A.look && !A.guest;
      if (seen && A.look == null) A.a = A.home.a + 0.9 * sin(t * 0.9);
    };
  }
  // what is left where somebody was
  gone(k, [x, z]) {
    const M = this.M,
      flat = (geo, X, Z, o = {}) => {
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: C(o.c ?? this.P.wet), toneMapped: false }));
        m.position.set(X, 0.012 + (o.y || 0), Z);
        m.rotation.set(-PI / 2, 0, o.r || 0);
        if (o.s) m.scale.set(...o.s, 1);
        m.renderOrder = -1;
        this.g.add(m);
        return m;
      },
      disc = new THREE.CircleGeometry(1, 28);
    let q = [x, z];
    if (k === 'reed') {
      // one footprint, and a feather
      const e = 0.8;
      q = [x * e, z * e];
      const toe = new THREE.CircleGeometry(1, 12);
      [-0.55, 0, 0.55, PI].forEach((a, i) =>
        flat(toe, q[0] + sin(a) * 0.3, q[1] + cos(a) * 0.3, { s: [0.09, i === 3 ? 0.2 : 0.36], r: a, y: 0.001 }),
      );
      this.put(new THREE.ConeGeometry(0.1, 1.1, 5), M.red, q[0] + 0.9, 0.08, q[1] + 0.2, { r: [PI / 2, 0, 0.9], s: [1, 1, 0.3] });
    } else if (k === 'abbot') {
      const rock = ball(0.42, 10, 7);
      [[0, 0, 1.1], [0.95, 0.2, 0.8], [0.5, 0.9, 0.7], [-0.7, 0.7, 0.55]].forEach(([a, b, s], i) => this.put(rock, i % 2 ? M.cream : M.stone, x + a, 0.1, z + b, { s: [s, s * 0.5, s * 0.8], r: [0.2 * i, i, 0.1] })); // prettier-ignore
    } else if (k === 'cook') {
      q = this.L.fire;
      this.fire(q, false);
      this.put(lathe([[0, 0.66], [0.42, 0.62], [0.56, 0.36], [0.5, 0.1], [0.58, 0], [0.5, 0]], 16), M.blue, q[0] + 1.75, 0.02, q[1] + 0.5, { r: [0, 0, 0.1] }); // prettier-ignore
      for (let i = 0; i < 3; i++) this.put(lathe([[0.1, 0], [0.32, 0.2], [0.34, 0.26], [0.26, 0.24]], 12), M.cream, q[0] - 1.6, 0.02 + i * 0.13, q[1] + 0.7); // prettier-ignore
    } else if (k === 'thread') {
      for (const i of [-1, 1]) this.put(new THREE.CylinderGeometry(0.09, 0.12, 2.9, 7), M.wood, x + i * 1.7, 1.35, z - 0.7);
      const s = new Strands(1, 12, 5, M.pink);
      this.g.add(s.mesh);
      s.bez(0, V(x - 1.7, 2.3, z - 0.65), V(x - 1.5, 1.2, z - 0.4), V(x - 1.6, 0.4, z), V(x - 0.7, 0.06, z + 0.5), 0.06, 0.04);
      s.done();
    } else if (k === 'puppet') {
      for (const i of [-1, 1])
        this.put(ball(0.2, 10, 7), M.wood, x + i * 0.24, 0.1, z, { s: [0.9, 0.6, 1.5], r: [0, i * 0.15, 0] });
      const s = new Strands(1, 14, 5, M.pink);
      this.g.add(s.mesh);
      s.bez(
        0,
        V(x + 1.0, 0.05, z - 0.3),
        V(x + 1.9, 0.05, z + 0.5),
        V(x + 0.6, 0.05, z + 0.9),
        V(x + 1.6, 0.05, z + 0.3),
        0.045,
        0.045,
      );
      s.done();
    } else if (k === 'lamp') {
      this.put(ball(0.34, 12, 9), ink(0xc9a46a, { shade: 0x6a4a50, gloss: 0.93 }), x, 0.42, z);
      this.put(new THREE.ConeGeometry(0.46, 0.3, 10), M.ink, x, 0.86, z);
      this.put(new THREE.CylinderGeometry(0.3, 0.36, 0.12, 10), M.ink, x, 0.06, z);
    } else if (k === 'first') this.story && this.story.chairless ? null : this.chair(x, z, -0.55);
    else if (k === 'toad') {
      this.put(ball(1, 14, 8), M.dark, x, 0, z, { s: [1.9, 0.4, 1.5] });
      flat(disc, x, z, { s: [0.9, 0.7], y: 0.4, c: this.P.sh });
    } else if (k === 'moth') {
      this.put(new THREE.BoxGeometry(4.2, 0.35, 2.4), M.wood, x, 0.12, z);
      this.put(new THREE.BoxGeometry(4.4, 0.5, 0.2), M.red, x, 3.3, z);
      for (const i of [-1, 1]) this.put(new THREE.CylinderGeometry(0.09, 0.1, 3.4, 7), M.gold, x + i * 2, 1.7, z);
      for (let i = 0; i < 12; i++) this.put(new THREE.CylinderGeometry(0.17, 0.2, 2.9, 7), M.red, x - 1.85 + i * 0.336, 1.7, z);
    } else {
      flat(disc, x, z, { s: [1.0, 0.75] });
      this.put(ball(0.2, 8, 6), M.stone, x + 0.9, 0.05, z + 0.3, { s: [1, 0.6, 1] });
    }
    this.trace.push({ k, x: q[0], z: q[1] });
  }
  // what a place gets when people stay in it
  grow() {
    const { c, L, M } = this,
      n = c.n;
    if (n && !c.is('cook') && !T.isGone(this.S, this.led(), 'cook')) this.fire(L.fire, n > 1, false);
    if (n) {
      // somewhere to sit
      const [x, z] = L.fire,
        log = new THREE.CylinderGeometry(0.24, 0.26, 1.9, 8);
      this.put(log, M.wood, x + 1.9, 0.18, z + (c.is('cook') ? 0.9 : -0.7), { r: [PI / 2, 0, -0.5] });
      if (n > 2) this.put(log, M.wood, x + 0.2, 0.18, z + 2.1, { r: [0, 0.1, PI / 2] });
      if (c.is('cook'))
        for (let i = 0; i < min(n, 8); i++)
          this.bowl(x + 1.15 + 0.55 * (i % 4) - (i > 3 ? 0.3 : 0), z - 1.25 - 0.5 * (i > 3), i % 3);
    }
    if (c.is('reed')) {
      // planks out to where she is, which she has not remarked on
      const [x, z] = L.reed;
      for (let i = 0; i < 5; i++) {
        const k = (this.tall ? 0.76 : 0.72) + (i * 0.56) / hypot(x, z);
        this.put(new THREE.BoxGeometry(0.46, 0.14, 1.5 + 0.12 * sin(i * 5)), M.wood, x * k, 0.09, z * k, {
          r: [0, -atan2(z, x) + 0.05 * sin(i * 4), 0],
        });
      }
    }
    const li = [];
    if (c.is('lamp')) {
      const N = clamp(2 + (n >> 1), 2, 5);
      for (let i = 0; i < N; i++) {
        const [x, z] = L.lights[i];
        li.push([x, z]);
        this.put(new THREE.CylinderGeometry(0.07, 0.1, 2.5, 7), M.ink, x, 1.2, z);
        this.put(ball(0.27, 12, 9), M.glow, x, 2.55, z, { sh: false });
        this.put(new THREE.ConeGeometry(0.36, 0.26, 10), M.red, x, 2.9, z, { sh: false });
        this.solid.push({ x, z, r: 0.28 });
        this.pool(x, z);
      }
    }
    L.tents.forEach(([x, z], i) => {
      if (n < 3 + i * 2) return;
      const g = new THREE.ConeGeometry(1.25, 2.1, 5, 1);
      this.put(g, [M.teal, M.pink, M.gold][i], x, 1.0, z, { r: [0, 0.4 + i, 0] });
      this.put(new THREE.ConeGeometry(0.46, 1.1, 3), M.ink, x + 0.1, 0.5, z + 0.86, {
        s: [1, 1, 0.5],
        sh: false,
        r: [-0.4, 0, 0],
      });
      this.put(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 5), M.wood, x, 2.3, z, { r: [0, 0, 0.15], sh: false });
      this.solid.push({ x, z, r: 1.15 });
    });
    if (n >= 4 || c.ends.school) this.school();
  }
  pool(x, z) {
    if (!this.P.night) return; // a lamp only makes a circle once it is dark
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(1.5, 32),
      new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }),
    );
    m.rotation.x = -PI / 2;
    m.position.set(x, 0.014, z);
    this.g.add(m);
  }
  school() {
    const [x, z] = this.L.school,
      M = this.M,
      cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 160;
    const q = cv.getContext('2d');
    q.fillStyle = '#17324a';
    q.fillRect(0, 0, 256, 160);
    q.strokeStyle = q.fillStyle = '#fff4dc';
    q.lineWidth = 5;
    q.lineCap = 'round';
    // today's lesson: which of these is the back one
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      q.beginPath();
      q.moveTo(92 + 16 * cos(a), 82 + 14 * sin(a));
      q.quadraticCurveTo(92 + 40 * cos(a + 0.3), 82 + 32 * sin(a + 0.3), 92 + 56 * cos(a), 82 + 46 * sin(a));
      q.stroke();
    }
    q.beginPath();
    q.arc(92, 80, 17, 0, TAU);
    q.stroke();
    q.strokeStyle = '#ff7fb4';
    q.beginPath();
    q.ellipse(150, 82, 17, 15, 0, 0, TAU);
    q.stroke();
    q.font = '700 40px Familjen,sans-serif';
    q.fillText('?', 196, 74);
    q.fillText('?', 212, 122);
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.NoColorSpace;
    this.put(new THREE.BoxGeometry(2.7, 1.75, 0.14), M.wood, x, 1.55, z - 0.08, { r: [-0.12, 0, 0] });
    const b = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 1.48), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }));
    b.position.set(x, 1.56, z + 0.005);
    b.rotation.x = -0.12;
    this.g.add(b);
    for (const k of [-1, 1])
      this.put(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 6), M.wood, x + k * 1.1, 0.75, z - 0.25, { r: [-0.12, 0, k * -0.08] });
    const st = new THREE.CylinderGeometry(0.3, 0.34, 0.42, 9);
    for (let i = 0; i < min(6, this.c.n); i++)
      this.put(
        st,
        [M.red, M.gold, M.teal][i % 3],
        x - 1.15 + (i % 3) * 1.15 + (i > 2 ? 0.4 : 0),
        0.2,
        z + 1.35 + (i > 2 ? 0.95 : 0),
        { s: 0.85 + 0.12 * (i % 2) },
      );
    this.solid.push({ x: x - 0.8, z, r: 0.6 }, { x: x + 0.8, z, r: 0.6 });
  }
  student() {
    // the reedling you once showed the cut to. it is still making it, and it is still wrong
    const [x, z] = this.L.student,
      A = new Actor('skit', this.g, x, z, 0.6, RIGS.skit, 0.78),
      s = { shape: { t: 'arc', r: 2.3, a: 1.9 }, flip: 0 };
    A.k = 'student';
    A.q.sword.children.forEach((c) => (c.visible = true));
    this.actors.push(A);
    let n = 0;
    A.act = (t) => {
      const u = t % 2.6,
        st = u < 0.5 ? 'pre' : u < 0.8 ? 'glint' : u < 0.95 ? 'act' : u < 1.5 ? 'rec' : 'idle';
      if (A.look != null) {
        A.o.st = 'idle';
        A.o.atk = null;
        return;
      }
      if (st !== A.o.st) {
        A.o.st = st;
        A.o.t = 0;
        A.o.atk = st === 'idle' ? null : { s, shape: s.shape };
        if (st === 'pre') s.flip = ++n % 2;
        if (st === 'act')
          this.fx.slash(A.x, 0.8, A.z, A.fa, 1.7, 1.9, s.flip ? -1 : 1, INKCOL.skit, { w: 0.6, T: 0.2, tilt: 0.9 });
      }
    };
    this.thing({
      id: 'student',
      x,
      z,
      r: 0.6,
      reach: 1.9,
      h: 2.2,
      name: () => 'A reedling, practising',
      desc: () => 'The cut is still wrong. It is entirely its own.',
      verb: () => '',
    });
  }
  // if two of them have something to say to each other, they are standing together when you arrive
  stage() {
    if (!this.act) return;
    const [lead, ...G2] = this.act.m.who.map((k) => this.who(k));
    if (!lead) return (this.act = null);
    const big = (A) => A.k === 'abbot' || A.k === 'cook' || A.k === 'toad' || A.two,
      put = [];
    G2.forEach((A, i) => {
      // beside them, on clear sand, a little behind, so that you can see both faces
      const d = big(lead) || big(A) ? 3.1 : 2.5;
      let b = null,
        bs = 1e9;
      for (let n = 0; n < 24; n++) {
        const a = (n / 24) * TAU,
          x = lead.home.x + sin(a) * d,
          z = lead.home.z + cos(a) * d;
        let c = 3 * abs(cos(a) + 0.35) + 0.12 * hypot(x, z);
        c += 14 * max(0, this.edge(x, z) - 0.86);
        for (const q of this.solid)
          if (!q.talk || q.id !== A.k) c += 2.2 * max(0, q.r + (big(A) ? 1.6 : 1) - hypot(q.x - x, q.z - z));
        for (const q of put) c += 3 * max(0, 2.8 - hypot(q.x - x, q.z - z));
        if (abs(x) < 1.8) c += 1.2; // leave the way up clear
        if (c < bs) {
          bs = c;
          b = [x, z, a];
        }
      }
      const [x, z, a] = b;
      put.push({ x, z });
      A.x = x;
      A.z = z;
      A.y = 0;
      A.guest = lead;
      A.a = atan2(lead.home.x - x, lead.home.z - z) * 0.8;
      if (A.two) {
        A.two.x = x + sin(a) * 1.5;
        A.two.z = z + cos(a) * 1.5 + 0.7;
        A.two.a = atan2(lead.home.x - A.two.x, lead.home.z - A.two.z) * 0.8;
      }
      if (A.o.st === 'kneel') A.o.st = 'idle';
      if (!i) lead.a = lead.home.a = atan2(x - lead.home.x, z - lead.home.z) * 0.6;
    });
    if (lead.k === 'puppet') lead.guest = G2[0];
  }
  prints() {
    const g = new THREE.CircleGeometry(0.13, 10);
    g.rotateX(-PI / 2);
    this.pr = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: C(this.P.line), toneMapped: false }), 110);
    this.pr.frustumCulled = false;
    this.pr.renderOrder = -1;
    const m = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < 110; i++) this.pr.setMatrixAt(i, m);
    this.pi = 0;
    this.g.add(this.pr);
  }
  // ------------------------------------------------------------ the camera shows as much as can be told apart, goes where you go, and leans in to listen
  // L.see is how much it takes in: half across, half deep. On the first evenings that is very nearly all there is
  fit() {
    const { pitch } = this.L,
      [rx, rz] = this.L.see,
      cam = this.cam,
      p = new THREE.PerspectiveCamera(cam.fov, cam.aspect, 0.5, 300),
      q = V(),
      at = (d, tz) => {
        p.position.set(0, sin(pitch) * d, tz + cos(pitch) * d);
        p.lookAt(0, 0, tz);
        p.updateMatrixWorld();
        p.updateProjectionMatrix();
      },
      Y = (x, y, z) => q.set(x, y, z).project(p).y,
      touch = document.body.dataset.dev === 'touch',
      bot = this.tall ? (touch ? -0.68 : -0.84) : -0.93,
      top = this.tall ? 0.56 : 0.58;
    let d = 12,
      tz = 0;
    for (; d < 90; d += 0.4) {
      let a = -20,
        b = 25;
      for (let i = 0; i < 18; i++) {
        tz = (a + b) / 2;
        at(d, tz);
        Y(0, 0, rz * 1.04) > bot ? (b = tz) : (a = tz);
      }
      q.set(rx * 1.05, 0, 0.12 * rz).project(p);
      if (q.x < 0.985 && Y(0, 0, -rz) < top) break;
    }
    this.view = { p: V(0, sin(pitch) * d, tz + cos(pitch) * d), l: V(0, 0, tz), d, pitch };
    this.asp = cam.aspect;
    this.dev0 = document.body.dataset.dev;
    this.cp.copy(this.view.p);
    this.cl.copy(this.view.l);
    this.at = null;
  }
  // the middle of what is looked at, for somebody standing here
  mid(x, z) {
    const { cx, cz, rx, rz, see } = this.L,
      // a little way in from the edge, so that there is always some sea round it
      ax = max(0, rx * 1.05 - see[0]),
      az = max(0, rz * 1.04 - see[1]);
    return [clamp(x, cx - ax, cx + ax), clamp(z - (this.tall ? 0.6 : 0.4), cz - az, cz + az)];
  }
  // you have just got here: the whole of it, and then down to where you are
  landed(look = true) {
    this.at = null;
    this.high = look && !this.still0() ? 1 : 0;
  }
  camera(dt, kick, shake) {
    if (abs(this.asp - this.cam.aspect) > 0.01 || this.dev0 !== document.body.dataset.dev) {
      if (this.tall !== this.cam.aspect < 0.95) {
        if (!this.say0) this.build();
      } else this.fit();
    }
    const v = this.view,
      you = this.sim().p,
      [mx, mz] = this.mid(you.x, you.z);
    // it follows softly, and looks a little ahead
    if (!this.at) this.at = { x: mx, z: mz };
    this.at.x = damp(this.at.x, mx, 3.4, dt);
    this.at.z = damp(this.at.z, mz, 3.4, dt);
    const { cx, cz, rx, rz, see } = this.L;
    let wide = 0;
    if (this.high > 0) {
      this.high = max(0, this.high - dt / 2.1);
      const u = min(1, this.high * 1.35);
      wide = u * u * (3 - 2 * u);
      if (max(rx / see[0], rz / see[1]) < 1.12) wide = 0; // it is all in the picture anyway
    }
    const back = 1 + wide * (min(this.tall ? 1.45 : 1.9, max(rx / see[0], rz / see[1]) * 1.02) - 1),
      s = (this.say0 && !(this.say0.at && this.say0.at.wide) && this.say0) || (this.close && { at: this.close, low: 1 });
    this.lean = damp(this.lean, s ? 1 : 0, 3.2, dt);
    if (s) {
      const p = this.sim().p;
      this.focus = this.focus || V();
      const w = s.at || p;
      this.focus.set((w.x * 0.65 + p.x * 0.35) * 0.92, 0.8, w.z * 0.7 + p.z * 0.3);
    }
    if (s && s.low) this.kept.frame(this.focus, this.tall, this.lean);
    const k = this.lean * (s && s.low ? 0.56 : this.tall ? 0.46 : 0.42),
      f = this.focus || v.l,
      base = V(lerp(this.at.x, cx, wide), 0, v.l.z + lerp(this.at.z, cz, wide)),
      l = V().lerpVectors(base, f, min(1, this.lean * 0.86)),
      p = V(0, sin(v.pitch - 0.06 * this.lean), cos(v.pitch - 0.06 * this.lean))
        .multiplyScalar(v.d * (1 - k) * back)
        .add(l);
    G.uMid.value.set(l.x * 0.9, max(0, l.z));
    // the sun is a very long way off, so it comes along
    const sx = this.L.sun[0] + l.x * 0.9;
    this.uSun.value = sx;
    this.sun.position.x = sx;
    this.cam.position.copy(p).add(kick);
    const q = shake * shake * 0.5;
    this.cam.position.x += (Math.random() - 0.5) * q + 0.14 * sin(G.uT.value * 0.25);
    this.cam.lookAt(l);
  }
  // ------------------------------------------------------------ walking about
  hit(x, y) {
    let b = null,
      bs = 64;
    for (const t of [...this.things, { id: 'stair', x: this.L.stair[0], z: this.L.stair[1] - 1, h: 2.4 }]) {
      const a = this.proj(t.x, 0.2, t.z),
        c = this.proj(t.x, t.h, t.z),
        cy = clamp(y, min(a[1], c[1]), max(a[1], c[1])),
        d = hypot(x - (a[0] + c[0]) / 2, y - cy);
      if (d < bs) {
        bs = d;
        b = t;
      }
    }
    return b;
  }
  // is any of something this far across likely to be in the picture?
  inView(x, z, r) {
    const d = this.cam.position.distanceTo(_v.set(x, 1.2, z)) * 0.32, // half the height of the picture, at that distance
      v = _v.project(this.cam),
      m = r / d;
    return Math.abs(v.x) < 1 + m / this.cam.aspect && v.y < 1 + m && v.y > -1 - m * 1.3;
  }
  get clock0() {
    return G.uT.value;
  }
  proj(x, y, z) {
    const v = V(x, y, z).project(this.cam);
    return [(v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight];
  }
  ground2(x, y) {
    const r = new THREE.Raycaster(),
      h = V();
    r.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), this.cam);
    return r.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), 0), h) ? h : null;
  }
  // who and what is big enough to stand in front of you
  bulk() {
    const L = this.actors.map((a) => ({ x: a.x, z: a.z, r: WIDE[a.k] || 0.75, h: a.top() - 0.3 }));
    for (const s of this.solid) if (!s.talk && s.r >= 0.85) L.push({ x: s.x, z: s.z, r: s.r, h: 2 });
    return L;
  }
  // called with this frame's input while nothing is open. returns simulation events for main.js to turn into noise
  step(i, dt) {
    const sim = this.sim(),
      p = sim.p,
      L = this.L;
    this.hold = max(0, this.hold - dt);
    let use = i.ok || i.enter || i.tech || i.atk;
    if (this.tap) {
      const t = this.hit(...this.tap),
        w = t || this.ground2(...this.tap);
      this.tap = null;
      if (w) {
        // you can point at the sea, but you stop at it
        const [x, z] = t ? [w.x, w.z] : this.inland(w.x, w.z, 0.97);
        this.goal = { t, x, z, n: 0 };
      }
      use = i.atk = i.tech = i.dash = false;
    } else if (this.press && this.input.device === 'kb') use = i.atk = false;
    if (i.guardP || hypot(i.mx, i.mz) > 0.2) this.goal = i.guardP ? this.goal : null;
    let near = this.find(p);
    // whatever you asked for is what you meant, whoever else is standing there
    const G0 = this.goal && this.goal.t;
    if (G0 && G0.use && hypot(G0.x - p.x, G0.z - p.z) < (G0.r || 0) + min(G0.reach || 1.8, 1.7)) near = G0;
    this.near = near;
    if (this.goal) {
      const g = this.goal,
        x = g.t && g.t.id !== 'stair' ? g.t.x : g.x,
        z = g.t && g.t.id !== 'stair' ? g.t.z : g.z,
        dx = x - p.x,
        dz = z - p.z,
        d = hypot(dx, dz);
      if (g.t && near === g.t && d < (g.t.r || 0) + 1.7) {
        this.goal = null;
        if (g.t.verb()) use = true;
      } else if ((!g.t && d < 0.25) || (g.n += dt) > 14) this.goal = null;
      else {
        // round the furniture. people move, so think again twice a second
        if (!g.way || g.n > g.re) {
          g.re = g.n + 0.5;
          g.way = this.route(p.x, p.z, x, z);
        }
        while (g.way.length > 1 && hypot(g.way[0][0] - p.x, g.way[0][1] - p.z) < 0.45) g.way.shift();
        const [wx, wz] = g.way[0] || [x, z],
          wd = hypot(wx - p.x, wz - p.z) || 1;
        i.mx = (wx - p.x) / wd;
        i.mz = (wz - p.z) / wd;
      }
    }
    if (use && near && near.use && near.verb() && !this.hold) {
      this.hold = 0.35;
      this.goal = null;
      p.vx = p.vz = 0;
      near.use();
      i.atk = i.tech = i.dash = i.guardP = false;
      return [];
    }
    if (this.hold) i.atk = i.dash = false;
    if (i.dash) {
      p.buf = 'dash';
      p.bufT = 0.2;
    } else if (i.atk) {
      p.buf = 'atk';
      p.bufT = 0.26;
    } else if (i.guardP) {
      p.buf = 'guard';
      p.bufT = 0.16;
    }
    i.atk = i.tech = i.dash = i.guardP = false; // spent
    i.swap = 0;
    this.acc = min(0.1, (this.acc || 0) + dt);
    while (this.acc >= DT) {
      this.acc -= DT;
      sim.stepPlayer(i);
      for (const s of this.solid) {
        const dx = p.x - s.x,
          dz = p.z - s.z,
          d = hypot(dx, dz) || 0.01,
          m = s.r + 0.55 - d;
        if (m > 0) {
          p.x += (dx / d) * m;
          p.z += (dz / d) * m;
        }
      }
      const e = this.edge(p.x, p.z),
        E = abs(p.x - L.stair[0]) < 1.7 && p.z < 0 ? 1.3 : 1.045;
      if (e > E) [p.x, p.z] = this.inland(p.x, p.z, E);
      if (abs(p.x - L.stair[0]) < 1.9 && p.z < L.stair[1] + 0.75) {
        this.leave('up');
        break;
      }
    }
    // prints
    const l = this.last;
    if (!l || hypot(p.x - l.x, p.z - l.z) > 0.5) {
      const sd = (this.sd = -(this.sd || 1));
      if (l && this.edge(p.x, p.z) < 0.94) {
        const m = new THREE.Matrix4();
        for (const k of [-0.42, 0.42]) {
          m.makeTranslation(p.x + cos(p.a) * k + sd * 0.1, 0.01, p.z - sin(p.a) * k);
          this.pr.setMatrixAt(this.pi, m);
          this.pi = (this.pi + 1) % 110;
        }
        this.pr.instanceMatrix.needsUpdate = true;
      }
      if (this.edge(p.x, p.z) > 0.985) this.fx.burst(p.x, 0.1, p.z, 3, 0, TAU, 1.4, this.P.foam, { up: 2.4, s: 0.07, T: 0.4 });
      this.last = { x: p.x, z: p.z };
    }
    const ev = sim.ev;
    sim.ev = [];
    for (const v of ev)
      if (v.k === 'swing') {
        const a = this.actors.find((q) => q.k !== 'kid' && MASTERS[q.k] && hypot(q.x - p.x, q.z - p.z) < 5);
        if (a && !(this.quip > 0)) {
          this.quip = 2.6;
          this.mutter(a, T.cutLine(a.k, this.swings++));
          (a.q.kick || (() => {})).call(a.q, -2);
        }
      }
    return ev;
  }
  // a plain search over half-steps of sand, then the corners taken off
  route(x0, z0, x1, z1) {
    const q = 0.5,
      { cx, cz } = this.L,
      W = 128,
      at = (x, z) => (Math.round((z - cz) / q) + 64) * W + Math.round((x - cx) / q) + 64,
      clear = (x, z) => this.solid.every((s) => hypot(s.x - x, s.z - z) > min(s.r + 0.62, hypot(s.x - x1, s.z - z1) + 0.01)),
      from = new Map(),
      goal = at(x1, z1);
    let open = [at(x0, z0)],
      best = open[0],
      bd = 1e9;
    from.set(open[0], -1);
    const pt = (n) => [((n % W) - 64) * q + cx, (Math.floor(n / W) - 64) * q + cz];
    while (open.length && best !== goal) {
      const nx = [];
      for (const n of open)
        for (const m of [n + 1, n - 1, n + W, n - W, n + W + 1, n + W - 1, n - W + 1, n - W - 1]) {
          if (from.has(m)) continue;
          const [x, z] = pt(m);
          if ((this.edge(x, z) > 1.02 && m !== goal) || !clear(x, z)) continue;
          from.set(m, n);
          nx.push(m);
          const d = hypot(x - x1, z - z1);
          if (d < bd) {
            bd = d;
            best = m;
          }
        }
      open = nx;
    }
    const P = [];
    for (let n = best; n !== -1; n = from.get(n)) P.unshift(pt(n));
    P.shift();
    // go to the furthest point you can see
    const see = (b) => {
      const d = hypot(b[0] - x0, b[1] - z0);
      for (let u = 0; u < d; u += 0.3) if (!clear(lerp(x0, b[0], u / d), lerp(z0, b[1], u / d))) return false;
      return true;
    };
    let i = 0;
    for (let j = P.length - 1; j > 0; j--)
      if (see(P[j])) {
        i = j;
        break;
      }
    return P.length ? P.slice(i) : [[x1, z1]];
  }
  find(p) {
    let b = null,
      bs = 1e9;
    for (const t of this.things) {
      const d = hypot(t.x - p.x, t.z - p.z);
      if (d > (t.r || 0) + (t.reach || 1.8)) continue;
      // somebody comes before something
      const f = d - (t.r || 0) - 0.4 * cos(atan2(t.x - p.x, t.z - p.z) - p.a) - (t.talk ? 0.45 : 0);
      if (f < bs) {
        bs = f;
        b = t;
      }
    }
    return b;
  }
  // ------------------------------------------------------------ talking
  talkTo(k) {
    const p = this.sim().p;
    if (this.act && !this.act.done && this.act.m.who.includes(k)) {
      const m = this.act.m;
      this.act.done = true;
      T.saw(this.S, m.id);
      m.who.forEach((q) => (this.who(q).look = null));
      return this.speak(
        m.lines.map(([w, t]) => ({ w: w || null, t })),
        this.who(m.who[0]),
        null,
      );
    }
    if (this.story && this.story.talk(k)) return;
    if (this.asks && this.asks(k)) return; // somebody with a slate
    const r = T.talk(this.c, k),
      A = this.who(k);
    this.S.walk = k; // the last person you spoke to is the one who walks you to the stair
    // they turn to you, but never so far that you lose their face
    const to = (q) => clamp(atan2(p.x - q.x, p.z - q.z), -1.7, 1.7);
    A.look = to(A);
    if (A.two) A.two.look = to(A.two);
    p.a = atan2(A.x - p.x, A.z - p.z);
    this.speak(this.parse(r.lines, k), A, k);
  }
  parse(L, k) {
    return L.map((l) =>
      typeof l !== 'string'
        ? l
        : l[0] === '*'
          ? { w: null, t: l.slice(1, -1) }
          : l.startsWith('2:')
            ? { w: k + '2', t: l.slice(2) }
            : { w: k, t: l },
    );
  }
  // then: called once, when it is over, however it ended
  speak(lines, at, k, then) {
    this.save();
    this.say0 = { L: lines, i: -1, at, k, then };
    this.show('talk');
    this.audio.play('ui');
    this.next(true);
  }
  next(first) {
    const s = this.say0;
    if (!s || s.ask || (!first && s.age < 0.12)) return;
    if (!first && this.tale.busy) return this.tale.finish(); // one press for the rest of the line, one more to go on
    s.i++;
    const l = s.L[s.i];
    if (!l) return this.endSay();
    if (!first) this.audio.play('ui');
    s.age = 0;
    const O = $('talk-o');
    O.replaceChildren();
    $('talk-go').hidden = false;
    if (l.ask) {
      s.ask = true;
      $('talk-go').hidden = true;
      l.ask.forEach(([t, L, m, f], i) => {
        const b = document.createElement('button');
        b.textContent = t;
        if (!i) b.dataset.first = 1;
        b.onclick = () => {
          s.ask = false;
          s.age = 1;
          if (m) this.S.mem[m] = this.S.day;
          if (f) f();
          this.save();
          s.L = [...s.L.slice(0, s.i + 1), ...this.parse(L, s.k), ...s.L.slice(s.i + 1)];
          this.next();
        };
        O.append(b);
      });
      if (this.input.device !== 'touch') O.firstChild.focus({ preventScroll: true });
      return;
    }
    if (l.gift) {
      T.give(this.c, s.k, l.gift);
      const g = T.GIFTS[l.gift];
      this.giftUI();
      this.audio.play('charge');
      this.line(null, `${g.name}. ${g.desc}.`, 'gift');
      return;
    }
    this.line(l.w, l.t);
  }
  line(w, t, cls = '') {
    const s = this.say0,
      b = $('talk-b');
    s.w = w;
    const A = w && (this.who(w) || this.who(w.replace(/2$/, '')));
    s.who = A || s.at;
    s.hand = w === 'puppet2';
    $('talk-n').textContent = w
      ? w === 'puppet2'
        ? 'The hand'
        : w === 'kid' && this.kidName
          ? this.kidName()
          : w === 'kid0' && this.kidName
            ? this.kidName(1)
            : (MASTERS[w.replace(/2$/, '')] || { name: w === 'pell' ? 'Pell' : w === 'rest' ? 'The Rest of You' : '' }).name
      : '';
    $('talk-n').hidden = !w;
    $('talk-n').style.background =
      w === 'thread2' || w === 'puppet2' ? '' : '#' + C(HOT[w] ?? INKCOL[w] ?? 0x1b0d2b).getHexString();
    $('talk-n').className =
      w && !['thread2', 'puppet2'].includes(w) && C(HOT[w] ?? INKCOL[w] ?? 0).getHSL({}).l > 0.6 ? 'd ink' : 'd';
    this.tale.tell([{ el: $('talk-t'), who: w, text: t }], () => A && A.q.kick && A.q.kick(0.8));
    b.style.minWidth = w ? min($('talk-n').offsetWidth + 34, innerWidth - 24) + 'px' : '';
    b.className = cls || (w ? '' : 'aside');
    void b.offsetWidth;
    b.classList.add('pop');
    if (A && A.q.kick) A.q.kick(1.6);
    this.place();
  }
  // the bubble sits over whoever is talking, and never off the screen
  place() {
    const s = this.say0;
    if (!s) return;
    const b = $('talk-b'),
      A = s.who,
      W = innerWidth,
      H = innerHeight;
    if (!A) return;
    let q = s.hand ? this.proj(A.x, A.top() + 1.9 * A.S, A.z - 0.8) : this.proj(A.x, A.top(), A.z);
    const w = b.offsetWidth,
      h = b.offsetHeight,
      pad = 12,
      x = clamp(q[0] - w * 0.3, pad, W - w - pad);
    let y = q[1] - h - 20;
    const under = y < pad;
    if (under) y = pad;
    y = min(y, H - h - pad);
    b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    $('talk-i').style.left = clamp(q[0] - x, 22, w - 22) + 'px';
    $('talk-i').hidden = !s.w || under;
  }
  endSay() {
    const s = this.say0;
    this.say0 = null;
    this.tale.stop();
    this.actors.forEach((a) => (a.look = null));
    this.show(null);
    this.hold = 0.3;
    this.save();
    this.fresh();
    if (this.tall !== this.cam.aspect < 0.95) this.build();
    if (s && s.then) s.then();
    return s;
  }
  // walk away in the middle. they will not mind, and you will not hear it again
  skip() {
    const s = this.say0;
    if (!s) return;
    for (const l of s.L.slice(s.i + 1)) if (l.gift) T.give(this.c, s.k, l.gift);
    this.giftUI();
    this.endSay();
  }
  mutter(A, t) {
    const e = $('sh-mut');
    e.textContent = t.replace(/^\*|\*$|^2:/g, '');
    if (t[0] !== '*') sound(pace(A.k, e.textContent), e.textContent);
    e.className = '';
    void e.offsetWidth;
    e.className = 'on';
    this.mut = { A, t: 2.4 };
  }
  giftUI() {
    const g = T.GIFTS[this.S.gift],
      e = $('sh-gift');
    e.hidden = !g;
    if (g) {
      e.firstChild.textContent = g.name;
      e.lastChild.textContent = g.desc;
    }
  }
  // ------------------------------------------------------------ leaving
  leave(way) {
    const run = this.store.get().run,
      p = this.sim().p;
    this.goal = null;
    p.vx = p.vz = 0;
    p.st = 'free';
    p.buf = null;
    if (!run) return this.up(way === 'rush' ? 'rush' : 'new');
    // there is a hunt half done. ask, once
    const O = $('sa-o'),
      opt = (t, d, f, first) => {
        const b = document.createElement('button');
        b.className = 'opt';
        if (first) b.dataset.first = 1;
        const B = document.createElement('b'),
          S = document.createElement('span');
        B.textContent = t;
        S.textContent = d;
        b.append(B, S);
        b.onclick = f;
        return b;
      },
      back = () => {
        this.show(null);
        this.hold = 0.3;
        if (way === 'up') {
          p.z = this.L.stair[1] + 2;
          p.a = 0;
        }
      },
      F = FLOORS[run.floor] || FLOORS[0];
    const go = (k) => () => {
      this.show(null);
      this.up(k);
    };
    O.replaceChildren(
      ...(way === 'rush'
        ? [
            opt('Five courses', run.road ? 'Leave the coast for good.' : `Leave ${F.name} for good.`, go('rush'), 1),
            opt('Not yet', 'Your hunt keeps.', back),
          ]
        : [
            opt(
              'Carry on',
              run.road
                ? 'You were part of the way along the coast.'
                : run.upper
                  ? `${upName(run)}, above the chair.`
                  : `${F.name}, floor ${run.floor + 1} of ${this.story && this.story.t.open.door != null ? 8 : 5}.`,
              go('cont'),
              this.from !== 'new',
            ),
            opt('Start again', 'From the bottom, with nothing in you.', go('new'), this.from === 'new'),
            opt('Not yet', 'Stay a while.', back),
          ]),
    );
    this.askBack = back;
    this.show('shask');
  }
  // ------------------------------------------------------------ every frame
  draw(dt) {
    const p = this.sim().p,
      t = G.uT.value;
    for (const f of this.run) f(t, dt);
    this.tick0 = ((this.tick0 || 0) + 1) % 6;
    for (const A of this.actors) {
      A.act && !(A.guest && A.k !== 'puppet' && A.k !== 'lamp') && A.act(t, dt);
      // the first time anybody is drawn is the slowest there will ever be, so they come two at a time, the nearest first
      if (!A.born && this.babes.indexOf(A) > 1) {
        A.w.visible = A.w.matrixWorldAutoUpdate = false;
        continue;
      }
      // whoever is out of the picture is neither moved nor drawn
      const near = !A.born || this.inView(A.x, A.z, 3.4);
      if (A.w.visible !== near) A.w.visible = A.w.matrixWorldAutoUpdate = near;
      // on a slow machine whoever you are not standing next to moves in twos and threes, which at that size nobody can see
      A.owed = (A.owed || 0) + dt;
      const n = this.slowly ? this.slowly() : 0,
        far = n && !this.say0 && hypot(A.x - p.x, A.z - p.z) > 5.5;
      if (near && (!A.freeze || !A.born) && (!far || (this.tick0 + (A.nth ||= this.actors.indexOf(A) + 1)) % (n + 1) === 0)) {
        A.update(A.freeze ? 0.001 : min(0.05, A.owed));
        A.owed = 0;
      }
      A.born = 1;
    }
    if (this.babes.length) this.babes = this.babes.slice(2);
    // on a machine that minds, not until the picture has come down to you, and then well apart
    else if (
      this.late.length &&
      (this.wait0 = (this.wait0 || 0) + 1) > (this.slowly && this.slowly() ? (this.high > 0 ? 1e9 : 10) : 2)
    )
      ((this.wait0 = 0), this.tardy());
    let lo = 0;
    for (const q of this.trace) if (hypot(q.x - p.x, q.z - p.z) < 2.3) lo = 0.34;
    this.low = damp(this.low, lo, 4, dt);
    if (this.say0) {
      this.say0.age += dt;
      this.place();
    }
    this.hud(dt);
  }
  hud(dt) {
    const open = this.panel(),
      n = !open && this.near,
      tag = this.tag;
    if (n) {
      const v = n.verb(),
        k = [n.id, v, n.desc(), n.name(), this.input.device].join('|');
      if (k !== this.tk) {
        this.tk = k;
        const [b, d] = [tag.firstElementChild, tag.lastElementChild];
        b.replaceChildren();
        if (v) {
          const key = document.createElement('kbd');
          key.textContent = { kb: this.input.LABEL.kb.tech, pad: this.input.LABEL.pad.ok, touch: 'Tap' }[this.input.device];
          b.append(key, v, ' ');
        }
        const s = document.createElement('strong');
        s.textContent = v ? n.name().replace(/^The /, 'the ') : n.name();
        b.append(s);
        d.textContent = n.desc();
        d.hidden = !n.desc();
        $('t-atk').textContent = v ? v.split(' ')[0] : 'Cut';
      }
      const q = this.proj(n.x, n.h + 0.25, n.z),
        w = tag.offsetWidth,
        h = tag.offsetHeight;
      if (this.tall && this.input.device === 'touch') {
        // held upright there is no room among them, and there is plenty in the water
        const R = document.body.dataset.hand === 'left' ? innerWidth - w - 14 : 14;
        tag.style.transform = `translate(${R}px,${innerHeight - h - 40}px)`;
      } else
        tag.style.transform = `translate(${clamp(q[0] - w / 2, 10, innerWidth - w - 10)}px,${clamp(q[1] - h - (n.new && n.new() ? 34 : 6), 10, innerHeight - h - 10)}px)`;
    } else if (this.tk) {
      this.tk = null;
      $('t-atk').textContent = 'Cut';
    }
    tag.classList.toggle('on', !!n);
    // a mark over whoever has something new, a gold one over whoever matters today, and the way up (firstshore.js)
    if (this.about) this.about.marks(this.dots, open);
    if (this.dim !== !!open) $('sh-up').style.opacity = this.marks.style.opacity = (this.dim = !!open) ? 0 : 1;
    if (this.nameT > 0 && (this.nameT -= dt) <= 0) $('sh-name').className = '';
    if (open) $('sh-name').className = '';
    this.quip = max(0, (this.quip || 0) - dt);
    if (this.mut) {
      const m = this.mut,
        q = this.proj(m.A.x, m.A.top(), m.A.z),
        e = $('sh-mut'),
        w = e.offsetWidth;
      e.style.transform = `translate(${clamp(q[0] - w / 2, 10, innerWidth - w - 10)}px,${max(10, q[1] - e.offsetHeight - 40)}px)`;
      if ((m.t -= dt) < 0) {
        e.className = '';
        this.mut = null;
      }
    }
  }
}
