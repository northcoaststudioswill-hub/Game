/* PLAYER: the camera he is followed by. The aim is that nobody ever thinks about it.
   Four ideas do the work:
   1. It follows a soft point over his shoulder, and everything about it (distance, height, shoulder, field) is eased, never set.
   2. It feels ahead. Rays fan out either side of the line to the lens, so it has begun to come in before a wall is in the way, and there is
      nothing left to jump. The straight line itself is a hard stop: it is never inside a wall, not for one frame.
   3. With no room behind it rides up; with none above it steps to the side; and if the wall is on his right it looks over his left shoulder.
   4. It never fights the hand that holds it. Tips and turns of its own wait until the player has left the stick alone, and stop when he has not.
   The picture is drawn between two steps, so it turns as smoothly on a fast screen as on a slow one. */
import { turnTo } from '../core/game.js';
const FAN = [0.1, 0.2, 0.31, 0.43, 0.56, 0.7], CONE = 0.2, GAP = 0.18, ease = k => k * k * (3 - 2 * k), DEG = Math.PI / 180, NUM = ['cx', 'cy', 'cz', 'reach', 'side', 'high', 'fov', 'lx', 'ly', 'lz', 'sink'];
export function makeCamera(game, P, s, C) {
  const { input, world, cam, bus, settings } = game, b = P.body; let zones = [], shoulder = 1, swap = 0, wait = 0, zone = null, mine = false, first = true, turned = 0, drop = 0, goal = 0.15, tip = 0;
  const V = {
    yaw: 0, pitch: 0.15, pyaw: 0, ppitch: 0.15, home: 0.15, sinceLook: 9, target: null, inside: false, kind: '', dist: 3.5, want: 3.5, lift: 0, water: 0, attend: 0, fight: 0, hardest: 9,
    cx: 0, cy: 0, cz: 0, reach: 3.5, side: 0.42, high: 1.5, fov: 52, lx: 0, ly: 0, lz: 0, sink: 0, p: { cx: 0, cy: 0, cz: 0, reach: 3.5, side: 0.42, high: 1.5, fov: 52, lx: 0, ly: 0, lz: 0, sink: 0 },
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
    reset() { zone = null; V.target = null; V.water = V.attend = V.fight = 0; V.sinceLook = 9; V.pitch = V.home; V.inside = false; shoulder = 1; turned = 0; tip = 0; }
  };
  /* places on the map with their own idea of how far back and how high */
  bus.on('world.loaded', () => { zones = (world.map.camera || []).filter(z => z.zone).map(z => ({ id: z.id, x: z.zone.x, z: z.zone.z, y: z.zone.y || null, dist: z.dist, high: z.high, pitch: z.pitch === undefined ? undefined : z.pitch * DEG, on: z.id === 'climb' ? 'climb' : z.id === 'ledge' ? 'ledge' : '' })); zone = null; });
  function where() { for (let i = 0; i < zones.length; i++) { const z = zones[i]; if (b.x < z.x[0] || b.x > z.x[1] || b.z < z.z[0] || b.z > z.z[1] || (z.y && (b.y < z.y[0] || b.y > z.y[1]))) continue; if (z.on === 'climb' && b.state !== 'climb') continue; if (z.on === 'ledge') { let ok = false; for (let k = 0; k < world.ledges.length; k++) if (Math.abs(world.ledges[k].a[1] - b.y) < 0.35) ok = true; if (!ok) continue; } return z; } return null; }

  /* ---------- how far back is there room? From the shoulder, along a cone as wide as the picture's edge */
  const o = { x: 0, y: 0, z: 0 };
  const ray = (yaw, pitch, far) => { const cp = Math.cos(pitch); return world.ray(o.x, o.y, o.z, -Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp, far + GAP, true) - GAP; };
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
    if (f) { const sep = Math.hypot(f.x - b.x, f.z - b.z); dist += Math.min(1.1, sep * 0.2); } if (tall) { dist *= 1.18; fov += 9; side *= 0.6; }
    V.want = first ? dist : toward(V.want, dist, 3.2, dt); V.high = first ? high : toward(V.high, high, 4, dt); V.fov = first ? fov : toward(V.fov, fov, V.attend > 0.02 ? 6 : 3, dt);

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
    const sy = Math.sin(V.yaw), cy = Math.cos(V.yaw), y = V.cy + V.high; let r = world.ray(mx, y, mz, -cy, 0, sy, side + 0.3, true) - 0.26, l = world.ray(mx, y, mz, cy, 0, -sy, side + 0.3, true) - 0.26; const here = shoulder > 0 ? r : l, there = shoulder > 0 ? l : r;
    swap = here < 0.14 && there > side - 0.02 ? swap + dt : 0; if (swap > 0.45 || (first && swap > 0)) { shoulder = -shoulder; swap = 0; } r = Math.max(0, r); l = Math.max(0, l); const w = shoulder > 0 ? Math.min(side, r) : -Math.min(side, l);
    V.side = first ? w : toward(V.side, w, Math.abs(w) < Math.abs(V.side) && w * V.side > 0 ? 14 : 3.2, dt); V.side = Math.max(-l, Math.min(r, V.side)); o.x = mx - cy * V.side; o.z = mz + sy * V.side; o.y = y;

    /* room behind? ride up, or step round */
    const want = V.want; let pt = V.pitch + V.lift, hard = clear(V.yaw, V.pitch, want), lift = 0, enough = Math.min(want, 2.1);
    if (hard < enough) { let best = hard; for (let i = 1; i <= 6; i++) { const q = V.pitch + i * 0.14; if (q > 1.12) break; const c = clear(V.yaw, q, want); if (c > best + 0.2) { best = c; lift = i * 0.14; } if (c >= enough) break; }
      if (best < 1.35 && V.sinceLook > 0.25 && !f) { let t = 0; for (let i = 1; i <= 7 && !t; i++) for (let j = -1; j <= 1 && !t; j += 2) { const g = j * (turned || 1); if (clear(V.yaw + g * i * 0.24, V.pitch, want) > 1.9) t = g; } if (t) { turned = t; V.yaw += t * 1.5 * dt * Math.min(1, (V.sinceLook - 0.25) * 2.5); } } else turned = 0; } else turned = 0;
    V.lift = first ? lift : toward(V.lift, lift, lift > V.lift ? 9 : 1.8, dt); if (Math.abs(V.lift) < 0.002) V.lift = 0; pt = Math.min(1.12, V.pitch + V.lift);
    /* the straight line, then what is coming either side of it */
    hard = clear(V.yaw, pt, want); let soft = hard; for (let i = 0; i < FAN.length; i++) for (let j = -1; j <= 1; j += 2) { const c = ray(V.yaw + j * FAN[i], pt, want); if (c < want) soft = Math.min(soft, c + (want - c) * ease(FAN[i] / 0.8)); } for (let i = 0; i < 2; i++) { const c = ray(V.yaw, pt + 0.13 + i * 0.14, want); if (c < want) soft = Math.min(soft, c + (want - c) * (0.35 + i * 0.35)); }
    /* never under the road */
    const sp = Math.sin(pt), g = world.ground(o.x - sy * Math.cos(pt) * V.reach, o.z - cy * Math.cos(pt) * V.reach, o.y); V.floor = g > -1e3 ? (first ? g : toward(V.floor, g, 8, dt)) : V.floor || 0; if (sp < -0.01) { const q = Math.max(0.6, (o.y - V.floor - 0.24) / -sp); hard = Math.min(hard, q); soft = Math.min(soft, q); }
    const to = Math.max(0.35, soft); if (first) V.reach = to; else if (to < V.reach) { V.reach = toward(V.reach, to, 15, dt); wait = 0.22; } else if ((wait -= dt) <= 0) V.reach = toward(V.reach, to, 2.6, dt); V.reach = Math.min(V.reach, Math.max(0.3, hard)); V.hard = hard; V.sink = V.lift;
    /* nose to nose with him: better to look past him than at the back of his collar */
    const nx = o.x - sy * Math.cos(pt) * V.reach - b.x, nz = o.z - cy * Math.cos(pt) * V.reach - b.z; V.inside = V.reach < 1.2 && nx * nx + nz * nz < (V.inside ? 0.26 : 0.2);
    if (first) { for (let i = 0; i < NUM.length; i++) V.p[NUM[i]] = V[NUM[i]]; first = false; }
  }
  V.fx = V.fz = V.ox = V.oz = V.floor = 0; V.pox = V.poz = 0;
  const rig = kind => ({
    enter() { V.snap(); V.inside = false; V.kind = kind; },
    fixed(dt) { V.pox = V.ox; V.poz = V.oz; const f = first; drive(kind, dt); if (f) { V.pox = V.ox; V.poz = V.oz; } },
    view(q, a) {
      if (game.paused) a = 1; const p = V.p, yaw = V.pyaw + turnTo(V.pyaw, V.yaw) * a, pt = V.ppitch + (V.pitch - V.ppitch) * a + p.sink + (V.sink - p.sink) * a, m = (n) => p[n] + (V[n] - p[n]) * a, cp = Math.cos(pt), sp = Math.sin(pt), sy = Math.sin(yaw), cy = Math.cos(yaw), side = m('side'), d = m('reach');
      const x = m('cx') + V.pox + (V.ox - V.pox) * a - cy * side, y = m('cy') + m('high') + m('ly'), z = m('cz') + V.poz + (V.oz - V.poz) * a + sy * side; q.x = x - sy * cp * d; q.y = y + sp * d; q.z = z - cy * cp * d; q.tx = x + sy * cp * 4; q.ty = y - sp * 4; q.tz = z + cy * cp * 4; q.fov = m('fov');
    }
  });
  cam.register('street', rig('street')); cam.register('minute', rig('minute'));
  return V;
}
