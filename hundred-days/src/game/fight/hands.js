/**
 * What the player is asking for. Presses are remembered for a moment, so that one made a little early still counts; the
 * controls outside a fight never see any of it. Reads the pad itself, because X and LT mean other things in the plaza.
 *
 *   pad   X strike (hold: wind up) · B dodge · LT guard and hold on to one of them · A turn it aside · ◂ ▸ or a flick of the
 *         right stick: the next one · RT run · ✥ down, held: put the blade away
 *   keys  left button or F strike · C or Space dodge · right button or Q guard · E turn it aside · Tab... is the menu; R next
 */
const KEEP = 0.2; // seconds a press waits for its chance
export class Hands {
  constructor(G) {
    this.G = G; this.on = false; this.was = []; this.mouse = [false, false]; this.key = new Set(); this.reset();
    const at = G.input.canvas;
    addEventListener('mousedown', (e) => { if (!this.on || e.target !== at) return; if (e.button === 0) { this.mouse[0] = true; this._tap('strike'); } if (e.button === 2) { this.mouse[1] = true; this._tap('guard'); } });
    addEventListener('mouseup', (e) => { if (e.button === 0) this.mouse[0] = false; if (e.button === 2) this.mouse[1] = false; });
    at.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('keydown', (e) => { if (!this.on || e.repeat) return; const k = { KeyF: 'strike', KeyC: 'dodge', Space: 'dodge', KeyQ: 'guard', KeyE: 'parry', KeyR: 'next', KeyG: 'yield' }[e.code]; if (k) { this.key.add(k); this._tap(k); } if (e.code === 'Escape' && !G.paused) G.input.pressed.add('menu'); });
    addEventListener('keyup', (e) => { const k = { KeyF: 'strike', KeyQ: 'guard', KeyG: 'yield' }[e.code]; if (k) this.key.delete(k); });
    addEventListener('blur', () => { this.key.clear(); this.mouse = [false, false]; });
  }
  reset() { this.q = {}; this.strike = this.guard = false; this.yield = 0; this.flick = 0; this.touch = {}; }
  _tap(k) { this.q[k] = KEEP; }
  /** Was it pressed just now? Taking it uses it up. */
  take(k) { if (this.q[k] > 0) { this.q[k] = 0; return true; } return false; }
  wants(k) { return this.q[k] > 0; }
  poll(dt, I) {
    for (const k in this.q) this.q[k] = Math.max(0, this.q[k] - dt);
    let x = false, lt = false, down = false, rs = 0;
    for (const p of navigator.getGamepads?.() || []) { if (!p?.connected) continue; const b = (i) => !!p.buttons[i]?.pressed, W = this.was, tap = (i, k) => { if (b(i) && !W[i]) this._tap(k); };
      tap(2, 'strike'); tap(1, 'dodge'); tap(0, 'parry'); tap(14, 'prev'); tap(15, 'next'); const g = (p.buttons[6]?.value || 0) > 0.3 || b(6); if (g && !W.lt) this._tap('guard');
      x ||= b(2); lt ||= g; down ||= b(13); rs = p.axes[2] || 0; this.was = p.buttons.map((q) => q.pressed); this.was.lt = g; }
    const f = Math.abs(rs) > 0.75 ? Math.sign(rs) : 0; if (f && !this.flick && lt) this._tap(f > 0 ? 'next' : 'prev'); this.flick = f;
    this.strike = x || this.mouse[0] || this.key.has('strike') || !!this.touch.strike; this.guard = lt || this.mouse[1] || this.key.has('guard') || !!this.touch.guard;
    this.yield = down || this.key.has('yield') ? this.yield + dt : 0;
    const c = this.G.cam.yaw, sx = I.move.x, sy = I.move.y; this.m = Math.min(1, Math.hypot(sx, sy)); const fx = -Math.sin(c), fz = -Math.cos(c); this.yaw = Math.atan2(-fz * sx + fx * sy, fx * sx + fz * sy); this.run = I.run;
  }
}
