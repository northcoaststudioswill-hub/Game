// Owner: Fitzgerald. Pure. Names, debts, and the statement that says who did what.
import { DAY, HOUR, debtStrength } from './settle.js';

export const MAX_DEBTS = 12, COLLECTORS_AT_ONCE = 3, BURY_SECONDS = 1.2;
export const STRIP = 1.5, BURY = 0.5; // share of a body's glass: stripping pays three times what burying does

const FIRST = ['Ilk', 'Maro', 'Tamsin', 'Oren', 'Pell', 'Hesper', 'Quill', 'Bao', 'Senna', 'Dov', 'Ysolde', 'Corr', 'Wren', 'Ludo', 'Anneke', 'Tolly', 'Farrow', 'Ines', 'Bram', 'Odile', 'Kesh', 'Marit', 'Jory', 'Sabine'];
const LAST = ['from Hull Team', 'from Third Watch', 'from Dock Six', 'from Payroll', 'from Crane Two', 'from Night Shift', 'from Reactor', 'from Cargo', 'from Airlock Two', 'from Antennas', 'from Survey', 'from Welding', 'from Deck Nine', 'from Medical', 'from the Galley', 'from Relief Crew'];
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; return Math.imul(h, 0x5bd1e995) >>> 0; };
/** Every suit is still signed to somebody. Same seed, same name. */
export function nameFor(seed) { const h = hash(seed); return FIRST[h % FIRST.length] + ' ' + LAST[(h >>> 8) % LAST.length]; }
export const shortName = (n) => String(n).split(' ')[0];

let counter = 0;
/** A new debt. A full ledger does not forgive: the oldest name's age passes to the newest. */
export function owe(debts, body, amt, now) {
  const debt = { id: 'd' + Math.floor(now).toString(36) + (counter++ % 1296).toString(36), name: body.name, kind: body.kind, at: Math.floor(now), amt };
  const list = [...debts];
  if (list.length >= MAX_DEBTS) debt.at = Math.min(debt.at, list.shift().at);
  return [...list, debt];
}
/** Who comes in this Glare: the strongest three. A debt under half a minute old has not found its feet. */
export function collectors(debts, now) {
  return debts.filter((d) => now - d.at > 30000).map((d) => ({ ...d, strength: debtStrength(d, now) / 1000 }))
    .sort((a, b) => b.strength - a.strength || a.at - b.at).slice(0, COLLECTORS_AT_ONCE);
}
/** Settle up at a Cold Well instead of fighting: what you took, plus the interest. */
export const price = (d, now) => Math.ceil(d.amt * debtStrength(d, now) / 1000);

// ------------------------------------------------------------------ the statement
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const an = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
const count = (n, w) => `${NUM[n] || n} ${w}${n === 1 ? '' : 's'}`;
export function ago(ms) {
  if (ms < 90000) return 'just now';
  if (ms < 90 * 60000) return `${Math.round(ms / 60000)} min ago`;
  if (ms < 2 * DAY) return `${Math.round(ms / HOUR)} h ago`;
  return `${Math.round(ms / DAY)} days ago`;
}
/** The absence in one line, for the title: how long, the worst of it by name, and what still stands. */
export function headline(log, { away, left, had, debts = [] }) {
  const h = away / HOUR, gone = h < 1 ? `${Math.max(1, Math.round(away / 60000))} minutes away` : h < 48 ? `${Math.round(h)} hour${Math.round(h) === 1 ? '' : 's'} away` : `${Math.round(h / 24)} days away`;
  const last = (f) => [...log].reverse().find(f), e = last((q) => q.k === 'fell' && q.by && q.why !== 'collapse') || last((q) => q.k === 'hurt' && q.by), g = last((q) => q.k === 'fed' || q.k === 'mended' || q.k === 'paid'), sun = log.filter((q) => q.k === 'fell' && q.why === 'sun').length;
  const what = e ? `${e.by} ${e.k === 'fell' ? 'pulled down' : 'broke into'} ${an(e.kind)}` : sun ? `The sun took ${sun === 1 ? 'a wall' : sun + ' walls'}` : g ? `${g.by} looked after your walls` : had ? 'Nothing touched your walls' : debts.length ? `${debts[0].name} is still owed` : '';
  return `${gone}. ${what ? what + '. ' : ''}${had ? (left ? `${left} of ${had} still standing.` : 'Nothing left standing.') : ''}`.trim();
}
/** Turn a settle() log into sentences with authors, oldest first: {away, lines:[{when, text, tone}]}. */
export function statement(log, { from, now, debts = [] }) {
  const lines = [], add = (t, tone, text) => lines.push({ t, tone, text });
  const falls = { sun: new Map(), collapse: new Map() }, gifts = new Map(), blows = new Map(), watched = new Set();
  const broke = new Set(log.filter((e) => e.k === 'fell' && e.why === 'stranger').map((e) => e.by));
  for (const e of log) {
    if (e.k === 'empty') add(e.t, 'note', 'The locker ran out of composite. The sun got to work.');
    else if (e.k === 'fell' && falls[e.why]) { const m = falls[e.why], v = m.get(e.kind) || { n: 0 }; v.n++; v.t = e.t; m.set(e.kind, v); }
    else if (e.k === 'fell' && e.why === 'raid') add(e.t, 'loss', `${e.by}, whom you stripped, pulled down ${an(e.kind)} and left even.`);
    else if (e.k === 'hurt' && e.why === 'raid') add(e.t, 'loss', `${e.by}, whom you stripped, broke into ${an(e.kind)} and left even.`);
    else if (e.k === 'fell' && e.why === 'stranger') add(e.t, 'loss', `${e.by} broke your ${e.kind}.`);
    else if (e.k === 'hurt' && e.why === 'stranger') blows.set(e.by, e.t);
    else if (e.k === 'watched' && !watched.has(e.by)) { watched.add(e.by); add(e.t, 'note', `${e.by} stood outside your walls and did not come in.`); }
    else if (e.k === 'fed') { const g = gifts.get(e.by) || { n: 0 }; g.n += e.bone; g.t = e.t; gifts.set(e.by, g); }
    else if (e.k === 'mended') add(e.t, 'gift', `${e.by} mended your ${e.kind}.`);
    else if (e.k === 'paid') add(e.t, 'gift', `${e.by} settled with ${e.name} for you.`);
    else if (e.k === 'rested') add(e.t, 'note', `${e.by} rested in your shade.`);
    else if (e.k === 'spilled' && e.bone) add(e.t, 'loss', `${e.bone} composite lost when the locker went.`);
  }
  for (const [who, t] of blows) if (!broke.has(who)) add(t, 'loss', `${who} struck your walls.`);
  for (const [who, g] of gifts) add(g.t, 'gift', `${who} put ${g.n} composite in your locker.`);
  for (const [k, v] of falls.sun) add(v.t, 'loss', `${count(v.n, k)} bleached through and fell.`);
  for (const [k, v] of falls.collapse) add(v.t, 'loss', `${count(v.n, k)} came down with nothing left to stand on.`);
  lines.sort((a, b) => a.t - b.t);
  if (!lines.length) add(now, 'note', 'Nothing touched your walls.');
  const oldest = [...debts].sort((a, b) => a.at - b.at)[0];
  if (oldest) add(now, 'note', debts.length === 1 ? `${oldest.name} is still owed.` : `${count(debts.length, 'name')} still owed. ${oldest.name} has waited longest.`);
  return { away: now - from, lines: lines.slice(-9).map((l) => ({ ...l, when: ago(now - l.t) })) };
}
