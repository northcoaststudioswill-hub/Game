// Watching a fight that has already happened. It is played again from what was pressed (replay.js), so it can be stopped, slowed, taken
// back and looked at from anywhere. The bar along the bottom is all there is.
import { Reel } from './replay.js';
import { clamp, damp } from './gfx.js';
import { el, icon } from './ringui.js';
import { mmss } from './ringui.js';
import { called } from './sofa.js';
const SPEEDS = [0.25, 0.5, 1, 2],
  VIEWS = ['close', 'fight', 'free'],
  VNAME = { close: 'Close', fight: 'As it was', free: 'Look around' },
  WAY = 1.25; // how far round you may walk before there is no scenery left
export class Theatre {
  constructor(R) {
    this.R = R;
    this.cam = { yaw: 0.5, pit: 0.3, d: 9, x: 0, y: 1.1, z: 0, roll: 0 };
    this.view = 'close';
    this.sp = 2;
  }
  get c() {
    return this.R.c;
  }
  open(d, o = {}) {
    const c = this.c;
    Object.assign(this, { d, o, at: 0, frozen: false, dirty: 0, over: 0, drag: null, sp: 2, snap: 1, punch: 0 });
    this.view = o.peek ? 'close' : this.R.g.pref.view || 'close';
    this.R.on = { k: 'watch', s: d.s, name: o.name || 'A fight', d };
    this.reel = new Reel(d);
    if (o.from) this.reel.seek(o.from);
    this.seat();
    c.A.music(c.world.id, o.peek ? 0 : 1);
    if (!o.peek) this.marks();
    this.bar();
    c.go('fight');
  }
  // puts the fight as it stands on the stage
  seat() {
    const c = this.c,
      s = this.d.s,
      f = this.R.on,
      n = this.reel.at;
    this.reel.sim.ev = [];
    c.stand(this.reel.sim, this.R.runFor(s, f), this.stood);
    if (!this.stood) {
      c.world.set(...this.R.scene(s));
      this.stood = 1;
    }
    c.dress(this.reel.sim);
    c.settle();
    this.at = n;
    this.snap = 1;
  }
  shut() {
    this.stood = 0;
    if (this.box) this.box.remove();
    this.box = null;
    this.c.freeze(false);
    this.off && this.off();
    this.off = null;
    delete document.body.dataset.tape;
    delete document.body.dataset.view;
  }
  leave() {
    const b = this.o.back;
    this.shut();
    this.R.on = null;
    b ? b() : this.R.leave();
  }
  // ---- one step of it, or nothing
  next() {
    const r = this.reel;
    if (this.over) return null;
    const end = this.d.n + (this.o.peek ? 95 : 70);
    // where the two stories part there is nothing more to show
    if (r.lost >= 0 || r.at >= end) {
      this.finish();
      return null;
    }
    const i = r.next();
    this.at = r.at;
    this.fed = 1;
    return i;
  }
  // main.js has made the step itself; this is the rest of what Reel.step does
  event(v) {
    this.reel.hunt.on(v);
    if (['parry', 'break', 'bite', 'kneel', 'dead', 'phase'].includes(v.k)) this.punch = { parry: 0.35, break: 0.8, bite: 0.6 }[v.k] || 1; // prettier-ignore
  }
  finish() {
    this.over = 1;
    if (this.o.peek) return this.leave();
    this.halt(true);
    const lost = this.reel.lost >= 0;
    if (lost) this.R.ui.toast(`It stops agreeing here, ${mmss(this.reel.lost / 60)} in. The rules have changed since it was written.`); // prettier-ignore
  }
  get rate() {
    if (this.frozen) return 0;
    let k = SPEEDS[this.sp];
    if (this.o.peek) k = this.d.n - this.at < 75 && this.at < this.d.n + 20 ? 0.32 : 0.8;
    return k;
  }
  // ---- stopping and starting
  halt(v) {
    this.frozen = v;
    this.c.freeze(v);
    this.dirty = 1;
    this.buttons();
  }
  toggle() {
    if (this.over && this.frozen) {
      this.to(0);
      this.over = 0;
      return this.halt(false);
    }
    this.halt(!this.frozen);
  }
  redraw() {
    const d = this.dirty;
    this.dirty = 0;
    return !!d;
  }
  to(n) {
    if (this.o.peek) return;
    this.c.unhold();
    n = clamp(Math.round(n), 0, this.d.n);
    // a run-up, so that arms and capes are where they would have been
    const lead = Math.min(n, 40);
    this.reel.seek(n - lead);
    this.over = 0;
    this.seat();
    for (let i = 0; i < lead; i++) {
      this.reel.step();
      this.c.sketch();
    }
    this.at = this.reel.at;
    this.dirty = 1;
    this.buttons();
  }
  by(n) {
    if (!this.frozen) this.halt(true);
    this.c.unhold();
    if (n === 1 && !this.over && this.reel.at < this.d.n) {
      this.reel.step();
      this.at = this.reel.at;
      this.c.sketch();
      this.dirty = 1;
      return this.buttons();
    }
    this.to(this.at + n);
  }
  // ---- what happened when, for the marks along the bar. Read off a second copy
  marks() {
    const r = new Reel(this.d),
      L = [];
    try {
      while (!r.over && r.lost < 0)
        for (const v of r.step()) if (['parry', 'hurt', 'break', 'slip', 'kneel', 'dead', 'phase'].includes(v.k)) L.push([r.at / this.d.n, v.k]); // prettier-ignore
    } catch (e) {}
    this.ticks = L;
  }
  bar() {
    if (this.box) this.box.remove();
    const b = (this.box = el('div')),
      R = this.R,
      but = (k, name, f, txt) => {
        const q = el('button', 'tpb', txt);
        q.setAttribute('aria-label', name);
        if (k) q.prepend(icon(k));
        q.onclick = (e) => {
          R.c.A.play('ui');
          f(e);
          q.blur();
        };
        return q;
      };
    b.id = 'tape';
    document.body.dataset.tape = this.o.peek ? 'peek' : 'on';
    if (this.o.peek) {
      b.append(
        el('div', 'tp-n d', 'Again'),
        called(
          but(null, 'Enough', () => this.leave(), 'Enough'),
          'ok',
        ),
      );
      b.className = 'peek';
      document.body.append(b);
      return;
    }
    this.play = called(
      but('play', 'Play or pause', () => this.toggle()),
      'ok',
    );
    this.spd = called(
      but(null, 'Speed', () => ((this.sp = (this.sp + 1) % SPEEDS.length), this.buttons()), ''),
      'swap',
    );
    this.vw = called(
      but(null, 'Where to stand', () => this.look(VIEWS[(VIEWS.indexOf(this.view) + 1) % 3]), ''),
      'tech',
    );
    this.rg = el('input');
    Object.assign(this.rg, { type: 'range', min: 0, max: this.d.n, step: 1, value: 0 });
    this.rg.setAttribute('aria-label', 'Where in the fight');
    this.rg.oninput = () => {
      this.halt(true);
      this.want = +this.rg.value;
    };
    const line = el('div', 'tp-l'),
      tk = el('div', 'tp-k');
    for (const [x, k] of this.ticks) {
      const i = el('i', k);
      i.style.left = x * 100 + '%';
      tk.append(i);
    }
    line.append(tk, this.rg);
    this.tm = el('span', 'tp-t');
    const row = el('div', 'tp-r');
    row.append(
      this.play,
      called(
        but('back', 'One step back', () => this.by(-1)),
        14,
      ),
      called(
        but('on', 'One step on', () => this.by(1)),
        15,
      ),
      this.spd,
      this.vw,
      this.tm,
      ...((this.pics = R.has('album') || R.g.watched > 0)
        ? [
            called(
              but('photo', 'Make a picture', () => R.album.open(), 'Picture'),
              'atk',
            ),
          ]
        : []),
      called(
        but(null, 'Done', () => this.leave(), 'Done'),
        'back',
      ),
    );
    const n = el('div', 'tp-n d', this.R.on.name);
    b.append(n, line, row);
    document.body.append(b);
    this.buttons();
    const c = this.c.canvas,
      P = new Map(),
      pos = (e) => [e.clientX, e.clientY],
      dn = (e) => {
        if (this.R.album.on) return;
        P.set(e.pointerId, pos(e));
        this.moved = 0;
        this.pinch = 0;
      },
      mv = (e) => {
        const a = P.get(e.pointerId);
        if (!a) return;
        const q = pos(e),
          dx = q[0] - a[0],
          dy = q[1] - a[1];
        this.moved += Math.abs(dx) + Math.abs(dy);
        if (this.moved < 7) return;
        if (this.view !== 'free') this.look('free');
        P.set(e.pointerId, q);
        if (P.size > 1) {
          const [u, v] = [...P.values()],
            l = Math.hypot(u[0] - v[0], u[1] - v[1]);
          if (this.pinch) this.cam.d = clamp((this.cam.d * this.pinch) / l, 3, 26);
          this.pinch = l;
          return;
        }
        this.turn(dx, dy);
      },
      up = (e) => {
        if (P.has(e.pointerId) && this.moved < 7 && P.size === 1) this.toggle();
        P.delete(e.pointerId);
        this.pinch = 0;
      },
      wh = (e) => {
        if (this.R.album.on) return;
        if (this.view !== 'free') this.look('free');
        this.cam.d = clamp(this.cam.d * Math.exp(e.deltaY * 0.001), 3, 26);
      },
      T = document.getElementById('touch');
    for (const t of [c, T]) {
      t.addEventListener('pointerdown', dn);
      t.addEventListener('wheel', wh, { passive: true });
    }
    addEventListener('pointermove', mv);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    this.off = () => {
      for (const t of [c, T]) {
        t.removeEventListener('pointerdown', dn);
        t.removeEventListener('wheel', wh);
      }
      removeEventListener('pointermove', mv);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
    };
  }
  turn(dx, dy) {
    const q = this.cam;
    q.yaw = clamp(q.yaw - dx * 0.006, -WAY, WAY);
    q.pit = clamp(q.pit + dy * 0.004, 0.05, 1.35);
  }
  look(v) {
    if (v === 'free' && this.last) Object.assign(this.cam, this.last);
    this.view = v;
    if (v !== 'free') this.R.set({ pref: { ...this.R.g.pref, view: v } });
    this.buttons();
  }
  buttons() {
    if (!this.play || this.o.peek) return;
    document.body.dataset.view = this.view;
    this.play.replaceChildren(icon(this.frozen ? 'play' : 'pause'));
    this.spd.textContent = { 0.25: 'Quarter', 0.5: 'Half', 1: 'Full', 2: 'Twice' }[SPEEDS[this.sp]] + ' speed';
    this.vw.textContent = VNAME[this.view];
    this.rg.value = this.at;
    this.tm.textContent = `${mmss(Math.min(this.at, this.d.n) / 60)} of ${mmss(this.d.n / 60)}`;
  }
  frame() {
    if (this.o.peek || !this.rg) return;
    if (document.activeElement !== this.rg || !this.frozen) this.rg.value = this.at;
    this.tm.textContent = `${mmss(Math.min(this.at, this.d.n) / 60)} of ${mmss(this.d.n / 60)}`;
  }
  keys(i, dt) {
    if (this.want != null) {
      const w = this.want;
      this.want = null;
      this.to(w);
    }
    if (this.o.peek) {
      if (i.any && this.at > (this.o.from || 0) + 20) this.leave();
      return true;
    }
    if (i.pause || i.back) return (this.leave(), true);
    if (i.atk && this.pics && this.c.device() === 'pad') return ((i.atk = false), this.R.album.open(), true);
    if (i.ok || i.guardP) this.toggle();
    // left and right step through it when it is stopped; otherwise they are for looking about
    if (i.nav === 'l' || i.nav === 'r') this.by((i.nav === 'l' ? -1 : 1) * (this.frozen ? 1 : 120));
    if (i.swap) ((this.sp = (this.sp + i.swap + 4) % 4), this.buttons());
    if (i.tech) this.look(VIEWS[(VIEWS.indexOf(this.view) + 1) % 3]);
    if (i.aim != null && this.c.device() === 'pad') {
      if (this.view !== 'free') this.look('free');
      this.turn(-Math.sin(i.aim) * dt * 260, Math.cos(i.aim) * dt * 200);
    }
    i.atk = i.dash = i.tech = i.guardP = i.pause = i.ok = i.back = false;
    i.swap = 0;
    i.nav = null;
    return true;
  }
  // ---- where to stand. Close is beside them, low, and never the wrong side of the scenery
  camera(dt, cam) {
    if (this.view === 'fight' && !this.o.peek) return ((this.snap = 1), false);
    const q = this.cam,
      sim = this.reel.sim,
      p = sim.p;
    if (this.view === 'close' || this.o.peek) {
      const e = sim.enemies.filter((o) => o.st !== 'dead' && o.y > -1).sort((a, b) => (b.master ? 9 : 0) - (a.master ? 9 : 0) + Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] || p, // prettier-ignore
        dx = e.x - p.x,
        dz = e.z - p.z,
        gap = Math.hypot(dx, dz),
        tall = cam.aspect < 0.8 ? 1.75 : cam.aspect < 1.2 ? 1.3 : 1;
      let w = gap > 0.6 ? Math.atan2(dz, -dx) : 0; // square on to the two of them
      if (Math.cos(w) < 0) w += Math.PI;
      w = Math.atan2(Math.sin(w), Math.cos(w)) * 0.7;
      this.punch = Math.max(0, (this.punch || 0) - dt * 1.6);
      const k = this.snap ? 1 : 1 - Math.exp(-dt * 2.6),
        k2 = this.snap ? 1 : 1 - Math.exp(-dt * 5);
      q.yaw += (clamp(w, -0.95, 0.95) - q.yaw) * k * 0.7;
      q.pit += (0.2 + Math.min(0.12, (e.y || 0) * 0.02) - q.pit) * k;
      q.d += ((6.4 + gap * 0.62 + (e.r || 0) * 1.6) * tall * (1 - 0.13 * this.punch) - q.d) * k2;
      q.x += ((p.x * 0.5 + e.x * 0.5) - q.x) * k2;
      q.z += ((p.z * 0.5 + e.z * 0.5) - q.z) * k2;
      q.y += (1.25 + (e.master ? 0.25 : 0) + Math.min(2, (e.y || 0) * 0.35) - q.y) * k2;
      this.snap = 0;
    } else {
      q.x = damp(q.x, p.x * 0.6 + (sim.enemies[0] || p).x * 0.4, 2, dt);
      q.z = damp(q.z, p.z * 0.6 + (sim.enemies[0] || p).z * 0.4, 2, dt);
    } // prettier-ignore
    place(cam, q);
    this.last = { ...q };
    return true;
  }
}
export function place(cam, q) {
  cam.position.set(
    q.x + Math.sin(q.yaw) * Math.cos(q.pit) * q.d,
    Math.max(0.35, q.y + Math.sin(q.pit) * q.d),
    q.z + Math.cos(q.yaw) * Math.cos(q.pit) * q.d,
  );
  cam.lookAt(q.x, q.y, q.z);
  if (q.roll) cam.rotateZ(q.roll);
}
