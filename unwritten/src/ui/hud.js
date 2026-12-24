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

.uw-toast { position: absolute; left: 50%; top: calc(var(--uw-safe-t) + 52px); transform: translateX(-50%); width: min(86vw, 560px); text-align: center; opacity: 0; transition: opacity .9s ease; }
.uw-toast.on { opacity: 1; }
.uw-place.hush, .uw-hints.hush { opacity: 0 !important; transition: opacity .4s ease; }
.touch-ui .uw-toast { top: calc(var(--uw-safe-t) + 58px); width: min(42vw, 400px); }
.touch-ui .uw-toast p { font-size: 14.5px; line-height: 1.42; }
@media (orientation: portrait) { .touch-ui .uw-toast { width: 84vw; top: 18%; } }
.uw-toast .uw-label { display: block; margin-bottom: 9px; text-shadow: 0 1px 8px rgba(0,0,0,0.8); }
.uw-toast .uw-strata { width: 60%; margin: 0 auto 10px; }
.uw-toast p { margin: 0; font: italic 400 clamp(15px, 2.1vw, 19px)/1.5 var(--uw-serif); text-shadow: 0 1px 14px rgba(10,6,3,0.95), 0 0 3px rgba(10,6,3,0.7); }

/* a soft dark behind it, so it reads over striped rock and pale ground */
.uw-toast::before { content: ''; position: absolute; left: -70px; right: -70px; top: -26px; bottom: -30px; z-index: -1; background: radial-gradient(closest-side, rgba(16,11,8,0.62), rgba(16,11,8,0.40) 62%, transparent); }
/* a phone held sideways, by touch or with a pad: down the left side, clear of him and of whatever he is fighting */
@media (max-height: 520px) and (orientation: landscape) {
  .uw-toast, .touch-ui .uw-toast { left: var(--uw-safe-l); top: calc(var(--uw-safe-t) + 36px); transform: none; width: min(33vw, 300px); text-align: left; }
  .uw-toast::before { left: calc(-1 * var(--uw-safe-l) - 4px); right: -46px; top: -14px; bottom: -18px; background: linear-gradient(90deg, rgba(16,11,8,0.66), rgba(16,11,8,0.50) 62%, transparent); -webkit-mask-image: linear-gradient(transparent, #000 14px, #000 calc(100% - 18px), transparent); mask-image: linear-gradient(transparent, #000 14px, #000 calc(100% - 18px), transparent); }
  .uw-toast .uw-label { margin-bottom: 7px; } .uw-toast .uw-strata { width: 46%; margin: 0 0 7px; }
  .uw-toast p, .touch-ui .uw-toast p { font-size: 14px; line-height: 1.36; }
  .uw-thread.hush { opacity: 0 !important; transition: opacity .4s ease; }
}
.uw-notes { position: absolute; right: var(--uw-safe-r); top: calc(var(--uw-safe-t) + 50px); display: flex; flex-direction: column; gap: 8px; align-items: flex-end; }
.uw-note { display: flex; align-items: center; gap: 10px; padding: 7px 12px 8px 10px; min-width: 190px; max-width: min(70vw, 290px); animation: uw-rise .5s var(--uw-ease); transition: opacity .6s, transform .6s; }
.touch-ui .uw-notes { right: var(--uw-safe-r); left: auto; top: calc(var(--uw-safe-t) + 50px); align-items: flex-end; max-width: 42vw; }
.touch-ui .uw-note { min-width: 0; padding: 5px 10px 6px 8px; gap: 8px; }
.touch-ui .uw-note .n { font-size: 13.5px; }
.touch-ui .uw-note .m { font-size: 11px; }
.touch-ui .uw-tip { bottom: calc(var(--uw-safe-b) + 6px); width: min(50vw, 400px); padding: 7px 12px 8px; font-size: 13.5px; }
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

.uw-thread { position: absolute; left: var(--uw-safe-l); top: calc(var(--uw-safe-t) + 40px); max-width: min(46vw, 330px); opacity: 0; transform: translateX(-6px); transition: opacity .8s, transform .8s var(--uw-ease); text-shadow: 0 1px 8px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.6); }
.uw-thread.on { opacity: 1; transform: none; }
.uw-thread .a { font: 600 9px/1 var(--uw-sans); letter-spacing: 0.3em; text-transform: uppercase; color: var(--uw-amber); display: flex; gap: 10px; align-items: center; }
.uw-thread .a::after { content: ''; width: 34px; height: 1px; background: linear-gradient(90deg, var(--uw-amber-line), transparent); }
.uw-thread .t { margin-top: 6px; font: 400 15px/1.3 var(--uw-serif); }
.uw-thread .t em { font-style: normal; color: var(--uw-ivory-dim); font-size: 13px; margin-left: 6px; }
.uw-thread .h { margin-top: 5px; font: italic 400 13px/1.4 var(--uw-serif); color: var(--uw-ivory-dim); max-height: 0; overflow: hidden; transition: max-height 1s ease; }
.uw-thread .h.on { max-height: 80px; }
.uw-thread.flash .t { animation: uw-thread-in 1.4s var(--uw-ease); }
@keyframes uw-thread-in { 0% { opacity: 0; transform: translateY(4px); } 100% { opacity: 1; transform: none; } }
.touch-ui .uw-thread { top: calc(var(--uw-safe-t) + 34px); max-width: 44vw; }
.touch-ui .uw-thread .t { font-size: 13.5px; }
.uw-act { position: absolute; left: 50%; top: 30%; transform: translate(-50%, -50%); text-align: center; opacity: 0; transition: opacity 1.6s ease; white-space: nowrap; pointer-events: none; }
.uw-act.on { opacity: 1; }
.touch-ui .uw-act { top: 60%; }
@media (max-height: 520px) and (orientation: landscape) { .uw-act, .touch-ui .uw-act { top: 26%; } .uw-act .t { font-size: 24px; } }
.uw-act::before { content: ''; position: absolute; left: -90px; right: -90px; top: -40px; bottom: -36px; z-index: -1; background: radial-gradient(closest-side, rgba(16,11,8,0.6), rgba(16,11,8,0.3) 60%, transparent); }
.uw-act .n { font: 400 15px/1 var(--uw-serif); letter-spacing: 0.4em; text-indent: 0.4em; color: var(--uw-amber); }
.uw-act .t { margin-top: 12px; font: 400 clamp(24px, 4.4vw, 40px)/1 var(--uw-serif); letter-spacing: 0.26em; text-indent: 0.26em; text-transform: uppercase; text-shadow: 0 2px 18px rgba(0,0,0,0.7); }
.uw-act .uw-strata { width: 240px; margin: 14px auto 10px; }
.uw-act .s { font: italic 400 15px/1 var(--uw-serif); color: var(--uw-ivory-dim); text-shadow: 0 1px 10px rgba(0,0,0,0.8); }
.uw-tip { position: absolute; left: 50%; bottom: calc(max(17vh, 92px) + 52px); transform: translate(-50%, 8px); width: min(84vw, 460px); padding: 10px 16px 11px; text-align: center; opacity: 0; transition: opacity .6s, transform .6s var(--uw-ease); font: 400 15px/1.4 var(--uw-serif); }
.uw-tip.on { opacity: 1; transform: translate(-50%, 0); }
.uw-lesson { position: absolute; left: var(--uw-safe-l); bottom: var(--uw-safe-b); max-width: min(46vw, 390px); padding: 12px 16px 13px 15px; font: 400 15.5px/1.75 var(--uw-serif); color: var(--uw-ivory); opacity: 0; transform: translateY(8px); transition: opacity .45s, transform .5s var(--uw-ease), color .3s; }
.uw-lesson.on { opacity: 1; transform: none; }
.uw-lesson .uw-kc { vertical-align: 2px; margin: 0 1px; height: 23px; }
.uw-lesson .tick { position: absolute; right: -9px; top: -9px; width: 26px; height: 26px; border-radius: 50%; background: var(--uw-amber); opacity: 0; transform: scale(.3); transition: opacity .2s, transform .35s var(--uw-ease); }
.uw-lesson .tick::after { content: ''; position: absolute; left: 7px; top: 7px; width: 11px; height: 6px; border-left: 2px solid #2a1c10; border-bottom: 2px solid #2a1c10; transform: rotate(-45deg); }
.uw-lesson.done { color: var(--uw-amber-hot); } .uw-lesson.done .tick { opacity: 1; transform: none; }
.touch-ui .uw-lesson { left: 50%; bottom: auto; top: calc(var(--uw-safe-t) + 50px); transform: translate(-50%, -6px); max-width: min(62vw, 420px); padding: 8px 14px 9px; font-size: 14px; text-align: center; }
.touch-ui .uw-lesson.on { transform: translate(-50%, 0); }
body.dlg-on:not(.touch-ui) .uw-lesson { bottom: calc(var(--uw-safe-b) + 104px); }
.touch-ui :has(> .uw-act.on) > .uw-lesson, .touch-ui :has(> .uw-toast.on) > .uw-lesson, .touch-ui :has(> .uw-place.on) > .uw-lesson { opacity: 0; }
.uw-lesson.hush { opacity: 0 !important; }
.uw-tip .uw-label { display: block; margin-bottom: 5px; font-size: 9px; }
.uw-cine-bars::before, .uw-cine-bars::after { content: ''; position: fixed; left: 0; right: 0; height: 0; background: #0c0805; z-index: 4; transition: height 1.6s var(--uw-ease); }
.uw-cine-bars::before { top: 0; } .uw-cine-bars::after { bottom: 0; }
.uw-cine-bars.on::before, .uw-cine-bars.on::after { height: 9vh; }
.uw-fade { position: absolute; inset: 0; background: #120d09; opacity: 0; transition: opacity 2.4s ease; pointer-events: none; z-index: 20; }
.uw-fade.on { opacity: 1; }
.uw-prologue { position: absolute; inset: 0; z-index: 25; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; background: #120d09; transition: opacity 2s ease; pointer-events: auto; }
.uw-prologue.out { opacity: 0; pointer-events: none; }
.uw-prologue p { margin: 0; max-width: min(86vw, 620px); text-align: center; font: italic 400 clamp(16px, 2.4vw, 22px)/1.55 var(--uw-serif); opacity: 0; transition: opacity 1.6s ease; }
.uw-prologue p.on { opacity: 1; }
.uw-prologue small { position: absolute; bottom: calc(var(--uw-safe-b) + 6px); font: 600 9px/1 var(--uw-sans); letter-spacing: 0.3em; text-transform: uppercase; color: var(--uw-ivory-faint); }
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
      <div class="uw-lesson uw-panel"><span class="x"></span><span class="tick"></span></div>
      <div class="uw-notes"></div>
      <div class="uw-thread"><div class="a"></div><div class="t"></div><div class="h"></div></div>
      <div class="uw-act"><div class="n"></div><div class="t"></div><div class="uw-strata"></div><div class="s"></div></div>
      <div class="uw-tip uw-panel"><span class="uw-label">How to</span><span class="x"></span></div>
      <div class="uw-cine-bars"></div><div class="uw-fade"></div>
      <div class="uw-top"><div class="uw-icon j" role="button" aria-label="Journal">${icon('journal', 20)}<span class="uw-dot"></span></div><div class="uw-icon p" role="button" aria-label="Pause">${icon('pause', 20)}</div></div>
      <div class="uw-veil"><div class="uw-veil-title">THE UNWRITTEN</div><div class="uw-strata"></div><div class="uw-veil-sub">reconstructing</div></div>`;
    const $ = (s) => root.querySelector(s);
    this.veil = $('.uw-veil'); this.prompt = $('.uw-prompt'); this.promptText = $('.uw-prompt-text'); this.key = $('.uw-prompt .k');
    this.status = $('.uw-status'); this.statusName = $('.uw-status-name'); this.bar = $('.uw-bar i');
    this.toastEl = $('.uw-toast'); this.hints = $('.uw-hints'); this.lesson = $('.uw-lesson'); this.notes = $('.uw-notes');
    this.integrity = $('.uw-integrity'); this.ribs = [...root.querySelectorAll('.ribs i')];
    this.place = $('.uw-place'); this.top = $('.uw-top'); this.bJournal = $('.uw-icon.j'); this.bPause = $('.uw-icon.p');
    this.device = ''; this.hintsOn = false; this._toastT = 0; this._placeT = 0; this._promptOn = false; this._hp = -1; this._hotT = 0;
    this.thread = $('.uw-thread'); this.act = $('.uw-act'); this.tipEl = $('.uw-tip'); this.bars = $('.uw-cine-bars'); this.fade = $('.uw-fade');
    this._thread = ''; this.threadOn = true;
    this.onPause = null; this.onJournal = null;
    const tap = (el, fn) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    tap(this.bPause, () => this.onPause && this.onPause());
    tap(this.bJournal, () => this.onJournal && this.onJournal());
  }

  /** Lift the loading veil (the title screen is the menu's). */
  reveal() { this.veil.classList.add('gone'); setTimeout(() => { this.veil.style.display = 'none'; }, 1300); }
  /** Show or hide everything that belongs to play (menus hide it). */
  setPlaying(on) { for (const el of [this.integrity, this.top, this.notes, this.thread, this.tipEl, this.act, this.lesson]) el.style.visibility = on ? '' : 'hidden'; if (!on) { this.setPrompt(''); this.showHints(false); } }

  setDevice(d) {
    if (d === this.device) return; this.device = d;
    document.body.classList.toggle('touch-ui', d === 'touch');
    this._keyFor = null;
    const H = HINTS[d] || HINTS.keyboard;
    this.hints.innerHTML = `<div class="uw-label">First steps <em>${d === 'keyboard' ? 'H hides' : ''}</em></div>` + H.map(([ks, v]) => `<div class="r"><span class="k">${ks.map((k) => `<span class="uw-kc${d === 'gamepad' && k.length === 1 ? ' round' : ''}">${esc(k)}</span>`).join('')}</span>${esc(v)}</div>`).join('');
  }
  /** Text with [X] in it, the X drawn as a button. */
  caps(text, d = this.device) { return esc(text).replace(/\[([^\]]+)\]/g, (m, k) => (d === 'touch' ? `<b class="uw-kc">${k}</b>` : keycap(d, k))); }
  /** What to press, and stays until he has done it (gameplay/abilities.js); null takes it away. */
  setLesson(text) { const L = this.lesson; L.classList.toggle('on', !!text); if (text) { L.classList.remove('done'); L.querySelector('.x').innerHTML = this.caps(text); } }
  lessonDone() { this.lesson.classList.add('done'); }
  /** Something is up that wants reading first. */
  get busy() { return this.toastEl.classList.contains('on') || this.act.classList.contains('on') || this.hintsOn || this.bars.classList.contains('on'); }
  showHints(on) { this.hintsOn = on; this.hints.classList.toggle('on', on); }

  /** text: what to say; act: 'interact' (default) or 'attack', for the key shown beside it. */
  setPrompt(text, act = 'interact') {
    const on = !!text;
    const kf = this.device + act;
    if (on && kf !== this._keyFor) {
      this._keyFor = kf; const d = this.device;
      this.key.innerHTML = act === 'attack' ? keycap(d, d === 'gamepad' ? 'X' : d === 'touch' ? 'Lay' : 'J') : keycap(d, d === 'gamepad' ? 'Y' : 'E');
    }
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
  toast(title, text, seconds = 6, force = false) {
    if (this.bars.classList.contains('on') && !force) return;     // the ending speaks for itself
    clearTimeout(this._waitT); if (this.act.classList.contains('on') && !force) { this._waitT = setTimeout(() => this.toast(title, text, seconds), 700); return; }   // (an act's card is up: after it)
    this.toastEl.querySelector('.uw-label').textContent = title;
    this.toastEl.querySelector('p').innerHTML = text;
    this.toastEl.classList.add('on'); for (const e of [this.place, this.hints, this.thread]) e.classList.add('hush');     // one thing at a time at the top of the screen
    clearTimeout(this._toastT); this._toastT = setTimeout(() => { this.toastEl.classList.remove('on'); for (const e of [this.place, this.hints, this.thread]) e.classList.remove('hush'); }, seconds * 1000);
  }
  /** A place's name as you enter it. */
  showPlace(title, sub = '') {
    if (this.act.classList.contains('on')) { if (title !== this.act.querySelector('.t').textContent) { clearTimeout(this._laterT); this._laterT = setTimeout(() => this.showPlace(title, sub), 5600); } return; }   // (an act's card is up: after it, or not at all if that says the same)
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
    if (this.toastEl.classList.contains('on') || this.act.classList.contains('on') || now - (this._lastNote || 0) < 1600 || this.notes.children.length >= (this.device === 'touch' ? 1 : 2)) return;
    this._lastNote = now;
    const [label, name, meaning, colour, seconds] = this._q.shift();
    const el = document.createElement('div'); el.className = 'uw-note uw-panel';
    el.innerHTML = `<span class="sw" style="background:${colour}"></span><span class="b"><span class="uw-label">${esc(label)}</span><span class="n">${esc(name)}</span>${meaning ? `<span class="m">${esc(meaning)}</span>` : ''}</span>`;
    this.notes.appendChild(el);

    setTimeout(() => el.classList.add('out'), seconds * 1000);
    setTimeout(() => el.remove(), seconds * 1000 + 700);
  }
  /** The thread: what to do next ({ act, text, count, hint }), or null to hide it. */
  setThread(T) {
    const key = T ? T.act + T.text + T.count + T.hint : '';
    const on = !!T && this.threadOn;
    this.thread.classList.toggle('on', on);
    if (!T || key === this._thread) return;
    const fresh = !this._thread || !this._thread.startsWith(T.act + T.text);
    this._thread = key;
    this.thread.querySelector('.a').textContent = T.act;
    this.thread.querySelector('.t').innerHTML = esc(T.text) + (T.count ? `<em>${esc(T.count)}</em>` : '');
    const h = this.thread.querySelector('.h'); if (T.hint) h.textContent = T.hint; h.classList.toggle('on', !!T.hint);
    if (fresh) { this.thread.classList.remove('flash'); void this.thread.offsetWidth; this.thread.classList.add('flash'); }
  }
  /** A new act begins: its number and name, large, for a few seconds. */
  actCard(n, title, sub, tries = 0) {
    // never over a story toast: wait for it to clear
    if (this.bars.classList.contains('on') || this.integrity.style.visibility === 'hidden') return;
    if (this.toastEl.classList.contains('on') && tries < 12) { setTimeout(() => this.actCard(n, title, sub, tries + 1), 1500); return; }
    this.act.querySelector('.n').textContent = n; this.act.querySelector('.t').textContent = title; this.act.querySelector('.s').textContent = sub || '';
    this.place.classList.remove('on'); this.act.classList.add('on'); clearTimeout(this._actT); this._actT = setTimeout(() => this.act.classList.remove('on'), 5200);
  }
  /** A short how-to, above the interaction prompt. */
  tip(text, seconds = 9) {
    if (this.bars.classList.contains('on')) return;
    this.tipEl.querySelector('.x').textContent = text; this.tipEl.classList.add('on');
    clearTimeout(this._tipT); this._tipT = setTimeout(() => this.tipEl.classList.remove('on'), seconds * 1000);
  }
  /** Letterbox bars (the ending). */
  cinema(on) {
    this.bars.classList.toggle('on', on);
    if (on) { this.tipEl.classList.remove('on'); this.act.classList.remove('on'); this.showHints(false); }
  }
  /** Clear what is showing in the middle of the screen (the closing card is coming). */
  clearCentre() { clearTimeout(this._waitT); for (const el of [this.toastEl, this.tipEl, this.act, this.place]) el.classList.remove('on'); }
  /** The opening: a few lines on black, one after another; any key or tap skips. */
  prologue(lines, done) {
    const el = document.createElement('div'); el.className = 'uw-prologue';
    el.innerHTML = lines.map((l) => `<p>${l}</p>`).join('') + '<small>any key or tap to skip</small>';
    this.root.appendChild(el);
    const ps = [...el.querySelectorAll('p')]; let ended = false; const timers = [];
    const end = () => { if (ended) return; ended = true; timers.forEach(clearTimeout); removeEventListener('keydown', end, true); el.removeEventListener('pointerdown', end); el.classList.add('out'); setTimeout(() => el.remove(), 2100); done && done(); };
    ps.forEach((p, i) => timers.push(setTimeout(() => p.classList.add('on'), 700 + i * 2600)));
    timers.push(setTimeout(end, 700 + ps.length * 2600 + 2200));
    setTimeout(() => { addEventListener('keydown', end, true); el.addEventListener('pointerdown', end); }, 500);
  }
  journalSeen() { this.bJournal.classList.remove('new'); }
}
