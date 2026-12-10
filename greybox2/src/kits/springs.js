/* SPRINGS: weight for the big ones. On a sprung character every upper-body joint (spine, neck, head, collarbones,
   shoulders, elbows, wrists) chases the pose the animation wants on a spring of its own, so a fast swing overshoots and
   settles and a heavy body lags and sways; the legs stay exact, so the feet stay planted. On top: a flinch the way a
   blow came from (springing back), squash before a jump and on landing, stretch on the way up, a glow on the hands
   that flares through an attack's wind-up (you see it coming), and chains or cloth strips hanging off the back that
   swing with how the body moves.
   Game file: "springs": { "who": "bosses" | "foes" | "all" | "none", "chains": 3, "glow": "#ff7a3a" }. "bosses" (the
   default) means brutes, foes with 80+ health and anything placed with "boss": true. A design can say "springy": true.
   Kit: springify(c, { stiff, chains, glow }), unspring(c), springTell(c, k 0..1), springState(c). */
GB.module('springs', { needs: ['character', 'motion', 'render'], uses: ['enemies', 'health', 'hero'] }, (gb) => {
  const M = gb.motion;
  const cfg = gb.config.springs || {};
  const WHO = typeof cfg === 'string' ? cfg : cfg.who || 'bosses';
  // [joint, stiffness, damping]: the spine is firm, the arms swing past, the head bobs
  const JOINTS = [['spine2', 70, 12], ['spine3', 60, 11], ['spine4', 60, 11], ['neck', 55, 9], ['head', 50, 8],
    ['clavicleL', 80, 12], ['clavicleR', 80, 12], ['shoulderL', 75, 9], ['shoulderR', 75, 9], ['elbowL', 85, 10], ['elbowR', 85, 10], ['wristL', 120, 14], ['wristR', 120, 14]];
  const TMP = new T.Vector3(), TMP2 = new T.Vector3(), Q = new T.Quaternion();
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const glowGeo = new T.SphereGeometry(0.16, 12, 8);

  function wants(c) {
    if (!c || c.springs || !c.nodes || c.creature) return false;
    if (c.spec && c.spec.springy) return true;
    if (WHO === 'none') return false;
    if (WHO === 'all') return true;
    if (!c.enemy) return false;
    if (WHO === 'foes') return true;
    const K = c.enemy.K || {};
    return c.enemy.kind === 'brute' || (K.health || 0) >= 80 || !!c.enemy.boss || !!K.boss;
  }
  function springify(c, o) {
    if (!c || !c.nodes || c.creature) return null;
    o = o || {};
    const stiff = o.stiff || 1 / Math.max(0.7, c.rig ? c.rig.scale.x : 1);   // bigger bodies are softer: they lag more
    const S = { joints: [], flinch: new T.Vector3(), sq: 0, sqV: 0, tell: 0, tellNow: 0, base: c.rig ? c.rig.scale.x : 1, wasUp: false, dangles: [], glows: [] };
    for (const q of JOINTS) { const n = c.nodes[q[0]]; if (n) S.joints.push({ n, core: /spine|neck|head/.test(q[0]), k: q[1] * stiff, c: q[2] * Math.sqrt(stiff), cur: null, vel: new T.Vector3() }); }
    const glowCol = new T.Color(o.glow || cfg.glow || '#ff7a3a');
    for (const w of ['wristL', 'wristR']) {
      const n = c.nodes[w]; if (!n) continue;
      const m = new T.Mesh(glowGeo, new T.MeshBasicMaterial({ color: glowCol, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      m.visible = false; m.userData.noBatch = true; m.userData.noCut = true; n.add(m); S.glows.push(m);
    }
    const nCh = o.chains !== undefined ? o.chains : cfg.chains !== undefined ? cfg.chains : 3;
    const anchor = c.nodes.spine3 || c.nodes.spine2;
    if (anchor && nCh > 0) {
      const chainMat = new T.MeshStandardMaterial({ color: o.chainColor || cfg.chainColor || 0x8a8f98, roughness: 0.5, metalness: 0.6 });
      const linkGeo = new T.BoxGeometry(0.03, 0.12, 0.02); linkGeo.translate(0, -0.06, 0);
      for (let i = 0; i < nCh; i++) {
        const x = (i - (nCh - 1) / 2) * 0.09, links = []; let p = anchor;
        for (let j = 0; j < 5; j++) {
          const g = new T.Group(); if (j === 0) g.position.set(x, 0.12, -0.13); else g.position.y = -0.12;
          const m = new T.Mesh(linkGeo, chainMat); m.castShadow = true; m.userData.noBatch = true; g.add(m); p.add(g); links.push(g); p = g;
        }
        S.dangles.push({ links, parent: anchor, ax: links.map(() => 0), az: links.map(() => 0), vx: links.map(() => 0), vz: links.map(() => 0), prev: null, v0: null, ph: Math.random() * 6, back: 0.15 });
      }
    }
    c.springs = S;
    return S;
  }
  function unspring(c) {
    const S = c && c.springs; if (!S) return;
    for (const m of S.glows) { m.parent && m.parent.remove(m); m.material.dispose(); }
    for (const d of S.dangles) { const g = d.links[0]; g.parent && g.parent.remove(g); }
    if (c.rig) c.rig.scale.setScalar(S.base);
    c.springs = null;
  }
  gb.on('character', (c) => { setTimeout(() => { if (wants(c)) springify(c); }, 0); });   // the enemy kit fills c.enemy right after
  gb.on('started', () => { for (const c of gb.character.ALL) if (wants(c)) springify(c); });
  gb.on('characterGone', (c) => unspring(c));
  gb.on('rebuild', (c) => { if (c.springs) { c.springs = null; if (wants(c)) springify(c); } });
  // a blow: the body is knocked the way it came from and springs back
  gb.on('hurt', (c, amount, from) => {
    const S = c && c.springs; if (!S) return;
    const P = c.state.pos, F = from && from.state ? from.state.pos : null;
    let dx = 0, dz = 1; if (F) { dx = P.x - F.x; dz = P.z - F.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; }
    const yaw = c.state.yaw, fwd = dx * Math.sin(yaw) + dz * Math.cos(yaw), side = dx * Math.cos(yaw) - dz * Math.sin(yaw);
    const k = Math.min(2, 0.6 + (amount || 10) / 15);
    S.flinch.set(-fwd * 6 * k, 0, side * 5 * k);   // pushed from the front: the spine bends back
  });
  gb.on('landed', (c, impact) => { if (c && c.springs) c.springs.sqV += Math.min(4, 1 + (impact || 0) * 0.25); });
  M.afterPose((c, dt, t) => {
    const S = c.springs; if (!S || c.off || !dt) return;
    const P = c.state, rag = c.rd && c.rd.on;
    if (rag) { for (const j of S.joints) j.cur = null; S.sq = S.sqV = 0; if (c.rig) c.rig.scale.setScalar(S.base); return; }
    // flinch: a kick into the spine, neck and head that decays
    S.flinch.multiplyScalar(Math.exp(-dt * 7));
    S.off = 0;
    for (const j of S.joints) {
      const r = j.n.rotation;
      // the pose may leave a joint alone this frame: then it still wants what it wanted last time, not what we wrote
      if (!j.cur) { j.cur = new T.Vector3(r.x, r.y, r.z); j.tgt = j.cur.clone(); j.out = j.cur.clone(); j.vel.set(0, 0, 0); continue; }
      for (const ax of ['x', 'y', 'z']) if (r[ax] !== j.out[ax]) j.tgt[ax] = r[ax];
      if (j.core) { j.vel.x += S.flinch.x * dt * 30; j.vel.z += S.flinch.z * dt * 30; }
      for (const ax of ['x', 'y', 'z']) {
        const diff = wrap(j.tgt[ax] - j.cur[ax]), a = j.k * diff - j.c * j.vel[ax];
        j.vel[ax] += a * dt; j.cur[ax] += j.vel[ax] * dt;
        if (Math.abs(wrap(j.tgt[ax] - j.cur[ax])) > 1.4) { j.cur[ax] = j.tgt[ax]; j.vel[ax] = 0; }   // a snap the pose meant (a cut): don't swing round
      }
      S.off += Math.abs(wrap(j.tgt.x - j.cur.x)) + Math.abs(wrap(j.tgt.z - j.cur.z));
      r.set(j.cur.x, j.cur.y, j.cur.z); j.out.set(r.x, r.y, r.z);
    }
    // squash and stretch: a crouch before the leap, a stretch going up, a squash on landing
    const up = !P.grounded && P.vel.y > 2;
    if (up && !S.wasUp) S.sqV -= 2.2;
    S.wasUp = up;
    if (c.enemy && c.enemy.atk && c.enemy.atk.t < 0.12 && c.enemy.K && c.enemy.K.attack === 'charge') S.sqV += 0.4;   // gathering for the ram
    { const a = 140 * (0 - S.sq) - 13 * S.sqV; S.sqV += a * dt; S.sq += S.sqV * dt; }
    const k = Math.max(-0.35, Math.min(0.35, S.sq));
    if (c.rig) c.rig.scale.set(S.base * (1 + k * 0.3), S.base * (1 - k * 0.45), S.base * (1 + k * 0.3));
    // the tell: a wind-up makes the hands glow (or springTell sets it)
    let tell = S.tell;
    const A = c.enemy && c.enemy.atk;
    if (A && c.enemy.K && !A.done) tell = Math.max(tell, Math.min(1, A.t / Math.max(0.1, c.enemy.K.windup)));
    S.tellNow += (tell - S.tellNow) * Math.min(1, dt * 12);
    for (const m of S.glows) { const on = S.tellNow > 0.02; m.visible = on; if (on) { m.material.opacity = S.tellNow * (0.55 + Math.sin(t * 18) * 0.15); m.scale.setScalar(0.6 + S.tellNow * 0.9); } }
    S.tell = Math.max(0, S.tell - dt * 0.5);
    // what hangs: driven by the anchor's speed and acceleration in its own frame, and a little sway
    for (const d of S.dangles) {
      const wp = d.parent.getWorldPosition(TMP);
      if (!d.prev) { d.prev = wp.clone(); d.v0 = new T.Vector3(); }
      const v = TMP2.copy(wp).sub(d.prev).divideScalar(Math.max(dt, 1e-3)); d.prev.copy(wp);
      const acc = v.clone().sub(d.v0).divideScalar(Math.max(dt, 1e-3)); d.v0.copy(v);
      d.parent.getWorldQuaternion(Q).invert(); v.applyQuaternion(Q); acc.applyQuaternion(Q); d.ph += dt * 1.7;
      d.links.forEach((l, i) => {
        const lag = Math.pow(0.75, i), cl = (x) => Math.max(-1.1, Math.min(1.1, x));
        const tx = cl(v.z * 0.1 + acc.z * 0.007 + d.back) * (1 + i * 0.15), tz = cl(-v.x * 0.1 - acc.x * 0.007) * (1 + i * 0.15) + Math.sin(d.ph + i * 0.8) * 0.05;
        d.vx[i] = d.vx[i] * Math.exp(-5 * dt) + (tx * (2 - lag) - d.ax[i]) * 40 * dt; d.ax[i] += d.vx[i] * dt;
        d.vz[i] = d.vz[i] * Math.exp(-5 * dt) + (tz - d.az[i]) * 40 * dt; d.az[i] += d.vz[i] * dt;
        l.rotation.x = d.ax[i]; l.rotation.z = d.az[i];
      });
    }
  });
  return { springify, unspring, kit: {
    springify: (c, o) => !!springify(c || gb.hero.hero, o), unspring: (c) => unspring(c),
    springTell: (c, k) => { if (c && c.springs) c.springs.tell = k === undefined ? 1 : k; },
    springState: (c) => { const S = c && c.springs; if (!S) return null; return { joints: S.joints.length, chains: S.dangles.length, sq: +S.sq.toFixed(3), tell: +S.tellNow.toFixed(3), flinch: +S.flinch.length().toFixed(3), lag: +(S.off || 0).toFixed(4), scaleY: c.rig ? +c.rig.scale.y.toFixed(3) : 1 }; }
  } };
});
