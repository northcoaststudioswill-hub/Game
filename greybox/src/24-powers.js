  /* ---------------------------------------------------------------- DRUID POWERS
     Command (G / tap LB / the Command button) is context-sensitive, with her calling gesture every time:
       aiming at something within 14 m -> Root snare: roots burst out of the ground and wrap it, holding a creature,
         a pedestrian, a car or a crate where it is for 4 s (3 s to recharge);
       crouching -> Root launch: a thick root punches up under her and throws her about 5 m up (4 s to recharge);
       otherwise -> call the ocelot, as before.
     Roots are drawn like everything else: chains of joints and bones, no glow. */
  const POWER = { snareCD: 0, launchCD: 0, roots: [] };
  const SNARE_CD = 3, LAUNCH_CD = 4, SNARE_TIME = 4, ROOT_MAX = 420;
  const rootJoints = new T.InstancedMesh(new T.SphereGeometry(1, 10, 7), new T.MeshStandardMaterial({ color: 0x9a7a4e, roughness: 0.6 }), ROOT_MAX);
  const rootBones = new T.InstancedMesh(new T.CylinderGeometry(0.55, 1, 1, 6), new T.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.6 }), ROOT_MAX);
  for (const m of [rootJoints, rootBones]) { m.castShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); }
  // Something to snare: what it is, where its middle is, how wide and tall.
  function snareTargets() {
    const L = [];
    for (const cr of CRITTERS) if (!cr.off && !cr.cfg.hero && !cr.held && ctrl !== cr.id) L.push({ kind: 'critter', o: cr, pos: cr.pos, r: cr.cfg.radius, h: cr.cfg.height });
    for (const p of PEDS) if (!p.off && p.state !== 'down' && p.state !== 'snared' && p.state !== 'carried') L.push({ kind: 'ped', o: p, pos: p.pos, r: 0.25, h: 1.7 * p.scale });
    for (const c of CARS) if (c.grow >= 1 && !c.off) L.push({ kind: 'car', o: c, pos: c.g.position, r: c.kind === 'bus' ? 1.6 : 1.2, h: c.H });
    for (const p of PROPS) if (!p.carried && !p.popped) L.push({ kind: 'prop', o: p, pos: p.pos, r: p.r || Math.max(p.hx, p.hz), h: (p.hy || p.r) * 2 });
    for (const d of DRONES) if (d.alive && !d.held) L.push({ kind: 'drone', o: d, pos: d.pos, r: 0.35, h: 0.2 });
    return L;
  }
  function snareAim() {
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    let best = null, bestS = Infinity;
    for (const t of snareTargets()) {
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d > 14 || d < 0.4 || Math.abs(t.pos.y - P.pos.y) > 4 || t.o.snare > 0) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < 0.55 && d > 3) continue;
      const s = d * (2.2 - cos);
      if (s < bestS) { bestS = s; best = t; }
    }
    return best;
  }
  function druidCommand() {
    if (!MOD.powers) return callMount();
    if (P.act && P.act.type === 'netted') {   // a power tears the net, unless jammed
      if (isJammed()) return jammedNote();
      P.act = null; powerUsed(); sfx('crack', 1); sfx('snap', 1); toast('Roots tear the net!');
      POWER.roots.push({ type: 'column', t: 0, life: 0.8, base: P.pos.clone(), seg: 6 });
      return;
    }
    if (isJammed() && !riding && P.form === 'human') return jammedNote();
    if (riding || P.form !== 'human' || RD.on) return callMount();
    const gesture = () => { if (P.grounded && !P.carry && !P.swim && (!P.act || P.act.type === 'emote')) P.act = { type: 'emote', name: 'command', t: 0 }; };
    if (!P.grounded && !P.swim && !P.climb && !P.zip && !P.tailHang && !P.mantle && can('power', 'vine')) {   // in the air: the vine
      if (POWER.vineCD > 0 || VINE.state !== 'idle') { toast('Vine: ' + POWER.vineCD.toFixed(1) + ' s'); return; }
      return vineCast();
    }
    if (input.sprint && P.grounded && !P.swim && can('power', 'wall')) {   // sprinting: a root wall across her path
      if (POWER.wallCD > 0) { toast('Root wall: ' + POWER.wallCD.toFixed(1) + ' s'); return; }
      gesture();
      return rootWall();
    }
    if ((P.crouch || input.down) && P.grounded && !P.swim && can('power', 'launch')) {
      if (POWER.launchCD > 0) { toast('Root launch: ' + POWER.launchCD.toFixed(1) + ' s'); return; }
      return rootLaunch();
    }
    const tgt = can('power', 'snare') ? snareAim() : null;
    if (tgt) {
      if (POWER.snareCD > 0) { toast('Root snare: ' + POWER.snareCD.toFixed(1) + ' s'); return; }
      gesture();
      return rootSnare(tgt);
    }
    callMount();
  }
  function rootSnare(t) {
    powerUsed();
    if (t.kind === 'drone') droneBreak(t.o);
    POWER.snareCD = SNARE_CD;
    t.o.snare = SNARE_TIME;
    if (t.kind === 'ped') { t.o.state = 'snared'; t.o.t = 0; t.o.cross = null; t.o.vel.set(0, 0, 0); }
    if (t.kind === 'critter') { t.o.vel.set(0, 0, 0); t.o.act = null; if (t.o.state === 'wall' || t.o.state === 'fly') { t.o.state = 'land'; t.o.wall = null; } }
    if (t.kind === 'car') { t.o.v = 0; honk(t.o); }
    if (t.kind === 'prop') t.o.vel.set(0, 0, 0);
    const n = t.kind === 'car' ? 7 : t.kind === 'prop' ? 4 : 5, a0 = Math.random() * Math.PI * 2;
    for (let i = 0; i < n; i++) POWER.roots.push({ type: 'snare', t: 0, life: SNARE_TIME, target: t, a: a0 + i * Math.PI * 2 / n, spin: i % 2 ? 1 : -1, seg: 7 });
    P.yaw = Math.atan2(t.pos.x - P.pos.x, t.pos.z - P.pos.z);
    sfx('crack', 1); sfx('creak', 1); sfx('thunk', 0.6); cam.shake = Math.max(cam.shake, 0.1);
  }
  function rootLaunch() {
    powerUsed();
    POWER.launchCD = LAUNCH_CD;
    const base = new T.Vector3(P.pos.x, P.pos.y, P.pos.z);
    POWER.roots.push({ type: 'column', t: 0, life: 1.6, base, seg: 6 });
    P.crouch = P.wantCrouch = false;
    P.vel.y = 13.5; P.vel.x += Math.sin(P.yaw) * 2; P.vel.z += Math.cos(P.yaw) * 2;
    P.grounded = false; P.coyote = 0; P.jumpBuffer = 0; P.airJumps = 1; P.jumpKind = 'high'; P.act = null;
    sfx('crack', 1); sfx('thunk', 1); sfx('jump', 1.2); cam.shake = Math.max(cam.shake, 0.3);
  }
  // Each root as a list of joint positions (and sizes) this frame.
  const rP = new T.Vector3();
  function rootPoints(r) {
    const g = smooth(clamp(r.t / 0.35, 0, 1)) * (1 - smooth(clamp((r.t - r.life + 0.5) / 0.5, 0, 1)));   // burst out, sink back at the end
    const out = [];
    if (r.type === 'line') {   // a strand shot from one point to another
      const n = 8;
      for (let i = 0; i < n; i++) out.push([new T.Vector3(r.a.x, r.a.y + 0.5, r.a.z).lerp(new T.Vector3(r.b.x, r.b.y + 0.5, r.b.z), (i / (n - 1)) * g), 0.015]);
      return out;
    }
    if (r.type === 'column') {   // one thick root straight up, twisting a little
      const h = 2.6 * g;
      for (let i = 0; i < r.seg; i++) {
        const f = i / (r.seg - 1);
        out.push([new T.Vector3(r.base.x + 0.12 * Math.sin(f * 4 + r.t * 3), r.base.y + h * f, r.base.z + 0.12 * Math.cos(f * 4)), lerp(0.16, 0.07, f)]);
      }
      return out;
    }
    const t = r.target, c = t.pos, h = t.h * 0.95, R0 = t.r + 0.9;
    const cy = t.kind === 'car' ? c.y : c.y;   // cars and props are measured from their base too
    for (let i = 0; i < r.seg; i++) {
      const f = i / (r.seg - 1), reach = f * g;   // grows from the ground up round the target
      const ang = r.a + r.spin * (reach * 3.2 + 0.08 * Math.sin(r.t * 9 + i));   // spiralling round it, twitching as it holds
      const rad = lerp(R0, t.r + 0.06, Math.min(1, reach * 1.4));
      out.push([new T.Vector3(c.x + Math.cos(ang) * rad, cy + h * reach, c.z + Math.sin(ang) * rad), lerp(0.07, 0.03, f)]);
    }
    return out;
  }
  const rM = new T.Matrix4(), rQ = new T.Quaternion(), rS = new T.Vector3(), rD = new T.Vector3(), rUp = new T.Vector3(0, 1, 0), rMid = new T.Vector3();
  function updatePowers(dt) {
    POWER.snareCD = Math.max(0, POWER.snareCD - dt); POWER.launchCD = Math.max(0, POWER.launchCD - dt);
    let nj = 0, nb = 0;
    const chains = [];
    for (let i = POWER.roots.length - 1; i >= 0; i--) {
      const r = POWER.roots[i];
      r.t += dt;
      if (r.t >= r.life) { POWER.roots.splice(i, 1); continue; }
      chains.push({ pts: rootPoints(r), silk: !!r.silk });
    }
    for (const pts of updateWallsAndVine(dt)) chains.push({ pts, silk: false });
    for (const pts of formCmdChains()) chains.push({ pts, silk: true });
    for (const pts of netChains()) chains.push({ pts, silk: true });
    if (MOD.items) for (const pts of itemChains()) chains.push({ pts, silk: true });
    for (const pts of crewChains()) chains.push({ pts, silk: true });   // taser wires   // the rope, taser wires, sparks
    let sj = 0, sb = 0;
    for (const { pts, silk } of chains) {   // roots in wood and bone, silk in white
      const JM = silk ? silkJoints : rootJoints, BM = silk ? silkBones : rootBones, max = silk ? 240 : ROOT_MAX;
      pts.forEach(([p, rad], k) => {
        const ji = silk ? sj : nj;
        if (ji < max) { JM.setMatrixAt(ji, rM.compose(p, rQ.identity(), rS.setScalar(rad))); if (silk) sj++; else nj++; }
        const bi = silk ? sb : nb;
        if (k && bi < max) {
          const q = pts[k - 1][0];
          rD.subVectors(p, q);
          const len = rD.length();
          rQ.setFromUnitVectors(rUp, len > 1e-6 ? rD.multiplyScalar(1 / len) : rUp);
          BM.setMatrixAt(bi, rM.compose(rMid.addVectors(p, q).multiplyScalar(0.5), rQ, rS.set(rad * 0.75, Math.max(len, 1e-4), rad * 0.75)));
          if (silk) sb++; else nb++;
        }
      });
    }
    rootJoints.count = nj; rootBones.count = nb; silkJoints.count = sj; silkBones.count = sb;
    for (const m of [rootJoints, rootBones, silkJoints, silkBones]) m.instanceMatrix.needsUpdate = true;
    // Whatever is snared stays put.
    for (const p of PROPS) if (p.snare > 0) { p.snare -= dt; p.vel.set(0, 0, 0); }
  }

  // Vine (Command in the air): from her right hand. Something to grab in front: yank it to her. Otherwise hook a wall
  // or ledge ahead and pull her to it. Root wall (Command while sprinting): a climbable thicket across her path.
  const VINE = { state: 'idle', tip: new T.Vector3(), from: new T.Vector3(), goal: new T.Vector3(), target: null, t: 0 };
  const VINE_CD = 1.5, WALL_CD = 6, WALL_LIFE = 7;
  POWER.vineCD = 0; POWER.wallCD = 0; POWER.walls = [];
  const handPos = (out) => out.setFromMatrixPosition(nodes.handR.matrixWorld);
  function vineHookPoint() {   // a fan of rays forward and up from her hand; the hit nearest a good grapple angle wins
    const from = handPos(new T.Vector3());
    let best = null, bestS = Infinity;
    for (const dy0 of [0, 0.15, -0.15, 0.3, -0.3]) {
      const yaw = cam.yaw + dy0, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      for (let el = 0; el < 1.25; el += 0.05) {
        const sc = Math.abs(el - 0.45) + Math.abs(dy0) * 2;
        if (sc >= bestS) continue;
        const c = Math.cos(el), dx = fx * c, dy = Math.sin(el), dz = fz * c;
        for (let d = 0.8; d < 15; d += 0.2) {
          const x = from.x + dx * d, y = from.y + dy * d, z = from.z + dz * d;
          if (insideSolid(x, y, z)) { bestS = sc; best = new T.Vector3(x - dx * 0.15, y - dy * 0.15, z - dz * 0.15); break; }
        }
      }
    }
    return best;
  }
  function vineCast() {
    powerUsed();
    POWER.vineCD = VINE_CD;
    handPos(VINE.tip); VINE.t = 0;
    VINE.target = snareAim();
    if (VINE.target && VINE.target.kind === 'car') VINE.target = null;   // too heavy to yank: grapple instead
    if (!VINE.target) {
      const hook = vineHookPoint();
      if (!hook) { const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw); VINE.goal.set(P.pos.x + fx * 10, P.pos.y + 4, P.pos.z + fz * 10); VINE.miss = true; }
      else { VINE.goal.copy(hook); VINE.miss = false; }
    }
    VINE.state = 'shoot';
    P.yaw = Math.atan2(-Math.sin(cam.yaw), -Math.cos(cam.yaw));
    sfx('stretch', 1); sfx('whoosh', 0.6);
  }
  function updateVine(dt) {   // before her movement, so a pull carries her
    if (VINE.state === 'idle') return;
    VINE.t += dt;
    const hand = handPos(new T.Vector3());
    const move = (goal, sp) => { const d = VINE.tip.distanceTo(goal); if (d <= sp * dt) { VINE.tip.copy(goal); return true; } VINE.tip.lerp(goal, sp * dt / d); return false; };
    if (RD.on || P.form !== 'human' || P.swim) { VINE.state = 'back'; }
    if (VINE.state === 'shoot') {
      const t = VINE.target, goal = t ? new T.Vector3(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z) : VINE.goal;
      if (!move(goal, 45)) return;
      if (t) {   // yank it to her
        const o = t.o, dx = P.pos.x - t.pos.x, dz = P.pos.z - t.pos.z, d = Math.hypot(dx, dz) || 1;
        const m = t.kind === 'prop' ? o.k.mass : t.kind === 'critter' ? o.cfg.mass : 1, k = Math.min(1.4, 2.2 / Math.sqrt(m));
        const vx = dx / d * 11 * k, vz = dz / d * 11 * k, vy = 4.5 * k;
        if (t.kind === 'drone') { droneBreak(o); o.vel.set(vx * 0.6, 2, vz * 0.6); }
        else if (t.kind === 'ped') knockPed(o, vx, vy, vz);
        else { o.vel.set(vx, vy, vz); if ('grounded' in o) o.grounded = false; if (o.snare) o.snare = 0; if (o.state === 'wall' || o.state === 'fly') { o.state = 'land'; o.wall = null; } }
        sfx('snap', 1); sfx('grab');
        VINE.state = 'back';
      } else if (VINE.miss) { VINE.state = 'back'; sfx('snap', 0.5); }
      else { VINE.state = 'pull'; VINE.t = 0; sfx('thunk', 0.6); sfx('snap', 0.5); }
    } else if (VINE.state === 'pull') {   // reel her in toward the hook
      const to = new T.Vector3().subVectors(VINE.goal, P.pos).add(new T.Vector3(0, -1.2, 0)), d = to.length();
      if (d < 1.1 || VINE.t > 1.6 || P.grounded && VINE.t > 0.3) {
        VINE.state = 'back'; P.vel.multiplyScalar(0.35); P.vel.y = Math.max(P.vel.y, 3.5);   // pop up at the end so she can grab the ledge
      } else { P.vel.copy(to.multiplyScalar(16 / d)); P.grounded = false; P.act = null; P.glide = false; }
    } else if (VINE.state === 'back') {
      if (move(hand, 40)) VINE.state = 'idle';
    }
    VINE.from.copy(hand);
  }
  function vinePoints() {   // the vine as a chain of joints from her hand to the tip, sagging a little
    if (VINE.state === 'idle') return null;
    const a = VINE.state === 'pull' ? handPos(new T.Vector3()) : VINE.from, b = VINE.state === 'pull' ? VINE.goal : VINE.tip;
    const n = 10, d = a.distanceTo(b), out = [];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), p = new T.Vector3().lerpVectors(a, b, f);
      p.y -= Math.sin(f * Math.PI) * Math.min(0.6, d * 0.05) * (VINE.state === 'pull' ? 0.3 : 1);
      out.push([p, lerp(0.03, 0.02, f)]);
    }
    return out;
  }
  // Root wall: across her path, about 3 m ahead. Its collider is a box lined up with the nearest axis.
  function rootWall() {
    powerUsed();
    POWER.wallCD = WALL_CD;
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), alongX = Math.abs(fz) >= Math.abs(fx);   // facing mostly along z: the wall runs along x
    const cx = P.pos.x + fx * 3, cz = P.pos.z + fz * 3, y = groundBelow({ pos: new T.Vector3(cx, P.pos.y + 1, cz) }, 0.3, 1.5);
    const W = 4.6, D = 0.7, H = 2.5;
    const solid = { x0: cx - (alongX ? W / 2 : D / 2), x1: cx + (alongX ? W / 2 : D / 2), z0: cz - (alongX ? D / 2 : W / 2), z1: cz + (alongX ? D / 2 : W / 2),
                    y0: y, y1: y, ramp: null, climb: true, rootWall: true, surface: 'wood' };
    solids.push(solid);
    POWER.walls.push({ t: 0, life: WALL_LIFE, cx, cz, y, W, H, alongX, solid, seed: Math.random() * 10 });
    if (P.act && P.act.type !== 'emote') P.act = null;
    P.vel.multiplyScalar(0.5);
    sfx('crack', 1); sfx('creak', 1); sfx('thunk', 1); cam.shake = Math.max(cam.shake, 0.25);
  }
  function wallChains(w) {   // a thicket: crossing roots rising out of the ground
    const g = smooth(clamp(w.t / 0.4, 0, 1)) * (1 - smooth(clamp((w.t - w.life + 0.6) / 0.6, 0, 1))), H = w.H * g, out = [];
    w.solid.y1 = w.y + H;   // the collider grows and sinks with it
    const n = 7;
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1) - 0.5) * w.W, lean = (i % 2 ? 1 : -1) * 0.9, chain = [];
      for (let k = 0; k < 6; k++) {
        const f = k / 5, along = u + lean * f + 0.15 * Math.sin(w.seed + i * 2.1 + f * 5), side = 0.18 * Math.sin(w.seed + i + f * 7);
        const x = w.alongX ? w.cx + along : w.cx + side, z = w.alongX ? w.cz + side : w.cz + along;
        chain.push([new T.Vector3(x, w.y + H * f, z), lerp(0.11, 0.045, f)]);
      }
      out.push(chain);
    }
    return out;
  }
  function updateWallsAndVine(dt) {
    POWER.vineCD = Math.max(0, POWER.vineCD - dt); POWER.wallCD = Math.max(0, POWER.wallCD - dt);
    const chains = [];
    for (let i = POWER.walls.length - 1; i >= 0; i--) {
      const w = POWER.walls[i];
      w.t += dt;
      if (w.t >= w.life) { solids.splice(solids.indexOf(w.solid), 1); POWER.walls.splice(i, 1); continue; }
      chains.push(...wallChains(w));
    }
    const v = vinePoints();
    if (v) chains.push(v);
    return chains;
  }
  // Cars stop for a root wall across their lane.
  function wallAhead(car, front, dir) {
    let best = Infinity;
    const ln = car.lane;
    for (const w of POWER.walls) {
      const s = w.solid;
      if (s.y1 - s.y0 < 0.3) continue;
      const lo = ln.axis === 'z' ? s.x0 : s.z0, hi = ln.axis === 'z' ? s.x1 : s.z1;
      if (ln.c < lo - car.W / 2 || ln.c > hi + car.W / 2) continue;
      const near = ln.axis === 'z' ? (dir > 0 ? s.z0 : s.z1) : (dir > 0 ? s.x0 : s.x1);
      const d = (near - front) * dir;
      if (d > -1 && d < best) best = d;
    }
    return best;
  }

  /* Command in beast form (G / tap LB / Command): each form uses its own body.
       Shiba:  the stretchy tail, the same as T.
       Spider: web. Something in front gets wrapped in a silk cocoon and held for 5 s; with nothing to wrap, a silk line
               zips it to the wall or ledge ahead.
       Eagle:  dive and grab. It swoops on a person, a creature (up to snake size) or a crate or ball below and ahead,
               and carries it in its talons. Command again drops it.
       Ocelot: pounce. A huge leap onto whatever it faces (or 9 m ahead) that bowls over everything where it lands.
       Rat:    squeeze. For 3 s it flattens, runs faster and slips through fences, rails, posts and other thin gaps.
       Snake:  constrict. It lunges at something within reach and coils round it, holding it for 4 s. */
  const FORMCMD = { cd: 0, zip: null, dive: null, carry: null, pounce: null, coil: null };
  const FORM_CMD_NAME = { shiba: 'Tail', spider: 'Web', eagle: 'Dive and grab', ocelot: 'Pounce', rat: 'Squeeze', snake: 'Constrict' };
  const silkJoints = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.5 }), 240);
  const silkBones = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 5), new T.MeshStandardMaterial({ color: 0xf8f7f2, roughness: 0.5 }), 240);
  for (const m of [silkJoints, silkBones]) { m.castShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); }
  // What every hold does to its target, whether roots, silk or coils.
  function holdFor(t, secs) {
    if (t.kind === 'drone') { droneBreak(t.o); return; }
    t.o.snare = secs;
    if (t.kind === 'ped') { t.o.state = 'snared'; t.o.t = 0; t.o.cross = null; t.o.vel.set(0, 0, 0); }
    if (t.kind === 'critter') { t.o.vel.set(0, 0, 0); t.o.act = null; if (t.o.state === 'wall' || t.o.state === 'fly') { t.o.state = 'land'; t.o.wall = null; } }
    if (t.kind === 'car') { t.o.v = 0; honk(t.o); }
    if (t.kind === 'prop') t.o.vel.set(0, 0, 0);
  }
  function hookFrom(from, range, yaw0) {   // the nearest wall or ledge ahead and up from a point
    let best = null, bestS = Infinity;
    for (const dy0 of [0, 0.15, -0.15, 0.3, -0.3]) {
      const yaw = yaw0 + dy0, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      for (let el = 0; el < 1.25; el += 0.05) {
        const sc = Math.abs(el - 0.45) + Math.abs(dy0) * 2;
        if (sc >= bestS) continue;
        const c = Math.cos(el), dx = fx * c, dy = Math.sin(el), dz = fz * c;
        for (let d = 0.8; d < range; d += 0.2) {
          const x = from.x + dx * d, y = from.y + dy * d, z = from.z + dz * d;
          if (insideSolid(x, y, z)) { bestS = sc; best = new T.Vector3(x - dx * 0.15, y - dy * 0.15, z - dz * 0.15); break; }
        }
      }
    }
    return best;
  }
  function formAim(cr, range, filter) {
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    let best = null, bestS = Infinity;
    for (const t of snareTargets()) {
      if (filter && !filter(t)) continue;
      const dx = t.pos.x - cr.pos.x, dz = t.pos.z - cr.pos.z, d = Math.hypot(dx, dz);
      if (d > range || d < 0.3 || Math.abs(t.pos.y - cr.pos.y) > range * 0.8) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < 0.5 && d > 2.5) continue;
      const s = d * (2.2 - cos);
      if (s < bestS) { bestS = s; best = t; }
    }
    return best;
  }
  function formCmdReset() {
    const cr = P.formCr;
    if (FORMCMD.carry) dropCarry(new T.Vector3());
    FORMCMD.zip = FORMCMD.dive = FORMCMD.pounce = FORMCMD.coil = null;
    for (const f of Object.values(FORMS)) { f.override = false; f.squeeze = 0; f.body.scale.set(1, 1, 1); }
    if (cr) cr.swinging = false;
  }
  function formCommand(cr) {
    const id = cr.c.id;
    if (!MOD.powers && id !== 'shiba') return;
    if (id !== 'shiba' && !can('power', 'beast')) { toast(FORM_CMD_NAME[id] + ': not unlocked'); return; }
    if (isJammed()) return jammedNote();
    powerUsed();
    if (id === 'shiba') { input.throwBall = true; return; }   // the tail
    if (id === 'eagle' && FORMCMD.carry) { dropCarry(cr.vel); FORMCMD.cd = 0.8; sfx('screech'); return; }
    if (FORMCMD.cd > 0 || FORMCMD.zip || FORMCMD.dive || FORMCMD.pounce || FORMCMD.coil) { toast(FORM_CMD_NAME[id] + ': ' + FORMCMD.cd.toFixed(1) + ' s'); return; }
    if (id === 'spider') {
      const t = formAim(cr, 14);
      if (t) {   // wrap it in silk
        holdFor(t, 5); FORMCMD.cd = 3;
        const n = t.kind === 'car' ? 7 : 5, a0 = Math.random() * 6;
        for (let i = 0; i < n; i++) POWER.roots.push({ type: 'snare', silk: true, t: 0, life: 5, target: t, a: a0 + i * Math.PI * 2 / n, spin: i % 2 ? 1 : -1, seg: 8 });
        POWER.roots.push({ type: 'line', silk: true, t: 0, life: 0.5, a: cr.pos, b: t.pos });
        sfx('hiss'); sfx('snap', 0.6);
        return;
      }
      const hook = hookFrom(new T.Vector3(cr.pos.x, cr.pos.y + 0.6, cr.pos.z), 16, cam.yaw);
      if (!hook) { toast('Nothing to web'); return; }
      FORMCMD.zip = { anchor: hook, t: 0 }; FORMCMD.cd = 1.5;
      if (cr.state === 'wall') { cr.state = 'land'; cr.wall = null; }
      sfx('snap', 0.8); sfx('whoosh', 0.5);
      return;
    }
    if (id === 'eagle') {
      const t = formAim(cr, 22, (q) => q.kind === 'ped' || q.kind === 'drone' || (q.kind === 'prop' && q.o.k.mass <= 3) || (q.kind === 'critter' && q.o.cfg.mass <= 1.5));
      if (!t) { toast('Nothing to grab'); return; }
      if (cr.state !== 'fly') { cr.state = 'fly'; cr.vel.y = 4; cr.grounded = false; }
      FORMCMD.dive = { t, time: 0 }; FORMCMD.cd = 1;
      sfx('screech');
      return;
    }
    if (id === 'ocelot') {
      if (!cr.grounded) { toast('Pounce from the ground'); return; }
      const t = formAim(cr, 12);
      const tx = t ? t.pos.x : cr.pos.x + Math.sin(cr.yaw) * 9, tz = t ? t.pos.z : cr.pos.z + Math.cos(cr.yaw) * 9;
      const dx = tx - cr.pos.x, dz = tz - cr.pos.z, Tf = 0.8;
      cr.vel.set(dx / Tf, 18 * Tf / 2 + 0.5, dz / Tf);
      cr.yaw = Math.atan2(dx, dz); cr.grounded = false; cr.state = 'land'; cr.override = true;
      FORMCMD.pounce = { time: 0 }; FORMCMD.cd = 2.5;
      sfx('roar'); sfx('jump', 1.4);
      return;
    }
    if (id === 'rat') { cr.squeeze = 3; FORMCMD.cd = 5; sfx('squeak'); toast('Squeeze: through fences and gaps'); return; }
    if (id === 'snake') {
      const t = formAim(cr, 6, (q) => q.kind !== 'car');
      if (!t) { toast('Nothing in reach'); return; }
      holdFor(t, 4);
      FORMCMD.coil = { t, time: 0 }; FORMCMD.cd = 5;
      cr.act = { name: 'coil', t: 0, dur: 4, lock: true };
      sfx('hiss');
    }
  }
  // Before the body moves: steering taken over by a zip, a dive or a pounce.
  function formCmdBefore(cr, it, dt) {
    if (cr.squeeze > 0) { cr.squeeze -= dt; cr.body.scale.set(1.15, 0.6, 1.1); if (cr.squeeze <= 0) cr.body.scale.set(1, 1, 1); }
    const z = FORMCMD.zip;
    if (z) {   // reel along the silk line
      z.t += dt;
      const to = new T.Vector3().subVectors(z.anchor, cr.pos), d = to.length();
      if (d < 1.0 || z.t > 1.8 || cr.state === 'wall') { FORMCMD.zip = null; cr.override = false; cr.vel.multiplyScalar(0.3); }
      else { cr.override = true; cr.state = 'land'; cr.grounded = false; cr.vel.copy(to.multiplyScalar(15 / d)); cr.yaw = Math.atan2(cr.vel.x, cr.vel.z); }
      it.mag = 0; it.wx = it.wz = 0; it.jump = false;
    }
    const dv = FORMCMD.dive;
    if (dv) {   // swoop on the target
      dv.time += dt;
      const t = dv.t, goal = new T.Vector3(t.pos.x, t.pos.y + t.h + 0.6, t.pos.z), to = goal.sub(cr.pos), d = to.length();
      if (dv.time > 3 || t.o.carried || t.o.off) { FORMCMD.dive = null; cr.override = false; }
      else if (d < 1.3) {   // talons on it
        FORMCMD.dive = null; cr.override = false;
        FORMCMD.carry = t;
        if (t.kind === 'prop') { t.o.carried = true; if (t.o.solid) t.o.solid.y0 = t.o.solid.y1 = -1000; }
        else if (t.kind === 'ped') { t.o.state = 'carried'; t.o.cross = null; }
        else t.o.held = true;
        cr.vel.y = Math.max(cr.vel.y, 5);
        sfx('grab'); sfx('screech');
      } else { cr.override = true; cr.state = 'fly'; cr.vel.copy(to.multiplyScalar(16 / d)); cr.yaw = Math.atan2(cr.vel.x, cr.vel.z); }
      if (FORMCMD.dive) { it.mag = 0; it.wx = it.wz = 0; }
    }
    if (FORMCMD.pounce) { it.mag = 0; it.wx = it.wz = 0; it.jump = false; }
  }
  // After it moves: carrying, coiling, landing a pounce.
  function formCmdAfter(cr, dt) {
    const c = FORMCMD.carry;
    if (c) {
      const o = c.o, x = cr.pos.x, y = cr.pos.y - 0.9 - c.h * 0.5, z = cr.pos.z;
      if ((c.kind === 'ped' && o.state !== 'carried') || P.form !== 'eagle') FORMCMD.carry = null;
      else if (c.kind === 'prop') { o.pos.set(x, y - (o.hy || o.r) + c.h * 0.5, z); o.vel.copy(cr.vel); o.mesh.position.set(x, y + c.h * 0.5, z); }
      else if (c.kind === 'ped') { o.pos.set(x, y, z); o.vel.copy(cr.vel); }
      else { o.pos.set(x, y, z); o.vel.copy(cr.vel); o.visY = y; o.grounded = false; }
    }
    const co = FORMCMD.coil;
    if (co) {   // wrapped round it
      co.time += dt;
      if (co.time > 4 || !(co.t.o.snare > 0)) { FORMCMD.coil = null; cr.act = null; }
      else { cr.pos.set(co.t.pos.x + 0.05, co.t.pos.y, co.t.pos.z); cr.vel.set(0, 0, 0); cr.visY = cr.pos.y; }
    }
    const pn = FORMCMD.pounce;
    if (pn) {
      pn.time += dt;
      if (cr.grounded && pn.time > 0.15) {   // landing: bowl over everything round it
        FORMCMD.pounce = null; cr.override = false;
        sfx('thunk', 1); cam.shake = Math.max(cam.shake, 0.4);
        for (const t of snareTargets()) {
          const dx = t.pos.x - cr.pos.x, dz = t.pos.z - cr.pos.z, d = Math.hypot(dx, dz);
          if (d > 2.8 || Math.abs(t.pos.y - cr.pos.y) > 2.5) continue;
          const nx = dx / (d || 1), nz = dz / (d || 1);
          if (t.kind === 'ped') knockPed(t.o, nx * 6, 4, nz * 6);
          else if (t.kind === 'car') { t.o.v = 0; honk(t.o); }
          else { const m = t.kind === 'prop' ? t.o.k.mass : t.o.cfg.mass, k = 1 / Math.sqrt(Math.max(0.5, m)); t.o.vel.set(nx * 8 * k, 5 * k, nz * 8 * k); if ('grounded' in t.o) t.o.grounded = false; }
        }
      }
    }
  }
  function dropCarry(vel) {
    const c = FORMCMD.carry;
    FORMCMD.carry = null;
    if (!c) return;
    const o = c.o;
    if (c.kind === 'prop') { o.carried = false; o.vel.copy(vel); syncProp(o); }
    else if (c.kind === 'ped') { if (o.state === 'carried') knockPed(o, vel.x * 0.5, 0, vel.z * 0.5); }
    else if (c.kind === 'drone') { o.held = false; droneBreak(o); o.vel.copy(vel); }
    else { o.held = false; o.vel.copy(vel); o.state = 'land'; o.grounded = false; }
  }
  function formCmdChains() {   // silk lines drawn this frame
    const out = [];
    if (FORMCMD.zip && P.formCr) {
      const a = P.formCr.pos, b = FORMCMD.zip.anchor, n = 8, ch = [];
      for (let i = 0; i < n; i++) ch.push([new T.Vector3(a.x, a.y + 0.5, a.z).lerp(b, i / (n - 1)), 0.015]);
      out.push(ch);
    }
    return out;
  }

