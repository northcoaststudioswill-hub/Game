// Shared helpers for the sound harnesses: opens a page with every audio node counted and a sample-exact meter
// (an AudioWorklet on the audio thread) on the final output. Used by night.js. Run `python3 build.py` first.
const path = require('path'); const ROOT = path.resolve(__dirname, '..', '..');
const { chromium } = require('playwright');
const wait = (p, ms) => p.waitForTimeout(ms);
const METER = () => {
  // count every node the page makes, and meter the final output sample by sample
  const P = (window.AudioContext || window.webkitAudioContext).prototype; window.__nodes = 0; window.__acs = 0;
  const Orig = window.AudioContext; window.AudioContext = function () { window.__acs++; window.__acT = performance.now(); return new Orig(); }; window.AudioContext.prototype = Orig.prototype;
  Object.getOwnPropertyNames(P).concat(Object.getOwnPropertyNames(BaseAudioContext.prototype)).filter((k) => /^create[A-Z]/.test(k) && k !== 'createBuffer' && k !== 'createPeriodicWave').forEach((k) => { const f = BaseAudioContext.prototype[k] || P[k]; BaseAudioContext.prototype[k] = function () { window.__nodes++; return f.apply(this, arguments); }; });
  window.__live = 0; ['OscillatorNode', 'AudioBufferSourceNode'].forEach((n) => { const st = window[n].prototype.start; window[n].prototype.start = function () { window.__live++; this.addEventListener('ended', () => { window.__live--; }); return st.apply(this, arguments); }; });
  window.__meterOn = async function () {
    // a meter on the audio thread: sees every sample even when the page is slow
    const A = window.NH_AUDIO, an = A.tap(), ac = A.ctx();
    const code = "registerProcessor('nh-meter', class extends AudioWorkletProcessor { constructor() { super(); this.pk = 0; this.s = 0; this.n = 0; this.over = 0; this.wp = 0; this.wn = 0; this.hist = []; this.port.onmessage = () => { this.port.postMessage({ peak: this.pk, sum: this.s, n: this.n, over: this.over, hist: this.hist }); this.pk = 0; this.s = 0; this.n = 0; this.hist = []; }; } process(inputs) { const inp = inputs[0]; for (let c = 0; c < inp.length; c++) { const d = inp[c]; for (let i = 0; i < d.length; i++) { const v = d[i] < 0 ? -d[i] : d[i]; if (v > this.pk) this.pk = v; if (v > this.wp) this.wp = v; if (v >= 0.999) this.over++; this.s += v * v; this.n++; } } this.wn += 128; if (this.wn >= 960) { this.hist.push(Math.round(this.wp * 1000) / 1000); this.wp = 0; this.wn = 0; if (this.hist.length > 3000) this.hist.shift(); } return true; } });";
    await ac.audioWorklet.addModule('data:application/javascript;base64,' + btoa(code));
    const w = new AudioWorkletNode(ac, 'nh-meter', { numberOfInputs: 1, numberOfOutputs: 0, channelCount: 2, channelCountMode: 'explicit' }); an.connect(w);
    window.__win = function () { return new Promise((res) => { w.port.onmessage = (e) => { const m = e.data; res({ peak: m.peak, rms: Math.sqrt(m.sum / Math.max(1, m.n)), over: m.over, gaps: 0, hist: m.hist }); }; w.port.postMessage(1); }); };
    window.__spec = function () { const f = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(f); const hz = ac.sampleRate / an.fftSize; let lo = 0, hi = 0; for (let i = 1; i < f.length; i++) { const p = Math.pow(10, f[i] / 10); if (i * hz < 500) lo += p; else if (i * hz > 2000) hi += p; } return { lo, hi }; };
  };
};
async function open(browser, file, storage) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  await p.route('**/three@0.149.0/build/three.min.js', (r) => r.fulfill({ path: path.join(ROOT, 'tests/vendor/three.min.js'), contentType: 'application/javascript' }));
  p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') p.errs.push(m.type() + ': ' + m.text()); });
  await p.addInitScript((s) => { try { localStorage.setItem('nh.testSink', 'bow'); Object.keys(s || {}).forEach((k) => localStorage.setItem(k, s[k])); } catch (e) {} }, storage || {});
  await p.addInitScript(() => { const iv = setInterval(() => { if (window.NH_POST) { window.NH_POST.enabled = false; clearInterval(iv); } }, 5); });
  await p.addInitScript(METER);
  await p.goto('file://' + path.join(ROOT, file)); await wait(p, 2500); return p;
}
module.exports = { open, wait, chromium, ROOT };
