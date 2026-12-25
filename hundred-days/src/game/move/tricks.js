/**
 * What makes a run of it: walls, bars, poles, ledges held on to, cloth, and what ties them together. Mixed into the Mover (mover.js),
 * which goes on doing everything else.
 *
 * One rule for all of it: HOLD the button to hold on, LET GO to go. A tap is as good: she catches what the leap was plainly for,
 * and the next tap sends her on. What the setting (`help`) changes is how near is near enough, not what happens.
 *
 *   wall   along it at a run, or a foot planted on it head on; let go: off it, over to the other side or up to a ledge
 *   swing  round a bar; let go early for far, late for high
 *   pole   down it, and round it; let go: off the way the stick says
 *   hang   by the hands; sideways: along; towards it, or let go: up; away: down, or with the button off it backwards
 */
import * as THREE from 'three';
import { onSpan } from './field.js';

const V = () => new THREE.Vector3(), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, D = 180 / Math.PI;
const GRAV = 13, ARM = 1.09, HIP = 0.93, SW = 12, LONG = 1.25; // from the bar to her hips, from her hips to her soles; how fast a swing swings
/** near: how close a thing must come to be caught. eye: how far off her way it may lie and still be what she's going for. grace: seconds late that still count. stay: seconds on a wall. early: how much of too soon is put right. */
export const EASE = {
  off: { near: 0.42, eye: 0.16, grace: 0.07, stay: 1.2, auto: false, early: 0 },
  some: { near: 0.72, eye: 0.42, grace: 0.16, stay: 1.5, auto: false, early: 0.3 },
  lots: { near: 1.0, eye: 0.7, grace: 0.26, stay: 1.8, auto: true, early: 0.5 },
};
const RISE = { leap: 0.05, land: 0, vault: 0.12, up: 0.08, climb: 0.05, rope: 0.12, slide: 0.1, wall: 0.16, kick: 0.16, hang: 0.03, shimmy: 0.04, bar: 0.18, fly: 0.1, pole: 0.16, bounce: 0.18, front: 0.09, beam: 0.12, drop: 0.08, catch: 0.14, roll: 0.14 };

export const Tricks = {
  get E() { return EASE[this.help] || EASE.some; },

  /* ------------------------------------------------------------ flow */

  /** Say what she has just done; done cleanly, one thing on top of another, it carries her. */
  did(kind, clean = true, more) {
    const same = this.lastKind === kind && kind !== 'kick' && kind !== 'leap', up = clean ? (RISE[kind] ?? 0.08) * (same ? 0.5 : 1) * (this.sinceT < 1.8 ? 1 : 0.5) : 0;
    this.flow = clamp(this.flow + up, 0, 1); if (!clean) this.flow *= 0.35; this.sinceT = 0; this.lastKind = kind; this.tell(kind, clean, more);
  },
  _flowing(dt) {
    this.sinceT = (this.sinceT ?? 9) + dt; const P = this.P, on = !!this.mode, run = P.moving === 2;
    const lose = on ? 0 : run ? (this.sinceT > 2.2 ? 0.09 : 0) : P.moving ? 0.4 : this.still > 0.35 ? 1.1 : 0; this.flow = Math.max(0, this.flow - lose * dt); if (P.state !== 'move' && P.state !== 'free') this.flow = Math.max(0, this.flow - dt * 2);
    // the scarf lifts, and keeps on lifting
    const H = P.body.anim.hangings, f = this.flow; if (f > 0.25 && !P.game.ui?.menu?.title) { const k = (f - 0.25) / 0.75, y = P.body.yaw; this._wind = (H.breeze ||= V()); H.breeze.set(-Math.sin(y) * 7 * k, 9 * k + 1.5 * Math.sin(P.game.frame * 0.13), -Math.cos(y) * 7 * k); } else if (this._wind) { if (H.breeze === this._wind) H.breeze = null; this._wind = null; }
    // what is left of a lean
    const T = P.env.tilt; if (T && !this.leaning) { const k = Math.exp(-dt * 9); for (let i = 0; i < 3; i++) T[i] *= k; if (Math.abs(T[0]) + Math.abs(T[2]) + Math.abs(T[1]) < 0.4) P.env.tilt = null; } this.leaning = false;
  },
  /** The whole of her leans: degrees forward (x) and over to her right (z). k: how quickly. */
  _tilt(x, z, k = 1) { const E = this.P.env, T = (E.tilt ||= [0, 0, 0]); T[0] += (x - T[0]) * k; T[2] += (z - T[2]) * k; this.leaning = true; },

  /** She had hold of it already when the press for it came: it's a holding on, not a letting go. */
  _late(w, T) { if (this.buffer > 0 && !w.held && w.t < T && this.holding) { this.buffer = 0; w.held = true; } },

  /** Does she mean to take hold? asked: this is what the leap was for. */
  _means(asked) { if (this.holding || this.buffer > 0) return true; if (this.help === 'off') return false; return asked && (this.E.auto || this.tapped); },

  /* ------------------------------------------------------------ what there is to take hold of */

  /** The house wall nearest (x, z): { d, nx, nz, l (along), lo, hi, tx, tz, top, id } with n pointing out of it; within `max` metres. */
  _wallAt(x, z, y, max) {
    const F = this.F; let best = null, bd = max;
    for (let i = 0; i < F.solids.length; i++) {
      const s = F.solids[i], a = x - s.x, b = z - s.z, lx = a * s.c - b * s.s, lz = a * s.s + b * s.c; if (Math.abs(lx) > s.hw + max || lz > max || lz < -s.depth - max || s.y0 > F.base(s.x, s.z) + 1.2) continue;
      const put = (d, nx, nz, l, lo, hi, tx, tz, f) => { if (d < -0.35 || d > bd || l < lo || l > hi) return; bd = d; best = { d, nx, nz, l, lo, hi, tx, tz, id: i * 4 + f }; };
      put(lz, s.s, s.c, lx, -s.hw, s.hw, s.c, -s.s, 0); put(-s.depth - lz, -s.s, -s.c, lx, -s.hw, s.hw, s.c, -s.s, 1); put(lx - s.hw, s.c, -s.s, lz, -s.depth, 0, s.s, s.c, 2); put(-lx - s.hw, -s.c, s.s, lz, -s.depth, 0, s.s, s.c, 3);
    }
    if (!best) return null; const q = bd + 0.3; best.top = F.top(x - best.nx * q, z - best.nz * q); return best.top > y + 1.0 ? best : null;
  },
  /** How far along a wall she could go from here before something sticks out of it. */
  _along(w, x, z, y, sign, want) {
    const F = this.F; for (let d = 0.25; d <= want; d += 0.25) { const X = x + w.tx * sign * d, Z = z + w.tz * sign * d, t = F.top(X, Z); if (w.l + sign * d < w.lo - 0.1 || w.l + sign * d > w.hi + 0.1) return d; if (F.wall(X, Z, y + 0.35) || (!F.inside(X, Z) && t > y + 0.2 && t < y + 2.1)) return d - 0.25; } return want;
  },
  /** The bar within reach of her hands from (x, z, y): { q, u, off, nx, nz }. */
  _barAt(x, z, y, near) {
    let best = null, bd = near; for (const q of this.R.bars) {
      if (Math.abs(q.a.x - x) > 8 || Math.abs(q.a.z - z) > 8 || (q === this.noBar && this.noT > 0)) continue; const ex = q.b.x - q.a.x, ez = q.b.z - q.a.z, L = Math.hypot(ex, ez), dx = x - q.a.x, dz = z - q.a.z, u = (dx * ex + dz * ez) / L; if (u < -0.15 || u > L + 0.15) continue;
      const nx = ez / L, nz = -ex / L, off = dx * nx + dz * nz, up = q.a.y - y; if (Math.abs(off) > bd || up < 1.15 || up > 2.12 + near * 0.35) continue; bd = Math.abs(off); best = { q, u: clamp(u, Math.min(0.32, L / 2), Math.max(L - 0.32, L / 2)), off, nx, nz, L };
    } return best;
  },
  _poleAt(x, z, y, near) { let best = null, bd = near; for (const q of this.R.poles) { if (q === this.noBar && this.noT > 0) continue; const d = Math.hypot(q.x - x, q.z - z) - q.r; if (d < bd && y > q.y0 + 0.9 && y < q.y1 - 0.5) { bd = d; best = q; } } return best; },

  /** Leaps that end with her hands on something: added to what plan() has found. Straight at it, at the pace that gets there. */
  _reachFor(yaw, v, vy, wide, most, add) {
    if (this.F.loose.length) this._onTo(yaw, v, vy, wide, most, add);
    const p = this.pos, F = this.F, clear = (yw, d, u, vy) => { const s = Math.sin(yw), c = Math.cos(yw); for (let e = 0.3; e < d - 0.25; e += 0.25) { const t = e / u, y = p.y + vy * t - 0.5 * GRAV * t * t; if (F.wall(p.x + s * e, p.z + c * e, y) || (t > 0.2 && y < F.floor(p.x + s * e, p.z + c * e, p.y + 0.3) - 0.05)) return false; } return true; };
    for (const q of this.R.bars) {
      if (Math.abs(q.a.x - p.x) > 9 || Math.abs(q.a.z - p.z) > 9 || (q === this.noBar && this.noT > 0)) continue; const ex = q.b.x - q.a.x, ez = q.b.z - q.a.z, L = Math.hypot(ex, ez), s = Math.sin(yaw), c = Math.cos(yaw), nx = ez / L, nz = -ex / L, off = (q.a.x - p.x) * nx + (q.a.z - p.z) * nz, across = s * nx + c * nz; if (Math.abs(off) < 0.5) continue;
      const run = off / (Math.abs(across) > 0.2 ? across : 0.2 * Math.sign(across || 1)); let u = run > 0 ? ((p.x + s * run - q.a.x) * ex + (p.z + c * run - q.a.z) * ez) / L : 0; u = clamp(u, Math.min(0.36, L / 2), Math.max(L - 0.36, L / 2)); const tx = q.a.x + (ex / L) * u - p.x, tz = q.a.z + (ez / L) * u - p.z, a = wrap(Math.atan2(tx, tz) - yaw), d = Math.hypot(tx, tz) - 0.4; if (Math.abs(a) > wide || d > 6.5 || Math.abs(Math.sin(yaw + a) * nx + Math.cos(yaw + a) * nz) < 0.45) continue;
      let k0 = null, ks = 9; for (const up of [vy, vy * 0.5]) for (const k of [1, 0.92, 1.08, 0.84, 1.16, 0.76, 1.24, 1.32, 0.68, 0.6]) { if (k > most) continue; const w = Math.max(1.6, v * k), t = d / w, y = p.y + up * t - 0.5 * GRAV * t * t, m = q.a.y - 1.86 - y; if (m < -0.55 || m > 0.3) continue; const g = Math.abs(k - 1) * 0.8 + Math.abs(m) * 0.5 + (up < vy ? 0.12 : 0); if (g < ks && clear(yaw + a, d, w, up)) { ks = g; k0 = { v: w, vy: up, y, t }; } }
      if (k0) add(ks + Math.abs(a) * 1.3 + d * 0.02, { yaw: yaw + a, v: k0.v, vy: k0.vy, gap: true, r: { ok: true, bar: q, h: k0.y, d, t: k0.t, gap: true, firm: true } });
    }
    for (const q of this.R.poles) {
      const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) - 0.35; if (d > 6 || d < 0.7 || (q === this.noBar && this.noT > 0) || q.y0 > p.y || p.y - q.y0 < 1.9) continue; const a = wrap(Math.atan2(dx, dz) - yaw); if (Math.abs(a) > wide) continue;
      const ways = [vy, vy * 0.5].flatMap((up) => [1, 0.9, 1.1, 0.8, 1.2, 0.7, 0.58, 0.46].map((k) => [up, k])); for (const [up, k] of ways) { if (k > most) continue; const w = Math.max(1.6, v * k), t = d / w, y = p.y + up * t - 0.5 * GRAV * t * t; if (y < q.y0 + 1.3 || y > q.y1 - 0.75 || !clear(yaw + a, d, w, up)) continue; add(0.12 + Math.abs(a) * 1.2 + Math.abs(k - 1) * 0.5 + Math.max(0, p.y - y - 2) * 0.15, { yaw: yaw + a, v: w, vy: up, gap: true, r: { ok: true, pole: q, h: y, d, t, gap: true, firm: true } }); break; }
    }
  },

  /** What has stopped in the air is as plain a thing to go for as there is: straight to the middle of it, or as near as she can get. */
  _onTo(yaw, v, vy, wide, most, add) {
    const p = this.pos, w = Math.max(wide, this.E.eye); for (const L of this.F.loose) {
      if (!L.of.wake || this.F.looseAt(p.x, p.z, p.y) === L) continue; const dx = L.x - p.x, dz = L.z - p.z, D = Math.hypot(dx, dz), up = L.y - p.y; if (D > 6.5 || D < 0.5 || up > (vy * vy) / (2 * GRAV) + 0.36 || up < -3) continue;
      const a = wrap(Math.atan2(dx, dz) - yaw); if (Math.abs(a) > w || (L.of === this.cameOff && Math.abs(a) > 0.2)) continue; const q = vy * vy - 2 * GRAV * up, t = (vy + Math.sqrt(Math.max(0, q))) / GRAV, r = Math.min(L.hw, L.hd) * 0.7, at = (d) => d / t; let d = D; if (at(d) > v * most) d = D - r; if (at(d) > v * most * 1.04) continue; if (at(d) < v * 0.5 && D < v * 0.5 * t) d = Math.min(D + r, v * 0.5 * t);
      add(Math.abs(a) * 1.1 + D * 0.16 - 1.2 + Math.max(0, -up - 0.8) * 0.4, { yaw: yaw + a, v: Math.max(0.9, at(d)), vy, gap: true, r: { ok: true, on: L.of, h: L.y, d, t, gap: true, firm: true } });
    }
  },
  /** A little short of one, or beside it: a foot or a hand finds the edge. */
  _edgeOf(ny) {
    if (this.vy > 1 || this.airT < 0.15) return false; const p = this.pos, lots = this.help === 'lots' ? 0.12 : 0; for (const L of this.F.loose) {
      if (!L.of.wake) continue; const up = L.y - ny; if (up < 0.01 || up > 0.42 + lots) continue; const a = p.x - L.x, b = p.z - L.z, u = a * L.c - b * L.s, v = a * L.s + b * L.c, ou = Math.max(0, Math.abs(u) - L.hw), ov = Math.max(0, Math.abs(v) - L.hd), out = Math.hypot(ou, ov); if (out < 0.01 || out > 0.42 + lots) continue; // (right over it she simply lands)
      const to = Math.atan2(-a, -b), fwd = this.v.x * -a + this.v.z * -b; if (out > 0.02 && fwd < 0 && !this.holding) continue; const U = clamp(u, 0.12 - L.hw, L.hw - 0.12), W = clamp(v, 0.12 - L.hd, L.hd - 0.12), x1 = L.x + U * L.c + W * L.s, z1 = L.z - U * L.s + W * L.c, x0 = p.x, y0 = ny, z0 = p.z, y = L.y, at = L.of.pos, a0 = at.clone(); L.of.wake('hand');
      this._do({ rides: true, clip: this.side > 0 ? 'stepUp' : 'stepUpR', T: 0.24, yaw: out > 0.05 ? to : this.yaw, fade: 0.06, out: 2, at: (k, o) => { const e = smooth(0, 1, k); o.x = x0 + (x1 - x0 + at.x - a0.x) * e; o.z = z0 + (z1 - z0 + at.z - a0.z) * e; o.y = y0 + (y - y0 + at.y - a0.y) * smooth(0, 0.75, k); }, then: () => { this.aloft = true; p.y = y + at.y - a0.y; this.goal = null; this.walls = null; } }); return true;
    } return false;
  },

  /** The best there is to come down on or take hold of this way, or null: a leap off something isn't cut short for the sake of plain ground. */
  _aim(yaw, v, vy) { const q = this.plan(yaw, v, true, { vy, wide: Math.max(this.E.eye, this.H.wide * 0.8) }), r = q?.r; return r && (r.grab || r.climb || r.bar || r.pole || r.on || (r.gap && r.h > this.F.base(this.pos.x, this.pos.z) + 0.6)) ? q : null; },

  /** In the air: is there anything here to take hold of? Returns true if a move has begun. */
  _grabs(ny) {
    const p = this.pos, E = this.E, go = this.goal; if (this.F.loose.length && this._edgeOf(ny)) return true; if (this.airT < 0.1 || (go?.on && !this.holding)) return false;
    const near = E.near * (1 + 0.15 * this.flow), b = this._barAt(p.x, p.z, p.y, this.holding || go?.bar ? near : near * 0.7);
    if (b && this._means(go?.bar === b.q)) { const vn = this.v.x * b.nx + this.v.z * b.nz; if (Math.abs(b.off) < 0.42 || vn * b.off > 0) return this._swingOn(b, vn); }
    const q = this._poleAt(p.x, p.z, p.y, (this.holding || go?.pole ? 0.5 : 0.35) + near * 0.4); if (q && (go?.pole === q || this.airT > 0.2) && this._means(go?.pole === q)) return this._poleOn(q);
    const l = this._lineAt(p.x, p.z, p.y, near); if (l && this._means(false)) return this._hook(l.r, l.at);
    return this._scaleCatch(ny) || this._wallOn();
  },
  /** A line to slide down, anywhere along it, with her hands about at it. Not its last few metres. */
  _lineAt(x, z, y, near) { for (const r of this.R.ropes) { const dx = r.b.x - r.a.x, dz = r.b.z - r.a.z, L = Math.hypot(dx, dz), u = ((x - r.a.x) * dx + (z - r.a.z) * dz) / L, off = Math.abs((x - r.a.x) * dz - (z - r.a.z) * dx) / L; if (u < -near - 0.6 || u > L - 3 || off > near * 0.9) continue; const t = clamp(u, 0.9, L - 3) / L, h = r.a.y + (r.b.y - r.a.y) * t - 4 * r.sag * t * (1 - t) - y; if (h > 1.25 && h < 2.3 + near * 0.5) return { r, at: t * r.len }; } return null; },

  /* ------------------------------------------------------------ walls */

  /** Held, beside a wall and going its way: the wall is what it's for. She drifts in to it. */
  _drawIn(dt) {
    if (!this.holding || this.goal || this.dropping || this.diving || this.help === 'off' || this.airT < 0.06 || this.airT > 0.6) return; const p = this.pos, v = Math.hypot(this.v.x, this.v.z); if (v < 2.2) return; const w = this._wallAt(p.x, p.z, p.y, this.help === 'lots' ? 1.7 : 1.3); if (!w || w.d < 0.35 || w.top < p.y + 2.05 || this.walls?.has(w.id)) return;
    const vt = this.v.x * w.tx + this.v.z * w.tz, vn = this.v.x * w.nx + this.v.z * w.nz; if (Math.abs(vt) < v * 0.86 || vn < -2.4 || this._st.m > 0.3 && Math.sin(this._st.yaw) * w.nx + Math.cos(this._st.yaw) * w.nz > 0.5 || this._along(w, p.x + w.nx * (0.34 - w.d), p.z + w.nz * (0.34 - w.d), p.y, Math.sign(vt), 1.5) < 1.4) return; const k = Math.min(vn + 2.4, dt * 14); this.v.x -= w.nx * k; this.v.z -= w.nz * k; return true;
  },
  _wallOn() {
    const p = this.pos, E = this.E, v = Math.hypot(this.v.x, this.v.z); if (v < 1.5 && !this.holding) return false;
    const w = this._wallAt(p.x, p.z, p.y, 0.4 + E.near * 0.55); if (!w || w.top < p.y + 2.05 || this.walls?.has(w.id)) return false;
    const vn = this.v.x * w.nx + this.v.z * w.nz, vt = this.v.x * w.tx + this.v.z * w.tz, in_ = -vn / (v || 1), st = this._st; // in_: 1 straight at it
    const push = st && st.m > 0.3 ? -(Math.sin(st.yaw) * w.nx + Math.cos(st.yaw) * w.nz) : 0; const away = this.help === 'off' ? 0.16 : 0.36; if (in_ < 0.05 && !(this.holding && push > -away && in_ > -away && this.vy < 3.4)) return false; // held, close by, and not plainly leaving it if (w.d > 0.5 && in_ > 0.3) return false; // still coming
    if (!this._means(in_ > 0.12 || push > 0.2)) return false;
    if (in_ < 0.82 && Math.abs(vt) > 2) { // along it
      const sign = Math.sign(vt); if (this.vy < -5.5 || this._along(w, p.x + w.nx * (0.34 - w.d), p.z + w.nz * (0.34 - w.d), p.y, sign, 1.5) < 1.4) return false;
      this._enter('wall'); this.w = { ...w, sign, t: 0, T: E.stay * (0.9 + 0.2 * this.flow), v: clamp(v, 4.1, 5.4), d: w.d, run: true, ph: this.side > 0 ? 0 : 0.5, held: this.holding, len: 0, y0: p.y }; this.vy = clamp(this.vy * 0.4 + 1.9, 1.6, 2.9); this.yaw = Math.atan2(w.tx * sign, w.tz * sign);
      this.w.left = Math.cos(this.yaw) * w.nx - Math.sin(this.yaw) * w.nz < 0 ? 1 : -1; // is it on her left?
      this.P.body.play(this.w.left > 0 ? 'wallL' : 'wallR', { fade: 0.1, speed: 0 }); this.stats.walls++; this.did('wall'); this.sfx('plant'); this.P.game.rumble?.(0.15, 0.3, 90, 'steps');
    } else if (in_ > 0.5 || (v < 1.6 && push > 0.4)) { // a foot on it, and up (or she was right up against it, and leans in)
      if (this.vy < -6) return false; this._enter('wall'); this.w = { ...w, t: 0, T: 0.62 + E.grace, d: w.d, run: false, held: this.holding }; this.vy = clamp(Math.max(this.vy, 0) * 0.45 + 2.9, 2.9, 4.4); this.yaw = Math.atan2(-w.nx, -w.nz); this.side = -this.side; this.P.body.play(this.side > 0 ? 'plant' : 'plantR', { fade: 0.08 }); this.sfx('plant'); this.P.game.rumble?.(0.25, 0.2, 80, 'steps');
    } else return false;
    (this.walls ||= new Set()).add(w.id); return true;
  },
  _wall(dt, input) {
    const P = this.P, B = P.body, p = this.pos, F = this.F, w = this.w, st = this._stick(input); w.t += dt; w.d += (0.33 - w.d) * Math.min(1, dt * 14); B.yaw += wrap(this.yaw - B.yaw) * Math.min(1, dt * 16);
    this._late(w, 0.14); const go = (this.buffer > 0 && w.t > 0.07) || (w.held && this.letGo && w.t > 0.05); if (w.t < 0.12 && !this.holding) w.held = false; // only a tap
    if (go) { this.buffer = 0; this._kick(w, st); return; }
    if (w.run) {
      const u = w.t / w.T; this.vy -= (u < 0.75 ? 2.9 : 5.5) * dt; p.y += this.vy * dt; const g0 = F.floor(p.x, p.z, p.y); w.v += (Math.max(4.3, P.runSpeed) * (1.02 + 0.1 * this.flow) - w.v) * Math.min(1, dt * 3); const L = w.v * dt; w.l += w.sign * L; w.len += L;
      if (w.l > w.hi - 0.05 || w.l < w.lo + 0.05) { // the end of it: on to the next, if it only bends a little; or straight on into the air
        const n = this._wallAt(p.x + w.tx * w.sign * 0.3, p.z + w.tz * w.sign * 0.3, p.y, 0.8), s2 = n && Math.sign(n.tx * w.tx * w.sign + n.tz * w.tz * w.sign), dot = n ? Math.abs(n.tx * w.tx + n.tz * w.tz) : 0;
        if (n && n.id !== w.id && dot > 0.8 && n.top > p.y + 2 && n.nx * w.nx + n.nz * w.nz > 0.7) { Object.assign(w, n, { sign: s2, d: Math.max(0.2, n.d) }); this.walls.add(n.id); this.yaw = Math.atan2(w.tx * s2, w.tz * s2); }
        else { this._offWall(w, 1); return; }
      }
      p.x += w.tx * w.sign * L; p.z += w.tz * w.sign * L; { const n = this._lineUp(w, p); p.x += w.nx * n; p.z += w.nz * n; }
      const base = Math.max(g0, F.base(p.x, p.z)); if (p.y < base + 0.12 && w.t < 0.3) { p.y = base + 0.12; this.vy = Math.max(this.vy, 1.4); }
      // its cycle goes by the metre, so that the feet hold
      w.ph += L / 2.3; const A = B.anim; A.base.t = (((w.ph % 1) + 1) % 1) * A.base.clip.dur; const step = Math.floor(w.ph * 2); if (step !== w.step) { w.step = step; this.sfx('wallstep', 1); P.game.rumble?.(0.04, 0.12, 40, 'steps'); }
      this._tilt(4 + (this.vy < 0 ? 5 * u : 0), w.left * (25 - 9 * smooth(0.75, 1, u)), Math.min(1, dt * 11));
      { const H = this.hands, X = p.x + w.tx * w.sign * 0.12 - w.nx * (w.d - 0.02), Z = p.z + w.tz * w.sign * 0.12 - w.nz * (w.d - 0.02); H.L.set(X, p.y + 1.12 + 0.05 * Math.sin(w.ph * 12.57), Z); P.env.reach = { [w.left > 0 ? 'hand_L' : 'hand_R']: { p: H.L, w: smooth(0.05, 0.25, w.t) * 0.85 } }; }
      if (w.t > w.T || p.y < base + 0.02 || this._along(w, p.x, p.z, p.y, w.sign, 0.5) < 0.45) this._offWall(w, w.t > w.T || p.y < base + 0.02 ? 0 : 1);
      return;
    }
    this.vy -= (this.vy > 0 ? 9.5 : 6) * dt; p.y += this.vy * dt; { const n = this._lineUp(w, p); p.x += w.nx * n; p.z += w.nz * n; } P.env.reach = null; this._tilt(this.vy > 0 ? -8 : -14, 0, Math.min(1, dt * 9));
    if (w.top - p.y < 1.95) { const s = -w.nx, c = -w.nz, d = 0.36; if (this._ledge(p.x - s * 0.02, p.z - c * 0.02, this.yaw, F.wall(p.x + s * d, p.z + c * d, p.y) || w.top, p.y)) return; }
    { const X = p.x, Z = p.z, l = !F.inside(X, Z) && F.lip(X, Z, p.y); if (l && this.vy < 1 && this._ledge(X, Z, this.yaw, l, p.y)) return; }
    const g = F.floor(p.x, p.z, p.y); if (p.y <= g + 0.01 || w.t > w.T) { this.grace = { w, T: this.E.grace }; if (p.y <= g + 0.01) { p.y = g; this.v.set(0, 0, 0); this.peak = Math.min(this.peak, g + 1); this._land(g); } else { this._launch({ yaw: this.yaw, v: 0, vy: -0.4, quiet: true }); this.v.set(w.nx * 1.1, 0, w.nz * 1.1); } }
  },
  /** How far out she must be moved to be w.d from the wall. */
  _lineUp(w, p) { const n = this._wallAt(p.x, p.z, p.y - 1, 1.6), d = n && n.id === w.id ? n.d : w.d; return w.d - d; },
  /** The wall has run out, or she has. */
  _offWall(w, on) {
    const v = on ? w.v : 3.4; if (on) { const q = this._aim(this.yaw, v, 2.6); if (q && q.r.d < 5) { this._launch({ ...q, quiet: true, clip: 'fly' }); this.grace = { w, T: this.E.grace }; return; } }
    this._launch({ yaw: this.yaw, v, vy: on ? 2.4 : 0.4, quiet: true, clip: on ? 'fly' : null }); this.v.x += w.nx * 0.7; this.v.z += w.nz * 0.7; this.grace = { w, T: this.E.grace };
  },
  /** Off it with a foot. */
  _kick(w, st) {
    const out = st.m > 0.3 ? Math.sin(st.yaw) * w.nx + Math.cos(st.yaw) * w.nz : 0, n = Math.atan2(w.nx, w.nz), k = this.k * (1 + 0.05 * this.flow); let yaw, v, vy;
    if (!w.run) { yaw = n + (st.m > 0.3 && out > 0 ? clamp(wrap(st.yaw - n), -0.7, 0.7) : 0); v = 3.7; vy = 5.0 * k; }
    else if (out > 0.35) { yaw = n + clamp(wrap(st.yaw - n), -0.95, 0.95); v = 4.1; vy = 4.9 * k; }
    else { yaw = this.yaw - clamp(wrap(this.yaw - n), -0.34, 0.34); v = Math.max(4.4, w.v); vy = 4.5 * k; }
    this.stats.kicks++; this.did('kick'); this.sfx('kick'); this.P.game.rumble?.(0.35, 0.3, 110, 'steps'); const q = this._aim(yaw, v, vy);
    this._launch(q ? { ...q, quiet: true, clip: 'kick' } : { yaw, v, vy, quiet: true, clip: 'kick' }); this.walls = new Set([w.id]);
  },

  /* ------------------------------------------------------------ bars */

  _swingOn(b, vn) {
    const p = this.pos, q = b.q, P = this.P, s = Math.abs(vn) > 0.4 ? Math.sign(vn) : Math.sign(Math.sin(this.yaw) * b.nx + Math.cos(this.yaw) * b.nz) || 1, nx = b.nx * s, nz = b.nz * s, ex = (q.b.x - q.a.x) / b.L, ez = (q.b.z - q.a.z) / b.L, off = b.off * s; this._enter('swing');
    const th = clamp(Math.atan2(off, Math.max(0.35, q.a.y - p.y - HIP)), -1.1, 0.9), om = clamp((Math.abs(vn) * Math.cos(th) + this.vy * Math.sin(th)) / LONG, 2.6, 4.1); this.yaw = Math.atan2(nx, nz);
    this.w = { q, u: b.u, nx, nz, ex, ez, th, om, t: 0, held: this.holding, off: p.clone() }; this._barPos(this.w, _a); this.w.off.sub(_a); P.body.play('swing', { fade: 0.12, speed: 0 });
    this.stats.bars++; this.did('bar', true, { of: q }); this.sfx('grab'); this.sfx('creak'); P.game.rumble?.(0.3, 0.25, 110, 'steps'); this.log?.push(['bar', +th.toFixed(2), +om.toFixed(2)]); return true;
  },
  _barPos(w, out) { const q = w.q, s = Math.sin(w.th) * ARM; return out.set(q.a.x + w.ex * w.u + w.nx * s, q.a.y - Math.cos(w.th) * ARM - HIP, q.a.z + w.ez * w.u + w.nz * s); },
  _swing(dt, input) {
    const P = this.P, B = P.body, p = this.pos, w = this.w, st = this._stick(input), E = this.E; w.t += dt; if (w.t < 0.14 && !this.holding) w.held = false;
    const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n, face = st.m > 0.3 ? Math.sin(st.yaw) * w.nx + Math.cos(st.yaw) * w.nz : 0.4;
    for (let i = 0; i < n; i++) { w.om += -SW * Math.sin(w.th) * h; const en = (w.om * w.om) / 2 + SW * (1 - Math.cos(w.th)), want = SW * (1 - Math.cos(face > -0.2 ? 1.02 + 0.1 * this.flow : 0.75)); w.om += Math.sign(w.om || 1) * (en < want ? 2.6 : -1.6) * h; const was = w.th; w.th = clamp(w.th + w.om * h, -1.35, 1.35); if (was * w.th < 0) { this.sfx('creak', Math.abs(w.om) / 4); P.game.rumble?.(0.05, 0.14, 90, 'steps'); } }
    if (st.m > 0.4) { const e = Math.sin(st.yaw) * w.ex + Math.cos(st.yaw) * w.ez, L = w.q.a.distanceTo(w.q.b); if (Math.abs(e) > 0.8) w.u = clamp(w.u + e * dt * 0.8, Math.min(0.32, L / 2), Math.max(L - 0.32, L / 2)); }
    // the other way: turned round at the back of a swing
    if (face < -0.6 && w.th < -0.35 && Math.abs(w.om) < 1.4 && w.t > 0.3) { w.nx *= -1; w.nz *= -1; w.th *= -1; w.om = -Math.max(0.2, Math.abs(w.om)); this.yaw += Math.PI; }
    this._barPos(w, p); const k = Math.exp(-w.t * 16); if (k > 0.01) p.addScaledVector(w.off, k); B.yaw += wrap(this.yaw - B.yaw) * Math.min(1, dt * 15);
    this._tilt(-w.th * D * 0.92, 0, Math.min(1, dt * 20)); const phase = Math.atan2(w.th * Math.sqrt(SW), w.om) / (2 * Math.PI) + 0.25; B.anim.base.t = (((phase % 1) + 1) % 1) * B.anim.base.clip.dur; // 0 behind, a quarter under it going on, a half in front
    const H = this.hands, y = w.q.a.y, x = w.q.a.x + w.ex * w.u, z = w.q.a.z + w.ez * w.u, side = Math.cos(this.yaw) * w.ex - Math.sin(this.yaw) * w.ez > 0 ? 1 : -1; H.L.set(x + w.ex * 0.2 * side, y + 0.02, z + w.ez * 0.2 * side); H.R.set(x - w.ex * 0.2 * side, y + 0.02, z - w.ez * 0.2 * side); const hw = smooth(0, 0.08, w.t); P.env.reach = { hand_L: { p: H.L, w: hw }, hand_R: { p: H.R, w: hw }, hung: hw > 0.95 };
    this._late(w, 0.26); if ((this.buffer > 0 && w.t > 0.1) || (w.held && this.letGo)) { this.buffer = 0; w.go ??= w.t; }
    if (w.go !== undefined) { // a little too soon is waited out; the wrong half of a swing is, up to a point
      const fwd = w.om > 0, ripe = w.th > (E.early ? 0.12 + E.early * 0.6 : -9);
      if (this.help === 'off' || (fwd && ripe) || (w.t - w.go > (this.help === 'lots' ? 1.6 : 0.42) && (fwd ? w.th > -0.2 : true))) this._fly(w, st);
    }
  },
  _fly(w, st) {
    const c = Math.cos(w.th), s = Math.sin(w.th), back = w.om < 0 && w.th < 0, om = Math.max(Math.abs(w.om), Math.abs(w.th) > 0.5 ? 2.2 : 0), k = this.k * (1 + 0.05 * this.flow); let yaw = this.yaw + (back ? Math.PI : 0); const fwd = back || w.om > -0.9;
    const v = fwd ? LONG * om * c * 1.12 + 0.9 : 0.6, vy = fwd ? (LONG * om * Math.abs(s) * 1.3 + 2.3) * k : 0.6, good = v > 2.6 && vy > 3; if (st.m > 0.3 && fwd) yaw += clamp(wrap(st.yaw - yaw), -0.5, 0.5);
    this.noBar = w.q; this.noT = 0.55; const q = fwd ? this._aim(yaw, v, vy) : null; this.did('fly', true, { late: +w.th.toFixed(2) }); this.sfx('whoosh', 1); this.P.game.rumble?.(0.12, 0.25, 80, 'steps');
    const clip = this.flow > 0.55 && good && (!q || (q.r.d / q.v > 0.72 && !q.r.bar && !q.r.pole && !q.r.grab)) ? 'flip' : 'fly'; this._launch(q ? { ...q, quiet: true, clip } : { yaw, v, vy, quiet: true, clip });
  },

  /* ------------------------------------------------------------ poles */

  _poleOn(q) {
    const p = this.pos, P = this.P, R = q.r + 0.27, a = Math.atan2(p.x - q.x, p.z - q.z), tx = Math.cos(a), tz = -Math.sin(a), vt = this.v.x * tx + this.v.z * tz, st = this._st; let om = clamp((vt * 0.75) / 0.5, -6.5, 6.5); if (Math.abs(om) < 1.6 && Math.hypot(this.v.x, this.v.z) > 2) om = (st?.m > 0.3 && wrap(st.yaw - a) > 0 ? 1 : -1) * 3.2;
    this._enter('pole'); this.w = { q, R, a, om, r: Math.hypot(p.x - q.x, p.z - q.z), v: clamp(-this.vy, 0.4, 4), t: 0, held: this.holding }; this.yaw = a + Math.PI; P.body.play('pole', { fade: 0.12 }); this.stats.poles++; this.did('pole', true, { of: q }); this.sfx('grab'); P.game.rumble?.(0.3, 0.3, 120, 'steps'); this.log?.push(['pole', +p.y.toFixed(2)]); return true;
  },
  _pole(dt, input) {
    const P = this.P, B = P.body, p = this.pos, w = this.w, q = w.q, st = this._stick(input), F = this.F; w.t += dt; if (w.t < 0.14 && !this.holding) w.held = false;
    w.om *= Math.exp(-dt * 1.7); w.a += w.om * dt; w.r += (w.R - w.r) * Math.min(1, dt * 14); const grip = w.held ? 3.3 : st.m > 0.5 ? 5.6 : 4.8; w.v += clamp(grip - w.v, -14 * dt, 8.5 * dt); if (w.t < 0.1) w.v *= 0.9; p.y -= w.v * dt; p.x = q.x + Math.sin(w.a) * w.r; p.z = q.z + Math.cos(w.a) * w.r; this.yaw = w.a + Math.PI; B.yaw += wrap(this.yaw - B.yaw) * Math.min(1, dt * 20);
    this._tilt(-10 - Math.min(12, Math.abs(w.om) * 2), clamp(w.om * 2.4, -12, 12), Math.min(1, dt * 10)); this.sfx('rub', w.v / 5); if (P.game.frame % 6 === 0) P.game.rumble?.(0.04, 0.1 + 0.04 * w.v, 90, 'steps');
    { const H = this.hands, k = smooth(0, 0.12, w.t), s = Math.sin(this.yaw), c = Math.cos(this.yaw), f = q.r * 0.6; H.R.set(q.x - s * f - c * 0.02, p.y + 1.66, q.z - c * f + s * 0.02); H.L.set(q.x - s * f + c * 0.02, p.y + 1.24, q.z - c * f - s * 0.02); H.r.set(q.x - c * q.r, p.y + 0.18, q.z + s * q.r); H.l.set(q.x + c * q.r, p.y + 0.34, q.z - s * q.r); P.env.reach = { hand_L: { p: H.L, w: k }, hand_R: { p: H.R, w: k }, foot_R: { p: H.r, w: k * 0.7 }, foot_L: { p: H.l, w: k * 0.7 } }; }
    this._late(w, 0.24); const g = Math.max(F.floor(p.x, p.z, p.y), q.y0), low = p.y - g < 0.5, go = (this.buffer > 0 && w.t > 0.1) || (w.held && this.letGo && w.t > 0.12);
    if (go && !low) { this.buffer = 0; const yaw = st.m > 0.3 ? st.yaw : this.yaw + Math.PI, vy = 4.2 * this.k; this.noBar = q; this.noT = 0.6; const k = this._aim(yaw, 4.2, vy); this.did('kick'); this.sfx('leap', 3); this._launch(k ? { ...k, quiet: true, clip: 'kick' } : { yaw, v: 3.8, vy, quiet: true, clip: 'kick' }); return; }
    if (p.y <= g + 0.02) { // down, and straight off
      p.y = g; const yaw = st.m > 0.3 ? st.yaw : this.yaw + Math.PI, out = st.m > 0.3 ? 4 : 0; p.x += Math.sin(yaw) * 0.12; p.z += Math.cos(yaw) * 0.12; this.noBar = q; this.noT = 0.5; this.yaw = yaw; this.peak = g + 0.6; this.v.set(Math.sin(yaw) * out, 0, Math.cos(yaw) * out); this.vy = -2; this._land(g);
    }
  },

  /* ------------------------------------------------------------ hanging by the hands */

  /** Where the edge is in front of her hands: { d, top } or null. y: her feet. */
  _lipAt(x, z, yaw, y, lip) { const F = this.F, s = Math.sin(yaw), c = Math.cos(yaw); for (let d = -0.1; d < 0.75; d += 0.04) { const X = x + s * d, Z = z + c * d, t = F.wall(X, Z, y) || F.lip(X, Z, y + 0.2); if (t && t < 90 && Math.abs(t - lip) < 0.4) return { d, top: t }; } return null; },
  _hangOn(x, z, y, yaw, d, lip, kind = 'hang') {
    const p = this.pos, s = Math.sin(yaw), c = Math.cos(yaw), P = this.P; this._enter('hang'); this.yaw = yaw; const ex = x + s * d, ez = z + c * d; const braced = !!this.F.wall(ex + s * 0.25, ez + c * 0.25, lip - 1.5), out = braced ? 0.3 : 0.12; this.w = { lip, braced, out, x: ex - s * out, z: ez - c * out, from: new THREE.Vector3(x, y, z), t: 0, held: this.holding, ph: 0, v: 0, dip: clamp(-this.vy * 0.03, 0.03, 0.16) };
    p.set(x, y, z); P.body.play(this.w.braced ? 'hangWall' : 'hang', { fade: 0.14 }); this.stats.hangs++; this.did(kind); this.sfx('grab'); P.game.rumble?.(0.35, 0.2, 120, 'steps'); this.walls = null; return true;
  },
  _hang(dt, input) {
    const P = this.P, B = P.body, p = this.pos, w = this.w, st = this._stick(input), s = Math.sin(this.yaw), c = Math.cos(this.yaw); w.t += dt; if (w.t < 0.12 && !this.holding) w.held = false;
    if (w.stale) { if (st.m > 0.3 && (st.x * w.stale[0] + st.y * w.stale[1]) / (st.m * Math.hypot(...w.stale)) > 0.8) st.m = 0; else w.stale = null; }
    const k = smooth(0, 0.16, w.t), rel = st.m > 0.3 ? wrap(st.yaw - this.yaw) : null, side = rel === null ? 0 : Math.sin(rel), to = rel === null ? 0 : Math.cos(rel);
    let want = Math.abs(side) > 0.55 && w.t > 0.16 ? side * (1.05 + 0.5 * (input.run ? 1 : 0) + 0.3 * this.flow) * st.m : 0;
    if (want) { const dir = Math.sign(want), X = w.x + c * dir * 0.32, Z = w.z - s * dir * 0.32, q = this._lipAt(X, Z, this.yaw, w.lip - 1.98, w.lip); if (!q || this.F.wall(X, Z, w.lip - 1.2) > w.lip) want = 0; }
    w.v += (want - w.v) * Math.min(1, dt * 10); if (Math.abs(w.v) > 0.05) { w.x += c * w.v * dt; w.z -= s * w.v * dt; const q = this._lipAt(w.x, w.z, this.yaw, w.lip - 1.98, w.lip); if (q) { const e = q.d - w.out; w.x += s * e * Math.min(1, dt * 12); w.z += c * e * Math.min(1, dt * 12); w.lip += (q.top - w.lip) * Math.min(1, dt * 12); } w.ph += (w.v * dt) / 0.5; w.gone = (w.gone || 0) + Math.abs(w.v) * dt; if (w.gone > 0.6 && !w.told) { w.told = true; this.did('shimmy'); } }
    const dk = Math.min(1, w.t / 0.42), dip = w.dip * Math.sin(dk * Math.PI) * (1 - dk * 0.4); p.set(w.from.x + (w.x - w.from.x) * k, w.from.y + (w.lip - (w.braced ? 1.87 : 2.0) - w.from.y) * k - dip, w.from.z + (w.z - w.from.z) * k); B.yaw += wrap(this.yaw - B.yaw) * Math.min(1, dt * 16);
    { // hand over hand: each is still for most of its turn
      const H = this.hands, R = (P.env.reach = {}), f = Math.floor(w.ph * 2), put = (key, v, half, off, up, y, out) => { const n = w.ph + off, i = Math.floor(n), m = smooth(0.55, 1, n - i), l = (i - off + m - w.ph) * 0.5 + half + 0.25, r = Math.sin(m * Math.PI) * up; v.set(w.x + s * out + c * l, y + r, w.z + c * out - s * l); R[key] = { p: v, w: k }; }; if (f !== w.f) { w.f = f; if (Math.abs(w.v) > 0.3) this.sfx('grip', 1); }
      put('hand_L', H.L, 0.2, 0, 0.07, w.lip + 0.02, w.out + 0.03); put('hand_R', H.R, -0.2, 0.5, 0.07, w.lip + 0.02, w.out + 0.03); R.hung = !w.braced && k > 0.95 && Math.abs(w.v) < 0.1; if (w.braced) { put('foot_L', H.l, 0.13, 0.25, 0.03, p.y + 0.44, 0.24); put('foot_R', H.r, -0.13, 0.75, 0.03, p.y + 0.3, 0.24); }
      if (!want) w.ph += (Math.round(w.ph) - w.ph) * Math.min(1, dt * 7); // coming to rest the hands go back beside each other
    }
    if (w.t < 0.14) return; const press = this.buffer > 0, let_ = w.held && this.letGo, F = this.F; if (press) this.buffer = 0; if (let_) w.held = false;
    w.up = to > 0.6 ? (w.up || 0) + dt : 0; w.away = to < -0.6 ? (w.away || 0) + dt : 0;
    if (let_ && to < -0.45 && !this._aim(this.yaw + Math.PI, 3.7, 5 * this.k)) { this._letDown(); return; }
    if ((press || let_) && to < -0.45) { this._kick({ nx: -s, nz: -c, run: false, id: -1 }, st); return; }
    if (press || (let_ && Math.abs(side) < 0.6) || (w.up > 0.16 && !this.holding)) { if (this._stand(w.x + s * 0.75, w.z + c * 0.75, w.lip)) { this._up(p.x, p.z, p.y, this.yaw, w.out, F.floor(w.x + s * 0.75, w.z + c * 0.75, w.lip + 0.3), w.lip, 1.4, true); return; } if (press) { this._letDown(); return; } }
    if (w.away > 0.22 && !this._downFront(w.x, w.z, w.lip)) this._letDown();
  },
  /** Let go, and look for the next thing down. */
  _letDown() { this.did('drop'); const y = this.pos.y; this.lipWas = this.w?.lip ?? 99; this._launch({ yaw: this.yaw, v: 0, vy: 0, quiet: true, clip: 'drop' }); this.peak = this.from = y; this.dropping = true; },
  /** Over the edge backwards, to hang from it. */
  _lower(yaw) {
    const p = this.pos, F = this.F; if (F.loose.length && F.looseAt(p.x, p.z, p.y)?.of.moves) return false; // nobody hangs from what won't keep still (tower/)
    const s = Math.sin(yaw), c = Math.cos(yaw); let e = this._edge(yaw, 0.9); if (e > 1) return false; e = Math.max(0, e - 0.1); const ex = p.x + s * e, ez = p.z + c * e, lip = F.floor(ex - s * 0.12, ez - c * 0.12, p.y), X = ex + s * 0.34, Z = ez + c * 0.34; if (p.y - F.floor(X, Z, p.y) < 2.2 || F.wall(X, Z, lip - 1.9)) return false;
    const x0 = p.x, y0 = p.y, z0 = p.z, y1 = lip - 1.87, back = yaw + Math.PI, H = this.hands; H.L.set(ex - s * 0.05 - c * 0.2, lip + 0.02, ez - c * 0.05 + s * 0.2); H.R.set(ex - s * 0.05 + c * 0.2, lip + 0.02, ez - c * 0.05 - s * 0.2);
    this._do({ clip: 'lower', T: 0.55, yaw: back, fade: 0.1, at: (u, o) => { const a = smooth(0, 0.6, u), b = smooth(0.25, 1, u); o.x = x0 + (X - x0) * a; o.z = z0 + (Z - z0) * a; o.y = y0 + (y1 - y0) * b * (0.4 + 0.6 * b); }, hold: (u, R) => { const w = smooth(0.2, 0.45, u); R.hand_L = { p: H.L, w }; R.hand_R = { p: H.R, w }; }, then: () => { this.vy = -1; this._hangOn(X, Z, y1, back, 0.34, lip, 'drop'); this.w.t = 0.13; this.w.stale = this._st.m > 0.3 ? [this._st.x, this._st.y] : null; } }); this.turning = 0.9; return true; // (the camera goes round to the other side of her: the thumb's old direction means nothing until it moves)
  },

  /* ------------------------------------------------------------ down on somebody (fight/) */

  /**
   * Strike, in the air: the blade comes out over her head and she comes down with it. `prey`: whoever it's for, set by whoever has a
   * use for it (null when there's nobody): { pos, struck({ fall }) }. She bends her fall toward them; struck() is called as she lands, if
   * they are under it, and a fight begun there and then (G.fight.start) opens with the blow landing.
   */
  _dive() {
    const G = this.P.game, F = G.fight, p = this.pos, prey = this.prey, g = this.F.floor(p.x, p.z, p.y); if (this.diving || !F?.armed || F.phase || p.y - g < 0.5 || G.room) return false;
    this.diving = { t: 0 }; this.goal = null; this.dropping = false; F.ilse.grip.put('hand'); F.sfx('fSwish', { gain: 0.3, rate: 0.8 }); if (prey) { const dx = prey.pos.x - p.x, dz = prey.pos.z - p.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz); if (d < 7 && (d < 1.5 || Math.abs(wrap(a - this.yaw)) < 1.2)) { this.vy = Math.max(this.vy, 1.2); const T = (this.vy + Math.sqrt(this.vy * this.vy + 2 * GRAV * Math.max(0, p.y - prey.pos.y))) / GRAV, v = clamp((d - 1.15) / T, 0, 7.5); this.yaw = a; this.v.set(Math.sin(a) * v, 0, Math.cos(a) * v); this.diving.at = prey; } }
    this.clip = 'dive'; this.P.body.play('fgLeap', { fade: 0.08, speed: 0 }); this.P.game.rumble?.(0.1, 0.5, 110, 'fights'); return true;
  },
  _strikeDown(h, fall) {
    const P = this.P, p = this.pos, F = P.game.fight, q = this.diving, prey = q.at || this.prey, E = P.env; this.diving = null; E.loose = 0; E.surfaceY = h; E.reach = null; const x = p.x, z = p.z, yaw = this.yaw; this.stats.dives = (this.stats.dives || 0) + 1; this.did('dive', true, { fall });
    F.impact(p, clamp(0.35 + fall * 0.1, 0.4, 1)); P.game.rumble?.(clamp(0.45 + fall * 0.1, 0, 1), 0.4, 200, 'fights'); const on = prey && Math.hypot(prey.pos.x - x, prey.pos.z - z) < 2.1 && Math.abs(prey.pos.y - h) < 1.2; this.divedAt = on || F.busy ? { t: performance.now(), fall } : null;
    this._do({ clip: 'fgLeap', T: 0.82, u0: 0.44, fade: 0.03, loose: 0, yaw, out: 1.5, cut: 0.62, at: (u, o) => { o.x = x; o.z = z; o.y = h; }, then: () => { if (!F.busy) F.ilse.grip.put('back'); } }); if (on) { this.aloft = false; prey.struck({ fall }); }
  },

  /* ------------------------------------------------------------ cloth, and what has stopped */

  /** Has she come down on something that throws her? */
  _bounced(h, v) {
    const p = this.pos, of = this.F.looseAt(p.x, p.z, h)?.of; if (!of) return false; if (of.wake) { of.wake('foot'); return false; } if (!of.up || this.peak - h < 0.45) return false;
    const st = this._st || { m: 0 }, hard = this.holding || this.buffer > 0, x0 = p.x, z0 = p.z, dip = clamp(0.07 + (this.peak - h) * 0.03, 0.08, 0.22); this.buffer = 0; let yaw = this.yaw, sp = v; if (st.m > 0.3) { const d = wrap(st.yaw - yaw); yaw = v < 1 ? st.yaw : yaw + clamp(d, -1.1, 1.1); sp = Math.max(v * 0.92, 2.8 * st.m); }
    this.stats.bounces++; this.did('bounce', true, { of }); this.sfx('flump'); this.P.game.rumble?.(0.3, 0.45, 150, 'steps'); this.walls = null; of.hit?.(x0, z0); const vy = Math.sqrt(2 * GRAV * of.up * (hard ? 1.12 : 0.9)) * (0.96 + 0.04 * this.k) * (1 + 0.03 * this.flow); this.log?.push(['bounce', +h.toFixed(2), +vy.toFixed(2)]);
    this._do({ clip: 'dip', T: 0.13, yaw, fade: 0.05, at: (u, o) => { o.x = x0 + Math.sin(yaw) * sp * 0.07 * u; o.z = z0 + Math.cos(yaw) * sp * 0.07 * u; o.y = h - dip * Math.sin(u * Math.PI); }, then: () => { p.y = h; const q = sp > 1 ? this._aim(yaw, sp, vy) : null, clip = this.flow > 0.5 && !(q && (q.r.bar || q.r.pole)) ? 'flip' : 'star'; this._launch(q ? { ...q, quiet: true, clip } : { yaw, v: sp, vy, quiet: true, clip }); this.free = sp < 1; } }); return true;
  },
  /** What the button would do to what is ahead: for the hint. */
  _barAhead(yaw, on = 0) {
    if (!this.R.bars.some((q) => Math.abs(q.a.x - this.pos.x) < 9 && Math.abs(q.a.z - this.pos.z) < 9)) return null; let best = null; const p = this.pos, x = p.x, z = p.z; p.x += Math.sin(yaw) * on; p.z += Math.cos(yaw) * on;
    this._reachFor(yaw, this.P.runSpeed, 4.65 * this.k, Math.min(0.32, this.H.wide), this.H.stretch, (s, q) => { if (q.r.bar && (!best || s < best[0])) best = [s, q]; }); p.x = x; p.z = z; return best?.[1].r || null;
  },
  _onNarrow(x, z, y, yaw) { const F = this.F, s = Math.sin(yaw), c = Math.cos(yaw); if (this.R.spans.some((q) => q.w < 0.8 && Math.abs(q.a.y - y) < 0.9 && onSpan(q, x, z, 0.1))) return true; return y - F.floor(x + c * 0.42, z - s * 0.42, y) > 0.6 && y - F.floor(x - c * 0.42, z + s * 0.42, y) > 0.6; },
};
const _a = V();
