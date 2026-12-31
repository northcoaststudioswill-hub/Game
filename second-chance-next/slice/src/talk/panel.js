/* TALK: its words on the screen. One column on the right for a talk, one strip along the bottom for the radio and for things said in passing.
   Paper is what you can do; dark is what somebody said. It stops drawing whatever the interface department says it draws: ui.draws = { talk: true, radio: true }. */
import { CSS } from './style.js';
export function makePanel(game, K) {
  const { bus, input, data } = game, L = data.line; let made = false, E = {}, hold = null, was = -1, drain = null, wasLeft = -1, device = '', holdV = '', stopWas = '';
  const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (parent) parent.append(e); return e; };
  const draws = k => !(game.ui.draws && game.ui.draws[k]), hide = (e, on) => e.classList.toggle('hid', on), name = id => (game.content.cast[id] || { name: '' }).name;
  function make() {
    if (made) return; made = true; if (!document.getElementById('tk-style')) { const s = document.createElement('style'); s.id = 'tk-style'; s.textContent = CSS; document.head.append(s); }
    const lay = game.ui.layer('talk'), hud = game.ui.layer('hud'); if (draws('talk')) lay.classList.add('tk'); E.col = el('div', 'tk-col hid', lay); E.box = el('div', 'tk-said', E.col); E.who = el('div', 'tk-who', E.box); E.say = el('div', 'tk-say', E.box); E.more = el('div', 'tk-more', E.box); E.box.onclick = () => K.next(); E.list = el('div', 'tk-list', E.col); E.stop = el('button', 'tk-slip tk-stop hid', E.col);
    E.stop.onclick = () => { const T = K.now; if (T && T.choosing) K.answer('press'); else K.halt(); };
    E.air = el('div', 'tk-air hid', hud); E.airWho = el('div', 'tk-who', E.air); E.airSay = el('div', 'tk-say', E.air); E.reply = el('button', 'tk-slip tk-reply hid', E.air); E.reply.onclick = () => K.radio.answer('press'); E.ask = el('div', 'tk-ask hid', lay); E.nell = el('button', 'tk-nell hid', hud, name('nell')); E.nell.onclick = () => { if (K.radio.now) K.radio.answer('press'); else K.radio.ask(); };
  }
  const key = act => { const k = input.label(act); if (!k) return null; const s = el('span', 'tk-key'); s.textContent = k; return s; };
  /* one slip of paper: a button and what it does. held: it fills while it is held down */
  function slip(parent, act, words, run, held) {
    const b = el('button', 'tk-slip', parent), k = key(act); if (held) { b.classList.add('tk-hold'); el('i', '', b); } if (k) b.append(k); el('span', 'tk-do', b, words); if (held) { el('span', 'tk-held', b, L('hold')); b.onpointerdown = e => { e.preventDefault(); input.touch('letlie', true); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => input.touch('letlie', false); } else b.onclick = run; return b;
  }
  function line(l) { make(); if (!draws('talk')) return; hold = null; E.col.classList.remove('tk-choosing', 'tk-picking'); E.list.replaceChildren(); hide(E.col, false); hide(E.box, !l.say); if (l.say) { E.who.textContent = name(l.who); E.say.textContent = l.say; E.box.dataset.who = l.who === 'dez' ? 'dez' : ''; more(true); } stop(); }
  const more = on => { E.more.replaceChildren(); if (on) { const k = key('ok'); if (k) E.more.append(k); el('span', '', E.more, L('next')); } };
  function choose() {
    make(); const T = K.now; if (!draws('talk') || !T || !T.choosing) return; hide(E.col, false); E.list.replaceChildren(); hold = null; const P = K.picking; E.col.classList.add('tk-choosing'); E.col.classList.toggle('tk-picking', !!P);
    if (P) { el('div', 'tk-head', E.list, L('show_what')); P.cards.forEach((c, i) => { const d = data.card(c), b = el('button', 'tk-slip tk-card' + (i === P.i ? ' on' : ''), E.list); el('span', 'tk-do', b, d.name); el('span', 'tk-note', b, d.line); b.onclick = () => K.answer('show', c); }); return; }
    for (const v of T.options) { if (v === 'press' && T.stop) continue; const b = slip(E.list, v, T.label(v) || L(v), v === 'show' ? () => K.pick() : () => K.answer(v), v === 'letlie'); if (v === 'letlie') { hold = b.querySelector('i'); was = -1; } } stop();
  }
  function stop() { const T = K.now, s = T && T.stop, on = !!s && !s.said; hide(E.stop, !on); E.col.classList.toggle('tk-stopping', on); if (!on) return; const now = (s.late ? 'late' : 'on') + device; if (now !== stopWas) { stopWas = now; E.stop.replaceChildren(); const k = key('press'); if (k) E.stop.append(k); el('span', 'tk-do', E.stop, L('stop')); } E.stop.classList.toggle('late', s.late); }
  function air(w, say, walk) { make(); if (!draws('radio')) return; hide(E.air, !say); if (!say) return; E.airWho.textContent = name(w); E.airSay.textContent = say; E.air.dataset.who = w === 'nell' ? 'nell' : ''; hide(E.reply, true); drain = null; }
  function reply() { make(); const T = K.radio.now; if (!T || !draws('radio')) return; hide(E.air, false); hide(E.reply, false); E.reply.replaceChildren(); drain = el('i', '', E.reply); const k = key('nell'); if (k) E.reply.append(k); el('span', 'tk-do', E.reply, T.model.label('press') || L('answer_her')); wasLeft = -1; }
  function ask(A) { make(); if (!draws('radio')) return; hide(E.ask, !A); E.ask.replaceChildren(); if (!A) return; el('div', 'tk-who', E.ask, name('nell')); for (const q of A.items) slip(E.ask, q.verb, L(q.say), () => K.radio.asked(q.id)); slip(E.ask, 'back', L('never_mind'), () => K.radio.asked(null)); }
  bus.on('talk.line', line); bus.on('talk.choose', choose); bus.on('talk.pick', choose); bus.on('talk.end', () => { if (made) { hide(E.col, true); stopWas = ''; } });
  bus.on('radio.line', l => air(l.who, l.say)); bus.on('radio.choose', reply); bus.on('radio.end', () => { if (made) hide(E.air, true); }); bus.on('radio.ask', ask); bus.on('talk.bark', (w, s) => air(w, s));
  bus.on('flow.say', (w, s, step) => { if (step && step.vo) { make(); hide(E.air, false); E.air.dataset.who = 'vo'; E.airWho.textContent = ''; E.airSay.textContent = s; hide(E.reply, true); } else air(w, s); }); bus.on('flow.beat_end', () => { if (made && !K.radio.now) hide(E.air, true); }); bus.on('flow.hush', () => { if (made) hide(E.air, true); });
  let barked = false;
  return {
    frame() {
      if (!made) make(); if (device !== input.device) { device = input.device; stopWas = ''; if (K.now) { if (K.now.choosing) choose(); else if (K.now.line) line(K.now.line); } }
      const h = Math.round(K.holding * 100); if (hold && h !== was) { was = h; hold.style.width = h + '%'; }
      const R = K.radio.now; if (drain && R && R.choosing) { const v = R.waits ? 100 : Math.round(R.left * 100); if (v !== wasLeft) { wasLeft = v; drain.style.width = v + '%'; } }
      const b = !!K.said; if (barked && !b && !R) hide(E.air, true); barked = b; const t = input.device === 'touch' && game.mode.is('street') && !!game.flow.goal() ? '' : 'hid'; if (E.nell.dataset.v !== t) { E.nell.dataset.v = t; hide(E.nell, !!t); }
    },
    reset() { if (!made) return; hide(E.col, true); hide(E.air, true); hide(E.ask, true); stopWas = ''; }
  };
}
