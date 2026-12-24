// ---------------------------------------------------------------- update: enemies, allies, crates, bolts
// how a group shares the floor. space: metres between two people of ordinary size; push, pushMax: how briskly they make room; start, stop: how fast a walk builds and dies (per second)
const CROWD = { space: .95, push: 7, pushMax: 3.2, start: 14, stop: 20 }; window.CROWD = CROWD;
function attackers() { return enemies.filter(e => e.alive && (e.state === 'windup' || e.state === 'strike' || e.state === 'aim')).length; }
function updateEnemy(e, dt) {
  if (ZG.on) { ZG.enemy(e, dt); return; } // no floor: they fly (37c)
  if (e.yield) { yieldTick(e, dt); return; } // he's had enough (16e)
  if (e.stop) { stopTick(e, dt); return; } // a machine running down (16f)
  e.st += dt; e.cd -= dt; e.wake -= dt; balanceTick(e, dt); hurtTick(e, dt); bossTick(e, dt); if (e.alive) noticeHer(e);
  const TG_ = e.alive ? enemyTarget(e) : { x: player.x, z: player.z, ally: null }, dx = TG_.x - e.x, dz = TG_.z - e.z, d = Math.hypot(dx, dz), toP = Math.atan2(dx, dz), T = e.T;
  let sp = 0, mvA = toP;
  // physics: knockback arcs, gravity, walls
  LITE.foe(e, dt); const grounded = e.y <= 0 && e.vy <= 0;
  if (SPINC && (!grounded || e.thrown)) { const ax = SPINC * e.vy, ay = -SPINC * e.vx; e.vx += ax * dt; if (!grounded) e.vy += ay * dt; // the spin: see SPINC
    if (e.thrown && !G.spinSaid && Math.abs(e.vx) > 7 && !grounded) { G.spinSaid = true; say(e.vx > 0 ? 'Spinward. The faster he goes that way, the more he weighs. The floor comes up to meet him.' : 'Antispinward, and he floats. Throw against the spin and the drum lets go of you a little.', 'Kids learn it with a ball. I learned it with people.'); } }
  if (!grounded || G.zeroG) { e.vy -= G.gravity * dt; e.y += e.vy * dt; if (G.zeroG) { e.vx *= Math.pow(.6, dt); e.vz *= Math.pow(.6, dt); } }
  if (e.y > ceilingAt(e.x, e.z) - 1.9 * (T.scale || 1)) { e.y = ceilingAt(e.x, e.z) - 1.9 * (T.scale || 1); e.vy = -Math.abs(e.vy) * .3; }
  if (e.y < 0) {
    const impact = -e.vy; e.y = 0; e.vy = 0;
    if (impact > 6 && G.burn) { damageEnemy(e, T.poise ? 70 : 55, 0, 0, 0, 'slam'); spark(e.x, .2, e.z, 0xff8a40, 14, 6); shake(.35); }
    else if (impact > 4) { spark(e.x, .1, e.z, 0xaaaaaa, 4, 3); puff(e.x, .05, e.z, DUST, 4, .8, .9, .5); }
    if (e.state === 'float') { e.state = e.alive ? 'stagger' : 'down'; e.st = 0; }
  }
  const spd = Math.hypot(e.vx, e.vz);
  if (spd > .01) {
    const wall = moveCircle(e, e.vx * dt, e.vz * dt, .36 * (T.scale || 1));
    if (wall && spd > 6 && e.charging) { e.chargeWall = true; }
    else if (wall && spd > 6) { damageEnemy(e, Math.round(spd * 2.2), -e.vx * .3, -e.vz * .3, 0, 'wall'); spark(e.x, 1 + e.y, e.z, 0xffffff, 10, 4); shake(.15); debris(e.x, 1 + e.y, e.z, 7); puff(e.x, 1 + e.y, e.z, DUST, 5, .8, 1, .3); smoke(e.x, 1.2, e.z, 2, .4, 1, 3); if (!G.wallQuip) { G.wallQuip = true; say('The wall does most of the work. I just introduce them.'); } e.vx *= -.2; e.vz *= -.2; }
    const fr = e.y > 0 || G.zeroG ? .5 : LITE.foeGrip(e); e.vx = damp(e.vx, 0, fr, dt); e.vz = damp(e.vz, 0, fr, dt);
  }
  // burn while standing: crushed flat
  if (G.burn && e.alive && e.y === 0 && e.state !== 'down' && !e.burned) { e.burned = true; damageEnemy(e, T.poise ? 35 : 30, 0, 0, 0); if (e.alive) { e.state = 'stagger'; e.st = -.8; } }
  if (!e.alive) { e.state = 'down'; }
  else if (e.state === 'float') { e.yaw += e.spin * dt; }
  else if (e.wake > 0) { wakeTick(e, dt, toP); }
  else if (e.state === 'stagger') { if (e.st > .4) { e.state = 'idle'; e.cd = Math.max(e.cd, .4); } }
  else if (e.state === 'windup') { e.yaw += angDiff(e.yaw, toP) * Math.min(1, dt * 6); if (feintTick(e)) { } else if (e.st > windupOf(e)) { e.state = 'strike'; e.st = 0; if (e.mv) moveGo(e, d); else { e.vx += Math.sin(e.yaw) * 4; e.vz += Math.cos(e.yaw) * 4; } SFX.swing(); } }
  else if (e.state === 'strike') {
    if (!e.struck && e.st > (e.mv ? e.mv.hit : .08)) { e.struck = true; if (e.mv && e.mv.all) smash(e); if (d < reachOf(e) + (e.mv && e.mv.all ? 0 : .3) && yGap(e) < 1.7 && (e.mv && e.mv.all || Math.abs(angDiff(e.yaw, toP)) < 1)) { const dm = e.mv ? Math.max(3, Math.round(T.dmg * e.mv.d)) : T.dmg; if (TG_.ally) { allyHurt(TG_.ally, dm); allyKnock(TG_.ally, e.x, e.z); } else if (hurtPlayer(dm, dx / (d || 1), dz / (d || 1)) && e.mv) moveLand(e, dx / (d || 1), dz / (d || 1)); } }
    const du = e.mv ? e.mv.dur : .35; if (e.state !== 'strike') { } else if (e.st > du && swingAgain(e, d)) { } else if (e.st > du) { const m = e.mv && e.mvk; e.state = 'idle'; e.mv = null; e.cd = rnd(1, 1.9) + (T.poise ? .6 : 0); e.struck = false; swingOver(e, m); }
  }
  else if (e.state === 'hold') { if (HELD.e !== e) { e.state = 'idle'; e.cd = 1; } } // arms round her: 16e has them both
  else if (e.state === 'aim') {
    e.yaw += angDiff(e.yaw, toP) * Math.min(1, dt * 5);
    if (!e.aimLine) { const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]); e.aimLine = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: .8 })); scene.add(e.aimLine); }
    e.aimLine.visible = true; const pa = e.aimLine.geometry.attributes.position;
    pa.setXYZ(0, e.x + Math.sin(e.yaw) * .5, 1.35, e.z + Math.cos(e.yaw) * .5); pa.setXYZ(1, player.x + shakyOff(e), 1.1, player.z - shakyOff(e)); pa.needsUpdate = true;
    e.aimLine.material.opacity = .3 + .5 * Math.abs(Math.sin(e.st * 20)); const lz = laserFoe(e); if (lz) { const k = foeAim(e, aimT(e)), dx = k.x - e.x, dz = k.z - e.z, l = Math.hypot(dx, dz) || 1, u = (l + (e.lkOn ? 9 : 0)) / l; pa.setXYZ(1, e.x + dx * u, 1.35 + (k.y - 1.35) * u, e.z + dz * u); if (e.lkOn) e.yaw += angDiff(e.yaw, Math.atan2(dx, dz)); } /* 16h */
    if (e.st > aimT(e)) { e.aimLine.visible = false; e.state = 'idle'; e.cd = rnd(1.6, 2.4); if (T.net) fireNet(e); else { const s = shakyOff(e); if (!gunFire(e)) e.jammed = true; else if (lz) foeLaser(e); else fireBolt(e, player.x + player.vx * .15 + s, 1.15, player.z + player.vz * .15 - s); } }
  }
  else if (e.errand && e.state === 'idle' && !G.cut) { const q = e.errand, a = Math.atan2(q.x - e.x, q.z - e.z), r = Math.hypot(q.x - e.x, q.z - e.z); sp = r > .35 ? Math.min(q.sp, r * 3) : 0; mvA = a; e.yaw += angDiff(e.yaw, r > .35 ? a : Math.PI) * Math.min(1, dt * 6); } // sent for something, and it isn't her
  else if (T.runner && e.hasCase && e.state === 'idle' && !G.cut) { const r = runnerAI(e); sp = r.sp; mvA = r.a; e.yaw += angDiff(e.yaw, r.a) * Math.min(1, dt * 8); }
  else if (player.state !== 'down' && !G.cut) {
    // idle / approach
    const ga = rooted(e) ? { sp: 0, a: toP, turn: e.yaw } : gunAct(e, d, toP, dt); // 16f: a maul in the ground, or a gun that isn't pointed at her just now
    e.yaw += angDiff(e.yaw, ga && ga.turn !== undefined ? ga.turn : toP) * Math.min(1, dt * (ga && ga.turn !== undefined ? 10 : 5));
    if (ga) { sp = ga.sp; mvA = ga.a; }
    else if (T.ranged) {
      // gunners look for cover: the far side of something solid, five to eleven metres from her
      e.coverT = (e.coverT || 0) - dt;
      if (e.coverT <= 0) { e.coverT = 2.5; e.cover = null; let best = G.t < (e.noCov || 0) ? -1 : 1e9;
        for (const b of blockers) { if (b.on === false) continue; const bw = b.x1 - b.x0, bd = b.z1 - b.z0; if (bw > 5 || bd > 5) continue;
          const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, pd = Math.hypot(cx - player.x, cz - player.z); if (pd < 5 || pd > 11) continue;
          const ux = (cx - player.x) / pd, uz = (cz - player.z) / pd, px = cx + ux * (Math.max(bw, bd) / 2 + .7), pz = cz + uz * (Math.max(bw, bd) / 2 + .7);
          const ed = Math.hypot(px - e.x, pz - e.z); if (ed < best && ed < 9 && inWalk(px, pz, .4)) { best = ed; e.cover = { x: px, z: pz }; } } }
      const cd_ = e.cover ? Math.hypot(e.cover.x - e.x, e.cover.z - e.z) : 0;
      const want = e.cover && cd_ > .6 ? 2 : d < 5 ? -1 : d > 9 ? 1 : 0;
      e.covT = want === 2 ? (e.covT || 0) + dt : 0; if (e.covT > 2.6) { e.covT = 0; e.cover = null; e.noCov = G.t + 8; } // can't get there: he stops trying and shoots from where he is
      if (want === 2 && d > 2.5) { sp = T.speed; mvA = e.cover ? Math.atan2(e.cover.x - e.x, e.cover.z - e.z) : toP; } else
      if (d < 1.9 && e.cd <= 0 && attackers() < 2) { e.state = 'windup'; e.st = 0; gunClose(e); }
      else if (want && want !== 2) { sp = T.speed * want; }
      else if (e.cd <= 0 && attackers() < 2) { e.state = 'aim'; e.st = 0; }
      else { const s = Math.sin(G.t * .7 + e.x) > 0 ? 1 : -1; e.vx += Math.cos(toP) * s * dt * 3; e.vz -= Math.sin(toP) * s * dt * 3; }
    } else {
      const fm = shyMove(e, dt, toP) || familyMove(e, d, toP);
      const so = !fm && !G.zeroG && !TG_.ally && !hisTurn(e) ? standOff(e, d, toP) : null;
      if (fm) { sp = fm.sp; mvA = fm.a; }
      else if (so) { sp = so.sp; mvA = so.a; ringGest(e, dt); } /* not his turn: he keeps his distance and shifts round her (16d) */
      else if (!TG_.ally && leapPick(e, d, toP, dt)) { }
      else if (d > T.reach * .85) { sp = T.speed;
        // spread out and come at her from the sides instead of in a queue
        if (d > 2.6 && e.flank) { const a = toP + Math.PI + e.flank, fx = player.x + Math.sin(a) * 1.9, fz = player.z + Math.cos(a) * 1.9; mvA = Math.atan2(fx - e.x, fz - e.z); } }
      else if (e.cd <= 0 && attackers() < 2) { e.state = 'windup'; e.st = 0; e.struck = false; swingPick(e); if (!TG_.ally) movePick(e); else e.mv = null; }
      else if (d < 1.2) sp = -1.2;
    }
  }
  if (e.aimLine && e.state !== 'aim') e.aimLine.visible = false;
  // telegraph: visor flares red, weapon heats, a ring on the floor fills out to the reach of the swing
  const tele = e.alive && (e.state === 'windup' || e.state === 'aim') ? clamp(e.st / (e.state === 'aim' ? aimT(e) : windupOf(e)), 0, 1) : 0;
  if (e.alive) {
    e.h.visorMat.emissive.setHex(tele > 0 ? 0xff2a10 : T.visor);
    e.h.visorMat.emissiveIntensity = .3 + tele * 3.5 + (tele > .7 ? Math.abs(Math.sin(G.t * 30)) * 2 : 0);
    e.h.weaponMat.emissiveIntensity = tele * 3;
    if (e.flick > G.t) e.h.visorMat.emissiveIntensity = .02; if (tele > 0 && !e.warned) { e.warned = true; SFX.warn(T.poise); } else if (!tele) e.warned = false;
  } else e.h.weaponMat.emissiveIntensity = 0;
  const wr = e.h.warn;
  if (e.state === 'windup' && e.alive) { wr.visible = true; wr.scale.setScalar(reachOf(e) * (.35 + .65 * tele) / (T.scale || 1)); wr.material.opacity = .45 + .5 * tele; }
  else wr.visible = false;
  // people have weight: the walk builds and dies over a few steps' worth of milliseconds instead of switching on and off, which was a shiver at the edge of reach
  { const go = e.alive && e.y === 0 && !G.zeroG, k = 1 - Math.exp(-(sp ? CROWD.start : CROWD.stop) * dt), off = !['idle', 'windup', 'strike', 'aim'].includes(e.state); if (e.state !== 'windup' && e.state !== 'strike') { e.mv = e.state === 'hold' ? e.mv : null; e.feint = false; }
    if (off) e.mx = e.mz = 0; e.mx = (e.mx || 0) + (Math.sin(mvA) * sp - (e.mx || 0)) * k; e.mz = (e.mz || 0) + (Math.cos(mvA) * sp - (e.mz || 0)) * k;
    if (!go) { if (sp && e.y === 0) moveCircle(e, Math.sin(mvA) * sp * dt, Math.cos(mvA) * sp * dt, .36 * (T.scale || 1)); }
    else if (e.mx * e.mx + e.mz * e.mz > .0025) moveCircle(e, e.mx * dt, e.mz * dt, .36 * (T.scale || 1)); }
  // acid: anyone knocked into a pool burns
  if (e.alive && e.y < .2 && POOLS.length && inPool(e.x, e.z)) { e.acidT = (e.acidT || 0) - dt; if (e.acidT <= 0) { e.acidT = .3; damageEnemy(e, T.poise ? 4 : 6, 0, 0, .4, 'acid'); spark(e.x, .3, e.z, 0xd8ff40, 6, 2);
    if (!G.acidQuip) { G.acidQuip = true; say('The acid doesn\'t care whose side anyone is on. I find that restful.'); } } }
  // squads call it out once per fight
  if (e.alive && d < 10 && G.enc && !G.hush && G.callout !== G.enc && /rival|warden|poacher/.test(e.type) && enemies.filter(o => o.alive).length >= 3) {
    G.callout = G.enc; const who = e.type.startsWith('warden') ? 'WARDEN!' : e.type.startsWith('poacher') ? 'POACHER!' : 'CREW!';
    say(L(who, ['Spread out! Flank her!', 'Two on the left, two on the right. She can\'t watch both.', 'Get behind something, she throws people.'][(Math.random() * 3) | 0]));
  }
  e.speed = damp(e.speed || 0, Math.abs(sp), 8, dt); e.phase += dt * strideRate(e.speed);
  // thrown bodies bowl into other people
  if (e.thrown) {
    if (spd < 2.5) e.thrown = false;
    else for (const o of enemies) { if (o === e || !o.alive || o.y > 1) continue; if (Math.hypot(o.x - e.x, o.z - e.z) < .85) {
      damageEnemy(o, 20, e.vx * .7, e.vz * .7, 2.5, 'body'); damageEnemy(e, 8, 0, 0, 0); e.vx *= .35; e.vz *= .35; e.thrown = false; shake(.3);
      if (!G.bowlQuip) { G.bowlQuip = true; say('Two of them. One throw. I\'ll take it.'); } break; } }
  }
  // crates block the living
  if (e.alive && e.y < .5) for (const c of crates) { if (c.y > .5) continue; const cx = e.x - c.x, cz = e.z - c.z, r = c.s / 2 + .36; if (Math.abs(cx) < r && Math.abs(cz) < r) { if (r - Math.abs(cx) < r - Math.abs(cz)) moveCircle(e, Math.sign(cx) * (r - Math.abs(cx)), 0, .36); else moveCircle(e, 0, Math.sign(cz) * (r - Math.abs(cz)), .36); } }
  // separation
  if (e.alive) { let px = 0, pz = 0; const hold = e.state === 'windup' || e.state === 'strike' ? .25 : 1; /* nobody gets jostled out of a swing: the others make room */
    for (const o of enemies) { if (o === e || !o.alive || o.y > 1) continue; const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), R = CROWD.space * ((T.scale || 1) + (o.T.scale || 1)) / 2; if (od < R && od > .001) { const f = (R - od) / od; px += ox * f; pz += oz * f; } }
    const pl = Math.hypot(px, pz); if (pl > .02) { const m = Math.min(CROWD.push * pl, CROWD.pushMax) * hold * dt / pl; moveCircle(e, px * m, pz * m, .36); } }
  // render
  e.h.root.position.set(e.x, e.y, e.z); e.h.root.rotation.y = e.yaw; hpBar(e);
  e.h.shadow.position.y = .015 - e.y; e.h.shadow.material.opacity = .35 / (1 + e.y);
  if (e.state === 'down') { e.h.tilt.rotation.x = damp(e.h.tilt.rotation.x, -1.5, 8, dt); e.h.tilt.position.y = damp(e.h.tilt.position.y, .2, 8, dt); }
  else if (e.state === 'float') { e.h.tilt.rotation.x += e.spin * dt * .7; }
  else { e.h.tilt.rotation.x = damp(e.h.tilt.rotation.x, LITE.foeTip(e), LITE.k ? 4 : 8, dt); e.h.tilt.position.y = 0; }
  if (e.disarmed && e.h.wk) { e.h.wk = null; e.h.cast = { ...castLook(e.h), carry: 'hang', guard: 'gBrawl', atk: 'fist' }; } // his bar's gone: fists
  const chg = e.chg || (typeof HBS !== 'undefined' && HBS.boss === e ? HBS.chg : null); // a boss's charge (22, 34): coiled while the lane burns, then the run
  const ps = e.state === 'stagger' ? 'hit' : e.state === 'hold' ? 'strike' : e.state === 'idle' && e.charging ? 'rush' : e.state === 'idle' && chg ? 'rushup' : e.state;
  const pk = ps === 'windup' ? e.st / windupOf(e) : ps === 'strike' ? strikeK(e) : ps === 'aim' ? e.st / aimT(e) : ps === 'rushup' ? chg.t / .85 : 0;
  if (ps === 'strike') { e.rec = 0; e.recShot = false; } else if (ps === 'aim') { e.rec = 0; e.recShot = true; } else if (e.jammed) { e.jammed = false; e.rec = 9; } else if (ps === 'idle' || ps === 'rush') e.rec = (e.rec ?? 9) + dt; else e.rec = 9; // since the last swing or shot
  if (T.brain) T.brain.tick(e, dt, d); coverTick(e); e.h.pose(LITE.foePose(e, coverPose(e, poseFor({ state: ps, t: G.t, phase: e.phase, speed: e.speed, guard: d < 4, k: pk, since: e.rec, shot: e.recShot, h: e.h })), dt), e.state === 'strike' ? 28 : 12, dt); hitReact(e, dt); swingTrail(e);
}
function updateAlly(a, dt) {
  if (a.down && allyDown(a, dt)) return; if (!a.down && allyOwn(a, dt)) return; // 16f
  if (a.down) { a.h.tilt.rotation.x = damp(a.h.tilt.rotation.x, -1.5, 7, dt); a.h.tilt.position.y = damp(a.h.tilt.position.y, .2, 7, dt); a.h.pose(poseFor({ state: 'down', t: G.t }), 8, dt); a.h.root.position.set(a.x, 0, a.z); return; }
  let sp = 0, state = 'idle', k = 0;
  if (a.static) { state = a.state; a.h.root.position.set(a.x, 0, a.z); a.h.root.rotation.y = a.yaw; a.h.pose(poseFor({ state, t: G.t, phase: 0, speed: 0, h: a.h }), 8, dt); return; }
  if (a.script) { sp = 0; }
  else if (a.name === 'LEDGER' && G.quillDown && enc.hold2.done) { // stays with Quill
    const q = allies.find(x => x.name === 'QUILL'); const tx = q.x + .9, tz = q.z - .3, d = Math.hypot(tx - a.x, tz - a.z);
    if (d > .3) { const ang = Math.atan2(tx - a.x, tz - a.z); a.yaw += angDiff(a.yaw, ang) * Math.min(1, dt * 6); sp = Math.min(4, d * 3); moveCircle(a, Math.sin(ang) * sp * dt, Math.cos(ang) * sp * dt, .35); } else { state = 'brace'; a.yaw += angDiff(a.yaw, Math.atan2(q.x - a.x, q.z - a.z)) * dt * 4; }
  } else {
    const [ox, oz] = a.follow, cy = Math.cos(player.yaw), sy = Math.sin(player.yaw);
    const tx = player.x - sy * oz + cy * ox, tz = player.z - cy * oz - sy * ox;
    const tgtE = a.noFight ? null : enemies.find(e => e.alive && Math.hypot(e.x - a.x, e.z - a.z) < 2.2);
    if (tgtE && !G.zeroG) {
      a.yaw += angDiff(a.yaw, Math.atan2(tgtE.x - a.x, tgtE.z - a.z)) * Math.min(1, dt * 8); a.cd -= dt;
      { const q = Math.hypot(tgtE.x - a.x, tgtE.z - a.z); if (q > 1.35 && a.swing <= 0) { sp = Math.min(3, (q - 1.2) * 4); moveCircle(a, Math.sin(a.yaw) * sp * dt, Math.cos(a.yaw) * sp * dt, .35); } if (q < .85 && q > .01) { const k = Math.min(.85 - q, 3 * dt); moveCircle(a, (a.x - tgtE.x) / q * k, (a.z - tgtE.z) / q * k, .35); } if (a.cd > .4 || !a.own) a.pick = 0; else if (!a.pick) { a.pick = 1; allyBlow(a); } } if (!a.own) allyBlow(a); // in to arm's length, and a different one each time (16e)
      if (a.cd <= 0) { const lv = HB ? crewLvl(a.name) : 1; a.cd = rnd(1.1, 1.7) - .1 * (lv - 1); a.swing = .3; damageEnemy(tgtE, 4 + 3 * (lv - 1), Math.sin(a.yaw) * 2, Math.cos(a.yaw) * 2, .3); }
    } else {
      const d = Math.hypot(tx - a.x, tz - a.z);
      a.go = d > (a.go ? .3 : .7); /* set off once she's really gone, then come all the way: no shuffling on the spot */ if (a.go && inWalk(tx, tz, .3)) { const ang = Math.atan2(tx - a.x, tz - a.z); sp = Math.min(5.4, d * 2.5); a.yaw += angDiff(a.yaw, ang) * Math.min(1, dt * 8); moveCircle(a, Math.sin(ang) * sp * dt, Math.cos(ang) * sp * dt, .35); }
      else a.yaw += angDiff(a.yaw, player.yaw) * Math.min(1, dt * 3);
    }
    a.swing = Math.max(0, (a.swing || 0) - dt); if (a.swing > 0) { state = 'strike'; k = 1 - a.swing / .3; a.rec = 0; } else { a.rec = (a.rec ?? 9) + dt; if (tgtE && !G.zeroG && a.cd < .4) { state = 'windup'; k = 1 - a.cd / .4; } } // drawn back before it lands
  }
  // keep allies from passing closed doors: simple — they use inWalk too
  a.speed = damp(a.speed, sp, 8, dt); a.phase += dt * strideRate(a.speed);
  a.h.root.position.set(a.x, 0, a.z); a.h.root.rotation.y = a.yaw;
  a.h.pose(poseFor({ state, t: G.t + a.x, phase: a.phase, speed: a.speed, guard: enemies.some(e => e.alive && Math.hypot(e.x - a.x, e.z - a.z) < 5), k, since: a.rec, h: a.h }), 12, dt);
}
function updateCrates(dt) {
  for (const c of crates) {
    if (G.zeroG) { c.y += c.vy * dt; c.vy *= Math.pow(.7, dt); c.rot += dt * .6; }
    else if (c.y > 0 || c.vy > 0) { c.vy -= G.gravity * dt; c.y += c.vy * dt; if (c.y <= 0) { if (c.vy < -8) { shake(.15); SFX.clang(); puff(c.x, .05, c.z, DUST, 6, 1, 1.1, .4); } else if (c.vy < -3) puff(c.x, .05, c.z, DUST, 2, .7); c.y = 0; c.vy = 0; } }
    const sp = Math.hypot(c.vx, c.vz);
    // a crate never comes to rest in a doorway: if it settles in one, it slides clear, back into the room it came from
    if (OX && sp < .3 && c.y <= .01) for (const id in doors) { const d = doors[id]; if (Math.abs(c.x) < 1.3 + c.s / 2 && Math.abs(c.z - d.z) < .9 + c.s / 2) { const s = Math.sign(c.z - d.z) || 1; c.vz = s * 2.6; c.vx = (Math.sign(c.x) || 1) * .8; break; } }
    if (sp > .05) {
      const wall = moveCircle(c, c.vx * dt, c.vz * dt, c.s / 2);
      if (wall) { if (sp > 4) { SFX.clang(); spark(c.x, .5, c.z, 0xffffff, 6, 3); debris(c.x, .6, c.z, 4, 0x6a5a40); puff(c.x, .3, c.z, DUST, 3, .7); } c.vx *= -.25; c.vz *= -.25; }
      for (const e of enemies) {
        if (!e.alive || e.y > 1) continue; const dx = e.x - c.x, dz = e.z - c.z;
        if (Math.abs(dx) < c.s / 2 + .4 && Math.abs(dz) < c.s / 2 + .4 && sp > 3) {
          damageEnemy(e, Math.round(14 + sp * 1.6), c.vx * .8, c.vz * .8, 2.5, 'crate'); REC.sfx('crate'); c.vx *= .35; c.vz *= .35;
          if (!G.crateQuip) { G.crateQuip = true; say('In half a g, a crate is just a punch waiting for somebody to throw it.'); }
        }
      }
      const fr = c.y > 0 || G.zeroG ? .3 : 3.2; c.vx = damp(c.vx, 0, fr, dt); c.vz = damp(c.vz, 0, fr, dt);
    }
    // burn: floating crates slam down on whoever is under them
    if (G.burn && c.y > .5) for (const e of enemies) if (e.alive && Math.hypot(e.x - c.x, e.z - c.z) < c.s * .8) { damageEnemy(e, 30, 0, 0, 0); }
    c.m.position.set(c.x, c.s / 2 + c.y, c.z); c.m.rotation.set(c.rot * .3, c.rot, 0);
    if (!G.zeroG) c.rot = damp(c.rot, Math.round(c.rot / (Math.PI / 2)) * (Math.PI / 2), 6, dt);
  }
}
function updateBolts(dt) {
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i]; b.life -= dt; if (b.g) b.vy -= b.g * dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt;
    const p = b.m.position; let dead = b.life <= 0 || (ZG.on ? !ZG.free(p.x, p.y, p.z, .04) : !inWalk(p.x, p.z, 0) || p.y < 0);
    if (ZG.on) { if (ZG.onHer(p, .18) && hurtPlayer(b.dmg || 9, b.vx / 15, b.vz / 15)) { dead = true; b.hitP = true; ZG.hurt(b.vx / 15, b.vz / 15); } if (dead) { if (b.life > 0) spark(p.x, p.y, p.z, 0xff6a4a, 5, 3); scene.remove(b.m); bolts.splice(i, 1); } continue; }
    if (!b.scripted && Math.hypot(p.x - player.x, p.z - player.z) < .45 && p.y > .2 && p.y < 1.9) {
      if (b.net) { if (player.state !== 'dodge') { dead = true; b.hitP = true; hurtPlayer(4, b.vx / 30, b.vz / 30); player.netT = G.t + 2.4; if (!player.netM) { player.netM = netDrape(); scene.add(player.netM); } if (!G.netQuip) { G.netQuip = true; say('A cargo net. It doesn\'t hurt. It\'s just humiliating.'); hint(`Netted: you're slow for a moment · ${KEY.dg} dodges the next one`, 4); } } }
      else if (hurtPlayer(12, b.vx / 15, b.vz / 15)) { dead = true; b.hitP = true; } else if (player.state === 'dodge' && !G.dodgeQuip) { G.dodgeQuip = true; say('The trick to being shot at is being somewhere else.'); }
    }
    if (b.scripted) { const q = b.target || allies.find(a => a.name === 'QUILL'); if (q && Math.hypot(p.x - q.x, p.z - q.z) < .5) { dead = true; spark(q.x, 1.3, q.z, 0xff6a4a, 12, 3); } }
    if (dead) { if (b.life > 0 && !b.hitP) { spark(p.x, Math.max(.05, p.y), p.z, 0xff6a4a, 4, 2); puff(p.x, Math.max(.05, p.y), p.z, 0xff8a5a, 1, .4, .15, 0, true); } scene.remove(b.m); bolts.splice(i, 1); }
  }
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.life -= dt; f.vy -= (f.bounce ? G.gravity * 1.4 : 9) * dt; f.m.position.x += f.vx * dt; f.m.position.y += f.vy * dt; f.m.position.z += f.vz * dt;
    if (f.bounce) { if (f.m.position.y < .02) { f.m.position.y = .02; f.vy = Math.abs(f.vy) * .3; f.vx *= .55; f.vz *= .55; f.spin *= .5; } f.m.rotation.x += f.spin * dt; f.m.rotation.z += f.spin * .7 * dt; if (f.life < .4) f.m.scale.multiplyScalar(.9); }
    else if (f.life < .25) f.m.scale.setScalar(Math.max(.2, f.life * 4));
    if (f.life <= 0) { scene.remove(f.m); fx.splice(i, 1); } }
}

