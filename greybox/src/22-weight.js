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

