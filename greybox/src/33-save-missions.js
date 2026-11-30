  /* ---------------------------------------------------------------- SAVE, CHECKPOINTS AND MISSIONS
     Save (kit.save / kit.load / Menu > Save, Load): where she is and which way she faces, her form, what she carries
     and holds, what she has unlocked, the rings and flags found, the last checkpoint, mission progress and the game's
     own kit.data. Kept on the device under the game's title, by slot.
     Checkpoints (kit.checkpoint): a marker post; touching it makes it where she comes back to (R, or falling out of
     the world) and saves to the 'auto' slot.
     Missions (kit.mission, kit.startMission): steps one after another, each with a goal (reach a place, pick up an
     item, knock down a number of people, a few lines of dialogue, or any check of your own), an optional time limit,
     and callbacks. An objective panel shows the step, a marker points the way, and kit.on hears every event. */
  const SAVE = { data: {}, checkpoints: [], key: (slot) => 'greybox-save:' + (CFG.title || 'greybox') + ':' + (slot || 'auto') };
  function snapshot() {
    const s = {
      v: 1, time: Date.now(),
      pos: [P.pos.x, P.pos.y, P.pos.z], yaw: P.yaw, form: P.form,
      abilities: [...ABIL],
      items: MOD.items ? { carried: ITEMS.carried.map((i) => i.type + (i.keyName ? ':' + i.keyName : '')), hand: ITEMS.hand ? ITEMS.hand.type : null } : null,
      level: { switches: LK.switches.map((s) => s.on), doors: LK.doors.map((d) => d.unlocked), broken: LK.breaks.map((b) => b.broken) },
      goals: { rings: RINGS.map((q) => q.got), flags: FLAGS.map((q) => q.got) },
      checkpoint: RESPAWN.at ? { at: RESPAWN.at.toArray(), yaw: RESPAWN.yaw, id: SAVE.cpId } : null,
      missions: Object.fromEntries(Object.entries(MISSIONS.all).map(([id, m]) => [id, { state: m.state, step: m.step }])),
      active: MISSIONS.active ? MISSIONS.active.id : null,
      data: JSON.parse(JSON.stringify(SAVE.data))
    };
    return s;
  }
  function saveGame(slot) {
    const s = snapshot();
    try { localStorage.setItem(SAVE.key(slot), JSON.stringify(s)); } catch (err) { toast('Could not save (storage blocked)'); return null; }
    EVT.emit('save', slot || 'auto', s);
    return s;
  }
  function readSave(slot) { try { return JSON.parse(localStorage.getItem(SAVE.key(slot)) || 'null'); } catch (err) { return null; } }
  function loadGame(slot) {
    const s = typeof slot === 'object' && slot ? slot : readSave(slot);
    if (!s) return false;
    if (riding) getOff();
    if (RD.on) { RD.on = false; RD.from = null; }   // a ragdoll would drag her back to where it lies
    if (MORPH.on) { for (const o of [MORPH.mesh, MORPH.srcLines, MORPH.tgtLines]) scene.remove(o); MORPH.on = false; }
    if (P.form !== 'human') { hideForm(P.form); FORMS[P.form].off = true; P.form = heroForm = 'human'; P.formCr = null; uiKey = ''; renderHints(); }
    rig.visible = true;
    if (s.form && s.form !== 'human' && FORMS[s.form]) transformTo(s.form, performance.now() / 1000);
    ABIL.clear(); for (const a of s.abilities || []) ABIL.add(a); refreshKitButtons(); if (typeof refreshItemUI === 'function') refreshItemUI();
    if (s.items && MOD.items) {
      setHand(null);
      for (const it of [...ITEMS.carried]) { it.root.removeFromParent(); if (it.cg) it.cg.removeFromParent(); }
      ITEMS.carried.length = 0;
      for (const entry of s.items.carried) { const [type, keyName] = entry.split(':'); const it = makeItem(type); if (keyName) it.keyName = keyName; ITEMS.carried.push(it); it.slot = holsterSlot(it); seat(it, it.slot || 'back1'); it.state = 'holster'; }
      if (s.items.hand) setHand(ITEMS.carried.find((i) => i.type === s.items.hand) || null);
      refreshItemUI();
    }
    if (s.level) {
      (s.level.switches || []).forEach((on, i) => { if (LK.switches[i]) LK.switches[i].on = on; });
      (s.level.doors || []).forEach((u, i) => { const d = LK.doors[i]; if (d && u && !d.unlocked) { d.unlocked = true; d.lamp.material = LOCK_MAT.open; } });
      (s.level.broken || []).forEach((b, i) => { if (b && LK.breaks[i] && !LK.breaks[i].broken) damageBreakable(LK.breaks[i], 1e9); });
    }
    if (s.goals) { s.goals.rings.forEach((g, i) => RINGS[i] && markGoal(RINGS[i], g)); s.goals.flags.forEach((g, i) => FLAGS[i] && markGoal(FLAGS[i], g)); }
    if (s.checkpoint) { RESPAWN.at = new T.Vector3(...s.checkpoint.at); RESPAWN.yaw = s.checkpoint.yaw; SAVE.cpId = s.checkpoint.id; for (const c of SAVE.checkpoints) setCheckpointLook(c, c.id === SAVE.cpId); }
    for (const [id, st] of Object.entries(s.missions || {})) { const m = MISSIONS.all[id]; if (m) { m.state = st.state; m.step = st.step; } }
    MISSIONS.active = null;
    if (s.active && MISSIONS.all[s.active]) resumeMission(MISSIONS.all[s.active]);
    SAVE.data = s.data || {};
    P.pos.set(...s.pos); P.vel.set(0, 0, 0); P.yaw = s.yaw; P.visY = P.pos.y; P.act = null; P.climb = P.hang = P.pole = P.bar = null;
    if (P.formCr) P.formCr.pos.set(...s.pos);
    cam.yaw = P.yaw + Math.PI;
    EVT.emit('load', s);
    return true;
  }
  // ---- checkpoints: a post with a joint on top, lit amber once it is hers
  const CP_MAT = { off: new T.MeshStandardMaterial({ color: 0x9aa0a7, roughness: 0.5 }), on: new T.MeshStandardMaterial({ color: 0xffb020, emissive: 0x5a3a00, roughness: 0.4 }) };
  function setCheckpointLook(c, on) { c.ball.material = on ? CP_MAT.on : CP_MAT.off; }
  function addCheckpoint(x, y, z, opts) {
    opts = opts || {};
    const g = new T.Group();
    const post = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 1.4, 8), CP_MAT.off); post.position.y = 0.7;
    const ball = new T.Mesh(new T.SphereGeometry(0.12, 14, 10), CP_MAT.off); ball.position.y = 1.5;
    post.castShadow = ball.castShadow = true;
    g.add(post, ball); g.position.set(x, y, z); scene.add(g);
    const c = { id: opts.id || 'cp' + SAVE.checkpoints.length, x, y, z, r: opts.radius || 1.5, yaw: opts.yaw || 0, ball, g, name: opts.name || '' };
    SAVE.checkpoints.push(c);
    return c;
  }
  function touchCheckpoint(c) {
    RESPAWN.at = new T.Vector3(c.x, c.y, c.z); RESPAWN.yaw = c.yaw; SAVE.cpId = c.id;
    for (const o of SAVE.checkpoints) setCheckpointLook(o, o === c);
    toast('Checkpoint' + (c.name ? ': ' + c.name : '')); sfx('ring', 0.6, c.g.position);
    if (CFG.save === undefined || CFG.save.auto !== false) saveGame('auto');
    EVT.emit('checkpoint', c.id);
  }
  // ---- missions
  const MISSIONS = { all: {}, active: null, giver: [] };
  function defineMission(spec) {
    if (!spec || !spec.id || !Array.isArray(spec.steps)) throw new Error('kit.mission: { id, title, steps: [...] }');
    const m = Object.assign({ title: spec.id }, spec, { state: 'ready', step: 0, t: 0, count: 0, timeLeft: null });
    MISSIONS.all[m.id] = m;
    if (spec.giver) {   // a post that starts it when she walks up to it
      const [x, y, z] = spec.giver;
      const c = addCheckpoint(x, y, z, { id: 'giver:' + m.id }); c.giverFor = m.id; c.ball.material = new T.MeshStandardMaterial({ color: 0x3d95ff, emissive: 0x0a2a5a });
      SAVE.checkpoints.pop(); MISSIONS.giver.push(c);
    }
    return m;
  }
  function startMission(id) {
    const m = MISSIONS.all[id];
    if (!m) throw new Error('kit.startMission: no mission ' + id);
    if (MISSIONS.active && MISSIONS.active !== m) failMission('Replaced by ' + m.title, true);
    m.state = 'active'; m.step = 0; MISSIONS.active = m;
    toast(m.title); sfx('flag', 1);
    EVT.emit('missionStart', m.id);
    if (m.onStart) m.onStart(KIT_REF());
    enterStep(m);
  }
  function resumeMission(m) { MISSIONS.active = m; m.state = 'active'; enterStep(m); }
  const stepOf = (m) => m.steps[m.step];
  function enterStep(m) {
    const s = stepOf(m);
    m.t = 0; m.count = 0; m.timeLeft = s.time || null; m.knockBase = 0;
    if (s.items && MOD.items) s.items.forEach(([type, x, y, z]) => placeItem(type, x, y, z));
    if (s.lines) playDialogue(s.lines);
    if (s.onStart) s.onStart(KIT_REF());
    EVT.emit('missionStep', m.id, m.step);
    renderMission();
  }
  function stepDone(m) {
    const s = stepOf(m);
    if (s.onDone) s.onDone(KIT_REF());
    sfx('ring', 0.8);
    m.step++;
    if (m.step >= m.steps.length) {
      m.state = 'done'; MISSIONS.active = null;
      toast(m.title + ': complete!'); sfx('all');
      if (P.grounded && !P.act) P.act = { type: 'emote', name: 'cheer', t: 0 };
      EVT.emit('missionDone', m.id);
      if (m.onComplete) m.onComplete(KIT_REF());
      renderMission();
      return;
    }
    enterStep(m);
  }
  function failMission(reason, quiet) {
    const m = MISSIONS.active;
    if (!m) return;
    m.state = 'failed'; MISSIONS.active = null;
    if (!quiet) { toast(m.title + ' failed' + (reason ? ': ' + reason : '')); sfx('bonk', 0.6); }
    EVT.emit('missionFail', m.id, reason);
    if (m.onFail) m.onFail(KIT_REF(), reason);
    renderMission();
  }
  // Is the current step's goal met? Goal kinds: reach, pickup, knock, talk (its lines finished), check (a function).
  function goalMet(m, dt) {
    const s = stepOf(m), g = s.goal || (s.lines ? { talk: true } : {});
    if (g.reach) { const [x, y, z] = g.reach, r = g.radius || 2; return Math.hypot(P.pos.x - x, P.pos.z - z) < r && Math.abs(P.pos.y - (y || 0)) < Math.max(2.5, r); }
    if (g.pickup) return MOD.items && ITEMS.carried.some((i) => i.type === g.pickup);
    if (g.knock) return m.count >= g.knock;
    if (g.talk) return !DLG.lines.length;
    if (g.check) return !!g.check(KIT_REF(), m);
    if (g.wait) return m.t >= g.wait;
    return false;
  }
  EVT.on('knock', (p) => { const m = MISSIONS.active; if (m && stepOf(m).goal && stepOf(m).goal.knock && (!stepOf(m).goal.tech || p.role)) m.count++; });
  function updateMissions(dt) {
    for (const c of SAVE.checkpoints) if (c.id !== SAVE.cpId && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < c.r && Math.abs(P.pos.y - c.y) < 2) touchCheckpoint(c);
    for (const c of MISSIONS.giver) {
      const m = MISSIONS.all[c.giverFor];
      c.g.visible = m.state !== 'active' && m.state !== 'done';
      if (c.g.visible && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < 1.4 && Math.abs(P.pos.y - c.y) < 2 && !MISSIONS.active) startMission(m.id);
    }
    updateDialogue(dt);
    const m = MISSIONS.active;
    if (!m) { MISSIONS.ui.panel.hidden = true; MISSIONS.ui.mark.style.display = 'none'; return; }
    m.t += dt;
    if (m.timeLeft !== null) { m.timeLeft -= dt; if (m.timeLeft <= 0) return failMission('out of time'); }
    if (goalMet(m, dt)) return stepDone(m);
    renderMission();
    // the waypoint: a diamond over the place, pinned to the screen edge when it is off screen
    const g = stepOf(m).goal || {}, at = g.reach || g.at;
    const mk = MISSIONS.ui.mark;
    if (!at) { mk.style.display = 'none'; return; }
    const v = new T.Vector3(at[0], (at[1] || 0) + 2, at[2]).project(camera);
    let x = (v.x + 1) / 2, y = (1 - v.y) / 2;
    if (v.z > 1) { x = 1 - x; y = 0.92; }
    const pad = 0.04; x = clamp(x, pad, 1 - pad); y = clamp(y, pad + 0.06, 1 - pad);
    mk.style.display = 'block'; mk.style.left = (x * innerWidth).toFixed(0) + 'px'; mk.style.top = (y * innerHeight).toFixed(0) + 'px';
    mk.textContent = Math.round(Math.hypot(P.pos.x - at[0], P.pos.z - at[2])) + ' m';
  }
  function renderMission() {
    const m = MISSIONS.active, ui = MISSIONS.ui;
    if (!m) { ui.panel.hidden = true; return; }
    const s = stepOf(m), g = s.goal || {};
    ui.panel.hidden = false;
    const extra = g.knock ? ' (' + m.count + ' / ' + g.knock + ')' : '';
    const time = m.timeLeft !== null ? ' · ' + Math.max(0, m.timeLeft).toFixed(0) + ' s' : '';
    ui.panel.innerHTML = '<b>' + m.title + '</b><br>' + (s.text || '') + extra + time;
  }
  // ---- dialogue: lines one after another in a subtitle box; the hero's lines also as a speech bubble
  const DLG = { lines: [], t: 0 };
  function playDialogue(lines) { DLG.lines = lines.map((l) => (typeof l === 'string' ? { who: '', text: l } : l)); DLG.t = 0; showLine(); }
  function showLine() {
    const l = DLG.lines[0], box = MISSIONS.ui.dlg;
    if (!l) { box.hidden = true; return; }
    box.hidden = false; box.innerHTML = (l.who ? '<b>' + l.who + ':</b> ' : '') + l.text;
    if (l.who === 'me' || l.who === 'hero') say(l.text, nodes.head);
  }
  function updateDialogue(dt) {
    if (!DLG.lines.length) return;
    DLG.t += dt;
    const l = DLG.lines[0], dur = l.time || Math.max(2, l.text.length * 0.06);
    if (DLG.t >= dur) { DLG.lines.shift(); DLG.t = 0; showLine(); }
  }
  (function missionUI() {
    const panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);background:rgba(20,24,29,.78);color:#eef1f4;border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:6px 12px;font-size:13px;line-height:1.35;text-align:center;max-width:min(420px,70vw);z-index:6;pointer-events:none';
    panel.hidden = true; document.body.appendChild(panel);
    const mark = document.createElement('div');
    mark.style.cssText = 'position:fixed;left:0;top:0;transform:translate(-50%,-50%);background:#3d95ff;color:#fff;font:700 11px system-ui,sans-serif;padding:2px 6px;border-radius:6px;box-shadow:0 0 3px #000;pointer-events:none;display:none;z-index:6';
    document.body.appendChild(mark);
    const dlg = document.createElement('div');
    dlg.style.cssText = 'position:fixed;left:50%;bottom:calc(120px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(20,24,29,.85);color:#eef1f4;border-radius:8px;padding:8px 14px;font-size:14px;max-width:min(560px,80vw);z-index:6;pointer-events:none';
    dlg.hidden = true; document.body.appendChild(dlg);
    MISSIONS.ui = { panel, mark, dlg };
    const tools = $('tools');
    if (tools) for (const [id, label, fn] of [['bSave', 'Save', () => { if (saveGame('manual')) toast('Saved'); }], ['bLoad', 'Load', () => { toast(loadGame('manual') ? 'Loaded' : 'No save yet'); }]]) {
      const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = label;
      tools.insertBefore(b, $('bReset') || null); tap(id, fn);
    }
  })();
  let KIT_REF = () => window.greybox && window.greybox.kit;
  // The showcase's demo mission: a run from the yard into the city.
  function showcaseMission() {
    if (!MOD.yard || !MOD.city || CFG.noShowcaseMission) return;
    defineMission({ id: 'demo', title: 'First run', giver: [-30, 0, -18], steps: [
      { text: 'Hear the briefing', lines: [{ who: 'Radio', text: 'Testing, testing. Get to the plaza downtown, fast.' }, { who: 'me', text: 'On my way.' }] },
      { text: 'Reach the downtown plaza', goal: { reach: [65, 0.15, 21], radius: 4 }, time: 90 },
      { text: 'Pick up the baton by the fountain', items: [['baton', 66, 0.15, 24]], goal: { pickup: 'baton' } },
      { text: 'Lie low: wait it out', goal: { wait: 3 } }
    ] });
    addCheckpoint(60, 0.15, 14, { id: 'plaza', name: 'Downtown', yaw: 0 });
  }
