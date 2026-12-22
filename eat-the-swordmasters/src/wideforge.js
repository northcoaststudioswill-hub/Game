// What the five new swords and the new growths do in a fight. forge.js and sim.js call these at the few moments they already have a name
// for; nothing here is a rule of its own about when a blow lands. No DOM, and all sums are exact, so replays and bots have it too.
import './widedata.js';
import { Exact as Math } from './exact.js';
import { BLADES } from './data.js';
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
  S.wamb = 0;
  S.wplots = []; // ground that is yours: { x, z, r }
  S.wpals = []; // people you have talked round: { k, x, z, a, t, life, cd, st }
  S.wwaltz = null;
  Object.assign(S.p, {
    wspin: 0,
    wgap: -9,
    wreply: 0,
    wreplyT: 0,
    wpath: null,
    wquiet: 9,
    wown: null,
    wvow: 0,
    wside: 0,
    whigh: 0,
    wwet: 0,
    wup: 0,
    wswapT: 0,
  });
}
// ---------------------------------------------------------------- a cut has been chosen. Returns it, bent
export function swing3(S, c, tg) {
  const p = S.p;
  if (p.mut.ending && p.lastCut && !p.special) {
    // whose turn is it?
    const L = Object.keys(BLADES).filter((k) => k !== p.blade && k !== 'stub'),
      k = L[(p.wend = ((p.wend || 0) + 1) % L.length)],
      o = BLADES[k].combo[BLADES[k].combo.length - 1];
    c = { ...o, pre: Math.min(o.pre, c.pre + 0.05), dmg: Math.max(o.dmg, c.dmg) * 1.12, whose: k };
    if (c.shot) c.shot *= 1.3;
    const g = tg ? hyp(tg.x - p.x, tg.z - p.z) - tg.r - (c.thrust ? 2.1 : 1.2) : 9;
    p.step = clamp(g, 0, c.step + 0.8);
    S.emit('wending', { whose: k });
    if (p.fus.another && tg) {
      const a = ang(tg.x - p.x, tg.z - p.z),
        d = hyp(tg.x - p.x, tg.z - p.z) + 1.5;
      S.wlate.push({ x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d, a: a + Math.PI, c: { ...o, late: 0, call: 0, vault: 0, let: 0, dmg: c.dmg * 0.7 }, t: 0, T: c.pre + c.act + 0.38, last: false, combo: 1 }); // prettier-ignore
      S.emit('wlate', { q: S.wlate[S.wlate.length - 1] });
    }
  }
  if (p.wvow > 0) {
    // everything you did not say
    const n = p.wvow;
    p.wvow = 0;
    c = { ...c, heavy: 1, said: n, dmg: c.dmg * (1 + 0.95 * n), r: c.r + (p.fus.loud ? 0 : 0.35 * n) };
    if (p.fus.loud) c.across = 1;
    S.emit('wsaid', { n });
  }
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
  more3(S, c);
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
// what happens when the blade that counts has gone by. Called from edge3
function more3(S, c) {
  const p = S.p;
  if (c.across)
    S.mine.push({
      shape: { t: 'line', x: p.x, z: p.z, a0: p.a, len: 24, w: 2.2 },
      t: 0,
      T: 0.05,
      dmg: c.dmg * 0.9 * S.dmgK(),
      post: c.dmg * 0.6,
      how: 'tech',
      k: 'wloud',
    });
  if (p.wown) {
    // theirs, going the other way
    const q = p.wown,
      n = p.fus.verbatim ? 3 : 1;
    p.wown = null;
    for (let i = 0; i < n; i++) {
      const a = p.a + (n > 1 ? (i * TAU) / 3 : 0),
        s = { ...q.s, x: p.x, z: p.z, a0: a };
      if (s.t === 'disc') ((s.x += Math.sin(a) * Math.min(2.4, s.r)), (s.z += Math.cos(a) * Math.min(2.4, s.r)));
      S.mine.push({ shape: s, t: 0, T: 0.06 + i * 0.13, dmg: q.dmg, post: q.dmg * 0.8, how: 'tech', k: 'wown' });
    }
  }
  // a cut on your own ground
  const on = S.wplots.filter((q) => hyp(q.x - p.x, q.z - p.z) < q.r + 0.3);
  if (on.length && !c.late)
    for (const q of p.fus.garden ? S.wplots : on.slice(0, 1)) {
      const here = on.includes(q),
        r = c.r * (p.mut.long ? 1.22 : 1);
      S.mine.push({
        shape: here
          ? { t: 'arc', x: p.x, z: p.z, a0: p.a, r: r + 0.2, a: Math.min(6.2, c.a + 0.2) }
          : { t: 'disc', x: q.x, z: q.z, r: q.r + 0.7, a0: 0 },
        t: 0,
        T: 0.17,
        dmg: c.dmg * (here ? 0.75 : 0.6) * S.dmgK(),
        post: c.dmg * 0.35,
        how: 'self',
        k: 'wplot',
      });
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
  if (p.fus.lunch) k *= lunch(p);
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
  if (p.mut.skittle && !c.push && small && S.alive(e) && !(c.hook || c.haul)) {
    e.vx *= c.heavy ? 2.1 : 1.8;
    e.vz *= c.heavy ? 2.1 : 1.8;
    fling(S, e, 0.4);
  }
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
        const m = S.p.mut.skittle ? 1.9 : 1;
        S.hurt(o, 11 * m, 13 * m, a, 'self');
        if (S.p.fus.ninepins && S.alive(o) && !o.master && !o.elite && o.st !== 'broken') S.brk(o);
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
  ground3(S);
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
  stands(S);
  if (S.wpals.length) friends(S);
  if (S.wwaltz) {
    // a step to the side, and it is as if you had stood there and answered
    const q = S.wwaltz;
    S.wwaltz = null;
    const inv = p.inv,
      was = [p.st, p.t, p.vx, p.vz];
    S.foe = q.from;
    S.parried(q.a, q.d);
    if (q.from && S.enemies.includes(q.from)) S.deflected(q.from, { dmg: q.d });
    if (p.fus.trip && q.from && S.alive(q.from) && q.from.st !== 'broken') {
      q.from.post += q.from.postMax * (q.from.master ? 0.2 : 2);
      q.from.postT = 2;
      if (q.from.post >= q.from.postMax) S.brk(q.from);
    }
    [p.st, p.t, p.vx, p.vz] = was;
    p.inv = Math.max(p.inv, inv);
    S.stop = Math.min(S.stop, 0.05);
    S.emit('wwaltz', { x: p.x, z: p.z });
  }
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
export function wounded3(S, d, a) {
  const p = S.p;
  p.wspin = 0;
  if (p.wvow > 0) p.wvow--; // it gets a word out of you
  if (p.fus.raw) {
    S.emit('wraw', { x: p.x, z: p.z });
    for (const e of near(S, p.x, p.z, 9))
      if (!e.master && !e.elite && e.st !== 'broken' && !e.asleep)
        Object.assign(e, { st: 'stag', stagT: 0.8, t: 0, atk: null, y: 0 });
  }
  if (p.mut.bag && (p.bag || 0) > 0 && p.hp < p.max * 0.34) {
    p.bag--;
    S.weat = 1;
    S.heal(p.max * 0.3 + 6);
    S.weat = 0;
    S.emit('wmeal', { left: p.bag });
  }
  void d;
  void a;
}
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

// ================================================================ things that grow
// ---- after a parry
export function parried3(S, a, foe) {
  const p = S.p;
  if (p.mut.borrow && foe && foe.atk && foe.atk.shape) {
    const s = foe.atk.shape,
      dmg = (foe.atk.s.dmg || 10) * 2.1 * S.dmgK();
    p.wown = { s: s.t === 'line' ? { t: 'line', len: Math.min(9, s.len), w: Math.max(1.2, s.w) } : s.t === 'arc' ? { t: 'arc', r: s.r + 0.3, a: s.a } : { t: 'disc', r: s.r }, dmg }; // prettier-ignore
    S.emit('wborrow', { e: foe });
  }
  void a;
}
// ---- dashing into people, and through water
export function dashing3(S) {
  const p = S.p;
  if (p.mut.swap && !(p.wswapT > S.gt))
    for (const e of near(S, p.x, p.z, 0.55)) {
      if (e.master || e.asleep || e.st === 'broken' || e.kup) continue;
      const q = p.wpath || p,
        x = e.x,
        z = e.z;
      p.wswapT = S.gt + 0.3;
      e.x = q.x;
      e.z = q.z;
      e.vx = e.vz = 0;
      e.wstand = S.gt + 0.7; // whatever is coming for you is coming for them
      if (e.st !== 'glint' && e.st !== 'act' && !e.d.heavy && !e.elite)
        Object.assign(e, { st: 'stag', stagT: 0.55, t: 0, atk: null, y: 0 });
      S.emit('wswap', { e, x, z, x0: q.x, z0: q.z });
      if (p.fus.musical)
        for (const o of near(S, p.x, p.z, 8))
          if (o !== e && !o.master && !o.elite && o.st !== 'broken')
            Object.assign(o, { st: 'stag', stagT: 0.9, t: 0, atk: null, y: 0 });
      break;
    }
  if (p.mut.wade) {
    const q = S.wst.find((o) => o.k === 'pool' && o.own && !o.gone && hyp(o.x - p.x, o.z - p.z) < o.r);
    if (q && p.fus.spring) {
      q.gone = 1;
      S.shots.push({
        x: p.x,
        z: p.z,
        a: p.da,
        v: 13,
        dmg: 26 * S.dmgK(),
        post: 24,
        own: 1,
        wave: 1,
        t: 0,
        r: 1.8,
        hits: new Set(),
        wash: 1,
      });
      S.emit('wspring', { x: q.x, z: q.z, i: q.i });
    }
  }
}
// ---- a blow that lands where somebody else is standing for you
function stands(S) {
  const p = S.p;
  for (const e of S.enemies) {
    if (!(e.wstand > S.gt) || !S.alive(e)) continue;
    for (const o of S.enemies)
      if (o !== e && o.st === 'act' && o.atk && o.atk.shape && !o.atk.wgot && S.inShape(o.atk.shape, e.x, e.z, e.r)) {
        o.atk.wgot = 1;
        S.emit('wmeant', { e });
        S.hurt(e, o.atk.s.dmg * o.dmgK * 2.6, 30, ang(e.x - o.x, e.z - o.z), 'tech');
        if (!S.alive(e)) break;
      }
  }
  void p;
}
// ---- arts
export const cheap = (S) => S.p.mut.change && S.p.meter >= 0.5;
// true: this one has been paid for some other way
export function pays(S) {
  const p = S.p;
  if (!p.mut.change) return false;
  p.wcop = (p.wcop || 0) + 1;
  if (p.fus.coppers && p.wcop % 3 === 0) {
    S.wwhole = 1;
    S.emit('wwhole', {});
    return true;
  }
  p.meter = Math.max(0, p.meter - 0.5);
  return true;
}
export const small = (S) => (S.p.mut.change && !S.wwhole ? 0.58 : ((S.wwhole = 0), 1));
export function vow(S) {
  const p = S.p;
  if (!p.mut.vow) return false;
  const n = Math.floor(p.meter);
  if (n < 1) {
    S.emit('empty', {});
    return true;
  }
  p.meter -= n;
  p.wvow = Math.min(6, p.wvow + n);
  p.st = 'cast';
  p.t = 0.14;
  S.emit('wvowed', { n: p.wvow });
  return true;
}
// ---- eating
export const ROOMFOR = (p) => (p.fus.lunch ? 5 : 3);
// a meal that is being kept is not a meal yet
export function kept(S) {
  return !!(S.p.mut.bag && S.wbite && !S.weat);
}
export function ate3(S, e) {
  const p = S.p;
  if (p.mut.bag) {
    if ((p.bag || 0) < ROOMFOR(p)) {
      p.bag = (p.bag || 0) + 1;
      S.emit('wpacked', { n: p.bag });
    } else ((S.weat = 1), S.heal(8), (S.weat = 0));
  }
  if (p.mut.wade) puddle(S, e);
}
export const lunch = (p) => (p.fus.lunch ? 1 + 0.12 * (p.bag || 0) : 1);
const puddle = (S, e) => {
  const L = S.wst.filter((q) => q.own && !q.gone);
  if (L.length > 4) L[0].gone = 1;
  S.wst.push({ k: 'pool', x: e.x, z: e.z, r: 1.55, t: 0, own: 1, i: 100 + (S.wpi = (S.wpi || 0) + 1) });
  S.emit('wpool', { x: e.x, z: e.z });
};
export function killed3(S, e) {
  if (S.p.mut.wade && !e.left) puddle(S, e);
}
// ---- broken, and left alone
export function broke3(S, e) {
  if (e.wbumped && S.p.fus.ninepins) e.wbumped = 0;
}
// it is getting up. True: on your side
export function round3(S, e) {
  const p = S.p;
  if (!p.mut.stray || e.master || e.elite || e.d.nurse || e.d.pop) return false;
  const max = p.fus.school ? 3 : 1;
  if (S.wpals.length >= max) S.wpals.shift();
  S.wpals.push({
    id: e.id,
    k: e.k,
    x: e.x,
    z: e.z,
    a: e.a,
    t: 0,
    life: p.fus.school ? 1e9 : 22,
    cd: 0.6,
    st: 'idle',
    st0: 0,
    dmg: 13 + 5 * S.floor,
    sp: Math.max(3.4, e.d.speed),
  });
  Object.assign(e, { st: 'dead', left: 1, t: 9, atk: null, wround: 1 });
  S.emit('wround', { x: e.x, z: e.z });
  return true;
}
function friends(S) {
  for (const q of S.wpals) {
    q.t += DT;
    q.cd -= DT;
    q.st0 += DT;
    if (q.st === 'cut' && q.st0 > 0.3) q.st = 'idle';
    let b = null,
      bd = 14;
    for (const e of S.enemies)
      if (S.alive(e) && !e.asleep && !e.kup) {
        const d = hyp(e.x - q.x, e.z - q.z);
        if (d < bd) ((bd = d), (b = e));
      }
    const g = b || { x: S.p.x - 1.6, z: S.p.z + 1, r: 0 },
      d = hyp(g.x - q.x, g.z - q.z),
      want = b ? b.r + 1.15 : 0.5,
      a = ang(g.x - q.x, g.z - q.z);
    q.mv = 0;
    if (q.st === 'idle' && d > want) {
      const v = Math.min(d - want, q.sp * DT);
      q.x += Math.sin(a) * v;
      q.z += Math.cos(a) * v;
      q.a += clamp(wrap(a - q.a), -0.2, 0.2);
      q.mv = q.sp;
    }
    if (b && q.cd <= 0 && d < want + 0.5) {
      q.cd = 1.15;
      q.st = 'cut';
      q.st0 = 0;
      q.a = a;
      S.emit('wpalcut', { q, x: q.x, z: q.z, a });
      S.hurt(b, q.dmg, q.dmg * 0.8, a, 'self');
    }
  }
  S.wpals = S.wpals.filter((q) => q.t < q.life);
}
// ---- a piece of ground
function ground3(S) {
  const p = S.p;
  if (!p.mut.plot) return;
  if (p.stood > 0.95 && S.state === 'fight' && !S.wplots.some((q) => hyp(q.x - p.x, q.z - p.z) < 1.2)) {
    S.wplots.push({ x: p.x, z: p.z, r: 2.3, t: 0 });
    if (S.wplots.length > (p.fus.garden ? 3 : 1)) S.wplots.shift();
    S.emit('wplot', { x: p.x, z: p.z });
  }
}
// ---- cutting your own things out of the air
export function keepUp(S, c, reach) {
  const p = S.p;
  if (!p.mut.volley) return;
  for (const s of S.shots.slice())
    if (s.own && !s.dead && !s.wave && !s.rally && s.t > 0.1 && !(s.whit > S.gt) && hyp(s.x - p.x, s.z - p.z) < reach + 0.7) {
      const t = S.target(16, p.a) || S.target();
      s.whit = S.gt + 0.25;
      s.up = (s.up || 0) + 1;
      if (s.up > 6) continue;
      Object.assign(s, {
        t: 0,
        dmg: s.dmg * 1.35 + 4,
        post: (s.post || 5) * 1.25 + 2,
        home: t,
        a: t ? toward(s, t) : p.a,
        v: Math.min(24, s.v + 2.5),
        second: 0,
        no: 0,
      });
      S.gain(0.05);
      S.emit('wvolley', { x: s.x, z: s.z, n: s.up });
      if (p.fus.rally && s.up < 4) S.shots.push({ ...s, a: s.a + 0.6, t: 0, up: 5, dmg: s.dmg * 0.7, hits: undefined });
    }
}
