/* PLAYMODE: the game as players get it, not as it is built. Opt-in: "modules": { "playmode": true }.
   Hides the engine's building tools (Edit, Story, Scenes, Replay, Generate, Area, Character, Tune, Check game, Play
   data, Studio, Dialogue editor, Pose mode, Play as ...) from the menu, the keyboard and the controller, hides the frame
   counter, and shows a round touch button only while its action can be used right now (Transform only when there is a
   shape to take, Tail only with a tail); pinned top buttons likewise (Shift once a shift is earned). A game can hide more of its own and keep any tool it wants:
   "playmode": { "hide": ["power", "lock"], "keep": ["reset"], "stats": false }
   Names are action names (kit.bindings() lists them) or menu button ids (bTune, bBuilder ...).
   kit.playmode() -> { hidden: [names], pad: [round buttons showing now] }, kit.playmode(false) brings the tools back
   (until the page is opened again). */
GB.module('playmode', { needs: ['ui', 'input'], on: false }, (gb) => {
  const CFG = Object.assign({ hide: [], keep: [], stats: false }, gb.config.playmode || {});
  const TOOLS = ['edit', 'story', 'scenes', 'record', 'ghost', 'watch', 'generate', 'areagen', 'builder', 'checkGame', 'talkEditor',
    'studioHome', 'playData', 'perfCheck', 'jointNames', 'playAs', 'trail', 'stilts', 'pose', 'poseZm', 'poseZp', 'poseFine',
    'sideStyle', 'modelView', 'skinView', 'bigTail', 'online', 'flop', 'editDelete', 'editUndo', 'editUp', 'editDown',
    'bTune', 'bImport', 'bView', 'bPose', 'bBuilder', 'bPlayers', 'bQuality'];
  const keep = new Set(CFG.keep);
  if (gb.config.modules && gb.config.modules.online) keep.add('online');
  const HIDE = new Set(TOOLS.concat(CFG.hide).filter((n) => !keep.has(n)));
  const savedKeys = {};
  let on = true, silenced = false;
  function silence() {   // no key, controller button or hold reaches a hidden action
    for (const b of gb.input.bindings()) if (HIDE.has(b.name) && !savedKeys[b.name]) {
      savedKeys[b.name] = { keys: b.keys, pad: b.pad, padHold: b.padHold };
      gb.input.rebind(b.name, { keys: [], pad: null, padHold: null });
    }
  }
  function restore() { for (const n in savedKeys) gb.input.rebind(n, savedKeys[n]); for (const n in savedKeys) delete savedKeys[n]; }
  const el = (id) => document.getElementById(id);
  const padShown = [];
  gb.phase('ui', () => {
    if (!on) return;
    if (!silenced) { silence(); silenced = true; }
    for (const n of HIDE) { const b = el(n.startsWith('b') && el(n) ? n : 'b-' + n); if (b && b.style.display !== 'none') b.style.display = 'none'; }
    const st = el('stats'); if (st && !CFG.stats) st.style.display = 'none';
    padShown.length = 0;
    for (const name of gb.input.actions()) {
      const info = gb.input.actionInfo(name); if (!info || !info.touch) continue;
      const b = el('b-' + name); if (!b) continue;
      if (info.touch.menu) {   // pinned top buttons (Transform, Shift ...) only once they do something; Pause always
        if (info.touch.pin && name !== 'pause') { const off = HIDE.has(name) || !info.live; if (b.hidden !== off) b.hidden = off; }
        continue;
      }
      const show = !HIDE.has(name) && info.live;
      if (b.hidden === show) b.hidden = !show;
      if (show) padShown.push(name);
    }
  });
  setTimeout(silence, 0);
  function switchTools(v) {
    on = v !== false;
    if (on) silence();
    else {
      restore();
      for (const n of HIDE) { const b = el(n) || el('b-' + n); if (b) { b.style.display = ''; b.hidden = false; } }
      const st = el('stats'); if (st) st.style.display = '';
    }
  }
  return { kit: { playmode: (v) => { if (v !== undefined) switchTools(v); return { on, hidden: [...HIDE], pad: padShown.slice() }; } } };
});
