/** Stub of G.fight's contract (docs/OVERHAUL.md): everything resolves as if it had been won. */
export class Fight {
  constructor(game) { this.G = game; this.busy = false; this.armed = false; this.techniques = []; this.foeKinds = []; this.assist = 'full'; }
  start() { return Promise.resolve('won'); }
  learn(id) { if (!this.techniques.includes(id)) this.techniques.push(id); }
  options() { return []; }
  setAssist(a) { this.assist = a; }
  update() {} view() { return null; } after() {} cancel() {} forget() { this.techniques.length = 0; this.armed = false; }
}
