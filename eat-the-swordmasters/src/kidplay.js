// The student on the page: living on the shore, its lessons, coming up the stair with you, and the day it asks to fight you properly.
// The rules are in kid.js, the words in kidtalk.js, the fighting in kidfight.js, the body in kidrig.js. main.js makes one of these and
// calls it at named moments: build, shoreStep, ask, began, arm, event, tick, draw, wipe, back, tell, chose, kneel, beaten, clear.
import * as THREE from 'three';
import * as K from './kid.js';
import * as T from './kidtalk.js';
import * as Kf from './kidfight.js';
import { KidRig, setLook } from './kidrig.js';
import { Actor } from './shore.js';
import { INKCOL, RIGS } from './rigs.js';
import { GLYPH } from './wants.js';
import { VOICES } from './babble.js';
import { V, ink, part, lathe, ball, damp, clamp, TAU } from './gfx.js';
import { ARENA, DT } from './sim.js';
import { MASTERS } from './data.js';
const $ = (id) => document.getElementById(id),
  { sin, cos, PI, hypot, atan2, min, max } = Math,
  wrap = (a) => atan2(sin(a), cos(a)),
  at = (L, n) => L[((n % L.length) + L.length) % L.length],
  any = (L) => L[(Math.random() * L.length) | 0];
GLYPH.kid = 'M40 12Q24 2 12 16M12 16l2-9M12 16l9 1M8 30Q26 48 42 26M42 26l-9 2M42 26l1 9';
VOICES.kid = { f: 880, r: 12.8, w: 'triangle', sz: 2.0, rng: 7, q: 6, k: 'clack', x: 'jerk' };
const PITCH = [880, 659, 523, 415],
  MOUTH = [2.0, 1.7, 1.45, 1.25];
const CSS = `#kd-say,#kd-side{position:fixed;left:0;top:0;z-index:9;pointer-events:none;opacity:0;font-weight:700;width:max-content}
#kd-say{font:400 20px Dela,Impact;color:#fff;-webkit-text-stroke:5px #1d2a8a;paint-order:stroke fill;max-width:88vw;text-align:center;text-wrap:balance}#kd-say.aside{font:700 16px Familjen,sans-serif;-webkit-text-stroke:0;color:var(--ink);background:#d3ecff;border:3px solid var(--ink);padding:2px 11px 3px;max-width:min(300px,80vw);white-space:normal}
body[data-kl]:not([data-kl=duel]) #boss{display:none}body[data-kl]:not([data-kl=duel]) #ban{top:auto;bottom:27%}body[data-kl] #prog{display:none}
#kd-side{background:var(--cream);border:3px solid var(--ink);font-size:16px;padding:3px 12px;max-width:min(260px,60vw)}
#kd-say.on,#kd-side.on{opacity:1;animation:fi .1s}
@media(max-width:760px){#kd-say{font-size:18px}#kd-side{font-size:15px;max-width:46vw}}
@media(min-width:900px){#mt-o:has(.opt:nth-child(4)){grid-template-columns:repeat(4,minmax(0,1fr))}}`;
// what a homecoming is like for somebody who has one
const DOES = {
  glad: [['follow', 3], ['practise', 2], ['visit', 2], ['dig', 1], ['sit', 1]],
  proud: [['practise', 4], ['stand', 2], ['follow', 1], ['visit', 2]],
  sulk: [['sulk', 1]],
  sore: [['sore', 5], ['sit', 2]],
  itchy: [['pace', 4], ['practise', 2], ['follow', 1]],
  thinking: [['think', 4], ['sit', 1], ['visit', 2]],
}; // prettier-ignore

export class Kid {
  constructor(c) {
    this.c = c;
    this.o = { x: 0, z: 0, a: 0, y: 0, st: 'idle', t: 0, spawnT: 0, flash: 0, d: {}, r: 0.4 };
    this.n = 0;
    const s = document.createElement('style');
    s.textContent = CSS;
    document.head.append(s);
    for (const id of ['kd-say', 'kd-side']) {
      const e = document.createElement('div');
      e.id = id;
      e.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(e, $('touch'));
    }
  }
  // ------------------------------------------------------------ the record
  get k() {
    if (!this._k) this._k = K.mend(this.c.led().kid);
    return this._k;
  }
  save() {
    this.c.setLed({ kid: this._k });
  }
  // what is on the disk may have changed: a different save, or a fresh start
  forget() {
    this._k = null;
  }
  get name() {
    return this.k.st === 'asking' ? 'A reedling' : K.nameOf(this.k); // nobody has said the word yet
  }
  get here() {
    return this.k.st === 'here';
  }
  look(q = this.k) {
    const own = q === this.k;
    return { age: own ? q.age : 3, style: own ? K.styleOf(q) : q.style, sword: own ? (q.age > 1 ? q.sword : null) : q.sword, hab: q.hab }; // prettier-ignore
  }
  ctx(S = this.c.shore()) {
    return {
      day: S.S.day,
      led: this.c.led(),
      home: S.c ? S.c.home : [],
      student: S.S.student,
      style: K.styleOf(this.k),
      duel: this.here && this.k.at >= K.READY && this.k.age === 3 && this.k.said.duel != null,
    };
  }
  voice() {
    const a = this.here || this.k.st === 'asking' ? this.k.age : 3;
    VOICES.kid.f = PITCH[a];
    VOICES.kid.sz = MOUTH[a];
  }

  // ------------------------------------------------------------ the shore
  // is there somebody on the shore who takes the place of the old one who only ever practised?
  get instead() {
    const q = K.last(this.k);
    return this.k.st === 'here' || this.k.st === 'asking' || !!(q && q.n);
  }
  build(S) {
    const k = this.k;
    this.S = S;
    this.A = null;
    this.olds = [];
    this.copy = [];
    this.near = 0;
    if (!S.on) return;
    this.voice();
    this.install();
    const old = K.last(k);
    if (old) this.after(S, old);
    if (k.st === 'asking') return this.edge(S);
    if (k.st !== 'here') return;
    const [x, z] = S.L.student,
      A = (this.A = S.actor('kid', x, z, 0.4, (w) => new KidRig(w, this.look()), 1.02));
    A.act = (t, dt) => this.live(S, A, t, dt);
    A.top = () => [1.5, 2.2, 2.4, 2.95][k.age] * A.S + A.y;
    A.o.act = 'idle';
    this.ai = { do: 'idle', t: 0.8, way: null };
    this.row = T.row(k, this.ctx(S));
    this.cloth(S, x + (S.tall ? 1.5 : 1.7), z + (S.tall ? 0.9 : 0.4));
    if (k.age > 1) this.oldstick(S, x - 1.1, z - 0.7);
    A.thing = S.thing({
      id: 'kid',
      talk: 1,
      get x() {
        return A.x;
      },
      get z() {
        return A.z;
      },
      r: 0.5,
      reach: 2.1,
      get h() {
        return A.top();
      },
      name: () => this.name,
      desc: () => (k.mood === 'sulk' ? 'Is not sulking' : ''),
      verb: () => 'Talk to',
      new: () => T.pending(k, this.ctx(S)) || (k.said.came === S.S.day && k.said.first !== S.S.day),
      use: () => this.chat(S, A),
    });
    if (k.said.hi !== S.S.day) {
      k.said.hi = S.S.day;
      this.hello = 1.2;
    }
  }
  // not a pushy person. It is at the edge of the water, and it will be there tomorrow
  edge(S) {
    const k = this.k,
      { rx, rz } = S.L,
      [x, z] = S.tall ? [-rx * 0.5, rz * 0.62] : [1.7, rz * 0.84],
      A = (this.A = S.actor('kid', x, z, 0.3, (w) => new KidRig(w, this.look()), 1.02)),
      w = T.arriveLines(k, this.ctx(S));
    A.top = () => 1.4;
    A.act = (t) => this.practise(S, A, t, 2.4);
    S.thing({
      id: 'kid',
      talk: 1,
      x,
      z,
      r: 0.4,
      reach: 2,
      h: 1.5,
      name: () => 'A reedling, gone blue',
      desc: () => 'It is making a cut. The cut is wrong',
      verb: () => 'Go up to',
      new: () => T.pending(k, this.ctx(S)),
      use: () => {
        const again = k.said.asked;
        k.said.asked = S.S.day;
        this.save();
        this.speak(S, A, [
          ...(again ? T.ARRIVE.again : w.lines),
          {
            ask: [
              [T.ARRIVE.ask[0], w.yes, null, () => this.stay(S)],
              [T.ARRIVE.ask[1], T.ARRIVE.no],
            ],
          },
        ]);
      },
    });
  }
  stay(S) {
    K.accept(this.k, S.S.day);
    this.save();
    this.then = () => {
      this.c.A.sting('spare');
      S.build();
      this.c.banner(this.name, 'Lives here now');
    };
  }
  // things it has kept
  cloth(S, x, z) {
    const P = this.k.pride,
      M = S.M;
    if (!P.length) return;
    S.put(new THREE.BoxGeometry(1.5, 0.05, 1.0), M.pink, x, 0.03, z, { r: [0, 0.2, 0], sh: false });
    P.forEach((id, i) => {
      const X = x - 0.48 + (i % 3) * 0.48,
        Z = z - 0.24 + ((i / 3) | 0) * 0.46;
      if (id === 'stone') S.put(ball(0.15, 10, 7), M.stone, X, 0.12, Z, { s: [1.1, 0.7, 0.9] });
      else if (id === 'thread') S.put(new THREE.TorusGeometry(0.12, 0.045, 6, 14), M.red, X, 0.09, Z, { r: [PI / 2, 0, 0] });
      else if (id === 'step') S.put(new THREE.BoxGeometry(0.34, 0.13, 0.2), M.cream, X, 0.12, Z, { r: [0, 0.4, 0.06] });
      else if (id === 'bowl')
        S.put(lathe([[0, 0], [0.12, 0.02], [0.2, 0.14], [0.17, 0.13], [0, 0.06]], 12), M.cream, X, 0.05, Z); // prettier-ignore
      else S.put(new THREE.ConeGeometry(0.1, 0.26, 5), M.gold, X, 0.14, Z);
    });
  }
  oldstick(S, x, z) {
    S.put(new THREE.CylinderGeometry(0.04, 0.06, 1.3, 6), S.M.wood, x, 0.6, z, { r: [0.08, 0, 0.12] });
    for (let i = 0; i < 3; i++)
      S.put(new THREE.TorusGeometry(0.065, 0.022, 5, 10), S.M.red, x + 0.02, 0.25 + i * 0.08, z, {
        r: [PI / 2, 0, 0],
        sh: false,
      });
  }
  // what is left of the ones before
  after(S, q) {
    const alone = this.k.st === 'done',
      [x, z] = alone ? S.L.student : S.tall ? [-3.2, 8.9] : [-1.1, 3.9],
      day = S.S.day;
    if (q.way === 'eaten') {
      S.bowl(x, z, 0);
      S.put(lathe([[0, 0.26], [0.3, 0.22], [0.34, 0], [0.28, 0], [0, 0.2]], 12), S.M.cream, x + 0.85, 0, z + 0.1); // prettier-ignore
      S.thing({ id: 'bowls', x: x + 0.4, z, r: 0.3, reach: 1.6, h: 0.9, name: () => T.GRAVE.name, desc: () => T.GRAVE.desc, verb: () => 'Look at', use: () => S.speak([{ w: null, t: at(T.GRAVE.lines, day)[0] }], { x, z, S: 1, q: {}, top: () => 1.2 }, null) }); // prettier-ignore
      return this.post(S, q, x, z);
    }
    const way = q.way === 'own' ? 'seat' : q.way;
    if (way === 'road' || (way === 'seat' && (day % 3 || !q.met))) return this.post(S, q, x, z);
    const W = T.oldWords({ ...q, way }),
      A = S.actor('kid', x, z, 0.35, (w) => new KidRig(w, this.look(q)), 1.02);
    A.k = 'kid0';
    A.top = () => 3 * A.S;
    this.olds.push(A);
    const small = [];
    if (way === 'school')
      for (let i = 0; i < 3; i++) {
        const s = S.actor('skit', x + 1.7 + i * 1.05, z + 0.7 + 0.3 * sin(i * 2), -1.0, RIGS.skit, 0.5);
        s.k = 'pupil' + i;
        s.q.sword.children.forEach((c) => (c.visible = true));
        s.act = (t) => this.practise(S, s, t + i * 0.31, 2.6 + i * 0.2);
        small.push(s);
      }
    if (way === 'garden')
      for (let i = 0; i < 3; i++) {
        const X = x + 1.3 + i * 0.75,
          Z = z + 0.3 + 0.35 * (i % 2);
        S.put(new THREE.CylinderGeometry(0.035, 0.05, 1.3, 6), S.M.wood, X, 0.6, Z);
        for (let j = 0; j < 3; j++) S.put(ball(0.13, 10, 7), S.M.red, X + 0.12 * sin(j * 2.4), 0.45 + j * 0.3, Z + 0.12, { sh: j < 1 }); // prettier-ignore
        S.put(new THREE.ConeGeometry(0.16, 0.4, 5), S.M.teal, X, 1.2, Z);
      }
    A.act = (t) => {
      A.o.act = A.look != null ? 'look' : way === 'school' ? (t % 9 < 1.2 ? 'shout' : 'proud') : way === 'garden' ? (t % 11 < 5 ? 'dig' : 'thinking') : 'sit'; // prettier-ignore
      if (way === 'school' && A.look == null) {
        A.x = x + 0.55 * sin(t * 0.5);
        A.a = cos(t * 0.5) > 0 ? 1.2 : -0.6;
      }
    };
    S.thing({
      id: 'old',
      talk: 1,
      x,
      z,
      r: 0.7,
      reach: 2,
      get h() {
        return A.top();
      },
      name: () => W.name,
      desc: () => W.desc,
      verb: () => 'Talk to',
      new: () => this.oldSaid !== day,
      use: () => {
        this.oldSaid = day;
        const L = T.oldLines({ ...q, way }, day + q.n);
        S.speak(
          L.map((l) => (l[0] === '*' ? { w: null, t: l.slice(1, -1) } : { w: 'kid0', t: l })),
          A,
          null,
        );
      },
    });
    this.post(S, q, x, z);
  }
  // now and then there is something on the step
  post(S, q, x, z) {
    const day = S.S.day,
      d = K.parcelDue(this.k, day);
    if (!d || this.k.gift) return;
    const X = x - 1.5,
      Z = z + 0.4,
      b = S.put(new THREE.BoxGeometry(0.5, 0.05, 0.36), S.M.cream, X, 0.2, Z, { r: [0.3, 0.3, 0], dyn: 1 });
    const t = S.thing({
      id: 'post',
      talk: 1,
      x: X,
      z: Z,
      r: 0.2,
      reach: 1.7,
      h: 0.9,
      name: () => (d.way === 'road' ? 'A card' : 'Something on your step'),
      desc: () => (d.way === 'road' ? `From ${d.name}` : ''),
      verb: () => (b.visible ? 'Look at' : ''),
      new: () => b.visible,
      use: () => {
        const n = (d.sent = (d.sent || 0) + 1);
        this.k.post = day;
        this.k.gift = { road: 'card', garden: 'tomato', school: 'shell' }[d.way];
        b.visible = false;
        t.name = () => 'Your step';
        t.desc = () => '';
        this.save();
        const g = K.GIFTS[this.k.gift];
        S.speak([...at(T.PARCEL[d.way], n - 1).map((l) => ({ w: null, t: l.slice(1, -1) })), { w: null, t: `${g.name}. ${g.desc}, for the next hunt.` }], { x: X, z: Z, S: 1, q: {}, top: () => 1.2 }, null); // prettier-ignore
      },
    });
  }

  // ---- what it gets up to
  practise(S, A, t, T0 = 2.6) {
    const u = t % T0,
      st = u < 0.5 ? 'wind' : u < 0.95 ? 'cut' : u < 1.15 ? 'freeze' : 'idle';
    if (A.o.act !== undefined || A.k === 'kid') {
      if (A.o.act !== st && st === 'cut') this.swish(A);
      return void (A.o.act = A.look != null ? 'look' : st);
    }
    const s = (A.o.sh = A.o.sh || { shape: { t: 'arc', r: 2.3, a: 1.9 }, flip: 0 }),
      e = u < 0.5 ? 'pre' : u < 0.8 ? 'glint' : u < 0.95 ? 'act' : u < 1.5 ? 'rec' : 'idle';
    if (e === A.o.st) return;
    A.o.st = e;
    A.o.t = 0;
    A.o.atk = e === 'idle' ? null : { s, shape: s.shape };
  }
  swish(A, r = 1.25) {
    this.c.fx.slash(
      A.x,
      0.62 * (A.S || 1) + 0.1,
      A.z,
      A.fa ?? A.a,
      r + 0.12 * this.k.age,
      2.3,
      (this.n = -(this.n || 1)),
      0x9fd8ff,
      {
        w: 0.42,
        T: 0.2,
        tilt: 0.7,
      },
    );
  }
  // walk somewhere on the sand. True when there
  go(S, A, x, z, v, dt, near = 0.35) {
    const w = this.ai;
    if (!w.way || w.wx == null || hypot(w.wx - x, w.wz - z) > 1 || (w.re -= dt) < 0) {
      w.way = S.route(A.x, A.z, x, z);
      w.wx = x;
      w.wz = z;
      w.re = 1.2;
    }
    while (w.way.length > 1 && hypot(w.way[0][0] - A.x, w.way[0][1] - A.z) < 0.5) w.way.shift();
    const [tx, tz] = w.way[0] || [x, z],
      d = hypot(tx - A.x, tz - A.z),
      D = hypot(x - A.x, z - A.z);
    if (D < near || d < 0.05) return true;
    const s = min(v * dt, d);
    A.x += ((tx - A.x) / d) * s;
    A.z += ((tz - A.z) / d) * s;
    A.a = atan2(tx - A.x, tz - A.z);
    A.o.act = 'walk';
    for (const q of S.solid) {
      if (q === A.thing) continue;
      const dx = A.x - q.x,
        dz = A.z - q.z,
        e = hypot(dx, dz) || 0.01,
        m = q.r + 0.32 - e;
      if (m > 0) ((A.x += (dx / e) * m), (A.z += (dz / e) * m));
    }
    return false;
  }
  live(S, A, t, dt) {
    const k = this.k,
      w = this.ai,
      p = this.c.sim().p,
      [hx, hz] = S.L.student,
      dp = hypot(p.x - A.x, p.z - A.z),
      talk = S.say0 && S.say0.at === A;
    A.o.say = talk && S.say0.w === 'kid' && this.c.tale.busy ? 1 : 0;
    A.o.see = dp < 7 && k.mood !== 'sulk' ? { x: p.x / A.S, z: p.z / A.S, y: 1 } : null;
    w.t -= dt;
    this.said = max(0, (this.said || 0) - dt);
    // you did something. It has seen it. It does it too, a little after, and not quite
    if (this.copy.length && !talk) {
      const q = this.copy[0];
      if ((q.t -= dt) < 0) {
        if (!q.on) {
          q.on = 1;
          q.t = q.k === 'dash' ? 0.32 : 0.55;
          A.o.act = { swing: 'cut', dash: 'hop', guard: 'brace' }[q.k];
          A.a = q.a + (q.k === 'swing' ? 0.5 : 0);
          if (q.k === 'swing') this.swish(A);
          if (q.k !== 'dash') this.c.A.play('kcut');
        } else {
          this.copy.shift();
          A.o.act = 'look';
          w.t = 0.6;
          w.do = 'idle';
        }
      } else if (!q.on) A.o.act = 'look';
      if (q.on && q.k === 'dash') {
        A.x += sin(q.a) * 7 * dt;
        A.z += cos(q.a) * 7 * dt;
        const e = S.edge(A.x, A.z) / 0.96;
        if (e > 1) ((A.x /= e), (A.z /= e));
      }
      return;
    }
    if (talk) {
      const m = k.mood;
      A.o.act = this.act || (m === 'sulk' ? 'sulk' : m === 'proud' ? 'proud' : m === 'sore' ? 'sore' : S.say0.w === 'kid' ? 'glad' : 'look'); // prettier-ignore
      return;
    }
    // it is coming with you
    if (this.up && !this.row) {
      const [sx, sz] = S.L.stair;
      if (this.go(S, A, sx + 1.15, sz + 1.75, 5.2, dt)) {
        A.a = k.mood === 'itchy' ? 0.3 * sin(t * 5) : 0;
        A.o.act = dp < 5 ? 'joy' : 'glad';
        if (t % 9 < 2.5) A.o.act = 'wave';
      }
      return;
    }
    if (this.hello > 0 && dp < 8) {
      // first thing it sees when you come home
      A.a = atan2(p.x - A.x, p.z - A.z);
      A.o.act = k.mood === 'sulk' ? 'sulk' : k.mood === 'sore' ? 'sore' : k.age === 3 ? 'bow' : 'wave';
      if (k.age < 2 && k.mood === 'proud') A.o.act = 'joy';
      this.hello -= dt;
      return;
    }
    if (k.mood === 'sulk') {
      // facing the sea. Coming to stand next to it, and not saying anything, is allowed
      if (!w.at) w.at = S.tall ? [2.4, 7.4] : [3.4, 5.9];
      if (this.go(S, A, w.at[0], w.at[1], 2.2, dt)) {
        A.o.act = 'sulk';
        A.a = damp(A.a, dp < 3 ? wrap(atan2(A.x - p.x, A.z - p.z)) * 0.6 : 0.25, 3, dt);
        const quiet = dp < 2.6 && hypot(p.vx, p.vz) < 0.5 && !S.panel();
        this.near = quiet ? this.near + dt : 0;
        if (this.near > 1.2 && !this.shuffled) ((this.shuffled = 1), this.say('*it shuffles round*', A));
        if (this.near > 3.4) {
          K.apply(k, { trust: 0.7, mood: 'glad' });
          k.said.how = S.S.day;
          this.save();
          this.shuffled = this.near = 0;
          w.do = 'sit';
          w.t = 7;
          w.at = null;
          this.say(any(['All right.', 'You can stay.', 'You breathe loudly.']), A);
          S.fresh();
        }
      }
      return;
    }
    // two people have hold of it, and it is waiting for somebody to come and settle it
    if (this.row && k.said[this.row.id]) this.row = null;
    const lead = this.row && S.who(this.row.who[0]),
      than = this.row && S.who(this.row.who[1]);
    if (lead && than) {
      const a = atan2(than.x - lead.x, than.z - lead.z),
        d = (lead.thing ? lead.thing.r : 0.8) + 1.1;
      if (this.go(S, A, lead.x + sin(a) * d, lead.z + cos(a) * d, 3, dt, 0.5)) {
        A.o.act = 'thinking';
        A.a = (t % 5 < 2.5 ? a : a + PI) * 0.4;
      }
      return;
    }
    if (w.t <= 0) {
      const L = DOES[k.mood] || DOES.glad;
      let r = Math.random() * L.reduce((a, b) => a + b[1], 0),
        i = 0;
      while (i < L.length - 1 && (r -= L[i][1]) > 0) i++;
      w.do = S.S.day % 3 === 0 && Math.random() < 0.3 ? 'sleep' : L[i][0];
      w.t = 6 + Math.random() * 6;
      w.at = null;
      if (w.do === 'visit') {
        const M = S.actors.filter((a) => MASTERS[a.k] && a.k !== 'kid' && !a.guest);
        w.who = M.length ? any(M) : null;
        if (!w.who) w.do = 'dig';
      }
      if (k.hab.includes('fall') && Math.random() < 0.35) ((w.do = 'fall'), (w.t = 3.2));
    }
    const home = () => this.go(S, A, hx, hz, 2.6, dt);
    switch (w.do) {
      case 'follow': {
        const r = 1.9;
        if (dp > r + 0.7 || w.mv) {
          w.mv = !this.go(S, A, p.x - sin(p.a) * 0.4 + 0.9, p.z - cos(p.a) * 0.4 + 0.5, 4.4, dt, r - 0.5);
          if (w.mv) break;
        }
        A.a = atan2(p.x - A.x, p.z - A.z);
        A.o.act = k.age === 0 ? 'glad' : 'look';
        break;
      }
      case 'visit': {
        const m = w.who,
          a = m.k === 'reed' ? -2.2 : 0.9,
          r = (m.thing ? m.thing.r : 0.8) + 1.15;
        if (this.go(S, A, m.x + sin(a) * r, m.z + cos(a) * r, 2.8, dt)) {
          A.a = atan2(m.x - A.x, m.z - A.z) * 0.75;
          A.o.act = w.t % 4 < 1.6 ? 'look' : m.k === 'puppet' ? 'fall' : 'hold';
          if (A.o.act === 'fall') A.o.act = 'down';
          if (!w.told && !S.panel() && this.said <= 0 && Math.random() < 0.006) {
            w.told = 1;
            this.said = 9;
            S.mutter(m, any(T.SIDE[m.k] || T.SIDE.toad));
          }
        } else w.told = 0;
        break;
      }
      case 'practise':
        if (home()) {
          A.a = 0.5;
          this.practise(S, A, t, k.hab.includes('fast') ? 1.7 : 2.5);
        }
        break;
      case 'dig':
        if (!w.at) w.at = [hx + (Math.random() - 0.5) * 5, hz + 1 + Math.random() * 2];
        if (this.go(S, A, w.at[0], w.at[1], 2.4, dt)) {
          A.o.act = 'dig';
          if (Math.random() < 0.12) this.c.fx.burst(A.x + sin(A.fa) * 0.4, 0.1, A.z + cos(A.fa) * 0.4, 2, A.fa + PI, 1, 2, S.P.line, { up: 2.6, s: 0.08, T: 0.4 }); // prettier-ignore
        }
        break;
      case 'pace': {
        const [sx, sz] = S.L.stair;
        w.leg = w.leg || 1;
        if (this.go(S, A, w.leg > 0 ? hx : sx + 1.6, w.leg > 0 ? hz : sz + 2.6, 4.4, dt)) w.leg *= -1;
        break;
      }
      case 'fall':
        A.o.act = 'down';
        break;
      case 'sleep':
        if (home()) {
          A.o.act = 'sleep';
          A.a = 0.5;
          if (Math.random() < 0.02) this.c.fx.p(A.x + 0.3, 1.4, A.z, 0.2, 0.7, 0, 0xffffff, 0.08, 1.2, -0.2);
        }
        break;
      case 'sit':
      case 'think':
      case 'sore':
      case 'stand':
        if (home()) {
          A.o.act = { sit: 'sit', think: 'thinking', sore: 'sore', stand: 'proud' }[w.do];
          A.a = 0.45;
        }
        break;
      default:
        A.o.act = 'idle';
    }
  }
  // called with whatever you did on the sand this frame
  shoreStep(ev, dt) {
    const S = this.S,
      A = this.A,
      k = this.k;
    if (!A || !S || !S.on || S.panel()) return;
    const p = this.c.sim().p;
    if (this.here && k.mood !== 'sulk' && hypot(p.x - A.x, p.z - A.z) < 6.5)
      for (const v of ev)
        if ((v.k === 'swing' || v.k === 'dash' || v.k === 'guard') && this.copy.length < 3)
          this.copy.push({ k: v.k, a: p.a, t: 0.42 - 0.08 * k.age });
    // it knows when you are leaving
    this.age = (this.age || 0) + dt;
    if (
      this.here &&
      !this.up &&
      this.asked !== S.S.day &&
      !this.noRun() &&
      (this.going || (K.wants(k, S.S.day) && p.z < S.L.stair[1] + 6.5))
    ) {
      // prettier-ignore
      this.up = 1;
      if (!this.going) this.say(any(T.PACKED), A);
    }
  }
  noRun() {
    return !!this.c.store.get().run; // half way up is no time to start
  }
  // ---- talking
  speak(S, A, L, then) {
    this.then = null;
    this.did = 0;
    this.voice();
    const p = this.c.sim().p;
    A.look = clamp(atan2(p.x - A.x, p.z - A.z), -1.5, 1.5);
    p.a = atan2(A.x - p.x, A.z - p.z);
    S.speak(
      L.map((l) => (typeof l === 'string' && l[0] === '*' ? { w: null, t: l.slice(1, -1) } : typeof l === 'string' ? { w: 'kid', t: l } : l)), // prettier-ignore
      A,
      'kid',
      () => {
        this.act = null;
        const f = this.then;
        this.then = null;
        if (f) f();
        else if (then) then();
      },
    );
  }
  chat(S, A) {
    const k = this.k,
      c = this.ctx(S),
      r = T.talk(k, c),
      L = r.lines.map((l) =>
        l.ask ? { ask: l.ask.map(([a, b, fx]) => [a, b, null, () => (K.apply(k, fx), this.feel(fx), this.save())]) } : l,
      );
    // too much attention is also a thing
    if (k.age === 1 && r.id === 'small') {
      this.pest = this.pestD === S.S.day ? (this.pest || 0) + 1 : 1;
      this.pestD = S.S.day;
    }
    k.said.first = S.S.day;
    if (r.end === 'duel') {
      k.said.duel = S.S.day;
      L.push({
        ask: [
          [T.DUEL.yes, [], null, () => (this.then = () => this.lesson('duel'))],
          [T.DUEL.no, T.DUEL.later],
        ],
      });
    } else if (!r.end) {
      const id = K.lessonFor(k, c, () => ((c.day * 37 + k.n * 11) % 100) / 100),
        ask = [];
      if (id) ask.push([T.LABEL.go, [], null, () => (this.then = () => this.lesson(id))]);
      if (!this.going && !this.noRun() && k.said.ask !== c.day)
        ask.push([T.LABEL.come, this.canCome(), null, () => this.come(S)]);
      if (ask.length) {
        if (id) L.push(at(T.OFFER[id], (k.did[id] || 0) + k.n));
        L.push({ ask: [...ask, [T.LABEL.no, []]] });
      } else if (k.day === c.day && !this.redo) {
        this.redo = 1;
        L.push(T.AGAIN, { ask: [[T.LABEL.go, [], null, () => (this.then = () => this.lesson(k.lastL))], [T.LABEL.no, []]] }); // prettier-ignore
      }
    }
    this.save();
    this.speak(S, A, L, () => {
      if (this.pest >= 5 && this.pestD === S.S.day && k.mood !== 'sulk') {
        K.apply(k, { mood: 'sulk' });
        this.pest = 0;
        this.save();
      }
    });
  }
  canCome() {
    const w = K.willing(this.k);
    return w === 'yes' ? T.COMEYES : T.NOTNOW[w] || T.NOTNOW.new;
  }
  come(S) {
    this.k.said.ask = S.S.day;
    if (K.willing(this.k) !== 'yes') return;
    K.answered(this.k, true);
    this.going = 1;
    this.save();
  }
  // how it takes an answer
  feel(fx) {
    const t = (fx && fx.trust) || 0;
    this.act = t >= 0.9 ? 'joy' : t < 0 ? 'hide' : t > 0.4 ? 'glad' : null;
  }
  // somebody is going up the stair. True if it has something to say about that first
  ask(go, back) {
    const S = this.S,
      k = this.k,
      A = this.A;
    if (!this.here || !S || !A || this.asked === S.S.day || this.noRun()) return false;
    if (this.going || !K.wants(k, S.S.day)) return false;
    const L = at(T.STAIR[k.age], S.S.day),
      [sx, sz] = S.L.stair,
      away = () => {
        this.c.show(null);
        const p = this.c.sim().p;
        p.z = sz + 2.4;
        p.a = 0;
        back && back();
      };
    if (hypot(A.x - sx, A.z - sz) > 3.2) ((A.x = sx + 1.5), (A.z = sz + 1.6));
    A.a = 0;
    this.act = 'hold';
    this.speak(
      S,
      A,
      [
        ...L,
        {
          ask: [
            ['“Come on, then.”', T.COMEYES, null, () => this.answer(true, go)],
            ['“Not this time.”', at(T.COMENO, k.no + S.S.day), null, () => this.answer(false, go)],
          ],
        },
      ],
      away,
    );
    return true;
  }
  answer(yes, go) {
    K.answered(this.k, yes);
    this.asked = this.S.S.day;
    this.act = yes ? 'joy' : 'hide';
    if (yes) this.going = 1;
    this.save();
    this.then = () => go();
  }

  // ------------------------------------------------------------ a hunt
  began(run) {
    this.forget();
    if (this.going && this.here) K.setOut(run);
    this.going = 0;
    // it cannot be down here and practising up there as well, unless somebody has asked you to look
    if (this.instead && !(run.seek || []).includes('student') && !run.met.includes('student')) run.met.push('student');
    K.seat(run, this.k, Math.random);
    this.fresh = run;
  }
  install() {
    const q = K.seated(this.k);
    if (!q) return;
    K.install(q);
    setLook(this.look(q));
  }
  // every time there is a new fight to put it in. fresh: the hunt has only just begun
  arm(run, fresh) {
    const sim = this.c.sim(),
      k = this.k;
    this.rig0();
    if (!run || run.below || run.kidL) return;
    this.install();
    if (run.seats && run.seats[K.SEATFLOOR] === 'kid') sim.kidIs = K.seated(k) || undefined;
    if (fresh && this.fresh === run) {
      this.fresh = null;
      const g = K.unwrap(k, sim.p);
      if (g) {
        this.save();
        this.c.later(() => this.c.run === run && this.c.banner(g.name, g.desc), 5600);
      }
      if (k.past.some((q) => q.way === 'eaten') && !sim.p.techs.includes('kid')) sim.p.techs.push('kid');
    }
    if (run.kid && run.kid.on && this.here) {
      sim.kid = Kf.make(K.party(k), run.kid);
      sim.kid.x = sim.p.x - 1.4;
      sim.kid.z = sim.p.z + 0.4;
      if (run.fell === 1) this.c.later(() => this.c.fighting() && this.say(T.LOST[1], null, 1), 900);
    }
  }
  rig0() {
    if (this.r) this.r.dispose();
    this.r = null;
  }
  wipe() {
    this.rig0();
    this.props && this.props.forEach((f) => f());
    this.props = null;
    this.mute();
  }
  mute() {
    $('kd-say').className = $('kd-side').className = '';
    this.sayT = this.sideT = 0;
  }
  // a word over its head
  say(t, at_ = null, low = 0) {
    const e = $('kd-say'),
      aside = t[0] === '*';
    e.textContent = aside ? t.slice(1, -1) : t;
    e.className = '';
    void e.offsetWidth;
    e.className = 'on' + (aside || low ? ' aside' : '');
    this.sayT = 1.1 + t.length * 0.03 + (low ? 1.4 : 0);
    this.sayAt = at_;
    if (!aside && !low) {
      this.voice();
      if (!(this.hushT > performance.now())) {
        this.hushT = performance.now() + 900;
        this.c.B.sound(this.c.B.pace('kid', e.textContent), e.textContent);
      }
      if (this.r) this.r.kick(1.5);
    }
  }
  shout(k, i) {
    const L = T.SHOUT[k];
    this.say(i == null ? any(L) : at(L, i));
  }
  event(v) {
    if (this.L) this.hear(v);
    if (v.k === 'clear' && this.r && this.c.sim().kid && !this.L) this.c.later(() => this.r && this.shout('clear'), 260);
    if (v.k !== 'kid') return;
    const { fx, A, cam, float } = this.c,
      k = this.c.sim().kid,
      col = 0x9fd8ff,
      e = v.e;
    if (!k) return;
    switch (v.w) {
      case 'hit':
      case 'bite':
        this.slash(k, v.a);
        A.play('khit', { k: e.k });
        fx.burst(v.x, 0.9, v.z, 5, v.a, 1.5, 6, INKCOL[e.k], { spl: 1, s: 0.09, up: 3 });
        fx.star(v.x - sin(v.a) * e.r, 1.0, v.z - cos(v.a) * e.r, v.w === 'bite' ? 0.6 : 0.5, col, 0.6, 0.35, cam);
        if (k.q.hab.includes('sorry') && Math.random() < 0.5) this.shout('sorry');
        break;
      case 'toss': {
        A.play('khop');
        fx.pierce(k.x + sin(v.a) * 0.4, 0.9, k.z + cos(v.a) * 0.4, v.a, max(0.6, hypot(v.x - k.x, v.z - k.z) - e.r - 0.3), 0xffd23d, 0.2, 0.2); // prettier-ignore
        fx.star(v.x - sin(v.a) * e.r, 1.1, v.z - cos(v.a) * e.r, 0.5, 0xffd23d, 0.6, 0.3, cam);
        break;
      }
      case 'parry':
        A.play('kparry');
        fx.star(k.x + sin(v.a) * 0.6, 0.9, k.z + cos(v.a) * 0.6, 0.8, 0xffc400, 0, 0, cam);
        fx.ring(k.x, k.z, 0.2, 1.4, 0.26, 0xffffff, 0.24, 0.8);
        this.shout('parry');
        break;
      case 'slip':
        A.play('khop');
        this.shout('slip');
        break;
      case 'down':
      case 'out':
        A.play('kouch');
        fx.burst(k.x, 0.7, k.z, 10, v.a + PI, 2, 5, 0x3f9dff, { spl: 1, s: 0.11, up: 4 });
        this.shout(v.w === 'out' ? 'out' : Math.random() < 0.5 ? 'hurt' : 'down');
        break;
      case 'up':
        this.shout('up');
        break;
      case 'saved':
        float('saved it', k.x, k.z, 'good');
        fx.ring(k.x, k.z, 0.3, 1.8, 0.35, col, 0.3, 0.5);
        this.shout('saved');
        break;
      case 'guard':
        this.slash(k, v.a);
        A.play('kparry');
        this.shout('guard');
        break;
      case 'now':
      case 'throw':
        A.play('kcall');
        fx.ring(k.x, k.z, 1.8, 0.5, 0.4, col, 0.3, 0.6);
        this.shout(v.w);
        break;
      case 'both': {
        A.play('kboth', { w: this.c.sim().p.blade });
        A.sting('chain2');
        this.c.sh(0.5);
        this.c.slow(0.3, 0.22);
        const a = v.a;
        fx.slash(e.x - sin(a) * 1.4, 1.1, e.z - cos(a) * 1.4, a, 3, 2.7, 1, col, { w: 1.3, T: 0.36, tilt: 0.6 });
        fx.slash(e.x + sin(a) * 1.4, 1.1, e.z + cos(a) * 1.4, a + PI, 3, 2.7, 1, 0xff5fa8, { w: 1.3, T: 0.36, tilt: -0.6 });
        fx.star(e.x, 1.4, e.z, 1.9, 0xffc400, 0.7, 1.4, cam);
        fx.star(e.x, 1.4, e.z, 1.2, col, -0.7, 1.4, cam);
        this.shout('both');
        break;
      }
      case 'thrown':
        A.play('dash');
        A.play('tech', { id: 'reed' });
        A.sting('chain2');
        this.c.sh(0.35);
        this.c.slow(0.35, 0.16);
        fx.burst(k.x, 0.9, k.z, 16, v.a, 0.6, 13, col, { g: 0, T: 0.35, up: 0.6 });
        this.c.you().kick(-6);
        this.say(any(['WEEEEE', 'I AM A SWORD', 'HUUUUUP']));
        break;
      case 'shy':
        break;
      case 'first': {
        const F = T.FIRSTS[v.id],
          seen = this.k.said['f_' + v.id];
        if (!F || this.L) break;
        if (!seen) {
          // once in its life, everybody stops to look
          this.k.said['f_' + v.id] = 1;
          this.save();
          // what you have to do about it goes across the screen. What it is proud of goes over its head
          if (['now', 'throw', 'mk'].includes(v.id)) this.c.later(() => this.c.fighting() && this.c.banner(...F), 60);
          else this.c.later(() => this.c.fighting() && this.say(`*${F[1]}*`), 950);
        }
      }
    }
  }
  slash(k, a) {
    this.c.A.play('kcut');
    this.c.fx.slash(k.x, 0.75, k.z, a, 1.7 + 0.15 * this.k.age, 2.3, (this.n = -(this.n || 1)), 0x7fc4ff, {
      w: 0.5,
      T: 0.2,
      tilt: 0.6,
    });
  }
  // ---- every frame
  draw(dt, t) {
    const c = this.c,
      sim = c.sim(),
      run = c.run,
      k = sim.kid,
      m = c.getMode();
    if (this.sayT > 0 || this.sideT > 0) this.words(dt);
    if (this.L) this.drawLesson(dt);
    if (this.L && this.L.o) return;
    const cine = c.getCine(),
      on = k && run && !c.stage.on && ['fight', 'wait', 'dead', 'reward', 'choice', 'intro', 'cards', 'grow'].includes(m) && !(cine && ['master', 'grow', 'fuse', 'scene'].includes(cine.k)); // prettier-ignore
    if (!on) {
      if (this.r) this.r.vis(false);
      return;
    }
    // a little smaller up here than on the sand, so that there is never a doubt whose fight it is
    if (!this.r) this.r = new KidRig(c.scene, { ...this.look(), size: [1, 0.96, 0.88, 0.82][this.k.age] });
    const r = this.r,
      o = this.o,
      p = sim.p;
    r.vis(true);
    let act;
    const fighting = m === 'fight' || m === 'wait' || m === 'dead';
    if (fighting) {
      this.rest = null;
      act = { idle: 'idle', land: 'up', now: k.how === 'throw' ? 'tuck' : 'now' }[k.st] || k.st;
      const v = hypot(k.vx, k.vz);
      if (act === 'idle' && v > 1.3) act = k.shy > 0 ? 'shy' : 'walk';
      else if (act === 'idle' && k.q.hab.includes('early')) act = 'brace';
      if (sim.state === 'clear' || m === 'wait') act = k.st === 'out' ? 'out' : 'joy';
      if (p.st === 'dead') act = 'hide';
      if (act === 'out' && v > 0.8) act = 'walk';
      const e = sim.enemies.find((q) => q.mk === k) || (k.last && sim.alive(k.last) ? k.last : null);
      o.see = e ? { x: e.x, z: e.z, y: 1.1 } : { x: p.x, z: p.z, y: 1 };
    } else {
      // nobody is fighting. It sits where you sit
      const rest = m === 'reward' || (m === 'cards' && cine && cine.k === 'beach');
      // (only in the picture: somebody may have come in half way through a fight, and that fight has to go on from where it was)
      const w = this.rest || (this.rest = { x: k.x, z: k.z, a: k.a });
      w.x = damp(w.x, p.x + (rest ? 1.35 : -1.25), 5, dt);
      w.z = damp(w.z, p.z + (rest ? 0.25 : 0.35), 5, dt);
      w.a = rest && cine && cine.k !== 'beach' ? damp(w.a, PI, 4, dt) : damp(wrap(w.a), p.a, 5, dt);
      act = rest ? 'sit' : 'look';
      o.see = null;
    }
    const at_ = fighting ? k : this.rest;
    Object.assign(o, {
      x: at_.x,
      z: at_.z,
      a: at_.a,
      y: fighting ? k.y || 0 : 0,
      act,
      flash: k.st === 'down' && k.t < 0.09 ? 0.1 : 0,
    });
    o.t += dt;
    if (k.st === 'down' && k.t > 0.3 && Math.random() < 0.12)
      c.fx.p(k.x + 0.5 * sin(t * 7), 1.0, k.z + 0.5 * cos(t * 7), 0, 0.3, 0, 0xffe45c, 0.09, 0.35, 0);
    if (k.st === 'now' && Math.random() < 0.3) c.fx.p(k.x + (Math.random() - 0.5) * 0.7, 0.3, k.z + (Math.random() - 0.5) * 0.7, 0, 2.2, 0, 0x9fd8ff, 0.08, 0.5, -1); // prettier-ignore
    if (k.st === 'thrown') c.fx.p(k.x, 0.9, k.z, 0, 0.4, 0, 0x9fd8ff, 0.2, 0.3, 0);
    this.sees = this.sees || {};
    r.update(o, dt);
  }
  words(dt) {
    const c = this.c,
      put = (e, x, y, z, under) => {
        const q = c.proj(x, y, z),
          w = e.offsetWidth;
        e.style.transform = `translate(${clamp(q[0] - w / 2, 8, innerWidth - w - 8).toFixed(1)}px,${clamp(q[1] - (under ? -4 : e.offsetHeight), 8, innerHeight - 60).toFixed(1)}px)`; // prettier-ignore
      };
    if (c.panel() && c.getMode() === 'shore') return this.mute();
    if (this.sayT > 0) {
      const A = this.sayAt,
        k = (this.L && this.L.at && this.L.at()) || c.sim().kid || (this.A && this.S && this.S.on ? this.A : null),
        q = A || k;
      if ((this.sayT -= dt) <= 0 || !q) $('kd-say').className = '';
      else if (this.S && this.S.on)
        put($('kd-say'), q.x, 0, q.z + 0.5, 1); // over its head is where its name goes
      else put($('kd-say'), q.x, (q.top ? q.top() : [1.35, 2.15, 2.3, 2.8][this.k.age]) + 0.1, q.z);
    }
    if (this.sideT > 0) {
      if ((this.sideT -= dt) <= 0) $('kd-side').className = '';
      else put($('kd-side'), this.sideAt.x, this.sideAt.h, this.sideAt.z);
    }
  }
  // the fight is over for good, one way or another
  chose(k, eat) {
    if (k !== 'kid') return;
    K.metUp(this.k, eat);
    this.save();
  }
  // coming home. r: the hunt, if there was one
  // Is the first of them owed a visit? Something else was always new on the shore, and it used to be ten hunts before there was a day for it
  due(r) {
    const k = this.k;
    return (
      k.st === 'away' && !k.n && !k.wait && !!r && !!r.deeds && !r.below && (r.deeds.kill || 0) > 0 &&
      K.huntsOf(this.c.led(), r) >= ((this.c.shore().S.student || r.student) === 'eaten' ? 6 : 4)
    ); // prettier-ignore
  }
  back(r, o) {
    this.forget();
    this.going = this.up = this.asked = this.redo = 0;
    this.news = null;
    const S = this.c.shore().S,
      k = this.k,
      was = k.st,
      Q = r && r.kid && r.kid.on ? { ...r.kid } : null;
    if (r && (r.below || r.kidL)) return;
    const real = r && r.deeds ? r : null,
      ch = K.home(k, {
        led: this.c.led(),
        run: real,
        how: (real && real.over) || 'left',
        day: S.day + (S.stir || !S.day ? 1 : 0),
        student: S.student || (r && r.student),
        lost: (S.tale || {}).lost,
        worn: this.c.worn(),
        rnd: Math.random,
        room: this.c.room(),
      });
    if (Q && was === 'here') this.news = T.came(this.name, Q, k);
    else if (was === 'here' && k.st === 'done') this.news = K.last(k).name + ' was not by the fire.';
    if (ch) this.save();
    const run = this.c.store.get().run;
    if (run && real && !real.over) this.c.store.set({ run: { ...run, kid: real.kid } });
    if (o && o.from === 'lesson') this.hello = 0;
    if (k.st === 'done' && was === 'here') this.left = K.last(k);
  }
  // and what it adds to the list
  tell(t) {
    if (t && this.news) t.well.unshift(this.news); // first: only one of these is shown
    this.news = null;
  }
  // it went while you were out
  arrived() {
    // the first line under the name of the place, on the day somebody turns up
    if (this.k.st === 'asking' && !this.k.said.asked && this.S && this.S.on) {
      const q = T.ARRIVE[{ taught: 'taught', eaten: 'eaten' }[this.S.S.student] || 'passed'];
      $('sh-s').textContent = this.k.past.length ? T.ARRIVE.passed.here : q.here;
    }
    if (!this.left) return;
    const q = this.left;
    this.left = null;
    const then = () => this.c.cards(T.END.own.never, () => this.c.home({ from: 'lesson' }), q.name);
    this.c.later(() => (this.c.panel() ? (this.wait = then) : then()), 900);
  }

  // ------------------------------------------------------------ lessons, and the last one
  get busy() {
    return !!this.L;
  }
  lesson(id) {
    const c = this.c,
      S = this.S,
      home = S && S.c ? S.c.home.filter((k) => T.SIDE[k]) : [];
    c.wipe(() => {
      c.leaveShore();
      const r = c.newRun();
      r.kidL = id;
      c.setRun(r);
      c.load();
      c.world.set('tide');
      const sim = c.sim();
      sim.clearField();
      sim.state = 'lesson';
      document.body.dataset.kl = id;
      const L = (this.L = { id, t: 0, n: 0, bad: 0, w: {}, side: 4, over: 0 });
      this.props = [];
      setLook(this.look());
      if (id === 'duel') return this.duel(L);
      c.mode('fight');
      c.show(null);
      c.A.music('kidsmall', 1);
      $('skip').hidden = false;
      $('skip').textContent = 'That will do';
      const s = { show: [this.lShow, 5], hit: [this.lHit, 3], parry: [this.lParry, 5], catch: [this.lCatch, 3], still: [this.lStill, 7], both: [this.lBoth, 3] }[id] || [this.lShow, 5]; // prettier-ignore
      L.need = s[1];
      s[0].call(this, L, sim);
      if (L.o) sim.inView = [L.o];
      this.crowd(L, home, id);
      c.banner(T.LESSON[id].name, '');
    });
  }
  // whoever wanted to watch
  crowd(L, home, id) {
    const c = this.c,
      d = c.shore().S.day,
      W = id === 'still' && home.includes('reed') ? ['reed', ...home.filter((k) => k !== 'reed')] : home.map((_, i) => home[(i + d) % home.length]); // prettier-ignore
    L.crowd = W.slice(0, 2).map((k, i) => {
      const r = RIGS[k](c.scene),
        o = { k, x: id === 'duel' ? 5.6 + i * 3.4 : (i ? 1 : -1) * 6.9, z: id === 'duel' ? -6.2 + i * 1.8 : -4.9, a: i || id === 'duel' ? -0.75 : 0.75, y: 0, st: 'idle', t: 0, spawnT: 0, flash: 0, d: MASTERS[k], r: 1, master: 1, hp: 1, max: 1, phase: 1, atk: null }; // prettier-ignore
      this.props.push(() => r.dispose());
      return { r, o, k };
    });
  }
  // a post to hit
  target(sim, x, z) {
    const e = sim.spawn('post', x, z, false);
    e.d = { ...e.d, speed: 0, strings: [], heavy: 1 };
    e.hp = e.max = 260;
    e.postMax = 1e9;
    e.spawnT = 0.3;
    return e;
  }
  foe(sim, strings, cd) {
    const e = sim.spawn('kid', 0, -2.6, true);
    e.d = { ...MASTERS.kid, r: 0.45, keep: 2.6, speed: 3.6, strings, cd };
    e.hp = e.max = 1e5;
    e.postMax = 1e9;
    e.dmgK = 1;
    e.cool = 1.2;
    e.spawnT = 0.3;
    return e;
  }
  lShow(L, sim) {
    L.e = this.target(sim, 1.4, -1.9);
    L.o = { x: -2.1, z: -0.9, a: 0.9, act: 'look' };
    L.q = [];
    sim.p.meter = 2;
    L.at = () => L.o;
    this.say(any(T.OFFER.show));
  }
  lHit(L, sim) {
    L.e = this.foe(sim, [{ range: 4, steps: [{ pre: 0.75, shape: { t: 'arc', r: 2.4, a: 1.9 }, dmg: 3, lunge: 1.8, rec: 0.8 }] }], [1, 1.5]); // prettier-ignore
    L.at = () => L.e;
    this.say(any(T.INLESSON.hit.wait));
  }
  lParry(L, sim) {
    L.e = this.foe(sim, [{ range: 4.4, steps: [{ pre: 0.62, shape: { t: 'arc', r: 2.5, a: 2 }, dmg: 4, lunge: 2, rec: 0.5 }] }], [0.7, 1]); // prettier-ignore
    L.at = () => L.e;
  }
  lCatch(L) {
    L.o = { x: 0, z: -1.6, a: 0, act: 'glad', vx: 0, vz: 0, free: 1.2 };
    L.at = () => L.o;
    this.say(any(T.OFFER.catch));
  }
  lStill(L) {
    L.o = { x: -1.7, z: 2.6, a: 0.5, act: 'proud', fall: 0 };
    L.at = () => L.o;
    this.say(any(T.OFFER.still));
  }
  lBoth(L, sim) {
    L.e = this.target(sim, 0, -2);
    sim.kid = Kf.make(K.party(this.k), {});
    sim.kid.drill = 1;
    Kf.place(sim);
    this.say(any(T.OFFER.both));
  }
  // what the lesson makes of whatever just happened
  hear(v) {
    const L = this.L,
      c = this.c,
      sim = c.sim(),
      I = T.INLESSON[L.id];
    if (L.over || c.getMode() !== 'fight') return;
    const got = (n = 1) => {
      L.n += n;
      c.A.play('ok');
    };
    if (L.id === 'show') {
      const k = { hit: v.how === 'heavy' ? 'cut' : 0, dash: 'dash', guard: 'guard', tech: 'tech' }[v.k];
      if (!k || L.t < (L.last || 0) + 0.75 || L.q.length > 1) return;
      L.last = L.t;
      L.q.push({ k, t: 0.5 });
      const w = { cut: 'quick', dash: 'slip', guard: 'answer', tech: 'trick' }[k];
      L.w[w] = (L.w[w] || 0) + 0.16;
    }
    if (L.id === 'hit') {
      if (v.k === 'hurt') {
        got();
        this.say(at(I.did, L.n - 1));
        L.e.act = L.n > 1 ? 'joy' : 'freeze';
        L.joy = 1.1;
      } else if (v.k === 'parry' || v.k === 'block' || v.k === 'slip') {
        this.say(at(I.not, L.bad++));
        L.e.act = 'hide';
        L.joy = 1.3;
      }
    }
    if (L.id === 'parry') {
      if (v.k === 'parry') {
        got();
        this.say(at(I.good, L.n - 1));
        const s = L.e.d.strings[0].steps[0];
        s.pre = max(0.3, s.pre - 0.07);
        if (L.n === 3) {
          this.say(I.last[0]);
          L.e.d.strings = [
            {
              range: 4.6,
              steps: [
                { ...s, rec: 0.12 },
                { ...s, pre: 0.24, flip: 1, rec: 0.7 },
              ],
            },
          ];
        }
      } else if (v.k === 'hurt' || v.k === 'block') this.say(at(I.miss, L.bad++));
    }
    if (L.id === 'still' && ['dash', 'guard', 'swing', 'tech', 'empty'].includes(v.k)) L.moved = 1;
    if (L.id === 'both' && v.k === 'kid') {
      if (v.w === 'both' || v.w === 'thrown') got();
      if (v.w === 'now' || v.w === 'throw') L.called = L.t;
    }
    if (L.id === 'duel') void sim;
  }
  // sixty times a second, while one is going on
  tick() {
    const L = this.L;
    if (!L || L.id === 'duel' || this.c.getMode() !== 'fight') return;
    const c = this.c,
      sim = c.sim(),
      p = sim.p,
      I = T.INLESSON[L.id],
      i = c.input();
    L.t += DT;
    p.hp = max(p.hp, p.max * 0.75);
    if (L.over) {
      if ((L.over -= DT) <= 0) this.leave();
      return;
    }
    if (L.e && L.id !== 'hit' && L.id !== 'parry') ((L.e.hp = L.e.max), (L.e.post = 0)); // it is only a post
    if (L.joy > 0 && (L.joy -= DT) <= 0) L.e.act = null;
    if (L.joy > 0) L.e.cool = max(L.e.cool, 0.5);
    if (L.id === 'show') {
      const o = L.o,
        q = L.q[0];
      o.a = atan2(L.e.x - o.x, L.e.z - o.z);
      if (p.meter < 1 && L.t > 6) p.meter = 1;
      if (!q) o.act = L.t % 5 < 1 ? 'itchy' : 'look';
      else if ((q.t -= DT) < 0) {
        if (!q.on) {
          q.on = 1;
          q.t = 0.6;
          o.act = { cut: 'cut', dash: 'hop', guard: 'brace', tech: 'shout' }[q.k];
          if (q.k === 'cut') {
            this.swish({ x: o.x, z: o.z, a: o.a + 0.4, S: 1.15 }, 1.6);
            c.A.play('kcut');
            if (hypot(o.x - L.e.x, o.z - L.e.z) < 2.6) c.A.play('khit', { k: 'post' });
          }
          if (q.k === 'dash') o.push = 0.2;
          if (q.k === 'tech') (c.fx.burst(o.x, 1, o.z, 8, o.a, 1.4, 4, 0x9fd8ff, { up: 3, s: 0.1 }), c.A.play('empty'));
          this.say(any(L.n >= L.need - 2 ? I.got : I[q.k]));
        } else {
          L.q.shift();
          L.n++;
          c.A.play('ok');
        }
      }
      if (o.push > 0) {
        o.push -= DT;
        o.x += cos(o.a) * -9 * DT * (L.n % 2 ? 1 : -1);
      }
      const d = hypot(o.x - p.x, o.z - p.z);
      if (d < 1.1) ((o.x -= (p.x - o.x) * 0.06), (o.z -= (p.z - o.z) * 0.06));
    }
    if (L.id === 'catch') this.flee(L, p, I);
    if (L.id === 'still') {
      const mv = hypot(i.mx, i.mz) > 0.2 || L.moved,
        o = L.o;
      L.moved = 0;
      if (mv && L.t > 1.6 && !(o.fall > 0)) {
        L.n = max(0, L.n - 2);
        L.bad++;
        o.fall = 1.3;
        this.say(at(I.broke, L.bad));
        c.A.play('empty');
      } else if (!mv && L.t > 1.2) L.n = min(L.need, L.n + DT);
      o.fall = max(0, (o.fall || 0) - DT);
      o.act = o.fall > 0 ? 'down' : L.n > 5 ? 'freeze' : 'proud';
      if (!mv && (L.hum = (L.hum || 0) + DT) > 2.6) ((L.hum = 0), this.say(at(I.calm, (L.i = (L.i || 0) + 1))));
    }
    if (L.id === 'both') {
      const k = sim.kid;
      if (k.st === 'idle') ((k.tie = 1), (k.dmg = 0), (k.cool = min(k.cool, L.n ? 1.4 : 0.9)));
      if (k.cool < 0.5) k.last = L.e;
      if (L.called && k.st === 'idle' && L.t - L.called > 4) ((L.called = 0), this.say(at(I.miss, L.bad++)));
    }
    // opinions
    if (L.crowd.length && (L.side -= DT) < 0) {
      L.side = 5.5 + Math.random() * 3;
      const w = L.crowd[(L.sn = (L.sn || 0) + 1) % L.crowd.length],
        e = $('kd-side'),
        t = at(T.SIDE[w.k], c.shore().S.day + L.sn);
      e.textContent = t;
      e.className = '';
      void e.offsetWidth;
      e.className = 'on';
      this.sideT = 2.6;
      this.sideAt = { x: w.o.x, z: w.o.z, h: 3.2 };
      c.B.sound(c.B.pace(w.k, t), t);
      if (w.r.kick) w.r.kick(2);
    }
    const tip = $('tip'),
      D = c.device(),
      B = c.label(),
      key = { show: B.atk, hit: '', parry: B.guard, catch: B.dash, still: '', both: this.throws() ? B.dash : B.atk }[L.id];
    $('tip-k').textContent = key;
    $('tip-k').hidden = !key;
    $('tip-t').textContent = L.id === 'both' && this.throws() ? 'Dash into it when it shouts' : T.LESSON[L.id].tip;
    tip.style.setProperty('--n', clamp(L.n / L.need, 0, 1));
    tip.classList.add('on');
    void D;
    if (L.n >= L.need - 0.001 || L.t > 50) this.done();
  }
  throws() {
    return ['slip', 'trick', 'hungry'].includes(K.styleOf(this.k));
  }
  flee(L, p, I) {
    const o = L.o,
      c = this.c,
      d = hypot(o.x - p.x, o.z - p.z);
    o.free = max(0, o.free - DT);
    if (o.free > 0) {
      o.vx *= 0.9;
      o.vz *= 0.9;
      o.act = L.n ? 'laugh' : 'glad';
      o.a = atan2(p.x - o.x, p.z - o.z);
    } else {
      // whichever way there is most beach and least of you
      let b = 0,
        bs = -1e9;
      const s = [5.4, 6.4, 7.1][L.n] || 7;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU,
          x = o.x + sin(a) * 2.2,
          z = o.z + cos(a) * 2.2,
          e = hypot(x / ARENA.x, z / ARENA.z),
          q = hypot(x - p.x, z - p.z) - 9 * max(0, e - 0.72) + 0.7 * cos(a - (o.dir || 0));
        if (q > bs) ((bs = q), (b = a));
      }
      o.dir = b;
      const v = d < 5 ? s : 1.2;
      o.vx += (sin(b) * v - o.vx) * 0.13;
      o.vz += (cos(b) * v - o.vz) * 0.13;
      o.a = d < 5.5 ? atan2(o.vx, o.vz) : atan2(p.x - o.x, p.z - o.z);
      o.act = d < 5 ? 'walk' : 'wave';
      if (Math.random() < 0.006) this.say(any(I.run));
      if (d < 1.25) {
        L.n++;
        c.A.play('ok');
        c.fx.ring(o.x, o.z, 0.3, 2, 0.35, 0x9fd8ff, 0.4);
        this.say(at(I.got, L.n - 1));
        o.free = 1.7;
        const a = atan2(o.x - p.x, o.z - p.z);
        o.vx = sin(a) * 9;
        o.vz = cos(a) * 9;
      }
    }
    o.x += o.vx * DT;
    o.z += o.vz * DT;
    const e = hypot(o.x / ARENA.x, o.z / ARENA.z);
    if (e > 0.93) ((o.x *= 0.93 / e), (o.z *= 0.93 / e));
  }
  drawLesson(dt) {
    const L = this.L,
      c = this.c;
    for (const w of L.crowd || []) {
      w.o.t += dt;
      w.r.update(w.o, dt, 0.34);
    }
    if (!L.o) return;
    if (!this.r) this.r = new KidRig(c.scene, this.look());
    const p = c.sim().p;
    Object.assign(this.o, { x: L.o.x, z: L.o.z, a: L.o.a, y: 0, act: L.o.act, flash: 0, see: { x: p.x, z: p.z, y: 1 } });
    this.r.vis(c.getMode() !== 'wipe' || !!this.r);
    this.r.update(this.o, dt);
  }
  // enough for today
  done() {
    const L = this.L,
      c = this.c,
      good = clamp(L.n / L.need, 0, 1);
    L.over = 2.1;
    L.real = K.learnt(this.k, L.id, c.shore().S.day, { w: L.w, good });
    this.save();
    if (L.e) L.e.d = { ...L.e.d, strings: [] };
    if (L.e && L.e.k === 'kid') L.e.act = 'joy';
    if (L.o) ((L.o.act = 'joy'), (L.q = []));
    c.A.sting('spare');
    $('tip').classList.remove('on');
    c.banner(...T.LESSON[L.id].end);
  }
  // the button in the corner, or the pause sheet. A lesson you walk out of still happened
  skip() {
    const L = this.L;
    if (!L || L.id === 'duel') return false;
    if (!L.over) {
      if (L.n > 0) K.learnt(this.k, L.id, this.c.shore().S.day, { w: L.w, good: 0.3 });
      this.save();
      L.over = 9;
      this.leave();
    }
    return true;
  }
  tidy() {
    this.L = null;
    delete document.body.dataset.kl;
    $('skip').hidden = true;
    $('skip').textContent = 'Skip lesson';
    $('tip').classList.remove('on');
    $('tip-k').hidden = false;
    this.mute();
  }
  leave() {
    const L = this.L;
    if (!L || L.gone) return;
    L.gone = 1;
    this.lately = L.id;
    this.c.home({ from: 'lesson' });
  }
  // you are standing on the shore again, next to it
  landed() {
    const S = this.S,
      A = this.A,
      p = this.c.sim().p,
      id = this.lately;
    this.lately = null;
    if (!A || !S) return;
    p.x = A.x - 1.5;
    p.z = A.z + 0.7;
    p.a = PI / 2;
    this.hello = 0;
    if (!id) return;
    A.o.act = 'joy';
    this.ai = { do: 'practise', t: 7 };
    this.c.later(
      () => S.on && !S.panel() && this.say(any(['HA.', 'Like that!', 'Again tomorrow?', 'I am going to tell the crab.']), A),
      700,
    );
    if (this.k.gift && !this.told) {
      this.told = 1;
      this.c.later(() => S.on && !S.panel() && this.say('*it has put something in your scarf*', A), 3200);
    }
  }

  // ---- properly
  duel(L) {
    const c = this.c,
      sim = c.sim(),
      q = K.sum(this.k);
    sim.kidIs = { ...q, proper: 1, like: K.likeYou(this.k, this.c.led().deeds) }; // the rules make its moves out of this, so the fight can be written down
    setLook(this.look());
    sim.p.z = 4.4;
    const e = sim.startMaster('kid', 0);
    e.spawnT = 0;
    e.a = 0;
    L.e = e;
    L.q = q;
    L.crowd = [];
    this.crowd(L, this.S && this.S.c ? this.S.c.home.filter((k) => T.SIDE[k]) : [], 'duel');
    c.intro(e, q.name, T.SWORDS[q.sword].name + '. ' + T.WAYNAME[q.style], T.DUEL.intro[q.style]);
  }
  // it has gone down
  kneel(e) {
    const c = this.c;
    c.mode('wait');
    c.slow(0.25, 0.9);
    c.A.music('kidsmall', 0);
    c.later(() => this.after2(e, 'won'), 1700);
  }
  // or you have
  beaten() {
    const c = this.c,
      e = this.L && this.L.e;
    c.mode('wait');
    c.slow(0.3, 1);
    c.A.music('kidsmall', 0);
    if (e) Object.assign(e, { st: 'idle', atk: null, act: 'look', y: 0 });
    c.later(() => this.after2(e, 'lost'), 1700);
  }
  after2(e, how) {
    const c = this.c,
      sim = c.sim(),
      p = sim.p,
      k = this.k,
      L = this.L;
    if (!L) return;
    e.x = clamp(e.x, -4, 5);
    e.z = clamp(e.z, -3, 2);
    p.x = e.x - 2.1;
    p.z = e.z + 0.6;
    p.a = PI / 2;
    if (how === 'won') p.st = 'free';
    e.a = -0.7;
    e.act = how === 'won' ? 'sat' : 'proud';
    sim.state = 'done';
    c.mode('choice');
    c.cine({ k: 'kneel', e });
    const W = T.DUEL[how],
      w = K.wish(k),
      opts = K.endings(k, how).map((id) => ({ id, t: T.END[id].t, d: id === w && k.trust >= 5 ? T.WANTED : T.END[id].d }));
    c.pay.done();
    c.ask(K.nameOf(k), k.trust < 4 ? W.low : W.text, opts, (o) => this.settle(o.id, how, e));
  }
  settle(id, how, e) {
    const c = this.c,
      k = this.k,
      name = K.nameOf(k);
    K.settle(k, id, how, c.shore().S.day);
    this.save();
    if (id === 'eaten') {
      c.A.play('eat');
      c.A.play('bite');
      c.fx.burst(e.x, 1.1, e.z, 40, 0, TAU, 6, 0x3f9dff, { up: 6, s: 0.15, T: 1, spl: 1 });
      const r = c.rigs.get(e.id);
      if (r) r.vis(false);
      e.off = true;
    } else {
      e.act = id === 'garden' ? 'sit' : 'joy';
      c.A.sting('spare');
    }
    c.show(null);
    c.cards(T.END[id][how], () => c.home({ from: 'lesson' }), name);
  }

  // ------------------------------------------------------------ lists
  pause(box) {
    const r = this.c.run;
    if (!r || !r.kid || !r.kid.on || !this.here) return;
    const d = document.createElement('div'),
      b = document.createElement('b'),
      s = document.createElement('span');
    b.textContent = this.name;
    s.textContent = `Came with you. ${T.WAYNAME[K.styleOf(this.k)]}`;
    d.append(b, s);
    box.append(d);
  }
  larder(sec) {
    const k = this.k;
    if (k.st === 'away' && !k.past.length) return;
    const AGE = ['small', 'mostly legs', 'nearly your height', 'grown'],
      W = { seat: 'has a seat on the stair', own: 'went up by itself', road: 'went to see what was over the hill', school: 'teaches the small ones', garden: 'grows tomatoes', eaten: 'you ate it' }; // prettier-ignore
    sec('Students', [
      ...k.past.map((q) => [q.name, `${W[q.way]}. ${T.SWORDS[q.sword].name}. “${q.cut}”`, 1]),
      ...(k.st === 'here' ? [[this.name, `${AGE[k.age]}. ${T.WAYNAME[K.styleOf(k)]}${k.cut ? ` “${k.cut}”` : ''}`, 1]] : []),
    ]);
  }
  // for tests
  get K() {
    return K;
  }
  get words_() {
    return T;
  }
}
void V;
void ink;
void part;
