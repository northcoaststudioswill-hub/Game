  /* ---------------------------------------------------------------- POSE (from greybox v22 11-pose)
     Procedural animation: every joint is reset, then idle, walk/run, crouch and air poses are layered on.
     Axis cheat sheet for the rest pose: rotation.x swings a limb forward (negative) or back (positive),
     rotation.y twists, rotation.z raises an arm sideways / curls the fingers. */
  const newAnim = () => ({ phase: 0, gait: 0, run: 0, air: 0, crouch: 0, pelvisH: 1.005 });

  function pose(dt, t) {
    rig.rotation.x = 0;   // only a bar swing tips the whole body
    if (C.attached && C.attached.pose && C.attached.pose(C, dt, t) !== false) return;   // something it holds on to poses it (a ride ...)
    if (RD.on) return poseRagdoll();
    if (P.zip) return poseZip(dt, t);
    if (P.climb) return poseClimb(dt, t);
    if (P.hang) return poseHang(dt, t);
    if (P.pole) return posePole(dt, t);
    if (P.bar) return poseBar(dt, t);
    if (P.wallrun && !anim.inWallRun) return poseWallRun(dt, t);
    if (P.mantle) return poseMantle(dt, t);
    if (P.swim) return poseSwim(dt, t);
    if (P.act && (P.act.type === 'roll' || P.act.type === 'flip')) return poseRoll(dt, t);
    if (P.act && P.act.type === 'slide') return poseSlide(dt, t);
    if (P.act && P.act.type === 'emote') return poseEmote(dt, t);
    if (P.act && P.act.type === 'bonk') return P.act.variant === 'kip' ? poseKipup(dt, t) : P.act.variant === 'kneel' ? poseGetupKneel(dt, t)
      : P.act.front ? poseGetupFront(dt, t) : P.act.heavy ? poseKnockdown(dt, t) : poseStagger(dt, t);
    if (P.act && P.act.type === 'stumble') return poseStumble(dt, t);
    if (P.act && P.act.type === 'wallcatch') return poseWallCatch(dt, t);
    if (P.act && P.act.type === 'dazed') return poseDazed(dt, t);
    if (P.act && POSE_ACTS[P.act.type]) return POSE_ACTS[P.act.type](C, dt, t);   // an act a kit added (netted ...)
    if (P.vault) return poseVault(dt, t);
    if (P.act && P.act.type === 'kick') return poseKick(dt, t);
    if (P.act && P.act.type === 'heroland') return poseHeroLand(dt, t);
    if (P.act && P.act.type === 'skid') return poseSkid(dt, t);
    const sp = Math.hypot(P.vel.x, P.vel.z);
    anim.gait = damp(anim.gait, P.grounded ? clamp(sp / 1.2, 0, 1) : 0, 10, dt);
    anim.run = damp(anim.run, clamp((sp - 3) / 3.5, 0, 1), 6, dt);
    anim.air = damp(anim.air, P.grounded ? 0 : 1, 12, dt);
    anim.crouch = damp(anim.crouch, P.crouch ? 1 : 0, 10, dt);
    anim.land = Math.max(0, (anim.land || 0) - dt * 2.5);
    anim.balance = damp(anim.balance || 0, P.narrow ? (shiftK('tail') > 0.6 ? 0.3 : 1) : 0, 6, dt);   // with the tail balancing, the arms relax
    if (sp > 0.05) anim.phase += dt * Math.PI * 2 * (0.85 + 0.2 * sp);
    const stepIdx = Math.floor(anim.phase / Math.PI);   // one footfall per half stride
    if (stepIdx !== anim.stepIdx && anim.gait > 0.5 && P.grounded) footstep((stepIdx % 2 ? nodes.footL : nodes.footR).getWorldPosition(new T.Vector3()), heroWeight(), anim.run);
    anim.stepIdx = stepIdx;
    const { gait, run, air, phase } = anim;
    const cr = Math.max(anim.crouch, anim.land * 0.85);
    // Walk: short steps, little knee lift, loose arms. Sprint: lean in, high knees, pumping arms.
    const walk = clamp(1 - (sp - 1.4) / 1.6, 0, 1) * gait, sprint = clamp((sp - 6.2) / 1.2, 0, 1) * gait;
    // Lean into turns, forward when speeding up and back when slowing down.
    const turn = Math.atan2(Math.sin(P.yaw - (anim.prevYaw === undefined ? P.yaw : anim.prevYaw)), Math.cos(P.yaw - (anim.prevYaw === undefined ? P.yaw : anim.prevYaw))) / Math.max(dt, 1e-4);
    const accel = (sp - (anim.prevSp || 0)) / Math.max(dt, 1e-4);
    anim.prevYaw = P.yaw; anim.prevSp = sp;
    anim.lean = damp(anim.lean || 0, P.grounded ? clamp(-turn * sp * 0.02, -0.35, 0.35) : 0, 6, dt);
    anim.accLean = damp(anim.accLean || 0, P.grounded ? clamp(accel * 0.025, -0.25, 0.2) : 0, 6, dt);
    anim.airT = P.grounded ? 0 : (anim.airT || 0) + dt;
    anim.brace = P.brace;
    const N = nodes;

    for (const j of jointList) j.rotation.set(0, 0, 0);

    const sw = Math.sin(phase), cw = Math.cos(phase);
    const breath = Math.sin(t * 1.6);
    const rising = clamp(P.vel.y / TUNE.jumpV, -1, 1);

    // Pelvis, the four back joints, neck and head.
    N.pelvis.rotation.set(0.06 * run * gait + 0.12 * sprint + 0.4 * cr - 0.12 * air + anim.accLean + 0.12 * anim.brace,
      -0.14 * sw * gait * (1 - 0.4 * walk), 0.05 * cw * gait + anim.lean);
    for (let i = 1; i <= 4; i++) {
      N['spine' + i].rotation.set(
        0.035 * run * gait + 0.04 * sprint + 0.075 * cr + 0.012 * breath * (i > 1 ? 1 : 0),
        0.075 * sw * gait,
        -0.0125 * cw * gait);
    }
    const lookIdle = 0.18 * Math.sin(t * 0.45) * (1 - gait) * (1 - air);
    N.neck.rotation.set(-0.3 * cr - 0.07 * run * gait, -0.08 * sw * gait + lookIdle * 0.4, 0);
    N.head.rotation.set(-0.3 * cr - 0.07 * run * gait + 0.12 * air * rising, -0.08 * sw * gait + lookIdle * 0.6, 0);
    // The head turns toward where the camera looks, or toward the camera when it is in front of you.
    const cy = C.player === 0 ? cam.yaw : P.yaw + Math.PI, camF = cy + Math.PI;   // only player one follows the camera with her eyes
    let dl = Math.atan2(Math.sin(camF - P.yaw), Math.cos(camF - P.yaw));
    if (Math.abs(dl) > 2.2) dl = Math.atan2(Math.sin(cy - P.yaw), Math.cos(cy - P.yaw));
    let pitchTo = 0;
    const lt = lookTarget();   // something worth looking at nearby wins over the camera
    if (lt) {
      dl = Math.atan2(Math.sin(Math.atan2(lt.x - P.pos.x, lt.z - P.pos.z) - P.yaw), Math.cos(Math.atan2(lt.x - P.pos.x, lt.z - P.pos.z) - P.yaw));
      pitchTo = clamp(Math.atan2(lt.y - (P.visY + 1.6), Math.hypot(lt.x - P.pos.x, lt.z - P.pos.z)), -0.6, 0.6);
    }
    anim.look = damp(anim.look || 0, clamp(dl, -1.1, 1.1) * (1 - 0.7 * gait), 4, dt);
    anim.lookUp = damp(anim.lookUp || 0, pitchTo * (1 - 0.5 * gait), 4, dt);
    N.neck.rotation.y += anim.look * 0.4;
    N.head.rotation.y += anim.look * 0.45;
    N.neck.rotation.x -= anim.lookUp * 0.4;
    N.head.rotation.x -= anim.lookUp * 0.5;

    for (const [S, s] of SIDES) {
      const q = s > 0 ? phase : phase + Math.PI;
      const sn = Math.sin(q), cs = Math.cos(q);

      // Leg: hip, knee, ankle, ball of the foot, toes.
      const A = (0.42 + 0.38 * run) * gait * (1 - 0.4 * cr);
      let thigh = -A * sn - 0.12 * run * gait - 1.15 * cr;
      let knee = 0.08 * gait + (0.75 + 0.75 * run + 0.5 * sprint) * (1 - 0.55 * walk) * gait * Math.pow(Math.max(0, cs), 1.2) + 2.0 * cr;
      thigh -= 0.25 * sprint * Math.max(0, -sn);   // high knees
      const ap = airLegs(s, rising, t);
      thigh = lerp(thigh, ap[0], air);
      knee = lerp(knee, ap[1], air);
      let ankle = clamp(-(thigh + knee) * lerp(0.62, 1, cr), -0.95, 0.7);
      ankle = lerp(ankle, 0.45, air);
      const heelLift = Math.max(0, thigh + knee + ankle);
      const ballBend = lerp(-heelLift * 0.9, 0.25, air);
      N['pelvisSide' + S].rotation.set(thigh * 0.06, 0, s * 0.04 * cs * gait);
      N['hip' + S].rotation.set(thigh, 0, s * (0.02 + 0.06 * cr));
      N['knee' + S].rotation.x = knee;
      N['ankle' + S].rotation.x = ankle;
      N['foot' + S].rotation.x = ballBend;
      for (let i = 1; i <= 5; i++) {
        const wiggle = 0.05 * Math.sin(t * 2.1 + i * 1.3 + s) * (1 - gait);
        N['toe' + i + 'a' + S].rotation.set(ballBend * 0.25 + wiggle, s * (i - 3) * 0.03, 0);
        N['toe' + i + 'b' + S].rotation.x = 0.12 + 0.35 * air + heelLift * 0.2;
      }

      // Arm: collar bone, shoulder, elbow, wrist, then every finger joint. Arms swing against the legs.
      const armA = (0.3 + 0.55 * run + 0.3 * sprint) * gait * (1 - 0.3 * walk);
      const swing = armA * s * sw;
      N['clavicle' + S].rotation.set(0, swing * 0.18, s * (0.03 * breath + 0.25 * air));
      N['scapula' + S].rotation.set(0, swing * 0.15, s * 0.02 * breath);   // the blade glides round the ribs with the swing
      N['shoulder' + S].rotation.set(
        lerp(swing - 0.08 * run * gait - 0.25 * cr + 0.95 * anim.crouch * (1 - gait) - 0.55 * (anim.land || 0), airArm(s, rising, t), air),   // crouched still: arms swing back, loaded to jump
        0,
        s * (0.09 + 0.05 * run * gait + 0.12 * cr + 0.75 * air + anim.balance * (1.25 + 0.12 * Math.sin(t * 2.3 + s))));
      N['elbow' + S].rotation.x = -(0.18 + (0.25 + 0.95 * run + 0.3 * sprint) * gait * (1 - 0.6 * walk) + 0.3 * gait * Math.max(0, -s * sw) + 0.55 * cr + 0.5 * air);
      N['wrist' + S].rotation.set(-0.08, 0, -s * 0.1);
      const curl = 0.22 + 0.95 * run * gait + 0.25 * cr + 0.07 * Math.sin(t * 1.3 + s * 2) + (P.jumpKind === 'high' || P.jumpKind === 'stand' ? 0.8 * air : 0);   // fists in the air
      FINGERS.forEach(([n], i) => {
        const c = curl * (1 + i * 0.1);
        N[n + '1' + S].rotation.set(0, 0, -s * c * 0.9);
        N[n + '2' + S].rotation.z = -s * c * 1.1;
        N[n + '3' + S].rotation.z = -s * c * 0.7;
      });
      N['thumb1' + S].rotation.set(-0.15, 0, -s * (0.2 + curl * 0.35));
      N['thumb2' + S].rotation.x = curl * 0.45;
      N['thumb3' + S].rotation.x = curl * 0.45;
    }
    if (anim.brace > 0.02 && !P.carry) {   // hands flat on the wall (or the crate you are pushing)
      const b = anim.brace;
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(lerp(N['shoulder' + S].rotation.x, -1.45, b), 0, lerp(N['shoulder' + S].rotation.z, s * 0.25, b));
        N['elbow' + S].rotation.x = lerp(N['elbow' + S].rotation.x, -0.4, b);
        N['wrist' + S].rotation.x = 0.9 * b;
        curlFingers(S, s, 0.1);
      }
    }
    if (P.teeter) {   // wobbling at the edge: arms windmill, one foot comes up
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-1.5 + 1.4 * Math.sin(t * 9 + (s > 0 ? 0 : Math.PI)), 0, s * 1.0);
        N['elbow' + S].rotation.x = -0.2;
      }
      N.pelvis.rotation.x += 0.15 * Math.sin(t * 4.5);
      N.hipR.rotation.x = -0.35; N.kneeR.rotation.x = 0.6;
    }
    if (P.carry) {   // arms out front, holding it
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-1.15, 0, s * 0.35);
        N['elbow' + S].rotation.x = -0.55;
        N['wrist' + S].rotation.set(0, 0, 0);
        curlFingers(S, s, 0.4);
      }
    }

    plantFeet(dt);
  }

  // Leg and arm angles in the air, by the kind of jump: [thigh, knee] and the shoulder swing.
  function airLegs(s, rising, t) {
    const lead = s === P.lead;
    if (P.act && P.act.type === 'djump') { const k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI); return [lerp(-0.6, -1.7, k), lerp(0.9, 2.3, k)]; }
    if (anim.airT > 0.8 && P.vel.y < -9) return [-0.6 + 0.6 * Math.sin(t * 10 + s * 1.6), 0.8 + 0.5 * Math.sin(t * 10 + s * 1.6 + 1)];   // flailing
    switch (P.jumpKind) {
      case 'run': return lead ? [-1.1 + 0.2 * rising, 1.0] : [0.45, 1.5];
      case 'long': {   // run in the air, then both legs out front for the landing
        if (rising < -0.4) return [-1.35, 0.35];
        const q = t * 9 + (s > 0 ? 0 : Math.PI);
        return [-0.5 - 0.6 * Math.sin(q), 0.9 + 0.6 * Math.max(0, Math.cos(q))];
      }
      case 'high': {   // pushed out straight at take-off, tucked tight at the top, feet reaching forward to land
        const tk = clamp(1 - Math.abs(rising) * 1.2, 0, 1), reach = clamp(-rising * 1.6 - 0.3, 0, 1);
        return [lerp(-1.3 * tk - 0.2, -1.25, reach), lerp(0.2 + 1.9 * tk, 0.7, reach)];
      }
      default: return [(s > 0 ? -0.8 : -0.2) + 0.25 * rising, s > 0 ? 1.25 : 0.6];
    }
  }
  function airArm(s, rising, t) {
    const lead = s === P.lead;
    if (P.act && P.act.type === 'djump') return -2.4 * Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI) - 0.4;
    if (anim.airT > 0.8 && P.vel.y < -9) return -(t * 12 + (s > 0 ? 0 : Math.PI)) % (Math.PI * 2);   // windmilling
    switch (P.jumpKind) {
      case 'run': return lead ? 0.6 : -0.9;
      case 'long': return rising < -0.4 ? -1.2 : -1.3 + 1.2 * Math.sin(t * 9 + (s > 0 ? Math.PI : 0));
      // The arm-swing jump (after Marey's photographs): arms drive up through take-off, overhead at the top,
      // then swing forward to meet the landing.
      case 'high': return rising > 0 ? lerp(-2.9, -2.4, rising) : lerp(-2.9, -1.2, clamp(-rising * 1.5, 0, 1));
      default: return rising > 0 ? -0.6 - 1.3 * rising : lerp(-1.4, -1.0, clamp(-rising, 0, 1));
    }
  }

  // Ran into something: hands up to the face, rocking back a step.
  function poseStagger(dt, t) {
    const N = nodes, k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.3 * k;
    N.neck.rotation.x = -0.3 * k; N.head.rotation.set(-0.2 * k, 0.2 * Math.sin(t * 20) * k, 0);
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(-1.3 * k, 0, s * 0.2 * k);
      N['elbow' + S].rotation.x = -2.1 * k;
      curlFingers(S, s, 0.3);
    }
    N.hipR.rotation.x = 0.35 * k; N.kneeR.rotation.x = 0.4 * k; N.hipL.rotation.x = -0.2 * k;
    plantFeet(dt);
  }
  // Flat on your back: fall (0-0.45 s), lie there dazed (to 1.4 s), sit up and get to your feet (to 2.4 s).
  function poseKnockdown(dt, t) {
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    let pelvisY;
    if (tt < 0.45) {
      const f = smooth(tt / 0.45);
      N.pelvis.rotation.x = -1.5 * f;
      pelvisY = lerp(1.0, 0.16, f);
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-2.2 * (1 - f) - 0.5, 0, s * (0.5 + 0.8 * f));
        N['elbow' + S].rotation.x = -0.5;
        N['hip' + S].rotation.set(-0.5 * f, 0, s * 0.2 * f);
        N['knee' + S].rotation.x = 0.4 * f;
      }
    } else if (tt < 1.4) {
      N.pelvis.rotation.x = -Math.PI / 2;
      pelvisY = 0.14;
      N.neck.rotation.y = 0.4 * Math.sin(t * 3); N.head.rotation.y = 0.3 * Math.sin(t * 3);   // seeing stars
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(-0.2, 0, s * 1.2);
        N['elbow' + S].rotation.x = -0.3;
        N['hip' + S].rotation.set(0, 0, s * 0.25);
        curlFingers(S, s, 0.2);
      }
    } else {
      const g = clamp((tt - 1.4) / 1.0, 0, 1);
      if (g < 0.5) {   // sit up, knees up, hands behind
        const k = smooth(g / 0.5);
        N.pelvis.rotation.x = lerp(-Math.PI / 2, -0.35, k);
        pelvisY = lerp(0.14, 0.2, k);
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(-1.6 * k, 0, s * 0.15);
          N['knee' + S].rotation.x = 2.1 * k;
          N['shoulder' + S].rotation.set(0.6 * k - 0.2 * (1 - k), 0, s * lerp(1.2, 0.3, k));
          N['elbow' + S].rotation.x = -0.2;
        }
      } else {   // push up to standing
        const k = smooth((g - 0.5) / 0.5);
        N.pelvis.rotation.x = lerp(-0.35, 0, k) + 0.4 * Math.sin(k * Math.PI);
        pelvisY = lerp(0.2, 1.0, k);
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(lerp(-1.6, 0, k), 0, s * 0.15 * (1 - k));
          N['knee' + S].rotation.x = lerp(2.1, 0.05, k);
          N['ankle' + S].rotation.x = -0.4 * Math.sin(k * Math.PI);
          N['shoulder' + S].rotation.set(lerp(0.6, 0, k), 0, s * lerp(0.3, 0.09, k));
        }
      }
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = pelvisY;
    anim.pelvisH = pelvisY;
    blendFromRagdoll(dt);
  }
  // Face down: push up onto your knees, bring a foot forward, stand.
  function poseGetupFront(dt, t) {
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    let pelvisY;
    const a = smooth(clamp((tt - 0.3) / 0.6, 0, 1)), b2 = smooth(clamp((tt - 0.9) / 0.5, 0, 1)), c = smooth(clamp((tt - 1.4) / 0.8, 0, 1));
    N.pelvis.rotation.x = lerp(lerp(Math.PI / 2, 0.25, a), 0, c);
    pelvisY = lerp(lerp(lerp(0.13, 0.5, a), 0.56, b2), 1.0, c);
    N.neck.rotation.x = lerp(-0.6, 0, a);
    for (const [S, s] of SIDES) {
      const front = s > 0;   // the left foot comes forward
      N['shoulder' + S].rotation.set(lerp(lerp(-1.1, -0.3, a), 0, c), 0, s * lerp(0.45, 0.09, a));
      N['elbow' + S].rotation.x = lerp(lerp(-1.5, -0.1, a), -0.18, c);
      N['hip' + S].rotation.x = lerp(front ? lerp(-0.25 * a, -1.5, b2) : -0.25 * a + 0.1 * b2, 0, c);
      N['knee' + S].rotation.x = lerp(lerp(0.1, 1.6, a), 0.05, c);
      N['ankle' + S].rotation.x = front ? lerp(0, 0.1, b2) * (1 - c) : lerp(0.5, 0, c);
      curlFingers(S, s, 0.2);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = pelvisY;
    anim.pelvisH = pelvisY;
    blendFromRagdoll(dt);
  }
  // Speed vault: a hand on the top, legs tucked and swung to the side.
  // On a pole: arms round it, legs gripping, hands sliding as she climbs.
  function posePole(dt, t) {
    const N = nodes, o = P.pole;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw; N.pelvis.position.y = 1.0;
    N.pelvis.rotation.x = -0.15;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-0.9, 0, s * 0.25); N['knee' + S].rotation.x = 1.3; N['ankle' + S].rotation.x = -0.3;
      N['shoulder' + S].rotation.set(-2.2, 0, s * 0.15); N['elbow' + S].rotation.x = -0.6;
    }
    rig.updateMatrixWorld(true);
    const climb = Math.sin(o.y * 4);
    for (const [S, s] of SIDES) {
      reachHand(S, new T.Vector3(o.p.x, P.pos.y + (1.6 + 0.15 * s * climb) * HERO_K, o.p.z), 1);
      curlFingers(S, s, 1.2);
    }
  }
  // Swinging on a bar: arms straight up, the body a pendulum; a little pike on the forward swing.
  function poseBar(dt, t) {
    const N = nodes, o = P.bar;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    rig.rotation.order = 'YXZ';
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.set(-o.th, Math.atan2(o.nx, o.nz), 0); N.pelvis.position.y = 1.0;
    const pike = clamp(o.w * 0.25, -0.6, 0.6);
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(-3.05, 0, s * 0.12); N['elbow' + S].rotation.x = -0.05;
      N['hip' + S].rotation.x = -Math.max(0, pike) * 0.9 + Math.max(0, -pike) * 0.4; N['knee' + S].rotation.x = 0.1 + Math.max(0, -pike) * 0.5;
      N['ankle' + S].rotation.x = 0.5;
    }
    rig.updateMatrixWorld(true);
    const b = o.b, hx = b.alongX ? b.x + o.along : b.x, hz = b.alongX ? b.z : b.z + o.along;
    for (const [S, s] of SIDES) {
      const lat = s * 0.2;
      reachHand(S, new T.Vector3(hx + (b.alongX ? lat : 0), b.y, hz + (b.alongX ? 0 : lat)), 1);
      curlFingers(S, s, 1.3);
    }
  }
  // Hanging from a ledge by the fingertips: arms up, hands on the edge, legs hanging (and swinging a little as she shimmies).
  function poseHang(dt, t) {
    const N = nodes, h = P.hang, sh = Math.sin(h.phase * 2);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw;
    N.pelvis.position.y = 1.0;
    N.pelvis.rotation.set(-0.08, 0, 0.05 * sh);
    N.neck.rotation.x = -0.25; N.head.rotation.x = -0.3;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(0.15 + 0.2 * Math.sin(t * 1.3 + s), 0, s * 0.05 * sh);
      N['knee' + S].rotation.x = 0.25 + 0.15 * Math.sin(t * 1.3 + s + 1);
      N['ankle' + S].rotation.x = 0.4;
      N['shoulder' + S].rotation.set(-2.9, 0, s * 0.18);
      N['elbow' + S].rotation.x = -0.15;
    }
    rig.updateMatrixWorld(true);
    const rx = h.nz, rz = -h.nx;   // along the face (her left)
    for (const [S, s] of SIDES) {   // hands onto the edge, hand over hand while shimmying
      const lat = s * (0.22 + 0.06 * Math.sin(h.phase * 2 + (s > 0 ? 0 : Math.PI)));
      const tgt = new T.Vector3(P.pos.x - h.nx * (TUNE.radius - 0.02) + rx * lat, h.s.y1 + 0.02, P.pos.z - h.nz * (TUNE.radius - 0.02) + rz * lat);
      reachHand(S, tgt, 1);
      N['wrist' + S].rotation.x = 0.6;
      curlFingers(S, s, 1.3);
    }
  }
  // Running along a wall: the normal run, leaning off the wall, the inside arm out for balance.
  function poseWallRun(dt, t) {
    const w = P.wallrun, g = P.grounded;
    anim.inWallRun = true; P.grounded = true;
    try { pose(dt, t); } finally { P.grounded = g; anim.inWallRun = false; }
    rig.rotation.z = 0;
    nodes.pelvis.rotation.z += -w.side * 0.45;
    nodes.spine3.rotation.z += -w.side * 0.12;
    const S = w.side > 0 ? 'L' : 'R', s = S === 'L' ? 1 : -1;
    nodes['shoulder' + S].rotation.set(-0.4, 0, s * 1.3);
  }
  function poseVault(dt, t) {
    const N = nodes, k = clamp(P.vault.t / P.vault.dur, 0, 1), w = Math.sin(k * Math.PI);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    if (P.vault.kong) {   // kong: dive forward onto both hands, legs tucked through, push off
      const plant = clamp(k / 0.45, 0, 1), push = clamp((k - 0.45) / 0.55, 0, 1);
      N.pelvis.rotation.set(1.1 * w, 0, 0);
      for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 * w;
      N.neck.rotation.x = -0.6 * w; N.head.rotation.x = -0.5 * w;
      for (const [S, s] of SIDES) {
        N['shoulder' + S].rotation.set(lerp(-2.2, -0.9, push) * w - 0.3 * (1 - w), 0, s * 0.2);
        N['elbow' + S].rotation.x = -0.1; N['wrist' + S].rotation.x = 1.1 * plant * (1 - push);
        N['hip' + S].rotation.set(-1.9 * w, 0, -s * 0.15); N['knee' + S].rotation.x = 2.1 * w;
        curlFingers(S, s, 0.1);
      }
      rig.position.set(P.pos.x, P.visY, P.pos.z); rig.rotation.y = P.yaw;
      N.pelvis.position.y = lerp(1.0, 0.75, w);
      return;
    }
    N.pelvis.rotation.set(0.35 * w, 0.4 * w, -0.3 * w);
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.05 * w;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-1.3 * w, 0, -0.6 * w);
      N['knee' + S].rotation.x = 1.6 * w;
    }
    N.shoulderL.rotation.set(-0.5 * w, 0, 0.1); N.elbowL.rotation.x = -0.1; N.wristL.rotation.x = 0.9 * w;   // hand on the top
    N.shoulderR.rotation.set(-0.8 * w, 0, -1.0 * w); N.elbowR.rotation.x = -0.4;
    curlFingers('L', 1, 0.1); curlFingers('R', -1, 0.3);
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, 0.85, w);
  }
  // Hero landing: down on the left knee, right foot planted, right fist on the ground, then up.
  function poseHeroLand(dt, t) {
    const N = nodes, k = clamp(P.act.t / P.act.dur, 0, 1), d = k < 0.7 ? 1 : 1 - smooth((k - 0.7) / 0.3);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.set(0.55 * d, 0.15 * d, 0);
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 * d;
    N.neck.rotation.x = lerp(0.3, -0.5, smooth(clamp((k - 0.35) / 0.3, 0, 1))) * d; N.head.rotation.x = -0.2 * d;
    N.hipL.rotation.set(-0.2 * d, 0, 0.1 * d); N.kneeL.rotation.x = 2.2 * d; N.ankleL.rotation.x = 0.6 * d; N.footL.rotation.x = 0.6 * d;   // knee down
    N.hipR.rotation.set(-1.6 * d, 0, -0.15 * d); N.kneeR.rotation.x = 1.9 * d; N.ankleR.rotation.x = -0.2 * d;   // foot planted
    N.shoulderR.rotation.set(-0.9 * d, 0, -0.25 * d); N.elbowR.rotation.x = -0.2 * d; curlFingers('R', -1, 1.4);   // fist down
    N.shoulderL.rotation.set(0.7 * d, 0, 0.55 * d); N.elbowL.rotation.x = -0.5 * d; curlFingers('L', 1, 0.3);   // arm back
    plantFeet(dt);
  }
  // Front kick with the right leg.
  function poseKick(dt, t) {
    const N = nodes, tt = P.act.t;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    const wind = clamp(tt / 0.15, 0, 1), strike = clamp((tt - 0.15) / 0.12, 0, 1), back = clamp((tt - 0.3) / 0.2, 0, 1);
    const hip = lerp(lerp(0, 0.4, wind), -1.6, strike) * (1 - back);
    const knee = lerp(lerp(0, 1.3, wind), 0.1, strike) * (1 - back);
    N.hipR.rotation.x = hip; N.kneeR.rotation.x = knee; N.ankleR.rotation.x = 0.4 * strike * (1 - back);
    N.pelvis.rotation.x = -0.18 * strike * (1 - back);
    N.hipL.rotation.x = 0.1; N.kneeL.rotation.x = 0.15;
    N.shoulderL.rotation.set(-0.6, 0, 0.3); N.shoulderR.rotation.set(0.6 * strike * (1 - back), 0, -0.4);
    N.elbowL.rotation.x = -1.2; N.elbowR.rotation.x = -1.0;
    curlFingers('L', 1, 1); curlFingers('R', -1, 1);
    plantFeet(dt);
  }
  // Skidding to a stop: leaning back, front heel dug in, arms out.
  function poseSkid(dt, t) {
    const N = nodes, k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI * 0.5 + 0.6);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.35 * k;
    N.hipL.rotation.x = -0.7 * k; N.kneeL.rotation.x = 0.15; N.ankleL.rotation.x = -0.35 * k;
    N.hipR.rotation.x = 0.25 * k; N.kneeR.rotation.x = 0.9 * k;
    for (const [S, s] of SIDES) { N['shoulder' + S].rotation.set(-0.4, 0, s * 0.9 * k); N['elbow' + S].rotation.x = -0.4; }
    plantFeet(dt);
  }

  // The nearest thing worth a look: the dog, the ocelot, a creature, or something rolling past.
  const lookPos = new T.Vector3();
  function lookTarget() {
    let best = null, bd = Infinity;
    const fwdX = Math.sin(P.yaw), fwdZ = Math.cos(P.yaw);
    const consider = (x, y, z, range) => {
      const dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.8 || d > range || (dx * fwdX + dz * fwdZ) / d < -0.3) return;
      if (d < bd) { bd = d; best = { x, y, z }; }
    };
    for (const f of LOOKS) f(C, consider);   // the dog, the ocelot, creatures, things rolling past: each says where it is
    for (const o of gb.character.ALL) if (o !== C && !o.off && o.nodes.head) { lookPos.setFromMatrixPosition(o.nodes.head.matrixWorld); consider(lookPos.x, lookPos.y, lookPos.z, 6); }
    return best;
  }

  // Plant whichever foot is lowest on the ground. This is what makes the hips bob and the crouch sink.
  /* Shoulder rhythm, run after every human pose: as an arm rises, part of the lift comes from the shoulder blade
     rotating upward and the collar bone lifting (roughly 1 degree of blade for every 2 at the shoulder socket, as in a
     real shoulder), and a forward reach slides the blade round the ribs. The socket gives up the same amount, so the
     arm ends up where the pose put it. Twisting the wrist is shared with the forearm, where the palm really turns. */
  function shoulderRhythm() {
    if (RD.on || P.form !== 'human') return;
    const N = nodes;
    for (const [S, s] of SIDES) {
      const sh = N['shoulder' + S], sc = N['scapula' + S], cl = N['clavicle' + S];
      const abd = Math.max(0, sh.rotation.z * s), flex = Math.max(0, -sh.rotation.x);
      const up = 0.33 * abd, lift = 0.12 * Math.max(0, abd - 1.3);
      sc.rotation.z += s * up; cl.rotation.z += s * lift; sh.rotation.z -= s * (up + lift);
      const fwd = 0.25 * Math.min(flex, 1.6);
      sc.rotation.y -= s * fwd * 0.6; sc.rotation.z += s * 0.15 * Math.max(0, flex - 1.2);
      sh.rotation.z -= s * 0.15 * Math.max(0, flex - 1.2);
      const fa = N['forearm' + S], wr = N['wrist' + S];
      fa.rotation.y += wr.rotation.y * 0.7; wr.rotation.y *= 0.3;
    }
  }

  function plantFeet(dt, lift) {
    const N = nodes;
    rig.position.set(P.pos.x, 0, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = 0;
    rig.updateMatrixWorld(true);
    let low = Infinity;
    for (const p of solePoints) low = Math.min(low, p.matrixWorld.elements[13]);
    anim.pelvisH = damp(anim.pelvisH, (SOLE - low) / RIG_SCALE, 30, dt);   // world height -> the rig's own units
    N.pelvis.position.y = anim.pelvisH + (lift || 0);
    rig.position.y = P.visY;
  }

  // Forward roll on the ground, front flip in the air: tuck into a ball and turn a full circle.
  function poseRoll(dt, t) {
    const N = nodes, a = P.act, k = clamp(a.t / a.dur, 0, 1);
    const ease = k * k * (3 - 2 * k), tuck = Math.pow(Math.sin(k * Math.PI), 0.6);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = ease * Math.PI * 2;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.3 * tuck;
    N.neck.rotation.x = 0.6 * tuck; N.head.rotation.x = 0.3 * tuck;
    for (const [S, s] of SIDES) {
      N['hip' + S].rotation.set(-1.9 * tuck, 0, s * 0.15 * tuck);
      N['knee' + S].rotation.x = 2.3 * tuck;
      N['ankle' + S].rotation.x = 0.5 * tuck;
      N['shoulder' + S].rotation.set(-1.3 * tuck, 0, s * 0.25 * tuck);
      N['elbow' + S].rotation.x = -1.7 * tuck;
      curlFingers(S, s, tuck);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, a.type === 'roll' ? 0.5 : 0.9, tuck);
  }

  // Baseball slide: lean back, lead leg out straight, trailing leg folded under.
  function poseSlide(dt, t) {
    const N = nodes, k = clamp(P.act.t / P.act.dur, 0, 1), w = Math.min(1, k * 6) * Math.min(1, (1 - k) * 5);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.75 * w;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 * w;
    N.neck.rotation.x = 0.35 * w;
    N.hipL.rotation.x = -0.85 * w; N.kneeL.rotation.x = 0.1 * w; N.ankleL.rotation.x = 0.3 * w;
    N.hipR.rotation.x = -0.15 * w; N.kneeR.rotation.x = 1.9 * w; N.ankleR.rotation.x = 0.5 * w;
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(0.6 * w, 0, s * 0.5 * w);
      N['elbow' + S].rotation.x = -0.3 * w;
      curlFingers(S, s, 0.3);
    }
    if (P.act.hill) {   // sledding down a hill: sat back, both feet forward, arms out for balance, leaning into the turn
      const v = Math.hypot(P.vel.x, P.vel.z) || 1, h = Math.atan2(P.vel.x, P.vel.z), dh = Math.atan2(Math.sin(h - (P.act.lastH === undefined ? h : P.act.lastH)), Math.cos(h - (P.act.lastH === undefined ? h : P.act.lastH)));
      P.act.lastH = h; P.act.lean = damp(P.act.lean || 0, clamp(dh / Math.max(dt, 1e-3) * 0.25, -0.5, 0.5), 6, dt);
      N.hipR.rotation.x = -0.8; N.kneeR.rotation.x = 0.25; N.ankleR.rotation.x = 0.3;
      for (const [S, s] of SIDES) { N['shoulder' + S].rotation.set(0.2, 0, s * (1.1 + 0.25 * Math.sin(t * 9 + s) * Math.min(1, v / 10))); N['elbow' + S].rotation.x = -0.2; }
      N.spine2.rotation.z = -P.act.lean; N.neck.rotation.z = P.act.lean * 0.5;
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, 0.42, w);
  }

  // Emotes and idle fidgets. Each starts from the relaxed standing pose and blends in and out.
  function poseEmote(dt, t) {
    const N = nodes, e = P.act, tt = e.t, d = EMOTE_DUR[e.name] || Infinity;
    const w = Math.min(1, tt * 3) * Math.min(1, (d - tt) * 3);
    const breath = Math.sin(t * 1.6);
    let seated = 0, lift = 0;   // seated: a fixed pelvis height instead of standing on the feet
    for (const j of jointList) j.rotation.set(0, 0, 0);
    for (const [S, s] of SIDES) { N['shoulder' + S].rotation.z = s * 0.09; N['elbow' + S].rotation.x = -0.18; curlFingers(S, s, 0.25); }
    N.spine2.rotation.x = 0.012 * breath;
    switch (e.name) {
      case 'wave':
        N.clavicleR.rotation.z = -0.2;
        N.shoulderR.rotation.set(-0.25, 0, -2.55);
        N.elbowR.rotation.x = -0.35 - 0.45 * (0.5 + 0.5 * Math.sin(tt * 11));
        N.wristR.rotation.z = 0.2 * Math.sin(tt * 11);
        curlFingers('R', -1, 0.05);
        N.neck.rotation.y = -0.15; N.head.rotation.z = -0.12;
        break;
      case 'cheer': {
        const hop = Math.max(0, Math.sin(tt * 7));
        lift = 0.16 * hop;
        for (const [S, s] of SIDES) {
          N['clavicle' + S].rotation.z = s * 0.25;
          N['shoulder' + S].rotation.set(-0.3, 0, s * 2.75);
          N['elbow' + S].rotation.x = -0.35;
          curlFingers(S, s, 1.2);
          N['knee' + S].rotation.x = 0.25 * (1 - hop);
          N['ankle' + S].rotation.x = 0.5 * hop;
        }
        N.head.rotation.x = -0.35;
        break;
      }
      case 'dance': {
        const b = tt * Math.PI * 4, sway = Math.sin(b / 2), bob = Math.abs(Math.sin(b));   // two beats a second
        N.pelvis.rotation.set(0.05, 0.3 * sway, 0.12 * sway);
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.set(0.02, -0.06 * sway, -0.05 * sway);
        N.neck.rotation.set(0.15 * Math.sin(b), 0, 0.1 * sway);
        for (const [S, s] of SIDES) {
          const ph = s > 0 ? sway : -sway;
          N['hip' + S].rotation.set(-0.3 - 0.2 * bob, 0, s * 0.12);
          N['knee' + S].rotation.x = 0.55 + 0.35 * bob;
          N['ankle' + S].rotation.x = -0.25 - 0.15 * bob;
          N['shoulder' + S].rotation.set(-1.0 - 0.9 * ph, 0, s * 0.45);
          N['elbow' + S].rotation.x = -1.5 + 0.4 * ph;
          curlFingers(S, s, 0.9);
        }
        break;
      }
      case 'point':
        N.shoulderR.rotation.set(-1.5, 0, -0.05);
        N.elbowR.rotation.x = -0.05;
        curlFingers('R', -1, 1.2);
        N.index1R.rotation.set(0, 0, 0); N.index2R.rotation.z = 0; N.index3R.rotation.z = 0;
        N.shoulderL.rotation.set(0.25, -0.6, 0.75); N.elbowL.rotation.x = -1.6;   // other hand on the hip
        N.pelvis.rotation.y = 0.1;
        break;
      case 'bow': {
        const a = Math.sin(Math.min(1, tt / d) * Math.PI);
        N.pelvis.rotation.x = 0.35 * a;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.18 * a;
        N.neck.rotation.x = 0.25 * a;
        N.hipL.rotation.x = -0.35 * a; N.hipR.rotation.x = -0.35 * a;   // keeps the legs upright under the tipped pelvis
        N.shoulderR.rotation.set(-0.7, 0.6, -0.2); N.elbowR.rotation.x = -1.7;   // hand across the belly
        N.shoulderL.rotation.set(0.45, 0, 0.15); N.elbowL.rotation.x = -1.2;    // hand behind the back
        break;
      }
      case 'sit':   // cross-legged on the floor
        seated = 0.17;
        N.pelvis.rotation.x = -0.1;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.06;
        N.neck.rotation.x = 0.05 + 0.02 * breath;
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(-1.45, -s * 0.45, s * 0.85);
          N['knee' + S].rotation.x = 2.35;
          N['ankle' + S].rotation.x = 0.4;
          N['shoulder' + S].rotation.set(-0.55, 0, s * 0.3);
          N['elbow' + S].rotation.x = -0.55;
          N['wrist' + S].rotation.x = 0.3;
          curlFingers(S, s, 0.4);
        }
        break;
      case 'lie':   // on the back, hands behind the head, one knee up
        seated = 0.13;
        N.pelvis.rotation.x = -Math.PI / 2;
        N.spine1.rotation.x = -0.02 * breath;
        N.neck.rotation.x = 0.35;
        for (const [S, s] of SIDES) {
          N['shoulder' + S].rotation.set(-0.2, 0, s * 2.7);
          N['elbow' + S].rotation.x = -2.3;
          curlFingers(S, s, 0.3);
        }
        N.hipR.rotation.x = -0.9; N.kneeR.rotation.x = 1.7; N.ankleR.rotation.x = -0.4;
        N.ankleL.rotation.x = 0.5;
        break;
      case 'tpose':   // every joint at zero, arms straight out: the rig's reference pose
        for (const [S, s] of SIDES) {
          N['shoulder' + S].rotation.z = s * Math.PI / 2;
          N['elbow' + S].rotation.x = 0;
          curlFingers(S, s, 0);
        }
        N.spine2.rotation.x = 0;
        break;
      case 'stretch':
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = -0.05;
        N.neck.rotation.x = -0.3;
        lift = 0.04;
        for (const [S, s] of SIDES) {
          N['shoulder' + S].rotation.set(-2.9, 0, s * 0.3);
          N['elbow' + S].rotation.x = -0.3;
          N['ankle' + S].rotation.x = 0.35;
          curlFingers(S, s, 0.6);
        }
        break;
      case 'lookHand':
        N.shoulderR.rotation.set(-1.1, 0, -0.2);
        N.elbowR.rotation.x = -1.6;
        curlFingers('R', -1, 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(tt * 3)));
        N.neck.rotation.set(0.2, -0.25, 0); N.head.rotation.x = 0.45;
        break;
      case 'mine':
        for (const [n, r] of Object.entries((C && C.poseData) || SAVED.human || {})) if (N[n]) N[n].rotation.set(r[0], r[1], r[2]);   // a pose given to this character (kit.strikePose), else the one saved in pose mode
        break;
      case 'pet': {   // squat down and stroke the dog's head
        const stroke = Math.sin(tt * 6);
        N.pelvis.rotation.x = 0.25;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.1;
        N.neck.rotation.x = 0.3;
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.set(-1.75, 0, s * 0.25); N['knee' + S].rotation.x = 2.35; N['ankle' + S].rotation.x = -0.75;
        }
        N.shoulderR.rotation.set(-1.05 + 0.12 * stroke, 0, -0.15); N.elbowR.rotation.x = -0.35; N.wristR.rotation.x = 0.4;
        curlFingers('R', -1, 0.15);
        N.shoulderL.rotation.set(-0.5, 0, 0.3); N.elbowL.rotation.x = -1.2;   // forearm resting on the knee
        break;
      }
      case 'throw': {   // overarm throw: arm back, then whip forward
        const k = clamp(tt / d, 0, 1), a = k < 0.35 ? k / 0.35 : 1 - (k - 0.35) / 0.65;
        N.pelvis.rotation.y = 0.4 * (1 - 2 * k);
        N.spine3.rotation.y = 0.3 * (1 - 2 * k);
        N.shoulderR.rotation.set(lerp(-0.4, -2.7, a), 0, -0.4); N.elbowR.rotation.x = -1.4 * a - 0.2;
        N.shoulderL.rotation.set(-0.9 * a, 0, 0.4);
        N.hipL.rotation.x = -0.35; N.kneeL.rotation.x = 0.2; N.hipR.rotation.x = 0.2;
        curlFingers('R', -1, 0.9 * a);
        break;
      }
      case 'pant': {   // hands on knees, getting your breath back
        const br = Math.sin(t * 7);
        N.pelvis.rotation.x = 0.5;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.12 + 0.03 * br;
        N.neck.rotation.x = -0.35; N.head.rotation.x = -0.2;
        for (const [S, s] of SIDES) {
          N['hip' + S].rotation.x = -0.5; N['knee' + S].rotation.x = 0.45; N['ankle' + S].rotation.x = -0.1;
          N['shoulder' + S].rotation.set(-0.95, 0, s * 0.2); N['elbow' + S].rotation.x = -0.2; curlFingers(S, s, 0.5);
        }
        break;
      }
      case 'fan': {   // after a long-exposure photo of a fan dancer: wide open, one arm overhead, a hand behind the head, turning
        const KEYS = [
          { pelvis: [0, 0.5, 0], spine3: [-0.08, 0.15, 0], neck: [0.1, 0.2, 0.1], shoulderL: [0.15, 0, 1.55], shoulderR: [0.15, 0, -1.4], elbowL: [-0.1, 0, 0], elbowR: [-0.2, 0, 0],
            wristL: [0, 0, 0.4], wristR: [0, 0, -0.5], hipL: [0.35, 0, 0.1], kneeL: [0.4, 0, 0], ankleL: [0.5, 0, 0], hipR: [-0.1, 0, -0.05], kneeR: [0.15, 0, 0] },
          { pelvis: [0, -0.15, 0], spine3: [-0.2, -0.1, 0], neck: [-0.45, 0, 0], shoulderR: [-0.2, 0, -2.95], elbowR: [-0.05, 0, 0], wristR: [0.3, 0, 0],
            shoulderL: [0.5, 0, 0.7], elbowL: [-0.3, 0, 0], wristL: [0, 0, 0.6], hipL: [-0.2, 0, 0], kneeL: [0.6, 0, 0], ankleL: [0.7, 0, 0], ankleR: [0.6, 0, 0] },
          { pelvis: [0, -0.55, 0], spine3: [0.06, -0.2, 0.08], neck: [0.2, -0.3, -0.15], shoulderL: [-0.6, 0, 2.5], elbowL: [-2.3, 0, 0], wristL: [0.3, 0, 0],
            shoulderR: [-0.1, 0.2, -1.35], elbowR: [-0.25, 0, 0], wristR: [0, 0, -0.7], hipR: [0.3, 0, -0.1], kneeR: [0.35, 0, 0], ankleR: [0.4, 0, 0], kneeL: [0.2, 0, 0] }];
        const u = tt / 1.8, i0 = Math.floor(u) % 3, i1 = (i0 + 1) % 3, f = smooth(u - Math.floor(u));
        const names = new Set(Object.keys(KEYS[0]).concat(Object.keys(KEYS[1]), Object.keys(KEYS[2])));
        for (const n of names) {
          const a = KEYS[i0][n] || [0, 0, 0], b = KEYS[i1][n] || [0, 0, 0];
          N[n].rotation.set(lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f));
        }
        for (const [S, s] of SIDES) { curlFingers(S, s, 0.15); FINGERS.forEach(([n], k) => { N[n + '1' + S].rotation.z = s * (k - 1.5) * 0.12; }); }   // fingers fanned
        break;
      }
      case 'lounge':   // after a druid lounging in a tree: leaning back on one elbow, a hand behind the head, one knee up
        seated = 0.2;
        N.pelvis.rotation.x = -0.6;
        N.spine2.rotation.x = 0.05 + 0.015 * breath; N.spine4.rotation.x = 0.1;
        N.neck.rotation.set(0.4, 0.25, 0.12);
        N.shoulderR.rotation.set(-0.3, 0, -2.6); N.elbowR.rotation.x = -2.3; curlFingers('R', -1, 0.3);   // hand behind the head
        N.shoulderL.rotation.set(0.75, 0, 0.35); N.elbowL.rotation.x = -0.9; N.wristL.rotation.x = -0.9; curlFingers('L', 1, 0.1);   // propped on the elbow
        N.hipL.rotation.set(-1.75, 0, 0.15); N.kneeL.rotation.x = 2.0; N.ankleL.rotation.x = -0.2;   // knee up
        N.hipR.rotation.set(-1.0, 0.1, -0.05); N.kneeR.rotation.x = 0.25 + 0.06 * Math.sin(t * 0.8); N.ankleR.rotation.x = 0.35;   // the other leg out, idly moving
        break;
      case 'command': {   // after a druid calling on nature: one arm thrust out, palm open, fingers clawed and spread, body twisting into it
        const k = smooth(clamp(tt / 0.3, 0, 1)), shake = 0.03 * Math.sin(tt * 47) * k;
        N.pelvis.rotation.y = -0.25 * k;
        for (let i = 1; i <= 4; i++) N['spine' + i].rotation.y = -0.1 * k;
        N.neck.rotation.y = -0.15 * k; N.head.rotation.x = -0.1 * k;
        N.clavicleR.rotation.y = 0.2 * k;
        N.shoulderR.rotation.set(-1.45 * k, 0, -0.35 * k); N.elbowR.rotation.x = -0.12 * k; N.wristR.rotation.set(-0.9 * k + shake, 0, 0);
        N.forearmR.rotation.y = 0.9 * k;   // palm turned out
        N.shoulderL.rotation.set(0.6 * k, 0, 0.55 * k); N.elbowL.rotation.x = -0.9 * k; N.wristL.rotation.x = -0.6 * k;
        for (const [S, s] of SIDES) {
          curlFingers(S, s, S === 'R' ? 0.7 * k : 0.5 * k);
          FINGERS.forEach(([n], j) => { N[n + '1' + S].rotation.z = s * (j - 1.5) * 0.25 * k; N[n + '1' + S].rotation.x = -0.35 * k; });
          N['hip' + S].rotation.set(-0.15 * k, 0, s * 0.18 * k); N['knee' + S].rotation.x = 0.3 * k;
        }
        lift = -0.04 * k;
        break;
      }
      case 'shoulders': {   // a slow shoulder roll: up, back, down, forward, twice
        const a = tt / d * Math.PI * 4, k = Math.sin(Math.min(1, tt / d) * Math.PI);
        for (const [S, s] of SIDES) {
          N['clavicle' + S].rotation.set(0, -s * 0.22 * Math.cos(a) * k, s * 0.3 * Math.max(0, Math.sin(a)) * k);   // forward and back, up
          N['scapula' + S].rotation.set(0.25 * Math.sin(a) * k, s * 0.3 * Math.cos(a) * k, -s * 0.15 * Math.sin(a) * k);
          N['shoulder' + S].rotation.set(0.05, 0, s * 0.08);
          N['elbow' + S].rotation.x = -0.15;
          curlFingers(S, s, 0.3);
        }
        N.neck.rotation.x = 0.1 * Math.sin(a) * k; N.head.rotation.x = -0.05 * Math.sin(a) * k;
        N.spine4.rotation.x = -0.06 * Math.cos(a) * k;
        break;
      }
      case 'shrug': {
        const k = Math.sin(Math.min(1, tt / d) * Math.PI);
        for (const [S, s] of SIDES) {
          N['clavicle' + S].rotation.z = s * 0.35 * k;
          N['scapula' + S].rotation.set(-0.15 * k, s * 0.2 * k, -s * 0.15 * k);   // blades ride up and in
          N['shoulder' + S].rotation.set(-0.3, 0, s * 0.35);
          N['elbow' + S].rotation.x = -1.5;
          N['wrist' + S].rotation.y = -s * 0.8;
          curlFingers(S, s, 0.1);
        }
        N.head.rotation.z = 0.15 * k; N.neck.rotation.x = -0.1;
        break;
      }
      case 'fold': {   // arms folded, weight on one hip, a slow look about
        for (const [S, s] of SIDES) {
          N['shoulder' + S].rotation.set(s > 0 ? -0.35 : -0.5, -s * 1.1, s * 0.15);   // forearms cross, one over the other
          N['elbow' + S].rotation.x = -2.0;
          curlFingers(S, s, 0.6);
        }
        N.pelvis.rotation.z = 0.06; N.hipL.rotation.z = -0.04; N.kneeR.rotation.x = 0.18;
        N.neck.rotation.y = 0.25 * Math.sin(tt * 0.6); N.head.rotation.x = 0.04;
        break;
      }
      case 'hips': {   // hands on the hips, taking the place in
        const a = Math.sin(Math.min(1, tt / d) * Math.PI * 2);
        for (const [S, s] of SIDES) {
          N['shoulder' + S].rotation.set(0.6, -s * 0.6, s * 0.6);   // elbows out, backs of the hands at the waist
          N['elbow' + S].rotation.x = -1.25;
          curlFingers(S, s, 0.9);
        }
        N.spine4.rotation.x = -0.05; N.neck.rotation.y = 0.45 * a; N.spine2.rotation.y = 0.1 * a;
        break;
      }
      case 'settle': {   // weight onto the other leg and a look round
        const k = Math.sin(Math.min(1, tt / d) * Math.PI), a = Math.sin(Math.min(1, tt / d) * Math.PI * 2);
        N.pelvis.rotation.z = -0.08 * k; N.hipR.rotation.z = 0.06 * k; N.kneeL.rotation.x = 0.25 * k; N.spine3.rotation.z = 0.05 * k;
        N.neck.rotation.y = -0.55 * a; N.spine2.rotation.y = -0.12 * a;
        break;
      }
    }
    if (w < 1) for (const j of jointList) { j.rotation.x *= w; j.rotation.y *= w; j.rotation.z *= w; }
    if (seated) {
      rig.position.set(P.pos.x, P.visY, P.pos.z);
      rig.rotation.y = P.yaw;
      N.pelvis.position.y = lerp(anim.pelvisH, seated, w);
    } else plantFeet(dt, lift * w);
  }

  function curlFingers(S, s, curl) {
    const N = nodes;
    FINGERS.forEach(([n], i) => {
      const c = curl * (1 + i * 0.1);
      N[n + '1' + S].rotation.set(0, 0, -s * c * 0.9);
      N[n + '2' + S].rotation.z = -s * c * 1.1;
      N[n + '3' + S].rotation.z = -s * c * 0.7;
    });
    N['thumb1' + S].rotation.set(-0.15, 0, -s * (0.2 + curl * 0.35));
    N['thumb2' + S].rotation.x = curl * 0.45;
    N['thumb3' + S].rotation.x = curl * 0.45;
  }

  // Treading water when still; front crawl when moving.
  function poseSwim(dt, t) {
    const N = nodes, sp = Math.hypot(P.vel.x, P.vel.y, P.vel.z);
    anim.swimMove = damp(anim.swimMove || 0, clamp(sp / 1.4, 0, 1), 4, dt);
    anim.phase += dt * Math.PI * 2 * 0.55;
    const m = anim.swimMove, crawl = m > 0.5, ph = anim.phase, tr = t * 2.4;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.set(lerp(0.15, 1.35, m) + clamp(-P.vel.y * 0.25, -0.4, 0.5) * m, 0.12 * Math.sin(ph) * m, 0);   // nose down to dive
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.set(lerp(0.02, -0.06, m), 0.05 * Math.sin(ph) * m, 0);
    N.neck.rotation.x = lerp(-0.12, -0.75, m);
    N.head.rotation.x = lerp(-0.1, -0.35, m);
    for (const [S, s] of SIDES) {
      const a = ph + (s > 0 ? 0 : Math.PI);
      if (crawl) {   // each arm turns a full circle, half a turn behind the other
        N['shoulder' + S].rotation.set(-a, 0, s * 0.15);
        N['elbow' + S].rotation.x = -0.3 - 0.6 * Math.max(0, Math.sin(a));
        N['hip' + S].rotation.x = 0.3 * Math.sin(ph * 3 + s * 1.5);
        N['knee' + S].rotation.x = 0.2 + 0.25 * Math.max(0, Math.sin(ph * 3 + s * 1.5));
        N['ankle' + S].rotation.x = 0.7;
      } else {       // sculling hands, slow cycling legs
        N['shoulder' + S].rotation.set(-0.35 + 0.15 * Math.sin(tr), 0.35 * s * Math.sin(tr), s * 0.85);
        N['elbow' + S].rotation.x = -0.9;
        N['wrist' + S].rotation.set(0, 0, -s * 0.3 * Math.sin(tr));
        N['hip' + S].rotation.x = -0.45 + 0.35 * Math.sin(tr * 0.6 + s * 1.6);
        N['knee' + S].rotation.x = 0.9 + 0.4 * Math.cos(tr * 0.6 + s * 1.6);
        N['ankle' + S].rotation.x = 0.3;
      }
      curlFingers(S, s, 0.15);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(1.0, 1.2, m);
  }

  // Hanging from a zipline: both hands on the handle, legs swinging with the speed.
  function poseZip(dt, t) {
    const N = nodes, v = P.zip.v, sw = Math.sin(t * 2.2);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = 0.06 * sw - 0.02 * v;
    for (const [S, s] of SIDES) {
      N['clavicle' + S].rotation.z = s * 0.2;
      N['shoulder' + S].rotation.set(-3.0, 0, s * 0.12);
      N['elbow' + S].rotation.x = -0.15;
      curlFingers(S, s, 1.2);
      N['hip' + S].rotation.x = -0.35 - 0.02 * v - 0.15 * sw * (s > 0 ? 1 : 0.7);
      N['knee' + S].rotation.x = 0.45 + 0.1 * sw;
      N['ankle' + S].rotation.x = 0.4;
    }
    N.neck.rotation.x = -0.15;
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = 1.0;
  }

  // On a climbing wall: hands reach up in turn, feet step up, body close to the wall.
  function poseClimb(dt, t) {
    const N = nodes, ph = P.climb.phase;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = -0.12;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.04;
    N.neck.rotation.x = -0.25; N.head.rotation.x = -0.25;
    for (const [S, s] of SIDES) {
      const a = ph + (s > 0 ? 0 : Math.PI), reachUp = 0.5 + 0.5 * Math.sin(a);
      N['clavicle' + S].rotation.z = s * 0.15 * reachUp;
      N['shoulder' + S].rotation.set(-2.3 - 0.5 * reachUp, 0, s * 0.35);
      N['elbow' + S].rotation.x = -1.1 + 0.8 * reachUp;
      N['wrist' + S].rotation.x = -0.3;
      N['hip' + S].rotation.set(-0.35 - 0.7 * (1 - reachUp), 0, s * 0.25);
      N['knee' + S].rotation.x = 0.5 + 1.0 * (1 - reachUp);
      N['ankle' + S].rotation.x = -0.25;
      curlFingers(S, s, 0.9);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = 0.98;
  }

  // Pulling up onto a ledge: arms push down, a knee comes up onto the edge.
  function poseMantle(dt, t) {
    const N = nodes, k = P.mantle.t, push = Math.sin(Math.min(1, k * 1.3) * Math.PI);
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = 0.5 * push;
    N.neck.rotation.x = -0.3 * push;
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(lerp(-2.6, -0.4, k), 0, s * 0.3);
      N['elbow' + S].rotation.x = -1.2 * push;
      N['hip' + S].rotation.x = s > 0 ? -1.4 * push : -0.3 * push;
      N['knee' + S].rotation.x = s > 0 ? 1.8 * push : 0.6 * push;
      curlFingers(S, s, 0.7);
    }
    rig.position.set(P.pos.x, P.visY, P.pos.z);
    rig.rotation.y = P.yaw;
    N.pelvis.position.y = lerp(0.95, 1.0, k);
  }

  // Sitting astride the mount's back, leaning in with speed and in flight.

  // Two-bone reach: turn the shoulder and elbow so the hand gets to a point (poles, bars, ledges, held items).
  const vI = new T.Vector3(), vJ = new T.Vector3(), vK = new T.Vector3(), qI = new T.Quaternion(), qJ = new T.Quaternion();
  function reachHand(S, target, w) {
    if (w <= 0.001) return;
    const chain = [nodes['elbow' + S], nodes['shoulder' + S]], eff = nodes['hand' + S];
    const before = chain.map((j) => j.quaternion.clone());
    for (let k = 0; k < 6; k++) {
      for (const j of chain) {
        j.updateMatrixWorld(true);
        const jp = j.getWorldPosition(vI), ep = eff.getWorldPosition(vJ.clone());
        const a = ep.sub(jp).normalize(), b = vK.subVectors(target, jp).normalize();
        if (a.dot(b) > 0.9999) continue;
        const dq = qI.setFromUnitVectors(a, b);
        const wq = j.getWorldQuaternion(qJ.clone());
        const pq = j.parent.getWorldQuaternion(new T.Quaternion()).invert();
        j.quaternion.copy(pq.multiply(dq.multiply(wq)));
      }
    }
    if (w < 1) chain.forEach((j, i) => j.quaternion.copy(before[i].slerp(j.quaternion.clone(), w)));
    chain[1].updateMatrixWorld(true);
  }
