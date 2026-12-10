
  /* ---------------------------------------------------------------- CREATURES AS CHARACTERS */
  const RIG_BY_ID = Object.fromEntries(RIGS.map((r) => [r.id, r]));
  const POSES = { quad: (cr, dt, t) => quadPose(cr, dt, t), spider: (cr, dt, t) => spiderPose(cr, dt, t), eagle: (cr, dt, t) => eaglePose(cr, dt, t), snake: (cr, dt, t) => snakePose(cr, dt, t), beetle: (cr, dt, t) => beetlePose(cr, dt, t) };
  const ball = new T.SphereGeometry(1, 12, 8), boneGeo = new T.CylinderGeometry(0.55, 1, 1, 6), UP = new T.Vector3(0, 1, 0);
  ball.userData.shared = boneGeo.userData.shared = true;
  // The skeleton: joints in the side colours, bones in the species' (or the design's) bone colour, block skull shapes.
  function buildRig(cfg, colors) {
    const rig = RIG_BY_ID[cfg.species], sp = SPECIES[cfg.species], k = cfg.size || 1;
    const col = Object.assign({}, gb.rig.COLORS, { bone: sp.bone }, cfg.colors || {}, colors || {});
    const root = new T.Group(); root.rotation.order = 'YXZ';
    const body = new T.Group(); root.add(body); scene.add(root);
    if (k !== 1) body.scale.setScalar(k);
    const boneMat = new T.MeshStandardMaterial({ color: col.bone, roughness: 0.6 });
    const jm = { '0': new T.MeshStandardMaterial({ color: col.spine, roughness: 0.45 }), '1': new T.MeshStandardMaterial({ color: col.left, roughness: 0.45 }), '-1': new T.MeshStandardMaterial({ color: col.right, roughness: 0.45 }) };
    const N = {}, joints = [], byName = {};
    for (const d of rig.defs) {
      byName[d.name] = d;
      const g = new T.Group(); g.name = d.name; g.position.fromArray(d.p);
      (d.parent ? N[d.parent] : body).add(g); N[d.name] = g;
      if (!d.end) { const m = new T.Mesh(ball, jm[d.side]); m.scale.setScalar(d.r); m.castShadow = true; g.add(m); joints.push(g); }
      if (d.parent) {
        const v = new T.Vector3().fromArray(d.p), len = v.length(), pr = byName[d.parent].r * 0.72;
        const b = new T.Mesh(boneGeo, boneMat); b.scale.set(pr, len, pr); b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(UP, v.normalize()); b.castShadow = true; N[d.parent].add(b);
      }
    }
    for (const m of addCreatureShapes(rig, N, boneMat)) m.castShadow = true;
    return { root, body, N, joints, rig, colors: col };
  }
  for (const id of Object.keys(SPECIES)) gb.character.rigMaker(id, (cfg, colors) => {
    const b = buildRig(cfg, colors), c = sized(SPECIES[cfg.species], cfg.size || 1);
    const spec = { body: { height: c.height, movement: 'normal', species: cfg.species, colors: b.colors }, defs: b.rig.defs, scale: 1, K: c.height / 1.68, W: 1, headK: 1 };
    return { spec, parts: { rig: b.root, nodes: b.N, jointList: b.joints, solePoints: [], colors: b.colors, creatureParts: b } };
  });
  // The creature's own state (it stands in for a person's in c.state, so everything that reads pos, vel, yaw,
  // grounded and visY works the same).
  function becomeCreature(c) {
    const cfgD = c.bodyCfg, b = c.creatureParts, old = c.state;
    const cfg = sized(SPECIES[cfgD.species], cfgD.size || 1);
    const cr = { creature: true, id: cfgD.species, c: b.rig, cfg, N: b.N, joints: b.joints, root: b.root, body: b.body, label: b.rig.name, char: c,
      pos: old ? old.pos.clone() : new T.Vector3(), vel: new T.Vector3(), yaw: old ? old.yaw : 0, state: 'land', grounded: true, visY: old ? old.pos.y : 0,
      pitch: 0, roll: 0, turn: 0, wall: null, act: null, lastMoved: 0, stuckT: 0, climbSpeed: 0, home: c.home,
      A: { gait: 0, air: 0, phase: 0, lowH: 0, w: 0, fly: 0, flap: 0, flapAmp: 0, move: 0, coil: 0, raise: 0, beat: 0, run: 0, swim: 0, wag: 0, ePitch: 0 },
      carry: null, crouch: false, swimming: false };
    Object.defineProperty(cr, 'swim', { get: () => cr.state === 'swim' });
    cr.plant = (cfg.plant || []).map((n) => [b.N[n], cfg.plantMargin || 0.02]).filter((q) => q[0]);
    if (cfgD.species === 'spider') setupSpider(cr);
    if (cfgD.species === 'beetle') setupBeetle(cr);
    if (b.rig.membrane) { addFormMembrane(cr); cr.membrane.visible = true; }
    c.state = cr; c.creature = cr; c.selfMoving = false;
    c.K = cfg.height / 1.68; c.weight = cfg.mass;
  }
  gb.on('character', (c) => { if (c.bodyCfg && c.bodyCfg.species) becomeCreature(c); });
  gb.on('rebuild', (c) => { if (c.bodyCfg && c.bodyCfg.species) { if (c.creature && c.creature.membrane) gb.render.dispose(c.creature.membrane); becomeCreature(c); } });
  gb.on('characterGone', (c) => { if (c.creature && c.creature.membrane) gb.render.dispose(c.creature.membrane); });

  // A four-legged creature's emotes (v22's ocelot list; the small ones bark instead of roaring). Sit and lie hold until it moves.
  const CRITTER_EMOTES = (cr) => [cr.cfg.mass >= 4 ? 'roar' : 'bark', 'rear', 'sit', 'lie', 'stretch', 'shake', 'mine'];
  const EMOTE_DUR = { roar: 1.8, bark: 0.6, rear: 2.2, stretch: 2.4, shake: 1.4 };
  // Each frame: the brain's intent moves it, its special (roll / Q / RB) does its thing, and it is posed.
  gb.phase('move', (dt) => {
    for (const ch of gb.character.ALL) {
      const cr = ch.creature;
      if (!cr || ch.off) continue;
      const I = ch.intent, w = gb.character.wish(ch);
      const it = { wx: w.wx, wz: w.wz, mag: w.mag, run: !!I.sprint, jump: !!I.jump, up: !!I.up, down: !!I.down };
      if (I.vy !== undefined) it.vy = I.vy;
      if (I.roll) critterSpecial(cr);
      cr.dashCool = Math.max(0, (cr.dashCool || 0) - dt);
      if (cr.spin > 0) { cr.spin += dt / 0.7; if (cr.spin >= 1) cr.spin = 0; }   // a barrel roll
      // Emotes for a creature someone plays (or rides): the number keys pick one, the emote button steps through them.
      if (cr.cfg.pose === 'quad' && (typeof I.emote === 'number' || I.emoteNext)) {
        const list = CRITTER_EMOTES(cr), cur = cr.act ? list.indexOf(cr.act.name) : -1;
        let n = typeof I.emote === 'number' ? list[I.emote] : list[(cur + 1) % list.length];
        if (n === 'mine' && !cr.poseData && !(gb.character.SAVED && gb.character.SAVED[cr.id])) { if (ch.player === 0 || ch.mount) gb.ui.toast('Save a ' + cr.id + ' pose in pose mode first (P)'); n = null; }
        if (n && (n === 'roar' || n === 'bark' || (cr.state === 'land' && cr.grounded))) {
          cr.act = { name: n, t: 0, dur: EMOTE_DUR[n] || Infinity };
          if (n === 'roar' || n === 'bark') sfx(n, 1, cr.pos);
          gb.emit('creatureEmote', ch, n);
        }
      }
      if (cr.id === 'snake' && I.crouch) cr.act = cr.act && cr.act.name === 'coil' ? null : { name: 'coil', t: 0, dur: Infinity, lock: true };
      if (I.reset || cr.pos.y < -20) { const h = ch.home || { x: 0, y: 0, z: 0 }; cr.pos.set(h.x, h.y, h.z); cr.vel.set(0, 0, 0); cr.state = 'land'; cr.wall = null; }
      if (cr.act) {
        cr.act.t += dt;
        if (cr.act.t >= cr.act.dur || (cr.act.dur === Infinity && it.mag > 0.3 && (ch.player >= 0 || (ch.mount && ch.mount.rider)))) cr.act = null;
        else if (cr.act.lock) { it.mag = 0; it.wx = it.wz = 0; it.jump = false; }
      }
      stepCritter(cr, it, dt);
    }
  });
  gb.phase('pose', (dt, t) => { for (const ch of gb.character.ALL) if (ch.creature && !ch.off) POSES[ch.creature.cfg.pose](ch.creature, dt, t); });
  // The camera keeps a creature player at its own height and distance.
  gb.camera.focus('creatureHero', () => {
    const h = gb.character.ALL.find((c) => c.player === 0);
    if (!h || !h.creature) return null;
    const cr = h.creature, flying = cr.state === 'fly';
    return { x: cr.pos.x, y: cr.visY + cr.cfg.camH, z: cr.pos.z, dist: Math.max(gb.camera.cam.dist, cr.cfg.camDist), behind: flying && Math.hypot(cr.vel.x, cr.vel.z) > 4 ? cr.yaw : undefined, pitch: flying ? 0.22 - cr.pitch * 0.5 : undefined };
  }, 5);

  return { SPECIES, RIGS, RIG_BY_ID, sized, buildRig, addCreatureShapes,
    kit: { species: () => Object.keys(SPECIES) } };
});
