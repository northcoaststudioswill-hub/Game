/**
 * The settings: thin lines over the city out of focus. One page of them, and two more behind it, the controller and how things are
 * done. The lines are pieces of the document (`[data-pg=settings]` in game.html) so that whoever owns a setting can keep its own;
 * this page lends them a place. A touch, or A, changes a line to the next thing it can say; left and right go both ways.
 */
import { controls, navigate, setFocus } from './nav.js';
import { ACTIONS, KEYS } from '../pad/actions.js';
import { skin } from './skin.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
/** The winding key, as something a line can wear before it. */
const KEYMASK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 16' fill='none' stroke='%23000' stroke-width='1.500' stroke-linecap='round'%3E%3Ccircle cx='5' cy='4.500' r='3.300'/%3E%3Ccircle cx='5' cy='11.500' r='3.300'/%3E%3Cpath d='M8.500 8H37M31 8v4M35.500 8v3'/%3E%3C/svg%3E")`;
skin(`
[data-pg=settings] > h1 { margin: 0; font: 600 var(--h1)/1 var(--serif); letter-spacing: -.01em; text-shadow: var(--sh); } .p-settings .scroll { padding: var(--pt) var(--px) calc(var(--bar) + 7rem); } .p-settings .scroll > * { max-width: 46rem; } [data-of] > h2 { margin: 3rem 0 .2rem; font: italic 500 1.9rem/1.3 var(--serif); } [data-of]:first-of-type > h2 { margin-top: 2.8rem; }
.set { position: relative; display: flex; flex-wrap: wrap; align-items: center; width: 100%; min-height: 4.4rem; padding: 1.05rem 0; border-bottom: 1px solid #ffffff24; font: 500 1.5rem/1.35 var(--sans); color: #fff; text-align: left; } .set > span:first-child { flex: 1; } .set > b { font-weight: 450; opacity: .8; text-align: right; } .set > b::first-letter { text-transform: uppercase; } .set.go > span::after, #toTitle::after { content: '›'; float: right; font: 450 1.9rem/1 var(--sans); opacity: .7; } #toTitle { display: block; } #toTitle[data-armed] { color: var(--care); }
.set::before, #padSheet .side button::before, #padSheet .bb::before { content: ''; flex: none; width: 4rem; height: 1.6rem; margin-left: -4rem; opacity: 0; background: var(--you); -webkit-mask: ${KEYMASK} center / contain no-repeat; mask: ${KEYMASK} center / contain no-repeat; transition: margin .2s var(--ease), opacity .2s; } #toTitle::before { display: inline-block; vertical-align: -.2rem; } body:not(.touch) .set.padfocus::before { margin: 0 1.2rem 0 0; opacity: 1; } body:not(.touch) .set.padfocus { font-weight: 600; }
.set .why { flex-basis: 100%; order: 9; font: 450 var(--f2)/1.45 var(--sans); opacity: .72; padding-top: .5rem; text-wrap: pretty; } .set:not(.told) .why { display: none; }
.slide { touch-action: pan-y; } .whole > * { pointer-events: none; } .slide em { position: relative; flex: none; width: 9.2rem; height: 3rem; margin: -.7rem .6rem -.7rem 0; } .slide em::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; border-radius: 2px; background: #ffffff40; } .slide u { position: absolute; left: 0; top: 50%; height: 2px; margin-top: -1px; border-radius: 2px; background: #fff; } .slide u::after { content: ''; position: absolute; right: -.6rem; top: 50%; width: 1.2rem; height: 1.2rem; margin-top: -.6rem; border-radius: 50%; background: var(--you); } .slide b { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } .ctl .slide b, #padSheet .slide b { position: static; width: 5.4rem; height: auto; clip-path: none; overflow: visible; }
.p-settings .note, .ctl .note { padding: 1.2rem 0 .4rem; margin: 0; font-size: var(--f2); line-height: 1.5; opacity: .72; text-wrap: pretty; } .note .gl, #helpKeys .gl { height: 2rem; } .seg > button { display: none; }
.advice { list-style: none; margin: 1.6rem 0 0; padding: 0; } .advice li { padding: 1.4rem 0; border-bottom: 1px solid #ffffff24; font-size: 1.4rem; line-height: 1.52; text-wrap: pretty; } .advice b { display: block; margin-bottom: .2rem; font: 600 1.9rem/1.2 var(--serif); } #helpKeys h2 { margin: 3.4rem 0 1rem; font: italic 500 1.9rem/1.3 var(--serif); } #helpKeys .keys { display: grid; grid-template-columns: auto 1fr; gap: 1rem 1.6rem; margin: 0; align-items: center; font-size: 1.35rem; line-height: 1.45; } .keys dt { min-width: 4rem; } .keys dd { margin: 0; } .keys dd b { font-weight: 600; } .keys dd i { font: italic 500 1.5rem/1.3 var(--serif); opacity: .85; }
@media (min-aspect-ratio: 1.2) { .p-settings .scroll { display: grid; grid-template-columns: repeat(2, minmax(0, 46rem)); grid-template-rows: auto auto 1fr; gap: 0 7rem; align-content: start; } .p-settings .scroll > h1 { grid-column: 1 / 3; } .p-settings [data-of=picture] { grid-row: 2; } .p-settings [data-of=sound] { grid-row: 3; } .p-settings [data-of=game] { grid-column: 2; grid-row: 2 / 4; } .p-settings [data-of] > h2 { margin-top: 2.8rem; } .p-settings [data-of=controller], .p-settings [data-of=help] { grid-column: 1 / 3; } .ctl { columns: 2; column-gap: 7rem; max-width: 99rem !important; } .ctl > * { break-inside: avoid; } .ctl h4 { break-after: avoid; } .p-settings [data-of=help] { max-width: 99rem; } .advice { columns: 2; column-gap: 7rem; margin-top: 0; } .advice li { break-inside: avoid; } #helpKeys .keys { grid-template-columns: auto 1fr auto 1fr; } }
`);
/** What a line means, said under it while it is chosen. */
const WHY = {
  hudMode: 'What matters puts away what isn’t needed while you walk, and brings it back when it changes, or when you stand still.', motionMode: 'Off cuts from one thing to the next, and holds the main menu’s camera still.', Quality: 'It steps down by itself if the picture can’t keep up, once, unless you’ve chosen.', resMode: 'Keeps up draws fewer dots when things are busy.',
  fightAssist: 'Easier: slower, and half the harm. Told: a few lines, and nothing asked of you.', climbHelp: 'More help is a longer reach, a wider aim, and leaps that take themselves.', actionBtn: 'The rescues, the lamp round, the winding, the races over the roofs. Without them the days stay calm.', 'Pace of time': 'At the ordinary pace a day is under four minutes, not counting talk.', speechMode: 'How the words arrive when somebody talks.',
};

export class SettingsPage {
  constructor(game, satchel) {
    this.G = game; this.bag = satchel; this.node = $('[data-pg="settings"]'); this.at = 'main'; this.node.classList.add('scroll');
    // a handful of buttons of which one is on, shown as one line that goes through them
    for (const s of $$('.seg', this.node)) { const l = $$('button', s), b = document.createElement('button'), name = s.dataset.as, on = () => Math.max(0, l.findIndex((x) => x.classList.contains('on'))), draw = () => { b.innerHTML = `<span>${name}<i class="sr">: </i></span><b>${l[on()].textContent}</b>`; this._why(b); }; b.type = 'button'; b.className = 'set'; b.dataset.name = name; b._step = (d) => { l[(on() + d + l.length) % l.length].click(); }; b.onclick = () => b._step(1); s.after(b); new MutationObserver(draw).observe(s, { subtree: true, attributes: true, attributeFilter: ['class'] }); draw(); }
    this.node.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'), b = e.target.closest('.set'); if (g) { this.tab(g.dataset.go); this.G.sound.ui?.('page'); } else if (b) this.tell(b); });
  }
  html() { return ''; }
  shot() { return this.G.started ? this.bag.ui.shots.roof() : { blur: 8 }; }
  mount(root) { this.root = root; root.append(this.node); this.node.hidden = false; $('[data-of="help"]', this.node)._shown = () => this.help(); $('#toTitle').hidden = !this.G.started; $('#fullscreen').hidden = !document.fullscreenEnabled; this.bag.ui.menu.showVolume(); this.tab('main'); }
  unmount() { this.tell(null); $('#mPanel .mbody').append(this.node); this.node.hidden = true; this.root = null; }
  get sec() { return $(`[data-of="${this.at}"]`, this.node); }
  /** 'main' is the first page of it; 'controller' and 'help' are behind that. */
  tab(id) {
    const from = this.at; this.at = id; for (const s of $$('[data-of]', this.node)) s.hidden = id === 'main' ? ['controller', 'help'].includes(s.dataset.of) : s.dataset.of !== id;
    $('h1', this.node).textContent = { main: 'Settings', controller: 'The controller', help: 'How things are done' }[id]; $('h1', this.node).style.fontSize = id === 'main' ? '' : '3.8rem'; if (id !== 'main') this.sec._shown?.(); this.node.scrollTop = 0; const l = controls(this.node), back = id === 'main' && from !== 'main' && $(`[data-go="${from}"]`, this.node); setFocus(this.node, back || l[0], !!back); this.at0 = null; if (this.bag.isOpen) this.bag.footing(true);
  }
  /** The words under a line: for whichever is chosen, or was last touched. */
  tell(b) { for (const e of $$('.set.told', this.node)) if (e !== b) e.classList.remove('told'); if (b) { this._why(b); b.classList.add('told'); } }
  _why(b) { const t = WHY[b.id] || WHY[b.dataset.name]; if (t && !$('.why', b)) b.insertAdjacentHTML('beforeend', `<span class="why">${t}</span>`); }
  /** The controller's page opens sheets of its own, and then every press is theirs (pad/sheet.js). */
  raw(I) { return this.at === 'controller' && !!this.sec._input?.(I); }
  input(I) {
    const p = I.pressed, S = (k) => this.G.sound.ui?.(k); if (I.scroll) this.node.scrollTop += I.scroll; if (I.mode === 'touch') { for (const k of ['up', 'down', 'left', 'right', 'interact']) p.delete(k); }
    if (!controls(this.node).length || this.at === 'help') { if (p.has('up') || p.has('down')) this.node.scrollBy({ top: (p.has('down') ? 1 : -1) * this.node.clientHeight * 0.4, behavior: 'smooth' }); p.delete('interact'); return true; }
    const cur = navigate(this.node, I, S); if (cur && cur !== this.at0) { this.at0 = cur; if (I.mode !== 'touch') this.tell(cur); this.bag.footing(); } if (cur?.classList.contains('told') && !$('.why', cur)) this._why(cur); return true;
  }
  cancel() { if (this.at === 'main') return false; this.tab('main'); return true; }
  back() { return this.at === 'main' ? '' : 'Back to the settings'; }
  foot() { const c = this.node.querySelector('.padfocus'); return this.at === 'help' ? [['scroll', 'Read on']] : [['confirm', c?.classList.contains('go') ? 'Go in' : 'Change'], ...(c?._step ? [['nav', 'Less, or more']] : [])]; }
  /** The written help draws its buttons from the list of what the hands can do, so it is never out of date. */
  help() {
    const I = this.G.input; if (!I || this._rev === I.bindings.rev) return; this._rev = I.bindings.rev; const box = $('#helpKeys'), row = (g, t) => `<dt>${g}</dt><dd>${t}</dd>`, does = (a) => `<b>${a.name}.</b> ${a.does || ''}${a.fight && a.fight !== a.does ? `. <i>In a fight: ${a.fight[0].toLowerCase()}${a.fight.slice(1)}</i>` : ''}`;
    const pad = [row(I.glyph('stick'), 'Walk'), row(I.glyph('look'), 'Look about; in a page, scroll'), ...ACTIONS.map((a) => row(I.glyph(a.id), does(a)))].join(''), keys = [row(I.glyph('stick'), 'Walk'), row(I.glyph('look'), 'Hold and drag to look about'), ...KEYS.filter((k) => !['fwd', 'bwd', 'left', 'right'].includes(k.id)).map((k) => row(I.glyph(k.id), does(k)))].join('');
    const touch = '<h2>With your thumbs</h2><p style="font-size:1.4rem;line-height:1.52">Your left thumb walks: put it down anywhere on the left. Push past the rim to run. Your right thumb looks about; two fingers on the right move the camera in and out. The hand does whatever it says beside it, and the arrow jumps and climbs. The ring of dots has the rest: whistle, sit, let time pass, mark a spot. In a fight the same buttons strike, dodge and guard.</p>', P = `<h2>On the controller</h2><dl class="keys" data-device="pad">${pad}</dl>`, K = `<h2>On the keyboard</h2><dl class="keys" data-device="keyboard">${keys}</dl>`;
    box.innerHTML = I.mode === 'touch' ? touch + P + K : I.mode === 'pad' ? P + K + touch : K + P + touch; I.glyphs.refresh(box);
  }
}
