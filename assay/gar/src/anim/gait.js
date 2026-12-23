// The walk of people who are not fighting. The fighters' stance shuffles on stepping feet below a run, which at a walking pace
// read as something not human. This is a plain walk: heel down ahead, the foot still on the floor while the body passes over it,
// toe off behind; the pelvis turns with the leading leg, the shoulders against it, the arms with the opposite leg; the body
// rides highest over the standing foot. (OURS)
//   A hand that hangs swings; a hand held up (a lamp, a cloth, a clasp at the waist) only rides along, and so does one that `still`
// names (a halberd's). How a person carries their back and head is their own, and they keep most of it.
const own = (v, k, m) => Math.max(-m, Math.min(m, (v || 0) * k));
const stride = (sp) => Math.min(0.78, 0.57 * Math.sqrt(Math.max(0.05, sp)));   // a step: 62 cm at a walk, 40 at a stroll
export const walking = (still = {}) => ({
  stride,
  cycle(sp) { return 2 * stride(sp); },
  pose(def, ph, sp, guard) {
    const st = stride(sp), k = Math.min(1, st / 0.62), c = Math.cos(ph * Math.PI * 2);
    const foot = (p0, side) => {
      const u = ((p0 % 1) + 1) % 1; let z, lift = 0, pitch = 0, toe = 0;
      if (u < 0.5) { const q = u / 0.5; z = st / 2 - st * q; if (q < 0.14) pitch = -(1 - q / 0.14) * 9 * k; if (q > 0.72) toe = (q - 0.72) / 0.28 * 20 * k; }
      else { const q = (u - 0.5) / 0.5, e = q * q * (3 - 2 * q); z = -st / 2 + st * e; lift = Math.sin(Math.PI * q) * (0.043 + 0.009 * k); pitch = (q < 0.5 ? 10 : -9) * Math.sin(Math.PI * q) * k; }
      return { p: [side * 0.095, 0.086 + lift, z + 0.015], yaw: side * 5, pitch, toe };
    };
    const arm = (g, sg, side) => { if (!g?.p) return g; const w = still[side] ? 0 : Math.max(0.12, Math.min(1, (-0.3 - g.p[1]) / 0.18)); return { ...g, p: [g.p[0], g.p[1] + Math.abs(c) * 0.018 * k * w, g.p[2] + sg * c * 0.13 * k * w] }; };
    const S = guard.spine || [], N = guard.neck || [], H = guard.head || [];
    return { ...guard,
      hips: [-Math.sin(ph * Math.PI * 2) * 0.012 * k, -0.012 - Math.cos(ph * Math.PI * 4) * 0.011 * k, 0], hipRot: [0, c * 4 * k, 0],
      spine: [2.5 + own(S[0], 0.7, 9), -c * 6 * k, own(S[2], 0.6, 4)], neck: [own(N[0], 0.8, 10), c * 2 * k, 0], head: [own(H[0], 0.8, 10), c * 1.5 * k, own(H[2], 0.8, 5)],
      fR: foot(ph, -1), fL: foot(ph + 0.5, 1), R: arm(guard.R, -1, 'R'), L: arm(guard.L, 1, 'L') };
  },
});
export const WALKING = walking();
