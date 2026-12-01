/* DREAMCORE: a small stand-in for the parts of Greybox 2 that DREAMSTATE uses, so the game can be published as a
   single web page (an artifact) without shipping the whole engine. The game in this folder still runs on greybox.js
   when opened from index.html; artifact.html loads this file instead. Same API, much less of it:

     gb.phase / gb.on / gb.time          the loop in phases (input, think, move, physics, react, pose, camera, render, ui)
     gb.render                           renderer, scene, camera, sky (fog and air), sun, hemisphere light, beforeDraw
     gb.level                            box and ramp colliders, pits, groundAt
     gb.input                            keyboard and mouse, touch (stick, look, buttons), controllers; named actions
     gb.hero / gb.motion / gb.camera     a first-person walker: walk, run, jump, step up, slopes, gravity
     gb.ui.tap, gb.settings.motion       and greybox.test (hold, step, seconds) for headless checks */
(function () {
  'use strict';
  const T = THREE;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (c, t, r, dt) => lerp(c, t, 1 - Math.exp(-r * dt));

  const PHASES = ['input', 'think', 'move', 'physics', 'react', 'pose', 'camera', 'render', 'ui'];
  const RUN = Object.fromEntries(PHASES.map((p) => [p, []]));
  const EVT = {};
  const TIME = { t: 0, frame: 0 };
  const gb = {
    config: window.GREYBOX_GAME || {}, time: TIME, modules: {},
    phase: (name, f) => { RUN[name].push(f); return f; },
    on: (name, f) => { (EVT[name] = EVT[name] || []).push(f); return f; },
    emit: (name, ...a) => { for (const f of EVT[name] || []) { try { f(...a); } catch (err) { console.error(err); } } }
  };

  // ---------------------------------------------------------------- render
  const canvas = $('view');
  const renderer = new T.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(66, 1, 0.12, 420);
  const hemi = new T.HemisphereLight(0xffffff, 0x6f757c, 1.1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff, 1.5); sun.position.set(10, 20, -8); scene.add(sun, sun.target);
  const sky = { air: new T.Color(0xaab1b8), fog: new T.Fog(0xaab1b8, 40, 150) };
  const BEFORE = [], stats = { calls: 0, triangles: 0 };
  function resize() { renderer.setSize(window.innerWidth, window.innerHeight, false); camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); }
  window.addEventListener('resize', resize); resize();
  gb.render = { canvas, renderer, scene, camera, sun, hemi, sky, stats, beforeDraw: (f) => BEFORE.push(f),
    dispose: (o) => { o.removeFromParent(); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); } };

  // ---------------------------------------------------------------- level: colliders the dream builds with
  const solids = [], levelMeshes = [], PITS = [];
  const room = Object.assign({ x0: -70, x1: 70, z0: -70, z1: 70 }, gb.config.room || {});
  const UNIT = new T.BoxGeometry(1, 1, 1); UNIT.userData.shared = true;
  const HIDDEN = new T.MeshBasicMaterial({ color: 0x00ff88, wireframe: true });
  function colliderMesh(x, y, z, w, h, d) { const m = new T.Mesh(UNIT, HIDDEN); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); m.visible = false; scene.add(m); levelMeshes.push(m); return m; }
  function box(x, y, z, w, h, d) {
    const solid = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: y + h, ramp: null };
    solids.push(solid);
    return { solid, mesh: colliderMesh(x, y, z, w, h, d) };
  }
  function ramp(x, y, z, w, h, run, dir) {
    const alongX = dir[1] === 'x', hx = (alongX ? run : w) / 2, hz = (alongX ? w : run) / 2;
    const solid = { x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y0: y, y1: y + h, ramp: { axis: dir[1], sign: dir[0] === '+' ? 1 : -1 } };
    solids.push(solid);
    return { solid, mesh: colliderMesh(x, y, z, hx * 2, h, hz * 2) };
  }
  function removePiece(p) {
    if (!p) return;
    const i = solids.indexOf(p.solid); if (i >= 0) solids.splice(i, 1);
    const j = levelMeshes.indexOf(p.mesh); if (j >= 0) levelMeshes.splice(j, 1);
    if (p.mesh) p.mesh.removeFromParent();
  }
  function topAt(s, x, z) {
    if (!s.ramp) return s.y1;
    let t = s.ramp.axis === 'x' ? (x - s.x0) / (s.x1 - s.x0) : (z - s.z0) / (s.z1 - s.z0);
    if (s.ramp.sign < 0) t = 1 - t;
    return s.y0 + (s.y1 - s.y0) * clamp(t, 0, 1);
  }
  const inPit = (x, z) => PITS.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
  function groundAt(x, z, y, r, step) {
    r = r || 0; step = step === undefined ? 0.45 : step;
    let best = inPit(x, z) ? -50 : 0, under = null;
    for (const s of solids) {
      if (x + r <= s.x0 || x - r >= s.x1 || z + r <= s.z0 || z - r >= s.z1) continue;
      const top = topAt(s, clamp(x, s.x0, s.x1), clamp(z, s.z0, s.z1));
      if (top <= y + step && top >= best) { best = top; under = s; }
    }
    return { y: best, solid: under };
  }
  gb.level = { solids, levelMeshes, PITS, room, box, ramp, removePiece, groundAt, topAt, inPit, inWater: () => null,
    pit: (x0, z0, x1, z1) => { const q = { x0, z0, x1, z1 }; PITS.push(q); return q; }, rebuildFloor: () => {}, WATER_Y: -0.35 };

  // ---------------------------------------------------------------- input
  const ACTIONS = [], byName = {};
  const one = { mx: 0, my: 0, lookX: 0, lookY: 0, dYaw: 0, dPitch: 0, device: '', _pressed: new Set(), _held: new Set(), _queue: new Set(),
    pressed(n) { return this._pressed.has(n); }, held(n) { return this._held.has(n); }, consume(n) { const h = this._pressed.has(n); this._pressed.delete(n); return h; } };
  const LOOK = { mouse: 0.0045, touch: 0.006, padLook: 2.8, dead: 0.16 };
  const live = (a) => !a.when || a.when(one);
  function setDevice(d) { if (one.device === d) return; one.device = d; document.body.classList.toggle('touch', d === 'touch'); $('touch').hidden = d !== 'touch'; }
  function action(name, opts) {
    const a = Object.assign({ name, keys: [], pad: null, mouse: null, mouseLocked: false, touch: null, when: null, held: false }, opts);
    if (byName[name]) ACTIONS.splice(ACTIONS.indexOf(byName[name]), 1);
    ACTIONS.push(a); byName[name] = a;
    if (a.touch && !a.touch.menu) makeTouch(a);
    return a;
  }
  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.metaKey || e.altKey) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code); setDevice('kbm');
    for (const a of ACTIONS) if (a.keys.includes(e.code) && live(a)) one._queue.add(a.name);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
  const touch = { stick: null, look: null, ox: 0, oy: 0, x: 0, y: 0, lx: 0, ly: 0 };
  const mouseDown = new Set();
  let dragging = false, lastX = 0, lastY = 0;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') {
      setDevice('kbm'); mouseDown.add(e.button);
      for (const a of ACTIONS) if (a.mouse === e.button && (!a.mouseLocked || document.pointerLockElement === canvas) && live(a)) one._queue.add(a.name);
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      if (canvas.requestPointerLock && !document.pointerLockElement) { try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) { /* optional */ } }
    } else {
      setDevice('touch');
      if (e.clientX < innerWidth * 0.5 && touch.stick === null) { touch.stick = e.pointerId; touch.ox = e.clientX; touch.oy = e.clientY; touch.x = touch.y = 0; const s = $('stick'); s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; }
      else if (touch.look === null) { touch.look = e.pointerId; touch.lx = e.clientX; touch.ly = e.clientY; }
    }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* optional */ }
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      if (document.pointerLockElement === canvas) { one.dYaw -= e.movementX * LOOK.mouse; one.dPitch += e.movementY * LOOK.mouse; }
      else if (dragging) { one.dYaw -= (e.clientX - lastX) * LOOK.mouse; one.dPitch += (e.clientY - lastY) * LOOK.mouse; lastX = e.clientX; lastY = e.clientY; }
    } else if (e.pointerId === touch.stick) {
      let dx = e.clientX - touch.ox, dy = e.clientY - touch.oy; const len = Math.hypot(dx, dy), R = 56;
      if (len > R) { dx *= R / len; dy *= R / len; }
      touch.x = dx / R; touch.y = dy / R; $('knob').style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    } else if (e.pointerId === touch.look) {
      one.dYaw -= (e.clientX - touch.lx) * LOOK.touch; one.dPitch += (e.clientY - touch.ly) * LOOK.touch; touch.lx = e.clientX; touch.ly = e.clientY;
    }
  });
  function pointerEnd(e) {
    if (e.pointerType === 'mouse') dragging = false;
    if (e.pointerId === touch.stick) { touch.stick = null; touch.x = touch.y = 0; $('knob').style.transform = ''; $('stick').style.left = ''; $('stick').style.top = ''; }
    if (e.pointerId === touch.look) touch.look = null;
  }
  canvas.addEventListener('pointerup', pointerEnd); canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') mouseDown.delete(e.button); });
  const touchHeld = new Set(), touchLatch = new Set();
  function makeTouch(a) {
    const id = 'b-' + a.name; let b = $(id);
    if (!b) { b = document.createElement('button'); b.id = id; b.type = 'button'; $('pad').appendChild(b); }
    b.textContent = a.touch.label; b.className = 'slot-' + (a.touch.slot || 'extra');
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); setDevice('touch'); touchHeld.add(a.name);
      if (a.touch.toggle) { if (touchLatch.has(a.name)) touchLatch.delete(a.name); else touchLatch.add(a.name); b.classList.toggle('on', touchLatch.has(a.name)); }
      if (live(a)) one._queue.add(a.name);
    });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => touchHeld.delete(a.name));
  }
  const padPrev = [];
  const dz = (v) => { const a = Math.abs(v); return a < LOOK.dead ? 0 : Math.sign(v) * (a - LOOK.dead) / (1 - LOOK.dead); };
  function readPad() {
    let list = []; try { list = (navigator.getGamepads && navigator.getGamepads()) || []; } catch (err) { /* none */ }
    const gp = Array.from(list).find((g) => g && g.connected);
    if (!gp) return { mx: 0, my: 0, lx: 0, ly: 0 };
    const out = { mx: dz(gp.axes[0] || 0), my: -dz(gp.axes[1] || 0), lx: dz(gp.axes[2] || 0), ly: dz(gp.axes[3] || 0) };
    gp.buttons.forEach((btn, i) => {
      const down = !!(btn && (btn.pressed || btn.value > 0.5)), was = !!padPrev[i]; padPrev[i] = down;
      if (down) setDevice('pad');
      for (const a of ACTIONS) if (a.pad === i && live(a)) { if (down && !was) one._queue.add(a.name); if (down && a.held) one._held.add(a.name); }
    });
    if (out.mx || out.my || out.lx || out.ly) setDevice('pad');
    return out;
  }
  gb.phase('input', () => {
    one._held.clear();
    const pad = readPad();
    const k = (c) => keys.has(c) ? 1 : 0;
    let mx = pad.mx + k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft') + touch.x;
    let my = pad.my + k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown') - touch.y;
    const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
    one.mx = mx; one.my = my; one.lookX = pad.lx; one.lookY = pad.ly;
    for (const a of ACTIONS) {
      if (!a.held && !(a.touch && a.touch.toggle)) continue;
      if ((a.keys.some((c) => keys.has(c)) || touchHeld.has(a.name) || touchLatch.has(a.name) || (a.mouse !== null && mouseDown.has(a.mouse))) && live(a)) one._held.add(a.name);
    }
    one._pressed = one._queue; one._queue = new Set();
  });
  gb.input = { action, one, look: { get padLook() { return LOOK.padLook; } }, player: () => one };
  // The walker's own controls
  action('jump', { keys: ['Space'], pad: 0, touch: { label: 'JUMP', slot: 'jump' }, held: true });
  action('sprint', { keys: ['ShiftLeft', 'ShiftRight'], pad: 7, touch: { label: 'RUN', slot: 'sprint', toggle: true }, held: true });

  // ---------------------------------------------------------------- the first-person walker
  const MOVE = { walk: 1.3, jog: 2.7, sprint: 4.6, sprintMax: 5.2, jumpV: 5.6, gravity: 18, tripChance: 0 };
  gb.settings = { motion: { values: MOVE } };
  const HOOKS = {};
  const cam = { yaw: Math.PI, pitch: 0 };
  const hero = { name: 'hero', off: false, K: 1, state: { pos: new T.Vector3(), vel: new T.Vector3(), yaw: 0, visY: 0, grounded: true }, rig: new T.Group(), anim: { crouch: 0 }, nodes: {} };
  gb.hero = { hero };
  gb.camera = { cam, forward: () => ({ x: -Math.sin(cam.yaw), z: -Math.cos(cam.yaw) }) };
  const R = 0.3, H = 1.68, STEP = 0.36;
  function blocked(x, z, y) {
    if (x < room.x0 + R || x > room.x1 - R || z < room.z0 + R || z > room.z1 - R) return true;
    for (const s of solids) {
      if (x + R <= s.x0 || x - R >= s.x1 || z + R <= s.z0 || z - R >= s.z1) continue;
      if (s.y0 >= y + H - 0.05) continue;                                   // overhead
      const top = topAt(s, clamp(x, s.x0, s.x1), clamp(z, s.z0, s.z1));
      if (top <= y + STEP) continue;                                         // a step or a slope: walk up it
      return true;
    }
    return false;
  }
  gb.motion = {
    teleport: (c, x, y, z) => { c.state.pos.set(x, y, z); c.state.vel.set(0, 0, 0); c.state.visY = y; },
    hook: (name, fn) => { (HOOKS[name] = HOOKS[name] || []).push(fn); return fn; }
  };
  gb.phase('move', (dt) => {
    const P = hero.state;
    // camera-relative walking
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    const run = one.held('sprint');
    const top = run ? MOVE.sprint : MOVE.jog;
    const wx = (fx * one.my + rx * one.mx) * top, wz = (fz * one.my + rz * one.mx) * top;
    const acc = P.grounded ? 10 : 2.5;
    P.vel.x = damp(P.vel.x, wx, acc, dt); P.vel.z = damp(P.vel.z, wz, acc, dt);
    if (one.mx || one.my) P.yaw = Math.atan2(wx, wz);
    if (one.pressed('jump') && P.grounded) { P.vel.y = MOVE.jumpV; P.grounded = false; }
    P.vel.y -= MOVE.gravity * dt;
    // horizontal, one axis at a time, so walls slide
    const nx = P.pos.x + P.vel.x * dt; if (!blocked(nx, P.pos.z, P.pos.y)) P.pos.x = nx; else P.vel.x = 0;
    const nz = P.pos.z + P.vel.z * dt; if (!blocked(P.pos.x, nz, P.pos.y)) P.pos.z = nz; else P.vel.z = 0;
    // vertical: a ceiling, the ground, steps and slopes going down
    let ny = P.pos.y + P.vel.y * dt;
    if (P.vel.y > 0) for (const s of solids) {
      if (P.pos.x + R <= s.x0 || P.pos.x - R >= s.x1 || P.pos.z + R <= s.z0 || P.pos.z - R >= s.z1) continue;
      if (s.y0 >= P.pos.y + H - 0.05 && s.y0 < ny + H) { ny = s.y0 - H; P.vel.y = 0; }
    }
    const g = groundAt(P.pos.x, P.pos.z, Math.max(P.pos.y, ny), R * 0.7, STEP).y;
    const snap = P.grounded && P.vel.y <= 0 && P.pos.y - g <= STEP + 0.05;
    if (P.vel.y <= 0 && (ny <= g || snap)) { P.pos.y = g; P.vel.y = 0; P.grounded = true; }
    else { P.pos.y = ny; P.grounded = false; }
    P.visY = Math.abs(P.visY - P.pos.y) > 1.5 ? P.pos.y : damp(P.visY, P.pos.y, 18, dt);
  });
  // the camera: yaw from the look input (the dream sets the pitch and places the camera at her eyes)
  gb.phase('camera', (dt) => {
    cam.yaw += one.dYaw - one.lookX * LOOK.padLook * dt; one.dYaw = 0;
    scene.fog = sky.fog; scene.background = sky.air;
  });
  gb.phase('render', () => {
    for (const f of BEFORE) f();
    renderer.render(scene, camera);
    stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles;
  });

  // ---------------------------------------------------------------- ui helpers
  gb.ui = {
    tap: (el, fn) => { if (!el) return; el.addEventListener('click', (e) => { e.preventDefault(); fn(e); }); },
    toast: () => {}, prompt: () => {}
  };

  // ---------------------------------------------------------------- the loop, and test stepping
  const TEST = { hold: false, stepping: false, render: false, dt: 1 / 60 };
  let last = performance.now();
  function frameBody(now) {
    if (TEST.hold && !TEST.stepping) return;
    const dt = TEST.stepping ? TEST.dt : clamp((now - last) / 1000, 0, 0.05);
    last = now; TIME.t += dt; TIME.frame++;
    for (const p of PHASES) {
      if (p === 'render' && TEST.stepping && !TEST.render) continue;
      for (const f of RUN[p]) f(dt, TIME.t);
    }
  }
  let errors = 0;
  function frame(now) { try { frameBody(now); } catch (err) { if (errors++ < 5) console.error(err); } requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  const test = {
    hold: (v) => { TEST.hold = v !== false; },
    step: (n, o) => { TEST.stepping = true; TEST.render = !!(o && o.render); try { for (let i = 0; i < (n || 1); i++) frameBody(performance.now()); } finally { TEST.stepping = false; TEST.render = false; } },
    seconds: (s, o) => test.step(Math.round(s / TEST.dt), o)
  };
  const kit = { hero, teleport: (x, y, z) => gb.motion.teleport(hero, x, y, z), renderStats: () => Object.assign({}, stats), THREE: T, scene, config: gb.config };
  window.greybox = { gb, kit, test, engine: 'dreamcore' };
})();
