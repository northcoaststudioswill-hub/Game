// Combo scoring: every kind of movement feeds one chain. Repeats decay,
// the multiplier grows with variety, and the "combo clock" only drains while
// you're doing nothing interesting.
export class Combo {
  constructor() {
    this.reset();
    this.total = 0; this.best = 0;
    this.onBank = null; this.onFail = null; this.onAdd = null;
  }
  reset() {
    this.active = false; this.base = 0; this.mult = 0; this.list = []; this.counts = {}; this.clock = 0; this.running = null;
  }
  value(name, pts) {
    const n = this.counts[name] || 0;
    return Math.round(pts * Math.max(0.15, 1 - 0.28 * n));
  }
  add(name, pts, mult = 1) {
    if (!this.active) { this.active = true; }
    const v = this.value(name, pts);
    const prior = this.counts[name] || 0;
    this.counts[name] = prior + 1;
    // variety grows the multiplier: a trick's first use counts fully, its second half, repeats not at all
    this.base += v; this.mult += mult * Math.max(0, 1 - 0.5 * prior);
    const n = this.counts[name];
    this.list.push(n > 1 ? `${name}` : name);
    if (this.list.length > 14) this.list.splice(0, this.list.length - 14);
    this.clock = Math.max(this.clock, 2.4);
    this.running = null;
    this.onAdd?.(name, v);
    return v;
  }
  // Continuous tricks (grinds, manuals, grabs): points flow in while held.
  flow(name, ptsPerSec, dt) {
    if (!this.active) return;
    const rate = Math.max(0.15, 1 - 0.28 * ((this.counts[name] || 1) - 1));
    this.base += ptsPerSec * dt * rate;
    this.clock = Math.max(this.clock, 1.2);
  }
  hold() { if (this.active) this.clock = Math.max(this.clock, 1.0); }
  tick(dt, drain) {
    if (!this.active) return;
    this.clock -= dt * drain;
    if (this.clock <= 0) this.bank();
  }
  get score() { return Math.round(this.base * Math.max(1, this.mult)); }
  bank() {
    if (!this.active) return 0;
    const s = this.score, names = this.list.slice();
    this.total += s; if (s > this.best) this.best = s;
    const m = this.mult;
    this.reset();
    this.onBank?.(s, names, m);
    return s;
  }
  fail() {
    if (!this.active) return;
    const s = this.score;
    this.reset();
    this.onFail?.(s);
  }
}
