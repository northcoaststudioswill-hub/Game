/* Greybox Joint Rig
   A grey box test level and a many-jointed skeleton you can run around in it.
   Input: keyboard + mouse, Xbox-style gamepad, touch. Needs vendor/three.min.js (global THREE).

   Sections: TUNING, LEVEL, SKELETON, INPUT, PLAYER (movement + collision), POSE (animation), CAMERA, LOOP */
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
    deadzone: 0.16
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

  function addMesh(geo, color) {
    const m = new T.Mesh(geo, mat(color));
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m); levelMeshes.push(m);
    return m;
  }

  // x, z = centre of the footprint; y = height of the underside.
  function box(x, y, z, w, h, d, color) {
    const geo = new T.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]);
    }
    addMesh(geo, color || GREY).position.set(x, y + h / 2, z);
    solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: y + h, ramp: null });
  }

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
    // Floor: 80 m square, walled in.
    const floor = new T.Mesh(new T.PlaneGeometry(80, 80), mat(0x8c9299));
    floor.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v * 80; });
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    scene.add(floor); levelMeshes.push(floor);
    box(0, 0, 40.5, 82, 3, 1, DARK); box(0, 0, -40.5, 82, 3, 1, DARK);
    box(40.5, 0, 0, 1, 3, 80, DARK); box(-40.5, 0, 0, 1, 3, 80, DARK);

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
  const input = { mx: 0, my: 0, lookX: 0, lookY: 0, dYaw: 0, dPitch: 0, sprint: false,
                  jump: false, crouch: false, joints: false, reset: false, zoom: 0 };
  let device = '';
  const keys = new Set();
  const pressed = { jump: false, crouch: false, joints: false, reset: false };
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

  const HINTS = {
    kbm: [['WASD', 'move'], ['Drag', 'look'], ['Space', 'jump'], ['Shift', 'sprint'], ['C', 'crouch'], ['J', 'joint names'], ['R', 'reset']],
    pad: [['L stick', 'move'], ['R stick', 'look'], ['A', 'jump'], ['RT', 'sprint'], ['B', 'crouch'], ['Y', 'joint names'], ['Menu', 'reset']],
    touch: [['Left thumb', 'move'], ['Right thumb', 'look'], ['Buttons', 'jump, sprint, crouch']]
  };
  function setDevice(d) {
    if (d === device) return;
    device = d;
    $('hints').innerHTML = HINTS[d].map((h) => '<span class="key">' + h[0] + '</span> ' + h[1]).join(' · ');
    $('touch').hidden = d !== 'touch';
  }
  setDevice(window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'kbm');

  // Gamepad (standard / Xbox layout), polled once a frame.
  const padPrev = [];
  const dz = (v) => { const a = Math.abs(v); return a < TUNE.deadzone ? 0 : Math.sign(v) * (a - TUNE.deadzone) / (1 - TUNE.deadzone); };
  function readPad() {
    const out = { mx: 0, my: 0, lx: 0, ly: 0, sprint: false };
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
    for (const n in pressed) { input[n] = pressed[n]; pressed[n] = false; }
  }

  /* ---------------------------------------------------------------- PLAYER */
  const P = { pos: new T.Vector3(), vel: new T.Vector3(), yaw: 0, grounded: true, crouch: false, wantCrouch: false,
              visY: 0, coyote: 0, jumpBuffer: 0 };
  const cam = { yaw: Math.PI, pitch: 0.32, dist: TUNE.camDist, target: new T.Vector3(0, 1.2, 0) };

  function spawn() {
    P.pos.set(0, 0, 0); P.vel.set(0, 0, 0); P.yaw = 0; P.visY = 0; P.crouch = P.wantCrouch = false; P.grounded = true;
    cam.yaw = Math.PI; cam.pitch = 0.32;
  }

  const bodyH = () => (P.crouch ? TUNE.crouchH : TUNE.standH);

  function canStand() {
    for (const s of solids) {
      const nx = clamp(P.pos.x, s.x0, s.x1), nz = clamp(P.pos.z, s.z0, s.z1);
      if (Math.hypot(P.pos.x - nx, P.pos.z - nz) >= TUNE.radius - 0.04) continue;
      if (s.y0 > P.pos.y + TUNE.step && s.y0 < P.pos.y + TUNE.standH) return false;
    }
    return true;
  }

  // Push the body circle out of anything too tall to step onto.
  function collideWalls() {
    const R = TUNE.radius, h = bodyH();
    for (let pass = 0; pass < 2; pass++) {
      for (const s of solids) {
        const nx = clamp(P.pos.x, s.x0, s.x1), nz = clamp(P.pos.z, s.z0, s.z1);
        const dx = P.pos.x - nx, dz2 = P.pos.z - nz, d2 = dx * dx + dz2 * dz2;
        if (d2 >= R * R) continue;
        if (topAt(s, nx, nz) <= P.pos.y + TUNE.step || s.y0 >= P.pos.y + h - 0.05) continue;
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2), push = (R - d) / d;
          P.pos.x += dx * push; P.pos.z += dz2 * push;
        } else {
          // Centre is inside the footprint: leave by the nearest side.
          const l = P.pos.x - s.x0, r = s.x1 - P.pos.x, b = P.pos.z - s.z0, f = s.z1 - P.pos.z;
          const m = Math.min(l, r, b, f);
          if (m === l) P.pos.x = s.x0 - R; else if (m === r) P.pos.x = s.x1 + R;
          else if (m === b) P.pos.z = s.z0 - R; else P.pos.z = s.z1 + R;
        }
      }
    }
  }

  function groundBelow() {
    let g = 0;
    const e = TUNE.radius * 0.5;   // lets the body overhang a ledge a little before falling
    for (const s of solids) {
      if (P.pos.x < s.x0 - e || P.pos.x > s.x1 + e || P.pos.z < s.z0 - e || P.pos.z > s.z1 + e) continue;
      const top = topAt(s, P.pos.x, P.pos.z);
      if (top <= P.pos.y + TUNE.step + 1e-3 && top > g) g = top;
    }
    return g;
  }

  function updatePlayer(dt) {
    if (input.reset || P.pos.y < -20) spawn();

    // Crouch toggles; you stay down while something is overhead.
    if (input.crouch) P.wantCrouch = !P.wantCrouch;
    P.crouch = P.wantCrouch || !canStand();

    // Move relative to the camera.
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    const wx = fx * input.my + rx * input.mx, wz = fz * input.my + rz * input.mx;
    const mag = Math.min(1, Math.hypot(wx, wz));
    const top = P.crouch ? TUNE.crouchSpeed : (input.sprint ? TUNE.sprint : TUNE.jog);
    const rate = P.grounded ? 12 : 3;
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
    if (P.jumpBuffer > 0 && P.coyote > 0) {
      if (canStand()) P.crouch = P.wantCrouch = false;
      if (!P.crouch) { P.vel.y = TUNE.jumpV; P.grounded = false; P.coyote = 0; P.jumpBuffer = 0; }
    }

    // Horizontal move in small steps so fast movement cannot tunnel through thin walls.
    const steps = Math.max(1, Math.ceil(Math.hypot(P.vel.x, P.vel.z) * dt / (TUNE.radius * 0.5)));
    for (let i = 0; i < steps; i++) {
      P.pos.x += P.vel.x * dt / steps; P.pos.z += P.vel.z * dt / steps;
      collideWalls();
    }

    // Vertical move: gravity, ceilings, then the ground.
    const wasGrounded = P.grounded;
    P.vel.y -= TUNE.gravity * dt;
    P.pos.y += P.vel.y * dt;
    if (P.vel.y > 0) {
      const h = bodyH();
      for (const s of solids) {
        const nx = clamp(P.pos.x, s.x0, s.x1), nz = clamp(P.pos.z, s.z0, s.z1);
        if (Math.hypot(P.pos.x - nx, P.pos.z - nz) >= TUNE.radius * 0.9) continue;
        if (s.y0 > P.pos.y + 0.5 && s.y0 < P.pos.y + h) { P.pos.y = s.y0 - h; P.vel.y = 0; }
      }
    }
    const g = groundBelow();
    const snap = wasGrounded && P.vel.y <= 0 && P.pos.y - g <= TUNE.step + 0.05;   // stick to stairs and ramps going down
    if (P.vel.y <= 0 && (P.pos.y <= g || snap)) { P.pos.y = g; P.vel.y = 0; P.grounded = true; }
    else P.grounded = false;

    // Stairs change height in jumps; the visible body eases between them.
    P.visY = P.grounded ? damp(P.visY, P.pos.y, 18, dt) : P.pos.y;
  }

  /* ---------------------------------------------------------------- POSE
     Procedural animation: every joint is reset, then idle, walk/run, crouch and air poses are layered on.
     Axis cheat sheet for the rest pose: rotation.x swings a limb forward (negative) or back (positive),
     rotation.y twists, rotation.z raises an arm sideways / curls the fingers. */
  const anim = { phase: 0, gait: 0, run: 0, air: 0, crouch: 0, pelvisH: 1.005 };

  function pose(dt, t) {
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

  /* ---------------------------------------------------------------- CAMERA */
  const ray = new T.Raycaster();
  const camDir = new T.Vector3();
  function updateCamera(dt) {
    cam.yaw += input.dYaw - input.lookX * TUNE.padLook * dt;
    cam.pitch = clamp(cam.pitch + input.dPitch + input.lookY * TUNE.padLook * 0.7 * dt, -0.45, 1.4);
    input.dYaw = input.dPitch = 0;
    cam.dist = clamp(cam.dist + input.zoom * 0.6, 2, 12); input.zoom = 0;

    const ty = P.visY + lerp(1.3, 0.95, anim.crouch);
    cam.target.set(damp(cam.target.x, P.pos.x, 14, dt), damp(cam.target.y, ty, 10, dt), damp(cam.target.z, P.pos.z, 14, dt));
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
    updatePlayer(dt);
    pose(dt, now / 1000);
    updateCamera(dt);
    renderer.render(scene, camera);
    if (showLabels) updateLabels();
    statTimer -= dt;
    if (statTimer <= 0) {
      statTimer = 0.15;
      const sp = Math.hypot(P.vel.x, P.vel.z);
      const state = !P.grounded ? 'air' : P.crouch ? 'crouch' : sp > 5 ? 'sprint' : sp > 0.3 ? 'jog' : 'idle';
      statsEl.textContent = JOINT_COUNT + ' joints · ' + state + ' · ' + sp.toFixed(1) + ' m/s';
    }
    requestAnimationFrame(frame);
  }
  spawn();
  window.greybox = { player: P, camera: cam, nodes, tune: TUNE, solids };   // for poking at from the console
  requestAnimationFrame(frame);
})();
