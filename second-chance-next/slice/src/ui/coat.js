/* UI: the coat. On the left what he carries: one thing in his hand, which you can turn over, and the rest in the pockets. On the right, on paper, tonight's question and what
   people told him about it, in their words. What he has put out is ruled through. Somebody who changed his story has both, the first one ruled through.
   Nothing is shown that he does not have, and nothing says what any of it means. */
import { el, html, key } from './dom.js'; import { thing } from './things.js';
const heard = {};      /* what he said when he first looked at each: it stays with the thing for as long as the page is open */
export function drawCoat(game, U, lay, m, E) {
  const { input, data } = game, L = data.line, it = m.items[m.i];
  if (!E) {
    while (lay.childElementCount > 1) lay.lastChild.remove(); lay.classList.remove('over'); const c = el('div', 'coat', lay), left = el('div', 'in', c), sheet = el('div', 'sheet', c); E = { coat: true, spin: 0, lean: 0, drag: null, at: -1, turned: false };
    if (m.items.length) { E.hold = el('div', 'hold', left); E.turn = el('div', 'turn', E.hold); const a = el('div', 'about', left); E.name = el('b', '', a); E.line = el('p', '', a); E.said = el('p', 'said', a); E.pockets = el('div', 'pockets', left); if (m.items.length > 1) E.each = m.items.map((q, i) => { const b = el('button', '', E.pockets); b.innerHTML = thing(q.card, data).front; b.setAttribute('aria-label', q.label); b.onclick = () => { m.turned = false; U.pick(i); m.look(q.card); }; return b; }); else E.pockets.remove(); turning(E, m, U); } else el('p', 'none', left, L('coat_nothing'));
    E.ways = el('div', 'ways', left); el('div', 'holes', sheet); if (m.question) el('h2', '', sheet, m.question); el('h3', '', sheet, L('coat_said')); E.told = el('div', 'told', sheet); const M = game.minute.model;
    for (const l of m.told) { const o = el('div', 'one' + (M.isOn(l.id) ? '' : ' out'), E.told), first = M.def.lights.find(q => q.id === l.id); el('b', '', o, l.who === 'dez' ? L('coat_you') : data.cast(l.who).name); if (M.S.moved.includes(l.id) && first && first.say !== l.say) el('p', 'was', el('div', 'ln', o), first.say); el('p', '', el('div', 'ln', o), l.say); } if (m.told.length < 2 && !m.told.some(l => l.who !== 'dez')) el('p', 'none', E.told, L('coat_nobody'));
    wrote(M, E.told, L, data);
    E.frame = () => { if (!E.turn || E.drag) return; const x = Math.max(-1, Math.min(1, input.lookX * 9)), to = x * 24; if (Math.abs(to - E.lean) > 0.3) { E.lean += (to - E.lean) * 0.2; pose(E); } };
  }
  if (it && E.at !== m.i) { E.at = m.i; const T = thing(it.card, data); E.turn.replaceChildren(html(`<div class="ft">${T.front}</div>`), html(`<div class="bk">${T.back}</div>`)); E.turn.style.aspectRatio = T.w + ' / ' + T.h; E.turn.style.setProperty('--ar', (T.w / T.h).toFixed(3)); E.turn.classList.add('live'); E.spin = 0; E.turned = false; E.name.textContent = it.label; E.line.textContent = it.value(); E.said.textContent = heard[it.card] || ''; if (E.each) E.each.forEach((b, i) => b.classList.toggle('on', i === m.i)); pose(E); void E.turn.offsetWidth; E.turn.classList.remove('live'); }
  if (it && E.turned !== !!m.turned) { E.turned = !!m.turned; E.spin += 180; pose(E); game.sound.play && game.sound.cues && game.sound.cues.card && game.sound.play('card'); }
  if (!m.ears) { m.ears = true; if (!drawCoat.on) { drawCoat.on = true; game.bus.on('talk.bark', (w, s) => { const o = U.open; if (!o || o.kind !== 'coat' || w !== 'dez') return; const c = o.items[o.i]; if (c) { heard[c.card] = s; o.fresh = true; U.redraw(); } }); } }
  if (it && m.fresh) { m.fresh = false; E.said.textContent = heard[it.card] || ''; }
  if (m.scroll) { E.told.scrollBy({ top: m.scroll * 90, behavior: 'smooth' }); m.scroll = 0; }
  E.ways.replaceChildren(); const touch = input.device === 'touch'; for (const [act, words, run] of [...(it ? [['ok', L('coat_turn'), () => U.run()]] : []), ['back', L('coat_shut'), U.close]]) { const e = el(touch ? 'button' : 'span', '', E.ways), k = key(input, act); if (k) e.append(k); e.append(words); e.onclick = run; e.style.cursor = 'pointer'; } return E;
}
/* and what you have put down in that street with your own hand: the names, and the one thing out of your coat. Only once there is any */
function wrote(M, p, L, data) {
  const S = M.S, N = Object.keys(S.named), P = Object.keys(S.put); if (!N.length && !P.length) return; const at = m => m && m.say || L('coat_road'), head = el('h3', 'again', p, L(S.entered ? 'coat_entered' : 'coat_wrote'));
  for (const f of N) { const d = M.def.figures.find(q => q.id === f), n = (M.def.names || []).find(q => q.id === S.named[f]), o = el('div', 'one mine', p); el('p', '', o, n ? n.name : data.cast(S.named[f]).name); el('b', '', o, at(d && M.near(...d.at, 3.2))); }
  for (const k of P) { const o = el('div', 'one mine', p); el('p', '', o, data.card(S.put[k]).name); el('b', '', o, at((M.def.marks || []).find(q => q.id === k))); } return head;
}
function pose(E) { E.turn.style.transform = `rotateZ(${E.at % 2 ? 2.4 : -2.2}deg) rotateY(${(E.spin + E.lean).toFixed(1)}deg)`; }
/* with a finger or the mouse: it turns as far as you drag it, and falls to the nearer side */
function turning(E, m, U) {
  const h = E.hold; h.onpointerdown = e => { E.drag = { x: e.clientX, moved: 0 }; E.turn.classList.add('live'); try { h.setPointerCapture(e.pointerId); } catch (er) { /* a made-up finger */ } };
  h.onpointermove = e => { if (!E.drag) return; const d = e.clientX - E.drag.x; E.drag.moved = d; E.lean = d * 0.55; pose(E); };
  h.onpointerup = h.onpointercancel = () => { const d = E.drag; if (!d) return; E.drag = null; E.turn.classList.remove('live'); const a = E.lean; E.lean = 0; if (Math.abs(d.moved) < 6) { U.run(); return; } const n = Math.round(a / 180); if (n) { E.spin += n * 180; if (n % 2) { E.turned = m.turned = !m.turned; m.look(m.items[m.i].card); } } pose(E); };
}
