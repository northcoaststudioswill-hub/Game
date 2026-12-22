// What the big moments look like. main.js tells this what happened, after it has made its own ordinary sparks; this adds what is rare.
// The ladder, so that nothing shouts over anything bigger: a cut, a parry, a chain of parries, a broken stance, the last blow on a room,
// a master going down. Whatever can happen every few seconds is over in under half a second and never takes the controls away.
// Only three things ever slow the game: the last blow of a room, a parry that saved your life, and a master falling.
import * as THREE from 'three';
import { C, V, G, ink, part, Strands, clamp, lerp, damp, TAU, lathe, ball, bladeGeo } from './gfx.js';
import { batch, unbatch } from './batch.js';
import { INKCOL } from './rigs.js';
import { grow } from './grow.js';
import { finish } from './widefx.js';
const { sin, cos, PI, max, min, abs, hypot, random } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u)),
  back = (u) => ((u = clamp(u, 0, 1) - 1), 1 + 2.7 * u * u * u + 1.7 * u * u), // arrives, goes a little past, comes home
  $ = (id) => document.getElementById(id);
const inks = {};
const mat = (c, o) => inks[c + JSON.stringify(o || 0)] || (inks[c + JSON.stringify(o || 0)] = ink(c, o));
const INKED = 0x1b0d2b;

export class Payoff {
  // ctx: scene, cam, fx, world, A, you(), sim(), rig(e), still(), flash(), slow(v, t), proj, canvas, hud
  constructor(ctx) {
    Object.assign(this, ctx);
    this.props = [];
    this.t = 0;
    this.last = -9; // when the whole picture was last printed in one ink
    this.heat = 0;
    this.pull = null;
    const mk = (id) => {
      const c = document.createElement('canvas');
      c.id = id;
      c.className = 'half';
      c.setAttribute('aria-hidden', 'true');
      document.body.append(c);
      return c;
    };
    this.halves = [mk('half-a'), mk('half-b')];
    this.line = document.createElement('div');
    this.line.id = 'cutline';
    this.line.setAttribute('aria-hidden', 'true');
    this.seal = document.createElement('div');
    this.seal.id = 'seal';
    this.seal.className = 'd';
    document.body.append(this.line, this.seal);
    this.count = document.createElement('i');
    this.count.id = 'chain';
    this.count.className = 'd';
    $('floats').append(this.count);
  }
  clear() {
    this.props.forEach((p) => this.drop(p));
    this.props.length = 0;
    this.unpress();
    G.uSil.value.w = 0;
    this.q = null;
    this.join();
    this.pull = this.hold = null;
    this.heat = 0;
    this.seal.className = this.count.className = 'd';
    this.done();
  }
  // the choice is on the screen, or the room has changed
  done() {
    this.fin = null;
    delete document.body.dataset.fin;
  }
  // ---- the tools
  // something that lives for T seconds: f(t, dt, group)
  prop(T, make, f) {
    const g = new THREE.Group(),
      p = { g, T, t: 0, f, o: null };
    make && make(g);
    g.traverse((o) => (o.frustumCulled = false));
    p.o = batch({ g });
    this.scene.add(g);
    f && f(0, 0, g);
    this.props.push(p);
    return p;
  }
  drop(p) {
    unbatch(p.o);
    this.scene.remove(p.g);
    p.g.traverse((o) => o.geometry && o.geometry.dispose());
  }
  // the whole picture in two inks, for a tenth of a second. At most one a second, and never for anyone who asked for less
  press(col, T = 0.08, all = false) {
    if (this.still() || this.flash() < 0.3 || this.t - this.last < 1 || !this.world.g || !this.world.g.visible) return;
    this.last = this.t;
    this.pr = { t: 0, T, bg: this.scene.background };
    this.world.g.visible = false;
    this.scene.background = C(col);
    G.uSil.value.set(...C(all ? 0xfff4dc : INKED).toArray(), 1);
  }
  unpress() {
    if (!this.pr) return;
    this.world.g.visible = true;
    this.scene.background = this.pr.bg;
    G.uSil.value.w = 0;
    this.pr = null;
  }
  // the picture itself is cut in two along a line through (x, y, z), and the halves slide away from what is there now
  cut(x, y, z, a) {
    if (this.still()) return;
    this.want = { p: V(x, y, z), a };
  }
  // straight after drawing, while the picture is still in the canvas
  after() {
    const q = this.want;
    if (!q) return;
    this.want = null;
    const [x, y] = this.proj(q.p.x, q.p.y, q.p.z),
      c = cos(q.a),
      s = sin(q.a),
      L = innerWidth + innerHeight,
      side = (k) =>
        [
          [x - c * L, y - s * L],
          [x + c * L, y + s * L],
          [x + c * L - s * L * 2 * k, y + s * L + c * L * 2 * k],
          [x - c * L - s * L * 2 * k, y - s * L + c * L * 2 * k],
        ]
          .map((p) => p.map((v) => v.toFixed(1) + 'px').join(' '))
          .join(',');
    this.halves.forEach((h, i) => {
      h.width = this.canvas.width;
      h.height = this.canvas.height;
      h.getContext('2d').drawImage(this.canvas, 0, 0);
      h.style.clipPath = `polygon(${side(i ? 1 : -1)})`;
      h.classList.add('on');
    });
    this.line.style.left = x + 'px';
    this.line.style.top = y + 'px';
    this.line.classList.add('on');
    this.sl = { t: 0, c, s, a: q.a };
    this.slide(0);
  }
  slide(dt) {
    const S = this.sl;
    if (!S) return;
    S.t += dt;
    const hold = 0.1,
      u = clamp((S.t - hold) / 0.4, 0, 1),
      g = min(innerWidth, innerHeight) * 0.012 * min(1, S.t / 0.05),
      n = innerHeight * 1.25 * u * u * u, // apart
      l = g * 1.6 + innerWidth * 0.22 * u * u; // and along
    this.halves.forEach((h, i) => {
      const k = i ? 1 : -1;
      h.style.transform = `translate(${((-S.s * (g + n) + S.c * l) * k).toFixed(1)}px,${((S.c * (g + n) + S.s * l) * k).toFixed(1)}px) rotate(${(k * 7 * u * u).toFixed(2)}deg)`;
    });
    const w = S.t < hold ? 1 : 1 - min(1, (S.t - hold) / 0.12);
    this.line.style.transform = `rotate(${S.a}rad) scale(${min(1, S.t / 0.05)},${w})`;
    if (u >= 1) this.join();
  }
  join() {
    this.sl = this.want = null;
    this.halves.forEach((h) => h.classList.remove('on'));
    this.line.classList.remove('on');
  }
  // a line of ink right through somebody and out the other side
  through(x, z, a, len, col, y = 1.1, w = 0.42, T = 0.34) {
    this.fx.pierce(x - sin(a) * len * 0.42, y, z - cos(a) * len * 0.42, a, len, col, w, T);
  }
  // the floor cracks under them: a few jagged lines, there for a moment
  crack(x, z, r, col = INKED, T = 0.42) {
    const P = [],
      I = [];
    for (let i = 0; i < 7; i++) {
      let a = (i / 7) * TAU + random() * 0.5,
        px = sin(a) * 0.5,
        pz = cos(a) * 0.5;
      const n = 3,
        L = r * (0.6 + random() * 0.4);
      for (let k = 0; k < n; k++) {
        const b = a + (random() - 0.5) * 1.1,
          l = L / n,
          qx = px + sin(b) * l,
          qz = pz + cos(b) * l,
          w0 = 0.13 * (1 - k / n),
          w1 = 0.13 * (1 - (k + 1) / n),
          j = P.length / 3;
        P.push(px + cos(b) * w0, 0, pz - sin(b) * w0, px - cos(b) * w0, 0, pz + sin(b) * w0);
        P.push(qx + cos(b) * w1, 0, qz - sin(b) * w1, qx - cos(b) * w1, 0, qz + sin(b) * w1);
        I.push(j, j + 2, j + 1, j + 1, j + 2, j + 3);
        px = qx;
        pz = qz;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    const m = new THREE.Mesh(g, flat(col));
    m.renderOrder = 1.5;
    m.position.set(x, 0.045, z);
    this.prop(
      T,
      (q) => q.add(m),
      (t) => m.scale.setScalar(min(1, 0.35 + t * 14) * (t > T * 0.6 ? 1 - ease((t - T * 0.6) / (T * 0.4)) * 0.4 : 1)),
    );
  }
  // your own mouth, for once: two rows of teeth that meet in the middle of somebody
  teeth(x, y, z, r, T, at) {
    const m = [1, -1].map((k) => {
        const g = new THREE.Group(),
          put = (P, c, o) => {
            const q = new THREE.BufferGeometry();
            q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
            const e = new THREE.Mesh(q, over(c));
            e.renderOrder = o;
            g.add(e);
          },
          arc = (a, r) => [cos(a) * r * 1.12, (sin(a) * r - 0.55) * k, 0],
          gum = [],
          tooth = [],
          edge = [],
          n = 6,
          a0 = 0.42,
          a1 = PI - 0.42;
        for (let i = 0; i < 16; i++) {
          // a crescent, thickest in the middle
          const u = i / 16,
            v = (i + 1) / 16,
            A = lerp(a0, a1, u),
            B = lerp(a0, a1, v),
            w = (q) => 1.0 - 0.02 + 0.34 * sin(q * PI);
          gum.push(...arc(A, 0.92), ...arc(A, w(u)), ...arc(B, w(v)), ...arc(A, 0.92), ...arc(B, w(v)), ...arc(B, 0.92));
        }
        for (let i = 0; i < n; i++) {
          const c = lerp(a0, a1, (i + 0.5 + (k < 0 ? 0.24 : -0.24)) / n),
            h = 0.2,
            L = (0.52 + 0.1 * sin(i * 2.6)) * (0.6 + 0.4 * sin(c)),
            [tx, ty] = arc(c, 0.95 - L);
          tooth.push(...arc(c - h, 0.96), ...arc(c + h, 0.96), tx, ty, 0);
          edge.push(...arc(c - h - 0.07, 0.99), ...arc(c + h + 0.07, 0.99), tx, ty - 0.13 * k, 0);
        }
        put(edge, INKED, 15);
        put(tooth, 0xfff4dc, 16);
        put(gum, INKED, 17);
        return g;
      }),
      cam = this.cam;
    this.prop(
      T,
      (g) => g.add(...m),
      (t, dt, g) => {
        g.position.set(x, y, z);
        g.quaternion.copy(cam.quaternion);
        const u = t < at ? ease(t / at) : 1,
          o = t > at ? ease((t - at) / (T - at)) : 0,
          gap = lerp(0.85, 0.06, u * u * u) + o * 0.1;
        m.forEach((q, i) => (q.position.y = (i ? -1 : 1) * gap));
        g.scale.setScalar(r * (0.7 + 0.3 * u) * (1 - o * o));
      },
    );
  }
  // things that fall and lie there: made(i) gives a mesh, from(i) where it starts and how fast
  drops(n, T, made, from, land) {
    const L = [];
    return this.prop(
      T,
      (g) => {
        for (let i = 0; i < n; i++) {
          const o = made(i);
          g.add(o);
          L.push({ o, v: V(), w: V(), n: 0, r: 0.12, g: 16, ...from(i, o) });
          L[i].o.position.copy(L[i].p);
        }
      },
      (t, dt) => {
        L.forEach((q, i) => {
          if (t < (q.at || 0)) return void (q.o.visible = false);
          q.o.visible = true;
          if (q.down) return;
          q.v.y -= q.g * dt;
          if (q.drag) q.v.multiplyScalar(1 - q.drag * dt);
          q.o.position.addScaledVector(q.v, dt);
          if (q.sway) q.o.position.x += q.sway * cos(t * 2.4 + i * 1.7) * dt;
          q.o.rotation.x += q.w.x * dt;
          q.o.rotation.y += q.w.y * dt;
          q.o.rotation.z += q.w.z * dt;
          if (q.o.position.y < q.r && q.v.y < 0) {
            q.o.position.y = q.r;
            land && land(q, i);
            q.n++;
            if (q.n > (q.hops ?? 1)) q.down = 1;
            q.v.y *= -0.34;
            q.v.x *= 0.5;
            q.v.z *= 0.5;
            q.w.multiplyScalar(0.4);
          }
        });
      },
    );
  }
  // ---- a word in the corner of the picture, like a printer's seal
  stamp(s, sub = '') {
    const e = this.seal;
    e.replaceChildren(s);
    if (sub) {
      const i = document.createElement('small');
      i.textContent = sub;
      e.append(i);
    }
    e.className = 'd';
    void e.offsetWidth;
    e.className = 'd on';
    this.sealT = 1.9;
  }
  // ---------------------------------------------------------------- what happened
  event(v) {
    const p = this.sim().p,
      e = v.e,
      f = this['on_' + v.k];
    if (f) f.call(this, v, p, e);
  }
  // the third cut goes on into the floor
  on_hit(v, p) {
    if (v.how !== 'heavy') return;
    const a = v.a + (p.combo % 2 ? 0.5 : -0.5);
    this.fx.pierce(v.x - sin(a) * 2.2, 0.05, v.z - cos(a) * 2.2, a, 4.6, INKED, 0.16, 0.4);
  }
  on_parry(v, p) {
    const n = p.streak,
      a = v.a;
    // a blow that would have ended you, turned aside
    if (v.d >= p.hp && !this.saved(1.2)) {
      this.press(0xfff4dc, 0.07);
      this.A.breath(0.45);
      this.slow(0.22, 0.3);
      this.A.play('near');
      this.through(v.x, v.z, a + PI / 2, 9, 0xffffff, 1.1, 0.3, 0.3);
    }
    if (n < 2) return this.tell(n);
    // every one in a row adds a petal: a cut in the air round the place the blades met
    const k = min(n, 8),
      col = n >= 5 ? 0xfff4dc : 0xffc400;
    for (let i = 0; i < min(k, 6) - 1; i++) {
      const b = a + PI + (i - (min(k, 6) - 2) / 2) * 0.62;
      this.fx.pierce(v.x + sin(b) * 0.5, 0.9 + 0.06 * i, v.z + cos(b) * 0.5, b, 1.1 + 0.17 * k, col, 0.2, 0.2 + 0.016 * i);
    }
    if (n % 3 === 0) {
      this.fx.ring(v.x, v.z, 0.6, 2.2 + 0.24 * k, 0.32, col, 0.16, 1.05);
      this.you().kick(-3);
    }
    if (n === 5 || n === 10) {
      this.press(0xffc400, 0.07);
      this.fx.ring(p.x, p.z, 0.5, 6.5, 0.5, 0xffc400, 0.3);
      this.A.breath(0.2);
    }
    this.tell(n);
  }
  on_tech(v, p) {
    // the art leaves the sword: a ring closing on it, then whatever the art is
    const s = this.you().sword.position;
    this.fx.ring(p.x, p.z, 3.2, 0.5, 0.16, 0xfff4dc, 0.16, 0.9);
    this.fx.star(s.x, max(0.9, s.y), s.z, 0.85, INKCOL[v.id] ?? 0x7de3ff, 0, 0, this.cam);
    this.pop('tech');
  }
  on_charge(v, p) {
    const s = this.you().sword.position;
    this.fx.ring(s.x, s.z, 1.7, 0.2, 0.24, 0x7de3ff, 0.12, max(0.7, s.y));
    this.pop('pips');
  }
  on_hurt() {
    this.tell(0);
  }
  on_break(v, p, e) {
    const big = e.master || e.elite;
    this.crack(e.x, e.z, big ? 3.6 : 2.3);
    this.A.breath(big ? 0.34 : 0.16);
    const a = Math.atan2(e.x - p.x, e.z - p.z);
    if (big) {
      this.press(INKCOL[e.k] ?? 0xffc400, 0.075);
      this.through(e.x, e.z, a + 1.2, 10, 0xffffff, 1.3, 0.5, 0.36);
      this.through(e.x, e.z, a - 1.2, 10, 0xffe45c, 1.2, 0.4, 0.32);
    }
    // their guard, in pieces
    const m = part(new THREE.TetrahedronGeometry(0.2), mat(0xffc93d, { shade: 0xb5602b, gloss: 0.92 }), { sh: false }),
      n = big ? 11 : 6;
    this.drops(
      n,
      0.5,
      () => m.clone(),
      (i, o) => {
        const b = (i / n) * TAU,
          s = 3 + 4 * random();
        o.scale.set(0.6 + random(), 0.25, 0.7 + random() * 1.2);
        return {
          p: V(e.x, 1.3, e.z),
          v: V(sin(b) * s, 4 + 3 * random(), cos(b) * s),
          w: V(9, 7, 11).multiplyScalar(0.6 + random()),
        };
      },
    );
  }
  on_eat(v, p, e) {
    this.teeth(e.x, e.master ? 1.4 : 1, e.z, e.master ? 1.75 : 1.05, 0.5, 0.4);
  }
  on_bite(v, p, e) {
    const col = INKCOL[e.k] ?? 0xff3b2f,
      n = e.master ? 9 : 5;
    // what was theirs comes home along the ground
    this.fx.ring(p.x, p.z, 2.2, 0.4, 0.3, col, 0.2);
    for (let i = 0; i < n; i++) {
      const u = i / n,
        x = lerp(e.x, p.x, u),
        z = lerp(e.z, p.z, u);
      this.fx.p(x, 0.9, z, (p.x - e.x) * 1.6, 1.4, (p.z - e.z) * 1.6, col, 0.16, 0.34, 3);
    }
    this.later(() => this.you().kick(-5), 130);
    this.later(() => this.you().kick(4), 260);
    if (e.master) this.press(col, 0.07);
  }
  on_kill(v, p, e) {
    const s = this.sim();
    if (e.elite) {
      this.press(0xffc400, 0.075);
      this.fx.ring(e.x, e.z, 0.4, 5, 0.5, 0xffc400, 0.4);
    }
    const left = s.state === 'fight' && !s.waves.length && !s.enemies.some((q) => q !== e && q.st !== 'dead');
    if (!left || this.tut()) return;
    // the last one. Everything goes quiet round the line you drew
    const col = INKCOL[e.k] ?? 0xffc400;
    this.slow(0.14, 0.42);
    this.A.breath(0.9);
    this.A.play('last');
    this.through(e.x, e.z, v.a + (random() < 0.5 ? 0.35 : -0.35), 17, 0xffffff, 1.15, 0.62, 0.5);
    this.fx.burst(e.x, 1.1, e.z, 26, v.a, 0.7, 15, col, { spl: 1, s: 0.15, up: 4, T: 0.9 });
    finish(v, s, e);
    this.pull = { x: (e.x + p.x) / 2, z: (e.z + p.z) / 2, t: 0, T: 0.95, k: 0.34 };
    this.flick = 1;
  }
  on_clear(v, p) {
    if (this.tut()) return;
    // and then you shake the sword dry, because that is what they all did
    const y = this.you(),
      a = p.a + 1.4;
    if (this.flick) {
      this.flick = 0;
      this.fx.slash(p.x, 0.7, p.z, a, 2.1, 1.7, 1, 0xfff4dc, { w: 0.5, T: 0.24, tilt: -0.7 });
      this.fx.burst(p.x + sin(a), 0.8, p.z + cos(a), 9, a, 0.5, 6, 0x7a3bd0, { spl: 1, s: 0.08, up: 1 });
      this.A.play('flick');
      y.kick(3);
    }
    if (p.hp <= p.max * 0.15 && !v.left) {
      this.A.play('near');
      this.float('by a hair', p.x, p.z, 'good');
      this.fx.ring(p.x, p.z, 0.3, 3, 0.7, 0xff3b2f, 0.3);
    }
  }
  on_slip(v, p) {
    // dashing out from under the one that would have finished it
    if (v.d >= p.hp && !this.saved(1.2)) {
      this.A.play('near');
      this.A.breath(0.35);
      this.fx.ring(p.x, p.z, 0.3, 4, 0.5, 0xfff4dc, 0.3);
      this.float('not yet', p.x, p.z, 'good');
    }
  }
  on_phase(v, p, e) {
    this.press(INKCOL[e.k] ?? 0xff3b2f, 0.09, true);
    this.A.breath(0.4);
    this.crack(e.x, e.z, 5.5, INKED, 0.8);
  }
  on_left(v, p, e) {
    this.later(() => (FIN[e.k] || FIN.other).call(this, e, p, { x: e.x, z: e.z, col: INKCOL[e.k] ?? 0xffc400, guest: 1 }), 10);
    this.press(INKCOL[e.k] ?? 0xfff4dc, 0.075);
    this.cut(e.x, 1.2, e.z, 0.22 * (random() < 0.5 ? 1 : -1));
  }
  on_kneel(v, p, e) {
    const q = { x: e.x, z: e.z, col: INKCOL[e.k] ?? 0xffc400 },
      D = FIN[e.k] || FIN.other;
    this.tell(0);
    this.press(q.col, 0.09);
    this.A.breath(1.1);
    this.A.play('last');
    this.cut(e.x, 1.3, e.z, D.a ?? -0.3);
    this.fin = { e, t: 0 };
    document.body.dataset.fin = 1; // no buttons in the picture
    this.later(() => D.call(this, e, p, q), 60);
  }
  // you beat them and they never touched you
  unhurt() {
    const p = this.sim().p;
    this.stamp('Untouched');
    this.A.play('clean');
    this.fx.ring(p.x, p.z, 0.3, 5, 0.8, 0xffc400, 0.22);
  }
  // something you chose takes hold. done() when it has. Pressing anything gets on with it
  takeHold(id, deep, done) {
    const y = this.you(),
      set = grow(y, id),
      T = deep ? 1.25 : 0.95,
      p = this.sim().p;
    if (!set || this.still()) return done();
    set(0);
    this.hold = { t: 0, T, set, done };
    this.A.play('grow');
    y.kick(-7);
    this.fx.ring(p.x, p.z, 2.6, 0.3, 0.3, deep ? 0xff2f4e : 0x7a3bd0, 0.3);
    this.later(() => {
      y.kick(8);
      if (deep) {
        this.press(0xff2f4e, 0.07);
        this.A.breath(0.4);
      }
      this.fx.star(p.x, 1.6, p.z + 0.2, 1.5, deep ? 0xff2f4e : 0xff5fa8, 0, 0, this.cam);
      this.fx.burst(p.x, 1.4, p.z, deep ? 34 : 20, 0, TAU, 5, 0x7a3bd0, { up: 5, s: 0.12, spl: 1, T: 0.8 });
    }, 330);
    this.later(() => this.fx.slash(p.x, 1, p.z, p.a, 2.4, 2.6, 1, 0x7de3ff, { T: 0.26 }), deep ? 860 : 640);
  }
  hurry() {
    if (this.hold && this.hold.t > 0.2) this.hold.t = 99;
  }
  // ---- small things kept between frames
  saved(gap) {
    if (this.t - (this.svT ?? -99) < gap) return true;
    this.svT = this.t;
    return false;
  }
  // how many in a row, said on the sword and beside it
  tell(n) {
    const c = this.count;
    this.chain = n;
    if (n < 3) {
      if (c.classList.contains('on')) c.className = n ? 'd' : 'd lost';
      return;
    }
    c.textContent = n;
    c.className = 'd';
    void c.offsetWidth;
    c.className = 'd on' + (n >= 10 ? ' ten' : n >= 5 ? ' five' : '');
    this.cT = 1.5;
  }
  pop(id) {
    const e = $(id);
    if (!e) return;
    e.classList.remove('pop');
    void e.offsetWidth;
    e.classList.add('pop');
  }
  later(f, ms) {
    this.q = this.q || [];
    this.q.push({ t: this.t + ms / 1000, f });
  }
  // ---- every frame, in seconds of the wall clock
  update(dt) {
    this.t += dt;
    if (this.q) for (let i = 0; i < this.q.length; i++) if (this.q[i].t <= this.t) this.q.splice(i--, 1)[0].f();
    if (this.pr && (this.pr.t += dt) > this.pr.T) this.unpress();
    this.slide(dt);
    for (let i = this.props.length - 1; i >= 0; i--) {
      const p = this.props[i];
      p.t += dt;
      if (p.t >= p.T) {
        this.props.splice(i, 1);
        this.drop(p);
      } else p.f && p.f(p.t, dt, p.g);
    }
    const H = this.hold;
    if (H) {
      H.t += dt;
      H.set(clamp((H.t - 0.12) / 0.5, 0, 1));
      if (H.t >= H.T) {
        this.hold = null;
        H.done();
      }
    }
    if (this.fin) this.fin.t += dt;
    if (this.sealT > 0 && (this.sealT -= dt) <= 0) this.seal.className = 'd';
    // the sword takes colour as the chain grows, and goes pale again the moment you are hit
    const p = this.sim().p,
      y = this.you();
    this.heat = damp(this.heat, clamp((this.chain || 0) / 6, 0, 1) * (p.streak ? 1 : 0), 9, dt);
    if (y.sword) {
      const m = y.sword.children[0] && y.sword.children[0].material;
      if (m && m.ink) {
        const u = m.uniforms;
        if (!m.c0) ((m.c0 = u.uCol.value.clone()), (m.s0 = u.uShade.value.clone()), (m.g0 = u.uGlow.value));
        u.uCol.value.copy(m.c0).lerp(HOT, this.heat * 0.85);
        u.uShade.value.copy(m.s0).lerp(HOT2, this.heat);
        u.uGlow.value = lerp(m.g0, 0.9, this.heat);
        if (this.heat > 0.45 && random() < this.heat * 0.35) {
          const s = y.sword;
          _v.set(0, 0.4 + random() * 1.2, 0)
            .applyQuaternion(s.quaternion)
            .add(s.position);
          this.fx.p(_v.x, _v.y, _v.z, 0, 1.4, 0, 0xffc400, 0.07, 0.35, -2);
        }
      }
    }
    if (this.cT > 0) {
      this.cT -= dt;
      const q = this.proj(p.x, 2.5, p.z);
      this.count.style.left = clamp(q[0] + 44, 40, innerWidth - 40) + 'px';
      this.count.style.top = max(60, q[1]) + 'px';
      if (this.cT <= 0) this.count.className = 'd';
    }
  }
  // lean the fight camera in on something, briefly
  camera(tp, tl, dt) {
    const q = this.pull;
    if (!q || this.still()) return;
    q.t += dt;
    if (q.t > q.T) return void (this.pull = null);
    const u = q.k * min(ease(q.t / 0.12), 1 - ease((q.t - q.T * 0.55) / (q.T * 0.45))),
      dx = (q.x - tl.x) * u,
      dz = (q.z - tl.z) * u;
    tl.x += dx;
    tl.z += dz;
    tp.x = lerp(tp.x + dx, tl.x, 0);
    tp.y = lerp(tp.y, tl.y, u);
    tp.z = lerp(tp.z + dz, tl.z, u);
  }
  // where to stand while a master goes down
  finCam(tp, tl, pt) {
    const e = this.fin.e,
      p = this.sim().p,
      u = ease(this.fin.t / 1.7),
      a = Math.atan2(e.x - p.x, e.z - p.z),
      r = (pt ? 20 : 9.4) * (e.r > 1 ? 1.15 : 1) - u * 1.2;
    tp.set((pt ? lerp(e.x, p.x, 0.42) : e.x + sin(a * 0.4) * 1.5 - 0.6) + u * 0.8, pt ? 4.2 : 2.7, e.z + r);
    tl.set(lerp(e.x, p.x, pt ? 0.42 : 0.25), pt ? 0.9 : 1.7, e.z - 1);
  }
}
const HOT = C(0xffc400),
  HOT2 = C(0xff5a1f),
  _v = V();
const flats = {},
  flat = (c) =>
    flats[c] ||
    (flats[c] = new THREE.MeshBasicMaterial({ color: C(c), depthWrite: false, side: THREE.DoubleSide, toneMapped: false })),
  overs = {},
  over = (c) =>
    overs[c] ||
    (overs[c] = new THREE.MeshBasicMaterial({ color: C(c), depthTest: false, side: THREE.DoubleSide, toneMapped: false }));

// ---------------------------------------------------------------- ten ways to go down. About a second and a half each, and each is theirs
// this: the Payoff. e: them. p: you. q: where it happened, their ink, whether they are only visiting
export const FIN = {
  // every reed on the flats is cut at the same height, and then her feathers come down
  reed(e, p, q) {
    const n = 22,
      top = new THREE.ConeGeometry(0.11, 2.3, 5),
      low = new THREE.CylinderGeometry(0.1, 0.13, 1.5, 5);
    this.A.play('fin', { k: 'reed' });
    const at = (i) => {
      // behind her and to the sides: nothing may stand between you and this
      const a = PI + (i / (n - 1) - 0.5) * 3.7,
        r = 1 + 0.12 * sin(i * 7);
      return [sin(a) * 8.6 * r, cos(a) * 5.6 * r, a];
    };
    this.prop(
      2.4,
      (g) => {
        for (let i = 0; i < n; i++) {
          const [x, z] = at(i);
          g.add(part(low, mat(i % 3 ? 0x0f8f7a : 0x13675f), { p: [x, 0.7, z] }));
        }
      },
      (t, dt, g) => (g.position.y = -3 * (1 - back(t / 0.16)) - 4 * ease((t - 2) / 0.4)),
    );
    this.fx.slash(q.x, 1.45, q.z, 0, 7, 6.1, 1, 0xffffff, { w: 0.5, T: 0.42, tilt: 0 });
    this.later(() => this.A.play('swing', { n: 2, w: 'needle' }), 40);
    this.drops(
      n,
      2.3,
      (i) => part(top, mat(i % 3 ? 0x12a88f : 0x0f8f7a), {}),
      (i) => {
        const [x, z, a] = at(i);
        return {
          p: V(x, 2.6, z),
          v: V(sin(a) * 1.1, 1.2, cos(a) * 1.1),
          w: V(cos(a) * 1.7, 0, -sin(a) * 1.7),
          r: 0.14,
          at: 0.12 + 0.02 * i,
          hops: 0,
        };
      },
    );
    const fe = bladeGeo(0.95, 0.16, 0.25);
    this.drops(
      9,
      3,
      (i) => part(fe, mat(i % 3 ? 0xfffaf0 : 0xff3b2f, { shade: i % 3 ? 0x9aa7e0 : 0x9a1440 }), {}),
      (i) => ({
        p: V(q.x + (random() - 0.5) * 4.4, 2.4 + random() * 1.8, q.z + (random() - 0.3) * 2.5),
        v: V(0, 0.8, 0),
        w: V(1.1, 1.7, 0.7),
        g: 2.2,
        drag: 1.6,
        sway: 1.5,
        r: 0.06,
        hops: 0,
        at: 0.2 + i * 0.05,
      }),
    );
  },
  // he had been holding that in
  toad(e, p, q) {
    const B = part(ball(1, 24, 16), mat(0xc8f59a, { shade: 0x5fae3c, rim: 0xffffff, gloss: 0.9 }), {});
    this.A.play('fin', { k: 'toad' });
    const z = q.z + 1.3;
    this.prop(
      1.06,
      (g) => g.add(B),
      (t) => {
        const r = 0.2 + 1.75 * ease(t / 0.95) + 0.05 * sin(t * 34) * t;
        B.scale.set(r * (1 + 0.05 * sin(t * 21)), r, r);
        B.position.set(q.x + 0.4 * sin(t * 3), 1.1 + t * 1.25, z);
      },
    );
    this.later(() => {
      this.A.play('boom');
      this.world.impact(q.x, z, 0.9);
      this.fx.burst(q.x, 2.4, z, 60, 0, TAU, 9, 0x9be04a, { up: 7, s: 0.15, T: 1.1, spl: 1 });
      this.fx.ring(q.x, z, 0.5, 4.5, 0.4, 0xe2ff9a, 0.5, 2.2);
      for (let i = 0; i < 9; i++)
        this.later(
          () => this.fx.ring(q.x + (random() - 0.5) * 9, z + (random() - 0.5) * 5, 0.1, 0.9, 0.5, 0xe2ff9a, 0.1),
          260 + i * 70,
        );
    }, 1000);
  },
  // the shell rings once for every year, and then it is only pieces of shell
  abbot(e, p, q) {
    this.A.play('fin', { k: 'abbot' });
    [0, 0.3, 0.62].forEach((t, i) =>
      this.later(() => {
        this.fx.ring(q.x, q.z, 0.8, 5.5 + i * 2.4, 0.8, i === 1 ? 0xfff4dc : 0xffb65c, 0.5 - i * 0.1);
        this.crack(q.x, q.z, 3 + i * 1.6, 0x7a1d49, 0.9);
        this.world.impact(q.x, q.z, 0.5);
      }, t * 1000),
    );
    const s = new THREE.SphereGeometry(1, 9, 5, 0, 1.5, 0.7, 0.9);
    this.drops(
      9,
      3,
      (i) =>
        part(s, mat(i % 2 ? 0xffb65c : 0xffd9a0, { shade: 0xa83a55, side: THREE.DoubleSide, gloss: 0.97 }), {
          s: 0.55 + 0.3 * (i % 3),
        }),
      (i) => {
        const a = (i / 9) * TAU;
        return {
          p: V(q.x + sin(a), 2, q.z + cos(a)),
          v: V(sin(a) * (2 + (i % 3)), 5 + random() * 3, cos(a) * 2.4),
          w: V(6, 4, 7),
          r: 0.2,
          hops: 2,
          at: 0.62,
        };
      },
      (d) => d.n < 2 && this.A.play('hit', { k: 'abbot' }),
    );
  },
  // one thread between the two of them, held as long as it can be
  thread(e, p, q) {
    this.A.play('fin', { k: 'thread' });
    const x1 = q.x + (p.x < q.x ? -4.8 : 4.8),
      z1 = clamp(q.z - 2.6, -5, 4),
      A = V(q.x, 1.6, q.z),
      B = V(x1, 1.6, z1),
      S = new Strands(2, 18, 5, mat(0xff4f8b, { shade: 0xa8205e }), {}),
      M = V().lerpVectors(A, B, 0.5),
      k = V(),
      l = V();
    this.prop(
      1.9,
      (g) => g.add(S.mesh),
      (t) => {
        if (t < 0.72) {
          const w = 0.32 * (1 - t) * sin(t * 90);
          l.copy(M).setY(M.y + w);
          S.bez(0, A, k.lerpVectors(A, l, 0.6), k, l, 0.05, 0.03);
          S.bez(1, B, k.lerpVectors(B, l, 0.6), k, l, 0.05, 0.03);
        } else {
          const u = min(1, (t - 0.72) * 3);
          [A, B].forEach((P, i) => {
            l.lerpVectors(M, P, 0.75 * u).setY(lerp(M.y, 0.1 + 0.5 * sin(u * 7) * (1 - u), u));
            k.lerpVectors(P, l, 0.5).y += 1.6 * sin(u * PI) + 0.3 * sin(t * 8 + i) * (1 - u);
            S.bez(i, P, k, k, l, 0.05, 0.03);
          });
        }
        S.done();
      },
    );
    if (!q.guest) Object.assign(e, { ex: x1, ez: z1, ea: Math.atan2(q.x - x1, q.z - z1) });
    this.later(() => {
      this.A.play('ward');
      this.fx.star(M.x, M.y, M.z, 1.5, 0xff4f8b, 0.4, 1.4, this.cam);
      this.fx.burst(M.x, M.y, M.z, 24, 0, TAU, 6, 0xffb8dc, { s: 0.07, up: 3, g: 5 });
    }, 720);
  },
  // the lid comes down after everything else has, and takes its time about it
  cook(e, p, q) {
    this.A.play('fin', { k: 'cook' });
    const L = new THREE.Group();
    L.add(
      part(lathe([[0, 0.34], [0.5, 0.3], [0.95, 0.12], [1.05, 0], [1.0, -0.05], [0, 0.1]], 22), mat(0x3b57b0, { shade: 0x1d2a6b, gloss: 0.94 }), {}), // prettier-ignore
      part(ball(0.16, 10, 8), mat(0xffc93d, { shade: 0xb5602b, gloss: 0.93 }), { p: [0, 0.44, 0] }),
    );
    const x = q.x + 2.4,
      z = q.z + 1.9;
    this.prop(
      3,
      (g) => g.add(L),
      (t) => {
        if (t < 0.85) {
          const u = t / 0.85;
          L.position.set(lerp(q.x, x, u), 2.6 + 9 * u * (1 - u) - 2.5 * u, lerp(q.z, z, u));
          L.rotation.set(t * 11, 0, t * 5);
        } else {
          // round and round on its rim, faster as it gets lower
          const u = min(1, (t - 0.85) / 1.1),
            w = 0.62 * (1 - u) ** 1.4,
            a = 26 * u * (0.5 + u);
          L.position.set(x, 0.07 + 1.0 * sin(w), z);
          L.rotation.set(w * cos(a), 0, w * sin(a));
        }
      },
    );
    for (let i = 0, t = 0.85; t < 1.95; t += max(0.05, 0.2 - i++ * 0.018))
      this.later(() => this.A.play('lid', { n: i }), t * 1000);
    this.later(() => this.world.impact(x, z, 0.5), 850);
    for (let i = 0; i < 26; i++)
      this.later(
        () =>
          this.fx.p(
            q.x + (random() - 0.5) * 1.4,
            2.4,
            q.z + (random() - 0.5),
            0,
            3.4,
            0,
            i % 3 ? 0xffffff : 0xffc93d,
            0.34,
            1.2,
            -1,
          ),
        i * 34,
      );
  },
  // five strings. You can hear each of them go
  puppet(e, p, q) {
    this.A.play('fin', { k: 'puppet' });
    for (let i = 0; i < 5; i++)
      this.later(
        () => {
          const x = q.x + (i - 2) * 0.42;
          this.A.play('string', { n: i });
          const r = this.rig(e);
          if (r && r.st && i === 4) r.st.mesh.visible = false;
          this.fx.star(x, 2.7 - 0.2 * abs(i - 2), q.z + 0.4, 0.55, 0xff7fb4, 0.3 * i, 0.8, this.cam);
          const s = part(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 4), mat(0xff7fb4, { glow: 1 }), {
            sh: false,
            p: [x, 4.4, q.z],
          });
          this.prop(
            0.5,
            (g) => g.add(s),
            (t) => ((s.position.y = 4.4 + t * t * 22), (s.rotation.z = 0.4 * sin(t * 20))),
          );
        },
        90 + i * 150,
      );
    // the cross it all hung from
    const X = new THREE.Group(),
      w = mat(0xb5733c, { shade: 0x5e2f1c });
    X.add(part(new THREE.BoxGeometry(2, 0.16, 0.26), w, {}), part(new THREE.BoxGeometry(0.24, 0.16, 1.5), w, {}));
    this.drops(
      1,
      2.6,
      () => X,
      () => ({ p: V(q.x + 1.7, 8, q.z + 1.2), v: V(0, -2, 0), w: V(0.7, 2, 0.4), at: 0.75, r: 0.12, hops: 3, g: 24 }),
      (d) => this.A.play(d.n ? 'hit' : 'heavy', { k: 'puppet' }),
    );
  },
  // he puts out the lights himself, all but the one
  lamp(e, p, q) {
    this.A.play('fin', { k: 'lamp' });
    const W = this.world,
      S = G.uSil.value;
    this.later(() => {
      if (this.still()) return;
      W.hush(0x04121f, 1, 0x04121f);
      const D = this.prop(1.05, null, (t) => {
        if (!this.pr) S.set(0.016, 0.07, 0.12, 0.86 * (1 - ease((t - 0.72) / 0.3)) * ease(t / 0.06));
      });
      D.end = 1;
    }, 40);
    this.later(() => {
      S.w = 0;
      this.A.play('glow');
      W.hush(0xffc93d, 0.8, 0xff5a3c);
      this.fx.ring(q.x, q.z, 0.3, 9, 0.7, 0xffc93d, 0.7);
    }, 1080);
    const m = mat(0xffd23d, { glow: 1, rim: 0xffffff });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3,
        o = part(ball(0.2, 12, 9), m, { sh: false });
      this.prop(
        2.6,
        (g) => g.add(o),
        (t) => {
          const u = ease((t - 0.25 - i * 0.12) / 0.3);
          o.scale.setScalar(max(0.001, u * (1 + 0.12 * sin(t * 9 + i)) * (1 - ease((t - 2.2) / 0.4))));
          o.position.set(q.x + sin(a) * 2.5, 0.7 + t * 0.8 + 0.2 * sin(t * 2 + i), q.z + cos(a) * 1.9);
        },
      );
    }
  },
  // curtain
  moth(e, p, q) {
    this.A.play('fin', { k: 'moth' });
    const r = [mat(0xc21d3a, { shade: 0x6d0f34 }), mat(0xff3f6b, { shade: 0x9a1a5a })],
      cy = new THREE.CylinderGeometry(0.3, 0.42, 6, 7);
    this.prop(
      2.7,
      (g) => {
        for (const k of [-1, 1])
          for (let i = 0; i < 7; i++) {
            const c = part(cy, r[i % 2], { sh: false });
            c.userData = { k, i };
            g.add(c);
          }
      },
      (t, dt, g) => {
        // down, together, a beat, and away to the sides
        const d = back((t - 0.05) / 0.4),
          u = ease((t - 0.3) / 0.42) - ease((t - 1.15) / 0.6) * 1.5;
        g.children.forEach((c) => {
          const { k, i } = c.userData;
          if (k == null) return;
          c.position.set(
            q.x + k * (5.6 - i * 0.24 - u * (4.4 - i * 0.42) + 0.1),
            3 + 9 * (1 - d),
            q.z - 1.5 + 0.2 * sin(i * 2 + t * 5),
          );
          c.rotation.z = -k * 0.06 * sin(t * 6 + i * 0.4);
        });
      },
    );
    for (let i = 0; i < 40; i++)
      this.later(
        () =>
          this.fx.p(
            q.x + (random() - 0.5) * 7,
            5.5,
            q.z + 1 + (random() - 0.5) * 3,
            0,
            -0.6,
            0,
            i % 3 ? 0xff5fa8 : 0xffecd2,
            0.13,
            1.7,
            1.1,
          ),
        250 + i * 34,
      );
    this.later(() => this.A.play('clap'), 1250);
  },
  // the sword of everyone who ever sat there
  first(e, p, q) {
    this.A.play('fin', { k: 'first' });
    const n = 9,
      g0 = bladeGeo(2.1, 0.17, 0.05),
      hi = new THREE.CylinderGeometry(0.06, 0.07, 0.55, 6),
      K = ['reed', 'toad', 'abbot', 'cook', 'thread', 'puppet', 'lamp', 'moth', 'pell'];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.35,
        x = q.x + sin(a) * 3.5,
        z = q.z + cos(a) * 2.7,
        s = new THREE.Group(),
        t0 = 0.22 + i * 0.13;
      s.add(
        part(g0, mat(0xfff7ee, { shade: 0xffb59a, glow: 0.4 }), { r: [PI, 0, 0] }),
        part(hi, mat(INKCOL[K[i]] ?? 0xff2f4e), { p: [0, 0.3, 0] }),
        part(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 10), mat(INKED), {}),
      );
      s.rotation.set(0.16 * sin(i * 3), a, 0.16 * cos(i * 5));
      this.prop(
        3.2,
        (g) => g.add(s),
        (t) => {
          const u = clamp((t - t0) / 0.13, 0, 1);
          s.visible = t > t0;
          s.position.set(x, 1.5 + 13 * (1 - u) + (u >= 1 ? 0.05 * sin(t * 60) * max(0, 1 - (t - t0 - 0.13) * 5) : 0), z);
        },
      );
      this.later(
        () => {
          this.A.play('blade', { n: i });
          this.fx.ring(x, z, 0.1, 1.3, 0.3, 0xffffff, 0.2);
          this.fx.burst(x, 0.1, z, 7, 0, TAU, 3, 0xc21d3a, { up: 4, s: 0.08 });
          if (i === n - 1) this.world.impact(q.x, q.z, 1.2);
        },
        (t0 + 0.13) * 1000,
      );
    }
  },
  // back in the scabbard, all of it at once, and off down the hill
  pell(e, p, q) {
    this.A.play('fin', { k: 'pell' });
    const S = new THREE.Group(),
      lq = mat(0x2a0f33, { shade: 0x12061c, rim: 0xff7a5a, gloss: 0.93 }),
      gd = mat(0xffc93d, { shade: 0xb5602b, gloss: 0.94 });
    S.add(
      part(new THREE.CylinderGeometry(0.17, 0.27, 2.4, 10), lq, { p: [0, 1.2, 0] }),
      part(new THREE.CylinderGeometry(0.29, 0.31, 0.2, 10), gd, { p: [0, 0.1, 0] }),
      part(ball(0.2, 10, 8), gd, { p: [0, 2.4, 0] }),
      part(new THREE.BoxGeometry(0.16, 0.22, 0.1), mat(0xffe45c, { glow: 1 }), { p: [0, 1.35, 0.2], sh: false }),
    );
    const d = q.x > 0 ? 1 : -1;
    this.prop(
      2.2,
      (g) => g.add(S),
      (t) => {
        // it lands, looks about, and hops
        const n = Math.floor(t / 0.3),
          u = (t % 0.3) / 0.3,
          go = max(0, n - 1) + (n > 1 ? u : 0);
        S.position.set(q.x + d * go * 1.55, t < 0.3 ? 5 * (1 - (t / 0.3) ** 2) : n > 1 ? 1.1 * sin(u * PI) : 0, q.z);
        S.rotation.z = t < 0.3 ? t * 21 : n > 1 ? -d * 0.3 * sin(u * PI * 2) : 0.25 * sin(t * 30) * (0.6 - t);
        if (n !== S.n) {
          S.n = n;
          if (n) {
            this.A.play('hit', { k: 'puppet' });
            this.fx.burst(S.position.x, 0.1, q.z, 5, 0, TAU, 2.4, 0xffffff, { up: 2, s: 0.08 });
          }
        }
      },
    );
  },
  other(e, p, q) {
    this.A.play('fin', { k: 'other' });
    [0, 0.25, 0.5].forEach((t, i) =>
      this.later(() => this.fx.ring(q.x, q.z, 0.5, 4 + i * 2, 0.7, i % 2 ? 0xfff4dc : q.col, 0.4), t * 1000),
    );
    for (let i = 0; i < 24; i++)
      this.later(
        () =>
          this.fx.p(
            q.x + (random() - 0.5) * 5,
            4.5,
            q.z + (random() - 0.5) * 3,
            0,
            -1,
            0,
            i % 2 ? q.col : 0xfff4dc,
            0.12,
            1.5,
            2,
          ),
        i * 40,
      );
  },
};
// which way the picture is cut, for each of them: across the shins, down the middle, at a slant
Object.entries({
  reed: 0.05,
  toad: 0.62,
  abbot: -0.5,
  thread: 1.25,
  cook: 0.28,
  puppet: 1.45,
  lamp: -0.9,
  moth: 0.95,
  first: -0.3,
  pell: -0.2,
}).forEach(([k, a]) => (FIN[k].a = a));
