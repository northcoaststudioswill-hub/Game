  /* ---------------------------------------------------------------- KIT BUILDING BLOCKS
     Showcase pieces a game can place anywhere from its game.js, through window.greybox.kit. They work whichever
     modules are switched on: a game with the city off can still put up a building, a parked car or a crowd.
     All positions are metres; x and z on the ground, y up. */
  const KIT_COUNT = {};
  // A building with optional climbing pipes, balconies, roof props and a door (see building() in the city module).
  function kitBuilding(x0, z0, x1, z1, h, opts) { return building((opts && opts.name) || 'building ' + x0 + ',' + z0, x0, z0, x1, z1, h, opts); }
  // Switchback stairs up a wall: x, z is the stair's start corner on the wall, face 'n' | 's' | 'e' | 'w'.
  function kitFireEscape(x, z, face, floors) { return fireEscape('fire escape ' + x + ',' + z, x, z, face, floors); }
  function kitCar(x, z, alongX, color, truck) { return car((truck ? 'truck ' : 'car ') + x + ',' + z, x, z, !!alongX, color || CAR_COLS[(KIT_COUNT.car = (KIT_COUNT.car || 0) + 1) % CAR_COLS.length], !!truck); }
  // People walking a route of corners [[x, z], ...] (add a third number for the height they walk at), on a loop.
  function kitPedestrians(route, count) {
    const loop = LOOPS.push(route.map((c) => c.slice())) - 1, made = [];
    for (let i = 0; i < count && PEDS.length < PED_CAP; i++) made.push(makePed(loop, { kit: true }));
    return made;
  }
  // A security Tech patrolling a route; they spot her powers, send a drone, jam and net (see the SECURITY module).
  function kitSecurityTech(route) {
    if (PEDS.length >= PED_CAP) return null;
    const loop = LOOPS.push(route.map((c) => c.slice())) - 1;
    return makeTech(loop, 0);
  }
  // A creature with its own behaviour: 'spider' (wanders its home area, climbs walls), 'snake' (wanders, swims),
  // 'eagle' (circles, perches). opts can set home: [x0, x1, z0, z1], circle: { x, z, r, y }, perches: [[x, y, z]], and any
  // creature setting (walk, run, radius, mass ...).
  function kitSpawnCritter(kind, x, y, z, opts) {
    const src = { spider, eagle, snake }[kind];
    if (!src) throw new Error("kit.spawnCritter: use 'spider', 'eagle' or 'snake'");
    const n = (KIT_COUNT[kind] = (KIT_COUNT[kind] || 0) + 1);
    const cfg = Object.assign({}, src.cfg, { id: kind + '-' + n, spawn: [x, y, z], home: [x - 8, x + 8, z - 8, z + 8], circle: { x, z, r: 18, y: y + 20 }, perches: [] }, opts || {});
    const cr = makeCritter(kind, cfg);
    if (kind === 'spider') setupSpider(cr);
    return cr;
  }
  // An area that calls onEnter when the hero (in any form) walks in, and onLeave when she leaves.
  // area: { x0, x1, z0, z1 } plus optional y0, y1; show: true draws its outline on the ground.
  const TRIGGERS = [];
  function kitTrigger(area, onEnter, onLeave, show) {
    const t = Object.assign({ y0: -Infinity, y1: Infinity }, area, { onEnter, onLeave, inside: false });
    if (show) {
      const w = t.x1 - t.x0, d = t.z1 - t.z0, g = new T.EdgesGeometry(new T.PlaneGeometry(w, d));
      t.outline = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xffb020 }));
      t.outline.rotation.x = -Math.PI / 2;
      t.outline.position.set((t.x0 + t.x1) / 2, (isFinite(t.y0) ? t.y0 : 0) + 0.03, (t.z0 + t.z1) / 2);
      scene.add(t.outline);
    }
    TRIGGERS.push(t);
    return t;
  }
  function updateTriggers() {
    if (!TRIGGERS.length) return;
    const h = P.form !== 'human' && P.formCr ? P.formCr.pos : P.pos;
    for (const t of TRIGGERS) {
      const inside = h.x >= t.x0 && h.x <= t.x1 && h.z >= t.z0 && h.z <= t.z1 && h.y >= t.y0 && h.y <= t.y1;
      if (inside && !t.inside && t.onEnter) t.onEnter(t);
      if (!inside && t.inside && t.onLeave) t.onLeave(t);
      t.inside = inside;
    }
  }
