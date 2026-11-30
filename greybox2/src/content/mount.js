/* MOUNT: ride a creature (from greybox v22: the giant flying ocelot). Walk up to it and press interact (E, X, USE).
   It then takes the rider's controls: walk, gallop, jump, jump again in the air to fly, hold jump to climb, hold
   crouch to dive; in water it swims. Interact again to get off. Any player can ride; a game places mounts:

     { "type": "mount", "species": "ocelot", "at": [x, y, z], "yaw": 0, "name": "Ocelot", "size": 1, "brain": "idle" }

   Any species can be a mount (a shiba at size 4 makes a pony). The rider sits on its back and moves with it. */
GB.module('mount', { needs: ['character', 'creatures', 'motion', 'interact', 'camera', 'sound', 'rig', 'hero'], uses: ['cast'] }, (gb) => {
  const M = gb.motion, { SIDES } = gb.rig;
  const MOUNTS = [];
  const tmpV = new T.Vector3(), tmpQ = new T.Quaternion(), tmpS = new T.Vector3();
  const idleBrain = (c) => { const I = c.intent; I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false; I.vy = undefined; };

  function makeMount(s) {
    const species = s.species || 'ocelot';
    const brain = s.brain && gb.cast ? gb.cast.brain(s.brain, s) : idleBrain;
    const c = gb.character.make({ name: s.name || 'mount', body: { species, size: s.size || 1 }, at: s.at || [8, 0, 22], yaw: s.yaw || 0, brain });
    c.mount = { rider: null, brain, label: s.name || (species[0].toUpperCase() + species.slice(1)) };
    MOUNTS.push(c);
    return c;
  }
  // Where the rider sits: on the creature's back (its second spine joint), turned and tilted with it.
  function saddle(m) {
    const cr = m.creature, n = cr.N.spine2 || cr.N.spine1 || cr.body;
    cr.root.updateMatrixWorld(true);
    n.matrixWorld.decompose(tmpV, tmpQ, tmpS);
    const up = new T.Vector3(0, 1, 0).applyQuaternion(tmpQ);
    return { pos: tmpV.clone().addScaledVector(up, 0.12 * (cr.cfg.height / 2.6)), q: tmpQ.clone() };
  }
  const nearMount = (c) => {
    if (c.creature || c.attached || c.riding || !c.state.grounded || gb.time.t - (c.offMountT || -9) < 0.6) return null;   // not the same press that got her off
    let best = null, bd = Infinity;
    for (const m of MOUNTS) {
      if (m.off || m.mount.rider || !m.creature) continue;
      const cr = m.creature, cx = cr.pos.x - Math.sin(cr.yaw) * cr.cfg.radius * 0.5, cz = cr.pos.z - Math.cos(cr.yaw) * cr.cfg.radius * 0.5;
      const d = Math.hypot(c.state.pos.x - cx, c.state.pos.z - cz);
      if (d < cr.cfg.radius + 2.1 && Math.abs(c.state.pos.y - cr.pos.y) < 3 && d < bd) { bd = d; best = m; }
    }
    return best;
  };

  // Riding is an attachment: it holds the rider on the saddle and poses her until she gets off.
  const RIDE = {
    name: 'ride',
    update(c, dt) {
      const m = c.riding, P = c.state;
      if (!m || m.off) { getOff(c); return true; }
      c.rideT += dt;
      const s = saddle(m);
      P.pos.copy(s.pos); P.visY = P.pos.y; P.vel.copy(m.creature.vel); P.yaw = m.creature.yaw; P.grounded = true; P.swim = false; P.airJumps = 1;
      if (c.rideT > 0.4 && c.intent.pressed && c.intent.pressed('interact')) getOff(c);
      return true;
    },
    pose(c, dt, t) {
      const m = c.riding;
      if (!m) return false;
      const cr = m.creature, A = cr.A, N = c.nodes, s = saddle(m);
      for (const j of c.jointList) j.rotation.set(0, 0, 0);
      const run = (A.run || 0) * (A.gait || 0), bounce = Math.sin((A.phase || 0) * 2), fly = A.fly || 0, swim = A.swim || 0;
      const lean = 0.12 + 0.3 * run + 0.35 * fly + 0.15 * swim - 0.8 * (A.ePitch || 0);   // stays upright when it rears or sits
      N.pelvis.rotation.set(lean, 0, -cr.roll * 0.3);
      for (let i = 1; i <= 4; i++) if (N['spine' + i]) N['spine' + i].rotation.x = 0.03 + 0.03 * bounce * run;
      N.neck.rotation.x = -lean * 0.6;
      N.head.rotation.x = -lean * 0.5 - 0.1 + cr.pitch * 0.3;
      for (const [S, sd] of SIDES) {
        N['hip' + S].rotation.set(-1.25, 0, sd * 0.55);
        N['knee' + S].rotation.x = 1.5 + 0.12 * bounce * run;
        N['ankle' + S].rotation.x = -0.35;
        N['shoulder' + S].rotation.set(-0.85 - 0.25 * fly, 0, sd * 0.3);
        N['elbow' + S].rotation.x = -1.0;
        N['wrist' + S].rotation.set(0.2, 0, -sd * 0.2);
        M.curlFingers(c, S, sd, 1.1);   // holding on
      }
      if (cr.act && cr.act.name === 'roar') { N.shoulderR.rotation.set(-0.3, 0, -2.7); N.elbowR.rotation.x = -0.4; }   // punching the air
      c.rig.position.copy(s.pos); c.rig.position.y += 0.04 * bounce * run;
      c.rig.quaternion.copy(s.q);
      N.pelvis.position.set(0, 0, 0);
      return true;
    }
  };
  function getOn(c, m) {
    const P = c.state;
    c.riding = m; c.rideT = 0; m.mount.rider = c;
    P.crouch = P.wantCrouch = P.swim = false; P.act = null; P.carry = null;
    M.hold(c, RIDE);
    m.brain = gb.character.playerBrain(c.player >= 0 ? c.player : 0);   // it goes where the rider steers
    gb.sound.sfx('grab', 1, P.pos);
    gb.emit('mounted', c, m);
  }
  function getOff(c) {
    const m = c.riding, P = c.state;
    M.release(c); c.riding = null; c.offMountT = gb.time.t;
    c.rig.quaternion.identity();
    if (m) {
      m.mount.rider = null; m.brain = m.mount.brain;
      const cr = m.creature, sx = Math.cos(cr.yaw), sz = -Math.sin(cr.yaw), off = cr.cfg.radius + 0.6;   // down its left side
      M.teleport(c, cr.pos.x + sx * off, Math.max(cr.pos.y, 0), cr.pos.z + sz * off);
      P.yaw = cr.yaw;
      if (cr.state === 'fly') P.vel.copy(cr.vel);
      gb.emit('dismounted', c, m);
    }
  }
  gb.interact.add({ name: 'ride', radius: 99, facing: false, priority: 2,
    pos: (c) => nearMount(c) ? c.state.pos : null,
    prompt: (c) => { const m = nearMount(c); return 'Ride the ' + (m ? m.mount.label : 'mount'); },
    use: (c) => { const m = nearMount(c); if (m) getOn(c, m); } });

  // The camera follows the mount, further back, while player one rides.
  gb.camera.focus('riding', () => {
    const h = gb.character.ALL.find((c) => c.player === 0 && c.riding);
    if (!h) return null;
    const cr = h.riding.creature, flying = cr.state === 'fly';
    return { x: cr.pos.x, y: cr.visY + cr.cfg.camH, z: cr.pos.z, dist: Math.max(gb.camera.cam.dist, cr.cfg.camDist), behind: flying && Math.hypot(cr.vel.x, cr.vel.z) > 4 ? cr.yaw : undefined, pitch: flying ? 0.22 - cr.pitch * 0.5 : undefined };
  }, 7);
  gb.on('characterGone', (c) => { if (c.riding) getOff(c); if (c.mount && c.mount.rider) getOff(c.mount.rider); const i = MOUNTS.indexOf(c); if (i >= 0) MOUNTS.splice(i, 1); });

  gb.thing('mount', { label: 'Mount', place: (s) => makeMount(s), remove: (c) => gb.character.remove(c) });
  return { MOUNTS, getOn, getOff,
    kit: {
      mounts: () => MOUNTS.slice(),
      ride: (c, m) => { c = c || gb.hero.hero; m = m || nearMount(c) || MOUNTS[0]; if (m && !c.riding) getOn(c, m); return !!c.riding; },
      dismount: (c) => { c = c || gb.hero.hero; if (c.riding) getOff(c); },
      riding: (c) => { const r = (c || gb.hero.hero).riding; return r ? r.mount.label : null; }
    } };
});
