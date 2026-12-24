// The staged parts: how it starts, what eating and sparing look like, the climb between floors, the three endings, the title.
// Every scene is a function of (beat, seconds since that beat) that places the same rigs the fights use and points the camera.
// Nothing here waits for anything: the cards decide when to move on, and any press ends the climb.
import { WIDE as FIVE, standing } from './wideblades.js';
import * as THREE from 'three';
import { C, V, clamp, lerp, damp, TAU } from './gfx.js';
import { unbatch } from './batch.js';
import { Kit, spun, sword, box, orb, cyl, poly, disc, ribbon } from './kit.js';
import { PAL } from './world.js';
import { Squid, RIGS, INKCOL } from './rigs.js';
import { stairway, lantern, HAT, PTS } from './rooms.js';
import { FLOORS, ENEMIES } from './data.js';
const { sin, cos, PI, abs, min, max, floor } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u)),
  INK = 0x1b0d2b;
// what the sky turns to when a master goes down: [sky, sun]
export const HUSH = {
  tide: [0x1f6a7a],
  reeds: [0x135a68],
  abbey: [0x5e1743, 0xffe07a],
  weir: [0x1d1060, 0xff7fb4],
  deep: [0xffc93d, 0xff5a3c],
  stair: [0xfff1d8],
};
const isShadow = (m) => m.stencilWrite,
  isInk = (m) => m.side === THREE.BackSide;
// a flat one-ink copy of a rig, for reflections and memories
const ghostM = (col, wob) =>
  new THREE.ShaderMaterial({
    depthTest: !wob,
    side: THREE.DoubleSide,
    uniforms: { c: { value: C(col) }, uT: { value: 0 }, w: { value: wob } },
    vertexShader: `uniform float uT,w;varying float y;void main(){vec4 p=modelMatrix*vec4(position,1.);y=w>0.?p.y:-9.;p.x+=w*sin(p.y*9.+uT*2.6)*clamp((-.7-p.y)*.6,0.,1.);gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform vec3 c;varying float y;void main(){if(y>-.72)discard;gl_FragColor=vec4(c,1.);}`,
  });
const ghost = (rig, m, order = 0) => {
  unbatch(rig);
  for (const g of [rig.g, rig.w])
    g.traverse((o) => {
      if (!o.material) return;
      if (isShadow(o.material) || isInk(o.material)) o.visible = false;
      else {
        o.material = m;
        o.renderOrder = order;
      }
    });
};
const noShadow = (rig, off) => {
  for (const g of [rig.g, rig.w]) g.traverse((o) => o.material && isShadow(o.material) && (o.visible = !off));
};
const body = (r) => r.q || r; // the last master wraps a squid

export class Stage {
  // ctx: scene, world, fx, play(sound), cut(), you(), portrait(), calm
  constructor(ctx) {
    Object.assign(this, ctx);
    this.on = null;
    this.q = { x: 0, z: 0, y: 0, a: 0, st: 'free', t: 0, low: 0 };
    this.tp = V();
    this.tl = V();
    this.g = null;
    this.cast = [];
  }
  start(name, d = {}) {
    this.stop();
    this.on = name;
    this.d = d;
    this.g = new THREE.Group();
    this.scene.add(this.g);
    this.b = -1;
    this.beat(0);
  }
  stop() {
    if (!this.on) return;
    this.clear();
    this.scene.remove(this.g);
    this.on = null;
    this.world.g.visible = true;
    noShadow(this.you(), false);
  }
  clear() {
    this.cast.forEach((c) => c.r.dispose());
    this.cast = [];
    this.g.traverse((o) => o.geometry && o.geometry.dispose());
    this.g.clear();
    this.fn = null;
    this.kind = null;
    this.world.rest();
  }
  beat(i) {
    if (!this.on || i === this.b) return;
    this.b = i;
    this.t = 0;
    this.mark = 0;
    Object.assign(this.q, { x: 0, z: 0, y: 0, a: 0, st: 'free', t: 0, low: 0, eatPos: null });
    const r = SCENES[this.on](this, i, this.d);
    if (r === 'keep') return;
    this.clearNext = false;
    this.fn && this.fn(0, 0);
    this.settle(this.you(), this.q);
    this.cast.forEach((c) => this.settle(c.r, c.o));
    this.cut();
  }
  // let tentacles hang where they should before anyone sees them
  settle(r, q) {
    for (let i = 0; i < 16; i++) r.update(q, 1 / 30, 1);
  }
  // put a master on stage
  add(k, o = {}) {
    const r = o.scene ? RIGS[k](o.scene) : RIGS[k](this.scene),
      q = {
        x: 0,
        z: 0,
        y: 0,
        a: 0,
        st: 'idle',
        t: 0,
        spawnT: 0,
        flash: 0,
        hp: 1,
        max: 1,
        phase: 1,
        k,
        d: ENEMIES[k] || {},
        r: 0.7,
        ...o,
      };
    this.cast.push({ r, o: q });
    return q;
  }
  prop(f, flat) {
    const k = new Kit();
    f(k);
    const m = flat ? k.flat() : k.mesh();
    this.g.add(m);
    return m;
  }
  look(px, py, pz, lx, ly, lz) {
    this.tp.set(px, py, pz);
    this.tl.set(lx, ly, lz);
  }
  // on a tall screen, stand far enough back that w metres either side of x fit in the picture
  fit(x, w, z) {
    if (!this.portrait()) return;
    this.tp.x = this.tl.x = x;
    this.tp.z = z + w / (0.325 * this.aspect());
  }
  // a word on the title has been picked, and is being cut. So: now
  strike() {
    if (this.on === 'title') this.next = this.mark = this.t;
  }
  once(at) {
    // true on the first frame after `at` seconds; calls must be in order
    return this.t >= at && this.mark < at && ((this.mark = at), true);
  }
  cutAir(a, r = 2.6, col = 0x7de3ff, flip = 1) {
    const q = this.q;
    this.play('swing');
    this.fx.slash(q.x, 1.0 + (q.y || 0), q.z, a, r, 2.6, flip, col, { w: 1, T: 0.3 });
  }
  update(dt) {
    if (!this.on) return;
    this.t += dt;
    this.q.t += dt;
    this.fn && this.fn(this.t, dt);
    for (const c of this.cast) {
      c.o.t += dt;
      c.r.update(c.o, dt, 1);
    }
  }
}
const hatAndSword = (k) => {
  k.add(spun('hat', HAT, 10), 0xffe6b0, { s: 0.95 });
  k.add(cyl(1, 1, 10), 0xff3b2f, { p: [0, 0.16, 0], s: [0.62, 0.12, 0.62] });
};
const swing = (S, at, flip) => {
  // one practice cut that starts at `at` seconds
  const q = S.q,
    u = S.t - at;
  if (u < 0 || u > 0.5) return false;
  q.st = 'atk';
  q.t = u;
  q.combo = flip ? 1 : 0;
  q.c = { pre: 0.12, act: 0.1, a: 2.6, r: 2.6, flip };
  return true;
};
export const SCENES = {
  // ------------------------------------------------ four cards over the water
  opening(S, i) {
    const { world: W, q } = S;
    if (i === 0) {
      S.clear();
      W.dry(false);
      noShadow(S.you(), true);
      S.fn = (t) => {
        q.x = 1.2 - 0.7 * ease(t / 6);
        q.z = -21 + 2.2 * ease(t / 6);
        q.y = -1.32 - 0.12 * sin(t * 1.3);
        q.a = 0.1 * sin(t * 0.7);
        const pt = S.portrait();
        S.look(-0.6, 0.1, -11, 0.9 - (pt ? 0.3 : 0), pt ? -0.3 : 0.5, -26);
        S.fit(q.x, 1.5, q.z);
      };
    } else if (i === 1) {
      S.clear();
      W.dry(false);
      noShadow(S.you(), true);
      const h = S.prop(hatAndSword),
        s = S.prop((k) => k.add(sword(), 0xf6fbff, { s: 1.5 }));
      S.fn = (t) => {
        const u = ease(t / 1.5),
          pt = S.portrait();
        s.position.set(1.7, 0.9 - 3.4 * u, -18.5);
        s.rotation.z = 0.12 * sin(t * 2);
        h.position.set(0.1 + 0.12 * t, -0.62 + 0.05 * sin(t * 1.7), -17.4);
        h.rotation.set(0.12 * sin(t * 1.4), t * 0.12, 0.1);
        q.a = 0.5 - 0.5 * ease((t - 1.8) / 0.8);
        q.x = 0.2 + 1.4 * u;
        q.z = -19.5;
        q.y = -1.25 - 1.7 * ease((t - 0.7) / 0.9) + 2.45 * ease((t - 1.9) / 0.9);
        if (S.once(0.9)) W.impact(1.7, -18.5, 0.9);
        if (S.once(2.1)) {
          S.play('boom');
          W.impact(1.7, -18.5, 1.2);
          S.fx.burst(q.x, -0.6, q.z, 26, 0, TAU, 3.4, 0xffffff, { up: 8, s: 0.12, T: 0.9 });
        }
        S.look(pt ? 0.6 : -0.5, 0.6, -10.6 - (pt ? 0 : 0.4), 0.9, pt ? -0.5 : 0.35, -26);
        S.fit(0.9, 2, -18.5);
      };
    } else if (i === 2) {
      S.clear();
      noShadow(S.you(), false);
      let flip = false;
      S.fn = (t) => {
        const c = t % 1.5,
          pt = S.portrait();
        q.x = 0;
        q.z = 1;
        q.a = 0.55;
        q.st = 'free';
        const u = c - 0.5;
        if (u > 0 && u < 0.5) {
          q.st = 'atk';
          q.t = u;
          q.combo = flip ? 1 : 0;
          q.c = { pre: 0.12, act: 0.1, a: 2.6, r: 2.6, flip };
        }
        if (t > 0 && floor((t - 0.62) / 1.5) !== S.n) {
          S.n = floor((t - 0.62) / 1.5);
          if (S.n >= 0) {
            flip = !flip;
            S.cutAir(q.a, 2.7, 0x7de3ff, flip ? -1 : 1);
            if (S.n === 0) W.impact(0, 1, 0.5);
          }
        }
        S.look(-1.4 - 0.12 * t, 1.0, 8.6 + (pt ? 3.5 : 0), pt ? 0 : 0.5, pt ? 0.6 : 1.5, 0);
      };
      S.n = -1;
    } else {
      S.clear();
      W.far.visible = false;
      W.sun.position.set(-21, 12, -60);
      // the whole climb: one floor for each ink you are about to walk through
      S.prop((k) => {
        let y = -1.4,
          w = 11.5;
        FLOORS.forEach((f, j) => {
          const P = PAL[f.id],
            o = j % 2 ? 1.1 : -1.1;
          k.add(
            poly([
              [-w, 0],
              [w, 0],
              [w * 0.87, 4.6],
              [-w * 0.87, 4.6],
            ]),
            C(P.water).lerp(C(P.fog), 0.25).getHex(),
            { p: [o, y, -49 + j * 0.1], haze: -9 },
          );
          k.add(
            poly([
              [-w * 0.92, 4],
              [w * 0.92, 4],
              [w * 0.87, 4.6],
              [-w * 0.87, 4.6],
            ]),
            P.floor,
            { p: [o, y, -48.9 + j * 0.1], haze: -9 },
          );
          for (let n = 0; n < 9; n++)
            k.add(
              poly([
                [0, 0],
                [w * 0.13, 0],
                [w * 0.13, 0.52],
                [0, 0.52],
              ]),
              P.floor,
              { p: [o + (j % 2 ? 1 : -1) * (w * 0.56 - n * w * 0.125), y + n * 0.46, -48.85 + j * 0.1], haze: -9 },
            );
          y += 4.6;
          w -= 2;
        });
        k.add(
          poly([
            [-0.8, 0],
            [0.8, 0],
            [0.8, 1.1],
            [0.4, 1.1],
            [0.4, 3.2],
            [-0.8, 3.5],
          ]),
          INK,
          { p: [0.2, y, -48], haze: -9 },
        );
      }, true);
      S.fn = (t) => {
        const u = ease(t / 5),
          pt = S.portrait();
        q.x = pt ? 0 : 0.4;
        q.z = 2.6 - 1.7 * u;
        q.a = PI;
        S.look(q.x, 1.0 + 1.3 * u, 9.4 + 2.2 * u + (pt ? 4 : 0), 0, 3.4 + (pt ? -1.5 : 0) + 1.7 * u, -10);
      };
    }
  },
  // ------------------------------------------------ what you have become. d.k: who you ate
  grown(S, i, d) {
    if (i) return 'keep';
    const { world: W, q } = S,
      col = INKCOL[d.k] ?? 0xff5fa8;
    W.hush(
      C(col)
        .lerp(C(W.id === 'deep' ? 0x0f3f5c : 0xffffff), 0.12)
        .getHex(),
      1,
      W.id === 'stair' ? INK : 0xfff4dc,
    );
    W.sun.position.set(3.4, 7.4, -60);
    S.fn = (t, dt) => {
      const pt = S.portrait(),
        s = ease(t / 1.2);
      q.x = 0;
      q.z = 0;
      q.a = lerp(-1.3, 0.35, s) + 0.12 * sin(t * 0.6);
      q.st = 'free';
      if (swing(S, 1.15, false) && S.once(1.27)) {
        S.cutAir(q.a, 2.8, 0xffffff);
        W.impact(0, 0, 0.7);
        S.you().kick(3);
      }
      S.look(-0.9 + 0.25 * t * 0.3, 1.15, lerp(5.2, 7.6, s) + (pt ? 3 : 0), pt ? 0 : 0.35, pt ? 0.4 : 1.15, 0);
    };
  },
  // ------------------------------------------------ a sword nobody is using any more. d.k: which
  found(S, i, d) {
    if (i) return 'keep';
    const { world: W, q } = S,
      r = new Squid(S.scene, {}),
      col =
        {
          needle: 0xffd9a0,
          penance: 0xff9a5c,
          pair: 0xff9ad0,
          wick: 0xffd23d,
          oar: 0x37e0c0,
          clapper: 0xffb347,
          reply: 0xcdb0ff,
          question: 0xff8a5a,
          after: 0x8dffd0,
        }[d.k] ?? 0x7de3ff;
    r.setBlade(d.k);
    r.g.visible = false;
    if (r.wCarry) r.wCarry.drop();
    if (FIVE[d.k]) {
      r.w.remove(r.sword);
      r.sword = standing(d.k);
      r.w.add(r.sword);
    }
    r.w.children.forEach((c) => (c.visible = c === r.sword || (d.k === 'pair' && c === r.sword2)));
    // it stands in the ground until you take it, so it is ours to place and not the body's
    S.cast.push({ r: { update() {}, dispose: () => r.dispose(), g: r.g, w: r.w }, o: q });
    W.hush(C(col).lerp(C(0xffffff), 0.25).getHex(), 1, 0xfff4dc);
    W.sun.position.set(2.4, 6.4, -60);
    W.sun.scale.setScalar(9);
    S.fn = (t) => {
      const pt = S.portrait(),
        u = ease((t - 0.35) / 0.9),
        up = 2.35 + 0.05 * sin(t * 2);
      [r.sword, r.sword2].forEach((s, j) => {
        if (j && d.k !== 'pair') return;
        s.position.set(1.1 + j * 0.5, lerp(-1.6, up, u), 0.2 - j * 0.3);
        s.rotation.set(PI + 0.04 * sin(t * 1.7), 0.5 + t * 0.35 * u, 0.14 - j * 0.3);
        s.scale.setScalar(1.25);
      });
      if (S.once(0.4)) {
        S.play('found');
        W.impact(1.1, 0.2, 0.7);
        S.fx.burst(1.1, 0.1, 0.2, 18, 0, TAU, 3, W.P.line, { up: 5, s: 0.11, T: 0.7 });
      }
      if (S.once(1.25)) {
        S.fx.ring(1.1, 0.2, 0.3, 3.4, 0.6, 0xffffff, 0.3);
        S.you().kick(4);
      }
      q.x = -1.2;
      q.z = 0.5;
      q.a = 1.2 - 0.35 * ease((t - 1) / 0.5);
      q.st = 'free';
      S.look(-0.5 + 0.05 * t, 1.2, 7.6 + (pt ? 8 : 0), 0.1, pt ? 0.2 : 1.45, 0);
    };
  },
  // ------------------------------------------------ the two of you, afterwards, looking at the water. d.e: the sim's own master
  shore(S, i, d) {
    if (i) return 'keep';
    const { world: W, q } = S,
      e = d.e,
      big = { abbot: 1.35, cook: 1.2, puppet: 1.1, reed: 1.1 }[e.k] || 1;
    W.hush(HUSH[W.id][0], W.id === 'deep' ? 0 : 0.45, HUSH[W.id][1]);
    Object.assign(e, { x: 1.25 * big, z: -5.4, a: PI + 0.12, ex: 3.2, ez: -5.9, ea: PI + 0.3, st: 'kneel', t: 1, atk: null });
    W.sun.position.set(0.8, 6.2, -60);
    S.fn = (t) => {
      const pt = S.portrait();
      q.x = -1.15;
      q.z = -5.2;
      q.low = 0.3;
      // you look at them, and then look away before they notice
      q.a = PI - 0.75 * ease((t - 1.2) / 0.5) * (1 - ease((t - 2.8) / 0.5));
      e.a = PI + 0.12 + 0.6 * ease((t - 3.4) / 0.6);
      S.look(0.05 + 0.06 * t, 1.7, 1.9 * big + (pt ? 4.4 : 0) + 0.05 * t, 0.1, pt ? 0.7 : 1.35 * big, -8);
      S.fit(0.1, 2.9 * big, -5.3);
    };
  },
  // ------------------------------------------------ one stair, two skies. d: from, to (floor ids), T
  climb(S, i, d) {
    const A = PAL[d.from],
      B = PAL[d.to],
      W = S.world,
      q = S.q,
      H = 0.42,
      L = 0.95,
      N = 14,
      f = new THREE.Group();
    S.clear();
    W.g.visible = false;
    S.scene.background.set(A.fog);
    const steps = S.prop((k) => {
      for (let n = -12; n < N + 14; n++) {
        const u = clamp((n - 2) / (N - 3), 0, 1),
          P = u < 0.5 ? A : B;
        k.add(box(), n % 2 ? P.floor : C(P.floor).lerp(C(P.line), 0.45).getHex(), {
          p: [n * L, n * H - 0.21, 0],
          s: [L * 1.02, H, 3.4],
        });
        k.add(box(), P.edge, { p: [n * L, n * H - 4.4, -0.1], s: [L * 1.02, 8, 3.1] });
        if (n % 4 === 0) lantern(k, n * L, n * H + 1.5, -1.5, 0.3, P);
        if (n % 4 === 0) k.add(cyl(1, 1, 5), P.out, { p: [n * L, n * H, -1.5], s: [0.05, 1.3, 0.05] });
      }
    });
    // the sky you leave is below the clouds, the one you are going to is above them
    const far = S.prop((k) => {
      k.add(
        poly([
          [-70, -60],
          [70, -60],
          [70, 7],
          [-70, 7],
        ]),
        A.fog,
        { p: [0, 0, -40], haze: -9 },
      );
      k.add(
        poly([
          [-70, 7],
          [70, 7],
          [70, 90],
          [-70, 90],
        ]),
        B.fog,
        { p: [0, 0, -40], haze: -9 },
      );
      k.add(disc(48), A.sun, { p: [-11, -4, -39.8], s: 7, haze: -9 });
      k.add(disc(48), B.sun, { p: [10, 21, -39.8], s: 7.5, haze: -9 });
      stairway(k, 13, -18, -39.6, 2.6, C(A.fog).lerp(C(A.prop), 0.3).getHex(), C(A.fog).lerp(C(A.prop), 0.42).getHex(), 5);
      k.add(
        poly([
          [-70, -30],
          [70, -30],
          [70, -13],
          [-70, -13],
        ]),
        A.water,
        { p: [0, 0, -39.5], haze: -9 },
      );
      for (let n = 0; n < 22; n++) {
        const x = -44 + n * 4.2,
          r = 2.2 + 1.3 * abs(sin(n * 2.3));
        k.add(disc(20), C(A.fog).lerp(C(0xffffff), 0.42).getHex(), {
          p: [x, 5.4 + sin(n * 1.7), -39.3],
          s: [r * 1.5, r, 1],
          haze: -9,
        });
        k.add(disc(20), 0xffffff, { p: [x + 2, 7.4 + 0.7 * sin(n * 2.9), -39.2], s: [r * 1.25, r * 0.85, 1], haze: -9 });
      }
    }, true);
    noShadow(S.you(), false);
    S.fn = (t) => {
      const u = clamp(t / d.T, 0, 1),
        n = 1 + u * (N - 1),
        k = floor(n) + ease((n - floor(n)) * 1.6),
        pt = S.portrait();
      q.x = n * L;
      q.a = PI / 2 - 0.35;
      q.st = 'free';
      q.y = 0.12 * sin((n - floor(n)) * PI);
      q.z = 0.2;
      steps.position.y = -k * H;
      far.position.set(q.x * 0.9, -lerp(1, 18, ease(u)), 0);
      if (floor(n) !== S.n) {
        S.n = floor(n);
        S.play('step');
      }
      const s = lerp(10.4, 8.8, u) + (pt ? 6 : 0);
      S.look(q.x + 0.6, 1.9, s, q.x + 0.6, 1.5, 0);
    };
    S.n = 1;
  },
  // ------------------------------------------------ endings
  eater(S, i, d) {
    const { world: W, q } = S,
      last = i >= d.n - 1;
    S.clear();
    if (i === 0) {
      W.set('stair', 0, 'first');
      W.phase(3);
      for (let n = 0; n < 26; n++)
        S.fx.splat(sin(n * 2.4) * (1 + n * 0.16), cos(n * 2.4) * (0.6 + n * 0.09) + 0.5, 0.5 + (n % 4) * 0.22, INKCOL.first);
      S.fn = (t) => {
        q.z = 0.4;
        q.a = 0.25 + 0.1 * sin(t * 0.8);
        q.low = 0.25;
        q.st = 'free';
        S.look(-2.2 + 0.1 * t, 1.1, 8.4 + (S.portrait() ? 4 : 0), 0.9, S.portrait() ? 0.7 : 1.9, -1);
        W.sun.position.set(6, 9, -60);
      };
      return;
    }
    if (i === 2) {
      // down in the shallows, something small has just found an appetite
      W.set('tide');
      W.dry(false);
      noShadow(S.you(), true);
      const o = { x: 1.2, z: -19, y: -1.1, a: 0, st: 'free', t: 0, low: 0 },
        r = new Squid(S.scene, { size: 0.8, c: { skin: 0x1f8a8a, deep: 0x0b4350, tip: 0xffc400, cloth: 0xffc400 } });
      S.cast.push({ r, o });
      noShadow(r, true);
      S.fn = (t) => {
        q.z = 40; // you are not here
        o.y = -1.5 + 0.75 * ease((t - 0.6) / 1.6);
        o.z = -19 + 1.6 * ease(t / 5);
        if (S.once(1.1)) W.impact(1.2, -18.6, 0.8);
        S.look(S.portrait() ? 0.4 : -0.6, 0.1, -11, 0.9, S.portrait() ? -0.3 : 0.5, -26);
        S.fit(1.3, 1.6, o.z);
      };
      return;
    }
    W.set('stair', 0, 'first');
    W.phase(3);
    noShadow(S.you(), true);
    W.sun.position.set(0, 14.5, -60);
    W.sun.scale.setScalar(15);
    S.fn = (t) => {
      const pt = S.portrait(),
        u = ease(t / 7);
      Object.assign(q, { x: 0, z: -16.7, y: 3.9, a: last ? 0.05 * sin(t * 0.5) : 0.35 * sin(t * 0.7), st: 'free' });
      if (last) S.look(0, lerp(4, 4.9, u), lerp(1.5, -3.5, u) + (pt ? 3 : 0), 0, lerp(5.8, 5.9, u) - (pt ? 1.6 : 0.6), -17);
      else S.look(0, 1.5, lerp(5.5, 3.6, u) + (pt ? 6 : 0), 0, 5.2 - (pt ? 1.6 : 0.8), -17);
    };
  },
  school(S, i, d) {
    const { world: W, q } = S,
      n = d.n,
      L = d.spared.length ? d.spared : ['reed'];
    S.clear();
    W.set('tide');
    if (i === 0) {
      S.prop((k) => k.add(sword(), 0xf6fbff, { p: [1.5, 0, 2.6], s: 1.25, r: [0, 0.4, 0.14] }));
      S.fn = (t) => {
        q.x = -0.6;
        q.z = 0.4 - 1.2 * ease((t - 0.8) / 2);
        q.a = 0.45;
        S.look(0.3, 0.9, 7.6 + (S.portrait() ? 3.4 : 0), 0.3, S.portrait() ? 0.4 : 1.2, 0);
        S.fit(0.4, 2.3, 1);
      };
      S.hide = true;
    } else if (i === 1) {
      const o = L.map((k, j) => S.add(k, { x: 9 + j * 3, z: -3.4 - (j % 2) * 1.2, a: -PI / 2, ex: 60, ez: 0, ea: 0 }));
      S.fn = (t, dt) => {
        q.x = -3.2;
        q.z = 1.2;
        q.a = 1.5;
        o.forEach((e, j) => {
          const to = 5.6 - L.length * 1.2 + j * 2.4;
          e.x = max(to, 9 + j * 3 - t * 2.6);
          e.a = damp(e.a, e.x > to ? -PI / 2 : -0.7, 6, dt || 0.016);
        });
        S.look(1.1, 1.8, 9.6 + (S.portrait() ? 8 : 0), 1.3, S.portrait() ? 0.2 : 1.6, -2);
        S.fit(1, 4.6, -3);
      };
    } else if (i < n - 1) {
      const o = L.map((k, j) => {
        const a = ((j + 0.5) / L.length - 0.5) * 2.6;
        return S.add(k, { x: sin(a) * 4.3, z: -0.4 - cos(a) * 3.1, a: a + PI + (a > 0 ? 0.4 : -0.4), ex: 60, ez: 0, ea: 0 });
      });
      S.fn = (t, dt) => {
        q.z = 1.0;
        q.a = 0.5 * sin(t * 1.4) + PI * 0;
        const w = floor(t * 1.7) % o.length;
        if (w !== S.n) {
          S.n = w;
          const c = S.cast[w];
          body(c.r).kick(4);
          S.fx.burst(c.o.x, 2.6, c.o.z, 5, 0, TAU, 2, INKCOL[c.o.k], { up: 5, s: 0.1, T: 0.5 });
        }
        o.forEach(
          (e, j) => (e.a = damp(e.a, Math.atan2(-e.x, 1 - e.z) + (j === w ? 0 : 0.5 * sin(j * 3 + floor(t))), 5, dt || 0.016)),
        );
        S.look(0.9 * sin(t * 0.12), 2.0, 9.4 + (S.portrait() ? 8 : 0), 0, S.portrait() ? 0 : 1.35, -1);
        S.fit(0, 4.4, -1.5);
      };
      S.n = -1;
    } else {
      // everyone in a row, watching it go down. Somebody brings soup.
      W.hush(0xff9a6c, 0.8, 0xffe07a);
      W.sun.position.set(0, 4.2, -60);
      W.sun.scale.setScalar(15);
      // the wide ones sit at the ends, so everybody can see
      const wide = (k) => ({ abbot: 3.6, cook: 3.1 })[k] || 2.1,
        row = ['me', ...L].sort((a, b) => wide(b) - wide(a)),
        line = [];
      row.forEach((k, j) => (j % 2 ? line.push(k) : line.unshift(k)));
      const span = line.reduce((a, k) => a + wide(k), 0),
        far = 3.6 + max(0, span - 8) * 0.5;
      let x = -span / 2,
        me = 0;
      line.forEach((k, j) => {
        x += wide(k) / 2;
        if (k === 'me') me = x;
        else
          S.add(k, {
            x,
            z: -5.3 - 0.4 * (j % 2),
            a: PI + 0.2 * sin(j * 5),
            st: k === 'puppet' || k === 'lamp' ? 'idle' : 'kneel',
            t: 2,
            ex: 60,
            ez: 0,
            ea: 0,
          });
        x += wide(k) / 2;
      });
      const b = S.prop((k) => {
        k.add(spun('bowl', PTS.bowl, 12), 0xff3b2f, { s: 0.95 });
        k.add(disc(14), 0xffc400, { p: [0, 0.3, 0], s: 0.5, r: [-PI / 2, 0, 0], glow: 1 });
      });
      S.fn = (t) => {
        q.x = me;
        q.z = -5;
        q.a = PI;
        q.low = 0.3;
        const u = ease((t - 0.6) / 1.6);
        b.position.set(lerp(me + 9, me + 0.95, u), 0.02, -3.9);
        if (t % 0.6 < 0.017) S.fx.p(b.position.x + 0.2 * sin(t * 9), 0.6, b.position.z, 0, 0.9, 0, 0xffffff, 0.1, 1.2, -0.5);
        S.look(0, 1.6, far + 0.8 * ease(t / 6) + (S.portrait() ? span * 0.95 : 0), 0, S.portrait() ? 0.4 : 1.6, -8);
        S.fit(0, span / 2 + 0.3, -5);
      };
    }
  },
  between(S, i, d) {
    const { world: W, q } = S,
      n = d.n;
    if (S.kind === 'mirror') return 'keep';
    S.clear();
    if (i === 0) {
      W.set('stair', 0, 'first');
      S.add('first', { x: 2.7, z: -2.6, a: -0.4, st: 'kneel', t: 2, ex: 60, ez: 0, ea: 0 });
      S.fn = (t) => {
        q.x = -0.9 - 0.42 * t;
        q.z = 0.6 + 0.34 * t;
        q.a = -0.7;
        S.look(0.2, 1.3, 9.4 + (S.portrait() ? 6 : 0), 0.7, S.portrait() ? 0.3 : 1.3, -1);
        S.fit(0.4, 3.6, -1);
      };
    } else if (i === 1) {
      W.set('stair', 0, 'first');
      W.hush(0xfff1d8, 0.95);
      // the others, one ink each, not quite standing where you are
      const L = d.eaten.filter((k) => k !== 'first').slice(-4);
      L.forEach((k, j) => {
        const s = j - (L.length - 1) / 2,
          o = S.add(k, { x: [-2.7, 2.9, -5.4, 5.7][j], z: -2.2 - (j > 1 ? 0.8 : 0), a: 0.2 * s, ex: 60, ez: 0, ea: 0 });
        o.j = j;
        ghost(body(S.cast[S.cast.length - 1].r), ghostM(C(INKCOL[k]).lerp(C(0xfff1d8), 0.12).getHex(), 0));
      });
      S.fn = (t) => {
        q.z = 0.6;
        q.a = 0.3 * sin(t * 1.1);
        // they lean the way you do, a little late and a little wrong
        S.cast.forEach((c, j) => (c.o.a = 0.5 * sin(t * 1.1 - 0.5 - j * 0.6)));
        S.look(0.4 * sin(t * 0.3), 1.35, 9.2 + (S.portrait() ? 6 : 0), 0, S.portrait() ? 0.4 : 1.55, -1);
        S.fit(0, 4, -2);
      };
    } else {
      S.world.set('tide');
      S.kind = 'mirror';
      W.dry(false);
      W.hush(0xffc78a, 1, 0xff4a35);
      W.sun.position.set(0, -0.6, -60);
      W.sun.scale.setScalar(12);
      noShadow(S.you(), true);
      const m = new THREE.Group();
      m.scale.y = -1;
      m.position.y = -1.4;
      S.g.add(m);
      const gm = (c) => ghostM(c, 0.16),
        L = d.eaten.slice(-3),
        mats = [];
      const put = (r, c, o) => {
        const g = gm(c);
        mats.push(g);
        ghost(body(r), g, 2);
        S.cast.push({ r, o });
        return o;
      };
      L.forEach((k, j) => {
        const s = [-1.7, 1.8, 0.2][j],
          q0 = S.add(k, { scene: m, x: s, z: -20.2, y: -1.3, a: 0, ex: 60, ez: 0, ea: 0 }),
          c = S.cast.pop();
        put(c.r, C(W.P.water).lerp(C(INKCOL[k]), 0.6).getHex(), q0);
      });
      const me = put(new Squid(m, {}), 0x123f56, { x: 0, z: -20, y: -1.45, a: 0, st: 'free', t: 0, low: 0 });
      S.fn = (t) => {
        Object.assign(q, { x: 0, z: -20, y: -1.45 + 0.04 * sin(t * 1.2), a: 0.12 * sin(t * 0.5) });
        me.a = q.a;
        mats.forEach((g) => (g.uniforms.uT.value = t));
        const u = ease(t / 8);
        S.look(0, 0.75, lerp(-11.8, -10.6, u), 0, S.portrait() ? -0.75 : -0.35, -20);
        S.fit(0, 2.6, -20);
      };
    }
  },
  // ------------------------------------------------ the title: you, everything you have grown, everyone you let go
  title(S, i, d) {
    const { world: W, q } = S;
    S.clear();
    W.set('tide');
    noShadow(S.you(), false);
    // everyone you let go, each on a bit of sand of their own
    const at = d.spared.slice(0, 6).map((k, j) => {
      const pt = S.portrait(),
        x = pt ? [-3.2, 3.3, 0.6, -5, 5.2, -1.4][j] : [12.4, -1.3, 15, 1.4, 10, 17.4][j],
        z = -23 - (j % 3) * 1.6;
      S.add(k, { x, z, y: -0.35, a: 0.35 * sin(j * 4 + 1) - x * 0.05, ex: 60, ez: 0, ea: 0 });
      return [x, z];
    });
    S.prop((k) => {
      for (const [x, z] of at) k.add(cyl(0.9, 1, 18), W.P.floor, { p: [x, -0.8, z], s: [2.3, 0.42, 1.5] });
    });
    S.next = 3;
    let flip = 0,
      d0 = 0;
    const F = d.front;
    S.fn = (t) => {
      const c = t - S.next,
        pt = S.portrait(),
        [mx, my, , gh] = F ? F.gap : [0.72, 0.5, 0.5, 0.9],
        at = F && F.look;
      q.st = 'free';
      // on a phone held upright the menu has the bottom half and the name the top, so you stand between them
      let dist = pt ? clamp(2.85 / (0.65 * gh), 8.5, 24) : 6.6;
      dist = d0 = d0 ? damp(d0, dist, 6, 1 / 60) : dist;
      const high = 0.65 * dist,
        wide = high * S.aspect();
      // whatever word somebody is on, you are looking at it, and so is the sword
      const X = at ? (at[0] - mx) * wide : 0,
        Y = at ? (my - at[1]) * high : 0,
        turn = at ? clamp(Math.atan2(X, 2.4), -1.15, 1.15) : S.gaze() * 0.7;
      q.a = damp(q.a, turn, 7, 1 / 60);
      const l = Math.atan2(X, 1.7) - q.a;
      if (at)
        (q.frontAim = q.frontAim || V()).lerp(
          aimed.set(sin(l) * 0.9, clamp(Y * 0.34, -0.55, 0.9), max(0.25, cos(l))).normalize(),
          0.16,
        );
      else q.frontAim = null;
      if (c > 0 && c < 0.5) {
        swing(S, S.next, flip);
        if (S.once(S.next + 0.12)) {
          S.cutAir(q.a, 2.6, 0x7de3ff, flip ? -1 : 1);
          W.impact(0, 0, 0.55);
        }
      } else if (c >= 0.5) {
        flip = !flip;
        S.next = t + (flip ? 0.35 : 7 + 4 * abs(sin(t)));
      }
      const a = S.calm ? 0 : 0.25 * sin(t * 0.16);
      if (pt) S.look(sin(a) * 6, 2.0, dist, 0, 1.2 + (my - 0.5) * high, 0);
      else S.look(-0.15 - (mx - 0.5) * wide + sin(a) * 6, 1.45, dist, -(mx - 0.5) * wide, 1.75, 0);
    };
  },
};
const aimed = V();
