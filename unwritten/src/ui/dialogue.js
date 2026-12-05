// Dialogue: what the Hollowfolk say, and what the Silent One answers — never in words, always with
// the body. A line shows who speaks and how it sounds; its meaning comes through only as far as he
// understands them (words he has not yet learned are heard as resonance: ∿). Choices are gestures,
// picked with 1–4, a tap, or the gamepad's A / X / Y / B while choices are open.

import { style, keycap } from './theme.js';

const CSS = `
.dlg { position: fixed; left: 50%; bottom: var(--uw-safe-b); transform: translateX(-50%); width: min(92vw, 620px); z-index: 7; pointer-events: none; color: var(--uw-ivory); font-family: var(--uw-serif); }
.dlg-line { opacity: 0; transform: translateY(10px); transition: opacity .35s ease, transform .45s var(--uw-ease); padding: 12px 18px 14px; }
.dlg-line.on { opacity: 1; transform: none; }
.dlg-who { display: flex; gap: 10px; align-items: center; margin-bottom: 8px; }
.dlg-who span { font: 600 11px/1 var(--uw-sans); letter-spacing: 0.26em; text-transform: uppercase; }
.dlg-who i { font: italic 400 13px/1 var(--uw-serif); color: var(--uw-ivory-dim); margin-left: auto; text-align: right; }
.dlg-wave { display: inline-flex; gap: 2px; align-items: center; height: 12px; }
.dlg-wave u { display: block; width: 2px; height: 3px; border-radius: 1px; background: currentColor; opacity: 0.5; }
.dlg-line.speaking .dlg-wave u { animation: dlg-w .9s ease-in-out infinite; opacity: 0.9; }
.dlg-line.speaking .dlg-wave u:nth-child(2) { animation-delay: -.2s } .dlg-line.speaking .dlg-wave u:nth-child(3) { animation-delay: -.5s }
.dlg-line.speaking .dlg-wave u:nth-child(4) { animation-delay: -.35s } .dlg-line.speaking .dlg-wave u:nth-child(5) { animation-delay: -.65s }
@keyframes dlg-w { 0%,100% { height: 3px } 50% { height: 12px } }
.dlg-text { font: 400 clamp(15px, 2vw, 18px)/1.45 var(--uw-serif); min-height: 1.45em; }
.dlg-text .r { color: rgba(242,197,107,0.72); letter-spacing: 0.06em; }
.dlg-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 0 10px; margin-top: 14px; padding: 6px 4px; }
.dlg-opts:empty { display: none; }
.dlg-opt { opacity: 0; transform: translateY(6px); transition: opacity .3s ease, transform .35s var(--uw-ease), background .15s, border-color .15s, color .15s, padding .25s var(--uw-ease); font-size: 15px; min-height: 48px; padding: 6px 12px; }
.dlg-opt.on { opacity: 1; transform: none; }
.dlg-opt.hot { background: linear-gradient(90deg, rgba(242,197,107,0.3), transparent); border-left-color: var(--uw-amber); color: var(--uw-amber-hot); }
.dlg-opt .t { display: flex; flex-direction: column; gap: 3px; }
.dlg-opt small { font: italic 400 12px/1.2 var(--uw-serif); color: var(--uw-ivory-dim); margin-left: 0; }
@media (max-width: 560px) { .dlg-opts { grid-template-columns: 1fr; } }
/* phones: landscape puts the line bottom-left and the answers where the action buttons were */
.touch-ui .dlg { left: var(--uw-safe-l); transform: none; width: min(56vw, 480px); }
.touch-ui .dlg-opts { position: fixed; right: var(--uw-safe-r); bottom: var(--uw-safe-b); width: min(40vw, 340px); grid-template-columns: 1fr; margin: 0; }
.touch-ui .dlg-text { font-size: 15.5px; }
.dlg-on .tc-rest { opacity: 0 !important; }
@media (orientation: portrait) {
  .touch-ui .dlg { left: var(--uw-safe-l); right: var(--uw-safe-r); width: auto; bottom: auto; top: calc(var(--uw-safe-t) + 52px); }
  .touch-ui .dlg-opts { left: var(--uw-safe-l); width: auto; }
}
@media (max-height: 430px) { .dlg-opt small { display: none; } .dlg-opt { min-height: 42px; font-size: 14px; } .dlg-line { padding: 9px 14px 11px; } }
`;

const PAD = ['A', 'X', 'Y', 'B'];

/** Deterministic 0..1 for a word, so the same words stay understood. */
function wordHash(w) { let h = 2166136261; for (let i = 0; i < w.length; i++) { h ^= w.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/** Text as heard with understanding u (0..1): unknown words become resonance marks. Names are always heard. */
export function veil(text, u, keep = []) {
  return text.split(/(\s+)/).map((tok) => {
    if (/^\s+$/.test(tok)) return tok;
    const m = tok.match(/^([^\p{L}']*)([\p{L}']+)([^\p{L}']*)$/u);
    if (!m) return esc(tok);
    const [, pre, word, post] = m;
    const known = keep.includes(word) || word.length <= 2 && u > 0.2 || wordHash(word.toLowerCase()) < u;
    return esc(pre) + (known ? esc(word) : `<span class="r">${'∿'.repeat(Math.min(4, Math.max(1, Math.round(word.length / 2.5))))}</span>`) + esc(post);
  }).join('');
}

export class Dialogue {
  constructor(input) {
    this.input = input;
    style(CSS);
    const root = this.root = document.createElement('div'); root.className = 'dlg';
    root.innerHTML = '<div class="dlg-line uw-panel"><div class="dlg-who"><span></span><b class="dlg-wave"><u></u><u></u><u></u><u></u><u></u></b><i></i></div><div class="dlg-text"></div></div><div class="dlg-opts uw-panel"></div>';
    document.body.appendChild(root);
    this.lineEl = root.querySelector('.dlg-line'); this.whoEl = root.querySelector('.dlg-who span'); this.toneEl = root.querySelector('.dlg-who i'); this.waveEl = root.querySelector('.dlg-wave');
    this.textEl = root.querySelector('.dlg-text'); this.optsEl = root.querySelector('.dlg-opts');
    this.lineT = 0; this.speakT = 0; this.options = null; this.onPick = null; this.device = '';
  }

  get choosing() { return !!this.options; }

  /** Show a line. who: name; color: css colour; tone: how it sounds; u: understanding 0..1. */
  say(who, color, text, { tone = '', u = 1, keep = [], seconds = 0, speaking = 0 } = {}) {
    this.whoEl.textContent = who; this.whoEl.style.color = color || '#f2c56b'; this.waveEl.style.color = color || '#f2c56b';
    this.speakT = speaking || (text ? Math.min(3.2, 0.6 + text.length * 0.035) : seconds); this.lineEl.classList.add('speaking');
    document.body.classList.add('dlg-on');
    this.toneEl.textContent = tone;
    this.textEl.innerHTML = veil(text, u, keep.concat(who));
    this.lineEl.classList.add('on');
    this.lineT = seconds || Math.max(3, 1.6 + text.length * 0.055);
    this.last = { who, text, tone, u };
  }

  /** Offer choices: [{ label, note }]; onPick(index) once. */
  choose(options, onPick) {
    this.options = options; this.onPick = onPick; this.pickT = 0;
    this.input.choiceMode = true;
    this.optsEl.innerHTML = '';
    options.forEach((o, i) => {
      const el = document.createElement('div'); el.className = 'dlg-opt uw-btn';
      el.innerHTML = `<span class="k"></span><span class="t">${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span>`;
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.input.lastDevice = e.pointerType === 'touch' ? 'touch' : this.input.lastDevice; this.pick(i); });
      this.optsEl.appendChild(el);
      setTimeout(() => el.classList.add('on'), 60 + i * 90);
    });
    this.device = ''; this._glyphs();
    this.lineT = Math.max(this.lineT, 1e9);           // the question stays up while choosing
  }

  pick(i) {
    if (!this.options || i < 0 || i >= this.options.length) return;
    const fn = this.onPick, el = this.optsEl.children[i];
    if (el) el.classList.add('hot');
    this.options = null; this.onPick = null; this.input.choiceMode = false;
    setTimeout(() => { this.optsEl.innerHTML = ''; }, 260);
    this.lineT = 0.6;
    if (fn) fn(i);
  }

  clear() { this.lineT = 0; this.lineEl.classList.remove('on', 'speaking'); document.body.classList.remove('dlg-on'); if (this.options) { this.options = null; this.onPick = null; this.input.choiceMode = false; this.optsEl.innerHTML = ''; } }

  _glyphs() {
    const d = this.input.lastDevice;
    if (d === this.device) return; this.device = d;
    [...this.optsEl.children].forEach((el, i) => { el.querySelector('.k').innerHTML = keycap(d, d === 'gamepad' ? PAD[i] : String(i + 1)); });
  }

  update(dt) {
    if (this.options) {
      this._glyphs();
      const n = this.input.choicePressed;
      if (n) this.pick(n - 1);
    }
    if (this.speakT > 0) { this.speakT -= dt; if (this.speakT <= 0) this.lineEl.classList.remove('speaking'); }
    if (this.lineT > 0) { this.lineT -= dt; if (this.lineT <= 0) { this.lineEl.classList.remove('on', 'speaking'); if (!this.options) document.body.classList.remove('dlg-on'); } }
  }
}
