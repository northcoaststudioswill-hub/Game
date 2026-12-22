// ---------------------------------------------------------------- THE SPINE
// spine: lifted to game/levels/spine.js (loaded on demand)
const ZG_DRIFT = 2; // m/s: how fast someone comes at her in zero g (on foot it's 3.3); 0 puts them back to hanging still
function spineTick(dt) {
  const p = player;
  // the ride: gravity bleeds away as the car climbs toward the axis
  if (XS.ride < XS.rideDur) { XS.ride += dt; const k = XS.ride / XS.rideDur; G.gravity = 8.8 * Math.pow(1 - k, 1.6); XS.shaft.offset.y -= dt * .2 * (k < .8 ? 3 + k * 6 : (1 - k) * 30);
    if (XS.ride >= XS.rideDur) { G.gravity = 0; G.zeroG = true; XS.carDoor.visible = false; XS.carBlock.on = false; blockers.splice(blockers.indexOf(XS.carBlock), 1); SFX.door && SFX.door();
      say('Zero g. My stomach arrives about a second after the rest of me.', 'Look up to rise, look down to sink. Hold sprint to thrust. Everything you push pushes back.');
      hint(COARSE ? 'Look up or down and move to float · SPRINT thrusts' : 'Look up or down and move to float · hold Shift to thrust', 7); objective('The hub window · the Cordon docks · the foundry'); } }
  // floating: move where you look, thrust on sprint, drift and slow on suit jets
  if (G.zeroG) { const spd = Math.hypot(p.vx, p.vz), want = spd * clamp(-(camPitch - .22) * 2.2, -1, 1) + (G.sprintHeld ? 2.6 : 0);
    p.fvy = damp(p.fvy, want, 2.2, dt); p.fy = clamp(p.fy + p.fvy * dt, .4, ceilingAt(p.x, p.z) - 2.2);
    p.h.root.position.y = p.fy; p.h.tilt.rotation.x = damp(p.h.tilt.rotation.x, clamp(spd * .12 - p.fvy * .1, -.5, .5), 4, dt); if (spd < .3) p.h.pose(floatPose(G.t, 0), 3, dt);
    playerLight.position.set(p.x, p.fy + 2.6, p.z); }
  // ---- zero-g fighting: push off a wall with a dodge, drift on the push; enemies swim to your height
  if (G.zeroG) {
    if (p.state === 'dodge' && !p.pushed) { p.pushed = true; let nx = 0, nz = 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!inWalk(p.x + dx * 1.4, p.z + dz * 1.4, .3)) { nx -= dx; nz -= dz; }
      const ceil = ceilingAt(p.x, p.z), nearCeil = p.fy > ceil - 3.4, nearFloor = p.fy < 1;
      if (nx || nz || nearCeil || nearFloor) { const L = Math.hypot(nx, nz) || 1; XS.dv.set(nx / L * 9, 0, nz / L * 9); p.fvy = nearFloor ? 6 : nearCeil ? -6 : p.fvy; SFX.clang(); puff(p.x, p.fy + 1, p.z, 0x9aa0a6, 2, .6, .6, 0);
        if (!XS.seen.push) { XS.seen.push = 1; say('Push off the wall. In here a wall is just a floor you haven\'t used yet.'); } } }
    if (p.state !== 'dodge') p.pushed = false;
    if (XS.dv.lengthSq() > .02) { const nx = p.x + XS.dv.x * dt, nz = p.z + XS.dv.z * dt; if (inWalk(nx, p.z, .4)) p.x = nx; else XS.dv.x *= -.3; if (inWalk(p.x, nz, .4)) p.z = nz; else XS.dv.z *= -.3; XS.dv.multiplyScalar(Math.pow(.4, dt)); }
    for (const e of enemies) { if (!e.alive) continue;
      if (!['stagger', 'float', 'down'].includes(e.state)) e.vy = damp(e.vy || 0, clamp((p.fy - (e.y || 0)) * 1.4, -3, 3), 3, dt);
      // and they come to her: walking needs feet on a floor, so up here they hung where they started and waited to be hit
      if (e.state === 'idle' && !(e.wake > 0) && p.state !== 'down' && !G.cut) { const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) + (d > 4 ? (e.flank || 0) * .15 : 0), v = d > e.T.reach * .8 ? ZG_DRIFT : 0;
        e.vx = damp(e.vx, Math.sin(a) * v, 1.6, dt); e.vz = damp(e.vz, Math.cos(a) * v, 1.6, dt); }
      if ((e.y || 0) > .4 && (e.state === 'idle' || e.state === 'run')) e.h.pose(floatPose(G.t, e.phase || 0), 3, dt); }
  }
  // the world in the windows turns with the Spine: nothing to do, it's all co-rotating. The cargo drifts; the metal floats.
  for (const c of XS.cargo) { c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.position.y = c.y0 + Math.sin(G.t * .3 + c.ph) * .4; }
  for (const m of XS.melt) { m.a += dt * m.sp; m.b += dt * m.sp * .7; m.m.position.set(Math.cos(m.a) * m.r, 9 + Math.sin(m.b) * m.r * .6, -113 + Math.sin(m.a) * m.r * .5); m.m.scale.setScalar(1 + Math.sin(G.t * 3 + m.r) * .06); }
  XS.forge.intensity = 13 + Math.sin(G.t * 9) * 1.5;
  for (const f of XS.floaters) { f.h.root.position.set(f.x + Math.sin(G.t * .2 + f.ph) * .6, f.y + Math.sin(G.t * .3 + f.ph) * .5, f.z); f.h.root.rotation.set(Math.sin(G.t * .17 + f.ph) * .4, f.ph + G.t * .05, Math.cos(G.t * .13 + f.ph) * .3); f.h.pose(floatPose(G.t, f.ph), 3, dt); }
  if (G.zeroG) {
    if (!XS.seen.window && p.z < -6 && p.x < -6) { XS.seen.window = 1; say('From the axis the Floor is everywhere. Fields over my head, reservoirs under my feet, the lightline close enough to warm my face.', 'Six hundred thousand people, all of them standing on the outside of the same circle, all of them looking in at me.'); }
    if (!XS.seen.docks && p.z < -46) { XS.seen.docks = 1; say('The Cordon docks. Our cutters, nose-in to the axis like piglets on a sow.', 'I learned to fly here. I learned to stop here, which is the harder part.'); }
    if (!XS.seen.foundry && p.z < -98) { XS.seen.foundry = 1; say('The foundry. No floor for the melt to sit on, so they hold it in the air with fields and let it be round.', 'Every beam in the drum was a ball of light in here once.'); }
    if (!G.enc || G.enc.done) xsObjective([['window', 'The hub window'], ['docks', 'The Cordon docks'], ['foundry', 'The foundry']], 'The Spine is yours · float back to Spoke Seven when you like');
  }
}
