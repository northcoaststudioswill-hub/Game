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

  /* ---------------------------------------------------------------- KIT CONFIG
     Greybox is a kit for new games. A game picks what it uses in greybox.config.js (window.GREYBOX_CONFIG), loaded
     before greybox.js; anything left out is on. See templates/new-game for a minimal setup.
       title:   the name in the corner and the tab
       modules: yard, city, cityLife, security, mount, dog, critters, props, physicsToys, goals,
                shapeshift, shifts, powers, shibaTail, items, stretch  (true / false)
       forms:   which beast forms the hero can take, e.g. ['shiba', 'eagle'] (default: all six)
       tune:    starting values for anything in TUNE below
     Modules that are off are never built (yard, city, city life, security, props, goals) or are hidden, parked well
     below the world and never updated (mount, dog, creatures, physics toys), so nothing that refers to them breaks. */
  // Booted as an import (index.html?boot=import, see IMPORT): a clean new game, every module off, the world arrives by message.
  const BOOT = (() => { try { return new URLSearchParams(location.search).get('boot'); } catch (err) { return null; } })();
  const CFG = BOOT === 'import'
    ? { title: 'Imported world', forms: [], hero: (window.GREYBOX_CONFIG || {}).hero, noShowcaseCrew: true, noShowcaseMission: true, noShowcaseGym: true,
        modules: Object.fromEntries(['yard', 'city', 'cityLife', 'security', 'mount', 'dog', 'critters', 'props', 'physicsToys', 'goals', 'shapeshift', 'shifts', 'powers', 'shibaTail', 'items', 'stretch'].map((k) => [k, false])) }
    : window.GREYBOX_CONFIG || {};
  const MOD = Object.assign({ yard: true, city: true, cityLife: true, security: true, mount: true, dog: true, critters: true, props: true,
    physicsToys: true, goals: true, shapeshift: true, shifts: true, powers: true, shibaTail: true, items: true, stretch: true }, CFG.modules || {});
  MOD.cityLife = MOD.cityLife && MOD.city;           // traffic and people need the city
  MOD.security = MOD.security && MOD.cityLife;       // the Techs walk the city's sidewalks
  const PARKED = -500;                               // where switched-off things wait, out of everyone's way

  /* The hero (config `hero`): a body type, then optional overrides.
       body:      'woman' (1.68 m) | 'man' (1.80 m) | 'child' (1.20 m) | 'elder' (1.65 m, a slight stoop)
       height:    metres;  build: 0 slim .. 1 heavy (joint size and shoulder / hip width)
       colors:    { spine, left, right, bone, skull } joint and bone colours
       movement:  'nimble' | 'normal' | 'heavy' (speeds and jump; each body has its own default)
       abilities: { shifts: [...], forms: [...], powers: [...] } what she starts with (default: everything the modules
                  allow); a game unlocks more with kit.unlock('form', 'eagle'), kit.unlock('power', 'vine') ...
     Every body keeps the same leg chain, so all the animation lines up; proportions come from the torso, head,
     arms and widths, then the whole rig is scaled to the height. */
  const BODIES = {
    woman: { height: 1.68, build: 0.45, shoulder: 0.148, clavX: 0.033, pelvisSide: 0.072, hipX: 0.05, thighIn: 0.012, jointK: 1, headK: 1, spineK: 1, armK: 1, lumbar: 1, stoop: 0, movement: 'normal' },
    man: { height: 1.8, build: 0.55, shoulder: 0.172, clavX: 0.036, pelvisSide: 0.058, hipX: 0.046, thighIn: 0.004, jointK: 1.12, headK: 1, spineK: 1.04, armK: 1.04, lumbar: 0.5, stoop: 0, movement: 'normal' },
    child: { height: 1.2, build: 0.4, shoulder: 0.13, clavX: 0.03, pelvisSide: 0.062, hipX: 0.045, thighIn: 0.006, jointK: 0.95, headK: 1.38, spineK: 1.16, armK: 0.9, lumbar: 1.2, stoop: 0, movement: 'nimble' },
    elder: { height: 1.65, build: 0.55, shoulder: 0.152, clavX: 0.034, pelvisSide: 0.066, hipX: 0.048, thighIn: 0.008, jointK: 1.05, headK: 1, spineK: 0.98, armK: 1, lumbar: 0.3, stoop: 1, movement: 'heavy' }
  };
  const HERO_CFG = CFG.hero || {};
  const HERO = Object.assign({}, BODIES[HERO_CFG.body] || BODIES.woman, HERO_CFG, { body: BODIES[HERO_CFG.body] ? HERO_CFG.body : 'woman' });
  HERO.colors = Object.assign({ spine: 0xffb020, left: 0x3d95ff, right: 0xff5a52, bone: 0xf2f3f5, skull: 0xf2f3f5 }, HERO_CFG.colors || {});
  const HERO_K = HERO.height / 1.68;                 // size against the original hero (reach, the zipline hang ...)
  const HERO_W = 0.92 + 0.16 * HERO.build;           // build: shoulder and hip width
  const HERO_R = HERO.jointK * (0.9 + 0.2 * HERO.build);   // build: joint and bone thickness
  // What she can do right now: 'shift:legs', 'form:eagle', 'power:vine' ... (see abilities above)
  const ABIL = new Set();
  (function () {
    const a = HERO_CFG.abilities || {};
    const all = { shift: ['legs', 'wings', 'grip', 'tail'], form: ['shiba', 'spider', 'rat', 'snake', 'eagle', 'ocelot'], power: ['snare', 'vine', 'launch', 'wall', 'beast', 'stretch'] };
    for (const [kind, names] of Object.entries(all)) for (const n of (a[kind + 's'] || names)) ABIL.add(kind + ':' + n);
  })();
  const can = (kind, name) => ABIL.has(kind + ':' + name);
  // Events a game can listen to (kit.on): knock, pickup, transform, goal, checkpoint, save, load, mission ...
  const EVT = { fns: {}, on(name, f) { (this.fns[name] = this.fns[name] || []).push(f); return f; },
    emit(name, ...a) { for (const f of this.fns[name] || []) { try { f(...a); } catch (err) { console.error(err); } } } };
  const RESPAWN = { at: null, yaw: 0 };   // the last checkpoint (SAVE)

  /* ---------------------------------------------------------------- TUNING */
  const TUNE = {
    walk: 1.6, jog: 4.0, sprint: 6.5, sprintMax: 7.6, crouchSpeed: 1.6,   // m/s; a sprint builds to sprintMax
    bonk: 3.0, knockdown: 5.6,                  // running into a wall faster than this staggers you / knocks you flat
    breath: 20,                                 // seconds of air on a dive
    jumpV: 6.2, gravity: 18,                    // jump apex is about 1.07 m
    radius: 0.3, step: 0.32,                    // body radius, tallest ledge walked up without jumping
    standH: 1.68, crouchH: 1.2,
    camDist: 4.6, padLook: 2.8, mouseLook: 0.0045, touchLook: 0.006,
    deadzone: 0.16,
    climbUp: 1.7, climbSide: 1.4,                // climbing speeds on green walls, m/s
    reach: 2.25, vault: 1.3,                      // highest ledge you can grab from a jump / pull onto from standing
    // The rest can also be changed live in the Tune panel (saved on this device).
    catJump: 0.4, glideSink: 2.2, glideSpeed: 10, hangPump: 2.4, tripChance: 0.3, shoveSpeed: 0.8,
    reaction: 0.35, carSpeed: 8.5, cars: 10, peds: 20, pedKnock: 4.5
  };
  // Size and movement style from the hero settings, then the game's own starting values.
  {
    const mv = { nimble: { speed: 1.1, jump: 1.08 }, normal: { speed: 1, jump: 1 }, heavy: { speed: 0.84, jump: 0.86 } }[HERO.movement] || { speed: 1, jump: 1 };
    for (const k of ['walk', 'jog', 'sprint', 'sprintMax', 'crouchSpeed']) TUNE[k] *= mv.speed * (0.8 + 0.2 * HERO_K);
    TUNE.jumpV *= mv.jump * Math.sqrt(HERO_K);
    TUNE.standH = HERO.height; TUNE.crouchH = HERO.height * 0.715;
    TUNE.radius = 0.3 * (0.75 + 0.25 * HERO_K) * HERO_W;
    TUNE.reach *= HERO_K; TUNE.vault *= HERO_K; TUNE.step *= 0.7 + 0.3 * HERO_K; TUNE.camDist *= 0.8 + 0.2 * HERO_K;
  }
  Object.assign(TUNE, CFG.tune || {});

  /* ---------------------------------------------------------------- RENDERER */
  const canvas = $('view');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const SKY = 0xaab1b8;
  const scene = new T.Scene();
  scene.background = new T.Color(SKY);
  scene.fog = new T.Fog(SKY, 40, 150);   // far enough to see the city skyline
  const camera = new T.PerspectiveCamera(55, 1, 0.1, 320);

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

  /* ---------------------------------------------------------------- CITY
     A greybox modern city east of the training yard (x 40 to 140). Same rules as the yard: grey blocks, one grid
     tile = 1 m, green = climbable. Every piece is built inside piece(kind, name, ...), which puts its meshes in one
     group named "kind:name" and lists it in CITY.pieces, so each block can later be swapped for real art without
     touching its collision (the solids stay where they are).
       Streets: an avenue at x 40-49, Middle Street at x 81-89, East Street at x 121-129, Cross Street at z -6 to 2.
       Blocks: Downtown (north-west), Back alley and parking (south-west), Park (north-east),
               Construction site (south-east), Skyline row (the east edge). */
  const CITY = { pieces: [], districts: [] };
  const PAVE = 0xb0b5bb, ASPHALT_PAINT = 0xe6e2d3, PARK = 0xa7ad9b, DIRT = 0x9e978a, CANOPY = 0xb4baa8;
  const CAR_COLS = [0x8a96a3, 0xa39a8a, 0x7d8790, 0xb0a79a, 0x96a39a];
  const TL_MAT = { ns: new T.MeshBasicMaterial({ color: 0x3ccf6a }), ew: new T.MeshBasicMaterial({ color: 0xe24b3b }) };   // lamps for each direction (CITY LIFE runs them)
  const PIECE_SURF = { 'fire escape': 'metal', car: 'metal', truck: 'metal', containers: 'metal', crane: 'metal', 'traffic light': 'metal', 'street lamp': 'metal',
    'bus stop': 'metal', hydrant: 'metal', fence: 'metal', materials: 'metal', bench: 'wood', plank: 'wood', bandstand: 'wood', playground: 'wood', tree: 'wood' };
  COLOR_SURF[PARK] = 'grass'; COLOR_SURF[DIRT] = 'gravel';
  function piece(kind, name, fn) {
    const before = levelMeshes.length;
    BUILD_SURF = PIECE_SURF[kind] || null;
    try { fn(); } finally { BUILD_SURF = null; }
    const g = new T.Group();
    g.name = kind + ':' + name; g.userData = { kind, name };
    scene.add(g);
    for (const m of levelMeshes.slice(before)) g.attach(m);
    CITY.pieces.push(g);
    return g;
  }
  // Paint and other flat or see-through details: a mesh with no collider.
  function deco(x, y, z, w, h, d, color) {
    const m = addMesh(new T.BoxGeometry(w, h, d), color);
    m.position.set(x, y + h / 2, z); m.castShadow = false;
    return m;
  }
  // Many identical paint marks in one draw call: [[x, z, w, d], ...] at road level.
  function paint(name, marks, color) {
    piece('paint', name, () => {
      const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color, roughness: 0.9 }), marks.length);
      const M4 = new T.Matrix4(), q = new T.Quaternion();
      marks.forEach(([x, z, w, d], i) => im.setMatrixAt(i, M4.compose(new T.Vector3(x, 0.006, z), q, new T.Vector3(w, 0.012, d))));
      im.receiveShadow = true;
      scene.add(im); levelMeshes.push(im);
    });
  }
  // A building on its block (base at pavement height). o.color, o.parapet, o.pipes: faces with a green climbing
  // pipe ('n', 's', 'e', 'w' with an offset along the face), o.balconies: faces with a balcony every floor.
  function building(name, x0, z0, x1, z1, h, o) {
    o = o || {};
    return piece('building', name, () => {
      const y = 0.15, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, top = y + h, t = 0.3, ph = o.parapet === undefined ? 0.5 : o.parapet;
      box(cx, y, cz, w, h, d, o.color || GREY);
      if (ph > 0) {   // a low wall round the roof
        box(cx, top, z0 + t / 2, w, ph, t, DARK); box(cx, top, z1 - t / 2, w, ph, t, DARK);
        box(x0 + t / 2, top, cz, t, ph, d - 2 * t, DARK); box(x1 - t / 2, top, cz, t, ph, d - 2 * t, DARK);
      }
      for (const [f, at] of o.pipes || []) {   // drainpipes you can climb all the way to the roof
        const hh = top + ph - y;
        if (f === 's') box(x0 + at, y, z0 - 0.09, 0.9, hh, 0.18, CLIMB, true);
        if (f === 'n') box(x0 + at, y, z1 + 0.09, 0.9, hh, 0.18, CLIMB, true);
        if (f === 'w') box(x0 - 0.09, y, z0 + at, 0.18, hh, 0.9, CLIMB, true);
        if (f === 'e') box(x1 + 0.09, y, z0 + at, 0.18, hh, 0.9, CLIMB, true);
      }
      for (const f of o.balconies || []) {   // a balcony slab every floor, to land on and rest
        for (let fy = y + 3.5; fy < top - 1.5; fy += 3.5) {
          if (f === 's') box(cx, fy, z0 - 0.45, Math.min(4, w - 2), 0.2, 0.9, LIGHT);
          if (f === 'n') box(cx, fy, z1 + 0.45, Math.min(4, w - 2), 0.2, 0.9, LIGHT);
          if (f === 'w') box(x0 - 0.45, fy, cz, 0.9, 0.2, Math.min(4, d - 2), LIGHT);
          if (f === 'e') box(x1 + 0.45, fy, cz, 0.9, 0.2, Math.min(4, d - 2), LIGHT);
        }
      }
      for (const [rx, rz, kind] of o.roof || []) roofProp(x0 + rx, top, z0 + rz, kind);
      if (o.door) {   // a dark doorway on the street side (paint only: the buildings are solid)
        const [f, at] = o.door;
        if (f === 's') deco(x0 + at, y, z0 - 0.03, 1.6, 2.4, 0.06, 0x5d636a);
        if (f === 'n') deco(x0 + at, y, z1 + 0.03, 1.6, 2.4, 0.06, 0x5d636a);
        if (f === 'w') deco(x0 - 0.03, y, z0 + at, 0.06, 2.4, 1.6, 0x5d636a);
        if (f === 'e') deco(x1 + 0.03, y, z0 + at, 0.06, 2.4, 1.6, 0x5d636a);
      }
    });
  }
  function roofProp(x, y, z, kind) {
    if (kind === 'ac') box(x, y, z, 2, 1.2, 1.4, LIGHT);                       // air-conditioning unit
    if (kind === 'vent') box(x, y, z, 0.8, 0.9, 0.8, DARK);
    if (kind === 'access') { box(x, y, z, 2.6, 2.6, 2.6, GREY); deco(x, y, z + 1.33, 1, 2.1, 0.06, 0x5d636a); }   // stair hut
    if (kind === 'antenna') { box(x, y, z, 0.25, 7, 0.25, DARK); deco(x, y + 5, z, 1.6, 0.08, 0.08, DARK); }
    if (kind === 'tank') {   // water tower on legs: climb the legs or jump to the tank
      for (const [lx, lz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) box(x + lx, y, z + lz, 0.2, 2.4, 0.2, DARK);
      box(x, y + 2.4, z, 2.6, 2.8, 2.6, WARM);
      box(x, y + 5.2, z, 1.6, 0.6, 1.6, WARM);
    }
    if (kind === 'helipad') deco(x, y + 0.01, z, 6, 0.02, 6, ASPHALT_PAINT);
  }
  // A fire escape: switchback stairs up a wall, landings at each end. face = which wall it hangs on.
  function fireEscape(name, x, z, face, floors) {
    piece('fire escape', name, () => {
      const run = 4, lw = 1.2, lane = 1.1, rise = 3, y = 0.15;
      for (let i = 0; i < floors; i++) {
        const yb = y + i * rise, up = i % 2 === 0;   // even flights climb one way on the outer lane, odd ones back on the inner lane
        if (face === 's' || face === 'n') {   // runs along x
          const out = face === 's' ? -1 : 1, zl = z + out * (up ? lane * 1.5 : lane * 0.5);
          ramp(x + lw + run / 2, yb, zl, lane, rise, run, up ? '+x' : '-x', LIGHT);
          const lx = up ? x + lw + run + lw / 2 : x + lw / 2;
          box(lx, yb + rise - 0.2, z + out * lane, lw, 0.2, lane * 2, CLIMB, true);
        } else {   // runs along z
          const out = face === 'w' ? -1 : 1, xl = x + out * (up ? lane * 1.5 : lane * 0.5);
          ramp(xl, yb, z + lw + run / 2, lane, rise, run, up ? '+z' : '-z', LIGHT);
          const lz = up ? z + lw + run + lw / 2 : z + lw / 2;
          box(x + out * lane, yb + rise - 0.2, lz, lane * 2, 0.2, lw, CLIMB, true);
        }
      }
    });
  }
  function car(name, x, z, alongX, color, big) {
    piece(big ? 'truck' : 'car', name, () => {
      const L = big ? 7 : 4.3, W = big ? 2.4 : 1.8, w = alongX ? L : W, d = alongX ? W : L;
      box(x, 0.28, z, w, big ? 1.3 : 0.8, d, color);   // body (rats and snakes fit underneath)
      if (big) box(x + (alongX ? L * 0.14 : 0), 1.58, z + (alongX ? 0 : L * 0.14), alongX ? L * 0.7 : W, 2, alongX ? W : L * 0.7, LIGHT);   // box body
      else box(x, 1.08, z, alongX ? 2.2 : 1.6, 0.62, alongX ? 1.6 : 2.2, color);   // cabin
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        const px = alongX ? a * L * 0.32 : b * W * 0.45, pz = alongX ? b * W * 0.45 : a * L * 0.32;
        deco(x + px, 0, z + pz, alongX ? 0.62 : 0.24, 0.6, alongX ? 0.24 : 0.62, 0x4a5057);
      }
    });
  }

  function lamp(x, z) {
    piece('street lamp', 'lamp ' + x + ',' + z, () => {
      box(x, 0.15, z, 0.16, 5.5, 0.16, DARK);
      deco(x, 5.55, z, 1.2, 0.12, 0.3, DARK);
    });
  }
  function trafficLight(x, z, armX, armZ) {
    piece('traffic light', 'light ' + x + ',' + z, () => {
      box(x, 0.15, z, 0.2, 4.6, 0.2, DARK);
      deco(x + armX * 1.5, 4.5, z + armZ * 1.5, Math.abs(armX) * 3 + 0.12, 0.12, Math.abs(armZ) * 3 + 0.12, DARK);
      deco(x + armX * 2.8, 3.5, z + armZ * 2.8, 0.35, 1, 0.35, 0x5d636a);
      const lampM = new T.Mesh(new T.BoxGeometry(0.4, 0.3, 0.4), armX ? TL_MAT.ns : TL_MAT.ew);   // the arm reaches over the street it controls
      lampM.position.set(x + armX * 2.8, 3.4, z + armZ * 2.8); scene.add(lampM); levelMeshes.push(lampM);
    });
  }
  function tree(x, z, y) {
    y = y || 0.15;
    piece('tree', 'tree ' + x + ',' + z, () => {
      box(x, y, z, 0.45, 3.2, 0.45, WARM);
      box(x, y + 3.2, z, 3.2, 2.4, 3.2, CANOPY);
    });
  }
  function bench(x, z, alongX) {
    piece('bench', 'bench ' + x + ',' + z, () => box(x, 0.15, z, alongX ? 1.8 : 0.5, 0.45, alongX ? 0.5 : 1.8, WARM));
  }

  (function buildCity() {
    if (!MOD.city) return;
    // Pavement and ground for each block (roads are the bare floor between them).
    piece('ground', 'Downtown pavement', () => box(65, 0, 21, 32, 0.15, 38, PAVE));
    piece('ground', 'Back alley pavement', () => box(65, 0, -23, 32, 0.15, 34, PAVE));
    piece('ground', 'Park lawn', () => box(105, 0, 21, 32, 0.15, 38, PARK));
    piece('ground', 'Construction site dirt', () => box(105, 0, -23, 32, 0.15, 34, DIRT));
    piece('ground', 'Skyline pavement', () => box(134.5, 0, 0, 11, 0.15, 80, PAVE));

    // Road paint: centre dashes, crosswalks, parking bays.
    const dashes = [], zebra = [];
    for (const cx of [44.5, 85, 125]) for (let z = -38; z < 38; z += 4) if (z < -8 || z > 3) dashes.push([cx, z, 0.15, 2]);
    for (let x = 42; x < 138; x += 4) if (!(x > 39 && x < 50) && !(x > 80 && x < 90) && !(x > 120 && x < 130)) dashes.push([x, -2, 2, 0.15]);
    for (const [cx, x0, x1] of [[44.5, 40, 49], [85, 81, 89], [125, 121, 129]]) {
      for (let x = x0 + 0.6; x < x1 - 0.3; x += 1) { zebra.push([x, 3.4, 0.5, 2.4]); zebra.push([x, -7.4, 0.5, 2.4]); }
      for (let z = -5.4; z < 2; z += 1) { if (x0 > 40) zebra.push([x0 - 1.4, z, 2.4, 0.5]); zebra.push([x1 + 1.4, z, 2.4, 0.5]); }
    }
    for (let x = 52; x <= 78; x += 3) { dashes.push([x, -10, 0.12, 4]); dashes.push([x, -18.5, 0.12, 4]); }   // parking bays
    paint('road lines', dashes, ASPHALT_PAINT);
    paint('crosswalks', zebra, ASPHALT_PAINT);

    // Street furniture.
    for (const [x, z, ax, az] of [[49.6, 2.6, -1, 0], [40.6, -6.6, 1, 0], [80.4, 2.6, 1, 0], [89.6, -6.6, -1, 0], [120.4, 2.6, 1, 0], [129.6, -6.6, -1, 0], [89.6, 2.6, 0, -1], [120.4, -6.6, 0, 1]]) trafficLight(x, z, ax, az);
    for (let z = 8; z < 40; z += 13) { lamp(49.6, z); lamp(80.4, z); lamp(89.6, z); lamp(120.4, z); lamp(129.6, z); }
    for (let z = -12; z > -40; z -= 13) { lamp(49.6, z); lamp(80.4, z); lamp(89.6, z); lamp(120.4, z); lamp(129.6, z); }
    for (let x = 56; x < 136; x += 14) if (x < 81 || x > 89) { lamp(x, 2.6); lamp(x, -6.6); }
    let ci = 0;
    const col = () => CAR_COLS[ci++ % CAR_COLS.length];
    for (const z of [9, 16, 29, 35]) car('parked ' + ci, 47.9, z, false, col());
    for (const z of [-13, -22, -31]) car('parked ' + ci, 41.4, z, false, col());
    for (const z of [11, 24]) car('parked ' + ci, 81.9, z, false, col());
    for (const z of [-15, -27]) car('parked ' + ci, 88.1, z, false, col());
    for (const x of [58, 71, 99]) car('parked ' + ci, x, -5.1, true, col());
    for (const z of [13, 27, -21]) car('parked ' + ci, 128.1, z, false, col());
    piece('bus stop', 'Cross Street stop', () => {
      box(108, 0.15, 4.4, 0.12, 2.5, 0.12, DARK); box(112, 0.15, 4.4, 0.12, 2.5, 0.12, DARK);
      box(110, 2.65, 4.2, 4.4, 0.15, 1.8, LIGHT);   // the roof: jump on it
      deco(110, 0.15, 5, 4.2, 2.3, 0.05, COOL);
      box(110, 0.15, 4.6, 3, 0.45, 0.5, WARM);
    });
    for (const [x, z] of [[50.5, 19], [79.5, 31], [90.5, 8], [119.5, -12]]) piece('hydrant', 'hydrant ' + x, () => box(x, 0.15, z, 0.3, 0.7, 0.3, 0xb07a6a));

    // Downtown: an office tower, apartments with a fire escape, a row of shops whose roofs step up and down, a plaza.
    building('Office tower', 56, 27, 68, 39, 30, { color: LIGHT, pipes: [['s', 2.5]], door: ['s', 6],
      roof: [[3, 4, 'ac'], [9, 4, 'ac'], [6, 9, 'antenna'], [3, 9, 'access'], [8, 8, 'helipad']] });
    building('Apartments', 70, 27, 80, 39, 18, { pipes: [['e', 9]], balconies: ['w'], door: ['s', 8.5], roof: [[5, 6, 'tank'], [2, 2, 'vent']] });
    fireEscape('Apartments fire escape', 71, 27, 's', 6);
    building('Corner cafe', 50.5, 5, 58, 13, 6, { pipes: [['w', 3]], door: ['s', 3.5], roof: [[5, 4, 'ac']] });
    building('Book shop', 58, 5, 67, 13, 9, { door: ['s', 4], roof: [[3, 4, 'vent'], [6, 5, 'ac']] });
    building('Corner shop', 67, 5, 74, 13, 7.5, { door: ['s', 3.5], roof: [[3.5, 4, 'ac']] });
    building('Laundromat', 74, 5, 80, 13, 4.5, { door: ['s', 3], parapet: 0.3 });
    piece('awning', 'shop awnings', () => {
      for (const [x0, x1] of [[51, 57.5], [58.5, 66.5], [67.5, 73.5], [74.5, 79.5]]) box((x0 + x1) / 2, 3.0, 4.25, x1 - x0, 0.15, 1.5, WARM);
    });
    piece('plaza', 'Downtown plaza', () => {
      box(65, 0.15, 20, 3, 1.6, 3, GREY);                 // statue plinth
      box(65, 1.75, 20, 0.8, 2.6, 0.6, LIGHT);            // the statue (a block for now)
      for (const x of [56, 74]) { box(x, 0.15, 20, 2.4, 0.7, 2.4, GREY); }   // planters
      deco(52, 0.15, 21.5, 3.6, 0.02, 3.6, 0x6d737a);      // subway grate
    });
    tree(56, 20, 0.85); tree(74, 20, 0.85);
    for (const x of [60, 70]) bench(x, 16, true);
    piece('subway entrance', 'Downtown station (stub)', () => {
      box(52, 0.15, 17.6, 3.6, 1.1, 0.2, DARK); box(50.3, 0.15, 19.3, 0.2, 1.1, 3.4, DARK); box(53.7, 0.15, 19.3, 0.2, 1.1, 3.4, DARK);
      box(52, 2.6, 19.3, 4, 0.15, 3.8, LIGHT);
    });

    // Back alley: a warehouse and walk-up flats with a 5 m alley between, a plank across the roofs, parking out front.
    building('Warehouse', 51, -38, 61, -22, 8, { color: 0x8f949a, pipes: [['e', 10]], door: ['n', 5], roof: [[3, 4, 'vent'], [6, 10, 'vent'], [3, 12, 'ac']] });
    piece('loading dock', 'Warehouse dock', () => { box(56, 0.15, -21.2, 10, 1.1, 1.6, GREY); deco(56, 0.15, -21.99, 6, 3.6, 0.04, 0x6d737a); });
    building('Walk-up flats', 66, -38, 80, -22, 12, { pipes: [['n', 12]], door: ['n', 6], roof: [[4, 4, 'access'], [10, 10, 'tank']] });
    fireEscape('Flats fire escape', 66, -36, 'w', 4);
    piece('plank', 'Roof plank', () => box(62.4, 7.95, -30.2, 2.8, 0.2, 0.8, WARM));   // warehouse roof -> fire escape
    piece('alley', 'Back alley clutter', () => {
      box(62.4, 0.15, -24, 1.2, 1.15, 2, 0x6f8a78); box(62.4, 1.3, -24, 1.25, 0.1, 2.05, DARK);   // dumpster
      box(62.4, 0.15, -37, 1.2, 1.15, 2, 0x6f8a78); box(62.4, 1.3, -37, 1.25, 0.1, 2.05, DARK);
      box(61.5, 4.5, -31, 0.9, 0.7, 1.1, LIGHT); box(61.5, 9, -35, 0.9, 0.7, 1.1, LIGHT);    // wall AC units: footholds
      box(63.5, 0.15, -20.9, 5, 2.6, 0.08, CLIMB, true);   // chain-link fence across the mouth of the alley
      for (const z of [-28, -33]) box(62.3, 0.15, z, 0.6, 0.9, 0.6, DARK);   // bins
    });
    for (const [x, z] of [[54, -12.5], [57, -12.5], [66, -16], [72, -12.5], [75, -16]]) car('lot ' + ci, x, z, false, col());
    car('box truck', 77.5, -13, false, 0x9aa3a8, true);

    // Park: trees, a fountain, a skate plaza, a playground and a bandstand.
    for (const [x, z] of [[93, 6], [99, 7], [118, 7], [118, 15], [93, 25], [97, 15], [113, 23], [119, 25], [102, 28]]) tree(x, z);
    piece('fountain', 'Park fountain', () => {
      box(105, 0.15, 17, 7, 0.6, 0.4, GREY); box(105, 0.15, 23, 7, 0.6, 0.4, GREY);
      box(101.7, 0.15, 20, 0.4, 0.6, 5.6, GREY); box(108.3, 0.15, 20, 0.4, 0.6, 5.6, GREY);
      deco(105, 0.15, 20, 6.2, 0.35, 5.6, COOL);   // still water, ankle deep
      box(105, 0.15, 20, 0.9, 2.2, 0.9, LIGHT); box(105, 2.35, 20, 2.6, 0.3, 2.6, LIGHT);
    });
    piece('skate plaza', 'Skate plaza', () => {
      box(92.5, 0.15, 35, 2.5, 0.3, 6, GREY); box(95, 0.15, 35, 2.5, 0.6, 6, GREY); box(97.5, 0.15, 35, 2.5, 0.9, 6, GREY);   // steps
      box(96.25, 1.05, 32.4, 5, 0.08, 0.08, DARK);   // rail
      for (const x of [94, 98.5]) box(x, 0.15, 32.4, 0.08, 0.9, 0.08, DARK);
      ramp(101, 0.15, 36, 4, 1.4, 2.4, '-z', LIGHT);   // quarter pipe
      ramp(101.5, 0.15, 30, 3, 0.8, 2, '+x', LIGHT); box(104, 0.15, 30, 3, 0.8, 3, LIGHT); ramp(106.5, 0.15, 30, 3, 0.8, 2, '-x', LIGHT);   // fun box
      box(96, 0.15, 28.5, 4, 0.5, 0.6, GREY);   // ledge
    });
    piece('playground', 'Playground', () => {
      climbBox(112, 0.15, 35, 3, 2.5, 3);   // climbing frame
      box(116, 0.15, 36, 0.8, 2.4, 0.8, CLIMB, true); ramp(116, 0.15, 33.4, 0.8, 2.4, 3.6, '+z', LIGHT);   // slide: climb up, slide down
      box(109.9, 0.15, 30, 0.14, 2.45, 0.14, DARK); box(114.1, 0.15, 30, 0.14, 2.45, 0.14, DARK);   // a bar frame: hang from it by the tail
      box(112, 2.6, 30, 4.4, 0.12, 0.12, DARK);
    });
    piece('bandstand', 'Bandstand', () => {
      box(110, 0.15, 10, 8, 0.6, 8, GREY);
      for (const [a, b] of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]]) box(110 + a, 0.75, 10 + b, 0.3, 3, 0.3, LIGHT);
      box(110, 3.75, 10, 8.6, 0.3, 8.6, LIGHT);
    });
    for (const [x, z, a] of [[100, 12, true], [100, 26, true], [92, 18, false], [118, 19, false]]) bench(x, z, a);

    // Construction site: a fence, an unfinished building with scaffolding, a tower crane, containers.
    piece('fence', 'Site fence', () => {
      box(96, 0.15, -7.4, 14, 2.6, 0.08, CLIMB, true); box(115, 0.15, -7.4, 12, 2.6, 0.08, CLIMB, true);   // gate gap at x 103-109
      box(89.5, 0.15, -23.5, 0.08, 2.6, 32, CLIMB, true); box(120.5, 0.15, -23.5, 0.08, 2.6, 32, CLIMB, true);
    });
    piece('building site', 'Unfinished building', () => {
      for (let x = 92; x <= 108; x += 4) for (const z of [-37, -31, -25]) box(x, 0.15, z, 0.5, 12.3, 0.5, GREY);   // columns
      for (const y of [4.15, 8.15, 12.15]) {   // floors, each with a hole for the ladder in the north-west corner
        box(101.5, y, -31, 13, 0.3, 12.6, LIGHT);
        box(93.5, y, -33.2, 3, 0.3, 8.2, LIGHT);
      }
      box(104, 0.15, -23.9, 8, 12.3, 1, CLIMB, true);   // scaffolding on the north face: climb it, step onto the top floor, drop through the holes
    });
    piece('crane', 'Tower crane', () => {
      box(114, 0.15, -30, 1.6, 24.9, 1.6, CLIMB, true);   // the mast: climb it, flush with the top of the jib
      box(109, 24.15, -30, 26, 0.9, 1.1, 0xb49a62);       // the jib: walk out along it
      box(119.5, 22.6, -30, 3, 1.5, 2, DARK);             // counterweight
      box(114, 24.15, -32.1, 2.2, 2.2, 2.2, 0xb49a62);    // cab, beside the mast
      deco(101, 15.5, -30, 0.06, 8.6, 0.06, DARK);        // cable
      box(101, 14.5, -30, 1.2, 1, 1.2, DARK);             // hook block: jump onto it from the jib
    });
    piece('containers', 'Shipping containers', () => {
      box(115, 0.15, -14, 2.4, 2.6, 6, 0x9a7f6e); box(118, 0.15, -14, 2.4, 2.6, 6, 0x7f8f9a);
      box(116.5, 2.75, -14.5, 2.4, 2.6, 6, 0x8f9a7f);
    });
    piece('materials', 'Girders and sand', () => {
      box(97, 0.15, -12, 6, 0.6, 1.4, 0x8a8f96); box(97, 0.75, -12, 6, 0.5, 1, 0x8a8f96);
      ramp(108, 0.15, -12, 3, 1.6, 2.5, '+x', DIRT); box(110, 0.15, -12, 1.5, 1.6, 3, DIRT); ramp(112, 0.15, -12, 3, 1.6, 2.5, '-x', DIRT);   // a sand heap
      box(92, 0.15, -10, 1.2, 2.3, 1.2, 0x8fa6ba);   // site toilet
    });

    // Skyline row: tall towers along the east edge, with climbing routes on two of them.
    building('Glass tower', 130, 28, 139, 39, 36, { color: COOL, roof: [[4, 5, 'antenna']] });
    building('Hotel', 130, 6, 139, 18, 26, { pipes: [['w', 6]], balconies: ['w'], roof: [[4, 6, 'tank'], [2, 2, 'ac']] });
    building('Bank', 130, -20, 139, -8, 40, { color: LIGHT, roof: [[4.5, 6, 'helipad'], [2, 2, 'ac']] });
    building('Parking garage', 130, -39, 139, -26, 12, { pipes: [['w', 3], ['n', 4]], parapet: 1, roof: [[4, 6, 'access']] });
    // Back to the yard: the old east wall is gone; this low kerb marks where the city starts.
    piece('kerb', 'Yard kerb', () => { box(40.2, 0, 10, 0.4, 0.15, 60, PAVE); });

    CITY.districts.push(
      { name: 'Training yard', x0: -41, x1: 40, z0: -41, z1: 41 },
      { name: 'Downtown', x0: 49, x1: 81, z0: 2, z1: 41 },
      { name: 'Back alley', x0: 49, x1: 81, z0: -41, z1: -6 },
      { name: 'City park', x0: 89, x1: 121, z0: 2, z1: 41 },
      { name: 'Construction site', x0: 89, x1: 121, z0: -41, z1: -6 },
      { name: 'Skyline row', x0: 129, x1: 141, z0: -41, z1: 41 },
      { name: 'The streets', x0: 40, x1: 141, z0: -41, z1: 41 });
  })();
  // Name the district you walk into (the first match wins, so the streets come last).
  let districtNow = 'Training yard', districtT = 0;
  function updateDistrict(dt) {
    if ((districtT -= dt) > 0) return;
    districtT = 0.5;
    const b = riding ? M : P.form !== 'human' && P.formCr ? P.formCr : ctrl === 'human' ? P : ctrl === 'dog' ? DOG : CRITTERS.find((q) => q.id === ctrl);
    if (!b) return;
    const d = CITY.districts.find((q) => b.pos.x >= q.x0 && b.pos.x < q.x1 && b.pos.z >= q.z0 && b.pos.z < q.z1);
    if (d && d.name !== districtNow) { districtNow = d.name; toast(d.name); }
  }

  function topAt(s, x, z) {
    if (s.tilt) { const S = s.tilt; return S.py + S.th / 2 / Math.cos(S.ang) + (clamp(x, s.x0, s.x1) - S.px) * Math.tan(S.ang); }   // the seesaw
    if (!s.ramp) return s.y1;
    let t = s.ramp.axis === 'x' ? (x - s.x0) / (s.x1 - s.x0) : (z - s.z0) / (s.z1 - s.z0);
    if (s.ramp.sign < 0) t = 1 - t;
    return s.y0 + (s.y1 - s.y0) * clamp(t, 0, 1);
  }

  /* ---------------------------------------------------------------- SKELETON
     Rest pose: standing, arms at the sides, facing +Z. +X is the character's left.
     J = a joint you can rotate; E = an end point (bone tip, no joint). Offsets are metres from the parent. */
  const defs = [];
  const J = (name, parent, x, y, z, r, side) => defs.push({ name, parent, p: [x, y, z], r: r * HERO_R, side: side || 0, end: false });
  const E = (name, parent, x, y, z, side) => defs.push({ name, parent, p: [x, y, z], r: 0, side: side || 0, end: true });

  // The hero's body comes from the kit config (HERO: woman, man, child or elder). The numbers below are the woman's
  // and are shaped by HERO: spine length, lumbar curve and stoop, head size, arm length and shoulder / hip width.
  // The whole rig is drawn at RIG_SCALE, worked out from the height.
  const sK = HERO.spineK, lum = HERO.lumbar, stoop = HERO.stoop, hK = HERO.headK, W = HERO_W, aK = HERO.armK;
  J('pelvis', null, 0, 0, 0, 0.055);
  J('spine1', 'pelvis', 0, 0.09 * sK, 0.012 * lum, 0.042);      // four back joints, lumbar curve forward
  J('spine2', 'spine1', 0, 0.11 * sK, 0.006 * lum, 0.04);
  J('spine3', 'spine2', 0, 0.11 * sK, -0.01 * lum + 0.03 * stoop, 0.04);   // an elder's upper back rounds forward
  J('spine4', 'spine3', 0, 0.11 * sK, -0.008 * lum + 0.045 * stoop, 0.04);
  J('neck', 'spine4', 0, 0.13 * sK, 0.012 + 0.05 * stoop, 0.03);
  J('head', 'neck', 0, 0.09, 0.006 + 0.02 * stoop, 0.036 * hK);
  E('headTop', 'head', 0, 0.2 * hK, 0);

  const FINGERS = [['index', 0.032, 1], ['middle', 0.011, 1.08], ['ring', -0.011, 1], ['pinky', -0.032, 0.8]];
  const TOE_LEN = [1, 0.85, 0.8, 0.72, 0.62];
  const SIDES = [['L', 1], ['R', -1]];
  for (const [S, s] of SIDES) {
    // Shoulder girdle: collar bone + shoulder each side (four shoulder joints in all).
    // Shoulder girdle, as in a real skeleton: the collar bone hinges at the breastbone (sternoclavicular joint); its
    // outer end meets the shoulder blade (acromioclavicular joint), which glides over the ribs and carries the
    // shoulder socket. Two end points draw the blade itself so you can see it slide on her back.
    J('clavicle' + S, 'spine4', s * HERO.clavX * W, 0.075 * sK, 0.03, 0.027, s);
    J('scapula' + S, 'clavicle' + S, s * HERO.shoulder * 0.81 * W, 0.012, -0.02, 0.022, s);
    E('bladeTop' + S, 'scapula' + S, -s * 0.075, -0.005, -0.055, s);    // the blade's upper inner corner
    E('bladeTip' + S, 'scapula' + S, -s * 0.055, -0.15, -0.06, s);      // its lower point
    J('shoulder' + S, 'scapula' + S, s * HERO.shoulder * 0.19 * W, -0.012, -0.01, 0.04, s);
    J('elbow' + S, 'shoulder' + S, 0, -0.29 * aK, 0, 0.033, s);
    J('forearm' + S, 'elbow' + S, 0, -0.13 * aK, 0, 0.024, s);   // forearm twist: the radius rolling over the ulna turns the palm
    J('wrist' + S, 'forearm' + S, 0, -0.13 * aK, 0, 0.026, s);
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
    J('pelvisSide' + S, 'pelvis', s * HERO.pelvisSide * W, -0.015, 0, 0.035, s);
    J('hip' + S, 'pelvisSide' + S, s * HERO.hipX * W, -0.065, 0, 0.046, s);
    J('knee' + S, 'hip' + S, -s * HERO.thighIn, -0.43, 0, 0.04, s);   // thighs angle in a little toward the knees (most in a woman)
    J('ankle' + S, 'knee' + S, s * HERO.thighIn / 3, -0.42, 0, 0.032, s);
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

  // Rest height: the pelvis stands 1.0 up (the leg chain), plus the spine, neck, head and skull above it.
  const RIG_SCALE = HERO.height / (1.0 + ['spine1', 'spine2', 'spine3', 'spine4', 'neck', 'head', 'headTop'].reduce((h, n) => h + defs.find((d) => d.name === n).p[1], 0));
  // A hero skeleton: built once for her, and again for a second player (TWO PLAYERS) in other colours.
  function buildHeroRig(colors) {
  const rig = new T.Group();
  rig.scale.setScalar(RIG_SCALE);
  scene.add(rig);
  const nodes = {};
  const jointList = [];
  (function buildRig() {
    const boneMat = new T.MeshStandardMaterial({ color: colors.bone, roughness: 0.55 });
    const jointMat = {
      '0': new T.MeshStandardMaterial({ color: colors.spine, roughness: 0.45 }),
      '1': new T.MeshStandardMaterial({ color: colors.left, roughness: 0.45 }),
      '-1': new T.MeshStandardMaterial({ color: colors.right, roughness: 0.45 })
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
        g.userData.restP = v.clone();   // its rest offset, so a limb can stretch (STRETCH)
        const pr = defs.find((q) => q.name === d.parent).r * 0.72;
        const b = new T.Mesh(bone, boneMat);
        b.scale.set(pr, len, pr);
        b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(up, v.normalize());
        b.castShadow = true;
        parent.add(b);
        g.userData.bone = b;
      }
    }
    // A block skull with a nose so facing direction reads at a glance.
    const skull = new T.Mesh(new T.BoxGeometry(0.17 * hK, 0.21 * hK, 0.2 * hK), new T.MeshStandardMaterial({ color: colors.skull, roughness: 0.55 }));
    skull.position.set(0, 0.105 * hK, 0.012); skull.castShadow = true;
    const nose = new T.Mesh(new T.BoxGeometry(0.035, 0.035, 0.05), jointMat['0']);
    nose.position.set(0, 0.075 * hK, 0.125 * hK);
    nodes.head.add(skull, nose);
  })();
  const solePoints = ['heelL', 'heelR', 'footL', 'footR', 'toe1TipL', 'toe1TipR'].map((n) => nodes[n]);
  return { rig, nodes, jointList, solePoints };
  }
  // These are swapped for player two's while player two moves and is posed (let, not const).
  let { rig, nodes, jointList, solePoints } = buildHeroRig(HERO.colors);

  /* ---------------------------------------------------------------- INPUT
     Three sources feed one state: keyboard + mouse, gamepad, touch. */
  const input = { mx: 0, my: 0, lookX: 0, lookY: 0, dYaw: 0, dPitch: 0, sprint: false, up: false, down: false,
                  jump: false, crouch: false, joints: false, reset: false, ride: false, roll: false, call: false,
                  emote: false, emoteNext: false, help: false, throwBall: false, pose: false,
                  prevJoint: false, nextJoint: false, poseTarget: false, poseReset: false, lb: false, rb: false,
                  dogTrick: false, mute: false, playAs: false, kick: false, walk: false, flop: false, morph: false, unmorph: false, trail: false, shiftTail: false, shiftLegs: false, shiftWings: false, shiftGrip: false, shiftCycle: false, zoom: 0 };
  let device = '';
  let riding = false;   // on the mount
  let ctrl = 'human';   // who you are playing as: human, dog, spider, eagle, snake
  let heroForm = 'human';   // the hero's current shape (mirrors P.form; needed before P exists)
  const keys = new Set();
  const pressed = { jump: false, crouch: false, joints: false, reset: false, ride: false, roll: false, call: false,
                    emote: false, emoteNext: false, help: false, throwBall: false, pose: false,
                    prevJoint: false, nextJoint: false, poseTarget: false, poseReset: false, dogTrick: false, mute: false, playAs: false, kick: false, walk: false, flop: false, morph: false, unmorph: false, trail: false, shiftTail: false, shiftLegs: false, shiftWings: false, shiftGrip: false, shiftCycle: false };
  const touchHeld = { jump: false, crouch: false };
  let touchSprint = false;

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Backspace'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    setDevice('kbm');
    if (e.code === 'Space') pressed.jump = true;
    if (e.code === 'KeyC' || e.code === 'ControlLeft') pressed.crouch = true;
    if (e.code === 'KeyJ') pressed.joints = true;
    if (e.code === 'KeyR') pressed.reset = true;
    if (e.code === 'KeyE') pressed.ride = true;
    if (e.code === 'KeyF') pressed.kick = true;
    if (e.code === 'KeyZ') pressed.walk = true;
    if (e.code === 'KeyX') pressed.flop = true;
    if (e.code === 'KeyN') pressed.morph = true;
    if (e.code === 'KeyU') pressed.unmorph = true;
    if (e.code === 'KeyQ') pressed.roll = true;
    if (e.code === 'KeyG') pressed.call = true;
    if (e.code === 'KeyH' || (e.code === 'Escape' && !$('help').hidden)) pressed.help = true;
    else if (e.code === 'Escape' && PM.on) pressed.pose = true;
    if (e.code === 'KeyT') pressed.throwBall = true;
    if (e.code === 'KeyP') pressed.pose = true;
    if (e.code === 'KeyV') pressed.dogTrick = true;
    if (e.code === 'KeyM') pressed.mute = true;
    if (e.code === 'KeyK') pressed.playAs = true;
    if (e.code === 'KeyL') pressed.shiftLegs = true;
    if (e.code === 'KeyB') pressed.trail = true;
    if (e.code === 'KeyO') pressed.shiftWings = true;
    if (e.code === 'KeyI') pressed.shiftGrip = true;
    if (e.code === 'KeyY') pressed.shiftTail = true;
    if (e.code === 'BracketLeft') pressed.prevJoint = true;
    if (e.code === 'BracketRight') pressed.nextJoint = true;
    if (e.code === 'Tab') pressed.poseTarget = true;
    if (e.code === 'Backspace') pressed.poseReset = true;
    const digit = /^Digit([1-9])$/.exec(e.code);
    if (digit) pressed.emote = Number(digit[1]) - 1;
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
      if (canvas.requestPointerLock && !document.pointerLockElement && !PM.on) {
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
    clickStart = { x: e.clientX, y: e.clientY, id: e.pointerId };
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
  let clickStart = null;
  function pointerEnd(e) {
    if (PM.on && clickStart && clickStart.id === e.pointerId && Math.hypot(e.clientX - clickStart.x, e.clientY - clickStart.y) < 6) pickJoint(e.clientX, e.clientY);
    clickStart = null;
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
  tap('bRoll', () => { pressed.roll = true; });
  tap('bEmote', () => { pressed.emoteNext = true; });
  tap('bCall', () => { pressed.call = true; });
  tap('bHelp', () => { pressed.help = true; });
  tap('bHelpClose', () => { pressed.help = true; });
  tap('bThrow', () => { pressed.throwBall = true; });
  tap('bPose', () => { pressed.pose = true; });
  tap('bTrick', () => { pressed.dogTrick = true; });
  tap('bSound', () => { pressed.mute = true; });
  tap('bPlayAs', () => { pressed.playAs = true; });
  tap('bFlop', () => { pressed.flop = true; });
  tap('bMorph', () => { pressed.morph = true; });
  tap('bShift', () => { pressed.shiftCycle = true; });
  tap('bTrail', () => { pressed.trail = true; });
  // Jump and crouch also count while held: on the mount they climb and dive.
  for (const [id, k] of [['bJump', 'jump'], ['bCrouch', 'crouch']]) {
    $(id).addEventListener('pointerdown', () => { touchHeld[k] = true; });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $(id).addEventListener(ev, () => { touchHeld[k] = false; });
  }

  const HINTS = {
    kbm: [['WASD', 'move'], ['Z', 'walk'], ['Space', 'jump, again in the air'], ['Shift', 'sprint'], ['C', 'crouch / slide'], ['Q', 'roll'], ['F', 'kick'], ['X', 'flop'], ['N', 'transform'], ['G', 'command: snare / air: vine / crouch: launch / sprint: wall'], ['L O I Y', 'cat legs / wings / grip / tail'], ['B', 'motion trail'], ['E', 'ride / pet'], ['T', 'throw ball'], ['V', 'dog trick'], ['1-9', 'emotes'], ['P', 'pose mode'], ['H', 'all controls']],
    pad: [['Hold LB', 'transform'], ['Tap LB', 'command: roots'], ['L stick', 'move (tilt a little to walk; click to flop)'], ['A', 'jump, again in the air'], ['RT', 'sprint'], ['B', 'crouch / slide'], ['RB', 'roll (standing: kick)'], ['X', 'ride / pet'], ['LT', 'throw ball'], ['Y', 'dog trick (hold: partial shift)'], ['D-pad', 'emotes'], ['View', 'controls (hold: pose mode)']],
    touch: [['Thumbs', 'move and look'], ['Buttons', 'jump, sprint, crouch, roll'], ['Transform', 'become a beast'], ['Shift', 'cat legs, wings, grip, tail'], ['Controls', 'everything else']],
    kbmRide: [['WASD', 'steer'], ['Space', 'jump, again to fly, hold to climb'], ['C', 'hold to dive'], ['Shift', 'boost'], ['Q', 'dash'], ['1-6', 'emotes'], ['E', 'get off']],
    padRide: [['L stick', 'steer'], ['A', 'jump, again to fly, hold to climb'], ['B', 'hold to dive'], ['RT', 'boost'], ['RB', 'dash'], ['D-pad', 'emotes'], ['X', 'get off']],
    touchRide: [['UP', 'jump, again to fly, hold to climb'], ['DOWN', 'hold to dive'], ['ROLL', 'dash'], ['Emote', 'ocelot emotes']]
  };
  // Hints for the creatures you can play as, written for the keyboard and translated for the other devices.
  const CHAR_HINTS = {
    dog: [['WASD', 'move'], ['Shift', 'run'], ['Space', 'jump'], ['Q', 'bark'], ['K', 'next character']],
    spider: [['WASD', 'move'], ['Shift', 'run'], ['Space', 'jump'], ['Walls', 'walk into one to climb it'], ['Q', 'rear up'], ['K', 'next character']],
    eagle: [['WASD', 'steer'], ['Space', 'hop, again to fly, hold to climb'], ['C', 'hold to dive'], ['Shift', 'boost'], ['Q', 'screech'], ['K', 'next character']],
    snake: [['WASD', 'slither'], ['Shift', 'faster'], ['Q', 'strike'], ['C', 'coil up'], ['K', 'next character']]
  };
  const KEY_ON = {
    pad: { WASD: 'L stick', Space: 'A', Shift: 'RT', C: 'B', Q: 'RB', K: 'Menu', N: 'Hold LB', T: 'LT', E: 'X' },
    touch: { WASD: 'Left thumb', Space: 'JUMP', Shift: 'SPRINT', C: 'CROUCH', Q: 'ROLL', K: 'Play as', N: 'Transform', T: 'Tail', E: 'BIG TAIL' }
  };
  const FORM_HINTS = {
    shiba: [['WASD', 'move'], ['Shift', 'run'], ['Space', 'jump (hooked: hold to reel in)'], ['T', 'stretchy tail: grab / throw (in the air: hook and swing)'], ['C', 'squeeze'], ['E', 'big tail (Q: whip round, C: slam)'], ['Q', 'bark'], ['G', 'tail too']],
    spider: [['WASD', 'move'], ['Shift', 'run'], ['Space', 'jump'], ['Walls', 'walk into one to climb it'], ['Q', 'rear up'], ['G', 'web: wrap it / zip to a wall']],
    rat: [['WASD', 'scurry'], ['Shift', 'run'], ['Space', 'jump'], ['Q', 'squeak'], ['G', 'squeeze through gaps']],
    snake: [['WASD', 'slither'], ['Shift', 'faster'], ['Q', 'strike'], ['C', 'coil up'], ['G', 'constrict']],
    eagle: [['WASD', 'steer'], ['Space', 'hop, again to fly, hold to climb'], ['C', 'hold to dive'], ['Shift', 'boost'], ['Q', 'screech'], ['G', 'dive and grab / drop']],
    ocelot: [['WASD', 'steer'], ['Space', 'jump, again to fly, hold to climb'], ['C', 'hold to dive'], ['Shift', 'gallop / boost'], ['Q', 'roar'], ['G', 'pounce']]
  };
  function renderHints() {
    let list = HINTS[device + (riding ? 'Ride' : '')];
    if (ctrl !== 'human') list = CHAR_HINTS[ctrl].map(([k, v]) => [(KEY_ON[device] && KEY_ON[device][k]) || k, v]);
    else if (heroForm === 'human') { try { list = itemHintList().concat(list); } catch (err) { /* items not set up yet */ } }
    if (ctrl === 'human' && heroForm !== 'human') {
      list = FORM_HINTS[heroForm].concat(device === 'kbm' ? [['N', 'next form'], ['U', 'back to human']] : [['N', 'next form']])
        .map(([k, v]) => [(KEY_ON[device] && KEY_ON[device][k]) || k, v]);
    }
    // Leave out hints for kit modules this game has switched off.
    const offWords = [[!MOD.shapeshift || (CFG.forms && !CFG.forms.length), /transform|next form|back to human|become a beast/], [!MOD.powers && !MOD.mount, /^command|roots|launch/],
      [!MOD.shifts, /cat legs|wings|grip/], [!MOD.dog, /dog trick|throw ball|pet/], [!MOD.mount, /^ride/]];
    list = list.filter((h) => !offWords.some(([off, re]) => off && re.test(h[1])));
    $('hints').innerHTML = list.map((h) => '<span class="key">' + h[0] + '</span> ' + h[1]).join(' · ');
  }
  function setDevice(d) {
    if (d === device) return;
    device = d;
    renderHints();
    $('touch').hidden = d !== 'touch';
    document.body.classList.toggle('touch', d === 'touch');
  }
  setDevice(window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'kbm');

  // The Tune panel: live sliders for movement and city numbers, saved on this device. Copy sends the values as JSON.
  const TUNE_UI = [
    ['Movement', [['jog', 'Jog speed', 2, 6, 0.1, ' m/s'], ['sprint', 'Sprint speed', 4, 9, 0.1, ' m/s'], ['sprintMax', 'Top sprint speed', 5, 11, 0.1, ' m/s'],
      ['jumpV', 'Jump strength', 4, 9, 0.1, ''], ['catJump', 'Cat legs: extra jump', 0, 1, 0.05, ''], ['glideSink', 'Glide: sink speed', 0.5, 5, 0.1, ' m/s'],
      ['glideSpeed', 'Glide: forward speed', 5, 16, 0.5, ' m/s'], ['hangPump', 'Tail hang: pump strength', 0.5, 5, 0.1, ''],
      ['tripChance', 'Trip sprinting down steps', 0, 1, 0.05, ''], ['shoveSpeed', 'Shoved by walkers faster than', 0.2, 3, 0.1, ' m/s']]],
    ['City', [['reaction', 'Driver reaction time', 0, 1.2, 0.05, ' s'], ['carSpeed', 'Car speed', 4, 16, 0.5, ' m/s'], ['cars', 'Cars', 0, 10, 1, ''],
      ['peds', 'Pedestrians', 0, 40, 1, ''], ['pedKnock', 'Knock people over above', 2, 9, 0.5, ' m/s']]]
  ];
  const TUNE_KEY = 'greybox-tune:' + (CFG.title || 'greybox');   // each game keeps its own tuning
  const TUNE_DEFAULT = Object.fromEntries(TUNE_UI.flatMap(([, rows]) => rows.map(([k]) => [k, TUNE[k]])));
  try { Object.assign(TUNE, JSON.parse(localStorage.getItem(TUNE_KEY) || '{}')); } catch (err) { /* storage blocked */ }
  (function buildTunePanel() {
    const panel = document.createElement('div');
    panel.id = 'tunePanel'; panel.hidden = true;
    let html = '<div class="trow"><b>Tune</b><span class="grow"></span><button id="tReset" type="button">Reset all</button><button id="tCopy" type="button">Copy values</button><button id="tClose" type="button">Close</button></div>';
    for (const [title, rows] of TUNE_UI) {
      html += '<h3>' + title + '</h3>';
      for (const [k, label, lo, hi, st, unit] of rows) {
        html += '<label class="tslider"><span>' + label + '</span><input type="range" min="' + lo + '" max="' + hi + '" step="' + st + '" data-k="' + k + '" data-u="' + unit +
          '"><output></output></label>';
      }
    }
    html += '<textarea id="tJson" readonly hidden aria-label="Tuning values"></textarea>';
    panel.innerHTML = html;
    document.body.appendChild(panel);
    const sync = () => panel.querySelectorAll('input[type=range]').forEach((r) => {
      r.value = TUNE[r.dataset.k];
      r.nextElementSibling.textContent = (+r.value).toFixed(r.step < 1 ? (r.step < 0.1 ? 2 : 1) : 0) + r.dataset.u;
    });
    const save = () => { try { localStorage.setItem(TUNE_KEY, JSON.stringify(Object.fromEntries(Object.keys(TUNE_DEFAULT).map((k) => [k, TUNE[k]])))); } catch (err) { /* storage blocked */ } };
    panel.addEventListener('input', (e) => { const r = e.target; if (!r.dataset.k) return; TUNE[r.dataset.k] = +r.value; save(); sync(); });
    panel.addEventListener('keydown', (e) => e.stopPropagation());
    $('tReset').addEventListener('click', () => { Object.assign(TUNE, TUNE_DEFAULT); save(); sync(); toast('Tuning reset'); });
    $('tCopy').addEventListener('click', () => {
      const txt = JSON.stringify(Object.fromEntries(Object.keys(TUNE_DEFAULT).map((k) => [k, TUNE[k]])));
      const ta = $('tJson'); ta.hidden = false; ta.value = txt; ta.select();
      try { navigator.clipboard.writeText(txt).then(() => toast('Values copied')); } catch (err) { /* select it instead */ }
    });
    const toggle = () => { panel.hidden = !panel.hidden; $('bTune').classList.toggle('on', !panel.hidden); if (!panel.hidden) sync(); };
    $('tClose').addEventListener('click', toggle);
    tap('bTune', toggle);
    sync();
  })();
  // On a phone the tool buttons fold into a menu; Transform, Shift and Throw / Tail stay out.
  tap('bMenu', () => { const open = !$('tools').classList.contains('open'); $('tools').classList.toggle('open', open); document.body.classList.toggle('menu-open', open); $('bMenu').textContent = open ? 'Close' : 'Menu'; });
  tap('bCmd', () => { pressed.call = true; });

  // Gamepad (standard / Xbox layout), polled once a frame.
  const padPrev = [];
  const padView = { down: false, start: 0, fired: false };
  const padMenu = { down: false, start: 0, fired: false };
  const padLB = { down: false, start: 0, fired: false };
  const padY = { down: false, start: 0, fired: false };
  const dz = (v) => { const a = Math.abs(v); return a < TUNE.deadzone ? 0 : Math.sign(v) * (a - TUNE.deadzone) / (1 - TUNE.deadzone); };
  // Controllers, if the browser lets this page have them (a frame without permission, or none plugged in: none).
  function gamepads() { try { return (navigator.getGamepads && navigator.getGamepads()) || []; } catch (err) { return []; } }
  function readPad() {
    const out = { mx: 0, my: 0, lx: 0, ly: 0, sprint: false, up: false, down: false, lb: false, rb: false };
    const nowMs = performance.now();
    const list = gamepads();
    let gp = null;
    for (const g of list) if (g && g.connected && !(TWO.on && g.index === TWO.padIndex)) { gp = g; if (g.mapping === 'standard') break; }   // not player two's
    if (!gp) return out;
    const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5));
    const edge = (i) => { const now = b(i), was = padPrev[i]; padPrev[i] = now; return now && !was; };
    out.mx = dz(gp.axes[0] || 0); out.my = -dz(gp.axes[1] || 0);
    out.lx = dz(gp.axes[2] || 0); out.ly = dz(gp.axes[3] || 0);
    out.sprint = b(7);                                   // RT
    if (edge(10)) pressed.flop = true;                   // left stick click: go limp
    if (edge(6) && !(MOD.items && ITEMS.hand)) pressed.throwBall = true;   // LT: throw the ball (with an item in hand, LT aims)
    out.lb = b(4); out.rb = b(5);                        // held: Z rotation in pose mode
    // View: tap for the controls panel, hold for pose mode.
    const view = b(8);
    if (view && !padView.down) { padView.down = true; padView.start = nowMs; padView.fired = false; }
    if (view && !padView.fired && nowMs - padView.start > 600) { pressed.pose = true; padView.fired = true; }
    if (!view && padView.down) { padView.down = false; if (!padView.fired) pressed.help = true; }
    if (edge(0)) pressed.jump = true;                    // A
    if (edge(1)) pressed.crouch = true;                  // B
    if (edge(2)) pressed.ride = true;                    // X
    out.up = b(0); out.down = b(1);                      // held A / B: climb and dive on the mount
    // Y: tap for a dog trick, hold for the next partial shift.
    const yb = b(3);
    if (yb && !padY.down) { padY.down = true; padY.start = nowMs; padY.fired = false; }
    if (yb && !padY.fired && nowMs - padY.start > 500) { pressed.shiftCycle = true; padY.fired = true; }
    if (!yb && padY.down) { padY.down = false; if (!padY.fired) pressed.dogTrick = true; }
    // Menu: tap to change character, hold to reset.
    const menu = b(9);
    if (menu && !padMenu.down) { padMenu.down = true; padMenu.start = nowMs; padMenu.fired = false; }
    if (menu && !padMenu.fired && nowMs - padMenu.start > 600) { pressed.reset = true; padMenu.fired = true; }
    if (!menu && padMenu.down) { padMenu.down = false; if (!padMenu.fired) pressed.playAs = true; }
    if (edge(5)) pressed.roll = true;                    // RB: roll, or the mount's dash
    // LB: tap to call the ocelot, hold to transform.
    const lb = b(4);
    if (lb && !padLB.down) { padLB.down = true; padLB.start = nowMs; padLB.fired = false; }
    if (lb && !padLB.fired && nowMs - padLB.start > 500) { pressed.morph = true; padLB.fired = true; }
    if (!lb && padLB.down) { padLB.down = false; if (!padLB.fired) pressed.call = true; }
    if (edge(12)) { if (LOCK.target || pickLock()) pressed.lock = true; else pressed.emote = 0; }   // d-pad up: lock on (with someone near), else the first emote; d-pad: the first four emotes
    if (edge(15)) { if (MOD.items && ITEMS.carried.length) pressed.itemNext = true; else pressed.emote = 1; }   // d-pad right: next item, if she has any
    if (edge(13)) pressed.emote = 2;
    if (edge(14)) pressed.emote = 3;
    if (edge(11)) { if (MOD.stretch && stretchOn()) pressed.stilts = true; else pressed.emoteNext = true; }   // right stick click: stilts (stretch) or the next emote
    if (out.mx || out.my || out.lx || out.ly || gp.buttons.some((x) => x.pressed)) setDevice('pad');
    if (!SFX.ctx || SFX.ctx.state !== 'running') if (gp.buttons.some((x) => x.pressed)) audioUnlock();   // controller players start the sound too (where the browser allows it)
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
    input.lb = pad.lb; input.rb = pad.rb;
    for (const n in pressed) { input[n] = pressed[n]; pressed[n] = false; }
  }

  /* ---------------------------------------------------------------- SOUND
     Synthesised with Web Audio, so the kit ships no files; a game can swap any sound for its own recordings
     (kit.sound, or `sounds` in the config). Sounds with a position come from where they happen: louder near, panned
     left and right, muffled behind walls and between indoors and out. Footsteps, landings and impacts change with the
     surface (concrete, wood, metal, grass, gravel, water) and with the weight of whatever makes them.
     It starts after your first key, click or tap. M mutes. */
  const SFX = { ctx: null, master: null, noise: null, on: true, bus: null, files: {}, pending: [], volume: 0.6 };
  try { SFX.on = localStorage.getItem('greybox-sound') !== 'off'; } catch (err) { /* storage blocked */ }
  function audioUnlock() {
    if (!SFX.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        SFX.ctx = new AC();
        SFX.master = SFX.ctx.createGain(); SFX.master.gain.value = SFX.volume; SFX.master.connect(SFX.ctx.destination);
        const n = SFX.ctx.createBuffer(1, SFX.ctx.sampleRate, SFX.ctx.sampleRate), d = n.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        SFX.noise = n;
        for (const f of SFX.pending.splice(0)) f();   // sound files that arrived before audio could start
      } catch (err) { SFX.ctx = null; return; }
    }
    if (SFX.ctx.state === 'suspended') SFX.ctx.resume().catch(() => {});
  }
  window.addEventListener('pointerdown', audioUnlock, true);
  window.addEventListener('keydown', audioUnlock, true);
  function envelope(g, t0, dur, vol) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }
  function tone(f0, f1, dur, type, vol, delay) {
    const c = SFX.ctx, t0 = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    envelope(g, t0, dur, vol);
    o.connect(g); g.connect(SFX.bus || SFX.master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function hiss(dur, vol, filter, f0, f1, delay) {
    const c = SFX.ctx, t0 = c.currentTime + (delay || 0), src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = SFX.noise; src.loop = true;
    f.type = filter; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    envelope(g, t0, dur, vol);
    src.connect(f); f.connect(g); g.connect(SFX.bus || SFX.master);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.02);
  }
  // Where a sound comes from: a panner (and a muffling filter when a wall or the building's shell is in the way).
  const sndV = new T.Vector3();
  function spatial(pos) {
    if (!SFX.ctx) return false;   // audio not started yet (no key, click or tap so far)
    if (!pos) return null;
    const c = SFX.ctx, lp = camera.position, d = sndV.set(pos.x, pos.y, pos.z).distanceTo(lp);
    if (d > 90) return false;   // too far to hear
    const pan = c.createPanner();
    pan.panningModel = typeof QL !== 'undefined' && QL.tier === 'high' ? 'HRTF' : 'equalpower';
    pan.distanceModel = 'inverse'; pan.refDistance = 3; pan.rolloffFactor = 1.1; pan.maxDistance = 90;
    if (pan.positionX) { pan.positionX.value = pos.x; pan.positionY.value = pos.y; pan.positionZ.value = pos.z; } else pan.setPosition(pos.x, pos.y, pos.z);
    pan.connect(SFX.master);
    const inside = typeof INSIDE !== 'undefined' && INSIDE, there = inside && pos.x > inside.x0 && pos.x < inside.x1 && pos.z > inside.z0 && pos.z < inside.z1;
    const blocked = (inside && !there) || (d > 2 && d < 45 && !lineClear(sndV.clone().setY(pos.y + 0.3), lp));
    if (!blocked) return pan;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 0.5;
    const g = c.createGain(); g.gain.value = 0.55;
    f.connect(g); g.connect(pan);
    return f;
  }
  function updateListener() {   // the ears are the camera's
    if (!SFX.ctx) return;
    const L = SFX.ctx.listener, p = camera.position, f = sndV.set(0, 0, -1).applyQuaternion(camera.quaternion), u = new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    if (L.positionX) {
      const t = SFX.ctx.currentTime;
      L.positionX.setValueAtTime(p.x, t); L.positionY.setValueAtTime(p.y, t); L.positionZ.setValueAtTime(p.z, t);
      L.forwardX.setValueAtTime(f.x, t); L.forwardY.setValueAtTime(f.y, t); L.forwardZ.setValueAtTime(f.z, t);
      L.upX.setValueAtTime(u.x, t); L.upY.setValueAtTime(u.y, t); L.upZ.setValueAtTime(u.z, t);
    } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); }
  }
  // A game's own recordings: kit.sound('step:grass', ['sounds/grass1.ogg', 'sounds/grass2.ogg'], { volume, vary }).
  function loadSound(name, srcs, opts) {
    srcs = Array.isArray(srcs) ? srcs : [srcs];
    const entry = SFX.files[name] = { buffers: [], volume: (opts && opts.volume) || 1, vary: opts && opts.vary !== undefined ? opts.vary : 0.06 };
    return Promise.all(srcs.map((src) => (src instanceof ArrayBuffer ? Promise.resolve(src) : fetch(src).then((r) => { if (!r.ok) throw new Error(src + ': ' + r.status); return r.arrayBuffer(); }))
      .then((buf) => new Promise((res, rej) => {
        const decode = () => SFX.ctx.decodeAudioData(buf, (b) => { entry.buffers.push(b); res(b); }, rej);
        if (SFX.ctx) decode(); else SFX.pending.push(decode);
      }))))
      .catch((err) => { console.warn('greybox kit.sound ' + name + ':', err.message || err, location.protocol === 'file:' ? '(serve the folder to load files)' : ''); });
  }
  function playFile(entry, k, pos) {
    const c = SFX.ctx, src = c.createBufferSource(), g = c.createGain();
    src.buffer = entry.buffers[Math.floor(Math.random() * entry.buffers.length)];
    src.playbackRate.value = 1 + (Math.random() * 2 - 1) * entry.vary;
    g.gain.value = entry.volume * k;
    src.connect(g); g.connect(SFX.bus || SFX.master); src.start();
  }
  const fileFor = (...names) => { for (const n of names) { const e = n && SFX.files[n]; if (e && e.buffers.length) return e; } return null; };
  function sfx(name, k, pos) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    k = k === undefined ? 1 : k;
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor(name);
      if (file) playFile(file, k, pos); else synth(name, k);
    } finally { SFX.bus = null; }
  }
  function synth(name, k) {
    switch (name) {
      case 'step': hiss(0.07, 0.05 * k, 'lowpass', 900, 400); break;
      case 'pawstep': hiss(0.04, 0.025 * k, 'lowpass', 2000, 1000); break;
      case 'thud': hiss(0.14, 0.12 * k, 'lowpass', 260, 110); break;
      case 'jump': tone(260, 440, 0.12, 'triangle', 0.06 * k); break;
      case 'land': hiss(0.16, 0.05 + 0.12 * k, 'lowpass', 420, 140); break;
      case 'splash': hiss(0.5, 0.15 * k, 'bandpass', 2000, 450); break;
      case 'bark': tone(600, 380, 0.09, 'sawtooth', 0.05); hiss(0.07, 0.04, 'bandpass', 1400, 900); tone(560, 360, 0.08, 'sawtooth', 0.04, 0.15); break;
      case 'roar': tone(130, 70, 1.2, 'sawtooth', 0.08); hiss(1.1, 0.08, 'lowpass', 800, 200); break;
      case 'flap': hiss(0.2, 0.06 * k, 'lowpass', 520, 160); break;
      case 'ring': [880, 1175, 1568].forEach((f, i) => tone(f, f * 1.01, 0.28, 'sine', 0.06, i * 0.07)); break;
      case 'flag': tone(660, 662, 0.12, 'triangle', 0.07); tone(990, 992, 0.28, 'triangle', 0.07, 0.1); break;
      case 'all': [523, 659, 784, 1047].forEach((f, i) => tone(f, f * 1.01, 0.35, 'triangle', 0.07, i * 0.12)); break;
      case 'throw': hiss(0.25, 0.05, 'highpass', 600, 2600); break;
      case 'bounce': tone(720, 480, 0.06, 'sine', 0.05 * k); break;
      case 'whoosh': hiss(0.3, 0.06, 'bandpass', 380, 1500); break;
      case 'whistle': tone(1400, 2300, 0.18, 'sine', 0.05); tone(2300, 1700, 0.25, 'sine', 0.05, 0.2); break;
      case 'zip': hiss(0.7, 0.05, 'bandpass', 900, 2400); tone(300, 620, 0.7, 'sawtooth', 0.012); break;
      case 'grab': tone(220, 170, 0.06, 'square', 0.025); break;
      case 'click': tone(1200, 1200, 0.03, 'square', 0.02); break;
      case 'morph': tone(lerp(900, 300, clamp(k, 0, 1.5) / 1.5), lerp(300, 1100, clamp(k, 0, 1.5) / 1.5), 1.1, 'sine', 0.06);
        tone(1320, 2640, 1.0, 'triangle', 0.015, 0.1); hiss(1.1, 0.04, 'highpass', 3000, 7000); break;
      case 'stretch': tone(180, 620, 0.22, 'sawtooth', 0.025 * k); tone(240, 820, 0.2, 'sine', 0.04 * k); break;
      case 'snap': tone(900, 300, 0.07, 'square', 0.03 * k); hiss(0.05, 0.06 * k, 'highpass', 2000, 900); break;
      case 'pop': hiss(0.09, 0.14 * k, 'bandpass', 1800, 600); tone(500, 120, 0.08, 'sine', 0.07 * k); break;
      case 'creak': tone(140, 190, 0.32, 'sawtooth', 0.02 * k); tone(150, 120, 0.28, 'square', 0.008 * k, 0.05); break;
      case 'clang': tone(420, 400, 0.6, 'triangle', 0.07 * k); tone(1130, 1100, 0.45, 'sine', 0.035 * k); hiss(0.08, 0.08 * k, 'highpass', 3000, 1200); break;
      case 'crack': for (let i = 0; i < 4; i++) hiss(0.035, 0.09 * k, 'highpass', 2600, 1100, i * 0.07 + Math.random() * 0.03); tone(190, 80, 0.12, 'square', 0.025 * k, 0.05); break;
      case 'honk': tone(392, 392, 0.22, 'square', 0.03); tone(494, 494, 0.22, 'square', 0.025); tone(392, 392, 0.3, 'square', 0.03, 0.28); tone(494, 494, 0.3, 'square', 0.025, 0.28); break;
      case 'squeak': tone(2600, 3400, 0.07, 'sine', 0.05); tone(2900, 3600, 0.06, 'sine', 0.04, 0.1); break;
      case 'bonk': tone(240, 90, 0.2, 'sine', 0.12 * k); hiss(0.15, 0.1 * k, 'lowpass', 600, 150); break;
      case 'skid': hiss(0.38, 0.06, 'bandpass', 2600, 700); break;
      case 'boing': tone(180, 520, 0.3, 'sine', 0.08); tone(90, 260, 0.3, 'triangle', 0.04); break;
      case 'clack': tone(1600, 1100, 0.04, 'square', 0.03 * k); hiss(0.05, 0.04 * k, 'highpass', 2500, 1500); break;
      case 'thunk': hiss(0.12, 0.09 * k, 'lowpass', 380, 140); tone(140, 90, 0.1, 'sine', 0.06 * k); break;
      case 'kick': hiss(0.06, 0.07 * k, 'lowpass', 900, 300); tone(320, 180, 0.06, 'sine', 0.05 * k); break;
      case 'hiss': hiss(0.7, 0.07, 'highpass', 3000, 5000); break;
      case 'screech': tone(1900, 1300, 0.5, 'sawtooth', 0.04); tone(2400, 1600, 0.45, 'square', 0.015, 0.05); break;
    }
  }
  function toggleSound() {
    SFX.on = !SFX.on;
    try { localStorage.setItem('greybox-sound', SFX.on ? 'on' : 'off'); } catch (err) { /* storage blocked */ }
    $('bSound').textContent = SFX.on ? 'Sound: on' : 'Sound: off';
    if (SFX.on) { audioUnlock(); sfx('click'); }
  }


  // ---- surfaces, weight, footsteps, landings, impacts
  const SURF_REGIONS = [];   // floor areas that are not concrete: { x0, z0, x1, z1, surface } (kit.surface)
  function surfaceAt(x, y, z) {
    if (typeof inLake === 'function' && inLake(x, z) && y < WATER_Y + 0.35) return 'water';
    let best = null, top = -Infinity;
    for (const s of solids) {
      if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
      const t = topAt(s, x, z);
      if (t <= y + 0.25 && t > top) { top = t; best = s; }
    }
    if (best && top > -0.05) return best.surface || (best.prop ? 'wood' : best.rootWall ? 'wood' : 'concrete');
    for (const r of SURF_REGIONS) if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1 && (r.y0 === undefined || y >= r.y0) && (r.y1 === undefined || y <= r.y1)) return r.surface;
    return 'concrete';
  }
  // Weight in hero units (an adult human is 1): lower and louder as it goes up.
  const wPitch = (w) => clamp(Math.pow(w, -0.2), 0.55, 1.8), wVol = (w) => clamp(Math.pow(w, 0.35), 0.3, 2.2);
  function stepSynth(surface, k, pf, paw) {
    const d = paw ? 0.6 : 1;
    switch (surface) {
      case 'wood': tone(190 * pf, 140 * pf, 0.08 * d, 'triangle', 0.045 * k); hiss(0.05 * d, 0.03 * k, 'bandpass', 900 * pf, 600 * pf); break;
      case 'metal': tone(520 * pf, 505 * pf, 0.2 * d, 'triangle', 0.028 * k); tone(1340 * pf, 1320 * pf, 0.13 * d, 'sine', 0.013 * k); hiss(0.04 * d, 0.04 * k, 'highpass', 3000, 1500); break;
      case 'grass': hiss(0.13 * d, 0.035 * k, 'bandpass', 2600 * pf, 1500 * pf); hiss(0.05 * d, 0.02 * k, 'lowpass', 400 * pf, 200 * pf); break;
      case 'gravel': for (let i = 0; i < 4; i++) hiss(0.022 * d, 0.04 * k, 'bandpass', (2600 + Math.random() * 2200) * pf, 1400 * pf, i * 0.013 + Math.random() * 0.01); break;
      case 'water': hiss(0.2 * d, 0.06 * k, 'bandpass', 1500 * pf, 600 * pf); tone(420 * pf, 760 * pf, 0.06, 'sine', 0.02 * k, 0.03); break;
      default: hiss(0.065 * d, 0.05 * k, 'lowpass', 1400 * pf, 500 * pf); tone(130 * pf, 90 * pf, 0.045 * d, 'sine', 0.022 * k);   // concrete
    }
  }
  // A footfall at pos: weight in hero units, pace 0 (walk) .. 1 (sprint), paw for animals.
  function footstep(pos, weight, pace, paw) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    const surface = surfaceAt(pos.x, pos.y + 0.05, pos.z), w = weight || 1, k = (0.55 + 0.6 * (pace || 0)) * wVol(w), pf = wPitch(w);
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor((paw ? 'paw:' : 'step:') + surface, paw ? 'paw' : 'step');
      if (file) playFile(file, k, pos);
      else { stepSynth(surface, k, pf, paw); if (w > 4) tone(70 * pf, 40, 0.16, 'sine', 0.05 * Math.min(2, w / 6)); }   // the big ones shake the ground
    } finally { SFX.bus = null; }
  }
  // Landing from a fall: impact speed (m/s down), weight.
  function landSound(pos, impact, weight) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    const surface = surfaceAt(pos.x, pos.y + 0.05, pos.z), w = weight || 1, hard = clamp((impact - 3) / 10, 0, 1.5), k = (0.6 + hard) * wVol(w), pf = wPitch(w);
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor('land:' + surface, 'land');
      if (file) { playFile(file, k, pos); return; }
      stepSynth(surface, k, pf); stepSynth(surface, k * 0.8, pf * 0.95);
      tone(110 * pf, 55 * pf, 0.14 + 0.1 * hard, 'sine', (0.05 + 0.06 * hard) * wVol(w));   // the body's weight arriving
      if (hard > 0.6) hiss(0.18, 0.08 * hard, 'lowpass', 380 * pf, 120 * pf);
      if (surface === 'metal' && hard > 0.3) tone(300 * pf, 290 * pf, 0.6, 'triangle', 0.04 * hard);
      if (surface === 'wood' && hard > 0.3) tone(95 * pf, 80 * pf, 0.3, 'triangle', 0.05 * hard);
    } finally { SFX.bus = null; }
  }
  // Something hitting something: speed (m/s), mass (kg-ish), material of the thing: wood, metal, ball, heavy, body, soft.
  function impactSound(pos, speed, mass, material) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running' || speed < 1) return;
    const k = clamp(speed / 8, 0.15, 1.3) * clamp(Math.pow(mass || 1, 0.3), 0.4, 2), pf = clamp(Math.pow(mass || 1, -0.15), 0.6, 1.6);
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor('impact:' + material, 'impact');
      if (file) { playFile(file, k, pos); return; }
      switch (material) {
        case 'wood': tone(240 * pf, 160 * pf, 0.1, 'triangle', 0.06 * k); hiss(0.08, 0.07 * k, 'bandpass', 1000 * pf, 500 * pf); break;
        case 'metal': tone(700 * pf, 680 * pf, 0.45, 'triangle', 0.05 * k); tone(1870 * pf, 1850 * pf, 0.3, 'sine', 0.02 * k); hiss(0.05, 0.06 * k, 'highpass', 3500, 1800); break;
        case 'ball': tone(520 * pf, 380 * pf, 0.07, 'sine', 0.06 * k); break;
        case 'heavy': tone(90 * pf, 50 * pf, 0.25, 'sine', 0.12 * k); hiss(0.18, 0.1 * k, 'lowpass', 300, 100); break;
        case 'body': tone(150 * pf, 70 * pf, 0.16, 'sine', 0.09 * k); hiss(0.12, 0.08 * k, 'lowpass', 700, 180); break;
        default: hiss(0.1, 0.07 * k, 'lowpass', 600 * pf, 200 * pf);
      }
    } finally { SFX.bus = null; }
  }
  // A slide or skid along the ground, by surface.
  function scrapeSound(pos, k) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    const surface = surfaceAt(pos.x, pos.y + 0.05, pos.z), f = { metal: 3200, wood: 1300, grass: 2400, gravel: 2800, water: 1200 }[surface] || 2000;
    const bus = spatial(pos);
    if (bus === false || !SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    SFX.bus = bus;
    try { const file = fileFor('scrape:' + surface, 'scrape'); if (file) playFile(file, k, pos); else { hiss(0.38, 0.06 * k, 'bandpass', f * 1.3, f * 0.35); if (surface === 'metal') tone(900, 700, 0.35, 'sawtooth', 0.01 * k); } }
    finally { SFX.bus = null; }
  }
  const heroWeight = () => HERO_K * HERO_K * HERO_K * HERO_W;
  /* ---------------------------------------------------------------- PLAYER */
  const newPlayer = () => ({ pos: new T.Vector3(), vel: new T.Vector3(), yaw: 0, grounded: true, crouch: false, wantCrouch: false,
              swim: false, climb: null, mantle: null, climbCool: 0, visY: 0, coyote: 0, jumpBuffer: 0,
              act: null, idleT: 0, narrow: false, zip: null, zipCool: 0, carry: null,
              jumpKind: 'stand', lead: 1, airJumps: 1, airT: 0, sprintT: 0, walkMode: false, teeter: false,
              brace: 0, pushT: 0, vault: null, form: 'human', formCr: null });
  let P = newPlayer();   // swapped for player two's state while player two moves (TWO PLAYERS)
  // Camera-relative stick direction, shared by everyone you can control.
  function camIntent() {
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    const wx = fx * input.my + rx * input.mx, wz = fz * input.my + rz * input.mx;
    return { wx, wz, mag: Math.min(1, Math.hypot(wx, wz)), run: input.sprint, jump: input.jump, up: input.up, down: input.down };
  }
  // act: what the body is busy with. { type: 'roll' | 'flip' | 'slide' | 'walljump' | 'emote', t, dur, name }
  const EMOTES = ['wave', 'cheer', 'sit', 'dance', 'point', 'bow', 'lie', 'tpose', 'mine', 'shoulders', 'fan', 'lounge', 'command'];   // 1-9; the last is in the Emote cycle only
  const EMOTE_LABEL = { wave: 'Wave', cheer: 'Cheer', sit: 'Sit', dance: 'Dance', point: 'Point', bow: 'Bow', lie: 'Lie down', tpose: 'T-pose',
                        mine: 'My pose', shoulders: 'Shoulder roll', fan: 'Fan dance', lounge: 'Lounge', command: 'Command', pet: 'Pet', throw: 'Throw', pant: 'Catching breath' };
  const EMOTE_DUR = { pant: 2.4, wave: 2.6, cheer: 2.2, point: 2.6, bow: 2.2, stretch: 3, lookHand: 2.6, shrug: 1.8, shoulders: 2.8, fan: 5.4, command: 1.8, pet: 2.6, throw: 0.55 };   // others hold until you move
  // Poses saved in pose mode, by character. The skeleton's plays as emote 9, the ocelot's as its emote 7.
  const SAVED = { human: null, ocelot: null, shiba: null };
  for (const k of Object.keys(SAVED)) { try { SAVED[k] = JSON.parse(localStorage.getItem('greybox-pose-' + k) || 'null'); } catch (err) { /* storage blocked */ } }
  const FIDGETS = ['stretch', 'lookHand', 'shrug', 'shoulders'];
  const SWIM_FLOAT = 1.35;   // a swimmer's feet sit this far below the surface; head and shoulders stay out
  const cam = { yaw: Math.PI, pitch: 0.32, dist: TUNE.camDist, target: new T.Vector3(0, 1.2, 0), idle: 0, shake: 0 };

  function spawn() {
    if (RESPAWN.at) { P.pos.copy(RESPAWN.at); P.yaw = RESPAWN.yaw; } else { P.pos.set(0, 0, 0); P.yaw = 0; }   // back at the last checkpoint
    P.vel.set(0, 0, 0); P.visY = P.pos.y; P.crouch = P.wantCrouch = P.swim = false; P.grounded = true;
    P.climb = P.mantle = P.act = P.zip = P.vault = P.hang = P.wallrun = P.pole = P.bar = null; P.air = 1; P.idleT = 0; P.sprintT = 0;
    if (typeof RD !== 'undefined') { RD.on = false; RD.from = null; }
    cam.yaw = Math.PI; cam.pitch = 0.32;
  }

  const lowAct = () => P.act && (P.act.type === 'roll' || P.act.type === 'slide' || P.act.type === 'bonk' || P.act.type === 'vault');
  const bodyH = () => (P.swim ? 0.8 : P.act && (P.act.type === 'roll' || P.act.type === 'slide') ? 0.9 : P.crouch ? TUNE.crouchH : TUNE.standH);   // a swimmer lies flat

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
        if (SKIP_THIN && Math.min(s.x1 - s.x0, s.z1 - s.z0) < 0.25) continue;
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
    let g = inLake(b.pos.x, b.pos.z) || inPit(b.pos.x, b.pos.z) ? -100 : 0;   // the lake bed is a solid, so the open floor stops at its rim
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
      if (s.prop && P.grounded) continue;   // walking into a crate pushes it; jump to climb onto it
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);   // face normal
      if (dx * nx + dz * nz > -0.5) continue;                                                     // must push into it
      const rise = s.y1 - P.pos.y;
      const crawl = !s.climb && !s.prop && !P.grounded && stretchOn() && handsFree() && !gripOn();   // stretch: jump at any wall to crawl it
      if ((s.climb || (gripOn() && !s.prop) || crawl) && !P.swim && rise > 1.0 && s.y0 <= P.pos.y + 0.5) {   // gecko grip: any wall
        P.climb = { s, nx, nz, phase: 0, stretchy: crawl };
        sfx('grab');
        P.vel.set(0, 0, 0); P.crouch = P.wantCrouch = false;
        return true;
      }
      const reach = P.swim ? TUNE.reach : P.grounded ? TUNE.vault : TUNE.reach + 0.35 * HERO_K;   // in the air, arms up: fingertips reach further
      if (rise > TUNE.step && rise <= reach && (P.grounded || P.swim || P.vel.y < 3)) {
        if (!P.grounded && !P.swim && !s.prop && rise > 1.35 * HERO_K && s.y1 - s.y0 > 0.5) { startHang(s, nx, nz); return true; }   // a high ledge: catch it and hang
        if (!headroom(s, nx0 - nx * 0.35, nz0 - nz * 0.35)) continue;
        startMantle(nx0 - nx * 0.35, s.y1, nz0 - nz * 0.35, Math.atan2(-nx, -nz));
        return true;
      }
    }
    return false;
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
    sfx('grab', 1, P.pos); cam.shake = Math.max(cam.shake, 0.05);
  }
  function placeOnFace(h) {
    const s = h.s, R = TUNE.radius;
    if (h.nx) { P.pos.z = clamp(P.pos.z, s.z0 + 0.25, s.z1 - 0.25); P.pos.x = (h.nx > 0 ? s.x1 : s.x0) + h.nx * R; }
    else { P.pos.x = clamp(P.pos.x, s.x0 + 0.25, s.x1 - 0.25); P.pos.z = (h.nz > 0 ? s.z1 : s.z0) + h.nz * R; }
  }
  function updateHang(dt) {
    const h = P.hang, s = h.s;
    h.t += dt;
    const fx = -h.nx, fz = -h.nz, rx = -fz, rz = fx;   // facing the wall; rx, rz = her right
    const side = input.mx * 1.2;
    P.pos.x += rx * side * dt; P.pos.z += rz * side * dt;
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
  const POLES = [], BARS = [];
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
    if (m.t >= 1) { P.mantle = null; P.grounded = true; P.vel.set(0, 0, 0); }
  }
  function updateClimb(dt) {
    const c = P.climb, s = c.s, R = TUNE.radius;
    const fx = -c.nx, fz = -c.nz, rx = -fz, rz = fx;   // facing the wall; rx, rz = your right
    const fast = c.stretchy ? 1.7 : 1, up = input.my * TUNE.climbUp * fast, side = input.mx * TUNE.climbSide * fast;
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
      const e = SHIFT.k.tail > 0.6 ? 0.2 : 0;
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
    P.pos.copy(z.line.A).addScaledVector(z.line.dir, z.s); P.pos.y -= HANG;
    P.vel.copy(z.line.dir).multiplyScalar(z.v);
    P.yaw = Math.atan2(z.line.dir.x, z.line.dir.z);
    P.visY = P.pos.y; P.grounded = false;
    if (z.s >= z.line.len - 0.3 || input.jump || input.crouch) {   // let go
      if (input.jump) P.vel.y = 4.5;
      P.zip = null; P.zipCool = 0.6;
    }
  }
  function tryZip() {
    const hands = v3.set(P.pos.x, P.pos.y + HANG, P.pos.z);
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
    if (LOCK.invuln > 0) return;   // mid-dodge: it misses
    if (MOD.items && blockKnock(dx, dz, heavy)) return;   // a raised shield or a guard took it
    const l = Math.hypot(dx, dz) || 1;
    dx /= l; dz /= l;
    if (P.carry) dropProp(false);
    if (heavy) {   // knocked flat: the body goes limp and the physics takes over
      if (hitRagdoll(dx * 3.5 + P.vel.x * 0.2, 2.2, dz * 3.5 + P.vel.z * 0.2, 3) === 'ragdoll') { sfx('bonk', 1, P.pos); say('Oof!', nodes.head); cam.shake = 0.35; }
      return;
    }
    P.yaw = Math.atan2(-dx, -dz);   // face what hit you, so you fall away from it
    P.act = { type: 'bonk', heavy, t: 0, dur: heavy ? 2.4 : 0.6 };
    P.vel.set(dx * (heavy ? 3 : 2), heavy ? 2.5 : 0, dz * (heavy ? 3 : 2));
    if (heavy) P.grounded = false;
    sfx('bonk', heavy ? 1 : 0.5, P.pos);
    say(heavy ? 'Oof!' : 'Ow!', nodes.head);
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
      if (lx !== inWorldX(lx, R) || lz !== inWorldZ(lz, R)) continue;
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
    for (const p of PROPS) {
      if (p.carried) continue;
      const size = p.r || Math.max(p.hx, p.hz), top = p.pos.y + (p.hy || p.r) * 2;
      if (Math.hypot(p.pos.x - cx, p.pos.z - cz) > size + 0.5 || p.pos.y > P.pos.y + 1 || top < P.pos.y) continue;
      if (p.solid) { const v = 5.5 / p.k.mass; p.vel.x += fx * v; p.vel.z += fz * v; }
      else if (p.kind === 'beachball') p.vel.set(fx * 13, 5, fz * 13);
      else { p.vel.x += fx * 6; p.vel.z += fz * 6; }
      hit = true;
    }
    for (const tp of TOPPLE) if (tp.state === 'up' && Math.hypot(tp.base.x - cx, tp.base.z - cz) < 0.7) { toppleStart(tp, fx, fz, 4); hit = true; }
    if (!DOG.aboard && Math.hypot(DOG.pos.x - cx, DOG.pos.z - cz) < 1 && DOG.grounded) { DOG.vel.y = 4.5; bark(); }   // it hops out of the way
    for (const p of PEDS) if (!p.off && p.state !== 'down' && Math.hypot(p.pos.x - cx, p.pos.z - cz) < 0.75 && Math.abs(p.pos.y - P.pos.y) < 1) { knockPed(p, fx * 5, 3, fz * 5); hit = true; }
    for (const d of DRONES) if (d.alive && Math.hypot(d.pos.x - cx, d.pos.z - cz) < 0.9 && d.pos.y - P.pos.y < 2) { droneBreak(d); hit = true; }
    for (const B of LK.breaks) if (!B.broken && Math.hypot(clamp(cx, B.solid.x0, B.solid.x1) - cx, clamp(cz, B.solid.z0, B.solid.z1) - cz) < 0.45 && B.solid.y0 < P.pos.y + 1) { damageBreakable(B, 6, P.pos); hit = true; }
    for (const s of LK.switches) if (Math.hypot(s.x - cx, s.z - cz) < 0.8) { flipSwitch(s); hit = true; }
    sfx(hit ? 'kick' : 'whoosh', 0.8);
  }

  function updatePlayer(dt) {
    if (input.reset || P.pos.y < -20) spawn();
    if (P.carry && (P.swim || P.climb || P.zip || P.mantle)) dropProp(false);   // you need your hands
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
    if (P.tailHang) return updateTailHang(dt);
    if (input.crouch && !P.grounded && tryTailHang()) return;
    if (input.flop && !P.swim && !P.carry) {   // go limp on purpose
      const f = Math.hypot(P.vel.x, P.vel.z) < 1 ? 1.5 : 0;
      startRagdoll(P.vel.x + Math.sin(P.yaw) * f, P.grounded ? 1 : P.vel.y, P.vel.z + Math.cos(P.yaw) * f, -1.5);
      say('Whoa', nodes.head);
      return;
    }
    if (input.walk) { P.walkMode = !P.walkMode; toast(P.walkMode ? 'Walking' : 'Jogging'); }

    // Emotes: a number key / d-pad picks one, the emote button steps through them.
    let ei = typeof input.emote === 'number' ? input.emote : -1;
    if (input.emoteNext) ei = (EMOTES.indexOf(P.act && P.act.name) + 1) % EMOTES.length;
    if (EMOTES[ei] === 'mine' && !SAVED.human) {
      if (input.emoteNext) ei = (ei + 1) % EMOTES.length;   // cycling: skip it
      else { toast('Save a pose in pose mode first (P)'); ei = -1; }
    }
    if (ei >= 0 && ei < EMOTES.length && P.grounded && !P.swim && !lowAct()) {
      P.act = { type: 'emote', name: EMOTES[ei], t: 0 };
      toast(EMOTE_LABEL[EMOTES[ei]]);
      input.crouch = false;
    }
    const knocked = P.act && P.act.type === 'bonk';

    // Crouch toggles; you stay down while something is overhead. Crouch while sprinting slides instead.
    if (input.crouch && !P.swim && !knocked) {
      const sp = Math.hypot(P.vel.x, P.vel.z);
      if (P.grounded && sp > 5 && !P.wantCrouch && !lowAct()) {
        P.act = { type: 'slide', t: 0, dur: 0.85, v0: sp };
        sfx('whoosh');
        P.vel.x *= 8.5 / sp; P.vel.z *= 8.5 / sp;
      } else P.wantCrouch = !P.wantCrouch;
    }
    P.crouch = !P.swim && (P.wantCrouch || !canStand());

    // Move relative to the camera.
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    const wx = fx * input.my + rx * input.mx, wz = fz * input.my + rz * input.mx;
    const mag = Math.min(1, Math.hypot(wx, wz));
    const sp0 = Math.hypot(P.vel.x, P.vel.z);
    // Sprinting keeps building speed for a couple of seconds.
    P.sprintT = input.sprint && sp0 > 5.5 && P.grounded ? P.sprintT + dt : Math.max(0, P.sprintT - dt * 0.5);
    let top = P.swim ? (input.sprint ? 3.2 : 2.2) : P.crouch ? TUNE.crouchSpeed
      : input.sprint ? lerp(TUNE.sprint, TUNE.sprintMax, clamp((P.sprintT - 1) / 1.5, 0, 1))
      : P.walkMode ? TUNE.walk : TUNE.jog;
    top *= 1 - 0.6 * (anim.land || 0);   // a hard landing slows you for a moment
    if (!P.swim && !P.crouch) top *= (1 + 0.22 * shiftK('legs')) * STRETCH.stride;   // cat legs run faster; so do stilts
    if (P.glide) top = TUNE.glideSpeed * 0.9;
    const rate = P.grounded ? 12 : P.swim ? 4 : 3;
    // Slopes: running downhill speeds her up, uphill slows her, and a steep slope pulls her down it.
    P.slope = 0;
    if (P.grounded && !P.swim && !P.climb) {
      const e = 0.3, gAt = (x, z) => { probe.pos.set(x, P.pos.y + 0.4, z); return groundBelow(probe, 0.01, 0.8); };
      const gx = (gAt(P.pos.x + e, P.pos.z) - gAt(P.pos.x - e, P.pos.z)) / (2 * e), gz = (gAt(P.pos.x, P.pos.z + e) - gAt(P.pos.x, P.pos.z - e)) / (2 * e);
      if (Math.abs(gx) + Math.abs(gz) > 0.05 && Math.abs(gx) < 1.5 && Math.abs(gz) < 1.5) {
        const along = sp0 > 0.5 ? (P.vel.x * gx + P.vel.z * gz) / sp0 : 0;   // + uphill, - downhill
        P.slope = along;
        top *= clamp(1 - 1.2 * along, 0.55, 1.6);
        if (!lowAct()) { P.vel.x -= gx * 2.2 * dt; P.vel.z -= gz * 2.2 * dt; }
      }
    }

    // Q / RB / ROLL: roll on the ground (in the move direction), flip in the air, kick when standing still.
    const kickNow = input.kick || (input.roll && mag < 0.2 && sp0 < 0.5 && P.grounded);
    if (kickNow && P.grounded && !P.swim && !lowAct() && !P.carry) { P.act = { type: 'kick', t: 0, dur: 0.5, hit: false }; }
    else if (input.roll && !P.swim && !lowAct()) {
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
        SHIFT.kick = 1; sfx('whoosh', 0.5);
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
      if (P.act.type === 'netted') netStruggle(dt);
      if (P.act && (P.act.t >= d || cancel)) {
        if (P.act.type === 'skid') P.yaw = Math.atan2(P.act.wx, P.act.wz);
        if (P.act.type === 'slide' && mag > 0.5 && P.grounded) {   // slide to stand: up and running, speed kept
          const sp1 = Math.max(Math.hypot(P.vel.x, P.vel.z), P.act.v0 * 0.85);
          P.vel.x = wx / mag * sp1; P.vel.z = wz / mag * sp1; if (input.sprint) P.sprintT = Math.max(P.sprintT, 1.5);
          P.wantCrouch = false; anim.land = 0;
        }
        const dazed = P.act.type === 'bonk' && P.act.dazed;
        P.act = dazed ? { type: 'dazed', t: 0, dur: 1.5 } : null;   // a big hit: a moment to shake it off
        if (dazed) say('Ugh...', nodes.head);
      }
    }
    // Rolls, slides, skids and knockbacks carry their own speed; a wall jump briefly ignores steering.
    const T0 = P.act && P.act.type;
    const locked = T0 === 'roll' || T0 === 'slide' || T0 === 'walljump' || T0 === 'skid' || T0 === 'bonk' || T0 === 'kick' || T0 === 'stumble' || T0 === 'wallcatch' || T0 === 'dazed' || T0 === 'netted' || T0 === 'heroland' || T0 === 'dodge' || T0 === 'lunge';
    if (locked) {
      const k = Math.exp(-({ slide: 1.6, roll: 0.35, walljump: 0, skid: 7, bonk: P.grounded ? 5 : 0, kick: 10, stumble: 3, wallcatch: 0, dazed: 8, netted: 20, heroland: 20, dodge: 0, lunge: 0 }[T0]) * dt);   // a roll keeps its speed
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
        P.vel.x = damp(P.vel.x, wx * top, steer, dt);
        P.vel.z = damp(P.vel.z, wz * top, steer, dt);
      }
      if (mag > 0.05) {
        const want = Math.atan2(wx, wz);
        let d = want - P.yaw;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        P.yaw += d * (1 - Math.exp(-12 * dt));
      }
    }

    // Stand still long enough and you fidget; stop after a long sprint and you get your breath back.
    const still = P.grounded && !P.act && !P.crouch && mag < 0.05 && Math.hypot(P.vel.x, P.vel.z) < 0.4;
    if (still && P.sprintT > 4) { P.act = { type: 'emote', name: 'pant', t: 0 }; P.sprintT = 0; say('Phew', nodes.head); }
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
        if (crouchJump && stretchOn()) { P.vel.y *= 1.45; STRETCH.spring = 1; sfx('stretch', 0.8, P.pos); }   // stretchy legs: a spring jump
        P.lead = Math.sin(anim.phase) > 0 ? 1 : -1;
        P.grounded = false; P.coyote = 0; P.jumpBuffer = 0; P.airJumps = 1; P.airT = 0;
        sfx('jump');
        if (P.act && (P.act.type === 'slide' || P.act.type === 'kick')) P.act = null;   // slide jump keeps the slide's speed
      }
    } else if (!noJump && P.jumpBuffer > 0 && !P.grounded) {
      const n = wallContact();   // wall jump: kick off whatever wall you are touching
      if (n) {
        P.vel.set(n[0] * 5.5, 6.8, n[1] * 5.5);
        sfx('jump');
        P.yaw = Math.atan2(n[0], n[1]); P.jumpBuffer = 0; P.climbCool = 0.3;
        P.act = { type: 'walljump', t: 0, dur: 0.25 };
      } else if (P.airJumps > 0 && !P.act) {   // double jump
        P.vel.y = TUNE.jumpV * 0.95 * (1 + 0.3 * shiftK('legs')); P.airJumps = 0; P.jumpBuffer = 0;
        if (mag > 0.2) { P.vel.x = wx * Math.max(top, 3); P.vel.z = wz * Math.max(top, 3); P.yaw = Math.atan2(wx, wz); }
        P.act = { type: 'djump', t: 0, dur: 0.5 };
        sfx('jump', 1.3);
      }
    }

    // Things moving fast enough knock you over: thrown crates, balls, a galloping ocelot.
    if (!knocked) {
      for (const pr of PROPS) {
        if (pr.carried) continue;
        const rvx = pr.vel.x - P.vel.x, rvz = pr.vel.z - P.vel.z, rel = Math.hypot(rvx, rvz), size = pr.r || Math.max(pr.hx, pr.hz);
        if (rel < 6 || Math.hypot(pr.pos.x - P.pos.x, pr.pos.z - P.pos.z) > size + TUNE.radius + 0.1) continue;
        if (pr.pos.y > P.pos.y + 1.7 || pr.pos.y + (pr.hy || pr.r) * 2 < P.pos.y) continue;
        if ((P.pos.x - pr.pos.x) * rvx + (P.pos.z - pr.pos.z) * rvz <= 0) continue;   // only if it is coming at you
        knock(rvx, rvz, rel > 9);
        break;
      }
      if (!riding && M.state === 'land' && Math.hypot(M.vel.x, M.vel.z) > 7 && Math.hypot(M.pos.x - P.pos.x, M.pos.z - P.pos.z) < MT.radius + 0.5 &&
          Math.abs(M.pos.y - P.pos.y) < 1.5) knock(M.vel.x, M.vel.z, true);
    }

    // Horizontal move in small steps so fast movement cannot tunnel through thin walls.
    const ox = P.pos.x, oz = P.pos.z, preSp = Math.hypot(P.vel.x, P.vel.z);
    const steps = Math.max(1, Math.ceil(preSp * dt / (TUNE.radius * 0.5)));
    for (let i = 0; i < steps; i++) {
      P.pos.x += P.vel.x * dt / steps; P.pos.z += P.vel.z * dt / steps;
      collideWalls(P, TUNE.radius, bodyH(), TUNE.step);
    }
    const lim = TUNE.radius;   // the perimeter walls are only 3 m tall, so keep everyone inside the arena
    P.pos.x = inWorldX(P.pos.x, lim); P.pos.z = inWorldZ(P.pos.z, lim);
    const moved = dt > 0 ? Math.hypot(P.pos.x - ox, P.pos.z - oz) / dt : preSp;
    P.climbCool = Math.max(0, P.climbCool - dt);
    if (mag > 0.3 && P.grounded && preSp > 3 && !locked && !P.carry && tryVault(wx / mag, wz / mag, preSp)) return;
    if (mag > 0.3 && !P.crouch && !locked && P.climbCool === 0 && tryGrab(wx / mag, wz / mag)) { P.act = null; return; }
    if (mag > 0.3 && P.grounded && P.crouch && !locked && !P.carry && P.climbCool === 0 && tryDropHang(wx / mag, wz / mag)) return;
    if (!P.swim && !locked && !P.carry && (POLES.length || BARS.length) && (!P.grounded || mag > 0.3) && tryPoleOrBar()) return;
    if (!P.grounded && !P.swim && !locked && !P.carry && P.airT > 0.05 && tryWallRun()) return;
    // Ran into a wall: stagger back, or at a sprint, go down. Walking into one, you put your hands on it.
    const blocked = preSp > 0.5 && moved < preSp * 0.35;
    if (blocked && P.grounded && !locked && preSp > TUNE.bonk && !P.swim) knock(-P.vel.x, -P.vel.z, preSp > TUNE.knockdown);   // in the air you wall-jump instead
    P.pushT = Math.max(0, P.pushT - dt);
    P.brace = damp(P.brace, (blocked && mag > 0.3 && !P.act) || P.pushT > 0 ? 1 : 0, 10, dt);

    // Vertical move: gravity (or floating), ceilings, then the ground.
    const wasGrounded = P.grounded;
    const floatY = WATER_Y - SWIM_FLOAT;
    if (P.swim) {
      // At the surface: jump kicks you up and out. Hold crouch to dive, hold jump to swim back up.
      const surf = P.pos.y > floatY - 0.3, under = P.pos.y < floatY - 0.5;
      if (input.jump && surf) { P.vel.y = 7.5; P.swim = false; }
      else if (under && mag > 0.2 && !input.up && !input.down) {   // underwater: swim where the camera looks, up and down too
        const pitch = clamp(-camera.getWorldDirection(probe.pos).y, -1, 1);
        P.vel.y = damp(P.vel.y, -pitch * top * 1.2 * mag, 4, dt);
      } else P.vel.y = damp(P.vel.y, input.down ? -2.5 : (input.up && !surf) ? 2.5 : (under && P.air > 0 ? 0.25 : clamp((floatY - P.pos.y) * 3, -2, 2)), 5, dt);
      // breath: a long dive runs her out of air, then she has to kick for the surface
      const headUnder = P.pos.y + 1.45 * HERO_K < WATER_Y;
      P.air = headUnder ? Math.max(0, P.air - dt / TUNE.breath) : Math.min(1, P.air + dt * 0.8);
      if (P.air <= 0) { P.vel.y = Math.max(P.vel.y, 3); if (!P.gasp) { P.gasp = true; toast('Out of air!'); sfx('splash', 0.4, P.pos); } }
      if (!headUnder && P.gasp) { P.gasp = false; say('Haah!', nodes.head); }
      if (input.roll && under && (P.dashCD || 0) <= 0) {   // a strong stroke: a burst where she faces
        const d = camera.getWorldDirection(probe.pos).clone();
        P.vel.set(d.x * 6, d.y * 6, d.z * 6); P.dashCD = 0.8; sfx('whoosh', 0.8, P.pos);
      }
    } else { P.vel.y -= TUNE.gravity * dt; P.air = Math.min(1, (P.air === undefined ? 1 : P.air) + dt); }
    P.dashCD = Math.max(0, (P.dashCD || 0) - dt);
    if (!P.swim) shiftGlide(wx, wz, mag, dt);
    P.pos.y += P.vel.y * dt;
    hitCeiling(P, TUNE.radius, bodyH());
    const g = groundBelow(P, TUNE.radius, TUNE.step);
    if (!P.swim && inLake(P.pos.x, P.pos.z) && P.pos.y < floatY - 0.1 && P.vel.y <= 0 && g < floatY - 0.1) {
      sfx('splash', clamp(-P.vel.y / 8, 0.3, 1), P.pos);
      P.swim = true; P.vel.y *= 0.3; P.wantCrouch = P.crouch = false;
      if (P.act && P.act.type !== 'emote') P.act = null;
    }
    if (P.swim && (g > floatY + 0.05 || !inLake(P.pos.x, P.pos.z))) P.swim = false;   // waded out up the beach
    if (P.swim) {
      if (P.pos.y < g) P.pos.y = g;
      P.grounded = false; P.airJumps = 1;
    } else {
      const snap = wasGrounded && P.vel.y <= 0 && P.pos.y - g <= TUNE.step + 0.05;   // stick to stairs and ramps going down
      if (P.vel.y <= 0 && (P.pos.y <= g || snap)) {
        if (wasGrounded && P.pos.y - g > 0.12 && Math.hypot(P.vel.x, P.vel.z) > 6.2 && !P.act && Math.random() < TUNE.tripChance) P.tripNow = true;   // sprinting down steps
        if (!wasGrounded) {   // landing: the harder the fall, the deeper the squash
          const soft = 1 + 0.8 * shiftK('legs') + (stretchOn() ? 1.8 : 0);   // cat legs (or stretching legs) soak up big drops
          const impact = -P.vel.y / soft, sp = Math.hypot(P.vel.x, P.vel.z);
          if (landOnBreakable(-P.vel.y)) { P.vel.y *= 0.5; P.pos.y += 0.05; return; }   // straight through it
          if (P.act && (P.act.type === 'flip' || P.act.type === 'walljump' || P.act.type === 'djump')) P.act = null;
          if (impact > 11 && sp > 2 && !P.act) {   // moving: break the fall with a roll
            P.act = { type: 'roll', t: 0, dur: 0.6 };
            P.yaw = Math.atan2(P.vel.x, P.vel.z); P.vel.x *= 1.2; P.vel.z *= 1.2;
            anim.land = 0.15; sfx('whoosh');
          } else if (impact > 15 && !P.act) {   // standing (or tumbling): it puts you on the floor
            startRagdoll(P.vel.x, -impact * 0.25, P.vel.z, 0);
            sfx('bonk', 1, P.pos); impactSound(P.pos, impact, heroWeight() * 60, 'body'); say('Oof!', nodes.head); cam.shake = 0.4;
            return;
          } else {
            anim.land = Math.max(anim.land || 0, clamp((impact - 5) / 9, 0, 1));
            if (impact > 3) landSound(P.pos, impact, heroWeight());
            if (impact > 9.5 && sp < 2.5 && !P.act && !P.carry) {   // a big drop standing still: the hero landing, one knee and a fist down
              P.act = { type: 'heroland', t: 0, dur: 0.85 }; cam.shake = Math.max(cam.shake, 0.3); sfx('thunk', 1, P.pos);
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

  /* ---------------------------------------------------------------- REACTIONS
     Flinch: when something is about to hit her (a car in her lane, the wrecking ball, a thrown crate or ball, the
       galloping ocelot, the spider at a run) she throws her forearms up in front of her face, turns her head and
       shoulders away and dips. It layers over whatever she is doing; it does not stop her.
     Stumbles: a shove from someone walking into her or the dog barging past, tripping when she sprints down steps,
       and wobbling at the lip after landing right on an edge.
     Wall catch: knocked toward a wall, she gets her hands out and catches herself on it instead of going limp.
     Get-ups: after a fall she gets up differently depending on how she landed and how hard: the push-up and sit-up
       from before, rolling up to her knees and stepping up, a kip-up from her back after a fast fall, and a dazed
       moment with a hand to her head after a big hit. */
  const REACT = { flinch: 0, dir: new T.Vector3(), threatT: 0, stumbleCool: 0 };
  function incomingThreat() {
    if (P.form !== 'human' || RD.on || riding || P.swim || P.climb || P.zip || P.tailHang || P.mantle) return null;
    const px = P.pos.x, pz = P.pos.z, py = P.pos.y;
    const closing = (bx, bz, vx, vz, maxT) => {   // time until something at (bx, bz) moving (vx, vz) reaches her, if it is coming at her
      const rx = px - bx, rz = pz - bz, d = Math.hypot(rx, rz) || 1e-3, c = (vx * rx + vz * rz) / d;
      return c > 2 && d / c < maxT ? { dx: -rx / d, dz: -rz / d } : null;
    };
    for (const car of CARS) {
      if (car.off || car.v < 3 || car.grow < 1) continue;
      const ln = car.lane, fx = ln.axis === 'x' ? ln.dir : 0, fz = ln.axis === 'z' ? ln.dir : 0;
      const dx = px - car.g.position.x, dz = pz - car.g.position.z, along = dx * fx + dz * fz - car.L / 2, lat = Math.abs(dx * fz - dz * fx);
      if (lat < car.W / 2 + 0.7 && along > -0.2 && along < car.v * 0.7 && py < car.H) return { dx: -fx, dz: -fz };
    }
    if (Math.abs(WRECK.pos.y - (py + 1)) < 2.5) { const t = closing(WRECK.pos.x, WRECK.pos.z, WRECK.vel.x, WRECK.vel.z, 0.6); if (t && Math.hypot(WRECK.pos.x - px, WRECK.pos.z - pz) < 5) return t; }
    for (const p of PROPS) {
      if (p.carried || p.popped || Math.hypot(p.vel.x, p.vel.z) < 6 || Math.abs(p.pos.y - py) > 2) continue;
      const t = closing(p.pos.x, p.pos.z, p.vel.x, p.vel.z, 0.45); if (t) return t;
    }
    if (Math.hypot(M.vel.x, M.vel.z) > 6 && Math.abs(M.pos.y - py) < 2) { const t = closing(M.pos.x, M.pos.z, M.vel.x, M.vel.z, 0.7); if (t) return t; }
    for (const cr of CRITTERS) {
      if (cr.off || cr.cfg.hero || cr.c.id !== 'spider' || Math.hypot(cr.vel.x, cr.vel.z) < 3.5) continue;
      const t = closing(cr.pos.x, cr.pos.z, cr.vel.x, cr.vel.z, 0.6); if (t) return t;
    }
    return null;
  }
  function updateReactions(dt) {
    const th = incomingThreat();
    if (th) { REACT.dir.set(th.dx, 0, th.dz); REACT.threatT = 0.35; }   // keep bracing a moment after it passes
    else REACT.threatT -= dt;
    REACT.flinch = damp(REACT.flinch, REACT.threatT > 0 ? 1 : 0, REACT.threatT > 0 ? 18 : 5, dt);
    REACT.stumbleCool = Math.max(0, REACT.stumbleCool - dt);
  }
  // The flinch, laid over the finished pose: forearms up, head turned and tucked, shoulders up, knees giving.
  function poseFlinch() {
    const w = REACT.flinch;
    if (w < 0.01 || P.form !== 'human' || RD.on || P.tailHang) return;
    const N = nodes, L = (node, x, y, z) => { node.rotation.x = lerp(node.rotation.x, x, w); node.rotation.y = lerp(node.rotation.y, y, w); node.rotation.z = lerp(node.rotation.z, z, w); };
    const rel = Math.atan2(REACT.dir.x, REACT.dir.z) - P.yaw, side = Math.sin(rel), turn = side >= 0 ? -1 : 1;   // turn away from the side it comes from
    for (let i = 2; i <= 4; i++) L(N['spine' + i], 0.12, turn * 0.22, 0);
    L(N.neck, 0.45, turn * 0.5, 0); L(N.head, 0.25, turn * 0.3, 0);
    for (const [S, s] of SIDES) {
      L(N['clavicle' + S], 0, 0, s * 0.3);
      L(N['shoulder' + S], -1.65, s * 0.1, s * 0.3);
      L(N['elbow' + S], -2.15, 0, 0); L(N['wrist' + S], 0.4, 0, 0);
      curlFingers(S, s, lerp(0.3, 0.8, w));
    }
    if (P.grounded) {
      rig.updateMatrixWorld(true);
      let before = Infinity; for (const p of solePoints) before = Math.min(before, p.matrixWorld.elements[13]);
      for (const [S] of SIDES) { N['hip' + S].rotation.x -= 0.35 * w; N['knee' + S].rotation.x += 0.6 * w; N['ankle' + S].rotation.x -= 0.25 * w; }
      rig.updateMatrixWorld(true);
      let after = Infinity; for (const p of solePoints) after = Math.min(after, p.matrixWorld.elements[13]);
      N.pelvis.position.y += (before - after) / RIG_SCALE;   // keep the feet on the ground as the knees give
    }
  }
  // Stumbles: kind 'shove' (pushed from (dx, dz)), 'trip' (pitched forward) or 'edge' (wobbling at a lip).
  function stumble(kind, dx, dz, push) {
    if (P.form !== 'human' || RD.on || P.act || !P.grounded || REACT.stumbleCool > 0 || P.swim || P.climb || P.tailHang) return false;
    const l = Math.hypot(dx, dz) || 1;
    P.act = { type: 'stumble', kind, t: 0, dur: kind === 'edge' ? 0.9 : 0.5, dx: dx / l, dz: dz / l };
    P.vel.x += dx / l * push; P.vel.z += dz / l * push;
    REACT.stumbleCool = 1.2;
    if (kind !== 'edge') footstep(P.pos, heroWeight(), 1);
    if (kind === 'shove' && push > 2) say('Hey!', nodes.head);
    return true;
  }
  function poseStumble(dt, t) {
    const N = nodes, a = P.act, u = clamp(a.t / a.dur, 0, 1), k = Math.sin(u * Math.PI);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    const rel = Math.atan2(a.dx, a.dz) - P.yaw, fwd = Math.cos(rel), side = Math.sin(rel);   // the push in her own frame
    if (a.kind === 'edge') {   // arms windmilling, leaning back from the drop, one foot up
      N.pelvis.rotation.x = -0.18 * k;
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-((t * 13 + (s > 0 ? 0 : Math.PI)) % (Math.PI * 2)) * k, 0, s * 0.6 * k);
        N['elbow' + S].rotation.x = -0.3 * k;
      }
      N.hipR.rotation.x = -0.6 * k; N.kneeR.rotation.x = 0.8 * k;
      N.neck.rotation.x = 0.2 * k;
    } else {
      const pitch = a.kind === 'trip' ? 0.45 : 0.3 * fwd;   // lurch the way she is pushed
      N.pelvis.rotation.set(pitch * k, 0, -side * 0.25 * k);
      N.spine3.rotation.x = 0.1 * k; N.neck.rotation.x = -0.25 * k;
      for (const [S, s] of SIDES) {   // arms thrown out to catch her balance
        N['shoulder' + S].rotation.set((a.kind === 'trip' ? -1.1 : -0.5) * k, 0, s * (0.5 + 0.3 * Math.abs(side)) * k);
        N['elbow' + S].rotation.x = -0.5 * k;
        curlFingers(S, s, 0.1);
      }
      const step = fwd >= 0 ? 'L' : 'R', back = step === 'L' ? 'R' : 'L';   // a catch step
      N['hip' + step].rotation.x = -0.6 * k; N['knee' + step].rotation.x = 0.5 * k;
      N['hip' + back].rotation.x = 0.35 * k; N['knee' + back].rotation.x = 0.6 * k;
    }
    plantFeet(dt);
  }
  // Wall catch: about to be thrown into a wall, she braces on it with both hands instead.
  function tryWallCatch(vx, vy, vz) {
    const h = Math.hypot(vx, vz);
    if (P.form !== 'human' || P.swim || P.climb || P.zip || h < 2 || h > 14 || vy > 7) return false;
    const ux = vx / h, uz = vz / h, y = P.pos.y + 1.2;
    for (let d = 0.35; d <= 1.6; d += 0.1) {
      const x = P.pos.x + ux * d, z = P.pos.z + uz * d;
      for (const s of solids) {
        if (s.prop || s.ramp || s.tilt || x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1 || y < s.y0 || y > s.y1) continue;
        const nx = Math.abs(ux) > Math.abs(uz) ? -Math.sign(ux) : 0, nz = nx ? 0 : -Math.sign(uz);   // the face she is thrown at
        if (P.carry) dropProp(false);
        P.act = { type: 'wallcatch', t: 0, dur: 1.0, nx, nz, hitT: Math.max(0.05, (d - 0.35) / h), hit: false };
        P.vel.set(vx * 0.9, Math.min(vy, 2), vz * 0.9);
        P.yaw = Math.atan2(-nx, -nz);
        return true;
      }
    }
    return false;
  }
  function hitRagdoll(vx, vy, vz, spin) {   // a hit that would throw her: catch herself on a wall if there is one
    if (tryWallCatch(vx, vy, vz)) return 'caught';
    startRagdoll(vx, vy, vz, spin);
    return 'ragdoll';
  }
  function updateWallCatch(dt) {   // called from the act block while she is bracing
    const a = P.act;
    if (!a.hit && a.t >= a.hitT) { a.hit = true; sfx('thunk', 0.9); sfx('grab'); say('Ugh!', nodes.head); cam.shake = 0.15; }
    if (a.hit) { P.vel.x *= Math.exp(-14 * dt); P.vel.z *= Math.exp(-14 * dt); }
    if (a.t > 0.65 && !a.pushed) { a.pushed = true; P.vel.x = a.nx * 1.3; P.vel.z = a.nz * 1.3; }   // push off the wall
  }
  function poseWallCatch(dt, t) {
    const N = nodes, a = P.act, c = smooth(clamp((a.t - a.hitT + 0.2) / 0.2, 0, 1)), absorb = a.hit ? Math.sin(clamp((a.t - a.hitT) / 0.5, 0, 1) * Math.PI) : 0;
    const off = smooth(clamp((a.t - 0.65) / 0.3, 0, 1));
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = (0.2 + 0.15 * absorb) * (1 - off);
    N.neck.rotation.set(0.2 * absorb, 0.55 * c * (1 - off), 0);   // face turned aside
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(lerp(-0.4, -1.45, c) * (1 - off), 0, s * 0.35 * (1 - off));
      N['elbow' + S].rotation.x = lerp(-0.3, -0.35 - 1.1 * absorb, c) * (1 - off) - 0.18 * off;   // elbows give as she lands on the wall
      N['wrist' + S].rotation.x = -1.0 * c * (1 - off);   // palms flat
      curlFingers(S, s, 0.05 + 0.2 * off);
    }
    N.hipR.rotation.x = -0.35 * c * (1 - off); N.kneeR.rotation.x = 0.55 * c * (1 - off);
    plantFeet(dt);
  }
  // Get-up variants.
  function poseGetupKneel(dt, t) {   // roll up onto the knees, one foot forward, stand
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    const a = smooth(clamp((tt - 0.3) / 0.6, 0, 1)), b = smooth(clamp((tt - 1.0) / 0.45, 0, 1)), c = smooth(clamp((tt - 1.5) / 0.6, 0, 1));
    const lying = P.act.front ? Math.PI / 2 : -Math.PI / 2;
    N.pelvis.rotation.x = lerp(lerp(lying, 0.15, a), 0, c);
    const pelvisY = lerp(lerp(0.14, 0.52, a), 1.0, c);
    for (let i = 1; i <= 3; i++) N['spine' + i].rotation.x = lerp(0.25 * a, 0.05, b) * (1 - c);   // bent over the knees, then up
    for (const [S, s] of SIDES) {
      const lead = s > 0;
      N['hip' + S].rotation.x = lerp(lead ? lerp(0, -1.5, b) : 0, 0, c);
      N['knee' + S].rotation.x = lerp(1.55 * a, 0.05, c);
      N['ankle' + S].rotation.x = lead ? 0 : lerp(0.5 * a, 0, c);
      N['shoulder' + S].rotation.set(lerp(lerp(0, -0.9, a), lead ? -0.6 : -0.3, b) * (1 - c), 0, s * 0.15);
      N['elbow' + S].rotation.x = lerp(-0.3, lead ? -1.2 : -0.4, b) * (1 - c) - 0.18 * c;   // a hand on the knee to push up
      curlFingers(S, s, 0.3);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw;
    N.pelvis.position.y = pelvisY; anim.pelvisH = pelvisY;
    blendFromRagdoll(dt);
  }
  function poseKipup(dt, t) {   // from her back after a fast fall: rock back, snap the legs over and land on her feet
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    const a = smooth(clamp((tt - 1.0) / 0.35, 0, 1)), b = smooth(clamp((tt - 1.35) / 0.3, 0, 1)), c = smooth(clamp((tt - 1.7) / 0.45, 0, 1));
    N.pelvis.rotation.x = lerp(lerp(-Math.PI / 2, -2.3, a), 0.25, b) * (1 - c);
    const pelvisY = lerp(lerp(lerp(0.14, 0.24, a), 0.55, b), 1.0, c);
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.x = lerp(lerp(0, -2.2, a), -0.6, b) * (1 - c);
      N['knee' + S].rotation.x = lerp(lerp(0.2, 1.4, a), 1.8, b) * (1 - c) + 0.05 * c;
      N['shoulder' + S].rotation.set(lerp(lerp(-0.2, -2.6, a), -0.9, b) * (1 - c), 0, s * lerp(0.3, 0.6, a) * (1 - c));   // hands by the ears, then thrown forward
      N['elbow' + S].rotation.x = lerp(lerp(-0.3, -2.2, a), -0.4, b) * (1 - c) - 0.18 * c;
      curlFingers(S, s, 0.4);
    }
    if (a > 0.5 && b < 0.1 && !P.act.snap) { P.act.snap = true; sfx('whoosh'); }
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw;
    N.pelvis.position.y = pelvisY; anim.pelvisH = pelvisY;
    blendFromRagdoll(dt);
  }
  function poseDazed(dt, t) {   // a hand to her head, head rolling, swaying
    const N = nodes, k = Math.min(1, P.act.t * 4) * Math.min(1, (P.act.dur - P.act.t) * 3), r = t * 3.2;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.z = 0.06 * Math.sin(r * 0.7) * k;
    N.spine3.rotation.x = 0.1 * k;
    N.neck.rotation.set((0.15 + 0.12 * Math.sin(r)) * k, 0.25 * Math.cos(r) * k, 0.12 * Math.sin(r) * k);
    N.shoulderR.rotation.set(-2.3 * k, 0, -0.5 * k); N.elbowR.rotation.x = -2.3 * k; N.wristR.rotation.x = 0.4 * k;
    N.shoulderL.rotation.set(-0.2 * k, 0, 0.35 * k); N.elbowL.rotation.x = -0.4 * k;
    for (const [S, s] of SIDES) { N['knee' + S].rotation.x = 0.12 * k; curlFingers(S, s, 0.3); }
    plantFeet(dt);
  }

  /* ---------------------------------------------------------------- POSE
     Procedural animation: every joint is reset, then idle, walk/run, crouch and air poses are layered on.
     Axis cheat sheet for the rest pose: rotation.x swings a limb forward (negative) or back (positive),
     rotation.y twists, rotation.z raises an arm sideways / curls the fingers. */
  const newAnim = () => ({ phase: 0, gait: 0, run: 0, air: 0, crouch: 0, pelvisH: 1.005 });
  let anim = newAnim();   // swapped for player two's (TWO PLAYERS)

  function pose(dt, t) {
    rig.rotation.x = 0;   // only a bar swing tips the whole body
    if (riding) return poseRider(dt, t);
    if (RD.on) return poseRagdoll();
    if (P.zip) return poseZip(dt, t);
    if (P.climb) return poseClimb(dt, t);
    if (P.hang) return poseHang(dt, t);
    if (P.pole) return posePole(dt, t);
    if (P.bar) return poseBar(dt, t);
    if (P.wallrun && !anim.inWallRun) return poseWallRun(dt, t);
    if (P.mantle) return poseMantle(dt, t);
    if (P.swim) return poseSwim(dt, t);
    if (P.act && (P.act.type === 'roll' || P.act.type === 'flip')) return poseRoll(dt, t);
    if (P.act && P.act.type === 'slide') return poseSlide(dt, t);
    if (P.act && P.act.type === 'emote') return poseEmote(dt, t);
    if (P.act && P.act.type === 'bonk') return P.act.variant === 'kip' ? poseKipup(dt, t) : P.act.variant === 'kneel' ? poseGetupKneel(dt, t)
      : P.act.front ? poseGetupFront(dt, t) : P.act.heavy ? poseKnockdown(dt, t) : poseStagger(dt, t);
    if (P.act && P.act.type === 'stumble') return poseStumble(dt, t);
    if (P.act && P.act.type === 'wallcatch') return poseWallCatch(dt, t);
    if (P.act && P.act.type === 'dazed') return poseDazed(dt, t);
    if (P.act && P.act.type === 'netted') return poseNetted(dt, t);
    if (P.vault) return poseVault(dt, t);
    if (P.act && P.act.type === 'kick') return poseKick(dt, t);
    if (P.act && P.act.type === 'heroland') return poseHeroLand(dt, t);
    if (P.act && P.act.type === 'skid') return poseSkid(dt, t);
    const sp = Math.hypot(P.vel.x, P.vel.z);
    anim.gait = damp(anim.gait, P.grounded ? clamp(sp / 1.2, 0, 1) : 0, 10, dt);
    anim.run = damp(anim.run, clamp((sp - 3) / 3.5, 0, 1), 6, dt);
    anim.air = damp(anim.air, P.grounded ? 0 : 1, 12, dt);
    anim.crouch = damp(anim.crouch, P.crouch ? 1 : 0, 10, dt);
    anim.land = Math.max(0, (anim.land || 0) - dt * 2.5);
    anim.balance = damp(anim.balance || 0, P.narrow ? (shiftK('tail') > 0.6 ? 0.3 : 1) : 0, 6, dt);   // with the tail balancing, the arms relax
    if (sp > 0.05) anim.phase += dt * Math.PI * 2 * (0.85 + 0.2 * sp);
    const stepIdx = Math.floor(anim.phase / Math.PI);   // one footfall per half stride
    if (stepIdx !== anim.stepIdx && anim.gait > 0.5 && P.grounded) footstep((stepIdx % 2 ? nodes.footL : nodes.footR).getWorldPosition(new T.Vector3()), heroWeight(), anim.run);
    anim.stepIdx = stepIdx;
    const { gait, run, air, phase } = anim;
    const cr = Math.max(anim.crouch, anim.land * 0.85);
    // Walk: short steps, little knee lift, loose arms. Sprint: lean in, high knees, pumping arms.
    const walk = clamp(1 - (sp - 1.4) / 1.6, 0, 1) * gait, sprint = clamp((sp - 6.2) / 1.2, 0, 1) * gait;
    // Lean into turns, forward when speeding up and back when slowing down.
    const turn = Math.atan2(Math.sin(P.yaw - (anim.prevYaw === undefined ? P.yaw : anim.prevYaw)), Math.cos(P.yaw - (anim.prevYaw === undefined ? P.yaw : anim.prevYaw))) / Math.max(dt, 1e-4);
    const accel = (sp - (anim.prevSp || 0)) / Math.max(dt, 1e-4);
    anim.prevYaw = P.yaw; anim.prevSp = sp;
    anim.lean = damp(anim.lean || 0, P.grounded ? clamp(-turn * sp * 0.02, -0.35, 0.35) : 0, 6, dt);
    anim.accLean = damp(anim.accLean || 0, P.grounded ? clamp(accel * 0.025, -0.25, 0.2) : 0, 6, dt);
    anim.airT = P.grounded ? 0 : (anim.airT || 0) + dt;
    anim.brace = P.brace;
    const N = nodes;

    for (const j of jointList) j.rotation.set(0, 0, 0);

    const sw = Math.sin(phase), cw = Math.cos(phase);
    const breath = Math.sin(t * 1.6);
    const rising = clamp(P.vel.y / TUNE.jumpV, -1, 1);

    // Pelvis, the four back joints, neck and head.
    N.pelvis.rotation.set(0.06 * run * gait + 0.12 * sprint + 0.4 * cr - 0.12 * air + anim.accLean + 0.12 * anim.brace,
      -0.14 * sw * gait * (1 - 0.4 * walk), 0.05 * cw * gait + anim.lean);
    for (let i = 1; i <= 4; i++) {
      N['spine' + i].rotation.set(
        0.035 * run * gait + 0.04 * sprint + 0.075 * cr + 0.012 * breath * (i > 1 ? 1 : 0),
        0.075 * sw * gait,
        -0.0125 * cw * gait);
    }
    const lookIdle = 0.18 * Math.sin(t * 0.45) * (1 - gait) * (1 - air);
    N.neck.rotation.set(-0.3 * cr - 0.07 * run * gait, -0.08 * sw * gait + lookIdle * 0.4, 0);
    N.head.rotation.set(-0.3 * cr - 0.07 * run * gait + 0.12 * air * rising, -0.08 * sw * gait + lookIdle * 0.6, 0);
    // The head turns toward where the camera looks, or toward the camera when it is in front of you.
    const camF = cam.yaw + Math.PI;
    let dl = Math.atan2(Math.sin(camF - P.yaw), Math.cos(camF - P.yaw));
    if (Math.abs(dl) > 2.2) dl = Math.atan2(Math.sin(cam.yaw - P.yaw), Math.cos(cam.yaw - P.yaw));
    let pitchTo = 0;
    const lt = lookTarget();   // something worth looking at nearby wins over the camera
    if (lt) {
      dl = Math.atan2(Math.sin(Math.atan2(lt.x - P.pos.x, lt.z - P.pos.z) - P.yaw), Math.cos(Math.atan2(lt.x - P.pos.x, lt.z - P.pos.z) - P.yaw));
      pitchTo = clamp(Math.atan2(lt.y - (P.visY + 1.6), Math.hypot(lt.x - P.pos.x, lt.z - P.pos.z)), -0.6, 0.6);
    }
    anim.look = damp(anim.look || 0, clamp(dl, -1.1, 1.1) * (1 - 0.7 * gait), 4, dt);
    anim.lookUp = damp(anim.lookUp || 0, pitchTo * (1 - 0.5 * gait), 4, dt);
    N.neck.rotation.y += anim.look * 0.4;
    N.head.rotation.y += anim.look * 0.45;
    N.neck.rotation.x -= anim.lookUp * 0.4;
    N.head.rotation.x -= anim.lookUp * 0.5;

    for (const [S, s] of SIDES) {
      const q = s > 0 ? phase : phase + Math.PI;
      const sn = Math.sin(q), cs = Math.cos(q);

      // Leg: hip, knee, ankle, ball of the foot, toes.
      const A = (0.42 + 0.38 * run) * gait * (1 - 0.4 * cr);
      let thigh = -A * sn - 0.12 * run * gait - 1.15 * cr;
      let knee = 0.08 * gait + (0.75 + 0.75 * run + 0.5 * sprint) * (1 - 0.55 * walk) * gait * Math.pow(Math.max(0, cs), 1.2) + 2.0 * cr;
      thigh -= 0.25 * sprint * Math.max(0, -sn);   // high knees
      const ap = airLegs(s, rising, t);
      thigh = lerp(thigh, ap[0], air);
      knee = lerp(knee, ap[1], air);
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
      const armA = (0.3 + 0.55 * run + 0.3 * sprint) * gait * (1 - 0.3 * walk);
      const swing = armA * s * sw;
      N['clavicle' + S].rotation.set(0, swing * 0.18, s * (0.03 * breath + 0.25 * air));
      N['scapula' + S].rotation.set(0, swing * 0.15, s * 0.02 * breath);   // the blade glides round the ribs with the swing
      N['shoulder' + S].rotation.set(
        lerp(swing - 0.08 * run * gait - 0.25 * cr + 0.95 * anim.crouch * (1 - gait) - 0.55 * (anim.land || 0), airArm(s, rising, t), air),   // crouched still: arms swing back, loaded to jump
        0,
        s * (0.09 + 0.05 * run * gait + 0.12 * cr + 0.75 * air + anim.balance * (1.25 + 0.12 * Math.sin(t * 2.3 + s))));
      N['elbow' + S].rotation.x = -(0.18 + (0.25 + 0.95 * run + 0.3 * sprint) * gait * (1 - 0.6 * walk) + 0.3 * gait * Math.max(0, -s * sw) + 0.55 * cr + 0.5 * air);
      N['wrist' + S].rotation.set(-0.08, 0, -s * 0.1);
      const curl = 0.22 + 0.95 * run * gait + 0.25 * cr + 0.07 * Math.sin(t * 1.3 + s * 2) + (P.jumpKind === 'high' || P.jumpKind === 'stand' ? 0.8 * air : 0);   // fists in the air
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
    if (anim.brace > 0.02 && !P.carry) {   // hands flat on the wall (or the crate you are pushing)
      const b = anim.brace;
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(lerp(N['shoulder' + S].rotation.x, -1.45, b), 0, lerp(N['shoulder' + S].rotation.z, s * 0.25, b));
        N['elbow' + S].rotation.x = lerp(N['elbow' + S].rotation.x, -0.4, b);
        N['wrist' + S].rotation.x = 0.9 * b;
        curlFingers(S, s, 0.1);
      }
    }
    if (P.teeter) {   // wobbling at the edge: arms windmill, one foot comes up
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-1.5 + 1.4 * Math.sin(t * 9 + (s > 0 ? 0 : Math.PI)), 0, s * 1.0);
        N['elbow' + S].rotation.x = -0.2;
      }
      N.pelvis.rotation.x += 0.15 * Math.sin(t * 4.5);
      N.hipR.rotation.x = -0.35; N.kneeR.rotation.x = 0.6;
    }
    if (P.carry) {   // arms out front, holding it
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-1.15, 0, s * 0.35);
        N['elbow' + S].rotation.x = -0.55;
        N['wrist' + S].rotation.set(0, 0, 0);
        curlFingers(S, s, 0.4);
      }
    }

    plantFeet(dt);
  }

  // Leg and arm angles in the air, by the kind of jump: [thigh, knee] and the shoulder swing.
  function airLegs(s, rising, t) {
    const lead = s === P.lead;
    if (P.act && P.act.type === 'djump') { const k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI); return [lerp(-0.6, -1.7, k), lerp(0.9, 2.3, k)]; }
    if (anim.airT > 0.8 && P.vel.y < -9) return [-0.6 + 0.6 * Math.sin(t * 10 + s * 1.6), 0.8 + 0.5 * Math.sin(t * 10 + s * 1.6 + 1)];   // flailing
    switch (P.jumpKind) {
      case 'run': return lead ? [-1.1 + 0.2 * rising, 1.0] : [0.45, 1.5];
      case 'long': {   // run in the air, then both legs out front for the landing
        if (rising < -0.4) return [-1.35, 0.35];
        const q = t * 9 + (s > 0 ? 0 : Math.PI);
        return [-0.5 - 0.6 * Math.sin(q), 0.9 + 0.6 * Math.max(0, Math.cos(q))];
      }
      case 'high': {   // pushed out straight at take-off, tucked tight at the top, feet reaching forward to land
        const tk = clamp(1 - Math.abs(rising) * 1.2, 0, 1), reach = clamp(-rising * 1.6 - 0.3, 0, 1);
        return [lerp(-1.3 * tk - 0.2, -1.25, reach), lerp(0.2 + 1.9 * tk, 0.7, reach)];
      }
      default: return [(s > 0 ? -0.8 : -0.2) + 0.25 * rising, s > 0 ? 1.25 : 0.6];
    }
  }
  function airArm(s, rising, t) {
    const lead = s === P.lead;
    if (P.act && P.act.type === 'djump') return -2.4 * Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI) - 0.4;
    if (anim.airT > 0.8 && P.vel.y < -9) return -(t * 12 + (s > 0 ? 0 : Math.PI)) % (Math.PI * 2);   // windmilling
    switch (P.jumpKind) {
      case 'run': return lead ? 0.6 : -0.9;
      case 'long': return rising < -0.4 ? -1.2 : -1.3 + 1.2 * Math.sin(t * 9 + (s > 0 ? Math.PI : 0));
      // The arm-swing jump (after Marey's photographs): arms drive up through take-off, overhead at the top,
      // then swing forward to meet the landing.
      case 'high': return rising > 0 ? lerp(-2.9, -2.4, rising) : lerp(-2.9, -1.2, clamp(-rising * 1.5, 0, 1));
      default: return rising > 0 ? -0.6 - 1.3 * rising : lerp(-1.4, -1.0, clamp(-rising, 0, 1));
    }
  }

  // Ran into something: hands up to the face, rocking back a step.
  function poseStagger(dt, t) {
    const N = nodes, k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.3 * k;
    N.neck.rotation.x = -0.3 * k; N.head.rotation.set(-0.2 * k, 0.2 * Math.sin(t * 20) * k, 0);
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(-1.3 * k, 0, s * 0.2 * k);
      N['elbow' + S].rotation.x = -2.1 * k;
      curlFingers(S, s, 0.3);
    }
    N.hipR.rotation.x = 0.35 * k; N.kneeR.rotation.x = 0.4 * k; N.hipL.rotation.x = -0.2 * k;
    plantFeet(dt);
  }
  // Flat on your back: fall (0-0.45 s), lie there dazed (to 1.4 s), sit up and get to your feet (to 2.4 s).
  function poseKnockdown(dt, t) {
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    let pelvisY;
    if (tt < 0.45) {
      const f = smooth(tt / 0.45);
      N.pelvis.rotation.x = -1.5 * f;
      pelvisY = lerp(1.0, 0.16, f);
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-2.2 * (1 - f) - 0.5, 0, s * (0.5 + 0.8 * f));
        N['elbow' + S].rotation.x = -0.5;
        N['hip' + S].rotation.set(-0.5 * f, 0, s * 0.2 * f);
        N['knee' + S].rotation.x = 0.4 * f;
      }
    } else if (tt < 1.4) {
      N.pelvis.rotation.x = -Math.PI / 2;
      pelvisY = 0.14;
      N.neck.rotation.y = 0.4 * Math.sin(t * 3); N.head.rotation.y = 0.3 * Math.sin(t * 3);   // seeing stars
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-0.2, 0, s * 1.2);
        N['elbow' + S].rotation.x = -0.3;
        N['hip' + S].rotation.set(0, 0, s * 0.25);
        curlFingers(S, s, 0.2);
      }
    } else {
      const g = clamp((tt - 1.4) / 1.0, 0, 1);
      if (g < 0.5) {   // sit up, knees up, hands behind
        const k = smooth(g / 0.5);
        N.pelvis.rotation.x = lerp(-Math.PI / 2, -0.35, k);
        pelvisY = lerp(0.14, 0.2, k);
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(-1.6 * k, 0, s * 0.15);
          N['knee' + S].rotation.x = 2.1 * k;
          N['shoulder' + S].rotation.set(0.6 * k - 0.2 * (1 - k), 0, s * lerp(1.2, 0.3, k));
          N['elbow' + S].rotation.x = -0.2;
        }
      } else {   // push up to standing
        const k = smooth((g - 0.5) / 0.5);
        N.pelvis.rotation.x = lerp(-0.35, 0, k) + 0.4 * Math.sin(k * Math.PI);
        pelvisY = lerp(0.2, 1.0, k);
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(lerp(-1.6, 0, k), 0, s * 0.15 * (1 - k));
          N['knee' + S].rotation.x = lerp(2.1, 0.05, k);
          N['ankle' + S].rotation.x = -0.4 * Math.sin(k * Math.PI);
          N['shoulder' + S].rotation.set(lerp(0.6, 0, k), 0, s * lerp(0.3, 0.09, k));
        }
      }
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = pelvisY;
    anim.pelvisH = pelvisY;
    blendFromRagdoll(dt);
  }
  // Face down: push up onto your knees, bring a foot forward, stand.
  function poseGetupFront(dt, t) {
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    let pelvisY;
    const a = smooth(clamp((tt - 0.3) / 0.6, 0, 1)), b2 = smooth(clamp((tt - 0.9) / 0.5, 0, 1)), c = smooth(clamp((tt - 1.4) / 0.8, 0, 1));
    N.pelvis.rotation.x = lerp(lerp(Math.PI / 2, 0.25, a), 0, c);
    pelvisY = lerp(lerp(lerp(0.13, 0.5, a), 0.56, b2), 1.0, c);
    N.neck.rotation.x = lerp(-0.6, 0, a);
    for (const [S, s] of SIDES) {
      const front = s > 0;   // the left foot comes forward
      N['shoulder' + S].rotation.set(lerp(lerp(-1.1, -0.3, a), 0, c), 0, s * lerp(0.45, 0.09, a));
      N['elbow' + S].rotation.x = lerp(lerp(-1.5, -0.1, a), -0.18, c);
      N['hip' + S].rotation.x = lerp(front ? lerp(-0.25 * a, -1.5, b2) : -0.25 * a + 0.1 * b2, 0, c);
      N['knee' + S].rotation.x = lerp(lerp(0.1, 1.6, a), 0.05, c);
      N['ankle' + S].rotation.x = front ? lerp(0, 0.1, b2) * (1 - c) : lerp(0.5, 0, c);
      curlFingers(S, s, 0.2);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = pelvisY;
    anim.pelvisH = pelvisY;
    blendFromRagdoll(dt);
  }
  // Speed vault: a hand on the top, legs tucked and swung to the side.
  // On a pole: arms round it, legs gripping, hands sliding as she climbs.
  function posePole(dt, t) {
    const N = nodes, o = P.pole;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw; N.pelvis.position.y = 1.0;
    N.pelvis.rotation.x = -0.15;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-0.9, 0, s * 0.25); N['knee' + S].rotation.x = 1.3; N['ankle' + S].rotation.x = -0.3;
      N['shoulder' + S].rotation.set(-2.2, 0, s * 0.15); N['elbow' + S].rotation.x = -0.6;
    }
    rig.updateMatrixWorld(true);
    const climb = Math.sin(o.y * 4);
    for (const [S, s] of SIDES) {
      reachHand(S, new T.Vector3(o.p.x, P.pos.y + (1.6 + 0.15 * s * climb) * HERO_K, o.p.z), 1);
      curlFingers(S, s, 1.2);
    }
  }
  // Swinging on a bar: arms straight up, the body a pendulum; a little pike on the forward swing.
  function poseBar(dt, t) {
    const N = nodes, o = P.bar;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    rig.rotation.order = 'YXZ';
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.set(-o.th, Math.atan2(o.nx, o.nz), 0); N.pelvis.position.y = 1.0;
    const pike = clamp(o.w * 0.25, -0.6, 0.6);
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(-3.05, 0, s * 0.12); N['elbow' + S].rotation.x = -0.05;
      N['hip' + S].rotation.x = -Math.max(0, pike) * 0.9 + Math.max(0, -pike) * 0.4; N['knee' + S].rotation.x = 0.1 + Math.max(0, -pike) * 0.5;
      N['ankle' + S].rotation.x = 0.5;
    }
    rig.updateMatrixWorld(true);
    const b = o.b, hx = b.alongX ? b.x + o.along : b.x, hz = b.alongX ? b.z : b.z + o.along;
    for (const [S, s] of SIDES) {
      const lat = s * 0.2;
      reachHand(S, new T.Vector3(hx + (b.alongX ? lat : 0), b.y, hz + (b.alongX ? 0 : lat)), 1);
      curlFingers(S, s, 1.3);
    }
  }
  // Hanging from a ledge by the fingertips: arms up, hands on the edge, legs hanging (and swinging a little as she shimmies).
  function poseHang(dt, t) {
    const N = nodes, h = P.hang, sh = Math.sin(h.phase * 2);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw;
    N.pelvis.position.y = 1.0;
    N.pelvis.rotation.set(-0.08, 0, 0.05 * sh);
    N.neck.rotation.x = -0.25; N.head.rotation.x = -0.3;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(0.15 + 0.2 * Math.sin(t * 1.3 + s), 0, s * 0.05 * sh);
      N['knee' + S].rotation.x = 0.25 + 0.15 * Math.sin(t * 1.3 + s + 1);
      N['ankle' + S].rotation.x = 0.4;
      N['shoulder' + S].rotation.set(-2.9, 0, s * 0.18);
      N['elbow' + S].rotation.x = -0.15;
    }
    rig.updateMatrixWorld(true);
    const rx = h.nz, rz = -h.nx;   // along the face (her left)
    for (const [S, s] of SIDES) {   // hands onto the edge, hand over hand while shimmying
      const lat = s * (0.22 + 0.06 * Math.sin(h.phase * 2 + (s > 0 ? 0 : Math.PI)));
      const tgt = new T.Vector3(P.pos.x - h.nx * (TUNE.radius - 0.02) + rx * lat, h.s.y1 + 0.02, P.pos.z - h.nz * (TUNE.radius - 0.02) + rz * lat);
      reachHand(S, tgt, 1);
      N['wrist' + S].rotation.x = 0.6;
      curlFingers(S, s, 1.3);
    }
  }
  // Running along a wall: the normal run, leaning off the wall, the inside arm out for balance.
  function poseWallRun(dt, t) {
    const w = P.wallrun, g = P.grounded;
    anim.inWallRun = true; P.grounded = true;
    try { pose(dt, t); } finally { P.grounded = g; anim.inWallRun = false; }
    rig.rotation.z = 0;
    nodes.pelvis.rotation.z += -w.side * 0.45;
    nodes.spine3.rotation.z += -w.side * 0.12;
    const S = w.side > 0 ? 'L' : 'R', s = S === 'L' ? 1 : -1;
    nodes['shoulder' + S].rotation.set(-0.4, 0, s * 1.3);
  }
  function poseVault(dt, t) {
    const N = nodes, k = clamp(P.vault.t / P.vault.dur, 0, 1), w = Math.sin(k * Math.PI);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    if (P.vault.kong) {   // kong: dive forward onto both hands, legs tucked through, push off
      const plant = clamp(k / 0.45, 0, 1), push = clamp((k - 0.45) / 0.55, 0, 1);
      N.pelvis.rotation.set(1.1 * w, 0, 0);
      for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 * w;
      N.neck.rotation.x = -0.6 * w; N.head.rotation.x = -0.5 * w;
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(lerp(-2.2, -0.9, push) * w - 0.3 * (1 - w), 0, s * 0.2);
        N['elbow' + S].rotation.x = -0.1; N['wrist' + S].rotation.x = 1.1 * plant * (1 - push);
        N['hip' + S].rotation.set(-1.9 * w, 0, -s * 0.15); N['knee' + S].rotation.x = 2.1 * w;
        curlFingers(S, s, 0.1);
      }
      rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw;
      N.pelvis.position.y = lerp(1.0, 0.75, w);
      return;
    }
    N.pelvis.rotation.set(0.35 * w, 0.4 * w, -0.3 * w);
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.05 * w;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-1.3 * w, 0, -0.6 * w);
      N['knee' + S].rotation.x = 1.6 * w;
    }
    N.shoulderL.rotation.set(-0.5 * w, 0, 0.1); N.elbowL.rotation.x = -0.1; N.wristL.rotation.x = 0.9 * w;   // hand on the top
    N.shoulderR.rotation.set(-0.8 * w, 0, -1.0 * w); N.elbowR.rotation.x = -0.4;
    curlFingers('L', 1, 0.1); curlFingers('R', -1, 0.3);
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, 0.85, w);
  }
  // Hero landing: down on the left knee, right foot planted, right fist on the ground, then up.
  function poseHeroLand(dt, t) {
    const N = nodes, k = clamp(P.act.t / P.act.dur, 0, 1), d = k < 0.7 ? 1 : 1 - smooth((k - 0.7) / 0.3);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.set(0.55 * d, 0.15 * d, 0);
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 * d;
    N.neck.rotation.x = lerp(0.3, -0.5, smooth(clamp((k - 0.35) / 0.3, 0, 1))) * d; N.head.rotation.x = -0.2 * d;
    N.hipL.rotation.set(-0.2 * d, 0, 0.1 * d); N.kneeL.rotation.x = 2.2 * d; N.ankleL.rotation.x = 0.6 * d; N.footL.rotation.x = 0.6 * d;   // knee down
    N.hipR.rotation.set(-1.6 * d, 0, -0.15 * d); N.kneeR.rotation.x = 1.9 * d; N.ankleR.rotation.x = -0.2 * d;   // foot planted
    N.shoulderR.rotation.set(-0.9 * d, 0, -0.25 * d); N.elbowR.rotation.x = -0.2 * d; curlFingers('R', -1, 1.4);   // fist down
    N.shoulderL.rotation.set(0.7 * d, 0, 0.55 * d); N.elbowL.rotation.x = -0.5 * d; curlFingers('L', 1, 0.3);   // arm back
    plantFeet(dt);
  }
  // Front kick with the right leg.
  function poseKick(dt, t) {
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    const wind = clamp(tt / 0.15, 0, 1), strike = clamp((tt - 0.15) / 0.12, 0, 1), back = clamp((tt - 0.3) / 0.2, 0, 1);
    const hip = lerp(lerp(0, 0.4, wind), -1.6, strike) * (1 - back);
    const knee = lerp(lerp(0, 1.3, wind), 0.1, strike) * (1 - back);
    N.hipR.rotation.x = hip; N.kneeR.rotation.x = knee; N.ankleR.rotation.x = 0.4 * strike * (1 - back);
    N.pelvis.rotation.x = -0.18 * strike * (1 - back);
    N.hipL.rotation.x = 0.1; N.kneeL.rotation.x = 0.15;
    N.shoulderL.rotation.set(-0.6, 0, 0.3); N.shoulderR.rotation.set(0.6 * strike * (1 - back), 0, -0.4);
    N.elbowL.rotation.x = -1.2; N.elbowR.rotation.x = -1.0;
    curlFingers('L', 1, 1); curlFingers('R', -1, 1);
    plantFeet(dt);
  }
  // Skidding to a stop: leaning back, front heel dug in, arms out.
  function poseSkid(dt, t) {
    const N = nodes, k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI * 0.5 + 0.6);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.35 * k;
    N.hipL.rotation.x = -0.7 * k; N.kneeL.rotation.x = 0.15; N.ankleL.rotation.x = -0.35 * k;
    N.hipR.rotation.x = 0.25 * k; N.kneeR.rotation.x = 0.9 * k;
    for (const [S, s] of SIDES) { N['shoulder' + S].rotation.set(-0.4, 0, s * 0.9 * k); N['elbow' + S].rotation.x = -0.4; }
    plantFeet(dt);
  }

  // The nearest thing worth a look: the dog, the ocelot, a creature, or something rolling past.
  const lookPos = new T.Vector3();
  function lookTarget() {
    let best = null, bd = Infinity;
    const fwdX = Math.sin(P.yaw), fwdZ = Math.cos(P.yaw);
    const consider = (x, y, z, range) => {
      const dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.8 || d > range || (dx * fwdX + dz * fwdZ) / d < -0.3) return;
      if (d < bd) { bd = d; best = { x, y, z }; }
    };
    if (!DOG.aboard) { lookPos.setFromMatrixPosition(DN.head.matrixWorld); consider(lookPos.x, lookPos.y, lookPos.z, 7); }
    if (!riding) { lookPos.setFromMatrixPosition(MN.head.matrixWorld); consider(lookPos.x, lookPos.y, lookPos.z, 10); }
    for (const cr of CRITTERS) if (!cr.off) consider(cr.root.position.x, cr.root.position.y, cr.root.position.z, cr.id === 'eagle' ? 18 : 10);
    for (const pr of PROPS) if (!pr.carried && Math.hypot(pr.vel.x, pr.vel.z) > 1) consider(pr.pos.x, pr.pos.y + 0.3, pr.pos.z, 10);
    return best;
  }

  // Plant whichever foot is lowest on the ground. This is what makes the hips bob and the crouch sink.
  /* Shoulder rhythm, run after every human pose: as an arm rises, part of the lift comes from the shoulder blade
     rotating upward and the collar bone lifting (roughly 1 degree of blade for every 2 at the shoulder socket, as in a
     real shoulder), and a forward reach slides the blade round the ribs. The socket gives up the same amount, so the
     arm ends up where the pose put it. Twisting the wrist is shared with the forearm, where the palm really turns. */
  function shoulderRhythm() {
    if (RD.on || P.form !== 'human') return;
    const N = nodes;
    for (const [S, s] of SIDES) {
      const sh = N['shoulder' + S], sc = N['scapula' + S], cl = N['clavicle' + S];
      const abd = Math.max(0, sh.rotation.z * s), flex = Math.max(0, -sh.rotation.x);
      const up = 0.33 * abd, lift = 0.12 * Math.max(0, abd - 1.3);
      sc.rotation.z += s * up; cl.rotation.z += s * lift; sh.rotation.z -= s * (up + lift);
      const fwd = 0.25 * Math.min(flex, 1.6);
      sc.rotation.y -= s * fwd * 0.6; sc.rotation.z += s * 0.15 * Math.max(0, flex - 1.2);
      sh.rotation.z -= s * 0.15 * Math.max(0, flex - 1.2);
      const fa = N['forearm' + S], wr = N['wrist' + S];
      fa.rotation.y += wr.rotation.y * 0.7; wr.rotation.y *= 0.3;
    }
  }

  function plantFeet(dt, lift) {
    const N = nodes;
    rig.position.set(P.pos.x, 0, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = 0;
    rig.updateMatrixWorld(true);
    let low = Infinity;
    for (const p of solePoints) low = Math.min(low, p.matrixWorld.elements[13]);
    anim.pelvisH = damp(anim.pelvisH, (SOLE - low) / RIG_SCALE, 30, dt);   // world height -> the rig's own units
    N.pelvis.position.y = anim.pelvisH + (lift || 0);
    rig.position.y = P.visY;
  }

  // Forward roll on the ground, front flip in the air: tuck into a ball and turn a full circle.
  function poseRoll(dt, t) {
    const N = nodes, a = P.act, k = clamp(a.t / a.dur, 0, 1);
    const ease = k * k * (3 - 2 * k), tuck = Math.pow(Math.sin(k * Math.PI), 0.6);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = ease * Math.PI * 2;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.3 * tuck;
    N.neck.rotation.x = 0.6 * tuck; N.head.rotation.x = 0.3 * tuck;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-1.9 * tuck, 0, s * 0.15 * tuck);
      N['knee' + S].rotation.x = 2.3 * tuck;
      N['ankle' + S].rotation.x = 0.5 * tuck;
      N['shoulder' + S].rotation.set(-1.3 * tuck, 0, s * 0.25 * tuck);
      N['elbow' + S].rotation.x = -1.7 * tuck;
      curlFingers(S, s, tuck);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, a.type === 'roll' ? 0.5 : 0.9, tuck);
  }

  // Baseball slide: lean back, lead leg out straight, trailing leg folded under.
  function poseSlide(dt, t) {
    const N = nodes, k = clamp(P.act.t / P.act.dur, 0, 1), w = Math.min(1, k * 6) * Math.min(1, (1 - k) * 5);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.75 * w;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 * w;
    N.neck.rotation.x = 0.35 * w;
    N.hipL.rotation.x = -0.85 * w; N.kneeL.rotation.x = 0.1 * w; N.ankleL.rotation.x = 0.3 * w;
    N.hipR.rotation.x = -0.15 * w; N.kneeR.rotation.x = 1.9 * w; N.ankleR.rotation.x = 0.5 * w;
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(0.6 * w, 0, s * 0.5 * w);
      N['elbow' + S].rotation.x = -0.3 * w;
      curlFingers(S, s, 0.3);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, 0.42, w);
  }

  // Emotes and idle fidgets. Each starts from the relaxed standing pose and blends in and out.
  function poseEmote(dt, t) {
    const N = nodes, e = P.act, tt = e.t, d = EMOTE_DUR[e.name] || Infinity;
    const w = Math.min(1, tt * 3) * Math.min(1, (d - tt) * 3);
    const breath = Math.sin(t * 1.6);
    let seated = 0, lift = 0;   // seated: a fixed pelvis height instead of standing on the feet
    for (const j of jointList) j.rotation.set(0, 0, 0);
    for (const [S, s] of SIDES) { N['shoulder' + S].rotation.z = s * 0.09; N['elbow' + S].rotation.x = -0.18; curlFingers(S, s, 0.25); }
    N.spine2.rotation.x = 0.012 * breath;
    switch (e.name) {
      case 'wave':
        N.clavicleR.rotation.z = -0.2;
        N.shoulderR.rotation.set(-0.25, 0, -2.55);
        N.elbowR.rotation.x = -0.35 - 0.45 * (0.5 + 0.5 * Math.sin(tt * 11));
        N.wristR.rotation.z = 0.2 * Math.sin(tt * 11);
        curlFingers('R', -1, 0.05);
        N.neck.rotation.y = -0.15; N.head.rotation.z = -0.12;
        break;
      case 'cheer': {
        const hop = Math.max(0, Math.sin(tt * 7));
        lift = 0.16 * hop;
        for (const [S, s] of SIDES) {
          N['clavicle' + S].rotation.z = s * 0.25;
          N['shoulder' + S].rotation.set(-0.3, 0, s * 2.75);
          N['elbow' + S].rotation.x = -0.35;
          curlFingers(S, s, 1.2);
          N['knee' + S].rotation.x = 0.25 * (1 - hop);
          N['ankle' + S].rotation.x = 0.5 * hop;
        }
        N.head.rotation.x = -0.35;
        break;
      }
      case 'dance': {
        const b = tt * Math.PI * 4, sway = Math.sin(b / 2), bob = Math.abs(Math.sin(b));   // two beats a second
        N.pelvis.rotation.set(0.05, 0.3 * sway, 0.12 * sway);
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.set(0.02, -0.06 * sway, -0.05 * sway);
        N.neck.rotation.set(0.15 * Math.sin(b), 0, 0.1 * sway);
        for (const [S, s] of SIDES) {
          const ph = s > 0 ? sway : -sway;
          N['hip' + S].rotation.set(-0.3 - 0.2 * bob, 0, s * 0.12);
          N['knee' + S].rotation.x = 0.55 + 0.35 * bob;
          N['ankle' + S].rotation.x = -0.25 - 0.15 * bob;
          N['shoulder' + S].rotation.set(-1.0 - 0.9 * ph, 0, s * 0.45);
          N['elbow' + S].rotation.x = -1.5 + 0.4 * ph;
          curlFingers(S, s, 0.9);
        }
        break;
      }
      case 'point':
        N.shoulderR.rotation.set(-1.5, 0, -0.05);
        N.elbowR.rotation.x = -0.05;
        curlFingers('R', -1, 1.2);
        N.index1R.rotation.set(0, 0, 0); N.index2R.rotation.z = 0; N.index3R.rotation.z = 0;
        N.shoulderL.rotation.set(0.25, -0.6, 0.75); N.elbowL.rotation.x = -1.6;   // other hand on the hip
        N.pelvis.rotation.y = 0.1;
        break;
      case 'bow': {
        const a = Math.sin(Math.min(1, tt / d) * Math.PI);
        N.pelvis.rotation.x = 0.35 * a;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.18 * a;
        N.neck.rotation.x = 0.25 * a;
        N.hipL.rotation.x = -0.35 * a; N.hipR.rotation.x = -0.35 * a;   // keeps the legs upright under the tipped pelvis
        N.shoulderR.rotation.set(-0.7, 0.6, -0.2); N.elbowR.rotation.x = -1.7;   // hand across the belly
        N.shoulderL.rotation.set(0.45, 0, 0.15); N.elbowL.rotation.x = -1.2;    // hand behind the back
        break;
      }
      case 'sit':   // cross-legged on the floor
        seated = 0.17;
        N.pelvis.rotation.x = -0.1;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.06;
        N.neck.rotation.x = 0.05 + 0.02 * breath;
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(-1.45, -s * 0.45, s * 0.85);
          N['knee' + S].rotation.x = 2.35;
          N['ankle' + S].rotation.x = 0.4;
          N['shoulder' + S].rotation.set(-0.55, 0, s * 0.3);
          N['elbow' + S].rotation.x = -0.55;
          N['wrist' + S].rotation.x = 0.3;
          curlFingers(S, s, 0.4);
        }
        break;
      case 'lie':   // on the back, hands behind the head, one knee up
        seated = 0.13;
        N.pelvis.rotation.x = -Math.PI / 2;
        N.spine1.rotation.x = -0.02 * breath;
        N.neck.rotation.x = 0.35;
        for (const [S, s] of SIDES) {
          N['shoulder' + S].rotation.set(-0.2, 0, s * 2.7);
          N['elbow' + S].rotation.x = -2.3;
          curlFingers(S, s, 0.3);
        }
        N.hipR.rotation.x = -0.9; N.kneeR.rotation.x = 1.7; N.ankleR.rotation.x = -0.4;
        N.ankleL.rotation.x = 0.5;
        break;
      case 'tpose':   // every joint at zero, arms straight out: the rig's reference pose
        for (const [S, s] of SIDES) {
          N['shoulder' + S].rotation.z = s * Math.PI / 2;
          N['elbow' + S].rotation.x = 0;
          curlFingers(S, s, 0);
        }
        N.spine2.rotation.x = 0;
        break;
      case 'stretch':
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = -0.05;
        N.neck.rotation.x = -0.3;
        lift = 0.04;
        for (const [S, s] of SIDES) {
          N['shoulder' + S].rotation.set(-2.9, 0, s * 0.3);
          N['elbow' + S].rotation.x = -0.3;
          N['ankle' + S].rotation.x = 0.35;
          curlFingers(S, s, 0.6);
        }
        break;
      case 'lookHand':
        N.shoulderR.rotation.set(-1.1, 0, -0.2);
        N.elbowR.rotation.x = -1.6;
        curlFingers('R', -1, 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(tt * 3)));
        N.neck.rotation.set(0.2, -0.25, 0); N.head.rotation.x = 0.45;
        break;
      case 'mine':
        for (const [n, r] of Object.entries(SAVED.human || {})) if (N[n]) N[n].rotation.set(r[0], r[1], r[2]);
        break;
      case 'pet': {   // squat down and stroke the dog's head
        const stroke = Math.sin(tt * 6);
        N.pelvis.rotation.x = 0.25;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.1;
        N.neck.rotation.x = 0.3;
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(-1.75, 0, s * 0.25); N['knee' + S].rotation.x = 2.35; N['ankle' + S].rotation.x = -0.75;
        }
        N.shoulderR.rotation.set(-1.05 + 0.12 * stroke, 0, -0.15); N.elbowR.rotation.x = -0.35; N.wristR.rotation.x = 0.4;
        curlFingers('R', -1, 0.15);
        N.shoulderL.rotation.set(-0.5, 0, 0.3); N.elbowL.rotation.x = -1.2;   // forearm resting on the knee
        break;
      }
      case 'throw': {   // overarm throw: arm back, then whip forward
        const k = clamp(tt / d, 0, 1), a = k < 0.35 ? k / 0.35 : 1 - (k - 0.35) / 0.65;
        N.pelvis.rotation.y = 0.4 * (1 - 2 * k);
        N.spine3.rotation.y = 0.3 * (1 - 2 * k);
        N.shoulderR.rotation.set(lerp(-0.4, -2.7, a), 0, -0.4); N.elbowR.rotation.x = -1.4 * a - 0.2;
        N.shoulderL.rotation.set(-0.9 * a, 0, 0.4);
        N.hipL.rotation.x = -0.35; N.kneeL.rotation.x = 0.2; N.hipR.rotation.x = 0.2;
        curlFingers('R', -1, 0.9 * a);
        break;
      }
      case 'pant': {   // hands on knees, getting your breath back
        const br = Math.sin(t * 7);
        N.pelvis.rotation.x = 0.5;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 + 0.03 * br;
        N.neck.rotation.x = -0.35; N.head.rotation.x = -0.2;
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.x = -0.5; N['knee' + S].rotation.x = 0.45; N['ankle' + S].rotation.x = -0.1;
          N['shoulder' + S].rotation.set(-0.95, 0, s * 0.2); N['elbow' + S].rotation.x = -0.2; curlFingers(S, s, 0.5);
        }
        break;
      }
      case 'fan': {   // after a long-exposure photo of a fan dancer: wide open, one arm overhead, a hand behind the head, turning
        const KEYS = [
          { pelvis: [0, 0.5, 0], spine3: [-0.08, 0.15, 0], neck: [0.1, 0.2, 0.1], shoulderL: [0.15, 0, 1.55], shoulderR: [0.15, 0, -1.4], elbowL: [-0.1, 0, 0], elbowR: [-0.2, 0, 0],
            wristL: [0, 0, 0.4], wristR: [0, 0, -0.5], hipL: [0.35, 0, 0.1], kneeL: [0.4, 0, 0], ankleL: [0.5, 0, 0], hipR: [-0.1, 0, -0.05], kneeR: [0.15, 0, 0] },
          { pelvis: [0, -0.15, 0], spine3: [-0.2, -0.1, 0], neck: [-0.45, 0, 0], shoulderR: [-0.2, 0, -2.95], elbowR: [-0.05, 0, 0], wristR: [0.3, 0, 0],
            shoulderL: [0.5, 0, 0.7], elbowL: [-0.3, 0, 0], wristL: [0, 0, 0.6], hipL: [-0.2, 0, 0], kneeL: [0.6, 0, 0], ankleL: [0.7, 0, 0], ankleR: [0.6, 0, 0] },
          { pelvis: [0, -0.55, 0], spine3: [0.06, -0.2, 0.08], neck: [0.2, -0.3, -0.15], shoulderL: [-0.6, 0, 2.5], elbowL: [-2.3, 0, 0], wristL: [0.3, 0, 0],
            shoulderR: [-0.1, 0.2, -1.35], elbowR: [-0.25, 0, 0], wristR: [0, 0, -0.7], hipR: [0.3, 0, -0.1], kneeR: [0.35, 0, 0], ankleR: [0.4, 0, 0], kneeL: [0.2, 0, 0] }];
        const u = tt / 1.8, i0 = Math.floor(u) % 3, i1 = (i0 + 1) % 3, f = smooth(u - Math.floor(u));
        const names = new Set(Object.keys(KEYS[0]).concat(Object.keys(KEYS[1]), Object.keys(KEYS[2])));
        for (const n of names) {
          const a = KEYS[i0][n] || [0, 0, 0], b = KEYS[i1][n] || [0, 0, 0];
          N[n].rotation.set(lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f));
        }
        for (const [S, s] of SIDES) { curlFingers(S, s, 0.15); FINGERS.forEach(([n], k) => { N[n + '1' + S].rotation.z = s * (k - 1.5) * 0.12; }); }   // fingers fanned
        break;
      }
      case 'lounge':   // after a druid lounging in a tree: leaning back on one elbow, a hand behind the head, one knee up
        seated = 0.2;
        N.pelvis.rotation.x = -0.6;
        N.spine2.rotation.x = 0.05 + 0.015 * breath; N.spine4.rotation.x = 0.1;
        N.neck.rotation.set(0.4, 0.25, 0.12);
        N.shoulderR.rotation.set(-0.3, 0, -2.6); N.elbowR.rotation.x = -2.3; curlFingers('R', -1, 0.3);   // hand behind the head
        N.shoulderL.rotation.set(0.75, 0, 0.35); N.elbowL.rotation.x = -0.9; N.wristL.rotation.x = -0.9; curlFingers('L', 1, 0.1);   // propped on the elbow
        N.hipL.rotation.set(-1.75, 0, 0.15); N.kneeL.rotation.x = 2.0; N.ankleL.rotation.x = -0.2;   // knee up
        N.hipR.rotation.set(-1.0, 0.1, -0.05); N.kneeR.rotation.x = 0.25 + 0.06 * Math.sin(t * 0.8); N.ankleR.rotation.x = 0.35;   // the other leg out, idly moving
        break;
      case 'command': {   // after a druid calling on nature: one arm thrust out, palm open, fingers clawed and spread, body twisting into it
        const k = smooth(clamp(tt / 0.3, 0, 1)), shake = 0.03 * Math.sin(tt * 47) * k;
        N.pelvis.rotation.y = -0.25 * k;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.y = -0.1 * k;
        N.neck.rotation.y = -0.15 * k; N.head.rotation.x = -0.1 * k;
        N.clavicleR.rotation.y = 0.2 * k;
        N.shoulderR.rotation.set(-1.45 * k, 0, -0.35 * k); N.elbowR.rotation.x = -0.12 * k; N.wristR.rotation.set(-0.9 * k + shake, 0, 0);
        N.forearmR.rotation.y = 0.9 * k;   // palm turned out
        N.shoulderL.rotation.set(0.6 * k, 0, 0.55 * k); N.elbowL.rotation.x = -0.9 * k; N.wristL.rotation.x = -0.6 * k;
        for (const [S, s] of SIDES) {
          curlFingers(S, s, S === 'R' ? 0.7 * k : 0.5 * k);
          FINGERS.forEach(([n], j) => { N[n + '1' + S].rotation.z = s * (j - 1.5) * 0.25 * k; N[n + '1' + S].rotation.x = -0.35 * k; });
          N['hip' + S].rotation.set(-0.15 * k, 0, s * 0.18 * k); N['knee' + S].rotation.x = 0.3 * k;
        }
        lift = -0.04 * k;
        break;
      }
      case 'shoulders': {   // a slow shoulder roll: up, back, down, forward, twice
        const a = tt / d * Math.PI * 4, k = Math.sin(Math.min(1, tt / d) * Math.PI);
        for (const [S, s] of SIDES) {
          N['clavicle' + S].rotation.set(0, -s * 0.22 * Math.cos(a) * k, s * 0.3 * Math.max(0, Math.sin(a)) * k);   // forward and back, up
          N['scapula' + S].rotation.set(0.25 * Math.sin(a) * k, s * 0.3 * Math.cos(a) * k, -s * 0.15 * Math.sin(a) * k);
          N['shoulder' + S].rotation.set(0.05, 0, s * 0.08);
          N['elbow' + S].rotation.x = -0.15;
          curlFingers(S, s, 0.3);
        }
        N.neck.rotation.x = 0.1 * Math.sin(a) * k; N.head.rotation.x = -0.05 * Math.sin(a) * k;
        N.spine4.rotation.x = -0.06 * Math.cos(a) * k;
        break;
      }
      case 'shrug': {
        const k = Math.sin(Math.min(1, tt / d) * Math.PI);
        for (const [S, s] of SIDES) {
          N['clavicle' + S].rotation.z = s * 0.35 * k;
          N['scapula' + S].rotation.set(-0.15 * k, s * 0.2 * k, -s * 0.15 * k);   // blades ride up and in
          N['shoulder' + S].rotation.set(-0.3, 0, s * 0.35);
          N['elbow' + S].rotation.x = -1.5;
          N['wrist' + S].rotation.y = -s * 0.8;
          curlFingers(S, s, 0.1);
        }
        N.head.rotation.z = 0.15 * k; N.neck.rotation.x = -0.1;
        break;
      }
    }
    if (w < 1) for (const j of jointList) { j.rotation.x *= w; j.rotation.y *= w; j.rotation.z *= w; }
    if (seated) {
      rig.position.set(P.pos.x, P.visY, P.pos.z);
      rig.rotation.y = P.yaw;
      N.pelvis.position.y = lerp(anim.pelvisH, seated, w);
    } else plantFeet(dt, lift * w);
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

  // Hanging from a zipline: both hands on the handle, legs swinging with the speed.
  function poseZip(dt, t) {
    const N = nodes, v = P.zip.v, sw = Math.sin(t * 2.2);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = 0.06 * sw - 0.02 * v;
    for (const [S, s] of SIDES) {
      N['clavicle' + S].rotation.z = s * 0.2;
      N['shoulder' + S].rotation.set(-3.0, 0, s * 0.12);
      N['elbow' + S].rotation.x = -0.15;
      curlFingers(S, s, 1.2);
      N['hip' + S].rotation.x = -0.35 - 0.02 * v - 0.15 * sw * (s > 0 ? 1 : 0.7);
      N['knee' + S].rotation.x = 0.45 + 0.1 * sw;
      N['ankle' + S].rotation.x = 0.4;
    }
    N.neck.rotation.x = -0.15;
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = 1.0;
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
    const lean = 0.12 + 0.3 * run + 0.35 * MA.fly + 0.15 * MA.swim - 0.8 * (MA.ePitch || 0);   // stay upright when it rears or sits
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
    if (M.act && M.act.name === 'roar') {   // the rider punches the air while the ocelot roars
      N.shoulderR.rotation.set(-0.3, 0, -2.7); N.elbowR.rotation.x = -0.4;
    }
    rig.position.set(0, 0.12 + 0.04 * bounce * run, 0);
    rig.rotation.set(0, 0, 0);
    N.pelvis.position.y = 0;
  }

  /* ---------------------------------------------------------------- RAGDOLL
     Point masses at the main joints, held together by distance constraints, falling under gravity and bouncing off
     the level. Each frame the skeleton's bones are aimed at the points, so the whole 77-joint rig flops with them. */
  const RD_NODES = ['pelvis', 'spine2', 'spine4', 'neck', 'head', 'headTop', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'wristL', 'wristR',
                    'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'footL', 'footR'];
  const RD_BONES = [['pelvis', 'spine2'], ['spine2', 'spine4'], ['spine4', 'neck'], ['neck', 'head'], ['head', 'headTop'],
                    ['spine4', 'shoulderL'], ['spine4', 'shoulderR'], ['shoulderL', 'elbowL'], ['elbowL', 'wristL'], ['shoulderR', 'elbowR'], ['elbowR', 'wristR'],
                    ['pelvis', 'hipL'], ['pelvis', 'hipR'], ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['ankleL', 'footL'], ['hipR', 'kneeR'], ['kneeR', 'ankleR'], ['ankleR', 'footR']];
  const RD_BRACES = [['shoulderL', 'shoulderR'], ['hipL', 'hipR'], ['shoulderL', 'hipL'], ['shoulderR', 'hipR'], ['shoulderL', 'hipR'], ['shoulderR', 'hipL'],
                     ['spine2', 'shoulderL'], ['spine2', 'shoulderR'], ['spine2', 'hipL'], ['spine2', 'hipR'], ['neck', 'shoulderL'], ['neck', 'shoulderR'],
                     ['headTop', 'spine4'], ['pelvis', 'spine4']];
  // Which bone points at which particle when the skeleton is posed from the ragdoll (parents first).
  const RD_AIM = [['spine1', 'spine2', 'spine2'], ['spine2', 'spine3', 'mid'], ['spine3', 'spine4', 'spine4'], ['spine4', 'neck', 'neck'],
                  ['neck', 'head', 'head'], ['head', 'headTop', 'headTop']];
  for (const S of ['L', 'R']) {
    RD_AIM.push(['clavicle' + S, 'scapula' + S, 'shoulder' + S], ['scapula' + S, 'shoulder' + S, 'shoulder' + S], ['shoulder' + S, 'elbow' + S, 'elbow' + S],
                ['elbow' + S, 'forearm' + S, 'wrist' + S], ['forearm' + S, 'wrist' + S, 'wrist' + S],
                ['pelvisSide' + S, 'hip' + S, 'hip' + S], ['hip' + S, 'knee' + S, 'knee' + S], ['knee' + S, 'ankle' + S, 'ankle' + S], ['ankle' + S, 'foot' + S, 'foot' + S]);
  }
  const restDir = {};
  for (const d of defs) restDir[d.name] = new T.Vector3(d.p[0], d.p[1], d.p[2]).normalize();
  const RD = { on: false, pts: {}, list: [], cons: [], t: 0, still: 0, from: null };
  const rdTmp = new T.Vector3(), rdTmp2 = new T.Vector3(), rdQ = new T.Quaternion(), rdM = new T.Matrix4();
  function startRagdoll(vx, vy, vz, spin) {
    if (TWO.inP2) { P.act = { type: 'bonk', heavy: true, t: 0, dur: 2.4 }; P.vel.set(vx * 0.5, Math.max(vy, 2), vz * 0.5); P.grounded = false; return; }   // player two falls flat instead
    if (RD.on) return;
    P.tailHang = null; rig.rotation.x = 0;
    if (P.carry) dropProp(false);
    P.vault = null; P.climb = null; P.mantle = null; P.zip = null;
    scene.updateMatrixWorld();
    const h = 1 / 120;
    RD.pts = {}; RD.list = [];
    for (const n of RD_NODES) {
      const p = new T.Vector3().setFromMatrixPosition(nodes[n].matrixWorld);
      const upper = ['head', 'headTop', 'neck', 'spine4', 'shoulderL', 'shoulderR'].includes(n);
      const l = Math.hypot(vx, vz) || 1;
      const ex = upper ? vx / l * spin : 0, ez = upper ? vz / l * spin : 0;   // spin: the top half goes over faster
      const q = { n, p, o: p.clone().sub(rdTmp.set(vx + ex, vy, vz + ez).multiplyScalar(h)), r: n === 'pelvis' || n.startsWith('spine') ? 0.12 : n.startsWith('head') ? 0.1 : 0.06 };
      RD.pts[n] = q; RD.list.push(q);
    }
    RD.cons = [...RD_BONES.map((c) => [c[0], c[1], 1]), ...RD_BRACES.map((c) => [c[0], c[1], 0.5])].map(([a, b, k]) => ({ a: RD.pts[a], b: RD.pts[b], k, L: RD.pts[a].p.distanceTo(RD.pts[b].p) }));
    RD.on = true; RD.t = 0; RD.still = 0; RD.from = null; RD.impact = Math.hypot(vx, vy, vz);
    P.act = { type: 'ragdoll', t: 0 };
    P.grounded = false;
  }
  function rdCollide(q) {
    const R = q.r, p = q.p, fall = (q.o.y - p.y) * 120;   // how fast it was coming down (m/s)
    let hitGround = false;
    const lim = R;
    if (p.x !== inWorldX(p.x, lim)) p.x = inWorldX(p.x, lim);
    if (p.z !== inWorldZ(p.z, lim)) p.z = inWorldZ(p.z, lim);
    if (!inLake(p.x, p.z) && !inPit(p.x, p.z) && p.y < R) { p.y = R; hitGround = true; }
    for (const s of solids) {
      if (p.x < s.x0 - R || p.x > s.x1 + R || p.z < s.z0 - R || p.z > s.z1 + R) continue;
      if (s.ramp) {
        const top = topAt(s, clamp(p.x, s.x0, s.x1), clamp(p.z, s.z0, s.z1));
        if (p.y < top + R && p.y > s.y0) { p.y = top + R; hitGround = true; }
        continue;
      }
      if (p.y < s.y0 - R || p.y > s.y1 + R) continue;
      // Push out through the nearest face.
      const pen = [[p.x - (s.x0 - R), 'x', s.x0 - R], [(s.x1 + R) - p.x, 'x', s.x1 + R], [(s.y1 + R) - p.y, 'y', s.y1 + R],
                   [p.y - (s.y0 - R), 'y', s.y0 - R], [p.z - (s.z0 - R), 'z', s.z0 - R], [(s.z1 + R) - p.z, 'z', s.z1 + R]];
      let best = pen[0];
      for (const e of pen) if (e[0] < best[0]) best = e;
      p[best[1]] = best[2];
      if (best[1] === 'y' && best[2] === s.y1 + R) hitGround = true;
    }
    if (hitGround) { q.o.x = lerp(q.o.x, p.x, 0.35); q.o.z = lerp(q.o.z, p.z, 0.35); }   // friction
    if (hitGround && fall > 2.5 && R > 0.05) { const now = performance.now(); if (!(q.sndT > now)) { q.sndT = now + 250; impactSound(p, fall, R > 0.09 ? 25 : 8, 'body'); } }   // the body meeting the floor
    if (inLake(p.x, p.z) && p.y < WATER_Y) { q.o.lerp(p, 0.08); p.y += 0.0006; }   // water: drag and lift
  }
  function updateRagdoll(dt) {
    const h = 1 / 120, steps = Math.min(8, Math.max(1, Math.round(dt / h)));
    RD.t += dt; if (P.act) P.act.t = RD.t;
    let fastest = 0;
    for (let k = 0; k < steps; k++) {
      for (const q of RD.list) {
        const vx = (q.p.x - q.o.x) * 0.996, vy = (q.p.y - q.o.y) * 0.996, vz = (q.p.z - q.o.z) * 0.996;
        q.o.copy(q.p);
        q.p.x += vx; q.p.y += vy - TUNE.gravity * h * h; q.p.z += vz;
      }
      for (let it = 0; it < 6; it++) {
        for (const c of RD.cons) {
          rdTmp.subVectors(c.b.p, c.a.p);
          const d = rdTmp.length() || 1e-6, diff = (d - c.L) / d * 0.5 * c.k;
          c.a.p.addScaledVector(rdTmp, diff); c.b.p.addScaledVector(rdTmp, -diff);
        }
        if (it % 2 === 1) for (const q of RD.list) rdCollide(q);
      }
    }
    for (const q of RD.list) fastest = Math.max(fastest, q.p.distanceTo(q.o) / h);
    const pel = RD.pts.pelvis.p;
    P.pos.set(pel.x, 0, pel.z);
    P.pos.y = groundBelow({ pos: rdTmp2.set(pel.x, pel.y, pel.z) }, 0.1, 0.5);
    P.visY = P.pos.y;
    P.vel.set((pel.x - RD.pts.pelvis.o.x) / h, 0, (pel.z - RD.pts.pelvis.o.z) / h);
    RD.still = fastest < 0.4 ? RD.still + dt : 0;
    if (inLake(pel.x, pel.z) && pel.y < WATER_Y + 0.15) {   // landed in water: just start swimming
      endRagdoll(true);
      P.swim = true; P.pos.y = WATER_Y - SWIM_FLOAT; P.visY = P.pos.y; P.act = null;
      return;
    }
    if ((RD.still > 0.5 && RD.t > 1) || RD.t > 5 || (input.jump && RD.t > 0.8)) endRagdoll(false);
  }
  // Back on your feet: which way you landed decides how you get up.
  function endRagdoll(quiet) {
    const pts = RD.pts;
    const x = rdTmp.subVectors(pts.shoulderL.p, pts.shoulderR.p), y = rdTmp2.subVectors(pts.spine4.p, pts.pelvis.p);
    const fwd = new T.Vector3().crossVectors(x, y);
    const faceUp = fwd.y > 0;
    const ax = (pts.ankleL.p.x + pts.ankleR.p.x) / 2 - pts.pelvis.p.x, az = (pts.ankleL.p.z + pts.ankleR.p.z) / 2 - pts.pelvis.p.z;
    // Remember the limp pose so the get-up can blend out of it.
    const from = new Map();
    for (const [j] of RD_AIM) from.set(nodes[j], nodes[j].quaternion.clone());
    RD.from = { q: from, pelvisQ: nodes.pelvis.getWorldQuaternion(new T.Quaternion()), pelvisP: nodes.pelvis.getWorldPosition(new T.Vector3()) };
    RD.on = false;
    P.yaw = faceUp ? Math.atan2(ax, az) : Math.atan2(-ax, -az);   // on your back you get up facing your feet; face down, facing your head
    P.vel.set(0, 0, 0); P.grounded = true;
    // How she gets up depends on how she landed and how hard: a kip-up off her back after a fast fall, rolling up to
    // her knees, or the push-up / sit-up; a big hit leaves her dazed for a moment after.
    const r = Math.random(), hard = (RD.impact || 0) > 9;
    let variant = '';
    if (faceUp && (RD.impact || 0) > 6 && r < 0.45) variant = 'kip';
    else if (r < (faceUp ? 0.7 : 0.5)) variant = 'kneel';
    const start = variant === 'kip' ? 1.0 : variant === 'kneel' ? 0.25 : faceUp ? 1.4 : 0.25;
    const dur = variant === 'kip' ? 2.15 : variant === 'kneel' ? 2.1 : faceUp ? 2.4 : 2.2;
    P.act = quiet ? null : { type: 'bonk', heavy: true, front: !faceUp, variant, dazed: hard, t: start, dur, blendT: 0 };
  }
  // Pose the skeleton from the particles.
  function poseRagdoll() {
    const N = nodes, pts = RD.pts;
    rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0);
    rig.updateMatrixWorld(true);
    const xa = rdTmp.subVectors(pts.hipL.p, pts.hipR.p).normalize();
    const ya = rdTmp2.subVectors(pts.spine2.p, pts.pelvis.p).normalize();
    const za = new T.Vector3().crossVectors(xa, ya).normalize();
    ya.crossVectors(za, xa).normalize();
    N.pelvis.quaternion.setFromRotationMatrix(rdM.makeBasis(xa, ya, za));
    N.pelvis.position.copy(pts.pelvis.p).multiplyScalar(1 / RIG_SCALE);
    N.pelvis.updateWorldMatrix(false, false);
    const target = new T.Vector3(), jw = new T.Vector3();
    for (const [jn, cn, tn] of RD_AIM) {
      const j = N[jn];
      j.quaternion.identity();
      j.updateWorldMatrix(false, false);
      if (tn === 'mid') target.addVectors(pts.spine2.p, pts.spine4.p).multiplyScalar(0.5); else target.copy(pts[tn].p);
      jw.setFromMatrixPosition(j.matrixWorld);
      rdQ.setFromRotationMatrix(j.parent.matrixWorld).invert();
      const dLocal = target.sub(jw).applyQuaternion(rdQ);
      if (dLocal.lengthSq() > 1e-8) j.quaternion.setFromUnitVectors(restDir[cn], dLocal.normalize());
      j.updateWorldMatrix(false, false);
    }
    for (const [S, s] of SIDES) curlFingers(S, s, 0.35);   // limp hands
    anim.pelvisH = 1.0;
  }
  // For a moment after getting up starts, slide from the limp pose into the get-up pose.
  const blendQ = new T.Quaternion();
  function blendFromRagdoll(dt) {
    const a = P.act;
    if (!RD.from || a.blendT === undefined) return;
    a.blendT += dt;
    const w = 1 - smooth(clamp(a.blendT / 0.4, 0, 1));
    if (w <= 0) { RD.from = null; return; }
    for (const [j, q] of RD.from.q) { blendQ.copy(j.quaternion); j.quaternion.copy(q).slerp(blendQ, 1 - w); }
    rig.updateMatrixWorld(true);
    const rigQ = rig.getWorldQuaternion(new T.Quaternion()).invert();
    const fromLocalQ = rigQ.clone().multiply(RD.from.pelvisQ);
    N_pelvisBlend(fromLocalQ, rig.worldToLocal(RD.from.pelvisP.clone()), w);
  }
  function N_pelvisBlend(fromQ, fromP, w) {
    const pel = nodes.pelvis;
    blendQ.copy(pel.quaternion);
    pel.quaternion.copy(fromQ).slerp(blendQ, 1 - w);
    pel.position.lerp(fromP, w);
  }

  /* ---------------------------------------------------------------- MOTION TRAIL
     A multiple exposure, like Marey's chronophotographs: B (or the Trail button) leaves fading copies of whoever you
     are playing every 0.09 s, so you can read a jump, a run cycle or a dance as one picture. Skeleton only. */
  const TRAIL = { on: false, key: '', slots: [], t: 0, n: 8, every: 0.09, head: 0 };
  const trailBall = new T.SphereGeometry(1, 8, 6);
  function trailSubject() {
    if (riding) return { key: 'mount', N: MN, defs: OC.defs };
    if (ctrl === 'human') {
      if (P.form !== 'human' && P.formCr && !MORPH.on) return { key: 'form:' + P.form, N: P.formCr.N, defs: P.formCr.c.defs };
      return { key: 'human', N: nodes, defs };
    }
    if (ctrl === 'dog') return { key: 'dog', N: DN, defs: SHIBA.defs };
    const cr = CRITTERS.find((q) => q.id === ctrl);
    return cr ? { key: 'critter:' + cr.id, N: cr.N, defs: cr.c.defs } : null;
  }
  function trailClear() {
    for (const sl of TRAIL.slots) { scene.remove(sl.balls, sl.lines); sl.balls.dispose(); sl.lines.geometry.dispose(); }
    TRAIL.slots = []; TRAIL.key = '';
  }
  function trailBuild(sub) {
    trailClear();
    const objs = sub.defs.map((d) => sub.N[d.name]), idx = {};
    sub.defs.forEach((d, i) => { idx[d.name] = i; });
    const balls = [], pairs = [];
    sub.defs.forEach((d, i) => { if (!d.end) balls.push([i, d.r]); if (d.parent) pairs.push([i, idx[d.parent]]); });
    for (let k = 0; k < TRAIL.n; k++) {
      const bm = new T.InstancedMesh(trailBall, new T.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false }), balls.length);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(pairs.length * 6), 3));
      const lines = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      bm.frustumCulled = lines.frustumCulled = false; bm.visible = lines.visible = false;
      scene.add(bm, lines);
      TRAIL.slots.push({ balls: bm, lines, age: 99 });
    }
    Object.assign(TRAIL, { key: sub.key, objs, balls, pairs, t: 0, head: 0 });
  }
  const trailV = new T.Vector3(), trailM = new T.Matrix4(), trailQ = new T.Quaternion(), trailS = new T.Vector3();
  function updateTrail(dt) {
    if (!TRAIL.on) { if (TRAIL.slots.length) trailClear(); return; }
    const sub = trailSubject();
    if (!sub) return;
    if (sub.key !== TRAIL.key) trailBuild(sub);
    for (const sl of TRAIL.slots) sl.age += dt;
    if ((TRAIL.t -= dt) <= 0) {   // take an exposure into the oldest slot
      TRAIL.t = TRAIL.every;
      const sl = TRAIL.slots[TRAIL.head];
      TRAIL.head = (TRAIL.head + 1) % TRAIL.slots.length;
      TRAIL.objs[0].parent.updateMatrixWorld(true);
      const pos = TRAIL.objs.map((o) => new T.Vector3().setFromMatrixPosition(o.matrixWorld));
      const scale = new T.Vector3().setFromMatrixScale(TRAIL.objs[0].matrixWorld).x;
      TRAIL.balls.forEach(([i, r], k) => sl.balls.setMatrixAt(k, trailM.compose(pos[i], trailQ, trailS.setScalar(r * scale))));
      sl.balls.instanceMatrix.needsUpdate = true;
      const arr = sl.lines.geometry.attributes.position.array;
      TRAIL.pairs.forEach(([a, b], k) => { arr.set([pos[a].x, pos[a].y, pos[a].z, pos[b].x, pos[b].y, pos[b].z], k * 6); });
      sl.lines.geometry.attributes.position.needsUpdate = true;
      sl.age = 0;
    }
    const life = TRAIL.every * TRAIL.slots.length;
    for (const sl of TRAIL.slots) {
      const o = Math.max(0, 1 - sl.age / life);
      sl.balls.material.opacity = 0.4 * o; sl.lines.material.opacity = 0.45 * o;
      sl.balls.visible = sl.lines.visible = o > 0.01;
    }
  }
  function toggleTrail() {
    TRAIL.on = !TRAIL.on;
    $('bTrail').classList.toggle('on', TRAIL.on);
    toast(TRAIL.on ? 'Motion trail on' : 'Motion trail off');
  }

  /* ---------------------------------------------------------------- PARTIAL SHIFTS
     Part of her changes without a full transformation, and it looks physical: bones lengthen and grow out, joints
     crack into place. No glow. They combine.
       Cat legs (L):    her feet lengthen and she runs on her toes. Higher jumps, faster sprint, soft landings.
       Glide wings (O): long finger bones grow from her hands, bat-style. Hold jump while falling to glide.
       Gecko grip (I):  her fingertips and toes swell into grip pads. Any wall can be climbed, not just green ones.
       Balance tail (Y): nine vertebrae grow from the base of her spine. She runs rails and ledges without falling
                        off, pivots at a sprint instead of skidding, and in the air C hooks it over a bar or edge to hang
                        upside down and swing (stick pumps, jump lets go with a flip, C drops).
     Xbox: hold Y to step through them (tap Y is still the dog trick). Touch: the Shift button. */
  const SHIFTS = ['legs', 'wings', 'grip', 'tail'];
  const SHIFT_NAME = { legs: 'Cat legs', wings: 'Glide wings', grip: 'Gecko grip', tail: 'Balance tail' };
  const SHIFT_CYCLE = [[], ['legs'], ['wings'], ['grip'], ['tail'], ['legs', 'wings', 'grip', 'tail']];
  const SHIFT = { on: { legs: false, wings: false, grip: false, tail: false }, k: { legs: 0, wings: 0, grip: 0, tail: 0 }, cycle: 0, glideK: 0, wing: [], turn: 0, prevYaw: 0, kick: 0 };
  const shiftK = (n) => SHIFT.k[n];
  function setShift(n, on) {
    if (SHIFT.on[n] === on) return;
    if (on && !can('shift', n)) { toast(SHIFT_NAME[n] + ': not unlocked'); return; }
    SHIFT.on[n] = on;
    sfx('crack', on ? 1 : 0.6); cam.shake = Math.max(cam.shake, on ? 0.12 : 0.06);
    toast(SHIFT_NAME[n] + (on ? '' : ': back to normal'));
    uiKey = '';
  }
  function shiftInput() {
    if (!MOD.shifts) return;
    if ((input.shiftLegs || input.shiftWings || input.shiftGrip || input.shiftTail || input.shiftCycle) && isJammed()) return jammedNote();
    if (input.shiftLegs) setShift('legs', !SHIFT.on.legs);
    if (input.shiftWings) setShift('wings', !SHIFT.on.wings);
    if (input.shiftGrip) setShift('grip', !SHIFT.on.grip);
    if (input.shiftTail) setShift('tail', !SHIFT.on.tail);
    if (input.shiftCycle) {
      SHIFT.cycle = (SHIFT.cycle + 1) % SHIFT_CYCLE.length;
      const want = SHIFT_CYCLE[SHIFT.cycle].filter((n) => can('shift', n));   // only what she has unlocked
      for (const n of SHIFTS) setShift(n, want.includes(n));
      if (!want.length) toast('No shift');
    }
  }
  function shiftReset() {
    for (const n of SHIFTS) { SHIFT.on[n] = false; SHIFT.k[n] = 0; }
    SHIFT.cycle = 0; SHIFT.glideK = 0; P.glide = false; P.tailHang = null;
  }
  const gripOn = () => SHIFT.k.grip > 0.6;

  // The wing bones: four long rays from each hand, each two bones long, folding down along the arm when not gliding.
  const WING_RAYS = [[[0, -1, -0.05], 1.05], [[0, -0.8, -0.6], 0.98], [[0, -0.35, -0.94], 0.88], [[0, 0.15, -1], 0.7]];
  (function buildWings() {
    const boneMat = new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 });
    const ball = new T.SphereGeometry(1, 12, 8), boneGeo = new T.CylinderGeometry(0.55, 1, 1, 6), down = new T.Vector3(0, -1, 0);
    for (const [S, s] of SIDES) {
      const jm = new T.MeshStandardMaterial({ color: s > 0 ? 0x3d95ff : 0xff5a52, roughness: 0.45 });
      const root = new T.Group();
      root.position.set(0, -0.03, 0);
      root.userData.shift = true; nodes['hand' + S].add(root);
      const rays = [];
      for (const [dir, len] of WING_RAYS) {
        const g = new T.Group();
        const spread = new T.Quaternion().setFromUnitVectors(down, new T.Vector3(...dir).normalize());
        const fold = new T.Quaternion().setFromUnitVectors(down, new T.Vector3(0, -1, -0.12).normalize());
        let parent = g;
        for (let i = 0; i < 2; i++) {   // two bones per ray, a joint at each knuckle
          const seg = len * (i ? 0.45 : 0.55);
          const j = new T.Mesh(ball, jm); j.scale.setScalar(0.018 - i * 0.004); j.castShadow = true; parent.add(j);
          const b = new T.Mesh(boneGeo, boneMat); b.scale.set(0.012, seg, 0.012); b.position.y = -seg / 2; b.castShadow = true; parent.add(b);
          const next = new T.Group(); next.position.y = -seg; parent.add(next); parent = next;
        }
        root.add(g);
        rays.push({ g, spread, fold });
      }
      root.visible = false;
      SHIFT.wing.push({ root, rays });
    }
  })();
  const FINGER_PADS = [];
  for (const [S] of SIDES) {
    for (const f of ['index', 'middle', 'ring', 'pinky', 'thumb']) FINGER_PADS.push(nodes[f + '3' + S].children[0]);
    for (let i = 1; i <= 5; i++) FINGER_PADS.push(nodes['toe' + i + 'b' + S].children[0]);
  }
  const PAD_BASE = FINGER_PADS.map((m) => m.scale.x);
  const FOOT_Z = nodes.footL.position.z;
  // The balance tail: nine vertebrae from the base of the spine, tapering, grown out like the wings.
  const TAIL_SEG = 9, TAILV = [];
  let TAIL_LEN = 0;
  (function buildBalanceTail() {
    const boneMat = new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 }), jm = new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 });
    const ball = new T.SphereGeometry(1, 12, 8), boneGeo = new T.CylinderGeometry(0.55, 1, 1, 6);
    const root = new T.Group();
    root.position.set(0, -0.03, -0.07);
    root.userData.shift = true; nodes.pelvis.add(root);
    let parent = root;
    for (let i = 0; i < TAIL_SEG; i++) {
      const f = i / (TAIL_SEG - 1), r = lerp(0.024, 0.009, f), seg = lerp(0.11, 0.075, f);
      const g = new T.Group(); parent.add(g);
      const j = new T.Mesh(ball, jm); j.scale.setScalar(r); j.castShadow = true; g.add(j);
      const b = new T.Mesh(boneGeo, boneMat); b.scale.set(r * 0.72, seg, r * 0.72); b.position.y = -seg / 2; b.castShadow = true; g.add(b);
      const next = new T.Group(); next.position.y = -seg; g.add(next);
      TAILV.push(g); parent = next; TAIL_LEN += seg * RIG_SCALE;
    }
    root.visible = false;
    SHIFT.tailRoot = root;
  })();
  function poseBalanceTail() {
    const kt = SHIFT.k.tail, root = SHIFT.tailRoot;
    root.visible = kt > 0.01 && P.form === 'human';
    root.scale.setScalar(Math.max(0.001, kt));
    if (kt <= 0.01) return;
    const t = performance.now() / 1000;
    if (P.tailHang) {   // straight up to the bar, the last vertebrae curled over it
      root.rotation.set(0, 0, 0);
      TAILV.forEach((g, i) => g.rotation.set(i >= TAIL_SEG - 3 ? 0.75 : 0.02 * Math.sin(t * 2 + i), 0, 0));
      return;
    }
    const hs = Math.hypot(P.vel.x, P.vel.z), run = clamp(hs / 7, 0, 1), air = P.grounded ? 0 : 1, bal = anim.balance || 0;
    root.rotation.set(1.05 + 0.45 * run + 0.2 * air, clamp(-SHIFT.turn * 0.08, -0.5, 0.5) + 0.6 * SHIFT.kick * Math.sin(t * 20), 0);   // streams out behind at speed, swings out against a turn
    TAILV.forEach((g, i) => {
      g.rotation.x = 0.04 + 0.06 * Math.sin(t * 1.6 - i * 0.5) * (1 - run) + 0.05 * run * Math.sin(t * 9 - i * 0.6);
      g.rotation.y = clamp(-SHIFT.turn * 0.03, -0.15, 0.15) + 0.18 * bal * Math.sin(t * 2.2 - i * 0.45) + 0.03 * Math.sin(t * 1.1 - i * 0.4);   // sways to balance on a rail
    });
  }
  // Hanging by the tail: in the air, C hooks it over a bar or the edge of anything overhead.
  function tryTailHang() {
    if (shiftK('tail') < 0.6 || P.swim || P.climb || P.zip || P.carry || P.form !== 'human') return false;
    let best = null, bd = 0.9;
    for (const s of solids) {
      if (s.prop || s.edge || s.ramp || s.tilt) continue;
      const above = s.y0 - P.pos.y;
      if (above < 1.0 || above > 3.0) continue;
      const cx = clamp(P.pos.x, s.x0, s.x1), cz = clamp(P.pos.z, s.z0, s.z1);
      let d = Math.hypot(P.pos.x - cx, P.pos.z - cz), ax = cx, az = cz;
      if (d < 1e-4) {   // under something wide: wrap the tail over its nearest edge
        const ex = [P.pos.x - s.x0, s.x1 - P.pos.x, P.pos.z - s.z0, s.z1 - P.pos.z], m = Math.min(...ex);
        if (m > 0.9) continue;
        d = m;
        if (m === ex[0]) ax = s.x0; else if (m === ex[1]) ax = s.x1; else if (m === ex[2]) az = s.z0; else az = s.z1;
      }
      if (d > bd) continue;
      if (s.y0 - TAIL_LEN - 1.0 < groundBelow({ pos: new T.Vector3(ax, s.y0 - 0.1, az) }, 0.2, 0.05)) continue;   // room to hang head-down
      bd = d; best = new T.Vector3(ax, s.y0, az);
    }
    if (!best) return false;
    const yaw = Math.hypot(P.vel.x, P.vel.z) > 0.5 ? Math.atan2(P.vel.x, P.vel.z) : P.yaw;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), Lc = TAIL_LEN + 0.35;
    P.tailHang = { anchor: best, L: TAIL_LEN, yaw, phi: clamp(Math.atan2((P.pos.x - best.x) * fx + (P.pos.z - best.z) * fz, TAIL_LEN), -1, 1),
                   w: (P.vel.x * fx + P.vel.z * fz) / Lc };
    P.act = null; P.vel.set(0, 0, 0);
    sfx('grab'); sfx('creak', 0.5);
    return true;
  }
  function updateTailHang(dt) {
    const h = P.tailHang, Lc = h.L + 0.35;
    const cfx = -Math.sin(cam.yaw), cfz = -Math.cos(cam.yaw), crx = Math.cos(cam.yaw), crz = -Math.sin(cam.yaw);
    const wx = cfx * input.my + crx * input.mx, wz = cfz * input.my + crz * input.mx;
    let fx = Math.sin(h.yaw), fz = Math.cos(h.yaw);
    const pump = wx * fx + wz * fz, side = wx * fz - wz * fx;
    h.w += (-(9.8 / Lc) * Math.sin(h.phi) + pump * TUNE.hangPump * Math.cos(h.phi)) * dt;   // a pendulum; push the stick along the swing to pump it
    h.w *= Math.exp(-0.25 * dt);
    h.phi += h.w * dt;
    if (Math.abs(h.phi) > 1.45) { h.phi = Math.sign(h.phi) * 1.45; h.w *= -0.3; }
    h.yaw += side * 1.4 * dt;   // the stick sideways turns her slowly round the bar
    fx = Math.sin(h.yaw); fz = Math.cos(h.yaw);
    const sp = Math.sin(h.phi), cp = Math.cos(h.phi);
    P.pos.set(h.anchor.x + fx * sp * h.L, h.anchor.y - cp * h.L - RIG_SCALE, h.anchor.z + fz * sp * h.L);   // as if standing with her pelvis where it hangs
    P.vel.set(fx * cp * h.L * h.w, sp * h.L * h.w, fz * cp * h.L * h.w);
    P.visY = P.pos.y; P.grounded = false; P.yaw = h.yaw; P.act = null;
    if (input.jump) {   // let go and flip upright
      P.tailHang = null; rig.rotation.x = 0;
      P.vel.y = Math.max(P.vel.y, 0) + 4.5; P.act = { type: 'flip', t: 0, dur: 0.55 }; P.airJumps = 1;
      sfx('jump');
    } else if (input.crouch || shiftK('tail') < 0.5) { P.tailHang = null; rig.rotation.x = 0; }   // drop
  }
  function poseTailHang() {   // upside down under the bar, arms dangling, knees bent, swinging
    const N = nodes, h = P.tailHang;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(-2.9 + 0.35 * h.phi, 0, s * 0.25);
      N['elbow' + S].rotation.x = -0.25; curlFingers(S, s, 0.3);
      N['hip' + S].rotation.set(-0.35 - 0.25 * h.phi, 0, s * 0.1); N['knee' + S].rotation.x = 0.9; N['ankle' + S].rotation.x = 0.3;
    }
    N.spine2.rotation.x = -0.1; N.neck.rotation.x = -0.5; N.head.rotation.x = -0.3;
    N.pelvis.position.y = 1.0;
    rig.rotation.order = 'YXZ';
    rig.rotation.set(Math.PI - h.phi, h.yaw, 0);   // the body hangs along the line from the bar
    const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw), sp = Math.sin(h.phi), cp = Math.cos(h.phi);
    const pel = new T.Vector3(h.anchor.x + fx * sp * h.L, h.anchor.y - cp * h.L, h.anchor.z + fz * sp * h.L);
    const off = new T.Vector3(0, RIG_SCALE, 0).applyEuler(rig.rotation);
    rig.position.copy(pel).sub(off);
  }

  function updateShift(dt) {
    for (const n of SHIFTS) SHIFT.k[n] = damp(SHIFT.k[n], SHIFT.on[n] ? 1 : 0, 4, dt);
    // Bone growth: longer feet, bigger finger and toe pads, wings out of the hands.
    for (const [S] of SIDES) nodes['foot' + S].position.z = lerp(FOOT_Z, FOOT_Z * 2, SHIFT.k.legs);
    FINGER_PADS.forEach((m, i) => m.scale.setScalar(PAD_BASE[i] * (1 + 1.3 * SHIFT.k.grip)));
    SHIFT.glideK = damp(SHIFT.glideK, P.glide ? 1 : 0, 6, dt);
    const dy = Math.atan2(Math.sin(P.yaw - SHIFT.prevYaw), Math.cos(P.yaw - SHIFT.prevYaw));
    SHIFT.turn = damp(SHIFT.turn, dt > 0 ? dy / dt : 0, 8, dt); SHIFT.prevYaw = P.yaw;
    SHIFT.kick = Math.max(0, SHIFT.kick - dt * 2.5);
    for (const w of SHIFT.wing) {
      const k = SHIFT.k.wings;
      w.root.visible = k > 0.01 && P.form === 'human';
      w.root.scale.setScalar(Math.max(0.001, k));
      for (const r of w.rays) r.g.quaternion.slerpQuaternions(r.fold, r.spread, SHIFT.glideK);
    }
  }
  // Glide: hold jump while falling, with the wings out. A slow, steerable fall that carries you a long way.
  function shiftGlide(wx, wz, mag, dt) {
    P.glide = SHIFT.k.wings > 0.8 && !P.grounded && !P.swim && !P.climb && !P.zip && !P.mantle && input.up && P.vel.y < 0.5 && !RD.on;
    if (!P.glide) return false;
    P.vel.y = Math.max(P.vel.y, -TUNE.glideSink);
    const fx = mag > 0.2 ? wx / mag : Math.sin(P.yaw), fz = mag > 0.2 ? wz / mag : Math.cos(P.yaw);
    const sp = Math.max(TUNE.glideSpeed * 0.7, Math.hypot(P.vel.x, P.vel.z));
    P.vel.x = damp(P.vel.x, fx * Math.min(TUNE.glideSpeed, sp), 1.6, dt); P.vel.z = damp(P.vel.z, fz * Math.min(TUNE.glideSpeed, sp), 1.6, dt);
    P.yaw = Math.atan2(P.vel.x, P.vel.z);
    return true;
  }
  // Pose changes on top of the normal animation: toe-walking cat legs, arms spread for a glide, then the feet re-planted.
  function poseShift(dt) {
    if (RD.on || P.form !== 'human') return;
    if (P.tailHang) { poseTailHang(); poseBalanceTail(); return; }
    if (rig.rotation.x) rig.rotation.x = 0;
    poseBalanceTail();
    const N = nodes, kl = SHIFT.k.legs, kg = SHIFT.glideK;
    const L = (node, x, y, z, w) => { node.rotation.x = lerp(node.rotation.x, x, w); node.rotation.y = lerp(node.rotation.y, y, w); node.rotation.z = lerp(node.rotation.z, z, w); };
    const replant = kl > 0.01 && P.grounded && !P.climb && !P.zip && !P.swim && !P.mantle;
    const lowest = () => { rig.updateMatrixWorld(true); let low = Infinity; for (const p of solePoints) low = Math.min(low, p.matrixWorld.elements[13]); return low; };
    const before = replant ? lowest() : 0;
    if (kl > 0.01 && !P.climb && !P.zip) for (const [S] of SIDES) {
      N['hip' + S].rotation.x -= 0.18 * kl;
      N['knee' + S].rotation.x += 0.35 * kl;
      N['ankle' + S].rotation.x += 0.75 * kl;   // heel up: she stands on the balls of her feet
      for (let i = 1; i <= 5; i++) N['toe' + i + 'a' + S].rotation.x -= 0.65 * kl;   // toes flat on the ground
    }
    if (kg > 0.01) {
      for (const [S, s] of SIDES) {
        L(N['clavicle' + S], 0, 0, s * 0.2, kg); L(N['shoulder' + S], -0.15, 0, s * 1.45, kg);
        L(N['elbow' + S], 0, 0, 0, kg); L(N['wrist' + S], 0, 0, 0, kg);
        L(N['hip' + S], 0.25, 0, s * 0.06, kg); L(N['knee' + S], 0.35, 0, 0, kg); L(N['ankle' + S], 0.5, 0, 0, kg);
      }
      L(N.spine2, -0.12, 0, 0, kg); L(N.neck, 0.25, 0, 0, kg);
    }
    if (replant) N.pelvis.position.y += (before - lowest()) / RIG_SCALE;   // keep her feet on the ground on tiptoe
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
              pitch: 0, roll: 0, turn: 0, visY: 0,
              act: null, idleT: 0, follow: false, wet: false, spin: 0, dashCool: 0, stuckT: 0 };
  // act: an emote or idle behaviour { name, t, dur, auto }. follow: coming to you after a call. spin: barrel roll progress.
  const MEMOTES = ['roar', 'rear', 'sit', 'lie', 'stretch', 'shake', 'mine'];
  const MLABEL = { roar: 'Roar', rear: 'Rear up', sit: 'Sit', lie: 'Lie down', stretch: 'Stretch', shake: 'Shake', mine: 'My pose', groom: 'Groom' };
  const MDUR = { roar: 1.8, rear: 2.2, stretch: 2.4, shake: 1.4 };   // sit and lie hold until it moves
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
    M.act = null; M.follow = false; M.spin = 0; M.idleT = 0; M.wet = false;
  }
  resetMount();
  if (!MOD.mount) { mountRoot.visible = false; membrane.visible = false; M.pos.set(0, PARKED, 0); }

  function nearMount() {
    const cx = M.pos.x - Math.sin(M.yaw) * 0.6, cz = M.pos.z - Math.cos(M.yaw) * 0.6;   // middle of the body
    return Math.hypot(P.pos.x - cx, P.pos.z - cz) < MT.rideDist && Math.abs(P.pos.y - M.pos.y) < 3;
  }
  function mountUp() {
    riding = true;
    P.swim = P.crouch = P.wantCrouch = false;
    P.act = P.zip = null;
    saddle.add(rig);
    cam.dist = Math.max(cam.dist, 10);
    sfx('grab');
    // The Shiba comes too if it is close by and on dry land.
    if (!DOG.aboard && DOG.state === 'land' && Math.hypot(DOG.pos.x - P.pos.x, DOG.pos.z - P.pos.z) < 8) {
      dogBoard(); toast('The Shiba hops on behind you');
    }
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
    if (DOG.aboard) dogDisembark();
  }

  function updateMount(dt) {
    // Only the rider's input steers it. Left alone in the air it glides down and lands; in the water it floats.
    let wx = 0, wz = 0, mag = 0, aiVy = null, aiBoost = false;
    if (riding) {
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
      wx = fx * input.my + rx * input.mx; wz = fz * input.my + rz * input.mx;
      mag = Math.min(1, Math.hypot(wx, wz));
    } else if (M.follow) {
      // Called: walk or gallop to you, or fly if you are far, high up, across water, or it is stuck.
      const tx = P.pos.x - M.pos.x, tz = P.pos.z - M.pos.z, dist = Math.hypot(tx, tz), dy = P.pos.y - M.pos.y;
      if (dist < 3.4 && Math.abs(dy) < 2.2) M.follow = false;
      else {
        wx = tx / dist; wz = tz / dist; mag = M.state === 'fly' ? clamp(dist / 12, 0.2, 1) : 1; aiBoost = dist > 10;
        const hsNow = M.lastMoved === undefined ? 6 : M.lastMoved;   // how fast it really went last frame
        M.stuckT = M.state === 'land' && hsNow < 1 ? M.stuckT + dt : 0;
        const wantFly = dist > 22 || dy > 2.2 || (P.swim !== (M.state === 'swim') && dist > 6) || M.stuckT > 1.2;
        if (M.state === 'land' && M.grounded && wantFly) { M.state = 'fly'; M.vel.y = 6; M.grounded = false; M.stuckT = 0; }
        if (M.state === 'swim' && !inLake(P.pos.x, P.pos.z) && dist < 8) { M.state = 'fly'; M.vel.y = 9; }
        // In the air: cruise 6 m above you, slow down as it gets close, then come down and land beside you.
        if (M.state === 'fly') aiVy = dist < 7 ? -5 : clamp((P.pos.y + 6 - M.pos.y) * 1.2, -7, 7);
      }
    }
    const up = riding && input.up, down = riding && input.down, jump = riding && input.jump;
    const boost = riding ? input.sprint : aiBoost;

    // Dash: pounce on land, barrel roll in the air, a burst of speed in the water.
    M.dashCool = Math.max(0, M.dashCool - dt);
    if (riding && input.roll && M.dashCool === 0) {
      const fx = Math.sin(M.yaw), fz = Math.cos(M.yaw);
      if (M.state === 'land' && M.grounded) { M.vel.x += fx * 9; M.vel.z += fz * 9; M.vel.y = 7; M.grounded = false; }
      else if (M.state === 'fly') { M.spin = 1e-4; M.vel.x += fx * 10; M.vel.z += fz * 10; }
      else if (M.state === 'swim') { M.vel.x += fx * 7; M.vel.z += fz * 7; }
      M.dashCool = 0.9; M.act = null;
      sfx('whoosh');
    }
    if (M.spin > 0) { M.spin += dt / 0.7; if (M.spin >= 1) M.spin = 0; }

    // Emotes while riding: number keys / d-pad pick one, the emote button steps through them.
    if (riding) {
      let ei = typeof input.emote === 'number' ? input.emote : -1;
      if (input.emoteNext) ei = (MEMOTES.indexOf(M.act && M.act.name) + 1) % MEMOTES.length;
      let n = MEMOTES[ei];
      if (n === 'mine' && !SAVED.ocelot) { toast('Save an ocelot pose in pose mode first (P)'); n = null; }
      if (n && (n === 'roar' || (M.state === 'land' && M.grounded))) {
        M.act = { name: n, t: 0, dur: MDUR[n] || Infinity }; toast(MLABEL[n]);
        if (n === 'roar') { sfx('roar', 1, M.pos); if (DOG.aboard) setTimeout(bark, 900); }   // the dog joins in
      }
    }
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
        if (M.grounded) { M.vel.y = MT.jumpV; M.grounded = false; footstep(M.pos, 8, 1, true); }
        else { M.state = 'fly'; M.vel.y = Math.max(M.vel.y, 4); }   // second press in the air: take off
      }
      if (M.state === 'land') M.vel.y -= MT.gravity * dt;
    } else if (M.state === 'fly') {
      const sp = mag * (boost ? MT.flyBoost : MT.fly);   // flies where it faces, so turns are banked arcs
      M.vel.x = damp(M.vel.x, hx * sp, 1.8, dt);
      M.vel.z = damp(M.vel.z, hz * sp, 1.8, dt);
      // Near the ground with no climb held, it settles down to land on its own.
      const low = M.pos.y - groundBelow(M, MT.radius, 50) < 1.5 && !(wet0 && M.pos.y < WATER_Y + 1.5);
      const vy = aiVy !== null ? aiVy : !riding ? -4 : up ? MT.climb : down ? -MT.dive : low ? -3 : (mag > 0.1 ? -0.8 : 0);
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
    const lim = MT.radius, mox = M.pos.x, moz = M.pos.z;
    const steps = Math.max(1, Math.ceil(Math.hypot(M.vel.x, M.vel.z) * dt / (MT.radius * 0.5)));
    for (let i = 0; i < steps; i++) {
      M.pos.x += M.vel.x * dt / steps; M.pos.z += M.vel.z * dt / steps;
      collideWalls(M, MT.radius, MT.height, MT.step);
      M.pos.x = inWorldX(M.pos.x, lim); M.pos.z = inWorldZ(M.pos.z, lim);
    }
    M.lastMoved = dt > 0 ? Math.hypot(M.pos.x - mox, M.pos.z - moz) / dt : 6;

    // Vertical move, then work out which state it ends up in.
    const wasGrounded = M.grounded;
    M.pos.y += M.vel.y * dt;
    hitCeiling(M, MT.radius, MT.height);
    if (M.pos.y > MT.ceiling) { M.pos.y = MT.ceiling; M.vel.y = Math.min(M.vel.y, 0); }
    const g = groundBelow(M, MT.radius, MT.step);
    const wet = inLake(M.pos.x, M.pos.z);
    if (M.state !== 'swim' && wet && M.pos.y < floatY - 0.1 && M.vel.y <= 0 && g < floatY - 0.1) {
      sfx('splash', 1, M.pos);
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

    // Emotes run their course; moving, jumping or leaving the ground ends the held ones.
    const grounded = M.state === 'land' && M.grounded;
    if (M.state === 'swim') M.wet = true;
    if (M.wet && grounded) { M.wet = false; M.act = { name: 'shake', t: 0, dur: MDUR.shake }; }   // shake off the water
    if (M.act) {
      M.act.t += dt;
      const n = M.act.name;
      const stop = n === 'roar' ? false : n === 'shake' ? !grounded
        : !grounded || hs > 1 || (riding && (mag > 0.3 || jump)) || M.follow;
      if (M.act.t >= M.act.dur || stop) M.act = null;
    }
    // Left alone it sits after a while, grooms a paw, then lies down.
    M.idleT = !riding && !M.follow && grounded && hs < 0.3 && (!M.act || M.act.auto) ? M.idleT + dt : 0;
    if (!riding && (!M.act || M.act.auto)) {
      const it = M.idleT, want = it > 16 ? 'lie' : it > 10 && it < 13.5 ? 'groom' : it > 5 ? 'sit' : null;
      if (!want) { if (M.act) M.act = null; }
      else if (!M.act || M.act.name !== want) M.act = { name: want, t: 0, dur: Infinity, auto: true };
    }
  }

  function callMount() {
    if (!MOD.mount) return;
    if (riding) return;
    M.follow = true; M.act = null; M.idleT = 0; M.stuckT = 0;
    if (P.form === 'human' && P.grounded && !P.act && !P.carry && !P.swim) P.act = { type: 'emote', name: 'command', t: 0 };   // the calling gesture
    toast('Calling the ocelot');
    sfx('whistle');
  }

  // Mount emote poses, blended over the current pose by w.
  function mountEmotePose(name, tt, w, t) {
    const N = MN;
    const L = (node, x, y, z) => {
      node.rotation.x = lerp(node.rotation.x, x, w);
      node.rotation.y = lerp(node.rotation.y, y, w);
      node.rotation.z = lerp(node.rotation.z, z, w);
    };
    const env = (dur) => Math.sin(Math.min(1, tt / dur) * Math.PI);
    switch (name) {
      case 'roar': {
        const o = env(MDUR.roar);
        L(N.neck1, -0.55 * o, 0, 0); L(N.neck2, -0.15 * o, 0, 0); L(N.head, -0.25 * o, 0, 0); L(N.jaw, 0.8 * o, 0, 0);
        for (const [S] of SIDES) L(N['ear1' + S], -0.7 * o, 0, 0);
        for (let i = 2; i <= 8; i++) L(N['tail' + i], -0.05, 0.35 * Math.sin(t * 9 - i * 0.7) * o, 0);
        break;
      }
      case 'rear':
        for (const [S, s] of SIDES) {   // front paws bat the air, hind legs stay under the body
          L(N['shoulder' + S], -1.2 + 0.55 * Math.sin(t * 6 + s * 1.5), 0, 0);
          L(N['elbow' + S], -0.6 + 0.4 * Math.sin(t * 6 + s * 1.5 + 1), 0, 0);
          L(N['wrist' + S], 0.9, 0, 0);
          L(N['hip' + S], 0.55, 0, 0); L(N['knee' + S], 0.35, 0, 0); L(N['hock' + S], -0.2, 0, 0);
        }
        L(N.neck1, 0.45, 0, 0); L(N.head, 0.2, 0, 0); L(N.jaw, 0.5 * (0.5 + 0.5 * Math.sin(t * 3)), 0, 0);
        L(N.tail1, 0.7, 0, 0);
        for (let i = 2; i <= 4; i++) L(N['tail' + i], 0.15, 0, 0);
        break;
      case 'sit':
      case 'groom':
        for (const [S, s] of SIDES) {
          L(N['hip' + S], -0.75, 0, s * 0.1); L(N['knee' + S], 1.9, 0, 0); L(N['hock' + S], -1.55, 0, 0); L(N['hindPaw' + S], 0.4, 0, 0);
          L(N['shoulder' + S], 0.42, 0, 0); L(N['elbow' + S], 0, 0, 0); L(N['wrist' + S], 0, 0, 0);
        }
        L(N.neck1, 0.3, 0, 0); L(N.head, 0.15, 0, 0);
        L(N.tail1, 0.6, 0, 0);
        for (let i = 2; i <= 8; i++) L(N['tail' + i], 0.05, 0.22, 0);   // tail wraps round the feet
        if (name === 'groom') {   // lick a raised front paw
          const lick = Math.sin(t * 7);
          L(N.shoulderL, -1.25, 0, 0); L(N.elbowL, -1.4, 0, 0); L(N.wristL, 1.0, 0, 0);
          L(N.neck1, 0.55, 0, 0); L(N.neck2, 0.3, 0.2, 0); L(N.head, 0.45 + 0.12 * lick, 0.15, 0); L(N.jaw, 0.15 + 0.1 * lick, 0, 0);
        }
        break;
      case 'lie':   // the sphinx: front legs forward on the ground, hind legs folded
        for (const [S, s] of SIDES) {
          L(N['shoulder' + S], 0.9, 0, 0); L(N['elbow' + S], -2.4, 0, 0); L(N['wrist' + S], 0.5, 0, 0);
          L(N['hip' + S], -1.25, 0, s * 0.2); L(N['knee' + S], 2.1, 0, 0); L(N['hock' + S], -1.7, 0, 0); L(N['hindPaw' + S], 0.4, 0, 0);
        }
        L(N.neck1, -0.1, 0, 0); L(N.head, 0.1, 0, 0);
        L(N.tail1, 0.5, 0, 0);
        for (let i = 2; i <= 8; i++) L(N['tail' + i], 0, 0.2, 0);
        break;
      case 'stretch': {   // the play bow: chest down, rear up, big yawn
        const o = env(MDUR.stretch);
        for (const [S] of SIDES) {
          L(N['shoulder' + S], -1.15, 0, 0); L(N['elbow' + S], -0.25, 0, 0); L(N['wrist' + S], 0.5, 0, 0);
          L(N['hip' + S], -0.3, 0, 0); L(N['knee' + S], 0.05, 0, 0);
        }
        for (let i = 1; i <= 5; i++) L(N['spine' + i], -0.07, 0, 0);
        L(N.tail1, -0.6, 0, 0);
        for (let i = 2; i <= 4; i++) L(N['tail' + i], -0.15, 0, 0);
        L(N.neck1, -0.35, 0, 0); L(N.head, -0.1, 0, 0); L(N.jaw, 0.7 * o, 0, 0);
        break;
      }
      case 'mine':
        for (const [n, r] of Object.entries(SAVED.ocelot || {})) if (N[n]) L(N[n], r[0], r[1], r[2]);
        break;
      case 'shake': {   // wet-dog shake from nose to tail
        const k = 1 - tt / MDUR.shake, f = t * 30;
        for (let i = 1; i <= 5; i++) L(N['spine' + i], 0, 0.3 * k * Math.sin(f - i * 0.8), 0.12 * k * Math.sin(f - i * 0.8));
        L(N.neck1, 0, 0.4 * k * Math.sin(f + 1), 0); L(N.head, 0, 0.5 * k * Math.sin(f + 2), 0);
        for (const [S, s] of SIDES) L(N['ear1' + S], 0, 0, s * 0.5 * k * Math.sin(f + s));
        for (let i = 1; i <= 8; i++) L(N['tail' + i], 0, 0.4 * k * Math.sin(f - i), 0);
        break;
      }
    }
  }

  /* Mount animation: walk (lateral sequence) blending into a rotary gallop, a jump pose,
     wingbeats in flight, and a paddle in the water. Wings fold onto the back whenever it is not flying. */
  const MA = { gait: 0, run: 0, fly: 0, swim: 0, air: 0, paddle: 0, phase: 0, flap: 0, flapAmp: 0, lowH: 0,
               eW: 0, eWing: 0, ePitch: 0, lastE: '' };
  const WALK_OFF = { hindL: 0, frontL: 0.25, hindR: 0.5, frontR: 0.75 };
  const GALLOP_OFF = { hindL: 0, hindR: 0.1, frontL: 0.45, frontR: 0.55 };
  // Points that can touch the ground, with how far each sits above it: paws when standing,
  // hocks and elbows when sitting or lying, the belly when lying flat.
  const PLANT = [
    ...['frontToe2TipL', 'frontToe2TipR', 'hindToe2TipL', 'hindToe2TipR'].map((n) => [MN[n], 0.04]),
    ...['hockL', 'hockR', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'wristL', 'wristR'].map((n) => [MN[n], 0.09]),
    [MN.pelvis, 0.13], [MN.spine3, 0.12]
  ];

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
    const mStep = Math.floor(MA.phase / Math.PI);
    if (mStep !== MA.stepIdx && MA.gait > 0.5) footstep(M.pos, 8, MA.run, true);
    MA.stepIdx = mStep;
    const climbing = flying && (M.vel.y > 1 || hs < 5), gliding = flying && M.vel.y < -3;
    MA.flapAmp = damp(MA.flapAmp, flying ? (gliding ? 0.12 : climbing ? 0.95 : 0.6) : 0, 4, dt);
    MA.flap += dt * Math.PI * 2 * (climbing ? 2.4 : 1.7);
    const beat = Math.floor(MA.flap / (Math.PI * 2));
    if (beat !== MA.beatIdx && MA.flapAmp > 0.3) sfx('flap', MA.flapAmp);
    MA.beatIdx = beat;
    const ea = M.act;
    if (ea) MA.lastE = ea.name;
    MA.eW = damp(MA.eW, ea ? 1 : 0, 6, dt);
    MA.eWing = damp(MA.eWing, !ea ? 0 : ea.name === 'rear' ? 0.85 : ea.name === 'roar' ? 0.5 : ea.name === 'shake' ? 0.35 : 0, 5, dt);
    MA.ePitch = damp(MA.ePitch, ea ? ({ rear: -0.8, sit: -0.42, groom: -0.42, stretch: 0.3, roar: -0.12 }[ea.name] || 0) : 0, 4, dt);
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
      const fold = 1 - clamp(MA.fly + 0.6 * MA.air + MA.eWing, 0, 1);
      const amp = Math.max(MA.flapAmp, MA.eWing * 0.45), beat = Math.sin(MA.flap), bend = 0.5 + 0.5 * Math.cos(MA.flap);
      N['wingBase' + S].rotation.z = s * lerp(0, -0.35, fold);
      N['wingShoulder' + S].rotation.set(0, s * lerp(amp * 0.15 * Math.cos(MA.flap), 1.3, fold), s * lerp(0.1 + amp * beat, -0.25, fold));
      N['wingElbow' + S].rotation.y = -s * lerp(0.35 * amp * bend, 2.6, fold);
      N['wingWrist' + S].rotation.y = s * lerp(0.4 * amp * bend, 2.5, fold);
      for (let i = 1; i <= 3; i++) N['wingF' + i + 'b' + S].rotation.y = s * lerp(0.1 * amp * bend, 0.3, fold);
    }

    if (MA.eW > 0.01) mountEmotePose(ea ? ea.name : MA.lastE, ea ? ea.t : 99, MA.eW, t);

    // Place the body. Standing, the lowest point is planted; flying, the body bobs against the wingbeat.
    mountRoot.position.set(M.pos.x, M.visY + PIVOT, M.pos.z);
    const spin = M.spin > 0 ? -Math.PI * 2 * M.spin * M.spin * (3 - 2 * M.spin) : 0;   // barrel roll
    mountRoot.rotation.set(M.pitch + MA.ePitch, M.yaw, M.roll + spin);
    mountBody.position.y = -PIVOT;
    if (onLand && M.grounded) {
      mountRoot.updateMatrixWorld(true);
      let low = Infinity;
      for (const [p, m] of PLANT) low = Math.min(low, p.matrixWorld.elements[13] - m);
      MA.lowH = damp(MA.lowH, M.visY - low, 25, dt);
    } else {
      MA.lowH = damp(MA.lowH, flying ? -0.15 * Math.sin(MA.flap) * MA.flapAmp : 0, 10, dt);
    }
    mountBody.position.y = -PIVOT + MA.lowH;

    updateMembrane();
  }
  function updateMembrane() {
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

  /* ---------------------------------------------------------------- DOG
     The Shiba Inu from creatures.js, as a companion. It follows you (and runs under the ocelot when you ride),
     jumps small obstacles, swims, fetches the ball, sits and lies down when you stop, barks, wags, and plays
     when you dance. Press ride / pet next to it to pet it. */
  const SHIBA = window.CREATURES.find((c) => c.id === 'shiba');
  const DG = { walk: 1.6, trot: 4.2, run: 8.5, radius: 0.28, height: 0.55, step: 0.3, jumpV: 5.6, gravity: 18, floatDepth: 0.3, pivot: 0.4 };
  const DOG = { pos: new T.Vector3(2, 0, 3), vel: new T.Vector3(), yaw: Math.PI, grounded: true, state: 'land', visY: 0,
                mode: 'follow', act: null, idleT: 0, stuckT: 0, fetchT: 0, wet: false, barkT: 6, aboard: false, trick: -1 };
  // Tricks on command (V / Y / Dog trick). Sit and down hold until you walk away; the rest play once.
  const TRICKS = ['sit', 'lie', 'paw', 'beg', 'rollover', 'dead', 'spin'];
  const TRICK_LABEL = { sit: 'Sit', lie: 'Down', paw: 'Paw', beg: 'Beg', rollover: 'Roll over', dead: 'Play dead', spin: 'Spin' };
  const TRICK_DUR = { paw: 2.5, beg: 3, rollover: 1.4, dead: 4, spin: 1.4 };
  // mode: 'follow' | 'fetch' (running to the ball) | 'return' (bringing it back)
  const dogRoot = new T.Group();
  dogRoot.rotation.order = 'YXZ';
  const dogBody = new T.Group();
  dogRoot.add(dogBody);
  scene.add(dogRoot);
  const DN = {}, dogJoints = [];
  const DOG_JOINTS = SHIBA.defs.filter((d) => !d.end).length;

  // Builds a creature skeleton from creatures.js: joint balls coloured by side, tapered bones, a block skull.
  function buildCreature(c, parent, N, joints, boneColor) {
    const boneMat = new T.MeshStandardMaterial({ color: boneColor, roughness: 0.6 });
    const jm = {
      '0': new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 }),
      '1': new T.MeshStandardMaterial({ color: 0x3d95ff, roughness: 0.45 }),
      '-1': new T.MeshStandardMaterial({ color: 0xff5a52, roughness: 0.45 })
    };
    const ball = new T.SphereGeometry(1, 12, 8), bone = new T.CylinderGeometry(0.55, 1, 1, 6), up = new T.Vector3(0, 1, 0);
    const byName = {};
    for (const d of c.defs) {
      byName[d.name] = d;
      const g = new T.Group();
      g.name = d.name;
      g.position.fromArray(d.p);
      (d.parent ? N[d.parent] : parent).add(g);
      N[d.name] = g;
      if (!d.end) {
        const m = new T.Mesh(ball, jm[d.side]);
        m.scale.setScalar(d.r); m.castShadow = true;
        g.add(m); joints.push(g);
      }
      if (d.parent) {
        const v = new T.Vector3().fromArray(d.p), len = v.length(), pr = byName[d.parent].r * 0.72;
        const b = new T.Mesh(bone, boneMat);
        b.scale.set(pr, len, pr);
        b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(up, v.normalize());
        b.castShadow = true;
        N[d.parent].add(b);
      }
    }
    for (const m of window.addCreatureShapes(T, c, N, boneMat)) m.castShadow = true;
  }
  buildCreature(SHIBA, dogBody, DN, dogJoints, 0xe7b47c);

  // The ball: in your hand, flying, resting on the ground (or floating), or in the dog's mouth.
  const BALL_R = 0.11;
  const ball = { pos: new T.Vector3(), vel: new T.Vector3(), state: 'hand', t: 0 };   // pos = the bottom of the ball
  const ballMesh = new T.Mesh(new T.SphereGeometry(BALL_R, 16, 12), new T.MeshStandardMaterial({ color: 0xd8f03a, roughness: 0.5 }));
  ballMesh.castShadow = true;
  scene.add(ballMesh);

  const probe = { pos: new T.Vector3() };
  function leader() {
    if (riding) {
      probe.pos.set(M.pos.x, M.pos.y, M.pos.z);
      return { x: M.pos.x, z: M.pos.z, y: M.state === 'fly' ? groundBelow(probe, 0.1, 0.1) : M.pos.y, yaw: M.yaw, moving: Math.hypot(M.vel.x, M.vel.z) > 1 };
    }
    return { x: P.pos.x, z: P.pos.z, y: P.pos.y, yaw: P.yaw, moving: Math.hypot(P.vel.x, P.vel.z) > 0.5 || !P.grounded };
  }
  const bubble = { t: 0, node: null };
  function say(text, node) {
    bubble.t = 0.9; bubble.node = node;
    $('bubble').textContent = text; $('bubble').hidden = false;
  }
  function bark() {
    sfx('bark', 1, DOG.pos);
    DOG.act = { name: 'bark', t: 0, dur: 0.6 };
    say('Woof!', DN.head);
  }
  function dogTeleport(L) {
    DOG.pos.set(clamp(L.x - Math.sin(L.yaw) * 2.5, -39, 39), L.y + 1.2, clamp(L.z - Math.cos(L.yaw) * 2.5, -39, 39));
    DOG.pos.y = groundBelow(DOG, DG.radius, 1.5);
    DOG.vel.set(0, 0, 0); DOG.state = 'land'; DOG.grounded = true; DOG.visY = DOG.pos.y; DOG.stuckT = 0;
  }
  function nearDog() {
    return !riding && !P.swim && Math.hypot(P.pos.x - DOG.pos.x, P.pos.z - DOG.pos.z) < 1.6 && Math.abs(P.pos.y - DOG.pos.y) < 1;
  }
  function petDog() {
    P.yaw = Math.atan2(DOG.pos.x - P.pos.x, DOG.pos.z - P.pos.z);
    P.act = { type: 'emote', name: 'pet', t: 0 };
    DOG.act = { name: 'pet', t: 0, dur: EMOTE_DUR.pet };
    DOG.yaw = Math.atan2(P.pos.x - DOG.pos.x, P.pos.z - DOG.pos.z);
    DOG.mode = 'follow';
  }

  // Riding along on the ocelot, sitting just behind the rider.
  const dogSeat = new T.Group();
  dogSeat.position.set(0, 0.12, -0.05);
  MN.spine1.add(dogSeat);
  function dogBoard() {
    DOG.aboard = true; DOG.mode = 'follow'; DOG.vel.set(0, 0, 0); DOG.state = 'land';
    DOG.act = { name: 'sit', t: 0, dur: Infinity, auto: true };
    if (ball.state === 'dog') ball.state = 'hand';
    dogSeat.add(dogRoot);
  }
  function dogDisembark() {
    DOG.aboard = false;
    scene.add(dogRoot);
    const rx = -Math.cos(M.yaw), rz = Math.sin(M.yaw);   // hops off the right side
    DOG.pos.set(M.pos.x + rx * 2, M.pos.y + 0.5, M.pos.z + rz * 2);
    DOG.vel.set(rx * 2, 3, rz * 2); DOG.grounded = false; DOG.visY = DOG.pos.y; DOG.act = null;
    collideWalls(DOG, DG.radius, DG.height, DG.step);
  }
  function dogTrick() {
    if (!MOD.dog) return;
    if (DOG.aboard) return;
    DOG.trick = (DOG.trick + 1) % TRICKS.length;
    const n = TRICKS[DOG.trick];
    DOG.mode = 'follow';
    if (ball.state === 'dog') ball.state = 'rest';
    // A dog further than a few metres away comes to you first, then does it.
    const far = Math.hypot(P.pos.x - DOG.pos.x, P.pos.z - DOG.pos.z) > 2.5;
    DOG.act = { name: n, t: 0, dur: TRICK_DUR[n] || Infinity, cmd: true, pending: far, ax: P.pos.x, az: P.pos.z };
    toast('Shiba: ' + TRICK_LABEL[n]);
    sfx('click');
  }

  function updateDog(dt) {
    if (DOG.aboard) return;   // sitting on the ocelot: nothing to steer
    const L = leader();
    const fx = Math.sin(L.yaw), fz = Math.cos(L.yaw);
    let tx, tz;
    if (DOG.mode === 'fetch') { tx = ball.pos.x; tz = ball.pos.z; }
    else if (DOG.mode === 'return') { tx = L.x + fx * 1.1; tz = L.z + fz * 1.1; }
    else {   // heel: behind you and to the left, further out when you ride
      const ox = riding ? 3.5 : 1.0, oz = riding ? -4 : -1.6;
      tx = L.x + Math.cos(L.yaw) * ox + fx * oz; tz = L.z - Math.sin(L.yaw) * ox + fz * oz;
    }
    const dx = tx - DOG.pos.x, dz = tz - DOG.pos.z, dist = Math.hypot(dx, dz);
    const played = ctrl === 'dog', pin = played ? camIntent() : null;   // you are the dog
    if (played) {
      DOG.mode = 'follow';
      if (input.roll) bark();
      if (DOG.act && DOG.act.cmd) DOG.act = null;
    }
    const cmd = DOG.act && DOG.act.cmd;
    if (cmd && DOG.act.pending && dist < 1.2) { DOG.act.pending = false; DOG.act.t = 0; DOG.vel.set(0, DOG.vel.y, 0); }
    const busy = DOG.act && (DOG.act.name === 'pet' || DOG.act.name === 'bark' || DOG.act.name === 'shake' || (cmd && !DOG.act.pending));
    let sp = played ? pin.mag * (pin.run ? DG.run : DG.trot)
      : DOG.mode === 'follow' ? (dist < 0.5 ? 0 : dist < 2.5 ? DG.walk : dist < 7 ? DG.trot : DG.run)
      : (dist < 0.3 ? 0 : dist < 2 ? DG.trot : DG.run);
    if (busy && !(played && pin.mag > 0.3)) sp = 0;
    const swim = DOG.state === 'swim';
    if (swim) sp = Math.min(sp, 2.4);
    const wx = played ? (pin.mag > 1e-3 ? pin.wx / pin.mag : 0) : dist > 1e-3 ? dx / dist : 0;
    const wz = played ? (pin.mag > 1e-3 ? pin.wz / pin.mag : 0) : dist > 1e-3 ? dz / dist : 0;
    if (played && input.jump && DOG.grounded && DOG.state === 'land') { DOG.vel.y = DG.jumpV; DOG.grounded = false; sfx('jump', 0.5); }
    if (played && input.jump && swim && DOG.pos.y > WATER_Y - DG.floatDepth - 0.3) { DOG.vel.y = 6.5; DOG.state = 'land'; }
    const rate = DOG.grounded ? 8 : swim ? 3 : 1;
    DOG.vel.x = damp(DOG.vel.x, wx * sp, rate, dt);
    DOG.vel.z = damp(DOG.vel.z, wz * sp, rate, dt);
    let want = null;
    if (sp > 0.1) want = Math.atan2(wx, wz);
    else if (!played && !busy && Math.hypot(L.x - DOG.pos.x, L.z - DOG.pos.z) > 0.3) want = Math.atan2(L.x - DOG.pos.x, L.z - DOG.pos.z);   // watch you
    if (want !== null) {
      const d = Math.atan2(Math.sin(want - DOG.yaw), Math.cos(want - DOG.yaw));
      DOG.yaw += d * (1 - Math.exp(-(sp > 0.1 ? 8 : 3) * dt));
    }

    // Blocked: hop up; still stuck, or far behind: catch up out of sight.
    const hs = Math.hypot(DOG.vel.x, DOG.vel.z);
    const moved = DOG.lastMoved === undefined ? sp : DOG.lastMoved;   // how fast it really went last frame
    DOG.stuckT = sp > 1 && moved < sp * 0.3 ? DOG.stuckT + dt : 0;
    if (played) DOG.stuckT = 0;
    if (DOG.stuckT > 0.25 && DOG.grounded && !swim) {   // hop up, carrying on forward
      DOG.vel.set(wx * Math.max(sp, 3), DG.jumpV, wz * Math.max(sp, 3)); DOG.grounded = false;
    }
    if (DOG.stuckT > 3 && DOG.mode !== 'follow') { DOG.mode = 'follow'; DOG.stuckT = 0; bark(); }   // can't get there
    else if ((DOG.mode === 'follow' && dist > 30) || DOG.stuckT > 3) dogTeleport(L);

    // Physics: the same helpers as everyone else.
    const floatY = WATER_Y - DG.floatDepth;
    const ox = DOG.pos.x, oz = DOG.pos.z;
    const steps = Math.max(1, Math.ceil(hs * dt / (DG.radius * 0.5)));
    for (let i = 0; i < steps; i++) {
      DOG.pos.x += DOG.vel.x * dt / steps; DOG.pos.z += DOG.vel.z * dt / steps;
      collideWalls(DOG, DG.radius, DG.height, DG.step);
    }
    const lim = DG.radius;
    DOG.pos.x = inWorldX(DOG.pos.x, lim); DOG.pos.z = inWorldZ(DOG.pos.z, lim);
    DOG.lastMoved = dt > 0 ? Math.hypot(DOG.pos.x - ox, DOG.pos.z - oz) / dt : sp;
    const wasGrounded = DOG.grounded;
    if (swim) DOG.vel.y = damp(DOG.vel.y, clamp((floatY - DOG.pos.y) * 3, -2, 2), 5, dt);
    else DOG.vel.y -= DG.gravity * dt;
    DOG.pos.y += DOG.vel.y * dt;
    hitCeiling(DOG, DG.radius, DG.height);
    const g = groundBelow(DOG, DG.radius, DG.step);
    if (!swim && inLake(DOG.pos.x, DOG.pos.z) && DOG.pos.y < floatY - 0.1 && DOG.vel.y <= 0 && g < floatY - 0.1) { DOG.state = 'swim'; DOG.vel.y *= 0.3; sfx('splash', 0.4, DOG.pos); }
    if (DOG.state === 'swim') {
      DOG.wet = true;
      if (g > floatY + 0.05 || !inLake(DOG.pos.x, DOG.pos.z)) DOG.state = 'land';
      else { if (DOG.pos.y < g) DOG.pos.y = g; DOG.grounded = false; }
      // A swimming dog climbs out at the rim with a scramble.
      if (DOG.state === 'swim' && DOG.stuckT > 0.4) { DOG.vel.y = 6.5; DOG.state = 'land'; DOG.stuckT = 0; }
    }
    if (DOG.state === 'land') {
      const snap = wasGrounded && DOG.vel.y <= 0 && DOG.pos.y - g <= DG.step + 0.05;
      if (DOG.vel.y <= 0 && (DOG.pos.y <= g || snap)) { DOG.pos.y = g; DOG.vel.y = 0; DOG.grounded = true; }
      else DOG.grounded = false;
    }
    DOG.visY = DOG.grounded ? damp(DOG.visY, DOG.pos.y, 16, dt) : DOG.pos.y;

    // Fetch.
    if (DOG.mode === 'fetch') {
      DOG.fetchT += dt;
      if (ball.state !== 'thrown' && ball.state !== 'rest') DOG.mode = 'follow';
      else if (Math.hypot(ball.pos.x - DOG.pos.x, ball.pos.z - DOG.pos.z) < 0.5 && Math.abs(ball.pos.y - DOG.pos.y) < 0.8) {
        ball.state = 'dog'; DOG.mode = 'return'; DOG.fetchT = 0;
      } else if (DOG.fetchT > 10) { DOG.mode = 'follow'; bark(); }   // can't reach it
    } else if (DOG.mode === 'return' && dist < 0.7) {
      ball.state = 'rest'; ball.vel.set(0, 0, 0);
      DOG.mode = 'follow'; DOG.idleT = 1.6; bark();
    }

    // Moods and idle behaviour.
    const grounded = DOG.state === 'land' && DOG.grounded;
    if (DOG.wet && grounded) { DOG.wet = false; DOG.act = { name: 'shake', t: 0, dur: 1.2 }; }
    if (DOG.act && DOG.act.cmd) {
      const a = DOG.act;
      if (!a.pending) a.t += dt;
      if (a.name === 'spin' && !a.pending) DOG.yaw += dt * Math.PI * 4 / a.dur;   // chase its tail twice round
      // Held tricks end when you walk off; any trick ends if the dog leaves the ground mid-way.
      const walkedOff = Math.hypot(P.pos.x - a.ax, P.pos.z - a.az) > 4;
      if ((!a.pending && a.t >= a.dur) || (!a.pending && !grounded) || (a.dur === Infinity && walkedOff)) DOG.act = null;
    } else if (DOG.act) {
      DOG.act.t += dt;
      if (DOG.act.t >= DOG.act.dur || (!busy && sp > 0.1) || !grounded) DOG.act = null;
    }
    const near = played ? sp < 0.05 && grounded : DOG.mode === 'follow' && dist < 1.2 && !L.moving && grounded;
    DOG.idleT = near ? DOG.idleT + dt : 0;
    const playing = !played && !riding && P.act && P.act.type === 'emote' && (P.act.name === 'dance' || P.act.name === 'cheer') && dist < 4;
    if (!DOG.act || DOG.act.auto) {
      const it = DOG.idleT, want2 = playing && grounded ? 'bow' : it > 10 ? 'lie' : it > 1.5 ? 'sit' : null;
      if (!want2) { if (DOG.act) DOG.act = null; }
      else if (!DOG.act || DOG.act.name !== want2) DOG.act = { name: want2, t: 0, dur: Infinity, auto: true };
    }
    if (DOG.act && DOG.act.name === 'sit' && (DOG.barkT -= dt) < 0) { DOG.barkT = 5 + Math.random() * 7; bark(); }
  }

  // Dog animation: walk and trot (diagonal pairs) blending into a gallop, swimming paddle, jumps, emotes.
  const DA = { gait: 0, run: 0, swim: 0, air: 0, phase: 0, lowH: 0, eW: 0, ePitch: 0, lastE: '', wag: 0, rollZ: 0, flat: 0 };
  const TROT_OFF = { hindL: 0, frontR: 0, hindR: 0.5, frontL: 0.5 };
  const DGALLOP_OFF = { hindL: 0, hindR: 0.1, frontL: 0.45, frontR: 0.55 };
  const DPLANT = [
    ...['frontToe2TipL', 'frontToe2TipR', 'hindToe2TipL', 'hindToe2TipR'].map((n) => [DN[n], 0.012]),
    ...['hockL', 'hockR', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'wristL', 'wristR'].map((n) => [DN[n], 0.025]),
    [DN.pelvis, 0.035], [DN.spine3, 0.035]
  ];
  function poseDog(dt, t) {
    const ea = DOG.act && !DOG.act.pending ? DOG.act : null;
    const spinning = ea && ea.name === 'spin';
    const N = DN, hs = spinning ? 2.5 : Math.hypot(DOG.vel.x, DOG.vel.z), swimming = DOG.state === 'swim';
    const onLand = DOG.state === 'land', grounded = DOG.aboard || DOG.grounded;
    DA.swim = damp(DA.swim, swimming ? 1 : 0, 5, dt);
    DA.air = damp(DA.air, onLand && !grounded ? 1 : 0, 10, dt);
    DA.gait = damp(DA.gait, onLand && grounded && !DOG.aboard ? clamp(hs / 0.8, 0, 1) : 0, 8, dt);
    DA.run = damp(DA.run, clamp((hs - 4) / 3, 0, 1), 5, dt);
    DA.phase += dt * Math.PI * 2 * (swimming ? 1.6 : 1.1 + 0.28 * hs);
    const dStep = Math.floor(DA.phase / Math.PI);
    if (dStep !== DA.stepIdx && DA.gait > 0.5) footstep(DOG.pos, 0.4, DA.run, true);
    DA.stepIdx = dStep;
    const happy = DOG.mode !== 'follow' || (ea && (ea.name === 'pet' || ea.name === 'bow' || ea.cmd)) ? 1 : ea ? 0.6 : 0.35;
    DA.wag = damp(DA.wag, happy, 3, dt);
    if (ea) DA.lastE = ea.name;
    DA.eW = damp(DA.eW, ea ? 1 : 0, 7, dt);
    DA.ePitch = damp(DA.ePitch, ea ? ({ sit: -0.45, pet: -0.45, bark: -0.45, paw: -0.45, beg: -1.15, bow: 0.3 }[ea.name] || 0) : 0, 5, dt);
    // Roll over turns a full circle along the body; play dead lies on its side. Both lower the body to the ground.
    const rollK = ea && ea.name === 'rollover' ? clamp(ea.t / ea.dur, 0, 1) : 0;
    DA.rollZ = ea && ea.name === 'rollover' ? Math.PI * 2 * smooth(rollK) : damp(DA.rollZ % (Math.PI * 2), ea && ea.name === 'dead' ? Math.PI / 2 : 0, 6, dt);
    DA.flat = damp(DA.flat, ea && (ea.name === 'rollover' || ea.name === 'dead') ? 1 : 0, 8, dt);
    const ph = DA.phase, w = DA.eW;
    for (const j of dogJoints) j.rotation.set(0, 0, 0);

    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.set(0.08 * Math.sin(ph + i * 0.4) * DA.run * DA.gait, 0.04 * Math.sin(ph) * DA.gait * (1 - DA.run), 0);
    N.neck1.rotation.x = -0.4 * DA.swim - 0.1 * DA.run * DA.gait;
    N.head.rotation.x = 0.35 * DA.swim;
    const wagF = t * (8 + 8 * DA.wag), wagA = 0.15 + 0.4 * DA.wag;
    N.tail1.rotation.set(0, wagA * Math.sin(wagF), 0);
    N.tail2.rotation.y = wagA * 0.5 * Math.sin(wagF - 0.6);
    for (const [S, s] of SIDES) {
      N['ear1' + S].rotation.set(-0.5 * DA.swim - 0.3 * DA.run - (DOG.aboard && M.state === 'fly' ? 0.6 : 0), 0, s * 0.12 * Math.pow(Math.max(0, Math.sin(t * 0.9 + s * 2)), 8));
      for (const end of ['front', 'hind']) {
        const key = end + S;
        const q = ph + Math.PI * 2 * lerp(TROT_OFF[key], DGALLOP_OFF[key], DA.run);
        const A = (0.45 + 0.42 * DA.run) * DA.gait, sq = Math.sin(q);
        const lift = Math.max(0, Math.cos(q)) * DA.gait * (0.8 + 0.4 * DA.run);
        const pq = ph + (s > 0 ? 0 : Math.PI) + (end === 'hind' ? Math.PI : 0), pd = DA.swim;
        if (end === 'front') {
          N['shoulder' + S].rotation.x = -A * sq - 0.6 * DA.air + (-0.5 - 0.6 * Math.sin(pq)) * pd;
          N['elbow' + S].rotation.x = -0.15 * lift + 0.2 * DA.air;
          N['wrist' + S].rotation.x = 1.2 * lift + 0.5 * DA.air + 0.8 * Math.max(0, Math.cos(pq)) * pd;
        } else {
          N['hip' + S].rotation.x = -A * sq - 0.2 * lift + 0.6 * DA.air + (0.3 - 0.5 * Math.sin(pq)) * pd;
          N['knee' + S].rotation.x = 0.6 * lift + 0.5 * DA.air + 0.4 * Math.max(0, Math.cos(pq)) * pd;
          N['hock' + S].rotation.x = -0.9 * lift - 0.5 * DA.air;
        }
        for (let i = 1; i <= 4; i++) N[end + 'Toe' + i + 'a' + S].rotation.x = 0.4 * lift + 0.4 * DA.swim;
      }
    }

    gallopFlex(N, ph, DA.run, DA.gait);
    // Emotes, blended over the pose above.
    if (w > 0.01) {
      const name = ea ? ea.name : DA.lastE, tt = ea ? ea.t : 99;
      const Lr = (node, x, y, z) => {
        node.rotation.x = lerp(node.rotation.x, x, w); node.rotation.y = lerp(node.rotation.y, y, w); node.rotation.z = lerp(node.rotation.z, z, w);
      };
      if (name === 'sit' || name === 'pet' || name === 'bark' || name === 'paw' || name === 'beg') {
        for (const [S, s] of SIDES) {
          Lr(N['hip' + S], -0.75, 0, s * 0.1); Lr(N['knee' + S], 1.9, 0, 0); Lr(N['hock' + S], -1.55, 0, 0);
          Lr(N['shoulder' + S], 0.45, 0, 0); Lr(N['elbow' + S], 0, 0, 0); Lr(N['wrist' + S], 0, 0, 0);
        }
        Lr(N.neck1, 0.3, 0, 0); Lr(N.head, 0.2, 0, 0);
        if (name === 'pet') { Lr(N.neck1, -0.1, 0, 0); Lr(N.head, -0.25, 0, 0.15 * Math.sin(t * 3)); for (const [S] of SIDES) Lr(N['ear1' + S], -0.5, 0, 0); }
        if (name === 'bark') { const o = Math.sin(Math.min(1, tt / 0.6) * Math.PI * 2); Lr(N.neck1, 0.05, 0, 0); Lr(N.jaw, 0.6 * Math.max(0, o), 0, 0); }
        if (name === 'paw') {   // offer a front paw, head tilted
          Lr(N.shoulderR, -1.2 + 0.15 * Math.sin(t * 5), 0, 0); Lr(N.elbowR, -0.4, 0, 0); Lr(N.wristR, 0.4, 0, 0);
          Lr(N.head, 0.15, 0, 0.25);
        }
        if (name === 'beg') {   // sit up tall, front paws curled at the chest
          for (const [S] of SIDES) { Lr(N['shoulder' + S], 0.3, 0, 0); Lr(N['elbow' + S], -1.7, 0, 0); Lr(N['wrist' + S], 1.2, 0, 0); }
          Lr(N.neck1, 0.65, 0, 0); Lr(N.head, 0.35, 0, 0.1 * Math.sin(t * 2));
        }
      } else if (name === 'lie') {
        for (const [S, s] of SIDES) {
          Lr(N['shoulder' + S], 0.9, 0, 0); Lr(N['elbow' + S], -2.4, 0, 0); Lr(N['wrist' + S], 0.5, 0, 0);
          Lr(N['hip' + S], -1.25, 0, s * 0.25); Lr(N['knee' + S], 2.1, 0, 0); Lr(N['hock' + S], -1.7, 0, 0);
        }
        Lr(N.neck1, 0.25, 0, 0); Lr(N.head, 0.35, 0.3, 0);   // chin down on the paws
      } else if (name === 'bow') {
        for (const [S] of SIDES) {
          Lr(N['shoulder' + S], -1.15, 0, 0); Lr(N['elbow' + S], -0.25, 0, 0); Lr(N['wrist' + S], 0.5, 0, 0);
          Lr(N['hip' + S], -0.3, 0, 0);
        }
        Lr(N.neck1, -0.35, 0, 0); Lr(N.jaw, 0.25 + 0.2 * Math.sin(t * 9), 0, 0);
      } else if (name === 'rollover') {   // legs tucked while it rolls
        for (const [S] of SIDES) {
          Lr(N['shoulder' + S], 0.8, 0, 0); Lr(N['elbow' + S], -1.6, 0, 0); Lr(N['wrist' + S], 1.2, 0, 0);
          Lr(N['hip' + S], -0.9, 0, 0); Lr(N['knee' + S], 1.6, 0, 0); Lr(N['hock' + S], -1.2, 0, 0);
        }
        Lr(N.neck1, 0.2, 0, 0);
      } else if (name === 'dead') {   // on its side, legs stiff, tongue out, tail limp
        for (const [S] of SIDES) { Lr(N['shoulder' + S], -0.25, 0, 0); Lr(N['hip' + S], 0.25, 0, 0); }
        Lr(N.neck1, 0.2, 0, 0); Lr(N.head, 0.15, 0, 0); Lr(N.jaw, 0.3, 0, 0);
        for (let i = 1; i <= 5; i++) Lr(N['tail' + i], 0.3, 0, 0);
      } else if (name === 'shake') {
        const k = 1 - tt / 1.2, f = t * 32;
        for (let i = 1; i <= 4; i++) Lr(N['spine' + i], 0, 0.3 * k * Math.sin(f - i * 0.8), 0.12 * k * Math.sin(f - i * 0.8));
        Lr(N.neck1, 0, 0.4 * k * Math.sin(f + 1), 0); Lr(N.head, 0, 0.5 * k * Math.sin(f + 2), 0);
      }
    }

    if (DOG.aboard) {   // sitting on the ocelot's back: plant on the seat instead of the ground
      dogRoot.position.set(0, DG.pivot, 0);
      dogRoot.rotation.set(DA.ePitch, 0, 0);
      dogBody.position.y = -DG.pivot;
      dogSeat.updateMatrixWorld(true);
      let low = Infinity;
      for (const [p, m] of DPLANT) low = Math.min(low, p.matrixWorld.elements[13] - m);
      DA.lowH = damp(DA.lowH, dogSeat.matrixWorld.elements[13] - low, 25, dt);
      dogBody.position.y = -DG.pivot + DA.lowH;
      return;
    }
    // While rolling or playing dead the spine sits 17 cm off the ground; otherwise the lowest paw is planted.
    dogRoot.position.set(DOG.pos.x, DOG.visY + lerp(DG.pivot, 0.17, DA.flat), DOG.pos.z);
    dogRoot.rotation.set(DA.ePitch, DOG.yaw, DA.rollZ);
    dogBody.position.y = -DG.pivot;
    if (onLand && DOG.grounded && DA.flat < 0.05) {
      dogRoot.updateMatrixWorld(true);
      let low = Infinity;
      for (const [p, m] of DPLANT) low = Math.min(low, p.matrixWorld.elements[13] - m);
      DA.lowH = damp(DA.lowH, DOG.visY - low, 25, dt);
    } else DA.lowH = damp(DA.lowH, 0, 10, dt);
    dogBody.position.y = -DG.pivot + DA.lowH * (1 - DA.flat);
  }

  function throwBall() {
    if (P.carry) { dropProp(true); return; }
    if (ball.state !== 'hand') {   // the ball is somewhere else: bring it back to your hand
      ball.state = 'hand';
      if (DOG.mode !== 'follow') DOG.mode = 'follow';
      toast('Ball back in hand');
      return;
    }
    scene.updateMatrixWorld();
    const h = new T.Vector3().setFromMatrixPosition(nodes.handR.matrixWorld);
    const yaw = cam.yaw + Math.PI, fx = Math.sin(yaw), fz = Math.cos(yaw);   // throw where the camera faces
    const v = riding ? M.vel : P.vel;
    ball.pos.set(h.x, h.y - BALL_R, h.z);
    ball.vel.set(fx * 13 + v.x * 0.5, 5.5 + Math.max(0, v.y * 0.3), fz * 13 + v.z * 0.5);
    ball.state = 'thrown'; ball.t = 0;
    sfx('throw');
    if (DOG.aboard) dogDisembark();   // the dog jumps down to chase it
    if (!riding && P.grounded && !P.swim && !P.climb) { P.yaw = yaw; P.act = { type: 'emote', name: 'throw', t: 0 }; }
    DOG.mode = 'fetch'; DOG.fetchT = 0; DOG.act = null;
  }

  function updateBall(dt) {
    if (ball.state === 'thrown' || ball.state === 'rest') {
      ball.t += dt;
      const wet = inLake(ball.pos.x, ball.pos.z) && ball.pos.y < WATER_Y;
      if (wet) {   // it floats
        ball.vel.y = damp(ball.vel.y, (WATER_Y - 0.14 - ball.pos.y) * 4, 4, dt);
        ball.vel.x *= Math.exp(-1.5 * dt); ball.vel.z *= Math.exp(-1.5 * dt);
      } else ball.vel.y -= 18 * dt;
      const px = ball.pos.x, pz = ball.pos.z;
      ball.pos.addScaledVector(ball.vel, dt);
      const bx = ball.pos.x, bz = ball.pos.z;
      collideWalls(ball, BALL_R, BALL_R * 2, 0.02);
      if (ball.pos.x !== bx) ball.vel.x *= -0.6;   // bounce off walls
      if (ball.pos.z !== bz) ball.vel.z *= -0.6;
      const lim = BALL_R;
      if (ball.pos.x !== inWorldX(ball.pos.x, lim)) { ball.pos.x = inWorldX(ball.pos.x, lim); ball.vel.x *= -0.6; }
      if (ball.pos.z !== inWorldZ(ball.pos.z, lim)) { ball.pos.z = inWorldZ(ball.pos.z, lim); ball.vel.z *= -0.6; }
      hitCeiling(ball, BALL_R, BALL_R * 2);
      const g = groundBelow(ball, BALL_R, Math.max(0.05, -ball.vel.y * dt + 0.05));
      if (ball.pos.y < g) {
        ball.pos.y = g;
        if (ball.vel.y < -1.5) { sfx('bounce', clamp(-ball.vel.y / 10, 0.2, 1)); ball.vel.y *= -0.5; ball.vel.x *= 0.8; ball.vel.z *= 0.8; }
        else { ball.vel.y = 0; ball.vel.x *= Math.exp(-2 * dt); ball.vel.z *= Math.exp(-2 * dt); ball.state = 'rest'; }
      }
      const moved = Math.hypot(ball.pos.x - px, ball.pos.z - pz);
      ballMesh.rotation.x += moved / BALL_R;
      if (ball.pos.y < -20) ball.state = 'hand';
      // Walk over a resting ball to pick it up.
      if (ball.state === 'rest' && !riding && DOG.mode !== 'return' && ball.t > 0.5 &&
          Math.hypot(P.pos.x - ball.pos.x, P.pos.z - ball.pos.z) < 0.7 && Math.abs(P.pos.y + 0.5 - ball.pos.y) < 1.2) ball.state = 'hand';
    }
  }
  function placeBall() {
    if (ball.state === 'hand' || ball.state === 'dog') {
      const n = ball.state === 'hand' ? nodes.handR : DN.chin;
      n.updateWorldMatrix(true, false);   // just this joint's chain, not the whole scene
      ball.pos.setFromMatrixPosition(n.matrixWorld);
      ball.pos.y -= BALL_R * (ball.state === 'hand' ? 1.6 : 1.0);
      ball.vel.set(0, 0, 0);
    }
    ballMesh.position.set(ball.pos.x, ball.pos.y + BALL_R, ball.pos.z);
  }
  function updateBubble(dt) {
    if (bubble.t <= 0) return;
    bubble.t -= dt;
    const el = $('bubble');
    if (bubble.t <= 0) { el.hidden = true; return; }
    v3.setFromMatrixPosition((bubble.node || DN.head).matrixWorld); v3.y += 0.35;
    v3.project(camera);
    el.style.transform = 'translate(' + ((v3.x * 0.5 + 0.5) * window.innerWidth).toFixed(1) + 'px,' + ((-v3.y * 0.5 + 0.5) * window.innerHeight).toFixed(1) + 'px) translate(-50%,-100%)';
    el.hidden = v3.z > 1;
  }

  if (!MOD.dog) { dogRoot.visible = false; DOG.pos.set(0, PARKED, 0); }   // switched off: hidden and out of the way
  /* ---------------------------------------------------------------- PROPS
     Things to push, kick, stack, carry and throw. Crates are boxes everyone collides with and can stand on;
     balls roll and bounce. Small crates and balls can be picked up (ride / pet key) and thrown (throw key). */
  const PROPS = [];
  const stripes = (function () {   // beach ball texture
    const c = document.createElement('canvas'); c.width = 256; c.height = 16;
    const g = c.getContext('2d'), cols = ['#e8553f', '#f4f1ea', '#3d95ff', '#f4f1ea', '#ffb020', '#f4f1ea'];
    cols.forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 256 / cols.length, 0, 256 / cols.length + 1, 16); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  })();
  const PROP_KIND = {
    crate: { shape: 'box', size: [0.9, 0.9, 0.9], mass: 1, carry: true, color: 0xc7ab8a },
    bigcrate: { shape: 'box', size: [1.6, 1.6, 1.6], mass: 5, carry: false, color: 0xa88f70 },
    beachball: { shape: 'ball', r: 0.45, mass: 0.25, carry: true, bounce: 0.75, kick: 1.7, lift: 0.35, roll: 0.8 },
    bowlingball: { shape: 'ball', r: 0.2, mass: 3, carry: true, bounce: 0.15, kick: 1.2, lift: 0.02, roll: 0.2 }
  };
  function addProp(kind, x, y, z) {
    const k = PROP_KIND[kind];
    const p = { kind, k, pos: new T.Vector3(x, y, z), vel: new T.Vector3(), home: [x, y, z], grounded: false, carried: false, solid: null };
    if (k.shape === 'box') {
      p.hx = k.size[0] / 2; p.hy = k.size[1] / 2; p.hz = k.size[2] / 2;
      p.mesh = new T.Mesh(new T.BoxGeometry(...k.size), mat(k.color));
      p.solid = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 0, ramp: null, climb: false, prop: p };
      solids.push(p.solid);
    } else {
      p.r = k.r;
      p.mesh = new T.Mesh(new T.SphereGeometry(k.r, 24, 16), kind === 'beachball'
        ? new T.MeshStandardMaterial({ map: stripes, roughness: 0.5 })
        : new T.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.25, metalness: 0.1 }));
    }
    p.mesh.castShadow = true; p.mesh.receiveShadow = true;
    scene.add(p.mesh);
    PROPS.push(p);
    syncProp(p);
    return p;
  }
  function syncProp(p) {
    if (p.solid) {
      const s = p.solid;
      s.x0 = p.pos.x - p.hx; s.x1 = p.pos.x + p.hx; s.z0 = p.pos.z - p.hz; s.z1 = p.pos.z + p.hz; s.y0 = p.pos.y; s.y1 = p.pos.y + p.hy * 2;
    }
    p.mesh.position.set(p.pos.x, p.pos.y + (p.hy || p.r), p.pos.z);
  }
  function resetProp(p) { p.pos.set(...p.home); p.vel.set(0, 0, 0); syncProp(p); }

  // Everyone who can push props, with their size and how heavy they are.
  function pushers() {
    const list = [];
    if (!riding && !P.zip && !P.climb && P.form === 'human') list.push({ b: P, R: TUNE.radius, h: bodyH(), mass: 1 });
    list.push({ b: M, R: MT.radius, h: MT.height, mass: 8 });
    if (!DOG.aboard) list.push({ b: DOG, R: DG.radius, h: DG.height, mass: 0.4 });
    for (const cr of CRITTERS) if (!cr.off && cr.state !== 'wall') list.push({ b: cr, R: cr.cfg.radius, h: cr.cfg.height, mass: cr.cfg.mass });
    return list;
  }
  function pushProps() {
    const list = pushers();
    for (const p of PROPS) {
      if (p.carried) continue;
      for (const q of list) {
        const b = q.b, bv = b.vel, speed = Math.hypot(bv.x, bv.z);
        if (speed < 0.2) continue;
        if (p.solid) {   // crate: slides along the push, slower the heavier it is
          const s = p.solid, nx0 = clamp(b.pos.x, s.x0, s.x1), nz0 = clamp(b.pos.z, s.z0, s.z1);
          const ox = b.pos.x - nx0, oz = b.pos.z - nz0, d = Math.hypot(ox, oz);
          if (d > q.R + 0.08 || b.pos.y + 0.1 > s.y1 || b.pos.y + q.h < s.y0) continue;   // standing on it doesn't push it
          let nx = d > 1e-4 ? -ox / d : bv.x / speed, nz = d > 1e-4 ? -oz / d : bv.z / speed;
          if (Math.abs(nx) > Math.abs(nz)) { nx = Math.sign(nx); nz = 0; } else { nz = Math.sign(nz); nx = 0; }
          const into = bv.x * nx + bv.z * nz;
          if (into <= 0) continue;
          const want = into * Math.min(1, q.mass / p.k.mass) * 0.95, cur = p.vel.x * nx + p.vel.z * nz;
          if (cur < want) { p.vel.x += nx * (want - cur); p.vel.z += nz * (want - cur); }
          if (b === P) P.pushT = 0.15;   // hands on the crate
        } else {   // ball: a kick, bigger for heavier kickers and lighter balls
          const cy = p.pos.y + p.r, dx = p.pos.x - b.pos.x, dz = p.pos.z - b.pos.z, d = Math.hypot(dx, dz);
          if (d > q.R + p.r || cy - p.r > b.pos.y + q.h || cy + p.r < b.pos.y) continue;
          const nx = d > 1e-4 ? dx / d : bv.x / speed, nz = d > 1e-4 ? dz / d : bv.z / speed;
          const rel = (bv.x - p.vel.x) * nx + (bv.z - p.vel.z) * nz;
          if (rel <= 0) continue;
          const f = rel * p.k.kick * Math.min(1.5, q.mass / p.k.mass);
          p.vel.x += nx * f; p.vel.z += nz * f; p.vel.y += rel * p.k.lift * 3;
          const sp2 = Math.hypot(p.vel.x, p.vel.z);
          if (sp2 > 22) { p.vel.x *= 22 / sp2; p.vel.z *= 22 / sp2; }
          p.pos.x = b.pos.x + nx * (q.R + p.r + 0.01); p.pos.z = b.pos.z + nz * (q.R + p.r + 0.01);
          sfx('kick', clamp(rel / 6, 0.2, 1), p.pos);
        }
      }
    }
  }
  const overlapsBox = (p, o, topSlack) => p.pos.x - p.hx < o.x1 && p.pos.x + p.hx > o.x0 && p.pos.z - p.hz < o.z1 && p.pos.z + p.hz > o.z0 &&
    p.pos.y + p.hy * 2 > o.y0 + 0.02 && p.pos.y < o.y1 - topSlack;
  function stepCrate(p, dt) {
    const s = p.solid;
    const wet = inLake(p.pos.x, p.pos.z) && p.pos.y < WATER_Y - p.hy * 0.9;
    if (wet) {   // crates float
      p.vel.y = damp(p.vel.y, (WATER_Y - p.hy * 1.1 - p.pos.y) * 3, 3, dt);
      p.vel.x *= Math.exp(-1.5 * dt); p.vel.z *= Math.exp(-1.5 * dt);
    } else p.vel.y -= 18 * dt;
    for (const ax of ['x', 'z']) {   // slide one axis at a time and stop at whatever is in the way
      const v = p.vel[ax];
      if (Math.abs(v) < 1e-4) continue;
      p.pos[ax] += v * dt;
      for (const o of solids) {
        if (o === s || o.ramp || !overlapsBox(p, o, 0.12)) continue;
        if (ax === 'x') p.pos.x = v > 0 ? o.x0 - p.hx - 1e-3 : o.x1 + p.hx + 1e-3;
        else p.pos.z = v > 0 ? o.z0 - p.hz - 1e-3 : o.z1 + p.hz + 1e-3;
        if (o.prop) o.prop.vel[ax] += v * 0.7 * Math.min(1, p.k.mass / o.prop.k.mass);   // shove the next crate along
        if (Math.abs(v) > 3) impactSound(p.pos, Math.abs(v), p.k.mass * 15, 'wood');
        p.vel[ax] *= -0.1;
        break;
      }
    }
    const lim = Math.max(p.hx, p.hz);
    p.pos.x = inWorldX(p.pos.x, lim); p.pos.z = inWorldZ(p.pos.z, lim);
    p.pos.y += p.vel.y * dt;
    let g = inLake(p.pos.x, p.pos.z) || inPit(p.pos.x, p.pos.z) ? -100 : 0;
    const reach = Math.max(0.15, -p.vel.y * dt + 0.05);
    for (const o of solids) {
      if (o === s || p.pos.x - p.hx >= o.x1 || p.pos.x + p.hx <= o.x0 || p.pos.z - p.hz >= o.z1 || p.pos.z + p.hz <= o.z0) continue;
      const top = o.ramp ? topAt(o, clamp(p.pos.x, o.x0, o.x1), clamp(p.pos.z, o.z0, o.z1)) : o.y1;
      if (top <= p.pos.y + reach && top > g) g = top;
      if (p.vel.y > 0 && o.y0 >= p.pos.y + p.hy * 2 - 0.1 && o.y0 < p.pos.y + p.hy * 2 + 0.05) { p.vel.y = 0; p.pos.y = o.y0 - p.hy * 2; }
    }
    if (p.pos.y <= g) {
      if (p.vel.y < -4) impactSound(p.pos, -p.vel.y, p.k.mass * 15, 'wood');
      p.pos.y = g; p.vel.y = 0; p.grounded = true;
    } else p.grounded = false;
    if (p.grounded) { p.vel.x *= Math.exp(-6 * dt); p.vel.z *= Math.exp(-6 * dt); }
  }
  const rollAxis = new T.Vector3();
  function stepBall(p, dt) {
    const wet = inLake(p.pos.x, p.pos.z) && p.pos.y < WATER_Y - p.r;
    if (wet) {
      p.vel.y = damp(p.vel.y, (WATER_Y - p.r * 1.2 - p.pos.y) * 4, 4, dt);
      p.vel.x *= Math.exp(-1.2 * dt); p.vel.z *= Math.exp(-1.2 * dt);
    } else p.vel.y -= 18 * dt;
    const px = p.pos.x, pz = p.pos.z;
    p.pos.addScaledVector(p.vel, dt);
    const bx = p.pos.x, bz = p.pos.z;
    collideWalls(p, p.r, p.r * 2, 0.05);
    if (p.pos.x !== bx) { p.vel.x *= -p.k.bounce; impactSound(p.pos, Math.abs(p.vel.x) + 1, p.k.mass * 15, p.kind === 'bowlingball' ? 'heavy' : 'ball'); }
    if (p.pos.z !== bz) { p.vel.z *= -p.k.bounce; impactSound(p.pos, Math.abs(p.vel.z) + 1, p.k.mass * 15, p.kind === 'bowlingball' ? 'heavy' : 'ball'); }
    const lim = p.r;
    if (p.pos.x !== inWorldX(p.pos.x, lim)) { p.pos.x = inWorldX(p.pos.x, lim); p.vel.x *= -p.k.bounce; }
    if (p.pos.z !== inWorldZ(p.pos.z, lim)) { p.pos.z = inWorldZ(p.pos.z, lim); p.vel.z *= -p.k.bounce; }
    hitCeiling(p, p.r, p.r * 2);
    const g = groundBelow(p, p.r * 0.5, Math.max(0.05, -p.vel.y * dt + 0.05));
    if (p.pos.y < g) {
      p.pos.y = g;
      if (p.vel.y < -1.5) { impactSound(p.pos, -p.vel.y, p.k.mass * 15, p.kind === 'bowlingball' ? 'heavy' : 'ball'); p.vel.y *= -p.k.bounce; }
      else p.vel.y = 0;
    }
    p.grounded = p.pos.y - g < 0.03;
    if (p.grounded) { p.vel.x *= Math.exp(-p.k.roll * dt); p.vel.z *= Math.exp(-p.k.roll * dt); }
    const moved = Math.hypot(p.pos.x - px, p.pos.z - pz);   // roll the mesh to match
    if (moved > 1e-5) { rollAxis.set(p.pos.z - pz, 0, -(p.pos.x - px)).normalize(); p.mesh.rotateOnWorldAxis(rollAxis, moved / p.r); }
  }
  function updateProps(dt) {
    pushProps();
    for (const p of PROPS) {
      if (p.carried) continue;
      if (p.solid) stepCrate(p, dt); else stepBall(p, dt);
      if (p.pos.y < -20) resetProp(p);
      syncProp(p);
    }
  }

  // Carrying: one thing at a time, held out in front.
  function nearestProp(maxD) {
    let best = null, bd = maxD;
    for (const p of PROPS) {
      if (!p.k.carry || p.carried) continue;
      const d = Math.hypot(p.pos.x - P.pos.x, p.pos.z - P.pos.z) - (p.r || p.hx);
      if (d < bd && Math.abs(p.pos.y - P.pos.y) < 1.4) { bd = d; best = p; }
    }
    return best ? { p: best, d: bd } : null;
  }
  function holdPos(p) {
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), reach = TUNE.radius + 0.12 + (p.hz || p.r);
    p.pos.set(P.pos.x + fx * reach, P.visY + 1.05 - (p.hy || p.r), P.pos.z + fz * reach);
  }
  function pickUp(p) {
    P.carry = p; p.carried = true; p.vel.set(0, 0, 0);
    if (p.solid) solids.splice(solids.indexOf(p.solid), 1);
    sfx('grab');
  }
  function dropProp(throwIt) {
    const p = P.carry;
    if (!p) return;
    P.carry = null; p.carried = false;
    holdPos(p);
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
    if (throwIt) {
      if (p.kind === 'bowlingball') { p.pos.y = P.pos.y + 0.05; p.vel.set(fx * 9, 0, fz * 9); }   // bowl it along the ground
      else p.vel.set(fx * 8 + P.vel.x * 0.5, 4.5, fz * 8 + P.vel.z * 0.5);
      sfx('throw');
      if (P.grounded && !P.swim) P.act = { type: 'emote', name: 'throw', t: 0 };
    } else p.vel.set(P.vel.x, 0, P.vel.z);
    if (p.solid) solids.push(p.solid);
    syncProp(p);
  }
  function placeCarried() { if (P.carry) { holdPos(P.carry); syncProp(P.carry); } }

  // Pins and dominoes: they stand until something moving hits them, then tip over and can knock the next one.
  const TOPPLE = [];
  function addToppler(set, x, z, h, w, d, yaw, color) {
    const pivot = new T.Group();
    pivot.position.set(x, 0, z);
    const geo = set === 'pins' ? new T.CylinderGeometry(w * 0.3, w * 0.5, h, 12) : new T.BoxGeometry(d, h, w);
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.5 }));
    m.position.y = h / 2; m.rotation.y = yaw; m.castShadow = true;
    pivot.add(m); scene.add(pivot);
    TOPPLE.push({ set, pivot, base: new T.Vector3(x, 0, z), h, w, state: 'up', ang: 0, angV: 0, dx: 0, dz: 0 });
  }
  let clackT = 0;
  function toppleStart(tp, dx, dz, speed) {
    if (tp.state !== 'up') return;
    const l = Math.hypot(dx, dz) || 1;
    tp.dx = dx / l; tp.dz = dz / l; tp.state = 'falling'; tp.angV = clamp(speed * 0.8, 1, 6);
    if (clackT <= 0) { sfx('clack', clamp(speed / 5, 0.3, 1)); clackT = 0.05; }
  }
  const tAxis = new T.Vector3();
  const TSET = { pins: { t: 0, said: false }, dominoes: { t: 0, said: false } };
  function hitters() {
    const H = [];
    const add = (pos, vel, r, h) => H.push({ pos, vel, r, h });
    if (!riding && P.form === 'human') add(P.pos, P.vel, TUNE.radius, 1.6);
    add(M.pos, M.vel, MT.radius, 2.5);
    if (!DOG.aboard) add(DOG.pos, DOG.vel, DG.radius, 0.5);
    for (const cr of CRITTERS) if (!cr.off) add(cr.pos, cr.vel, cr.cfg.radius, cr.cfg.height);
    for (const p of PROPS) if (!p.carried) add(p.pos, p.vel, p.r || Math.max(p.hx, p.hz), (p.hy || p.r) * 2);
    if (ball.state === 'thrown' || ball.state === 'rest') add(ball.pos, ball.vel, BALL_R, BALL_R * 2);
    if (TAIL.hit) add(TAIL.hit.pos, TAIL.hit.vel, TAIL.hit.r, TAIL.hit.h);   // the Shiba's stretchy tail
    return H;
  }
  function updateTopplers(dt) {
    clackT -= dt;
    const H = hitters();
    for (const tp of TOPPLE) {
      if (tp.state === 'up') {
        for (const h of H) {
          const sp = Math.hypot(h.vel.x, h.vel.z);
          if (sp < 0.7 || h.pos.y > tp.h || h.pos.y + h.h < 0) continue;
          if (Math.hypot(tp.base.x - h.pos.x, tp.base.z - h.pos.z) > h.r + tp.w * 0.5 + 0.05) continue;
          let dx = h.vel.x, dz = h.vel.z;
          if (tp.nb) {   // a domino falls toward whichever neighbour the hit points at, so the run follows its curve
            let best = 0.3;
            for (const o of tp.nb) {
              const vx = o.base.x - tp.base.x, vz = o.base.z - tp.base.z, l = Math.hypot(vx, vz), dot = (vx * h.vel.x + vz * h.vel.z) / (l * sp);
              if (dot > best) { best = dot; dx = vx; dz = vz; }
            }
          }
          toppleStart(tp, dx, dz, sp);
          break;
        }
      } else if (tp.state === 'falling') {
        tp.angV += 1.5 * 18 / tp.h * Math.sin(tp.ang + 0.05) * dt;   // a falling rod speeds up as it tips
        tp.ang = Math.min(Math.PI / 2, tp.ang + tp.angV * dt);
        tAxis.set(tp.dz, 0, -tp.dx);
        tp.pivot.quaternion.setFromAxisAngle(tAxis, tp.ang);
        // Anything standing inside the arc its top has swept through gets knocked on.
        const reach = tp.h * Math.sin(tp.ang);
        for (const o of TOPPLE) {
          if (o === tp || o.state !== 'up') continue;
          const vx = o.base.x - tp.base.x, vz = o.base.z - tp.base.z;
          const along = vx * tp.dx + vz * tp.dz, lateral = Math.abs(vx * tp.dz - vz * tp.dx);
          if (along <= 0 || along > reach || tp.h * Math.cos(Math.asin(clamp(along / tp.h, 0, 1))) > o.h) continue;
          if (lateral > (o.set === 'dominoes' ? 0.3 : 0.16)) continue;
          if (o.set === 'dominoes') toppleStart(o, o.base.x - tp.base.x, o.base.z - tp.base.z, tp.angV * 0.7 + 1);
          else toppleStart(o, tp.dx + (Math.random() - 0.5) * 0.6, tp.dz + (Math.random() - 0.5) * 0.6, tp.angV * 0.6 + 1);
        }
        if (tp.ang >= Math.PI / 2) tp.state = 'down';
      }
    }
    // Count the pins after a bowl, then set everything back up.
    for (const set of ['pins', 'dominoes']) {
      const group = TOPPLE.filter((q) => q.set === set), st = TSET[set];
      const down = group.filter((q) => q.state !== 'up').length;
      if (!down) { st.t = 0; st.said = false; continue; }
      st.t += dt;
      if (set === 'pins' && st.t > 5 && !st.said) { st.said = true; toast(down === group.length ? 'Strike!' : down + (down === 1 ? ' pin' : ' pins')); if (down === group.length) sfx('all'); }
      const allDown = down === group.length && group.every((q) => q.state === 'down');
      if ((set === 'pins' && st.t > 8) || (set === 'dominoes' && ((allDown && st.t > 4) || st.t > 30))) {
        for (const q of group) { q.state = 'up'; q.ang = q.angV = 0; q.pivot.quaternion.identity(); }
        if (set === 'pins' && bowlingBall && !bowlingBall.carried) resetProp(bowlingBall);
        st.t = 0; st.said = false;
      }
    }
  }

  // Trampolines: anyone or anything that lands on one goes back up.
  function bounceOn(b) {
    for (const s of BOUNCERS) {
      if (b.pos.x > s.x0 && b.pos.x < s.x1 && b.pos.z > s.z0 && b.pos.z < s.z1 && Math.abs(b.pos.y - s.y1) < 0.08 && b.vel.y <= 0.01) {
        b.vel.y = s.bounce; b.grounded = false; b.pos.y = s.y1 + 0.01;
        sfx('boing');
        return true;
      }
    }
    return false;
  }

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

  /* ---------------------------------------------------------------- SHAPESHIFTING
     The hero can become any of these beasts and back (N / hold LB / Transform; U goes straight back to human).
     Each form is the hero's own copy of the creature, with that creature's movement: the spider walks up walls,
     the eagle and the ocelot fly, the rat and the snake are small and swim. */
  const quadPlant = (margin) => ({ plant: ['frontToe2TipL', 'frontToe2TipR', 'hindToe2TipL', 'hindToe2TipR', 'hockL', 'hockR', 'elbowL', 'elbowR', 'pelvis'], plantMargin: margin });
  const FORMS = {
    shiba: makeCritter('shiba', { id: 'heroShiba', hero: true, bone: 0xe7b47c, spawn: [0, -50, 0], pose: quadPose, walk: 2.5, run: 8.5, jumpV: 5.6,
      radius: 0.28, height: 0.55, step: 0.3, pivot: 0.4, swim: 2.4, floatDepth: 0.3, mass: 0.4, turn: 9, camH: 0.6, camDist: 3, tailWag: 0.4, ...quadPlant(0.015) }),
    spider: makeCritter('spider', { id: 'heroSpider', hero: true, bone: 0x6b5a4c, spawn: [0, -50, 0], pose: spiderPose, walk: 2.2, run: 5.5, jumpV: 7.5,
      radius: 0.6, height: 1.1, step: 0.45, pivot: 0.9, climbAny: true, wallSpeed: 2.0, swim: 1.5, floatDepth: 0.6, mass: 3, turn: 7, camH: 1.0, camDist: 6,
      plant: [1, 2, 3, 4].flatMap((i) => ['leg' + i + 'TipL', 'leg' + i + 'TipR']) }),
    rat: makeCritter('rat', { id: 'heroRat', hero: true, bone: 0x9a8f86, spawn: [0, -50, 0], pose: quadPose, walk: 2.0, run: 6.0, jumpV: 4.5,
      radius: 0.12, height: 0.2, step: 0.17, pivot: 0.14, swim: 1.5, floatDepth: 0.08, mass: 0.15, turn: 12, camH: 0.25, camDist: 2.2, stride: 1.8, tailWag: 0.1, ...quadPlant(0.006) }),
    snake: makeCritter('snake', { id: 'heroSnake', hero: true, bone: 0x8a9a5b, spawn: [0, -50, 0], pose: snakePose, walk: 1.8, run: 4.0, jumpV: 0,
      radius: 0.3, height: 0.35, step: 0.22, pivot: 0.09, swim: 2.2, floatDepth: 0.05, mass: 1, turn: 3, camH: 0.5, camDist: 5 }),
    eagle: makeCritter('eagle', { id: 'heroEagle', hero: true, bone: 0xd9c7a3, spawn: [0, -50, 0], pose: eaglePose, walk: 1.0, run: 2.2, jumpV: 5,
      radius: 0.35, height: 1.3, step: 0.3, pivot: 0.672, flier: true, flySpeed: 11, flyFast: 20, lift: 6, dive: 10, swim: 1.2, floatDepth: 0.25, mass: 1, turn: 6,
      camH: 1.0, camDist: 6.5, plant: ['toe2TalonL', 'toe2TalonR', 'halluxTalonL', 'halluxTalonR'], plantMargin: 0.01 }),
    ocelot: makeCritter('ocelot', { id: 'heroOcelot', hero: true, bone: 0xe9dcc0, spawn: [0, -50, 0], pose: quadPose, walk: 6, run: 14, jumpV: 10,
      radius: 1.1, height: 2.6, step: 0.6, pivot: 1.98, flier: true, flySpeed: 13, flyFast: 24, lift: 8, dive: 12, swim: 5, floatDepth: 1.75, mass: 8, turn: 5,
      camH: 3.0, camDist: 10, stepSound: 'thud', tailWag: 0.1, ...quadPlant(0.05) })
  };
  setupSpider(FORMS.spider);
  addFormMembrane(FORMS.ocelot);
  for (const cr of Object.values(FORMS)) { cr.off = true; cr.root.visible = false; }
  const FORM_ORDER = ['human', ...['shiba', 'spider', 'rat', 'snake', 'eagle', 'ocelot'].filter((f) => MOD.shapeshift && (!CFG.forms || CFG.forms.includes(f)))];
  const FORM_NAME = { human: 'yourself again', shiba: 'a Shiba', spider: 'a giant spider', rat: 'a rat', snake: 'a snake', eagle: 'an eagle', ocelot: 'a giant flying ocelot' };

  // Driving the hero while in a beast form.
  function updateHeroForm(dt) {
    const cr = P.formCr, mine = ctrl === 'human';
    const it = mine ? camIntent() : blankIntent();
    if (mine && input.roll && !(P.form === 'shiba' && TAIL.huge)) critterSpecial(cr);
    if (mine && cr.c.id === 'snake' && input.crouch) cr.act = cr.act && cr.act.name === 'coil' ? null : { name: 'coil', t: 0, dur: Infinity, lock: true };
    // Stand still for a while and a four-legged form sits.
    const still = cr.state === 'land' && cr.grounded && it.mag < 0.05 && Math.hypot(cr.vel.x, cr.vel.z) < 0.3;
    cr.idleT = still ? cr.idleT + dt : 0;
    if (cr.cfg.pose === quadPose && cr.idleT > 4 && !cr.act) cr.act = { name: 'sit', t: 0, dur: Infinity };
    if (cr.act) {
      cr.act.t += dt;
      if (cr.act.t >= cr.act.dur || (cr.act.dur === Infinity && (it.mag > 0.3 || it.jump))) cr.act = null;
      else if (cr.act.lock) { it.mag = 0; it.wx = it.wz = 0; it.jump = false; }
    }
    FORMCMD.cd = Math.max(0, FORMCMD.cd - dt);
    if (mine && input.call) formCommand(cr);
    formCmdBefore(cr, it, dt);
    if (mine && P.form === 'shiba' && MOD.shibaTail) tailInput(cr, it);
    stepCritter(cr, it, dt);
    formCmdAfter(cr, dt);
    if (P.form === 'shiba') updateTail(cr, dt);
    P.pos.copy(cr.pos); P.vel.copy(cr.vel); P.yaw = cr.yaw; P.visY = cr.visY;
    P.grounded = cr.grounded; P.swim = cr.state === 'swim';
  }
  function heroFocus() {
    const cr = P.formCr, big = P.form === 'shiba' ? TAIL.hugeK * 1.4 : 0;   // look over the big tail
    return { x: cr.pos.x, y: (cr.state === 'wall' ? cr.pos.y + 0.6 : cr.visY) + cr.cfg.camH + big, z: cr.pos.z };
  }

  /* ---------------------------------------------------------------- STRETCHY TAIL
     As the Shiba, the hero's tail stretches like rubber. T / LT / Tail shoots it at whatever you face: a crate, a ball
     or a creature gets grabbed and reeled in over your back (press again to throw it); a wall, a tower or a beam gets
     hooked, and you swing from it (hold jump to reel yourself up, T to let go and fly). C / B / CROUCH squeezes what
     you hold: crates and beach balls pop. E / X / BIG TAIL grows it huge: a huge tail lifts anything,
     whips round in a full circle (Q) or slams the ground (C). Heavy things slow you down while you hold them. */
  const TAIL = { state: 'idle', tip: new T.Vector3(), tipVel: new T.Vector3(), lastTip: new T.Vector3(), anchor: new T.Vector3(), target: null, held: null,
                 rope: 0, huge: false, hugeK: 0, squeeze: 0, whip: null, slam: null, hit: null, t: 0 };
  // Drawn as skeleton, like every other rig: amber centre-line joints joined by bones in the Shiba's bone colour.
  // Stretched, the bones get longer and a few more vertebrae appear.
  const TAIL_MAX = 24;
  const tailJoints = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 }), TAIL_MAX);
  const tailBones = new T.InstancedMesh(new T.CylinderGeometry(0.55, 1, 1, 6), new T.MeshStandardMaterial({ color: 0xe7b47c, roughness: 0.6 }), TAIL_MAX);
  for (const m of [tailJoints, tailBones]) { m.castShadow = true; m.frustumCulled = false; m.visible = false; scene.add(m); }
  const tailUp = new T.Vector3(0, 1, 0), tailDir = new T.Vector3();
  const slamRing = new T.Mesh(new T.RingGeometry(0.85, 1, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
  slamRing.rotation.x = -Math.PI / 2; slamRing.visible = false; scene.add(slamRing);
  const tv = new T.Vector3(), tv2 = new T.Vector3(), tM = new T.Matrix4(), tQ = new T.Quaternion(), tS = new T.Vector3();
  const tailRange = () => lerp(11, 16, TAIL.hugeK);
  const tailRadius = () => lerp(0.045, 0.34, TAIL.hugeK) * (1 + 0.35 * TAIL.squeeze);
  const tailLift = () => TAIL.huge ? 12 : 1.5;   // the heaviest thing it can pick up
  const tailRoot = (out) => out.setFromMatrixPosition(FORMS.shiba.N.tail1.matrixWorld);
  const massOf = (th) => th.kind === 'prop' ? th.o.k.mass : th.o.cfg.mass;
  function thingCentre(th, out) {
    const o = th.o;
    return th.kind === 'prop' ? out.set(o.pos.x, o.pos.y + (o.hy || o.r), o.pos.z) : out.set(o.pos.x, o.pos.y + o.cfg.height * 0.5, o.pos.z);
  }
  function holdPoint(out) {   // where something held sits: up over the dog's back
    const cr = P.formCr, k = TAIL.hugeK, f = lerp(-0.15, 0.3, k);
    let lift = lerp(1.0, 3.2, k);
    if (TAIL.held && TAIL.held.kind === 'prop') lift += TAIL.held.o.hy || TAIL.held.o.r || 0;
    else if (TAIL.held) lift += TAIL.held.o.cfg.height * 0.5;
    const sway = Math.sin(performance.now() / 260) * 0.08;
    return out.set(cr.pos.x + Math.sin(cr.yaw) * f + Math.cos(cr.yaw) * sway, cr.visY + lift, cr.pos.z + Math.cos(cr.yaw) * f - Math.sin(cr.yaw) * sway);
  }
  // The best thing to grab roughly where the camera looks (or right beside you).
  function tailAim() {
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), root = tailRoot(tv), list = [];
    for (const p of PROPS) if (!p.carried && !p.popped) list.push({ kind: 'prop', o: p });
    for (const cr of CRITTERS) if (!cr.cfg.hero && !cr.off && ctrl !== cr.id) list.push({ kind: 'critter', o: cr });
    let best = null, bestS = Infinity;
    for (const th of list) {
      const c = thingCentre(th, tv2), dx = c.x - root.x, dy = c.y - root.y, dz = c.z - root.z, d = Math.hypot(dx, dy, dz);
      if (d > tailRange() || d < 0.2) continue;
      const cos = (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1);
      if (cos < 0.6 && d > 2) continue;
      const s = d * (2.2 - cos);
      if (s < bestS) { bestS = s; best = th; }
    }
    return best;
  }
  // Something solid to hook: tries a few angles up from where you face, steepest-useful first.
  function insideSolid(x, y, z) {
    for (const s of solids) {
      if (s.prop || x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1 || y < s.y0) continue;
      if (y <= topAt(s, x, z)) return true;
    }
    return false;
  }
  function tailHookPoint() {   // a fan of rays up and ahead; the hit closest to a nice swinging angle wins
    const root = tailRoot(tv);
    let best = null, bestS = Infinity;
    for (const dy0 of [0, 0.12, -0.12, 0.25, -0.25]) {
      const yaw = cam.yaw + dy0, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      for (let el = 0.3; el < 1.47; el += 0.035) {
        const sc = Math.abs(el - 0.9) + Math.abs(dy0) * 2;
        if (sc >= bestS) continue;
        const c = Math.cos(el), dx = fx * c, dy = Math.sin(el), dz = fz * c;
        for (let d = 0.6; d < tailRange(); d += 0.15) {
          const x = root.x + dx * d, y = root.y + dy * d, z = root.z + dz * d;
          if (y > 44) break;
          if (insideSolid(x, y, z)) { bestS = sc; best = new T.Vector3(x - dx * 0.1, y - dy * 0.1, z - dz * 0.1); break; }
        }
      }
    }
    return best;
  }
  function tailShoot() {
    tailRoot(TAIL.tip);
    TAIL.t = 0; TAIL.miss = false;
    // On the ground it grabs first; in the air (jump, then shoot) it hooks first, so you can swing.
    const air = !P.formCr.grounded, hook = air || !tailAim() ? tailHookPoint() : null;
    TAIL.target = air && hook ? null : tailAim();
    if (!TAIL.target) {
      if (hook) TAIL.anchor.copy(hook);
      else {   // nothing there: it stretches out and snaps back
        const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
        TAIL.anchor.set(TAIL.tip.x + fx * tailRange() * 0.7, TAIL.tip.y + tailRange() * 0.35, TAIL.tip.z + fz * tailRange() * 0.7);
        TAIL.miss = true;
      }
    }
    TAIL.state = 'shoot';
    sfx('stretch');
  }
  function grabbed(th) {   // the tip has reached something
    const cr = P.formCr, m = massOf(th);
    if (m > tailLift()) {   // too heavy: you yank each other together
      const c = thingCentre(th, tv2), dx = cr.pos.x - c.x, dz = cr.pos.z - c.z, d = Math.hypot(dx, dz) || 1;
      th.o.vel.x += dx / d * 4 / m; th.o.vel.z += dz / d * 4 / m;
      cr.vel.x -= dx / d * 6; cr.vel.z -= dz / d * 6; cr.vel.y = Math.max(cr.vel.y, 3); cr.grounded = false;
      say('Too heavy!', cr.N.head); sfx('snap');
      TAIL.state = 'back';
      return;
    }
    TAIL.held = th; TAIL.state = 'reel'; TAIL.squeezes = 0;
    if (th.kind === 'prop') { th.o.carried = true; if (th.o.solid) { th.o.solid.y0 = th.o.solid.y1 = -1000; } }
    else { th.o.held = true; th.o.act = null; th.o.state = 'land'; th.o.wall = null; }
    sfx('grab'); sfx('snap', 0.5);
  }
  function placeHeld(dt) {
    const th = TAIL.held, o = th.o, up = TAIL.state === 'hold' ? tailRadius() * 1.2 : 0;   // sits in the curl of the tip
    if (th.kind === 'prop') {
      o.pos.set(TAIL.tip.x, TAIL.tip.y + up - (o.hy || o.r), TAIL.tip.z);
      o.vel.copy(TAIL.tipVel);
      o.mesh.position.set(TAIL.tip.x, TAIL.tip.y + up, TAIL.tip.z);
      const sq = 1 - 0.25 * TAIL.squeeze;
      o.mesh.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    } else {
      o.pos.set(TAIL.tip.x, TAIL.tip.y + up - o.cfg.height * 0.5, TAIL.tip.z);
      o.vel.copy(TAIL.tipVel); o.visY = o.pos.y; o.grounded = false;
      o.yaw += dt * 2.5 * (1 + 3 * TAIL.squeeze);   // it spins and wriggles
    }
  }
  function letGo(vx, vy, vz) {
    const th = TAIL.held;
    if (!th) return;
    const o = th.o;
    if (th.kind === 'prop') { o.carried = false; o.mesh.scale.set(1, 1, 1); syncProp(o); }
    else { o.held = false; o.state = 'land'; o.grounded = false; }
    o.vel.set(vx, vy, vz);
    TAIL.held = null;
  }
  function tailThrow() {
    const th = TAIL.held, m = massOf(th), fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    const sp = Math.min(28, (TAIL.huge ? 24 : 15) / Math.sqrt(Math.max(0.5, m)));
    P.formCr.yaw = Math.atan2(fx, fz);
    letGo(fx * sp, sp * 0.45 + 2, fz * sp);
    TAIL.state = 'back';
    sfx('throw'); sfx('stretch', 0.6);
  }
  function popProp(p) {
    p.popped = 6; p.carried = true; p.mesh.visible = false; p.mesh.scale.set(1, 1, 1);
    if (p.solid) p.solid.y0 = p.solid.y1 = -1000;
    const n = p.kind === 'beachball' ? 14 : 12, cols = p.kind === 'beachball' ? [0xe8553f, 0xf4f1ea, 0x3d95ff, 0xffb020] : [p.k.color, 0x8b6f52];
    const size = p.hx ? p.hx * 0.55 : p.r * 0.45;
    for (let i = 0; i < n; i++) {
      const geo = p.kind === 'beachball' ? new T.PlaneGeometry(size, size * 0.6) : new T.BoxGeometry(size * (0.4 + Math.random() * 0.6), size * 0.18, size * (0.3 + Math.random() * 0.4));
      const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.7, side: T.DoubleSide }));
      mesh.castShadow = true;
      mesh.position.copy(TAIL.tip);
      scene.add(mesh);
      const a = Math.random() * Math.PI * 2, up = 3 + Math.random() * 5, out = 2 + Math.random() * 4;
      DEBRIS.push({ mesh, vel: new T.Vector3(Math.cos(a) * out, up, Math.sin(a) * out), spin: new T.Vector3(Math.random() * 12, Math.random() * 12, Math.random() * 12), t: 0, flutter: p.kind === 'beachball' });
    }
    sfx('pop'); if (p.kind !== 'beachball') sfx('snap');
    cam.shake = Math.max(cam.shake, 0.15);
  }
  function tailSqueeze() {
    const th = TAIL.held, cr = P.formCr;
    TAIL.squeeze = 1;
    sfx('creak');
    if (th.kind === 'prop') {
      const p = th.o;
      if (p.kind === 'bowlingball') { say('Too hard!', cr.N.head); sfx('clang', 0.6); return; }
      TAIL.held = null;
      popProp(p);
      TAIL.state = 'back';
      say(p.kind === 'beachball' ? 'Pop!' : 'Crunch!', cr.N.head);
    } else {
      const o = th.o, id = o.c.id;
      sfx(id === 'eagle' ? 'screech' : id === 'rat' ? 'squeak' : 'hiss');
      say(['Eep!', 'Let go!', 'Squish!'][TAIL.squeezes % 3], o.N.head || o.N[Object.keys(o.N)[0]]);
      TAIL.squeezes++;
      if (TAIL.squeezes >= 3) {   // it wriggles free
        const a = Math.random() * Math.PI * 2;
        letGo(Math.cos(a) * 4, 7, Math.sin(a) * 4);
        TAIL.state = 'back';
      }
    }
  }
  // Big-tail moves: a full-circle whip, and a slam that sends a shockwave along the ground.
  function shove(b, vx, vy, vz, m) {   // anything with pos and vel
    const k = 1 / Math.sqrt(Math.max(0.5, m));
    b.vel.x += vx * k; b.vel.y = Math.max(b.vel.y, vy * k); b.vel.z += vz * k;
    if ('grounded' in b) b.grounded = false;
    if (b.state === 'wall') { b.state = 'land'; b.wall = null; }
  }
  function shoveables() {   // everything the big tail can hit, with its mass
    const L = [];
    for (const p of PROPS) if (!p.carried) L.push({ b: p, m: p.k.mass, y: p.pos.y });
    for (const cr of CRITTERS) if (!cr.cfg.hero && !cr.off && !cr.held && ctrl !== cr.id) L.push({ b: cr, m: cr.cfg.mass, y: cr.pos.y });
    if (!DOG.aboard) L.push({ b: DOG, m: 0.4, y: DOG.pos.y });
    if (!riding) L.push({ b: M, m: 8, y: M.pos.y });
    if (ball.state === 'thrown' || ball.state === 'rest') L.push({ b: ball, m: 0.1, y: ball.pos.y, ball: true });
    return L;
  }
  function tailWhip() {
    TAIL.state = 'whip'; TAIL.whip = { t: 0, dur: 0.75, yaw0: P.formCr.yaw, hit: new Set() };
    sfx('whoosh'); sfx('stretch', 0.5);
  }
  function tailSlam() {
    TAIL.state = 'slam'; TAIL.slam = { t: 0, dur: 0.7, done: false };
    sfx('stretch', 0.7);
  }
  function slamImpact(x, z) {
    sfx('thunk', 1); sfx('clang', 0.5); cam.shake = Math.max(cam.shake, 0.55);
    slamRing.position.set(x, groundBelow({ pos: new T.Vector3(x, P.formCr.pos.y + 1, z) }, 0.1, 1.5) + 0.05, z);
    slamRing.visible = true; slamRing.userData.t = 0;
    for (const q of shoveables()) {
      const dx = q.b.pos.x - x, dz = q.b.pos.z - z, d = Math.hypot(dx, dz);
      if (d > 7 || Math.abs(q.y - slamRing.position.y) > 3) continue;
      const k = 1 - d / 7;
      shove(q.b, dx / (d || 1) * 8 * k, 4 + 9 * k, dz / (d || 1) * 8 * k, q.m);
      if (q.ball) q.b.state = 'thrown';
    }
    for (const tp of TOPPLE) {
      if (tp.state !== 'up') continue;
      const dx = tp.base.x - x, dz = tp.base.z - z, d = Math.hypot(dx, dz);
      if (d < 7) toppleStart(tp, dx || 0.01, dz, 3);
    }
  }
  function tailReset() {
    if (TAIL.held) letGo(0, 0, 0);
    TAIL.state = 'idle'; TAIL.huge = false; TAIL.hugeK = 0; TAIL.squeeze = 0; TAIL.whip = TAIL.slam = TAIL.hit = null;
    tailJoints.visible = tailBones.visible = false;
    if (FORMS.shiba.N.tail1) FORMS.shiba.N.tail1.visible = true;
    FORMS.shiba.swinging = false;
  }

  // Input, before the dog moves.
  function tailInput(cr, it) {
    if (input.ride) {
      TAIL.huge = !TAIL.huge;
      if (TAIL.state === 'hook') TAIL.state = 'back';
      sfx(TAIL.huge ? 'morph' : 'stretch', TAIL.huge ? 0.4 : 0.6);
      toast(TAIL.huge ? 'BIG TAIL' : 'Tail back to normal');
      cam.dist = TAIL.huge ? Math.max(cam.dist, 7.5) : cr.cfg.camDist;   // step back to see it
      uiKey = '';
    }
    if (input.throwBall) {
      if (TAIL.state === 'idle') tailShoot(); else if (TAIL.state === 'hold' || TAIL.state === 'reel') tailThrow();
      else if (TAIL.state === 'hook') {   // let go and fly
        TAIL.state = 'back'; cr.vel.y += 2; sfx('snap', 0.7);
      }
    }
    if (input.roll && TAIL.huge && TAIL.state === 'idle') tailWhip();   // the big tail's Q is a whip, not a bark
    if (input.crouch) {
      if ((TAIL.state === 'hold' || TAIL.state === 'reel') && TAIL.held) tailSqueeze();
      else if (TAIL.state === 'idle' && TAIL.huge) tailSlam();
    }
    if (TAIL.state === 'whip' || TAIL.state === 'slam') { it.mag = 0; it.wx = it.wz = 0; it.jump = false; }
    if (TAIL.held && !TAIL.huge) { const m = massOf(TAIL.held), k = clamp(1.1 - m * 0.3, 0.45, 1); it.mag *= k; it.wx *= k; it.wz *= k; }   // heavy things slow you down
    cr.swinging = TAIL.state === 'hook' && !cr.grounded;
  }
  // The tail itself, after the dog has moved.
  function updateTail(cr, dt) {
    TAIL.hugeK = damp(TAIL.hugeK, TAIL.huge ? 1 : 0, 6, dt);
    TAIL.squeeze = Math.max(0, TAIL.squeeze - dt * 2.5);
    TAIL.t += dt;
    TAIL.lastTip.copy(TAIL.tip);
    const root = tailRoot(new T.Vector3());
    const moveTip = (goal, speed) => {
      const d = TAIL.tip.distanceTo(goal);
      if (d <= speed * dt) { TAIL.tip.copy(goal); return true; }
      TAIL.tip.lerp(goal, speed * dt / d);
      return false;
    };
    TAIL.hit = null;
    switch (TAIL.state) {
      case 'idle': TAIL.tip.copy(root); break;
      case 'shoot': {
        const goal = TAIL.target ? thingCentre(TAIL.target, new T.Vector3()) : TAIL.anchor;
        if (TAIL.target && (TAIL.target.o.carried || TAIL.target.o.popped || TAIL.target.o.off)) { TAIL.state = 'back'; break; }
        const reached = moveTip(goal, lerp(42, 34, TAIL.hugeK));
        if (root.distanceTo(TAIL.tip) > tailRange() + 3) { TAIL.state = 'back'; sfx('snap', 0.5); break; }
        if (!reached) break;
        if (TAIL.target) grabbed(TAIL.target);
        else if (TAIL.miss) { TAIL.state = 'back'; sfx('snap', 0.6); }
        else {
          TAIL.state = 'hook';
          const body = tv.set(cr.pos.x, cr.pos.y + 0.35, cr.pos.z);
          TAIL.rope = Math.max(1.2, body.distanceTo(TAIL.anchor) * 0.88);   // it tightens a little: a yank
          sfx('thunk', 0.6); sfx('snap', 0.4);
        }
        break;
      }
      case 'reel': if (moveTip(holdPoint(new T.Vector3()), 14)) TAIL.state = 'hold'; placeHeld(dt); break;
      case 'hold': TAIL.tip.lerp(holdPoint(new T.Vector3()), 1 - Math.exp(-14 * dt)); placeHeld(dt); break;
      case 'hook': {
        TAIL.tip.copy(TAIL.anchor);
        if (input.up) TAIL.rope = Math.max(1.2, TAIL.rope - 7 * dt);   // hold jump: reel yourself up
        const b = tv.set(cr.pos.x, cr.pos.y + 0.35, cr.pos.z).sub(TAIL.anchor), L = b.length();
        if (L > TAIL.rope && L > 1e-3) {   // the rope pulls: keep the body on the sphere, drop the outward speed
          b.multiplyScalar(1 / L);
          cr.pos.addScaledVector(b, -(L - TAIL.rope));
          const vn = cr.vel.dot(b);
          if (vn > 0) cr.vel.addScaledVector(b, -vn);
          if (cr.grounded && b.y < -0.2) { cr.grounded = false; cr.state = 'land'; }
          collideWalls(cr, cr.cfg.radius, cr.cfg.height, cr.cfg.step);
        }
        if (L > tailRange() * 1.8) { TAIL.state = 'back'; sfx('snap'); }
        break;
      }
      case 'back': if (moveTip(root, 40)) TAIL.state = 'idle'; break;
      case 'whip': {
        const w = TAIL.whip;
        w.t += dt;
        const u = Math.min(1, w.t / w.dur), a = w.yaw0 + Math.PI + u * Math.PI * 2, reach = lerp(1.2, 4.3, TAIL.hugeK) * Math.sin(Math.min(1, u * 4) * Math.PI / 2);
        cr.yaw = w.yaw0 + u * Math.PI * 2;   // the dog spins with it
        TAIL.tip.set(cr.pos.x + Math.sin(a) * reach, cr.visY + 0.35, cr.pos.z + Math.cos(a) * reach);
        const tx = Math.cos(a), tz = -Math.sin(a);   // the way the tip is moving
        for (const q of shoveables()) {
          if (w.hit.has(q.b)) continue;
          const dx = q.b.pos.x - cr.pos.x, dz = q.b.pos.z - cr.pos.z, d = Math.hypot(dx, dz);
          if (d > reach + 0.8 || Math.abs(q.y - cr.pos.y) > 2.5) continue;
          const da = Math.atan2(Math.sin(Math.atan2(dx, dz) - a), Math.cos(Math.atan2(dx, dz) - a));
          if (Math.abs(da) > 0.45) continue;
          w.hit.add(q.b);
          shove(q.b, tx * 11 + dx / (d || 1) * 6, 6, tz * 11 + dz / (d || 1) * 6, q.m);
          if (q.ball) q.b.state = 'thrown';
          sfx('kick', 1); sfx('thunk', 0.6);
        }
        if (u >= 1) { TAIL.state = 'idle'; TAIL.whip = null; }
        break;
      }
      case 'slam': {
        const s = TAIL.slam, fx = Math.sin(cr.yaw), fz = Math.cos(cr.yaw);
        s.t += dt;
        const u = s.t / s.dur, reach = lerp(1, 3.4, TAIL.hugeK);
        // Up and over the head, then down in front.
        const ang = u < 0.45 ? lerp(-0.3, 1.9, u / 0.45) : lerp(1.9, 3.05, Math.min(1, (u - 0.45) / 0.12));
        TAIL.tip.set(cr.pos.x - fx * Math.cos(ang) * reach, cr.visY + 0.35 + Math.sin(ang) * reach * 1.1, cr.pos.z - fz * Math.cos(ang) * reach);
        if (!s.done && u >= 0.57) { s.done = true; slamImpact(TAIL.tip.x, TAIL.tip.z); }
        if (u >= 1) { TAIL.state = 'idle'; TAIL.slam = null; }
        break;
      }
    }
    if (dt > 0) TAIL.tipVel.copy(TAIL.tip).sub(TAIL.lastTip).multiplyScalar(1 / dt);
    if (TAIL.state === 'idle') TAIL.tipVel.set(0, 0, 0);
    if (TAIL.state !== 'idle' && TAIL.state !== 'hook') {   // a moving tail knocks over pins and dominoes
      const r = tailRadius() * 1.6;
      TAIL.hit = { pos: new T.Vector3(TAIL.tip.x, TAIL.tip.y - r, TAIL.tip.z), vel: TAIL.tipVel.clone(), r, h: r * 2 };
    }
  }
  // Drawn after the skeleton is posed: a chain of joints and bones from the base of the tail to its tip.
  const CURL = [[0.45, -0.35], [1.05, -0.25], [1.4, 0.15], [1.25, 0.55], [0.9, 0.55], [0.8, 0.25], [1.0, 0.1]];   // [up, forward] over the back
  function renderTail(dt) {
    const sh = FORMS.shiba, on = P.form === 'shiba' && !MORPH.on && !sh.off;
    const active = on && (TAIL.state !== 'idle' || TAIL.hugeK > 0.03);
    tailJoints.visible = tailBones.visible = active;
    sh.N.tail1.visible = !active;
    if (slamRing.visible) {
      const u = (slamRing.userData.t += dt) / 0.5;
      slamRing.scale.setScalar(0.5 + u * 7); slamRing.material.opacity = Math.max(0, 0.7 * (1 - u));
      if (u >= 1) slamRing.visible = false;
    }
    if (!active) return;
    sh.root.updateMatrixWorld(true);
    const root = tailRoot(new T.Vector3()), fx = Math.sin(sh.yaw), fz = Math.cos(sh.yaw), s = lerp(0.35, 2.3, TAIL.hugeK);
    const t = performance.now() / 1000, pts = [root.clone()];
    if (TAIL.state === 'idle') {   // the big curl, wagging
      const wag = Math.sin(t * 5) * 0.18;
      for (const [u, f] of CURL) {   // curled over to one side of the back, like a real Shiba's, so you can see past it
        const side = (0.2 + 0.35 * u) * s + wag * u * s;
        pts.push(new T.Vector3(root.x + fx * f * s + fz * side, root.y + u * s * 0.9, root.z + fz * f * s - fx * side));
      }
      TAIL.tip.copy(pts[pts.length - 1]);
    } else {
      const tip = TAIL.tip, d = root.distanceTo(tip), lift = Math.min(0.9, d * 0.12) + 0.2 * s;
      const m1 = new T.Vector3(root.x - fx * 0.12 * s, root.y + 0.3 * Math.max(1, s), root.z - fz * 0.12 * s);
      for (let i = 1; i < 6; i++) {
        const q = m1.clone().lerp(tip, i / 6);
        q.y += Math.sin(Math.PI * i / 6) * lift;
        if (TAIL.squeeze > 0) q.x += Math.sin(t * 40 + i) * 0.05 * TAIL.squeeze;
        pts.push(i === 1 ? m1 : q);
      }
      pts.push(tip.clone());
    }
    const curve = new T.CatmullRomCurve3(pts), jr = tailRadius() * 0.45, pr = jr * 0.72;
    const n = clamp(Math.round(curve.getLength() / lerp(0.09, 0.45, TAIL.hugeK)), 6, TAIL_MAX);   // joints along the tail
    let prev = null;
    for (let i = 0; i < n; i++) {
      const q = curve.getPointAt(i / (n - 1), new T.Vector3());
      tM.compose(q, tQ.identity(), tS.setScalar(jr * (i === n - 1 ? 1.3 : 1)));   // the tip joint is the one that grips
      tailJoints.setMatrixAt(i, tM);
      if (prev) {
        tailDir.copy(q).sub(prev);
        const len = tailDir.length();
        tQ.setFromUnitVectors(tailUp, tailDir.multiplyScalar(1 / Math.max(len, 1e-6)));
        tM.compose(tv.copy(prev).add(q).multiplyScalar(0.5), tQ, tS.set(pr, len, pr));
        tailBones.setMatrixAt(i - 1, tM);
      }
      prev = q;
    }
    tailJoints.count = n; tailBones.count = n - 1;
    tailJoints.instanceMatrix.needsUpdate = true; tailBones.instanceMatrix.needsUpdate = true;
  }
  // Bits of popped crates and beach balls, and bringing them back.
  const DEBRIS = [];
  function updateDebris(dt) {
    for (let i = DEBRIS.length - 1; i >= 0; i--) {
      const d = DEBRIS[i], m = d.mesh;
      d.t += dt;
      d.vel.y -= (d.flutter ? 6 : 18) * dt;
      if (d.flutter) { d.vel.x *= Math.exp(-1.5 * dt); d.vel.z *= Math.exp(-1.5 * dt); }
      m.position.addScaledVector(d.vel, dt);
      const g = groundBelow({ pos: m.position }, 0.05, 0.4);
      if (m.position.y < g + 0.02) { m.position.y = g + 0.02; d.vel.y *= -0.3; d.vel.x *= 0.6; d.vel.z *= 0.6; d.spin.multiplyScalar(0.5); }
      m.rotation.x += d.spin.x * dt; m.rotation.y += d.spin.y * dt; m.rotation.z += d.spin.z * dt;
      if (d.t > 3) m.scale.setScalar(Math.max(0.001, 1 - (d.t - 3) * 2));
      if (d.t > 3.5) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); DEBRIS.splice(i, 1); }
    }
    for (const p of PROPS) {
      if (!p.popped) continue;
      p.popped -= dt;
      if (p.popped <= 0) { p.popped = 0; p.carried = false; p.mesh.visible = true; resetProp(p); sfx('pop', 0.4); }
    }
  }

  /* ---------------------------------------------------------------- WEIGHT
     Bodies bump into each other by mass: the ocelot shoves the dog aside, you bounce off the spider, and anything
     heavy that hits you hard enough knocks you down. A seesaw tips by the weight standing on each end and flings
     whoever is on the high end when something heavy lands on the low one. A wrecking ball swings across the level. */
  function bodies() {
    const L = [];
    if (!riding && P.form === 'human' && !RD.on && !P.zip && !P.climb && !P.mantle) L.push({ b: P, R: TUNE.radius, h: bodyH(), m: 1, human: true });
    if (P.form !== 'human' && !MORPH.on) L.push({ b: P.formCr, R: P.formCr.cfg.radius, h: P.formCr.cfg.height, m: P.formCr.cfg.mass, cr: P.formCr });
    L.push({ b: M, R: MT.radius, h: MT.height, m: 8 });
    if (!DOG.aboard) L.push({ b: DOG, R: DG.radius, h: DG.height, m: 0.4 });
    for (const cr of CRITTERS) if (!cr.cfg.hero && !cr.off && !cr.held && cr.state !== 'wall') L.push({ b: cr, R: cr.cfg.radius, h: cr.cfg.height, m: cr.cfg.mass, cr });
    return L;
  }
  function collideBodies(dt) {
    P.bumpT = Math.max(0, (P.bumpT || 0) - dt);
    const L = bodies();
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const A = L[i], B = L[j], a = A.b, b = B.b;
      if (a.pos.y >= b.pos.y + B.h * 0.8 || b.pos.y >= a.pos.y + A.h * 0.8) continue;   // one is on top of the other
      const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), min = A.R + B.R;
      if (d >= min) continue;
      const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, pen = min - d, wa = B.m / (A.m + B.m), wb = 1 - wa;
      a.pos.x -= nx * pen * wa; a.pos.z -= nz * pen * wa;
      b.pos.x += nx * pen * wb; b.pos.z += nz * pen * wb;
      const vn = (b.vel.x - a.vel.x) * nx + (b.vel.z - a.vel.z) * nz;
      if (vn >= 0) continue;
      const imp = -1.25 * vn / (1 / A.m + 1 / B.m);   // slightly bouncy
      a.vel.x -= nx * imp / A.m; a.vel.z -= nz * imp / A.m;
      b.vel.x += nx * imp / B.m; b.vel.z += nz * imp / B.m;
      bumped(A, B, -vn, -nx, -nz); bumped(B, A, -vn, nx, nz);
      if (-vn > 2.5) sfx('thunk', clamp(-vn / 10, 0.2, 0.9));
    }
    if (P.form !== 'human' && !MORPH.on) P.pos.copy(P.formCr.pos);
  }
  function bumped(Q, O, sp, nx, nz) {   // nx, nz: the way Q is shoved
    if (Q.human && P.bumpT <= 0 && O.m >= 2 && sp > 3.5) { P.bumpT = 1.2; knock(nx, nz, sp > 6.5 && O.m >= 3); }
    else if (Q.human && O.m < 2 && sp > 1.5) stumble('shove', nx, nz, 1.2);   // the dog barging past
    else if (Q.cr && sp > 4 && O.m > Q.m * 2) { Q.b.vel.y = Math.max(Q.b.vel.y, 2 + sp * 0.25); Q.b.grounded = false; }   // little ones get bowled into the air
  }

  // The seesaw: a plank on a pivot. Its solid is a tilted ramp (see topAt).
  const SEESAW = { px: 16, py: 1.0, pz: 19, half: 3.2, th: 0.22, w: 1.6, ang: -0.28, angV: 0, max: 0.28, I: 30, on: new Map(), vy: new Map() };
  if (MOD.physicsToys) {
    const S = SEESAW;
    box(S.px, 0, S.pz, 0.45, S.py - S.th / 2 - 0.01, 1.1, DARK);   // the pivot block
    S.mesh = addMesh(new T.BoxGeometry(S.half * 2, S.th, S.w), WARM);
    S.mesh.position.set(S.px, S.py, S.pz);
    S.solid = { x0: 0, x1: 0, z0: S.pz - S.w / 2, z1: S.pz + S.w / 2, y0: 0, y1: 0, ramp: { axis: 'x', sign: 1 }, tilt: S, climb: false };
    solids.push(S.solid);
  }
  function syncSeesaw() {
    const S = SEESAW, c = Math.cos(S.ang), sn = Math.abs(Math.sin(S.ang));
    S.solid.x0 = S.px - S.half * c; S.solid.x1 = S.px + S.half * c;
    S.solid.y0 = S.py - S.th / 2 - S.half * sn; S.solid.y1 = S.py + S.th / 2 / c + S.half * sn;
    S.mesh.rotation.z = S.ang;
  }
  if (MOD.physicsToys) syncSeesaw();
  function seesawRiders() {
    const L = bodies().filter((q) => q.b.grounded).map((q) => ({ b: q.b, m: q.m, human: q.human }));
    for (const p of PROPS) if (!p.carried && p.grounded) L.push({ b: p, m: p.k.mass });
    const s = SEESAW.solid;
    return L.filter((q) => q.b.pos.x > s.x0 && q.b.pos.x < s.x1 && q.b.pos.z > s.z0 && q.b.pos.z < s.z1 && Math.abs(q.b.pos.y - topAt(s, q.b.pos.x, q.b.pos.z)) < 0.15);
  }
  function updateSeesaw(dt) {
    const S = SEESAW, riders = seesawRiders();
    let I = S.I, torque = 0;
    const now = new Map();
    for (const q of riders) {
      const r = q.b.pos.x - S.px;
      I += q.m * r * r; torque += q.m * r;
      now.set(q.b, true);
      const vy = S.vy.get(q.b) || 0;   // just landed: its fall kicks the plank
      if (!S.on.has(q.b) && vy < -1.5) S.kick = (S.kick || 0) + q.m * vy * r * 1.3;
    }
    S.angV += -9.8 * torque * Math.cos(S.ang) / I * dt + (S.kick || 0) / I;
    S.kick = 0;
    S.angV *= Math.exp(-0.6 * dt);
    S.ang += S.angV * dt;
    if (Math.abs(S.ang) >= S.max) {   // hits the stop: whoever is on the rising end keeps going up
      const sign = Math.sign(S.ang);
      S.ang = sign * S.max;
      if (S.angV * sign > 0) {
        const w = Math.abs(S.angV);
        if (w > 0.5) {
          for (const q of riders) {
            const r = q.b.pos.x - S.px;
            if (r * sign <= 0.3) continue;
            q.b.vel.y = w * Math.abs(r) * 1.6 + 1.5; q.b.vel.x += sign * w * 0.6; q.b.grounded = false;
            if (q.human) { P.coyote = 0; P.jumpKind = 'high'; }
          }
          sfx('thunk', clamp(w / 3, 0.3, 1)); sfx('boing');
        } else if (w > 0.15) sfx('thunk', 0.4);
        S.angV *= -0.15;
      }
    } else if (Math.abs(S.angV) > 0.4 && Math.random() < dt * 3) sfx('creak', 0.4);
    syncSeesaw();
    for (const q of riders) if (q.b.grounded) q.b.pos.y = topAt(S.solid, q.b.pos.x, q.b.pos.z);   // riders move with the plank
    S.on = now;
    S.vy = new Map(bodies().map((q) => [q.b, q.b.vel.y]).concat(PROPS.map((p) => [p, p.vel.y])));
  }

  // The wrecking ball: a pendulum that never stops. It ragdolls the skeleton and sends everything else flying.
  const WRECK = { ax: 0, ay: 9.6, az: -18.5, L: 8.4, r: 0.8, th: 0.95, w: 0, pos: new T.Vector3(), vel: new T.Vector3(), cool: new Map() };
  if (MOD.physicsToys) {
    const W = WRECK;
    for (const x of [-8.3, 8.3]) box(x, 0, W.az, 0.5, W.ay, 0.5, DARK);   // posts
    box(W.ax, W.ay, W.az, 17.1, 0.45, 0.5, DARK);   // the beam (hook it with the tail)
    W.ball = new T.Mesh(new T.SphereGeometry(W.r, 28, 18), new T.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.3, metalness: 0.6 }));
    W.ball.castShadow = true; scene.add(W.ball);
    W.chain = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1, 6), new T.MeshStandardMaterial({ color: 0x55606b, roughness: 0.4, metalness: 0.5 }));
    W.chain.castShadow = true; scene.add(W.chain);
  }
  if (!MOD.physicsToys) WRECK.pos.set(0, PARKED, 0);
  function updateWreck(dt) {
    const W = WRECK, g = 9.8;
    for (let i = 0; i < 4; i++) { W.w += -(g / W.L) * Math.sin(W.th) * dt / 4; W.th += W.w * dt / 4; }
    // Keep it swinging at the same height forever (a little motor at the top).
    const E = 0.5 * W.L * W.L * W.w * W.w + g * W.L * (1 - Math.cos(W.th)), E0 = g * W.L * (1 - Math.cos(0.95));
    if (Math.abs(W.w) > 0.2) W.w *= 1 + clamp((E0 - E) / E0, -0.05, 0.05) * 0.5;
    W.pos.set(W.ax + Math.sin(W.th) * W.L, W.ay - Math.cos(W.th) * W.L, W.az);
    W.vel.set(Math.cos(W.th) * W.L * W.w, Math.sin(W.th) * W.L * W.w, 0);
    W.ball.position.copy(W.pos);
    W.chain.position.set((W.ax + W.pos.x) / 2, (W.ay + W.pos.y) / 2, W.az);
    W.chain.scale.y = W.L - W.r * 0.8; W.chain.rotation.z = W.th;
    if (Math.abs(W.th) < 0.05 && Math.random() < 0.5) sfx('whoosh', 0.3);
    for (const [k, t] of W.cool) { if (t - dt <= 0) W.cool.delete(k); else W.cool.set(k, t - dt); }
    const L = bodies();
    for (const p of PROPS) if (!p.carried) L.push({ b: p, R: p.r || Math.max(p.hx, p.hz), h: (p.hy || p.r) * 2, m: p.k.mass, prop: true });
    for (const q of L) {
      const b = q.b, cy = clamp(W.pos.y, b.pos.y + q.R * 0.5, b.pos.y + q.h - q.R * 0.5);
      const dx = b.pos.x - W.pos.x, dy = cy - W.pos.y, dz = b.pos.z - W.pos.z, d = Math.hypot(dx, dy, dz);
      if (d >= W.r + q.R) continue;
      const hd = Math.hypot(dx, dz) || 1, nx = dx / hd, nz = dz / hd;
      b.pos.x = W.pos.x + nx * Math.max(hd, W.r + q.R + 0.02); b.pos.z = W.pos.z + nz * Math.max(hd, W.r + q.R + 0.02);
      if (W.cool.has(b)) continue;
      W.cool.set(b, 0.8);
      const k = 1 / Math.sqrt(Math.max(0.5, q.m / 2)), sp = Math.abs(W.vel.x);
      const vx = (W.vel.x * 1.3 + nx * 3) * k, vy = (3 + sp * 0.6) * k, vz = (nz * 4 + Math.sign(dz || 1) * sp * 0.25) * k;
      sfx('clang', clamp(sp / 8, 0.3, 1));
      if (q.human) { if (hitRagdoll(vx, vy, vz, 5) === 'ragdoll') say('Whoa!', nodes.head); cam.shake = 0.5; continue; }
      b.vel.set(vx, vy, vz);
      if ('grounded' in b) b.grounded = false;
      if (q.cr && q.cr.state === 'fly') q.cr.state = 'land';
      if (q.cr === P.formCr) cam.shake = 0.4;
    }
  }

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

  /* ---------------------------------------------------------------- DRUID POWERS
     Command (G / tap LB / the Command button) is context-sensitive, with her calling gesture every time:
       aiming at something within 14 m -> Root snare: roots burst out of the ground and wrap it, holding a creature,
         a pedestrian, a car or a crate where it is for 4 s (3 s to recharge);
       crouching -> Root launch: a thick root punches up under her and throws her about 5 m up (4 s to recharge);
       otherwise -> call the ocelot, as before.
     Roots are drawn like everything else: chains of joints and bones, no glow. */
  const POWER = { snareCD: 0, launchCD: 0, roots: [] };
  const SNARE_CD = 3, LAUNCH_CD = 4, SNARE_TIME = 4, ROOT_MAX = 420;
  const rootJoints = new T.InstancedMesh(new T.SphereGeometry(1, 10, 7), new T.MeshStandardMaterial({ color: 0x9a7a4e, roughness: 0.6 }), ROOT_MAX);
  const rootBones = new T.InstancedMesh(new T.CylinderGeometry(0.55, 1, 1, 6), new T.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.6 }), ROOT_MAX);
  for (const m of [rootJoints, rootBones]) { m.castShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); }
  // Something to snare: what it is, where its middle is, how wide and tall.
  function snareTargets() {
    const L = [];
    for (const cr of CRITTERS) if (!cr.off && !cr.cfg.hero && !cr.held && ctrl !== cr.id) L.push({ kind: 'critter', o: cr, pos: cr.pos, r: cr.cfg.radius, h: cr.cfg.height });
    for (const p of PEDS) if (!p.off && p.state !== 'down' && p.state !== 'snared' && p.state !== 'carried') L.push({ kind: 'ped', o: p, pos: p.pos, r: 0.25, h: 1.7 * p.scale });
    for (const c of CARS) if (c.grow >= 1 && !c.off) L.push({ kind: 'car', o: c, pos: c.g.position, r: c.kind === 'bus' ? 1.6 : 1.2, h: c.H });
    for (const p of PROPS) if (!p.carried && !p.popped) L.push({ kind: 'prop', o: p, pos: p.pos, r: p.r || Math.max(p.hx, p.hz), h: (p.hy || p.r) * 2 });
    for (const d of DRONES) if (d.alive && !d.held) L.push({ kind: 'drone', o: d, pos: d.pos, r: 0.35, h: 0.2 });
    return L;
  }
  function snareAim() {
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    let best = null, bestS = Infinity;
    for (const t of snareTargets()) {
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d > 14 || d < 0.4 || Math.abs(t.pos.y - P.pos.y) > 4 || t.o.snare > 0) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < 0.55 && d > 3) continue;
      const s = d * (2.2 - cos);
      if (s < bestS) { bestS = s; best = t; }
    }
    return best;
  }
  function druidCommand() {
    if (!MOD.powers) return callMount();
    if (P.act && P.act.type === 'netted') {   // a power tears the net, unless jammed
      if (isJammed()) return jammedNote();
      P.act = null; powerUsed(); sfx('crack', 1); sfx('snap', 1); toast('Roots tear the net!');
      POWER.roots.push({ type: 'column', t: 0, life: 0.8, base: P.pos.clone(), seg: 6 });
      return;
    }
    if (isJammed() && !riding && P.form === 'human') return jammedNote();
    if (riding || P.form !== 'human' || RD.on) return callMount();
    const gesture = () => { if (P.grounded && !P.carry && !P.swim && (!P.act || P.act.type === 'emote')) P.act = { type: 'emote', name: 'command', t: 0 }; };
    if (!P.grounded && !P.swim && !P.climb && !P.zip && !P.tailHang && !P.mantle && can('power', 'vine')) {   // in the air: the vine
      if (POWER.vineCD > 0 || VINE.state !== 'idle') { toast('Vine: ' + POWER.vineCD.toFixed(1) + ' s'); return; }
      return vineCast();
    }
    if (input.sprint && P.grounded && !P.swim && can('power', 'wall')) {   // sprinting: a root wall across her path
      if (POWER.wallCD > 0) { toast('Root wall: ' + POWER.wallCD.toFixed(1) + ' s'); return; }
      gesture();
      return rootWall();
    }
    if ((P.crouch || input.down) && P.grounded && !P.swim && can('power', 'launch')) {
      if (POWER.launchCD > 0) { toast('Root launch: ' + POWER.launchCD.toFixed(1) + ' s'); return; }
      return rootLaunch();
    }
    const tgt = can('power', 'snare') ? snareAim() : null;
    if (tgt) {
      if (POWER.snareCD > 0) { toast('Root snare: ' + POWER.snareCD.toFixed(1) + ' s'); return; }
      gesture();
      return rootSnare(tgt);
    }
    callMount();
  }
  function rootSnare(t) {
    powerUsed();
    if (t.kind === 'drone') droneBreak(t.o);
    POWER.snareCD = SNARE_CD;
    t.o.snare = SNARE_TIME;
    if (t.kind === 'ped') { t.o.state = 'snared'; t.o.t = 0; t.o.cross = null; t.o.vel.set(0, 0, 0); }
    if (t.kind === 'critter') { t.o.vel.set(0, 0, 0); t.o.act = null; if (t.o.state === 'wall' || t.o.state === 'fly') { t.o.state = 'land'; t.o.wall = null; } }
    if (t.kind === 'car') { t.o.v = 0; honk(t.o); }
    if (t.kind === 'prop') t.o.vel.set(0, 0, 0);
    const n = t.kind === 'car' ? 7 : t.kind === 'prop' ? 4 : 5, a0 = Math.random() * Math.PI * 2;
    for (let i = 0; i < n; i++) POWER.roots.push({ type: 'snare', t: 0, life: SNARE_TIME, target: t, a: a0 + i * Math.PI * 2 / n, spin: i % 2 ? 1 : -1, seg: 7 });
    P.yaw = Math.atan2(t.pos.x - P.pos.x, t.pos.z - P.pos.z);
    sfx('crack', 1); sfx('creak', 1); sfx('thunk', 0.6); cam.shake = Math.max(cam.shake, 0.1);
  }
  function rootLaunch() {
    powerUsed();
    POWER.launchCD = LAUNCH_CD;
    const base = new T.Vector3(P.pos.x, P.pos.y, P.pos.z);
    POWER.roots.push({ type: 'column', t: 0, life: 1.6, base, seg: 6 });
    P.crouch = P.wantCrouch = false;
    P.vel.y = 13.5; P.vel.x += Math.sin(P.yaw) * 2; P.vel.z += Math.cos(P.yaw) * 2;
    P.grounded = false; P.coyote = 0; P.jumpBuffer = 0; P.airJumps = 1; P.jumpKind = 'high'; P.act = null;
    sfx('crack', 1); sfx('thunk', 1); sfx('jump', 1.2); cam.shake = Math.max(cam.shake, 0.3);
  }
  // Each root as a list of joint positions (and sizes) this frame.
  const rP = new T.Vector3();
  function rootPoints(r) {
    const g = smooth(clamp(r.t / 0.35, 0, 1)) * (1 - smooth(clamp((r.t - r.life + 0.5) / 0.5, 0, 1)));   // burst out, sink back at the end
    const out = [];
    if (r.type === 'line') {   // a strand shot from one point to another
      const n = 8;
      for (let i = 0; i < n; i++) out.push([new T.Vector3(r.a.x, r.a.y + 0.5, r.a.z).lerp(new T.Vector3(r.b.x, r.b.y + 0.5, r.b.z), (i / (n - 1)) * g), 0.015]);
      return out;
    }
    if (r.type === 'column') {   // one thick root straight up, twisting a little
      const h = 2.6 * g;
      for (let i = 0; i < r.seg; i++) {
        const f = i / (r.seg - 1);
        out.push([new T.Vector3(r.base.x + 0.12 * Math.sin(f * 4 + r.t * 3), r.base.y + h * f, r.base.z + 0.12 * Math.cos(f * 4)), lerp(0.16, 0.07, f)]);
      }
      return out;
    }
    const t = r.target, c = t.pos, h = t.h * 0.95, R0 = t.r + 0.9;
    const cy = t.kind === 'car' ? c.y : c.y;   // cars and props are measured from their base too
    for (let i = 0; i < r.seg; i++) {
      const f = i / (r.seg - 1), reach = f * g;   // grows from the ground up round the target
      const ang = r.a + r.spin * (reach * 3.2 + 0.08 * Math.sin(r.t * 9 + i));   // spiralling round it, twitching as it holds
      const rad = lerp(R0, t.r + 0.06, Math.min(1, reach * 1.4));
      out.push([new T.Vector3(c.x + Math.cos(ang) * rad, cy + h * reach, c.z + Math.sin(ang) * rad), lerp(0.07, 0.03, f)]);
    }
    return out;
  }
  const rM = new T.Matrix4(), rQ = new T.Quaternion(), rS = new T.Vector3(), rD = new T.Vector3(), rUp = new T.Vector3(0, 1, 0), rMid = new T.Vector3();
  function updatePowers(dt) {
    POWER.snareCD = Math.max(0, POWER.snareCD - dt); POWER.launchCD = Math.max(0, POWER.launchCD - dt);
    let nj = 0, nb = 0;
    const chains = [];
    for (let i = POWER.roots.length - 1; i >= 0; i--) {
      const r = POWER.roots[i];
      r.t += dt;
      if (r.t >= r.life) { POWER.roots.splice(i, 1); continue; }
      chains.push({ pts: rootPoints(r), silk: !!r.silk });
    }
    for (const pts of updateWallsAndVine(dt)) chains.push({ pts, silk: false });
    for (const pts of formCmdChains()) chains.push({ pts, silk: true });
    for (const pts of netChains()) chains.push({ pts, silk: true });
    if (MOD.items) for (const pts of itemChains()) chains.push({ pts, silk: true });
    for (const pts of crewChains()) chains.push({ pts, silk: true });   // taser wires   // the rope, taser wires, sparks
    let sj = 0, sb = 0;
    for (const { pts, silk } of chains) {   // roots in wood and bone, silk in white
      const JM = silk ? silkJoints : rootJoints, BM = silk ? silkBones : rootBones, max = silk ? 240 : ROOT_MAX;
      pts.forEach(([p, rad], k) => {
        const ji = silk ? sj : nj;
        if (ji < max) { JM.setMatrixAt(ji, rM.compose(p, rQ.identity(), rS.setScalar(rad))); if (silk) sj++; else nj++; }
        const bi = silk ? sb : nb;
        if (k && bi < max) {
          const q = pts[k - 1][0];
          rD.subVectors(p, q);
          const len = rD.length();
          rQ.setFromUnitVectors(rUp, len > 1e-6 ? rD.multiplyScalar(1 / len) : rUp);
          BM.setMatrixAt(bi, rM.compose(rMid.addVectors(p, q).multiplyScalar(0.5), rQ, rS.set(rad * 0.75, Math.max(len, 1e-4), rad * 0.75)));
          if (silk) sb++; else nb++;
        }
      });
    }
    rootJoints.count = nj; rootBones.count = nb; silkJoints.count = sj; silkBones.count = sb;
    for (const m of [rootJoints, rootBones, silkJoints, silkBones]) m.instanceMatrix.needsUpdate = true;
    // Whatever is snared stays put.
    for (const p of PROPS) if (p.snare > 0) { p.snare -= dt; p.vel.set(0, 0, 0); }
  }

  // Vine (Command in the air): from her right hand. Something to grab in front: yank it to her. Otherwise hook a wall
  // or ledge ahead and pull her to it. Root wall (Command while sprinting): a climbable thicket across her path.
  const VINE = { state: 'idle', tip: new T.Vector3(), from: new T.Vector3(), goal: new T.Vector3(), target: null, t: 0 };
  const VINE_CD = 1.5, WALL_CD = 6, WALL_LIFE = 7;
  POWER.vineCD = 0; POWER.wallCD = 0; POWER.walls = [];
  const handPos = (out) => out.setFromMatrixPosition(nodes.handR.matrixWorld);
  function vineHookPoint() {   // a fan of rays forward and up from her hand; the hit nearest a good grapple angle wins
    const from = handPos(new T.Vector3());
    let best = null, bestS = Infinity;
    for (const dy0 of [0, 0.15, -0.15, 0.3, -0.3]) {
      const yaw = cam.yaw + dy0, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      for (let el = 0; el < 1.25; el += 0.05) {
        const sc = Math.abs(el - 0.45) + Math.abs(dy0) * 2;
        if (sc >= bestS) continue;
        const c = Math.cos(el), dx = fx * c, dy = Math.sin(el), dz = fz * c;
        for (let d = 0.8; d < 15; d += 0.2) {
          const x = from.x + dx * d, y = from.y + dy * d, z = from.z + dz * d;
          if (insideSolid(x, y, z)) { bestS = sc; best = new T.Vector3(x - dx * 0.15, y - dy * 0.15, z - dz * 0.15); break; }
        }
      }
    }
    return best;
  }
  function vineCast() {
    powerUsed();
    POWER.vineCD = VINE_CD;
    handPos(VINE.tip); VINE.t = 0;
    VINE.target = snareAim();
    if (VINE.target && VINE.target.kind === 'car') VINE.target = null;   // too heavy to yank: grapple instead
    if (!VINE.target) {
      const hook = vineHookPoint();
      if (!hook) { const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw); VINE.goal.set(P.pos.x + fx * 10, P.pos.y + 4, P.pos.z + fz * 10); VINE.miss = true; }
      else { VINE.goal.copy(hook); VINE.miss = false; }
    }
    VINE.state = 'shoot';
    P.yaw = Math.atan2(-Math.sin(cam.yaw), -Math.cos(cam.yaw));
    sfx('stretch', 1); sfx('whoosh', 0.6);
  }
  function updateVine(dt) {   // before her movement, so a pull carries her
    if (VINE.state === 'idle') return;
    VINE.t += dt;
    const hand = handPos(new T.Vector3());
    const move = (goal, sp) => { const d = VINE.tip.distanceTo(goal); if (d <= sp * dt) { VINE.tip.copy(goal); return true; } VINE.tip.lerp(goal, sp * dt / d); return false; };
    if (RD.on || P.form !== 'human' || P.swim) { VINE.state = 'back'; }
    if (VINE.state === 'shoot') {
      const t = VINE.target, goal = t ? new T.Vector3(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z) : VINE.goal;
      if (!move(goal, 45)) return;
      if (t) {   // yank it to her
        const o = t.o, dx = P.pos.x - t.pos.x, dz = P.pos.z - t.pos.z, d = Math.hypot(dx, dz) || 1;
        const m = t.kind === 'prop' ? o.k.mass : t.kind === 'critter' ? o.cfg.mass : 1, k = Math.min(1.4, 2.2 / Math.sqrt(m));
        const vx = dx / d * 11 * k, vz = dz / d * 11 * k, vy = 4.5 * k;
        if (t.kind === 'drone') { droneBreak(o); o.vel.set(vx * 0.6, 2, vz * 0.6); }
        else if (t.kind === 'ped') knockPed(o, vx, vy, vz);
        else { o.vel.set(vx, vy, vz); if ('grounded' in o) o.grounded = false; if (o.snare) o.snare = 0; if (o.state === 'wall' || o.state === 'fly') { o.state = 'land'; o.wall = null; } }
        sfx('snap', 1); sfx('grab');
        VINE.state = 'back';
      } else if (VINE.miss) { VINE.state = 'back'; sfx('snap', 0.5); }
      else { VINE.state = 'pull'; VINE.t = 0; sfx('thunk', 0.6); sfx('snap', 0.5); }
    } else if (VINE.state === 'pull') {   // reel her in toward the hook
      const to = new T.Vector3().subVectors(VINE.goal, P.pos).add(new T.Vector3(0, -1.2, 0)), d = to.length();
      if (d < 1.1 || VINE.t > 1.6 || P.grounded && VINE.t > 0.3) {
        VINE.state = 'back'; P.vel.multiplyScalar(0.35); P.vel.y = Math.max(P.vel.y, 3.5);   // pop up at the end so she can grab the ledge
      } else { P.vel.copy(to.multiplyScalar(16 / d)); P.grounded = false; P.act = null; P.glide = false; }
    } else if (VINE.state === 'back') {
      if (move(hand, 40)) VINE.state = 'idle';
    }
    VINE.from.copy(hand);
  }
  function vinePoints() {   // the vine as a chain of joints from her hand to the tip, sagging a little
    if (VINE.state === 'idle') return null;
    const a = VINE.state === 'pull' ? handPos(new T.Vector3()) : VINE.from, b = VINE.state === 'pull' ? VINE.goal : VINE.tip;
    const n = 10, d = a.distanceTo(b), out = [];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), p = new T.Vector3().lerpVectors(a, b, f);
      p.y -= Math.sin(f * Math.PI) * Math.min(0.6, d * 0.05) * (VINE.state === 'pull' ? 0.3 : 1);
      out.push([p, lerp(0.03, 0.02, f)]);
    }
    return out;
  }
  // Root wall: across her path, about 3 m ahead. Its collider is a box lined up with the nearest axis.
  function rootWall() {
    powerUsed();
    POWER.wallCD = WALL_CD;
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), alongX = Math.abs(fz) >= Math.abs(fx);   // facing mostly along z: the wall runs along x
    const cx = P.pos.x + fx * 3, cz = P.pos.z + fz * 3, y = groundBelow({ pos: new T.Vector3(cx, P.pos.y + 1, cz) }, 0.3, 1.5);
    const W = 4.6, D = 0.7, H = 2.5;
    const solid = { x0: cx - (alongX ? W / 2 : D / 2), x1: cx + (alongX ? W / 2 : D / 2), z0: cz - (alongX ? D / 2 : W / 2), z1: cz + (alongX ? D / 2 : W / 2),
                    y0: y, y1: y, ramp: null, climb: true, rootWall: true, surface: 'wood' };
    solids.push(solid);
    POWER.walls.push({ t: 0, life: WALL_LIFE, cx, cz, y, W, H, alongX, solid, seed: Math.random() * 10 });
    if (P.act && P.act.type !== 'emote') P.act = null;
    P.vel.multiplyScalar(0.5);
    sfx('crack', 1); sfx('creak', 1); sfx('thunk', 1); cam.shake = Math.max(cam.shake, 0.25);
  }
  function wallChains(w) {   // a thicket: crossing roots rising out of the ground
    const g = smooth(clamp(w.t / 0.4, 0, 1)) * (1 - smooth(clamp((w.t - w.life + 0.6) / 0.6, 0, 1))), H = w.H * g, out = [];
    w.solid.y1 = w.y + H;   // the collider grows and sinks with it
    const n = 7;
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1) - 0.5) * w.W, lean = (i % 2 ? 1 : -1) * 0.9, chain = [];
      for (let k = 0; k < 6; k++) {
        const f = k / 5, along = u + lean * f + 0.15 * Math.sin(w.seed + i * 2.1 + f * 5), side = 0.18 * Math.sin(w.seed + i + f * 7);
        const x = w.alongX ? w.cx + along : w.cx + side, z = w.alongX ? w.cz + side : w.cz + along;
        chain.push([new T.Vector3(x, w.y + H * f, z), lerp(0.11, 0.045, f)]);
      }
      out.push(chain);
    }
    return out;
  }
  function updateWallsAndVine(dt) {
    POWER.vineCD = Math.max(0, POWER.vineCD - dt); POWER.wallCD = Math.max(0, POWER.wallCD - dt);
    const chains = [];
    for (let i = POWER.walls.length - 1; i >= 0; i--) {
      const w = POWER.walls[i];
      w.t += dt;
      if (w.t >= w.life) { solids.splice(solids.indexOf(w.solid), 1); POWER.walls.splice(i, 1); continue; }
      chains.push(...wallChains(w));
    }
    const v = vinePoints();
    if (v) chains.push(v);
    return chains;
  }
  // Cars stop for a root wall across their lane.
  function wallAhead(car, front, dir) {
    let best = Infinity;
    const ln = car.lane;
    for (const w of POWER.walls) {
      const s = w.solid;
      if (s.y1 - s.y0 < 0.3) continue;
      const lo = ln.axis === 'z' ? s.x0 : s.z0, hi = ln.axis === 'z' ? s.x1 : s.z1;
      if (ln.c < lo - car.W / 2 || ln.c > hi + car.W / 2) continue;
      const near = ln.axis === 'z' ? (dir > 0 ? s.z0 : s.z1) : (dir > 0 ? s.x0 : s.x1);
      const d = (near - front) * dir;
      if (d > -1 && d < best) best = d;
    }
    return best;
  }

  /* Command in beast form (G / tap LB / Command): each form uses its own body.
       Shiba:  the stretchy tail, the same as T.
       Spider: web. Something in front gets wrapped in a silk cocoon and held for 5 s; with nothing to wrap, a silk line
               zips it to the wall or ledge ahead.
       Eagle:  dive and grab. It swoops on a person, a creature (up to snake size) or a crate or ball below and ahead,
               and carries it in its talons. Command again drops it.
       Ocelot: pounce. A huge leap onto whatever it faces (or 9 m ahead) that bowls over everything where it lands.
       Rat:    squeeze. For 3 s it flattens, runs faster and slips through fences, rails, posts and other thin gaps.
       Snake:  constrict. It lunges at something within reach and coils round it, holding it for 4 s. */
  const FORMCMD = { cd: 0, zip: null, dive: null, carry: null, pounce: null, coil: null };
  const FORM_CMD_NAME = { shiba: 'Tail', spider: 'Web', eagle: 'Dive and grab', ocelot: 'Pounce', rat: 'Squeeze', snake: 'Constrict' };
  const silkJoints = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.5 }), 240);
  const silkBones = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 5), new T.MeshStandardMaterial({ color: 0xf8f7f2, roughness: 0.5 }), 240);
  for (const m of [silkJoints, silkBones]) { m.castShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); }
  // What every hold does to its target, whether roots, silk or coils.
  function holdFor(t, secs) {
    if (t.kind === 'drone') { droneBreak(t.o); return; }
    t.o.snare = secs;
    if (t.kind === 'ped') { t.o.state = 'snared'; t.o.t = 0; t.o.cross = null; t.o.vel.set(0, 0, 0); }
    if (t.kind === 'critter') { t.o.vel.set(0, 0, 0); t.o.act = null; if (t.o.state === 'wall' || t.o.state === 'fly') { t.o.state = 'land'; t.o.wall = null; } }
    if (t.kind === 'car') { t.o.v = 0; honk(t.o); }
    if (t.kind === 'prop') t.o.vel.set(0, 0, 0);
  }
  function hookFrom(from, range, yaw0) {   // the nearest wall or ledge ahead and up from a point
    let best = null, bestS = Infinity;
    for (const dy0 of [0, 0.15, -0.15, 0.3, -0.3]) {
      const yaw = yaw0 + dy0, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      for (let el = 0; el < 1.25; el += 0.05) {
        const sc = Math.abs(el - 0.45) + Math.abs(dy0) * 2;
        if (sc >= bestS) continue;
        const c = Math.cos(el), dx = fx * c, dy = Math.sin(el), dz = fz * c;
        for (let d = 0.8; d < range; d += 0.2) {
          const x = from.x + dx * d, y = from.y + dy * d, z = from.z + dz * d;
          if (insideSolid(x, y, z)) { bestS = sc; best = new T.Vector3(x - dx * 0.15, y - dy * 0.15, z - dz * 0.15); break; }
        }
      }
    }
    return best;
  }
  function formAim(cr, range, filter) {
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    let best = null, bestS = Infinity;
    for (const t of snareTargets()) {
      if (filter && !filter(t)) continue;
      const dx = t.pos.x - cr.pos.x, dz = t.pos.z - cr.pos.z, d = Math.hypot(dx, dz);
      if (d > range || d < 0.3 || Math.abs(t.pos.y - cr.pos.y) > range * 0.8) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < 0.5 && d > 2.5) continue;
      const s = d * (2.2 - cos);
      if (s < bestS) { bestS = s; best = t; }
    }
    return best;
  }
  function formCmdReset() {
    const cr = P.formCr;
    if (FORMCMD.carry) dropCarry(new T.Vector3());
    FORMCMD.zip = FORMCMD.dive = FORMCMD.pounce = FORMCMD.coil = null;
    for (const f of Object.values(FORMS)) { f.override = false; f.squeeze = 0; f.body.scale.set(1, 1, 1); }
    if (cr) cr.swinging = false;
  }
  function formCommand(cr) {
    const id = cr.c.id;
    if (!MOD.powers && id !== 'shiba') return;
    if (id !== 'shiba' && !can('power', 'beast')) { toast(FORM_CMD_NAME[id] + ': not unlocked'); return; }
    if (isJammed()) return jammedNote();
    powerUsed();
    if (id === 'shiba') { input.throwBall = true; return; }   // the tail
    if (id === 'eagle' && FORMCMD.carry) { dropCarry(cr.vel); FORMCMD.cd = 0.8; sfx('screech'); return; }
    if (FORMCMD.cd > 0 || FORMCMD.zip || FORMCMD.dive || FORMCMD.pounce || FORMCMD.coil) { toast(FORM_CMD_NAME[id] + ': ' + FORMCMD.cd.toFixed(1) + ' s'); return; }
    if (id === 'spider') {
      const t = formAim(cr, 14);
      if (t) {   // wrap it in silk
        holdFor(t, 5); FORMCMD.cd = 3;
        const n = t.kind === 'car' ? 7 : 5, a0 = Math.random() * 6;
        for (let i = 0; i < n; i++) POWER.roots.push({ type: 'snare', silk: true, t: 0, life: 5, target: t, a: a0 + i * Math.PI * 2 / n, spin: i % 2 ? 1 : -1, seg: 8 });
        POWER.roots.push({ type: 'line', silk: true, t: 0, life: 0.5, a: cr.pos, b: t.pos });
        sfx('hiss'); sfx('snap', 0.6);
        return;
      }
      const hook = hookFrom(new T.Vector3(cr.pos.x, cr.pos.y + 0.6, cr.pos.z), 16, cam.yaw);
      if (!hook) { toast('Nothing to web'); return; }
      FORMCMD.zip = { anchor: hook, t: 0 }; FORMCMD.cd = 1.5;
      if (cr.state === 'wall') { cr.state = 'land'; cr.wall = null; }
      sfx('snap', 0.8); sfx('whoosh', 0.5);
      return;
    }
    if (id === 'eagle') {
      const t = formAim(cr, 22, (q) => q.kind === 'ped' || q.kind === 'drone' || (q.kind === 'prop' && q.o.k.mass <= 3) || (q.kind === 'critter' && q.o.cfg.mass <= 1.5));
      if (!t) { toast('Nothing to grab'); return; }
      if (cr.state !== 'fly') { cr.state = 'fly'; cr.vel.y = 4; cr.grounded = false; }
      FORMCMD.dive = { t, time: 0 }; FORMCMD.cd = 1;
      sfx('screech');
      return;
    }
    if (id === 'ocelot') {
      if (!cr.grounded) { toast('Pounce from the ground'); return; }
      const t = formAim(cr, 12);
      const tx = t ? t.pos.x : cr.pos.x + Math.sin(cr.yaw) * 9, tz = t ? t.pos.z : cr.pos.z + Math.cos(cr.yaw) * 9;
      const dx = tx - cr.pos.x, dz = tz - cr.pos.z, Tf = 0.8;
      cr.vel.set(dx / Tf, 18 * Tf / 2 + 0.5, dz / Tf);
      cr.yaw = Math.atan2(dx, dz); cr.grounded = false; cr.state = 'land'; cr.override = true;
      FORMCMD.pounce = { time: 0 }; FORMCMD.cd = 2.5;
      sfx('roar'); sfx('jump', 1.4);
      return;
    }
    if (id === 'rat') { cr.squeeze = 3; FORMCMD.cd = 5; sfx('squeak'); toast('Squeeze: through fences and gaps'); return; }
    if (id === 'snake') {
      const t = formAim(cr, 6, (q) => q.kind !== 'car');
      if (!t) { toast('Nothing in reach'); return; }
      holdFor(t, 4);
      FORMCMD.coil = { t, time: 0 }; FORMCMD.cd = 5;
      cr.act = { name: 'coil', t: 0, dur: 4, lock: true };
      sfx('hiss');
    }
  }
  // Before the body moves: steering taken over by a zip, a dive or a pounce.
  function formCmdBefore(cr, it, dt) {
    if (cr.squeeze > 0) { cr.squeeze -= dt; cr.body.scale.set(1.15, 0.6, 1.1); if (cr.squeeze <= 0) cr.body.scale.set(1, 1, 1); }
    const z = FORMCMD.zip;
    if (z) {   // reel along the silk line
      z.t += dt;
      const to = new T.Vector3().subVectors(z.anchor, cr.pos), d = to.length();
      if (d < 1.0 || z.t > 1.8 || cr.state === 'wall') { FORMCMD.zip = null; cr.override = false; cr.vel.multiplyScalar(0.3); }
      else { cr.override = true; cr.state = 'land'; cr.grounded = false; cr.vel.copy(to.multiplyScalar(15 / d)); cr.yaw = Math.atan2(cr.vel.x, cr.vel.z); }
      it.mag = 0; it.wx = it.wz = 0; it.jump = false;
    }
    const dv = FORMCMD.dive;
    if (dv) {   // swoop on the target
      dv.time += dt;
      const t = dv.t, goal = new T.Vector3(t.pos.x, t.pos.y + t.h + 0.6, t.pos.z), to = goal.sub(cr.pos), d = to.length();
      if (dv.time > 3 || t.o.carried || t.o.off) { FORMCMD.dive = null; cr.override = false; }
      else if (d < 1.3) {   // talons on it
        FORMCMD.dive = null; cr.override = false;
        FORMCMD.carry = t;
        if (t.kind === 'prop') { t.o.carried = true; if (t.o.solid) t.o.solid.y0 = t.o.solid.y1 = -1000; }
        else if (t.kind === 'ped') { t.o.state = 'carried'; t.o.cross = null; }
        else t.o.held = true;
        cr.vel.y = Math.max(cr.vel.y, 5);
        sfx('grab'); sfx('screech');
      } else { cr.override = true; cr.state = 'fly'; cr.vel.copy(to.multiplyScalar(16 / d)); cr.yaw = Math.atan2(cr.vel.x, cr.vel.z); }
      if (FORMCMD.dive) { it.mag = 0; it.wx = it.wz = 0; }
    }
    if (FORMCMD.pounce) { it.mag = 0; it.wx = it.wz = 0; it.jump = false; }
  }
  // After it moves: carrying, coiling, landing a pounce.
  function formCmdAfter(cr, dt) {
    const c = FORMCMD.carry;
    if (c) {
      const o = c.o, x = cr.pos.x, y = cr.pos.y - 0.9 - c.h * 0.5, z = cr.pos.z;
      if ((c.kind === 'ped' && o.state !== 'carried') || P.form !== 'eagle') FORMCMD.carry = null;
      else if (c.kind === 'prop') { o.pos.set(x, y - (o.hy || o.r) + c.h * 0.5, z); o.vel.copy(cr.vel); o.mesh.position.set(x, y + c.h * 0.5, z); }
      else if (c.kind === 'ped') { o.pos.set(x, y, z); o.vel.copy(cr.vel); }
      else { o.pos.set(x, y, z); o.vel.copy(cr.vel); o.visY = y; o.grounded = false; }
    }
    const co = FORMCMD.coil;
    if (co) {   // wrapped round it
      co.time += dt;
      if (co.time > 4 || !(co.t.o.snare > 0)) { FORMCMD.coil = null; cr.act = null; }
      else { cr.pos.set(co.t.pos.x + 0.05, co.t.pos.y, co.t.pos.z); cr.vel.set(0, 0, 0); cr.visY = cr.pos.y; }
    }
    const pn = FORMCMD.pounce;
    if (pn) {
      pn.time += dt;
      if (cr.grounded && pn.time > 0.15) {   // landing: bowl over everything round it
        FORMCMD.pounce = null; cr.override = false;
        sfx('thunk', 1); cam.shake = Math.max(cam.shake, 0.4);
        for (const t of snareTargets()) {
          const dx = t.pos.x - cr.pos.x, dz = t.pos.z - cr.pos.z, d = Math.hypot(dx, dz);
          if (d > 2.8 || Math.abs(t.pos.y - cr.pos.y) > 2.5) continue;
          const nx = dx / (d || 1), nz = dz / (d || 1);
          if (t.kind === 'ped') knockPed(t.o, nx * 6, 4, nz * 6);
          else if (t.kind === 'car') { t.o.v = 0; honk(t.o); }
          else { const m = t.kind === 'prop' ? t.o.k.mass : t.o.cfg.mass, k = 1 / Math.sqrt(Math.max(0.5, m)); t.o.vel.set(nx * 8 * k, 5 * k, nz * 8 * k); if ('grounded' in t.o) t.o.grounded = false; }
        }
      }
    }
  }
  function dropCarry(vel) {
    const c = FORMCMD.carry;
    FORMCMD.carry = null;
    if (!c) return;
    const o = c.o;
    if (c.kind === 'prop') { o.carried = false; o.vel.copy(vel); syncProp(o); }
    else if (c.kind === 'ped') { if (o.state === 'carried') knockPed(o, vel.x * 0.5, 0, vel.z * 0.5); }
    else if (c.kind === 'drone') { o.held = false; droneBreak(o); o.vel.copy(vel); }
    else { o.held = false; o.vel.copy(vel); o.state = 'land'; o.grounded = false; }
  }
  function formCmdChains() {   // silk lines drawn this frame
    const out = [];
    if (FORMCMD.zip && P.formCr) {
      const a = P.formCr.pos, b = FORMCMD.zip.anchor, n = 8, ch = [];
      for (let i = 0; i < n; i++) ch.push([new T.Vector3(a.x, a.y + 0.5, a.z).lerp(b, i / (n - 1)), 0.015]);
      out.push(ch);
    }
    return out;
  }

  /* ---------------------------------------------------------------- STRETCH
     A power (module `stretch`, ability power:stretch): her arms and legs stretch like a rubber superhero's. The
     skeleton itself stretches: each joint's offset and bone grow, and a long reach threads extra joints along the limb.
     With empty hands:
       F / left click / X / USE in the air    shoot an arm to a high point and swing on it; F again or jump lets go
       aim (right mouse / LT / AIM) + F       grab what the crosshair is on and yank it to her (still aiming when it
                                               arrives: fling it where she aims); aimed at a wall or ledge: swing from it
       F on the ground                        stretch punch: the nearest person or thing 2.5-16 m ahead gets knocked away
                                               (an item is yanked into her hand instead; close up it stays a kick)
       keep F held as a punch lands           wrap and bind: the arm coils round them and holds them (F again yanks them in)
       crouch + F                             slingshot: both hands plant ahead, she pulls back, then launches
       crouch, then jump                      spring legs: a much higher jump
       jump at any wall                       wall-crawl: stretching hands reach for holds, so any wall can be climbed
       ` / right stick click / Stilts         stilts: long legs, a long stride, stepping up onto cars and walls
       falling hard                           her legs reach for the ground and soak up the landing
     kit.stretch('armL' | 'armR' | 'legL' | 'legR', k) sets a stretch by hand (k = 1 is rest). */
  const STRETCH = { arms: { L: null, R: null }, swing: null, yank: null, sling: null, binds: [], spring: 0, stilts: false, stiltK: 1, catchK: 1, stride: 1, aim: 0, aiming: false, manual: {}, cd: 0, held: { mouse: false, touch: false } };
  const MAX_REACH = 22;
  for (const S of ['L', 'R']) STRETCH.arms[S] = { S, state: 'idle', tip: new T.Vector3(), goal: null, k: 1, t: 0, onArrive: null };
  const LIMBS = { armL: ['elbowL', 'forearmL', 'wristL'], armR: ['elbowR', 'forearmR', 'wristR'], legL: ['kneeL', 'ankleL'], legR: ['kneeR', 'ankleR'] };
  const stretchUnlocked = () => MOD.stretch && can('power', 'stretch');
  function stretchOn() { return !TWO.inP2 && stretchUnlocked() && P.form === 'human' && ctrl === 'human' && !MORPH.on; }
  const handsFree = () => !(MOD.items && ITEMS.hand && !ITEMS.stow);
  // Is the use button still held? (for wrap and bind)
  function useHeld() {
    if (STRETCH.held.mouse || STRETCH.held.touch || (typeof keys !== 'undefined' && keys.has('KeyF'))) return true;
    const list = gamepads();
    for (const g of list) if (g && g.connected && g.buttons[2] && g.buttons[2].pressed) return true;
    return false;
  }
  window.addEventListener('pointerdown', (e) => { if (e.button === 0 && e.pointerType === 'mouse') STRETCH.held.mouse = true; }, true);
  window.addEventListener('pointerup', (e) => { if (e.button === 0) STRETCH.held.mouse = false; }, true);
  // Stretch a limb: k times its rest length, every bone in the chain.
  function setLimb(limb, k) {
    for (const n of LIMBS[limb]) {
      const g = nodes[n], r = g.userData.restP;
      g.position.copy(r).multiplyScalar(k);
      const b = g.userData.bone;
      if (b) { b.position.copy(r).multiplyScalar(k * 0.5); b.scale.y = r.length() * k; }
    }
  }
  const limbRest = (limb) => LIMBS[limb].reduce((a, n) => a + nodes[n].userData.restP.length(), 0) * RIG_SCALE;
  const sV = new T.Vector3(), sW = new T.Vector3(), sQ = new T.Quaternion();
  const shoulderPos = (S, out) => nodes['shoulder' + S].getWorldPosition(out);
  // Point a straightened arm at a world point and stretch it to reach.
  function aimArmAt(S, point) {
    const sh = nodes['shoulder' + S];
    for (const n of ['elbow', 'forearm', 'wrist']) nodes[n + S].rotation.set(0, 0, 0);
    setLimb('arm' + S, 1);
    sh.updateMatrixWorld(true);
    const a = shoulderPos(S, new T.Vector3()), cur = nodes['wrist' + S].getWorldPosition(new T.Vector3()).sub(a).normalize(), want = sV.copy(point).sub(a);
    const dist = want.length();
    want.normalize();
    const pq = sh.parent.getWorldQuaternion(new T.Quaternion()).invert();
    sh.quaternion.copy(pq.multiply(sQ.setFromUnitVectors(cur, want).multiply(sh.getWorldQuaternion(new T.Quaternion()))));
    const k = Math.max(1, dist / (limbRest('arm' + S) + 0.08));
    setLimb('arm' + S, k);
    return k;
  }
  // ---- targets and anchors
  function stretchTargets() {
    const L = snareTargets();
    if (MOD.items) for (const it of ITEMS.world) if (!it.flying) L.push({ kind: 'item', o: it, pos: it.pos, r: 0.2, h: 0.15 });
    L.push(...breakTargets(), ...LK.switches.map((s) => ({ kind: 'switch', o: s, pos: s.pos, r: 0.25, h: 1.2 })));
    return L;
  }
  function nearestGrab() {   // in front of her, 2.5 to 16 m
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
    let best = null, bs = Infinity;
    for (const t of stretchTargets()) {
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d < 2.5 || d > 16 || Math.abs(t.pos.y - P.pos.y) > 6) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < 0.75) continue;
      const s = d * (2 - cos);
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }
  function findSwingAnchor() {   // up and ahead: the hit closest to a good swinging angle
    const from = shoulderPos('R', new T.Vector3()), sp = Math.hypot(P.vel.x, P.vel.z);
    const yaw0 = sp > 1 ? Math.atan2(P.vel.x, P.vel.z) : Math.atan2(-Math.sin(cam.yaw), -Math.cos(cam.yaw));
    let best = null, bs = Infinity;
    for (const dy of [0, 0.3, -0.3, 0.6, -0.6]) for (let el = 0.6; el <= 1.35; el += 0.075) {
      const sc = Math.abs(el - 0.95) + Math.abs(dy) * 0.8;
      if (sc >= bs) continue;
      const c = Math.cos(el), dx = Math.sin(yaw0 + dy) * c, dz = Math.cos(yaw0 + dy) * c, dyv = Math.sin(el);
      for (let d = 3; d < MAX_REACH; d += 0.4) {
        const x = from.x + dx * d, y = from.y + dyv * d, z = from.z + dz * d;
        if (insideSolid(x, y, z)) { bs = sc; best = new T.Vector3(x - dx * 0.2, y - dyv * 0.2, z - dz * 0.2); break; }
      }
    }
    return best;
  }
  const surfaceNear = (p) => [[0, 0, 0], [0, -0.25, 0], [0.25, 0, 0], [-0.25, 0, 0], [0, 0, 0.25], [0, 0, -0.25], [0, 0.25, 0]].some(([a, b, c]) => insideSolid(p.x + a, p.y + b, p.z + c));
  // ---- arms
  function shoot(S, goal, onArrive) {
    const A = STRETCH.arms[S];
    A.state = 'out'; A.goal = goal; A.onArrive = onArrive; A.t = 0;
    A.tip.copy(nodes['hand' + S].getWorldPosition(sW));
    sfx('stretch', 1, P.pos); sfx('whoosh', 0.6, P.pos);
  }
  const goalPos = (g, out) => g.isVector3 ? out.copy(g) : out.set(g.pos.x, g.pos.y + (g.h || 0) * 0.5, g.pos.z);
  function updateArm(A, dt) {
    A.t += dt;
    if (A.state === 'out') {
      const g = goalPos(A.goal, sV), d = A.tip.distanceTo(g), step = 75 * dt;
      if (d <= step || A.t > 0.6) { A.tip.copy(g); A.state = 'hold'; const f = A.onArrive; A.onArrive = null; if (f) f(); }
      else A.tip.lerp(g, step / d);
    } else if (A.state === 'hold') { if (A.goal) goalPos(A.goal, A.tip); }
    else if (A.state === 'back') {
      const home = bodyPoint(A.S === 'R' ? 0.25 : -0.25, 1.0, 0.1, sW), d = A.tip.distanceTo(home), step = 60 * dt;
      if (d <= step + 0.3) { A.state = 'idle'; sfx('snap', 0.4, P.pos); } else A.tip.lerp(home, step / d);
    }
  }
  const armBack = (S) => { const A = STRETCH.arms[S]; if (A.state !== 'idle') { A.state = 'back'; A.goal = null; } };
  // ---- the moves
  function startSwing(anchor) {
    const S = 'R';
    shoot(S, anchor.clone(), () => {
      const C = P.pos.clone().add(sV.set(0, 1.35 * HERO_K, 0));
      STRETCH.swing = { A: anchor.clone(), L: Math.max(2.5, C.distanceTo(anchor) * 0.92), S, t: 0 };
      if (P.grounded) { P.vel.y = Math.max(P.vel.y, 4); P.grounded = false; }
      P.act = null; P.glide = false; P.climb = null;
      sfx('thunk', 0.6, anchor); sfx('snap', 0.6, P.pos);
    });
  }
  function releaseSwing(boost) {
    const W = STRETCH.swing;
    if (!W) return;
    STRETCH.swing = null; armBack(W.S); P.flingT = 2;
    if (boost) { P.vel.y = Math.max(P.vel.y, 0) + 5.5; P.airJumps = 1; sfx('jump', 1, P.pos); }
  }
  function startYank(t) {
    if (t.kind === 'car') { const top = new T.Vector3(t.pos.x, t.pos.y + t.h, t.pos.z); return startSwing(top); }   // too heavy: it pulls her instead
    const S = t.pos.clone().sub(P.pos).cross(UPV).y > 0 ? 'L' : 'R';
    shoot(S, t, () => {
      if (t.kind === 'drone') { droneBreak(t.o); armBack(S); return; }
      if (t.kind === 'ped' && t.o.item) { const it = crewDrop(t.o); armBack(S); if (it) pickUpItem(it); toast('Snatched it!'); return; }   // take what they hold
      STRETCH.yank = { t, S, t0: 0, from: t.pos.clone() };
      if (t.kind === 'ped') { t.o.state = 'carried'; t.o.vel.set(0, 0, 0); }
      sfx('grab', 1, t.pos);
    });
  }
  function updateYank(dt) {
    const Y = STRETCH.yank;
    if (!Y) return;
    Y.t0 += dt;
    const f = smooth(clamp(Y.t0 / 0.4, 0, 1)), t = Y.t, o = t.o;
    const goal = bodyPoint(Y.S === 'R' ? 0.3 : -0.3, 0.6, 0.9, new T.Vector3());
    const p = new T.Vector3().lerpVectors(Y.from, goal, f);
    p.y += Math.sin(f * Math.PI) * 1.2;
    t.pos.copy(p);
    if (o.vel) o.vel.set(0, 0, 0);
    if (t.kind === 'item') { o.root.position.copy(p); o.grounded = false; }
    if (Y.t0 < 0.4) return;
    STRETCH.yank = null; armBack(Y.S);
    const fling = STRETCH.aiming, dir = fling ? new T.Vector3().copy(aimRay.point).sub(p).normalize() : null;
    if (t.kind === 'item') { if (fling) { o.vel.copy(dir).multiplyScalar(16); o.flying = true; o.thrower = 'hero'; o.hit = new Set(); } else { pickUpItem(o); return; } }
    else if (t.kind === 'ped') { o.state = 'walk'; knockPed(o, fling ? dir.x * 9 : 0, fling ? 4 : 1, fling ? dir.z * 9 : 0); }
    else if (o.vel) { if (fling) o.vel.copy(dir).multiplyScalar(14 / Math.sqrt(Math.max(0.3, (o.k && o.k.mass) || (o.cfg && o.cfg.mass) || 1))); else o.vel.set(0, 1, 0); if ('grounded' in o) o.grounded = false; }
    sfx(fling ? 'throw' : 'thunk', 1, p);
  }
  function startPunch(t) {   // a fist at range: knock it away, or (use still held) wrap round it and hold it
    if (t.kind === 'item') return startYank(t);
    const S = t.pos.clone().sub(P.pos).cross(UPV).y > 0 ? 'L' : 'R';
    shoot(S, t, () => {
      const dir = t.pos.clone().sub(P.pos).setY(0).normalize();
      if (useHeld() && t.kind !== 'car' && t.kind !== 'drone') {
        STRETCH.binds.push({ t, S, time: 4 });
        if (t.kind === 'ped') { t.o.state = 'snared'; t.o.snare = 4; t.o.t = 0; t.o.cross = null; t.o.vel.set(0, 0, 0); }
        else if (t.o.vel) { t.o.vel.set(0, 0, 0); t.o.snare = 4; }
        sfx('stretch', 0.8, t.pos); sfx('grab', 1, t.pos);
        return;
      }
      if (t.kind === 'car') sfx('clang', 1, t.pos); else itemHit(t, dir, 9, { sound: 'crack', daze: 2 });
      cam.shake = Math.max(cam.shake, 0.12);
      armBack(S);
    });
    sfx('whoosh', 1, P.pos);
  }
  function updateBinds(dt) {
    for (let i = STRETCH.binds.length - 1; i >= 0; i--) {
      const B = STRETCH.binds[i];
      B.time -= dt;
      const far = B.t.pos.distanceTo(P.pos) > MAX_REACH;
      if (B.t.kind === 'ped') { B.t.o.snare = Math.max(B.t.o.snare || 0, 0.2); if (B.t.o.state !== 'snared') B.time = 0; }
      else if (B.t.o.vel) { B.t.o.vel.set(0, Math.min(0, B.t.o.vel.y), 0); B.t.o.snare = Math.max(B.t.o.snare || 0, 0.2); }
      if (B.time <= 0 || far || !stretchOn()) { STRETCH.binds.splice(i, 1); armBack(B.S); if (B.t.kind === 'ped') B.t.o.snare = 0.01; }
    }
  }
  function bindCoil(B) {   // the arm wound round what it holds
    const c = new T.Vector3(B.t.pos.x, B.t.pos.y, B.t.pos.z), r = (B.t.r || 0.3) + 0.06, h = (B.t.h || 1) * 0.9, out = [];
    for (let i = 0; i <= 40; i++) { const f = i / 40, a = f * Math.PI * 2 * 3.5 + performance.now() / 400; out.push(new T.Vector3(c.x + Math.cos(a) * r, c.y + h * (0.15 + 0.7 * f), c.z + Math.sin(a) * r)); }
    return out;
  }
  function startSling() {
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), from = shoulderPos('R', new T.Vector3()), anchors = [];
    for (const side of [-1, 1]) {
      const yaw = P.yaw + side * 0.22;
      let hit = null;
      for (let d = 2; d < 12 && !hit; d += 0.3) {
        const x = from.x + Math.sin(yaw) * d, y = from.y + 0.15 * d, z = from.z + Math.cos(yaw) * d;
        if (insideSolid(x, y, z)) hit = new T.Vector3(x, y, z);
      }
      anchors.push(hit || new T.Vector3(P.pos.x + Math.sin(yaw) * 3.5, groundBelow({ pos: sV.set(P.pos.x + Math.sin(yaw) * 3.5, P.pos.y + 1, P.pos.z + Math.cos(yaw) * 3.5) }, 0.2, 1.5) + 0.05, P.pos.z + Math.cos(yaw) * 3.5));   // nothing ahead: hands into the ground
    }
    STRETCH.sling = { anchors, t: 0, fx, fz, launched: false };
    shoot('R', anchors[0], null); shoot('L', anchors[1], null);
  }
  function launchSling() {
    const G = STRETCH.sling;
    if (!G) return;
    const charge = clamp(G.t / 0.9, 0.3, 1), mid = new T.Vector3().addVectors(G.anchors[0], G.anchors[1]).multiplyScalar(0.5);
    const dir = mid.sub(P.pos).setY(0).normalize();
    dir.y = 0.75; dir.normalize();
    const sp = 12 + 10 * charge;
    P.vel.set(dir.x * sp, dir.y * sp, dir.z * sp); P.grounded = false; P.act = null; P.crouch = P.wantCrouch = false; P.flingT = 2.5;
    STRETCH.sling = null; armBack('L'); armBack('R');
    sfx('snap', 1, P.pos); sfx('whoosh', 1, P.pos); cam.shake = Math.max(cam.shake, 0.15);
  }
  // ---- input (before her movement) and physics (after it)
  function stretchAction() {   // the use press, with empty hands
    if (!stretchOn() || !handsFree()) return false;
    if (STRETCH.swing) { releaseSwing(false); return true; }
    if (STRETCH.sling) { launchSling(); return true; }
    if (STRETCH.binds.length) { const B = STRETCH.binds.pop(); if (B.t.kind === 'ped') B.t.o.snare = 0.01; STRETCH.arms[B.S].state = 'idle'; startYank(B.t); return true; }   // F again: reel the bound one in
    if (STRETCH.yank || STRETCH.cd > 0) return true;
    if (P.climb || P.hang || P.pole || P.bar || P.wallrun || P.swim || P.zip || P.mantle || riding || RD.on || P.carry || (P.act && /netted|bonk|dazed/.test(P.act.type))) return false;
    STRETCH.cd = 0.25;
    if ((P.crouch || input.down) && P.grounded) { startSling(); return true; }
    if (STRETCH.aiming) {
      updateAimRay();
      if (aimRay.target) { startYank(aimRay.target); return true; }
      if (aimRay.point.distanceTo(P.pos) < MAX_REACH && surfaceNear(aimRay.point)) { startSwing(aimRay.point.clone()); return true; }
      shoot('R', aimRay.point.clone().sub(P.pos).setLength(Math.min(MAX_REACH, aimRay.point.distanceTo(P.pos))).add(P.pos), () => armBack('R'));   // a miss: out and back
      return true;
    }
    if (!P.grounded) { const a = findSwingAnchor(); if (a) startSwing(a); else shoot('R', bodyPoint(0.2, 8, 6, new T.Vector3()), () => armBack('R')); return true; }
    const g = nearestGrab();
    if (g) { startPunch(g); return true; }
    return false;   // nothing at range: it stays a kick
  }
  function stretchInput() {
    if (!stretchOn()) return;
    STRETCH.aiming = handsFree() && aimHeld() && !PM.on;
    if (STRETCH.swing && input.jump) { input.jump = false; releaseSwing(true); return; }
    if ((input.kick || input.use) && stretchAction()) { input.kick = false; input.use = false; }
  }
  const BASE = { on: false, step: 0, standH: 0 };
  (function stiltsButton() {
    const tools = $('tools');
    if (!tools) return;
    const b = document.createElement('button'); b.id = 'bStilts'; b.type = 'button'; b.textContent = 'Stilts';
    b.style.display = MOD.stretch && stretchUnlocked() ? '' : 'none';
    tools.insertBefore(b, $('bTrail') || null);
    tap('bStilts', () => { pressed.stilts = true; });
  })();
  function toggleStilts() {
    if (!stretchOn()) return;
    STRETCH.stilts = !STRETCH.stilts;
    sfx('stretch', 1, P.pos);
    toast(STRETCH.stilts ? 'Stilts' : 'Stilts off');
  }
  window.addEventListener('keydown', (e) => { if (e.code === 'Backquote' && !e.repeat && !PM.on) pressed.stilts = true; });
  function updateStretch(dt) {
    STRETCH.cd = Math.max(0, STRETCH.cd - dt);
    if (input.stilts) toggleStilts();
    if (STRETCH.stilts && (!stretchOn() || P.swim || P.climb || riding || RD.on || P.crouch)) { STRETCH.stilts = false; }
    STRETCH.stiltK = damp(STRETCH.stiltK, STRETCH.stilts ? 3 : 1, 6, dt);
    const lift = limbRest('legL') * (STRETCH.stiltK - 1);
    if (lift > 0.002) {   // long legs step up onto cars and low walls
      if (!BASE.on) { BASE.on = true; BASE.step = TUNE.step; BASE.standH = TUNE.standH; }
      TUNE.step = BASE.step + lift; TUNE.standH = BASE.standH + lift;
    } else if (BASE.on) { BASE.on = false; TUNE.step = BASE.step; TUNE.standH = BASE.standH; }
    STRETCH.stride = 1 + 0.35 * (STRETCH.stiltK - 1);
    // falling hard: the legs reach down for the ground
    let catchK = 1;
    if (stretchOn() && !P.grounded && P.vel.y < -7 && !P.climb && !STRETCH.swing) {
      const h = P.pos.y - groundBelow(P, TUNE.radius, 0.1), L = limbRest('legL');
      if (h < 2.6) catchK = clamp((h + L) / L, 1, 2.8);
    }
    STRETCH.catchK = catchK > STRETCH.catchK ? catchK : damp(STRETCH.catchK, 1, 8, dt);
    updateBinds(dt);
    STRETCH.aim = damp(STRETCH.aim, STRETCH.aiming && stretchOn() ? 1 : 0, 12, dt);
    if (STRETCH.aiming && stretchOn()) { updateAimRay(); P.yaw = Math.atan2(aimRay.d.x, aimRay.d.z); }
    const on = stretchOn();
    if (!on) for (const S of ['L', 'R']) extraJoints[S].count = 0;
    if (!on || P.climb || P.swim || RD.on || riding) { if (STRETCH.swing) releaseSwing(false); STRETCH.sling = null; }
    for (const S of ['L', 'R']) updateArm(STRETCH.arms[S], dt);
    updateYank(dt);
    STRETCH.spring = Math.max(0, STRETCH.spring - dt * 2.5);
    const W = STRETCH.swing;
    if (W) {   // a pendulum on her stretched arm: the rope only pulls, never pushes
      W.t += dt;
      const C = P.pos.clone().add(sV.set(0, 1.35 * HERO_K, 0)), d = C.clone().sub(W.A), len = d.length();
      // steer and pump: input pushes along the swing
      const yaw = cam.yaw, mx = input.mx, my = input.my, ix = -Math.sin(yaw) * my - Math.cos(yaw) * mx, iz = -Math.cos(yaw) * my + Math.sin(yaw) * mx;
      P.vel.x += ix * 10 * dt; P.vel.z += iz * 10 * dt;
      W.L = Math.max(2.5, W.L - 1.2 * dt);   // reel in a little: swings speed up
      if (len > W.L) {
        const n = d.multiplyScalar(1 / len);
        P.pos.addScaledVector(n, W.L - len);
        const vr = P.vel.dot(n);
        if (vr > 0) P.vel.addScaledVector(n, -vr);
      }
      P.grounded = false; P.act = null; P.flingT = 0.5;
      const hs = Math.hypot(P.vel.x, P.vel.z);
      if (hs > 1) P.yaw = Math.atan2(P.vel.x, P.vel.z);
      if (W.t > 0.3 && (P.pos.y < groundBelow(P, TUNE.radius, 0.2) + 0.1 || W.t > 8)) releaseSwing(false);   // feet down, or held too long
    }
    const G = STRETCH.sling;
    if (G) {   // pulled back against her stretching arms, then fired
      G.t += dt;
      if (STRETCH.arms.R.state === 'hold' && STRETCH.arms.L.state === 'hold') {
        P.pos.x -= G.fx * 1.8 * dt; P.pos.z -= G.fz * 1.8 * dt;
        P.vel.set(0, P.vel.y, 0); P.yaw = Math.atan2(G.fx, G.fz);
        if (G.t > 1.2) launchSling();
      } else if (G.t > 1) { STRETCH.sling = null; armBack('L'); armBack('R'); }
    }
  }
  // ---- the pose and the stretched skeleton
  const extraMax = 160;
  const extraJoints = { L: null, R: null };
  for (const [S, col] of [['L', HERO.colors.left], ['R', HERO.colors.right]]) {
    const m = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ color: col, roughness: 0.45 }), extraMax);
    m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); extraJoints[S] = m;
  }
  const eM = new T.Matrix4(), eQ = new T.Quaternion(), eS = new T.Vector3();
  function threadJoints(S, chains) {   // small joints every 30 cm along a long limb, so a stretch still reads as a skeleton
    const m = extraJoints[S];
    let n = 0;
    for (const pts of chains) for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = a.distanceTo(b), k = Math.floor(d / 0.3);
      for (let j = 1; j < k && n < extraMax; j++) m.setMatrixAt(n++, eM.compose(sV.lerpVectors(a, b, j / k), eQ, eS.setScalar(0.016)));
    }
    m.count = n; m.instanceMatrix.needsUpdate = true;
  }
  function poseStretch(dt) {
    const chains = { L: [], R: [] };
    const springK = 1 + 0.45 * Math.sin(Math.PI * clamp(1 - STRETCH.spring, 0, 1)) * (STRETCH.spring > 0 ? 1 : 0);
    const reachK = Math.max(springK, STRETCH.catchK);   // legs reaching down (spring, catch): the feet go down, not the body up
    let legK = Math.max(reachK, STRETCH.stiltK);
    const crawl = P.climb && P.climb.stretchy;
    for (const S of ['L', 'R']) {
      const A = STRETCH.arms[S], manual = STRETCH.manual['arm' + S];
      if (crawl && A.state === 'idle') {   // wall-crawl: each hand stretches up the wall for the next hold
        const c = P.climb, s = S === 'L' ? 1 : -1, ph = c.phase + (S === 'L' ? 0 : Math.PI);
        const rx = c.nz, rz = -c.nx, up = 1.9 + 0.5 * Math.sin(ph);
        rig.updateMatrixWorld(true);
        A.k = aimArmAt(S, sV.set(P.pos.x - c.nx * 0.05 + rx * s * 0.35, P.pos.y + up * HERO_K, P.pos.z - c.nz * 0.05 + rz * s * 0.35).clone());
        curlFingers(S, s, 0.9);
      } else if (A.state !== 'idle') {
        rig.updateMatrixWorld(true);
        A.k = aimArmAt(S, A.tip);
        curlFingers(S, S === 'L' ? 1 : -1, A.state === 'hold' ? 1.2 : 0.2);
      } else { A.k = damp(A.k, 1, 14, dt); setLimb('arm' + S, manual || A.k); }
      setLimb('leg' + S, STRETCH.manual['leg' + S] || legK);
    }
    if (reachK > STRETCH.stiltK) nodes.pelvis.position.y -= (reachK - Math.max(1, STRETCH.stiltK)) * LIMBS.legL.reduce((a, n) => a + nodes[n].userData.restP.length(), 0);
    if (STRETCH.swing) {   // legs trail, the free arm reaches out
      const O = STRETCH.swing.S === 'R' ? 'L' : 'R';
      nodes['shoulder' + O].rotation.set(-0.6, 0, (O === 'L' ? 1 : -1) * 1.1);
      for (const [S, s] of SIDES) { nodes['hip' + S].rotation.x = -0.5 + 0.35 * s * Math.sin(STRETCH.swing.t * 3); nodes['knee' + S].rotation.x = 0.9; }
    }
    if (STRETCH.sling) {   // leaning back against the pull
      nodes.pelvis.rotation.x -= 0.35; for (const [S] of SIDES) { nodes['hip' + S].rotation.x = -0.9; nodes['knee' + S].rotation.x = 1.3; nodes['ankle' + S].rotation.x = -0.4; }
    }
    rig.updateMatrixWorld(true);
    for (const S of ['L', 'R']) {
      const A = STRETCH.arms[S];
      if (A.k > 1.4) chains[S].push(['shoulder', 'elbow', 'forearm', 'wrist'].map((n) => nodes[n + S].getWorldPosition(new T.Vector3())));
      if (legK > 1.3 || STRETCH.manual['leg' + S] > 1.3) chains[S].push(['hip', 'knee', 'ankle'].map((n) => nodes[n + S].getWorldPosition(new T.Vector3())));
      for (const B of STRETCH.binds) if (B.S === S) chains[S].push(bindCoil(B));
      threadJoints(S, chains[S]);
    }
  }
  /* ---------------------------------------------------------------- COMBAT MOVEMENT
     Lock-on (middle mouse or Caps Lock / d-pad up with someone near / LOCK): she faces the nearest person, creature or
     drone ahead, strafes round it with the stick, and the camera keeps them both in view. Press again (or let them get
     away) to let go; press with another in view to switch.
     While locked:  Q / RB / ROLL dodges (a quick sidestep in the stick's direction, untouchable for a moment);
                    F / X / USE from 2 to 5 m lunges in and strikes (a kick, or a swing of what she holds).
     Knocked back:  Q or jump during the stagger breakfalls into a roll and she is straight back up. */
  const LOCK = { target: null, marker: null, invuln: 0 };
  const lockTargets = () => snareTargets().filter((t) => t.kind !== 'prop' && t.kind !== 'car');
  function pickLock(skip) {
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    let best = null, bs = Infinity;
    for (const t of lockTargets()) {
      if (skip && t.o === skip.o) continue;
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d > 16 || d < 0.5 || Math.abs(t.pos.y - P.pos.y) > 5) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < 0.3 && d > 3) continue;
      const s = d * (2.2 - cos) * (t.o.role ? 0.6 : 1);   // security staff first
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }
  function toggleLock() {
    if (P.form !== 'human' || ctrl !== 'human') return;
    const next = pickLock(LOCK.target);
    if (LOCK.target && (!next || next.o === LOCK.target.o)) { LOCK.target = null; sfx('click', 0.5); return; }
    LOCK.target = next || null;
    if (LOCK.target) sfx('click', 1); else toast('Nobody to lock on to');
  }
  window.addEventListener('keydown', (e) => { if (e.code === 'CapsLock' && !e.repeat) pressed.lock = true; });
  canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 1) { e.preventDefault(); pressed.lock = true; } });
  const lockValid = () => { const t = LOCK.target; if (!t) return false; const o = t.o; return !(o.off || o.alive === false || o.state === 'down' || t.pos.distanceTo(P.pos) > 22); };
  // A marker over the locked target.
  (function lockUI() {
    const m = document.createElement('div');
    m.style.cssText = 'position:fixed;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border:2px solid #ffb020;border-radius:50%;box-shadow:0 0 3px #000;pointer-events:none;display:none;z-index:5';
    document.body.appendChild(m); LOCK.marker = m;
    const pad = $('pad');
    if (pad) {
      const b = document.createElement('button'); b.id = 'bLock'; b.type = 'button'; b.textContent = 'LOCK';
      b.style.cssText = 'right: 304px; bottom: 30px; width: 54px; height: 54px; font-size: 10px; display: none;';
      pad.appendChild(b); tap('bLock', () => { pressed.lock = true; });
    }
  })();
  // ---- input: before her movement
  function combatInput() {
    if (P.form !== 'human' || ctrl !== 'human' || PM.on) { LOCK.target = null; return; }
    if (input.lock) toggleLock();
    if (LOCK.target && !lockValid()) LOCK.target = null;
    const T0 = P.act && P.act.type;
    // breakfall: out of a stagger into a roll
    if (T0 === 'bonk' && !P.act.heavy && P.act.t > 0.12 && (input.roll || input.jump) && P.grounded) {
      const back = Math.atan2(P.vel.x, P.vel.z);
      P.act = { type: 'roll', t: 0, dur: 0.5 }; P.yaw = back;
      P.vel.x = Math.sin(back) * 6; P.vel.z = Math.cos(back) * 6;
      input.roll = false; input.jump = false; LOCK.invuln = 0.3;
      sfx('whoosh', 1, P.pos); say('Hup!', nodes.head);
      return;
    }
    const t = LOCK.target;
    if (!t || !P.grounded || P.swim || P.climb || P.hang || riding || RD.on) return;
    if (input.roll && (!P.act || P.act.type === 'emote')) {   // dodge: a quick sidestep, untouchable for a moment
      const yaw = cam.yaw, mx = input.mx, my = input.my;
      let dx = -Math.sin(yaw) * my + Math.cos(yaw) * mx, dz = -Math.cos(yaw) * my - Math.sin(yaw) * mx;
      if (Math.hypot(dx, dz) < 0.2) { dx = -Math.sin(P.yaw); dz = -Math.cos(P.yaw); }   // no direction: hop back
      const l = Math.hypot(dx, dz);
      P.act = { type: 'dodge', t: 0, dur: 0.32, dx: dx / l, dz: dz / l };
      P.vel.x = dx / l * 8; P.vel.z = dz / l * 8;
      LOCK.invuln = 0.32; input.roll = false;
      sfx('whoosh', 0.8, P.pos);
      return;
    }
    const d = Math.hypot(t.pos.x - P.pos.x, t.pos.z - P.pos.z);
    if ((input.kick || input.use) && d > 2 && d < 5 && !P.carry && (!P.act || P.act.type === 'emote')) {   // lunge in, then strike
      P.act = { type: 'lunge', t: 0, dur: Math.min(0.32, (d - 1.1) / 11), item: MOD.items && !!ITEMS.hand && !ITEMS.stow };
      input.kick = false; input.use = false;
      sfx('whoosh', 1, P.pos);
    }
  }
  // ---- after her movement: face the target, lunge, keep the camera on the fight
  function updateCombat(dt) {
    LOCK.invuln = Math.max(0, LOCK.invuln - dt);
    const t = LOCK.target;
    if (P.act && P.act.type === 'lunge') {
      const tp = t ? t.pos : null;
      if (tp) { const dx = tp.x - P.pos.x, dz = tp.z - P.pos.z, l = Math.hypot(dx, dz) || 1; P.vel.x = dx / l * 11; P.vel.z = dz / l * 11; P.yaw = Math.atan2(dx, dz); }
      if (P.act.t + dt >= P.act.dur || (tp && Math.hypot(tp.x - P.pos.x, tp.z - P.pos.z) < 1.1)) {
        const withItem = P.act.item;
        P.act = null; P.vel.multiplyScalar(0.3);
        if (withItem) useItem(); else P.act = { type: 'kick', t: 0.1, dur: 0.45, hit: false };
      }
    }
    if (P.act && P.act.type === 'dodge') { P.vel.x = P.act.dx * 8 * (1 - P.act.t / P.act.dur * 0.6); P.vel.z = P.act.dz * 8 * (1 - P.act.t / P.act.dur * 0.6); }
    const m = LOCK.marker;
    if (!t || !lockValid()) { if (m) m.style.display = 'none'; if (t) LOCK.target = null; if ($('bLock')) $('bLock').style.display = device === 'touch' && pickLock() ? '' : 'none'; return; }
    if ($('bLock')) $('bLock').style.display = device === 'touch' ? '' : 'none';
    const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z;
    if (!P.act || P.act.type === 'emote' || P.act.type === 'kick') P.yaw = Math.atan2(dx, dz);   // squared up to them
    if (!input.dYaw && !input.lookX) {   // the camera eases round behind her, looking past her at them
      const want = Math.atan2(-dx, -dz), d = Math.atan2(Math.sin(want - cam.yaw), Math.cos(want - cam.yaw));
      cam.yaw += d * (1 - Math.exp(-4 * dt));
    }
    if (m) {
      const v = new T.Vector3(t.pos.x, t.pos.y + (t.h || 1) + 0.25, t.pos.z).project(camera);
      m.style.display = v.z < 1 ? 'block' : 'none';
      m.style.left = ((v.x + 1) / 2 * innerWidth).toFixed(1) + 'px'; m.style.top = ((1 - v.y) / 2 * innerHeight).toFixed(1) + 'px';
    }
  }
  // Locked on: the hips turn toward where she moves while the chest stays on the target.
  function poseCombat() {
    if (P.act && P.act.type === 'dodge') {
      const k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI), lat = P.act.dx * Math.cos(P.yaw) - P.act.dz * Math.sin(P.yaw);
      nodes.pelvis.rotation.z += -lat * 0.35 * k; nodes.pelvis.rotation.x += 0.25 * k;
      for (const [S] of SIDES) { nodes['hip' + S].rotation.x -= 0.5 * k; nodes['knee' + S].rotation.x += 0.9 * k; }
      return;
    }
    if (P.act && P.act.type === 'lunge') { nodes.pelvis.rotation.x += 0.35; nodes.shoulderR.rotation.x -= 0.6; return; }
    if (!LOCK.target || !P.grounded) return;
    const sp = Math.hypot(P.vel.x, P.vel.z);
    if (sp < 0.5) return;
    const rel = Math.atan2(Math.sin(Math.atan2(P.vel.x, P.vel.z) - P.yaw), Math.cos(Math.atan2(P.vel.x, P.vel.z) - P.yaw));
    const turn = clamp(rel, -1.2, 1.2) * 0.5 * Math.min(1, sp / 2);
    nodes.pelvis.rotation.y += turn;
    for (let i = 1; i <= 4; i++) nodes['spine' + i].rotation.y -= turn / 4;
    if (!(MOD.items && ITEMS.hand)) for (const [S] of SIDES) { nodes['shoulder' + S].rotation.x -= 0.35; nodes['elbow' + S].rotation.x -= 0.8; }   // hands up, ready
  }
  /* ---------------------------------------------------------------- SECURITY
     A private security firm is quietly hunting shapeshifters. Its crew has D&D-style roles with modern kit; the first
     is the Tech (the "wizard"): two of them patrol the blocks with tablets.
       Spotting her: a Tech who sees something no person should do (a beast form, a transformation, a partial shift,
       a glide, a tail hang, a power being used) within about 28 m with a clear line of sight sends out a camera drone
       and works from a distance (11-19 m), keeping her in view.
       Drone: hovers over her and is a second pair of eyes. If it tracks her for 4 s while she stands on the ground in
       human form, away from bystanders, it drops a capture net: mash jump, roll, kick or Command to rip free, or use a
       power (unless jammed) to tear it with roots.
       Jammer: a puck thrown at her that blocks powers, partial shifts and transformations within 6 m for 5 s.
       As a careful private firm they never jam or net with three or more bystanders close by.
       Losing them: break their line of sight (and the drone's) for 6 s and they start searching where she was last
       seen; change form while unseen and they will not recognise her until she does something strange again.
       Fighting back: every hold and knock works on a Tech (they are pedestrians underneath), her kick knocks people
       down, and the drone breaks if it is snared, vine-yanked, webbed, grabbed by the eagle (then dropped), hit by a
       thrown crate or ball or by the wrecking ball. A broken drone is replaced after 12 s. */
  let lastPowerT = -99;
  const powerUsed = () => { lastPowerT = performance.now() / 1000; };
  const heroBody = () => riding ? M : P.form !== 'human' && P.formCr ? P.formCr : P;
  function lineClear(a, b) {
    const d = a.distanceTo(b), n = Math.ceil(d / 0.5);
    for (let i = 1; i < n; i++) { const f = i / n; if (insideSolid(lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.z, b.z, f))) return false; }
    return true;
  }
  function suspicious() {
    const sk = SHIFT.k;
    return P.form !== 'human' || MORPH.on || heroSpectacle() || performance.now() / 1000 - lastPowerT < 2 || sk.wings > 0.5 || sk.tail > 0.5 || sk.legs > 0.5 || sk.grip > 0.5;
  }
  const bystandersNear = (pos, r) => PEDS.filter((p) => !p.off && !p.role && p.state !== 'down' && Math.hypot(p.pos.x - pos.x, p.pos.z - pos.z) < r).length;
  // The jammer and its field.
  const JAM = { on: false, pos: new T.Vector3(), from: new T.Vector3(), t: 0, life: 5, r: 6 };
  JAM.puck = new T.Mesh(new T.BoxGeometry(0.22, 0.08, 0.22), new T.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.4 }));
  JAM.ring = new T.Mesh(new T.RingGeometry(5.85, 6, 64), new T.MeshBasicMaterial({ color: 0x2a8f86, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false }));
  JAM.ring.rotation.x = -Math.PI / 2;
  JAM.puck.visible = JAM.ring.visible = false; JAM.puck.castShadow = true;
  scene.add(JAM.puck, JAM.ring);
  function isJammed() {
    if (!JAM.on || JAM.t < 0.6) return false;
    const h = heroBody();
    return Math.hypot(h.pos.x - JAM.pos.x, h.pos.z - JAM.pos.z) < JAM.r;
  }
  function jammedNote() { toast('Jammed! Get out of the ring'); sfx('click'); }
  function throwJammer(p, at) {
    p.tech.jamCD = 15;
    Object.assign(JAM, { on: true, t: 0 }); JAM.pos.copy(at); JAM.from.set(p.pos.x, p.pos.y + 1.4, p.pos.z);
    JAM.pos.y = groundBelow({ pos: new T.Vector3(at.x, at.y + 1, at.z) }, 0.2, 1.5);
    sfx('throw'); toast('Security: jammer thrown');
  }
  function updateJam(dt) {
    if (!JAM.on) { JAM.puck.visible = JAM.ring.visible = false; return; }
    JAM.t += dt;
    const f = Math.min(1, JAM.t / 0.6);
    JAM.puck.visible = true;
    JAM.puck.position.set(lerp(JAM.from.x, JAM.pos.x, f), lerp(JAM.from.y, JAM.pos.y + 0.04, f) + Math.sin(f * Math.PI) * 1.5, lerp(JAM.from.z, JAM.pos.z, f));
    JAM.ring.visible = f >= 1;
    JAM.ring.position.set(JAM.pos.x, JAM.pos.y + 0.03, JAM.pos.z);
    if (f >= 1 && !JAM.landed) { JAM.landed = true; sfx('clack', 1); }
    if (JAM.t > 0.6 + JAM.life) { JAM.on = false; JAM.landed = false; }
  }
  // Drones: a small skeleton frame, four arms with rotor joints.
  const DRONES = [];
  function makeDrone(owner) {
    const g = new T.Group(), jm = new T.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.4 }), bm = new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 });
    const ball = new T.SphereGeometry(1, 10, 7), bone = new T.CylinderGeometry(1, 1, 1, 6);
    const body = new T.Mesh(ball, jm); body.scale.set(0.13, 0.07, 0.13); g.add(body);
    const cam = new T.Mesh(ball, new T.MeshStandardMaterial({ color: 0x2a8f86, roughness: 0.3 })); cam.scale.setScalar(0.045); cam.position.set(0, -0.06, 0.09); g.add(cam);
    const rotors = [];
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const arm = new T.Mesh(bone, bm); arm.scale.set(0.012, 0.34, 0.012); arm.position.set(x * 0.12, 0, z * 0.12);
      arm.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, 0, z).normalize()); g.add(arm);
      const r = new T.Mesh(ball, jm); r.scale.set(0.05, 0.02, 0.05); r.position.set(x * 0.24, 0.03, z * 0.24); g.add(r); rotors.push(r);
    }
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    g.visible = false; scene.add(g);
    const dr = { g, rotors, owner, pos: new T.Vector3(), vel: new T.Vector3(), alive: false, held: false, state: 'docked', downT: 0, trackT: 0, grounded: false };
    DRONES.push(dr);
    return dr;
  }
  function launchDrone(p) {
    const T_ = p.tech;
    if (!T_.drone) T_.drone = makeDrone(p);
    const dr = T_.drone;
    Object.assign(dr, { alive: true, held: false, state: 'fly', downT: 0, trackT: 0 });
    dr.pos.set(p.pos.x, p.pos.y + 1.8, p.pos.z); dr.vel.set(0, 3, 0); dr.g.visible = true;
    sfx('zip'); toast('Security: drone up');
  }
  function droneBreak(dr) {
    if (!dr.alive) return;
    dr.alive = false; dr.state = 'down'; dr.held = false; dr.downT = 0;
    dr.vel.set((Math.random() - 0.5) * 3, 2, (Math.random() - 0.5) * 3);
    dr.owner.tech.droneCD = 12;
    sfx('clang', 0.8); sfx('snap'); toast('Drone down');
  }
  function updateDrones(dt) {
    const h = heroBody();
    for (const dr of DRONES) {
      const T_ = dr.owner.tech;
      dr.rotors.forEach((r, i) => { r.rotation.y += dt * (dr.alive ? 40 : 0) * (i % 2 ? 1 : -1); });
      if (dr.held) { dr.g.position.copy(dr.pos); continue; }
      if (!dr.alive) {   // falling, then lying in pieces until it is cleared away
        if (!dr.g.visible) continue;
        dr.vel.y -= 18 * dt; dr.pos.addScaledVector(dr.vel, dt);
        const g = groundBelow({ pos: dr.pos }, 0.2, 0.6);
        if (dr.pos.y < g + 0.08) { dr.pos.y = g + 0.08; dr.vel.set(0, 0, 0); dr.g.rotation.z = 0.5; dr.downT += dt; if (dr.downT > 8) dr.g.visible = false; }
        dr.g.position.copy(dr.pos);
        continue;
      }
      // Fly: over her while the Tech is after her, back to the Tech otherwise.
      const chasing = T_.state === 'operate' || T_.state === 'search';
      const tgt = chasing ? new T.Vector3(T_.lastSeen.x, T_.lastSeen.y + 3.2, T_.lastSeen.z) : new T.Vector3(dr.owner.pos.x, dr.owner.pos.y + 1.6, dr.owner.pos.z);
      if (chasing) { const ox = dr.owner.pos.x - tgt.x, oz = dr.owner.pos.z - tgt.z, ol = Math.hypot(ox, oz) || 1; tgt.x += ox / ol * 2.2; tgt.z += oz / ol * 2.2; }
      const to = tgt.sub(dr.pos), d = to.length(), want = to.multiplyScalar(Math.min(9, d * 2) / (d || 1));
      dr.vel.lerp(want, 1 - Math.exp(-3 * dt));
      dr.pos.addScaledVector(dr.vel, dt);
      if (insideSolid(dr.pos.x, dr.pos.y, dr.pos.z)) dr.pos.y += 0.6;   // climb over whatever it flew into
      dr.g.position.copy(dr.pos);
      dr.g.rotation.set(dr.vel.z * 0.05, Math.atan2(h.pos.x - dr.pos.x, h.pos.z - dr.pos.z), -dr.vel.x * 0.05);
      if (!chasing && d < 0.6) { dr.alive = false; dr.state = 'docked'; dr.g.visible = false; continue; }   // landed back with its Tech
      // Hazards.
      for (const pr of PROPS) if (!pr.carried && pr.vel.length() > 5 && pr.pos.distanceTo(dr.pos) < (pr.r || pr.hx || 0.5) + 0.5) droneBreak(dr);
      if (WRECK.pos.distanceTo(dr.pos) < WRECK.r + 0.4) droneBreak(dr);
      if (!dr.alive) continue;
      // The net: tracking her a while, in human form, on the ground, with nobody else close.
      const near = Math.hypot(P.pos.x - dr.pos.x, P.pos.z - dr.pos.z) < 3.5;
      const can = chasing && T_.sees && P.form === 'human' && !riding && P.grounded && !RD.on && !P.swim && !P.climb && (!P.act || P.act.type === 'emote') && near && bystandersNear(P.pos, 4) < 2;
      dr.trackT = can ? dr.trackT + dt : Math.max(0, dr.trackT - dt);
      if (dr.trackT > 4 && T_.netCD <= 0) { T_.netCD = 12; dr.trackT = 0; dropNet(); }
    }
  }
  // The capture net.
  function dropNet() {
    if (MOD.items && shieldUp()) { sfx('thunk', 1); sfx('snap', 0.6); toast('The net slides off her shield'); return; }
    if (P.carry) dropProp(false);
    P.act = { type: 'netted', t: 0, breaks: 0 };
    P.vel.set(0, 0, 0);
    sfx('snap', 1); sfx('whoosh'); say('Hey!', nodes.head); cam.shake = 0.2;
    toast('Netted! Mash jump to rip free');
  }
  function netStruggle(dt) {   // from the act block while she is netted
    const a = P.act;
    if (input.jump || input.roll || input.kick || input.crouch) { a.breaks++; sfx('snap', 0.4); cam.shake = Math.max(cam.shake, 0.05); }
    if (a.breaks >= 7 || a.t > 9) { P.act = null; toast('Ripped free!'); sfx('snap', 1); }
  }
  function poseNetted(dt, t) {
    const N = nodes, s2 = Math.sin(t * 18) * 0.15;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = 0.35;
    for (let i = 2; i <= 4; i++) N['spine' + i].rotation.x = 0.15;
    N.neck.rotation.x = 0.5;
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(-2.2 + s2 * s, 0, s * 0.5);   // arms up against the net
      N['elbow' + S].rotation.x = -1.7; curlFingers(S, s, 0.9);
      N['hip' + S].rotation.set(-1.3, 0, s * 0.2); N['knee' + S].rotation.x = 2.0; N['ankle' + S].rotation.x = -0.4;
    }
    plantFeet(dt);
  }
  function netChains() {   // the net drawn over her as silk-coloured strands
    if (!P.act || P.act.type !== 'netted') return [];
    const out = [], n = 8, top = new T.Vector3(P.pos.x, P.visY + 1.25, P.pos.z);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + Math.sin(performance.now() / 120 + i) * 0.04, ch = [];
      for (let k = 0; k <= 5; k++) {
        const f = k / 5, r = 0.75 * Math.sin(f * Math.PI / 2) * (1 + 0.05 * Math.sin(i + k));
        ch.push([new T.Vector3(P.pos.x + Math.cos(a) * r, top.y - (top.y - P.visY - 0.02) * f, P.pos.z + Math.sin(a) * r), 0.012]);
      }
      out.push(ch);
    }
    return out;
  }
  // The Techs themselves: pedestrians with a role, a tablet and a drone.
  const TECH_COL = { pelvis: 0x2a8f86, spine: 0x2a8f86, chest: 0x2a8f86, neck: 0x2a8f86, head: 0x3a4048 };
  function makeTech(loop, k) {   // a Tech starting at corner k of a route
    const c = LOOPS[loop][k], n = LOOPS[loop].length;
    const p = { hp: 2, maxHp: 2, keys: [], pos: new T.Vector3(c[0], c[2] !== undefined ? c[2] : 0.15, c[1]), vel: new T.Vector3(), yaw: 0, loop, wp: (k + 1) % n, dir: 1, speed: 1.2, scale: 1, phase: 0,
      state: 'walk', t: 0, run: 0, point: 0, tilt: 0, tiltAxis: new T.Vector3(1, 0, 0), cross: null, watchCool: 0, stuckT: 0, grounded: true, pts: PED_J.map(() => new T.Vector3()),
      role: 'tech', tech: { state: 'patrol', t: 0, sees: false, losT: 0, unseenT: 0, lastSeen: new T.Vector3(), knownForm: 'human', drone: null, droneCD: 0, jamCD: 0, netCD: 0 } };
    const idx = PEDS.length;
    PEDS.push(p);
    PED_J.forEach((nm, j) => pedJoints.setColorAt(idx * PED_J.length + j, new T.Color(TECH_COL[nm] || PED_COL[j].getHex())));
    if (pedJoints.instanceColor) pedJoints.instanceColor.needsUpdate = true;
    p.tablet = new T.Mesh(new T.BoxGeometry(0.24, 0.17, 0.02), new T.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.35 }));
    p.tablet.castShadow = true; scene.add(p.tablet);
    return p;
  }
  (function spawnTechs() {
    if (!MOD.security) return;
    makeTech(0, 2); makeTech(2, 1);
  })();
  const techActive = (p) => p.tech.state !== 'patrol';
  function techSense(p, dt) {
    const T_ = p.tech, h = heroBody();
    T_.droneCD -= dt; T_.jamCD -= dt; T_.netCD -= dt; T_.losT -= dt; if (T_.dazzle > 0) T_.dazzle -= dt;
    const hp = new T.Vector3(h.pos.x, h.pos.y + 1, h.pos.z), eye = new T.Vector3(p.pos.x, p.pos.y + 1.6, p.pos.z);
    if (T_.losT <= 0) {
      T_.losT = 0.2;
      let see = false;
      const d = eye.distanceTo(hp);
      if (d < 28) {
        const ang = Math.atan2(hp.x - p.pos.x, hp.z - p.pos.z) - p.yaw;
        see = (T_.state !== 'patrol' || d < 7 || Math.cos(ang) > 0.4) && lineClear(eye, hp);
      }
      const dr = T_.drone;
      if (!see && dr && dr.alive && !dr.held && dr.pos.distanceTo(hp) < 22 && lineClear(dr.pos, hp)) see = true;
      T_.sees = see && !(T_.dazzle > 0);   // a flashlight in the face (or a taser) blinds them for a moment
    }
    const recognised = suspicious() || CREW.hostileT > 0 || T_.state === 'operate' || (T_.state === 'search' && P.form === T_.knownForm);
    if (T_.sees && recognised) {
      if (!techActive(p) || T_.state === 'search') { T_.state = 'operate'; T_.t = 0; toast('Security: shapeshifter spotted'); sfx('whistle'); crewRadio(p.pos, h.pos); }
      T_.lastSeen.copy(h.pos); T_.unseenT = 0; T_.knownForm = P.form;
    } else if (T_.state === 'operate') {
      T_.unseenT += dt;
      if (T_.unseenT > 6) { T_.state = 'search'; T_.t = 0; toast('Security: lost sight of her'); }
    }
  }
  function updateTech(p, dt) {
    const T_ = p.tech;
    T_.t += dt;
    const dx = T_.lastSeen.x - p.pos.x, dz = T_.lastSeen.z - p.pos.z, d = Math.hypot(dx, dz) || 1;
    if (T_.state === 'operate') {
      p.yaw = Math.atan2(dx, dz);
      if ((!T_.drone || (!T_.drone.alive && !T_.drone.held)) && T_.droneCD <= 0) launchDrone(p);
      if (T_.sees && T_.jamCD <= 0 && d < 22 && bystandersNear(T_.lastSeen, 6) < 3) throwJammer(p, T_.lastSeen);
      techTaser(p, dt, d);
      if (T_.taser) return [0, 0, 0];   // standing to aim
      if (d < 6) return [-dx / d, -dz / d, 2.2];   // keep a working distance
      if (d > 19 || !T_.sees) return [dx / d, dz / d, 2.6];
      return [0, 0, 0];
    }
    // search: go to where she was last seen and look round
    if (d > 1.2 && T_.t < 12) return [dx / d, dz / d, 1.9];
    p.yaw += dt * 1.3;
    if (T_.t > 15) { T_.state = 'patrol'; p.wp = nearestCorner(p); toast('Security gave up the search'); }
    return [0, 0, 0];
  }
  function placeTablet(p) {   // the tablet between the hands
    const a = p.pts[PJ.handL], b = p.pts[PJ.handR];
    p.tablet.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2);
    p.tablet.rotation.set(-0.6, p.yaw, 0);
    p.tablet.visible = p.state !== 'down';
  }
  function securityStatus() {
    const st = PEDS.filter((p) => p.role === 'tech' && !p.out).map((p) => p.tech.state).concat(PEDS.filter((p) => p.crew && !p.out && !p.off).map((p) => p.crew.mode === 'chase' || p.crew.mode === 'alert' ? 'operate' : p.crew.mode));
    return st.includes('operate') ? 'Security: on you' : st.includes('search') ? 'Security: searching' : '';
  }

  /* ---------------------------------------------------------------- CREW
     The security firm's field crew, built on the pedestrian rig. Roles so far: the Scout (fast and light: runs her
     down, flanks, strikes with a readable wind-up, throws things from range, hops over low cover) and the Tech (see
     SECURITY; now also a telegraphed taser shot once she fights back). kit.crew(role, x, z, opts) adds one to any game.
       Seeing her: a crew member who sees something no person should do (as the Techs do), or her hitting one of them,
       goes on alert ("!" over the head) and radios everyone within 35 m.
       Fighting: one attacks at a time. A strike is telegraphed (an arm drawn back for half a second): dodge it, block
       it with a raised shield or guard, or take a knock. A Scout can knock a melee item out of her guard.
       Hits on them: a Scout takes 3 hits, a Tech 2; before that a hit staggers them. A heavy hit counts twice. Down for
       good, they stay down. Hit hard, they drop what they hold; her stretch yank takes it straight into her hand.
       Losing her: out of sight for 4 s, they search where she was last seen ("?"), then calm down and go back.
       The level: they open unlocked doors (locked ones with a key in opts.keys), pull a lever whose gate is in their
       way, and hop over low cover when they get stuck chasing her. */
  const CREW = { token: 0, hostileT: 0, stones: [], wires: [], markers: [] };
  const CREW_COL = { scout: { pelvis: 0x5a4fcf, spine: 0x5a4fcf, chest: 0x5a4fcf, neck: 0x5a4fcf, head: 0x3a4048 } };
  const CREW_ROLE = { scout: { hp: 3, run: 6.2, walk: 1.5, reach: 1.7, windup: 0.5, throwCD: 4 } };
  function makeCrew(role, x, z, opts) {
    opts = opts || {};
    if (role === 'tech') { const p = kitSecurityTech(opts.route || [[x, z], [x + 0.1, z]]); if (p) { p.hp = p.maxHp = opts.hp || 2; p.keys = opts.keys || []; } return p; }
    const R = CREW_ROLE[role];
    if (!R) throw new Error('kit.crew: scout or tech');
    if (PEDS.length >= PED_CAP) return null;
    const route = opts.route || [[x, z], [x + 0.1, z]];
    const loop = LOOPS.push(route.map((c) => c.slice())) - 1;
    const p = makePed(loop, { kit: true, speed: R.walk, scale: 1, hp: opts.hp || R.hp, maxHp: opts.hp || R.hp, keys: opts.keys || [],
      crew: { role, mode: 'patrol', t: 0, sees: false, losT: 0, unseen: 0, lastSeen: new T.Vector3(), atk: null, throwCD: 2, side: Math.random() < 0.5 ? 1 : -1, lever: null } });
    p.pos.set(x, opts.y || 0, z); p.wp = 1 % route.length;
    const idx = PEDS.indexOf(p);
    PED_J.forEach((nm, j) => pedJoints.setColorAt(idx * PED_J.length + j, new T.Color((CREW_COL[role] || {})[nm] || PED_COL[j].getHex())));
    if (pedJoints.instanceColor) pedJoints.instanceColor.needsUpdate = true;
    if (opts.item && MOD.items) { const it = makeItem(opts.item); it.state = 'crew'; p.item = it; }
    return p;
  }
  function spawnShowcaseCrew() {   // the showcase's security gets two Scouts on the downtown and back-alley blocks
    if (!MOD.security || CFG.noShowcaseCrew) return;
    makeCrew('scout', 50, 20, { route: LOOPS[0].map((c) => c.slice()), item: 'baton' });
    makeCrew('scout', 80, -20, { route: LOOPS[1].map((c) => c.slice()) });
  }
  const isCrew = (p) => !!(p.crew || p.role === 'tech');
  // Radio: everyone within 35 m hears where she is.
  function crewRadio(from, at) {
    for (const q of PEDS) {
      if (q.off || q.state === 'down' || q.out) continue;
      if (q.crew && q.pos.distanceTo(from) < 35 && q.crew.mode !== 'chase') { q.crew.mode = 'alert'; q.crew.t = 0; q.crew.lastSeen.copy(at); }
      if (q.role === 'tech' && q.tech.state === 'patrol' && q.pos.distanceTo(from) < 35) { q.tech.state = 'search'; q.tech.t = 0; q.tech.lastSeen.copy(at); }
    }
  }
  EVT.on('knock', (p) => { if (isCrew(p)) { CREW.hostileT = 20; crewRadio(p.pos, heroBody().pos); } });
  function crewSense(p, dt) {
    const C = p.crew, h = heroBody();
    C.losT -= dt;
    if (C.losT <= 0) {
      C.losT = 0.2;
      const hp = new T.Vector3(h.pos.x, h.pos.y + 1, h.pos.z), eye = new T.Vector3(p.pos.x, p.pos.y + 1.6, p.pos.z), d = eye.distanceTo(hp);
      const ang = Math.atan2(hp.x - p.pos.x, hp.z - p.pos.z) - p.yaw;
      C.sees = d < 25 && (C.mode !== 'patrol' || d < 5 || Math.cos(ang) > 0.35) && lineClear(eye, hp);
    }
    const recognised = suspicious() || CREW.hostileT > 0 || C.mode === 'chase';
    if (C.sees && recognised) {
      if (C.mode === 'patrol' || C.mode === 'search') { C.mode = 'alert'; C.t = 0; sfx('whistle', 0.6, p.pos); crewRadio(p.pos, h.pos); }
      C.lastSeen.copy(h.pos); C.unseen = 0;
    } else if (C.mode === 'chase') {
      C.unseen += dt;
      if (C.unseen > 4) { C.mode = 'search'; C.t = 0; }
    }
  }
  // What a crew member does this frame: returns [x, z, speed] like the other walkers.
  function updateCrew(p, dt) {
    const C = p.crew, R = CREW_ROLE[C.role], h = heroBody();
    C.t += dt;
    if (C.mode === 'alert') { p.yaw = Math.atan2(C.lastSeen.x - p.pos.x, C.lastSeen.z - p.pos.z); if (C.t > 0.6) { C.mode = 'chase'; C.t = 0; } return [0, 0, 0]; }
    if (C.mode === 'search') {
      const dx = C.lastSeen.x - p.pos.x, dz = C.lastSeen.z - p.pos.z, d = Math.hypot(dx, dz) || 1;
      if (d > 1.2 && C.t < 10) return [dx / d, dz / d, 3];
      p.yaw += dt * 1.6;
      if (C.t > 13) { C.mode = 'patrol'; p.wp = nearestCorner(p); }
      return [0, 0, 0];
    }
    // chase
    if (C.lever) {   // a gate in the way: go and pull its lever
      const s = C.lever, dx = s.x - p.pos.x, dz = s.z - p.pos.z, d = Math.hypot(dx, dz);
      if (d < 1.1) { if (!s.on) flipSwitch(s, true); C.lever = null; } else return [dx / d, dz / d, R.run];
    }
    const tx = h.pos.x, tz = h.pos.z, dx = tx - p.pos.x, dz = tz - p.pos.z, d = Math.hypot(dx, dz) || 1;
    p.yaw = Math.atan2(dx, dz);
    if (C.atk) return crewAttack(p, dt, d, dx, dz);
    C.throwCD -= dt;
    if (C.role === 'scout' && C.throwCD <= 0 && d > 6 && d < 14 && C.sees && CREW.token <= 0) {   // throw from range
      C.atk = { kind: 'throw', t: 0, windup: 0.55 }; CREW.token = 1.4; C.throwCD = R.throwCD;
      return [0, 0, 0];
    }
    if (d < R.reach + 0.2 && CREW.token <= 0 && !(P.act && P.act.type === 'netted')) { C.atk = { kind: 'strike', t: 0, windup: R.windup }; CREW.token = 1.3; return [0, 0, 0]; }
    if (d < R.reach) return [0, 0, 0];   // waiting their turn
    // flank: come in a little from one side, straight in at the end
    const f = clamp((d - 2) / 6, 0, 1) * 0.6, s = C.side;
    const fx = dx / d * Math.cos(f * s) - dz / d * Math.sin(f * s), fz = dz / d * Math.cos(f * s) + dx / d * Math.sin(f * s);
    if (p.stuckT > 0.35) {   // blocked: a door near? through it; otherwise hop over
      const door = LK.doors.find((q) => Math.hypot(q.x - p.pos.x, q.z - p.pos.z) < 7 && q.open < 0.5);
      if (door && !C.viaDoor) { C.viaDoor = door; } else p.hopT = 0.6;
      p.stuckT = 0;
    }
    if (C.viaDoor) {
      const q = C.viaDoor, ddx = q.x - p.pos.x, ddz = q.z - p.pos.z, dd = Math.hypot(ddx, ddz);
      if (dd < 0.6 || C.t > 40) C.viaDoor = null; else return [ddx / dd, ddz / dd, R.run];
    }
    if (Math.floor(C.t * 2) !== Math.floor((C.t - dt) * 2)) findLeverInWay(p);
    return [fx, fz, R.run];
  }
  function findLeverInWay(p) {
    const h = heroBody();
    for (const d of LK.doors) {
      if (!d.lock || !d.lock.startsWith('switch:') || d.open > 0.5) continue;
      if (Math.hypot(d.x - p.pos.x, d.z - p.pos.z) > 4) continue;
      const side = (q) => (d.alongX ? Math.sign(q.z - d.z) : Math.sign(q.x - d.x));
      if (side(p.pos) === side(h.pos)) continue;   // she is on this side anyway
      const s = LK.switches.find((q) => q.id === d.lock.slice(7));
      if (s && Math.hypot(s.x - p.pos.x, s.z - p.pos.z) < 12) { p.crew.lever = s; return; }
    }
  }
  // A telegraphed strike or throw: wind up (she can see it coming), then it lands, then a moment to recover.
  function crewAttack(p, dt, d, dx, dz) {
    const A = p.crew.atk, R = CREW_ROLE[p.crew.role];
    A.t += dt;
    if (A.t < A.windup) return [0, 0, 0];
    if (!A.done) {
      A.done = true;
      if (A.kind === 'throw') {
        const from = new T.Vector3(p.pos.x, p.pos.y + 1.6, p.pos.z), to = heroBody().pos.clone().add(new T.Vector3(0, 1, 0));
        const flight = Math.max(0.35, from.distanceTo(to) / 16), v = to.sub(from).multiplyScalar(1 / flight); v.y += 9 * flight;   // lobbed: g 18 over the flight
        const m = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), new T.MeshStandardMaterial({ color: 0x9aa0a7 })); m.castShadow = true; scene.add(m);
        CREW.stones.push({ m, pos: from, vel: v, t: 0 }); sfx('throw', 0.8, p.pos);
      } else if (d < R.reach + 0.5) {
        const hx = dx / d, hz = dz / d;
        if (P.form === 'human' && MOD.items && ITEMS.hand && !ITEMS.stow && ITEMS.guard > 0.5 && /melee|chain/.test(ITEMS.hand.def.kind) && Math.random() < 0.35 && LOCK.invuln <= 0) {
          dropItem(ITEMS.hand, true); toast('Disarmed!'); sfx('clang', 1, P.pos);   // knocked out of her guard
        } else knock(hx, hz, false);
        sfx('whoosh', 0.8, p.pos);
      } else sfx('whoosh', 0.5, p.pos);   // missed: she got away
    }
    if (A.t > A.windup + 0.7) p.crew.atk = null;
    return [0, 0, 0];
  }
  // The Tech's taser: aim (telegraphed), then the prongs; dodge it, block it with a shield, or be dazed.
  function techTaser(p, dt, d) {
    const T_ = p.tech;
    T_.taserCD = (T_.taserCD || 3) - dt;
    if (!T_.taser && T_.taserCD <= 0 && T_.sees && CREW.hostileT > 0 && d > 3 && d < 10 && CREW.token <= 0 && P.form === 'human') { T_.taser = { t: 0 }; CREW.token = 1.6; }   // the net first; the taser once she fights back
    if (!T_.taser) return;
    T_.taser.t += dt;
    if (T_.taser.t > 0.7 && !T_.taser.fired) {
      T_.taser.fired = true; T_.taserCD = 6;
      const from = new T.Vector3(p.pos.x, p.pos.y + 1.3, p.pos.z), to = new T.Vector3(P.pos.x, P.pos.y + 1.1, P.pos.z);
      CREW.wires.push({ from, to, t: 0 }); sfx('click', 1, p.pos); sfx('hiss', 0.7, p.pos);
      if (LOCK.invuln > 0 || !lineClear(from, to)) return;
      if (shieldUp()) { sfx('thunk', 1, P.pos); toast('Blocked the taser'); return; }
      if (P.grounded && !RD.on) { P.act = { type: 'dazed', t: 0, dur: 1.4 }; P.vel.set(0, 0, 0); toast('Tased!'); say('Agh!', nodes.head); }
    }
    if (T_.taser.t > 1.1) T_.taser = null;
  }
  // Hits on crew: they take a few before they go down for good; hit hard, they drop what they hold.
  function crewHit(p, vx, vy, vz) {
    if (p.hitUntil > worldT) return true;   // one blow counts once
    p.hitUntil = worldT + 0.25;
    const force = Math.hypot(vx, vz);
    if (p.item && (force > 6 || Math.random() < 0.4)) crewDrop(p);
    p.hp = (p.hp === undefined ? 1 : p.hp) - (force > 7.5 ? 2 : 1);
    if (p.hp > 0) {   // a stagger: pushed back, then straight back at her
      p.state = 'stagger'; p.t = 0; p.vel.set(vx * 0.4, 0, vz * 0.4); const hl = Math.hypot(vx, vz) || 1; p.tiltAxis.set(vz / hl, 0, -vx / hl);
      CREW.hostileT = 20; crewRadio(p.pos, heroBody().pos);
      if (p.crew) p.crew.atk = null; if (p.tech) p.tech.taser = null;
      sfx('thunk', 0.8, p.pos);
      return true;
    }
    p.out = true; CREW.hostileT = 20;
    EVT.emit('crewDown', p.crew ? p.crew.role : 'tech');
    return false;
  }
  function crewDrop(p) {
    const it = p.item; p.item = null;
    if (!it) return null;
    toWorld(it); it.pos.set(p.pos.x, p.pos.y + 1, p.pos.z); it.vel.set(Math.random() * 2 - 1, 3, Math.random() * 2 - 1); it.spin.set(6, 2, 4);
    sfx('clang', 0.8, p.pos);
    return it;
  }
  function updateCrewWorld(dt) {
    CREW.token = Math.max(0, CREW.token - dt); CREW.hostileT = Math.max(0, CREW.hostileT - dt);
    for (let i = CREW.stones.length - 1; i >= 0; i--) {   // thrown stones
      const s = CREW.stones[i];
      s.t += dt; s.vel.y -= 18 * dt; s.pos.addScaledVector(s.vel, dt); s.m.position.copy(s.pos);
      const h = heroBody(), c = new T.Vector3(h.pos.x, h.pos.y + 1, h.pos.z);
      let gone = s.t > 3 || s.pos.y < groundBelow({ pos: s.pos }, 0.05, 0.3) || insideSolid(s.pos.x, s.pos.y, s.pos.z);
      if (!gone && s.pos.distanceTo(c) < 0.55) {
        gone = true;
        if (LOCK.invuln <= 0 && h === P) { if (shieldUp()) sfx('thunk', 1, P.pos); else knock(s.vel.x, s.vel.z, false); }
      }
      if (gone) { impactSound(s.pos, 6, 2, 'heavy'); s.m.removeFromParent(); CREW.stones.splice(i, 1); }
    }
    for (let i = CREW.wires.length - 1; i >= 0; i--) { CREW.wires[i].t += dt; if (CREW.wires[i].t > 0.5) CREW.wires.splice(i, 1); }
    // items in crew hands follow their right hand; alert marks over heads
    let mi = 0;
    for (const p of PEDS) {
      if (p.off || !isCrew(p)) continue;
      if (p.item) { const hd = p.pts[PJ.handR]; p.item.root.position.copy(hd); p.item.root.rotation.set(p.crew && p.crew.atk && !p.crew.atk.done ? -2 : -0.4, p.yaw, 0); p.item.root.visible = p.state !== 'down'; }
      const mode = p.crew ? p.crew.mode : p.tech.state === 'operate' ? 'chase' : p.tech.state;
      const mark = p.out || p.state === 'down' ? '' : mode === 'chase' || mode === 'alert' ? '!' : mode === 'search' ? '?' : '';
      if (!mark) continue;
      const el = CREW.markers[mi] || (CREW.markers[mi] = (() => { const e = document.createElement('div'); e.style.cssText = 'position:fixed;left:0;top:0;transform:translate(-50%,-100%);font:800 18px system-ui,sans-serif;text-shadow:0 0 3px #000;pointer-events:none;z-index:5'; document.body.appendChild(e); return e; })());
      const v = new T.Vector3(p.pos.x, p.pos.y + 2.1, p.pos.z).project(camera);
      el.style.display = v.z < 1 ? 'block' : 'none'; el.textContent = mark; el.style.color = mark === '!' ? '#ff5a52' : '#ffb020';
      el.style.left = ((v.x + 1) / 2 * innerWidth).toFixed(0) + 'px'; el.style.top = ((1 - v.y) / 2 * innerHeight).toFixed(0) + 'px';
      mi++;
    }
    for (let i = mi; i < CREW.markers.length; i++) CREW.markers[i].style.display = 'none';
  }
  const crewChains = () => CREW.wires.map((w) => [[w.from, 0.006], [w.to, 0.012]]);
  // The transformation: the skeleton reshapes in place. Every joint of the old skeleton slides to a matching joint of
  // the new one, with the bones staying connected and stretching as it goes. Heads go to heads, arms to front legs or
  // wings, legs to legs, spines and tails to spines and tails, left to left and right to right. Joints with nowhere to
  // go are absorbed into the nearest; new joints grow out of the nearest old one.
  const REGION_FALLBACK = { wing: ['arm', 'body'], arm: ['body'], leg: ['body'], tail: ['body'], head: ['body'], body: ['head'] };
  function regionOf(n) {
    if (/head|skull|neck|jaw|ear|beak|chelicera|fang|palp|tongue|snout|whisker|nose/i.test(n)) return 'head';
    if (/tail/i.test(n)) return 'tail';
    if (/wing|primary|secondary|alula/i.test(n)) return 'wing';
    if (/^leg[12]|clavicle|shoulder|elbow|forearm|wrist|hand|index|middle|ring|pinky|thumb|scapula|front|dewclaw/i.test(n)) return 'arm';
    if (/^leg[34]|pelvisSide|hip|knee|ankle|foot|toe|hock|hind|hallux/i.test(n)) return 'leg';
    return 'body';
  }
  const SIDE_COL = { '0': new T.Color(0xffb020), '1': new T.Color(0x3d95ff), '-1': new T.Color(0xff5a52) };
  const humanDef = {};
  for (const d of defs) humanDef[d.name] = d;
  function rigSnapshot(form) {   // world positions, sides and sizes of every joint of a form, as posed right now
    const joints = form === 'human' ? jointList : FORMS[form].joints;
    const info = form === 'human' ? humanDef : Object.fromEntries(FORMS[form].c.defs.map((d) => [d.name, d]));
    return joints.map((j) => {
      const d = info[j.name];
      return { name: j.name, parent: d.parent, side: d.side, r: d.r, region: regionOf(j.name), pos: new T.Vector3().setFromMatrixPosition(j.matrixWorld) };
    });
  }
  function normalise(list, yaw, origin) {   // positions in the hero's own frame, scaled to a 0..1 box
    const c = Math.cos(-yaw), sn = Math.sin(-yaw), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const q of list) {
      const x = q.pos.x - origin.x, z = q.pos.z - origin.z;
      q.n = [x * c + z * sn, q.pos.y - origin.y, -x * sn + z * c];
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q.n[k]); hi[k] = Math.max(hi[k], q.n[k]); }
    }
    for (const q of list) q.n = q.n.map((v, k) => (v - lo[k]) / Math.max(1e-3, hi[k] - lo[k]));
    return Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  }
  function bestMatch(q, pool) {
    let cands = pool.filter((o) => o.region === q.region);
    for (const fb of REGION_FALLBACK[q.region]) { if (cands.length) break; cands = pool.filter((o) => o.region === fb); }
    if (!cands.length) cands = pool;
    const same = cands.filter((o) => o.side === q.side || o.side === 0 || q.side === 0);
    if (same.length) cands = same;
    let best = cands[0], bd = Infinity;
    for (const o of cands) {
      const d = (o.n[0] - q.n[0]) ** 2 + (o.n[1] - q.n[1]) ** 2 + (o.n[2] - q.n[2]) ** 2;
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }
  const MORPH = { on: false };
  const morphGeo = new T.SphereGeometry(1, 10, 8);
  function heroState() {
    if (P.form === 'human') return { pos: P.pos.clone(), vel: P.vel.clone(), yaw: P.yaw, swim: P.swim, air: !P.grounded };
    const cr = P.formCr;
    return { pos: cr.pos.clone(), vel: cr.vel.clone(), yaw: cr.yaw, swim: cr.state === 'swim', air: cr.state === 'fly' || (!cr.grounded && cr.state !== 'wall') };
  }
  function placeForm(form, st, t) {   // put the new body where the hero is, in a matching state, and pose it once
    if (form === 'human') {
      P.pos.copy(st.pos); P.vel.copy(st.vel); P.yaw = st.yaw; P.visY = st.pos.y;
      P.swim = st.swim; P.grounded = !st.air && !st.swim; P.act = null; P.climb = P.mantle = P.vault = P.zip = null;
      if (P.swim) { P.pos.y = WATER_Y - SWIM_FLOAT; P.visY = P.pos.y; }
      rig.visible = true;
      for (let i = 0; i < 3; i++) pose(0.1, t);
      return;
    }
    const cr = FORMS[form];
    cr.pos.copy(st.pos); cr.vel.copy(st.vel); cr.yaw = st.yaw; cr.visY = st.pos.y; cr.act = null; cr.wall = null; cr.idleT = 0;
    cr.state = st.swim ? 'swim' : st.air && cr.cfg.flier ? 'fly' : 'land';
    cr.grounded = !st.air && !st.swim;
    if (cr.state === 'swim') { cr.pos.y = WATER_Y - cr.cfg.floatDepth; cr.visY = cr.pos.y; }
    cr.off = false; cr.root.visible = true;
    for (let i = 0; i < 3; i++) cr.cfg.pose(cr, 0.1, t);
  }
  function hideForm(form) {
    if (form === 'human') { rig.visible = false; return; }
    const cr = FORMS[form];
    cr.root.visible = false;
    if (cr.membrane) cr.membrane.visible = false;
  }
  function transformTo(form, t) {
    if (MORPH.on || PM.on || RD.on || form === P.form) return;
    EVT.emit('transform', form);
    if (riding) getOff();
    if (P.carry) dropProp(false);
    tailReset(); formCmdReset();
    P.tailHang = null; rig.rotation.x = 0;
    const from = P.form, st = heroState();
    scene.updateMatrixWorld();
    const A = rigSnapshot(from);
    placeForm(form, st, t);
    scene.updateMatrixWorld();
    const B = rigSnapshot(form);
    hideForm(from); hideForm(form);
    if (from !== 'human') FORMS[from].off = true;
    const origin = st.pos, size = Math.max(normalise(A, st.yaw, origin), normalise(B, st.yaw, origin), 0.4);
    // Pair every old joint with a new one, then give every unused new joint a source.
    const pairs = [], used = new Set();
    for (const a of A) { const b = bestMatch(a, B); used.add(b); pairs.push([a, b]); }
    for (const b of B) if (!used.has(b)) pairs.push([bestMatch(b, A), b]);
    // The skeleton reshapes in place: every new joint starts on the old joint it grows out of and slides to its new
    // place, and the new skeleton's bones stay connected throughout, stretching and shrinking as they go. The old
    // skeleton's extra bones fade as they are absorbed. No glow: it should read as anatomy changing.
    const srcIdx = {}, tgtIdx = {};
    pairs.forEach(([a, b], i) => { if (i < A.length && srcIdx[a.name] === undefined) srcIdx[a.name] = i; if (tgtIdx[b.name] === undefined) tgtIdx[b.name] = i; });
    const srcLinks = [], tgtLinks = [];
    A.forEach((a, i) => { if (a.parent && srcIdx[a.parent] !== undefined) srcLinks.push([i, srcIdx[a.parent]]); });
    B.forEach((b) => { if (b.parent && tgtIdx[b.parent] !== undefined) tgtLinks.push([tgtIdx[b.name], tgtIdx[b.parent]]); });
    const boneSet = (links, fade) => {
      const im = new T.InstancedMesh(morphBoneGeo, new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55, transparent: fade, opacity: 1 }), Math.max(1, links.length));
      im.frustumCulled = false; im.castShadow = true; scene.add(im);
      return im;
    };
    const srcLines = boneSet(srcLinks, true), tgtLines = boneSet(tgtLinks, false);
    const mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
    const mesh = new T.InstancedMesh(morphGeo, mat, pairs.length);
    mesh.frustumCulled = false; mesh.castShadow = true;
    scene.add(mesh);
    Object.assign(MORPH, {
      on: true, t: 0, from, to: form, pairs, mesh, ring: null, size, mat, srcLinks, tgtLinks, srcLines, tgtLines,
      pts: pairs.map(() => new T.Vector3()), rad: pairs.map(() => 0.01), cracked: false
    });
    // You keep moving while you change: a stand-in body carries your speed, and steers, jumps and lands with a
    // blend of the old body's abilities and the new one's (see stepMorphBody).
    MORPH.body = { pos: st.pos.clone(), vel: st.vel.clone(), yaw: st.yaw, yaw0: st.yaw, start: st.pos.clone(),
                   grounded: !st.air && !st.swim, swim: st.swim, fromS: formAbilities(from), toS: formAbilities(form) };
    sfx('crack', 1); sfx('creak', 0.9); cam.shake = Math.max(cam.shake, 0.08);
    P.form = heroForm = form; P.formCr = form === 'human' ? null : FORMS[form];
    cam.dist = form === 'human' ? TUNE.camDist : FORMS[form].cfg.camDist;
    uiKey = '';
    renderHints();
    toast('You are ' + FORM_NAME[form]);
  }
  const MORPH_TIME = 0.6;   // seconds for a whole transformation
  const morphBoneGeo = new T.CylinderGeometry(1, 1, 1, 6);
  const mP = new T.Vector3(), mM = new T.Matrix4(), mQ = new T.Quaternion(), mS = new T.Vector3(), mC = new T.Color(), mD = new T.Vector3(), mUp = new T.Vector3(0, 1, 0);
  function formAbilities(form) {
    if (form === 'human') return { walk: TUNE.jog, run: TUNE.sprint, jumpV: TUNE.jumpV, R: TUNE.radius, h: TUNE.standH, step: TUNE.step, fly: 0, swim: 2.2 };
    const c = FORMS[form].cfg;
    return { walk: c.walk, run: c.run, jumpV: c.jumpV || 0, R: c.radius, h: c.height, step: c.step, fly: c.flier ? 1 : 0, swim: c.swim || 1.5 };
  }
  const MORPH_UP = new T.Vector3(0, 1, 0), morphQ = new T.Quaternion();
  function stepMorphBody(dt) {
    const m = MORPH, b = m.body, k = smooth(clamp(m.t / MORPH_TIME, 0, 1));
    const L = (key) => lerp(b.fromS[key], b.toS[key], k);
    const it = ctrl === 'human' ? camIntent() : blankIntent();
    const ux = it.mag > 1e-3 ? it.wx / it.mag : 0, uz = it.mag > 1e-3 ? it.wz / it.mag : 0, floatY = WATER_Y - 0.3;
    const R = L('R'), h = L('h'), step = L('step');
    if (b.swim) {
      b.vel.x = damp(b.vel.x, ux * L('swim') * it.mag, 3, dt); b.vel.z = damp(b.vel.z, uz * L('swim') * it.mag, 3, dt);
      if (it.jump) { b.vel.y = Math.max(5, L('jumpV')); b.swim = false; }
      else b.vel.y = damp(b.vel.y, clamp((floatY - b.pos.y) * 3, -2, 2), 5, dt);
    } else {
      const sp = (it.run ? L('run') : L('walk')) * it.mag;
      if (b.grounded || it.mag > 0.05) {   // in the air with no input you keep your momentum
        const rate = b.grounded ? 8 : 2.5;
        b.vel.x = damp(b.vel.x, ux * sp, rate, dt); b.vel.z = damp(b.vel.z, uz * sp, rate, dt);
      }
      if (it.jump && b.grounded && L('jumpV') > 0.5) { b.vel.y = L('jumpV'); b.grounded = false; sfx('jump', 0.5); }
      const fly = L('fly');
      b.vel.y -= 18 * dt;
      if (fly > 0.2 && it.up && b.vel.y < 0) b.vel.y = Math.max(b.vel.y, -1 - 8 * (1 - fly));   // half-grown wings already catch air
    }
    const hs = Math.hypot(b.vel.x, b.vel.z), n = Math.max(1, Math.ceil(hs * dt / (R * 0.5)));
    for (let i = 0; i < n; i++) { b.pos.x += b.vel.x * dt / n; b.pos.z += b.vel.z * dt / n; collideWalls(b, R, h, step); }
    b.pos.x = inWorldX(b.pos.x, R); b.pos.z = inWorldZ(b.pos.z, R);
    const was = b.grounded;
    b.pos.y += b.vel.y * dt;
    hitCeiling(b, R, h);
    const g = groundBelow(b, R, step), wet = inLake(b.pos.x, b.pos.z);
    if (!b.swim && wet && b.pos.y < floatY - 0.1 && b.vel.y <= 0 && g < floatY - 0.1) { b.swim = true; b.vel.y *= 0.3; sfx('splash', 0.5, b.pos); }
    if (b.swim && (!wet || g > floatY + 0.05)) b.swim = false;
    if (b.swim) { if (b.pos.y < g) b.pos.y = g; b.grounded = false; }
    else if (b.vel.y <= 0 && (b.pos.y <= g || (was && b.pos.y - g <= step + 0.05))) {
      if (!was && b.vel.y < -6) landSound(b.pos, -b.vel.y, (P.formCr && P.formCr.cfg.mass) || 1);
      b.pos.y = g; b.vel.y = 0; b.grounded = true;
    } else b.grounded = false;
    if (it.mag > 0.1) { const d = Math.atan2(ux, uz) - b.yaw; b.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-8 * dt)); }
    // Both bodies follow, so the camera tracks you and the new body takes over exactly where you are.
    P.pos.copy(b.pos); P.vel.copy(b.vel); P.yaw = b.yaw; P.visY = b.pos.y; P.grounded = b.grounded; P.swim = b.swim;
    if (P.formCr) { const cr = P.formCr; cr.pos.copy(b.pos); cr.vel.copy(b.vel); cr.yaw = b.yaw; cr.visY = b.pos.y; cr.grounded = b.grounded; }
    morphQ.setFromAxisAngle(MORPH_UP, b.yaw - b.yaw0);
  }
  function updateMorph(dt) {
    const m = MORPH, spread = 0.1, travel = MORPH_TIME - spread;
    m.t += dt;
    stepMorphBody(dt);
    let done = true;
    m.pairs.forEach(([a, b], i) => {
      const k = clamp((m.t - (1 - a.n[1]) * spread) / travel, 0, 1), e = smooth(k), strain = Math.sin(Math.PI * e);   // the head end goes a touch first
      if (k < 1) done = false;
      mP.lerpVectors(a.pos, b.pos, e);
      mP.x += Math.sin(m.t * 61 + i) * m.size * 0.004 * strain;   // a strained tremor while the bones move
      mP.y += Math.sin(m.t * 53 + i * 1.7) * m.size * 0.004 * strain;
      mP.sub(m.body.start).applyQuaternion(morphQ).add(m.body.pos);   // carried along with the moving body
      m.pts[i].copy(mP);
      const r = lerp(a.r, b.r, e) * (1 + 0.25 * strain);   // joints swell a little as they work
      m.rad[i] = r;
      mM.compose(mP, mQ.identity(), mS.set(r, r, r));
      m.mesh.setMatrixAt(i, mM);
      mC.copy(SIDE_COL[a.side]).lerp(SIDE_COL[b.side], e);
      m.mesh.setColorAt(i, mC);
    });
    m.mesh.instanceMatrix.needsUpdate = true;
    if (m.mesh.instanceColor) m.mesh.instanceColor.needsUpdate = true;
    const fill = (im, links) => {   // a bone between each linked pair, stretched to fit
      links.forEach(([i, j], k) => {
        const a = m.pts[i], b = m.pts[j];
        mD.subVectors(a, b);
        const len = mD.length(), r = Math.max(0.002, Math.min(m.rad[i], m.rad[j]) * 0.6);
        mQ.setFromUnitVectors(mUp, len > 1e-6 ? mD.multiplyScalar(1 / len) : mUp);
        mM.compose(mP.addVectors(a, b).multiplyScalar(0.5), mQ, mS.set(r, Math.max(len, 1e-4), r));
        im.setMatrixAt(k, mM);
      });
      im.count = links.length;
      im.instanceMatrix.needsUpdate = true;
    };
    fill(m.srcLines, m.srcLinks); fill(m.tgtLines, m.tgtLinks);
    const prog = clamp(m.t / MORPH_TIME, 0, 1);
    m.srcLines.material.opacity = 1 - prog;   // the old skeleton's spare bones are absorbed
    if (!m.cracked && prog > 0.55) { m.cracked = true; sfx('crack', 0.7); }   // the last joints lock into place
    if (done) {
      scene.remove(m.mesh); scene.remove(m.srcLines); scene.remove(m.tgtLines);
      m.mesh.dispose(); m.mat.dispose();
      for (const l of [m.srcLines, m.tgtLines]) { l.material.dispose(); l.dispose(); }
      m.on = false;
      const b = m.body;
      if (m.to === 'human') { rig.visible = true; P.airT = 0; P.coyote = 0; P.act = null; }
      else {
        const cr = FORMS[m.to]; cr.root.visible = true; if (cr.membrane) cr.membrane.visible = true;
        cr.state = b.swim ? 'swim' : !b.grounded && cr.cfg.flier ? 'fly' : 'land';
        if (cr.state === 'swim') cr.pos.y = Math.max(cr.pos.y, WATER_Y - cr.cfg.floatDepth - 0.5);
      }
    }
  }



  // Props in the level.
  if (MOD.props) {
    [[-1, 0], [0, 0], [1, 0], [-0.5, 0.9], [0.5, 0.9], [0, 1.8]].forEach(([x, y]) => addProp('crate', x, y, 17));   // a pyramid to knock down
    addProp('crate', -2.5, 0, -1); addProp('crate', -2.5, 0, 0.5); addProp('crate', -3.8, 0, 0.5);
    addProp('bigcrate', -27, 0, -15); addProp('bigcrate', -23, 0, -15);
    addProp('beachball', 1.5, 0, 3.5); addProp('beachball', 25, 0, 11.6);
  }
  const bowlingBall = MOD.props ? addProp('bowlingball', 11.2, 0, -18) : null;
  if (MOD.yard) for (let row = 0; row < 4; row++) for (let k = 0; k <= row; k++) addToppler('pins', 18.8 + row * 0.3, -18 + (k - row / 2) * 0.3, 0.45, 0.12, 0, 0, 0xf4f1ea);
  if (MOD.yard) for (let i = 0; i < 24; i++) {   // a curving domino run
    const x = -30 + i * 0.55, z = -9 + 1.2 * Math.sin(i * 0.35), tz = 1.2 * 0.35 * Math.cos(i * 0.35);
    addToppler('dominoes', x, z, 1.0, 0.12, 0.5, Math.atan2(0.55, tz * 0.55), i % 2 ? 0x2b3138 : 0xf4f1ea);
  }
  const dominoes = TOPPLE.filter((q) => q.set === 'dominoes');
  dominoes.forEach((q, i) => { q.nb = [dominoes[i - 1], dominoes[i + 1]].filter(Boolean); });

  /* ---------------------------------------------------------------- POSE MODE
     Freezes the scene. Pick any joint on any of the three skeletons and rotate it on X, Y and Z.
     Save keeps the pose (the skeleton's plays as emote 9, the ocelot's as its emote 7); Copy gives you the JSON. */
  const PM = { on: false, ti: 0, idx: 0, held: { x: 0, y: 0, z: 0 } };
  const PTARGETS = [
    { name: 'Skeleton', key: 'human', joints: jointList, dist: 3.2 },
    { name: 'Ocelot', key: 'ocelot', joints: mountJoints, dist: 8 },
    { name: 'Shiba', key: 'shiba', joints: dogJoints, dist: 1.8 },
    ...CRITTERS.filter((cr) => !cr.cfg.hero).map((cr) => ({ name: cr.label, key: cr.id, joints: cr.joints, dist: cr.id === 'spider' ? 4 : 3 }))
  ];
  const selMat = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55 });
  let selBall = null;
  function highlight(on) {
    if (selBall) { selBall.material = selBall.userData.mat; selBall.scale.setScalar(selBall.userData.r); selBall = null; }
    if (!on) return;
    const b = PTARGETS[PM.ti].joints[PM.idx].children[0];
    b.userData.mat = b.material; b.userData.r = b.scale.x;
    b.material = selMat; b.scale.setScalar(b.userData.r * 1.9);
    selBall = b;
  }
  function poseSelect(ti, idx) {
    PM.ti = (ti + PTARGETS.length) % PTARGETS.length;
    const n = PTARGETS[PM.ti].joints.length;
    PM.idx = ((idx % n) + n) % n;
    highlight(true);
    $('pChar').textContent = PTARGETS[PM.ti].name;
    $('pJoint').textContent = PTARGETS[PM.ti].joints[PM.idx].name;
  }
  function togglePose() {
    PM.on = !PM.on;
    $('posePanel').hidden = !PM.on;
    $('info').hidden = PM.on;
    $('touch').hidden = PM.on || device !== 'touch';
    $('bPose').classList.toggle('on', PM.on);
    $('prompt').hidden = true;
    if (PM.on) {
      if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock();
      poseSelect(PM.ti, PM.idx);
      cam.dist = PTARGETS[PM.ti].dist;
    } else {
      highlight(false);
      $('pJson').hidden = true;
      cam.dist = riding ? 10 : TUNE.camDist;
      uiKey = '';
    }
  }
  const ray2 = new T.Raycaster(), ndc = new T.Vector2();
  function pickJoint(x, y) {
    ndc.set(x / window.innerWidth * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    ray2.setFromCamera(ndc, camera);
    let best = null;
    PTARGETS.forEach((tg, ti) => tg.joints.forEach((j, idx) => {
      const hit = ray2.intersectObject(j.children[0], false)[0];
      if (hit && (!best || hit.distance < best.d)) best = { d: hit.distance, ti, idx };
    }));
    if (best) {
      if (best.ti !== PM.ti) cam.dist = PTARGETS[best.ti].dist;
      poseSelect(best.ti, best.idx);
    }
  }
  function poseFocus() { return v3.setFromMatrixPosition(PTARGETS[PM.ti].joints[PM.idx].matrixWorld); }
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function poseTick(dt) {
    const tg = PTARGETS[PM.ti], j = tg.joints[PM.idx];
    if (input.prevJoint || input.emote === 3) poseSelect(PM.ti, PM.idx - 1);
    if (input.nextJoint || input.emote === 1) poseSelect(PM.ti, PM.idx + 1);
    if (input.poseTarget || input.emote === 0) { poseSelect(PM.ti + 1, 0); cam.dist = PTARGETS[PM.ti].dist; }
    if (input.emote === 2) { poseSelect(PM.ti - 1, 0); cam.dist = PTARGETS[PM.ti].dist; }
    if (input.poseReset || input.jump) j.rotation.set(0, 0, 0);
    if (input.crouch) { togglePose(); return; }   // B on a controller
    const fine = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const rate = (fine ? 0.35 : 1.4) * dt;
    const k = (c) => keys.has(c) ? 1 : 0;
    const sel = PTARGETS[PM.ti].joints[PM.idx];
    sel.rotation.x = wrap(sel.rotation.x + rate * (input.my + PM.held.x));
    sel.rotation.y = wrap(sel.rotation.y + rate * (input.mx + PM.held.y));
    sel.rotation.z = wrap(sel.rotation.z + rate * (k('KeyE') - k('KeyQ') + (input.rb ? 1 : 0) - (input.lb ? 1 : 0) + PM.held.z));
    const deg = (v) => Math.round(v * 180 / Math.PI) + '°';
    $('pX').textContent = deg(sel.rotation.x); $('pY').textContent = deg(sel.rotation.y); $('pZ').textContent = deg(sel.rotation.z);
    updateMembrane();
  }
  function poseData(tg) {
    const data = {};
    for (const j of tg.joints) {
      const r = j.rotation;
      if (Math.abs(r.x) + Math.abs(r.y) + Math.abs(r.z) > 1e-4) data[j.name] = [r.x, r.y, r.z].map((v) => +v.toFixed(4));
    }
    return data;
  }
  function wirePosePanel() {
    $('pPrev').addEventListener('click', () => poseSelect(PM.ti, PM.idx - 1));
    $('pNext').addEventListener('click', () => poseSelect(PM.ti, PM.idx + 1));
    $('pChar').addEventListener('click', () => { poseSelect(PM.ti + 1, 0); cam.dist = PTARGETS[PM.ti].dist; });
    $('pExit').addEventListener('click', () => { if (PM.on) togglePose(); });
    $('pResetJ').addEventListener('click', () => PTARGETS[PM.ti].joints[PM.idx].rotation.set(0, 0, 0));
    $('pResetAll').addEventListener('click', () => { for (const j of PTARGETS[PM.ti].joints) j.rotation.set(0, 0, 0); });
    $('pMirror').addEventListener('click', () => {   // copy every left joint onto its right twin, mirrored
      const byName = {};
      for (const j of PTARGETS[PM.ti].joints) byName[j.name] = j;
      for (const j of PTARGETS[PM.ti].joints) {
        const twin = /L$/.test(j.name) && byName[j.name.slice(0, -1) + 'R'];
        if (twin) twin.rotation.set(j.rotation.x, -j.rotation.y, -j.rotation.z);
      }
      toast('Mirrored left to right');
    });
    $('pSave').addEventListener('click', () => {
      const tg = PTARGETS[PM.ti], data = poseData(tg);
      SAVED[tg.key] = data;
      try { localStorage.setItem('greybox-pose-' + tg.key, JSON.stringify(data)); } catch (err) { /* kept for this visit only */ }
      toast(tg.key === 'human' ? 'Saved: press 9 to strike it' : tg.key === 'ocelot' ? 'Saved: ocelot emote 7 strikes it' : 'Saved');
    });
    $('pCopy').addEventListener('click', () => {
      const tg = PTARGETS[PM.ti], json = JSON.stringify({ character: tg.key, rotations: poseData(tg) });
      const ta = $('pJson');
      ta.hidden = false; ta.value = json; ta.focus(); ta.select();
      try {
        navigator.clipboard.writeText(json).then(() => toast('Pose JSON copied'), () => toast('Select the text to copy it'));
      } catch (err) { toast('Select the text to copy it'); }
    });
    for (const b of document.querySelectorAll('#posePanel [data-axis]')) {
      const set = (v) => () => { PM.held[b.dataset.axis] = v; };
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); set(Number(b.dataset.dir))(); });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, set(0));
    }
  }
  wirePosePanel();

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
    if (!MOD.goals) return;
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
    addFlag(-20, 6, 6);                                                       // the trampoline platform
  })();

  // Collected rings and flags are remembered in this browser.
  function markGoal(item, got) {
    item.got = got;
    const m = item.mesh ? item.mesh.material : item.cloth.material;
    m.color.setHex(got ? GOT : GOAL); m.emissive.setHex(got ? 0x0f3a1c : 0x5a3a00);
    if (item.mesh) m.opacity = got ? 0.35 : 1;
  }
  function saveGoals() {
    const idx = (list) => list.map((q, i) => (q.got ? i : -1)).filter((i) => i >= 0);
    try { localStorage.setItem('greybox-goals', JSON.stringify({ rings: idx(RINGS), flags: idx(FLAGS) })); } catch (err) { /* storage blocked */ }
  }
  function goalFound() {
    saveGoals(); EVT.emit('goal');
    const total = RINGS.length + FLAGS.length, got = RINGS.filter((q) => q.got).length + FLAGS.filter((q) => q.got).length;
    if (got === total) {
      setTimeout(() => { toast('All ' + total + ' found!'); sfx('all'); }, 900);
      if (!riding && P.grounded && !P.act) P.act = { type: 'emote', name: 'cheer', t: 0 };
    }
  }
  function clearGoals() {
    for (const q of RINGS) markGoal(q, false);
    for (const q of FLAGS) markGoal(q, false);
    saveGoals(); toast('Rings and flags cleared');
  }
  try {
    const saved = JSON.parse(localStorage.getItem('greybox-goals') || 'null');
    if (saved) { saved.rings.forEach((i) => RINGS[i] && markGoal(RINGS[i], true)); saved.flags.forEach((i) => FLAGS[i] && markGoal(FLAGS[i], true)); }
  } catch (err) { /* nothing saved */ }

  const centre = new T.Vector3();
  let toastTimer = 0;
  function toast(text) {
    const el = $('toast');
    el.textContent = text; el.hidden = false; toastTimer = 1.8;
  }
  function updateGoals(dt, t) {
    if (ctrl !== 'human') { const f = ctrlFocus(); centre.set(f.x, f.y, f.z); }
    else if (P.form !== 'human') { const f = heroFocus(); centre.set(f.x, f.y - P.formCr.cfg.camH * 0.5, f.z); }
    else if (riding) centre.copy(mountRoot.position); else centre.set(P.pos.x, P.visY + 1.0, P.pos.z);
    const slack = riding ? 1.4 : 0.5;
    for (const r of RINGS) {
      if (r.got) continue;
      if (centre.distanceTo(r.mesh.position) < r.r + slack) {
        markGoal(r, true);
        toast('Ring ' + RINGS.filter((q) => q.got).length + ' of ' + RINGS.length);
        sfx('ring'); goalFound();
      }
    }
    for (const f of FLAGS) {
      f.cloth.rotation.y = 0.25 * Math.sin(t * 3 + f.g.position.x);
      if (f.got) continue;
      const fx = f.g.position.x - centre.x, fz = f.g.position.z - centre.z, fy = f.g.position.y + 0.8 - centre.y;
      if (Math.hypot(fx, fz) < (riding ? 2.6 : 1.4) && Math.abs(fy) < (riding ? 2.5 : 1.6)) {
        markGoal(f, true);
        toast('Flag ' + FLAGS.filter((q) => q.got).length + ' of ' + FLAGS.length);
        sfx('flag'); goalFound();
      }
    }
    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) $('toast').hidden = true; }
  }

  // Prompts, touch buttons and hints follow what you are doing.
  const KEYS = { kbm: { jump: 'Space', down: 'C', ride: 'E', tail: 'T' }, pad: { jump: 'A', down: 'B', ride: 'X', tail: 'LT' }, touch: { jump: 'JUMP', down: 'SQUEEZE', ride: 'RIDE', tail: 'Tail' } };
  let uiKey = '';
  function updateRideUI() {
    if (PM.on) return;
    const pick = !riding && !P.carry && nearestProp(1.4);
    const itm = MOD.items && !riding && !P.carry && nearestItem(1.4), swc = !riding && nearestSwitch(1.6);
    const st = ctrl !== 'human' || P.form !== 'human' ? '' : riding ? 'riding' : P.carry ? 'carry' : nearDog() ? 'dog' : nearMount() ? 'near' : swc ? 'switch' : itm && (!pick || itm.d < pick.d) ? 'item' : pick ? 'prop' : '';
    const shiba = ctrl === 'human' && P.form === 'shiba' && !MORPH.on;
    const ctx = shiba ? (TAIL.state === 'hook' ? 'hook' : TAIL.held ? 'held' : '') : ctrl !== 'human' || P.form !== 'human' || riding ? '' : P.climb ? 'climb' : P.swim ? 'swim' : st;
    const key0 = st + (st === 'item' ? itm.it.type : '') + (MOD.items && ITEMS.hand ? ITEMS.hand.type : '') + ctx + device + ctrl + P.form + (shiba && TAIL.huge ? 'huge' : '') + (MORPH.on ? 'm' : '');
    if (key0 === uiKey) return;
    uiKey = key0;
    renderHints();
    const k = KEYS[device], key = (x) => '<span class="key">' + x + '</span>';
    const prompt = $('prompt');
    const text = {
      near: device === 'touch' ? '' : key(k.ride) + ' Ride the ocelot',
      dog: device === 'touch' ? '' : key(k.ride) + ' Pet the dog',
      prop: device === 'touch' ? '' : key(k.ride) + ' Pick up',
      switch: device === 'touch' ? '' : key(k.ride) + ' Pull the lever',
      item: device === 'touch' ? '' : key(k.ride) + ' Pick up ' + (itm ? itm.it.def.name.toLowerCase() : ''),
      carry: device === 'touch' ? '' : key(k.ride) + ' Put down · ' + key(device === 'pad' ? 'LT' : device === 'kbm' ? 'T' : 'Throw') + ' Throw',
      climb: 'Move to climb · ' + key(k.jump) + ' jump off · ' + key(k.down) + ' let go',
      swim: 'Hold ' + key(k.down) + ' to dive · ' + key(k.jump) + ' swim up or jump out · swim into the edge to climb out',
      hook: 'Swinging · hold ' + key(k.jump) + ' to reel in · ' + key(k.tail) + ' let go',
      held: key(k.tail) + ' throw · ' + key(k.down) + ' squeeze'
    }[ctx] || '';
    prompt.hidden = !text;
    prompt.innerHTML = text;
    $('bRide').hidden = !st && !shiba;
    $('bThrow').textContent = shiba ? (TAIL.held ? 'Tail: throw' : 'Tail') : 'Throw ball';
    $('bRide').textContent = shiba ? (TAIL.huge ? 'SMALL TAIL' : 'BIG TAIL') : riding ? 'GET OFF' : st === 'dog' ? 'PET' : st === 'prop' ? 'PICK UP' : st === 'carry' ? 'DROP' : 'RIDE';
    $('bJump').textContent = riding ? 'UP' : 'JUMP';
    $('bCrouch').textContent = riding ? 'DOWN' : shiba ? 'SQUEEZE' : 'CROUCH';
  }

  /* ---------------------------------------------------------------- CAMERA */
  const ray = new T.Raycaster();
  const camDir = new T.Vector3(), camMeshes = { n: -1, list: [] };
  const fogAir = scene.fog, fogWater = new T.Fog(0x235f78, 0.5, 22);
  const skyColor = scene.background.clone(), waterColor = new T.Color(0x235f78);
  function updateCamera(dt) {
    cam.idle = (input.dYaw || input.dPitch || input.lookX || input.lookY) ? 0 : cam.idle + dt;
    // In flight or swimming, swing round behind the mount when you are not steering the camera yourself.
    const flyer = ctrl === 'eagle' ? eagle : riding ? M : (ctrl === 'human' && P.form !== 'human' && P.formCr.cfg.flier) ? P.formCr : null;   // swing behind whatever you are flying as
    if (flyer && !PM.on && flyer.state !== 'land' && Math.hypot(flyer.vel.x, flyer.vel.z) > 4 && cam.idle > 0.8) {
      const d = Math.atan2(Math.sin(flyer.yaw + Math.PI - cam.yaw), Math.cos(flyer.yaw + Math.PI - cam.yaw));
      cam.yaw += d * (1 - Math.exp(-1.6 * dt));
      cam.pitch = damp(cam.pitch, 0.22 - flyer.pitch * 0.5, 1, dt);
    }
    cam.yaw += input.dYaw - input.lookX * TUNE.padLook * dt;
    cam.pitch = clamp(cam.pitch + input.dPitch + input.lookY * TUNE.padLook * 0.7 * dt, -0.45, 1.4);
    input.dYaw = input.dPitch = 0;
    cam.dist = clamp(cam.dist + input.zoom * (PM.on ? 0.25 : 0.6), PM.on ? 0.8 : 2, 20); input.zoom = 0;

    let tx = P.pos.x, tz = P.pos.z, ty = riding ? M.visY + 3.0 : P.visY + lerp(1.3, 0.95, anim.crouch);
    if (ctrl !== 'human') { const f = ctrlFocus(); tx = f.x; ty = f.y; tz = f.z; }
    else if (P.form !== 'human') { const f = heroFocus(); tx = f.x; ty = f.y; tz = f.z; }
    if (PM.on) { const f = poseFocus(); tx = f.x; ty = f.y; tz = f.z; }
    const two = twoCamera(tx, ty, tz);
    if (two) { tx = two.x; ty = two.y; tz = two.z; }   // both players in view (TWO PLAYERS)
    const aimK = ctrl === 'human' && P.form === 'human' && !PM.on ? Math.max(MOD.items ? ITEMS.aim : 0, MOD.stretch ? STRETCH.aim : 0) : 0;
    if (aimK > 0.01) { tx += Math.cos(cam.yaw) * 0.55 * aimK; tz -= Math.sin(cam.yaw) * 0.55 * aimK; ty += 0.2 * aimK; }   // over her right shoulder   // orbit the selected joint
    const follow = riding || PM.on ? 20 : 14;
    cam.target.set(damp(cam.target.x, tx, follow, dt), damp(cam.target.y, ty, PM.on ? 20 : 10, dt), damp(cam.target.z, tz, follow, dt));
    const cp = Math.cos(cam.pitch);
    camDir.set(Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp);

    // Pull the camera in when level geometry is in the way.
    let d = INSIDE ? Math.min(cam.dist, 4.2) : two ? two.dist : cam.dist;   // indoors the camera comes in close
    if (aimK > 0.01) d = lerp(d, Math.min(d, 2.6), aimK);
    ray.set(cam.target, camDir); ray.far = cam.dist + 0.3;
    if (camMeshes.n !== levelMeshes.length) { camMeshes.list = levelMeshes.filter((m) => !m.userData.floor); camMeshes.n = levelMeshes.length; }
    if (camDir.y < -0.01 && !inLake(cam.target.x, cam.target.z) && !inPit(cam.target.x, cam.target.z)) d = Math.min(d, Math.max(0.5, cam.target.y / -camDir.y - 0.3));   // the floor, without testing its thousands of triangles
    const hit = ray.intersectObjects(camMeshes.list, false).find((q) => !q.object.userData.cut && q.object.visible);   // cut-away walls don't block it
    if (hit) d = Math.min(d, Math.max(0.5, hit.distance - 0.3));
    camera.position.copy(cam.target).addScaledVector(camDir, d);
    camera.lookAt(cam.target);
    if (cam.shake > 0.005) {   // after a knock
      camera.position.x += (Math.random() - 0.5) * cam.shake; camera.position.y += (Math.random() - 0.5) * cam.shake;
      cam.shake *= Math.exp(-6 * dt);
    }

    sun.position.set(tx + 9, ty + 15, tz - 7);
    sun.target.position.set(tx, ty - 1, tz);

    const under = camera.position.y < WATER_Y && inLake(camera.position.x, camera.position.z);
    scene.fog = under ? fogWater : fogAir;
    scene.background = under ? waterColor : skyColor;
  }

  /* ---------------------------------------------------------------- PLAY AS */
  const CHARS = ['human', 'dog', 'spider', 'eagle', 'snake'].filter((c) => c === 'human' || (c === 'dog' ? MOD.dog : MOD.critters));
  const CHAR_NAME = { human: 'the skeleton', dog: 'the Shiba', spider: 'the spider', eagle: 'the eagle', snake: 'the snake' };
  function switchChar() {
    if (riding) getOff();
    if (P.carry) dropProp(false);
    ctrl = CHARS[(CHARS.indexOf(ctrl) + 1) % CHARS.length];
    if (ctrl === 'dog' && DOG.aboard) dogDisembark();
    DOG.act = null; DOG.mode = 'follow';
    for (const cr of CRITTERS) if (cr.id === ctrl) { cr.act = null; cr.ai.mode = 'start'; }
    const cr = CRITTERS.find((q) => q.id === ctrl);
    cam.dist = ctrl === 'human' ? TUNE.camDist : ctrl === 'dog' ? 3 : cr.cfg.camDist;
    toast('Playing as ' + CHAR_NAME[ctrl]);
    sfx('click');
    uiKey = '';
    renderHints();
  }
  function ctrlFocus() {
    if (ctrl === 'dog') return { x: DOG.pos.x, y: DOG.visY + 0.6, z: DOG.pos.z };
    const cr = CRITTERS.find((q) => q.id === ctrl);
    return { x: cr.pos.x, y: (cr.state === 'wall' ? cr.pos.y + 0.6 : cr.visY) + cr.cfg.camH, z: cr.pos.z };
  }

  /* ---------------------------------------------------------------- MOVING PLATFORMS */
  let worldT = 0;
  function onTop(b, s, top) {
    return b.pos.x > s.x0 - 0.05 && b.pos.x < s.x1 + 0.05 && b.pos.z > s.z0 - 0.05 && b.pos.z < s.z1 + 0.05 && Math.abs(b.pos.y - top) < 0.08;
  }
  function updateMovers(dt) {
    worldT += dt;
    for (const mv of MOVERS) {
      const [x, y, z] = mv.path(worldT), s = mv.solid;
      const dx = x - mv.at[0], dy = y - mv.at[1], dz = z - mv.at[2], top = s.y1;
      // Carry whatever is standing on it.
      const riders = [];
      if (!riding && P.form === 'human' && (P.grounded || P.mantle) && onTop(P, s, top)) riders.push(P);
      if (M.state === 'land' && M.grounded && onTop(M, s, top)) riders.push(M);
      if (!DOG.aboard && DOG.grounded && onTop(DOG, s, top)) riders.push(DOG);
      if (ball.state === 'rest' && onTop(ball, s, top)) riders.push(ball);
      for (const cr of CRITTERS) if (!cr.off && cr.state === 'land' && cr.grounded && onTop(cr, s, top)) riders.push(cr);
      for (const pr of PROPS) if (!pr.carried && pr.grounded && onTop(pr, s, top)) riders.push(pr);
      s.x0 += dx; s.x1 += dx; s.y0 += dy; s.y1 += dy; s.z0 += dz; s.z1 += dz;
      mv.mesh.position.set(x, y + mv.h / 2, z);
      mv.at = [x, y, z];
      for (const b of riders) { b.pos.x += dx; b.pos.y += dy; b.pos.z += dz; if (b.visY !== undefined) b.visY += dy; }
    }
  }

  /* ---------------------------------------------------------------- CONTROLS PANEL */
  const CONTROLS = {
    'On foot': [
      ['Move', 'WASD / arrows', 'Left stick', 'Left thumb'],
      ['Look, zoom', 'Drag, mouse wheel', 'Right stick', 'Right thumb'],
      ['Jump', 'Space', 'A', 'JUMP'],
      ['Wall jump', 'Space touching a wall in the air', 'A', 'JUMP'],
      ['Walk / jog', 'Z toggles', 'Tilt the stick a little', 'Push the stick a little'],
      ['Sprint (builds speed)', 'Shift', 'RT', 'SPRINT'],
      ['Double jump', 'Space again in the air', 'A again', 'JUMP again'],
      ['High jump', 'Crouch, then jump', 'B, then A', 'CROUCH, then JUMP'],
      ['Vault a low wall', 'Run at it', 'Run at it', 'Run at it'],
      ['Kong vault over deeper cover', 'Sprint at it', 'Sprint at it', 'Sprint at it'],
      ['Catch a high ledge and hang (shimmy with the stick, up to climb, crouch to drop, back + jump to kick away)', 'Jump at it', 'A at it', 'JUMP at it'],
      ['Lower into a hang off an edge', 'Crouch-walk off it', 'B, then walk off', 'CROUCH, then walk off'],
      ['Wall-run (jump again to kick off)', 'Jump at speed beside a wall', 'A at speed beside a wall', 'JUMP at speed beside a wall'],
      ['Slide straight back into a run', 'Hold W through the slide', 'Hold the stick forward', 'Hold forward'],
      ['Kick', 'F (or Q standing still)', 'RB standing still', 'ROLL standing still'],
      ['Go limp (ragdoll); jump to get up sooner', 'X', 'Click the left stick', 'Flop'],
      ['Transform into the next beast', 'N', 'Hold LB', 'Transform'],
      ['Back to human', 'U', 'Keep transforming', 'Keep transforming'],
      ['Crouch', 'C', 'B', 'CROUCH'],
      ['Slide', 'C while sprinting', 'B while sprinting', 'CROUCH while sprinting'],
      ['Roll (flip in the air)', 'Q', 'RB', 'ROLL'],
      ['Climb', 'Move into a green wall', 'Move into a green wall', 'Move into a green wall'],
      ['Grab a ledge', 'Jump at it', 'Jump at it', 'Jump at it'],
      ['Dive / swim up', 'Hold C / hold Space', 'Hold B / hold A', 'Hold CROUCH / JUMP'],
      ['Emotes', '1-8', 'D-pad, R stick click for more', 'Emote'],
      ['Ride the ocelot / pet the dog', 'E (next to them)', 'X', 'RIDE / PET'],
      ['Command: snare what you face; in the air, vine (yank it / grapple a wall); crouched, root launch; sprinting, root wall; otherwise call the ocelot', 'G', 'Tap LB', 'Command'],
      ['Throw the ball (again: back to hand)', 'T', 'LT', 'Throw ball'],
      ['Pick up / put down a crate or ball', 'E next to it', 'X', 'PICK UP / DROP'],
      ['Throw what you are carrying', 'T', 'LT', 'Throw ball'],
      ['Push crates, kick balls', 'Walk into them', 'Walk into them', 'Walk into them'],
      ['Dog trick (next one each press)', 'V', 'Y', 'Dog trick'],
      ['Zipline', 'Jump up and grab the cable; jump to let go', 'A', 'JUMP']
    ],
    'Items: weapons and tools': [
      ['Pick up', 'E', 'X', 'RIDE (the prompt)'],
      ['Use: swing (three in a row combo), shoot, fire, throw the hook, light, photo, shield bash', 'F or left click', 'X (nothing to pick up)', 'USE'],
      ['Aim (bow, slingshot, taser, rope, flashlight, phone) or guard (melee, chains, shield: blocks knocks from the front)', 'Hold right mouse', 'Hold LT', 'Hold AIM'],
      ['Heavy strike from guard; the whip yanks what you aim at; a held chain whirls overhead', 'Use while guarding', 'X while holding LT', 'USE while holding AIM'],
      ['Throw the item in your hand', 'T', 'RB while holding LT', 'Throw item'],
      ['Next item (holsters on back and hips, then empty hands)', 'Tab', 'D-pad right', 'ITEM']
    ],
    'Stretch (power, hands empty)': [
      ['Swing: shoot an arm to a high point (F again or jump to let go, jump keeps the speed)', 'F or left click in the air', 'X in the air', 'USE in the air'],
      ['Stretch punch: knock the nearest thing 2.5-16 m ahead away (an item comes to her hand; close up it is still a kick)', 'F', 'X', 'USE'],
      ['Wrap and bind: keep it held as the punch lands (press again to reel them in)', 'Hold F', 'Hold X', 'Hold USE'],
      ['Aim the stretch: grab and yank what the crosshair is on, or swing from that wall; still aiming when it arrives: fling it', 'Hold right mouse, then F', 'Hold LT, then X', 'Hold AIM, then USE'],
      ['Slingshot: both hands plant ahead, pull back, launch (F again to fire early)', 'C + F', 'B + X', 'CROUCH + USE'],
      ['Spring jump on stretching legs', 'C, then Space', 'B, then A', 'CROUCH, then JUMP'],
      ['Wall-crawl: jump at any wall', 'Space into a wall', 'A into a wall', 'JUMP into a wall'],
      ['Stilts on or off', '`', 'Right stick click', 'Stilts (menu)']
    ],
    'Water, poles and bars': [
      ['Underwater: swim where the camera looks (watch your air)', 'W after diving (C)', 'Stick after diving (B)', 'Thumb after diving'],
      ['Underwater: a strong stroke', 'Q', 'RB', 'ROLL'],
      ['Pole: grab, climb and spin round, leap off', 'Jump at it; WASD; Space', 'A at it; stick; A', 'JUMP at it; thumb; JUMP'],
      ['Bar: catch it, pump the swing, let go and fly', 'Jump up to it; W/S; Space', 'A up to it; stick; A', 'JUMP up to it; thumb; JUMP']
    ],
    'Fighting moves': [
      ['Lock on to the nearest person, creature or drone ahead (again: the next one, or let go)', 'Middle mouse or Caps Lock', 'D-pad up (with someone near)', 'LOCK'],
      ['Locked on: strafe round them', 'WASD', 'Left stick', 'Left thumb'],
      ['Locked on: dodge (untouchable for a moment)', 'Q + a direction', 'RB + a direction', 'ROLL + a direction'],
      ['Locked on, 2 to 5 m away: lunge in and strike', 'F', 'X', 'USE'],
      ['Knocked back: breakfall into a roll', 'Q or Space', 'RB or A', 'ROLL or JUMP']
    ],
    'On the ocelot': [
      ['Steer', 'WASD', 'Left stick', 'Left thumb'],
      ['Gallop / boost', 'Shift', 'RT', 'SPRINT'],
      ['Jump, again to take off', 'Space', 'A', 'UP'],
      ['Climb / swim up', 'Hold Space', 'Hold A', 'Hold UP'],
      ['Dive', 'Hold C', 'Hold B', 'Hold DOWN'],
      ['Dash: pounce, barrel roll, burst', 'Q', 'RB', 'ROLL'],
      ['Ocelot emotes', '1-7', 'D-pad, R stick click for more', 'Emote'],
      ['Get off', 'E', 'X', 'GET OFF']
    ],
    'Pose mode': [
      ['Start / stop', 'P (or Esc to stop)', 'Hold View / B to stop', 'Pose mode / Done'],
      ['Pick a joint', 'Click it, or [ and ]', 'D-pad left and right', 'Tap it, or the arrows'],
      ['Rotate X / Y / Z', 'W S / A D / Q E (Shift: fine)', 'Left stick / LB RB', 'The − and + buttons'],
      ['Next character', 'Tab', 'D-pad up and down', 'The name button'],
      ['Reset the joint', 'Backspace or Space', 'A', 'Reset joint'],
      ['Orbit and zoom', 'Drag, mouse wheel', 'Right stick', 'Drag']
    ],
    'Anywhere': [
      ['Tune panel: sliders for movement and the city', '-', '-', 'Menu, Tune'],
      ['Motion trail (multiple exposure)', 'B', '-', 'Trail'],
      ['Joint names', 'J', '-', 'Joint names'],
      ['Sound on / off', 'M', '-', 'Sound'],
      ['This panel', 'H', 'View', 'Controls'],
      ['Play as the next character', 'K', 'Tap Menu', 'Play as'],
      ['Reset', 'R', 'Hold Menu', 'Reset']
    ],
    'Playing as a creature': [
      ['Move', 'WASD (Shift: faster)', 'Left stick (RT: faster)', 'Left thumb (SPRINT)'],
      ['Jump; eagle: again to fly', 'Space', 'A', 'JUMP'],
      ['Eagle: climb / dive', 'Hold Space / hold C', 'Hold A / hold B', 'Hold JUMP / CROUCH'],
      ['Spider: climb a wall', 'Walk into it', 'Walk into it', 'Walk into it'],
      ['Snake: coil up', 'C', 'B', 'CROUCH'],
      ['Bark, rear up, screech, strike', 'Q', 'RB', 'ROLL']
    ],
    'Command in beast form': [
      ['Spider: web (wrap what it faces, or zip to a wall)', 'G', 'Tap LB', 'Command'],
      ['Eagle: dive and grab, again to drop', 'G', 'Tap LB', 'Command'],
      ['Ocelot: pounce', 'G', 'Tap LB', 'Command'],
      ['Rat: squeeze through fences and gaps', 'G', 'Tap LB', 'Command'],
      ['Snake: constrict', 'G', 'Tap LB', 'Command'],
      ['Shiba: stretchy tail (same as T)', 'G', 'Tap LB', 'Command']
    ],
    'Partial shifts (combine them)': [
      ['Cat legs: higher jumps, faster sprint, soft landings', 'L', 'Hold Y to step through', 'Shift'],
      ['Glide wings: hold jump while falling to glide', 'O, then hold Space', 'Hold Y, then hold A', 'Shift, then hold JUMP'],
      ['Gecko grip: climb any wall, not just green ones', 'I', 'Hold Y', 'Shift'],
      ['Balance tail: rails, sharp sprint turns, hang from bars', 'Y', 'Hold Y', 'Shift'],
      ['Tail hang: in the air under a bar or edge', 'C (jump to flip off, C to drop)', 'B (A to flip off)', 'CROUCH (JUMP to flip off)'],
      ['Order when stepping through', '-', 'Legs, wings, grip, tail, all four, none', 'Legs, wings, grip, tail, all four, none']
    ],
    'Shiba form: the stretchy tail': [
      ['Shoot the tail: grab what you face (jump first to hook a wall or beam instead)', 'T', 'LT', 'Tail'],
      ['Throw what you hold / let go of the hook', 'T again', 'LT again', 'Tail again'],
      ['Squeeze what you hold (crates and beach balls pop)', 'C', 'B', 'SQUEEZE'],
      ['Reel yourself up while hooked', 'Hold Space', 'Hold A', 'Hold JUMP'],
      ['Pump the swing', 'WASD', 'Left stick', 'Left thumb'],
      ['Big tail on / off', 'E', 'X', 'BIG TAIL'],
      ['Big tail: whip round / slam the ground', 'Q / C', 'RB / B', 'ROLL / SQUEEZE']
    ]
  };
  (function buildHelp() {
    let html = '';
    for (const [title, rows] of Object.entries(CONTROLS)) {
      if (title.startsWith('Items') && !MOD.items) continue;
      if (title.startsWith('Stretch') && !MOD.stretch) continue;
      html += '<h2>' + title + '</h2><div class="scroll"><table><thead><tr><th>Action</th><th>Keyboard</th><th>Xbox controller</th><th>Touch</th></tr></thead><tbody>';
      for (const r of rows) html += '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>';
      html += '</tbody></table></div>';
    }
    html += '<h2>Emotes</h2><p><b>On foot:</b> ' + EMOTES.map((e, i) => (i + 1) + ' ' + EMOTE_LABEL[e]).join(' · ') +
      '. On a controller the d-pad gives ' + EMOTES.slice(0, 4).map((e) => EMOTE_LABEL[e]).join(', ') + '.</p>' +
      '<p><b>Ocelot:</b> ' + MEMOTES.map((e, i) => (i + 1) + ' ' + MLABEL[e]).join(' · ') +
      '. Left alone it sits, grooms and lies down by itself, and it shakes off after a swim.</p>' +
      '<p><b>Shiba:</b> follows you, fetches the ball, sits and lies down when you stop, barks, wags, plays when you dance or cheer, and swims.</p>' +
      '<p><b>Dog tricks:</b> ' + TRICKS.map((n) => TRICK_LABEL[n]).join(' · ') + '. Sit and Down hold until you walk away. ' +
      'Get on the ocelot with the Shiba nearby and it rides along behind you.</p>' +
      '<p><b>My pose</b> is whatever you last saved in pose mode for that character.</p>' +
      '<p><b>Shapeshifting:</b> you can turn into a Shiba, a giant spider, a rat, a snake, an eagle and a giant flying ocelot, ' +
      'in that order, and back. Each form moves like the animal: the spider walks up walls, the eagle and the ocelot fly, ' +
      'the rat and the snake are small and swim. Q / RB / ROLL is each form\'s own move: bark, rear up, squeak, strike, screech, roar.</p>' +
      '<p><b>Stretchy tail:</b> as the Shiba, the tail reaches about 11 m (16 m big). The normal tail lifts crates, balls, the snake and the eagle; ' +
      'the big tail lifts anything, even heavy crates and the spider. Heavy things slow you down while you hold them and fly less far when thrown. ' +
      'In the air, or with nothing to grab in front of you, it hooks the nearest wall, tower or beam above, and you swing like a pendulum.</p>' +
      '<p><b>Weight:</b> everyone bumps into everyone by mass. The seesaw north-east of the start tips by what stands on each end: ' +
      'land something heavy on the low end to launch whoever is on the high end. The wrecking ball south of the start never stops swinging.</p>' +
      '<p><b>Creatures:</b> the giant spider wanders the south-west, climbs any wall and rears up if you get close. ' +
      'The eagle circles high above and lands on the towers. The snake lives by the swim channel, coils up, swims, and hisses if you get close.</p>' +
      '<p><b>Things to play with:</b> a crate pyramid north of the start, loose crates beside it, two heavy crates in the south-west, ' +
      'beach balls, a bowling lane in the south-east (pick up the ball and throw it), a domino run, and a trampoline in the north-west.</p>' +
      '<p><button id="bClearGoals" type="button">Clear rings and flags</button></p>';
    $('helpBody').innerHTML = html;
    $('bClearGoals').addEventListener('click', clearGoals);
  })();

  /* ---------------------------------------------------------------- INTERIORS
     Enterable buildings for kit games: kit.interior(spec) and four ready-made ones (apartment, walk-up, shop, subway).
     An interior is a hollow building on a footprint, one or more storeys high:
       walls with door and window openings (doors swing open as she comes near), a ledge under each window outside,
       floor slabs with a stairwell and switchback stairs between storeys (and up onto the roof), partition walls
       with doorways splitting a floor into rooms, and greybox furniture.
     Inside, the camera pulls in and cuts away: walls between the camera and her fade, and the storeys above her
     (their floors, walls, stairs and furniture) are hidden, so she is always in view. */
  const INTERIORS = [], DOORS = [];
  let INSIDE = null;   // the interior the hero is in right now, if any
  const FLOOR_H = 3.2, WALL_T = 0.25;
  // Register a mesh with an interior so the cutaway can fade or hide it (it gets its own material for that).
  function iAdd(I, made, kind, level) {
    const m = made.mesh || made;
    m.material = m.material.clone(); m.material.transparent = true;
    const c = new T.Vector3(); new T.Box3().setFromObject(m).getCenter(c);
    I.meshes.push({ m, kind, level, c });
    return made;
  }
  // A wall along one side of a storey, with openings. along: 'x' or 'z'; fixed: its x (or z) centre line;
  // a, b: where it starts and ends along the axis; gaps: [{ at, w, sill, h }] with at measured from a.
  function iWall(I, along, fixed, a, b, y, h, gaps, level, color, ext) {
    const L = b - a, seg = (s0, s1, y0, hh) => {
      if (s1 - s0 < 0.02 || hh < 0.02) return;
      const mid = a + (s0 + s1) / 2, len = s1 - s0;
      const made = along === 'x' ? box(mid, y0, fixed, len, hh, WALL_T, color) : box(fixed, y0, mid, WALL_T, hh, len, color);
      iAdd(I, made, ext ? 'ext' : 'wall', level);
    };
    let s = 0;
    for (const g of [...gaps].sort((p, q) => p.at - q.at)) {
      const g0 = clamp(g.at - g.w / 2, 0, L), g1 = clamp(g.at + g.w / 2, 0, L);
      seg(s, g0, y, h);
      if (g.sill > 0) seg(g0, g1, y, g.sill);                                    // below a window
      if (g.sill + g.h < h) seg(g0, g1, y + g.sill + g.h, h - g.sill - g.h);      // the lintel above
      s = g1;
    }
    seg(s, L, y, h);
  }
  // A swinging door in a gap: a panel hinged at one side, opening as she comes near. No collider.
  function iDoor(I, along, fixed, a, at, w, y, level) {
    const pivot = new T.Group(), panel = new T.Mesh(new T.BoxGeometry(w - 0.06, 2.12, 0.05), new T.MeshStandardMaterial({ color: WARM, roughness: 0.6, transparent: true }));
    panel.position.set((w - 0.06) / 2, 1.06, 0); panel.castShadow = true;
    pivot.add(panel);
    if (along === 'x') pivot.position.set(a + at - w / 2, y, fixed); else { pivot.position.set(fixed, y, a + at - w / 2); pivot.rotation.y = -Math.PI / 2; }
    pivot.userData.base = pivot.rotation.y;
    scene.add(pivot);
    const centre = along === 'x' ? new T.Vector3(a + at, y + 1, fixed) : new T.Vector3(fixed, y + 1, a + at);
    DOORS.push({ pivot, centre, open: 0 });
    I.meshes.push({ m: panel, kind: 'door', level, c: centre });
  }
  // Greybox furniture: [type, x, z, rot] with rot 0 or 90 (degrees). Every piece is solid.
  const FURNITURE = {
    table: [[0, 0.68, 0, 1.4, 0.06, 0.8], [-0.62, 0, -0.32, 0.06, 0.68, 0.06], [0.62, 0, -0.32, 0.06, 0.68, 0.06], [-0.62, 0, 0.32, 0.06, 0.68, 0.06], [0.62, 0, 0.32, 0.06, 0.68, 0.06]],
    bed: [[0, 0, 0, 1.5, 0.45, 2.0], [0, 0, -0.95, 1.5, 0.9, 0.1]],
    sofa: [[0, 0, 0, 2.0, 0.45, 0.85], [0, 0, -0.35, 2.0, 0.85, 0.2], [-0.92, 0, 0, 0.16, 0.65, 0.85], [0.92, 0, 0, 0.16, 0.65, 0.85]],
    counter: [[0, 0, 0, 2.4, 0.9, 0.6]],
    shelf: [[-0.88, 0, 0, 0.04, 2.0, 0.4], [0.88, 0, 0, 0.04, 2.0, 0.4], [0, 0.02, 0, 1.8, 0.04, 0.4], [0, 0.6, 0, 1.8, 0.04, 0.4], [0, 1.2, 0, 1.8, 0.04, 0.4], [0, 1.8, 0, 1.8, 0.04, 0.4]],
    desk: [[0, 0.72, 0, 1.4, 0.05, 0.7], [-0.6, 0, 0, 0.12, 0.72, 0.6], [0.6, 0, 0, 0.12, 0.72, 0.6]],
    chair: [[0, 0, 0, 0.45, 0.45, 0.45], [0, 0.45, -0.2, 0.45, 0.5, 0.06]],
    fridge: [[0, 0, 0, 0.8, 1.8, 0.7]],
    tub: [[0, 0, 0, 0.75, 0.55, 1.7]],
    toilet: [[0, 0, 0, 0.42, 0.42, 0.6], [0, 0, -0.32, 0.42, 0.8, 0.18]],
    crates: [[0, 0, 0, 0.9, 0.9, 0.9], [0.95, 0, 0.1, 0.9, 0.9, 0.9], [0.45, 0.9, 0.05, 0.9, 0.9, 0.9]],
    bench: [[0, 0, 0, 1.8, 0.45, 0.5]],
    pillar: [[0, 0, 0, 0.6, 5.5, 0.6]]
  };
  function iFurniture(I, type, x, y, z, rot, level) {
    const parts = FURNITURE[type];
    if (!parts) throw new Error('kit furniture: ' + Object.keys(FURNITURE).join(', '));
    const turn = Math.abs(rot || 0) % 180 === 90, out = [];
    for (const [px, py, pz, w, h, d] of parts) {
      const made = turn ? box(x + pz, y + py, z + px, d, h, w, type === 'pillar' ? GREY : WARM) : box(x + px, y + py, z + pz, w, h, d, type === 'pillar' ? GREY : WARM);
      if (I) iAdd(I, made, 'furn', level);
      out.push(made.mesh);
    }
    return out;   // its meshes, e.g. for kit.swapPiece
  }
  // Switchback stairs in a rectangular stairwell [x0, z0, x1, z1] from storey 0 up through `flights` storeys.
  // Its long side is the run; landings 1.2 m deep at both ends stay part of each floor. Flights arrive at alternate
  // ends, so put doorways off the stairwell at both landings (or at the end each storey arrives at).
  function iStairs(I, sw, base, flights, H) {
    const alongX = sw[2] - sw[0] >= sw[3] - sw[1], LAND = 1.2;
    const a0 = alongX ? sw[0] : sw[1], a1 = alongX ? sw[2] : sw[3], c0 = alongX ? sw[1] : sw[0], c1 = alongX ? sw[3] : sw[2];
    const run = a1 - a0 - 2 * LAND, lane = (c1 - c0) / 2;
    for (let i = 0; i < flights; i++) {
      const up = i % 2 === 0, cl = up ? c0 + lane / 2 : c1 - lane / 2, mid = a0 + LAND + run / 2;
      if (alongX) ramp(mid, base + i * H, cl, lane - 0.05, H, run, up ? '+x' : '-x', LIGHT);
      else ramp(cl, base + i * H, mid, lane - 0.05, H, run, up ? '+z' : '-z', LIGHT);
      I.meshes.push({ m: levelMeshes[levelMeshes.length - 1], kind: 'stair', level: i, c: new T.Vector3(alongX ? mid : cl, base + i * H + H / 2, alongX ? cl : mid) });
      levelMeshes[levelMeshes.length - 1].material = levelMeshes[levelMeshes.length - 1].material.clone();
      levelMeshes[levelMeshes.length - 1].material.transparent = true;
    }
    return { alongX, a0: a0 + LAND, a1: a1 - LAND, c0, c1 };   // the hole each upper floor leaves for the flights
  }
  // A floor slab over the footprint with an optional rectangular hole.
  function iSlab(I, x0, z0, x1, z1, y, hole, level, kind) {
    const add = (ax, az, bx, bz) => { if (bx - ax > 0.02 && bz - az > 0.02) iAdd(I, box((ax + bx) / 2, y - 0.2, (az + bz) / 2, bx - ax, 0.2, bz - az, LIGHT), kind || 'slab', level); };
    if (!hole) return add(x0, z0, x1, z1);
    const [hx0, hz0, hx1, hz1] = hole;
    add(x0, z0, x1, hz0); add(x0, hz1, x1, z1); add(x0, hz0, hx0, hz1); add(hx1, hz0, x1, hz1);
  }
  /* kit.interior(spec): spec fields (positions in metres, world space; faces 'n' (+z), 's' (-z), 'e' (+x), 'w' (-x);
     `at` is measured along the face from its west or south end):
       x0, z0, x1, z1   the footprint;   y: base height (default 0);   floors: storeys (default 1);   floorH (default 3.2)
       doors:     [[face, at, width?]]            ground-floor doorways to the outside
       windows:   [[face, at, floor?, width?]]    window openings (floor index, or leave it out for every storey)
       ledges:    true for a ledge under every window outside
       stairs:    [x0, z0, x1, z1] a stairwell (at least 2.4 x 5 m) with switchback stairs up every storey and onto the roof
       walls:     [[ax, az, bx, bz, floor, [doorAt, ...]]]  partition walls (axis-aligned) with doorways
       furniture: [[type, x, z, floor?, rot?]]    table, bed, sofa, counter, shelf, desk, chair, fridge, tub, toilet, crates, bench, pillar
       openings:  [[face, at, width, sill, height, floor?]]  any other hole in an outside wall
       roof:      false for no roof slab;   parapet: roof wall height (default 0.5);   swingDoors: false for open doorways
       color:     wall colour */
  function kitInterior(spec) {
    const sp = Object.assign({ y: 0, floors: 1, floorH: FLOOR_H, doors: [], windows: [], ledges: false, walls: [], furniture: [], roof: true, parapet: 0.5, swingDoors: true, color: GREY }, spec);
    const { x0, z0, x1, z1, y, floors, floorH: H } = sp;
    const I = { x0, z0, x1, z1, y, floors, H, meshes: [], name: sp.name || 'interior' };
    INTERIORS.push(I);
    const stair = sp.stairs ? iStairs(I, sp.stairs, y, sp.roof ? floors : floors - 1, H) : null;
    const hole = stair ? (stair.alongX ? [stair.a0, stair.c0, stair.a1, stair.c1] : [stair.c0, stair.a0, stair.c1, stair.a1]) : null;
    const faces = { s: ['x', z0 + WALL_T / 2, x0, x1], n: ['x', z1 - WALL_T / 2, x0, x1], w: ['z', x0 + WALL_T / 2, z0, z1], e: ['z', x1 - WALL_T / 2, z0, z1] };
    for (let f = 0; f < floors; f++) {
      const fy = y + f * H, wh = H - (f < floors - 1 || sp.roof ? 0.2 : 0);
      for (const [face, [along, fixed, a, b]] of Object.entries(faces)) {
        const gaps = [];
        if (f === 0) for (const [df, at, w] of sp.doors) if (df === face) gaps.push({ at, w: w || 1.1, sill: 0, h: 2.2, door: true });
        for (const [wf, at, fl, w] of sp.windows) if (wf === face && (fl === undefined || fl === null || fl === f)) gaps.push({ at, w: w || 1.2, sill: 0.9, h: 1.2 });
        for (const [of, at, w, sill, h, fl] of sp.openings || []) if (of === face && (fl || 0) === f) gaps.push({ at, w, sill: sill || 0, h, open: true });
        iWall(I, along, fixed, a, b, fy, wh, gaps, f, sp.color, true);
        for (const g of gaps) {
          if (g.door && sp.swingDoors) iDoor(I, along, fixed + (face === 's' || face === 'w' ? 0 : 0), a, g.at, g.w, fy, f);
          if (!g.door && !g.open && sp.ledges) {   // a ledge outside, under the window
            const out = face === 's' || face === 'w' ? -1 : 1, lx = along === 'x' ? a + g.at : fixed + out * (WALL_T / 2 + 0.17), lz = along === 'x' ? fixed + out * (WALL_T / 2 + 0.17) : a + g.at;
            iAdd(I, box(lx, fy + g.sill - 0.15, lz, along === 'x' ? g.w + 0.4 : 0.34, 0.15, along === 'x' ? 0.34 : g.w + 0.4, LIGHT), 'ext', f);
          }
        }
      }
      if (f > 0) iSlab(I, x0, z0, x1, z1, fy, hole, f);
      for (const [ax, az, bx, bz, wf, doorsAt] of sp.walls) {
        if ((wf || 0) !== f) continue;
        const alongX = Math.abs(bx - ax) >= Math.abs(bz - az);
        const gaps = (doorsAt || []).map((at) => ({ at, w: 1.0, sill: 0, h: 2.2, door: true }));
        if (alongX) iWall(I, 'x', az, Math.min(ax, bx), Math.max(ax, bx), fy, wh, gaps, f, LIGHT, false);
        else iWall(I, 'z', ax, Math.min(az, bz), Math.max(az, bz), fy, wh, gaps, f, LIGHT, false);
        if (sp.swingDoors) for (const g of gaps) iDoor(I, alongX ? 'x' : 'z', alongX ? az : ax, alongX ? Math.min(ax, bx) : Math.min(az, bz), g.at, g.w, fy, f);
      }
    }
    for (const [type, fx, fz, fl, rot] of sp.furniture) iFurniture(I, type, fx, y + (fl || 0) * H, fz, rot, fl || 0);
    if (sp.roof) {
      const top = y + floors * H;
      iSlab(I, x0, z0, x1, z1, top, hole, floors, 'roof');
      if (sp.parapet > 0) {
        const t = 0.25, ph = sp.parapet;
        for (const b of [box((x0 + x1) / 2, top, z0 + t / 2, x1 - x0, ph, t, DARK), box((x0 + x1) / 2, top, z1 - t / 2, x1 - x0, ph, t, DARK),
                         box(x0 + t / 2, top, (z0 + z1) / 2, t, ph, z1 - z0 - 2 * t, DARK), box(x1 - t / 2, top, (z0 + z1) / 2, t, ph, z1 - z0 - 2 * t, DARK)]) iAdd(I, b, 'roof', floors);
      }
    }
    return I;
  }
  // The cutaway and the doors, every frame.
  function updateInteriors(dt) {
    const h = P.form !== 'human' && P.formCr ? P.formCr.pos : riding ? M.pos : P.pos;
    INSIDE = INTERIORS.find((I) => h.x > I.x0 + 0.05 && h.x < I.x1 - 0.05 && h.z > I.z0 + 0.05 && h.z < I.z1 - 0.05 && h.y > I.y - 0.6 && h.y < I.y + I.floors * I.H - 0.3) || null;
    const camPos = camera.position;
    for (const I of INTERIORS) {
      const inside = I === INSIDE;
      if (I.model) I.model.visible = !inside;
      const level = inside ? Math.floor((h.y - I.y + 0.6) / I.H) : 99;
      const tx = camPos.x - h.x, tz = camPos.z - h.z, tl = Math.hypot(tx, tz) || 1;
      for (const e of I.meshes) {
        let hide = false, fade = false;
        if (inside) {
          if (e.level > level) hide = true;   // everything above her storey
          else if (e.level === level && (e.kind === 'ext' || e.kind === 'wall' || e.kind === 'door' || e.kind === 'furn')) {
            const dx = e.c.x - h.x, dz = e.c.z - h.z, along = (dx * tx + dz * tz) / tl, lat = Math.abs(dx * tz - dz * tx) / tl;
            fade = along > 0.4 && lat < 3.5 + along * 0.5;   // between her and the camera
          }
        }
        e.m.visible = !hide;
        e.m.userData.cut = hide || fade;
        if (e.m.userData.swapped) {   // replaced by a model (kit.swapPiece)
          if (I.model) e.m.visible = inside && !hide;   // a whole-building model: the grey rooms show only from inside
          else { e.m.visible = false; if (e.m.userData.swapModel) e.m.userData.swapModel.visible = !hide; }
        }
        const want = fade ? 0.12 : 1;
        e.m.material.opacity = damp(e.m.material.opacity, want, 10, dt);
        e.m.material.depthWrite = e.m.material.opacity > 0.9;
      }
    }
    for (const d of DOORS) {   // swing open when she (or anyone she is playing) comes near
      const near = Math.hypot(h.x - d.centre.x, h.z - d.centre.z) < 1.8 && Math.abs(h.y + 1 - d.centre.y) < 1.6;
      d.open = damp(d.open, near ? 1 : 0, 6, dt);
      d.pivot.rotation.y = d.pivot.userData.base + d.open * 1.45;
    }
  }
  // Pits: holes in the city floor for anything below street level (the subway). The floor is rebuilt round them.
  function addPit(x0, z0, x1, z1) {
    PITS.push({ x0: Math.floor(x0), z0: Math.floor(z0), x1: Math.ceil(x1), z1: Math.ceil(z1) });
    const old = levelMeshes.find((m) => m.userData.floor);
    if (old) { scene.remove(old); levelMeshes.splice(levelMeshes.indexOf(old), 1); old.geometry.dispose(); }
    buildFloor();
  }

  // Ready-made interiors (x, z: the south-west corner of the footprint).
  function presetApartment(x, z) {   // two storeys: a lobby with the stairs, and a flat upstairs (its door opens off the
    // stair landing) with a window onto a fire escape
    const I = kitInterior({ name: 'apartment', x0: x, z0: z, x1: x + 12, z1: z + 9, floors: 2, stairs: [x + 0.3, z + 0.3, x + 2.9, z + 8.7], ledges: true,
      doors: [['s', 1.6]], windows: [['s', 6, 1], ['s', 9.5, 1], ['e', 4.5, 1], ['n', 10.8, 1], ['s', 7], ['e', 4.5, 0]],
      walls: [[x + 3.1, z, x + 3.1, z + 9, 1, [8.1]], [x + 8.2, z + 4.6, x + 8.2, z + 9, 1, [2.2]], [x + 8.2, z + 4.6, x + 12, z + 4.6, 1, [1.9]], [x + 3.1, z + 4.6, x + 6, z + 4.6, 1, []]],
      furniture: [['sofa', x + 5.6, z + 1.4, 1, 0], ['table', x + 6.4, z + 3.2, 1, 0], ['counter', x + 6.8, z + 8.4, 1, 0], ['fridge', x + 5.2, z + 8.35, 1, 0],
                  ['bed', x + 10.4, z + 7.6, 1, 90], ['tub', x + 11.2, z + 2.6, 1, 0], ['toilet', x + 9.2, z + 0.7, 1, 0], ['bench', x + 7, z + 1, 0, 0]] });
    fireEscape('apartment fire escape', x + 5, z + 9, 'n', 2);
    return I;
  }
  function presetWalkUp(x, z, floors) {   // a walk-up: stairs at one end, a corridor, two rooms a storey, the roof on top
    floors = floors || 4;
    const walls = [], furniture = [];
    for (let f = 0; f < floors; f++) {
      walls.push([x + 10.7, z, x + 10.7, z + 10, f, [0.9, 9.1]], [x, z + 5, x + 10.7, z + 5, f, [8]]);   // doorways at both stair landings (flights arrive at alternate ends)
      furniture.push(['desk', x + 3, z + 1.2, f, 0], ['bed', x + 2, z + 8, f, 90], ['shelf', x + 7, z + 9.5, f, 0]);
    }
    const windows = [];
    for (const at of [2.5, 6.5]) windows.push(['s', at], ['n', at]);
    return kitInterior({ name: 'walk-up', x0: x, z0: z, x1: x + 14, z1: z + 10, floors, stairs: [x + 11, z + 0.3, x + 13.7, z + 9.7], ledges: true,
      doors: [['s', 12.3]], windows, walls, furniture });
  }
  function presetShop(x, z) {   // a corner shop: a glass front, a counter, aisles of shelves, a back room with a door to the alley
    const furniture = [['counter', x + 9.6, z + 2, 0, 90]];
    for (const ax of [2.5, 5, 7.5]) furniture.push(['shelf', x + ax, z + 3.5, 0, 90], ['shelf', x + ax, z + 5.4, 0, 90]);
    furniture.push(['crates', x + 2, z + 8, 0, 0], ['crates', x + 9.5, z + 8.2, 0, 0]);
    return kitInterior({ name: 'shop', x0: x, z0: z, x1: x + 12, z1: z + 10, floors: 1, doors: [['s', 6], ['n', 6]],
      windows: [['s', 2.5, 0, 3], ['s', 9.5, 0, 3]], walls: [[x, z + 7, x + 12, z + 7, 0, [3]]], furniture, color: 0x8fa6ba });
  }
  function presetSubway(x, z, length) {   // stairs down from the street to a platform under it, with a track trench and pillars
    const L = length || 30, D = 5.5, Wd = 9;
    addPit(x, z, x + L, z + Wd);
    const sz0 = z + 5.6, sz1 = z + 8.4;
    const I = kitInterior({ name: 'subway', x0: x, z0: z, x1: x + L, z1: z + Wd, y: -D, floors: 1, floorH: D, roof: false, swingDoors: false, color: DARK,
      openings: [['e', (sz0 + sz1) / 2 - z, sz1 - sz0, 0, D]] });   // where the stairs come down from the street
    // the floor down there, lower along the tracks
    iAdd(I, box(x + L / 2, -D - 0.3, z + (Wd + 3.2) / 2, L, 0.3, Wd - 3.2, LIGHT), 'slab', 0);
    iAdd(I, box(x + L / 2, -D - 1.5, z + 1.6, L, 0.3, 3.2, GREY), 'slab', 0);
    iAdd(I, box(x + L / 2, -D - 1.5, z + 3.2, L, 1.2, 0.15, DARK), 'wall', 0);   // the platform edge
    for (const rz of [0.9, 2.3]) iAdd(I, box(x + L / 2, -D - 1.2, z + rz, L, 0.12, 0.1, 0x6d737a), 'furn', 0);   // rails
    for (let px = x + 4; px < x + L - 2; px += 6) iFurniture(I, 'pillar', px, -D, z + 5.2, 0, 0);
    for (let bx = x + 7; bx < x + L - 4; bx += 6) iFurniture(I, 'bench', bx, -D, z + 7.6, 0, 0);
    // stairs from the street at the east end, and the street over the rest of it
    const sx0 = x + L - 9;
    ramp(x + L - 4.5, -D, (sz0 + sz1) / 2, sz1 - sz0, D, 9, '+x', LIGHT);   // up to street level at the east edge
    I.meshes.push({ m: levelMeshes[levelMeshes.length - 1], kind: 'stair', level: 0, c: new T.Vector3(x + L - 4.5, -D / 2, (sz0 + sz1) / 2) });
    const cover = (ax, az, bx, bz) => iAdd(I, box((ax + bx) / 2, -0.3, (az + bz) / 2, bx - ax, 0.3, bz - az, 0x8c9299), 'slab', 1);
    cover(x, z, x + L, sz0); cover(x, sz1, x + L, z + Wd); cover(x, sz0, sx0, sz1);
    // a low wall round the stairs up top, so nobody walks into the hole
    for (const b of [box(sx0 + 4.5, 0, sz0 - 0.1, 9, 1, 0.2, DARK), box(sx0 + 4.5, 0, sz1 + 0.1, 9, 1, 0.2, DARK), box(sx0 - 0.1, 0, (sz0 + sz1) / 2, 0.2, 1, sz1 - sz0 + 0.4, DARK)]) iAdd(I, b, 'roof', 1);
    // the entrance canopy at street level
    for (const b of [box(x + L + 0.4, 0, sz0 - 0.1, 0.15, 2.6, 0.15, DARK), box(x + L + 0.4, 0, sz1 + 0.1, 0.15, 2.6, 0.15, DARK), box(x + L - 0.6, 2.6, (sz0 + sz1) / 2, 2.4, 0.15, sz1 - sz0 + 0.6, LIGHT)]) iAdd(I, b, 'roof', 1);
    I.floors = 1; I.H = D;
    return I;
  }
  /* ---------------------------------------------------------------- ITEMS
     Weapons and tools as small skeletons, drawn like everything else: joints and bones, nothing more. Each item has
     grips (where her hands lock on), sockets (tip, muzzle, nock) and, where it bends, moving joints: the baton
     telescopes, the bow's limbs flex as the string draws, chains and nunchucks swing on physics. Real art goes on later
     the way characters do, by joint names.
       Pick up: E / X / the prompt.  Use: F / left click / X (nothing to pick up) / USE.  Aim or guard (hold):
       right mouse / LT / AIM.  Throw it: T / RB while aiming / Throw.  Next item (holsters): Tab / d-pad right / ITEM.
     One item in hand; the rest ride in holsters on her back and hips, or in a pocket. She drops them all to change
     shape and gathers them again when she comes back as herself nearby. Heavy items swing slower and hit harder. */
  const ITEM_MAT = { joint: new T.MeshStandardMaterial({ color: 0x2ec4b6, roughness: 0.45 }), bone: new T.MeshStandardMaterial({ color: 0xdfe3e6, roughness: 0.55 }),
    string: new T.MeshStandardMaterial({ color: 0xffd166, roughness: 0.6 }) };
  const IGEO = { ball: new T.SphereGeometry(1, 10, 8), bone: new T.CylinderGeometry(1, 1, 1, 6) };
  const UPV = new T.Vector3(0, 1, 0);
  /* Item definitions, in the hand's frame with the main grip at the origin: +z runs out of the thumb side of her fist
     (forward with the arm hanging), +y back up toward her elbow, x across the palm. joints: [name, parent, [x, y, z], radius].
     kind: melee | bow | gun | shield | rope | light | phone | chain.  hand: 'R' or 'L'.  aim: the axis that points at
     what she aims at; up: the axis kept upright while aiming.  grip2: a joint for the other hand.  tip: where hits land.
     holster: back | hip | pocket.  mass in kg. */
  const ITEM_TYPES = {
    baton: { name: 'Baton', kind: 'melee', hand: 'R', mass: 0.6, holster: 'hip', thick: 0.011, tip: 'tip', aim: [0, 0, 1], up: [0, 1, 0],
      joints: [['butt', null, [0, 0, -0.07], 0.016], ['grip', null, [0, 0, 0], 0.014], ['seg1', 'grip', [0, 0, 0.2], 0.012], ['seg2', 'seg1', [0, 0, 0.17], 0.01], ['tip', 'seg2', [0, 0, 0.15], 0.014]],
      bonePairs: [['butt', 'grip']], telescope: ['seg1', 'seg2', 'tip'] },
    crowbar: { name: 'Crowbar', kind: 'melee', hand: 'R', mass: 1.6, holster: 'back', thick: 0.012, tip: 'claw', aim: [0, 0, 1], up: [0, 1, 0], grip2: 'grip2',
      joints: [['heel', null, [0, 0.01, -0.12], 0.014], ['grip', null, [0, 0, 0], 0.012], ['grip2', null, [0, 0, -0.09], 0.011], ['bend', 'grip', [0, 0, 0.5], 0.014],
        ['claw', 'bend', [0, 0.05, 0.07], 0.016], ['clawTip', 'claw', [0, 0.06, -0.01], 0.01]], bonePairs: [['heel', 'grip']] },
    bat: { name: 'Bat', kind: 'melee', hand: 'R', mass: 0.95, holster: 'back', thick: 0.016, tip: 'end', aim: [0, 0, 1], up: [0, 1, 0], grip2: 'grip2',
      joints: [['knob', null, [0, 0, -0.14], 0.022], ['grip2', null, [0, 0, -0.08], 0.014], ['grip', null, [0, 0, 0], 0.014], ['taper', 'grip', [0, 0, 0.3], 0.02],
        ['barrel', 'taper', [0, 0, 0.22], 0.032], ['end', 'barrel', [0, 0, 0.12], 0.032]], bonePairs: [['knob', 'grip']] },
    pipe: { name: 'Pipe', kind: 'melee', hand: 'R', mass: 2.2, holster: 'back', thick: 0.017, tip: 'end', aim: [0, 0, 1], up: [0, 1, 0], grip2: 'grip2',
      joints: [['cap', null, [0, 0, -0.12], 0.022], ['grip2', null, [0, 0, -0.07], 0.017], ['grip', null, [0, 0, 0], 0.017], ['joint', 'grip', [0, 0, 0.38], 0.024], ['end', 'joint', [0, 0, 0.3], 0.026]],
      bonePairs: [['cap', 'grip']] },
    bow: { name: 'Compound bow', kind: 'bow', hand: 'L', mass: 1.8, holster: 'back', thick: 0.012, tip: 'nock', aim: [0, -1, 0], up: [0, 0, 1], draw: 0.55, power: 32,
      joints: [['riser', null, [0, 0, 0], 0.018], ['upper', 'riser', [0, 0.02, 0.17], 0.015], ['upperLimb', 'upper', [0, 0.07, 0.2], 0.012], ['camTop', 'upperLimb', [0, 0.05, 0.08], 0.022],
        ['lower', 'riser', [0, 0.02, -0.17], 0.015], ['lowerLimb', 'lower', [0, 0.07, -0.2], 0.012], ['camBottom', 'lowerLimb', [0, 0.05, -0.08], 0.022],
        ['nock', 'riser', [0, 0.25, 0], 0.012], ['sight', 'riser', [0.01, -0.06, 0.06], 0.008]],
      strings: [['camTop', 'nock'], ['nock', 'camBottom']], flex: [['upper', 1], ['lower', -1]] },
    slingshot: { name: 'Slingshot', kind: 'bow', hand: 'L', mass: 0.3, holster: 'hip', thick: 0.01, tip: 'pouch', aim: [0, -1, 0], up: [0, 0, 1], draw: 0.4, power: 22, ammo: 'stone',
      joints: [['grip', null, [0, 0, 0], 0.013], ['yoke', 'grip', [0, 0, 0.07], 0.013], ['forkL', 'yoke', [0.045, -0.01, 0.07], 0.01], ['forkR', 'yoke', [-0.045, -0.01, 0.07], 0.01],
        ['pouch', 'grip', [0, 0.05, 0.13], 0.016]], strings: [['forkL', 'pouch'], ['pouch', 'forkR']] },
    taser: { name: 'Taser', kind: 'gun', hand: 'R', mass: 0.5, holster: 'hip', thick: 0.012, tip: 'muzzle', aim: [0, -1, 0], up: [0, 0, 1], range: 8, reload: 2,
      joints: [['grip', null, [0, 0, 0], 0.014], ['top', 'grip', [0, 0.01, 0.06], 0.013], ['muzzle', 'top', [0, -0.15, 0.01], 0.016], ['trigger', 'grip', [0, -0.03, 0.03], 0.008]] },
    shield: { name: 'Riot shield', kind: 'shield', hand: 'L', mass: 3.5, holster: 'back', thick: 0.01, tip: 'top', aim: [1, 0, 0], up: [0, 0, 1],
      joints: [['grip', null, [0, 0, 0], 0.014], ['strap', 'grip', [0.02, 0.22, 0], 0.012], ['mid', 'grip', [0.07, 0.14, 0], 0.012],
        ['top', 'mid', [0, 0, 0.42], 0.014], ['bottom', 'mid', [0, 0, -0.42], 0.014],
        ['tl', 'top', [0, 0.28, 0], 0.016], ['tr', 'top', [0, -0.28, 0], 0.016], ['bl', 'bottom', [0, 0.28, 0], 0.016], ['br', 'bottom', [0, -0.28, 0], 0.016],
        ['ml', 'mid', [0, 0.28, 0], 0.012], ['mr', 'mid', [0, -0.28, 0], 0.012]],
      bonePairs: [['tl', 'ml'], ['ml', 'bl'], ['tr', 'mr'], ['mr', 'br'], ['bl', 'br'], ['tl', 'tr']] },
    rope: { name: 'Rope and hook', kind: 'rope', hand: 'R', mass: 1.2, holster: 'hip', thick: 0.008, tip: 'hook', aim: [0, 0, 1], up: [0, 1, 0], range: 14, links: 10, linkLen: 0.12,
      joints: [['grip', null, [0, 0, 0], 0.014], ['hook', null, [0, 0, 0], 0.02], ['prongA', 'hook', [0.05, 0, 0.04], 0.01], ['prongB', 'hook', [-0.05, 0, 0.04], 0.01], ['prongC', 'hook', [0, 0.05, 0.04], 0.01]] },
    flashlight: { name: 'Flashlight', kind: 'light', hand: 'R', mass: 0.4, holster: 'hip', thick: 0.014, tip: 'lens', aim: [0, 0, 1], up: [0, 1, 0],
      joints: [['tail', null, [0, 0, -0.07], 0.015], ['grip', null, [0, 0, 0], 0.015], ['head', 'grip', [0, 0, 0.12], 0.022], ['lens', 'head', [0, 0, 0.04], 0.026]], bonePairs: [['tail', 'grip']] },
    phone: { name: 'Phone', kind: 'phone', hand: 'R', mass: 0.2, holster: 'pocket', thick: 0.006, tip: 'lens', aim: [-1, 0, 0], up: [0, 0, 1],
      joints: [['grip', null, [0, 0, 0], 0.008], ['c1', 'grip', [0, 0.0, 0.08], 0.008], ['c2', 'grip', [0, 0, -0.07], 0.008], ['c3', 'c1', [0, 0.07, 0], 0.008], ['c4', 'c2', [0, 0.07, 0], 0.008], ['lens', 'c1', [-0.006, 0.015, -0.015], 0.006]],
      bonePairs: [['c3', 'c4']] },
    chain: { name: 'Chain', kind: 'chain', hand: 'R', mass: 1.4, holster: 'hip', thick: 0.008, tip: null, aim: [0, 0, 1], up: [0, 1, 0], links: 12, linkLen: 0.085, linkR: 0.014,
      joints: [['grip', null, [0, 0, 0], 0.016], ['ring', 'grip', [0, 0, 0.05], 0.014]] },
    nunchucks: { name: 'Nunchucks', kind: 'chain', hand: 'R', mass: 0.7, holster: 'hip', thick: 0.014, tip: null, aim: [0, 0, 1], up: [0, 1, 0], links: 3, linkLen: 0.04, linkR: 0.01, stick: 0.3,
      joints: [['butt', null, [0, 0, -0.08], 0.017], ['grip', null, [0, 0, 0], 0.015], ['ring', 'grip', [0, 0, 0.22], 0.015]], bonePairs: [['butt', 'grip']] },
    whip: { name: 'Cable whip', kind: 'chain', hand: 'R', mass: 0.8, holster: 'hip', thick: 0.012, tip: null, aim: [0, 0, 1], up: [0, 1, 0], links: 18, linkLen: 0.15, linkR: 0.008, lash: true,
      joints: [['grip', null, [0, 0, 0], 0.016], ['ring', 'grip', [0, 0, 0.18], 0.014]] }
  };
  const ITEMS = { list: [], world: [], carried: [], hand: null, act: null, aim: 0, aiming: false, guard: 0, combo: 0, comboT: 0, cd: 0, shots: [], hooks: [], pile: null,
    useFns: [], flash: 0, light: null, grapple: null, stow: false };
  const vI = new T.Vector3(), vJ = new T.Vector3(), vK = new T.Vector3(), qI = new T.Quaternion(), qJ = new T.Quaternion(), mI = new T.Matrix4(), mJ = new T.Matrix4();

  // ---------- building an item's skeleton
  function placeBone(mesh, a, b, r) {   // a bone mesh from a to b (vectors in the same space)
    const d = vI.subVectors(b, a), len = d.length();
    mesh.visible = len > 1e-4;
    if (!mesh.visible) return;
    mesh.position.copy(a).addScaledVector(d, 0.5);
    mesh.quaternion.setFromUnitVectors(UPV, d.multiplyScalar(1 / len));
    mesh.scale.set(r, len, r);
  }
  function makeItem(type) {
    const def = ITEM_TYPES[type];
    if (!def) throw new Error('kit item: ' + Object.keys(ITEM_TYPES).join(', '));
    const root = new T.Group(), J = {}, bones = [];
    root.name = 'item:' + type;
    for (const [name, parent, pos, r] of def.joints) {
      const g = new T.Group(); g.name = name; g.position.set(...pos); g.userData.rest = g.position.clone();
      (parent ? J[parent] : root).add(g); J[name] = g;
      const ball = new T.Mesh(IGEO.ball, ITEM_MAT.joint); ball.scale.setScalar(r); ball.castShadow = true; g.add(ball);
      if (parent) { const b = new T.Mesh(IGEO.bone, ITEM_MAT.bone); b.castShadow = true; J[parent].add(b); bones.push({ mesh: b, a: J[parent], b: g, local: true }); }
    }
    for (const [a, b] of def.bonePairs || []) { const m = new T.Mesh(IGEO.bone, ITEM_MAT.bone); m.castShadow = true; root.add(m); bones.push({ mesh: m, a: J[a], b: J[b] }); }
    const strings = (def.strings || []).map(([a, b]) => { const m = new T.Mesh(IGEO.bone, ITEM_MAT.string); root.add(m); return { mesh: m, a: J[a], b: J[b] }; });
    const it = { type, def, root, J, bones, strings, state: 'world', pos: new T.Vector3(), vel: new T.Vector3(), spin: new T.Vector3(), rot: new T.Euler(0, 0, 0, 'YXZ'),
      grounded: false, ext: def.telescope ? 0 : 1, draw: 0, light: false, cd: 0, id: ITEMS.list.length };
    if (def.kind === 'chain' || def.kind === 'rope') makeChain(it);
    scene.add(root);
    ITEMS.list.push(it);
    refreshItem(it);
    return it;
  }
  // Bones follow their joints (the baton telescopes, the bow string moves with the nock).
  function refreshItem(it) {
    it.root.updateMatrixWorld(true);
    if (it.def.telescope) {   // segments slide inside each other
      const e = 0.18 + 0.82 * it.ext;
      for (const n of it.def.telescope) it.J[n].position.copy(it.J[n].userData.rest).multiplyScalar(e);
    }
    for (const b of it.bones) {
      if (b.local) placeBone(b.mesh, vJ.set(0, 0, 0), b.b.position, it.def.thick);
      else placeBone(b.mesh, b.a.getWorldPosition(vJ).applyMatrix4(mI.copy(it.root.matrixWorld).invert()), b.b.getWorldPosition(vK).applyMatrix4(mI), it.def.thick);
    }
    for (const s of it.strings) {
      it.root.updateMatrixWorld(true);
      mI.copy(it.root.matrixWorld).invert();
      placeBone(s.mesh, s.a.getWorldPosition(vJ).applyMatrix4(mI), s.b.getWorldPosition(vK).applyMatrix4(mI), 0.003);
    }
  }
  // ---------- chains (chain, nunchucks, whip, rope): links on verlet physics, pinned to the ring joint
  function makeChain(it) {
    const d = it.def, n = d.links + (d.stick ? 2 : 0) + 1;
    it.pts = []; it.prev = [];
    for (let i = 0; i < n; i++) { it.pts.push(new T.Vector3(0, -100, 0)); it.prev.push(new T.Vector3(0, -100, 0)); }
    it.lens = [];
    for (let i = 0; i < n - 1; i++) it.lens.push(d.stick && i >= n - 3 ? (i === n - 2 ? d.stick : d.linkLen) : d.linkLen);
    if (d.stick) it.lens[n - 2] = d.stick;   // the last segment is the second nunchuck stick
    it.cg = new T.Group(); it.cg.userData.dynamic = true; scene.add(it.cg);
    it.cBalls = it.pts.map((p, i) => { const m = new T.Mesh(IGEO.ball, ITEM_MAT.joint); m.scale.setScalar(i === n - 1 ? (d.stick ? 0.017 : d.linkR * 1.6) : d.linkR); m.castShadow = true; it.cg.add(m); return m; });
    it.cBones = it.lens.map((l, i) => { const m = new T.Mesh(IGEO.bone, ITEM_MAT.bone); m.castShadow = true; it.cg.add(m); return m; });
    it.settled = false;
  }
  function chainAnchor(it, out) { return (it.J.ring || it.J.hook || it.J.grip).getWorldPosition(out); }
  function stepChain(it, dt, opts) {
    const P0 = chainAnchor(it, vK), n = it.pts.length;
    if (!it.settled || it.pts[0].y < -50) { for (let i = 0; i < n; i++) { it.pts[i].set(P0.x, P0.y - i * 0.05, P0.z); it.prev[i].copy(it.pts[i]); } it.settled = true; }
    const g = 9.8 * dt * dt, damping = 0.985;
    for (let i = 1; i < n; i++) {
      const p = it.pts[i], q = it.prev[i], vx = (p.x - q.x) * damping, vy = (p.y - q.y) * damping, vz = (p.z - q.z) * damping;
      q.copy(p); p.x += vx; p.y += vy - g; p.z += vz;
    }
    if (opts && opts.whirl) {   // spun overhead: the links pulled round in a flat circle
      const R = it.lens.reduce((a, b) => a + b, 0) * 0.9, ang = opts.whirl;
      for (let i = 1; i < n; i++) {
        const f = i / (n - 1), a = ang - f * 0.9;
        vJ.set(P0.x + Math.cos(a) * R * f, P0.y + 0.05 * f, P0.z + Math.sin(a) * R * f);
        it.pts[i].lerp(vJ, 0.35);
      }
    }
    it.prev[0].copy(it.pts[0]); it.pts[0].copy(P0);
    for (let k = 0; k < 8; k++) {
      for (let i = 0; i < n - 1; i++) {
        const a = it.pts[i], b = it.pts[i + 1], d = vJ.subVectors(b, a), l = d.length() || 1e-6, diff = (l - it.lens[i]) / l;
        if (i === 0) b.addScaledVector(d, -diff);
        else { a.addScaledVector(d, diff * 0.5); b.addScaledVector(d, -diff * 0.5); }
      }
    }
    // the floor and walls stop the links
    for (let i = 1; i < n; i++) {
      const p = it.pts[i];
      const gy = groundBelow({ pos: p }, 0, 0.3) + 0.012;
      if (p.y < gy) { p.y = gy; it.prev[i].x = lerp(it.prev[i].x, p.x, 0.3); it.prev[i].z = lerp(it.prev[i].z, p.z, 0.3); }
      if (insideSolid(p.x, p.y, p.z)) { p.x = it.prev[i].x; p.z = it.prev[i].z; }
    }
    drawChain(it);
  }
  function drawChain(it) {
    const n = it.pts.length;
    for (let i = 0; i < n; i++) it.cBalls[i].position.copy(it.pts[i]);
    for (let i = 0; i < n - 1; i++) placeBone(it.cBones[i], it.pts[i], it.pts[i + 1], it.def.stick && i === n - 2 ? 0.014 : it.def.thick * 0.6);
  }
  const chainTipSpeed = (it, dt) => it.pts ? vJ.subVectors(it.pts[it.pts.length - 1], it.prev[it.pts.length - 1]).length() / Math.max(dt, 1e-4) : 0;

  // ---------- where items sit: hand, holster, world
  // Holsters, in their joint's frame (x her left, y up, z forward): where the item's middle (back) or grip (hips,
  // pocket) sits, which way its long axis runs and which way its flat side faces.
  const HOLSTER = {
    back0: { joint: 'spine3', at: [0.0, 0.0, -0.17], long: [0.5, -1, 0], face: [0, 0, -1], centre: true },
    back1: { joint: 'spine3', at: [0.0, 0.0, -0.21], long: [-0.5, -1, 0], face: [0, 0, -1], centre: true },
    hipR: { joint: 'pelvisSideR', at: [-0.11, 0.02, 0.01], long: [0, -1, 0.3], face: [-1, 0, 0] },
    hipL: { joint: 'pelvisSideL', at: [0.11, 0.02, 0.01], long: [0, -1, 0.3], face: [1, 0, 0] },
    pocket: { joint: 'pelvisSideR', at: [-0.09, -0.06, 0.07], long: [0, -1, 0], face: [0, 0, 1] }
  };
  const itemLong = (d) => d.long || (d.kind === 'gun' ? [0, -1, 0] : [0, 0, 1]);
  const itemFace = (d) => d.face || (d.kind === 'shield' || d.kind === 'phone' ? [1, 0, 0] : d.kind === 'gun' ? [0, 0, 1] : [0, 1, 0]);
  function itemMid(it) {   // the middle of the item along its long axis, in its own frame
    const L = new T.Vector3(...itemLong(it.def)).normalize();
    let lo = Infinity, hi = -Infinity;
    it.root.updateMatrixWorld(true);
    const inv = it.root.matrixWorld.clone().invert();
    for (const j of Object.values(it.J)) { const d = j.getWorldPosition(new T.Vector3()).applyMatrix4(inv).dot(L); lo = Math.min(lo, d); hi = Math.max(hi, d); }
    return L.multiplyScalar((lo + hi) / 2);
  }
  function basisQuat(a, b, A, B) {   // the turn taking local axes a, b onto A, B
    a = new T.Vector3(...a).normalize(); b = new T.Vector3(...b); b.sub(a.clone().multiplyScalar(b.dot(a))).normalize();
    A = new T.Vector3(...A).normalize(); B = new T.Vector3(...B); B.sub(A.clone().multiplyScalar(B.dot(A))).normalize();
    const L = new T.Matrix4().makeBasis(a, b, a.clone().cross(b)), W = new T.Matrix4().makeBasis(A, B, A.clone().cross(B));
    return new T.Quaternion().setFromRotationMatrix(W.multiply(L.transpose()));
  }
  function holsterSlot(it) {   // the slot this item would take among what she carries
    const h = it.def.holster;
    if (h === 'pocket') return 'pocket';
    const used = ITEMS.carried.filter((o) => o !== it && o.slot).map((o) => o.slot);
    if (h === 'back') { if (!used.includes('back0')) return 'back0'; if (!used.includes('back1')) return 'back1'; }
    if (!used.includes('hipR')) return 'hipR';
    if (!used.includes('hipL')) return 'hipL';
    if (!used.includes('back0')) return 'back0';
    if (!used.includes('back1')) return 'back1';
    return null;
  }
  function seat(it, where) {   // parent the item's skeleton to her hand or a holster
    it.root.scale.setScalar(1 / RIG_SCALE);
    if (where === 'hand') {
      nodes['hand' + it.def.hand].add(it.root);
      it.root.position.set(0, -0.05, 0.01); it.root.quaternion.identity();
      return;
    }
    const h = HOLSTER[where] || HOLSTER.back1;
    const mid = h.centre ? (it.mid || (it.mid = itemMid(it))) : new T.Vector3();
    nodes[h.joint].add(it.root);
    it.root.quaternion.copy(basisQuat(itemLong(it.def), itemFace(it.def), h.long, h.face));
    it.root.position.set(...h.at).sub(mid.clone().applyQuaternion(it.root.quaternion).multiplyScalar(1 / RIG_SCALE));
  }
  function inHand(it) { return ITEMS.hand === it; }
  function setHand(it) {   // draw an item (or null: empty hands), holstering what she held
    const old = ITEMS.hand;
    if (old === it) return;
    if (old) { old.slot = holsterSlot(old) || 'back1'; seat(old, old.slot); old.state = 'holster'; if (old.def.telescope) old.extT = 0; if (old.light) setLight(old, false); }
    ITEMS.hand = it; ITEMS.act = null; ITEMS.combo = 0; ITEMS.draw = 0;
    if (it) { it.slot = null; it.state = 'hand'; seat(it, 'hand'); sfx(it.def.telescope ? 'snap' : 'grab', 0.6); if (it.def.telescope) sfx('clack', 0.8); }
    refreshItemUI();
  }
  function cycleItem() {
    const order = [null, ...ITEMS.carried];
    const i = order.indexOf(ITEMS.hand);
    setHand(order[(i + 1) % order.length]);
    toast(ITEMS.hand ? ITEMS.hand.def.name : 'Hands free');
  }
  function pickUpItem(it) {
    if (ITEMS.carried.includes(it)) return;
    if (!holsterSlot(it) && ITEMS.hand) dropItem(ITEMS.hand, false);   // no room: swap it for what she holds
    ITEMS.carried.push(it); it.vel.set(0, 0, 0);
    ITEMS.world.splice(ITEMS.world.indexOf(it), 1);
    setHand(it);
    toast(it.def.name);
    sfx('grab');
    for (const f of ITEMS.useFns) f({ item: it.type, action: 'pickup', hits: [] });
    EVT.emit('pickup', it.type);
  }
  function toWorld(it) {   // out of her hands into the level, keeping where it is
    it.root.updateMatrixWorld(true);
    it.root.getWorldPosition(it.pos);
    const q = it.root.getWorldQuaternion(qI);
    it.rot.setFromQuaternion(q, 'YXZ');
    scene.add(it.root); it.root.scale.setScalar(1);
    it.root.position.copy(it.pos); it.root.quaternion.copy(q);
    const i = ITEMS.carried.indexOf(it);
    if (i >= 0) ITEMS.carried.splice(i, 1);
    if (ITEMS.hand === it) { ITEMS.hand = null; ITEMS.act = null; }
    it.slot = null; it.state = 'world'; it.grounded = false; it.flying = false; it.thrower = null;
    if (!ITEMS.world.includes(it)) ITEMS.world.push(it);
    if (it.light) setLight(it, false);
    refreshItemUI();
  }
  function dropItem(it, scatter) {
    toWorld(it);
    it.vel.set(P.vel.x * 0.5 + (scatter ? (Math.random() - 0.5) * 3 : 0), scatter ? 2 + Math.random() : 0.5, P.vel.z * 0.5 + (scatter ? (Math.random() - 0.5) * 3 : 0));
    it.spin.set(Math.random() * 4 - 2, Math.random() * 4 - 2, Math.random() * 4 - 2);
  }
  // Placed in the level by a game: kit.item(type, x, y, z).
  function placeItem(type, x, y, z, yaw) {
    const it = makeItem(type);
    it.pos.set(x, y, z); it.rot.set(0, yaw || 0, 0);
    it.home = it.pos.clone(); it.homeYaw = yaw || 0;   // R puts it back here
    ITEMS.world.push(it);
    settleItem(it);
    return it;
  }
  ITEMS.useKey = true;
  const itemMaterial = (it) => it.def.material || (/bat|bow|slingshot|nunchucks/.test(it.type) ? 'wood' : 'metal');
  function itemLift(it) {   // the thickest joint, so it rests on the floor rather than in it
    let r = 0.01;
    for (const [, , , rad] of it.def.joints) r = Math.max(r, rad);
    return r;
  }
  function settleItem(it) {   // lying flat on whatever is below
    const g = groundBelow({ pos: vJ.set(it.pos.x, it.pos.y + 0.3, it.pos.z) }, 0, 0.6);
    it.pos.y = g + 0.03; it.grounded = true; it.vel.set(0, 0, 0); it.spin.set(0, 0, 0);
    const yaw = it.rot.y;
    it.root.quaternion.copy(new T.Quaternion().setFromAxisAngle(UPV, yaw).multiply(basisQuat(itemLong(it.def), itemFace(it.def), [0, 0, 1], [0, 1, 0])));
    it.rot.setFromQuaternion(it.root.quaternion, 'YXZ');
    it.pos.y = g + itemLift(it);
    it.root.position.copy(it.pos);
  }
  function nearestItem(maxD) {
    let best = null, bd = maxD;
    for (const it of ITEMS.world) {
      if (it.flying) continue;
      const d = Math.hypot(it.pos.x - P.pos.x, it.pos.z - P.pos.z);
      if (d < bd && Math.abs(it.pos.y - P.pos.y) < 1.5) { bd = d; best = it; }
    }
    return best ? { it: best, d: bd } : null;
  }

  // ---------- targets and hits
  const itemTargets = () => {
    const L = snareTargets();
    for (const tp of TOPPLE) if (tp.state === 'up') L.push({ kind: 'topple', o: tp, pos: tp.base, r: 0.2, h: tp.h || 1 });
    if (MOD.dog && !DOG.aboard) L.push({ kind: 'dog', o: DOG, pos: DOG.pos, r: 0.3, h: 0.55 });
    L.push(...breakTargets(), ...LK.switches.map((s) => ({ kind: 'switch', o: s, pos: s.pos, r: 0.25, h: 1.2 })));
    return L;
  };
  function segPointDist(a, b, p) {
    const ab = vJ.subVectors(b, a), t = clamp(vK.subVectors(p, a).dot(ab) / Math.max(ab.lengthSq(), 1e-8), 0, 1);
    return vK.copy(a).addScaledVector(ab, t).distanceTo(p);
  }
  // A hit on one target with a push (m/s for something of 1 kg) and how stunning it is.
  function itemHit(t, dir, force, opts) {
    opts = opts || {};
    const o = t.o;
    if (t.kind === 'ped') {
      const k = Math.min(1.6, force / 6);
      knockPed(o, dir.x * 4 * k, 2 + 2 * k, dir.z * 4 * k);
      if (o.tech && opts.daze) o.tech.dazzle = Math.max(o.tech.dazzle || 0, opts.daze);
    } else if (t.kind === 'drone') droneBreak(o);
    else if (t.kind === 'prop') {
      const v = force / Math.max(0.3, o.k.mass);
      o.vel.x += dir.x * v; o.vel.z += dir.z * v; o.vel.y += Math.min(4, v * 0.35);
      if ('grounded' in o) o.grounded = false;
    } else if (t.kind === 'critter') {
      if (opts.stun) o.snare = Math.max(o.snare || 0, opts.stun);
      const v = force / Math.max(0.3, o.cfg.mass || 1);
      o.vel.set(dir.x * v, Math.min(5, 1.5 + v * 0.3), dir.z * v);
      o.grounded = false; if (o.state === 'wall') { o.state = 'land'; o.wall = null; }
    } else if (t.kind === 'topple') toppleStart(o, dir.x, dir.z, Math.min(6, force * 0.6));
    else if (t.kind === 'dog') { o.vel.y = 4; bark(); }
    else if (t.kind === 'breakable') { damageBreakable(o, force, P.pos); return; }
    else if (t.kind === 'switch') { flipSwitch(o); return; }
    else if (t.kind === 'car') { sfx('clang', 1); return; }
    sfx(opts.sound || 'thunk', clamp(force / 8, 0.3, 1), t.pos);
    impactSound(t.pos, force, t.kind === 'ped' ? 60 : 5, t.kind === 'ped' || t.kind === 'critter' || t.kind === 'dog' ? 'body' : t.kind === 'drone' || t.kind === 'car' ? 'metal' : 'wood');
  }

  // ---------- her body frame, aim and reaching
  function bodyPoint(r, u, f, out) {   // her right, up, forward from her feet, scaled to her height
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), k = HERO_K;
    return out.set(P.pos.x + (-fz * r + fx * f) * k, P.visY + u * k, P.pos.z + (fx * r + fz * f) * k);
  }
  function bodyDir(r, u, f, out) { const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); return out.set(-fz * r + fx * f, u, fx * r + fz * f).normalize(); }
  const aimRay = { o: new T.Vector3(), d: new T.Vector3(), point: new T.Vector3(), target: null };
  function updateAimRay() {   // from the camera through the screen's centre, past her, to the first thing in the way
    camera.getWorldDirection(aimRay.d);
    aimRay.o.copy(camera.position);
    const start = Math.max(0, vJ.set(P.pos.x, P.visY + 1.3, P.pos.z).sub(aimRay.o).dot(aimRay.d));
    aimRay.target = null;
    let hitD = 40;
    for (let d = start + 0.3; d < 40; d += 0.25) {
      const x = aimRay.o.x + aimRay.d.x * d, y = aimRay.o.y + aimRay.d.y * d, z = aimRay.o.z + aimRay.d.z * d;
      if (y < groundBelow({ pos: vJ.set(x, y, z) }, 0, 0) - 0.01 || insideSolid(x, y, z)) { hitD = d; break; }
    }
    aimRay.point.copy(aimRay.o).addScaledVector(aimRay.d, hitD);
    let bestD = hitD;
    for (const t of itemTargets()) {   // something close to the line wins
      vJ.set(t.pos.x, t.pos.y + t.h * 0.55, t.pos.z);
      const along = vJ.clone().sub(aimRay.o).dot(aimRay.d);
      if (along < start || along > bestD) continue;
      const off = vK.copy(aimRay.o).addScaledVector(aimRay.d, along).distanceTo(vJ);
      if (off < t.r + 0.35 + along * 0.015) { bestD = along; aimRay.target = t; aimRay.point.copy(vJ); }
    }
  }
  // Reach: turn shoulder and elbow so the hand lands on a point (a few rounds of cyclic coordinate descent).
  function reachHand(S, target, w) {
    if (w <= 0.001) return;
    const chain = [nodes['elbow' + S], nodes['shoulder' + S]], eff = nodes['hand' + S];
    const before = chain.map((j) => j.quaternion.clone());
    for (let k = 0; k < 6; k++) {
      for (const j of chain) {
        j.updateMatrixWorld(true);
        const jp = j.getWorldPosition(vI), ep = eff.getWorldPosition(vJ.clone());
        const a = ep.sub(jp).normalize(), b = vK.subVectors(target, jp).normalize();
        if (a.dot(b) > 0.9999) continue;
        const dq = qI.setFromUnitVectors(a, b);
        const wq = j.getWorldQuaternion(qJ.clone());
        const pq = j.parent.getWorldQuaternion(new T.Quaternion()).invert();
        j.quaternion.copy(pq.multiply(dq.multiply(wq)));
      }
    }
    if (w < 1) chain.forEach((j, i) => j.quaternion.copy(before[i].slerp(j.quaternion.clone(), w)));
    chain[1].updateMatrixWorld(true);
  }
  // Turn the wrist so the item's aim axis points along dir, with its up axis as near world up (or `upW`) as it goes.
  function aimItem(it, dirW, upW, w) {
    if (w <= 0.001) return;
    const wrist = nodes['wrist' + it.def.hand];
    wrist.parent.updateMatrixWorld(true);
    const a = vI.set(...it.def.aim).normalize(), u0 = vJ.set(...it.def.up);
    const u = u0.sub(a.clone().multiplyScalar(u0.dot(a))).normalize();
    const L = mI.makeBasis(a, u, a.clone().cross(u));
    const D = dirW.clone().normalize(), U0 = (upW || UPV).clone();
    let U = U0.sub(D.clone().multiplyScalar(U0.dot(D)));
    if (U.lengthSq() < 1e-6) U = bodyDir(0, 0, 1, new T.Vector3());
    U.normalize();
    const W = mJ.makeBasis(D, U, D.clone().cross(U));
    const itemQ = new T.Quaternion().setFromRotationMatrix(W.multiply(L.transpose()));   // item world rotation wanted
    const seatQ = it.root.quaternion, handQ = nodes['hand' + it.def.hand].quaternion;   // item in hand, hand on wrist
    const wristW = itemQ.multiply(seatQ.clone().invert()).multiply(handQ.clone().invert());
    const want = wrist.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(wristW);
    wrist.quaternion.slerp(want, w);
    wrist.updateMatrixWorld(true);
  }

  // ---------- poses: keyframes of hand position and item direction in her body frame
  const K = (hand, dir, twist, up) => ({ hand, dir, twist: twist || 0, up: up || null });
  const MELEE = {
    idle: K([0.2, 0.86, 0.16], [0.05, -0.25, 1]),
    guard: K([0.1, 1.28, 0.34], [-0.65, 0.75, 0.2], -0.15),
    swingA: [K([0.42, 1.38, -0.02], [0.65, 0.55, -0.5], 0.55), K([0.05, 1.18, 0.52], [0, 0.05, 1], 0), K([-0.32, 1.02, 0.3], [-0.95, -0.15, 0.25], -0.6)],
    swingB: [K([-0.22, 1.3, 0.12], [-0.8, 0.35, -0.35], -0.5), K([0.12, 1.18, 0.52], [0.2, 0.05, 1], 0), K([0.48, 1.06, 0.12], [0.95, -0.1, 0.05], 0.55)],
    over: [K([0.12, 1.78, -0.04], [0, 0.6, -0.8], 0.15), K([0.05, 1.2, 0.5], [0, -0.1, 1], 0), K([0.04, 0.78, 0.4], [0, -0.92, 0.35], -0.05)],
    bash: [K([-0.05, 1.2, 0.18], [0, 0, 1], 0.3), K([-0.02, 1.22, 0.62], [0, 0, 1], -0.2), K([-0.04, 1.2, 0.42], [0, 0, 1], 0)]
  };
  const lerp3 = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  function keyAt(keys, f, from) {   // three keys: wind-up, strike, follow-through; f 0..1
    from = from || keys[0];
    if (f < 0.4) { const g = smooth(f / 0.4); return K(lerp3(from.hand, keys[0].hand, g), lerp3(from.dir, keys[0].dir, g), lerp(from.twist, keys[0].twist, g)); }
    if (f < 0.6) { const g = smooth((f - 0.4) / 0.2); return K(lerp3(keys[0].hand, keys[1].hand, g), lerp3(keys[0].dir, keys[1].dir, g), lerp(keys[0].twist, keys[1].twist, g)); }
    const g = smooth((f - 0.6) / 0.4); return K(lerp3(keys[1].hand, keys[2].hand, g), lerp3(keys[1].dir, keys[2].dir, g), lerp(keys[1].twist, keys[2].twist, g));
  }
  const mirror = (k) => K([-k.hand[0], k.hand[1], k.hand[2]], [-k.dir[0], k.dir[1], k.dir[2]], -k.twist, k.up);
  const busyBody = () => P.climb || P.hang || P.pole || P.bar || P.swim || P.zip || P.mantle || riding || RD.on || P.carry || P.tailHang ||
    (P.act && /^(roll|flip|slide|bonk|netted|wallcatch|stumble|dazed|vault)$/.test(P.act.type));
  function holdPose() {   // where the hand and item should be this frame, or null to leave the arm alone
    const it = ITEMS.hand, d = it.def, a = ITEMS.act, g = ITEMS.guard;
    if (a && a.keys) return keyAt(a.keys, a.t / a.dur, a.from);
    if (d.kind === 'bow' || d.kind === 'gun' || d.kind === 'light' || d.kind === 'rope') {
      if (ITEMS.aim > 0.05) return null;   // aiming: handled by the aim solver
      if (d.kind === 'bow') return K([0.22, 0.92, 0.12], [0, -0.25, 1]);
      return K([0.2, 0.92, 0.2], [0, -0.35, 1]);
    }
    if (d.kind === 'shield') return g > 0.05 ? K(lerp3([-0.24, 0.98, 0.1], [-0.06, 1.24, 0.42], g), lerp3([-1, 0, 0.3], [0, 0, 1], g), -0.2 * g) : K([-0.24, 0.98, 0.1], [-1, 0, 0.3]);
    if (d.kind === 'phone') return ITEMS.aim > 0.05 ? K(lerp3([0.12, 1.05, 0.25], [0.05, 1.5, 0.36], ITEMS.aim), [0, 0, 1]) : K([0.12, 1.05, 0.25], [0, 0.4, 1]);
    if (d.kind === 'chain') return ITEMS.aim > 0.05 ? K([0.12, 1.85, 0.05], [0, 1, 0.1]) : K([0.2, 0.9, 0.14], [0.05, -0.5, 1]);
    return g > 0.05 ? K(lerp3(MELEE.idle.hand, MELEE.guard.hand, g), lerp3(MELEE.idle.dir, MELEE.guard.dir, g), MELEE.guard.twist * g) : MELEE.idle;
  }
  function poseItem(dt, t) {
    const it = ITEMS.hand;
    if (!it || ITEMS.stow) return;
    const d = it.def, S = d.hand, O = S === 'R' ? 'L' : 'R';
    rig.updateMatrixWorld(true);
    const target = new T.Vector3(), dirW = new T.Vector3();
    let key = holdPose();
    if (key) {
      if (S === 'L' && d.kind !== 'shield') key = mirror(key);
      // body twist into the swing
      if (key.twist) for (let i = 1; i <= 4; i++) nodes['spine' + i].rotation.y += key.twist * 0.18;
      rig.updateMatrixWorld(true);
      bodyPoint(...key.hand, target); bodyDir(...key.dir, dirW);
      reachHand(S, target, 1);
      aimItem(it, dirW, d.kind === 'shield' ? null : bodyDir(0, 1, 0, new T.Vector3()), 1);
    } else {   // aiming a bow, slingshot, taser, flashlight or hook along the aim ray
      const sh = nodes['shoulder' + S].getWorldPosition(new T.Vector3());
      dirW.subVectors(aimRay.point, sh).normalize();
      for (let i = 1; i <= 4; i++) nodes['spine' + i].rotation.y += (S === 'L' ? 0.12 : -0.05) * ITEMS.aim;
      rig.updateMatrixWorld(true);
      target.copy(sh).addScaledVector(dirW, (d.kind === 'bow' ? 0.56 : 0.5) * HERO_K);
      reachHand(S, target, ITEMS.aim);
      aimItem(it, dirW, null, ITEMS.aim);
    }
    curlFingers(S, S === 'L' ? 1 : -1, d.kind === 'phone' ? 0.6 : 1.1);
    // the other hand: on the second grip, the string, or steadying the gun
    it.root.updateMatrixWorld(true);
    let off = null;
    if (d.grip2 && !(ITEMS.act && ITEMS.act.oneHand)) off = it.J[d.grip2].getWorldPosition(new T.Vector3());
    if (d.kind === 'bow' && ITEMS.aim > 0.05) off = (it.J.riser || it.J.yoke).getWorldPosition(new T.Vector3()).addScaledVector(dirW, -(0.14 + 0.5 * ITEMS.draw) * HERO_K).add(vK.set(0, 0.04, 0));
    if (d.kind === 'gun' && ITEMS.aim > 0.3) off = it.J.grip.getWorldPosition(new T.Vector3()).add(bodyDir(0, -0.4, -0.2, new T.Vector3()).multiplyScalar(0.05));
    if (off) { reachHand(O, off, d.kind === 'bow' ? 1 : 0.9); curlFingers(O, O === 'L' ? 1 : -1, 1); }
    // moving parts
    if (d.telescope) { it.ext = damp(it.ext, 1, 14, dt); }
    if (d.kind === 'bow') {
      const pull = ITEMS.aim > 0.05 ? ITEMS.draw : 0;
      for (const [n, s] of d.flex || []) it.J[n].rotation.x = -s * 0.28 * pull;
      const nock = it.J[d.tip];
      if (pull > 0.01) {
        const hand = nodes['hand' + O].getWorldPosition(new T.Vector3());
        it.root.updateMatrixWorld(true);
        const want = nock.parent.worldToLocal(hand);
        nock.position.copy(nock.userData.rest.clone().lerp(want, clamp(pull * 1.6, 0, 1)));
      } else nock.position.copy(nock.userData.rest);
    }
    refreshItem(it);
  }
  // Holstered items' moving parts rest (the baton collapses).
  function restHolstered(dt) {
    for (const it of ITEMS.carried) if (it !== ITEMS.hand || ITEMS.stow) {
      if (it.def.telescope && it.ext > 0.001) { it.ext = damp(it.ext, 0, 14, dt); refreshItem(it); }
      const nk = it.def.kind === 'bow' && it.J[it.def.tip];
      if (nk && nk.position.distanceToSquared(nk.userData.rest) > 1e-8) { nk.position.copy(nk.userData.rest); for (const [n] of it.def.flex || []) it.J[n].rotation.x = 0; refreshItem(it); }
    }
  }

  // ---------- using items
  function strike(kind) {   // a melee swing: light (combo of three) or heavy from guard
    const it = ITEMS.hand, m = it.def.mass, slow = Math.sqrt(Math.max(0.5, m));
    let keys, dur;
    if (kind === 'bash') { keys = MELEE.bash; dur = 0.45; }
    else if (kind === 'heavy') { keys = MELEE.over; dur = 0.75 * slow; }
    else { keys = [MELEE.swingA, MELEE.swingB, MELEE.over][ITEMS.combo % 3]; dur = 0.38 * slow; ITEMS.combo++; ITEMS.comboT = 0.9; }
    ITEMS.act = { type: 'swing', kind, keys, from: kind === 'bash' ? null : ITEMS.guard > 0.5 ? MELEE.guard : MELEE.idle, t: 0, dur, hit: new Set(), heavy: kind === 'heavy', blocked: false, oneHand: it.def.grip2 && kind !== 'heavy' && keys !== MELEE.over };
    sfx('whoosh', clamp(0.4 + m * 0.2, 0.4, 1));
  }
  function swingHits(dt) {   // during the strike window, the grip-to-tip line sweeps the targets
    const a = ITEMS.act, it = ITEMS.hand, d = it.def;
    const f = a.t / a.dur;
    if (f < 0.36 || f > 0.72 || a.blocked) return;
    it.root.updateMatrixWorld(true);
    let A, B;
    if (d.kind === 'chain') { A = it.pts[Math.floor(it.pts.length / 2)].clone(); B = it.pts[it.pts.length - 1].clone(); }
    else { A = it.J.grip.getWorldPosition(new T.Vector3()); B = (d.tip ? it.J[d.tip] : it.J.grip).getWorldPosition(new T.Vector3()); }
    if (d.kind === 'shield') { A = bodyPoint(0, 0.9, 0.45, new T.Vector3()); B = bodyPoint(0, 1.6, 0.6, new T.Vector3()); }
    // the tip meets a wall: a jarring stop
    if (d.kind !== 'chain' && insideSolid(B.x, B.y, B.z)) {
      a.blocked = true; sfx('clang', 0.9); cam.shake = Math.max(cam.shake, 0.12 + d.mass * 0.03);
      a.t = Math.min(a.t, a.dur * 0.62); a.dur = a.t + 0.18;
      SPARKS.push({ pos: B.clone(), t: 0 });
      return;
    }
    const fwd = bodyDir(0, 0, 1, new T.Vector3()), force = (a.heavy ? 9 : 5.5) * Math.sqrt(d.mass) + (d.kind === 'chain' ? chainTipSpeed(it, dt) * 0.4 : 0), hits = [];
    for (const t of itemTargets()) {
      if (a.hit.has(t.o)) continue;
      vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
      const c = vJ.clone();
      if (segPointDist(A, B, c) > t.r + Math.max(0.2, t.h * 0.4)) continue;
      a.hit.add(t.o);
      itemHit(t, fwd, d.kind === 'shield' ? 8 : force, { sound: a.heavy ? 'crack' : 'thunk', daze: a.heavy ? 2 : 0 });
      hits.push(t.kind);
      cam.shake = Math.max(cam.shake, a.heavy ? 0.2 : 0.08);
    }
    if (hits.length) for (const fn of ITEMS.useFns) fn({ item: it.type, action: a.kind, hits });
  }
  function fireShot(kind) {   // an arrow, a stone or taser prongs, from the item's tip toward the aim point
    const it = ITEMS.hand, d = it.def;
    it.root.updateMatrixWorld(true);
    const from = (d.kind === 'gun' ? it.J.muzzle : it.J[d.tip]).getWorldPosition(new T.Vector3());
    if (d.kind === 'bow') from.copy((it.J.riser || it.J.yoke).getWorldPosition(new T.Vector3()));
    if (!ITEMS.aiming) {   // a quick shot at whatever is in front (auto-aim like the powers)
      const t = snareAim();
      aimRay.target = t;
      if (t) aimRay.point.set(t.pos.x, t.pos.y + t.h * 0.55, t.pos.z); else bodyPoint(0, 1.3, 12, aimRay.point);
    }
    const dir = vJ.subVectors(aimRay.point, from).normalize();
    if (kind === 'prongs') {
      ITEMS.shots.push({ kind, pos: from.clone(), from: from.clone(), vel: dir.clone().multiplyScalar(40), t: 0, life: 1.4, range: d.range, item: it, wire: true, stuck: null });
      sfx('click', 1); sfx('hiss', 0.6);
      return;
    }
    const sp = d.power * (ITEMS.aiming ? 0.35 + 0.65 * ITEMS.draw : 0.6);
    const shot = { kind: d.ammo || 'arrow', pos: from.clone(), vel: dir.clone().multiplyScalar(sp), t: 0, life: 9, item: it, stuck: null };
    const g = new T.Group();
    const n = shot.kind === 'arrow' ? 3 : 1;
    for (let i = 0; i < n; i++) { const b = new T.Mesh(IGEO.ball, i === 0 ? ITEM_MAT.joint : ITEM_MAT.bone); b.scale.setScalar(i === 0 ? 0.014 : 0.009); b.position.z = -i * 0.32; g.add(b); }
    if (n > 1) { const bone = new T.Mesh(IGEO.bone, ITEM_MAT.bone); placeBone(bone, new T.Vector3(0, 0, 0), new T.Vector3(0, 0, -0.66), 0.005); g.add(bone); }
    scene.add(g); shot.g = g;
    ITEMS.shots.push(shot);
    sfx('snap', 0.8); sfx('whoosh', 0.5);
  }
  function updateShots(dt) {
    for (let i = ITEMS.shots.length - 1; i >= 0; i--) {
      const s = ITEMS.shots[i];
      s.t += dt;
      if (s.wire) {   // taser prongs on wires
        if (!s.stuck) {
          s.pos.addScaledVector(s.vel, dt);
          const out = s.pos.distanceTo(s.from) > s.range || insideSolid(s.pos.x, s.pos.y, s.pos.z);
          for (const t of itemTargets()) {
            if (t.kind === 'car' || t.kind === 'topple') continue;
            vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
            if (vJ.distanceTo(s.pos) < t.r + t.h * 0.5 + 0.1) {
              s.stuck = t; s.t = 0; s.life = 1.1;
              itemHit(t, s.vel.clone().normalize(), 1.5, { stun: 3, daze: 4, sound: 'hiss' });
              if (t.kind === 'ped') t.o.vel.set(0, 0.5, 0);
              for (const fn of ITEMS.useFns) fn({ item: 'taser', action: 'fire', hits: [t.kind] });
              break;
            }
          }
          if (out && !s.stuck) { s.stuck = 'miss'; s.t = 0; s.life = 0.35; }
        } else if (s.stuck !== 'miss') s.pos.set(s.stuck.pos.x, s.stuck.pos.y + s.stuck.h * 0.5, s.stuck.pos.z);
        if (s.t > s.life && s.stuck) ITEMS.shots.splice(i, 1);
        continue;
      }
      if (!s.stuck) {
        s.vel.y -= (s.kind === 'arrow' ? 4 : 9.8) * dt;
        const steps = Math.ceil(s.vel.length() * dt / 0.15);
        for (let k = 0; k < steps && !s.stuck; k++) {
          s.pos.addScaledVector(s.vel, dt / steps);
          for (const t of itemTargets()) {
            vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
            if (Math.hypot(vJ.x - s.pos.x, vJ.z - s.pos.z) < t.r + 0.08 && Math.abs(vJ.y - s.pos.y) < t.h * 0.5 + 0.1) {
              itemHit(t, s.vel.clone().normalize(), s.kind === 'arrow' ? 7 : 4.5, { sound: 'thunk' });
              for (const fn of ITEMS.useFns) fn({ item: s.item.type, action: 'fire', hits: [t.kind] });
              if (s.kind === 'arrow') { s.stuck = t; s.offset = s.pos.clone().sub(t.pos); } else { s.vel.multiplyScalar(-0.3); }
              break;
            }
          }
          const gy = groundBelow({ pos: vJ.set(s.pos.x, s.pos.y + 0.2, s.pos.z) }, 0, 0.3);
          if (!s.stuck && (insideSolid(s.pos.x, s.pos.y, s.pos.z) || s.pos.y < gy)) {
            if (s.kind === 'arrow') { s.stuck = 'wall'; sfx('thunk', 0.5); }
            else if (s.vel.length() > 3) { s.pos.addScaledVector(s.vel, -dt / steps); s.vel.y = Math.abs(s.vel.y) * 0.4; s.vel.x *= 0.6; s.vel.z *= 0.6; sfx('clack', 0.4); }
            else { s.stuck = 'floor'; }
          }
        }
      } else if (s.stuck && s.stuck.pos) s.pos.copy(s.stuck.pos).add(s.offset);
      s.g.position.copy(s.pos);
      if (!s.stuck || s.stuck.pos) { if (s.vel.lengthSq() > 0.01 && !s.stuck) s.g.lookAt(vJ.copy(s.pos).add(s.vel)); }
      if (s.t > s.life) { scene.remove(s.g); ITEMS.shots.splice(i, 1); }
    }
  }
  const SPARKS = [];
  // The rope's hook: thrown along the aim; it catches a ledge and pulls her up, or snags something and yanks it to her.
  function throwHook() {
    const it = ITEMS.hand;
    it.root.updateMatrixWorld(true);
    const from = it.J.grip.getWorldPosition(new T.Vector3());
    let goal = null, target = null;
    if (ITEMS.aiming) { target = aimRay.target; goal = aimRay.point.clone(); }
    else { target = snareAim(); if (!target) goal = vineHookPoint(); }
    if (target && target.kind === 'car') target = null;
    if (target) goal = new T.Vector3(target.pos.x, target.pos.y + target.h * 0.5, target.pos.z);
    if (!goal) goal = bodyPoint(0, 4, 9, new T.Vector3());
    if (goal.distanceTo(from) > it.def.range) goal.sub(from).setLength(it.def.range).add(from);
    if (!target && vineSurface(goal)) {   // on a wall: the hook flies on up and catches its top edge, if that is within 4 m
      const p = goal.clone().add(new T.Vector3(goal.x - from.x, 0, goal.z - from.z).setLength(0.15));
      for (let up = 0; up < 4; up += 0.1) if (!insideSolid(p.x, p.y + up, p.z)) { if (up > 0) { goal.set(p.x, p.y + up - 0.15, p.z); var edge = true; } break; }
    }
    ITEMS.grapple = { state: 'out', tip: from.clone(), goal, target, item: it, t: 0, anchored: (typeof edge !== 'undefined' && edge) || !target && insideSolid(goal.x + 0.0, goal.y, goal.z) || !target && !!vineSurface(goal) };
    sfx('whoosh', 0.8); sfx('stretch', 0.5);
  }
  function vineSurface(p) { for (const [dx, dy, dz] of [[0, -0.2, 0], [0.2, 0, 0], [-0.2, 0, 0], [0, 0, 0.2], [0, 0, -0.2]]) if (insideSolid(p.x + dx, p.y + dy, p.z + dz)) return true; return false; }
  function updateGrapple(dt) {
    const G = ITEMS.grapple;
    if (!G) return;
    G.t += dt;
    const it = G.item, hand = it.J.grip.getWorldPosition(new T.Vector3());
    const move = (goal, sp) => { const d = G.tip.distanceTo(goal); if (d <= sp * dt) { G.tip.copy(goal); return true; } G.tip.lerp(goal, sp * dt / d); return false; };
    if (ITEMS.hand !== it || RD.on || P.form !== 'human' || P.swim) G.state = 'back';
    if (G.state === 'out') {
      const goal = G.target ? vJ.set(G.target.pos.x, G.target.pos.y + G.target.h * 0.5, G.target.pos.z) : G.goal;
      if (move(goal, 32)) {
        if (G.target) {
          const t = G.target, dx = P.pos.x - t.pos.x, dz = P.pos.z - t.pos.z, dd = Math.hypot(dx, dz) || 1;
          const mass = t.kind === 'prop' ? t.o.k.mass : t.kind === 'critter' ? t.o.cfg.mass : 1, k = Math.min(1.4, 2.2 / Math.sqrt(mass || 1));
          if (t.kind === 'ped') knockPed(t.o, dx / dd * 9 * k, 4 * k, dz / dd * 9 * k);
          else if (t.kind === 'drone') droneBreak(t.o);
          else if (t.o.vel) { t.o.vel.set(dx / dd * 10 * k, 4 * k, dz / dd * 10 * k); if ('grounded' in t.o) t.o.grounded = false; if (t.o.state === 'wall') { t.o.state = 'land'; t.o.wall = null; } }
          sfx('grab'); sfx('snap', 0.8);
          for (const fn of ITEMS.useFns) fn({ item: 'rope', action: 'yank', hits: [t.kind] });
          G.state = 'back';
        } else if (G.anchored || vineSurface(G.tip)) { G.state = 'pull'; G.t = 0; sfx('clang', 0.6); }
        else { G.state = 'back'; sfx('clack', 0.4); }
      }
    } else if (G.state === 'pull') {
      const to = new T.Vector3().subVectors(G.goal, P.pos).add(vK.set(0, -1.2, 0)), d = to.length();
      if (d < 1.1 || G.t > 1.8 || (P.grounded && G.t > 0.35)) {
        G.state = 'back';
        const hx = G.goal.x - P.pos.x, hz = G.goal.z - P.pos.z, hl = Math.hypot(hx, hz) || 1;
        if (!P.grounded && G.anchored && hl < 1.6) {   // at the wall: in against it and catch the ledge (or climb on)
          const bx = P.pos.x, bz = P.pos.z;
          P.pos.x = G.goal.x - hx / hl * (TUNE.radius + 0.17); P.pos.z = G.goal.z - hz / hl * (TUNE.radius + 0.17);
          if (tryGrab(hx / hl, hz / hl)) return;
          P.pos.x = bx; P.pos.z = bz;
        }
        P.vel.multiplyScalar(0.35); P.vel.y = Math.max(P.vel.y, 3.5);
      }
      else { P.vel.copy(to.multiplyScalar(13 / d)); P.grounded = false; P.act = null; P.glide = false; }
    } else if (G.state === 'back') { if (move(hand, 30)) ITEMS.grapple = null; }
  }
  function grappleChain() {   // the rope from her hand to the hook
    const G = ITEMS.grapple;
    if (!G) return null;
    const a = G.item.J.grip.getWorldPosition(new T.Vector3()), b = G.state === 'pull' ? G.goal : G.tip, n = 12, d = a.distanceTo(b), out = [];
    for (let i = 0; i < n; i++) { const f = i / (n - 1), p = new T.Vector3().lerpVectors(a, b, f); p.y -= Math.sin(f * Math.PI) * Math.min(0.5, d * 0.05) * (G.state === 'pull' ? 0.2 : 1); out.push(p); }
    return out;
  }
  function setLight(it, on) {
    it.light = on;
    if (on && !it.spot) {
      it.spot = new T.SpotLight(0xfff4d6, 30, 22, 0.32, 0.45, 1.5);
      it.spot.position.set(0, 0, 0); it.J.lens.add(it.spot);
      it.spot.target.position.set(0, 0, 1); it.J.lens.add(it.spot.target);
      const cone = new T.Mesh(new T.ConeGeometry(0.9, 6, 16, 1, true), new T.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0.06, depthWrite: false, side: T.DoubleSide }));
      cone.rotation.x = -Math.PI / 2; cone.position.z = 3; it.J.lens.add(cone); it.cone = cone;
    }
    if (it.spot) { it.spot.visible = on; it.cone.visible = on; }
    sfx('click', 0.8);
  }
  function lightDazzle(dt) {   // a flashlight beam in a Tech's face blinds them for a moment
    const it = ITEMS.hand;
    if (!it || !it.light) return;
    const from = it.J.lens.getWorldPosition(new T.Vector3()), dir = vJ.set(0, 0, 1).applyQuaternion(it.J.lens.getWorldQuaternion(qI)).clone();
    for (const p of PEDS) {
      if (p.off || p.state === 'down') continue;
      const eye = vK.set(p.pos.x, p.pos.y + 1.6 * p.scale, p.pos.z), d = eye.distanceTo(from);
      if (d > 12) continue;
      if (eye.clone().sub(from).normalize().dot(dir) < 0.96 || !lineClear(from, eye)) continue;
      if (p.tech) { if (!(p.tech.dazzle > 0)) sfx('hiss', 0.4); p.tech.dazzle = Math.max(p.tech.dazzle || 0, 1.5); }
      p.dazzleT = (p.dazzleT || 0) + dt;
    }
  }
  function takePhoto() {
    ITEMS.flash = 1;
    sfx('click', 1); sfx('pop', 0.4);
    updateAimRay();
    const seen = [];
    const camF = new T.Vector3(); camera.getWorldDirection(camF);
    for (const t of itemTargets()) { vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z); const v = vJ.clone().sub(camera.position); if (v.length() < 30 && v.normalize().dot(camF) > 0.9) seen.push(t.kind); }
    toast('Photo' + (seen.length ? ': ' + seen.length + ' in frame' : ''));
    for (const fn of ITEMS.useFns) fn({ item: 'phone', action: 'photo', hits: seen });
  }
  function useItem() {
    const it = ITEMS.hand;
    if (!it || ITEMS.act || it.cd > 0) return;
    const d = it.def;
    if (d.kind === 'melee' || d.kind === 'chain') {
      if (d.lash && ITEMS.aiming) return lashYank();
      return strike(ITEMS.aiming ? 'heavy' : 'light');
    }
    if (d.kind === 'shield') return strike('bash');
    if (d.kind === 'bow') {
      if (ITEMS.aiming && ITEMS.draw < 0.15) return;   // still drawing
      fireShot('arrow'); ITEMS.draw = 0; it.cd = 0.35; return;
    }
    if (d.kind === 'gun') { fireShot('prongs'); it.cd = d.reload; toast('Taser: reloading'); return; }
    if (d.kind === 'rope') { if (ITEMS.grapple) return; throwHook(); it.cd = 0.6; return; }
    if (d.kind === 'light') { setLight(it, !it.light); for (const fn of ITEMS.useFns) fn({ item: it.type, action: it.light ? 'on' : 'off', hits: [] }); return; }
    if (d.kind === 'phone') { takePhoto(); it.cd = 0.4; }
    if (d.kind === 'key') toast(it.keyName ? 'The ' + it.keyName + ' key' : 'A key');
  }
  function lashYank() {   // the cable whip, aimed: it wraps what she aims at and pulls it in
    const it = ITEMS.hand;
    strike('light');
    const t = aimRay.target;
    if (t && t.kind !== 'car' && t.pos.distanceTo(P.pos) < 4.2) setTimeout(() => {
      const dx = P.pos.x - t.pos.x, dz = P.pos.z - t.pos.z, dd = Math.hypot(dx, dz) || 1;
      if (t.kind === 'ped') knockPed(t.o, dx / dd * 6, 3, dz / dd * 6); else if (t.kind === 'drone') droneBreak(t.o); else if (t.o.vel) { t.o.vel.set(dx / dd * 8, 3.5, dz / dd * 8); if ('grounded' in t.o) t.o.grounded = false; }
      sfx('crack', 1); for (const fn of ITEMS.useFns) fn({ item: it.type, action: 'yank', hits: [t.kind] });
    }, 180);
  }
  function throwItem() {   // the held item, thrown at the aim (or whatever is in front)
    const it = ITEMS.hand;
    if (!it || ITEMS.act) return;
    if (!ITEMS.aiming) { const t = snareAim(); aimRay.target = t; if (t) aimRay.point.set(t.pos.x, t.pos.y + t.h * 0.55, t.pos.z); else bodyPoint(0, 1.4, 10, aimRay.point); }
    if (P.grounded && !P.swim) P.act = { type: 'emote', name: 'throw', t: 0 };
    toWorld(it);
    const sp = clamp(17 / Math.sqrt(it.def.mass + 0.3), 6, 18);
    const dir = vJ.subVectors(aimRay.point, it.pos).normalize();
    it.vel.copy(dir).multiplyScalar(sp); it.vel.y += 2.2;
    it.spin.set(it.def.kind === 'shield' ? 0 : 14, it.def.kind === 'shield' ? 18 : 0, 0);
    it.flying = true; it.thrower = 'hero'; it.hit = new Set();
    sfx('throw');
  }
  function updateWorldItems(dt) {
    for (const it of ITEMS.world) {
      if (it.grounded && !it.flying) {   // lying still: its chain settles, then sleeps until something moves it
        if (it.pts && (it.sleepT || 0) < 1.5) { const before = it.pts[it.pts.length - 1].clone(); stepChain(it, dt); it.sleepT = before.distanceTo(it.pts[it.pts.length - 1]) < 1e-3 ? (it.sleepT || 0) + dt : 0; }
        continue;
      }
      it.sleepT = 0;
      it.vel.y -= 14 * dt;
      it.pos.addScaledVector(it.vel, dt);
      it.rot.x += it.spin.x * dt; it.rot.y += it.spin.y * dt; it.rot.z += it.spin.z * dt;
      if (it.flying) {   // a thrown item hits what it meets
        for (const t of itemTargets()) {
          if (it.hit.has(t.o)) continue;
          vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
          if (Math.hypot(vJ.x - it.pos.x, vJ.z - it.pos.z) < t.r + 0.25 && Math.abs(vJ.y - it.pos.y) < t.h * 0.5 + 0.25) {
            it.hit.add(t.o);
            itemHit(t, it.vel.clone().normalize(), Math.min(12, it.vel.length() * Math.sqrt(it.def.mass) * 0.6), { sound: 'thunk', daze: 1 });
            for (const fn of ITEMS.useFns) fn({ item: it.type, action: 'throw', hits: [t.kind] });
            it.vel.multiplyScalar(-0.25); it.flying = false;
          }
        }
      }
      if (insideSolid(it.pos.x, it.pos.y, it.pos.z)) { impactSound(it.pos, it.vel.length(), it.def.mass * 4, itemMaterial(it)); it.pos.addScaledVector(it.vel, -dt); it.vel.x *= -0.3; it.vel.z *= -0.3; it.flying = false; }
      const gy = groundBelow({ pos: vJ.set(it.pos.x, it.pos.y + 0.3, it.pos.z) }, 0, 0.5);
      if (it.pos.y < gy + itemLift(it) && it.vel.y < 0) {
        if (Math.abs(it.vel.y) > 1.5) impactSound(it.pos, Math.abs(it.vel.y), it.def.mass * 4, itemMaterial(it));
        if (Math.abs(it.vel.y) > 3) { it.vel.y = -it.vel.y * 0.3; it.vel.x *= 0.5; it.vel.z *= 0.5; it.spin.multiplyScalar(0.5); }
        else { it.flying = false; it.rot.y = Math.atan2(it.vel.x, it.vel.z) || it.rot.y; settleItem(it); }
      }
      if (it.pos.y < -30) { it.pos.set(P.pos.x, P.pos.y + 1, P.pos.z); it.vel.set(0, 0, 0); }
      it.root.position.copy(it.pos); it.root.rotation.copy(it.rot);
      if (it.pts) stepChain(it, dt);
    }
  }

  // Blocking: a raised shield (or a guard with a melee item) takes a knock from the front.
  function itemBlocks(dx, dz) {
    if (TWO.inP2) return false;
    const it = ITEMS.hand;
    if (!it || ITEMS.stow || P.form !== 'human') return false;
    const shield = it.def.kind === 'shield', g = ITEMS.guard;
    if (g < 0.5 || !(shield || it.def.kind === 'melee' || it.def.kind === 'chain')) return false;
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), l = Math.hypot(dx, dz) || 1;
    return (-dx * fx - dz * fz) / l > (shield ? 0.2 : 0.5);   // the push comes from in front of her
  }
  function blockKnock(dx, dz, heavy) {   // called from knock(): true when the item took it
    if (!itemBlocks(dx, dz)) return false;
    const it = ITEMS.hand, shield = it.def.kind === 'shield';
    sfx(shield ? 'thunk' : 'clang', 1); cam.shake = Math.max(cam.shake, heavy ? 0.25 : 0.1);
    const l = Math.hypot(dx, dz) || 1;
    P.vel.x = dx / l * (heavy ? 3 : 1.2); P.vel.z = dz / l * (heavy ? 3 : 1.2);
    if (heavy && !shield) { dropItem(it, true); say('Ugh!', nodes.head); return false; }   // a car is too much for a bat
    if (heavy) stumble('push', dx, dz, 2);
    SPARKS.push({ pos: it.J[it.def.tip || 'grip'].getWorldPosition(new T.Vector3()), t: 0 });
    return true;
  }
  function shieldUp() { return ITEMS.hand && !ITEMS.stow && ITEMS.hand.def.kind === 'shield' && ITEMS.guard > 0.5; }

  // ---------- each frame
  let wasHuman = true;
  function updateItems(dt) {
    if (!MOD.items) { if (ITEMS.cross) ITEMS.cross.style.display = MOD.stretch && STRETCH.aim > 0.5 ? 'block' : 'none'; return; }
    const it = ITEMS.hand, human = P.form === 'human' && !MORPH.on && ctrl === 'human';
    // changing shape: everything drops in a pile; back as herself nearby, she gathers it up
    if (!human && P.form !== 'human' && ITEMS.carried.length) {
      ITEMS.pile = { pos: P.pos.clone(), items: [...ITEMS.carried] };
      for (const o of [...ITEMS.carried]) dropItem(o, true);
      ITEMS.hand = null;
    }
    if (human && !wasHuman && ITEMS.pile) {
      if (ITEMS.pile.pos.distanceTo(P.pos) < 6) {
        const back = ITEMS.pile.items.filter((o) => ITEMS.world.includes(o) && o.pos.distanceTo(P.pos) < 8);
        for (const o of back) pickUpItem(o);
        if (back.length) { setHand(back[0]); toast('Picked her things back up'); }
      }
      ITEMS.pile = null;
    }
    wasHuman = human;
    for (const o of ITEMS.carried) o.cd = Math.max(0, o.cd - dt);
    ITEMS.comboT -= dt; if (ITEMS.comboT <= 0) ITEMS.combo = 0;
    ITEMS.flash = Math.max(0, ITEMS.flash - dt * 4);
    if (ITEMS.flashEl) ITEMS.flashEl.style.opacity = ITEMS.flash.toFixed(2);
    // hands busy (climbing, swimming, riding, carrying): the held item rides in its holster for now
    const stow = !!it && (busyBody() || !human);
    if (stow !== ITEMS.stow && it) { ITEMS.stow = stow; seat(it, stow ? (holsterSlot(it) || 'back1') : 'hand'); if (stow && it.light) setLight(it, false); }
    if (!it) ITEMS.stow = false;
    if (RD.on && it && P.vel.length() > 6) { dropItem(it, true); }   // thrown hard enough, she loses her grip
    const canUse = human && it && !ITEMS.stow && !PM.on;
    ITEMS.aiming = canUse && aimHeld();
    ITEMS.aim = damp(ITEMS.aim, ITEMS.aiming ? 1 : 0, 12, dt);
    ITEMS.guard = damp(ITEMS.guard, ITEMS.aiming && it && (it.def.kind === 'melee' || it.def.kind === 'shield' || it.def.kind === 'chain') ? 1 : 0, 14, dt);
    if (canUse && ITEMS.aiming) {
      updateAimRay();
      const fwd = Math.atan2(aimRay.d.x, aimRay.d.z);   // turn to face the aim
      P.yaw = fwd;
      if (it.def.kind === 'bow') ITEMS.draw = Math.min(1, ITEMS.draw + dt / (0.45 + it.def.draw * Math.sqrt(it.def.mass)));
      if (ITEMS.guard > 0.5 || it.def.kind === 'bow') { P.vel.x *= Math.exp(-6 * dt); P.vel.z *= Math.exp(-6 * dt); }   // guarding and drawing: slow steps
    } else ITEMS.draw = Math.max(0, ITEMS.draw - dt * 3);
    if (ITEMS.act) {
      ITEMS.act.t += dt;
      swingHits(dt);
      if (ITEMS.act.t >= ITEMS.act.dur) ITEMS.act = null;
    }
    if (canUse) lightDazzle(dt);
    updateGrapple(dt);
    updateShots(dt);
    updateWorldItems(dt);
    for (const o of ITEMS.carried) if (o.pts) stepChain(o, dt, inHand(o) && ITEMS.aiming && !ITEMS.stow ? { whirl: performance.now() / 1000 * 14 } : null);
    if (ITEMS.aiming && it && it.pts && !ITEMS.stow) {   // a whirling chain hits what it passes
      const tip = it.pts[it.pts.length - 1];
      for (const t of itemTargets()) {
        vJ.set(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
        if (vJ.distanceTo(tip) < t.r + 0.25 && !(t.o.whirlT > performance.now())) { t.o.whirlT = performance.now() + 500; itemHit(t, vJ.clone().sub(P.pos).setY(0).normalize(), 5 * Math.sqrt(it.def.mass), { sound: 'clack' }); }
      }
    }
    restHolstered(dt);
    for (let i = SPARKS.length - 1; i >= 0; i--) { SPARKS[i].t += dt; if (SPARKS[i].t > 0.25) SPARKS.splice(i, 1); }
    // crosshair
    if (ITEMS.cross) ITEMS.cross.style.display = (ITEMS.aim > 0.5 && it && !/melee|shield/.test(it.def.kind)) || (MOD.stretch && STRETCH.aim > 0.5) ? 'block' : 'none';
  }
  // Input from 07-input: use / aim / throw / next, and the E / X pick-up.
  function itemInput() {
    if (!MOD.items || PM.on || P.form !== 'human' || MORPH.on || ctrl !== 'human') return false;
    const it = ITEMS.hand;
    if (input.itemNext && !riding) cycleItem();
    if (!it || ITEMS.stow) return false;
    if (input.use || (input.kick && !P.carry)) { input.kick = false; useItem(); }
    if (input.throwBall || (input.roll && ITEMS.aiming && device === 'pad')) { input.throwBall = false; if (input.roll && ITEMS.aiming) input.roll = false; throwItem(); }
    return true;
  }
  const aimHeld = () => AIMIN.mouse || AIMIN.touch || padLT();
  const AIMIN = { mouse: false, touch: false };
  function padLT() {
    const list = gamepads();
    for (const g of list) if (g && g.connected && g.buttons[6] && (g.buttons[6].pressed || g.buttons[6].value > 0.5)) return true;
    return false;
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || !(MOD.items || MOD.stretch)) return;
    if (e.button === 2) AIMIN.mouse = true;
    if (e.button === 0 && document.pointerLockElement === canvas && (ITEMS.hand || (MOD.stretch && stretchOn()))) pressed.use = true;
  });
  window.addEventListener('pointerup', (e) => { if (e.button === 2) AIMIN.mouse = false; });
  canvas.addEventListener('contextmenu', (e) => { if (MOD.items || MOD.stretch) e.preventDefault(); });
  window.addEventListener('keydown', (e) => { if (e.code === 'Tab' && MOD.items && !PM.on) { e.preventDefault(); pressed.itemNext = true; } });
  // Touch: USE, AIM (hold) and ITEM buttons beside the pad, and a crosshair and photo flash for everyone.
  (function itemUI() {
    const pad = $('pad');
    const mk = (id, text, css) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = text; b.style.cssText = css; b.style.display = 'none'; if (pad) pad.appendChild(b); return b; };
    ITEMS.btn = {
      use: mk('bUse', 'USE', 'right: 234px; bottom: 6px; width: 62px; height: 62px; font-size: 11px;'),
      aim: mk('bAim', 'AIM', 'right: 236px; bottom: 78px; width: 56px; height: 56px; font-size: 10.5px;'),
      item: mk('bItem', 'ITEM', 'right: 240px; bottom: 144px; width: 50px; height: 50px; font-size: 10px;')
    };
    if (pad) {
      tap('bUse', () => { pressed.use = true; });
      $('bUse').addEventListener('pointerdown', () => { STRETCH.held.touch = true; });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('bUse').addEventListener(ev, () => { STRETCH.held.touch = false; });
      tap('bItem', () => { pressed.itemNext = true; });
      const a = $('bAim');
      a.addEventListener('pointerdown', (e) => { e.preventDefault(); AIMIN.touch = true; });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) a.addEventListener(ev, () => { AIMIN.touch = false; });
    }
    const cross = document.createElement('div');
    cross.style.cssText = 'position:fixed;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 2px #000;pointer-events:none;display:none;z-index:5';
    document.body.appendChild(cross); ITEMS.cross = cross;
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;inset:0;background:#fff;pointer-events:none;opacity:0;z-index:6';
    document.body.appendChild(flash); ITEMS.flashEl = flash;
  })();
  function refreshItemUI() {
    const show = MOD.items && ITEMS.carried.length > 0, stretchy = MOD.stretch && stretchUnlocked();
    for (const [k, b] of Object.entries(ITEMS.btn)) if (b) b.style.display = (show && (k === 'item' || ITEMS.hand)) || (stretchy && k !== 'item') ? '' : 'none';
    if ($('bThrow') && ITEMS.hand) $('bThrow').textContent = 'Throw item';
    else if ($('bThrow') && $('bThrow').textContent === 'Throw item') $('bThrow').textContent = 'Throw ball';
    if (typeof uiKey !== 'undefined') uiKey = '';
  }
  // The rope while thrown, sparks off a blocked swing: drawn as joints with the powers' chain renderer when present.
  function itemChains() {
    const out = [];
    const g = grappleChain();
    if (g) out.push(g.map((p, i) => [p, i === g.length - 1 ? 0.03 : 0.012]));
    for (const s of ITEMS.shots) if (s.wire) out.push([[s.from.copy(s.item.J.muzzle.getWorldPosition(new T.Vector3())), 0.006], [s.pos.clone(), 0.014]]);
    for (const s of SPARKS) { const k = 1 - s.t / 0.25; for (let i = 0; i < 3; i++) out.push([[s.pos.clone(), 0.02 * k], [s.pos.clone().add(new T.Vector3(Math.sin(i * 2.1 + s.t * 30), 0.6, Math.cos(i * 2.1)).multiplyScalar(0.2 * (1 - k) + 0.05)), 0.008 * k]]); }
    return out;
  }
  // Starting items and items placed by the config.
  function setupItems() {
    if (!MOD.items) return;
    const C = CFG.items || {};
    for (const [type, x, y, z, yaw] of C.world || []) placeItem(type, x, y, z, yaw);
    for (const type of C.start || []) { const it = makeItem(type); ITEMS.carried.push(it); it.slot = holsterSlot(it); seat(it, it.slot || 'back1'); it.state = 'holster'; }
    refreshItemUI();
  }
  function itemHintList() {   // for the hints line while she holds something (or stretch hints with empty hands)
    const it = ITEMS.hand;
    if (ctrl !== 'human' || P.form !== 'human') return [];
    if ((!MOD.items || !it) && MOD.stretch && stretchUnlocked()) {
      if (device === 'pad') return [['X', 'stretch: swing in the air, punch at range (hold: bind)'], ['LT + X', 'yank'], ['B + X', 'slingshot'], ['R3', 'stilts']];
      if (device === 'touch') return [];
      return [['F', 'stretch: swing in the air, punch at range (hold: bind)'], ['right mouse + F', 'yank'], ['C + F', 'slingshot'], ['`', 'stilts']];
    }
    if (!MOD.items || !it) return [];
    const aimWord = /melee|shield|chain/.test(it.def.kind) ? 'guard' : it.def.kind === 'phone' ? 'frame' : 'aim';
    const useWord = { melee: 'swing', chain: 'swing', shield: 'bash', bow: 'shoot', gun: 'fire', rope: 'throw hook', light: 'light', phone: 'photo' }[it.def.kind];
    if (device === 'pad') return [['X', useWord], ['LT', aimWord], ['LT+RB', 'throw it'], ['→', 'next item']];
    if (device === 'touch') return [];
    return [['F / click', useWord], ['right mouse', aimWord], ['T', 'throw it'], ['Tab', 'next item']];
  }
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
  /* ---------------------------------------------------------------- LEVEL KIT: DOORS, SWITCHES, BREAKABLES, WATER
     kit.door(x, z, opts)        a door or gate: opens as she comes near, unless locked (a key name, or 'switch:<id>')
     kit.key(name, x, y, z)      a key to pick up (a small skeleton item); carrying it opens doors locked with its name
     kit.switch(x, y, z, opts)   a lever: E to pull it, or hit it; doors and lifts follow it; kit.on('switch', ...)
     kit.lift(x, z, w, d, y0, y1, opts)   a platform that rises while its switch is on
     kit.breakable(x, y, z, w, h, d, opts)  wood, glass or concrete that breaks from hits, kicks, throws, punches,
                                 hard landings, sprinting into glass, or a heavy beast charging it
     kit.water(x0, z0, x1, z1, depth, opts)  a pool or river cut into the floor; opts.current [vx, vz] pushes swimmers
     kit.boat(x, z, w, d, opts)  a raft that floats on the water there, drifting with its current; she can ride it */
  ITEM_TYPES.key = { name: 'Key', kind: 'key', hand: 'R', mass: 0.05, holster: 'pocket', thick: 0.005, tip: 'bit', aim: [0, 0, 1], up: [0, 1, 0],
    joints: [['grip', null, [0, 0, 0], 0.006], ['ring', 'grip', [0, 0, -0.02], 0.012], ['shaft', 'grip', [0, 0, 0.05], 0.004], ['bit', 'shaft', [0, -0.012, 0.0], 0.006]] };
  const LK = { doors: [], switches: [], lifts: [], breaks: [], debris: [], boats: [], lockedNoteT: 0 };
  const LOCK_MAT = { locked: new T.MeshStandardMaterial({ color: 0xe24b3b, emissive: 0x4a0f0a }), open: new T.MeshStandardMaterial({ color: 0x3ccf6a, emissive: 0x0a3a18 }) };
  const hasKey = (name) => MOD.items && ITEMS.carried.some((i) => i.type === 'key' && i.keyName === name);
  function placeKey(name, x, y, z) { const it = placeItem('key', x, y, z); it.keyName = name; it.def = Object.assign({}, it.def, { name: 'Key: ' + name }); return it; }
  // ---- doors and gates
  function addDoor(x, z, opts) {
    opts = opts || {};
    const w = opts.w || 1.2, h = opts.h || 2.2, y0 = opts.y0 || 0, alongX = opts.alongX !== false, style = opts.style || 'slide';
    const made = box(x, y0, z, alongX ? w : 0.15, h, alongX ? 0.15 : w, opts.color || (style === 'gate' ? 0x7b8189 : WARM));
    const lamp = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), opts.lock ? LOCK_MAT.locked : LOCK_MAT.open);
    lamp.position.set(0, h * 0.05, alongX ? 0.1 : 0); made.mesh.add(lamp);
    const d = { x, z, y0, w, h, alongX, style, lock: opts.lock || null, unlocked: !opts.lock, auto: opts.auto !== false, open: 0, ...made, lamp, base: { ...made.solid }, id: opts.id || 'door' + LK.doors.length };
    LK.doors.push(d);
    return d;
  }
  function doorWantsOpen(d) {
    if (d.lock && d.lock.startsWith('switch:')) return !!(LK.switches.find((s) => s.id === d.lock.slice(7)) || {}).on;
    const near = Math.hypot(P.pos.x - d.x, P.pos.z - d.z) < 2.3 && Math.abs(P.pos.y - d.y0) < 2;
    if (!d.unlocked && near) {
      if (hasKey(d.lock)) { d.unlocked = true; d.lamp.material = LOCK_MAT.open; toast('Unlocked'); sfx('click', 1, d.mesh.position); EVT.emit('unlock', d.id); }
      else if (LK.lockedNoteT <= 0) { toast('Locked' + (d.lock ? ': needs the ' + d.lock + ' key' : '')); sfx('clack', 0.8, d.mesh.position); LK.lockedNoteT = 3; }
    }
    const crewNear = PEDS.some((q) => !q.off && isCrew(q) && q.state !== 'down' && Math.hypot(q.pos.x - d.x, q.pos.z - d.z) < 2.2 && (d.unlocked || (q.keys || []).includes(d.lock)));   // crew open doors too
    return (d.unlocked && (!d.auto || near)) || crewNear;
  }
  function updateDoor(d, dt) {
    const want = doorWantsOpen(d) ? 1 : 0, was = d.open;
    d.open = damp(d.open, want, 5, dt);
    if (Math.abs(d.open - was) < 1e-4) return;
    const s = d.solid, b = d.base, k = d.open;
    if (d.style === 'gate') { s.y0 = b.y0 + k * d.h; s.y1 = b.y1 + k * d.h; d.mesh.position.y = d.y0 + d.h / 2 + k * d.h; }   // bars rise
    else {   // a slide door moves along its own line
      const off = k * (d.w - 0.1);
      if (d.alongX) { s.x0 = b.x0 + off; s.x1 = b.x1 + off; d.mesh.position.x = d.x + off; } else { s.z0 = b.z0 + off; s.z1 = b.z1 + off; d.mesh.position.z = d.z + off; }
    }
    if ((was < 0.05 && want) || (was > 0.95 && !want)) sfx(d.style === 'gate' ? 'creak' : 'whoosh', 0.6, d.mesh.position);
  }
  // ---- switches: a lever on a post, joints and a bone
  function addSwitch(x, y, z, opts) {
    opts = opts || {};
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = opts.yaw || 0;
    const base = new T.Mesh(new T.BoxGeometry(0.3, 0.9, 0.2), new T.MeshStandardMaterial({ color: 0x7b8189 })); base.position.y = 0.45;
    const pivot = new T.Group(); pivot.position.set(0, 0.9, 0.12);
    const arm = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.45, 8), new T.MeshStandardMaterial({ color: 0xdfe3e6 })); arm.position.y = 0.22;
    const knob = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshStandardMaterial({ color: 0x2ec4b6 })); knob.position.y = 0.46;
    pivot.add(arm, knob); g.add(base, pivot); scene.add(g);
    for (const m of [base, arm, knob]) m.castShadow = true;
    const s = { id: opts.id || 'switch' + LK.switches.length, x, y, z, on: !!opts.on, toggle: opts.toggle !== false, onChange: opts.onChange, g, pivot, ang: 0, t: 0, pos: new T.Vector3(x, y, z) };
    LK.switches.push(s);
    return s;
  }
  function flipSwitch(s, on) {
    s.on = on === undefined ? !s.on : on; s.t = 0;
    sfx('clack', 1, s.pos); sfx('click', 0.6, s.pos);
    toast((s.on ? 'On' : 'Off'));
    if (s.onChange) s.onChange(s.on, KIT_REF());
    EVT.emit('switch', s.id, s.on);
    if (P.grounded && !P.act && Math.hypot(P.pos.x - s.x, P.pos.z - s.z) < 2) P.act = { type: 'emote', name: 'point', t: 0 };
  }
  function nearestSwitch(r) {
    let best = null, bd = r;
    for (const s of LK.switches) { const d = Math.hypot(s.x - P.pos.x, s.z - P.pos.z); if (d < bd && Math.abs(s.y - P.pos.y) < 1.5) { bd = d; best = s; } }
    return best ? { s: best, d: bd } : null;
  }
  // ---- lifts: a platform that rises while its switch is on (or rides up and down on its own without one)
  function addLift(x, z, w, d, y0, y1, opts) {
    opts = opts || {};
    const L = { y: y0, y0, y1, speed: opts.speed || 2, sw: opts.switch || null, last: null };
    mover(w, 0.3, d, opts.color || WARM, (t) => {
      const dt = L.last === null ? 0 : Math.min(0.05, t - L.last); L.last = t;
      const up = L.sw ? !!(LK.switches.find((s) => s.id === L.sw) || {}).on : (t % 12) < 6;
      L.y += clamp((up ? y1 : y0) - L.y, -L.speed * dt, L.speed * dt);
      return [x, L.y, z];
    });
    LK.lifts.push(L);
    return L;
  }
  // ---- breakables
  const BREAK_MAT = { wood: { color: 0xb8925f, strength: 7 }, glass: { color: 0x9fd3e6, strength: 2.5 }, concrete: { color: 0x9aa0a7, strength: 14 } };
  function addBreakable(x, y, z, w, h, d, opts) {
    opts = opts || {};
    const mat = opts.material || 'wood', M = BREAK_MAT[mat] || BREAK_MAT.wood;
    const made = box(x, y, z, w, h, d, M.color);
    if (mat === 'glass') { made.mesh.material = made.mesh.material.clone(); made.mesh.material.transparent = true; made.mesh.material.opacity = 0.45; }
    made.solid.surface = mat === 'glass' ? 'concrete' : mat; made.solid.breakable = true;
    const B = { x, y, z, w, h, d, mat, strength: opts.strength || M.strength, damage: 0, broken: false, ...made, pos: new T.Vector3(x, y, z), id: opts.id || 'break' + LK.breaks.length };
    made.solid.breakRef = B;
    LK.breaks.push(B);
    return B;
  }
  const breakTargets = () => LK.breaks.filter((b) => !b.broken).map((b) => ({ kind: 'breakable', o: b, pos: b.pos, r: Math.max(b.w, b.d) / 2, h: b.h }));
  function damageBreakable(B, force, from) {
    if (B.broken) return false;
    B.damage += force;
    if (B.damage < B.strength) { impactSound(B.pos, force * 1.5, 30, B.mat === 'glass' ? 'metal' : B.mat === 'wood' ? 'wood' : 'heavy'); cam.shake = Math.max(cam.shake, 0.05); return false; }
    B.broken = true;
    solids.splice(solids.indexOf(B.solid), 1);
    B.mesh.visible = false; B.mesh.removeFromParent();
    // debris: chunks of the material flying out from the hit
    const n = Math.min(26, 6 + Math.round(B.w * B.h * B.d * 10)), src = from || P.pos, M = BREAK_MAT[B.mat];
    const geo = new T.BoxGeometry(1, 1, 1), mat = new T.MeshStandardMaterial({ color: M.color, transparent: B.mat === 'glass', opacity: B.mat === 'glass' ? 0.6 : 1 });
    for (let i = 0; i < n; i++) {
      const m = new T.Mesh(geo, mat), s = (B.mat === 'glass' ? 0.06 : 0.12) * (0.5 + Math.random());
      m.scale.set(s, s * (0.5 + Math.random()), s); m.castShadow = true;
      const p = new T.Vector3(B.x + (Math.random() - 0.5) * B.w, B.y + Math.random() * B.h, B.z + (Math.random() - 0.5) * B.d);
      const out = p.clone().sub(src).setY(0).normalize();
      m.position.copy(p); scene.add(m);
      LK.debris.push({ m, vel: new T.Vector3(out.x * (2 + Math.random() * 3), 2 + Math.random() * 3, out.z * (2 + Math.random() * 3)), spin: new T.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8), t: 0 });
    }
    sfx('crack', 1, B.pos); impactSound(B.pos, 10, 60, B.mat === 'glass' ? 'metal' : B.mat === 'wood' ? 'wood' : 'heavy');
    if (B.mat === 'glass') sfx('pop', 1, B.pos);
    cam.shake = Math.max(cam.shake, 0.2);
    EVT.emit('break', B.id, B.mat);
    return true;
  }
  function updateBreakDebris(dt) {
    for (let i = LK.debris.length - 1; i >= 0; i--) {
      const c = LK.debris[i];
      c.t += dt; c.vel.y -= 14 * dt;
      c.m.position.addScaledVector(c.vel, dt);
      c.m.rotation.x += c.spin.x * dt; c.m.rotation.y += c.spin.y * dt; c.m.rotation.z += c.spin.z * dt;
      const g = groundBelow({ pos: c.m.position }, 0.02, 0.4);
      if (c.m.position.y < g + 0.04) { c.m.position.y = g + 0.04; c.vel.y *= -0.3; c.vel.x *= 0.6; c.vel.z *= 0.6; c.spin.multiplyScalar(0.6); }
      if (c.t > 6) { c.m.removeFromParent(); LK.debris.splice(i, 1); }
    }
  }
  // ---- water and boats
  function addWater(x0, z0, x1, z1, depth, opts) {
    opts = opts || {};
    const q = { x0, z0, x1, z1, bed: -(depth || 3), current: opts.current || null };
    POOLS.push(q); pool(q);
    const old = levelMeshes.find((m) => m.userData.floor);   // cut the floor round it
    if (old) { scene.remove(old); levelMeshes.splice(levelMeshes.indexOf(old), 1); old.geometry.dispose(); }
    buildFloor();
    return q;
  }
  const poolAt = (x, z) => POOLS.find((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
  function addBoat(x, z, w, d, opts) {
    opts = opts || {};
    const B = { x, z, vx: 0, vz: 0, w: w || 2.5, d: d || 3.5, last: null };
    mover(B.w, 0.3, B.d, opts.color || WARM, (t) => {
      const dt = B.last === null ? 0 : Math.min(0.05, t - B.last); B.last = t;
      const q = poolAt(B.x, B.z), c = q && q.current;
      if (c) { B.vx = damp(B.vx, c[0], 0.6, dt); B.vz = damp(B.vz, c[1], 0.6, dt); }
      B.x += B.vx * dt; B.z += B.vz * dt;
      if (q) {   // stay in the water: bump off the banks
        if (B.x - B.w / 2 < q.x0) { B.x = q.x0 + B.w / 2; B.vx = Math.abs(B.vx) * 0.3; } if (B.x + B.w / 2 > q.x1) { B.x = q.x1 - B.w / 2; B.vx = -Math.abs(B.vx) * 0.3; }
        if (B.z - B.d / 2 < q.z0) { B.z = q.z0 + B.d / 2; B.vz = Math.abs(B.vz) * 0.3; } if (B.z + B.d / 2 > q.z1) { B.z = q.z1 - B.d / 2; B.vz = -Math.abs(B.vz) * 0.3; }
        if (c && opts.loop !== false && (B.x + B.w / 2 >= q.x1 - 0.01 || B.x - B.w / 2 <= q.x0 + 0.01 || B.z + B.d / 2 >= q.z1 - 0.01 || B.z - B.d / 2 <= q.z0 + 0.01) && Math.hypot(B.vx, B.vz) < 0.3) {
          B.x = c[0] > 0 ? q.x0 + B.w / 2 + 0.1 : c[0] < 0 ? q.x1 - B.w / 2 - 0.1 : B.x; B.z = c[1] > 0 ? q.z0 + B.d / 2 + 0.1 : c[1] < 0 ? q.z1 - B.d / 2 - 0.1 : B.z;   // a river: back to the start
        }
      }
      return [B.x, WATER_Y - 0.15 + 0.04 * Math.sin(t * 1.7), B.z];
    });
    LK.boats.push(B);
    return B;
  }
  // ---- each frame: doors, switches, lifts' levers, breaking by force, currents, debris
  function updateLevelKit(dt) {
    LK.lockedNoteT -= dt;
    for (const d of LK.doors) updateDoor(d, dt);
    for (const s of LK.switches) { s.ang = damp(s.ang, s.on ? -0.7 : 0.7, 10, dt); s.pivot.rotation.x = s.ang; s.t += dt; if (!s.toggle && s.on && s.t > 1) { s.on = false; EVT.emit('switch', s.id, false); } }
    updateBreakDebris(dt);
    // sprinting into glass or thin wood goes straight through it; a heavy beast charging smashes it
    const body = P.form !== 'human' && P.formCr ? P.formCr : P, mass = P.form !== 'human' && P.formCr ? (P.formCr.cfg.mass || 1) : 1;
    const sp = Math.hypot(body.vel.x, body.vel.z);
    if (sp > 5.5 && ctrl === 'human') for (const B of LK.breaks) {
      if (B.broken) continue;
      const nx = clamp(body.pos.x, B.solid.x0, B.solid.x1), nz = clamp(body.pos.z, B.solid.z0, B.solid.z1);
      if (Math.hypot(body.pos.x - nx, body.pos.z - nz) > (body.cfg ? body.cfg.radius : TUNE.radius) + 0.25 || body.pos.y > B.solid.y1 - 0.2 || body.pos.y + 1 < B.solid.y0) continue;
      const force = sp * (B.mat === 'glass' ? 1.2 : 0.6) * Math.max(1, mass * 0.6);
      if (damageBreakable(B, force, body.pos) && body === P) { P.vel.multiplyScalar(0.85); }
    }
    // currents push whatever swims or floats
    const q = poolAt(body.pos.x, body.pos.z);
    if (q && q.current && (P.swim || (body.state === 'swim'))) { body.pos.x += q.current[0] * dt; body.pos.z += q.current[1] * dt; }
    for (const p of PROPS) { const pq = !p.carried && poolAt(p.pos.x, p.pos.z); if (pq && pq.current && p.pos.y < WATER_Y + 0.2) { p.pos.x += pq.current[0] * dt; p.pos.z += pq.current[1] * dt; } }
  }
  // a hard landing on something breakable goes through it
  function landOnBreakable(impact) {
    if (impact < 6) return false;
    for (const B of LK.breaks) {
      if (B.broken || P.pos.x < B.solid.x0 || P.pos.x > B.solid.x1 || P.pos.z < B.solid.z0 || P.pos.z > B.solid.z1 || Math.abs(B.solid.y1 - P.pos.y) > 0.3) continue;
      return damageBreakable(B, impact * heroWeight(), P.pos);
    }
    return false;
  }
  /* ---------------------------------------------------------------- IMPORT: OTHER GAMES' WORLDS
     Bring a world built in another game into greybox as a 3D level to move through.
       kit.worldFromGrid(world)   a tile grid: { grid: ['....##..', ...], legend: { '#': 'wall', '~': 'water', ... },
                                  colors: { '#': '#7b8189', ... } (optional), cell: 1 (metres a tile), spawn: [col, row] }
                                  Kinds: floor, grass, path, sand, wall, building, water, tree, bush, rock, void.
       kit.worldFromImage(src, opts)  a picture of a world (a screenshot or map: URL, File, Blob or <canvas>), read by
                                  colour into such a grid: blue water, greens grass and trees, browns paths, greys walls
       kit.bootImport(world) / kit.bootImportImage(src)  boot it as a NEW game in a cartridge window over this one: the
                                  engine and the running game are left untouched (dropping a PNG or JPG does this)
     The import tool (node import_game.js your-game.html) opens any HTML game, plays a few keys to reach its world,
     captures it (or asks the game's window.greyboxWorld() for exact tiles) and writes a greybox game with it baked in.
     Inside a game's own code, worldFromGrid builds into that game (a booted import uses it to build itself); another
     call replaces the last one (walls, ground, trees; water stays). */
  const IMPORT = { solids: [], meshes: [], pieces: [], last: null };
  const KIND = { floor: 1, grass: 1, path: 1, sand: 1, wall: 1, building: 1, water: 1, tree: 1, bush: 1, rock: 1, void: 1, object: 1 };
  const KIND_H = { wall: 3, building: 4.5, rock: 0.9, bush: 0.7, object: 1 };
  const KIND_COL = { floor: '#9aa0a7', grass: '#7fae5a', path: '#c8ab7a', sand: '#d9c48f', wall: '#7b8189', building: '#b9b1a3', rock: '#8a8f96', bush: '#4f8a3e', object: '#c0503a' };
  function clearImport() {
    for (const s of IMPORT.solids) { const i = solids.indexOf(s); if (i >= 0) solids.splice(i, 1); }
    for (const m of IMPORT.meshes) { m.removeFromParent(); const i = levelMeshes.indexOf(m); if (i >= 0) levelMeshes.splice(i, 1); }
    for (const g of IMPORT.pieces) { g.removeFromParent(); const i = CITY.pieces.indexOf(g); if (i >= 0) CITY.pieces.splice(i, 1); }
    IMPORT.solids.length = 0; IMPORT.meshes.length = 0; IMPORT.pieces.length = 0;
  }
  function trackBuild(fn) {   // whatever fn adds to the level is remembered, so the next import can take it away
    const s0 = solids.length, m0 = levelMeshes.length, p0 = CITY.pieces.length;
    fn();
    IMPORT.solids.push(...solids.slice(s0)); IMPORT.meshes.push(...levelMeshes.slice(m0)); IMPORT.pieces.push(...CITY.pieces.slice(p0));
  }
  function worldFromGrid(W, opts) {
    opts = Object.assign({}, W, opts || {});
    const grid = opts.grid, legend = opts.legend || {}, colors = opts.colors || {}, cell = opts.cell || 1;
    if (!Array.isArray(grid) || !grid.length) throw new Error('kit.worldFromGrid: grid is an array of strings');
    const rows = grid.length, cols = Math.max(...grid.map((r) => r.length));
    const ox = -cols * cell / 2, oz = -rows * cell / 2;   // centred on the room
    const kindAt = (c, r) => { const ch = (grid[r] || '')[c]; if (ch === undefined || ch === ' ') return 'void'; const k = legend[ch] || (KIND[ch] ? ch : 'floor'); return KIND[k] ? k : 'floor'; };
    const colAt = (c, r) => { const ch = (grid[r] || '')[c]; return colors[ch] || KIND_COL[kindAt(c, r)] || '#9aa0a7'; };
    clearImport();
    const stats = {};
    trackBuild(() => {
      // run-length boxes row by row: same kind and colour side by side become one
      for (let r = 0; r < rows; r++) {
        let c = 0;
        while (c < cols) {
          const k = kindAt(c, r), col = colAt(c, r);
          let e = c + 1;
          while (e < cols && kindAt(e, r) === k && colAt(e, r) === col) e++;
          const x = ox + (c + e) / 2 * cell, z = oz + (r + 0.5) * cell, w = (e - c) * cell;
          stats[k] = (stats[k] || 0) + (e - c);
          if (k === 'wall' || k === 'building' || k === 'rock' || k === 'bush' || k === 'object') {
            const made = box(x, 0, z, w, (opts.heights && opts.heights[k]) || KIND_H[k], cell, parseInt(col.slice(1), 16));
            if (k === 'bush') made.solid.surface = 'grass';
            if (k === 'wall' || k === 'building') made.solid.climb = !!opts.climbable;
          } else if (k !== 'void' && k !== 'water') {
            const made = box(x, 0, z, w, 0.04, cell, parseInt(col.slice(1), 16));
            made.solid.surface = k === 'grass' ? 'grass' : k === 'path' || k === 'sand' ? 'gravel' : 'concrete';
          }
          c = e;
        }
      }
      // trees: one every other tile of a tree patch, so a forest doesn't become a wall
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (kindAt(c, r) === 'tree' && (r + c) % 2 === 0) {
        const x = ox + (c + 0.5) * cell, z = oz + (r + 0.5) * cell;
        box(x, 0, z, 0.35 * cell, 2.6, 0.35 * cell, WARM);
        box(x, 2.6, z, 1.6 * cell, 1.8, 1.6 * cell, parseInt((colors[(grid[r] || '')[c]] || '#4f8a3e').slice(1), 16));
      }
    });
    // water: the biggest rectangles of water tiles, each cut into the floor
    const used = grid.map((row) => [...row].map(() => false));
    let pools = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (used[r][c] || kindAt(c, r) !== 'water') continue;
      let e = c; while (e + 1 < cols && kindAt(e + 1, r) === 'water' && !used[r][e + 1]) e++;
      let b = r; outer: while (b + 1 < rows) { for (let k = c; k <= e; k++) if (kindAt(k, b + 1) !== 'water' || used[b + 1][k]) break outer; b++; }
      for (let rr = r; rr <= b; rr++) for (let k = c; k <= e; k++) used[rr][k] = true;
      if ((e - c + 1) * (b - r + 1) < 4 || pools > 24) continue;   // tiny puddles stay floor
      addWater(ox + c * cell, oz + r * cell, ox + (e + 1) * cell, oz + (b + 1) * cell, opts.waterDepth || 2.5); pools++;
    }
    // spawn: the given tile, or the walkable tile nearest the middle
    let sp = opts.spawn;
    if (!sp) {
      let best = null, bd = Infinity;
      const walk = (k) => k === 'floor' || k === 'grass' || k === 'path' || k === 'sand';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (walk(kindAt(c, r))) { const d = Math.hypot(c - cols / 2, r - rows / 2); if (d < bd) { bd = d; best = [c, r]; } }
      sp = best || [cols / 2, rows / 2];
    }
    const at = new T.Vector3(ox + (sp[0] + 0.5) * cell, 0.05, oz + (sp[1] + 0.5) * cell);
    if (opts.teleport !== false) { P.pos.copy(at); P.vel.set(0, 0, 0); P.visY = at.y; RESPAWN.at = at.clone(); }
    IMPORT.last = { rows, cols, cell, stats, pools, spawn: at.toArray() };
    EVT.emit('import', IMPORT.last);
    return IMPORT.last;
  }
  // ---- reading a picture of a world
  function classify(r, g, b) {   // a colour to a kind of ground
    const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, v = mx, s = mx ? (mx - mn) / mx : 0;
    let h = 0;
    if (mx !== mn) { const d = (mx - mn) * 255; h = mx * 255 === r ? ((g - b) / d) % 6 : mx * 255 === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; }
    if (v < 0.12) return 'void';
    if (s > 0.25 && h >= 185 && h <= 250 && v > 0.3) return 'water';
    if (s > 0.22 && h >= 65 && h <= 165) return v < 0.42 ? 'tree' : 'grass';
    if (s > 0.15 && h >= 18 && h < 65) return v > 0.75 && s < 0.35 ? 'sand' : v > 0.4 ? 'path' : 'wall';
    if (s < 0.14) return v > 0.82 ? 'floor' : v > 0.3 ? 'wall' : 'wall';
    if (s > 0.45 && v > 0.45) return 'object';
    return 'floor';
  }
  function gridFromPixels(data, w, h, opts) {
    opts = opts || {};
    const maxCells = opts.maxCells || 64, px = opts.cellPx || Math.max(1, Math.ceil(Math.max(w, h) / maxCells));
    const cols = Math.floor(w / px), rows = Math.floor(h / px), grid = [], colors = {}, legend = {}, palette = new Map();
    const CH = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!$%&*+-/<=>?@^_|';
    for (let r = 0; r < rows; r++) {
      let line = '';
      for (let c = 0; c < cols; c++) {
        let R = 0, G = 0, B = 0, n = 0;
        for (let y = r * px; y < (r + 1) * px; y += Math.max(1, px >> 2)) for (let x = c * px; x < (c + 1) * px; x += Math.max(1, px >> 2)) { const i = (y * w + x) * 4; R += data[i]; G += data[i + 1]; B += data[i + 2]; n++; }
        R /= n; G /= n; B /= n;
        const kind = classify(R, G, B);
        const q = (v) => Math.min(255, Math.round(v / 24) * 24);   // quantised, so similar colours share a block
        const hex = '#' + [q(R), q(G), q(B)].map((v) => v.toString(16).padStart(2, '0')).join('');
        const key = kind + hex;
        if (!palette.has(key)) { const ch = palette.size < CH.length ? CH[palette.size] : KIND_CH[kind]; palette.set(key, ch); legend[ch] = kind; colors[ch] = hex; }
        line += palette.get(key);
      }
      grid.push(line);
    }
    return { grid, legend, colors, cell: opts.cell || 1 };
  }
  const KIND_CH = { floor: '.', grass: ',', path: ':', sand: ';', wall: '#', building: 'B', water: '~', tree: 'T', bush: 'b', rock: 'o', void: ' ', object: 'x' };
  function imageToCanvas(src) {
    return new Promise((resolve, reject) => {
      if (src && src.getContext) return resolve(src);
      const img = new Image();
      img.onload = () => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); resolve(c); };
      img.onerror = () => reject(new Error('Could not load the picture' + (location.protocol === 'file:' ? ' (a page opened from disk cannot read files: drop the picture onto the page or serve the folder)' : '')));
      img.src = (typeof Blob !== 'undefined' && src instanceof Blob) ? URL.createObjectURL(src) : src;
    });
  }
  async function worldFromImage(src, opts) {
    const c = await imageToCanvas(src);
    const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const W = gridFromPixels(data, c.width, c.height, opts);
    return worldFromGrid(W, opts);
  }
  /* Booting an import: a new instance of the engine in a cartridge window over this one (index.html?boot=import), so
     the running game and the engine are left exactly as they were. This game pauses underneath; Close (or Escape)
     comes back to it. The world goes over by message, which works from disk too. */
  const BOOTED = { frame: null, world: null };
  function bootImport(world, opts) {
    if (BOOTED.frame) closeImport();
    const W = Object.assign({}, world, opts || {});
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0c0f12';
    const f = document.createElement('iframe');
    f.allow = 'gamepad; autoplay; fullscreen';   // before it loads, so its controller works
    f.title = 'Imported world';
    f.style.cssText = 'width:100%;height:100%;border:0;display:block';
    f.src = location.pathname + '?boot=import';
    const close = document.createElement('button');
    close.type = 'button'; close.textContent = 'Close'; close.style.cssText = 'position:absolute;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:61;padding:8px 14px';
    close.addEventListener('click', closeImport);
    wrap.append(f, close); document.body.appendChild(wrap);
    BOOTED.frame = wrap; BOOTED.iframe = f; BOOTED.world = W;
    f.addEventListener('load', () => { try { f.contentWindow.focus(); } catch (err) { /* cross-origin from disk: focus by clicking */ } });
    toast('Booting the imported world');
    return f;
  }
  function closeImport() {
    if (!BOOTED.frame) return;
    BOOTED.frame.remove(); BOOTED.frame = BOOTED.iframe = null;
    last = performance.now();   // no giant first frame after the pause
    toast('Back');
  }
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type === 'greybox-ready' && BOOTED.iframe && e.source === BOOTED.iframe.contentWindow) e.source.postMessage({ type: 'greybox-world', world: BOOTED.world }, '*');
    else if (d.type === 'greybox-close' && BOOTED.iframe && e.source === BOOTED.iframe.contentWindow) closeImport();
    else if (d.type === 'greybox-world' && BOOT === 'import' && !IMPORT.last) {   // we are the booted instance: build what we were sent
      const r = worldFromGrid(d.world);
      toast('Imported: ' + r.cols + ' x ' + r.rows + ' tiles');
    }
  });
  if (BOOT === 'import') {   // tell whoever booted us that we are ready for the world; Escape asks to close
    setTimeout(() => { try { window.parent.postMessage({ type: 'greybox-ready' }, '*'); } catch (err) { /* not in a frame */ } }, 0);
    window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && $('help').hidden) window.parent.postMessage({ type: 'greybox-close' }, '*'); });
  }
  window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && BOOTED.frame) closeImport(); });
  async function bootImportImage(src, opts) {
    const c = await imageToCanvas(src);
    const W = gridFromPixels(c.getContext('2d').getImageData(0, 0, c.width, c.height).data, c.width, c.height, opts);
    return bootImport(W, opts);
  }
  window.addEventListener('drop', (e) => {   // a picture dropped on the page: boot its world as a new game (here, if this is one)
    const f = [...(e.dataTransfer ? e.dataTransfer.files : [])].find((q) => /\.(png|jpe?g|webp|gif)$/i.test(q.name));
    if (!f) return;
    e.preventDefault();
    (BOOT === 'import' ? worldFromImage(f) : bootImportImage(f)).catch((err) => toast(String(err.message || err)));
  });
  /* ---------------------------------------------------------------- ASSETS
     The path from greybox to real art. Needs vendor/GLTFLoader.js (three.js's glTF loader, loaded by the page).
       kit.attachModel(target, src, { boneMap, scale, rotate, offset }): a rigged glTF / GLB character driven by a
         greybox skeleton, so every move, emote, ragdoll and transformation still works. target: 'hero',
         'form:shiba' (any beast form), 'dog' or 'mount'. boneMap: { modelBoneName: 'greyboxJoint', ... } (see the
         README for a Mixamo example); unmapped model bones keep their bind pose.
       kit.swapPiece(target, src, { fit, stretch, rotate }): a model in place of a grey piece, keeping its collision.
         target: a prop (from kit.addProp), a city piece name like 'building:Office tower', an interior, or a box.
       kit.loadModel(src): the raw glTF (src: a URL, a File / Blob or an ArrayBuffer).
       0 or the View button: model / skeleton / both, to check a match.
     Models listed in the config's `assets` load at start. A .glb dropped onto the page goes on the hero (Mixamo names unless the config says otherwise), or to kit.onModelDrop if the game set one.
     Browsers won't load files for a page opened from disk: serve the folder (e.g. python3 -m http.server) or drop the file in. */
  const ASSET = { loader: null, rigs: [], view: 'model', dropFn: null };
  // The hero rig's own joint and bone meshes (not the shift bones grown onto it), so model view can hide just these.
  const RIG_MESHES = [];
  (function collect(o) { if (o.userData.shift) return; if (o.isMesh) RIG_MESHES.push(o); for (const c of o.children) collect(c); })(rig);
  function loadModel(src) {
    return new Promise((resolve, reject) => {
      if (!T.GLTFLoader) return reject(new Error('vendor/GLTFLoader.js is not loaded'));
      const L = ASSET.loader || (ASSET.loader = new T.GLTFLoader());
      if (src instanceof ArrayBuffer) return L.parse(src, '', resolve, reject);
      if (typeof Blob !== 'undefined' && src instanceof Blob) return src.arrayBuffer().then((buf) => L.parse(buf, '', resolve, reject), reject);
      L.load(src, resolve, undefined, () => reject(new Error('Could not load ' + src + (location.protocol === 'file:' ? ' (a page opened from disk cannot load files: serve the folder, e.g. python3 -m http.server, or drop the file onto the page)' : ''))));
    });
  }
  const greyHeight = (g) => { g.updateMatrixWorld(true); return new T.Box3().setFromObject(g).getSize(new T.Vector3()).y; };
  function rigTarget(name) {
    if (!name || name === 'hero') return { N: nodes, root: rig, height: () => HERO.height, active: () => P.form === 'human' && !MORPH.on && rig.visible,
      showGrey: (v) => { for (const m of RIG_MESHES) m.visible = v; } };
    const critter = (cr) => ({ N: cr.N, root: cr.root, height: () => greyHeight(cr.body), active: () => cr.root.visible && !cr.off,
      showGrey: (v) => { cr.body.visible = v; if (cr.membrane) cr.membrane.visible = v; } });
    if (name.startsWith('form:')) {
      const cr = FORMS[name.slice(5)];
      if (!cr) throw new Error('kit.attachModel: no form ' + name.slice(5) + ' (shiba, spider, rat, snake, eagle, ocelot)');
      return critter(cr);
    }
    if (name.startsWith('critter:')) {
      const cr = CRITTERS.find((q) => q.id === name.slice(8) && !q.cfg.hero);
      if (!cr) throw new Error('kit.attachModel: no critter ' + name.slice(8));
      return critter(cr);
    }
    if (name === 'dog') return { N: DN, root: dogRoot, height: () => greyHeight(dogBody), active: () => MOD.dog && dogRoot.visible, showGrey: (v) => { dogBody.visible = v; } };
    if (name === 'mount') return { N: MN, root: mountRoot, height: () => greyHeight(mountBody), active: () => MOD.mount && mountRoot.visible, showGrey: (v) => { mountBody.visible = v; if (membrane) membrane.visible = v; } };
    throw new Error("kit.attachModel: target is 'hero', 'form:<name>', 'critter:<id>', 'dog' or 'mount'");
  }
  // Ready-made name maps. Mixamo's names (also the usual names from Blender's Rigify export and many store models).
  const BONE_MAPS = {
    mixamo: { Hips: 'pelvis', Spine: 'spine1', Spine1: 'spine2', Spine2: 'spine4', Neck: 'neck', Head: 'head',
      LeftShoulder: 'clavicleL', LeftArm: 'shoulderL', LeftForeArm: 'elbowL', LeftHand: 'wristL',
      RightShoulder: 'clavicleR', RightArm: 'shoulderR', RightForeArm: 'elbowR', RightHand: 'wristR',
      LeftUpLeg: 'hipL', LeftLeg: 'kneeL', LeftFoot: 'ankleL', LeftToeBase: 'footL',
      RightUpLeg: 'hipR', RightLeg: 'kneeR', RightFoot: 'ankleR', RightToeBase: 'footR' }
  };
  for (const S of ['Left', 'Right']) for (const [f, g] of [['Thumb', 'thumb'], ['Index', 'index'], ['Middle', 'middle'], ['Ring', 'ring'], ['Pinky', 'pinky']])
    for (let i = 1; i <= 3; i++) BONE_MAPS.mixamo[S + 'Hand' + f + i] = g + i + S[0];
  // A model bone by name: exact, or ignoring case, punctuation and a prefix ('mixamorig:Hips' loads as 'mixamorigHips').
  const normName = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, '');
  function findBone(model, name) {
    const exact = model.getObjectByName(name);
    if (exact) return exact;
    const want = normName(name);
    let hit = null, tail = null;
    model.traverse((o) => { if (hit || !o.name) return; const n = normName(o.name); if (n === want) hit = o; else if (!tail && n.endsWith(want)) tail = o; });
    return hit || tail;
  }
  const qA = new T.Quaternion(), qB = new T.Quaternion(), qC = new T.Quaternion(), vA = new T.Vector3(), vB = new T.Vector3();
  const childDir = (o, out) => {   // the way a joint or bone points: toward its first child with an offset
    const c = o.children.find((k) => (k.isBone || k.isGroup || k.type === 'Group' || k.isObject3D) && k.position.lengthSq() > 1e-8 && !k.isMesh);
    return c ? out.copy(c.position).normalize() : null;
  };
  async function attachModel(targetName, src, opts) {
    opts = opts || {};
    const tgt = rigTarget(targetName), gltf = await loadModel(src), model = gltf.scene;
    const map = typeof opts.boneMap === 'string' ? BONE_MAPS[opts.boneMap] : opts.boneMap || {};
    if (!map) throw new Error('kit.attachModel: no bone map called ' + opts.boneMap + ' (' + Object.keys(BONE_MAPS).join(', ') + ')');
    // Size: fit the model's height to the body's, unless a scale is given.
    model.updateMatrixWorld(true);
    const size = new T.Box3().setFromObject(model).getSize(new T.Vector3());
    const H = tgt.height();
    model.scale.setScalar(opts.scale || (size.y > 1e-4 ? H / size.y : 1));
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    scene.add(model);
    // Rest poses: the greybox rig with every joint at zero, the model in its bind pose, both in their roots' space.
    const saved = new Map();
    for (const j of Object.values(tgt.N)) { saved.set(j, j.quaternion.clone()); j.quaternion.identity(); }
    tgt.root.updateMatrixWorld(true); model.updateMatrixWorld(true);
    const rootInv = tgt.root.getWorldQuaternion(new T.Quaternion()).invert(), modelInv = model.getWorldQuaternion(new T.Quaternion()).invert();
    const pairs = [], missing = [];
    for (const [boneName, jointName] of Object.entries(map)) {
      const bone = findBone(model, boneName), joint = tgt.N[jointName];
      if (!bone || !joint) { if (joint && typeof opts.boneMap === 'string' && /Hand(Thumb|Index|Middle|Ring|Pinky)/.test(boneName)) continue;   // a ready-made map's fingers: fine if the model has none
        missing.push(!bone ? 'model bone ' + boneName : 'joint ' + jointName); continue; }
      const qj0 = rootInv.clone().multiply(joint.getWorldQuaternion(new T.Quaternion()));
      const qb0 = modelInv.clone().multiply(bone.getWorldQuaternion(new T.Quaternion()));
      // Line the bone up with the joint at rest (a T-posed model on an arms-down rig), so only the motion is copied.
      const gd = childDir(joint, vA), md = childDir(bone, vB);
      let align = new T.Quaternion();
      if (gd && md) align = new T.Quaternion().setFromUnitVectors(md.applyQuaternion(qb0).normalize(), gd.applyQuaternion(qj0).normalize());
      let depth = 0; for (let o = bone; o && o !== model; o = o.parent) depth++;
      pairs.push({ bone, joint, qj0inv: qj0.clone().invert(), qb0: align.multiply(qb0), depth, hips: jointName === 'pelvis' || jointName === 'spine1' && !map.pelvis });
    }
    for (const [j, q] of saved) j.quaternion.copy(q);
    pairs.sort((a, b) => a.depth - b.depth);
    if (missing.length) console.warn('greybox kit.attachModel: not found:', missing.join(', '));
    const R = { target: targetName, tgt, model, pairs, rotate: (opts.rotate || 0) * Math.PI / 180, offset: new T.Vector3(...(opts.offset || [0, 0, 0])) };
    ASSET.rigs.push(R);
    if ($('bView')) $('bView').style.display = '';
    toast('Model attached to ' + (targetName || 'hero') + (missing.length ? ' (' + missing.length + ' names not found: see console)' : ''));
    return R;
  }
  // Every frame, after the skeletons are posed: copy each joint's motion onto its bone.
  function updateAssetRigs() {
    for (const R of ASSET.rigs) {
      const on = R.tgt.active();
      R.model.visible = on && ASSET.view !== 'skeleton';
      R.tgt.showGrey(ASSET.view !== 'model' || !on);
      if (!on) continue;
      R.tgt.root.updateMatrixWorld(true);
      const rootQ = R.tgt.root.getWorldQuaternion(qC);
      R.model.position.copy(R.tgt.root.getWorldPosition(vA)).add(R.offset);
      R.model.quaternion.copy(rootQ).multiply(qA.setFromAxisAngle(vB.set(0, 1, 0), R.rotate));
      R.model.updateMatrixWorld(true);
      const rootInv = rootQ.clone().invert(), modelQ = R.model.quaternion.clone();
      for (const p of R.pairs) {
        // the joint's turn from rest, in the rig's own space, applied to the bone's (aligned) rest
        const qj = rootInv.clone().multiply(p.joint.getWorldQuaternion(qA));
        const want = modelQ.clone().multiply(qj.multiply(p.qj0inv).multiply(p.qb0));
        const parentQ = p.bone.parent.getWorldQuaternion(qB);
        p.bone.quaternion.copy(parentQ.invert().multiply(want));
        if (p.hips) p.bone.position.copy(p.bone.parent.worldToLocal(p.joint.getWorldPosition(vA)));   // the hips go where the pelvis goes
        p.bone.updateMatrixWorld(true);
      }
    }
  }
  function toggleModelView() {
    if (!ASSET.rigs.length) return toast('No model attached yet');
    ASSET.view = { model: 'skeleton', skeleton: 'both', both: 'model' }[ASSET.view];
    $('bView').textContent = 'View: ' + ASSET.view;
    toast('View: ' + ASSET.view);
  }
  if (!$('bView') && $('tools')) {   // pages made from an older kit have no View button: add one
    const b = document.createElement('button'); b.id = 'bView'; b.type = 'button'; b.textContent = 'View: model'; b.style.display = 'none';
    $('tools').insertBefore(b, $('bFlop') || null);
  }
  if ($('bView')) tap('bView', toggleModelView);
  window.addEventListener('keydown', (e) => { if (e.code === 'Digit0' && !e.repeat && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) toggleModelView(); });
  // A model in place of a grey piece. The grey meshes hide; their collision boxes stay.
  async function swapPiece(target, src, opts) {
    opts = opts || {};
    let meshes = [], prop = null, interior = null;
    if (typeof target === 'string') {
      const g = CITY.pieces.find((q) => q.name === target);
      if (!g) throw new Error('kit.swapPiece: no city piece called ' + target + ' (greybox.city.pieces lists them)');
      g.traverse((o) => { if (o.isMesh) meshes.push(o); });
    } else if (Array.isArray(target)) meshes = target.map((m) => m.mesh || m);   // e.g. what kit.furniture returns
    else if (target && target.k && target.mesh) { prop = target; meshes = [target.mesh]; }
    else if (target && target.meshes && target.x0 !== undefined) { interior = target; meshes = target.meshes.map((e) => e.m); }
    else if (target && target.mesh) meshes = [target.mesh];
    else if (target && target.isObject3D) target.traverse((o) => { if (o.isMesh) meshes.push(o); });
    if (!meshes.length) throw new Error('kit.swapPiece: nothing to replace');
    const gltf = await loadModel(src), model = gltf.scene;
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    // Fit the model into the grey piece's box, standing on its base.
    const box3 = new T.Box3();
    for (const m of meshes) { m.updateMatrixWorld(true); box3.expandByObject(m); }
    const want = box3.getSize(new T.Vector3()), bottom = new T.Vector3((box3.min.x + box3.max.x) / 2, box3.min.y, (box3.min.z + box3.max.z) / 2);
    model.rotation.y = (opts.rotate || 0) * Math.PI / 180;
    model.updateMatrixWorld(true);
    const hs = new T.Box3().setFromObject(model).getSize(new T.Vector3());
    if (opts.scale) model.scale.setScalar(opts.scale);
    else if (opts.fit !== false) {
      const k = [want.x / Math.max(hs.x, 1e-4), want.y / Math.max(hs.y, 1e-4), want.z / Math.max(hs.z, 1e-4)];
      if (opts.stretch) model.scale.set(k[0], k[1], k[2]); else model.scale.setScalar(Math.min(...k));
    }
    model.updateMatrixWorld(true);
    const fitted = new T.Box3().setFromObject(model), fc = new T.Vector3((fitted.min.x + fitted.max.x) / 2, fitted.min.y, (fitted.min.z + fitted.max.z) / 2);
    model.position.add(bottom.sub(fc));
    if (meshes.length === 1 && !interior) {   // one mesh (a prop, a box): the model rides on it, so it moves, rolls and hides with it
      const m = meshes[0];
      m.material = m.material.clone(); m.material.visible = false;
      m.attach(model);
    } else {
      scene.add(model);
      for (const m of meshes) { m.visible = false; m.userData.swapped = true; m.userData.swapModel = model; }
      if (interior) interior.model = model;
    }
    model.userData.swapFor = prop || interior || target;
    return model;
  }
  // Drop a .glb / .gltf onto the page: onto the hero, or to the game's kit.onModelDrop handler.
  window.addEventListener('dragover', (e) => { e.preventDefault(); });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    const f = [...(e.dataTransfer ? e.dataTransfer.files : [])].find((q) => /\.(glb|gltf)$/i.test(q.name));
    if (!f) return;
    if (ASSET.dropFn) ASSET.dropFn(f);
    else attachModel('hero', f, (CFG.assets && CFG.assets.hero) || { boneMap: 'mixamo' }).catch((err) => toast(String(err.message || err)));
  });
  // Models named in the config load at start.
  function loadConfigAssets() {
    const A = CFG.assets;
    if (!A) return;
    const fail = (what) => (err) => { toast(what + ': ' + (err.message || err)); console.warn(err); };
    if (A.hero && A.hero.url) attachModel('hero', A.hero.url, A.hero).catch(fail('hero model'));
    for (const [form, a] of Object.entries(A.forms || {})) if (a.url) attachModel('form:' + form, a.url, a).catch(fail(form + ' model'));
    if (A.dog && A.dog.url) attachModel('dog', A.dog.url, A.dog).catch(fail('dog model'));
    if (A.mount && A.mount.url) attachModel('mount', A.mount.url, A.mount).catch(fail('mount model'));
    for (const p of A.pieces || []) swapPiece(p.target, p.url, p).catch(fail(p.target));
  }
  /* ---------------------------------------------------------------- SAVE, CHECKPOINTS AND MISSIONS
     Save (kit.save / kit.load / Menu > Save, Load): where she is and which way she faces, her form, what she carries
     and holds, what she has unlocked, the rings and flags found, the last checkpoint, mission progress and the game's
     own kit.data. Kept on the device under the game's title, by slot.
     Checkpoints (kit.checkpoint): a marker post; touching it makes it where she comes back to (R, or falling out of
     the world) and saves to the 'auto' slot.
     Missions (kit.mission, kit.startMission): steps one after another, each with a goal (reach a place, pick up an
     item, knock down a number of people, a few lines of dialogue, or any check of your own), an optional time limit,
     and callbacks. An objective panel shows the step, a marker points the way, and kit.on hears every event. */
  const SAVE = { data: {}, checkpoints: [], key: (slot) => 'greybox-save:' + (CFG.title || 'greybox') + ':' + (slot || 'auto') };
  function snapshot() {
    const s = {
      v: 1, time: Date.now(),
      pos: [P.pos.x, P.pos.y, P.pos.z], yaw: P.yaw, form: P.form,
      abilities: [...ABIL],
      items: MOD.items ? { carried: ITEMS.carried.map((i) => i.type + (i.keyName ? ':' + i.keyName : '')), hand: ITEMS.hand ? ITEMS.hand.type : null } : null,
      level: { switches: LK.switches.map((s) => s.on), doors: LK.doors.map((d) => d.unlocked), broken: LK.breaks.map((b) => b.broken) },
      goals: { rings: RINGS.map((q) => q.got), flags: FLAGS.map((q) => q.got) },
      checkpoint: RESPAWN.at ? { at: RESPAWN.at.toArray(), yaw: RESPAWN.yaw, id: SAVE.cpId } : null,
      missions: Object.fromEntries(Object.entries(MISSIONS.all).map(([id, m]) => [id, { state: m.state, step: m.step }])),
      active: MISSIONS.active ? MISSIONS.active.id : null,
      data: JSON.parse(JSON.stringify(SAVE.data))
    };
    return s;
  }
  function saveGame(slot) {
    const s = snapshot();
    try { localStorage.setItem(SAVE.key(slot), JSON.stringify(s)); } catch (err) { toast('Could not save (storage blocked)'); return null; }
    EVT.emit('save', slot || 'auto', s);
    return s;
  }
  function readSave(slot) { try { return JSON.parse(localStorage.getItem(SAVE.key(slot)) || 'null'); } catch (err) { return null; } }
  function loadGame(slot) {
    const s = typeof slot === 'object' && slot ? slot : readSave(slot);
    if (!s) return false;
    if (riding) getOff();
    if (RD.on) { RD.on = false; RD.from = null; }   // a ragdoll would drag her back to where it lies
    if (MORPH.on) { for (const o of [MORPH.mesh, MORPH.srcLines, MORPH.tgtLines]) scene.remove(o); MORPH.on = false; }
    if (P.form !== 'human') { hideForm(P.form); FORMS[P.form].off = true; P.form = heroForm = 'human'; P.formCr = null; uiKey = ''; renderHints(); }
    rig.visible = true;
    if (s.form && s.form !== 'human' && FORMS[s.form]) transformTo(s.form, performance.now() / 1000);
    ABIL.clear(); for (const a of s.abilities || []) ABIL.add(a); refreshKitButtons(); if (typeof refreshItemUI === 'function') refreshItemUI();
    if (s.items && MOD.items) {
      setHand(null);
      for (const it of [...ITEMS.carried]) { it.root.removeFromParent(); if (it.cg) it.cg.removeFromParent(); }
      ITEMS.carried.length = 0;
      for (const entry of s.items.carried) { const [type, keyName] = entry.split(':'); const it = makeItem(type); if (keyName) it.keyName = keyName; ITEMS.carried.push(it); it.slot = holsterSlot(it); seat(it, it.slot || 'back1'); it.state = 'holster'; }
      if (s.items.hand) setHand(ITEMS.carried.find((i) => i.type === s.items.hand) || null);
      refreshItemUI();
    }
    if (s.level) {
      (s.level.switches || []).forEach((on, i) => { if (LK.switches[i]) LK.switches[i].on = on; });
      (s.level.doors || []).forEach((u, i) => { const d = LK.doors[i]; if (d && u && !d.unlocked) { d.unlocked = true; d.lamp.material = LOCK_MAT.open; } });
      (s.level.broken || []).forEach((b, i) => { if (b && LK.breaks[i] && !LK.breaks[i].broken) damageBreakable(LK.breaks[i], 1e9); });
    }
    if (s.goals) { s.goals.rings.forEach((g, i) => RINGS[i] && markGoal(RINGS[i], g)); s.goals.flags.forEach((g, i) => FLAGS[i] && markGoal(FLAGS[i], g)); }
    if (s.checkpoint) { RESPAWN.at = new T.Vector3(...s.checkpoint.at); RESPAWN.yaw = s.checkpoint.yaw; SAVE.cpId = s.checkpoint.id; for (const c of SAVE.checkpoints) setCheckpointLook(c, c.id === SAVE.cpId); }
    for (const [id, st] of Object.entries(s.missions || {})) { const m = MISSIONS.all[id]; if (m) { m.state = st.state; m.step = st.step; } }
    MISSIONS.active = null;
    if (s.active && MISSIONS.all[s.active]) resumeMission(MISSIONS.all[s.active]);
    SAVE.data = s.data || {};
    P.pos.set(...s.pos); P.vel.set(0, 0, 0); P.yaw = s.yaw; P.visY = P.pos.y; P.act = null; P.climb = P.hang = P.pole = P.bar = null;
    if (P.formCr) P.formCr.pos.set(...s.pos);
    cam.yaw = P.yaw + Math.PI;
    EVT.emit('load', s);
    return true;
  }
  // ---- checkpoints: a post with a joint on top, lit amber once it is hers
  const CP_MAT = { off: new T.MeshStandardMaterial({ color: 0x9aa0a7, roughness: 0.5 }), on: new T.MeshStandardMaterial({ color: 0xffb020, emissive: 0x5a3a00, roughness: 0.4 }) };
  function setCheckpointLook(c, on) { c.ball.material = on ? CP_MAT.on : CP_MAT.off; }
  function addCheckpoint(x, y, z, opts) {
    opts = opts || {};
    const g = new T.Group();
    const post = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 1.4, 8), CP_MAT.off); post.position.y = 0.7;
    const ball = new T.Mesh(new T.SphereGeometry(0.12, 14, 10), CP_MAT.off); ball.position.y = 1.5;
    post.castShadow = ball.castShadow = true;
    g.add(post, ball); g.position.set(x, y, z); scene.add(g);
    const c = { id: opts.id || 'cp' + SAVE.checkpoints.length, x, y, z, r: opts.radius || 1.5, yaw: opts.yaw || 0, ball, g, name: opts.name || '' };
    SAVE.checkpoints.push(c);
    return c;
  }
  function touchCheckpoint(c) {
    RESPAWN.at = new T.Vector3(c.x, c.y, c.z); RESPAWN.yaw = c.yaw; SAVE.cpId = c.id;
    for (const o of SAVE.checkpoints) setCheckpointLook(o, o === c);
    toast('Checkpoint' + (c.name ? ': ' + c.name : '')); sfx('ring', 0.6, c.g.position);
    if (CFG.save === undefined || CFG.save.auto !== false) saveGame('auto');
    EVT.emit('checkpoint', c.id);
  }
  // ---- missions
  const MISSIONS = { all: {}, active: null, giver: [] };
  function defineMission(spec) {
    if (!spec || !spec.id || !Array.isArray(spec.steps)) throw new Error('kit.mission: { id, title, steps: [...] }');
    const m = Object.assign({ title: spec.id }, spec, { state: 'ready', step: 0, t: 0, count: 0, timeLeft: null });
    MISSIONS.all[m.id] = m;
    if (spec.giver) {   // a post that starts it when she walks up to it
      const [x, y, z] = spec.giver;
      const c = addCheckpoint(x, y, z, { id: 'giver:' + m.id }); c.giverFor = m.id; c.ball.material = new T.MeshStandardMaterial({ color: 0x3d95ff, emissive: 0x0a2a5a });
      SAVE.checkpoints.pop(); MISSIONS.giver.push(c);
    }
    return m;
  }
  function startMission(id) {
    const m = MISSIONS.all[id];
    if (!m) throw new Error('kit.startMission: no mission ' + id);
    if (MISSIONS.active && MISSIONS.active !== m) failMission('Replaced by ' + m.title, true);
    m.state = 'active'; m.step = 0; MISSIONS.active = m;
    toast(m.title); sfx('flag', 1);
    EVT.emit('missionStart', m.id);
    if (m.onStart) m.onStart(KIT_REF());
    enterStep(m);
  }
  function resumeMission(m) { MISSIONS.active = m; m.state = 'active'; enterStep(m); }
  const stepOf = (m) => m.steps[m.step];
  function enterStep(m) {
    const s = stepOf(m);
    m.t = 0; m.count = 0; m.timeLeft = s.time || null; m.knockBase = 0;
    if (s.items && MOD.items) s.items.forEach(([type, x, y, z]) => placeItem(type, x, y, z));
    if (s.lines) playDialogue(s.lines);
    if (s.onStart) s.onStart(KIT_REF());
    EVT.emit('missionStep', m.id, m.step);
    renderMission();
  }
  function stepDone(m) {
    const s = stepOf(m);
    if (s.onDone) s.onDone(KIT_REF());
    sfx('ring', 0.8);
    m.step++;
    if (m.step >= m.steps.length) {
      m.state = 'done'; MISSIONS.active = null;
      toast(m.title + ': complete!'); sfx('all');
      if (P.grounded && !P.act) P.act = { type: 'emote', name: 'cheer', t: 0 };
      EVT.emit('missionDone', m.id);
      if (m.onComplete) m.onComplete(KIT_REF());
      renderMission();
      return;
    }
    enterStep(m);
  }
  function failMission(reason, quiet) {
    const m = MISSIONS.active;
    if (!m) return;
    m.state = 'failed'; MISSIONS.active = null;
    if (!quiet) { toast(m.title + ' failed' + (reason ? ': ' + reason : '')); sfx('bonk', 0.6); }
    EVT.emit('missionFail', m.id, reason);
    if (m.onFail) m.onFail(KIT_REF(), reason);
    renderMission();
  }
  // Is the current step's goal met? Goal kinds: reach, pickup, knock, talk (its lines finished), check (a function).
  function goalMet(m, dt) {
    const s = stepOf(m), g = s.goal || (s.lines ? { talk: true } : {});
    if (g.reach) { const [x, y, z] = g.reach, r = g.radius || 2; return Math.hypot(P.pos.x - x, P.pos.z - z) < r && Math.abs(P.pos.y - (y || 0)) < Math.max(2.5, r); }
    if (g.pickup) return MOD.items && ITEMS.carried.some((i) => i.type === g.pickup);
    if (g.knock) return m.count >= g.knock;
    if (g.talk) return !DLG.lines.length;
    if (g.check) return !!g.check(KIT_REF(), m);
    if (g.wait) return m.t >= g.wait;
    return false;
  }
  EVT.on('knock', (p) => { const m = MISSIONS.active; if (m && stepOf(m).goal && stepOf(m).goal.knock && (!stepOf(m).goal.tech || p.role)) m.count++; });
  function updateMissions(dt) {
    for (const c of SAVE.checkpoints) if (c.id !== SAVE.cpId && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < c.r && Math.abs(P.pos.y - c.y) < 2) touchCheckpoint(c);
    for (const c of MISSIONS.giver) {
      const m = MISSIONS.all[c.giverFor];
      c.g.visible = m.state !== 'active' && m.state !== 'done';
      if (c.g.visible && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < 1.4 && Math.abs(P.pos.y - c.y) < 2 && !MISSIONS.active) startMission(m.id);
    }
    updateDialogue(dt);
    const m = MISSIONS.active;
    if (!m) { MISSIONS.ui.panel.hidden = true; MISSIONS.ui.mark.style.display = 'none'; return; }
    m.t += dt;
    if (m.timeLeft !== null) { m.timeLeft -= dt; if (m.timeLeft <= 0) return failMission('out of time'); }
    if (goalMet(m, dt)) return stepDone(m);
    renderMission();
    // the waypoint: a diamond over the place, pinned to the screen edge when it is off screen
    const g = stepOf(m).goal || {}, at = g.reach || g.at;
    const mk = MISSIONS.ui.mark;
    if (!at) { mk.style.display = 'none'; return; }
    const v = new T.Vector3(at[0], (at[1] || 0) + 2, at[2]).project(camera);
    let x = (v.x + 1) / 2, y = (1 - v.y) / 2;
    if (v.z > 1) { x = 1 - x; y = 0.92; }
    const pad = 0.04; x = clamp(x, pad, 1 - pad); y = clamp(y, pad + 0.06, 1 - pad);
    mk.style.display = 'block'; mk.style.left = (x * innerWidth).toFixed(0) + 'px'; mk.style.top = (y * innerHeight).toFixed(0) + 'px';
    mk.textContent = Math.round(Math.hypot(P.pos.x - at[0], P.pos.z - at[2])) + ' m';
  }
  function renderMission() {
    const m = MISSIONS.active, ui = MISSIONS.ui;
    if (!m) { ui.panel.hidden = true; return; }
    const s = stepOf(m), g = s.goal || {};
    ui.panel.hidden = false;
    const extra = g.knock ? ' (' + m.count + ' / ' + g.knock + ')' : '';
    const time = m.timeLeft !== null ? ' · ' + Math.max(0, m.timeLeft).toFixed(0) + ' s' : '';
    ui.panel.innerHTML = '<b>' + m.title + '</b><br>' + (s.text || '') + extra + time;
  }
  // ---- dialogue: lines one after another in a subtitle box; the hero's lines also as a speech bubble
  const DLG = { lines: [], t: 0 };
  function playDialogue(lines) { DLG.lines = lines.map((l) => (typeof l === 'string' ? { who: '', text: l } : l)); DLG.t = 0; showLine(); }
  function showLine() {
    const l = DLG.lines[0], box = MISSIONS.ui.dlg;
    if (!l) { box.hidden = true; return; }
    box.hidden = false; box.innerHTML = (l.who ? '<b>' + l.who + ':</b> ' : '') + l.text;
    if (l.who === 'me' || l.who === 'hero') say(l.text, nodes.head);
  }
  function updateDialogue(dt) {
    if (!DLG.lines.length) return;
    DLG.t += dt;
    const l = DLG.lines[0], dur = l.time || Math.max(2, l.text.length * 0.06);
    if (DLG.t >= dur) { DLG.lines.shift(); DLG.t = 0; showLine(); }
  }
  (function missionUI() {
    const panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);background:rgba(20,24,29,.78);color:#eef1f4;border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:6px 12px;font-size:13px;line-height:1.35;text-align:center;max-width:min(420px,70vw);z-index:6;pointer-events:none';
    panel.hidden = true; document.body.appendChild(panel);
    const mark = document.createElement('div');
    mark.style.cssText = 'position:fixed;left:0;top:0;transform:translate(-50%,-50%);background:#3d95ff;color:#fff;font:700 11px system-ui,sans-serif;padding:2px 6px;border-radius:6px;box-shadow:0 0 3px #000;pointer-events:none;display:none;z-index:6';
    document.body.appendChild(mark);
    const dlg = document.createElement('div');
    dlg.style.cssText = 'position:fixed;left:50%;bottom:calc(120px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(20,24,29,.85);color:#eef1f4;border-radius:8px;padding:8px 14px;font-size:14px;max-width:min(560px,80vw);z-index:6;pointer-events:none';
    dlg.hidden = true; document.body.appendChild(dlg);
    MISSIONS.ui = { panel, mark, dlg };
    const tools = $('tools');
    if (tools) for (const [id, label, fn] of [['bSave', 'Save', () => { if (saveGame('manual')) toast('Saved'); }], ['bLoad', 'Load', () => { toast(loadGame('manual') ? 'Loaded' : 'No save yet'); }]]) {
      const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = label;
      tools.insertBefore(b, $('bReset') || null); tap(id, fn);
    }
  })();
  let KIT_REF = () => window.greybox && window.greybox.kit;
  // The showcase's demo mission: a run from the yard into the city.
  function showcaseMission() {
    if (!MOD.yard || !MOD.city || CFG.noShowcaseMission) return;
    defineMission({ id: 'demo', title: 'First run', giver: [-30, 0, -18], steps: [
      { text: 'Hear the briefing', lines: [{ who: 'Radio', text: 'Testing, testing. Get to the plaza downtown, fast.' }, { who: 'me', text: 'On my way.' }] },
      { text: 'Reach the downtown plaza', goal: { reach: [65, 0.15, 21], radius: 4 }, time: 90 },
      { text: 'Pick up the baton by the fountain', items: [['baton', 66, 0.15, 24]], goal: { pickup: 'baton' } },
      { text: 'Lie low: wait it out', goal: { wait: 3 } }
    ] });
    addCheckpoint(60, 0.15, 14, { id: 'plaza', name: 'Downtown', yaw: 0 });
  }
  /* ---------------------------------------------------------------- TWO PLAYERS
     A second hero on a second controller, sharing one camera. Turn it on with Menu > 2 Players, kit.twoPlayer(true),
     or `players: 2` in the config. With two controllers, the second one plays; with one, she plays on keyboard and mouse
     and the controller is player two. Player two has the same body and moves (run, jump, climb, vault, hang, wall-run,
     poles, bars, swimming, rolls and kicks), drawn in other colours; powers, beast forms and items stay with player one.
     The camera frames both and pulls back as they spread out; too far apart, player two is brought back. */
  const TWO = { on: false, inP2: false, padIndex: -1, prev: [], ctx: null, input: null, label: null };
  const P2_COLORS = { spine: 0x2ec4b6, left: 0xb36bff, right: 0xffd166, bone: 0xf2f3f5, skull: 0xe0e6ea };
  function twoPlayer(on) {
    on = on === undefined ? !TWO.on : !!on;
    if (on === TWO.on) return TWO.on;
    if (on) {
      const pads = [...gamepads()].filter((g) => g && g.connected);
      const p2pad = pads.length >= 2 ? pads[1] : pads.length === 1 && device !== 'pad' ? pads[0] : pads[1] || null;
      TWO.padIndex = p2pad ? p2pad.index : -1;
      if (!TWO.ctx) {   // build player two the first time: a skeleton, a body state, an animation state
        const r = buildHeroRig(P2_COLORS);
        TWO.ctx = { P: newPlayer(), anim: newAnim(), rig: r.rig, nodes: r.nodes, jointList: r.jointList, solePoints: r.solePoints };
        TWO.input = Object.fromEntries(Object.entries(input).map(([k, v]) => [k, typeof v === 'number' ? 0 : typeof v === 'boolean' ? false : v]));
        const el = document.createElement('div');
        el.style.cssText = 'position:fixed;left:0;top:0;transform:translate(-50%,-100%);font:800 12px system-ui,sans-serif;color:#2ec4b6;text-shadow:0 0 3px #000;pointer-events:none;z-index:5';
        el.textContent = 'P2'; document.body.appendChild(el); TWO.label = el;
      }
      const c = TWO.ctx;
      c.P.pos.set(P.pos.x + Math.cos(P.yaw) * 1.2, P.pos.y, P.pos.z - Math.sin(P.yaw) * 1.2); c.P.visY = c.P.pos.y; c.P.yaw = P.yaw;
      c.rig.visible = true; TWO.label.style.display = 'block';
      TWO.on = true;
      toast(TWO.padIndex >= 0 ? 'Player two: controller ' + (TWO.padIndex + 1) : 'Player two needs a controller (connect one and press a button)');
    } else {
      TWO.on = false;
      if (TWO.ctx) { TWO.ctx.rig.visible = false; TWO.label.style.display = 'none'; }
      toast('One player');
    }
    if ($('b2P')) $('b2P').classList.toggle('on', TWO.on);
    return TWO.on;
  }
  // Run fn as player two: player two's state, skeleton and controller stand in for hers, then everything is put back.
  function asP2(fn) {
    const c = TWO.ctx, save = { P, anim, rig, nodes, jointList, solePoints, riding, rd: RD.on, shiftK: Object.assign({}, SHIFT.k), stride: STRETCH.stride, invuln: LOCK.invuln };
    const inputSave = Object.assign({}, input);
    P = c.P; anim = c.anim; rig = c.rig; nodes = c.nodes; jointList = c.jointList; solePoints = c.solePoints;
    riding = false; RD.on = false; for (const k in SHIFT.k) SHIFT.k[k] = 0; STRETCH.stride = 1; LOCK.invuln = 0;
    Object.assign(input, TWO.input);
    TWO.inP2 = true;
    try { fn(); }
    finally {
      TWO.inP2 = false;
      P = save.P; anim = save.anim; rig = save.rig; nodes = save.nodes; jointList = save.jointList; solePoints = save.solePoints;
      riding = save.riding; RD.on = save.rd; Object.assign(SHIFT.k, save.shiftK); STRETCH.stride = save.stride; LOCK.invuln = save.invuln;
      Object.assign(input, inputSave);
    }
  }
  // Player two's controller, read the way hers is: stick moves (relative to the shared camera), A jump, B crouch,
  // RT sprint, RB roll, X kick, d-pad emotes.
  function readP2() {
    const I = TWO.input;
    for (const k in I) if (typeof I[k] === 'boolean') I[k] = false;
    I.mx = I.my = 0; I.emote = false;
    const pads = gamepads();
    const gp = pads && TWO.padIndex >= 0 ? pads[TWO.padIndex] : null;
    if (!gp || !gp.connected) {   // grab the first controller that isn't hers once one appears
      for (const g of pads || []) if (g && g.connected && g.buttons.some((b) => b.pressed) && (device !== 'pad' || g.index !== padInUse())) TWO.padIndex = g.index;
      return;
    }
    const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5));
    const edge = (i) => { const now = b(i), was = TWO.prev[i]; TWO.prev[i] = now; return now && !was; };
    const dz = (v) => Math.abs(v) < 0.15 ? 0 : v;
    let mx = dz(gp.axes[0] || 0), my = -dz(gp.axes[1] || 0);
    const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
    I.mx = mx; I.my = my;
    I.sprint = b(7); I.up = b(0); I.down = b(1);
    I.jump = edge(0); I.crouch = edge(1); I.roll = edge(5); I.kick = edge(2);
    if (edge(12)) I.emote = 0; if (edge(15)) I.emote = 1; if (edge(13)) I.emote = 2; if (edge(14)) I.emote = 3;
  }
  const padInUse = () => { const pads = gamepads(); for (const g of pads || []) if (g && g.connected && g.index !== TWO.padIndex) return g.index; return -1; };
  function updateP2(dt) {
    if (!TWO.on) return;
    readP2();
    asP2(() => updatePlayer(dt));
    const a = P.form !== 'human' && P.formCr ? P.formCr.pos : P.pos, b = TWO.ctx.P.pos;
    const d = Math.hypot(a.x - b.x, a.z - b.z);
    if (d > 28 || b.y < -20) {   // too far for one camera: bring player two back beside her
      b.set(a.x - Math.sin(P.yaw) * 1.5, a.y + 0.5, a.z - Math.cos(P.yaw) * 1.5); TWO.ctx.P.vel.set(0, 0, 0); TWO.ctx.P.visY = b.y;
      toast('Player two caught up');
    } else if (d < 0.6 && d > 1e-3 && Math.abs(a.y - b.y) < 1.5) {   // they don't walk through each other
      const push = (0.6 - d) / 2, nx = (b.x - a.x) / d, nz = (b.z - a.z) / d;
      b.x += nx * push; b.z += nz * push; if (P.form === 'human') { P.pos.x -= nx * push; P.pos.z -= nz * push; }
    }
  }
  function poseP2(dt, t) {
    if (!TWO.on) return;
    asP2(() => { pose(dt, t); shoulderRhythm(); });
    const v = new T.Vector3(TWO.ctx.P.pos.x, TWO.ctx.P.visY + 2.05 * HERO_K, TWO.ctx.P.pos.z).project(camera);
    TWO.label.style.display = v.z < 1 ? 'block' : 'none';
    TWO.label.style.left = ((v.x + 1) / 2 * innerWidth).toFixed(0) + 'px'; TWO.label.style.top = ((1 - v.y) / 2 * innerHeight).toFixed(0) + 'px';
  }
  // The shared camera: aimed between them, far enough back to see both.
  function twoCamera(tx, ty, tz) {
    if (!TWO.on || ctrl !== 'human') return null;
    const b = TWO.ctx.P, d = Math.hypot(tx - b.pos.x, tz - b.pos.z);
    return { x: (tx + b.pos.x) / 2, y: (ty + b.visY + 1.2) / 2, z: (tz + b.pos.z) / 2, dist: Math.max(cam.dist, 3 + d * 0.85) };
  }
  (function twoButton() {
    const tools = $('tools');
    if (!tools) return;
    const btn = document.createElement('button'); btn.id = 'b2P'; btn.type = 'button'; btn.textContent = '2 Players';
    tools.insertBefore(btn, $('bQuality') || $('bReset') || null);
    tap('b2P', () => twoPlayer());
  })();
  /* ---------------------------------------------------------------- BATCHING AND QUALITY
     The same picture in far fewer draw calls. Every frame, before rendering:
       - meshes that share a geometry and a material (every joint ball and bone of every skeleton, lamp posts, car
         wheels) are drawn as one instanced batch per pair;
       - meshes that have not moved for a second, near the top of the scene (level blocks, buildings, street pieces) are
         merged into one mesh per material per 48 m cell. One that later moves, changes material or hides leaves its
         cell for good and the cell is rebuilt.
     The original meshes stay where they were, on a layer the camera does not draw, so game code, raycasts, picking,
     swapping and hiding all keep working on them. Transparent, skinned and multi-material meshes are drawn as usual.
     Quality (Menu > Quality, or `quality` in the config): auto, high, medium, low. Only shadows change: their map size,
     softness and reach. Auto picks from the device and steps down if the frame rate stays under 50. */
  const BATCH = { on: CFG.batching !== false, groups: new Map(), cells: new Map(), root: new T.Group(), frame: 0, calls: 0 };
  BATCH.root.name = 'batches';
  scene.add(BATCH.root);
  const HIDDEN_LAYER = 1;
  for (const r of [ray, ray2]) r.layers.enableAll();   // picking and the camera's wall check still see the originals
  const STILL_TIME = 1, CELL = 48;   // still for a second: merge it
  function batchable(o) {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.noBatch || o.parent === BATCH.root) return false;
    const m = o.material;
    if (!m || Array.isArray(m) || m.transparent || m.visible === false || o.morphTargetInfluences) return false;
    const g = o.geometry;
    if (!g || !g.attributes.position) return false;   // face groups only matter with a material array
    return true;
  }
  const keyOf = (o) => o.geometry.id + '|' + o.material.id + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0);
  function depthOf(o) { let d = 0; for (let p = o.parent; p && p !== scene; p = p.parent) d++; return d; }
  // ---- instanced groups
  function groupFor(o, key) {
    let G = BATCH.groups.get(key);
    if (!G) { G = { key, geo: o.geometry, mat: o.material, cast: o.castShadow, recv: o.receiveShadow, mesh: null, cap: 0, n: 0 }; BATCH.groups.set(key, G); }
    return G;
  }
  function ensureCap(G, n) {
    if (G.mesh && G.cap >= n) return;
    if (G.mesh) { BATCH.root.remove(G.mesh); G.mesh.dispose(); }
    G.cap = Math.max(16, Math.ceil(n * 1.5));
    G.mesh = new T.InstancedMesh(G.geo, G.mat, G.cap);
    G.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    G.mesh.frustumCulled = false; G.mesh.castShadow = G.cast; G.mesh.receiveShadow = G.recv;
    BATCH.root.add(G.mesh);
  }
  // ---- static cells
  const attrSig = (g) => Object.keys(g.attributes).sort().map((k) => k + g.attributes[k].itemSize).join(',') + (g.index ? 'i' : 'n');
  function cellFor(o, key) {
    const e = o.matrixWorld.elements, ck = key + '|' + attrSig(o.geometry) + '|' + Math.floor(e[12] / CELL) + ',' + Math.floor(e[14] / CELL);
    let C = BATCH.cells.get(ck);
    if (!C) { C = { key: ck, mat: o.material, cast: o.castShadow, recv: o.receiveShadow, members: new Set(), mesh: null, dirty: true }; BATCH.cells.set(ck, C); }
    return C;
  }
  const nMt = new T.Matrix3(), vBt = new T.Vector3();
  const GET = [T.BufferAttribute.prototype.getX, T.BufferAttribute.prototype.getY, T.BufferAttribute.prototype.getZ, T.BufferAttribute.prototype.getW];
  function buildCell(C) {
    if (C.mesh) { BATCH.root.remove(C.mesh); C.mesh.geometry.dispose(); C.mesh = null; }
    C.dirty = false;
    if (!C.members.size) return;
    const list = [...C.members], first = list[0].geometry, names = Object.keys(first.attributes);
    let nv = 0, ni = 0;
    for (const o of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
    const out = {};
    for (const n of names) out[n] = new Float32Array(nv * first.attributes[n].itemSize);
    const index = new Uint32Array(ni);
    let vo = 0, io = 0;
    for (const o of list) {
      const g = o.geometry, cnt = g.attributes.position.count;
      nMt.getNormalMatrix(o.matrixWorld);
      for (const n of names) {
        const a = g.attributes[n], s = a.itemSize, dst = out[n];
        for (let i = 0; i < cnt; i++) {
          if (n === 'position') { vBt.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); dst[(vo + i) * 3] = vBt.x; dst[(vo + i) * 3 + 1] = vBt.y; dst[(vo + i) * 3 + 2] = vBt.z; }
          else if (n === 'normal') { vBt.fromBufferAttribute(a, i).applyMatrix3(nMt).normalize(); dst[(vo + i) * 3] = vBt.x; dst[(vo + i) * 3 + 1] = vBt.y; dst[(vo + i) * 3 + 2] = vBt.z; }
          else for (let k = 0; k < s; k++) dst[(vo + i) * s + k] = GET[k].call(a, i);
        }
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) index[io++] = g.index.getX(i) + vo;
      else for (let i = 0; i < cnt; i++) index[io++] = vo + i;
      vo += cnt;
    }
    const geo = new T.BufferGeometry();
    for (const n of names) geo.setAttribute(n, new T.BufferAttribute(out[n], first.attributes[n].itemSize));
    geo.setIndex(new T.BufferAttribute(index, 1));
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    C.mesh = new T.Mesh(geo, C.mat);
    C.mesh.castShadow = C.cast; C.mesh.receiveShadow = C.recv; C.mesh.matrixAutoUpdate = false;
    BATCH.root.add(C.mesh);
  }
  // A mesh's record: how long it has been still, and where it is drawn from.
  function rec(o) {
    let r = o.userData._b;
    if (!r) { r = o.userData._b = { m: new Float64Array(16), still: 0, cell: null, dyn: depthOf(o) > 3 || !!(o.userData.dynamic || (o.parent && o.parent.userData.dynamic)), geo: 0, mat: 0, ver: -1, seen: 0, key: '' }; r.m.set(o.matrixWorld.elements); }
    return r;
  }
  function sameMatrix(r, o) { const a = r.m, b = o.matrixWorld.elements; for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-6) return false; return true; }
  function leaveCell(o, r) { if (r.cell) { r.cell.members.delete(o); r.cell.dirty = true; r.cell = null; } r.dyn = true; }
  const seenList = [];
  function batchFrame(dt) {
    if (!BATCH.on) return;
    BATCH.frame++;
    for (const c of scene.children) c.matrixWorldAutoUpdate = c.visible;   // hidden forms, parked creatures: skipped (code that asks for a world position still gets a fresh one)
    scene.updateMatrixWorld();
    scene.matrixWorldAutoUpdate = false;   // done once here, not again in render
    for (const G of BATCH.groups.values()) G.n = 0;
    seenList.length = 0;
    const f = BATCH.frame;
    scene.traverseVisible((o) => {
      if (o === BATCH.root) return;
      if (!batchable(o)) { if (o.userData._b) { leaveCell(o, o.userData._b); o.layers.set(0); o.userData._b = null; } return; }
      if (o.parent === BATCH.root) return;
      const r = rec(o);
      r.seen = f;
      if (o.layers.mask !== 1 << HIDDEN_LAYER) o.layers.set(HIDDEN_LAYER);
      const moved = !sameMatrix(r, o), changed = r.geo !== o.geometry.id || r.mat !== o.material.id || r.ver !== o.geometry.attributes.position.version;
      if (moved) r.m.set(o.matrixWorld.elements);
      if (r.cell) { if (moved || changed) leaveCell(o, r); else return; }   // drawn by its cell
      if (changed || !r.key) r.key = keyOf(o);
      r.geo = o.geometry.id; r.mat = o.material.id; r.ver = o.geometry.attributes.position.version;
      r.still = moved || changed ? 0 : r.still + (dt || 0.016);
      if (!r.dyn && r.still >= STILL_TIME) { const C = cellFor(o, o.material.id + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0)); C.members.add(o); C.dirty = true; r.cell = C; return; }
      seenList.push(o);
    });
    // anything in a cell that was not seen (hidden itself or by a parent) leaves it
    for (const C of BATCH.cells.values()) for (const o of C.members) if (o.userData._b.seen !== f) leaveCell(o, o.userData._b);
    for (const o of seenList) { const G = groupFor(o, o.userData._b.key); G.n++; }
    for (const G of BATCH.groups.values()) { if (G.n) ensureCap(G, G.n); G.i = 0; }
    for (const o of seenList) { const G = BATCH.groups.get(o.userData._b.key); G.mesh.instanceMatrix.array.set(o.matrixWorld.elements, 16 * G.i++); }
    for (const [k, G] of BATCH.groups) {
      if (!G.mesh) continue;
      G.mesh.count = G.n; G.mesh.visible = G.n > 0;
      if (G.n) G.mesh.instanceMatrix.needsUpdate = true;
      else if (BATCH.frame % 600 === 0) { BATCH.root.remove(G.mesh); G.mesh.dispose(); BATCH.groups.delete(k); }   // long unused
    }
    for (const C of BATCH.cells.values()) if (C.dirty) buildCell(C);
    for (const C of BATCH.cells.values()) C.mesh && C.mesh.updateMatrixWorld();
  }
  function batchStats() {
    let inst = 0, cells = 0, merged = 0;
    for (const G of BATCH.groups.values()) if (G.n) { inst++; }
    for (const C of BATCH.cells.values()) if (C.mesh) { cells++; merged += C.members.size; }
    return { drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, instancedBatches: inst, staticCells: cells, mergedMeshes: merged };
  }

  // ---- quality: shadows only
  const QUALITY = {
    high: { map: 2048, type: T.PCFSoftShadowMap, reach: 1 },
    medium: { map: 1024, type: T.PCFShadowMap, reach: 0.8 },
    low: { map: 512, type: T.PCFShadowMap, reach: 0.6 }
  };
  const QL = { want: 'auto', tier: 'high', fps: 60, slowT: 0, steppedT: 0, baseCam: null };
  try { QL.want = localStorage.getItem('greybox-quality') || CFG.quality || 'auto'; } catch (err) { QL.want = CFG.quality || 'auto'; }
  function autoTier() {
    const phone = window.matchMedia && window.matchMedia('(pointer: coarse)').matches, cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    if (phone) return cores >= 8 && mem >= 6 ? 'medium' : 'low';
    return cores >= 4 ? 'high' : 'medium';
  }
  function applyQuality(tier) {
    const q = QUALITY[tier];
    QL.tier = tier;
    const sc = sun.shadow.camera;
    if (!QL.baseCam) QL.baseCam = { l: sc.left, r: sc.right, t: sc.top, b: sc.bottom, far: sc.far };
    sc.left = QL.baseCam.l * q.reach; sc.right = QL.baseCam.r * q.reach; sc.top = QL.baseCam.t * q.reach; sc.bottom = QL.baseCam.b * q.reach;
    sc.updateProjectionMatrix();
    if (sun.shadow.mapSize.x !== q.map) { sun.shadow.mapSize.set(q.map, q.map); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    renderer.shadowMap.type = q.type; renderer.shadowMap.needsUpdate = true;
    if ($('bQuality')) $('bQuality').textContent = 'Quality: ' + (QL.want === 'auto' ? 'auto (' + tier + ')' : tier);
  }
  function setQuality(want) {
    QL.want = want;
    try { localStorage.setItem('greybox-quality', want); } catch (err) { /* storage blocked */ }
    QL.slowT = 0;
    applyQuality(want === 'auto' ? autoTier() : want);
  }
  function qualityTick(dt) {   // auto: a lower tier after 4 s under 50 fps
    if (dt <= 0) return;
    QL.fps = lerp(QL.fps, 1 / dt, 0.05);
    if (QL.want !== 'auto' || document.hidden) return;
    QL.steppedT += dt;
    QL.slowT = QL.fps < 50 ? QL.slowT + dt : 0;
    if (QL.slowT > 4 && QL.steppedT > 6 && QL.tier !== 'low') {
      applyQuality(QL.tier === 'high' ? 'medium' : 'low');
      QL.slowT = 0; QL.steppedT = 0;
    }
  }
  (function qualityButton() {
    const tools = $('tools');
    if (!tools) return;
    const b = document.createElement('button'); b.id = 'bQuality'; b.type = 'button';
    tools.insertBefore(b, $('bReset') || null);
    tap('bQuality', () => { const order = ['auto', 'high', 'medium', 'low']; setQuality(order[(order.indexOf(QL.want) + 1) % order.length]); toast('Quality: ' + QL.want + (QL.want === 'auto' ? ' (' + QL.tier + ')' : '') + ' (shadows)'); });
  })();
  setQuality(QL.want);
  /* ---------------------------------------------------------------- LOOP */
  const statsEl = $('stats');
  let last = performance.now(), statTimer = 0;
  const HOOKS = [];
  // Test mode (greybox.test): hold the real-time loop, then step frames at a fixed rate, drawing only when asked.
  const TEST = { hold: false, stepping: false, dt: 1 / 60, render: false };
  // One bad frame must never stop the game: the error is reported (as a page error) and the loop carries on.
  let frameErrors = 0;
  function frame(now) {
    try { frameBody(now); }
    catch (err) {
      if (frameErrors++ < 5) setTimeout(() => { throw err; });
      if (TEST.stepping) throw err;
    }
  }
  function frameBody(now) {
    if (TEST.hold && !TEST.stepping) return;
    if (BOOTED.frame && !TEST.stepping) { last = now; return; }   // an imported world is booted on top: this game waits
    const dt = TEST.stepping ? TEST.dt : clamp((now - last) / 1000, 0, 0.05);   // the first frame's timestamp can be earlier than `last`
    last = now;
    readInput();
    if (input.joints) {
      showLabels = !showLabels;
      labelBox.hidden = !showLabels;
      $('bJoints').classList.toggle('on', showLabels);
    }
    if (input.help) { $('help').hidden = !$('help').hidden; $('bHelp').classList.toggle('on', !$('help').hidden); }
    if (input.pose) togglePose();
    if (input.mute) toggleSound();
    if (input.trail) toggleTrail();
    if (input.playAs && !PM.on) switchChar();
    if (ctrl === 'human' && !PM.on && !MORPH.on && !riding) {   // shapeshifting
      if ((input.morph || (input.unmorph && P.form !== 'human')) && isJammed()) jammedNote();
      else if (input.morph) {   // the next form she has unlocked
        const list = FORM_ORDER.filter((f) => f === 'human' || can('form', f));
        if (list.length < 2) toast('No forms unlocked');
        else { transformTo(list[(list.indexOf(P.form) + 1) % list.length], now / 1000); powerUsed(); }
      }
      else if (input.unmorph && P.form !== 'human') { transformTo('human', now / 1000); powerUsed(); }
    } else if (ctrl === 'human' && riding && input.morph) toast('Get off the ocelot to transform');
    if (PM.on) poseTick(dt);   // everything holds still while you pose
    else {
      if (input.reset) {
        if (riding) getOff();
        if (MORPH.on) { for (const o of [MORPH.mesh, MORPH.srcLines, MORPH.tgtLines]) scene.remove(o); MORPH.on = false; }
        if (P.form !== 'human') { hideForm(P.form); FORMS[P.form].off = true; P.form = heroForm = 'human'; P.formCr = null; uiKey = ''; renderHints(); }
        rig.visible = true;
        if (P.carry) dropProp(false);
        if (MOD.stretch) { STRETCH.swing = STRETCH.yank = STRETCH.sling = null; for (const S of ['L', 'R']) STRETCH.arms[S].state = 'idle'; }
        if (MOD.items) { ITEMS.act = null; ITEMS.grapple = null; for (const it of ITEMS.world) if (it.home) { it.pos.copy(it.home); it.rot.set(0, it.homeYaw, 0); settleItem(it); } }
        tailReset(); shiftReset();
        if (MOD.mount) resetMount();
        if (MOD.dog) dogTeleport({ x: 0, z: 0, y: 0, yaw: 0 });
        ball.state = 'hand'; DOG.act = null; DOG.mode = 'follow';
        for (const p of PROPS) resetProp(p);
        if (ctrl !== 'human') { ctrl = 'dog'; switchChar(); }   // back to the skeleton
      }
      if (ctrl === 'human' && P.form === 'human' && !MORPH.on) {
        combatInput();   // lock-on, dodge, lunge, breakfall
        itemInput();   // use, aim, throw, next item (before the kick and the ball claim those keys)
        if (MOD.stretch) stretchInput();   // empty hands: swing, yank, slingshot
        if (input.call) druidCommand();
        if (!riding) shiftInput();
        if (input.throwBall) throwBall();
        if (input.dogTrick) dogTrick();
        if (input.ride) {
          if (riding) getOff();
          else if (P.carry) dropProp(false);
          else {   // whichever is closest: the dog, the ocelot, or something to pick up
            const opts = [];
            if (nearDog()) opts.push([Math.hypot(P.pos.x - DOG.pos.x, P.pos.z - DOG.pos.z), petDog]);
            if (nearMount()) opts.push([Math.hypot(P.pos.x - M.pos.x, P.pos.z - M.pos.z) - 1.5, () => { if (P.carry) dropProp(false); mountUp(); }]);
            const pr = nearestProp(1.4);
            if (pr) opts.push([pr.d, () => pickUp(pr.p)]);
            const sw = nearestSwitch(1.6);
            if (sw) opts.push([sw.d - 0.1, () => flipSwitch(sw.s)]);
            const ni = MOD.items && nearestItem(1.4);
            if (ni) opts.push([ni.d - 0.05, () => pickUpItem(ni.it)]);
            opts.sort((a, b) => a[0] - b[0]);
            if (opts.length) opts[0][1]();
            else if (MOD.items && device === 'pad' && ITEMS.hand) useItem();   // X with nothing to pick up: use what she holds
            else if (MOD.stretch && device === 'pad') stretchAction();
          }
        }
      }
      updateMovers(dt);
      updateLevelKit(dt);
      updateProps(dt);
      if (!riding) {
        if (MORPH.on) updateMorph(dt);   // the hero keeps moving while changing shape
        else if (P.form !== 'human') updateHeroForm(dt);
        else if (ctrl === 'human') { updateVine(dt); updatePlayer(dt); }
        else {   // you are someone else: the skeleton stands where you left it
          const saved = Object.assign({}, input);
          for (const k of Object.keys(input)) {
            if (typeof input[k] === 'boolean') input[k] = false;
            else if (typeof input[k] === 'number' && k !== 'dYaw' && k !== 'dPitch' && k !== 'zoom') input[k] = 0;
          }
          input.emote = false;
          updatePlayer(dt);
          Object.assign(input, saved);
        }
      }
      if (MOD.stretch) updateStretch(dt);
      updateP2(dt);   // player two (TWO PLAYERS)
      updateCombat(dt);
      if (MOD.mount) updateMount(dt);
      if (riding) { P.pos.copy(M.pos); P.vel.copy(M.vel); P.visY = M.visY; P.yaw = M.yaw; }
      if (MOD.dog) updateDog(dt);
      updateCritters(dt);
      collideBodies(dt);
      if (MOD.physicsToys) { updateSeesaw(dt); updateWreck(dt); }
      updateCityLife(dt);
      updateCrewWorld(dt);
      updatePowers(dt);
      updateDrones(dt);
      updateJam(dt);
      updateDebris(dt);
      updateItems(dt);
      updateBall(dt);
      // Trampolines.
      if (!riding && P.form === 'human' && P.grounded && bounceOn(P)) P.coyote = 0;
      if (M.state === 'land' && M.grounded) bounceOn(M);
      if (!DOG.aboard && DOG.grounded) bounceOn(DOG);
      for (const cr of CRITTERS) if (!cr.off && cr.state === 'land' && cr.grounded) bounceOn(cr);
      for (const p of PROPS) if (!p.carried && p.grounded) bounceOn(p);
      updateTopplers(dt);
      updateShift(dt);
      updateReactions(dt);
      if (P.form === 'human' && !MORPH.on) { pose(dt, now / 1000); poseFlinch(); shoulderRhythm(); poseShift(dt); if (MOD.items) poseItem(dt, now / 1000); if (MOD.stretch) poseStretch(dt); poseCombat(); }
      poseP2(dt, now / 1000);
      if (MOD.mount) poseMount(dt, now / 1000);
      if (MOD.dog) poseDog(dt, now / 1000);
      poseCritters(dt, now / 1000);
      renderTail(dt);
      updateTrail(dt);
      placeBall();
      ballMesh.visible = MOD.dog && !(ball.state === 'hand' && (P.form !== 'human' || MORPH.on));   // the ball belongs with the dog
      placeCarried();
      updateRideUI();
      updateGoals(dt, now / 1000);
      updateDistrict(dt);
      updateTriggers();
      updateInteriors(dt);
      updateAssetRigs();   // models follow their skeletons (kit.attachModel)
      updateMissions(dt);   // checkpoints, mission steps, dialogue
      for (const f of HOOKS) f(dt, now / 1000);   // a game's own per-frame code (greybox.kit.onUpdate)
    }
    updateCamera(dt);
    updateBubble(dt);
    updateListener();   // the ears follow the camera (SOUND)
    batchFrame(dt);   // instanced and merged draws (BATCHING)
    qualityTick(dt);
    if (!TEST.stepping || TEST.render) renderer.render(scene, camera);
    if (showLabels) updateLabels();
    statTimer -= dt;
    if (statTimer <= 0) {
      statTimer = 0.15;
      const sec = securityStatus();
      $('power').textContent = (sec ? sec + ' · ' : '') + (P.form !== 'human' && ctrl === 'human' ? FORM_CMD_NAME[P.form] + ' (G) ' + (FORMCMD.cd > 0 ? FORMCMD.cd.toFixed(1) + 's' : 'ready') + (FORMCMD.carry ? ' · carrying' : '')
        : P.form === 'human' && ctrl === 'human' ? ['snare', 'launch', 'vine', 'wall'].map((n) => { const c = POWER[n + 'CD']; return n + ' ' + (c > 0 ? c.toFixed(1) + 's' : 'ready'); }).join(' · ') : '') + (isJammed() ? ' · JAMMED' : '');
      const sp = Math.hypot(P.vel.x, P.vel.z);
      let state;
      if (ctrl !== 'human') {
        const cr = CRITTERS.find((q) => q.id === ctrl), who = ctrl === 'dog' ? DOG : cr;
        const what = cr && cr.act ? cr.act.name : who.state === 'wall' ? 'climbing' : who.state === 'fly' ? 'flying' : who.state === 'swim' ? 'swimming'
          : !who.grounded ? 'air' : Math.hypot(who.vel.x, who.vel.z) > 0.3 ? 'moving' : 'still';
        state = 'playing as the ' + (ctrl === 'dog' ? 'Shiba' : cr.label.toLowerCase()) + ' · ' + what;
      } else if (MORPH.on) {
        state = 'transforming';
      } else if (P.form !== 'human') {
        const cr = P.formCr;
        state = 'as ' + FORM_NAME[P.form].replace(/^an? /, '') + ' · ' + (cr.act ? cr.act.name : cr.state === 'wall' ? 'climbing' : cr.state === 'fly' ? 'flying'
          : cr.state === 'swim' ? 'swimming' : !cr.grounded ? 'air' : Math.hypot(cr.vel.x, cr.vel.z) > 0.3 ? 'moving' : 'still');
      } else if (riding) {
        state = 'riding · ' + (M.state === 'fly' ? 'flying · ' + Math.max(0, M.pos.y - groundBelow(M, 0.1, 0.1)).toFixed(0) + ' m up'
          : M.state === 'swim' ? (M.pos.y < WATER_Y - MT.floatDepth - 0.5 ? 'diving' : 'swimming')
          : !M.grounded ? 'leaping' : M.act ? MLABEL[M.act.name].toLowerCase() : sp > 8 ? 'gallop' : sp > 0.5 ? 'walk' : 'standing');
      } else {
        const ACT = { ragdoll: 'tumbling', roll: 'rolling', flip: 'flip', slide: 'sliding', walljump: 'wall jump', djump: 'double jump', skid: 'skidding',
                      vault: 'vaulting', kick: 'kicking', bonk: P.act && P.act.heavy ? 'getting up' : 'staggering', stumble: 'stumbling', wallcatch: 'caught on a wall', dazed: 'dazed', netted: 'netted' };
        state = P.tailHang ? 'hanging by the tail' : P.zip ? 'zipline' : P.act ? (P.act.type === 'emote' ? (EMOTE_LABEL[P.act.name] || 'fidget').toLowerCase() : ACT[P.act.type])
          : P.climb ? 'climbing' : P.mantle ? 'pulling up' : P.swim ? (P.pos.y < WATER_Y - SWIM_FLOAT - 0.4 ? 'diving' : 'swimming') : !P.grounded ? (P.jumpKind === 'long' ? 'long jump' : P.jumpKind === 'high' ? 'high jump' : 'air') : P.crouch ? 'crouch'
          : P.teeter ? 'teetering' : sp > 6.8 ? 'full sprint' : sp > 5 ? 'sprint' : sp > 2.2 ? 'jog' : sp > 0.3 ? 'walk' : 'idle';
      }
      const who = ctrl === 'dog' ? DOG : CRITTERS.find((q) => q.id === ctrl);
      const speed = who ? Math.hypot(who.vel.x, who.vel.z) : sp;
      statsEl.textContent = (JOINT_COUNT + MOUNT_JOINTS + DOG_JOINTS + CRITTERS.reduce((n, c) => n + (c.cfg.hero ? 0 : c.joints.length), 0) + window.CREATURES.find((c) => c.id === 'rat').defs.filter((d) => !d.end).length) + ' joints · ' + state + ' · ' + speed.toFixed(1) + ' m/s · ' + Math.round(QL.fps) + ' fps';
      $('goals').textContent = 'Rings ' + RINGS.filter((q) => q.got).length + ' / ' + RINGS.length +
        ' · Flags ' + FLAGS.filter((q) => q.got).length + ' / ' + FLAGS.length;
    }
    if (!TEST.stepping) requestAnimationFrame(frame);
  }
  spawn();
  // Hide the buttons for modules this game switched off, and use its title.
  function refreshKitButtons() {
    if ($('bStilts')) $('bStilts').style.display = MOD.stretch && stretchUnlocked() ? '' : 'none';
    const forms = FORM_ORDER.some((f) => f !== 'human' && can('form', f)), shifts = MOD.shifts && SHIFTS.some((n) => can('shift', n));
    for (const [id, off] of [['bCall', !MOD.powers && !MOD.mount], ['bCmd', !MOD.powers && !MOD.mount], ['bTrick', !MOD.dog], ['bThrow', !MOD.dog && !MOD.shibaTail],
                             ['bMorph', !forms], ['bShift', !shifts], ['bPlayAs', CHARS.length < 2]]) if ($(id)) $(id).style.display = off ? 'none' : '';
  }
  refreshKitButtons();
  if (!MOD.goals) $('goals').hidden = true;
  if (!MOD.powers && !MOD.security) $('power').hidden = true;
  if (CFG.title) { document.title = CFG.title; document.querySelector('#info h1').textContent = CFG.title; }
  $('bSound').textContent = SFX.on ? 'Sound: on' : 'Sound: off';
  // The kit API: what a game built on greybox uses from its own game.js (loaded after greybox.js).
  const KIT = {
    THREE: T, scene, camera, modules: MOD, config: CFG, tune: TUNE, player: P, solids, nodes,
    box, ramp, climbBox, addProp, toast,
    building: kitBuilding, fireEscape: kitFireEscape, car: kitCar, tree, lamp, bench,
    zipline: (a, b) => zipline(a, b), pole: kitPole, bar: kitBar, ladder: kitLadder, mover: (w, h, d, color, path) => mover(w, h, d, color || WARM, path),
    interior: kitInterior, furniture: (type, x, y, z, rot) => iFurniture(null, type, x, y, z, rot, 0),
    apartment: presetApartment, walkUp: presetWalkUp, shop: presetShop, subway: presetSubway,
    pedestrians: kitPedestrians, securityTech: kitSecurityTech, spawnCritter: kitSpawnCritter, trigger: kitTrigger, say: (text) => say(text, nodes.head),
    onUpdate: (f) => { HOOKS.push(f); return f; },
    hero: HERO,
    unlock: (kind, name) => { ABIL.add(kind + ':' + name); refreshKitButtons(); refreshItemUI(); },   // kind: 'shift' | 'form' | 'power'
    lock: (kind, name) => { ABIL.delete(kind + ':' + name); if (kind === 'shift') setShift(name, false); refreshKitButtons(); },
    abilities: () => [...ABIL],
    heroPosition: () => (P.form !== 'human' && P.formCr ? P.formCr.pos : P.pos).clone(),
    loadModel, attachModel, swapPiece, boneMaps: BONE_MAPS,
    stretch: (limb, k) => { if (!LIMBS[limb]) throw new Error('kit.stretch: armL, armR, legL or legR'); STRETCH.manual[limb] = k && k !== 1 ? k : 0; },
    save: (slot) => saveGame(slot), load: (slot) => loadGame(slot), hasSave: (slot) => !!readSave(slot),
    clearSave: (slot) => { try { localStorage.removeItem(SAVE.key(slot)); } catch (err) { /* storage blocked */ } },
    get data() { return SAVE.data; }, set data(v) { SAVE.data = v || {}; },
    checkpoint: (x, y, z, opts) => addCheckpoint(x, y, z, opts), respawn: () => spawn(),
    mission: (spec) => defineMission(spec), startMission: (id) => startMission(id), failMission: (reason) => failMission(reason),
    missionState: (id) => { const m = MISSIONS.all[id]; return m ? { state: m.state, step: m.step, title: m.title } : null; },
    activeMission: () => MISSIONS.active ? MISSIONS.active.id : null, dialogue: (lines) => playDialogue(lines),
    on: (name, f) => EVT.on(name, f),
    crew: (role, x, z, opts) => makeCrew(role, x, z, opts), crewList: () => PEDS.filter((p) => isCrew(p) && !p.off).map((p) => ({ role: p.crew ? p.crew.role : 'tech', hp: p.hp, out: !!p.out, mode: p.crew ? p.crew.mode : p.tech.state, pos: p.pos.clone() })),
    worldFromGrid: (w, opts) => worldFromGrid(w, opts), worldFromImage: (src, opts) => worldFromImage(src, opts), clearImport: () => clearImport(),
    bootImport: (w, opts) => bootImport(w, opts), bootImportImage: (src, opts) => bootImportImage(src, opts), closeImport: () => closeImport(), get booted() { return !!BOOTED.frame; },
    twoPlayer: (on) => twoPlayer(on), get player2() { return TWO.ctx ? TWO.ctx.P : null; },
    door: (x, z, opts) => addDoor(x, z, opts), key: (name, x, y, z) => placeKey(name, x, y, z), switch: (x, y, z, opts) => addSwitch(x, y, z, opts),
    setSwitch: (id, on) => { const s = LK.switches.find((q) => q.id === id); if (s) flipSwitch(s, on); return !!s; },
    lift: (x, z, w, d, y0, y1, opts) => addLift(x, z, w, d, y0, y1, opts), breakable: (x, y, z, w, h, d, opts) => addBreakable(x, y, z, w, h, d, opts),
    water: (x0, z0, x1, z1, depth, opts) => addWater(x0, z0, x1, z1, depth, opts), boat: (x, z, w, d, opts) => addBoat(x, z, w, d, opts),
    item: (type, x, y, z, yaw) => placeItem(type, x, y, z, yaw),
    give: (type, draw) => { const it = makeItem(type); ITEMS.carried.push(it); it.slot = holsterSlot(it); seat(it, it.slot || 'back1'); it.state = 'holster'; if (draw !== false && !ITEMS.hand) setHand(it); refreshItemUI(); return it; },
    take: (type) => { const it = ITEMS.carried.find((o) => o.type === type); if (!it) return false; if (ITEMS.hand === it) setHand(null); ITEMS.carried.splice(ITEMS.carried.indexOf(it), 1); it.root.removeFromParent(); if (it.cg) it.cg.removeFromParent(); refreshItemUI(); return true; },
    held: () => ITEMS.hand ? ITEMS.hand.type : null, inventory: () => ITEMS.carried.map((o) => o.type),
    draw: (type) => setHand(type ? ITEMS.carried.find((o) => o.type === type) || null : null),
    defineItem: (name, def) => { ITEM_TYPES[name] = Object.assign({ name, kind: 'melee', hand: 'R', mass: 1, holster: 'hip', thick: 0.012, aim: [0, 0, 1], up: [0, 1, 0] }, def); return ITEM_TYPES[name]; },
    itemTypes: () => Object.keys(ITEM_TYPES),
    onItemUse: (f) => { ITEMS.useFns.push(f); return f; }, modelView: (v) => { if (v) { ASSET.view = v; if ($('bView')) $('bView').textContent = 'View: ' + v; } return ASSET.view; },
    detachModel: (R) => { const i = ASSET.rigs.indexOf(R); if (i >= 0) { ASSET.rigs.splice(i, 1); R.model.removeFromParent(); R.tgt.showGrey(true); } },
    onModelDrop: (f) => { ASSET.dropFn = f; },
    sound: (name, src, opts) => loadSound(name, src, opts), sfx: (name, k, pos) => sfx(name, k, pos),
    footstep: (pos, weight, pace, paw) => footstep(pos, weight, pace, paw), impact: (pos, speed, mass, material) => impactSound(pos, speed, mass, material),
    surface: (area, kind) => {   // a box (what kit.box returns), a solid, or a floor area { x0, z0, x1, z1 }
      const solid = area && (area.solid || ('ramp' in area ? area : null));
      if (solid) solid.surface = kind; else if (area) SURF_REGIONS.push(Object.assign({}, area, { surface: kind }));
      return kind;
    },
    surfaceAt: (x, y, z) => surfaceAt(x, y, z),
    volume: (v) => { if (v !== undefined) { SFX.volume = v; if (SFX.master) SFX.master.gain.value = v; } return SFX.volume; },
    quality: (v) => { if (v) setQuality(v); return QL.want === 'auto' ? 'auto (' + QL.tier + ')' : QL.tier; }, renderStats: () => batchStats(),
    teleport: (x, y, z) => { if (RD.on) { RD.on = false; RD.from = null; P.act = null; } if (P.form !== 'human' && P.formCr) P.formCr.pos.set(x, y, z); P.pos.set(x, y, z); P.vel.set(0, 0, 0); P.visY = y; }
  };
  window.greybox = { kit: KIT, booted: BOOT === 'import', get morph() { return MORPH; }, forms: FORMS, drones: DRONES, jam: JAM, formCmd: FORMCMD, power: POWER, react: REACT, knock: (dx, dz, heavy) => knock(dx, dz, heavy), stumble: (k, dx, dz, p) => stumble(k, dx, dz, p), ragdoll: (vx, vy, vz) => startRagdoll(vx, vy, vz, 2), cars: CARS, peds: PEDS, lights: LIGHTS, trail: TRAIL, shift: SHIFT, city: CITY, tail: TAIL, seesaw: SEESAW, wreck: WRECK, props: PROPS, topple: TOPPLE, critters: CRITTERS, get ctrl() { return ctrl; }, player: P, mount: M, mountAnim: MA, dog: DOG, movers: MOVERS, zips: ZIPS, sfx: SFX, ball, poseMode: PM, dogNodes: DN, camera: cam, nodes, mountNodes: MN, tune: TUNE, solids, lake: LAKE, rings: RINGS, flags: FLAGS,
                     get riding() { return riding; }, assets: ASSET, two: TWO, imported: IMPORT, level: LK, crew: CREW, items: ITEMS, stretch: STRETCH, lock: LOCK, missions: MISSIONS, saves: SAVE, respawnAt: RESPAWN, aimInput: AIMIN, batch: BATCH, quality: QL, sound: SFX };   // for poking at from the console
  window.greybox.test = {   // for automated tests: deterministic steps instead of real time
    hold: (on) => { TEST.hold = on !== false; },
    step: (n, opts) => {   // run n frames of opts.dt (default 1/60 s); opts.render draws the last one
      opts = opts || {}; TEST.stepping = true; TEST.dt = opts.dt || 1 / 60;
      try { for (let i = 0; i < n; i++) { TEST.render = !!opts.render && i === n - 1; frame(last + TEST.dt * 1000); } }
      finally { TEST.stepping = false; TEST.render = false; }
    },
    seconds: (s, opts) => window.greybox.test.step(Math.round(s / ((opts && opts.dt) || 1 / 60)), opts)
  };
  loadConfigAssets();
  for (const [name, src] of Object.entries(CFG.sounds || {})) loadSound(name, src.src || src, src.src ? src : null);   // a game's own sound files
  setupItems();
  if (CFG.players === 2) twoPlayer(true);
  spawnShowcaseCrew();
  showcaseMission();
  requestAnimationFrame(frame);
})();
