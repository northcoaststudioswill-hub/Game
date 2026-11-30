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

  // Climbing pieces: a pole to climb and spin round, a bar to swing on, a ladder.
  function kitPole(x, z, height, y0) {
    y0 = y0 || 0;
    const m = addMesh(new T.CylinderGeometry(0.05, 0.05, height, 10), 0x7b8189);
    m.position.set(x, y0 + height / 2, z);
    const p = { x, z, y0, y1: y0 + height, mesh: m };
    POLES.push(p);
    return p;
  }
  function kitBar(x, y, z, length, alongX, posts) {
    const m = addMesh(new T.CylinderGeometry(0.035, 0.035, length, 10), 0x7b8189);
    m.position.set(x, y, z); m.rotation.set(alongX ? 0 : Math.PI / 2, 0, alongX ? Math.PI / 2 : 0);
    if (posts !== false) for (const e of [-1, 1]) {   // uprights at both ends (solid: something to run into)
      const px = alongX ? x + e * length / 2 : x, pz = alongX ? z : z + e * length / 2;
      box(px, 0, pz, 0.12, y + 0.06, 0.12, 0x7b8189);
    }
    const b = { x, y, z, len: length, alongX: !!alongX, mesh: m };
    BARS.push(b);
    return b;
  }
  function kitLadder(x, z, height, alongX, y0) {
    y0 = y0 || 0;
    const w = 0.55, made = box(x, y0, z, alongX ? w : 0.1, height, alongX ? 0.1 : w, CLIMB, true);
    made.mesh.visible = false;   // the solid is what she climbs; rails and rungs are what you see
    made.solid.ladder = true; made.solid.surface = 'metal';
    const col = 0x8a6f4d;
    for (const e of [-1, 1]) { const r = addMesh(new T.BoxGeometry(0.05, height, 0.05), col); r.position.set(x + (alongX ? e * w / 2 : 0), y0 + height / 2, z + (alongX ? 0 : e * w / 2)); }
    for (let y = 0.3; y < height; y += 0.3) { const r = addMesh(new T.BoxGeometry(alongX ? w : 0.04, 0.04, alongX ? 0.04 : w), col); r.position.set(x, y0 + y, z); }
    return made;
  }
  // The showcase yard gets a pole and two bars to try (an open corner at the south-west).
  if (MOD.yard && !CFG.noShowcaseGym) { kitPole(-16, -36, 6); kitBar(-24, 2.4, -36, 3, true); kitBar(-24, 3.4, -32, 3, true); }
