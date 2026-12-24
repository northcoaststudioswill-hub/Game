// How sharp to draw. Down a step when frames come late, back up when there has been room for a while, and left alone when dropping
// did not help: a phone saving its battery shows thirty frames a second however little it is asked to draw.
export class Pace {
  constructor(px, dpr = 1) {
    this.top = Math.min(px, dpr); // never sharper than this
    this.px = this.top;
    this.ms = 16;
    this.n = 0;
    this.calm = 0;
    this.tries = [];
    this.stuck = false;
    this.wait = 20; // seconds of room before trying one sharper
  }
  // somebody has said how they want it: 0 work it out, 1 as fine as it goes whatever it costs, 2 soft and quick
  choose(k, dpr = 1) {
    this.fixed = k;
    this.top = this.px = k === 1 ? Math.max(1.5, Math.min(2.5, dpr)) : k === 2 ? Math.min(0.7, dpr) : Math.min(1.5, dpr);
    this.moved();
  }
  // raw: seconds since the last frame. Returns true when px has changed
  frame(raw) {
    if (this.fixed) return false;
    if (!(raw > 0) || raw > 0.2) return false; // a hitch or a hidden tab says nothing
    this.ms = this.ms * 0.97 + raw * 1000 * 0.03;
    this.calm = this.ms < 18.2 ? this.calm + raw : 0;
    if (++this.n < 90) return false;
    if (this.up && this.ms > 21) {
      // that was too sharp. remember, and ask less often
      this.wait = Math.min(300, this.wait * 3);
      this.up = 0;
    }
    if (this.ms > 21 && !this.stuck && this.px > 0.8) {
      this.tries.push(this.ms);
      const t = this.tries;
      if (t.length > 2 && t[t.length - 1] > t[t.length - 3] * 0.94) {
        this.stuck = true;
        t.length = 0;
        return this.set(this.top); // two steps down and not one bit quicker: the picture was not what was slow
      }
      return this.set(Math.max(0.8, this.px * 0.82));
    }
    if (this.calm > this.wait && this.px < this.top - 0.01) {
      this.up = 1;
      this.tries.length = 0;
      return this.set(Math.min(this.top, this.px / 0.82));
    }
    this.n = 60;
    return false;
  }
  set(v) {
    this.n = 0;
    this.calm = 0;
    if (v === this.px) return false;
    this.px = v;
    return true;
  }
  // somewhere much lighter or heavier: what was learned there does not apply here
  moved() {
    this.stuck = false;
    this.tries.length = 0;
    this.n = 0;
  }
}
