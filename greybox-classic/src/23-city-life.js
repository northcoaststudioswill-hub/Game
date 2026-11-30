  /* ---------------------------------------------------------------- CITY LIFE
     Traffic lights, traffic and pedestrians.
       Lights: a 22 s cycle. North-south streets get green first (9 s, then 2 s amber), then Cross Street.
       Traffic: cars drive their lanes (keeping right), queue, stop at red lights and the bus runs east along Cross
         Street. They brake for anyone in the road, but late: a driver needs about a third of a second to react, so
         if she darts out close in front of a fast car she gets hit and goes flying. They honk.
       Pedestrians: 20 people on a light 21-joint skeleton (no fingers or toes), drawn in two draw calls. They walk
         round the blocks, wait for the lights and cross at the crosswalks, run from beasts (the spider, the snake,
         the ocelot, and her in any beast form), stop and point when she transforms, glides or hangs by her tail,
         and get knocked flat by cars, by her at a sprint, by thrown crates and by the wrecking ball, then get up. */
  const LIGHTS = { t: 0, cycle: 22 };
  const nsGreen = () => LIGHTS.t < 9, nsAmber = () => LIGHTS.t >= 9 && LIGHTS.t < 11;
  const ewGreen = () => LIGHTS.t >= 11 && LIGHTS.t < 20, ewAmber = () => LIGHTS.t >= 20;
  function updateLights(dt) {
    LIGHTS.t = (LIGHTS.t + dt) % LIGHTS.cycle;
    TL_MAT.ns.color.setHex(nsGreen() ? 0x3ccf6a : nsAmber() ? 0xffb020 : 0xe24b3b);
    TL_MAT.ew.color.setHex(ewGreen() ? 0x3ccf6a : ewAmber() ? 0xffb020 : 0xe24b3b);
  }

  // ---- Traffic. A lane is a straight line along x or z; cars enter at one end and leave at the other.
  const LANE_OFF = 1.3;
  const LANES = [];
  for (const c of [44.5, 85, 125]) {
    LANES.push({ axis: 'z', dir: 1, c: c - LANE_OFF, s0: -39.5, s1: 39.5, road: 'ns', stops: [-9] });   // northbound keeps right (to -x)
    LANES.push({ axis: 'z', dir: -1, c: c + LANE_OFF, s0: 39.5, s1: -39.5, road: 'ns', stops: [5] });
  }
  LANES.push({ axis: 'x', dir: 1, c: -2 + LANE_OFF, s0: 41, s1: 139.5, road: 'ew', stops: [78, 118] });   // eastbound
  LANES.push({ axis: 'x', dir: -1, c: -2 - LANE_OFF, s0: 139.5, s1: 41, road: 'ew', stops: [132, 92, 52] });
  const CARS = [];
  function makeVehicle(kind, color) {
    const bus = kind === 'bus', L = bus ? 11 : 4.3, W = bus ? 2.5 : 1.8, H = bus ? 3.15 : 1.7;
    const g = new T.Group();
    const add = (w, h, d, y, z, col) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(col)); m.position.set(0, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    if (bus) { add(W, 2.8, L, 0.35, 0, color); add(W + 0.04, 1, L - 1.5, 1.6, 0, COOL); }
    else { add(W, 0.8, L, 0.28, 0, color); add(1.6, 0.62, 2.2, 1.08, -0.2, color); add(1.62, 0.4, 2.0, 1.15, -0.2, COOL); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) add(0.24, bus ? 0.9 : 0.6, bus ? 0.9 : 0.62, 0, a * L * 0.32, 0x4a5057).position.x = b * W * 0.45;
    scene.add(g);
    const solid = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: H - 0.6, ramp: null, climb: false, vehicle: true };
    solids.push(solid);
    const car = { kind, g, L, W, H, solid, lane: null, s: 0, v: 0, jit: bus ? 0 : Math.random() * 2, maxV: 0, seeT: 0, honkT: 0, grow: 1 };
    CARS.push(car);
    return car;
  }
  function placeCar(car, lane, s) {
    car.lane = lane; car.s = s; car.v = car.maxV * 0.6; car.seeT = 0; car.grow = 0;
  }
  function carPos(car) {   // centre of the car in the world
    const ln = car.lane;
    return ln.axis === 'z' ? [ln.c, car.s] : [car.s, ln.c];
  }
  function syncCar(car) {
    const ln = car.lane, [x, z] = carPos(car), sc = Math.min(1, car.grow);
    car.g.position.set(x, 0, z);
    car.g.rotation.y = ln.axis === 'z' ? (ln.dir > 0 ? 0 : Math.PI) : (ln.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    car.g.scale.setScalar(Math.max(0.01, sc));
    const hl = car.L / 2, hw = car.W / 2, s = car.solid;
    if (ln.axis === 'z') { s.x0 = x - hw; s.x1 = x + hw; s.z0 = z - hl; s.z1 = z + hl; } else { s.x0 = x - hl; s.x1 = x + hl; s.z0 = z - hw; s.z1 = z + hw; }
    if (sc < 0.9) s.y1 = -10; else s.y1 = car.H - 0.6;   // no collider while it is still appearing
  }
  (function spawnTraffic() {
    if (!MOD.cityLife) return;
    const pick = [0, 1, 2, 3, 4, 5, 6, 7, 0, 3];
    pick.forEach((li, i) => { const c = makeVehicle('car', CAR_COLS[i % CAR_COLS.length]); const ln = LANES[li]; placeCar(c, ln, ln.s0 + ln.dir * (6 + (i * 13) % 60)); c.grow = 1; });
    const b = makeVehicle('bus', 0xa59f86); placeCar(b, LANES[6], 70); b.grow = 1;
  })();
  // Everything a car can hit or should stop for, with where it is and how big.
  function roadUsers() {
    const L = bodies().map((q) => ({ b: q.b, R: q.R, h: q.h, m: q.m, human: q.human, cr: q.cr }));
    for (const p of PEDS) if (p.state !== 'down' && !p.off) L.push({ b: p, R: 0.25, h: 1.7, m: 1, ped: p });
    return L;
  }
  function honk(car) { if (car.honkT <= 0) { sfx('honk', 1, car.g.position); car.honkT = 2.5; } }
  function updateTraffic(dt) {
    const users = roadUsers();
    CARS.forEach((car, ci) => { car.off = car.kind === 'car' && ci >= TUNE.cars; car.g.visible = !car.off; if (car.off) car.solid.y1 = -10; });
    for (const car of CARS) {
      if (car.off) continue;
      car.maxV = car.kind === 'bus' ? TUNE.carSpeed * 0.8 : TUNE.carSpeed + car.jit;
      const ln = car.lane, dir = ln.dir, front = car.s + dir * car.L / 2;
      car.honkT -= dt; car.grow += dt * 2.5;
      if (car.snare > 0) { car.snare -= dt; car.v = 0; if (Math.random() < dt * 0.6) honk(car); syncCar(car); continue; }   // held by roots
      let target = car.maxV, emergency = false;
      // Queue behind the car ahead in the same lane.
      for (const o of CARS) {
        if (o === car || o.lane !== ln || o.off) continue;
        const gap = (o.s - car.s) * dir - (o.L + car.L) / 2;
        if (gap > -0.5 && gap < 3 + car.v * 1.5) target = Math.min(target, Math.max(0, (gap - 2) * 1.5));
      }
      // Lights: stop at the line on red, or on amber if there is room to stop.
      const green = ln.road === 'ns' ? nsGreen() : ewGreen(), amber = ln.road === 'ns' ? nsAmber() : ewAmber();
      if (!green) for (const sl of ln.stops) {
        const d = (sl - front) * dir;
        if (d < -0.5 || d > 30) continue;
        if (amber && d < car.v * car.v / 12) continue;   // too close to stop: go through on amber
        target = Math.min(target, Math.max(0, d - 0.5) * 1.2);
      }
      const wa = wallAhead(car, front, dir);   // a root wall across the lane
      if (wa < 30) target = Math.min(target, Math.max(0, wa - 1) * 1.2);
      // People and animals in the lane ahead: the driver reacts a beat late.
      const [cx, cz] = carPos(car), fx = ln.axis === 'x' ? dir : 0, fz = ln.axis === 'z' ? dir : 0;
      let seen = false;
      for (const u of users) {
        const dx = u.b.pos.x - cx, dz = u.b.pos.z - cz, along = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx);
        if (lat > car.W / 2 + u.R + 0.3 || u.b.pos.y > car.H || u.b.pos.y + u.h < 0) continue;
        const ahead = along - car.L / 2 - u.R;
        if (ahead > -0.3 && ahead < 4 + car.v * 1.3) { seen = true; if (car.seeT > TUNE.reaction) { target = 0; emergency = ahead < car.v * 0.8; } }
        // A hit: something in front of the bumper while the car is moving.
        if (ahead < 0.25 && ahead > -car.L * 0.5 && car.v > 2.5 && car.grow >= 1) hitByCar(car, u, fx, fz);
      }
      car.seeT = seen ? car.seeT + dt : 0;
      if (seen && car.seeT > TUNE.reaction && car.v > 3) honk(car);
      const rate = target < car.v ? (emergency ? 10 : 6) : 3;
      car.v = target < car.v ? Math.max(target, car.v - rate * dt) : Math.min(target, car.v + rate * dt);
      car.s += dir * car.v * dt;
      if ((car.s - ln.s1) * dir > 0) {   // off the end: come back in at the start of a lane with room
        const opts = car.kind === 'bus' ? [LANES[6]] : LANES;
        const nl = opts[Math.floor(Math.random() * opts.length)];
        if (!CARS.some((o) => o !== car && o.lane === nl && Math.abs(o.s - nl.s0) < 14)) placeCar(car, nl, nl.s0);
        else car.s = ln.s1;
      }
      syncCar(car);
    }
  }
  function hitByCar(car, u, fx, fz) {
    const v = car.v, b = u.b, side = (b.pos.x - car.g.position.x) * fz - (b.pos.z - car.g.position.z) * fx > 0 ? 1 : -1;
    const lx = fz * side, lz = -fx * side;   // thrown forward and a little to the side
    const vx = fx * v * 0.95 + lx * 1.5, vz = fz * v * 0.95 + lz * 1.5, vy = 2.5 + v * 0.3;
    honk(car); sfx('thunk', 1); car.v *= 0.55;
    if (u.human) { if (!RD.on && P.act?.type !== 'wallcatch') { if (hitRagdoll(vx, vy, vz, 4) === 'ragdoll') say('Ow!', nodes.head); cam.shake = 0.5; } return; }
    if (u.ped) { knockPed(u.ped, vx, vy, vz); return; }
    const k = 1 / Math.sqrt(Math.max(0.5, u.m / 2));
    b.vel.set(vx * k, vy * k, vz * k);
    if ('grounded' in b) b.grounded = false;
    if (u.cr && u.cr.state === 'fly') u.cr.state = 'land';
    if (u.cr === P.formCr) cam.shake = 0.4;
  }

  // ---- Pedestrians: a 21-joint skeleton posed by hand each frame (no scene graph), all in two instanced meshes.
  const PED_J = ['pelvis', 'spine', 'chest', 'neck', 'head'];
  for (const S of ['L', 'R']) PED_J.push('shoulder' + S, 'elbow' + S, 'wrist' + S, 'hand' + S, 'hip' + S, 'knee' + S, 'ankle' + S, 'toe' + S);
  const PJ = Object.fromEntries(PED_J.map((n, i) => [n, i]));
  const PED_BONES = [['spine', 'pelvis'], ['chest', 'spine'], ['neck', 'chest'], ['head', 'neck']];
  for (const S of ['L', 'R']) PED_BONES.push(['shoulder' + S, 'chest'], ['elbow' + S, 'shoulder' + S], ['wrist' + S, 'elbow' + S], ['hand' + S, 'wrist' + S],
    ['hip' + S, 'pelvis'], ['knee' + S, 'hip' + S], ['ankle' + S, 'knee' + S], ['toe' + S, 'ankle' + S]);
  const PED_R = PED_J.map((n) => n === 'head' ? 0.1 : n === 'pelvis' ? 0.05 : /chest|spine/.test(n) ? 0.042 : /hand|toe/.test(n) ? 0.022 : 0.032);
  const PED_COL = PED_J.map((n) => new T.Color(/L$/.test(n) ? 0x3d95ff : /R$/.test(n) ? 0xff5a52 : 0xffb020));
  PED_COL[PJ.head] = new T.Color(0xf2f3f5);
  const PED_N = 40;   // room for the Tune panel's maximum; TUNE.peds are out walking
  const PED_CAP = 72;  // everyone who can be drawn: the crowd, Techs and people a game adds with kit.pedestrians
  const pedJoints = new T.InstancedMesh(new T.SphereGeometry(1, 10, 7), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }), PED_CAP * PED_J.length);   // the crowd, the Techs and any a game adds
  const pedBones = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6), new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 }), PED_CAP * PED_BONES.length);
  for (const m of [pedJoints, pedBones]) { m.castShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); }
  for (let i = 0; i < PED_N; i++) PED_J.forEach((n, j) => pedJoints.setColorAt(i * PED_J.length + j, PED_COL[j]));
  // Sidewalk loops round three blocks (corners), and the crosswalks that join them.
  const LOOPS = [
    [[50, 3], [80, 3], [80, 39], [50, 39]],      // Downtown
    [[50, -7], [50, -39], [80, -39], [80, -7]],  // Back alley
    [[90, 3], [120, 3], [120, 39], [90, 39]]     // City park
  ];
  const CROSSINGS = [   // [loop, corner] <-> [loop, corner]; 'ew' = across Cross Street (wait for its red), 'ns' = across Middle Street
    { a: [0, 0], b: [1, 0], road: 'ew' }, { a: [0, 1], b: [1, 3], road: 'ew' }, { a: [0, 1], b: [2, 0], road: 'ns' }];
  const crossOk = (road) => road === 'ew' ? LIGHTS.t < 6 : LIGHTS.t >= 11 && LIGHTS.t < 17;   // walk signal, with time left to cross
  const PEDS = [];
  function makePed(loop, extra) {   // one walker somewhere along a route, heading for its next corner
    const pts = LOOPS[loop], k = Math.floor(Math.random() * pts.length), a = pts[k], b = pts[(k + 1) % pts.length], f = Math.random();
    const p = Object.assign({ pos: new T.Vector3(lerp(a[0], b[0], f), a[2] !== undefined ? a[2] : 0.15, lerp(a[1], b[1], f)), vel: new T.Vector3(), yaw: 0, loop,
      wp: (k + 1) % pts.length, dir: 1, speed: 1.15 + Math.random() * 0.4, scale: 0.88 + Math.random() * 0.16, phase: Math.random() * 6, state: 'walk', t: 0, run: 0,
      point: 0, tilt: 0, tiltAxis: new T.Vector3(1, 0, 0), cross: null, watchCool: 0, stuckT: 0, grounded: true, pts: PED_J.map(() => new T.Vector3()) }, extra || {});
    const idx = PEDS.length;
    PEDS.push(p);
    PED_J.forEach((n, j) => pedJoints.setColorAt(idx * PED_J.length + j, PED_COL[j]));
    if (pedJoints.instanceColor) pedJoints.instanceColor.needsUpdate = true;
    return p;
  }
  (function spawnPeds() {
    if (!MOD.cityLife) return;
    for (let i = 0; i < PED_N; i++) makePed(i % 3);
  })();
  function knockPed(p, vx, vy, vz) {
    if (p.state === 'down') return;
    if (isCrew(p) && crewHit(p, vx, vy, vz)) return;   // crew take a few hits (CREW)
    p.state = 'down'; p.t = 0; p.cross = null;
    p.vel.set(vx, vy, vz);
    const h = Math.hypot(vx, vz) || 1;
    p.tiltAxis.set(vz / h, 0, -vx / h);   // fall the way you were pushed
    sfx('bonk', 0.6, p.pos); impactSound(p.pos, Math.hypot(vx, vy, vz), 60, 'body');
    EVT.emit('knock', p);
  }
  const nearestCorner = (p) => { let best = 0, bd = Infinity; LOOPS[p.loop].forEach((c, i) => { const d = Math.hypot(c[0] - p.pos.x, c[1] - p.pos.z); if (d < bd) { bd = d; best = i; } }); return best; };
  function pedThreat(p) {   // the closest beast within 8 m, if any
    const list = [];
    for (const cr of CRITTERS) if (!cr.off && !cr.cfg.hero && (cr.c.id === 'spider' || cr.c.id === 'snake')) list.push(cr.pos);
    list.push(M.pos);
    if (P.form !== 'human' && P.formCr) list.push(P.formCr.pos);
    let best = null, bd = 8;
    for (const q of list) { const d = Math.hypot(q.x - p.pos.x, q.z - p.pos.z); if (d < bd && Math.abs(q.y - p.pos.y) < 6) { bd = d; best = q; } }
    return best;
  }
  function heroSpectacle() {   // something worth stopping to point at
    return MORPH.on || P.glide || P.tailHang || (P.form === 'shiba' && TAIL.huge) || TAIL.state === 'hook';
  }
  function updatePeds(dt) {
    const showOff = heroSpectacle(), hero = P.form !== 'human' && P.formCr ? P.formCr : P;
    for (const p of PEDS) {
      p.off = !p.role && !p.kit && PEDS.indexOf(p) >= TUNE.peds;
      if (p.off) continue;
      if (p.role === 'tech' && !['down', 'up', 'snared', 'carried', 'stagger'].includes(p.state)) techSense(p, dt);
      if (p.crew && !['down', 'up', 'snared', 'carried', 'stagger'].includes(p.state)) crewSense(p, dt);
      p.t += dt; p.watchCool -= dt;
      let mvx = 0, mvz = 0, sp = 0;
      if (p.state === 'down') {   // on the ground; slide to a stop, then get back up
        p.vel.y -= 18 * dt; p.pos.addScaledVector(p.vel, dt);
        const g = groundBelow(p, 0.2, 0.4);
        if (p.pos.y <= g) { p.pos.y = g; p.vel.y = 0; p.vel.x *= Math.exp(-5 * dt); p.vel.z *= Math.exp(-5 * dt); }
        collideWalls(p, 0.25, 0.6, 0.3);
        p.pos.x = inWorldX(p.pos.x, 0.3); p.pos.z = inWorldZ(p.pos.z, 0.3);
        p.tilt = damp(p.tilt, 1.45, 9, dt);
        if (p.t > 2.6 && !p.out) { p.state = 'up'; p.t = 0; }   // crew who are out stay down
      } else if (p.state === 'stagger') {   // rocked back by a hit, then straight back in
        p.tilt = 0.3 * Math.sin(Math.PI * clamp(p.t / 0.5, 0, 1));
        if (p.t > 0.5) { p.tilt = 0; p.state = 'walk'; }
      } else if (p.state === 'carried') {   // in the eagle's talons: it moves them
      } else if (p.state === 'snared') {   // held by roots; when they let go, run
        p.snare -= dt; p.vel.x *= 0.5; p.vel.z *= 0.5;
        if (p.snare <= 0) { p.state = p.role ? 'walk' : 'flee'; p.t = 0; p.fleeFrom = P.pos.clone(); }
      } else if (p.state === 'up') {
        p.tilt = damp(p.tilt, 0, 5, dt);
        if (p.t > 1) { p.tilt = 0; p.state = 'walk'; p.wp = nearestCorner(p); }
      } else if (p.role === 'tech' && techActive(p)) {
        [mvx, mvz, sp] = updateTech(p, dt);
      } else if (p.crew && p.crew.mode !== 'patrol') {
        [mvx, mvz, sp] = updateCrew(p, dt);
      } else {
        const threat = p.role ? null : pedThreat(p);
        if (threat) { p.state = 'flee'; p.t = 0; p.cross = null; p.fleeFrom = threat; }
        if (p.state === 'flee') {
          const dx = p.pos.x - p.fleeFrom.x, dz = p.pos.z - p.fleeFrom.z, d = Math.hypot(dx, dz) || 1;
          mvx = dx / d; mvz = dz / d; sp = 4.3;
          if (!threat && p.t > 2.5) { p.state = 'walk'; p.wp = nearestCorner(p); }
        } else if (!p.role && showOff && p.watchCool <= 0 && p.state !== 'watch' && hero.pos.distanceTo(p.pos) < 20) {
          p.state = 'watch'; p.t = 0; p.watchCool = 7;
        }
        if (p.state === 'watch') {
          p.yaw = Math.atan2(hero.pos.x - p.pos.x, hero.pos.z - p.pos.z);
          if (p.t > 3) p.state = 'walk';
        } else if (p.state === 'wait') {   // at the kerb, for the walk signal
          const c = p.cross, to = LOOPS[c.to[0]][c.to[1]];
          p.yaw = Math.atan2(to[0] - p.pos.x, to[1] - p.pos.z);
          if (crossOk(c.road)) p.state = 'cross';
        } else if (p.state === 'walk' || p.state === 'cross') {
          const tgt = p.state === 'cross' ? LOOPS[p.cross.to[0]][p.cross.to[1]] : LOOPS[p.loop][p.wp];
          const dx = tgt[0] - p.pos.x, dz = tgt[1] - p.pos.z, d = Math.hypot(dx, dz);
          if (d < 0.4) {
            if (p.state === 'cross') { p.loop = p.cross.to[0]; p.wp = p.cross.to[1]; p.cross = null; p.state = 'walk'; p.dir = Math.random() < 0.5 ? 1 : -1; }
            const c = CROSSINGS.find((q) => (q.a[0] === p.loop && q.a[1] === p.wp) || (q.b[0] === p.loop && q.b[1] === p.wp));
            if (c && p.state === 'walk' && Math.random() < 0.45) {
              const fromA = c.a[0] === p.loop && c.a[1] === p.wp;
              p.cross = { to: fromA ? c.b : c.a, road: c.road }; p.state = 'wait';
            } else p.wp = (p.wp + p.dir + LOOPS[p.loop].length) % LOOPS[p.loop].length;
          } else { mvx = dx / d; mvz = dz / d; sp = p.speed * (p.state === 'cross' ? 1.25 : 1); }
        }
      }
      if (p.state !== 'down' && p.state !== 'up' && p.state !== 'carried') {
        p.vel.x = damp(p.vel.x, mvx * sp, 6, dt); p.vel.z = damp(p.vel.z, mvz * sp, 6, dt);
        const ox = p.pos.x, oz = p.pos.z;
        p.pos.x += p.vel.x * dt; p.pos.z += p.vel.z * dt;
        p.hopT = Math.max(0, (p.hopT || 0) - dt);
        collideWalls(p, 0.25, 1.7, p.hopT > 0 ? 1.4 : 0.3);   // hopping over low cover (crew)
        p.pos.x = inWorldX(p.pos.x, 0.3); p.pos.z = inWorldZ(p.pos.z, 0.3);
        const g = groundBelow(p, 0.2, p.hopT > 0 ? 1.4 : 0.3);
        p.pos.y = g > p.pos.y - 1 ? damp(p.pos.y, g, 20, dt) : p.pos.y;
        const moved = Math.hypot(p.pos.x - ox, p.pos.z - oz) / Math.max(dt, 1e-4);
        if (sp > 0.1 && moved > 0.2) p.yaw = Math.atan2(p.vel.x, p.vel.z);
        p.stuckT = sp > 0.1 && moved < 0.25 ? p.stuckT + dt : 0;
        if (p.stuckT > 1.2 && p.state === 'walk') { p.wp = (p.wp + p.dir + LOOPS[p.loop].length) % LOOPS[p.loop].length; p.stuckT = 0; }   // blocked: head for the next corner
        p.phase += dt * (2.2 + 2.6 * Math.hypot(p.vel.x, p.vel.z));
      }
      p.run = damp(p.run, Math.hypot(p.vel.x, p.vel.z) > 2.5 ? 1 : 0, 6, dt);
      p.point = damp(p.point, p.state === 'watch' ? 1 : 0, 6, dt);
      // Knocked flat by her at a sprint (or a beast at speed), by a thrown crate or ball, or by the wrecking ball.
      if (p.state !== 'down' && p.state !== 'carried') {
        const hv = Math.hypot(hero.vel.x, hero.vel.z), hd = Math.hypot(hero.pos.x - p.pos.x, hero.pos.z - p.pos.z);
        const hr = hero === P ? TUNE.radius : hero.cfg.radius;
        if (!riding && !RD.on && hd < hr + 0.3 && hv > TUNE.pedKnock && Math.abs(hero.pos.y - p.pos.y) < 1.5) { knockPed(p, hero.vel.x * 0.8, 3, hero.vel.z * 0.8); sfx('thunk', 0.8); }
        else if (hd < hr + 0.28 && hd > 1e-3) {   // otherwise just make room; someone walking (or running) into her shoves her
          const into = (p.vel.x * (hero.pos.x - p.pos.x) + p.vel.z * (hero.pos.z - p.pos.z)) / hd;
          if (hero === P && into > TUNE.shoveSpeed && hv < 2) stumble('shove', (hero.pos.x - p.pos.x) / hd, (hero.pos.z - p.pos.z) / hd, p.state === 'flee' ? 2.6 : 1.3);
          p.pos.x -= (hero.pos.x - p.pos.x) / hd * (hr + 0.28 - hd); p.pos.z -= (hero.pos.z - p.pos.z) / hd * (hr + 0.28 - hd);
        }
        for (const pr of PROPS) {
          if (pr.carried || pr.popped) continue;
          const pv = Math.hypot(pr.vel.x, pr.vel.z), size = pr.r || Math.max(pr.hx, pr.hz);
          if (pv > 5 && Math.hypot(pr.pos.x - p.pos.x, pr.pos.z - p.pos.z) < size + 0.3 && pr.pos.y < p.pos.y + 1.7) knockPed(p, pr.vel.x * 0.6, 3, pr.vel.z * 0.6);
        }
        const wd = Math.hypot(WRECK.pos.x - p.pos.x, WRECK.pos.z - p.pos.z);
        if (MOD.physicsToys && wd < WRECK.r + 0.3 && WRECK.pos.y < p.pos.y + 1.8 && WRECK.pos.y > p.pos.y - WRECK.r) knockPed(p, WRECK.vel.x * 1.2, 4, WRECK.vel.z + Math.sign(p.pos.z - WRECK.pos.z) * 3);
      }
    }
    for (let i = 0; i < PEDS.length; i++) for (let j = i + 1; j < PEDS.length; j++) {   // people step round each other
      const a = PEDS[i], b = PEDS[j], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz);
      if (d > 0.5 || d < 1e-4 || a.state === 'down' || b.state === 'down' || a.off || b.off) continue;
      const push = (0.5 - d) / 2;
      a.pos.x -= dx / d * push; a.pos.z -= dz / d * push; b.pos.x += dx / d * push; b.pos.z += dz / d * push;
    }
    drawPeds();
  }
  // Pose one pedestrian into p.pts (world positions): a walk or run cycle, pointing, or flat on the ground.
  const pv = new T.Vector3(), pq = new T.Quaternion(), pq2 = new T.Quaternion(), pUp = new T.Vector3(0, 1, 0);
  function posePed(p) {
    const H = p.scale, run = p.run, gait = clamp(Math.hypot(p.vel.x, p.vel.z) / 1.2, 0, 1), ph = p.phase;
    const lean = 0.04 + 0.2 * run, bob = 0.03 * Math.abs(Math.sin(ph)) * gait;
    const A = (0.35 + 0.35 * run) * gait, P_ = p.pts;
    const set = (n, x, y, z) => P_[PJ[n]].set(x, y, z);
    const dirTo = (from, ang, len, out) => out.set(from.x, from.y - Math.cos(ang) * len, from.z + Math.sin(ang) * len);
    set('pelvis', 0, 0.93 * H + bob, 0);
    const pel = P_[PJ.pelvis];
    const up = (k) => [Math.sin(lean) * k, Math.cos(lean) * k];
    let [a, b] = up(0.2 * H); set('spine', 0, pel.y + b, a);
    [a, b] = up(0.42 * H); set('chest', 0, pel.y + b, a);
    [a, b] = up(0.6 * H); set('neck', 0, pel.y + b, a);
    [a, b] = up(0.73 * H); set('head', 0, pel.y + b, a);
    const chest = P_[PJ.chest];
    for (const [S, s] of [['L', 1], ['R', -1]]) {
      const lp = ph + (s > 0 ? 0 : Math.PI), thigh = A * Math.sin(lp), bend = (0.25 + 0.9 * run) * gait * Math.max(0, -Math.cos(lp)) + 0.05;
      set('hip' + S, s * 0.09 * H, pel.y - 0.05 * H, 0);
      dirTo(P_[PJ['hip' + S]], thigh, 0.43 * H, P_[PJ['knee' + S]]);
      dirTo(P_[PJ['knee' + S]], thigh - bend, 0.42 * H, P_[PJ['ankle' + S]]);
      P_[PJ['toe' + S]].copy(P_[PJ['ankle' + S]]).add(pv.set(0, -0.04 * H, 0.15 * H));
      set('shoulder' + S, s * 0.17 * H, chest.y + 0.04 * H, chest.z);
      let sw = -0.7 * A * Math.sin(lp), elb = 0.25 + 1.1 * run;
      if (p.role && techActive(p) && p.state !== 'snared' && p.state !== 'carried') { sw = 0.95; elb = 1.0; }   // tablet up
      if (p.state === 'snared' || p.state === 'carried') { sw = -2.5 + 0.45 * Math.sin(performance.now() / 70 + s * 2); elb = 0.4; }   // struggling, arms up
      if (S === 'R' && p.point > 0.01) { sw = lerp(sw, 1.45, p.point); elb = lerp(elb, 0.05, p.point); }   // pointing at her
      if (S === 'R' && p.crew && p.crew.atk) { const a = p.crew.atk; if (a.t < a.windup) { sw = -2.4; elb = 0.4; } else { sw = 1.3; elb = 0.1; } }   // winding up, then the strike
      if (S === 'R' && p.tech && p.tech.taser) { sw = 1.45; elb = 0.05; }   // aiming the taser
      dirTo(P_[PJ['shoulder' + S]], sw, 0.28 * H, P_[PJ['elbow' + S]]);
      dirTo(P_[PJ['elbow' + S]], sw + elb, 0.26 * H, P_[PJ['wrist' + S]]);
      dirTo(P_[PJ['wrist' + S]], sw + elb, 0.08 * H, P_[PJ['hand' + S]]);
    }
    // Into the world: fall over (round the feet), turn to face the way they go, move to where they stand.
    pq.setFromAxisAngle(pUp, p.yaw);
    if (p.tilt > 0.001) pq2.setFromAxisAngle(p.tiltAxis, p.tilt);
    for (const q of P_) {
      q.applyQuaternion(pq);
      if (p.tilt > 0.001) { q.applyQuaternion(pq2); q.y = Math.max(q.y, 0.05 * p.tilt); }
      q.add(p.pos);
    }
  }
  const pM = new T.Matrix4(), pS = new T.Vector3(), pD = new T.Vector3(), pMid = new T.Vector3(), pIdQ = new T.Quaternion();
  function drawPeds() {
    const nj = PED_J.length, nb = PED_BONES.length;
    PEDS.forEach((p, i) => {
      if (p.tablet) placeTablet(p);
      if (p.off) {   // not out walking: draw nothing
        for (let j = 0; j < nj; j++) pedJoints.setMatrixAt(i * nj + j, pM.makeScale(0, 0, 0));
        for (let k = 0; k < nb; k++) pedBones.setMatrixAt(i * nb + k, pM.makeScale(0, 0, 0));
        return;
      }
      posePed(p);
      if (p.tablet) placeTablet(p);
      p.pts.forEach((q, j) => pedJoints.setMatrixAt(i * nj + j, pM.compose(q, pIdQ, pS.setScalar(PED_R[j] * p.scale))));
      PED_BONES.forEach(([c, par], k) => {
        const a = p.pts[PJ[c]], b = p.pts[PJ[par]];
        pD.subVectors(a, b);
        const len = pD.length(), r = Math.min(PED_R[PJ[c]], PED_R[PJ[par]]) * 0.62 * p.scale;
        pq.setFromUnitVectors(pUp, len > 1e-6 ? pD.multiplyScalar(1 / len) : pUp);
        pedBones.setMatrixAt(i * nb + k, pM.compose(pMid.addVectors(a, b).multiplyScalar(0.5), pq, pS.set(r, Math.max(len, 1e-4), r)));
      });
    });
    pedJoints.count = PEDS.length * nj; pedBones.count = PEDS.length * nb;   // only the people who exist
    pedJoints.instanceMatrix.needsUpdate = true; pedBones.instanceMatrix.needsUpdate = true;
    if (pedJoints.instanceColor) pedJoints.instanceColor.needsUpdate = true;
  }
  function updateCityLife(dt) {
    if (MOD.cityLife) { updateLights(dt); updateTraffic(dt); }
    if (PEDS.length) updatePeds(dt);   // the city's crowd, or people a game placed itself
  }

