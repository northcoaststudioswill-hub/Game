/* MISSIONS: saving, checkpoints, missions, dialogue and triggers (from greybox v22's save and missions, plus triggers
   as data so a game file can say what happens without code).

   Save (kit.save / kit.load / Menu > Save, Load): where the hero is, her body and what she carries, her keys, the
   level kit's state, the last checkpoint, mission progress and the game's own kit.data. Kept on the device by slot.

   Things:     { type: 'checkpoint', at: [x, y, z], name, id, yaw }    touch it: it's where players come back to; autosaves
   Game file:  "missions": [{ id, title, giver: [x, y, z], steps: [{ text, goal, time, lines, items }] }]
                 goals: { reach: [x, y, z], radius } · { pickup: 'bat' } · { key: 'red' } · { switch: 'id' } (on) ·
                        { break: 'id' } · { knock: 3 } (people knocked down) · { wait: 5 } · { talk: true } (its lines end)
                 lines: [{ who: 'Radio', text: '...' }] (who 'me' speaks over the hero's head) · items: [['bat', x, y, z]]
               "triggers": [{ when: { ... }, do: [ ... ], once: true }]
                 when: { switch: 'id', on: true } · { enter: [x0, z0, x1, z1] } · { missionDone: 'id' } · { missionStart: 'id' } ·
                       { break: 'id' } · { key: 'red' } · { checkpoint: 'id' } · { start: true }
                 do:   { toast } · { say } · { dialogue: [...] } · { startMission } · { setSwitch: ['id', true] } · { give: 'bat' } ·
                       { teleport: [x, y, z] } · { place: { type, ... } } · { sound: 'ring' } · { unlock: 'doorId' } · { emit: 'name' }
   Events (kit.on): saving (before the save is written: put things in SAVE.data), save, load, checkpoint, missionStart, missionStep, missionDone, missionFail, trigger */
GB.module('missions', { needs: ['character', 'motion', 'hero', 'ui', 'sound', 'render', 'camera', 'input'], uses: ['items', 'levelkit', 'cast'] }, (gb) => {
  const game = gb.game, { scene, camera } = gb.render, { sfx } = gb.sound;
  const hero = () => gb.hero.hero;
  const players = () => gb.character.ALL.filter((c) => c.player >= 0 && !c.off);
  const SAVE = { data: {}, checkpoints: [], cpId: null, respawn: null, key: (slot) => 'greybox2-save:' + (game.title || 'greybox') + ':' + (slot || 'auto') };

  // ---- save and load
  function snapshot() {
    const h = hero(), P = h.state, lk = gb.levelkit && gb.levelkit.LK;
    return {
      v: 2, time: Date.now(), pos: [P.pos.x, P.pos.y, P.pos.z], yaw: P.yaw, body: h.bodyCfg || null,
      items: h.items ? { carried: h.items.carried.map((i) => i.type), hand: h.items.hand ? h.items.hand.type : null } : null,
      keys: h.keys ? [...h.keys] : [],
      level: lk ? { switches: lk.switches.map((s) => s.on), doors: lk.doors.map((d) => d.unlocked), broken: lk.breaks.map((b) => b.broken), keys: lk.keys.map((k) => !!k.taken) } : null,
      checkpoint: SAVE.respawn ? { at: SAVE.respawn, id: SAVE.cpId } : null,
      missions: Object.fromEntries(Object.entries(MISSIONS.all).map(([id, m]) => [id, { state: m.state, step: m.step }])),
      active: MISSIONS.active ? MISSIONS.active.id : null, fired: TRIG.map((t) => !!t.fired),
      data: JSON.parse(JSON.stringify(SAVE.data))
    };
  }
  function saveGame(slot) {
    gb.emit('saving', slot || 'auto');   // last chance to put things in SAVE.data before it is written
    const s = snapshot();
    const k = SAVE.key(slot);
    try {   // save safety: the save before this one, and the first save of each day, are kept as fallbacks
      const was = localStorage.getItem(k);
      if (was && good(was)) { localStorage.setItem(k + '~prev', was); const day = new Date().toDateString(), dk = k + '~day', d = localStorage.getItem(dk); if (!d || (JSON.parse(d).day !== day)) localStorage.setItem(dk, JSON.stringify({ day, save: JSON.parse(was) })); }
    } catch (err) { /* a fallback is nice to have, never worth a failed save */ }
    try { localStorage.setItem(k, JSON.stringify(s)); } catch (err) { gb.ui.toast('Could not save (storage blocked)'); return null; }
    gb.emit('save', slot || 'auto', s);
    return s;
  }
  const good = (txt) => { try { const o = typeof txt === 'string' ? JSON.parse(txt) : txt; return !!(o && Array.isArray(o.pos) && o.pos.length === 3 && o.pos.every(Number.isFinite)); } catch (err) { return false; } };
  function readSave(slot, quiet) {   // the save, else the one before it, else this morning's
    const k = SAVE.key(slot); let raw = null;
    try { raw = localStorage.getItem(k); } catch (err) { return null; }
    if (raw && good(raw)) return JSON.parse(raw);
    try {
      const prev = localStorage.getItem(k + '~prev'); if (prev && good(prev)) { if (raw && !quiet) gb.ui.toast('That save was damaged: loaded the one before it'); return JSON.parse(prev); }
      const day = localStorage.getItem(k + '~day'), d = day && JSON.parse(day); if (d && good(d.save)) { if (raw && !quiet) gb.ui.toast('That save was damaged: loaded this morning\'s'); return d.save; }
    } catch (err) { /* nothing to fall back on */ }
    return null;
  }
  function loadGame(slot) {
    const s = typeof slot === 'object' && slot ? slot : readSave(slot);
    if (!s) return false;
    const h = hero();
    if (s.body && JSON.stringify(s.body) !== JSON.stringify(h.bodyCfg)) gb.character.rebuild(h, s.body, s.body.colors);
    gb.motion.teleport(h, s.pos[0], s.pos[1], s.pos[2]); h.state.yaw = s.yaw;
    if (s.items && gb.items) {
      gb.kit.draw(null, h);
      for (const t of gb.kit.inventory(h)) gb.kit.take(t, h);
      for (const t of s.items.carried) gb.items.giveTo(h, t, false);
      if (s.items.hand) gb.kit.draw(s.items.hand, h);
    }
    h.keys = new Set(s.keys || []);
    const lk = gb.levelkit && gb.levelkit.LK;
    if (s.level && lk) {
      (s.level.switches || []).forEach((on, i) => { if (lk.switches[i]) lk.switches[i].on = on; });
      (s.level.doors || []).forEach((u, i) => { const d = lk.doors[i]; if (d && u) d.unlocked = true; });
      (s.level.broken || []).forEach((b, i) => { if (b && lk.breaks[i] && !lk.breaks[i].broken) gb.levelkit.damage(lk.breaks[i], 1e9); });
      (s.level.keys || []).forEach((taken, i) => { const K = lk.keys[i]; if (K && taken) { K.taken = h; K.g.visible = false; } });
    }
    if (s.checkpoint) { setRespawn(s.checkpoint.at, s.checkpoint.id); }
    for (const [id, st] of Object.entries(s.missions || {})) { const m = MISSIONS.all[id]; if (m) { m.state = st.state; m.step = st.step; } }
    MISSIONS.active = null;
    if (s.active && MISSIONS.all[s.active]) { const m = MISSIONS.all[s.active]; MISSIONS.active = m; m.state = 'active'; enterStep(m); }
    (s.fired || []).forEach((f, i) => { if (TRIG[i]) TRIG[i].fired = f; });
    SAVE.data = s.data || {};
    gb.camera.cam.yaw = s.yaw + Math.PI;
    gb.emit('load', s);
    return true;
  }

  // ---- checkpoints: a post with a joint on top, lit amber once it is the one
  const CP_MAT = { off: new T.MeshStandardMaterial({ color: 0x9aa0a7, roughness: 0.5 }), on: new T.MeshStandardMaterial({ color: 0xffb020, emissive: 0x5a3a00, roughness: 0.4 }) };
  function setRespawn(at, id) {
    SAVE.respawn = at; SAVE.cpId = id;
    for (const c of players()) c.respawn = { x: at[0], y: at[1], z: at[2], yaw: at[3] || 0 };
    for (const o of SAVE.checkpoints) o.ball.material = o.id === id ? CP_MAT.on : CP_MAT.off;
  }
  gb.on('playerJoined', (slot, c) => { if (SAVE.respawn) c.respawn = { x: SAVE.respawn[0], y: SAVE.respawn[1], z: SAVE.respawn[2], yaw: SAVE.respawn[3] || 0 }; });
  function checkpoint(x, y, z, opts) {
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
    setRespawn([c.x, c.y, c.z, c.yaw], c.id);
    gb.ui.toast('Checkpoint' + (c.name ? ': ' + c.name : '')); sfx('ring', 0.6, c.g.position);
    if (!game.save || game.save.auto !== false) saveGame('auto');
    gb.emit('checkpoint', c.id);
  }

  // ---- missions
  const MISSIONS = { all: {}, active: null, giver: [] };
  function defineMission(spec) {
    if (!spec || !spec.id || !Array.isArray(spec.steps)) throw new Error('kit.mission: { id, title, steps: [...] }');
    const m = Object.assign({ title: spec.id }, spec, { state: 'ready', step: 0, t: 0, count: 0, timeLeft: null });
    MISSIONS.all[m.id] = m;
    if (spec.giver) {   // a blue post that starts it when a player walks up to it
      const [x, y, z] = spec.giver;
      const c = checkpoint(x, y, z, { id: 'giver:' + m.id }); c.giverFor = m.id; c.ball.material = new T.MeshStandardMaterial({ color: 0x3d95ff, emissive: 0x0a2a5a });
      SAVE.checkpoints.pop(); MISSIONS.giver.push(c);
    }
    return m;
  }
  function startMission(id) {
    const m = MISSIONS.all[id];
    if (!m) throw new Error('kit.startMission: no mission ' + id);
    if (MISSIONS.active && MISSIONS.active !== m) failMission('Replaced by ' + m.title, true);
    m.state = 'active'; m.step = 0; MISSIONS.active = m;
    gb.ui.toast(m.title); sfx('flag', 1);
    gb.emit('missionStart', m.id);
    if (m.onStart) m.onStart(gb.kit);
    enterStep(m);
  }
  const stepOf = (m) => m.steps[m.step];
  function enterStep(m) {
    const s = stepOf(m);
    m.t = 0; m.count = 0; m.timeLeft = s.time || null;
    if (s.items && gb.items) for (const [type, x, y, z] of s.items) gb.items.placeItem(type, x, y, z);
    if (s.lines) playDialogue(s.lines);
    if (s.onStart) s.onStart(gb.kit);
    gb.emit('missionStep', m.id, m.step);
    renderMission();
  }
  function stepDone(m) {
    const s = stepOf(m);
    if (s.onDone) s.onDone(gb.kit);
    sfx('ring', 0.8);
    m.step++;
    if (m.step >= m.steps.length) {
      m.state = 'done'; MISSIONS.active = null;
      gb.ui.toast(m.title + ': complete!'); sfx('all');
      const P = hero().state; if (P.grounded && !P.act && !hero().creature) P.act = { type: 'emote', name: 'cheer', t: 0 };
      gb.emit('missionDone', m.id);
      if (m.onComplete) m.onComplete(gb.kit);
      renderMission();
      return;
    }
    enterStep(m);
  }
  function failMission(reason, quiet) {
    const m = MISSIONS.active;
    if (!m) return;
    m.state = 'failed'; MISSIONS.active = null;
    if (!quiet) { gb.ui.toast(m.title + ' failed' + (reason ? ': ' + reason : '')); sfx('bonk', 0.6); }
    gb.emit('missionFail', m.id, reason);
    if (m.onFail) m.onFail(gb.kit, reason);
    renderMission();
  }
  const anyPlayer = (fn) => players().some(fn);
  function goalMet(m) {
    const s = stepOf(m), g = s.goal || (s.lines ? { talk: true } : {});
    if (g.reach) { const [x, y, z] = g.reach, r = g.radius || 2; return anyPlayer((c) => Math.hypot(c.state.pos.x - x, c.state.pos.z - z) < r && Math.abs(c.state.pos.y - (y || 0)) < Math.max(2.5, r)); }
    if (g.pickup) return anyPlayer((c) => !!(c.items && c.items.carried.some((i) => i.type === g.pickup)));
    if (g.key) return anyPlayer((c) => !!(c.keys && c.keys.has(g.key)));
    if (g.switch) { const sw = gb.levelkit && gb.levelkit.LK.switches.find((q) => q.id === g.switch); return !!(sw && sw.on === (g.on !== false)); }
    if (g.break) { const B = gb.levelkit && gb.levelkit.LK.breaks.find((q) => q.id === g.break); return !!(B && B.broken); }
    if (g.knock) return m.count >= g.knock;
    if (g.talk) return !DLG.lines.length;
    if (g.check) return !!g.check(gb.kit, m);
    if (g.wait) return m.t >= g.wait;
    return false;
  }
  gb.on('knocked', (c) => { const m = MISSIONS.active; if (m && c.player < 0 && stepOf(m).goal && stepOf(m).goal.knock) m.count++; });

  // ---- dialogue: lines one after another in a subtitle box; 'me' / 'hero' lines also over her head
  const DLG = { lines: [], t: 0 };
  function playDialogue(lines) { DLG.lines = lines.map((l) => (typeof l === 'string' ? { who: '', text: l } : l)); DLG.t = 0; showLine(); }
  function showLine() {
    const l = DLG.lines[0];
    if (!l) { ui.dlg.hidden = true; return; }
    ui.dlg.hidden = false; ui.dlg.innerHTML = (l.who ? '<b>' + l.who + ':</b> ' : '') + l.text;
    if (l.who === 'me' || l.who === 'hero') gb.character.say(hero(), l.text, Math.max(2, l.text.length * 0.06));
  }
  function updateDialogue(dt) {
    if (!DLG.lines.length) return;
    DLG.t += dt;
    const l = DLG.lines[0], dur = l.time || Math.max(2, l.text.length * 0.06);
    if (DLG.t >= dur) { DLG.lines.shift(); DLG.t = 0; showLine(); }
  }

  // ---- triggers: when something happens, do things (data in the game file)
  const TRIG = [], ACTIONS = {};
  function trigger(spec) { const t = Object.assign({ once: true, fired: false, inside: false }, spec); TRIG.push(t); return t; }
  function run(t, why) {
    if (t.once && t.fired) return;
    t.fired = true;
    for (const a of [].concat(t.do || [])) {
      try {
        if (a.toast) gb.ui.toast(a.toast);
        if (a.say) gb.character.say(hero(), a.say);
        if (a.dialogue) playDialogue(a.dialogue);
        if (a.startMission) startMission(a.startMission);
        if (a.setSwitch && gb.kit.setSwitch) gb.kit.setSwitch(a.setSwitch[0], a.setSwitch[1]);
        if (a.unlock && gb.levelkit) { const d = gb.levelkit.LK.doors.find((q) => q.id === a.unlock); if (d) { d.unlocked = true; d.lock = null; } }
        if (a.give && gb.items) gb.items.giveTo(hero(), a.give);
        if (a.teleport) gb.motion.teleport(hero(), a.teleport[0], a.teleport[1], a.teleport[2]);
        if (a.place) gb.place(a.place);
        if (a.sound) sfx(a.sound, 1);
        if (a.emit) gb.emit(a.emit, t);
        for (const [k, fn] of Object.entries(ACTIONS)) if (a[k] !== undefined) fn(a, t);   // actions other kits add (scenes ...)
      } catch (err) { console.error('greybox trigger', err); }
    }
    gb.emit('trigger', t, why);
  }
  const whenIs = (key) => TRIG.filter((t) => t.when && t.when[key] !== undefined);
  gb.on('switch', (id, on) => { for (const t of whenIs('switch')) if (t.when.switch === id && (t.when.on === undefined || t.when.on === on)) run(t); });
  gb.on('missionDone', (id) => { for (const t of whenIs('missionDone')) if (t.when.missionDone === id) run(t); });
  gb.on('missionStart', (id) => { for (const t of whenIs('missionStart')) if (t.when.missionStart === id) run(t); });
  gb.on('break', (id) => { for (const t of whenIs('break')) if (t.when.break === id) run(t); });
  gb.on('key', (name) => { for (const t of whenIs('key')) if (t.when.key === name) run(t); });
  gb.on('checkpoint', (id) => { for (const t of whenIs('checkpoint')) if (t.when.checkpoint === id) run(t); });

  // ---- each frame
  gb.phase('react', (dt) => {
    for (const c of players()) {
      const P = c.state;
      for (const cp of SAVE.checkpoints) if (cp.id !== SAVE.cpId && Math.hypot(P.pos.x - cp.x, P.pos.z - cp.z) < cp.r && Math.abs(P.pos.y - cp.y) < 2) touchCheckpoint(cp);
      for (const g of MISSIONS.giver) {
        const m = MISSIONS.all[g.giverFor];
        g.g.visible = m.state !== 'active' && m.state !== 'done';
        if (g.g.visible && Math.hypot(P.pos.x - g.x, P.pos.z - g.z) < 1.4 && Math.abs(P.pos.y - g.y) < 2 && !MISSIONS.active) startMission(m.id);
      }
    }
    for (const t of whenIs('enter')) {
      const [x0, z0, x1, z1] = t.when.enter, inside = anyPlayer((c) => c.state.pos.x >= x0 && c.state.pos.x <= x1 && c.state.pos.z >= z0 && c.state.pos.z <= z1);
      if (inside && !t.inside) run(t, 'enter');
      t.inside = inside;
    }
    updateDialogue(dt);
    const m = MISSIONS.active;
    if (!m) { ui.panel.hidden = true; ui.mark.style.display = 'none'; return; }
    m.t += dt;
    if (m.timeLeft !== null) { m.timeLeft -= dt; if (m.timeLeft <= 0) { failMission('out of time'); return; } }
    if (goalMet(m)) { stepDone(m); return; }
    renderMission();
    const g = stepOf(m).goal || {}, at = g.reach || g.at;   // the waypoint, pinned to the screen edge when off screen
    if (!at) { ui.mark.style.display = 'none'; return; }
    const v = new T.Vector3(at[0], (at[1] || 0) + 2, at[2]).project(camera);
    let x = (v.x + 1) / 2, y = (1 - v.y) / 2;
    if (v.z > 1) { x = 1 - x; y = 0.92; }
    x = clamp(x, 0.04, 0.96); y = clamp(y, 0.1, 0.96);
    ui.mark.style.display = 'block'; ui.mark.style.left = (x * innerWidth).toFixed(0) + 'px'; ui.mark.style.top = (y * innerHeight).toFixed(0) + 'px';
    const h = hero().state.pos;
    ui.mark.textContent = Math.round(Math.hypot(h.x - at[0], h.z - at[2])) + ' m';
  });
  function renderMission() {
    const m = MISSIONS.active;
    if (!m) { ui.panel.hidden = true; return; }
    const s = stepOf(m), g = s.goal || {};
    ui.panel.hidden = false;
    const extra = g.knock ? ' (' + m.count + ' / ' + g.knock + ')' : '', time = m.timeLeft !== null ? ' · ' + Math.max(0, m.timeLeft).toFixed(0) + ' s' : '';
    ui.panel.innerHTML = '<b>' + m.title + '</b><br>' + (s.text || '') + extra + time;
  }
  const ui = (() => {
    const panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);background:rgba(20,24,29,.78);color:#eef1f4;border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:6px 12px;font-size:13px;line-height:1.35;text-align:center;max-width:min(420px,70vw);z-index:6;pointer-events:none';
    panel.hidden = true; document.body.appendChild(panel);
    const mark = document.createElement('div');
    mark.style.cssText = 'position:fixed;left:0;top:0;transform:translate(-50%,-50%);background:#3d95ff;color:#fff;font:700 11px system-ui,sans-serif;padding:2px 6px;border-radius:6px;box-shadow:0 0 3px #000;pointer-events:none;display:none;z-index:6';
    document.body.appendChild(mark);
    const dlg = document.createElement('div');
    dlg.style.cssText = 'position:fixed;left:50%;bottom:calc(120px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(20,24,29,.85);color:#eef1f4;border-radius:8px;padding:8px 14px;font-size:14px;max-width:min(560px,80vw);z-index:6;pointer-events:none';
    dlg.hidden = true; document.body.appendChild(dlg);
    return { panel, mark, dlg };
  })();
  gb.ui.button('bSave', 'Save', () => { if (saveGame('manual')) gb.ui.toast('Saved'); });
  gb.ui.button('bLoad', 'Load', () => { gb.ui.toast(loadGame('manual') ? 'Loaded' : 'No save yet'); });

  // ---- from the game file
  gb.thing('checkpoint', { label: 'Checkpoint', place: (s) => { const [x, y, z] = s.at || [0, 0, 0]; return checkpoint(x, y, z, s); },
    remove: (c) => { SAVE.checkpoints.splice(SAVE.checkpoints.indexOf(c), 1); gb.render.dispose(c.g); } });
  gb.on('placed', () => {
    for (const m of game.missions || []) defineMission(m);
    for (const t of game.triggers || []) trigger(t);
    for (const t of whenIs('start')) run(t, 'start');
  });
  const AREAS = [];
  function areaTrigger(area, onEnter, onLeave, show) {
    const A = Object.assign({ y0: -Infinity, y1: Infinity }, area, { onEnter, onLeave, inside: false });
    if (show) {
      const y = 0.03, pts = [[A.x0, A.z0], [A.x1, A.z0], [A.x1, A.z1], [A.x0, A.z1], [A.x0, A.z0]].map((q) => new T.Vector3(q[0], y, q[1]));
      A.line = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xffb020 })); A.line.userData.noBatch = true; scene.add(A.line);
    }
    AREAS.push(A);
    return { remove: () => { const i = AREAS.indexOf(A); if (i >= 0) AREAS.splice(i, 1); if (A.line) gb.render.dispose(A.line); } };
  }
  gb.phase('react', () => {
    for (const A of AREAS) {
      const who = players().find((c) => { const p = c.riding ? c.riding.creature.pos : c.state.pos; return p.x >= A.x0 && p.x <= A.x1 && p.z >= A.z0 && p.z <= A.z1 && p.y >= A.y0 && p.y <= A.y1; });
      if (who && !A.inside && A.onEnter) A.onEnter(gb.kit, who);
      if (!who && A.inside && A.onLeave) A.onLeave(gb.kit);
      A.inside = !!who;
    }
  });
  // The game file's missions and triggers again, after an editor changed them (progress starts over).
  function reload() {
    if (MISSIONS.active) failMission('', true);
    for (const g of MISSIONS.giver) gb.render.dispose(g.g);
    MISSIONS.giver.length = 0;
    for (const k of Object.keys(MISSIONS.all)) delete MISSIONS.all[k];
    TRIG.length = 0; DLG.lines = []; showLine();
    for (const m of game.missions || []) defineMission(JSON.parse(JSON.stringify(m)));
    for (const t of game.triggers || []) trigger(JSON.parse(JSON.stringify(t)));
    renderMission();
  }

  return { SAVE, MISSIONS, TRIG, saveGame, loadGame, readSave, checkpoint, defineMission, startMission, failMission, playDialogue, trigger, reload, runTrigger: (t, why) => run(t, why), action: (name, fn) => { ACTIONS[name] = fn; },
    kit: {
      save: (slot) => saveGame(slot), load: (slot) => loadGame(slot), hasSave: (slot) => !!readSave(slot),
      clearSave: (slot) => { try { for (const x of ['', '~prev', '~day']) localStorage.removeItem(SAVE.key(slot) + x); } catch (err) { /* storage blocked */ } },
      saveBackups: (slot) => { const k = SAVE.key(slot), r = (x) => { try { return localStorage.getItem(k + x); } catch (err) { return null; } }; const d = r('~day'); return { now: good(r('')), prev: good(r('~prev')), day: d ? JSON.parse(d).day : null }; },
      get data() { return SAVE.data; }, set data(v) { SAVE.data = v || {}; },
      checkpoint: (x, y, z, opts) => checkpoint(x, y, z, opts),
      mission: (spec) => defineMission(spec), startMission: (id) => startMission(id), failMission: (reason) => failMission(reason),
      missionState: (id) => { const m = MISSIONS.all[id]; return m ? { state: m.state, step: m.step, title: m.title } : null; },
      activeMission: () => MISSIONS.active ? MISSIONS.active.id : null, dialogue: (lines) => playDialogue(lines),
      // kit.trigger(spec) a data trigger; or v22's kit.trigger(area, onEnter, onLeave, show): code called when a player
      // walks into an area { x0, x1, z0, z1, y0?, y1? } and out of it (show: draw its outline on the ground)
      trigger: (spec, onEnter, onLeave, show) => (spec && spec.x0 !== undefined ? areaTrigger(spec, onEnter, onLeave, show) : trigger(spec)), reloadStory: () => reload()
    } };
});
