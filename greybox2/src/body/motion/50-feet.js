
  /* ---------------------------------------------------------------- FEET ON THE GROUND
     After the pose, each foot finds the ground under it. Standing across a step or at a lip, the hips drop so the
     lower foot reaches its ground and the other knee bends; a foot that would go into a step lifts onto it (while
     walking too, so feet never sink into stairs). The leg is bent with a two-joint reach that keeps the knee hinging
     forward, and the foot keeps the angle it had. */
  const fk = { a: new T.Vector3(), b: new T.Vector3(), c: new T.Vector3(), q: new T.Quaternion(), q2: new T.Quaternion(), ax: new T.Vector3(), probe: { pos: new T.Vector3() } };
  function groundAtFoot(x, z, top) {
    fk.probe.pos.set(x, top, z);
    return groundBelow(fk.probe, 0.03, 0);
  }
  // Bend the leg so the ankle gets to `target` (world): the knee bend comes from the hip-to-target distance (law of
  // cosines), then the hip turns to point the leg at it.
  function reachFoot(S, target) {
    const knee = nodes['knee' + S], hip = nodes['hip' + S], ankle = nodes['ankle' + S];
    hip.updateMatrixWorld(true);
    const hp = hip.getWorldPosition(new T.Vector3()), kp = knee.getWorldPosition(new T.Vector3()), ap = ankle.getWorldPosition(new T.Vector3());
    const L1 = hp.distanceTo(kp), L2 = kp.distanceTo(ap), D = clamp(hp.distanceTo(target), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-4);
    const bend = Math.acos(clamp((D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));   // 0 = straight
    knee.rotation.set(Math.max(0.02, bend), 0, 0);
    for (let it = 0; it < 2; it++) {   // point the leg (hip to ankle) at the target
      hip.updateMatrixWorld(true);
      const h = hip.getWorldPosition(fk.a), from = ankle.getWorldPosition(fk.b).sub(h).normalize(), to = fk.c.subVectors(target, h).normalize();
      if (from.dot(to) > 0.99999) break;
      const dq = fk.q2.setFromUnitVectors(from, to);
      const wq = hip.getWorldQuaternion(new T.Quaternion()), pq = hip.parent.getWorldQuaternion(new T.Quaternion()).invert();
      hip.quaternion.copy(pq.multiply(dq.multiply(wq)));
    }
    hip.updateMatrixWorld(true);
  }
  const footBusy = () => !P.grounded || P.swim || RD.on || C.attached || P.climb || P.mantle || P.hang || P.zip || P.pole || P.bar || P.vault || P.wallrun ||
    P.teeter || (P.act && ['roll', 'slide', 'flip', 'bonk', 'stumble', 'kick', 'wallcatch', 'netted'].includes(P.act.type));
  function plantOnGround(dt) {
    const N = nodes;
    anim.ikDrop = anim.ikDrop || 0;
    if (footBusy() || !N.ankleL) { anim.ikDrop = damp(anim.ikDrop, 0, 12, dt); if (anim.ikDrop > 0.002) { N.pelvis.position.y -= anim.ikDrop / RIG_SCALE; } return; }
    rig.updateMatrixWorld(true);
    const stand = clamp(1 - (anim.gait || 0) * 1.5, 0, 1), feet = {};
    for (const [S] of SIDES) {
      const ank = N['ankle' + S].getWorldPosition(new T.Vector3());
      let sole = Infinity, g = -Infinity;
      for (const n of ['heel' + S, 'foot' + S, 'toe1Tip' + S]) if (N[n]) {   // the highest ground under heel, ball or toes
        const q = N[n].getWorldPosition(fk.a);
        sole = Math.min(sole, q.y); g = Math.max(g, groundAtFoot(q.x, q.z, P.visY + 0.5));
      }
      feet[S] = { ank, rest: ank.y - sole + SOLE, g: clamp(g, P.visY - 0.5, P.visY + 0.5) };
    }
    // The hips drop for the lower foot while standing.
    const low = Math.min(feet.L.g, feet.R.g) - P.visY;
    anim.ikDrop = damp(anim.ikDrop, clamp(-low, 0, 0.45) * stand, 14, dt);
    if (anim.ikDrop > 0.002) {
      N.pelvis.position.y -= anim.ikDrop / RIG_SCALE;
      rig.updateMatrixWorld(true);
      for (const [S] of SIDES) N['ankle' + S].getWorldPosition(feet[S].ank);
    }
    for (const [S] of SIDES) {
      const f = feet[S], want = f.g + f.rest - SOLE;   // the ankle's height with that foot flat on its own ground
      let ty = f.ank.y;
      if (f.ank.y < want - 0.005) ty = want;                      // never into the ground
      else if (stand > 0) ty = lerp(f.ank.y, Math.max(want, f.ank.y - 0.45), stand);   // standing: down onto it
      if (Math.abs(ty - f.ank.y) < 0.004) continue;
      const footQ = N['ankle' + S].getWorldQuaternion(new T.Quaternion());
      reachFoot(S, new T.Vector3(f.ank.x, ty, f.ank.z));
      const pq = N['ankle' + S].parent.getWorldQuaternion(new T.Quaternion()).invert();   // the foot keeps its angle
      N['ankle' + S].quaternion.copy(pq.multiply(footQ));
    }
  }

  /* ---------------------------------------------------------------- HANDS FIRST
     A medium drop while moving slowly: she lands crouched, palms on the ground ahead, and pushes back up. */
  POSE_ACTS.handplant = (c, dt, t) => {
    const N = nodes, a = P.act, k = a.t / a.dur, down = k < 0.25 ? smooth(k / 0.25) : 1 - smooth(clamp((k - 0.45) / 0.55, 0, 1));
    for (const j of jointList) j.rotation.set(0, 0, 0);
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.set(0, P.yaw, 0);
    N.pelvis.position.y = lerp(1.0, 0.5, down);
    N.pelvis.rotation.x = 0.9 * down;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 * down;
    N.neck.rotation.x = -0.6 * down; N.head.rotation.x = -0.3 * down;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-1.9 * down, 0, s * 0.18 * down); N['knee' + S].rotation.x = 2.1 * down; N['ankle' + S].rotation.x = -0.35 * down;
    }
    rig.updateMatrixWorld(true);
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
    for (const [S, s] of SIDES) {
      reachHand(S, new T.Vector3(P.pos.x + fx * 0.45 * C.K + rx * s * 0.2, P.visY + lerp(0.9, 0.05, down) * C.K, P.pos.z + fz * 0.45 * C.K + rz * s * 0.2), down);
      N['wrist' + S].rotation.x = -1.2 * down;
      curlFingers(S, s, 0.05);
    }
  };
