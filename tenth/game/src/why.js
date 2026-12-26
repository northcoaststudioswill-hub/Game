// WHY HE FELL (Gil). The body says it, in three directions, without a word and without a colour:
//   'early'   the foot stabbed into empty air before the ground was there. The leg stays stiff and spent, and he goes FORWARD over it.
//   'late'    nobody caught him. The knees give, he goes straight DOWN and slides on them.
//   'ground'  the mountain came up, no foot would have helped (counted: almost only when he falls like a stone onto rising ground). He sees it, throws both feet out and leans away, and it flings him BACK.
// The same three small on every leap that costs nothing much (kick, trail, sink, trip): so they are learnt long before one of them hurts.
// Reads the foot's numbers only and never touches them. runner.js puts the pose on.
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = k => { k = cl(k); return k * k * (3 - 2 * k); };
// would even a clean foot be floored there? The law of foot.js, read ahead: into the ground faster than the best foot can take, or a wall
export function wall(F, L) { const P = F.P; if (!L || F.speed < 6) return false; if (L.slope > 1.05 && F.speed > 12 || F.stone && L.slope > P.floor) return true; const n = F.normal(L.x, L.z); return L.slope > -.2 && -(F.vx * n[0] + (F.vy - P.g * L.t) * n[1] + F.vz * n[2]) > P.fall * (P.save ? 1 + P.save : 1.5); }
// a rise that eats his speed: metres a second it will take, 0 .. 1 from three to nine
const eats = (F, L) => L.slope > 0 ? cl((L.slope * Math.max(0, F.P.g * L.t - F.vy) * F.P.bite - 3) / 6) : 0;
export default function create(G) {
  const W = { why: '', stiff: 0, kick: 0, trail: 0, sink: 0, trip: 0, brace: 0, spent: false }, E = G.events; let told = 0, owes = 0, sawWall = false, rise = 0;
  const late = () => { W.trail = 1; };
  E.on('late', late);
  E.on('miss', () => { W.trip = cl(G.run.speed / 10, .5, 1); });
  E.on('push', () => { W.sink = 0; });
  E.on('fall', e => { const P = G.run.P; W.why = G.run.why = e.slope > 1.05 || sawWall || e.into > P.fall * (P.save ? 1 + P.save : 1.5) ? 'ground' : W.spent ? 'early' : 'late'; W.spent = sawWall = false; W.trip = W.sink = W.trail = 0; });
  E.on('step', () => { W.spent = false; sawWall = false; });
  // once a picture, after the foot: S = F.look(), t = seconds since the last picture
  W.frame = (t, F, S) => {
    // a press that can no longer meet the ground: nearer to the touch behind him it was late, else early
    if (F.told && !told && !F.stone && F.down <= 0) { const m = F.P.best + .7 * (F.P.early - F.P.best); if (S.t > m) { if (F.since < .25 && S.t > F.since) late(); else W.kick = 1; W.spent = true; } } told = F.told;
    // the ground came and no foot: at speed the knees say so
    if (owes && !F.owes && F.push === 0 && F.down <= 0 && F.air > 0) W.sink = cl((F.speed - 7) / 7); owes = F.owes; if (F.hard) W.sink = Math.max(W.sink, cl(F.since / .1));      // hard ground, and the foot may still come: the knees are already giving
    const e = k => 1 - Math.exp(-k * t); if (F.air > .15 && S.t < .6 && F.down <= 0 && wall(F, S)) sawWall = true; rise = F.air > .15 && F.down <= 0 ? eats(F, S) : 0;
    W.stiff += ((W.spent && !W.trail && F.down <= 0 ? 1 : 0) - W.stiff) * e(W.spent ? 30 : 12); W.brace += ((F.down <= 0 ? Math.max(sawWall ? 1 : 0, rise * .7) * ss((.6 - S.t) / .3) : 0) - W.brace) * e(16);
    W.kick = Math.max(0, W.kick - t / .22); W.trail = Math.max(0, W.trail - t / .42); W.sink = Math.max(0, W.sink - t / .38); W.trip = Math.max(0, W.trip - t / .5); if (F.down <= 0 && F.air > .3) W.why = ''; return W; };
  // the fall itself. d = 0 at the blow, 1 when he runs again. Answers hip height, lean (minus = forward), metres he is flung back, feet and hands in the figure's own space (forward is -z)
  const O = { hy: 0, tip: 0, back: 0, foot: [[0, 0, 0], [0, 0, 0]], torch: [0, 0, 0], free: [0, 0, 0] }, m = (a, b, k) => a + (b - a) * k, put = (o, x, y, z) => { o[0] = x; o[1] = y; o[2] = z; };
  W.fall = (d, lead) => { const up = ss((d - .62) / .38); O.back = 0;
    if (W.why === 'ground') { const f = ss(d / .30); O.hy = m(.93 + Math.sin(cl(d / .30) * Math.PI) * .30, .27, f); O.tip = 1.42 * f; O.back = 1.15 * ss(d / .34); for (const i of [0, 1]) { const s = i ? 1 : -1; put(O.foot[i], s * .24, m(.45, O.hy + .52, f) - .30 * ss((d - .36) / .2), m(-.80, -.62, f)); } put(O.torch, .62, O.hy + .42, .10); put(O.free, -.72, O.hy + .30, .15); }
    else if (W.why === 'early') { const r = ss((d - .06) / .54); O.hy = d < .16 ? m(.95, 1.0, ss(d / .16)) : m(1.0, .36, ss((d - .16) / .16)); O.tip = -.45 - 5.98 * r; const c = Math.cos(O.tip), q = Math.sin(O.tip); for (const i of [0, 1]) { const s = i ? 1 : -1, y = -.62 + .16 * i, z = -.28, k = i === lead ? 0 : 1 - ss((d - .14) / .10); put(O.foot[i], s * .14, Math.max(.06, O.hy + y * c - z * q) * (1 - k) + .06 * k, (y * q + z * c) * (1 - k) + m(-.38, .30, ss(d / .2)) * k); } put(O.torch, .20, O.hy + .22, -.42); put(O.free, -.42, m(1.5, O.hy + .1, ss(d / .3)), -.40); }
    else { const f = ss(d / .20); O.hy = m(.66, .40, f); O.tip = -.30 - .34 * f; for (const i of [0, 1]) put(O.foot[i], (i ? 1 : -1) * .16, .08, .52 * f); put(O.torch, .34, m(1.5, .74, f), -.44); put(O.free, -.34, m(1.0, .14, f), m(-.1, -.62, f)); }
    // and up again, all three the same way
    if (up > 0) { const t0 = W.why === 'early' ? -6.33 : -.05; O.hy = m(O.hy, .92, up); O.tip = m(O.tip, t0, up); O.back *= 1 - up; for (const i of [0, 1]) { const s = i ? 1 : -1, o = O.foot[i]; o[0] = m(o[0], s * .13, up); o[1] = m(o[1], .06, up); o[2] = m(o[2], s * -.12, up); } }
    return O; };
  return W;
}
