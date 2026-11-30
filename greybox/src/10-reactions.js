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

