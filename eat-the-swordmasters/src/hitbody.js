// How every body takes what happens to it, and how it stands when nothing does. One React for each rig, made the first time it is moved.
// Rig.base and Rig.L (rigs.js) ask it where the body is, so whatever hangs from the body goes with it while the feet stay planted; and it
// tells batch.js about marks, dents and halves. Everything here is looks: it reads the fight and never touches it.
import * as THREE from 'three';
import { V, C, clamp, lerp, damp, TAU } from './gfx.js';
import { who, STUFF, BLOW } from './hitdata.js';
const { sin, cos, PI, abs, max, min, hypot, atan2, exp, sqrt, random, floor } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u)),
  out2 = (u) => 1 - (1 - clamp(u, 0, 1)) ** 2,
  turn = (d) => atan2(sin(d), cos(d));
// what hitplay.js keeps up to date for everybody
export const HB = {
  slow: 1, // how fast bodies move: less while a blade is in somebody
  calm: 0, // no trembling, no shaking
  mat: {}, // MAT from audio.js: what each of them is made of
  you: null, // { x, z, st, t, down }
  lit: null, // where pieces go: Litter
  still: 0, // the picture is not of a fight
};
const SP = new Float64Array(16),
  SK = new Float64Array(8),
  SD = new Float64Array(8);
const Y = V(0, 1, 0),
  _q = new THREE.Quaternion(),
  _r = new THREE.Quaternion(),
  _a = V(),
  _b = V(),
  _c = V(),
  _d = V(),
  _m = new THREE.Matrix4();

// ================================================================ how they stand about
// t: seconds, o: what to add. x to their right, z forwards, both as a lean; tw a turn; y off the floor; sq taller or shorter;
// h, d: where the hand goes and where the blade points. p: a number of their own, so that no two of them keep time
const jump = (t, p) => sin(floor(t) * 12.9898 + p * 78.233) * 43758.5453, // the same all through one second, and then another
  chance = (t, p) => ((n) => n - floor(n))(jump(t, p)),
  snap = (t, p, k = 9) => lerp(chance(t - 1, p), chance(t, p), min(1, (t - floor(t)) * k));
const AIRS = {
  // never still for a whole second, and never for a reason
  twitch(t, o, p) {
    const s = t * 1.7;
    o.tw = (snap(s, p) - 0.5) * 0.7;
    o.x = (snap(s * 0.6, p + 3) - 0.5) * 0.22;
    o.y = chance(s, p + 7) > 0.72 ? abs(sin((s - floor(s)) * PI * 2)) * 0.09 * (s % 1 < 0.5 ? 1 : 0.4) : 0;
    o.sq = 0.02 * sin(t * 7);
  },
  // about to fall over, and has been for years
  teeter(t, o, p) {
    const w = sin(t * 1.3 + p) + 0.5 * sin(t * 2.9 + p * 2);
    o.x = 0.1 * w;
    o.z = 0.06 * sin(t * 1.9 + p);
    o.tw = 0.12 * sin(t * 0.8 + p);
    if (abs(w) > 1.25) o.y = 0.04;
  },
  drift(t, o, p) {
    o.x = 0.09 * sin(t * 0.9 + p);
    o.z = 0.06 * sin(t * 1.27 + p);
    o.tw = 0.14 * sin(t * 0.63 + p);
    o.y = 0.05 + 0.05 * sin(t * 1.6 + p);
    o.h[1] = 0.06 * sin(t * 1.6 + p - 0.8);
  },
  heave(t, o, p) {
    const u = sin(t * 1.55 + p);
    o.sq = 0.045 * u;
    o.z = -0.05 * u;
    o.x = 0.05 * sin(t * 0.5 + p);
    o.tw = 0.07 * sin(t * 0.37 + p);
    o.h[1] = 0.07 * u;
  },
  slink(t, o, p) {
    o.x = 0.12 * sin(t * 1.5 + p);
    o.tw = 0.2 * sin(t * 1.5 + p - 0.9);
    o.z = 0.05 * sin(t * 3 + p);
    o.sq = 0.03 * sin(t * 3 + p + 1);
  },
  // side to side, and it arrives each time
  toll(t, o, p) {
    const w = sin(t * 1.9 + p);
    o.x = 0.13 * w * (1.3 - 0.3 * w * w);
    o.tw = 0.05 * cos(t * 1.9 + p);
    o.sq = -0.025 * (1 - w * w);
  },
  chatter(t, o, p) {
    const on = chance(t * 0.7, p) > 0.55 ? 1 : 0;
    o.sq = on * 0.035 * sin(t * 34) * (HB.calm ? 0 : 1) + 0.02 * sin(t * 2.1 + p);
    o.tw = (snap(t * 0.7, p + 1, 5) - 0.5) * 0.5;
    o.z = -0.04 * on;
  },
  pant(t, o, p) {
    o.sq = 0.05 * sin(t * 4.4 + p);
    o.z = 0.04 + 0.03 * sin(t * 4.4 + p + 1.5);
    o.x = 0.03 * sin(t * 0.8 + p);
  },
  // from one foot to the other
  fidget(t, o, p) {
    const s = t * 0.55,
      k = snap(s, p, 3) > 0.5 ? 1 : -1;
    o.k = damp(o.k || 0, k, 7, 1 / 60);
    o.x = 0.11 * o.k;
    o.tw = -0.16 * o.k + (snap(t * 0.9, p + 2, 6) - 0.5) * 0.2;
    o.sq = -0.03 * (1 - o.k * o.k) + 0.015 * sin(t * 2.6);
  },
  // nothing. Nothing. Then a hand's breadth to the left
  heron(t, o, p) {
    const s = t * 0.42;
    o.tw = (snap(s, p, 11) - 0.5) * 0.42;
    o.z = (snap(s * 0.7, p + 5, 8) - 0.5) * 0.1;
    o.x = 0.03 * sin(t * 0.6 + p);
    o.sq = 0.012 * sin(t * 1.4);
  },
  stamp(t, o, p) {
    const s = t * 0.8,
      u = s - floor(s);
    o.x = 0.05 * sin(t * 0.9 + p);
    o.tw = (snap(s * 0.5, p, 4) - 0.5) * 0.24;
    if (chance(s, p) > 0.6) {
      o.z = 0.12 * sin(u * PI * 4) * (1 - u);
      o.y = 0.05 * max(0, sin(u * PI * 4)) * (1 - u);
    }
    o.sq = 0.02 * sin(t * 2 + p);
  },
  // eight pictures a second, because somebody else is doing it
  jerk(t, o, p) {
    const s = floor(t * 7) / 7;
    o.x = 0.12 * sin(s * 2.1 + p);
    o.tw = 0.28 * sin(s * 1.3 + p);
    o.z = 0.06 * sin(s * 3.1);
    o.y = 0.05 * abs(sin(s * 4.2));
  },
};
// ---- what they do when they have a moment, and think you are watching. u: 0 to 1 through it
const TAUNT = [
  // round the hand, once
  (u, o, R) => {
    const a = ease(u) * TAU;
    o.h[1] += 0.45 * R * sin(u * PI);
    o.dd = [sin(a) * 0.9, cos(a), 0.35];
    o.tw -= 0.35 * sin(u * PI);
  },
  // point down here, please
  (u, o, R) => {
    const k = sin(u * PI);
    o.dd = [0.1, -0.85 * k + 0.3 * (1 - k), 0.7];
    o.h[1] += 0.25 * R * k;
    o.z += 0.16 * sin(u * TAU * 2) * k;
  },
  // a stamp, and another
  (u, o) => {
    const s = (u * 2) % 1;
    o.y += 0.16 * sin(s * PI) * (u < 0.98 ? 1 : 0);
    o.sq -= 0.1 * max(0, 1 - s * 6) * (u > 0.1 ? 1 : 0);
  },
  // leaning right out to have a look at you
  (u, o) => {
    const k = ease(min(u, 1 - u) * 4);
    o.z += 0.3 * k;
    o.x += 0.14 * k * sin(u * 14);
    o.sq += 0.05 * k;
  },
  // shoulders, or whatever they have
  (u, o) => {
    const k = sin(u * PI);
    o.x += 0.17 * k * sin(u * TAU * 2.5);
    o.tw += 0.24 * k * sin(u * TAU * 2.5 + 0.8);
    o.sq += 0.05 * k * sin(u * TAU * 5);
  },
];

// what comes off each of those who have been asked about it. Everybody else is worked out (loosen). Smallest and silliest first
const kids = (g, ...i) => i.map((k) => g && g.children.filter((c) => c.isMesh && c.material.ink).at(k)).filter(Boolean),
  first = (g) =>
    g ? (g.isMesh ? g : g.children.find((c) => c.isMesh && c.material.ink) || (g.children[0] && first(g.children[0]))) : null;
const LOSE = {
  reed: (r) => [...r.bd.children.filter((c) => c.geometry && c.geometry.type === 'ConeGeometry'), ...kids(r.hdm, -1, -2, -3)],
  toad: (r) => r.flg.flatMap((f) => kids(f, 1, 0)),
  moth: (r) => r.an.flatMap((a) => kids(a, 0)),
  clay: () => null,
  horse: (r) => [...r.fin, ...r.stp.flatMap((q) => kids(q, 1)), ...kids(r.sd, 1, 2), r.boots[2], ...kids(r.hdm, 3)],
  nobody: (r) => [...kids(r.bw, -1), ...r.sn.filter((_, i) => i % 3 === 0).map(first)],
  joiner: (r) => [...kids(r.hdm, -1, -2), r.bob, r.jt[3]],
  clock: (r) => [...kids(r.hdm, -1, -2, -3), r.shoe[1], r.cf[0], ...kids(r.cs, 1)],
  pell: (r) => kids(r.sword, 2, 3),
  puppet: (r) => kids(r.hdm, -1, 1),
  lamp: (r) => [r.cg, r.cg2, ...r.bl.slice(3, 5).map(first)],
}; // prettier-ignore

export class React {
  constructor(rig) {
    this.rig = rig;
    this.P0 = V();
    this.Q = new THREE.Quaternion(); // the whole turn, and
    this.T = V(); // the whole move
    this.M = new Float64Array(16); // that turn, as numbers
    this.M[0] = this.M[5] = this.M[10] = this.M[15] = 1;
    this.t = V(); // a lean, in the world: how far the top has gone, x and z
    this.tv = V();
    this.tw = this.twv = 0;
    this.y = this.yv = 0;
    this.b = V(); // the top of them, which is late for everything
    this.bv = V();
    this.arm = V();
    this.armv = V();
    this.o = { x: 0, z: 0, tw: 0, y: 0, sq: 0, h: [0, 0, 0], d: [0, 0, 0], dd: null, k: 0 };
    this.white = this.fl = 0;
    this.wake = 0; // seconds until all of that is over
    this.sq = 0; // added to how tall they are
    this.p = random() * 50; // nobody keeps time with anybody
    this.tm = random() * 9;
    this.loose = 0; // 1: their feet are not on the floor either
    this.roll = 0; // over and over, and
    this.ax = V(1, 0, 0); // which way over
    this.tired = 0;
    this.scare = 0;
    this.glee = 9;
    this.nod = 9; // since they last showed off
    this.next = 2 + random() * 4;
    this.end = null;
    this.lost = [];
    this.pool = null;
    this.eyes = [];
    this.on = 0;
    this.pv = V();
    this.fix = V(); // a push that belongs to a blade being held against theirs
    this.was = '';
  }
  // who they are, once there is somebody to ask about
  know(e) {
    this.e = e;
    this.k = e.k;
    this.w = who(e.k, e.d, HB.mat[e.k]);
    this.s = STUFF[this.w.m] || STUFF.flesh;
    // three or four things each of them does, not all of them
    this.mine = [0, 1, 2, 3, 4].filter((i) => (this.p * (i + 3)) % 1 > 0.4);
    if (!this.mine.length) this.mine = [4];
  }
  // ---- something has hit them
  // a: which way they are pushed. side: 1 or -1, which way the blade was going across them. hard: 0 to 1. kind: see BLOW. slow: they are eaten, not cut
  blow(a, side, hard, kind) {
    const B = BLOW[kind] || BLOW.edge,
      W = this.w,
      S = this.s;
    if (!W) return;
    this.wake = 2.5;
    const boss = this.e && this.e.master ? 0.75 : 1,
      far = hard * S.give * (1 - 0.55 * W.w) * boss,
      sx = sin(a),
      cx = cos(a),
      // across them, the way the blade went
      ax = cx * side,
      az = -sx * side,
      lean = 0.62 * far * B.push,
      over = 0.4 * far * B.turn,
      k = S.stiff * 1.25;
    // the picture jumps to where it is going, and then it goes there
    this.t.x += (sx * lean + ax * over) * 0.45;
    this.t.z += (cx * lean + az * over) * 0.45;
    this.tv.x += (sx * lean + ax * over) * k;
    this.tv.z += (cx * lean + az * over) * k;
    const tw = -side * B.turn * far * 0.95;
    this.tw += tw * 0.4;
    this.twv += tw * k;
    // the top of them folds over it, or is left behind
    const f = B.fold ? -B.fold * far * 0.5 : 0.28 * far;
    this.b.x += -sx * f * 0.5;
    this.b.z += -cx * f * 0.5;
    this.bv.x -= sx * f * k;
    this.bv.z -= cx * f * k;
    if (B.up && W.w < 0.8 && !this.e.master) this.yv = max(this.yv, 5.2 * B.up * far * (1 - W.w * 0.6));
    this.rig.kick && this.rig.kick(-B.up * 5 * hard - 2 * hard);
    // and whatever they had in their hand goes the way of the blow
    this.armv.x += side * -7 * far;
    this.armv.y += 5 * far * (B.fold ? -1 : 1);
    this.armv.z += -5 * far;
    this.side = side;
    this.a = a;
    this.hard = hard;
    this.kind = kind;
    this.glee = 9;
    this.nod = 9;
  }
  // pushed, and nothing went in: a blade that met theirs, a wall, somebody else
  shove(a, k, up = 0) {
    this.wake = 2.5;
    this.tv.x += sin(a) * k * 9;
    this.tv.z += cos(a) * k * 9;
    this.t.x += sin(a) * k * 0.3;
    this.t.z += cos(a) * k * 0.3;
    this.bv.x -= sin(a) * k * 5;
    this.bv.z -= cos(a) * k * 5;
    if (up) this.yv = max(this.yv, up);
  }
  // ---- every frame, before the body is put together. st: what they are doing
  step(e, dt0) {
    if (this.e !== e || this.k !== e.k) this.know(e);
    const rig = this.rig,
      dt = min(0.05, dt0) * HB.slow,
      W = this.w,
      S = this.s,
      o = this.o,
      st = e.st,
      dead = st === 'dead' && !e.left,
      down = st === 'broken' || st === 'kneel',
      hot = st === 'pre' || st === 'glint' || st === 'act';
    this.tm += dt * (1 + 0.5 * this.tired);
    const t = this.tm;
    // white for as long as it takes to notice, and not for as long as the blade is in: what it did to them is worth seeing
    if ((e.flash || 0) > (this.fl || 0) + 0.01) this.white = 1;
    this.fl = e.flash || 0;
    this.white *= exp(-dt0 * 22);
    o.x = o.z = o.tw = o.y = o.sq = 0;
    o.h[0] = o.h[1] = o.h[2] = 0;
    o.dd = null;
    this.roll = 0;
    let loose = 0,
      flat = 0;
    this.springs(dt, S.stiff * S.stiff * (st === 'broken' ? 0.45 : 1), S.stiff * 2 * (S.wob + 0.12));
    this.skid(dt, S.give, dead);
    // ---- how they are
    const post = e.postMax ? clamp((e.post || 0) / e.postMax, 0, 1) : 0,
      hurt = e.max ? 1 - clamp(e.hp / e.max, 0, 1) : 0,
      Yu = HB.you;
    this.tired = damp(this.tired, down || dead ? 0.6 : clamp(max(post * 1.05, hurt * hurt * 0.75), 0, 1), 3, dt);
    const near = Yu ? hypot(Yu.x - e.x, Yu.z - e.z) - (e.r || 0.5) : 9,
      small = !e.master && !e.elite && W.w < 0.6;
    this.scare = damp(this.scare, small && st === 'idle' && hurt > 0.5 && near < 6 && !HB.still ? 1 : 0, 4, dt);
    const tir = this.tired,
      sc = this.scare;
    if (dead) {
      if (!this.end) this.die('fall', this.a ?? e.a + PI, this.side || 1);
      ({ loose, flat } = this.dying(e, dt, o));
    } else if (st === 'stag') loose = this.stagger(e, o);
    else if (st === 'kneel' && this.fall)
      this.fall(this, (this.fallT = (this.fallT || 0) + dt0), o, this.fallS || 1); // by the clock on the wall, like everything else about it (payoff.js)
    else if (down) this.broken(e, o, t);
    else {
      // breath, weight, and whatever they are like
      const calm = hot ? 0.3 : st === 'rec' ? 0.55 : 1,
        go = clamp(hypot(rig.v.x, rig.v.z) / 4, 0, 1);
      (AIRS[W.air] || AIRS.fidget)(t, o, this.p);
      // big enough to be seen from where you are sitting
      const k = calm * (1 - go * 0.55) * (e.master ? 1.25 : 1.7);
      o.x *= k;
      o.z *= k;
      o.tw *= hot ? 0.1 : k;
      o.y *= hot ? 0 : k;
      // leaning into where they are going, with a step in it
      if (go > 0.05 && !e.y) {
        const s = sin(t * (7 + 4 * (1 - W.w)));
        o.x += 0.06 * go * s * (1.2 - W.w);
        o.y += 0.05 * go * abs(s) * (1 - W.w);
      }
      // getting tired: it comes forward, and it comes in gasps
      o.z += 0.2 * tir * tir * (hot ? 0.3 : 1);
      o.sq += tir * (0.045 * sin(t * (3 + 4 * tir)) - 0.05);
      if (tir > 0.7 && !hot && !HB.calm) o.x += (tir - 0.7) * 0.25 * sin(t * 31);
      // frightened: small, back, and not quite still
      if (sc > 0.02) {
        o.z -= 0.24 * sc;
        o.sq -= 0.1 * sc;
        if (!HB.calm) ((o.tw += 0.06 * sc * sin(t * 47)), (o.x += 0.025 * sc * sin(t * 53)));
      }
      this.glee += dt;
      this.nod += dt;
      if (st === 'idle' && !HB.still) this.show(e, o, dt, near);
      if (st === 'roar') {
        // up, and up, and then all of it at you
        const u = clamp(e.t, 0, 1),
          r = u < 0.45 ? ease(u / 0.45) : 1 - ease((u - 0.45) / 0.18);
        o.z += -0.34 * r + (u > 0.5 ? 0.4 * sin(clamp((u - 0.5) / 0.5, 0, 1) * PI) : 0);
        o.sq += 0.16 * r - (u > 0.5 && u < 0.7 ? 0.12 : 0);
        o.h[1] += 0.7 * r;
        if (!HB.calm) o.x += 0.05 * sin(t * 60) * (u > 0.45 && u < 0.9 ? 1 : 0);
      }
    }
    if (st !== this.was) {
      if (this.was === 'broken' && st === 'idle') ((this.yv = 2.6 * (1 - W.w)), rig.kick && rig.kick(5)); // up again
      this.was = st;
    }
    // nothing may make a blow that is coming hard to read
    this.sum(e.a || 0, hot && st !== 'pre' ? 0.5 : 1, W.tall, o, dt);
    this.sq = o.sq + flat;
    this.loose = loose;
    this.feet();
  }
  // more of them than there are pictures, or a slow phone would shake people to bits. K: how stiff. D: how soon it is over
  springs(dt, K, D) {
    if (this.yv > 0 || this.y > 0) this.fall1(dt);
    // nobody has touched them for a while: there is nothing to work out
    if (this.wake <= 0) return;
    this.wake -= dt;
    const n = max(1, Math.ceil(dt / 0.0175)),
      h = dt / n,
      F = SP;
    // six places and six speeds, in a row, so that nothing is made while they are worked out
    F[0] = this.t.x;
    F[1] = this.t.z;
    F[2] = this.tw;
    F[3] = this.b.x;
    F[4] = this.b.z;
    F[5] = this.arm.x;
    F[6] = this.arm.y;
    F[7] = this.arm.z;
    F[8] = this.tv.x;
    F[9] = this.tv.z;
    F[10] = this.twv;
    F[11] = this.bv.x;
    F[12] = this.bv.z;
    F[13] = this.armv.x;
    F[14] = this.armv.y;
    F[15] = this.armv.z;
    {
      for (let i = 0; i < 8; i++) {
        SK[i] = i < 2 ? K : i < 3 ? K * 0.8 : i < 5 ? K * 1.9 : 190;
        SD[i] = i < 3 ? D : i < 5 ? D * 0.7 : 13;
      }
      for (let k = 0; k < n; k++)
        for (let i = 0; i < 8; i++) {
          if (F[i] === 0 && F[i + 8] === 0) continue;
          if (abs(F[i]) < 0.0015 && abs(F[i + 8]) < 0.02) {
            F[i] = F[i + 8] = 0; // as good as still
            continue;
          }
          F[i + 8] += (-F[i] * SK[i] - F[i + 8] * SD[i]) * h;
          F[i] += F[i + 8] * h;
        }
      let l = sqrt(F[0] * F[0] + F[1] * F[1]);
      if (l > 0.85) ((F[0] *= 0.85 / l), (F[1] *= 0.85 / l));
      l = sqrt(F[3] * F[3] + F[4] * F[4]);
      if (l > 0.4) ((F[3] *= 0.4 / l), (F[4] *= 0.4 / l));
      this.t.set(F[0], 0, F[1]);
      this.b.set(F[3], 0, F[4]);
      this.arm.set(F[5], F[6], F[7]);
      this.tv.set(F[8], 0, F[9]);
      this.bv.set(F[11], 0, F[12]);
      this.armv.set(F[13], F[14], F[15]);
      this.tw = clamp(F[2], -1.7, 1.7);
      this.twv = F[10];
    }
  }
  // off the floor, and down again
  fall1(dt) {
    this.y += this.yv * dt;
    this.yv -= 24 * dt;
    if (this.y <= 0) {
      this.y = this.yv = 0;
      this.rig.kick && this.rig.kick(-3.5);
    }
  }
  // stopping short: the top goes on for a bit
  skid(dt, give, off) {
    if (dt <= 0) return;
    const v = this.rig.v,
      q = 1 / max(dt, 0.004),
      gx = clamp((v.x - this.pv.x) * q, -70, 70),
      gz = clamp((v.z - this.pv.z) * q, -70, 70);
    this.pv.copy(v);
    if (off || abs(gx) + abs(gz) < 5) return; // only a real stop, or a real start
    this.wake = max(this.wake, 0.9);
    this.tv.x -= gx * 0.5 * give * dt;
    this.tv.z -= gz * 0.5 * give * dt;
    this.bv.x -= gx * 0.27 * dt;
    this.bv.z -= gz * 0.27 * dt;
  }
  // all of it as one turn and one move. a: which way they face. k: how much of what was done to them to show. o: what they are doing about it
  sum(a, k, tall, o, dt) {
    const s = sin(a),
      c = cos(a),
      lx = this.t.x * k + this.fix.x + o.x * c + o.z * s,
      lz = this.t.z * k + this.fix.z - o.x * s + o.z * c,
      l = hypot(lx, lz),
      Q = this.Q;
    this.fix.multiplyScalar(exp(-14 * dt));
    if (l > 1e-4) Q.setFromAxisAngle(_a.set(lz / l, 0, -lx / l), l);
    else Q.identity();
    _c.set(0, tall * 0.8, 0);
    this.T.set(0, this.y + o.y, 0);
    if (this.roll) {
      _r.setFromAxisAngle(this.ax, this.roll);
      this.T.add(_a.copy(_c).applyQuaternion(Q));
      Q.multiply(_r);
      this.T.sub(_a.copy(_c).applyQuaternion(Q));
    }
    if (o.ox) ((this.T.x += o.ox), (this.T.z += o.oz));
    o.ox = o.oz = 0;
    Q.multiply(_r.setFromAxisAngle(Y, this.tw * k + o.tw));
    _m.makeRotationFromQuaternion(Q).toArray(this.M); // hundreds of places go through this in a frame
    const b = this.rig.bt && this.rig.bt.hit;
    if (b) b.uHk.value.set(this.b.x, this.b.z, this.rig.py || 0, 0.6 / tall);
  }
  feet() {
    const r = this.rig,
      q = this.loose ? this : null;
    if (r.ft) r.ft.loose = q;
    if (r.feet) r.feet.loose = q;
  }
  // where a place on them really is, once all that is counted
  move(p) {
    const P = this.P0,
      M = this.M,
      T = this.T,
      x = p.x - P.x,
      y = p.y - P.y,
      z = p.z - P.z;
    p.x = M[0] * x + M[4] * y + M[8] * z + P.x + T.x;
    p.y = M[1] * x + M[5] * y + M[9] * z + P.y + T.y;
    p.z = M[2] * x + M[6] * y + M[10] * z + P.z + T.z;
    if (P.y > -0.05 && p.y < 0.03) p.y = 0.03; // nobody goes through the floor by leaning
    return p;
  }
  // what the hand does about it. h, d: in their own space, as pose() left them
  hand(e, h, d, R) {
    const o = this.o,
      st = e.st,
      hot = st === 'pre' || st === 'glint' || st === 'act',
      k = hot ? 0.25 : 1;
    h.x += (this.arm.x + o.h[0]) * k;
    h.y = max(0.12, h.y + (this.arm.y + o.h[1]) * k);
    h.z += (this.arm.z + o.h[2]) * k;
    if (o.dd && !hot) d.set(o.dd[0], o.dd[1], o.dd[2]);
    else if (!hot && st !== 'broken' && st !== 'kneel') {
      // a tired arm
      const q = this.tired * this.tired * (st === 'rec' ? 0.5 : 1);
      h.y = max(0.15, h.y - 0.4 * R * q);
      d.y -= 1.1 * q;
    }
  }
  // glad, or pleased with themselves
  show(e, o, dt, near) {
    if (this.glee < 1.0) {
      const u = this.glee,
        k = 1 - ease((u - 0.7) / 0.3),
        q = 1 - this.w.w * 0.7;
      o.y += abs(sin(u * 13)) * 0.24 * k * q;
      o.tw += 0.35 * sin(u * 13) * k * q;
      o.sq += 0.07 * sin(u * 26) * k;
      o.h[1] += 0.5 * k;
      o.dd = [0.25 * sin(u * 13), 1, 0.1];
      return;
    }
    if (this.nod < this.len) {
      const { x, z, tw, y, sq } = o,
        m = 1.4 - this.w.w * 0.5;
      TAUNT[this.which](this.nod / this.len, o, this.rig.R || 1);
      o.x = x + (o.x - x) * m;
      o.z = z + (o.z - z) * m;
      o.tw = tw + (o.tw - tw) * m;
      o.y = y + (o.y - y) * m;
      o.sq = sq + (o.sq - sq) * m;
      return;
    }
    // only with time to spare, and room, and nothing to be afraid of
    if (near > 2.6 && near < 9 && this.scare < 0.2 && this.tired < 0.6 && (this.next -= dt) < 0 && (e.cool ?? 9) > 0.25) {
      this.next = 2.6 + random() * 4.5;
      this.nod = 0;
      this.which = this.mine[floor(random() * this.mine.length)];
      this.len = 0.8 + random() * 0.35;
    }
  }
  // ---- out of it for a moment. It is over exactly when the rules say it is
  stagger(e, o) {
    const T = e.stagT || 0.3,
      u = clamp(e.t / T, 0, 1),
      W = this.w,
      a = this.a ?? e.a + PI,
      s = sin(a),
      c = cos(a);
    if (T > 0.5) {
      // turned aside: arms up, a step back, and a look at the sword
      const k = 1 - ease((u - 0.45) / 0.55);
      o.z = -0.34 * k;
      o.h[1] = 0.75 * k;
      o.h[0] = 0.4 * k;
      o.dd = [0.75, 0.8, -0.7 * k];
      o.y = 0.2 * sin(clamp(u * 2.6, 0, 1) * PI) * (1 - W.w);
      return 0;
    }
    if (T < 0.35 || (this.hard || 0) < 0.55) {
      // a flinch
      o.sq = -0.12 * (1 - u);
      o.z = -0.1 * (1 - u);
      return 0;
    }
    // off their feet, and back on to them
    this.ax.set(c, 0, -s);
    if (W.way === 'roll') {
      this.roll = (this.kind === 'hook' ? -1 : 1) * TAU * ease(u * 1.12);
      o.y = sin(clamp(u * 1.12, 0, 1) * PI) * (0.75 - W.w * 0.4);
      if (u > 0.88) o.sq = -0.2 * (1 - (u - 0.88) / 0.12);
      return u < 0.88 ? 1 : 0;
    }
    if (W.way === 'fall') {
      const k = u < 0.34 ? out2(u / 0.34) : u < 0.6 ? 1 : 1 - ease((u - 0.6) / 0.4);
      this.roll = 1.35 * k;
      this.ax.set(c, 0, -s);
      o.y = 0.35 * sin(clamp(u / 0.34, 0, 1) * PI) - this.w.tall * 0.55 * k * 0.8;
      return k > 0.3 ? k : 0;
    }
    if (W.way === 'spin') {
      o.tw = -(this.side || 1) * TAU * (1 - (1 - u) ** 2);
      o.y = 0.3 * sin(u * PI) * (1 - W.w);
      o.x = 0.2 * sin(u * PI);
      return u < 0.8 ? 0.6 : 0;
    }
    if (W.way === 'float') {
      const k = sin(u * PI);
      o.y = 0.55 * k;
      o.z = -0.65 * k;
      o.tw = 0.9 * k * (this.side || 1);
      return k * 0.8;
    }
    o.z = -0.22 * (1 - u);
    o.sq = -0.14 * (1 - u) * cos(u * 9);
    return 0;
  }
  // ---- they cannot stand up. Each stuff goes in its own way, then lies there, and at the end thinks about getting up
  broken(e, o, t) {
    const u = e.t,
      kneel = e.st === 'kneel',
      long = e.master ? 3.4 : 2.8,
      up = kneel ? 0 : ease((u - long + 0.55) / 0.5), // it is nearly over
      go = ease(u / 0.22) * (1 - 0.7 * up),
      dy = exp(-2.6 * u),
      s = this.side || 1,
      soft = 1 - this.w.w * 0.45;
    switch (this.s.down) {
      case 'rock': // like a bowl somebody has put down badly
        o.x = s * go * (0.52 * soft + 0.42 * dy * cos(u * 10));
        o.z = 0.12 * go;
        o.tw = 0.2 * dy * sin(u * 7);
        break;
      case 'fold': // at every joint, one after the other
        o.z = go * 0.42 + 0.16 * dy * sin(u * 13);
        o.x = 0.16 * go * s;
        o.sq = -0.16 * go;
        break;
      case 'coin': {
        // round on its rim, lower and lower
        const w = 0.5 * soft * exp(-1.15 * u) + 0.08,
          a = u * (11 + 7 * u);
        o.x = go * w * cos(a) * s;
        o.z = go * w * sin(a);
        break;
      }
      case 'shiver':
        o.x = (HB.calm ? 0 : 0.09 * dy * sin(u * 80)) + 0.2 * go * s;
        o.z = 0.22 * go;
        break;
      case 'topple':
        o.x = s * go * (0.62 * soft + 0.2 * exp(-5 * u) * abs(cos(u * 14)));
        o.y = 0.12 * exp(-6 * u) * abs(sin(u * 14));
        break;
      case 'hang': // whoever was holding the other end has let go
        o.z = 0.34 * go + 0.1 * sin(u * 2.6);
        o.x = 0.24 * sin(u * 1.9) * go;
        o.tw = 0.5 * sin(u * 1.3) * go;
        break;
      case 'flutter':
        o.x = 0.34 * go * sin(u * 5) * (0.4 + dy);
        o.z = 0.3 * go;
        o.tw = 0.5 * go * sin(u * 3.4) * (0.3 + dy);
        break;
      case 'sag':
        o.sq = -0.2 * go + 0.05 * sin(u * 4);
        o.tw = 1.6 * dy * sin(u * 16) * go;
        o.x = 0.2 * go * s;
        break;
      default: // melt
        o.sq = -0.24 * go + 0.1 * dy * sin(u * 15);
        o.z = 0.16 * go;
        o.x = 0.08 * go * s * sin(u * 2);
    }
    // dazed: round and round, slowly. And then a shove at the floor
    o.tw += 0.12 * go * sin(u * 2.4);
    o.sq += 0.02 * sin(t * 3.4);
    if (up && !kneel) {
      o.z -= 0.2 * sin(up * PI);
      if (!HB.calm) o.x += 0.05 * sin(u * 55) * sin(up * PI);
      o.sq += 0.14 * sin(up * PI * 1.5);
    }
  }
  // ---- the end of them. how: one of ENDS. a: which way they were pushed. o: { slant, far, late, col }
  die(how, a, side = 1, o = {}) {
    this.end = { how, a, side, ...o };
    this.a = a;
  }
  dying(e, dt, o) {
    const E = this.end,
      rig = this.rig,
      T = e.t - (E.late || 0),
      f = ENDS[E.how] || ENDS.fall,
      r = { loose: 1, flat: 0 };
    if (E.late && T < 0) {
      // they have not noticed
      o.sq = 0.03;
      o.x = 0.02 * sin(e.t * 20);
      r.loose = 0;
      return r;
    }
    if (!E.on) {
      E.on = 1;
      E.snap && E.snap();
    }
    f(this, max(0, T), E, o, r, e, dt);
    void rig;
    return r;
  }
  // ---- two halves. slant: 0 straight across, 1 straight down. u: seconds since
  halve(u, E, sink) {
    const b = this.rig.bt,
      H = b && b.hit;
    if (!H) return;
    const P = this.P0,
      a = E.a,
      side = E.side,
      sx = cos(a) * side, // across, the way the blade went
      sz = -sin(a) * side,
      an = E.slant ?? 0.45,
      nx = -sx * sin(an),
      ny = cos(an),
      nz = -sz * sin(an),
      cy = (this.rig.py || 0) + (E.high ?? this.w.tall * 0.95);
    if (!b.two) {
      b.two = 1;
      H.uHi.value.set(this.s.in);
      // these are where they stood when it happened, and nothing after this moves the line
      E.c = V(P.x + this.T.x, cy, P.z + this.T.z);
    }
    H.uHp.value.set(nx, ny, nz, nx * (P.x + this.T.x) + ny * cy + nz * (P.z + this.T.z));
    const hold = 0.07,
      v = max(0, u - hold),
      gap = min(1, u / 0.03) * 0.045 + v * 0.4;
    // the top half slides down the cut, and off
    const dl = hypot(sx * ny, nx * sx + nz * sz, sz * ny) || 1,
      slide = 1.9 * v + 7 * v * v * (0.4 + sin(an)),
      k = E.far || 1;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        go = i ? slide : 0.35 * v,
        x = nx * gap * s + ((sx * ny) / dl) * go * k * (i ? 1 : -1) + sin(a) * v * (i ? 2.4 : 0.9) * k,
        z = nz * gap * s + ((sz * ny) / dl) * go * k * (i ? 1 : -1) + cos(a) * v * (i ? 2.4 : 0.9) * k,
        y = ny * gap * s + (i ? 1.6 * v - 9.5 * v * v * (1 + ny) * 0.5 : 0),
        q = _q.setFromAxisAngle(
          _a.set(-(i ? sz : -cos(a)), 0, i ? sx : sin(a)).normalize(),
          (i ? -3.4 : -1.9) * v * (i ? 1 : ease(v * 4)),
        );
      _b.set(P.x + this.T.x, i ? cy : (this.rig.py || 0) + 0.1, P.z + this.T.z);
      const low = max(y, i ? -cy + 0.25 : 0) - sink;
      _m.compose(_d.set(x + _b.x, low + _b.y, z + _b.z), q, _c.setScalar(1));
      H.uHq.value[i].copy(_m).multiply(_m.makeTranslation(-_b.x, -_b.y, -_b.z));
    }
  }
  // ---- marks. at: { m, p, d }: a part, a place on it and a way along it, all in the part's own space
  // Not over an eye, and not on top of another: then the first of them gets a little longer instead
  mark(at, kind, R) {
    const b = this.rig.bt;
    if (!b || !at) return;
    const L = b.sore || (b.sore = []),
      g = at.m.geometry.boundingSphere,
      s = _a.setFromMatrixScale(at.m.matrixWorld),
      most = this.e && this.e.master ? 8 : 5;
    if (g) R = min(R, g.radius * max(s.x, s.y, s.z) * 0.8);
    _b.copy(at.p).applyMatrix4(at.m.matrixWorld);
    if (!this.pool) this.loosen();
    for (const m of this.eyes) if (_c.setFromMatrixPosition(m.matrixWorld).distanceTo(_b) < 0.2 + R * 0.45) return;
    for (const q of L) {
      if (_c.copy(q.p).applyMatrix4(q.m.matrixWorld).distanceTo(_b) > (q.R + R) * 0.42) continue;
      if (kind !== 3) q.R = min(q.R * 1.12, 0.95);
      return;
    }
    if (kind === 3) {
      const D = b.dents || (b.dents = []);
      if (D.length > 1) D.shift();
      D.push({ ...at, R: R * 1.25, deep: min(0.3, R * 0.42), k: 3 });
    }
    // the ninth goes where the least of the others was
    if (L.length >= 8)
      L.splice(
        L.reduce((a, q, i) => (q.R < L[a].R ? i : a), 0),
        1,
      );
    L.push({ ...at, R, k: kind });
  }
  heal() {
    const b = this.rig.bt;
    if (b) b.sore = b.dents = null;
    this.lost.forEach((m) => (m.visible = true));
    this.lost.length = 0;
  }
  // ---- everything on them that could come off: not the middle of them, not their eyes, nothing with something else on it
  loosen() {
    const rig = this.rig,
      L = [],
      keep = new Set(rig.hitKeep || []);
    this.eyes = [];
    let big = 0;
    rig.g.updateMatrixWorld();
    const walk = (o, on) => {
      if (o.userData.btm || !on) return;
      const m = o.material;
      if (o.isMesh && m && m.ink) {
        const g = o.geometry;
        if (!g.boundingSphere) g.computeBoundingSphere();
        const s = _a.setFromMatrixScale(o.matrixWorld),
          r = g.boundingSphere.radius * max(s.x, s.y, s.z);
        big = max(big, r);
        if (m.uniforms.uGlow.value >= 0.45 && r < 0.45) this.eyes.push(o);
        L.push({
          m: o,
          r,
          own: o.children.some((c) => c.isMesh && c.material && c.material.ink) || o.children.some((c) => c.isGroup),
        });
      }
      o.children.forEach((c) => walk(c, o.visible));
    };
    walk(rig.g, true);
    const own = LOSE[this.k] && LOSE[this.k](rig);
    if (own)
      return (this.pool = own.filter(Boolean).map((m) => {
        if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
        return { m, r: m.geometry.boundingSphere.radius };
      }));
    return (this.pool = L.filter(
      (q) =>
        !q.own &&
        !keep.has(q.m) &&
        !q.m.userData.hitKeep &&
        q.r > 0.07 &&
        q.r < min(0.9, big * 0.56) &&
        !(q.m.geometry.attributes.position.count > 149 && q.m.geometry.attributes.position.count < 330) && // heads, mostly
        q.m.material.uniforms.uGlow.value < 0.65 &&
        q.m.geometry.attributes.position.usage !== THREE.DynamicDrawUsage,
    ));
  }
  // how many ought to have gone by now, from how much of them is left
  due(e) {
    const P = this.pool || this.loosen(),
      gone = 1 - clamp(e.hp / e.max, 0, 1);
    return min(P.length, Math.ceil(P.length * 0.62 * gone * gone + (gone > 0.25 ? 0.4 : 0))) - this.lost.length;
  }
  // one of them comes off: the nearest to (x, y, z). Away along a, k: how hard
  shed(x, y, z, a, k) {
    const P = (this.pool || this.loosen()).filter((q) => q.m.visible && !this.lost.includes(q.m));
    if (!P.length) return null;
    let b = null,
      bd = 1e9;
    for (const q of P) {
      q.m.updateWorldMatrix(true, false);
      _a.copy(q.m.geometry.boundingSphere.center).applyMatrix4(q.m.matrixWorld);
      const d = hypot(_a.x - x, (_a.y - y) * 0.7, _a.z - z) + random() * 0.25 + q.r; // and the small things first
      if (d < bd) ((bd = d), (b = q));
    }
    this.lost.push(b.m);
    this.fly(b.m, a, k);
    b.m.visible = false;
    return b.m;
  }
  // a part of them, now lying about
  fly(m, a, k, up = 1) {
    const L = HB.lit;
    if (!L) return null;
    m.updateWorldMatrix(true, false);
    const p = V(),
      q = new THREE.Quaternion(),
      s = V();
    m.matrixWorld.decompose(p, q, s);
    const u = m.material.uniforms,
      v = V(sin(a) * k + (random() - 0.5) * 2.4, (2.6 + random() * 2.6) * up, cos(a) * k + (random() - 0.5) * 2.4),
      o = { p, q, s, v, w: V(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(22), col: u.uCol.value, shade: u.uShade.value, mat: this.w.m }; // prettier-ignore
    if (this.w.m === 'paper' || this.w.m === 'reed' || this.w.m === 'puff') Object.assign(o, { g: 8, drag: 2.2 });
    const got = L.put(m.geometry, o);
    if (got) return got;
    // too much of it to keep: it goes to pieces on the way down
    const r = m.geometry.boundingSphere ? m.geometry.boundingSphere.radius * max(s.x, s.y, s.z) : 0.3;
    _b.copy(m.geometry.boundingSphere ? m.geometry.boundingSphere.center : _b.set(0, 0, 0)).applyMatrix4(m.matrixWorld);
    for (let i = 0; i < 2 + (r > 0.4 ? 1 : 0); i++) this.crumb(_b, a, k, r * 1.5, u.uCol.value, u.uShade.value);
    return null;
  }
  crumb(at, a, k, size = 1, col, shade) {
    const L = HB.lit;
    if (!L) return;
    const S = clamp(size * (0.6 + random() * 0.5), 0.4, 1.4);
    if (col == null) {
      const m = this.skin();
      if (!m) return;
      col = m.uniforms.uCol.value;
      shade = m.uniforms.uShade.value;
    }
    const o = {
      p: V(at.x + (random() - 0.5) * 0.3, max(0.25, at.y + (random() - 0.5) * 0.3), at.z + (random() - 0.5) * 0.3),
      s: V(S, S, S),
      v: V(sin(a) * k + (random() - 0.5) * 3.4, 2.4 + random() * 3.4, cos(a) * k + (random() - 0.5) * 3.4),
      w: V(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(26),
      col,
      shade,
      mat: this.w.m,
      brief: 1,
    };
    if (['paper', 'puff', 'string', 'reed'].includes(this.w.m)) Object.assign(o, { g: 9, drag: 1.7 });
    L.bit(this.s.bits, o);
  }
  // the colour most of them is
  skin() {
    if (this.sk) return this.sk;
    let r = 0;
    this.rig.g.traverse((o) => {
      if (!o.isMesh || !o.material.ink || o.geometry.attributes.position.usage === THREE.DynamicDrawUsage) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      const q = o.geometry.boundingSphere.radius * max(o.scale.x, o.scale.y, o.scale.z);
      if (q > r && o.material.uniforms.uGlow.value < 0.9) ((r = q), (this.sk = o.material));
    });
    return this.sk || (this.sk = this.rig.mats && this.rig.mats[0]);
  }
  // their sword stays where it fell
  drop(a, k) {
    const s = this.rig.sword;
    if (!s || !HB.lit || this.dropped || !s.visible) return;
    this.dropped = 1;
    let n = 0;
    s.traverse((m) => {
      if (n > 1 || !m.isMesh || !m.material.ink || m.geometry.attributes.position.count > 100) return;
      n++;
      const f = this.fly(m, a, k, 0.7);
      if (f) f.mat = 'steel';
    });
    if (n) s.visible = false;
  }
}
// ================================================================ ways to go. u: seconds since the blow, and the rules take them away at 0.9
const gone = (u, from = 0.52) => 2.4 * ease((u - from) / 0.36) ** 1.5;
const puddle = (R, u, E) => {
  if (!E.wet && u > 0.44) {
    E.wet = 1;
    E.puddle && E.puddle(R.P0.x + R.T.x, R.P0.z + R.T.z);
  }
};
export const ENDS = {
  // in two
  half(R, u, E, o, r) {
    o.sq = u < 0.07 ? 0.05 : 0;
    r.loose = 0;
    puddle(R, u, E);
    R.halve(u, E, gone(u, 0.5));
  },
  // over backwards, and that is all
  fall(R, u, E, o, r) {
    const s = sin(E.a),
      c = cos(E.a),
      k = u < 0.3 ? out2(u / 0.3) : 1;
    R.ax.set(c, 0, -s);
    R.roll = 1.45 * k + 0.1 * exp(-9 * max(0, u - 0.3)) * cos(u * 40) * (u > 0.3 ? 1 : 0);
    o.y = 0.4 * sin(clamp(u / 0.3, 0, 1) * PI) - R.w.tall * 0.62 * k - gone(u);
    puddle(R, u, E);
  },
  // up, over and over, and a long way off
  fly(R, u, E, o, r) {
    const f = (E.far || 1) * 3.2 * out2(u / 0.75);
    R.ax.set(cos(E.a), 0, -sin(E.a));
    R.roll = u * 15 * (E.spin || 1);
    o.ox = sin(E.a) * f;
    o.oz = cos(E.a) * f;
    o.y = max(-9, 6.2 * u - 9.6 * u * u) * (E.high || 1) - (E.wet0 ? gone(u, 0.62) : gone(u, 0.6));
    if (u > 0.62 && !E.wet) ((E.wet = 1), E.land && E.land(R.P0.x + o.ox, R.P0.z + o.oz));
  },
  // under something heavy
  flat(R, u, E, o, r) {
    const k = u < 0.05 ? u / 0.05 : 1;
    r.flat = -0.8 * k + 0.1 * exp(-10 * u) * cos(u * 45);
    r.loose = 0;
    o.y = -gone(u, 0.6) * 0.4;
    puddle(R, u, E);
  },
  // held up on the point of it, and let go
  pin(R, u, E, o, r) {
    const s = sin(E.a),
      c = cos(E.a),
      k = u < 0.2 ? ease(u / 0.08) : 1 - ease((u - 0.2) / 0.2),
      f = ease((u - 0.2) / 0.22);
    o.ox = s * (0.9 * ease(u / 0.12) + 0.5 * f);
    o.oz = c * (0.9 * ease(u / 0.12) + 0.5 * f);
    o.y = 0.5 * k - R.w.tall * 0.62 * f - gone(u, 0.56);
    R.ax.set(c, 0, -s);
    R.roll = -0.5 * k + 1.5 * f;
    R.b.set(-s * 0.35 * k, 0, -c * 0.35 * k);
    puddle(R, u, E);
  },
  // like a top, and then not
  spin(R, u, E, o, r) {
    const w = 1 - ease(u / 0.55);
    o.tw = -E.side * 26 * (u - u * u * 0.75);
    o.x = 0.5 * (1 - w) * cos(u * 24);
    o.z = 0.5 * (1 - w) * sin(u * 24);
    o.y = 0.35 * sin(clamp(u / 0.35, 0, 1) * PI) - gone(u, 0.55);
    o.ox = sin(E.a) * -0.8 * out2(u / 0.4) * (E.far || 1);
    o.oz = cos(E.a) * -0.8 * out2(u / 0.4) * (E.far || 1);
    r.loose = 0.7;
    puddle(R, u, E);
  },
  // to the knees, and then the rest
  knees(R, u, E, o, r) {
    const k = ease(u / 0.14),
      f = ease((u - 0.26) / 0.2);
    r.flat = -0.3 * k;
    r.loose = 0.4 * k;
    R.ax.set(cos(E.a), 0, -sin(E.a));
    R.roll = -0.35 * k * (1 - f) + 1.5 * f;
    o.y = -R.w.tall * 0.5 * f - gone(u, 0.56);
    puddle(R, u, E);
  },
  // it goes up like paper
  burn(R, u, E, o, r) {
    const k = ease(u / 0.6);
    if (!E.ash)
      E.ash = R.rig.mats.map((m) => [
        m.uniforms.uCol.value,
        m.uniforms.uCol.value.clone(),
        m.uniforms.uShade.value,
        m.uniforms.uShade.value.clone(),
      ]);
    E.ash.forEach(([c, c0, s, s0]) => {
      c.copy(c0).lerp(COAL, min(1, k * 1.5));
      s.copy(s0).lerp(EMBER, k * (0.7 + 0.3 * sin(u * 50)));
    });
    r.flat = -0.72 * k;
    r.loose = 0;
    o.tw = 0.2 * sin(u * 18) * k;
    o.y = 0.12 * sin(u * 9) * (1 - k) - gone(u, 0.66) * 0.5;
    E.fire && E.fire(R.P0.x, R.P0.z, k, R.w.tall);
  },
};
const COAL = C(0x1c0a26),
  EMBER = C(0xff5a1f);

// ================================================================ where a blade really met somebody
const _i = new THREE.Matrix4(),
  _o = V(),
  _v = V(),
  T3 = [V(), V(), V()],
  _e1 = V(),
  _e2 = V(),
  _p = V();
const HIT = { m: null, p: V(), n: V(), w: V(), d: V(), far: 0 };
// a line from `from` along `dir` (one long), and the first solid part of the body in its way. Null if it goes by. tries costs nothing much: a few hundred triangles
export function probe(rig, from, dir) {
  const L = rig.bt && rig.bt.L;
  if (!L || !L.length) return null;
  let best = 1e9;
  HIT.m = null;
  for (const q of L) {
    if (q.d || !q.m.visible || q.m.material.uniforms.uGlow.value > 0.9) continue;
    let up = q.m.parent,
      on = true;
    for (; up && up !== rig.g && up !== rig.w; up = up.parent) if (!up.visible || up === rig.sword || up === rig.s2) on = false;
    if (!on || !up) continue;
    const g = q.g;
    if (!g.boundingSphere) g.computeBoundingSphere();
    _i.copy(q.m.matrixWorld).invert();
    _o.copy(from).applyMatrix4(_i);
    _v.copy(dir).transformDirection(_i); // one long again, and turned
    const S = g.boundingSphere,
      b = _p.subVectors(S.center, _o).dot(_v),
      d2 = _p.lengthSq() - b * b;
    if (d2 > S.radius * S.radius || b < -S.radius) continue;
    const P = g.attributes.position,
      I = g.index,
      n = I ? I.count : P.count;
    let near = 1e9;
    for (let i = 0; i < n; i += 3) {
      for (let k = 0; k < 3; k++) T3[k].fromBufferAttribute(P, I ? I.getX(i + k) : i + k);
      _e1.subVectors(T3[1], T3[0]);
      _e2.subVectors(T3[2], T3[0]);
      _p.crossVectors(_v, _e2);
      const det = _e1.dot(_p);
      if (abs(det) < 1e-9) continue;
      const inv = 1 / det;
      _a.subVectors(_o, T3[0]);
      const u = _a.dot(_p) * inv;
      if (u < 0 || u > 1) continue;
      _b.crossVectors(_a, _e1);
      const v = _v.dot(_b) * inv;
      if (v < 0 || u + v > 1) continue;
      const t = _e2.dot(_b) * inv;
      if (t > 0 && t < near) near = t;
    }
    if (near > 1e8) continue;
    _a.copy(_o).addScaledVector(_v, near);
    _b.copy(_a).applyMatrix4(q.m.matrixWorld);
    const far = _b.distanceTo(from);
    if (far < best) {
      best = far;
      HIT.m = q.m;
      HIT.p.copy(_a);
      HIT.w.copy(_b);
      HIT.far = far;
    }
  }
  return HIT.m ? HIT : null;
}
// the same place and a way along it (world), kept in the part's own space
export function pinTo(at, way, into) {
  _i.copy(at.m.matrixWorld).invert();
  return { m: at.m, p: at.p.clone(), d: way.clone().transformDirection(_i), in: into.clone().transformDirection(_i) };
}
void sqrt;
