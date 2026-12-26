// THE HAND (Juno). Sticks of all who hold -> the foot of the ladder. A broom on the palm: the feet run, the top comes after by its weight. Pure numbers, fixed step.
//   One stick, two instincts, both right: while it stands calm the stick DRIVES (push towards the window; the feet take the little run-up in the other direction by themselves),
//   when it leans the stick RUNS (push where it leans and you are under it again). Who does nothing is a dead weight on the others.
//   Gives back per seat: q.strain 0..1 (how hard it pulls in his hands), q.tug -1..1 (to which side), q.slip 0..1 (his feet slide), q.saves
export const T = { run: 7.5, walk: 2.9, push: [0, 2.4, 5.5, 12, 13], person: 3, friend: 1, calm: .05, wild: .12, reach: 2.8, wrong: .35, know: .6 };
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, H = Math.hypot;
// what feet do that know how: bring the weight of the ladder over the point `to`, four poles at -p
export const solve = (L, to, p, g, run) => { const e = cl(L.x + L.l * L.a[0] - to, -2.4, 2.4), jerk = -(p ** 4 * e + 4 * p ** 3 * (L.vx + L.l * L.w[0]) + 6 * p * p * g * L.a[0] + 4 * p * g * L.w[0]), a = g * L.a[0] - L.l / g * jerk; return cl((L.vx + a * .3) / run, -1, 1); };
export function foot(S, P, dt = P.dt) {
  const L = S.lad, on = S.seats.filter(q => q.hold), n = on.length, max = T.push[n] || 0, riding = S.seats.some(q => q.s >= 0), run = riding ? T.run : T.walk, side = L.a[0] + L.w[0] * .5, lean = Math.abs(side), k = riding ? 1 - sm((lean - T.calm) / (T.wild - T.calm)) : 0; let x = 0, z = 0, W = 0;
  for (const q of on) { const me = q.trait === 'me', w = me ? (!riding && Math.abs(q.px || 0) < .1 ? .01 : T.person) : T.friend; let u = q.px || 0; W += w;   /* ESME: with nobody on it and no wish of mine, the friends carry it where they want */ z += (q.pz || 0) * w; if (!me || !riding || Math.abs(u) < .1) { x += u * w; continue; }
    const drive = u * (1 - T.know) + solve(L, L.x + u * T.reach, .85, P.g, run) * T.know, under = Math.sign(u) === Math.sign(side) ? u : u * T.wrong; x += (drive * k + under * (1 - k)) * w; }
  if (n) { x /= W; z /= W; }
  let ax, az; if (n) { ax = cl((x * run - L.vx) / .16, -max, max); const zt = (Math.abs(z) > .4 ? z * .8 : 0) + cl((.5 - L.z) * .5, -.5, .5); az = cl(riding ? P.g * L.a[1] * 1.6 + L.l * 1.6 * L.w[1] + (zt - L.vz) * .5 : (zt - L.vz) / .2, -max, max); } else { ax = cl(-L.vx / .2, -8, 8); az = cl(-L.vz / .2, -8, 8); }
  L.ax = ax; L.az = az; L.vx += ax * dt; L.vz += az * dt; L.x += L.vx * dt; L.z += L.vz * dt; if (L.x < -17 || L.x > 23) { L.x = cl(L.x, -17, 23); L.vx = 0; } if (L.z < -1.2 || L.z > 5) { L.z = cl(L.z, -1.2, 5); L.vz = 0; }
  const pull = n ? cl(Math.abs(P.g * Math.tan(cl(side, -1.2, 1.2))) / max, 0, 1.4) : 0; for (const q of S.seats) { const h = q.hold && riding; q.strain = (q.strain || 0) + ((h ? Math.min(1, pull) : 0) - (q.strain || 0)) * .2; q.tug = h ? cl(side * 5, -1, 1) : 0; q.slip = h ? cl((pull - .75) * 3, 0, 1) : 0; }
}
