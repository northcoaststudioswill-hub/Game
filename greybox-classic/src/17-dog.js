  /* ---------------------------------------------------------------- DOG
     The Shiba Inu from creatures.js, as a companion. It follows you (and runs under the ocelot when you ride),
     jumps small obstacles, swims, fetches the ball, sits and lies down when you stop, barks, wags, and plays
     when you dance. Press ride / pet next to it to pet it. */
  const SHIBA = window.CREATURES.find((c) => c.id === 'shiba');
  const DG = { walk: 1.6, trot: 4.2, run: 8.5, radius: 0.28, height: 0.55, step: 0.3, jumpV: 5.6, gravity: 18, floatDepth: 0.3, pivot: 0.4 };
  const DOG = { pos: new T.Vector3(2, 0, 3), vel: new T.Vector3(), yaw: Math.PI, grounded: true, state: 'land', visY: 0,
                mode: 'follow', act: null, idleT: 0, stuckT: 0, fetchT: 0, wet: false, barkT: 6, aboard: false, trick: -1 };
  // Tricks on command (V / Y / Dog trick). Sit and down hold until you walk away; the rest play once.
  const TRICKS = ['sit', 'lie', 'paw', 'beg', 'rollover', 'dead', 'spin'];
  const TRICK_LABEL = { sit: 'Sit', lie: 'Down', paw: 'Paw', beg: 'Beg', rollover: 'Roll over', dead: 'Play dead', spin: 'Spin' };
  const TRICK_DUR = { paw: 2.5, beg: 3, rollover: 1.4, dead: 4, spin: 1.4 };
  // mode: 'follow' | 'fetch' (running to the ball) | 'return' (bringing it back)
  const dogRoot = new T.Group();
  dogRoot.rotation.order = 'YXZ';
  const dogBody = new T.Group();
  dogRoot.add(dogBody);
  scene.add(dogRoot);
  const DN = {}, dogJoints = [];
  const DOG_JOINTS = SHIBA.defs.filter((d) => !d.end).length;

  // Builds a creature skeleton from creatures.js: joint balls coloured by side, tapered bones, a block skull.
  function buildCreature(c, parent, N, joints, boneColor) {
    const boneMat = new T.MeshStandardMaterial({ color: boneColor, roughness: 0.6 });
    const jm = {
      '0': new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 }),
      '1': new T.MeshStandardMaterial({ color: 0x3d95ff, roughness: 0.45 }),
      '-1': new T.MeshStandardMaterial({ color: 0xff5a52, roughness: 0.45 })
    };
    const ball = new T.SphereGeometry(1, 12, 8), bone = new T.CylinderGeometry(0.55, 1, 1, 6), up = new T.Vector3(0, 1, 0);
    const byName = {};
    for (const d of c.defs) {
      byName[d.name] = d;
      const g = new T.Group();
      g.name = d.name;
      g.position.fromArray(d.p);
      (d.parent ? N[d.parent] : parent).add(g);
      N[d.name] = g;
      if (!d.end) {
        const m = new T.Mesh(ball, jm[d.side]);
        m.scale.setScalar(d.r); m.castShadow = true;
        g.add(m); joints.push(g);
      }
      if (d.parent) {
        const v = new T.Vector3().fromArray(d.p), len = v.length(), pr = byName[d.parent].r * 0.72;
        const b = new T.Mesh(bone, boneMat);
        b.scale.set(pr, len, pr);
        b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(up, v.normalize());
        b.castShadow = true;
        N[d.parent].add(b);
      }
    }
    for (const m of window.addCreatureShapes(T, c, N, boneMat)) m.castShadow = true;
  }
  buildCreature(SHIBA, dogBody, DN, dogJoints, 0xe7b47c);

  // The ball: in your hand, flying, resting on the ground (or floating), or in the dog's mouth.
  const BALL_R = 0.11;
  const ball = { pos: new T.Vector3(), vel: new T.Vector3(), state: 'hand', t: 0 };   // pos = the bottom of the ball
  const ballMesh = new T.Mesh(new T.SphereGeometry(BALL_R, 16, 12), new T.MeshStandardMaterial({ color: 0xd8f03a, roughness: 0.5 }));
  ballMesh.castShadow = true;
  scene.add(ballMesh);

  const probe = { pos: new T.Vector3() };
  function leader() {
    if (riding) {
      probe.pos.set(M.pos.x, M.pos.y, M.pos.z);
      return { x: M.pos.x, z: M.pos.z, y: M.state === 'fly' ? groundBelow(probe, 0.1, 0.1) : M.pos.y, yaw: M.yaw, moving: Math.hypot(M.vel.x, M.vel.z) > 1 };
    }
    return { x: P.pos.x, z: P.pos.z, y: P.pos.y, yaw: P.yaw, moving: Math.hypot(P.vel.x, P.vel.z) > 0.5 || !P.grounded };
  }
  const bubble = { t: 0, node: null };
  function say(text, node) {
    bubble.t = 0.9; bubble.node = node;
    $('bubble').textContent = text; $('bubble').hidden = false;
  }
  function bark() {
    sfx('bark', 1, DOG.pos);
    DOG.act = { name: 'bark', t: 0, dur: 0.6 };
    say('Woof!', DN.head);
  }
  function dogTeleport(L) {
    DOG.pos.set(clamp(L.x - Math.sin(L.yaw) * 2.5, -39, 39), L.y + 1.2, clamp(L.z - Math.cos(L.yaw) * 2.5, -39, 39));
    DOG.pos.y = groundBelow(DOG, DG.radius, 1.5);
    DOG.vel.set(0, 0, 0); DOG.state = 'land'; DOG.grounded = true; DOG.visY = DOG.pos.y; DOG.stuckT = 0;
  }
  function nearDog() {
    return !riding && !P.swim && Math.hypot(P.pos.x - DOG.pos.x, P.pos.z - DOG.pos.z) < 1.6 && Math.abs(P.pos.y - DOG.pos.y) < 1;
  }
  function petDog() {
    P.yaw = Math.atan2(DOG.pos.x - P.pos.x, DOG.pos.z - P.pos.z);
    P.act = { type: 'emote', name: 'pet', t: 0 };
    DOG.act = { name: 'pet', t: 0, dur: EMOTE_DUR.pet };
    DOG.yaw = Math.atan2(P.pos.x - DOG.pos.x, P.pos.z - DOG.pos.z);
    DOG.mode = 'follow';
  }

  // Riding along on the ocelot, sitting just behind the rider.
  const dogSeat = new T.Group();
  dogSeat.position.set(0, 0.12, -0.05);
  MN.spine1.add(dogSeat);
  function dogBoard() {
    DOG.aboard = true; DOG.mode = 'follow'; DOG.vel.set(0, 0, 0); DOG.state = 'land';
    DOG.act = { name: 'sit', t: 0, dur: Infinity, auto: true };
    if (ball.state === 'dog') ball.state = 'hand';
    dogSeat.add(dogRoot);
  }
  function dogDisembark() {
    DOG.aboard = false;
    scene.add(dogRoot);
    const rx = -Math.cos(M.yaw), rz = Math.sin(M.yaw);   // hops off the right side
    DOG.pos.set(M.pos.x + rx * 2, M.pos.y + 0.5, M.pos.z + rz * 2);
    DOG.vel.set(rx * 2, 3, rz * 2); DOG.grounded = false; DOG.visY = DOG.pos.y; DOG.act = null;
    collideWalls(DOG, DG.radius, DG.height, DG.step);
  }
  function dogTrick() {
    if (!MOD.dog) return;
    if (DOG.aboard) return;
    DOG.trick = (DOG.trick + 1) % TRICKS.length;
    const n = TRICKS[DOG.trick];
    DOG.mode = 'follow';
    if (ball.state === 'dog') ball.state = 'rest';
    // A dog further than a few metres away comes to you first, then does it.
    const far = Math.hypot(P.pos.x - DOG.pos.x, P.pos.z - DOG.pos.z) > 2.5;
    DOG.act = { name: n, t: 0, dur: TRICK_DUR[n] || Infinity, cmd: true, pending: far, ax: P.pos.x, az: P.pos.z };
    toast('Shiba: ' + TRICK_LABEL[n]);
    sfx('click');
  }

  function updateDog(dt) {
    if (DOG.aboard) return;   // sitting on the ocelot: nothing to steer
    const L = leader();
    const fx = Math.sin(L.yaw), fz = Math.cos(L.yaw);
    let tx, tz;
    if (DOG.mode === 'fetch') { tx = ball.pos.x; tz = ball.pos.z; }
    else if (DOG.mode === 'return') { tx = L.x + fx * 1.1; tz = L.z + fz * 1.1; }
    else {   // heel: behind you and to the left, further out when you ride
      const ox = riding ? 3.5 : 1.0, oz = riding ? -4 : -1.6;
      tx = L.x + Math.cos(L.yaw) * ox + fx * oz; tz = L.z - Math.sin(L.yaw) * ox + fz * oz;
    }
    const dx = tx - DOG.pos.x, dz = tz - DOG.pos.z, dist = Math.hypot(dx, dz);
    const played = ctrl === 'dog', pin = played ? camIntent() : null;   // you are the dog
    if (played) {
      DOG.mode = 'follow';
      if (input.roll) bark();
      if (DOG.act && DOG.act.cmd) DOG.act = null;
    }
    const cmd = DOG.act && DOG.act.cmd;
    if (cmd && DOG.act.pending && dist < 1.2) { DOG.act.pending = false; DOG.act.t = 0; DOG.vel.set(0, DOG.vel.y, 0); }
    const busy = DOG.act && (DOG.act.name === 'pet' || DOG.act.name === 'bark' || DOG.act.name === 'shake' || (cmd && !DOG.act.pending));
    let sp = played ? pin.mag * (pin.run ? DG.run : DG.trot)
      : DOG.mode === 'follow' ? (dist < 0.5 ? 0 : dist < 2.5 ? DG.walk : dist < 7 ? DG.trot : DG.run)
      : (dist < 0.3 ? 0 : dist < 2 ? DG.trot : DG.run);
    if (busy && !(played && pin.mag > 0.3)) sp = 0;
    const swim = DOG.state === 'swim';
    if (swim) sp = Math.min(sp, 2.4);
    const wx = played ? (pin.mag > 1e-3 ? pin.wx / pin.mag : 0) : dist > 1e-3 ? dx / dist : 0;
    const wz = played ? (pin.mag > 1e-3 ? pin.wz / pin.mag : 0) : dist > 1e-3 ? dz / dist : 0;
    if (played && input.jump && DOG.grounded && DOG.state === 'land') { DOG.vel.y = DG.jumpV; DOG.grounded = false; sfx('jump', 0.5); }
    if (played && input.jump && swim && DOG.pos.y > WATER_Y - DG.floatDepth - 0.3) { DOG.vel.y = 6.5; DOG.state = 'land'; }
    const rate = DOG.grounded ? 8 : swim ? 3 : 1;
    DOG.vel.x = damp(DOG.vel.x, wx * sp, rate, dt);
    DOG.vel.z = damp(DOG.vel.z, wz * sp, rate, dt);
    let want = null;
    if (sp > 0.1) want = Math.atan2(wx, wz);
    else if (!played && !busy && Math.hypot(L.x - DOG.pos.x, L.z - DOG.pos.z) > 0.3) want = Math.atan2(L.x - DOG.pos.x, L.z - DOG.pos.z);   // watch you
    if (want !== null) {
      const d = Math.atan2(Math.sin(want - DOG.yaw), Math.cos(want - DOG.yaw));
      DOG.yaw += d * (1 - Math.exp(-(sp > 0.1 ? 8 : 3) * dt));
    }

    // Blocked: hop up; still stuck, or far behind: catch up out of sight.
    const hs = Math.hypot(DOG.vel.x, DOG.vel.z);
    const moved = DOG.lastMoved === undefined ? sp : DOG.lastMoved;   // how fast it really went last frame
    DOG.stuckT = sp > 1 && moved < sp * 0.3 ? DOG.stuckT + dt : 0;
    if (played) DOG.stuckT = 0;
    if (DOG.stuckT > 0.25 && DOG.grounded && !swim) {   // hop up, carrying on forward
      DOG.vel.set(wx * Math.max(sp, 3), DG.jumpV, wz * Math.max(sp, 3)); DOG.grounded = false;
    }
    if (DOG.stuckT > 3 && DOG.mode !== 'follow') { DOG.mode = 'follow'; DOG.stuckT = 0; bark(); }   // can't get there
    else if ((DOG.mode === 'follow' && dist > 30) || DOG.stuckT > 3) dogTeleport(L);

    // Physics: the same helpers as everyone else.
    const floatY = WATER_Y - DG.floatDepth;
    const ox = DOG.pos.x, oz = DOG.pos.z;
    const steps = Math.max(1, Math.ceil(hs * dt / (DG.radius * 0.5)));
    for (let i = 0; i < steps; i++) {
      DOG.pos.x += DOG.vel.x * dt / steps; DOG.pos.z += DOG.vel.z * dt / steps;
      collideWalls(DOG, DG.radius, DG.height, DG.step);
    }
    const lim = DG.radius;
    DOG.pos.x = inWorldX(DOG.pos.x, lim); DOG.pos.z = inWorldZ(DOG.pos.z, lim);
    DOG.lastMoved = dt > 0 ? Math.hypot(DOG.pos.x - ox, DOG.pos.z - oz) / dt : sp;
    const wasGrounded = DOG.grounded;
    if (swim) DOG.vel.y = damp(DOG.vel.y, clamp((floatY - DOG.pos.y) * 3, -2, 2), 5, dt);
    else DOG.vel.y -= DG.gravity * dt;
    DOG.pos.y += DOG.vel.y * dt;
    hitCeiling(DOG, DG.radius, DG.height);
    const g = groundBelow(DOG, DG.radius, DG.step);
    if (!swim && inLake(DOG.pos.x, DOG.pos.z) && DOG.pos.y < floatY - 0.1 && DOG.vel.y <= 0 && g < floatY - 0.1) { DOG.state = 'swim'; DOG.vel.y *= 0.3; sfx('splash', 0.4, DOG.pos); }
    if (DOG.state === 'swim') {
      DOG.wet = true;
      if (g > floatY + 0.05 || !inLake(DOG.pos.x, DOG.pos.z)) DOG.state = 'land';
      else { if (DOG.pos.y < g) DOG.pos.y = g; DOG.grounded = false; }
      // A swimming dog climbs out at the rim with a scramble.
      if (DOG.state === 'swim' && DOG.stuckT > 0.4) { DOG.vel.y = 6.5; DOG.state = 'land'; DOG.stuckT = 0; }
    }
    if (DOG.state === 'land') {
      const snap = wasGrounded && DOG.vel.y <= 0 && DOG.pos.y - g <= DG.step + 0.05;
      if (DOG.vel.y <= 0 && (DOG.pos.y <= g || snap)) { DOG.pos.y = g; DOG.vel.y = 0; DOG.grounded = true; }
      else DOG.grounded = false;
    }
    DOG.visY = DOG.grounded ? damp(DOG.visY, DOG.pos.y, 16, dt) : DOG.pos.y;

    // Fetch.
    if (DOG.mode === 'fetch') {
      DOG.fetchT += dt;
      if (ball.state !== 'thrown' && ball.state !== 'rest') DOG.mode = 'follow';
      else if (Math.hypot(ball.pos.x - DOG.pos.x, ball.pos.z - DOG.pos.z) < 0.5 && Math.abs(ball.pos.y - DOG.pos.y) < 0.8) {
        ball.state = 'dog'; DOG.mode = 'return'; DOG.fetchT = 0;
      } else if (DOG.fetchT > 10) { DOG.mode = 'follow'; bark(); }   // can't reach it
    } else if (DOG.mode === 'return' && dist < 0.7) {
      ball.state = 'rest'; ball.vel.set(0, 0, 0);
      DOG.mode = 'follow'; DOG.idleT = 1.6; bark();
    }

    // Moods and idle behaviour.
    const grounded = DOG.state === 'land' && DOG.grounded;
    if (DOG.wet && grounded) { DOG.wet = false; DOG.act = { name: 'shake', t: 0, dur: 1.2 }; }
    if (DOG.act && DOG.act.cmd) {
      const a = DOG.act;
      if (!a.pending) a.t += dt;
      if (a.name === 'spin' && !a.pending) DOG.yaw += dt * Math.PI * 4 / a.dur;   // chase its tail twice round
      // Held tricks end when you walk off; any trick ends if the dog leaves the ground mid-way.
      const walkedOff = Math.hypot(P.pos.x - a.ax, P.pos.z - a.az) > 4;
      if ((!a.pending && a.t >= a.dur) || (!a.pending && !grounded) || (a.dur === Infinity && walkedOff)) DOG.act = null;
    } else if (DOG.act) {
      DOG.act.t += dt;
      if (DOG.act.t >= DOG.act.dur || (!busy && sp > 0.1) || !grounded) DOG.act = null;
    }
    const near = played ? sp < 0.05 && grounded : DOG.mode === 'follow' && dist < 1.2 && !L.moving && grounded;
    DOG.idleT = near ? DOG.idleT + dt : 0;
    const playing = !played && !riding && P.act && P.act.type === 'emote' && (P.act.name === 'dance' || P.act.name === 'cheer') && dist < 4;
    if (!DOG.act || DOG.act.auto) {
      const it = DOG.idleT, want2 = playing && grounded ? 'bow' : it > 10 ? 'lie' : it > 1.5 ? 'sit' : null;
      if (!want2) { if (DOG.act) DOG.act = null; }
      else if (!DOG.act || DOG.act.name !== want2) DOG.act = { name: want2, t: 0, dur: Infinity, auto: true };
    }
    if (DOG.act && DOG.act.name === 'sit' && (DOG.barkT -= dt) < 0) { DOG.barkT = 5 + Math.random() * 7; bark(); }
  }

  // Dog animation: walk and trot (diagonal pairs) blending into a gallop, swimming paddle, jumps, emotes.
  const DA = { gait: 0, run: 0, swim: 0, air: 0, phase: 0, lowH: 0, eW: 0, ePitch: 0, lastE: '', wag: 0, rollZ: 0, flat: 0 };
  const TROT_OFF = { hindL: 0, frontR: 0, hindR: 0.5, frontL: 0.5 };
  const DGALLOP_OFF = { hindL: 0, hindR: 0.1, frontL: 0.45, frontR: 0.55 };
  const DPLANT = [
    ...['frontToe2TipL', 'frontToe2TipR', 'hindToe2TipL', 'hindToe2TipR'].map((n) => [DN[n], 0.012]),
    ...['hockL', 'hockR', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'wristL', 'wristR'].map((n) => [DN[n], 0.025]),
    [DN.pelvis, 0.035], [DN.spine3, 0.035]
  ];
  function poseDog(dt, t) {
    const ea = DOG.act && !DOG.act.pending ? DOG.act : null;
    const spinning = ea && ea.name === 'spin';
    const N = DN, hs = spinning ? 2.5 : Math.hypot(DOG.vel.x, DOG.vel.z), swimming = DOG.state === 'swim';
    const onLand = DOG.state === 'land', grounded = DOG.aboard || DOG.grounded;
    DA.swim = damp(DA.swim, swimming ? 1 : 0, 5, dt);
    DA.air = damp(DA.air, onLand && !grounded ? 1 : 0, 10, dt);
    DA.gait = damp(DA.gait, onLand && grounded && !DOG.aboard ? clamp(hs / 0.8, 0, 1) : 0, 8, dt);
    DA.run = damp(DA.run, clamp((hs - 4) / 3, 0, 1), 5, dt);
    DA.phase += dt * Math.PI * 2 * (swimming ? 1.6 : 1.1 + 0.28 * hs);
    const dStep = Math.floor(DA.phase / Math.PI);
    if (dStep !== DA.stepIdx && DA.gait > 0.5) footstep(DOG.pos, 0.4, DA.run, true);
    DA.stepIdx = dStep;
    const happy = DOG.mode !== 'follow' || (ea && (ea.name === 'pet' || ea.name === 'bow' || ea.cmd)) ? 1 : ea ? 0.6 : 0.35;
    DA.wag = damp(DA.wag, happy, 3, dt);
    if (ea) DA.lastE = ea.name;
    DA.eW = damp(DA.eW, ea ? 1 : 0, 7, dt);
    DA.ePitch = damp(DA.ePitch, ea ? ({ sit: -0.45, pet: -0.45, bark: -0.45, paw: -0.45, beg: -1.15, bow: 0.3 }[ea.name] || 0) : 0, 5, dt);
    // Roll over turns a full circle along the body; play dead lies on its side. Both lower the body to the ground.
    const rollK = ea && ea.name === 'rollover' ? clamp(ea.t / ea.dur, 0, 1) : 0;
    DA.rollZ = ea && ea.name === 'rollover' ? Math.PI * 2 * smooth(rollK) : damp(DA.rollZ % (Math.PI * 2), ea && ea.name === 'dead' ? Math.PI / 2 : 0, 6, dt);
    DA.flat = damp(DA.flat, ea && (ea.name === 'rollover' || ea.name === 'dead') ? 1 : 0, 8, dt);
    const ph = DA.phase, w = DA.eW;
    for (const j of dogJoints) j.rotation.set(0, 0, 0);

    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.set(0.08 * Math.sin(ph + i * 0.4) * DA.run * DA.gait, 0.04 * Math.sin(ph) * DA.gait * (1 - DA.run), 0);
    N.neck1.rotation.x = -0.4 * DA.swim - 0.1 * DA.run * DA.gait;
    N.head.rotation.x = 0.35 * DA.swim;
    const wagF = t * (8 + 8 * DA.wag), wagA = 0.15 + 0.4 * DA.wag;
    N.tail1.rotation.set(0, wagA * Math.sin(wagF), 0);
    N.tail2.rotation.y = wagA * 0.5 * Math.sin(wagF - 0.6);
    for (const [S, s] of SIDES) {
      N['ear1' + S].rotation.set(-0.5 * DA.swim - 0.3 * DA.run - (DOG.aboard && M.state === 'fly' ? 0.6 : 0), 0, s * 0.12 * Math.pow(Math.max(0, Math.sin(t * 0.9 + s * 2)), 8));
      for (const end of ['front', 'hind']) {
        const key = end + S;
        const q = ph + Math.PI * 2 * lerp(TROT_OFF[key], DGALLOP_OFF[key], DA.run);
        const A = (0.45 + 0.42 * DA.run) * DA.gait, sq = Math.sin(q);
        const lift = Math.max(0, Math.cos(q)) * DA.gait * (0.8 + 0.4 * DA.run);
        const pq = ph + (s > 0 ? 0 : Math.PI) + (end === 'hind' ? Math.PI : 0), pd = DA.swim;
        if (end === 'front') {
          N['shoulder' + S].rotation.x = -A * sq - 0.6 * DA.air + (-0.5 - 0.6 * Math.sin(pq)) * pd;
          N['elbow' + S].rotation.x = -0.15 * lift + 0.2 * DA.air;
          N['wrist' + S].rotation.x = 1.2 * lift + 0.5 * DA.air + 0.8 * Math.max(0, Math.cos(pq)) * pd;
        } else {
          N['hip' + S].rotation.x = -A * sq - 0.2 * lift + 0.6 * DA.air + (0.3 - 0.5 * Math.sin(pq)) * pd;
          N['knee' + S].rotation.x = 0.6 * lift + 0.5 * DA.air + 0.4 * Math.max(0, Math.cos(pq)) * pd;
          N['hock' + S].rotation.x = -0.9 * lift - 0.5 * DA.air;
        }
        for (let i = 1; i <= 4; i++) N[end + 'Toe' + i + 'a' + S].rotation.x = 0.4 * lift + 0.4 * DA.swim;
      }
    }

    gallopFlex(N, ph, DA.run, DA.gait);
    // Emotes, blended over the pose above.
    if (w > 0.01) {
      const name = ea ? ea.name : DA.lastE, tt = ea ? ea.t : 99;
      const Lr = (node, x, y, z) => {
        node.rotation.x = lerp(node.rotation.x, x, w); node.rotation.y = lerp(node.rotation.y, y, w); node.rotation.z = lerp(node.rotation.z, z, w);
      };
      if (name === 'sit' || name === 'pet' || name === 'bark' || name === 'paw' || name === 'beg') {
        for (const [S, s] of SIDES) {
          Lr(N['hip' + S], -0.75, 0, s * 0.1); Lr(N['knee' + S], 1.9, 0, 0); Lr(N['hock' + S], -1.55, 0, 0);
          Lr(N['shoulder' + S], 0.45, 0, 0); Lr(N['elbow' + S], 0, 0, 0); Lr(N['wrist' + S], 0, 0, 0);
        }
        Lr(N.neck1, 0.3, 0, 0); Lr(N.head, 0.2, 0, 0);
        if (name === 'pet') { Lr(N.neck1, -0.1, 0, 0); Lr(N.head, -0.25, 0, 0.15 * Math.sin(t * 3)); for (const [S] of SIDES) Lr(N['ear1' + S], -0.5, 0, 0); }
        if (name === 'bark') { const o = Math.sin(Math.min(1, tt / 0.6) * Math.PI * 2); Lr(N.neck1, 0.05, 0, 0); Lr(N.jaw, 0.6 * Math.max(0, o), 0, 0); }
        if (name === 'paw') {   // offer a front paw, head tilted
          Lr(N.shoulderR, -1.2 + 0.15 * Math.sin(t * 5), 0, 0); Lr(N.elbowR, -0.4, 0, 0); Lr(N.wristR, 0.4, 0, 0);
          Lr(N.head, 0.15, 0, 0.25);
        }
        if (name === 'beg') {   // sit up tall, front paws curled at the chest
          for (const [S] of SIDES) { Lr(N['shoulder' + S], 0.3, 0, 0); Lr(N['elbow' + S], -1.7, 0, 0); Lr(N['wrist' + S], 1.2, 0, 0); }
          Lr(N.neck1, 0.65, 0, 0); Lr(N.head, 0.35, 0, 0.1 * Math.sin(t * 2));
        }
      } else if (name === 'lie') {
        for (const [S, s] of SIDES) {
          Lr(N['shoulder' + S], 0.9, 0, 0); Lr(N['elbow' + S], -2.4, 0, 0); Lr(N['wrist' + S], 0.5, 0, 0);
          Lr(N['hip' + S], -1.25, 0, s * 0.25); Lr(N['knee' + S], 2.1, 0, 0); Lr(N['hock' + S], -1.7, 0, 0);
        }
        Lr(N.neck1, 0.25, 0, 0); Lr(N.head, 0.35, 0.3, 0);   // chin down on the paws
      } else if (name === 'bow') {
        for (const [S] of SIDES) {
          Lr(N['shoulder' + S], -1.15, 0, 0); Lr(N['elbow' + S], -0.25, 0, 0); Lr(N['wrist' + S], 0.5, 0, 0);
          Lr(N['hip' + S], -0.3, 0, 0);
        }
        Lr(N.neck1, -0.35, 0, 0); Lr(N.jaw, 0.25 + 0.2 * Math.sin(t * 9), 0, 0);
      } else if (name === 'rollover') {   // legs tucked while it rolls
        for (const [S] of SIDES) {
          Lr(N['shoulder' + S], 0.8, 0, 0); Lr(N['elbow' + S], -1.6, 0, 0); Lr(N['wrist' + S], 1.2, 0, 0);
          Lr(N['hip' + S], -0.9, 0, 0); Lr(N['knee' + S], 1.6, 0, 0); Lr(N['hock' + S], -1.2, 0, 0);
        }
        Lr(N.neck1, 0.2, 0, 0);
      } else if (name === 'dead') {   // on its side, legs stiff, tongue out, tail limp
        for (const [S] of SIDES) { Lr(N['shoulder' + S], -0.25, 0, 0); Lr(N['hip' + S], 0.25, 0, 0); }
        Lr(N.neck1, 0.2, 0, 0); Lr(N.head, 0.15, 0, 0); Lr(N.jaw, 0.3, 0, 0);
        for (let i = 1; i <= 5; i++) Lr(N['tail' + i], 0.3, 0, 0);
      } else if (name === 'shake') {
        const k = 1 - tt / 1.2, f = t * 32;
        for (let i = 1; i <= 4; i++) Lr(N['spine' + i], 0, 0.3 * k * Math.sin(f - i * 0.8), 0.12 * k * Math.sin(f - i * 0.8));
        Lr(N.neck1, 0, 0.4 * k * Math.sin(f + 1), 0); Lr(N.head, 0, 0.5 * k * Math.sin(f + 2), 0);
      }
    }

    if (DOG.aboard) {   // sitting on the ocelot's back: plant on the seat instead of the ground
      dogRoot.position.set(0, DG.pivot, 0);
      dogRoot.rotation.set(DA.ePitch, 0, 0);
      dogBody.position.y = -DG.pivot;
      dogSeat.updateMatrixWorld(true);
      let low = Infinity;
      for (const [p, m] of DPLANT) low = Math.min(low, p.matrixWorld.elements[13] - m);
      DA.lowH = damp(DA.lowH, dogSeat.matrixWorld.elements[13] - low, 25, dt);
      dogBody.position.y = -DG.pivot + DA.lowH;
      return;
    }
    // While rolling or playing dead the spine sits 17 cm off the ground; otherwise the lowest paw is planted.
    dogRoot.position.set(DOG.pos.x, DOG.visY + lerp(DG.pivot, 0.17, DA.flat), DOG.pos.z);
    dogRoot.rotation.set(DA.ePitch, DOG.yaw, DA.rollZ);
    dogBody.position.y = -DG.pivot;
    if (onLand && DOG.grounded && DA.flat < 0.05) {
      dogRoot.updateMatrixWorld(true);
      let low = Infinity;
      for (const [p, m] of DPLANT) low = Math.min(low, p.matrixWorld.elements[13] - m);
      DA.lowH = damp(DA.lowH, DOG.visY - low, 25, dt);
    } else DA.lowH = damp(DA.lowH, 0, 10, dt);
    dogBody.position.y = -DG.pivot + DA.lowH * (1 - DA.flat);
  }

  function throwBall() {
    if (P.carry) { dropProp(true); return; }
    if (ball.state !== 'hand') {   // the ball is somewhere else: bring it back to your hand
      ball.state = 'hand';
      if (DOG.mode !== 'follow') DOG.mode = 'follow';
      toast('Ball back in hand');
      return;
    }
    scene.updateMatrixWorld();
    const h = new T.Vector3().setFromMatrixPosition(nodes.handR.matrixWorld);
    const yaw = cam.yaw + Math.PI, fx = Math.sin(yaw), fz = Math.cos(yaw);   // throw where the camera faces
    const v = riding ? M.vel : P.vel;
    ball.pos.set(h.x, h.y - BALL_R, h.z);
    ball.vel.set(fx * 13 + v.x * 0.5, 5.5 + Math.max(0, v.y * 0.3), fz * 13 + v.z * 0.5);
    ball.state = 'thrown'; ball.t = 0;
    sfx('throw');
    if (DOG.aboard) dogDisembark();   // the dog jumps down to chase it
    if (!riding && P.grounded && !P.swim && !P.climb) { P.yaw = yaw; P.act = { type: 'emote', name: 'throw', t: 0 }; }
    DOG.mode = 'fetch'; DOG.fetchT = 0; DOG.act = null;
  }

  function updateBall(dt) {
    if (ball.state === 'thrown' || ball.state === 'rest') {
      ball.t += dt;
      const wet = inLake(ball.pos.x, ball.pos.z) && ball.pos.y < WATER_Y;
      if (wet) {   // it floats
        ball.vel.y = damp(ball.vel.y, (WATER_Y - 0.14 - ball.pos.y) * 4, 4, dt);
        ball.vel.x *= Math.exp(-1.5 * dt); ball.vel.z *= Math.exp(-1.5 * dt);
      } else ball.vel.y -= 18 * dt;
      const px = ball.pos.x, pz = ball.pos.z;
      ball.pos.addScaledVector(ball.vel, dt);
      const bx = ball.pos.x, bz = ball.pos.z;
      collideWalls(ball, BALL_R, BALL_R * 2, 0.02);
      if (ball.pos.x !== bx) ball.vel.x *= -0.6;   // bounce off walls
      if (ball.pos.z !== bz) ball.vel.z *= -0.6;
      const lim = BALL_R;
      if (ball.pos.x !== inWorldX(ball.pos.x, lim)) { ball.pos.x = inWorldX(ball.pos.x, lim); ball.vel.x *= -0.6; }
      if (ball.pos.z !== inWorldZ(ball.pos.z, lim)) { ball.pos.z = inWorldZ(ball.pos.z, lim); ball.vel.z *= -0.6; }
      hitCeiling(ball, BALL_R, BALL_R * 2);
      const g = groundBelow(ball, BALL_R, Math.max(0.05, -ball.vel.y * dt + 0.05));
      if (ball.pos.y < g) {
        ball.pos.y = g;
        if (ball.vel.y < -1.5) { sfx('bounce', clamp(-ball.vel.y / 10, 0.2, 1)); ball.vel.y *= -0.5; ball.vel.x *= 0.8; ball.vel.z *= 0.8; }
        else { ball.vel.y = 0; ball.vel.x *= Math.exp(-2 * dt); ball.vel.z *= Math.exp(-2 * dt); ball.state = 'rest'; }
      }
      const moved = Math.hypot(ball.pos.x - px, ball.pos.z - pz);
      ballMesh.rotation.x += moved / BALL_R;
      if (ball.pos.y < -20) ball.state = 'hand';
      // Walk over a resting ball to pick it up.
      if (ball.state === 'rest' && !riding && DOG.mode !== 'return' && ball.t > 0.5 &&
          Math.hypot(P.pos.x - ball.pos.x, P.pos.z - ball.pos.z) < 0.7 && Math.abs(P.pos.y + 0.5 - ball.pos.y) < 1.2) ball.state = 'hand';
    }
  }
  function placeBall() {
    if (ball.state === 'hand' || ball.state === 'dog') {
      const n = ball.state === 'hand' ? nodes.handR : DN.chin;
      n.updateWorldMatrix(true, false);   // just this joint's chain, not the whole scene
      ball.pos.setFromMatrixPosition(n.matrixWorld);
      ball.pos.y -= BALL_R * (ball.state === 'hand' ? 1.6 : 1.0);
      ball.vel.set(0, 0, 0);
    }
    ballMesh.position.set(ball.pos.x, ball.pos.y + BALL_R, ball.pos.z);
  }
  function updateBubble(dt) {
    if (bubble.t <= 0) return;
    bubble.t -= dt;
    const el = $('bubble');
    if (bubble.t <= 0) { el.hidden = true; return; }
    v3.setFromMatrixPosition((bubble.node || DN.head).matrixWorld); v3.y += 0.35;
    v3.project(camera);
    el.style.transform = 'translate(' + ((v3.x * 0.5 + 0.5) * window.innerWidth).toFixed(1) + 'px,' + ((-v3.y * 0.5 + 0.5) * window.innerHeight).toFixed(1) + 'px) translate(-50%,-100%)';
    el.hidden = v3.z > 1;
  }

  if (!MOD.dog) { dogRoot.visible = false; DOG.pos.set(0, PARKED, 0); }   // switched off: hidden and out of the way
