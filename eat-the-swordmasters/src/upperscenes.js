// The staged parts above the chair: moving it, and the end. Same machinery as scenes.js. The end is as long as the stair is: it reads
// the beats that uppertalk.js wrote for this player, and shows whoever is really there on each floor, and what is left of whoever is not.
import * as THREE from 'three';
import { C, clamp, lerp, damp, TAU } from './gfx.js';
import { SCENES } from './scenes.js';
import { spun, sword, box, cyl, orb, disc, cone, hoop, poly } from './kit.js';
import { HAT, PTS } from './rooms.js';
import { PAL } from './world.js';
import { rest, spin } from './upperlands.js';
import { echoRig } from './rigs.js';
import { make as sound } from './uppersound.js';
const { sin, cos, PI, max, min, floor, abs } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u));
const shadow = (r, on) => {
  for (const g of [r.g, r.w]) g.traverse((o) => o.material && o.material.stencilWrite && (o.visible = on));
};
// there are two of the Twice-Born, and the other one stands wherever o.ex, o.ez and o.ea say
const twin = (S, o) => {
  const q = { ...o };
  for (const [k, f] of Object.entries({ x: 'ex', z: 'ez', a: 'ea' })) Object.defineProperty(q, k, { get: () => o[f], set() {} });
  S.cast.push({ r: echoRig(S.scene), o: q });
  return o;
};
const idler = (k) => ['puppet', 'lamp', 'moth', 'horse', 'clock', 'clay', 'grower', 'onion', 'kid', 'skit', 'nobody', 'pell', 'her', 'chick'].includes(k); // prettier-ignore
const wide = (k) => ({ abbot: 3.6, cook: 3.1, house: 3.6, horse: 3.2, pen: 3.2, grower: 3.6, clay: 3.0, onion: 2.9, clock: 2.6, joiner: 2.8, toad: 3.4, kid: 1.3, pell: 1.5 })[k] || 2.2; // prettier-ignore
// a plank with somebody at each end. e: the joiner's own object
const plank = (S) =>
  S.prop((k) => {
    k.add(box(), 0xffdc96, { s: [4.6, 0.15, 0.62] });
    for (const z of [-0.16, 0.14]) k.add(box(), 0xe9ab62, { p: [0.2 * z, 0.08, z], s: [3.9, 0.02, 0.04], glow: 1 });
  });
const hammer = (k, x, y, z, r) => {
  k.add(cyl(1, 1, 8), 0xc97a4a, { p: [x, y, z], s: [0.07, 1.3, 0.07], r });
  k.add(box(), 0x56689a, { p: [x + 1.25 * -sin(r[2]), y + 1.25 * cos(r[2]), z], s: [0.62, 0.3, 0.3], r });
};
// one blow with something heavy, starting at `at`
const blow = (S, at, x, z, big = 0.6) => {
  const q = S.q,
    u = S.t - at;
  if (u < 0 || u > 0.75) return;
  q.st = 'atk';
  q.t = u;
  q.combo = 2;
  q.c = { pre: 0.26, act: 0.1, rec: 0.3, a: 1.2, r: 2, heavy: 1 };
  if (S.once(at + 0.32)) {
    S.play('boom');
    S.world.impact(x, z, big);
    S.fx.burst(x, 0.3, z, 12, 0, TAU, 3, 0xffdc96, { up: 5, s: 0.1, T: 0.7 });
    S.you().kick(3);
  }
};
// ------------------------------------------------ what is left, for the ones who are not there
const RELIC = {
  onion: (k) => {
    for (const e of [-1, 1]) k.add(cyl(0.8, 1, 7), 0xd88a4a, { p: [e * 1.5, 0, 0], s: [0.1, 3, 0.1] });
    k.add(cyl(1, 1, 5), 0xfff4dc, { p: [1.5, 2.9, 0], s: [0.025, 3, 0.025], r: [0, 0, PI / 2] });
    k.add(spun('coat', [[0.16, 1.3], [0.4, 1.0], [0.72, 0.4], [0.62, 0]], 10), 0xe2508c, { p: [0, 1.5, 0], s: [0.9, 1.05, 0.35], sway: 0.9, base: 2.9 }); // prettier-ignore
  },
  grower: (k) => {
    k.add(spun('ftub', [[0, 0], [0.55, 0], [0.72, 0.8], [0.85, 0.82], [0.85, 1.05], [0.7, 1.05], [0, 0.95]], 18), 0xe0603c, { p: [0, 0, 0], s: 0.9 }); // prettier-ignore
    k.add(cyl(0.7, 1, 7), 0x2a8a50, { p: [0, 0.8, 0], s: [0.09, 1.5, 0.09], sway: 0.3, base: 0.8 });
    k.add(disc(18), 0xffc22f, { p: [0, 2.4, 0.1], s: 0.55, sway: 0.3, base: 0.8, glow: 1 });
    k.add(disc(16), 0x5a2440, { p: [0, 2.4, 0.13], s: 0.32, sway: 0.3, base: 0.8, glow: 1 });
    for (const e of [-1, 1]) k.add(orb(9, 6), 0x3fae5a, { p: [e * 0.45, 1.5, 0], s: [0.45, 0.1, 0.24], r: [0, 0, e * 0.5], sway: 0.3, base: 0.8 }); // prettier-ignore
  },
  clay: (k) => {
    k.add(spun('up1', [[0, 0], [0.3, 0], [0.34, 0.1], [0.58, 0.44], [0.62, 0.6], [0.5, 0.6], [0, 0.4]], 14), 0x6f9cff, { p: [0, 0, 0], s: 1.1 }); // prettier-ignore
    k.add(hoop(0.16, PI * 1.1, 14), 0x6f9cff, { p: [-0.62, 0.36, 0], s: 0.3, r: [0, 0, PI / 2] });
  },
  clock: (k) => {
    k.add(cyl(1, 1, 30), 0xffc93d, { p: [0, 0.9, 0], s: [0.92, 0.3, 0.92], r: [PI / 2 - 0.18, 0, 0.15] });
    k.add(disc(30), 0xfff4dc, { p: [0.0, 0.86, 0.31], s: 0.78, r: [-0.18, 0, 0.15], glow: 1 });
    k.add(box(), 0x1c0a26, { p: [0.0, 0.56, 0.34], s: [0.07, 0.62, 0.02], r: [-0.18, 0, 0.12], glow: 1 });
    k.add(box(), 0x1c0a26, { p: [0.12, 0.7, 0.34], s: [0.09, 0.4, 0.02], r: [-0.18, 0, 0.7], glow: 1 });
  },
  first: (k) => {
    k.add(box(), 0xe0283f, { p: [0, 0.75, 0], s: [1.2, 0.16, 1.1] });
    k.add(box(), 0xe0283f, { p: [0, 1.9, 0.5], s: [1.2, 2.3, 0.15] });
    for (const x of [-0.5, 0.5]) for (const z of [-0.45, 0.45]) k.add(box(), 0xe0283f, { p: [x, 0.36, z], s: [0.14, 0.7, 0.14] });
  },
  lamp: (k) => {
    k.add(cyl(0.8, 1, 7), 0x072236, { p: [0, 0, 0], s: [0.12, 3.1, 0.12] });
    k.add(hoop(0.14, PI, 14), 0x072236, { p: [0.45, 3.05, 0], s: 0.45 });
  },
  moth: (k) => {
    k.add(box(), 0xc21d3a, { p: [0, 0.55, 0], s: [0.9, 0.16, 0.9] });
    k.add(box(), 0xc21d3a, { p: [0, 1.15, -0.42], s: [0.9, 1.1, 0.14] });
    for (const x of [-0.36, 0.36]) for (const z of [-0.36, 0.36]) k.add(box(), 0x1c0a26, { p: [x, 0.24, z], s: [0.09, 0.5, 0.09] });
    k.add(box(), 0xfff4dc, { p: [0, 0.66, 0.05], s: [0.4, 0.03, 0.55], r: [0, 0.2, 0], glow: 1 });
  },
  thread: (k) => {
    for (const e of [-1, 1]) {
      k.add(spun('spool', PTS.spool, 14), e > 0 ? 0xff4f8b : 0x7de3ff, { p: [e * 0.8, 0, 0], s: 0.95 });
      k.add(hoop(0.4, TAU, 16), e > 0 ? 0xffa6c4 : 0xc8f4ff, { p: [e * 0.8, 0.38, 0], s: 0.32, r: [PI / 2, 0, 0] });
    }
  },
  puppet: (k) => {
    k.add(orb(12, 8), 0xb5733c, { p: [0, 0.16, 0.12], s: [0.26, 0.16, 0.44] });
    k.add(cyl(0.8, 1, 8), 0xb5733c, { p: [0, 0.2, -0.1], s: [0.12, 0.6, 0.12] });
    k.add(orb(8, 6), 0xffc93d, { p: [0, 0.84, -0.1], s: 0.14 });
  },
  abbot: (k) => {
    for (let i = 0; i < 5; i++) k.add(orb(12, 5), i % 2 ? 0xffb65c : 0xffd9a0, { p: [-0.9 + i * 0.45, 0.12 + 0.1 * (i % 2), 0.2 * sin(i * 3)], s: [0.5, 0.12, 0.42], r: [0.3 * sin(i), i, 0.4 * cos(i * 2)] }); // prettier-ignore
  },
  cook: (k) => {
    k.add(spun('pot', PTS.pot, 18), 0x3b57b0, { s: 0.95 });
    k.add(spun('potlid', [[0, 0.42], [0.3, 0.4], [0.9, 0.2], [1.12, 0], [0, 0]], 18), 0x3b57b0, { p: [0, 1.18, 0], s: 0.95 });
    k.add(orb(8, 6), 0xffc93d, { p: [0, 1.66, 0], s: 0.13 });
  },
  reed: (k) => {
    for (const [x, z] of [[0, 0.5], [-0.42, 0.1], [0.42, 0.1], [0, -0.3]]) k.add(box(), 0xc4704f, { p: [x * 0.7, 0.03, z], s: [0.12, 0.03, 0.75], r: [0, x * -1.4, 0] }); // prettier-ignore
    k.add(cone(4), 0xff3b2f, { p: [1.0, 0.05, -0.2], s: [0.1, 1.1, 0.04], r: [0.2, 0.4, -1.2] });
  },
  toad: (k) => k.add(orb(14, 9), 0x8a9a7a, { p: [0, 0.3, 0], s: [1.2, 0.62, 0.95] }),
}; // prettier-ignore

// ------------------------------------------------ the chair. d: { ate }
SCENES.chairs = (S, i, d) => {
  const { world: W, q } = S;
  S.clear();
  W.set('stair', 0, 'first');
  W.dry(false);
  W.hush(i ? 0xffc98a : 0xff8a80, 0.9, 0xfff4dc);
  W.sun.position.set(i ? 2 : -13, i ? 9 : 14, -60);
  shadow(S.you(), true);
  const WALL = 0x7a1034,
    P = PAL.stair,
    B = PAL.boards;
  S.prop((k) => {
    // the top of the stair, from nearer than anybody usually gets
    k.add(box(), P.floor, { p: [0, -0.3, 0], s: [40, 0.6, 9] });
    k.add(box(), P.line, { p: [0, 0.01, 1.5], s: [40, 0.02, 0.1], glow: 1 });
    // two scratches, a good deal older than you are
    for (const e of [-1, 1]) for (let j = 0; j < 3; j++) k.add(box(), P.edge, { p: [2.0 + 0.25 * j, 0.012, -1.5 + e * 0.62 + 0.03 * j], s: [2.5 - 0.5 * j, 0.012, 0.045], r: [0, 0.05 * e, 0], glow: 1 }); // prettier-ignore
    // and behind it, wood
    for (let n = 0; n < 9; n++)
      k.add(box(), n % 2 ? B.floor : B.line, { p: [0, 0.18 + n * 0.46, -3.0 - n * 0.9], s: [3.4, 0.46, 0.95] });
    for (const e of [-1, 1]) {
      k.add(box(), WALL, { p: [e * 3.1, 3.0, -2.7], s: [2.7, 7, 0.6] });
      k.add(box(), 0x9c1638, { p: [e * 11.5, 3.0, -2.9], s: [14.2, 7, 0.4] });
    }
    k.add(box(), WALL, { p: [0, 6.1, -2.7], s: [8.9, 1.1, 0.6] });
  });
  // it has little wheels
  const c = S.prop((k) => {
    RELIC.first(k);
    for (const x of [-0.5, 0.5]) for (const z of [-0.45, 0.45]) k.add(orb(9, 7), 0xffc93d, { p: [x, 0.07, z], s: 0.12 });
  });
  c.rotation.y = PI;
  S.fn = (t) => {
    const pt = S.portrait(),
      u = i ? 1 : ease((t - 0.7) / 1.7);
    c.position.set(lerp(0, 3.0, u) + (i ? 0.0 : 0), 0, -1.5);
    if (!i) {
      q.x = lerp(-1.5, 1.35, u);
      q.z = -1.3;
      q.a = PI / 2;
      q.st = 'free';
      if (u > 0.02 && u < 0.98 && t % 0.3 < 0.017) S.play('step');
      if (S.once(0.75)) (sound(S, 'chair'), S.you().kick(-3));
      S.look(-0.4 + 0.05 * t, 2.0, 8.6 + (pt ? 6 : 0), 0.5, pt ? 1.0 : 2.0, -2);
      S.fit(0.6, 3.1, -1.5);
    } else {
      const g = ease((t - 0.4) / 3.2);
      q.x = lerp(1.0, 0, min(1, g * 2));
      q.z = lerp(-0.6, -2.0, g);
      q.a = PI;
      q.st = 'free';
      S.look(-1.2, 1.7 + 0.4 * g, 7.4 + (pt ? 6 : 0), 0.2, pt ? 2.0 : 3.0 + 0.8 * g, -3.5);
      S.fit(0, 3.0, -2);
    }
    // it comes out along the floor, and goes past you
    if (t % 0.1 < 0.017) S.fx.p((Math.random() - 0.5) * 2.4, 0.5 + Math.random(), -2.4, (Math.random() - 0.5) * 1.2, 1.2, 3.2, Math.random() < 0.5 ? 0xffdc96 : 0xffffff, 0.08, 1.3, 2.4); // prettier-ignore
  };
};

// ------------------------------------------------ the end. d: { id, B (beats), K (who and what) }
// everybody in a row on the top step, the wide ones at the ends, looking at the view. Returns how wide a row it was
const row = (S, L, z, a = PI) => {
  const R = L.slice().sort((x, y) => wide(y) - wide(x)),
    O = [];
  R.forEach((k, j) => (j % 2 ? O.push(k) : O.unshift(k)));
  const span = O.reduce((n, k) => n + (k === 'me' ? 2.1 : wide(k)) * 0.86, 0);
  let x = -span / 2;
  O.forEach((k, j) => {
    const w = (k === 'me' ? 2.1 : wide(k)) * 0.86;
    x += w / 2;
    if (k === 'me') S.me = x;
    else {
      const o = S.add(k, {
        x,
        z: z - 0.5 * (j % 2),
        a: a + 0.14 * sin(j * 5),
        st: idler(k) ? 'idle' : 'kneel',
        t: 2 + j * 0.3,
        d: {},
      });
      if (k === 'thread') twin(S, Object.assign(o, { x: x - 0.55, ex: x + 0.55, ez: z, ea: a - 0.2 }));
    }

    x += w / 2;
  });
  return span;
};
const look = (S, x, w, z, h, d, ly, lz, t = 0) => {
  const pt = S.portrait();
  S.look(x - 0.4 + 0.05 * t, h, d + (pt ? 6 : 0), x + 0.3, pt ? ly * 0.45 : ly, lz);
  S.fit(x, w, z);
};
const TOP = {
  // ---- One More
  fold(S, q) {
    S.prop((k) => {
      for (let i = 0; i < 6; i++) k.add(box(), i % 2 ? 0xffd84a : 0xf2c23a, { p: [1.25, 0.09 + i * 0.1, 0.4], s: [1.15, 0.09, 0.32], r: [0, 0.3 + 0.03 * sin(i * 3), 0] }); // prettier-ignore
      k.add(hoop(0.3, TAU, 16), 0xff3b2f, { p: [1.25, 0.34, 0.4], s: [0.24, 0.36, 0.5], r: [0, 0.3 + PI / 2, 0] });
      k.add(box(), 0xe8402f, { p: [2.5, 0.27, -0.4], s: [1.5, 0.5, 0.4], r: [0, -0.4, 0] });
    });
    return (t) => {
      Object.assign(q, { x: -0.5, z: 0.7, a: 1.7, low: 0.25 });
      look(S, 0.6, 2.8, 0.3, 1.8, 7.2, 1.3, -1, t);
    };
  },
  hammer(S, q) {
    S.prop((k) => {
      hammer(k, 1.6, 0.12, 0.7, [0, 0, -1.45]);
      k.add(box(), 0xffdc96, { p: [0.6, 0.35, -2.4], s: [2.3, 0.22, 1.0], r: [0, 0, 0.03] });
    });
    return (t) => {
      Object.assign(q, { x: -1.3, z: 0.9, a: lerp(2.6, 1.5, ease((t - 1.4) / 0.5)), low: 0 });
      look(S, 0.2, 2.9, 0.4, 2.0, 8.0, 1.7, -2, t);
    };
  },
  listen(S, q) {
    // over the edge
    S.world.hush(0xffb38a, 0.7, 0xffe07a);
    return (t) => {
      Object.assign(q, { x: 0.3, z: 3.6, a: 0.2 + 0.15 * sin(t * 0.8), low: 0.2 });
      const pt = S.portrait();
      S.look(-3.4, 3.2 + 0.1 * t, 11.5 + (pt ? 6 : 0), 0.8, pt ? -0.6 : 0.2, 0);
      S.fit(0, 3.2, 3);
      if (t % 1.6 < 0.017 && t > 0.4) S.play('step');
    };
  },
  nail(S, q, B) {
    S.prop((k) => k.add(box(), 0xffdc96, { p: [0.9, 0.11, 0.2], s: [2.3, 0.22, 1.0] }));
    const last = B.act === 'nail2';
    if (last) S.world.hush(0x3a68d8, 0.75, 0xfff4dc);
    return (t) => {
      Object.assign(q, { x: -0.75, z: 0.5, a: 1.55, st: 'free', low: 0 });
      for (const at of last ? [0.5, 1.6, 2.7, 3.8, 4.9, 6] : [1.0, 2.6]) blow(S, at, 0.8, 0.3);
      look(S, 0.1, 2.7, 0.2, 1.7, last ? 9.5 : 7.4, 1.5, -2, t);
    };
  },
  count(S, q) {
    S.world.hush(0x3a68d8, 0.9, 0xfff4dc);
    S.prop((k) => {
      for (let n = 0; n < 7; n++)
        k.add(box(), n % 2 ? 0xffdc96 : 0xf2c07a, { p: [0, 0.12 + n * 0.46, -0.9 - n * 0.95], s: [3.4, 0.24, 1.0] });
    });
    return (t) => {
      const n = min(5, t * 0.55),
        k = floor(n) + ease((n - floor(n)) * 2);
      Object.assign(q, { x: 0, z: 0.4 - k * 0.95, y: max(0, k * 0.46 - 0.12), a: PI, st: 'free' });
      if (floor(n) !== S.n) ((S.n = floor(n)), S.play('step'));
      const pt = S.portrait();
      S.look(-3.2, 2.6 + k * 0.3, 7.2 + (pt ? 6 : 0) - k * 0.3, 0, (pt ? 0.8 : 1.7) + k * 0.4, -2);
      S.fit(0, 3.0, -2);
    };
  },
  far(S, q) {
    // from where the sea is. There is a very small light, and it is moving about
    S.world.set('tide');
    S.world.dry(false);
    S.world.far.visible = false;
    S.world.hush(0x2a2f7a, 1, 0xfff4dc);
    S.world.sun.position.set(-13, 24, -60);
    S.world.sun.scale.setScalar(3);
    S.prop((k) => {
      let x = -15,
        y = -1.4;
      for (let n = 0; n < 44; n++) {
        const u = n / 44,
          f = floor(u * 8),
          id = ['reeds', 'abbey', 'weir', 'deep', 'stair', 'wheel', 'glass', 'boards'][f];
        k.add(poly([[0, -y - 3.2], [0.72, -y - 3.2], [0.72, 0.5], [0, 0.5]]), C(PAL[id].floor).lerp(C(0x2a2f7a), 0.42 - u * 0.2).getHex(), { p: [x, y, -48], haze: -9 }); // prettier-ignore
        x += 0.68;
        y += 0.52;
      }
      for (let n = 0; n < 5; n++) k.add(poly([[0, 0], [0.5, 0], [0.5, 0.06], [0, 0.06]]), 0x8fa4ff, { p: [x + n * 0.68, y + 0.5 + n * 0.52, -47.9], haze: -9 }); // prettier-ignore
    }, true);
    const g = S.prop((k) => k.add(disc(10), 0xffd86a, { haze: -9, s: 0.34 }), true);
    return (t) => {
      q.z = 60;
      g.position.set(14.9 + 0.35 * sin(t * 2.1), 22.2 + 0.25 * abs(sin(t * 4.2)), -47.5);
      if (t % 1.5 < 0.017 && t > 0.5) sound(S, 'hammer');
      const pt = S.portrait(),
        u = ease(t / 9);
      S.look(0, 3 + u * 1.5, 10 + u * 3 + (pt ? 30 : 0), pt ? 4 : 0, (pt ? 8 : 9) + u, -40);
    };
  },
  // ---- The Landing
  sit(S, q, B) {
    const j = S.add('joiner', { x: 2.0, z: -0.6, a: -0.7, st: 'idle', d: {} }),
      act = B.act,
      h = act === 'down' ? S.prop((k) => hammer(k, 0, 0, 0, [0, 0, 0])) : null;
    S.prop((k) => k.add(box(), 0xffdc96, { p: [0.4, 0.2, 0.6], s: [5.4, 0.4, 1.2] }));
    if (act === 'quiet') S.world.hush(0xffd9a0, 0.6, 0xfff4dc);
    return (t) => {
      Object.assign(q, { x: -0.9, z: 0.7, y: 0.4, a: 0.3, low: 0.42, st: 'free' });
      if (act === 'pat') {
        const c = t % 1.7;
        q.a = 0.9;
        if (c > 0.6 && c < 1.0) ((q.st = 'atk'), (q.t = c - 0.6), (q.combo = 0), (q.c = { pre: 0.1, act: 0.1, a: 0.5, r: 1 }));
        if (c >= 0.72 && c - 1 / 60 < 0.72)
          (S.play('step'), S.fx.burst(0.3, 0.45, 1.1, 3, 0, TAU, 1, 0xffdc96, { up: 1.5, s: 0.06, T: 0.4 }));
        j.a = -0.9 + 0.2 * sin(t * 0.7);
      }
      if (act === 'down') {
        const u = ease((t - 1.6) / 0.35);
        h.position.set(lerp(1.3, 1.25, u), lerp(1.9, 0.12, u * u), 0.9);
        h.rotation.z = lerp(0.2, -1.5, u);
        j.st = t > 1.2 ? 'kneel' : 'idle';
        if (S.once(1.95)) (S.play('boom'), S.world.impact(1.4, 0.9, 0.4));
      }
      if (act === 'quiet') {
        Object.assign(j, { x: 1.4, z: 0.2, a: 0.05, st: 'kneel' });
        const pt = S.portrait(),
          u = ease(t / 7);
        S.look(-2.5 - u * 2, 3.4 + u * 2, 9 + u * 6 + (pt ? 8 : 0), 0, pt ? 0.6 : 1.6, -4);
        S.fit(0, 4 + u * 2, 0);
        return;
      }
      look(S, 0.6, 3.7, 0.2, 2.3, act === 'down' ? 9.4 : 10.6, act === 'down' ? 2.1 : 2.6, -1.5, t);
    };
  },
  cups(S, q, B) {
    Object.assign(S.add('joiner', { x: 3.2, z: -0.4, a: -0.6, st: 'kneel', d: {} }), {});
    S.world.hush(0xffb38a, 0.6, 0xffe07a);
    const full = B.act === 'pour';
    S.prop((k) => {
      for (let i = 0; i < 12; i++) {
        const x = -4.2 + (i % 6) * 1.05,
          z = i < 6 ? 0.9 : 1.9;
        k.add(spun('up1', [[0, 0], [0.3, 0], [0.34, 0.1], [0.58, 0.44], [0.62, 0.6], [0.5, 0.6], [0, 0.4]], 14), [0xf39a6a, 0xfff0dc, 0x6f9cff, 0xffc98a][(i * 3) % 4], { p: [x, 0, z], s: 0.52 }); // prettier-ignore
        if (full) k.add(disc(14), 0x9a4a2a, { p: [x, 0.27, z], s: 0.27, r: [-PI / 2, 0, 0], glow: 1 });
      }
    });
    return (t) => {
      Object.assign(q, { x: full ? lerp(-3.6, 0.6, ease(t / 5)) : 0.9, z: -0.5, a: full ? 0.1 : -0.6, low: 0.2 });
      if (full && t % 0.2 < 0.017)
        S.fx.p(-4 + Math.random() * 5.4, 0.4, 0.9 + Math.random(), 0, 0.9, 0, 0xffffff, 0.1, 1.2, -0.4);
      look(S, -0.4, 4.4, 0.6, 3.2, 8.4, 1.0, -1, t);
    };
  },
  // everybody. K.home, up to eleven of them
  dusk(S, q, B, d) {
    const L = d.K.home.slice(0, 9),
      span = row(S, ['me', 'joiner', ...L, ...(d.K.kid && d.K.kid.how === 'here' ? ['kid'] : []), ...(d.K.under ? ['nobody'] : [])], -2.2); // prettier-ignore
    S.world.hush(0x5a3a9a, 0.85, 0xffc46a);
    S.world.sun.position.set(0, 4.5, -60);
    S.world.sun.scale.setScalar(13);
    S.prop((k) => {
      k.add(box(), 0xffdc96, { p: [0, 0.18, -2.3], s: [min(23, span + 2.5), 0.36, 1.5] });
      for (let i = 0; i < L.length; i++)
        k.add(orb(7, 5), 0xffd86a, { p: [-span / 2 + 1 + i * 2.1, 0.62, -1.2], s: 0.12, glow: 1 });
    });
    return (t) => {
      Object.assign(q, { x: S.me, z: -2.0, y: 0.36, a: PI + 0.3 * sin(t * 0.4), low: 0.32 });
      S.cast.forEach((c) => (c.o.y = 0.36));
      const pt = S.portrait(),
        far = 7.4 + max(0, span - 8) * 0.68;
      S.look(0, 2.2, far + 1.2 * ease(t / 8) + (pt ? span * 0.95 : 0), 0, pt ? 0.6 : 1.5, -8);
      S.fit(0, span / 2 + 0.9, -2);
      if (!L.length && S.cast[0]) S.cast[0].o.st = 'kneel';
    };
  },
  dawn(S, q) {
    const j = S.add('joiner', { x: 1.9, z: -0.5, a: 2.6, st: 'idle', d: {} });
    S.world.hush(0xffe0c0, 0.7, 0xff8a5a);
    S.world.sun.position.set(-3, 3.5, -60);
    S.world.sun.scale.setScalar(11);
    return (t) => {
      Object.assign(q, { x: -1.3, z: 0.4, a: PI - 0.4 + 0.5 * sin(t * 0.7), low: 0 });
      j.a = PI - 0.2 + 0.5 * sin(t * 0.6 + 1);
      const pt = S.portrait(),
        u = ease(t / 8);
      S.look(-0.6 - u, 2.3 + u, 11 + u * 3 + (pt ? 6 : 0), 0.2, pt ? 1.2 : 3.0, -6);
      S.fit(0.2, 3.4 + u, 0);
    };
  },
  coast(S, q, B, d) {
    const k = B.who[0],
      o = S.add(k, { x: 12, z: -1.4, a: -PI / 2, d: {} });
    S.add('joiner', { x: -3.6, z: -1.6, a: 0.8, st: 'kneel', d: {} });
    S.world.hush(0xffb38a, 0.45, 0xffe07a);
    return (t, dt) => {
      Object.assign(q, { x: -1.2, z: 0.6, a: 1.3, low: 0.2 });
      const u = ease((t - 0.3) / (k === 'horse' ? 0.8 : 2));
      o.x = lerp(14, 2.6, u);
      o.a = damp(o.a, u > 0.97 ? -0.7 : -PI / 2, 6, dt || 0.016);
      if (k === 'horse' && S.once(1.05)) (S.play('heavy'), S.world.impact(2.6, -1.4, 0.8), S.fx.burst(2.6, 0.2, -1, 24, 0, TAU, 5, 0xffdc96, { up: 6, s: 0.13, T: 0.8 })); // prettier-ignore
      look(S, 0.5, 4.6, -0.6, 2.6, 9.6, 2.2, -2, t);
      void d;
    };
  },
  kid(S, q, B, d) {
    const old = d.K.kid.how !== 'here',
      o = S.add('kid', { x: 1.6, z: 0.6, a: -0.5, d: {} });
    if (old) S.add('skit', { x: 3.0, z: 0.9, a: -0.9, d: {} });
    S.add('joiner', { x: -3.4, z: -1.4, a: 0.7, st: 'kneel', d: {} });
    S.world.hush(0xffb38a, 0.45, 0xffe07a);
    return (t) => {
      Object.assign(q, { x: -0.9, z: 0.5, a: 1.2 - 0.5 * ease((t - 2) / 0.6), low: 0.25 });
      if (!old) o.y = t > 2.4 ? 0.3 * abs(sin(t * 6)) : 0;
      o.a = -0.5 + 0.3 * sin(t * 0.9);
      look(S, 0.2, 3.6, 0, 2.0, 8.0, old ? 1.7 : 2.4, -1.5, t);
    };
  },
  nobody(S, q) {
    S.add('nobody', { x: 1.7, z: -0.2, a: -0.35, st: 'kneel', t: 2, d: {} });
    S.world.hush(0xffb38a, 0.55, 0xffe07a);
    return (t) => {
      Object.assign(q, { x: -1.2, z: 0.4, a: 1.1 - 0.7 * ease((t - 1.6) / 0.5), low: 0.32 });
      look(S, 0.3, 3.0, 0, 1.9, 7.6, 1.9, -1.5, t);
    };
  },
  pell(S, q) {
    S.add('pell', { x: 1.3, z: 0.2, a: PI - 0.5, d: {} });
    S.world.hush(0xffa87a, 0.65, 0xffe07a);
    return (t) => {
      Object.assign(q, { x: -1.3, z: 0.2, a: PI - 0.2, low: 0.32 });
      look(S, 0.0, 2.9, 0, 2.0, 7.4, 2.0, -4, t);
    };
  },
  // ---- The First Step
  tell(S, q, B) {
    const act = B.act,
      j = S.add('joiner', { x: 1.9, z: -0.7, a: -0.8, st: 'kneel', t: 2, bare: act === 'lift', d: {} }),
      p = act === 'lift' ? plank(S) : null;
    if (act === 'say2' || act === 'look') S.world.hush(0x3a68d8, 0.55, 0xfff4dc);
    if (act === 'look') S.prop((k) => { for (let n = 0; n < 9; n++) k.add(box(), n % 2 ? 0xffdc96 : 0xf2c07a, { p: [-5.4, 0.12 + n * 0.46, -1.2 - n * 0.95], s: [2.6, 0.24, 1.0] }); }); // prettier-ignore
    return (t) => {
      Object.assign(q, { x: -1.35, z: 0.7, a: 1.35, low: act === 'tell' ? 0.1 : 0.28 });
      if (act === 'hear') j.a = lerp(-0.8, -0.2, ease((t - 0.8) / 1.6));
      if (act === 'say' || act === 'say2') j.a = -0.3 + 0.1 * sin(t * 0.5);
      if (act === 'look') j.a = -1.05;
      if (p) {
        const u = ease((t - 0.8) / 0.8);
        j.st = u > 0.4 ? 'idle' : 'kneel';
        Object.assign(j, { x: 2.7, a: -PI / 2 });
        Object.assign(q, { x: -2.2, z: -0.4, a: PI / 2, low: 0.3 * (1 - u) });
        p.position.set(0.2, lerp(0.1, 1.15, u), -0.5);
        if (S.once(0.85)) S.play('ward');
      }
      const c = { tell: [7.6, 2.0], hear: [6.2, 2.4], say: [6.6, 2.2], say2: [8.8, 2.2], look: [10.6, 3.0], lift: [11.4, 2.5] }[
        act
      ];
      look(S, 0.3, act === 'look' ? 5 : 3.2, -0.2, 2.1, c[0], c[1], -1.5, t);
    };
  },
};
for (const [k, L] of Object.entries({ sit: ['pat', 'down', 'quiet', 'wait'], cups: ['pour'], nail: ['nail2'], tell: ['hear', 'say', 'say2', 'look', 'lift'] })) L.forEach((q) => (TOP[q] = TOP[k])); // prettier-ignore

const SEATED = { stair: 'first', deep: null };
// one floor, on the way past
const walk = (S, B, d) => {
  const { world: W, q } = S,
    f = B.f,
    who = B.who[0],
    gone = B.gone[0];
  W.set(f, B.i % 3, SEATED[f] || null);
  shadow(S.you(), true);
  spin(d.id === 'bottom' ? 0 : 0.6);
  const m = d.id,
    o = who
      ? S.add(who, { x: 3.2, z: -1.7, a: -0.6, st: 'idle', ex: who === 'thread' ? 4.7 : 60, ez: -2.3, ea: -0.5, d: {} })
      : null,
    big = who ? wide(who) / 2.4 : 1,
    g = gone && RELIC[gone] ? S.prop(RELIC[gone]) : null;
  if (who === 'thread') twin(S, o);
  if (g) g.position.set(gone === 'clay' ? 0 : 2.9, 0, -1.6);
  if (gone === 'toad') S.add('skit', { x: 2.9, z: -1.6, y: 0.86, a: -0.3, st: 'kneel', d: {} });
  if (gone === 'first') g.rotation.y = 0;
  if (m === 'bottom') {
    // the two of you, and the plank, coming through
    const j = S.add('joiner', { x: 9, z: 0.9, a: -PI / 2, bare: 1, d: {} }),
      p = plank(S);
    return (t) => {
      const x = 5.5 - 6.6 * (1 - Math.exp(-t * 0.5)) - t * 0.16,
        b = 0.05 * sin(t * 7);
      Object.assign(q, { x: x - 2.5, z: 1.1, a: -PI / 2, st: 'free', low: 0.05 });
      Object.assign(j, { x: x + 2.6, z: 0.95, a: -PI / 2 });
      p.position.set(x, 1.12 + b, 1.0);
      p.rotation.z = 0.02 * sin(t * 3.1);
      if (o) {
        o.x = -1.0;
        o.z = -2.4 - 0.5 * big;
        o.a = clamp(Math.atan2(x - o.x, 2.6), -1.3, 0.9);
        // some of them cannot help helping
        if (who === 'first') Object.assign(o, { x: x + 0.1, z: -0.5, a: -PI / 2 });
        if (who === 'lamp') Object.assign(o, { x: x - (S.portrait() ? 3.5 : 4.7), z: S.portrait() ? -1.4 : 0.2, a: -PI / 2 });
        if (who === 'thread') Object.assign(o, { x: x + 0.7, z: -0.2, a: -PI / 2, ex: x - 0.9, ez: -0.2, ea: -PI / 2 });
        if (who === 'puppet') Object.assign(o, { x: x + (S.portrait() ? 3.4 : 4.9), z: S.portrait() ? 2.6 : 1.3, a: -PI / 2 });
      }
      // nearer than the two of you, where nobody can walk past it without seeing
      if (g)
        g.position.set(gone === 'clay' ? 2.4 * sin(t * 0.5) : gone === 'onion' ? -0.6 : 1.6, 0, gone === 'onion' ? -1.6 : 2.7);
      if (gone === 'toad') Object.assign(S.cast[0].o, { x: 1.6, z: 2.7 });
      if (t % 0.42 < 0.017 && t < 6) S.play('step');
      look(S, clamp(x, -1.2, 2) + 0.4, 5.0 + (big - 1) * 1.5, 0, 2.7, 11.6 + big, 2.3, -3, t);
    };
  }
  if (m === 'landing') {
    // on their way up
    if (o) Object.assign(o, { x: -6, z: -0.6, a: PI / 2 });
    return (t) => {
      q.z = 60;
      if (o) {
        const x = -5.4 + 5.4 * (1 - Math.exp(-t * 0.55)) + t * 0.2;
        o.x = x;
        o.a = PI / 2 - 0.85 * ease((t - 1.4) / 0.6) * (1 - ease((t - 3.4) / 0.6));
        if (who === 'thread') Object.assign(o, { ex: x - 1.5, ez: 0.5, ea: o.a });
        if (t % 0.4 < 0.017 && t < 5) S.play('step');
      } else if (B.act === 'feet' && t % 0.17 < 0.017) S.play('step');
      if (g) {
        // you come past it, on your own, looking for them
        if (gone === 'clay') { const a = t * 0.5; g.position.set(sin(a) * 3.2, 0, cos(a) * 2.6); } // prettier-ignore
        else g.position.x = 0.8;
        if (S.cast[0] && gone === 'toad') S.cast[0].o.x = 0.8;
      }
      look(S, o ? 0.3 : 0.6, 3.4 * big + 0.4, -0.6, 2.2, 8.4 + big * 1.4, 1.9 * (0.8 + big * 0.2), -3, t);
    };
  }
  // somebody is hammering, a long way up
  if (o) o.x = 0.6;
  if (g && gone !== 'clay') g.position.x = 0.4;
  if (gone === 'toad') S.cast[0].o.x = 0.4;
  return (t) => {
    q.z = 60;
    const c = t % 1.7;
    if (c < 0.017 && t > 0.3) {
      sound(S, 'hammer');
      if (o) S.cast[0].r.kick && S.cast[0].r.kick(1.2);
      for (let n = 0; n < 9; n++) S.fx.p((Math.random() - 0.5) * 5, 5.5, -1.4 + (Math.random() - 0.5) * 3, 0, -0.4, 0, 0xffdc96, 0.08, 2.2, 2.2); // prettier-ignore
    }
    if (o) {
      o.a = 0.25 * sin(t * 0.6);
      if (who === 'thread') Object.assign(o, { x: -0.7, ex: 1.3, ez: -1.9, ea: -0.2 });
    }
    if (gone === 'clay') { const a = t * 0.5; g.position.set(sin(a) * 3.2, 0, cos(a) * 2.6); } // prettier-ignore
    look(S, 0.4, 3.0 * big + 0.4, -1.4, 1.9, 7.4 + big * 1.6, 2.2 * (0.8 + big * 0.2), -3, t);
  };
};
const shoreBeat = (S, B, d) => {
  const { world: W, q } = S;
  W.set('tide');
  shadow(S.you(), true);
  W.hush(d.id === 'more' ? 0x3f3aa0 : 0xffb38a, 0.75, 0xfff4dc);
  if (B.act === 'sea') {
    const r = S.add('rest', { x: 2.2, z: -6, a: -0.4, d: {} });
    return (t) => {
      q.z = 60;
      r.z = lerp(-13, -4.4, ease(t / 2.4));
      r.x = 2.0;
      r.y = -0.5;
      r.a = -0.4 - 0.9 * ease((t - 2.6) / 0.7);
      look(S, 0.6, 4.6, -4, 2.2, 8.6, 1.9, -5, t);
    };
  }
  const old = d.K.kid.how !== 'here',
    o = S.add('kid', { x: 0.9, z: 0.4, a: 0.2, st: 'idle', d: {} });
  S.prop((k) => {
    for (let n = 0; n < 5; n++)
      k.add(box(), n % 2 ? 0xff6f4e : 0xfff1d8, { p: [1.4, 0.2 + n * 0.42, -1.5 - n * 0.9], s: [4, 0.42, 0.95] });
    if (!old) k.add(spun('bowl', PTS.bowl, 14), 0xff3b2f, { p: [2.0, 0, 0.7], s: 0.6 });
  });
  return (t) => {
    if (d.id === 'bottom') {
      // it is ahead of you, saying them
      const x = 4.5 - t * 0.9;
      Object.assign(q, { x: max(1.6, x + 3), z: 1.4, a: -PI / 2 });
      Object.assign(
        o,
        old ? { x: -1.2, z: 0.6, a: 1.1 } : { x: max(-1.6, x), z: 0.9, a: -PI / 2 + 0.4, y: 0.25 * abs(sin(t * 6)) },
      );
    } else {
      q.z = 60;
      o.a = 0.2 + 0.4 * sin(t * 0.7);
      if (t % 1.7 < 0.017 && t > 0.3) sound(S, 'hammer');
    }
    look(S, 0.4, 3.4, 0, 1.8, 7.8, 1.6, -2, t);
  };
};
// where it starts. She is sitting in the gap
const bottom = (S, B, d) => {
  const { world: W, q } = S,
    act = B.act,
    n = ['meet', 'hat', 'number', 'sword'].includes(act);
  W.set('tide');
  shadow(S.you(), true);
  W.hush(n ? 0x7a5ad0 : act === 'paint' ? 0xffc9a0 : 0xffa07a, 0.8, act === 'paint' ? 0xff5a3c : 0xffd86a);
  W.sun.position.set(n ? -8 : 3, n ? 6 : 3.6, -60);
  W.sun.scale.setScalar(n ? 7 : 12);
  // the stair, seen from where nobody usually looks
  S.prop((k) => {
    for (let i = 1; i < 14; i++) k.add(box(), i % 2 ? 0xfff1d8 : 0xff6f4e, { p: [n ? 0.6 : 5.8, 0.15 + i * 0.5, (n ? -2.4 : -3.4) - i * 0.95], s: [5.4, 0.5, 1.05] });
    if (n) {
      k.add(box(), 0x12081c, { p: [0.6, 0.3, -2.4], s: [5.2, 0.62, 0.9], glow: 1 });
      k.add(box(), 0xffc93d, { p: [4.4, 0.72, -1.7], s: [0.5, 1.4, 4.4], r: [0, 0.2, 0.12] });
    }
  });
  const j = S.add('joiner', { x: 3.0, z: 0.4, a: -1.0, st: act === 'hat' ? 'idle' : 'kneel', t: 2, d: {} });
  if (n) {
    const h = S.add('her', { x: 0.1, z: -1.7, a: 0.35, st: 'kneel', t: 2, d: {} });
    if (act === 'meet') S.add('nobody', { x: -2.6, z: -2.2, a: 0.5, st: 'kneel', t: 2, d: {} });
    if (act === 'sword' && d.K.pell) S.add('pell', { x: 1.9, z: -1.2, a: -0.9, d: {} });
    return (t) => {
      Object.assign(q, { x: -1.9, z: 0.9, a: 2.3, low: 0.15 });
      h.a = act === 'number' || act === 'hat' ? 0.95 : act === 'sword' ? -0.5 + 1.6 * (d.K.pell ? ease((t - 2.6) / 0.6) : 0) : 0.35 + 0.1 * sin(t * 0.6);
      if (act === 'hat') j.a = -1.3 - 0.1 * sin(t * 2);
      const c = { meet: [9.8, 4.4], hat: [10.4, 4.2], number: [8.4, 3.4], sword: [8.6, 3.6] }[act];
      look(S, 0.3, c[1], -0.8, 1.9, c[0], act === 'hat' ? 2.5 : 1.4, -2, t);
    }; // prettier-ignore
  }
  // the water, and the last of it. It goes in the water
  const p = S.prop((k) => {
    k.add(box(), 0xffdc96, { s: [4.4, 0.34, 1.3] });
    k.add(box(), 0xb65a3c, { p: [0, -0.05, 0.66], s: [4.4, 0.26, 0.04] });
    for (const x of [-1.9, 1.9]) k.add(disc(8), 0x1b0d2b, { p: [x, 0.176, 0.3], s: 0.07, r: [-PI / 2, 0, 0], glow: 1 });
    if (act === 'paint') {
      // 812, in his writing
      const D = (x, L) => L.forEach(([a, b, w, h]) => k.add(box(), 0xe8402f, { p: [x + a, b, 0.69], s: [w, h, 0.02], glow: 1 }));
      const v = 0.05;
      D(-0.42, [[0, 0.1, 0.2, v], [0, 0, 0.2, v], [0, -0.1, 0.2, v], [-0.09, 0, v, 0.24], [0.09, 0, v, 0.24]]);
      D(0, [[0, 0, v, 0.24]]);
      D(0.42, [[0, 0.1, 0.2, v], [0, 0, 0.2, v], [0, -0.1, 0.2, v], [0.09, 0.05, v, 0.12], [-0.09, -0.05, v, 0.12]]);
    }
  });
  const sea = act === 'sea' ? S.add('rest', { x: -4.6, z: 5.2, a: 2.2, d: {} }) : null;
  const small = act === 'for' ? S.add('chick', { x: 0, z: 9, a: PI, d: {} }) : null;
  S.add('her', { x: 3.6, z: 2.2, a: -0.9, st: 'idle', d: {} });
  return (t) => {
    const u = act === 'lay' ? ease((t - 0.7) / 1.3) : 1;
    p.position.set(0, lerp(1.2, -0.42, u), lerp(5.6, 7.9, u));
    Object.assign(q, { x: -2.7, z: lerp(5.4, 6.6, u), a: 1.5, low: 0.25 * u, st: 'free' });
    Object.assign(j, { bare: 1, x: 2.8, z: lerp(5.3, 6.5, u), a: u > 0.9 && act !== 'lay' ? -0.9 : -1.5, st: u > 0.9 && act !== 'lay' ? 'kneel' : 'idle' });
    if (act === 'lay' && S.once(1.95)) {
      S.play('boom');
      W.impact(0, 8, 0.9);
      S.fx.burst(0, 0, 8.4, 34, 0, TAU, 4, 0xffffff, { up: 7, s: 0.14, T: 0.9 });
    }
    if (sea) Object.assign(sea, { y: -0.9, z: 6.4, x: -6.4, a: 1.6 });
    if (small) {
      // something the size of a coin has a go
      const v = clamp((t - 1.2) / 2.4, 0, 1);
      Object.assign(small, { x: 0.3 * sin(t), z: lerp(11.4, 7.9, ease(v)), y: v < 0.5 ? -0.9 + 0.1 * sin(t * 5) : lerp(-0.6, -0.2, ease((v - 0.5) * 2)) + 0.35 * abs(sin(v * 9)) }); // prettier-ignore
    }
    const pt = S.portrait();
    S.look(-3.4 + 0.08 * t, 3.6, 16.5 + (pt ? 9 : 0), 0.2, pt ? -0.8 : -0.5, 4);
    S.fit(0, sea ? 6 : 4.6, 7);
  };
}; // prettier-ignore
SCENES.upend = (S, i, d) => {
  const B = d.B[i];
  if (!B) return 'keep';
  const { world: W, q } = S;
  S.clear();
  S.n = -1;
  S.you().sword.visible = true;
  if (B.at === 'top') {
    W.set('boards', 0, 'joiner');
    rest();
    shadow(S.you(), true);
    S.fn = TOP[B.act](S, q, B, d);
  } else if (B.at === 'walk') S.fn = walk(S, B, d);
  else if (B.at === 'shore') S.fn = shoreBeat(S, B, d);
  else S.fn = bottom(S, B, d);
};
void THREE;
void sword;
void HAT;
void cone;
