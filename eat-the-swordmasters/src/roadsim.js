// What fighting is like along the coast: places that are not an oval, ground that goes, and what the people out there do.
// sim.js calls this at a few named moments and is otherwise the same fight. No DOM, so the bots walk the same roads.
import './roaddata.js';
import { Exact as Math } from './exact.js';
const TAU = Math.PI * 2,
  DT = 1 / 60,
  hyp = Math.hypot,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)),
  ang = (dx, dz) => Math.atan2(dx, dz);

// ================================================================ the shape of a place
// kind: oval, or bar (a long rounded box, r is how round). hole: one in the middle you can fall across but not stand in.
// tilt: it leans. wind: it blows. x and z are half sizes, as for the stair
export const LAND = {
  spit: { kind: 'bar', x: 13, z: 2.75, r: 2.0 },
  ring: { kind: 'oval', x: 9.6, z: 6.8, hole: [3.2, 2.25] },
  bank: { kind: 'oval', x: 9.4, z: 6.6 },
  back: { kind: 'oval', x: 10.4, z: 5.6, tilt: 1 },
  deck: { kind: 'bar', x: 11, z: 4.7, r: 1.4, wind: 1 },
  // where it ends. The sea makes the ground itself, and changes its mind
  open1: { kind: 'oval', x: 10.6, z: 7.3 },
  open2: { kind: 'oval', x: 10.8, z: 7.7, hole: [3.3, 2.35] },
  open3: { kind: 'bar', x: 13, z: 3.1, r: 2.4 },
};
export const land = (id) => ({ id, ...LAND[id], k: 1, holes: [], t: 0 });
const box = (A, x, z) => {
  const r = A.r,
    X = A.x * A.k - r,
    Z = Math.max(0.01, A.z * A.k - r),
    dx = Math.abs(x) - X,
    dz = Math.abs(z) - Z;
  return hyp(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0) - r;
};
// how far outside the ground a point is. Less than nothing: standing on it
export function off(A, x, z, wade = false) {
  let d = A.kind === 'bar' ? box(A, x, z) : (hyp(x / (A.x * A.k), z / (A.z * A.k)) - 1) * Math.min(A.x, A.z) * A.k;
  if (A.hole) d = Math.max(d, (1 - hyp(x / A.hole[0], z / A.hole[1])) * A.hole[1]);
  if (A.lo != null) d = Math.max(d, A.lo - x, x - A.hi); // a floor that is not all there (uppersim.js)
  if (!wade) for (const h of A.holes) if (h.on) d = Math.max(d, h.r - hyp(x - h.x, z - h.z));
  return d;
}
// puts somebody back on it. slide: how far they may be moved in one go, so that coming up out of a gap is a scramble and not a jump
export function keep(A, o, wade, slide = 9) {
  if (A.kind === 'bar') {
    const r = A.r,
      X = A.x * A.k - r,
      Z = Math.max(0, A.z * A.k - r),
      cx = clamp(o.x, -X, X),
      cz = clamp(o.z, -Z, Z),
      d = hyp(o.x - cx, o.z - cz);
    if (d > r) {
      o.x = cx + ((o.x - cx) * r) / d;
      o.z = cz + ((o.z - cz) * r) / d;
    }
  } else {
    const q = hyp(o.x / (A.x * A.k), o.z / (A.z * A.k));
    if (q > 1) {
      o.x /= q;
      o.z /= q;
    }
  }
  if (A.lo != null) o.x += clamp(clamp(o.x, A.lo + 0.25, A.hi - 0.25) - o.x, -slide, slide);
  const out = (hx, hz, rx, rz) => {
    const dx = o.x - hx,
      dz = o.z - hz,
      q = hyp(dx / rx, dz / rz);
    if (q >= 1) return;
    // whichever way they were going carries them out
    const b = q < 0.05 ? o.a || 0 : ang(dx / rx, dz / rz),
      tx = hx + Math.sin(b) * rx,
      tz = hz + Math.cos(b) * rz,
      l = hyp(tx - o.x, tz - o.z) || 1,
      m = Math.min(1, slide / l);
    o.x += (tx - o.x) * m;
    o.z += (tz - o.z) * m;
  };
  if (A.hole && !(o.d && o.d.wade && o.mid)) out(0, 0, A.hole[0], A.hole[1]);
  if (!wade) for (const h of A.holes) if (h.on) out(h.x, h.z, h.r, h.r);
}
export const spot = (A, x, z, wade) => {
  const o = { x, z };
  for (let i = 0; i < 3; i++) keep(A, o, wade);
  return o;
};
// which way to set off to get round the hole in the middle
export function way(A, x, z, tx, tz) {
  const a = ang(tx - x, tz - z);
  if (!A.hole) return a;
  const [hx, hz] = [A.hole[0] * 1.12, A.hole[1] * 1.12],
    X = x / hx,
    Z = z / hz,
    dx = tx / hx - X,
    dz = tz / hz - Z,
    L = dx * dx + dz * dz || 1,
    u = clamp(-(X * dx + Z * dz) / L, 0, 1);
  if (hyp(X + dx * u, Z + dz * u) > 1) return a;
  const s = X * dz - Z * dx > 0 ? 1 : -1, // whichever side is nearer
    out = hyp(X, Z) < 1.06 ? 0.35 : 0;
  return ang((-Z * s + X * out) * hx, (X * s + Z * out) * hz);
}

// ================================================================ the ground, every step
export function ground(S) {
  const A = S.A,
    p = S.p;
  if (!A.id) return;
  A.t += DT;
  for (const h of A.holes) {
    h.t += DT;
    if (h.t > h.T) h.dead = 1;
  }
  A.holes = A.holes.filter((h) => !h.dead);
  // the water comes in, thinks about it, and goes out
  if (A.tide > 0) {
    A.tide -= DT;
    if (A.tide <= 0) S.emit('ebb', {});
  }
  A.k += clamp((A.tide > 0 ? 0.74 : 1) - A.k, -DT * 0.35, DT * 0.35);
  if (S.state !== 'fight') return;
  // it leans, one way and then the other. It groans first
  if (A.tilt) {
    A.next = (A.next ?? 4) - DT;
    if (A.next <= 0) {
      const w = (A.lean = A.lean ? 0 : 1);
      A.next = w ? 4.2 : 3.4;
      if (w) A.dir = (S.rnd() < 0.5 ? -1 : 1) * (Math.PI / 2 + (S.rnd() - 0.5) * 0.5);
      S.emit('lean', { on: w, a: A.dir });
      A.wait = 0.8;
    }
    A.wait = Math.max(0, (A.wait || 0) - DT);
    A.pull = (A.pull || 0) + clamp((A.lean && !A.wait ? 1 : 0) - (A.pull || 0), -DT * 2, DT * 1.6);
    const v = 1.9 * A.pull;
    if (v > 0.01) drift(S, Math.sin(A.dir) * v, Math.cos(A.dir) * v);
  }
  if (A.wind) {
    A.next = (A.next ?? 5) - DT;
    if (A.next <= 0) {
      if (!A.lean) A.dir = S.rnd() < 0.5 ? Math.PI / 2 : -Math.PI / 2;
      A.lean = A.lean ? 0 : 1;
      A.next = A.lean ? 2.6 : 5 + S.rnd() * 2;
      A.wait = 0.7;
      S.emit('gust', { on: A.lean, a: A.dir });
    }
    A.wait = Math.max(0, (A.wait || 0) - DT);
    A.pull = (A.pull || 0) + clamp((A.lean && !A.wait ? 1 : 0) - (A.pull || 0), -DT * 3, DT * 3);
    if (A.pull > 0.01) drift(S, Math.sin(A.dir) * 3.1 * A.pull, 0, 1);
  }
  // tied up like a boat
  const m = S.anchor;
  if (m) {
    m.t += DT;
    if (m.t > 6 || m.hp <= 0 || p.st === 'dead') {
      S.anchor = null;
      S.emit('loosed', { x: m.x, z: m.z, cut: m.hp <= 0 });
    } else {
      const d = hyp(p.x - m.x, p.z - m.z);
      m.d = d;
      if (d > m.r) {
        p.x = m.x + ((p.x - m.x) * m.r) / d;
        p.z = m.z + ((p.z - m.z) * m.r) / d;
      }
    }
  }
}
// everything that is not holding on goes with it, and so does anything in the air
function drift(S, vx, vz, air) {
  const p = S.p;
  if (p.st !== 'dead' && !p.rooted && p.st !== 'dash') {
    const k = p.st === 'guard' ? 0.45 : 1;
    p.x += vx * DT * k;
    p.z += vz * DT * k;
  }
  for (const e of S.enemies)
    if (e.st === 'idle' || e.st === 'stag' || e.st === 'broken') {
      const k = e.d.heavy || e.master ? 0.35 : 0.9;
      e.x += vx * DT * k;
      e.z += vz * DT * k;
    }
  if (air) for (const s of S.shots) s.x += vx * DT * 0.7;
}
// called when everyone has moved: who is standing where there is nothing to stand on?
export function shore(S, L) {
  const A = S.A;
  for (const o of L) {
    const you = o === S.p,
      wade = o.d && o.d.wade;
    if (!you && !o.master && !o.d.heavy && !o.elite && !o.guest && o.st !== 'dead') {
      // knocked clean off. Something out there catches them
      const v = hyp(o.vx, o.vz);
      if (!A.wall && v > 2.6 && off(A, o.x, o.z) > 0.04 && (o.st === 'stag' || o.st === 'broken')) {
        S.emit('splash', { e: o, x: o.x, z: o.z });
        S.emit('feat', { f: 'flung' });
        if (S.goal && S.goal.k === 'soup') S.goal.got = (S.goal.got || 0) + (hyp(o.x, o.z) < 3.6 ? 1 : 0);
        o.x += (o.vx / v) * 0.9;
        o.z += (o.vz / v) * 0.9;
        o.wet = 1;
        o.got = 1;
        S.fell(o, ang(o.vx, o.vz));
        continue;
      }
    }
    if (you && (o.st === 'dash' || o.st === 'reed' || o.st === 'leap')) {
      // you may go over a gap, as long as you do not stop
      const h = A.hole,
        hs = A.holes;
      A.hole = null;
      A.holes = [];
      keep(A, o, false);
      A.hole = h;
      A.holes = hs;
      continue;
    }
    if (o.y > 0.6 || o.off || o.st === 'dead') continue;
    keep(A, o, wade, you ? 0.24 : 9);
  }
}

// ================================================================ people
const facing = (e, x, z) => Math.abs(wrap(ang(x - e.x, z - e.z) - e.a));
export const mate = (S, e) => (e.d.rope && !e.cut && S.enemies.find((o) => o.id === e.mate && !o.cut && o.st !== 'dead')) || null;
// somebody new has arrived
// a master out here: where you both stand, and what whoever you met before them has changed. Part of starting the fight, so that a
// fight written down starts the same way
export const HOMEGROUND = { horse: 'spit', pen: 'ring', house: 'bank' };
const START = { horse: [-7, 0.4, Math.PI / 2, 4.5, 0], pen: [0, 4.7, Math.PI, 0, -4.8] };
export function meet(S, e, B) {
  if (!S.A.id) return;
  const [x, z, a, ex, ez] = START[e.k] || [0, 4.2, S.p.a, e.x, e.z];
  Object.assign(S.p, { x, z, a });
  Object.assign(e, { x: ex, z: ez, a: e.k === 'horse' ? -Math.PI / 2 : 0 });
  if (!B) return;
  if (B.open && e.next) e.next = { ...e.next, range: Math.max(e.next.range, 12) };
  if (B.gift) S.heal(30);
  if (B.kept) e.kept = B.kept.slice();
}
// it has something of yours, and you have just bitten it
export function bitten(S, e) {
  const id = e.kept && e.kept.pop();
  if (!id) return;
  S.p.mut[id] = 1;
  S.emit('given', { e, id });
}
export function born(S, e) {
  if (e.d.rope) {
    const o = S.enemies.find((q) => q !== e && q.d.rope && !q.mate && q.st !== 'dead');
    if (o) {
      e.mate = o.id;
      o.mate = e.id;
      e.lead = 1;
      e.ropeHp = 2;
    }
  }
}
// may this one be used now? (called as well as sim.may)
export function may(S, e, s) {
  if (s.only && s.only !== e.phase) return false;
  if (s.ape) return false;
  if (s.hind) return facing(e, S.p.x, S.p.z) > 1.9;
  if (s.tied) return !!(e.lead && mate(S, e));
  if (s.loose) return !mate(S, e);
  if (s.far) return hyp(S.p.x - e.x, S.p.z - e.z) > s.far;
  const air = S.shots.some((q) => q.rally && q.e === e);
  if (s.during) return air && S.shots.some((q) => q.rally && q.own);
  if (air) return false;
  if (s.steps[0].rally) return hyp(S.p.x - e.x, S.p.z - e.z) > 4.5;
  if (s.steps.some((q) => q.sink) && !S.A.id) return true;
  return true;
}
// how somebody stands about. Returns { to, keep, sp } to be used instead of walking straight at you, or true if they are not walking
export function idle(S, e, to, dist) {
  const d = e.d,
    p = S.mark(e),
    A = S.A;
  if (d.across) {
    // whichever side you are, he is on the other one
    const r = A.hole ? 1.0 : 0.8,
      q = hyp(p.x / A.x, p.z / A.z) || 1,
      tx = (-p.x / q) * 0.82 * r,
      tz = (-p.z / q) * 0.8 * r,
      l = hyp(tx - e.x, tz - e.z);
    if (l > 0.7) {
      const w = way(A, e.x, e.z, tx, tz),
        sp = d.speed * (e.slow > 0 ? 0.45 : 1) * clamp(l / 2, 0.4, 1);
      e.x += Math.sin(w) * sp * DT;
      e.z += Math.cos(w) * sp * DT;
      e.mv = sp;
    } else e.mv = 0;
    return true;
  }
  if (e.mid) {
    // in the middle of it all, turning
    e.x *= 0.97;
    e.z *= 0.97;
    e.mv = 0;
    return true;
  }
  const o = mate(S, e);
  if (o) {
    // one each side of you, so that the rope is where you are
    const b = e.lead ? ang(e.x - o.x, e.z - o.z) : ang(o.x - e.x, o.z - e.z),
      s = e.lead ? 1 : -1,
      tx = p.x + Math.sin(b) * 2.9 * s,
      tz = p.z + Math.cos(b) * 2.9 * s,
      l = hyp(tx - e.x, tz - e.z);
    if (l > 0.4) {
      const w = way(A, e.x, e.z, tx, tz);
      e.x += Math.sin(w) * d.speed * DT * clamp(l, 0.3, 1);
      e.z += Math.cos(w) * d.speed * DT * clamp(l, 0.3, 1);
      e.mv = d.speed;
    } else e.mv = 0;
    return true;
  }
  if (d.shut) {
    // holding its breath, and then not
    e.air = (e.air ?? 1) - DT;
    if (e.held) {
      if (e.air <= 0) {
        e.held = 0;
        e.air = 1.9;
        S.emit('gasp', { e });
      }
      e.cool = Math.max(e.cool, 0.2);
      e.mv = 0;
      return true;
    }
    if (dist < 3.3 && e.air <= 0 && !e.gasped) {
      e.held = 1;
      e.air = 1.5;
      S.emit('shut', { e });
      return true;
    }
  }
  if (d.ape) {
    // it stands how you stand, and goes how you go
    const g = hyp(p.vx, p.vz) > 1;
    e.mv = g ? 3 : 0;
    if (g) {
      e.x -= p.vx * DT * 0.72;
      e.z += p.vz * DT * 0.72;
    }
    if (dist > 7) return null;
    const n = e.todo && e.todo.find((q) => q.at <= S.gt);
    if (n) {
      e.todo = e.todo.filter((q) => q !== n);
      if (n.k === 'guard') {
        e.poised = 0.7;
        S.emit('aped', { e, k: 'guard' });
      } else {
        const s = d.strings.find((q) => q.ape === n.k);
        if (s) S.begin(e, s);
      }
    }
    return true;
  }
  return null;
}
// what Ditto has seen you do
export function seen(S, k) {
  for (const e of S.enemies)
    if (e.d.ape && e.st === 'idle' && e.spawnT <= 0) {
      e.todo = (e.todo || []).filter((q) => q.at > S.gt - 0.3).slice(-1);
      e.todo.push({ k, at: S.gt + 0.42 });
    }
}
// is this cut going to do anything? Returns [damage, stance] multipliers, or null for the whole of it
export function guarded(S, e, a, how) {
  const d = e.d;
  if (how === 'ink') return null;
  if (d.front && !e.blown && (e.st === 'idle' || e.st === 'pre')) {
    // from where the blow comes
    if (Math.abs(wrap(a + Math.PI - e.a)) < 1.25) return [0.08, how === 'heavy' || how === 'tech' ? 0.7 : 0.35];
  }
  if (d.shut && e.held) return [0.06, 0.25];
  if (d.ape && e.poised > 0) return [0.2, 0.3];
  return null;
}
export function parried(S, e, s) {
  // the umbrella goes inside out
  if (e.d.front) {
    e.blown = 4;
    S.emit('blown', { e });
  }
  if (s && s.gallop) S.emit('gallop', { e, n: (e.metN = (e.metN || 0) + 1) });
  if (s && s.taut) {
    const o = mate(S, e);
    if (o) {
      snap(S, e, o, true);
    }
  }
  if (s && s.shove) {
    // back where it came from, and everybody with it
    S.emit('backfire', { e });
    for (const o of S.enemies)
      if (S.alive(o) && !o.master && hyp(o.x - S.p.x, o.z - S.p.z) < 7) {
        const w = ang(o.x - S.p.x, o.z - S.p.z);
        if (Math.abs(wrap(w - ang(e.x - S.p.x, e.z - S.p.z))) > 1.1) continue;
        const v = o === e ? 7 : 17;
        Object.assign(o, { st: 'stag', stagT: 1.1, t: 0, atk: null, y: 0, vx: Math.sin(w) * v, vz: Math.cos(w) * v });
      }
  }
}
// the rope goes, and both of them sit down
export function snap(S, e, o, hard) {
  e.cut = o.cut = 1;
  S.emit('snapped', { e, o });
  for (const q of [e, o]) {
    if (!S.alive(q)) continue;
    const w = ang(q.x - S.p.x, q.z - S.p.z);
    Object.assign(q, { st: 'stag', stagT: hard ? 1.9 : 1.4, t: 0, atk: null, y: 0, vx: Math.sin(w) * 8, vz: Math.cos(w) * 8 });
    q.post += q.postMax * 0.4;
    if (q.post >= q.postMax) S.brk(q);
  }
}
// your blade, passing through things that are not people
export function cutThings(S, c, R) {
  const p = S.p,
    m = S.anchor;
  if (p.did && p.did.things) return;
  let hit = 0;
  if (m) {
    // anywhere along the chain
    const d = hyp(m.x - p.x, m.z - p.z),
      w = ang(m.x - p.x, m.z - p.z);
    if (d < 1.2 || Math.abs(wrap(w - p.a)) < c.a / 2 + 0.25) {
      m.hp -= c.heavy ? 2 : 1;
      hit = 1;
      S.stop = Math.max(S.stop, 0.05);
      S.emit('clank', { x: p.x + Math.sin(w) * Math.min(d, 1.4), z: p.z + Math.cos(w) * Math.min(d, 1.4) });
    }
  }
  for (const e of S.enemies)
    if (e.lead && !hit) {
      const o = mate(S, e);
      if (!o) continue;
      const l = hyp(o.x - e.x, o.z - e.z),
        s = { x: e.x, z: e.z, a0: ang(o.x - e.x, o.z - e.z), len: l },
        f = clamp((p.x + Math.sin(p.a) - e.x) * Math.sin(s.a0) + (p.z + Math.cos(p.a) - e.z) * Math.cos(s.a0), 0, l),
        qx = e.x + Math.sin(s.a0) * f,
        qz = e.z + Math.cos(s.a0) * f,
        d = hyp(qx - p.x, qz - p.z);
      if (l > 1.6 && d < R && (d < 0.7 || Math.abs(wrap(ang(qx - p.x, qz - p.z) - p.a)) < c.a / 2)) {
        hit = 1;
        e.ropeHp -= c.heavy ? 2 : 1;
        S.stop = Math.max(S.stop, 0.05);
        if (e.ropeHp <= 0) snap(S, e, o);
        else S.emit('fray', { x: qx, z: qz });
      }
    }
  if (hit && p.did) p.did.things = 1;
}

// ---- the wind-up
export function pre(S, e, s, dist, to) {
  if (s.gallop) {
    // she comes from a long way off, and glints when it is too late to have a conversation about it
    const A = S.A,
      p = S.mark(e),
      w = way(A, e.x, e.z, p.x, p.z),
      v = s.gallop * clamp(e.t / 0.35, 0.15, 1);
    if (e.t < 0.18) return dist < 5 ? back(S, e, to) : true;
    if (dist < 5 && !e.run) return back(S, e, to);
    e.run = 1;
    e.a = w;
    e.x += Math.sin(w) * v * DT;
    e.z += Math.cos(w) * v * DT;
    keep(A, e, e.d.wade);
    e.mv = v;
    if (dist < 5.4 + e.r && Math.abs(wrap(w - to)) < 0.5) return false;
    return e.t < s.pre;
  }
  if (s.rally && e.d.across) return null;
  return null;
}
// not enough room to run at anybody. She backs off first
function back(S, e, to) {
  const A = S.A,
    room = off(A, e.x - Math.sin(to) * 1.2, e.z - Math.cos(to) * 1.2) < 0;
  if (e.t > 1.5 || !room) {
    if (e.t > 0.45) return false;
    return true;
  }
  e.x -= Math.sin(to) * 7 * DT;
  e.z -= Math.cos(to) * 7 * DT;
  e.mv = -5;
  return true;
}
// the moment of the glint: anything about where it is going to land that sim.js would not know
export function lock(S, e, A, s, w) {
  const G = S.glint,
    L = S.A,
    p = S.mark(e);
  e.run = 0;
  if (s.hind) e.a = w + Math.PI; // she does not turn round to do it
  if (s.taut) {
    const o = mate(S, e);
    if (o && A.shape) {
      A.shape.a0 = ang(o.x - e.x, o.z - e.z);
      A.shape.len = Math.max(1, hyp(o.x - e.x, o.z - e.z));
    }
  }
  if (s.across && A.shape) {
    const q = hyp(p.x / L.x, p.z / L.z) || 1,
      at = spot(L, (-p.x / q) * 0.8, (-p.z / q) * 0.78);
    A.shape.x = at.x;
    A.shape.z = at.z;
    A.move = { x0: e.x, z0: e.z, x1: at.x, z1: at.z, t0: 0, leap: 1 };
  } else if (A.move && A.move.leap && L.id) {
    const at = spot(L, A.move.x1, A.move.z1, e.d.wade);
    A.move.x1 = at.x;
    A.move.z1 = at.z;
    if (A.shape) Object.assign(A.shape, at);
  }
  if (s.under && A.shape && L.id) Object.assign(A.shape, spot(L, A.shape.x, A.shape.z));
  if (s.march) {
    const m = s.march;
    for (let i = 0; i < m.n; i++) {
      const r = m.at + i * m.gap,
        q = { ...s.shape, x: e.x + Math.sin(w) * r, z: e.z + Math.cos(w) * r, a0: w };
      if (!i) A.shape = q;
      else S.after.push({ shape: q, t: 0, T: G + i * m.dt, dmg: s.dmg * e.dmgK, red: !!s.red, e, twin: 1, hop: 1 });
    }
  }
  if (s.surf) {
    // from her end of the road to the other one
    const m = s.surf,
      dir = p.x > e.x ? 1 : -1,
      x0 = clamp(e.x + dir * 2.2, -L.x + 1, L.x - 1);
    for (let i = 0; i < m.n; i++) {
      const x = x0 + dir * i * m.gap;
      if (Math.abs(x) > L.x) break;
      const q = { t: 'line', len: L.z * 2 + 1, w: s.shape.w, x, z: -L.z - 0.5, a0: 0 };
      if (!i) A.shape = q;
      else S.after.push({ shape: q, t: 0, T: G + i * m.dt, dmg: s.dmg * e.dmgK, red: true, e, twin: 1, surf: 1 });
    }
  }
  if (s.charge && A.ch && L.id) {
    const at = spot(L, A.ch.x1, A.ch.z1, e.d.wade);
    A.ch.x1 = at.x;
    A.ch.z1 = at.z;
  }
}
// and the moment it lands
export function fire(S, e, s, A) {
  const p = S.p,
    L = S.A;
  if (s.rally) {
    const w = ang(p.x - e.x, p.z - e.z);
    S.shots.push({
      x: e.x + Math.sin(w) * 1.1,
      z: e.z + Math.cos(w) * 1.1,
      a: w,
      v: s.rally.v,
      dmg: s.dmg * e.dmgK,
      own: 0,
      e,
      t: 0,
      r: 0.42,
      rally: { n: s.rally.n, i: 0 },
    });
    S.emit('posted', { e });
  }
  if (s.sink && L.id && A.shape) {
    const x = A.shape.x,
      z = A.shape.z,
      wet = L.holes.find((h) => h.on && hyp(h.x - x, h.z - z) < h.r + s.shape.r * 0.72);
    if (wet && e.d.wade && e.k === 'house') {
      // there was nothing there to tread on. That was you, that was
      e.trod = (e.trod || 0) + 1;
      S.emit('trod', { e, x, z, n: e.trod });
      wet.T = Math.max(wet.T, wet.t + 2);
      e.post += e.postMax * 0.42;
      e.postT = 2.4;
      if (e.post >= e.postMax) S.brk(e);
      else
        Object.assign(e, {
          atk: { str: { steps: [{ rec: 1.7 }] }, i: 0, s: { rec: 1.7, dmg: 0 }, shape: null },
          st: 'rec',
          t: 0,
          stuck: 1.7,
        });
      return true;
    }
    if (L.holes.length > 3) L.holes.shift();
    const h = { x, z, r: s.shape.r * 0.94, t: 0, T: s.sink, on: 0 };
    L.holes.push(h);
    S.emit('sank', { x, z, r: h.r });
    h.on = 1;
  }
  if (s.tide && L.id) {
    L.tide = s.tide;
    S.emit('flow', { e });
  }
  return false;
}
// it hit you
export function landed(S, e, s) {
  const p = S.p;
  if (s.shove && p.st === 'hurt') {
    const w = ang(p.x - e.x, p.z - e.z);
    p.vx = Math.sin(w) * s.shove;
    p.vz = Math.cos(w) * s.shove;
    S.emit('blownoff', { a: w });
  }
  if (s.moor && !S.anchor) {
    S.anchor = { x: e.atk ? e.atk.shape.x : p.x, z: e.atk ? e.atk.shape.z : p.z, t: 0, r: 2.9, hp: 2, d: 0 };
    S.emit('moored', { x: S.anchor.x, z: S.anchor.z });
  }
}
// ---- letters
// you have answered one. good: with a parry
export function answer(S, s) {
  const e = s.e;
  s.own = 1;
  s.seen = 0;
  s.t = 0;
  s.rally.i++;
  s.v = Math.min(19, s.v * 1.16);
  s.a = S.alive(e) ? ang(e.x - s.x, e.z - s.z) : s.a + Math.PI;
  s.dead = 0;
  S.emit('volley', { n: s.rally.i, x: s.x, z: s.z });
}
// a letter in the air. Returns true if it has been dealt with
export function letter(S, s) {
  const e = s.e;
  if (!s.own) return false;
  if (!S.enemies.includes(e) || e.st === 'dead' || e.st === 'kneel') {
    s.dead = 1;
    return true;
  }
  s.a = ang(e.x - s.x, e.z - s.z);
  if (hyp(e.x - s.x, e.z - s.z) > e.r + s.r + 0.2) return true;
  const able = ['idle', 'pre', 'rec', 'glint', 'act'].includes(e.st);
  if (able && s.rally.i <= s.rally.n) {
    // he can do this all day
    s.own = 0;
    s.seen = 0;
    s.t = 0;
    s.v = Math.min(19, s.v * 1.1);
    s.a = ang(S.p.x - s.x, S.p.z - s.z);
    e.swat = 0.3;
    S.emit('volley', { n: s.rally.i, x: s.x, z: s.z, e });
    return true;
  }
  s.dead = 1;
  const n = s.rally.i;
  const post = e.postMax * Math.min(0.8, 0.26 + 0.13 * n);
  S.hurt(e, (24 + 16 * n) * S.dmgK(), 1, s.a, 'shot');
  if (!S.alive(e) || e.st === 'broken' || e.st === 'roar') return (S.emit('delivered', { e, n }), true);
  e.post += post;
  e.postT = 2;
  if (e.post >= e.postMax) S.brk(e);
  else (Object.assign(e, { atk: null, st: 'rec', t: 0, y: 0 }), (e.cool = 0.8));
  return true;
}
// everybody, once a step, before anything else about them
export function tick(S, e) {
  if (e.blown > 0) e.blown -= DT;
  if (e.poised > 0) e.poised -= DT;
  if (e.swat > 0) e.swat -= DT;
  if (e.stuck > 0) e.stuck -= DT;
}
// the end of the road: the ground changes with the lesson
export function phase(S, e) {
  if (e.k !== 'rest' || !S.A.id) return;
  const A = land(e.phase === 2 ? 'open2' : 'open3');
  A.was = S.A;
  S.A = A;
  S.anchor = null;
  e.mid = e.phase === 2;
  S.emit('land', { id: A.id });
}
