/**
 * Lines to go through: the pages that are lists (Today, Bag) are made of these. One line is chosen: the winding key lies beside it,
 * it says the whole of itself, and what can be done about it is written under it. A finger opens a line and shuts it again; the pad
 * and the keys go up and down, and A does the first thing.
 *   row: { id, name, sub, icon, tag, care, dim, full, mark: { x, z, who }, do: [words, fn], pic(canvas) }
 */
import { ic, KEY } from './kit.js';
const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : ''), first = (c) => c.name.split(' ')[0], plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, plain = (t) => String(t).replace(/<small>.*?<\/small>/g, '').replace(/<[^>]*>/g, '').trim();
/** Some houses want a 'the' in the middle of a sentence. */
export const placed = (n) => (/^(Watch House|Hall of Records|Lantern House)$/.test(n) ? `the ${n}` : n);
const ONES = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
/** 'twenty-two', up to a hundred. */
export const words = (n) => (n < 0 || n > 100 || n % 1 ? String(n) : n === 100 ? 'a hundred' : n < 20 ? ONES[n] : TENS[(n / 10) | 0] + (n % 10 ? `-${ONES[n % 10]}` : ''));
/** 'noon', 'two', 'half past ten', 'twenty to five'. */
export function oclock(h) { const m = Math.round((h * 60) / 5) * 5, q = ((m / 60) | 0) % 24, r = m % 60, w = (x) => (x % 24 === 0 ? 'midnight' : x % 24 === 12 ? 'noon' : ONES[x % 12 || 12]); return !r ? w(q) : r === 30 ? `half past ${w(q)}` : r === 15 ? `quarter past ${w(q)}` : r === 45 ? `quarter to ${w(q + 1)}` : r < 30 ? `${words(r)} past ${w(q)}` : `${words(60 - r)} to ${w(q + 1)}`; }
const WHEN = { noon: 12, midnight: 24 }; ONES.slice(0, 13).forEach((w, i) => { if (i) WHEN[w] = i < 6 ? i + 12 : i; });
/** The hour a sentence names: 'Before five.', 'at half past six', 'From 17:30'. Afternoon if it could be either and the morning has gone. */
export function hourIn(t, now = 0) { const m = plain(t).match(/\b(?:at|by|before|from|until|till)\s+(?:(\d{1,2}):(\d\d)|(half past |quarter past |quarter to )?(noon|midnight|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?!\s+(?:of|people|o’clock in|days?|hours?|minutes?|things?|more|bottles|flasks))\b)/i); if (!m) return null; if (m[1]) return +m[1] + m[2] / 60; const h = WHEN[m[4].toLowerCase()] + ({ half: 0.5 }[m[3]?.slice(0, 4)] || (/past/.test(m[3] || '') ? 0.25 : m[3] ? -0.25 : 0)); return h < now - 0.5 && h < 11 ? h + 12 : h; }

export class RowPage {
  constructor(game, satchel) { this.G = game; this.bag = satchel; this.sel = null; this.rows = []; }
  get ui() { return this.bag.ui; }
  /** One line. */
  line(r, cls = '') { return `<div class="ln ${cls} ${r.dim ? 'like' : ''}" data-row="${r.id}"><button type="button" data-skip data-id="${r.id}">${r.icon ? `<i class="li">${ic(r.icon, 18)}</i>` : ''}<span class="tx"><span class="nm"><i class="k">${KEY}</i><b>${r.name}</b>${r.tag ? `<em class="${r.care ? 'care' : ''}">${r.tag}</em>` : ''}</span>${r.sub ? `<span class="dim">${r.sub}</span>` : ''}</span></button><div class="more"></div></div>`; }
  get row() { return this.rows.find((r) => r.id === this.sel); }
  el(id) { return $$('.ln', this.root).find((e) => e.dataset.row === id); }
  listen(root) { root.onclick = (e) => { const a = e.target.closest('[data-do]'), b = e.target.closest('[data-id]'); if (a) this.act(a.dataset.do); else if (b) this.pick(b.dataset.id === this.sel && this.G.input.mode === 'touch' ? null : b.dataset.id); }; }
  /** Choose a line (null: none). */
  pick(id, { quiet = false, scroll = true } = {}) {
    const was = this.sel; this.sel = id; for (const e of $$('.ln', this.root)) { const on = e.dataset.row === id; if (e.classList.contains('open') === on && !(on && !quiet && was !== id)) { if (on) this.more(e); continue; } e.classList.toggle('open', on); $('.more', e).innerHTML = ''; if (on) { this.more(e); if (was !== id) { const k = $('.ky', e); k.classList.remove('wind'); void k.offsetWidth; k.classList.add('wind'); } } }
    const e = id !== null && this.el(id); if (e && scroll) this.reveal(e); if (!quiet) this.G.sound.ui?.(id === null ? 'back' : 'move'); this.changed?.(); if (this.bag.isOpen) this.bag.footing();
  }
  more(e) { const r = this.row, l = this.doing(r), I = this.G.input; $('.more', e).innerHTML = `${r.pic ? '<canvas class="pic"></canvas>' : ''}${r.full ? `<div class="full">${r.full}</div>` : ''}${l.length ? `<div class="acts">${l.map(([k, g, t], i) => `<button type="button" class="pill ${i ? 'line' : ''}" data-skip data-do="${k}">${I.mode === 'touch' ? '' : I.glyph(g)}${t}</button>`).join('')}</div>` : ''}`; if (r.pic) r.pic($('.pic', e)); }
  reveal(e) { const s = this.scroller; if (!s) return; const a = e.getBoundingClientRect(), b = s.getBoundingClientRect(), t = this.pad?.[0] ?? 90, u = this.pad?.[1] ?? 120, d = a.top < b.top + t ? a.top - b.top - t : a.bottom > b.bottom - u ? Math.min(a.bottom - b.bottom + u, a.top - b.top - t) : 0; if (d) s.scrollBy({ top: d, behavior: this.G.input.mode === 'touch' ? 'smooth' : 'auto' }); }
  doing(r) { return !r ? [] : [r.mark && ['mark', 'confirm', this.marked(r) ? 'Stop guiding me' : 'Guide me'], r.mark && ['show', 'alt1', 'On the map'], r.do && ['do', r.mark ? 'alt2' : 'confirm', r.do[0]]].filter(Boolean); }
  marked(r) { const M = this.ui.marker, A = M.at, p = A && M.where; return !!A && (r.mark.who ? A.who === r.mark.who : !A.who && Math.hypot(p.x - r.mark.x, p.z - r.mark.z) < 0.5); }
  act(what) {
    const r = this.row; if (!r) return; what ||= r.mark ? 'mark' : 'do';
    if (what === 'mark' && r.mark) { const M = this.ui.marker; if (this.marked(r)) { M.clear(); this.G.sound.ui?.('back'); } else M.set(r.mark, r.mark.who ? r.mark.who.name : 'Your mark', r.mark.who || null); this.G.rumble(0.1, 0.25, 60, 'ui'); const e = this.el(r.id); if (e) this.more(e); this.bag.footing(true); }
    if (what === 'show' && r.mark) { const p = r.mark.who ? this.bag.pages.map.whereIs(r.mark.who) : r.mark; this.bag.pages.map.goto = { x: p.x, z: p.z }; this.bag.turn('map'); }
    if (what === 'do' && r.do) { this.G.sound.ui?.('select'); r.do[1](); if (this.root) { this.fill(); this.bag.footing(true); } }
  }
  input(I) {
    const p = I.pressed; if (I.scroll && this.scroller) this.scroller.scrollTop += I.scroll;
    if (p.has('interact')) { p.delete('interact'); this.act(); return true; } if (p.has('alt1')) { this.act('show'); return true; } if (p.has('alt2')) { if (this.row?.mark) this.act('do'); return true; }
    const i = this.rows.findIndex((r) => r.id === this.sel), n = this.rows.length; for (const [k, d] of [['up', -1], ['down', 1]]) if (p.has(k) && n) { this.pick(this.rows[i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n].id); return true; }
    if (p.has('left') || p.has('right')) this.scroller?.scrollBy({ top: (p.has('right') ? 1 : -1) * this.scroller.clientHeight * 0.5, behavior: 'smooth' }); return true;
  }
  foot() { return [...this.doing(this.row).map(([, g, t]) => [g, t]), ...(this.scroller && this.scroller.scrollHeight > this.scroller.clientHeight + 8 ? [['scroll', 'Read on']] : [])]; }
  at(p) { const q = this.bag.pages.map.door(p); return { x: q.x, z: q.z }; }
  /** What B does before it leaves: nothing, with buttons; a finger never gets here. */
  cancel() { return false; }
  unmount() { if (this.root) this.root.onclick = null; this.root = this.scroller = null; }
}
