/**
 * The settings, as a page: sections down the left, their rows on the right. It is one piece of the document (`[data-pg=settings]`)
 * that lives on the title and is lent to the satchel. A section with buttons of its own can take the hands: `_input(I)` on its
 * [data-of], and `_shown()` when it is opened.
 */
import { controls, navigate, setFocus } from './nav.js';
import { ACTIONS, KEYS } from '../pad/actions.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

export class SettingsPage {
  constructor(game, satchel) { this.G = game; this.bag = satchel; this.node = $('[data-pg="settings"]'); this.node.addEventListener('click', (e) => { const b = e.target.closest('.secs [data-tab]'); if (b) { this.tab(b.dataset.tab); this.enter(); } }); this.node.querySelector('[data-of="help"]')._shown = () => this.help(); this.tab('picture', true); }
  html() { return ''; }
  mount(root) { root.append(this.node); this.node.classList.remove('intitle'); this.tab(this.at, true); this.out(); }
  unmount() { $('#mPanel .mbody').append(this.node); this.node.classList.add('intitle'); this.tab('picture', true); }
  get sec() { return $(`[data-of="${this.at}"]`, this.node); }
  get inside() { return !!this.node.querySelector('[data-of] .padfocus'); }
  tab(id, quiet) { if (this.at === id && !quiet) return; this.at = id; $$('.secs [data-tab]', this.node).forEach((b) => b.classList.toggle('on', b.dataset.tab === id)); $$('[data-of]', this.node).forEach((d) => (d.hidden = d.dataset.of !== id)); $('.rows', this.node).scrollTop = 0; this.sec._shown?.(); }
  /** Into the rows, and back to the list of sections. */
  enter() { const l = controls(this.sec); if (l.length) setFocus(this.node, l[0]); return !!l.length; }
  out() { $('.rows', this.node).scrollTop = 0; setFocus(this.node, $(`.secs [data-tab="${this.at}"]`, this.node)); }
  next(d) { const l = $$('.secs [data-tab]', this.node), i = l.findIndex((b) => b.dataset.tab === this.at); this.tab(l[(i + d + l.length) % l.length].dataset.tab); this.out(); }
  /** The Controller section opens sheets of its own, and then every press is theirs (pad/sheet.js). */
  raw(I) { return !!this.sec._input?.(I); }
  input(I) {
    const p = I.pressed, S = (k) => this.G.sound.ui?.(k), box = $('.rows', this.node); if (I.scroll) box.scrollTop += I.scroll;
    if (this.inside) {
      const cur = this.node.querySelector('[data-of] .padfocus');
      if (p.has('cancel')) { p.delete('cancel'); S('back'); this.out(); return true; }
      if (p.has('left') && cur && !cur._step) { const a = cur.getBoundingClientRect(); if (!controls(this.sec).some((e) => { const b = e.getBoundingClientRect(); return b.right <= a.left + 4 && Math.abs(b.top - a.top) < a.height; })) { p.delete('left'); S('move'); this.out(); return true; } }
      navigate(this.sec, I, S); return true;
    }
    const secs = $('.secs', this.node); if ((p.has('right') || p.has('interact')) && secs.querySelector('.padfocus[data-tab]')) { p.delete('right'); p.delete('interact'); if (this.enter()) S('select'); else box.scrollBy({ top: 0 }); return true; }
    if (!controls(this.sec).length && p.has('right')) p.delete('right');
    const cur = navigate(secs, I, S); if (cur?.dataset.tab && cur.dataset.tab !== this.at) this.tab(cur.dataset.tab); return true;
  }
  back() { return this.inside ? 'Back to the list' : ''; }
  foot() { const n = controls(this.sec).length; return this.inside ? [['confirm', 'Change'], ['nav', 'Move, or turn it up and down']] : [...(n ? [['confirm', 'Go in']] : [['scroll', 'Read on']])]; }
  /** The written help draws its buttons from the list of what the hands can do, so it is never out of date. */
  help() {
    const I = this.G.input; if (!I || this._rev === I.bindings.rev) return; this._rev = I.bindings.rev; const box = $('#helpKeys'), row = (g, t) => `<dt>${g}</dt><dd>${t}</dd>`;
    const pad = [row(I.glyph('stick'), 'Walk'), row(I.glyph('look'), 'Look about; in a page, scroll'), ...ACTIONS.map((a) => row(I.glyph(a.id), `<b>${a.name}.</b> ${a.does}${a.fight && a.fight !== a.does ? `. <i>In a fight: ${a.fight[0].toLowerCase()}${a.fight.slice(1)}</i>` : ''}`))].join('');
    const keys = [row(I.glyph('stick'), 'Walk'), row(I.glyph('look'), 'Hold and drag to look about'), ...KEYS.filter((k) => !['fwd', 'bwd', 'left', 'right'].includes(k.id)).map((k) => row(I.glyph(k.id), `<b>${k.name}.</b> ${k.does || ''}${k.fight && k.fight !== k.does ? `. <i>In a fight: ${k.fight[0].toLowerCase()}${k.fight.slice(1)}</i>` : ''}`))].join('');
    box.innerHTML = `<h4>On the controller</h4><dl class="keys" data-device="pad">${pad}</dl><h4>On the keyboard</h4><dl class="keys" data-device="keyboard">${keys}</dl><h4>By touch</h4><p>Your left thumb walks: put it down anywhere on the left. Push past the rim to run. Your right thumb looks about; two fingers on the right move the camera in and out. The hand does whatever it says beside it, and the arrow jumps and climbs. The ring of dots has the rest: whistle, sit, let time pass, mark a spot. In a fight the same buttons strike, dodge and guard.</p>`; I.glyphs.refresh(box);
  }
}
