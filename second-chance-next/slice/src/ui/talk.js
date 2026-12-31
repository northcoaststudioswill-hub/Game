/* UI: what is said, and what you can do about it. A talk has one column on the right; Nell, and things said in passing, have one strip.
   What is said is white on black tape, line by line. What you can do is a slip of paper with the button you are really holding on its stub, and on a pad the slips lie the way the four buttons lie.
   Reads talk.now, talk.picking, talk.holding, talk.radio. Calls next(), answer(), halt(), pick(), radio.answer(), radio.asked(). The class names tk-... are what the tests look for. */
import { el, html, off, key, slip } from './dom.js'; import { thing } from './things.js'; import { hand } from './hand.js';
const EAR = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6.2h6v8.3H4z" fill="currentColor"/><path d="M5 6V1.4M9.4 4.2a3 3 0 0 1 2.2-2M11 5.6a4.4 4.4 0 0 1 3.4-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
export function makeTalkView(game, U) {
  const { bus, input, data } = game, K = game.talk, L = data.line, lay = U.layer('talk'), top = U.layer('note'), root = U.root, name = id => (game.content.cast[id] || { name: '' }).name.replace(/ \(.*/, '');
  const c = el('div', 'catch hid', lay); c.style.cssText = 'position:absolute;inset:0'; const col = el('div', 'tk-col ui hid', lay), words = el('div', 'words', col), who = el('div', 'who tk-who', words), say = el('div', 'say tk-say', words), go = el('div', 'go', words), list = el('div', 'tk-list verbs', col); let stop = null, ink = null, signs = null, was = -1, stopWas = '', device = '', gone = false;
  const ask = el('div', 'tk-ask ui hid', lay), air = el('div', 'tk-air ui hid', top), aWho = el('div', 'who tk-who', air), aSay = el('div', 'say tk-say', air); let reply = null, drain = null, leftWas = -1, barked = false, airOff = false;
  const tape = (e, s, more) => { e.replaceChildren(); if (!s) return; const t = el('span', 'tape', e); if (more) html(more, t); t.append(s); };
  const next = e => { e.stopPropagation(); if (K.now && K.now.line) K.next(); }; words.onclick = next; c.onpointerdown = e => { e.preventDefault(); input.touch && e.pointerType === 'touch' && input.setDevice('touch'); bus.emit('input.gesture'); if (K.now && K.now.line) K.next(); };
  function line(l) {
    ink = signs = null; list.replaceChildren(); list.className = 'tk-list verbs'; off(list, true); off(col, false); off(c, false); off(words, !l.say); root.classList.add('talking');
    if (l.say) { tape(who, name(l.who)); tape(say, l.say); say.classList.toggle('inner', l.who === 'dez'); go.replaceChildren(); const k = key(input, 'ok'); if (k) go.append(k); go.append(L('next')); off(go, false); } halt();
  }
  /* four things you can do to anybody. On a pad they lie as the buttons lie, wherever the player has put them */
  function lie(verbs) { if (input.device !== 'pad') return null; const at = verbs.map(v => (input.bindOf(v).pad || [])[0]); return at.every(b => b >= 0 && b < 4) && new Set(at).size === at.length ? at : null; }
  function put(parent, verbs, make) { const at = lie(verbs); parent.classList.toggle('cross', !!at && verbs.length > 2); verbs.forEach((v, i) => { const b = make(v); if (at) b.dataset.at = at[i]; if (verbs.length % 2 && i === verbs.length - 1 && !(at && verbs.length > 2)) b.classList.add('wide'); }); parent.classList.toggle('longs', !!parent.querySelector('.long')); }
  function choose() {
    const T = K.now; if (!T || !T.choosing) return; const P = K.picking; off(col, false); off(c, false); off(list, false); off(go, true); ink = signs = null; was = -1; list.replaceChildren(); list.className = 'tk-list verbs'; off(words, !!P); root.classList.add('talking');
    if (P) { cards(P); halt(); return; } const V = T.options.filter(v => !(v === 'press' && T.stop)), sign = T.id === 'terms' && V.includes('letlie'), held = game.settings.get('holds') === 'tap' ? '' : L('hold');
    if (sign) { terms(V, T); halt(); return; }
    put(list, V, v => { const b = slip(input, list, v, T.label(v) || L(v), v === 'show' ? () => K.pick() : () => K.answer(v), v === 'letlie' ? { held: held || ' ' } : {}); if (v === 'letlie') ink = b.bar; return b; }); halt();
  }
  /* Mr. Tally's page. You hold, and it is your name that comes */
  function terms(V, T) {
    list.className = 'tk-list'; off(words, true); const f = el('div', 'form', list); el('div', 'holes', f); el('h3', '', f, L('form_title')); const d = el('dl', '', f); for (const k of ['name', 'hour', 'place', 'until']) { const r = el('div', '', d); el('dt', '', r, L('form_' + k)); el('dd', '', r).innerHTML = hand(L('form_' + k + '_v'), { size: 1.6, slant: 0.02, pen: 1.7, seed: 31, ink: '#23262f' }); }
    const s = el('button', 'sign', f), a = el('span', 'line', s); a.innerHTML = hand(L('form_name_v'), { size: 2.6, slant: 0.26, pen: 3, wobble: 0.8, seed: 5, ink: '#0b0e14' }); signs = [...a.querySelectorAll('path')]; const o = el('span', 'do', s), k = key(input, 'letlie'); if (k) o.append(k); o.append(L(game.settings.get('holds') === 'tap' ? 'form_sign_tap' : 'form_sign')); s.setAttribute('aria-label', T.label('letlie'));
    s.onpointerdown = e => { e.preventDefault(); input.touch('letlie', true); }; s.onpointerup = s.onpointerleave = s.onpointercancel = () => input.touch('letlie', false);
    const rest = V.filter(v => v !== 'letlie'); if (rest.length) { const v = el('div', 'verbs', list); v.style.marginTop = '1em'; for (const q of rest) slip(input, v, q, T.label(q) || L(q), () => K.answer(q), { cls: 'wide' }); }
  }
  /* the pen goes at the speed your hand holds: each stroke has its share of the time */
  function write(h) { const n = signs.length; for (let i = 0; i < n; i++) signs[i].style.strokeDashoffset = (1.001 - 1.001 * Math.max(0, Math.min(1, h * 1.04 * n - i))).toFixed(3); }
  function cards(P) {
    list.className = 'tk-list shows'; const r = el('div', 'row', list); P.cards.forEach((id, i) => { const T = thing(id, data), b = el('button', 'obj tk-slip' + (i === P.i ? ' on' : ''), r); b.style.padding = 0; b.innerHTML = T.front; b.setAttribute('aria-label', data.card(id).name); b.onclick = () => { if (i !== P.i && input.device === 'touch') { P.i = i; choose(); } else K.answer('show', id); }; });
    const d = data.card(P.cards[P.i]), a = el('div', 'cap', list); el('b', 'tk-do', a, d.name); el('p', '', a, d.line); const w = el('div', 'verbs', list), run = () => K.answer('show', P.cards[P.i]); slip(input, w, 'ok', L('show'), run); slip(input, w, 'back', L('back'), () => { K.picking = null; bus.emit('talk.pick', -1); });
  }
  /* STOP is on the screen from the first word to the last */
  function halt() {
    const T = K.now, s = T && T.stop, on = !!s && !s.said; if (!on) { if (stop) { stop.remove(); stop = null; } stopWas = ''; return; } const now = (s.late ? 'late' : 'on') + input.device; if (now === stopWas && stop) return; stopWas = now; if (stop) stop.remove();
    stop = slip(input, col, 'press', L('stop'), () => { if (K.now && K.now.choosing) K.answer('press'); else K.halt(); }, { cls: 'tk-stop ui' }); stop.classList.toggle('late', !!s.late);
  }
  /* ---------- in passing */
  function strip(w, s, vo) { off(air, !s); if (!s) return; air.dataset.who = vo ? 'vo' : w || ''; tape(aWho, name(w), w === 'nell' ? EAR : ''); tape(aSay, s); aSay.classList.toggle('inner', !vo && w === 'dez'); if (reply) { reply.remove(); reply = drain = null; } }
  function answer() { const R = K.radio.now; if (!R) return; if (reply) reply.remove(); off(air, false); reply = slip(input, air, 'nell', R.model.label('press') || L('answer_her'), () => K.radio.answer('press'), { cls: 'tk-reply ui' }); drain = el('i', 'drain', reply); leftWas = -1; }
  function questions(A) { off(ask, !A); ask.replaceChildren(); if (!A) return; tape(el('div', 'who tk-who', ask), name('nell'), EAR); const v = el('div', 'verbs', ask), by = Object.fromEntries(A.items.map(q => [q.verb, q])); put(v, [...A.items.map(q => q.verb), 'back'], q => by[q] ? slip(input, v, q, L(by[q].say), () => K.radio.asked(by[q].id)) : slip(input, v, 'back', L('never_mind'), () => K.radio.asked(null))); }
  const end = () => { off(col, true); off(c, true); if (stop) { stop.remove(); stop = null; } stopWas = ''; ink = signs = null; root.classList.remove('talking'); };
  bus.on('talk.line', line); bus.on('talk.choose', choose); bus.on('talk.pick', choose); bus.on('talk.end', end); bus.on('radio.line', l => strip(l.who, l.say)); bus.on('radio.choose', answer); bus.on('radio.end', () => strip()); bus.on('radio.ask', questions); bus.on('talk.bark', (w, s) => strip(w, s));
  bus.on('flow.say', (w, s, step) => strip(w, s, step && step.vo)); bus.on('flow.beat_end', () => { if (!K.radio.now) strip(); }); bus.on('flow.hush', () => strip());
  return {
    size() { if (K.now) { if (K.now.choosing) choose(); else if (K.now.line) line(K.now.line); } if (K.radio.asking) questions(K.radio.asking); if (reply) answer(); },
    frame() {
      if (!gone) { const old = lay.querySelector('.tk-col:not(.ui)'); if (old) { gone = true; const s = document.getElementById('tk-style'); if (s) s.remove(); for (const e of [...document.querySelectorAll('#scn .tk-col:not(.ui), #scn .tk-air:not(.ui), #scn .tk-ask:not(.ui), #scn .tk-nell')]) e.remove(); } }      /* talk/panel.js makes its own, and leaves them empty */
      const h = Math.round(K.holding * 100) / 100; if (h !== was) { was = h; if (ink) ink.style.transform = `scaleX(${h})`; if (signs) write(h); }
      if (K.now) { const T = K.now, s = T.stop; if (stop && (!s || s.said || (s.late ? 'late' : 'on') + input.device !== stopWas)) halt(); }
      const R = K.radio.now; if (drain && R && R.choosing) { const v = R.waits ? 1 : Math.round(R.left * 60) / 60; if (v !== leftWas) { leftWas = v; drain.style.transform = `scaleX(${v})`; } }
      const b = !!K.said; if (barked && !b && !R) strip(); barked = b; const o = game.paused || !!(U.open && U.open.kind === 'coat'); if (o !== airOff) { airOff = o; air.style.visibility = o ? 'hidden' : ''; }
    },
    reset() { end(); strip(); questions(null); }
  };
}
