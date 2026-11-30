/* LEVEL KIT: doors, keys, switches, lifts, breakables, rivers and boats (from greybox v22), for every character.

   Things (game file or kit.place):
     { type: 'door', at: [x, z], y0, w, h, alongX, style: 'slide' | 'gate', lock: 'red' | 'switch:<id>', auto, id }
         opens when someone comes near, unless locked: a key's name (anyone carrying that key unlocks it), or a switch
     { type: 'key', name: 'red', at: [x, y, z] }                    walk over it to pick it up
     { type: 'switch', at: [x, y, z], yaw, id, toggle, on }         a lever: E (interact) or a kick pulls it
     { type: 'lift', at: [x, z], size: [w, d], from: y0, to: y1, switch: '<id>', speed }   rises while its switch is on (or by itself)
     { type: 'breakable', at: [x, y, z], size: [w, h, d], material: 'wood' | 'glass' | 'concrete', strength, id }
         breaks from kicks, hard landings, sprinting into glass, thrown props
     { type: 'river', area: [x0, z0, x1, z1], depth, current: [vx, vz] }   water whose current pushes swimmers and boats
     { type: 'boat', at: [x, z], size: [w, d] }                     a raft that floats and drifts with the current
   Events (kit.on): 'unlock' (doorId, character), 'switch' (id, on, character), 'break' (id, material), 'key' (name, character) */
GB.module('levelkit', { needs: ['level', 'motion', 'character', 'sound', 'render', 'ui', 'interact', 'camera'], uses: ['props', 'items'] }, (gb) => {
  const L = gb.level, M = gb.motion, { scene } = gb.render, { sfx, impactSound } = gb.sound;
  const LK = { doors: [], keys: [], switches: [], lifts: [], breaks: [], debris: [], boats: [], rivers: [], noteT: 0 };
  const LOCK_MAT = { locked: new T.MeshStandardMaterial({ color: 0xe24b3b, emissive: 0x4a0f0a }), open: new T.MeshStandardMaterial({ color: 0x3ccf6a, emissive: 0x0a3a18 }) };
  const KEY_COLORS = { red: 0xe24b3b, blue: 0x3d95ff, green: 0x3ccf6a, gold: 0xffb020, yellow: 0xffd166, purple: 0xb36bff };
  const hasKey = (c, name) => !!(c.keys && c.keys.has(name));
  const toastFor = (c, text) => { if (c.player >= 0) gb.ui.toast(text); };

  // ---- keys: a small key that turns in the air; walking over it picks it up
  function key(name, x, y, z) {
    const g = new T.Group(), col = KEY_COLORS[name] || 0xffb020, mat = new T.MeshStandardMaterial({ color: col, roughness: 0.3, metalness: 0.6, emissive: col, emissiveIntensity: 0.15 });
    const ring = new T.Mesh(new T.TorusGeometry(0.07, 0.022, 8, 16), mat), shaft = new T.Mesh(new T.BoxGeometry(0.03, 0.22, 0.03), mat), bit = new T.Mesh(new T.BoxGeometry(0.07, 0.03, 0.03), mat);
    ring.position.y = 0.16; shaft.position.y = 0.01; bit.position.set(0.04, -0.07, 0); g.add(ring, shaft, bit);
    g.position.set(x, (y || 0) + 0.7, z); scene.add(g);
    const K = { name, g, x, y: y || 0, z, taken: null };
    LK.keys.push(K);
    return K;
  }
  function takeKey(c, K) {
    K.taken = c; K.g.visible = false;
    (c.keys = c.keys || new Set()).add(K.name);
    sfx('ring', 0.7, c.state.pos); toastFor(c, 'Got the ' + K.name + ' key');
    gb.emit('key', K.name, c); keyLine();
  }
  const keyLine = () => { const h = gb.character.ALL.find((c) => c.player === 0); gb.ui.status(h && h.keys && h.keys.size ? 'Keys: ' + [...h.keys].join(', ') : ''); };

  // ---- doors and gates
  function door(x, z, opts) {
    opts = opts || {};
    const w = opts.w || 1.2, h = opts.h || 2.2, y0 = opts.y0 || 0, alongX = opts.alongX !== false, style = opts.style || 'slide';
    const made = L.box(x, y0, z, alongX ? w : 0.15, h, alongX ? 0.15 : w, opts.color || (style === 'gate' ? 0x7b8189 : L.colors.WARM));
    const lamp = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), opts.lock ? LOCK_MAT.locked : LOCK_MAT.open);
    lamp.position.set(0, h * 0.05, alongX ? 0.1 : 0); made.mesh.add(lamp);
    const d = Object.assign({ x, z, y0, w, h, alongX, style, lock: opts.lock || null, unlocked: !opts.lock, auto: opts.auto !== false, open: 0, lamp, id: opts.id || 'door' + LK.doors.length }, made);
    d.base = Object.assign({}, made.solid);
    LK.doors.push(d);
    return d;
  }
  function doorWantsOpen(d) {
    if (d.lock && d.lock.startsWith('switch:')) return !!(LK.switches.find((s) => s.id === d.lock.slice(7)) || {}).on;
    let near = false;
    for (const c of gb.character.ALL) {
      const P = c.state;
      if (c.off || !P || Math.hypot(P.pos.x - d.x, P.pos.z - d.z) > 2.3 || Math.abs(P.pos.y - d.y0) > 2) continue;
      if (!d.unlocked) {
        if (hasKey(c, d.lock)) { d.unlocked = true; d.lamp.material = LOCK_MAT.open; toastFor(c, 'Unlocked'); sfx('click', 1, d.mesh.position); gb.emit('unlock', d.id, c); }
        else if (c.player >= 0 && LK.noteT <= 0) { gb.ui.toast('Locked' + (d.lock ? ': needs the ' + d.lock + ' key' : '')); sfx('clack', 0.8, d.mesh.position); LK.noteT = 3; }
      }
      near = true;
    }
    return d.unlocked && (!d.auto || near);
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

  // ---- switches: a lever on a post
  function lever(x, y, z, opts) {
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
  function flip(s, on, c) {
    s.on = on === undefined ? !s.on : on; s.t = 0;
    sfx('clack', 1, s.pos); sfx('click', 0.6, s.pos);
    if (!c || c.player >= 0) gb.ui.toast(s.on ? 'On' : 'Off');
    if (s.onChange) s.onChange(s.on, gb.kit);
    gb.emit('switch', s.id, s.on, c || null);
  }
  const nearSwitch = (c, r) => {
    const P = c.state; let best = null, bd = r;
    for (const s of LK.switches) { const d = Math.hypot(s.x - P.pos.x, s.z - P.pos.z); if (d < bd && Math.abs(s.y - P.pos.y) < 1.5) { bd = d; best = s; } }
    return best;
  };
  gb.interact.add({ name: 'lever', radius: 99, priority: 2, pos: (c) => { const s = nearSwitch(c, 1.6); return s ? s.pos : null; },
    reachAt: (c) => { const s = nearSwitch(c, 1.6); if (!s) return null; s.pivot.children[1].getWorldPosition(tmpV); return { x: tmpV.x, y: tmpV.y, z: tmpV.z }; }, reachY: 0,
    prompt: (c) => nearSwitch(c, 1.6).on ? 'Pull the lever back' : 'Pull the lever', use: (c) => { const s = nearSwitch(c, 1.6); if (s) flip(s, undefined, c); } });
  const tmpV = new T.Vector3();

  // ---- lifts: a platform that rises while its switch is on (or rides up and down by itself without one)
  function lift(x, z, w, d, y0, y1, opts) {
    opts = opts || {};
    const Lf = { y: y0, y0, y1, speed: opts.speed || 2, sw: opts.switch || null, last: null };
    Lf.mover = L.mover(w, 0.3, d, opts.color || L.colors.WARM, (t) => {
      const dt = Lf.last === null ? 0 : Math.min(0.05, t - Lf.last); Lf.last = t;
      const up = Lf.sw ? !!(LK.switches.find((s) => s.id === Lf.sw) || {}).on : (t % 12) < 6;
      Lf.y += clamp((up ? y1 : y0) - Lf.y, -Lf.speed * dt, Lf.speed * dt);
      return [x, Lf.y, z];
    });
    LK.lifts.push(Lf);
    return Lf;
  }

  // ---- breakables
  const BREAK_MAT = { wood: { color: 0xb8925f, strength: 7 }, glass: { color: 0x9fd3e6, strength: 2.5 }, concrete: { color: 0x9aa0a7, strength: 14 } };
  function breakable(x, y, z, w, h, d, opts) {
    opts = opts || {};
    const mat = opts.material || 'wood', BM = BREAK_MAT[mat] || BREAK_MAT.wood;
    const made = L.box(x, y, z, w, h, d, BM.color);
    if (mat === 'glass') { made.mesh.material = made.mesh.material.clone(); made.mesh.material.transparent = true; made.mesh.material.opacity = 0.45; }
    made.solid.surface = mat === 'glass' ? 'concrete' : mat; made.solid.breakable = true;
    const B = Object.assign({ x, y, z, w, h, d, mat, strength: opts.strength || BM.strength, damage: 0, broken: false, pos: new T.Vector3(x, y, z), id: opts.id || 'break' + LK.breaks.length }, made);
    made.solid.breakRef = B;
    LK.breaks.push(B);
    return B;
  }
  function damage(B, force, from) {
    if (B.broken) return false;
    B.damage += force;
    if (B.damage < B.strength) { impactSound(B.pos, force * 1.5, 30, B.mat === 'glass' ? 'metal' : B.mat === 'wood' ? 'wood' : 'heavy'); gb.camera.shake(0.05); return false; }
    B.broken = true;
    const i = L.solids.indexOf(B.solid); if (i >= 0) L.solids.splice(i, 1);
    const j = L.levelMeshes.indexOf(B.mesh); if (j >= 0) L.levelMeshes.splice(j, 1);
    B.mesh.visible = false; B.mesh.removeFromParent();
    const n = Math.min(26, 6 + Math.round(B.w * B.h * B.d * 10)), src = from || B.pos, BM = BREAK_MAT[B.mat];
    const geo = new T.BoxGeometry(1, 1, 1), mat = new T.MeshStandardMaterial({ color: BM.color, transparent: B.mat === 'glass', opacity: B.mat === 'glass' ? 0.6 : 1 });
    for (let k = 0; k < n; k++) {
      const m = new T.Mesh(geo, mat), sc = (B.mat === 'glass' ? 0.06 : 0.12) * (0.5 + Math.random());
      m.scale.set(sc, sc * (0.5 + Math.random()), sc); m.castShadow = true;
      const p = new T.Vector3(B.x + (Math.random() - 0.5) * B.w, B.y + Math.random() * B.h, B.z + (Math.random() - 0.5) * B.d);
      const out = p.clone().sub(src).setY(0).normalize();
      m.position.copy(p); scene.add(m);
      LK.debris.push({ m, vel: new T.Vector3(out.x * (2 + Math.random() * 3), 2 + Math.random() * 3, out.z * (2 + Math.random() * 3)), spin: new T.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8), t: 0 });
    }
    sfx('crack', 1, B.pos); impactSound(B.pos, 10, 60, B.mat === 'glass' ? 'metal' : B.mat === 'wood' ? 'wood' : 'heavy');
    if (B.mat === 'glass') sfx('pop', 1, B.pos);
    gb.camera.shake(0.2);
    gb.emit('break', B.id, B.mat);
    return true;
  }
  function updateDebris(dt) {
    for (let i = LK.debris.length - 1; i >= 0; i--) {
      const c = LK.debris[i];
      c.t += dt; c.vel.y -= 14 * dt;
      c.m.position.addScaledVector(c.vel, dt);
      c.m.rotation.x += c.spin.x * dt; c.m.rotation.y += c.spin.y * dt; c.m.rotation.z += c.spin.z * dt;
      const g = M.groundBelow({ pos: c.m.position }, 0.02, 0.4);
      if (c.m.position.y < g + 0.04) { c.m.position.y = g + 0.04; c.vel.y *= -0.3; c.vel.x *= 0.6; c.vel.z *= 0.6; c.spin.multiplyScalar(0.6); }
      if (c.t > 6) { c.m.removeFromParent(); LK.debris.splice(i, 1); }
    }
  }
  M.hook('kick', (c, cx, cz) => {
    let hit = false;
    for (const B of LK.breaks) if (!B.broken && Math.hypot(clamp(cx, B.solid.x0, B.solid.x1) - cx, clamp(cz, B.solid.z0, B.solid.z1) - cz) < 0.45 && B.solid.y0 < c.state.pos.y + 1) { damage(B, 6 * c.weight, c.state.pos); hit = true; }
    for (const s of LK.switches) if (Math.hypot(s.x - cx, s.z - cz) < 0.8) { flip(s, undefined, c); hit = true; }
    return hit;
  });
  M.hook('land', (c, impact) => {   // a hard landing on something breakable goes through it
    if (impact < 6) return false;
    const P = c.state;
    for (const B of LK.breaks) {
      if (B.broken || P.pos.x < B.solid.x0 || P.pos.x > B.solid.x1 || P.pos.z < B.solid.z0 || P.pos.z > B.solid.z1 || Math.abs(B.solid.y1 - P.pos.y) > 0.3) continue;
      return damage(B, impact * c.weight, P.pos);
    }
    return false;
  });

  // ---- rivers and boats
  function river(x0, z0, x1, z1, depth, current) { const q = L.pool(x0, z0, x1, z1, depth); q.current = current || null; LK.rivers.push(q); return q; }
  function boat(x, z, w, d, opts) {
    opts = opts || {};
    const B = { x, z, vx: 0, vz: 0, w: w || 2.5, d: d || 3.5, last: null };
    B.mover = L.mover(B.w, 0.3, B.d, opts.color || L.colors.WARM, (t) => {
      const dt = B.last === null ? 0 : Math.min(0.05, t - B.last); B.last = t;
      const q = L.inWater(B.x, B.z), c = q && q.current;
      if (c) { B.vx = damp(B.vx, c[0], 0.6, dt); B.vz = damp(B.vz, c[1], 0.6, dt); }
      B.x += B.vx * dt; B.z += B.vz * dt;
      if (q) {   // stay in the water: bump off the banks; a river carries it back to the start
        if (B.x - B.w / 2 < q.x0) { B.x = q.x0 + B.w / 2; B.vx = Math.abs(B.vx) * 0.3; } if (B.x + B.w / 2 > q.x1) { B.x = q.x1 - B.w / 2; B.vx = -Math.abs(B.vx) * 0.3; }
        if (B.z - B.d / 2 < q.z0) { B.z = q.z0 + B.d / 2; B.vz = Math.abs(B.vz) * 0.3; } if (B.z + B.d / 2 > q.z1) { B.z = q.z1 - B.d / 2; B.vz = -Math.abs(B.vz) * 0.3; }
        if (c && opts.loop !== false && (B.x + B.w / 2 >= q.x1 - 0.01 || B.x - B.w / 2 <= q.x0 + 0.01 || B.z + B.d / 2 >= q.z1 - 0.01 || B.z - B.d / 2 <= q.z0 + 0.01) && Math.hypot(B.vx, B.vz) < 0.3) {
          B.x = c[0] > 0 ? q.x0 + B.w / 2 + 0.1 : c[0] < 0 ? q.x1 - B.w / 2 - 0.1 : B.x; B.z = c[1] > 0 ? q.z0 + B.d / 2 + 0.1 : c[1] < 0 ? q.z1 - B.d / 2 - 0.1 : B.z;
        }
      }
      return [B.x, L.WATER_Y - 0.15 + 0.04 * Math.sin(t * 1.7), B.z];
    });
    LK.boats.push(B);
    return B;
  }

  // ---- each frame
  gb.phase('react', (dt) => {
    LK.noteT -= dt;
    for (const d of LK.doors) updateDoor(d, dt);
    for (const s of LK.switches) { s.ang = damp(s.ang, s.on ? -0.7 : 0.7, 10, dt); s.pivot.rotation.x = s.ang; s.t += dt; if (!s.toggle && s.on && s.t > 1) { s.on = false; gb.emit('switch', s.id, false, null); } }
    for (const K of LK.keys) {
      if (K.taken) continue;
      K.g.rotation.y += dt * 2; K.g.position.y = K.y + 0.7 + 0.08 * Math.sin(gb.time.t * 2.5);
      for (const c of gb.character.ALL) { const P = c.state; if (!c.off && P && Math.hypot(P.pos.x - K.x, P.pos.z - K.z) < 0.7 && Math.abs(P.pos.y - K.y) < 1.2) { takeKey(c, K); break; } }
    }
    updateDebris(dt);
    for (const c of gb.character.ALL) {   // sprinting into glass or thin wood goes through it; currents push swimmers
      const P = c.state; if (c.off || !P) continue;
      const sp = Math.hypot(P.vel.x, P.vel.z);
      if (sp > 5.5) for (const B of LK.breaks) {
        if (B.broken) continue;
        const nx = clamp(P.pos.x, B.solid.x0, B.solid.x1), nz = clamp(P.pos.z, B.solid.z0, B.solid.z1);
        if (Math.hypot(P.pos.x - nx, P.pos.z - nz) > M.tuneFor(c).radius + 0.25 || P.pos.y > B.solid.y1 - 0.2 || P.pos.y + 1 < B.solid.y0) continue;
        if (damage(B, sp * (B.mat === 'glass' ? 1.2 : 0.6) * Math.max(1, c.weight * 0.6), P.pos)) P.vel.multiplyScalar(0.85);
      }
      const q = L.inWater(P.pos.x, P.pos.z);
      if (q && q.current && P.swim) { P.pos.x += q.current[0] * dt; P.pos.z += q.current[1] * dt; }
    }
    if (gb.props) for (const p of gb.props.PROPS) {   // thrown props break things, and float off on currents
      if (p.carried) continue;
      const sp = Math.hypot(p.vel.x, p.vel.z), r = p.r || Math.max(p.hx, p.hz);
      if (sp > 4) for (const B of LK.breaks) {
        if (B.broken) continue;
        const nx = clamp(p.pos.x, B.solid.x0, B.solid.x1), nz = clamp(p.pos.z, B.solid.z0, B.solid.z1);
        if (Math.hypot(p.pos.x - nx, p.pos.z - nz) < r + 0.1 && p.pos.y < B.solid.y1 && p.pos.y + r * 2 > B.solid.y0) { if (damage(B, sp * p.k.mass * (B.mat === 'glass' ? 2 : 1), p.pos)) p.vel.multiplyScalar(0.6); }
      }
      const pq = L.inWater(p.pos.x, p.pos.z);
      if (pq && pq.current && p.pos.y < L.WATER_Y + 0.2) { p.pos.x += pq.current[0] * dt; p.pos.z += pq.current[1] * dt; }
    }
  });

  // Items break breakables and flip levers.
  if (gb.items) gb.items.target((by) => LK.breaks.filter((B) => !B.broken).map((B) => ({ kind: 'breakable', o: B, pos: B.pos, r: Math.max(B.w, B.d) / 2, h: B.h, silent: true,
    hit: (dir, force) => damage(B, force, by ? by.state.pos : B.pos) })).concat(LK.switches.map((sw) => ({ kind: 'switch', o: sw, pos: sw.pos, r: 0.25, h: 1.2, silent: true, hit: () => flip(sw, undefined, by) }))));

  // ---- things
  const out = (list, o) => { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); };
  gb.thing('door', { label: 'Door', place: (s) => door(s.at[0], s.at[1], s), remove: (d) => { out(LK.doors, d); L.removePiece(d); } });
  gb.thing('key', { label: 'Key', place: (s) => key(s.name || 'gold', ...(s.at || [0, 0, 0])), remove: (K) => { out(LK.keys, K); gb.render.dispose(K.g); } });
  gb.thing('switch', { label: 'Lever', place: (s) => lever(...(s.at || [0, 0, 0]), s), remove: (sw) => { out(LK.switches, sw); gb.render.dispose(sw.g); } });
  gb.thing('lift', { label: 'Lift', place: (s) => { const [w, d] = s.size || [3, 3]; return lift(s.at[0], s.at[1], w, d, s.from || 0, s.to === undefined ? 4 : s.to, s); },
    remove: (Lf) => { out(LK.lifts, Lf); L.MOVERS.splice(L.MOVERS.indexOf(Lf.mover), 1); L.removePiece(Lf.mover); } });
  gb.thing('breakable', { label: 'Breakable', place: (s) => { const [w, h, d] = s.size || [1, 2, 1]; return breakable(...(s.at || [0, 0, 0]), w, h, d, s); }, remove: (B) => { out(LK.breaks, B); if (!B.broken) L.removePiece(B); } });
  gb.thing('river', { label: 'River', place: (s) => { const [x0, z0, x1, z1] = s.area; return river(x0, z0, x1, z1, s.depth, s.current); }, remove: (q) => { out(LK.rivers, q); L.removePool(q); } });
  gb.thing('boat', { label: 'Boat', place: (s) => { const [w, d] = s.size || [2.5, 3.5]; return boat(s.at[0], s.at[1], w, d, s); }, remove: (B) => { out(LK.boats, B); L.MOVERS.splice(L.MOVERS.indexOf(B.mover), 1); L.removePiece(B.mover); } });

  return { LK, door, key, lever, flip, lift, breakable, damage, river, boat, hasKey,
    kit: { door: (x, z, opts) => door(x, z, opts), key: (name, x, y, z) => key(name, x, y, z), switch: (x, y, z, opts) => lever(x, y, z, opts),
      setSwitch: (id, on) => { const s = LK.switches.find((q) => q.id === id); if (s) flip(s, on); return !!s; },
      lift: (x, z, w, d, y0, y1, opts) => lift(x, z, w, d, y0, y1, opts), breakable: (x, y, z, w, h, d, opts) => breakable(x, y, z, w, h, d, opts),
      river: (x0, z0, x1, z1, depth, current) => river(x0, z0, x1, z1, depth, current), boat: (x, z, w, d, opts) => boat(x, z, w, d, opts),
      giveKey: (name, c) => { const ch = c || gb.character.ALL[0]; (ch.keys = ch.keys || new Set()).add(name); keyLine(); } } };
});
