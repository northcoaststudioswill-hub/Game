
  /* ---------------------------------------------------------------- EACH CHARACTER, EACH FRAME */
  // A new character gets a body state, an animation state, a ragdoll and reactions.
  gb.on('character', (c, opts) => {
    c.state = newPlayer(); c.anim = newAnim(); c.rd = newRagdoll(c.spec); c.react = newReact();
    c.home = opts && opts.at ? { x: opts.at[0], y: opts.at[1] || 0, z: opts.at[2], yaw: opts.yaw || 0 } : null;
    c.selfMoving = opts && opts.selfMoving !== undefined ? opts.selfMoving : true;   // false: someone else moves it (posed only)
    as(c, () => spawn());
  });
  gb.on('rebuild', (c) => { c.rd = newRagdoll(c.spec); c.anim.pelvisH = 1.005; });   // a new body: its own bones to flop
  gb.on('characterGone', (c) => { if (c.rd) c.rd.on = false; });
  gb.phase('move', (dt) => {
    for (const c of gb.character.ALL) if (!c.off && c.selfMoving && c.state) as(c, () => { updatePlayer(dt); updateReactions(dt); });
  });
  gb.phase('pose', (dt, t) => {
    for (const c of gb.character.ALL) {
      if (c.off || !c.state || c.posedBy) continue;   // posedBy: a kit draws it some other way (a beast form)
      as(c, () => {
        pose(dt, t); poseFlinch(); shoulderRhythm(); plantOnGround(dt);
        for (const f of AFTER) f(c, dt, t);
      });
    }
  });

  const handsOff = (c) => as(c, () => handsBusy());
  return {
    S, tuneFor, as, POLES, BARS, ZIPS,
    attach: (a) => { ATTACH.push(a); return a; },
    // Put a character into an attachment directly (sitting down, gripping a crate, catching a rope); release lets go.
    hold: (c, a) => { c.attached = a; c.state.act = null; c.state.vel.set(0, 0, 0); handsOff(c); }, release: (c) => { c.attached = null; }, hook, poseAct: (type, fn) => { POSE_ACTS[type] = fn; }, lookAt: (fn) => LOOKS.push(fn), afterPose: (fn) => AFTER.push(fn),
    // Things kits do to a character (each binds it first).
    spawn: (c) => as(c, () => spawn()),
    knock: (c, dx, dz, heavy) => as(c, () => knock(dx, dz, heavy)),
    stumble: (c, kind, dx, dz, push) => as(c, () => stumble(kind, dx, dz, push)),
    ragdoll: (c, vx, vy, vz, spin) => as(c, () => startRagdoll(vx, vy, vz, spin === undefined ? 2 : spin)),
    hitRagdoll: (c, vx, vy, vz, spin) => as(c, () => hitRagdoll(vx, vy, vz, spin)),
    endRagdoll: (c) => as(c, () => { if (c.rd.on) endRagdoll(true); }),
    teleport: (c, x, y, z) => as(c, () => { if (RD.on) { RD.on = false; RD.from = null; P.act = null; } C.attached = null; P.climb = P.hang = P.mantle = P.zip = P.pole = P.bar = P.wallrun = P.vault = null; P.pos.set(x, y, z); P.vel.set(0, 0, 0); P.visY = y; }),
    groundBelow: (b, R, step) => groundBelow(b, R, step), collideWalls: (b, R, h, step) => collideWalls(b, R, h, step),
    reachHand: (c, S, target, w) => as(c, () => reachHand(S, target, w)), curlFingers: (c, S, s, curl) => as(c, () => curlFingers(S, s, curl)),
    tryGrab: (c, dx, dz) => as(c, () => tryGrab(dx, dz)), bodyH: (c) => as(c, () => bodyH()), headroom: (ledge, x, z) => headroom(ledge, x, z), canStand: (c) => as(c, () => canStand()),
    EMOTES, SWIM_FLOAT, MOVES
  };
});
