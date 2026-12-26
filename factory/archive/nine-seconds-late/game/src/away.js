// What happened while you were gone. settle() is a pure function of (base, from, to): no clock, no G, no dice
// that cannot be rolled again. The same absence always tells the same story, on every client.
import { G } from './state.js';
import { db } from './store.js';

const H = 3600e3;
export const RULES = {
  fuelPerHour: 1,             // coolant burned by a hearth
  maxFuel: 24,
  rotHours: 36,               // an unfed structure goes from whole to gone in this long
  raidEvery: 5 * H,           // away; the first one uses base.nextRaid
  raidCap: 3,                 // a fortnight's holiday costs three raids, not seventy
  awayMin: 10 * 60e3,         // shorter absences are settled silently
};
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const dice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const N = (v, d = 0) => (Number.isFinite(v) ? v : d);
export const NAMES = { wall: 'hull panel', door: 'hatch', hearth: 'reactor', recorder: 'recorder', locker: 'locker', lamp: 'floodlight' };
export const side = (p, b) => { const dx = p.x - b.x, dz = p.z - b.z; return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'East' : 'West') : (dz > 0 ? 'South' : 'North'); };

/** One raid on paper. Mutates pieces[].hp. */
export function fightRaid(pieces, b, at, roll) {
  const alive = pieces.filter((p) => p.hp > 0), sentries = alive.filter((p) => p.type === 'recorder' && p.rec);
  const n = 2 + Math.min(4, Math.floor(alive.length / 5));
  const hearth = alive.find((p) => p.type === 'hearth') || b;
  // A sentry with a good recording (score 100) drops about two and a half raiders.
  let kills = 0; const by = [];
  for (const s of sentries.slice(0, 3)) { const k = Math.min(n - kills, Math.floor(N(s.rec.score, 30) / 100 * 2.6 + roll() * .8)); kills += k; if (k > 0) by.push(k); }
  let left = n - kills, dmg = left * 55; const lost = [], hit = []; let stolen = 0;
  const angle = roll() * Math.PI * 2, from = { x: b.x + Math.sin(angle) * 40, z: b.z + Math.cos(angle) * 40 };
  const order = alive.filter((p) => p !== hearth).sort((p, q) => Math.hypot(p.x - from.x, p.z - from.z) - Math.hypot(q.x - from.x, q.z - from.z));
  for (const p of order.length ? order : [hearth]) {
    if (dmg <= 0) break;
    const d = Math.min(dmg, p.hp); p.hp -= d; dmg -= d; hit.push(p);
    if (p === hearth && p.hp <= 0) p.hp = 1;                   // the reactor can be gutted, never erased, by a raid you did not see
    if (p.type === 'locker' && p.hp <= 0) { p.hp = 1; stolen += Math.floor(N(p.scrap) / 2); p.scrap = N(p.scrap) - Math.floor(N(p.scrap) / 2); }   // forced open: they take half
    if (p.hp <= 0) lost.push(p);
  }
  return { at, n, kills, lost, hit, stolen };
}

/** (base, from, to) -> {base, log, raids, kills, lost, burned, ranOut}. `base` is a copy. */
export function settle(base, from, to) {
  const b = { ...base }, list = Object.entries(base.pieces || {}).filter(([, p]) => p && !p.deleted).map(([id, p]) => ({ ...p, id, hp: N(p.hp, 1) }));
  const span = Math.max(0, Math.min(to - from, 60 * 24 * H));  // a clock set back is no time at all; a year is two months
  const end = from + span, log = [], hearth = list.find((p) => p.type === 'hearth');
  const fuel = hearth ? Math.max(0, Math.min(RULES.maxFuel, N(b.fuel))) : 0;
  const lasts = fuel / RULES.fuelPerHour * H, dry = from + lasts;
  const burned = Math.min(fuel, span / H * RULES.fuelPerHour);
  b.fuel = fuel - burned;
  if (hearth && fuel > 0 && dry < end) log.push({ at: dry, text: 'Reactor out of coolant. Site losing heat.' });

  // events in time order: rot runs between raids
  let clock = from, raids = 0, kills = 0; const lost = [];
  const rot = (until) => {
    const cold = Math.max(0, until - Math.max(clock, dry)); 
    if (cold > 0) for (const p of list) if (p.hp > 0 && p.type !== 'hearth') {
      if (p.type === 'locker') { p.hp = Math.max(1, p.hp - N(p.maxHp, 100) / (RULES.rotHours * H) * cold); continue; }   // cold does not empty a locker
      const rate = N(p.maxHp, 100) / (RULES.rotHours * H), dies = p.hp / rate;
      if (dies <= cold) { lost.push(p); log.push({ at: Math.max(clock, dry) + dies, text: `${side(p, b)} ${NAMES[p.type] || 'piece'} failed in the cold.` }); p.hp = 0; } else p.hp -= rate * cold;
    }
    clock = Math.max(clock, until);
  };
  const roll = dice(hash(String(b.owner || '') + Math.round(from / 1000)));
  let next = Math.max(from, N(b.nextRaid, from + 2 * H));
  while (hearth && next <= end && raids < RULES.raidCap) {
    rot(next);
    const r = fightRaid(list, b, next, roll); raids++; kills += r.kills; lost.push(...r.lost);
    log.push({ at: next, text: `Raid: ${r.n} hostiles.` + (r.kills ? ` Your sentry stopped ${r.kills === r.n ? 'all of them' : r.kills}.` : ' No sentry answered.') + r.lost.map((p) => ` ${side(p, b)} ${NAMES[p.type]} lost.`).join('') + (!r.lost.length && r.hit.length ? ` ${side(r.hit[0], b)} ${NAMES[r.hit[0].type]} damaged.` : '') + (r.stolen ? ` They took ${r.stolen} scrap from the locker.` : '') });
    next += RULES.raidEvery * (.8 + roll() * .5);
  }
  rot(end);
  b.nextRaid = raids ? Math.max(next, end + 6 * 60e3) : N(b.nextRaid, end + 2 * H);
  b.t = to >= from ? to : from;
  b.pieces = { ...base.pieces };
  for (const p of list) { const old = base.pieces[p.id]; if (old.hp !== p.hp || old.scrap !== p.scrap) b.pieces[p.id] = { ...old, ...(p.type === 'locker' ? { scrap: N(p.scrap) } : {}), hp: Math.round(p.hp * 10) / 10, v: N(old.v) + 1, ...(p.hp <= 0 ? { deleted: true, rec: undefined, hp: 0 } : {}) }; }
  log.sort((x, y) => x.at - y.at);
  return { base: b, log, raids, kills, lost: lost.length, burned: Math.round(burned * 10) / 10, dry: !!hearth && b.fuel <= 0, standing: list.filter((p) => p.hp > 0).length };
}

/** Settles the player's own base up to now, stores it, and returns a report worth reading (or null). */
export function settleAway(now = Date.now()) {
  const base = db.base(), last = db.lastSeen, gone = last ? now - last : 0;
  let r = null;
  if (base) {
    const from = Math.min(N(base.t, now), now);                // a base stamped in the future waits, it does not rewind
    r = settle(base, from, now);
    db.setBase({ pieces: r.base.pieces, fuel: r.base.fuel, nextRaid: r.base.nextRaid, t: now });
  }
  if (!last || gone < RULES.awayMin) return null;
  const news = db.news(last, 5), welded = news.filter((n) => n.kind === 'closed').length;
  const mine = db.echoes({ mineOnly: true });
  return { gone, from: last, to: now, base: r && { raids: r.raids, kills: r.kills, lost: r.lost, burned: r.burned, dry: r.dry, standing: r.standing, fuel: r.base.fuel }, log: r ? r.log.slice(-7) : [], news, welded, echoes: mine.length, scrapOut: mine.reduce((s, e) => s + e.scrap, 0), name: G.player?.name || '' };
}
