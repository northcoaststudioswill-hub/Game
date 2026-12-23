// What fighting is like above the chair: a floor that turns, a room where things grow, a landing that is still being built; and what
// the people up there do. sim.js calls this at a few named moments and is otherwise the same fight. No DOM, so bots can climb it.
//
// Everything this keeps in a fight is in one object, sim.up, made fresh for every room:
//   pots    on the floor, riding round, waiting to go off         clay    wet patches
//   stems   tall things: solid, and nothing straight gets past     sprays  the whole room at once, except behind a stem
//   beat    seconds until the next tick of a Tock                  path    where you have been for the last second and a half
//   coats   blows somebody else's clothes will take for you        hold    a moment that is not passing, and what was done in it
import { isUpper, UPFOLK } from './upperdata.js';
import { LAND, HOMEGROUND, spot, off, keep } from './roadsim.js';
import { Exact as Math } from './exact.js';
const TAU = Math.PI * 2,
  DT = 1 / 60,
  hyp = Math.hypot,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)),
  ang = (dx, dz) => Math.atan2(dx, dz);
// up: which rule. x and z are half sizes, as everywhere. lo and hi: how much of a long floor is there at the moment
export const PLANK = 2;
Object.assign(LAND, {
  wheel: { kind: 'oval', x: 10.6, z: 7.4, up: 'wheel', turn: 0, w: 0.26 },
  glass: { kind: 'oval', x: 11, z: 7.6, up: 'glass' },
  boards: { kind: 'bar', x: 12, z: 4.7, r: 0.35, up: 'boards', lo: -8, hi: 6, dir: 1, next: 5 },
});
Object.assign(HOMEGROUND, { clay: 'wheel', clock: 'wheel', grower: 'glass', onion: 'glass', joiner: 'boards' });

// ================================================================ starting
export function blank(S) {
  S.up = { on: 0, t: 0, pots: [], clay: [], stems: [], sprays: [], beat: 2.2, path: [], coats: 0, hold: null, spin: null, slips: 0, fourth: 0, seed: 6, more: [] }; // prettier-ignore
  S.p.uLast = null; // the last art you used, for One More
}
// the first step of any fight, however it was started
function begin(S) {
  const U = S.up,
    p = S.p,
    A = S.A;
  U.on = 1;
  U.slips = S.stats.slips;
  // he had got a little further on than anybody else
  if (A.up === 'boards' && S.enemies.some((e) => e.k === 'joiner' && !e.guest)) A.hi = 8;
  if (A.up === 'glass') {
    // somebody has been at it before you
    const a = S.rnd() * TAU;
    for (let i = 0; i < 3; i++)
      plant(S, Math.sin(a + (i * TAU) / 3) * 5.4, Math.cos(a + (i * TAU) / 3) * 3.6 - 0.4, { t: 2, hp: 2 });
  }
  if (p.lesson.grower)
    for (const s of [-1, 1]) {
      const a = p.a + s * 1.25;
      plant(S, p.x + Math.sin(a) * 2.6, p.z + Math.cos(a) * 2.6, { t: 0.3, near: 1.1 });
    }
  if (p.lesson.onion) U.coats = Math.max(U.coats, 1);
}

// ================================================================ tall things
// one more of them, unless there is something there already. o: near, how close they may stand; t, how far up it is; pick, it falls by itself
const FULL = 0.85;
export const stands = (q) => q.t >= FULL && !q.fell;
export function plant(S, x, z, o = {}) {
  const U = S.up,
    at = spot(S.A.id ? S.A : { kind: 'oval', x: 10.6, z: 7.2, k: 1, holes: [] }, x, z);
  if (U.stems.some((q) => !q.fell && hyp(q.x - at.x, q.z - at.z) < (o.near ?? 2))) return null;
  const L = U.stems.filter((q) => !q.fell);
  if (L.length >= 7) L[0].wilt = 1;
  const q = { x: at.x, z: at.z, t: 0, hp: 2, r: 0.5, seed: (S.rnd() * 1000) | 0, k: 1, ...o };
  U.stems.push(q);
  S.emit('upsprout', { x: q.x, z: q.z, q });
  return q;
}
// down it goes, the way it was pushed
export function fell(S, q, a, k = 1) {
  if (q.fell) return;
  q.fell = 1;
  q.a = a;
  q.ft = 0;
  q.k = k * (q.k || 1);
  S.emit('upfell', { x: q.x, z: q.z, a, q });
}
// how far along a line before something is in the way. Returns the length, and what it was
export function clearTo(S, x, z, a, len, w = 0) {
  let L = len,
    hit = null;
  for (const q of S.up.stems) {
    if (!stands(q)) continue;
    const dx = q.x - x,
      dz = q.z - z,
      f = dx * Math.sin(a) + dz * Math.cos(a),
      l = Math.abs(dx * Math.cos(a) - dz * Math.sin(a));
    if (f > 0.35 && f - q.r < L && l < q.r + w * 0.32) {
      L = Math.max(0.4, f - q.r * 0.4);
      hit = q;
    }
  }
  return [L, hit];
}

// ================================================================ the ground, every step
// everybody who is standing on it goes round with it
export function turn(A, o, da) {
  const X = o.x / A.x,
    Z = o.z / A.z,
    c = Math.cos(da),
    s = Math.sin(da);
  o.x = (X * c + Z * s) * A.x;
  o.z = (Z * c - X * s) * A.z;
}
const grounded = (p) => p.st !== 'dash' && p.st !== 'leap' && p.st !== 'reed' && p.st !== 'dead' && !(p.y > 0.2);
function wheel(S, A) {
  // it slows, thinks better of it, and goes the other way
  A.next = (A.next ?? 9) - DT;
  const fast = S.enemies.some((e) => e.master && !e.guest && e.phase > 1) ? 1.4 : 1;
  if (A.next <= 0 && S.state === 'fight') {
    A.way = A.way ? 0 : 1;
    A.next = 9 + S.rnd() * 5;
    S.emit('upturn', { way: A.way });
  }
  const to = LAND.wheel.w * fast * (A.way ? -1 : 1);
  A.w += clamp(to - A.w, -DT * 0.3, DT * 0.3);
  const da = A.w * DT;
  A.turn += da;
  const p = S.p;
  if (grounded(p) && !p.rooted) turn(A, p, da * (p.st === 'guard' ? 0.6 : 1));
  for (const e of S.enemies)
    if (e.spawnT <= 0 && !(e.y > 0.4) && ['idle', 'stag', 'broken', 'bow', 'roar'].includes(e.st)) turn(A, e, da * (e.d.heavy ? 0.7 : 1));
  for (const q of S.up.pots) if (q.st === 'ride') turn(A, q, da * 1.25);
  for (const q of S.up.clay) turn(A, q, da);
} // prettier-ignore
function boards(S, A) {
  // at one end somebody is taking it away, and at the other end somebody is putting it back
  const fast = S.enemies.some((e) => e.master && !e.guest && e.phase > 2) ? 0.62 : 1;
  if (S.state !== 'fight') return;
  A.next -= DT;
  if (A.going) {
    if (A.next > 0) return;
    const d = A.going;
    A.going = 0;
    if (d > 0) A.lo += PLANK;
    else A.hi -= PLANK;
    const x = d > 0 ? A.lo - PLANK / 2 : A.hi + PLANK / 2;
    S.emit('upgone', { x });
    // whoever was still on it
    for (const e of S.enemies.slice())
      if (off(A, e.x, e.z) > 0.1 && S.alive(e) && !e.master && !e.elite && !e.guest && !e.off && !(e.y > 0.6)) {
        S.emit('splash', { e, x: e.x, z: e.z });
        e.wet = e.got = 1;
        S.fell(e, d > 0 ? -Math.PI / 2 : Math.PI / 2);
      }
    const p = S.p;
    if (off(A, p.x, p.z) > 0.1 && p.st !== 'dead' && p.st !== 'dash' && p.inv <= 0) S.damage(9 * S.diff.dmg, d > 0 ? -Math.PI / 2 : Math.PI / 2, false); // prettier-ignore
    A.next = 2.6 * fast;
    return;
  }
  if (A.next > 0) return;
  if (A.dir > 0 && A.hi >= A.x - 0.1) A.dir = -1;
  else if (A.dir < 0 && A.lo <= -A.x + 0.1) A.dir = 1;
  // the new one is down before the old one goes
  if (A.dir > 0) A.hi = Math.min(A.x, A.hi + PLANK);
  else A.lo = Math.max(-A.x, A.lo - PLANK);
  A.going = A.dir;
  A.next = 1.5;
  S.emit('upnail', { x: A.dir > 0 ? A.hi - PLANK / 2 : A.lo + PLANK / 2, from: A.dir > 0 ? A.lo + PLANK / 2 : A.hi - PLANK / 2, T: A.next, z: A.z });
} // prettier-ignore
export function ground(S) {
  const U = S.up,
    A = S.A,
    p = S.p;
  if (!U) return;
  if (!U.on) begin(S);
  U.t += DT;
  if (U.hold);
  else if (A.up === 'wheel') wheel(S, A);
  else if (A.up === 'boards') boards(S, A);
  else if (A.up === 'glass' && S.state === 'fight' && (U.seed -= DT) <= 0) {
    // left alone, it comes up by itself
    U.seed = 7;
    const L = U.stems.filter((q) => !q.fell).length;
    if (L < 4) plant(S, (S.rnd() * 2 - 1) * 7.6, (S.rnd() * 2 - 1) * 5);
  }
  // where you have been
  if (((U.t * 60 + 0.5) | 0) % 5 === 0) {
    U.path.push([p.x, p.z]);
    if (U.path.length > 24) U.path.shift();
  }
  stems(S, U);
  pots(S, U);
  for (const q of U.clay) q.t += DT;
  U.clay = U.clay.filter((q) => q.t < q.T);
  spray(S, U);
  mine(S, U);
}
function stems(S, U) {
  for (const q of U.stems) {
    q.t += DT;
    if (q.wilt) q.dead = 1;
    if (q.ripe && stands(q) && q.t > 1.15) {
      // it has made up its mind
      const e = S.enemies.filter((o) => S.alive(o) && hyp(o.x - q.x, o.z - q.z) < 6.4).sort((a, b) => hyp(a.x - q.x, a.z - q.z) - hyp(b.x - q.x, b.z - q.z))[0]; // prettier-ignore
      if (e) fell(S, q, ang(e.x - q.x, e.z - q.z), 1.7);
    }
    if (q.fell) {
      q.ft += DT;
      if (q.ft >= 0.26 && !q.hit) {
        q.hit = 1;
        const s = { t: 'line', x: q.x, z: q.z, a0: q.a, len: 5.6, w: 1.7 };
        const n = S.enemies.filter((e) => S.alive(e) && S.inShape(s, e.x, e.z, e.r * 1.5)).length;
        S.emit('upthud', { x: q.x + Math.sin(q.a) * 3, z: q.z + Math.cos(q.a) * 3, shape: s, n });
        for (const e of S.enemies.slice())
          if (S.alive(e) && S.inShape(s, e.x, e.z, e.r * 1.5)) S.hurt(e, 46 * S.dmgK() * q.k, 58 * q.k, q.a, 'tech');
      }
      if (q.ft > 0.9) q.dead = 1;
    }
  }
  U.stems = U.stems.filter((q) => !q.dead);
  // nothing in a straight line gets past
  if (U.stems.length)
    for (const s of S.shots)
      if (!s.own && !s.rally) {
        const q = U.stems.find((o) => stands(o) && hyp(o.x - s.x, o.z - s.z) < o.r + s.r * 0.6);
        if (q) {
          s.dead = 1;
          S.emit('pop', { x: s.x, z: s.z });
        }
      }
}
// somebody has pushed off from here, and wet clay is what they pushed off from
export const slick = (S) => {
  const p = S.p;
  return !!S.up && S.up.clay.some((q) => hyp(q.x - p.x, q.z - p.z) < q.r);
};
function pots(S, U) {
  const p = S.p;
  for (const q of U.pots) {
    q.t += DT;
    if (q.st === 'ride') {
      if (S.A.up !== 'wheel') {
        // on a floor that keeps still it has to roll
        const w = ang(p.x - q.x, p.z - q.z);
        q.x += Math.sin(w) * 1.7 * DT;
        q.z += Math.cos(w) * 1.7 * DT;
      }
      if (q.t > 0.9 && S.state === 'fight' && hyp(p.x - q.x, p.z - q.z) < 2.3) {
        q.st = 'glint';
        q.t = 0;
        S.after.push({ shape: { t: 'disc', x: q.x, z: q.z, r: 1.75, a0: 0 }, t: 0, T: S.glint + 0.1, dmg: q.dmg, red: false, e: q.e, twin: 1, uPot: 1 }); // prettier-ignore
        S.emit('uppot', { x: q.x, z: q.z, T: S.glint + 0.1 });
      }
      if (q.t > 14) ((q.dead = 1), S.emit('upcrack', { x: q.x, z: q.z, q }));
    } else if (q.t >= S.glint + 0.1) {
      q.dead = 1;
      S.emit('upcrack', { x: q.x, z: q.z, q, hot: 1 });
    }
  }
  U.pots = U.pots.filter((q) => !q.dead);
}
// how far each part of it gets. Seventy-two ways to be wet, and wherever you can stand behind something
export const RAYS = 72;
export function rays(S, x, z) {
  return Array.from({ length: RAYS }, (_, i) => clearTo(S, x, z, (i / RAYS) * TAU, 30, 1.2)[0]);
}
export function wetAt(q, x, z, r = 0) {
  const d = hyp(x - q.x, z - q.z),
    a = ang(x - q.x, z - q.z),
    i = ((Math.round((a / TAU) * RAYS) % RAYS) + RAYS) % RAYS;
  return d < q.L[i] + r * 0.2;
}
function spray(S, U) {
  for (const q of U.sprays) {
    q.t += DT;
    if (!S.enemies.includes(q.e) || q.e.st === 'broken' || q.e.st === 'roar') q.dead = 1;
    if (q.t >= q.T && !q.dead) {
      q.dead = 1;
      S.emit('upsoak', { x: q.x, z: q.z, q });
      if (wetAt(q, S.p.x, S.p.z, S.p.r)) S.strike(q.dmg, true, q.e, q.x, q.z);
      else if (S.p.st !== 'dead') S.emit('updry', { x: S.p.x, z: S.p.z });
    }
  }
  U.sprays = U.sprays.filter((q) => !q.dead);
}
// called when everyone has moved: tall things are in the way
export function collide(S, L) {
  const U = S.up;
  if (!U || !U.stems.length) return;
  for (const o of L) {
    const you = o === S.p;
    if (you && ['dash', 'reed', 'leap'].includes(o.st)) continue;
    if (o.off || o.y > 0.6 || o.st === 'dead' || (o.d && !o.d.speed)) continue;
    for (const q of U.stems) {
      if (!stands(q)) continue;
      const dx = o.x - q.x,
        dz = o.z - q.z,
        d = hyp(dx, dz) || 0.01,
        m = q.r + o.r * (you ? 0.8 : 0.7) - d;
      if (m > 0 && !(o.atk && o.atk.s.charge && o.st === 'act')) {
        // round it, not only off it
        const s = you ? 0 : 0.5 * (o.side || 1);
        o.x += (dx / d) * m + (dz / d) * m * s;
        o.z += (dz / d) * m - (dx / d) * m * s;
      }
    }
  }
}
// your blade, passing through things that are not people
export function cutThings(S, c, R) {
  const U = S.up,
    p = S.p;
  if (!U || (p.did && p.did.up)) return;
  const hits = (q, r) => {
    const d = hyp(q.x - p.x, q.z - p.z);
    return d < R + r && (d < 0.8 || Math.abs(wrap(ang(q.x - p.x, q.z - p.z) - p.a)) < Math.max(0.5, c.a / 2));
  };
  let n = 0;
  for (const q of U.pots)
    if (q.st === 'ride' && q.t > 0.12 && hits(q, 0.4)) {
      q.dead = 1;
      n = 1;
      S.gain(0.12);
      S.emit('upcrack', { x: q.x, z: q.z, q, cut: 1 });
    }
  U.pots = U.pots.filter((q) => !q.dead);
  // somebody standing in front of it is the one you meant
  const tg = S.enemies.some((e) => S.alive(e) && hyp(e.x - p.x, e.z - p.z) - e.r < R && Math.abs(wrap(ang(e.x - p.x, e.z - p.z) - p.a)) < c.a / 2); // prettier-ignore
  for (const q of U.stems)
    if (stands(q) && hits(q, 0.2) && !(tg && !c.heavy)) {
      q.hp -= c.heavy ? 2 : 1;
      n = 1;
      S.emit('upchop', { x: q.x, z: q.z, q, a: p.a });
      if (q.hp <= 0) {
        // it goes the way you cut; and if there is somebody nearly that way, it goes that way
        const t = S.enemies.filter((e) => S.alive(e) && hyp(e.x - q.x, e.z - q.z) < 6.6 && Math.abs(wrap(ang(e.x - q.x, e.z - q.z) - p.a)) < 0.62).sort((a, b) => hyp(a.x - q.x, a.z - q.z) - hyp(b.x - q.x, b.z - q.z))[0]; // prettier-ignore
        fell(S, q, t ? ang(t.x - q.x, t.z - q.z) : p.a);
      }
    }
  if (n) {
    if (p.did) p.did.up = 1;
    S.stop = Math.max(S.stop, 0.05);
  }
}

// ================================================================ people
// everybody, once a step, before anything else about them
export function tick(S, e) {
  if (!e.uBorn) {
    e.uBorn = 1;
    if (S.p.lesson.joiner) e.postMax *= 0.88;
    e.uR = e.r;
  }
  if (e.d.face && e.uA == null) e.uA = e.a = ang(S.p.x - e.x, S.p.z - e.z);
  if (e.d.weeps) {
    const k = [1, 0.8, 0.62][e.phase - 1] || 1;
    e.r += (e.uR * k - e.r) * 0.08;
  }
  // the rest of the way, off the edge of the room
  if (e.uGo) {
    const g = e.uGo;
    if (e.st === 'rec' || e.st === 'act') {
      if (e.st === 'rec') {
        g.t += DT;
        const u = clamp(g.t / g.T, 0, 1);
        e.x = g.x0 + (g.x1 - g.x0) * u;
        e.z = g.z0 + (g.z1 - g.z0) * u;
        e.a = g.a;
        if (u >= 1) e.uGo = null;
      }
    } else if (e.st !== 'glint' && e.st !== 'pre') e.uGo = null;
  }
}
const others = (S, e) => S.enemies.filter((o) => o !== e && S.alive(o) && o.spawnT <= 0 && !o.master && !o.d.tock);
// how somebody stands about. Returns true if that is all they are doing this step
export function idle(S, e, dist) {
  const U = S.up,
    p = S.p,
    d = e.d;
  if (d.face) {
    // it turns towards you, in its own time
    const w = ang(p.x - e.x, p.z - e.z);
    e.uA = e.a = wrap(e.uA + clamp(wrap(w - e.uA), -d.turn, d.turn));
    if (Math.abs(wrap(w - e.uA)) > 0.9) e.cool = Math.max(e.cool, 0.15);
  }
  if (d.waits) {
    // it is watching your feet
    if (p.st === 'dash' && dist < 7.5 && !e.uSaw) e.uSaw = S.gt;
    if (e.uSaw && p.st !== 'dash') {
      e.uSaw = 0;
      const s = d.strings.find((q) => q.ape === 'dash');
      if (S.enemies.filter((o) => o !== e && o.atk).length < 2) {
        S.emit('updoor', { e });
        S.begin(e, s);
        return true;
      }
    }
  }
  if (d.tock) {
    const L = others(S, e);
    if (L.length) {
      e.cool = Math.max(e.cool, 0.3);
      U.beat -= DT;
      e.uTick = U.beat;
      if (U.beat <= 0) {
        // everybody lands on the same moment, whatever they had been going to do
        U.beat = 2.7;
        const go = [];
        for (const o of L.slice(0, 4)) {
          if (o.st !== 'idle') continue;
          const q = hyp(p.x - o.x, p.z - o.z),
            c = o.d.strings.filter((s) => !s.ape && q < s.range + p.r + 1.2 && S.may(o, s));
          if (c.length) go.push([o, c[(S.rnd() * c.length) | 0]]);
        }
        const last = Math.max(0, ...go.map(([, s]) => s.steps[0].pre));
        for (const [o, s] of go) {
          o.uAt = S.gt + last - s.steps[0].pre;
          o.uStr = s;
        }
        S.emit('uptick', { e, n: go.length, T: last + S.glint });
      }
    }
  }
  if (e.uStr) {
    e.cool = Math.max(e.cool, 0.1);
    if (S.gt >= e.uAt) {
      const s = e.uStr;
      e.uStr = null;
      S.begin(e, s);
    }
    return true;
  }
  // nobody starts anything until it says so
  if (!e.master && !d.tock && e.cool < 0.12 && S.enemies.some((o) => o.d.tock && S.alive(o) && o.st !== 'broken')) e.cool = 0.12;
  return false;
}
// may this one be used now? (as well as sim.may)
export function may(S, e, s) {
  if (s.uShade) return S.up.stems.some(stands) && !S.up.sprays.length;
  if (e.d.tock && others(S, e).length) return false;
  return true;
}
// is this cut going to do anything? Returns [damage, stance] multipliers, or null for the whole of it
export function guarded(S, e, a, how) {
  const d = e.d;
  if (how === 'ink') return null;
  if (d.face || d.glass) {
    const f = Math.abs(wrap(a + Math.PI - (d.face ? e.uA : e.a)));
    if (d.face) return f < 1.0 ? [0.4, 0.5] : f > 1.9 ? [2, 1.8] : null;
    // he keeps the lettuces in the back
    if (f > 1.9 && e.st !== 'broken') return [0.3, 0.5];
  }
  return null;
}
export function parried(S, e) {
  if (!isUpper(e.k) && !Object.hasOwn(UPFOLK, e.k)) return; // downstairs, an echo comes whatever you do
  // whatever else was still to come of it does not
  S.after = S.after.filter((q) => q.e !== e || q.uPot);
  e.uGo = null;
}
export function killed(S, e) {
  if (e.d.splits && !e.ate && !e.wet && S.state === 'fight')
    for (const s of [-1, 1]) {
      const a = ang(e.x - S.p.x, e.z - S.p.z) + s * 1.2,
        at = spot(S.A, e.x + Math.sin(a) * 0.9, e.z + Math.cos(a) * 0.9),
        q = S.spawn(e.d.splits, at.x, at.z);
      Object.assign(q, { spawnT: 0.25, vx: Math.sin(a) * 7, vz: Math.cos(a) * 7, cool: 0.8 + S.rnd() * 0.5, uHalf: 1, got: 1 });
    }
}
// one of your cuts has landed on somebody
export function struck(S, e, c) {
  const U = S.up,
    p = S.p;
  if (e.d.weeps && S.alive(e) && e.st !== 'broken') {
    e.uCry = (e.uCry || 0) + (c.heavy ? 2 : 1);
    if (e.uCry >= 5) {
      // it is not on purpose. It lands where you are standing
      e.uCry = 0;
      S.zones.push({ x: p.x, z: p.z, r: 1.45, t: 0, T: S.glint + 0.55, dmg: 6.5 * e.dmgK, e, uTear: 1 });
      S.emit('uptear', { e, x: p.x, z: p.z });
    }
  }
  if (p.lesson.clock && ++U.fourth % 4 === 0) U.more.push({ t: 0.22, e, dmg: c.dmg * 0.8 * S.dmgK(), a: p.a });
}

// ================================================================ marks
const push = (S, e, shape, T, s, o = {}) => S.after.push({ shape, t: 0, T, dmg: s.dmg * e.dmgK, red: !!s.red, e, twin: 1, ...o });
// the moment of the glint, after everything sim.js and the coast know about it
export function lock(S, e, A, s, w) {
  const G = S.glint,
    L = S.A,
    p = S.mark(e);
  if (s.uFace) {
    e.a = e.uA;
    if (A.shape) A.shape.a0 = e.uA;
    w = e.uA;
  }
  if (s.uDoor) {
    // it is hung at your side, and it opens across you
    const b = w + (e.side > 0 ? 1.57 : -1.57);
    A.shape.a0 = b;
    A.shape.x = p.x - Math.sin(b) * 2.3;
    A.shape.z = p.z - Math.cos(b) * 2.3;
  }
  if (s.uCross && A.shape) {
    const at = (a) => ({ ...s.shape, x: p.x - (Math.sin(a) * s.shape.len) / 2, z: p.z - (Math.cos(a) * s.shape.len) / 2, a0: a });
    A.shape = at(w + s.uCross);
    push(S, e, at(w - s.uCross), G, s);
  }
  if (s.uAcross && A.shape) {
    const b = w + Math.PI / 2;
    A.shape = { ...s.shape, x: p.x - (Math.sin(b) * s.shape.len) / 2, z: p.z - (Math.cos(b) * s.shape.len) / 2, a0: b };
    e.uLast = { ...A.shape };
    e.uSw = 0;
  }
  if (s.uSame && e.uLast) {
    A.shape = { ...e.uLast };
    e.uSw = (e.uSw || 0) + 1;
  }
  if (s.uHands != null && A.shape) {
    if (!s.uHands) {
      e.uBase = w + 0.5;
      e.uDir = L.up === 'wheel' && L.w < 0 ? -1 : 1;
    }
    const a = e.uBase + s.uHands * 0.56 * e.uDir;
    e.a = a;
    A.shape.a0 = a;
    A.shape.x = e.x;
    A.shape.z = e.z;
    push(S, e, { ...A.shape, a0: a + Math.PI * 0.62, len: 7 }, G, s);
  }
  if (s.uTrail && A.shape) {
    // where you were, and then where you were after that. The last of them is where you are now
    const q = s.uTrail,
      P = S.up.path,
      n = P.length;
    for (let i = 0; i < q.n; i++) {
      const j = n - 1 - Math.round(((q.n - 1 - i) * q.gap) / (5 * DT)),
        [x, z] = i === q.n - 1 ? [p.x, p.z] : P[Math.max(0, j)] || [p.x, p.z],
        c = { ...s.shape, x, z, a0: 0 };
      if (!i) A.shape = c;
      else push(S, e, c, G + i * q.dt, s, { hop: 1 });
    }
  }
  if (s.uBend && A.shape) {
    // a rule, with hinges in it
    const q = s.uBend;
    let x = e.x,
      z = e.z;
    for (let i = 0; i < q.n; i++) {
      const a = w + (i % 2 ? -q.a : q.a),
        c = { ...s.shape, x, z, a0: a };
      if (!i) A.shape = c;
      else push(S, e, c, G + i * 0.07, s);
      x += Math.sin(a) * (s.shape.len - 0.3);
      z += Math.cos(a) * (s.shape.len - 0.3);
    }
  }
  if (s.uSpray) S.up.sprays.push({ x: e.x, z: e.z, t: 0, T: G, dmg: s.dmg * e.dmgK, e, L: rays(S, e.x, e.z) });
  if (s.uBank && A.shape && A.ch) {
    // as far as the edge, and then off it
    const a = w;
    let l = 0;
    while (l < s.shape.len && off(L.id ? L : { kind: 'oval', x: 10.6, z: 7.2, k: 1, holes: [] }, e.x + Math.sin(a) * (l + 0.7), e.z + Math.cos(a) * (l + 0.7)) < 0) l += 0.2; // prettier-ignore
    l = Math.max(1.4, clearTo(S, e.x, e.z, a, l, s.shape.w)[0]);
    A.shape.len = l;
    const x = e.x + Math.sin(a) * (l - 0.5),
      z = e.z + Math.cos(a) * (l - 0.5);
    Object.assign(A.ch, { x1: x, z1: z });
    // which way the edge is facing here
    const nx = -x / (L.x * L.x),
      nz = -z / (L.z * L.z),
      n =
        L.kind === 'bar'
          ? Math.abs(z) > L.z - 1.2
            ? [0, z > 0 ? -1 : 1]
            : [x > 0 ? -1 : 1, 0]
          : [nx / hyp(nx, nz), nz / hyp(nx, nz)],
      dx = Math.sin(a),
      dz = Math.cos(a),
      k = 2 * (dx * n[0] + dz * n[1]),
      full = l > s.shape.len - 0.3, // never got to the edge: it comes back at you on a slant
      b = full ? a + 2.3 * (e.side || 1) : ang(dx - k * n[0], dz - k * n[1]),
      m = clearTo(S, x, z, b, s.uBank, s.shape.w)[0];
    push(S, e, { ...s.shape, x, z, a0: b, len: m }, G + 0.36, s);
    const to = spot(L.id ? L : { kind: 'oval', x: 10.6, z: 7.2, k: 1, holes: [] }, x + Math.sin(b) * (m - 0.6), z + Math.cos(b) * (m - 0.6)); // prettier-ignore
    e.uGo = { x0: x, z0: z, x1: to.x, z1: to.z, a: b, t: 0, T: 0.18 };
  }
  // things that are in the way
  if (S.up.stems.length && !s.uMow) {
    const cut = (q) => {
      if (q.t !== 'line') return;
      const [l, hit] = clearTo(S, q.x, q.z, q.a0, q.len, q.w);
      if (hit) q.len = l;
    };
    if (A.shape && !s.uBank) cut(A.shape);
    for (const q of S.after) if (q.e === e && q.t === 0 && !s.uBank) cut(q.shape);
    if (s.charge && A.ch && A.shape && !s.uBank && A.shape.len < s.shape.len - 0.1) {
      A.ch.x1 = A.ch.x0 + Math.sin(w) * Math.max(0, A.shape.len - e.r * 0.6);
      A.ch.z1 = A.ch.z0 + Math.cos(w) * Math.max(0, A.shape.len - e.r * 0.6);
    }
  }
}
// and the moment it lands
export function fire(S, e, s, A) {
  const c = A.shape;
  if (s.uDaub && c) {
    const U = S.up;
    if (U.clay.length > 4) U.clay.shift();
    U.clay.push({ x: c.x, z: c.z, r: 1.75, t: 0, T: s.uDaub, seed: (S.rnd() * 99) | 0 });
    S.emit('updaub', { x: c.x, z: c.z });
  }
  if (s.uPlant && c) plant(S, c.x, c.z, { near: 1.5 });
  // anything round and heavy, landing in good soil
  else if (S.A.up === 'glass' && c && c.t === 'disc' && !s.uDaub && !s.uTrail) plant(S, c.x, c.z);
  if (s.uMow && c)
    for (const q of S.up.stems) if (stands(q) && S.inShape(c, q.x, q.z, 0.6)) fell(S, q, c.a0 + (S.rnd() < 0.5 ? 1.2 : -1.2));
  if (s.uPot)
    for (let i = 0; i < s.uPot; i++) {
      // to one side of you and the other, so that it is a moment before they matter
      const p = S.mark(e),
        w = ang(p.x - e.x, p.z - e.z) + (i - (s.uPot - 1) / 2) * 1.5 + (S.rnd() - 0.5) * 0.4,
        at = spot(S.A, e.x + Math.sin(w) * 3.6, e.z + Math.cos(w) * 3.6);
      if (S.up.pots.length < 6)
        S.up.pots.push({
          x: at.x,
          z: at.z,
          x0: e.x,
          z0: e.z,
          st: 'ride',
          t: 0,
          e,
          dmg: s.dmg * e.dmgK,
          seed: (S.rnd() * 99) | 0,
        });
    }
  if (s.uPot) S.emit('upshelf', { e, n: s.uPot });
}

// ================================================================ what you have learned up here
// a blow on its way to you: are you wearing anything?
export function coat(S, a) {
  const U = S.up,
    p = S.p;
  if (!U || !U.coats || p.st === 'guard') return false;
  U.coats--;
  p.inv = Math.max(p.inv, 0.45);
  const five = p.fork.onion === 'five';
  S.emit('upcoat', { x: p.x, z: p.z, a, n: U.coats });
  for (const e of S.enemies.slice())
    if (S.alive(e) && hyp(e.x - p.x, e.z - p.z) < 3.1 + e.r)
      S.hurt(e, (five ? 15 : 30) * S.dmgK(), five ? 15 : 28, ang(e.x - p.x, e.z - p.z), 'tech');
  if (p.fork.onion === 'warm') S.heal(12);
  return true;
}
// it has stopped being any time at all
export const held = (S) => !!(S.up && S.up.hold);
export function saved(S, e, dmg, post, a, how) {
  // a sword through paper: nothing stops, not even for a moment, and it gets on with being drawn
  if (e.d.drawn && how !== 'ink' && ['idle', 'pre', 'roar'].includes(e.st)) {
    S.emit('hit', { e, dmg: 0, a, how, x: e.x, z: e.z });
    return true;
  }
  const H = S.up && S.up.hold;
  if (!H || H.off) return false;
  H.L.push([e, dmg, post, a, how]);
  e.flash = 0.12;
  S.stop = Math.max(S.stop, how === 'self' ? 0 : 0.04);
  S.emit('upsave', { e, a, how, n: H.L.length });
  return true;
}
function mine(S, U) {
  const p = S.p;
  // round and round
  const Q = U.spin;
  if (Q) {
    Q.t += DT;
    const u = Q.t / Q.T,
      v = (2.5 + 9 * u) * DT;
    for (const e of S.enemies) {
      if (!S.alive(e) || e.master || (e.d.heavy && !Q.big) || e.off || e.y > 0.6) continue;
      const dx = e.x - p.x,
        dz = e.z - p.z,
        d = hyp(dx, dz);
      if (d > Q.r + e.r) continue;
      const a = ang(dx, dz) + v,
        r = clamp(d, 1.7, Q.r);
      e.x = p.x + Math.sin(a) * r;
      e.z = p.z + Math.cos(a) * r;
      if (e.st !== 'broken') Object.assign(e, { st: 'stag', stagT: 0.3, t: 0, atk: null, y: 0, vx: 0, vz: 0 });
      e.a += v;
      Q.L.add(e.id);
      if (Q.fired) {
        e.burn = Math.max(e.burn || 0, 0.5);
        if (e.st !== 'broken') e.post += e.postMax * 0.35 * DT;
      }
    }
    if (Q.big)
      for (const s of S.shots) {
        const d = hyp(s.x - p.x, s.z - p.z);
        if (s.own || d > Q.r) continue;
        const a = ang(s.x - p.x, s.z - p.z) + v;
        s.x = p.x + Math.sin(a) * d;
        s.z = p.z + Math.cos(a) * d;
        s.t = Math.max(0, s.t - DT);
        Q.S.add(s);
      }
    if (Q.t >= Q.T || S.state !== 'fight' || p.st === 'dead') {
      U.spin = null;
      S.emit('upspun', { x: p.x, z: p.z, r: Q.r });
      for (const s of Q.S)
        if (!s.dead) Object.assign(s, { own: 1, v: 17, dmg: 26 * S.dmgK() * Q.k, post: 20, t: 0, a: ang(s.x - p.x, s.z - p.z) + 1.2, home: S.target(20), e: null }); // prettier-ignore
      for (const e of S.enemies.slice()) {
        if (!S.alive(e)) continue;
        const d = hyp(e.x - p.x, e.z - p.z),
          a = ang(e.x - p.x, e.z - p.z);
        if (Q.L.has(e.id) || d < Q.r * 0.7 + e.r) {
          S.hurt(e, 40 * Q.k * S.dmgK(), 44 * Q.k, a, 'tech');
          if (S.alive(e) && !e.master) {
            e.vx = Math.sin(a + 0.6) * 19;
            e.vz = Math.cos(a + 0.6) * 19;
          }
        }
      }
    }
  }
  const H = U.hold;
  if (H) {
    H.t += DT;
    p.run = Math.max(p.run || 0, H.fast ? 0.1 : 0);
    if (H.t >= H.T || p.st === 'dead' || S.state !== 'fight') {
      U.hold = null;
      H.off = 1;
      S.emit('upgo', { n: H.L.length, x: p.x, z: p.z });
      H.L.forEach(([e, dmg, post, a, how], i) => U.more.push({ t: 0.05 + i * 0.06, e, dmg, post, a, how: how === 'ink' ? 'self' : how }));
      if (H.strike) for (let i = 0; i < Math.min(12, H.L.length); i++) U.more.push({ t: 0.12 + i * 0.13, ring: 1, k: H.k });
    }
  }
  for (const q of U.more) {
    q.t -= DT;
    if (q.t > 0) continue;
    q.dead = 1;
    if (q.ring) {
      S.emit('upstrike', { x: p.x, z: p.z });
      for (const e of S.enemies.slice())
        if (S.alive(e) && hyp(e.x - p.x, e.z - p.z) < 4.6 + e.r) S.hurt(e, 13 * q.k * S.dmgK(), 11, ang(e.x - p.x, e.z - p.z), 'self');
    } else if (S.enemies.includes(q.e) && S.alive(q.e)) {
      S.emit('upagain', { e: q.e, a: q.a });
      S.hurt(q.e, q.dmg, q.post ?? q.dmg * 0.5, q.a, q.how || 'heavy');
    }
  } // prettier-ignore
  U.more = U.more.filter((q) => !q.dead);
  // what missed you, back to whoever sent it
  if (S.stats.slips > U.slips) {
    U.slips = S.stats.slips;
    const t = p.lesson.clay && (S.threat() || S.target(16));
    if (t && S.alive(t)) {
      S.shots.push({ x: p.x, z: p.z, a: ang(t.x - p.x, t.z - p.z), v: 15, dmg: 20 * S.dmgK(), post: 18, own: 1, home: t, t: 0, r: 0.4, uCup: 1 });
      S.emit('upcup', { x: p.x, z: p.z });
    }
  }
} // prettier-ignore
void keep;
