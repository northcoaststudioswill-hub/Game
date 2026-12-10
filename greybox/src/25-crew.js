  /* ---------------------------------------------------------------- CREW
     The security firm's field crew, built on the pedestrian rig. Roles so far: the Scout (fast and light: runs her
     down, flanks, strikes with a readable wind-up, throws things from range, hops over low cover) and the Tech (see
     SECURITY; now also a telegraphed taser shot once she fights back). kit.crew(role, x, z, opts) adds one to any game.
       Seeing her: a crew member who sees something no person should do (as the Techs do), or her hitting one of them,
       goes on alert ("!" over the head) and radios everyone within 35 m.
       Fighting: one attacks at a time. A strike is telegraphed (an arm drawn back for half a second): dodge it, block
       it with a raised shield or guard, or take a knock. A Scout can knock a melee item out of her guard.
       Hits on them: a Scout takes 3 hits, a Tech 2; before that a hit staggers them. A heavy hit counts twice. Down for
       good, they stay down. Hit hard, they drop what they hold; her stretch yank takes it straight into her hand.
       Losing her: out of sight for 4 s, they search where she was last seen ("?"), then calm down and go back.
       The level: they open unlocked doors (locked ones with a key in opts.keys), pull a lever whose gate is in their
       way, and hop over low cover when they get stuck chasing her. */
  const CREW = { token: 0, hostileT: 0, stones: [], wires: [], markers: [] };
  const CREW_COL = { scout: { pelvis: 0x5a4fcf, spine: 0x5a4fcf, chest: 0x5a4fcf, neck: 0x5a4fcf, head: 0x3a4048 } };
  const CREW_ROLE = { scout: { hp: 3, run: 6.2, walk: 1.5, reach: 1.7, windup: 0.5, throwCD: 4 } };
  function makeCrew(role, x, z, opts) {
    opts = opts || {};
    if (role === 'tech') { const p = kitSecurityTech(opts.route || [[x, z], [x + 0.1, z]]); if (p) { p.hp = p.maxHp = opts.hp || 2; p.keys = opts.keys || []; } return p; }
    const R = CREW_ROLE[role];
    if (!R) throw new Error('kit.crew: scout or tech');
    if (PEDS.length >= PED_CAP) return null;
    const route = opts.route || [[x, z], [x + 0.1, z]];
    const loop = LOOPS.push(route.map((c) => c.slice())) - 1;
    const p = makePed(loop, { kit: true, speed: R.walk, scale: 1, hp: opts.hp || R.hp, maxHp: opts.hp || R.hp, keys: opts.keys || [],
      crew: { role, mode: 'patrol', t: 0, sees: false, losT: 0, unseen: 0, lastSeen: new T.Vector3(), atk: null, throwCD: 2, side: Math.random() < 0.5 ? 1 : -1, lever: null } });
    p.pos.set(x, opts.y || 0, z); p.wp = 1 % route.length;
    const idx = PEDS.indexOf(p);
    PED_J.forEach((nm, j) => pedJoints.setColorAt(idx * PED_J.length + j, new T.Color((CREW_COL[role] || {})[nm] || PED_COL[j].getHex())));
    if (pedJoints.instanceColor) pedJoints.instanceColor.needsUpdate = true;
    if (opts.item && MOD.items) { const it = makeItem(opts.item); it.state = 'crew'; p.item = it; }
    return p;
  }
  function spawnShowcaseCrew() {   // the showcase's security gets two Scouts on the downtown and back-alley blocks
    if (!MOD.security || CFG.noShowcaseCrew) return;
    makeCrew('scout', 50, 20, { route: LOOPS[0].map((c) => c.slice()), item: 'baton' });
    makeCrew('scout', 80, -20, { route: LOOPS[1].map((c) => c.slice()) });
  }
  const isCrew = (p) => !!(p.crew || p.role === 'tech');
  // Radio: everyone within 35 m hears where she is.
  function crewRadio(from, at) {
    for (const q of PEDS) {
      if (q.off || q.state === 'down' || q.out) continue;
      if (q.crew && q.pos.distanceTo(from) < 35 && q.crew.mode !== 'chase') { q.crew.mode = 'alert'; q.crew.t = 0; q.crew.lastSeen.copy(at); }
      if (q.role === 'tech' && q.tech.state === 'patrol' && q.pos.distanceTo(from) < 35) { q.tech.state = 'search'; q.tech.t = 0; q.tech.lastSeen.copy(at); }
    }
  }
  EVT.on('knock', (p) => { if (isCrew(p)) { CREW.hostileT = 20; crewRadio(p.pos, heroBody().pos); } });
  function crewSense(p, dt) {
    const C = p.crew, h = heroBody();
    C.losT -= dt;
    if (C.losT <= 0) {
      C.losT = 0.2;
      const hp = new T.Vector3(h.pos.x, h.pos.y + 1, h.pos.z), eye = new T.Vector3(p.pos.x, p.pos.y + 1.6, p.pos.z), d = eye.distanceTo(hp);
      const ang = Math.atan2(hp.x - p.pos.x, hp.z - p.pos.z) - p.yaw;
      C.sees = d < 25 && (C.mode !== 'patrol' || d < 5 || Math.cos(ang) > 0.35) && lineClear(eye, hp);
    }
    const recognised = suspicious() || CREW.hostileT > 0 || C.mode === 'chase';
    if (C.sees && recognised) {
      if (C.mode === 'patrol' || C.mode === 'search') { C.mode = 'alert'; C.t = 0; sfx('whistle', 0.6, p.pos); crewRadio(p.pos, h.pos); }
      C.lastSeen.copy(h.pos); C.unseen = 0;
    } else if (C.mode === 'chase') {
      C.unseen += dt;
      if (C.unseen > 4) { C.mode = 'search'; C.t = 0; }
    }
  }
  // What a crew member does this frame: returns [x, z, speed] like the other walkers.
  function updateCrew(p, dt) {
    const C = p.crew, R = CREW_ROLE[C.role], h = heroBody();
    C.t += dt;
    if (C.mode === 'alert') { p.yaw = Math.atan2(C.lastSeen.x - p.pos.x, C.lastSeen.z - p.pos.z); if (C.t > 0.6) { C.mode = 'chase'; C.t = 0; } return [0, 0, 0]; }
    if (C.mode === 'search') {
      const dx = C.lastSeen.x - p.pos.x, dz = C.lastSeen.z - p.pos.z, d = Math.hypot(dx, dz) || 1;
      if (d > 1.2 && C.t < 10) return [dx / d, dz / d, 3];
      p.yaw += dt * 1.6;
      if (C.t > 13) { C.mode = 'patrol'; p.wp = nearestCorner(p); }
      return [0, 0, 0];
    }
    // chase
    if (C.lever) {   // a gate in the way: go and pull its lever
      const s = C.lever, dx = s.x - p.pos.x, dz = s.z - p.pos.z, d = Math.hypot(dx, dz);
      if (d < 1.1) { if (!s.on) flipSwitch(s, true); C.lever = null; } else return [dx / d, dz / d, R.run];
    }
    const tx = h.pos.x, tz = h.pos.z, dx = tx - p.pos.x, dz = tz - p.pos.z, d = Math.hypot(dx, dz) || 1;
    p.yaw = Math.atan2(dx, dz);
    if (C.atk) return crewAttack(p, dt, d, dx, dz);
    C.throwCD -= dt;
    if (C.role === 'scout' && C.throwCD <= 0 && d > 6 && d < 14 && C.sees && CREW.token <= 0) {   // throw from range
      C.atk = { kind: 'throw', t: 0, windup: 0.55 }; CREW.token = 1.4; C.throwCD = R.throwCD;
      return [0, 0, 0];
    }
    if (d < R.reach + 0.2 && CREW.token <= 0 && !(P.act && P.act.type === 'netted')) { C.atk = { kind: 'strike', t: 0, windup: R.windup }; CREW.token = 1.3; return [0, 0, 0]; }
    if (d < R.reach) return [0, 0, 0];   // waiting their turn
    // flank: come in a little from one side, straight in at the end
    const f = clamp((d - 2) / 6, 0, 1) * 0.6, s = C.side;
    const fx = dx / d * Math.cos(f * s) - dz / d * Math.sin(f * s), fz = dz / d * Math.cos(f * s) + dx / d * Math.sin(f * s);
    if (p.stuckT > 0.35) {   // blocked: a door near? through it; otherwise hop over
      const door = LK.doors.find((q) => Math.hypot(q.x - p.pos.x, q.z - p.pos.z) < 7 && q.open < 0.5);
      if (door && !C.viaDoor) { C.viaDoor = door; } else p.hopT = 0.6;
      p.stuckT = 0;
    }
    if (C.viaDoor) {
      const q = C.viaDoor, ddx = q.x - p.pos.x, ddz = q.z - p.pos.z, dd = Math.hypot(ddx, ddz);
      if (dd < 0.6 || C.t > 40) C.viaDoor = null; else return [ddx / dd, ddz / dd, R.run];
    }
    if (Math.floor(C.t * 2) !== Math.floor((C.t - dt) * 2)) findLeverInWay(p);
    return [fx, fz, R.run];
  }
  function findLeverInWay(p) {
    const h = heroBody();
    for (const d of LK.doors) {
      if (!d.lock || !d.lock.startsWith('switch:') || d.open > 0.5) continue;
      if (Math.hypot(d.x - p.pos.x, d.z - p.pos.z) > 4) continue;
      const side = (q) => (d.alongX ? Math.sign(q.z - d.z) : Math.sign(q.x - d.x));
      if (side(p.pos) === side(h.pos)) continue;   // she is on this side anyway
      const s = LK.switches.find((q) => q.id === d.lock.slice(7));
      if (s && Math.hypot(s.x - p.pos.x, s.z - p.pos.z) < 12) { p.crew.lever = s; return; }
    }
  }
  // A telegraphed strike or throw: wind up (she can see it coming), then it lands, then a moment to recover.
  function crewAttack(p, dt, d, dx, dz) {
    const A = p.crew.atk, R = CREW_ROLE[p.crew.role];
    A.t += dt;
    if (A.t < A.windup) return [0, 0, 0];
    if (!A.done) {
      A.done = true;
      if (A.kind === 'throw') {
        const from = new T.Vector3(p.pos.x, p.pos.y + 1.6, p.pos.z), to = heroBody().pos.clone().add(new T.Vector3(0, 1, 0));
        const flight = Math.max(0.35, from.distanceTo(to) / 16), v = to.sub(from).multiplyScalar(1 / flight); v.y += 9 * flight;   // lobbed: g 18 over the flight
        const m = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), new T.MeshStandardMaterial({ color: 0x9aa0a7 })); m.castShadow = true; scene.add(m);
        CREW.stones.push({ m, pos: from, vel: v, t: 0 }); sfx('throw', 0.8, p.pos);
      } else if (d < R.reach + 0.5) {
        const hx = dx / d, hz = dz / d;
        if (P.form === 'human' && MOD.items && ITEMS.hand && !ITEMS.stow && ITEMS.guard > 0.5 && /melee|chain/.test(ITEMS.hand.def.kind) && Math.random() < 0.35 && LOCK.invuln <= 0) {
          dropItem(ITEMS.hand, true); toast('Disarmed!'); sfx('clang', 1, P.pos);   // knocked out of her guard
        } else knock(hx, hz, false);
        sfx('whoosh', 0.8, p.pos);
      } else sfx('whoosh', 0.5, p.pos);   // missed: she got away
    }
    if (A.t > A.windup + 0.7) p.crew.atk = null;
    return [0, 0, 0];
  }
  // The Tech's taser: aim (telegraphed), then the prongs; dodge it, block it with a shield, or be dazed.
  function techTaser(p, dt, d) {
    const T_ = p.tech;
    T_.taserCD = (T_.taserCD || 3) - dt;
    if (!T_.taser && T_.taserCD <= 0 && T_.sees && CREW.hostileT > 0 && d > 3 && d < 10 && CREW.token <= 0 && P.form === 'human') { T_.taser = { t: 0 }; CREW.token = 1.6; }   // the net first; the taser once she fights back
    if (!T_.taser) return;
    T_.taser.t += dt;
    if (T_.taser.t > 0.7 && !T_.taser.fired) {
      T_.taser.fired = true; T_.taserCD = 6;
      const from = new T.Vector3(p.pos.x, p.pos.y + 1.3, p.pos.z), to = new T.Vector3(P.pos.x, P.pos.y + 1.1, P.pos.z);
      CREW.wires.push({ from, to, t: 0 }); sfx('click', 1, p.pos); sfx('hiss', 0.7, p.pos);
      if (LOCK.invuln > 0 || !lineClear(from, to)) return;
      if (shieldUp()) { sfx('thunk', 1, P.pos); toast('Blocked the taser'); return; }
      if (P.grounded && !RD.on) { P.act = { type: 'dazed', t: 0, dur: 1.4 }; P.vel.set(0, 0, 0); toast('Tased!'); say('Agh!', nodes.head); }
    }
    if (T_.taser.t > 1.1) T_.taser = null;
  }
  // Hits on crew: they take a few before they go down for good; hit hard, they drop what they hold.
  function crewHit(p, vx, vy, vz) {
    if (p.hitUntil > worldT) return true;   // one blow counts once
    p.hitUntil = worldT + 0.25;
    const force = Math.hypot(vx, vz);
    if (p.item && (force > 6 || Math.random() < 0.4)) crewDrop(p);
    p.hp = (p.hp === undefined ? 1 : p.hp) - (force > 7.5 ? 2 : 1);
    if (p.hp > 0) {   // a stagger: pushed back, then straight back at her
      p.state = 'stagger'; p.t = 0; p.vel.set(vx * 0.4, 0, vz * 0.4); const hl = Math.hypot(vx, vz) || 1; p.tiltAxis.set(vz / hl, 0, -vx / hl);
      CREW.hostileT = 20; crewRadio(p.pos, heroBody().pos);
      if (p.crew) p.crew.atk = null; if (p.tech) p.tech.taser = null;
      sfx('thunk', 0.8, p.pos);
      return true;
    }
    p.out = true; CREW.hostileT = 20;
    EVT.emit('crewDown', p.crew ? p.crew.role : 'tech');
    return false;
  }
  function crewDrop(p) {
    const it = p.item; p.item = null;
    if (!it) return null;
    toWorld(it); it.pos.set(p.pos.x, p.pos.y + 1, p.pos.z); it.vel.set(Math.random() * 2 - 1, 3, Math.random() * 2 - 1); it.spin.set(6, 2, 4);
    sfx('clang', 0.8, p.pos);
    return it;
  }
  function updateCrewWorld(dt) {
    CREW.token = Math.max(0, CREW.token - dt); CREW.hostileT = Math.max(0, CREW.hostileT - dt);
    for (let i = CREW.stones.length - 1; i >= 0; i--) {   // thrown stones
      const s = CREW.stones[i];
      s.t += dt; s.vel.y -= 18 * dt; s.pos.addScaledVector(s.vel, dt); s.m.position.copy(s.pos);
      const h = heroBody(), c = new T.Vector3(h.pos.x, h.pos.y + 1, h.pos.z);
      let gone = s.t > 3 || s.pos.y < groundBelow({ pos: s.pos }, 0.05, 0.3) || insideSolid(s.pos.x, s.pos.y, s.pos.z);
      if (!gone && s.pos.distanceTo(c) < 0.55) {
        gone = true;
        if (LOCK.invuln <= 0 && h === P) { if (shieldUp()) sfx('thunk', 1, P.pos); else knock(s.vel.x, s.vel.z, false); }
      }
      if (gone) { impactSound(s.pos, 6, 2, 'heavy'); s.m.removeFromParent(); CREW.stones.splice(i, 1); }
    }
    for (let i = CREW.wires.length - 1; i >= 0; i--) { CREW.wires[i].t += dt; if (CREW.wires[i].t > 0.5) CREW.wires.splice(i, 1); }
    // items in crew hands follow their right hand; alert marks over heads
    let mi = 0;
    for (const p of PEDS) {
      if (p.off || !isCrew(p)) continue;
      if (p.item) { const hd = p.pts[PJ.handR]; p.item.root.position.copy(hd); p.item.root.rotation.set(p.crew && p.crew.atk && !p.crew.atk.done ? -2 : -0.4, p.yaw, 0); p.item.root.visible = p.state !== 'down'; }
      const mode = p.crew ? p.crew.mode : p.tech.state === 'operate' ? 'chase' : p.tech.state;
      const mark = p.out || p.state === 'down' ? '' : mode === 'chase' || mode === 'alert' ? '!' : mode === 'search' ? '?' : '';
      if (!mark) continue;
      const el = CREW.markers[mi] || (CREW.markers[mi] = (() => { const e = document.createElement('div'); e.style.cssText = 'position:fixed;left:0;top:0;transform:translate(-50%,-100%);font:800 18px system-ui,sans-serif;text-shadow:0 0 3px #000;pointer-events:none;z-index:5'; document.body.appendChild(e); return e; })());
      const v = new T.Vector3(p.pos.x, p.pos.y + 2.1, p.pos.z).project(camera);
      el.style.display = v.z < 1 ? 'block' : 'none'; el.textContent = mark; el.style.color = mark === '!' ? '#ff5a52' : '#ffb020';
      el.style.left = ((v.x + 1) / 2 * innerWidth).toFixed(0) + 'px'; el.style.top = ((1 - v.y) / 2 * innerHeight).toFixed(0) + 'px';
      mi++;
    }
    for (let i = mi; i < CREW.markers.length; i++) CREW.markers[i].style.display = 'none';
  }
  const crewChains = () => CREW.wires.map((w) => [[w.from, 0.006], [w.to, 0.012]]);
