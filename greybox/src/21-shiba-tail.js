  /* ---------------------------------------------------------------- STRETCHY TAIL
     As the Shiba, the hero's tail stretches like rubber. T / LT / Tail shoots it at whatever you face: a crate, a ball
     or a creature gets grabbed and reeled in over your back (press again to throw it); a wall, a tower or a beam gets
     hooked, and you swing from it (hold jump to reel yourself up, T to let go and fly). C / B / CROUCH squeezes what
     you hold: crates and beach balls pop. E / X / BIG TAIL grows it huge: a huge tail lifts anything,
     whips round in a full circle (Q) or slams the ground (C). Heavy things slow you down while you hold them. */
  const TAIL = { state: 'idle', tip: new T.Vector3(), tipVel: new T.Vector3(), lastTip: new T.Vector3(), anchor: new T.Vector3(), target: null, held: null,
                 rope: 0, huge: false, hugeK: 0, squeeze: 0, whip: null, slam: null, hit: null, t: 0 };
  // Drawn as skeleton, like every other rig: amber centre-line joints joined by bones in the Shiba's bone colour.
  // Stretched, the bones get longer and a few more vertebrae appear.
  const TAIL_MAX = 24;
  const tailJoints = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45 }), TAIL_MAX);
  const tailBones = new T.InstancedMesh(new T.CylinderGeometry(0.55, 1, 1, 6), new T.MeshStandardMaterial({ color: 0xe7b47c, roughness: 0.6 }), TAIL_MAX);
  for (const m of [tailJoints, tailBones]) { m.castShadow = true; m.frustumCulled = false; m.visible = false; scene.add(m); }
  const tailUp = new T.Vector3(0, 1, 0), tailDir = new T.Vector3();
  const slamRing = new T.Mesh(new T.RingGeometry(0.85, 1, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
  slamRing.rotation.x = -Math.PI / 2; slamRing.visible = false; scene.add(slamRing);
  const tv = new T.Vector3(), tv2 = new T.Vector3(), tM = new T.Matrix4(), tQ = new T.Quaternion(), tS = new T.Vector3();
  const tailRange = () => lerp(11, 16, TAIL.hugeK);
  const tailRadius = () => lerp(0.045, 0.34, TAIL.hugeK) * (1 + 0.35 * TAIL.squeeze);
  const tailLift = () => TAIL.huge ? 12 : 1.5;   // the heaviest thing it can pick up
  const tailRoot = (out) => out.setFromMatrixPosition(FORMS.shiba.N.tail1.matrixWorld);
  const massOf = (th) => th.kind === 'prop' ? th.o.k.mass : th.o.cfg.mass;
  function thingCentre(th, out) {
    const o = th.o;
    return th.kind === 'prop' ? out.set(o.pos.x, o.pos.y + (o.hy || o.r), o.pos.z) : out.set(o.pos.x, o.pos.y + o.cfg.height * 0.5, o.pos.z);
  }
  function holdPoint(out) {   // where something held sits: up over the dog's back
    const cr = P.formCr, k = TAIL.hugeK, f = lerp(-0.15, 0.3, k);
    let lift = lerp(1.0, 3.2, k);
    if (TAIL.held && TAIL.held.kind === 'prop') lift += TAIL.held.o.hy || TAIL.held.o.r || 0;
    else if (TAIL.held) lift += TAIL.held.o.cfg.height * 0.5;
    const sway = Math.sin(performance.now() / 260) * 0.08;
    return out.set(cr.pos.x + Math.sin(cr.yaw) * f + Math.cos(cr.yaw) * sway, cr.visY + lift, cr.pos.z + Math.cos(cr.yaw) * f - Math.sin(cr.yaw) * sway);
  }
  // The best thing to grab roughly where the camera looks (or right beside you).
  function tailAim() {
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), root = tailRoot(tv), list = [];
    for (const p of PROPS) if (!p.carried && !p.popped) list.push({ kind: 'prop', o: p });
    for (const cr of CRITTERS) if (!cr.cfg.hero && !cr.off && ctrl !== cr.id) list.push({ kind: 'critter', o: cr });
    let best = null, bestS = Infinity;
    for (const th of list) {
      const c = thingCentre(th, tv2), dx = c.x - root.x, dy = c.y - root.y, dz = c.z - root.z, d = Math.hypot(dx, dy, dz);
      if (d > tailRange() || d < 0.2) continue;
      const cos = (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1);
      if (cos < 0.6 && d > 2) continue;
      const s = d * (2.2 - cos);
      if (s < bestS) { bestS = s; best = th; }
    }
    return best;
  }
  // Something solid to hook: tries a few angles up from where you face, steepest-useful first.
  function insideSolid(x, y, z) {
    for (const s of solids) {
      if (s.prop || x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1 || y < s.y0) continue;
      if (y <= topAt(s, x, z)) return true;
    }
    return false;
  }
  function tailHookPoint() {   // a fan of rays up and ahead; the hit closest to a nice swinging angle wins
    const root = tailRoot(tv);
    let best = null, bestS = Infinity;
    for (const dy0 of [0, 0.12, -0.12, 0.25, -0.25]) {
      const yaw = cam.yaw + dy0, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      for (let el = 0.3; el < 1.47; el += 0.035) {
        const sc = Math.abs(el - 0.9) + Math.abs(dy0) * 2;
        if (sc >= bestS) continue;
        const c = Math.cos(el), dx = fx * c, dy = Math.sin(el), dz = fz * c;
        for (let d = 0.6; d < tailRange(); d += 0.15) {
          const x = root.x + dx * d, y = root.y + dy * d, z = root.z + dz * d;
          if (y > 44) break;
          if (insideSolid(x, y, z)) { bestS = sc; best = new T.Vector3(x - dx * 0.1, y - dy * 0.1, z - dz * 0.1); break; }
        }
      }
    }
    return best;
  }
  function tailShoot() {
    tailRoot(TAIL.tip);
    TAIL.t = 0; TAIL.miss = false;
    // On the ground it grabs first; in the air (jump, then shoot) it hooks first, so you can swing.
    const air = !P.formCr.grounded, hook = air || !tailAim() ? tailHookPoint() : null;
    TAIL.target = air && hook ? null : tailAim();
    if (!TAIL.target) {
      if (hook) TAIL.anchor.copy(hook);
      else {   // nothing there: it stretches out and snaps back
        const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
        TAIL.anchor.set(TAIL.tip.x + fx * tailRange() * 0.7, TAIL.tip.y + tailRange() * 0.35, TAIL.tip.z + fz * tailRange() * 0.7);
        TAIL.miss = true;
      }
    }
    TAIL.state = 'shoot';
    sfx('stretch');
  }
  function grabbed(th) {   // the tip has reached something
    const cr = P.formCr, m = massOf(th);
    if (m > tailLift()) {   // too heavy: you yank each other together
      const c = thingCentre(th, tv2), dx = cr.pos.x - c.x, dz = cr.pos.z - c.z, d = Math.hypot(dx, dz) || 1;
      th.o.vel.x += dx / d * 4 / m; th.o.vel.z += dz / d * 4 / m;
      cr.vel.x -= dx / d * 6; cr.vel.z -= dz / d * 6; cr.vel.y = Math.max(cr.vel.y, 3); cr.grounded = false;
      say('Too heavy!', cr.N.head); sfx('snap');
      TAIL.state = 'back';
      return;
    }
    TAIL.held = th; TAIL.state = 'reel'; TAIL.squeezes = 0;
    if (th.kind === 'prop') { th.o.carried = true; if (th.o.solid) { th.o.solid.y0 = th.o.solid.y1 = -1000; } }
    else { th.o.held = true; th.o.act = null; th.o.state = 'land'; th.o.wall = null; }
    sfx('grab'); sfx('snap', 0.5);
  }
  function placeHeld(dt) {
    const th = TAIL.held, o = th.o, up = TAIL.state === 'hold' ? tailRadius() * 1.2 : 0;   // sits in the curl of the tip
    if (th.kind === 'prop') {
      o.pos.set(TAIL.tip.x, TAIL.tip.y + up - (o.hy || o.r), TAIL.tip.z);
      o.vel.copy(TAIL.tipVel);
      o.mesh.position.set(TAIL.tip.x, TAIL.tip.y + up, TAIL.tip.z);
      const sq = 1 - 0.25 * TAIL.squeeze;
      o.mesh.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    } else {
      o.pos.set(TAIL.tip.x, TAIL.tip.y + up - o.cfg.height * 0.5, TAIL.tip.z);
      o.vel.copy(TAIL.tipVel); o.visY = o.pos.y; o.grounded = false;
      o.yaw += dt * 2.5 * (1 + 3 * TAIL.squeeze);   // it spins and wriggles
    }
  }
  function letGo(vx, vy, vz) {
    const th = TAIL.held;
    if (!th) return;
    const o = th.o;
    if (th.kind === 'prop') { o.carried = false; o.mesh.scale.set(1, 1, 1); syncProp(o); }
    else { o.held = false; o.state = 'land'; o.grounded = false; }
    o.vel.set(vx, vy, vz);
    TAIL.held = null;
  }
  function tailThrow() {
    const th = TAIL.held, m = massOf(th), fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    const sp = Math.min(28, (TAIL.huge ? 24 : 15) / Math.sqrt(Math.max(0.5, m)));
    P.formCr.yaw = Math.atan2(fx, fz);
    letGo(fx * sp, sp * 0.45 + 2, fz * sp);
    TAIL.state = 'back';
    sfx('throw'); sfx('stretch', 0.6);
  }
  function popProp(p) {
    p.popped = 6; p.carried = true; p.mesh.visible = false; p.mesh.scale.set(1, 1, 1);
    if (p.solid) p.solid.y0 = p.solid.y1 = -1000;
    const n = p.kind === 'beachball' ? 14 : 12, cols = p.kind === 'beachball' ? [0xe8553f, 0xf4f1ea, 0x3d95ff, 0xffb020] : [p.k.color, 0x8b6f52];
    const size = p.hx ? p.hx * 0.55 : p.r * 0.45;
    for (let i = 0; i < n; i++) {
      const geo = p.kind === 'beachball' ? new T.PlaneGeometry(size, size * 0.6) : new T.BoxGeometry(size * (0.4 + Math.random() * 0.6), size * 0.18, size * (0.3 + Math.random() * 0.4));
      const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.7, side: T.DoubleSide }));
      mesh.castShadow = true;
      mesh.position.copy(TAIL.tip);
      scene.add(mesh);
      const a = Math.random() * Math.PI * 2, up = 3 + Math.random() * 5, out = 2 + Math.random() * 4;
      DEBRIS.push({ mesh, vel: new T.Vector3(Math.cos(a) * out, up, Math.sin(a) * out), spin: new T.Vector3(Math.random() * 12, Math.random() * 12, Math.random() * 12), t: 0, flutter: p.kind === 'beachball' });
    }
    sfx('pop'); if (p.kind !== 'beachball') sfx('snap');
    cam.shake = Math.max(cam.shake, 0.15);
  }
  function tailSqueeze() {
    const th = TAIL.held, cr = P.formCr;
    TAIL.squeeze = 1;
    sfx('creak');
    if (th.kind === 'prop') {
      const p = th.o;
      if (p.kind === 'bowlingball') { say('Too hard!', cr.N.head); sfx('clang', 0.6); return; }
      TAIL.held = null;
      popProp(p);
      TAIL.state = 'back';
      say(p.kind === 'beachball' ? 'Pop!' : 'Crunch!', cr.N.head);
    } else {
      const o = th.o, id = o.c.id;
      sfx(id === 'eagle' ? 'screech' : id === 'rat' ? 'squeak' : 'hiss');
      say(['Eep!', 'Let go!', 'Squish!'][TAIL.squeezes % 3], o.N.head || o.N[Object.keys(o.N)[0]]);
      TAIL.squeezes++;
      if (TAIL.squeezes >= 3) {   // it wriggles free
        const a = Math.random() * Math.PI * 2;
        letGo(Math.cos(a) * 4, 7, Math.sin(a) * 4);
        TAIL.state = 'back';
      }
    }
  }
  // Big-tail moves: a full-circle whip, and a slam that sends a shockwave along the ground.
  function shove(b, vx, vy, vz, m) {   // anything with pos and vel
    const k = 1 / Math.sqrt(Math.max(0.5, m));
    b.vel.x += vx * k; b.vel.y = Math.max(b.vel.y, vy * k); b.vel.z += vz * k;
    if ('grounded' in b) b.grounded = false;
    if (b.state === 'wall') { b.state = 'land'; b.wall = null; }
  }
  function shoveables() {   // everything the big tail can hit, with its mass
    const L = [];
    for (const p of PROPS) if (!p.carried) L.push({ b: p, m: p.k.mass, y: p.pos.y });
    for (const cr of CRITTERS) if (!cr.cfg.hero && !cr.off && !cr.held && ctrl !== cr.id) L.push({ b: cr, m: cr.cfg.mass, y: cr.pos.y });
    if (!DOG.aboard) L.push({ b: DOG, m: 0.4, y: DOG.pos.y });
    if (!riding) L.push({ b: M, m: 8, y: M.pos.y });
    if (ball.state === 'thrown' || ball.state === 'rest') L.push({ b: ball, m: 0.1, y: ball.pos.y, ball: true });
    return L;
  }
  function tailWhip() {
    TAIL.state = 'whip'; TAIL.whip = { t: 0, dur: 0.75, yaw0: P.formCr.yaw, hit: new Set() };
    sfx('whoosh'); sfx('stretch', 0.5);
  }
  function tailSlam() {
    TAIL.state = 'slam'; TAIL.slam = { t: 0, dur: 0.7, done: false };
    sfx('stretch', 0.7);
  }
  function slamImpact(x, z) {
    sfx('thunk', 1); sfx('clang', 0.5); cam.shake = Math.max(cam.shake, 0.55);
    slamRing.position.set(x, groundBelow({ pos: new T.Vector3(x, P.formCr.pos.y + 1, z) }, 0.1, 1.5) + 0.05, z);
    slamRing.visible = true; slamRing.userData.t = 0;
    for (const q of shoveables()) {
      const dx = q.b.pos.x - x, dz = q.b.pos.z - z, d = Math.hypot(dx, dz);
      if (d > 7 || Math.abs(q.y - slamRing.position.y) > 3) continue;
      const k = 1 - d / 7;
      shove(q.b, dx / (d || 1) * 8 * k, 4 + 9 * k, dz / (d || 1) * 8 * k, q.m);
      if (q.ball) q.b.state = 'thrown';
    }
    for (const tp of TOPPLE) {
      if (tp.state !== 'up') continue;
      const dx = tp.base.x - x, dz = tp.base.z - z, d = Math.hypot(dx, dz);
      if (d < 7) toppleStart(tp, dx || 0.01, dz, 3);
    }
  }
  function tailReset() {
    if (TAIL.held) letGo(0, 0, 0);
    TAIL.state = 'idle'; TAIL.huge = false; TAIL.hugeK = 0; TAIL.squeeze = 0; TAIL.whip = TAIL.slam = TAIL.hit = null;
    tailJoints.visible = tailBones.visible = false;
    if (FORMS.shiba.N.tail1) FORMS.shiba.N.tail1.visible = true;
    FORMS.shiba.swinging = false;
  }

  // Input, before the dog moves.
  function tailInput(cr, it) {
    if (input.ride) {
      TAIL.huge = !TAIL.huge;
      if (TAIL.state === 'hook') TAIL.state = 'back';
      sfx(TAIL.huge ? 'morph' : 'stretch', TAIL.huge ? 0.4 : 0.6);
      toast(TAIL.huge ? 'BIG TAIL' : 'Tail back to normal');
      cam.dist = TAIL.huge ? Math.max(cam.dist, 7.5) : cr.cfg.camDist;   // step back to see it
      uiKey = '';
    }
    if (input.throwBall) {
      if (TAIL.state === 'idle') tailShoot(); else if (TAIL.state === 'hold' || TAIL.state === 'reel') tailThrow();
      else if (TAIL.state === 'hook') {   // let go and fly
        TAIL.state = 'back'; cr.vel.y += 2; sfx('snap', 0.7);
      }
    }
    if (input.roll && TAIL.huge && TAIL.state === 'idle') tailWhip();   // the big tail's Q is a whip, not a bark
    if (input.crouch) {
      if ((TAIL.state === 'hold' || TAIL.state === 'reel') && TAIL.held) tailSqueeze();
      else if (TAIL.state === 'idle' && TAIL.huge) tailSlam();
    }
    if (TAIL.state === 'whip' || TAIL.state === 'slam') { it.mag = 0; it.wx = it.wz = 0; it.jump = false; }
    if (TAIL.held && !TAIL.huge) { const m = massOf(TAIL.held), k = clamp(1.1 - m * 0.3, 0.45, 1); it.mag *= k; it.wx *= k; it.wz *= k; }   // heavy things slow you down
    cr.swinging = TAIL.state === 'hook' && !cr.grounded;
  }
  // The tail itself, after the dog has moved.
  function updateTail(cr, dt) {
    TAIL.hugeK = damp(TAIL.hugeK, TAIL.huge ? 1 : 0, 6, dt);
    TAIL.squeeze = Math.max(0, TAIL.squeeze - dt * 2.5);
    TAIL.t += dt;
    TAIL.lastTip.copy(TAIL.tip);
    const root = tailRoot(new T.Vector3());
    const moveTip = (goal, speed) => {
      const d = TAIL.tip.distanceTo(goal);
      if (d <= speed * dt) { TAIL.tip.copy(goal); return true; }
      TAIL.tip.lerp(goal, speed * dt / d);
      return false;
    };
    TAIL.hit = null;
    switch (TAIL.state) {
      case 'idle': TAIL.tip.copy(root); break;
      case 'shoot': {
        const goal = TAIL.target ? thingCentre(TAIL.target, new T.Vector3()) : TAIL.anchor;
        if (TAIL.target && (TAIL.target.o.carried || TAIL.target.o.popped || TAIL.target.o.off)) { TAIL.state = 'back'; break; }
        const reached = moveTip(goal, lerp(42, 34, TAIL.hugeK));
        if (root.distanceTo(TAIL.tip) > tailRange() + 3) { TAIL.state = 'back'; sfx('snap', 0.5); break; }
        if (!reached) break;
        if (TAIL.target) grabbed(TAIL.target);
        else if (TAIL.miss) { TAIL.state = 'back'; sfx('snap', 0.6); }
        else {
          TAIL.state = 'hook';
          const body = tv.set(cr.pos.x, cr.pos.y + 0.35, cr.pos.z);
          TAIL.rope = Math.max(1.2, body.distanceTo(TAIL.anchor) * 0.88);   // it tightens a little: a yank
          sfx('thunk', 0.6); sfx('snap', 0.4);
        }
        break;
      }
      case 'reel': if (moveTip(holdPoint(new T.Vector3()), 14)) TAIL.state = 'hold'; placeHeld(dt); break;
      case 'hold': TAIL.tip.lerp(holdPoint(new T.Vector3()), 1 - Math.exp(-14 * dt)); placeHeld(dt); break;
      case 'hook': {
        TAIL.tip.copy(TAIL.anchor);
        if (input.up) TAIL.rope = Math.max(1.2, TAIL.rope - 7 * dt);   // hold jump: reel yourself up
        const b = tv.set(cr.pos.x, cr.pos.y + 0.35, cr.pos.z).sub(TAIL.anchor), L = b.length();
        if (L > TAIL.rope && L > 1e-3) {   // the rope pulls: keep the body on the sphere, drop the outward speed
          b.multiplyScalar(1 / L);
          cr.pos.addScaledVector(b, -(L - TAIL.rope));
          const vn = cr.vel.dot(b);
          if (vn > 0) cr.vel.addScaledVector(b, -vn);
          if (cr.grounded && b.y < -0.2) { cr.grounded = false; cr.state = 'land'; }
          collideWalls(cr, cr.cfg.radius, cr.cfg.height, cr.cfg.step);
        }
        if (L > tailRange() * 1.8) { TAIL.state = 'back'; sfx('snap'); }
        break;
      }
      case 'back': if (moveTip(root, 40)) TAIL.state = 'idle'; break;
      case 'whip': {
        const w = TAIL.whip;
        w.t += dt;
        const u = Math.min(1, w.t / w.dur), a = w.yaw0 + Math.PI + u * Math.PI * 2, reach = lerp(1.2, 4.3, TAIL.hugeK) * Math.sin(Math.min(1, u * 4) * Math.PI / 2);
        cr.yaw = w.yaw0 + u * Math.PI * 2;   // the dog spins with it
        TAIL.tip.set(cr.pos.x + Math.sin(a) * reach, cr.visY + 0.35, cr.pos.z + Math.cos(a) * reach);
        const tx = Math.cos(a), tz = -Math.sin(a);   // the way the tip is moving
        for (const q of shoveables()) {
          if (w.hit.has(q.b)) continue;
          const dx = q.b.pos.x - cr.pos.x, dz = q.b.pos.z - cr.pos.z, d = Math.hypot(dx, dz);
          if (d > reach + 0.8 || Math.abs(q.y - cr.pos.y) > 2.5) continue;
          const da = Math.atan2(Math.sin(Math.atan2(dx, dz) - a), Math.cos(Math.atan2(dx, dz) - a));
          if (Math.abs(da) > 0.45) continue;
          w.hit.add(q.b);
          shove(q.b, tx * 11 + dx / (d || 1) * 6, 6, tz * 11 + dz / (d || 1) * 6, q.m);
          if (q.ball) q.b.state = 'thrown';
          sfx('kick', 1); sfx('thunk', 0.6);
        }
        if (u >= 1) { TAIL.state = 'idle'; TAIL.whip = null; }
        break;
      }
      case 'slam': {
        const s = TAIL.slam, fx = Math.sin(cr.yaw), fz = Math.cos(cr.yaw);
        s.t += dt;
        const u = s.t / s.dur, reach = lerp(1, 3.4, TAIL.hugeK);
        // Up and over the head, then down in front.
        const ang = u < 0.45 ? lerp(-0.3, 1.9, u / 0.45) : lerp(1.9, 3.05, Math.min(1, (u - 0.45) / 0.12));
        TAIL.tip.set(cr.pos.x - fx * Math.cos(ang) * reach, cr.visY + 0.35 + Math.sin(ang) * reach * 1.1, cr.pos.z - fz * Math.cos(ang) * reach);
        if (!s.done && u >= 0.57) { s.done = true; slamImpact(TAIL.tip.x, TAIL.tip.z); }
        if (u >= 1) { TAIL.state = 'idle'; TAIL.slam = null; }
        break;
      }
    }
    if (dt > 0) TAIL.tipVel.copy(TAIL.tip).sub(TAIL.lastTip).multiplyScalar(1 / dt);
    if (TAIL.state === 'idle') TAIL.tipVel.set(0, 0, 0);
    if (TAIL.state !== 'idle' && TAIL.state !== 'hook') {   // a moving tail knocks over pins and dominoes
      const r = tailRadius() * 1.6;
      TAIL.hit = { pos: new T.Vector3(TAIL.tip.x, TAIL.tip.y - r, TAIL.tip.z), vel: TAIL.tipVel.clone(), r, h: r * 2 };
    }
  }
  // Drawn after the skeleton is posed: a chain of joints and bones from the base of the tail to its tip.
  const CURL = [[0.45, -0.35], [1.05, -0.25], [1.4, 0.15], [1.25, 0.55], [0.9, 0.55], [0.8, 0.25], [1.0, 0.1]];   // [up, forward] over the back
  function renderTail(dt) {
    const sh = FORMS.shiba, on = P.form === 'shiba' && !MORPH.on && !sh.off;
    const active = on && (TAIL.state !== 'idle' || TAIL.hugeK > 0.03);
    tailJoints.visible = tailBones.visible = active;
    sh.N.tail1.visible = !active;
    if (slamRing.visible) {
      const u = (slamRing.userData.t += dt) / 0.5;
      slamRing.scale.setScalar(0.5 + u * 7); slamRing.material.opacity = Math.max(0, 0.7 * (1 - u));
      if (u >= 1) slamRing.visible = false;
    }
    if (!active) return;
    sh.root.updateMatrixWorld(true);
    const root = tailRoot(new T.Vector3()), fx = Math.sin(sh.yaw), fz = Math.cos(sh.yaw), s = lerp(0.35, 2.3, TAIL.hugeK);
    const t = performance.now() / 1000, pts = [root.clone()];
    if (TAIL.state === 'idle') {   // the big curl, wagging
      const wag = Math.sin(t * 5) * 0.18;
      for (const [u, f] of CURL) {   // curled over to one side of the back, like a real Shiba's, so you can see past it
        const side = (0.2 + 0.35 * u) * s + wag * u * s;
        pts.push(new T.Vector3(root.x + fx * f * s + fz * side, root.y + u * s * 0.9, root.z + fz * f * s - fx * side));
      }
      TAIL.tip.copy(pts[pts.length - 1]);
    } else {
      const tip = TAIL.tip, d = root.distanceTo(tip), lift = Math.min(0.9, d * 0.12) + 0.2 * s;
      const m1 = new T.Vector3(root.x - fx * 0.12 * s, root.y + 0.3 * Math.max(1, s), root.z - fz * 0.12 * s);
      for (let i = 1; i < 6; i++) {
        const q = m1.clone().lerp(tip, i / 6);
        q.y += Math.sin(Math.PI * i / 6) * lift;
        if (TAIL.squeeze > 0) q.x += Math.sin(t * 40 + i) * 0.05 * TAIL.squeeze;
        pts.push(i === 1 ? m1 : q);
      }
      pts.push(tip.clone());
    }
    const curve = new T.CatmullRomCurve3(pts), jr = tailRadius() * 0.45, pr = jr * 0.72;
    const n = clamp(Math.round(curve.getLength() / lerp(0.09, 0.45, TAIL.hugeK)), 6, TAIL_MAX);   // joints along the tail
    let prev = null;
    for (let i = 0; i < n; i++) {
      const q = curve.getPointAt(i / (n - 1), new T.Vector3());
      tM.compose(q, tQ.identity(), tS.setScalar(jr * (i === n - 1 ? 1.3 : 1)));   // the tip joint is the one that grips
      tailJoints.setMatrixAt(i, tM);
      if (prev) {
        tailDir.copy(q).sub(prev);
        const len = tailDir.length();
        tQ.setFromUnitVectors(tailUp, tailDir.multiplyScalar(1 / Math.max(len, 1e-6)));
        tM.compose(tv.copy(prev).add(q).multiplyScalar(0.5), tQ, tS.set(pr, len, pr));
        tailBones.setMatrixAt(i - 1, tM);
      }
      prev = q;
    }
    tailJoints.count = n; tailBones.count = n - 1;
    tailJoints.instanceMatrix.needsUpdate = true; tailBones.instanceMatrix.needsUpdate = true;
  }
  // Bits of popped crates and beach balls, and bringing them back.
  const DEBRIS = [];
  function updateDebris(dt) {
    for (let i = DEBRIS.length - 1; i >= 0; i--) {
      const d = DEBRIS[i], m = d.mesh;
      d.t += dt;
      d.vel.y -= (d.flutter ? 6 : 18) * dt;
      if (d.flutter) { d.vel.x *= Math.exp(-1.5 * dt); d.vel.z *= Math.exp(-1.5 * dt); }
      m.position.addScaledVector(d.vel, dt);
      const g = groundBelow({ pos: m.position }, 0.05, 0.4);
      if (m.position.y < g + 0.02) { m.position.y = g + 0.02; d.vel.y *= -0.3; d.vel.x *= 0.6; d.vel.z *= 0.6; d.spin.multiplyScalar(0.5); }
      m.rotation.x += d.spin.x * dt; m.rotation.y += d.spin.y * dt; m.rotation.z += d.spin.z * dt;
      if (d.t > 3) m.scale.setScalar(Math.max(0.001, 1 - (d.t - 3) * 2));
      if (d.t > 3.5) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); DEBRIS.splice(i, 1); }
    }
    for (const p of PROPS) {
      if (!p.popped) continue;
      p.popped -= dt;
      if (p.popped <= 0) { p.popped = 0; p.carried = false; p.mesh.visible = true; resetProp(p); sfx('pop', 0.4); }
    }
  }

