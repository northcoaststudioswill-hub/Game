  /* ---------------------------------------------------------------- LOOP */
  const statsEl = $('stats');
  let last = performance.now(), statTimer = 0;
  const HOOKS = [];
  // Test mode (greybox.test): hold the real-time loop, then step frames at a fixed rate, drawing only when asked.
  const TEST = { hold: false, stepping: false, dt: 1 / 60, render: false };
  // One bad frame must never stop the game: the error is reported (as a page error) and the loop carries on.
  let frameErrors = 0;
  function frame(now) {
    try { frameBody(now); }
    catch (err) {
      if (frameErrors++ < 5) setTimeout(() => { throw err; });
      if (TEST.stepping) throw err;
    }
  }
  function frameBody(now) {
    if (TEST.hold && !TEST.stepping) return;
    if (BOOTED.frame && !TEST.stepping) { last = now; return; }   // an imported world is booted on top: this game waits
    const dt = TEST.stepping ? TEST.dt : clamp((now - last) / 1000, 0, 0.05);   // the first frame's timestamp can be earlier than `last`
    last = now;
    readInput();
    if (input.joints) {
      showLabels = !showLabels;
      labelBox.hidden = !showLabels;
      $('bJoints').classList.toggle('on', showLabels);
    }
    if (input.help) { $('help').hidden = !$('help').hidden; $('bHelp').classList.toggle('on', !$('help').hidden); }
    if (input.pose) togglePose();
    if (input.mute) toggleSound();
    if (input.trail) toggleTrail();
    if (input.playAs && !PM.on) switchChar();
    if (ctrl === 'human' && !PM.on && !MORPH.on && !riding) {   // shapeshifting
      if ((input.morph || (input.unmorph && P.form !== 'human')) && isJammed()) jammedNote();
      else if (input.morph) {   // the next form she has unlocked
        const list = FORM_ORDER.filter((f) => f === 'human' || can('form', f));
        if (list.length < 2) toast('No forms unlocked');
        else { transformTo(list[(list.indexOf(P.form) + 1) % list.length], now / 1000); powerUsed(); }
      }
      else if (input.unmorph && P.form !== 'human') { transformTo('human', now / 1000); powerUsed(); }
    } else if (ctrl === 'human' && riding && input.morph) toast('Get off the ocelot to transform');
    if (PM.on) poseTick(dt);   // everything holds still while you pose
    else {
      if (input.reset) {
        if (riding) getOff();
        if (MORPH.on) { for (const o of [MORPH.mesh, MORPH.srcLines, MORPH.tgtLines]) scene.remove(o); MORPH.on = false; }
        if (P.form !== 'human') { hideForm(P.form); FORMS[P.form].off = true; P.form = heroForm = 'human'; P.formCr = null; uiKey = ''; renderHints(); }
        rig.visible = true;
        if (P.carry) dropProp(false);
        if (MOD.stretch) { STRETCH.swing = STRETCH.yank = STRETCH.sling = null; for (const S of ['L', 'R']) STRETCH.arms[S].state = 'idle'; }
        if (MOD.items) { ITEMS.act = null; ITEMS.grapple = null; for (const it of ITEMS.world) if (it.home) { it.pos.copy(it.home); it.rot.set(0, it.homeYaw, 0); settleItem(it); } }
        tailReset(); shiftReset();
        if (MOD.mount) resetMount();
        if (MOD.dog) dogTeleport({ x: 0, z: 0, y: 0, yaw: 0 });
        ball.state = 'hand'; DOG.act = null; DOG.mode = 'follow';
        for (const p of PROPS) resetProp(p);
        if (ctrl !== 'human') { ctrl = 'dog'; switchChar(); }   // back to the skeleton
      }
      if (ctrl === 'human' && P.form === 'human' && !MORPH.on) {
        combatInput();   // lock-on, dodge, lunge, breakfall
        itemInput();   // use, aim, throw, next item (before the kick and the ball claim those keys)
        if (MOD.stretch) stretchInput();   // empty hands: swing, yank, slingshot
        if (input.call) druidCommand();
        if (!riding) shiftInput();
        if (input.throwBall) throwBall();
        if (input.dogTrick) dogTrick();
        if (input.ride) {
          if (riding) getOff();
          else if (P.carry) dropProp(false);
          else {   // whichever is closest: the dog, the ocelot, or something to pick up
            const opts = [];
            if (nearDog()) opts.push([Math.hypot(P.pos.x - DOG.pos.x, P.pos.z - DOG.pos.z), petDog]);
            if (nearMount()) opts.push([Math.hypot(P.pos.x - M.pos.x, P.pos.z - M.pos.z) - 1.5, () => { if (P.carry) dropProp(false); mountUp(); }]);
            const pr = nearestProp(1.4);
            if (pr) opts.push([pr.d, () => pickUp(pr.p)]);
            const sw = nearestSwitch(1.6);
            if (sw) opts.push([sw.d - 0.1, () => flipSwitch(sw.s)]);
            const ni = MOD.items && nearestItem(1.4);
            if (ni) opts.push([ni.d - 0.05, () => pickUpItem(ni.it)]);
            opts.sort((a, b) => a[0] - b[0]);
            if (opts.length) opts[0][1]();
            else if (MOD.items && device === 'pad' && ITEMS.hand) useItem();   // X with nothing to pick up: use what she holds
            else if (MOD.stretch && device === 'pad') stretchAction();
          }
        }
      }
      updateMovers(dt);
      updateLevelKit(dt);
      updateProps(dt);
      if (!riding) {
        if (MORPH.on) updateMorph(dt);   // the hero keeps moving while changing shape
        else if (P.form !== 'human') updateHeroForm(dt);
        else if (ctrl === 'human') { updateVine(dt); updatePlayer(dt); }
        else {   // you are someone else: the skeleton stands where you left it
          const saved = Object.assign({}, input);
          for (const k of Object.keys(input)) {
            if (typeof input[k] === 'boolean') input[k] = false;
            else if (typeof input[k] === 'number' && k !== 'dYaw' && k !== 'dPitch' && k !== 'zoom') input[k] = 0;
          }
          input.emote = false;
          updatePlayer(dt);
          Object.assign(input, saved);
        }
      }
      if (MOD.stretch) updateStretch(dt);
      updateP2(dt);   // player two (TWO PLAYERS)
      updateCombat(dt);
      if (MOD.mount) updateMount(dt);
      if (riding) { P.pos.copy(M.pos); P.vel.copy(M.vel); P.visY = M.visY; P.yaw = M.yaw; }
      if (MOD.dog) updateDog(dt);
      updateCritters(dt);
      collideBodies(dt);
      if (MOD.physicsToys) { updateSeesaw(dt); updateWreck(dt); }
      updateCityLife(dt);
      updateCrewWorld(dt);
      updatePowers(dt);
      updateDrones(dt);
      updateJam(dt);
      updateDebris(dt);
      updateItems(dt);
      updateBall(dt);
      // Trampolines.
      if (!riding && P.form === 'human' && P.grounded && bounceOn(P)) P.coyote = 0;
      if (M.state === 'land' && M.grounded) bounceOn(M);
      if (!DOG.aboard && DOG.grounded) bounceOn(DOG);
      for (const cr of CRITTERS) if (!cr.off && cr.state === 'land' && cr.grounded) bounceOn(cr);
      for (const p of PROPS) if (!p.carried && p.grounded) bounceOn(p);
      updateTopplers(dt);
      updateShift(dt);
      updateReactions(dt);
      if (P.form === 'human' && !MORPH.on) { pose(dt, now / 1000); poseFlinch(); shoulderRhythm(); poseShift(dt); if (MOD.items) poseItem(dt, now / 1000); if (MOD.stretch) poseStretch(dt); poseCombat(); }
      poseP2(dt, now / 1000);
      if (MOD.mount) poseMount(dt, now / 1000);
      if (MOD.dog) poseDog(dt, now / 1000);
      poseCritters(dt, now / 1000);
      renderTail(dt);
      updateTrail(dt);
      placeBall();
      ballMesh.visible = MOD.dog && !(ball.state === 'hand' && (P.form !== 'human' || MORPH.on));   // the ball belongs with the dog
      placeCarried();
      updateRideUI();
      updateGoals(dt, now / 1000);
      updateDistrict(dt);
      updateTriggers();
      updateInteriors(dt);
      updateAssetRigs();   // models follow their skeletons (kit.attachModel)
      updateMissions(dt);   // checkpoints, mission steps, dialogue
      for (const f of HOOKS) f(dt, now / 1000);   // a game's own per-frame code (greybox.kit.onUpdate)
    }
    updateCamera(dt);
    updateBubble(dt);
    updateListener();   // the ears follow the camera (SOUND)
    batchFrame(dt);   // instanced and merged draws (BATCHING)
    qualityTick(dt);
    if (!TEST.stepping || TEST.render) renderer.render(scene, camera);
    if (showLabels) updateLabels();
    statTimer -= dt;
    if (statTimer <= 0) {
      statTimer = 0.15;
      const sec = securityStatus();
      $('power').textContent = (sec ? sec + ' · ' : '') + (P.form !== 'human' && ctrl === 'human' ? FORM_CMD_NAME[P.form] + ' (G) ' + (FORMCMD.cd > 0 ? FORMCMD.cd.toFixed(1) + 's' : 'ready') + (FORMCMD.carry ? ' · carrying' : '')
        : P.form === 'human' && ctrl === 'human' ? ['snare', 'launch', 'vine', 'wall'].map((n) => { const c = POWER[n + 'CD']; return n + ' ' + (c > 0 ? c.toFixed(1) + 's' : 'ready'); }).join(' · ') : '') + (isJammed() ? ' · JAMMED' : '');
      const sp = Math.hypot(P.vel.x, P.vel.z);
      let state;
      if (ctrl !== 'human') {
        const cr = CRITTERS.find((q) => q.id === ctrl), who = ctrl === 'dog' ? DOG : cr;
        const what = cr && cr.act ? cr.act.name : who.state === 'wall' ? 'climbing' : who.state === 'fly' ? 'flying' : who.state === 'swim' ? 'swimming'
          : !who.grounded ? 'air' : Math.hypot(who.vel.x, who.vel.z) > 0.3 ? 'moving' : 'still';
        state = 'playing as the ' + (ctrl === 'dog' ? 'Shiba' : cr.label.toLowerCase()) + ' · ' + what;
      } else if (MORPH.on) {
        state = 'transforming';
      } else if (P.form !== 'human') {
        const cr = P.formCr;
        state = 'as ' + FORM_NAME[P.form].replace(/^an? /, '') + ' · ' + (cr.act ? cr.act.name : cr.state === 'wall' ? 'climbing' : cr.state === 'fly' ? 'flying'
          : cr.state === 'swim' ? 'swimming' : !cr.grounded ? 'air' : Math.hypot(cr.vel.x, cr.vel.z) > 0.3 ? 'moving' : 'still');
      } else if (riding) {
        state = 'riding · ' + (M.state === 'fly' ? 'flying · ' + Math.max(0, M.pos.y - groundBelow(M, 0.1, 0.1)).toFixed(0) + ' m up'
          : M.state === 'swim' ? (M.pos.y < WATER_Y - MT.floatDepth - 0.5 ? 'diving' : 'swimming')
          : !M.grounded ? 'leaping' : M.act ? MLABEL[M.act.name].toLowerCase() : sp > 8 ? 'gallop' : sp > 0.5 ? 'walk' : 'standing');
      } else {
        const ACT = { ragdoll: 'tumbling', roll: 'rolling', flip: 'flip', slide: 'sliding', walljump: 'wall jump', djump: 'double jump', skid: 'skidding',
                      vault: 'vaulting', kick: 'kicking', bonk: P.act && P.act.heavy ? 'getting up' : 'staggering', stumble: 'stumbling', wallcatch: 'caught on a wall', dazed: 'dazed', netted: 'netted' };
        state = P.tailHang ? 'hanging by the tail' : P.zip ? 'zipline' : P.act ? (P.act.type === 'emote' ? (EMOTE_LABEL[P.act.name] || 'fidget').toLowerCase() : ACT[P.act.type])
          : P.climb ? 'climbing' : P.mantle ? 'pulling up' : P.swim ? (P.pos.y < WATER_Y - SWIM_FLOAT - 0.4 ? 'diving' : 'swimming') : !P.grounded ? (P.jumpKind === 'long' ? 'long jump' : P.jumpKind === 'high' ? 'high jump' : 'air') : P.crouch ? 'crouch'
          : P.teeter ? 'teetering' : sp > 6.8 ? 'full sprint' : sp > 5 ? 'sprint' : sp > 2.2 ? 'jog' : sp > 0.3 ? 'walk' : 'idle';
      }
      const who = ctrl === 'dog' ? DOG : CRITTERS.find((q) => q.id === ctrl);
      const speed = who ? Math.hypot(who.vel.x, who.vel.z) : sp;
      statsEl.textContent = (JOINT_COUNT + MOUNT_JOINTS + DOG_JOINTS + CRITTERS.reduce((n, c) => n + (c.cfg.hero ? 0 : c.joints.length), 0) + window.CREATURES.find((c) => c.id === 'rat').defs.filter((d) => !d.end).length) + ' joints · ' + state + ' · ' + speed.toFixed(1) + ' m/s · ' + Math.round(QL.fps) + ' fps';
      $('goals').textContent = 'Rings ' + RINGS.filter((q) => q.got).length + ' / ' + RINGS.length +
        ' · Flags ' + FLAGS.filter((q) => q.got).length + ' / ' + FLAGS.length;
    }
    if (!TEST.stepping) requestAnimationFrame(frame);
  }
  spawn();
  // Hide the buttons for modules this game switched off, and use its title.
  function refreshKitButtons() {
    if ($('bStilts')) $('bStilts').style.display = MOD.stretch && stretchUnlocked() ? '' : 'none';
    const forms = FORM_ORDER.some((f) => f !== 'human' && can('form', f)), shifts = MOD.shifts && SHIFTS.some((n) => can('shift', n));
    for (const [id, off] of [['bCall', !MOD.powers && !MOD.mount], ['bCmd', !MOD.powers && !MOD.mount], ['bTrick', !MOD.dog], ['bThrow', !MOD.dog && !MOD.shibaTail],
                             ['bMorph', !forms], ['bShift', !shifts], ['bPlayAs', CHARS.length < 2]]) if ($(id)) $(id).style.display = off ? 'none' : '';
  }
  refreshKitButtons();
  if (!MOD.goals) $('goals').hidden = true;
  if (!MOD.powers && !MOD.security) $('power').hidden = true;
  if (CFG.title) { document.title = CFG.title; document.querySelector('#info h1').textContent = CFG.title; }
  $('bSound').textContent = SFX.on ? 'Sound: on' : 'Sound: off';
  // The kit API: what a game built on greybox uses from its own game.js (loaded after greybox.js).
  const KIT = {
    THREE: T, scene, camera, modules: MOD, config: CFG, tune: TUNE, player: P, solids, nodes,
    box, ramp, climbBox, addProp, toast,
    building: kitBuilding, fireEscape: kitFireEscape, car: kitCar, tree, lamp, bench,
    zipline: (a, b) => zipline(a, b), pole: kitPole, bar: kitBar, ladder: kitLadder, mover: (w, h, d, color, path) => mover(w, h, d, color || WARM, path),
    interior: kitInterior, furniture: (type, x, y, z, rot) => iFurniture(null, type, x, y, z, rot, 0),
    apartment: presetApartment, walkUp: presetWalkUp, shop: presetShop, subway: presetSubway,
    pedestrians: kitPedestrians, securityTech: kitSecurityTech, spawnCritter: kitSpawnCritter, trigger: kitTrigger, say: (text) => say(text, nodes.head),
    onUpdate: (f) => { HOOKS.push(f); return f; },
    hero: HERO,
    unlock: (kind, name) => { ABIL.add(kind + ':' + name); refreshKitButtons(); refreshItemUI(); },   // kind: 'shift' | 'form' | 'power'
    lock: (kind, name) => { ABIL.delete(kind + ':' + name); if (kind === 'shift') setShift(name, false); refreshKitButtons(); },
    abilities: () => [...ABIL],
    heroPosition: () => (P.form !== 'human' && P.formCr ? P.formCr.pos : P.pos).clone(),
    loadModel, attachModel, swapPiece, boneMaps: BONE_MAPS,
    stretch: (limb, k) => { if (!LIMBS[limb]) throw new Error('kit.stretch: armL, armR, legL or legR'); STRETCH.manual[limb] = k && k !== 1 ? k : 0; },
    save: (slot) => saveGame(slot), load: (slot) => loadGame(slot), hasSave: (slot) => !!readSave(slot),
    clearSave: (slot) => { try { localStorage.removeItem(SAVE.key(slot)); } catch (err) { /* storage blocked */ } },
    get data() { return SAVE.data; }, set data(v) { SAVE.data = v || {}; },
    checkpoint: (x, y, z, opts) => addCheckpoint(x, y, z, opts), respawn: () => spawn(),
    mission: (spec) => defineMission(spec), startMission: (id) => startMission(id), failMission: (reason) => failMission(reason),
    missionState: (id) => { const m = MISSIONS.all[id]; return m ? { state: m.state, step: m.step, title: m.title } : null; },
    activeMission: () => MISSIONS.active ? MISSIONS.active.id : null, dialogue: (lines) => playDialogue(lines),
    on: (name, f) => EVT.on(name, f),
    crew: (role, x, z, opts) => makeCrew(role, x, z, opts), crewList: () => PEDS.filter((p) => isCrew(p) && !p.off).map((p) => ({ role: p.crew ? p.crew.role : 'tech', hp: p.hp, out: !!p.out, mode: p.crew ? p.crew.mode : p.tech.state, pos: p.pos.clone() })),
    worldFromGrid: (w, opts) => worldFromGrid(w, opts), worldFromImage: (src, opts) => worldFromImage(src, opts), clearImport: () => clearImport(),
    bootImport: (w, opts) => bootImport(w, opts), bootImportImage: (src, opts) => bootImportImage(src, opts), closeImport: () => closeImport(), get booted() { return !!BOOTED.frame; },
    twoPlayer: (on) => twoPlayer(on), get player2() { return TWO.ctx ? TWO.ctx.P : null; },
    door: (x, z, opts) => addDoor(x, z, opts), key: (name, x, y, z) => placeKey(name, x, y, z), switch: (x, y, z, opts) => addSwitch(x, y, z, opts),
    setSwitch: (id, on) => { const s = LK.switches.find((q) => q.id === id); if (s) flipSwitch(s, on); return !!s; },
    lift: (x, z, w, d, y0, y1, opts) => addLift(x, z, w, d, y0, y1, opts), breakable: (x, y, z, w, h, d, opts) => addBreakable(x, y, z, w, h, d, opts),
    water: (x0, z0, x1, z1, depth, opts) => addWater(x0, z0, x1, z1, depth, opts), boat: (x, z, w, d, opts) => addBoat(x, z, w, d, opts),
    item: (type, x, y, z, yaw) => placeItem(type, x, y, z, yaw),
    give: (type, draw) => { const it = makeItem(type); ITEMS.carried.push(it); it.slot = holsterSlot(it); seat(it, it.slot || 'back1'); it.state = 'holster'; if (draw !== false && !ITEMS.hand) setHand(it); refreshItemUI(); return it; },
    take: (type) => { const it = ITEMS.carried.find((o) => o.type === type); if (!it) return false; if (ITEMS.hand === it) setHand(null); ITEMS.carried.splice(ITEMS.carried.indexOf(it), 1); it.root.removeFromParent(); if (it.cg) it.cg.removeFromParent(); refreshItemUI(); return true; },
    held: () => ITEMS.hand ? ITEMS.hand.type : null, inventory: () => ITEMS.carried.map((o) => o.type),
    draw: (type) => setHand(type ? ITEMS.carried.find((o) => o.type === type) || null : null),
    defineItem: (name, def) => { ITEM_TYPES[name] = Object.assign({ name, kind: 'melee', hand: 'R', mass: 1, holster: 'hip', thick: 0.012, aim: [0, 0, 1], up: [0, 1, 0] }, def); return ITEM_TYPES[name]; },
    itemTypes: () => Object.keys(ITEM_TYPES),
    onItemUse: (f) => { ITEMS.useFns.push(f); return f; }, modelView: (v) => { if (v) { ASSET.view = v; if ($('bView')) $('bView').textContent = 'View: ' + v; } return ASSET.view; },
    detachModel: (R) => { const i = ASSET.rigs.indexOf(R); if (i >= 0) { ASSET.rigs.splice(i, 1); R.model.removeFromParent(); R.tgt.showGrey(true); } },
    onModelDrop: (f) => { ASSET.dropFn = f; },
    sound: (name, src, opts) => loadSound(name, src, opts), sfx: (name, k, pos) => sfx(name, k, pos),
    footstep: (pos, weight, pace, paw) => footstep(pos, weight, pace, paw), impact: (pos, speed, mass, material) => impactSound(pos, speed, mass, material),
    surface: (area, kind) => {   // a box (what kit.box returns), a solid, or a floor area { x0, z0, x1, z1 }
      const solid = area && (area.solid || ('ramp' in area ? area : null));
      if (solid) solid.surface = kind; else if (area) SURF_REGIONS.push(Object.assign({}, area, { surface: kind }));
      return kind;
    },
    surfaceAt: (x, y, z) => surfaceAt(x, y, z),
    volume: (v) => { if (v !== undefined) { SFX.volume = v; if (SFX.master) SFX.master.gain.value = v; } return SFX.volume; },
    quality: (v) => { if (v) setQuality(v); return QL.want === 'auto' ? 'auto (' + QL.tier + ')' : QL.tier; }, renderStats: () => batchStats(),
    teleport: (x, y, z) => { if (RD.on) { RD.on = false; RD.from = null; P.act = null; } if (P.form !== 'human' && P.formCr) P.formCr.pos.set(x, y, z); P.pos.set(x, y, z); P.vel.set(0, 0, 0); P.visY = y; }
  };
  window.greybox = { kit: KIT, booted: BOOT === 'import', get morph() { return MORPH; }, forms: FORMS, drones: DRONES, jam: JAM, formCmd: FORMCMD, power: POWER, react: REACT, knock: (dx, dz, heavy) => knock(dx, dz, heavy), stumble: (k, dx, dz, p) => stumble(k, dx, dz, p), ragdoll: (vx, vy, vz) => startRagdoll(vx, vy, vz, 2), cars: CARS, peds: PEDS, lights: LIGHTS, trail: TRAIL, shift: SHIFT, city: CITY, tail: TAIL, seesaw: SEESAW, wreck: WRECK, props: PROPS, topple: TOPPLE, critters: CRITTERS, get ctrl() { return ctrl; }, player: P, mount: M, mountAnim: MA, dog: DOG, movers: MOVERS, zips: ZIPS, sfx: SFX, ball, poseMode: PM, dogNodes: DN, camera: cam, nodes, mountNodes: MN, tune: TUNE, solids, lake: LAKE, rings: RINGS, flags: FLAGS,
                     get riding() { return riding; }, assets: ASSET, two: TWO, imported: IMPORT, level: LK, crew: CREW, items: ITEMS, stretch: STRETCH, lock: LOCK, missions: MISSIONS, saves: SAVE, respawnAt: RESPAWN, aimInput: AIMIN, batch: BATCH, quality: QL, sound: SFX };   // for poking at from the console
  window.greybox.test = {   // for automated tests: deterministic steps instead of real time
    hold: (on) => { TEST.hold = on !== false; },
    step: (n, opts) => {   // run n frames of opts.dt (default 1/60 s); opts.render draws the last one
      opts = opts || {}; TEST.stepping = true; TEST.dt = opts.dt || 1 / 60;
      try { for (let i = 0; i < n; i++) { TEST.render = !!opts.render && i === n - 1; frame(last + TEST.dt * 1000); } }
      finally { TEST.stepping = false; TEST.render = false; }
    },
    seconds: (s, opts) => window.greybox.test.step(Math.round(s / ((opts && opts.dt) || 1 / 60)), opts)
  };
  loadConfigAssets();
  for (const [name, src] of Object.entries(CFG.sounds || {})) loadSound(name, src.src || src, src.src ? src : null);   // a game's own sound files
  setupItems();
  if (CFG.players === 2) twoPlayer(true);
  spawnShowcaseCrew();
  showcaseMission();
  requestAnimationFrame(frame);
})();
