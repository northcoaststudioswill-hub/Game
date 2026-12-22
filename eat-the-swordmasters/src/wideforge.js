// What the five new swords and the new growths do in a fight. forge.js and sim.js call these at the few moments they already have a name
// for; nothing here is a rule of its own about when a blow lands. No DOM, and all sums are exact, so replays and bots have it too.
import './widedata.js';
import { Exact as Math } from './exact.js';
const DT = 1 / 60,
  TAU = Math.PI * 2,
  hyp = Math.hypot,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  ang = (dx, dz) => Math.atan2(dx, dz),
  wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)),
  toward = (o, e) => ang(e.x - o.x, e.z - o.z),
  near = (S, x, z, r) => S.enemies.filter((e) => S.alive(e) && hyp(e.x - x, e.z - z) < r + e.r),
  feat = (S, f) => S.emit('feat', { f });

// everything of ours that a fight starts without
export function blank3(S) {
  S.wlate = []; // cuts that have passed and have not landed: { x, z, a, c, t, T, last, combo }
  S.wball = null; // the far end of the rope, when it has been let go of
  Object.assign(S.p, { wspin: 0, wgap: -9, wreply: 0, wreplyT: 0, wpath: null, wquiet: 9 });
}
// ---------------------------------------------------------------- a cut has been chosen. Returns it, bent
export function swing3(S, c, tg) {
  const p = S.p;
  if (c.whirl || c.let) {
    // each one in a row is a little quicker than the last
    p.wspin = S.gt - (p.cutEnd ?? -9) < 0.34 ? Math.min(6, p.wspin + 1) : 0;
    const k = p.wspin;
    if (c.whirl)
      c = { ...c, pre: Math.max(0.05, c.pre - 0.022 * k), rec: Math.max(0.05, c.rec - 0.012 * k), dmg: c.dmg + 0.9 * k };
  } else if (p.blade !== 'clapper') p.wspin = 0;
  if (S.wball && p.blade === 'clapper') c = { ...c, let: 0, r: Math.min(2.4, c.r), near: 0, dmg: c.dmg * 0.5 };
  if (c.reply) {
    // an answer has to be begun on purpose. In the middle of a flurry you are not listening
    p.wreply = c.reply > 1 || S.gt - p.wgap > 0.2 ? 1 : 0;
  } else p.wreply = 0;
  if (c.vault) {
    const d = tg ? hyp(tg.x - p.x, tg.z - p.z) : 0;
    p.step = tg && d < 5 ? d + tg.r + 0.75 : c.step;
    p.inv = Math.max(p.inv, c.pre + c.act * 0.9);
  }
  if (c.side) p.wside = p.wside === 1 ? 1 : S.rnd() < 0.5 ? -1 : 1;
  if (c.path && p.wpath) {
    // the way you came is the cut
    const q = p.wpath,
      a = ang(p.x - q.x, p.z - q.z),
      len = hyp(p.x - q.x, p.z - q.z) + 1.4;
    S.wlate.push({ x: q.x - Math.sin(a) * 0.7, z: q.z - Math.cos(a) * 0.7, a, c: { ...c, path: 0, line: len, r: len, a: 1 }, t: 0, T: c.path, last: true, combo: 1 }); // prettier-ignore
    S.emit('wlate', { q: S.wlate[S.wlate.length - 1] });
  }
  return c;
}
// ---------------------------------------------------------------- the first moment that counts. True: the blade itself touches nobody
export function edge3(S, c) {
  const p = S.p;
  if (c.late) {
    const wait = c.late > 5,
      q = { x: p.x, z: p.z, a: p.a, c: { ...c, late: 0 }, t: 0, T: c.late, last: p.lastCut, combo: p.combo, wait };
    if (S.wlate.length > 7) land(S, S.wlate.shift());
    S.wlate.push(q);
    p.wquiet = 0;
    S.emit('wlate', { q });
  }
  if (c.call) {
    const n = S.wlate.length;
    S.wlate.forEach((q, i) => {
      if (q.gone) return;
      q.T = q.t + 0.03 + i * 0.055;
      q.k = 1.3;
      q.wait = 0;
      if (c.again) q.twice = 1;
    });
    S.emit('wcall', { n });
  }
  if (c.wash) S.shots.push({ x: p.x + Math.sin(p.a), z: p.z + Math.cos(p.a), a: p.a, v: 12, dmg: c.dmg * 0.8, post: 14, own: 1, wave: 1, t: 0, r: 1.6, hits: new Set(), wash: 1 }); // prettier-ignore
  if (c.let && !S.wball) {
    const t = S.target(12, p.a) || S.target(12);
    S.wball = { x: p.x + Math.sin(p.a), z: p.z + Math.cos(p.a), a: t ? toward(p, t) : p.a, v: 20, n: c.let, e: t, t: 0, had: [] };
    S.emit('wlet', { x: p.x, z: p.z });
  }
}
// is this one of the moments when the blade is out but has not got there yet?
export const hang = (S, c) => !!((c.late || c.path) && !S.wnow) || !!(c.vault && S.p.t < c.pre + c.act * 0.62);
// somebody the blade would touch if it were not for how this sword goes. True: it does not
export function miss(S, e, c, d) {
  const p = S.p;
  if (c.line) {
    // cut along a line and not round a point
    const f = (e.x - p.x) * Math.sin(p.a) + (e.z - p.z) * Math.cos(p.a),
      l = (e.x - p.x) * Math.cos(p.a) - (e.z - p.z) * Math.sin(p.a);
    return f < -0.4 || f > c.line + e.r * 0.5 || Math.abs(l) > 0.75 + e.r;
  }
  if (c.whirl) {
    // it gets to each of them when it gets to them
    const u = clamp((p.t - c.pre) / c.act, 0, 1);
    return wrap(toward(p, e) - p.a) * (c.flip ? -1 : 1) + Math.PI > TAU * u * 1.08 + 0.25;
  }
  void d;
  return false;
}
// ---------------------------------------------------------------- how much harder, or not
export function bite3(S, e, c) {
  const p = S.p,
    d = hyp(e.x - p.x, e.z - p.z) - e.r;
  let k = 1;
  if (c.near) {
    if (d < c.near) k *= 0.42;
    else feat(S, 'far');
    S.emit(d < c.near ? 'wclose' : 'wfar', { e });
  }
  if (e.wback > S.gt || c.behind) {
    k *= 1.5;
    e.ward = 0; // you cannot turn aside what you cannot see
    if (e.wback > S.gt) feat(S, 'turned');
  }
  if (c.yield) {
    const due = e.st === 'pre' || e.st === 'glint';
    k *= due ? 2 : 0.72;
    if (due) S.emit('wafter', { e });
  }
  if (S.wnow) k *= S.wnow.k || 1;
  if (S.wamb > S.gt) {
    // out of the grass
    k *= 1.6;
    S.wamb = 0;
    S.emit('wambush', { e });
  }
  return k;
}
// ---------------------------------------------------------------- it has landed
export function struck3(S, e, c) {
  const p = S.p,
    a = toward(p, e),
    small = !e.master && !e.d.heavy && !e.elite;
  if (c.push && S.alive(e)) {
    // out, and round the way the stroke was going
    const v = c.push * (e.master ? 0.3 : small ? 1 : 0.45),
      s = c.thrust ? 0 : c.flip ? -0.55 : 0.55;
    e.vx = (Math.sin(a) + Math.cos(a) * s) * v;
    e.vz = (Math.cos(a) - Math.sin(a) * s) * v;
    if (small && e.st !== 'broken') Object.assign(e, { st: 'stag', stagT: 0.5, t: 0, atk: null, y: 0 });
    if (!e.master) fling(S, e, c.heavy ? 0.5 : 0.36);
  }
  if (S.goal && S.goal.k === 'soup' && small && S.alive(e) && !c.push) {
    // everybody is light on their feet round a good pot
    const v = c.heavy ? 17 : 11;
    e.vx = Math.sin(a) * v;
    e.vz = Math.cos(a) * v;
  }
  if (c.hook && S.alive(e)) {
    const d = hyp(e.x - p.x, e.z - p.z) - e.r - 1.15,
      v = clamp(d, 0, 9) * (e.master ? 2.6 : e.d.heavy ? 4.4 : 7.6);
    e.vx = -Math.sin(a) * v;
    e.vz = -Math.cos(a) * v;
    S.emit('whook', { e, x: e.x, z: e.z });
  }
  if (c.turn && S.alive(e) && e.st !== 'broken') {
    e.wback = S.gt + (e.master ? 0.75 : 1.1);
    e.a = a;
    if (small && e.st !== 'glint' && e.st !== 'act') Object.assign(e, { st: 'stag', stagT: 0.75, t: 0, atk: null, y: 0 });
    S.emit('wturn', { e });
  }
  if (c.leak) e.wleak = S.gt + 4;
  if (S.wnow) {
    if (!S.wnow.fed) feat(S, 'late');
    S.wnow.fed = 1;
  }
}
// somebody sent flying is trouble for whoever they meet
export function fling(S, e, T) {
  e.wfly = S.gt + T;
  e.whad = new Set([e.id]);
}
function flying(S) {
  for (const e of S.enemies) {
    if (!(e.wfly > S.gt) || e.st === 'dead' || hyp(e.vx, e.vz) < 2.2) continue;
    for (const o of S.enemies)
      if (o !== e && S.alive(o) && !e.whad.has(o.id) && hyp(o.x - e.x, o.z - e.z) < o.r + e.r + 0.25) {
        const a = toward(e, o);
        e.whad.add(o.id);
        S.emit('wbump', { x: (e.x + o.x) / 2, z: (e.z + o.z) / 2, a });
        S.hurt(o, 11, 13, a, 'self');
        S.hurt(e, 6, 8, a + Math.PI, 'self');
        feat(S, 'flung');
        if (S.alive(o) && !o.master && !o.d.heavy && !o.elite && o.st !== 'broken' && o.st !== 'glint' && o.st !== 'act') {
          Object.assign(o, { st: 'stag', stagT: 0.55, t: 0, atk: null, y: 0, vx: Math.sin(a) * 6, vz: Math.cos(a) * 6 });
        }
      }
  }
}
// ---------------------------------------------------------------- a blow is about to land on you. True: the cut you have just begun answers it
export function replies(S, a) {
  const p = S.p,
    c = p.c;
  if (p.st !== 'atk' || !c || !c.reply || !p.wreply) return false;
  // about as long as a parry, and stretched by the same options
  if (p.t > 0.115 * S.assist * S.diff.parry + 0.02 || Math.abs(wrap(a - p.a)) > 1.5) return false;
  p.a = a;
  p.wreply = 0;
  p.wreplyT = 0.6;
  S.emit('wreply', { a, x: p.x + Math.sin(a) * 0.9, z: p.z + Math.cos(a) * 0.9 });
  feat(S, 'reply');
  return true;
}
// ---------------------------------------------------------------- a cut that was late, arriving
function land(S, q) {
  const p = S.p;
  q.gone = 1;
  S.emit('wland', { q });
  if (S.state !== 'fight' || p.st === 'dead') return;
  const was = [p.x, p.z, p.a, p.c, p.hits, p.lastCut, p.did, p.combo, p.special, p.t];
  Object.assign(p, { x: q.x, z: q.z, a: q.a, c: q.c, hits: new Set(), lastCut: q.last, did: { edge: 1 }, combo: q.combo });
  S.wnow = q;
  S.cut(p, q.c);
  S.wnow = null;
  [p.x, p.z, p.a, p.c, p.hits, p.lastCut, p.did, p.combo, p.special, p.t] = was;
}
// ---------------------------------------------------------------- every step, before you move
export function tick3(S) {
  const p = S.p,
    c = p.st === 'atk' ? p.c : null;
  p.wreplyT = Math.max(0, p.wreplyT - DT);
  p.wquiet += DT;
  p.whigh = S.wst.some((q) => q.k === 'high' && hyp(p.x - q.x, p.z - q.z) < q.r) ? 1 : 0;
  if (c && c.vault) {
    const u = clamp((p.t - c.pre * 0.6) / (c.act + c.pre * 0.4), 0, 1);
    p.y = Math.sin(u * Math.PI) * 1.9;
    p.wup = 1;
  } else if (p.wup && p.st !== 'leap') {
    p.wup = 0;
    p.y = 0;
    const t = S.target(5);
    if (t && p.st === 'atk') p.a = toward(p, t);
    S.emit('wdown', { x: p.x, z: p.z });
  }
  if (c && c.side && p.t < c.pre + c.act) {
    const t = S.target(4.5, p.a),
      s = (p.wside * c.side) / (c.pre + c.act);
    p.x += Math.cos(p.a) * s * DT;
    p.z -= Math.sin(p.a) * s * DT;
    if (t) p.a = toward(p, t);
  }
  if (c) p.wgap = S.gt;
}
// ---------------------------------------------------------------- everything of yours that is still going
export function field3(S) {
  const p = S.p;
  flying(S);
  if (S.wlate.length) {
    // the patient ones go when you have stopped, and each has made the others worse
    const L = S.wlate.filter((q) => q.wait);
    if (L.length && p.wquiet > 0.42 && p.st !== 'atk')
      L.forEach((q, i) => ((q.wait = 0), (q.T = q.t + i * 0.05), (q.k = 1 + 0.13 * Math.min(7, L.length - 1))));
    for (const q of S.wlate.slice()) {
      q.t += DT;
      if (q.wait || q.t < q.T) continue;
      const more = q.twice;
      land(S, q);
      if (more) Object.assign(q, { gone: 0, twice: 0, t: 0, T: 0.32, k: 0.8, fed: 0 });
    }
    S.wlate = S.wlate.filter((q) => !q.gone);
  }
  for (const e of S.enemies)
    if (e.wleak > S.gt && e.st !== 'broken' && S.alive(e)) {
      e.post += e.postMax * 0.13 * DT * (e.master ? 0.55 : 1);
      e.postT = Math.max(e.postT, 0.3);
      if (e.post >= e.postMax) S.brk(e);
    }
  const B = S.wball;
  if (B) {
    B.t += DT;
    const home = B.n <= 0 || !B.e || !S.alive(B.e);
    if (home && B.n > 0) {
      const L = S.enemies.filter((e) => S.alive(e) && !B.had.includes(e.id)).sort((x, y) => hyp(x.x - B.x, x.z - B.z) - hyp(y.x - B.x, y.z - B.z)); // prettier-ignore
      B.e = L[0] || null;
      if (!B.e) B.n = 0;
    }
    const g = B.n > 0 && B.e ? B.e : p,
      w = toward(B, g);
    B.a += clamp(wrap(w - B.a), -0.3, 0.3);
    B.x += Math.sin(B.a) * B.v * DT;
    B.z += Math.cos(B.a) * B.v * DT;
    const d = hyp(g.x - B.x, g.z - B.z);
    if (g !== p && d < g.r + 0.6) {
      S.emit('wball', { x: B.x, z: B.z, n: B.n });
      S.hurt(g, 15 * S.dmgK(), 13, B.a, 'tech');
      B.n--;
      B.had = [...B.had.slice(-1), g.id];
      B.a += Math.PI * 0.8;
      B.e = null;
    } else if (g === p && (d < 1 || B.t > 4)) {
      S.wball = null;
      S.emit('wcaught', {});
    }
  }
}
// a dash begins: remember where from
export function dash3(S) {
  S.p.wpath = { x: S.p.x, z: S.p.z };
}
export const wounded3 = (S) => {
  S.p.wspin = 0;
};
void near;
// somebody who does what you do, on the other side of the room (the mirror, in wideset.js)
export function twin(S, g, w) {
  const p = S.p,
    c = p.c;
  if (p.t < c.pre || p.t >= c.pre + c.act || hang(S, c)) return;
  if (g.cut !== p.hits) {
    g.cut = p.hits;
    g.seen = new Set();
    S.emit('wtwincut', { x: w.x, z: w.z, a: w.a, c });
  }
  const was = [p.x, p.z, p.a, p.hits, p.did];
  Object.assign(p, { x: w.x, z: w.z, a: w.a, hits: g.seen, did: { ...p.did, wst: 1 } });
  S.cut(p, c);
  [p.x, p.z, p.a, p.hits, p.did] = was;
}
// a fight has begun
export function fresh3(S) {
  const K = S.p.perk || {};
  if (K.wtwin) {
    S.p.self = Math.max(S.p.self, 6);
    S.p.selfT = 0.8;
  }
}
