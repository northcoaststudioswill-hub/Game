// The heads-up layer: as little as possible on screen while playing, all of it in the shared design
// language (theme.js). Loading veil; integrity (top left); the borrowed memory's time (top centre);
// a place's name as you enter it; one context prompt; story toasts; notices for what the journal has
// gained; the pause and journal buttons (top right); a short controls card on first play.

import { style, icon, keycap, esc } from './theme.js';

const CSS = `
#ui { position: fixed; inset: 0; pointer-events: none; z-index: 5; color: var(--uw-ivory); font-family: var(--uw-serif); }
#ui * { box-sizing: border-box; }
.uw-veil { position: absolute; inset: 0; z-index: 30; background: radial-gradient(120% 90% at 50% 40%, #2a1e15, #120d09 70%); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; transition: opacity 1.2s ease; }
.uw-veil.gone { opacity: 0; }
.uw-veil-title { font: 400 clamp(26px, 5.6vw, 54px)/1 var(--uw-serif); letter-spacing: 0.34em; text-indent: 0.34em; }
.uw-veil .uw-strata { width: min(46vw, 380px); }
.uw-veil-sub { font: 600 10.5px/1 var(--uw-sans); letter-spacing: 0.42em; text-indent: 0.42em; text-transform: uppercase; color: var(--uw-ivory-dim); animation: uw-breathe 2.4s ease-in-out infinite; }

.uw-integrity { position: absolute; left: var(--uw-safe-l); top: calc(var(--uw-safe-t) + 4px); display: flex; flex-direction: column; gap: 6px; opacity: 0.6; transition: opacity .6s; }
.uw-integrity.hot { opacity: 1; }
.uw-integrity .ribs { display: flex; gap: 3px; align-items: flex-end; }
.uw-integrity .ribs i { display: block; width: 14px; height: 2px; background: var(--uw-ivory); transition: background .4s, box-shadow .4s; }
.uw-integrity .ribs i.off { background: var(--uw-ivory-faint); }
.uw-integrity.hot .ribs i:not(.off) { background: var(--uw-amber); box-shadow: 0 0 6px rgba(242,197,107,0.6); }
.uw-integrity span { font: 600 8.5px/1 var(--uw-sans); letter-spacing: 0.32em; text-transform: uppercase; color: var(--uw-ivory-dim); }
.uw-top { position: absolute; right: var(--uw-safe-r); top: var(--uw-safe-t); display: flex; gap: 8px; }
.uw-icon { pointer-events: auto; touch-action: manipulation; -webkit-tap-highlight-color: transparent; cursor: pointer; position: relative; width: 40px; height: 40px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; color: var(--uw-ivory); background: rgba(22,16,12,0.42); border: 1px solid var(--uw-ivory-faint); transition: background .2s, border-color .2s, color .2s; }
.uw-icon:hover, .uw-icon:active { border-color: var(--uw-amber); color: var(--uw-amber-hot); background: rgba(40,28,18,0.7); }
.uw-icon .uw-dot { position: absolute; right: 2px; top: 2px; display: none; }
.uw-icon.new .uw-dot { display: block; animation: uw-breathe 1.6s ease-in-out infinite; }

.uw-status { position: absolute; left: 50%; top: var(--uw-safe-t); transform: translateX(-50%); opacity: 0; transition: opacity .4s; text-align: center; }
.uw-status.on { opacity: 1; }
.uw-status-name { font: 600 10.5px/1 var(--uw-sans); letter-spacing: 0.32em; text-indent: 0.32em; text-transform: uppercase; color: var(--uw-amber); text-shadow: 0 1px 8px rgba(0,0,0,0.6); }
.uw-bar { position: relative; margin: 8px auto 0; width: 180px; height: 5px; }
.uw-bar::before, .uw-bar::after { content: ''; position: absolute; left: 0; right: 0; height: 1px; background: var(--uw-ivory-faint); }
.uw-bar::before { top: 0; } .uw-bar::after { bottom: 0; left: 14%; right: 14%; }
.uw-bar i { position: absolute; left: 0; top: 0; height: 1px; background: var(--uw-amber); box-shadow: 0 0 6px rgba(242,197,107,0.7); width: 100%; }

.uw-place { position: absolute; left: 50%; top: calc(var(--uw-safe-t) + 34px); transform: translateX(-50%); text-align: center; opacity: 0; transition: opacity 1.4s ease; white-space: nowrap; }
.uw-place.on { opacity: 1; }
.uw-place::before { content: ''; position: absolute; left: -60px; right: -60px; top: -18px; bottom: -16px; z-index: -1; background: radial-gradient(closest-side, rgba(16,11,8,0.55), rgba(16,11,8,0.28) 60%, transparent); }
.uw-place .t { font: 400 clamp(17px, 2.6vw, 25px)/1 var(--uw-serif); letter-spacing: 0.3em; text-indent: 0.3em; text-transform: uppercase; text-shadow: 0 2px 16px rgba(0,0,0,0.7); }
.uw-place .uw-strata { width: 220px; margin: 10px auto 8px; }
.uw-place .s { font: italic 400 14px/1 var(--uw-serif); color: var(--uw-ivory-dim); text-shadow: 0 1px 10px rgba(0,0,0,0.8); }

.uw-prompt { position: absolute; left: 50%; bottom: max(17vh, 92px); transform: translate(-50%, 8px); opacity: 0; transition: opacity .25s, transform .25s var(--uw-ease);
  display: flex; align-items: center; gap: 10px; padding: 7px 16px 7px 8px; white-space: nowrap; font: 400 15px/1 var(--uw-serif); letter-spacing: 0.04em;
  background: linear-gradient(90deg, rgba(22,16,12,0.15), rgba(22,16,12,0.72) 18%, rgba(22,16,12,0.72) 82%, rgba(22,16,12,0.15)); border-top: 1px solid var(--uw-amber-line); border-bottom: 1px solid var(--uw-amber-line); }
.uw-prompt.on { opacity: 1; transform: translate(-50%, 0); }

.uw-toast { position: absolute; left: 50%; top: 23%; transform: translateX(-50%); width: min(86vw, 560px); text-align: center; opacity: 0; transition: opacity .9s ease; }
.uw-toast.on { opacity: 1; }
.uw-toast .uw-label { display: block; margin-bottom: 9px; text-shadow: 0 1px 8px rgba(0,0,0,0.8); }
.uw-toast .uw-strata { width: 60%; margin: 0 auto 10px; }
.uw-toast p { margin: 0; font: italic 400 clamp(15px, 2.1vw, 19px)/1.5 var(--uw-serif); text-shadow: 0 1px 14px rgba(10,6,3,0.95), 0 0 3px rgba(10,6,3,0.7); }

.uw-notes { position: absolute; right: var(--uw-safe-r); top: calc(var(--uw-safe-t) + 50px); display: flex; flex-direction: column; gap: 8px; align-items: flex-end; }
.uw-note { display: flex; align-items: center; gap: 10px; padding: 7px 12px 8px 10px; min-width: 190px; max-width: min(70vw, 290px); animation: uw-rise .5s var(--uw-ease); transition: opacity .6s, transform .6s; }
.touch-ui .uw-notes { right: auto; left: var(--uw-safe-l); top: calc(var(--uw-safe-t) + 40px); align-items: flex-start; }
@media (orientation: portrait) { .touch-ui .uw-notes { top: 46%; } }
.uw-note.out { opacity: 0; transform: translateX(12px); }
.uw-note .sw { flex: none; width: 10px; height: 10px; border-radius: 50%; box-shadow: 0 0 0 3px rgba(255,255,255,0.06); }
.uw-note .b { display: flex; flex-direction: column; gap: 5px; }
.uw-note .uw-label { font-size: 9.5px; }
.uw-note .n { font: 400 15px/1.15 var(--uw-serif); }
.uw-note .m { font: italic 400 12px/1.3 var(--uw-serif); color: var(--uw-ivory-dim); }

.uw-hints { position: absolute; left: var(--uw-safe-l); bottom: var(--uw-safe-b); padding: 12px 14px 12px; width: 268px; opacity: 0; transform: translateY(6px); transition: opacity .6s, transform .6s var(--uw-ease); }
.uw-hints.on { opacity: 1; transform: none; }
.uw-hints .uw-label { display: flex; justify-content: space-between; margin-bottom: 10px; }
.uw-hints .uw-label em { font-style: normal; color: var(--uw-ivory-dim); letter-spacing: 0.12em; }
.uw-hints .r { display: flex; align-items: center; gap: 10px; min-height: 27px; font: 400 14px/1.2 var(--uw-serif); }
.uw-hints .r .k { display: flex; gap: 3px; min-width: 74px; }
.touch-ui .uw-hints { left: 50%; bottom: auto; top: calc(var(--uw-safe-t) + 54px); transform: translateX(-50%); width: min(70vw, 340px); }
`;

/** The first-play card: only what is needed to start; everything else is in the pause menu. */
const HINTS = {
  keyboard: [[['W', 'A', 'S', 'D'], 'move'], [['Mouse'], 'look'], [['Space'], 'jump · climb'], [['E'], 'interact'], [['Esc'], 'pause · all controls']],
  gamepad: [[['L'], 'move'], [['R'], 'look'], [['A'], 'jump · climb'], [['Y'], 'interact'], [['☰'], 'pause · all controls']],
  touch: [[['◐'], 'left thumb: move'], [['◑'], 'right thumb: look'], [['❚❚'], 'pause · all controls']],
};

export class Hud {
  constructor(root) {
    style(CSS);
    this.root = root;
    root.innerHTML = `
      <div class="uw-integrity"><div class="ribs">${'<i></i>'.repeat(6)}</div><span>Integrity</span></div>
      <div class="uw-status"><div class="uw-status-name"></div><div class="uw-bar"><i></i></div></div>
      <div class="uw-place"><div class="t"></div><div class="uw-strata"></div><div class="s"></div></div>
      <div class="uw-toast"><span class="uw-label"></span><div class="uw-strata"></div><p></p></div>
      <div class="uw-prompt"><span class="k"></span><span class="uw-prompt-text"></span></div>
      <div class="uw-hints uw-panel"></div>
      <div class="uw-notes"></div>
      <div class="uw-top"><div class="uw-icon j" role="button" aria-label="Journal">${icon('journal', 20)}<span class="uw-dot"></span></div><div class="uw-icon p" role="button" aria-label="Pause">${icon('pause', 20)}</div></div>
      <div class="uw-veil"><div class="uw-veil-title">THE UNWRITTEN</div><div class="uw-strata"></div><div class="uw-veil-sub">reconstructing</div></div>`;
    const $ = (s) => root.querySelector(s);
    this.veil = $('.uw-veil'); this.prompt = $('.uw-prompt'); this.promptText = $('.uw-prompt-text'); this.key = $('.uw-prompt .k');
    this.status = $('.uw-status'); this.statusName = $('.uw-status-name'); this.bar = $('.uw-bar i');
    this.toastEl = $('.uw-toast'); this.hints = $('.uw-hints'); this.notes = $('.uw-notes');
    this.integrity = $('.uw-integrity'); this.ribs = [...root.querySelectorAll('.ribs i')];
    this.place = $('.uw-place'); this.top = $('.uw-top'); this.bJournal = $('.uw-icon.j'); this.bPause = $('.uw-icon.p');
    this.device = ''; this.hintsOn = false; this._toastT = 0; this._placeT = 0; this._promptOn = false; this._hp = -1; this._hotT = 0;
    this.onPause = null; this.onJournal = null;
    const tap = (el, fn) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    tap(this.bPause, () => this.onPause && this.onPause());
    tap(this.bJournal, () => this.onJournal && this.onJournal());
  }

  /** Lift the loading veil (the title screen is the menu's). */
  reveal() { this.veil.classList.add('gone'); setTimeout(() => { this.veil.style.display = 'none'; }, 1300); }
  /** Show or hide everything that belongs to play (menus hide it). */
  setPlaying(on) { for (const el of [this.integrity, this.top, this.notes]) el.style.visibility = on ? '' : 'hidden'; if (!on) { this.setPrompt(''); this.showHints(false); } }

  setDevice(d) {
    if (d === this.device) return; this.device = d;
    document.body.classList.toggle('touch-ui', d === 'touch');
    this.key.innerHTML = keycap(d, d === 'gamepad' ? 'Y' : 'E');
    const H = HINTS[d] || HINTS.keyboard;
    this.hints.innerHTML = `<div class="uw-label">First steps <em>${d === 'keyboard' ? 'H hides' : ''}</em></div>` + H.map(([ks, v]) => `<div class="r"><span class="k">${ks.map((k) => `<span class="uw-kc${d === 'gamepad' && k.length === 1 ? ' round' : ''}">${esc(k)}</span>`).join('')}</span>${esc(v)}</div>`).join('');
  }
  showHints(on) { this.hintsOn = on; this.hints.classList.toggle('on', on); }

  setPrompt(text) {
    const on = !!text;
    if (on && this.promptText.textContent !== text) this.promptText.textContent = text;
    if (on !== this._promptOn) { this._promptOn = on; this.prompt.classList.toggle('on', on); }
  }
  setStatus(name, frac) {
    const on = !!name; this.status.classList.toggle('on', on);
    if (on) { this.statusName.textContent = name; this.bar.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`; }
  }
  setHealth(frac) {
    const n = Math.round(Math.max(0, Math.min(1, frac)) * this.ribs.length);
    if (n === this._hp) return;
    if (this._hp >= 0) { this.integrity.classList.add('hot'); clearTimeout(this._hotT); this._hotT = setTimeout(() => this.integrity.classList.remove('hot'), 2200); }
    this._hp = n; this.ribs.forEach((r, i) => r.classList.toggle('off', i >= n));
  }
  toast(title, text, seconds = 6) {
    this.toastEl.querySelector('.uw-label').textContent = title;
    this.toastEl.querySelector('p').innerHTML = text;
    this.toastEl.classList.add('on');
    clearTimeout(this._toastT); this._toastT = setTimeout(() => this.toastEl.classList.remove('on'), seconds * 1000);
  }
  /** A place's name as you enter it. */
  showPlace(title, sub = '') {
    this.place.querySelector('.t').textContent = title; this.place.querySelector('.s').textContent = sub;
    this.place.classList.add('on'); clearTimeout(this._placeT); this._placeT = setTimeout(() => this.place.classList.remove('on'), 4200);
  }
  /** A small card (top right; top left on touch): what the journal just gained. Queued: one at a time, never over a toast. */
  notice(label, name, meaning = '', colour = '#f2c56b', seconds = 6) {
    (this._q = this._q || []).push([label, name, meaning, colour, seconds]);
    this.bJournal.classList.add('new');
    if (!this._pump) this._pump = setInterval(() => this._nextNotice(), 350);
  }
  _nextNotice() {
    const now = performance.now();
    if (!this._q.length) { clearInterval(this._pump); this._pump = 0; return; }
    if (this.toastEl.classList.contains('on') || now - (this._lastNote || 0) < 1600 || this.notes.children.length >= 2) return;
    this._lastNote = now;
    const [label, name, meaning, colour, seconds] = this._q.shift();
    const el = document.createElement('div'); el.className = 'uw-note uw-panel';
    el.innerHTML = `<span class="sw" style="background:${colour}"></span><span class="b"><span class="uw-label">${esc(label)}</span><span class="n">${esc(name)}</span>${meaning ? `<span class="m">${esc(meaning)}</span>` : ''}</span>`;
    this.notes.appendChild(el);

    setTimeout(() => el.classList.add('out'), seconds * 1000);
    setTimeout(() => el.remove(), seconds * 1000 + 700);
  }
  journalSeen() { this.bJournal.classList.remove('new'); }
}
