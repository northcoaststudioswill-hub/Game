
  /* ---------------------------------------------------------------- EACH CHARACTER, EACH FRAME */
  // A new character gets a body state, an animation state, a ragdoll and reactions.
  gb.on('character', (c, opts) => {
    c.state = newPlayer(); c.anim = newAnim(); c.rd = newRagdoll(c.spec); c.react = newReact();
    c.home = opts && opts.at ? { x: opts.at[0], y: opts.at[1] || 0, z: opts.at[2], yaw: opts.yaw || 0 } : null;
    c.selfMoving = opts && opts.selfMoving !== undefined ? opts.selfMoving : true;   // false: someone else moves it (posed only)
    as(c, () => spawn());
  });
  gb.on('rebuild', (c) => {   // a new body: its own bones to flop; back from a creature to a person: a person's state again
    c.rd = newRagdoll(c.spec); c.anim.pelvisH = 1.005;
    if (!(c.bodyCfg && c.bodyCfg.species) && c.state && c.state.creature) {
      const p = c.state.pos.clone(), y = c.state.yaw;
      c.state = newPlayer(); c.state.pos.copy(p); c.state.yaw = y; c.state.visY = p.y; c.anim = newAnim(); c.selfMoving = true; c.creature = null;
    }
  });
  gb.on('characterGone', (c) => { if (c.rd) c.rd.on = false; });
  gb.phase('move', (dt) => {
    for (const c of gb.character.ALL) if (!c.off && c.selfMoving && c.state) as(c, () => { updatePlayer(dt); updateReactions(dt); });
  });
  gb.phase('pose', (dt, t) => {
    for (const c of gb.character.ALL) {
      if (c.off || !c.state || c.posedBy || c.creature) continue;   // posedBy: a kit draws it some other way (a beast form)
      as(c, () => {
        pose(dt, t); poseFlinch(); shoulderRhythm(); plantOnGround(dt);
        if (c.state.slip && !c.creature && c.nodes.shoulderL) {   // slipping down a steep hillside: arms out, wheeling
          const N = c.nodes;
          for (const [S, s] of SIDES) { N['shoulder' + S].rotation.set(-0.4 + 0.9 * Math.sin(t * 11 + s), 0, s * 1.2); N['elbow' + S].rotation.x = -0.3; }
          N.spine2.rotation.x -= 0.25;
        }
        for (const f of AFTER) f(c, dt, t);
      });
    }
  });

  const handsOff = (c) => as(c, () => handsBusy());
  // A creature knocked or hit: no human skeleton to fling, so it is shoved and tumbles (gb.creatures moves it).
  const shove = (c, vx, vy, vz) => { const P = c.state; P.vel.set(vx, Math.max(vy, P.vel.y), vz); if (vy > 0.5) { P.grounded = false; if (P.state === 'wall') { P.state = 'land'; P.wall = null; } } };
  return {
    S, tuneFor, as, POLES, BARS, ZIPS,
    attach: (a) => { ATTACH.push(a); return a; },
    // Put a character into an attachment directly (sitting down, gripping a crate, catching a rope); release lets go.
    hold: (c, a) => { c.attached = a; c.state.act = null; c.state.vel.set(0, 0, 0); handsOff(c); }, release: (c) => { c.attached = null; }, hook, poseAct: (type, fn) => { POSE_ACTS[type] = fn; }, lookAt: (fn) => LOOKS.push(fn), afterPose: (fn) => AFTER.push(fn),
    // Things kits do to a character (each binds it first).
    spawn: (c) => c.creature ? shove(c, 0, 0, 0) : as(c, () => spawn()),
    // Each says 'struck' first: something else hit this character (a wall it ran into does not count).
    knock: (c, dx, dz, heavy) => (gb.emit('struck', c, heavy ? 2 : 1), heavy && gb.emit('knocked', c), c.creature) ? shove(c, dx * (heavy ? 5 : 2.5), heavy ? 3 : 1.5, dz * (heavy ? 5 : 2.5)) : as(c, () => knock(dx, dz, heavy)),
    stumble: (c, kind, dx, dz, push) => (gb.emit('struck', c, 1), c.creature) ? shove(c, dx * (push || 1), 0.5, dz * (push || 1)) : as(c, () => stumble(kind, dx, dz, push)),
    ragdoll: (c, vx, vy, vz, spin) => (gb.emit('struck', c, 2), c.creature) ? shove(c, vx, vy, vz) : as(c, () => startRagdoll(vx, vy, vz, spin === undefined ? 2 : spin)),
    hitRagdoll: (c, vx, vy, vz, spin) => (gb.emit('struck', c, 2), gb.emit('knocked', c), c.creature) ? shove(c, vx, vy, vz) : as(c, () => hitRagdoll(vx, vy, vz, spin)),
    endRagdoll: (c) => as(c, () => { if (c.rd.on) endRagdoll(true); }),
    teleport: (c, x, y, z) => c.creature ? (c.state.pos.set(x, y, z), c.state.vel.set(0, 0, 0), c.state.visY = y, c.state.state = 'land', c.state.wall = null) : as(c, () => { if (RD.on) { RD.on = false; RD.from = null; P.act = null; } C.attached = null; P.climb = P.hang = P.mantle = P.zip = P.pole = P.bar = P.wallrun = P.vault = null; P.pos.set(x, y, z); P.vel.set(0, 0, 0); P.visY = y; }),
    groundBelow: (b, R, step) => groundBelow(b, R, step), collideWalls: (b, R, h, step) => collideWalls(b, R, h, step),
    reachHand: (c, S, target, w) => as(c, () => reachHand(S, target, w)), curlFingers: (c, S, s, curl) => as(c, () => curlFingers(S, s, curl)),
    tryGrab: (c, dx, dz) => as(c, () => tryGrab(dx, dz)), bodyH: (c) => as(c, () => bodyH()), headroom: (ledge, x, z) => headroom(ledge, x, z), canStand: (c) => as(c, () => canStand()),
    EMOTES, SWIM_FLOAT, MOVES
  };
});
