// Adaptive quality: watches frame time and steps resolution (and shadow refresh rate) up or down
// so phones hold a steady frame rate. Settings: 'auto' (default), 'high', 'low'.
const mobile = /Mobi|iPhone|iPad|Android/.test(navigator.userAgent);
export class Quality {
  constructor(game) {
    this.g = game;
    this.maxPR = Math.min(window.devicePixelRatio || 1, mobile ? 2 : 2);
    this.steps = [1, 0.85, 0.72, 0.6, 0.5].map((k) => Math.max(0.5, this.maxPR * k));
    this.level = mobile ? 1 : 0; this.acc = 0; this.n = 0; this.t = 0; this.goodT = 0; this.frame = 0;
    this.apply();
  }
  get mode() { const s = this.g.state && this.g.state.settings; return (s && s.quality) || 'auto'; }
  apply() {
    const g = this.g, r = g.renderer, m = this.mode;
    const lvl = m === 'high' ? 0 : m === 'low' ? this.steps.length - 1 : this.level;
    r.setPixelRatio(this.steps[lvl]);
    if (g.W) r.setSize(g.W, g.H, false);
    this.shadowEvery = lvl >= 3 ? 3 : lvl >= 2 || (mobile && lvl >= 1 && m === 'auto') ? 2 : 1; // phones redraw shadows every other frame from the start
    r.shadowMap.autoUpdate = this.shadowEvery === 1;
    this.applied = lvl;
    // light in the air: off in the player's settings, on Low, or when this machine is already struggling
    if (g.volume) { const s = g.state && g.state.settings, on = !(s && s.beams === false) && m !== 'low' && lvl < 3; if (!on && g.volume.on) g.volume.drop(); g.volume.on = on; }
  }
  update(rawDt) {
    const r = this.g.renderer;
    if (this.shadowEvery > 1 && ++this.frame % this.shadowEvery === 0) r.shadowMap.needsUpdate = true;
    if (this.mode !== 'auto') { if (this.applied !== (this.mode === 'high' ? 0 : this.steps.length - 1)) this.apply(); return; }
    if (document.hidden || rawDt > 0.25) return; // ignore tab switches and hitches
    this.acc += rawDt; this.n++; this.t += rawDt;
    if (this.t < 2) return;
    const fps = this.n / this.acc; this.acc = 0; this.n = 0; this.t = 0;
    if (fps < 42 && this.level < this.steps.length - 1) { this.level++; this.goodT = 0; this.apply(); }
    else if (fps > 57) { this.goodT += 2; if (this.goodT >= 8 && this.level > 0) { this.level--; this.goodT = 0; this.apply(); } }
    else this.goodT = 0;
    this.fps = fps;
  }
  label() { const m = this.mode; return m === 'auto' ? `auto (${Math.round(this.steps[this.applied] * 100) / 100}×${this.fps ? ', ' + Math.round(this.fps) + ' fps' : ''})` : m; }
}
