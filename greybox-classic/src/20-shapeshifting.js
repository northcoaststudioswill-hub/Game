  /* ---------------------------------------------------------------- SHAPESHIFTING
     The hero can become any of these beasts and back (N / hold LB / Transform; U goes straight back to human).
     Each form is the hero's own copy of the creature, with that creature's movement: the spider walks up walls,
     the eagle and the ocelot fly, the rat and the snake are small and swim. */
  const quadPlant = (margin) => ({ plant: ['frontToe2TipL', 'frontToe2TipR', 'hindToe2TipL', 'hindToe2TipR', 'hockL', 'hockR', 'elbowL', 'elbowR', 'pelvis'], plantMargin: margin });
  const FORMS = {
    shiba: makeCritter('shiba', { id: 'heroShiba', hero: true, bone: 0xe7b47c, spawn: [0, -50, 0], pose: quadPose, walk: 2.5, run: 8.5, jumpV: 5.6,
      radius: 0.28, height: 0.55, step: 0.3, pivot: 0.4, swim: 2.4, floatDepth: 0.3, mass: 0.4, turn: 9, camH: 0.6, camDist: 3, tailWag: 0.4, ...quadPlant(0.015) }),
    spider: makeCritter('spider', { id: 'heroSpider', hero: true, bone: 0x6b5a4c, spawn: [0, -50, 0], pose: spiderPose, walk: 2.2, run: 5.5, jumpV: 7.5,
      radius: 0.6, height: 1.1, step: 0.45, pivot: 0.9, climbAny: true, wallSpeed: 2.0, swim: 1.5, floatDepth: 0.6, mass: 3, turn: 7, camH: 1.0, camDist: 6,
      plant: [1, 2, 3, 4].flatMap((i) => ['leg' + i + 'TipL', 'leg' + i + 'TipR']) }),
    rat: makeCritter('rat', { id: 'heroRat', hero: true, bone: 0x9a8f86, spawn: [0, -50, 0], pose: quadPose, walk: 2.0, run: 6.0, jumpV: 4.5,
      radius: 0.12, height: 0.2, step: 0.17, pivot: 0.14, swim: 1.5, floatDepth: 0.08, mass: 0.15, turn: 12, camH: 0.25, camDist: 2.2, stride: 1.8, tailWag: 0.1, ...quadPlant(0.006) }),
    snake: makeCritter('snake', { id: 'heroSnake', hero: true, bone: 0x8a9a5b, spawn: [0, -50, 0], pose: snakePose, walk: 1.8, run: 4.0, jumpV: 0,
      radius: 0.3, height: 0.35, step: 0.22, pivot: 0.09, swim: 2.2, floatDepth: 0.05, mass: 1, turn: 3, camH: 0.5, camDist: 5 }),
    eagle: makeCritter('eagle', { id: 'heroEagle', hero: true, bone: 0xd9c7a3, spawn: [0, -50, 0], pose: eaglePose, walk: 1.0, run: 2.2, jumpV: 5,
      radius: 0.35, height: 1.3, step: 0.3, pivot: 0.672, flier: true, flySpeed: 11, flyFast: 20, lift: 6, dive: 10, swim: 1.2, floatDepth: 0.25, mass: 1, turn: 6,
      camH: 1.0, camDist: 6.5, plant: ['toe2TalonL', 'toe2TalonR', 'halluxTalonL', 'halluxTalonR'], plantMargin: 0.01 }),
    ocelot: makeCritter('ocelot', { id: 'heroOcelot', hero: true, bone: 0xe9dcc0, spawn: [0, -50, 0], pose: quadPose, walk: 6, run: 14, jumpV: 10,
      radius: 1.1, height: 2.6, step: 0.6, pivot: 1.98, flier: true, flySpeed: 13, flyFast: 24, lift: 8, dive: 12, swim: 5, floatDepth: 1.75, mass: 8, turn: 5,
      camH: 3.0, camDist: 10, stepSound: 'thud', tailWag: 0.1, ...quadPlant(0.05) })
  };
  setupSpider(FORMS.spider);
  addFormMembrane(FORMS.ocelot);
  for (const cr of Object.values(FORMS)) { cr.off = true; cr.root.visible = false; }
  const FORM_ORDER = ['human', ...['shiba', 'spider', 'rat', 'snake', 'eagle', 'ocelot'].filter((f) => MOD.shapeshift && (!CFG.forms || CFG.forms.includes(f)))];
  const FORM_NAME = { human: 'yourself again', shiba: 'a Shiba', spider: 'a giant spider', rat: 'a rat', snake: 'a snake', eagle: 'an eagle', ocelot: 'a giant flying ocelot' };

  // Driving the hero while in a beast form.
  function updateHeroForm(dt) {
    const cr = P.formCr, mine = ctrl === 'human';
    const it = mine ? camIntent() : blankIntent();
    if (mine && input.roll && !(P.form === 'shiba' && TAIL.huge)) critterSpecial(cr);
    if (mine && cr.c.id === 'snake' && input.crouch) cr.act = cr.act && cr.act.name === 'coil' ? null : { name: 'coil', t: 0, dur: Infinity, lock: true };
    // Stand still for a while and a four-legged form sits.
    const still = cr.state === 'land' && cr.grounded && it.mag < 0.05 && Math.hypot(cr.vel.x, cr.vel.z) < 0.3;
    cr.idleT = still ? cr.idleT + dt : 0;
    if (cr.cfg.pose === quadPose && cr.idleT > 4 && !cr.act) cr.act = { name: 'sit', t: 0, dur: Infinity };
    if (cr.act) {
      cr.act.t += dt;
      if (cr.act.t >= cr.act.dur || (cr.act.dur === Infinity && (it.mag > 0.3 || it.jump))) cr.act = null;
      else if (cr.act.lock) { it.mag = 0; it.wx = it.wz = 0; it.jump = false; }
    }
    FORMCMD.cd = Math.max(0, FORMCMD.cd - dt);
    if (mine && input.call) formCommand(cr);
    formCmdBefore(cr, it, dt);
    if (mine && P.form === 'shiba' && MOD.shibaTail) tailInput(cr, it);
    stepCritter(cr, it, dt);
    formCmdAfter(cr, dt);
    if (P.form === 'shiba') updateTail(cr, dt);
    P.pos.copy(cr.pos); P.vel.copy(cr.vel); P.yaw = cr.yaw; P.visY = cr.visY;
    P.grounded = cr.grounded; P.swim = cr.state === 'swim';
  }
  function heroFocus() {
    const cr = P.formCr, big = P.form === 'shiba' ? TAIL.hugeK * 1.4 : 0;   // look over the big tail
    return { x: cr.pos.x, y: (cr.state === 'wall' ? cr.pos.y + 0.6 : cr.visY) + cr.cfg.camH + big, z: cr.pos.z };
  }

