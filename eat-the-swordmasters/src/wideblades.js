// The shapes of the five new swords: in your hand, standing on the log at the shore, and where you find them.
// Hilt at the origin, blade along +y, edge toward +z, like every other sword here.
import * as THREE from 'three';
import { C, V, part, ink, ball, lathe, bladeGeo, Strands, damp } from './gfx.js';
const { sin, cos, PI } = Math;
const cyl = (a, b, h, n = 9) => new THREE.CylinderGeometry(a, b, h, n);
// a flat plate cut out of an outline [[y, half width], ...], a little thick, with a ridge down the middle
function plate(L, t = 0.035, bow = 0) {
  const P = [],
    I = [];
  L.forEach(([y, w, z = 0], i) => {
    const b = bow * Math.pow(y / L[L.length - 1][0], 2);
    P.push(0, y, z + b + w, t, y, z + b, 0, y, z + b - w, -t, y, z + b);
    if (!i) return;
    for (let k = 0; k < 4; k++) {
      const a = (i - 1) * 4 + k,
        c = (i - 1) * 4 + ((k + 1) % 4);
      I.push(a, c, a + 4, c, c + 4, a + 4);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
// the hook: a flat blade bent along a curve in the plane of its own edge
function bent(f, n, w, t) {
  const P = [],
    I = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      [y, z] = f(u),
      [y1, z1] = f(Math.min(1, u + 0.02)),
      [y0, z0] = f(Math.max(0, u - 0.02)),
      l = Math.hypot(y1 - y0, z1 - z0) || 1,
      ny = -(z1 - z0) / l,
      nz = (y1 - y0) / l,
      W = w(u);
    P.push(0, y + ny * W, z + nz * W, t, y, z, 0, y - ny * W * 0.55, z - nz * W * 0.55, -t, y, z);
    if (!i) continue;
    for (let k = 0; k < 4; k++) {
      const a = (i - 1) * 4 + k,
        c = (i - 1) * 4 + ((k + 1) % 4);
      I.push(a, c, a + 4, c, c + 4, a + 4);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
export const quest = (u) => {
  // up the stem, and round
  if (u < 0.42) return [0.1 + (u / 0.42) * 1.12, 0.05 * sin((u / 0.42) * PI)];
  const a = ((u - 0.42) / 0.58) * 4.35,
    r = 0.44 * (1 + 0.1 * sin(a));
  return [1.22 + 0.44 - cos(a) * r + 0.02 * a, r * sin(a) * 1.05];
};
export const COLOUR = { oar: 0x37e0c0, clapper: 0xffa63d, reply: 0xf4ecff, question: 0xff7a4a, after: 0x8dffd0 };
// mk(colour, options) makes a material. Returns a group; what has to move by itself is in userData
export const WIDE = {
  oar(m) {
    const g = new THREE.Group(),
      wood = m(0xffb45a, { shade: 0xa8483c, gloss: 0.96 }),
      paint = m(0x37e0c0, { shade: 0x146a8a, glow: 0.35, gloss: 0.94 });
    g.add(part(cyl(0.05, 0.062, 2.5), wood, { p: [0, 0.2, 0] }));
    g.add(part(new THREE.CapsuleGeometry(0.06, 0.3, 4, 8), wood, { p: [0, -1.06, 0], r: [PI / 2, 0, 0] }));
    g.add(part(plate([[1.3, 0.05], [1.55, 0.2], [1.85, 0.3], [2.5, 0.27], [2.66, 0.18], [2.7, 0.02]], 0.055), paint, {})); // prettier-ignore
    g.add(part(new THREE.BoxGeometry(0.125, 0.1, 0.62), m(0xfff4dc, { glow: 0.3 }), { p: [0, 2.22, 0], sh: false }));
    g.add(part(cyl(0.085, 0.085, 0.14), m(0xff3b2f), { p: [0, 0.32, 0] }), part(cyl(0.085, 0.085, 0.08), m(0xff3b2f), { p: [0, 0.52, 0] })); // prettier-ignore
    return g;
  },
  clapper(m) {
    // a short grip and a ring. The bell's tongue is on the other end of a rope, and has its own ideas
    const g = new THREE.Group();
    g.add(part(cyl(0.055, 0.06, 0.42), m(0x5b1f4a), { p: [0, -0.1, 0] }));
    g.add(part(new THREE.TorusGeometry(0.11, 0.04, 7, 14), m(0xffc93d, { shade: 0xb5602b, gloss: 0.93 }), { p: [0, 0.2, 0] }));
    return g;
  },
  bob(m) {
    const g = new THREE.Group(),
      br = m(0xffa63d, { shade: 0x9a3a2a, rim: 0xfff0c0, gloss: 0.92, glow: 0.12 });
    g.add(part(lathe([[0, -0.4], [0.17, -0.37], [0.31, -0.22], [0.34, -0.04], [0.26, 0.14], [0.12, 0.26], [0.09, 0.44], [0.13, 0.5], [0, 0.52]], 16), br, {})); // prettier-ignore
    g.add(part(new THREE.TorusGeometry(0.335, 0.035, 6, 20), m(0xffe9b0, { glow: 0.4 }), { p: [0, -0.06, 0], r: [PI / 2, 0, 0], sh: false })); // prettier-ignore
    return g;
  },
  reply(m) {
    // for opening letters. The guard is the letter
    const g = new THREE.Group();
    g.add(part(plate([[0.05, 0.075], [0.5, 0.085], [1.5, 0.06], [1.98, 0.035], [2.16, 0.004]], 0.03), m(0xf6f0ff, { shade: 0xa9a0f0, glow: 0.5 }), {})); // prettier-ignore
    g.add(part(cyl(0.035, 0.045, 0.44, 8), m(0x3a1f7a), { p: [0, -0.2, 0] }), part(ball(0.075, 10, 8), m(0xffc93d), { p: [0, -0.44, 0] })); // prettier-ignore
    const env = m(0xfff4dc, { shade: 0xd89ab8 });
    g.add(part(new THREE.BoxGeometry(0.62, 0.05, 0.42), env, { p: [0, 0.02, 0] }));
    const f = new THREE.BufferGeometry();
    f.setAttribute('position', new THREE.Float32BufferAttribute([-0.31, 0.05, 0.21, 0.31, 0.05, 0.21, 0, 0.09, -0.05], 3));
    f.setIndex([0, 1, 2]);
    f.computeVertexNormals();
    g.add(part(f, m(0xffd3e4, { shade: 0xc97aa8, side: THREE.DoubleSide }), { sh: false }));
    g.add(part(cyl(0.085, 0.085, 0.05, 12), m(0xff2f4e, { gloss: 0.9 }), { p: [0, 0.09, -0.03], sh: false }));
    return g;
  },
  question(m) {
    const g = new THREE.Group();
    g.add(part(bent(quest, 34, (u) => 0.1 + 0.07 * sin(u * PI) - (u > 0.9 ? (u - 0.9) * 1.4 : 0), 0.04), m(0xff7a4a, { shade: 0xb02a5a, rim: 0xfff0c8, glow: 0.4 }), {})); // prettier-ignore
    g.add(part(cyl(0.05, 0.055, 0.42, 8), m(0x2a1330), { p: [0, -0.12, 0] }));
    // and the point of it, underneath
    g.add(part(ball(0.15, 14, 10), m(0xff7a4a, { shade: 0xb02a5a, rim: 0xfff0c8, glow: 0.4, gloss: 0.93 }), { p: [0, -0.5, 0] }));
    g.add(part(cyl(0.12, 0.12, 0.05, 12), m(0xffe45c), { p: [0, 0.07, 0] }));
    return g;
  },
  after(m) {
    const g = new THREE.Group();
    g.add(part(bladeGeo(1.8, 0.13, 0.13), m(0x3a2a8a, { shade: 0x150a40, rim: 0x8dffd0, gloss: 0.9 }), {}));
    g.add(part(bladeGeo(1.72, 0.035, 0.13), m(0x8dffd0, { glow: 1 }), { p: [0, 0.02, 0.13], out: false, sh: false }));
    g.add(part(cyl(0.045, 0.05, 0.42, 7), m(0x150a30), { p: [0, -0.18, 0] }));
    // a guard with a hand on it, a little slow
    g.add(part(new THREE.TorusGeometry(0.15, 0.032, 6, 18), m(0x8dffd0, { shade: 0x2a8a8a, glow: 0.4 }), { r: [PI / 2, 0, 0] }));
    return g;
  },
  // the same sword, a moment ago
  ghost(m) {
    const g = new THREE.Group();
    g.add(part(bladeGeo(1.8, 0.12, 0.13), m(0x8dffd0, { glow: 1, alpha: 0.5 }), { out: false, sh: false }));
    return g;
  },
};
// for places that only want one to look at: standing point down, or lying about. h: which end is up
export function standing(k) {
  const m = (c, o) => ink(c, o),
    g = WIDE[k](m);
  if (k === 'clapper') {
    const b = WIDE.bob(m);
    b.position.set(0, 1.55, 0);
    b.rotation.x = PI;
    g.add(b, part(cyl(0.03, 0.03, 1.0, 6), m(0xf3e6d2, { shade: 0xb07a6a }), { p: [0, 0.68, 0] }));
  }
  if (k === 'after') {
    const q = WIDE.ghost(m);
    q.position.set(0.12, 0, 0.1);
    q.rotation.z = -0.09;
    g.add(q);
  }
  return g;
}
export const LENGTH = { oar: 2.6, clapper: 1.9, reply: 2.1, question: 1.85, after: 1.8 };
const _a = V(),
  _b = V(),
  _c = V(),
  _d = V(),
  _q = new THREE.Quaternion();
// what has to be moved every frame, for a Squid that is carrying one. rig.late calls these with (q, dt)
export function carry(rig, k) {
  const m = (c, o) => rig.m(c, o),
    own = [],
    drop = () => own.forEach((o) => (rig.w.remove(o), o.traverse((q) => q.geometry && q.geometry.dispose())));
  if (k === 'clapper') {
    const bob = WIDE.bob(m),
      rope = new Strands(1, 16, 6, m(0xf3e6d2, { shade: 0xb07a6a })),
      at = V(),
      v = V();
    let on = false;
    rig.w.add(bob, rope.mesh);
    own.push(bob, rope.mesh);
    return {
      drop,
      bob,
      f(q, dt) {
        const S = rig.sword,
          h = S.position,
          c = q.c,
          live = q.st === 'atk' && c && !c.gone;
        bob.visible = rope.mesh.visible = S.visible && !rig.wOut;
        _b.set(0, 1, 0).applyQuaternion(S.quaternion);
        let k0 = 15;
        if (live && q.t < c.pre + c.act + 0.06) {
          // out at the full length of it, going round
          // and in the middle of its way round, or on the floor, at the moment the rules say it lands (hitsword.js)
          const hs = rig.hitHand,
            w = Math.min(1, hs.u),
            th = c.slam ? 0 : hs.turn,
            R = (c.slam ? c.r * (0.25 + 0.7 * w) : c.r * 0.93) - (c.let ? 0.8 : 0);
          _a.set(q.x + sin(q.a + th) * R, c.slam ? 3.7 - 3.35 * w * w : 1.05, q.z + cos(q.a + th) * R);
          k0 = w > 0 || q.t >= c.pre ? 95 : 24;
        } else if (q.st === 'wind') {
          const th = rig.t * 13;
          _a.set(q.x + sin(th) * 2.1, 3.1, q.z + cos(th) * 2.1);
          k0 = 40;
        } else if (q.st === 'guard') _a.copy(h).addScaledVector(_b, 0.8).setY(1.0);
        else {
          // the rest of the time you drag it
          _a.set(h.x - sin(q.a - 0.5) * 0.75, 0.36, h.z - cos(q.a - 0.5) * 0.75);
          if (on) {
            const l = Math.hypot(at.x - h.x, at.z - h.z);
            if (l < 1.5 && l > 0.3) _a.set(at.x, 0.36, at.z);
          }
          k0 = 12;
        }
        if (!on || at.distanceTo(_a) > 9) at.copy(_a);
        on = true;
        const e = 1 - Math.exp(-k0 * dt);
        v.copy(at);
        at.lerp(_a, e);
        bob.position.copy(at);
        // it hangs, or streams out, from the rope
        _c.subVectors(h, at).normalize();
        _q.setFromUnitVectors(_d.set(0, 1, 0), _c);
        bob.quaternion.slerp(_q, 1 - Math.exp(-22 * dt));
        _d.copy(h).addScaledVector(_b, 0.2);
        _a.copy(at).addScaledVector(_c, 0.5);
        const far = _d.distanceTo(_a),
          sag = Math.max(0, 1.5 - far) * 0.5;
        _b.lerpVectors(_d, _a, 0.33).y -= sag;
        _c.lerpVectors(_d, _a, 0.67).y -= sag;
        _b.y = Math.max(0.08, _b.y);
        _c.y = Math.max(0.08, _c.y);
        rope.bez(0, _d, _b, _c, _a, 0.034, 0.034);
        rope.done();
      },
    };
  }
  if (k === 'after') {
    const g = WIDE.ghost(m),
      P = [];
    rig.w.add(g);
    own.push(g);
    let t = 0;
    return {
      drop,
      f(q, dt) {
        const S = rig.sword;
        t += dt;
        P.push({ t, p: S.position.clone(), q: S.quaternion.clone() });
        while (P.length > 2 && P[1].t < t - 0.13) P.shift();
        const o = P[0];
        g.visible = S.visible;
        g.position.copy(o.p);
        g.quaternion.copy(o.q);
        // when nothing is moving it stands just beside the first one, so there are always two
        const near = Math.max(0, 1 - g.position.distanceTo(S.position) * 5);
        g.position.x += 0.1 * near;
        g.position.y += 0.07 * near;
      },
    };
  }
  return { drop, f: null };
}
void C;
void damp;
