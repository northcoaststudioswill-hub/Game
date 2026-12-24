// A yard with one fight in it, behind the menus: the real rules, the real bodies and the real marks on the floor, with nobody's hands on it.
// The larder uses it to show every blow a master has and what answers it, and every blow of a sword on somebody made of straw.
// The fight is a Sim of its own. Nothing of the hunt, the shore or the save is touched by it, and it is all taken away again.
import * as THREE from 'three';
import { FX, V, G, C, TAU, part, lathe, clamp, damp, ball, merge } from './gfx.js';
import { Sim, DT } from './sim.js';
import { ENEMIES, MASTERS, BLADES, HUNTER } from './data.js';
import { FOES } from './below.js';
import { RIVALS, isRival, shape as rivalShape } from './widerivals.js';
import { RIGS, Squid, Foe, echoRig, INKCOL } from './rigs.js';
import { Hits } from './hitplay.js';
import { HB } from './hitbody.js';
import { WHO } from './hitdata.js';
import { Payoff } from './payoff.js';
import { PAL } from './world.js';
import * as WF from './widefx.js';
import * as FF from './forgefx.js';
import * as Fg from './forge.js';
import { dressed } from './growths.js';
import { plant } from './uppersim.js';
const { sin, cos, tan, max, min, abs, hypot, atan2, PI, random } = Math;
const NONE = { mx: 0, mz: 0, aim: null };

// ================================================================ somebody made of straw
class Straw extends Foe {
  constructor(s) {
    super(s);
    this.R = 0.9;
    const m = this.m(0xffd98a, { shade: 0xc98238, gloss: 0.97 }),
      r = this.m(0xc8442e, { shade: 0x7a1d3a }),
      w = this.m(0x7a4a2e, { shade: 0x3d1f22 });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    const put = (g, k, o) => this.add(g, k, { to: this.bd, ...o });
    put(new THREE.CylinderGeometry(0.075, 0.1, 1.1, 8), w, { p: [0, 0.4, 0] });
    put(lathe([[0, 0.62], [0.36, 0.6], [0.5, 0.86], [0.27, 1.12], [0.47, 1.42], [0.36, 1.74], [0, 1.8]], 14), m, {}); // prettier-ignore
    put(new THREE.TorusGeometry(0.3, 0.06, 7, 16).rotateX(PI / 2), r, { p: [0, 1.12, 0] });
    put(new THREE.TorusGeometry(0.36, 0.05, 7, 16).rotateX(PI / 2), r, { p: [0, 1.7, 0] });
    put(ball(0.29, 14, 10), m, { p: [0, 2.0, 0] });
    // two sheaves that were going to be arms, and nobody went on with it
    for (const s of [-1, 1]) {
      const tuft = merge([0, 1, 2, 3].map((i) => new THREE.ConeGeometry(0.075, 0.5, 5).rotateZ((-s * PI) / 2 + (i - 1.5) * 0.24).translate(s * 0.98, 1.44 + (i - 1.5) * 0.07, 0.02 * i))); // prettier-ignore
      put(new THREE.CylinderGeometry(0.13, 0.17, 0.62, 8).rotateZ((-s * PI) / 2), m, { p: [s * 0.56, 1.44, 0] });
      put(new THREE.TorusGeometry(0.13, 0.045, 6, 12).rotateY(PI / 2), r, { p: [s * 0.8, 1.44, 0] });
      put(tuft, m, {});
    }
    put(new THREE.ConeGeometry(0.62, 0.34, 16), m, { p: [0, 2.32, 0], r: [0.1, 0, 0.08] });
    put(new THREE.CylinderGeometry(0.36, 0.38, 0.09, 16), r, { p: [0, 2.27, 0], r: [0.1, 0, 0.08] });
  }
  body(e) {
    this.bd.rotation.set(0.03 * sin(this.t * 1.1), 0, 0.03 * sin(this.t * 1.4) + this.low * 0.4);
  }
}
RIGS.lardstraw = (s) => new Straw(s);
INKCOL.lardstraw = 0xffd98a;
WHO.lardstraw = { m: 'reed', w: 0.4, tall: 1.4, way: 'plant', air: 'teeter' };
const STRAW = { name: 'Somebody made of straw', hp: 900, post: 9e9, speed: 0, r: 0.55, keep: 1, cd: [99, 99], strings: [] };

// who they are to the rules, whoever they are
export const defOf = (k) =>
  k === 'lardstraw' ? STRAW : k === 'pell' ? HUNTER : isRival(k) ? rivalShape(k, { n: 1, kind: 0, sword: 'drowned' }) : FOES[k] || MASTERS[k] || ENEMIES[k]; // prettier-ignore

// ================================================================ how somebody who knows what they are doing answers. Red: be elsewhere. Gold: turn it aside
// way: which way there is room, on the screen
export function answers(way = [1, 0]) {
  const seen = new WeakMap(),
    mark = (o, k) => (seen.get(o) === k ? 0 : (seen.set(o, k), 1));
  let plans = [],
    up = -9;
  return (S) => {
    const p = S.p,
      i = { ...NONE },
      go = (at, red, x, z, o) => plans.push({ at: S.gt + max(0, at), red, x, z, ...o }),
      off = (x, z) => hypot(x - p.x, z - p.z);
    for (const e of S.enemies) {
      const A = e.atk;
      if (e.st !== 'glint' || !A || !mark(A, A.i)) continue;
      if (A.shape && S.inShape(A.shape, p.x, p.z, p.r + 0.6)) go(S.glint - e.t - (A.s.red ? 0.13 : 0.07), A.s.red, e.x, e.z);
    }
    for (const s of S.shots) {
      const eta = (off(s.x, s.z) - p.r - s.r) / s.v;
      if (!s.own && eta < 0.2 && mark(s, s.rally ? s.rally.i : s.t < 0.5 ? 0 : 1)) go(eta - 0.06, 0, s.x, s.z);
    }
    for (const r of S.rings) {
      const d = off(r.x, r.z) - r.R - 0.3; // it is as wide as you are
      if (d > 0 && d / r.v < 0.2 && mark(r, 1)) go(d / r.v - 0.07, r.red, r.x, r.z, { thru: 1 });
    }
    for (const q of S.after)
      if (q.T - q.t < 0.2 && S.inShape(q.shape, p.x, p.z, p.r + 0.4) && mark(q, 1)) go(q.T - q.t - (q.red ? 0.12 : 0.06), q.red, q.shape.x, q.shape.z); // prettier-ignore
    for (const z of S.zones) if (z.T - z.t < 0.15 && off(z.x, z.z) < z.r + p.r && mark(z, 1)) go(0, 1, z.x, z.z, { zone: 1 });
    const n = plans.findIndex((q) => S.gt >= q.at);
    i.guard = S.gt < up;
    if (n < 0) return i;
    const [q] = plans.splice(n, 1);
    if (!q.red) ((i.guardP = i.guard = 1), (up = S.gt + 0.16));
    else {
      const w = atan2(q.x - p.x, q.z - p.z),
        far = q.zone ? 3.4 : 3;
      // straight through a ring; out of a red floor to wherever there is least of it; to one side of anything else. Where there is room to be seen
      const L = q.thru ? [0] : q.zone ? [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5] : [1.75, -1.75],
        end = (b) => {
          const x = p.x + far * sin(w + b),
            z = p.z + far * cos(w + b);
          return hypot(x, z) - (3 * (sin(w + b) * way[0] + cos(w + b) * way[1])) / 4 + (q.zone ? S.zones.filter((o) => hypot(o.x - x, o.z - z) < o.r + 0.6).length * 9 + (S.enemies.some((e) => hypot(e.x - x, e.z - z) < 2.8) ? 6 : 0) : 0); // prettier-ignore
        };
      i.dash = 1;
      i.dashTo = w + L.reduce((a, b) => (end(b) < end(a) ? b : a));
    }
    return i;
  };
}

const nil = () => {};
export class Yard {
  // c: { A, still(), dress(squid), diff(), assist(), coast, upper }. st: the Stand it is shown in
  constructor(c, st) {
    this.c = c;
    this.st = st;
    this.root = new THREE.Group();
    this.cam = st.cam;
    this.rate = 1;
    this.foe = null;
    this.t = 0;
    this.acc = 0;
    this.timers = [];
    this.loops = 0;
    this.A = { ...c.A, play: (k, o) => this.loud() && c.A.play(k, o), sting: nil, breath: nil };
    this.fx = new FX(this.root);
    const you = () => this.you,
      sim = () => this.sim,
      later = (f, ms) => this.timers.push({ t: this.t + ms / 1000, f }),
      rig = (e) => this.rigs.get(e.id),
      play = this.A.play;
    this.rigs = new Map();
    this.echo = new Map();
    // what payoff.js knows how to draw, without the parts of it that are on the page
    this.pay = Object.assign(Object.create(Payoff.prototype), {
      scene: this.root, cam: this.cam, fx: this.fx, world: {}, A: this.A, you, sim, rig, later, still: c.still, tut: nil, flash: () => 0, slow: nil, proj: () => [0, 0],
      props: [], t: 0, last: -9, heat: 0, halves: [], line: { style: {}, classList: { add: nil, remove: nil } }, seal: {}, count: { style: {} }, tell: nil, pop: nil, stamp: nil, cut: nil, press: nil, saved: () => 1,
    }); // prettier-ignore
    const lit = HB.lit,
      mat = HB.mat;
    this.hits = new Hits({
      scene: this.root, fx: this.fx, cam: this.cam, world: {}, A: this.A, pay: this.pay, you, sim, rig, later, tut: () => this.odd, still: c.still, focus: () => ({ x: 0 }), sh: nil, float: nil,
      off: () => this.edge,
    }); // prettier-ignore
    HB.lit = lit;
    HB.mat = mat;
    this.was = {};
    const H = { scene: this.root, fx: this.fx, cam: this.cam, later, play, you, float: nil, sh: nil, rig, pay: () => this.pay };
    this.H = H;
    // the coast and the top of the stair draw some of their own blows. They are borrowed, with other things in their hands
    const lend = (o, own) => {
      if (!o) return null;
      const q = Object.create(o);
      q.c = Object.create(o.c, Object.fromEntries(Object.entries({ scene: this.root, fx: this.fx, cam: this.cam, A: this.A, float: nil, sh: nil, banner: nil, later, rigs: this.rigs, run: null, world: { id: 'tide', impact: nil, hush: nil } }).map(([k, v]) => [k, { value: v }]).concat([['sim', { get: sim }], ['you', { get: you }]]))); // prettier-ignore
      q.x = { ...o.x, still: c.still, look: nil, panel: () => 'menu' };
      return Object.assign(q, own);
    };
    this.coast = lend(c.coast, { letters: [], hs: [], hut: null, ch: null, on: () => false, roll: 0 });
    this.upper = lend(c.upper, { stem: new Map(), pot: new Map(), mud: [], spr: new Map(), coats: [], bobs: [], guess: null, told: 1, hot: null, unask: null, clean: nil }); // prettier-ignore
    this.stars = [0, 1, 2].map(() => {
      const s = new THREE.Shape();
      for (let i = 0; i < 8; i++)
        s[i ? 'lineTo' : 'moveTo'](sin((i * PI) / 4) * (i % 2 ? 0.13 : 0.9), cos((i * PI) / 4) * (i % 2 ? 0.13 : 0.9));
      const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ depthTest: false, toneMapped: false }));
      m.renderOrder = 20;
      m.visible = false;
      m.userData.t = 9;
      this.root.add(m);
      return m;
    });
    this.shotM = [];
    this.kept = new Map(); // rings and marks that are waiting for something
  }
  loud() {
    return !this.mute && this.loops < 4 && this.rate > 0;
  }
  // ---- somebody comes in. o: { foe, hero: false to leave the place empty, blade, tech, mast, dress(squid) }
  open(o) {
    this.o = o;
    this.was = { ...HB };
    HB.lit = this.hits.lit;
    this.lent = [WF.mount(this.H), FF.mount(this.H)];
    this.st.scene.add(this.root);
    this.root.visible = true;
    this.t = 0;
    this.loops = 0;
    this.show = null;
    const S = (this.sim = new Sim({ seed: 7, diff: this.c.diff() }));
    S.assist = max(1, this.c.assist());
    S.hitduels = 0;
    S.clearField();
    S.state = 'fight';
    S.waves = [];
    this.you = new Squid(this.root);
    (o.dress || this.c.dress)(this.you);
    S.p.blade = o.blade || this.you.bladeId || 'drowned';
    this.you.setBlade(S.p.blade);
    if (o.foe) this.enter(o.foe);
    this.home();
  }
  enter(k) {
    const S = this.sim,
      d = defOf(k);
    this.foe = k;
    ENEMIES.lardstraw = ENEMIES.lardstraw || STRAW; // the straw is only in the table for as long as it takes to put it down
    const e = S.spawn(k, 0, -2, !!MASTERS[k] || k === 'nobody');
    delete ENEMIES.lardstraw;
    Object.assign(e, { d: { ...d, speed: 0, turn: 1, vain: 0, sit: 0 }, spawnT: 0, cool: 99, a: 0, hp: e.max });
    e.r = d.r;
    if (d.sleep || e.asleep) e.asleep = 0;
    this.e = e;
    return e;
  }
  // where everybody starts, for whatever is about to be shown
  home() {
    const { e, sim } = this,
      p = sim.p,
      d = this.gap || 3.4;
    this.hx = 0;
    this.pz = min(2.6, d * 0.5);
    this.ez = this.pz - d;
    Object.assign(p, { x: 0, z: this.pz, a: PI, vx: 0, vz: 0, st: 'free', hp: p.max });
    if (e) Object.assign(e, { x: 0, z: this.ez, a: 0, vx: 0, vz: 0, y: 0 });
  }
  // ---- a blow. str: a string from the table. how: 'answer' or 'stand'
  blow(str, how) {
    this.mode = how;
    if (this.show === str) return;
    this.show = str;
    this.loops = 0;
    this.gap = clamp(distOf(str, this.e.d), 2.1, 5.4);
    this.again(0.45);
  }
  // from the beginning. wait: seconds before it moves
  again(wait = 0.6) {
    const S = this.sim,
      e = this.e;
    this.sweep();
    this.home();
    this.hand = answers(this.right || [1, 0]);
    this.wait = wait;
    this.on = 0;
    this.lands = [];
    S.seed = 11;
    S.t = S.gt = 0;
    S.stop = 0;
    Object.assign(S.p, { guard: 0, streak: 0, dash: 1, dashCd: 0, lastGuard: 9, guardT: 9, inv: 0, buf: null, meter: 3 });
    if (e && (e.st === 'dead' || !S.enemies.includes(e))) {
      // it went off, which is what it does
      S.enemies = [];
      this.enter(this.foe);
      return this.again(wait);
    }
    if (e) {
      e.phase = this.show ? this.show.p || 1 : 1;
      Object.assign(e, {
        st: 'idle',
        t: 0,
        atk: null,
        post: 0,
        side: 1,
        off: false,
        y: 0,
        stuck: 0,
        mate: 0,
        uGo: null,
        pot: 9,
        kup: 0,
      });
      const s = this.show;
      if (s && s.steps.some((q) => q.gallop)) Object.assign(e, { z: this.ez - 7 });
      // somewhere to stand, for the one blow that nothing else answers
      if (s && this.mode === 'answer' && s.steps.some((q) => q.uSpray)) plant(S, 0, this.pz - 1.15, { t: 2, hp: 99, near: 0 });
      // the two of them are one animal
      if (s && s.tied) {
        const o = S.spawn(e.k, 2.2, this.pz - 0.1, false);
        Object.assign(o, { d: { ...e.d }, spawnT: 0, cool: 99, mate: e.id });
        Object.assign(e, { mate: o.id, lead: 1, x: -2.0, z: this.pz - 0.1 });
      }
      e.ex = 1.6;
      e.ez = this.pz + 2.6;
    }
  }
  // put away whatever the last one left lying about
  sweep() {
    const S = this.sim;
    for (const k of ['shots', 'rings', 'zones', 'after', 'dust', 'cues', 'lamps', 'inks', 'husks', 'mine'])
      if (S[k]) S[k].length = 0;
    if (S.up) S.up.pots.length = S.up.stems.length = S.up.sprays.length = S.up.clay.length = 0;
    S.enemies = S.enemies.filter((e) => e === this.e);
    S.anchor = null;
    S.wst = [];
    S.wpud = [];
    S.ev.length = 0;
    this.fx.clear();
    this.kept.clear();
    this.timers.length = 0;
  }
  busy() {
    const S = this.sim;
    return S.shots.some((s) => hypot(s.x, s.z) < 12) || S.rings.length || S.zones.length || S.after.length || S.up.pots.length || S.up.sprays.length || S.dust.length; // prettier-ignore
  }
  // ---- one sixtieth of a second
  tick(inp) {
    const S = this.sim,
      p = S.p,
      e = this.e;
    let i = inp || { ...NONE };
    p.hp = p.max;
    if (e && this.show) {
      e.cool = 99;
      e.hp = e.max;
      e.post = 0;
      if (this.wait > 0) {
        if ((this.wait -= DT) <= 0) {
          this.on = 1;
          S.begin(e, this.show);
        }
      } else if (this.on === 1 && (['kneel', 'dead', 'broken'].includes(e.st) || (e.st === 'idle' && !e.atk && !this.busy())))
        ((this.on = 2), (this.rest = 0.75));
      else if (this.on === 2 && (this.rest -= DT) <= 0) (this.loops++, this.again(0.35));
      if (this.on && this.mode === 'answer') i = this.hand(S);
      // back to where you were, once nothing is coming
      if (this.on && !i.dash && !e.atk && !this.busy()) {
        const x = -p.x,
          z = this.pz - p.z,
          l = hypot(x, z);
        if (l > 0.2) ((i.mx = (x / l) * min(1, l)), (i.mz = (z / l) * min(1, l)));
      }
    }
    S.step(i);
    for (const v of S.ev.splice(0)) this.event(v);
  }
  // to the next thing worth looking at, and hold it there: the wind-up, the glint, the moment it lands, and after. n: how many of them from the start
  stop(n) {
    const e = this.e,
      at = [];
    this.again(0.02);
    let g = 0,
      last = '';
    while (g++ < 1500) {
      this.tick();
      this.bodies(DT, 1);
      const A = e.atk,
        k = A ? A.i + e.st : '',
        u = !A ? 0 : e.st === 'pre' ? e.t > A.s.pre * 0.8 || e.t > 0.4 : e.st === 'glint' ? e.t > this.sim.glint * 0.55 : 1;
      if (A && u && k !== last && ['pre', 'glint', 'act'].includes(e.st) && !(e.st === 'act' && !A.shape)) {
        last = k;
        at.push([A.i, e.st]);
        if (at.length > n) return at[n];
      }
      if (this.on === 2) break;
    }
    return null;
  }
  // where it has got to: [which step, what they are doing, how far through it]
  now() {
    const e = this.e,
      A = e && e.atk;
    if (!A || this.on !== 1) return null;
    const s = A.s,
      T = e.st === 'pre' ? s.pre || 0.01 : e.st === 'glint' ? this.sim.glint : e.st === 'act' ? 0.07 : max(0.05, s.rec);
    return [A.i, e.st, clamp(e.t / T, 0, 1)];
  }
  // ================================================================ every frame
  update(dt) {
    if (!this.sim) return;
    const d = dt * this.rate;
    if (this.held) return this.bodies(0.0001);
    this.acc = min(0.1, this.acc + d);
    while (this.acc >= DT) {
      this.acc -= DT;
      const i = this.drive ? this.drive(this) : null;
      this.tick(i);
      if (!this.sim) return;
    }
    this.bodies(d);
  }
  bodies(dt, dry) {
    const S = this.sim,
      p = S.p,
      { fx, hits } = this;
    this.t += dt;
    for (let i = 0; i < this.timers.length; i++) if (this.timers[i].t <= this.t) this.timers.splice(i--, 1)[0].f();
    hits.before(dt, true);
    HB.calm = this.c.still() ? 1 : 0;
    this.you.vis(this.o.hero !== false);
    this.you.update({ x: p.x, z: p.z, a: p.a, st: p.st, t: p.t, combo: p.combo, c: p.c, eatPos: p.eat, flash: 0, y: p.y || 0, low: 0 }, dt); // prettier-ignore
    for (const e of S.enemies) {
      let r = this.rigs.get(e.id);
      if (!r) this.rigs.set(e.id, (r = RIGS[e.k](this.root)));
      const own = e.k === 'thread' && e.atk && e.atk.s.echo;
      r.update(own ? { ...e, st: 'idle', atk: null } : e, dt, S.glint);
      if (e.hasEcho || (e.d.echo && !e.guest)) this.other(e, dt);
    }
    this.rigs.forEach((r, id) => S.enemies.some((e) => e.id === id) || (r.dispose(), this.rigs.delete(id)));
    this.echo.forEach(
      (r, id) => S.enemies.some((e) => e.id === id && (e.hasEcho || e.d.echo)) || (r.dispose(), this.echo.delete(id)),
    );
    this.air(dt);
    if (this.coast) this.coast.draw(dt, this.t);
    if (this.upper) this.upper.draw(dt, this.t);
    WF.draw(dt, S);
    FF.draw(dt, S, this.t, true);
    dressed(this.you, dt, this.t, p.fus.big ? 1.12 : 1);
    this.pay.update(dt);
    hits.after(dt);
    fx.update(dt);
    for (const m of this.stars) {
      const u = m.userData;
      u.t += dt;
      const k = u.t / 0.26,
        r = u.e && (u.echo ? this.echo : this.rigs).get(u.e.id),
        q = r && (r.q || r);
      if (!(m.visible = k < 1 && !!q)) continue;
      if (q.sword) m.position.set(0, 0.9, 0).applyQuaternion(q.sword.quaternion).add(q.sword.position);
      else m.position.set(u.e.x, u.e.y + 1.9, u.e.z);
      m.quaternion.copy(this.cam.quaternion);
      m.rotateZ(k * 1.2);
      m.scale.setScalar(sin(min(1, k * 1.3) * PI) * 1.25);
    }
    void dry;
  }
  // the one who is somewhere else at the same time
  other(e, dt) {
    let q = this.echo.get(e.id);
    if (!q) this.echo.set(e.id, (q = e.k === 'first' ? new Squid(this.root, { size: 1.3, c: { skin: 0x1c0a26, deep: 0x05030f, tip: 0xff2f4e, eye: 0xffffff, cloth: 0xff2f4e } }) : echoRig(this.root))); // prettier-ignore
    const on = e.atk && (e.atk.s.echo || e.atk.s.both),
      o = (q.o = q.o || {});
    Object.assign(o, { x: e.ex, z: e.ez, y: 0, a: e.ea, st: on ? e.st : 'idle', t: e.t, atk: on ? e.atk : null, flash: 0, spawnT: 0, d: e.d }); // prettier-ignore
    if (e.k === 'first')
      (Object.assign(o, { e: { st: o.st, t: o.t, atk: o.atk }, st: 'x', gl: this.sim.glint }), q.update(o, dt));
    else q.update(o, dt, this.sim.glint);
  }
  // what is on its way across
  air(dt) {
    const S = this.sim,
      { fx, kept } = this,
      L = S.shots;
    this.shotM = Array.from({ length: max(L.length, this.shotM.length) }, (_, i) => {
      const s = L[i],
        ty = !s ? null : s.rally || s.mail ? 'l' : s.wave ? 'w' : s.own ? 'o' : 'e';
      let m = this.shotM[i];
      if (m && m.userData.ty !== ty) (this.root.remove(m), (m = null));
      if (!s) return null;
      if (!m) {
        m = ty === 'l' && this.coast ? this.coast.letter() : ty === 'w' ? new THREE.Mesh(WAVE, FLAT(0x7de3ff)) : orb(s.own);
        m.userData.ty = ty;
        m.traverse((o) => (o.frustumCulled = false));
        this.root.add(m);
      }
      if (ty === 'l' && this.coast) return (this.coast.pose(m, s, this.t, s.own ? 0x7de3ff : 0xffc400), m);
      m.position.set(s.x, s.wave ? 0.8 : 1, s.z);
      m.rotation.y = s.a;
      m.scale.setScalar(s.wave ? s.r / 1.25 : 1 + 0.12 * sin(this.t * 30));
      if (s.back) m.scale.set(1.9, 0.5, 1.9);
      if (random() < 0.4 * min(1, dt * 60)) fx.p(s.x, 1, s.z, 0, 0.5, 0, s.own ? 0x7de3ff : 0xffc400, 0.1, 0.3, 0);
      return m;
    }).filter(Boolean);
    for (const r of S.rings)
      if (!kept.has(r)) {
        const m = fx.ring(r.x, r.z, 0.4, r.max, 9, r.red ? 0xff1f3d : 0xffc400, 0.24, 0.08);
        m.userData.live = 1;
        m.material.uniforms.uRed.value = r.red ? 1 : 0;
        kept.set(r, m);
      }
    for (const z of S.zones) if (!kept.has(z)) kept.set(z, fx.mark({ t: 'disc', x: z.x, z: z.z, r: z.r, a0: 0 }, true, z.T, 'z'));
    for (const q of S.after) if (!kept.has(q)) kept.set(q, fx.mark(q.shape, q.red, q.T, 'z'));
    kept.forEach((m, r) => {
      const ring = S.rings.includes(r);
      if (ring) m.material.uniforms.uR.value = r.R;
      else if (r.R != null && r.max)
        (m.userData.dead = 1), kept.delete(r); // prettier-ignore
      else if (!S.zones.includes(r) && !S.after.includes(r)) kept.delete(r);
    });
    if (S.dust.length && random() < 0.5) for (const q of S.dust) fx.p(q.x + (random() - 0.5) * q.r * 2, 0.15, q.z + (random() - 0.5) * q.r * 2, 0, 0.5, 0, 0xfff1cf, 0.14, 0.7, -0.4); // prettier-ignore
    if (S.p.boil > 0 && random() < 0.7) {
      const a = random() * TAU,
        q = random() * 2.8;
      fx.p(S.p.x + sin(a) * q, 0.4, S.p.z + cos(a) * q, 0, 3, 0, 0xffffff, 0.26, 0.6, -1);
    }
    for (let i = 0; i < S.p.lamps; i++) {
      const a = S.t * 4 + (i * TAU) / 5;
      fx.p(S.p.x + sin(a) * 1.3, 1.1, S.p.z + cos(a) * 1.3, 0, 0.4, 0, 0xffd23d, 0.2, 0.16, 0);
    }
  }
  // ================================================================ what the rules say has happened, drawn the way main.js draws it
  event(v) {
    const S = this.sim,
      p = S.p,
      e = v.e,
      { fx, A, hits, pay, you, cam } = this,
      col = e && INKCOL[e.k];
    if (this.seen) this.seen(v);
    hits.event(v);
    FF.event(v, S);
    WF.event(v, S);
    if (['hit', 'parry', 'break', 'tech'].includes(v.k)) pay.event(v);
    if (this.coast) this.coast.event(v);
    if (this.upper) this.upper.event(v);
    switch (v.k) {
      case 'swing': {
        const c = v.c,
          hv = c.heavy,
          r = Fg.reach(p, c),
          bc = WF.INK_OF[p.blade];
        A.play('swing', { n: hv ? 2 : p.combo % 2, w: p.blade, pre: c.pre });
        you.kick(hv ? 3 : 1.5);
        if (hits.swing(v) || WF.swing(v, S)) break;
        this.H.later(() => {
          if (c.thrust) fx.pierce(p.x + sin(p.a) * 0.5, 1, p.z + cos(p.a) * 0.5, p.a, r - 0.3, hv ? 0xff5fa8 : bc, hv ? 0.5 : 0.3, hv ? 0.3 : 0.2);
          else fx.slash(p.x, 1, p.z, p.a, r, min(c.a, 5), c.flip ? -1 : 1, hv ? 0xff5fa8 : bc, { w: hv ? 1.3 : 0.9, T: hv ? 0.34 : 0.25, tilt: hv ? -0.5 : 0.25 }); // prettier-ignore
        }, c.pre * 800);
        break;
      }
      case 'hit': {
        const hv = v.how === 'heavy' || v.how === 'tech',
          M = hits.met ? hits.at : { x: v.x - sin(v.a) * e.r, y: 1.25, z: v.z - cos(v.a) * e.r },
          r = this.rigs.get(e.id);
        A.play(hv ? 'heavy' : 'hit', { k: e.k, w: p.blade, n: p.combo % 2 });
        fx.burst(v.x, 1, v.z, hv ? 16 : 8, v.a + WF.along(v, p), 1.5, hv ? 10 : 7, col, { spl: 1, s: hv ? 0.15 : 0.1, up: 4 });
        fx.star(M.x, M.y, M.z, hv ? 1.15 : 0.72, hv ? 0xffc400 : WF.INK_OF[p.blade], WF.lineOf(v, p), hv ? 1.15 : 0.62, cam);
        r && r.kick(hv ? -5 : -3);
        break;
      }
      case 'parry':
        A.play('parry', { n: p.streak, w: p.blade });
        fx.burst(v.x, v.y ?? 1.1, v.z, 18, v.a, 2.8, 12, 0xffe45c, { s: 0.09, T: 0.35, g: 6 });
        fx.star(v.x, v.y ?? 1.2, v.z, 1.35, 0xffc400, 0, 0, cam);
        fx.ring(v.x, v.z, 0.5, 2, 0.26, 0xffffff, 0.1, v.y ?? 1);
        you.kick(-4);
        break;
      case 'block':
        A.play('block');
        fx.burst(p.x + sin(v.a) * 0.8, 1, p.z + cos(v.a) * 0.8, 6, v.a, 2, 6, 0xffffff, { s: 0.06, T: 0.2 });
        break;
      case 'hurt':
        A.play('hurt');
        fx.burst(p.x, 1, p.z, 14, v.a + PI, 2.2, 7, 0x7a3bd0, { spl: 1, s: 0.13 });
        you.kick(-6);
        break;
      case 'glint': {
        if (!e.atk) break;
        A.play(v.red ? 'red' : 'glint', { x: 0 });
        const m = this.stars[(this.si = ((this.si || 0) + 1) % 3)];
        Object.assign(m.userData, { t: 0, e, echo: v.echo });
        m.material.color.set(v.red ? 0xff1f3d : 0xffffff);
        if (e.atk.shape) fx.mark(e.atk.shape, v.red, S.glint, 'z');
        break;
      }
      case 'strike': {
        const s = v.s,
          c = v.shape;
        if (s.proj) A.play('shot');
        if (s.ring) A.play('gong');
        if (!c) break;
        if (c.t === 'arc') (fx.slash(c.x, 1.05, c.z, c.a0, c.r, c.a, s.flip ? -1 : 1, s.red ? 0xff1f3d : col, { w: 1.15, T: 0.3 }), A.play('swing', { n: 0, k: e.k })); // prettier-ignore
        if (c.t === 'line') {
          A.play('swing', { n: 2, k: e.k });
          fx.pierce(c.x, 1, c.z, c.a0, c.len, s.red ? 0xff1f3d : col, min(0.9, c.w * 0.5), 0.26);
        }
        if (c.t === 'disc') {
          A.play('boom');
          fx.ring(c.x, c.z, 0.4, c.r * 1.15, 0.35, s.red ? 0xff1f3d : 0xffc400, 0.5);
          fx.burst(c.x, 0.2, c.z, 16, 0, TAU, 7, PAL.tide.edge, { up: 5, s: 0.13 });
        }
        break;
      }
      case 'again': {
        const c = v.shape;
        if (!c) break;
        if (c.t === 'line') fx.pierce(c.x, 0.9, c.z, c.a0, c.len, 0xffffff, 0.6, 0.3);
        else if (c.t === 'arc') fx.slash(c.x, 1.05, c.z, c.a0, c.r, c.a, 1, 0xffffff, { w: 1, T: 0.3 });
        else fx.ring(c.x, c.z, 0.4, c.r * 1.1, 0.3, 0xffffff, 0.4);
        A.play('swing', { n: 1 });
        break;
      }
      case 'boom':
        A.play('boom');
        fx.ring(v.x, v.z, 0.3, v.r * 1.2, 0.35, 0xff1f3d, 0.5);
        fx.burst(v.x, 0.3, v.z, 14, 0, TAU, 4, 0xffc93d, { up: 9, s: 0.14, T: 0.6 });
        break;
      case 'dash':
        A.play('dash');
        fx.burst(v.x, 0.3, v.z, 9, v.a + PI, 1, 5, 0x5b2a9d, { spl: 1, s: 0.14, up: 2 });
        you.kick(-3);
        break;
      case 'kill':
        A.play('kill', { k: 'skit' });
        fx.burst(e.x, 1, e.z, 22, v.a, 2.4, 9, col, { spl: 1, s: 0.17, up: 5 });
        break;
      case 'tele':
        fx.burst(v.x, 1.4, v.z, 16, 0, TAU, 5, INKCOL.lamp, { g: -3, T: 0.5 });
        break;
      case 'selfcut':
        fx.slash(v.x, 1.05, v.z, v.a, 2.3, 2.4, random() < 0.5 ? 1 : -1, 0xff5fa8, { T: 0.22 });
        A.play('swing', { n: 1 });
        break;
      case 'tech':
        A.play('tech', { id: v.id });
        you.kick(4);
        if (TECHRING[v.id]) TECHRING[v.id].forEach(([a, b, T, c, w, y]) => fx.ring(p.x, p.z, a, b, T, c, w, y));
        if (v.id === 'reed') fx.burst(p.x, 1, p.z, 20, v.a, 0.4, 16, 0x7de3ff, { g: 0, T: 0.3, up: 0.5 });
        break;
    }
  }
  // ================================================================ where to stand to see it. a: how far round. R: how much of the floor. top: how high
  look(w, h, o = {}) {
    const { cam } = this,
      [, , ww, wh] = this.st.win,
      wide = (ww * w) / (wh * h),
      a = this.st.yaw + (o.a ?? (wide > 1.15 ? 1.15 : 0.5)),
      el = o.el ?? 0.6,
      t = tan((cam.fov * PI) / 360),
      { e, sim } = this,
      p = sim.p;
    this.foc = this.foc || V();
    // both of them, and most of what is on the floor between
    let mx = 0,
      mid = (this.pz + this.ez) / 2;
    if (o.follow) {
      // they do not stay where they were put
      const q = (this.mid = this.mid || [0, mid]),
        ok = e && e.st !== 'dead';
      q[0] = damp(q[0], ok ? (p.x + e.x) / 2 : q[0], 3, 1 / 60);
      q[1] = damp(q[1], ok ? (p.z + e.z) / 2 : q[1], 3, 1 / 60);
      [mx, mid] = q;
    }
    if (o.you) [mx, mid] = [p.x, p.z];
    const half = o.you ? 0 : (this.pz - this.ez) / 2,
      R = o.R ?? 1.5,
      T = o.top ?? 2.6,
      P = [];
    this.foc.set(mx, T * 0.34, mid);
    for (const [x, z, k] of [[mx, mid + half, o.you ? T : 2.4], [mx, mid - half, e ? T : 2.4]]) for (const q of [-1, 1]) P.push([x + q * R, 0, z], [x, 0, z + q * R], [x + q * 0.8, k, z]); // prettier-ignore
    this.eye = a;
    const f = [sin(a) * cos(el), sin(el), cos(a) * cos(el)],
      r = [cos(a), 0, -sin(a)],
      u = [-sin(a) * sin(el), cos(el), -cos(a) * sin(el)],
      dot = (m, q) => m[0] * (q[0] - mx) + m[1] * (q[1] - this.foc.y) + m[2] * (q[2] - mid);
    this.right = [r[0], r[2]];
    let d = 6;
    for (const q of P)
      d = max(d, abs(dot(r, q)) / (t * (w / h) * ww * 0.95) + dot(f, q), abs(dot(u, q)) / (t * wh * 0.92) + dot(f, q));
    this.d = this.d ? damp(this.d, d, 6, 1 / 60) : d;
    cam.position.set(this.foc.x + f[0] * this.d, this.foc.y + f[1] * this.d, this.foc.z + f[2] * this.d);
    cam.lookAt(this.foc);
  }
  close() {
    if (!this.sim) return;
    this.sweep();
    this.hits.clear();
    if (this.coast) {
      this.coast.draw(0.01, 0);
      if (this.coast.hut) (this.coast.hut.r.dispose(), (this.coast.hut = null));
    }
    if (this.upper) this.upper.wipe();
    WF.wipe();
    FF.wipe();
    this.pay.props.forEach((q) => this.pay.drop(q));
    this.pay.props.length = 0;
    this.shotM.forEach((m) => m && this.root.remove(m));
    this.shotM = [];
    this.rigs.forEach((r) => r.dispose());
    this.rigs.clear();
    this.echo.forEach((r) => r.dispose());
    this.echo.clear();
    this.you.dispose();
    this.you = this.sim = this.e = this.show = this.drive = this.seen = this.gap = null;
    this.held = this.edge = this.mute = this.odd = 0;
    this.mid = null;
    this.d = 0;
    Object.assign(HB, this.was);
    WF.mount(this.lent[0]);
    FF.mount(this.lent[1]);
    this.st.scene.remove(this.root);
  }
}
const TECHRING = {
  abbot: [[0.4, 5, 0.45, 0x7de3ff, 0.9], [0.2, 3.4, 0.5, 0xffffff, 0.4, 1]], cook: [[0.3, 3.4, 0.5, 0xffc93d, 0.6]], puppet: [[9, 1.5, 0.35, 0xff7fb4, 0.4]], thread: [[0.3, 2.4, 0.5, 0xff5fa8, 0.4]],
}; // prettier-ignore
const FLAT = (c, o) => new THREE.MeshBasicMaterial({ color: C(c), side: THREE.DoubleSide, toneMapped: false, ...o }),
  ORB = new THREE.SphereGeometry(0.32, 12, 10),
  WAVE = new THREE.RingGeometry(1.0, 1.6, 24, 1, -PI * 0.5 - 1.1, 2.2).rotateX(-PI / 2).rotateY(PI),
  orb = (own) => {
    const g = new THREE.Group();
    [[own ? 0x7de3ff : 0xffc400, 1, 0], [own ? 0x1c0a56 : 0xa8102e, 1.4, 1], [0xffffff, 0.5, 0]].forEach(([c, s, b], i) => {
      const m = new THREE.Mesh(ORB, FLAT(c, { side: b ? THREE.BackSide : THREE.FrontSide }));
      m.scale.setScalar(s);
      m.position.y = i > 1 ? 0.2 : 0;
      g.add(m);
    });
    return g;
  }; // prettier-ignore
void part;
void G;
void BLADES;
void RIVALS;
void ball;
// how far off you would be standing, for this one
export function distOf(s, d) {
  const q = s.steps[0],
    c = q.shape || q.show;
  if (s.steps.some((o) => o.gallop)) return 5.4;
  if (s.hind) return 2.6;
  if (s.steps.some((o) => o.rally)) return 5.4;
  if (q.leap || q.under || q.proj || q.ring || q.zones || q.uSpray || q.uPot || q.uTrail || q.uAcross) return 4.8;
  if (!c) return 3.6;
  const lunge = q.lunge || 0;
  if (c.t === 'arc') return d.r + min(4.2, c.r * 0.62 + lunge);
  if (c.t === 'line') return min(5.4, c.len * 0.62 + (q.charge ? 0 : 0.4));
  return max(d.r + 1.3, min(s.range, c.r * 0.75));
}
