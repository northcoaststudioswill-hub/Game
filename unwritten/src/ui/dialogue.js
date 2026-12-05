// Dialogue: what the Hollowfolk say, and what the Silent One answers — never in words, always with
// the body. A line shows who speaks and how it sounds; its meaning comes through only as far as he
// understands them (words he has not yet learned are heard as resonance: ∿). Choices are gestures,
// picked with 1–4, a tap, or the gamepad's A / X / Y / B while choices are open.

const CSS = `
.dlg { position: fixed; left: 50%; bottom: max(18px, calc(env(safe-area-inset-bottom) + 12px)); transform: translateX(-50%); width: min(92vw, 560px); z-index: 7; pointer-events: none; color: #f6ead2; font-family: inherit; }
.dlg-line { opacity: 0; transform: translateY(8px); transition: opacity .35s ease, transform .35s ease; padding: 10px 16px 12px; border-radius: 14px; background: rgba(28,20,14,0.66); border: 1px solid rgba(242,197,107,0.28); backdrop-filter: blur(4px); text-shadow: 0 1px 6px rgba(10,6,3,0.7); }
.dlg-line.on { opacity: 1; transform: none; }
.dlg-who { font: 600 11px/1 ui-sans-serif, system-ui, sans-serif; letter-spacing: 0.24em; text-transform: uppercase; display: flex; gap: 10px; align-items: baseline; margin-bottom: 7px; }
.dlg-who i { font: italic 400 12px/1 Georgia, serif; letter-spacing: 0.02em; text-transform: none; opacity: 0.7; }
.dlg-text { font: 400 clamp(14px, 2vw, 17px)/1.45 Georgia, 'Times New Roman', serif; min-height: 1.45em; }
.dlg-text .r { color: rgba(242,197,107,0.75); letter-spacing: 0.05em; }
.dlg-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 7px; }
.dlg-opt { pointer-events: auto; touch-action: manipulation; -webkit-tap-highlight-color: transparent; cursor: pointer; display: flex; align-items: center; gap: 9px; padding: 7px 10px; min-height: 44px; border-radius: 11px; background: rgba(28,20,14,0.62); border: 1px solid rgba(246,234,210,0.28); opacity: 0; transform: translateY(6px); transition: opacity .3s ease, transform .3s ease, background .15s, border-color .15s; font: 400 14px/1.3 Georgia, serif; }
.dlg-opt.on { opacity: 1; transform: none; }
.dlg-opt:hover, .dlg-opt.hot { background: rgba(242,197,107,0.24); border-color: #f2c56b; }
.dlg-opt .k { flex: none; min-width: 26px; height: 26px; padding: 0 7px; border-radius: 13px; border: 1px solid #f2c56b; color: #ffe9bd; display: inline-flex; align-items: center; justify-content: center; font: 600 12px/1 ui-sans-serif, system-ui, sans-serif; }
.dlg-opt small { display: block; opacity: 0.62; font-size: 11.5px; font-style: italic; }
@media (max-height: 540px), (max-width: 480px) { .dlg-opt small { display: none; } .dlg-opt { min-height: 40px; font-size: 13px; } }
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
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const root = this.root = document.createElement('div'); root.className = 'dlg';
    root.innerHTML = '<div class="dlg-line"><div class="dlg-who"><span></span><i></i></div><div class="dlg-text"></div></div><div class="dlg-opts"></div>';
    document.body.appendChild(root);
    this.lineEl = root.querySelector('.dlg-line'); this.whoEl = root.querySelector('.dlg-who span'); this.toneEl = root.querySelector('.dlg-who i');
    this.textEl = root.querySelector('.dlg-text'); this.optsEl = root.querySelector('.dlg-opts');
    this.lineT = 0; this.options = null; this.onPick = null; this.device = '';
  }

  get choosing() { return !!this.options; }

  /** Show a line. who: name; color: css colour; tone: how it sounds; u: understanding 0..1. */
  say(who, color, text, { tone = '', u = 1, keep = [], seconds = 0 } = {}) {
    this.whoEl.textContent = who; this.whoEl.style.color = color || '#f2c56b';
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
      const el = document.createElement('div'); el.className = 'dlg-opt';
      el.innerHTML = `<span class="k"></span><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span>`;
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

  clear() { this.lineT = 0; this.lineEl.classList.remove('on'); if (this.options) { this.options = null; this.onPick = null; this.input.choiceMode = false; this.optsEl.innerHTML = ''; } }

  _glyphs() {
    const d = this.input.lastDevice;
    if (d === this.device) return; this.device = d;
    [...this.optsEl.children].forEach((el, i) => { const k = el.querySelector('.k'); k.textContent = d === 'gamepad' ? PAD[i] : d === 'touch' ? '●' : String(i + 1); });
  }

  update(dt) {
    if (this.options) {
      this._glyphs();
      const n = this.input.choicePressed;
      if (n) this.pick(n - 1);
    }
    if (this.lineT > 0) { this.lineT -= dt; if (this.lineT <= 0) this.lineEl.classList.remove('on'); }
  }
}
