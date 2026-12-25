// A small fight in the clear part of a menu, going round and round by itself: the real rules, the real bodies, the real marks on the ground, and what a
// blow does to somebody. Options shows what a setting does with it, the pages that teach show their one idea, and the yard shows whoever you are about to meet.
// It is what menustand.js calls `make`: menu.look(bout(menu, { ... })). Nothing it does is written down anywhere.
//   foe, str     who, and which of the things they do (over and over; -1 for all of it). steps: a blow made up for the occasion instead
//   body         your sword, arts and growths, as the ring has them        you, them: [x, z], where each of you stands
//   hand(i, b)   what is pressed this step. b.left is how long until they land, b.red what sort it is, b.say(k, word) shows the button
//   bars         how much of them there is, over their head
//   alone        there is nobody else          home 0: you do not go back to where you were
//   on(v, b)     what has happened. Give back true and nothing is seen or heard of it       rate, glint, win, loud, drill (0: they can be beaten)
import { live } from './sofa.js';
import * as THREE from 'three';
import { FX, V, TAU, clamp, damp, C } from './gfx.js';
import { RIGS, Squid, INKCOL } from './rigs.js';
import { DT } from './sim.js';
import { RingSim, plainBody } from './ring.js';
import { Hits } from './hitplay.js';
import { HB } from './hitbody.js';
import CSS from './menuset.css';
import { reach } from './forge.js';
import * as I from './input.js';
import { el } from './menu.js';
const { sin, cos, atan2, random, max, PI } = Math,
  DUMB = { play() {}, sting() {}, from() {} },
  PAY = new Proxy({}, { get: () => () => 0, set: () => true }),
  starG = (() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 8; i++) s[i ? 'lineTo' : 'moveTo'](cos((i / 8) * TAU) * (i % 2 ? 0.12 : 1), sin((i / 8) * TAU) * (i % 2 ? 0.12 : 1));
    return new THREE.ShapeGeometry(s);
  })(); // prettier-ignore
document.body.append(el('style', '', CSS));
let glass = null; // the inks, and what blows do. Made once, and put away between times
class Glass {
  constructor(scene) {
    const n = scene.children.length;
    this.scene = scene;
    this.fx = new FX(scene);
    const was = HB.lit;
    this.hits = new Hits({
      scene,
      fx: this.fx,
      pay: PAY,
      A: DUMB,
      you: () => this.b.you,
      sim: () => this.b.sim,
      rig: (e) => this.b.rigs.get(e.id),
      tut: () => null,
      still: () => this.b.m.c.still(),
      later: (f, ms) => this.b.later(f, ms / 1000),
      focus: () => ({ x: 0 }),
      sh: () => 0,
      float: (s, x, z, c) => this.b.float(s, x, 2.6, z, c),
      off: () => false,
    });
    HB.lit = was;
    this.star = new THREE.Mesh(starG, new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, toneMapped: false })); // prettier-ignore
    this.star.renderOrder = 9;
    this.star.visible = false;
    scene.add(this.star);
    this.kids = scene.children.slice(n);
    scene.remove(...this.kids);
  }
  take(b) {
    this.b = b;
    this.scene.add(...this.kids);
    Object.assign(this.hits, { A: b.A, cam: b.m.stand.cam });
    this.was = HB.lit;
    HB.lit = this.hits.lit;
    this.on = 1;
  }
  give() {
    if (!this.on) return;
    this.on = 0;
    this.fx.clear();
    this.hits.clear();
    this.star.visible = false;
    this.scene.remove(...this.kids);
    HB.lit = this.was;
    Object.assign(HB, { you: null, foe: null, slow: 1, still: 1 });
  }
}
export class Bout {
  constructor(m, o) {
    Object.assign(this, { m, o, t: 0, acc: 0, slow: 1, slowT: 0, q: [], rigs: new Map(), orbs: [], ringM: new Map(), afterM: new Map(), A: o.loud ? m.c.A : DUMB }); // prettier-ignore
    const scene = m.stand.scene;
    glass = glass || new Glass(scene);
    glass.give();
    glass.take(this);
    this.fx = glass.fx;
    this.hits = glass.hits;
    this.scene = scene;
    this.box = el('div', 'setair');
    document.getElementById('mn-win').append(this.box);
    this.now = el('div', 'setnow');
    this.now.append(el('i'), el('u'));
    this.box.append(this.now);
    this.begin();
  }
  begin() {
    const o = this.o,
      foe = o.foe || 'skit',
      sim = (this.sim = new RingSim({ k: 'r', foes: [foe], f: 0, seed: 5 + ((random() * 1e6) | 0), diff: 'swim', p: { ...plainBody(), ...o.body }, tw: o.drill === 0 ? { dmgK: 0.2 } : { drill: 1, str: o.steps ? 0 : (o.str ?? 0), ph: o.ph || 1 } })); // prettier-ignore
    sim.start();
    sim.assist = o.win || 1;
    const e = (this.e = sim.enemies[0]);
    if (o.alone) ((sim.enemies = []), (sim.state = 'alone')); // or somebody would be found for you
    if (o.steps) e.d = { ...e.d, strings: o.steps.length ? [{ range: o.range || 6, steps: o.steps }] : [{ range: 0, steps: [] }], cd: o.cd || [0.6, 0.9] }; // prettier-ignore
    if (o.steps && !o.steps.length) ((e.d.speed = 0), (e.postMax = 1e9)); // it is only there to be hit
    Object.assign(e, { spawnT: this.m.c.still() ? 0 : 0.42, cool: 0.9 }, o.e);
    const [a, b] = [o.you || [0, 1.5], o.them || [0, -1.5]];
    Object.assign(sim.p, { x: a[0], z: a[1], a: atan2(b[0] - a[0], b[1] - a[1]) });
    Object.assign(e, { x: b[0], z: b[1], a: atan2(a[0] - b[0], a[1] - b[1]) });
    if (this.you) this.you.dispose();
    this.you = new Squid(this.scene);
    if (o.dress !== 0) this.m.c.dress(this.you, { bout: 1 });
    this.scene.updateMatrixWorld();
    this.you.setBlade(sim.p.blade);
    this.rigs.forEach((r) => r.dispose());
    this.rigs.clear();
    this.n = 0;
    (this.more || []).forEach((r) => r !== this.you && r.dispose());
    this.more = null; // anybody else who is standing about
    if (this.bars) this.bars.remove();
    this.bars = o.bars ? el('div', 'eb') : null;
    if (o.bars) (this.bars.append(el('i'), el('u'), el('em', '', 'EAT')), this.box.append(this.bars));
    if (o.start) o.start(this);
  }
  later(f, s) {
    this.q.push([this.t + s, f]);
  }
  // ---- words over it
  at(x, y, z) {
    const v = V(x, y, z).project(this.m.stand.cam);
    return [(v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight];
  }
  float(s, x, y, z, c = '') {
    const e = el('em', c, s),
      q = this.at(x, y, z);
    e.style.left = q[0] + 'px';
    e.style.top = q[1] + 'px';
    this.box.append(e);
    this.later(() => e.remove(), 0.75);
  }
  // the button, over your head, for as long as it matters. k: an action, w: what it is called
  say(k, w, T = 0.7) {
    live(this.now.firstChild, () => (I.device === 'touch' ? '' : I.LABEL[I.device][k]));
    live(this.now.lastChild, () => (I.device === 'touch' ? I.LABEL.touch[k] : w));
    this.now.className = 'setnow on ' + k;
    this.sayT = this.t + T;
  }
  get left() {
    const e = this.sim.enemies.find((q) => q.st === 'glint' && q.atk && q.atk.shape);
    return e ? this.sim.glint - e.t : 9;
  }
  get red() {
    const e = this.sim.enemies.find((q) => q.st === 'glint' && q.atk);
    return !!(e && e.atk.s.red);
  }
  // ---- every frame that it is on
  update(dt) {
    const { sim, o } = this,
      p = sim.p,
      e = sim.enemies[0];
    this.t += dt;
    for (const w of this.q.filter((q) => q[0] <= this.t)) (this.q.splice(this.q.indexOf(w), 1), w[1]());
    if (this.slowT > 0 && (this.slowT -= dt) <= 0) this.slow = 1;
    if (!this.held) this.acc += dt * this.slow * (o.rate ?? 1) * (this.warp ?? 1);
    for (let n = 0; this.acc >= DT && n < 5; n++) {
      this.acc -= DT;
      this.n++;
      const i = { mx: 0, mz: 0, aim: null, atk: false, atkH: false, dash: false, dashTo: null, tech: false, guardP: false, guard: false, swap: 0 }; // prettier-ignore
      if (o.hand) o.hand(i, this);
      if (i.guardP) i.guard = true;
      sim.step(i);
      // each of you goes back to where you were, on your own feet
      if (o.home !== 0 && p.st === 'free' && e && ['idle', 'dead'].includes(e.st)) {
        const [a, b] = [o.you || [0, 1.5], o.them || [0, -1.5]];
        [[p, a], [e, b]].forEach(([q, w]) => ((q.x = damp(q.x, w[0], 4, DT)), (q.z = damp(q.z, w[1], 4, DT)))); // prettier-ignore
        if (e.st === 'idle') p.a = damp(p.a, p.a + atan2(sin(atan2(e.x - p.x, e.z - p.z) - p.a), cos(atan2(e.x - p.x, e.z - p.z) - p.a)), 6, DT); // prettier-ignore
      }
      // and wherever the two of you have got to, it is in the middle of the picture. Not while a mark is on the ground
      if (o.home !== 0 && e && e.st !== 'dead' && !e.atk) {
        const [a, b] = [o.you || [0, 1.5], o.them || [0, -1.5]];
        for (const [k, i] of [['x', 0], ['z', 1]]) {
          const d = ((p[k] + e[k]) / 2 - (a[i] + b[i]) / 2) * 2.4 * DT;
          p[k] -= d;
          e[k] -= d;
        } // prettier-ignore
      }
      const E = sim.ev;
      sim.ev = [];
      for (const v of E) this.event(v);
    }
    if (this.acc > DT) this.acc = DT;
    this.draw(dt);
  }
  shake(v) {
    const c = this.m.c;
    if (!c.still()) this.m.stand.jolt = max(this.m.stand.jolt || 0, v * c.opt().shake);
  }
  event(v) {
    if (this.o.on && this.o.on(v, this)) return;
    const { fx, hits, sim, A } = this,
      p = sim.p,
      e = v.e,
      col = e && (INKCOL[e.k] ?? 0xff3b2f),
      cam = this.m.stand.cam;
    hits.event(v);
    if (v.k === 'swing') {
      const c = v.c,
        hv = c.heavy,
        r = reach(p, c);
      A.play('swing', { n: hv ? 2 : p.combo % 2, w: p.blade, r: p.wspin, pre: c.pre });
      this.you.kick(hv ? 3 : 1.5);
      if (!hits.swing(v))
        this.later(() => {
          const a = [p.x + sin(p.a) * 0.5, 1, p.z + cos(p.a) * 0.5, p.a];
          if (c.thrust) fx.pierce(...a, r - 0.3, hv ? 0xff5fa8 : 0xffd9a0, hv ? 0.5 : 0.3, 0.24);
          else fx.slash(p.x, 1, p.z, p.a, r, Math.min(c.a || 2, 5), c.flip ? -1 : 1, hv ? 0xff5fa8 : 0x7de3ff, { w: hv ? 1.3 : 0.9, T: 0.28 }); // prettier-ignore
        }, c.pre * 0.8);
    } else if (v.k === 'hit') {
      const hv = v.how === 'heavy' || v.how === 'tech',
        M = hits.met ? hits.at : V(v.x, 1.25, v.z);
      A.play(hv ? 'heavy' : 'hit', { k: e.k, w: p.blade, n: p.combo % 2 });
      fx.burst(v.x, 1, v.z, hv ? 16 : 8, v.a, 1.5, hv ? 10 : 7, col, { s: hv ? 0.15 : 0.1, up: 4 });
      if (v.how !== 'ink') fx.star(M.x, M.y, M.z, hv ? 1.15 : 0.72, hv ? 0xffc400 : 0x7de3ff, 0.5, hv ? 1.15 : 0.62, cam);
      this.shake(hv ? 0.3 : 0.12);
      const r = this.rigs.get(e.id);
      if (r && r.kick) r.kick(hv ? -5 : -3);
    } else if (v.k === 'parry') {
      A.play('parry', { n: p.streak, w: p.blade });
      fx.burst(v.x, v.y ?? 1.1, v.z, 18, v.a, 2.8, 12, 0xffe45c, { s: 0.09, T: 0.35, g: 6 });
      fx.star(v.x, v.y ?? 1.2, v.z, 1.35, 0xffc400, 0, 0, cam);
      fx.ring(v.x, v.z, 0.5, 2, 0.26, 0xffffff, 0.1, v.y ?? 1);
      this.shake(0.3);
      this.you.kick(-4);
    } else if (v.k === 'block') {
      A.play('block');
      this.shake(0.18);
      this.float('early', p.x, 2.6, p.z);
    } else if (v.k === 'hurt') {
      A.play('hurt');
      fx.burst(p.x, 1, p.z, 14, v.a + PI, 2.2, 7, 0x7a3bd0, { s: 0.13 });
      this.shake(0.55);
      this.you.kick(-6);
      this.ouch();
    } else if (v.k === 'glint' && e.atk) {
      A.play(v.red ? 'red' : 'glint', { x: 0 });
      this.st = { t: 0, e };
      glass.star.material.color.copy(C(v.red ? 0xff1f3d : 0xffffff));
      if (e.atk.shape) fx.mark(e.atk.shape, v.red, sim.glint, e.id);
    } else if (v.k === 'strike') {
      const s = v.s,
        c = v.shape,
        ink = s.red ? 0xff1f3d : col;
      if (c && c.t === 'arc') (A.play('swing', { n: 0, k: e.k }), fx.slash(c.x, 1.05, c.z, c.a0, c.r, c.a, s.flip ? -1 : 1, ink, { w: 1.15, T: 0.3 })); // prettier-ignore
      if (c && c.t === 'line') (A.play('swing', { n: 2, k: e.k }), fx.pierce(c.x, 1, c.z, c.a0, c.len, ink, Math.min(0.9, c.w * 0.5), 0.26)); // prettier-ignore
      if (c && c.t === 'disc') (A.play('boom'), fx.ring(c.x, c.z, 0.4, c.r * 1.15, 0.35, s.red ? 0xff1f3d : 0xffc400, 0.5), this.shake(0.35)); // prettier-ignore
      if (s.proj) A.play('shot');
      if (s.ring) A.play('gong');
    } else if (v.k === 'dash') {
      A.play('dash');
      fx.burst(v.x, 0.3, v.z, 9, v.a + PI, 1, 5, 0x5b2a9d, { s: 0.14, up: 2 });
    } else if (v.k === 'slip') {
      A.play('slip');
      this.float('slip', p.x, 2.6, p.z, 'good');
    } else if (v.k === 'break') {
      A.play('break');
      fx.ring(e.x, e.z, 0.4, 3, 0.4, 0xffffff, 0.5, 0.9);
      fx.burst(e.x, 1.3, e.z, 24, 0, TAU, 9, 0xffe45c, { s: 0.1, up: 5 });
      this.shake(0.5);
      ((this.slow = 0.3), (this.slowT = 0.28));
    } else if (v.k === 'bite') {
      A.play('bite', { k: e.k });
      fx.burst(e.x, 1.1, e.z, 30, p.a, 4, 8, col, { s: 0.17, up: 6 });
      this.shake(0.5);
      this.you.kick(6);
    } else if (v.k === 'kill') fx.splat(e.x, e.z, 0.9, col);
    else if (v.k === 'tech') {
      A.play('tech', { id: v.id });
      this.you.kick(4);
    } else if (v.k === 'boom') fx.ring(v.x, v.z, 0.3, v.r * 1.2, 0.35, 0xff1f3d, 0.5);
    else if (v.k === 'again' && v.shape) {
      const c = v.shape;
      if (c.t === 'arc') fx.slash(c.x, 1.05, c.z, c.a0, c.r, c.a, 1, 0xffffff, { w: 1, T: 0.3 });
      else if (c.t === 'line') fx.pierce(c.x, 0.9, c.z, c.a0, c.len, 0xffffff, 0.6, 0.3);
      else fx.ring(c.x, c.z, 0.3, c.r * 1.1, 0.3, 0xffffff, 0.4);
    }
  }
  // the red round the edge, as strong as it has been asked to be
  ouch() {
    const k = 0.5 * this.m.c.opt().flash,
      f = el('b', 'setouch');
    f.style.setProperty('--k', k * 2);
    this.box.append(f);
    this.later(() => f.remove(), 0.5);
  }
  draw(dt) {
    const { sim, fx, hits, o } = this,
      p = sim.p,
      d = dt * (o.rate ?? 1) * (this.warp ?? 1) * (this.held ? 0.05 : 1);
    hits.before(d, true);
    this.you.vis(!(p.inv > 0.3 && !['dash', 'dead', 'eat', 'cast'].includes(p.st) && !this.m.c.still() && Math.floor(this.t * 22) % 2 === 0)); // prettier-ignore
    this.you.update({ x: p.x, z: p.z, a: p.a, st: p.st, t: p.t, combo: p.combo, c: p.c, eatPos: p.eat, flash: 0, y: p.y || 0, low: 0, sag: 0 }, d); // prettier-ignore
    for (const e of sim.enemies) {
      let r = this.rigs.get(e.id);
      if (!r && RIGS[e.k]) this.rigs.set(e.id, (r = RIGS[e.k](this.scene)));
      if (r) r.update(e, d, sim.glint);
    }
    this.rigs.forEach((r, id) => sim.enemies.some((e) => e.id === id) || (r.dispose(), this.rigs.delete(id)));
    this.field();
    hits.after(d);
    fx.update(d);
    for (const m of fx.marks)
      if (m.userData.key !== 'z') {
        const e = sim.enemies.find((q) => q.id === m.userData.key);
        if (!e || (m.userData.t < m.userData.T - 0.03 && e.st !== 'glint')) m.userData.kill = 1;
      }
    const S = glass.star,
      q = this.st;
    S.visible = !!q && (q.t += d) < 0.26;
    if (S.visible) {
      const r = this.rigs.get(q.e.id),
        sw = r && (r.q || r).sword,
        k = q.t / 0.26;
      sw ? S.position.set(0, 0.9, 0).applyQuaternion(sw.quaternion).add(sw.position) : S.position.set(q.e.x, 1.9, q.e.z);
      S.quaternion.copy(this.m.stand.cam.quaternion);
      S.rotateZ(k * 1.2);
      S.scale.setScalar(sin(Math.min(1, k * 1.3) * PI) * 1.25);
    }
    // the button stays over your head
    const w = this.now;
    if (this.sayT && this.t > this.sayT) ((this.sayT = 0), (w.className = 'setnow'));
    const [x, y] = this.at(p.x, 2.6, p.z),
      half = w.className === 'setnow' ? 0 : (w.firstChild.offsetWidth + w.lastChild.offsetWidth) / 2 + 8;
    w.style.transform = `translate(${Math.min(innerWidth - half, x).toFixed(0)}px,${Math.max(40, y).toFixed(0)}px)`;
    if (this.bars) {
      const e = sim.enemies[0],
        [bx, by] = e ? this.at(e.x, 2.2, e.z) : [-99, -99];
      this.bars.style.transform = `translate(${bx}px,${by}px)`;
      if (e) this.bars.children[0].style.setProperty('--v', max(0, e.hp / e.max));
      if (e) this.bars.children[1].style.setProperty('--v', Math.min(1, e.post / e.postMax));
      this.bars.classList.toggle('br', !!e && e.st === 'broken' && !e.bit);
    }
    // eaten, or worn out: there is another where that came from
    if (o.drill === 0 && !sim.enemies.length && !o.alone && (this.gone = (this.gone || 0) + dt) > 0.9) ((this.gone = 0), this.begin()); // prettier-ignore
    if (o.frame) o.frame(this, dt);
  }
  // what is thrown, and what is left on the ground
  field() {
    const { sim, fx } = this;
    for (const s of sim.shots) {
      if (!s.setM) {
        const g = new THREE.SphereGeometry(0.3, 12, 10);
        s.setM = new THREE.Group();
        [[s.own ? 0x7de3ff : 0xffc400, 1, THREE.FrontSide], [0x1b0d2b, 1.35, THREE.BackSide]].forEach(([c, k, side]) => {
          const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: C(c), side, toneMapped: false }));
          m.scale.setScalar(k);
          s.setM.add(m);
        }); // prettier-ignore
        this.scene.add(s.setM);
        this.orbs.push(s);
      }
      s.setM.position.set(s.x, 1, s.z);
    }
    this.orbs = this.orbs.filter((s) => sim.shots.includes(s) || (this.scene.remove(s.setM), s.setM.children.forEach((m) => (m.material.dispose(), m.geometry.dispose())), false)); // prettier-ignore
    for (const r of sim.rings) {
      let m = this.ringM.get(r);
      if (!m) {
        m = fx.ring(r.x, r.z, 0.4, Math.min(r.max, 9), 9, r.red ? 0xff1f3d : 0xffc400, 0.24, 0.08);
        m.userData.live = 1;
        this.ringM.set(r, m);
      }
      m.material.uniforms.uR.value = r.R;
    }
    this.ringM.forEach((m, r) => sim.rings.includes(r) || ((m.userData.dead = 1), this.ringM.delete(r)));
    for (const z of [...sim.zones, ...sim.after])
      if (!this.afterM.has(z)) this.afterM.set(z, fx.mark(z.shape || { t: 'disc', x: z.x, z: z.z, r: z.r, a0: 0 }, z.shape ? z.red : true, z.T, 'z')); // prettier-ignore
    this.afterM.forEach((m, z) => sim.zones.includes(z) || sim.after.includes(z) || this.afterM.delete(z));
  }
  dispose() {
    this.sim.shots = [];
    this.field();
    this.you.dispose();
    (this.more || []).forEach((r) => r !== this.you && r.dispose());
    this.rigs.forEach((r) => r.dispose());
    this.rigs.clear();
    this.box.remove();
    if (glass.b === this) glass.give();
    if (this.m.bout === this) this.m.bout = null;
  }
}
// what menu.look() wants. k: a name for it, so that asking for the same one twice does not start it again
export const bout = (m, k, o) => ({ key: 'bout' + k, orbit: 1, yaw: 0.95, h: 2.5, wide: 4.1, up: 2.6, ...o.v, make: () => (m.bout = new Bout(m, o)) }); // prettier-ignore
