// ---------------------------------------------------------------- update: player
const _v = new THREE.Vector3();
function moveCircle(o, dx, dz, r) {
  const was = SOLID.off; if (SOLID.map && !was && SOLID.low(o.x, o.z)) SOLID.off = true; // put down inside something by a scene, or standing on salvage just dropped: let her walk out of it
  try { return slideCircle(o, dx, dz, r); } finally { SOLID.off = was; } }
function slideCircle(o, dx, dz, r) {
  let hitWall = false;
  if (inWalk(o.x + dx, o.z + dz, r)) { o.x += dx; o.z += dz; return false; }
  if (inWalk(o.x + dx, o.z, r)) { o.x += dx; hitWall = Math.abs(dz) > 0; }
  else if (inWalk(o.x, o.z + dz, r)) { o.z += dz; hitWall = Math.abs(dx) > 0; }
  else { hitWall = true; // round the side of a drum or a dune: along it, whichever way is less of a turn
    if (SOLID.map && dx && dz || SOLID.map && Math.hypot(dx, dz) > .001) for (const a of [.6, -.6, 1.1, -1.1]) { const c = Math.cos(a) * Math.cos(a), s = Math.sin(a) * Math.cos(a), x = o.x + dx * c - dz * s, z = o.z + dx * s + dz * c; if (inWalk(x, z, r)) { o.x = x; o.z = z; break; } } }
  return hitWall;
}
function useTarget() { // the nearest thing in reach, not the first one listed
  let best = null, bd = 1e9; if (SIDE.on) return null;
  for (const u of USES) { const d = Math.hypot(player.x - u.x, player.z - u.z, ZG.on && u.y !== undefined ? player.fy + 1 - u.y : 0); /* up on the Spine a thing can say how high it is (y) */ if (d < u.r && d < bd && (!u.can || u.can())) { bd = d; best = u.id; } }
  return best;
}
if (OX) USES.push({ id: 'panel', x: 1.15, z: -25.6, r: 1.6, can: () => G.enc && G.enc.id === 'door' && !G.enc.done },
  { id: 'console', x: 6.2, z: -50.5, r: 2, can: () => G.enc && G.enc.id === 'engine' && !G.trickUsed });
function doUse(t) {
  player.state = 'use'; player.st = 0; player.dur = .35; SFX.ui();
  const u = USES.find(x => x.id === t); if (u && u.use) { u.use(); return; }
  if (t === 'panel') {
    const d = doors.press; const closing = d.open; setDoor('press', !d.open);
    if (closing) {
      let crushed = 0;
      for (const e of enemies) if (e.alive && Math.abs(e.z - d.z) < .75 && Math.abs(e.x) < 1.4) { damageEnemy(e, 60, 0, (e.z > d.z ? 1 : -1) * 4, 2); crushed++; e.z = d.z - .9; }
      if (crushed) { say(crushed > 1 ? 'Two for one.' : 'He remembers.'); shake(.4); } else if (!G.doorQuip) { G.doorQuip = true; say('Missed. The door doesn\'t care. Neither do I. Wait for one.'); }
    }
  }
  if (t === 'console') { G.input = false; G.fuel = 1; engineTrick(); }
}
function updatePlayer(dt) {
  if (SIDE.on) { SIDE.player(dt); return; } // sitting down to something (40c)
  if (ZG.on) { ZG.player(dt); return; } // no floor: the Spine (37c)
  const p = player; cameFrom(p); /* 16i */ p.st += dt; p.inv = Math.max(0, p.inv - dt); LITE.tick(dt); const grip = LITE.grip(); // how much of a hold her feet have on the deck (37d)
  if (p.state === 'ragdoll') { // limp until the body settles, then up the way she landed
    const rd = p.h.rd, pel = rd.R.pel.p; p.x = pel.x; p.z = pel.z; pressed.clear();
    if ((rd.still > .5 && rd.t > 1) || rd.t > 4) {
      for (let r = 0; r < 3 && !inWalk(p.x, p.z, .38); r += .25) for (let a = 0; a < 6.28; a += .8) if (inWalk(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r, .38)) { p.x += Math.sin(a) * r; p.z += Math.cos(a) * r; break; }
      getupStart(p, rdFacingUp(p.h)); /* lying as she fell, on her back or her face (16b) */ rdEnd(p.h); p.state = 'getup'; p.st = 0; p.dur = .85; p.inv = 1.2;
      if (!G.getupQuip) { G.getupQuip = true; say('Up. Up. Ow. Up.'); }
    }
    p.root.position.set(p.x, 0, p.z); playerLight.position.set(p.x, 2.6, p.z); return;
  }
  // input vector relative to camera
  let ix = 0, iy = 0;
  if (G.input && G.phase === 'play') {
    ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x;
    iy = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + stick.y;
  }
  const m = Math.min(1, Math.hypot(ix, iy));
  const vy = viewYaw(), fx = -Math.sin(vy), fz = -Math.cos(vy), rx = Math.cos(vy), rz = -Math.sin(vy);
  let mx = (fx * iy + rx * ix), mz = (fz * iy + rz * ix); const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
  p.wishX = mx; p.wishZ = mz; p.wishM = m; // where the stick points, for picking who she swings at
  // a door funnel: heading into an open hatch eases her toward its middle, so brushing the frame slides her in instead of stopping her
  if (OX && m > .2) for (const id in doors) { const d = doors[id]; if (!d.open) continue; const dz = d.z - p.z;
    if (Math.abs(dz) < 1.6 && Math.abs(p.x) < 2.2 && Math.abs(p.x) > .05 && Math.sign(mz) === Math.sign(dz) && Math.abs(mz) > .35) { mx = mx * .4 - Math.sign(p.x) * Math.min(1, Math.abs(p.x)) * .9; const l2 = Math.hypot(mx, mz) || 1; mx /= l2; mz /= l2; } }
  const busy = !!ACTIONS[p.state] || ['ragdoll', 'getup', 'vault', 'skid', 'dodge', 'hit', 'use', 'down', 'held', 'lampshot'].includes(p.state); if (p.state === 'held') heldTick(p, dt); /* 16e */
  const inCombat = enemies.some(e => e.alive && Math.hypot(e.x - p.x, e.z - p.z) < 9);
  // hold STRIKE to charge a heavy blow; release to swing it
  if (G.atkHeld && G.input) G.atkHoldT = (G.atkHoldT || 0) + dt;
  if (G.atkHeld && G.atkHoldT > HOLD_HEAVY && (p.state === 'idle' || p.state === 'run' || (inString(p) && p.link === 0 && p.st > p.dur * .6)) && G.input) {
    p.state = 'charging'; p.st = 0; p.buffer = false; if (!G.heavyHint) { G.heavyHint = true; hint('Charging · let go to swing', 2.5); } tone(220, .25, 'sawtooth', .03, 200); }
  if (p.state === 'charging') { player.h.visorMat.emissiveIntensity = .5 + Math.min(1, p.st / .5) * 3;
    if (!G.atkHeld) { player.h.visorMat.emissiveIntensity = .5; if (p.st >= HEAVY_READY) { p.string = ['heavy', 'backfist']; p.link = 0; startAction('heavy'); } else { p.string = STRINGS[0]; p.link = 1; startAction('cross'); } } } /* let go before it's ready: not nothing, the next blow of the chain */
  if (!G.atkHeld) G.atkHoldT = 0;
  if (p.armedT > 0) { p.armedT -= dt; if (p.armedT <= 0 && p.bar) { p.bar.parent && p.bar.parent.remove(p.bar); p.bar = null; hint('The bar\'s bent past use. She drops it.', 2.5); } }
  // a press made a moment too early (mid-swing, mid-roll, getting up) is remembered for BUF_T (under a third of a second) and played when she's free
  // (a dodge too, pressed mid-roll or in the first moment of being hit, when it can't come out yet)
  const dodgeNow = p.state !== 'dodge' && (p.state !== 'hit' || p.st > .15);
  for (const a of ['atk', 'shove', 'dodge']) if (pressed.has(a) && busy && !(a === 'atk' && inString(p) && p.link < p.string.length - 1) && !(a === 'dodge' && dodgeNow)) { p.buf = a; p.bufT = G.t; }
  if (p.buf === 'atk' && ['dodge', 'vault', 'getup'].includes(p.state)) p.bufT = Math.max(p.bufT, G.t - .1); /* pressed anywhere in a roll, it's meant for the end of it */
  if (p.buf && !busy && G.t - p.bufT < BUF_T && !pressed.has('dodge')) { pressed.add(p.buf); p.buf = null; } else if (p.buf && G.t - p.bufT >= BUF_T) p.buf = null;
  if (ACTIONS[p.state] === undefined) p.runHit = false;
  const lampAt = lampTick(p, dt, busy, m), face = lampAt || tenderFace(p, dt), aimYaw = m > .3 ? Math.atan2(mx, mz) : p.yaw; // the one she squares up to (08b); and where she means to go for things her body isn't turned to: the stick first
  // actions
  if (G.input && G.phase === 'play' && p.state !== 'down') {
    const ut = useTarget(); $('bU').classList.toggle('live', !!ut);
    const near = (r, pred) => { let b = null, bd = r; for (const e of enemies) { if (!e.alive || !pred(e)) continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; b = e; } } return b; };
    const counterT = pressed.has('dodge') && !busy ? near(2.6 * 1.1, e => e.state === 'windup' && e.st > windupOf(e) * .4) : null;
    const throwT = pressed.has('shove') && !busy ? near(1.7, e => LITE.near(e) && ((e.state === 'stagger' && (!e.T.poise || e.hp < e.T.hp * .4)) || (!e.T.poise && e.state !== 'windup'))) : null;
    const finishT = pressed.has('atk') && !busy ? near(2.4, finishable) : null;
    // three moves that ride on the same buttons, picked by what's in front of her (close, fast, never fair):
    // a charging boss + DODGE = reversal; a shove at someone with a wall behind them = wall slam; a counter on an armed one = disarm
    const revT = pressed.has('dodge') && !busy ? near(REV.reach, chargeAtHer) : null;
    const wallT = !revT && pressed.has('shove') && !busy ? near(1.9, e => LITE.near(e) && (!e.T.poise || e.state === 'stagger') && (e === strikeTarget() || Math.abs(angDiff(aimYaw, Math.atan2(e.x - p.x, e.z - p.z))) < .9) && wallBehind(e)) : null;
    if (face && !strikeTarget() && (pressed.has('atk') || pressed.has('shove')) && !busy) p.yaw = aimYaw; // nobody in reach: the blow (or the crate she shoves) goes where the stick points, not at the man across the room
    if (revT) { p.target = revT; p.special = 'reversal'; startAction('counter', revT); p.inv = .6; }
    else if (counterT) { p.target = counterT; if (['bar', 'gun'].includes(counterT.T.weapon) && !counterT.disarmed) p.special = 'disarm'; startAction('counter', counterT); p.inv = .45; }
    else if (pressed.has('shove') && !busy && p.sprinting && (p.sprintT || 0) > .6 && !G.zeroG) { p.runHit = true; p.string = null; startAction('slide'); p.inv = Math.max(p.inv, .34); REC.sfx('roll') || SFX.skid(); puff(p.x, .08, p.z, DUST, 4, .7, .8, .5); } // under it, whatever it is (16i)
    else if (wallT) { p.target = wallT; p.special = 'wallslam'; startAction('throw', wallT); }
    else if (throwT) { p.target = throwT; startAction('throw', throwT); }
    else if (finishT) finish(p, finishT); /* 16d */
    else if (pressed.has('shove') && !busy && SAVE.grapple && HB && (() => { const g = near(7.5, e => LITE.near(e) && Math.hypot(e.x - p.x, e.z - p.z) > 2.2 && Math.abs(angDiff(aimYaw, Math.atan2(e.x - p.x, e.z - p.z))) < .8 && (!e.T.poise || e.state === 'stagger')); if (g) { p.target = g; startAction('grapple', g); } return !!g; })()) { }
    else if (pressed.has('dodge') && dodgeNow) {
      p.state = 'dodge'; p.st = 0; p.lunge = 0; p.dur = m > .1 ? .46 : .38; p.rolling = m > .1; p.inv = skillHas('ghost') ? .48 : .34; SFX.swing(); after(() => puff(player.x, .05, player.z, DUST, 2, .6, .7, .4), 220);
      /* away from the one she's facing it's a leap back with her guard up and her eyes on him; any other way she turns into a roll as she dives (the turn is eased below) */
      const dx = m > .1 ? mx : -Math.sin(p.yaw), dz = m > .1 ? mz : -Math.cos(p.yaw), to = Math.atan2(dx, dz); if (p.face && Math.abs(angDiff(p.yaw, to)) > TMOVE.face.hop) p.rolling = false;
      p.vx = dx * (SAVE.boots && HB ? 15 : 11) * (1 - .45 * LITE.k); p.vz = dz * (SAVE.boots && HB ? 15 : 11) * (1 - .45 * LITE.k); if (LITE.k) LITE.v += LITE.k * LITE.k * .8; p.rollYaw = to;
    } else if (pressed.has('use') && ut && !busy) doUse(ut);
    else if (pressed.has('use') && !ut && !busy && HB && HBS.carried.length) haulDrop();
    else if (pressed.has('shove') && (!busy || (p.st > p.dur * .7 && p.state !== 'dodge'))) startAction('shove');
    else if (pressed.has('atk')) {
      if (!busy && p.sprinting && (p.sprintT || 0) > .7) { // a strike thrown from a sprint: a running knee, all her weight in it
        p.runHit = true; p.string = null; startAction('knee'); after(() => bark('runknee', .4), 700); if (!G.runHint) { G.runHint = true; hint('Running knee · a strike thrown from a sprint hits harder', 3.5); } }
      else if (!busy) { if (strikeFrom(p)) { /* 16i */ } else if (!(p.string && G.t - p.comboT < LINK_T && stringNext(p))) startAction(stringPick(p)); }
      else if (inString(p)) p.buffer = true;
    }
  }
  pressed.clear();
  holdStep(p, dt); // the moves on one man: she closes to arm's length and carries him with her (16b)
  if (ACTIONS[p.state]) {
    const A = ACTIONS[p.state]; lungeStep(dt);
    if (!p.hitDone && p.st >= A.hit) { p.hitDone = true; const st = p.state; resolveHit(st); if (LITE.k) LITE.recoil(st, p.landed || !!p.hold || ['counter', 'takedown', 'grapple'].includes(st)); }
    // a jab or cross that landed can be followed as soon as it has struck (about two thirds through); one that missed plays out in full
    if (p.buffer && inString(p) && p.hitDone && p.landed && p.st >= Math.max(A.hit + .09, p.dur * .62)) { p.buffer = false; p.comboT = G.t; if (!stringNext(p) && p.st >= p.dur) p.state = 'idle'; }
    // the blow has landed and she's only bringing it home: push the stick and she's off (a hold is seen through)
    else if (p.st >= p.dur || p.hitDone && m > .6 && !p.buffer && !p.hold && !G.atkHeld && isBlow(p.state) && p.state !== 'slide' && p.st > Math.max(A.hit + .17, p.dur * .74)) { const was = inString(p); p.state = 'idle'; p.comboT = G.t; if (p.buffer && was) { p.buffer = false; stringNext(p); } else p.buffer = false; }
  } else if (['dodge', 'hit', 'use', 'skid', 'pant', 'getup', 'lampshot'].includes(p.state) && p.st >= p.dur) { p.state = 'idle'; p.rolling = false; }
  if (!ACTIONS[p.state]) p.lunge = 0;
  // locomotion
  const free = !ACTIONS[p.state] && !['ragdoll', 'getup', 'vault', 'skid', 'pant', 'dodge', 'hit', 'use', 'down', 'held'].includes(p.state);
  const brace = G.zeroG || G.burn;
  const maxSp = brace ? 2.2 : (HB ? 4.4 * (1 - .4 * Math.min(1, HBS.load / haulCap())) : 5.2) * (G.slow || 1) * (p.state === 'charging' ? .35 : p.state === 'lamp' || p.state === 'lampshot' ? LAMPT.slow : 1) * (inCombat && !G.sprintHeld ? TMOVE.guardPace : 1); // in a fight she moves at fight pace: footwork, not a jog
  // gaits (from Greybox): jog by default; SPRINT builds speed for two seconds and leans her in; reverse at a sprint and she skids
  const wantSprint = G.sprintHeld && free && m > .5 && p.state !== 'charging' && p.state !== 'lamp' && !brace && !p.vault;
  p.sprintT = wantSprint ? Math.min(2.5, (p.sprintT || 0) + dt) : Math.max(0, (p.sprintT || 0) - dt * 3);
  p.runAcc = wantSprint ? (p.runAcc || 0) + dt : Math.max(0, (p.runAcc || 0) - dt * .4);
  const sk = clamp(p.sprintT / 2, 0, 1), topSp = wantSprint ? maxSp * lerp(1.3, 1.55, sk) : maxSp * (m > .08 ? tenderFacePace(p, mx, mz) : 1);
  if (free && p.speed > maxSp * 1.12 && m > .5 && (mx * p.vx + mz * p.vz) / (p.speed || 1) < -.3) { p.state = 'skid'; p.st = 0; p.dur = .38; p.sprintT = 0; SFX.skid(); }
  if (free && p.speed < 1 && p.runAcc > (HB ? 3 : 4.5) && !inCombat) { p.state = 'pant'; p.st = 0; p.dur = 1.5; p.runAcc = 0; if (HB && !G.pantQuip) { G.pantQuip = true; say('One point one g. Every sprint sends me a bill.'); } }
  p.sprinting = wantSprint;
  if (p.vault) { // over it: hands on top, legs swung to the side
    const v = p.vault; v.t += dt; const k = clamp(v.t / v.dur, 0, 1);
    p.x = lerp(v.fx, v.tx, k); p.z = lerp(v.fz, v.tz, k); v.s = k * v.D; p.visY = v.y = tenderVaultY(v); p.yaw += angDiff(p.yaw, Math.atan2(v.dx, v.dz)) * (1 - Math.exp(-22 * dt));
    if (k >= 1) { p.vault = null; p.vaultOff = .2; p.visY = 0; p.state = 'idle'; p.vx = v.dx * v.sp * .9; p.vz = v.dz * v.sp * .9; }
  }
  else if (free && m > .08) {
    const push = (wantSprint && p.speed > maxSp * .85 ? 6 : 14) * grip; /* the sprint builds; the first step of it is as quick as any other */ p.vx = damp(p.vx, mx * topSp * m, push, dt); p.vz = damp(p.vz, mz * topSp * m, push, dt);
    if (!face || wantSprint) { if (G.t < (p.faceOff || 0)) tenderTurn(p, Math.atan2(mx, mz), dt); else p.yaw += angDiff(p.yaw, Math.atan2(mx, mz)) * (1 - Math.exp(-14 * dt)); } // she faces where she goes; in a fight, below a sprint, she faces him (just below)
    if (G.t - lastLook > 1.2 && !inCombat) camYaw += angDiff(camYaw, Math.atan2(-mx, -mz)) * (1 - Math.exp(-.9 * dt)) * clamp(iy, 0, 1);
  } else if (p.state === 'dodge' && p.rolling && p.st > p.dur * .62 && m > .3) { p.vx = damp(p.vx, mx * maxSp * m, 9 * grip, dt); p.vz = damp(p.vz, mz * maxSp * m, 9 * grip, dt); // up out of a roll already moving: no dead step between the two
  } else if (!p.vault && G.t < (p.lungeUntil || 0) && ACTIONS[p.state]) { /* stepping in: the lunge carries until the blow lands */ }
  else if (!p.vault) { if (p.lungeUntil && G.t >= p.lungeUntil) { p.lungeUntil = 0; p.vx *= .25; p.vz *= .25; } const fr = p.state === 'dodge' ? 4 : p.state === 'skid' ? 7 : 10; p.vx = damp(p.vx, 0, fr * grip, dt); p.vz = damp(p.vz, 0, fr * grip, dt); if (p.state === 'skid') p.yaw = Math.atan2(p.vx, p.vz) || p.yaw; }
  if (face && !wantSprint && !p.vault && (free || (p.state === 'dodge' && (!p.rolling || p.st > p.dur * TMOVE.roll.to)))) { tenderTurn(p, Math.atan2(face.x - p.x, face.z - p.z), dt); p.faceOff = G.t + .4; }
  else if (p.state === 'dodge' && p.rolling) p.yaw += angDiff(p.yaw, p.rollYaw) * (1 - Math.exp(-32 * dt)); // into the roll: turned by the time her hands are down
  /* in a fight the camera keeps the one about to hit her in view (winding up close by, or charging), else the nearest: a telegraph off-screen can't be read. A gunner's aim line reaches her wherever he is, so it doesn't swing the camera */
  fightView(p, dt, m, inCombat); /* and from the side, so the blow and the man it lands on are both in the picture (40b) */
  // run at low, thin cover and you vault it (Greybox's rule: 0.35 to 1.25 m tall, up to 1.6 m deep; a little higher here)
  // (squared up to someone and going sideways or back, she stops against it instead)
  if (free && !p.vault && Math.hypot(p.vx, p.vz) > 3.4 && m > .5 && (!face || wantSprint || Math.abs(angDiff(p.yaw, Math.atan2(mx, mz))) < 1)) {
    const R = .38, room = TMOVE.vault.room, off = room - R + TMOVE.vault.ahead * Math.hypot(p.vx, p.vz);
    for (const b of blockers) {
      if (!b.y1 || b.on === false) continue;
      const nx0 = clamp(p.x, b.x0, b.x1), nz0 = clamp(p.z, b.z0, b.z1), ox = p.x - nx0, oz = p.z - nz0, d = Math.hypot(ox, oz);
      if (d > R + off || d < 1e-4) continue;
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);
      if (mx * nx + mz * nz > -.6) continue;
      const depth = nx ? b.x1 - b.x0 : b.z1 - b.z0; if (b.y1 < .35 || b.y1 > 1.35 || depth > 1.6) continue;
      const lx = nx0 - nx * (depth + room), lz = nz0 - nz * (depth + room); if (!inWalk(lx, lz, R)) continue;
      const sp = Math.hypot(p.vx, p.vz);
      bark('vault', .3); const D = d + depth + room; p.vault = { fx: p.x, fz: p.z, tx: lx, tz: lz, top: b.y1, sp, dx: -nx, dz: -nz, t: 0, s: 0, y: 0, s0: d, s1: d + depth, D, dur: clamp(D / sp, .4, .8) };
      p.state = 'vault'; p.st = 0; SFX.swing();
      if (!G.vaultQuip) { G.vaultQuip = true; hint('Run at low cover to vault it', 3); }
      break;
    }
  }
  if (!p.vault) p.visY = p.state === 'dodge' && !p.rolling ? .1 * Math.sin(Math.PI * clamp((p.st / p.dur - .1) / .55, 0, 1)) : 0; // the leap back clears the floor
  if (p.state === 'spring') p.visY = .15 * Math.sin(Math.PI * clamp(p.st / ACTIONS.spring.hit, 0, 1)); // both feet off it on the way in
  const sp0 = Math.hypot(p.vx, p.vz), bx = p.x, bz = p.z;
  const hitW = p.vault ? false : moveCircle(p, p.vx * dt, p.vz * dt, .38);
  // into a wall too fast: stagger, or flat on your back at a full sprint (Greybox's bonk and knockdown)
  if (hitW && free && sp0 > maxSp * 1.1 && Math.hypot(p.x - bx, p.z - bz) < sp0 * dt * .35) {
    if (sp0 > maxSp * 1.42) playerKnockdown(-p.vx * .35, -p.vz * .35);
    else { p.state = 'hit'; p.st = 0; p.dur = .6; p.vx *= -.35; p.vz *= -.35; SFX.clang(); shake(.15); p.sprintT = 0; }
  }
  LITE.rise(dt, bx, bz); if (LITE.k && !p.vault) p.visY += LITE.y;
  // push out of enemies
  for (const e of enemies) { if (e.down || Math.abs(e.y - LITE.y) > .6 && (e.y > .6 || LITE.k) || p.hold && p.hold.t === e || HELD.e === e) continue; const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), r = .7 * (e.T.scale || 1); if (d < r && d > .001) moveCircle(p, dx / d * (r - d) * .5, dz / d * (r - d) * .5, .38); }
  for (const c of crates) { const dx = p.x - c.x, dz = p.z - c.z, r = c.s / 2 + .38;
    // in a doorway she shoulders a loose crate along instead of being stopped by it (one wedged in a hatch can't seal the way on)
    if (OX && Math.abs(dx) < r && Math.abs(dz) < r && c.y < .5 && Object.values(doors).some(d => Math.abs(c.x) < 1.3 + c.s / 2 && Math.abs(c.z - d.z) < 1.4 + c.s / 2)) { c.vx = -dx * 7; c.vz = -dz * 7; continue; }
    if (Math.abs(dx) < r && Math.abs(dz) < r && c.y < .5) { if (r - Math.abs(dx) < r - Math.abs(dz)) moveCircle(p, Math.sign(dx) * (r - Math.abs(dx)), 0, .38); else moveCircle(p, 0, Math.sign(dz) * (r - Math.abs(dz)), .38); p.leanC = c; } }
  // never boxed in: lean on a crate that isn't letting her through for half a second and she shoulders it aside
  { const moved = Math.hypot(p.x - (p.lwx ?? p.x), p.z - (p.lwz ?? p.z)); p.lwx = p.x; p.lwz = p.z;
    if (p.leanC && m > .5 && moved < dt * 1.2) { p.leanT = (p.leanT || 0) + dt; if (p.leanT > .5) { const c = p.leanC, dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz) || 1; c.vx = dx / d * 5; c.vz = dz / d * 5; p.leanT = 0; SFX.clang && SFX.clang(); } } else p.leanT = Math.max(0, (p.leanT || 0) - dt * 2);
    p.leanC = null; }
  p.speed = Math.hypot(p.vx, p.vz);
  p.phase += dt * tenderStepRate(p.speed) * LITE.stride(); // her own stride (08b): the feet stay where she puts them
  G.inAcid = POOLS.length && inPool(p.x, p.z);
  if (POOLS.length && p.state !== 'dodge' && p.state !== 'down' && inPool(p.x, p.z)) { p.hp -= 9 * dt; player.h.reg.acid = Math.min(.35, (player.h.reg.acid || 0) + dt * .25); p.lastHurt = G.t; if (p.hp <= 0) { p.hp = 0; playerDown(); }
    if (!G.poolHint) { G.poolHint = true; hint('Acid · get out of it · knock them into it instead', 4); } }
  if (G.t - p.lastHurt > 5 && p.hp < 100 && p.state !== 'down') p.hp = Math.min(100, p.hp + (HB && (SAVE.tug || {}).medbay ? 12 : 7) * dt);
  // pose
  const guard = inCombat || LAMP.on();
  let st = p.state; if (st === 'idle' && brace) st = 'brace'; if (st === 'run') st = 'idle';
  const mv = tenderMoveTick(p, dt, { free, inCombat }); // sprint build, the stop, the turn: her movement layer (08b) reads these
  lasTick(p, dt); // 16j
  const tgt = poseFor({ tender: true, state: st, t: G.t, phase: p.phase, speed: free || st === 'charging' ? Math.min(p.speed, 5.5) : 0, guard, k: p.dur ? clamp(p.st / p.dur, 0, 1) : 0, mv });
  p.lastYaw = p.yaw;
  const look = p.face || nearestEnemy(9, Math.PI); if (look && free) tgt.head[1] += clamp(angDiff(p.yaw, Math.atan2(look.x - p.x, look.z - p.z)), -1.1, 1.1) * .8;
  tenderManner(tgt, p, dt, { free, inCombat, m }); voiceTick(); if (st === 'getup') getupPose(p, tgt, dt); if (st === 'held') heldPose(p, tgt); lasManner(tgt, p, dt, { inCombat }); /* 16j */
  LITE.pose(tgt, dt); if (LITE.a < .05) tenderPlant(p, tgt, dt); LITE.heels(tgt); // the feet are where she put them (08b)
  p.h.pose(tgt, ACTIONS[p.state] && p.st < ACTIONS[p.state].hit + .05 ? 62 : ACTIONS[p.state] || p.state === 'dodge' ? 30 : (free && p.speed > .3) || p.state === 'skid' || p.state === 'vault' ? TMOVE.blend : 12, dt);
  p.root.position.set(p.x, p.visY || 0, p.z); mannerShift(p); p.root.rotation.y = p.yaw + bodyTurn(p, dt); lasArms(p, dt); lampTrue(); /* 16j, 16g */
  if (p.state === 'down') { p.tilt.rotation.x = damp(p.tilt.rotation.x, -1.45, 6, dt); p.tilt.position.y = damp(p.tilt.position.y, .2, 6, dt); }
  else if (p.state === 'dodge' && p.rolling) tenderRollFloor(p, tmS(TMOVE.roll.from, TMOVE.roll.to, p.st / p.dur) * Math.PI * 2, p.st / p.dur); // over her hips, the deck under her (08b)
  else if (p.state === 'slide') slideFloor(p); // 16i
  else if (p.state === 'getup') getupFloor(p); // off her back or her face, never through the deck (16b)
  else { p.tilt.rotation.x = p.tilt.rotation.y = 0; p.tilt.rotation.z = damp(p.tilt.rotation.z, tenderBank(p), 10, dt); p.tilt.position.set(0, 0, 0); if (p.vaultOff > 0 || p.vault && p.vault.s > p.vault.s1) { p.vaultOff -= dt; p.tilt.position.y = tenderLandLift(p) / p.h.scale; } p.soleT = ACTIONS[p.state] ? .35 : (p.soleT || 0) - dt; if (p.soleT > 0 && !(p.mv.feet && p.mv.feet.on) && !(LITE.y > .02)) shoesOnDeck(p); LITE.tip(dt); if (LITE.k || p.h.shadow.position.y !== .015) { p.h.shadow.position.y = .015 - LITE.y; for (const o of p.h.root.children) if (o.isMesh && o.geometry.type === 'RingGeometry') o.position.y = .03 - LITE.y; } /* 16b: through the move, and while she straightens up after it */ }
  playerLight.position.set(p.x - Math.sin(camYaw) * 1.4, 2.6, p.z - Math.cos(camYaw) * 1.4);
  strikeTrail(p); // 15d
  const tg = G.phase === 'play' && !G.cut ? strikeTarget() : null; /* the same choice her next strike makes */
  tgtRing.visible = !!tg; if (tg) { tgtRing.position.set(tg.x, .05 + tg.y, tg.z); tgtRing.scale.setScalar(tg.T.scale || 1); tgtRing.material.opacity = .35 + .2 * Math.sin(G.t * 6); }
}

