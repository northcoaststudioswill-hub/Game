/* LUNGE: melee that reads from across the room. Every swing or kick steps toward the foe in front (up to `reach` m
   ahead in a cone); the step shrinks when they are already close, so nobody slides through a foe. A heavy swing lunges
   further and throws an inked shock cone along the aim that pushes everyone in it back. Walls stop the step.
   Game file: "lunge": { "step": 0.9, "heavy": 1.6, "reach": 3.5, "cone": true }. Kit: lungeNow() -> the step in
   progress. Events: lunge (c, foe | null), shock (c, hits). */
GB.module('lunge', { needs: ['character', 'motion', 'render', 'level'], uses: ['particles', 'camera', 'sound', 'health'] }, (gb) => {
  const cfg = Object.assign({ step: 0.9, heavy: 1.6, reach: 3.5, cone: true }, gb.config.lunge || {});
  const M = gb.motion, { scene } = gb.render, STEPS = new Map(), CONES = [];
  const foes = (c) => gb.character.ALL.filter((o) => o !== c && !o.off && o.state && !(o.hp && o.hp.dead) && (c.player >= 0 ? o.player < 0 && !o.villager && (o.enemy || o.creature || o.hp) : o.player >= 0));
  function inFront(c, range, cosMin) {
    const P = c.state.pos, fx = Math.sin(c.state.yaw), fz = Math.cos(c.state.yaw); let best = null, bd = range;
    for (const o of foes(c)) {
      const dx = o.state.pos.x - P.x, dz = o.state.pos.z - P.z, d = Math.hypot(dx, dz);
      if (d > bd || d < 0.01 || Math.abs(o.state.pos.y - P.y) > 1.5) continue;
      if ((dx * fx + dz * fz) / d < cosMin) continue;
      best = o; bd = d;
    }
    return best;
  }
  gb.on('swing', (c, kind) => {
    if (!c || !c.state || !c.state.grounded) return;
    const heavy = kind === 'heavy', foe = inFront(c, cfg.reach, 0.5), P = c.state.pos;
    let dist = heavy ? cfg.heavy : cfg.step, dx = Math.sin(c.state.yaw), dz = Math.cos(c.state.yaw);
    if (foe) {
      const ox = foe.state.pos.x - P.x, oz = foe.state.pos.z - P.z, d = Math.hypot(ox, oz);
      dx = ox / d; dz = oz / d; c.state.yaw = Math.atan2(dx, dz);   // turn onto them
      dist = Math.max(0, Math.min(dist, d - 1.05));   // close already: a small step
    } else dist *= 0.45;
    if (dist > 0.05) STEPS.set(c, { dx, dz, left: dist, t: 0, dur: heavy ? 0.16 : 0.12 });
    if (heavy && cfg.cone) shock(c, dx, dz);
    gb.emit('lunge', c, foe || null);
  });
  gb.phase('physics', (dt) => {
    for (const [c, S] of STEPS) {
      if (c.off || !c.state) { STEPS.delete(c); continue; }
      const k = Math.min(S.left, (S.left / Math.max(0.016, S.dur - S.t)) * dt); S.t += dt;
      const P = c.state, ox = P.pos.x, oz = P.pos.z;
      P.pos.x += S.dx * k; P.pos.z += S.dz * k; S.left -= k;
      M.collideWalls(P, 0.3, M.bodyH(c), M.tuneFor(c).step);
      const moved = Math.hypot(P.pos.x - ox, P.pos.z - oz);
      if (S.left <= 0.005 || moved < k * 0.4 || S.t > S.dur + 0.05) STEPS.delete(c);   // done, or a wall stopped it
    }
  });
  // the shock cone: an inked fan on the ground that spreads and fades, pushing whoever is in it
  const coneMat = new T.MeshBasicMaterial({ color: 0x1a1410, transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide });
  function shock(c, dx, dz) {
    const P = c.state.pos, len = 3.2, half = 0.5, g = new T.CircleGeometry(len, 12, -half, half * 2);
    g.rotateX(-Math.PI / 2);
    const m = new T.Mesh(g, coneMat.clone()); m.position.set(P.x, (gb.level.groundAt(P.x, P.z, P.y + 0.2, 0, 0.3).y || P.y) + 0.03, P.z);
    m.rotation.y = Math.atan2(dx, dz) - Math.PI / 2; m.scale.setScalar(0.2); m.userData.noBatch = true; scene.add(m);
    CONES.push({ m, t: 0 });
    const hits = [];
    for (const o of foes(c)) {
      const ox = o.state.pos.x - P.x, oz = o.state.pos.z - P.z, d = Math.hypot(ox, oz);
      if (d > len || d < 0.01 || Math.abs(o.state.pos.y - P.y) > 1.5) continue;
      if (Math.acos(Math.max(-1, Math.min(1, (ox * dx + oz * dz) / d))) > half) continue;
      M.knock(o, ox / d, oz / d, d < 1.8); hits.push(o);
      if (gb.health && o.hp) gb.health.damage(o, 6, c);
    }
    if (gb.particles) gb.particles.emit('dust', P.x + dx * 1.2, P.y + 0.1, P.z + dz * 1.2, 10, { spread: 0.8 });
    if (gb.camera) gb.camera.shake(0.18);
    if (gb.sound) gb.sound.sfx('thunk', 0.9, P);
    gb.emit('shock', c, hits);
  }
  gb.phase('ui', (dt) => {
    for (let i = CONES.length - 1; i >= 0; i--) {
      const K = CONES[i]; K.t += dt; const u = K.t / 0.4;
      K.m.scale.setScalar(0.2 + 0.8 * Math.min(1, u * 2)); K.m.material.opacity = 0.6 * Math.max(0, 1 - u);
      if (u >= 1) { scene.remove(K.m); K.m.geometry.dispose(); K.m.material.dispose(); CONES.splice(i, 1); }
    }
  });
  return { kit: { lungeNow: () => [...STEPS.entries()].map((e) => ({ left: +e[1].left.toFixed(2) })), lungeCones: () => CONES.length } };
});
