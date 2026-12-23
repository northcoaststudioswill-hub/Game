/**
 * A page of its own over the settings, for things that want the whole screen: the drawn controller, the sticks, the test, the
 * keys. The way back is always written at the bottom left. While it is open Menu and View only close it, so that nobody is
 * dropped into the plaza with a button half changed.
 */
import { navigate, setFocus, follow } from '../ui/nav.js';
import { ic } from '../ui/kit.js';

const CSS = `#padSheet { position: fixed; inset: 0; z-index: 30; display: flex; flex-direction: column; background: linear-gradient(#0c182073, #0c1820a6); color: #fff; font: 450 var(--f4)/1.4 var(--sans); padding: max(5.4rem, calc(env(safe-area-inset-top) + 4.6rem)) max(2.8rem, 5vw) max(1.6rem, env(safe-area-inset-bottom)); animation: fade .24s; } #padSheet[hidden] { display: none; } body:has(#padSheet:not([hidden])) #satchel > :not(#satchelVeil) { visibility: hidden; }
#padSheet > header { flex: none; } #padSheet h2 { margin: 0; font: 600 3.8rem/1 var(--serif); letter-spacing: -.01em; text-shadow: var(--sh); } #padSheet > header p { margin: 1rem 0 0; font: italic 500 var(--f5)/1.35 var(--serif); max-width: 60rem; text-wrap: pretty; }
#padSheet > main { flex: 1; min-height: 0; overflow: auto; margin: 1.6rem -1rem 0; padding: .4rem 1rem 2rem; scrollbar-width: none; -webkit-mask-image: linear-gradient(transparent, #000 1rem, #000 calc(100% - 3rem), transparent); mask-image: linear-gradient(transparent, #000 1rem, #000 calc(100% - 3rem), transparent); } #padSheet > main::-webkit-scrollbar { display: none; }
#padSheet > footer { flex: none; min-height: 4.6rem; display: flex; align-items: center; gap: 1.4rem; } #padSheet .st { flex: 1; font: italic 500 1.75rem/1.3 var(--serif); text-align: center; text-wrap: balance; } #padSheet .st small { font: 450 var(--f2)/1.4 var(--sans); opacity: .75; } #padSheet .gl { height: 2.2rem; }
#padSheet .bk { position: absolute; left: max(1.6rem, calc(5vw - 1.2rem)); top: max(.6rem, env(safe-area-inset-top)); min-height: 4.4rem; padding: 0 1.4rem 0 .6rem; display: inline-flex; gap: .6rem; align-items: center; font: 500 var(--f2)/1 var(--sans); opacity: .85; text-shadow: var(--sh); }
#padSheet .bb { position: relative; display: inline-flex; align-items: center; justify-content: center; min-height: 4rem; padding: 0 1.6rem; border-radius: 2rem; background: #0f1a2233; box-shadow: inset 0 0 0 1px #ffffff70; font: 600 1.3rem/1.2 var(--sans); transition: background .14s, color .14s; } #padSheet .bb.on { box-shadow: inset 0 0 0 1.5px #fff; background: #ffffff24; } #padSheet .bb::before { display: none; } body:not(.touch) #padSheet .bb.padfocus { background: #fff; color: #14202a; box-shadow: none; }`;
export class Sheet {
  constructor(G) {
    this.G = G; this.page = null; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const el = (this.el = document.createElement('div')); el.id = 'padSheet'; el.hidden = true; el.setAttribute('role', 'dialog'); el.innerHTML = '<header><h2></h2><p></p></header><main></main><footer><button type="button" class="bk" data-skip></button><div class="st" role="status"></div></footer>'; document.body.append(el); follow(el);
    this.main = el.querySelector('main'); this.st = el.querySelector('.st'); this.bk = el.querySelector('.bk'); this.bk.onclick = () => this.back();
    this._catch = (kind, what) => { if (this.page?.listen) { const r = this.page.listen(kind, what); if (r !== undefined) return r; } if (kind === 'pad' ? what === 8 || what === 9 : what === 'Tab') { this.back(); return true; } return false; }; this._catch.sticks = this._catch.nav = true;
    addEventListener('mousedown', (e) => { if (this.page?.mouse?.(e.button, e)) { e.preventDefault(); e.stopPropagation(); this.ate = performance.now(); } }, true); // and the click that comes of it
    addEventListener('click', (e) => { if (performance.now() - (this.ate || -1e9) < 600) { this.ate = 0; e.preventDefault(); e.stopPropagation(); } }, true); el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  get isOpen() { return !!this.page; }
  /** page: { title, sub, build(main), frame(dt, I), listen(kind, what), back() -> true if it had something of its own to close, close() } */
  open(page) {
    const G = this.G, I = G.input; this.from = document.querySelector('.padfocus'); this.page = page; this.el.hidden = false; this.el.querySelector('h2').textContent = page.title; this.el.querySelector('p').innerHTML = page.sub || ''; this.main.innerHTML = ''; this.main.scrollTop = 0; this.say(''); this.way();
    page.sheet = this; page.build(this.main); I.catch = this._catch; const f = this.main.querySelector('[data-first]') || this.main.querySelector('button'); if (f) setFocus(this.el, f); G.sound.ui?.('page');
  }
  say(t) { this.st.innerHTML = this.G.input.say(t); }
  /** What the way back says: usually just the word. */
  way(t = '{back} Back to the controller') { const touch = this.G.input.mode === 'touch', k = t + touch; if (this._way !== k) { this._way = k; this.bk.innerHTML = touch ? t.replace(/^\{back\}/, ic('back', 16)) : this.G.input.say(t); } }
  hold(sticks) { this._catch.sticks = this._catch.nav = !sticks; }
  back() { if (this.page?.back?.()) return; this.close(); }
  close() { const p = this.page; if (!p) return; this.page = null; this.el.hidden = true; this.hold(false); if (this.G.input.catch === this._catch) this.G.input.catch = null; p.close?.(); this.G.sound.ui?.('back'); const f = this.from; if (f?.isConnected) { const root = f.closest('.sheet, [data-pg]') || document.body; setFocus(root, f); } this.onclose?.(); }
  input(I, dt) {
    if (!this.page) return false; if (I.scroll) this.main.scrollTop += I.scroll; this.page.frame?.(dt, I); if (!this.page) return true;
    if (I.pressed.has('cancel')) { I.pressed.delete('cancel'); this.back(); return true; } if (this._catch.nav) { const at = navigate(this.page.root || this.el, I, (k) => this.G.sound.ui?.(k)); if (at !== this.at) { this.at = at; this.page?.focus?.(at); } } return true;
  }
}
