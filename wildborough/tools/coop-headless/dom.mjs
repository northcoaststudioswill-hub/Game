// A small stand-in for the browser: enough DOM for the game's UI to build itself, two virtual Xbox controllers,
// a phone- or desktop-sized window, and a manual clock.
export function setupDom(opts = {}) { const { W = 1280, H = 720, mobile = false } = opts;
  const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, (w || 1) * (h || 1) * 4)) }) : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) : k === 'canvas' ? { width: 64, height: 64 } : (k in t ? t[k] : () => ({ addColorStop() {} }))), set: (t, k, v) => { t[k] = v; return true; } });
  const styleProxy = () => new Proxy({ setProperty() {}, removeProperty() {}, getPropertyValue: () => '' }, { get: (t, k) => (k in t ? t[k] : ''), set: (t, k, v) => { t[k] = v; return true; } });
  class El {
    constructor(tag = 'div') { this.tagName = String(tag).toUpperCase(); this.nodeName = this.tagName; this.children = []; this.childNodes = this.children; this.style = styleProxy(); this.dataset = {}; this.attrs = {}; this.parentNode = null; this.parentElement = null; this._text = ''; this._html = ''; this.width = 300; this.height = 150; this.value = ''; this.checked = false; this.disabled = false; this.scrollTop = 0; this.scrollLeft = 0; this.offsetWidth = 100; this.offsetHeight = 20; this.clientWidth = 100; this.clientHeight = 20; this.scrollHeight = 20; this.scrollWidth = 100; this.listeners = {};
      const cls = new Set(); this.classList = { add: (...a) => a.forEach((c) => cls.add(c)), remove: (...a) => a.forEach((c) => cls.delete(c)), toggle: (c, f) => { const on = f === undefined ? !cls.has(c) : !!f; if (on) cls.add(c); else cls.delete(c); return on; }, contains: (c) => cls.has(c), replace: (a, b) => { cls.delete(a); cls.add(b); } }; this._cls = cls; }
    get className() { return [...this._cls].join(' '); } set className(v) { this._cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach((c) => this._cls.add(c)); }
    get textContent() { return this._text; } set textContent(v) { this._text = String(v); this.children.length = 0; }
    get innerText() { return this._text; } set innerText(v) { this._text = String(v); }
    get innerHTML() { return this._html; } set innerHTML(v) { this._html = String(v); this.children.length = 0; }
    get outerHTML() { return this._html; }
    get firstChild() { return this.children[0] || null; } get lastChild() { return this.children[this.children.length - 1] || null; } get firstElementChild() { return this.firstChild; } get lastElementChild() { return this.lastChild; }
    get nextSibling() { const p = this.parentNode; if (!p) return null; const i = p.children.indexOf(this); return p.children[i + 1] || null; } get nextElementSibling() { return this.nextSibling; } get previousElementSibling() { const p = this.parentNode; if (!p) return null; const i = p.children.indexOf(this); return p.children[i - 1] || null; }
    get isConnected() { return true; }
    appendChild(c) { if (c && c.parentNode) c.parentNode.removeChild(c); this.children.push(c); if (c) { c.parentNode = this; c.parentElement = this; } return c; }
    append(...cs) { for (const c of cs) if (typeof c === 'object') this.appendChild(c); } prepend(...cs) { for (const c of cs.reverse()) if (typeof c === 'object') { this.children.unshift(c); c.parentNode = this; } }
    insertBefore(c, ref) { if (c.parentNode) c.parentNode.removeChild(c); const i = ref ? this.children.indexOf(ref) : -1; if (i < 0) this.children.push(c); else this.children.splice(i, 0, c); c.parentNode = this; c.parentElement = this; return c; }
    insertAdjacentElement(pos, c) { return this.appendChild(c); } insertAdjacentHTML() {}
    replaceChildren(...cs) { this.children.length = 0; this.append(...cs); } replaceWith(c) { const p = this.parentNode; if (p) { const i = p.children.indexOf(this); p.children[i] = c; c.parentNode = p; } }
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); c.parentNode = null; return c; }
    remove() { if (this.parentNode) this.parentNode.removeChild(this); }
    cloneNode() { return new El(this.tagName); }
    querySelector() { return new El('div'); } querySelectorAll() { return []; } getElementsByTagName() { return []; } getElementsByClassName() { return []; } closest() { return null; } matches() { return false; } contains(o) { return o === this; }
    addEventListener(t, f) { (this.listeners[t] || (this.listeners[t] = [])).push(f); } removeEventListener() {} dispatchEvent() { return true; }
    setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; } hasAttribute(k) { return k in this.attrs; } toggleAttribute() {}
    getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, right: 100, bottom: 20, width: 100, height: 20 }; } getClientRects() { return []; }
    focus() {} blur() {} select() {} setSelectionRange() {} click() {} scrollIntoView() {} scrollTo() {} animate() { return { finished: Promise.resolve(), cancel() {}, onfinish: null }; }
    getContext(k) { return k === '2d' ? ctx2d : null; } toDataURL() { return 'data:image/png;base64,'; } toBlob(cb) { cb && cb(null); }
    requestPointerLock() {} setPointerCapture() {} releasePointerCapture() {} play() { return Promise.resolve(); } pause() {} load() {}
  }
  const body = new El('body'), html = new El('html'); html.appendChild(body); const head = new El('head');
  const ids = {};
  const document = { createElement: (t) => new El(t), createElementNS: (ns, t) => new El(t), createTextNode: (t) => { const e = new El('#text'); e._text = t; return e; }, createDocumentFragment: () => new El('frag'),
    body, head, documentElement: html, getElementById: (id) => ids[id] || (ids[id] = new El(id === 'view' ? 'canvas' : 'div')), querySelector: () => new El('div'), querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, hidden: false, visibilityState: 'visible', pointerLockElement: null, exitPointerLock() {}, fonts: { ready: Promise.resolve(), load: () => Promise.resolve() }, activeElement: null, fullscreenElement: null, exitFullscreen() {} };
  const store = new Map(opts.store || []);
  const localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k), clear: () => store.clear(), key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; } };
  const pads = [null, null, null, null];
  const mkPad = (i) => ({ index: i, id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), vibrationActuator: { playEffect: () => Promise.resolve() } });
  const listeners = {};
  const clock = { now: 0 };
  const auStub = () => new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === 'currentTime' ? clock.now / 1000 : k === 'state' ? 'running' : k === 'sampleRate' ? 44100 : k === 'length' ? 1 : k === 'numberOfChannels' ? 1 : k === 'getChannelData' ? () => new Float32Array(44100) : k === 'resume' || k === 'close' || k === 'suspend' ? () => Promise.resolve() : k === 'value' ? 0 : (t[k] || (t[k] = auStub()))), set: (t, k, v) => { t[k] = v; return true; }, apply: () => auStub(), construct: () => auStub() });
  const G = globalThis;
  Object.assign(G, { document, localStorage, sessionStorage: localStorage, window: G, self: G, innerWidth: W, innerHeight: H, devicePixelRatio: mobile ? 3 : 1, screen: { width: W, height: H, orientation: { type: W > H ? 'landscape-primary' : 'portrait-primary', addEventListener() {} } },
    addEventListener: (t, f) => (listeners[t] || (listeners[t] = [])).push(f), removeEventListener() {}, dispatchEvent() { return true; },
    matchMedia: (q) => ({ matches: mobile && /coarse/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} }),
    location: { search: '', hash: '', href: 'https://example.invalid/', origin: 'https://example.invalid', reload() {} },
    requestAnimationFrame: () => 0, cancelAnimationFrame() {}, AudioContext: auStub(), webkitAudioContext: auStub(), Image: class { constructor() { this.onload = null; } set src(v) { this._src = v; setTimeout(() => this.onload && this.onload(), 0); } get src() { return this._src; } },
    HTMLCanvasElement: El, HTMLElement: El, Element: El, Node: El, ResizeObserver: class { observe() {} disconnect() {} }, IntersectionObserver: class { observe() {} disconnect() {} }, MutationObserver: class { observe() {} disconnect() {} },
    getComputedStyle: () => new Proxy({ getPropertyValue: () => '' }, { get: (t, k) => (k in t ? t[k] : '') }), alert() {}, confirm: () => true, prompt: () => null, open() {}, fetch: () => Promise.reject(new Error('no network')), Blob: class { constructor() {} }, URL: Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL() {} }) });
  Object.defineProperty(G, 'navigator', { value: { userAgent: mobile ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile' : 'Mozilla/5.0 (Windows NT 10.0) Chrome/140', getGamepads: () => pads, vibrate() {}, maxTouchPoints: mobile ? 5 : 0, language: 'en-US', languages: ['en-US'], onLine: true, clipboard: { writeText: () => Promise.resolve() }, serviceWorker: undefined, share: undefined }, configurable: true });
  Object.defineProperty(G, 'performance', { value: { now: () => clock.now }, configurable: true });
  return { document, listeners, pads, mkPad, clock, El, store };
}
