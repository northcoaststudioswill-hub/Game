// HOLD THE LADDER: the rule, without a picture (Esme). Four SEATS with the same input {x, z, hold, act}; fixed step 1/60; seeded; the state is plain numbers.
// x right, z towards us. hold (kept down) at the ladder's foot: you hold it and the stick pulls it. Let go, and you have let go. act (press): climb on, take what is in the window.
import { createFly } from './fly.js';
import { foot, T } from './hand/hold.js';
import { lostNow } from './sound/ear.js';
export const P = { dt: 1 / 60, L: 14, m: 12, body: 40, loot: 9, g: 9.8, climb: 2.3, slide: 5, take: .75, gold: .14, high: .15, out: 1.35, hang: .6, walk: 5.2, reach: 1.9, shake: 26, round: 180, wall: -2.6 };
const PLACE = [[-1.1, .1], [1.1, .1], [.4, .95], [-.5, -.75]];   // where the hands go: left, right, and one in front between them: three faces side by side (GIL)
const H = Math.hypot, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function create({ seed = 1, seats = ['me', 'never', 'coin', 'copy'], round = P.round, night = 1 } = {}) {
  const S = { t: 0, left: round, r: (seed * 48271) % 2147483647 || 1, over: false, pot: 0, night, goal: 14 + 6 * Math.min(night, 9), crashes: 0, lamps: 0, ev: [], blame: -1, blameAt: -99,
    lad: { x: 0, z: 0, vx: 0, vz: 0, ax: 0, l: 9, M: 100, a: [0, 0], w: [0, 0], down: 0, load: 0, holders: 0, scare: 0 }, coins: [], windows: [], houses: [], seats: [] };
  const rnd = () => (S.r = S.r * 48271 % 2147483647) / 2147483647, say = (n, d = {}) => S.ev.push({ t: +S.t.toFixed(2), n, ...d });
  let x = -20; for (let i = 0; i < 6; i++) { const w = 6.4 + rnd() * 1.6, fl = i === 2 ? 5 : 3 + Math.floor(rnd() * 3); S.houses.push({ x: x + w / 2, w, h: fl * 3.4 + 1.6, fl, hue: i }); for (let f = 0; f < fl; f++) for (const k of [-1, 1]) S.windows.push({ x: x + w / 2 + k * w * .24, y: 2.3 + f * 3.4, gold: 0, lit: 0, h: i }); x += w + .1; }
  const fill = n => { const free = S.windows.filter(w => !w.gold && !w.lit && w.y > 8.5 && w.y < P.L + 1 && Math.abs(w.x - S.lad.x) < 12); while (n-- > 0 && free.length) { const w = free.splice(Math.floor(rnd() * free.length), 1)[0]; w.gold = w.y > 12 ? 6 : 3; } };
  S.lad.x = S.houses[2].x; fill(3); { const w = S.windows.find(w => w.h === 2 && w.y > 8.5 && w.y < 11); w.gold = 3; }
  seats.forEach((trait, i) => S.seats.push({ i, trait, x: S.lad.x + Math.sin(i * 1.57 + .7) * 1.1, z: Math.cos(i * 1.57 + .7) * 1.1, y: 0, vx: 0, vy: 0, vz: 0, s: -1, sack: 0, pocket: 0, st: 'walk', tm: 0, hold: false, held: 0, lets: 0, dropped: 0, was: true, yaw: 0, scream: 0, lean: 0, mem: {} }));
  const drop = (x, y, z, vx, vy, vz) => { S.coins.push({ x, y, z, vx, vy, vz, t: 0 }); };
  const top = S.top = q => { const A = H(...S.lad.a) || 1e-6, d = Math.sin(A) / A; return [S.lad.x + S.lad.a[0] * d * q, Math.cos(A) * q, S.lad.z + S.lad.a[1] * d * q]; };
  S.near = q => { let best = null, bd = P.reach; for (const w of S.windows) if (w.gold > 0) { const d = H(w.x - q.x, (w.y - q.y - 1.1) * .8); if (d < bd) { bd = d; best = w; } } return best; };
  const fly = createFly(S, { rnd, say, drop, top });
  S.step = input => {
    const dt = P.dt, L = S.lad; S.t += dt; if (S.over) return S; if ((S.left -= dt) <= 0) { // dawn. Sack full: everybody gets away, and the fullest pocket has won. Not full: somebody has to go to jail for it, and that is the fullest pocket
      S.over = true; const rich = [...S.seats].sort((a, b) => b.pocket - a.pocket || a.held - b.held)[0].i; S.full = S.pot >= S.goal; S.win = S.full ? rich : -1; S.jail = S.full ? -1 : rich; say('end', { full: S.full, win: S.win, jail: S.jail, pot: S.pot, goal: S.goal }); return S; }
    { const g = S.seats.reduce((v, q) => q.s >= 0 ? v + q.sack : v, 0); S.gust = 1 + P.gold * g + (S.crashes ? clamp((S.t - S.calm - 25) / 40, 0, .5) : clamp((S.t - 8) / 9, 0, 2.2)); } const off = [0, 0]; let n = 0,   // the longer it goes well, the more the night pulls at it
      G = P.m * P.L / 2, I = P.m * P.L ** 2 / 3;
    for (const q of S.seats) if (q.s >= 0) { const m = P.body + q.sack * P.loot; G += m * q.s; I += m * q.s ** 2; } if (L.lost) { G = Math.max(G, L.hang || 0); I = Math.max(I, G * 9); } L.hang = L.lost ? (L.hang || G) : G; L.M = G; L.l = I / G; G *= P.g; S.G = G; S.I = I;
    for (const q of S.seats) {
      const I0 = input[q.i] || {}, ix = clamp(I0.x || 0, -1, 1), iz = clamp(I0.z || 0, -1, 1), act = !!I0.act && !q.prev; q.prev = !!I0.act; q.tm += dt; q.hold = false; const near = H(q.x - L.x, q.z - L.z) < 1.9 && L.down <= 0;
      if (q.st === 'walk') {
        if (act && near && !S.seats.some(o => o.s >= 0 && o.s < 2)) { q.st = 'climb'; q.s = .3; q.tm = 0; q.was = false; say('climb', { seat: q.i }); }
        else if (I0.hold && near) {
          q.hold = q.was = true; q.held += dt; n++; 
          if (q.slot === undefined) { let bd = 9; PLACE.forEach((p, k) => { if (S.seats.some(o => o !== q && o.hold && o.slot === k)) return; const d = H(L.x + p[0] - q.x, L.z + p[1] - q.z); if (d < bd) { bd = d; q.slot = k; } }); q.slot ??= 3; } const a = Math.atan2(...PLACE[q.slot]); q.x += (L.x + PLACE[q.slot][0] - q.x) * .35; q.z += (L.z + PLACE[q.slot][1] - q.z) * .35; q.yaw = a + Math.PI; q.vx = q.vz = 0; q.px = ix; q.pz = iz;
        } else {
          if (q.was) { q.was = false; q.slot = undefined; if (S.seats.some(o => o.s > 2)) { q.lets++; S.blame = q.i; S.blameAt = S.t; say('letgo', { seat: q.i }); } }
          const l = H(ix, iz), k = l > 1 ? 1 / l : 1; q.vx += (ix * k * P.walk - q.vx) * .2; q.vz += (iz * k * P.walk - q.vz) * .2; q.x += q.vx * dt; q.z = clamp(q.z + q.vz * dt, P.wall + .5, 7); if (l > .1) q.yaw = Math.atan2(q.vx, q.vz);
        }
      } else if (q.st === 'climb') { const lean = H(...L.a); q.want = ix; if (lean > .4 && act) { fly.leave(q, 'leap'); continue; }
        q.s += (iz < -.3 ? P.climb * (1 - Math.min(.5, q.sack * .035)) : iz > .3 ? -(lean > .22 ? .5 : P.slide) : lean > .5 ? 1.4 : 0) * dt * (lean > .5 && iz < 0 ? 1.8 : 1); for (const o of S.seats) if (o !== q && o.s > q.s - .01 && o.s - q.s < 1.9) q.s = Math.max(.05, Math.min(q.s, o.s - 1.9)); q.s = Math.min(q.s, P.L - .7); const p = top(q.s); q.x = p[0]; q.y = p[1]; q.z = p[2]; off[0] += ix * (P.body + q.sack * P.loot) * P.g * .55; q.lean = ix;
        const w = S.near(q), mass = (P.body + q.sack * P.loot) * P.g * S.gust * (.15 + q.s * P.high); if (act && !w && !q.took && S.t - (q.shoutAt || -9) > .6) { q.shoutAt = S.t; say('shout', { seat: q.i, lean: +lean.toFixed(2) }); } if (!q.took && w && act) { q.took = P.take; q.win = w; say('reach', { seat: q.i }); } off[0] += mass * P.hang * Math.sin(S.t * .37 + q.i); off[1] += mass * P.hang * .4 * Math.cos(S.t * .29);
        if (q.took > 0) { q.s = q.s0 ?? (q.s0 = q.s); off[0] += mass * P.out * Math.sign(q.win.x - L.x || 1) * .8; q.lean = Math.sign(q.win.x - q.x) * 1.5; if (H(q.win.x - q.x, (q.win.y - q.y - 1.1) * .8) > P.reach + 1.7) { q.took = 0; q.s0 = undefined; say('missed', { seat: q.i }); } else if ((q.took -= dt) <= 0) { const w = q.win; q.took = 0; q.s0 = undefined; if (w.gold) { q.sack += w.gold; say('grab', { seat: q.i, v: w.gold }); w.gold = 0; q.tm = 0; drop(q.x, q.y, .4, (rnd() - .5) * 5, 2, 3 + rnd() * 3); } } }
        if (q.sack && rnd() < dt * S.gust * (.12 + Math.min(.4, H(...L.w) * 1.6))) { drop(q.x, q.y, .3, (rnd() - .5) * 5, 1, 2 + rnd() * 3); if (rnd() < .4) q.sack--; }
        if (q.s < 0) { q.st = 'walk'; q.s = -1; q.y = 0; q.z = L.z + 1; if (q.sack) { S.pot += q.sack; say('home', { seat: q.i, v: q.sack }); if (S.pot >= S.goal && !S.fullAt) { S.fullAt = S.t; say('full'); } q.sack = 0; fill(2); } }
      } else if (q.st === 'fly') fly.step(q, dt); else if (q.st === 'dizzy' && q.tm > (q.dz ?? 1.5)) { q.st = 'walk'; q.tm = 0; q.s = -1; q.was = false; }
      if (q.st === 'walk' && !q.hold) for (const c of S.coins) if (!c.gone && c.y < .6 && c.t > .3 && H(c.x - q.x, c.z - q.z) < .8) { c.gone = true; q.pocket++; say('pick', { seat: q.i }); }
      q.x = clamp(q.x, -36, 42);
    }
    // nobody stands inside anybody
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < S.seats.length; j++) { const a = S.seats[i], b = S.seats[j]; if (a.st !== 'walk' || b.st !== 'walk') continue; const dx = b.x - a.x, dz = b.z - a.z, d = H(dx, dz) || .01, o = .85 - d; if (o > 0) { const ka = a.hold ? 0 : b.hold ? 1 : .5, kb = b.hold ? 0 : a.hold ? 1 : .5, ux = d > .02 ? dx / d : Math.cos(i * 2.1 + j), uz = d > .02 ? dz / d : Math.sin(i * 2.1 + j); a.x -= ux * o * ka; a.z -= uz * o * ka; b.x += ux * o * kb; b.z += uz * o * kb; } }
    // whoever is knocked over loses a third of what is in his trousers: it rolls away, and the others see it
    for (const q of S.seats) { const fell = q.st === 'fly' || q.st === 'dizzy'; if (fell && !q.fell && q.pocket > 1) { const k = Math.min(6, Math.ceil(q.pocket / 3)); q.pocket -= k; for (let i = 0; i < k; i++) drop(q.x, Math.max(1, q.y + .6), Math.max(q.z, -1), (rnd() - .5) * 7, 3 + rnd() * 3, rnd() * 4); say('spill', { seat: q.i, v: k }); } q.fell = fell; }
    fly.sacks(dt); S.coins = S.coins.filter(c => !c.gone && c.t < 14); for (const c of S.coins) { c.t += dt; if (c.y > .15 || c.vy > .5) { c.vy -= P.g * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (c.z < P.wall + .3) { c.z = P.wall + .3; c.vz *= -.4; } if (c.z > 5.2) { c.z = 5.2; c.vz *= -.4; } c.x = clamp(c.x, -34, 40); if (c.y < .15) { c.y = .15; if (c.vy < -2) { say('ping', { x: c.x, z: c.z, v: -c.vy }); c.vy *= -.45; c.vx *= .6; c.vz *= .6; } else c.vy = 0; } } }
    // ---- the ladder: an upside-down pendulum. Nothing here is told to fall.
    const riders = S.seats.filter(q => q.s >= 0); L.holders = n; if (L.down > 0) { L.down -= dt; if (L.down <= 0) { L.a = [0, 0]; L.w = [0, 0]; L.vx = L.vz = 0; L.z = .5; say('up'); } return S; }
    if (S.street?.cop?.hold) n++;   // NIA: the policeman puts down his lantern and holds with them
    // four people standing about is nothing to look at: if nobody is up there and nothing glitters above the ladder, somebody inside lights his silver
    S.dull = riders.length || S.windows.some(w => w.gold && Math.abs(w.x - L.x) < 3.4) ? 0 : (S.dull || 0) + dt; if (S.dull > .6) { S.dull = 0; const w = S.windows.filter(w => !w.lit && w.y > 5 && w.y < P.L + 1).sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x) - (a.y - b.y) * .15)[0]; if (w && Math.abs(w.x - L.x) < 6) { w.gold = w.y > 12 ? 6 : 3; say('glint', { x: w.x, y: w.y }); } }
    // whoever holds RUNS: the sticks move the foot, the top comes after by its weight alone. More hands, more push
    foot(S, P, dt);
    if (!riders.length && L.lost && H(...L.a) < .5) L.lost = 0;
    if (!riders.length && !L.lost) { for (const j of [0, 1]) { L.w[j] = L.w[j] * .92 - L.a[j] * .1; L.a[j] = L.a[j] * .97 + L.w[j] * dt; } L.load = 0; L.scare = 0; return S; }   // nobody on it: it is only a ladder
    const noise = riders.reduce((v, q) => v + (Math.abs((input[q.i] || {}).z || 0) > .3 ? P.shake : P.shake * .3) * q.s, 0); for (const j of [0, 1]) { const tq = G * Math.sin(L.a[j]) + off[j] - L.M * (j ? L.az : L.ax) * Math.cos(L.a[j]) + noise * Math.sin(S.t * (j ? 2.7 : 2.1) + j) * (.5 + rnd()); L.w[j] += tq / I * dt; L.w[j] *= 1 - .05 * dt; L.a[j] += L.w[j] * dt; }
    { const lo = Math.asin(clamp((P.wall + .1 - L.z) / P.L, -1, 0)); if (L.a[1] < lo) { L.a[1] = lo; if (L.w[1] < 0) { if (L.w[1] < -.12) say('knock', { v: -L.w[1] }); L.w[1] *= -.25; } } }   // the wall is behind it
    for (const q of S.seats) if (q.hold) { const d = Math.sign(L.a[0]), k = Math.abs(L.a[0]) > .07 ? 1 - Math.max(0, (q.px || 0) * d) : .3; q.bad = (q.bad ?? .3) + (k - (q.bad ?? .3)) * dt * 1.2; }
    L.load = Math.min(1, Math.abs(P.g * Math.tan(L.a[0])) / (T.push[n] || .1)); const A = H(...L.a); if (A > .15 && !L.scare) { L.scare = S.t; say('leans', { hands: n }); } if (L.scare && A < .06) { if (S.t - L.scare > .6) say('saved', { s: +(S.t - L.scare).toFixed(1) }); L.scare = 0; } for (const q of riders) q.scream = A > .3 ? q.scream + dt : 0;
    // the instant from which nobody can save it any more: it has a name on it
    if (!L.lost) { L.sure = A > .16 && riders.some(q => q.s > 2.5) && L.w[0] * L.a[0] > 0 && (lostNow(L, G, I, n) || P.g * Math.tan(Math.abs(L.a[0])) > (T.push[n] || 0) * 1.3) ? (L.sure || 0) + dt : 0; if (L.sure > .18) { L.lost = S.t; L.sure = 0; const b = named(n); say('fall', { ...b, hands: n }); L.who = b.seat; } }
    else if (A < .1) { L.lost = 0; say('saved', { s: 9, miracle: 1 }); }
    if (A > 1.12) for (const q of riders) fly.leave(q, 'flung'); if (A > 1.5) crash();
    return S;
  };
  // a falling ladder always has a name on it: who let go; if nobody did, whoever stood there and pulled nowhere or the wrong way; if all pulled well, the one up there who had to have one more
  function named(n) { if (S.t - S.blameAt < 6 && S.blame >= 0) return { seat: S.blame, why: 'letgo' }; const c = S.seats.filter(q => q.s >= 0).sort((a, b) => b.sack - a.sack)[0], h = S.seats.filter(q => q.hold).sort((a, b) => (b.bad || 0) - (a.bad || 0))[0]; if (c && (c.sack >= 3 || c.took > 0 || c.tm < 1.5 && c.sack)) return { seat: c.i, why: 'greed' }; if (h) return { seat: h.i, why: 'slept' }; return { seat: c ? c.i : 0, why: 'greed' }; }
  function crash() {
    const L = S.lad, d = Math.sign(L.a[0]) || 1, tip = top(P.L); S.crashes++; S.calm = S.t; L.down = 2.8; L.lost = 0; L.scare = 0; L.vx = L.vz = 0; fly.sweep(); const w = S.windows.filter(w => !w.lit).sort((a, b) => H(a.x - tip[0], a.y - 3) - H(b.x - tip[0], b.y - 3))[0]; if (w) { w.lit = 1; w.gold = 0; S.lamps++; }
    say('crash', { blame: L.who ?? -1, side: d, riders: S.seats.filter(q => q.st === 'fly' || q.st === 'dizzy').map(q => q.i) }); fill(1);
  }
  return S;
}
