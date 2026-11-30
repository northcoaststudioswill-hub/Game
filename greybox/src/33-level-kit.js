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
