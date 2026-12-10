  /* ---------------------------------------------------------------- MOVE (from greybox v22 09-player) */
  const newPlayer = () => ({ pos: new T.Vector3(), vel: new T.Vector3(), yaw: 0, grounded: true, crouch: false, wantCrouch: false,
              swim: false, climb: null, mantle: null, climbCool: 0, visY: 0, coyote: 0, jumpBuffer: 0,
              act: null, idleT: 0, narrow: false, zip: null, zipCool: 0, carry: null,
              jumpKind: 'stand', lead: 1, airJumps: 1, airT: 0, sprintT: 0, walkMode: false, teeter: false,
              brace: 0, pushT: 0, vault: null, form: 'human', formCr: null });
  const FIDGETS = ['stretch', 'lookHand', 'shrug', 'shoulders', 'fold', 'hips', 'settle', 'settle'];
  const SWIM_FLOAT = 1.35;   // a swimmer's feet sit this far below the surface; head and shoulders stay out
  const shake = (k) => { if (C.player === 0) gb.camera.shake(k); };
  const ptoast = (t) => { if (C.player >= 0) toast(t); };
  const POLES = [], BARS = [], ZIPS = [];   // added by the blocks kit (kit.pole, kit.bar, kit.zipline)

  function spawn() {
    const at = C.respawn || C.home;   // back at the last checkpoint (or where it started)
    if (at) { P.pos.set(at.x, at.y, at.z); P.yaw = at.yaw || 0; } else { P.pos.set(0, 0, 0); P.yaw = 0; }
    P.vel.set(0, 0, 0); P.visY = P.pos.y; P.crouch = P.wantCrouch = P.swim = false; P.grounded = true;
    P.climb = P.mantle = P.act = P.zip = P.vault = P.hang = P.wallrun = P.pole = P.bar = null; P.air = 1; P.idleT = 0; P.sprintT = 0;
    RD.on = false; RD.from = null; C.attached = null;
    for (const f of HOOKS.reset || []) f(C);
    if (C.player === 0) { cam.yaw = P.yaw + Math.PI; cam.pitch = 0.32; }
  }

  const lowAct = () => P.act && (P.act.type === 'roll' || P.act.type === 'slide' || P.act.type === 'bonk' || P.act.type === 'vault');
  const bodyH = () => C.creature ? C.state.cfg.height : (P.swim ? 0.8 : P.act && (P.act.type === 'roll' || P.act.type === 'slide') ? 0.9 : P.crouch ? TUNE.crouchH : TUNE.standH);   // a swimmer lies flat

  function canStand() {
    for (const s of solids) {
      const nx = clamp(P.pos.x, s.x0, s.x1), nz = clamp(P.pos.z, s.z0, s.z1);
      if (Math.hypot(P.pos.x - nx, P.pos.z - nz) >= TUNE.radius - 0.04) continue;
      if (s.y0 > P.pos.y + TUNE.step && s.y0 < P.pos.y + TUNE.standH) return false;
    }
    return true;
  }

  // Collision helpers. A body is anything with pos and vel; R = radius, h = height, step = tallest ledge it walks up.
  // Push the body circle out of anything too tall to step onto.
  function collideWalls(b, R, h, step) {
    for (let pass = 0; pass < 2; pass++) {
      for (const s of solids) {
        if (L.flags.skipThin && Math.min(s.x1 - s.x0, s.z1 - s.z0) < 0.25) continue;
        const nx = clamp(b.pos.x, s.x0, s.x1), nz = clamp(b.pos.z, s.z0, s.z1);
        const dx = b.pos.x - nx, dz2 = b.pos.z - nz, d2 = dx * dx + dz2 * dz2;
        if (d2 >= R * R) continue;
        if (L.topAt(s, nx, nz) <= b.pos.y + step || s.y0 >= b.pos.y + h - 0.05) continue;
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2), push = (R - d) / d;
          b.pos.x += dx * push; b.pos.z += dz2 * push;
        } else {
          // Centre is inside the footprint: leave by the nearest side.
          const l = b.pos.x - s.x0, r = s.x1 - b.pos.x, bk = b.pos.z - s.z0, f = s.z1 - b.pos.z;
          const m = Math.min(l, r, bk, f);
          if (m === l) b.pos.x = s.x0 - R; else if (m === r) b.pos.x = s.x1 + R;
          else if (m === bk) b.pos.z = s.z0 - R; else b.pos.z = s.z1 + R;
        }
      }
    }
    // Hills: ground steeper than the terrain's limit that rises above the feet is a wall (a cliff), pushed back downhill.
    if (L.terrain.on) for (let k = 0; k < 3; k++) {
      const gh = L.heightAt(b.pos.x, b.pos.z);
      if (gh <= b.pos.y + 0.005 || L.inWater(b.pos.x, b.pos.z)) break;
      const g = L.gradAt(b.pos.x, b.pos.z), sl = Math.hypot(g[0], g[1]);
      if (sl < L.terrain.maxSlope) break;
      const push = Math.min(0.5, (gh - b.pos.y) / sl + 0.02);   // back to just below her feet, so she cannot inch up it
      b.pos.x -= g[0] / sl * push; b.pos.z -= g[1] / sl * push;
    }
  }

  function groundBelow(b, R, step) {
    let g = L.base(b.pos.x, b.pos.z);   // the ground (terrain or 0); a pool's bed is a solid, so the open floor stops at its rim
    const e = R * 0.5;   // lets the body overhang a ledge a little before falling
    for (const s of solids) {
      if (b.pos.x < s.x0 - e || b.pos.x > s.x1 + e || b.pos.z < s.z0 - e || b.pos.z > s.z1 + e) continue;
      const top = L.topAt(s, b.pos.x, b.pos.z);
      if (top <= b.pos.y + step + 1e-3 && top > g) g = top;
    }
    return g;
  }

  function hitCeiling(b, R, h) {
    if (b.vel.y <= 0) return;
    for (const s of solids) {
      const nx = clamp(b.pos.x, s.x0, s.x1), nz = clamp(b.pos.z, s.z0, s.z1);
      if (Math.hypot(b.pos.x - nx, b.pos.z - nz) >= R * 0.9) continue;
      if (s.y0 > b.pos.y + 0.5 && s.y0 < b.pos.y + h) { b.pos.y = s.y0 - h; b.vel.y = 0; }
    }
  }

  /* Climbing. Walk or jump into a green wall to grab it, then the stick moves you up, down and along it.
     At the top you pull yourself over. Any other ledge you can reach (TUNE.reach above your feet in a jump,
     TUNE.vault when standing, or the pool rim while swimming) you grab and pull up onto. */
  const smoothWall = (s) => s.surface === 'metal' || s.breakable || s.mesh && s.mesh.material && s.mesh.material.transparent;   // glass and metal can't be climbed
  function tryGrab(dx, dz) {
    for (const s of solids) {
      if (s.ramp || s.edge) continue;
      const nx0 = clamp(P.pos.x, s.x0, s.x1), nz0 = clamp(P.pos.z, s.z0, s.z1);
      const ox = P.pos.x - nx0, oz = P.pos.z - nz0, d = Math.hypot(ox, oz);
      if (d > TUNE.radius + 0.08 || d < 1e-4) continue;
      if (s.prop && P.grounded) continue;   // walking into a crate pushes it; jump to climb onto it
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);   // face normal
      if (dx * nx + dz * nz > -0.5) continue;                                                     // must push into it
      const rise = s.y1 - P.pos.y;
      const crawl = !s.climb && !s.prop && !P.grounded && !any('grabAny') && any('crawl');   // stretch: jump at any wall to crawl it
      const rough = (s.rough || (C.moves && C.moves.climbAnywhere && !smoothWall(s))) && !s.prop && can('climb');   // rough walls; a design that climbs anything
      if (((s.climb && can('climb')) || rough || (any('grabAny') && !s.prop) || crawl) && !P.swim && rise > 1.0 && s.y0 <= P.pos.y + 0.5) {   // gecko grip: any wall
        P.climb = { s, nx, nz, phase: 0, stretchy: crawl };
        sfx('grab');
        P.vel.set(0, 0, 0); P.crouch = P.wantCrouch = false;
        return true;
      }
      const reach = P.swim ? TUNE.reach : P.grounded ? TUNE.vault : TUNE.reach + 0.35 * HERO_K;   // in the air, arms up: fingertips reach further
      if (rise > TUNE.step && rise <= reach && (P.grounded || P.swim || P.vel.y < 3)) {
        if (!P.grounded && !P.swim && !s.prop && rise > 1.35 * HERO_K && s.y1 - s.y0 > 0.5) { if (!can('ledgeHang')) continue; startHang(s, nx, nz); return true; }   // a high ledge: catch it and hang
        if (!headroom(s, nx0 - nx * 0.35, nz0 - nz * 0.35)) continue;
        startMantle(nx0 - nx * 0.35, s.y1, nz0 - nz * 0.35, Math.atan2(-nx, -nz));
        return true;
      }
    }
    return tryCliff(dx, dz);
  }
  /* Parkour. Ledge hang: hanging by the fingertips from a ledge she jumped for (or lowered onto by crouch-walking off an
     edge). Stick sideways shimmies, up or jump pulls up, crouch drops, back + jump kicks away from the wall.
     Wall-run: jumping at speed alongside a wall she runs along it for a moment; jump kicks off it. */
  const HANG_DROP = () => 1.95 * HERO_K;   // ledge top to her feet while hanging
  function startHang(s, nx, nz) {
    P.hang = { s, nx, nz, t: 0, phase: 0 };
    P.vel.set(0, 0, 0); P.act = null; P.crouch = P.wantCrouch = false; P.glide = false;
    P.yaw = Math.atan2(-nx, -nz);
    placeOnFace(P.hang);
    P.pos.y = s.y1 - HANG_DROP(); P.visY = P.pos.y;
    sfx('grab', 1, P.pos); shake(0.05);
  }
  function placeOnFace(h) {
    const s = h.s, R = TUNE.radius;
    if (h.nx) { P.pos.z = clamp(P.pos.z, s.z0 + 0.25, s.z1 - 0.25); P.pos.x = (h.nx > 0 ? s.x1 : s.x0) + h.nx * R; }
    else { P.pos.x = clamp(P.pos.x, s.x0 + 0.25, s.x1 - 0.25); P.pos.z = (h.nz > 0 ? s.z1 : s.z0) + h.nz * R; }
  }
  // Round a corner: on the face with outward normal (h.nx, h.nz), pushed past its end along the face, she swings round
  // onto the neighbouring face of the same block. True when she turned.
  function wrapCorner(h, side, margin) {
    const s = h.s, m = margin;
    if (h.nx) {
      const xE = h.nx > 0 ? s.x1 : s.x0;
      if (side > 0 ? P.pos.z > s.z1 - m : P.pos.z < s.z0 + m) {
        const nz = P.pos.z > (s.z0 + s.z1) / 2 ? 1 : -1;
        h.nx = 0; h.nz = nz; P.pos.x = xE - Math.sign(xE - (s.x0 + s.x1) / 2) * (m + 0.05); P.pos.z = (nz > 0 ? s.z1 : s.z0);
        return true;
      }
    } else {
      const zE = h.nz > 0 ? s.z1 : s.z0;
      if (side > 0 ? P.pos.x > s.x1 - m : P.pos.x < s.x0 + m) {
        const nx = P.pos.x > (s.x0 + s.x1) / 2 ? 1 : -1;
        h.nz = 0; h.nx = nx; P.pos.z = zE - Math.sign(zE - (s.z0 + s.z1) / 2) * (m + 0.05); P.pos.x = (nx > 0 ? s.x1 : s.x0);
        return true;
      }
    }
    return false;
  }
  // Which way along the face (in x or z) a sideways push goes: +1 towards the face's larger coordinate.
  const alongSign = (h, rx, rz, side) => Math.sign(h.nx ? rz * side : rx * side);
  function updateHang(dt) {
    const h = P.hang, s = h.s;
    h.t += dt;
    const fx = -h.nx, fz = -h.nz, rx = -fz, rz = fx;   // facing the wall; rx, rz = her right
    const side = input.mx * 1.2;
    P.pos.x += rx * side * dt; P.pos.z += rz * side * dt;
    if (Math.abs(side) > 0.3 && wrapCorner(h, alongSign(h, rx, rz, side), 0.25)) { P.yaw = Math.atan2(-h.nx, -h.nz); sfx('grab', 0.5, P.pos); }   // round the corner
    placeOnFace(h);
    h.phase += Math.abs(side) * dt * 4;
    P.pos.y = s.y1 - HANG_DROP(); P.visY = P.pos.y;
    P.vel.set(rx * side, 0, rz * side); P.grounded = false; P.airT = 0;
    if (Math.abs(input.my) < 0.3) h.ready = true;   // the stick must come back once before it pulls up (she may have walked off holding it)
    if (h.t < 0.2) return;
    if (input.jump && input.my < -0.5) {   // kick away from the wall
      P.hang = null; P.vel.set(h.nx * 5, 6.5, h.nz * 5); P.yaw = Math.atan2(h.nx, h.nz); P.climbCool = 0.5; P.airJumps = 1; sfx('jump', 1, P.pos);
    } else if ((input.jump || (h.ready && input.my > 0.5)) && headroom(s, P.pos.x - h.nx * 0.65, P.pos.z - h.nz * 0.65)) {   // pull up
      P.hang = null; startMantle(P.pos.x - h.nx * (TUNE.radius + 0.35), s.y1, P.pos.z - h.nz * (TUNE.radius + 0.35), P.yaw);
    } else if (input.crouch || input.down) {   // let go
      P.hang = null; P.vel.set(h.nx * 0.5, 0, h.nz * 0.5); P.climbCool = 0.5;
    }
  }
  // Crouch-walking off an edge she stands on: turn and lower into a hang on it.
  function tryDropHang(dx, dz) {
    const R = TUNE.radius;
    for (const s of solids) {
      if (s.ramp || s.prop || P.pos.x < s.x0 || P.pos.x > s.x1 || P.pos.z < s.z0 || P.pos.z > s.z1 || Math.abs(s.y1 - P.pos.y) > 0.06) continue;
      const nx = Math.abs(dx) >= Math.abs(dz) ? Math.sign(dx) : 0, nz = nx ? 0 : Math.sign(dz);
      const edge = nx ? (nx > 0 ? s.x1 - P.pos.x : P.pos.x - s.x0) : (nz > 0 ? s.z1 - P.pos.z : P.pos.z - s.z0);
      if (edge > R + 0.1) continue;
      probe.pos.set(P.pos.x + nx * (R + 0.4), P.pos.y, P.pos.z + nz * (R + 0.4));
      if (groundBelow(probe, 0.05, 0.05) > P.pos.y - 1.6) continue;   // not much of a drop: just step down
      P.pos.x += nx * edge; P.pos.z += nz * edge;
      startHang(s, nx, nz);
      return true;
    }
    return false;
  }
  function tryWallRun() {
    const R = TUNE.radius, sp = Math.hypot(P.vel.x, P.vel.z);
    if (sp < 5 || P.vel.y < -4 || P.wallRunCool > 0 || P.glide) return false;
    const vx = P.vel.x / sp, vz = P.vel.z / sp;
    for (const s of solids) {
      if (s.ramp || s.prop || s.climb || s.edge) continue;
      if (s.y1 < P.pos.y + 1.8 || s.y0 > P.pos.y + 0.4) continue;   // a wall taller than her
      const nx0 = clamp(P.pos.x, s.x0, s.x1), nz0 = clamp(P.pos.z, s.z0, s.z1);
      const ox = P.pos.x - nx0, oz = P.pos.z - nz0, d = Math.hypot(ox, oz);
      if (d > R + 0.25 || d < 1e-4) continue;
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);
      if (Math.abs(vx * nx + vz * nz) > 0.45) continue;   // running along it, not at it
      const tx = nx ? 0 : Math.sign(vx), tz = nx ? Math.sign(vz) : 0;
      P.wallrun = { s, nx, nz, tx, tz, t: 0, speed: Math.max(sp, 6.5), side: (tx * nz - tz * nx) > 0 ? 1 : -1 };
      P.act = null; P.vel.y = Math.max(P.vel.y, 3.2);
      sfx('step', 1, P.pos);
      return true;
    }
    return false;
  }
  function updateWallRun(dt) {
    const w = P.wallrun, s = w.s, R = TUNE.radius;
    w.t += dt;
    P.vel.x = w.tx * w.speed; P.vel.z = w.tz * w.speed;
    P.vel.y -= 9 * dt;   // a long, flat arc
    P.pos.addScaledVector(P.vel, dt);
    if (w.nx) P.pos.x = (w.nx > 0 ? s.x1 : s.x0) + w.nx * R; else P.pos.z = (w.nz > 0 ? s.z1 : s.z0) + w.nz * R;
    P.visY = P.pos.y; P.grounded = false; P.yaw = Math.atan2(w.tx, w.tz);
    const off = w.nx ? (P.pos.z < s.z0 || P.pos.z > s.z1) : (P.pos.x < s.x0 || P.pos.x > s.x1);
    const g = groundBelow(P, R, 0.05);
    if (input.jump) {   // kick off the wall, up and out
      P.wallrun = null; P.wallRunCool = 0.4;
      P.vel.set(w.tx * w.speed * 0.85 + w.nx * 5, 7, w.tz * w.speed * 0.85 + w.nz * 5); P.airJumps = 1; P.flingT = 0.6;
      P.yaw = Math.atan2(P.vel.x, P.vel.z); sfx('jump', 1, P.pos);
      return;
    }
    if (w.t > 1.1 || off || P.pos.y <= g || input.crouch) { P.wallrun = null; P.wallRunCool = 0.6; P.flingT = 0.4; if (P.pos.y <= g) { P.pos.y = g; P.grounded = true; } }
    if (Math.floor(w.t * 9) !== Math.floor((w.t - dt) * 9)) sfx('step', 0.8, P.pos);
  }
  /* Poles (kit.pole) to climb and spin round, horizontal bars (kit.bar) to swing on. */
  function tryPoleOrBar() {
    if (P.poleCool > 0) return false;
    for (const p of POLES) {
      const dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz);
      if (d > 0.6 || P.pos.y + 1.2 < p.y0 || P.pos.y > p.y1 - 0.8) continue;
      P.pole = { p, a: Math.atan2(dx, dz), y: P.pos.y };
      P.vel.set(0, 0, 0); P.act = null; sfx('grab', 1, P.pos);
      return true;
    }
    const hands = P.pos.y + 1.95 * HERO_K;
    for (const b of BARS) {
      if (P.grounded) break;   // bars are caught with a jump
      const along = b.alongX ? P.pos.x - b.x : P.pos.z - b.z, off = b.alongX ? P.pos.z - b.z : P.pos.x - b.x;
      if (Math.abs(along) > b.len / 2 - 0.2 || Math.abs(off) > 0.55 || Math.abs(hands - b.y) > 0.45) continue;
      const nx = b.alongX ? 0 : 1, nz = b.alongX ? 1 : 0;   // the swing plane's horizontal direction
      const L = 1.15 * HERO_K, vPerp = P.vel.x * nx + P.vel.z * nz;
      P.bar = { b, along, th: Math.asin(clamp(off / L, -0.9, 0.9)), w: vPerp / L, nx, nz, L };
      P.vel.set(0, 0, 0); P.act = null; sfx('grab', 1, P.pos); sfx('clang', 0.3, P.pos);
      return true;
    }
    return false;
  }
  function updatePole(dt) {
    const o = P.pole, p = o.p;
    o.a += input.mx * 2.6 * dt;
    o.y = clamp(o.y + (input.down ? -3.5 : input.my * 1.8) * dt, p.y0 - 0.2, p.y1 - 2.0 * HERO_K);
    P.pos.set(p.x + Math.sin(o.a) * 0.32, o.y, p.z + Math.cos(o.a) * 0.32); P.visY = P.pos.y;
    P.yaw = o.a + Math.PI; P.grounded = false; P.vel.set(0, input.my * 1.8, 0);
    if (input.jump) {   // leap off, away from the pole
      P.pole = null; P.poleCool = 0.4;
      P.vel.set(Math.sin(o.a) * 6, 6.5, Math.cos(o.a) * 6); P.yaw = o.a; P.airJumps = 1; P.flingT = 0.5; sfx('jump', 1, P.pos);
    } else if (o.y <= p.y0 - 0.15 && groundBelow(P, TUNE.radius, 0.3) >= o.y - 0.05) { P.pole = null; P.grounded = true; P.poleCool = 0.4; }
  }
  function updateBar(dt) {
    const o = P.bar, b = o.b;
    // a pendulum about the bar; the stick pumps it in the direction it is already going
    const pump = input.my * Math.sign(o.w || 1) * 4.5;
    o.w += (-(TUNE.gravity / o.L) * Math.sin(o.th) + pump * Math.cos(o.th)) * dt;
    o.w *= Math.exp(-0.15 * dt);
    o.th = clamp(o.th + o.w * dt, -2.6, 2.6);
    o.along = clamp(o.along + input.mx * (b.alongX ? 1 : -1) * 1.2 * dt, -b.len / 2 + 0.25, b.len / 2 - 0.25);
    const hx = b.alongX ? b.x + o.along : b.x, hz = b.alongX ? b.z : b.z + o.along;
    const r = 1.95 * HERO_K;   // hands to feet
    P.pos.set(hx + o.nx * Math.sin(o.th) * r, b.y - Math.cos(o.th) * r, hz + o.nz * Math.sin(o.th) * r);
    P.visY = P.pos.y; P.grounded = false;
    P.yaw = Math.atan2(o.nx, o.nz);
    if (input.jump || input.down) {   // let go: fly off along the swing
      const v = o.w * o.L * 1.35;
      P.bar = null; P.poleCool = 0.4;
      P.vel.set(o.nx * Math.cos(o.th) * v, Math.abs(Math.sin(o.th) * v) * 0.6 + (input.jump ? 4 : 0), o.nz * Math.cos(o.th) * v);
      P.yaw = Math.atan2(P.vel.x, P.vel.z); P.airJumps = 1; P.flingT = 1;
      if (input.jump) sfx('jump', 1, P.pos);
    }
  }
  // Nothing sitting on top of the ledge where you would stand up.
  function headroom(ledge, x, z) {
    for (const s of solids) {
      if (s === ledge || x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
      if (s.y0 < ledge.y1 + TUNE.standH && s.y1 > ledge.y1 + 0.05) return false;
    }
    return true;
  }
  function startMantle(x, y, z, yaw) {
    sfx('grab');
    P.mantle = { from: P.pos.clone(), to: new T.Vector3(x, y, z), t: 0 };
    P.yaw = yaw; P.swim = false; P.climb = null; P.vel.set(0, 0, 0);
  }
  function updateMantle(dt) {
    const m = P.mantle;
    m.t = Math.min(1, m.t + dt / 0.5);
    const up = Math.min(1, m.t * 1.6), over = clamp((m.t - 0.45) / 0.55, 0, 1);
    P.pos.set(lerp(m.from.x, m.to.x, over), lerp(m.from.y, m.to.y, up * up * (3 - 2 * up)), lerp(m.from.z, m.to.z, over));
    P.visY = P.pos.y;
    if (m.t >= 1) {
      P.mantle = null; P.grounded = true; P.vel.set(0, 0, 0);
      if (m.over) { P.vel.set(m.over.fx * 3, 2.5, m.over.fz * 3); P.grounded = false; P.flingT = 0.5; }   // and down the far side
    }
  }
  /* Cliffs: a terrain face too steep to walk up can be climbed. Walk into it (a moment) or jump at it; up and down
     follow the rock, sideways goes along it, at the top she pulls herself over; jump kicks off, crouch lets go. */
  const cliffAt = (x, z) => { const g = L.gradAt(x, z), sl = Math.hypot(g[0], g[1]); return sl > L.terrain.maxSlope ? [g[0] / sl, g[1] / sl, sl] : null; };
  function tryCliff(dx, dz) {
    if (!L.terrain.on || P.swim || C.creature || !can('climb') || P.carry) { P.cliffSince = 0; return false; }
    const R = TUNE.radius, qx = P.pos.x + dx * (R + 0.2), qz = P.pos.z + dz * (R + 0.2), f = cliffAt(qx, qz);
    if (!f || L.heightAt(qx, qz) < P.pos.y + 0.9 || dx * f[0] + dz * f[1] < 0.5) { P.cliffSince = 0; return false; }   // a real face, and she is pushing into it
    if (P.grounded) { if (!P.cliffSince) P.cliffSince = gb.time.t; if (gb.time.t - P.cliffSince < 0.2) return false; }   // walking into it: a moment first
    P.cliffSince = 0;
    P.climb = { terrain: true, nx: -f[0], nz: -f[1], phase: 0 };
    sfx('grab'); P.vel.set(0, 0, 0); P.crouch = P.wantCrouch = false;
    return true;
  }
  function updateCliff(dt) {
    const c = P.climb, R = TUNE.radius;
    P.slip = false; P.slipX = P.slipZ = 0;
    const fast = C.moves && C.moves.climb ? 1 : 0.85, up = input.my * TUNE.climbUp * fast, side = input.mx * TUNE.climbSide * fast;
    let fx = -c.nx, fz = -c.nz;
    const rx = -fz, rz = fx;
    P.pos.y += up * dt; P.pos.x += rx * side * dt; P.pos.z += rz * side * dt;
    // keep her against the rock: her feet just off it, facing into it
    for (let k = 0; k < 3; k++) {
      const err = L.heightAt(P.pos.x, P.pos.z) - (P.pos.y - 0.05), f = cliffAt(P.pos.x + fx * 0.3, P.pos.z + fz * 0.3);
      const sl = f ? f[2] : Math.max(0.5, Math.hypot(...L.gradAt(P.pos.x, P.pos.z)));
      const m = clamp(err / sl, -0.25, 0.25); P.pos.x -= fx * m; P.pos.z -= fz * m;
      if (f) { c.nx = damp(c.nx, -f[0], 10, dt); c.nz = damp(c.nz, -f[1], 10, dt); const l = Math.hypot(c.nx, c.nz) || 1; c.nx /= l; c.nz /= l; fx = -c.nx; fz = -c.nz; }
    }
    P.vel.set(rx * side, up, rz * side);
    P.yaw = Math.atan2(fx, fz);
    c.phase += dt * (Math.abs(input.my) + Math.abs(input.mx)) * 5;
    P.grounded = false;
    // the top: walkable ground just ahead, near enough to reach
    if (input.my > 0.3) for (let d = R + 0.3; d <= R + 1.2; d += 0.15) {   // the first spot ahead that is good to stand on (and the next bit too)
      const ax = P.pos.x + fx * d, az = P.pos.z + fz * d, top = L.heightAt(ax, az);
      if (top > P.pos.y + 1.7) break;
      if (top > P.pos.y + 0.2 && !cliffAt(ax, az) && !cliffAt(ax + fx * 0.4, az + fz * 0.4) && Math.hypot(...L.gradAt(ax, az)) < TUNE.slipSlope) {
        const bx = ax + fx * 0.25, bz = az + fz * 0.25; startMantle(bx, L.heightAt(bx, bz), bz, P.yaw); return;
      }
    }
    // the bottom: back on her feet
    const g = L.heightAt(P.pos.x, P.pos.z), foot = !cliffAt(P.pos.x, P.pos.z);
    if (P.pos.y < g - 0.05 && foot) P.pos.y = g;
    if (foot && P.pos.y <= g + 0.1 && (input.my < -0.3 || !cliffAt(P.pos.x + fx * (R + 0.2), P.pos.z + fz * (R + 0.2)))) { P.pos.y = g; P.climb = null; P.grounded = true; P.climbCool = 0.4; }   // back on her feet at the bottom
    if (input.jump) { P.climb = null; P.vel.set(c.nx * 4.5, 5.5, c.nz * 4.5); P.yaw = Math.atan2(c.nx, c.nz); P.climbCool = 0.4; }
    else if (input.crouch) { P.climb = null; P.vel.set(c.nx, 0, c.nz); P.climbCool = 0.5; }
    P.visY = P.pos.y;
  }
  function updateClimb(dt) {
    if (P.climb.terrain) return updateCliff(dt);
    const c = P.climb, s = c.s, R = TUNE.radius;
    const fx = -c.nx, fz = -c.nz, rx = -fz, rz = fx;   // facing the wall; rx, rz = your right
    const fast = c.stretchy ? 1.7 : 1, up = input.my * TUNE.climbUp * fast, side = input.mx * TUNE.climbSide * fast;
    P.pos.y += up * dt;
    P.pos.x += rx * side * dt; P.pos.z += rz * side * dt;
    if (Math.abs(side) > 0.3 && wrapCorner(c, alongSign(c, rx, rz, side), 0.2)) { P.yaw = Math.atan2(-c.nx, -c.nz); return; }   // round the corner, next frame on the new face
    if (c.nx) { P.pos.z = clamp(P.pos.z, s.z0 + 0.2, s.z1 - 0.2); P.pos.x = (c.nx > 0 ? s.x1 : s.x0) + c.nx * R; }
    else { P.pos.x = clamp(P.pos.x, s.x0 + 0.2, s.x1 - 0.2); P.pos.z = (c.nz > 0 ? s.z1 : s.z0) + c.nz * R; }
    P.vel.set(rx * side, up, rz * side);
    P.yaw = Math.atan2(fx, fz);
    c.phase += dt * (Math.abs(input.my) + Math.abs(input.mx)) * 5;
    P.grounded = false;
    if (P.pos.y + 1.55 >= s.y1) {
      P.pos.y = s.y1 - 1.55;
      if (input.my > 0.3) {
        const depth = c.nx ? s.x1 - s.x0 : s.z1 - s.z0;
        if (depth < 0.7 && headroom(s, P.pos.x + fx * (R + depth / 2), P.pos.z + fz * (R + depth / 2))) {   // a thin wall: up and over it
          startMantle(P.pos.x + fx * (R + depth / 2), s.y1, P.pos.z + fz * (R + depth / 2), P.yaw); P.mantle.over = { fx, fz }; return;
        }
        startMantle(P.pos.x + fx * (R + 0.35), s.y1, P.pos.z + fz * (R + 0.35), P.yaw); return;
      }
    }
    const g = groundBelow(P, R, TUNE.step);
    if (P.pos.y <= g) {
      P.pos.y = g;
      if (input.my < -0.3) { P.climb = null; P.grounded = true; }   // stepped off at the bottom
    }
    if (input.jump) {   // kick off backwards
      P.climb = null; P.vel.set(c.nx * 4.5, 5.5, c.nz * 4.5); P.yaw = Math.atan2(c.nx, c.nz); P.climbCool = 0.4;
    } else if (input.crouch) {   // let go
      P.climb = null; P.vel.set(c.nx, 0, c.nz); P.climbCool = 0.5;
    }
    P.visY = P.pos.y;
  }

  // Touching a wall in the air (for wall jumps): returns its outward normal.
  function wallContact() {
    for (const s of solids) {
      if (s.ramp) continue;
      const nx0 = clamp(P.pos.x, s.x0, s.x1), nz0 = clamp(P.pos.z, s.z0, s.z1);
      const ox = P.pos.x - nx0, oz = P.pos.z - nz0, d = Math.hypot(ox, oz);
      if (d > TUNE.radius + 0.15 || d < 1e-4) continue;
      if (s.y1 < P.pos.y + 1.0 || s.y0 > P.pos.y + 1.2) continue;
      return Math.abs(ox) >= Math.abs(oz) ? [Math.sign(ox), 0] : [0, Math.sign(oz)];
    }
    return null;
  }
  // Standing on something narrow (the balance beam, a post): arms go out for balance.
  function narrowUnder() {
    for (const s of solids) {
      const e = (shiftK('tail') > 0.6 ? 0.2 : 0) + sum('narrow');
      if (s.ramp || P.pos.x < s.x0 - e || P.pos.x > s.x1 + e || P.pos.z < s.z0 - e || P.pos.z > s.z1 + e) continue;
      if (Math.abs(s.y1 - P.pos.y) < 0.05 && s.y1 > 0.15 && Math.min(s.x1 - s.x0, s.z1 - s.z0) < 1.1) return s;
    }
    return false;
  }

  // Hanging from a zipline: gravity along the cable, minus a little drag.
  function updateZip(dt) {
    const z = P.zip;
    z.v = clamp(z.v + (-z.line.dir.y * 18 - 0.6) * dt, 1.5, 18);
    z.s += z.v * dt;
    P.pos.copy(z.line.A).addScaledVector(z.line.dir, z.s); P.pos.y -= (1.96 * HERO_K);
    P.vel.copy(z.line.dir).multiplyScalar(z.v);
    P.yaw = Math.atan2(z.line.dir.x, z.line.dir.z);
    P.visY = P.pos.y; P.grounded = false;
    if (z.s >= z.line.len - 0.3 || input.jump || input.crouch) {   // let go
      if (input.jump) P.vel.y = 4.5;
      P.zip = null; P.zipCool = 0.6;
    }
  }
  function tryZip() {
    const hands = v3.set(P.pos.x, P.pos.y + (1.96 * HERO_K), P.pos.z);
    for (const line of ZIPS) {
      const s = clamp(hands.clone().sub(line.A).dot(line.dir), 0, line.len - 1);
      const cx = line.A.x + line.dir.x * s, cy = line.A.y + line.dir.y * s, cz = line.A.z + line.dir.z * s;
      if (Math.hypot(hands.x - cx, hands.y - cy, hands.z - cz) < 0.55) {
        P.zip = { line, s, v: Math.max(2, P.vel.x * line.dir.x + P.vel.z * line.dir.z) };
        P.act = null; P.climb = null;
        sfx('zip');
        return true;
      }
    }
    return false;
  }

  // Knocked back by a wall or by something hitting you. Heavy: flat on your back, then up again.
  function knock(dx, dz, heavy) {
    if (any('knockGuard', dx, dz, heavy)) return;   // mid-dodge, a raised shield or a guard: it misses
    const l = Math.hypot(dx, dz) || 1;
    dx /= l; dz /= l;
    if (P.carry) handsBusy();
    if (heavy) {   // knocked flat: the body goes limp and the physics takes over
      if (hitRagdoll(dx * 3.5 + P.vel.x * 0.2, 2.2, dz * 3.5 + P.vel.z * 0.2, 3) === 'ragdoll') { sfx('bonk', 1, P.pos); say('Oof!'); shake(0.35); }
      return;
    }
    P.yaw = Math.atan2(-dx, -dz);   // face what hit you, so you fall away from it
    P.act = { type: 'bonk', heavy, t: 0, dur: heavy ? 2.4 : 0.6 };
    P.vel.set(dx * (heavy ? 3 : 2), heavy ? 2.5 : 0, dz * (heavy ? 3 : 2));
    if (heavy) P.grounded = false;
    sfx('bonk', heavy ? 1 : 0.5, P.pos);
    say(heavy ? 'Oof!' : 'Ow!');
    cam.shake = heavy ? 0.35 : 0.12;
  }
  // Speed vault: running at a low, thin obstacle carries you over it instead of stopping you.
  function tryVault(dx, dz, sp) {
    const R = TUNE.radius;
    for (const s of solids) {
      if (s.ramp || s.edge || s.prop || s.climb) continue;
      const nx0 = clamp(P.pos.x, s.x0, s.x1), nz0 = clamp(P.pos.z, s.z0, s.z1);
      const ox = P.pos.x - nx0, oz = P.pos.z - nz0, d = Math.hypot(ox, oz);
      if (d > R + 0.12 || d < 1e-4) continue;
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);
      if (dx * nx + dz * nz > -0.6) continue;
      const rise = s.y1 - P.pos.y, depth = nx ? s.x1 - s.x0 : s.z1 - s.z0;
      const kong = depth > 1.6;   // deep cover: a kong vault, diving over it on both hands (sprinting only)
      if (rise < 0.35 || rise > 1.25 || depth > (sp > 5.5 ? 3.2 : 1.6)) continue;
      const lx = nx0 - nx * (depth + R + 0.35), lz = nz0 - nz * (depth + R + 0.35);
      if (lx !== L.inRoomX(lx, R) || lz !== L.inRoomZ(lz, R)) continue;
      probe.pos.set(lx, s.y1 + 0.05, lz);
      const gl = groundBelow(probe, R, 0.05);
      let blocked = false;   // something standing where you would land?
      for (const o of solids) {
        if (o === s) continue;
        if (lx > o.x0 - R && lx < o.x1 + R && lz > o.z0 - R && lz < o.z1 + R && o.y0 < gl + 1.8 && o.y1 > gl + 0.35) { blocked = true; break; }
      }
      if (blocked) continue;
      const dur = clamp((depth + 1.2) / sp, 0.35, kong ? 0.75 : 0.6);
      P.vault = { fx: P.pos.x, fy: P.pos.y, fz: P.pos.z, tx: lx, ty: gl, tz: lz, top: s.y1 + (kong ? 0.25 : 0), speed: sp, dx: -nx, dz: -nz, t: 0, dur, kong };
      P.act = { type: 'vault', t: 0, dur };
      P.yaw = Math.atan2(-nx, -nz);
      sfx('whoosh');
      return true;
    }
    return false;
  }
  function updateVault(dt) {
    const v = P.vault;   // keeps its own clock, so nothing else clearing P.act can break it
    v.t += dt;
    const k = clamp(v.t / v.dur, 0, 1);
    const base = lerp(v.fy, v.ty, k);
    P.pos.set(lerp(v.fx, v.tx, k), base + Math.max(0, v.top + 0.1 - base) * Math.sin(Math.PI * k), lerp(v.fz, v.tz, k));
    P.vel.set(v.dx * v.speed, 0, v.dz * v.speed);
    P.visY = P.pos.y; P.grounded = false;
    if (k >= 1) { P.vault = null; if (P.act && P.act.type === 'vault') P.act = null; P.vel.set(v.dx * v.speed * 0.9, 0, v.dz * v.speed * 0.9); }
  }
  function doKick() {
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), cx = P.pos.x + fx * 0.75, cz = P.pos.z + fz * 0.75;
    let hit = false;
    if (any('kick', cx, cz, fx, fz)) hit = true;   // whatever can be kicked says so (props, people, switches ...)
    sfx(hit ? 'kick' : 'whoosh', 0.8);
  }

  function updatePlayer(dt) {
    if (input.reset || P.pos.y < -20) spawn();
    if (P.carry && (P.swim || P.climb || P.zip || P.mantle)) handsBusy();   // you need your hands
    if (P.zip) return updateZip(dt);
    P.zipCool = Math.max(0, P.zipCool - dt);
    if (!P.grounded && !P.swim && P.zipCool === 0 && tryZip()) return;
    if (P.mantle) return updateMantle(dt);
    if (P.climb) return updateClimb(dt);
    if (P.hang) return updateHang(dt);
    if (P.pole) return updatePole(dt);
    if (P.bar) return updateBar(dt);
    P.poleCool = Math.max(0, (P.poleCool || 0) - dt);
    if (P.wallrun) return updateWallRun(dt);
    P.wallRunCool = Math.max(0, (P.wallRunCool || 0) - dt);
    if (P.vault) return updateVault(dt);
    if (RD.on) return updateRagdoll(dt);
    if (C.attached) { if (C.attached.update(C, dt) !== false) return; C.attached = null; }   // held on to something (a tail hang, a ride ...)
    for (const a of ATTACH) if (a.try && a.try(C)) { C.attached = a; return; }
    if (input.flop && !P.swim && !P.carry) {   // go limp on purpose
      const f = Math.hypot(P.vel.x, P.vel.z) < 1 ? 1.5 : 0;
      startRagdoll(P.vel.x + Math.sin(P.yaw) * f, P.grounded ? 1 : P.vel.y, P.vel.z + Math.cos(P.yaw) * f, -1.5);
      say('Whoa');
      return;
    }
    if (input.walk) { P.walkMode = !P.walkMode; ptoast(P.walkMode ? 'Walking' : 'Jogging'); }

    // Emotes: a number key / d-pad picks one, the emote button steps through them.
    let ei = typeof input.emote === 'number' ? input.emote : -1;
    if (input.emoteNext) ei = (EMOTES.indexOf(P.act && P.act.name) + 1) % EMOTES.length;
    if (EMOTES[ei] === 'mine' && !SAVED.human && !C.poseData) {
      if (input.emoteNext) ei = (ei + 1) % EMOTES.length;   // cycling: skip it
      else { ptoast('Save a pose in pose mode first (P)'); ei = -1; }
    }
    if (ei >= 0 && ei < EMOTES.length && P.grounded && !P.swim && !lowAct()) {
      P.act = { type: 'emote', name: EMOTES[ei], t: 0 };
      ptoast(EMOTE_LABEL[EMOTES[ei]]);
      input.crouch = false;
    }
    const knocked = P.act && P.act.type === 'bonk';

    // Crouch toggles; you stay down while something is overhead. Crouch while sprinting slides instead.
    if (input.crouch && !P.swim && !knocked) {
      const sp = Math.hypot(P.vel.x, P.vel.z);
      if (P.grounded && sp > ((P.slope || 0) < -0.15 ? 2.5 : 5) && !P.wantCrouch && !lowAct() && can('slide')) {   // downhill, a jog is enough
        P.act = { type: 'slide', t: 0, dur: 0.85, v0: sp };
        sfx('whoosh');
        P.vel.x *= 8.5 / sp; P.vel.z *= 8.5 / sp;
      } else P.wantCrouch = !P.wantCrouch;
    }
    P.crouch = !P.swim && (P.wantCrouch || !canStand());

    // Move relative to the camera.
    const { wx, wz, mag } = gb.character.wish(C);
    const sp0 = Math.hypot(P.vel.x, P.vel.z);
    // Sprinting keeps building speed for a couple of seconds.
    P.sprintT = input.sprint && sp0 > 5.5 && P.grounded ? P.sprintT + dt : Math.max(0, P.sprintT - dt * 0.5);
    let top = P.swim ? (input.sprint ? 3.2 : 2.2) : P.crouch ? TUNE.crouchSpeed
      : input.sprint ? lerp(TUNE.sprint, TUNE.sprintMax, clamp((P.sprintT - 1) / 1.5, 0, 1))
      : P.walkMode ? TUNE.walk : TUNE.jog;
    top *= 1 - 0.6 * (anim.land || 0);   // a hard landing slows you for a moment
    if (!P.swim && !P.crouch) top = fold('speed', top * (1 + 0.22 * shiftK('legs')) * C.stride);   // cat legs run faster; so do stilts
    if (P.glide) top = TUNE.glideSpeed * 0.9;
    const rate = P.grounded ? 12 : P.swim ? 4 : 3;
    // Slopes: running downhill speeds her up, uphill slows her, and a steep slope pulls her down it.
    P.slope = 0; P.slip = false;
    if (P.act && P.act.type === 'slide') P.act.hill = false;
    if (P.grounded && !P.swim && !P.climb) {
      const e = 0.3, gAt = (x, z) => { probe.pos.set(x, P.pos.y + 0.4, z); return groundBelow(probe, 0.01, 0.8); };
      const gx = (gAt(P.pos.x + e, P.pos.z) - gAt(P.pos.x - e, P.pos.z)) / (2 * e), gz = (gAt(P.pos.x, P.pos.z + e) - gAt(P.pos.x, P.pos.z - e)) / (2 * e);
      if (Math.abs(gx) + Math.abs(gz) > 0.05 && Math.abs(gx) < 1.5 && Math.abs(gz) < 1.5) {
        const along = sp0 > 0.5 ? (P.vel.x * gx + P.vel.z * gz) / sp0 : 0;   // + uphill, - downhill
        P.slope = along;
        top *= clamp(1 - 1.2 * along, 0.55, 1.6);
        if (!lowAct()) { P.vel.x -= gx * 2.2 * dt; P.vel.z -= gz * 2.2 * dt; }
        const steep = Math.hypot(gx, gz);
        // a slide on a downhill keeps going (and gathers speed) as long as the hill does: crouch-run down a hill to sled it
        if (P.act && P.act.type === 'slide' && steep > 0.15 && sp0 > 1.5 && along < -0.1) {
          P.act.t = Math.min(P.act.t, 0.3); P.act.hill = true;
          const k = 9 * steep * dt; P.vel.x -= gx / steep * k; P.vel.z -= gz / steep * k;
          const v = Math.hypot(P.vel.x, P.vel.z); if (v > 15) { P.vel.x *= 15 / v; P.vel.z *= 15 / v; }
          if (mag > 0.3) { const turn = 2.2 * dt; P.vel.x += wx / mag * v * turn * 0.5; P.vel.z += wz / mag * v * turn * 0.5; const v2 = Math.hypot(P.vel.x, P.vel.z) || 1; P.vel.x *= v / v2; P.vel.z *= v / v2; }   // lean to steer
        }
      }
    }

    // too steep to stand on (hillsides only, not the edge of a step): her feet go and she slides down it
    if (P.grounded && !P.swim && !P.climb && L.terrain.on) {
      const tg = !L.groundAt(P.pos.x, P.pos.z, P.pos.y + 0.1, 0.01, 0.3).solid ? L.gradAt(P.pos.x, P.pos.z) : null, ts = tg ? Math.hypot(tg[0], tg[1]) : 0;
      P.slip = ts > TUNE.slipSlope && !P.act && !C.creature;
      if (P.slip) {   // the slip builds its own speed down the fall line (steering still counts, uphill hardly at all)
        const k = ((ts - TUNE.slipSlope) * 20 + 4) * dt; P.slipX = (P.slipX || 0) - tg[0] / ts * k; P.slipZ = (P.slipZ || 0) - tg[1] / ts * k;
        const v = Math.hypot(P.slipX, P.slipZ); if (v > 8) { P.slipX *= 8 / v; P.slipZ *= 8 / v; }
        if ((wx * tg[0] + wz * tg[1]) > 0) top *= 0.45;
      }
    }
    // Q / RB / ROLL: roll on the ground (in the move direction), flip in the air, kick when standing still.
    const kickNow = can('kick') && (input.kick || (input.roll && mag < 0.2 && sp0 < 0.5 && P.grounded));
    if (kickNow && P.grounded && !P.swim && !lowAct() && !P.carry) { P.act = { type: 'kick', t: 0, dur: 0.5, hit: false }; gb.emit('swing', C, 'kick'); }
    else if (input.roll && !P.swim && !lowAct() && can('roll')) {
      if (mag > 0.2) P.yaw = Math.atan2(wx, wz);
      if (P.grounded && !P.crouch) {
        P.act = { type: 'roll', t: 0, dur: 0.6 };
        sfx('whoosh');
        const rs = Math.max(7.5, sp0 * 1.05);   // rolling out of a sprint keeps the sprint
        P.vel.x = Math.sin(P.yaw) * rs; P.vel.z = Math.cos(P.yaw) * rs;
      } else if (!P.grounded) P.act = { type: 'flip', t: 0, dur: 0.55 };
    }
    // Reversing at full speed: skid to a stop first, then turn round.
    P.fastT = sp0 > 5 ? 0 : (P.fastT || 0) + dt;   // how long since you were at full speed
    if (P.grounded && !P.act && P.fastT < 0.25 && sp0 > 2 && mag > 0.5 && (wx * Math.sin(P.yaw) + wz * Math.cos(P.yaw)) / mag < -0.4) {
      if (shiftK('tail') > 0.6) {   // the tail swings out and she pivots instead of skidding
        const sp = sp0 * 0.85;
        P.vel.x = wx / mag * sp; P.vel.z = wz / mag * sp; P.yaw = Math.atan2(wx, wz);
        gb.emit('tailKick', C); sfx('whoosh', 0.5);
      } else {
        P.act = { type: 'skid', t: 0, dur: 0.38, wx, wz };
        scrapeSound(P.pos, 1);
      }
    }
    if (P.act) {
      P.act.t += dt;
      const d = P.act.dur || EMOTE_DUR[P.act.name] || Infinity;
      const cancel = P.act.type === 'emote' && (mag > 0.3 || input.jump || input.crouch || !P.grounded || P.swim);
      if (P.act.type === 'kick' && !P.act.hit && P.act.t > 0.17) { P.act.hit = true; doKick(); }
      if (P.act.type === 'wallcatch') updateWallCatch(dt);
      else for (const f of HOOKS.act || []) f(C, P.act, dt);   // an act's own code from a kit (netted ...)
      if (P.act && (P.act.t >= d || cancel)) {
        if (P.act.type === 'skid') P.yaw = Math.atan2(P.act.wx, P.act.wz);
        if (P.act.type === 'slide' && mag > 0.5 && P.grounded) {   // slide to stand: up and running, speed kept
          const sp1 = Math.max(Math.hypot(P.vel.x, P.vel.z), P.act.v0 * 0.85);
          P.vel.x = wx / mag * sp1; P.vel.z = wz / mag * sp1; if (input.sprint) P.sprintT = Math.max(P.sprintT, 1.5);
          P.wantCrouch = false; anim.land = 0;
        }
        const dazed = P.act.type === 'bonk' && P.act.dazed;
        P.act = dazed ? { type: 'dazed', t: 0, dur: 1.5 } : null;   // a big hit: a moment to shake it off
        if (dazed) say('Ugh...');
      }
    }
    // Rolls, slides, skids and knockbacks carry their own speed; a wall jump briefly ignores steering.
    const T0 = P.act && P.act.type;
    const locked = T0 === 'roll' || T0 === 'slide' || T0 === 'walljump' || T0 === 'skid' || T0 === 'bonk' || T0 === 'kick' || T0 === 'stumble' || T0 === 'wallcatch' || T0 === 'dazed' || T0 === 'netted' || T0 === 'heroland' || T0 === 'dodge' || T0 === 'lunge' || T0 === 'handplant';
    if (locked) {
      const k = Math.exp(-({ slide: P.act.hill ? 0.2 : 1.6, roll: 0.35, walljump: 0, skid: 7, bonk: P.grounded ? 5 : 0, kick: 10, stumble: 3, wallcatch: 0, dazed: 8, netted: 20, heroland: 20, dodge: 0, lunge: 0, handplant: 9 }[T0]) * dt);   // a roll keeps its speed
      P.vel.x *= k; P.vel.z *= k;
    } else {
      P.flingT = P.grounded ? 0 : Math.max(0, (P.flingT || 0) - dt);
      const steer = P.flingT > 0 ? rate * 0.06 : rate;   // flung (a slingshot, a swing let go): steer gently, keep the speed
      const sp = Math.hypot(P.vel.x, P.vel.z);
      if (P.grounded && sp > 4.5 && mag > 0.3 && !P.crouch && !P.carry) {   // at speed she carves: the turn is limited, the speed carries
        const cur = Math.atan2(P.vel.x, P.vel.z), d = Math.atan2(Math.sin(Math.atan2(wx, wz) - cur), Math.cos(Math.atan2(wx, wz) - cur));
        const turn = (2.4 + 20 / sp) * dt, ang = cur + clamp(d, -turn, turn), nsp = damp(sp, top * mag, 3, dt);
        P.vel.x = Math.sin(ang) * nsp; P.vel.z = Math.cos(ang) * nsp;
      } else if (!P.grounded && !P.swim) {   // in the air: steer, but don't brake below the speed she already has
        const keep = Math.max(top, sp * 0.995);
        if (mag > 0.05) { P.vel.x = damp(P.vel.x, wx * keep, steer, dt); P.vel.z = damp(P.vel.z, wz * keep, steer, dt); }
        else { P.vel.x *= Math.exp(-0.4 * dt); P.vel.z *= Math.exp(-0.4 * dt); }
      } else {
        P.vel.x = damp(P.vel.x, wx * top + (P.slipX || 0), steer, dt);
        P.vel.z = damp(P.vel.z, wz * top + (P.slipZ || 0), steer, dt);
      }
      if (!P.slip && (P.slipX || P.slipZ)) { const k = Math.exp(-6 * dt); P.slipX *= k; P.slipZ *= k; if (Math.abs(P.slipX) + Math.abs(P.slipZ) < 0.05) P.slipX = P.slipZ = 0; }
      if (mag > 0.05) {
        const want = Math.atan2(wx, wz);
        let d = want - P.yaw;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        P.yaw += d * (1 - Math.exp(-12 * dt));
      }
    }

    // Stand still long enough and you fidget; stop after a long sprint and you get your breath back.
    const still = P.grounded && !P.act && !P.crouch && mag < 0.05 && Math.hypot(P.vel.x, P.vel.z) < 0.4;
    if (still && P.sprintT > 4) { P.act = { type: 'emote', name: 'pant', t: 0 }; P.sprintT = 0; say('Phew'); }
    P.idleT = still ? P.idleT + dt : Math.min(P.idleT, 0);
    if (P.idleT > 8) {
      P.idleT = -Math.random() * 4;
      P.act = { type: 'emote', name: FIDGETS[Math.floor(Math.random() * FIDGETS.length)], t: 0 };
    }

    // Jumps: standing, running, a sprinting long jump, a higher jump from a crouch, a wall jump, and one more in the air.
    P.jumpBuffer = input.jump ? 0.12 : Math.max(0, P.jumpBuffer - dt);
    P.coyote = P.grounded ? 0.1 : Math.max(0, P.coyote - dt);
    const noJump = P.swim || (P.act && (P.act.type === 'roll' || P.act.type === 'bonk' || P.act.type === 'skid' || P.act.type === 'wallcatch' || P.act.type === 'dazed' || P.act.type === 'netted'));
    if (!noJump && P.jumpBuffer > 0 && P.coyote > 0) {
      const crouchJump = P.wantCrouch;
      if (canStand()) P.crouch = P.wantCrouch = false;
      if (!P.crouch) {
        const sp = Math.hypot(P.vel.x, P.vel.z);
        P.jumpKind = crouchJump ? 'high' : sp > 5.8 ? 'long' : sp > 2.5 ? 'run' : 'stand';
        P.vel.y = TUNE.jumpV * (crouchJump ? 1.3 : sp > 5.8 ? 1.03 : 1) * (1 + TUNE.catJump * shiftK('legs'));   // cat legs spring higher
        if (P.jumpKind === 'long') { P.vel.x *= 1.08; P.vel.z *= 1.08; }
        P.vel.y = fold('jump', P.vel.y, crouchJump);   // a kit's spring (stretchy legs ...)
        P.lead = Math.sin(anim.phase) > 0 ? 1 : -1;
        P.grounded = false; P.coyote = 0; P.jumpBuffer = 0; P.airJumps = 1; P.airT = 0;
        sfx('jump');
        if (P.act && (P.act.type === 'slide' || P.act.type === 'kick')) P.act = null;   // slide jump keeps the slide's speed
      }
    } else if (!noJump && P.jumpBuffer > 0 && !P.grounded) {
      const n = can('wallJump') ? wallContact() : null;   // wall jump: kick off whatever wall you are touching
      if (n) {
        P.vel.set(n[0] * 5.5, 6.8, n[1] * 5.5);
        sfx('jump');
        P.yaw = Math.atan2(n[0], n[1]); P.jumpBuffer = 0; P.climbCool = 0.3;
        P.act = { type: 'walljump', t: 0, dur: 0.25 };
      } else if (P.airJumps > 0 && !P.act && can('doubleJump')) {   // double jump
        P.vel.y = TUNE.jumpV * 0.95 * (1 + 0.3 * shiftK('legs')); P.airJumps = 0; P.jumpBuffer = 0;
        if (mag > 0.2) { P.vel.x = wx * Math.max(top, 3); P.vel.z = wz * Math.max(top, 3); P.yaw = Math.atan2(wx, wz); }
        P.act = { type: 'djump', t: 0, dur: 0.5 };
        sfx('jump', 1.3);
      }
    }

    // Things moving fast enough knock you over: thrown crates, balls, a galloping ocelot.
    if (!knocked) {
      const hz = first('hazard');   // something coming at her fast enough to knock her (a thrown crate, a galloping ocelot)
      if (hz) knock(hz.vx, hz.vz, hz.heavy);
    }

    // Horizontal move in small steps so fast movement cannot tunnel through thin walls.
    const ox = P.pos.x, oz = P.pos.z, preSp = Math.hypot(P.vel.x, P.vel.z);
    const steps = Math.max(1, Math.ceil(preSp * dt / (TUNE.radius * 0.5)));
    for (let i = 0; i < steps; i++) {
      P.pos.x += P.vel.x * dt / steps; P.pos.z += P.vel.z * dt / steps;
      collideWalls(P, TUNE.radius, bodyH(), TUNE.step);
    }
    const lim = TUNE.radius;   // the perimeter walls are only 3 m tall, so keep everyone inside the arena
    P.pos.x = L.inRoomX(P.pos.x, lim); P.pos.z = L.inRoomZ(P.pos.z, lim);
    const moved = dt > 0 ? Math.hypot(P.pos.x - ox, P.pos.z - oz) / dt : preSp;
    P.climbCool = Math.max(0, P.climbCool - dt);
    if (mag > 0.3 && P.grounded && preSp > 3 && !locked && !P.carry && can('vault') && tryVault(wx / mag, wz / mag, preSp)) return;
    if (mag > 0.3 && !P.crouch && !locked && P.climbCool === 0 && tryGrab(wx / mag, wz / mag)) { P.act = null; return; }
    if (mag > 0.3 && P.grounded && P.crouch && !locked && !P.carry && P.climbCool === 0 && can('ledgeHang') && tryDropHang(wx / mag, wz / mag)) return;
    if (!P.swim && !locked && !P.carry && (POLES.length || BARS.length) && (!P.grounded || mag > 0.3) && tryPoleOrBar()) return;
    if (!P.grounded && !P.swim && !locked && !P.carry && P.airT > 0.05 && can('wallRun') && tryWallRun()) return;
    // Ran into a wall: stagger back, or at a sprint, go down. Walking into one, you put your hands on it.
    const blocked = preSp > 0.5 && moved < preSp * 0.35;
    if (blocked && P.grounded && !locked && preSp > TUNE.bonk && !P.swim) knock(-P.vel.x, -P.vel.z, preSp > TUNE.knockdown);   // in the air you wall-jump instead
    P.pushT = Math.max(0, P.pushT - dt);
    P.brace = damp(P.brace, (blocked && mag > 0.3 && !P.act) || P.pushT > 0 ? 1 : 0, 10, dt);

    // Vertical move: gravity (or floating), ceilings, then the ground.
    const wasGrounded = P.grounded;
    const floatY = L.WATER_Y - SWIM_FLOAT;
    if (P.swim) {
      // At the surface: jump kicks you up and out. Hold crouch to dive, hold jump to swim back up.
      const surf = P.pos.y > floatY - 0.3, under = P.pos.y < floatY - 0.5;
      if (input.jump && surf) { P.vel.y = 7.5; P.swim = false; }
      else if (under && mag > 0.2 && !input.up && !input.down) {   // underwater: swim where the camera looks, up and down too
        const pitch = clamp(-camera.getWorldDirection(probe.pos).y, -1, 1);
        P.vel.y = damp(P.vel.y, -pitch * top * 1.2 * mag, 4, dt);
      } else P.vel.y = damp(P.vel.y, input.down ? -2.5 : (input.up && !surf) ? 2.5 : (under && P.air > 0 ? 0.25 : clamp((floatY - P.pos.y) * 3, -2, 2)), 5, dt);
      // breath: a long dive runs her out of air, then she has to kick for the surface
      const headUnder = P.pos.y + 1.45 * HERO_K < L.WATER_Y;
      P.air = headUnder ? Math.max(0, P.air - dt / TUNE.breath) : Math.min(1, P.air + dt * 0.8);
      if (P.air <= 0) { P.vel.y = Math.max(P.vel.y, 3); if (!P.gasp) { P.gasp = true; ptoast('Out of air!'); sfx('splash', 0.4, P.pos); } }
      if (!headUnder && P.gasp) { P.gasp = false; say('Haah!'); }
      if (input.roll && under && (P.dashCD || 0) <= 0) {   // a strong stroke: a burst where she faces
        const d = camera.getWorldDirection(probe.pos).clone();
        P.vel.set(d.x * 6, d.y * 6, d.z * 6); P.dashCD = 0.8; sfx('whoosh', 0.8, P.pos);
      }
    } else { P.vel.y -= TUNE.gravity * dt; P.air = Math.min(1, (P.air === undefined ? 1 : P.air) + dt); }
    P.dashCD = Math.max(0, (P.dashCD || 0) - dt);
    if (!P.swim) for (const f of HOOKS.glide || []) f(C, wx, wz, mag, dt);
    P.pos.y += P.vel.y * dt;
    hitCeiling(P, TUNE.radius, bodyH());
    const g = groundBelow(P, TUNE.radius, TUNE.step);
    if (!P.swim && L.inWater(P.pos.x, P.pos.z) && P.pos.y < floatY - 0.1 && P.vel.y <= 0 && g < floatY - 0.1) {
      sfx('splash', clamp(-P.vel.y / 8, 0.3, 1), P.pos);
      P.swim = true; P.vel.y *= 0.3; P.wantCrouch = P.crouch = false;
      if (P.act && P.act.type !== 'emote') P.act = null;
    }
    if (P.swim && (g > floatY + 0.05 || !L.inWater(P.pos.x, P.pos.z))) P.swim = false;   // waded out up the beach
    if (P.swim) {
      if (P.pos.y < g) P.pos.y = g;
      P.grounded = false; P.airJumps = 1;
    } else {
      const snap = wasGrounded && P.vel.y <= 0 && P.pos.y - g <= TUNE.step + 0.05;   // stick to stairs and ramps going down
      if (P.vel.y <= 0 && (P.pos.y <= g || snap)) {
        if (wasGrounded && P.pos.y - g > 0.12 && Math.hypot(P.vel.x, P.vel.z) > 6.2 && !P.act && Math.random() < TUNE.tripChance) P.tripNow = true;   // sprinting down steps
        if (!wasGrounded) {   // landing: the harder the fall, the deeper the squash
          const soft = 1 + 0.8 * shiftK('legs') + sum('landSoft');   // cat legs (or stretching legs) soak up big drops
          const impact = -P.vel.y / soft, sp = Math.hypot(P.vel.x, P.vel.z);
          if (any('land', -P.vel.y)) { P.vel.y *= 0.5; P.pos.y += 0.05; return; }   // straight through it
          gb.emit('landed', C, impact, mag > 0.3 && can('roll'));   // how hard (kits/health: falls hurt; a roll out of it hurts less)
          if (P.act && (P.act.type === 'flip' || P.act.type === 'walljump' || P.act.type === 'djump')) P.act = null;
          const steer = mag > 0.3 && can('roll');   // holding a direction as she lands: roll out of it that way
          if (((impact > 11 && sp > 2) || (impact > 15 && impact < 24 && steer)) && !P.act) {   // break the fall with a roll
            P.act = { type: 'roll', t: 0, dur: 0.6 };
            if (steer) { const rs = Math.max(sp, 4.5); P.vel.x = wx / mag * rs; P.vel.z = wz / mag * rs; }
            P.yaw = Math.atan2(P.vel.x, P.vel.z); P.vel.x *= 1.2; P.vel.z *= 1.2;
            anim.land = 0.15; sfx('whoosh'); landSound(P.pos, impact * 0.6, heroWeight());
          } else if (impact > 7.5 && impact <= 15 && sp > 1 && sp < 4.5 && !P.act && !P.carry) {   // hands first: palms down, then up
            P.act = { type: 'handplant', t: 0, dur: 0.55, fx: P.vel.x / sp, fz: P.vel.z / sp };
            P.yaw = Math.atan2(P.vel.x, P.vel.z); landSound(P.pos, impact, heroWeight()); impactSound(P.pos, impact * 0.5, heroWeight() * 20, 'soft');
          } else if (impact > 15 && !P.act) {   // standing (or tumbling): it puts you on the floor
            startRagdoll(P.vel.x, -impact * 0.25, P.vel.z, 0);
            sfx('bonk', 1, P.pos); impactSound(P.pos, impact, heroWeight() * 60, 'body'); say('Oof!'); shake(0.4);
            return;
          } else {
            anim.land = Math.max(anim.land || 0, clamp((impact - 5) / 9, 0, 1));
            if (impact > 3) landSound(P.pos, impact, heroWeight());
            if (impact > 9.5 && sp < 2.5 && !P.act && !P.carry) {   // a big drop standing still: the hero landing, one knee and a fist down
              P.act = { type: 'heroland', t: 0, dur: 0.85 }; shake(0.3); sfx('thunk', 1, P.pos);
            }
            P.edgeLand = true;   // check the footing once she is down
          }
        }
        P.pos.y = g; P.vel.y = Math.min(P.vel.y, 0); if (P.pos.y <= g) P.vel.y = 0; P.grounded = true; P.airJumps = 1; P.airT = 0;
      } else { P.grounded = false; P.airT += dt; }
    }
    P.narrow = P.grounded && narrowUnder();
    if (P.narrow && shiftK('tail') > 0.6 && !P.act && (mag < 0.1 || Math.abs((P.narrow.x1 - P.narrow.x0 > P.narrow.z1 - P.narrow.z0 ? wz : wx) / mag) < 0.6)) {
      const s = P.narrow;   // the tail keeps her on the rail: drift back to its centre line unless she steers off it
      if (s.x1 - s.x0 > s.z1 - s.z0) P.pos.z = damp(P.pos.z, (s.z0 + s.z1) / 2, 10, dt); else P.pos.x = damp(P.pos.x, (s.x0 + s.x1) / 2, 10, dt);
    }
    if (P.tripNow) { P.tripNow = false; if (P.grounded) stumble('trip', Math.sin(P.yaw), Math.cos(P.yaw), 1.2); }
    if (P.edgeLand) {   // landed right on a lip: wobble and catch her balance
      P.edgeLand = false;
      const sp = Math.hypot(P.vel.x, P.vel.z), fx = sp > 0.3 ? P.vel.x / sp : Math.sin(P.yaw), fz = sp > 0.3 ? P.vel.z / sp : Math.cos(P.yaw);
      probe.pos.set(P.pos.x + fx * 0.32, P.pos.y + 0.05, P.pos.z + fz * 0.32);
      if (P.grounded && shiftK('tail') < 0.6 && P.pos.y - groundBelow(probe, 0.05, 0.3) > 0.6) { P.vel.x *= 0.2; P.vel.z *= 0.2; stumble('edge', -fx, -fz, 0.4); }
    }
    // At the edge of a drop, standing still: wobble.
    P.teeter = false;
    if (P.grounded && !P.act && Math.hypot(P.vel.x, P.vel.z) < 0.4) {
      probe.pos.set(P.pos.x + Math.sin(P.yaw) * 0.45, P.pos.y + 0.05, P.pos.z + Math.cos(P.yaw) * 0.45);
      P.teeter = P.pos.y - groundBelow(probe, 0.05, 0.3) > 1.0 && shiftK('tail') < 0.6;   // the tail keeps her steady at an edge
    }

    // Stairs change height in jumps; the visible body eases between them.
    P.visY = P.grounded ? damp(P.visY, P.pos.y, 18, dt) : P.pos.y;
  }

