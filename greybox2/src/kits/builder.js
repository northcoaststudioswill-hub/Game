/* BUILDER: the character builder. Menu > Character opens a panel down the side: pick the hero or a cast design,
   shape the body (preset, height, build, shoulders, hips, head, arms, spine, posture, joints), its colours and how it
   moves, and watch it change live. Save writes it into the game file (`hero`, or `cast`); Place one puts a character
   of that design in the world (recorded in the game file); Game file shows the whole file to copy into a new game.
   B opens it on the keyboard. */
GB.module('builder', { needs: ['cast', 'character', 'hero', 'camera', 'ui', 'input', 'rig', 'motion', 'creatures'] }, (gb) => {
  const game = gb.game, hero = gb.hero.hero;
  const FIELDS = [   // [key, label, min, max, step]
    ['height', 'Height', 1.0, 2.3, 0.01, ' m'], ['build', 'Build (slim .. heavy)', 0, 1, 0.01, ''],
    ['shoulder', 'Shoulder width', 0.11, 0.2, 0.002, ''], ['pelvisSide', 'Hip width', 0.04, 0.09, 0.001, ''],
    ['headK', 'Head size', 0.8, 1.6, 0.01, ''], ['armK', 'Arm length', 0.8, 1.25, 0.01, ''], ['spineK', 'Spine length', 0.85, 1.25, 0.01, ''],
    ['lumbar', 'Lower back curve', 0, 1.5, 0.05, ''], ['stoop', 'Stoop', 0, 1, 0.05, ''], ['jointK', 'Joint size', 0.7, 1.5, 0.01, '']
  ];
  const MOVE_FIELDS = [['speed', 'Speed', 0.6, 1.6], ['jump', 'Jump', 0.6, 1.6], ['climb', 'Climbing', 0.5, 2], ['strength', 'Strength (weight in a shove)', 0.5, 4]];
  const MOVE_NAMES = { doubleJump: 'double jump', wallJump: 'wall jump', wallRun: 'wall-run', vault: 'vault', ledgeHang: 'ledge hang', climb: 'climb green walls', roll: 'roll', slide: 'slide', kick: 'kick' };
  const COLOR_KEYS = [['spine', 'Spine and centre'], ['left', 'Left side'], ['right', 'Right side'], ['bone', 'Bones'], ['skull', 'Skull']];
  const hex = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0');
  const st = { who: 'hero', cfg: null, preview: null };

  // What is being edited: the hero's config, or a cast design (with a preview character standing in front of her).
  const full = (cfg) => {
    if (cfg.species) return { species: cfg.species, size: cfg.size || 1, name: cfg.name, colors: Object.assign({}, gb.rig.COLORS, { bone: gb.creatures.SPECIES[cfg.species].bone }, cfg.colors || {}), moves: JSON.parse(JSON.stringify(cfg.moves || {})) };
    const b = gb.rig.body(cfg); return Object.assign(b, { colors: Object.assign({}, b.colors), moves: JSON.parse(JSON.stringify(cfg.moves || {})) });
  };
  function load(who) {
    st.who = who;
    const src = who === 'hero' ? game.hero || {} : game.cast[who] || {};
    st.cfg = full(src);
    if (src.name) st.cfg.name = src.name;
    if (src.movement) st.cfg.movement = src.movement;
    if (st.preview) { gb.character.remove(st.preview); st.preview = null; }
    if (who !== 'hero') {
      const P = hero.state, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
      st.preview = gb.cast.spawn({ design: who, at: [P.pos.x + fx * 2.2, P.pos.y, P.pos.z + fz * 2.2], yaw: P.yaw + Math.PI, brain: 'idle' });
    }
    render();
  }
  const target = () => st.preview || hero;
  // The parts of the config worth keeping: only what differs from the body preset, plus colours and movement.
  function compact(cfg) {
    if (cfg.species) {   // a creature: its species, size and colours
      const o = { species: cfg.species }, base = Object.assign({}, gb.rig.COLORS, { bone: gb.creatures.SPECIES[cfg.species].bone }), colors = {};
      if (cfg.size && Math.abs(cfg.size - 1) > 1e-3) o.size = +(+cfg.size).toFixed(2);
      for (const [k] of COLOR_KEYS) if (cfg.colors[k] !== base[k]) colors[k] = cfg.colors[k];
      if (Object.keys(colors).length) o.colors = colors;
      if (cfg.name) o.name = cfg.name;
      return o;
    }
    const base = gb.rig.BODIES[cfg.body] || gb.rig.BODIES.woman, out = { body: cfg.body };
    for (const [k] of FIELDS) if (Math.abs((cfg[k] || 0) - (base[k] || 0)) > 1e-6) out[k] = +(+cfg[k]).toFixed(3);
    const colors = {};
    for (const [k] of COLOR_KEYS) if (cfg.colors[k] !== gb.rig.COLORS[k]) colors[k] = cfg.colors[k];
    if (Object.keys(colors).length) out.colors = colors;
    if (cfg.movement && cfg.movement !== base.movement) out.movement = cfg.movement;
    if (cfg.name) out.name = cfg.name;
    const mv = cfg.moves || {}, keep = {};
    for (const [k] of MOVE_FIELDS) if (mv[k] !== undefined && Math.abs(mv[k] - 1) > 1e-6) keep[k] = +(+mv[k]).toFixed(2);
    const off = Object.keys(mv.can || {}).filter((k) => mv.can[k] === false);
    if (off.length) keep.can = Object.fromEntries(off.map((k) => [k, false]));
    if (mv.climbAnywhere) keep.climbAnywhere = true;
    if (mv.stretch) keep.stretch = true;
    if (mv.powers === false) keep.powers = false;
    if (Object.keys(keep).length) out.moves = keep;
    return out;
  }
  function apply() {
    const c = target(), cfg = compact(st.cfg);
    gb.character.rebuild(c, cfg, st.cfg.colors);
    if (!st.cfg.species) c.spec.body.movement = st.cfg.movement;
  }
  function save() {
    const cfg = compact(st.cfg);
    if (st.who === 'hero') game.hero = cfg; else game.cast[st.who] = cfg;
    gb.emit('designSaved', st.who, cfg);
    gb.ui.toast(st.who === 'hero' ? 'Hero saved to the game file' : (cfg.name || st.who) + ' saved to the game file');
  }

  const panel = gb.ui.sheet('builderSheet', 'Character', () => render(), { side: true });
  function render() {
    if (!st.cfg) st.cfg = full(game.hero || {});
    const cfg = st.cfg, ids = Object.keys(game.cast);
    let h = '<div class="row"><select data-who>' + ['hero'].concat(ids).map((id) => '<option value="' + id + '"' + (id === st.who ? ' selected' : '') + '>' +
      (id === 'hero' ? 'Hero (player one)' : (game.cast[id].name || id)) + '</option>').join('') + '<option value="+">+ New design</option></select>';
    if (st.who !== 'hero') h += '<input type="text" data-name value="' + (cfg.name || st.who).replace(/"/g, '&quot;') + '" aria-label="Name" size="12">';
    h += '</div><h2>Body</h2><div class="row">' + Object.keys(gb.rig.BODIES).map((b) => '<button type="button" data-body="' + b + '" class="' + (!cfg.species && cfg.body === b ? 'on' : '') + '">' + b + '</button>').join('') + '</div>';
    h += '<div class="row">' + Object.keys(gb.creatures.SPECIES).map((sp) => '<button type="button" data-species="' + sp + '" class="' + (cfg.species === sp ? 'on' : '') + '">' + sp + '</button>').join('') + '</div>';
    if (cfg.species) h += '<label class="tslider"><span>Size</span><input type="range" min="0.4" max="3" step="0.05" data-size value="' + (cfg.size || 1) + '"><output>×' + (+(cfg.size || 1)).toFixed(2) + '</output></label>';
    for (const [k, label, lo, hi, step, unit] of cfg.species ? [] : FIELDS) {
      h += '<label class="tslider"><span>' + label + '</span><input type="range" min="' + lo + '" max="' + hi + '" step="' + step + '" data-k="' + k + '" value="' + cfg[k] + '"><output>' + (+cfg[k]).toFixed(step < 0.01 ? 3 : 2) + unit + '</output></label>';
    }
    h += '<h2>Moves</h2><div class="row">' + ['nimble', 'normal', 'heavy'].map((m) => '<button type="button" data-move="' + m + '" class="' + (cfg.movement === m ? 'on' : '') + '">' + m + '</button>').join('') + '</div>';
    const mv = cfg.moves || {};
    for (const [k, label, lo, hi] of cfg.species ? [] : MOVE_FIELDS) {
      const v = mv[k] === undefined ? 1 : mv[k];
      h += '<label class="tslider"><span>' + label + '</span><input type="range" min="' + lo + '" max="' + hi + '" step="0.05" data-mv="' + k + '" value="' + v + '"><output>×' + (+v).toFixed(2) + '</output></label>';
    }
    if (!cfg.species) h += '<div class="row"><button type="button" data-anywhere class="' + (mv.climbAnywhere ? 'on' : '') + '">climb any wall</button><button type="button" data-stretchy class="' + (mv.stretch ? 'on' : '') + '">stretchy limbs</button><button type="button" data-powers class="' + (mv.powers === false ? '' : 'on') + '">druid powers</button></div>';
    if (!cfg.species) h += '<div class="row">' + gb.motion.MOVES.map((m) => '<button type="button" data-can="' + m + '" class="' + (mv.can && mv.can[m] === false ? '' : 'on') + '">' + MOVE_NAMES[m] + '</button>').join('') + '</div>';
    h += '<h2>Colours</h2><div class="swatch">' + COLOR_KEYS.map(([k, label]) => '<input type="color" data-c="' + k + '" value="' + hex(cfg.colors[k]) + '"><span>' + label + '</span>').join('') + '</div>';
    h += '<h2>Keep it</h2><div class="row"><button type="button" data-act="save">Save to game file</button>' + (st.who !== 'hero' ? '<button type="button" data-act="place">Place one here</button>' : '') +
      '<button type="button" data-act="file">Game file</button><button type="button" data-act="reset">Reset</button></div>';
    h += '<p class="note">Saved designs and placed characters go into the game file; copy it into a new game\'s game.greybox.js to start from this cast.</p><textarea data-file hidden readonly aria-label="Game file"></textarea>';
    panel.body.innerHTML = h;
  }
  let pending = 0;
  const rebuildSoon = () => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; apply(); }); };
  panel.body.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.k) { st.cfg[el.dataset.k] = +el.value; const f = FIELDS.find((q) => q[0] === el.dataset.k); el.nextElementSibling.textContent = (+el.value).toFixed(f[4] < 0.01 ? 3 : 2) + f[5]; rebuildSoon(); }
    if (el.dataset.c) { st.cfg.colors[el.dataset.c] = parseInt(el.value.slice(1), 16); rebuildSoon(); }
    if (el.hasAttribute('data-size')) { st.cfg.size = +el.value; el.nextElementSibling.textContent = '×' + (+el.value).toFixed(2); rebuildSoon(); }
    if (el.dataset.mv) { st.cfg.moves = st.cfg.moves || {}; st.cfg.moves[el.dataset.mv] = +el.value; el.nextElementSibling.textContent = '×' + (+el.value).toFixed(2); rebuildSoon(); }
    if (el.hasAttribute('data-name')) st.cfg.name = el.value;
  });
  panel.body.addEventListener('change', (e) => {
    const el = e.target;
    if (!el.hasAttribute('data-who')) return;
    if (el.value === '+') {
      let n = 1; while (game.cast['design' + n]) n++;
      game.cast['design' + n] = { name: 'Design ' + n, body: 'man' };
      load('design' + n);
    } else load(el.value);
  });
  panel.body.addEventListener('click', (e) => {
    const el = e.target.closest('button'); if (!el) return;
    if (el.dataset.species) { const keep = st.cfg.name; st.cfg = full({ species: el.dataset.species }); if (keep) st.cfg.name = keep; apply(); render(); }
    if (el.dataset.body) { const keep = { colors: st.cfg.colors, name: st.cfg.name }; st.cfg = Object.assign(full({ body: el.dataset.body }), { colors: keep.colors }); if (keep.name) st.cfg.name = keep.name; apply(); render(); }
    if (el.dataset.move) { st.cfg.movement = el.dataset.move; target().spec.body.movement = el.dataset.move; render(); }
    if (el.dataset.can) {
      const mv = st.cfg.moves = st.cfg.moves || {}; mv.can = mv.can || {};
      if (mv.can[el.dataset.can] === false) delete mv.can[el.dataset.can]; else mv.can[el.dataset.can] = false;
      el.classList.toggle('on', mv.can[el.dataset.can] !== false); apply();
    }
    if (el.hasAttribute('data-stretchy')) { const mv = st.cfg.moves = st.cfg.moves || {}; mv.stretch = !mv.stretch; el.classList.toggle('on', mv.stretch); apply(); }
    if (el.hasAttribute('data-powers')) { const mv = st.cfg.moves = st.cfg.moves || {}; if (mv.powers === false) delete mv.powers; else mv.powers = false; el.classList.toggle('on', mv.powers !== false); apply(); }
    if (el.hasAttribute('data-anywhere')) { const mv = st.cfg.moves = st.cfg.moves || {}; mv.climbAnywhere = !mv.climbAnywhere; el.classList.toggle('on', mv.climbAnywhere); apply(); }
    if (el.dataset.act === 'save') save();
    if (el.dataset.act === 'reset') { st.cfg = full(st.cfg.species ? { species: st.cfg.species } : { body: st.cfg.body }); if (st.who !== 'hero') st.cfg.name = (game.cast[st.who] || {}).name; apply(); render(); }
    if (el.dataset.act === 'place') {
      save();
      const P = hero.state, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
      gb.place({ type: 'character', design: st.who, at: [+(P.pos.x + fx * 1.5).toFixed(2), +P.pos.y.toFixed(2), +(P.pos.z + fz * 1.5).toFixed(2)], yaw: +(P.yaw + Math.PI).toFixed(2), brain: 'wander' }, { record: true });
      gb.ui.toast('Placed');
    }
    if (el.dataset.act === 'file') {
      const ta = panel.body.querySelector('[data-file]'), txt = gb.kit.gameFile();
      ta.hidden = false; ta.value = txt; ta.select();
      try { navigator.clipboard.writeText(txt).then(() => gb.ui.toast('Game file copied')); } catch (err) { /* selected instead */ }
    }
  });
  // The camera comes in on whoever is being built.
  gb.camera.focus('builder', () => {
    if (!panel.isOpen) return null;
    const c = target(), P = c.state, yaw = gb.camera.cam.yaw, off = innerWidth > 700 ? 0.75 * c.K : 0;   // the panel covers the right: frame it left of centre
    return { x: P.pos.x + Math.cos(yaw) * off, y: P.visY + 1.0 * c.K, z: P.pos.z - Math.sin(yaw) * off, dist: 2.8 + 0.6 * c.K };
  }, 50);
  const toggle = () => {
    const open = panel.toggle();
    gb.ui.lit('bBuilder', open);
    if (open) { load('hero'); gb.input.pointerLock.want = false; if (document.exitPointerLock) document.exitPointerLock(); }
    else { gb.input.pointerLock.want = true; if (st.preview) { gb.character.remove(st.preview); st.preview = null; } }
  };
  gb.ui.button('bBuilder', 'Character', toggle, { pin: true });
  gb.input.action('builder', { keys: ['KeyB'], players: 'one', hint: 'character builder' });
  gb.phase('think', () => { if (gb.input.one.pressed('builder')) toggle(); });
  gb.on('sheet', (id, open) => { if (id === 'builderSheet' && !open && st.preview) { gb.character.remove(st.preview); st.preview = null; gb.ui.lit('bBuilder', false); gb.input.pointerLock.want = true; } });
  return { open: () => { if (!panel.isOpen) toggle(); }, load, state: st, kit: { builder: (who) => { if (!panel.isOpen) toggle(); if (who) load(who); } } };
});
