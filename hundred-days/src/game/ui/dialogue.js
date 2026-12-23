/**
 * Talking (docs/LOOK.md): whoever it is fills the screen, and their name, what they say and what she can answer lie over the dark
 * at the foot of it, or down the left on a screen that is wider than it is tall, never over the face. Speech appears at reading
 * pace with the speaker's chimes; a press anywhere shows the rest of it, the next one answers. The same element also carries
 * whatever there is to read (the gauge, notices, the morning): a page over the place itself, out of focus.
 */
import { keyed } from './kit.js';
import { prefs } from './prefs.js';
const $ = (s) => document.querySelector(s);
const CPS = 44; // characters a second, with a breath at commas and stops
const PIPS = 8;

export class Dialogue {
  constructor(game, ui) {
    this.game = game; this.ui = ui; this.el = $('#dialog'); this.text = ''; this.n = 0; this.typing = false; this.shotT = 0;
    this.speech = $('#dlgText'); this.opts = $('#dlgOpts');
    new ResizeObserver(() => this._measure()).observe(this.el); addEventListener('resize', () => { this._measure(); if (!this.el.hidden) this._more(); }); for (const e of [this.speech, this.opts]) e.addEventListener('scroll', () => this._more(), { passive: true });
    this.el.addEventListener('pointerdown', (e) => { if (this.typing && !e.target.closest('button')) this.finish(); });
    this.opts.addEventListener('pointermove', (e) => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') this.select([...this.opts.children].indexOf(b), true); });
  }
  /** Where the words begin: what is above them (or to the right of them) is the face's. */
  _measure() {
    if (this.el.hidden) return; const top = $('#dlgHead').getBoundingClientRect().top, wide = innerWidth > innerHeight, f = this.ui.talkcam.free, k = Math.round(top); if (this._top !== k) { this._top = k; this.el.style.setProperty('--top', `${k}px`); }
    f.wide = wide; f.top = wide ? 0.02 : 0.05; f.bottom = wide ? 0.86 : Math.max(0.19, Math.min(0.72, top / innerHeight));
  }

  /** How well they know the courier: only when it has just grown. (Otherwise it is on their own page.) */
  pips(c) {
    const el = $('#dlgTrust'), t = c ? Math.min(PIPS, c.trust) : -1, d = this.d, was = d && c && d.trust0?.c === c ? d.trust0.t : t; if (d && c && d.trust0?.c !== c) d.trust0 = { c, t };
    el.classList.toggle('grew', t > was); el.innerHTML = t < 0 ? '' : Array.from({ length: PIPS }, (_, i) => `<i class="${i < t ? 'on' : ''}${i >= was && i < t ? ' new' : ''}"></i>`).join('');
    el.title = t < 0 ? '' : `Trust: ${t} of ${PIPS}`;
  }

  /** opts: [[label, fn], ...]. html: a reading panel rather than speech. */
  show(d, { title, sub, text, opts, html, kind }) {
    const el = this.el, fresh = el.hidden || this.d !== d; this.d = d;
    el.hidden = false; el.className = kind || (html ? 'reading' : 'speech');
    $('#dlgName').textContent = title; $('#dlgSub').textContent = sub;
    this.pips(d.c && (d.speaker || d.c) === d.c ? d.c : null);
    if (html) { this.typing = false; this.text = null; this.speech.innerHTML = text; this.speech.scrollTop = 0; }
    else if (fresh || text !== this.text) this.speak(text);
    this.opts.innerHTML = '';
    opts.forEach(([label], i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = keyed(label); b.onclick = () => this.pick(i); this.opts.append(b); });
    el.classList.toggle('many', opts.length > 4); const read = !!html && !kind; document.body.classList.toggle('reading', read); if (read) { this.ui.stage.open('read'); this.ui.stage.show({ blur: 8 }); } else this.ui.stage.close('read'); // the place itself, held still and out of focus (stage.js)
    d.opts = opts; d.sel = 0; this.mark(); this._measure(); this._more();
    if (fresh) this.game.sound.ui?.(html ? 'page' : 'open');
  }

  /** Someone says something. The whole line is in the page at once; only its ink comes in time. */
  speak(text) {
    this.text = text; const line = text; this.line = line; this.n = 0; this.acc = 0;
    this.speech.innerHTML = '<span></span><span class="ghost"></span>';
    this.speech.lastChild.textContent = line; this.speech.scrollTop = 0;
    this.typing = true; this.el.classList.add('typing');
    // the courier has just asked: a moment on her before the answer comes
    const cam = this.ui.talkcam, asked = this.asked; this.asked = false;
    this.wait = asked ? 0.75 : 0.25; this.shotT = 0; this.reacted = line.length < 110;
    if (cam.on && this.d?.c) cam.cut(asked ? 'answer' : 'single');
    if (prefs.speech === 'instant') { this.finish(); const c = this.d?.speaker || this.d?.c; if (c) this.game.sound.voice(c.dna.seed, 3 + text.length / 25, 0.055, { force: true }); }
  }
  /** Is there more of the page, or of the answers, than can be seen? */
  _more() { const under = (s) => s.scrollTop + s.clientHeight < s.scrollHeight - 12; this.el.classList.toggle('more', under(this.speech)); this.el.classList.toggle('rest', under(this.opts)); }
  finish() {
    if (!this.typing) return;
    if (this.n < this.line.length) this.game.sound.hush();
    this.typing = false; this.el.classList.remove('typing'); this._more(); this.speech.firstChild.textContent = this.line; if (this.speech.lastChild !== this.speech.firstChild) this.speech.lastChild.remove();
    const d = this.game.dialog; if (d?.c) d.talkT = Math.min(d.talkT ?? 0, 0.7);
  }

  pick(i) {
    const d = this.game.dialog, o = d?.opts?.[i]; if (!o) return;
    d.sel = i; this.mark(); this.game.sound.ui?.('select');
    if (d.c) { this.asked = true; const B = this.game.player.body; if (!B.anim.overlay) { B.overlay('talk', 0.2); setTimeout(() => { if (B.anim.overlay?.name === 'talk') B.overlay(null, 0.3); }, 900); } }
    o[1](); this.asked = false;
  }
  select(i, quiet) { const d = this.game.dialog; if (!d?.opts || i < 0 || i === d.sel) return; d.sel = i; this.mark(); if (!quiet) this.game.sound.ui?.('move'); }
  mark() { const s = this.game.dialog?.sel; [...this.opts.children].forEach((b, i) => { b.classList.toggle('sel', i === s); if (i === s) b.scrollIntoView({ block: 'nearest' }); }); }

  /** Buttons, once a frame. close() leaves the conversation. */
  input(I, close) {
    const d = this.game.dialog; if (!d) return;
    if (I.scroll) (this.scroller?.() || this.speech).scrollTop += I.scroll;
    if (I.pressed.has('cancel')) { I.pressed.delete('cancel'); this.game.sound.ui?.('back'); close(); return; }
    for (let i = 0; i < 9; i++) if (I.pressed.has('choice' + (i + 1)) && d.opts?.[i]) { this.pick(i); I.pressed.delete('interact'); return; }
    const n = d.opts.length, step = I.pressed.has('up') || I.pressed.has('left') ? -1 : I.pressed.has('down') || I.pressed.has('right') ? 1 : 0;
    if (step && n > 1) this.select((d.sel + step + n) % n);
    else if (step && !d.c) this.speech.scrollTop += step * 60;
    if (I.pressed.has('interact')) { if (this.typing) this.finish(); else this.pick(d.sel); }
    I.pressed.delete('interact'); // or the same press would start the next conversation
  }

  /** The ink, the voice and the cutting. */
  update(dt) {
    const d = this.game.dialog, cam = this.ui.talkcam; if (!d?.c || this.el.hidden) return;
    this.shotT += dt;
    if (this.typing) {
      if (this.wait > 0) { this.wait -= dt; d.talkT = Math.max(d.talkT || 0, 0.5); if (this.wait <= 0 && cam.on?.shot === 'answer') { cam.cut('single'); this.shotT = 0; } return; }
      this.acc += dt * CPS; const was = this.n;
      while (this.acc >= 1 && this.n < this.line.length) { const ch = this.line[this.n++]; this.acc -= '.?!…'.includes(ch) ? 11 : ',;:'.includes(ch) ? 5 : 1; }
      if (this.n !== was) { this.speech.firstChild.textContent = this.line.slice(0, this.n); this.speech.lastChild.textContent = this.line.slice(this.n); }
      if (this.n !== was) this.game.sound.speak(d.speaker || d.c, this.line, this.n);
      d.talkT = Math.max(0.5, (this.line.length - this.n) / CPS);
      // a long speech: once, look at who is listening
      if (!this.reacted && this.n > this.line.length * 0.5 && this.line.length - this.n > 40) { this.reacted = true; cam.cut('answer'); this.shotT = 0; }
      if (cam.on?.shot === 'answer' && this.shotT > 1.5) { cam.cut('single'); this.shotT = 0; }
      if (this.n >= this.line.length) this.finish();
    } else if (cam.on && this.shotT > 9 && cam.on.shot !== 'over') { cam.cut('over'); this.shotT = 0; } // waiting for an answer: sit back
    if (d.giving && cam.on && cam.on.shot !== 'over') cam.cut('over');
  }
}
