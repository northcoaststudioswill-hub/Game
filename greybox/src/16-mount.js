  /* ---------------------------------------------------------------- MOUNT
     The giant flying ocelot from creatures.js. Walk up to it and press ride.
     On land: walk, gallop, jump. Jump again in the air to take off.
     In the air: steer, hold jump to climb, hold crouch to dive, land by touching down.
     In the lake: it swims at the surface; hold crouch to dive under, jump at the surface to leap out. */
  const OC = window.CREATURES.find((c) => c.id === 'ocelot');
  const MT = { walk: 6, gallop: 14, jumpV: 10, leapV: 11, gravity: 22, radius: 1.1, height: 2.6, step: 0.6,
               fly: 13, flyBoost: 24, climb: 8, dive: 12, swim: 5, swimFast: 8.5, floatDepth: 1.75,
               ceiling: 45, rideDist: 3.2 };
  const MOUNT_SPAWN = { x: 8, z: 22, yaw: -2.4 };
  const M = { pos: new T.Vector3(), vel: new T.Vector3(), yaw: 0, state: 'land', grounded: true,
              pitch: 0, roll: 0, turn: 0, visY: 0,
              act: null, idleT: 0, follow: false, wet: false, spin: 0, dashCool: 0, stuckT: 0 };
  // act: an emote or idle behaviour { name, t, dur, auto }. follow: coming to you after a call. spin: barrel roll progress.
  const MEMOTES = ['roar', 'rear', 'sit', 'lie', 'stretch', 'shake', 'mine'];
  const MLABEL = { roar: 'Roar', rear: 'Rear up', sit: 'Sit', lie: 'Lie down', stretch: 'Stretch', shake: 'Shake', mine: 'My pose', groom: 'Groom' };
  const MDUR = { roar: 1.8, rear: 2.2, stretch: 2.4, shake: 1.4 };   // sit and lie hold until it moves
  const PIVOT = 1.9;   // height of the point the body pitches and rolls around
  const mountRoot = new T.Group();
  mountRoot.rotation.order = 'YXZ';
  const mountBody = new T.Group();
  mountRoot.add(mountBody);
  scene.add(mountRoot);
  const MN = {};
  const mountJoints = [];
  const MOUNT_JOINTS = OC.defs.filter((d) => !d.end).length;
  let saddle, membrane;
  const membraneTris = [];
  (function buildMount() {
    const boneMat = new T.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.6 });
    const jm = {
      '0': new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 }),
      '1': new T.MeshStandardMaterial({ color: 0x3d95ff, roughness: 0.45 }),
      '-1': new T.MeshStandardMaterial({ color: 0xff5a52, roughness: 0.45 })
    };
    const ball = new T.SphereGeometry(1, 12, 8), bone = new T.CylinderGeometry(0.55, 1, 1, 6), up = new T.Vector3(0, 1, 0);
    const byName = {};
    for (const d of OC.defs) {
      byName[d.name] = d;
      const g = new T.Group();
      g.name = d.name;
      g.position.fromArray(d.p);
      (d.parent ? MN[d.parent] : mountBody).add(g);
      MN[d.name] = g;
      if (!d.end) {
        const m = new T.Mesh(ball, jm[d.side]);
        m.scale.setScalar(d.r); m.castShadow = true;
        g.add(m); mountJoints.push(g);
      }
      if (d.parent) {
        const v = new T.Vector3().fromArray(d.p), len = v.length(), pr = byName[d.parent].r * 0.72;
        const b = new T.Mesh(bone, boneMat);
        b.scale.set(pr, len, pr);
        b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(up, v.normalize());
        b.castShadow = true;
        MN[d.parent].add(b);
      }
    }
    const k = OC.scale;
    const skull = new T.Mesh(new T.BoxGeometry(OC.skull[0] * k, OC.skull[1] * k, OC.skull[2] * k), boneMat);
    skull.position.set(0, 0.012 * k, 0.005 * k); skull.castShadow = true;
    const snout = new T.Mesh(new T.BoxGeometry(OC.snout[0] * k, OC.snout[1] * k, OC.snout[2] * k), boneMat);
    snout.position.set(0, -0.012 * k, (OC.skull[2] / 2 + OC.snout[2] / 2) * k);
    MN.head.add(skull, snout);

    saddle = new T.Group();
    saddle.position.set(0, 0.12, 0);
    MN.spine2.add(saddle);

    // Wing membrane: triangles between the wing bones, rebuilt from the joints every frame.
    for (const S of ['L', 'R']) {
      const fan = ['wingF1Tip', 'wingF1c', 'wingF2Tip', 'wingF2c', 'wingF3Tip', 'wingF3c'].map((n) => n + S);
      const W = 'wingWrist' + S, E = 'wingElbow' + S, SH = 'wingShoulder' + S, BK = 'spine1';
      for (let i = 0; i < fan.length - 1; i++) membraneTris.push([W, fan[i], fan[i + 1]]);
      membraneTris.push([W, fan[fan.length - 2], E], [E, fan[fan.length - 2], BK], [SH, E, BK]);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(membraneTris.length * 9), 3));
    membrane = new T.Mesh(geo, new T.MeshStandardMaterial({
      color: 0xd9c9a8, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false, roughness: 0.8 }));
    membrane.frustumCulled = false;
    scene.add(membrane);
  })();

  function resetMount() {
    M.pos.set(MOUNT_SPAWN.x, 0, MOUNT_SPAWN.z); M.vel.set(0, 0, 0); M.yaw = MOUNT_SPAWN.yaw;
    M.state = 'land'; M.grounded = true; M.pitch = M.roll = M.turn = 0; M.visY = 0;
    M.act = null; M.follow = false; M.spin = 0; M.idleT = 0; M.wet = false;
  }
  resetMount();
  if (!MOD.mount) { mountRoot.visible = false; membrane.visible = false; M.pos.set(0, PARKED, 0); }

  function nearMount() {
    const cx = M.pos.x - Math.sin(M.yaw) * 0.6, cz = M.pos.z - Math.cos(M.yaw) * 0.6;   // middle of the body
    return Math.hypot(P.pos.x - cx, P.pos.z - cz) < MT.rideDist && Math.abs(P.pos.y - M.pos.y) < 3;
  }
  function mountUp() {
    riding = true;
    P.swim = P.crouch = P.wantCrouch = false;
    P.act = P.zip = null;
    saddle.add(rig);
    cam.dist = Math.max(cam.dist, 10);
    sfx('grab');
    // The Shiba comes too if it is close by and on dry land.
    if (!DOG.aboard && DOG.state === 'land' && Math.hypot(DOG.pos.x - P.pos.x, DOG.pos.z - P.pos.z) < 8) {
      dogBoard(); toast('The Shiba hops on behind you');
    }
  }
  function getOff() {
    riding = false;
    scene.add(rig);
    const lx = Math.cos(M.yaw), lz = -Math.sin(M.yaw);   // the mount's left side
    P.pos.set(M.pos.x + lx * 2, M.pos.y + (M.state === 'swim' ? 0.4 : 0), M.pos.z + lz * 2);
    P.vel.copy(M.vel).multiplyScalar(0.5);
    P.yaw = M.yaw; P.grounded = false; P.visY = P.pos.y;
    collideWalls(P, TUNE.radius, TUNE.standH, TUNE.step);
    cam.dist = TUNE.camDist;
    if (DOG.aboard) dogDisembark();
  }

  function updateMount(dt) {
    // Only the rider's input steers it. Left alone in the air it glides down and lands; in the water it floats.
    let wx = 0, wz = 0, mag = 0, aiVy = null, aiBoost = false;
    if (riding) {
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
      wx = fx * input.my + rx * input.mx; wz = fz * input.my + rz * input.mx;
      mag = Math.min(1, Math.hypot(wx, wz));
    } else if (M.follow) {
      // Called: walk or gallop to you, or fly if you are far, high up, across water, or it is stuck.
      const tx = P.pos.x - M.pos.x, tz = P.pos.z - M.pos.z, dist = Math.hypot(tx, tz), dy = P.pos.y - M.pos.y;
      if (dist < 3.4 && Math.abs(dy) < 2.2) M.follow = false;
      else {
        wx = tx / dist; wz = tz / dist; mag = M.state === 'fly' ? clamp(dist / 12, 0.2, 1) : 1; aiBoost = dist > 10;
        const hsNow = M.lastMoved === undefined ? 6 : M.lastMoved;   // how fast it really went last frame
        M.stuckT = M.state === 'land' && hsNow < 1 ? M.stuckT + dt : 0;
        const wantFly = dist > 22 || dy > 2.2 || (P.swim !== (M.state === 'swim') && dist > 6) || M.stuckT > 1.2;
        if (M.state === 'land' && M.grounded && wantFly) { M.state = 'fly'; M.vel.y = 6; M.grounded = false; M.stuckT = 0; }
        if (M.state === 'swim' && !inLake(P.pos.x, P.pos.z) && dist < 8) { M.state = 'fly'; M.vel.y = 9; }
        // In the air: cruise 6 m above you, slow down as it gets close, then come down and land beside you.
        if (M.state === 'fly') aiVy = dist < 7 ? -5 : clamp((P.pos.y + 6 - M.pos.y) * 1.2, -7, 7);
      }
    }
    const up = riding && input.up, down = riding && input.down, jump = riding && input.jump;
    const boost = riding ? input.sprint : aiBoost;

    // Dash: pounce on land, barrel roll in the air, a burst of speed in the water.
    M.dashCool = Math.max(0, M.dashCool - dt);
    if (riding && input.roll && M.dashCool === 0) {
      const fx = Math.sin(M.yaw), fz = Math.cos(M.yaw);
      if (M.state === 'land' && M.grounded) { M.vel.x += fx * 9; M.vel.z += fz * 9; M.vel.y = 7; M.grounded = false; }
      else if (M.state === 'fly') { M.spin = 1e-4; M.vel.x += fx * 10; M.vel.z += fz * 10; }
      else if (M.state === 'swim') { M.vel.x += fx * 7; M.vel.z += fz * 7; }
      M.dashCool = 0.9; M.act = null;
      sfx('whoosh');
    }
    if (M.spin > 0) { M.spin += dt / 0.7; if (M.spin >= 1) M.spin = 0; }

    // Emotes while riding: number keys / d-pad pick one, the emote button steps through them.
    if (riding) {
      let ei = typeof input.emote === 'number' ? input.emote : -1;
      if (input.emoteNext) ei = (MEMOTES.indexOf(M.act && M.act.name) + 1) % MEMOTES.length;
      let n = MEMOTES[ei];
      if (n === 'mine' && !SAVED.ocelot) { toast('Save an ocelot pose in pose mode first (P)'); n = null; }
      if (n && (n === 'roar' || (M.state === 'land' && M.grounded))) {
        M.act = { name: n, t: 0, dur: MDUR[n] || Infinity }; toast(MLABEL[n]);
        if (n === 'roar') { sfx('roar', 1, M.pos); if (DOG.aboard) setTimeout(bark, 900); }   // the dog joins in
      }
    }
    const floatY = WATER_Y - MT.floatDepth;
    const wet0 = inLake(M.pos.x, M.pos.z);

    const prevYaw = M.yaw;
    if (mag > 0.05) {
      let d = Math.atan2(wx, wz) - M.yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      M.yaw += d * (1 - Math.exp(-(M.state === 'fly' ? 2.2 : 5) * dt));
    }
    M.turn = damp(M.turn, Math.atan2(Math.sin(M.yaw - prevYaw), Math.cos(M.yaw - prevYaw)) / Math.max(dt, 1e-4), 6, dt);
    const hx = Math.sin(M.yaw), hz = Math.cos(M.yaw);

    if (M.state === 'land') {
      const sp = boost ? MT.gallop : MT.walk, rate = M.grounded ? 5 : 1;
      M.vel.x = damp(M.vel.x, wx * sp, rate, dt);
      M.vel.z = damp(M.vel.z, wz * sp, rate, dt);
      if (jump) {
        if (M.grounded) { M.vel.y = MT.jumpV; M.grounded = false; footstep(M.pos, 8, 1, true); }
        else { M.state = 'fly'; M.vel.y = Math.max(M.vel.y, 4); }   // second press in the air: take off
      }
      if (M.state === 'land') M.vel.y -= MT.gravity * dt;
    } else if (M.state === 'fly') {
      const sp = mag * (boost ? MT.flyBoost : MT.fly);   // flies where it faces, so turns are banked arcs
      M.vel.x = damp(M.vel.x, hx * sp, 1.8, dt);
      M.vel.z = damp(M.vel.z, hz * sp, 1.8, dt);
      // Near the ground with no climb held, it settles down to land on its own.
      const low = M.pos.y - groundBelow(M, MT.radius, 50) < 1.5 && !(wet0 && M.pos.y < WATER_Y + 1.5);
      const vy = aiVy !== null ? aiVy : !riding ? -4 : up ? MT.climb : down ? -MT.dive : low ? -3 : (mag > 0.1 ? -0.8 : 0);
      M.vel.y = damp(M.vel.y, vy, 2.5, dt);
    } else {
      const sp = boost ? MT.swimFast : MT.swim;
      M.vel.x = damp(M.vel.x, wx * sp, 2.5, dt);
      M.vel.z = damp(M.vel.z, wz * sp, 2.5, dt);
      const atTop = M.pos.y > floatY - 0.35;
      if (jump && atTop) { M.state = 'land'; M.grounded = false; M.vel.y = MT.leapV; }   // leap out
      else M.vel.y = damp(M.vel.y, down ? -4 : (up && !atTop) ? 4 : clamp((floatY - M.pos.y) * 1.5, -2, 2.5), 3, dt);
    }

    // Horizontal move in small steps, kept inside the arena.
    const lim = MT.radius, mox = M.pos.x, moz = M.pos.z;
    const steps = Math.max(1, Math.ceil(Math.hypot(M.vel.x, M.vel.z) * dt / (MT.radius * 0.5)));
    for (let i = 0; i < steps; i++) {
      M.pos.x += M.vel.x * dt / steps; M.pos.z += M.vel.z * dt / steps;
      collideWalls(M, MT.radius, MT.height, MT.step);
      M.pos.x = inWorldX(M.pos.x, lim); M.pos.z = inWorldZ(M.pos.z, lim);
    }
    M.lastMoved = dt > 0 ? Math.hypot(M.pos.x - mox, M.pos.z - moz) / dt : 6;

    // Vertical move, then work out which state it ends up in.
    const wasGrounded = M.grounded;
    M.pos.y += M.vel.y * dt;
    hitCeiling(M, MT.radius, MT.height);
    if (M.pos.y > MT.ceiling) { M.pos.y = MT.ceiling; M.vel.y = Math.min(M.vel.y, 0); }
    const g = groundBelow(M, MT.radius, MT.step);
    const wet = inLake(M.pos.x, M.pos.z);
    if (M.state !== 'swim' && wet && M.pos.y < floatY - 0.1 && M.vel.y <= 0 && g < floatY - 0.1) {
      sfx('splash', 1, M.pos);
      M.state = 'swim'; M.vel.y *= 0.4; M.grounded = false;
    }
    if (M.state === 'swim') {
      if (!wet || g > floatY + 0.1) M.state = 'land';   // walked out up the beach
      else {
        if (M.pos.y < g) { M.pos.y = g; M.vel.y = Math.max(0, M.vel.y); }
        if (M.pos.y > floatY) { M.pos.y = floatY; M.vel.y = Math.min(0, M.vel.y); }
        M.grounded = false;
      }
    }
    if (M.state === 'fly') {
      if (M.pos.y <= g && M.vel.y <= 0) { M.state = 'land'; M.pos.y = g; M.vel.y = 0; M.grounded = true; }
      else M.grounded = false;
    } else if (M.state === 'land') {
      const snap = wasGrounded && M.vel.y <= 0 && M.pos.y - g <= MT.step + 0.05;
      if (M.vel.y <= 0 && (M.pos.y <= g || snap)) { M.pos.y = g; M.vel.y = 0; M.grounded = true; }
      else M.grounded = false;
    }
    M.visY = M.grounded ? damp(M.visY, M.pos.y, 12, dt) : M.pos.y;

    // Nose follows the climb or dive; it banks into turns in the air.
    const hs = Math.hypot(M.vel.x, M.vel.z);
    const tp = M.state === 'fly' ? -Math.atan2(M.vel.y, hs + 4) * 0.8 : M.state === 'swim' ? -Math.atan2(M.vel.y, hs + 3) * 0.6 : 0;
    M.pitch = damp(M.pitch, tp, 5, dt);
    M.roll = damp(M.roll, M.state === 'fly' ? clamp(-M.turn * 0.35, -0.7, 0.7) : 0, 4, dt);

    // Emotes run their course; moving, jumping or leaving the ground ends the held ones.
    const grounded = M.state === 'land' && M.grounded;
    if (M.state === 'swim') M.wet = true;
    if (M.wet && grounded) { M.wet = false; M.act = { name: 'shake', t: 0, dur: MDUR.shake }; }   // shake off the water
    if (M.act) {
      M.act.t += dt;
      const n = M.act.name;
      const stop = n === 'roar' ? false : n === 'shake' ? !grounded
        : !grounded || hs > 1 || (riding && (mag > 0.3 || jump)) || M.follow;
      if (M.act.t >= M.act.dur || stop) M.act = null;
    }
    // Left alone it sits after a while, grooms a paw, then lies down.
    M.idleT = !riding && !M.follow && grounded && hs < 0.3 && (!M.act || M.act.auto) ? M.idleT + dt : 0;
    if (!riding && (!M.act || M.act.auto)) {
      const it = M.idleT, want = it > 16 ? 'lie' : it > 10 && it < 13.5 ? 'groom' : it > 5 ? 'sit' : null;
      if (!want) { if (M.act) M.act = null; }
      else if (!M.act || M.act.name !== want) M.act = { name: want, t: 0, dur: Infinity, auto: true };
    }
  }

  function callMount() {
    if (!MOD.mount) return;
    if (riding) return;
    M.follow = true; M.act = null; M.idleT = 0; M.stuckT = 0;
    if (P.form === 'human' && P.grounded && !P.act && !P.carry && !P.swim) P.act = { type: 'emote', name: 'command', t: 0 };   // the calling gesture
    toast('Calling the ocelot');
    sfx('whistle');
  }

  // Mount emote poses, blended over the current pose by w.
  function mountEmotePose(name, tt, w, t) {
    const N = MN;
    const L = (node, x, y, z) => {
      node.rotation.x = lerp(node.rotation.x, x, w);
      node.rotation.y = lerp(node.rotation.y, y, w);
      node.rotation.z = lerp(node.rotation.z, z, w);
    };
    const env = (dur) => Math.sin(Math.min(1, tt / dur) * Math.PI);
    switch (name) {
      case 'roar': {
        const o = env(MDUR.roar);
        L(N.neck1, -0.55 * o, 0, 0); L(N.neck2, -0.15 * o, 0, 0); L(N.head, -0.25 * o, 0, 0); L(N.jaw, 0.8 * o, 0, 0);
        for (const [S] of SIDES) L(N['ear1' + S], -0.7 * o, 0, 0);
        for (let i = 2; i <= 8; i++) L(N['tail' + i], -0.05, 0.35 * Math.sin(t * 9 - i * 0.7) * o, 0);
        break;
      }
      case 'rear':
        for (const [S, s] of SIDES) {   // front paws bat the air, hind legs stay under the body
          L(N['shoulder' + S], -1.2 + 0.55 * Math.sin(t * 6 + s * 1.5), 0, 0);
          L(N['elbow' + S], -0.6 + 0.4 * Math.sin(t * 6 + s * 1.5 + 1), 0, 0);
          L(N['wrist' + S], 0.9, 0, 0);
          L(N['hip' + S], 0.55, 0, 0); L(N['knee' + S], 0.35, 0, 0); L(N['hock' + S], -0.2, 0, 0);
        }
        L(N.neck1, 0.45, 0, 0); L(N.head, 0.2, 0, 0); L(N.jaw, 0.5 * (0.5 + 0.5 * Math.sin(t * 3)), 0, 0);
        L(N.tail1, 0.7, 0, 0);
        for (let i = 2; i <= 4; i++) L(N['tail' + i], 0.15, 0, 0);
        break;
      case 'sit':
      case 'groom':
        for (const [S, s] of SIDES) {
          L(N['hip' + S], -0.75, 0, s * 0.1); L(N['knee' + S], 1.9, 0, 0); L(N['hock' + S], -1.55, 0, 0); L(N['hindPaw' + S], 0.4, 0, 0);
          L(N['shoulder' + S], 0.42, 0, 0); L(N['elbow' + S], 0, 0, 0); L(N['wrist' + S], 0, 0, 0);
        }
        L(N.neck1, 0.3, 0, 0); L(N.head, 0.15, 0, 0);
        L(N.tail1, 0.6, 0, 0);
        for (let i = 2; i <= 8; i++) L(N['tail' + i], 0.05, 0.22, 0);   // tail wraps round the feet
        if (name === 'groom') {   // lick a raised front paw
          const lick = Math.sin(t * 7);
          L(N.shoulderL, -1.25, 0, 0); L(N.elbowL, -1.4, 0, 0); L(N.wristL, 1.0, 0, 0);
          L(N.neck1, 0.55, 0, 0); L(N.neck2, 0.3, 0.2, 0); L(N.head, 0.45 + 0.12 * lick, 0.15, 0); L(N.jaw, 0.15 + 0.1 * lick, 0, 0);
        }
        break;
      case 'lie':   // the sphinx: front legs forward on the ground, hind legs folded
        for (const [S, s] of SIDES) {
          L(N['shoulder' + S], 0.9, 0, 0); L(N['elbow' + S], -2.4, 0, 0); L(N['wrist' + S], 0.5, 0, 0);
          L(N['hip' + S], -1.25, 0, s * 0.2); L(N['knee' + S], 2.1, 0, 0); L(N['hock' + S], -1.7, 0, 0); L(N['hindPaw' + S], 0.4, 0, 0);
        }
        L(N.neck1, -0.1, 0, 0); L(N.head, 0.1, 0, 0);
        L(N.tail1, 0.5, 0, 0);
        for (let i = 2; i <= 8; i++) L(N['tail' + i], 0, 0.2, 0);
        break;
      case 'stretch': {   // the play bow: chest down, rear up, big yawn
        const o = env(MDUR.stretch);
        for (const [S] of SIDES) {
          L(N['shoulder' + S], -1.15, 0, 0); L(N['elbow' + S], -0.25, 0, 0); L(N['wrist' + S], 0.5, 0, 0);
          L(N['hip' + S], -0.3, 0, 0); L(N['knee' + S], 0.05, 0, 0);
        }
        for (let i = 1; i <= 5; i++) L(N['spine' + i], -0.07, 0, 0);
        L(N.tail1, -0.6, 0, 0);
        for (let i = 2; i <= 4; i++) L(N['tail' + i], -0.15, 0, 0);
        L(N.neck1, -0.35, 0, 0); L(N.head, -0.1, 0, 0); L(N.jaw, 0.7 * o, 0, 0);
        break;
      }
      case 'mine':
        for (const [n, r] of Object.entries(SAVED.ocelot || {})) if (N[n]) L(N[n], r[0], r[1], r[2]);
        break;
      case 'shake': {   // wet-dog shake from nose to tail
        const k = 1 - tt / MDUR.shake, f = t * 30;
        for (let i = 1; i <= 5; i++) L(N['spine' + i], 0, 0.3 * k * Math.sin(f - i * 0.8), 0.12 * k * Math.sin(f - i * 0.8));
        L(N.neck1, 0, 0.4 * k * Math.sin(f + 1), 0); L(N.head, 0, 0.5 * k * Math.sin(f + 2), 0);
        for (const [S, s] of SIDES) L(N['ear1' + S], 0, 0, s * 0.5 * k * Math.sin(f + s));
        for (let i = 1; i <= 8; i++) L(N['tail' + i], 0, 0.4 * k * Math.sin(f - i), 0);
        break;
      }
    }
  }

  /* Mount animation: walk (lateral sequence) blending into a rotary gallop, a jump pose,
     wingbeats in flight, and a paddle in the water. Wings fold onto the back whenever it is not flying. */
  const MA = { gait: 0, run: 0, fly: 0, swim: 0, air: 0, paddle: 0, phase: 0, flap: 0, flapAmp: 0, lowH: 0,
               eW: 0, eWing: 0, ePitch: 0, lastE: '' };
  const WALK_OFF = { hindL: 0, frontL: 0.25, hindR: 0.5, frontR: 0.75 };
  const GALLOP_OFF = { hindL: 0, hindR: 0.1, frontL: 0.45, frontR: 0.55 };
  // Points that can touch the ground, with how far each sits above it: paws when standing,
  // hocks and elbows when sitting or lying, the belly when lying flat.
  const PLANT = [
    ...['frontToe2TipL', 'frontToe2TipR', 'hindToe2TipL', 'hindToe2TipR'].map((n) => [MN[n], 0.04]),
    ...['hockL', 'hockR', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'wristL', 'wristR'].map((n) => [MN[n], 0.09]),
    [MN.pelvis, 0.13], [MN.spine3, 0.12]
  ];

  function poseMount(dt, t) {
    const hs = Math.hypot(M.vel.x, M.vel.z);
    const flying = M.state === 'fly', swimming = M.state === 'swim', onLand = M.state === 'land';
    MA.fly = damp(MA.fly, flying ? 1 : 0, 5, dt);
    MA.swim = damp(MA.swim, swimming ? 1 : 0, 5, dt);
    MA.air = damp(MA.air, onLand && !M.grounded ? 1 : 0, 8, dt);
    MA.gait = damp(MA.gait, onLand && M.grounded ? clamp(hs / 1.5, 0, 1) : 0, 8, dt);
    MA.run = damp(MA.run, clamp((hs - 6) / 5, 0, 1), 5, dt);
    MA.paddle = damp(MA.paddle, swimming ? 0.35 + 0.65 * clamp(hs / 4, 0, 1) : 0, 4, dt);
    MA.phase += dt * Math.PI * 2 * (swimming ? 0.9 : 0.6 + 0.12 * hs);
    const mStep = Math.floor(MA.phase / Math.PI);
    if (mStep !== MA.stepIdx && MA.gait > 0.5) footstep(M.pos, 8, MA.run, true);
    MA.stepIdx = mStep;
    const climbing = flying && (M.vel.y > 1 || hs < 5), gliding = flying && M.vel.y < -3;
    MA.flapAmp = damp(MA.flapAmp, flying ? (gliding ? 0.12 : climbing ? 0.95 : 0.6) : 0, 4, dt);
    MA.flap += dt * Math.PI * 2 * (climbing ? 2.4 : 1.7);
    const beat = Math.floor(MA.flap / (Math.PI * 2));
    if (beat !== MA.beatIdx && MA.flapAmp > 0.3) sfx('flap', MA.flapAmp);
    MA.beatIdx = beat;
    const ea = M.act;
    if (ea) MA.lastE = ea.name;
    MA.eW = damp(MA.eW, ea ? 1 : 0, 6, dt);
    MA.eWing = damp(MA.eWing, !ea ? 0 : ea.name === 'rear' ? 0.85 : ea.name === 'roar' ? 0.5 : ea.name === 'shake' ? 0.35 : 0, 5, dt);
    MA.ePitch = damp(MA.ePitch, ea ? ({ rear: -0.8, sit: -0.42, groom: -0.42, stretch: 0.3, roar: -0.12 }[ea.name] || 0) : 0, 4, dt);
    const N = MN, ph = MA.phase, wLand = clamp(1 - MA.fly - MA.swim - MA.air, 0, 1);
    const breath = Math.sin(t * 1.3);
    for (const j of mountJoints) j.rotation.set(0, 0, 0);

    // Back: flexes with the gallop, sways at a walk and in the water, ripples with the wingbeat.
    for (let i = 1; i <= 5; i++) {
      N['spine' + i].rotation.set(
        0.07 * Math.sin(ph + i * 0.35) * MA.run * MA.gait + 0.03 * Math.sin(MA.flap - i * 0.4) * MA.flapAmp + 0.01 * breath,
        0.05 * Math.sin(ph) * MA.gait * (1 - MA.run) + 0.05 * Math.sin(ph - i * 0.5) * MA.swim,
        0);
    }
    const look = 0.35 * Math.sin(t * 0.37) * wLand * (1 - MA.gait);
    N.neck1.rotation.x = -0.35 * MA.swim + 0.25 * MA.fly - 0.1 * MA.run * MA.gait;
    N.neck2.rotation.y = look * 0.5;
    N.neck3.rotation.y = look * 0.5;
    N.head.rotation.x = 0.3 * MA.swim - 0.25 * MA.fly - M.pitch * 0.6;   // eyes stay on the horizon
    N.jaw.rotation.x = 0.12 * MA.run * MA.gait;
    for (let i = 1; i <= 8; i++) {
      N['tail' + i].rotation.set(
        lerp(0, i <= 4 ? -0.1 : 0.12, MA.fly) + 0.06 * Math.sin(t * 1.1 - i * 0.5) * wLand - (i < 3 ? 0.08 * MA.run * MA.gait : 0),
        0.12 * Math.sin(t * 1.4 - i * 0.6) * wLand + 0.25 * Math.sin(t * 3.2 - i * 0.8) * MA.swim * MA.paddle + 0.15 * M.roll * MA.fly,
        0);
    }

    for (const [S, s] of SIDES) {
      N['ear1' + S].rotation.set(-0.5 * MA.fly, 0, s * 0.15 * Math.pow(Math.max(0, Math.sin(t * 0.8 + s * 2)), 8));

      for (const end of ['front', 'hind']) {
        const key = end + S;
        const q = ph + Math.PI * 2 * lerp(WALK_OFF[key], GALLOP_OFF[key], MA.run);
        const A = (0.32 + 0.3 * MA.run) * MA.gait, sq = Math.sin(q);
        const lift = Math.max(0, Math.cos(q)) * MA.gait * (0.7 + 0.5 * MA.run);
        const pq = ph + (s > 0 ? 0 : Math.PI) + (end === 'hind' ? Math.PI : 0), pd = MA.paddle;
        if (end === 'front') {
          N['shoulder' + S].rotation.x = -A * sq - 0.6 * MA.air + 1.0 * MA.fly + (-0.5 - 0.6 * Math.sin(pq)) * pd;
          N['elbow' + S].rotation.x = -0.15 * lift + 0.2 * MA.air - 0.9 * MA.fly;
          N['wrist' + S].rotation.x = 1.2 * lift + 0.4 * MA.air + 0.8 * MA.fly + 0.8 * Math.max(0, Math.cos(pq)) * pd;
          N['frontPaw' + S].rotation.x = -0.3 * lift + 0.3 * MA.fly;
        } else {
          N['hip' + S].rotation.x = -A * sq - 0.2 * lift + 0.5 * MA.air + 1.0 * MA.fly + (0.3 - 0.5 * Math.sin(pq)) * pd;
          N['knee' + S].rotation.x = 0.6 * lift + 0.6 * MA.air - 0.3 * MA.fly + 0.4 * Math.max(0, Math.cos(pq)) * pd;
          N['hock' + S].rotation.x = -0.9 * lift - 0.6 * MA.air + 0.4 * MA.fly;
          N['hindPaw' + S].rotation.x = 0.4 * lift + 0.5 * MA.fly;
        }
        for (let i = 1; i <= 4; i++) {
          N[end + 'Toe' + i + 'a' + S].rotation.x = 0.4 * lift + 0.5 * (MA.fly + MA.swim);
          N[end + 'Toe' + i + 'b' + S].rotation.x = 0.3 * lift + 0.4 * MA.fly;
        }
      }

      // Wings: spread and beating in flight, half open in a jump, folded along the back otherwise.
      const fold = 1 - clamp(MA.fly + 0.6 * MA.air + MA.eWing, 0, 1);
      const amp = Math.max(MA.flapAmp, MA.eWing * 0.45), beat = Math.sin(MA.flap), bend = 0.5 + 0.5 * Math.cos(MA.flap);
      N['wingBase' + S].rotation.z = s * lerp(0, -0.35, fold);
      N['wingShoulder' + S].rotation.set(0, s * lerp(amp * 0.15 * Math.cos(MA.flap), 1.3, fold), s * lerp(0.1 + amp * beat, -0.25, fold));
      N['wingElbow' + S].rotation.y = -s * lerp(0.35 * amp * bend, 2.6, fold);
      N['wingWrist' + S].rotation.y = s * lerp(0.4 * amp * bend, 2.5, fold);
      for (let i = 1; i <= 3; i++) N['wingF' + i + 'b' + S].rotation.y = s * lerp(0.1 * amp * bend, 0.3, fold);
    }

    if (MA.eW > 0.01) mountEmotePose(ea ? ea.name : MA.lastE, ea ? ea.t : 99, MA.eW, t);

    // Place the body. Standing, the lowest point is planted; flying, the body bobs against the wingbeat.
    mountRoot.position.set(M.pos.x, M.visY + PIVOT, M.pos.z);
    const spin = M.spin > 0 ? -Math.PI * 2 * M.spin * M.spin * (3 - 2 * M.spin) : 0;   // barrel roll
    mountRoot.rotation.set(M.pitch + MA.ePitch, M.yaw, M.roll + spin);
    mountBody.position.y = -PIVOT;
    if (onLand && M.grounded) {
      mountRoot.updateMatrixWorld(true);
      let low = Infinity;
      for (const [p, m] of PLANT) low = Math.min(low, p.matrixWorld.elements[13] - m);
      MA.lowH = damp(MA.lowH, M.visY - low, 25, dt);
    } else {
      MA.lowH = damp(MA.lowH, flying ? -0.15 * Math.sin(MA.flap) * MA.flapAmp : 0, 10, dt);
    }
    mountBody.position.y = -PIVOT + MA.lowH;

    updateMembrane();
  }
  function updateMembrane() {
    mountRoot.updateMatrixWorld(true);
    const arr = membrane.geometry.attributes.position.array;
    let k = 0;
    for (const tri of membraneTris) for (const n of tri) {
      const e = MN[n].matrixWorld.elements;
      arr[k++] = e[12]; arr[k++] = e[13]; arr[k++] = e[14];
    }
    membrane.geometry.attributes.position.needsUpdate = true;
    membrane.geometry.computeVertexNormals();
  }

