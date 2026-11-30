/* PHYSICS: bodies bump into each other by weight (from greybox v22): characters shove each other aside, someone much
   heavier knocks you down, and other kits register their bodies (the mount, the dog, creatures) to join in. A seesaw
   tips by the weight on each end and flings whoever is on the high end; a wrecking ball swings forever.

   Things: { type: 'seesaw', at: [x, y, z], length, width }        y = the pivot's height
           { type: 'wreckingball', at: [x, y, z], length, swing }  x, y, z = where the chain hangs from; it swings along x */
GB.module('physics', { needs: ['level', 'motion', 'character', 'sound', 'render', 'camera'], uses: ['props'] }, (gb) => {
  const LV = gb.level, M = gb.motion, { scene } = gb.render, { sfx } = gb.sound;
  const BODIES = [];   // providers of other bodies: () => [{ b, R, h, m, cr }]
  function bodies() {
    const list = [];
    for (const c of gb.character.ALL) {
      const P = c.state;
      if (c.off || !P || c.riding || c.rd.on || P.zip || P.climb || P.mantle || c.posedBy || c.attached) continue;
      list.push({ b: P, R: M.tuneFor(c).radius, h: M.bodyH(c), m: c.weight, c });
    }
    for (const f of BODIES) for (const q of f() || []) list.push(q);
    return list;
  }
  const PROPS = () => gb.props ? gb.props.PROPS : [];
  function collideBodies(dt) {
    for (const c of gb.character.ALL) if (c.state) c.state.bumpT = Math.max(0, (c.state.bumpT || 0) - dt);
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
      if (-vn > 2.5) sfx('thunk', clamp(-vn / 10, 0.2, 0.9), a.pos);
    }
  }
  function bumped(Q, O, sp, nx, nz) {   // nx, nz: the way Q is shoved
    const heavier = O.m / Q.m;   // weights in hero units: an adult is 1
    if (Q.c && Q.b.bumpT <= 0 && heavier >= 2 && sp > 3.5) { Q.b.bumpT = 1.2; M.knock(Q.c, nx, nz, sp > 6.5 && heavier >= 3); }   // something much heavier
    else if (Q.c && sp > 1.5 && heavier < 2 && heavier > 0.25) M.stumble(Q.c, 'shove', nx, nz, 1.2 * Math.min(1.5, heavier));   // someone barging past
    else if (Q.cr && sp > 4 && O.m > Q.m * 2) { Q.b.vel.y = Math.max(Q.b.vel.y, 2 + sp * 0.25); Q.b.grounded = false; }   // little ones get bowled into the air
  }


  // ---- the seesaw: a plank on a pivot; its solid is a tilted ramp (topAt)
  const SEESAWS = [];
  function seesaw(px, py, pz, half, w) {
    const S = { px, py, pz, half: half || 3.2, th: 0.22, w: w || 1.6, ang: -0.28, angV: 0, max: 0.28, I: 30, on: new Map(), vy: new Map() };
    S.base = LV.box(S.px, 0, S.pz, 0.45, S.py - S.th / 2 - 0.01, 1.1, LV.colors.DARK);
    S.mesh = LV.addMesh(new T.BoxGeometry(S.half * 2, S.th, S.w), LV.colors.WARM);
    S.mesh.position.set(S.px, S.py, S.pz);
    S.solid = { x0: 0, x1: 0, z0: S.pz - S.w / 2, z1: S.pz + S.w / 2, y0: 0, y1: 0, ramp: { axis: 'x', sign: 1 }, climb: false, surface: 'wood',
      topAt: (x) => S.py + S.th / 2 / Math.cos(S.ang) + (clamp(x, S.solid.x0, S.solid.x1) - S.px) * Math.tan(S.ang) };
    LV.solids.push(S.solid);
    SEESAWS.push(S); syncSeesaw(S);
    return S;
  }
  function syncSeesaw(S) {
    const c = Math.cos(S.ang), sn = Math.abs(Math.sin(S.ang));
    S.solid.x0 = S.px - S.half * c; S.solid.x1 = S.px + S.half * c;
    S.solid.y0 = S.py - S.th / 2 - S.half * sn; S.solid.y1 = S.py + S.th / 2 / c + S.half * sn;
    S.mesh.rotation.z = S.ang;
  }
  function seesawRiders(S) {
    const L = bodies().filter((q) => q.b.grounded).map((q) => ({ b: q.b, m: q.m, c: q.c }));
    for (const p of PROPS()) if (!p.carried && p.grounded) L.push({ b: p, m: p.k.mass });
    const s = S.solid;
    return L.filter((q) => q.b.pos.x > s.x0 && q.b.pos.x < s.x1 && q.b.pos.z > s.z0 && q.b.pos.z < s.z1 && Math.abs(q.b.pos.y - LV.topAt(s, q.b.pos.x, q.b.pos.z)) < 0.15);
  }
  function updateSeesaw(S, dt) {
    const riders = seesawRiders(S);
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
            if (q.c) { q.b.coyote = 0; q.b.jumpKind = 'high'; }
          }
          sfx('thunk', clamp(w / 3, 0.3, 1), S.mesh.position); sfx('boing', 1, S.mesh.position);
        } else if (w > 0.15) sfx('thunk', 0.4);
        S.angV *= -0.15;
      }
    } else if (Math.abs(S.angV) > 0.4 && Math.random() < dt * 3) sfx('creak', 0.4, S.mesh.position);
    syncSeesaw(S);
    for (const q of riders) if (q.b.grounded) q.b.pos.y = LV.topAt(S.solid, q.b.pos.x, q.b.pos.z);   // riders move with the plank
    S.on = now;
    S.vy = new Map(bodies().map((q) => [q.b, q.b.vel.y]).concat(PROPS().map((p) => [p, p.vel.y])));
  }

  // The wrecking ball: a pendulum that never stops. It ragdolls the skeleton and sends everything else flying.
  const WRECKS = [];
  function wreckingBall(ax, ay, az, len, swing) {
    const W = { ax, ay, az, L: len || 8.4, r: 0.8, th: swing || 0.95, amp: swing || 0.95, w: 0, pos: new T.Vector3(), vel: new T.Vector3(), cool: new Map() };
    W.pieces = [];
    for (const x of [-8.3, 8.3]) W.pieces.push(LV.box(W.ax + x, 0, W.az, 0.5, W.ay, 0.5, LV.colors.DARK));   // posts
    W.pieces.push(LV.box(W.ax, W.ay, W.az, 17.1, 0.45, 0.5, LV.colors.DARK));   // the beam
    W.ball = new T.Mesh(new T.SphereGeometry(W.r, 28, 18), new T.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.3, metalness: 0.6 }));
    W.ball.castShadow = true; scene.add(W.ball);
    W.chain = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1, 6), new T.MeshStandardMaterial({ color: 0x55606b, roughness: 0.4, metalness: 0.5 }));
    W.chain.castShadow = true; scene.add(W.chain);
    WRECKS.push(W);
    return W;
  }
  function updateWreck(W, dt) {
    const g = 9.8;
    for (let i = 0; i < 4; i++) { W.w += -(g / W.L) * Math.sin(W.th) * dt / 4; W.th += W.w * dt / 4; }
    // Keep it swinging at the same height forever (a little motor at the top).
    const E = 0.5 * W.L * W.L * W.w * W.w + g * W.L * (1 - Math.cos(W.th)), E0 = g * W.L * (1 - Math.cos(W.amp));
    if (Math.abs(W.w) > 0.2) W.w *= 1 + clamp((E0 - E) / E0, -0.05, 0.05) * 0.5;
    W.pos.set(W.ax + Math.sin(W.th) * W.L, W.ay - Math.cos(W.th) * W.L, W.az);
    W.vel.set(Math.cos(W.th) * W.L * W.w, Math.sin(W.th) * W.L * W.w, 0);
    W.ball.position.copy(W.pos);
    W.chain.position.set((W.ax + W.pos.x) / 2, (W.ay + W.pos.y) / 2, W.az);
    W.chain.scale.y = W.L - W.r * 0.8; W.chain.rotation.z = W.th;
    if (Math.abs(W.th) < 0.05 && Math.random() < 0.5) sfx('whoosh', 0.3, W.pos);
    for (const [k, t] of W.cool) { if (t - dt <= 0) W.cool.delete(k); else W.cool.set(k, t - dt); }
    const L = bodies();
    for (const p of PROPS()) if (!p.carried) L.push({ b: p, R: p.r || Math.max(p.hx, p.hz), h: (p.hy || p.r) * 2, m: p.k.mass, prop: true });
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
      sfx('clang', clamp(sp / 8, 0.3, 1), W.pos);
      if (q.c) { M.hitRagdoll(q.c, vx, vy, vz, 5); gb.character.say(q.c, 'Whoa!'); if (q.c.player === 0) gb.camera.shake(0.5); continue; }
      b.vel.set(vx, vy, vz);
      if ('grounded' in b) b.grounded = false;
      if (q.cr && q.cr.state === 'fly') q.cr.state = 'land';
    }
  }

  // A wrecking ball is something to flinch from.
  M.hook('threat', (c, px, py, pz, closing) => {
    for (const W of WRECKS) if (Math.abs(W.pos.y - (py + 1)) < 2.5) { const t = closing(W.pos.x, W.pos.z, W.vel.x, W.vel.z, 0.6); if (t && Math.hypot(W.pos.x - px, W.pos.z - pz) < 5) return t; }
    return null;
  });
  gb.phase('react', (dt) => { collideBodies(dt); for (const S of SEESAWS) updateSeesaw(S, dt); for (const W of WRECKS) updateWreck(W, dt); });
  if (gb.props) gb.props.hitter(() => WRECKS.map((W) => ({ pos: W.pos, vel: W.vel, r: W.r, h: W.r * 2 })));
  gb.thing('seesaw', { label: 'Seesaw', place: (s) => { const [x, y, z] = s.at || [0, 1, 0]; return seesaw(x, y || 1, z, (s.length || 6.4) / 2, s.width); },
    remove: (S) => { SEESAWS.splice(SEESAWS.indexOf(S), 1); LV.removePiece(S.base); LV.removePiece({ solid: S.solid, mesh: S.mesh }); } });
  gb.thing('wreckingball', { label: 'Wrecking ball', place: (s) => { const [x, y, z] = s.at || [0, 9.6, 0]; return wreckingBall(x, y, z, s.length, s.swing); },
    remove: (W) => { WRECKS.splice(WRECKS.indexOf(W), 1); for (const p of W.pieces) LV.removePiece(p); gb.render.dispose(W.ball); gb.render.dispose(W.chain); } });
  return { bodies, BODIES, body: (fn) => BODIES.push(fn), SEESAWS, WRECKS, seesaw, wreckingBall,
    kit: { seesaw: (x, y, z, length, width) => seesaw(x, y, z, (length || 6.4) / 2, width), wreckingBall: (x, y, z, length, swing) => wreckingBall(x, y, z, length, swing) } };
});
