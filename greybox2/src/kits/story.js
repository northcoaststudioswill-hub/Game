/* STORY: make missions, dialogue and triggers from menus in the game (the "Mission and trigger editor" card), instead
   of typing them into the game file. Story (the menu button, or F3) opens it:
     Missions: a title, where its giver stands (Here = where you are), and steps: what the step says, its goal (reach a
       place, pick up an item, get a key, pull a switch, break something, knock people down, wait, or talk), a time
       limit, and lines of dialogue ("Radio: Get to the roof", one a line; "me:" is said over your head). Test starts it.
     Triggers: when something happens (you enter an area, a switch is pulled, a mission starts or ends, something
       breaks, a key is picked up, a checkpoint is reached, or the game starts), do things: a message, a line over your
       head, dialogue, start a mission, set a switch, give an item, teleport, a sound, unlock a door.
   Everything is the game file's `missions` and `triggers`, so the editor's Save file (or Copy) keeps it. */
GB.module('story', { needs: ['ui', 'input', 'hero', 'missions'], uses: ['editor'] }, (gb) => {
  const game = gb.game;
  game.missions = game.missions || []; game.triggers = game.triggers || [];
  const GOALS = { reach: 'Reach a place', pickup: 'Pick up an item', key: 'Get a key', switch: 'Pull a switch', break: 'Break something', knock: 'Knock people down', wait: 'Wait', talk: 'Talk (the lines end)' };
  const WHEN = { enter: 'Enter an area', switch: 'A switch is pulled', missionStart: 'A mission starts', missionDone: 'A mission is done', break: 'Something breaks', key: 'A key is picked up', checkpoint: 'A checkpoint is reached', start: 'The game starts' };
  const DO = { toast: 'Message', say: 'Say (over your head)', dialogue: 'Dialogue', startMission: 'Start a mission', setSwitch: 'Set a switch', give: 'Give an item', teleport: 'Teleport', sound: 'Sound', unlock: 'Unlock a door' };
  const here = () => { const ed = gb.kit.editing && gb.kit.editing() ? gb.kit.editCursor() : gb.hero.hero.state.pos; return [Math.round(ed.x * 2) / 2, Math.round(ed.y * 2) / 2, Math.round(ed.z * 2) / 2]; };
  const esc = (v) => String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const linesText = (lines) => (lines || []).map((l) => (typeof l === 'string' ? l : (l.who ? l.who + ': ' : '') + l.text)).join('\n');
  const parseLines = (text) => text.split('\n').map((s) => s.trim()).filter(Boolean).map((s) => { const m = s.match(/^([^:]{1,24}):\s*(.+)$/); return m ? { who: m[1].trim(), text: m[2] } : { who: '', text: s }; });
  // A goal or action's value as text in a box, and back.
  function goalValue(g) {
    const k = Object.keys(GOALS).find((q) => g && g[q] !== undefined) || 'reach';
    const v = g ? g[k] : undefined;
    return { kind: k, text: Array.isArray(v) ? v.join(', ') : v === true || v === undefined ? '' : String(v) };
  }
  const nums = (text) => text.split(/[,\s]+/).filter(Boolean).map(Number);
  function makeGoal(kind, text, old) {
    if (kind === 'reach') { const p = nums(text); return { reach: p.length >= 3 ? p.slice(0, 3) : here(), radius: (old && old.radius) || 2 }; }
    if (kind === 'knock' || kind === 'wait') return { [kind]: Math.max(1, +text || (kind === 'wait' ? 5 : 3)) };
    if (kind === 'talk') return { talk: true };
    return { [kind]: text.trim() || (kind === 'pickup' ? 'bat' : kind === 'key' ? 'red' : 'id') };
  }
  function whenValue(w) {
    const k = Object.keys(WHEN).find((q) => w && w[q] !== undefined) || 'enter';
    const v = w ? w[k] : undefined;
    return { kind: k, text: Array.isArray(v) ? v.join(', ') : v === true || v === undefined ? '' : String(v) };
  }
  function makeWhen(kind, text) {
    if (kind === 'enter') { const p = nums(text); if (p.length >= 4) return { enter: p.slice(0, 4) }; const h = here(); return { enter: [h[0] - 3, h[2] - 3, h[0] + 3, h[2] + 3] }; }
    if (kind === 'start') return { start: true };
    return { [kind]: text.trim() || 'id' };
  }
  function doValue(a) {
    const k = Object.keys(DO).find((q) => a && a[q] !== undefined) || 'toast';
    const v = a ? a[k] : undefined;
    return { kind: k, text: k === 'dialogue' ? linesText(v) : Array.isArray(v) ? v.join(', ') : v === undefined ? '' : String(v) };
  }
  function makeDo(kind, text) {
    if (kind === 'teleport') { const p = nums(text); return { teleport: p.length >= 3 ? p.slice(0, 3) : here() }; }
    if (kind === 'setSwitch') { const [id, on] = text.split(/[,\s]+/); return { setSwitch: [id || 'id', on !== 'false' && on !== 'off'] }; }
    if (kind === 'dialogue') return { dialogue: parseLines(text) };
    return { [kind]: text || (kind === 'sound' ? 'ring' : kind === 'toast' ? 'Hello' : '') };
  }
  const opts = (map, sel) => Object.entries(map).map(([k, v]) => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + v + '</option>').join('');
  // ---- the sheet
  const panel = gb.ui.sheet('story', 'Story: missions and triggers', () => render());
  function render() {
    const h = [];
    h.push('<h2>Missions</h2>');
    game.missions.forEach((m, mi) => {
      h.push('<div class="note" style="border-top:1px solid #333;padding-top:6px">');
      h.push('<div class="row"><input type="text" data-m="' + mi + '" data-f="title" value="' + esc(m.title) + '" placeholder="Title" style="flex:1">');
      h.push('<button type="button" data-a="giver" data-m="' + mi + '">' + (m.giver ? 'Giver: moved here' : 'Giver here') + '</button><button type="button" data-a="test" data-m="' + mi + '">Test</button><button type="button" data-a="delM" data-m="' + mi + '">Delete</button></div>');
      m.steps.forEach((s, si) => {
        const g = goalValue(s.goal || (s.lines && !s.goal ? { talk: true } : null));
        h.push('<div class="row">' + (si + 1) + '. <input type="text" data-m="' + mi + '" data-s="' + si + '" data-f="text" value="' + esc(s.text) + '" placeholder="What the step says" style="flex:1">');
        h.push('<select data-m="' + mi + '" data-s="' + si + '" data-f="goal">' + opts(GOALS, g.kind) + '</select>');
        h.push('<input type="text" data-m="' + mi + '" data-s="' + si + '" data-f="goalv" value="' + esc(g.text) + '" placeholder="' + (g.kind === 'reach' ? 'x, y, z (blank: here)' : 'value') + '" style="width:120px">');
        h.push('<input type="text" data-m="' + mi + '" data-s="' + si + '" data-f="time" value="' + esc(s.time || '') + '" placeholder="time (s)" style="width:64px">');
        h.push('<button type="button" data-a="delS" data-m="' + mi + '" data-s="' + si + '">✕</button></div>');
        h.push('<textarea data-m="' + mi + '" data-s="' + si + '" data-f="lines" placeholder="Dialogue, one line each: Radio: Get to the roof" style="height:44px">' + esc(linesText(s.lines)) + '</textarea>');
      });
      h.push('<div class="row"><button type="button" data-a="addS" data-m="' + mi + '">Add step</button></div></div>');
    });
    h.push('<div class="row"><button type="button" data-a="addM">New mission</button></div>');
    h.push('<h2>Triggers</h2>');
    game.triggers.forEach((t, ti) => {
      const w = whenValue(t.when);
      h.push('<div class="note" style="border-top:1px solid #333;padding-top:6px"><div class="row">When <select data-t="' + ti + '" data-f="when">' + opts(WHEN, w.kind) + '</select>');
      h.push('<input type="text" data-t="' + ti + '" data-f="whenv" value="' + esc(w.text) + '" placeholder="' + (w.kind === 'enter' ? 'x0, z0, x1, z1 (blank: round here)' : 'id') + '" style="width:150px">');
      h.push('<label><input type="checkbox" data-t="' + ti + '" data-f="once"' + (t.once === false ? '' : ' checked') + '> once</label><button type="button" data-a="delT" data-t="' + ti + '">Delete</button></div>');
      [].concat(t.do || []).forEach((a, ai) => {
        const d = doValue(a);
        h.push('<div class="row">do <select data-t="' + ti + '" data-d="' + ai + '" data-f="do">' + opts(DO, d.kind) + '</select>');
        h.push(d.kind === 'dialogue' ? '<textarea data-t="' + ti + '" data-d="' + ai + '" data-f="dov" style="height:44px;flex:1">' + esc(d.text) + '</textarea>'
          : '<input type="text" data-t="' + ti + '" data-d="' + ai + '" data-f="dov" value="' + esc(d.text) + '" placeholder="' + (d.kind === 'teleport' ? 'x, y, z (blank: here)' : d.kind === 'setSwitch' ? 'id, on' : 'value') + '" style="flex:1">');
        h.push('<button type="button" data-a="delD" data-t="' + ti + '" data-d="' + ai + '">✕</button></div>');
      });
      h.push('<div class="row"><button type="button" data-a="addD" data-t="' + ti + '">Add an action</button></div></div>');
    });
    h.push('<div class="row"><button type="button" data-a="addT">New trigger</button></div>');
    h.push('<p class="note">Changes take effect at once (missions start over). Save the game file from the level editor (Edit) to keep them.</p>');
    panel.body.innerHTML = h.join('');
  }
  const changed = () => { gb.missions.reload(); gb.emit('storyChanged'); };
  panel.body.addEventListener('change', (e) => {
    const el = e.target, f = el.dataset.f; if (!f) return;
    if (el.dataset.m !== undefined) {
      const m = game.missions[+el.dataset.m];
      if (el.dataset.s === undefined) { if (f === 'title') m.title = el.value; }
      else {
        const s = m.steps[+el.dataset.s];
        if (f === 'text') s.text = el.value;
        if (f === 'time') { const v = +el.value; if (v > 0) s.time = v; else delete s.time; }
        if (f === 'lines') { const l = parseLines(el.value); if (l.length) s.lines = l; else delete s.lines; }
        if (f === 'goal' || f === 'goalv') {
          const row = el.closest('.row'), kind = row.querySelector('[data-f=goal]').value, text = f === 'goal' ? '' : row.querySelector('[data-f=goalv]').value;
          s.goal = makeGoal(kind, text, s.goal);
          if (f === 'goal') render();
        }
      }
    }
    if (el.dataset.t !== undefined) {
      const t = game.triggers[+el.dataset.t];
      if (f === 'once') t.once = el.checked;
      if (f === 'when' || f === 'whenv') {
        const row = el.closest('.row'), kind = row.querySelector('[data-f=when]').value, text = f === 'when' ? '' : row.querySelector('[data-f=whenv]').value;
        t.when = makeWhen(kind, text);
        if (f === 'when') render();
      }
      if (f === 'do' || f === 'dov') {
        const row = el.closest('.row'), kind = row.querySelector('[data-f=do]').value, text = f === 'do' ? '' : row.querySelector('[data-f=dov]').value;
        t.do = [].concat(t.do || []); t.do[+el.dataset.d] = makeDo(kind, text);
        if (f === 'do') render();
      }
    }
    changed();
  });
  gb.ui.tap(panel.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a, mi = +el.dataset.m, ti = +el.dataset.t;
    if (a === 'addM') game.missions.push({ id: 'mission' + (game.missions.length + 1) + '-' + Math.floor(Math.random() * 1000), title: 'New mission', steps: [{ text: 'Go here', goal: { reach: here(), radius: 2 } }] });
    if (a === 'delM') game.missions.splice(mi, 1);
    if (a === 'addS') game.missions[mi].steps.push({ text: 'Go here', goal: { reach: here(), radius: 2 } });
    if (a === 'delS') { const st = game.missions[mi].steps; st.splice(+el.dataset.s, 1); if (!st.length) st.push({ text: 'Wait', goal: { wait: 3 } }); }
    if (a === 'giver') game.missions[mi].giver = here();
    if (a === 'test') { changed(); panel.close(); gb.missions.startMission(game.missions[mi].id); return; }
    if (a === 'addT') { const h = here(); game.triggers.push({ when: { enter: [h[0] - 3, h[2] - 3, h[0] + 3, h[2] + 3] }, do: [{ toast: 'Something happens' }], once: true }); }
    if (a === 'delT') game.triggers.splice(ti, 1);
    if (a === 'addD') { const t = game.triggers[ti]; t.do = [].concat(t.do || []); t.do.push({ toast: 'Hello' }); }
    if (a === 'delD') { const t = game.triggers[ti]; t.do = [].concat(t.do || []); t.do.splice(+el.dataset.d, 1); }
    changed(); render();
  });
  gb.input.action('story', { keys: ['F3'], hint: 'story editor', players: 'one', touch: { label: 'Story', menu: true } });
  gb.phase('ui', () => { if (gb.input.one.pressed('story')) panel.toggle(); });
  return { render, kit: { story: (open) => { if (open === false) panel.close(); else panel.open(); return panel.isOpen; }, storyHere: () => here() } };
});
