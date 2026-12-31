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
const FAN = [0.08, 0.16, 0.25, 0.35, 0.46], CONE = 0.2, GAP = 0.18, ease = k => k * k * (3 - 2 * k), DEG = Math.PI / 180, NUM = ['cx', 'cy', 'cz', 'reach', 'side', 'high', 'fov', 'lx', 'ly', 'lz', 'sink', 'ex', 'ez'];
export function makeCamera(game, P, s, C) {
  const { input, world, cam, bus, settings } = game, b = P.body; let zones = [], shoulder = 1, swap = 0, wait = 0, zone = null, mine = false, first = true, turned = 0, drop = 0, tip = 0, behind = 0, stuck = 0, near = 0, swing = 0, spin = 0;
  const V = {
    yaw: 0, pitch: 0.15, pyaw: 0, ppitch: 0.15, home: 0.15, sinceLook: 9, target: null, inside: false, kind: '', dist: 3.5, want: 3.5, lift: 0, water: 0, attend: 0, fight: 0, hardest: 9,
    cx: 0, cy: 0, cz: 0, reach: 3.5, side: 0.42, high: 1.5, fov: 52, lx: 0, ly: 0, lz: 0, sink: 0, ex: 0, ez: 0, p: { cx: 0, cy: 0, cz: 0, reach: 3.5, side: 0.42, high: 1.5, fov: 52, lx: 0, ly: 0, lz: 0, sink: 0, ex: 0, ez: 0 },
    /* before he moves: turn the eye, so that "forward" this step is already the new forward */
    look(dt, hands) {
      V.pyaw = V.yaw; V.ppitch = V.pitch; mine = cam.id === 'street' || cam.id === 'minute'; if (!hands) return;
      if (!mine) { V.yaw = cam.yaw(); return; } const x = input.lookX, y = input.lookY; if (x || y) V.sinceLook = 0; else V.sinceLook += dt; V.yaw -= x; V.pitch = Math.max(-0.7, Math.min(1.05, V.pitch + y));
    },
    /* after he has moved */
    follow(dt) {
      const p = V.p; for (let i = 0; i < NUM.length; i++) p[NUM[i]] = V[NUM[i]]; const air = b.state === 'fall', k = 1 - Math.exp(-(V.kind === 'minute' ? 9 : 13) * dt), up = 1 - Math.exp(-(air ? 11 : b.state === 'climb' || b.state === 'over' ? 9 : 7) * dt);
      V.cx += (b.x - V.cx) * k; V.cz += (b.z - V.cz) * k; V.cy += (b.y - V.cy) * up;
      /* a little of where he is going, so there is more street in front of him than behind */
      const v = Math.sqrt(b.vx * b.vx + b.vz * b.vz), q = 1 - Math.exp(-2.6 * dt), a = v > 2.2 ? 0.075 : 0; V.lx += (b.vx * a - V.lx) * q; V.lz += (b.vz * a - V.lz) * q;
      drop += (-V.ly * 170 - drop * 19) * dt; V.ly += drop * dt;   // the knees of the camera
    },
    dip(hit) { if (settings.get('motion') !== 'less') drop -= Math.min(4, hit * 0.28); },
    /* no sliding: he has been put somewhere */
    snap() { V.cx = b.x; V.cy = b.y; V.cz = b.z; V.lx = V.ly = V.lz = 0; drop = 0; V.pyaw = V.yaw; V.ppitch = V.pitch; first = true; V.lift = 0; for (let i = 0; i < NUM.length; i++) V.p[NUM[i]] = V[NUM[i]]; },
    reset() { zone = null; behind = stuck = 0; V.target = null; V.water = V.attend = V.fight = 0; V.sinceLook = 9; V.pitch = V.home; V.inside = false; shoulder = 1; turned = 0; tip = 0; }
  };
  /* places on the map with their own idea of how far back and how high */
  bus.on('world.loaded', () => { zones = (world.map.camera || []).filter(z => z.zone).map(z => ({ id: z.id, x: z.zone.x, z: z.zone.z, y: z.zone.y || null, dist: z.dist, high: z.high, pitch: z.pitch === undefined ? undefined : z.pitch * DEG, on: z.id === 'climb' ? 'climb' : z.id === 'ledge' ? 'ledge' : '' })); zone = null; });
  function where() { for (let i = 0; i < zones.length; i++) { const z = zones[i]; if (b.x < z.x[0] || b.x > z.x[1] || b.z < z.z[0] || b.z > z.z[1] || (z.y && (b.y < z.y[0] || b.y > z.y[1]))) continue; if (z.on === 'climb' && b.state !== 'climb') continue; if (z.on === 'ledge') { let ok = false; for (let k = 0; k < world.ledges.length; k++) if (Math.abs(world.ledges[k].a[1] - b.y) < 0.35) ok = true; if (!ok) continue; } return z; } return null; }

  /* ---------- how far back is there room? From the shoulder, along a cone as wide as the picture's edge. Two answers from one line: to the first
     thing that is really there (T.solid) and to the first thin one (T.thin). Reads the same boxes everything else stands on (world/collide.js);
     what can be seen through does not count at all */
  const o = { x: 0, y: 0, z: 0 }, T = { solid: 0, thin: 0 }, slight = []; const probe = { x: 0, y: 0, z: 0 };
  function line(ox, oy, oz, dx, dy, dz, max) {
    const S = world.solids, d = S.d; let a = max, t = max;
    for (let i = 0; i < S.n; i++) {
      if (S.off[i] || S.open[i]) continue; const q = i * 9, far = slight[i] ? t : a, bx = ox - d[q], bz = oz - d[q + 2], rr = d[q + 8] + far; if (bx > rr || bx < -rr || bz > rr || bz < -rr) continue; const c = d[q + 6], s = d[q + 7], lx = bx * c - bz * s, lz = bx * s + bz * c, vx = dx * c - dz * s, vz = dx * s + dz * c; let lo = 0, hi = far, u, w;
      if (vx < 1e-9 && vx > -1e-9) { if (lx > d[q + 3] || lx < -d[q + 3]) continue; } else { u = (-d[q + 3] - lx) / vx; w = (d[q + 3] - lx) / vx; if (u > w) { const x = u; u = w; w = x; } if (u > lo) lo = u; if (w < hi) hi = w; if (lo > hi) continue; }
      if (vz < 1e-9 && vz > -1e-9) { if (lz > d[q + 5] || lz < -d[q + 5]) continue; } else { u = (-d[q + 5] - lz) / vz; w = (d[q + 5] - lz) / vz; if (u > w) { const x = u; u = w; w = x; } if (u > lo) lo = u; if (w < hi) hi = w; if (lo > hi) continue; }
      if (dy < 1e-9 && dy > -1e-9) { if (oy < d[q + 1] || oy > d[q + 4]) continue; } else { u = (d[q + 1] - oy) / dy; w = (d[q + 4] - oy) / dy; if (u > w) { const x = u; u = w; w = x; } if (u > lo) lo = u; if (w < hi) hi = w; if (lo > hi) continue; }
      if (slight[i]) t = lo; else a = lo;
    }
    T.solid = a; T.thin = t; return a;
  }
  /* a small ball pushed out of anything really there */
  function nudge(p, r) {
    const S = world.solids, d = S.d; for (let i = 0; i < S.n; i++) {
      if (S.off[i] || S.open[i] || slight[i]) continue; const q = i * 9; if (d[q + 4] <= p.y - r || d[q + 1] >= p.y + r) continue; const bx = p.x - d[q], bz = p.z - d[q + 2], R = d[q + 8] + r; if (bx > R || bx < -R || bz > R || bz < -R) continue;
      const c = d[q + 6], s = d[q + 7], lx = bx * c - bz * s, lz = bx * s + bz * c, hx = d[q + 3], hz = d[q + 5], cx = Math.max(-hx, Math.min(hx, lx)), cz = Math.max(-hz, Math.min(hz, lz)); let px = lx - cx, pz = lz - cz; const m = px * px + pz * pz; if (m >= r * r) continue;
      if (m > 1e-12) { const l = Math.sqrt(m), k = (r - l) / l; px *= k; pz *= k; } else { const ex = hx - Math.abs(lx), ez = hz - Math.abs(lz); if (ex < ez) { px = (ex + r) * (lx < 0 ? -1 : 1); pz = 0; } else { pz = (ez + r) * (lz < 0 ? -1 : 1); px = 0; } } p.x += px * c + pz * s; p.z += -px * s + pz * c;
    }
  }
  V.line = line; V.T = T; V.slight = slight;
  bus.on('world.loaded', () => { slight.length = 0; const S = world.solids; for (let i = 0; i < S.n; i++) slight[i] = S.d[i * 9 + 3] <= 0.11 || S.d[i * 9 + 5] <= 0.11 || S.d[i * 9 + 4] - S.d[i * 9 + 1] <= 0.22; });
  const ray = (yaw, pitch, far) => { const cp = Math.cos(pitch); line(o.x, o.y, o.z, -Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp, far + GAP); return (stuck > 0 ? Math.min(T.solid, T.thin) : T.solid) - GAP; };
  const clear = (yaw, pitch, far) => { let d = ray(yaw, pitch, far); const w = CONE / far, h = w * 0.62; for (let i = 0; i < 4 && d > 0; i++) d = Math.min(d, ray(yaw + (i & 1 ? w : -w), pitch + (i & 2 ? h : -h), far)); return Math.max(0, d); };
  const toward = (v, t, r, dt) => v + (t - v) * (1 - Math.exp(-r * dt));

  function drive(kind, dt) {
    V.kind = kind; const M = game.mode.now, minute = kind === 'minute', v = Math.sqrt(b.vx * b.vx + b.vz * b.vz), tall = cam.three.aspect < 1, less = settings.get('motion') === 'less', quiet = V.sinceLook > (input.device === 'keys' ? 1.1 : 0.7);
    const wet = !minute && M === 'street' ? game.minute.look || 0 : 0, slow = M === 'street' && input.held('attend'), f = V.target; V.water = toward(V.water, wet > 0 ? 1 : 0, 3, dt); V.attend = toward(V.attend, slow && !wet ? 1 : 0, 6, dt); V.fight = toward(V.fight, M === 'fight' ? 1 : 0, 2.2, dt); zone = where();
    /* what it would like */
    let dist = minute ? 2.55 : 3.45, side = minute ? 0.46 : 0.42, high = minute ? 1.47 : 1.5, fov = minute ? 47 : 52, pitch = V.home, own = 0;
    if (!minute) { const r = Math.max(0, Math.min(1, (v - 2) / 3)); dist += r * 0.35 + (s.sprint ? 0.25 : 0); if (!less) fov += r * 1.5 + (s.sprint ? 3.5 : 0); }
    if (zone) { if (zone.dist) dist = zone.dist; if (zone.high) high = zone.high; if (zone.pitch !== undefined) { pitch = zone.pitch; own = 1; } }
    if (b.state === 'climb') { dist = Math.max(dist, 3.1); side = 0.55; if (!own) { pitch = -0.14; own = 1; } if (b.vy < -0.5 || C.flip) pitch = 0.42; } if (b.state === 'hang') { pitch = 0.5; own = 1; dist = 3; }
    dist += V.fight * 1.15; side -= V.fight * 0.12; dist -= V.attend * 1.05; side += V.attend * 0.12; fov -= V.attend * 9; high += V.attend * 0.04;
    if (V.water > 0.01) { const k = V.water; dist += (2.5 - dist) * k; side += (0.62 - side) * k; high += (1.42 - high) * k; fov += (46 - fov) * k; pitch = 0.36; own = Math.max(own, k); }
    /* no room behind him: further out over his shoulder, so it is the place you see and not his collar */
    { const q = Math.max(0, Math.min(1, (1.7 - V.reach) / 1.1)); near = toward(near, q, 5, dt); side += near * 0.2; high += near * 0.08; fov += near * 5; }
    if (f) { const sep = Math.hypot(f.x - b.x, f.z - b.z); dist += Math.min(1.1, sep * 0.2); } if (tall) { dist *= 1.18; fov += 9; side *= 0.6; }
    V.want = first ? dist : toward(V.want, dist, 3.2, dt); V.high = first ? high : toward(V.high, high, 4, dt); V.fov = first ? fov : toward(V.fov, fov, V.attend > 0.02 ? 6 : 3, dt);

    V.yaw += swing; swing = 0;
    /* its own ideas about where to look, when nobody is telling it */
    if (own) { tip = 1; if (quiet) V.pitch = toward(V.pitch, pitch, b.state === 'climb' ? 2.4 : 1.7, dt); } else if (tip > 0 && quiet) { V.pitch = toward(V.pitch, V.home, 1.6, dt); if (Math.abs(V.pitch - V.home) < 0.02) tip = 0; } else if (V.sinceLook === 0) tip = 0;
    if (b.state === 'climb' && quiet) V.yaw += turnTo(V.yaw, Math.atan2(-C.nx, -C.nz) + (zone ? 0.32 : 0.2) * shoulder) * (1 - Math.exp(-2.2 * dt));
    else if (f) { if (V.sinceLook > 0.35) V.yaw += turnTo(V.yaw, Math.atan2(f.x - b.x, f.z - b.z) + 0.16 * shoulder) * (1 - Math.exp(-3.4 * dt)); }
    else if (quiet && input.device !== 'keys' && v > 1.5 && b.state === 'walk') { const d = turnTo(V.yaw, b.yaw), w = Math.abs(d) < 2.3 ? Math.sin(Math.min(Math.PI / 2, Math.abs(d))) * Math.sign(d) : 0; V.yaw += w * 1.05 * (v / 5) * dt; if (!own) V.pitch = toward(V.pitch, V.home, 0.5, dt); }

    /* the middle of the picture: him, or him and the men he is up against */
    let mx = V.cx + V.lx, mz = V.cz + V.lz; if (V.fight > 0.01) { const L = game.fight.men; let n = 0, ax = 0, az = 0; if (L) for (let i = 0; i < L.length; i++) { const m = L[i].body; if (!m || L[i].state === 'down') continue; const d = Math.hypot(m.x - b.x, m.z - b.z); if (d < 9) { n++; ax += (m.x - b.x) / Math.max(1, d / 3); az += (m.z - b.z) / Math.max(1, d / 3); } } if (n) { V.fx = toward(V.fx || 0, ax / n * 0.24, 2.5, dt); V.fz = toward(V.fz || 0, az / n * 0.24, 2.5, dt); } else { V.fx = toward(V.fx || 0, 0, 2.5, dt); V.fz = toward(V.fz || 0, 0, 2.5, dt); } mx += (V.fx || 0) * V.fight; mz += (V.fz || 0) * V.fight; }
    /* and never a point he could not lean over to himself */
    { const dx = mx - b.x, dz = mz - b.z, d = Math.sqrt(dx * dx + dz * dz); if (d > 0.02) { const t = world.ray(b.x, V.cy + V.high, b.z, dx / d, 0, dz / d, d + 0.2, true) - 0.2; if (t < d) { const k = Math.max(0, t) / d; mx = b.x + dx * k; mz = b.z + dz * k; } } }
    V.ox = mx - V.cx; V.oz = mz - V.cz;

    /* which shoulder, and how far out: from over his head, sideways, as far as there is room */
    const sy = Math.sin(V.yaw), cy = Math.cos(V.yaw), y = V.cy + V.high; let r = line(mx, y, mz, -cy, 0, sy, 1.4) - 0.26, l = line(mx, y, mz, cy, 0, -sy, 1.4) - 0.26; const here = shoulder > 0 ? r : l, there = shoulder > 0 ? l : r;
    swap = here < 0.14 && there > side - 0.02 ? swap + dt * 1.8 : here < 0.55 && there > here + 0.4 && V.sinceLook > 0.3 ? swap + dt : 0; if (swap > 0.8 || (first && swap > 0)) { shoulder = -shoulder; swap = 0; } r = Math.max(0, r); l = Math.max(0, l); const w = shoulder > 0 ? Math.min(side, r) : -Math.min(side, l);
    V.side = first ? w : toward(V.side, w, Math.abs(w) < Math.abs(V.side) && w * V.side > 0 ? 14 : 3.2, dt); V.side = Math.max(-l, Math.min(r, V.side)); probe.x = mx - cy * V.side; probe.z = mz + sy * V.side; probe.y = y; nudge(probe, 0.2); { const k = first ? 1 : 1 - Math.exp(-22 * dt), px = probe.x - mx + cy * V.side, pz = probe.z - mz - sy * V.side; V.nx = first ? px : V.nx + (px - V.nx) * k; V.nz = first ? pz : V.nz + (pz - V.nz) * k; } probe.x = mx - cy * V.side + V.nx; probe.z = mz + sy * V.side + V.nz; nudge(probe, 0.12); o.x = probe.x; o.z = probe.z; o.y = y; V.nx = o.x - mx + cy * V.side; V.nz = o.z - mz - sy * V.side; V.ox += V.nx; V.oz += V.nz;

    /* something thin has been between them for half a second: now it counts */
    { const cp = Math.cos(V.pitch + V.lift); line(o.x, o.y, o.z, -sy * cp, Math.sin(V.pitch + V.lift), -cy * cp, V.want + GAP); behind = T.thin < V.reach + 0.05 ? behind + dt : 0; if (behind > 0.45) stuck = 0.7; else if (T.thin >= V.want) stuck -= dt; }
    /* room behind? ride up, or duck under what hangs there, or step round */
    const want = V.want; let pt = V.pitch + V.lift, hard = clear(V.yaw, V.pitch, want), lift = 0, enough = Math.min(want, 2.1);
    if (hard < enough) { let best = hard; for (let i = 1; i <= 7; i++) { const j = i === 3 ? -0.14 : i === 5 ? -0.3 : (i > 5 ? i - 2 : i > 3 ? i - 1 : i) * 0.15, q = V.pitch + j; if (q > 1.12 || q < -0.5) continue; const c = clear(V.yaw, q, want); if (c > best + 0.2) { best = c; lift = j; } if (c >= enough) break; }
      if (best < 1.35 && V.sinceLook > 0.25 && !f) { let t = 0; for (let i = 1; i <= 7 && !t; i++) for (let j = -1; j <= 1 && !t; j += 2) { const g = j * (turned || 1); if (clear(V.yaw + g * i * 0.24, V.pitch, want) > 1.9) t = g; } if (t) { turned = t; swing = t * 1.5 * dt * Math.min(1, (V.sinceLook - 0.25) * 2.5); } } else turned = 0; } else turned = 0;
    V.lift = first ? lift : toward(V.lift, lift, Math.abs(lift) > Math.abs(V.lift) ? 9 : 1.8, dt); if (Math.abs(V.lift) < 0.002) V.lift = 0; pt = Math.min(1.12, V.pitch + V.lift);
    /* the straight line, then what is coming either side of it */
    hard = clear(V.yaw, pt, want); let soft = hard, solid = hard; if (stuck > 0) { const k = stuck; stuck = 0; solid = clear(V.yaw, pt, want); stuck = k; } for (let i = 0; i < FAN.length; i++) for (let j = -1; j <= 1; j += 2) { const c = ray(V.yaw + j * FAN[i], pt, want); if (c < want) soft = Math.min(soft, c + (want - c) * ease(FAN[i] / 0.56)); } for (let i = 0; i < 2; i++) { const c = ray(V.yaw, pt + 0.13 + i * 0.14, want); if (c < want) soft = Math.min(soft, c + (want - c) * (0.35 + i * 0.35)); }
    /* and what will be, where he is about to be */
    { const w = turnTo(V.pyaw, V.yaw) / dt; spin = first ? 0 : toward(spin, w, 12, dt); if (v > 1.2 || Math.abs(spin) > 0.8) { const hx = o.x, hz = o.z, ux = v > 0.1 ? b.vx / v : 0, uz = v > 0.1 ? b.vz / v : 0; for (let i = 0; i < 4; i++) { const t = 0.07 + i * 0.08, far = v * t, yw = V.yaw + Math.max(-0.7, Math.min(0.7, spin * t)); if (far > 0.05 && line(hx, o.y, hz, ux, 0, uz, far + 0.2) < far + 0.2) break; o.x = hx + ux * far + (cy - Math.cos(yw)) * V.side; o.z = hz + uz * far + (Math.sin(yw) - sy) * V.side; const c = ray(yw, pt, want); if (c < want) soft = Math.min(soft, c + (want - c) * (0.08 + i * 0.2)); } o.x = hx; o.z = hz; } }
    /* never under the road */
    const sp = Math.sin(pt), g = world.ground(o.x - sy * Math.cos(pt) * V.reach, o.z - cy * Math.cos(pt) * V.reach, o.y); V.floor = g > -1e3 ? (first ? g : toward(V.floor, g, 8, dt)) : V.floor || 0; if (sp < -0.01) { const q = Math.max(0.6, (o.y - V.floor - 0.24) / -sp); solid = Math.min(solid, q); soft = Math.min(soft, q); }
    const to = Math.max(0.3, soft); if (first) V.reach = to; else if (to < V.reach) { V.reach = toward(V.reach, to, stuck > 0 && to < solid - 0.1 ? 5 : 15, dt); wait = 0.22; } else if ((wait -= dt) <= 0) V.reach = toward(V.reach, to, 2.6, dt); V.reach = Math.min(V.reach, Math.max(0.06, solid)); V.hard = solid; V.sink = pt - V.pitch;
    /* nose to nose with him: better to look past him than at the back of his collar */
    const nx = o.x - sy * Math.cos(pt) * V.reach - b.x, nz = o.z - cy * Math.cos(pt) * V.reach - b.z; V.inside = V.reach < (V.inside ? 0.56 : 0.48) && nx * nx + nz * nz < 0.6;
    { const cp = Math.cos(pt); probe.x = o.x - sy * cp * V.reach; probe.y = o.y + sp * V.reach; probe.z = o.z - cy * cp * V.reach; const x = probe.x, z = probe.z; nudge(probe, 0.1); V.ex = probe.x - x; V.ez = probe.z - z; }
    if (first) { for (let i = 0; i < NUM.length; i++) V.p[NUM[i]] = V[NUM[i]]; first = false; }
  }
  V.nx = V.nz = V.fx = V.fz = V.ox = V.oz = V.floor = 0; V.pox = V.poz = 0;
  const rig = kind => ({
    enter() { V.snap(); V.inside = false; V.kind = kind; },
    fixed(dt) { V.pox = V.ox; V.poz = V.oz; const f = first; drive(kind, dt); if (f) { V.pox = V.ox; V.poz = V.oz; } },
    view(q, a) {
      if (game.paused) a = 1; const p = V.p, yaw = V.pyaw + turnTo(V.pyaw, V.yaw) * a, pt = V.ppitch + (V.pitch - V.ppitch) * a + p.sink + (V.sink - p.sink) * a, m = (n) => p[n] + (V[n] - p[n]) * a, cp = Math.cos(pt), sp = Math.sin(pt), sy = Math.sin(yaw), cy = Math.cos(yaw), side = m('side'), d = m('reach');
      const x = m('cx') + V.pox + (V.ox - V.pox) * a - cy * side, y = m('cy') + m('high') + m('ly'), z = m('cz') + V.poz + (V.oz - V.poz) * a + sy * side, ex = m('ex'), ez = m('ez'); q.x = x - sy * cp * d + ex; q.y = y + sp * d; q.z = z - cy * cp * d + ez; q.tx = x + sy * cp * 4 + ex; q.ty = y - sp * 4; q.tz = z + cy * cp * 4 + ez; q.fov = m('fov');
    }
  });
  cam.register('street', rig('street')); cam.register('minute', rig('minute'));
  return V;
}
