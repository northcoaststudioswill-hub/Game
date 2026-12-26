// WHEN TO LET GO (Finn). Honest arithmetic, no guess: how far would I get if I let go NOW, against the best this very swing still has or has had in it. No three.js, pure numbers.
//   const M = createMoment(height, {g}); every step: M.step(S, dt) -> S.good 0..1, S.best {t: seconds until the best moment, late: seconds since it, off: whichever it is, d, now: metres, from, to: seconds until the clean window opens and shuts}, null when she is not planted
// The swing: a point on a line of fixed length round an anchor that stands still; gravity is the only force. So all of it can be run ahead.
// And the line runs out by her rule (sim/her.js: steep, top): what lies beyond that nobody can reach, so it is not promised either.
import { HER } from './her.js';
const H = Math.hypot;
export function createMoment(height, { g = 9.81, ahead = 2.6, dt = .04 } = {}) {
  let start = null, top = 0, next = 0, plan = [], was = false, late = 0; const M = { good: 0, plan, best: null };
  // free flight from here: horizontal metres until the ground is there
  function flight(x, y, z, vx, vy, vz) { let t = 0; for (let i = 0; i < 70; i++) { const d = .09; t += d; const X = x + vx * t, Z = z + vz * t, Y = y + vy * t - g * t * t / 2; if (Y <= height(X, Z)) { const yy = Y + (vy - g * t) * -d, hh = height(X, Z), k = Math.min(1, Math.max(0, (yy - hh) / Math.max(1e-4, yy - Y))); t -= d * (1 - k); break; } } return [x + vx * t, z + vz * t, t]; }
  const worth = (x, y, z, vx, vy, vz) => { const [X, Z] = flight(x, y, z, vx, vy, vz); return H(X - start.x, Z - start.z); };   // from where you closed your hand
  function run(p, v, a, L, held) {   // the rest of this swing, one candidate every dt
    plan.length = 0; let x = p.x, y = p.y, z = p.z, vx = v.x, vy = v.y, vz = v.z; const h = dt / 4; let out = false; for (let i = 0; i * dt < ahead; i++) {
      plan.push([i * dt, worth(x, y, z, vx, vy, vz), H(vx, vy, vz)]); for (let k = 0; k < 4; k++) { vy -= g * h; x += vx * h; y += vy * h; z += vz * h; let dx = x - a.x, dy = y - a.y, dz = z - a.z; const l = H(dx, dy, dz); if (l > L) { dx /= l; dy /= l; dz /= l; x = a.x + dx * L; y = a.y + dy * L; z = a.z + dz * L; const r = vx * dx + vy * dy + vz * dz; if (r > 0) { const e = vx * vx + vy * vy + vz * vz; vx -= dx * r; vy -= dy * r; vz -= dz * r; const s = Math.sqrt(e / Math.max(1e-6, vx * vx + vy * vy + vz * vz)); if (s < 1.2) { vx *= s; vy *= s; vz *= s; } } }
        const G = height(x, z); if (y > G && vy > 0 && held + i * dt + (k + 1) * h > .2) { const q = H(vx, vy, vz); if (q < (HER.top ?? 0) || vy > q * (HER.steep ?? 2)) { out = true; plan.push([i * dt + (k + 1) * h, worth(x, y, z, vx, vy, vz), q]); break; } } if (y < G) { const e = .3, sx = (height(x + e, z) - G) / e, sz = (height(x, z + e) - G) / e, m = 1 / H(sx, 1, sz), r = (-vx * sx + vy - vz * sz) * m; y = G; if (r < 0) { vx += sx * m * r; vy -= m * r; vz += sz * m * r; } } }   /* it brushes the meadow: she slides, the swing goes on */
      if (out) break; }
  }
  M.step = (S, dT = 1 / 60) => {
    const b = S.body, k = S.her, on = !!(k?.planted && !b.ground); if (!on) { was = false; late = 0; M.best = S.best = null; return M.good = S.good = 0; } if (!was) { was = true; start = { ...b.p }; top = 0; next = 0; }
    if ((next -= dT) <= 0) { next = .1; run(b.p, b.v, k.p, k.L, k.held || 0); } else for (const q of plan) q[0] -= dT;
    const now = worth(b.p.x, b.p.y, b.p.z, b.v.x, b.v.y, b.v.z); let bt = 0, bd = now; for (const [t, d] of plan) if (d > bd) { bd = d; bt = Math.max(0, t); } top = Math.max(top, now); const all = Math.max(top, bd); late = bt < .03 && now < top * .985 ? late + dT : 0; 
    // the window that counts as clean (HER.clean): seconds until it opens and until it shuts, the run-out included
    const lim = all * Math.sqrt(HER.clean || .85), fresh = Math.max(0, .15 - (k.held ?? 1)); const fast = v => v > (HER.brisk || 0), sp0 = H(b.v.x, b.v.y, b.v.z); let from = now >= lim && fast(sp0) ? 0 : null, to = from === null ? null : 0, p = [0, now, sp0]; for (const q of plan) { if (q[0] <= 0) continue; const up = q[1] >= lim && fast(q[2]), was = p[1] >= lim && fast(p[2]), at = p[0] + (q[0] - p[0]) * Math.min(1, Math.max(0, (lim - p[1]) / ((q[1] - p[1]) || 1))); if (up && !was && from === null) from = at; if (up && from !== null) to = q[0]; if (!up && was && from !== null) { to = at; break; } p = q; } if (k.rested === false || k.rested === 0) from = to = null;   /* only what the hand really gets is promised: in full flight, and with a line that was slack before */
    if (from !== null) { from = Math.max(from, fresh); to = Math.max(to, from); }
    M.best = S.best = { t: bt, late, off: bt || late, d: all, now, from, to }; return M.good = S.good = all > .5 ? Math.max(0, now / all) ** 2 : 0;
  }; return M;
}
