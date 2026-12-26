// HOLD THE LADDER: the rule, without a picture (Esme). Four SEATS with the same input {x, z, hold, act}; fixed step 1/60; seeded; the state is plain numbers.
// x right, z towards us. hold (kept down) at the ladder's foot: you hold it and the stick pulls it. Let go, and you have let go. act (press): climb on, take what is in the window.
export const P = { dt: 1 / 60, L: 14, m: 12, body: 40, loot: 6, g: 9.8, F: 430, hand: 1.7, grip: .3, climb: 2.3, slide: 5, take: 1.1, out: 1.05, hang: .36, walk: 5.2, reach: 1.9, round: 180, wall: -2.6 };
const H = Math.hypot, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function create({ seed = 1, seats = ['me', 'never', 'coin', 'copy'], round = P.round } = {}) {
  const S = { t: 0, left: round, r: (seed * 48271) % 2147483647 || 1, over: false, pot: 0, crashes: 0, lamps: 0, ev: [], blame: -1, blameAt: -99,
    lad: { x: 0, z: 0, a: [0, 0], w: [0, 0], down: 0, load: 0, holders: 0, scare: 0 }, coins: [], windows: [], houses: [], seats: [] };
  const rnd = () => (S.r = S.r * 48271 % 2147483647) / 2147483647, say = (n, d = {}) => S.ev.push({ t: +S.t.toFixed(2), n, ...d });
  let x = -20; for (let i = 0; i < 6; i++) { const w = 6.4 + rnd() * 1.6, fl = i === 2 ? 5 : 3 + Math.floor(rnd() * 3); S.houses.push({ x: x + w / 2, w, h: fl * 3.4 + 1.6, fl, hue: i }); for (let f = 0; f < fl; f++) for (const k of [-1, 1]) S.windows.push({ x: x + w / 2 + k * w * .24, y: 2.3 + f * 3.4, gold: 0, lit: 0, h: i }); x += w + .1; }
  const fill = n => { const free = S.windows.filter(w => !w.gold && !w.lit && w.y > 5 && w.y < P.L + .6 && Math.abs(w.x - S.lad.x) < 9); while (n-- > 0 && free.length) { const w = free.splice(Math.floor(rnd() * free.length), 1)[0]; w.gold = w.y > 12 ? 5 : w.y > 8.5 ? 3 : 1; } };
  S.lad.x = S.houses[2].x; fill(3); { const w = S.windows.find(w => w.h === 2 && w.y > 8.5 && w.y < 11); w.gold = 3; }
  seats.forEach((trait, i) => S.seats.push({ i, trait, x: S.lad.x + Math.sin(i * 1.57 + .7) * 1.1, z: Math.cos(i * 1.57 + .7) * 1.1, y: 0, vx: 0, vy: 0, vz: 0, s: -1, sack: 0, pocket: 0, st: 'walk', tm: 0, hold: false, held: 0, lets: 0, dropped: 0, was: true, yaw: 0, scream: 0, lean: 0, mem: {} }));
  const drop = (x, y, z, vx, vy, vz) => { S.coins.push({ x, y, z, vx, vy, vz, t: 0 }); };
  const top = S.top = q => { const A = H(...S.lad.a) || 1e-6, d = Math.sin(A) / A; return [S.lad.x + S.lad.a[0] * d * q, Math.cos(A) * q, S.lad.z + S.lad.a[1] * d * q]; };
  S.near = q => { let best = null, bd = P.reach; for (const w of S.windows) if (w.gold > 0) { const d = H(w.x - q.x, (w.y - q.y - 1.1) * .8); if (d < bd) { bd = d; best = w; } } return best; };
  S.step = input => {
    const dt = P.dt, L = S.lad; S.t += dt; if (S.over) return S; if ((S.left -= dt) <= 0) { S.over = true; say('end'); return S; }
    const pull = [0, 0], off = [0, 0], share = P.F * P.hand; let n = 0, G = P.m * P.L / 2, I = P.m * P.L ** 2 / 3;
    for (const q of S.seats) if (q.s >= 0) { const m = P.body + q.sack * P.loot; G += m * q.s; I += m * q.s ** 2; } G *= P.g; S.G = G; S.I = I;
    for (const q of S.seats) {
      const I0 = input[q.i] || {}, ix = clamp(I0.x || 0, -1, 1), iz = clamp(I0.z || 0, -1, 1), act = !!I0.act && !q.prev; q.prev = !!I0.act; q.tm += dt; q.hold = false; const near = H(q.x - L.x, q.z - L.z) < 1.9 && L.down <= 0;
      if (q.st === 'walk') {
        if (act && near) { q.st = 'climb'; q.s = .3; q.tm = 0; q.was = false; say('climb', { seat: q.i }); }
        else if (I0.hold && near) {
          q.hold = q.was = true; q.held += dt; n++; const c = P.grip * I * .5, v = [ix * share - c * L.w[0], iz * share - c * L.w[1]], m = H(...v), k = m > share ? share / m : 1; pull[0] += v[0] * k; pull[1] += v[1] * k;
          if (q.slot === undefined) { q.slot = Math.atan2(q.x - L.x, q.z - L.z); for (let tries = 0; tries < 12 && S.seats.some(o => o !== q && o.hold && o.slot !== undefined && Math.cos(o.slot - q.slot) > .3); tries++) q.slot += .55; } const a = q.slot; q.x += (L.x + Math.sin(a) * .95 - q.x) * .2; q.z += (L.z + Math.cos(a) * .95 - q.z) * .2; q.yaw = a + Math.PI; q.vx = q.vz = 0; q.px = ix; q.pz = iz;
        } else {
          if (q.was) { q.was = false; q.slot = undefined; if (S.seats.some(o => o.s > 2)) { q.lets++; S.blame = q.i; S.blameAt = S.t; say('letgo', { seat: q.i }); } }
          const l = H(ix, iz), k = l > 1 ? 1 / l : 1; q.vx += (ix * k * P.walk - q.vx) * .2; q.vz += (iz * k * P.walk - q.vz) * .2; q.x += q.vx * dt; q.z = clamp(q.z + q.vz * dt, P.wall + .5, 7); if (l > .1) q.yaw = Math.atan2(q.vx, q.vz);
        }
      } else if (q.st === 'climb') {
        q.s += (iz < -.3 ? P.climb * (1 - Math.min(.5, q.sack * .035)) : iz > .3 ? -P.slide : 0) * dt; q.s = Math.min(q.s, P.L - .7); const p = top(q.s); q.x = p[0]; q.y = p[1]; q.z = p[2]; off[0] += ix * (P.body + q.sack * P.loot) * P.g * .55; q.lean = ix;
        const w = S.near(q), mass = (P.body + q.sack * P.loot) * P.g; if (!q.took && w && act) { q.took = P.take; q.win = w; say('reach', { seat: q.i }); } off[0] += mass * P.hang * Math.sin(S.t * .37 + q.i); off[1] += mass * P.hang * .4 * Math.cos(S.t * .29);
        if (q.took > 0) { q.s = q.s0 ?? (q.s0 = q.s); off[0] += mass * P.out * Math.sign(q.win.x - L.x || 1) * .8; q.lean = Math.sign(q.win.x - q.x) * 1.5; if (H(q.win.x - q.x, (q.win.y - q.y - 1.1) * .8) > P.reach + .9) { q.took = 0; q.s0 = undefined; say('missed', { seat: q.i }); } else if ((q.took -= dt) <= 0) { const w = q.win; q.took = 0; q.s0 = undefined; if (w.gold) { q.sack += w.gold; say('grab', { seat: q.i, v: w.gold }); w.gold = 0; q.tm = 0; drop(q.x, q.y, .4, (rnd() - .5) * 5, 2, 3 + rnd() * 3); } } }
        if (q.sack && rnd() < dt * (.12 + Math.min(.4, H(...L.w) * 1.6))) { drop(q.x, q.y, .3, (rnd() - .5) * 5, 1, 2 + rnd() * 3); if (rnd() < .4) q.sack--; }
        if (q.s < 0) { q.st = 'walk'; q.s = -1; q.y = 0; q.z = L.z + 1; if (q.sack) { S.pot += q.sack; say('home', { seat: q.i, v: q.sack }); q.sack = 0; fill(1); } }
      } else if (q.st === 'fly') { q.vy -= P.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y <= 0) { q.y = 0; if (Math.abs(q.vy) > 3) { say('bounce', { seat: q.i }); q.vy *= -.35; q.vx *= .6; q.vz *= .6; } else { q.st = 'dizzy'; q.tm = 0; q.vx = q.vz = q.vy = 0; say('land', { seat: q.i }); } } }
      else if (q.st === 'dizzy' && q.tm > 1.8) { q.st = 'walk'; q.tm = 0; q.s = -1; }
      if (q.st === 'walk' && !q.hold) for (const c of S.coins) if (!c.gone && c.y < .6 && c.t > .3 && H(c.x - q.x, c.z - q.z) < .8) { c.gone = true; q.pocket++; say('pick', { seat: q.i }); }
      q.x = clamp(q.x, -20, 26);
    }
    S.coins = S.coins.filter(c => !c.gone && c.t < 14); for (const c of S.coins) { c.t += dt; if (c.y > .15 || c.vy > .5) { c.vy -= P.g * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (c.z < P.wall + .3) { c.z = P.wall + .3; c.vz *= -.4; } if (c.y < .15) { c.y = .15; if (c.vy < -2) { say('ping', { x: c.x, z: c.z, v: -c.vy }); c.vy *= -.45; c.vx *= .6; c.vz *= .6; } else c.vy = 0; } } }
    // ---- the ladder: an upside-down pendulum. Nothing here is told to fall.
    const riders = S.seats.filter(q => q.s >= 0); L.holders = n; if (L.down > 0) { L.down -= dt; if (L.down <= 0) { L.a = [0, 0]; L.w = [0, 0]; say('up'); } return S; }
    if (!riders.length) { for (const j of [0, 1]) { L.w[j] *= .9; L.a[j] *= .97; } L.x = clamp(L.x + pull[0] / share * 1.1 * dt, -17, 23); L.z = clamp(L.z + pull[1] / share * .8 * dt, -.6, 2); L.load = 0; return S; }   // nobody on it: the hands carry it upright, and walk
    const noise = riders.reduce((v, q) => v + (Math.abs((input[q.i] || {}).z || 0) > .3 ? 26 : 7) * q.s, 0); for (const j of [0, 1]) { const tq = G * Math.sin(L.a[j]) + (j ? 0 : off[0]) + pull[j] + noise * Math.sin(S.t * (j ? 2.7 : 2.1) + j) * (.5 + rnd()); L.w[j] += tq / I * dt; L.w[j] *= 1 - .06 * dt; L.a[j] += L.w[j] * dt; }
    if (L.a[1] < -.17) { L.a[1] = -.17; if (L.w[1] < 0) { if (L.w[1] < -.12) say('knock', { v: -L.w[1] }); L.w[1] *= -.25; } }   // the wall is behind it
    L.load = n ? H(...pull) / (n * share) : 1; const A = H(...L.a); if (A > .15 && !L.scare) { L.scare = S.t; say('leans', { n }); } if (L.scare && A < .06) { if (S.t - L.scare > .6) say('saved', { s: +(S.t - L.scare).toFixed(1) }); L.scare = 0; } for (const q of riders) q.scream = A > .3 ? q.scream + dt : 0;
    if (A > 1.42) crash(riders);
    return S;
  };
  function crash(riders) {
    const L = S.lad, d = Math.sign(L.a[0]) || 1, tip = top(P.L); S.crashes++; L.down = 2.8;
    for (const q of riders) { q.st = 'fly'; q.took = 0; q.s0 = undefined; q.vx = clamp(L.w[0] * q.s * .45, -9, 9); q.vz = clamp(L.w[1] * q.s * .35, -3, 5) + .6; q.vy = 4.5; q.y = Math.max(q.y, .3); q.s = -1; q.scream = 0; q.dropped += q.sack; for (let k = 0; k < Math.min(14, q.sack * 2); k++) drop(q.x, q.y + .8, Math.max(q.z, .2), q.vx * .6 + (rnd() - .5) * 7, 3 + rnd() * 5, 1 + rnd() * 4); q.sack = 0; }
    const w = S.windows.filter(w => !w.lit).sort((a, b) => H(a.x - tip[0], a.y - 3) - H(b.x - tip[0], b.y - 3))[0]; if (w) { w.lit = 1; w.gold = 0; S.lamps++; }
    say('crash', { blame: S.t - S.blameAt < 6 ? S.blame : -1, side: d, riders: riders.map(q => q.i) }); L.scare = 0; fill(1);
  }
  return S;
}
