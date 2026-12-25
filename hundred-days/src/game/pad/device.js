/**
 * The controllers themselves: which one is being used, how it is wired, and which of its buttons are down. Everything
 * leaves here in the standard order, whatever the browser calls it.
 *
 *  - one controller at a time drives the game: whichever was last pressed. The other one's drift counts for nothing.
 *  - whatever is already down when a controller is first seen, or when the window gets the player back, is not a press:
 *    the button that wakes a pad up doesn't also talk to somebody.
 *  - a stick counts once it has been seen near its middle (a pad that has just woken can report a corner for a moment).
 */
const HAT = ['12', '12 15', '15', '13 15', '13', '13 14', '14', '12 14'];
const same = { b: Array.from({ length: 17 }, (_, i) => i), a: [0, 1, 2, 3] };
/** b: where each standard button is: a number, 'a5' (an axis from -1 to 1), 'a7-' / 'a7+' (half of one), 'h9' (a hat). */
const LINUX = { b: [0, 1, 2, 3, 4, 5, 'a2', 'a5', 6, 7, 9, 10, 'a7-', 'a7+', 'a6-', 'a6+', 8], a: [0, 1, 3, 4] };
const HID = { b: [0, 1, 3, 4, 6, 7, 'a5', 'a4', 10, 11, 13, 14, 'h9', 'h9', 'h9', 'h9', 12], a: [0, 1, 2, 3] };

/** How this one is wired: { map, how: 'standard' | 'taught' | 'known' | 'guess' }. */
export function wiring(gp, taught) {
  if (taught) return { map: taught, how: 'taught' };
  if (gp.mapping === 'standard') return { map: same, how: 'standard' };
  const a = gp.axes.length, b = gp.buttons.length;
  if (a >= 8 && a < 10 && b >= 10 && b <= 13) return { map: LINUX, how: 'known' };
  if (a === 8 && b >= 15) return { map: { ...HID, b: HID.b.map((x, i) => ['a7-', 'a7+', 'a6-', 'a6+'][i - 12] || x) }, how: 'known' };
  if (a >= 10 && b >= 15 && /xbox|045e/i.test(gp.id)) return { map: HID, how: 'known' };
  return { map: a >= 10 ? { ...same, b: same.b.map((x) => (x > 11 && x < 16 ? 'h9' : x)) } : same, how: 'guess' };
}
const val = (b) => (b ? b.value || (b.pressed ? 1 : 0) : 0);
function hat(v) { if (!Number.isFinite(v) || Math.abs(v) > 1.05 || v === 0) return ''; return HAT[Math.round((v + 1) * 3.5) % 8]; }
/** One standard button's value, 0..1. st remembers which trigger axes have been seen at rest: until then they read 0, which would be half pressed. */
function pull(gp, spec, i, st) {
  if (typeof spec === 'number') return val(gp.buttons[spec]); if (typeof spec !== 'string') return 0;
  const n = parseInt(spec.slice(1), 10), v = gp.axes[n]; if (v === undefined) return 0;
  if (spec[0] === 'h') return hat(v).split(' ').includes(String(i)) ? 1 : 0;
  if (spec.endsWith('-')) return Math.max(0, -v); if (spec.endsWith('+')) return Math.max(0, v);
  if (v < -0.85) st.primed[n] = true; return st.primed[n] ? (v + 1) / 2 : 0;
}

export class Pads {
  /** point(gp): where a trigger counts as pressed. */
  constructor({ point, taught, event }) {
    this.point = point; this.taught = taught; this.event = event; this.st = new Map(); this.cur = null; this.first = true; this.away = false; this.t = 0;
    addEventListener('gamepadconnected', (e) => this.st.delete(e.gamepad.index)); // even if it went and came between two frames
  }
  /** Is the page kept from seeing controllers at all? One shown inside another page can be. */
  get refused() { return !!this._no || !navigator.getGamepads || (document.permissionsPolicy || document.featurePolicy)?.allowsFeature?.('gamepad') === false; }
  list() { let l = []; try { l = [...(navigator.getGamepads?.() || [])]; this._no = false; } catch (e) { this._no = true; } return l.filter((g) => g && g.connected && g.buttons.length); }
  /** The one in use, or the first there is. */
  get pad() { const l = this.list(); return l.find((g) => g.index === this.cur) || l[0] || null; }
  _new(gp) { const w = wiring(gp, this.taught(gp)); return { id: gp.id, gp, w, since: this.t, down: null, was: null, value: new Array(17).fill(0), axes: [0, 0, 0, 0], calm: [false, false], primed: {}, near: [false, false] }; }
  rewire() { for (const s of this.st.values()) s.w = wiring(s.gp, this.taught(s.gp)); }

  /** Read them all. Returns the one in use: { gp, down[17], was[17], value[17], axes[4] }, or null. */
  read(dt, away) {
    this.t += dt; const now = this.list(), back = this.away && !away; this.away = away; let act = null;
    for (const [i, s] of this.st) if (!now.some((g) => g.index === i && g.id === s.id)) { this.st.delete(i); const used = this.cur === i; if (used) this.cur = null; this.event('disconnected', s.gp, used); }
    for (const gp of now) {
      let s = this.st.get(gp.index); if (!s) { this.st.set(gp.index, (s = this._new(gp))); if (!this.first) this.event('connected', gp, false, s.w.how); }
      s.gp = gp; const M = s.w.map, pt = this.point(gp); s.was = s.down;
      s.down = M.b.map((spec, i) => { const v = (s.value[i] = pull(gp, spec, i, s)); return i === 6 || i === 7 ? v >= (s.was?.[i] ? Math.max(0.03, pt * 0.72) : pt) : v > 0.5; });
      if (!s.was || back || away) s.was = [...s.down];
      for (const k of [0, 1]) { const x = gp.axes[M.a[k * 2]] || 0, y = gp.axes[M.a[k * 2 + 1]] || 0; if (!s.calm[k] && (Math.hypot(x, y) < 0.4 || this.t - s.since > 1.5)) s.calm[k] = true; s.axes[k * 2] = s.calm[k] ? x : 0; s.axes[k * 2 + 1] = s.calm[k] ? y : 0; }
      // a press takes over; so does a stick, if it has just come out of its middle (one that hangs in a corner hasn't)
      const press = s.down.some((d, i) => d && !s.was[i]); let push = false;
      for (const k of [0, 1]) { const m = Math.hypot(s.axes[k * 2], s.axes[k * 2 + 1]); if (!s.calm[k]) continue; if (m < 0.35) s.near[k] = true; else if (m > 0.6 && s.near[k]) { s.near[k] = false; push = true; } }
      if (!away && (press || push)) act = gp.index;
    }
    this.first = false; if (act !== null) this.cur = act; const s = this.st.get(this.cur ?? now[0]?.index); return away || !s ? null : s;
  }
}

/** A stick, from the raw numbers to what the hand meant: round dead zones, and a curve for the small movements. */
export function shape(x, y, { inner, outer, curve }) {
  const m = Math.hypot(x, y); if (m <= inner || m === 0) return [0, 0];
  const k = Math.pow(Math.min(1, (m - inner) / Math.max(0.05, outer - inner)), curve) / m; return [x * k, y * k];
}
