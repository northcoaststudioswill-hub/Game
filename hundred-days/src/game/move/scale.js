/**
 * Up the front of a house, by whatever sticks out of it (fronts.js). Mixed into the Mover, like tricks.js.
 *
 * On:    the button, at a wall or in the air by one. She takes the nearest good ledge over her head.
 * Going: the stick alone. At the wall: up, hold after hold, for as long as it's held; along; and away: down.
 * Off:   the button with the stick away from the wall kicks off it; with the stick at the wall, or no stick, it is a longer reach up.
 * At the top she goes over it by herself. She never falls off: there's always a hold, or it's low enough to step down.
 */
import * as THREE from 'three';

const V = () => new THREE.Vector3(), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const HANG = 1.76, HAND = 0.19, OFF = 0.25; // her hands over her soles; how far apart; how far she hangs out from what she holds
const FAR = { off: 2.2, some: 3.0, lots: 3.2 }, MORE = 0.95; // the furthest she goes up to a hold by herself; and how much further with the button
const _p = V(), _q = V();

export const Scale = {
  /** What she'd take hold of from where she stands: { f, h, u } or null. */
  _front(yaw, run) {
    const p = this.pos, W = this.W.frontsAt?.(p.x), c = W?.at(p.x, p.z, p.y, run ? 1.9 : 1.05); if (!c) return null; const { f } = c; if (Math.sin(yaw) * f.nx + Math.cos(yaw) * f.nz > (this.help === 'off' ? -0.86 : -0.7)) return null;
    // from a run she comes at it a little way along
    const k = Math.min(1.4, Math.max(0, c.d)) , along = (Math.sin(yaw) * f.tx + Math.cos(yaw) * f.tz) * k; return this._first(f, c.u + along, p.y, 1.2, run ? 3.95 : 3.35, 2.45);
  },
  /** Running at a house, and nearly there. */
  _frontAhead(yaw) { const p = this.pos, c = this.W.frontsAt?.(p.x)?.at(p.x, p.z, p.y, 4.2); return !!c && Math.sin(yaw) * c.f.nx + Math.cos(yaw) * c.f.nz < -0.78 && !!this._first(c.f, c.u, p.y, 1.2, 3.95, 2.45); },
  _first(f, u, y, lo, hi, best) {
    let b = null, bs = 9; hi += this.help === 'lots' ? 0.3 : this.help === 'off' ? -0.4 : 0; for (const h of f.holds) { const dy = h.y - y; if (dy < lo || dy > hi) continue; const v = this._along1(h, u), du = Math.abs(v - u); if (du > 1.1) continue; const s = Math.abs(dy - best) + du * 0.8; if (s < bs) { bs = s; b = { f, h, u: v }; } }
    return b || this._brink(f, u, y + lo, y + hi);
  },
  _along1(h, u) { const m = Math.min(0.24, (h.b - h.a) / 2); return clamp(u, h.a + m, h.b - m); },
  /** The edge of the roof over that part of the wall, as something to hold: between two heights. canopy: one that hangs out over the street will do too. */
  _brink(f, u, lo, hi, canopy) {
    const F = this.F, s = f.s; if (Math.abs(u) > s.hw - 0.2) return null;
    for (const e of [...(canopy ? [0.8, 0.6] : []), 0.4, 0.25, 0.1, -0.05, -0.2, -0.4, -0.55, -0.7, -0.9]) {
      const x = s.x + f.tx * u + f.nx * e, z = s.z + f.tz * u + f.nz * e, y = F.top(x, z); if (y < lo || y > hi) continue; if (e > 0 && !canopy && F.top(s.x + f.tx * u - f.nx * 0.3, s.z + f.tz * u - f.nz * 0.3) > y + 0.9) continue; // (only a hood: the wall goes on)
      if (this._stand(x - f.nx * 0.45, z - f.nz * 0.45, y)) return { f, h: { y, a: u - 0.5, b: u + 0.5, out: e, roof: true }, u };
      for (const q of [0.45, 0.7, 1.0]) { const X = x - f.nx * q, Z = z - f.nz * q, g = F.top(X, Z); if (g < y && g > y - 2.4 && F.inside(X, Z) && this._stand(X, Z, g)) return { f, h: { y, a: u - 0.5, b: u + 0.5, out: e, roof: true, down: g }, u }; } // a parapet, or a gable, and the roof behind it
    } return null;
  },
  /** Which way up leads somewhere: for every hold of a face how far it is from the roof (h.far) and what comes next (h.via), worked out the first time she is on it. */
  _wayUp(f) {
    if (f.read === this.help) return; f.read = this.help; const far = FAR[this.help] || 3, H = f.holds, open = []; for (const h of H) { h.far = Infinity; h.via = null; for (let u = h.a + 0.24; u <= h.b - 0.2 && h.far === Infinity; u += 0.5) if (this._brink(f, u, h.y + 0.1, h.y + far, true)) { h.far = 1; open.push(h); } if (h.far === Infinity && h.b - h.a < 0.44 && this._brink(f, (h.a + h.b) / 2, h.y + 0.1, h.y + far, true)) { h.far = 1; open.push(h); } }
    while (open.length) { open.sort((a, b) => a.far - b.far); const t = open.shift(); for (const h of H) { if (h === t) continue; const dy = t.y - h.y, gap = Math.max(0, t.a - h.b, h.a - t.b); const c = dy >= 0.28 && dy <= far && gap < 0.9 ? 1 + Math.abs(dy - 1.45) * 0.3 + gap * 0.6 : Math.abs(dy) <= 0.95 && gap < 1.6 ? 1.7 + gap : dy < -0.28 && dy > -2.2 && gap < 0.8 ? 3 + gap : 0; if (c && t.far + c < h.far - 1e-6) { h.far = t.far + c; h.via = t; if (!open.includes(h)) open.push(h); } } }
  },
  /** Where her soles are, holding h at u. */
  _hangs(f, h, u, out) { const d = Math.max(h.out, 0) + OFF + (h.roof ? 0.1 : 0), s = f.s; return out.set(s.x + f.tx * u + f.nx * d, Math.max(h.y - HANG, f.y0), s.z + f.tz * u + f.nz * d); } , // (a low one: she stands to it)

  _scaleOn(c, from = 'leap') {
    const P = this.P, p = this.pos, d = p.distanceTo(this._hangs(c.f, c.h, c.u, _p)); this._enter('scale'); this.aloft = true; this.goal = null; this.walls = null; this.yaw = Math.atan2(-c.f.nx, -c.f.nz); this.stats.fronts = (this.stats.fronts || 0) + 1;
    this._wayUp(c.f); this.w = { f: c.f, h: c.h, u: c.u, t: 0, ph: 0, nx: c.f.nx, nz: c.f.nz, hands: [V(), V(), V(), V()], was: [V(), V(), V(), V()], on: 0 }; this._places(this.w, this.w.was, true); this._hop(c, clamp(0.26 + d * 0.085, 0.3, 0.52), true);
    this.did('front', true); this.sfx('leap', 3); P.body.play(from === 'air' ? 'hang' : 'spring', { fade: 0.08, speed: 1.6 }); P.game.high?.seen('climb'); this.log?.push(['front', c.f.id, +c.h.y.toFixed(2)]); return true;
  },
  _hop(c, T, on) {
    const w = this.w; w.hop = { x: this.pos.x, y: this.pos.y, z: this.pos.z, t: 0, T, on, far: Math.hypot(c.h.y - w.h.y, c.u - w.u), up: c.h.y - this.pos.y - HANG }; for (let i = 0; i < 4; i++) w.was[i].copy(w.hands[i]); w.h = c.h; w.u = c.u; w.lead = c.u < (w.u0 ?? w.u) ? 0 : 1; w.u0 = c.u; w.odd = !w.odd; w.grip = false; if (!on) { this.sfx('leap', 1); }
  },
  /** Hands on the ledge, feet on whatever is under them, or flat to the wall. */
  _places(w, out, ground) {
    const { f, h, u } = w, s = f.s, p = this.pos, at = (o, v, y, d) => o.set(s.x + f.tx * v + f.nx * d, y, s.z + f.tz * v + f.nz * d); if (ground) { for (let i = 0; i < 4; i++) out[i].set(p.x, p.y + (i < 2 ? 1.5 : 0.1), p.z); return; }
    const m = Math.min(0.05, (h.b - h.a) / 4); at(out[0], clamp(u - HAND, h.a + m, h.b - m), h.y + 0.015, h.out - 0.05); at(out[1], clamp(u + HAND, h.a + m, h.b - m), h.y + 0.015, h.out - 0.05);
    const y = Math.max(h.y - HANG, f.y0 - 0.1); for (const [i, dy, du] of [[2, w.odd ? 0.44 : 0.2, -0.13], [3, w.odd ? 0.2 : 0.44, 0.13]]) { let d = 0.05, Y = y + dy; for (const q of f.holds) if (q !== h && q.y > y - 0.02 && q.y < y + 0.62 && q.a < u + du && q.b > u + du && Math.abs(q.y - Y) < 0.3) { Y = q.y; d = Math.min(q.out - 0.06, h.out + 0.2); break; } at(out[i], u + du, Y + 0.02, Math.max(0.05, d)); }
  },
  /** The next hold that way. a: along (-1..1), b: up (1) or down (-1) or neither. */
  _next(a, b, big) {
    const w = this.w, f = w.f, far = (FAR[this.help] || 2.4) + (big ? MORE : 0); let best = null, bs = 9;
    if (b > 0) { const r = this._brink(f, w.u, w.h.y + 0.1, w.h.y + 1.7); if (r && r.h.out < 0.45) return r; }
    for (const h of f.holds) {
      if (h === w.h) continue; const dy = h.y - w.h.y, v = this._along1(h, w.u + a * (b ? 0.6 : 1.1)), du = v - w.u; let s;
      if (b > 0) { if (dy < 0.28 || dy > far || Math.abs(du) > 1.35) continue; s = Math.abs(dy - (big ? 2.2 : 1.45)) + Math.abs(du - a * 0.5) * 0.7 + (h.far === Infinity ? 6 : Math.max(0, h.far - (w.h.far < 99 ? w.h.far : 99)) * 1.5); }
      else if (b < 0) { if (dy > -0.28 || dy < -2.6 || Math.abs(du) > 1.35) continue; s = Math.abs(dy + 1.4) + Math.abs(du - a * 0.5) * 0.7; }
      else { if (Math.abs(dy) > 0.95 || du * a < 0.3 || Math.abs(du) > (big ? 3.1 : 2.1)) continue; s = Math.abs(du) + Math.abs(dy) * 1.3; }
      if (s < bs) { bs = s; best = { f, h, u: v }; }
    }
    if (b > 0 && (!best || bs > 4)) { const r = this._brink(f, w.u, w.h.y + 0.1, w.h.y + far, true); if (r) return r; }
    if (b > 0 && w.h.via && (!best || best.h.far >= (w.h.far ?? Infinity))) { // nothing over her that goes on: along, then, to what does
      const t = w.h.via, v = this._along1(t, w.u); if (Math.abs(v - w.u) <= 1.35 || Math.abs(t.y - w.h.y) <= 0.95 && Math.abs(v - w.u) < 2.1) return { f, h: t, u: v }; w.drift = Math.sign(v - w.u); return null; }
    if (b > 0 && !best && w.h.far === 1) for (const q of [1, -1]) for (let e = 0.3; e < 4; e += 0.3) { const v = w.u + q * e; if (v < w.h.a + 0.2 || v > w.h.b - 0.2) break; if (this._brink(f, v, w.h.y + 0.1, w.h.y + far, true)) { w.drift = q; return null; } }
    return bs > 4 && b > 0 && w.h.far < Infinity ? null : best;
  },
  _scale(dt, input) {
    const P = this.P, B = P.body, p = this.pos, w = this.w, f = w.f, st = this._stick(input), E = P.env; w.t += dt; B.yaw += wrap(this.yaw - B.yaw) * Math.min(1, dt * 16);
    const into = st.m > 0.25 ? -(Math.sin(st.yaw) * f.nx + Math.cos(st.yaw) * f.nz) * st.m : 0, side = st.m > 0.25 ? (Math.sin(st.yaw) * f.tx + Math.cos(st.yaw) * f.tz) * st.m : 0, press = this.buffer > 0;
    if (w.hop) {
      const h = w.hop; h.t += dt; const u = Math.min(1, h.t / h.T), to = this._hangs(f, w.h, w.u, _p), k = smooth(0, 1, u), ky = smooth(h.on ? 0 : 0.06, 0.94, u), arc = Math.sin(Math.PI * u) * Math.min(0.22, 0.07 * h.far);
      p.set(h.x + (to.x - h.x) * k + f.nx * arc, h.y + (to.y - h.y) * ky, h.z + (to.z - h.z) * k + f.nz * arc); this._places(w, w.hands); const L = w.lead, R = (E.reach = {}), keys = ['hand_L', 'hand_R', 'foot_L', 'foot_R'];
      if (h.on && u > 0.45 && !w.on) { w.on = 1; B.play('ladder', { fade: 0.16, speed: 0.4 }); }
      for (let i = 0; i < 4; i++) { const lead = i < 2 ? i === L : (i - 2) !== L, m = h.on ? 1 : lead ? smooth(0.04, 0.5, u) : smooth(0.4, 0.92, u), o = (this._lim ||= [V(), V(), V(), V()])[i].lerpVectors(w.was[i], w.hands[i], m); o.addScaledVector(_q.set(f.nx, 0.2, f.nz), Math.sin(Math.PI * m) * (i < 2 ? 0.1 : 0.07)); R[keys[i]] = { p: o, w: h.on ? smooth(i < 2 ? 0.3 : 0.6, i < 2 ? 0.7 : 0.98, u) : i < 2 ? 1 : 0.85 }; }
      if (!h.on && h.far > 1.75) { const o = 1 - smooth(0.1, 0.26, u) * (1 - smooth(0.52, 0.72, u)); for (const k of keys) R[k].w *= o; if (!h.sprung) { h.sprung = true; B.play('spring', { fade: 0.1, speed: 1.5 }); } else if (u > 0.6 && !h.back) { h.back = true; B.play('ladder', { fade: 0.14, speed: 0.4 }); } }
      this._tilt(h.up > 1.2 ? -5 * Math.sin(Math.PI * u) : 0, clamp((w.u - (h.u0 ?? w.u)) * 6, -8, 8), Math.min(1, dt * 9));
      if (!w.grip && u > (h.on ? 0.6 : 0.5)) { w.grip = true; this.sfx('grab'); P.game.rumble?.(0.14 + 0.05 * h.far, 0.22, 70, 'steps'); }
      if (u < 1) return; w.hop = null; w.still = 0; P.energy = Math.max(0.03, P.energy - 0.0018); if (!h.on) this.did('front', true, { quiet: true });
      if (w.h.roof && !(into < -0.4)) { this._over1(); return; }
    }
    // held: along, up, down
    w.still += dt; this._places(w, w.hands); this._hangs(f, w.h, w.u, p);
    { const R = (E.reach = {}), q = w.hands, step = w.ph * 2 * Math.PI; for (const [i, key] of [[0, 'hand_L'], [1, 'hand_R'], [2, 'foot_L'], [3, 'foot_R']]) { if (w.go) { q[i].y += Math.max(0, Math.sin(step + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0))) * 0.07; } R[key] = { p: q[i], w: i < 2 ? 1 : 0.85 }; } } p.y += 0.012 * Math.sin(w.t * 2.1);
    w.go = false;
    if (press && w.t > 0.12) { // the button: off it, or a long reach
      this.buffer = 0; if (into < -0.35) { this._kick({ nx: f.nx, nz: f.nz, run: false, id: -1 }, st); return; }
      const c = Math.abs(side) > 0.55 && Math.abs(side) > into ? this._next(Math.sign(side), 0, true) : this._next(clamp(side, -1, 1), 1, true); if (c) { this._go(c, 1); return; }
      if (Math.abs(side) > 0.55) { this.did('kick'); this.sfx('kick'); const a = this.yaw + (side > 0 ? -1 : 1) * 1.25, q = this._aim(a, 4, 4.4 * this.k); this._launch(q ? { ...q, quiet: true, clip: 'kick' } : { yaw: a, v: 3.6, vy: 4.2 * this.k, quiet: true, clip: 'kick' }); return; } // off the end of the house
      this.sfx('rub', 0.5); return;
    }
    if (w.still < 0.03 || (Math.abs(into) < 0.3 && Math.abs(side) < 0.3)) { w.drift = 0; w.down = 0; return; }
    if (Math.abs(into) > 0.45 && Math.abs(into) > Math.abs(side) * 0.6) {
      const c = this._next(Math.abs(side) > 0.35 ? side : 0, Math.sign(into), false); if (c && (into > 0 || c.h.y - HANG > this.F.base(p.x, p.z) - 0.25)) { this._go(c, input.run ? 0.86 : 1); return; }
      if (into < 0) { // down: a drop, if it's short; along to where there's something under her; and if there's nothing at all, she lets go
        const g = this.F.floor(p.x + f.nx * 0.25, p.z + f.nz * 0.25, p.y), drop = p.y - g; if (drop < 2.9) { this._offFront(); return; }
        let to = 0, best = 9; for (const h of f.holds) { const dy = h.y - w.h.y; if (dy > -0.28 || dy < -2.6 || h.y - HANG < g - 0.25) continue; const v = this._along1(h, w.u) - w.u; if (Math.abs(v) < best) { best = Math.abs(v); to = Math.sign(v); } }
        w.down = (w.down || 0) + dt; if ((to && this._shimmy(to, dt)) || w.down < 0.45) return; this._offFront(); return;
      }
      if (into > 0 && w.drift) this._shimmy(w.drift, dt); return;
    }
    if (Math.abs(side) > 0.35 && !this._shimmy(Math.sign(side), dt)) { const c = this._next(Math.sign(side), 0, false); if (c) this._go(c, 1); }
  },
  _shimmy(a, dt) { const w = this.w, v = this._along1(w.h, w.u + a * dt * 1.55 * (1 + 0.15 * this.flow)); if (Math.abs(v - w.u) < 1e-4) return false; w.ph += Math.abs(v - w.u) / 0.5; if (Math.floor(w.ph * 2) !== w.step) { w.step = Math.floor(w.ph * 2); this.sfx('rub', 0.4); } w.u = v; w.go = true; return true; },
  _go(c, k) { const w = this.w, d = Math.hypot(c.h.y - w.h.y, c.u - w.u), u0 = w.u; w.lead = c.u < w.u - 0.1 ? 0 : c.u > w.u + 0.1 ? 1 : w.odd ? 0 : 1; const L = w.lead; this._hop(c, ((0.24 + 0.1 * d) * k * (1 + 0.16 * this.wet)) / (this.k * (1 + 0.18 * this.flow))); w.lead = L; w.hop.u0 = u0; },
  /** Over the edge of the roof, or up on to a hood. */
  _over1() {
    const w = this.w, f = w.f, p = this.pos, h = w.h, d = Math.max(0.2, Math.max(h.out, 0) + OFF + 0.1 - h.out), x = p.x - f.nx * (d + 0.45), z = p.z - f.nz * (d + 0.45), top = this.F.floor(x, z, h.y + 0.3); this.did('up'); this._up(p.x, p.z, p.y, this.yaw, d, h.down ? h.y : top, h.y, 2.6, true); if (h.down) { const a = this.act; a.then = () => { this.aloft = true; p.y = h.y; this._launch({ yaw: this.yaw, v: 1.7, vy: 0.9, quiet: true }); }; }
  },
  _offFront() { const w = this.w; this._launch({ yaw: this.yaw, v: 0, vy: 0.4, quiet: true, clip: 'drop' }); this.v.set(w.f.nx * 0.9, 0, w.f.nz * 0.9); this.noFront = 0.5; this.did('drop'); },
  /** Hanging from the edge of a roof, and wanting to go on down: whatever there is on the front below it. */
  _downFront(x, z, y) {
    const c = this.W.frontsAt?.(x)?.at(x, z, y - 0.6, 1.3); if (!c || Math.sin(this.yaw) * c.f.nx + Math.cos(this.yaw) * c.f.nz > -0.8) return false; let b = null, bs = 9; for (const h of c.f.holds) { const dy = h.y - y; if (dy > -0.35 || dy < -2.7) continue; const v = this._along1(h, c.u), s = Math.abs(dy + 1.3) + Math.abs(v - c.u); if (Math.abs(v - c.u) < 1.35 && s < bs) { bs = s; b = { f: c.f, h, u: v }; } }
    if (!b || b.h.y - HANG < this.F.base(x, z) - 0.2) return false; return this._scaleOn(b, 'air');
  },
  /** In the air, by a house front, and meaning it. */
  _scaleCatch(ny) {
    if (this.airT < 0.12 || this.noFront > 0 || this.vy < -9.5) return false; const p = this.pos, c = this.W.frontsAt?.(p.x)?.at(p.x, p.z, ny, 0.8 + (this.help === 'lots' ? 0.3 : 0)); if (!c) return false; const { f } = c, v = Math.hypot(this.v.x, this.v.z), in_ = v > 0.8 ? -(this.v.x * f.nx + this.v.z * f.nz) / v : 0, push = this._st.m > 0.3 ? -(Math.sin(this._st.yaw) * f.nx + Math.cos(this._st.yaw) * f.nz) : 0;
    if (in_ < 0.55 && push < 0.55) return false; if (!(this.holding || this.buffer > 0 || this.tapped || push > 0.6)) return false;
    const q = this._first(f, c.u, ny, 1.0, 2.35, 1.8); if (!q || q.h.roof) return false; this.buffer = 0; return this._scaleOn(q, 'air');
  },
};
