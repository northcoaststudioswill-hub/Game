/* PLAYER: the camera he is followed by. The aim is that nobody ever thinks about it.
   Five ideas do the work:
   1. It follows a soft point over his shoulder, and everything about it (distance, height, shoulder, field) is eased, never set.
   2. It feels ahead. Rays fan out either side of the line to the lens, so it has begun to come in before a wall is in the way, and there is
      nothing left to jump. The straight line itself is a hard stop: it is never inside a wall, not for one frame.
   3. With no room behind it rides up; with none above it steps to the side; and if the wall is on his right it looks over his left shoulder.
   4. A thin thing (a sign, a pipe, an awning's edge) is let past, the way a film lets a lamp post cross the picture. Only if it stays between
      them does the camera go round it or come in.
   5. It never fights the hand that holds it. Tips and turns of its own wait until the player has left the stick alone, and stop when he has not.
   The picture is drawn between two steps, so it turns as smoothly on a fast screen as on a slow one. */
import { turnTo } from '../core/game.js';
const FAN = [0.08, 0.16, 0.25, 0.35, 0.46], CONE = 0.2, GAP = 0.18, ease = k => k * k * (3 - 2 * k), DEG = Math.PI / 180, TRY = [0.15, 0.3, -0.14, 0.45, -0.3, 0.6], WET = { dist: 2.5, side: 0.62, high: 1.42, fov: 46, pitch: 0.36 };
export function makeCamera(game, P, s, C) {
  const { input, world, cam, bus, settings } = game, b = P.body; let zones = [], shoulder = 1, zone = null, first = true, turned = 0, rigWas = '', kept = false, fwd = 0; const N = { behind: 0, stuck: 0, near: 0, swing: 0, k: 1, spin: 0, tip: 0, drop: 0, swap: 0, wait: 0 };
  /* everything the picture is made of, as it was a step ago: for drawing between two steps */
  const was = new Float64Array(12), keep = () => { was[0] = V.cx; was[1] = V.cy; was[2] = V.cz; was[3] = V.reach; was[4] = V.side; was[5] = V.high; was[6] = V.fov; was[7] = V.ly; was[8] = V.sink; was[9] = V.ex; was[10] = V.ez; };
  const V = {
    yaw: 0, pitch: 0.15, pyaw: 0, ppitch: 0.15, home: 0.15, sinceLook: 9, sinceTilt: 9, target: null, inside: false, kind: '', dist: 3.5, want: 3.5, lift: 0, water: 0, attend: 0, rush: 0, fight: 0, hardest: 9,
    cx: 0, cy: 0, cz: 0, reach: 3.5, side: 0.42, high: 1.5, fov: 52, lx: 0, ly: 0, lz: 0, sink: 0, ex: 0, ez: 0,
    /* before he moves: turn the eye, so that "forward" this step is already the new forward */
    look(dt, hands) {
      V.pyaw = V.yaw; V.ppitch = V.pitch; if (!hands) return;
      const x = input.lookX, y = input.lookY; if (x || y) V.sinceLook = 0; else V.sinceLook += dt; if (y > 0.004 || y < -0.004) V.sinceTilt = 0; else V.sinceTilt += dt; V.yaw -= x; V.pitch = Math.max(-0.7, Math.min(1.05, V.pitch + y));
    },
    /* what "up" on the stick means. In somebody's staged shot it is away from the lens; but a cut never turns a stick that is already pushed over */
    forward(push) { const f = cam.id === 'fixed' ? cam.yaw() : V.yaw; if (cam.id !== rigWas) { kept = rigWas !== '' && push > 0.2 && Math.abs(turnTo(fwd, f)) > 0.3; rigWas = cam.id; } if (push < 0.2) kept = false; if (!kept) fwd = f; return fwd; },
    /* after he has moved */
    follow(dt) {
      keep(); const air = b.state === 'fall', k = 1 - Math.exp(-(V.kind === 'minute' ? 9 : 13) * dt), rush = air ? 1 : Math.max(0, V.rush - dt * 2.2), up = 1 - Math.exp(-((b.state === 'climb' || b.state === 'over' ? 9 : 7) + rush * 9) * dt); V.rush = rush;
      V.cx += (b.x - V.cx) * k; V.cz += (b.z - V.cz) * k; V.cy += (b.y + (air ? b.vy * 0.045 : 0) - V.cy) * up;
      /* a little of where he is going, so there is more street in front of him than behind */
      const v = Math.sqrt(b.vx * b.vx + b.vz * b.vz), q = 1 - Math.exp(-2.6 * dt), a = v > 2.2 ? 0.075 : 0; V.lx += (b.vx * a - V.lx) * q; V.lz += (b.vz * a - V.lz) * q;
      N.drop += (-V.ly * 170 - N.drop * 19) * dt; V.ly += N.drop * dt;   // the knees of the camera
    },
    dip(hit) { if (settings.get('motion') !== 'less') N.drop -= Math.min(4, hit * 0.28); },
    /* no sliding: he has been put somewhere */
    snap() { kept = false; rigWas = ''; V.cx = b.x; V.cy = b.y; V.cz = b.z; V.lx = V.ly = V.lz = 0; N.drop = 0; V.pyaw = V.yaw; V.ppitch = V.pitch; first = true; V.lift = 0; keep(); },
    reset() { zone = null; N.behind = N.stuck = 0; V.target = null; V.water = V.attend = V.fight = 0; V.sinceLook = V.sinceTilt = 9; V.pitch = V.home; V.inside = false; shoulder = 1; turned = 0; N.tip = 0; }
  };
  /* places on the map with their own idea of how far back and how high */
  bus.on('world.loaded', () => { zones = (world.map.camera || []).filter(z => z.zone).map(z => ({ id: z.id, x: z.zone.x, z: z.zone.z, y: z.zone.y || null, dist: z.dist, high: z.high, pitch: z.pitch === undefined ? undefined : z.pitch * DEG, on: z.id === 'climb' ? 'climb' : z.id === 'ledge' ? 'ledge' : '' })); zone = null; });
  function where() { for (let i = 0; i < zones.length; i++) { const z = zones[i]; if (b.x < z.x[0] || b.x > z.x[1] || b.z < z.z[0] || b.z > z.z[1] || (z.y && (b.y < z.y[0] || b.y > z.y[1]))) continue; if (z.on === 'climb' && b.state !== 'climb') continue; if (z.on === 'ledge') { let ok = false; for (let k = 0; k < world.ledges.length; k++) if (Math.abs(world.ledges[k].a[1] - b.y) < 0.35) ok = true; if (!ok) continue; } return z; } return null; }

  /* ---------- how far back is there room? From the shoulder, along a cone as wide as the picture's edge. Two answers from one line: to the first
     thing that is really there (T[0]) and to the first thin one (T[1]). Reads the same boxes everything else stands on (world/collide.js);
     what can be seen through does not count at all */
  const o = { x: 0, y: 0, z: 0 }, slight = []; const probe = { x: 0, y: 0, z: 0 };
  const Q = new Float64Array(7), T = new Float64Array(3), A = new Float64Array(4);           // numbers in typed arrays, so that asking sixty times a second leaves nothing behind
  function cast() {
    const ox = Q[0], oy = Q[1], oz = Q[2], dx = Q[3], dy = Q[4], dz = Q[5], max = Q[6], S = world.solids, d = S.d; let a = max, t = max;
    for (let i = 0; i < S.n; i++) {
      if (S.off[i] || S.open[i]) continue; const q = i * 9, far = slight[i] ? t : a, bx = ox - d[q], bz = oz - d[q + 2], rr = d[q + 8] + far; if (bx > rr || bx < -rr || bz > rr || bz < -rr) continue; const c = d[q + 6], s = d[q + 7], lx = bx * c - bz * s, lz = bx * s + bz * c, vx = dx * c - dz * s, vz = dx * s + dz * c; let lo = 0, hi = far, u, w;
      if (vx < 1e-9 && vx > -1e-9) { if (lx > d[q + 3] || lx < -d[q + 3]) continue; } else { u = (-d[q + 3] - lx) / vx; w = (d[q + 3] - lx) / vx; if (u > w) { const x = u; u = w; w = x; } if (u > lo) lo = u; if (w < hi) hi = w; if (lo > hi) continue; }
      if (vz < 1e-9 && vz > -1e-9) { if (lz > d[q + 5] || lz < -d[q + 5]) continue; } else { u = (-d[q + 5] - lz) / vz; w = (d[q + 5] - lz) / vz; if (u > w) { const x = u; u = w; w = x; } if (u > lo) lo = u; if (w < hi) hi = w; if (lo > hi) continue; }
      if (dy < 1e-9 && dy > -1e-9) { if (oy < d[q + 1] || oy > d[q + 4]) continue; } else { u = (d[q + 1] - oy) / dy; w = (d[q + 4] - oy) / dy; if (u > w) { const x = u; u = w; w = x; } if (u > lo) lo = u; if (w < hi) hi = w; if (lo > hi) continue; }
      if (slight[i]) t = lo; else a = lo;
    }
    T[0] = a; T[1] = t;
  }
  const line = (ox, oy, oz, dx, dy, dz, max) => { Q[0] = ox; Q[1] = oy; Q[2] = oz; Q[3] = dx; Q[4] = dy; Q[5] = dz; Q[6] = max; cast(); return T[0]; };
  /* a small ball pushed out of anything really there */
  function nudge(p, r) {
    const S = world.solids, d = S.d; for (let i = 0; i < S.n; i++) {
      if (S.off[i] || S.open[i] || slight[i]) continue; const q = i * 9; if (d[q + 4] <= p.y - r || d[q + 1] >= p.y + r) continue; const bx = p.x - d[q], bz = p.z - d[q + 2], R = d[q + 8] + r; if (bx > R || bx < -R || bz > R || bz < -R) continue;
      const c = d[q + 6], s = d[q + 7], lx = bx * c - bz * s, lz = bx * s + bz * c, hx = d[q + 3], hz = d[q + 5], cx = Math.max(-hx, Math.min(hx, lx)), cz = Math.max(-hz, Math.min(hz, lz)); let px = lx - cx, pz = lz - cz; const m = px * px + pz * pz; if (m >= r * r) continue;
      if (m > 1e-12) { const l = Math.sqrt(m), k = (r - l) / l; px *= k; pz *= k; } else { const ex = hx - Math.abs(lx), ez = hz - Math.abs(lz); if (ex < ez) { px = (ex + r) * (lx < 0 ? -1 : 1); pz = 0; } else { pz = (ez + r) * (lz < 0 ? -1 : 1); px = 0; } } p.x += px * c + pz * s; p.z += -px * s + pz * c;
    }
  }
  V.line = line; V.T = { get solid() { return T[0]; }, get thin() { return T[1]; } }; V.slight = slight;
  bus.on('world.loaded', () => { slight.length = 0; const S = world.solids; for (let i = 0; i < S.n; i++) slight[i] = S.d[i * 9 + 3] <= 0.14 || S.d[i * 9 + 5] <= 0.14 || S.d[i * 9 + 4] - S.d[i * 9 + 1] <= 0.12; });
  /* ray: from the shoulder o, back along yaw A[0] and pitch A[1], as far as A[2]. The answer is T[2] */
  function ray() { const yaw = A[0], pitch = A[1], cp = Math.cos(pitch), far = A[2] + GAP; Q[0] = o.x; Q[1] = o.y; Q[2] = o.z; Q[3] = -Math.sin(yaw) * cp; Q[4] = Math.sin(pitch); Q[5] = -Math.cos(yaw) * cp; Q[6] = far; cast(); T[2] = (N.stuck > 0 ? Math.min(T[0], T[1]) : T[0]) - GAP; }
  const clear = (yaw, pitch) => { const far = A[2] = V.want; A[0] = yaw; A[1] = pitch; ray(); let d = T[2]; const w = CONE / far, h = w * 0.62; for (let i = 0; i < 4 && d > 0; i++) { A[0] = yaw + (i & 1 ? w : -w); A[1] = pitch + (i & 2 ? h : -h); ray(); if (T[2] < d) d = T[2]; } return d > 0 ? d : 0; };
  const toward = (v, t, r, dt) => v + (t - v) * (1 - Math.exp(-r * dt));

  /* The step is cut into short pieces on purpose: a browser makes short functions fast at once, and long ones late. E is what they hand each other. */
  const E = { v: 0, own: 0, pitch: 0, side: 0, mx: 0, mz: 0, y: 0, sy: 0, cy: 1, pt: 0, soft: 0, solid: 0, quiet: true, minute: false };
  function drive(kind, dt) {
    V.kind = kind; E.minute = kind === 'minute'; E.v = Math.sqrt(b.vx * b.vx + b.vz * b.vz); E.quiet = V.sinceLook > (input.device === 'keys' ? 1.1 : 0.7); wish(dt); V.yaw += N.swing; N.swing = 0; lead(dt); middle(dt); over(dt); room(dt); E.pt = Math.min(1.12, V.pitch + V.lift); lines(); ahead(dt); come(dt);
    if (first) { keep(); first = false; }
  }
  /* what it would like, before anybody asks about walls */
  function wish(dt) {
    const M = game.mode.now, minute = E.minute, wet = !minute && M === 'street' ? game.minute.look || 0 : 0, slow = M === 'street' && input.held('attend'), f = V.target, less = settings.get('motion') === 'less'; V.water = toward(V.water, wet > 0 ? 1 : 0, 3, dt); V.attend = toward(V.attend, slow && !wet ? 1 : 0, 6, dt); V.fight = toward(V.fight, M === 'fight' ? 1 : 0, 2.2, dt); zone = where();
    let dist = minute ? 2.55 : 3.45, side = minute ? 0.46 : 0.42, high = minute ? 1.47 : 1.5, fov = minute ? 47 : 52, pitch = V.home, own = 0;
    if (!minute) { const r = Math.max(0, Math.min(1, (E.v - 2) / 3)); dist += r * 0.35 + (s.sprint ? 0.25 : 0); if (!less) fov += r * 1.5 + (s.sprint ? 3.5 : 0); }
    if (zone) { if (zone.dist) dist = zone.dist; if (zone.high) high = zone.high; if (zone.pitch !== undefined) { pitch = zone.pitch; own = 1; } }
    if (b.state === 'climb') { dist = Math.max(dist, 3.1); side = 0.55; if (!own) { pitch = -0.14; own = 1; } if (b.vy < -0.5 || C.flip) pitch = 0.42; } if (b.state === 'hang') { pitch = 0.5; own = 1; dist = 3; }
    dist += V.fight * 1.15; side -= V.fight * 0.12; dist -= V.attend * 1.05; side += V.attend * 0.12; fov -= V.attend * 9; high += V.attend * 0.04;
    if (V.water > 0.01) { const k = V.water; dist += (WET.dist - dist) * k; side += (WET.side - side) * k; high += (WET.high - high) * k; fov += (WET.fov - fov) * k; pitch = WET.pitch; own = Math.max(own, k); }
    /* no room behind him: further out over his shoulder, so it is the place you see and not his collar */
    N.near = toward(N.near, Math.max(0, Math.min(1, (1.7 - V.reach) / 1.1)), 5, dt); side += N.near * 0.2; high += N.near * 0.08; fov += N.near * 5;
    if (f) dist += Math.min(1.1, Math.hypot(f.x - b.x, f.z - b.z) * 0.2); if (cam.three.aspect < 1) { dist *= 1.35; fov += 10; side *= 0.6; }
    V.want = first ? dist : toward(V.want, dist, 3.2, dt); V.high = first ? high : toward(V.high, high, 4, dt); V.fov = first ? fov : toward(V.fov, fov, V.attend > 0.02 ? 6 : 3, dt); E.side = side; E.pitch = pitch; E.own = own;
  }
  /* its own ideas about where to look, when nobody is telling it */
  function lead(dt) {
    const f = V.target, st = b.state, quiet = E.quiet, level = V.sinceTilt > (input.device === 'keys' ? 1.1 : 0.7);   // looking round is not looking up: only that keeps the picture tipped
    if (E.own) { N.tip = 1; if (level) V.pitch = toward(V.pitch, E.pitch, st === 'climb' ? 2.4 : 1.7, dt); } else if (N.tip > 0 && level) { V.pitch = toward(V.pitch, V.home, 1.6, dt); if (Math.abs(V.pitch - V.home) < 0.02) N.tip = 0; } else if (V.sinceTilt === 0) N.tip = 0;
    if (st === 'hang' || (st === 'over' && C.lowering())) { const a = Math.atan2(-C.hx, -C.hz), d = turnTo(a, V.yaw), t = a + Math.max(-0.75, Math.min(0.75, d)); if (V.sinceLook > 0.3 || V.reach < 1) V.yaw += turnTo(V.yaw, t) * (1 - Math.exp(-4.5 * dt)); }
    else if (st === 'climb' && quiet) V.yaw += turnTo(V.yaw, Math.atan2(-C.nx, -C.nz) + (zone ? 0.32 : 0.2) * shoulder) * (1 - Math.exp(-2.2 * dt));
    else if (f) { const sep = Math.hypot(f.x - b.x, f.z - b.z); if (V.sinceLook > 0.35) V.yaw += turnTo(V.yaw, Math.atan2(f.x - b.x, f.z - b.z) + 0.16 * shoulder) * (1 - Math.exp(-3 * Math.min(1, sep / 2.4) * (V.reach < 1.6 ? 0.2 : 1) * dt)); }
    else if (quiet && input.device !== 'keys' && E.v > 1.5 && st === 'walk') { const d = turnTo(V.yaw, b.yaw), w = Math.abs(d) < 2.3 ? Math.sin(Math.min(Math.PI / 2, Math.abs(d))) * Math.sign(d) : 0; V.yaw += w * 1.05 * (E.v / 5) * dt; if (!E.own) V.pitch = toward(V.pitch, V.home, 0.5, dt); }
  }
  /* the middle of the picture: him, or him and the men he is up against; and never a point he could not lean over to himself */
  function middle(dt) {
    let mx = V.cx + V.lx, mz = V.cz + V.lz;
    if (V.fight > 0.01) { const L = game.fight.men; let n = 0, ax = 0, az = 0; if (L) for (let i = 0; i < L.length; i++) { const m = L[i].body; if (!m || L[i].state === 'down') continue; const d = Math.hypot(m.x - b.x, m.z - b.z); if (d < 9) { n++; const q = 1 / Math.max(1, d / 3); ax += (m.x - b.x) * q; az += (m.z - b.z) * q; } } n = n || 1; V.fx = toward(V.fx, ax / n * 0.2, 2.5, dt); V.fz = toward(V.fz, az / n * 0.2, 2.5, dt); mx += V.fx * V.fight; mz += V.fz * V.fight; }
    /* what is wanted beyond him is let out slowly, taken in early, and only goes where there is air on both sides of it */
    const dx = mx - b.x, dz = mz - b.z, d = Math.sqrt(dx * dx + dz * dz), y = V.cy + V.high; let soft = 1, k = 1;
    if (d > 0.02) { const ux = dx / d, uz = dz / d, hx = b.x + b.vx * 0.16, hz = b.z + b.vz * 0.16; for (let i = -1; i <= 1; i++) soft = Math.min(soft, Math.max(0, line(hx - uz * i * 0.26, y, hz + ux * i * 0.26, ux, 0, uz, d + 0.3) - 0.3) / d); k = Math.min(1, Math.max(0, line(b.x, y, b.z, ux, 0, uz, d + 0.13) - 0.13) / d); }
    N.k = first ? soft : toward(N.k, soft, soft < N.k ? 11 : 4, dt); k = Math.min(k, N.k); E.mx = b.x + dx * k; E.mz = b.z + dz * k;
  }
  /* which shoulder, and how far out: from over his head, sideways, as far as there is room */
  function over(dt) {
    const mx = E.mx, mz = E.mz, sy = E.sy = Math.sin(V.yaw), cy = E.cy = Math.cos(V.yaw), y = V.cy + V.high, side = E.side; let r = Math.max(0, line(mx, y, mz, -cy, 0, sy, 1.4) - 0.26), l = Math.max(0, line(mx, y, mz, cy, 0, -sy, 1.4) - 0.26); if (E.v > 1.2) for (let i = 1; i <= 2; i++) { const t = i * 0.1, x = mx + b.vx * t, z = mz + b.vz * t; if (line(mx, y, mz, b.vx / E.v, 0, b.vz / E.v, E.v * t + 0.15) < E.v * t + 0.15) break; r = Math.min(r, Math.max(0, line(x, y, z, -cy, 0, sy, 1.4) - 0.26) + i * 0.14); l = Math.min(l, Math.max(0, line(x, y, z, cy, 0, -sy, 1.4) - 0.26) + i * 0.14); }
    const here = shoulder > 0 ? r : l, there = shoulder > 0 ? l : r;
    N.swap = here < 0.14 && there > side - 0.02 ? N.swap + dt * 1.8 : here < 0.55 && there > here + 0.4 && V.sinceLook > 0.3 ? N.swap + dt : 0; if (N.swap > 0.8 || (first && N.swap > 0)) { shoulder = -shoulder; N.swap = 0; }
    const w = shoulder > 0 ? Math.min(side, r) : -Math.min(side, l); V.side = Math.max(-l, Math.min(r, first ? w : toward(V.side, w, Math.abs(w) < Math.abs(V.side) && w * V.side > 0 ? 14 : 3.2, dt)));
    const x = mx - cy * V.side, z = mz + sy * V.side; probe.x = x; probe.z = z; probe.y = y; nudge(probe, 0.2); const k = first ? 1 : 1 - Math.exp(-22 * dt); probe.x = x + V.nx + (probe.x - x - V.nx) * k; probe.z = z + V.nz + (probe.z - z - V.nz) * k; nudge(probe, 0.12); o.x = probe.x; o.z = probe.z; o.y = y; V.nx = o.x - x; V.nz = o.z - z; V.ox = mx - V.cx + V.nx; V.oz = mz - V.cz + V.nz;
  }
  /* room behind? ride up, or duck under what hangs there, or step round */
  function room(dt) {
    const want = V.want, p0 = V.pitch + V.lift, cp = Math.cos(p0); line(o.x, o.y, o.z, -E.sy * cp, Math.sin(p0), -E.cy * cp, want + GAP); N.behind = T[1] < V.reach + 0.05 ? N.behind + dt : 0; if (N.behind > 0.45) N.stuck = 0.7; else if (T[1] >= want) N.stuck -= dt;   // something thin has been between them for half a second: now it counts
    const hard = clear(V.yaw, V.pitch), enough = Math.min(want, 2.1); let lift = 0;
    if (hard < enough) { let best = hard; for (let i = 0; i < TRY.length; i++) { const q = V.pitch + TRY[i]; if (q > 1.12 || q < -0.5) continue; const c = clear(V.yaw, q); if (c > best + 0.2 && c > 1.25) { best = c; lift = TRY[i]; } if (c >= enough) break; } if (hard < 1.4 && V.sinceLook > (input.device === 'keys' ? 0.9 : 0.25)) round(want, dt); else turned = 0; } else turned = 0;
    V.lift = first ? lift : toward(V.lift, lift, Math.abs(lift) > Math.abs(V.lift) ? 9 : 1.8, dt); if (Math.abs(V.lift) < 0.002) V.lift = 0;
  }
  function round(want, dt) { let t = 0; for (let i = 1; i <= 7 && !t; i++) for (let j = -1; j <= 1 && !t; j += 2) { const g = j * (turned || 1); if (clear(V.yaw + g * i * 0.24, V.pitch) > 1.9) t = g; } turned = t; if (t) N.swing = t * 1.5 * dt * Math.min(1, (V.sinceLook - 0.2) * 1.5); }
  /* the straight line, then what is coming either side of it */
  function softer(k) { A[2] = V.want; ray(); const c = T[2], want = V.want; if (c < want) { const q = c + (want - c) * k; if (q < E.soft) E.soft = q; } }
  function lines() {
    const pt = E.pt; E.solid = E.soft = clear(V.yaw, pt); if (N.stuck > 0) { const k = N.stuck; N.stuck = 0; E.solid = clear(V.yaw, pt); N.stuck = k; }
    for (let i = 0; i < FAN.length; i++) { const k = ease(FAN[i] / 0.56); A[0] = V.yaw - FAN[i]; A[1] = pt; softer(k); A[0] = V.yaw + FAN[i]; softer(k); } A[0] = V.yaw; A[1] = pt + 0.13; softer(0.35); A[1] = pt + 0.27; softer(0.7);
  }
  /* and what will be, where he is about to be */
  function ahead(dt) {
    const v = E.v; N.spin = first ? 0 : toward(N.spin, turnTo(V.pyaw, V.yaw) / dt, 12, dt); const drop = b.state === 'fall' ? b.vy : 0; if (v < 1.2 && Math.abs(N.spin) < 0.8 && drop > -2) return; const hx = o.x, hz = o.z, hy = o.y, ux = v > 0.1 ? b.vx / v : 0, uz = v > 0.1 ? b.vz / v : 0;
    for (let i = 0; i < 4; i++) { const t = 0.07 + i * 0.08, far = v * t, yw = V.yaw + Math.max(-0.7, Math.min(0.7, N.spin * t)); if (far > 0.05) { Q[0] = hx; Q[1] = hy; Q[2] = hz; Q[3] = ux; Q[4] = 0; Q[5] = uz; Q[6] = far + 0.2; cast(); if (T[0] < far + 0.2) break; } o.x = hx + ux * far + (E.cy - Math.cos(yw)) * V.side; o.z = hz + uz * far + (Math.sin(yw) - E.sy) * V.side; o.y = hy + drop * t - (drop ? 10 * t * t : 0); A[0] = yw; A[1] = E.pt; softer(0.08 + i * 0.2); } o.x = hx; o.z = hz; o.y = hy;
  }
  /* so: this far back. In quickly, out slowly, never through anything, never under the road */
  function come(dt) {
    const sp = Math.sin(E.pt), cp = Math.cos(E.pt), bx = -E.sy * cp, bz = -E.cy * cp; const g = world.ground(o.x + bx * V.reach, o.z + bz * V.reach, o.y); if (g > -1e3) V.floor = first ? g : toward(V.floor, g, 8, dt); if (sp < -0.01) { const q = Math.max(0.6, (o.y - V.floor - 0.24) / -sp); E.solid = Math.min(E.solid, q); E.soft = Math.min(E.soft, q); }
    const to = Math.max(0.3, E.soft); if (first) V.reach = to; else if (to < V.reach) { V.reach = toward(V.reach, to, N.stuck > 0 && to < E.solid - 0.1 ? 5 : 15, dt); N.wait = 0.22; } else if ((N.wait -= dt) <= 0) V.reach = toward(V.reach, to, 2.6, dt); V.reach = Math.min(V.reach, Math.max(0.06, E.solid)); V.hard = E.solid; V.sink = E.pt - V.pitch;
    const x = o.x + bx * V.reach, z = o.z + bz * V.reach, nx = x - b.x, nz = z - b.z; V.inside = V.reach < (V.inside ? 0.56 : 0.48) && nx * nx + nz * nz < 0.6;   // nose to nose: better to look past him than at the back of his collar
    probe.x = x; probe.y = o.y + sp * V.reach; probe.z = z; nudge(probe, 0.1); V.ex = probe.x - x; V.ez = probe.z - z;
  }
  V.nx = V.nz = V.fx = V.fz = V.ox = V.oz = V.floor = 0; V.pox = V.poz = 0;
  const rig = kind => ({
    enter() { V.snap(); V.inside = false; V.kind = kind; },
    fixed(dt) { V.pox = V.ox; V.poz = V.oz; const f = first; drive(kind, dt); if (f) { V.pox = V.ox; V.poz = V.oz; } },
    view(q, a) {
      if (game.paused) a = 1; const w = was, z1 = 1 - a, yaw = V.pyaw + turnTo(V.pyaw, V.yaw) * a, pt = V.ppitch * z1 + V.pitch * a + w[8] * z1 + V.sink * a, cp = Math.cos(pt), sp = Math.sin(pt), sy = Math.sin(yaw), cy = Math.cos(yaw), side = w[4] * z1 + V.side * a, d = w[3] * z1 + V.reach * a, ex = w[9] * z1 + V.ex * a, ez = w[10] * z1 + V.ez * a;
      const x = (w[0] + V.pox) * z1 + (V.cx + V.ox) * a - cy * side + ex, y = (w[1] + w[5] + w[7]) * z1 + (V.cy + V.high + V.ly) * a, z = (w[2] + V.poz) * z1 + (V.cz + V.oz) * a + sy * side + ez; q.x = x - sy * cp * d; q.y = y + sp * d; q.z = z - cy * cp * d; q.tx = x + sy * cp * 4; q.ty = y - sp * 4; q.tz = z + cy * cp * 4; q.fov = w[6] * z1 + V.fov * a;
    }
  });
  cam.register('street', rig('street')); cam.register('minute', rig('minute'));
  return V;
}
