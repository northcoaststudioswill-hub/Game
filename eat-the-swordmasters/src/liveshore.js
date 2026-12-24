// The shore, today: what hour it is and what it is doing, what the tide left, an evening if there is one, what is hidden there, the tin, and the light.
// Everything that stands on the sand asks for its place through place(), in one line, so that whoever lays the shore out only has to change that.
import * as THREE from 'three';
import { C, V, G, ink, part, ball, lathe, TAU, damp, clamp } from './gfx.js';
import { AIRS } from './world.js';
import { spot, LIKES } from './keepsakes.js';
import { ENDS, sign } from './taleshore.js';
import { MASTERS } from './data.js';
import { homes } from './shoretalk.js';
import * as R from './liverules.js';
import * as T from './livetalk.js';
import { evening, script } from './liveevenings.js';
import { overShore, splash } from './livesky.js';
const { sin, cos, PI, hypot, atan2, max, min, abs, floor, random } = Math;
const cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n),
  box = (a, b, c) => new THREE.BoxGeometry(a, b, c),
  cone = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n);
// ---------------------------------------------------------------- the one place that says where any of it goes. [quarter, how much room], as in keepsakes.js: the map is firstplots.js
Object.assign(LIKES, {
  tin: ['foot', 0.45],
  tide: ['front', 0.5],
  shells: ['front', 1.5],
  easel: ['fire', 0.6],
  crab: ['front', 0.4],
});
const place = (S, id) => spot(S, id);
// the edge of the sand straight behind (or in front of) somewhere, or straight across from it, and d further out than that
const brink = (S, x, z, sx, sz, d) => {
  const { cx, cz, rx, rz } = S.L;
  if (sz) x = clamp(x, cx - rx * 0.84, cx + rx * 0.84);
  else z = clamp(z, cz - rz * 0.86, cz + rz * 0.86);
  for (let i = 0; i < 400 && S.edge(x, z) < 1; i++) ((x += sx * 0.1), (z += sz * 0.1));
  return [x + sx * d, z + sz * d];
};
// which way the sea is, from the edge of it
const out = (S, x, z) => {
  const { cx, cz, rx, rz } = S.L,
    g = (v, r) => (Math.sign(v) * abs(v / r) ** 1.7) / r;
  return atan2(g(x - cx, rx), g(z - cz, rz));
};
// the end of the rocks, off the sand, where a light would go
const rocks = (S) => (S.tall ? brink(S, -4, -7.9, -1, 0, 0.2) : brink(S, -14, -4, 0, -1, 0.9));
// who came in by it: [where along, which side, how far out]. Everybody who lives by the water was there first
const MOORED = {
  wide: [[-10.4, -1, 1.7], [-6.6, -1, 1.5], [7.9, -1, 1.5], [-8.2, 1, 0.9], [9.6, 1, 0.9], [17.8, -1, 1.7], [20.4, -1, 1.5]],
  tall: [[-11.6, -1, 0.9], [-3.6, 1, 0.9], [0.6, -1, 0.9], [10.2, 1, 0.8], [8.6, -1, 0.8], [17.4, 1, 0.8], [23.0, -1, 0.9]],
}; // prettier-ignore

export class Shoreside {
  constructor(live) {
    this.live = live;
    this.c = live.c;
    this.run = [];
  }
  get L() {
    return this.live.L;
  }
  home(S = this.c.shore()) {
    return homes(S.S, this.c.led());
  }
  // ------------------------------------------------------------ today
  // looked at once a day, before anything is built
  today(S) {
    const day = S.S.day;
    if (this.day === day && this.st === S.S) return;
    this.day = day;
    this.st = S.S;
    this.eve = this.c.has('leve') ? evening(this.L, this.home(S), day) : null;
    if (this.eve) this.live.save();
  }
  air(S) {
    if (this.live.force) return this.live.force;
    this.today(S);
    const q = R.shoreAir(this.c.homes() < 2 ? 1 : S.S.day, this.L.s, this.eve && this.eve.air);
    if (this.c.homes() < 2) Object.assign(q, { h: 'dusk', w: 'clear' }); // the first time you see it, it is as it was drawn
    return { ...q, a: S.S.day % 2 ? 1 : -1 };
  }
  // ------------------------------------------------------------ the shore has been built, but for this
  build(S) {
    this.S = S;
    const a = (this.a = this.air(S)),
      L = this.L;
    S.run.push(...overShore(S, S.P, a));
    this.tin = this.shells = this.crab = this.big = null;
    this.quiet = this.laps = this.skims = 0;
    this.lapA = null;
    if (!this.c.homes()) return;
    this.gulls(S);
    if (this.c.has('llight')) {
      if (!L.light) ((L.light = { i: 0, up: 0, day: S.S.day, n: 0 }), this.live.save());
      this.tower(S);
    }
    if (this.c.has('ltide')) {
      this.shell(S);
      this.brought(S);
    }
    if (this.c.has('leve')) this.easel(S);
    if (R.hidden('shore', a, { ...L.pins, bird: 1, corner: 1, star: 1, skim: 1, round: 1 })) this.crabs(S);
    if (this.c.has('ltin')) this.box(S);
    if (this.eve && !L.eve[this.eve.id + '_' + S.S.day]) this.gather(S);
    this.after(S);
    if (L.big) this.hump(S);
  }
  thing(o) {
    return this.S.thing({ talk: 1, r: 0.35, reach: 1.7, h: 1.3, desc: () => '', verb: () => 'Look at', new: () => false, ...o });
  }
  say(lines, at, then) {
    this.S.speak(
      lines.map((l) => (typeof l === 'string' ? { w: null, t: l.replace(/^\*(.*)\*$/, '$1') } : l)),
      { x: at.x, z: at.z, S: 1, q: {}, top: at.top || (() => at.h || 1.2), wide: at.wide },
      null,
      then,
    );
  }
  // birds that live here. They let you get quite near
  gulls(S) {
    if (this.a.w === 'rain' || S.calm) return;
    const M = S.M;
    for (let i = 0; i < 3; i++) {
      const u = 2.2 + i * 1.7 + S.S.day,
        g = new THREE.Group(),
        [bx, bz] = S.rim(atan2(sin(u), abs(cos(u))), 0.88),
        b = { x: bx, z: bz, fly: 0, a: u, w: 1 + i };
      g.add(part(ball(0.2, 9, 7), M.cream, { p: [0, 0.34, 0], s: [0.8, 0.75, 1.35] }), part(ball(0.12, 8, 6), M.cream, { p: [0, 0.6, 0.2] }), part(cone(0.05, 0.2, 4), M.gold, { p: [0, 0.58, 0.38], r: [PI / 2, 0, 0], sh: false }), part(cyl(0.02, 0.02, 0.3, 4), M.ink, { p: [0, 0.12, 0], sh: false })); // prettier-ignore
      const wing = part(box(1.0, 0.04, 0.24), M.cream, { p: [0, 0.42, 0], sh: false });
      g.add(wing);
      S.g.add(g);
      S.run.push((t, dt) => {
        const p = S.sim().p,
          d = hypot(p.x - b.x, p.z - b.z);
        if (d < 2.2 && !b.fly) ((b.fly = 0.01), (b.a = atan2(b.x - p.x, b.z - p.z)), this.c.A.play('dash'));
        if (b.fly) {
          b.fly += dt;
          b.x += sin(b.a) * 6 * dt;
          b.z += cos(b.a) * 4 * dt;
          if (b.fly > 5) ((b.fly = 0), (b.a += 2.2), ([b.x, b.z] = S.rim(atan2(sin(b.a), abs(cos(b.a))), 0.88)));
        } else if ((b.w -= dt) < 0) ((b.w = 1.5 + random() * 4), (b.a += (random() - 0.5) * 2.4));
        else if (b.w < 0.5) ((b.x += sin(b.a) * dt * 0.9), (b.z += cos(b.a) * dt * 0.9));
        const e = S.edge(b.x, b.z);
        if (!b.fly && e > 0.97) (([b.x, b.z] = S.inland(b.x, b.z, 0.96)), (b.a += PI));
        g.position.set(b.x, b.fly ? min(7, b.fly * 3.2) : b.w < 0.5 ? 0.06 * abs(sin(t * 16)) : 0, b.z);
        g.rotation.y = b.a;
        wing.visible = !!b.fly;
        wing.scale.x = 1 + 0.5 * sin(t * 24);
        g.visible = b.fly < 3.4;
      });
    }
  }
  // ------------------------------------------------------------ what the tide left
  brought(S) {
    const L = this.L,
      i = R.tide(L, this.date || new Date().toDateString().slice(4));
    this.live.save();
    if (i == null) return;
    const [name, line, who, says] = T.BROUGHT[i],
      [x, z] = place(S, 'tide'),
      g = new THREE.Group(),
      M = S.M,
      cs = [M.red, M.gold, M.teal, M.cream, M.pink, M.blue],
      k = i % 6;
    // whatever it is, it has some weed on it
    if (k === 0) g.add(part(cyl(0.22, 0.3, 0.62, 10), cs[i % 5], { p: [0, 0.3, 0], r: [0.3, 0, 0.5] }));
    else if (k === 1) g.add(part(ball(0.34, 12, 9), cs[i % 5], { p: [0, 0.26, 0], s: [1.2, 0.8, 1] }));
    else if (k === 2) g.add(part(box(0.86, 0.14, 0.6), cs[i % 5], { p: [0, 0.16, 0], r: [0.12, 0.4, 0.1] }));
    else if (k === 3) g.add(part(new THREE.TorusGeometry(0.3, 0.11, 8, 18), cs[i % 5], { p: [0, 0.32, 0], r: [1.1, 0.3, 0] }));
    else if (k === 4) g.add(part(cyl(0.07, 0.09, 1.2, 8), cs[i % 5], { p: [0, 0.16, 0], r: [0, 0, 1.45] }), part(ball(0.2, 9, 7), cs[(i + 2) % 5], { p: [-0.55, 0.2, 0] })); // prettier-ignore
    else g.add(part(lathe([[0, 0], [0.24, 0.02], [0.32, 0.3], [0.16, 0.5], [0.2, 0.62], [0, 0.62]], 12), cs[i % 5], { r: [0, 0, 0.7], p: [0.2, 0.18, 0] })); // prettier-ignore
    for (let j = 0; j < 3; j++)
      g.add(part(cone(0.06, 0.7, 5), M.dark, { p: [0.2 - j * 0.2, 0.12, 0.24], r: [PI / 2 - 0.2, 0, j - 1], sh: false }));
    g.position.set(x, 0, z);
    S.g.add(g);
    const o = this.thing({
      id: 'tidething', x, z, r: 0.25, h: 0.9, name: () => name, desc: () => 'The tide has left something', verb: () => (g.visible ? 'Look at' : ''), new: () => g.visible,
      use: () => {
        const at = who && this.home().includes(who) ? S.who(who) : null,
          got = () => {
            L.tide.got = 1;
            L.owe.push(['heal', 'hp', 'charge'][i % 3]);
            this.live.save();
            g.visible = false;
            S.fresh();
          },
          give = says ? S.parse(says.split('|').map((q, n) => (n && !q.startsWith('2:') && who !== 'thread' ? q : q)), who) : []; // prettier-ignore
        this.say([line, { ask: at ? [[`Show it to ${MASTERS[who].name.replace(/^The /, 'the ')}`, give, null, () => (got(), (at.look = atan2(S.sim().p.x - at.x, S.sim().p.z - at.z)))], ['Throw it back', ['*You throw it back. You look round. It is by your foot.*']]] : [['Pick it up', who ? T.NOBODYS : [says], null, got], ['Leave it', ['*It is quite all right where it is.*']]] }], o); // prettier-ignore
      },
    }); // prettier-ignore
  }
  // ------------------------------------------------------------ five shells. They only do what you would expect. Somebody up on the stair does the same five, first thing
  shell(S) {
    const [x, z] = place(S, 'shells'),
      NOTES = [4, 5, 6, 7, 9],
      sh = lathe([[0, 0], [0.4, 0.05], [0.46, 0.26], [0.3, 0.42], [0.32, 0.5], [0.18, 0.66], [0.19, 0.72], [0, 0.98]], 11), // prettier-ignore
      m = NOTES.map((n, i) => S.put(sh, [S.M.pink, S.M.cream, S.M.gold, S.M.cream, S.M.red][i], x + (i - 2) * 0.72, 0, z + 0.1 * abs(i - 2), { s: 0.92 - i * 0.1, r: [0.2, i, 0.25], dyn: 1 })); // prettier-ignore
    this.shells = { x, z, m, NOTES, w: [0, 0, 0, 0, 0], got: [], call: 3, at: -1, ask: [2, 3, 1, 0, 2].map((n, i) => (n + this.L.s + i * ((this.L.s >> 3) % 3)) % 5) }; // prettier-ignore
    NOTES.forEach((n, i) => this.thing({ id: 'shell' + i, talk: 0, x: x + (i - 2) * 0.72, z, r: 0.1, reach: 1.2, h: 0.9, slim: 0.5, name: () => T.SHELLS.name, desc: () => T.SHELLS.desc, verb: () => 'Knock on', use: () => this.note(i) })); // prettier-ignore
    if (!R.PIN.bird || this.L.pins.bird || !this.L.pins.egg || !['dawn', 'day'].includes(this.a.h)) return;
    // one of them has a great deal to say for itself
    const [sx, sz] = S.L.stair,
      g = new THREE.Group();
    g.add(part(ball(0.24, 10, 8), S.M.gold, { s: [0.9, 1, 1.1] }), part(cone(0.07, 0.26, 4), S.M.red, { p: [0, 0.02, 0.32], r: [PI / 2, 0, 0], sh: false }), part(ball(0.05, 6, 5), S.M.ink, { p: [0.12, 0.1, 0.2], sh: false })); // prettier-ignore
    g.position.set(sx + 1.5, 2.1, sz - 1.6);
    S.g.add(g);
    this.bird = g;
  }
  note(i) {
    const H = this.shells;
    H.w[i] = 1;
    this.c.A.play('lnote', { f: R.pitch(H.NOTES[i]) });
    H.got = [...H.got, i].slice(-5);
    if (this.L.pins.egg && !this.L.pins.bird && ['dawn', 'day'].includes(this.a.h) && H.got.join() === H.ask.join())
      this.found('bird');
  }
  // ------------------------------------------------------------ a picture of all this
  easel(S) {
    const [x, z] = place(S, 'easel'),
      cv = document.createElement('canvas'),
      M = S.M,
      L = this.L,
      hx = (c) => '#' + C(c).getHexString();
    cv.width = 192;
    cv.height = 128;
    const q = cv.getContext('2d'),
      P = S.P,
      n = min(9, this.home(S).length);
    q.fillStyle = hx(P.sky);
    q.fillRect(0, 0, 192, 128);
    q.fillStyle = hx(P.sun);
    q.beginPath();
    q.arc(40 + ((S.S.day * 23) % 110), 40, 20, 0, TAU);
    q.fill();
    q.fillStyle = hx(P.sea);
    q.fillRect(0, 52, 192, 80);
    q.fillStyle = hx(P.sand);
    q.beginPath();
    q.ellipse(96, 98, 84, 34, 0, 0, TAU);
    q.fill();
    for (let i = 0; i < n; i++) {
      q.fillStyle = ['#ff3b2f', '#3b57b0', '#23c7c0', '#ffc93d', '#ff7fb4'][i % 5];
      q.beginPath();
      q.ellipse(38 + ((i * 53) % 118), 86 + ((i * 29) % 26), 6, 10, 0, 0, TAU);
      q.fill();
    }
    q.lineWidth = 2;
    q.strokeStyle = '#1b0d2b';
    q.fillStyle = '#8a3cf0';
    q.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU,
        r = 9 + 3 * max(0, sin(a * 8));
      q[i ? 'lineTo' : 'moveTo'](150 + r * sin(a), 74 + r * cos(a));
    }
    if (L.pins.corner) q.fill();
    else q.setLineDash([3, 3]);
    q.stroke();
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.NoColorSpace;
    for (const [e, r] of [
      [-0.45, 0.14],
      [0.45, -0.14],
    ])
      S.put(cyl(0.05, 0.06, 2.1, 6), M.wood, x + e, 0.95, z, { r: [-0.14, 0, r] });
    S.put(box(1.72, 1.2, 0.08), M.wood, x, 1.42, z + 0.02, { r: [-0.14, 0, 0] });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.04), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }));
    m.position.set(x, 1.43, z + 0.075);
    m.rotation.x = -0.14;
    S.g.add(m);
    S.solid.push({ x, z, r: 0.5 });
    const o = this.thing({
      id: 'easel', x, z, r: 0.5, h: 2.2, name: () => T.EASEL.name, desc: () => T.EASEL.desc,
      use: () => {
        const can = L.pins.pencil && !L.pins.corner,
          say = can ? T.EASEL.look[2] : L.pins.corner ? '*It is the beach. Everybody is in it. You are the one at the back.*' : T.EASEL.look[S.S.day % 2];
        this.say(can ? [say, { ask: [[T.EASEL.put, [], null, () => (this.pic = 1)], [T.EASEL.leave, []]] }] : [say], o, () => this.pic && ((this.pic = 0), this.found('corner'), S.build())); // prettier-ignore
      },
    }); // prettier-ignore
  }
  // ------------------------------------------------------------ a crab, going somewhere
  crabs(S) {
    const [x, z] = place(S, 'crab'),
      M = S.M,
      g = new THREE.Group();
    g.add(part(ball(0.3, 11, 7), M.red, { p: [0, 0.24, 0], s: [1.25, 0.62, 0.9] }));
    for (const e of [-1, 1]) {
      g.add(
        part(ball(0.12, 8, 6), M.red, { p: [e * 0.42, 0.3, 0.2] }),
        part(ball(0.05, 6, 5), M.ink, { p: [e * 0.1, 0.5, 0.14], sh: false }),
      );
      for (let i = 0; i < 3; i++)
        g.add(part(cyl(0.03, 0.04, 0.4, 5), M.red, { p: [e * 0.4, 0.12, -0.16 + i * 0.13], r: [0, 0, e * 0.9], sh: false }));
    }
    // seven of them, on its back, in a pile
    for (let i = 0; i < 7; i++)
      g.add(
        part(box(0.13, 0.09, 0.34), [M.pink, M.cream][i % 2], {
          p: [0.07 * sin(i * 2), 0.42 + i * 0.06, 0],
          r: [0, i, 0],
          sh: false,
        }),
      );
    S.g.add(g);
    this.crab = { g, x, z, a: atan2((x - S.L.cx) / S.L.rx, (z - S.L.cz) / S.L.rz), n: 0, go: 0, gone: 0 };
  }
  // ------------------------------------------------------------ the tin
  box(S) {
    const L = this.L,
      [x, z] = place(S, 'tin'),
      M = S.M,
      n = R.count(L);
    S.put(ball(0.5, 9, 6), M.stone, x, 0.02, z, { s: [1.2, 0.5, 0.95] });
    S.put(cyl(0.3, 0.3, 0.24, 16), M.teal, x, 0.36, z, {});
    S.put(cyl(0.31, 0.31, 0.05, 16), M.gold, x, 0.47, z, { sh: false });
    const h = new THREE.Group();
    h.add(part(cyl(0.03, 0.03, 0.24, 5), M.ink, { p: [0.12, 0, 0], r: [0, 0, PI / 2], sh: false }), part(ball(0.06, 7, 5), M.red, { p: [0.24, 0.08, 0], sh: false })); // prettier-ignore
    h.position.set(x + 0.3, 0.36, z);
    S.g.add(h);
    const o = this.thing({
      id: 'tin', x, z, r: 0.35, h: 0.9, name: () => T.TIN.name, desc: () => T.TIN.desc(n), verb: () => (this.wound ? '' : 'Wind'), new: () => L.said.tin !== n,
      use: () => {
        const first = L.said.tin == null,
          dark = this.a.h === 'night';
        L.said.tin = n;
        this.live.save();
        if (R.full(L) && dark && !L.big) return this.rise();
        this.wind(h);
        this.say(first ? T.TIN.first : [R.full(L) ? (L.big ? T.TIN.heard : T.TIN.full) : n * 3 > R.PINS.length * 2 ? T.TIN.most : T.TIN.some, ...(R.full(L) && !L.big ? T.TIN.full2 : [])], o); // prettier-ignore
      },
    }); // prettier-ignore
    this.tin = { h, o };
  }
  // it goes round. A pin for each thing that has been found, and where one has not, only the comb
  wind(h) {
    const L = this.L;
    let at = 0.2;
    R.TUNE.forEach(([n, l], i) => {
      const on = L.pins[R.PINS[i].id];
      this.c.A.play(on ? 'lnote' : 'lgap', { f: R.pitch(n), at });
      if (on && L.big) this.c.A.play('llow', { f: R.pitch(n), at: at + 0.02 });
      at += l * 0.26;
    });
    this.wound = at;
    this.handle = h;
  }
  found(id) {
    const { c } = this,
      L = this.L,
      q = R.PIN[id];
    if (L.pins[id]) return;
    L.pins[id] = c.homes() + 1;
    L.owe.push(q.gives);
    this.live.save();
    this.live.chime();
    const e = document.getElementById('sh-s');
    document.getElementById('sh-t').textContent = q.name;
    e.textContent = q.say;
    document.getElementById('sh-name').className = 'on';
    c.shore().nameT = 6;
    c.say && c.say(`${q.name}. ${q.say}`);
    c.shore().you().kick(4);
  }
  // ------------------------------------------------------------ the one that takes all of them
  rise() {
    const S = this.S,
      { c } = this,
      p = S.sim().p,
      sea = { x: p.x, z: p.z + 2, h: 1, S: 1, q: {}, top: () => 0.6, wide: 1 }; // nobody leans in. You would not be able to see it
    this.wind(this.tin.h);
    R.TUNE.forEach(([n], i) => c.A.play('llow', { f: R.pitch(n), at: 1.4 + i * 0.36 }));
    this.hump(S, 1);
    this.say(T.BIG.comes, sea, () => {
      S.speak(
        [{ ask: T.BIG.ask.map(([t, L]) => [t, L]) }, ...T.BIG.after.map((t) => ({ w: null, t: t.slice(1, -1) }))],
        sea,
        null,
        () => {
          // prettier-ignore
          this.L.big = S.S.day || 1;
          this.L.owe.push('charge', 'charge', 'hp', 'hp');
          this.live.save();
          S.fresh();
        },
      );
    });
  }
  // the far half of the bay
  hump(S, now) {
    if (!now && !['night', 'dawn'].includes(this.a.h) && this.a.w !== 'fog') return;
    if (this.big) return;
    const { far } = S.L,
      g = new THREE.Group(),
      m = new THREE.MeshBasicMaterial({ color: C(S.P.sea2).lerp(C(S.P.out), 0.45), toneMapped: false }),
      k = (S.tall ? 0.62 : 1) * (now ? 1.2 : 1),
      b = new THREE.Mesh(new THREE.CircleGeometry(1, 48, 0, PI), m),
      lid = new THREE.Mesh(new THREE.CircleGeometry(1.02, 30), m);
    b.scale.set(13 * k, 5.4 * k, 1);
    g.add(b);
    for (let i = 0; i < 13; i++) {
      const l = new THREE.Mesh(
        new THREE.CircleGeometry(0.16 * k, 12),
        new THREE.MeshBasicMaterial({ color: 0xffe27a, toneMapped: false }),
      );
      l.position.set((-9.6 + i * 1.6) * k, (0.5 + 1.1 * sin(((i + 1) / 14) * PI)) * k, 0.02);
      g.add(l);
    }
    const e = new THREE.Mesh(
        new THREE.CircleGeometry(1, 30),
        new THREE.MeshBasicMaterial({ color: 0xfff3c0, toneMapped: false }),
      ),
      p = new THREE.Mesh(new THREE.CircleGeometry(0.42, 22), new THREE.MeshBasicMaterial({ color: 0x1b0d2b, toneMapped: false }));
    e.position.set(1.4 * k, 2.7 * k, 0.03);
    p.position.set(1.4 * k, 2.7 * k, 0.04);
    lid.position.copy(e.position).setZ(0.05);
    for (const q of [e, p, lid]) q.scale.setScalar(k);
    g.add(e, p, lid);
    g.position.set(S.tall ? -4.4 : -8.4, now ? -6 : -0.4, far + 0.9);
    g.traverse((q) => ((q.frustumCulled = false), (q.renderOrder = -0.4)));
    S.g.add(g);
    this.big = { g };
    let open = 0;
    S.run.push((t, dt) => {
      const awake = now || t % 23 < 7;
      open = damp(open, awake ? 1 : 0, 1.4, dt);
      g.position.x = (S.tall ? -4.4 : -8.4) + G.uMid.value.x; // it is as far off as the sun
      g.position.y = damp(g.position.y, -0.4 + 0.14 * sin(t * 0.6), 0.8, dt);
      lid.scale.y = k * max(0.04, 1 - open) * (t % 5 < 0.12 ? 0 : 1) + (t % 5 < 0.12 ? k : 0);
      lid.position.y = (2.7 + open * 0.95) * k;
      const q = S.sim().p;
      p.position.x = (1.4 + 0.4 * clamp((q.x - g.position.x) / 12, -1, 1)) * k;
    });
  }
  // ------------------------------------------------------------ an evening
  gather(S) {
    const e = this.eve,
      H = this.home(S),
      [fx, fz] = S.L.fire,
      put = [],
      big = (A) => A.k === 'abbot' || A.k === 'cook' || A.k === 'toad' || A.k === 'grower' || A.two;
    S.act = null;
    // whoever it needs, and then whoever is nearest, round the fire, with a gap at the front for you
    const L = H.filter((k) => S.who(k)).sort((a, b) => (b === e.who) - (a === e.who) || hypot(S.who(a).x - fx, S.who(a).z - fz) - hypot(S.who(b).x - fx, S.who(b).z - fz)).slice(0, S.tall ? 5 : 7); // prettier-ignore
    L.forEach((k) => {
      const A = S.who(k);
      let b = null,
        bs = 1e9;
      for (let r = 2.5; r < 5.2; r += 0.45)
        for (let i = 0; i < 26; i++) {
          const a = (i / 26) * TAU,
            x = fx + sin(a) * r * 1.15,
            z = fz + cos(a) * r * 0.9;
          let c = r * 1.1 + 2.4 * max(0, cos(a) - 0.2) + 20 * max(0, S.edge(x, z) - 0.88);
          for (const q of S.solid)
            if (q.id !== k && !(q.talk && MASTERS[q.id])) c += 3 * max(0, q.r + (big(A) ? 1.3 : 0.8) - hypot(q.x - x, q.z - z));
          for (const q of S.things)
            if (!q.talk || !MASTERS[q.id]) c += 3 * max(0, (big(A) ? 2.1 : 1.5) - hypot(q.x - x, q.z - z)); // nobody sits on anything you might want to look at
          for (const q of put) c += 4 * max(0, (big(A) || q.b ? 3.0 : 2.3) - hypot(q.x - x, q.z - z));
          if (abs(x - S.L.stair[0]) < 1.7 && z < S.L.stair[1] + 5) c += 6;
          if (c < bs) ((bs = c), (b = [x, z, a]));
        }
      put.push({ x: b[0], z: b[1], b: big(A) });
      Object.assign(A, { x: b[0], z: b[1], y: 0, guest: A, a: atan2(fx - b[0], fz + 1.4 - b[1]) * 0.75 });
      A.home.a = A.a;
      if (A.o.st === 'kneel' && k !== 'abbot' && k !== 'first') A.o.st = 'idle';
      if (A.two) Object.assign(A.two, { x: b[0] + 1.25, z: b[1] + 0.5, a: A.a });
    });
    if (e.air.storm) {
      let n = 2;
      S.run.push((t, dt) => {
        if ((n -= dt) > 0) return;
        n = 5 + random() * 6;
        this.c.A.play('lthunder', { at: 0.5 });
        this.flash = this.c.opt.flash === 0 || this.c.still() ? 0 : 0.5;
        S.g.position.x = 0;
      });
    }
    const o = this.thing({
      id: 'evening', x: fx + 0.3, z: fz + 1.9, r: 0, reach: 1.5, h: 2.4, name: () => e.name, desc: () => '', verb: () => (this.sat ? '' : 'Join in:'), new: () => !this.sat,
      use: () => this.join(e, o),
    }); // prettier-ignore
    this.sat = 0;
    this.news = e.name;
  }
  join(e, at) {
    const S = this.S,
      L = this.L,
      H = this.home(S),
      name = (k) => MASTERS[k].name.replace(/^The /, 'the '),
      quiet = H.slice().sort((a, b) => S.steps(a) - S.steps(b))[0],
      lines = script(e, { home: H, day: S.S.day, name, quiet, pins: R.count(L) }),
      give = (l) => (l.ask ? { ask: l.ask.map(([t, a, w]) => [t, a.map(give), w ? 'l_' + w : null]) } : { w: l.w, t: l.w ? l.t : l.t.replace(/^\*(.*)\*$/, '$1') }); // prettier-ignore
    this.sat = 1;
    L.eve[e.id] = S.S.day;
    if (e.left) L.word.left = R.PINS.length + ['seats', 'plates', 'candle', 'wrack', 'towels', 'boats'].indexOf(e.left);
    L.word.leftDay = S.S.day;
    L.owe.push('heal');
    this.live.save();
    if (e.tune) this.wind(null);
    S.speak(lines.map(give), { x: at.x, z: at.z - 1.6, S: 1, q: {}, top: () => 2.6 }, null, () => {
      L.eve[e.id + '_' + S.S.day] = 1;
      for (const k in L.eve) if (/_\d+$/.test(k) && !k.endsWith('_' + S.S.day)) delete L.eve[k];
      this.live.save();
      S.fresh();
    });
  }
  // what is still lying about from the last one
  after(S) {
    const L = this.L,
      k = ['seats', 'plates', 'candle', 'wrack', 'towels', 'boats'][(L.word.left ?? -1) - R.PINS.length],
      M = S.M,
      [x, z] = S.L.fire;
    if (!k || S.S.day - (L.word.leftDay || 0) > 3 || S.S.day === L.word.leftDay) return;
    const at = (i, r = 3.1) => [x + sin(i * 1.1 + 0.4) * r, z + cos(i * 1.1 + 0.4) * r * 0.8];
    if (k === 'seats') for (let i = 0; i < 4; i++) S.put(cyl(0.26, 0.3, 0.36, 9), [M.red, M.gold][i % 2], ...((q) => [q[0], 0.18, q[1]])(at(i)));
    if (k === 'plates') for (let i = 0; i < 6; i++) S.put(cyl(0.24, 0.17, 0.06, 14), M.cream, at(1)[0], 0.05 + i * 0.07, at(1)[1], { sh: !i });
    if (k === 'candle') (S.put(cyl(0.34, 0.36, 0.22, 14), M.pink, at(1)[0], 0.1, at(1)[1]), S.put(cyl(0.04, 0.04, 0.26, 6), M.cream, at(1)[0], 0.32, at(1)[1], { sh: false })); // prettier-ignore
    if (k === 'towels') for (let i = 0; i < 3; i++) S.put(box(0.95, 0.03, 0.5), [M.red, M.teal, M.gold][i], ...((q) => [q[0], 0.03, q[1]])(at(i, 3.6)), { r: [0, i, 0], sh: false });
    if (k === 'boats') for (let i = 0; i < 2; i++) S.put(ball(0.18, 9, 6), [M.wood, M.red][i], ...((q) => [q[0], 0.06, q[1]])(at(i, 3.4)), { s: [1.4, 0.6, 1] });
    if (k === 'wrack') for (let i = 0; i < 9; i++) S.put(cyl(0.05, 0.08, 0.7 + (i % 3) * 0.3, 6), i % 3 ? M.wood : M.dark, S.rim(i * 2.4, 0.86)[0], 0.07, S.rim(i * 2.4, 0.86)[1], { r: [PI / 2, 0, i], sh: false }); // prettier-ignore
  } // prettier-ignore
  // ------------------------------------------------------------ the light
  tower(S) {
    const L = this.L,
      l = L.light,
      M = S.M,
      [x, z] = rocks(S),
      n = l.i,
      s = S.tall ? 0.8 : 1,
      P = (g, m, y, o = {}) => S.put(g, m, x + (o.dx || 0) * s, y * s, z + (o.dz || 0) * s, { ...o, s: o.s || s });
    if (l.up) {
      // it was brought home, and somebody has seen to it since
      l.up = 0;
      l.i = min(R.LIGHT.length, l.i + 1);
      l.day = S.S.day;
      l.got = l.i - 1;
      this.live.save();
      return this.tower(S);
    }
    const lit = n >= R.LIGHT.length;
    if (lit && l.n < R.CALLERS && S.S.day - l.day >= 2) ((l.n += 1), (l.day = S.S.day), this.live.save());
    for (let i = 0; i < 7; i++) S.put(ball(0.7, 9, 6), i % 2 ? M.dark : M.stone, x + 1.25 * sin(i * 0.9) * s, -0.05, z + 0.95 * cos(i * 0.9) * s, { s: [1.15 * s, 0.62 * s, s], r: [0, i, 0] }); // prettier-ignore
    if (n >= 1) for (let i = 0; i < 9; i++) P(ball(0.3, 8, 6), i % 2 ? M.cream : M.stone, 0.45, { dx: 0.95 * sin(i * 0.7), dz: 0.95 * cos(i * 0.7), s: [s, 0.8 * s, s] }); // prettier-ignore
    if (n === 2)
      for (let i = 0; i < 5; i++)
        P(box(0.7, 0.14, 0.4), M.wood, 0.6 + i * 0.3, { dx: 0.5 * sin(i), dz: 0.5 * cos(i), r: [0, i, 0] });
    if (n >= 3) {
      P(cyl(0.72, 1.0, 3.6, 16), M.cream, 2.2);
      for (const y of [1.3, 2.7]) P(cyl(y > 2 ? 0.83 : 0.93, y > 2 ? 0.87 : 0.97, 0.55, 16), M.red, y, { sh: false });
      P(box(0.42, 0.8, 0.12), M.ink, 0.95, { dz: 0.95, sh: false, out: false });
      P(box(0.2, 0.3, 0.1), M.glow, 2.75, { dz: 0.82, dx: 0.1, sh: false });
    }
    if (n >= 4) {
      P(cyl(1.0, 1.0, 0.14, 16), M.ink, 4.05);
      for (let i = 0; i < 6; i++)
        P(cyl(0.05, 0.05, 0.95, 5), M.ink, 4.55, { dx: 0.62 * sin(i * 1.05), dz: 0.62 * cos(i * 1.05), sh: false });
      P(cone(0.92, 0.6, 14), M.red, 5.3);
      P(ball(0.12, 8, 6), M.gold, 5.66, { sh: false });
    }
    if (n >= 5) {
      const b = P(lathe([[0, 0.5], [0.16, 0.47], [0.24, 0.2], [0.36, 0], [0, 0.02]], 12), M.gold, 3.5, { dx: 1.05, dyn: 1 }); // prettier-ignore
      P(box(0.8, 0.09, 0.09), M.ink, 4.02, { dx: 1.0, sh: false });
      S.run.push((t) => (b.rotation.z = this.a.w === 'fog' ? 0.4 * sin(t * 3) : 0.04 * sin(t)));
    }
    S.solid.push({ x, z, r: 1.35 * s });
    if (n >= 4) this.lamp(S, x, z, s, lit);
    if (lit) this.called(S, l.n);
    const o = this.thing({
      id: 'light', x, z, r: 1.35 * s, reach: 1.9, h: n >= 4 ? 6 * s : n >= 3 ? 4.4 * s : 1.6, name: () => T.LAMPHOUSE.name(n),
      desc: () => (lit ? T.LAMPHOUSE.done(l.n) : T.LAMPHOUSE.want[R.wanted(L).id]), verb: () => 'Look at', new: () => L.said.light !== n,
      use: () => {
        const got = l.got != null && L.said.light !== n ? R.LIGHT[l.got] : null;
        L.said.light = n;
        this.live.save();
        if (R.wanted(L) && R.wanted(L).id === 'lit') return this.say([...(got ? T.LAMPHOUSE.up(got.got) : []), { ask: [[T.LAMPHOUSE.ask[0], T.LAMPHOUSE.lit, null, () => (this.strike = 1)], [T.LAMPHOUSE.ask[1], ['*It will keep. It has kept this long.*']]] }], o, () => this.strike && this.kindle()); // prettier-ignore
        this.say(n === 0 && !got ? T.LAMPHOUSE.begin : lit ? [`*${T.LAMPHOUSE.done(l.n)}.*`] : [...(got ? T.LAMPHOUSE.up(got.got) : []), `*${T.LAMPHOUSE.want[R.wanted(L).id]}.*`], o); // prettier-ignore
      },
    }); // prettier-ignore
  }
  kindle() {
    this.strike = 0;
    const l = this.L.light;
    l.i = R.LIGHT.length;
    l.day = this.S.S.day;
    this.live.save();
    this.c.A.sting('found');
    this.c.A.play('charge');
    const p = this.S.sim().p,
      at = [p.x, p.z, p.a];
    this.S.build();
    [p.x, p.z, p.a] = at;
  }
  // the lamp itself, and once a turn, everybody
  lamp(S, x, z, s, lit) {
    const g = new THREE.Group(),
      m = part(ball(0.42, 14, 10), lit ? S.M.glow : S.M.stone, { sh: false });
    g.add(m);
    g.position.set(x, 4.6 * s, z);
    S.g.add(g);
    if (!lit) return;
    const w = 26,
      B = new THREE.Mesh(
        new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -3.4, 0, w, 3.4, 0, w], 3)),
        new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: this.a.h === 'night' ? 0.3 : 0.13, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
      ); // prettier-ignore
    B.frustumCulled = false;
    B.renderOrder = 4;
    B.position.set(x, 4.6 * s, z);
    S.g.add(B);
    S.run.push((t) => {
      B.rotation.set(0.16, t * 0.42, 0, 'YXZ');
      m.scale.setScalar(1 + 0.12 * sin(t * 3));
    });
  }
  // they came in by it, one at a time, and are still here
  called(S, n) {
    const M = S.M;
    for (let i = 0; i < n; i++) {
      const q = T.CALLED[i],
        [w, side, d] = MOORED[S.tall ? 'tall' : 'wide'][i],
        way = S.tall ? [0, w, side, 0] : [w, 0, 0, side],
        [x, z] = brink(S, ...way, d),
        [ex, ez] = brink(S, ...way, -0.35),
        g = new THREE.Group();
      g.position.set(x, 0, z);
      // whoever has a face has eyes in it
      const see = (X, Y, Z, k = 1) =>
        [-0.075, 0.075].forEach((e) =>
          g.add(part(ball(0.042 * k, 6, 5), M.ink, { p: [X + e * k, Y, Z], sh: false, out: false })),
        );
      if (i === 0) g.add(part(ball(0.6, 12, 7), M.wood, { p: [0, 0.1, 0], s: [1.5, 0.45, 0.75] }), part(cyl(0.04, 0.05, 1.5, 6), M.wood, { p: [0, 0.9, 0] }), part(box(0.6, 0.7, 0.03), M.cream, { p: [0.32, 1.1, 0], sh: false })); // prettier-ignore
      if (i === 1) g.add(part(lathe([[0, 0], [0.5, 0], [0.62, 0.5], [0.7, 0.55], [0, 0.4]], 16), M.cream, { s: [1.5, 1, 0.9] }), part(ball(0.24, 10, 8), M.red, { p: [-0.45, 0.72, 0] }), part(ball(0.24, 10, 8), M.teal, { p: [0.45, 0.72, 0] })), see(-0.42, 0.78, 0.21), see(0.42, 0.78, 0.21); // prettier-ignore
      if (i === 2) g.add(part(cyl(0.2, 0.3, 0.8, 9), M.blue, { p: [0, 0.4, 0] }), part(ball(0.22, 10, 8), M.cream, { p: [0, 0.98, 0] }), part(box(0.07, 2.8, 0.07), M.wood, { p: [0.5, 1.3, 0], r: [0, 0, -0.16] }), part(box(0.07, 2.8, 0.07), M.wood, { p: [0.86, 1.3, 0], r: [0, 0, -0.16] })), see(0, 1.02, 0.2); // prettier-ignore
      if (i === 3) { g.add(part(box(2.2, 0.16, 1.1), M.wood, { p: [0, 0.08, 0] })); for (let j = 0; j < 9; j++) g.add(part(ball(0.15, 8, 6), [M.red, M.gold, M.pink][j % 3], { p: [-0.8 + (j % 5) * 0.4, 0.34 + (j > 4 ? 0.16 : 0), j > 4 ? -0.2 : 0.2], s: [0.9, 1.3, 0.9] })), see(-0.8 + (j % 5) * 0.4, 0.4 + (j > 4 ? 0.16 : 0), j > 4 ? -0.07 : 0.33, 0.7); } // prettier-ignore
      if (i === 4)
        g.add(
          part(box(0.95, 1.9, 0.12), M.teal, { p: [0, 0.95, 0] }),
          part(ball(0.07, 7, 5), M.gold, { p: [0.32, 0.95, 0.1], sh: false }),
        );
      if (i === 5) g.add(part(box(1.0, 0.5, 0.9), M.red, { p: [0, 0.3, 0] }), part(box(1.0, 1.0, 0.25), M.red, { p: [0, 0.8, -0.4] }), part(ball(0.3, 10, 8), M.gold, { p: [0, 0.75, 0], s: [1.2, 0.8, 1] }), part(ball(0.2, 9, 7), M.cream, { p: [0.28, 1.05, 0.05] })); // prettier-ignore
      if (i === 6) g.add(part(cone(0.42, 1.3, 9), M.ink, { p: [0, 0.65, 0] }), part(ball(0.2, 9, 7), M.cream, { p: [0, 1.36, 0] }), part(cone(0.52, 0.3, 12), M.gold, { p: [0, 1.56, 0] }), part(box(0.07, 1.6, 0.03), M.cream, { p: [0.5, 0.8, 0.1], r: [0, 0, 0.1] })), see(0, 1.36, 0.18); // prettier-ignore
      S.g.add(g);
      if (i < 5 && i !== 2)
        S.run.push((t) => ((g.position.y = 0.05 * sin(t * 1.3 + i)), (g.rotation.z = 0.05 * sin(t * 0.9 + i))));
      const o = this.thing({ id: 'called' + i, x: ex, z: ez, r: 0.2, reach: 1.8, h: 1.9, name: () => q.name, new: () => i === n - 1 && !((this.L.said.called || 0) & (1 << i)), use: () => ((this.L.said.called = (this.L.said.called || 0) | (1 << i)), this.live.save(), this.say(q.line, o)) }); // prettier-ignore
    }
  }
  // ------------------------------------------------------------ somebody with a slate
  // now and then the second person you speak to has one of the slates from beside the ring with them, and would like to see it done. Never the first,
  // who may have something of their own to say. Not two days running, and not for four if you said no. Returns true if they are asking
  asks(k) {
    const { c } = this,
      S = this.S,
      g = c.ring,
      Q = this.L.said,
      day = S.S.day;
    if (this.heard !== day) ((this.heard = day), (this.nth = 0));
    if (++this.nth < 2 || !g.has('trials') || !c.has('lslate') || day < (Q.asked ?? -9) + (Q.no ? 4 : 2)) return false;
    const t = g.nextTrial(null, Object.keys(this.L.slate));
    if (!t || !S.steps(k)) return false;
    Q.asked = day;
    Q.no = 0;
    this.live.save();
    const A = S.who(k),
      up = this.L.slate[t.id];
    A.look = clamp(atan2(S.sim().p.x - A.x, S.sim().p.z - A.z), -1.7, 1.7);
    S.speak(
      [
        { w: null, t: up ? 'They are holding a slate. It is the other half of one that you did upstairs.' : 'They are holding a slate. There is no tick on it.' },
        { w: null, t: `“${t.name}. ${t.say}”` },
        { ask: [['Have a go', [], null, () => (this.pick = t.id)], ['Not today', [{ w: null, t: 'It is hung up again, where you will see it.' }], null, () => ((Q.no = 1), this.live.save())]] },
      ],
      A,
      k,
      () => this.pick && (g.trial(this.pick), (this.pick = null)),
    ); // prettier-ignore
    return true;
  }
  // ------------------------------------------------------------ while you are walking about
  step(E, dt) {
    const S = this.S,
      p = S && S.sim().p,
      L = this.L;
    if (!S || !S.on || S.panel()) return;
    if (this.news) {
      const e = document.getElementById('sh-s');
      if (!e.textContent) e.textContent = this.news;
      this.news = '';
    }
    const air = this.a,
      moved = hypot(p.x - (this.px ?? p.x), p.z - (this.pz ?? p.z)) > 0.01,
      can = (id) => !L.pins[id] && R.hidden('shore', air, Object.fromEntries(R.PINS.filter((q) => q.id !== id || L.pins[id]).map((q) => [q.id, 1]))) && (!R.PIN[id].past || L.pins[R.PIN[id].past]); // prettier-ignore
    let swung = 0;
    for (const v of E) if (v.k === 'swing') swung = 1;
    this.quiet = moved || swung ? 0 : this.quiet + dt;
    // at night, if you do nothing at all for long enough
    if (this.quiet > 9 && can('star')) {
      this.quiet = -99;
      const x = p.x + 3.4,
        z = p.z + 1.2;
      for (let i = 0; i < 16; i++)
        this.c.later(
          () => this.c.fx.p(x + 9 - i * 0.55, 9 - i * 0.55, z - 6 + i * 0.36, 0, 0, 0, 0xfff2a8, 0.2 - i * 0.004, 0.7, 0),
          i * 38,
        );
      this.c.later(() => S.on && (this.c.fx.burst(x, 0.3, z, 16, 0, TAU, 4, 0xffe27a, { up: 6, s: 0.1, T: 0.8 }), this.found('star')), 700); // prettier-ignore
    }
    // the edge of the sea, and your back to everybody
    if (swung && S.edge(p.x, p.z) > 0.9 && cos(p.a - out(S, p.x, p.z)) > 0.6) {
      const n = ++this.skims;
      for (let i = 0; i < 4 + n * 2; i++) this.c.later(() => this.c.fx.ring(p.x + sin(p.a) * (2 + i * 1.5), p.z + cos(p.a) * (2 + i * 1.5), 0.1, 0.7, 0.4, 0xffffff, 0.12), 120 + i * 90); // prettier-ignore
      if (n >= 3 && can('skim')) this.found('skim');
    }
    // round the fire
    const [fx, fz] = S.L.fire,
      d = hypot(p.x - fx, p.z - fz);
    if (moved && d > 1 && d < 4.4) {
      const a = atan2(p.x - fx, p.z - fz);
      if (this.lapA != null) this.laps += atan2(sin(a - this.lapA), cos(a - this.lapA));
      this.lapA = a;
      if (abs(this.laps) > TAU * 3 && can('round')) this.found('round');
    } else if (d >= 4.4) ((this.lapA = null), (this.laps *= 0.9));
    // the crab
    const K = this.crab;
    if (K && !K.gone) {
      const cd = hypot(K.x - p.x, K.z - p.z);
      if (K.go > 0) ((K.go -= dt), (K.a += (dt * 3.6) / max(S.L.rx, S.L.rz)));
      // from as far off as the biggest person there is, or it could stop behind them and never be got to
      if (cd < 3.4 && K.go <= 0) ((K.go = 1.5), K.n++, this.c.A.play('step'));
      if (K.n > 4) {
        K.gone = 0.01;
        this.found('crab');
      }
    }
    this.px = p.x;
    this.pz = p.z;
  }
  draw(dt) {
    const S = this.S;
    splash(this.c.scene, this.c.fx, dt, false);
    if (!S || !S.on) return;
    const t = G.uT.value,
      H = this.shells;
    if (H) {
      H.m.forEach((m, i) => {
        H.w[i] = max(0, H.w[i] - dt * 1.6);
        m.position.y = 0.3 * H.w[i] * abs(sin(H.w[i] * 9));
      });
      if (this.bird && !S.panel()) {
        // it says it, and then it waits to see
        if (this.L.pins.bird) this.bird.position.y += dt * 3;
        else if ((H.call -= dt) < 0) {
          H.call = 11;
          H.ask.forEach((n, i) => this.c.A.play('lnote', { f: R.pitch(H.NOTES[n]) * 2, at: i * 0.32 }));
          H.at = 0;
        }
        if (H.at >= 0) {
          const i = floor(H.at / 0.32),
            on = H.at % 0.32 < 0.2 && i < 5;
          if (i < 5 && i !== H.last) ((H.last = i), (H.w[H.ask[i]] = max(H.w[H.ask[i]], 0.5)));
          this.bird.scale.setScalar(on ? 1.35 : 1);
          H.at += dt;
          if (i >= 5) ((H.at = -1), (H.last = -1));
        }
      }
    }
    if (this.wound) {
      this.wound = max(0, this.wound - dt);
      if (this.handle) this.handle.rotation.x -= dt * 5;
      if (random() < dt * 2) for (const A of S.actors) if (random() < 0.3 && A.q && A.q.kick) A.q.kick(0.6);
    }
    const K = this.crab;
    if (K) {
      if (K.gone) {
        K.gone += dt;
        K.g.position.y = -K.gone * 0.9;
        if (K.gone > 1.2) K.g.visible = false;
      } else {
        [K.x, K.z] = S.rim(K.a, 0.93);
        K.g.position.set(K.x, K.go > 0 ? 0.05 * abs(sin(t * 20)) : 0, K.z);
        K.g.rotation.y = K.a + (K.go > 0 ? 0.1 * sin(t * 20) : 0);
      }
    }
    if (this.a && this.a.w === 'rain' && (this.wetT = (this.wetT || 0) - dt) < 0)
      ((this.wetT = 2.2), this.c.A.play('lrain', { x: 4 * sin(t) }));
    if (this.flash > 0) {
      // the whole sky, once
      this.flash = max(0, this.flash - dt * 2.4);
      S.scene.background.copy(C(S.P.sky2)).lerp(C(0xffffff), this.flash);
    }
  }
}

// ---------------------------------------------------------------- how the five stories end
const by = (S, k) => S.L[k] || S.L.spare;
Object.assign(ENDS, {
  // one cup, on a shelf by itself
  mended(S) {
    const [x, z] = by(S, 'clay'),
      M = S.M,
      X = x + (S.tall ? 1.7 : 2.5),
      Z = z + (S.tall ? 1.1 : -1.4);
    for (const e of [-0.5, 0.5]) S.put(box(0.12, 1.1, 0.4), M.wood, X + e, 0.5, Z);
    S.put(box(1.4, 0.12, 0.5), M.wood, X, 1.1, Z);
    S.put(lathe([[0, 0], [0.18, 0], [0.24, 0.12], [0.24, 0.4], [0.2, 0.4], [0, 0.32]], 14), M.blue, X, 1.16, Z);
    S.put(new THREE.TorusGeometry(0.1, 0.03, 6, 12), M.blue, X + 0.27, 1.36, Z, { sh: false });
    S.put(box(0.035, 0.42, 0.03), M.gold, X - 0.03, 1.37, Z + 0.24, { r: [0, 0, 0.35], sh: false, out: false });
    S.solid.push({ x: X, z: Z, r: 0.55 });
  },
  backat(S) {
    const [x, z] = by(S, 'clock'),
      X = x + (S.tall ? -1.5 : -1.7),
      Z = z + 1.1;
    S.put(cyl(0.05, 0.06, 1.2), S.M.wood, X, 0.5, Z);
    sign(S, X, 1.2, Z + 0.03, 1.1, 0.7, 'BACK|AT', S.tall ? -0.2 : 0.2);
  },
  // it is very small, and brown, and there is a fence round it
  bloom(S) {
    const [x, z] = by(S, 'grower'),
      M = S.M,
      X = x + (S.tall ? 1.2 : 2.2),
      Z = z + (S.tall ? 3.3 : 1.2),
      gr = ink(0x3fae5a, { shade: 0x14584a }),
      br = ink(0x9a5a34, { shade: 0x4a2430 });
    S.put(cyl(0.04, 0.05, 0.9, 6), gr, X, 0.45, Z);
    for (let i = 0; i < 6; i++) S.put(ball(0.13, 8, 6), br, X + 0.17 * sin(i * 1.05), 0.95 + 0.15 * cos(i * 1.05), Z, { s: [1, 1, 0.4], sh: false });
    S.put(ball(0.1, 8, 6), M.gold, X, 0.95, Z + 0.05, { sh: false });
    for (let i = 0; i < 9; i++) S.put(box(0.06, 0.42, 0.06), M.cream, X + 0.75 * sin(i * 0.7), 0.2, Z + 0.62 * cos(i * 0.7), { sh: false });
    const b = S.put(ball(0.07, 7, 5), M.gold, X, 1, Z, { dyn: 1, sh: false });
    S.run.push((t) => b.position.set(X + 0.6 * sin(t * 1.7), 1.15 + 0.2 * sin(t * 2.9), Z + 0.4 * cos(t * 1.7)));
  },
  // eight pegs, and eight coats
  pegs(S) {
    const [x, z] = by(S, 'onion'),
      M = S.M,
      e = S.tall ? -1 : 1,
      X = x + e * 2.2,
      Z = z - 1.2,
      w = S.tall ? 2.4 : 3.2;
    for (const k of [-1, 1]) (S.put(cyl(0.06, 0.08, 2.2), M.wood, X + (k * w) / 2, 1.0, Z), S.solid.push({ x: X + (k * w) / 2, z: Z, r: 0.25 })); // prettier-ignore
    S.put(box(w, 0.09, 0.12), M.wood, X, 1.95, Z);
    for (let i = 0; i < 8; i++) {
      const c = S.put(cone(0.2, 0.85, 7), [M.gold, M.pink, M.cream, M.red][i % 4], X - w / 2 + ((i + 0.5) * w) / 8, 1.45, Z + 0.06, { dyn: 1, sh: false, s: [1, 1, 0.5] }); // prettier-ignore
      S.run.push((t) => (c.rotation.z = 0.07 * sin(t * 1.4 + i)));
    }
  },
  // one step. It is for sitting on
  step(S) {
    const [x, z] = by(S, 'joiner'),
      X = x + (S.tall ? -1.6 : 2.0),
      Z = z + 1.8;
    S.put(box(1.7, 0.42, 0.8), S.M.cream, X, 0.2, Z, { r: [0, 0.12, 0] });
    S.put(box(1.8, 0.1, 0.9), S.M.wood, X, 0.44, Z, { r: [0, 0.12, 0], sh: false });
    S.solid.push({ x: X, z: Z, r: 0.6 });
  },
}); // prettier-ignore
void V;
void AIRS;
