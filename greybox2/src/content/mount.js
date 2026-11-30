/* MOUNT: ride a creature (from greybox v22: the giant flying ocelot). Walk up to it and press interact (E, X, USE).
   It then takes the rider's controls: walk, gallop, jump, jump again in the air to fly, hold jump to climb, hold
   crouch to dive; in water it swims. Interact again to get off. Any player can ride; a game places mounts:

     { "type": "mount", "species": "ocelot", "at": [x, y, z], "yaw": 0, "name": "Ocelot", "size": 1, "brain": "idle" }

   Any species can be a mount (a shiba at size 4 makes a pony). The rider sits on its back and moves with it. */
GB.module('mount', { needs: ['character', 'creatures', 'motion', 'interact', 'camera', 'sound', 'rig', 'hero', 'ui', 'input'], uses: ['cast'] }, (gb) => {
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
    const dog = dogFor(c);
    if (dog) { m.mount.dog = dog; dog.dog.aboard = m; if (c.player === 0) gb.ui.toast('The ' + dog.dog.label + ' hops on behind you'); }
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
      const dog = m.mount.dog;
      if (dog) { m.mount.dog = null; dog.dog.aboard = null; dog.creature.act = null; gb.motion.teleport(dog, cr.pos.x - sx * off, Math.max(cr.pos.y, 0), cr.pos.z - sz * off); }   // the dog hops off the other side
      gb.emit('dismounted', c, m);
    }
  }
  // ---- calling it: it comes to you (flying if it is far and can), lands beside you and waits
  function call(c, m) {
    m = m || MOUNTS.filter((q) => !q.off && !q.mount.rider && q.creature).sort((a, b) => a.creature.pos.distanceTo(c.state.pos) - b.creature.pos.distanceTo(c.state.pos))[0];
    if (!m || c.riding) return false;
    const P = c.state;
    if (!c.creature && P.grounded && !P.act && !P.carry && !P.swim) P.act = { type: 'emote', name: 'command', t: 0 };   // the calling gesture
    gb.sound.sfx('whistle', 1, P.pos);
    if (c.player === 0) gb.ui.toast('Calling the ' + m.mount.label.toLowerCase());
    m.mount.caller = c; m.creature.act = null;
    m.brain = (q, dt) => {
      const I = q.intent, cr = q.creature, who = q.mount.caller, tp = who && who.state.pos;
      I.world = true; I.wx = I.wz = 0; I.jump = false; I.sprint = false; I.vy = undefined;
      if (!tp || q.mount.rider) { q.brain = q.mount.brain; q.mount.caller = null; return; }
      const dx = tp.x - cr.pos.x, dz = tp.z - cr.pos.z, d = Math.hypot(dx, dz), near = cr.cfg.radius + 2;
      if (d < near && cr.state !== 'fly') { q.brain = q.mount.brain; q.mount.caller = null; cr.yaw = Math.atan2(dx, dz); cr.act = { name: 'sit', t: 0, dur: 3 }; return; }
      const ease = cr.state === 'fly' ? clamp(d / 15, 0.2, 1) : 1;   // slow down as it gets close, so it can turn in and land
      I.wx = dx / d * ease; I.wz = dz / d * ease; I.sprint = d > 6;
      if (cr.cfg.flier) {
        if (d > 25 && cr.state === 'land') I.jump = cr.grounded || Math.random() < 0.5;   // far: take off (jump, then again in the air)
        if (cr.state === 'fly') I.vy = d < 10 ? -5 : clamp((tp.y + 6 - cr.pos.y) * 1.2, -7, 7);   // cruise above, then come down beside you
      }
    };
    return true;
  }
  gb.input.action('callMount', { touch: { label: 'Call mount', menu: true }, players: 'one', hint: '', when: () => MOUNTS.length > 0 });
  gb.phase('input', () => { if (gb.input.one.pressed('callMount')) { const c = gb.character.ALL.find((q) => q.player === 0); if (c) call(c); } });
  // ---- the dog hops on behind when you ride off (if it is close and on dry land), and off again with you
  function dogFor(c) { return gb.kit.dogs ? gb.kit.dogs().find((d) => d.dog.owner === c.player && !d.off && d.creature && d.creature.state === 'land' && d.creature.pos.distanceTo(c.state.pos) < 8) : null; }
  gb.phase('physics', () => {
    for (const m of MOUNTS) {
      const d = m.mount.dog; if (!d) continue;
      if (d.off || !m.creature || !m.mount.rider) { m.mount.dog = null; continue; }
      const cr = m.creature, n = cr.N.spine4 || cr.N.spine3 || cr.body, dc = d.creature, v = new T.Vector3();
      cr.root.updateMatrixWorld(true); n.getWorldPosition(v);
      dc.pos.set(v.x, v.y + 0.05, v.z); dc.vel.copy(cr.vel); dc.yaw = cr.yaw; dc.visY = dc.pos.y; dc.grounded = true; dc.state = 'land';
      if (!dc.act || dc.act.name !== 'sit') dc.act = { name: 'sit', t: 0, dur: Infinity, lock: true };
    }
  });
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
      callMount: (c, m) => call(c || gb.hero.hero, m),
      riding: (c) => { const r = (c || gb.hero.hero).riding; return r ? r.mount.label : null; }
    } };
});
