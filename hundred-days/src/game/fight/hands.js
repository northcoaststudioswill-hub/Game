/**
 * What the player is asking for. Presses are remembered for a moment, so that one made a little early still counts. Which
 * button is which is input.js's business: here there are only the actions (pad/actions.js).
 *
 *   strike (hold: wind up) · leap: step clear · guard: guard, and hold on to one of them · act: turn it aside · prev, next, the
 *   camera's two buttons, or a flick of the camera stick: another of them · run · whistle, held: put the blade away
 */
const KEEP = 0.2; // seconds a press waits for its chance
const TAPS = { strike: 'strike', leap: 'dodge', act: 'parry', guard: 'guard', prev: 'prev', out: 'prev', next: 'next', in: 'next' };
export class Hands {
  constructor(G) { this.G = G; this.on = false; this.reset(); }
  reset() { this.q = {}; this.strike = this.guard = false; this.yield = 0; this.flick = 0; this.touch = {}; }
  _tap(k) { this.q[k] = KEEP; }
  /** Was it pressed just now? Taking it uses it up. */
  take(k) { if (this.q[k] > 0) { this.q[k] = 0; return true; } return false; }
  wants(k) { return this.q[k] > 0; }
  poll(dt, I) {
    for (const k in this.q) this.q[k] = Math.max(0, this.q[k] - dt);
    for (const a of I.taps) if (TAPS[a]) this._tap(TAPS[a]);
    const s = I.state, rs = s && I.mode === 'pad' ? s.axes[I.bindings.dev.swap ? 0 : 2] : 0; this.guard = I.held('guard') || !!this.touch.guard;
    const f = Math.abs(rs) > 0.75 ? Math.sign(rs) : 0; if (f && !this.flick && this.guard) this._tap(f > 0 ? 'next' : 'prev'); this.flick = f;
    this.strike = I.held('strike') || !!this.touch.strike;
    this.yield = I.held('whistle') ? this.yield + dt : 0;
    const c = this.G.cam.yaw, sx = I.move.x, sy = I.move.y; this.m = Math.min(1, Math.hypot(sx, sy)); const fx = -Math.sin(c), fz = -Math.cos(c); this.yaw = Math.atan2(-fz * sx + fx * sy, fx * sx + fz * sy); this.run = I.run;
  }
}
