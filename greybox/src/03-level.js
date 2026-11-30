  /* ---------------------------------------------------------------- LEVEL
     Everything is a box or a ramp. One grid tile on any surface = 1 metre.
     Each piece also registers a collider in `solids`. */
  const solids = [];
  let SKIP_THIN = false;   // collideWalls ignores thin things (fences, rails, posts) while the rat squeezes
  const WORLD = { x0: -40, x1: MOD.city ? 140 : 40, z0: -40, z1: 40 };   // the training yard (x -40 to 40) and the city east of it
  const inWorldX = (v, r) => clamp(v, WORLD.x0 + r, WORLD.x1 - r), inWorldZ = (v, r) => clamp(v, WORLD.z0 + r, WORLD.z1 - r);
  const levelMeshes = [];
  const BOUNCERS = [];   // trampolines: land on one and it throws you up
  const LAKE = { x0: 22, x1: 38, z0: 14, z1: 38, bed: -7 };   // a 16 x 24 m lake, 7 m deep
  const WATER_Y = -0.35;                                       // water surface height
  const CHANNEL = { x0: -38, x1: -32, z0: 6, z1: 38, bed: -4 };   // a 6 m wide swim channel with a tunnel
  const POOLS = [LAKE, CHANNEL];
  const PITS = [];   // holes in the floor for anything below street level (kit.subway); see addPit
  const inPit = (x, z) => PITS.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
  const inLake = (x, z) => POOLS.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);   // in any water

  const gridTex = (function () {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#5d646c'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128);
    g.globalAlpha = 0.3; g.lineWidth = 1;
    g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 128); g.moveTo(0, 64); g.lineTo(128, 64); g.stroke();
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.colorSpace = T.SRGBColorSpace;
    return t;
  })();
  const mats = {};
  function mat(color) {
    return mats[color] || (mats[color] = new T.MeshStandardMaterial({ color, map: gridTex, roughness: 0.92 }));
  }
  const GREY = 0x9aa0a7, LIGHT = 0xbcc1c7, DARK = 0x7b8189, WARM = 0xc7ab8a, COOL = 0x8fa6ba;
  const CLIMB = 0x86a873;   // green = climbable
  let BUILD_SURF = null;   // while a city piece or kit block is built: the surface its solids get
  const COLOR_SURF = { [WARM]: 'wood' };

  function addMesh(geo, color) {
    const m = new T.Mesh(geo, mat(color));
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m); levelMeshes.push(m);
    return m;
  }

  // The floor: one mesh of 1 m cells at height 0, with holes for the pools and their 1 m rims.
  function buildFloor() {
    const pos = [], uv = [];
    const hole = (x, z) => POOLS.some((q) => x >= q.x0 - 1 && x < q.x1 + 1 && z >= q.z0 - 1 && z < q.z1 + 1) || PITS.some((q) => x >= q.x0 && x < q.x1 && z >= q.z0 && z < q.z1);
    for (let x = WORLD.x0; x < WORLD.x1; x++) for (let z = WORLD.z0; z < WORLD.z1; z++) {
      if (hole(x, z)) continue;
      const c = [[x, z], [x, z + 1], [x + 1, z + 1], [x + 1, z]];
      for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(c[i][0], 0, c[i][1]); uv.push(c[i][0], -c[i][1]); }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const m = new T.Mesh(geo, mat(0x8c9299));
    m.receiveShadow = true; m.userData.floor = true;
    scene.add(m); levelMeshes.push(m);
  }

  // A pool: four rim walls (1 m thick, flush with the floor), a bed, and the water surface.
  function pool(q) {
    const cx = (q.x0 + q.x1) / 2, cz = (q.z0 + q.z1) / 2, w = q.x1 - q.x0, d = q.z1 - q.z0, depth = -q.bed;
    box(q.x0 - 0.5, q.bed, cz, 1, depth, d + 2, DARK);
    box(q.x1 + 0.5, q.bed, cz, 1, depth, d + 2, DARK);
    box(cx, q.bed, q.z0 - 0.5, w, depth, 1, DARK);
    box(cx, q.bed, q.z1 + 0.5, w, depth, 1, DARK);
    box(cx, q.bed - 0.5, cz, w, 0.5, d, COOL);
    const water = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({
      color: 0x3f8fb5, roughness: 0.15, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }));
    water.rotation.x = -Math.PI / 2; water.position.set(cx, WATER_Y, cz);
    scene.add(water);
  }

  // x, z = centre of the footprint; y = height of the underside.
  function box(x, y, z, w, h, d, color, climb) {
    const geo = new T.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]);
    }
    const mesh = addMesh(geo, color || GREY);
    mesh.position.set(x, y + h / 2, z);
    const solid = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: y + h, ramp: null, climb: !!climb };
    const sf = BUILD_SURF || COLOR_SURF[color];
    if (sf) solid.surface = sf;   // what footsteps on it sound like (SOUND)
    solids.push(solid);
    return { mesh, solid };
  }
  function climbBox(x, y, z, w, h, d) { box(x, y, z, w, h, d, CLIMB, true); }


  // A wedge `run` long that climbs `h` in direction dir ('+x', '-x', '+z', '-z'), `w` wide.
  function ramp(x, y, z, w, h, run, dir, color) {
    const pos = [], uvs = [];
    const A = [-w / 2, 0, -run / 2], B = [w / 2, 0, -run / 2], C = [-w / 2, 0, run / 2],
          D = [w / 2, 0, run / 2], E = [-w / 2, h, run / 2], F = [w / 2, h, run / 2];
    const slope = Math.hypot(run, h) / run;
    const tri = (a, b, c, uvf) => { for (const p of [a, b, c]) { pos.push(p[0], p[1], p[2]); const q = uvf(p); uvs.push(q[0], q[1]); } };
    const quad = (a, b, c, d, uvf) => { tri(a, b, c, uvf); tri(a, c, d, uvf); };
    quad(A, E, F, B, (p) => [p[0], p[2] * slope]);   // walking surface
    quad(C, D, F, E, (p) => [p[0], p[1]]);           // tall back face
    quad(A, B, D, C, (p) => [p[0], p[2]]);           // underside
    tri(A, C, E, (p) => [p[2], p[1]]);
    tri(B, F, D, (p) => [p[2], p[1]]);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    const m = addMesh(geo, color || LIGHT);
    m.position.set(x, y, z);
    m.rotation.y = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[dir];
    const alongX = dir[1] === 'x';
    const hx = (alongX ? run : w) / 2, hz = (alongX ? w : run) / 2;
    solids.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y0: y, y1: y + h,
                  ramp: { axis: dir[1], sign: dir[0] === '+' ? 1 : -1 } });
  }

  function buildLevel() {
    // Floor: the 80 m yard plus the 100 m city to the east, walled in, with holes for the lake and the swim channel.
    if (!MOD.yard) POOLS.length = 0;   // no lake or channel without the yard
    buildFloor();
    const wx = (WORLD.x0 + WORLD.x1) / 2, ww = WORLD.x1 - WORLD.x0 + 2;
    box(wx, 0, WORLD.z1 + 0.5, ww, 3, 1, DARK); box(wx, 0, WORLD.z0 - 0.5, ww, 3, 1, DARK);   // north and south
    box(WORLD.x1 + 0.5, 0, 0, 1, 3, 80, DARK); box(WORLD.x0 - 0.5, 0, 0, 1, 3, 80, DARK);
    solids.slice(-4).forEach((q) => { q.edge = true; });   // the outer walls can't be grabbed or climbed
    if (!MOD.yard) return;   // everything below is the training yard

    // Scale references beside the spawn: 1 m and 2 m cubes.
    box(3, 0, -2, 1, 1, 1, LIGHT);
    box(3.5, 0, -4, 2, 2, 2, LIGHT);

    // Stairs (8 x 0.25 m) up to a 2 m deck, with a ramp back down off its side.
    for (let i = 0; i < 8; i++) box(6, 0, 4.2 + i * 0.4, 3, 0.25 * (i + 1), 0.4, LIGHT);
    box(6, 0, 9.2, 5, 2, 4, GREY);
    ramp(0.5, 0, 9.2, 3, 2, 6, '+x', LIGHT);
    // A second deck across a 2 m gap, and a long way round.
    box(6, 0, 14.7, 5, 2, 3, GREY);
    box(11.5, 0, 12, 3, 1.5, 3, GREY);
    box(14.5, 0, 9, 3, 1, 3, GREY);
    box(14.5, 0, 5.5, 3, 0.5, 3, GREY);

    // Jump course: each block is 0.5 m higher than the last.
    box(-6, 0, 4, 2, 0.5, 2, WARM);
    box(-8.5, 0, 6.5, 2, 1, 2, WARM);
    box(-6, 0, 9, 2, 1.5, 2, WARM);
    box(-9, 0, 12, 3, 2, 3, WARM);
    box(-13.5, 0, 12, 3, 2.5, 3, WARM);

    // Crouch gate: 1.45 m of headroom under the beam.
    box(-2.25, 0, -8, 0.5, 2.65, 2, COOL);
    box(2.25, 0, -8, 0.5, 2.65, 2, COOL);
    box(0, 1.45, -8, 4, 1.2, 2, COOL);
    box(-7.25, 0, -8, 9.5, 2.65, 0.5, DARK);
    box(7.25, 0, -8, 9.5, 2.65, 0.5, DARK);

    // Balance beam, curb-height steps, a wall and a row of pillars.
    box(12, 0, -2, 0.4, 0.3, 8, WARM);
    box(-4, 0, -3, 3, 0.15, 3, GREY);
    box(-4, 0, -3, 1.5, 0.3, 1.5, GREY);
    box(18, 0, -6, 0.5, 3, 10, DARK);
    for (let i = 0; i < 6; i++) box(-14 + i * 2, 0, -14, 0.6, 3, 0.6, DARK);

    // A gentle hill: two ramps back to back with a flat top.
    ramp(-17, 0, -2, 5, 1.5, 7, '-x', LIGHT);
    box(-22.5, 0, -2, 4, 1.5, 5, GREY);
    ramp(-28, 0, -2, 5, 1.5, 7, '+x', LIGHT);

    // The lake: steep sides, a beach ramp at the near end, and an underwater arch to dive under.
    pool(LAKE);
    ramp(LAKE.x0 + 4, LAKE.bed, LAKE.z0 + 7, 6, -LAKE.bed, 14, '-z', WARM);
    box((LAKE.x0 + LAKE.x1) / 2, -3, 31, LAKE.x1 - LAKE.x0, 4, 0.8, DARK);   // sticks 1.35 m out of the water; 4 m gap below
    // Diving tower on the lake's west rim: climb the green side, run off the board.
    climbBox(19.5, 0, 26, 2, 5, 2);
    box(21.5, 4.8, 26, 3, 0.2, 0.8, WARM);

    // Swim channel: 4 m deep, with a wall across it that you have to dive under (1.4 m gap at the bottom).
    pool(CHANNEL);
    box((CHANNEL.x0 + CHANNEL.x1) / 2, -2.6, 22, CHANNEL.x1 - CHANNEL.x0, 3.6, 0.6, DARK);

    // Somewhere to fly to: two towers (the shorter one is climbable) and a ledge in the sky.
    climbBox(12, 0, 33, 4, 10, 4);
    box(-20, 0, 28, 5, 16, 5, GREY);
    box(-4, 22, 22, 8, 1, 4, LIGHT);

    // Vault lane, east of the start: three low walls to run at (0.7, 0.9 and 1.1 m).
    box(6.5, 0, -1.5, 0.4, 0.7, 3, WARM);
    box(8.5, 0, -1.5, 0.6, 0.9, 3, WARM);
    box(10.5, 0, -1.5, 0.8, 1.1, 3, WARM);

    // Climbing gym (south-west): green towers 4, 7 and 11 m tall, a long wall to climb along,
    // and a row of ledges 1.2 to 2.4 m high to jump up and grab.
    climbBox(-34, 0, -34, 4, 4, 4);
    climbBox(-27, 0, -34, 4, 7, 4);
    climbBox(-20, 0, -34, 4, 11, 4);
    climbBox(-27, 0, -26, 12, 4, 0.6);
    [1.2, 1.6, 2.0, 2.4].forEach((h, i) => box(-36 + i * 3, 0, -20.5, 2, h, 2, WARM));

    // Jump course (south): posts with gaps of 1.5 to 3.5 m, each 0.3 m higher than the last,
    // then stepping stones in the air up to a green tower.
    box(-10, 0, -24, 3, 1, 3, LIGHT);
    [[-6.5, 1.3], [-3.5, 1.6], [0, 1.9], [4, 2.2], [8.5, 2.5]].forEach(([x, h]) => box(x, 0, -24, 1, h, 1, WARM));
    box(12.5, 0, -24, 3, 2.8, 3, LIGHT);
    [[12.5, 3.4, -28.5], [9, 4.0, -30], [5.5, 4.6, -31.5], [2, 5.2, -33]].forEach(([x, top, z]) => box(x, top - 0.4, z, 1.5, 0.4, 1.5, WARM));
    climbBox(-2.5, 0, -34, 4, 5.8, 4);

    // Mount course (east): giant 2 m steps up to 10 m, and a gallop run of 3 m platforms with gaps of 5, 8 and 11 m.
    [2, 4, 6, 8, 10].forEach((h, i) => box(35.5, 0, -36 + i * 6, 5, h, 6, i % 2 ? GREY : LIGHT));
    ramp(26, 0, -35, 6, 3, 8, '+z', LIGHT);
    box(26, 0, -28.5, 6, 3, 5, GREY);
    box(26, 0, -19, 6, 3, 4, GREY);
    box(26, 0, -7, 6, 3, 4, GREY);
    box(26, 0, 8, 6, 3, 4, GREY);

    // Trampoline, and a 6 m platform you can only get onto from it.
    const tramp = box(-25, 0, 6, 3, 0.4, 3, COOL).solid;
    tramp.bounce = 13;
    BOUNCERS.push(tramp);
    box(-20, 0, 6, 3, 6, 3, LIGHT);

    // Bowling lane (the pins and ball are props, added later): two gutters and a backstop.
    box(15.75, 0, -19.5, 10.5, 0.3, 0.3, DARK);
    box(15.75, 0, -16.5, 10.5, 0.3, 0.3, DARK);
    box(21.25, 0, -18, 0.5, 1.2, 3.3, DARK);
  }
  buildLevel();

  // Moving platforms: each follows path(time) -> [x, y, z] (y = underside). Anything standing on one rides along.
  const MOVERS = [];
  function mover(w, h, d, color, path) {
    const [x, y, z] = path(0);
    const b = box(x, y, z, w, h, d, color);
    MOVERS.push({ ...b, h, path, at: [x, y, z] });
  }
  const smooth = (k) => k * k * (3 - 2 * k);
  // Elevator: 3 x 3 m, up 8 m to a deck and back, waiting 2 s at each end.
  if (MOD.yard) mover(3, 0.3, 3, WARM, (t) => {
    const k = (t % 14) / 14;
    const u = k < 0.15 ? 0 : k < 0.5 ? (k - 0.15) / 0.35 : k < 0.65 ? 1 : 1 - (k - 0.65) / 0.35;
    return [8, smooth(u) * 8, -15];
  });
  box(8, 7.9, -11.75, 3, 0.4, 3.5, LIGHT);   // the deck at the top
  // Raft: drifts back and forth across the lake.
  if (MOD.yard) mover(3, 0.3, 3, WARM, (t) => [30 + 6 * Math.sin(t * 0.35), WATER_Y - 0.15, 25]);

  // Ziplines: jump up and grab one, and it carries you down. Jump to let go early.
  const ZIPS = [];
  const HANG = 1.96 * HERO_K;   // from your feet to the cable when hanging
  function zipline(a, b) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b);
    const dir = B.clone().sub(A), len = dir.length();
    dir.normalize();
    const cable = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, len, 6), new T.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.4 }));
    cable.position.copy(A).add(B).multiplyScalar(0.5);
    cable.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
    scene.add(cable);
    for (const end of [A, B]) {   // a post at each end, down to whatever is below
      const post = new T.Mesh(new T.BoxGeometry(0.12, 2.6, 0.12), mat(DARK));
      post.position.set(end.x, end.y - 1.1, end.z);
      post.castShadow = true;
      scene.add(post);
    }
    ZIPS.push({ A, B, dir, len });
  }
  if (MOD.yard) zipline([8, 8.3 + HANG + 0.1, -11], [25.5, 3 + HANG + 0.1, 7.5]);   // elevator deck -> end of the gallop run
  if (MOD.yard) zipline([13.5, 10 + HANG + 0.1, 33], [31, WATER_Y + HANG + 1.2, 35.5]);   // green tower -> into the lake

