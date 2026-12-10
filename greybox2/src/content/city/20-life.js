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

  // Cars are targets for items, lock-on and powers: they can be hit, knocked and snared.
  if (gb.items) gb.items.target(() => {
    const out = [];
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
  gb.phase('react', (dt) => { updateLights(dt); updateTraffic(dt); updateDistrict(dt); });
  // The crowd (kits/walkers): round the three blocks, crossing at the lights on the walk signal.
  const W = gb.walkers, PEDS = W.PEDS, knockPed = W.knockPed;
  const LOOP0 = W.addLoop([[50, 3], [80, 3], [80, 39], [50, 39]]);   // Downtown
  W.addLoop([[50, -7], [50, -39], [80, -39], [80, -7]]);               // Back alley
  W.addLoop([[90, 3], [120, 3], [120, 39], [90, 39]]);                 // City park
  W.crossing([LOOP0, 0], [LOOP0 + 1, 0], 'ew'); W.crossing([LOOP0, 1], [LOOP0 + 1, 3], 'ew'); W.crossing([LOOP0, 1], [LOOP0 + 2, 0], 'ns');
  W.setSignal((road) => road === 'ew' ? LIGHTS.t < 6 : LIGHTS.t >= 11 && LIGHTS.t < 17);   // walk signal, with time left to cross
  for (let i = 0; i < 40; i++) W.makePed(LOOP0 + i % 3);
