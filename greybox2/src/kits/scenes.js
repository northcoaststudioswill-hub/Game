/* SCENES: camera shots and character moves played as short cutscenes, for intros and story beats (the "Camera and
   cutscenes" card). A scene is data in the game file:

     "scenes": { "intro": { "shots": [
       { "cam": [x, y, z], "look": [x, y, z], "time": 3, "lines": [{ "who": "Radio", "text": "..." }],
         "moves": [{ "who": "Guard", "to": [x, z], "run": false }], "emote": { "who": "me", "name": "wave" } } ] } }

   Each shot holds its camera for `time` seconds, easing from the last one; its lines play as dialogue, its moves send
   characters (by name, or "me") walking, and its emote plays. While a scene plays, players' controls wait and black
   bars frame the picture; Skip (or Escape) ends it. kit.playScene('intro'); a trigger can do { "scene": "intro" } and
   wait for { "sceneDone": "intro" }.
   Making one: Scenes (the menu button, or F4) opens the scene sheet: New scene, then for each shot stand the camera
   where you want it (in Edit it orbits the cursor) and press Add shot here; add lines, and Move: pick who and
   it walks to the cursor. Play tries it from the start. */
GB.module('scenes', { needs: ['render', 'ui', 'input', 'camera', 'character', 'hero'], uses: ['missions', 'editor'] }, (gb) => {
  const game = gb.game, { camera } = gb.render;
  game.scenes = game.scenes || {};
  const SC = { on: null, shot: 0, t: 0, from: null, moving: [], saved: [] };
  // ---- the letterbox
  const bars = ['top', 'bottom'].map((side) => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:0;right:0;' + side + ':0;height:0;background:#000;z-index:15;transition:height .4s;pointer-events:none';
    document.body.appendChild(el); return el;
  });
  const skip = document.createElement('button');
  skip.type = 'button'; skip.textContent = 'Skip'; skip.hidden = true;
  skip.style.cssText = 'position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:16';
  document.body.appendChild(skip); gb.ui.tap(skip, () => stop(true));
  const named = (who) => who === 'me' || who === 'hero' ? gb.hero.hero : gb.character.ALL.find((c) => c.name === who);
  function play(name) {
    const s = game.scenes[name];
    if (!s || !s.shots || !s.shots.length) { gb.ui.toast('No scene ' + name); return false; }
    if (SC.on) stop(true);
    SC.on = name; SC.shot = -1; SC.t = 0;
    SC.from = { pos: camera.position.clone(), look: gb.camera.cam.target.clone() };
    for (const c of gb.character.ALL) if (c.player >= 0) { SC.saved.push([c, c.brain]); c.brain = (q) => { q.intent.world = true; q.intent.wx = q.intent.wz = 0; q.intent.jump = false; }; }
    bars.forEach((b) => { b.style.height = '11vh'; }); skip.hidden = false;
    document.body.classList.add('scene');
    nextShot();
    gb.emit('sceneStart', name);
    return true;
  }
  function nextShot() {
    const s = game.scenes[SC.on];
    if (SC.shot >= 0) { const cur = s.shots[SC.shot]; SC.from = { pos: new T.Vector3(...cur.cam), look: new T.Vector3(...cur.look) }; }
    SC.shot++; SC.t = 0;
    if (SC.shot >= s.shots.length) return stop(false);
    const sh = s.shots[SC.shot];
    if (sh.lines && gb.missions) gb.missions.playDialogue(sh.lines);
    for (const m of sh.moves || []) {
      const c = named(m.who); if (!c) continue;
      const own = SC.moving.find((q) => q[0] === c);
      if (!own) SC.moving.push([c, c.brain]);
      const [tx, tz] = m.to, run = !!m.run;
      c.brain = (q) => { const P = q.state, dx = tx - P.pos.x, dz = tz - P.pos.z, d = Math.hypot(dx, dz); q.intent.world = true; q.intent.jump = false; if (d < 0.35) { q.intent.wx = q.intent.wz = 0; return; } const k = Math.min(1, d) * (run ? 1 : 0.4) / d; q.intent.wx = dx * k; q.intent.wz = dz * k; q.intent.sprint = run && d > 3; };
    }
    if (sh.emote) { const c = named(sh.emote.who || 'me'); if (c && c.state && !c.creature) c.state.act = { type: 'emote', name: sh.emote.name, t: 0 }; }
  }
  function stop(skipped) {
    const name = SC.on; if (!name) return;
    SC.on = null;
    for (const [c, b] of SC.saved) c.brain = b;
    for (const [c, b] of SC.moving) c.brain = b;
    SC.saved = []; SC.moving = [];
    bars.forEach((b) => { b.style.height = '0'; }); skip.hidden = true;
    document.body.classList.remove('scene');
    if (skipped && gb.missions) gb.missions.playDialogue([]);
    gb.emit('sceneDone', name, skipped);
  }
  const ease = (k) => k * k * (3 - 2 * k);
  const camPos = new T.Vector3(), camLook = new T.Vector3();
  gb.phase('think', (dt) => {
    if (!SC.on) return;
    const sh = game.scenes[SC.on].shots[SC.shot];
    SC.t += dt;
    if (SC.t >= (sh.time || 3)) nextShot();
  });
  // The camera: after the orbit camera has placed itself, a scene takes over.
  gb.render.beforeDraw(() => {
    if (!SC.on) return;
    const sh = game.scenes[SC.on].shots[SC.shot]; if (!sh) return;
    const k = ease(clamp(SC.t / Math.min(1.2, (sh.time || 3) * 0.6), 0, 1));
    camPos.copy(SC.from.pos).lerp(camLook.set(...sh.cam), k);
    const look = SC.from.look.clone().lerp(new T.Vector3(...sh.look), k);
    camera.position.copy(camPos); camera.lookAt(look); camera.updateMatrixWorld();
  });
  gb.input.action('sceneSkip', { keys: ['Escape'], pad: 1, players: 'one', when: () => !!SC.on });
  gb.phase('input', () => { if (SC.on && gb.input.one.pressed('sceneSkip')) stop(true); });
  if (gb.missions) {   // triggers: do { scene: 'name' }, and when { sceneDone: 'name' }
    gb.on('sceneDone', (name) => { for (const t of gb.missions.TRIG) if (t.when && t.when.sceneDone === name && !(t.once && t.fired)) gb.missions.runTrigger(t); });
    gb.missions.action('scene', (a) => play(a.scene));
  }

  // ---- the scene sheet
  const panel = gb.ui.sheet('scenesheet', 'Scenes', () => render(), { top: true });
  let cur = null;
  const esc = (v) => String(v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const where = () => (gb.kit.editing && gb.kit.editing() ? gb.kit.editCursor() : gb.hero.hero.state.pos);
  const r1 = (v) => Math.round(v * 10) / 10;
  function render() {
    const names = Object.keys(game.scenes), h = [];
    if (!cur || !game.scenes[cur]) cur = names[0] || null;
    h.push('<div class="row">' + names.map((n) => '<button type="button" data-a="pick" data-n="' + esc(n) + '" class="' + (n === cur ? 'on' : '') + '">' + esc(n) + '</button>').join('') + '<button type="button" data-a="new">New scene</button></div>');
    if (cur) {
      const s = game.scenes[cur];
      s.shots.forEach((sh, i) => {
        h.push('<div class="row">Shot ' + (i + 1) + ' <input type="text" data-i="' + i + '" data-f="time" value="' + esc(sh.time || 3) + '" style="width:44px"> s');
        h.push('<button type="button" data-a="view" data-i="' + i + '">View</button><button type="button" data-a="retake" data-i="' + i + '">Retake</button><button type="button" data-a="move" data-i="' + i + '">Move ' + esc((sh.moves || []).length) + '</button><button type="button" data-a="del" data-i="' + i + '">✕</button></div>');
        h.push('<textarea data-i="' + i + '" data-f="lines" placeholder="Lines in this shot: Radio: Here they come" style="height:36px">' + esc((sh.lines || []).map((l) => (l.who ? l.who + ': ' : '') + l.text).join('\n')) + '</textarea>');
      });
      h.push('<div class="row"><button type="button" data-a="shot">Add shot here</button><select data-f="who">' + gb.character.ALL.filter((c) => !c.off).map((c) => '<option>' + esc(c === gb.hero.hero ? 'me' : c.name) + '</option>').join('') + '</select><button type="button" data-a="play">Play</button><button type="button" data-a="delScene">Delete scene</button></div>');
      h.push('<p class="note">Add shot here keeps the camera as it is now. Move sends the chosen character to ' + (gb.kit.editing && gb.kit.editing() ? 'the cursor' : 'where you stand') + ' in that shot.</p>');
    }
    panel.body.innerHTML = h.join('');
  }
  panel.body.addEventListener('change', (e) => {
    const el = e.target, i = +el.dataset.i, s = cur && game.scenes[cur]; if (!s || isNaN(i)) return;
    if (el.dataset.f === 'time') s.shots[i].time = Math.max(0.5, +el.value || 3);
    if (el.dataset.f === 'lines') { const l = el.value.split('\n').map((q) => q.trim()).filter(Boolean).map((q) => { const m = q.match(/^([^:]{1,24}):\s*(.+)$/); return m ? { who: m[1].trim(), text: m[2] } : { who: '', text: q }; }); if (l.length) s.shots[i].lines = l; else delete s.shots[i].lines; }
  });
  const shotHere = () => { camera.updateMatrixWorld(); const t = gb.camera.cam.target; return { cam: camera.position.toArray().map(r1), look: [r1(t.x), r1(t.y), r1(t.z)], time: 3 }; };
  gb.ui.tap(panel.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a, i = +el.dataset.i, s = cur && game.scenes[cur];
    if (a === 'new') { let n = 1; while (game.scenes['scene' + n]) n++; cur = 'scene' + n; game.scenes[cur] = { shots: [] }; }
    if (a === 'pick') cur = el.dataset.n;
    if (a === 'shot' && s) s.shots.push(shotHere());
    if (a === 'retake' && s) Object.assign(s.shots[i], shotHere(), { time: s.shots[i].time });
    if (a === 'view' && s) { const sh = s.shots[i]; camera.position.set(...sh.cam); camera.lookAt(new T.Vector3(...sh.look)); }
    if (a === 'del' && s) s.shots.splice(i, 1);
    if (a === 'move' && s) { const who = panel.body.querySelector('[data-f=who]').value, p = where(); s.shots[i].moves = (s.shots[i].moves || []).filter((m) => m.who !== who).concat([{ who, to: [r1(p.x), r1(p.z)] }]); gb.ui.toast(who + ' walks there in shot ' + (i + 1)); }
    if (a === 'play' && s) { if (gb.kit.editing && gb.kit.editing()) gb.kit.edit(false); panel.close(); play(cur); return; }
    if (a === 'delScene' && s) { delete game.scenes[cur]; cur = null; }
    render();
  });
  gb.input.action('scenes', { keys: ['F4'], hint: 'scene maker', players: 'one', touch: { label: 'Scenes', menu: true } });
  gb.phase('ui', () => { if (gb.input.one.pressed('scenes')) panel.toggle(); });
  return { SC, play, stop,
    kit: { playScene: (name) => play(name), stopScene: () => stop(true), scenePlaying: () => SC.on, sceneShot: () => (SC.on ? SC.shot : -1), scenes: (open) => { if (open === false) panel.close(); else panel.open(); } } };
});
