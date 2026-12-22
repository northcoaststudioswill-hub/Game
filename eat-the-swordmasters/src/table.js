// The long table: course after course until you cannot get up. No DOM. Each course is an ordinary start for the ring, so it can be
// watched back or sent like any other. Between courses there are three cards: who is next, one thing that will not be quite right, and
// what you get for it. What is not quite right stays that way for a while, so every sitting turns strange in its own order.
import { isCoast } from './roaddata.js';
import { MASTERS, MUTATIONS, DEEP, TECHS, LESSONS, BLADES } from './data.js';
import { waves } from './run.js';
import { mendStart, mendBody } from './replay.js';
import { mendTwists } from './ring.js';
import { fuse } from './forge.js';
const M = Object.keys(MASTERS).filter((k) => k !== 'first' && !isCoast(k)); // the coast is a long way to come for supper
// c: how unkind it is, 1 to 3 (below nought it is a kindness). once: only for the one course. on: does it make sense now
export const ODD = [
  { id: 'feint', c: 2, from: 2, name: 'They pretend', desc: 'The wind-up comes first, and the blow second.', add: (t) => (t.feint = Math.min(0.8, (t.feint || 0) + 0.35)), on: (t) => (t.feint || 0) < 0.7 },
  { id: 'crown', c: 2, from: 3, name: 'Crowns', desc: 'Everyone has found one. Their blows come twice, or burn, or make rings.', add: (t, r) => (t.crown = ['kindled', 'echoing', 'tidal'][Math.floor(r() * 3)]), on: (t) => !t.crown },
  { id: 'shells', c: 1, from: 1, name: 'Falling shells', desc: 'They land on everybody.', add: (t) => (t.haz = t.haz ? 'all' : 'shells'), on: (t) => t.haz !== 'all' && t.haz !== 'shells' },
  { id: 'threads', c: 1, from: 2, name: 'Tight threads', desc: 'One goes taut across the room now and then.', add: (t) => (t.haz = t.haz ? 'all' : 'threads'), on: (t) => t.haz !== 'all' && t.haz !== 'threads' },
  { id: 'flood', c: 1, from: 2, name: 'The water comes up', desc: 'You slide, and heavy blows make waves.', add: (t) => (t.flood = 1), on: (t) => !t.flood },
  { id: 'quick', c: 2, from: 4, name: 'A shorter breath', desc: 'The glint is a tenth shorter.', add: (t) => (t.glint = Math.round((t.glint || 1) * 90) / 100), on: (t) => (t.glint || 1) > 0.68 },
  { id: 'turns', c: 3, from: 4, name: 'Nobody waits', desc: 'One more of them may swing at the same time.', add: (t) => (t.turns = (t.turns || 1) + 1), on: (t) => (t.turns || 1) < 4 },
  { id: 'drain', c: 2, from: 3, name: 'A slow leak', desc: 'You lose a little health all the time.', add: (t) => (t.drain = (t.drain || 0) + 0.5), on: (t) => (t.drain || 0) < 2 },
  { id: 'red', c: 3, from: 2, once: 1, name: 'Nothing gold', desc: 'For one course, all of it is red.', add: (t) => (t.red = 1), on: () => true },
  { id: 'dark', c: 2, from: 3, once: 1, name: 'Somebody has the lamp', desc: 'For one course, you can only see the glint.', add: (t) => (t.dark = 1), on: () => true },
  { id: 'swords', c: 1, from: 3, name: 'Pass the sword', desc: 'Each time one of them falls over, you are handed a different one.', add: (t) => (t.swords = 1), on: (t) => !t.swords },
  { id: 'talk', c: 1, from: 1, name: 'Conversation', desc: 'They will not stop talking. It gets in the way.', add: (t) => (t.talk = 1), on: (t) => !t.talk },
  { id: 'crowd', c: 3, from: 6, name: 'Shared recipes', desc: 'Every master knows everybody else’s cuts.', add: (t) => (t.crowd = 1), on: (t) => !t.crowd },
  { id: 'rise', c: 2, from: 3, name: 'Second helpings', desc: 'Whatever you do not eat gets up again, once.', add: (t) => (t.rise = 1), on: (t) => !t.rise },
  { id: 'gold', c: -1, from: 5, once: 1, name: 'Good manners', desc: 'For one course, none of it is red.', add: (t) => (t.gold = 1), on: () => true },
  { id: 'none', c: 0, from: 1, name: 'Nothing odd', desc: 'Just people, and swords.', add: () => 0, on: () => true },
]; // prettier-ignore
export const ODDS = Object.fromEntries(ODD.map((o) => [o.id, o]));
// what you can be given. v: what it is worth, set against how unkind the card is
const GIFTS = {
  heal: { v: 1, name: () => 'A long drink', desc: () => 'Heal more than half.' },
  whet: { v: 1, name: () => 'The whetstone', desc: () => 'Your blade cuts 12% harder.' },
  max: { v: 1, name: () => 'Something round', desc: () => '+25 maximum health.' },
  mut: { v: 1, name: (g) => mutOf(g.of).name, desc: (g) => mutOf(g.of).desc },
  deep: { v: 3, name: (g) => mutOf(g.of).name, desc: (g) => mutOf(g.of).desc },
  art: { v: 2, name: (g) => TECHS[g.of].name, desc: (g) => TECHS[g.of].desc },
  lesson: { v: 2, name: (g) => LESSONS[g.of].name, desc: (g) => LESSONS[g.of].desc },
  charge: { v: 1, name: () => 'A bigger ink sac', desc: () => 'You hold one more art charge.' },
};
const mutOf = (id) => [...MUTATIONS, ...DEEP].find((m) => m.id === id) || { name: 'Something', desc: '' };
export const giftName = (g) => GIFTS[g.k].name(g);
export const giftDesc = (g) => GIFTS[g.k].desc(g);
// chance that belongs to the sitting, so the same seed lays the same table
function dice(T) {
  return () => {
    let t = (T.r = (T.r + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// o: { seed, blade, know, form, diff, open: which locked growths this player has found }
export function sit(o = {}) {
  const T = {
    v: 1,
    seed: o.seed | 0,
    r: o.seed | 0,
    n: 0,
    diff: o.diff || 'swim',
    p: {
      ...mendBody({ blade: o.blade, know: o.know, form: o.form }),
      max: 100,
      hp: 100,
      meter: 1,
      meterMax: 3,
      whet: 0,
      fus: {},
    },
    tw: {},
    odd: [],
    ate: [],
    lock: o.open || [],
  };
  T.cards = deal(T);
  return T;
}
// How hard course n is. It never stops rising, and rises a little faster each time, so nobody eats for ever
export const heat = (n) => Math.round((0.1 + 0.25 * (n - 1) + 0.017 * (n - 1) * (n - 1)) * 100) / 100;
export const isMaster = (n) => n % 3 === 0;
function who(T, n, r, had) {
  if (isMaster(n)) {
    const k = n < 24 ? (n === 12 || n === 18 ? 2 : 1) : n < 33 ? 2 : 3,
      L = [],
      pool = M.concat(n > 11 ? ['first'] : [], 'pell').filter((m) => !(T.ate || []).slice(-3).includes(m) && !had.includes(m));
    while (L.length < k && pool.length) L.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    return L;
  }
  const f = Math.min(3, Math.floor(n / 3.2)),
    W = waves(r, f, n % 3, n > 4 && r() < 0.35 ? 'elite' : 'hunt');
  return n > 13 && r() < 0.5 ? [...W.slice(0, 1), [M[Math.floor(r() * M.length)]]] : W.slice(0, n < 3 ? 2 : 3);
}
function deal(T) {
  const r = dice(T),
    n = T.n + 1,
    pick = (L) => L[Math.floor(r() * L.length)],
    out = [],
    odd = ODD.filter((o) => o.from <= n && o.on(T.tw) && (o.c || n < 3 || r() < 0.3)),
    gifts = Object.keys(GIFTS),
    free = (L) => L.filter((m) => !T.p.mut[m.id] && m.id !== 'share' && (!m.lock || T.lock.includes(m.lock)));
  for (let i = 0; i < 3; i++) {
    const o = odd.length ? odd.splice(Math.floor(r() * odd.length), 1)[0] : ODDS.none,
      want = o.c >= 3 ? 3 : o.c === 2 ? 2 : 1;
    let k = pick(gifts.filter((g) => GIFTS[g].v === want && !out.some((c) => c.gift.k === g && g !== 'mut'))) || 'mut';
    // one of the three always mends you
    if (i === 2 && !out.some((c) => c.gift.k === 'heal')) k = 'heal';
    const g = { k };
    if (k === 'mut' || k === 'deep') {
      const L = free(k === 'mut' ? MUTATIONS : DEEP).filter((m) => !out.some((c) => c.gift.of === m.id));
      L.length ? (g.of = pick(L).id) : (g.k = 'whet');
    }
    if (k === 'art') {
      const L = Object.keys(TECHS).filter((q) => !T.p.techs.includes(q));
      L.length ? (g.of = pick(L)) : (g.k = 'charge');
    }
    if (k === 'lesson') {
      const L = Object.keys(LESSONS).filter((q) => !T.p.lesson[q]);
      L.length ? (g.of = pick(L)) : (g.k = 'max');
    }
    out.push({
      foes: who(
        T,
        n,
        r,
        out.flatMap((c) => c.foes),
      ),
      odd: o.id,
      gift: g,
    });
  }
  return out;
}
// the start of the course on a card
export function course(T, i) {
  const c = T.cards[i],
    n = T.n + 1,
    r = dice({ r: (T.seed ^ (n * 7919 + i * 104729)) | 0 }),
    t = { ...T.tw };
  ODDS[c.odd].add(t, dice({ r: (T.seed ^ (n * 7919)) | 0 }));
  const tw = { ...t, deep: n };
  tw.glint = Math.round((t.glint || 1) * Math.max(0.72, 1 - 0.006 * n) * 1000) / 1000;
  if (!isMaster(n)) tw.turns = Math.max(tw.turns || 0, n > 3 ? 2 : 1);
  const lone = isMaster(n) && c.foes.length > 1;
  if (lone) tw.hpK = 0.75;
  return mendStart({ k: 'r', row: 'table', foes: c.foes, f: heat(n), seed: Math.floor(r() * 2e9), diff: T.diff, p: T.p, tw });
}
// the course is over and you are still sitting up. sim: how it ended
export function served(T, i, sim) {
  const c = T.cards[i],
    o = ODDS[c.odd],
    p = T.p,
    q = sim.p;
  T.n++;
  T.ate.push(...c.foes.flat().filter((k) => M.includes(k)));
  if (!o.once && o.id !== 'none') T.odd.push([o.id, T.n]);
  // after a master the oldest of it is cleared away
  T.gone = isMaster(T.n) && T.odd.length > 2 ? T.odd.shift()[0] : null;
  T.tw = {};
  for (const [k, at] of T.odd) ODDS[k].add(T.tw, dice({ r: (T.seed ^ (at * 7919)) | 0 }));
  Object.assign(p, { hp: Math.max(1, Math.round(q.hp)), meter: Math.round(q.meter * 100) / 100, blade: q.blade, tech: q.tech, ate: q.ate, saved: 0 });
  const heal = (n) => (p.hp = Math.min(p.max, p.hp + Math.round(n)));
  heal(p.max * (isMaster(T.n) ? 0.4 : 0.14));
  take(p, c.gift, heal);
  fuse(p);
  T.cards = deal(T);
  return T;
} // prettier-ignore
function take(p, g, heal) {
  if (g.k === 'heal') heal(p.max * 0.55);
  if (g.k === 'whet') p.whet++;
  if (g.k === 'max' || g.of === 'stomach') ((p.max += g.k === 'max' ? 25 : 30), heal(30));
  if (g.k === 'charge') ((p.meterMax = Math.min(7, p.meterMax + 1)), (p.meter = Math.min(p.meterMax, p.meter + 1)));
  if (g.k === 'mut' || g.k === 'deep') p.mut[g.of] = 1;
  if (g.k === 'art') ((p.techs = [...p.techs, g.of]), (p.tech = g.of));
  if (g.k === 'lesson') {
    p.lesson[g.of] = 1;
    if (g.of === 'abbot') ((p.max += 40), heal(40));
  }
}
// what a sitting is, from storage, or null
export function mendTable(T) {
  if (!T || typeof T !== 'object' || !Array.isArray(T.cards) || !Number.isFinite(T.n) || !Number.isFinite(T.seed)) return null;
  const ok = T.cards.length === 3 && T.cards.every((c) => c && Array.isArray(c.foes) && ODDS[c.odd] && c.gift && GIFTS[c.gift.k] && (!c.gift.of || mutOf(c.gift.of).desc || TECHS[c.gift.of] || LESSONS[c.gift.of])); // prettier-ignore
  if (!ok) return null;
  const p = { ...mendBody(T.p) };
  if (!BLADES[p.blade]) return null;
  p.fus = p.fus || {};
  const strs = (L) => (Array.isArray(L) ? L.filter((s) => typeof s === 'string') : []);
  const q = { ...T, p, tw: mendTwists(T.tw || {}), odd: (Array.isArray(T.odd) ? T.odd : []).filter((q) => Array.isArray(q) && ODDS[q[0]] && Number.isFinite(q[1])), ate: strs(T.ate), lock: strs(T.lock), n: T.n | 0, r: T.r | 0 };
  try {
    return [0, 1, 2].every((i) => course(q, i)) ? q : null;
  } catch (e) {
    return null;
  }
} // prettier-ignore
