  /* ---------------------------------------------------------------- CREATURES
     The giant spider, the eagle and the snake from creatures.js live in the level, each with its own behaviour.
     Any of them (and the Shiba) can be played: K / tap Menu / Play as. */
  const CRITTERS = [];
  function makeCritter(id, cfg) {
    const c = window.CREATURES.find((q) => q.id === id);
    const root = new T.Group();
    root.rotation.order = 'YXZ';
    const body = new T.Group();
    root.add(body); scene.add(root);
    const N = {}, joints = [];
    buildCreature(c, body, N, joints, cfg.bone);
    const cr = { id: cfg.id || id, c, cfg, N, joints, root, body, label: c.name, pos: new T.Vector3(...cfg.spawn), vel: new T.Vector3(), yaw: cfg.yaw || 0,
      state: 'land', grounded: true, visY: cfg.spawn[1], pitch: 0, roll: 0, turn: 0, wall: null, act: null, lastMoved: 0, stuckT: 0, climbSpeed: 0,
      ai: { mode: 'start', t: 0, dur: 0, target: null, perch: 0 },
      A: { gait: 0, air: 0, phase: 0, lowH: 0, w: 0, fly: 0, flap: 0, flapAmp: 0, move: 0, coil: 0, raise: 0, beat: 0, run: 0, swim: 0, wag: 0, ePitch: 0 },
      off: false, idleT: 0 };
    cr.plant = (cfg.plant || []).map((n) => [N[n], cfg.plantMargin || 0.02]);
    CRITTERS.push(cr);
    return cr;
  }
  const blankIntent = () => ({ wx: 0, wz: 0, mag: 0, run: false, jump: false, up: false, down: false });

  // One controller for all three: walking, swimming, flying (eagle) and walking up walls (spider).
  function wallTouch(cr, R, dx, dz) {
    for (const s of solids) {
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
    const g = groundBelow(cr, R, cr.cfg.step);
    if (cr.pos.y <= g) { cr.pos.y = g; if (up < -0.3) { cr.state = 'land'; cr.wall = null; } }
    if (it.jump) { cr.state = 'land'; cr.wall = null; cr.vel.set(w.nx * 4, 5, w.nz * 4); cr.grounded = false; }
  }
  function stepCritter(cr, it, dt) {
    const c = cr.cfg, floatY = WATER_Y - c.floatDepth;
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
        if (cr.grounded && c.jumpV) { cr.vel.y = c.jumpV; cr.grounded = false; sfx('jump', 0.5); }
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
      } else cr.vel.y = damp(cr.vel.y, clamp((floatY - cr.pos.y) * 3, -2, 2), 5, dt);
      if (cr.stuckT > 0.4) { cr.vel.y = 6.5; cr.state = 'land'; cr.stuckT = 0; }   // scramble out at the edge
    }
    const R = c.radius, ox = cr.pos.x, oz = cr.pos.z;
    const hs = Math.hypot(cr.vel.x, cr.vel.z), steps = Math.max(1, Math.ceil(hs * dt / (R * 0.5)));
    SKIP_THIN = cr.squeeze > 0;   // the squeezing rat slips through fences and rails
    for (let i = 0; i < steps; i++) {
      cr.pos.x += cr.vel.x * dt / steps; cr.pos.z += cr.vel.z * dt / steps;
      collideWalls(cr, R, c.height, c.step);
    }
    SKIP_THIN = false;
    const lim = R;
    cr.pos.x = inWorldX(cr.pos.x, lim); cr.pos.z = inWorldZ(cr.pos.z, lim);
    cr.lastMoved = dt > 0 ? Math.hypot(cr.pos.x - ox, cr.pos.z - oz) / dt : 0;
    cr.stuckT = it.mag > 0.3 && cr.lastMoved < 0.3 ? cr.stuckT + dt : 0;
    if (c.climbAny && cr.state === 'land' && it.mag > 0.3) {
      const w = wallTouch(cr, R, ux, uz);
      if (w) { cr.state = 'wall'; cr.wall = w; cr.vel.set(0, 0, 0); return; }
    }
    const wasGrounded = cr.grounded;
    cr.pos.y += cr.vel.y * dt;
    if (cr.pos.y > 45) { cr.pos.y = 45; cr.vel.y = Math.min(cr.vel.y, 0); }
    hitCeiling(cr, R, c.height);
    const g = groundBelow(cr, R, c.step);
    const wet = inLake(cr.pos.x, cr.pos.z);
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
    if (cr.pos.y < -20) { cr.pos.set(...c.spawn); cr.vel.set(0, 0, 0); cr.state = 'land'; }
    cr.visY = cr.grounded ? damp(cr.visY, cr.pos.y, 14, dt) : cr.pos.y;
    cr.pitch = damp(cr.pitch, cr.state === 'fly' ? -Math.atan2(cr.vel.y, hs + 4) * 0.8 : 0, 5, dt);
    cr.roll = damp(cr.roll, cr.state === 'fly' ? clamp(-cr.turn * 0.35, -0.7, 0.7) : 0, 4, dt);
  }

  // Behaviour when you are not playing them.
  const rnd = (a, b) => a + Math.random() * (b - a);
  function toward(it, cr, x, z, mag) {
    const dx = x - cr.pos.x, dz = z - cr.pos.z, d = Math.hypot(dx, dz) || 1;
    it.wx = dx / d * mag; it.wz = dz / d * mag; it.mag = mag;
    return d;
  }
  const humanNear = (cr, r) => !riding && ctrl !== cr.id && Math.hypot(P.pos.x - cr.pos.x, P.pos.z - cr.pos.z) < r && Math.abs(P.pos.y - cr.pos.y) < 2.5;
  function spiderAI(cr, dt) {
    const ai = cr.ai, it = blankIntent(), c = cr.cfg;
    ai.t += dt;
    if (ai.mode === 'start') { ai.mode = 'wander'; ai.target = null; }
    if ((ai.mode === 'wander' || ai.mode === 'rest') && cr.state === 'land' && humanNear(cr, 4.5)) {
      ai.mode = 'threat'; ai.t = 0; cr.act = { name: 'rear', t: 0, dur: 1.3, lock: true }; sfx('hiss');
    }
    if (ai.mode === 'wander') {
      if (!ai.target || ai.t > 9 || cr.stuckT > 2) { ai.target = [rnd(c.home[0], c.home[1]), rnd(c.home[2], c.home[3])]; ai.t = 0; }
      if (toward(it, cr, ai.target[0], ai.target[1], 0.55) < 1) { ai.mode = 'rest'; ai.t = 0; ai.dur = rnd(2, 4); }
    } else if (ai.mode === 'rest') {
      if (ai.t > ai.dur) { ai.mode = 'wander'; ai.target = null; }
    } else if (ai.mode === 'threat') {
      toward(it, cr, P.pos.x, P.pos.z, 0.06);
      if (ai.t > 1.3) { ai.mode = 'flee'; ai.t = 0; }
    } else if (ai.mode === 'flee') {
      toward(it, cr, cr.pos.x * 2 - P.pos.x, cr.pos.z * 2 - P.pos.z, 1); it.run = true;
      if (ai.t > 3) { ai.mode = 'wander'; ai.target = null; }
    }
    return it;
  }
  const PERCHES = [[-20, 16, 28], [-4, 23, 22], [12, 10, 33], [35.5, 10, -12]];
  function eagleAI(cr, dt) {
    const ai = cr.ai, it = blankIntent();
    ai.t += dt;
    if (ai.mode === 'start') { ai.mode = 'perched'; ai.dur = rnd(8, 14); }
    if (ai.mode === 'soar') {   // circle the map 26 m up, gliding with the odd wingbeat
      if (cr.state !== 'fly') it.jump = true;
      const ci = cr.cfg.circle || { x: 0, z: 0, r: 24, y: 26 }, perches = cr.cfg.perches || PERCHES;   // a kit game can set its own
      const a = Math.atan2(cr.pos.z - ci.z, cr.pos.x - ci.x) + 0.55;
      toward(it, cr, ci.x + Math.cos(a) * ci.r, ci.z + Math.sin(a) * ci.r, 0.8);
      it.vy = clamp((ci.y - cr.pos.y) * 0.6, -4, 5);
      if (ai.t > ai.dur && perches.length) { ai.mode = 'approach'; ai.perch = (ai.perch + 1) % perches.length; ai.t = 0; }
    } else if (ai.mode === 'approach') {   // fly over a perch, then drop onto it
      const p = (cr.cfg.perches || PERCHES)[ai.perch];
      if (cr.state !== 'fly') { ai.mode = 'perched'; ai.t = 0; ai.dur = rnd(12, 22); }
      else {
        const d = toward(it, cr, p[0], p[2], 1);
        if (d > 3) { it.mag = clamp(d / 15, 0.25, 1); it.wx *= it.mag; it.wz *= it.mag; it.vy = clamp((p[1] + 5 - cr.pos.y) * 0.8, -6, 6); }
        else { it.mag = 0.15; it.vy = -3.5; }
        if (ai.t > 40) { ai.mode = 'soar'; ai.t = 0; ai.dur = rnd(20, 35); }
      }
    } else if (ai.mode === 'perched') {
      if (cr.state === 'land' && ai.t > 3 && !cr.act && Math.random() < dt * 0.15) cr.act = { name: Math.random() < 0.5 ? 'preen' : 'screech', t: 0, dur: Math.random() < 0.5 ? 2.5 : 0.8 };
      if (cr.act && cr.act.name === 'screech' && cr.act.t === 0) sfx('screech');
      if (ai.t > ai.dur || humanNear(cr, 5)) { ai.mode = 'takeoff'; ai.t = 0; cr.act = null; }
    } else if (ai.mode === 'takeoff') {
      it.jump = true;
      if (cr.state === 'fly') { ai.mode = 'soar'; ai.t = 0; ai.dur = rnd(20, 35); }
    }
    return it;
  }
  function snakeAI(cr, dt) {
    const ai = cr.ai, it = blankIntent(), c = cr.cfg;
    ai.t += dt;
    if (ai.mode === 'start') { ai.mode = 'coil'; ai.t = 0; ai.dur = rnd(4, 8); cr.act = { name: 'coil', t: 0, dur: Infinity, lock: true }; }
    if (ai.mode !== 'threat' && ai.mode !== 'flee' && humanNear(cr, 3.5)) {
      ai.mode = 'threat'; ai.t = 0; cr.act = { name: 'threat', t: 0, dur: 1.6, lock: true }; sfx('hiss');
    }
    if (ai.mode === 'wander') {
      if (!ai.target) ai.target = Math.random() < 0.35 ? [rnd(-37, -33), rnd(8, 36)] : [rnd(c.home[0], c.home[1]), rnd(c.home[2], c.home[3])];   // sometimes a swim
      if (toward(it, cr, ai.target[0], ai.target[1], 0.6) < 1.2 || ai.t > 25 || cr.stuckT > 3) {
        ai.mode = 'coil'; ai.t = 0; ai.dur = rnd(6, 10); ai.target = null;
        if (cr.state === 'land') cr.act = { name: 'coil', t: 0, dur: Infinity, lock: true };
      }
    } else if (ai.mode === 'coil') {
      if (ai.t > ai.dur) { ai.mode = 'wander'; ai.t = 0; cr.act = null; }
    } else if (ai.mode === 'threat') {
      if (ai.t > 1.6) { ai.mode = 'flee'; ai.t = 0; }
    } else if (ai.mode === 'flee') {
      toward(it, cr, cr.pos.x * 2 - P.pos.x, cr.pos.z * 2 - P.pos.z, 1); it.run = true;
      if (ai.t > 2.5) { ai.mode = 'wander'; ai.t = 0; ai.target = null; }
    }
    return it;
  }

  const spider = makeCritter('spider', {
    bone: 0x6b5a4c, spawn: [-24, 0, -12], walk: 2.2, run: 5.5, jumpV: 7.5, radius: 0.6, height: 1.1, step: 0.45, pivot: 0.9,
    climbAny: true, wallSpeed: 2.0, swim: 1.5, floatDepth: 0.6, mass: 3, turn: 7, camH: 1.0, camDist: 6,
    home: [-32, -18, -18, -6], ai: spiderAI,
    plant: [1, 2, 3, 4].flatMap((i) => ['leg' + i + 'TipL', 'leg' + i + 'TipR'])
  });
  // Each spider leg lifts about its own horizontal axis, square to the direction the leg points.
  function setupSpider(cr) {
    cr.legAxis = {};
    for (const [S] of SIDES) for (let i = 1; i <= 4; i++) {
      const d = cr.c.defs.find((q) => q.name === 'leg' + i + 'Patella' + S).p;
      cr.legAxis['leg' + i + S] = new T.Vector3(-d[2], 0, d[0]).normalize();
    }
  }
  setupSpider(spider);
  const eagle = makeCritter('eagle', {
    bone: 0xd9c7a3, spawn: [-20, 16, 28], walk: 1.0, run: 2.2, jumpV: 5, radius: 0.35, height: 1.3, step: 0.3, pivot: 0.672,
    flier: true, flySpeed: 11, flyFast: 20, lift: 6, dive: 10, swim: 1.2, floatDepth: 0.25, mass: 1, turn: 6, camH: 1.0, camDist: 6.5,
    ai: eagleAI, plant: ['toe2TalonL', 'toe2TalonR', 'halluxTalonL', 'halluxTalonR'], plantMargin: 0.01
  });
  const snake = makeCritter('snake', {
    bone: 0x8a9a5b, spawn: [-27, 0, 20], yaw: Math.PI, walk: 1.8, run: 4.0, jumpV: 0, radius: 0.3, height: 0.35, step: 0.22, pivot: 0.09,
    swim: 2.2, floatDepth: 0.05, mass: 1, turn: 3, camH: 0.5, camDist: 5,
    home: [-30, -24, 9, 36], ai: snakeAI
  });
  if (!MOD.critters) for (const cr of [spider, eagle, snake]) { cr.off = true; cr.root.visible = false; cr.pos.set(0, PARKED, 0); }


  // A press of the special key (Q / RB / ROLL) while playing one of them.
  function critterSpecial(cr) {
    const kind = cr.c.id;
    if (kind === 'spider' && cr.state === 'land') { cr.act = { name: 'rear', t: 0, dur: 1.3, lock: true }; sfx('hiss'); }
    if (kind === 'eagle') { cr.act = { name: 'screech', t: 0, dur: 0.8 }; sfx('screech'); }
    if (kind === 'shiba') { cr.act = { name: 'bark', t: 0, dur: 0.6 }; sfx('bark'); say('Woof!', cr.N.head); }
    if (kind === 'rat') { cr.act = { name: 'bark', t: 0, dur: 0.5 }; sfx('squeak'); say('Squeak!', cr.N.head); }
    if (kind === 'ocelot') { cr.act = { name: 'roar', t: 0, dur: 1.4 }; sfx('roar'); }
    if (kind === 'snake') {
      cr.act = { name: 'strike', t: 0, dur: 0.5 };
      cr.vel.x += Math.sin(cr.yaw) * 5; cr.vel.z += Math.cos(cr.yaw) * 5; sfx('hiss');
    }
  }
  function updateCritters(dt) {
    for (const cr of CRITTERS) {
      if (cr.cfg.hero || cr.held || cr.off) continue;   // the hero's own forms are driven by updateHeroForm; held ones go where the tail takes them
      if (cr.snare > 0) { cr.snare -= dt; cr.vel.set(0, 0, 0); continue; }   // held by roots
      let it;
      if (ctrl === cr.id) {
        it = camIntent();
        if (input.roll) critterSpecial(cr);
        if (cr.id === 'snake' && input.crouch) cr.act = cr.act && cr.act.name === 'coil' ? null : { name: 'coil', t: 0, dur: Infinity, lock: true };
      } else it = cr.cfg.ai(cr, dt);
      if (cr.act) {
        cr.act.t += dt;
        if (cr.act.t >= cr.act.dur || (cr.act.dur === Infinity && it.mag > 0.3 && ctrl === cr.id)) cr.act = null;
        else if (cr.act.lock) { it.mag = 0; it.wx = it.wz = 0; it.jump = false; }
      }
      stepCritter(cr, it, dt);
    }
  }

  // Spider: alternating tetrapod gait (legs 1 and 3 on one side move with 2 and 4 on the other).
  function spiderPose(cr, dt, t) {
    const N = cr.N, A = cr.A, wall = cr.state === 'wall', R = cr.cfg.radius;
    const hs = wall ? cr.climbSpeed : Math.hypot(cr.vel.x, cr.vel.z);
    const onSomething = wall || cr.grounded || cr.state === 'swim';
    A.gait = damp(A.gait, onSomething ? clamp(hs / 0.6, 0, 1) : 0, 8, dt);
    A.air = damp(A.air, onSomething ? 0 : 1, 8, dt);
    A.phase += dt * Math.PI * 2 * (1.3 + 0.55 * hs);
    A.w = damp(A.w, cr.act && cr.act.name === 'rear' ? 1 : 0, 6, dt);
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    for (const [S, s] of SIDES) {
      for (let i = 1; i <= 4; i++) {
        const L = (n) => N['leg' + i + n + S], ax = cr.legAxis['leg' + i + S];
        const q = A.phase + ((i + (s > 0 ? 0 : 1)) % 2) * Math.PI;
        const swing = Math.sin(q) * 0.38 * A.gait, lift = Math.max(0, Math.cos(q)) * 0.55 * A.gait;
        const twitch = 0.04 * Math.sin(t * 1.7 + i * 2 + s) * (1 - A.gait);
        L('Coxa').rotation.y = -s * (swing + twitch);
        L('Femur').quaternion.setFromAxisAngle(ax, lift + 0.35 * A.air + (i === 1 ? 1.1 : i === 2 ? 0.45 : 0) * A.w);
        L('Tibia').quaternion.setFromAxisAngle(ax, -0.5 * lift - (i <= 2 ? 0.4 : 0) * A.w);
        L('Metatarsus').quaternion.setFromAxisAngle(ax, -0.2 * lift);
      }
      N['palp1' + S].rotation.y = 0.25 * Math.sin(A.phase + s) * (0.4 + A.gait);
      N['palp2' + S].rotation.x = -0.7 * A.w;
      N['fang' + S].rotation.set(-0.6 * A.w, 0, s * 0.3 * A.w);
    }
    N.abdomen1.rotation.x = 0.05 * Math.sin(A.phase * 2) * A.gait - 0.35 * A.w;
    if (wall) {   // belly to the wall, head up
      const w = cr.wall;
      cr.root.position.set(cr.pos.x + w.nx * (0.85 - R), cr.pos.y + 0.6, cr.pos.z + w.nz * (0.85 - R));
      cr.root.rotation.set(-Math.PI / 2, cr.yaw, 0);
      cr.body.position.y = -cr.cfg.pivot;
      A.lowH = 0;
      return;
    }
    plantCritter(cr, dt, -0.35 * A.w);
  }
  function plantCritter(cr, dt, extraPitch) {
    const A = cr.A, c = cr.cfg;
    cr.root.position.set(cr.pos.x, cr.visY + c.pivot, cr.pos.z);
    cr.root.rotation.set(cr.pitch + extraPitch, cr.yaw, cr.roll);
    cr.body.position.y = -c.pivot;
    if (cr.grounded && cr.plant.length) {
      cr.root.updateMatrixWorld(true);
      let low = Infinity;
      for (const [p, m] of cr.plant) low = Math.min(low, p.matrixWorld.elements[13] - m);
      A.lowH = damp(A.lowH, cr.visY - low, 20, dt);
    } else A.lowH = damp(A.lowH, 0, 10, dt);
    cr.body.position.y = -c.pivot + A.lowH;
  }
  // Eagle: flaps to climb, glides to cruise, folds its wings on the ground, tail fans in flight.
  function eaglePose(cr, dt, t) {
    const N = cr.N, A = cr.A, flying = cr.state === 'fly', hs = Math.hypot(cr.vel.x, cr.vel.z);
    A.fly = damp(A.fly, flying ? 1 : 0, 5, dt);
    A.gait = damp(A.gait, cr.state === 'land' && cr.grounded ? clamp(hs / 0.5, 0, 1) : 0, 8, dt);
    A.air = damp(A.air, cr.state === 'land' && !cr.grounded ? 1 : 0, 8, dt);
    const climbing = flying && (cr.vel.y > 1 || hs < 4);
    A.flapAmp = damp(A.flapAmp, flying ? (climbing ? 0.9 : cr.vel.y < -3 ? 0.05 : 0.22) : A.air * 0.6, 3, dt);
    A.flap += dt * Math.PI * 2 * (climbing ? 2.6 : 1.6);
    const beat = Math.floor(A.flap / (Math.PI * 2));
    if (beat !== A.beat && A.flapAmp > 0.4) sfx('flap', 0.5);
    A.beat = beat;
    A.phase += dt * Math.PI * 2 * (1.6 + 1.2 * hs);
    const act = cr.act ? cr.act.name : '';
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    const open = clamp(A.fly + A.air * 0.7 + (act === 'screech' ? 0.5 : 0), 0, 1), fold = 1 - open;
    const amp = A.flapAmp, wb = Math.sin(A.flap), bend = 0.5 + 0.5 * Math.cos(A.flap);
    for (const [S, s] of SIDES) {
      N['wingShoulder' + S].rotation.set(0, s * lerp(0.12 * amp * Math.cos(A.flap), 1.25, fold), s * lerp(0.12 + amp * wb, -0.2, fold));
      N['wingElbow' + S].rotation.y = -s * lerp(0.4 * amp * bend, 2.5, fold);
      N['wingWrist' + S].rotation.y = s * lerp(0.45 * amp * bend, 2.6, fold);
      for (let i = 1; i <= 5; i++) N['primary' + i + S].rotation.y = s * lerp((i - 3) * 0.06 * (1 - bend * amp), 0.15, fold);
      const q = A.phase + (s > 0 ? 0 : Math.PI), lift = Math.max(0, Math.cos(q)) * A.gait;
      N['hip' + S].rotation.x = -0.35 * Math.sin(q) * A.gait - 0.2 * lift + A.fly * 1.3;
      N['knee' + S].rotation.x = 0.4 * lift - A.fly * 0.3;
      N['ankle' + S].rotation.x = -0.5 * lift + A.fly * 1.1;
      for (let i = 1; i <= 3; i++) { N['toe' + i + 'a' + S].rotation.x = A.fly * 0.8; N['toe' + i + 'b' + S].rotation.x = A.fly * 0.6; }
    }
    for (let i = 1; i <= 5; i++) N['tailFeather' + i].rotation.y = (i - 3) * 0.2 * A.fly;
    N.tail1.rotation.x = 0.3 * cr.pitch;
    const look = cr.state === 'land' ? 0.6 * Math.sin(t * 0.5) * (1 - A.gait) : 0;
    const bodyPitch = cr.pitch + 0.55 * A.fly;
    N.neck1.rotation.x = 0.35 * A.fly; N.neck2.rotation.x = -0.15;
    N.neck4.rotation.y = look * 0.5;
    N.head.rotation.set(-bodyPitch * 0.8 - 0.1, look * 0.5, 0);
    if (act === 'screech') { N.beakLower.rotation.x = 0.6; N.neck1.rotation.x -= 0.3; N.head.rotation.x -= 0.3; }
    if (act === 'preen') {   // beak into the wing feathers
      const k = Math.sin(Math.min(1, cr.act.t / cr.act.dur) * Math.PI);
      N.neck1.rotation.x += 0.6 * k; N.neck2.rotation.y = 0.9 * k; N.neck3.rotation.y = 0.6 * k; N.head.rotation.x += 0.5 * k + 0.1 * Math.sin(t * 9) * k;
    }
    plantCritter(cr, dt, 0.55 * A.fly);
  }
  // Snake: a sideways wave runs down the body; coils up when resting; rears and opens its jaw when threatened.
  function snakePose(cr, dt, t) {
    const N = cr.N, A = cr.A, hs = Math.hypot(cr.vel.x, cr.vel.z), act = cr.act ? cr.act.name : '';
    A.move = damp(A.move, clamp(hs / 0.8, 0, 1), 4, dt);
    A.phase += dt * (hs * 3.3 + 0.6);
    A.coil = damp(A.coil, act === 'coil' ? 1 : 0, 2.5, dt);
    A.raise = damp(A.raise, act === 'threat' ? 1 : act === 'coil' ? 0.45 : act === 'strike' ? 0.8 : 0, 6, dt);
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    for (let i = 2; i <= 30; i++) {
      const wave = Math.sin(A.phase - i * 0.55) * (0.26 * A.move + 0.04);
      N['spine' + i].rotation.y = lerp(wave, 0.42 - i * 0.006, A.coil);
    }
    for (let i = 2; i <= 5; i++) N['spine' + i].rotation.x = -0.22 * A.raise;   // the raised front curves back down to the ground
    N.neck.rotation.set(0.2 * A.raise, -0.15 * Math.sin(A.phase) * A.move, 0);
    N.head.rotation.x = 0.1 * A.raise;
    N.jaw.rotation.x = act === 'threat' ? 0.5 + 0.2 * Math.sin(t * 12) : act === 'strike' ? 0.9 : 0;
    N.tongue.rotation.x = (t % 2.2) < 0.35 ? 0.15 * Math.sin(t * 40) : 0;
    cr.root.position.set(cr.pos.x, cr.visY + cr.cfg.pivot + 0.55 * A.raise, cr.pos.z);
    cr.root.rotation.set(0, cr.yaw, 0);
    cr.body.position.y = -cr.cfg.pivot;
  }
  function poseCritters(dt, t) {
    for (const cr of CRITTERS) if (!cr.off) cr.cfg.pose(cr, dt, t);
  }

  // Four-legged animal animation shared by the Shiba, rat and ocelot forms: walk and trot blending into a gallop,
  // a swimming paddle, a jump pose, wings that fold or beat (ocelot), a wagging tail, twitching whiskers (rat).
  const QUAD_TROT = { hindL: 0, frontR: 0, hindR: 0.5, frontL: 0.5 };
  const QUAD_GALLOP = { hindL: 0, hindR: 0.1, frontL: 0.45, frontR: 0.55 };
  // The gallop is driven by the spine (after a puppy run cycle): bunched up with all four feet under the body, then
  // fully stretched out in the reach. Neck counters, the tail and ears lag behind.
  function gallopFlex(N, ph, run, gait) {
    const k = run * gait;
    if (k < 0.01) return;
    const g = Math.sin(ph);   // +1 gathered, -1 stretched
    for (let i = 1; N['spine' + i]; i++) N['spine' + i].rotation.x += 0.1 * g * k;
    if (N.neck1) N.neck1.rotation.x -= 0.16 * g * k;
    for (let i = 1; N['tail' + i]; i++) N['tail' + i].rotation.x += 0.22 * Math.sin(ph - 0.8 - i * 0.3) * k;
    for (const S of ['L', 'R']) if (N['ear1' + S]) N['ear1' + S].rotation.x += 0.35 * Math.sin(ph - 1.3) * k;
  }
  function quadPose(cr, dt, t) {
    const N = cr.N, A = cr.A, c = cr.cfg, hs = Math.hypot(cr.vel.x, cr.vel.z);
    const flying = cr.state === 'fly', swimming = cr.state === 'swim', onLand = cr.state === 'land';
    A.fly = damp(A.fly, flying ? 1 : 0, 5, dt);
    A.swim = damp(A.swim, swimming ? 1 : 0, 5, dt);
    A.air = damp(A.air, onLand && !cr.grounded ? 1 : 0, 8, dt);
    A.gait = damp(A.gait, onLand && cr.grounded ? clamp(hs / (0.4 * c.walk), 0, 1) : 0, 8, dt);
    A.run = damp(A.run, clamp((hs - c.walk * 1.2) / Math.max(0.1, c.run - c.walk * 1.2), 0, 1), 5, dt);
    A.phase += dt * Math.PI * 2 * (swimming ? 1.2 : (0.9 + 0.35 * hs / c.walk) * (c.stride || 1));
    const step = Math.floor(A.phase / Math.PI);
    if (step !== A.beat && A.gait > 0.5) footstep(cr.pos, cr.cfg.mass || 1, A.run, true);
    A.beat = step;
    const ea = cr.act, name = ea ? ea.name : '';
    A.w = damp(A.w, ea ? 1 : 0, 7, dt);
    A.wag = damp(A.wag, hs > 0.5 || name === 'bark' ? 1 : 0.4, 3, dt);
    A.ePitch = damp(A.ePitch, name === 'sit' ? -0.45 : name === 'roar' ? -0.12 : 0, 5, dt);
    const ph = A.phase;
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    for (let i = 1; N['spine' + i]; i++) {
      N['spine' + i].rotation.set(0.07 * Math.sin(ph + i * 0.4) * A.run * A.gait, 0.04 * Math.sin(ph) * A.gait * (1 - A.run) + 0.05 * Math.sin(ph - i * 0.5) * A.swim, 0);
    }
    N.neck1.rotation.x = -0.4 * A.swim + 0.25 * A.fly - 0.1 * A.run * A.gait;
    N.head.rotation.x = 0.35 * A.swim - 0.25 * A.fly - cr.pitch * 0.6;
    let tn = 0;
    while (N['tail' + (tn + 1)]) tn++;
    for (let i = 1; i <= tn; i++) {
      N['tail' + i].rotation.set(lerp(0, i <= tn / 2 ? -0.1 : 0.12, A.fly) + 0.05 * Math.sin(t * 1.2 - i * 0.5) * (1 - A.gait),
        (c.tailWag || 0.15) * A.wag * Math.sin(t * (6 + 6 * A.wag) - i * 0.6) + 0.25 * Math.sin(t * 3.2 - i * 0.8) * A.swim + 0.15 * cr.roll * A.fly, 0);
    }
    for (const [S, s] of SIDES) {
      if (N['ear1' + S]) N['ear1' + S].rotation.set(-0.5 * A.swim - 0.3 * A.run - 0.5 * A.fly, 0, s * 0.12 * Math.pow(Math.max(0, Math.sin(t * 0.9 + s * 2)), 8));
      for (let i = 1; N['whisker' + i + S]; i++) N['whisker' + i + S].rotation.y = s * 0.15 * Math.sin(t * 14 + i * 1.7);
      for (const end of ['front', 'hind']) {
        const key = end + S, q = ph + Math.PI * 2 * lerp(QUAD_TROT[key], QUAD_GALLOP[key], A.run);
        const amp = (0.45 + 0.42 * A.run) * A.gait, sq = Math.sin(q), lift = Math.max(0, Math.cos(q)) * A.gait * (0.8 + 0.4 * A.run);
        const pq = ph + (s > 0 ? 0 : Math.PI) + (end === 'hind' ? Math.PI : 0), pd = A.swim;
        if (end === 'front') {
          N['shoulder' + S].rotation.x = -amp * sq - 0.6 * A.air + 1.0 * A.fly + (-0.5 - 0.6 * Math.sin(pq)) * pd;
          N['elbow' + S].rotation.x = -0.15 * lift + 0.2 * A.air - 0.9 * A.fly;
          N['wrist' + S].rotation.x = 1.2 * lift + 0.5 * A.air + 0.8 * A.fly + 0.8 * Math.max(0, Math.cos(pq)) * pd;
        } else {
          N['hip' + S].rotation.x = -amp * sq - 0.2 * lift + 0.6 * A.air + 1.0 * A.fly + (0.3 - 0.5 * Math.sin(pq)) * pd;
          N['knee' + S].rotation.x = 0.6 * lift + 0.5 * A.air - 0.3 * A.fly + 0.4 * Math.max(0, Math.cos(pq)) * pd;
          N['hock' + S].rotation.x = -0.9 * lift - 0.5 * A.air + 0.4 * A.fly;
        }
        for (let i = 1; i <= 4; i++) N[end + 'Toe' + i + 'a' + S].rotation.x = 0.4 * lift + 0.4 * (A.swim + A.fly);
      }
      if (N['wingShoulder' + S]) {   // the ocelot's wings: beating in the air, folded on the back otherwise
        const fold = 1 - clamp(A.fly + 0.6 * A.air, 0, 1), amp = A.flapAmp, beat = Math.sin(A.flap), bend = 0.5 + 0.5 * Math.cos(A.flap);
        N['wingBase' + S].rotation.z = s * lerp(0, -0.35, fold);
        N['wingShoulder' + S].rotation.set(0, s * lerp(amp * 0.15 * Math.cos(A.flap), 1.3, fold), s * lerp(0.1 + amp * beat, -0.25, fold));
        N['wingElbow' + S].rotation.y = -s * lerp(0.35 * amp * bend, 2.6, fold);
        N['wingWrist' + S].rotation.y = s * lerp(0.4 * amp * bend, 2.5, fold);
      }
    }
    if (N.wingShoulderL) {
      const climbing = flying && (cr.vel.y > 1 || hs < 5);
      A.flapAmp = damp(A.flapAmp, flying ? (cr.vel.y < -3 ? 0.12 : climbing ? 0.95 : 0.6) : 0, 4, dt);
      const before = Math.floor(A.flap / (Math.PI * 2));
      A.flap += dt * Math.PI * 2 * (climbing ? 2.4 : 1.7);
      if (Math.floor(A.flap / (Math.PI * 2)) !== before && A.flapAmp > 0.3) sfx('flap', A.flapAmp);
    }
    // Emotes and specials, blended in.
    if (A.w > 0.01 && name) {
      const w = A.w;
      const L2 = (node, x, y, z) => { node.rotation.x = lerp(node.rotation.x, x, w); node.rotation.y = lerp(node.rotation.y, y, w); node.rotation.z = lerp(node.rotation.z, z, w); };
      if (name === 'sit') {
        for (const [S, s] of SIDES) {
          L2(N['hip' + S], -0.75, 0, s * 0.1); L2(N['knee' + S], 1.9, 0, 0); L2(N['hock' + S], -1.55, 0, 0);
          L2(N['shoulder' + S], 0.45, 0, 0); L2(N['elbow' + S], 0, 0, 0); L2(N['wrist' + S], 0, 0, 0);
        }
        L2(N.neck1, 0.3, 0, 0); L2(N.head, 0.2, 0, 0);
      }
      if (name === 'bark' || name === 'roar') {
        const o = Math.sin(Math.min(1, ea.t / ea.dur) * Math.PI);
        L2(N.neck1, -0.4 * o, 0, 0); L2(N.head, -0.2 * o, 0, 0); L2(N.jaw, 0.7 * o, 0, 0);
      }
    }
    gallopFlex(N, A.phase, A.run, A.gait);
    plantCritter(cr, dt, A.ePitch);
    if (cr.membrane) updateFormMembrane(cr);
  }
  // A wing membrane for a form with the ocelot's wings, rebuilt from its joints every frame.
  function addFormMembrane(cr) {
    cr.membraneTris = [];
    for (const S of ['L', 'R']) {
      const fan = ['wingF1Tip', 'wingF1c', 'wingF2Tip', 'wingF2c', 'wingF3Tip', 'wingF3c'].map((n) => n + S);
      const W = 'wingWrist' + S, E = 'wingElbow' + S, SH = 'wingShoulder' + S, BK = 'spine1';
      for (let i = 0; i < fan.length - 1; i++) cr.membraneTris.push([W, fan[i], fan[i + 1]]);
      cr.membraneTris.push([W, fan[fan.length - 2], E], [E, fan[fan.length - 2], BK], [SH, E, BK]);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(cr.membraneTris.length * 9), 3));
    cr.membrane = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xd9c9a8, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false }));
    cr.membrane.frustumCulled = false;
    cr.membrane.visible = false;
    scene.add(cr.membrane);
  }
  function updateFormMembrane(cr) {
    cr.root.updateMatrixWorld(true);
    const arr = cr.membrane.geometry.attributes.position.array;
    let k = 0;
    for (const tri of cr.membraneTris) for (const n of tri) { const e = cr.N[n].matrixWorld.elements; arr[k++] = e[12]; arr[k++] = e[13]; arr[k++] = e[14]; }
    cr.membrane.geometry.attributes.position.needsUpdate = true;
    cr.membrane.geometry.computeVertexNormals();
  }
  spider.cfg.pose = spiderPose; eagle.cfg.pose = eaglePose; snake.cfg.pose = snakePose;

