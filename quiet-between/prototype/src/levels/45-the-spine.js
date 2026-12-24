// ---------------------------------------------------------------- THE SPINE
// spine: lifted to game/levels/spine.js (loaded on demand)
function spineTick(dt) {
  const p = player;
  // the ride: gravity bleeds away as the car climbs toward the axis
  if (XS.ride < XS.rideDur) { XS.ride += dt; if (XS.hold && XS.hold() && XS.ride > XS.rideDur * .8) XS.ride = XS.rideDur * .8; /* the last of the weight goes when the last of them has */ const k = XS.ride / XS.rideDur; G.lite = true; G.gravity = 8.8 * Math.pow(1 - k, 1.6); XS.shaft.offset.y -= dt * .2 * (k < .8 ? 3 + k * 6 : (1 - k) * 30);
    if (XS.ride >= XS.rideDur) { G.gravity = 0; G.lite = false; G.zeroG = true; XS.carDoor.visible = false; XS.carBlock.on = false; blockers.splice(blockers.indexOf(XS.carBlock), 1); SFX.door && SFX.door(); if (PR) return;
      say('Zero g. My stomach arrives about a second after the rest of me.', 'Look up to rise, look down to sink. Hold sprint to thrust. Everything you push pushes back.');
      objective('The hub window · the Cordon docks · the foundry'); } }
  // no gravity: she flies, and so does everyone else (engine/37c)
  if (G.zeroG && !ZG.on) ZG.start(); if (ZG.on) ZG.tick(dt);
  // the world in the windows turns with the Spine: nothing to do, it's all co-rotating. The cargo drifts; the metal floats.
  for (const c of XS.cargo) { c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.position.y = c.y0 + Math.sin(G.t * .3 + c.ph) * .4; }
  for (const m of XS.melt) { m.a += dt * m.sp; m.b += dt * m.sp * .7; m.m.position.set(Math.cos(m.a) * m.r, 9 + Math.sin(m.b) * m.r * .6, -113 + Math.sin(m.a) * m.r * .5); m.m.scale.setScalar(1 + Math.sin(G.t * 3 + m.r) * .06); }
  XS.forge.intensity = 13 + Math.sin(G.t * 9) * 1.5;
  for (const f of XS.floaters) { f.h.root.position.set(f.x + Math.sin(G.t * .2 + f.ph) * .6, f.y + Math.sin(G.t * .3 + f.ph) * .5, f.z); f.h.root.rotation.set(Math.sin(G.t * .17 + f.ph) * .4, f.ph + G.t * .05, Math.cos(G.t * .13 + f.ph) * .3); f.h.pose(floatPose(G.t, f.ph), 3, dt); }
  if (G.zeroG && !PR) {
    if (!XS.seen.window && p.z < -6 && p.x < -6) { XS.seen.window = 1; say('From the axis the Floor is everywhere. Fields over my head, reservoirs under my feet, the lightline close enough to warm my face.', 'Six hundred thousand people, all of them standing on the outside of the same circle, all of them looking in at me.'); }
    if (!XS.seen.docks && p.z < -46) { XS.seen.docks = 1; say('The Cordon docks. Our cutters, nose-in to the axis like piglets on a sow.', 'I learned to fly here. I learned to stop here, which is the harder part.'); }
    if (!XS.seen.foundry && p.z < -98) { XS.seen.foundry = 1; say('The foundry. No floor for the melt to sit on, so they hold it in the air with fields and let it be round.', 'Every beam in the drum was a ball of light in here once.'); }
    if (!G.enc || G.enc.done) { const o = XS.goal && XS.goal(); if (o) objective(o); else xsObjective([['window', 'The hub window'], ['docks', 'The Cordon docks'], ['foundry', 'The foundry']], 'The Spine is yours · float back to Spoke Seven when you like'); }
  }
}
