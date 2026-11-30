  /* ---------------------------------------------------------------- SECURITY
     A private security firm is quietly hunting shapeshifters. Its crew has D&D-style roles with modern kit; the first
     is the Tech (the "wizard"): two of them patrol the blocks with tablets.
       Spotting her: a Tech who sees something no person should do (a beast form, a transformation, a partial shift,
       a glide, a tail hang, a power being used) within about 28 m with a clear line of sight sends out a camera drone
       and works from a distance (11-19 m), keeping her in view.
       Drone: hovers over her and is a second pair of eyes. If it tracks her for 4 s while she stands on the ground in
       human form, away from bystanders, it drops a capture net: mash jump, roll, kick or Command to rip free, or use a
       power (unless jammed) to tear it with roots.
       Jammer: a puck thrown at her that blocks powers, partial shifts and transformations within 6 m for 5 s.
       As a careful private firm they never jam or net with three or more bystanders close by.
       Losing them: break their line of sight (and the drone's) for 6 s and they start searching where she was last
       seen; change form while unseen and they will not recognise her until she does something strange again.
       Fighting back: every hold and knock works on a Tech (they are pedestrians underneath), her kick knocks people
       down, and the drone breaks if it is snared, vine-yanked, webbed, grabbed by the eagle (then dropped), hit by a
       thrown crate or ball or by the wrecking ball. A broken drone is replaced after 12 s. */
  let lastPowerT = -99;
  const powerUsed = () => { lastPowerT = performance.now() / 1000; };
  const heroBody = () => riding ? M : P.form !== 'human' && P.formCr ? P.formCr : P;
  function lineClear(a, b) {
    const d = a.distanceTo(b), n = Math.ceil(d / 0.5);
    for (let i = 1; i < n; i++) { const f = i / n; if (insideSolid(lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.z, b.z, f))) return false; }
    return true;
  }
  function suspicious() {
    const sk = SHIFT.k;
    return P.form !== 'human' || MORPH.on || heroSpectacle() || performance.now() / 1000 - lastPowerT < 2 || sk.wings > 0.5 || sk.tail > 0.5 || sk.legs > 0.5 || sk.grip > 0.5;
  }
  const bystandersNear = (pos, r) => PEDS.filter((p) => !p.off && !p.role && p.state !== 'down' && Math.hypot(p.pos.x - pos.x, p.pos.z - pos.z) < r).length;
  // The jammer and its field.
  const JAM = { on: false, pos: new T.Vector3(), from: new T.Vector3(), t: 0, life: 5, r: 6 };
  JAM.puck = new T.Mesh(new T.BoxGeometry(0.22, 0.08, 0.22), new T.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.4 }));
  JAM.ring = new T.Mesh(new T.RingGeometry(5.85, 6, 64), new T.MeshBasicMaterial({ color: 0x2a8f86, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false }));
  JAM.ring.rotation.x = -Math.PI / 2;
  JAM.puck.visible = JAM.ring.visible = false; JAM.puck.castShadow = true;
  scene.add(JAM.puck, JAM.ring);
  function isJammed() {
    if (!JAM.on || JAM.t < 0.6) return false;
    const h = heroBody();
    return Math.hypot(h.pos.x - JAM.pos.x, h.pos.z - JAM.pos.z) < JAM.r;
  }
  function jammedNote() { toast('Jammed! Get out of the ring'); sfx('click'); }
  function throwJammer(p, at) {
    p.tech.jamCD = 15;
    Object.assign(JAM, { on: true, t: 0 }); JAM.pos.copy(at); JAM.from.set(p.pos.x, p.pos.y + 1.4, p.pos.z);
    JAM.pos.y = groundBelow({ pos: new T.Vector3(at.x, at.y + 1, at.z) }, 0.2, 1.5);
    sfx('throw'); toast('Security: jammer thrown');
  }
  function updateJam(dt) {
    if (!JAM.on) { JAM.puck.visible = JAM.ring.visible = false; return; }
    JAM.t += dt;
    const f = Math.min(1, JAM.t / 0.6);
    JAM.puck.visible = true;
    JAM.puck.position.set(lerp(JAM.from.x, JAM.pos.x, f), lerp(JAM.from.y, JAM.pos.y + 0.04, f) + Math.sin(f * Math.PI) * 1.5, lerp(JAM.from.z, JAM.pos.z, f));
    JAM.ring.visible = f >= 1;
    JAM.ring.position.set(JAM.pos.x, JAM.pos.y + 0.03, JAM.pos.z);
    if (f >= 1 && !JAM.landed) { JAM.landed = true; sfx('clack', 1); }
    if (JAM.t > 0.6 + JAM.life) { JAM.on = false; JAM.landed = false; }
  }
  // Drones: a small skeleton frame, four arms with rotor joints.
  const DRONES = [];
  function makeDrone(owner) {
    const g = new T.Group(), jm = new T.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.4 }), bm = new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 });
    const ball = new T.SphereGeometry(1, 10, 7), bone = new T.CylinderGeometry(1, 1, 1, 6);
    const body = new T.Mesh(ball, jm); body.scale.set(0.13, 0.07, 0.13); g.add(body);
    const cam = new T.Mesh(ball, new T.MeshStandardMaterial({ color: 0x2a8f86, roughness: 0.3 })); cam.scale.setScalar(0.045); cam.position.set(0, -0.06, 0.09); g.add(cam);
    const rotors = [];
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const arm = new T.Mesh(bone, bm); arm.scale.set(0.012, 0.34, 0.012); arm.position.set(x * 0.12, 0, z * 0.12);
      arm.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, 0, z).normalize()); g.add(arm);
      const r = new T.Mesh(ball, jm); r.scale.set(0.05, 0.02, 0.05); r.position.set(x * 0.24, 0.03, z * 0.24); g.add(r); rotors.push(r);
    }
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    g.visible = false; scene.add(g);
    const dr = { g, rotors, owner, pos: new T.Vector3(), vel: new T.Vector3(), alive: false, held: false, state: 'docked', downT: 0, trackT: 0, grounded: false };
    DRONES.push(dr);
    return dr;
  }
  function launchDrone(p) {
    const T_ = p.tech;
    if (!T_.drone) T_.drone = makeDrone(p);
    const dr = T_.drone;
    Object.assign(dr, { alive: true, held: false, state: 'fly', downT: 0, trackT: 0 });
    dr.pos.set(p.pos.x, p.pos.y + 1.8, p.pos.z); dr.vel.set(0, 3, 0); dr.g.visible = true;
    sfx('zip'); toast('Security: drone up');
  }
  function droneBreak(dr) {
    if (!dr.alive) return;
    dr.alive = false; dr.state = 'down'; dr.held = false; dr.downT = 0;
    dr.vel.set((Math.random() - 0.5) * 3, 2, (Math.random() - 0.5) * 3);
    dr.owner.tech.droneCD = 12;
    sfx('clang', 0.8); sfx('snap'); toast('Drone down');
  }
  function updateDrones(dt) {
    const h = heroBody();
    for (const dr of DRONES) {
      const T_ = dr.owner.tech;
      dr.rotors.forEach((r, i) => { r.rotation.y += dt * (dr.alive ? 40 : 0) * (i % 2 ? 1 : -1); });
      if (dr.held) { dr.g.position.copy(dr.pos); continue; }
      if (!dr.alive) {   // falling, then lying in pieces until it is cleared away
        if (!dr.g.visible) continue;
        dr.vel.y -= 18 * dt; dr.pos.addScaledVector(dr.vel, dt);
        const g = groundBelow({ pos: dr.pos }, 0.2, 0.6);
        if (dr.pos.y < g + 0.08) { dr.pos.y = g + 0.08; dr.vel.set(0, 0, 0); dr.g.rotation.z = 0.5; dr.downT += dt; if (dr.downT > 8) dr.g.visible = false; }
        dr.g.position.copy(dr.pos);
        continue;
      }
      // Fly: over her while the Tech is after her, back to the Tech otherwise.
      const chasing = T_.state === 'operate' || T_.state === 'search';
      const tgt = chasing ? new T.Vector3(T_.lastSeen.x, T_.lastSeen.y + 3.2, T_.lastSeen.z) : new T.Vector3(dr.owner.pos.x, dr.owner.pos.y + 1.6, dr.owner.pos.z);
      if (chasing) { const ox = dr.owner.pos.x - tgt.x, oz = dr.owner.pos.z - tgt.z, ol = Math.hypot(ox, oz) || 1; tgt.x += ox / ol * 2.2; tgt.z += oz / ol * 2.2; }
      const to = tgt.sub(dr.pos), d = to.length(), want = to.multiplyScalar(Math.min(9, d * 2) / (d || 1));
      dr.vel.lerp(want, 1 - Math.exp(-3 * dt));
      dr.pos.addScaledVector(dr.vel, dt);
      if (insideSolid(dr.pos.x, dr.pos.y, dr.pos.z)) dr.pos.y += 0.6;   // climb over whatever it flew into
      dr.g.position.copy(dr.pos);
      dr.g.rotation.set(dr.vel.z * 0.05, Math.atan2(h.pos.x - dr.pos.x, h.pos.z - dr.pos.z), -dr.vel.x * 0.05);
      if (!chasing && d < 0.6) { dr.alive = false; dr.state = 'docked'; dr.g.visible = false; continue; }   // landed back with its Tech
      // Hazards.
      for (const pr of PROPS) if (!pr.carried && pr.vel.length() > 5 && pr.pos.distanceTo(dr.pos) < (pr.r || pr.hx || 0.5) + 0.5) droneBreak(dr);
      if (WRECK.pos.distanceTo(dr.pos) < WRECK.r + 0.4) droneBreak(dr);
      if (!dr.alive) continue;
      // The net: tracking her a while, in human form, on the ground, with nobody else close.
      const near = Math.hypot(P.pos.x - dr.pos.x, P.pos.z - dr.pos.z) < 3.5;
      const can = chasing && T_.sees && P.form === 'human' && !riding && P.grounded && !RD.on && !P.swim && !P.climb && (!P.act || P.act.type === 'emote') && near && bystandersNear(P.pos, 4) < 2;
      dr.trackT = can ? dr.trackT + dt : Math.max(0, dr.trackT - dt);
      if (dr.trackT > 4 && T_.netCD <= 0) { T_.netCD = 12; dr.trackT = 0; dropNet(); }
    }
  }
  // The capture net.
  function dropNet() {
    if (MOD.items && shieldUp()) { sfx('thunk', 1); sfx('snap', 0.6); toast('The net slides off her shield'); return; }
    if (P.carry) dropProp(false);
    P.act = { type: 'netted', t: 0, breaks: 0 };
    P.vel.set(0, 0, 0);
    sfx('snap', 1); sfx('whoosh'); say('Hey!', nodes.head); cam.shake = 0.2;
    toast('Netted! Mash jump to rip free');
  }
  function netStruggle(dt) {   // from the act block while she is netted
    const a = P.act;
    if (input.jump || input.roll || input.kick || input.crouch) { a.breaks++; sfx('snap', 0.4); cam.shake = Math.max(cam.shake, 0.05); }
    if (a.breaks >= 7 || a.t > 9) { P.act = null; toast('Ripped free!'); sfx('snap', 1); }
  }
  function poseNetted(dt, t) {
    const N = nodes, s2 = Math.sin(t * 18) * 0.15;
    for (const j of jointList) j.rotation.set(0, 0, 0);
    N.pelvis.rotation.x = 0.35;
    for (let i = 2; i <= 4; i++) N['spine' + i].rotation.x = 0.15;
    N.neck.rotation.x = 0.5;
    for (const [S, s] of SIDES) {
      N['shoulder' + S].rotation.set(-2.2 + s2 * s, 0, s * 0.5);   // arms up against the net
      N['elbow' + S].rotation.x = -1.7; curlFingers(S, s, 0.9);
      N['hip' + S].rotation.set(-1.3, 0, s * 0.2); N['knee' + S].rotation.x = 2.0; N['ankle' + S].rotation.x = -0.4;
    }
    plantFeet(dt);
  }
  function netChains() {   // the net drawn over her as silk-coloured strands
    if (!P.act || P.act.type !== 'netted') return [];
    const out = [], n = 8, top = new T.Vector3(P.pos.x, P.visY + 1.25, P.pos.z);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + Math.sin(performance.now() / 120 + i) * 0.04, ch = [];
      for (let k = 0; k <= 5; k++) {
        const f = k / 5, r = 0.75 * Math.sin(f * Math.PI / 2) * (1 + 0.05 * Math.sin(i + k));
        ch.push([new T.Vector3(P.pos.x + Math.cos(a) * r, top.y - (top.y - P.visY - 0.02) * f, P.pos.z + Math.sin(a) * r), 0.012]);
      }
      out.push(ch);
    }
    return out;
  }
  // The Techs themselves: pedestrians with a role, a tablet and a drone.
  const TECH_COL = { pelvis: 0x2a8f86, spine: 0x2a8f86, chest: 0x2a8f86, neck: 0x2a8f86, head: 0x3a4048 };
  function makeTech(loop, k) {   // a Tech starting at corner k of a route
    const c = LOOPS[loop][k], n = LOOPS[loop].length;
    const p = { hp: 2, maxHp: 2, keys: [], pos: new T.Vector3(c[0], c[2] !== undefined ? c[2] : 0.15, c[1]), vel: new T.Vector3(), yaw: 0, loop, wp: (k + 1) % n, dir: 1, speed: 1.2, scale: 1, phase: 0,
      state: 'walk', t: 0, run: 0, point: 0, tilt: 0, tiltAxis: new T.Vector3(1, 0, 0), cross: null, watchCool: 0, stuckT: 0, grounded: true, pts: PED_J.map(() => new T.Vector3()),
      role: 'tech', tech: { state: 'patrol', t: 0, sees: false, losT: 0, unseenT: 0, lastSeen: new T.Vector3(), knownForm: 'human', drone: null, droneCD: 0, jamCD: 0, netCD: 0 } };
    const idx = PEDS.length;
    PEDS.push(p);
    PED_J.forEach((nm, j) => pedJoints.setColorAt(idx * PED_J.length + j, new T.Color(TECH_COL[nm] || PED_COL[j].getHex())));
    if (pedJoints.instanceColor) pedJoints.instanceColor.needsUpdate = true;
    p.tablet = new T.Mesh(new T.BoxGeometry(0.24, 0.17, 0.02), new T.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.35 }));
    p.tablet.castShadow = true; scene.add(p.tablet);
    return p;
  }
  (function spawnTechs() {
    if (!MOD.security) return;
    makeTech(0, 2); makeTech(2, 1);
  })();
  const techActive = (p) => p.tech.state !== 'patrol';
  function techSense(p, dt) {
    const T_ = p.tech, h = heroBody();
    T_.droneCD -= dt; T_.jamCD -= dt; T_.netCD -= dt; T_.losT -= dt; if (T_.dazzle > 0) T_.dazzle -= dt;
    const hp = new T.Vector3(h.pos.x, h.pos.y + 1, h.pos.z), eye = new T.Vector3(p.pos.x, p.pos.y + 1.6, p.pos.z);
    if (T_.losT <= 0) {
      T_.losT = 0.2;
      let see = false;
      const d = eye.distanceTo(hp);
      if (d < 28) {
        const ang = Math.atan2(hp.x - p.pos.x, hp.z - p.pos.z) - p.yaw;
        see = (T_.state !== 'patrol' || d < 7 || Math.cos(ang) > 0.4) && lineClear(eye, hp);
      }
      const dr = T_.drone;
      if (!see && dr && dr.alive && !dr.held && dr.pos.distanceTo(hp) < 22 && lineClear(dr.pos, hp)) see = true;
      T_.sees = see && !(T_.dazzle > 0);   // a flashlight in the face (or a taser) blinds them for a moment
    }
    const recognised = suspicious() || CREW.hostileT > 0 || T_.state === 'operate' || (T_.state === 'search' && P.form === T_.knownForm);
    if (T_.sees && recognised) {
      if (!techActive(p) || T_.state === 'search') { T_.state = 'operate'; T_.t = 0; toast('Security: shapeshifter spotted'); sfx('whistle'); crewRadio(p.pos, h.pos); }
      T_.lastSeen.copy(h.pos); T_.unseenT = 0; T_.knownForm = P.form;
    } else if (T_.state === 'operate') {
      T_.unseenT += dt;
      if (T_.unseenT > 6) { T_.state = 'search'; T_.t = 0; toast('Security: lost sight of her'); }
    }
  }
  function updateTech(p, dt) {
    const T_ = p.tech;
    T_.t += dt;
    const dx = T_.lastSeen.x - p.pos.x, dz = T_.lastSeen.z - p.pos.z, d = Math.hypot(dx, dz) || 1;
    if (T_.state === 'operate') {
      p.yaw = Math.atan2(dx, dz);
      if ((!T_.drone || (!T_.drone.alive && !T_.drone.held)) && T_.droneCD <= 0) launchDrone(p);
      if (T_.sees && T_.jamCD <= 0 && d < 22 && bystandersNear(T_.lastSeen, 6) < 3) throwJammer(p, T_.lastSeen);
      techTaser(p, dt, d);
      if (T_.taser) return [0, 0, 0];   // standing to aim
      if (d < 6) return [-dx / d, -dz / d, 2.2];   // keep a working distance
      if (d > 19 || !T_.sees) return [dx / d, dz / d, 2.6];
      return [0, 0, 0];
    }
    // search: go to where she was last seen and look round
    if (d > 1.2 && T_.t < 12) return [dx / d, dz / d, 1.9];
    p.yaw += dt * 1.3;
    if (T_.t > 15) { T_.state = 'patrol'; p.wp = nearestCorner(p); toast('Security gave up the search'); }
    return [0, 0, 0];
  }
  function placeTablet(p) {   // the tablet between the hands
    const a = p.pts[PJ.handL], b = p.pts[PJ.handR];
    p.tablet.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2);
    p.tablet.rotation.set(-0.6, p.yaw, 0);
    p.tablet.visible = p.state !== 'down';
  }
  function securityStatus() {
    const st = PEDS.filter((p) => p.role === 'tech' && !p.out).map((p) => p.tech.state).concat(PEDS.filter((p) => p.crew && !p.out && !p.off).map((p) => p.crew.mode === 'chase' || p.crew.mode === 'alert' ? 'operate' : p.crew.mode));
    return st.includes('operate') ? 'Security: on you' : st.includes('search') ? 'Security: searching' : '';
  }

