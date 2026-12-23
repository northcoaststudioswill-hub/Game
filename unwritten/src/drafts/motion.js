// How a Draft moves its body when it fights: the part of its drawing that has weight.
//
// Each kind still poses itself (scrawl.js, hatcher.js); this works on that pose before it is drawn, in this order:
//   1. THE CLIP. A stroke, a fall or a stagger is a short run of key drawings (clips.js), one smooth curve through
//      each joint (monotone cubics: no stop at a key, nothing past one that was not drawn past it), and overlap: the
//      hips lead, then the trunk, then the head and the arms, then the hands.
//   2. THE JOIN. Whenever what it is doing changes, the difference between the pose it was in (and how fast that was
//      moving) and the one it is going to is carried over and let go in about a quarter of a second. Nothing pops.
//   3. THE BLOW. A blow is a push on a few damped springs (trunk, head, arms, hips), in the direction it came from and
//      as big as it was, on top of whatever it is doing. It is already bent away in the first redraw after contact, so
//      the game's hit-stop holds on that drawing.
//   4. THE FEET. A foot that is down stays where it is on the ground. It is picked up when the body has gone too far
//      from it, one foot at a time, and set down ahead of where the body is going; the legs are solved from there.
//      Pushed back, it catches itself; standing, nothing slides. (The Hatcher walks on its knuckles: the same, with
//      both arms, then both legs.) A hand it leans on, or rules a line with, is held to the ground the same way.
//
// It runs once per redraw, not per frame, and allocates nothing once built.

import * as THREE from 'three';
import { CLIPS, COMPILED, EXTRA } from './clips.js';
import { RULE_AT } from './rules.js';

const V = THREE.Vector3;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

// springs: trunk pitch, trunk roll, trunk twist, head pitch, head roll, arms flung, hips aside, hips back, hips down
const NS = 9, OMEGA = [15, 14, 13, 12, 11, 10, 13, 13, 16], ZETA = [0.42, 0.45, 0.4, 0.34, 0.34, 0.5, 0.6, 0.6, 0.55];
const JOIN = 13;                                     // how fast a join is let go (1 / s)

export class Motion {
  constructor(draft, rig) {
    this.d = draft; this.rig = rig;
    this.names = ['pelvis', 'spine', 'chest', 'neck', 'head', 'shR', 'elR', 'wrR', 'shL', 'elL', 'wrL', 'hipL', 'knL', 'ankL', 'hipR', 'knR', 'ankR'];
    this.J = this.names.map((n) => draft.J[n]);
    const N = this.N = this.names.length * 3 + EXTRA;
    this.t = new Float32Array(N); this.shown = new Float32Array(N); this.was = new Float32Array(N); this.off = new Float32Array(N); this.offV = new Float32Array(N);
    this.sp = new Float32Array(NS); this.sv = new Float32Array(NS);
    this.clip = 0; this.mode = ''; this.last = -1; this.fresh = true; this.cut = false; this.dt = 1 / 12;
    this.limbs = rig.limbs.map((L) => ({ ...L, up_n: L.up.slice(-1), up: draft.J[L.up], lo: draft.J[L.lo], end: draft.J[L.end], par: draft.J[L.up].parent, p: new V(), yaw: 0, from: new V(), to: new V(), fromYaw: 0, k: -1, dur: 0.2, ik: 1, air: 0, lift: 0, w: new V(), heel: 0, pitch: 0 }));
    // its hands, when it leans on them or draws along the ground with them (the ruled line)
    this.grips = rig.stamp ? ['R', 'L'].map((s, i) => ({ up: draft.J['sh' + s], lo: draft.J['el' + s], end: draft.J['wr' + s], par: draft.J['sh' + s].parent, l1: 0.6, l2: i ? 0.56 : 0.57, arm: 1, rest: 0, pitch: 0, heel: 0, out: 0, at: 12 + i * 3, k: 18 + i, w: i ? 30 : 21 })) : [];
    this.sw = 0; this.late = 0; this._m = new THREE.Matrix4(); this._v = new V(); this._q = new V();
    // the smear of a fast stroke: where the hand and the forearm have just been
    this.trail = new Float32Array(8 * 6); this.trailN = 0; this.smear = 0;
  }

  /** Put down where it stands, with nothing carried over (it has just been drawn somewhere else). */
  reset() { this.fresh = true; this.sp.fill(0); this.sv.fill(0); this.trailN = 0; }

  /**
   * A blow. (dx, dz) is the way it pushes, in the world; `k` how hard (1: a light blow); `side` and `high` where it
   * landed: how far to the body's left of its middle (m), and how far up it (0 feet .. 1 crown).
   */
  kick(dx, dz, k, side = 0, high = 0.7) {
    const y = this.d.yaw, l = Math.hypot(dx, dz) || 1, f = (dx * Math.sin(y) + dz * Math.cos(y)) / l, s = (dx * Math.cos(y) - dz * Math.sin(y)) / l;
    const up = 0.5 + 0.7 * high, twist = clamp(-side * f * 5 + (Math.abs(side) < 0.03 ? s * 0.4 : 0), -1, 1);
    const hit = (i, a) => { this.sp[i] += a * 0.8; this.sv[i] += a * OMEGA[i] * 0.55; this.sp[i] = clamp(this.sp[i], -1.3, 1.3); };
    hit(0, f * 0.62 * k * up); hit(1, -s * 0.5 * k * up); hit(2, twist * 0.75 * k);
    hit(3, f * 0.75 * k * high); hit(4, -s * 0.6 * k * high + twist * 0.15 * k); hit(5, 0.6 * k);
    hit(6, s * 0.1 * k); hit(7, f * 0.12 * k); hit(8, -0.07 * k * (1.3 - high));
  }

  /** One redraw: `P` the pose description the kind has just posed from (P.clip, P.ct: a clip and the time in it). */
  apply(P) {
    const d = this.d, now = d.drafts.time, J = this.J, T = this.t, N = this.N, nj = J.length;
    let dt = now - this.last; this.last = now; if (!(dt > 0 && dt < 0.4)) dt = 1 / 12;
    this.dt = dt;
    // the kind's own pose
    for (let i = 0; i < nj; i++) { const r = J[i].rotation; T[i * 3] = r.x; T[i * 3 + 1] = r.y; T[i * 3 + 2] = r.z; }
    const rp = this.rig.pelvis, pp = J[0].position, X = nj * 3;
    T[X] = pp.x - rp[0]; T[X + 1] = pp.y - rp[1]; T[X + 2] = pp.z - rp[2];
    for (let i = 3; i < EXTRA; i++) T[X + i] = 0;
    T[X + 9] = 1;                                                       // the feet are on the ground (0: it is falling)
    if (P.HR || P.HL) { T[X + 10] = P.HR || 0; T[X + 11] = P.HL || 0; }
    if (P.stamp > 0 && this.rig.stamp) { T[X + 7] = 0.62 * P.stamp; T[X + 8] = 0.4 * P.stamp; }
    // 1: the clip over it
    const id = P.clip || 0;
    if (id) this._clip(COMPILED(CLIPS[id]), P.ct || 0, P);
    // 2: the join
    if (this.fresh) { this.fresh = false; this.off.fill(0); this.offV.fill(0); this.plantAll(); this.shown.set(T); this.was.set(T); }
    else if (id !== this.clip || this.cut) {
      const iv = 1 / dt;
      for (let i = 0; i < N; i++) { this.off[i] = clamp(this.shown[i] - T[i], -3, 3); this.offV[i] = clamp((this.shown[i] - this.was[i]) * iv, -5, 5) * 0.6; }
      this.join = (id && CLIPS[id].join) || JOIN;
    }
    this.clip = id; this.cut = false;
    { // critically damped: the offset, and what was left of its speed
      const w = this.join || JOIN, e = Math.exp(-w * dt);
      for (let i = 0; i < N; i++) {
        const o = this.off[i], v = this.offV[i]; if (o === 0 && v === 0) { this.was[i] = this.shown[i]; this.shown[i] = T[i]; continue; }
        const c = v + w * o, no = (o + c * dt) * e; this.offV[i] = (v - w * c * dt) * e; this.off[i] = Math.abs(no) < 1e-4 && Math.abs(this.offV[i]) < 1e-3 ? (this.offV[i] = 0) : no;
        this.was[i] = this.shown[i]; this.shown[i] = T[i] + this.off[i]; T[i] = this.shown[i];
      }
    }
    // 3: the blow
    const S = this.sp, W = this.sv, n = dt > 0.03 ? 3 : 1, h = Math.min(dt, 0.09) / n;
    for (let q = 0; q < n; q++) for (let i = 0; i < NS; i++) { const o = OMEGA[i]; W[i] += (-o * o * S[i] - 2 * ZETA[i] * o * W[i]) * h; S[i] += W[i] * h; }
    const g = this.rig.give;
    T[0] += S[0] * 0.3 * g; T[3] += S[0] * 0.55 * g; T[6] += S[0] * 0.45 * g; T[2] += S[1] * 0.3; T[5] += S[1] * 0.5; T[8] += S[1] * 0.4;
    T[1] += S[2] * 0.3; T[4] += S[2] * 0.4; T[7] += S[2] * 0.6; T[9] += S[3] * 0.5; T[12] += S[3] * 0.8; T[14] += S[4]; T[13] += S[2] * 0.4;
    { const a = S[5] * this.rig.arms; T[15] -= a * 0.9; T[17] -= a * 0.7; T[18] -= a * 0.8; T[24] -= a * 0.9; T[26] += a * 0.7; T[27] -= a * 0.6; }
    T[X] += S[6]; T[X + 2] += S[7]; T[X + 1] += Math.min(0.04, S[8]);
    // its eye stays on him through all of it, as far as its neck goes
    const gz = id ? CLIPS[id].gaze ?? 1 : 0;
    if (gz > 0) { const y = clamp((P.look || 0) - T[1] - T[4] - T[7], -1.5, 1.5) * gz; T[10] += y * 0.35; T[13] += y * 0.65; const x = -(T[0] + T[3] + T[6] + T[9]) * 0.8 * gz; T[12] += clamp(x, -1.1, 0.9); }
    // into the joints
    for (let i = 0; i < nj; i++) J[i].rotation.set(T[i * 3], T[i * 3 + 1], T[i * 3 + 2]);
    pp.set(rp[0] + T[X], rp[1] + T[X + 1], rp[2] + T[X + 2]);
    // 4: the feet
    this.lead_ = id && d.mode === 'strike' && CLIPS[id].step || ''; this.going = P.going > 0 ? P.going : 9;
    if (d.mode !== 'shatter') this._feet(T, X, dt);
    if (P.aimK > 0) this._aim(P);
    for (const G of this.grips) if (T[X + G.k] > 0.02) this._grip(G, T, X);
    this._smear(P, dt);
  }

  // ---------------------------------------------------------------- 1
  _clip(C, t, P) {
    const T = this.t, K = C.keys, nk = K.length, ch = C.ch, w = P.cw == null || P.cw === 0 ? 1 : P.cw;
    let g = -9, a = 0, u = 0, h = 1, h00 = 0, h10 = 0, h01 = 0, h11 = 0;
    for (let q = 0; q < ch.length; q++) {
      const c = ch[q], lag = C.lag[q];
      if (lag !== g) {
        g = lag; const s = clamp(t - lag, 0, C.end); a = 0; while (a < nk - 2 && s >= C.t[a + 1]) a++;
        h = C.t[a + 1] - C.t[a]; u = clamp((s - C.t[a]) / h, 0, 1);
        const u2 = u * u, u3 = u2 * u; h00 = 2 * u3 - 3 * u2 + 1; h10 = (u3 - 2 * u2 + u) * h; h01 = 3 * u2 - 2 * u3; h11 = (u3 - u2) * h;
      }
      const v = h00 * K[a][q] + h10 * C.m[a][q] + h01 * K[a + 1][q] + h11 * C.m[a + 1][q];
      T[c] += (v - T[c]) * w;
    }
  }

  // ---------------------------------------------------------------- 4
  plantAll() { for (const L of this.limbs) { this._want(L, 0, 0, L.p); L.yaw = this.d.yaw; L.k = -1; L.air = 0; } }
  /** Where a limb would stand now if it were set down (x, z in the world; y the ground). */
  _want(L, ox, oz, out) {
    const d = this.d, y = d.yaw, s = d.scale, c = Math.cos(y), n = Math.sin(y), x = (L.x + ox) * s, z = (L.z + oz) * s;
    return out.set(d.pos.x + x * c + z * n, d.pos.y, d.pos.z - x * n + z * c);
  }

  _feet(T, X, dt) {
    const d = this.d, R = this.rig, sc = d.scale, vx = d.vel.x, vz = d.vel.z, sp = Math.hypot(vx, vz), LS = this.limbs, ground = d.pos.y;
    const on = T[X + 9];
    // which of them may be lifted: one group at a time (a run, or a hard shove, overlaps them)
    let busy = -1; for (const L of LS) if (L.k >= 0 && L.k < (sp > 3 ? 0.55 : 0.92)) busy = L.g;
    const thr = Math.min(R.reach, R.near + R.per * sp) * sc;
    let best = null, be = 0;
    for (const L of LS) {
      const ox = L.c < 0 ? 0 : T[X + L.c], oz = L.c < 0 ? 0 : T[X + L.c + 2];
      L.lift = L.c < 0 ? 0 : T[X + L.c + 1];
      this._want(L, ox, oz, L.w);
      const ex = L.p.x - L.w.x, ez = L.p.z - L.w.z, e = Math.hypot(ex, ez);
      if (e > 1.6 * sc + sp * 0.12) { L.p.copy(L.w); L.yaw = d.yaw; L.k = -1; continue; }          // it has been drawn somewhere else
      if (L.lift > 0.03 || on < 0.5) { L.air = 1; L.k = -1; continue; }
      if (L.air) {   // coming down out of the air: where it lands
        L.air = 0; L.k = -1; L.p.x = L.w.x; L.p.z = L.w.z; L.yaw = d.yaw; if (d.onFoot) d.onFoot(L); continue;
      }
      if (L.k >= 0) continue;
      let ty = d.yaw - L.yaw; ty = Math.abs(Math.atan2(Math.sin(ty), Math.cos(ty)));
      let q = e / thr + ty * 0.55 ; if (this.lead_ && L.up_n === this.lead_ && q > 0.4) q += 1; if (q > be) { be = q; best = L; }
    }
    if (best && be > 1 && busy < 0) for (const L of LS) if (L.g === best.g && !L.air && L.k < 0 && (L === best || L.pair)) {
      L.k = L.pair && L !== best ? -0.12 : 0; if (L.k < 0) L.k = 0.0001; L.from.copy(L.p); L.fromYaw = L.yaw; L.dur = clamp(R.swing - 0.045 * sp, 0.12, R.swing);
    }
    for (const L of LS) {
      if (L.k >= 0) {
        L.k += dt / L.dur; const u = Math.min(1, L.k), left = (1 - u) * L.dur;
        // set down ahead of the body, as far as it will have gone past it by the time it is lifted again
        const lead = Math.min(this.going, sp > 0.2 ? left + Math.min(0.32, thr * 0.85 / sp) : left);
        L.to.set(L.w.x + vx * lead, ground, L.w.z + vz * lead);
        const e = u * u * (3 - 2 * u);
        L.p.set(L.from.x + (L.to.x - L.from.x) * e, ground, L.from.z + (L.to.z - L.from.z) * e);
        let dy = d.yaw - L.fromYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); L.yaw = L.fromYaw + dy * e;
        const sd = Math.hypot(L.to.x - L.from.x, L.to.z - L.from.z); L.up_ = Math.sin(Math.PI * Math.pow(u, 0.8)) * Math.min(R.lift, 0.05 + sd * 0.22) * sc; L.pitch = 0.75 * Math.sin(Math.min(1, u * 1.5) * Math.PI) * (u < 0.66 ? 1 : 0) - 0.3 * Math.max(0, (u - 0.6) / 0.4) * (1 - u) * 4;
        if (L.k >= 1) { L.k = -1; L.up_ = 0; L.pitch = 0; if (d.onFoot) d.onFoot(L); }
      } else { L.up_ = 0; L.pitch = 0; }
      if (L.air) { L.p.set(L.w.x, ground, L.w.z); L.up_ = Math.max(0, L.lift) * sc; L.yaw = d.yaw; L.pitch = 0.4; }
    }
    // how far apart the feet are along the way it faces: what the arms swing against (scrawl.js)
    { const a = LS[0], b = LS[1]; this.sw = ((a.p.x - b.p.x) * Math.sin(d.yaw) + (a.p.z - b.p.z) * Math.cos(d.yaw)) / (sc * 0.7); this.sw = clamp(this.sw, -1.2, 1.2); this.late += (this.sw - this.late) * Math.min(1, dt * 7); }
    // the hips come down until the legs reach (the back heel comes up first), then the legs are solved
    const root = d.root; root.position.copy(d.pos); root.rotation.y = d.yaw; root.updateMatrixWorld(true);
    if (on > 0.02) {
      let drop = 0;
      for (const L of LS) {
        L.heel = 0; if (L.arm) continue;
        const e = L.up.matrixWorld.elements, h = Math.hypot(L.p.x - e[12], L.p.z - e[14]), len = (L.l1 + L.l2) * sc * 0.992, ay = L.p.y + L.up_ + L.ankle * sc;
        const need = e[13] - ay - Math.sqrt(Math.max(len * len - h * h, 0.02));
        if (need > 0) { L.heel = Math.min(need, 0.15 * sc); drop = Math.max(drop, need - L.heel); }
      }
      if (drop > 0) { drop = Math.min(drop, 0.6 * sc) * on; this.J[0].position.y -= drop / sc; root.updateMatrixWorld(true); }
      for (const L of LS) {
        const free = L.arm ? T[X + 10 + L.arm - 1] : 0;                    // an arm the clip or the pose has use for
        const k = on * (1 - clamp(free, 0, 1)); L.on = k; if (k <= 0.02) continue;
        L.par.updateWorldMatrix(false, false);
        this._solve(L, L.p.x, L.p.y + L.up_ + L.heel + L.ankle * sc, L.p.z, k, d.yaw - L.yaw);
      }
    } else for (const L of LS) { L.p.copy(L.w); L.air = 1; }
  }

  /** Two joints, solved so that the end of the limb is at (x, y, z); the knee forward, the elbow back. */
  _solve(L, x, y, z, k, turn) {
    const v = this._v.set(x, y, z).applyMatrix4(this._m.copy(L.par.matrixWorld).invert()).sub(L.up.position);
    const l1 = L.l1, l2 = L.l2, D = clamp(v.length(), Math.abs(l1 - l2) + 0.06, (l1 + l2) * 0.998), bend = Math.PI - Math.acos(clamp((l1 * l1 + l2 * l2 - D * D) / (2 * l1 * l2), -1, 1)), s = L.arm ? -1 : 1;
    const A = l1 + l2 * Math.cos(bend), ez = -l2 * Math.sin(bend) * s, f = D / (v.length() || 1), c = Math.asin(clamp(v.x * f / A, -0.98, 0.98));
    const a0 = Math.atan2(v.z * f, v.y * f) - Math.atan2(ez, -A * Math.cos(c)), a = Math.atan2(Math.sin(a0), Math.cos(a0)), U = L.up.rotation, O = L.lo.rotation, E = L.end.rotation;
    let da = a - U.x; da = Math.atan2(Math.sin(da), Math.cos(da));
    U.set(U.x + da * k, U.y * (1 - k), U.z + (c - U.z) * k); O.set(O.x + (bend * s - O.x) * k, O.y * (1 - k), O.z * (1 - k));
    // the foot flat on the ground (its heel up if the leg is at full stretch), the knuckles square to it
    let sum = 0; for (let p = L.lo; p && p !== this.d.root; p = p.parent) sum += p.rotation.x;
    const flat = -sum + (L.arm ? L.rest : L.pitch + Math.asin(clamp(L.heel / (0.17 * this.d.scale), 0, 0.95)));
    E.x += (flat - E.x) * k; E.y += (clamp(-turn, -0.7, 0.7) + (L.out || 0) - E.y) * k; E.z += (-c - E.z) * k;
  }

  /** A hand held to the ground, against the line it rules: (across, up, ahead) of the line, in its own frame; a bigger figure, whose line lies nearer its feet, still pushes as far. */
  _grip(G, T, X) {
    const d = this.d, sc = d.scale, a = G.at + X, x = T[a] * sc, b = d.ruleAt || RULE_AT, z = b + T[a + 2] * sc + (d.ruleAt ? 0 : Math.max(0, 0.98 * sc - b) * clamp(T[a + 2], 0, 1)), c = Math.cos(d.yaw), n = Math.sin(d.yaw);
    d.root.updateMatrixWorld(true); G.rest = T[G.w];
    this._solve(G, d.pos.x + x * c + z * n, d.pos.y + T[a + 1] * sc, d.pos.z - x * n + z * c, clamp(T[X + G.k], 0, 1), 0);
  }
  /** How far across to its right the worked hand is, in metres (what the line is ruled by: scrawl.js). */
  get pen() { return -this.t[this.names.length * 3 + 12] * this.d.scale; }

  /** The worked arm held along a line: at (P.ax, P.ay, P.az) from its shoulder, in the world (the long arm). */
  _aim(P) {
    const J = this.d.J, sh = J.shR; this.d.root.updateMatrixWorld(true);
    const m = this._m.copy(sh.parent.matrixWorld).invert(), v = this._v.set(P.ax, P.ay, P.az).transformDirection(m), k = P.aimK;
    const c = Math.asin(clamp(v.x, -1, 1)), a = Math.atan2(-v.z, -v.y); let da = a - sh.rotation.x; da = Math.atan2(Math.sin(da), Math.cos(da));
    sh.rotation.set(sh.rotation.x + da * k, sh.rotation.y * (1 - k), sh.rotation.z + (c - sh.rotation.z) * k);
    J.elR.rotation.x *= 1 - k; J.elR.rotation.z *= 1 - k; J.wrR.rotation.set(J.wrR.rotation.x * (1 - k), 0, J.wrR.rotation.z * (1 - k));
  }

  // ---------------------------------------------------------------- the smear
  /** Where the hand has been during a stroke, for scrawl.js to draw as the strokes it leaves behind it. */
  _smear(P, dt) {
    const want = P.smear || 0; this.smear = want > 0 ? 1 : Math.max(0, this.smear - dt * 5);
    if (this.smear <= 0) { this.trailN = 0; return; }
    const d = this.d, t = this.trail; d.root.updateMatrixWorld(true);
    if (want > 0 || this.trailN) {
      t.copyWithin(6, 0, 42); const e = d.J.wrR.matrixWorld.elements, v = this._v.set(0, -0.26, 0.05).applyMatrix4(d.J.wrR.matrixWorld);
      t[0] = v.x; t[1] = v.y; t[2] = v.z; t[3] = e[12]; t[4] = e[13]; t[5] = e[14]; this.trailN = Math.min(8, this.trailN + 1);
    }
  }
}
