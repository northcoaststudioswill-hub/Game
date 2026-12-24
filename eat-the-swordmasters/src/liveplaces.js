// Who else is there. Two or three things in every place that were doing something before you came in and will go on after you have left, and that
// do notice you. One thing near the edge that minds being cut, or bumped into. And something large, under the water, that goes where you go.
// Nothing here can touch a fight: it is all told about it afterwards (N), and it lives outside the marks.
import * as THREE from 'three';
import { C, G, TAU, V, clamp, damp } from './gfx.js';
import { AIRS, PAL } from './world.js';
import { ROOMSET, HAT, PTS, boat, lantern } from './rooms.js';
import { Kit, cyl, cone, box, orb, hoop, spun, sword, poly, disc, ribbon } from './kit.js';
const { sin, cos, PI, max, min, abs, floor, hypot } = Math;
const mix = (a, b, k) => C(a).lerp(C(b), k).getHex(),
  ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u)),
  INK = 0x1b0d2b;
// what there is to notice: something loud lately (1, and dying away), where you are, how long it has been quiet, which way it is blowing
export const N = { loud: 0, x: 0, z: 0, still: 0, won: -1, blow: 0, on: false };

const live = (W, f, fn, flat) => {
  const k = new Kit();
  f(k);
  const o = flat ? k.flat() : k.mesh();
  W.g.add(o);
  W.lives.push({ o, fn });
  return o;
};
// a line of things drawn a bit at a time. n: how many there are
const reveal = (o, u, n) => {
  const g = o.geometry || (o.children[0] && o.children[0].geometry),
    c = g.index.count;
  g.setDrawRange(0, floor((c * clamp(u, 0, 1)) / n) * n);
};
const hat = (k, x, y, z, s, band, o = {}) => {
  k.add(spun('hat', HAT, 12), 0xffe6b0, { p: [x, y, z], s, ...o });
  k.add(cyl(1, 1, 10), band, { p: [x, y + 0.16 * s, z], s: [0.62 * s, 0.13 * s, 0.62 * s], ...o });
};
const eyes = (k, x, y, z, s, o = {}) => {
  for (const e of [-1, 1]) {
    k.add(orb(8, 6), 0xffffff, { p: [x + e * 0.5 * s, y, z], s: 0.42 * s, glow: 1, ...o });
    k.add(orb(6, 5), INK, { p: [x + e * 0.5 * s, y, z + 0.34 * s], s: 0.2 * s, glow: 1, ...o });
  }
};
// ================================================================ who lives where. air: { h, w, a }, or nothing on an ordinary day
const LIVES = {
  reeds(W, P, v, air) {
    // a punt, and somebody standing up in it. They take off their hat to you
    const top = mix(P.prop, 0xffffff, 0.12);
    let x = 14;
    live(
      W,
      (k) => {
        boat(k, 0, 0, 0, 1.15, 0, P.prop2, P);
        k.add(cone(9), top, { p: [0.7, 0.1, 0], s: [0.42, 1.35, 0.42], duck: 0.35 });
        k.add(orb(10, 8), 0xffe0c0, { p: [0.7, 1.45, 0], s: 0.3, duck: 0.35 });
        eyes(k, 0.7, 1.5, 0.22, 0.24, { duck: 0.35 });
        k.add(cyl(1, 1, 5), P.prop, { p: [1.05, -1.6, 0.2], s: [0.045, 4.4, 0.045], r: [0, 0, -0.16] });
        if (air && air.h === 'night') lantern(k, -1.4, 0.75, 0, 0.42, P);
      },
      (o, t, dt) => {
        // it waits, while there is anything to watch
        x -= dt * (N.loud > 0.3 ? 0 : 0.42);
        if (x < -17) x = 17;
        o.position.set(x, -0.62 + 0.05 * sin(t * 1.4), -12.2);
        o.rotation.set(0, 0, 0.03 * sin(t * 1.1) + 0.1 * N.loud * sin(t * 9));
        this.x = x;
      },
    );
    live(
      W,
      (k) => hat(k, 0, 0, 0, 0.42, P.prop2, { duck: 0.35 }),
      (o, t) => {
        const u = ease(N.won / 0.4) * ease((2.6 - N.won) / 0.4);
        o.position.set(x + 0.7 + 0.5 * u, -0.62 + 1.66 + 0.75 * u + 0.05 * sin(t * 1.4), -12.2);
        o.rotation.z = -0.5 * u;
      },
    );
    // washing. It is taken in when it rains, by somebody who is always just too late to be seen
    if (air && air.w === 'rain') return;
    live(W, (k) => {
      const X = v === 1 ? 5.2 : -13.6,
        c = [0xffffff, P.prop2, P.sun, mix(P.water, 0xffffff, 0.5), 0xffd6a8];
      for (const e of [0, 6.4]) k.add(cyl(0.7, 1, 6), P.prop, { p: [X + e, -0.8, -10.2], s: [0.12, 3.6, 0.12] });
      k.add(cyl(1, 1, 4), P.out, { p: [X, 2.6, -10.2], s: [0.025, 6.4, 0.025], r: [0, 0, -PI / 2] });
      for (let i = 0; i < 5; i++) {
        const b = { sway: 2.6, base: 2.6, ph: i * 1.3 };
        // eight sleeves, most of them
        if (i === 2) for (let j = 0; j < 8; j++) k.add(box(), c[2], { p: [X + 2.6 + j * 0.15, 2.05 - (j % 2) * 0.12, -10.2], s: [0.12, 0.95, 0.05], ...b });
        else k.add(box(), c[i], { p: [X + 0.7 + i * 1.22, 2.62 - 0.36 * (1 + (i % 2) * 0.5), -10.2], s: [0.72, 0.72 * (1 + (i % 2) * 0.5), 0.05], ...b });
      }
    }, (o, t) => (o.rotation.x = 0.02 * sin(t))); // prettier-ignore
  },
  abbey(W, P, v, air) {
    if (v === 1) {
      // lids. The big pot has an opinion as well
      for (const [x, z, s, h] of [[-9.4, -10.6, 1.7, 1.5], [9.8, -10.4, 1.9, 1.7]])
        live(W, (k) => {
          k.add(orb(14, 7), 0x3b57b0, { s: [1.06 * s, 0.26 * s, 1.06 * s] });
          k.add(orb(8, 6), 0xffc400, { p: [0, 0.3 * s, 0], s: 0.2 * s });
        }, (o, t) => {
          const j = max(0, sin(t * 7 + x)) * max(0, sin(t * 0.9 + x)) + N.loud * abs(sin(t * 19));
          o.position.set(x, h + 0.42 * j, z);
          o.rotation.z = 0.24 * j * sin(t * 13);
        }); // prettier-ignore
      // and a ladle, that goes from one to the next, tasting
      live(W, (k) => {
        k.add(cyl(1, 1, 6), P.prop, { p: [0, 0.2, 0], s: [0.09, 5.4, 0.09], r: [0, 0, 0.16] });
        k.add(spun('bowl', PTS.bowl, 12), P.prop2, { p: [0, -0.1, 0], s: 0.8 });
      }, (o, t) => {
        const u = (t * 0.09) % 1,
          a = u < 0.5 ? -9.4 : 9.8,
          b = u < 0.5 ? 9.8 : -9.4,
          m = ease(((u * 2) % 1) * 3 - 2);
        o.position.set(a + (b - a) * m, 1.5 + 2.4 * sin(m * PI) + 0.12 * sin(t * 5), -10.7);
        o.rotation.y = t * 1.6 * (1 - m);
      }); // prettier-ignore
      return;
    }
    // the novices, going round. They have been told not to look
    live(
      W,
      (k) => {
        for (let i = 0; i < 6; i++) {
          const x = i * 1.5,
            s = 0.8 + 0.16 * ((i * 5) % 3),
            d = { duck: 0.3 * s };
          k.add(cone(9), i % 2 ? P.prop2 : P.prop, { p: [x, 0, 0], s: [0.5 * s, 1.5 * s, 0.5 * s], ...d });
          k.add(orb(10, 7), P.out, { p: [x + 0.08, 0.92 * s, 0.24 * s], s: [0.24 * s, 0.26 * s, 0.2 * s], ...d });
          for (const e of [-1, 1]) k.add(orb(5, 4), 0xffffff, { p: [x + 0.1 + e * 0.09 * s, 0.94 * s, 0.42 * s], s: 0.055 * s, glow: 1, ...d }); // prettier-ignore
          k.add(cyl(1, 1, 6), 0xffffff, { p: [x + 0.5 * s, 0.5 * s, 0.2], s: [0.07, 0.42, 0.07], ...d });
          k.add(cone(5), 0xffc400, { p: [x + 0.5 * s, 0.94 * s, 0.2], s: [0.08, 0.3, 0.08], glow: 1, sway: 2.4, ph: i, ...d });
        }
      },
      (o, t, dt) => {
        o.userData.x = (o.userData.x ?? 3) - dt * (N.loud > 0.2 ? 0 : 0.55);
        if (o.userData.x < -24) o.userData.x = 17;
        o.position.set(o.userData.x, 0.05 + 0.06 * abs(sin(t * 3)), v === 2 ? -10.9 : -12.6);
        o.scale.setScalar(1.2);
      },
    );
    if (v === 2) ship(W, P, air);
  },
  weir(W, P, v) {
    // somebody who lives at the top of a string, and knits. She comes down to see
    let y = 7;
    live(
      W,
      (k) => {
        k.add(cyl(1, 1, 4), P.out, { p: [0, 0.4, 0], s: [0.03, 14, 0.03] });
        k.add(orb(12, 9), P.prop2, { s: [0.72, 0.6, 0.6] });
        k.add(orb(10, 8), P.prop, { p: [0, -0.5, 0.2], s: 0.36 });
        eyes(k, 0, -0.5, 0.48, 0.26);
        for (let i = 0; i < 8; i++) {
          const e = i % 2 ? 1 : -1,
            j = i >> 1;
          k.add(cyl(0.7, 1, 5), P.out, { p: [e * 0.4, 0.1 + j * 0.1, 0], s: [0.07, 1.0, 0.07], r: [0, 0, -e * (0.7 + j * 0.4)] });
          k.add(cyl(0.5, 1, 5), P.out, { p: [e * (0.4 + sin(0.7 + j * 0.4)), 0.1 + j * 0.1 + cos(0.7 + j * 0.4), 0], s: [0.055, 1.1, 0.055], r: [0, 0, -e * (2.5 + j * 0.16)] }); // prettier-ignore
        }
        // what she is on with. It has had eight sleeves for some time
        k.add(box(), 0xffffff, { p: [0, -1.4, 0.35], s: [0.9, 0.95, 0.06], sway: 0.9, base: -0.9 });
        for (const e of [-1, 1])
          k.add(cyl(1, 1, 5), 0xffc400, { p: [e * 0.1, -1.0, 0.42], s: [0.03, 0.95, 0.03], r: [0, 0, e * 1.1] });
      },
      (o, t, dt) => {
        y = damp(y, N.loud > 0.25 ? 8.5 : N.on ? 3.3 : 4.2, N.loud > 0.25 ? 7 : 0.45, dt);
        o.position.set((v === 1 ? 0 : 5.6) + 0.12 * sin(t * 0.7), y, -9.9);
        o.rotation.set(
          0.16 * sin(t * 6) * (N.loud ? 0 : 0.3),
          clamp((N.x - o.position.x) * 0.09, -0.7, 0.7),
          0.05 * sin(t * 0.9),
        );
      },
    );
    // and the shuttle, which has never been told that it may stop
    if (v === 0)
      live(W, (k) => {
        k.add(orb(10, 6), 0xffc400, { s: [0.72, 0.17, 0.2] });
        k.add(orb(8, 6), 0xffffff, { p: [0, 0.05, 0.14], s: [0.3, 0.1, 0.1], glow: 1 });
      }, (o, t) => {
        const u = (t * 0.42) % 2,
          s = u < 1 ? ease(u * 1.6) : 1 - ease((u - 1) * 1.6);
        o.position.set(-11.6 + 6 * s, 1.55 + 0.12 * sin(s * PI), -11.1);
      }); // prettier-ignore
  },
  deep(W, P, v) {
    // it comes past about once a minute. It has its lamps on. It would like to know what you are
    const c = mix(P.fog, P.water, 0.7),
      a = mix(P.fog, P.wave, 0.5);
    live(W, (k) => {
      k.add(poly([[-13, 1], [-9, 4.4, -1, 4.6], [5, 4.8, 8.4, 2.2], [10, 1.4, 12.4, 4.2], [13, 4.2, 12, 1.4], [12.4, -1.4, 13.4, -2.4], [11, -2.4, 8, 0.4], [3, -2.6, -4, -2.4], [-10, -2.2, -13, 1]]), c, { haze: -9 }); // prettier-ignore
      k.add(ribbon([[-12.4, 0.6], [-10, -0.4], [-7.6, -0.5]], 0.16, 0.05), a, { p: [0, 0, 0.02], haze: -9 });
      for (let i = 0; i < 11; i++) k.add(disc(12), P.sun, { p: [-6 + i * 1.35, 0.3 + 0.7 * sin(i * 0.7), 0.02], s: 0.19 + 0.05 * (i % 3), haze: -9 });
      k.add(disc(24), 0xf4ffe8, { p: [-9, 1.8, 0.02], s: 0.86, haze: -9 });
    }, (o, t) => {
      const u = ((t + 21) % 64) / 64;
      o.position.set(34 - 68 * u, 5 + 0.7 * sin(t * 0.4), -31);
      o.rotation.z = 0.04 * sin(t * 0.5);
      // the lamps go down as it passes, to be polite
      W.dim = max(0, 1 - abs(u - 0.5) * 5);
      this.big = o.position.x;
    }, true); // prettier-ignore
    live(
      W,
      (k) => k.add(disc(16), INK, { s: 0.4, haze: -9 }),
      (o, t) => {
        const b = t % 5.3 < 0.14 ? 0.1 : 1; // it blinks
        o.position.set(this.big - 9 + clamp((N.x - this.big + 9) * 0.03, -0.4, 0.4), 6.7 + 0.7 * sin(t * 0.4) - 0.24, -30.9);
        o.scale.set(1, b, 1);
      },
      true,
    );
    // somebody comes round with a ladder, and does the lamps
    if (v !== 2) live(W, (k) => {
      boat(k, 0, 0, 0, 0.95, 0, P.wave, P);
      k.add(cone(8), 0xff7a4a, { p: [0.2, 0.1, 0], s: [0.36, 1.1, 0.36], duck: 0.3 });
      k.add(orb(9, 7), 0xffe0c0, { p: [0.2, 1.2, 0], s: 0.25, duck: 0.3 });
      eyes(k, 0.2, 1.24, 0.19, 0.2, { duck: 0.3 });
      for (const e of [-0.18, 0.18]) k.add(cyl(1, 1, 5), P.prop2, { p: [-0.9 + e, 0, 0], s: [0.05, 3.2, 0.05], r: [0, 0, 0.1] });
      for (let i = 0; i < 6; i++) k.add(box(), P.prop2, { p: [-0.95 - i * 0.05, 0.4 + i * 0.5, 0], s: [0.4, 0.06, 0.06] });
    }, (o, t) => {
      const u = t * 0.05,
        n = floor(u),
        s = n + ease((u - n) * 1.8);
      o.position.set(((s * 5.3 + 40) % 32) - 16, -0.62 + 0.05 * sin(t * 1.3), -12.4);
    }); // prettier-ignore
  },
  stair(W, P, v, air) {
    // other people, on other stairs. Every so often one of them falls off, and starts again
    const c = mix(P.fog, P.prop, 0.8);
    for (const [X, z, s, d] of [[-26, -49.5, 1.7, 1], [27, -51.5, 2, -1]])
      for (let j = 0; j < 2; j++)
        live(W, (k) => {
          k.add(poly([[-0.3, 0], [0.3, 0], [0.12, 1.1], [-0.12, 1.1]]), c, { haze: -9 });
          k.add(disc(12), c, { p: [0, 1.28, 0], s: 0.26, haze: -9 });
          k.add(ribbon([[0.2, 0.6], [0.8, 1.7]], 0.09, 0.03), 0xffffff, { haze: -9 });
        }, (o, t) => {
          const u = ((t * 0.035 + j * 0.47 + (d > 0 ? 0 : 0.2)) % 1) * 1.16,
            f = max(0, u - 1) / 0.16,
            k = floor(min(1, u) * 14);
          o.position.set(X + d * s * (2.6 - k * 0.32) + f * d * 6, -2.4 + k * 0.44 * s + abs(sin(t * 5)) * 0.12 - f * f * 26, z + 0.6);
          o.rotation.z = -d * f * 9;
          o.scale.setScalar(1.1);
        }, true); // prettier-ignore
    // a scarf on every sword that had one
    live(W, (k) => {
      for (let i = 0; i < 5; i++) {
        const a = (i % 2 ? 1 : -1) * (0.72 + i * 0.17);
        for (let j = 0; j < 6; j++) k.add(box(), i % 3 ? 0xf0344a : P.sun, { p: [sin(a) * 12.4 + (j + 0.5) * 0.26, 1.5 - j * 0.05, -cos(a) * 8.8], s: [0.27, 0.26 - j * 0.02, 0.05], sway: 1.2 + j * 0.9, base: -1.4, ph: i * 2 + j * 0.5 }); // prettier-ignore
      }
    }, () => 0); // prettier-ignore
    void v;
    void air;
  },
  wheel(W, P, v) {
    // one of the pots has got legs. It is quite sure that nobody has seen
    let x = -9;
    if (v !== 'm') live(W, (k) => {
      k.add(spun('up0', [[0, 0], [0.34, 0], [0.5, 0.24], [0.52, 0.5], [0.34, 0.78], [0.3, 0.9], [0.4, 1.0], [0, 0.98]], 14), 0x6f9cff, { p: [0, 0.42, 0], s: 1.05 }); // prettier-ignore
      k.add(hoop(0.1, TAU, 14), 0xfff4dc, { p: [0, 0.98, 0], s: [0.55, 0.55, 0.62], r: [PI / 2, 0, 0], glow: 0.4 });
      eyes(k, 0, 1.48, 0.1, 0.2);
      for (const e of [-0.2, 0.2]) {
        k.add(cyl(1, 1, 5), P.out, { p: [e, 0, 0], s: [0.05, 0.48, 0.05] });
        k.add(orb(7, 5), 0xe8774c, { p: [e, 0.02, 0.08], s: [0.13, 0.08, 0.2] });
      }
    }, (o, t, dt) => {
      const seen = N.loud > 0.12 || (N.on && N.z < -1.2);
      if (!seen) x += dt * 1.15;
      if (x > 12) x = -12;
      o.position.set(x, -1.0 + (seen ? 0 : 0.16 * abs(sin(t * 9))), -7.6 - 0.02 * x * x * 0 - 0.8 * cos(x * 0.13));
      o.rotation.set(0, seen ? 0 : 0.5, seen ? 0 : 0.14 * sin(t * 9));
    }); // prettier-ignore
    // and every eight beats somebody opens a door to say so
    const at = v === 'm' ? [8.6, 4.4, -13] : [-3.2, 3.6, -13.4];
    live(W, (k) => {
      k.add(box(), P.prop2, { s: [1.6, 1.5, 0.9] });
      k.add(cone(4), 0x9a2f4a, { p: [0, 0.7, 0], s: [1.5, 0.95, 1.1], r: [0, PI / 4, 0] });
      k.add(box(), P.out, { p: [0, 0.05, 0.46], s: [0.62, 0.7, 0.05] });
      k.add(cyl(1, 1, 5), P.out, { p: [0, -6, -0.2], s: [0.12, 5.4, 0.12] });
    }, (o) => o.position.set(...at)); // prettier-ignore
    live(W, (k) => {
      k.add(orb(9, 7), 0xff7a2f, { s: [0.26, 0.26, 0.34] });
      k.add(cone(4), 0xffd23d, { p: [0, 0, 0.3], s: [0.1, 0.3, 0.1], r: [PI / 2, 0, 0] });
      eyes(k, 0, 0.14, 0.16, 0.2);
    }, (o, t) => {
      const u = (t * 0.82) % 8,
        k = u < 1.6 ? sin(min(1, u / 0.25) * PI * 0.5) * (u % 0.8 < 0.5 ? 1 : 0.55) * ease((1.6 - u) * 6) : 0;
      o.position.set(at[0], at[1] + 0.05, at[2] + 0.1 + 1.0 * k);
      o.rotation.x = -0.3 * k;
    }); // prettier-ignore
  },
  glass(W, P, v, air) {
    // the can does the rounds by itself. Whatever it has just done is very pleased about it
    let x = -10,
      dir = 1;
    live(W, (k) => {
      k.add(cyl(0.9, 1, 12), 0x3f8ad8, { p: [0, 0.3, 0], s: [0.5, 0.75, 0.5] });
      k.add(cyl(0.6, 1, 6), 0x3f8ad8, { p: [0.4, 0.55, 0], s: [0.11, 0.95, 0.11], r: [0, 0, -0.95] });
      k.add(cone(10), 0xffd23d, { p: [1.36, 1.26, 0], s: [0.26, 0.3, 0.26], r: [0, 0, 2.1] });
      k.add(hoop(0.1, PI, 14), 0xffd23d, { p: [-0.35, 0.75, 0], s: 0.42, r: [0, 0, PI / 2] });
      eyes(k, 0.05, 0.75, 0.44, 0.22);
      for (const e of [-0.22, 0.22]) k.add(orb(7, 5), 0xff7a2f, { p: [e, 0.04, 0.05], s: [0.14, 0.09, 0.2] });
    }, (o, t, dt) => {
      const u = t % 6.4,
        go = u < 3.2 && N.loud < 0.2;
      if (go) x += dt * 1.25 * dir;
      if (abs(x) > 11) ((x = clamp(x, -11, 11)), (dir = -dir));
      o.position.set(x, 0.52 + (go ? 0.14 * abs(sin(t * 8)) : 0), -9.6 + 0.012 * x * x);
      o.rotation.set(0, dir > 0 ? 0 : PI, go ? 0.08 * sin(t * 8) : -0.4 * ease((u - 3.2) * 2) * ease((6.2 - u) * 3));
      W.pour = go ? null : [x + dir * 1.5, o.position.z];
    }); // prettier-ignore
    live(W, (k) => {
      for (let i = 0; i < 5; i++) {
        k.add(cyl(0.7, 1, 5), 0x2a8a50, { p: [i * 0.5 - 1, 0, 0.2 * sin(i * 3)], s: [0.07, 1.1 + 0.3 * sin(i * 2), 0.07], sway: 0.9, base: 0, ph: i });
        k.add(orb(8, 6), [0xff7a2f, 0xffffff, 0xffd23d][i % 3], { p: [i * 0.5 - 1, 1.15 + 0.3 * sin(i * 2), 0.2 * sin(i * 3)], s: [0.24, 0.2, 0.16], sway: 0.9, base: 0, ph: i }); // prettier-ignore
      }
    }, (o, t, dt) => {
      const u = o.userData;
      if (W.pour && !u.at) u.at = W.pour.slice();
      if (!W.pour) u.at = null;
      if (u.at) o.position.set(u.at[0], 0.1, u.at[1] - 0.2);
      u.k = damp(u.k || 0, u.at ? 1.05 : 0, u.at ? 2.6 : 1.2, dt);
      o.visible = u.k > 0.03; // not anywhere, until there is something to be pleased about
      o.scale.set(1, max(0.001, u.k + 0.05 * sin(t * 7) * u.k), 1);
    }); // prettier-ignore
    if (air && (air.h === 'night' || air.w === 'rain')) return;
    // bees
    live(W, (k) => {
      for (let i = 0; i < 5; i++) {
        const X = 1.4 * sin(i * 2.4),
          Y = 0.5 * cos(i * 1.7),
          Z = 0.4 * sin(i * 5);
        k.add(orb(7, 5), i % 2 ? 0xffc93d : 0xffb02f, { p: [X, Y, Z], s: [0.2, 0.14, 0.14], sway: 9, base: Y - 1.6, ph: i * 7 });
        k.add(box(), INK, { p: [X, Y, Z], s: [0.07, 0.29, 0.29], sway: 9, base: Y - 1.6, ph: i * 7 });
      }
    }, (o, t) => o.position.set(6 * sin(t * 0.23), 1.9 + 0.5 * sin(t * 0.9) + N.loud * 2, -8.8 + sin(t * 0.4))); // prettier-ignore
    void v;
  },
  boards(W, P, v) {
    // somebody is drawing the rest of it. When they get to the end they do not like it, and rub it out
    const c = mix(P.fog, P.prop, 0.95),
      L = [],
      pen = [[0, 0]],
      go = (...q) => pen.push(...q);
    if (v % 2)
      go([0, 4], [5, 4], [5, 0], [0, 0], [-1, 0], [-1, 0.2], [0, 4], [2.5, 6.6], [5, 4], [3.6, 5.4], [3.6, 6.8], [4.3, 6.8], [4.3, 4.8], [2, 0], [2, 2.2], [3.2, 2.2], [3.2, 0]); // prettier-ignore
    else for (let i = 0; i < 9; i++) go([i * 0.8, i * 0.7], [i * 0.8, (i + 1) * 0.7], [(i + 1) * 0.8, (i + 1) * 0.7]);
    for (let i = 1; i < pen.length; i++) {
      const [a, b] = [pen[i - 1], pen[i]],
        l = hypot(b[0] - a[0], b[1] - a[1]) || 0.01;
      for (let u = 0; u < l; u += 0.25) L.push([a[0] + ((b[0] - a[0]) * u) / l, a[1] + ((b[1] - a[1]) * u) / l, Math.atan2(b[1] - a[1], b[0] - a[0])]);
    } // prettier-ignore
    const at = [v === 2 ? -17 : 9, 1.5, -34],
      S = 1.7,
      T = (t) => {
        const u = (t * 0.045) % 1;
        return u < 0.62 ? u / 0.62 : u < 0.78 ? 1 : 1 - (u - 0.78) / 0.22;
      };
    const q = new THREE.PlaneGeometry(1, 1),
      d = live(
        W,
        (k) =>
          L.forEach(([x, y, r]) =>
            k.add(q, c, { p: [x * S + at[0], y * S + at[1], at[2]], s: [0.5, 0.17, 1], r: [0, 0, r], haze: -9 }),
          ),
        (o, t) => reveal(o, T(t), 6),
        true,
      );
    void d;
    live(W, (k) => {
      k.add(cyl(1, 1, 6), 0xffc22f, { p: [0, 0.8, 0], s: [0.34, 4.4, 0.34] });
      k.add(cone(6), 0xffe2b8, { p: [0, 0.8, 0], s: [0.34, 0.9, 0.34], r: [PI, 0, 0] });
      k.add(cyl(1, 1, 8), 0xff7fa4, { p: [0, 5.2, 0], s: [0.36, 0.6, 0.36] });
    }, (o, t) => {
      const u = T(t),
        p = L[min(L.length - 1, floor(u * L.length))],
        rub = (t * 0.045) % 1 > 0.78;
      o.position.set(p[0] * S + at[0], p[1] * S + at[1] + (rub ? 5.6 : 0), at[2] + 0.4);
      o.rotation.set(0.2, 0, rub ? PI - 0.4 + 0.2 * sin(t * 22) : -0.5 + 0.06 * sin(t * 17));
    }); // prettier-ignore
  },
  // along the coast there is always one gull, and it is always the same one
  coast(W, P, v, air) {
    let x = -8,
      y = 6;
    live(
      W,
      (k) => {
        k.add(orb(9, 7), 0xffffff, { s: [0.5, 0.2, 0.2] });
        k.add(cone(4), 0xffc400, { p: [0.45, 0.02, 0], s: [0.07, 0.24, 0.07], r: [0, 0, -PI / 2] });
        k.add(orb(5, 4), INK, { p: [0.34, 0.09, 0.14], s: 0.05, glow: 1 });
        for (const [c, x, y, z, a, b] of [
          [0xdfe6f4, 0.05, 0.42, -0.5, -0.9, -0.12],
          [0xffffff, -0.46, 0.36, 0.42, 0.9, 0.75],
        ])
          k.add(cone(4), c, { p: [x, y, z], s: [0.17, 1.25, 0.05], r: [a, 0, b] }); // one wing up and one swept back, so that it is a bird from the side
      },
      (o, t, dt) => {
        x = damp(x, clamp(N.x * 0.7 + 5 * sin(t * 0.21), -13, 13), 0.5, dt);
        y = damp(y, 4.6 + sin(t * 0.6) + N.loud * 3, 1.4, dt);
        const vx = x - (o.userData.x ?? x);
        o.userData.x = x;
        o.position.set(x, y, -9.4);
        o.rotation.set(0.35 * sin(t * 1.7), vx < 0 ? PI : 0, 0.1 * sin(t * 0.9));
      },
    );
    if (/^open/.test(W.id)) ship(W, P, air);
  },
};
function ship(W, P, air) {
  // out there, going the other way. In the fog it says so with a lamp: three short
  const c = mix(P.fog, P.prop, 0.62),
    lit = air && (air.w === 'fog' || air.h === 'night');
  live(W, (k) => {
    k.add(poly([[-5, 1.2], [-4.4, -0.6], [4.6, -0.6], [6, 1.5], [3.4, 1.2]]), c, { haze: -9 });
    k.add(poly([[-2.6, 1.2], [-2.6, 2.5], [1.6, 2.5], [1.6, 1.2]]), c, { haze: -9 });
    for (const x of [-1.6, 0.2]) k.add(poly([[x, 2.4], [x - 0.1, 4.3], [x + 0.8, 4.3], [x + 0.9, 2.4]]), c, { haze: -9 });
    for (let i = 0; i < 5; i++) k.add(disc(8), 0xffe27a, { p: [-2.2 + i * 0.8, 1.85, 0.02], s: 0.16, haze: -9 });
  }, (o, t) => o.position.set(((t * 0.42 + 26) % 62) - 31, -0.9 + 0.12 * sin(t * 0.8), -38), true); // prettier-ignore
  if (lit)
    live(
      W,
      (k) => k.add(disc(18), 0xfff6c0, { haze: -9 }),
      (o, t) => {
        const u = t % 5;
        o.position.set(((t * 0.42 + 26) % 62) - 31 + 3.6, 3.4, -37.8);
        o.scale.setScalar(N.won >= 0 && N.won < 2 ? 1.1 : u < 1.5 && u % 0.5 < 0.22 ? 0.8 : 0.001);
      },
      true,
    );
}

// ================================================================ something large
// It is under all of it. It is only ever a shape. If you stand still at the edge it comes over, and opens an eye
let fishG = null;
function large(W, P, id) {
  if (['wheel', 'boards', 'jar'].includes(id)) return;
  if (!fishG) {
    const s = new THREE.Shape();
    s.moveTo(0, 5.6);
    s.quadraticCurveTo(2.5, 4.4, 1.9, 0.6);
    s.quadraticCurveTo(4.4, 0.4, 5, -1.6);
    s.quadraticCurveTo(3, -1.2, 1.4, -1);
    s.quadraticCurveTo(0.9, -4.2, 0.4, -5);
    s.quadraticCurveTo(2.4, -5.6, 2.8, -7.4);
    s.quadraticCurveTo(1.2, -6.8, 0, -6.2);
    for (const [x, y, q, r] of [[-2.8, -7.4, -1.2, -6.8], [-0.4, -5, -2.4, -5.6], [-1.4, -1, -0.9, -4.2], [-5, -1.6, -3, -1.2], [-1.9, 0.6, -4.4, 0.4], [0, 5.6, -2.5, 4.4]]) s.quadraticCurveTo(q, r, x, y); // prettier-ignore
    fishG = new THREE.ShapeGeometry(s, 8).rotateX(PI / 2);
  }
  const m = new THREE.Mesh(fishG, new THREE.MeshBasicMaterial({ color: C(P.water).multiplyScalar(0.66), side: THREE.DoubleSide, toneMapped: false, depthWrite: false })),
    e = new THREE.Mesh(new THREE.CircleGeometry(0.62, 26).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff3c0, toneMapped: false })),
    p = new THREE.Mesh(new THREE.CircleGeometry(0.27, 18).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: INK, toneMapped: false })); // prettier-ignore
  m.userData.keep = true;
  for (const o of [m, e, p]) ((o.frustumCulled = false), (o.renderOrder = o === m ? 0.29 : 0.31), W.g.add(o));
  m.position.y = -0.67;
  e.position.y = -0.6;
  p.position.y = -0.57;
  if (W.fish[0]) W.fish[0].visible = false; // it is not that one. It has eaten that one
  const s = { a: 2.4, r: 17, eye: 0, sz: 0.62 };
  W.lives.push({
    o: m,
    fn(o, t, dt) {
      const at = Math.atan2(N.x / 1.35, N.z),
        near = N.on && N.still > 1.6 && hypot(N.x / 11, N.z / 7.6) > 0.72,
        d = Math.atan2(sin(at - s.a), cos(at - s.a));
      s.a += (near ? clamp(d * 1.2, -0.55, 0.55) : 0.07) * dt;
      s.r = damp(s.r, near && abs(d) < 0.5 ? 12.6 : 17.5, 0.9, dt);
      s.eye = damp(s.eye, near && abs(d) < 0.3 ? 1 : 0, near ? 1.6 : 6, dt);
      const x = sin(s.a) * s.r * 1.22,
        z = cos(s.a) * s.r * 0.86,
        face = near ? s.a + PI + 0.5 : s.a + PI / 2;
      s.f = (s.f ?? face) + Math.atan2(sin(face - (s.f ?? face)), cos(face - (s.f ?? face))) * min(1, dt * 1.4);
      o.position.x = x;
      o.position.z = z;
      o.rotation.y = s.f + PI + 0.1 * sin(t * 0.9);
      o.scale.set(s.sz * (1 + 0.05 * sin(t * 1.8)), 1, s.sz);
      const ex = x + sin(s.f) * 2.1 * s.sz + cos(s.f) * 0.6,
        ez = z + cos(s.f) * 2.1 * s.sz - sin(s.f) * 0.6,
        b = s.eye * (t % 4.1 < 0.13 ? 0.08 : 1);
      e.position.x = p.position.x = ex;
      e.position.z = p.position.z = ez;
      const l = hypot(N.x - ex, N.z - ez) || 1;
      p.position.x += (0.26 * (N.x - ex)) / l;
      p.position.z += (0.18 * (N.z - ez)) / l;
      e.scale.set(1, 1, max(0.001, b * 0.8));
      p.scale.set(1, 1, max(0.001, b * 0.8));
      e.visible = p.visible = s.eye > 0.03;
      W.seen = s.eye;
    },
  });
}

// ================================================================ the thing by the edge. (k, P) builds it standing on the ground, about as big as you
const wood = 0xb8643e;
export const THINGS = {
  // ---- what is always there
  pad(k, P) {
    k.add(cyl(1, 1, 16), mix(P.prop, 0x3fae5a, 0.6), { p: [0, 0, 0], s: [0.78, 0.07, 0.62] });
    k.add(cone(7), P.prop2, { p: [0.3, 0.06, 0.1], s: [0.2, 0.34, 0.2] });
  },
  candle(k, P) {
    k.add(cyl(0.9, 1, 9), P.prop2, { s: [0.24, 0.85, 0.24] });
    k.add(orb(8, 5), P.prop2, { p: [0.12, 0.1, 0.1], s: [0.3, 0.1, 0.24] });
  },
  spool(k, P) {
    k.add(spun('spool', PTS.spool, 14), P.prop2, { s: 1.05 });
    k.add(cyl(1, 1, 12), 0xffffff, { p: [0, 0.2, 0], s: [0.43, 0.42, 0.43] });
  },
  lamp(k, P) {
    lantern(k, 0, 0.5, 0, 0.62, P);
  },
  dish(k) {
    k.add(spun('bowl', PTS.bowl, 14), 0xffffff, { s: [0.95, 0.6, 0.95] });
  },
  cup(k) {
    k.add(spun('jar', PTS.jar, 12), 0xe8774c, { s: 0.95 });
    k.add(hoop(0.13, TAU, 12), 0xe8774c, { p: [0.5, 0.42, 0], s: 0.22 });
  },
  cabbage(k) {
    for (let i = 0; i < 6; i++) k.add(orb(8, 6), i % 2 ? 0x6fcf5a : 0x3fae5a, { p: [sin(i * 1.05) * 0.4, 0.26, cos(i * 1.05) * 0.4], s: [0.34, 0.34, 0.12], r: [-0.75, i * 1.05, 0, 'YXZ'] }); // prettier-ignore
    k.add(orb(9, 7), 0xb8f08a, { p: [0, 0.34, 0], s: 0.34 });
  },
  nails(k, P) {
    k.add(cyl(1, 1, 12), P.prop2, { s: [0.42, 0.55, 0.42] });
    for (let i = 0; i < 6; i++) k.add(cyl(1, 1, 5), 0xdfe8f4, { p: [0.2 * sin(i * 2), 0.4, 0.2 * cos(i * 2)], s: [0.035, 0.5, 0.035], r: [0.3 * cos(i * 2), 0, -0.3 * sin(i * 2)] }); // prettier-ignore
  },
  shell(k, P) {
    k.add(spun('whelk', [[0, 0], [0.4, 0.05], [0.46, 0.26], [0.3, 0.42], [0.32, 0.5], [0.18, 0.66], [0.19, 0.72], [0, 0.98]], 12), P.prop2, { r: [0, 0, 0.5], s: 0.95 }); // prettier-ignore
  },
  // ---- and what is only there sometimes
  frog(k, P) {
    THINGS.pad(k, P);
    k.add(orb(12, 9), 0x7fd84a, { p: [0, 0.3, 0], s: [0.46, 0.32, 0.4] });
    for (const e of [-1, 1]) {
      k.add(orb(9, 7), 0xffffff, { p: [e * 0.2, 0.6, 0.12], s: 0.15, glow: 1 });
      k.add(orb(6, 5), INK, { p: [e * 0.2, 0.61, 0.24], s: 0.07, glow: 1 });
      k.add(orb(8, 6), 0x5fb83a, { p: [e * 0.42, 0.14, -0.05], s: [0.16, 0.13, 0.3] });
    }
  },
  sock(k) {
    k.add(cyl(1, 1, 9), 0xff4f6b, { p: [0, 0.2, 0], s: [0.17, 0.6, 0.17] });
    k.add(orb(9, 7), 0xffffff, { p: [0.16, 0.16, 0], s: [0.34, 0.17, 0.17] });
    for (const y of [0.42, 0.62]) k.add(cyl(1, 1, 9), 0xffffff, { p: [0, y, 0], s: [0.185, 0.08, 0.185] });
  },
  egg(k, P) {
    for (let i = 0; i < 9; i++) k.add(cone(3), i % 2 ? wood : P.line, { p: [0.4 * sin(i * 0.7), 0.05, 0.4 * cos(i * 0.7)], s: [0.06, 0.7, 0.06], r: [1.35 * cos(i * 0.7) + 0.2, 0, -1.35 * sin(i * 0.7)] }); // prettier-ignore
    k.add(orb(12, 9), 0xfff6e4, { p: [0, 0.42, 0], s: [0.33, 0.43, 0.33] });
    for (let i = 0; i < 4; i++)
      k.add(orb(6, 4), 0xff9a5c, { p: [0.24 * sin(i * 1.7), 0.35 + 0.1 * i, 0.28 * abs(cos(i * 1.7))], s: 0.06, glow: 1 });
  },
  post(k, P) {
    k.add(cyl(0.9, 1, 8), wood, { s: [0.2, 1.75, 0.2] });
    k.add(cyl(1, 1, 8), P.prop2, { p: [0, 1.1, 0], s: [0.23, 0.26, 0.23] });
    for (const e of [-1, 1])
      k.add(cyl(0.7, 1, 5), wood, { p: [0, 1.0 + 0.2 * e, 0], s: [0.07, 0.75, 0.07], r: [0.4, 0, -e * 1.3] });
  },
  gap(k, P) {
    k.add(orb(10, 5), mix(P.line, P.edge, 0.3), { s: [0.5, 0.08, 0.36] });
    k.add(cyl(1, 1, 5), wood, { p: [0.55, 0, 0.1], s: [0.05, 0.55, 0.05] });
    k.add(box(), 0xfff6e4, { p: [0.55, 0.58, 0.12], s: [0.52, 0.3, 0.05] });
  },
  match: (k, P) => THINGS.candle(k, P),
  lid(k) {
    k.add(spun('pot', PTS.pot, 14), 0x3b57b0, { s: 0.62 });
  },
  ship(k, P) {
    k.add(cyl(0.8, 1, 7), P.prop, { s: [0.12, 1.3, 0.12] });
    lantern(k, 0, 1.6, 0, 0.44, P);
  },
  bow(k, P) {
    for (const e of [-0.6, 0.6]) k.add(cyl(0.8, 1, 6), P.prop, { p: [e, 0, 0], s: [0.09, 2.2, 0.09] });
    k.add(box(), P.prop, { p: [0, 2.2, 0], s: [1.5, 0.14, 0.18] });
    k.add(spun('bellx', [[0, 1], [0.3, 0.94], [0.5, 0.5], [0.62, 0.1], [0.85, -0.12], [0.7, -0.12], [0, 0]], 12), 0xffc400, { p: [0, 1.42, 0], s: 0.7, sway: 1.2, base: 2.2 }); // prettier-ignore
  },
  shuttle(k) {
    k.add(orb(12, 7), 0xffc400, { p: [0, 0.3, 0], s: [0.85, 0.22, 0.26] });
    k.add(orb(9, 6), 0xff7fb4, { p: [0, 0.36, 0.14], s: [0.42, 0.14, 0.14], glow: 1 });
  },
  halves(k) {
    for (const e of [-1, 1]) {
      k.add(
        new THREE.CylinderGeometry(0.44, 0.44, 0.12, 16, 1, false, e > 0 ? 0 : PI, PI).rotateX(PI / 2),
        e > 0 ? 0xff7fb4 : 0xffffff,
        { p: [e * 0.2, 0.44, 0] },
      );
      for (const y of [-0.13, 0.13]) k.add(orb(6, 4), INK, { p: [e * 0.36, 0.44 + y, 0.06], s: 0.055, glow: 1 });
    }
  },
  scale(k) {
    k.add(orb(12, 9), 0xffa51f, { p: [0, 0.75, 0], s: [0.62, 0.42, 0.26] });
    k.add(cone(3), 0xff7a2f, { p: [-0.85, 0.75, 0], s: [0.36, 0.5, 0.1], r: [0, 0, -PI / 2] });
    k.add(orb(8, 6), 0xffffff, { p: [0.36, 0.86, 0.2], s: 0.12, glow: 1 });
    k.add(orb(6, 5), INK, { p: [0.39, 0.86, 0.3], s: 0.06, glow: 1 });
    for (let i = 0; i < 5; i++)
      k.add(cyl(1, 1, 4), 0xff7fb4, { p: [-0.6 + i * 0.3, 0, 0.3], s: [0.025, 1.5, 0.025], r: [0, 0, 0.5 * (i % 2 ? 1 : -1)] });
  },
  warm(k, P) {
    lantern(k, 0, 0.5, 0, 0.62, { ...P, lamp: mix(P.prop, 0x8aa0b0, 0.45) });
  },
  tooth(k, P) {
    k.add(orb(12, 8), 0xd9efe0, { p: [0, 0.5, 0], s: [0.8, 0.62, 0.7] });
    k.add(orb(9, 7), P.out, { p: [0.1, 0.62, 0.56], s: [0.26, 0.28, 0.16], glow: 1 });
    lantern(k, 0.1, 0.6, 0.66, 0.17, P);
    for (let i = 0; i < 4; i++)
      k.add(cone(4), 0xffffff, { p: [-0.3 + i * 0.2, 0.12, 0.6], s: [0.07, 0.26, 0.07], r: [PI, 0, 0] });
  },
  boat(k) {
    k.add(cone(4), 0xffffff, { p: [0, 0.18, 0], s: [0.3, 0.55, 0.12] });
    for (const e of [-1, 1]) k.add(cone(3), 0xf0f4ff, { p: [e * 0.34, 0.12, 0], s: [0.3, 0.5, 0.2], r: [0, 0, -e * 1.25] });
    k.add(box(), 0xffffff, { p: [0, 0.12, 0], s: [0.7, 0.16, 0.3] });
    k.add(cone(5), 0xffc93d, { p: [0.2, 0.22, 0.12], s: [0.07, 0.24, 0.07], glow: 1 });
  },
  crumb: (k) => THINGS.dish(k),
  handle(k) {
    for (let i = 0; i < 7; i++) k.add(spun('dish', [[0, 0], [0.5, 0], [1.15, 0.28], [1.1, 0.34], [0.5, 0.12], [0, 0.1]], 16), [0xfff0dc, 0x6f9cff, 0xffc98a, 0xf39a6a][i % 4], { p: [0.05 * sin(i * 2) + 0.02 * i, i * 0.24, 0], s: [0.55, 0.85, 0.55], r: [0, 0, 0.05 * sin(i * 3)] }); // prettier-ignore
  },
  jar(k) {
    k.add(
      spun(
        'big',
        [
          [0, 0],
          [1.6, 0],
          [2.3, 1.2],
          [2.2, 2.3],
          [1.3, 3.3],
          [1.1, 3.8],
          [1.4, 4.1],
          [0, 4.0],
        ],
        26,
      ),
      0x5f84ea,
      { s: 0.42 },
    );
    k.add(poly([[-0.45, 0], [0.45, 0], [0.45, 0.9], [0.3, 1.35, 0, 1.4], [-0.3, 1.35, -0.45, 0.9]]), 0xffd86a, { p: [0.1, 0.06, 0.98], s: 0.56, glow: 1 }); // prettier-ignore
  },
  snail(k) {
    k.add(orb(12, 7), 0xffc4a0, { p: [0.1, 0.14, 0], s: [0.72, 0.16, 0.26] });
    k.add(orb(12, 9), 0xe2508c, { p: [-0.1, 0.5, 0], s: [0.42, 0.42, 0.3] });
    k.add(hoop(0.16, TAU, 16), 0xffd23d, { p: [-0.1, 0.5, 0.2], s: 0.25 });
    for (const e of [-0.08, 0.08]) {
      k.add(cyl(1, 1, 5), 0xffc4a0, { p: [0.62, 0.2, e], s: [0.035, 0.5, 0.035], r: [0, 0, -0.3] });
      k.add(orb(6, 5), INK, { p: [0.77, 0.7, e], s: 0.07, glow: 1 });
    }
  },
  outline(k, P) {
    // drawn on the floor, about your size
    const c = mix(P.prop, 0x2b3aa0, 0.6),
      L = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * TAU;
      L.push([sin(a) * (0.95 + 0.42 * max(0, sin(a * 8))), cos(a) * (0.95 + 0.42 * max(0, sin(a * 8)))]);
    }
    k.add(ribbon(L, 0.07), c, { p: [0, 0.05, 0], r: [-PI / 2, 0, 0], glow: 1 });
  },
  hole(k, P) {
    for (const e of [-1.3, 1.3]) k.add(cyl(0.8, 1, 6), P.prop, { p: [e, -0.3, -0.5], s: [0.13, 1.9, 0.13] });
    k.add(orb(9, 5), P.out, { p: [0, 0, 0], s: [0.26, 0.05, 0.22], glow: 1 });
  },
  bottle(k) {
    k.add(
      spun(
        'bot',
        [
          [0, 0],
          [0.3, 0],
          [0.32, 0.6],
          [0.12, 0.86],
          [0.12, 1.16],
          [0, 1.16],
        ],
        12,
      ),
      0x3fc0a0,
      { p: [0.45, 0.3, 0], r: [0, 0, 1.35], s: 0.95 },
    );
    k.add(cyl(1, 1, 7), wood, { p: [-0.62, 0.55, 0], s: [0.1, 0.2, 0.1], r: [0, 0, 1.35] });
    k.add(cyl(1, 1, 8), 0xfff6e4, { p: [0.3, 0.32, 0.06], s: [0.12, 0.5, 0.12], r: [0, 0, 1.35], glow: 1 });
  },
};
const PLAIN = {
  reeds: 'pad',
  abbey: 'candle',
  weir: 'spool',
  deep: 'lamp',
  stair: 'dish',
  wheel: 'cup',
  glass: 'cabbage',
  boards: 'nails',
};
export const SHAPE = { cup: 'jar', house: 'snail', pencil: 'outline', feather: 'hole', cork: 'bottle' }; // where a pin is not called what it looks like
// where: round to the back and a little to one side, where you go anyway. Which side is different in every room
export const spotOf = (id, v, A) => {
  const a = (((id.length * 7 + (v === 'm' ? 5 : v * 3)) % 2 ? 1 : -1) * (0.52 + 0.13 * ((id.charCodeAt(1) + (v === 'm' ? 1 : v)) % 4))),
    X = (A && A.x) || 11,
    Z = (A && A.z) || 7.6;
  return [sin(a) * X * 0.93, -cos(a) * Z * 0.93];
}; // prettier-ignore

// ================================================================ all of it
export class Places {
  constructor(c) {
    this.c = c; // play(k, o), fx, find(key, id): is something hidden here
    AIRS.live = (W, id, P, air) => this.build(W, id, P, air);
  }
  build(W, id, P, air) {
    W.lives = [];
    W.dim = W.seen = 0;
    W.pour = null;
    this.W = W;
    this.thing = null;
    this.a0 = null;
    if (W.calm && !W.lively) W.lively = 0;
    const v = W.v,
      f = LIVES[id] || (PAL[id] && ROOMSET[id] && !['tide', 'under', 'jar'].includes(id) ? LIVES.coast : null);
    if (!f) return;
    f.call({}, W, P, v, air);
    large(W, P, id);
    this.P = P;
  }
  // the thing by the edge. Put there when the fight is, because only then is it known what ground there is. q: something hidden, or nothing
  put(id, v, A, q) {
    this.clear();
    const W = this.W;
    if (!W || !W.lives || !this.P) return;
    const kind = q ? SHAPE[q.id] || q.id : PLAIN[id] || 'shell',
      k = new Kit(),
      g = new THREE.Group(),
      [x, z] = q && q.at ? q.at : spotOf(id, v, A);
    THINGS[kind](k, this.P);
    g.add(k.mesh());
    g.position.set(x, 0, z);
    W.g.add(g);
    this.thing = { g, x, z, kind, q, w: 0, v: 0, t: 0, gone: 0, k: 1, flame: null };
    if (kind === 'candle' || kind === 'match') {
      const f = new Kit();
      f.add(cone(6), 0xffc400, { s: [0.13, 0.42, 0.13], glow: 1, sway: 1.6 });
      const m = f.mesh();
      m.position.y = 0.86;
      g.add(m);
      this.thing.flame = m;
    }
    if (kind === 'lid') {
      const f = new Kit();
      f.add(orb(14, 7), 0xff6f4e, { s: [0.72, 0.17, 0.72] }).add(orb(8, 6), 0xffc400, { p: [0, 0.2, 0], s: 0.12 });
      const m = f.mesh();
      m.position.y = 0.72;
      g.add(m);
      this.thing.lid = m;
    }
    return this.thing;
  }
  clear() {
    const T = this.thing;
    this.thing = null;
    if (!T) return;
    T.g.parent && T.g.parent.remove(T.g);
    T.g.traverse((o) => o.geometry && o.geometry.dispose());
  }
  // it has been cut, or walked into. a: which way
  poke(a = 0, hard = 1) {
    const T = this.thing;
    if (!T || T.gone) return;
    T.v += 7 * hard;
    T.a = a;
    T.out = T.flame ? 1.6 : 0;
    const fx = this.c.fx,
      wet = T.kind === 'pad' || T.kind === 'frog';
    this.c.play(wet ? 'wsplash' : { lamp: 'ward', warm: 'ward', dish: 'lid', crumb: 'lid', cup: 'lid', handle: 'lid', lid: 'lid', spool: 'knock', nails: 'lid', bow: 'wbell' }[T.kind] || 'knock', { x: T.x, n: T.kind === 'bow' ? 2 : 5 }); // prettier-ignore
    fx.burst(T.x, 0.4, T.z, 7, a, 2.4, 4, wet ? 0xffffff : this.P.line, { up: 4, s: 0.08, T: 0.5 });
  }
  // it is done with. how: hop (away, over the edge), up, or only down
  leave(how = 'hop') {
    if (this.thing) ((this.thing.gone = 0.001), (this.thing.how = how));
  }
  update(t, dt) {
    const W = this.W;
    N.loud = max(0, N.loud - dt * 0.9);
    if (N.won >= 0) N.won += dt;
    if (!W || !W.lives || W.g !== this.at) {
      this.at = W && W.g;
      if (!W || !W.lives) return;
    }
    const T0 = W.calm ? 20 : t,
      d0 = W.calm ? 0 : dt;
    for (const m of W.lives) m.fn(m.o, T0, d0);
    const T = this.thing;
    if (!T) return;
    T.t += dt;
    // a spring, and a bad one
    T.v += (-120 * T.w - 7 * T.v) * dt;
    T.w += T.v * dt;
    const a = T.a || 0,
      g = T.g;
    g.rotation.set(T.w * 0.5 * cos(a), 0, -T.w * 0.5 * sin(a));
    g.scale.set(1 + 0.1 * T.w, 1 - 0.12 * abs(T.w), 1 + 0.1 * T.w);
    if (T.kind === 'sock') {
      // it goes about on the wind, and never quite off the edge
      T.x = 7.5 * sin(t * 0.42 + 1);
      T.z = -2.2 + 3.4 * sin(t * 0.61);
      g.position.set(T.x, 0.7 + 0.5 * sin(t * 2.3), T.z);
      g.rotation.set(sin(t * 3), t * 1.7, sin(t * 2.1));
    } else if (T.kind === 'shuttle') g.position.x = T.x + 0.5 * sin(t * 2.4);
    else if (T.kind === 'snail' && !T.gone) ((T.x += dt * 0.12), (g.position.x = T.x), (g.scale.x *= 1 + 0.07 * sin(t * 3)));
    else if (T.kind === 'frog') g.scale.y *= 1 + 0.05 * sin(t * 4);
    else if (T.kind === 'halves' && T.q && T.roll) g.rotation.y += T.roll * dt;
    if (T.flame) {
      T.out = max(0, (T.out || 0) - dt);
      T.flame.visible = !T.out;
    }
    if (T.lid) {
      const j = T.gone ? 0 : max(0, sin(t * 6)) * max(0, sin(t * 0.8));
      T.lid.position.y = 0.72 + 0.4 * j + 0.5 * abs(T.w);
      T.lid.rotation.z = 0.35 * j * sin(t * 15) + T.w;
    }
    if (T.gone) {
      const u = (T.gone += dt);
      if (T.how === 'hop')
        g.position.set(T.x * (1 + 0.42 * u), 3.4 * sin(min(1, u / 0.7) * PI) - max(0, u - 0.7) * 6, T.z * (1 + 0.5 * u));
      else if (T.how === 'up') g.position.set(T.x + sin(u * 3), u * u * 5, T.z - u);
      else if (T.how === 'in') g.scale.setScalar(max(0.001, 1 - u * 1.6));
      if (u > 1.6) this.clear();
    }
  }
}
// ================================================================ the room in the jar, that nobody mentions
PAL.jar = { floor: 0xffe9bc, line: 0xf0bf7c, edge: 0x2f4fc0, water: 0x5f84ea, wave: 0x6b90f0, fog: 0x5f84ea, sun: 0xffe27a, sh: 0x4a2a6a, out: 0x1b0d2b, prop: 0x2a3f9c, prop2: 0xff7a4a }; // prettier-ignore
ROOMSET.jar = [
  {
    fg: 'shell', sun: [0, 15, 5], floor: `float r=length(v*vec2(1.,1.4));p=L(fract(r*.7)-.5,.03);p=max(p,L(fract(atan(v.x,v.y*1.4)*3.)-.5,.03)*step(5.2,r)*step(r,6.6));s=.35*step(r,2.1);`,
    build(k, f, R, P, W) {
      // the inside of the glaze, a shelf, a stove about so big, a bed made of a sock
      f.add(poly([[-34, -4], [34, -4], [34, 22], [-34, 22]]), P.fog, { p: [0, 0, -9.4], haze: -9 });
      for (let i = 0; i < 7; i++) f.add(ribbon([[-26, 0], [-12, 0.7], [0, 0.95], [12, 0.7], [26, 0]], 0.16), mix(P.fog, i % 2 ? 0xffffff : 0x2a3f9c, 0.22), { p: [0, -0.4 + i * 1.5, -9.3], haze: -9 });
      k.add(box(), wood, { p: [-4.6, 2.3, -7.6], s: [4.4, 0.18, 0.9] });
      for (let i = 0; i < 6; i++) k.add(spun('jar', PTS.jar, 12), [0xff7a4a, 0xfff0dc, 0x86e0c0][i % 3], { p: [-6.3 + i * 0.7, 2.4, -7.6], s: 0.42 + 0.1 * (i % 2) });
      k.add(cyl(1, 1, 12), 0x3b3f58, { p: [4.8, -0.1, -7.4], s: [0.9, 1.5, 0.9] });
      k.add(cyl(1, 1, 8), 0x3b3f58, { p: [4.8, 1.3, -7.6], s: [0.2, 6, 0.2] });
      k.add(box(), 0xffa02f, { p: [4.8, 0.6, -6.5], s: [0.7, 0.5, 0.1], glow: 1 });
      k.add(spun('pot', PTS.pot, 12), 0xff7a4a, { p: [4.8, 1.4, -7.3], s: 0.5 });
      W.steam.push([4.8, 2.1, -7.3, 0.5]);
      k.add(orb(14, 9), 0xff4f6b, { p: [-0.4, 0.2, -8], s: [1.7, 0.5, 0.8] });
      k.add(orb(10, 7), 0xffffff, { p: [-1.7, 0.45, -8], s: [0.6, 0.36, 0.6] });
      hat(k, 1.9, 1.7, -8.2, 0.5, 0x23c7c0);
      k.add(cyl(1, 1, 5), wood, { p: [1.9, 0, -8.3], s: [0.07, 1.8, 0.07] });
      lantern(k, 0, 4.2, -5.6, 0.6, P);
      W.perch = [];
    },
  },
]; // prettier-ignore
void sword;
void V;
void G;
