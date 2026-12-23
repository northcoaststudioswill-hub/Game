/**
 * A page of its own over the settings, for things that want the whole screen: the drawn controller, the sticks, the test, the
 * keys. The way back is always written at the bottom left. While it is open Menu and View only close it, so that nobody is
 * dropped into the plaza with a button half changed.
 */
import { navigate, setFocus, follow } from '../ui/nav.js';

const CSS = `#padSheet { position: fixed; inset: 0; z-index: 30; display: flex; flex-direction: column; background: var(--parch, #efe2c8); color: var(--ink, #2a1d13); font: 500 var(--t-s, 1.2rem)/1.35 var(--sans); padding: max(3vh, 1.2rem) max(4vw, 1.4rem) max(2.4vh, 1rem); } #padSheet[hidden] { display: none; }
#padSheet::before { content: ''; position: absolute; inset: .7rem; border: 2px solid #b08a4c; border-radius: .3rem; pointer-events: none; }
#padSheet > header { display: flex; align-items: baseline; gap: 1.4rem; flex: none; } #padSheet h2 { margin: 0; font: 600 var(--t-xl, 2.2rem)/1.1 var(--serif); } #padSheet > header p { margin: 0; color: var(--umber, #5d4427); }
#padSheet > main { flex: 1; min-height: 0; overflow: auto; margin: .7rem -.4rem; padding: .3rem .4rem; scrollbar-width: thin; } #padSheet > footer { flex: none; display: flex; align-items: center; gap: 1.6rem; border-top: 1.5px solid #b08a4c; padding-top: .7rem; min-height: 3rem; }
#padSheet .bk { display: inline-flex; gap: .5rem; align-items: center; font: 600 var(--t-s, 1.2rem)/1.2 var(--sans); flex: none; } #padSheet .st { flex: 1; font: 500 var(--t-m, 1.35rem)/1.3 var(--serif); color: var(--rust, #9c3a24); }
#padSheet button { font-size: var(--t-s, 1.2rem); } #padSheet .bb { border: 1.5px solid #a9824a; border-radius: .22rem; padding: .4rem 1.1rem .46rem; font-weight: 600; color: var(--ink, #2a1d13); text-align: center; } #padSheet .bb.on { background: #e5c583; border-color: #8a6433; } #padSheet .bb.on::before { content: '✓ '; } #padSheet .bb small { display: block; font: 500 1em/1.25 var(--sans); opacity: .8; }
#padSheet .padfocus, #padSheet .bb.on.padfocus { background: var(--ink, #2a1d13); color: #fff3d8; border-color: var(--ink, #2a1d13); box-shadow: 0 0 0 2.5px var(--brass, #c1934c), 0 0 0 5px #fff6df; border-radius: .3rem; position: relative; z-index: 1; } #padSheet .padfocus small { color: #ecd6a8; } #padSheet .padfocus b { color: inherit; } #padSheet .set.padfocus b, #padSheet .now.padfocus b { color: var(--brassL, #f3d68f); }`;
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
  way(t = '{back} Back') { if (this._way !== t) { this._way = t; this.bk.innerHTML = this.G.input.say(t); } }
  hold(sticks) { this._catch.sticks = this._catch.nav = !sticks; }
  back() { if (this.page?.back?.()) return; this.close(); }
  close() { const p = this.page; if (!p) return; this.page = null; this.el.hidden = true; this.hold(false); if (this.G.input.catch === this._catch) this.G.input.catch = null; p.close?.(); this.G.sound.ui?.('back'); const f = this.from; if (f?.isConnected) { const root = f.closest('.sheet, [data-pg]') || document.body; setFocus(root, f); } this.onclose?.(); }
  input(I, dt) {
    if (!this.page) return false; if (I.scroll) this.main.scrollTop += I.scroll; this.page.frame?.(dt, I); if (!this.page) return true;
    if (I.pressed.has('cancel')) { I.pressed.delete('cancel'); this.back(); return true; } if (this._catch.nav) { const at = navigate(this.page.root || this.el, I, (k) => this.G.sound.ui?.(k)); if (at !== this.at) { this.at = at; this.page?.focus?.(at); } } return true;
  }
}
