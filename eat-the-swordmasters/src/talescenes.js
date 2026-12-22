// The staged parts of the story: one picture for each line of a page (taletalk.js PAGES). Same machinery as scenes.js.
// d.pics: which picture goes with which line. Two lines in a row with the same picture keep it going.
import * as THREE from 'three';
import { C, clamp, lerp, TAU } from './gfx.js';
import { SCENES } from './scenes.js';
import { spun, box, cyl, orb, disc, cone, poly, hoop } from './kit.js';
import { HAT } from './rooms.js';
import { PAL } from './world.js';
import { FLOORS } from './data.js';
import { decal, wide, wrap } from './talepen.js';
import { INKCOL } from './rigs.js';
const { sin, cos, PI, max, min, abs, floor } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u)),
  INK = 0x1b0d2b,
  RED = 0xff3b2f;
const shade = (r, on) => {
  for (const g of [r.g, r.w]) g.traverse((o) => o.material && o.material.stencilWrite && (o.visible = on));
};
const MB = [[0, 0], [0.18, 0.02], [0.32, 0.2], [0.34, 0.26], [0.28, 0.24], [0, 0.1]]; // prettier-ignore
// things that turn up more than once
// wooden ones, on two feet, with a red strap. Low down they still have to look like something you put on
const sandal = (k, x, z, a, o = {}) => {
  const y = o.y || 0,
    c = o.c ?? 0xc98a52,
    at = (u, v) => [x + u * cos(a) + v * sin(a), z - u * sin(a) + v * cos(a)];
  for (const e of [-1, 1]) {
    const [X, Z] = at(e * 0.21, e * 0.05);
    k.add(box(), c, { p: [X, y + 0.19, Z], s: [0.27, 0.07, 0.66], r: [0, a, 0] });
    for (const f of [-0.17, 0.15]) {
      const [U, W] = at(e * 0.21, e * 0.05 + f);
      k.add(box(), 0x8a4a3a, { p: [U, y + 0.08, W], s: [0.25, 0.16, 0.08], r: [0, a, 0] });
    }
    const [U, W] = at(e * 0.21, e * 0.05 - 0.05);
    k.add(hoop(0.2, PI, 10), RED, { p: [U, y + 0.21, W], s: [0.125, 0.13, 0.2], r: [0, a, 0] });
  }
};
const hat = (k, x, y, z, band = RED, s = 0.95, r = [0, 0, 0]) => {
  k.add(spun('hat', HAT, 10), 0xffe6b0, { p: [x, y, z], s, r });
  k.add(cyl(0.78, 1, 12), band, { p: [x, y + 0.27 * s, z], s: [0.7 * s, 0.15 * s, 0.7 * s], r });
};
const CAPS = new THREE.CapsuleGeometry(0.5, 1, 5, 12).rotateZ(PI / 2);
// folded in three, with one end hanging over
const scarf = (k, x, y, z, s = 1) => {
  for (let i = 0; i < 3; i++) k.add(CAPS, i % 2 ? 0xe22c28 : RED, { p: [x + (i - 1) * 0.03 * s, y + (0.09 + i * 0.13) * s, z - i * 0.02 * s], s: [0.56 * s, 0.16 * s, (0.66 - i * 0.05) * s], r: [0, 0.06 * (i - 1), 0] });
  for (let i = 0; i < 5; i++) k.add(CAPS, i === 3 ? 0xffd0b0 : RED, { p: [x + 0.22 * s, y + (0.36 - i * 0.12 - i * i * 0.01) * s, z + (0.3 + 0.05 * i) * s], s: [0.2 * s, 0.13 * s, 0.1 * s], r: [0.35, 0, 0] });
  for (let i = 0; i < 4; i++) k.add(box(), RED, { p: [x + (0.1 + i * 0.08) * s, y - 0.32 * s, z + 0.55 * s], s: [0.03 * s, 0.16 * s, 0.03 * s] });
}; // prettier-ignore
const flight = (k, x, z, n, w = 5.2) => {
  const P = PAL.tide;
  for (let i = 1; i < n; i++)
    k.add(box(), i % 2 ? P.floor : 0xff6f4e, { p: [x, -0.1 + i * 0.5, z - i], s: [w - i * 0.04, 0.5, 1.1] });
};
const word = (S, text, x, z, u, o = {}) => {
  const P = PAL.tide,
    m = decal(text.split('|'), u, { dark: '#' + C(P.edge).lerp(C(P.line), 0.35).getHexString(), light: '#fff8e4', ...o });
  m.position.set(x, 0.03, z);
  S.g.add(m);
  return m;
};
// everybody who lives there, in a half circle round something
const ring = (S, L, r, z0, from = 1.0) =>
  L.map((k, j) => {
    const a = L.length > 1 ? lerp(-from, from, j / (L.length - 1)) : 0,
      big = { abbot: 1, cook: 0.8, toad: 1, house: 2, horse: 0.6 }[k] || 0;
    return S.add(k, { x: sin(a) * (r + big * 0.4) * 1.35, z: z0 - cos(a) * (r + big * 0.5), a: a > 0 ? a + PI + 0.35 : a + PI - 0.35, ex: 60, ez: 0, ea: 0 }); // prettier-ignore
  });
// the edge of the sea, wherever it has got to
const surf = (S) => {
  const flat = (w, h, n, col) => new THREE.Mesh(new THREE.PlaneGeometry(w, h, n, 1), new THREE.MeshBasicMaterial({ color: C(col), toneMapped: false })),
    sea = flat(60, 24, 90, PAL.tide.water),
    line = flat(60, 0.12, 90, PAL.tide.wave),
    lip = flat(60, 0.42, 90, 0xf2fffa);
  [sea, lip, line].forEach((m, i) => {
    m.rotation.x = -PI / 2;
    m.position.y = 0.045 + i * 0.008;
    m.userData.y = m.geometry.attributes.position.array.slice();
    S.g.add(m);
  });
  const wave = (m, t, z, all) => {
    const g = m.geometry.attributes.position,
      Y = m.userData.y;
    for (let i = 0; i < g.count; i++)
      if (all || Y[i * 3 + 1] > 0) g.setY(i, Y[i * 3 + 1] + 0.26 * sin(Y[i * 3] * 0.7 + t) + 0.13 * sin(Y[i * 3] * 1.9 - t * 1.3));
    g.needsUpdate = true;
    m.position.z = z;
  };
  return (t, z) => {
    wave(sea, t, z + 12);
    wave(lip, t, z, 1);
    wave(line, t + 0.5, z + 0.75, 1);
  };
}; // prettier-ignore
const PICS = {
  // morning, one arm out, a stick in it
  wake(S) {
    const { world: W, q } = S;
    W.set('tide');
    W.hush(0xffd9b8, 0.7, 0xff7a4a);
    W.sun.position.set(-7, 3.2, -60);
    S.prop((k) => {
      k.add(cyl(1, 0.8, 6), 0x9a5a3e, { p: [1.72, 0.07, 1.25], s: [0.06, 1.5, 0.06], r: [PI / 2 - 0.05, 0, -0.9] });
      if (S.d.ch !== 'after') sandal(k, 3.1, -0.5, 0.35);
    });
    const u0 = S.you().sword;
    S.fn = (t) => {
      const pt = S.portrait(),
        up = ease((t - 2.6) / 0.8);
      u0.visible = false;
      Object.assign(q, { x: -0.5, z: 0.6, y: 0, a: lerp(1.25, 0.75, up), low: lerp(1.5, 0.35, up) + 0.05 * sin(t * 2.1), st: 'free' });
      if (S.once(2.7)) S.you().kick(3);
      S.look(0.7 - 0.05 * t, 1.5, 6.4 + (pt ? 4 : 0), 0.7, pt ? 0.3 : 1.1, 0);
      S.fit(0.6, 2.4, 0.6);
    };
  },
  // the writing itself, as big as it will go. read:LINE|LINE. Nothing at all is also something it can say
  read(S, text) {
    const { world: W, q } = S,
      tall = S.portrait(),
      T = text ? text.split('|') : [],
      n = Math.max(3, ...T.map((l) => l.length)),
      // on a tall screen it is broken wherever that lets it be biggest, between the arm and the words
      [u, L] = tall
        ? [8, 9, 10, 11, 12, 14, 16]
            .map((k) => wrap(T, k))
            .map((L) => [min(0.8, 3.5 / Math.max(1, ...L.map(wide)), 5.2 / (L.length * 1.9 || 1)), L])
            .reduce((a, b) => (b[0] > a[0] ? b : a))
        : [min(0.95, 6.4 / (n * 0.72), 2.6 / (T.length * 1.5 || 1)), T];
    W.set('tide');
    shade(S.you(), true);
    if (text) word(S, L.join('|'), tall ? 0 : 0.2, 0.1 + (L.length === 1 ? 0.3 : 0), u, { tall: 1.25 });
    S.prop((k) => {
      k.add(cyl(1, 0.8, 6), 0x9a5a3e, { p: [text ? 3.5 : 0.8, 0.06, text ? 1.5 : 0.4], s: [0.05, 1.4, 0.05], r: [PI / 2, 0, 0.6] });
    });
    S.fn = (t) => {
      const pt = tall,
        h = 6.4 - 0.25 * ease(t / 5) + (pt ? 5.4 : 0);
      Object.assign(q, { x: text ? -2.3 : -1.2, z: text ? -2.3 - L.length * 0.2 : -0.9, a: 0.55 + 0.05 * sin(t), low: 0.25, st: 'free' });
      S.look(0.1, h, 5.4, 0.1, 0, text ? -0.35 : -0.2);
      S.tp.x = 0.1;
    };
  },
  // your own hand, and what the sea thinks of it
  yours(S) {
    const { world: W, q } = S;
    W.set('tide');
    word(S, 'HELLO', S.portrait() ? 0.15 : 0.3, 0.3, S.portrait() ? 0.9 : 1.05, { yours: true, tall: 1.3 });
    const st = S.prop((k) => k.add(cyl(1, 0.8, 6), 0x9a5a3e, { s: [0.06, 1.7, 0.06] }));
    const wash = surf(S);
    S.fn = (t) => {
      const pt = S.portrait(),
        u = t % 7;
      Object.assign(q, { x: -2.5, z: -1.5, a: 0.8 + 0.12 * sin(t * 1.3), low: 0.1 + 0.1 * abs(sin(t * 2)), st: 'free' });
      st.position.set(-1.6, 0.1, -1.1);
      st.rotation.set(0.5, 0, -0.5 + 0.1 * sin(t * 3));
      // it comes up as far as the last letter, and goes away
      wash(t, 4.6 - 2.5 * ease(u / 2) * (1 - ease((u - 3.2) / 2.4)));
      S.look(0.1, 6.3 + (pt ? 5 : 0), 5.8, 0.1, 0, -0.2);
    };
  },
  // looking up. All of it, and how far that is
  stairs(S) {
    const { world: W, q } = S;
    W.set('tide');
    W.far.visible = false;
    W.sun.position.set(-20, 15, -60);
    S.prop((k) => {
      let y = -1.4,
        w = 11.5;
      FLOORS.slice(0, 5).forEach((f, j) => {
        const P = PAL[f.id] || PAL.stair,
          o = j % 2 ? 1.1 : -1.1,
          z = -49 + j * 0.1;
        k.add(poly([[-w, 0], [w, 0], [w * 0.87, 4.6], [-w * 0.87, 4.6]]), C(P.water).lerp(C(P.fog), 0.25).getHex(), { p: [o, y, z], haze: -9 }); // prettier-ignore
        k.add(poly([[-w * 0.92, 4], [w * 0.92, 4], [w * 0.87, 4.6], [-w * 0.87, 4.6]]), P.floor, { p: [o, y, z + 0.05], haze: -9 }); // prettier-ignore
        for (let n = 0; n < 9; n++)
          k.add(poly([[0, 0], [w * 0.13, 0], [w * 0.13, 0.52], [0, 0.52]]), P.floor, { p: [o + (j % 2 ? 1 : -1) * (w * 0.56 - n * w * 0.125), y + n * 0.46, z + 0.08], haze: -9 }); // prettier-ignore
        // somebody has a light on, on every floor
        for (const s of [-0.5, 0.32]) k.add(disc(12), j === 4 ? RED : 0xffe07a, { p: [o + w * s * (j % 2 ? -1 : 1), y + 2.7, z + 0.07], s: 0.34, haze: -9 });
        y += 4.6;
        w -= 2;
      });
      k.add(poly([[-0.8, 0], [0.8, 0], [0.8, 1.1], [0.4, 1.1], [0.4, 3.2], [-0.8, 3.5]]), INK, { p: [0.2, y, -48], haze: -9 }); // prettier-ignore
    }, true);
    S.prop((k) => sandal(k, 0.9, 0.9, PI + 0.1));
    S.fn = (t) => {
      const u = ease(t / 6),
        pt = S.portrait();
      Object.assign(q, { x: -2.3, z: 1.4, a: PI - 0.5, low: 0, st: 'free' });
      S.look(pt ? -1.1 : -0.9, 1.0 + 0.5 * u, 8.8 + (pt ? 6.5 : 0), 0.2, 3.0 + (pt ? -1.4 : 0) + 3.4 * u, -10);
    };
  },
  // the chair, from the front, with whoever has been in it all this time
  chair(S) {
    const { world: W, q } = S;
    W.set('stair', 0, 'first');
    shade(S.you(), true);
    S.fn = (t) => {
      const pt = S.portrait(),
        u = ease(t / 7);
      Object.assign(q, { x: -2.4, z: 3.4, a: PI - 0.2, low: 0.1, st: 'free' });
      W.sun.position.set(0, 14.5, -60);
      S.look(-0.8 + 0.4 * u, 1.3, lerp(8.8, 7.6, u) + (pt ? 6 : 0), 0, pt ? 3.0 : 4.0, -17);
      S.fit(0, 3, 0);
    };
  },
  // nine hats round a table, and one of them is listening
  nine(S) {
    const { world: W, q } = S;
    W.set('under', 1);
    W.hush(0x2a1b66, 0.5, 0xffd9a0);
    S.prop((k) => {
      k.add(cyl(1, 1, 34), 0xa8506a, { p: [0, 0.66, -0.5], s: [2.7, 0.16, 1.5] });
      k.add(cyl(0.7, 1, 12), 0x5a2a4a, { p: [0, 0, -0.5], s: [0.5, 0.7, 0.4] });
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + 0.35;
        k.add(spun('mbowl', MB, 12), RED, { p: [sin(a) * 2.15, 0.83, cos(a) * 1.12 - 0.5], s: 0.8 });
      }
      k.add(cyl(0.6, 1, 8), 0x2a1330, { p: [0, 0.8, -0.5], s: [0.2, 0.16, 0.2] }).add(orb(12, 9), 0xffd23d, { p: [0, 1.14, -0.5], s: 0.26, glow: 1 }).add(cone(9), RED, { p: [0, 1.34, -0.5], s: [0.34, 0.24, 0.34] });
    }); // prettier-ignore
    let one;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.35,
        her = i === 4,
        o = S.add(her ? 'whistle' : 'guest', { x: sin(a) * 3.7, z: cos(a) * 2.45 - 0.5, a: a + PI, st: her ? 'idle' : 'kneel', t: 2 + i, d: {} });
      if (her) one = o;
      const r = S.cast[S.cast.length - 1].r;
      if (r.sword) r.sword.visible = false;
    }
    const a0 = one.a;
    S.fn = (t) => {
      const pt = S.portrait();
      q.z = 40;
      // she looks up, and round, at nothing
      one.a = a0 + 1.0 * ease((t - 1.6) / 0.5);
      one.y = 0.12 * ease((t - 1.6) / 0.4);
      if (S.once(1.7)) S.play('string', { n: 2 });
      S.look(-0.4 + 0.06 * t, pt ? 9 : 4.0, 9.2, 0, pt ? -1.6 : 0.85, -0.9);
      S.fit(0, 4.0, pt ? -4 : -0.6);
    };
  },
  // the sea has moved up a yard
  tide(S) {
    const { world: W, q } = S;
    W.set('tide');
    W.hush(0x8a7be0, 0.6, 0xfff1d0);
    W.sun.position.set(9, 7, -60);
    const wash = surf(S);
    S.prop((k) => {
      sandal(k, 2.3, -0.9, 0.5);
      k.add(cyl(1, 0.8, 6), 0x9a5a3e, { p: [-3.2, 0, -0.6], s: [0.07, 1.7, 0.07], r: [0.05, 0, 0.12] });
    });
    S.fn = (t) => {
      const pt = S.portrait(),
        z = 3.6 - 1.7 * ease(t / 7) + 0.18 * sin(t * 1.1);
      wash(t, z);
      Object.assign(q, { x: -0.6, z: 0.1, a: 0.1 + 0.25 * sin(t * 0.5), low: 0.12, st: 'free' });
      S.look(0.6 - 0.05 * t, 2.7, 9.2 + (pt ? 4 : 0), 0.4, pt ? 0 : 0.9, 0);
      S.fit(0.2, 2.8, 0.5);
    };
  },
  // home, with your arms full
  home(S) {
    const { world: W, q } = S;
    W.set('tide');
    W.hush(0xffb48a, 0.6, 0xff5a3c);
    W.sun.position.set(5, 4, -60);
    S.prop((k) => {
      // a raft, and everything that was on it
      for (let i = 0; i < 6; i++) k.add(cyl(1, 1, 7), i % 2 ? 0xb8643e : 0x9a5033, { p: [2.1 + i * 0.36, 0.16, 1.5], s: [0.17, 3.6, 0.17], r: [-PI / 2, 0, 0.05 * sin(i * 4)] });
      for (const z of [0.6, -1.2]) k.add(box(), 0xffe6b0, { p: [3.0, 0.36, z], s: [2.3, 0.07, 0.12] });
      // a chair
      k.add(box(), RED, { p: [1.5, 0.52, -1.0], s: [0.72, 0.1, 0.66], r: [0, 0.4, 0] }).add(box(), RED, { p: [1.36, 0.98, -1.3], s: [0.72, 0.9, 0.09], r: [0, 0.4, 0] });
      for (const [a, b] of [[-0.28, -0.24], [0.28, -0.24], [-0.28, 0.24], [0.28, 0.24]]) k.add(cyl(1, 1, 6), 0x8f1230, { p: [1.5 + a * 0.92 + b * 0.39, 0, -1.0 - a * 0.39 + b * 0.92], s: [0.05, 0.5, 0.05] });
      // a kettle, on a trunk
      k.add(box(), 0x3b57b0, { p: [0.35, 0.3, 0.2], s: [1.1, 0.6, 0.7], r: [0, -0.2, 0] }).add(box(), 0xffc93d, { p: [0.35, 0.44, 0.22], s: [1.14, 0.07, 0.74], r: [0, -0.2, 0] });
      k.add(orb(12, 9), 0x23c7c0, { p: [0.3, 0.86, 0.15], s: [0.3, 0.26, 0.3] }).add(cone(6), 0x23c7c0, { p: [0.55, 0.84, 0.17], s: [0.07, 0.34, 0.07], r: [0, 0, -0.9] }).add(hoop(0.12, PI, 12), INK, { p: [0.3, 1.02, 0.15], s: [0.2, 0.22, 0.2] });
      // a lamp, a boot, an umbrella
      k.add(cyl(0.7, 1, 10), INK, { p: [2.6, 0.38, -0.3], s: [0.2, 0.14, 0.2] }).add(orb(10, 8), 0xffd23d, { p: [2.6, 0.74, -0.3], s: 0.24, glow: 1 }).add(cone(8), RED, { p: [2.6, 0.92, -0.3], s: [0.3, 0.22, 0.3] });
      k.add(cyl(1, 1, 9), 0xff7fb4, { p: [-0.35, 0.05, 1.35], s: [0.15, 0.5, 0.15] }).add(orb(9, 7), 0xff7fb4, { p: [-0.28, 0.11, 1.52], s: [0.16, 0.12, 0.27] });
      k.add(cone(8), 0xfff1d8, { p: [3.9, 0.5, -0.4], s: [0.3, 1.5, 0.3], r: [0, 0, 0.5] }).add(cyl(1, 1, 6), INK, { p: [3.95, 0.3, -0.4], s: [0.04, 0.5, 0.04], r: [0, 0, 0.5] });
    }); // prettier-ignore
    S.fn = (t) => {
      const pt = S.portrait();
      Object.assign(q, { x: -1.6, z: 0.4, a: 1.2 + 0.2 * sin(t * 0.9), low: 0.15 + 0.12 * abs(sin(t * 1.4)), st: 'free' });
      S.look(0.4 + 0.05 * t, 2.0, 8.0 + (pt ? 5 : 0), 0.6, pt ? 0.2 : 1.0, -0.4);
      S.fit(0.8, 3.2, 0);
    };
  },
  // one of them has been round your neck this whole time
  scarf(S) {
    const { world: W, q } = S;
    W.set('tide');
    W.hush(0xffb48a, 0.75, 0xff5a3c);
    W.sun.position.set(3, 5, -60);
    W.sun.scale.setScalar(12);
    S.prop((k) => {
      k.add(orb(14, 9), 0xf7a59b, { p: [1.2, 0.02, 0.75], s: [0.92, 0.42, 0.68] });
      k.add(orb(10, 7), 0x0f6d6d, { p: [2.15, 0, 0.35], s: [0.4, 0.26, 0.36] });
      scarf(k, 1.2, 0.41, 0.8, 0.88);
    });
    S.fn = (t) => {
      const pt = S.portrait(),
        u = ease((t - 0.8) / 0.8);
      Object.assign(q, { x: -0.95, z: 0.2, a: 0.95 + 0.25 * u, low: 0.42 * u, st: 'free' });
      S.look(0.25 + 0.04 * t, 1.6, 5.9 + (pt ? 3.4 : 0), 0.3, pt ? 0.2 : 0.8, 0);
      S.fit(0.2, 2.0, 0.6);
    };
  },
  // two hats on the bottom step
  stephat(S) {
    const { world: W, q } = S;
    W.set('tide');
    W.hush(0xd9c8ff, 0.7, 0xfff4dc);
    W.sun.position.set(-8, 6, -60);
    S.prop((k) => {
      flight(k, 1.3, -1.6, 14);
    });
    const her = S.add('her', { x: 0.35, z: -2.3, a: 0.3, y: 0.42, st: 'idle', t: 2, d: {} }),
      two = S.add('whistle', { x: 2.35, z: -2.35, a: -0.35, y: 0.42, st: 'idle', t: 3, d: {} });
    S.fn = (t) => {
      const pt = S.portrait();
      her.a = 0.3 + 0.5 * ease((t - 1.2) / 0.5) - 0.9 * ease((t - 3.4) / 0.6);
      two.a = -0.35 - 0.5 * ease((t - 1.8) / 0.5);
      Object.assign(q, { x: -2.3, z: 0.2, a: 2.2, low: 0.3, st: 'free' });
      S.look(0.1 + 0.04 * t, 1.8, 7.2 + (pt ? 4.4 : 0), 0.5, pt ? 0.7 : 1.5, -2);
      S.fit(0.4, 2.9, -1);
    };
  },
  // practising, with nobody behind you
  alone(S) {
    const { world: W, q } = S;
    W.set('tide');
    W.hush(0x9db4c8, 0.8, 0xe6eef2);
    W.sun.position.set(6, 9, -60);
    S.prop((k) => {
      k.add(cyl(0.8, 1, 6), 0x9a5a3e, { p: [2.2, 0, -0.9], s: [0.07, 1.2, 0.07], r: [0.1, 0, 0.16] });
      for (let i = 0; i < 3; i++) k.add(cyl(1, 1, 8), RED, { p: [2.17 - i * 0.012, 0.3 + i * 0.09, -0.88], s: [0.09, 0.045, 0.09] });
      k.add(spun('mbowl', MB, 12), 0xfff1d8, { p: [2.9, 0, -0.3] });
    }); // prettier-ignore
    practise(S, 3.2, (t) => {
      const pt = S.portrait();
      Object.assign(q, { x: -0.6, z: 0.2, a: 0.7 });
      S.look(0.4, 1.6, 7.4 + (pt ? 4 : 0), 0.5, pt ? 0.4 : 1.15, -0.4);
      S.fit(0.6, 2.8, 0);
    });
  },
  // practising, with somebody a long way off who is getting it wrong on purpose
  follow(S) {
    const { world: W, q } = S;
    W.set('tide');
    W.hush(0xffc79a, 0.55, 0xff5a3c);
    W.sun.position.set(6, 5, -60);
    const s = { shape: { t: 'arc', r: 2.3, a: 1.9 }, flip: 0 },
      e = S.add('skit', { x: 3.3, z: -3.4, a: 0.5 });
    practise(S, 2.6, (t) => {
      const pt = S.portrait(),
        u = (t + 2.6 - 0.35) % 2.6,
        st = u < 0.5 ? 'pre' : u < 0.85 ? 'glint' : u < 1.0 ? 'act' : u < 1.6 ? 'rec' : 'idle';
      if (st !== e.st) {
        Object.assign(e, { st, t: 0, atk: st === 'idle' ? null : { s, shape: s.shape } });
        if (st === 'act') S.fx.slash(e.x, 0.8, e.z, e.a, 1.9, 1.9, 1, INKCOL.skit, { w: 0.7, T: 0.22, tilt: 0.9 });
      }
      Object.assign(q, { x: -1.3, z: 0.6, a: 0.5 });
      S.look(0.2, 1.7, 7.6 + (pt ? 5 : 0), 0.8, pt ? 0.4 : 1.2, -1);
      S.fit(0.8, 3.2, -0.6);
    });
  },
  // everybody has come to look at the sand
  crowd(S, _, d) {
    const { world: W, q } = S,
      L = (d.home.includes('reed') ? ['reed', ...d.home.filter((k) => k !== 'reed')] : d.home).filter((k) => k !== 'house').slice(0, S.portrait() ? 5 : 7),
      M = [];
    L.forEach((k, i) => (i % 2 ? M.push(k) : M.unshift(k)));
    W.set('tide');
    W.hush(0x3a2a86, 0.85, 0xffd9a0);
    W.sun.position.set(7, 8, -60);
    W.sun.scale.setScalar(6);
    word(S, 'SHE NEVER GOT THROUGH|THE DOOR. NOR DID I', 0.3, 0.9, 0.48, { tall: 1.45 });
    S.prop((k) => {
      for (const x of [-5.4, -2.0, 2.0, 5.4]) {
        k.add(cyl(1, 1, 7), INK, { p: [x, 0, -5.2], s: [0.07, 2.9, 0.07] });
        k.add(orb(12, 9), 0xffd23d, { p: [x, 3.0, -5.2], s: 0.3, glow: 1 });
        k.add(cone(10), RED, { p: [x, 3.2, -5.2], s: [0.42, 0.3, 0.42] });
      }
      if (!L.includes('reed')) k.add(orb(12, 8), 0xf7a59b, { p: [-1.9, 0.1, -0.4], s: [0.8, 0.4, 0.7] });
    });
    const o = ring(S, M, L.length > 4 ? 5.0 : 3.8, 0.9, min(1.15, 0.27 * M.length)),
      pell = S.add('pell', { x: d.home.includes('reed') ? 4.6 : -1.9, z: d.home.includes('reed') ? 1.9 : -0.35, y: d.home.includes('reed') ? 0 : 0.45, a: d.home.includes('reed') ? -1.2 : 0.9 }); // prettier-ignore
    const lead = o[M.indexOf('reed')] || pell;
    // nobody has brought a sword to this
    for (const { r } of S.cast) for (const b of [(r.q || r).sword, (r.q || r).sword2, (r.q || r).s2]) if (b && b.isObject3D && r !== S.cast.find((z) => z.o === pell).r) b.visible = false;
    let k0 = -1;
    S.fn = (t) => {
      const pt = S.portrait();
      Object.assign(q, { x: -4.3, z: 2.4, a: 1.7, low: 0.2, st: 'free' });
      const w = floor(t * 2.4);
      if (w !== k0) {
        k0 = w;
        const r = S.cast.find((c) => c.o === lead).r;
        (r.q || r).kick(w % 3 ? 1.6 : 0.6);
      }
      S.look(0.4 * sin(t * 0.14), pt ? 11 : 5.4, 11.6, 0, pt ? -1.4 : 0.75, -1.2);
      S.fit(0, 5.0, pt ? -4 : -0.5);
    };
  },
  // behind the chair
  door(S) {
    const { world: W, q } = S;
    W.set('stair', 0);
    W.far.visible = false;
    W.hush(0x2b1030, 0.9, 0xff5a4a);
    W.sun.position.set(-30, 0, -60);
    shade(S.you(), true);
    S.prop((k) => {
      // the back of it, pushed to one side
      const x = -4.3,
        z = -1.9;
      k.add(box(), 0xc21d3a, { p: [x, 1.75, z], s: [1.9, 3.5, 0.26], r: [0, 0.35, 0] });
      k.add(cone(4), 0xffc93d, { p: [x, 3.5, z], s: [0.62, 0.8, 0.3], r: [0, 0.35, 0] });
      k.add(box(), 0x8f1230, { p: [x - 0.3, 0.9, z - 0.8], s: [1.8, 0.24, 1.5], r: [0, 0.35, 0] });
      // the wall it had its back to, and a door that is not large
      for (let i = 0; i < 13; i++) for (let j = 0; j < 6; j++) {
        const X = -7.8 + i * 1.3 + (j % 2) * 0.65;
        if (abs(X - 1.2) < 1.9 && j < 4) continue;
        k.add(box(), (i * 3 + j) % 4 ? 0xb51236 : 0x9a0f30, { p: [X, 0.45 + j * 0.92, -3.6], s: [1.25, 0.87, 0.5] });
      }
      // cut to fit, by somebody in a hurry
      for (let j = 0; j < 4; j++) for (const e of [-1, 1]) k.add(box(), (j + (e > 0)) % 2 ? 0x9a0f30 : 0xb51236, { p: [1.2 + e * (1.72 + (j % 2) * 0.12), 0.45 + j * 0.92, -3.62], s: [0.86 + (j % 2) * 0.24, 0.87, 0.48] });
      k.add(box(), 0xfff1d8, { p: [0.0, 1.75, -3.4], s: [0.26, 3.5, 0.5] });
      k.add(box(), 0xfff1d8, { p: [2.4, 1.75, -3.4], s: [0.26, 3.5, 0.5] });
      k.add(box(), 0xfff1d8, { p: [1.2, 3.6, -3.4], s: [2.75, 0.3, 0.55] });
      for (let i = 0; i < 5; i++) k.add(box(), i % 2 ? 0x3b57b0 : 0x32499c, { p: [0.38 + i * 0.41, 1.86, -3.45], s: [0.4, 3.2, 0.16] });
      k.add(orb(10, 8), 0xffc93d, { p: [1.98, 1.65, -3.28], s: 0.13 });
      k.add(box(), 0xeafcff, { p: [1.2, 0.13, -3.38], s: [2.1, 0.09, 0.12], glow: 1 });
      if (S.d.scarf) scarf(k, 3.2, 0, -1.9, 0.7);
    }); // prettier-ignore
    // the light from under it, lying on the floor
    const beam = new THREE.Mesh(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0.15, 0, -3.2, 2.25, 0, -3.2, 3.5, 0, 1.6, 0.15, 0, -3.2, 3.5, 0, 1.6, -1.1, 0, 1.6], 3)),
      new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    ); // prettier-ignore
    beam.position.y = 0.025;
    S.g.add(beam);
    S.fn = (t) => {
      const pt = S.portrait(),
        u = ease(t / 6);
      beam.material.opacity = 0.5 + 0.08 * sin(t * 1.9);
      Object.assign(q, { x: -1.9, z: 0.9, a: PI - 0.75, low: 0.1, st: 'free' });
      if (t % 0.22 < 0.017) S.fx.p(1.2 + (Math.random() - 0.5) * 2, 0.1, -2.9, (Math.random() - 0.5) * 0.4, 0.35, 1.6, 0xffffff, 0.07, 1.6, -0.1);
      S.look(-0.8 + 0.4 * u, 1.7, lerp(8.4, 7.6, u) + (pt ? 6 : 0), 0.3, pt ? 1.2 : 1.75, -3);
      S.fit(0.2, 3.1, -1);
    };
  },
  // no sandals by the water, and two sets of prints going the other way
  two(S) {
    const { world: W, q } = S;
    W.set('tide');
    W.hush(0xffe3bf, 0.8, 0xffb04a);
    W.sun.position.set(-4, 5, -60);
    W.sun.scale.setScalar(12);
    const g = new THREE.CircleGeometry(1, 14),
      m = new THREE.MeshBasicMaterial({ color: C(PAL.tide.line).lerp(C(PAL.tide.edge), 0.45), toneMapped: false });
    for (const s of [0, 1])
      for (let i = 0; i < 11; i++) {
        const o = new THREE.Mesh(g, m),
          u = i / 10;
        o.rotation.set(-PI / 2, 0, -0.3);
        o.scale.set(0.12, 0.27, 1);
        o.position.set(1.0 + s * 1.05 + u * 2.6 + (i % 2 ? 0.17 : -0.17), 0.02, 3.4 - u * 8.6);
        S.g.add(o);
      }
    S.prop((k) => {
      k.add(cyl(1, 1, 7), INK, { p: [-3.4, 0, -3.0], s: [0.07, 1.9, 0.07] });
      k.add(cyl(1, 1, 7), INK, { p: [-0.3, 0, -3.2], s: [0.07, 1.9, 0.07] });
      hat(k, -3.4, 1.8, -3.0, RED, 0.62, [0.1, 0, 0.12]);
      hat(k, -0.3, 1.8, -3.2, 0x23c7c0, 0.62, [0.1, 0, -0.1]);
    });
    S.fn = (t) => {
      const pt = S.portrait();
      Object.assign(q, { x: -1.7, z: 0.8, a: lerp(0.3, 2.4, ease((t - 0.8) / 1.2)), low: 0.12, st: 'free' });
      S.look(0.2 + 0.04 * t, 2.6, 8.0 + (pt ? 5 : 0), 0.5, pt ? 0 : 0.95, -1.4);
      S.fit(0.6, 3.0, 0);
    };
  },
}; // prettier-ignore
// one cut every T seconds, and the dropped elbow after it
function practise(S, T, look) {
  const q = S.q;
  let n = -1,
    flip = 0;
  S.fn = (t) => {
    const u = (t % T) - 0.5,
      k = floor((t - 0.62) / T);
    look(t);
    q.st = 'free';
    q.low = u > 0.55 && u < 1.1 ? 0.22 * sin(((u - 0.55) / 0.55) * PI) : 0;
    if (u > 0 && u < 0.5) Object.assign(q, { st: 'atk', t: u, combo: flip, c: { pre: 0.12, act: 0.1, a: 2.6, r: 2.6, flip } });
    if (k !== n && t > 0.6) {
      n = k;
      S.cutAir(q.a, 2.6, 0x7de3ff, flip ? -1 : 1);
      flip = flip ? 0 : 1;
    }
  };
}
SCENES.tale = (S, i, d) => {
  const id = d.pics[i] || d.pics[d.pics.length - 1];
  if (i && id === d.pics[i - 1]) return 'keep';
  S.clear();
  shade(S.you(), true);
  S.you().sword.visible = true;
  const [k, ...r] = id.split(':');
  (PICS[k] || PICS.wake)(S, r.join(':'), d);
};
export const pictures = Object.keys(PICS);
