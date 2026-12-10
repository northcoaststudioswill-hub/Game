/* TRAPS: hazards that warn before they strike, so they can be read, timed, dodged and disarmed. Every trap runs the
   same cycle: idle -> tell (it glows, shakes and clicks for `tell` s) -> strike (harms anyone in its zone for `on` s)
   -> rest. It starts by a timer (`every` s, `offset`), when someone steps into its zone (`step`: true), or when another
   trap strikes (`after`: that trap's id), so traps chain. During the tell she can disarm one she stands by (E / USE)
   if it says `disarm`: true. Foes are hurt too, and the ones that see a tell step out of its zone.
     { "type": "trap", "kind": "spikes" | "flame" | "blade" | "crusher" | "darts" | "shock", "area": [x0, z0, x1, z1],
       "every": 3, "offset": 0, "tell": 0.8, "on": 0.6, "damage": 20, "step": false, "after": "id", "id": "t1",
       "disarm": false, "dir": "+x" (darts fly this way), "comic": false (harmless knock and a boing instead) }
   A line of traps along the way: { "type": "traplines", "n": 4, "from": [x, z], "to": [x, z], "seed": 1 } waits for
   the level, finds the walking route (kits/nav) from the start to `to` (or the farthest flag, key, door or pickup)
   and lays mixed traps across it, staggered so there is always a gap to time; one of them can be disarmed.
   Kit: traps() -> states, trapFire(id), trapDisarm(id). Events: trapTell (id), trapStrike (id), trapDisarmed (id). */
GB.module('traps', { needs: ['render', 'character', 'level'], uses: ['nav', 'ui', 'health', 'sound', 'particles', 'interact', 'motion', 'enemies', 'camera'] }, (gb) => {
  const { scene } = gb.render, TR = [];
  let auto = 0;
  const mat = (c, e) => new T.MeshStandardMaterial({ color: c, emissive: e || 0x000000, roughness: 0.55, metalness: 0.3 });
  const sfx = (n, k, p) => { if (gb.sound) gb.sound.sfx(n, k, p); };
  const fx = (k, x, y, z, n, o) => { if (gb.particles) gb.particles.emit(k, x, y, z, n, o); };
  function build(s) {
    const [x0, z0, x1, z1] = s.area || (s.at ? [s.at[0] - 1, s.at[s.at.length - 1] - 1, s.at[0] + 1, s.at[s.at.length - 1] + 1] : [-1, -1, 1, 1]);
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = Math.abs(x1 - x0), d = Math.abs(z1 - z0), y = s.y != null ? s.y : (gb.level.base ? gb.level.base(cx, cz) : 0);
    const kind = s.kind || 'spikes', g = new T.Group(); g.position.set(cx, y, cz);
    const plate = new T.Mesh(new T.BoxGeometry(w, 0.05, d), mat(0x3a3e44, 0x000000)); plate.position.y = 0.025; plate.receiveShadow = true; g.add(plate);
    const parts = { plate, moving: null };
    if (kind === 'spikes') {
      const sp = new T.Group(), cone = new T.ConeGeometry(0.07, 0.5, 6), m = mat(0xb8bec6);
      for (let ix = 0; ix < Math.max(2, Math.round(w / 0.35)); ix++) for (let iz = 0; iz < Math.max(2, Math.round(d / 0.35)); iz++) {
        const c = new T.Mesh(cone, m); c.position.set(-w / 2 + (ix + 0.5) * w / Math.max(2, Math.round(w / 0.35)), 0.25, -d / 2 + (iz + 0.5) * d / Math.max(2, Math.round(d / 0.35))); c.castShadow = true; sp.add(c); }
      sp.position.y = -0.5; g.add(sp); parts.moving = sp;
    } else if (kind === 'blade') {
      const arm = new T.Group(), pole = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 2.6, 6), mat(0x555a60)); pole.position.y = -1.3; arm.add(pole);
      const bl = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 0.04, 20, 1, false, 0, Math.PI), mat(0xd0d6dc)); bl.rotation.x = Math.PI / 2; bl.rotation.z = Math.PI / 2; bl.position.y = -2.55; bl.castShadow = true; arm.add(bl);
      arm.position.y = 3.2; if (d > w) arm.rotation.y = Math.PI / 2; g.add(arm); parts.moving = arm;
    } else if (kind === 'crusher') {
      const blk = new T.Mesh(new T.BoxGeometry(w * 0.95, 0.6, d * 0.95), mat(0x6a6f76)); blk.position.y = 3.2; blk.castShadow = true; g.add(blk); parts.moving = blk;
    } else if (kind === 'darts') {
      const dir = s.dir || '+x', ax = dir.includes('x') ? 'x' : 'z', sg = dir[0] === '-' ? -1 : 1;
      const wall = new T.Mesh(new T.BoxGeometry(ax === 'x' ? 0.3 : w, 1.4, ax === 'x' ? d : 0.3), mat(0x7a6a58)); wall.position.set(ax === 'x' ? -sg * (w / 2 + 0.15) : 0, 0.7, ax === 'z' ? -sg * (d / 2 + 0.15) : 0); wall.castShadow = true; g.add(wall);
      const darts = new T.Group(), dg = new T.CylinderGeometry(0.015, 0.015, 0.35, 5), dm = mat(0x2a2a2a);
      for (let i = 0; i < 4; i++) { const dt = new T.Mesh(dg, dm); dt.rotation[ax === 'x' ? 'z' : 'x'] = Math.PI / 2; const off = (i / 3 - 0.5) * (ax === 'x' ? d : w) * 0.8; dt.position.set(ax === 'z' ? off : 0, 0.5 + (i % 2) * 0.5, ax === 'x' ? off : 0); darts.add(dt); }
      darts.visible = false; g.add(darts); parts.moving = darts; parts.ax = ax; parts.sg = sg; parts.wall = wall;
    } else if (kind === 'flame' || kind === 'shock') {
      const v = new T.Mesh(new T.BoxGeometry(w * 0.6, 0.06, d * 0.6), mat(kind === 'flame' ? 0x2a1c14 : 0x24303a)); v.position.y = 0.06; g.add(v);
    }
    g.traverse((o) => { o.userData.noBatch = true; o.userData.dynamic = true; }); scene.add(g);
    const id = s.id || 'trap' + ++auto;
    const t = { id, kind, spec: s, g, parts, x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y, cx, cz, w, d,
      every: s.every != null ? s.every : 3, tell: s.tell != null ? s.tell : 0.8, on: s.on != null ? s.on : (kind === 'blade' ? 1.2 : 0.6), dmg: s.damage != null ? s.damage : 20,
      state: 'idle', t: s.offset ? -s.offset : 0, hit: new Set(), off: false };
    if (s.step || s.after) t.every = 0;
    if (s.disarm && gb.interact) t.it = gb.interact.add({ name: 'Trap', pos: () => ({ x: t.cx, y: t.y + 0.5, z: t.cz }), radius: Math.max(1.6, Math.max(w, d) / 2 + 0.8), priority: 4, facing: false,
      when: () => t.state === 'tell' && !t.off, prompt: () => 'Disarm the trap', use: () => disarm(t) });
    TR.push(t); return t;
  }
  function disarm(t) {
    if (t.off) return false; t.off = true; t.state = 'idle'; t.parts.plate.material.emissive.setHex(0); sfx('click', 1, { x: t.cx, y: t.y, z: t.cz }); fx('spark', t.cx, t.y + 0.2, t.cz, 8);
    if (gb.ui) gb.ui.toast('Trap disarmed'); gb.emit('trapDisarmed', t.id); return true;
  }
  const inZone = (t, p, pad) => p.x > t.x0 - (pad || 0) && p.x < t.x1 + (pad || 0) && p.z > t.z0 - (pad || 0) && p.z < t.z1 + (pad || 0) && p.y < t.y + 3 && p.y > t.y - 1;
  function fire(t) { if (t.off || t.state === 'tell' || t.state === 'strike') return false; t.state = 'tell'; t.t = 0; sfx('click', 0.6, { x: t.cx, y: t.y, z: t.cz }); gb.emit('trapTell', t.id); return true; }
  function strike(t) {
    t.state = 'strike'; t.t = 0; t.hit.clear(); gb.emit('trapStrike', t.id);
    const p = { x: t.cx, y: t.y, z: t.cz };
    if (t.kind === 'spikes') sfx('snap', 1, p); else if (t.kind === 'flame') sfx('whoosh', 1, p); else if (t.kind === 'crusher') sfx('thunk', 1, p);
    else if (t.kind === 'shock') sfx('zip', 1, p); else if (t.kind === 'darts') sfx('throw', 1, p); else sfx('whoosh', 0.8, p);
    for (const o of TR) if (o !== t && o.spec.after === t.id) fire(o);
  }
  function harm(t, c) {
    if (t.hit.has(c) || c.off || !c.state) return; t.hit.add(c);
    const comic = !!t.spec.comic, P = c.state.pos;
    if (!comic && gb.health) gb.health.damage(c, t.dmg, 'trap');
    if (gb.motion && gb.motion.knock) {
      let kx = P.x - t.cx, kz = P.z - t.cz; if (t.kind === 'darts') { kx = t.parts.ax === 'x' ? t.parts.sg : 0; kz = t.parts.ax === 'z' ? t.parts.sg : 0; }
      const k = Math.hypot(kx, kz) || 1; gb.motion.knock(c, kx / k, kz / k, comic || t.kind === 'crusher' || t.kind === 'blade');
    }
    if (comic) sfx('boing', 1, P);
    if (gb.camera && c.player === 0) gb.camera.shake(0.12);
  }
  const ease = (k) => k * k * (3 - 2 * k);
  gb.phase('react', (dt, time) => {
    for (const t of TR) {
      if (t.off) continue;
      t.t += dt;
      const plate = t.parts.plate.material, mv = t.parts.moving;
      if (t.state === 'idle' || t.state === 'rest') {
        if (t.state === 'rest' && t.t > 0.6) { t.state = 'idle'; t.t = 0; }
        if (t.state === 'idle') {
          if (t.every > 0 && t.t >= t.every) fire(t);
          else if (t.spec.step) for (const c of gb.character.ALL) if (!c.off && c.state && inZone(t, c.state.pos)) { fire(t); break; }
        }
        plate.emissive.setHex(0);
      }
      if (t.state === 'tell') {
        const k = t.t / Math.max(0.05, t.tell), blink = Math.sin(t.t * (10 + 20 * k)) > 0 ? 1 : 0.35;
        plate.emissive.setRGB(0.6 * blink * (0.4 + k), 0.15 * blink, 0);
        if (mv) { if (t.kind === 'spikes') mv.position.y = -0.5 + 0.08 * k + Math.sin(t.t * 60) * 0.01; if (t.kind === 'crusher') mv.position.y = 3.2 + 0.25 * k + Math.sin(t.t * 50) * 0.02; if (t.kind === 'blade') mv.rotation.z = -0.5 * ease(k); }
        if (t.kind === 'flame' && Math.random() < 0.3) fx('smoke', t.cx, t.y + 0.2, t.cz, 1, { scale: 0.5 });
        if (t.kind === 'shock' && Math.random() < 0.4) fx('spark', t.cx + (Math.random() - 0.5) * t.w, t.y + 0.1, t.cz + (Math.random() - 0.5) * t.d, 1);
        if (gb.enemies) for (const c of gb.enemies.ENEMIES) if (!c.off && c.state && inZone(t, c.state.pos, 0.3)) { const P = c.state.pos, kx = P.x - t.cx || 0.1, kz = P.z - t.cz; const n = Math.hypot(kx, kz); P.x += kx / n * dt * 2.5; P.z += kz / n * dt * 2.5; }   // foes step out
        if (t.t >= t.tell) strike(t);
      } else if (t.state === 'strike') {
        const k = Math.min(1, t.t / t.on);
        plate.emissive.setRGB(t.kind === 'shock' ? 0.3 : 0.5, t.kind === 'shock' ? 0.6 : 0.1, t.kind === 'shock' ? 1 : 0);
        let live = true;
        if (t.kind === 'spikes' && mv) mv.position.y = Math.min(0, -0.5 + t.t * 12);
        else if (t.kind === 'crusher' && mv) { mv.position.y = Math.max(0.3, 3.45 - t.t * 22); live = mv.position.y < 1.6; }
        else if (t.kind === 'blade' && mv) { mv.rotation.z = -0.5 + k; live = Math.abs(mv.rotation.z) < 0.35; }
        else if (t.kind === 'darts' && mv) { mv.visible = true; const span = t.parts.ax === 'x' ? t.w : t.d, p = -span / 2 + k * span; mv.position[t.parts.ax] = t.parts.sg * p; }
        else if (t.kind === 'flame') { if (Math.random() < 0.9) fx('fire', t.cx + (Math.random() - 0.5) * t.w * 0.7, t.y + 0.1, t.cz + (Math.random() - 0.5) * t.d * 0.7, 3, { scale: 1.6, vy: 4 }); }
        else if (t.kind === 'shock') { if (Math.random() < 0.8) fx('spark', t.cx + (Math.random() - 0.5) * t.w, t.y + 0.1, t.cz + (Math.random() - 0.5) * t.d, 2); }
        if (live) for (const c of gb.character.ALL) if (!c.off && c.state && !t.hit.has(c)) {
          const P = c.state.pos; let inside = inZone(t, P);
          if (t.kind === 'darts' && mv) { const ax = t.parts.ax, at = t.parts.sg * mv.position[ax] + (ax === 'x' ? t.cx : t.cz); inside = inside && Math.abs((ax === 'x' ? P.x : P.z) - at) < 0.5; }
          if (inside) harm(t, c);
        }
        if (t.t >= t.on) { t.state = 'rest'; t.t = 0; if (mv) { if (t.kind === 'spikes') mv.position.y = -0.5; if (t.kind === 'crusher') mv.position.y = 3.2; if (t.kind === 'blade') mv.rotation.z = 0; if (t.kind === 'darts') mv.visible = false; } }
      }
    }
  });
  gb.thing('trap', { label: 'Trap', fields: { kind: ['spikes', 'flame', 'blade', 'crusher', 'darts', 'shock'] }, place: (s) => build(s),
    remove: (t) => { const i = TR.indexOf(t); if (i >= 0) TR.splice(i, 1); scene.remove(t.g); gb.render.dispose(t.g); if (t.it && gb.interact) gb.interact.remove(t.it); } });
  // ---- traps along the route, laid once the level is built
  const LINES = [];
  function layLine(L) {
    const s = L.spec, rnd = ((a) => () => { a = (a * 16807) % 2147483647; return a / 2147483647; })((s.seed || 7) * 7919 + 1);
    const start = s.from || (() => { const c = gb.placed().map((r) => r.spec).find((q) => q.type === 'checkpoint'); const a = c && c.at; return a ? [a[0], a[a.length - 1]] : [0, 0]; })();
    let to = s.to;
    if (!to) { let best = -1; for (const r of gb.placed()) { const q = r.spec; if (!['flag', 'key', 'door', 'pickup', 'goal', 'chest', 'shop'].includes(q.type) || !q.at) continue; const z = q.at[q.at.length - 1], d = Math.hypot(q.at[0] - start[0], z - start[1]); if (d > best) { best = d; to = [q.at[0], z]; } } }
    if (!to || !gb.nav) return;
    const p = gb.kit.navPath(start[0], start[1], to[0], to[1]); const pts = p && [start].concat(p);
    if (!pts || pts.length < 2) return;
    let len = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], ax = a.x != null ? a.x : a[0], az = a.z != null ? a.z : a[1], bx = b.x != null ? b.x : b[0], bz = b.z != null ? b.z : b[1], l = Math.hypot(bx - ax, bz - az); seg.push({ ax, az, bx, bz, l, s: len }); len += l; }
    const n = s.n || 4, kinds = s.kinds || ['spikes', 'flame', 'blade', 'shock', 'darts', 'crusher'];
    for (let i = 0; i < n; i++) {
      const at = len * (0.25 + 0.6 * (i + 0.5) / n); if (at < 4) continue;
      const g = seg.find((q) => at >= q.s && at <= q.s + q.l) || seg[seg.length - 1], u = (at - g.s) / (g.l || 1), x = g.ax + (g.bx - g.ax) * u, z = g.az + (g.bz - g.az) * u;
      const along = Math.abs(g.bx - g.ax) > Math.abs(g.bz - g.az), hw = 1.2, hd = 0.9, kind = kinds[Math.floor(rnd() * kinds.length)];
      const area = along ? [x - hd, z - hw, x + hd, z + hw] : [x - hw, z - hd, x + hw, z + hd];
      const t = { type: 'trap', kind, area: area.map((v) => Math.round(v * 10) / 10), every: 2.4 + Math.round(rnd() * 10) / 10, offset: Math.round(rnd() * 20) / 10, tell: 0.8, damage: s.damage || 18, disarm: i === n - 1, gen: true };
      if (kind === 'darts') t.dir = along ? '+z' : '+x';
      L.made.push(gb.place ? gb.place(t) : build(t));
    }
    gb.emit('traplines', L.made.length);
  }
  gb.thing('traplines', { label: 'Traps along the way', place: (s) => { const L = { spec: s, made: [], wait: 2 }; LINES.push(L); return L; },
    remove: (L) => { const i = LINES.indexOf(L); if (i >= 0) LINES.splice(i, 1); for (const h of L.made) if (gb.unplace) gb.unplace(h); } });
  gb.phase('react', () => { for (const L of LINES) if (L.wait > 0 && --L.wait === 0) layLine(L); });
  const byId = (id) => TR.find((t) => t.id === id);
  return { TR, fire, disarm,
    kit: { traps: () => TR.map((t) => ({ id: t.id, kind: t.kind, state: t.off ? 'off' : t.state })), trapFire: (id) => { const t = byId(id); return t ? fire(t) : false; }, trapDisarm: (id) => { const t = byId(id); return t ? disarm(t) : false; } } };
});
