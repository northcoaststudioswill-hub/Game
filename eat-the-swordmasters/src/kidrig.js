// The student's body, at four ages. One pod, one eye, four legs, a tuft. Nothing about it is a person, and all of it says how it feels:
// the lid, the pupil, the mouth and above all the tuft on top, which it does not know about.
// Everything it can do is a row in POSES: numbers the body leans towards. kidplay.js picks the row.
import * as THREE from 'three';
import { C, V, part, Feet, clamp, lerp, damp, TAU, lathe, ball, bladeGeo } from './gfx.js';
import { Rig, RIGS, INKCOL, pose, legsOff, tipLag, follow } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u));

// it has been standing in the sea, and then it has been standing next to you
export const SKIN = [
  { skin: 0x58b4ff, deep: 0x2a49b8, tip: 0x9fd8ff },
  { skin: 0x3f9dff, deep: 0x2438a8, tip: 0xff8fc4 },
  { skin: 0x3a80ff, deep: 0x26249c, tip: 0xff6fb4 },
  { skin: 0x4a62f5, deep: 0x271878, tip: 0xff5fa8 },
];
export const ACCENT = { answer: 0xf7a59b, slip: 0xff7fc0, quick: 0xff5a2f, trick: 0xffd23d, hungry: 0xfff1d8, gentle: 0x9be04a };
// r: how wide, h: how tall, y: how high it is carried, leg: where the feet go, knee: how high the knees come, eye: how big
const SIZE = [
  { r: 0.4, h: 0.72, y: 0.52, leg: 0.42, knee: 0.52, eye: 0.28, ey: 0.2, w: 0.062, tuft: 0.34 },
  { r: 0.3, h: 0.92, y: 1.16, leg: 0.7, knee: 1.62, eye: 0.245, ey: 0.16, w: 0.052, tuft: 0.46 },
  { r: 0.38, h: 1.1, y: 1.06, leg: 0.72, knee: 1.3, eye: 0.25, ey: 0.17, w: 0.068, tuft: 0.56 },
  { r: 0.42, h: 1.38, y: 1.24, leg: 0.82, knee: 1.42, eye: 0.25, ey: 0.25, w: 0.075, tuft: 0.8 },
];
// h: lift, rx: tip forward, rz: tip sideways, lid: 0 shut 1 wide, up: how much of the lower lid is up (pleased), pup: pupil, perk: tuft,
// mo: mouth open, sm: mouth wide, air: feet off the ground, sw: sword [hilt, direction], hand: the free one, tw: how much it trembles
const P0 = { h: 0, rx: 0.06, rz: 0, lid: 0.88, up: 0, pup: 1, perk: 0.5, mo: 0.12, sm: 0.5, air: 0, tw: 0, bob: 0.04, hz: 5, lx: 0, ly: 0, ry: 0, sw: null, hand: null, wag: 0 }; // prettier-ignore
const SW = { up: [[0.42, 1.25, 0.2], [0.05, 1, 0.05]], down: [[0.5, 0.42, 0.1], [0.75, -0.35, -0.5]], back: [[0.4, 0.72, -0.2], [0.35, 0.1, -0.9]], front: [[0.05, 0.95, 0.62], [0.55, 0.85, 0.05]], lap: [[0.1, 0.45, 0.45], [1, 0.12, 0.1]], stab: [[0.2, 0.85, 0.7], [0, 0, 1]], hug: [[0.12, 0.62, 0.4], [0.12, 1, 0.1]], rest: [[0.5, 0.75, 0.18], [0.4, 0.85, 0.25]] }; // prettier-ignore
export const POSES = {
  idle: { sw: SW.rest },
  glad: { perk: 1, up: 0.35, sm: 0.9, mo: 0.2, bob: 0.07, hz: 7, wag: 1, sw: SW.rest },
  proud: { h: 0.12, rx: -0.26, perk: 1.15, lid: 0.42, up: 0.3, sm: 0.8, mo: 0.05, bob: 0.02, sw: SW.up, hand: [-0.42, 0.55, 0.05] },
  thinking: { rz: 0.16, lid: 0.55, perk: 0.2, lx: 0.5, ly: 0.7, mo: 0.03, sm: 0.25, bob: 0.02, hz: 2.4, sw: SW.back, hand: [-0.12, 0.62, 0.52] },
  itchy: { perk: 0.9, lid: 0.85, tw: 0.5, bob: 0.12, hz: 13, sm: 0.4, sw: SW.rest, wag: 1.6 },
  sulk: { h: -0.34, rx: 0.34, lid: 0.3, perk: -0.9, mo: 0.02, sm: 0.28, ly: -0.7, bob: 0.012, hz: 2, sw: SW.down, hand: [-0.1, 0.3, 0.42] },
  sore: { h: -0.2, rx: 0.12, rz: -0.14, lid: 0.44, perk: -0.35, mo: 0.06, sm: 0.3, bob: 0.02, hz: 2.4, sw: SW.lap, hand: [0.24, 0.72, 0.3] },
  sit: { h: -0.36, rx: -0.02, lid: 0.62, perk: 0.35, up: 0.2, sm: 0.6, bob: 0.02, hz: 2.6, sw: SW.lap, hand: [-0.36, 0.2, 0.36] },
  sleep: { h: -0.4, rx: 0.2, rz: 0.2, lid: 0, perk: -0.5, mo: 0.14, sm: 0.2, bob: 0.05, hz: 1.7, sw: SW.hug, hand: [0.05, 0.5, 0.36] },
  wave: { perk: 1.1, up: 0.4, sm: 1, mo: 0.5, bob: 0.08, hz: 8, sw: SW.rest, wv: 1 },
  joy: { perk: 1.3, up: 0.7, sm: 1.1, mo: 0.8, pup: 1.15, hop: 1, sw: SW.up, hand: [-0.45, 1.35, 0.1] },
  laugh: { perk: 0.9, up: 1, sm: 1.1, mo: 0.9, rx: -0.2, tw: 0.8, sw: SW.rest, hand: [-0.1, 0.55, 0.42] },
  shout: { perk: 1.1, sm: 0.8, mo: 1.3, rx: -0.12, lid: 1, h: 0.08, sw: SW.up, hand: [-0.6, 1.1, 0.2] },
  point: { perk: 1, rx: 0.1, lid: 0.9, sm: 0.5, mo: 0.5, sw: SW.stab },
  hide: { h: -0.28, rx: 0.1, lid: 0.35, pup: 0.7, perk: -0.6, sm: 0.2, sw: SW.back, hand: [0.0, 0.8, 0.46], tw: 0.4 },
  look: { lid: 0.95, perk: 0.9, pup: 1.2, rz: 0.1, sm: 0.3, mo: 0.1, sw: SW.back },
  bow: { rx: 0.95, h: -0.12, lid: 0.12, perk: 0.1, sm: 0.4, sw: SW.down, hand: [-0.2, 0.42, 0.42] },
  dig: { h: -0.2, rx: 0.5, lid: 0.6, ly: -0.8, perk: 0.4, bob: 0.1, hz: 11, sw: SW.back, hand: [-0.05, 0.1, 0.62] },
  hold: { lid: 0.85, up: 0.3, perk: 0.8, sm: 0.6, sw: SW.back, hand: [0, 0.7, 0.68] },
  // ---- in a fight
  walk: { rx: 0.2, perk: 0.3, lid: 0.8, bob: 0.08, hz: 14, sw: SW.back },
  wind: { rx: -0.22, h: -0.08, lid: 0.55, perk: -0.1, sm: 0.35, mo: 0.02, sw: SW.back },
  cut: { rx: 0.2, h: 0.04, lid: 0.35, perk: 1, sm: 0.8, mo: 0.9, sw: SW.stab, sweep: 1 },
  through: { rx: 0.25, lid: 0.25, perk: 1.3, sm: 1, mo: 1.1, sw: SW.stab, sweep: 1 },
  brace: { h: -0.12, rx: -0.04, lid: 0.32, perk: 0.7, sm: 0.35, mo: 0, sw: SW.front, hand: [-0.12, 0.98, 0.52] },
  parry: { rx: -0.3, h: 0.05, lid: 1.05, perk: 1.3, pup: 0.7, sm: 0.9, mo: 0.9, sw: SW.front },
  crouch: { h: -0.26, rx: 0.2, lid: 0.7, pup: 0.75, perk: -0.2, sm: 0.3, sw: SW.back },
  hop: { h: 0.4, rx: -0.12, rz: 0.4, lid: 1, perk: 1.2, sm: 0.8, mo: 0.5, air: 0.8, sw: SW.back },
  freeze: { h: 0.06, rx: -0.12, lid: 1.15, pup: 0.45, perk: 1.4, sm: 0.25, mo: 0.35, tw: 1, sw: SW.rest, hand: [-0.3, 0.95, 0.4] },
  down: { h: -0.42, rx: -1.45, lid: 0.45, pup: 0.6, perk: -0.6, sm: 0.4, mo: 0.5, air: 1, bob: 0.02, sw: SW.down, dz: 1 },
  up: { h: 0.12, rx: 0.1, lid: 0.9, perk: 0.9, sm: 0.5, sw: SW.up },
  out: { h: -0.36, rx: 0.1, lid: 0.5, perk: -0.2, sm: 0.4, mo: 0.03, bob: 0.02, hz: 2.6, sw: SW.hug, hand: [-0.05, 0.55, 0.42] },
  now: { h: 0.1, rx: -0.16, lid: 1, perk: 1.4, sm: 0.8, mo: 0.7, bob: 0.1, hz: 16, sw: SW.up, hand: [-0.5, 1.2, 0.25] },
  tuck: { h: -0.3, rx: 0.12, lid: 0.9, up: 0.4, perk: 1.2, sm: 1, mo: 0.4, tw: 0.9, bob: 0.05, hz: 18, sw: SW.hug, hand: [-0.05, 0.4, 0.4] },
  thrown: { h: 0, spin: 1, lid: 1, perk: 0.4, sm: 1.1, mo: 1.2, air: 1, sw: SW.stab },
  shy: { h: -0.1, rx: -0.1, lid: 0.95, pup: 0.7, perk: 0.8, sm: 0.3, sw: SW.back },
  open: { h: -0.42, rx: 0.42, lid: 0.35, perk: -1, sm: 0.3, mo: 0.3, tw: 0.3, sw: SW.down },
  sat: { h: -0.44, rx: 0.12, lid: 0.55, perk: -0.1, up: 0.15, sm: 0.6, mo: 0.08, bob: 0.03, hz: 2.6, sw: SW.lap, hand: [-0.36, 0.16, 0.36] },
}; // prettier-ignore
const NUM = ['h', 'rx', 'rz', 'ry', 'lid', 'up', 'pup', 'perk', 'mo', 'sm', 'air', 'tw', 'bob', 'lx', 'ly', 'wag'];

let LOOK = { age: 0, style: 'quick', sword: null, hab: [] };
export const setLook = (l) => (LOOK = { hab: [], ...l });
export const look = () => LOOK;

export class KidRig extends Rig {
  // l: { age, style, sword, hab, size }
  constructor(scene, l = LOOK) {
    super(scene);
    this.l = l;
    const a = clamp(l.age | 0, 0, 3),
      f = l.size || 1,
      z = (this.z = Object.fromEntries(Object.entries(SIZE[a]).map(([k, v]) => [k, k === 'ey' ? v : v * f]))),
      c = SKIN[a],
      ac = ACCENT[l.style] || ACCENT.quick;
    this.a0 = a;
    this.R = 0.55 + 0.1 * a;
    const skin = this.m(c.skin, { shade: c.deep, rim: 0xcfe8ff, gloss: 0.955 }),
      vc = this.m(0xffffff, { vc: 1, shade: 0x5a62c8, rim: 0xcfe8ff, gloss: 0.96 }),
      dk = this.m(0x180828, { glow: 1 }),
      acc = this.m(ac, { rim: 0xffffff, gloss: 0.96 });
    this.bd = new THREE.Group();
    this.g.add(this.bd);
    const r = z.r,
      h = z.h;
    // fat at the bottom to begin with, and further up every year
    const prof = [
      [[0, -0.5], [0.62, -0.42], [1, -0.12], [0.94, 0.16], [0.62, 0.42], [0.2, 0.62], [0, 0.68]],
      [[0, -0.52], [0.5, -0.46], [0.86, -0.22], [1, 0.08], [0.84, 0.3], [0.46, 0.48], [0.14, 0.6], [0, 0.63]],
      [[0, -0.5], [0.5, -0.44], [0.92, -0.18], [1, 0.1], [0.8, 0.32], [0.42, 0.5], [0.12, 0.62], [0, 0.65]],
      [[0, -0.5], [0.44, -0.46], [0.78, -0.26], [0.86, -0.04], [1, 0.16], [0.82, 0.34], [0.4, 0.5], [0.1, 0.61], [0, 0.63]],
    ][a]; // prettier-ignore
    this.bd.add((this.pod = part(lathe(prof.map(([x, y]) => [x * r, y * h]), 18), skin, {}))); // prettier-ignore
    // the eye. One, and it is most of the face
    const E = (this.eye = new THREE.Group());
    E.position.set(0, z.ey * h + 0.02, r * 0.72);
    E.rotation.x = -0.22; // people are taller than it is
    this.bd.add(E);
    E.add(part(ball(z.eye, 18, 14), this.m(0xf2ff8a, { shade: 0xb9d640, glow: 0.7, gloss: 0.94, rim: 0xffffff }), { s: [1, 1, 0.8], sh: false })); // prettier-ignore
    this.pu = part(ball(z.eye * 0.5, 14, 10), dk, { p: [0, 0, z.eye * 0.62], s: [0.92, 1.1, 0.5], out: false, sh: false });
    this.pu.add(part(ball(z.eye * 0.17, 8, 6), this.m(0xffffff, { glow: 1 }), { p: [z.eye * 0.2, z.eye * 0.2, z.eye * 0.42], out: false, sh: false })); // prettier-ignore
    E.add(this.pu);
    const lidG = new THREE.SphereGeometry(z.eye * 1.13, 18, 8, 0, TAU, 0, PI / 2);
    this.lidU = part(lidG, skin, { s: [1, 1, 0.92], sh: false });
    this.lidL = part(lidG, skin, { s: [1, 1, 0.92], sh: false, out: false });
    // the edge of the lid, so that shut is a thing you can see
    this.lidU.add(
      part(new THREE.TorusGeometry(z.eye * 1.12, 0.016, 5, 22, PI), dk, { r: [PI / 2, 0, 0], out: false, sh: false }),
    );
    E.add(this.lidU, this.lidL);
    // a mouth, which it uses mainly for looking worried with
    this.mo = part(ball(0.12, 12, 8), dk, { p: [0, (z.ey - (a ? 0.31 : 0.5)) * h, r * (a === 3 ? 0.78 : a ? 0.88 : 0.96)], out: false, sh: false }); // prettier-ignore
    this.bd.add(this.mo);
    if (l.style === 'hungry' && a) {
      const w = this.m(0xffffff, { shade: 0xd8c8ff });
      this.teeth = [-1, 1].map((k) => {
        const t = part(new THREE.ConeGeometry(0.045 + 0.008 * a, 0.15 + 0.02 * a, 5), w, { r: [0.25, 0, PI], sh: false });
        t.userData.k = k;
        this.bd.add(t);
        return t;
      });
    }
    this.lg = this.strands(6, 9, 6, vc);
    for (let i = 0; i < 6; i++) this.lg.color(i, c.skin, c.tip);
    this.ft = new Feet(legsOff(4, z.leg), { step: 0.24 + 0.1 * a, T: a === 1 ? 0.13 : 0.09, lift: 0.16 + (a === 1 ? 0.24 : 0.06), max: a === 1 ? 1 : 2 }); // prettier-ignore
    // the tuft
    this.tu = this.strands(3, 8, 5, l.style === 'quick' && a ? acc : vc, { sh: false });
    if (!(l.style === 'quick' && a)) for (let i = 0; i < 3; i++) this.tu.color(i, c.skin, a ? ac : c.tip);
    this.tl = [tipLag(), tipLag(), tipLag()];
    // a strip off the end of somebody's scarf
    if (a) {
      const red = this.m(0xff3b2f, { shade: 0x9a1440 });
      this.sc = this.strands(a > 1 ? 2 : 1, 8, 4, red, { sh: false });
      this.sl = [tipLag(), tipLag(), tipLag(), tipLag()];
      this.bd.add(part(new THREE.TorusGeometry(r * (a === 3 ? 0.8 : 0.72), 0.06 + 0.012 * a, 7, 18), red, { p: [0, -0.25 * h, 0], r: [PI / 2, 0, 0] })); // prettier-ignore
    }
    this.marks(a, l, r, h, acc, skin);
    this.sword = this.mkSword(a, l.sword);
    if ((l.hab || []).includes('hat')) this.hat(r, h);
    this.w.add(this.sword);
    this.c = { ...P0 };
    this.hd = V(0.4, 0.8, 0.2);
    this.dd = V(0.3, 1, 0);
    this.fh = V(-0.4, 0.5, 0.2);
    this.blink = 2;
    this.spin = 0;
    this.sword.scale.setScalar(f);
  }
  // what it has made of the way you fight, growing on it
  marks(a, l, r, h, acc, skin) {
    if (!a) return;
    const add = (g, m, o) => {
        const q = part(g, m, o);
        this.bd.add(q);
        return q;
      },
      s = 0.75 + 0.25 * (a - 1);
    if (l.style === 'answer')
      for (let i = 0; i < a + 1; i++)
        add(ball(0.26 * s, 12, 7), acc, {
          p: [0, (0.22 - i * 0.24) * h, -r * 0.82],
          s: [1.35 - i * 0.12, 0.62, 0.6],
          r: [0.5, 0, 0],
        });
    if (l.style === 'slip')
      this.fins = [-1, 1].map((k) => {
        const g = bladeGeo(0.62 * s + 0.1 * a, 0.2 * s, 0.35),
          m = this.m(ACCENT.slip, { side: THREE.DoubleSide, rim: 0xffffff });
        return add(g, m, { p: [k * r * 0.86, -0.04 * h, -0.04], r: [-0.7, k * 0.5, -k * 1.0] });
      });
    if (l.style === 'quick')
      for (let i = 0; i < 1 + a; i++)
        add(new THREE.ConeGeometry(0.09 * s, 0.34 * s, 5), acc, {
          p: [0, (0.34 - i * 0.2) * h, -r * (0.72 + 0.1 * i)],
          r: [-1.1 - i * 0.12, 0, 0],
        });
    if (l.style === 'trick') {
      this.lure = part(ball(0.1 + 0.02 * a, 12, 10), this.m(0xffd23d, { glow: 1, rim: 0xffffff }), { sh: false });
      this.w.add(this.lure);
    }
    if (l.style === 'gentle') {
      const leaf = this.m(ACCENT.gentle, { side: THREE.DoubleSide, shade: 0x2f8a4a });
      [-1, 1].forEach((k) => add(bladeGeo(0.42 * s, 0.17 * s, 0.5), leaf, { p: [k * 0.05, 0.56 * h, -0.03], r: [-0.4, k * 0.4, -k * 1.15] })); // prettier-ignore
      if (a > 1) {
        const pet = this.m(0xffffff, { shade: 0xffb8dc });
        for (let i = 0; i < 5; i++) add(ball(0.065, 8, 6), pet, { p: [0.16 + 0.085 * sin((i / 5) * TAU), 0.6 * h + 0.085 * cos((i / 5) * TAU), 0.08], s: [1, 1, 0.5], sh: false }); // prettier-ignore
        add(ball(0.05, 8, 6), this.m(0xffc93d, { glow: 0.6 }), { p: [0.16, 0.6 * h, 0.12], sh: false });
      }
    }
    void skin;
  }
  hat(r, h) {
    const w = this.m(0x2f8f6a, { shade: 0x134a4a }),
      s = this.m(0xffc9a8, { shade: 0xb5607a });
    this.bd.add(
      part(new THREE.TorusGeometry(r * 0.66, 0.05, 6, 16), w, { p: [0, 0.42 * h, 0], r: [PI / 2 + 0.2, 0, 0], sh: false }),
    );
    this.bd.add(part(lathe([[0, 0], [0.16, 0.02], [0.18, 0.08], [0.11, 0.17], [0, 0.26]], 9), s, { p: [-0.1, 0.52 * h, 0.05], r: [0.2, 0, 0.35] })); // prettier-ignore
  }
  mkSword(a, id) {
    const s = new THREE.Group(),
      wd = this.m(0xd9a066, { shade: 0x7a3f4a, rim: 0xffe2b0 }),
      st = this.m(0xf2fdff, { shade: 0x9fc0f0, glow: 0.35 }),
      dk = this.m(0x2a1330),
      add = (g, m, o) => s.add(part(g, m, o));
    if (a < 2 || !id) {
      // a stick. It has string round it, because yours does
      add(new THREE.CylinderGeometry(0.035, 0.06, 1.25 + 0.2 * a, 6), wd, { p: [0, 0.5, 0], r: [0, 0, 0.05] });
      add(new THREE.CylinderGeometry(0.022, 0.032, 0.3, 5), wd, { p: [0.1, 0.74, 0], r: [0, 0, -0.9] });
      for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.062, 0.02, 5, 10), this.m(0xff3b2f), { p: [0, -0.02 + i * 0.07, 0], r: [PI / 2, 0, 0], out: false, sh: false }); // prettier-ignore
      return s;
    }
    add(new THREE.CylinderGeometry(0.045, 0.05, 0.42, 7), dk, { p: [0, -0.12, 0] });
    if (id === 'lid') {
      const m = this.m(0x3b57b0, { shade: 0x1d2a6b, gloss: 0.93 });
      add(new THREE.CylinderGeometry(0.04, 0.045, 0.9, 7), wd, { p: [0, 0.42, 0] });
      add(new THREE.CylinderGeometry(0.4, 0.44, 0.09, 20), m, { p: [0, 1.15, 0], r: [PI / 2, 0, 0] });
      add(ball(0.09, 10, 8), this.m(0xffc93d), { p: [0, 1.15, 0.1] });
    } else if (id === 'bone') {
      const m = this.m(0xfffaf0, { shade: 0xb8a8e0 });
      add(new THREE.CylinderGeometry(0.025, 0.05, 1.7, 6), m, { p: [0, 0.8, 0] });
      for (let i = 0; i < 6; i++)
        for (const k of [-1, 1])
          add(new THREE.ConeGeometry(0.028, 0.34 - i * 0.04, 4), m, { p: [k * (0.13 - i * 0.012), 0.42 + i * 0.19, 0], r: [0, 0, -k * 1.0], sh: false }); // prettier-ignore
      add(new THREE.ConeGeometry(0.13, 0.26, 3), m, { p: [0, 0.06, 0], s: [1, 1, 0.3] });
    } else if (id === 'saw') {
      add(bladeGeo(1.75, 0.12, 0), st, {});
      const t = this.m(0xffffff, { shade: 0x9fb4e8 });
      for (let i = 0; i < 6; i++)
        for (const k of [-1, 1]) add(new THREE.ConeGeometry(0.045, 0.17, 4), t, { p: [0, 0.35 + i * 0.2, k * (0.17 - i * 0.006)], r: [k * 1.4, 0, 0], sh: false }); // prettier-ignore
    } else if (id === 'brolly') {
      const m = this.m(0xff4f8b, { shade: 0x8f1f5e }),
        n = this.m(0xffe45c);
      add(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), dk, { p: [0, 0.75, 0] });
      add(new THREE.ConeGeometry(0.19, 1.25, 8), m, { p: [0, 0.92, 0] });
      add(new THREE.CylinderGeometry(0.2, 0.19, 0.08, 8), n, { p: [0, 0.32, 0] });
      add(new THREE.TorusGeometry(0.1, 0.035, 6, 12, PI), wd, { p: [0.1, -0.3, 0], r: [0, 0, PI] });
    } else if (id === 'fork') {
      add(new THREE.CylinderGeometry(0.035, 0.05, 1.05, 7), st, { p: [0, 0.5, 0] });
      add(new THREE.BoxGeometry(0.44, 0.1, 0.07), st, { p: [0, 1.05, 0] });
      for (const k of [-1, 0, 1]) add(new THREE.ConeGeometry(0.045, 0.62, 5), st, { p: [k * 0.18, 1.38, 0] });
    } else {
      add(new THREE.CylinderGeometry(0.04, 0.05, 1.1, 7), wd, { p: [0, 0.5, 0] });
      add(ball(0.2, 12, 10), wd, { p: [0, 1.38, 0], s: [1.05, 2.3, 0.32] });
      add(new THREE.BoxGeometry(0.42, 0.09, 0.15), this.m(0xff3b2f), { p: [0, 1.2, 0], sh: false });
    }
    return s;
  }
  // which row of POSES an enemy's state is, when it is the one being fought
  rowOf(e) {
    if (e.act) return e.act;
    if (e.st === 'broken') return 'open';
    if (e.st === 'kneel') return 'sat';
    if (e.st === 'stag') return 'freeze';
    if (e.st === 'roar') return 'shout';
    if (e.st === 'bow') return 'bow';
    if (e.st === 'dead') return 'joy';
    if (e.st === 'pre' || e.st === 'glint') return 'wind';
    if (e.st === 'act') return 'cut';
    return 'idle';
  }
  // e: { x, z, a, y, st, t, atk, flash } like any body; act: a row of POSES; at: seconds it has been doing it; see: { x, z, y } to look at
  update(e, dt, gl = 0.34) {
    const row = this.rowOf(e),
      Q = POSES[row] || POSES.idle,
      z = this.z,
      a = this.a0,
      c = this.c,
      t0 = this.t,
      sp = e.spawnT > 0 ? clamp(1 - e.spawnT / 0.7, 0, 1) : 1,
      gone = e.st === 'dead' && e.left ? e.t * e.t * 26 : 0;
    const mv = Math.hypot(this.v.x, this.v.z);
    this.base(e.x, (e.y || 0) - (1 - ease(sp)) * 2 + gone, e.z, e.a, dt, e.flash > 0 ? 0.6 : 0);
    if (this.row !== row) {
      this.row = row;
      this.rt = 0;
      if (['joy', 'up', 'parry', 'freeze', 'hop', 'shout'].includes(row)) this.kick(2.4);
      if (row === 'down' || row === 'sat') this.kick(-5);
      if (row === 'crouch' || row === 'tuck') this.kick(-3);
    }
    this.rt += dt;
    const quick = ['cut', 'through', 'parry', 'hop', 'freeze', 'thrown', 'down', 'brace'].includes(row) ? 26 : 9;
    for (const k of NUM) c[k] = damp(c[k], Q[k] ?? P0[k], quick, dt);
    const t = this.t,
      tw = c.tw * 0.035,
      run = clamp(mv / 5, 0, 1),
      cyc = t * (Q.hz ?? 5) + (run > 0.2 ? t * 9 : 0);
    let hop = 0;
    if (Q.hop) hop = abs(sin(this.rt * 8.5)) * 0.42 * (1 + 0.2 * a);
    if (e.hop) hop += e.hop;
    // ---- the pod
    const y = z.y + c.h * (0.6 + 0.24 * a) + c.bob * sin(cyc) * (1 + run) + hop;
    this.spin = Q.spin ? this.spin + dt * 22 : damp(this.spin % TAU, 0, 12, dt);
    this.bd.position.set(tw * sin(t * 61), y, tw * cos(t * 53));
    this.bd.rotation.set(
      c.rx + run * 0.2 + this.spin + 0.025 * sin(t * 1.9),
      c.ry + (c.wag ? 0.22 * c.wag * sin(t * 9) : 0),
      c.rz + 0.05 * sin(t * 1.3) + (run > 0.2 ? 0.1 * sin(cyc) * (a === 1 ? 2.2 : 1) : 0),
    );
    if (row === 'down') this.bd.position.y += max(0, 0.5 - this.rt * 2.4);
    // ---- the eye
    this.blink -= dt;
    if (this.blink < -0.13) this.blink = 1.6 + Math.random() * 3.4;
    const shut = this.blink < 0 && c.lid > 0.2 ? 1 - abs(this.blink + 0.065) / 0.065 : 0,
      lid = clamp(c.lid * (1 - shut), 0, 1.2);
    this.lidU.rotation.x = lerp(0.72, -1.2, lid);
    this.lidL.rotation.set(PI + lerp(-0.62, 0.95, clamp(1 - c.up * 0.85 - (lid < 0.2 ? 1 - lid * 5 : 0), 0, 1)), 0, 0);
    let lx = c.lx,
      ly = c.ly;
    if (e.see) {
      const w = Math.atan2(e.see.x - e.x, e.see.z - e.z) - this.a,
        d = Math.atan2(sin(w), cos(w));
      lx = clamp(d * 1.1, -1, 1);
      ly = clamp(((e.see.y ?? 1) - y) * 0.5, -0.6, 0.8);
    } else if (Q === POSES.idle || Q === POSES.glad) lx = 0.5 * sin(t * 0.7) * max(0, sin(t * 0.31));
    this.px0 = damp(this.px0 || 0, lx, 14, dt);
    this.py0 = damp(this.py0 || 0, ly, 14, dt);
    const er = z.eye;
    this.pu.position.set(this.px0 * er * 0.4, this.py0 * er * 0.34, er * (0.62 - 0.1 * abs(this.px0)));
    this.pu.scale.set(0.92 * c.pup, 1.1 * c.pup, 0.5);
    // ---- the mouth
    const talk = e.say > 0 ? 0.5 + 0.5 * abs(sin(t * 21)) : 0,
      mo = clamp(c.mo + talk * 0.7, 0, 1.4);
    this.mo.scale.set(0.35 + c.sm * 0.62, 0.12 + mo * 0.62, 0.35);
    if (this.teeth)
      this.teeth.forEach((q) =>
        q.position.set(
          q.userData.k * 0.075 * (0.6 + c.sm * 0.6),
          this.mo.position.y + 0.02 + mo * 0.05,
          this.mo.position.z + 0.04,
        ),
      );
    if (this.fins) this.fins.forEach((f, i) => (f.rotation.z = (i ? -1 : 1) * (1.0 + 0.3 * sin(t * (row === 'hop' ? 30 : 3)) - c.perk * 0.25))); // prettier-ignore
    // where things are on the pod, in the space the strands are drawn in (on the shore that is a smaller one)
    this.g.updateMatrix();
    this.bd.updateMatrix();
    const M = M0.multiplyMatrices(this.g.matrix, this.bd.matrix),
      at = (o, x, yy, zz) => o.set(x, yy, zz).applyMatrix4(M),
      r = z.r,
      h = z.h,
      A = this._a,
      B = this._b,
      D = this._c;
    // ---- legs
    this.ft.update(e.x, e.z, this.a, this.v.x, this.v.z, dt);
    this.ft.f.forEach((f, i) => {
      const [ox, oz] = this.ft.off[i],
        ux = ox / z.leg,
        uz = oz / z.leg;
      at(A, ux * r * 0.5, -0.36 * h, uz * r * 0.5);
      F_.copy(f.p);
      F_.y += this.py;
      if (c.air > 0.02) {
        const w = 0.16 * sin(t * (row === 'thrown' ? 30 : 9) + i * 1.7);
        at(D, ux * (r + 0.32 + w), -0.5 * h - 0.3 - 0.12 * a + w * 0.6, uz * (r + 0.32));
        F_.lerp(D, clamp(c.air, 0, 1));
      }
      this.L(ox * 1.05, max(0.2, z.knee + c.h * 0.9 + hop * 0.6), oz * 1.05, B);
      if (c.air > 0.02) at(D, ux * (r + 0.36), -0.36 * h, uz * (r + 0.36)) && B.lerp(D, clamp(c.air, 0, 1));
      this.lg.bez(i, A, B, F2.lerpVectors(B, F_, 0.42), F_, z.w, z.w * 0.55);
    });
    // ---- the sword, and the arm it is in
    const S = Q.sw || SW.rest,
      hs = 0.72 + 0.2 * a,
      fighting = e.atk && (e.st === 'pre' || e.st === 'glint' || e.st === 'act' || e.st === 'rec');
    if (fighting) pose(e, this.R, this.hd, this.dd, t, gl);
    else {
      this.hd.set(S[0][0] * (0.8 + 0.16 * a), S[0][1] * hs + hop, S[0][2]);
      this.dd.set(...S[1]);
      if (Q.sweep) {
        // the wrong cut, in small: it goes past, and then it comes back
        const u = clamp(this.rt / 0.12, 0, 1),
          b = clamp((this.rt - 0.16) / 0.14, 0, 1),
          th = lerp(lerp(-1.5, 1.4, u), -0.6, b);
        this.hd.set(sin(th) * 0.6, (0.85 + 0.15 * b) * hs, cos(th) * 0.6);
        this.dd.set(sin(th * 1.2), 0.15, cos(th * 1.2));
      } else if (row === 'idle' || row === 'glad') this.hd.y += 0.03 * sin(t * 2);
    }
    this.hold(this.sword, this.hd, this.dd, dt, e.st === 'act' || Q.sweep ? 60 : 16);
    // a small one cannot really lift it
    if (!a && !fighting && !Q.sweep && (row === 'idle' || row === 'walk' || row === 'glad')) {
      const g = this.sword.position;
      g.y = max(0.36, g.y * 0.86) + this.py;
    }
    at(A, r * 0.72, -0.02 * h, 0.05);
    this.L(0.42 + 0.1 * a, y * 0.95, 0.12, B);
    this.lg.bez(4, A, B, B, this.sword.position, z.w * 0.95, z.w * 0.6);
    // ---- the other one
    if (Q.wv) this.fh.set(-0.5, 1.15 * hs + 0.2, 0.2 + 0.0 * a).x += 0.24 * sin(t * 13);
    else if (Q.hand) {
      const k = 1 - Math.exp(-14 * dt);
      this.fh.lerp(F2.set(Q.hand[0] * (0.85 + 0.12 * a), Q.hand[1] * hs + hop, Q.hand[2]), k);
    } else this.fh.lerp(F2.set(-0.42 - 0.05 * a, 0.42 * hs + 0.06 * sin(t * 2.3), 0.12), 1 - Math.exp(-9 * dt));
    at(A, -r * 0.72, -0.02 * h, 0.05);
    this.L(this.fh.x, this.fh.y, this.fh.z, F_);
    this.L(-0.44 - 0.1 * a, y * 0.9, 0.1, B);
    this.lg.bez(5, A, B, B, F_, z.w * 0.95, z.w * 0.5);
    this.free = F_.clone();
    this.lg.done();
    // ---- the tuft: up when it is pleased, down when it is not, and always a little late
    const p = clamp(c.perk, -1, 1.4),
      T = z.tuft;
    for (let i = 0; i < 3; i++) {
      const k = i - 1;
      at(A, k * 0.05, 0.6 * h, -0.03);
      const up = 0.6 * h + T * (p > 0 ? 0.25 + p * 0.75 : 0.25 + p * 0.45) * (1 - abs(k) * 0.22),
        bk = -0.05 - T * (p > 0 ? 0.42 * (1.3 - p) : 0.5) - 0.05 * abs(k);
      at(B, k * (0.16 + 0.16 * max(0, 1 - abs(p))) + 0.03 * sin(t * 3 + i), up, bk);
      const L = follow(this.tl[i], B.x, B.y, B.z, 15, dt);
      at(B, k * 0.07, 0.6 * h + T * 0.55, -0.03);
      this.tu.bez(i, A, B, F2.lerpVectors(B, L, 0.6), L, 0.055 + 0.012 * a, 0.012);
      if (!i || k) continue;
      if (this.lure) this.lure.position.copy(L);
    }
    this.tu.done();
    if (this.sc) {
      const n = a > 1 ? 2 : 1,
        len = [0, 0.95, 0.8, 1.15][a];
      for (let i = 0; i < n; i++) {
        at(A, (i ? -1 : 1) * 0.1, -0.25 * h, -r * 0.7);
        this.L((i ? -0.2 : 0.16) + 0.05 * sin(t * 2 + i), y - 0.25 * h - len * 0.55, -r - len * 0.3, B);
        const L1 = follow(this.sl[i * 2], B.x, B.y, B.z, 9, dt);
        this.L((i ? -0.26 : 0.2) + 0.1 * sin(t * 2.6 + i), max(0.08, y - 0.25 * h - len * 1.05), -r - len * 0.5, B);
        const L2 = follow(this.sl[i * 2 + 1], B.x, max(0.06, B.y), B.z, 5.5, dt);
        this.sc.bez(i, A, L1, L1, L2, 0.075, 0.05);
      }
      this.sc.done();
    }
    void t0;
    void min;
    void C;
  }
}
const M0 = new THREE.Matrix4(),
  F_ = V(),
  F2 = V();
RIGS.kid = (s) => new KidRig(s, LOOK);
INKCOL.kid = 0x3f9dff;
