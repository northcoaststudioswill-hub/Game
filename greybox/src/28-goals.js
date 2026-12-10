  /* ---------------------------------------------------------------- GOALS
     Rings to pass through (in the sky for the mount, in the water for swimming) and flags on high tops.
     Either skeleton can collect them. */
  const RINGS = [], FLAGS = [];
  const GOAL = 0xffb020, GOT = 0x45c46a;
  function addRing(x, y, z, r, toward) {
    const mesh = new T.Mesh(new T.TorusGeometry(r, Math.max(0.09, r * 0.07), 8, 40),
      new T.MeshStandardMaterial({ color: GOAL, emissive: 0x5a3a00, roughness: 0.4, transparent: true, opacity: 1 }));
    mesh.position.set(x, y, z);
    if (toward) mesh.rotation.y = Math.atan2(toward[0] - x, toward[2] - z);   // the hole faces the next ring
    scene.add(mesh);
    RINGS.push({ mesh, r, got: false });
  }
  function addFlag(x, y, z) {
    const g = new T.Group();
    const m = new T.MeshStandardMaterial({ color: GOAL, emissive: 0x5a3a00, roughness: 0.5 });
    const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.6, 6), new T.MeshStandardMaterial({ color: 0x2b3138 }));
    pole.position.y = 0.8;
    const cloth = new T.Mesh(new T.BoxGeometry(0.6, 0.38, 0.03), m);
    cloth.position.set(0.3, 1.38, 0);
    pole.castShadow = cloth.castShadow = true;
    g.add(pole, cloth); g.position.set(x, y, z);
    scene.add(g);
    FLAGS.push({ g, cloth, got: false });
  }
  (function placeGoals() {
    if (!MOD.goals) return;
    // Sky rings, in route order, each facing the next.
    const sky = [[0, 12, -2], [22, 14, -16], [34, 20, -30], [8, 18, -34], [-20, 22, -27], [-34, 16, -6],
                 [-30, 24, 20], [-10, 30, 32], [16, 26, 26], [30, 10, 22]];
    sky.forEach((q, i) => addRing(q[0], q[1], q[2], 3, sky[(i + 1) % sky.length]));
    // Swim rings: on the surface, in the channel tunnel, and under the lake arch.
    addRing(-35, -1.0, 12, 1.4, [-35, -1, 22]);
    addRing(-35, -3.3, 22, 1.2, [-35, -1, 32]);
    addRing(-35, -1.0, 32, 1.4, [-35, -1, 40]);
    addRing(34, -0.8, 20, 1.6, [30, -5, 31]);
    addRing(30, -5.0, 31, 1.8, [30, -5, 40]);
    // Flags on the high places.
    addFlag(-34, 4, -34.8); addFlag(-27, 7, -34.8); addFlag(-20, 11, -34.8);   // climbing towers
    addFlag(-2.5, 5.8, -35); addFlag(19.5, 5, 25.4);                          // jump course tower, diving tower
    addFlag(35.5, 10, -10); addFlag(26, 3, 9);                                // mount steps, end of the gallop run
    addFlag(12, 10, 33); addFlag(-20, 16, 28); addFlag(-4, 23, 22);           // the two towers, the sky ledge
    addFlag(-20, 6, 6);                                                       // the trampoline platform
  })();

  // Collected rings and flags are remembered in this browser.
  function markGoal(item, got) {
    item.got = got;
    const m = item.mesh ? item.mesh.material : item.cloth.material;
    m.color.setHex(got ? GOT : GOAL); m.emissive.setHex(got ? 0x0f3a1c : 0x5a3a00);
    if (item.mesh) m.opacity = got ? 0.35 : 1;
  }
  function saveGoals() {
    const idx = (list) => list.map((q, i) => (q.got ? i : -1)).filter((i) => i >= 0);
    try { localStorage.setItem('greybox-goals', JSON.stringify({ rings: idx(RINGS), flags: idx(FLAGS) })); } catch (err) { /* storage blocked */ }
  }
  function goalFound() {
    saveGoals(); EVT.emit('goal');
    const total = RINGS.length + FLAGS.length, got = RINGS.filter((q) => q.got).length + FLAGS.filter((q) => q.got).length;
    if (got === total) {
      setTimeout(() => { toast('All ' + total + ' found!'); sfx('all'); }, 900);
      if (!riding && P.grounded && !P.act) P.act = { type: 'emote', name: 'cheer', t: 0 };
    }
  }
  function clearGoals() {
    for (const q of RINGS) markGoal(q, false);
    for (const q of FLAGS) markGoal(q, false);
    saveGoals(); toast('Rings and flags cleared');
  }
  try {
    const saved = JSON.parse(localStorage.getItem('greybox-goals') || 'null');
    if (saved) { saved.rings.forEach((i) => RINGS[i] && markGoal(RINGS[i], true)); saved.flags.forEach((i) => FLAGS[i] && markGoal(FLAGS[i], true)); }
  } catch (err) { /* nothing saved */ }

  const centre = new T.Vector3();
  let toastTimer = 0;
  function toast(text) {
    const el = $('toast');
    el.textContent = text; el.hidden = false; toastTimer = 1.8;
  }
  function updateGoals(dt, t) {
    if (ctrl !== 'human') { const f = ctrlFocus(); centre.set(f.x, f.y, f.z); }
    else if (P.form !== 'human') { const f = heroFocus(); centre.set(f.x, f.y - P.formCr.cfg.camH * 0.5, f.z); }
    else if (riding) centre.copy(mountRoot.position); else centre.set(P.pos.x, P.visY + 1.0, P.pos.z);
    const slack = riding ? 1.4 : 0.5;
    for (const r of RINGS) {
      if (r.got) continue;
      if (centre.distanceTo(r.mesh.position) < r.r + slack) {
        markGoal(r, true);
        toast('Ring ' + RINGS.filter((q) => q.got).length + ' of ' + RINGS.length);
        sfx('ring'); goalFound();
      }
    }
    for (const f of FLAGS) {
      f.cloth.rotation.y = 0.25 * Math.sin(t * 3 + f.g.position.x);
      if (f.got) continue;
      const fx = f.g.position.x - centre.x, fz = f.g.position.z - centre.z, fy = f.g.position.y + 0.8 - centre.y;
      if (Math.hypot(fx, fz) < (riding ? 2.6 : 1.4) && Math.abs(fy) < (riding ? 2.5 : 1.6)) {
        markGoal(f, true);
        toast('Flag ' + FLAGS.filter((q) => q.got).length + ' of ' + FLAGS.length);
        sfx('flag'); goalFound();
      }
    }
    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) $('toast').hidden = true; }
  }

  // Prompts, touch buttons and hints follow what you are doing.
  const KEYS = { kbm: { jump: 'Space', down: 'C', ride: 'E', tail: 'T' }, pad: { jump: 'A', down: 'B', ride: 'X', tail: 'LT' }, touch: { jump: 'JUMP', down: 'SQUEEZE', ride: 'RIDE', tail: 'Tail' } };
  let uiKey = '';
  function updateRideUI() {
    if (PM.on) return;
    const pick = !riding && !P.carry && nearestProp(1.4);
    const itm = MOD.items && !riding && !P.carry && nearestItem(1.4), swc = !riding && nearestSwitch(1.6);
    const st = ctrl !== 'human' || P.form !== 'human' ? '' : riding ? 'riding' : P.carry ? 'carry' : nearDog() ? 'dog' : nearMount() ? 'near' : swc ? 'switch' : itm && (!pick || itm.d < pick.d) ? 'item' : pick ? 'prop' : '';
    const shiba = ctrl === 'human' && P.form === 'shiba' && !MORPH.on;
    const ctx = shiba ? (TAIL.state === 'hook' ? 'hook' : TAIL.held ? 'held' : '') : ctrl !== 'human' || P.form !== 'human' || riding ? '' : P.climb ? 'climb' : P.swim ? 'swim' : st;
    const key0 = st + (st === 'item' ? itm.it.type : '') + (MOD.items && ITEMS.hand ? ITEMS.hand.type : '') + ctx + device + ctrl + P.form + (shiba && TAIL.huge ? 'huge' : '') + (MORPH.on ? 'm' : '');
    if (key0 === uiKey) return;
    uiKey = key0;
    renderHints();
    const k = KEYS[device], key = (x) => '<span class="key">' + x + '</span>';
    const prompt = $('prompt');
    const text = {
      near: device === 'touch' ? '' : key(k.ride) + ' Ride the ocelot',
      dog: device === 'touch' ? '' : key(k.ride) + ' Pet the dog',
      prop: device === 'touch' ? '' : key(k.ride) + ' Pick up',
      switch: device === 'touch' ? '' : key(k.ride) + ' Pull the lever',
      item: device === 'touch' ? '' : key(k.ride) + ' Pick up ' + (itm ? itm.it.def.name.toLowerCase() : ''),
      carry: device === 'touch' ? '' : key(k.ride) + ' Put down · ' + key(device === 'pad' ? 'LT' : device === 'kbm' ? 'T' : 'Throw') + ' Throw',
      climb: 'Move to climb · ' + key(k.jump) + ' jump off · ' + key(k.down) + ' let go',
      swim: 'Hold ' + key(k.down) + ' to dive · ' + key(k.jump) + ' swim up or jump out · swim into the edge to climb out',
      hook: 'Swinging · hold ' + key(k.jump) + ' to reel in · ' + key(k.tail) + ' let go',
      held: key(k.tail) + ' throw · ' + key(k.down) + ' squeeze'
    }[ctx] || '';
    prompt.hidden = !text;
    prompt.innerHTML = text;
    $('bRide').hidden = !st && !shiba;
    $('bThrow').textContent = shiba ? (TAIL.held ? 'Tail: throw' : 'Tail') : 'Throw ball';
    $('bRide').textContent = shiba ? (TAIL.huge ? 'SMALL TAIL' : 'BIG TAIL') : riding ? 'GET OFF' : st === 'dog' ? 'PET' : st === 'prop' ? 'PICK UP' : st === 'carry' ? 'DROP' : 'RIDE';
    $('bJump').textContent = riding ? 'UP' : 'JUMP';
    $('bCrouch').textContent = riding ? 'DOWN' : shiba ? 'SQUEEZE' : 'CROUCH';
  }

