// WHAT FALLS (Hana). Climber, sack, coins, and friends who stand where the ladder comes down. Plain numbers, fixed step, no picture; seeded through rnd.
//   leave(q, 'flung' | 'leap')   he leaves the ladder with the speed it has where he stands. Out there he always meets something: S.hits [{kind, x, y, z, w}], never the same kind twice running
//   step(q, dt)   q.st 'fly' until he is 'dizzy'. q.fly {kind, ph 'air' 'in' 'slide', t, how}, q.spin (rad), q.look (what one sees on him afterwards), q.sq (squashed 0..1)
//   sacks(dt)     S.sacks: a sack that was lost is a body of its own; it comes down last, and usually on somebody
//   sweep(tip)    the ladder lies: whoever stands under it is flat
//   events: leave {seat, how, what}  hit {seat, what, x, y, z, v}  out {seat, what}  land {seat, what, x}  sack {x, z, seat (on whose head, or -1)}  flat {seat}
const H = Math.hypot, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), G = 9.8;
export const F = { kind: 0,
  soft: { line: 1, awning: 1, butt: 1, hay: 1, sty: 1 },            // landed well here, one keeps the sack
  dizzy: { street: 1.5, police: 1.1, window: 1.2, chimney: 1, lamp: 1.2, line: .5, awning: .6, butt: .8, hay: .5, sty: .7, flat: 1.1, kick: .3 },
  look: { chimney: 'soot', butt: 'wet', line: 'drawers', sty: 'mud' }, lasts: 9 };
// all of it stands along the wall, the lane in front belongs to the feet of those who hold. From the houses: One thing worth hitting every few metres, high and low
export function hitsOf(S, rnd) {
  const l = []; S.houses.forEach((h, i) => { const e = i % 2 ? 1 : -1; l.push({ kind: 'chimney', x: h.x + e * h.w * .28, y: h.h + 3.3, z: -4.4, w: 1 }); l.push({ kind: 'awning', x: h.x - e * h.w * .2, y: 2.7, z: -1.7, w: 2.6 }); if (i % 2 === 0) l.push({ kind: 'line', x: h.x + h.w / 2, y: 5.2, z: -1.5, w: 4 }); l.push({ kind: 'lamp', x: h.x + e * 2.9, y: 3.4, z: -2, w: .6 }); l.push({ kind: ['butt', 'hay', 'sty'][i % 3], x: h.x + e * .9, y: .9, z: -1.75, w: 1.6 }); });
  // the ladder may stand at the very end of the street: it goes on out there, too
  { const xs = S.houses.map(h => [h.x - h.w / 2, h.x + h.w / 2]).flat(), a = Math.min(...xs), b = Math.max(...xs), out = ['hay', 'awning', 'lamp', 'line', 'butt', 'awning', 'sty']; out.forEach((kind, i) => { for (const [x0, e] of [[a, -1], [b, 1]]) l.push({ kind, x: x0 + e * (1.8 + i * 2.1), y: { awning: 2.7, lamp: 3.4, line: 5.2 }[kind] ?? .9, z: { awning: -1.7, lamp: -2, line: -1.5 }[kind] ?? -1.75, w: 1.6 }); }); }
  for (const w of S.windows) l.push({ kind: 'window', x: w.x, y: w.y, z: -2.6, w: 1.2, win: w }); return l;
}
export function createFly(S, { rnd, say, drop, top }) {
  S.hits ??= hitsOf(S, rnd); S.sacks ??= []; let last = '';
  // where could he come down from here with that speed? The thing that asks for the smallest lie: the least change of his real speed
  function aim(q, vx, vy, vz, how) {
    let best = null; const cop = S.street?.cop, list = cop && /come|stare|help|hear|chase/.test(cop.st) ? S.hits.concat({ kind: 'police', x: cop.x, y: 1.25, z: cop.z, w: 1, cop }) : S.hits; for (const h of list) { if (h.used > S.t) continue; for (const T of [.4, .55, .7, .85, 1, 1.2, 1.45, 1.7]) { const ax = (h.x - q.x) / T, ay = (h.y - q.y) / T + G * T / 2, az = (h.z - q.z) / T; if (Math.sign(ax) !== Math.sign(vx) && Math.abs(vx) > 1) continue; if (ay > (how === 'leap' ? h.kind === 'chimney' ? 14 : 12.5 : 9) || Math.abs(ax) > 16) continue; const c = Math.abs(ax - vx) + Math.abs(ay - vy) * .8 + Math.abs(az - vz) * .25 + (h.kind === last ? 14 : 0) + (h.kind === 'window' ? 1.8 : h.cop ? -5 : h.kind === 'chimney' ? -7 : 0) + (how === 'leap' ? 0 : rnd() * 2.2); if (!best || c < best.c) best = { c, h, T, v: [ax, ay, az] }; } }
    return best && best.c < 38 ? best : null;
  }
  // the speed of the rung he stands on, and his own legs along the ladder. A leaper leans with the stick: q.want -1..1 in x
  function speed(q, how) {
    const L = S.lad, s = Math.max(q.s, 1), A = H(...L.a) || 1e-6, ux = L.a[0] / A, uz = L.a[1] / A, w = L.w[0] * ux + L.w[1] * uz, leap = how === 'leap', run = leap ? 4.2 : 1.5, v = Math.min(w * s, 13);
    return [ux * (Math.cos(A) * v + Math.sin(A) * run) + (leap ? (q.want || 0) * 3.5 : 0), -Math.sin(A) * v + Math.cos(A) * run + (leap ? 5 : 2.2), uz * v * .5 + 1];
  }
  // what a leap would meet right now: q.see (a hit, or null for the bare street). Seen as a ring, and it is what he gets
  const see = q => { const A = H(...S.lad.a); q.see = q.s > 1.4 && A > .4 ? aim(q, ...speed(q, 'leap'), 'leap')?.h || null : null; };
  function leave(q, how = 'flung') {
    const s = Math.max(q.s, 1), p = top(s); q.x = p[0]; q.y = p[1]; q.z = p[2]; let [vx, vy, vz] = speed(q, how);
    const b = s > 1.4 ? aim(q, vx, vy, vz, how) : null; if (b) { [vx, vy, vz] = b.v; b.h.used = S.t + 6; last = b.h.kind; }
    Object.assign(q, { st: 'fly', s: -1, vx, vy, vz, tm: 0, hold: false, took: 0, s0: undefined, sq: 0, was: false }); q.see = null; q.fly = { kind: b ? b.h.kind : 'street', h: b?.h || null, T: b?.T || 0, t: 0, ph: 'air', how, from: s, n: 0 }; q.spinV = (how === 'leap' ? -1 : 1) * Math.sign(vx || 1) * (how === 'leap' ? 6.283 / (b?.T || 1) : 7 + rnd() * 5);
    if (q.sack && how !== 'leap') lose(q); say('leave', { seat: q.i, how, what: q.fly.kind }); return q.fly;
  }
  // the sack goes its own way, higher and slower than he does, and leaves a trail of coins
  function lose(q) { if (!q.sack) return; S.sacks.push({ x: q.x, y: q.y + 1.2, z: q.z, vx: q.vx * .75, vy: clamp(q.vy, 0, 4) + 4.5 + rnd() * 2, vz: q.vz * .4 + .8, v: q.sack, own: q.i, t: 0, spin: 0, next: .15 }); q.dropped = (q.dropped || 0) + q.sack; q.sack = 0; }
  function land(q, what) { if (q.sack) { /* he kept it: into the common sack with it, and everybody has seen how */ S.pot += q.sack; say('home', { seat: q.i, v: q.sack, soft: true }); q.sack = 0; } q.y = Math.max(0, q.fly.y1 ?? 0); q.st = 'dizzy'; q.tm = 0; q.dz = F.dizzy[what] ?? 1.2; q.vx = q.vy = q.vz = 0; q.spin = 0; q.look = F.look[what] || q.look; if (F.look[what]) q.lookT = F.lasts; say('land', { seat: q.i, what, x: q.x, z: q.z }); }
  const throwTo = (q, x, y, z, T) => { q.vx = (x - q.x) / T; q.vy = (y - q.y) / T + G * T / 2; q.vz = (z - q.z) / T; };
  // what each thing does with him. Nobody is hurt, everybody comes out again, within three seconds
  function meet(q) {
    const f = q.fly, h = f.h, v = H(q.vx, q.vy, q.vz), dir = Math.sign(q.vx) || 1; f.ph = 'in'; f.t = 0; f.dir = dir; f.n++; if (h.cop) { h.x = h.cop.x; h.z = h.cop.z; h.cop.st = 'flat'; h.cop.t = 0; h.cop.hold = false; say('cop', { st: 'flat', x: h.x, y: 0, z: h.z }); } /* NIA's man, wherever he is by now */ q.x = h.x; q.y = h.y; q.z = h.z; f.v = v; say('hit', { seat: q.i, what: f.kind, x: h.x, y: h.y, z: h.z, v: +v.toFixed(1) }); if (h.win && h.win.lit === 0) { h.win.lit = 1; h.win.gold = 0; S.lamps++; } if (!F.soft[f.kind] && q.sack) lose(q);
    if (f.kind === 'police') q.sq = 1; q.spinV = 0; q.vx = q.vy = q.vz = 0;
  }
  function inside(q, dt) {
    const f = q.fly, h = f.h, t = f.t, dir = f.dir, k = f.kind, go = (T, fn) => { if (t >= T) { fn(); return true; } return false; };
    if (k === 'line') { const y = Math.sin(Math.min(1, t / .55) * Math.PI); q.y = h.y - 2.3 * y; q.x = h.x + dir * .5 * y; q.spin = dir * t * 2; go(.55, () => { f.ph = 'air'; f.kind = 'street'; f.h = null; q.look = 'drawers'; q.lookT = F.lasts; throwTo(q, h.x + dir * (2.2 + rnd() * 2), 0, 1 + rnd(), 1.15); q.spinV = dir * 7; f.last = 'line'; say('out', { seat: q.i, what: k }); }); }
    else if (k === 'awning') { const y = Math.sin(Math.min(1, t / .3) * Math.PI); q.y = h.y - .8 * y; q.sq = .5 * y; go(.3, () => { q.sq = 0; if (f.n < 2) { f.ph = 'air'; f.T = .85; f.t = 0; f.again = true; throwTo(q, h.x + dir * .2, h.y, h.z, .85); q.spinV = dir * 7.4; } else { f.ph = 'air'; f.h = null; f.last = 'awning'; f.kind = 'street'; throwTo(q, h.x + dir * 1.8, 0, h.z + 2, .85); q.spinV = dir * 4; } say('out', { seat: q.i, what: k }); }); }
    else if (k === 'chimney') { q.y = h.y - Math.min(.9, t * 5) - (t > .9 ? (t - .9) * 14 : 0); q.spin = Math.PI; f.kick = t < .9; go(1.35, () => { q.look = 'soot'; q.lookT = F.lasts; const H0 = S.houses.reduce((a, b) => Math.abs(b.x - h.x) < Math.abs(a.x - h.x) ? b : a); q.x = H0.x; q.y = .1; q.z = -2.4; q.spin = 0; f.ph = 'slide'; f.t = 0; f.last = 'chimney'; q.vx = 0; q.vz = 5; say('out', { seat: q.i, what: k, x: q.x }); }); }
    else if (k === 'window') { q.z = h.z - Math.min(1.6, t * 9); q.y = h.y - .6; f.gone = t > .15; go(.95, () => { f.gone = false; q.z = h.z + .2; f.ph = 'air'; f.h = null; f.kind = 'street'; f.last = 'window'; throwTo(q, h.x + dir * (1 + rnd() * 2), 0, 1.6 + rnd(), .6 + h.y * .055); q.spinV = -dir * 9; say('out', { seat: q.i, what: k }); }); }
    else if (k === 'butt') { q.y = -.1 + .25 * Math.sin(Math.min(1, t / .35) * Math.PI); f.splash = t < .4; q.spin = t < .55 ? Math.PI : 0; go(1.05, () => { q.z += 1; f.last = k; land(q, k); }); }
    else if (k === 'hay') { q.y = -.2; f.gone = t < .7; go(.9, () => { q.z += .9; land(q, k); }); }
    else if (k === 'sty') { /* on the pig, out of the sty, down the street */ q.y = .75 + Math.abs(Math.sin(t * 13)) * .18; q.z = h.z + Math.min(1.4, t * 2); q.x = h.x + dir * t * 6.5; q.yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2; S.pig = { x: q.x, z: q.z, on: true, dir }; go(1.5, () => { S.pig.on = false; q.y = 0; f.ph = 'slide'; f.t = 0; f.last = k; q.vx = dir * 5; q.vz = 0; q.look = 'mud'; q.lookT = F.lasts; say('out', { seat: q.i, what: k }); }); }
    else if (k === 'lamp') { const a = t * 12.6 * dir; q.x = h.x + Math.cos(a) * 1.1; q.z = h.z + .9 + Math.sin(a) * .8; q.y = h.y - t * 1.1; q.spin = dir * 1.57; q.yaw = -a; go(1.0, () => { f.ph = 'air'; f.h = null; f.kind = 'street'; f.last = k; q.vx = dir * 5; q.vy = 2.5; q.vz = 0; q.spinV = dir * 6; say('out', { seat: q.i, what: k }); }); }
    else if (k === 'police') { q.y = .5; go(.9, () => { q.sq = 0; q.x += dir * 1.2; land(q, k); }); }
    else land(q, 'street');
  }
  function step(q, dt) {
    const f = q.fly ??= { kind: 'street', h: null, T: 0, t: 0, ph: 'air', how: 'flung', n: 0 }; f.t += dt; q.sq = Math.max(0, (q.sq || 0) - (f.ph === 'in' ? 0 : dt * 5));
    if (f.ph === 'in') return inside(q, dt);
    if (f.ph === 'slide') { q.x += q.vx * dt; q.z += q.vz * dt; const k = Math.exp(-3.4 * dt); q.vx *= k; q.vz *= k; q.y = 0; q.spin = 1.4 * Math.sign(q.vx || 1) * Math.min(1, H(q.vx, q.vz)); if (f.t > (f.how === 'kick' ? .2 : .75)) land(q, f.last || 'street'); return; }
    q.vy -= G * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.spin = (q.spin || 0) + (q.spinV || 0) * dt;
    if (f.h) { if (f.t >= f.T - dt * .5) meet(q); return; }
    if (q.z < -2.2) { q.z = -2.2; q.vz = Math.abs(q.vz) * .4; }
    if (q.y <= 0) { q.y = 0; const v = -q.vy; if (v > 4 && !f.b) { f.b = 1; q.sq = 1; q.vy = v * .33; q.vx *= .7; q.vz *= .6; say('hit', { seat: q.i, what: 'street', x: q.x, y: 0, z: q.z, v: +v.toFixed(1) }); if (q.sack) lose(q); } else { f.ph = 'slide'; f.t = .1; q.vy = 0; } }
  }
  function sacks(dt) {
    for (const q of S.seats) if (q.s >= 0) see(q); else q.see = null;
    for (const s of S.sacks) { if (s.gone) continue; s.t += dt; if (s.lies) { if ((s.lies += dt) > .5) { s.gone = true; for (let k = 0; k < Math.min(10, s.v * 2 - s.shed); k++) drop(s.x, .5, s.z, (rnd() - .5) * 6, 3 + rnd() * 3, (rnd() - .5) * 4); } continue; }
      s.shed ??= 0; s.vy -= G * .8 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z = clamp(s.z + s.vz * dt, -2.3, 5); s.spin += dt * 6; if (s.t > s.next && s.shed < s.v) { s.next += .18; s.shed++; drop(s.x, s.y, s.z, s.vx * .5 + (rnd() - .5) * 3, 1, (rnd() - .5) * 2 + .5); }
      // it comes down on somebody, if there is anybody near: first of all on him who lost it. From the top of its way on it knows on whom
      if (s.vy < 0) { if (!(S.seats[s.on]?.st === 'walk' || S.seats[s.on]?.st === 'dizzy' || S.seats[s.on]?.st === 'fly')) { const o = S.seats.filter(q => q.st !== 'climb' && H(q.x - s.x, q.z - s.z) < 9).sort((a, b) => (b.i === s.own) - (a.i === s.own) || H(a.x - s.x, a.z - s.z) - H(b.x - s.x, b.z - s.z))[0]; s.on = o ? o.i : -1; } if (s.on >= 0) { const o = S.seats[s.on], T = Math.max(.1, (s.vy + Math.sqrt(s.vy * s.vy + 2 * G * .8 * Math.max(.1, s.y - 1.5))) / (G * .8)), k = Math.min(1, dt * 6); s.vx += (clamp((o.x - s.x) / T, -9, 9) - s.vx) * k; s.vz += (clamp((o.z - s.z) / T, -5, 5) - s.vz) * k; } }
      const head = s.on >= 0 && H(S.seats[s.on].x - s.x, S.seats[s.on].z - s.z) < .6; if (s.vy < 0 && s.y < (head ? 1.6 : .3)) { s.lies = dt; s.y = .3; say('sack', { x: s.x, z: s.z, seat: head ? s.on : -1 }); if (head) flat(S.seats[s.on]); } }
    S.sacks = S.sacks.filter(s => !s.gone); if (S.pig?.on === false) { S.pig.x += S.pig.dir * 5 * dt; if ((S.pig.t = (S.pig.t || 0) + dt) > 2.5) S.pig = null; } for (const q of S.seats) if (q.lookT > 0 && (q.lookT -= dt) <= 0) q.look = '';
  }
  function flat(q) { if (q.st === 'fly' || q.st === 'climb') return; q.st = 'dizzy'; q.tm = 0; q.dz = F.dizzy.flat; q.sq = 1; q.hold = false; q.was = false; q.vx = q.vz = 0; say('flat', { seat: q.i }); }
  function sweep() { const L = S.lad, A = H(...L.a) || 1, ux = L.a[0] / A, uz = L.a[1] / A; for (const q of S.seats) { if (q.st !== 'walk' && q.st !== 'dizzy') continue; if (q.hold) { /* who still held on to the foot is kicked up by it: a hop, a surprised one */ Object.assign(q, { st: 'fly', hold: false, was: false, vx: -ux * 1.6, vy: 4.6, vz: .8, y: .1, tm: 0, spin: 0, spinV: -ux * 6.7, sq: 0 }); q.fly = { kind: 'kick', h: null, T: 0, t: 0, ph: 'air', how: 'kick', n: 0, b: 1, last: 'kick' }; say('kick', { seat: q.i }); continue; } const dx = q.x - L.x, dz = q.z - L.z, along = dx * ux + dz * uz, off = Math.abs(dx * uz - dz * ux); if (along > 1.6 && along < 14 && off < .75) flat(q); } }
  return { leave, step, sacks, see, sweep, flat, lose };
}
