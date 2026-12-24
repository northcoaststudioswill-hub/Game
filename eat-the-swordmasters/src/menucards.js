// What you choose between in the middle of a hunt: what to grow, which way to go, what to say, whether to eat somebody. The panels and their buttons are where
// they always were (main.js); this cuts the one you pick in two, shows you what you are pointing at, and is the only thing that knows how any of it looks.
//   reward  you, there in the room, with the thing already grown          doors  a doorway, and as much as you can see through it
import * as THREE from 'three';
import { C, TAU, bladeGeo, ink, part, ball } from './gfx.js';
import { RIGS } from './rigs.js';
import { TALL } from './see.js';
import { POOL } from './run.js';
import { el, $ } from './menu.js';
const { sin, cos, floor, max } = Math,
  PICKS = '#reward .pick,#doors .pick,#meet .opt,#choice .big';
export class Cards {
  // c: { panel, sim, run, still, try(id): be somebody who has grown it, or with nothing, yourself again }
  constructor(menu, c) {
    Object.assign(this, { m: menu, c, was: null, at: null, t: 0 });
    // a press that somebody really made is a cut first, and does what it does when the halves have parted. A press by a script does not wait
    addEventListener(
      'click',
      (e) => {
        const b = e.target.closest && e.target.closest(PICKS);
        if (!b || b.disabled || e.defaultPrevented) return;
        if (b.dataset.cut) return void delete b.dataset.cut;
        if (!e.isTrusted && !menu.real) return;
        menu.real = 0;
        e.stopImmediatePropagation();
        e.preventDefault();
        if (menu.cutting) return;
        b.closest('.panel').classList.add('chosen'); // the rest of them fall away
        menu.cut(b, () => ((b.dataset.cut = 1), b.click()));
      },
      true,
    );
  }
  // is it a doorway that is being drawn, and not the room
  get stands() {
    return this.was === 'doors';
  }
  frame(dt) {
    const { c } = this,
      P = c.panel();
    if (P !== this.was) this.turn(P);
    if ((P !== 'reward' && P !== 'doors') || !c.run()) return; // they may be on their way out, with nobody left to try it on
    this.t += dt;
    const box = $(P),
      L = [...box.querySelectorAll('.pick')],
      dev = document.body.dataset.dev,
      f = document.activeElement;
    // whatever is under the mouse, or else whatever is picked. On glass nothing is, so they take turns
    let b = (dev === 'kb' && L.find((q) => q.matches(':hover'))) || L.find((q) => q === f);
    if (dev === 'touch' && !box.classList.contains('chosen')) {
      b = L[floor(this.t / 2.2) % max(1, L.length)];
      L.forEach((q) => q.classList.toggle('look', q === b));
    }
    if (b && b !== this.at) ((this.at = b), (this.late = this.first ? 0 : 0.1), (this.first = 0));
    if (this.late != null && (this.late -= dt) <= 0) {
      this.late = null;
      const k = this.at && this.at.dataset.k;
      if (P === 'reward') c.try(k || null);
      else {
        this.m.stand.field(FIELD[k] || (k && k.startsWith('e_') ? 'gold' : 'sun'));
        this.m.stand.look(glimpse(k, c.run()));
      }
    }
    if (P === 'doors') this.fit();
  }
  fit() {
    const up = innerWidth / innerHeight < 0.9,
      S = this.m.stand;
    S.win = up ? [0.5, 0.17, 0.96, 0.32] : [0.83, 0.5, 0.32, 0.96];
  }
  turn(P) {
    const { c } = this;
    if (this.was === 'reward') c.try(null);
    if (this.was === 'doors') this.m.stand.shut();
    if (this.was) $(this.was)?.classList.remove('chosen');
    this.was = P;
    this.at = null;
    this.t = 0;
    this.first = 1;
    if (P !== 'reward' && P !== 'doors') return;
    if (P === 'doors') (this.fit(), this.m.stand.field('sun'));
    // how much of you there is, which is half of the question
    const box = $(P).querySelector('.in'),
      p = c.sim().p,
      h = box.querySelector('.sethp') || el('div', 'sethp');
    h.replaceChildren(el('i'), el('span', '', `${Math.ceil(p.hp)} of ${p.max}`));
    h.firstChild.style.setProperty('--v', Math.max(0, Math.min(1, p.hp / p.max)));
    h.setAttribute('aria-label', `${Math.ceil(p.hp)} of ${p.max} health`);
    box.querySelector('h2').after(h);
  }
}
const FIELD = { hunt: 'weir', elite: 'ink', whet: 'dusk', shell: 'rose', stranger: 'gold', pool: 'sea', hold: 'night', ward: 'sea', stake: 'weir', dark: 'night', chase: 'dusk', feast: 'rose', shut: 'ink' }, // prettier-ignore
  flat = (col, o) => new THREE.MeshBasicMaterial({ color: C(col), toneMapped: false, side: THREE.DoubleSide, ...o }),
  INK = 0x1b0d2b;
// ---- through a door. A frame of ink with light behind it, and whoever is there is only a shape against it
export function glimpse(k = '', run) {
  const at = run ? run.floor : 0,
    P = POOL[Math.min(at, POOL.length - 1)],
    n = run ? run.room + at * 3 : 0,
    kind = GLIMPSE[k] || (k.startsWith('p_') ? GLIMPSE.hunt : k.startsWith('e_') ? GLIMPSE.stranger : GLIMPSE.any),
    who = [0, 1, 2].map((i) => P[(n + i * 2) % P.length]);
  return {
    key: 'door' + k, orbit: 1, yaw: 0.13, h: 3.5, wide: 3.7, up: -0.3, sil: kind.sil ? INK : null,
    make: (g) => {
      const T = [],
        rigs = [],
        put = (geo, col, x, y, z, o = {}) => {
          const m = new THREE.Mesh(geo, col.isMaterial ? col : flat(col, o));
          m.position.set(x, y, z);
          m.frustumCulled = false;
          g.add(m);
          return m;
        },
        body = (id, x, z, f) => {
          const r = RIGS[id](g),
            o = { k: id, x, z, y: 0, a: -0.4, st: 'idle', t: x * 3, combo: 0, flash: 0, spawnT: 0, d: {}, r: 0.6, hp: 1, max: 1, post: 0, postMax: 1, eyes: 1, low: 0 };
          rigs.push(r);
          T.push((dt, t) => (f && f(o, t), (o.t += dt), r.update(o, dt, 0.28)));
          return o;
        };
      // the frame leans the way the sword does
      const lean = new THREE.Shape([[-1.7, 0], [-1.36, 3.3], [1.86, 3.3], [1.52, 0]].map(([x, y]) => new THREE.Vector2(x, y))),
        hole = new THREE.Shape([[-1.42, 0], [-1.1, 3.02], [1.54, 3.02], [1.22, 0]].map(([x, y]) => new THREE.Vector2(x, y))),
        lit = new THREE.ShapeGeometry(hole);
      if (k !== 'shut') lean.holes.push(new THREE.Path(hole.getPoints()));
      put(new THREE.ShapeGeometry(lean), INK, 0, 0, -0.9);
      // the way in: three walls, seen from in here only, and what is at the end of them
      const Q = [[-1.42, 0], [-1.1, 3.02], [1.54, 3.02], [1.22, 0]],
        V = [];
      Q.slice(0, 3).forEach(([x, y], i) => {
        const [u, w] = Q[(i + 1) % 4],
          [a, b, c, d] = [[x, y, -0.9], [u, w, -0.9], [u, w, -3], [x, y, -3]];
        V.push(...a, ...c, ...b, ...a, ...d, ...c);
      });
      const way = new THREE.BufferGeometry();
      way.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
      if (k !== 'shut') put(way, C(kind.lit).multiplyScalar(0.62).getHex(), 0, 0, 0, { side: THREE.FrontSide });
      put(lit, kind.lit, 0, 0, -3);
      // and the light comes out over the floor
      const f = put(new THREE.PlaneGeometry(2.7, 3.4).rotateX(-Math.PI / 2), kind.lit, 0.1, 0.012, 0.8, { transparent: true, opacity: 0.4, depthWrite: false });
      f.renderOrder = -0.5;
      kind.make({ g, put, body, T, who });
      return {
        update: (dt, t) => T.forEach((q) => q(dt, t)),
        dispose: () => {
          rigs.forEach((r) => r.dispose());
          g.traverse((o) => o.geometry && (o.geometry.dispose(), o.material.isMeshBasicMaterial && o.material.dispose())); // the inks are everybody's
        },
      };
    },
  }; // prettier-ignore
}
const GLIMPSE = {
  hunt: { lit: 0xffc400, sil: 1, make: ({ body, who }) => (body(who[0], -0.55, -1.7), body(who[1], 0.75, -2), body(who[2], 0.1, -2.3)) }, // prettier-ignore
  any: { lit: 0xffc400, make: motes },
  elite: {
    lit: 0xff3b2f,
    sil: 1,
    make: ({ body, put, T, who }) => {
      const o = body(who[1], 0.1, -1.6);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU,
          m = put(new THREE.ConeGeometry(0.12, 0.6, 4), 0xffc400, 0, 0, 0);
        T.push((dt, t) =>
          m.position.set(o.x + sin(a + t) * 0.4, (TALL[who[1]] || 1.75) + 0.3 + 0.06 * sin(t * 3), o.z + cos(a + t) * 0.4),
        );
      }
    },
  },
  stranger: {
    lit: 0xffe0a0,
    sil: 1,
    make: ({ body, put, T }) => {
      body('spear', 0.2, -1.7, (o, t) => (o.a = 2.4 + 0.25 * sin(t * 0.6)));
      const l = put(new THREE.SphereGeometry(0.2, 12, 10), 0xff5a3c, -0.75, 0.3, -1.4);
      T.push((dt, t) => l.scale.setScalar(1 + 0.12 * sin(t * 7)));
    },
  },
  whet: {
    lit: 0xc9c4ff,
    make: ({ g, T, put }) => {
      const st = part(new THREE.DodecahedronGeometry(0.85, 0), ink(0x7a68f0, { shade: 0x3a2a9a }), { s: [1.5, 0.62, 0.9], p: [0.1, 0.4, -1.4] }), // prettier-ignore
        b = part(bladeGeo(1.9, 0.17, 0.2), ink(0xf2fdff, { shade: 0x9fd4ff, glow: 0.55 }), {});
      g.add(st, b);
      const sp = Array.from({ length: 7 }, () => put(new THREE.PlaneGeometry(0.09, 0.09), 0xffffff, 0, 0, 0));
      T.push((dt, t) => {
        const u = 0.5 + 0.5 * sin(t * 2.6);
        b.position.set(0.75 - u * 0.9, 0.95, -1.05);
        b.rotation.set(0.2, 0, 0.95);
        sp.forEach((m, i) => {
          const q = (t * 2.3 + i / 7) % 1;
          m.position.set(-0.1 + (i - 3) * 0.24 * q, 1 + 1.3 * q - 1.5 * q * q, -0.8 + 0.3 * q);
          m.scale.setScalar((1 - q) * (u > 0.4 ? 1.6 : 0.6));
        });
      });
    },
  },
  shell: {
    lit: 0xffd9e4,
    make: ({ g, T }) => {
      const M = [ink(0xffb596, { shade: 0xc2553a }), ink(0xfff4dc, { shade: 0xd8a98a }), ink(0xff7fb6, { shade: 0xa8206e })];
      [[-0.7, -1.5, 0.8], [0.35, -1.9, 1], [0.95, -1.2, 0.62], [-0.1, -1.05, 0.5]].forEach(([x, z, s], i) => {
        const e = part(ball(0.62 * s, 18, 14), M[i % 3], { s: [1, 1.36, 1], p: [x, 0.8 * s, z] });
        g.add(e);
        T.push((dt, t) => (e.rotation.z = 0.16 * max(0, sin(t * 1.7 + i * 2)) * sin(t * 22)));
      }); // prettier-ignore
    },
  },
  pool: {
    lit: 0x9fdcff,
    make: ({ put, T }) => {
      put(new THREE.CircleGeometry(1.5, 40).rotateX(-Math.PI / 2), 0x23b7c9, 0.1, 0.03, -0.5);
      const R = [0, 1, 2].map(() => put(new THREE.RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2), 0xffffff, 0.1, 0.05, -0.5, { transparent: true })), // prettier-ignore
        S = [0, 1, 2, 3].map(() =>
          put(new THREE.CircleGeometry(0.3, 20), 0xffffff, 0, 0, 0, { transparent: true, opacity: 0.8 }),
        );
      T.push((dt, t) => {
        R.forEach((m, i) => {
          const u = (t * 0.35 + i / 3) % 1;
          m.scale.setScalar(0.15 + 1.3 * u);
          m.material.opacity = 1 - u;
        });
        S.forEach((m, i) => {
          const u = (t * 0.22 + i / 4) % 1;
          m.position.set(-0.6 + 0.42 * i + 0.15 * sin(t + i), 0.3 + 2.1 * u, -1.1);
          m.scale.setScalar(0.5 + u);
          m.material.opacity = 0.75 * (1 - u);
        });
      });
    },
  },
  hold: { lit: 0x5b2a9d, make: (q) => fire(q) },
  dark: {
    lit: 0x140a24,
    make: ({ put, T }) => {
      const s = new THREE.Shape(Array.from({ length: 8 }, (_, i) => new THREE.Vector2(cos((i / 8) * TAU) * (i % 2 ? 0.07 : 0.6), sin((i / 8) * TAU) * (i % 2 ? 0.07 : 0.6)))), // prettier-ignore
        m = put(new THREE.ShapeGeometry(s), 0xffffff, 0.2, 1.7, -1.4);
      T.push((dt, t) => {
        const u = (t * 0.7) % 1;
        m.position.x = -0.5 + (floor(t * 0.7) % 3) * 0.6;
        m.scale.setScalar(u < 0.3 ? sin((u / 0.3) * Math.PI) : 0);
        m.rotation.z = u;
      });
    },
  },
  chase: { lit: 0x8fb8ff, sil: 1, make: ({ body }) => body('skit', 0, -1.7, (o, t) => ((o.x = 1.3 * sin(t * 1.4)), (o.a = cos(t * 1.4) > 0 ? 1.6 : -1.6))) }, // prettier-ignore
  ward: { lit: 0xfff4dc, make: ({ body }) => body(RIGS.chick ? 'chick' : 'skit', 0.1, -1.2, (o, t) => (o.a = 0.6 * sin(t))) },
  stake: {
    lit: 0x7fe8c4,
    sil: 1,
    make: ({ body, put }) => {
      body('spear', 0.7, -2);
      for (const x of [-0.75, -0.3]) (put(new THREE.CylinderGeometry(0.22, 0.12, 0.42, 14), 0xffffff, x, 0.95, -1.1), put(new THREE.CylinderGeometry(0.03, 0.14, 0.3, 10), INK, x, 0.62, -1.1)); // prettier-ignore
      put(new THREE.BoxGeometry(1.5, 0.1, 0.8), INK, -0.5, 0.46, -1.1);
    },
  },
  feast: {
    lit: 0xffc9d8,
    make: ({ g, put }) => {
      put(new THREE.BoxGeometry(2.5, 0.12, 1), INK, 0.1, 0.95, -1.3);
      for (const x of [-0.9, 1.1]) put(new THREE.BoxGeometry(0.12, 0.95, 0.7), INK, x, 0.48, -1.3);
      [-0.8, -0.2, 0.4, 1].forEach((x, i) => g.add(part(ball(0.24, 14, 10), ink([0xff5a3c, 0xffc400, 0x23b7a9, 0xa98bff][i], {}), { p: [x, 1.12, -1.2], s: [1, 0.55, 1] }))); // prettier-ignore
    },
  },
  shut: {
    lit: INK,
    make: ({ put }) => {
      for (const [y, r] of [[0.8, 0.12], [1.6, -0.16], [2.4, 0.1]]) put(new THREE.PlaneGeometry(3.3, 0.42), 0xa98bff, 0.1, y, -0.8).rotation.z = r; // prettier-ignore
    },
  },
};
function motes({ put, T }) {
  const M = Array.from({ length: 12 }, () => put(new THREE.PlaneGeometry(0.1, 0.1), 0xffffff, 0, 0, 0));
  T.push((dt, t) =>
    M.forEach((m, i) => {
      const u = (t * 0.12 + i / 12) % 1;
      m.position.set(1.1 * sin(i * 5.1 + t * 0.3), 2.9 * u, -1.6 + cos(i * 2.7) * 0.6);
      m.rotation.z = t + i;
    }),
  );
}
function fire({ put, T }) {
  const F = [[0.5, 1.2, 0xff3b2f], [0.34, 0.85, 0xff8a2f], [0.2, 0.5, 0xffe45c]].map(([r, h, c], i) => put(new THREE.ConeGeometry(r, h, 9), c, 0.1, h / 2, -1.2 + i * 0.16)); // prettier-ignore
  T.push((dt, t) => F.forEach((m, i) => ((m.scale.y = 1 + 0.18 * sin(t * 11 + i * 2)), (m.rotation.z = 0.12 * sin(t * 7 + i)))));
}
