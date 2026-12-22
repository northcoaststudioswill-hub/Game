// What you learn along the coast, in a fight: three arts with their forks, three lessons, three things that happen when one art follows
// another. forge.js calls these where it handles everybody else's. No DOM.
import { Exact as Math } from './exact.js';
import { ROADFORKS } from './roaddata.js';
import { spot } from './roadsim.js';
import * as X from './upperarts.js'; // and five more from above the chair
const DT = 1 / 60,
  hyp = Math.hypot,
  wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)),
  to = (a, b) => Math.atan2(b.x - a.x, b.z - a.z),
  disc = (x, z, r) => ({ t: 'disc', x, z, r, a0: 0 }),
  later = (S, shape, T, dmg, post, k, o) => S.mine.push({ shape, t: 0, T, dmg, post, how: 'tech', k, ...o });
export const FORKS2 = { ...ROADFORKS, ...X.UPFORKS };
export const DUETS2 = [
  ...X.UPDUETS,
  { id: 'derby', of: ['reed', 'horse'], name: 'The Derby', desc: 'She arrives, and you are on her.' },
  { id: 'call', of: ['toad', 'house'], name: 'House Call', desc: 'You come down on somebody, and so does the house.' },
  { id: 'express', of: ['lamp', 'pen'], name: 'Express', desc: 'Five letters, all of them on fire.' },
];
const near = (S, x, z, r) => S.enemies.filter((e) => S.alive(e) && hyp(e.x - x, e.z - z) < r + e.r);
export function blank2(S) {
  S.mail = [];
  S.room = null;
  S.p.there = 0;
}
// a lane from a long way behind you to a long way in front
function hooves(S, a, side, T, dmg, post, first) {
  const p = S.p,
    x = p.x - Math.sin(a) * 10 + Math.cos(a) * side,
    z = p.z - Math.cos(a) * 10 - Math.sin(a) * side,
    shape = { t: 'line', x, z, a0: a, len: 27, w: 2.5 };
  later(S, shape, T, dmg, post, 'hooves', { a });
  S.emit('whistled', { shape, T, first });
}
function post(S, e, o = {}) {
  const p = S.p;
  S.mail.push({ x: p.x, z: p.z, a: e ? to(p, e) : p.a, v: 15, st: 'out', n: 0, e, t: 0, ...o });
}
export function cast2(S, id, tg, k, ghost, again) {
  const p = S.p,
    f = (p.fork || {})[id];
  if (id === 'horse') {
    if (f === 'troop') [0, -2.6, 2.6].forEach((s, i) => hooves(S, p.a, s, 0.42 + i * 0.22, 30 * k, 26 * k, !i));
    else if (f === 'late') hooves(S, p.a, 0, 1.7, 128 * k, 90 * k, true);
    else hooves(S, p.a, 0, 0.45, 46 * k, 40 * k, true);
  } else if (id === 'pen') {
    if (S.mail.length < 6) post(S, tg, { k, auto: f === 'round' || ghost ? (ghost ? 2 : 6) : 0 });
  } else if (id === 'house') {
    if (ghost) return later(S, disc(p.x, p.z, 2.6), 0.3, 26 * k, 26 * k, 'tread');
    S.room = { x: p.x, z: p.z, t: 0, T: f === 'let' ? 8 : 4, r: 2.4, k, step: 0.2, evict: f === 'evict', soup: f === 'let' };
    p.inv = Math.max(p.inv, 0.4);
    S.emit('letin', { x: p.x, z: p.z });
  } else X.cast3(S, id, tg, k, ghost, again);
}
export function duet2(S, id, tg, jump) {
  const p = S.p;
  if (id === 'derby') {
    p.st = 'reed';
    p.hits = new Set();
    p.twice = 1;
    [-2.4, 0, 2.4].forEach((s, i) => hooves(S, p.a, s, 0.3 + i * 0.12, 34, 28, i === 1));
  } else if (id === 'call') {
    jump(S, tg);
    const q = tg || { x: p.x, z: p.z };
    later(S, disc(q.x, q.z, 4.4), 0.6, 58, 60, 'lands');
  } else if (id === 'express') for (let i = 0; i < 5; i++) post(S, tg, { a: p.a + (i - 2) * 0.5, auto: 3, k: 0.7, fire: 1 });
  else return X.duet3(S, id, tg);
  return true;
}
// who a letter is for next: somebody who has not just had it
const next = (S, m) =>
  S.enemies.filter((e) => S.alive(e) && e !== m.e).sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z))[0] ||
  (S.enemies.includes(m.e) && S.alive(m.e) ? m.e : null);
export function field2(S) {
  const p = S.p;
  for (const m of S.mail) {
    m.t += DT;
    if (m.st === 'out') {
      if (!m.e || !S.alive(m.e)) m.e = next(S, m);
      if (m.e) m.a += Math.max(-0.3, Math.min(0.3, wrap(to(m, m.e) - m.a)));
      if (m.e && hyp(m.e.x - m.x, m.e.z - m.z) < m.e.r + 0.45) {
        const e = m.e;
        S.emit('letter', { x: m.x, z: m.z, n: m.n });
        S.hurt(e, (22 + 11 * m.n) * m.k * S.dmgK(), (18 + 5 * m.n) * m.k, m.a, 'shot');
        if (m.fire) e.burn = Math.max(e.burn || 0, 1.6);
        if (m.auto) {
          m.n++;
          m.e = next(S, m);
          if (m.n >= m.auto || !m.e) m.dead = 1;
          if (m.e === e) m.a += Math.PI; // it goes for a walk and comes back
        } else {
          m.st = 'back';
          m.t = 0;
          m.last = e;
          m.a += Math.PI + (S.rnd() - 0.5);
        }
      } else if (!m.e && m.t > 0.7) {
        m.st = 'back';
        m.t = 0;
      }
    } else {
      m.a += Math.max(-0.22, Math.min(0.22, wrap(to(m, p) - m.a)));
      const d = hyp(p.x - m.x, p.z - m.z),
        cut = p.st === 'atk' && p.t < p.c.pre + p.c.act + 0.05 && d < 2.6,
        par = p.st === 'guard' && p.t <= p.win + 0.05 && d < 1.9;
      if ((cut || par) && p.st !== 'dead' && m.n < 7) {
        m.n += par ? 2 : 1;
        m.v = Math.min(24, 15 + m.n * 1.2);
        m.st = 'out';
        m.t = 0;
        m.e = S.target(20) || next(S, m);
        m.a = m.e ? to(p, m.e) : p.a;
        if (par) S.gain(0.12);
        S.stop = Math.max(S.stop, 0.05);
        S.emit('volley', { n: m.n, x: m.x, z: m.z });
        if ((p.fork || {}).pen === 'copies' && S.mail.length < 5) post(S, m.e, { n: m.n, k: m.k * 0.8, a: m.a + 0.7 });
      } else if (d < 0.7) {
        m.dead = 1;
        S.gain(0.3);
        S.emit('caught', { x: m.x, z: m.z });
      }
    }
    m.x += Math.sin(m.a) * m.v * DT;
    m.z += Math.cos(m.a) * m.v * DT;
    if (m.t > 4) m.dead = 1;
  }
  S.mail = S.mail.filter((m) => !m.dead);
  const R = S.room;
  if (R) {
    R.t += DT;
    const on = hyp(p.x - R.x, p.z - R.z) < R.r;
    R.on = on;
    for (const s of S.shots)
      if (!s.own && !s.rally && hyp(s.x - R.x, s.z - R.z) < R.r) {
        s.dead = 1;
        S.emit('pop', { x: s.x, z: s.z });
      }
    for (const e of S.enemies)
      if (S.alive(e) && !e.master && !e.atk && e.st !== 'broken') {
        const d = hyp(e.x - R.x, e.z - R.z) || 0.01,
          m = R.r + e.r * 0.4 - d;
        if (m > 0) {
          e.x += ((e.x - R.x) / d) * Math.min(m, 5 * DT);
          e.z += ((e.z - R.z) / d) * Math.min(m, 5 * DT);
        }
      }
    if (R.t > R.step) {
      R.step += 0.75;
      const L = near(S, R.x, R.z, R.r + 0.7);
      if (L.length) S.emit('tread', { x: R.x, z: R.z });
      for (const e of L) S.hurt(e, 13 * R.k, 13 * R.k, to(R, e), 'self');
    }
    if (R.soup && on && R.t % 0.5 < DT) S.heal(1);
    if (R.t > R.T || S.state !== 'fight') {
      S.room = null;
      S.emit('letout', { x: R.x, z: R.z, evict: R.evict });
      if (R.evict) later(S, disc(R.x, R.z, 5), 0.05, 50, 56, 'evict', { away: 1 });
    }
  }
}
// a blow on its way to you: is there a wall?
export function walls(S) {
  const R = S.room,
    p = S.p;
  if (!R || hyp(p.x - R.x, p.z - R.z) > R.r) return false;
  p.inv = Math.max(p.inv, 0.25);
  S.emit('knocked', { x: p.x, z: p.z });
  return true;
}
// ---- lessons
export function swing2(S, tg) {
  const p = S.p;
  p.there = 0;
  if (!p.lesson.horse || S.F.there || S.state !== 'fight' || S.gt - (S.F.t0 ?? S.gt) > 60) return;
  const t = tg || S.target(12, p.a) || S.target(9);
  if (!t) return;
  S.F.there = 1;
  p.a = to(p, t);
  p.step = Math.max(p.step, hyp(t.x - p.x, t.z - p.z) - t.r - 1.2);
  p.there = 1;
  p.inv = Math.max(p.inv, 0.25);
  S.emit('here', { x: p.x, z: p.z, a: p.a });
}
export const bite2 = (S) => (S.p.there ? 3 : 1);
export function parried2(S, foe) {
  const p = S.p;
  if (!p.lesson.pen) return;
  const L = S.enemies.filter((e) => S.alive(e)).sort((a, b) => hyp(b.x - p.x, b.z - p.z) - hyp(a.x - p.x, a.z - p.z));
  if (!L.length) return;
  const e = L[0];
  S.shots.push({ x: p.x, z: p.z, a: to(p, e), v: 17, dmg: 15 * S.dmgK(), post: 13, own: 1, home: e, t: 0, r: 0.4, mail: 1 });
  void foe;
}
export function wounded2(S) {
  const p = S.p;
  if (!p.lesson.house || S.F.key || p.hp <= 0 || p.hp > p.max * 0.32) return;
  S.F.key = 1;
  p.inv = Math.max(p.inv, 1.1);
  S.heal(25);
  S.emit('key', { x: p.x, z: p.z });
  for (const e of near(S, p.x, p.z, 4.5)) {
    const a = to(p, e),
      at = spot(S.A, p.x + Math.sin(a) * 5, p.z + Math.cos(a) * 5, e.d.wade);
    if (e.master) e.post += 20;
    else Object.assign(e, { st: 'stag', stagT: 0.8, t: 0, atk: null, y: 0, vx: (at.x - e.x) * 5, vz: (at.z - e.z) * 5 });
  }
}
