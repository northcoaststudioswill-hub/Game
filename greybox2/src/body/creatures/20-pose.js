
  /* ---------------------------------------------------------------- POSES (from greybox v22) */
  function setupSpider(cr) {
    cr.legAxis = {};
    for (const [S] of SIDES) for (let i = 1; i <= 4; i++) {
      const d = cr.c.defs.find((q) => q.name === 'leg' + i + 'Patella' + S).p;
      cr.legAxis['leg' + i + S] = new T.Vector3(-d[2], 0, d[0]).normalize();
    }
  }
  // Spider: alternating tetrapod gait (legs 1 and 3 on one side move with 2 and 4 on the other).
  function spiderPose(cr, dt, t) {
    const N = cr.N, A = cr.A, wall = cr.state === 'wall', R = cr.cfg.radius;
    const hs = wall ? cr.climbSpeed : Math.hypot(cr.vel.x, cr.vel.z);
    const onSomething = wall || cr.grounded || cr.state === 'swim';
    A.gait = damp(A.gait, onSomething ? clamp(hs / 0.6, 0, 1) : 0, 8, dt);
    A.air = damp(A.air, onSomething ? 0 : 1, 8, dt);
    A.phase += dt * Math.PI * 2 * (1.3 + 0.55 * hs);
    A.w = damp(A.w, cr.act && cr.act.name === 'rear' ? 1 : 0, 6, dt);
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    for (const [S, s] of SIDES) {
      for (let i = 1; i <= 4; i++) {
        const L = (n) => N['leg' + i + n + S], ax = cr.legAxis['leg' + i + S];
        const q = A.phase + ((i + (s > 0 ? 0 : 1)) % 2) * Math.PI;
        const swing = Math.sin(q) * 0.38 * A.gait, lift = Math.max(0, Math.cos(q)) * 0.55 * A.gait;
        const twitch = 0.04 * Math.sin(t * 1.7 + i * 2 + s) * (1 - A.gait);
        L('Coxa').rotation.y = -s * (swing + twitch);
        L('Femur').quaternion.setFromAxisAngle(ax, lift + 0.35 * A.air + (i === 1 ? 1.1 : i === 2 ? 0.45 : 0) * A.w);
        L('Tibia').quaternion.setFromAxisAngle(ax, -0.5 * lift - (i <= 2 ? 0.4 : 0) * A.w);
        L('Metatarsus').quaternion.setFromAxisAngle(ax, -0.2 * lift);
      }
      N['palp1' + S].rotation.y = 0.25 * Math.sin(A.phase + s) * (0.4 + A.gait);
      N['palp2' + S].rotation.x = -0.7 * A.w;
      N['fang' + S].rotation.set(-0.6 * A.w, 0, s * 0.3 * A.w);
    }
    N.abdomen1.rotation.x = 0.05 * Math.sin(A.phase * 2) * A.gait - 0.35 * A.w;
    if (wall) {   // belly to the wall, head up
      const w = cr.wall;
      cr.root.position.set(cr.pos.x + w.nx * (0.85 - R), cr.pos.y + 0.6, cr.pos.z + w.nz * (0.85 - R));
      cr.root.rotation.set(-Math.PI / 2, cr.yaw, 0);
      cr.body.position.y = -cr.cfg.pivot;
      A.lowH = 0;
      return;
    }
    plantCritter(cr, dt, -0.35 * A.w);
  }
  // Beetle (from the hollowkin crawler): every foot is planted on the real ground and stays there until the body has moved
  // far enough past it, then steps (in two tripods, never both at once, with a little jitter so it never marches in
  // lockstep); the body's height, pitch and roll fit the planted feet; two-bone IK reaches each leg to its foot.
  const BEETLE_TILT = 0.25, BEETLE_ANG = [0.7, 0, -0.7];
  function setupBeetle(cr) {
    const k = (cr.char.bodyCfg && cr.char.bodyCfg.size) || 1, defs = cr.c.defs, P = (n) => defs.find((q) => q.name === n).p;
    cr.k = k; cr.legs = [];
    for (const [S, s] of SIDES) for (let i = 0; i < 3; i++) {
      const n = (x) => 'leg' + (i + 1) + x + S, hip = P(n('Coxa'));
      const lc = Math.abs(P(n('Femur'))[0]), l1 = Math.abs(P(n('Tibia'))[0]), l2 = Math.abs(P(n('Tip'))[0]), R = (lc + l1 + l2) * 0.48;
      cr.legs.push({ S, s, i, group: (i + (s > 0 ? 0 : 1)) % 2, coxa: cr.N[n('Coxa')], femur: cr.N[n('Femur')], tibia: cr.N[n('Tibia')], lc, l1, l2,
        rest: new T.Vector3(hip[0] + s * R * Math.cos(BEETLE_ANG[i]), 0, hip[2] + R * Math.sin(BEETLE_ANG[i])),
        foot: new T.Vector3(), from: new T.Vector3(), to: new T.Vector3(), swing: 0, swinging: false, dur: 0.25, thresh: 0.24 + Math.random() * 0.08, lift: 0.1, init: false });
    }
    cr.A.lift = 0; cr.A.bp = 0; cr.A.br = 0; cr.A.strike = 0; cr.A.dead = 0;
  }
  const bTmp = new T.Vector3(), bTmp2 = new T.Vector3(), bM = new T.Matrix4();
  function beetleRest(cr, l, out, inset) {   // a leg's rest foot in the world, turned with the body (not tilted)
    const k = cr.k, cy = Math.cos(cr.yaw), sy = Math.sin(cr.yaw), x = l.rest.x * k * (1 - (inset || 0)), z = l.rest.z * k;
    return out.set(cr.pos.x + x * cy + z * sy, cr.pos.y, cr.pos.z - x * sy + z * cy);
  }
  function beetleSolve(cr, l, target) {
    bM.copy(cr.N.thorax.matrixWorld).invert();
    const t = bTmp2.copy(target).applyMatrix4(bM).sub(l.coxa.position), s = l.s;
    const tx = s * t.x, yaw = Math.atan2(-t.z, tx);
    l.coxa.rotation.set(0, s * yaw, -s * BEETLE_TILT);
    const r = Math.hypot(tx, t.z), d = r - Math.cos(-BEETLE_TILT) * l.lc, h = t.y - Math.sin(-BEETLE_TILT) * l.lc;
    const L1 = l.l1, L2 = l.l2, D = clamp(Math.hypot(d, h), Math.abs(L1 - L2) + 0.01, L1 + L2 - 0.001);
    const a = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), knee = Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
    l.femur.rotation.set(0, 0, s * (Math.atan2(h, d) + a + BEETLE_TILT));
    l.tibia.rotation.set(0, 0, -s * (Math.PI - knee));
  }
  function beetlePose(cr, dt, t) {
    const N = cr.N, A = cr.A, c = cr.cfg, k = cr.k || 1, ch = cr.char;
    const hs = Math.hypot(cr.vel.x, cr.vel.z);
    A.offT = cr.grounded && cr.state === 'land' ? 0 : (A.offT || 0) + dt;
    const onGround = A.offT < 0.15;   // a frame or two off the ground (a bump) keeps the feet planted
    const E = ch.enemy, atk = E && E.atk, dead = !!(ch.hp && ch.hp.dead);
    A.dead = damp(A.dead, dead ? 1 : 0, 4, dt);
    A.air = damp(A.air, onGround ? 0 : 1, 8, dt);
    const rear = (cr.act && cr.act.name === 'rear') || (atk && !atk.done) ? 1 : 0, striking = (cr.act && cr.act.name === 'rear') || (atk && atk.done && atk.t < 1.2);
    A.w = damp(A.w, rear, 7, dt);
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    // the legs: plant, step when left behind
    const swingDur = clamp(0.3 - hs * 0.035, 0.13, 0.3), busy = [false, false];
    for (const l of cr.legs) if (l.swinging) busy[l.group] = true;
    for (const l of cr.legs) {
      const tgt = beetleRest(cr, l, bTmp, A.dead * 0.45);
      tgt.x += cr.vel.x * swingDur * 1.2; tgt.z += cr.vel.z * swingDur * 1.2;   // a step lands ahead, so the body walks into it
      tgt.y = onGround ? L.groundAt(tgt.x, tgt.z, cr.visY + 0.6 * k, 0, 1.2 * k).y : cr.visY - 0.25 * k;
      if (!l.init || !onGround) { l.foot.copy(tgt); l.init = onGround; l.swinging = false; continue; }
      if (!l.swinging) {
        const d = Math.hypot(l.foot.x - tgt.x, l.foot.z - tgt.z) + Math.abs(l.foot.y - tgt.y) * 0.5, th = l.thresh * k * (hs < 0.2 ? 0.55 : 1);
        if (d > th && !busy[1 - l.group]) { l.swinging = true; l.swing = 0; l.dur = swingDur * (0.9 + Math.random() * 0.2); l.from.copy(l.foot); l.lift = (0.1 + hs * 0.025) * k; busy[l.group] = true; }
        else if (d > Math.max(th * 6, 1.6 * k)) l.foot.copy(tgt);   // left far behind (a teleport): catch up
      }
      if (l.swinging) {
        l.swing += dt / l.dur; l.to.copy(tgt);
        const e = clamp(l.swing, 0, 1), sm = e * e * (3 - 2 * e);
        l.foot.lerpVectors(l.from, l.to, sm); l.foot.y += Math.sin(Math.PI * e) * l.lift;
        if (l.swing >= 1) { l.swinging = false; l.foot.copy(l.to); }
      }
    }
    // the body: height, pitch and roll from the planted feet
    let avg = 0, fy = 0, by = 0, ly = 0, ry = 0;
    for (const l of cr.legs) { avg += l.foot.y / 6; if (l.i === 0) fy += l.foot.y / 2; if (l.i === 2) by += l.foot.y / 2; if (l.s > 0) ly += l.foot.y / 3; else ry += l.foot.y / 3; }
    const breathe = Math.sin(t * 1.6) * 0.008 * k, bob = hs > 0.2 ? Math.sin(t * 14) * 0.01 * k * Math.min(1, hs / 2) : 0;
    A.lift = damp(A.lift, (onGround ? (avg - cr.visY) * 0.7 : 0) - A.dead * 0.3 * k + A.w * 0.12 * k + breathe + bob, 12, dt);
    A.bp = damp(A.bp, onGround ? clamp(-Math.atan2(fy - by, 0.6 * k), -0.6, 0.6) - A.w * 0.4 : 0, 9, dt);
    A.br = damp(A.br, onGround ? clamp(Math.atan2(ly - ry, 1.1 * k), -0.5, 0.5) + A.dead * 0.4 : 0, 9, dt);
    cr.root.position.set(cr.pos.x, cr.visY + c.pivot, cr.pos.z);
    cr.root.rotation.set(A.bp, cr.yaw, A.br);
    cr.body.position.y = -c.pivot + A.lift;
    cr.root.updateMatrixWorld(true);
    // front legs: raised in the wind-up, striking alternately once it goes
    A.strike += dt * (striking ? 6 : 0);
    for (const l of cr.legs) {
      let target = l.foot;
      if (l.i === 0 && A.w > 0.02) {
        const ph = (A.strike / (Math.PI * 2) + (l.s > 0 ? 0 : 0.5)) % 1, reach = striking ? (ph < 0.5 ? -0.2 + 1.2 * Math.sin(ph * Math.PI * 2) : -0.2) : -0.25;
        N.thorax.localToWorld(bTmp.set(l.s * 0.22, 0.18 - reach * 0.12, 0.4 + reach * 0.25));
        target = bTmp.lerp(l.foot, 1 - A.w);
      }
      if (A.dead > 0.01) { N.thorax.localToWorld(bTmp2.set(l.s * 0.22, -0.02 + Math.sin(t * 0.7 + l.i) * 0.01, l.rest.z * 0.4)); target = (target === l.foot ? bTmp.copy(l.foot) : target).lerp(bTmp2, Math.min(1, A.dead * 0.9)); }
      beetleSolve(cr, l, target);
    }
    // the head: mandibles snap on a strike, antennae feel about
    for (const [S, s] of SIDES) {
      if (N['mandible' + S]) N['mandible' + S].rotation.y = s * (0.15 + (striking ? 0.35 * Math.max(0, Math.sin(A.strike * 2)) : 0.08 * Math.sin(t * 3 + s)));
      if (N['antenna1' + S]) N['antenna1' + S].rotation.set(0.15 * Math.sin(t * 2.3 + s * 1.7) - A.w * 0.4, s * 0.2 * Math.sin(t * 1.4 + s), 0);
      if (N['antenna2' + S]) N['antenna2' + S].rotation.x = 0.25 * Math.sin(t * 3.1 + s) + A.dead * 0.8;
    }
    if (N.abdomen) N.abdomen.rotation.x = 0.04 * Math.sin(t * 1.6) + A.w * 0.15;
    if (N.head) N.head.rotation.x = A.w * 0.25;
  }
  const EPITCH = { sit: -0.45, pet: -0.45, paw: -0.45, groom: -0.42, beg: -1.15, rear: -0.8, roar: -0.12, bow: 0.3, stretch: 0.3 };
  function plantCritter(cr, dt, extraPitch, rollZ) {
    const A = cr.A, c = cr.cfg;
    cr.root.position.set(cr.pos.x, cr.visY + c.pivot, cr.pos.z);
    cr.root.rotation.set(cr.pitch + extraPitch, cr.yaw, cr.roll + (rollZ || 0));
    cr.body.position.y = -c.pivot;
    if (cr.grounded && cr.plant.length) {
      cr.root.updateMatrixWorld(true);
      let low = Infinity;
      for (const [p, m] of cr.plant) low = Math.min(low, p.matrixWorld.elements[13] - m);
      A.lowH = damp(A.lowH, cr.visY - low, 20, dt);
    } else A.lowH = damp(A.lowH, 0, 10, dt);
    cr.body.position.y = -c.pivot + A.lowH;
  }
  // Eagle: flaps to climb, glides to cruise, folds its wings on the ground, tail fans in flight.
  function eaglePose(cr, dt, t) {
    const N = cr.N, A = cr.A, flying = cr.state === 'fly', hs = Math.hypot(cr.vel.x, cr.vel.z);
    A.fly = damp(A.fly, flying ? 1 : 0, 5, dt);
    A.gait = damp(A.gait, cr.state === 'land' && cr.grounded ? clamp(hs / 0.5, 0, 1) : 0, 8, dt);
    A.air = damp(A.air, cr.state === 'land' && !cr.grounded ? 1 : 0, 8, dt);
    const climbing = flying && (cr.vel.y > 1 || hs < 4);
    A.flapAmp = damp(A.flapAmp, flying ? (climbing ? 0.9 : cr.vel.y < -3 ? 0.05 : 0.22) : A.air * 0.6, 3, dt);
    A.flap += dt * Math.PI * 2 * (climbing ? 2.6 : 1.6);
    const beat = Math.floor(A.flap / (Math.PI * 2));
    if (beat !== A.beat && A.flapAmp > 0.4) sfx('flap', 0.5, cr.pos);
    A.beat = beat;
    A.phase += dt * Math.PI * 2 * (1.6 + 1.2 * hs);
    const act = cr.act ? cr.act.name : '';
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    const open = clamp(A.fly + A.air * 0.7 + (act === 'screech' ? 0.5 : 0), 0, 1), fold = 1 - open;
    const amp = A.flapAmp, wb = Math.sin(A.flap), bend = 0.5 + 0.5 * Math.cos(A.flap);
    for (const [S, s] of SIDES) {
      N['wingShoulder' + S].rotation.set(0, s * lerp(0.12 * amp * Math.cos(A.flap), 1.25, fold), s * lerp(0.12 + amp * wb, -0.2, fold));
      N['wingElbow' + S].rotation.y = -s * lerp(0.4 * amp * bend, 2.5, fold);
      N['wingWrist' + S].rotation.y = s * lerp(0.45 * amp * bend, 2.6, fold);
      for (let i = 1; i <= 5; i++) N['primary' + i + S].rotation.y = s * lerp((i - 3) * 0.06 * (1 - bend * amp), 0.15, fold);
      const q = A.phase + (s > 0 ? 0 : Math.PI), lift = Math.max(0, Math.cos(q)) * A.gait;
      N['hip' + S].rotation.x = -0.35 * Math.sin(q) * A.gait - 0.2 * lift + A.fly * 1.3;
      N['knee' + S].rotation.x = 0.4 * lift - A.fly * 0.3;
      N['ankle' + S].rotation.x = -0.5 * lift + A.fly * 1.1;
      for (let i = 1; i <= 3; i++) { N['toe' + i + 'a' + S].rotation.x = A.fly * 0.8; N['toe' + i + 'b' + S].rotation.x = A.fly * 0.6; }
    }
    for (let i = 1; i <= 5; i++) N['tailFeather' + i].rotation.y = (i - 3) * 0.2 * A.fly;
    N.tail1.rotation.x = 0.3 * cr.pitch;
    const look = cr.state === 'land' ? 0.6 * Math.sin(t * 0.5) * (1 - A.gait) : 0;
    const bodyPitch = cr.pitch + 0.55 * A.fly;
    N.neck1.rotation.x = 0.35 * A.fly; N.neck2.rotation.x = -0.15;
    N.neck4.rotation.y = look * 0.5;
    N.head.rotation.set(-bodyPitch * 0.8 - 0.1, look * 0.5, 0);
    if (act === 'screech') { N.beakLower.rotation.x = 0.6; N.neck1.rotation.x -= 0.3; N.head.rotation.x -= 0.3; }
    if (act === 'preen') {   // beak into the wing feathers
      const k = Math.sin(Math.min(1, cr.act.t / cr.act.dur) * Math.PI);
      N.neck1.rotation.x += 0.6 * k; N.neck2.rotation.y = 0.9 * k; N.neck3.rotation.y = 0.6 * k; N.head.rotation.x += 0.5 * k + 0.1 * Math.sin(t * 9) * k;
    }
    plantCritter(cr, dt, 0.55 * A.fly);
  }
  // Snake: a sideways wave runs down the body; coils up when resting; rears and opens its jaw when threatened.
  function snakePose(cr, dt, t) {
    const N = cr.N, A = cr.A, hs = Math.hypot(cr.vel.x, cr.vel.z), act = cr.act ? cr.act.name : '';
    A.move = damp(A.move, clamp(hs / 0.8, 0, 1), 4, dt);
    A.phase += dt * (hs * 3.3 + 0.6);
    A.coil = damp(A.coil, act === 'coil' ? 1 : 0, 2.5, dt);
    A.raise = damp(A.raise, act === 'threat' ? 1 : act === 'coil' ? 0.45 : act === 'strike' ? 0.8 : 0, 6, dt);
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    for (let i = 2; i <= 30; i++) {
      const wave = Math.sin(A.phase - i * 0.55) * (0.26 * A.move + 0.04);
      N['spine' + i].rotation.y = lerp(wave, 0.42 - i * 0.006, A.coil);
    }
    for (let i = 2; i <= 5; i++) N['spine' + i].rotation.x = -0.22 * A.raise;   // the raised front curves back down to the ground
    N.neck.rotation.set(0.2 * A.raise, -0.15 * Math.sin(A.phase) * A.move, 0);
    N.head.rotation.x = 0.1 * A.raise;
    N.jaw.rotation.x = act === 'threat' ? 0.5 + 0.2 * Math.sin(t * 12) : act === 'strike' ? 0.9 : 0;
    N.tongue.rotation.x = (t % 2.2) < 0.35 ? 0.15 * Math.sin(t * 40) : 0;
    cr.root.position.set(cr.pos.x, cr.visY + cr.cfg.pivot + 0.55 * A.raise, cr.pos.z);
    cr.root.rotation.set(0, cr.yaw, 0);
    cr.body.position.y = -cr.cfg.pivot;
  }
  // Four-legged animal animation shared by the Shiba, rat and ocelot forms: walk and trot blending into a gallop,
  // a swimming paddle, a jump pose, wings that fold or beat (ocelot), a wagging tail, twitching whiskers (rat).
  const QUAD_TROT = { hindL: 0, frontR: 0, hindR: 0.5, frontL: 0.5 };
  const QUAD_GALLOP = { hindL: 0, hindR: 0.1, frontL: 0.45, frontR: 0.55 };
  // The gallop is driven by the spine (after a puppy run cycle): bunched up with all four feet under the body, then
  // fully stretched out in the reach. Neck counters, the tail and ears lag behind.
  function gallopFlex(N, ph, run, gait) {
    const k = run * gait;
    if (k < 0.01) return;
    const g = Math.sin(ph);   // +1 gathered, -1 stretched
    for (let i = 1; N['spine' + i]; i++) N['spine' + i].rotation.x += 0.1 * g * k;
    if (N.neck1) N.neck1.rotation.x -= 0.16 * g * k;
    for (let i = 1; N['tail' + i]; i++) N['tail' + i].rotation.x += 0.22 * Math.sin(ph - 0.8 - i * 0.3) * k;
    for (const S of ['L', 'R']) if (N['ear1' + S]) N['ear1' + S].rotation.x += 0.35 * Math.sin(ph - 1.3) * k;
  }
  function quadPose(cr, dt, t) {
    const N = cr.N, A = cr.A, c = cr.cfg, hs = Math.hypot(cr.vel.x, cr.vel.z);
    const flying = cr.state === 'fly', swimming = cr.state === 'swim', onLand = cr.state === 'land';
    A.fly = damp(A.fly, flying ? 1 : 0, 5, dt);
    A.swim = damp(A.swim, swimming ? 1 : 0, 5, dt);
    A.air = damp(A.air, onLand && !cr.grounded ? 1 : 0, 8, dt);
    A.gait = damp(A.gait, onLand && cr.grounded ? clamp(hs / (0.4 * c.walk), 0, 1) : 0, 8, dt);
    A.run = damp(A.run, clamp((hs - c.walk * 1.2) / Math.max(0.1, c.run - c.walk * 1.2), 0, 1), 5, dt);
    A.phase += dt * Math.PI * 2 * (swimming ? 1.2 : (0.9 + 0.35 * hs / c.walk) * (c.stride || 1));
    const step = Math.floor(A.phase / Math.PI);
    if (step !== A.beat && A.gait > 0.5) footstep(cr.pos, cr.cfg.mass || 1, A.run, true);
    A.beat = step;
    const ea = cr.act, name = ea ? ea.name : '';
    A.w = damp(A.w, ea ? 1 : 0, 7, dt);
    A.wag = damp(A.wag, hs > 0.5 || name === 'bark' ? 1 : 0.4, 3, dt);
    A.ePitch = damp(A.ePitch, ea ? (EPITCH[name] || 0) : 0, 5, dt);
    // Roll over turns a full circle along the body; play dead lies on its side (the feet find the ground again).
    const rollK = name === 'rollover' ? clamp(ea.t / ea.dur, 0, 1) : 0;
    A.rollZ = cr.spin > 0 ? -Math.PI * 2 * smooth(cr.spin) : name === 'rollover' ? Math.PI * 2 * smooth(rollK) : damp((A.rollZ || 0) % (Math.PI * 2), name === 'dead' ? Math.PI / 2 : 0, 6, dt);
    const ph = A.phase;
    for (const j of cr.joints) j.rotation.set(0, 0, 0);
    for (let i = 1; N['spine' + i]; i++) {
      N['spine' + i].rotation.set(0.07 * Math.sin(ph + i * 0.4) * A.run * A.gait, 0.04 * Math.sin(ph) * A.gait * (1 - A.run) + 0.05 * Math.sin(ph - i * 0.5) * A.swim, 0);
    }
    N.neck1.rotation.x = -0.4 * A.swim + 0.25 * A.fly - 0.1 * A.run * A.gait;
    N.head.rotation.x = 0.35 * A.swim - 0.25 * A.fly - cr.pitch * 0.6;
    let tn = 0;
    while (N['tail' + (tn + 1)]) tn++;
    for (let i = 1; i <= tn; i++) {
      N['tail' + i].rotation.set(lerp(0, i <= tn / 2 ? -0.1 : 0.12, A.fly) + 0.05 * Math.sin(t * 1.2 - i * 0.5) * (1 - A.gait),
        (c.tailWag || 0.15) * A.wag * Math.sin(t * (6 + 6 * A.wag) - i * 0.6) + 0.25 * Math.sin(t * 3.2 - i * 0.8) * A.swim + 0.15 * cr.roll * A.fly, 0);
    }
    for (const [S, s] of SIDES) {
      if (N['ear1' + S]) N['ear1' + S].rotation.set(-0.5 * A.swim - 0.3 * A.run - 0.5 * A.fly, 0, s * 0.12 * Math.pow(Math.max(0, Math.sin(t * 0.9 + s * 2)), 8));
      for (let i = 1; N['whisker' + i + S]; i++) N['whisker' + i + S].rotation.y = s * 0.15 * Math.sin(t * 14 + i * 1.7);
      for (const end of ['front', 'hind']) {
        const key = end + S, q = ph + Math.PI * 2 * lerp(QUAD_TROT[key], QUAD_GALLOP[key], A.run);
        const amp = (0.45 + 0.42 * A.run) * A.gait, sq = Math.sin(q), lift = Math.max(0, Math.cos(q)) * A.gait * (0.8 + 0.4 * A.run);
        const pq = ph + (s > 0 ? 0 : Math.PI) + (end === 'hind' ? Math.PI : 0), pd = A.swim;
        if (end === 'front') {
          N['shoulder' + S].rotation.x = -amp * sq - 0.6 * A.air + 1.0 * A.fly + (-0.5 - 0.6 * Math.sin(pq)) * pd;
          N['elbow' + S].rotation.x = -0.15 * lift + 0.2 * A.air - 0.9 * A.fly;
          N['wrist' + S].rotation.x = 1.2 * lift + 0.5 * A.air + 0.8 * A.fly + 0.8 * Math.max(0, Math.cos(pq)) * pd;
        } else {
          N['hip' + S].rotation.x = -amp * sq - 0.2 * lift + 0.6 * A.air + 1.0 * A.fly + (0.3 - 0.5 * Math.sin(pq)) * pd;
          N['knee' + S].rotation.x = 0.6 * lift + 0.5 * A.air - 0.3 * A.fly + 0.4 * Math.max(0, Math.cos(pq)) * pd;
          N['hock' + S].rotation.x = -0.9 * lift - 0.5 * A.air + 0.4 * A.fly;
        }
        for (let i = 1; i <= 4; i++) N[end + 'Toe' + i + 'a' + S].rotation.x = 0.4 * lift + 0.4 * (A.swim + A.fly);
      }
      if (N['wingShoulder' + S]) {   // the ocelot's wings: beating in the air, folded on the back otherwise
        const fold = 1 - clamp(A.fly + 0.6 * A.air, 0, 1), amp = A.flapAmp, beat = Math.sin(A.flap), bend = 0.5 + 0.5 * Math.cos(A.flap);
        N['wingBase' + S].rotation.z = s * lerp(0, -0.35, fold);
        N['wingShoulder' + S].rotation.set(0, s * lerp(amp * 0.15 * Math.cos(A.flap), 1.3, fold), s * lerp(0.1 + amp * beat, -0.25, fold));
        N['wingElbow' + S].rotation.y = -s * lerp(0.35 * amp * bend, 2.6, fold);
        N['wingWrist' + S].rotation.y = s * lerp(0.4 * amp * bend, 2.5, fold);
      }
    }
    if (N.wingShoulderL) {
      const climbing = flying && (cr.vel.y > 1 || hs < 5);
      A.flapAmp = damp(A.flapAmp, flying ? (cr.vel.y < -3 ? 0.12 : climbing ? 0.95 : 0.6) : 0, 4, dt);
      const before = Math.floor(A.flap / (Math.PI * 2));
      A.flap += dt * Math.PI * 2 * (climbing ? 2.4 : 1.7);
      if (Math.floor(A.flap / (Math.PI * 2)) !== before && A.flapAmp > 0.3) sfx('flap', A.flapAmp, cr.pos);
    }
    // Emotes, tricks and specials, blended in (from greybox v22's dog and mount).
    if (A.w > 0.01) {
      const w = A.w, nm = name || A.lastE || '', tt = ea ? ea.t : 99, dur = ea ? ea.dur : 1, sp = cr.id;
      if (name) A.lastE = name;
      const L2 = (node, x, y, z) => { if (!node) return; node.rotation.x = lerp(node.rotation.x, x, w); node.rotation.y = lerp(node.rotation.y, y, w); node.rotation.z = lerp(node.rotation.z, z, w); };
      const env = () => Math.sin(Math.min(1, tt / (isFinite(dur) ? dur : 1)) * Math.PI);
      let tails = 0; while (N['tail' + (tails + 1)]) tails++;
      const sitBase = () => {
        for (const [S, s] of SIDES) {
          L2(N['hip' + S], -0.75, 0, s * 0.1); L2(N['knee' + S], 1.9, 0, 0); L2(N['hock' + S], -1.55, 0, 0); L2(N['hindPaw' + S], 0.4, 0, 0);
          L2(N['shoulder' + S], 0.45, 0, 0); L2(N['elbow' + S], 0, 0, 0); L2(N['wrist' + S], 0, 0, 0);
        }
        L2(N.neck1, 0.3, 0, 0); L2(N.head, 0.2, 0, 0);
      };
      if (['sit', 'pet', 'paw', 'beg', 'groom'].includes(nm)) {
        sitBase();
        if (sp !== 'shiba') { L2(N.tail1, 0.6, 0, 0); for (let i = 2; i <= tails; i++) L2(N['tail' + i], 0.05, 0.22, 0); }   // the tail wraps round the feet
        if (nm === 'pet') { L2(N.neck1, -0.1, 0, 0); L2(N.head, -0.25, 0, 0.15 * Math.sin(t * 3)); for (const [S] of SIDES) L2(N['ear1' + S], -0.5, 0, 0); }
        if (nm === 'paw') { L2(N.shoulderR, -1.2 + 0.15 * Math.sin(t * 5), 0, 0); L2(N.elbowR, -0.4, 0, 0); L2(N.wristR, 0.4, 0, 0); L2(N.head, 0.15, 0, 0.25); }   // a front paw offered, head tilted
        if (nm === 'beg') { for (const [S] of SIDES) { L2(N['shoulder' + S], 0.3, 0, 0); L2(N['elbow' + S], -1.7, 0, 0); L2(N['wrist' + S], 1.2, 0, 0); } L2(N.neck1, 0.65, 0, 0); L2(N.head, 0.35, 0, 0.1 * Math.sin(t * 2)); }   // up tall, paws curled
        if (nm === 'groom') { const lick = Math.sin(t * 7); L2(N.shoulderL, -1.25, 0, 0); L2(N.elbowL, -1.4, 0, 0); L2(N.wristL, 1.0, 0, 0); L2(N.neck1, 0.55, 0, 0); L2(N.neck2, 0.3, 0.2, 0); L2(N.head, 0.45 + 0.12 * lick, 0.15, 0); L2(N.jaw, 0.15 + 0.1 * lick, 0, 0); }
      } else if (nm === 'bark' || nm === 'roar') {
        const o = env();
        L2(N.neck1, -0.4 * o, 0, 0); L2(N.neck2, -0.15 * o, 0, 0); L2(N.head, -0.2 * o, 0, 0); L2(N.jaw, 0.7 * o, 0, 0);
        if (nm === 'roar') { for (const [S] of SIDES) L2(N['ear1' + S], -0.7 * o, 0, 0); for (let i = 2; i <= tails; i++) L2(N['tail' + i], -0.05, 0.35 * Math.sin(t * 9 - i * 0.7) * o, 0); }
      } else if (nm === 'rear') {   // front paws bat the air, hind legs under the body
        for (const [S, s] of SIDES) {
          L2(N['shoulder' + S], -1.2 + 0.55 * Math.sin(t * 6 + s * 1.5), 0, 0); L2(N['elbow' + S], -0.6 + 0.4 * Math.sin(t * 6 + s * 1.5 + 1), 0, 0); L2(N['wrist' + S], 0.9, 0, 0);
          L2(N['hip' + S], 0.55, 0, 0); L2(N['knee' + S], 0.35, 0, 0); L2(N['hock' + S], -0.2, 0, 0);
        }
        L2(N.neck1, 0.45, 0, 0); L2(N.head, 0.2, 0, 0); L2(N.jaw, 0.5 * (0.5 + 0.5 * Math.sin(t * 3)), 0, 0); L2(N.tail1, 0.7, 0, 0);
      } else if (nm === 'lie') {   // the sphinx: front legs forward on the ground, hind legs folded, chin down
        for (const [S, s] of SIDES) {
          L2(N['shoulder' + S], 0.9, 0, 0); L2(N['elbow' + S], -2.4, 0, 0); L2(N['wrist' + S], 0.5, 0, 0);
          L2(N['hip' + S], -1.25, 0, s * 0.22); L2(N['knee' + S], 2.1, 0, 0); L2(N['hock' + S], -1.7, 0, 0); L2(N['hindPaw' + S], 0.4, 0, 0);
        }
        L2(N.neck1, sp === 'shiba' ? 0.25 : -0.1, 0, 0); L2(N.head, sp === 'shiba' ? 0.35 : 0.1, sp === 'shiba' ? 0.3 : 0, 0);
        for (let i = 2; i <= tails; i++) L2(N['tail' + i], 0, 0.2, 0);
      } else if (nm === 'stretch' || nm === 'bow') {   // the play bow: chest down, rear up (a big yawn when it stretches)
        for (const [S] of SIDES) { L2(N['shoulder' + S], -1.15, 0, 0); L2(N['elbow' + S], -0.25, 0, 0); L2(N['wrist' + S], 0.5, 0, 0); L2(N['hip' + S], -0.3, 0, 0); L2(N['knee' + S], 0.05, 0, 0); }
        for (let i = 1; N['spine' + i]; i++) L2(N['spine' + i], -0.07, 0, 0);
        L2(N.neck1, -0.35, 0, 0); L2(N.head, -0.1, 0, 0); L2(N.jaw, nm === 'stretch' ? 0.7 * env() : 0.25 + 0.2 * Math.sin(t * 9), 0, 0);
      } else if (nm === 'shake') {   // wet-dog shake from nose to tail
        const k = Math.max(0, 1 - tt / (isFinite(dur) ? dur : 1.2)), f = t * 30;
        for (let i = 1; N['spine' + i]; i++) L2(N['spine' + i], 0, 0.3 * k * Math.sin(f - i * 0.8), 0.12 * k * Math.sin(f - i * 0.8));
        L2(N.neck1, 0, 0.4 * k * Math.sin(f + 1), 0); L2(N.head, 0, 0.5 * k * Math.sin(f + 2), 0);
        for (const [S, s] of SIDES) L2(N['ear1' + S], 0, 0, s * 0.5 * k * Math.sin(f + s));
        for (let i = 1; i <= tails; i++) L2(N['tail' + i], 0, 0.4 * k * Math.sin(f - i), 0);
      } else if (nm === 'rollover') {   // legs tucked while it rolls
        for (const [S] of SIDES) { L2(N['shoulder' + S], 0.8, 0, 0); L2(N['elbow' + S], -1.6, 0, 0); L2(N['wrist' + S], 1.2, 0, 0); L2(N['hip' + S], -0.9, 0, 0); L2(N['knee' + S], 1.6, 0, 0); L2(N['hock' + S], -1.2, 0, 0); }
        L2(N.neck1, 0.2, 0, 0);
      } else if (nm === 'dead') {   // on its side, legs stiff, tongue out, tail limp
        for (const [S] of SIDES) { L2(N['shoulder' + S], -0.25, 0, 0); L2(N['hip' + S], 0.25, 0, 0); }
        L2(N.neck1, 0.2, 0, 0); L2(N.head, 0.15, 0, 0); L2(N.jaw, 0.3, 0, 0);
        for (let i = 1; i <= Math.min(5, tails); i++) L2(N['tail' + i], 0.3, 0, 0);
      } else if (nm === 'mine') {   // a pose saved in pose mode for this species
        for (const [n, r] of Object.entries(cr.poseData || (gb.character.SAVED && gb.character.SAVED[sp]) || {})) if (N[n]) L2(N[n], r[0], r[1], r[2]);
      }
    }
    gallopFlex(N, A.phase, A.run, A.gait);
    plantCritter(cr, dt, A.ePitch, A.rollZ || 0);
    if (cr.membrane) updateFormMembrane(cr);
  }
  // A wing membrane for a form with the ocelot's wings, rebuilt from its joints every frame.
  function addFormMembrane(cr) {
    cr.membraneTris = [];
    for (const S of ['L', 'R']) {
      const fan = ['wingF1Tip', 'wingF1c', 'wingF2Tip', 'wingF2c', 'wingF3Tip', 'wingF3c'].map((n) => n + S);
      const W = 'wingWrist' + S, E = 'wingElbow' + S, SH = 'wingShoulder' + S, BK = 'spine1';
      for (let i = 0; i < fan.length - 1; i++) cr.membraneTris.push([W, fan[i], fan[i + 1]]);
      cr.membraneTris.push([W, fan[fan.length - 2], E], [E, fan[fan.length - 2], BK], [SH, E, BK]);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(cr.membraneTris.length * 9), 3));
    cr.membrane = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xd9c9a8, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false }));
    cr.membrane.frustumCulled = false;
    cr.membrane.visible = false;
    scene.add(cr.membrane);
  }
  function updateFormMembrane(cr) {
    cr.root.updateMatrixWorld(true);
    const arr = cr.membrane.geometry.attributes.position.array;
    let k = 0;
    for (const tri of cr.membraneTris) for (const n of tri) { const e = cr.N[n].matrixWorld.elements; arr[k++] = e[12]; arr[k++] = e[13]; arr[k++] = e[14]; }
    cr.membrane.geometry.attributes.position.needsUpdate = true;
    cr.membrane.geometry.computeVertexNormals();
  }
