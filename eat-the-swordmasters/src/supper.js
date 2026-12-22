// The staged parts under the step: going down, and the last supper of the hunt. Same machinery as scenes.js.
import * as THREE from 'three';
import { clamp, lerp, TAU } from './gfx.js';
import { SCENES } from './scenes.js';
import { spun, sword, box, cyl, orb, disc, cone } from './kit.js';
import { PTS } from './rooms.js';
import { PAL } from './world.js';
const { sin, cos, PI, max, min } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u));
const shadow = (r, on) => {
  for (const g of [r.g, r.w]) g.traverse((o) => o.material && o.material.stencilWrite && (o.visible = on));
};
const bowl = (S, full) =>
  S.prop((k) => {
    k.add(spun('bowl', PTS.bowl, 16), 0xff3b2f, { s: 0.95 });
    if (full) k.add(disc(18), 0xffc400, { p: [0, 0.32, 0], s: 0.5, r: [-PI / 2, 0, 0], glow: 1 });
  });
const steps = (S, x, z) =>
  S.prop((k) => {
    const P = PAL.tide;
    for (let i = 1; i < 16; i++)
      k.add(box(), i % 2 ? P.floor : 0xff6f4e, { p: [x, -0.1 + i * 0.5, z - i * 1.0], s: [5.2, 0.5, 1.1] });
    k.add(box(), 0x12081c, { p: [x, 0.02, z + 0.05], s: [4.9, 0.06, 1.0], glow: 1 });
  });
SCENES.descend = (S, i) => {
  const { world: W, q } = S;
  S.clear();
  shadow(S.you(), true);
  if (i < 2) {
    W.set('tide');
    steps(S, 1.6, -2.6);
    const lid = S.prop((k) => k.add(box(), 0xffc93d, { p: [0, 0, 0.55], s: [5.3, 0.42, 1.15] }));
    const sw = i ? S.prop((k) => k.add(sword(), 0xf6fbff, { p: [-2.7, 0, 0.7], s: 1.3, r: [0, 0.5, 0.12] })) : null;
    S.fn = (t) => {
      const u = i ? 1 : ease((t - 0.5) / 1.4),
        pt = S.portrait();
      lid.position.set(1.6, 0.12 + 0.75 * u, -3.0);
      lid.rotation.x = -0.75 * u;
      if (!i && S.once(1.8)) {
        S.play('boom');
        W.impact(1.6, -2.5, 0.6);
      }
      q.x = i ? 0.2 : -0.7;
      q.z = i ? -0.5 : -0.2;
      q.a = i ? 2.4 : 2.2;
      q.low = 0.25;
      if (sw) S.you().sword.visible = false;
      S.look(-1.6 + 0.08 * t, 1.6, 7.6 + (pt ? 4 : 0), 0.7, pt ? 0.6 : 1.5, -3);
      S.fit(0.5, 2.9, -1.5);
    };
    return;
  }
  W.set('under', 0);
  S.you().sword.visible = false;
  S.fn = (t) => {
    const pt = S.portrait();
    q.x = 0;
    q.z = 1.5 - 0.5 * ease(t / 4);
    q.a = PI - 0.4;
    S.look(-1.2, 1.1 + 0.2 * ease(t / 5), 8.2 + (pt ? 4 : 0), 1.2, pt ? 4.2 : 4.0 + 0.8 * ease(t / 5), -10);
  };
};
SCENES.supper = (S, i, d) => {
  const { world: W, q } = S;
  S.clear();
  S.you().sword.visible = false;
  const rig = () => S.cast.find((c) => c.o.k === 'nobody').r;
  if (i === 0 || i === 2) {
    // the bowl, there and back
    W.set('under', 3, 'nobody');
    shadow(S.you(), true);
    const n = S.add('nobody', { x: 1.5, z: -0.9, a: -1.05, st: i ? 'idle' : 'kneel', t: 2, d: {} });
    S.fn = (t) => {
      const pt = S.portrait(),
        r = rig();
      q.x = -1.55;
      q.z = 0.15;
      q.a = PI / 2 + 0.25;
      if (i) {
        // it eats the way you did. All at once, and standing up
        const u = ease((t - 0.5) / 1.6);
        r.full && r.full(max(0.02, 1 - u));
        n.a = -0.75;
        if (t > 0.5 && t < 2.4 && t % 0.14 < 0.017) {
          const p = r.bw.position;
          S.fx.burst(p.x, p.y + 0.4, p.z, 2, 0, TAU, 2.4, 0xffc400, { up: 4, s: 0.09, T: 0.6 });
          r.kick(1.6);
        }
        q.low = 0.2;
      }
      const s = i ? 10.4 : 7.8;
      S.look(-0.5 + 0.05 * t, i ? 1.9 : 1.6, s + (pt ? 6 : 0), 0.2, pt ? 0.9 : i ? 2.9 : 1.5, -1.2);
      S.fit(0.1, 2.9, -0.8);
    };
  } else if (i === 1) {
    // the pot, and whoever is at it
    W.set('tide');
    W.hush(0x8a5ad0, 0.75, 0xffb45a);
    W.sun.position.set(-7, 4.5, -60);
    shadow(S.you(), true);
    if (d.cook) S.add('cook', { x: 2.7, z: -0.4, a: -0.85, d: {} });
    S.prop((k) => {
      for (let j = 0; j < 5; j++)
        k.add(cyl(1, 1, 7), 0x8a4a3a, {
          p: [0.75 + sin(j * 1.26) * 0.5, 0.0, -0.2 + cos(j * 1.26) * 0.5],
          s: [0.1, 0.9, 0.1],
          r: [1.3 * cos(j * 1.26), 0, -1.3 * sin(j * 1.26)],
        });
      k.add(cone(7), 0xff5a2f, { p: [0.75, 0.05, -0.2], s: [0.42, 0.8, 0.42], glow: 1, sway: 1.2 });
      k.add(cone(7), 0xffc400, { p: [0.75, 0.05, 0.05], s: [0.24, 0.5, 0.24], glow: 1, sway: 1.4 });
      k.add(spun('pot', PTS.pot, 16), 0x3b57b0, { p: [0.75, 0.62, -0.2], s: 0.72 });
      k.add(disc(18), 0xffc400, { p: [0.75, 1.45, -0.2], s: 0.6, r: [-PI / 2, 0, 0], glow: 1 });
    });
    const b = bowl(S, true);
    S.fn = (t) => {
      const pt = S.portrait();
      q.x = -1.35;
      q.z = 0.6;
      q.a = PI / 2 - 0.1;
      b.position.set(-0.45, 0.62 + 0.03 * sin(t * 2), 0.95);
      if (t % 0.3 < 0.017) S.fx.p(0.75 + 0.3 * sin(t * 9), 1.6, -0.2, 0.1, 1.3, 0, 0xffffff, 0.16, 1.4, -0.6);
      S.look(-0.3 + 0.04 * t, 1.7, 7.8 + (pt ? 5 : 0), 0.5, pt ? 0.6 : 1.5, -1);
      S.fit(0.6, 3.1, -0.2);
    };
  } else if (i === 3) {
    // looking in. There is a bottom, and somebody has painted a small fish on it
    W.set('under', 3, 'nobody');
    shadow(S.you(), true);
    S.prop((k) => {
      k.add(spun('deepbowl', [[0, 0.02], [0.9, 0.06], [1.9, 0.62], [2.5, 1.5], [2.62, 1.52], [2.7, 1.4], [2.0, 0.42], [0.9, -0.14], [0, -0.16]].reverse(), 40), 0xff3b2f, {}); // prettier-ignore
      k.add(disc(40), 0xfff4dc, { p: [0, 0.075, 0], s: 0.92, r: [-PI / 2, 0, 0], glow: 1 });
      const F = new THREE.Shape();
      F.moveTo(-0.42, 0);
      F.quadraticCurveTo(-0.05, 0.3, 0.3, 0.03);
      F.lineTo(0.5, 0.2);
      F.lineTo(0.5, -0.2);
      F.lineTo(0.3, -0.03);
      F.quadraticCurveTo(-0.05, -0.3, -0.42, 0);
      k.add(new THREE.ShapeGeometry(F, 10), 0x3b57b0, { p: [0, 0.095, 0], r: [-PI / 2, 0, 0.35], glow: 1 });
      k.add(orb(6, 5), 0xfff4dc, { p: [-0.22, 0.11, 0.04], s: [0.04, 0.02, 0.04], glow: 1 });
    });
    const soup = S.prop((k) => k.add(disc(44), 0xffc400, { r: [-PI / 2, 0, 0], glow: 1 }));
    S.fn = (t) => {
      q.z = 40;
      const u = ease((t - 0.3) / 2.2),
        h = lerp(1.0, 0.05, u);
      soup.position.set(0, h, 0);
      soup.scale.setScalar(h > 0.62 ? 1.9 + (h - 0.62) * 0.68 : 0.9 + (h - 0.06) * 1.78);
      soup.visible = u < 0.985;
      S.look(0.2 * sin(t * 0.2), 7.2 - 0.3 * ease(t / 6) + (S.portrait() ? 5 : 0), 3.4, 0, S.portrait() ? 0.4 : -0.35, 0.35);
    };
  } else {
    // morning. One more than there was
    W.set('tide');
    W.hush(0xffc9a0, 0.7, 0xff5a3c);
    W.sun.position.set(2.2, 3.4, -60);
    W.sun.scale.setScalar(13);
    const L = d.spared.slice(0, 5);
    L.forEach((k, j) =>
      S.add(k, {
        x: (j % 2 ? 1 : -1) * (4.6 + (j >> 1) * 2.5),
        z: -5.4 - (j >> 1) * 0.5,
        a: PI + 0.25 * sin(j * 5),
        st: k === 'puppet' || k === 'lamp' ? 'idle' : 'kneel',
        t: 2,
        ex: 60,
        ez: 0,
        ea: 0,
      }),
    );
    S.add('nobody', { x: 1.4, z: -5.3, a: PI - 0.12, st: 'kneel', t: 2, d: {} });
    S.prop((k) => {
      for (const e of [-1, 1]) {
        k.add(orb(10, 6), 0xd9925a, { p: [-0.1 + e * 0.2, 0.05, -2.2], s: [0.15, 0.05, 0.32], r: [0, 0.1, 0] });
        k.add(orb(8, 5), 0x23c7c0, { p: [-0.1 + e * 0.2, 0.11, -2.28], s: [0.16, 0.07, 0.07] });
      }
    });
    S.fn = (t) => {
      const pt = S.portrait();
      q.x = -1.3;
      q.z = -5.2;
      q.low = 0.3;
      // you look at it. It looks at you. You both look at the water
      q.a = PI - 0.7 * ease((t - 1.4) / 0.5) * (1 - ease((t - 3.2) / 0.5));
      S.look(0.05, 1.7, 3.8 + 0.6 * ease(t / 7) + (pt ? 5 : 0), 0.05, pt ? 0.9 : 1.75, -8);
      S.fit(0.05, min(6.4, 3.4 + L.length * 0.6), -5.3);
    };
  }
};
