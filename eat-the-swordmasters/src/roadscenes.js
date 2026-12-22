// The staged parts of the coast: getting from one place to the next, being carried, and the end. Same machinery as scenes.js.
import * as THREE from 'three';
import { C, clamp, lerp, damp, TAU } from './gfx.js';
import { SCENES } from './scenes.js';
import { spun, box, cyl, orb, disc, poly, cone, hoop } from './kit.js';
import { HAT, PTS } from './rooms.js';
import { PAL } from './world.js';
const { sin, cos, PI, max, min, floor } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u));
const shadow = (r, on) => {
  for (const g of [r.g, r.w]) g.traverse((o) => o.material && o.material.stencilWrite && (o.visible = on));
};
const raft = (S) =>
  S.prop((k) => {
    for (let i = 0; i < 7; i++) k.add(cyl(1, 1, 8), i % 3 === 1 ? 0xff5a4a : 0xb8643e, { p: [-2, 0.02 * sin(i * 3), -1.08 + i * 0.36], s: [0.19, 4.0 + 0.2 * sin(i * 2), 0.19], r: [0, 0, -PI / 2] }); // prettier-ignore
    for (const x of [-1.3, 1.2]) k.add(box(), 0xfff1d8, { p: [x, 0.2, 0], s: [0.22, 0.1, 2.6], r: [0, 0.05 * x, 0] });
    k.add(cyl(0.7, 1, 7), 0x8a4a3a, { p: [0.6, 0, 0], s: [0.09, 3.9, 0.09] });
    // a sail, full of whatever there is
    for (const [r, col, y, h] of [
      [1.7, 0xfff1d8, 2.3, 2.1],
      [1.73, 0xff5a4a, 2.05, 0.34],
    ]) {
      // prettier-ignore
      const g = new THREE.CylinderGeometry(r * 0.94, r, h, 12, 1, true, PI / 2 - 0.72, 1.44),
        b = g.clone();
      b.setIndex([...g.index.array].reverse());
      b.attributes.normal.array.forEach((v, n, A) => (A[n] = -v));
      k.add(g, col, { p: [0.62 - r * 0.45, y, -r * 0.89], r: [0, -1.1, 0] });
      k.add(b, C(col).lerp(C(0x9a5a90), 0.3).getHex(), { p: [0.62 - r * 0.45, y, -r * 0.89 - 0.01], r: [0, -1.1, 0] });
    }
    k.add(orb(8, 6), 0xffc93d, { p: [0.6, 4.0, 0], s: 0.14 });
    k.add(spun('jar', PTS.jar, 10), 0x3b57b0, { p: [1.5, 0.15, -0.6], s: 0.7 });
  });
// it, a long way off, looking over the edge of the sea
const peeping = (S, k) => {
  const P = S.world.P,
    c = C(P.water).lerp(C(0x1fa7b8), 0.5).getHex(),
    g = S.prop((q) => {
      q.add(poly([[-9, 0], [-7, 3.4, -3, 5.2], [1, 7.2, 3.4, 5.6], [6, 4.6, 5.4, 3.6], [8, 2.2, 10, 0]]), c, { haze: -9 }); // prettier-ignore
      for (let i = 0; i < 9; i++) q.add(disc(16), 0xffffff, { p: [-5 + i * 1.1, 4.3 + 1.6 * sin(0.35 * i + 0.2), 0.05], s: 0.62 + 0.24 * sin(i * 2.6), haze: -9 }); // prettier-ignore
    }, true),
    e = S.prop((q) => {
      for (const s of [-1.9, 1.9]) {
        q.add(disc(22), P.out, { p: [s, 0, 0.08], s: 1.16, haze: -9 });
        q.add(disc(22), 0xe9ff4d, { p: [s, 0, 0.1], s: 1.0, haze: -9 });
        q.add(disc(14), P.out, { p: [s + 0.3, -0.1, 0.12], s: 0.45, haze: -9 });
        q.add(disc(8), 0xffffff, { p: [s + 0.45, 0.1, 0.14], s: 0.15, haze: -9 });
      }
    }, true);
  return (t, x) => {
    const y = -7.2 + (4.2 + k * 2.2) * ease((t - 0.3) / 1.1) + 0.25 * sin(t * 1.3);
    g.position.set(x, y, -33);
    e.position.set(x - 0.6, y + 2.9, -32.9);
    e.scale.y = t % 1.9 > 1.72 ? 0.12 : 1;
    g.scale.setScalar(0.8 + 0.25 * k);
  };
};
// ------------------------------------------------ from one place to the next. d: way, T, gap (how close it is behind you), first
SCENES.along = (S, i, d) => {
  if (S.kind === 'along') return 'keep';
  const { world: W, q } = S;
  S.clear();
  S.kind = 'along';
  const near = clamp(1 - (d.gap ?? 2) / 4, 0, 1),
    look = d.first ? () => {} : peeping(S, near),
    P = W.P;
  if (d.way === 'raft') {
    W.dry(false);
    shadow(S.you(), false);
    const r = raft(S);
    S.fn = (t) => {
      const pt = S.portrait(),
        x = -2.6 + t * (d.first ? 0.8 : 1.5),
        b = 0.12 * sin(t * 1.9);
      r.position.set(x, -0.5 + b, -9);
      r.rotation.set(0.05 * sin(t * 1.5), 0.12, 0.06 * sin(t * 1.9 + 1));
      q.x = x - 0.7;
      q.z = -8.8;
      q.y = -0.3 + b;
      q.a = 1.15 + (d.first ? 0 : -2.2 * ease((t - 0.9) / 0.4) * (1 - ease((t - 2.1) / 0.4)));
      look(t, x - 13);
      if (t % 0.22 < 0.017) S.fx.p(x - 2.1, -0.5, -8.4 + sin(t * 9) * 0.8, -1.5, 1.6, 0, 0xffffff, 0.13, 0.7, 5);
      S.look(x * 0.75 - 1.2, 1.7, 2.6 + (pt ? 6 : 0), x * 0.75 - 0.2, pt ? 0.6 : 1.7, -12);
      S.fit(x * 0.8 - 0.4, 3.4, -9);
    };
    return;
  }
  shadow(S.you(), true);
  const wet = d.way === 'sand';
  W.dry(false);
  // a strip to walk along: wet sand, or the top of a cliff
  S.prop((k) => {
    const f = wet ? C(P.floor).lerp(C(0xffe0a8), 0.6).getHex() : P.floor;
    for (let n = -9; n < 26; n++) {
      const z = 0.25 * sin(n * 1.7);
      k.add(box(), n % 2 && !wet ? C(f).lerp(C(P.line), 0.3).getHex() : f, { p: [n * 1.6, wet ? -0.42 : -0.3, z], s: [1.63, 0.6, 4.6 + 0.6 * sin(n * 2.3)] }); // prettier-ignore
      if (!wet) k.add(box(), P.edge, { p: [n * 1.6, -3.2, z - 0.1], s: [1.62, 5.4, 4.2 + 0.6 * sin(n * 2.3)] });
      if (n % 3 === 0) {
        if (wet)
          k.add(orb(7, 5), n % 2 ? 0xffffff : P.prop2, { p: [n * 1.6 + 0.4, -0.08, -1.4 + 0.6 * sin(n)], s: [0.2, 0.12, 0.16] });
        else
          k.add(cone(5), C(P.floor).lerp(C(P.sh), 0.4).getHex(), {
            p: [n * 1.6, 0, -1.9],
            s: [0.12, 0.8 + 0.3 * sin(n), 0.12],
            sway: 0.9,
          });
      }
      if (n % 5 === 2 && !wet) k.add(cyl(0.8, 1, 6), P.prop, { p: [n * 1.6, 0, 1.9], s: [0.09, 0.8, 0.09] });
    }
  });
  let last = -9;
  S.fn = (t) => {
    const pt = S.portrait(),
      x = -3 + t * 3.1;
    q.x = x;
    q.z = 0.3;
    q.st = 'free';
    q.a = PI / 2 - 0.25 - 2.3 * ease((t - 1.0) / 0.3) * (1 - ease((t - 1.8) / 0.3));
    look(t, x - 12);
    if (floor(t * 4) !== last) {
      last = floor(t * 4);
      S.play('step');
      if (wet) S.fx.burst(x, 0, 0.3, 3, 0, TAU, 1.6, 0xffffff, { up: 2.4, s: 0.08, T: 0.4 });
    }
    S.look(x - 0.4, wet ? 1.9 : 2.6, 9 + (pt ? 6 : 0), x + 0.2, pt ? 0.8 : wet ? 1.7 : 1.4, -4);
    S.fit(x, 2.6, 0.3);
  };
};
// ------------------------------------------------ it has got you
SCENES.carried = (S, i) => {
  if (S.kind === 'carried') return 'keep';
  const { world: W, q } = S;
  S.clear();
  S.kind = 'carried';
  W.dry(false);
  W.hush(0x3f3aa0, 0.9, 0xfff4dc);
  W.sun.position.set(9, 12, -60);
  W.sun.scale.setScalar(4.5);
  const r = S.add('rest', { x: 0, z: -9, y: -1.4, a: -0.7, d: {} });
  S.fn = (t) => {
    const pt = S.portrait(),
      b = 0.2 * sin(t * 1.5);
    r.x = 1.5 - t * 0.22;
    r.y = -1.35 + b;
    r.a = -0.75 + 0.1 * sin(t * 0.6);
    // tucked up in the crook of it
    q.x = r.x - 0.15;
    q.z = -9.0;
    q.y = 2.15 + b * 1.3 + 0.05 * sin(t * 1.5);
    q.a = -0.4;
    q.low = 0.5;
    q.st = 'dead';
    q.t = 0;
    if (t % 0.3 < 0.017) S.fx.p(r.x + 2.4, -0.6, -8, 1.2, 1.6, 0, 0xffffff, 0.14, 0.9, 4);
    S.look(-0.6, 2.3, 2.2 + (pt ? 6.5 : 0), r.x * 0.6 + 0.3, pt ? 0.9 : 2.0, -10);
    S.fit(r.x * 0.7, 3.8, -9);
  };
};
// ------------------------------------------------ there, and back. d: went, spared
SCENES.andback = (S, i, d) => {
  const { world: W, q } = S;
  S.clear();
  if (W.water) W.water.visible = true;
  shadow(S.you(), true);
  const pt = S.portrait();
  if (i === 0 && d.went) {
    // it closes over your head
    W.set('open1', 0);
    W.dry(false);
    W.hush(0x1a4a90, 1, 0x3f7fd0);
    W.sun.position.set(2, 15, -60);
    W.sun.scale.setScalar(8);
    S.world.far.visible = false;
    S.world.water.visible = false;
    shadow(S.you(), false);
    const f = [];
    for (let j = 0; j < 16; j++) f.push(S.prop((k) => k.add(j % 4 ? disc(12) : hoop(0.12, TAU, 18), j % 3 ? 0x6fb4f0 : 0xd8f4ff, { haze: -9 }), true)); // prettier-ignore
    const e = S.prop((k) => {
      for (const s of [-1, 1]) {
        k.add(disc(40), 0x0f2f68, { p: [s * 6.2, 0, 0], s: 3.1, haze: -9 });
        k.add(disc(40), 0xe9ff4d, { p: [s * 6.2, 0, 0.02], s: 2.8, haze: -9 });
        k.add(disc(24), 0x0d1840, { p: [s * 5.7, -0.4, 0.04], s: 1.2, haze: -9 });
        k.add(disc(12), 0xffffff, { p: [s * 5.7 + 0.4, 0.2, 0.06], s: 0.36, haze: -9 });
      }
    }, true);
    S.fn = (t) => {
      q.x = 0;
      q.z = -6;
      q.y = 1.8 - 1.0 * ease(t / 4) + 0.12 * sin(t * 1.2);
      q.a = 0.25 * sin(t * 0.5);
      q.st = 'free';
      e.position.set(0, 4.8 + 0.2 * sin(t * 0.8), -30);
      e.scale.y = t % 3.4 > 3.24 ? 0.08 : ease((t - 0.5) / 0.8);
      f.forEach((m, j) => {
        const u = (t * (0.12 + 0.03 * (j % 3)) + j * 0.37) % 1;
        m.position.set(sin(j * 2.4) * 7, -3 + u * 12, -10 - (j % 4) * 2);
        m.scale.setScalar(0.1 + 0.05 * (j % 4));
      });
      S.look(-0.3, 1.8, 3.4 + (pt ? 6 : 0), 0, pt ? 1.6 : 2.0, -10);
      S.fit(0, 3, -6);
    };
  } else if ((i === 1 && d.went) || (i === 2 && !d.went) || i === 3 || (i === 0 && !d.went) || (i === 2 && d.went)) {
    // the two of you, and how far away it is
    W.set(i === 3 ? 'open3' : 'open1', 0);
    const night = i === 1;
    if (night) {
      W.hush(0x3f3aa0, 0.9, 0xfff4dc);
      W.sun.position.set(8, 12, -60);
      W.sun.scale.setScalar(4.5);
    }
    const r = S.add('rest', { x: 2.4, z: -4, a: -0.5, d: {}, t: 2 });
    S.fn = (t, dt) => {
      let z = -4.5,
        x = 2.4;
      q.x = -2.2;
      q.z = 0.6;
      q.st = 'free';
      q.a = 1.9;
      if (night) {
        // you stay until morning
        q.x = -0.55;
        q.z = -2.6;
        q.low = 0.42;
        q.a = 0.55 + 0.06 * sin(t);
        r.a = -0.35;
        r.st = 'kneel';
      } else if (i === 0) {
        // it goes
        const u = ease((t - 1.0) / 4.6);
        z = lerp(-5, -52, u);
        x = lerp(2.4, 7, u);
        r.a = lerp(-0.5, PI + 0.1, ease((t - 0.7) / 0.5)) - PI * 0.9 * ease((t - 3.4) / 0.4) * (1 - ease((t - 4.2) / 0.4));
        q.a = PI - 0.4;
        r.y = -0.6 * u;
      } else if (i === 2 && !d.went) {
        // and it comes back, rather fast
        const u = ease((t - 0.4) / 1.7);
        z = lerp(-50, -4.4, u);
        x = lerp(6, 2.2, u);
        r.a = -0.4;
        q.a = PI - 0.4;
        if (u > 0.05 && u < 0.98) for (let n = 0; n < 2; n++) S.fx.p(x + 2.6 * sin(t * 40 + n * 3), -0.3, z + 1.6, (Math.random() - 0.5) * 4, 5, 2, 0xffffff, 0.24, 0.8, 8); // prettier-ignore
        if (S.once(2.05)) {
          S.play('boom');
          W.impact(2.2, -4.4, 1.2);
          S.fx.burst(2.2, 0.2, -2.8, 44, 0, TAU, 5, 0xffffff, { up: 9, s: 0.18, T: 1 });
        }
      } else if (i === 2) {
        // you come out again. It had not known
        const u = ease((t - 0.5) / 1.8);
        q.x = lerp(1.6, -2.4, u);
        q.z = lerp(-3.4, 1.0, u);
        q.y = lerp(-1.7, 0, ease((t - 0.5) / 0.9));
        q.a = lerp(-0.7, 2.1, ease((t - 2.2) / 0.4));
        z = -5.4;
        if (S.once(0.7)) (S.play('burst'), S.fx.burst(1.4, 0.1, -3, 26, 0, TAU, 3, 0xffffff, { up: 7, s: 0.14, T: 0.8 }));
      } else {
        // there. And back
        const u = t * 1.05,
          w = sin(u);
        z = -9 + 5.4 * w;
        x = 2.4 + 1.4 * (1 - w) * 0.5;
        r.a = -0.4;
        q.a = 1.8 + 0.35 * w;
        const c = u % (PI * 2);
        if (c > 1.2 && c < 1.7) {
          // you point. It is how you teach anybody anything
          q.st = 'atk';
          q.t = c - 1.2;
          q.combo = 0;
          q.c = { pre: 0.12, act: 0.1, a: 1.6, r: 2.6 };
        }
      }
      r.x = i === 0 || i === 2 ? x : damp(r.x, x, 8, dt || 0.016);
      r.z = z;
      const wide = i === 0 || i === 2 ? 0 : 0.6;
      S.look(-1.2 + 0.06 * t, 2.2, 8.6 + wide + (pt ? 7 : 0), 0.5, pt ? 0.8 : 1.9, -5);
      S.fit(0.2, 4.0, -2.5);
    };
  } else if (i === 1) {
    // what is down there when it is not
    W.set('bank', 0);
    W.dry(false);
    W.water.visible = false;
    W.hush(0xffd9b0, 0.8, 0xff5a3c);
    S.prop((k) => {
      const sand = 0xe8c898,
        dark = 0xb98a6a;
      k.add(poly([[-60, -8], [60, -8], [60, 0], [20, 0.5, 0, 0.1], [-20, -0.3, -60, 0.3]]), sand, { p: [0, -0.7, -26], haze: -9 }); // prettier-ignore
      k.add(box(), sand, { p: [0, -0.55, -8], s: [90, 0.3, 44] });
      for (let n = 0; n < 12; n++) k.add(box(), dark, { p: [sin(n * 3) * 9, -0.39, -20 + n * 2.1], s: [9 + 4 * sin(n), 0.02, 0.09], r: [0, 0.06 * sin(n * 2), 0] }); // prettier-ignore
      // a kettle
      k.add(spun('ket', [[0, 0], [0.5, 0.02], [0.62, 0.32], [0.42, 0.72], [0.14, 0.8], [0.16, 0.9], [0, 0.94]], 16), 0x3b57b0, { p: [2.5, -0.4, -2.2], s: 1.15, r: [0, 0, 0.2] }); // prettier-ignore
      k.add(hoop(0.12, PI, 14), 0x1d2a6b, { p: [2.4, 0.35, -2.2], s: 0.44, r: [0, 0, 0.2] });
      // a gate, still shut
      for (const e of [-1, 1]) k.add(cyl(1, 1, 7), 0x5a3f6a, { p: [-4.6 + e * 1.5, -0.5, -8], s: [0.16, 2.7, 0.16] });
      for (let n = 0; n < 7; n++) k.add(box(), 0xfff1dc, { p: [-5.75 + n * 0.385, 0.75 + 0.14 * sin(n * 0.52), -8], s: [0.2, 1.8, 0.1] }); // prettier-ignore
      // a hat, a chair, somebody's umbrella
      k.add(spun('hat', HAT, 14), 0xffe6b0, { p: [5.6, -0.3, -5.5], s: 0.85, r: [0.2, 0, -0.35] });
      k.add(cone(8), 0xff5a4a, { p: [7.6, -0.1, -9], s: [1.0, 0.8, 1.0], r: [0, 0, 2.2] });
      // all of your footprints, in order
      for (let n = 0; n < 30; n++) {
        const u = n / 29,
          x = -1.6 + 3.4 * sin(u * 5) * u,
          z = 1.5 - u * 22;
        for (const e of [-1, 1]) k.add(orb(8, 4), dark, { p: [x + e * (0.34 + 0.05 * (n % 3)), -0.4, z + 0.25 * (n % 2)], s: [0.13, 0.02, 0.17] }); // prettier-ignore
      }
    });
    S.fn = (t) => {
      q.x = -1.7;
      q.z = 2.2;
      q.y = -0.38;
      q.a = PI - 0.25 + 0.5 * sin(t * 0.5);
      q.st = 'free';
      S.look(-0.8 + 0.1 * t, 2.7, 9.4 + (pt ? 6 : 0), 0.8, pt ? 0.4 : 0.9, -6);
      S.fit(0.3, 4.2, -1);
    };
  } else {
    // the shore. It comes in, and wipes its feet
    W.set('tide');
    W.hush(0xffc79a, 0.75, 0xff5a3c);
    W.sun.position.set(-9, 5, -60);
    W.sun.scale.setScalar(11);
    const L = d.spared.slice(0, 4);
    L.forEach(
      (k, j) =>
      S.add(k, { x: -6.4 + j * 2.5 + (j > 1 ? 0 : 0), z: -3.6 - (j % 2) * 1.0, a: 1.0 + 0.2 * sin(j * 4), st: ['puppet', 'lamp', 'horse', 'moth'].includes(k) ? 'idle' : 'kneel', t: 2, ex: 60, ez: 0, ea: 0, d: {} }), // prettier-ignore
    );
    const r = S.add('rest', { x: 7, z: -5, a: -0.9, d: {} });
    S.prop((k) => {
      k.add(box(), 0xff5a4a, { p: [3.6, 0.02, -1.6], s: [1.9, 0.05, 1.0], r: [0, -0.5, 0] });
      k.add(box(), 0xfff1dc, { p: [3.6, 0.045, -1.6], s: [1.5, 0.02, 0.64], r: [0, -0.5, 0] });
    });
    S.fn = (t) => {
      const u = ease((t - 0.4) / 2.2) * (1 - 0.35 * ease((t - 5) / 2.5));
      r.x = lerp(16, 6.0, u);
      r.z = -4.6;
      r.y = -0.3 + 0.1 * sin(t * 1.4) + (t > 2.6 && t < 4.4 ? 0.12 * Math.abs(sin(t * 7)) : 0);
      if (t > 2.6 && t < 4.4 && t % 0.45 < 0.017) (S.play('step'), S.fx.burst(3.8, 0.1, -1.8, 5, 0, TAU, 2, 0xffffff, { up: 3, s: 0.1, T: 0.5 })); // prettier-ignore
      q.x = 0.6;
      q.z = 1.0;
      q.a = 1.2;
      q.st = 'free';
      const far = max(0, L.length - 2) * 0.9;
      S.look(-0.2, 2.2, 9.6 + far + (pt ? 9 : 0), 0.4, pt ? 0.6 : 1.8, -4);
      S.fit(0.2, 6.4, -3);
    };
  }
};
void THREE;
void PAL;
void min;
