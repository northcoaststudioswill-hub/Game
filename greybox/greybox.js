/* Greybox Joint Rig
   A grey box test level and a many-jointed skeleton you can run around in it.
   Input: keyboard + mouse, Xbox-style gamepad, touch. Needs vendor/three.min.js (global THREE).

   Needs creatures.js first for the mount (the giant flying ocelot).

   Sections: TUNING, LEVEL, SKELETON, INPUT, PLAYER (movement + collision + swimming), POSE (animation),
   MOUNT (ride, fly, swim), CAMERA, LOOP */
(function () {
  'use strict';
  const T = THREE;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (cur, target, rate, dt) => lerp(cur, target, 1 - Math.exp(-rate * dt));

  /* ---------------------------------------------------------------- TUNING */
  const TUNE = {
    jog: 4.0, sprint: 6.5, crouchSpeed: 1.6,   // m/s
    jumpV: 6.2, gravity: 18,                    // jump apex is about 1.07 m
    radius: 0.3, step: 0.32,                    // body radius, tallest ledge walked up without jumping
    standH: 1.8, crouchH: 1.3,
    camDist: 4.6, padLook: 2.8, mouseLook: 0.0045, touchLook: 0.006,
    deadzone: 0.16,
    climbUp: 1.7, climbSide: 1.4,                // climbing speeds on green walls, m/s
    reach: 2.25, vault: 1.3                       // highest ledge you can grab from a jump / pull onto from standing
  };

  /* ---------------------------------------------------------------- RENDERER */
  const canvas = $('view');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const SKY = 0xaab1b8;
  const scene = new T.Scene();
  scene.background = new T.Color(SKY);
  scene.fog = new T.Fog(SKY, 35, 95);
  const camera = new T.PerspectiveCamera(55, 1, 0.1, 250);

  scene.add(new T.HemisphereLight(0xffffff, 0x6f757c, 1.1));
  const sun = new T.DirectionalLight(0xffffff, 1.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 60;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------------------------------------------------------------- LEVEL
     Everything is a box or a ramp. One grid tile on any surface = 1 metre.
     Each piece also registers a collider in `solids`. */
  const solids = [];
  const levelMeshes = [];
  const LAKE = { x0: 22, x1: 38, z0: 14, z1: 38, bed: -7 };   // a 16 x 24 m lake, 7 m deep
  const WATER_Y = -0.35;                                       // water surface height
  const CHANNEL = { x0: -38, x1: -32, z0: 6, z1: 38, bed: -4 };   // a 6 m wide swim channel with a tunnel
  const POOLS = [LAKE, CHANNEL];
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

  function addMesh(geo, color) {
    const m = new T.Mesh(geo, mat(color));
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m); levelMeshes.push(m);
    return m;
  }

  // The floor: one mesh of 1 m cells at height 0, with holes for the pools and their 1 m rims.
  function buildFloor() {
    const pos = [], uv = [];
    const hole = (x, z) => POOLS.some((q) => x >= q.x0 - 1 && x < q.x1 + 1 && z >= q.z0 - 1 && z < q.z1 + 1);
    for (let x = -40; x < 40; x++) for (let z = -40; z < 40; z++) {
      if (hole(x, z)) continue;
      const c = [[x, z], [x, z + 1], [x + 1, z + 1], [x + 1, z]];
      for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(c[i][0], 0, c[i][1]); uv.push(c[i][0], -c[i][1]); }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const m = new T.Mesh(geo, mat(0x8c9299));
    m.receiveShadow = true;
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
    addMesh(geo, color || GREY).position.set(x, y + h / 2, z);
    solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: y + h, ramp: null, climb: !!climb });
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
    // Floor: 80 m square, walled in, with holes for the lake and the swim channel.
    buildFloor();
    box(0, 0, 40.5, 82, 3, 1, DARK); box(0, 0, -40.5, 82, 3, 1, DARK);
    box(40.5, 0, 0, 1, 3, 80, DARK); box(-40.5, 0, 0, 1, 3, 80, DARK);
    solids.slice(-4).forEach((q) => { q.edge = true; });   // the outer walls can't be grabbed or climbed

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
  }
  buildLevel();

  function topAt(s, x, z) {
    if (!s.ramp) return s.y1;
    let t = s.ramp.axis === 'x' ? (x - s.x0) / (s.x1 - s.x0) : (z - s.z0) / (s.z1 - s.z0);
    if (s.ramp.sign < 0) t = 1 - t;
    return s.y0 + (s.y1 - s.y0) * clamp(t, 0, 1);
  }

  /* ---------------------------------------------------------------- SKELETON
     Rest pose: standing, arms at the sides, facing +Z. +X is the character's left.
     J = a joint you can rotate; E = an end point (bone tip, no joint). Offsets are metres from the parent. */
  const defs = [];
  const J = (name, parent, x, y, z, r, side) => defs.push({ name, parent, p: [x, y, z], r, side: side || 0, end: false });
  const E = (name, parent, x, y, z, side) => defs.push({ name, parent, p: [x, y, z], r: 0, side: side || 0, end: true });

  J('pelvis', null, 0, 0, 0, 0.055);
  J('spine1', 'pelvis', 0, 0.09, 0, 0.045);      // four back joints
  J('spine2', 'spine1', 0, 0.11, 0, 0.045);
  J('spine3', 'spine2', 0, 0.11, 0, 0.045);
  J('spine4', 'spine3', 0, 0.11, 0, 0.045);
  J('neck', 'spine4', 0, 0.13, 0, 0.035);
  J('head', 'neck', 0, 0.09, 0, 0.04);
  E('headTop', 'head', 0, 0.2, 0);

  const FINGERS = [['index', 0.032, 1], ['middle', 0.011, 1.08], ['ring', -0.011, 1], ['pinky', -0.032, 0.8]];
  const TOE_LEN = [1, 0.85, 0.8, 0.72, 0.62];
  const SIDES = [['L', 1], ['R', -1]];
  for (const [S, s] of SIDES) {
    // Shoulder girdle: collar bone + shoulder each side (four shoulder joints in all).
    J('clavicle' + S, 'spine4', s * 0.035, 0.075, 0.03, 0.03, s);
    J('shoulder' + S, 'clavicle' + S, s * 0.165, 0, -0.03, 0.045, s);
    J('elbow' + S, 'shoulder' + S, 0, -0.29, 0, 0.038, s);
    J('wrist' + S, 'elbow' + S, 0, -0.26, 0, 0.03, s);
    J('hand' + S, 'wrist' + S, 0, -0.045, 0, 0.022, s);
    for (const [n, z, k] of FINGERS) {
      J(n + '1' + S, 'hand' + S, 0, -0.045, z, 0.012, s);
      J(n + '2' + S, n + '1' + S, 0, -0.04 * k, 0, 0.011, s);
      J(n + '3' + S, n + '2' + S, 0, -0.026 * k, 0, 0.01, s);
      E(n + 'Tip' + S, n + '3' + S, 0, -0.02 * k, 0, s);
    }
    J('thumb1' + S, 'hand' + S, -s * 0.004, 0.012, 0.034, 0.013, s);
    J('thumb2' + S, 'thumb1' + S, 0, -0.026, 0.022, 0.012, s);
    J('thumb3' + S, 'thumb2' + S, 0, -0.024, 0.014, 0.011, s);
    E('thumbTip' + S, 'thumb3' + S, 0, -0.02, 0.008, s);

    // Pelvic girdle: pelvis side + hip socket each side (four hip joints in all).
    J('pelvisSide' + S, 'pelvis', s * 0.06, -0.015, 0, 0.035, s);
    J('hip' + S, 'pelvisSide' + S, s * 0.045, -0.065, 0, 0.05, s);
    J('knee' + S, 'hip' + S, 0, -0.43, 0, 0.045, s);
    J('ankle' + S, 'knee' + S, 0, -0.42, 0, 0.035, s);
    E('heel' + S, 'ankle' + S, 0, -0.05, -0.055, s);
    J('foot' + S, 'ankle' + S, 0, -0.05, 0.13, 0.025, s);   // ball of the foot
    for (let i = 0; i < 5; i++) {                              // toe 1 = big toe
      const k = TOE_LEN[i], t = 'toe' + (i + 1);
      J(t + 'a' + S, 'foot' + S, s * (-0.032 + i * 0.017), 0, 0.02, 0.011, s);
      J(t + 'b' + S, t + 'a' + S, 0, 0, 0.03 * k, 0.01, s);
      E(t + 'Tip' + S, t + 'b' + S, 0, 0, 0.022 * k, s);
    }
  }
  const SOLE = 0.025;   // distance from heel / ball-of-foot points down to the ground
  const JOINT_COUNT = defs.filter((d) => !d.end).length;

  const rig = new T.Group();
  scene.add(rig);
  const nodes = {};
  const jointList = [];
  (function buildRig() {
    const boneMat = new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 });
    const jointMat = {
      '0': new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 }),
      '1': new T.MeshStandardMaterial({ color: 0x3d95ff, roughness: 0.45 }),
      '-1': new T.MeshStandardMaterial({ color: 0xff5a52, roughness: 0.45 })
    };
    const ball = new T.SphereGeometry(1, 14, 10);
    const bone = new T.CylinderGeometry(0.55, 1, 1, 6);   // tapers toward the child joint
    const up = new T.Vector3(0, 1, 0);
    for (const d of defs) {
      const g = new T.Group();
      g.name = d.name;
      g.position.set(d.p[0], d.p[1], d.p[2]);
      const parent = d.parent ? nodes[d.parent] : rig;
      parent.add(g);
      nodes[d.name] = g;
      if (!d.end) {
        const m = new T.Mesh(ball, jointMat[d.side]);
        m.scale.setScalar(d.r); m.castShadow = true;
        g.add(m);
        jointList.push(g);
      }
      if (d.parent) {
        const v = new T.Vector3(d.p[0], d.p[1], d.p[2]), len = v.length();
        const pr = defs.find((q) => q.name === d.parent).r * 0.72;
        const b = new T.Mesh(bone, boneMat);
        b.scale.set(pr, len, pr);
        b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(up, v.normalize());
        b.castShadow = true;
        parent.add(b);
      }
    }
    // A block skull with a nose so facing direction reads at a glance.
    const skull = new T.Mesh(new T.BoxGeometry(0.17, 0.21, 0.2), boneMat);
    skull.position.set(0, 0.105, 0.012); skull.castShadow = true;
    const nose = new T.Mesh(new T.BoxGeometry(0.035, 0.035, 0.05), jointMat['0']);
    nose.position.set(0, 0.075, 0.125);
    nodes.head.add(skull, nose);
  })();
  const solePoints = ['heelL', 'heelR', 'footL', 'footR', 'toe1TipL', 'toe1TipR'].map((n) => nodes[n]);

  /* ---------------------------------------------------------------- INPUT
     Three sources feed one state: keyboard + mouse, gamepad, touch. */
  const input = { mx: 0, my: 0, lookX: 0, lookY: 0, dYaw: 0, dPitch: 0, sprint: false, up: false, down: false,
                  jump: false, crouch: false, joints: false, reset: false, ride: false, zoom: 0 };
  let device = '';
  let riding = false;   // on the mount
  const keys = new Set();
  const pressed = { jump: false, crouch: false, joints: false, reset: false, ride: false };
  const touchHeld = { jump: false, crouch: false };
  let touchSprint = false;

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    setDevice('kbm');
    if (e.code === 'Space') pressed.jump = true;
    if (e.code === 'KeyC' || e.code === 'ControlLeft') pressed.crouch = true;
    if (e.code === 'KeyJ') pressed.joints = true;
    if (e.code === 'KeyR') pressed.reset = true;
    if (e.code === 'KeyE' || e.code === 'KeyF') pressed.ride = true;
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  // Mouse: drag to look; a click also asks for pointer lock where the browser allows it.
  let dragging = false, lastX = 0, lastY = 0;
  const touch = { stickId: null, lookId: null, ox: 0, oy: 0, x: 0, y: 0, lx: 0, ly: 0 };
  const STICK_R = 56;
  const stickEl = $('stick'), knobEl = $('knob');

  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus();
    if (e.pointerType === 'mouse') {
      setDevice('kbm');
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      if (canvas.requestPointerLock && !document.pointerLockElement) {
        try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) { /* optional */ }
      }
    } else {
      setDevice('touch');
      if (e.clientX < window.innerWidth * 0.5 && touch.stickId === null) {
        touch.stickId = e.pointerId; touch.ox = e.clientX; touch.oy = e.clientY; touch.x = 0; touch.y = 0;
        stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px';
      } else if (touch.lookId === null) {
        touch.lookId = e.pointerId; touch.lx = e.clientX; touch.ly = e.clientY;
      }
    }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* optional */ }
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      if (document.pointerLockElement === canvas) {
        input.dYaw -= e.movementX * TUNE.mouseLook; input.dPitch += e.movementY * TUNE.mouseLook;
      } else if (dragging) {
        input.dYaw -= (e.clientX - lastX) * TUNE.mouseLook; input.dPitch += (e.clientY - lastY) * TUNE.mouseLook;
        lastX = e.clientX; lastY = e.clientY;
      }
    } else if (e.pointerId === touch.stickId) {
      let dx = e.clientX - touch.ox, dy = e.clientY - touch.oy;
      const len = Math.hypot(dx, dy);
      if (len > STICK_R) { dx *= STICK_R / len; dy *= STICK_R / len; }
      touch.x = dx / STICK_R; touch.y = dy / STICK_R;
      knobEl.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    } else if (e.pointerId === touch.lookId) {
      input.dYaw -= (e.clientX - touch.lx) * TUNE.touchLook; input.dPitch += (e.clientY - touch.ly) * TUNE.touchLook;
      touch.lx = e.clientX; touch.ly = e.clientY;
    }
  });
  function pointerEnd(e) {
    if (e.pointerType === 'mouse') dragging = false;
    if (e.pointerId === touch.stickId) {
      touch.stickId = null; touch.x = touch.y = 0;
      knobEl.style.transform = ''; stickEl.style.left = ''; stickEl.style.top = '';
    }
    if (e.pointerId === touch.lookId) touch.lookId = null;
  }
  canvas.addEventListener('pointerup', pointerEnd);
  canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { input.zoom += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });

  function tap(id, fn) {
    $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
    $(id).addEventListener('click', (e) => { if (e.detail === 0) fn(); });   // keyboard activation
  }
  tap('bJump', () => { pressed.jump = true; });
  tap('bCrouch', () => { pressed.crouch = true; });
  tap('bSprint', () => { touchSprint = !touchSprint; $('bSprint').classList.toggle('on', touchSprint); });
  tap('bJoints', () => { pressed.joints = true; });
  tap('bReset', () => { pressed.reset = true; });
  tap('bRide', () => { pressed.ride = true; });
  // Jump and crouch also count while held: on the mount they climb and dive.
  for (const [id, k] of [['bJump', 'jump'], ['bCrouch', 'crouch']]) {
    $(id).addEventListener('pointerdown', () => { touchHeld[k] = true; });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $(id).addEventListener(ev, () => { touchHeld[k] = false; });
  }

  const HINTS = {
    kbm: [['WASD', 'move'], ['Drag', 'look'], ['Space', 'jump'], ['Shift', 'sprint'], ['C', 'crouch'], ['E', 'ride'], ['Green walls', 'climb'], ['J', 'joint names'], ['R', 'reset']],
    pad: [['L stick', 'move'], ['R stick', 'look'], ['A', 'jump'], ['RT', 'sprint'], ['B', 'crouch'], ['X', 'ride'], ['Green walls', 'climb'], ['Y', 'joint names'], ['Menu', 'reset']],
    touch: [['Left thumb', 'move'], ['Right thumb', 'look'], ['Buttons', 'jump, sprint, crouch, ride'], ['Green walls', 'climb']],
    kbmRide: [['WASD', 'steer'], ['Space', 'jump, again to fly, hold to climb'], ['C', 'hold to dive'], ['Shift', 'gallop / boost'], ['E', 'get off']],
    padRide: [['L stick', 'steer'], ['A', 'jump, again to fly, hold to climb'], ['B', 'hold to dive'], ['RT', 'gallop / boost'], ['X', 'get off']],
    touchRide: [['Left thumb', 'steer'], ['UP', 'jump, again to fly, hold to climb'], ['DOWN', 'hold to dive'], ['SPRINT', 'boost']]
  };
  function renderHints() {
    $('hints').innerHTML = HINTS[device + (riding ? 'Ride' : '')].map((h) => '<span class="key">' + h[0] + '</span> ' + h[1]).join(' · ');
  }
  function setDevice(d) {
    if (d === device) return;
    device = d;
    renderHints();
    $('touch').hidden = d !== 'touch';
    document.body.classList.toggle('touch', d === 'touch');
  }
  setDevice(window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'kbm');

  // Gamepad (standard / Xbox layout), polled once a frame.
  const padPrev = [];
  const dz = (v) => { const a = Math.abs(v); return a < TUNE.deadzone ? 0 : Math.sign(v) * (a - TUNE.deadzone) / (1 - TUNE.deadzone); };
  function readPad() {
    const out = { mx: 0, my: 0, lx: 0, ly: 0, sprint: false, up: false, down: false };
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = null;
    for (const g of list) if (g && g.connected) { gp = g; if (g.mapping === 'standard') break; }
    if (!gp) return out;
    const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5));
    const edge = (i) => { const now = b(i), was = padPrev[i]; padPrev[i] = now; return now && !was; };
    out.mx = dz(gp.axes[0] || 0); out.my = -dz(gp.axes[1] || 0);
    out.lx = dz(gp.axes[2] || 0); out.ly = dz(gp.axes[3] || 0);
    if (b(14)) out.mx = -1; if (b(15)) out.mx = 1; if (b(12)) out.my = 1; if (b(13)) out.my = -1;   // d-pad
    out.sprint = b(7) || b(6) || b(10);                 // RT, LT or click the left stick
    if (edge(0)) pressed.jump = true;                    // A
    if (edge(1)) pressed.crouch = true;                  // B
    if (edge(2)) pressed.ride = true;                    // X
    out.up = b(0); out.down = b(1);                      // held A / B: climb and dive on the mount
    if (edge(3)) pressed.joints = true;                  // Y
    if (edge(9)) pressed.reset = true;                   // Menu
    if (out.mx || out.my || out.lx || out.ly || gp.buttons.some((x) => x.pressed)) setDevice('pad');
    return out;
  }

  function readInput() {
    const k = (c) => keys.has(c) ? 1 : 0;
    let mx = k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft');
    let my = k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown');
    const pad = readPad();
    mx += pad.mx + touch.x; my += pad.my - touch.y;
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    input.mx = mx; input.my = my;
    input.lookX = pad.lx; input.lookY = pad.ly;
    input.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') || pad.sprint || touchSprint;
    input.up = keys.has('Space') || pad.up || touchHeld.jump;
    input.down = keys.has('KeyC') || keys.has('ControlLeft') || pad.down || touchHeld.crouch;
    for (const n in pressed) { input[n] = pressed[n]; pressed[n] = false; }
  }

  /* ---------------------------------------------------------------- PLAYER */
  const P = { pos: new T.Vector3(), vel: new T.Vector3(), yaw: 0, grounded: true, crouch: false, wantCrouch: false,
              swim: false, climb: null, mantle: null, climbCool: 0, visY: 0, coyote: 0, jumpBuffer: 0 };
  const SWIM_FLOAT = 1.35;   // a swimmer's feet sit this far below the surface; head and shoulders stay out
  const cam = { yaw: Math.PI, pitch: 0.32, dist: TUNE.camDist, target: new T.Vector3(0, 1.2, 0), idle: 0 };

  function spawn() {
    P.pos.set(0, 0, 0); P.vel.set(0, 0, 0); P.yaw = 0; P.visY = 0; P.crouch = P.wantCrouch = P.swim = false; P.grounded = true;
    P.climb = P.mantle = null;
    cam.yaw = Math.PI; cam.pitch = 0.32;
  }

  const bodyH = () => (P.swim ? 0.8 : P.crouch ? TUNE.crouchH : TUNE.standH);   // a swimmer lies flat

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
        const nx = clamp(b.pos.x, s.x0, s.x1), nz = clamp(b.pos.z, s.z0, s.z1);
        const dx = b.pos.x - nx, dz2 = b.pos.z - nz, d2 = dx * dx + dz2 * dz2;
        if (d2 >= R * R) continue;
        if (topAt(s, nx, nz) <= b.pos.y + step || s.y0 >= b.pos.y + h - 0.05) continue;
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
  }

  function groundBelow(b, R, step) {
    let g = inLake(b.pos.x, b.pos.z) ? -100 : 0;   // the lake bed is a solid, so the open floor stops at its rim
    const e = R * 0.5;   // lets the body overhang a ledge a little before falling
    for (const s of solids) {
      if (b.pos.x < s.x0 - e || b.pos.x > s.x1 + e || b.pos.z < s.z0 - e || b.pos.z > s.z1 + e) continue;
      const top = topAt(s, b.pos.x, b.pos.z);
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
  function tryGrab(dx, dz) {
    for (const s of solids) {
      if (s.ramp || s.edge) continue;
      const nx0 = clamp(P.pos.x, s.x0, s.x1), nz0 = clamp(P.pos.z, s.z0, s.z1);
      const ox = P.pos.x - nx0, oz = P.pos.z - nz0, d = Math.hypot(ox, oz);
      if (d > TUNE.radius + 0.08 || d < 1e-4) continue;
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);   // face normal
      if (dx * nx + dz * nz > -0.5) continue;                                                     // must push into it
      const rise = s.y1 - P.pos.y;
      if (s.climb && !P.swim && rise > 1.0 && s.y0 <= P.pos.y + 0.5) {
        P.climb = { s, nx, nz, phase: 0 };
        P.vel.set(0, 0, 0); P.crouch = P.wantCrouch = false;
        return true;
      }
      const reach = P.swim ? TUNE.reach : P.grounded ? TUNE.vault : TUNE.reach;
      if (rise > TUNE.step && rise <= reach && (P.grounded || P.swim || P.vel.y < 3) && headroom(s, nx0 - nx * 0.35, nz0 - nz * 0.35)) {
        startMantle(nx0 - nx * 0.35, s.y1, nz0 - nz * 0.35, Math.atan2(-nx, -nz));
        return true;
      }
    }
    return false;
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
    P.mantle = { from: P.pos.clone(), to: new T.Vector3(x, y, z), t: 0 };
    P.yaw = yaw; P.swim = false; P.climb = null; P.vel.set(0, 0, 0);
  }
  function updateMantle(dt) {
    const m = P.mantle;
    m.t = Math.min(1, m.t + dt / 0.5);
    const up = Math.min(1, m.t * 1.6), over = clamp((m.t - 0.45) / 0.55, 0, 1);
    P.pos.set(lerp(m.from.x, m.to.x, over), lerp(m.from.y, m.to.y, up * up * (3 - 2 * up)), lerp(m.from.z, m.to.z, over));
    P.visY = P.pos.y;
    if (m.t >= 1) { P.mantle = null; P.grounded = true; P.vel.set(0, 0, 0); }
  }
  function updateClimb(dt) {
    const c = P.climb, s = c.s, R = TUNE.radius;
    const fx = -c.nx, fz = -c.nz, rx = -fz, rz = fx;   // facing the wall; rx, rz = your right
    const up = input.my * TUNE.climbUp, side = input.mx * TUNE.climbSide;
    P.pos.y += up * dt;
    P.pos.x += rx * side * dt; P.pos.z += rz * side * dt;
    if (c.nx) { P.pos.z = clamp(P.pos.z, s.z0 + 0.2, s.z1 - 0.2); P.pos.x = (c.nx > 0 ? s.x1 : s.x0) + c.nx * R; }
    else { P.pos.x = clamp(P.pos.x, s.x0 + 0.2, s.x1 - 0.2); P.pos.z = (c.nz > 0 ? s.z1 : s.z0) + c.nz * R; }
    P.vel.set(rx * side, up, rz * side);
    P.yaw = Math.atan2(fx, fz);
    c.phase += dt * (Math.abs(input.my) + Math.abs(input.mx)) * 5;
    P.grounded = false;
    if (P.pos.y + 1.55 >= s.y1) {
      P.pos.y = s.y1 - 1.55;
      if (input.my > 0.3) { startMantle(P.pos.x + fx * (R + 0.35), s.y1, P.pos.z + fz * (R + 0.35), P.yaw); return; }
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

  function updatePlayer(dt) {
    if (input.reset || P.pos.y < -20) spawn();
    if (P.mantle) return updateMantle(dt);
    if (P.climb) return updateClimb(dt);

    // Crouch toggles; you stay down while something is overhead.
    if (input.crouch && !P.swim) P.wantCrouch = !P.wantCrouch;
    P.crouch = !P.swim && (P.wantCrouch || !canStand());

    // Move relative to the camera.
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    const wx = fx * input.my + rx * input.mx, wz = fz * input.my + rz * input.mx;
    const mag = Math.min(1, Math.hypot(wx, wz));
    const top = P.swim ? (input.sprint ? 3.2 : 2.2) : P.crouch ? TUNE.crouchSpeed : (input.sprint ? TUNE.sprint : TUNE.jog);
    const rate = P.grounded ? 12 : P.swim ? 4 : 3;
    P.vel.x = damp(P.vel.x, wx * top, rate, dt);
    P.vel.z = damp(P.vel.z, wz * top, rate, dt);
    if (mag > 0.05) {
      const want = Math.atan2(wx, wz);
      let d = want - P.yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      P.yaw += d * (1 - Math.exp(-12 * dt));
    }

    // Jump, with a little buffering and coyote time so it feels fair on a pad.
    P.jumpBuffer = input.jump ? 0.12 : Math.max(0, P.jumpBuffer - dt);
    P.coyote = P.grounded ? 0.1 : Math.max(0, P.coyote - dt);
    if (!P.swim && P.jumpBuffer > 0 && P.coyote > 0) {
      if (canStand()) P.crouch = P.wantCrouch = false;
      if (!P.crouch) { P.vel.y = TUNE.jumpV; P.grounded = false; P.coyote = 0; P.jumpBuffer = 0; }
    }

    // Horizontal move in small steps so fast movement cannot tunnel through thin walls.
    const steps = Math.max(1, Math.ceil(Math.hypot(P.vel.x, P.vel.z) * dt / (TUNE.radius * 0.5)));
    for (let i = 0; i < steps; i++) {
      P.pos.x += P.vel.x * dt / steps; P.pos.z += P.vel.z * dt / steps;
      collideWalls(P, TUNE.radius, bodyH(), TUNE.step);
    }
    const lim = 40 - TUNE.radius;   // the perimeter walls are only 3 m tall, so keep everyone inside the arena
    P.pos.x = clamp(P.pos.x, -lim, lim); P.pos.z = clamp(P.pos.z, -lim, lim);
    P.climbCool = Math.max(0, P.climbCool - dt);
    if (mag > 0.3 && !P.crouch && P.climbCool === 0 && tryGrab(wx / mag, wz / mag)) return;

    // Vertical move: gravity (or floating), ceilings, then the ground.
    const wasGrounded = P.grounded;
    const floatY = WATER_Y - SWIM_FLOAT;
    if (P.swim) {
      // At the surface: jump kicks you up and out. Hold crouch to dive, hold jump to swim back up.
      const surf = P.pos.y > floatY - 0.3;
      if (input.jump && surf) { P.vel.y = 7.5; P.swim = false; }
      else P.vel.y = damp(P.vel.y, input.down ? -2.5 : (input.up && !surf) ? 2.5 : clamp((floatY - P.pos.y) * 3, -2, 2), 5, dt);
    } else P.vel.y -= TUNE.gravity * dt;
    P.pos.y += P.vel.y * dt;
    hitCeiling(P, TUNE.radius, bodyH());
    const g = groundBelow(P, TUNE.radius, TUNE.step);
    if (!P.swim && inLake(P.pos.x, P.pos.z) && P.pos.y < floatY - 0.1 && P.vel.y <= 0 && g < floatY - 0.1) {
      P.swim = true; P.vel.y *= 0.3; P.wantCrouch = P.crouch = false;
    }
    if (P.swim && (g > floatY + 0.05 || !inLake(P.pos.x, P.pos.z))) P.swim = false;   // waded out up the beach
    if (P.swim) {
      if (P.pos.y < g) P.pos.y = g;
      P.grounded = false;
    } else {
      const snap = wasGrounded && P.vel.y <= 0 && P.pos.y - g <= TUNE.step + 0.05;   // stick to stairs and ramps going down
      if (P.vel.y <= 0 && (P.pos.y <= g || snap)) { P.pos.y = g; P.vel.y = 0; P.grounded = true; }
      else P.grounded = false;
    }

    // Stairs change height in jumps; the visible body eases between them.
    P.visY = P.grounded ? damp(P.visY, P.pos.y, 18, dt) : P.pos.y;
  }

  /* ---------------------------------------------------------------- POSE
     Procedural animation: every joint is reset, then idle, walk/run, crouch and air poses are layered on.
     Axis cheat sheet for the rest pose: rotation.x swings a limb forward (negative) or back (positive),
     rotation.y twists, rotation.z raises an arm sideways / curls the fingers. */
  const anim = { phase: 0, gait: 0, run: 0, air: 0, crouch: 0, pelvisH: 1.005 };

  function pose(dt, t) {
    if (riding) return poseRider(dt, t);
    if (P.climb) return poseClimb(dt, t);
    if (P.mantle) return poseMantle(dt, t);
    if (P.swim) return poseSwim(dt, t);
    const sp = Math.hypot(P.vel.x, P.vel.z);
    anim.gait = damp(anim.gait, P.grounded ? clamp(sp / 1.2, 0, 1) : 0, 10, dt);
    anim.run = damp(anim.run, clamp((sp - 3) / 3.5, 0, 1), 6, dt);
    anim.air = damp(anim.air, P.grounded ? 0 : 1, 12, dt);
    anim.crouch = damp(anim.crouch, P.crouch ? 1 : 0, 10, dt);
    if (sp > 0.05) anim.phase += dt * Math.PI * 2 * (0.85 + 0.2 * sp);
    const { gait, run, air, crouch: cr, phase } = anim;
    const N = nodes;

    for (const j of jointList) j.rotation.set(0, 0, 0);

    const sw = Math.sin(phase), cw = Math.cos(phase);
    const breath = Math.sin(t * 1.6);
    const rising = clamp(P.vel.y / TUNE.jumpV, -1, 1);

    // Pelvis, the four back joints, neck and head.
    N.pelvis.rotation.set(0.06 * run * gait + 0.4 * cr - 0.12 * air, -0.14 * sw * gait, 0.05 * cw * gait);
    for (let i = 1; i <= 4; i++) {
      N['spine' + i].rotation.set(
        0.035 * run * gait + 0.075 * cr + 0.012 * breath * (i > 1 ? 1 : 0),
        0.075 * sw * gait,
        -0.0125 * cw * gait);
    }
    const lookIdle = 0.18 * Math.sin(t * 0.45) * (1 - gait) * (1 - air);
    N.neck.rotation.set(-0.3 * cr - 0.07 * run * gait, -0.08 * sw * gait + lookIdle * 0.4, 0);
    N.head.rotation.set(-0.3 * cr - 0.07 * run * gait + 0.12 * air * rising, -0.08 * sw * gait + lookIdle * 0.6, 0);

    for (const [S, s] of SIDES) {
      const q = s > 0 ? phase : phase + Math.PI;
      const sn = Math.sin(q), cs = Math.cos(q);

      // Leg: hip, knee, ankle, ball of the foot, toes.
      const A = (0.42 + 0.38 * run) * gait * (1 - 0.4 * cr);
      let thigh = -A * sn - 0.12 * run * gait - 1.15 * cr;
      let knee = 0.08 * gait + (0.75 + 0.75 * run) * gait * Math.pow(Math.max(0, cs), 1.2) + 2.0 * cr;
      thigh = lerp(thigh, (s > 0 ? -0.8 : -0.2) + 0.25 * rising, air);
      knee = lerp(knee, s > 0 ? 1.25 : 0.6, air);
      let ankle = clamp(-(thigh + knee) * lerp(0.62, 1, cr), -0.95, 0.7);
      ankle = lerp(ankle, 0.45, air);
      const heelLift = Math.max(0, thigh + knee + ankle);
      const ballBend = lerp(-heelLift * 0.9, 0.25, air);
      N['pelvisSide' + S].rotation.set(thigh * 0.06, 0, s * 0.04 * cs * gait);
      N['hip' + S].rotation.set(thigh, 0, s * (0.02 + 0.06 * cr));
      N['knee' + S].rotation.x = knee;
      N['ankle' + S].rotation.x = ankle;
      N['foot' + S].rotation.x = ballBend;
      for (let i = 1; i <= 5; i++) {
        const wiggle = 0.05 * Math.sin(t * 2.1 + i * 1.3 + s) * (1 - gait);
        N['toe' + i + 'a' + S].rotation.set(ballBend * 0.25 + wiggle, s * (i - 3) * 0.03, 0);
        N['toe' + i + 'b' + S].rotation.x = 0.12 + 0.35 * air + heelLift * 0.2;
      }

      // Arm: collar bone, shoulder, elbow, wrist, then every finger joint. Arms swing against the legs.
      const armA = (0.3 + 0.55 * run) * gait;
      const swing = armA * s * sw;
      N['clavicle' + S].rotation.set(0, swing * 0.18, s * (0.03 * breath + 0.25 * air));
      N['shoulder' + S].rotation.set(
        lerp(swing - 0.08 * run * gait - 0.25 * cr, -0.45 - 0.5 * rising, air),
        0,
        s * (0.09 + 0.05 * run * gait + 0.12 * cr + 0.75 * air));
      N['elbow' + S].rotation.x = -(0.18 + (0.25 + 0.95 * run) * gait + 0.3 * gait * Math.max(0, -s * sw) + 0.55 * cr + 0.5 * air);
      N['wrist' + S].rotation.set(-0.08, 0, -s * 0.1);
      const curl = 0.22 + 0.95 * run * gait + 0.25 * cr + 0.07 * Math.sin(t * 1.3 + s * 2);
      FINGERS.forEach(([n], i) => {
        const c = curl * (1 + i * 0.1);
        N[n + '1' + S].rotation.set(0, 0, -s * c * 0.9);
        N[n + '2' + S].rotation.z = -s * c * 1.1;
        N[n + '3' + S].rotation.z = -s * c * 0.7;
      });
      N['thumb1' + S].rotation.set(-0.15, 0, -s * (0.2 + curl * 0.35));
      N['thumb2' + S].rotation.x = curl * 0.45;
      N['thumb3' + S].rotation.x = curl * 0.45;
    }

    // Plant whichever foot is lowest on the ground. This is what makes the hips bob and the crouch sink.
    rig.position.set(P.pos.x, 0, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = 0;
    rig.updateMatrixWorld(true);
    let low = Infinity;
    for (const p of solePoints) low = Math.min(low, p.matrixWorld.elements[13]);
    anim.pelvisH = damp(anim.pelvisH, SOLE - low, 30, dt);
    N.pelvis.position.y = anim.pelvisH;
    rig.position.y = P.visY;
  }

  function curlFingers(S, s, curl) {
    const N = nodes;
    FINGERS.forEach(([n], i) => {
      const c = curl * (1 + i * 0.1);
      N[n + '1' + S].rotation.set(0, 0, -s * c * 0.9);
      N[n + '2' + S].rotation.z = -s * c * 1.1;
      N[n + '3' + S].rotation.z = -s * c * 0.7;
    });
    N['thumb1' + S].rotation.set(-0.15, 0, -s * (0.2 + curl * 0.35));
    N['thumb2' + S].rotation.x = curl * 0.45;
    N['thumb3' + S].rotation.x = curl * 0.45;
  }

  // Treading water when still; front crawl when moving.
  function poseSwim(dt, t) {
    const N = nodes, sp = Math.hypot(P.vel.x, P.vel.y, P.vel.z);
    anim.swimMove = damp(anim.swimMove || 0, clamp(sp / 1.4, 0, 1), 4, dt);
    anim.phase += dt * Math.PI * 2 * 0.55;
    const m = anim.swimMove, crawl = m > 0.5, ph = anim.phase, tr = t * 2.4;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.set(lerp(0.15, 1.35, m) + clamp(-P.vel.y * 0.25, -0.4, 0.5) * m, 0.12 * Math.sin(ph) * m, 0);   // nose down to dive
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.set(lerp(0.02, -0.06, m), 0.05 * Math.sin(ph) * m, 0);
    N.neck.rotation.x = lerp(-0.12, -0.75, m);
    N.head.rotation.x = lerp(-0.1, -0.35, m);
    for (const [S, s] of SIDES) {
      const a = ph + (s > 0 ? 0 : Math.PI);
      if (crawl) {   // each arm turns a full circle, half a turn behind the other
        N['shoulder' + S].rotation.set(-a, 0, s * 0.15);
        N['elbow' + S].rotation.x = -0.3 - 0.6 * Math.max(0, Math.sin(a));
        N['hip' + S].rotation.x = 0.3 * Math.sin(ph * 3 + s * 1.5);
        N['knee' + S].rotation.x = 0.2 + 0.25 * Math.max(0, Math.sin(ph * 3 + s * 1.5));
        N['ankle' + S].rotation.x = 0.7;
      } else {       // sculling hands, slow cycling legs
        N['shoulder' + S].rotation.set(-0.35 + 0.15 * Math.sin(tr), 0.35 * s * Math.sin(tr), s * 0.85);
        N['elbow' + S].rotation.x = -0.9;
        N['wrist' + S].rotation.set(0, 0, -s * 0.3 * Math.sin(tr));
        N['hip' + S].rotation.x = -0.45 + 0.35 * Math.sin(tr * 0.6 + s * 1.6);
        N['knee' + S].rotation.x = 0.9 + 0.4 * Math.cos(tr * 0.6 + s * 1.6);
        N['ankle' + S].rotation.x = 0.3;
      }
      curlFingers(S, s, 0.15);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, 1.2, m);
  }

  // On a climbing wall: hands reach up in turn, feet step up, body close to the wall.
  function poseClimb(dt, t) {
    const N = nodes, ph = P.climb.phase;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.12;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.04;
    N.neck.rotation.x = -0.25; N.head.rotation.x = -0.25;
    for (const [S, s] of SIDES) {
      const a = ph + (s > 0 ? 0 : Math.PI), reachUp = 0.5 + 0.5 * Math.sin(a);
      N['clavicle' + S].rotation.z = s * 0.15 * reachUp;
      N['shoulder' + S].rotation.set(-2.3 - 0.5 * reachUp, 0, s * 0.35);
      N['elbow' + S].rotation.x = -1.1 + 0.8 * reachUp;
      N['wrist' + S].rotation.x = -0.3;
      N['hip' + S].rotation.set(-0.35 - 0.7 * (1 - reachUp), 0, s * 0.25);
      N['knee' + S].rotation.x = 0.5 + 1.0 * (1 - reachUp);
      N['ankle' + S].rotation.x = -0.25;
      curlFingers(S, s, 0.9);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = 0.98;
  }

  // Pulling up onto a ledge: arms push down, a knee comes up onto the edge.
  function poseMantle(dt, t) {
    const N = nodes, k = P.mantle.t, push = Math.sin(Math.min(1, k * 1.3) * Math.PI);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = 0.5 * push;
    N.neck.rotation.x = -0.3 * push;
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(lerp(-2.6, -0.4, k), 0, s * 0.3);
      N['elbow' + S].rotation.x = -1.2 * push;
      N['hip' + S].rotation.x = s > 0 ? -1.4 * push : -0.3 * push;
      N['knee' + S].rotation.x = s > 0 ? 1.8 * push : 0.6 * push;
      curlFingers(S, s, 0.7);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(0.95, 1.0, k);
  }

  // Sitting astride the mount's back, leaning in with speed and in flight.
  function poseRider(dt, t) {
    const N = nodes;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    const run = MA.run * MA.gait, bounce = Math.sin(MA.phase * 2);
    const lean = 0.12 + 0.3 * run + 0.35 * MA.fly + 0.15 * MA.swim;
    N.pelvis.rotation.set(lean, 0, -M.roll * 0.3);
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.03 + 0.03 * bounce * run;
    N.neck.rotation.x = -lean * 0.6;
    N.head.rotation.x = -lean * 0.5 - 0.1 + M.pitch * 0.3;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-1.25, 0, s * 0.55);
      N['knee' + S].rotation.x = 1.5 + 0.12 * bounce * run;
      N['ankle' + S].rotation.x = -0.35;
      N['clavicle' + S].rotation.z = s * 0.05;
      N['shoulder' + S].rotation.set(-0.85 - 0.25 * MA.fly, 0, s * 0.3);
      N['elbow' + S].rotation.x = -1.0;
      N['wrist' + S].rotation.set(0.2, 0, -s * 0.2);
      curlFingers(S, s, 1.1);   // holding on
    }
    rig.position.set(0, 0.12 + 0.04 * bounce * run, 0);
    rig.rotation.set(0, 0, 0);
    N.pelvis.position.y = 0;
  }

  /* ---------------------------------------------------------------- JOINT NAME LABELS */
  const labelBox = $('labels');
  const labelled = jointList.filter((j) => !/^(index|middle|ring|pinky|thumb|toe)/.test(j.name));
  const labelEls = labelled.map((j) => { const el = document.createElement('span'); el.textContent = j.name; labelBox.appendChild(el); return el; });
  let showLabels = false;
  labelBox.hidden = true;
  const v3 = new T.Vector3();
  function updateLabels() {
    const w = window.innerWidth, h = window.innerHeight;
    for (let i = 0; i < labelled.length; i++) {
      const j = labelled[i];
      v3.setFromMatrixPosition(j.matrixWorld).project(camera);
      const side = /L$/.test(j.name) ? 1 : (/R$/.test(j.name) ? -1 : 0);
      const x = (v3.x * 0.5 + 0.5) * w, y = (-v3.y * 0.5 + 0.5) * h;
      labelEls[i].style.display = v3.z < 1 ? '' : 'none';
      labelEls[i].style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(' +
        (side === 0 ? '-50%' : (v3.x > 0 ? '10px' : 'calc(-100% - 10px)')) + ',-50%)';
    }
  }

  /* ---------------------------------------------------------------- MOUNT
     The giant flying ocelot from creatures.js. Walk up to it and press ride.
     On land: walk, gallop, jump. Jump again in the air to take off.
     In the air: steer, hold jump to climb, hold crouch to dive, land by touching down.
     In the lake: it swims at the surface; hold crouch to dive under, jump at the surface to leap out. */
  const OC = window.CREATURES.find((c) => c.id === 'ocelot');
  const MT = { walk: 6, gallop: 14, jumpV: 10, leapV: 11, gravity: 22, radius: 1.1, height: 2.6, step: 0.6,
               fly: 13, flyBoost: 24, climb: 8, dive: 12, swim: 5, swimFast: 8.5, floatDepth: 1.75,
               ceiling: 45, rideDist: 3.2 };
  const MOUNT_SPAWN = { x: 8, z: 22, yaw: -2.4 };
  const M = { pos: new T.Vector3(), vel: new T.Vector3(), yaw: 0, state: 'land', grounded: true,
              pitch: 0, roll: 0, turn: 0, visY: 0 };
  const PIVOT = 1.9;   // height of the point the body pitches and rolls around
  const mountRoot = new T.Group();
  mountRoot.rotation.order = 'YXZ';
  const mountBody = new T.Group();
  mountRoot.add(mountBody);
  scene.add(mountRoot);
  const MN = {};
  const mountJoints = [];
  const MOUNT_JOINTS = OC.defs.filter((d) => !d.end).length;
  let saddle, membrane;
  const membraneTris = [];
  (function buildMount() {
    const boneMat = new T.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.6 });
    const jm = {
      '0': new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 }),
      '1': new T.MeshStandardMaterial({ color: 0x3d95ff, roughness: 0.45 }),
      '-1': new T.MeshStandardMaterial({ color: 0xff5a52, roughness: 0.45 })
    };
    const ball = new T.SphereGeometry(1, 12, 8), bone = new T.CylinderGeometry(0.55, 1, 1, 6), up = new T.Vector3(0, 1, 0);
    const byName = {};
    for (const d of OC.defs) {
      byName[d.name] = d;
      const g = new T.Group();
      g.name = d.name;
      g.position.fromArray(d.p);
      (d.parent ? MN[d.parent] : mountBody).add(g);
      MN[d.name] = g;
      if (!d.end) {
        const m = new T.Mesh(ball, jm[d.side]);
        m.scale.setScalar(d.r); m.castShadow = true;
        g.add(m); mountJoints.push(g);
      }
      if (d.parent) {
        const v = new T.Vector3().fromArray(d.p), len = v.length(), pr = byName[d.parent].r * 0.72;
        const b = new T.Mesh(bone, boneMat);
        b.scale.set(pr, len, pr);
        b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(up, v.normalize());
        b.castShadow = true;
        MN[d.parent].add(b);
      }
    }
    const k = OC.scale;
    const skull = new T.Mesh(new T.BoxGeometry(OC.skull[0] * k, OC.skull[1] * k, OC.skull[2] * k), boneMat);
    skull.position.set(0, 0.012 * k, 0.005 * k); skull.castShadow = true;
    const snout = new T.Mesh(new T.BoxGeometry(OC.snout[0] * k, OC.snout[1] * k, OC.snout[2] * k), boneMat);
    snout.position.set(0, -0.012 * k, (OC.skull[2] / 2 + OC.snout[2] / 2) * k);
    MN.head.add(skull, snout);

    saddle = new T.Group();
    saddle.position.set(0, 0.12, 0);
    MN.spine2.add(saddle);

    // Wing membrane: triangles between the wing bones, rebuilt from the joints every frame.
    for (const S of ['L', 'R']) {
      const fan = ['wingF1Tip', 'wingF1c', 'wingF2Tip', 'wingF2c', 'wingF3Tip', 'wingF3c'].map((n) => n + S);
      const W = 'wingWrist' + S, E = 'wingElbow' + S, SH = 'wingShoulder' + S, BK = 'spine1';
      for (let i = 0; i < fan.length - 1; i++) membraneTris.push([W, fan[i], fan[i + 1]]);
      membraneTris.push([W, fan[fan.length - 2], E], [E, fan[fan.length - 2], BK], [SH, E, BK]);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(membraneTris.length * 9), 3));
    membrane = new T.Mesh(geo, new T.MeshStandardMaterial({
      color: 0xd9c9a8, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false, roughness: 0.8 }));
    membrane.frustumCulled = false;
    scene.add(membrane);
  })();

  function resetMount() {
    M.pos.set(MOUNT_SPAWN.x, 0, MOUNT_SPAWN.z); M.vel.set(0, 0, 0); M.yaw = MOUNT_SPAWN.yaw;
    M.state = 'land'; M.grounded = true; M.pitch = M.roll = M.turn = 0; M.visY = 0;
  }
  resetMount();

  function nearMount() {
    const cx = M.pos.x - Math.sin(M.yaw) * 0.6, cz = M.pos.z - Math.cos(M.yaw) * 0.6;   // middle of the body
    return Math.hypot(P.pos.x - cx, P.pos.z - cz) < MT.rideDist && Math.abs(P.pos.y - M.pos.y) < 3;
  }
  function mountUp() {
    riding = true;
    P.swim = P.crouch = P.wantCrouch = false;
    saddle.add(rig);
    cam.dist = Math.max(cam.dist, 10);
  }
  function getOff() {
    riding = false;
    scene.add(rig);
    const lx = Math.cos(M.yaw), lz = -Math.sin(M.yaw);   // the mount's left side
    P.pos.set(M.pos.x + lx * 2, M.pos.y + (M.state === 'swim' ? 0.4 : 0), M.pos.z + lz * 2);
    P.vel.copy(M.vel).multiplyScalar(0.5);
    P.yaw = M.yaw; P.grounded = false; P.visY = P.pos.y;
    collideWalls(P, TUNE.radius, TUNE.standH, TUNE.step);
    cam.dist = TUNE.camDist;
  }

  function updateMount(dt) {
    // Only the rider's input steers it. Left alone in the air it glides down and lands; in the water it floats.
    let wx = 0, wz = 0, mag = 0;
    if (riding) {
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
      wx = fx * input.my + rx * input.mx; wz = fz * input.my + rz * input.mx;
      mag = Math.min(1, Math.hypot(wx, wz));
    }
    const up = riding && input.up, down = riding && input.down, boost = riding && input.sprint, jump = riding && input.jump;
    const floatY = WATER_Y - MT.floatDepth;
    const wet0 = inLake(M.pos.x, M.pos.z);

    const prevYaw = M.yaw;
    if (mag > 0.05) {
      let d = Math.atan2(wx, wz) - M.yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      M.yaw += d * (1 - Math.exp(-(M.state === 'fly' ? 2.2 : 5) * dt));
    }
    M.turn = damp(M.turn, Math.atan2(Math.sin(M.yaw - prevYaw), Math.cos(M.yaw - prevYaw)) / Math.max(dt, 1e-4), 6, dt);
    const hx = Math.sin(M.yaw), hz = Math.cos(M.yaw);

    if (M.state === 'land') {
      const sp = boost ? MT.gallop : MT.walk, rate = M.grounded ? 5 : 1;
      M.vel.x = damp(M.vel.x, wx * sp, rate, dt);
      M.vel.z = damp(M.vel.z, wz * sp, rate, dt);
      if (jump) {
        if (M.grounded) { M.vel.y = MT.jumpV; M.grounded = false; }
        else { M.state = 'fly'; M.vel.y = Math.max(M.vel.y, 4); }   // second press in the air: take off
      }
      if (M.state === 'land') M.vel.y -= MT.gravity * dt;
    } else if (M.state === 'fly') {
      const sp = mag * (boost ? MT.flyBoost : MT.fly);   // flies where it faces, so turns are banked arcs
      M.vel.x = damp(M.vel.x, hx * sp, 1.8, dt);
      M.vel.z = damp(M.vel.z, hz * sp, 1.8, dt);
      // Near the ground with no climb held, it settles down to land on its own.
      const low = M.pos.y - groundBelow(M, MT.radius, 50) < 1.5 && !(wet0 && M.pos.y < WATER_Y + 1.5);
      const vy = !riding ? -4 : up ? MT.climb : down ? -MT.dive : low ? -3 : (mag > 0.1 ? -0.8 : 0);
      M.vel.y = damp(M.vel.y, vy, 2.5, dt);
    } else {
      const sp = boost ? MT.swimFast : MT.swim;
      M.vel.x = damp(M.vel.x, wx * sp, 2.5, dt);
      M.vel.z = damp(M.vel.z, wz * sp, 2.5, dt);
      const atTop = M.pos.y > floatY - 0.35;
      if (jump && atTop) { M.state = 'land'; M.grounded = false; M.vel.y = MT.leapV; }   // leap out
      else M.vel.y = damp(M.vel.y, down ? -4 : (up && !atTop) ? 4 : clamp((floatY - M.pos.y) * 1.5, -2, 2.5), 3, dt);
    }

    // Horizontal move in small steps, kept inside the arena.
    const lim = 40 - MT.radius;
    const steps = Math.max(1, Math.ceil(Math.hypot(M.vel.x, M.vel.z) * dt / (MT.radius * 0.5)));
    for (let i = 0; i < steps; i++) {
      M.pos.x += M.vel.x * dt / steps; M.pos.z += M.vel.z * dt / steps;
      collideWalls(M, MT.radius, MT.height, MT.step);
      M.pos.x = clamp(M.pos.x, -lim, lim); M.pos.z = clamp(M.pos.z, -lim, lim);
    }

    // Vertical move, then work out which state it ends up in.
    const wasGrounded = M.grounded;
    M.pos.y += M.vel.y * dt;
    hitCeiling(M, MT.radius, MT.height);
    if (M.pos.y > MT.ceiling) { M.pos.y = MT.ceiling; M.vel.y = Math.min(M.vel.y, 0); }
    const g = groundBelow(M, MT.radius, MT.step);
    const wet = inLake(M.pos.x, M.pos.z);
    if (M.state !== 'swim' && wet && M.pos.y < floatY - 0.1 && M.vel.y <= 0 && g < floatY - 0.1) {
      M.state = 'swim'; M.vel.y *= 0.4; M.grounded = false;
    }
    if (M.state === 'swim') {
      if (!wet || g > floatY + 0.1) M.state = 'land';   // walked out up the beach
      else {
        if (M.pos.y < g) { M.pos.y = g; M.vel.y = Math.max(0, M.vel.y); }
        if (M.pos.y > floatY) { M.pos.y = floatY; M.vel.y = Math.min(0, M.vel.y); }
        M.grounded = false;
      }
    }
    if (M.state === 'fly') {
      if (M.pos.y <= g && M.vel.y <= 0) { M.state = 'land'; M.pos.y = g; M.vel.y = 0; M.grounded = true; }
      else M.grounded = false;
    } else if (M.state === 'land') {
      const snap = wasGrounded && M.vel.y <= 0 && M.pos.y - g <= MT.step + 0.05;
      if (M.vel.y <= 0 && (M.pos.y <= g || snap)) { M.pos.y = g; M.vel.y = 0; M.grounded = true; }
      else M.grounded = false;
    }
    M.visY = M.grounded ? damp(M.visY, M.pos.y, 12, dt) : M.pos.y;

    // Nose follows the climb or dive; it banks into turns in the air.
    const hs = Math.hypot(M.vel.x, M.vel.z);
    const tp = M.state === 'fly' ? -Math.atan2(M.vel.y, hs + 4) * 0.8 : M.state === 'swim' ? -Math.atan2(M.vel.y, hs + 3) * 0.6 : 0;
    M.pitch = damp(M.pitch, tp, 5, dt);
    M.roll = damp(M.roll, M.state === 'fly' ? clamp(-M.turn * 0.35, -0.7, 0.7) : 0, 4, dt);
  }

  /* Mount animation: walk (lateral sequence) blending into a rotary gallop, a jump pose,
     wingbeats in flight, and a paddle in the water. Wings fold onto the back whenever it is not flying. */
  const MA = { gait: 0, run: 0, fly: 0, swim: 0, air: 0, paddle: 0, phase: 0, flap: 0, flapAmp: 0, lowH: 0 };
  const WALK_OFF = { hindL: 0, frontL: 0.25, hindR: 0.5, frontR: 0.75 };
  const GALLOP_OFF = { hindL: 0, hindR: 0.1, frontL: 0.45, frontR: 0.55 };
  const PAWS = ['frontToe2TipL', 'frontToe2TipR', 'hindToe2TipL', 'hindToe2TipR'].map((n) => MN[n]);

  function poseMount(dt, t) {
    const hs = Math.hypot(M.vel.x, M.vel.z);
    const flying = M.state === 'fly', swimming = M.state === 'swim', onLand = M.state === 'land';
    MA.fly = damp(MA.fly, flying ? 1 : 0, 5, dt);
    MA.swim = damp(MA.swim, swimming ? 1 : 0, 5, dt);
    MA.air = damp(MA.air, onLand && !M.grounded ? 1 : 0, 8, dt);
    MA.gait = damp(MA.gait, onLand && M.grounded ? clamp(hs / 1.5, 0, 1) : 0, 8, dt);
    MA.run = damp(MA.run, clamp((hs - 6) / 5, 0, 1), 5, dt);
    MA.paddle = damp(MA.paddle, swimming ? 0.35 + 0.65 * clamp(hs / 4, 0, 1) : 0, 4, dt);
    MA.phase += dt * Math.PI * 2 * (swimming ? 0.9 : 0.6 + 0.12 * hs);
    const climbing = flying && (M.vel.y > 1 || hs < 5), gliding = flying && M.vel.y < -3;
    MA.flapAmp = damp(MA.flapAmp, flying ? (gliding ? 0.12 : climbing ? 0.95 : 0.6) : 0, 4, dt);
    MA.flap += dt * Math.PI * 2 * (climbing ? 2.4 : 1.7);
    const N = MN, ph = MA.phase, wLand = clamp(1 - MA.fly - MA.swim - MA.air, 0, 1);
    const breath = Math.sin(t * 1.3);
    for (const j of mountJoints) j.rotation.set(0, 0, 0);

    // Back: flexes with the gallop, sways at a walk and in the water, ripples with the wingbeat.
    for (let i = 1; i <= 5; i++) {
      N['spine' + i].rotation.set(
        0.07 * Math.sin(ph + i * 0.35) * MA.run * MA.gait + 0.03 * Math.sin(MA.flap - i * 0.4) * MA.flapAmp + 0.01 * breath,
        0.05 * Math.sin(ph) * MA.gait * (1 - MA.run) + 0.05 * Math.sin(ph - i * 0.5) * MA.swim,
        0);
    }
    const look = 0.35 * Math.sin(t * 0.37) * wLand * (1 - MA.gait);
    N.neck1.rotation.x = -0.35 * MA.swim + 0.25 * MA.fly - 0.1 * MA.run * MA.gait;
    N.neck2.rotation.y = look * 0.5;
    N.neck3.rotation.y = look * 0.5;
    N.head.rotation.x = 0.3 * MA.swim - 0.25 * MA.fly - M.pitch * 0.6;   // eyes stay on the horizon
    N.jaw.rotation.x = 0.12 * MA.run * MA.gait;
    for (let i = 1; i <= 8; i++) {
      N['tail' + i].rotation.set(
        lerp(0, i <= 4 ? -0.1 : 0.12, MA.fly) + 0.06 * Math.sin(t * 1.1 - i * 0.5) * wLand - (i < 3 ? 0.08 * MA.run * MA.gait : 0),
        0.12 * Math.sin(t * 1.4 - i * 0.6) * wLand + 0.25 * Math.sin(t * 3.2 - i * 0.8) * MA.swim * MA.paddle + 0.15 * M.roll * MA.fly,
        0);
    }

    for (const [S, s] of SIDES) {
      N['ear1' + S].rotation.set(-0.5 * MA.fly, 0, s * 0.15 * Math.pow(Math.max(0, Math.sin(t * 0.8 + s * 2)), 8));

      for (const end of ['front', 'hind']) {
        const key = end + S;
        const q = ph + Math.PI * 2 * lerp(WALK_OFF[key], GALLOP_OFF[key], MA.run);
        const A = (0.32 + 0.3 * MA.run) * MA.gait, sq = Math.sin(q);
        const lift = Math.max(0, Math.cos(q)) * MA.gait * (0.7 + 0.5 * MA.run);
        const pq = ph + (s > 0 ? 0 : Math.PI) + (end === 'hind' ? Math.PI : 0), pd = MA.paddle;
        if (end === 'front') {
          N['shoulder' + S].rotation.x = -A * sq - 0.6 * MA.air + 1.0 * MA.fly + (-0.5 - 0.6 * Math.sin(pq)) * pd;
          N['elbow' + S].rotation.x = -0.15 * lift + 0.2 * MA.air - 0.9 * MA.fly;
          N['wrist' + S].rotation.x = 1.2 * lift + 0.4 * MA.air + 0.8 * MA.fly + 0.8 * Math.max(0, Math.cos(pq)) * pd;
          N['frontPaw' + S].rotation.x = -0.3 * lift + 0.3 * MA.fly;
        } else {
          N['hip' + S].rotation.x = -A * sq - 0.2 * lift + 0.5 * MA.air + 1.0 * MA.fly + (0.3 - 0.5 * Math.sin(pq)) * pd;
          N['knee' + S].rotation.x = 0.6 * lift + 0.6 * MA.air - 0.3 * MA.fly + 0.4 * Math.max(0, Math.cos(pq)) * pd;
          N['hock' + S].rotation.x = -0.9 * lift - 0.6 * MA.air + 0.4 * MA.fly;
          N['hindPaw' + S].rotation.x = 0.4 * lift + 0.5 * MA.fly;
        }
        for (let i = 1; i <= 4; i++) {
          N[end + 'Toe' + i + 'a' + S].rotation.x = 0.4 * lift + 0.5 * (MA.fly + MA.swim);
          N[end + 'Toe' + i + 'b' + S].rotation.x = 0.3 * lift + 0.4 * MA.fly;
        }
      }

      // Wings: spread and beating in flight, half open in a jump, folded along the back otherwise.
      const fold = 1 - clamp(MA.fly + 0.6 * MA.air, 0, 1);
      const amp = MA.flapAmp, beat = Math.sin(MA.flap), bend = 0.5 + 0.5 * Math.cos(MA.flap);
      N['wingBase' + S].rotation.z = s * lerp(0, -0.35, fold);
      N['wingShoulder' + S].rotation.set(0, s * lerp(amp * 0.15 * Math.cos(MA.flap), 1.3, fold), s * lerp(0.1 + amp * beat, -0.25, fold));
      N['wingElbow' + S].rotation.y = -s * lerp(0.35 * amp * bend, 2.6, fold);
      N['wingWrist' + S].rotation.y = s * lerp(0.4 * amp * bend, 2.5, fold);
      for (let i = 1; i <= 3; i++) N['wingF' + i + 'b' + S].rotation.y = s * lerp(0.1 * amp * bend, 0.3, fold);
    }

    // Place the body. Standing, the lowest paw is planted; flying, the body bobs against the wingbeat.
    mountRoot.position.set(M.pos.x, M.visY + PIVOT, M.pos.z);
    mountRoot.rotation.set(M.pitch, M.yaw, M.roll);
    mountBody.position.y = -PIVOT;
    if (onLand && M.grounded) {
      mountRoot.updateMatrixWorld(true);
      let low = Infinity;
      for (const p of PAWS) low = Math.min(low, p.matrixWorld.elements[13]);
      MA.lowH = damp(MA.lowH, M.visY + 0.04 - low, 25, dt);
    } else {
      MA.lowH = damp(MA.lowH, flying ? -0.15 * Math.sin(MA.flap) * MA.flapAmp : 0, 10, dt);
    }
    mountBody.position.y = -PIVOT + MA.lowH;

    mountRoot.updateMatrixWorld(true);
    const arr = membrane.geometry.attributes.position.array;
    let k = 0;
    for (const tri of membraneTris) for (const n of tri) {
      const e = MN[n].matrixWorld.elements;
      arr[k++] = e[12]; arr[k++] = e[13]; arr[k++] = e[14];
    }
    membrane.geometry.attributes.position.needsUpdate = true;
    membrane.geometry.computeVertexNormals();
  }

  /* ---------------------------------------------------------------- GOALS
     Rings to pass through (in the sky for the mount, in the water for swimming) and flags on high tops.
     Either skeleton can collect them. */
  const RINGS = [], FLAGS = [];
  const GOAL = 0xffb020, GOT = 0x45c46a;
  function addRing(x, y, z, r, toward) {
    const mesh = new T.Mesh(new T.TorusGeometry(r, Math.max(0.09, r * 0.07), 8, 40),
      new T.MeshStandardMaterial({ color: GOAL, emissive: 0x5a3a00, roughness: 0.4, transparent: true, opacity: 1 }));
    mesh.position.set(x, y, z);
    if (toward) mesh.rotation.y = Math.atan2(toward[0] - x, toward[2] - z);   // the hole faces the next ring
    scene.add(mesh);
    RINGS.push({ mesh, r, got: false });
  }
  function addFlag(x, y, z) {
    const g = new T.Group();
    const m = new T.MeshStandardMaterial({ color: GOAL, emissive: 0x5a3a00, roughness: 0.5 });
    const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.6, 6), new T.MeshStandardMaterial({ color: 0x2b3138 }));
    pole.position.y = 0.8;
    const cloth = new T.Mesh(new T.BoxGeometry(0.6, 0.38, 0.03), m);
    cloth.position.set(0.3, 1.38, 0);
    pole.castShadow = cloth.castShadow = true;
    g.add(pole, cloth); g.position.set(x, y, z);
    scene.add(g);
    FLAGS.push({ g, cloth, got: false });
  }
  (function placeGoals() {
    // Sky rings, in route order, each facing the next.
    const sky = [[0, 12, -2], [22, 14, -16], [34, 20, -30], [8, 18, -34], [-20, 22, -27], [-34, 16, -6],
                 [-30, 24, 20], [-10, 30, 32], [16, 26, 26], [30, 10, 22]];
    sky.forEach((q, i) => addRing(q[0], q[1], q[2], 3, sky[(i + 1) % sky.length]));
    // Swim rings: on the surface, in the channel tunnel, and under the lake arch.
    addRing(-35, -1.0, 12, 1.4, [-35, -1, 22]);
    addRing(-35, -3.3, 22, 1.2, [-35, -1, 32]);
    addRing(-35, -1.0, 32, 1.4, [-35, -1, 40]);
    addRing(34, -0.8, 20, 1.6, [30, -5, 31]);
    addRing(30, -5.0, 31, 1.8, [30, -5, 40]);
    // Flags on the high places.
    addFlag(-34, 4, -34.8); addFlag(-27, 7, -34.8); addFlag(-20, 11, -34.8);   // climbing towers
    addFlag(-2.5, 5.8, -35); addFlag(19.5, 5, 25.4);                          // jump course tower, diving tower
    addFlag(35.5, 10, -10); addFlag(26, 3, 9);                                // mount steps, end of the gallop run
    addFlag(12, 10, 33); addFlag(-20, 16, 28); addFlag(-4, 23, 22);           // the two towers, the sky ledge
  })();

  const centre = new T.Vector3();
  let toastTimer = 0;
  function toast(text) {
    const el = $('toast');
    el.textContent = text; el.hidden = false; toastTimer = 1.8;
  }
  function updateGoals(dt, t) {
    if (riding) centre.copy(mountRoot.position); else centre.set(P.pos.x, P.visY + 1.0, P.pos.z);
    const slack = riding ? 1.4 : 0.5;
    for (const r of RINGS) {
      if (r.got) continue;
      if (centre.distanceTo(r.mesh.position) < r.r + slack) {
        r.got = true;
        r.mesh.material.color.setHex(GOT); r.mesh.material.emissive.setHex(0x0f3a1c); r.mesh.material.opacity = 0.35;
        toast('Ring ' + RINGS.filter((q) => q.got).length + ' of ' + RINGS.length);
      }
    }
    for (const f of FLAGS) {
      f.cloth.rotation.y = 0.25 * Math.sin(t * 3 + f.g.position.x);
      if (f.got) continue;
      const fx = f.g.position.x - centre.x, fz = f.g.position.z - centre.z, fy = f.g.position.y + 0.8 - centre.y;
      if (Math.hypot(fx, fz) < (riding ? 2.6 : 1.4) && Math.abs(fy) < (riding ? 2.5 : 1.6)) {
        f.got = true;
        f.cloth.material.color.setHex(GOT); f.cloth.material.emissive.setHex(0x0f3a1c);
        toast('Flag ' + FLAGS.filter((q) => q.got).length + ' of ' + FLAGS.length);
      }
    }
    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) $('toast').hidden = true; }
  }

  // Prompts, touch buttons and hints follow what you are doing.
  const KEYS = { kbm: { jump: 'Space', down: 'C', ride: 'E' }, pad: { jump: 'A', down: 'B', ride: 'X' }, touch: { jump: 'JUMP', down: 'CROUCH', ride: 'RIDE' } };
  let uiKey = '';
  function updateRideUI() {
    const st = riding ? 'riding' : nearMount() ? 'near' : '';
    const ctx = riding ? '' : P.climb ? 'climb' : P.swim ? 'swim' : st;
    if (st + ctx + device === uiKey) return;
    uiKey = st + ctx + device;
    renderHints();
    const k = KEYS[device], key = (x) => '<span class="key">' + x + '</span>';
    const prompt = $('prompt');
    const text = {
      near: device === 'touch' ? '' : key(k.ride) + ' Ride the ocelot',
      climb: 'Move to climb · ' + key(k.jump) + ' jump off · ' + key(k.down) + ' let go',
      swim: 'Hold ' + key(k.down) + ' to dive · ' + key(k.jump) + ' swim up or jump out · swim into the edge to climb out'
    }[ctx] || '';
    prompt.hidden = !text;
    prompt.innerHTML = text;
    $('bRide').hidden = !st;
    $('bRide').textContent = riding ? 'GET OFF' : 'RIDE';
    $('bJump').textContent = riding ? 'UP' : 'JUMP';
    $('bCrouch').textContent = riding ? 'DOWN' : 'CROUCH';
  }

  /* ---------------------------------------------------------------- CAMERA */
  const ray = new T.Raycaster();
  const camDir = new T.Vector3();
  const fogAir = scene.fog, fogWater = new T.Fog(0x235f78, 0.5, 22);
  const skyColor = scene.background.clone(), waterColor = new T.Color(0x235f78);
  function updateCamera(dt) {
    cam.idle = (input.dYaw || input.dPitch || input.lookX || input.lookY) ? 0 : cam.idle + dt;
    // In flight or swimming, swing round behind the mount when you are not steering the camera yourself.
    if (riding && M.state !== 'land' && Math.hypot(M.vel.x, M.vel.z) > 4 && cam.idle > 0.8) {
      const d = Math.atan2(Math.sin(M.yaw + Math.PI - cam.yaw), Math.cos(M.yaw + Math.PI - cam.yaw));
      cam.yaw += d * (1 - Math.exp(-1.6 * dt));
      cam.pitch = damp(cam.pitch, 0.22 - M.pitch * 0.5, 1, dt);
    }
    cam.yaw += input.dYaw - input.lookX * TUNE.padLook * dt;
    cam.pitch = clamp(cam.pitch + input.dPitch + input.lookY * TUNE.padLook * 0.7 * dt, -0.45, 1.4);
    input.dYaw = input.dPitch = 0;
    cam.dist = clamp(cam.dist + input.zoom * 0.6, 2, 20); input.zoom = 0;

    const ty = riding ? M.visY + 3.0 : P.visY + lerp(1.3, 0.95, anim.crouch);
    const follow = riding ? 20 : 14;
    cam.target.set(damp(cam.target.x, P.pos.x, follow, dt), damp(cam.target.y, ty, 10, dt), damp(cam.target.z, P.pos.z, follow, dt));
    const cp = Math.cos(cam.pitch);
    camDir.set(Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp);

    // Pull the camera in when level geometry is in the way.
    let d = cam.dist;
    ray.set(cam.target, camDir); ray.far = cam.dist + 0.3;
    const hit = ray.intersectObjects(levelMeshes, false)[0];
    if (hit) d = Math.max(0.5, hit.distance - 0.3);
    camera.position.copy(cam.target).addScaledVector(camDir, d);
    camera.lookAt(cam.target);

    sun.position.set(P.pos.x + 9, P.visY + 16, P.pos.z - 7);
    sun.target.position.set(P.pos.x, P.visY, P.pos.z);

    const under = camera.position.y < WATER_Y && inLake(camera.position.x, camera.position.z);
    scene.fog = under ? fogWater : fogAir;
    scene.background = under ? waterColor : skyColor;
  }

  /* ---------------------------------------------------------------- LOOP */
  const statsEl = $('stats');
  let last = performance.now(), statTimer = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    readInput();
    if (input.joints) {
      showLabels = !showLabels;
      labelBox.hidden = !showLabels;
      $('bJoints').classList.toggle('on', showLabels);
    }
    if (input.reset) { if (riding) getOff(); resetMount(); }
    if (input.ride) { if (riding) getOff(); else if (nearMount()) mountUp(); }
    if (!riding) updatePlayer(dt);
    updateMount(dt);
    if (riding) { P.pos.copy(M.pos); P.vel.copy(M.vel); P.visY = M.visY; P.yaw = M.yaw; }
    pose(dt, now / 1000);
    poseMount(dt, now / 1000);
    updateRideUI();
    updateGoals(dt, now / 1000);
    updateCamera(dt);
    renderer.render(scene, camera);
    if (showLabels) updateLabels();
    statTimer -= dt;
    if (statTimer <= 0) {
      statTimer = 0.15;
      const sp = Math.hypot(P.vel.x, P.vel.z);
      let state;
      if (riding) {
        state = 'riding · ' + (M.state === 'fly' ? 'flying · ' + Math.max(0, M.pos.y - groundBelow(M, 0.1, 0.1)).toFixed(0) + ' m up'
          : M.state === 'swim' ? (M.pos.y < WATER_Y - MT.floatDepth - 0.5 ? 'diving' : 'swimming')
          : !M.grounded ? 'leaping' : sp > 8 ? 'gallop' : sp > 0.5 ? 'walk' : 'standing');
      } else {
        state = P.climb ? 'climbing' : P.mantle ? 'pulling up' : P.swim ? (P.pos.y < WATER_Y - SWIM_FLOAT - 0.4 ? 'diving' : 'swimming') : !P.grounded ? 'air' : P.crouch ? 'crouch' : sp > 5 ? 'sprint' : sp > 0.3 ? 'jog' : 'idle';
      }
      statsEl.textContent = JOINT_COUNT + ' + ' + MOUNT_JOINTS + ' joints · ' + state + ' · ' + sp.toFixed(1) + ' m/s';
      $('goals').textContent = 'Rings ' + RINGS.filter((q) => q.got).length + ' / ' + RINGS.length +
        ' · Flags ' + FLAGS.filter((q) => q.got).length + ' / ' + FLAGS.length;
    }
    requestAnimationFrame(frame);
  }
  spawn();
  window.greybox = { player: P, mount: M, mountAnim: MA, camera: cam, nodes, mountNodes: MN, tune: TUNE, solids, lake: LAKE, rings: RINGS, flags: FLAGS,
                     get riding() { return riding; } };   // for poking at from the console
  requestAnimationFrame(frame);
})();
