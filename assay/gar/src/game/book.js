// The roster: who he has spoken to, what he has looked at, and how far the story has opened. It is kept in the
// ledger, so it fills over many runs. Nothing is written for it: every line in it is a line the game showed
// him, entered as it was shown, and an entry is blank until then. OURS: that it exists, its three headings,
// and the blank bars.
import { NIGHTS } from './nights.js';
import { STACKDAY } from './stackday.js';
import { BOSSES } from './bosses.js';
import { BEFORE_MEMORIES } from './recall.js';

export function bookOf(L) { if (!L.book || typeof L.book !== 'object') L.book = {}; const B = L.book; if (!B.e || typeof B.e !== 'object') B.e = {}; if (!B.s || typeof B.s !== 'object') B.s = {}; return B; }
// a line shown to him, under the person or thing it came from. True if it is new
export function note(L, ctx, who, text) {
  if (!ctx || !text) return false;
  const B = bookOf(L), e = B.e[ctx.key] || (B.e[ctx.key] = { k: ctx.kind, l: ctx.label, w: ctx.where, t: [] });
  if (e.t.some(x => x[1] === text)) return false;
  e.t.push([who || '', text]); return true;
}
// a beat of the story reached: its card, and the lines that open or close it
export function story(L, key, title, sub, lines = []) {
  const B = bookOf(L), e = B.s[key] || (B.s[key] = { h: title, u: sub, t: [] }); let fresh = !e.seen; e.seen = 1; e.h = title; e.u = sub;
  for (const t of lines) { const s = Array.isArray(t) ? t[1] : t; if (s && !e.t.includes(s)) { e.t.push(s); fresh = true; } }
  return fresh;
}
// the order the story runs in, and what a beat is called before it has been reached
export const STORY = [
  ['day3', 'Day three'], ['ford', 'Day nineteen'], ['n:island', 'Night twenty-five'], ['standard', 'Day twenty-six'], ['n:lamp', 'Night twenty-eight'], ['lamp', 'Night twenty-eight'],
  ['n:dais', 'Night thirty'], ['assayer', 'Day thirty-one'], ['stack', 'Day thirty-one'], ['n:cloak', 'Day thirty-one, after dark'], ['valley', 'Day forty'], ['n:last', 'Night forty-nine'], ['keep', 'The last day'], ['pinning', 'The last day, after']];
// everything there is to find: built from the scenes themselves, so a new scene is counted without being listed here
const SCENES = [];
export function scene(id, where, folk, spots) { SCENES.push({ id, where, folk: folk || [], spots: spots || [] }); }
export const nightWhere = (N) => (N.place ? N.place.join(' · ') : N.card[1]);
for (const id in NIGHTS) scene(id, nightWhere(NIGHTS[id]), NIGHTS[id].folk, NIGHTS[id].spots);
STACKDAY.stages.forEach((S) => scene('stack', STACKDAY.place.join(' · '), [], S.spots));
function index() {
  const out = {};
  for (const S of SCENES) {
    for (const o of S.folk) if (o.name && o.lines) out[`${S.id}/${o.id}`] = { k: 'folk', l: o.name, w: S.where };
    for (const s of S.spots) if (s.label && (typeof s.lines === 'function' || s.lines?.length || s.task)) out[`${S.id}/${s.id}`] = { k: 'spot', l: s.label, w: S.where };
  }
  for (const id in BOSSES) for (const f of BOSSES[id].foes || []) out[`set:${id}/${f.id}`] = { k: 'folk', l: f.name, w: BOSSES[id].place?.join(' · ') || BOSSES[id].title };
  return out;
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const bar = (n) => '<span class="bl">' + '▬'.repeat(n) + '</span>';
const linesHtml = (t) => t.map(([w, x]) => (w ? `<p><b>${esc(w)}</b> ${esc(x)}</p>` : `<p class="n">${esc(x)}</p>`)).join('');
// the three lists, as they stand: { tabs: [{ name, got, of, html }] }
export function roster(L) {
  const B = bookOf(L), I = index(), all = { ...I };
  for (const k in B.e) if (!all[k]) all[k] = B.e[k];
  // the cast: one entry to a name, wherever they were met; and anyone who spoke while he was looking at something else
  const cast = new Map(), named = (n) => { for (const k of cast.keys()) if (k === n || k.startsWith(n + ' ')) return k; return n; };
  const person = (n) => { if (!cast.has(n)) cast.set(n, { got: [], where: new Set() }); return cast.get(n); };
  for (const k in all) if (all[k].k === 'folk') { const p = person(all[k].l); p.where.add(all[k].w); if (B.e[k]) p.got.push(B.e[k]); }
  for (const k in B.e) { const e = B.e[k]; if (e.k === 'folk') continue; for (const [w, x] of e.t) if (w && w !== 'Kael') { const p = person(named(w)); p.where.add(e.w); if (!p.got.some(g => g.t.some(y => y[1] === x))) { const g = p.got.find(q => q.w === e.w && q.from === k); if (g) g.t.push([w, x]); else p.got.push({ w: e.w, from: k, t: [[w, x]] }); } } }
  const people = [...cast.entries()], met = people.filter(([, p]) => p.got.length);
  const castHtml = people.sort((a, b) => (b[1].got.length ? 1 : 0) - (a[1].got.length ? 1 : 0)).map(([n, p]) => p.got.length
    ? `<div class="en"><h4>${esc(n)}</h4>${p.got.map(g => `<div class="w">${esc(g.w)}</div>${linesHtml(g.t)}`).join('')}</div>`
    : `<div class="en blank"><h4>${bar(Math.max(4, Math.min(12, n.length)))}</h4><div class="w">${[...p.where].map(esc).join(' · ')}</div><p class="n">Not yet spoken to.</p></div>`).join('');
  // what he has learned: the things looked at, scene by scene
  const spots = Object.keys(all).filter(k => all[k].k === 'spot' && !k.startsWith('mem:')), seen = spots.filter(k => B.e[k]);
  const wheres = [...new Set(spots.map(k => all[k].w))].sort((a, b) => (seen.some(k => all[k].w === b) ? 1 : 0) - (seen.some(k => all[k].w === a) ? 1 : 0));
  const learnHtml = wheres.map(w => { const here = spots.filter(k => all[k].w === w).sort((a, b) => (B.e[b] ? 1 : 0) - (B.e[a] ? 1 : 0)); return `<div class="sc">${esc(w)} · ${here.filter(k => B.e[k]).length} of ${here.length}</div>` + here.map(k => B.e[k]
    ? `<div class="en"><h4>${esc(B.e[k].l)}</h4>${linesHtml(B.e[k].t)}</div>`
    : `<div class="en blank"><h4>${bar(Math.max(4, Math.min(12, all[k].l.length)))}</h4><p class="n">Not yet looked at.</p></div>`).join(''); }).join('');
  // the memories from before: what he went back to, in the order it happened
  const mems = BEFORE_MEMORIES;
  const memHtml = mems.map(m => { const e = B.e['mem:' + m.id]; return e
    ? `<div class="en"><div class="w">${esc(m.when)}</div><h4>${esc(m.name)}</h4>${linesHtml(e.t)}</div>`
    : `<div class="en blank"><div class="w">${esc(m.when)}</div><h4>${bar(9)}</h4><p class="n">Not yet gone back to. Something in his room or on the ring will bring it.</p></div>`; }).join('');
  // the story, in order
  const reached = STORY.filter(([k]) => B.s[k]?.seen);
  const storyHtml = STORY.map(([k, day]) => { const e = B.s[k]; return e?.seen
    ? `<div class="en"><div class="w">${esc(day)}</div><h4>${esc(e.h)}</h4><p class="n">${esc(e.u || '')}</p>${e.t.map(x => `<p class="c">${esc(x)}</p>`).join('')}</div>`
    : `<div class="en blank"><div class="w">${esc(day)}</div><h4>${bar(9)}</h4><p class="n">Not yet reached.</p></div>`; }).join('');
  return { tabs: [
    { name: 'The cast', got: met.length, of: people.length, html: castHtml },
    { name: 'What he has learned', got: seen.length, of: spots.length, html: learnHtml },
    { name: 'The story', got: reached.length, of: STORY.length, html: storyHtml },
    { name: 'Before the Assay', got: mems.filter(m => B.e['mem:' + m.id]).length, of: mems.length, html: memHtml }] };
}
