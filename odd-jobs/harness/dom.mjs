// Headless harness for ODD JOBS: jsdom + a fake WebGL / 2D canvas + virtual time.
// makeEnv({touch,w,h}) -> env; loadGame(env, htmlPath) -> window.__oj; env.frames(n) steps n frames at 60 fps.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'fs';

function hash(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) & 0xffff; return 0x10000 + h; }
function fakeGL(canvas) {
  const names = new Map(), consts = new Map();
  const K = n => { if (!consts.has(n)) { let v = hash(n); while (names.has(v) && names.get(v) !== n) v++; consts.set(n, v); names.set(v, n); } return consts.get(n); };
  const extProxy = new Proxy({}, { get: (t, p) => typeof p === 'string' && /^[A-Z0-9_]+$/.test(p) ? K('EXT_' + p) : () => ({}) });
  const fns = {
    getParameter(p) { const n = names.get(p) || ''; if (n === 'VERSION') return 'WebGL 2.0 (fake)'; if (n === 'SHADING_LANGUAGE_VERSION') return 'WebGL GLSL ES 3.00'; if (n === 'SCISSOR_BOX' || n === 'VIEWPORT') return new Int32Array([0, 0, canvas.width, canvas.height]); if (/MAX_.*SIZE/.test(n)) return 8192; if (/MAX_/.test(n)) return 16; if (n.startsWith('EXT_')) return 16; return 0; },
    getExtension() { return extProxy; }, getSupportedExtensions() { return []; },
    getShaderPrecisionFormat() { return { precision: 23, rangeMin: 127, rangeMax: 127 }; },
    getContextAttributes() { return { alpha: true, antialias: false, depth: true, stencil: false, premultipliedAlpha: true }; },
    getProgramParameter(pr, p) { const n = names.get(p); return (n === 'ACTIVE_UNIFORMS' || n === 'ACTIVE_ATTRIBUTES' || n === 'ACTIVE_UNIFORM_BLOCKS') ? 0 : true; },
    getShaderParameter() { return true; }, getProgramInfoLog() { return ''; }, getShaderInfoLog() { return ''; },
    getUniformLocation() { return null; }, getAttribLocation() { return -1; },
    checkFramebufferStatus() { return K('FRAMEBUFFER_COMPLETE'); }, getError() { return 0; }, isContextLost() { return false; },
    getActiveUniform() { return { name: 'u', type: 0, size: 1 }; }, getActiveAttrib() { return { name: 'a', type: 0, size: 1 }; },
  };
  const noop = () => { };
  return new Proxy({ canvas, drawingBufferWidth: canvas.width, drawingBufferHeight: canvas.height, drawingBufferColorSpace: 'srgb', unpackColorSpace: 'srgb' }, {
    get(t, p) {
      if (p in t) return t[p]; if (typeof p !== 'string') return undefined;
      if (fns[p]) return fns[p];
      if (/^[A-Z0-9_]+$/.test(p)) return K(p);
      if (/^create/.test(p)) return () => ({});
      return noop;
    }, set(t, p, v) { t[p] = v; return true; }
  });
}
function fake2D(canvas) {
  const st = { canvas };
  const grad = () => ({ addColorStop() { } });
  const fns = {
    measureText: s => ({ width: String(s).length * 7, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }),
    createLinearGradient: grad, createRadialGradient: grad, createConicGradient: grad, createPattern: () => ({}),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }),
    getLineDash: () => [], getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), isPointInPath: () => false,
  };
  const noop = () => { };
  return new Proxy(st, { get(t, p) { if (p in t) return t[p]; if (fns[p]) return fns[p]; return noop; }, set(t, p, v) { t[p] = v; return true; } });
}

export function makeEnv(opts = {}) {
  const env = { opts, t: 1000, raf: [], timers: [], tid: 1, logs: [], errors: [] };
  env.w = opts.w || (opts.touch ? 390 : 1280); env.h = opts.h || (opts.touch ? 844 : 800);
  return env;
}

export function loadGame(env, htmlPath) {
  htmlPath = process.env.OJ_HTML || htmlPath;
  const html = fs.readFileSync(htmlPath, 'utf8');
  const vc = new VirtualConsole();
  vc.on('error', (...a) => { env.errors.push(a.map(x => x && x.stack || String(x)).join(' ').slice(0, 1500)); });
  vc.on('jsdomError', e => { env.errors.push('JSDOM ' + (e.detail && e.detail.stack || e.stack || e.message || e).toString().slice(0, 2000)); });
  vc.on('warn', (...a) => env.logs.push('W ' + a.join(' ').slice(0, 300)));
  vc.on('log', (...a) => env.logs.push(a.join(' ').slice(0, 300)));
  const store = env.opts.storage || {};
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: false, virtualConsole: vc, url: 'https://oddjobs.test/',
    beforeParse(w) {
      env.g = { window: w };
      w.innerWidth = env.w; w.innerHeight = env.h; w.devicePixelRatio = env.opts.touch ? 3 : 1;
      if (env.opts.touch) { w.ontouchstart = null; Object.defineProperty(w.navigator, 'maxTouchPoints', { value: 5, configurable: true }); }
      w.requestAnimationFrame = f => { env.raf.push(f); return env.raf.length; };
      w.cancelAnimationFrame = () => { };
      w.setTimeout = (f, ms = 0, ...a) => { const id = env.tid++; env.timers.push({ id, at: env.t + ms, f, a }); return id; };
      w.clearTimeout = id => { env.timers = env.timers.filter(x => x.id !== id); };
      w.setInterval = (f, ms = 0, ...a) => { const id = env.tid++; env.timers.push({ id, at: env.t + ms, f, a, every: Math.max(1, ms) }); return id; };
      w.clearInterval = w.clearTimeout;
      Object.defineProperty(w.performance, 'now', { value: () => env.t, configurable: true });
      const RD = Date; w.Date.now = () => 1.8e12 + env.t; void RD;
      const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, clear: () => { for (const k in store) delete store[k]; }, key: i => Object.keys(store)[i] || null, get length() { return Object.keys(store).length; } };
      Object.defineProperty(w, 'localStorage', { value: ls, configurable: true });
      w.HTMLCanvasElement.prototype.getContext = function (type) {
        if (!this.__ctx) this.__ctx = {};
        if (type === '2d') return this.__ctx.d2 || (this.__ctx.d2 = fake2D(this));
        if (type === 'webgl2' || type === 'webgl' || type === 'experimental-webgl') return this.__ctx.gl || (this.__ctx.gl = fakeGL(this));
        return null;
      };
      w.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,';
      w.HTMLElement.prototype.scrollIntoView = function () { };
      w.matchMedia = () => ({ matches: false, addEventListener() { }, removeEventListener() { }, addListener() { }, removeListener() { } });
      w.navigator.getGamepads = () => env.pads || [];
      w.navigator.vibrate = () => true;
      w.scrollTo = () => { };
      w.__env = env;
    }
  });
  env.dom = dom; env.store = store;
  const w = dom.window;
  env.el = id => w.document.getElementById(id);
  env.checkErr = () => {
    if (env.errors.length) { const e = env.errors.splice(0); throw new Error('page error: ' + e[0]); }
    if (w.__ojErr && w.__ojErr.length) { const e = w.__ojErr.splice(0); throw new Error('__ojErr: ' + JSON.stringify(e).slice(0, 600)); }
  };
  env.frame = () => {
    env.t += 1000 / 60;
    const due = env.timers.filter(x => x.at <= env.t);
    for (const x of due) { if (x.every) x.at = env.t + x.every; else env.timers = env.timers.filter(y => y !== x); x.f(...x.a); }
    const q = env.raf; env.raf = []; for (const f of q) f(env.t);
    env.checkErr();
  };
  env.frames = n => { for (let i = 0; i < n; i++) env.frame(); };
  env.key = (code, down = true) => { const k = code.startsWith('Key') ? code.slice(3).toLowerCase() : code.startsWith('Digit') ? code.slice(5) : code === 'Space' ? ' ' : code; w.dispatchEvent(new w.KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: k, bubbles: true })); w.document.dispatchEvent(new w.KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: k, bubbles: true })); };
  env.tap = (code, n = 2) => { env.key(code, true); env.frames(n); env.key(code, false); env.frames(1); };
  env.checkErr();
  return w.__oj;
}
