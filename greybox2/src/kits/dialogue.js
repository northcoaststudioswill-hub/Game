/* DIALOGUE: characters to talk to, with branching choices, conditions and memory.

   Game file:
     "dialogues": { "smith": { "start": "hello", "nodes": {
        "hello": { "who": "Smith", "text": "Need a blade?", "choices": [
           { "text": "Show me your wares.", "do": [{ "openShop": "Forge" }] },
           { "text": "Any work going?", "goto": "work", "if": { "quest": "rats", "state": "hidden" } },
           { "text": "How are the rats?", "goto": "rats", "if": { "quest": "rats", "state": "active" } },
           { "text": "Bye." } ] },
        "work": { "text": "Rats in my cellar. Clear them and the next blade is free.", "do": [{ "startQuest": "rats" }] },
        "rats": { "text": "Still squeaking down there." } } } }
     { "type": "npc", "at": [x, y, z], "yaw": 0, "name": "Smith", "design": "smith" (a cast design) or "look": {...}, "dialogue": "smith",
       "brain": "idle" | "wander", "color": "#c97b3a" }

   A node has who (default the speaker's name), text, then choices (each with text, goto, if, do), or next (a node to go
   on to), or nothing (the talk ends). `if` (on a node's choices, or a node's "if" to skip it): { "quest", "state" },
   { "flag" }, { "notFlag" }, { "money" } (at least), { "good": "herb", "n": 2 }, { "item" }, { "seen": "nodeId" },
   { "notSeen" }. `do` takes any trigger action (toast, give, startMission, setSwitch ...) and also startQuest,
   completeQuest, questFlag, setFlag, clearFlag, giveGood ([name, n]), money (n; negative takes), openShop, heal, talk.
   Talking (E / X / USE near the speaker): the world holds still, the box shows the speaker's portrait, name and the line
   typing out; tap or press to go on; choices by tap, number keys or up/down and A. What was said and the flags are kept
   in the save. Menu > Dialogue (F11 on keyboards) edits dialogues on the phone and tests them.
   kit.talk(id, speaker), kit.dialogueFlag(name, on), kit.dialogueSeen(id, node), kit.npc(spec). Events: 'talkStart' (id),
   'talkLine' (id, node), 'talkEnd' (id). */
GB.module('dialogue', { needs: ['ui', 'input', 'character', 'hero', 'motion', 'interact', 'sound', 'camera'], uses: ['missions', 'quests', 'economy', 'items', 'cast', 'looks', 'health', 'portraits'] }, (gb) => {
  const game = gb.game, I = gb.input, { sfx } = gb.sound;
  game.dialogues = game.dialogues || {};
  const mem = () => { if (!gb.missions) return MEM; const D = gb.missions.SAVE.data; return D.dialogue || (D.dialogue = { flags: {}, seen: {} }); };
  const MEM = { flags: {}, seen: {} };
  // ---- conditions and actions
  function ok(cond) {
    if (!cond) return true;
    if (Array.isArray(cond)) return cond.every(ok);
    const M = mem(), h = gb.hero.hero;
    if (cond.quest) { const q = gb.kit.quests ? gb.kit.quests().find((x) => x.id === cond.quest) : null; const st = q ? q.state : 'hidden'; if (st !== (cond.state || 'done')) return false; }
    if (cond.flag && !M.flags[cond.flag]) return false;
    if (cond.notFlag && M.flags[cond.notFlag]) return false;
    if (cond.money !== undefined && !(gb.kit.money && gb.kit.money() >= cond.money)) return false;
    if (cond.good && !(gb.kit.hasGood && gb.kit.hasGood(cond.good, cond.n || 1))) return false;
    if (cond.item && !(gb.kit.inventory && gb.kit.inventory(h).includes(cond.item))) return false;
    if (cond.seen && !M.seen[(cond.dialogue || TALK.id) + ':' + cond.seen]) return false;
    if (cond.notSeen && M.seen[(cond.dialogue || TALK.id) + ':' + cond.notSeen]) return false;
    return true;
  }
  const OWN = {
    startQuest: (v) => gb.kit.startQuest && gb.kit.startQuest(v), completeQuest: (v) => gb.kit.completeQuest && gb.kit.completeQuest(v),
    questFlag: (v) => gb.kit.questFlag && gb.kit.questFlag(v), setFlag: (v) => { mem().flags[v] = true; }, clearFlag: (v) => { delete mem().flags[v]; },
    giveGood: (v) => gb.kit.giveGood && gb.kit.giveGood(v[0], v[1] || 1), money: (v) => { if (!gb.kit.earn) return; if (v >= 0) gb.kit.earn(v); else gb.kit.spend(-v); },
    openShop: (v) => { end(); if (gb.kit.openShop) gb.kit.openShop(v); }, heal: (v) => gb.kit.heal && gb.kit.heal(null, v === true ? undefined : v), talk: (v) => talk(v)
  };
  function act(list) {
    for (const a of [].concat(list || [])) {
      let rest = null;
      for (const [k, v] of Object.entries(a)) { if (OWN[k]) OWN[k](v); else (rest = rest || {})[k] = v; }
      if (rest && gb.missions) gb.missions.runTrigger({ do: [rest], once: false }, 'dialogue');
    }
  }
  if (gb.missions) for (const [k, fn] of Object.entries(OWN)) gb.missions.action(k, (a) => fn(a[k]));   // triggers can use them too
  // ---- the box
  const css = document.createElement('style');
  css.textContent = `
  #talk { position: fixed; z-index: 12; left: 50%; transform: translateX(-50%); bottom: calc(18px + env(safe-area-inset-bottom, 0px)); width: min(680px, calc(100% - 24px));
    display: grid; grid-template-columns: 64px 1fr; gap: 12px; background: rgba(18,21,26,.94); color: #eef1f4; border: 1px solid rgba(255,255,255,.14); border-radius: 14px;
    padding: 12px 14px; font: 15px/1.45 system-ui, -apple-system, sans-serif; box-shadow: 0 8px 30px rgba(0,0,0,.45); }
  #talk .pf { width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font: 800 24px system-ui, sans-serif; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.5); }
  #talk b { display: block; color: #ffb020; font-size: 14px; margin-bottom: 2px; }
  #talk .tx { min-height: 2.9em; }
  #talk .ch { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
  #talk .ch button { text-align: left; font: 600 14px system-ui, sans-serif; color: #eef1f4; background: #262c34; border: 1px solid #3a424c; border-radius: 9px; padding: 9px 12px; cursor: pointer; }
  #talk .ch button.sel, #talk .ch button:hover { border-color: #ffb020; background: #2f3640; }
  #talk .more { position: absolute; right: 14px; bottom: 8px; font-size: 12px; opacity: .6; }
  body.talking #touch, body.talking #side .sb, body.talking #prompt { display: none !important; }
  @media (max-height: 500px) { #talk { bottom: 8px; grid-template-columns: 48px 1fr; padding: 8px 12px; font-size: 14px; } #talk .pf { width: 48px; height: 48px; font-size: 18px; } #talk .ch button { padding: 6px 10px; } }`;
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'talk'; box.hidden = true; box.setAttribute('role', 'dialog');
  box.innerHTML = '<div class="pf"></div><div><b></b><div class="tx"></div><div class="ch"></div></div><span class="more">▼</span>';
  document.body.appendChild(box);
  const TALK = { id: null, node: null, speaker: null, shown: 0, full: '', choices: [], sel: 0, cooldown: 0 };
  const esc = (v) => String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const colorOf = (sp) => (sp && (sp.color || (sp.look && sp.look.colors && sp.look.colors.top))) || '#5d6b7a';
  function talk(id, speaker) {
    const D = game.dialogues[id]; if (!D) { console.warn('greybox: no dialogue ' + id); return false; }
    TALK.id = id; TALK.speaker = speaker || null;
    gb.freeze('dialogue', true); document.body.classList.add('talking');
    if (speaker && speaker.c && gb.hero.hero) {   // face each other
      const a = gb.hero.hero.state.pos, b = speaker.c.state.pos;
      speaker.c.state.yaw = Math.atan2(a.x - b.x, a.z - b.z); gb.hero.hero.state.yaw = Math.atan2(b.x - a.x, b.z - a.z);
    }
    if (speaker && speaker.c && gb.hero.hero) {   // the camera from the side, both in view
      const a = gb.hero.hero.state.pos, b = speaker.c.state.pos;
      TALK.view = { x: (a.x + b.x) / 2, y: Math.max(a.y, b.y) + (innerHeight < 560 ? 0.2 : 1.1), z: (a.z + b.z) / 2, dist: Math.max(2.6, a.distanceTo(b) * 1.6 + 1.2) };
      TALK.keepYaw = gb.camera.cam.yaw; gb.camera.cam.yaw = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2 + 0.35;
    } else TALK.view = null;
    gb.emit('talkStart', id);
    go(D.start || Object.keys(D.nodes || {})[0]);
    return true;
  }
  function go(nodeId) {
    const D = game.dialogues[TALK.id], n = D && D.nodes && D.nodes[nodeId];
    if (!n) return end();
    if (n.if && !ok(n.if)) return go(n.else || n.next);
    TALK.node = nodeId; mem().seen[TALK.id + ':' + nodeId] = true;
    act(n.do);
    if (!TALK.id) return;   // an action ended the talk (a shop opened)
    const who = n.who || (TALK.speaker && TALK.speaker.name) || '';
    box.hidden = false;
    const pf = box.querySelector('.pf'); pf.style.background = who === 'me' || who === 'hero' ? '#3d6fb0' : colorOf(TALK.speaker); pf.textContent = (who === 'me' || who === 'hero' ? 'You' : who).slice(0, who.length > 3 ? 1 : 3).toUpperCase();
    if (gb.portraits) {   // a pixel face for whoever speaks (kits/portraits), coloured from their look where there is one
      const me_ = who === 'me' || who === 'hero', sp = TALK.speaker, c = me_ ? gb.hero.hero : sp && sp.c, L = c && c.look && c.look.colors ? c.look.colors : (c && c.bodyCfg && c.bodyCfg.look && c.bodyCfg.look.colors) || null;
      const o = {}; if (L && typeof L.skin === 'string' && L.skin[0] === '#') o.skin = L.skin; if (L && typeof L.top === 'string' && L.top[0] === '#') o.shirt = L.top; else if (!me_ && sp && sp.color) o.shirt = sp.color;
      const url = gb.portraits.portrait(me_ ? 'hero' : (n.who ? n.who : (sp && (sp.seed || sp.name)) || who), o);
      if (url) { pf.style.background = 'center / cover no-repeat url(' + url + ')'; pf.style.imageRendering = 'pixelated'; pf.textContent = ''; }
    }
    box.querySelector('b').textContent = who === 'me' || who === 'hero' ? 'You' : who;
    TALK.full = String(n.text || ''); TALK.shown = 0; TALK.choices = (n.choices || []).filter((c) => ok(c.if)); TALK.sel = 0; TALK.cooldown = 0.15;
    box.querySelector('.tx').textContent = ''; box.querySelector('.ch').innerHTML = '';
    sfx('click', 0.4);
    gb.emit('talkLine', TALK.id, nodeId);
  }
  function showChoices() {
    box.querySelector('.ch').innerHTML = TALK.choices.map((c, i) => '<button type="button" data-c="' + i + '"' + (i === TALK.sel ? ' class="sel"' : '') + '>' + (TALK.choices.length > 1 ? (i + 1) + '. ' : '') + esc(c.text) + '</button>').join('');
  }
  function advance() {
    if (!TALK.id || TALK.cooldown > 0) return;
    if (TALK.shown < TALK.full.length) { TALK.shown = TALK.full.length; return; }
    if (TALK.choices.length) return choose(TALK.sel);
    const n = game.dialogues[TALK.id].nodes[TALK.node];
    if (n.next) go(n.next); else end();
  }
  function choose(i) {
    const c = TALK.choices[i]; if (!c || TALK.cooldown > 0) return;
    act(c.do);
    if (!TALK.id) return;
    if (c.goto) go(c.goto); else end();
  }
  function end() {
    if (!TALK.id) return;
    if (TALK.view) { TALK.view = null; gb.camera.cam.yaw = TALK.keepYaw; }
    const id = TALK.id; TALK.id = null; box.hidden = true;
    gb.freeze('dialogue', false); document.body.classList.remove('talking');
    gb.emit('talkEnd', id);
  }
  gb.camera.focus('talk', () => (TALK.id && TALK.view ? Object.assign({ follow: 6 }, TALK.view) : null), 60);
  gb.ui.tap(box, (e) => { const b = e.target.closest('[data-c]'); if (b) choose(+b.dataset.c); else advance(); });
  I.action('talkNext', { keys: ['Space', 'Enter', 'KeyE'], pad: 0, players: 'one', priority: 5, when: () => !!TALK.id });
  I.action('talkUp', { keys: ['ArrowUp', 'KeyW'], pad: 12, players: 'one', priority: 5, when: () => !!TALK.id });
  I.action('talkDown', { keys: ['ArrowDown', 'KeyS'], pad: 13, players: 'one', priority: 5, when: () => !!TALK.id });
  I.action('talkBack', { keys: ['Escape'], pad: 1, players: 'one', priority: 5, when: () => !!TALK.id });
  window.addEventListener('keydown', (e) => { if (TALK.id && /^Digit[1-9]$/.test(e.code)) { const i = +e.code.slice(5) - 1; if (TALK.shown >= TALK.full.length && TALK.choices[i]) { e.preventDefault(); choose(i); } } });
  gb.phase('ui', (dt) => {
    if (!TALK.id) return;
    TALK.cooldown -= dt;
    const p = I.one;
    if (TALK.shown < TALK.full.length) {
      TALK.shown = Math.min(TALK.full.length, TALK.shown + dt * 55);
      box.querySelector('.tx').textContent = TALK.full.slice(0, Math.floor(TALK.shown));
      if (TALK.shown >= TALK.full.length && TALK.choices.length) showChoices();
    }
    box.querySelector('.more').style.display = TALK.shown >= TALK.full.length && !TALK.choices.length ? '' : 'none';
    if (p.pressed('talkUp') && TALK.choices.length) { TALK.sel = (TALK.sel + TALK.choices.length - 1) % TALK.choices.length; showChoices(); }
    if (p.pressed('talkDown') && TALK.choices.length) { TALK.sel = (TALK.sel + 1) % TALK.choices.length; showChoices(); }
    if (p.pressed('talkNext')) advance();
    if (p.pressed('talkBack') && !TALK.choices.length) end();
  });
  // ---- speakers in the world
  const NPCS = [];
  function npc(spec) {
    const at = spec.at || [0, 0, 0];
    let c = null;
    if (gb.cast) c = gb.cast.spawn(Object.assign({ brain: spec.brain || 'idle' }, spec, { at }));
    if (c && spec.look && gb.kit.applyLook) gb.kit.applyLook(c, spec.look);
    const sp = { spec, c, name: spec.name || (c && c.name) || 'Someone', color: spec.color, look: spec.look, dialogue: spec.dialogue };
    sp.it = gb.interact.add({ name: 'talk:' + sp.name, pos: () => (c ? { x: c.state.pos.x, y: c.state.pos.y + 1, z: c.state.pos.z } : { x: at[0], y: at[1] + 1, z: at[2] }), radius: 2,
      prompt: () => 'Talk to ' + sp.name, when: () => !TALK.id && !!game.dialogues[sp.dialogue], priority: 2, use: (h) => { if (h.player === 0) talk(sp.dialogue, sp); } });
    NPCS.push(sp);
    return sp;
  }
  gb.thing('npc', { label: 'Talker', place: (s) => npc(s), remove: (sp) => { gb.interact.remove(sp.it); if (sp.c) gb.character.remove(sp.c); const i = NPCS.indexOf(sp); if (i >= 0) NPCS.splice(i, 1); } });

  // ---- the phone editor: nodes, lines and choices
  const sheet = gb.ui.sheet('talkSheet', 'Dialogue', () => renderEd(), { side: true });
  const ED = { id: null, node: null };
  function renderEd() {
    const ids = Object.keys(game.dialogues);
    if (!ED.id || !game.dialogues[ED.id]) ED.id = ids[0] || null;
    const h = ['<div class="row">' + ids.map((i) => '<button type="button" data-e="pick" data-v="' + esc(i) + '"' + (i === ED.id ? ' class="on"' : '') + '>' + esc(i) + '</button>').join('') + '<button type="button" data-e="new">New dialogue</button></div>'];
    const D = ED.id && game.dialogues[ED.id];
    if (D) {
      D.nodes = D.nodes || {};
      const nodes = Object.keys(D.nodes);
      if (!ED.node || !D.nodes[ED.node]) ED.node = D.start || nodes[0] || null;
      h.push('<div class="row">' + nodes.map((n) => '<button type="button" data-e="node" data-v="' + esc(n) + '"' + (n === ED.node ? ' class="on"' : '') + '>' + (n === D.start ? '▶ ' : '') + esc(n) + '</button>').join('') + '<button type="button" data-e="addNode">Add line</button></div>');
      const n = ED.node && D.nodes[ED.node];
      if (n) {
        h.push('<div class="tslider"><span>Who</span><input type="text" data-f="who" value="' + esc(n.who || '') + '" placeholder="the speaker" style="grid-column: span 2"></div>');
        h.push('<textarea data-f="text" rows="3" placeholder="What they say">' + esc(n.text || '') + '</textarea>');
        h.push('<h2>Choices</h2>');
        (n.choices || []).forEach((c, i) => h.push('<div class="row"><input type="text" data-c="' + i + '" data-f="ctext" value="' + esc(c.text) + '" style="flex:1"><select data-c="' + i + '" data-f="goto"><option value="">(end)</option>' +
          nodes.map((q) => '<option' + (c.goto === q ? ' selected' : '') + '>' + esc(q) + '</option>').join('') + '</select><button type="button" data-e="delChoice" data-v="' + i + '">✕</button></div>' +
          '<input type="text" data-c="' + i + '" data-f="cdo" value="' + esc(c.do ? JSON.stringify(c.do) : '') + '" placeholder=\'does: [{"startQuest":"rats"}]\' style="width:100%;margin-bottom:6px">'));
        h.push('<div class="row"><button type="button" data-e="addChoice">Add choice</button><button type="button" data-e="start">Start here</button><button type="button" data-e="delNode">Delete line</button><button type="button" data-e="test">Test</button></div>');
        h.push('<p class="note">No choices: the talk goes on to "next" or ends. Choices can do things: startQuest, giveGood, money, openShop, setFlag and every trigger action.</p>');
      }
    }
    sheet.body.innerHTML = h.join('');
  }
  sheet.body.addEventListener('change', (e) => {
    const el = e.target, D = ED.id && game.dialogues[ED.id], n = D && D.nodes[ED.node]; if (!n) return;
    const f = el.dataset.f, ci = +el.dataset.c, c = n.choices && n.choices[ci];
    if (f === 'who') n.who = el.value || undefined; if (f === 'text') n.text = el.value;
    if (f === 'ctext' && c) c.text = el.value; if (f === 'goto' && c) { if (el.value) c.goto = el.value; else delete c.goto; }
    if (f === 'cdo' && c) { try { c.do = el.value.trim() ? JSON.parse(el.value) : undefined; } catch (err) { gb.ui.toast('That is not valid: try [{"startQuest":"id"}]'); } }
  });
  gb.ui.tap(sheet.body, (e) => {
    const el = e.target.closest('[data-e]'); if (!el) return;
    const a = el.dataset.e, v = el.dataset.v, D = ED.id && game.dialogues[ED.id];
    if (a === 'pick') { ED.id = v; ED.node = null; }
    if (a === 'new') { let i = 1; while (game.dialogues['talk' + i]) i++; game.dialogues['talk' + i] = { start: 'hello', nodes: { hello: { text: 'Hello.' } } }; ED.id = 'talk' + i; ED.node = 'hello'; }
    if (a === 'node') ED.node = v;
    if (a === 'addNode' && D) { let i = 1; while (D.nodes['line' + i]) i++; D.nodes['line' + i] = { text: '' }; ED.node = 'line' + i; }
    if (a === 'delNode' && D && ED.node) { delete D.nodes[ED.node]; if (D.start === ED.node) D.start = Object.keys(D.nodes)[0]; ED.node = null; }
    if (a === 'start' && D) D.start = ED.node;
    if (a === 'addChoice' && D) { const n = D.nodes[ED.node]; (n.choices || (n.choices = [])).push({ text: 'Okay.' }); }
    if (a === 'delChoice' && D) { const n = D.nodes[ED.node]; n.choices.splice(+v, 1); if (!n.choices.length) delete n.choices; }
    if (a === 'test' && D) { sheet.close(); talk(ED.id, { name: 'Test', color: '#6c4a9c' }); return; }
    renderEd();
  });
  I.action('talkEditor', { keys: ['F11'], hint: '', players: 'one', touch: { label: 'Dialogue', menu: true }, when: () => !TALK.id });
  gb.phase('input', () => { if (I.one.pressed('talkEditor')) sheet.toggle(); });
  return { TALK, NPCS, talk, end, ok, act,
    kit: {
      talk: (id, speaker) => talk(id, speaker && speaker.state ? { c: speaker, name: speaker.name } : speaker), endTalk: () => end(), talking: () => (TALK.id ? { id: TALK.id, node: TALK.node } : null),
      talkChoose: (i) => { TALK.shown = TALK.full.length; TALK.cooldown = 0; choose(i); }, talkNext: () => { TALK.cooldown = 0; advance(); },
      dialogueFlag: (name, on) => { if (on === undefined) return !!mem().flags[name]; if (on) mem().flags[name] = true; else delete mem().flags[name]; return !!on; },
      dialogueSeen: (id, node) => !!mem().seen[id + ':' + node], npc: (spec) => gb.kit.place(Object.assign({ type: 'npc' }, spec)), npcs: () => NPCS.map((s) => s.name)
    } };
});
