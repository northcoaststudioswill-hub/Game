/* ROPES: hanging ropes with real physics (a chain of points that sways and settles). Jump at one to catch it, and the
   rope becomes a pendulum with her as the weight: push the stick to pump the swing in any direction, hold sprint and
   push up or down to climb, hold crouch to slide down, jump to let go and fly off with the swing's speed. The part of
   the rope below her hands hangs free and trails behind. Any character can swing.

   Things: { type: 'rope', at: [x, y, z], length }   at = where it hangs from */
GB.module('ropes', { needs: ['level', 'motion', 'character', 'sound', 'render', 'rig', 'camera'] }, (gb) => {
  const L = gb.level, M = gb.motion, { scene } = gb.render, { SIDES } = gb.rig;
  const ROPES = [];
  const N = 18, G = 18;
  const ropeMat = new T.MeshStandardMaterial({ color: 0xa8875a, roughness: 0.9 });
  const segGeo = new T.CylinderGeometry(0.028, 0.028, 1, 6);
  segGeo.userData.shared = true;
  const up = new T.Vector3(0, 1, 0), tmp = new T.Vector3(), tmp2 = new T.Vector3();

  function rope(x, y, z, length) {
    const len = length || 6, seg = len / (N - 1);
    const R = { A: new T.Vector3(x, y, z), len, seg, pts: [], old: [], meshes: [], holder: null, grabIdx: 0 };
    for (let i = 0; i < N; i++) { R.pts.push(new T.Vector3(x, y - i * seg, z)); R.old.push(R.pts[i].clone()); }
    for (let i = 0; i < N - 1; i++) { const m = new T.Mesh(segGeo, ropeMat); m.castShadow = true; scene.add(m); R.meshes.push(m); }
    R.hook = new T.Mesh(new T.BoxGeometry(0.5, 0.12, 0.12), L.mat(L.colors.DARK)); R.hook.position.set(x, y + 0.06, z); scene.add(R.hook);
    ROPES.push(R);
    return R;
  }
  // The rope settles under gravity; where she holds it, it is pinned taut from the top to her hands.
  function stepRope(R, dt) {
    const pts = R.pts, old = R.old, h = R.holder;
    for (let i = 1; i < N; i++) {
      const p = pts[i], o = old[i];
      const vx = (p.x - o.x) * 0.985, vy = (p.y - o.y) * 0.985, vz = (p.z - o.z) * 0.985;
      o.copy(p);
      p.x += vx; p.y += vy - G * dt * dt; p.z += vz;
    }
    pts[0].copy(R.A);
    if (h) {   // taut from the top to her hands
      const H = h.hand, k = R.grabIdx;
      for (let i = 1; i <= k; i++) { pts[i].lerpVectors(R.A, H, i / k); old[i].copy(pts[i]); }
    }
    for (let it = 0; it < 8; it++) {
      for (let i = 0; i < N - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        tmp.subVectors(b, a);
        const d = tmp.length() || 1e-6, diff = (d - R.seg) / d;
        const pinA = i === 0 || (h && i <= R.grabIdx), pinB = h && i + 1 <= R.grabIdx;
        if (pinA && pinB) continue;
        if (pinA) b.addScaledVector(tmp, -diff); else if (pinB) a.addScaledVector(tmp, diff);
        else { a.addScaledVector(tmp, diff * 0.5); b.addScaledVector(tmp, -diff * 0.5); }
      }
      for (let i = 1; i < N; i++) if (pts[i].y < 0.03 && !L.inWater(pts[i].x, pts[i].z)) pts[i].y = 0.03;   // lies on the floor
    }
    for (let i = 0; i < N - 1; i++) {   // the drawn segments follow the points
      const m = R.meshes[i], a = pts[i], b = pts[i + 1];
      tmp.subVectors(b, a); const d = tmp.length();
      m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.set(1, Math.max(d, 1e-3), 1);
      if (d > 1e-5) m.quaternion.setFromUnitVectors(up, tmp.divideScalar(d));
    }
  }
  // The nearest point on a rope to p: { R, i (segment), d, at }.
  function nearest(p) {
    let best = null;
    for (const R of ROPES) {
      if (R.holder) continue;
      for (let i = 0; i < N - 1; i++) {
        const a = R.pts[i], b = R.pts[i + 1];
        tmp.subVectors(b, a); const l2 = tmp.lengthSq() || 1e-6;
        const k = clamp(tmp2.subVectors(p, a).dot(tmp) / l2, 0, 1);
        const q = a.clone().addScaledVector(tmp, k), d = q.distanceTo(p);
        if (!best || d < best.d) best = { R, i: i + k, d, at: q };
      }
    }
    return best;
  }

  // Swinging: an attachment. The hands are a pendulum weight on a rope of length r from the top.
  const SWING = {
    name: 'rope',
    try(c) {
      const P = c.state;
      if (P.grounded || P.swim || c.rd.on || (c.ropeCool || 0) > 0 || !ROPES.length) return false;
      const hand = new T.Vector3(P.pos.x, P.pos.y + 1.96 * c.K, P.pos.z), n = nearest(hand);
      if (!n || n.d > 0.55 || n.i < 1.5) return false;
      const R = n.R, k = Math.max(2, Math.round(n.i));
      R.grabIdx = k;
      c.rope = { R, r: k * R.seg, hand: n.at.clone(), vel: P.vel.clone(), t: 0, climb: 0 };
      R.holder = c.rope; R.holderChar = c;
      P.act = null; P.vel.set(0, 0, 0);
      gb.sound.sfx('grab', 1, P.pos);
      return true;
    },
    update(c, dt) {
      const P = c.state, o = c.rope, R = o.R, I = c.intent;
      o.t += dt;
      const w = gb.character.wish(c);
      // Climb (sprint + stick up / down) or slide down (crouch).
      let climb = 0;
      if (I.down) climb = -2.6; else if (I.sprint) climb = w.mag > 0.2 ? clamp(I.world ? 0 : I.my, -1, 1) * 1.3 : 0;
      o.climb = climb;
      o.r = clamp(o.r - climb * dt, R.seg * 2, R.len - 0.3);
      R.grabIdx = Math.max(2, Math.min(N - 2, Math.round(o.r / R.seg)));
      // Pendulum: gravity, a little drag, and pumping: the stick adds speed in the direction the swing is already
      // going (as on a real rope), or starts a swing from still.
      const hs = Math.hypot(o.vel.x, o.vel.z), along = hs > 0.6 ? (w.wx * o.vel.x + w.wz * o.vel.z) / hs : w.mag;
      const pump = I.sprint || along <= 0 ? 0 : 7 * along;
      o.vel.y -= G * dt;
      if (pump) { const k = hs > 0.6 ? pump / hs : pump / Math.max(w.mag, 1e-3); o.vel.x += (hs > 0.6 ? o.vel.x : w.wx) * k * dt; o.vel.z += (hs > 0.6 ? o.vel.z : w.wz) * k * dt; }
      o.vel.multiplyScalar(Math.exp(-0.12 * dt));
      o.hand.addScaledVector(o.vel, dt);
      tmp.subVectors(o.hand, R.A); const d = tmp.length() || 1e-6;
      tmp.divideScalar(d);
      o.hand.copy(R.A).addScaledVector(tmp, o.r);           // stay on the sphere of the rope's length
      o.vel.addScaledVector(tmp, -o.vel.dot(tmp));          // no speed along the rope
      // Her body hangs below her hands, along the rope.
      const dir = tmp.clone().negate();                      // from the hands up to the top, reversed: down the rope
      const feet = o.hand.clone().addScaledVector(dir, 1.96 * c.K);
      P.pos.copy(feet); P.visY = feet.y; P.vel.copy(o.vel); P.grounded = false; P.airJumps = 1;
      if (w.mag > 0.3 && !I.sprint) {   // she turns to face where she pumps
        const d = Math.atan2(Math.sin(Math.atan2(w.wx, w.wz) - P.yaw), Math.cos(Math.atan2(w.wx, w.wz) - P.yaw));
        P.yaw += d * (1 - Math.exp(-3 * dt));
      }
      // Let go: jump (with the swing's speed), or her feet touch the ground.
      const g = M.groundBelow(P, 0.2, 0.3);
      if ((I.jump && o.t > 0.15) || feet.y <= g + 0.02) {
        letGo(c, I.jump);
        if (feet.y <= g + 0.02) { P.pos.y = g; P.grounded = true; }
        return false;
      }
      if (Math.floor(o.t * 2) !== Math.floor((o.t - dt) * 2) && o.vel.length() > 5) gb.sound.sfx('whoosh', 0.3, P.pos);
      return true;
    },
    pose(c, dt, t) {
      const o = c.rope, P = c.state, Nd = c.nodes, rig = c.rig;
      for (const j of c.jointList) j.rotation.set(0, 0, 0);
      tmp.subVectors(o.R.A, o.hand).normalize();            // up the rope
      const tilt = new T.Quaternion().setFromUnitVectors(up, tmp), face = new T.Quaternion().setFromAxisAngle(up, P.yaw);
      rig.position.set(P.pos.x, P.visY, P.pos.z);
      rig.quaternion.copy(tilt).multiply(face);
      Nd.pelvis.position.set(0, 1.0, 0);
      const kick = clamp(o.vel.dot(tmp2.set(Math.sin(P.yaw), 0, Math.cos(P.yaw))) / 6, -1, 1);   // legs swing with the arc
      const shin = o.climb ? 0.5 + 0.4 * Math.sin(t * 9) : 0.35;
      for (const [S, s] of SIDES) {
        Nd['hip' + S].rotation.set(-0.25 - 0.35 * kick + (o.climb ? 0.3 * s * Math.sin(t * 9) : 0), 0, s * 0.03);
        Nd['knee' + S].rotation.x = shin + 0.3 * Math.max(0, kick);
        Nd['ankle' + S].rotation.x = 0.2;
        Nd['shoulder' + S].rotation.set(-2.9, 0, s * 0.12);
        Nd['elbow' + S].rotation.x = -0.25;
      }
      Nd.neck.rotation.x = -0.2; Nd.head.rotation.x = -0.15;
      rig.updateMatrixWorld(true);
      const climbOff = o.climb ? 0.08 * Math.sin(t * 9) : 0;
      M.reachHand(c, 'R', o.hand.clone().addScaledVector(tmp, 0.02 + climbOff), 1);
      M.reachHand(c, 'L', o.hand.clone().addScaledVector(tmp, 0.16 - climbOff), 1);
      for (const [S, s] of SIDES) M.curlFingers(c, S, s, 1.3);
      return true;
    }
  };
  function letGo(c, jumped) {
    const o = c.rope, P = c.state, R = o.R;
    R.holder = null; R.holderChar = null;
    // the rope keeps its swing: its points get her speed
    for (let i = 1; i < N; i++) R.old[i].copy(R.pts[i]).addScaledVector(o.vel, -1 / 60);
    M.release(c); c.rope = null; c.ropeCool = 0.4;
    c.rig.rotation.set(0, P.yaw, 0);
    P.vel.copy(o.vel);
    if (jumped) { P.vel.y = Math.max(P.vel.y, 0) + 4.5; P.vel.x *= 1.15; P.vel.z *= 1.15; P.flingT = 1; gb.sound.sfx('jump', 1, P.pos); }
    P.airJumps = 1;
  }
  M.attach(SWING);
  gb.phase('physics', (dt) => {
    for (const c of gb.character.ALL) if (c.ropeCool > 0) c.ropeCool -= dt;
    for (const R of ROPES) stepRope(R, dt);
  });
  M.hook('reset', (c) => { if (c.rope) { c.rope.R.holder = null; c.rope = null; c.rig.rotation.set(0, 0, 0); } });
  gb.thing('rope', { label: 'Rope', place: (s) => { const [x, y, z] = s.at || [0, 6, 0]; return rope(x, y, z, s.length); },
    remove: (R) => { ROPES.splice(ROPES.indexOf(R), 1); for (const m of R.meshes) m.removeFromParent(); gb.render.dispose(R.hook); if (R.holderChar) letGo(R.holderChar, false); } });
  return { ROPES, rope, kit: { rope: (x, y, z, length) => rope(x, y, z, length) } };
});
