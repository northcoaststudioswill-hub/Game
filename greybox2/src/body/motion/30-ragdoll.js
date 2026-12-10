  /* ---------------------------------------------------------------- RAGDOLL (from greybox v22 12-ragdoll)
     Point masses at the main joints, held together by distance constraints, falling under gravity and bouncing off
     the level. Each frame the skeleton's bones are aimed at the points, so the whole 77-joint rig flops with them. */
  const RD_NODES = ['pelvis', 'spine2', 'spine4', 'neck', 'head', 'headTop', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'wristL', 'wristR',
                    'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'footL', 'footR'];
  const RD_BONES = [['pelvis', 'spine2'], ['spine2', 'spine4'], ['spine4', 'neck'], ['neck', 'head'], ['head', 'headTop'],
                    ['spine4', 'shoulderL'], ['spine4', 'shoulderR'], ['shoulderL', 'elbowL'], ['elbowL', 'wristL'], ['shoulderR', 'elbowR'], ['elbowR', 'wristR'],
                    ['pelvis', 'hipL'], ['pelvis', 'hipR'], ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['ankleL', 'footL'], ['hipR', 'kneeR'], ['kneeR', 'ankleR'], ['ankleR', 'footR']];
  const RD_BRACES = [['shoulderL', 'shoulderR'], ['hipL', 'hipR'], ['shoulderL', 'hipL'], ['shoulderR', 'hipR'], ['shoulderL', 'hipR'], ['shoulderR', 'hipL'],
                     ['spine2', 'shoulderL'], ['spine2', 'shoulderR'], ['spine2', 'hipL'], ['spine2', 'hipR'], ['neck', 'shoulderL'], ['neck', 'shoulderR'],
                     ['headTop', 'spine4'], ['pelvis', 'spine4']];
  // Which bone points at which particle when the skeleton is posed from the ragdoll (parents first).
  const RD_AIM = [['spine1', 'spine2', 'spine2'], ['spine2', 'spine3', 'mid'], ['spine3', 'spine4', 'spine4'], ['spine4', 'neck', 'neck'],
                  ['neck', 'head', 'head'], ['head', 'headTop', 'headTop']];
  for (const S of ['L', 'R']) {
    RD_AIM.push(['clavicle' + S, 'scapula' + S, 'shoulder' + S], ['scapula' + S, 'shoulder' + S, 'shoulder' + S], ['shoulder' + S, 'elbow' + S, 'elbow' + S],
                ['elbow' + S, 'forearm' + S, 'wrist' + S], ['forearm' + S, 'wrist' + S, 'wrist' + S],
                ['pelvisSide' + S, 'hip' + S, 'hip' + S], ['hip' + S, 'knee' + S, 'knee' + S], ['knee' + S, 'ankle' + S, 'ankle' + S], ['ankle' + S, 'foot' + S, 'foot' + S]);
  }
  // Each character's ragdoll state (RD while it is bound), with the rest directions of its own bones.
  function newRagdoll(spec) {
    const rest = {};
    for (const d of spec.defs) rest[d.name] = new T.Vector3(d.p[0], d.p[1], d.p[2]).normalize();
    return { on: false, pts: {}, list: [], cons: [], t: 0, still: 0, from: null, restDir: rest };
  }
  const rdTmp = new T.Vector3(), rdTmp2 = new T.Vector3(), rdQ = new T.Quaternion(), rdM = new T.Matrix4();
  function startRagdoll(vx, vy, vz, spin) {
    if (RD.on) return;
    P.tailHang = null; rig.rotation.x = 0;
    if (P.carry) handsBusy();
    P.vault = null; P.climb = null; P.mantle = null; P.zip = null;
    gb.render.scene.updateMatrixWorld();
    const h = 1 / 120;
    RD.pts = {}; RD.list = [];
    for (const n of RD_NODES) {
      const p = new T.Vector3().setFromMatrixPosition(nodes[n].matrixWorld);
      const upper = ['head', 'headTop', 'neck', 'spine4', 'shoulderL', 'shoulderR'].includes(n);
      const l = Math.hypot(vx, vz) || 1;
      const ex = upper ? vx / l * spin : 0, ez = upper ? vz / l * spin : 0;   // spin: the top half goes over faster
      const q = { n, p, o: p.clone().sub(rdTmp.set(vx + ex, vy, vz + ez).multiplyScalar(h)), r: n === 'pelvis' || n.startsWith('spine') ? 0.12 : n.startsWith('head') ? 0.1 : 0.06 };
      RD.pts[n] = q; RD.list.push(q);
    }
    RD.cons = [...RD_BONES.map((c) => [c[0], c[1], 1]), ...RD_BRACES.map((c) => [c[0], c[1], 0.5])].map(([a, b, k]) => ({ a: RD.pts[a], b: RD.pts[b], k, L: RD.pts[a].p.distanceTo(RD.pts[b].p) }));
    RD.on = true; RD.t = 0; RD.still = 0; RD.from = null; RD.impact = Math.hypot(vx, vy, vz);
    P.act = { type: 'ragdoll', t: 0 };
    P.grounded = false;
  }
  function rdCollide(q) {
    const R = q.r, p = q.p, fall = (q.o.y - p.y) * 120;   // how fast it was coming down (m/s)
    let hitGround = false;
    const lim = R;
    if (p.x !== L.inRoomX(p.x, lim)) p.x = L.inRoomX(p.x, lim);
    if (p.z !== L.inRoomZ(p.z, lim)) p.z = L.inRoomZ(p.z, lim);
    if (!L.inWater(p.x, p.z) && !L.inPit(p.x, p.z) && p.y < R) { p.y = R; hitGround = true; }
    for (const s of solids) {
      if (p.x < s.x0 - R || p.x > s.x1 + R || p.z < s.z0 - R || p.z > s.z1 + R) continue;
      if (s.ramp) {
        const top = L.topAt(s, clamp(p.x, s.x0, s.x1), clamp(p.z, s.z0, s.z1));
        if (p.y < top + R && p.y > s.y0) { p.y = top + R; hitGround = true; }
        continue;
      }
      if (p.y < s.y0 - R || p.y > s.y1 + R) continue;
      // Push out through the nearest face.
      const pen = [[p.x - (s.x0 - R), 'x', s.x0 - R], [(s.x1 + R) - p.x, 'x', s.x1 + R], [(s.y1 + R) - p.y, 'y', s.y1 + R],
                   [p.y - (s.y0 - R), 'y', s.y0 - R], [p.z - (s.z0 - R), 'z', s.z0 - R], [(s.z1 + R) - p.z, 'z', s.z1 + R]];
      let best = pen[0];
      for (const e of pen) if (e[0] < best[0]) best = e;
      p[best[1]] = best[2];
      if (best[1] === 'y' && best[2] === s.y1 + R) hitGround = true;
    }
    if (hitGround) { q.o.x = lerp(q.o.x, p.x, 0.35); q.o.z = lerp(q.o.z, p.z, 0.35); }   // friction
    if (hitGround && fall > 2.5 && R > 0.05) { const now = performance.now(); if (!(q.sndT > now)) { q.sndT = now + 250; impactSound(p, fall, R > 0.09 ? 25 : 8, 'body'); } }   // the body meeting the floor
    if (L.inWater(p.x, p.z) && p.y < L.WATER_Y) { q.o.lerp(p, 0.08); p.y += 0.0006; }   // water: drag and lift
  }
  function updateRagdoll(dt) {
    const h = 1 / 120, steps = Math.min(8, Math.max(1, Math.round(dt / h)));
    RD.t += dt; if (P.act) P.act.t = RD.t;
    if (RD.t < 0.6 && RD.pts.wristL) {   // the arms go out to catch the fall: wrists pulled ahead and down, the way she is going
      const pel = RD.pts.pelvis, vx = pel.p.x - pel.o.x, vz = pel.p.z - pel.o.z, l = Math.hypot(vx, vz);
      if (l > 1e-4) for (const w of [RD.pts.wristL, RD.pts.wristR]) { w.p.x += vx / l * 0.0016; w.p.z += vz / l * 0.0016; w.p.y -= 0.0008; }
    }
    let fastest = 0;
    for (let k = 0; k < steps; k++) {
      for (const q of RD.list) {
        const vx = (q.p.x - q.o.x) * 0.996, vy = (q.p.y - q.o.y) * 0.996, vz = (q.p.z - q.o.z) * 0.996;
        q.o.copy(q.p);
        q.p.x += vx; q.p.y += vy - TUNE.gravity * h * h; q.p.z += vz;
      }
      for (let it = 0; it < 6; it++) {
        for (const c of RD.cons) {
          rdTmp.subVectors(c.b.p, c.a.p);
          const d = rdTmp.length() || 1e-6, diff = (d - c.L) / d * 0.5 * c.k;
          c.a.p.addScaledVector(rdTmp, diff); c.b.p.addScaledVector(rdTmp, -diff);
        }
        if (it % 2 === 1) for (const q of RD.list) rdCollide(q);
      }
    }
    for (const q of RD.list) fastest = Math.max(fastest, q.p.distanceTo(q.o) / h);
    const pel = RD.pts.pelvis.p;
    P.pos.set(pel.x, 0, pel.z);
    P.pos.y = groundBelow({ pos: rdTmp2.set(pel.x, pel.y, pel.z) }, 0.1, 0.5);
    P.visY = P.pos.y;
    P.vel.set((pel.x - RD.pts.pelvis.o.x) / h, 0, (pel.z - RD.pts.pelvis.o.z) / h);
    RD.still = fastest < 0.4 ? RD.still + dt : 0;
    if (L.inWater(pel.x, pel.z) && pel.y < L.WATER_Y + 0.15) {   // landed in water: just start swimming
      endRagdoll(true);
      P.swim = true; P.pos.y = L.WATER_Y - SWIM_FLOAT; P.visY = P.pos.y; P.act = null;
      return;
    }
    if (C.out) return;   // out cold (a crew member beaten): stays down
    if ((RD.still > 0.5 && RD.t > 1) || RD.t > 5 || (input.jump && RD.t > 0.8)) endRagdoll(false);
  }
  // Back on your feet: which way you landed decides how you get up.
  function endRagdoll(quiet) {
    const pts = RD.pts;
    const x = rdTmp.subVectors(pts.shoulderL.p, pts.shoulderR.p), y = rdTmp2.subVectors(pts.spine4.p, pts.pelvis.p);
    const fwd = new T.Vector3().crossVectors(x, y);
    const faceUp = fwd.y > 0, onSide = Math.abs(fwd.y) < 0.4 * fwd.length();   // lying on her side
    const ax = (pts.ankleL.p.x + pts.ankleR.p.x) / 2 - pts.pelvis.p.x, az = (pts.ankleL.p.z + pts.ankleR.p.z) / 2 - pts.pelvis.p.z;
    // Remember the limp pose so the get-up can blend out of it.
    const from = new Map();
    for (const [j] of RD_AIM) from.set(nodes[j], nodes[j].quaternion.clone());
    RD.from = { q: from, pelvisQ: nodes.pelvis.getWorldQuaternion(new T.Quaternion()), pelvisP: nodes.pelvis.getWorldPosition(new T.Vector3()) };
    RD.on = false;
    P.yaw = faceUp ? Math.atan2(ax, az) : Math.atan2(-ax, -az);   // on your back you get up facing your feet; face down, facing your head
    P.vel.set(0, 0, 0); P.grounded = true;
    // How she gets up depends on how she landed and how hard: a kip-up off her back after a fast fall, rolling up to
    // her knees, or the push-up / sit-up; a big hit leaves her dazed for a moment after.
    const r = Math.random(), hard = (RD.impact || 0) > 9;
    let variant = '';
    if (faceUp && (RD.impact || 0) > 6 && r < 0.45) variant = 'kip';
    else if (onSide || r < (faceUp ? 0.7 : 0.5)) variant = 'kneel';   // from her side she always rolls up to her knees
    const start = variant === 'kip' ? 1.0 : variant === 'kneel' ? 0.25 : faceUp ? 1.4 : 0.25;
    const dur = variant === 'kip' ? 2.15 : variant === 'kneel' ? 2.1 : faceUp ? 2.4 : 2.2;
    P.act = quiet ? null : { type: 'bonk', heavy: true, front: !faceUp, variant, dazed: hard, t: start, dur, blendT: 0 };
  }
  // Pose the skeleton from the particles.
  function poseRagdoll() {
    const N = nodes, pts = RD.pts;
    rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0);
    rig.updateMatrixWorld(true);
    const xa = rdTmp.subVectors(pts.hipL.p, pts.hipR.p).normalize();
    const ya = rdTmp2.subVectors(pts.spine2.p, pts.pelvis.p).normalize();
    const za = new T.Vector3().crossVectors(xa, ya).normalize();
    ya.crossVectors(za, xa).normalize();
    N.pelvis.quaternion.setFromRotationMatrix(rdM.makeBasis(xa, ya, za));
    N.pelvis.position.copy(pts.pelvis.p).multiplyScalar(1 / RIG_SCALE);
    N.pelvis.updateWorldMatrix(false, false);
    const target = new T.Vector3(), jw = new T.Vector3();
    for (const [jn, cn, tn] of RD_AIM) {
      const j = N[jn];
      j.quaternion.identity();
      j.updateWorldMatrix(false, false);
      if (tn === 'mid') target.addVectors(pts.spine2.p, pts.spine4.p).multiplyScalar(0.5); else target.copy(pts[tn].p);
      jw.setFromMatrixPosition(j.matrixWorld);
      rdQ.setFromRotationMatrix(j.parent.matrixWorld).invert();
      const dLocal = target.sub(jw).applyQuaternion(rdQ);
      if (dLocal.lengthSq() > 1e-8) j.quaternion.setFromUnitVectors(RD.restDir[cn], dLocal.normalize());
      j.updateWorldMatrix(false, false);
    }
    for (const [S, s] of SIDES) curlFingers(S, s, 0.35);   // limp hands
    anim.pelvisH = 1.0;
  }
  // For a moment after getting up starts, slide from the limp pose into the get-up pose.
  const blendQ = new T.Quaternion();
  function blendFromRagdoll(dt) {
    const a = P.act;
    if (!RD.from || a.blendT === undefined) return;
    a.blendT += dt;
    const w = 1 - smooth(clamp(a.blendT / 0.4, 0, 1));
    if (w <= 0) { RD.from = null; return; }
    for (const [j, q] of RD.from.q) { blendQ.copy(j.quaternion); j.quaternion.copy(q).slerp(blendQ, 1 - w); }
    rig.updateMatrixWorld(true);
    const rigQ = rig.getWorldQuaternion(new T.Quaternion()).invert();
    const fromLocalQ = rigQ.clone().multiply(RD.from.pelvisQ);
    N_pelvisBlend(fromLocalQ, rig.worldToLocal(RD.from.pelvisP.clone()), w);
  }
  function N_pelvisBlend(fromQ, fromP, w) {
    const pel = nodes.pelvis;
    blendQ.copy(pel.quaternion);
    pel.quaternion.copy(fromQ).slerp(blendQ, 1 - w);
    pel.position.lerp(fromP, w);
  }

