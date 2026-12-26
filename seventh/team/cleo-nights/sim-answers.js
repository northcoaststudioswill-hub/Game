// EVERY POKE ANSWERED. (Cleo)  Plain numbers, no three.js, no clock. The bear has five places, and each answers in three steps: a twitch, a big twitch, ENOUGH.
// ENOUGH has a consequence for those who stand there. And the room is full of things that stand badly: whatever falls makes a noise, noise makes him angry, and everybody knows whose elbow it was.
import { T } from './rule.js';      // read when a round begins, never copied
const DT = 1 / 60, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const SPOT = ['nose', 'ear', 'belly', 'leg', 'tail', 'leg', 'belly', 'ear'];
export const LEN = { nose: [.7, .9, 1.5], ear: [.6, .8, 1.3], belly: [.8, 1.1, 1.9], leg: [.6, .8, 1.1], tail: [.7, 1, 1.6] }, HIT = { nose: .62, ear: .5, belly: .35, leg: .3, tail: .4 };   // HIT: when ENOUGH lands, seconds after the poke. Time to see it coming
// things of the room: r foot, h height, stiff (how badly it stands), noise (anger it costs), roll: goes on rolling
export const THING = { pans: { r: .5, h: 2.5, stiff: 7, noise: .13 }, jars: { r: .45, h: 1.5, stiff: 9, noise: .09 }, gong: { r: .55, h: 2.1, stiff: 13, noise: .17 }, barrel: { r: .5, h: 1.05, stiff: 26, noise: .05, roll: 1 }, clock: { r: .42, h: 2.7, stiff: 8, noise: .12 }, bucket: { r: .32, h: .5, stiff: 16, noise: .07, roll: 1 }, stool: { r: .34, h: .8, stiff: 15, noise: .05 },
  // the big ones. tower: crates to the ceiling, gold in every crate. honey: a pot as high as a man, whoever steps in it sticks, the bear too. ball: his ball of wool, it rolls over everybody
  tower: { r: .62, h: 4.5, stiff: 5.5, noise: .2, big: 1 }, honey: { r: .95, h: 2.3, stiff: 9, noise: .08, big: 1 }, ball: { r: 1.25, h: 2.5, stiff: 99, noise: 0, roll: 1, big: 1 } };
// Every night the furniture stands elsewhere, by the seed. TALL things along the walls, low ones where one trips over them. One night in four there is something BIG
const night = (r, R, seed) => {
  const X = r.x, D = r.door, b = r.back, mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, wall = mix([[-X + 1.1, b + 2.2], [X - 1.3, b + 2.5], [-X + .9, 1.0], [-X + 1.3, 3.2], [X - .9, 1.2], [X - 1.2, 3.4]]), low = mix([[X * .58, D - 2.4], [-X * .42, D - 2.1], [X * .45, b + .9], [-X * .5, b + 1], [-X * .66, D - 3], [X * .33, D - 1.9]]);
  const out = [...mix(['gong', 'pans', 'clock', 'jars', 'jars', R() < .5 ? 'pans' : 'barrel']).map((n, i) => [n, ...wall[i]]), ...mix(['barrel', 'bucket', 'stool', 'stool']).map((n, i) => [n, ...low[i]])], big = seed % 4 === 3 ? ['tower', 'honey', 'ball'][(seed >> 2) % 3] : null; if (!big) return out;
  const s = R() < .5 ? -1 : 1, x = s * { tower: 4.9, honey: 4.5, ball: 4.4 }[big], z = { tower: .9, honey: 2.6, ball: 3.6 }[big]; return [...out.filter(o => Math.hypot(o[1] - x, o[2] - z) > 2.4), [big, x, z]];
};
export function createAnswers(S, { R, emit, tip, rain }) {
  const B = S.bear; let done = true; let legs = false; const mem = new Array(8).fill(0); B.act = { spot: 'belly', lvl: 0, t: 9, len: 1, side: 1, by: -1 };
  S.goo = []; S.room = night(T.room, R, S.seed).map(([type, x, z], i) => { const D = THING[type]; return { i, type, x, z, r: D.r, h: D.h, vx: 0, vz: 0, lx: 0, lz: 0, wx: 0, wz: 0, st: type === 'ball' ? 'down' : 'up', tilt: 0, ax: 0, az: 1, t: 0, by: -1, spin: 0 }; });
  function poke(p, k, dull) {
    // he remembers a place longer than he is bored by it: about a quarter of a minute. After ENOUGH he starts again
    // the half circle in front of him, from the nose round both sides: nose, ear, belly, leg. Nobody stands behind him, so the tail answers for the leg every second time
    const a = Math.atan2(p.x - B.x, p.z - B.z), u = Math.abs(a), n0 = u < .38 ? 0 : u < .95 ? 1 : u < 1.55 ? 2 : 3, side = a < 0 ? -1 : 1, key = n0 * 2 + (side > 0 ? 1 : 0), m = mem[n0 ? key : 0], lvl = m < .5 ? 0 : m < 1.15 ? 1 : 2; let spot = ['nose', 'ear', 'belly', 'leg'][n0]; if (spot === 'leg' && lvl === 2 && (legs = !legs)) spot = 'tail'; void k;
    B.act = { spot, lvl, t: 0, len: LEN[spot][lvl], side, by: p.i, a }; done = lvl < 2; mem[n0 ? key : 0] = lvl === 2 ? .2 : m + 1; void dull;
    if (lvl === 1) { p.vx += Math.sin(a) * 2.6; p.vz += Math.cos(a) * 2.6; } emit('answer', { spot, lvl, i: p.i }); return lvl;
  }
  const free = p => !p.hat && !p.fly;
  // off his feet and through the air, in an arc everybody can follow. The rule catches him (p.fly) and lays him down
  const toss = (p, nx, nz, v, up) => { if (!free(p)) return; p.fly = 2 * up / 16 + .12; p.y = Math.max(p.y, .05); p.vy = up; p.vx = nx * v; p.vz = nz * v; p.down = 0; emit('toss', { i: p.i, v: up }); };
  function enough(A) {
    const w = S.P[A.by], near = (r, f) => { for (const p of S.P) { if (!free(p)) continue; const dx = p.x - B.x, dz = p.z - B.z, d = Math.hypot(dx, dz) || .01; if (d < r) f(p, dx / d, dz / d, d); } }, who = [];
    if (A.spot === 'nose') { near(9, (p, nx, nz, d) => { if (nz < .55) return; const k = 1.25 - d / 11; who.push(p.i); if (d < 5) toss(p, nx, nz, 7.5 * k, 4.2 + 2.4 * k); else { p.vx += nx * 9 * k; p.vz += nz * 10 * k; tip(p, .8, 'sneeze'); } }); for (const c of S.coins) { const dx = c.x - B.x, dz = c.z - B.z; if (dz > 1.5 && Math.abs(dx) < dz) { c.vz += 5 + R() * 3; c.vy += 2 + R() * 2; c.vx += dx * .6; } } rain(9, 0, .5); gust(0, 1, 9, 5.5, A.by); }
    else if (A.spot === 'leg' && w && free(w)) { toss(w, Math.sin(A.a) * 1, Math.cos(A.a) * .25 + .5, 6.5, 9.5); who.push(w.i); rain(4, A.a); gust(Math.sin(A.a), Math.cos(A.a), 5.2, 3, A.by); }
    else if (A.spot === 'ear') { near(5.2, (p, nx, nz) => { if (Math.hypot(p.x - B.x - Math.sin(A.a) * 3.6, p.z - B.z - Math.cos(A.a) * 3.6) > 1.5) return; p.vx += nx * 2; tip(p, 1.25, 'slap'); who.push(p.i); }); for (const q of S.room) shake(q, .9, A.by); rain(5, A.a, 1.4); }
    else if (A.spot === 'belly') { near(5.4, (p, nx, nz) => { who.push(p.i); toss(p, nx, nz, 4.2, 5.4 + R() * 1.6); }); for (const q of S.room) shake(q, .55, A.by); rain(11, 0, 3.1); }
    else if (A.spot === 'tail') { near(5.6, (p, nx, nz, d) => { p.daze = 2.4; who.push(p.i); toss(p, nx, nz * .3 + .75, 4.6, 9.5 - d * .7); }); rain(3, Math.PI, .5); gust(0, -1, 6, 3.4, A.by); }
    emit('enough', { spot: A.spot, by: A.by, who });
  }
  // ---- things
  const shake = (q, v, by) => { if (q.st !== 'up') return; const a = R() * 6.28; q.wx += Math.sin(a) * v; q.wz += Math.cos(a) * v; if (by >= 0) q.by = by; };
  const gust = (nx, nz, r, v, by) => { for (const q of S.room) { const dx = q.x - B.x, dz = q.z - B.z, d = Math.hypot(dx, dz); if (d > r || (dx * nx + dz * nz) / d < .6) continue; hit(q, nx, nz, v * (1.1 - d / r * .6), by); } };
  function hit(q, nx, nz, v, by) { if (q.st === 'up') { q.wx += nx * v * .9; q.wz += nz * v * .9; } else if (THING[q.type].roll) { q.vx += nx * v * .8; q.vz += nz * v * .8; } q.by = by; }
  function fall(q) { const l = Math.hypot(q.lx, q.lz) || 1; q.st = 'fall'; q.ax = q.lx / l; q.az = q.lz / l; if (THING[q.type].big) { const dx = -q.x * .8, dz = T.room.door - 2.4 - q.z, d = Math.hypot(dx, dz) || 1; q.ax = dx / d; q.az = dz / d; }   /* the big ones fall into the middle, across the way out */ q.tilt = l; q.w = THING[q.type].big ? .22 : .8 + Math.hypot(q.wx, q.wz) * .6; if (THING[q.type].big) q.tilt = .1; q.t = 0; emit('tilt', { thing: q.type, id: q.i, by: q.by }); }
  function land(q) {
    const D = THING[q.type]; q.st = 'down'; q.tilt = 1.5708; q.t = 0; if (D.roll) { q.vx = q.ax * 2.6; q.vz = q.az * 2.6; } if (B.phase === 'sleep') { B.anger += D.noise; B.look = q.by >= 0 ? q.by : B.look; B.stir = 1; if (B.act.t > B.act.len) B.act = { spot: 'ear', lvl: 0, t: 0, len: .7, side: q.x > B.x ? 1 : -1, by: q.by, a: Math.atan2(q.x, q.z) }; } emit('crash', { thing: q.type, id: q.i, by: q.by, noise: D.noise });
    if (q.type === 'tower') for (let i = 0; i < 20; i++) { const k = .2 + i / 20 * .8; S.coins.push({ x: q.x + q.ax * q.h * k, y: .5, z: q.z + q.az * q.h * k, vx: (R() - .5) * 4 + q.ax * 2, vy: 2.5 + R() * 3, vz: (R() - .5) * 4 + q.az * 2, a: R() * 6.28, t: 0 }); }
    if (q.type === 'honey') { S.goo.push({ x: clamp(q.x + q.ax * 2.9, -T.room.x + 1.5, T.room.x - 1.5), z: clamp(q.z + q.az * 2.9, T.room.back + 1.5, T.room.door - 2), r: 0, to: 2.3 }); emit('goo', { by: q.by }); }
    // whoever stands where it falls
    for (const p of S.P) if (free(p)) for (let k = .4; k <= 1; k += .6 / Math.ceil(q.h)) if (Math.hypot(p.x - q.x - q.ax * q.h * k, p.z - q.z - q.az * q.h * k) < .65) { tip(p, 1, 'under'); break; }
    for (const o of S.room) if (o !== q && o.st === 'up') for (let k = .4; k <= 1; k += .6 / Math.ceil(q.h)) if (Math.hypot(o.x - q.x - q.ax * q.h * k, o.z - q.z - q.az * q.h * k) < o.r + .4) { hit(o, q.ax, q.az, 4.5, q.by); break; }
  }
  // honey: whoever stands in it wades, and he wades too. The lost metre is taken from the step just made
  let bx = 0, bz = 0; function wade() {
    for (const g of S.goo) { g.r += (g.to - g.r) * 1.6 * DT; for (const p of S.P) if (free(p) && Math.hypot(p.x - g.x, p.z - g.z) < g.r) { const f = Math.exp(-7 * DT); p.vx *= f; p.vz *= f; p.sticky = .3; } if (B.phase === 'hunt' && Math.hypot(B.x - g.x, B.z - g.z) < g.r + .9) { B.x = bx + (B.x - bx) * .42; B.z = bz + (B.z - bz) * .42; B.sticky = .3; } } bx = B.x; bz = B.z; for (const p of S.P) if (p.sticky > 0) p.sticky -= DT; if (B.sticky > 0) B.sticky -= DT;
  }
  function things() {
    for (const q of S.room) { const D = THING[q.type]; q.t += DT;
      if (q.st === 'up') { q.wx += (-q.lx * D.stiff - q.wx * 1.7) * DT; q.wz += (-q.lz * D.stiff - q.wz * 1.7) * DT; q.lx += q.wx * DT; q.lz += q.wz * DT; if (Math.hypot(q.lx, q.lz) > .42) fall(q); }
      else if (q.st === 'fall') { q.w += Math.sin(q.tilt) * 9 / Math.sqrt(q.h) * DT * (D.big ? .8 : 1.3); q.tilt += q.w * DT; if (q.tilt >= 1.5708) land(q); }
      else if (D.roll) { q.x = clamp(q.x + q.vx * DT, -T.room.x + q.r, T.room.x - q.r); q.z = clamp(q.z + q.vz * DT, T.room.back + q.r, T.room.door - q.r - .9); q.spin += Math.hypot(q.vx, q.vz) * DT / q.r; q.vx *= Math.exp(-.8 * DT); q.vz *= Math.exp(-.8 * DT); }
      // elbows, and the bear himself when he is up
      for (const p of S.P) { if (p.hat || p.y > q.h) continue; const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || .01, r = .33 + .25 * clamp(p.coins / 34) + q.r, low = q.st === 'down'; if (d >= r) continue; const nx = dx / d, nz = dz / d, v = Math.max(0, -(p.vx * nx + p.vz * nz)), sp = Math.hypot(p.vx, p.vz);
        if (low && !D.roll) { if (sp > 3.6 && p.down <= 0 && !p.fly && q.t > .5) { q.t = 0; tip(p, .7, 'trip'); } continue; } p.x += nx * (r - d) * .8; p.z += nz * (r - d) * .8; if (v > .25) { hit(q, -nx, -nz, Math.min(6, v * (p.fly || p.down > 0 ? 1.4 : .62)), p.i); if (low && D.roll && Math.hypot(q.vx, q.vz) > 2.4 && p.down <= 0 && !p.fly && q.t > 2.5) { q.t = 0; tip(p, .7, 'roll'); q.vx *= .3; q.vz *= .3; } } }
      if (B.phase === 'hunt') { const dx = q.x - B.x, dz = q.z - B.z, d = Math.hypot(dx, dz) || .01; if (d < 1.9 + q.r) hit(q, dx / d, dz / d, q.st === 'up' ? 7 : 1.2, B.look); }
    }
  }
  function step() {
    const A = B.act; A.t += DT; for (let k = 0; k < 8; k++) mem[k] = Math.max(0, mem[k] - DT / 16); if (!done && (B.phase === 'sleep' || B.phase === 'tell') && A.t >= HIT[A.spot]) { done = true; enough(A); } if (B.phase === 'hunt') done = true; for (const p of S.P) if (p.daze > 0) p.daze -= DT; things(); wade();
  }
  // THE WORSE IDEA: whoever pokes a THING instead of him. The gong wakes half the country and is never bored: the most gold in the room, and everybody knows who it was. The rest simply goes over
  function use(p) {
    let q = null, bd = 1.7; for (const o of S.room) { const d = Math.hypot(p.x - o.x, p.z - o.z) - o.r; if (d < bd && o.st !== 'fall') { bd = d; q = o; } } if (!q || B.phase !== 'sleep') return false; const nx = (q.x - p.x) / (bd + q.r || 1), nz = (q.z - p.z) / (bd + q.r || 1); q.by = p.i; q.used = S.t;
    if (q.type === 'gong' && q.st === 'up') { const again = clamp(1 - (S.t - (q.rang ?? -99)) / 9); q.rang = S.t; q.wx += nx * 1.1; q.wz += nz * 1.1; rain(Math.round(16 * (1 - again * .8)), 0, 3.1); B.anger += .20; B.look = p.i; B.stir = 1; B.act = { spot: 'ear', lvl: 1, t: 0, len: 1.2, side: q.x > B.x ? 1 : -1, by: p.i, a: Math.atan2(q.x, q.z) }; done = true; emit('gong', { i: p.i, by: p.i, id: q.i }); }
    else { hit(q, nx, nz, q.st === 'up' ? 4.6 : 3, p.i); emit('knock', { thing: q.type, i: p.i, id: q.i }); }
    return true;
  }
  return { poke, step, use };
}
// How fast the shop clock runs. The picture may be slow, the rule never knows: whoever drives the sim multiplies his real time by this. The last second before he is up is the slowest of the round, and then it snaps.
// Real time for the last second: a third of a second nothing moves, then they run, and just before he is up it goes slow once more. About two seconds in all, whatever T.tell says
export function pace(S) {
  const B = S.bear, A = B.act, L = T.tell; if (B.phase === 'tell') { const t = B.pt; return t < .05 ? .15 : t < L - .28 ? 1 : .38; } if (B.phase === 'hunt' && B.pt < .06) return .5; if (B.phase === 'wear' && B.pt < .16) return .3;
  if (A && A.lvl === 2 && A.t > HIT[A.spot] - .01 && A.t < HIT[A.spot] + .05) return .3; return 1;      // a blow one can feel
}
