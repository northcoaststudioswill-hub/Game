
  /* ---------------------------------------------------------------- SPECIES: how each one moves (from greybox v22) */
  const quadPlant = (margin) => ({ plant: ['frontToe2TipL', 'frontToe2TipR', 'hindToe2TipL', 'hindToe2TipR', 'hockL', 'hockR', 'elbowL', 'elbowR', 'pelvis'], plantMargin: margin });
  const SPECIES = {
    shiba: { bone: 0xe7b47c, pose: 'quad', walk: 2.5, run: 8.5, jumpV: 5.6, radius: 0.28, height: 0.55, step: 0.3, pivot: 0.4, swim: 2.4, floatDepth: 0.3, mass: 0.4, turn: 9, camH: 0.6, camDist: 3, tailWag: 0.4, ...quadPlant(0.015) },
    spider: { bone: 0x6b5a4c, pose: 'spider', walk: 2.2, run: 5.5, jumpV: 7.5, radius: 0.6, height: 1.1, step: 0.45, pivot: 0.9, climbAny: true, wallSpeed: 2.0, swim: 1.5, floatDepth: 0.6, mass: 3, turn: 7, camH: 1.0, camDist: 6,
      plant: [1, 2, 3, 4].flatMap((i) => ['leg' + i + 'TipL', 'leg' + i + 'TipR']) },
    beetle: { bone: 0x4a5a3c, pose: 'beetle', walk: 2.0, run: 4.6, jumpV: 5.5, radius: 0.55, height: 0.6, step: 0.4, pivot: 0.34, swim: 1.2, floatDepth: 0.45, mass: 2.5, turn: 6, camH: 0.9, camDist: 5 },
    rat: { bone: 0x9a8f86, pose: 'quad', walk: 2.0, run: 6.0, jumpV: 4.5, radius: 0.12, height: 0.2, step: 0.17, pivot: 0.14, swim: 1.5, floatDepth: 0.08, mass: 0.15, turn: 12, camH: 0.25, camDist: 2.2, stride: 1.8, tailWag: 0.1, ...quadPlant(0.006) },
    snake: { bone: 0x8a9a5b, pose: 'snake', walk: 1.8, run: 4.0, jumpV: 0, radius: 0.3, height: 0.35, step: 0.22, pivot: 0.09, swim: 2.2, floatDepth: 0.05, mass: 1, turn: 3, camH: 0.5, camDist: 5 },
    eagle: { bone: 0xd9c7a3, pose: 'eagle', walk: 1.0, run: 2.2, jumpV: 5, radius: 0.35, height: 1.3, step: 0.3, pivot: 0.672, flier: true, flySpeed: 11, flyFast: 20, lift: 6, dive: 10, swim: 1.2, floatDepth: 0.25, mass: 1, turn: 6,
      camH: 1.0, camDist: 6.5, plant: ['toe2TalonL', 'toe2TalonR', 'halluxTalonL', 'halluxTalonR'], plantMargin: 0.01 },
    ocelot: { bone: 0xe9dcc0, pose: 'quad', walk: 6, run: 14, jumpV: 10, radius: 1.1, height: 2.6, step: 0.6, pivot: 1.98, flier: true, flySpeed: 13, flyFast: 24, lift: 8, dive: 12, swim: 5, floatDepth: 1.75, mass: 8, turn: 5,
      camH: 3.0, camDist: 10, stepSound: 'thud', tailWag: 0.1, ...quadPlant(0.05) }
  };
  // A species at another size: lengths scale with it, speeds a little, weight with its volume.
  function sized(base, k) {
    if (!k || k === 1) return Object.assign({}, base);
    const c = Object.assign({}, base);
    for (const f of ['radius', 'height', 'step', 'pivot', 'floatDepth', 'camH', 'camDist']) c[f] = base[f] * k;
    for (const f of ['walk', 'run', 'flySpeed', 'flyFast', 'swim', 'wallSpeed']) if (c[f]) c[f] = base[f] * Math.sqrt(k);
    if (c.jumpV) c.jumpV = base.jumpV * Math.sqrt(k);
    c.mass = base.mass * k * k * k;
    return c;
  }

  // One controller for all three: walking, swimming, flying (eagle) and walking up walls (spider).
  function wallTouch(cr, R, dx, dz) {
    for (const s of L.solids) {
      if (s.ramp || s.edge) continue;
      const nx0 = clamp(cr.pos.x, s.x0, s.x1), nz0 = clamp(cr.pos.z, s.z0, s.z1);
      const ox = cr.pos.x - nx0, oz = cr.pos.z - nz0, d = Math.hypot(ox, oz);
      if (d > R + 0.1 || d < 1e-4) continue;
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);
      if (dx * nx + dz * nz > -0.5) continue;
      if (s.y1 - cr.pos.y < cr.cfg.step + 0.3 || s.y0 > cr.pos.y + 0.3) continue;
      return { s, nx, nz };
    }
    return null;
  }
  function stepWall(cr, it, dt) {
    const w = cr.wall, s = w.s, R = cr.cfg.radius;
    const fx = -w.nx, fz = -w.nz, rx = w.nz, rz = -w.nx;   // facing the wall; rx, rz = to the right along it
    const up = it.wx * fx + it.wz * fz, side = it.wx * rx + it.wz * rz, sp = cr.cfg.wallSpeed * (it.run ? 1.6 : 1);
    cr.pos.y += up * sp * dt;
    cr.pos.x += rx * side * sp * dt; cr.pos.z += rz * side * sp * dt;
    if (w.nx) { cr.pos.z = clamp(cr.pos.z, s.z0 + 0.1, s.z1 - 0.1); cr.pos.x = (w.nx > 0 ? s.x1 : s.x0) + w.nx * R; }
    else { cr.pos.x = clamp(cr.pos.x, s.x0 + 0.1, s.x1 - 0.1); cr.pos.z = (w.nz > 0 ? s.z1 : s.z0) + w.nz * R; }
    cr.vel.set(rx * side * sp, up * sp, rz * side * sp);
    cr.climbSpeed = Math.hypot(up, side) * sp;
    cr.yaw = Math.atan2(fx, fz); cr.grounded = true; cr.visY = cr.pos.y;
    if (cr.pos.y >= s.y1 - 0.15) {   // over the top
      cr.pos.set(cr.pos.x + fx * (R + 0.35), s.y1, cr.pos.z + fz * (R + 0.35));
      cr.state = 'land'; cr.wall = null; cr.visY = cr.pos.y; cr.vel.set(0, 0, 0);
      return;
    }
    const g = M.groundBelow(cr, R, cr.cfg.step);
    if (cr.pos.y <= g) { cr.pos.y = g; if (up < -0.3) { cr.state = 'land'; cr.wall = null; } }
    if (it.jump) { cr.state = 'land'; cr.wall = null; cr.vel.set(w.nx * 4, 5, w.nz * 4); cr.grounded = false; }
  }
  function stepCritter(cr, it, dt) {
    const c = cr.cfg, floatY = L.WATER_Y - c.floatDepth;
    if (cr.state === 'wall') return stepWall(cr, it, dt);
    const prevYaw = cr.yaw;
    if (it.mag > 0.05) {
      const d = Math.atan2(Math.sin(Math.atan2(it.wx, it.wz) - cr.yaw), Math.cos(Math.atan2(it.wx, it.wz) - cr.yaw));
      cr.yaw += d * (1 - Math.exp(-(cr.state === 'fly' ? 2.5 : c.turn) * dt));
    }
    cr.turn = damp(cr.turn, Math.atan2(Math.sin(cr.yaw - prevYaw), Math.cos(cr.yaw - prevYaw)) / Math.max(dt, 1e-4), 6, dt);
    const hx = Math.sin(cr.yaw), hz = Math.cos(cr.yaw);
    const ux = it.mag > 1e-3 ? it.wx / it.mag : 0, uz = it.mag > 1e-3 ? it.wz / it.mag : 0;
    if (cr.override) {   // a power is steering (web zip, dive, pounce): keep its velocity, just fall
      if (cr.state === 'land') cr.vel.y -= 18 * dt;
    } else if (cr.state === 'land') {
      const sp = (it.run ? c.run : c.walk) * it.mag * (cr.squeeze > 0 ? 1.5 : 1), rate = cr.grounded ? 8 : 1.5;
      if (cr.swinging) { cr.vel.x += ux * sp * 0.9 * dt; cr.vel.z += uz * sp * 0.9 * dt; }   // on the tail rope: pump, don't steer
      else { cr.vel.x = damp(cr.vel.x, ux * sp, rate, dt); cr.vel.z = damp(cr.vel.z, uz * sp, rate, dt); }
      if (it.jump) {
        if (cr.grounded && c.jumpV) { cr.vel.y = c.jumpV; cr.grounded = false; sfx('jump', 0.5, cr.pos); }
        else if (!cr.grounded && c.flier) { cr.state = 'fly'; cr.vel.y = Math.max(cr.vel.y, 3); }
      }
      if (cr.state === 'land') cr.vel.y -= 18 * dt;
    } else if (cr.state === 'fly') {
      const sp = it.mag * (it.run ? c.flyFast : c.flySpeed);
      cr.vel.x = damp(cr.vel.x, hx * sp, 1.8, dt); cr.vel.z = damp(cr.vel.z, hz * sp, 1.8, dt);
      const vy = it.up ? c.lift : it.down ? -c.dive : it.vy !== undefined ? it.vy : it.mag > 0.1 ? -0.6 : 0;
      cr.vel.y = damp(cr.vel.y, vy, 2.5, dt);
    } else {   // swimming
      const sp = c.swim * it.mag;
      cr.vel.x = damp(cr.vel.x, ux * sp, 3, dt); cr.vel.z = damp(cr.vel.z, uz * sp, 3, dt);
      const atTop = cr.pos.y > floatY - 0.3;
      if (it.jump && atTop) {
        if (c.flier) { cr.state = 'fly'; cr.vel.y = 6; } else { cr.state = 'land'; cr.vel.y = c.jumpV || 5; }
        cr.grounded = false;
      } else cr.vel.y = damp(cr.vel.y, it.down ? -Math.max(2.5, c.swim * 0.8) : clamp((floatY - cr.pos.y) * 3, -2, 2), 5, dt);   // hold crouch: dive under
      if (cr.stuckT > 0.4) { cr.vel.y = 6.5; cr.state = 'land'; cr.stuckT = 0; }   // scramble out at the edge
    }
    const R = c.radius, ox = cr.pos.x, oz = cr.pos.z;
    const hs = Math.hypot(cr.vel.x, cr.vel.z), steps = Math.max(1, Math.ceil(hs * dt / (R * 0.5)));
    L.flags.skipThin = cr.squeeze > 0;   // the squeezing rat slips through fences and rails
    for (let i = 0; i < steps; i++) {
      cr.pos.x += cr.vel.x * dt / steps; cr.pos.z += cr.vel.z * dt / steps;
      M.collideWalls(cr, R, c.height, c.step);
    }
    L.flags.skipThin = false;
    const lim = R;
    cr.pos.x = L.inRoomX(cr.pos.x, lim); cr.pos.z = L.inRoomZ(cr.pos.z, lim);
    cr.lastMoved = dt > 0 ? Math.hypot(cr.pos.x - ox, cr.pos.z - oz) / dt : 0;
    cr.stuckT = it.mag > 0.3 && cr.lastMoved < 0.3 ? cr.stuckT + dt : 0;
    if (c.climbAny && cr.state === 'land' && it.mag > 0.3) {
      const w = wallTouch(cr, R, ux, uz);
      if (w) { cr.state = 'wall'; cr.wall = w; cr.vel.set(0, 0, 0); return; }
    }
    const wasGrounded = cr.grounded;
    cr.pos.y += cr.vel.y * dt;
    if (cr.pos.y > 45) { cr.pos.y = 45; cr.vel.y = Math.min(cr.vel.y, 0); }
    if (cr.vel.y > 0) for (const s of L.solids) {   // a ceiling stops it
      if (Math.hypot(cr.pos.x - clamp(cr.pos.x, s.x0, s.x1), cr.pos.z - clamp(cr.pos.z, s.z0, s.z1)) >= R * 0.9) continue;
      if (s.y0 > cr.pos.y + 0.5 && s.y0 < cr.pos.y + c.height) { cr.pos.y = s.y0 - c.height; cr.vel.y = 0; }
    }
    const g = M.groundBelow(cr, R, c.step);
    const wet = L.inWater(cr.pos.x, cr.pos.z);
    if (cr.state !== 'swim' && wet && cr.pos.y < floatY - 0.1 && cr.vel.y <= 0 && g < floatY - 0.1) {
      cr.state = 'swim'; cr.vel.y *= 0.3; cr.grounded = false; sfx('splash', 0.5, cr.pos);
    }
    if (cr.state === 'swim') {
      if (!wet || g > floatY + 0.05) cr.state = 'land';
      else { if (cr.pos.y < g) cr.pos.y = g; cr.grounded = false; }
    }
    if (cr.state === 'fly') {
      if (cr.pos.y <= g && cr.vel.y <= 0) { cr.state = 'land'; cr.pos.y = g; cr.vel.y = 0; cr.grounded = true; }
      else cr.grounded = false;
    } else if (cr.state === 'land') {
      const snap = wasGrounded && cr.vel.y <= 0 && cr.pos.y - g <= c.step + 0.05;
      if (cr.vel.y <= 0 && (cr.pos.y <= g || snap)) { cr.pos.y = g; cr.vel.y = 0; cr.grounded = true; }
      else cr.grounded = false;
    }
    if (cr.pos.y < -20) { const h = cr.home || { x: 0, y: 0, z: 0 }; cr.pos.set(h.x, h.y + 0.5, h.z); cr.vel.set(0, 0, 0); cr.state = 'land'; }
    cr.visY = cr.grounded ? damp(cr.visY, cr.pos.y, 14, dt) : cr.pos.y;
    cr.pitch = damp(cr.pitch, cr.state === 'fly' ? -Math.atan2(cr.vel.y, hs + 4) * 0.8 : 0, 5, dt);
    cr.roll = damp(cr.roll, cr.state === 'fly' ? clamp(-cr.turn * 0.35, -0.7, 0.7) : 0, 4, dt);
  }

  // A press of the special key (Q / RB / ROLL) while playing one of them.
  function critterSpecial(cr) {
    const kind = cr.c.id;
    if (kind === 'beetle' && cr.state === 'land') { cr.act = { name: 'rear', t: 0, dur: 1.1, lock: true }; sfx('hiss', 0.7, cr.pos); }
    if (kind === 'spider' && cr.state === 'land') { cr.act = { name: 'rear', t: 0, dur: 1.3, lock: true }; sfx('hiss', 1, cr.pos); }
    if (kind === 'eagle') { cr.act = { name: 'screech', t: 0, dur: 0.8 }; sfx('screech', 1, cr.pos); }
    if (kind === 'shiba') { cr.act = { name: 'bark', t: 0, dur: 0.6 }; sfx('bark', 1, cr.pos); gb.character.say(cr.char, 'Woof!'); }
    if (kind === 'rat') { cr.act = { name: 'bark', t: 0, dur: 0.5 }; sfx('squeak', 1, cr.pos); gb.character.say(cr.char, 'Squeak!'); }
    if (kind === 'ocelot') {   // the dash: a pounce on land, a barrel roll in the air, a burst of speed in the water
      if ((cr.dashCool || 0) > 0) return;
      const fx = Math.sin(cr.yaw), fz = Math.cos(cr.yaw);
      if (cr.state === 'land' && cr.grounded) { cr.vel.x += fx * 9; cr.vel.z += fz * 9; cr.vel.y = 7; cr.grounded = false; }
      else if (cr.state === 'fly') { cr.spin = 1e-4; cr.vel.x += fx * 10; cr.vel.z += fz * 10; }
      else if (cr.state === 'swim') { cr.vel.x += fx * 7; cr.vel.z += fz * 7; }
      cr.dashCool = 0.9; cr.act = null; sfx('whoosh', 1, cr.pos);
    }
    if (kind === 'snake') {
      cr.act = { name: 'strike', t: 0, dur: 0.5 };
      cr.vel.x += Math.sin(cr.yaw) * 5; cr.vel.z += Math.cos(cr.yaw) * 5; sfx('hiss', 1, cr.pos);
    }
  }
