/* UI: the pages the story turns by itself: the name of the game, the white of a shot, and the last press: a print you turn over with your own hand, a time, a question.
   State is flow's (flow.ending.page); turning it is flow.ending.press(). A finger, the mouse and the stick can all take the paper by its edge: it follows, and past the middle it goes over. */
import { el, html, off, slip } from './dom.js'; import { hand } from './hand.js';
/* six letters over six letters: they are set to the same width, so the name is a block */
export function mark(L) { const [a, b] = L('title').split(' '), m = el('div', 'mark'), t = (w, y) => `<text x="0" y="${y}" textLength="270" lengthAdjust="spacing">${w}</text>`; html(`<svg viewBox="0 0 270 163" role="img" aria-label="${a} ${b}">${t(a, 77)}${t(b, 162)}</svg>`, m); el('p', '', m, L('title_under')); return m; }
/* lines of one hand on one page: all to the same scale */
function page(lines) { const P = lines.map((t, i) => hand(t, { size: 2, slant: 0.14, pen: 2.1, ink: '#4a4b50', wobble: 0.7, seed: 7 + i * 13 })), w = P.map(s => +/viewBox="0 0 ([\d.]+)/.exec(s)[1]), most = Math.max(...w); return P.map((s, i) => s.replace('style="', `style="width:${(w[i] / most * 100).toFixed(1)}%;`)).join(''); }
export function makeLast(game, U) {
  const { bus, input, data, settings } = game, F = () => game.flow, L = data.line, back = el('div', 'fl-flash ui', U.layer('world')), hud = U.layer('hud'), top = U.layer('sheet'); let title = null, print = null, card = null, path = null, turn = null, paper = null, hole = null, flash = 0, soft = false, shown = -1, ang = 0, drag = null, pushed = false, angWas = 0;
  function make() {
    if (print) return; print = el('div', 'fl-print ui hid', top); paper = el('div', 'fl-paper', print); el('div', 'pencil', paper).innerHTML = page([L('pencil_1'), L('pencil_2'), L('pencil_3')]);
    el('span', 'sr', paper, `${L('envelope_back_1')} ${L('envelope_back_2')}`); hole = html('<svg class="fl-hole" width="100%" height="100%"><path fill-rule="evenodd"/></svg>', print); path = hole.firstChild;
    print.onpointerdown = e => { if (e.target.closest('.fl-turn')) return; e.preventDefault(); bus.emit('input.gesture'); drag = { x: e.clientX, d: 0 }; print.classList.remove('free'); try { print.setPointerCapture(e.pointerId); } catch (er) { /* a made-up finger */ } }; print.onpointermove = e => { if (drag) { drag.d = e.clientX - drag.x; } };
    print.onpointerup = print.onpointercancel = () => { const d = drag; drag = null; if (!d) return; const p = F().ending.page; if (Math.abs(d.d) < 8 || (p && p.side === 'back' && Math.abs(ang) > 50)) F().ending.press(); else { print.classList.add('free'); ang = 0; } };
    card = el('div', 'fl-card ui hid', top); el('span', '', card, L('card_time').toLowerCase().replace(/(^|[ ,]+)([a-z])/g, (m, a, b) => a + (a === ', ' ? b : b.toUpperCase()))); el('b', '', card, sentence(L('card_question'))); card.onclick = () => F().ending.press();
  }
  const sentence = s => s[0].toUpperCase() + s.slice(1).toLowerCase();
  /* the print, cut down close with scissors and not straight: a hole in the dark, the shape of the paper */
  function cut() { const w = innerWidth, h = innerHeight, u = Math.min(h * 0.86, w * 1.1), x = w / 2, y = h * 0.47, P = [[-0.262, -0.468], [0.247, -0.487], [0.268, 0.452], [-0.249, 0.474]].map(p => `${(x + p[0] * u).toFixed(1)} ${(y + p[1] * u).toFixed(1)}`); path.setAttribute('d', `M0 0H${w}V${h}H0ZM${P.join('L')}Z`); }
  bus.on('flow.title', on => { if (!on) { if (title) title.remove(); title = null; return; } if (title) title.remove(); title = el('div', 'fl-title ui', hud); title.append(mark(L)); });
  bus.on('flow.shot', n => { soft = settings.get('flash') === 'soft' || settings.get('motion') === 'less'; flash = n === 1 ? (soft ? 0.62 : 1) : soft ? 0 : 0.22; });
  bus.on('flow.page', p => {
    if (!p && !print) return; make(); U.root.classList.toggle('paged', !!p); U.root.classList.toggle('plate', !!p && p.kind === 'print' && p.side === 'front'); off(print, !p || p.kind !== 'print'); off(card, !p || p.kind !== 'card'); if (!p) return; if (p.kind === 'card') { card.classList.toggle('q', !!p.question); return; }
    print.className = 'fl-print ui ' + p.side; hole.style.display = p.side === 'front' ? '' : 'none'; if (p.side === 'front') { cut(); if (settings.get('flash') !== 'soft') { flash = 0.7; soft = false; } } if (p.side === 'back') { ang = 0; angWas = 1; pushed = false; button(); } else if (turn) { turn.remove(); turn = null; }
  });
  function button() { if (turn) turn.remove(); turn = slip(input, print, 'press', L('envelope_turn'), () => F().ending.press(), { cls: 'fl-turn ui' }); }
  return {
    size() { const p = F() && F().ending && F().ending.page; if (!p || !print) return; if (p.side === 'front') cut(); if (p.side === 'back') button(); },
    fixed() { const p = F().ending.page; if (!p || p.side !== 'back' || pushed) return; if (Math.abs(input.x) > 0.96 && Math.abs(ang) > 84) { pushed = true; F().ending.press(); } },
    frame(alpha, real) {
      const v = Math.max(0, flash); if (v !== shown) { shown = v; back.style.opacity = (soft ? v * 0.5 : v * v).toFixed(3); back.style.background = soft ? '#8d9097' : '#fff'; } if (flash > 0) flash -= Math.min(0.1, real || 0.016) * (soft ? 1 : 3.2);
      const p = F().ending && F().ending.page; if (!p || p.side !== 'back' || !paper) return; const to = drag ? Math.max(-86, Math.min(86, drag.d / Math.max(200, paper.offsetWidth) * 105)) : Math.abs(input.x) > 0.12 ? input.x * 88 : 0; ang += (to - ang) * (drag ? 1 : 0.2); if (Math.abs(ang - angWas) > 0.2) { angWas = ang; paper.style.setProperty('--turn', ang.toFixed(1) + 'deg'); }
    },
    reset() { flash = 0; if (title) { title.remove(); title = null; } }
  };
}
