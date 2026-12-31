// The world without you. Owner: castellan. Pure: works on the W it is given, no scene, no G, and every die is
// seeded from the clock, so the same absence always tells the same story.
import { itemName } from './items.js';
import { FEED, ROT, PIECE } from './economy.js';
export const HOUR = 3600e3;
export { FEED, ROT };
const GRACE = 2 * HOUR, RAID_CAP = 3, TIERED = { foundation: 1, wall: 1, doorway: 1, door: 1, roof: 1 };
const PART = { foundation: 'The foundation', wall: 'A wall', doorway: 'The doorway', door: 'The door', roof: 'The roof', crate: 'The storage crate', box: 'The claim box', bed: 'Your sleeping bag', bench: 'The workbench', light: 'The floodlight' };

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export const dice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mine = (W, plot) => Object.values(W.pieces).filter((p) => p.plot === plot);
const claimBox = (W, plot) => { const p = mine(W, plot).find((q) => q.k === 'box'); return p ? W.boxes[p.id] : null; };

/** What the claim box eats per hour: {wood, stone, metal}. */
export function hunger(W, plot) { return {};   // nothing rots on this boat: what you lose, somebody took
  const need = {}; for (const p of mine(W, plot)) if (TIERED[p.k]) { const [i, n] = FEED[p.tier || 0]; need[i] = (need[i] || 0) + n; } return need; }
/** Hours until something in this plot starts to rot. Infinity with nothing built. */
export function hoursLeft(W, plot) { const need = hunger(W, plot), b = claimBox(W, plot); let h = Infinity; for (const i in need) h = Math.min(h, b ? ((b.inv[i] || 0) - (b.due?.[i] || 0)) / need[i] : 0); return Math.max(0, h); }

/** Feeds and rots one plot from one time to another. Returns the pieces that fell: [{piece, t}]. Used live every minute and once on return. */
export function upkeep(W, plot, from, to) { return [];
  const span = Math.max(0, to - from) / HOUR, need = hunger(W, plot), b = claimBox(W, plot), bare = {}, fell = [];
  if (!span) return fell;
  for (const i in need) {
    if (!b) { bare[i] = 0; continue; }
    b.due ||= {}; const owe = (b.due[i] || 0) + need[i] * span, have = b.inv[i] || 0, pay = Math.min(have, Math.floor(owe));
    bare[i] = Math.max(0, (have - (b.due[i] || 0)) / need[i]);                                  // hours the store lasts
    if (pay) { b.inv[i] = have - pay; if (!b.inv[i]) delete b.inv[i]; } b.due[i] = have > owe ? owe - pay : 0;
  }
  for (const p of mine(W, plot)) {
    if (!TIERED[p.k]) continue; const [i] = FEED[p.tier || 0], start = Math.max(from + bare[i] * HOUR, (p.at || 0) + GRACE), dry = (to - start) / HOUR; if (dry <= 0) continue;
    const rate = p.maxHp / ROT[p.tier || 0], dies = p.hp / rate;
    if (dies <= dry) fell.push({ piece: p, t: start + dies * HOUR }); else p.hp -= rate * dry;
  }
  return fell.sort((x, y) => x.t - y.t);
}

const sum = (inv) => Object.entries(inv).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([i, n]) => `${n} ${itemName(i).toLowerCase()}`).join(', ');
/**
 * Everything between leaving and coming back. me: {plot, inv, food, x, z, sheltered}. rivals: [{plot, name, inv}].
 * remove(piece) must take a piece out of the world, with whatever it held up. Returns [{t, s}], oldest first.
 */
export function settle(W, me, from, to, rivals = [], remove = (p) => { delete W.pieces[p.id]; }, voice = {}) {
  const log = [], say = (t, s) => log.push({ t, s }); to = Math.min(to, from + 90 * 24 * HOUR); if (!(to > from)) return log;
  const roll = dice(hash(me.plot + ':' + Math.round(from / 1000))), who = () => rivals.map((r) => ({ r, s: (voice.raidWish?.(r.plot, me.plot, true) ?? 0) + roll() * .7 })).sort((a, b) => b.s - a.s)[0].r;   // whoever has the best reason, mostly
  const told = (kind, r, plain) => voice.told?.(kind, r.plot) || `${r.name}, bay ${r.plot}, ${plain}`;
  let clock = from, fed = hoursLeft(W, me.plot); const some = mine(W, me.plot).some((p) => TIERED[p.k]);
  if (some && fed < (to - from) / HOUR) say(from + fed * HOUR, claimBox(W, me.plot) ? 'The claim box ran empty. Everything you built started to rot' : 'Nothing feeds this place. It started to rot');
  let rotted = 0; const rot = (until) => { for (const f of upkeep(W, me.plot, clock, until)) if (W.pieces[f.piece.id]) { if (rotted++ < 4) say(f.t, `${PART[f.piece.k]} came down`); remove(f.piece); } clock = until; };

  let t = from + (2.5 + roll() * 3) * HOUR, raids = 0;
  while (t < to && raids < RAID_CAP && rivals.length) {
    rot(t); const r = who(), door = mine(W, me.plot).filter((p) => p.k === 'door').sort((a, b) => a.hp - b.hp)[0], key = r.inv?.['tag:' + me.plot];
    const crates = Object.values(W.boxes).filter((b) => b.plot === me.plot && b.k === 'crate'), shut = mine(W, me.plot).some((p) => p.k === 'wall');
    if (door || shut || crates.length) {
      raids++; const tier = door ? door.tier || 0 : 0, why = voice.because?.(r.plot, me.plot) || ''; let inside = !door || key || roll() < [.85, .5, .2][tier];
      if (door && key) say(t, told('key', r, 'let themselves in with your own key'));
      else if (door && inside) { say(t, told('broke', r, 'broke through your door')); remove(door); }
      else if (door) { door.hp = Math.max(1, door.hp * .45); say(t, told('failed', r, 'went at your door and gave up')); }
      if (inside) {
        if (!door) say(t, told('open', r, 'walked in. There was no door'));
        const took = {}; for (const b of crates) { const p = voice.pickings?.(r.plot, b.inv, roll); for (const i in b.inv) { const n = p ? p[i] || 0 : Math.ceil(b.inv[i] * (.4 + roll() * .3)); if (n) took[i] = (took[i] || 0) + n; if (!(b.inv[i] -= n)) delete b.inv[i]; } }
        if (Object.keys(took).length) {
          const shelf = Object.values(W.boxes).find((b) => b.plot === r.plot && b.k === 'crate'), into = shelf ? shelf.inv : r.inv; if (into) for (const i in took) into[i] = (into[i] || 0) + took[i];
          say(t + 1, `They took ${sum(took)}. ${shelf ? `It is in a crate at bay ${r.plot}` : `${r.name} is carrying it`}`);
        } else say(t + 1, 'Nothing in there worth carrying');
        if (why) say(t + 2, why); voice.settled?.(r.plot, me.plot);
      }
    }
    t += (5 + roll() * 4) * HOUR;
  }
  rot(to);
  if (rotted > 4) say(to - 1, `${rotted - 4} more pieces came down`);
  if (!me.sheltered && rivals.length && to - from > 1.5 * HOUR) {                                // asleep in the open
    const r = who(), took = {}; for (const i in me.inv) if (i !== 'rock' && !i.startsWith('tag:') && me.inv[i] > 1) { const n = Math.floor(me.inv[i] / 2); took[i] = n; me.inv[i] -= n; if (r.inv) r.inv[i] = (r.inv[i] || 0) + n; }
    if (Object.keys(took).length) say(from + (1 + roll()) * HOUR, told('asleep', r, 'found you asleep in the open and took half of what you had'));
  }
  if (Number.isFinite(me.food)) me.food = Math.max(Math.min(me.food, 25), me.food - (to - from) / HOUR * 8);
  // the others kept at it: a door here, a wall there
  for (const r of rivals) { const n = Math.min(12, Math.floor((to - from) / HOUR / 2)); let up = 0; for (const p of mine(W, r.plot).sort((a, b) => (b.k === 'door') - (a.k === 'door'))) if (up < n && TIERED[p.k] && (p.tier || 0) < 1 && roll() < .7) { p.tier = 1; p.maxHp = PIECE[p.k].hp[1]; p.hp = p.maxHp; up++; } if (up > 3) say(from + (.3 + roll() * .6) * (to - from), `${r.name}, bay ${r.plot}, rebuilt in alloy`); }
  return log.sort((a, b) => a.t - b.t);
}

/**
 * One crossing without you. Whoever has the best reason tries your cabin first; most stop at two. Seeded, so the same night
 * tells the same story. me: {plot}, crew: bots that are aboard. Returns [{s, bad}] for the sheet you read on the beach.
 */
export function crossing(W, me, crew, voice = {}, remove = (p) => { delete W.pieces[p.id]; }, seed = Date.now()) {
  const roll = dice(hash(me.plot + ':' + seed)), out = [], mineP = () => Object.values(W.pieces).filter((p) => p.plot === me.plot), told = (k, r, plain) => voice.told?.(k, r.plot) || `${r.name}, bay ${r.plot}, ${plain}`;
  const list = crew.map((r) => ({ r, s: (voice.raidWish?.(r.plot, me.plot, true) ?? 0) + roll() * .5 })).sort((a, b) => b.s - a.s).filter((q, i) => i < 2 && q.s > .45);
  for (const { r } of list) {
    const door = mineP().filter((p) => p.k === 'door').sort((a, b) => a.hp - b.hp)[0], crates = Object.values(W.boxes).filter((b) => b.plot === me.plot && b.k === 'crate'); if (!mineP().length) break;
    const key = (r.inv?.['tag:' + me.plot] || 0) > 0, in_ = !door || key || roll() < [.6, .3, .08][door.tier || 0];
    out.push({ s: !door ? told('open', r, 'walked in') : key ? told('key', r, 'used your key') : in_ ? told('broke', r, 'broke your door') : told('failed', r, 'could not get in'), bad: in_ });
    if (!in_) { door.hp = Math.max(1, door.hp * .5); continue; } if (door && !key) remove(door);
    const took = {}; for (const b of crates) { const p = voice.pickings?.(r.plot, b.inv, roll) || {}; for (const i in p) { const n = Math.min(b.inv[i] || 0, p[i]); if (n > 0) { took[i] = (took[i] || 0) + n; if (!(b.inv[i] -= n)) delete b.inv[i]; } } }
    if (Object.keys(took).length) { const shelf = Object.values(W.boxes).find((b) => b.plot === r.plot && b.k === 'crate'), into = shelf?.inv || r.inv; for (const i in took) into[i] = (into[i] || 0) + took[i]; out.push({ s: `${sum(took)}. It is in bay ${r.plot} now`, bad: true }); voice.settled?.(r.plot, me.plot); } else out.push({ s: 'There was nothing in it worth carrying', bad: false });
  }
  if (!list.length) out.push({ s: 'Nobody touched your bay', bad: false }); return out;
}
/** What a cabin is worth when the boat ties up for good. */
export const WORTH = { wood: .3, fibre: .3, stone: .3, metal: 1, scrap: 2, alloy: 5, powder: 2, meat: 1, ration: 5, bandage: 4, shell: 3, slug: 5, charge: 60, hatchet: 8, pick: 8, spear: 10, maul: 60, cutter: 90, pipegun: 70, rifle: 220 };
export const worth = (inv) => Object.entries(inv || {}).reduce((s, [i, n]) => s + (WORTH[i] || 0) * n, 0);
export function ranking(W, people) { return people.map((a) => ({ name: a.name || 'You', plot: a.plot, you: a.kind === 'player', score: Math.round(Object.values(W.boxes).filter((b) => b.plot === a.plot && b.k === 'crate').reduce((s, b) => s + worth(b.inv), 0) + worth(a.inv) + Object.values(W.pieces).filter((p) => p.plot === a.plot).reduce((s, p) => s + 4 * (1 + (p.tier || 0) * 3), 0)) })).sort((a, b) => b.score - a.score); }
