  /* ---------------------------------------------------------------- STRETCH
     A power (module `stretch`, ability power:stretch): her arms and legs stretch like a rubber superhero's. The
     skeleton itself stretches: each joint's offset and bone grow, and a long reach threads extra joints along the limb.
     With empty hands:
       F / left click / X / USE in the air    shoot an arm to a high point and swing on it; F again or jump lets go
       aim (right mouse / LT / AIM) + F       grab what the crosshair is on and yank it to her (still aiming when it
                                               arrives: fling it where she aims); aimed at a wall or ledge: swing from it
       F on the ground                        stretch punch: the nearest person or thing 2.5-16 m ahead gets knocked away
                                               (an item is yanked into her hand instead; close up it stays a kick)
       keep F held as a punch lands           wrap and bind: the arm coils round them and holds them (F again yanks them in)
       crouch + F                             slingshot: both hands plant ahead, she pulls back, then launches
       crouch, then jump                      spring legs: a much higher jump
       jump at any wall                       wall-crawl: stretching hands reach for holds, so any wall can be climbed
       ` / right stick click / Stilts         stilts: long legs, a long stride, stepping up onto cars and walls
       falling hard                           her legs reach for the ground and soak up the landing
     kit.stretch('armL' | 'armR' | 'legL' | 'legR', k) sets a stretch by hand (k = 1 is rest). */
  const STRETCH = { arms: { L: null, R: null }, swing: null, yank: null, sling: null, binds: [], spring: 0, stilts: false, stiltK: 1, catchK: 1, stride: 1, aim: 0, aiming: false, manual: {}, cd: 0, held: { mouse: false, touch: false } };
  const MAX_REACH = 22;
  for (const S of ['L', 'R']) STRETCH.arms[S] = { S, state: 'idle', tip: new T.Vector3(), goal: null, k: 1, t: 0, onArrive: null };
  const LIMBS = { armL: ['elbowL', 'forearmL', 'wristL'], armR: ['elbowR', 'forearmR', 'wristR'], legL: ['kneeL', 'ankleL'], legR: ['kneeR', 'ankleR'] };
  const stretchUnlocked = () => MOD.stretch && can('power', 'stretch');
  function stretchOn() { return !TWO.inP2 && stretchUnlocked() && P.form === 'human' && ctrl === 'human' && !MORPH.on; }
  const handsFree = () => !(MOD.items && ITEMS.hand && !ITEMS.stow);
  // Is the use button still held? (for wrap and bind)
  function useHeld() {
    if (STRETCH.held.mouse || STRETCH.held.touch || (typeof keys !== 'undefined' && keys.has('KeyF'))) return true;
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const g of list) if (g && g.connected && g.buttons[2] && g.buttons[2].pressed) return true;
    return false;
  }
  window.addEventListener('pointerdown', (e) => { if (e.button === 0 && e.pointerType === 'mouse') STRETCH.held.mouse = true; }, true);
  window.addEventListener('pointerup', (e) => { if (e.button === 0) STRETCH.held.mouse = false; }, true);
  // Stretch a limb: k times its rest length, every bone in the chain.
  function setLimb(limb, k) {
    for (const n of LIMBS[limb]) {
      const g = nodes[n], r = g.userData.restP;
      g.position.copy(r).multiplyScalar(k);
      const b = g.userData.bone;
      if (b) { b.position.copy(r).multiplyScalar(k * 0.5); b.scale.y = r.length() * k; }
    }
  }
  const limbRest = (limb) => LIMBS[limb].reduce((a, n) => a + nodes[n].userData.restP.length(), 0) * RIG_SCALE;
  const sV = new T.Vector3(), sW = new T.Vector3(), sQ = new T.Quaternion();
  const shoulderPos = (S, out) => nodes['shoulder' + S].getWorldPosition(out);
  // Point a straightened arm at a world point and stretch it to reach.
  function aimArmAt(S, point) {
    const sh = nodes['shoulder' + S];
    for (const n of ['elbow', 'forearm', 'wrist']) nodes[n + S].rotation.set(0, 0, 0);
    setLimb('arm' + S, 1);
    sh.updateMatrixWorld(true);
    const a = shoulderPos(S, new T.Vector3()), cur = nodes['wrist' + S].getWorldPosition(new T.Vector3()).sub(a).normalize(), want = sV.copy(point).sub(a);
    const dist = want.length();
    want.normalize();
    const pq = sh.parent.getWorldQuaternion(new T.Quaternion()).invert();
    sh.quaternion.copy(pq.multiply(sQ.setFromUnitVectors(cur, want).multiply(sh.getWorldQuaternion(new T.Quaternion()))));
    const k = Math.max(1, dist / (limbRest('arm' + S) + 0.08));
    setLimb('arm' + S, k);
    return k;
  }
  // ---- targets and anchors
  function stretchTargets() {
    const L = snareTargets();
    if (MOD.items) for (const it of ITEMS.world) if (!it.flying) L.push({ kind: 'item', o: it, pos: it.pos, r: 0.2, h: 0.15 });
    L.push(...breakTargets(), ...LK.switches.map((s) => ({ kind: 'switch', o: s, pos: s.pos, r: 0.25, h: 1.2 })));
    return L;
  }
  function nearestGrab() {   // in front of her, 2.5 to 16 m
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
    let best = null, bs = Infinity;
    for (const t of stretchTargets()) {
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d < 2.5 || d > 16 || Math.abs(t.pos.y - P.pos.y) > 6) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < 0.75) continue;
      const s = d * (2 - cos);
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }
  function findSwingAnchor() {   // up and ahead: the hit closest to a good swinging angle
    const from = shoulderPos('R', new T.Vector3()), sp = Math.hypot(P.vel.x, P.vel.z);
    const yaw0 = sp > 1 ? Math.atan2(P.vel.x, P.vel.z) : Math.atan2(-Math.sin(cam.yaw), -Math.cos(cam.yaw));
    let best = null, bs = Infinity;
    for (const dy of [0, 0.3, -0.3, 0.6, -0.6]) for (let el = 0.6; el <= 1.35; el += 0.075) {
      const sc = Math.abs(el - 0.95) + Math.abs(dy) * 0.8;
      if (sc >= bs) continue;
      const c = Math.cos(el), dx = Math.sin(yaw0 + dy) * c, dz = Math.cos(yaw0 + dy) * c, dyv = Math.sin(el);
      for (let d = 3; d < MAX_REACH; d += 0.4) {
        const x = from.x + dx * d, y = from.y + dyv * d, z = from.z + dz * d;
        if (insideSolid(x, y, z)) { bs = sc; best = new T.Vector3(x - dx * 0.2, y - dyv * 0.2, z - dz * 0.2); break; }
      }
    }
    return best;
  }
  const surfaceNear = (p) => [[0, 0, 0], [0, -0.25, 0], [0.25, 0, 0], [-0.25, 0, 0], [0, 0, 0.25], [0, 0, -0.25], [0, 0.25, 0]].some(([a, b, c]) => insideSolid(p.x + a, p.y + b, p.z + c));
  // ---- arms
  function shoot(S, goal, onArrive) {
    const A = STRETCH.arms[S];
    A.state = 'out'; A.goal = goal; A.onArrive = onArrive; A.t = 0;
    A.tip.copy(nodes['hand' + S].getWorldPosition(sW));
    sfx('stretch', 1, P.pos); sfx('whoosh', 0.6, P.pos);
  }
  const goalPos = (g, out) => g.isVector3 ? out.copy(g) : out.set(g.pos.x, g.pos.y + (g.h || 0) * 0.5, g.pos.z);
  function updateArm(A, dt) {
    A.t += dt;
    if (A.state === 'out') {
      const g = goalPos(A.goal, sV), d = A.tip.distanceTo(g), step = 75 * dt;
      if (d <= step || A.t > 0.6) { A.tip.copy(g); A.state = 'hold'; const f = A.onArrive; A.onArrive = null; if (f) f(); }
      else A.tip.lerp(g, step / d);
    } else if (A.state === 'hold') { if (A.goal) goalPos(A.goal, A.tip); }
    else if (A.state === 'back') {
      const home = bodyPoint(A.S === 'R' ? 0.25 : -0.25, 1.0, 0.1, sW), d = A.tip.distanceTo(home), step = 60 * dt;
      if (d <= step + 0.3) { A.state = 'idle'; sfx('snap', 0.4, P.pos); } else A.tip.lerp(home, step / d);
    }
  }
  const armBack = (S) => { const A = STRETCH.arms[S]; if (A.state !== 'idle') { A.state = 'back'; A.goal = null; } };
  // ---- the moves
  function startSwing(anchor) {
    const S = 'R';
    shoot(S, anchor.clone(), () => {
      const C = P.pos.clone().add(sV.set(0, 1.35 * HERO_K, 0));
      STRETCH.swing = { A: anchor.clone(), L: Math.max(2.5, C.distanceTo(anchor) * 0.92), S, t: 0 };
      if (P.grounded) { P.vel.y = Math.max(P.vel.y, 4); P.grounded = false; }
      P.act = null; P.glide = false; P.climb = null;
      sfx('thunk', 0.6, anchor); sfx('snap', 0.6, P.pos);
    });
  }
  function releaseSwing(boost) {
    const W = STRETCH.swing;
    if (!W) return;
    STRETCH.swing = null; armBack(W.S); P.flingT = 2;
    if (boost) { P.vel.y = Math.max(P.vel.y, 0) + 5.5; P.airJumps = 1; sfx('jump', 1, P.pos); }
  }
  function startYank(t) {
    if (t.kind === 'car') { const top = new T.Vector3(t.pos.x, t.pos.y + t.h, t.pos.z); return startSwing(top); }   // too heavy: it pulls her instead
    const S = t.pos.clone().sub(P.pos).cross(UPV).y > 0 ? 'L' : 'R';
    shoot(S, t, () => {
      if (t.kind === 'drone') { droneBreak(t.o); armBack(S); return; }
      if (t.kind === 'ped' && t.o.item) { const it = crewDrop(t.o); armBack(S); if (it) pickUpItem(it); toast('Snatched it!'); return; }   // take what they hold
      STRETCH.yank = { t, S, t0: 0, from: t.pos.clone() };
      if (t.kind === 'ped') { t.o.state = 'carried'; t.o.vel.set(0, 0, 0); }
      sfx('grab', 1, t.pos);
    });
  }
  function updateYank(dt) {
    const Y = STRETCH.yank;
    if (!Y) return;
    Y.t0 += dt;
    const f = smooth(clamp(Y.t0 / 0.4, 0, 1)), t = Y.t, o = t.o;
    const goal = bodyPoint(Y.S === 'R' ? 0.3 : -0.3, 0.6, 0.9, new T.Vector3());
    const p = new T.Vector3().lerpVectors(Y.from, goal, f);
    p.y += Math.sin(f * Math.PI) * 1.2;
    t.pos.copy(p);
    if (o.vel) o.vel.set(0, 0, 0);
    if (t.kind === 'item') { o.root.position.copy(p); o.grounded = false; }
    if (Y.t0 < 0.4) return;
    STRETCH.yank = null; armBack(Y.S);
    const fling = STRETCH.aiming, dir = fling ? new T.Vector3().copy(aimRay.point).sub(p).normalize() : null;
    if (t.kind === 'item') { if (fling) { o.vel.copy(dir).multiplyScalar(16); o.flying = true; o.thrower = 'hero'; o.hit = new Set(); } else { pickUpItem(o); return; } }
    else if (t.kind === 'ped') { o.state = 'walk'; knockPed(o, fling ? dir.x * 9 : 0, fling ? 4 : 1, fling ? dir.z * 9 : 0); }
    else if (o.vel) { if (fling) o.vel.copy(dir).multiplyScalar(14 / Math.sqrt(Math.max(0.3, (o.k && o.k.mass) || (o.cfg && o.cfg.mass) || 1))); else o.vel.set(0, 1, 0); if ('grounded' in o) o.grounded = false; }
    sfx(fling ? 'throw' : 'thunk', 1, p);
  }
  function startPunch(t) {   // a fist at range: knock it away, or (use still held) wrap round it and hold it
    if (t.kind === 'item') return startYank(t);
    const S = t.pos.clone().sub(P.pos).cross(UPV).y > 0 ? 'L' : 'R';
    shoot(S, t, () => {
      const dir = t.pos.clone().sub(P.pos).setY(0).normalize();
      if (useHeld() && t.kind !== 'car' && t.kind !== 'drone') {
        STRETCH.binds.push({ t, S, time: 4 });
        if (t.kind === 'ped') { t.o.state = 'snared'; t.o.snare = 4; t.o.t = 0; t.o.cross = null; t.o.vel.set(0, 0, 0); }
        else if (t.o.vel) { t.o.vel.set(0, 0, 0); t.o.snare = 4; }
        sfx('stretch', 0.8, t.pos); sfx('grab', 1, t.pos);
        return;
      }
      if (t.kind === 'car') sfx('clang', 1, t.pos); else itemHit(t, dir, 9, { sound: 'crack', daze: 2 });
      cam.shake = Math.max(cam.shake, 0.12);
      armBack(S);
    });
    sfx('whoosh', 1, P.pos);
  }
  function updateBinds(dt) {
    for (let i = STRETCH.binds.length - 1; i >= 0; i--) {
      const B = STRETCH.binds[i];
      B.time -= dt;
      const far = B.t.pos.distanceTo(P.pos) > MAX_REACH;
      if (B.t.kind === 'ped') { B.t.o.snare = Math.max(B.t.o.snare || 0, 0.2); if (B.t.o.state !== 'snared') B.time = 0; }
      else if (B.t.o.vel) { B.t.o.vel.set(0, Math.min(0, B.t.o.vel.y), 0); B.t.o.snare = Math.max(B.t.o.snare || 0, 0.2); }
      if (B.time <= 0 || far || !stretchOn()) { STRETCH.binds.splice(i, 1); armBack(B.S); if (B.t.kind === 'ped') B.t.o.snare = 0.01; }
    }
  }
  function bindCoil(B) {   // the arm wound round what it holds
    const c = new T.Vector3(B.t.pos.x, B.t.pos.y, B.t.pos.z), r = (B.t.r || 0.3) + 0.06, h = (B.t.h || 1) * 0.9, out = [];
    for (let i = 0; i <= 40; i++) { const f = i / 40, a = f * Math.PI * 2 * 3.5 + performance.now() / 400; out.push(new T.Vector3(c.x + Math.cos(a) * r, c.y + h * (0.15 + 0.7 * f), c.z + Math.sin(a) * r)); }
    return out;
  }
  function startSling() {
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), from = shoulderPos('R', new T.Vector3()), anchors = [];
    for (const side of [-1, 1]) {
      const yaw = P.yaw + side * 0.22;
      let hit = null;
      for (let d = 2; d < 12 && !hit; d += 0.3) {
        const x = from.x + Math.sin(yaw) * d, y = from.y + 0.15 * d, z = from.z + Math.cos(yaw) * d;
        if (insideSolid(x, y, z)) hit = new T.Vector3(x, y, z);
      }
      anchors.push(hit || new T.Vector3(P.pos.x + Math.sin(yaw) * 3.5, groundBelow({ pos: sV.set(P.pos.x + Math.sin(yaw) * 3.5, P.pos.y + 1, P.pos.z + Math.cos(yaw) * 3.5) }, 0.2, 1.5) + 0.05, P.pos.z + Math.cos(yaw) * 3.5));   // nothing ahead: hands into the ground
    }
    STRETCH.sling = { anchors, t: 0, fx, fz, launched: false };
    shoot('R', anchors[0], null); shoot('L', anchors[1], null);
  }
  function launchSling() {
    const G = STRETCH.sling;
    if (!G) return;
    const charge = clamp(G.t / 0.9, 0.3, 1), mid = new T.Vector3().addVectors(G.anchors[0], G.anchors[1]).multiplyScalar(0.5);
    const dir = mid.sub(P.pos).setY(0).normalize();
    dir.y = 0.75; dir.normalize();
    const sp = 12 + 10 * charge;
    P.vel.set(dir.x * sp, dir.y * sp, dir.z * sp); P.grounded = false; P.act = null; P.crouch = P.wantCrouch = false; P.flingT = 2.5;
    STRETCH.sling = null; armBack('L'); armBack('R');
    sfx('snap', 1, P.pos); sfx('whoosh', 1, P.pos); cam.shake = Math.max(cam.shake, 0.15);
  }
  // ---- input (before her movement) and physics (after it)
  function stretchAction() {   // the use press, with empty hands
    if (!stretchOn() || !handsFree()) return false;
    if (STRETCH.swing) { releaseSwing(false); return true; }
    if (STRETCH.sling) { launchSling(); return true; }
    if (STRETCH.binds.length) { const B = STRETCH.binds.pop(); if (B.t.kind === 'ped') B.t.o.snare = 0.01; STRETCH.arms[B.S].state = 'idle'; startYank(B.t); return true; }   // F again: reel the bound one in
    if (STRETCH.yank || STRETCH.cd > 0) return true;
    if (P.climb || P.hang || P.pole || P.bar || P.wallrun || P.swim || P.zip || P.mantle || riding || RD.on || P.carry || (P.act && /netted|bonk|dazed/.test(P.act.type))) return false;
    STRETCH.cd = 0.25;
    if ((P.crouch || input.down) && P.grounded) { startSling(); return true; }
    if (STRETCH.aiming) {
      updateAimRay();
      if (aimRay.target) { startYank(aimRay.target); return true; }
      if (aimRay.point.distanceTo(P.pos) < MAX_REACH && surfaceNear(aimRay.point)) { startSwing(aimRay.point.clone()); return true; }
      shoot('R', aimRay.point.clone().sub(P.pos).setLength(Math.min(MAX_REACH, aimRay.point.distanceTo(P.pos))).add(P.pos), () => armBack('R'));   // a miss: out and back
      return true;
    }
    if (!P.grounded) { const a = findSwingAnchor(); if (a) startSwing(a); else shoot('R', bodyPoint(0.2, 8, 6, new T.Vector3()), () => armBack('R')); return true; }
    const g = nearestGrab();
    if (g) { startPunch(g); return true; }
    return false;   // nothing at range: it stays a kick
  }
  function stretchInput() {
    if (!stretchOn()) return;
    STRETCH.aiming = handsFree() && aimHeld() && !PM.on;
    if (STRETCH.swing && input.jump) { input.jump = false; releaseSwing(true); return; }
    if ((input.kick || input.use) && stretchAction()) { input.kick = false; input.use = false; }
  }
  const BASE = { on: false, step: 0, standH: 0 };
  (function stiltsButton() {
    const tools = $('tools');
    if (!tools) return;
    const b = document.createElement('button'); b.id = 'bStilts'; b.type = 'button'; b.textContent = 'Stilts';
    b.style.display = MOD.stretch && stretchUnlocked() ? '' : 'none';
    tools.insertBefore(b, $('bTrail') || null);
    tap('bStilts', () => { pressed.stilts = true; });
  })();
  function toggleStilts() {
    if (!stretchOn()) return;
    STRETCH.stilts = !STRETCH.stilts;
    sfx('stretch', 1, P.pos);
    toast(STRETCH.stilts ? 'Stilts' : 'Stilts off');
  }
  window.addEventListener('keydown', (e) => { if (e.code === 'Backquote' && !e.repeat && !PM.on) pressed.stilts = true; });
  function updateStretch(dt) {
    STRETCH.cd = Math.max(0, STRETCH.cd - dt);
    if (input.stilts) toggleStilts();
    if (STRETCH.stilts && (!stretchOn() || P.swim || P.climb || riding || RD.on || P.crouch)) { STRETCH.stilts = false; }
    STRETCH.stiltK = damp(STRETCH.stiltK, STRETCH.stilts ? 3 : 1, 6, dt);
    const lift = limbRest('legL') * (STRETCH.stiltK - 1);
    if (lift > 0.002) {   // long legs step up onto cars and low walls
      if (!BASE.on) { BASE.on = true; BASE.step = TUNE.step; BASE.standH = TUNE.standH; }
      TUNE.step = BASE.step + lift; TUNE.standH = BASE.standH + lift;
    } else if (BASE.on) { BASE.on = false; TUNE.step = BASE.step; TUNE.standH = BASE.standH; }
    STRETCH.stride = 1 + 0.35 * (STRETCH.stiltK - 1);
    // falling hard: the legs reach down for the ground
    let catchK = 1;
    if (stretchOn() && !P.grounded && P.vel.y < -7 && !P.climb && !STRETCH.swing) {
      const h = P.pos.y - groundBelow(P, TUNE.radius, 0.1), L = limbRest('legL');
      if (h < 2.6) catchK = clamp((h + L) / L, 1, 2.8);
    }
    STRETCH.catchK = catchK > STRETCH.catchK ? catchK : damp(STRETCH.catchK, 1, 8, dt);
    updateBinds(dt);
    STRETCH.aim = damp(STRETCH.aim, STRETCH.aiming && stretchOn() ? 1 : 0, 12, dt);
    if (STRETCH.aiming && stretchOn()) { updateAimRay(); P.yaw = Math.atan2(aimRay.d.x, aimRay.d.z); }
    const on = stretchOn();
    if (!on) for (const S of ['L', 'R']) extraJoints[S].count = 0;
    if (!on || P.climb || P.swim || RD.on || riding) { if (STRETCH.swing) releaseSwing(false); STRETCH.sling = null; }
    for (const S of ['L', 'R']) updateArm(STRETCH.arms[S], dt);
    updateYank(dt);
    STRETCH.spring = Math.max(0, STRETCH.spring - dt * 2.5);
    const W = STRETCH.swing;
    if (W) {   // a pendulum on her stretched arm: the rope only pulls, never pushes
      W.t += dt;
      const C = P.pos.clone().add(sV.set(0, 1.35 * HERO_K, 0)), d = C.clone().sub(W.A), len = d.length();
      // steer and pump: input pushes along the swing
      const yaw = cam.yaw, mx = input.mx, my = input.my, ix = -Math.sin(yaw) * my - Math.cos(yaw) * mx, iz = -Math.cos(yaw) * my + Math.sin(yaw) * mx;
      P.vel.x += ix * 10 * dt; P.vel.z += iz * 10 * dt;
      W.L = Math.max(2.5, W.L - 1.2 * dt);   // reel in a little: swings speed up
      if (len > W.L) {
        const n = d.multiplyScalar(1 / len);
        P.pos.addScaledVector(n, W.L - len);
        const vr = P.vel.dot(n);
        if (vr > 0) P.vel.addScaledVector(n, -vr);
      }
      P.grounded = false; P.act = null; P.flingT = 0.5;
      const hs = Math.hypot(P.vel.x, P.vel.z);
      if (hs > 1) P.yaw = Math.atan2(P.vel.x, P.vel.z);
      if (W.t > 0.3 && (P.pos.y < groundBelow(P, TUNE.radius, 0.2) + 0.1 || W.t > 8)) releaseSwing(false);   // feet down, or held too long
    }
    const G = STRETCH.sling;
    if (G) {   // pulled back against her stretching arms, then fired
      G.t += dt;
      if (STRETCH.arms.R.state === 'hold' && STRETCH.arms.L.state === 'hold') {
        P.pos.x -= G.fx * 1.8 * dt; P.pos.z -= G.fz * 1.8 * dt;
        P.vel.set(0, P.vel.y, 0); P.yaw = Math.atan2(G.fx, G.fz);
        if (G.t > 1.2) launchSling();
      } else if (G.t > 1) { STRETCH.sling = null; armBack('L'); armBack('R'); }
    }
  }
  // ---- the pose and the stretched skeleton
  const extraMax = 160;
  const extraJoints = { L: null, R: null };
  for (const [S, col] of [['L', HERO.colors.left], ['R', HERO.colors.right]]) {
    const m = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ color: col, roughness: 0.45 }), extraMax);
    m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); extraJoints[S] = m;
  }
  const eM = new T.Matrix4(), eQ = new T.Quaternion(), eS = new T.Vector3();
  function threadJoints(S, chains) {   // small joints every 30 cm along a long limb, so a stretch still reads as a skeleton
    const m = extraJoints[S];
    let n = 0;
    for (const pts of chains) for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = a.distanceTo(b), k = Math.floor(d / 0.3);
      for (let j = 1; j < k && n < extraMax; j++) m.setMatrixAt(n++, eM.compose(sV.lerpVectors(a, b, j / k), eQ, eS.setScalar(0.016)));
    }
    m.count = n; m.instanceMatrix.needsUpdate = true;
  }
  function poseStretch(dt) {
    const chains = { L: [], R: [] };
    const springK = 1 + 0.45 * Math.sin(Math.PI * clamp(1 - STRETCH.spring, 0, 1)) * (STRETCH.spring > 0 ? 1 : 0);
    const reachK = Math.max(springK, STRETCH.catchK);   // legs reaching down (spring, catch): the feet go down, not the body up
    let legK = Math.max(reachK, STRETCH.stiltK);
    const crawl = P.climb && P.climb.stretchy;
    for (const S of ['L', 'R']) {
      const A = STRETCH.arms[S], manual = STRETCH.manual['arm' + S];
      if (crawl && A.state === 'idle') {   // wall-crawl: each hand stretches up the wall for the next hold
        const c = P.climb, s = S === 'L' ? 1 : -1, ph = c.phase + (S === 'L' ? 0 : Math.PI);
        const rx = c.nz, rz = -c.nx, up = 1.9 + 0.5 * Math.sin(ph);
        rig.updateMatrixWorld(true);
        A.k = aimArmAt(S, sV.set(P.pos.x - c.nx * 0.05 + rx * s * 0.35, P.pos.y + up * HERO_K, P.pos.z - c.nz * 0.05 + rz * s * 0.35).clone());
        curlFingers(S, s, 0.9);
      } else if (A.state !== 'idle') {
        rig.updateMatrixWorld(true);
        A.k = aimArmAt(S, A.tip);
        curlFingers(S, S === 'L' ? 1 : -1, A.state === 'hold' ? 1.2 : 0.2);
      } else { A.k = damp(A.k, 1, 14, dt); setLimb('arm' + S, manual || A.k); }
      setLimb('leg' + S, STRETCH.manual['leg' + S] || legK);
    }
    if (reachK > STRETCH.stiltK) nodes.pelvis.position.y -= (reachK - Math.max(1, STRETCH.stiltK)) * LIMBS.legL.reduce((a, n) => a + nodes[n].userData.restP.length(), 0);
    if (STRETCH.swing) {   // legs trail, the free arm reaches out
      const O = STRETCH.swing.S === 'R' ? 'L' : 'R';
      nodes['shoulder' + O].rotation.set(-0.6, 0, (O === 'L' ? 1 : -1) * 1.1);
      for (const [S, s] of SIDES) { nodes['hip' + S].rotation.x = -0.5 + 0.35 * s * Math.sin(STRETCH.swing.t * 3); nodes['knee' + S].rotation.x = 0.9; }
    }
    if (STRETCH.sling) {   // leaning back against the pull
      nodes.pelvis.rotation.x -= 0.35; for (const [S] of SIDES) { nodes['hip' + S].rotation.x = -0.9; nodes['knee' + S].rotation.x = 1.3; nodes['ankle' + S].rotation.x = -0.4; }
    }
    rig.updateMatrixWorld(true);
    for (const S of ['L', 'R']) {
      const A = STRETCH.arms[S];
      if (A.k > 1.4) chains[S].push(['shoulder', 'elbow', 'forearm', 'wrist'].map((n) => nodes[n + S].getWorldPosition(new T.Vector3())));
      if (legK > 1.3 || STRETCH.manual['leg' + S] > 1.3) chains[S].push(['hip', 'knee', 'ankle'].map((n) => nodes[n + S].getWorldPosition(new T.Vector3())));
      for (const B of STRETCH.binds) if (B.S === S) chains[S].push(bindCoil(B));
      threadJoints(S, chains[S]);
    }
  }
