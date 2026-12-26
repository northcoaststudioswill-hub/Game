// THE HAND "TAIL" (Dov). Pure numbers, fixed step 1/120, no picture. One stick, one button.
//   Ground: pressed, he jumps in the same step. Air: pressed, the tail snaps to the thing that is lit, he swings round it as long as he holds, let go and he flies on, forward and up, where the stick points.
//   Held for good he goes round and round: slow over the top, fast through the bottom, never hanging, never stopping. No press is ever empty: with nothing in reach the tail beats the air once.
export const T = { dt: 1 / 120, g: 30, fall: 34, run: 13, gather: 46, jump: 14.8, leap: 2.5,   // m/s² up and down, m/s on foot, m/s² to get there; the jump, and what it gives forward
  reach: 19, len: [4.6, 6.8], snap: 9, soft: 16, clear: 1.5,             // m the tail reaches; how long it stays when it is tight; how hard it pulls him onto the circle (1/s); m of air under his feet at the lowest point
  low: 20, top: 34, drive: 9, side: 7, heavy: .80,                       // speed through the bottom, at least and at most; what the way down gives him (m/s in a second); how hard the swing turns into the plane of the stick (1/s); how much of the bottom speed the way up may eat
  out: [22, 50], give: 1.6, best: [12, 30], high: [46, 66], extra: 1.6,        // degrees above the horizon at which he may leave; m/s on top; the two hearts: flat = fast (JUNO counted it), high = up to what hangs above; what each gives more
  bend: 40, air: 16, early: .16, coyote: .1, again: .45 };     // degrees the stick may bend him as he lets go; steering in the air m/s²; a press too soon waits so long; still a jump after an edge; before the same thing is lit again
const H = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v, R = Math.PI / 180, wrap = a => a - Math.PI * 2 * Math.round(a / Math.PI / 2);
export function createTail(world, o = {}) {
  const P = { ...T, ...o }, h = world.h, K = () => world.hooks, S = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, speed: 0, dir: 0, ground: true, hold: false, state: 'run', hook: null, aim: null, rope: 0, len: 0, a: 0, turns: 0, t: 0, since: 9, chain: 0, ev: [], P };
  let was = false, wait = 9, off = 9, last = -1, lastT = 9, beats = 3, down = 0, L = 5, Vb = 20, came = 0, kept = false, D = [0, -1], hi = -1, mark = 0;
  S.reset = (x = 0, z = 0, dir = 0) => { Object.assign(S, { x, z, y: h(x, z), vx: 0, vy: 0, vz: 0, speed: 0, dir, ground: true, state: 'run', hook: null, aim: null, rope: 0, chain: 0, turns: 0, since: 9 }); S.ev.length = 0; was = false; wait = 9; last = -1; lastT = 9; beats = 3; };
  const say = (n, m) => S.ev.push({ n, x: S.x, y: S.y, z: S.z, ...m });
  // whoever comes from the ground (low) is helped back up: the tail reaches further, and further aside
  // the best thing ahead of the stick: near the way he goes, neither under his nose nor at the end of the tail, rather above him. What is lit stays lit until something is clearly better
  function choose(x, y, z, d) { const low = S.chain === 0; let b = null, bs = low ? -1.1 : -.35; const A = K(); for (let i = 0; i < A.length; i++) { const q = A[i]; if (i === last && lastT < P.again || i === hi) continue; const dx = q.x - x, dy = q.y - y, dz = q.z - z, fl = H(dx, dz), l = H(fl, dy); if (l > (low ? P.reach + 5 : P.reach) || l < 1 || dy < -11 || dy < 1 && fl < 4 - dy * .35) continue; const al = fl < .5 ? 1 : (dx * d[0] + dz * d[1]) / fl; if (al < (low ? -.1 : .3)) continue; const s = al * 1.5 - Math.abs(fl - 9.5) / 9 + cl(dy, -2, 5) * .06 - 1 + (S.aim && S.aim.i === i ? .22 : 0); if (s > bs) { bs = s; b = i; } } return b === null ? null : { x: A[b].x, y: A[b].y, z: A[b].z, i: b }; }
  // how low may he hang here: the highest ground under the whole swing
  const floor = (q, d) => { let m = -1e9; for (let k = -7; k <= 9; k += 2) m = Math.max(m, h(q.x + d[0] * k, q.z + d[1] * k) - Math.max(0, Math.abs(k) - 3) * .45); return m; };
  function grab(q) { hi = q.i; S.hook = { x: q.x, y: q.y, z: q.z, i: q.i }; S.state = 'swing'; S.ground = false; S.turns = 0; S.a = Math.atan2((S.x - q.x) * D[0] + (S.z - q.z) * D[1], q.y - S.y); const d = H(S.x - q.x, S.y - q.y, S.z - q.z), sp = H(S.vx, S.vy, S.vz); L = Math.max(1.4, Math.min(cl(d * .62, P.len[0], P.len[1]), q.y - floor(q, D) - P.clear)); Vb = cl(Math.max(sp, H(S.vx, S.vz) + 2), P.low, P.top); S.rope = d; S.len = L; mark = 0; came = sp; kept = false; beats = 3; S.chain++; say('snap', { i: q.i, far: d }); }
  function let_() { // forward and up, whatever he did
    const el = S.a * 180 / Math.PI, e = (el > 125 ? 38 : cl(el, P.out[0], P.out[1])) * R * cl((el + 25) / 45, .12, 1), good = el >= P.best[0] && el <= P.best[1], high = el >= P.high[0] && el <= P.high[1], full = cl((el - 2) / 20, 0, 1), now = H(S.vx, S.vy, S.vz),
      // what he swung is what he gets. Let go before the bottom and the tail only slipped: no more than he came with, and hardly any height
      slip = Math.min(now, came) * .82, v = slip + (Math.min(P.top + 1, Math.max(now, Vb * .92) + P.give + (good ? P.extra : 0)) - slip) * full; S.vx = D[0] * Math.cos(e) * v; S.vz = D[1] * Math.cos(e) * v; S.vy = Math.sin(e) * v + (high ? P.extra * 1.5 : 0); last = hi; lastT = 0; hi = -1; S.hook = null; S.state = 'air'; S.rope = 0; S.since = 0; off = 9; say('let', { angle: el, good, high, speed: v }); }
  S.step = (I, dt = P.dt) => {
    S.t += dt; S.since += dt; lastT += dt; const m = Math.min(1, H(I.x, I.z)), press = I.a && !was; was = S.hold = !!I.a; wait = press ? 0 : wait + dt; const hv = H(S.vx, S.vz);
    // where he wants to go: the stick, else the way he flies
    { let w = m > .25 ? Math.atan2(I.x, -I.z) : S.dir; if (S.state === 'swing') { const d = wrap(w - S.dir), r = 2.6 * dt; S.dir = wrap(S.dir + cl(d, -r, r)); } else if (m > .25) { const d = wrap(w - S.dir), r = (S.ground ? 9 : 5) * dt; S.dir = wrap(S.dir + cl(d, -r, r)); } D[0] = Math.sin(S.dir); D[1] = -Math.cos(S.dir); }
    if (S.state === 'swing') {
      const q = S.hook; if (!I.a) { let_(); } else {
        let rx = S.x - q.x, ry = S.y - q.y, rz = S.z - q.z, r = H(rx, ry, rz) || .01, f = rx * D[0] + rz * D[1], sx = -D[1], sz = D[0], s = rx * sx + rz * sz;                                          // f forward of the thing, s beside the plane
        const an = Math.atan2(f, -ry); if (an - S.a < -4) S.turns++; S.a = an;
        // which way round: always forward through the bottom. What he brought along bends into it within a tenth of a second
        const tf = Math.cos(an), ty = Math.sin(an), up = r * (1 - Math.cos(an)), eat = Math.min(P.g * 2 * up, P.heavy * Vb * Vb * (1 - Math.cos(an)) / 2), V = Math.sqrt(Math.max(9, Vb * Vb - eat));
        const back = an < -1.75 || an > Math.PI - .2 && S.turns === 0 && S.since < 0, pull = cl((L - r) * P.snap, -Math.max(24, came + 7), 12), near = cl(1 - (r - L) / 5, .25, 1);                                                       // still far out he comes in rather than round
        let wf = tf * V * near + f / r * pull, wy = ty * V * near + ry / r * pull, ws = cl(-s * P.side, -17, 17); if (an < -1.35 && S.turns === 0) { const qx = -L * .8 - f, qy = -L * .55 - ry, l = H(qx, qy) || 1, c = Math.max(V, 22); wf = qx / l * c; wy = qy / l * c; if (wf < V * .35) { wf = V * .35; } }   // from above the tail pulls him down behind it, always a little forward, and then he swings
        const k = 1 - Math.exp(-dt * (P.soft + (55 - P.soft) * Math.min(1, mark / .22))); mark += dt; const vf = S.vx * D[0] + S.vz * D[1], vs = S.vx * sx + S.vz * sz; const nf = vf + (wf - vf) * k, ns = vs + (ws - vs) * (1 - Math.exp(-dt * 18)); S.vy += (wy - S.vy) * k; S.vx = D[0] * nf + sx * ns; S.vz = D[1] * nf + sz * ns;
        { const v = H(S.vx, S.vy, S.vz), c = 42; if (v > c) { S.vx *= c / v; S.vy *= c / v; S.vz *= c / v; } } S.x += S.vx * dt; S.y += S.vy * dt; S.z += S.vz * dt; const g = h(S.x, S.z) + .35; if (S.y < g) { S.y = g; if (S.vy < 0) S.vy = 0; L = Math.max(1.2, L - 6 * dt); say('graze'); } S.rope = H(S.x - q.x, S.y - q.y, S.z - q.z); if (an > -1.4 && an < .3 && S.turns === 0) Vb = Math.min(P.top, Vb + P.drive * dt); if (S.turns) Vb += (24 - Vb) * dt; } }
    else {
      S.aim = null; const hang = wait < P.early && I.a;
      if (S.ground) { S.chain = 0; beats = 3; off = 0; const want = P.run * m, a = hv < want ? P.gather : m < .2 ? 30 : 9, v = hv < want ? Math.min(want, hv + a * dt) : Math.max(want, hv - a * dt); S.vx = D[0] * v; S.vz = D[1] * v; S.x += S.vx * dt; S.z += S.vz * dt; const g = h(S.x, S.z), rise = (g - S.y) / dt; if (g < S.y - .02 - Math.max(0, v) * dt * .9) { S.ground = false; S.state = 'air'; S.vy = Math.min(0, S.vy); } else { S.vy = cl(rise, -20, 14); S.y = g; } }
      down = S.ground ? down + dt : 0; if ((S.ground || off < P.coyote && S.vy < 1) && (wait < P.early || I.a && down > .07)) { wait = 9; const hv = H(S.vx, S.vz), cap = P.run + P.leap, v = hv > cap ? hv - (hv - cap) * .6 : Math.min(hv + P.leap, cap); S.vx = D[0] * v; S.vz = D[1] * v; S.vy = P.jump + cl(S.vy, 0, 6) * .5; S.ground = false; S.state = 'air'; off = 9; S.since = 0; kept = true; say('jump', { speed: v }); }
      if (!S.ground) { off += dt; S.vy -= (S.vy > 0 ? P.g : P.fall) * dt * (S.hold && S.vy > 0 && S.chain === 0 ? .8 : 1); if (S.vy < -30) S.vy = -30;
        // in the air the stick bends the way, never brakes it
        if (m > .25) { const v = H(S.vx, S.vz), c = Math.atan2(S.vx, -S.vz), d = wrap(S.dir - c), n = c + cl(d, -P.air / Math.max(6, v) * dt * 1.6, P.air / Math.max(6, v) * dt * 1.6), w = v < 8 ? v + P.air * dt : v; S.vx = Math.sin(n) * w; S.vz = -Math.cos(n) * w; }
        S.x += S.vx * dt; S.y += S.vy * dt; S.z += S.vz * dt; const g = h(S.x, S.z); if (S.y <= g) { S.y = g; S.ground = true; S.state = 'run'; say('land', { into: -S.vy, speed: H(S.vx, S.vz) }); S.vy = 0; } }
    }
    // what is lit: in a swing already the next one, from where he will let go
    if (S.state === 'swing') S.aim = choose(S.hook.x + D[0] * L * .7, S.hook.y - L * .5, S.hook.z + D[1] * L * .7, D); else S.aim = choose(S.x, S.y, S.z, D);
    // whoever keeps the button down as he jumps, is caught at the top of his leap: one long press is already a swing
    if (!I.a) kept = false; if (S.state === 'air' && I.a && (wait < P.early || kept && (S.vy < 7 || S.chain) && S.aim)) { if (S.aim) { wait = 9; grab(S.aim); } else if (press && beats > 0) { S.vy = Math.max(S.vy, 0) * .4 + 2.5 * beats; beats--; kept = true; say('flick', { left: beats }); } }
    S.speed = H(S.vx, S.vz); return S;
  };
  return { S, step: S.step, reset: S.reset, P };
}
