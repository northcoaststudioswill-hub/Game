/* UI: how the lists, the note and "kept" are drawn. Only what has changed is written to the page. */
import { el, html, off, key, slip } from './dom.js'; import { thing } from './things.js'; import { drawCoat } from './coat.js'; import { mark } from './last.js';
const ARROW = d => `<svg viewBox="0 0 10 16" aria-hidden="true"><path d="${d < 0 ? 'M8 2 2 8l6 6' : 'M2 2l6 6-6 6'}" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>`;
export function makeView(game, U) {
  const { input, data } = game, L = data.line, lay = U.layer('menu'), over = U.layer('note'); let shown = null, E = null, noteWas = null, keptWas = '';
  const dim = el('div', 'dim hid', lay), noteEl = el('div', 'note hid', over), keptEl = el('div', 'kept', over); let deviceWas = '', cardsById = null;
  const cardOf = it => { if (it.card) return it.card; cardsById ||= Object.fromEntries(Object.values(game.content.cards).map(c => [c.name, c.id])); return cardsById[it.label]; };
  /* the ways out, with their buttons. On glass they are buttons themselves */
  const ways = (p, list) => { const w = el('div', 'ways', p); for (const [act, words, run] of list) { const touch = input.device === 'touch', e = el(touch ? 'button' : 'span', '', w), k = key(input, act); if (k) e.append(k); e.append(words); e.onclick = run; if (!touch) e.style.cursor = 'pointer'; } return w; };
  function value(m, it, r) {
    if (U.asked === it) return el('span', 'val', r, L('sure')); if (!it.value && !it.level) return null; const v = el('span', 'val', r), t = it.turn; if (t) { const a = html(ARROW(-1), v); a.dataset.d = -1; }
    if (it.level) { const b = el('span', 'vol', v), n = 10, k = Math.round(it.level() * n); for (let i = 0; i < n; i++) { const q = el('i', i < k ? 'f' : '', b); q.style.height = 34 + i * 7.3 + '%'; } b.title = it.value(); } else v.append(it.value()); if (t) { const a = html(ARROW(1), v); a.dataset.d = 1; } return v;
  }
  /* touching the left arrow, or the left half of the value, goes down; everywhere else goes up */
  const tap = (i, it) => e => { const v = it.turn && e.target.closest('.val'), r = v && v.getBoundingClientRect(), d = v && e.clientX < r.left + r.width * 0.4 ? -1 : 1; if (it.turn) U.turn(i, d); else U.run(i); };
  function row(m, it, i, list) { const r = el('button', 'ans' + (i === m.i ? ' on' : '') + (it.gap ? ' gap' : ''), list); el('span', '', r, it.label); if (it.label.length > 2 && it.label === it.label.toUpperCase()) r.classList.add('city'); value(m, it, r); if (!it.turn && it.value && it.value().length > 16) r.classList.add('two'); r.onclick = tap(i, it); r.onpointerenter = e => { if (e.pointerType === 'mouse' && e.movementX + e.movementY !== 0) U.pick(i); }; return r; }
  function list(m) {
    lay.classList.toggle('over', !m.mine && !game.paused && game.mode.is('menu') && !game.room && m.title !== L('buttons')); const b = el('div', 'menu', lay); if (m.title) el('h2', '', b, m.title);
    if (m.kind === 'code') { const t = el('textarea', '', b); t.value = m.code; t.spellcheck = false; t.setAttribute('aria-label', m.title); if (m.readonly) t.readOnly = true; t.oninput = () => { m.code = t.value; }; t.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); U.close(); } e.stopPropagation(); }; setTimeout(() => { if (t.isConnected) { t.focus(); t.select(); t.scrollTop = 0; } }, 30); E.area = t; }
    E.list = el('div', 'list', b); E.rows = m.items.map((it, i) => row(m, it, i, E.list)); E.help = el('p', 'help', b); if (m.state) el('p', 'state', b, m.state()); if (!m.root || input.device === 'touch') ways(b, [['back', L(m.root ? 'resume' : 'back'), U.close]]); help(m); const more = () => E && E.list && E.list.classList.toggle('more', E.list.scrollHeight - E.list.scrollTop - E.list.clientHeight > 6); E.list.onscroll = more; more(); const on = E.rows[m.i]; if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function help(m) { const it = m.items[m.i], h = it && it.help || m.help; E.help.textContent = h ? L(h) : ''; if (it && it.sq) { const s = el('span', 'sq', E.help); for (const c of ['#0a0b0d', '#16181c', '#2b2e34']) el('i', '', s).style.background = c; } }
  /* which of the things in your coat: they lie in front of you, not in a list */
  function things(m) {
    lay.classList.add('over'); const b = el('div', 'menu', lay); el('h2', '', b, m.title); const s = el('div', 'shows', b), r = el('div', 'row', s), it = m.items[m.i]; m.items.forEach((q, i) => { const c = cardOf(q); if (!c) return; const T = thing(c, data), o = el('button', 'obj' + (i === m.i ? ' on' : ''), r); o.innerHTML = T.front; o.setAttribute('aria-label', q.label); o.onclick = () => i === m.i || input.device !== 'touch' ? U.run(i) : U.pick(i); });
    const c = el('div', 'cap', s); el('b', '', c, it.label); if (it.value) el('p', '', c, it.value()); ways(b, [['ok', L('choose'), () => U.run()], ['back', L('back'), U.close]]);
  }
  /* the first page: one thing to press, and four doors beside it */
  function front(m) {
    const f = el('div', 'front', lay); f.append(mark(L)); const d = el('div', 'doors', f), n = m.items.length, about = el('div', 'about', d), last = game.saves.latest(); E.doors = []; E.about = () => { const it = m.i < n ? m.items[m.i] : m.beside[m.i - n]; about.classList.toggle('l', m.i < n); if (m.i >= n) about.textContent = L(it.help); else about.textContent = U.asked === it ? L('sure') : last && m.items.length > 1 && m.i === 0 && !m.title ? U.pages.fill(L('last_kept'), { place: last.label }) : ''; }; E.about();
    m.items.forEach((q, i) => { const s = slip(input, d, 'ok', q.label, () => U.run(i), { cls: i === m.i ? 'on' : '' }); s.onpointerenter = e => { if (e.pointerType === 'mouse') U.pick(i); }; E.doors.push(s); }); const four = el('div', 'four', d); m.beside.forEach((q, i) => { const b = el('button', i + n === m.i ? 'on' : '', four, q.label); E.doors.push(b); b.onclick = () => U.run(i + n); b.onpointerenter = e => { if (e.pointerType === 'mouse') U.pick(i + n); }; });
  }
  /* the pointer has moved to another row: nothing is made again, or the press that follows would land on something that is no longer there */
  function moved() { const m = U.open; if (!m || shown !== m || !E) return false; if (E.doors) { E.doors.forEach((b, i) => b.classList.toggle('on', i === m.i)); E.about(); return true; } if (E.rows) { E.rows.forEach((r, i) => r.classList.toggle('on', i === m.i)); help(m); return true; } return false; }
  function draw() {
    const m = U.open, n = U.noted, kind = m ? m.front ? 'front' : m.kind === 'coat' ? 'coat' : m.items.length > 1 && m.items.every((q, i) => cardOf(q) || i === m.items.length - 1) ? 'things' : 'list' : '';
    if (kind === 'things') m.kind = 'things'; const keep = shown === m && E && E.list ? E.list.scrollTop : 0, area = m && m.kind === 'code' && shown === m && E && E.area;
    off(dim, !m || kind === 'front' || kind === 'coat'); U.layer('talk').style.visibility = U.layer('minute').style.visibility = m && !m.front ? 'hidden' : '';
    if (area) { E.rows.forEach((r, i) => r.classList.toggle('on', i === m.i)); }
    else if (kind === 'coat') { E = drawCoat(game, U, lay, m, shown === m && E && E.coat ? E : null); }
    else { while (lay.lastChild !== dim) lay.lastChild.remove(); lay.classList.remove('over'); E = m ? {} : null; if (kind === 'front') front(m); else if (kind === 'things') things(m); else if (m) { list(m); if (keep) { E.list.scrollTop = keep; const on = E.rows[m.i]; if (on) on.scrollIntoView({ block: 'nearest' }); } } } shown = m; if (!m) while (lay.lastChild !== dim) lay.lastChild.remove();
    if (n !== noteWas || deviceWas !== input.device) { noteWas = n; deviceWas = input.device; off(noteEl, !n); noteEl.classList.toggle('bad', U.bad); noteEl.replaceChildren(); if (n) { el('span', '', noteEl, n); if (U.bad) { const b = el('button', '', noteEl, L('code_copy')); b.onclick = () => { if (!game.paused && !game.flow.fronting) game.flow.pause(true); U.menu({ ...U.pages.code(), up: U.open }); }; } } noteEl.onclick = e => { if (e.target.tagName !== 'BUTTON') U.note(null, 0); }; }
    off(U.layer('touch'), input.device !== 'touch' || !!m);      /* the thumbs' glass is only there for thumbs: with a mouse it would lie over the street */
    const k = U.kept; if (k !== keptWas) { keptWas = k; if (k) keptEl.textContent = k; keptEl.classList.toggle('on', !!k); }
  }
  return { draw, mark: moved, frame() { if (E && E.frame) E.frame(); } };
}
