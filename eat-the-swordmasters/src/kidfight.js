// The student in a fight. sim.js calls in at six places, and only if there is one (sim.kid): place, step, saw, notice, landed, saved.
// Three promises. It is never in the way: nothing bumps into it, it stands to one side, and it gets off marks that are not for it.
// It never takes a good blow: it cannot kill and it cannot break a stance. And it only ever does a share of what you do: every cut
// of yours fills it up a little, and that is all it has to spend, so it is worth about as much to everybody and nothing to nobody.
import { ARENA, DT } from './sim.js';
import { Exact as Math } from './exact.js';
const hyp = Math.hypot,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  ang = (dx, dz) => Math.atan2(dx, dz),
  wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// how much of your harm it can do again, by age
const SHARE = [0.24, 0.27, 0.3, 0.325];
// m: harm, p: stance, gap: seconds between goes, v: how fast it runs, reach: how close it has to be, cheek: how often they go for it
const WAY = {
  answer: { m: 0.85, p: 1.7, gap: 2.3, v: 6.2, reach: 1.5, cheek: 0.15 },
  slip: { m: 1.05, p: 0.8, gap: 2.0, v: 8.2, reach: 1.4, cheek: 0.13 },
  quick: { m: 1.05, p: 0.8, gap: 1.35, v: 7.4, reach: 1.45, cheek: 0.19 },
  trick: { m: 1.0, p: 0.9, gap: 2.2, v: 6.2, reach: 5.2, cheek: 0.1 },
  hungry: { m: 1.05, p: 1.0, gap: 2.1, v: 6.8, reach: 1.3, cheek: 0.17 },
  gentle: { m: 0.95, p: 1.2, gap: 2.4, v: 6.0, reach: 1.5, cheek: 0.1 },
};
const THROWN = { slip: 1, trick: 1, hungry: 1 };
// q: party() from kid.js. run: run.kid, where what happens to it is written down
const still = () => ({ vx: 0, vz: 0, st: 'idle', t: 0, y: 0, inv: 0, cool: 1.5, dmg: 0, post: 0, falls: 0, who: null, last: null, plan: null, now: 0, hit: 0, shy: 0, slow: 0, fed: 0, home: 0 }); // prettier-ignore
export function make(q, run = {}) {
  return {
    q,
    run,
    x: 0,
    z: 0,
    a: 0,
    r: 0.35,
    first: run.f || (run.f = {}),
    side: 1,
    tie: 0.35,
    keep: 0,
    ...still(),
    toJSON: plain,
  };
}
// What it brings into a room, as plain data. A fight written down (replay.js) can keep sim.kid like anything else: this is what gets
// kept, and place() makes a student of it again
function plain() {
  return { q: { ...this.q, hab: this.q.hab.slice() }, tie: this.tie, side: this.side, keep: this.keep };
}
export function place(S) {
  if (!S.kid.toJSON) S.kid = Object.assign(make(S.kid.q), S.kid);
  const k = S.kid,
    p = S.p;
  Object.assign(k, still(), { x: p.x - 1.9, z: p.z + 0.5, a: p.a });
}
export const up = (k) => k.st !== 'down' && k.st !== 'out' && k.st !== 'thrown';
const tell = (S, k, d) => S.emit('kid', { w: k, x: S.kid.x, z: S.kid.z, ...d });
// something it had never done before today
function first(S, k) {
  const q = S.kid;
  if (q.first[k]) return false;
  q.first[k] = 1;
  if (k !== 'now' && k !== 'throw' && k !== 'mk') q.run.first = 1;
  tell(S, 'first', { id: k });
  return true;
}
// it went right, so it will go right a little more often, starting now
function better(k, what, odds) {
  k.run['n_' + what] = (k.run['n_' + what] || 0) + 1;
  k.q[odds] = Math.min(0.9, k.q[odds] + 0.012);
}
const go = (k, st) => ((k.st = st), (k.t = 0));

// you hurt somebody. It was watching
export function saw(S, e, dmg, post) {
  const k = S.kid,
    s = SHARE[k.q.age],
    w = WAY[k.q.style];
  if (k.doing) return;
  k.dmg = Math.min(k.dmg + dmg * s * w.m, e.max * 0.3);
  k.post = Math.min(k.post + post * s * w.p, e.postMax * 0.4);
  k.last = e;
  if (k.q.both && up(k)) k.tie = Math.min(1, k.tie + dmg * 0.0003 * k.q.tie);
  if (k.st === 'now' && k.who === e) k.hit = 1; // yours has landed: it goes on the next beat
}
// what it does to somebody. It leaves the end of it to you
function nick(S, e, d, p, how) {
  const k = S.kid;
  if (!S.alive(e) || S.nurseOf(e)) return;
  const was = e.hp;
  e.hp = Math.max(Math.min(e.hp, Math.max(1, e.max * 0.02)), e.hp - d);
  if (e.st !== 'broken') e.post = Math.max(e.post, Math.min(e.postMax * 0.94, e.post + p));
  e.flash = 0.08;
  e.postT = Math.max(e.postT, 0.8);
  tell(S, how || 'hit', { e, dmg: Math.round(was - e.hp), a: ang(e.x - k.x, e.z - k.z), x: e.x, z: e.z });
  first(S, 'hit');
}
// somebody has begun something. Sometimes it is for the small one
export function notice(S, e, str) {
  const k = S.kid;
  if (e.mk || !up(k) || k.st === 'now' || S.goal || k.home) return;
  if (S.enemies.some((o) => o !== e && o.mk === k)) return;
  if (e.d.vain || e.second || str.steps.some((s) => !s.shape || s.up || s.under || s.suck || s.both || s.fan || s.pull || s.zones || s.leap > 1 || s.echo || s.dust || s.light)) return; // prettier-ignore
  const d = hyp(k.x - e.x, k.z - e.z);
  if (d > str.range + 0.6) return;
  if (S.rnd() > WAY[k.q.style].cheek * (e.master ? 0.45 : 1) * (d < 2.4 ? 1.4 : 0.9)) return;
  e.mk = k;
  e.mkK = 1;
  k.plan = null;
  first(S, 'mk');
}
// a blow has landed where it said it would. Is the student under it?
export function landed(S, e, s) {
  const k = S.kid;
  if (e.mk !== k || !e.atk || !e.atk.shape || k.inv > 0 || !up(k)) return;
  if (!S.inShape(e.atk.shape, k.x, k.z, k.r)) {
    if (k.plan === 'slip') {
      better(k, 'slip', 'dodge');
      tell(S, 'slip', { e });
      first(S, 'slip');
      k.tie = Math.min(1, k.tie + 0.03);
    }
    return;
  }
  const a = ang(e.x - k.x, e.z - k.z);
  k.a = a;
  if (k.plan === 'parry' && !s.red) {
    go(k, 'parry');
    k.inv = 0.5;
    if (e.st !== 'broken') e.post = Math.max(e.post, Math.min(e.postMax * 0.94, e.post + 6 + s.dmg * 0.3));
    better(k, 'parry', 'parry');
    tell(S, 'parry', { e, a });
    first(S, 'parry');
    return;
  }
  knock(S, a);
}
function knock(S, a) {
  const k = S.kid;
  k.falls++;
  k.run.fell = (k.run.fell || 0) + 1;
  k.vx = -Math.sin(a) * 8;
  k.vz = -Math.cos(a) * 8;
  k.inv = 1;
  go(k, k.falls > 2 ? 'out' : 'down');
  tell(S, k.st, { a });
  first(S, 'down');
}
// you answered a blow that was meant for it
export function saved(S, e) {
  const k = S.kid;
  if (e.mk !== k) return;
  k.run.saved = (k.run.saved || 0) + 1;
  k.tie = Math.min(1, k.tie + 0.3);
  k.dmg += Math.min(e.max * 0.04, 10);
  k.cool = Math.min(k.cool, 0.25);
  tell(S, 'saved', { e });
}

// ---- both of you. It gets ready, it shouts, and for a few seconds it is waiting for you
function ready(S, e) {
  const k = S.kid;
  k.how = THROWN[k.q.style] ? 'throw' : 'now';
  k.who = e;
  k.now = 4.2;
  k.hit = 0;
  k.side = Math.abs(e.x + 2) > ARENA.x * 0.8 ? -Math.sign(e.x) : k.side;
  go(k, 'now');
  tell(S, k.how, { e });
  first(S, k.how);
}
function spend(S) {
  const k = S.kid;
  k.tie = 0;
  k.run.both = (k.run.both || 0) + 1;
  k.cool = 1.6;
}
const big = (e) => (e.master ? Math.min(46, e.max * 0.05) : e.elite ? e.max * 0.14 : e.max * 0.5);
function together(S, e) {
  const k = S.kid;
  if (k.how !== 'now') return;
  spend(S);
  const a = ang(e.x - k.x, e.z - k.z);
  k.x = e.x + Math.sin(a) * (e.r + 1.5);
  k.z = e.z + Math.cos(a) * (e.r + 1.5);
  k.a = a;
  k.inv = 0.8;
  go(k, 'through');
  k.doing = 1;
  tell(S, 'both', { e, a });
  first(S, 'both');
  S.hurt(e, big(e), e.postMax * (e.master ? 0.2 : 0.55), a, 'heavy');
  k.doing = 0;
}
function thrown(S) {
  const k = S.kid,
    p = S.p;
  spend(S);
  const e = k.who && S.alive(k.who) ? k.who : S.target(12);
  k.a = e ? ang(e.x - k.x, e.z - k.z) : p.da;
  k.hits = new Set();
  k.inv = 1.4;
  go(k, 'thrown');
  tell(S, 'thrown', { a: k.a });
  first(S, 'both');
}

// ---- where to stand. Never on a mark that is not for it, never between you and what you are looking at
function marks(S, x, z, r) {
  for (const e of S.enemies)
    if (e.atk && e.atk.shape && (e.st === 'glint' || (e.st === 'act' && e.t < 0.05)) && S.inShape(e.atk.shape, x, z, r))
      return e.atk.shape;
  for (const q of S.after) if (S.inShape(q.shape, x, z, r)) return q.shape;
  for (const q of S.zones) if (hyp(q.x - x, q.z - z) < q.r + r) return { t: 'disc', x: q.x, z: q.z, r: q.r };
  return null;
}
function outOf(k, s) {
  if (s.t !== 'line') return ang(k.x - s.x, k.z - s.z || 0.01);
  const l = (k.x - s.x) * Math.cos(s.a0) - (k.z - s.z) * Math.sin(s.a0);
  return s.a0 + (l >= 0 ? Math.PI / 2 : -Math.PI / 2);
}
function walk(k, tx, tz, v, near = 0.15) {
  const dx = tx - k.x,
    dz = tz - k.z,
    d = hyp(dx, dz);
  if (d < near) {
    k.vx *= 0.75;
    k.vz *= 0.75;
    return d;
  }
  const s = Math.min(v, d * 5);
  k.vx += ((dx / d) * s - k.vx) * 0.22;
  k.vz += ((dz / d) * s - k.vz) * 0.22;
  return d;
}
export function step(S) {
  const k = S.kid,
    p = S.p,
    q = k.q,
    w = WAY[q.style];
  k.t += DT;
  k.inv = Math.max(0, (k.inv || 0) - DT);
  k.cool -= DT;
  for (const e of S.enemies) if (e.mkK && e.mk === k && (!e.atk || !up(k))) e.mk = e.mkK = null;
  const foes = S.enemies.filter((e) => S.alive(e)),
    aim = S.enemies.find((e) => e.mk === k && e.atk && (e.st === 'pre' || e.st === 'glint' || e.st === 'act'));
  k.y = 0;
  if (k.st === 'thrown') {
    // straight at them, over the heads of anybody who was not expecting it
    k.x += Math.sin(k.a) * 21 * DT;
    k.z += Math.cos(k.a) * 21 * DT;
    k.y = 0.9 + Math.sin(clamp(k.t / 0.42, 0, 1) * Math.PI) * 0.9;
    k.doing = 1;
    for (const e of foes)
      if (!k.hits.has(e) && hyp(e.x - k.x, e.z - k.z) < e.r + 1.0) {
        k.hits.add(e);
        S.hurt(e, big(e) * (k.hits.size > 1 ? 0.6 : 1), e.postMax * (e.master ? 0.2 : 0.55), k.a, 'tech');
      }
    k.doing = 0;
    if (k.t > 0.42 || hyp(k.x / ARENA.x, k.z / ARENA.z) > 0.97) {
      go(k, 'land');
      k.vx = k.vz = 0;
    }
  } else if (k.st === 'down') {
    if (k.t > 3.6 - 0.35 * q.age - 0.25 * Math.min(2, q.heart) - (q.hab.includes('fall') ? 0.8 : 0)) {
      go(k, 'up');
      k.inv = 0.9;
      tell(S, 'up');
    }
  } else if (k.st === 'out') {
    // enough for one room. It goes and sits where it can see
    if (k.t > 1.6) {
      const e = foes[0],
        s = e && e.x > 0 ? -1 : 1;
      walk(k, s * ARENA.x * 0.83, -1.6, 3.2, 0.4);
    }
  } else if (k.st === 'now') {
    const e = k.who,
      hit = k.hit;
    k.hit = 0;
    k.now -= DT;
    if (hit && k.how === 'now' && e && S.alive(e) && e.st !== 'broken') together(S, e);
    else if (k.now <= 0 || !e || !S.alive(e) || e.st === 'broken') {
      // it waited. It will ask again
      go(k, 'idle');
      k.tie = 0.62;
    } else if (k.how === 'throw') {
      // beside you, on the far side from the camera, all its legs tucked in
      k.a = ang(e.x - k.x, e.z - k.z);
      const a = ang(e.x - p.x, e.z - p.z);
      walk(k, p.x + Math.sin(a) * 1.9 + Math.cos(a) * 0.9 * k.side, p.z + Math.cos(a) * 1.9 - Math.sin(a) * 0.9 * k.side, 5, 0.3);
      if (p.st === 'dash' && p.t > 0.02 && hyp(p.x - k.x, p.z - k.z) < 1.35) thrown(S);
    } else {
      const a = ang(p.x - e.x, p.z - e.z) + 2.2 * k.side;
      k.a = ang(e.x - k.x, e.z - k.z);
      walk(k, e.x + Math.sin(a) * (e.r + 1.7), e.z + Math.cos(a) * (e.r + 1.7), 8, 0.3);
    }
  } else if (aim) {
    // they are coming for it. By the time the glint shows it has decided what sort of day this is
    k.a += clamp(wrap(ang(aim.x - k.x, aim.z - k.z) - k.a), -0.2, 0.2);
    k.vx *= 0.8;
    k.vz *= 0.8;
    if (aim.st === 'glint') {
      if (!k.plan) {
        const r = S.rnd(),
          red = aim.atk.s.red,
          pa = red ? 0 : q.parry;
        k.plan = r < pa ? 'parry' : r < pa + (1 - pa) * q.dodge ? 'slip' : 'stand';
        go(k, k.plan === 'parry' ? 'brace' : k.plan === 'slip' ? 'crouch' : 'freeze');
      }
      if (k.plan === 'slip' && aim.t > S.glint * 0.42) {
        const s = aim.atk.shape,
          a = s ? outOf(k, s) : k.a + 1.6;
        k.vx = Math.sin(a) * 15;
        k.vz = Math.cos(a) * 15;
        if (k.st !== 'hop') go(k, 'hop');
      }
    } else if (aim.st === 'pre') k.plan = null;
  } else if (k.st === 'wind') {
    const e = k.who;
    if (!e || !S.alive(e)) go(k, 'idle');
    else {
      k.a = ang(e.x - k.x, e.z - k.z);
      k.vx *= 0.7;
      k.vz *= 0.7;
      if (k.t > (q.style === 'quick' ? 0.16 : 0.26)) {
        go(k, 'cut');
        strike(S, e);
      }
    }
  } else if (k.st === 'cut' || k.st === 'parry' || k.st === 'land' || k.st === 'through' || k.st === 'up') {
    k.vx *= 0.8;
    k.vz *= 0.8;
    if (k.t > 0.4) go(k, 'idle');
  } else {
    if (k.st !== 'idle') go(k, 'idle');
    k.plan = null;
    const m = marks(S, k.x, k.z, k.r + 0.25);
    if (m) {
      const a = outOf(k, m);
      k.vx += (Math.sin(a) * 9 - k.vx) * 0.35;
      k.vz += (Math.cos(a) * 9 - k.vz) * 0.35;
      k.a += clamp(wrap(a - k.a), -0.2, 0.2);
      if (!k.shy) ((k.shy = 0.5), tell(S, 'shy'));
    } else follow(S, k, p, q, w, foes);
  }
  k.shy = Math.max(0, (k.shy || 0) - DT);
  if (k.st !== 'thrown') {
    k.x += k.vx * DT;
    k.z += k.vz * DT;
    if (k.st === 'down' || k.st === 'out') {
      k.vx *= 0.9;
      k.vz *= 0.9;
    }
    shove(S, k, p);
  }
  const o = hyp(k.x / ARENA.x, k.z / ARENA.z);
  if (o > 0.97) ((k.x *= 0.97 / o), (k.z *= 0.97 / o));
}
// people are solid to it. It is not solid to them
function shove(S, k, p) {
  // and never in front of you, from where the camera is
  const sx = k.x - p.x,
    sz = k.z - p.z;
  if (k.st !== 'now' && sz > 0 && sz < 2.1 && Math.abs(sx) < 1.35) k.x += (sx >= 0 ? 1 : -1) * 5.5 * DT;
  for (const o of [p, ...S.enemies]) {
    if (o.st === 'dead' || o.y > 0.6 || o.off) continue;
    const dx = k.x - o.x,
      dz = k.z - o.z,
      d = hyp(dx, dz) || 0.01,
      m = (o === p ? 1.1 + 0.08 * k.q.age : o.r + 0.35) - d;
    if (m > 0) ((k.x += (dx / d) * m * 0.5), (k.z += (dz / d) * m * 0.5));
  }
}
function follow(S, k, p, q, w, foes) {
  const near = S.target(12),
    e = k.last && S.alive(k.last) ? k.last : near;
  if (!foes.length || !e) {
    // nobody left to be cross with
    const d = walk(k, p.x - Math.sin(p.a) * 1.4 + Math.cos(p.a) * 1.1, p.z - Math.cos(p.a) * 0.9 - Math.sin(p.a) * 0.6, 5.5, 0.5);
    if (hyp(k.vx, k.vz) > 0.6) k.a += clamp(wrap(ang(k.vx, k.vz) - k.a), -0.2, 0.2);
    else if (d < 1) k.a += clamp(wrap(ang(p.x - k.x, p.z - k.z) - k.a), -0.08, 0.08);
    return;
  }
  if ((S.state === 'fight' || k.drill) && k.tie >= 1 && e.st !== 'broken' && !e.atk && e.hp > e.max * 0.25 && k.cool < 0.6)
    return ready(S, e);
  const a = ang(p.x - e.x, p.z - e.z),
    want = k.dmg > (e.master ? 5 : Math.max(2.5, e.max * 0.035)) && e.st !== 'broken',
    d = hyp(k.x - e.x, k.z - e.z);
  k.a += clamp(wrap(ang(e.x - k.x, e.z - k.z) - k.a), -0.16, 0.16);
  if (want && k.cool < 0.7) {
    // round the side of them, whichever side you are not on
    if (Math.abs(wrap(ang(k.x - e.x, k.z - e.z) - a)) < 0.5) k.side *= S.rnd() < 0.02 ? -1 : 1;
    const o = q.style === 'slip' ? 2.6 : q.style === 'trick' ? 1.2 : 1.75,
      b = a + o * k.side,
      R = e.r + w.reach * 0.92;
    walk(k, e.x + Math.sin(b) * R, e.z + Math.cos(b) * R, w.v, 0.2);
    if (k.cool <= 0 && d < e.r + w.reach + 0.25) {
      k.who = e;
      go(k, 'wind');
      tell(S, 'wind', { e });
    }
    return;
  }
  // otherwise near you, on whichever side there is less going on
  const s = (k.keep = Math.abs(p.x) > 7 ? -Math.sign(p.x) : k.keep || k.side),
    bx = p.x - Math.sin(ang(e.x - p.x, e.z - p.z)) * 1.2 + Math.cos(a) * 2 * s,
    bz = p.z - Math.cos(ang(e.x - p.x, e.z - p.z)) * 1.2 - Math.sin(a) * 2 * s;
  walk(k, bx, Math.min(bz, p.z + 1.2), w.v * 0.8, 0.5);
}
function strike(S, e) {
  const k = S.kid,
    q = k.q,
    p = S.p,
    d = k.dmg,
    s = k.post;
  k.dmg = k.post = 0;
  k.cool = WAY[q.style].gap * (0.85 + S.rnd() * 0.4) * (q.hab.includes('fast') ? 0.8 : q.hab.includes('wait') ? 1.25 : 1);
  nick(S, e, d, s, q.style === 'trick' ? 'toss' : q.style === 'hungry' ? 'bite' : 'hit');
  if (q.style === 'hungry') {
    e.slow = Math.max(e.slow, 0.7);
    if (k.fed < 5 && p.hp < p.max) {
      k.fed++;
      S.heal(1);
    }
  }
}
// you were hurt. The careful sort does something about it
export function guarded(S, e) {
  const k = S.kid;
  if (!e || !S.alive(e) || !up(k) || k.st === 'now' || k.q.style !== 'gentle' || e.master || e.elite || e.d.heavy || (k.wall || 0) > S.gt) return; // prettier-ignore
  k.wall = S.gt + 11;
  Object.assign(e, { st: 'stag', t: 0, stagT: 0.9, atk: null, y: 0, vx: Math.sin(ang(e.x - S.p.x, e.z - S.p.z)) * 7, vz: Math.cos(ang(e.x - S.p.x, e.z - S.p.z)) * 7 }); // prettier-ignore
  const a = ang(e.x - S.p.x, e.z - S.p.z);
  k.x = S.p.x + Math.sin(a) * 1.3;
  k.z = S.p.z + Math.cos(a) * 1.3;
  k.a = a;
  go(k, 'cut');
  tell(S, 'guard', { e, a });
}
