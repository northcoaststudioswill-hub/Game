// What a pair of thumbs meant, worked out from what they did. Nothing here knows anything the rules do not: all it does is put a direction where
// the keys and the mouse would have put one (aim, dashTo), so it is on the tape like any other, and only somebody holding a pad ever comes here.
//
// A thumb cannot be in two places. Whoever pushes a stick and then presses a button with the same thumb has let go of the stick by the time the
// button goes down, and the other thumb lets go at about the same moment as well. So a direction outlives the push by a little.
const { atan2, hypot, sin, cos, abs } = Math,
  wrap = (a) => atan2(sin(a), cos(a)),
  LEFT = 0.13, // seconds a push is remembered, for a dash, by the thumb that has nothing else to do,
  SAME = 0.3, // and by the one that had to go and press the button
  EDGE = 0.17; // the rules do not turn anybody for less of a push than this, and a stick that is out of its middle at all is a push
export class PadHand {
  constructor() {
    this.t = 0;
    this.go = { a: 0, t: -9 }; // the last real push, of the stick that walks
    this.at = { a: 0, t: -9 }; // and of the other
    this.on = null; // who the last cut was for, and when
    this.last = 0;
    this.eye = null; // and who the next one would be
    this.want = null;
  }
  // every frame, whatever is going on. one: the same thumb walks and presses
  read(i, dt, one) {
    const t = (this.t += dt),
      l = hypot(i.mx, i.mz);
    if (l > 0 && l < 1) {
      const k = (EDGE + (1 - EDGE) * l) / l;
      i.mx *= k;
      i.mz *= k;
    }
    const a = l > 0 ? atan2(i.mx, i.mz) : null;
    // the cross has corners, and two thumbs' worth of buttons are never let go of together
    const flat = a !== null && abs(sin(2 * a)) < 0.01,
      was = this.go.x && t - this.go.t < 0.06 && abs(abs(wrap(a - this.go.a)) - Math.PI / 4) < 0.02;
    if (i.dash && i.dashTo == null) {
      // on its way back to the middle a stick says less and less, and sometimes the opposite
      const old = t - this.go.t < (one ? SAME : LEFT) && (l < 0.45 || (flat && was));
      if (old) i.dashTo = this.go.a;
      else if (a !== null) i.dashTo = a;
    }
    if (l > 0.45 && !(flat && was)) this.go = { a, t, x: l > 1.2 };
    if (i.aim != null) this.at = { a: i.aim, t };
  }
  // where a push from here is pointing, or null
  way(i, p, one) {
    if (i.aim != null) return i.aim;
    if (this.t - this.at.t < SAME) return this.at.a;
    if (hypot(i.mx, i.mz) > 0) return atan2(i.mx, i.mz);
    return one && this.t - this.go.t < SAME ? this.go.a : null;
  }
  // Who that is. Straight at somebody is them, however far off, and whoever is in between has to be nearly in the way. Exactly between two it is
  // the nearer, and between two as near as each other it is whoever you are on already. Whoever is lying down is a little nearer than they look
  pick(sim, a, range) {
    const p = sim.p;
    let b = null,
      bs = 1e9;
    for (const e of sim.enemies) {
      if (!sim.alive(e)) continue;
      const d = hypot(e.x - p.x, e.z - p.z) - e.r,
        o = abs(wrap(atan2(e.x - p.x, e.z - p.z) - a));
      if (d > range || o > 1.25) continue;
      const s =
        d * 0.5 + 5 * o * o - (e.st === 'broken' && !e.bit ? 1.2 : 0) - (this.on === e ? 0.8 : 0) + (e.kup || e.asleep ? 5 : 0);
      if (s < bs) ((bs = s), (b = e));
    }
    return b;
  }
  // a frame of a fight, before the rules see it. help: options, Help with aim
  aim(i, sim, one, help) {
    const p = sim.p,
      to = (e) => atan2(e.x - p.x, e.z - p.z),
      hit = i.atk || i.tech,
      way = this.way(i, p, one),
      R = i.tech ? 14 : 3.6;
    if (this.on && (this.t - this.last > 1.5 || !sim.enemies.includes(this.on) || !sim.alive(this.on))) this.on = null;
    let T = way === null ? null : this.pick(sim, way, R);
    this.eye = way === null ? null : T || this.pick(sim, way, 14);
    if (hit) {
      const a = way ?? p.a,
        down =
          i.atk &&
          sim.enemies.find((e) => e.st === 'broken' && !e.bit && sim.alive(e) && hypot(e.x - p.x, e.z - p.z) < 3.4 + e.r);
      // lying down behind you, while you point at somebody else: then it is somebody else
      if (down && !(T && T !== down && abs(wrap(to(down) - a)) > 1.25)) T = down;
      if (!help) i.aim = down ? to(down) : a;
      else {
        T = T || sim.target(R, a) || sim.target(R);
        i.aim = T ? this.sure(sim, T, to(T), R) : a;
      }
      if (T) ((this.on = T), (this.last = this.t));
      this.want = i.aim;
    } else if (p.buf === 'atk' || p.buf === 'tech') {
      // pressed, and not begun yet. It is still for whoever it was for
      if (i.aim == null) i.aim = this.want;
    } else if (way !== null && p.st === 'wind') i.aim = way;
  }
  // the rules have the last word about who is nearest to a direction, so it is given one that they will agree about
  sure(sim, T, a, R) {
    for (const o of [0, 0.15, -0.15, 0.3, -0.3, 0.5, -0.5, 0.8, -0.8, 1.1, -1.1])
      if (sim.target(R, a + o) === T && (R > 4 || sim.target(4.6, a + o) === T)) return wrap(a + o);
    return a;
  }
}
