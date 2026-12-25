/**
 * The last page. game.js writes the ending into #ending h2 and #endText as plain text; this sets it
 * as an epilogue that rises slowly by itself, with the city's account of what the courier did, and
 * can be read back with the right stick, the wheel or the arrows.
 */
import { words } from './menu.js';
import { calm } from './prefs.js';
const $ = (s) => document.querySelector(s);

export class Ending {
  constructor(game) { this.game = game; this.el = $('#ending'); this.shown = false; for (const b of this.el.querySelectorAll('.endfoot button')) words(b, b.textContent); }
  get open() { return !this.el.hidden; }
  /** The city she made, seen from the roof, by itself for a moment before the words come up over it. */
  picture(out) {
    const G = this.game; this.el.classList.toggle('shown', !calm());
    G.ui.stage.open('ending'); G.ui.stage.show(G.ui.shots.city(out));
  }
  leave() { this.el.classList.remove('shown'); this.game.ui.stage.close('ending'); }
  /** e: the ending; over: what was written down of the life (loop/). A short page first; the whole of it for whoever wants it. */
  tell(e, over) {
    const P = e.paras, gone = P.findIndex((p, i) => i > 0 && i < P.length - 1 && /stopped before|wasn’t there|missing|lost/.test(p)), short = P.length > 5 && !over?.out ? [...P.slice(0, e.lead || 2), ...(gone >= (e.lead || 2) ? [P[gone]] : []), ...(e.own ? [e.own] : []), P[P.length - 1]] : P;
    const more = $('#endMore'), out = !!over?.out; more.hidden = short.length === P.length; more.onclick = () => { more.hidden = true; more.classList.remove('padfocus'); $('#endText').textContent = [...P, ...tail].join('\n'); };
    const tail = out ? [] : ['And then, very faintly, fourteen seconds to the turn. A kettle. Your own ceiling.'];
    $('#endText').textContent = [...short, ...tail].join('\n'); words($('#restart'), out ? 'Begin again' : 'Wake up');
    this.life = over; this.picture(out);
  }

  _set() {
    this.game.ui.notices.clear();
    const G = this.game, src = $('#endText').textContent, page = $('#endPage');
    // whole sentences, gathered into short paragraphs
    const parts = src.includes('\n') ? src.split(/\n+/) : (src.match(/[^.!?…]+[.!?…]+[”’"]*\s*/g) || [src]).reduce((a, s) => { const l = a[a.length - 1]; if (l && l.length + s.length < 190) a[a.length - 1] = l + s; else a.push(s); return a; }, []);
    page.innerHTML = parts.map((p) => `<p>${p.trim().replace(/</g, '&lt;')}</p>`).join('');
    const known = G.citizens.filter((c) => c.trust).length, E = G.errands.stats;
    const rows = [[known, `of ${G.citizens.length} known by name`], [G.courier.delivered, 'parcels carried'], [E.done, 'errands run'], [G.events.helped, 'lent your wind'], [G.quest.bonus, 'days won'], [G.stories.keepsakes.length, 'keepsakes'], [G.events.stopped.length, 'lost before the end'], [this.life?.life > 1 ? this.life.life : 0, 'lives so far']].filter(([n], i) => n || i < 2);
    $('#endCount').innerHTML = rows.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('');
  }
  update(dt, I) {
    if (!this.open) { this.shown = false; return; }
    const box = $('#endScroll');
    if (!this.shown || this.src !== $('#endText').textContent) { this.shown = true; this.src = $('#endText').textContent; this.t = this.el.classList.contains('shown') ? -4 : 0; this.y = 0; this.held = false; this._set(); box.scrollTop = 0; $('#restart').classList.add('padfocus'); }
    this.t += dt;
    let own = I.scroll * 1.2; if (I.pressed.has('up')) own -= box.clientHeight * 0.4; if (I.pressed.has('down')) own += box.clientHeight * 0.4;
    I.pressed.delete('up'); I.pressed.delete('down');
    if (own) { this.held = true; this.y = box.scrollTop + own; box.scrollTop = this.y; }
    else if (!this.held && !calm() && this.t > 5) { this.y += dt * parseFloat(document.documentElement.style.fontSize) * 1.5; if (box.scrollTop + 60 < this.y || box.scrollTop > this.y + 60) this.held = true; else box.scrollTop = this.y; }
  }
}
