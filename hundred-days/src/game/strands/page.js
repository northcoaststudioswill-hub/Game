/**
 * Where she finds the strands again (docs/STRANDS.md, "How she finds them"). What she has seen in any life is known for
 * good, in her own words; what she has only been told of is a place and an hour; the rest isn't mentioned at all.
 */
import { cap, oclock, placed, words } from '../ui/rows.js';
import { val } from './stage.js';

const SPOT = {
  records: 'outside the Hall of Records', mender: 'outside The Mender', watch: 'outside the Watch House', tavern: 'outside The Slack Spring', copperleaf: 'outside Copperleaf', workshop: 'outside Gearwright Hall', home: 'outside your own door', gauge: 'by the gauge', stools: 'by the stools', north: 'at the north of the plaza',
  post: 'by the lamp post', board: 'by the notice board', crates: 'by the crates', benches: 'by the benches', heart: 'by the Heartwell', crank: 'by the crank', winder: 'by the hand-winder', canal: 'by the west bridge', windlass: 'at the windlass', footing: 'over the canal, by the bridge', quay: 'on the Fish Quay', chapel: 'outside the Chapel of All Hours', slack: 'in The Slack Spring', ward: 'in The Mender',
};
/** 'outside Weller House'. A moment can say it better itself, with `where`. */
export function whereOf(X, e) {
  const T = X.T(e.d); if (e.m.where) return val(e.m.where, T); const at = val(e.m.at, T), B = X.place(at); if (!B) return '';
  if (typeof at === 'string') { const [n, k] = at.split(':'); return n === 'home' && isNaN(k) ? `outside ${placed(B.name)}` : SPOT[n] || ''; } if (B.high) return B.name ? `up on ${placed(B.name)}` : 'up on the roofs'; if (typeof at[0] === 'string') return `by ${placed(at[0])}`;
  const p = B.pos, W = X.G.world; if (p.x < -45 && p.x > -57 && Math.abs(p.z) < 2.6) return 'on the west bridge'; if (p.x > -45 && Math.hypot(p.x, p.z) < 7.5) return 'by the Heartwell';
  const l = p.x < -45 ? Object.values(W.quarter.homes) : W.buildings.filter((b) => b.name), b = l.map((q) => [q, Math.hypot(q.pos.x - p.x, q.pos.z - p.z)]).sort((a, c) => a[1] - c[1])[0]; return b ? `${b[1] < 13 ? 'near' : 'not far from'} ${b[0].name === 'Rookery Row' ? 'your own door' : placed(b[0].name)}` : '';
}
const about = (h) => (h % 1 > 0.2 && h % 1 < 0.8 ? oclock(Math.floor(h) + 0.5) : oclock(Math.round(h)));
const names = (X, d) => { const l = d.who.map((k) => X.G.campaign.first(k)); return l.length > 2 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l.join(' and '); };

/** What she knows of one moment: null (nothing), or { day, how: 'seen' | 'before' | 'heard' | 'gone', say, place, hour }. */
export function knownOf(X, e) {
  const L = X.G.loop, D = X.D, how = D.m[e.key], now = how === 'saw' || how === 'took', told = L?.D.told?.[e.key], heard = D.heard[e.key]; if (!now && !told && !heard) return null;
  const place = whereOf(X, e), hour = about(e.m.hours[0]); return { e, key: e.key, day: e.m.day, how: now ? 'seen' : told ? 'before' : how ? 'gone' : 'heard', say: told || '', by: heard, place, hour, when: `${place ? `${cap(place)}, about ` : 'About '}${hour}` };
}
/** Somebody's hundred days: the notches she knows of, in order. */
export function daysOf(X, key) { return X.order.filter((e) => e.d.who.includes(key)).map((e) => knownOf(X, e)).filter(Boolean); }
/** One notch in words. */
export function sayOf(k) {
  if (k.how === 'seen') return k.say; if (k.how === 'before') return `${k.say} In another life, that was. ${k.when}.`;
  if (k.how === 'gone') return `${k.place ? `${cap(k.place)}, about ${k.hour}` : 'Something'}. You weren’t there.`; return `${k.by?.[1] ? `“${k.by[1]}” ` : ''}${k.when}.`;
}
/** Rows for Today (ui/today.js): what she knows is on today, and hasn't been. */
export function todayRows(X) {
  const G = X.G, h = G.hour, out = []; for (const e of X.today) {
    if (X.D.m[e.key] || h >= e.m.hours[1]) continue; const k = knownOf(X, e), T = X.T(e.d); if (!k || (e.m.when && !X._try(e.d, () => e.m.when(T), false)) || e.d.who.some((q) => !T.here(q))) continue; const B = X.place(val(e.m.at, T)); if (!B) continue;
    out.push({ id: `s${e.key}`, name: names(X, e.d), sub: h < e.m.hours[0] ? k.when : `${cap(k.place)}, until ${oclock(e.m.hours[1])}`, full: k.how === 'before' ? k.say : k.by?.[1] ? `“${k.by[1]}” That’s what ${X.G.campaign.first(k.by[0])} said.` : '', pos: B.pos, h: h < e.m.hours[0] ? e.m.hours[0] : null, dim: true });
  } return out;
}
/** For the page at bed: what she knows of in the days she is about to let go by (campaign.js rest). */
export function between(X, from, to) { return X.order.filter((e) => e.m.day > from && e.m.day < to && !X.D.m[e.key]).map((e) => knownOf(X, e)).filter(Boolean).map((k) => `${names(X, k.e.d)}, on day ${words(k.day)}, ${k.place ? `${k.place}, ` : ''}about ${k.hour}`); }
