// The whole stair, small enough to pick up: every floor in its own colours, the rooms on the way up to it as steps, whoever sits at the end of it, and you.
// It is one piece of geometry, however tall it gets. menustair.js says what is known, and this draws it: what nobody has seen yet has a shape and no colour.
import * as THREE from 'three';
import { C, damp } from './gfx.js';
import { Kit, cyl, cone, box, orb, hoop, spun, sword } from './kit.js';
import { lantern } from './rooms.js';
import { PAL } from './world.js';
import { RIGS, Squid, INKCOL } from './rigs.js';
import { ENEMIES, MASTERS } from './data.js';
const { sin, cos, PI, min, max } = Math,
  TAU = PI * 2,
  mix = (a, b, k) => C(a).lerp(C(b), k).getHex();
export const TALL = 6.4; // from one floor to the next
const R = 2.75,
  INK = 0x1b0d2b,
  GOLD = 0xffc400,
  YOU = 0x8234e0;
const plate = [[0, -1.5], [0.3, -1.45], [0.62, -0.85], [0.98, -0.42], [1.06, -0.3], [1.06, -0.06], [1, 0], [0, 0]]; // prettier-ignore
export const pawn = [[0, 0], [0.62, 0], [0.5, 0.35], [0.34, 1.1], [0.42, 1.5], [0.36, 1.85], [0.18, 2.08], [0, 2.12]]; // prettier-ignore
// what stands about on each floor, so that you would know it from the other end of the beach
const SET = {
  reeds(k, P) {
    for (let i = 0; i < 17; i++) {
      const a = 1.0 + (i / 16) * (TAU - 2.0),
        r = 2.2 + 0.35 * sin(i * 5),
        h = 1.7 + 0.9 * sin(i * 3.1) ** 2;
      k.add(cyl(0.6, 1, 5), P.prop, { p: [r * sin(a), 0, r * cos(a)], s: [0.055, h, 0.055], r: [0.12 * sin(i * 7), 0, 0.12 * cos(i * 4)], sway: 0.3 });
      k.add(orb(7, 5), P.prop2, { p: [r * sin(a), h, r * cos(a)], s: [0.12, 0.34, 0.12], sway: 0.3, base: 0 });
    }
  },
  abbey(k, P) {
    for (const x of [-1.9, 1.9]) {
      k.add(cyl(0.8, 1, 9), P.prop, { p: [x, 0, -1.3], s: [0.3, 3.1, 0.3] });
      k.add(cyl(1, 0.7, 9), P.prop2, { p: [x, 3.0, -1.3], s: [0.46, 0.3, 0.46] });
    }
    k.add(hoop(0.09, PI, 16), P.prop2, { p: [0, 3.1, -1.3], s: [1.9, 1.3, 1.9] });
    for (let i = 0; i < 7; i++) k.add(cone(5), i % 2 ? P.floor : P.prop2, { p: [0, 3.1, -1.3], s: [0.2, 1.15, 0.12], r: [0, 0, -1.3 + i * 0.433] });
    for (const [x, z, h] of [[-2.2, 0.7, 0.7], [-1.8, 1.4, 0.45], [2.2, 0.8, 0.6]]) {
      k.add(cyl(0.85, 1, 7), P.prop2, { p: [x, 0, z], s: [0.14, h, 0.14] });
      k.add(cone(5), GOLD, { p: [x, h, z], s: [0.09, 0.3, 0.09], glow: 1 });
    }
  },
  weir(k, P) {
    for (const x of [-2.1, 2.1]) k.add(cyl(0.7, 1, 6), P.prop, { p: [x, 0, -1.1], s: [0.17, 3.6, 0.17] });
    k.add(cyl(1, 1, 6), P.prop, { p: [-2.4, 3.4, -1.1], s: [0.12, 4.8, 0.12], r: [0, 0, -PI / 2] });
    for (let i = 0; i < 9; i++) k.add(cyl(1, 1, 4), i % 3 ? 0xffffff : P.prop2, { p: [-1.75 + i * 0.44, 0.1, -1.1], s: [0.025, 3.3, 0.025] });
    for (const [x, y, s] of [[-1.3, 2.1, 0.34], [1.35, 1.5, 0.44]]) k.add(orb(9, 7), P.prop2, { p: [x, y, -0.95], s: [s, s * 1.7, s] });
  },
  deep(k, P) {
    for (const [x, y, z, s] of [[-2, 2.5, -0.9, 0.52], [2.05, 3.0, -1.0, 0.62], [-1.0, 3.5, -1.7, 0.4], [1.0, 2.0, -1.9, 0.36]]) {
      k.add(cyl(1, 1, 4), 0x5fd0d8, { p: [x, 0, z], s: [0.035, y, 0.035] });
      lantern(k, x, y, z, s, P);
    }
    for (let i = 0; i < 6; i++) k.add(orb(8, 6), i % 2 ? 0x2fb9c0 : 0x1b8794, { p: [2.35 * sin(2 + i * 0.55), 0.1, 2.35 * cos(2 + i * 0.55)], s: [0.32, 0.22 + 0.1 * (i % 3), 0.32] });
  },
  stair(k, P) {
    // the chair
    k.add(box(), P.edge, { p: [0, 0.75, -1.5], s: [1.5, 0.3, 1.0] });
    k.add(box(), P.edge, { p: [0, 1.9, -1.95], s: [1.6, 3.4, 0.22] });
    k.add(cone(4), P.edge, { p: [0, 3.5, -1.95], s: [1.05, 0.8, 0.16] });
    for (const x of [-0.75, 0.75]) (k.add(box(), P.prop, { p: [x, 0.6, -1.5], s: [0.2, 1.7, 0.95] }), k.add(orb(8, 6), GOLD, { p: [x, 1.5, -1.05], s: 0.17 }));
    for (let i = 0; i < 9; i++) k.add(sword(), 0xfff7ee, { p: [2.35 * sin(1.2 + i * 0.49), 0, 2.35 * cos(1.2 + i * 0.49)], s: 0.62, r: [0, i, 0.14 * sin(i * 3)] });
  },
  wheel(k, P) {
    k.add(cyl(1, 1, 26), P.prop, { p: [0, 0, 0], s: [1.9, 0.12, 1.9] });
    k.add(cyl(1, 1, 26), P.floor, { p: [0, 0.12, 0], s: [1.6, 0.05, 1.6] });
    [[-2.15, 0.3, 0.8], [2.2, -0.2, 1.05], [-1.6, -1.6, 1.2], [1.7, -1.5, 0.7], [-2.1, 1.4, 0.5]].forEach(([x, z, h], i) =>
      k.add(spun('hpot', [[0, 0], [0.55, 0], [0.85, 0.45], [0.6, 0.95], [0.72, 1.1], [0.5, 1.1], [0, 1.0]], 12), i % 2 ? P.prop2 : P.edge, { p: [x, 0, z], s: [0.5 * h + 0.12, h, 0.5 * h + 0.12] }));
  },
  glass(k, P) {
    for (let i = 0; i < 3; i++) k.add(hoop(0.035, PI, 18), 0xffffff, { p: [0, 0, -1.7 + i * 0.9], s: [2.3, 3.4, 2.3] });
    for (let i = 0; i < 9; i++) {
      const a = 1.1 + i * 0.5,
        x = 2.1 * sin(a),
        z = 2.1 * cos(a),
        h = 0.8 + 0.7 * sin(i * 2.7) ** 2;
      k.add(cyl(0.7, 1, 5), P.prop, { p: [x, 0, z], s: [0.08, h, 0.08] });
      k.add(orb(8, 6), i % 3 ? P.prop : P.prop2, { p: [x, h, z], s: [0.42, 0.36, 0.42], sway: 0.2, base: 0 });
    }
  },
  boards(k, P) {
    for (const x of [-2.1, 2.1]) for (const z of [-1.4, 1.2]) k.add(box(), P.prop, { p: [x, z > 0 ? 0.7 : 1.9, z], s: [0.18, z > 0 ? 1.4 : 3.8, 0.18] });
    k.add(box(), P.prop2, { p: [0, 3.4, -1.4], s: [4.9, 0.18, 0.5], r: [0, 0, 0.06] });
    k.add(box(), P.prop2, { p: [0, 1.9, -1.5], s: [4.7, 0.18, 0.4], r: [0, 0, -0.05] });
    for (let i = 0; i < 6; i++) k.add(box(), P.prop2, { p: [2.55, 0.4 + i * 0.55, -0.5], s: [0.1, 0.09, 0.75] });
    for (const z of [-0.85, -0.15]) k.add(box(), P.prop, { p: [2.55, 1.8, z], s: [0.1, 3.8, 0.1] });
  },
  under(k, P) {
    for (let i = 0; i < 4; i++) {
      const a = 1.6 + i * 1.05;
      k.add(box(), P.line, { p: [2.1 * sin(a), 0.45, 2.1 * cos(a)], s: [0.5, 0.1, 0.5], r: [0, a, 0] });
      k.add(box(), P.line, { p: [2.35 * sin(a), 0.95, 2.35 * cos(a)], s: [0.5, 1.0, 0.08], r: [0, a, 0] });
    }
    k.add(cyl(1, 1, 14), P.line, { p: [0, 0.62, -1.2], s: [1.15, 0.09, 0.8] });
    k.add(cyl(1, 1, 7), P.line, { p: [0, 0, -1.2], s: [0.14, 0.62, 0.14] });
  },
}; // prettier-ignore
// their shadows are for a floor that goes on for ever
export const flatShade = (g) => g.traverse((q) => q.material && q.material.stencilWrite && (q.visible = false));
// F: from the bottom, [{ id, y, known, n (rooms), done (how many of them), kinds, fell: [how many times in each], who: [ids], here }]
// o: { home: [whoever lives on the shore], blade, you: [floor, room], level(): how high to look, if it is not at a floor }
export function tower(g, F, o) {
  const T = new THREE.Group(),
    k = new Kit(),
    at = {}; // where each step is
  g.add(T);
  // the shore, and the sea
  k.add(cyl(1, 1, 40), 0x18b0a4, { p: [0, -0.7, 0], s: [9.5, 0.12, 7.5] });
  k.add(cyl(1, 1.06, 32), 0xf4dfae, { p: [0.6, -0.62, 0.9], s: [5.6, 0.62, 3.9] });
  o.home.forEach((w, i) => {
    const a = (i / max(1, o.home.length)) * PI * 1.5 - 0.6,
      q = [0.6 + 4.2 * sin(a), 0, 1.1 + 2.7 * cos(a)];
    k.add(spun('hpawn', pawn, 10), INKCOL[w] ?? 0xffffff, { p: q, s: 0.5 });
    k.add(orb(6, 5), INK, { p: [q[0], 0.86, q[2] + 0.17], s: 0.07, glow: 1 });
  });
  if (o.home.length) {
    k.add(cone(6), 0xff5a3c, { p: [0.6, 0, 1.3], s: [0.3, 0.8, 0.3], glow: 1 });
    k.add(cone(5), GOLD, { p: [0.6, 0, 1.36], s: [0.17, 0.5, 0.17], glow: 1 });
  }
  let was = 0;
  F.forEach((f, i) => {
    if (f.flat) return;
    const P = PAL[f.id] || PAL.reeds,
      grey = (c, m = 0.86) => (f.known ? c : mix(c, 0xbfe9e2, m)),
      y = f.y,
      low = y < 0,
      s = i % 2 ? -1 : 1;
    // what holds it up, or down
    k.add(cyl(0.8, 1, 12), grey(mix(P.edge, INK, 0.25)), { p: [0, was, -1.2], s: [0.62, y - was - 1.0, 0.62] });
    k.add(spun('hplate', plate, 34), grey(P.edge), { p: [0, y, 0], s: [R, 1, R] });
    k.add(cyl(1, 1, 34), grey(P.floor), { p: [0, y - 0.02, 0], s: [R * 0.985, 0.06, R * 0.985] });
    k.add(cyl(1, 1, 34), grey(P.line), { p: [0, y + 0.01, 0], s: [R * 0.7, 0.05, R * 0.7] });
    k.add(cyl(1, 1, 34), grey(P.floor), { p: [0, y + 0.02, 0], s: [R * 0.66, 0.06, R * 0.66] });
    if (f.known && SET[f.id]) {
      const q = new Kit();
      SET[f.id](q, P);
      const b = k.P.length / 3;
      for (let j = 0; j < q.P.length; j += 3) k.P.push(q.P[j], q.P[j + 1] + y + 0.06, q.P[j + 2]);
      for (const L of ['N', 'K', 'S']) for (const v of q[L]) k[L].push(v);
      for (const v of q.I) k.I.push(v + b);
    }
    // the rooms, going up the side of it to whoever is at the end. Under the beach they go down
    const from = low ? 0 : i && F[i - 1].y > 0 ? F[i - 1].y : 0,
      step = (u) => {
        const a = s * (2.75 - u * 2.35),
          r = 3.95 - 0.5 * u;
        return [r * sin(a), from + (y - from) * (0.1 + 0.82 * u), r * cos(a)];
      };
    for (let j = 0; j < f.n; j++) {
      const u = f.n > 1 ? j / (f.n - 1) : 0.6,
        q = step(u),
        past = j < f.done,
        here = f.here === j;
      at[f.key + '.' + j] = q;
      k.add(cyl(1, 0.62, 12), grey(P.edge), { p: [q[0], q[1] - 0.34, q[2]], s: [0.8, 0.3, 0.8] });
      k.add(cyl(1, 1, 16), here ? GOLD : grey(past ? P.line : P.floor), { p: [q[0], q[1] - 0.05, q[2]], s: [0.76, 0.07, 0.76] });
      // little steps between one and the next
      const v = j < f.n - 1 ? (j + 1) / (f.n - 1) : 1.12;
      for (let m = 1; m < 5; m++) {
        const w = step(u + ((v - u) * m) / 5);
        k.add(box(), grey(m % 2 ? P.line : P.floor), { p: w, s: [0.5, 0.11, 0.32], r: [0, s * (2.75 - (u + ((v - u) * m) / 5) * 2.35), 0] });
      }
      // where you have come to grief: some of you is still there
      const n = f.fell[j] || 0;
      if (n) {
        k.add(orb(10, 6), YOU, { p: [q[0] - 0.1, q[1] + 0.02, q[2] + 0.12], s: [min(0.6, 0.26 + n * 0.05), 0.09, min(0.5, 0.2 + n * 0.045)] });
        k.add(sword(), 0xf2fdff, { p: [q[0] - 0.22, q[1], q[2]], s: 0.42, r: [0.2, 0.5, 0.25] });
      }
    }
    at[f.key + '.' + f.n] = [-1.75, y + 0.06, 1.75];
    const n = f.fell[f.n] || 0;
    if (n) {
      k.add(orb(12, 6), YOU, { p: [1.35, y + 0.09, 1.7], s: [min(0.95, 0.35 + n * 0.06), 0.1, min(0.62, 0.24 + n * 0.05)] });
      k.add(sword(), 0xf2fdff, { p: [1.35, y + 0.06, 1.62], s: 0.62, r: [0.15, 0.5, 0.22] });
    }
    was = y;
  }); // prettier-ignore
  const M = k.mesh();
  T.add(M);
  // people: a shape for each, except for the one you are looking at, who is really there
  const L = F.map((f) => {
    if (f.flat || !f.seats.length) return new THREE.Group();
    const q = new Kit(),
      w = f.who[0];
    q.add(spun('hpawn', pawn, 14), w ? (INKCOL[w] ?? 0xffecd2) : INK, { p: [0, 0, 0], s: 1.15 });
    if (w) for (const x of [-0.17, 0.17]) q.add(orb(7, 5), INK, { p: [x, 2.0, 0.36], s: [0.09, 0.12, 0.09], glow: 1 });
    const m = q.mesh();
    m.position.set(0, f.y + 0.06, 0.5);
    T.add(m);
    return m;
  });
  // and you, on whichever step it is
  let me = null;
  if (o.you && at[o.you]) {
    const h = new THREE.Group();
    h.position.set(...at[o.you]);
    T.add(h);
    me = new Squid(h, { size: 0.5 });
    me.setBlade(o.blade);
    me.st = { x: 0, z: 0, y: 0, a: 0.2, st: 'free', t: 0 };
    flatShade(h);
  }
  let sel = -1,
    y = null,
    rig = null,
    seat = null,
    late = 0;
  const set = (i) => {
    if (i === sel) return;
    sel = i;
    if (rig) (rig.dispose(), T.remove(seat), (rig = null));
    L.forEach((m, j) => (m.visible = j !== i || !F[i].who.length));
    late = 0.09;
  };
  const F0 = () => F[sel];
  return {
    set,
    // whoever is really there
    who: () => rig && rig.o,
    update(dt, t, still) {
      const f = F0(),
        to = o.level ? -o.level(dt) : f ? -f.y - (f.flat ? 2.2 : 0) : 0; // from the sand you look up
      y = y == null || still || o.level ? to : damp(y, to, 6, dt);
      T.position.y = y;
      if (late > 0 && (late -= dt) <= 0 && f && f.who[0] && RIGS[f.who[0]]) {
        seat = new THREE.Group();
        seat.position.set(0, f.y + 0.06, 0.6);
        T.add(seat);
        rig = RIGS[f.who[0]](seat);
        const d = MASTERS[f.who[0]] || ENEMIES[f.who[0]] || {};
        rig.o = { k: f.who[0], x: 0, z: 0, y: 0, a: 0.15, st: 'idle', t: 0, combo: 0, flash: 0, spawnT: 0, d, r: d.r || 0.7, hp: 1, max: 1, post: 0, postMax: 1, eyes: 1, low: 0, master: 1 }; // prettier-ignore
        L[sel].visible = false;
        flatShade(seat);
      }
      if (rig) ((rig.o.t += dt), rig.update(rig.o, dt, 0.28));
      if (me) {
        me.st.t += dt;
        me.st.y = still ? 0 : 0.12 * Math.abs(sin(t * 2.4));
        me.update(me.st, dt);
      }
    },
    dispose() {
      if (rig) rig.dispose();
      if (me) me.dispose();
      T.traverse((q) => q.geometry && q.geometry.dispose());
      g.remove(T);
    },
  };
}
