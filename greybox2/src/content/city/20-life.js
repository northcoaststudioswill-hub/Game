  /* ---------------------------------------------------------------- THE CITY: life (from greybox v22's 23-city-life.js)
     Traffic lights: a 22 s cycle. North-south streets get green first (9 s, then 2 s amber), then Cross Street.
     Traffic: cars drive their lanes (keeping right), queue, stop at red and the bus runs along Cross Street. They
       brake for anyone in the road, but late (the driver's reaction): dart out close in front of a fast car and it
       hits you. They honk.
     Pedestrians: people on a light 21-joint skeleton, all drawn in two draw calls. They walk round the blocks, wait
       for the walk signal, run from beasts, stop and point at a spectacle (a morph, a glide, a tail hang), and get
       knocked flat by cars, by someone at a sprint, by thrown things and by the wrecking ball, then get up. */
  const LIGHTS = { t: 0, cycle: 22 };
  const nsGreen = () => LIGHTS.t < 9, nsAmber = () => LIGHTS.t >= 9 && LIGHTS.t < 11;
  const ewGreen = () => LIGHTS.t >= 11 && LIGHTS.t < 20, ewAmber = () => LIGHTS.t >= 20;
  function updateLights(dt) {
    LIGHTS.t = (LIGHTS.t + dt) % LIGHTS.cycle;
    TL_MAT.ns.color.setHex(nsGreen() ? 0x3ccf6a : nsAmber() ? 0xffb020 : 0xe24b3b);
    TL_MAT.ew.color.setHex(ewGreen() ? 0x3ccf6a : ewAmber() ? 0xffb020 : 0xe24b3b);
  }
  const inRoomX = (v, r) => L.inRoomX(v, r), inRoomZ = (v, r) => L.inRoomZ(v, r);
  // Light bodies (people, a ball) against the level: pushed out of walls, standing on what is under them.
  function collideWalls(b, R, h, step) {
    for (const s of L.solids) {
      if (s.vehicle && b.isPed && s.y1 < 0) continue;
      const nx = clamp(b.pos.x, s.x0, s.x1), nz = clamp(b.pos.z, s.z0, s.z1);
      const dx = b.pos.x - nx, dz = b.pos.z - nz, d2 = dx * dx + dz * dz;
      if (d2 >= R * R) continue;
      if (L.topAt(s, nx, nz) <= b.pos.y + step || s.y0 >= b.pos.y + h - 0.05) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2), push = (R - d) / d; b.pos.x += dx * push; b.pos.z += dz * push; }
      else {
        const l = b.pos.x - s.x0, r = s.x1 - b.pos.x, bk = b.pos.z - s.z0, f = s.z1 - b.pos.z, m = Math.min(l, r, bk, f);
        if (m === l) b.pos.x = s.x0 - R; else if (m === r) b.pos.x = s.x1 + R; else if (m === bk) b.pos.z = s.z0 - R; else b.pos.z = s.z1 + R;
      }
    }
  }
  function groundBelow(b, R, step) {
    let g = L.inWater(b.pos.x, b.pos.z) || L.inPit(b.pos.x, b.pos.z) ? -100 : 0;
    for (const s of L.solids) {
      if (b.pos.x < s.x0 - R * 0.5 || b.pos.x > s.x1 + R * 0.5 || b.pos.z < s.z0 - R * 0.5 || b.pos.z > s.z1 + R * 0.5) continue;
      const top = L.topAt(s, b.pos.x, b.pos.z);
      if (top <= b.pos.y + step + 1e-3 && top > g) g = top;
    }
    return g;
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
    const bus = kind === 'bus', Ln = bus ? 11 : 4.3, W = bus ? 2.5 : 1.8, H = bus ? 3.15 : 1.7;
    const g = new T.Group();
    const add = (w, h, d, y, z, col) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), L.mat(col)); m.position.set(0, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    if (bus) { add(W, 2.8, Ln, 0.35, 0, color); add(W + 0.04, 1, Ln - 1.5, 1.6, 0, COOL); }
    else { add(W, 0.8, Ln, 0.28, 0, color); add(1.6, 0.62, 2.2, 1.08, -0.2, color); add(1.62, 0.4, 2.0, 1.15, -0.2, COOL); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) add(0.24, bus ? 0.9 : 0.6, bus ? 0.9 : 0.62, 0, a * Ln * 0.32, 0x4a5057).position.x = b * W * 0.45;
    scene.add(g);
    const solid = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: H - 0.6, ramp: null, climb: false, vehicle: true, surface: 'metal' };
    L.solids.push(solid);
    const car = { kind, g, L: Ln, W, H, solid, lane: null, s: 0, v: 0, jit: bus ? 0 : Math.random() * 2, maxV: 0, seeT: 0, honkT: 0, grow: 1 };
    CARS.push(car);
    return car;
  }
  function placeCar(car, lane, s) { car.lane = lane; car.s = s; car.v = car.maxV * 0.6; car.seeT = 0; car.grow = 0; }
  const carPos = (car) => car.lane.axis === 'z' ? [car.lane.c, car.s] : [car.s, car.lane.c];
  function syncCar(car) {
    const ln = car.lane, [x, z] = carPos(car), sc = Math.min(1, car.grow);
    car.g.position.set(x, 0, z);
    car.g.rotation.y = ln.axis === 'z' ? (ln.dir > 0 ? 0 : Math.PI) : (ln.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    car.g.scale.setScalar(Math.max(0.01, sc));
    const hl = car.L / 2, hw = car.W / 2, s = car.solid;
    if (ln.axis === 'z') { s.x0 = x - hw; s.x1 = x + hw; s.z0 = z - hl; s.z1 = z + hl; } else { s.x0 = x - hl; s.x1 = x + hl; s.z0 = z - hw; s.z1 = z + hw; }
    s.y1 = sc < 0.9 || car.off ? -10 : car.H - 0.6;   // no collider while it is still appearing
  }
  [0, 1, 2, 3, 4, 5, 6, 7, 0, 3].forEach((li, i) => { const c = makeVehicle('car', CAR_COLS[i % CAR_COLS.length]); const ln = LANES[li]; placeCar(c, ln, ln.s0 + ln.dir * (6 + (i * 13) % 60)); c.grow = 1; });
  { const b = makeVehicle('bus', 0xa59f86); placeCar(b, LANES[6], 70); b.grow = 1; }
  // Everything a car can hit or should stop for: every character (a rider counts as her mount) and the people walking.
  function roadUsers() {
    const out = [];
    for (const c of gb.character.ALL) {
      if (c.off || !c.state || c.riding) continue;
      const cr = c.creature;
      out.push({ b: c.state, R: cr ? cr.cfg.radius : 0.3, h: cr ? cr.cfg.height : 1.7 * c.K, m: c.weight || 1, ch: c });
    }
    for (const p of PEDS) if (p.state !== 'down' && !p.off) out.push({ b: p, R: 0.25, h: 1.7, m: 1, ped: p });
    return out;
  }
  function honk(car) { if (car.honkT <= 0) { sfx('honk', 1, car.g.position); car.honkT = 2.5; } }
  function updateTraffic(dt) {
    const users = roadUsers();
    CARS.forEach((car, ci) => { car.off = car.kind === 'car' && ci >= TUNE.cars; car.g.visible = !car.off; });
    for (const car of CARS) {
      if (car.off) { syncCar(car); continue; }
      car.maxV = car.kind === 'bus' ? TUNE.carSpeed * 0.8 : TUNE.carSpeed + car.jit;
      const ln = car.lane, dir = ln.dir, front = car.s + dir * car.L / 2;
      car.honkT -= dt; car.grow += dt * 2.5;
      if (car.snare > 0) { car.snare -= dt; car.v = 0; if (Math.random() < dt * 0.6) honk(car); syncCar(car); continue; }   // held by roots
      let target = car.maxV, emergency = false;
      for (const o of CARS) {   // queue behind the car ahead in the same lane
        if (o === car || o.lane !== ln || o.off) continue;
        const gap = (o.s - car.s) * dir - (o.L + car.L) / 2;
        if (gap > -0.5 && gap < 3 + car.v * 1.5) target = Math.min(target, Math.max(0, (gap - 2) * 1.5));
      }
      const green = ln.road === 'ns' ? nsGreen() : ewGreen(), amber = ln.road === 'ns' ? nsAmber() : ewAmber();
      if (!green) for (const sl of ln.stops) {   // stop at the line on red, or on amber if there is room to stop
        const d = (sl - front) * dir;
        if (d < -0.5 || d > 30) continue;
        if (amber && d < car.v * car.v / 12) continue;
        target = Math.min(target, Math.max(0, d - 0.5) * 1.2);
      }
      const wa = wallAhead(car, front, dir);   // a root wall across the lane
      if (wa < 30) target = Math.min(target, Math.max(0, wa - 1) * 1.2);
      const [cx, cz] = carPos(car), fx = ln.axis === 'x' ? dir : 0, fz = ln.axis === 'z' ? dir : 0;
      let seen = false;
      for (const u of users) {   // people and animals in the lane ahead: the driver reacts a beat late
        const dx = u.b.pos.x - cx, dz = u.b.pos.z - cz, along = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx);
        if (lat > car.W / 2 + u.R + 0.3 || u.b.pos.y > car.H || u.b.pos.y + u.h < 0) continue;
        const ahead = along - car.L / 2 - u.R;
        if (ahead > -0.3 && ahead < 4 + car.v * 1.3) { seen = true; if (car.seeT > TUNE.reaction) { target = 0; emergency = ahead < car.v * 0.8; } }
        if (ahead < 0.25 && ahead > -car.L * 0.5 && car.v > 2.5 && car.grow >= 1) hitByCar(car, u, fx, fz);
      }
      car.seeT = seen ? car.seeT + dt : 0;
      if (seen && car.seeT > TUNE.reaction && car.v > 3) honk(car);
      const rate = target < car.v ? (emergency ? 10 : 6) : 3;
      car.v = target < car.v ? Math.max(target, car.v - rate * dt) : Math.min(target, car.v + rate * dt);
      car.s += dir * car.v * dt;
      if ((car.s - ln.s1) * dir > 0) {   // off the end: back in at the start of a lane with room
        const opts = car.kind === 'bus' ? [LANES[6]] : LANES;
        const nl = opts[Math.floor(Math.random() * opts.length)];
        if (!CARS.some((o) => o !== car && o.lane === nl && Math.abs(o.s - nl.s0) < 14)) placeCar(car, nl, nl.s0);
        else car.s = ln.s1;
      }
      syncCar(car);
    }
  }
  function wallAhead(car, front, dir) {   // the nearest root wall (kits/powers) across this car's lane
    let best = Infinity;
    if (!gb.powers) return best;
    const ln = car.lane;
    for (const w of gb.powers.WALLS) {
      const s = w.solid;
      if (s.y1 - s.y0 < 0.3) continue;
      const lo = ln.axis === 'z' ? s.x0 : s.z0, hi = ln.axis === 'z' ? s.x1 : s.z1;
      if (ln.c < lo - car.W / 2 || ln.c > hi + car.W / 2) continue;
      const near = ln.axis === 'z' ? (dir > 0 ? s.z0 : s.z1) : (dir > 0 ? s.x0 : s.x1), d = (near - front) * dir;
      if (d > -1 && d < best) best = d;
    }
    return best;
  }
  function hitByCar(car, u, fx, fz) {
    const v = car.v, b = u.b, side = (b.pos.x - car.g.position.x) * fz - (b.pos.z - car.g.position.z) * fx > 0 ? 1 : -1;
    const lx = fz * side, lz = -fx * side;   // thrown forward and a little to the side
    const vx = fx * v * 0.95 + lx * 1.5, vz = fz * v * 0.95 + lz * 1.5, vy = 2.5 + v * 0.3;
    honk(car); sfx('thunk', 1, b.pos); car.v *= 0.55;
    if (u.ped) { knockPed(u.ped, vx, vy, vz); return; }
    const c = u.ch;
    if (c.creature) { const k = 1 / Math.sqrt(Math.max(0.5, u.m / 2)); gb.motion.ragdoll(c, vx * k, vy * k, vz * k); if (c.creature.state === 'fly') c.creature.state = 'land'; return; }
    if (c.rd && c.rd.on) return;
    gb.motion.ragdoll(c, vx, vy, vz, 4);
    if (c.player === 0) gb.camera.cam.shake = 0.5;
    gb.emit('hitByCar', c);
  }

  // ---- Pedestrians: a 21-joint skeleton posed by hand each frame (no scene graph), all in two instanced meshes.
  const PED_J = ['pelvis', 'spine', 'chest', 'neck', 'head'];
  for (const S of ['L', 'R']) PED_J.push('shoulder' + S, 'elbow' + S, 'wrist' + S, 'hand' + S, 'hip' + S, 'knee' + S, 'ankle' + S, 'toe' + S);
  const PJ = Object.fromEntries(PED_J.map((n, i) => [n, i]));
  const PED_BONES = [['spine', 'pelvis'], ['chest', 'spine'], ['neck', 'chest'], ['head', 'neck']];
  for (const S of ['L', 'R']) PED_BONES.push(['shoulder' + S, 'chest'], ['elbow' + S, 'shoulder' + S], ['wrist' + S, 'elbow' + S], ['hand' + S, 'wrist' + S], ['hip' + S, 'pelvis'], ['knee' + S, 'hip' + S], ['ankle' + S, 'knee' + S], ['toe' + S, 'ankle' + S]);
  const PED_R = PED_J.map((n) => n === 'head' ? 0.1 : n === 'pelvis' ? 0.05 : /chest|spine/.test(n) ? 0.042 : /hand|toe/.test(n) ? 0.022 : 0.032);
  const PED_COL = PED_J.map((n) => new T.Color(/L$/.test(n) ? 0x3d95ff : /R$/.test(n) ? 0xff5a52 : 0xffb020));
  const PED_CAP = 72;   // everyone who can be drawn: the crowd and people a game adds
  const pedJoints = new T.InstancedMesh(new T.SphereGeometry(1, 10, 7), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }), PED_CAP * PED_J.length);
  const pedBones = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6), new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 }), PED_CAP * PED_BONES.length);
  pedJoints.castShadow = pedBones.castShadow = true; pedJoints.frustumCulled = pedBones.frustumCulled = false;
  pedJoints.count = pedBones.count = 0;
  scene.add(pedJoints, pedBones);
  const LOOPS = [
    [[50, 3], [80, 3], [80, 39], [50, 39]],      // Downtown
    [[50, -7], [50, -39], [80, -39], [80, -7]],  // Back alley
    [[90, 3], [120, 3], [120, 39], [90, 39]]     // City park
  ];
  const CROSSINGS = [   // [loop, corner] <-> [loop, corner]; 'ew' = across Cross Street, 'ns' = across Middle Street
    { a: [0, 0], b: [1, 0], road: 'ew' }, { a: [0, 1], b: [1, 3], road: 'ew' }, { a: [0, 1], b: [2, 0], road: 'ns' }];
  const crossOk = (road) => road === 'ew' ? LIGHTS.t < 6 : LIGHTS.t >= 11 && LIGHTS.t < 17;   // walk signal, with time left to cross
  const PEDS = [];
  function makePed(loop, extra) {   // one walker somewhere along a route, heading for its next corner
    if (PEDS.length >= PED_CAP) return null;
    const pts = LOOPS[loop], k = Math.floor(Math.random() * pts.length), a = pts[k], b = pts[(k + 1) % pts.length], f = Math.random();
    const p = Object.assign({ pos: new T.Vector3(lerp(a[0], b[0], f), 0.15, lerp(a[1], b[1], f)), vel: new T.Vector3(), yaw: 0, loop, isPed: true,
      wp: (k + 1) % pts.length, dir: 1, speed: 1.15 + Math.random() * 0.4, scale: 0.88 + Math.random() * 0.16, phase: Math.random() * 6, state: 'walk', t: 0, run: 0,
      point: 0, tilt: 0, tiltAxis: new T.Vector3(1, 0, 0), cross: null, watchCool: 0, stuckT: 0, pts: PED_J.map(() => new T.Vector3()) }, extra || {});
    const idx = PEDS.length;
    PEDS.push(p);
    PED_J.forEach((n, j) => pedJoints.setColorAt(idx * PED_J.length + j, PED_COL[j]));
    if (pedJoints.instanceColor) pedJoints.instanceColor.needsUpdate = true;
    return p;
  }
  for (let i = 0; i < 40; i++) makePed(i % 3);
  function knockPed(p, vx, vy, vz) {
    if (p.state === 'down') return;
    p.state = 'down'; p.t = 0; p.cross = null; p.snare = 0;
    p.vel.set(vx, vy, vz);
    const h = Math.hypot(vx, vz) || 1;
    p.tiltAxis.set(vz / h, 0, -vx / h);   // fall the way you were pushed
    sfx('bonk', 0.6, p.pos); gb.sound.impactSound(p.pos, Math.hypot(vx, vy, vz), 60, 'body');
    gb.emit('knock', p);
  }
  const nearestCorner = (p) => { let best = 0, bd = Infinity; LOOPS[p.loop].forEach((c, i) => { const d = Math.hypot(c[0] - p.pos.x, c[1] - p.pos.z); if (d < bd) { bd = d; best = i; } }); return best; };
  const BEASTS = { spider: 1, snake: 1, ocelot: 1 };
  function pedThreat(p) {   // the closest beast within 8 m: a spider, a snake, the ocelot, or anyone in a beast's form
    let best = null, bd = 8;
    for (const c of gb.character.ALL) {
      const cr = c.creature;
      if (c.off || !cr || !(BEASTS[cr.id] || c.player >= 0)) continue;
      const q = cr.pos, d = Math.hypot(q.x - p.pos.x, q.z - p.pos.z);
      if (d < bd && Math.abs(q.y - p.pos.y) < 6) { bd = d; best = q; }
    }
    return best;
  }
  // Something worth stopping to point at: a player mid-morph, gliding, or hanging by a tail.
  const spectacle = () => gb.character.ALL.find((c) => c.player >= 0 && !c.off && c.state && (c.morph || c.state.glide || c.state.tailHang));
  // The people, characters and things that can knock someone over.
  function movers() {
    const out = [];
    for (const c of gb.character.ALL) {
      if (c.off || !c.state || (c.rd && c.rd.on)) continue;
      const b = c.riding ? c.riding.creature : c.state;
      if (!b || out.some((q) => q.b === b)) continue;
      out.push({ b, R: c.creature ? c.creature.cfg.radius : (c.riding ? c.riding.creature.cfg.radius : 0.3), player: c.player >= 0, ch: c });
    }
    return out;
  }
  function updatePeds(dt) {
    const show = spectacle(), them = movers();
    for (const p of PEDS) {
      p.off = !p.kit && PEDS.indexOf(p) >= TUNE.peds;
      if (p.off) continue;
      p.t += dt; p.watchCool -= dt;
      let mvx = 0, mvz = 0, sp = 0;
      if (p.state === 'down') {   // on the ground; slide to a stop, then get back up
        p.vel.y -= 18 * dt; p.pos.addScaledVector(p.vel, dt);
        const g = groundBelow(p, 0.2, 0.4);
        if (p.pos.y <= g) { p.pos.y = g; p.vel.y = 0; p.vel.x *= Math.exp(-5 * dt); p.vel.z *= Math.exp(-5 * dt); }
        collideWalls(p, 0.25, 0.6, 0.3);
        p.pos.x = inRoomX(p.pos.x, 0.3); p.pos.z = inRoomZ(p.pos.z, 0.3);
        p.tilt = damp(p.tilt, 1.45, 9, dt);
        if (p.t > 2.6) { p.state = 'up'; p.t = 0; }
      } else if (p.state === 'snared') {   // held by roots; when they let go, run
        p.snare -= dt; p.vel.set(0, 0, 0);
        if (p.snare <= 0) { p.state = 'flee'; p.t = 0; p.fleeFrom = p.snaredBy ? p.snaredBy.state.pos.clone() : p.pos.clone().add(new T.Vector3(1, 0, 0)); }
      } else if (p.state === 'up') {
        p.tilt = damp(p.tilt, 0, 5, dt);
        if (p.t > 1) { p.tilt = 0; p.state = 'walk'; p.wp = nearestCorner(p); }
      } else {
        const threat = pedThreat(p);
        if (threat) { p.state = 'flee'; p.t = 0; p.cross = null; p.fleeFrom = threat; }
        if (p.state === 'flee') {
          const dx = p.pos.x - p.fleeFrom.x, dz = p.pos.z - p.fleeFrom.z, d = Math.hypot(dx, dz) || 1;
          mvx = dx / d; mvz = dz / d; sp = 4.3;
          if (!threat && p.t > 2.5) { p.state = 'walk'; p.wp = nearestCorner(p); }
        } else if (show && p.watchCool <= 0 && p.state !== 'watch' && show.state.pos.distanceTo(p.pos) < 20) {
          p.state = 'watch'; p.t = 0; p.watchCool = 7; p.watching = show;
        }
        if (p.state === 'watch') {
          const h = p.watching.state.pos;
          p.yaw = Math.atan2(h.x - p.pos.x, h.z - p.pos.z);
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
      if (p.state !== 'down' && p.state !== 'up' && p.state !== 'snared') {
        p.vel.x = damp(p.vel.x, mvx * sp, 6, dt); p.vel.z = damp(p.vel.z, mvz * sp, 6, dt);
        const ox = p.pos.x, oz = p.pos.z;
        p.pos.x += p.vel.x * dt; p.pos.z += p.vel.z * dt;
        collideWalls(p, 0.25, 1.7, 0.3);
        p.pos.x = inRoomX(p.pos.x, 0.3); p.pos.z = inRoomZ(p.pos.z, 0.3);
        const g = groundBelow(p, 0.2, 0.3);
        p.pos.y = g > p.pos.y - 1 ? damp(p.pos.y, g, 20, dt) : p.pos.y;
        const moved = Math.hypot(p.pos.x - ox, p.pos.z - oz) / Math.max(dt, 1e-4);
        if (sp > 0.1 && moved > 0.2) p.yaw = Math.atan2(p.vel.x, p.vel.z);
        p.stuckT = sp > 0.1 && moved < 0.25 ? p.stuckT + dt : 0;
        if (p.stuckT > 1.2 && p.state === 'walk') { p.wp = (p.wp + p.dir + LOOPS[p.loop].length) % LOOPS[p.loop].length; p.stuckT = 0; }   // blocked: the next corner
        p.phase += dt * (2.2 + 2.6 * Math.hypot(p.vel.x, p.vel.z));
      }
      p.run = damp(p.run, Math.hypot(p.vel.x, p.vel.z) > 2.5 ? 1 : 0, 6, dt);
      p.point = damp(p.point, p.state === 'watch' ? 1 : 0, 6, dt);
      if (p.state === 'down' || p.state === 'snared') continue;
      // Knocked flat by anyone at a sprint (or a beast at speed); otherwise they make room, and a walker bumping into
      // a player shoves her a little.
      for (const m of them) {
        const b = m.b, hv = Math.hypot(b.vel.x, b.vel.z), hd = Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z);
        if (Math.abs(b.pos.y - p.pos.y) > 1.5) continue;
        if (hd < m.R + 0.3 && hv > TUNE.pedKnock) { knockPed(p, b.vel.x * 0.8, 3, b.vel.z * 0.8); sfx('thunk', 0.8, p.pos); break; }
        if (hd < m.R + 0.28 && hd > 1e-3) {
          const into = (p.vel.x * (b.pos.x - p.pos.x) + p.vel.z * (b.pos.z - p.pos.z)) / hd;
          if (m.player && !m.ch.creature && !m.ch.riding && into > 0.8 && hv < 2) gb.motion.stumble(m.ch, 'shove', (b.pos.x - p.pos.x) / hd, (b.pos.z - p.pos.z) / hd, p.state === 'flee' ? 2.6 : 1.3);
          p.pos.x -= (b.pos.x - p.pos.x) / hd * (m.R + 0.28 - hd); p.pos.z -= (b.pos.z - p.pos.z) / hd * (m.R + 0.28 - hd);
        }
      }
      if (p.state === 'down') continue;
      if (gb.props) for (const pr of gb.props.PROPS) {   // a thrown crate or ball
        if (pr.carried || pr.popped) continue;
        const pv = Math.hypot(pr.vel.x, pr.vel.z), size = pr.r || Math.max(pr.hx, pr.hz);
        if (pv > 5 && Math.hypot(pr.pos.x - p.pos.x, pr.pos.z - p.pos.z) < size + 0.3 && pr.pos.y < p.pos.y + 1.7) { knockPed(p, pr.vel.x * 0.6, 3, pr.vel.z * 0.6); break; }
      }
      if (p.state === 'down' || !gb.physics) continue;
      for (const W of gb.physics.WRECKS) {   // the wrecking ball
        const wd = Math.hypot(W.pos.x - p.pos.x, W.pos.z - p.pos.z);
        if (wd < W.r + 0.3 && W.pos.y < p.pos.y + 1.8 && W.pos.y > p.pos.y - W.r) { knockPed(p, W.vel.x * 1.2, 4, W.vel.z + Math.sign(p.pos.z - W.pos.z) * 3); break; }
      }
    }
    for (let i = 0; i < PEDS.length; i++) for (let j = i + 1; j < PEDS.length; j++) {   // people step round each other
      const a = PEDS[i], b = PEDS[j], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz);
      if (d > 0.5 || d < 1e-4 || a.state === 'down' || b.state === 'down' || a.off || b.off) continue;
      const push = (0.5 - d) / 2;
      a.pos.x -= dx / d * push; a.pos.z -= dz / d * push; b.pos.x += dx / d * push; b.pos.z += dz / d * push;
    }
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
      if (S === 'R' && p.point > 0.01) { sw = lerp(sw, 1.45, p.point); elb = lerp(elb, 0.05, p.point); }   // pointing at her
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
      if (p.off) {   // not out walking: draw nothing
        for (let j = 0; j < nj; j++) pedJoints.setMatrixAt(i * nj + j, pM.makeScale(0, 0, 0));
        for (let k = 0; k < nb; k++) pedBones.setMatrixAt(i * nb + k, pM.makeScale(0, 0, 0));
        return;
      }
      posePed(p);
      p.pts.forEach((q, j) => pedJoints.setMatrixAt(i * nj + j, pM.compose(q, pIdQ, pS.setScalar(PED_R[j] * p.scale))));
      PED_BONES.forEach(([c, par], k) => {
        const a = p.pts[PJ[c]], b = p.pts[PJ[par]];
        pD.subVectors(a, b);
        const len = pD.length(), r = Math.min(PED_R[PJ[c]], PED_R[PJ[par]]) * 0.62 * p.scale;
        pq.setFromUnitVectors(pUp, len > 1e-6 ? pD.multiplyScalar(1 / len) : pUp);
        pedBones.setMatrixAt(i * nb + k, pM.compose(pMid.addVectors(a, b).multiplyScalar(0.5), pq, pS.set(r, Math.max(len, 1e-4), r)));
      });
    });
    pedJoints.count = PEDS.length * nj; pedBones.count = PEDS.length * nb;
    pedJoints.instanceMatrix.needsUpdate = true; pedBones.instanceMatrix.needsUpdate = true;
  }

  // People and cars are targets for items, lock-on and powers: they can be hit, knocked and snared.
  if (gb.items) gb.items.target(() => {
    const out = [];
    for (const p of PEDS) if (!p.off && p.state !== 'down') out.push({ kind: 'ped', o: p, pos: p.pos, r: 0.25, h: 1.7 * p.scale,
      hit: (dir, force) => knockPed(p, dir.x * force * 0.6, 2.5, dir.z * force * 0.6),
      snare: (secs, by) => { p.state = 'snared'; p.snare = secs; p.snaredBy = by; p.t = 0; p.cross = null; p.vel.set(0, 0, 0); } });
    for (const car of CARS) if (!car.off && car.grow >= 1) out.push({ kind: 'car', o: car, pos: car.g.position, r: car.kind === 'bus' ? 1.6 : 1.2, h: car.H,
      hit: () => honk(car), snare: (secs) => { car.snare = secs; car.v = 0; honk(car); } });
    return out;
  });
  // Name the district player one walks into (the first match wins, so the streets come last).
  let districtNow = null, districtT = 0;
  function updateDistrict(dt) {
    if ((districtT -= dt) > 0) return;
    districtT = 0.5;
    const h = gb.character.ALL.find((c) => c.player === 0);
    if (!h || !h.state) return;
    const b = h.state.pos, d = CITY.districts.find((q) => b.x >= q.x0 && b.x < q.x1 && b.z >= q.z0 && b.z < q.z1);
    const name = d ? d.name : null;
    if (name !== districtNow) { if (districtNow !== null && name) gb.ui.toast(name); districtNow = name; }
  }
  gb.phase('react', (dt) => { updateLights(dt); updateTraffic(dt); updatePeds(dt); updateDistrict(dt); });
  gb.phase('render', () => drawPeds());
