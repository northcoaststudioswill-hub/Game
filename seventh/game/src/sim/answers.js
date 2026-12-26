// EVERY POKE ANSWERED. (Cleo)  Plain numbers, no three.js, no clock. The bear has five places, and each answers in three steps: a twitch, a big twitch, ENOUGH.
// ENOUGH has a consequence for those who stand there. And the room is full of things that stand badly: whatever falls makes a noise, noise makes him angry, and everybody knows whose elbow it was.
const DT = 1 / 60, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const SPOT = ['nose', 'ear', 'belly', 'leg', 'tail', 'leg', 'belly', 'ear'];
export const LEN = { nose: [.7, .9, 1.5], ear: [.6, .8, 1.3], belly: [.8, 1.1, 1.9], leg: [.6, .8, 1.1], tail: [.7, 1, 1.6] }, HIT = { nose: .62, ear: .5, belly: .35, leg: .3, tail: .4 };   // HIT: when ENOUGH lands, seconds after the poke. Time to see it coming
// things of the room: r foot, h height, stiff (how badly it stands), noise (anger it costs), roll: goes on rolling
export const THING = { pans: { r: .5, h: 2.5, stiff: 7, noise: .13 }, jars: { r: .45, h: 1.5, stiff: 9, noise: .09 }, gong: { r: .55, h: 2.1, stiff: 13, noise: .17 }, barrel: { r: .5, h: 1.05, stiff: 26, noise: .05, roll: 1 }, clock: { r: .42, h: 2.7, stiff: 8, noise: .12 }, bucket: { r: .32, h: .5, stiff: 16, noise: .07, roll: 1 }, stool: { r: .34, h: .8, stiff: 15, noise: .05 } };
const PLACE = [['pans', -6.9, -3.2], ['gong', 7.2, -2.6], ['jars', -7.6, 2.6], ['jars', -6.7, 3.5], ['clock', 7.9, 3.4], ['barrel', 5.6, 6.6], ['bucket', -3.9, 6.9], ['stool', 4.2, -4.9], ['stool', -4.6, 4.9]];
export function createAnswers(S, { R, emit, tip, rain }) {
  const B = S.bear; let done = true, quiet = 0; B.act = { spot: 'belly', lvl: 0, t: 9, len: 1, side: 1, by: -1 };
  S.room = PLACE.map(([type, x, z], i) => { const D = THING[type]; return { i, type, x, z, r: D.r, h: D.h, vx: 0, vz: 0, lx: 0, lz: 0, wx: 0, wz: 0, st: 'up', tilt: 0, ax: 0, az: 1, t: 0, by: -1, spin: 0 }; });
  function poke(p, k, dull) {
    const spot = SPOT[k], lvl = dull < .22 ? 0 : dull < .46 ? 1 : 2, a = Math.atan2(p.x - B.x, p.z - B.z); B.act = { spot, lvl, t: 0, len: LEN[spot][lvl], side: k > 4 ? -1 : k === 0 || k === 4 ? (p.x >= B.x ? 1 : -1) : 1, by: p.i, a }; done = lvl < 2;
    if (lvl === 1) { p.vx += Math.sin(a) * 2.6; p.vz += Math.cos(a) * 2.6; } emit('answer', { spot, lvl, i: p.i }); return lvl;
  }
  const free = p => !p.hat && !p.fly;
  function enough(A) {
    const w = S.P[A.by], near = (r, f) => { for (const p of S.P) { if (!free(p)) continue; const dx = p.x - B.x, dz = p.z - B.z, d = Math.hypot(dx, dz) || .01; if (d < r) f(p, dx / d, dz / d, d); } }, who = [];
    if (A.spot === 'nose') { near(9, (p, nx, nz, d) => { if (nz < .55) return; const k = 1.25 - d / 11; p.vx += nx * 8 * k; p.vz += nz * 9 * k; tip(p, .8, 'sneeze'); who.push(p.i); }); for (const c of S.coins) { const dx = c.x - B.x, dz = c.z - B.z; if (dz > 1.5 && Math.abs(dx) < dz) { c.vz += 5 + R() * 3; c.vy += 2 + R() * 2; c.vx += dx * .6; } } rain(9, 0, .5); gust(0, 1, 9, 5.5, A.by); }
    else if (A.spot === 'leg' && w && free(w)) { w.vx = Math.sin(A.a) * 11; w.vz = Math.cos(A.a) * 11; tip(w, 1.05, 'kick'); who.push(w.i); rain(4, A.a); gust(Math.sin(A.a), Math.cos(A.a), 5.2, 3, A.by); }
    else if (A.spot === 'ear') { near(5.2, (p, nx, nz) => { if (Math.hypot(p.x - B.x - Math.sin(A.a) * 3.6, p.z - B.z - Math.cos(A.a) * 3.6) > 1.5) return; p.vx += nx * 2; tip(p, 1.25, 'slap'); who.push(p.i); }); for (const q of S.room) shake(q, .9, A.by); rain(5, A.a, 1.4); }
    else if (A.spot === 'belly') { near(5.4, (p, nx, nz) => { p.vx += nx * 4.4; p.vz += nz * 4.4; p.wx += nx * 1.6; p.wz += nz * 1.6; who.push(p.i); }); for (const q of S.room) shake(q, .55, A.by); rain(11, 0, 3.1); }
    else if (A.spot === 'tail') { near(6, (p, nx, nz) => { if (nz > -.4) return; p.vx += nx * 5; p.vz += nz * 5; p.daze = 1.6; who.push(p.i); }); rain(3, Math.PI, .5); gust(0, -1, 6, 3.4, A.by); }
    emit('enough', { spot: A.spot, by: A.by, who });
  }
  // ---- things
  const shake = (q, v, by) => { if (q.st !== 'up') return; const a = R() * 6.28; q.wx += Math.sin(a) * v; q.wz += Math.cos(a) * v; if (by >= 0) q.by = by; };
  const gust = (nx, nz, r, v, by) => { for (const q of S.room) { const dx = q.x - B.x, dz = q.z - B.z, d = Math.hypot(dx, dz); if (d > r || (dx * nx + dz * nz) / d < .6) continue; hit(q, nx, nz, v * (1.1 - d / r * .6), by); } };
  function hit(q, nx, nz, v, by) { if (q.st === 'up') { q.wx += nx * v * .9; q.wz += nz * v * .9; } else if (THING[q.type].roll) { q.vx += nx * v * .8; q.vz += nz * v * .8; } q.by = by; }
  function fall(q) { const l = Math.hypot(q.lx, q.lz) || 1; q.st = 'fall'; q.ax = q.lx / l; q.az = q.lz / l; q.tilt = l; q.w = .8 + Math.hypot(q.wx, q.wz) * .6; q.t = 0; emit('tilt', { thing: q.type, id: q.i, by: q.by }); }
  function land(q) {
    const D = THING[q.type]; q.st = 'down'; q.tilt = 1.5708; q.t = 0; if (D.roll) { q.vx = q.ax * 2.6; q.vz = q.az * 2.6; } quiet = .0; if (B.phase === 'sleep') { B.anger += D.noise; B.look = q.by >= 0 ? q.by : B.look; B.stir = 1; if (B.act.t > B.act.len) B.act = { spot: 'ear', lvl: 0, t: 0, len: .7, side: q.x > B.x ? 1 : -1, by: q.by, a: Math.atan2(q.x, q.z) }; } emit('crash', { thing: q.type, id: q.i, by: q.by, noise: D.noise });
    // whoever stands where it falls
    for (const p of S.P) if (free(p)) for (let k = .5; k <= 1; k += .25) if (Math.hypot(p.x - q.x - q.ax * q.h * k, p.z - q.z - q.az * q.h * k) < .65) { tip(p, 1, 'under'); break; }
    for (const o of S.room) if (o !== q && o.st === 'up') for (let k = .5; k <= 1; k += .25) if (Math.hypot(o.x - q.x - q.ax * q.h * k, o.z - q.z - q.az * q.h * k) < o.r + .4) { hit(o, q.ax, q.az, 4.5, q.by); break; }
  }
  function things() {
    for (const q of S.room) { const D = THING[q.type]; q.t += DT;
      if (q.st === 'up') { q.wx += (-q.lx * D.stiff - q.wx * 1.7) * DT; q.wz += (-q.lz * D.stiff - q.wz * 1.7) * DT; q.lx += q.wx * DT; q.lz += q.wz * DT; if (Math.hypot(q.lx, q.lz) > .42) fall(q); }
      else if (q.st === 'fall') { q.w += Math.sin(q.tilt) * 9 / Math.sqrt(q.h) * DT * 1.3; q.tilt += q.w * DT; if (q.tilt >= 1.5708) land(q); }
      else if (D.roll) { q.x = clamp(q.x + q.vx * DT, -9, 9); q.z = clamp(q.z + q.vz * DT, -6.2, 9.6); q.spin += Math.hypot(q.vx, q.vz) * DT / q.r; q.vx *= Math.exp(-.8 * DT); q.vz *= Math.exp(-.8 * DT); }
      // elbows, and the bear himself when he is up
      for (const p of S.P) { if (!free(p) || p.y > .5) continue; const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || .01, r = .33 + .25 * clamp(p.coins / 34) + q.r, low = q.st === 'down'; if (d >= r) continue; const nx = dx / d, nz = dz / d, v = Math.max(0, -(p.vx * nx + p.vz * nz)), sp = Math.hypot(p.vx, p.vz);
        if (low && !D.roll) { if (sp > 3.6 && p.down <= 0 && q.t > .5) { q.t = 0; tip(p, .7, 'trip'); } continue; } p.x += nx * (r - d) * .8; p.z += nz * (r - d) * .8; if (v > .25) { hit(q, -nx, -nz, Math.min(6, v * (p.down > 0 ? 1.4 : .62)), p.i); if (low && D.roll && Math.hypot(q.vx, q.vz) > 2.2 && p.down <= 0) tip(p, .7, 'roll'); } }
      if (B.phase === 'hunt') { const dx = q.x - B.x, dz = q.z - B.z, d = Math.hypot(dx, dz) || .01; if (d < 1.9 + q.r) hit(q, dx / d, dz / d, q.st === 'up' ? 7 : 1.2, B.look); }
    }
  }
  function step() {
    const A = B.act; A.t += DT; if (!done && (B.phase === 'sleep' || B.phase === 'tell') && A.t >= HIT[A.spot]) { done = true; enough(A); } if (B.phase === 'hunt') done = true; for (const p of S.P) if (p.daze > 0) p.daze -= DT; things();
  }
  return { poke, step };
}
// How fast the shop clock runs. The picture may be slow, the rule never knows: whoever drives the sim multiplies his real time by this. The last second before he is up is the slowest of the round, and then it snaps.
export function pace(S, tell = 1.1) {
  const B = S.bear; if (B.phase === 'tell') { const u = B.pt / tell; return u < .12 ? .16 : u < .7 ? .5 : .26; } if (B.phase === 'hunt' && B.pt < .1) return .6; if (B.phase === 'wear' && B.pt < .22) return .3; return 1;
}
