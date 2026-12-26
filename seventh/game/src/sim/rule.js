// POKE THE BEAR, the rule. (Knox; the heart is Lou's)  No three.js, no clock, no Math.random: seed and seats in, plain numbers out. Every seat, human or bot, is the same input {x, z, a}.
// An angry bear drops gold, a calm one none. Anger sinks, so somebody must poke. He gets up at a point nobody knows; one honest second before it his snore stops and his bottom wiggles.
import { createAnswers } from './answers.js';
export const DT = 1 / 60;
export const T = {
  round: 180, room: { x: 7.6, back: -5.6, door: 8.4, out: 12.2, porch: 1.75 }, gap: .66, post: .16, bearR: 2.75, reach: 4.7,
  grace: 15, poke: [.095, .085], fade: .020, rest: .0135, limit: [.92, .30], tell: 1.1, hunt: 6.6, bored: 11,
  walk: 3.0, run: 5.7, fat: .40, bear: 6.3, catch: 2.35, full: 34, bare: 14, hat: 12,
};
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, damp = (a, b, k) => a + (b - a) * (1 - Math.exp(-k * DT));
export function createSim({ seed = 3, seats = 4, round = T.round } = {}) {
  let sd = seed * 7919 + 13; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) R();
  const S = { t: 0, left: round, over: false, night: 0, seed, bear: { phase: 'sleep', pt: 0, anger: .08, limit: 0, base: .08, x: 0, z: 0, yaw: 0, breath: 0, stir: 0, sx: 0, prey: -1, hat: -1, look: -1, since: 0, bored: new Array(8).fill(0), wakes: 0 }, coins: [], P: [], ev: [], bank: 0, jam: 0 }, B = S.bear;
  const limit = () => T.limit[0] + R() * T.limit[1]; B.limit = limit(); B.anger = .14;
  for (let i = 0; i < seats; i++) S.P.push({ i, x: (i - (seats - 1) / 2) * 1.5, z: 5.2 + (i % 2) * .5, vx: 0, vz: 0, yaw: Math.PI, lx: 0, lz: 0, wx: 0, wz: 0, y: 0, vy: 0, coins: 0, bank: 0, pants: true, down: 0, hat: 0, fly: 0, cd: 0, poke: 0, poked: -99, was: false, stuck: 0, caught: 0, woke: 0, pokes: 0, best: 0 });
  const emit = (n, o = {}) => S.ev.push({ e: n, t: S.t, ...o }), fatOf = p => clamp(p.coins / T.full), rOf = p => .33 + .25 * fatOf(p); S.fatOf = fatOf; S.rOf = rOf;
  const coin = (x, y, z, vx, vy, vz) => { if (S.coins.length < 260) S.coins.push({ x, y, z, vx, vy, vz, a: R() * 6.28, t: 0 }); };
  const rain = (n, a, w = .8) => { for (let i = 0; i < n; i++) { const b = a + (R() - .5) * 2 * w, v = 1.6 + R() * 3; coin(B.x + Math.sin(b) * 2.1, 2.2 + R(), B.z + Math.cos(b) * 2.1, Math.sin(b) * v, 3 + R() * 3, Math.cos(b) * v); } };
  const spill = (p, n) => { for (; n > 0 && p.coins > 0; n--) { p.coins--; coin(p.x, .7, p.z, (R() - .5) * 5 + p.vx * .4, 2.5 + R() * 2, (R() - .5) * 5 + p.vz * .4); } };
  const tip = (p, t, why) => { if (p.down > 0 || p.hat || p.fly) return; p.down = t; emit('fall', { i: p.i, why }); spill(p, Math.min(5, Math.ceil(p.coins * .25))); };
  const ans = createAnswers(S, { R, emit, tip, rain });
  function phase(n) { B.phase = n; B.pt = 0; emit('bear', { phase: n, prey: B.prey, by: B.look }); }
  function poke(p) {
    p.cd = .85; p.poke = 1; p.poked = S.t; p.pokes++; if (p.hat) { B.anger += .05 + R() * .05; B.look = p.i; B.stir = 1; rain(4, Math.hypot(p.lx, p.lz) > .15 ? Math.atan2(p.lx, p.lz) : R() * 6.28, .5); emit('poke', { i: p.i, hat: true, n: 4 }); return; }
    const a = Math.atan2(p.x - B.x, p.z - B.z), d = Math.hypot(p.x - B.x, p.z - B.z); if (d > T.reach || B.phase !== 'sleep') { emit('miss', { i: p.i }); return; }
    // the same spot again bores him: less gold, less anger. So one has to find a worse one
    const k = ((Math.round(a / .785) % 8) + 8) % 8, dull = B.bored[k]; ans.poke(p, k, dull); B.bored[k] = Math.min(1, dull + .34); B.look = p.i; B.stir = 1; B.sx = Math.sin(a); const n = Math.max(1, Math.round((2.5 + B.anger * 9 + R() * 2) * (1 - dull * .8))); B.anger += (T.poke[0] + R() * T.poke[1]) * (1 - dull * .45); rain(n, a); emit('poke', { i: p.i, n, k, dull, anger: B.anger, hot: B.anger > B.limit - .22 });
  }
  function bearStep() {
    B.pt += DT; B.since += DT; B.stir *= Math.exp(-3 * DT); for (let k = 0; k < 8; k++) B.bored[k] = Math.max(0, B.bored[k] - DT / T.bored);
    if (B.phase === 'sleep') { B.breath += DT * (1 + B.anger * 1.6); B.base = .08 + B.since * T.rest; B.anger = Math.max(Math.min(B.base, B.limit - .05), B.anger - T.fade * DT); B.x = damp(B.x, 0, 1.4); B.z = damp(B.z, 0, 1.4); B.yaw = damp(B.yaw, 0, 1.4); if (B.anger > .4 && R() < DT * (B.anger - .32) * 2.4) rain(1, R() * 6.28, 3); if (S.t < T.grace) B.anger = Math.min(B.anger, B.limit - .04); /* the first quarter of a minute belongs to a stranger: gold, ear, one eye, but not yet */ if (B.anger > B.limit) { const w = S.P[B.look]; if (w) w.woke++; B.wakes++; emit('wake', { by: B.look, after: B.since }); phase('tell'); } }
    else if (B.phase === 'tell') { if (B.pt >= T.tell) { phase('hunt'); B.prey = -1; if (B.hat >= 0) { const h = S.P[B.hat]; h.hat = 0; h.lx = h.lz = h.wx = h.wz = 0; h.fly = 1.05; h.x = B.x; h.z = B.z + 1; h.y = 4.6; h.vy = 5; const a = (R() - .5) * 1.5; h.vx = Math.sin(a) * 6; h.vz = Math.cos(a) * 6; emit('thrown', { i: h.i }); B.hat = -1; } } }
    else if (B.phase === 'hunt') { let v = null, bd = 1e9; for (const p of S.P) { if (p.hat || p.fly || p.z > T.room.door - .1) continue; const d = Math.hypot(p.x - B.x, p.z - B.z) - (p.i === B.prey ? 1.2 : 0) - (p.down > 0 ? .8 : 0); if (d < bd) { bd = d; v = p; } } const sp = T.bear * clamp(B.pt / .5) ; if (v) { B.prey = v.i; const dx = v.x - B.x, dz = v.z - B.z, d = Math.hypot(dx, dz) || 1; B.x += dx / d * sp * DT; B.z = Math.min(T.room.door - 1.7, B.z + dz / d * sp * DT); B.yaw = damp(B.yaw, Math.atan2(dx, dz), 9); B.wait = 0; if (d < T.catch) grab(v); } else { B.z = Math.min(T.room.door - 2.4, damp(B.z, T.room.door - 2.4, 1.6)); B.x = damp(B.x, 0, 1.6); B.yaw = damp(B.yaw, 0, 4); if ((B.wait = (B.wait || 0) + DT) > 1.3) { emit('sniff'); calm(); } } if (B.phase === 'hunt' && B.pt > T.hunt) calm();
      if (B.phase === 'hunt') for (const p of S.P) if (!p.hat && !p.fly && p.down <= 0 && Math.hypot(p.x - B.x, p.z - B.z) < 2.0) { p.wx += (p.x - B.x) * 2; tip(p, .9, 'bear'); } }
    else if (B.phase === 'wear' && B.pt > 1.3) calm();
    B.x = clamp(B.x, -T.room.x + 2, T.room.x - 2);
  }
  function calm() { phase('sleep'); B.anger = .10; B.since = 0; B.limit = limit(); B.prey = -1; B.wait = 0; }
  // ONE at a time. Whoever he has, he wears, and the hunt is over for the others
  function grab(v) { const n = v.coins; v.coins = 0; v.caught++; v.pants = false; v.down = 0; v.stuck = 0; v.hat = T.hat; v.lx = v.lz = v.wx = v.wz = 0; B.hat = v.i; rain(Math.min(10, n >> 1), 0, 1.4); emit('caught', { i: v.i, lost: n }); phase('wear'); }
  function personStep(p, I) {
    p.cd -= DT; p.poke = Math.max(0, p.poke - DT * 3.4); const press = I.a && !p.was; p.was = I.a;
    if (p.fly > 0) { p.fly = Math.max(.01, p.fly - DT); /* he flies until he lands, not until a clock says so */ p.vy -= 16 * DT; p.y = Math.max(0, p.y + p.vy * DT); p.x = clamp(p.x + p.vx * DT, -T.room.x, T.room.x); p.z = clamp(p.z + p.vz * DT, T.room.back, T.room.door - .8); if (p.y <= 0 && p.vy < 0) { p.fly = 0; p.y = 0; p.vy = 0; p.vx *= .3; p.vz *= .3; p.down = .7; emit('fall', { i: p.i, why: 'thrown' }); } return; }
    if (p.hat) { p.hat -= DT; p.x = B.x; p.z = B.z; p.lx = damp(p.lx, I.x * .6, 6); p.lz = damp(p.lz, I.z * .6, 6); /* the hat hangs where the stick points, and throws the gold to whom he likes (Pip) */ if (press && p.cd <= 0) poke(p); if (p.hat <= 0 && B.phase === 'sleep') { p.hat = 0; B.hat = -1; p.lx = p.lz = p.wx = p.wz = 0; p.fly = .9; p.y = 3.6; p.vy = 3; p.vx = (R() < .5 ? -1 : 1) * 5; p.vz = 3; emit('slip', { i: p.i }); } return; }
    if (p.down > 0) { p.down -= DT; p.vx *= Math.exp(-5 * DT); p.vz *= Math.exp(-5 * DT); p.x += p.vx * DT; p.z += p.vz * DT; if (p.down <= 0) { p.lx = p.lz = p.wx = p.wz = 0; emit('up', { i: p.i }); } return; }
    const fat = fatOf(p), panic = B.phase === 'tell' || B.phase === 'hunt', sp = (panic ? T.run : T.walk) * (1 - T.fat * fat), l = Math.hypot(I.x, I.z), k = l > 1 ? 1 / l : 1, iz = I.z * k * sp, door = p.z - T.room.door, slot = Math.abs(door) < 1.3 && Math.abs(p.x) < 2.5 && Math.abs(iz) > sp * .35 && iz * door < 0, ix = slot && I.x * p.x > 0 ? I.x * k * sp * .15 : I.x * k * sp, g = panic ? 8 - fat * 3.6 : 8, ax = (ix - p.vx) * g, az = (iz - p.vz) * g; p.vx += ax * DT; p.vz += az * DT; p.x += p.vx * DT; p.z += p.vz * DT;
    /* whoever pushes at the posts slides to the opening: the door is narrow, but nobody has to look for it */ if (slot) p.x -= clamp(p.x * 3.2, -2.2, 2.2) * DT; if (Math.hypot(p.vx, p.vz) > .4) p.yaw = turn(p.yaw, Math.atan2(p.vx, p.vz), 11); else if (!panic) p.yaw = turn(p.yaw, Math.atan2(B.x - p.x, B.z - p.z), 5);
    // he is a skittle: every push and every sudden stop leans him, the fuller his trousers the longer he sways, and past a point he goes over
    const LEAN = panic ? .21 : .07, st = 46 - fat * 20, dp = 6.2 - fat * 2.6; p.wx += (-p.lx * st - p.wx * dp - ax * LEAN) * DT; p.wz += (-p.lz * st - p.wz * dp - az * LEAN) * DT; p.lx += p.wx * DT; p.lz += p.wz * DT; if (Math.hypot(p.lx, p.lz) > .72 && Math.hypot(p.vx, p.vz) > 1.2) tip(p, .75 + fat * .35, 'lean');
    if (press && p.cd <= 0) poke(p);
  }
  const turn = (a, b, k) => { let d = (b - a) % 6.28319; if (d > Math.PI) d -= 6.28319; if (d < -Math.PI) d += 6.28319; return a + d * (1 - Math.exp(-k * DT)); };
  const push = (p, nx, nz, d, v) => { p.x += nx * d; p.z += nz * d; const q = p.vx * nx + p.vz * nz; if (q < 0) { p.vx -= nx * q; p.vz -= nz * q; const w = v < 0 ? -q * .5 : v; p.wx += nx * w; p.wz += nz * w; } };
  function bodies() {
    const on = S.P.filter(p => !p.hat && !p.fly), D = T.room.door; for (let it = 0; it < 4; it++) {
      for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) { const a = on[i], b = on[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01, r = rOf(a) + rOf(b); if (d < r) { const nx = dx / d, nz = dz / d, q = (r - d) * .5, v = Math.max(0, (a.vx - b.vx) * nx + (a.vz - b.vz) * nz); if (it === 0 && v > 1.8) emit('bump', { i: a.i, j: b.i, v }); push(a, -nx, -nz, q, it ? 0 : v * 1.1); push(b, nx, nz, q, it ? 0 : v * 1.1); } }
      for (const p of on) { const r = rOf(p), o = T.gap + T.post; for (const s of [-1, 1]) { const dx = p.x - s * o, dz = p.z - D, d = Math.hypot(dx, dz) || .01, m = r + T.post; if (d < m) push(p, dx / d, dz / d, m - d, -1); } if (Math.abs(p.x) > o && Math.abs(p.z - D) < r + .12) push(p, 0, p.z < D ? -1 : 1, r + .12 - Math.abs(p.z - D), -1); const X = p.z > D + .05 ? T.room.porch : T.room.x; p.x = clamp(p.x, -X + r, X - r); p.z = clamp(p.z, T.room.back + r, T.room.out - r); if (B.phase === 'sleep' || B.phase === 'tell') { const dx = p.x - B.x, dz = p.z - B.z, d = Math.hypot(dx, dz) || .01, m = T.bearR + r; if (d < m) push(p, dx / d, dz / d, m - d, 0); } } }
    // the jam: two who want through at once. They push, it holds, and then the cork flies
    const q = on.filter(p => p.down <= 0 && Math.abs(p.z - D) < .75 && Math.abs(p.x) < 1.25), tight = q.length > 1 && q.some(p => Math.hypot(p.vx, p.vz) < 1.6); if (tight) { if (!S.jam) emit('jam', { who: q.map(p => p.i) }); S.jam += DT; for (const p of q) { p.stuck = Math.min(1, p.stuck + DT * 3); p.lx *= .9; p.lz *= .9; p.wx += (R() - .5) * 3; } if (S.jam > .75 + .5 * Math.max(...q.map(fatOf))) { S.jam = 0; const f = q.sort((a, b) => b.z - a.z)[0]; f.z = D + .8; f.vz = 7; f.vx = (R() - .5) * 2; f.wz += 9; emit('pop', { i: f.i }); tip(f, .8, 'pop'); } } else S.jam = Math.max(0, S.jam - DT * 2); for (const p of S.P) if (!q.includes(p) || !tight) p.stuck = Math.max(0, p.stuck - DT * 4);
  }
  function step(inputs) {
    S.ev.length = 0; if (S.over) return S; S.t += DT; S.left -= DT; bearStep(); S.P.forEach((p, i) => personStep(p, inputs[i] || { x: 0, z: 0, a: false })); ans.step(); bodies();
    for (const p of S.P) { if (!p.hat && !p.fly && p.z > T.room.door + .55 && p.coins) { p.bank += p.coins; S.bank += p.coins; p.best = Math.max(p.best, p.coins); emit('bank', { i: p.i, n: p.coins }); p.coins = 0; } }
    for (let i = S.coins.length - 1; i >= 0; i--) { const c = S.coins[i]; c.t += DT; if (c.y > .1 || c.vy > 0) { c.vy -= 15 * DT; c.x += c.vx * DT; c.y += c.vy * DT; c.z += c.vz * DT; if (c.y < .1) { c.y = .1; if (c.vy < -2.2) { c.vy *= -.36; if (R() < .3) emit('clink'); } else c.vy = 0; c.vx *= .55; c.vz *= .55; } } c.x = clamp(c.x, -T.room.x + .3, T.room.x - .3); c.z = clamp(c.z, T.room.back + .3, T.room.door - .5); if (c.t > .3 && c.y < .8) for (const p of S.P) if (!p.hat && !p.fly && p.down <= 0 && Math.hypot(c.x - p.x, c.z - p.z) < rOf(p) + .32) { if (p.coins >= (p.pants ? T.full : T.bare)) { /* nothing more fits in: the coin jumps away, and one hears why */ if (S.t - (p.fullT || -9) > 1.2) { p.fullT = S.t; emit('full', { i: p.i, n: p.coins }); } const h = Math.hypot(c.x - p.x, c.z - p.z) || 1; c.vx = (c.x - p.x) / h * 2.4; c.vz = (c.z - p.z) / h * 2.4; c.vy = 2.2; c.t = 0; continue; } p.coins++; emit('coin', { i: p.i, n: p.coins }); S.coins.splice(i, 1); break; } }
    if (S.left <= 0) { S.over = true; emit('over'); } return S;
  }
  return { S, step, random: R };
}
