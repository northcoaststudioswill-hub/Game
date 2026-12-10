/* TRAVEL: finding the way. Signposts name places and point at the others, places she has found can be travelled to
   from the menu, and a compass along the top shows which way things are.

     { "type": "signpost", "at": [x, z], "name": "Old mill" }
     "travel": { "fast": true, "compass": true }

   A signpost is a post with its name on a board and an arm pointing at each of the two nearest other places, named.
   Walking up to one finds it ("Found: Old mill"); found places are kept in saves. Menu > Travel lists
   the found places: tap one to go there (fast travel; off with "fast": false). The compass bar turns with the camera:
   N, E, S, W, found places, portals, and the tracked goal (gold) with its distance. It shows when there are
   signposts, or with "compass": true; kit.compass(false) hides it.
   kit.places() -> [{ name, found, at }], kit.travelTo(name), kit.findPlace(name), kit.compass(on). Event: 'placeFound' (name). */
GB.module('travel', { needs: ['ui', 'input', 'hero', 'render', 'level', 'motion', 'camera'], uses: ['missions', 'hud', 'flow', 'quests'] }, (gb) => {
  const T = THREE, L = gb.level, CFG = Object.assign({ fast: true, compass: null }, gb.config.travel || {});
  const PLACES = [], hero = () => gb.hero.hero;
  const saved = () => (gb.missions ? (gb.missions.SAVE.data.found = gb.missions.SAVE.data.found || []) : (PLACES.foundList = PLACES.foundList || []));
  // ---- the post: a board with the name, arms pointing at other places
  function board(text, w, col) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
    const g = cv.getContext('2d'); g.fillStyle = col || '#9a6a40'; g.fillRect(0, 0, 256, 64); g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 15; y < 64; y += 16) g.fillRect(0, y, 256, 2);
    g.fillStyle = '#fff6e0'; g.font = '600 30px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const full = String(text); let s = full, n = full.length; while (g.measureText(s).width > 236 && n > 2) s = full.slice(0, --n) + '\u2026';   // never grows, whatever the page's charset
    g.fillText(s, 128, 34);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.BoxGeometry(w, w / 4, 0.06), [0, 1, 2, 3].map(() => new T.MeshLambertMaterial({ color: 0x7a5232 })).concat([new T.MeshLambertMaterial({ map: tex }), new T.MeshLambertMaterial({ map: tex })]));
    m.castShadow = true; return m;
  }
  const wood = new T.MeshLambertMaterial({ color: 0x6a4a30 });
  function signpost(s) {
    const a = s.at || [0, 0], x = a[0], z = a.length === 2 ? a[1] : a[2], y = a.length === 2 ? L.base(x, z) : a[1], name = s.name || 'Place ' + (PLACES.length + 1);
    const g = new T.Group(); g.position.set(x, y, z);
    const post = new T.Mesh(new T.BoxGeometry(0.16, 2.6, 0.16), wood); post.position.y = 1.3; post.castShadow = true; g.add(post);
    const top = board(name, 1.5, '#8a5a34'); top.position.y = 2.3; g.add(top);
    gb.render.scene.add(g);
    const P = { name, x, y, z, g, arms: [], found: saved().includes(name), solid: { x0: x - 0.1, x1: x + 0.1, z0: z - 0.1, z1: z + 0.1, y0: y, y1: y + 2.6, ramp: null, climb: false, mesh: null } };
    L.solids.push(P.solid); PLACES.push(P); dirtyArms = true;
    return P;
  }
  let dirtyArms = false;
  function arms() {   // each post points at its two nearest neighbours
    dirtyArms = false;
    for (const P of PLACES) {
      for (const m of P.arms) P.g.remove(m); P.arms = [];
      const near = PLACES.filter((q) => q !== P).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 2);
      near.forEach((q, i) => {
        const d = Math.round(Math.hypot(q.x - P.x, q.z - P.z)), arm = board(q.name + ' ' + d + 'm', 1.3, '#a87848'), piv = new T.Group();
        arm.position.x = 0.72; piv.add(arm); piv.position.y = 1.75 - i * 0.42; piv.rotation.y = Math.atan2(-(q.z - P.z), q.x - P.x);
        P.g.add(piv); P.arms.push(piv);
      });
    }
  }
  function unsign(P) { PLACES.splice(PLACES.indexOf(P), 1); gb.render.dispose(P.g); const i = L.solids.indexOf(P.solid); if (i >= 0) L.solids.splice(i, 1); dirtyArms = true; }
  gb.thing('signpost', { label: 'Signpost', place: (s) => signpost(s), remove: (P) => unsign(P) });
  function find(P) {
    if (P.found) return; P.found = true;
    const list = saved(); if (!list.includes(P.name)) list.push(P.name);
    gb.ui.toast('Found: ' + P.name + (CFG.fast && PLACES.filter((q) => q.found).length > 1 ? ' (Menu > Travel)' : ''));
    gb.emit('placeFound', P.name);
  }
  gb.on('load', () => { const list = saved(); for (const P of PLACES) P.found = list.includes(P.name); });
  gb.phase('react', () => {
    if (dirtyArms) arms();
    const h = hero(); if (!h || !h.state) return;
    for (const P of PLACES) if (!P.found && Math.hypot(h.state.pos.x - P.x, h.state.pos.z - P.z) < 4) find(P);
  });
  // ---- fast travel
  const fade = () => document.getElementById('gbFade');
  function travelTo(name) {
    const P = PLACES.find((q) => q.name === name && q.found); if (!P || !CFG.fast) return false;
    const go = () => { const h = hero(), x = P.x + 1.6, z = P.z + 1.6; gb.motion.teleport(h, x, L.base(x, z) + 0.1, z); if (gb.missions) gb.missions.SAVE.respawn = [x, L.base(x, z) + 0.1, z, 0]; };
    const f = fade();
    if (f) { f.style.opacity = '1'; setTimeout(() => { go(); setTimeout(() => { f.style.opacity = '0'; }, 120); }, 360); } else go();
    return true;
  }
  const sheet = gb.ui.sheet('travelSheet', 'Travel', () => render());
  function render() {
    const h = hero(), list = PLACES.filter((q) => q.found);
    sheet.body.innerHTML = list.length ? '<p class="note">Tap a place to go there.</p>' + list.map((P) => '<button type="button" class="wide" data-go="' + PLACES.indexOf(P) + '">' + P.name.replace(/</g, '&lt;') + ' <span style="opacity:.6">' + Math.round(Math.hypot(h.state.pos.x - P.x, h.state.pos.z - P.z)) + ' m</span></button>').join('')
      : '<p class="note">No places found yet. Walk up to a signpost to find it.</p>';
  }
  gb.ui.tap(sheet.body, (e) => { const el = e.target.closest('[data-go]'); if (!el) return; const P = PLACES[+el.dataset.go]; sheet.close ? sheet.close() : sheet.toggle(); if (P) travelTo(P.name); });
  gb.input.action('travel', { keys: [], hint: '', players: 'one', touch: { label: 'Travel', menu: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('travel') && PLACES.length) sheet.toggle(); });
  // ---- the compass bar
  const css = document.createElement('style');
  css.textContent = '#gbCompass{position:fixed;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(360px,calc(100vw - 200px));min-width:150px;height:30px;border-radius:15px;background:rgba(20,24,29,.55);overflow:hidden;pointer-events:none;z-index:20;display:none;font:600 12px system-ui,sans-serif;color:#eef1f4}' +
    '#gbCompass span{position:absolute;top:0;line-height:30px;transform:translateX(-50%);white-space:nowrap}#gbCompass .d{color:#9fb0c0}#gbCompass .p{font-size:11px}#gbCompass .g{color:#ffb020}@media (max-width:700px){#gbCompass{top:calc(max(8px,env(safe-area-inset-top)) + 84px);width:min(300px,calc(100vw - 150px))}}#gbCompass:after{content:"";position:absolute;left:50%;top:0;width:2px;height:6px;background:#ffb020}';
  document.head.appendChild(css);
  const bar = document.createElement('div'); bar.id = 'gbCompass'; document.body.appendChild(bar);
  let compassOn = CFG.compass;
  // where she is meant to go now: the HUD objective, the mission step, or the tracked quest's place to reach
  function goalAt() {
    let goal = gb.hud && gb.hud.objective && gb.hud.objective();
    goal = goal ? goal.at || null : null;
    if (!goal && gb.missions && gb.missions.MISSIONS.active) { const m = gb.missions.MISSIONS.active, g2 = m.steps[m.step] && m.steps[m.step].goal; goal = g2 && (g2.reach || g2.at) || null; }
    if (!goal && gb.kit.quests && gb.config.quests) {
      const tid = gb.kit.trackedQuest && gb.kit.trackedQuest(), q = gb.kit.quests().find((x) => x.id === tid && x.state === 'active'), spec = q && gb.config.quests.find((x) => x.id === q.id);
      const gi = q ? q.goals.findIndex((g2) => !g2.done) : -1, g3 = spec && spec.goals[gi];
      if (g3 && g3.reach) goal = g3.reach;
    }
    return goal;
  }
  function marks() {
    const h = hero(), M = [];
    for (const [n, a] of [['N', Math.PI], ['E', Math.PI / 2], ['S', 0], ['W', -Math.PI / 2]]) M.push({ text: n, yaw: a, cls: 'd' });
    for (const P of PLACES) if (P.found) M.push({ text: '◆ ' + P.name, at: [P.x, P.z], cls: 'p' });
    if (gb.flow) for (const P of gb.flow.PORTALS) M.push({ text: '◯', at: [P.x, P.z], cls: 'p' });
    const goal = goalAt();
    if (goal) M.push({ text: '▼ ' + Math.round(Math.hypot(h.state.pos.x - goal[0], h.state.pos.z - goal[goal.length === 2 ? 1 : 2])) + ' m', at: [goal[0], goal[goal.length === 2 ? 1 : 2]], cls: 'g' });
    return M;
  }
  gb.phase('ui', () => {
    const on = compassOn === null ? PLACES.length > 0 : compassOn, h = hero();
    bar.style.display = on && h && h.state ? 'block' : 'none'; if (!on || !h || !h.state) return;
    const cy = Math.atan2(gb.render.camera.position.x - h.state.pos.x, gb.render.camera.position.z - h.state.pos.z) + Math.PI;   // the way the camera looks
    const W = bar.clientWidth, html = [];
    for (const m of marks()) {
      const yaw = m.at ? Math.atan2(m.at[0] - h.state.pos.x, m.at[1] - h.state.pos.z) : m.yaw;
      const d = Math.atan2(Math.sin(yaw - cy), Math.cos(yaw - cy));
      if (Math.abs(d) > 1.2) continue;
      html.push('<span class="' + m.cls + '" style="left:' + (W / 2 - d / 1.2 * W / 2).toFixed(0) + 'px">' + m.text.replace(/</g, '&lt;') + '</span>');
    }
    bar.innerHTML = html.join('');
  });
  return { PLACES, travelTo, goalAt,
    kit: {
      places: () => PLACES.map((P) => ({ name: P.name, found: P.found, at: [P.x, P.y, P.z] })),
      travelTo: (name) => travelTo(name), findPlace: (name) => { const P = PLACES.find((q) => q.name === name); if (P) find(P); return !!P; },
      compass: (on) => { compassOn = on === undefined ? !compassOn : !!on; return compassOn; }
    } };
});
