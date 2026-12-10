  /* ================================================================ BOOT
     Reads the game file, starts the modules it asks for in dependency order, places what the game file holds,
     then runs the loop in phases. Everything a module shares is on gb; everything a game uses is on greybox.kit. */
  const FORMAT = 1;   // the game file format this engine writes; older files are upgraded on load (UPGRADES)
  const ENGINE = '2.0.0-dev';
  const PHASES = ['input', 'think', 'move', 'physics', 'react', 'pose', 'camera', 'render', 'ui'];

  // Game file upgrades: UPGRADES[n] turns a format-n file into format n+1. Add one whenever the format changes,
  // so a game made with an older engine opens in a newer one.
  const UPGRADES = {
    0: (g) => {   // format 0: a greybox v1 config (window.GREYBOX_CONFIG)
      const out = { format: 1, title: g.title, hero: g.hero, modules: Object.assign({}, g.modules), settings: {}, things: [], missions: [], triggers: [] };
      if (g.tune) out.settings.legacyTune = g.tune;
      for (const k of ['forms', 'items', 'assets', 'quality', 'sounds', 'players']) if (g[k] !== undefined) out[k] = g[k];
      return out;
    }
  };
  function upgrade(doc) {
    let g = doc || {};
    if (g.format === undefined) g = Object.assign({ format: Object.keys(g).length ? 0 : FORMAT }, g);
    if (g.format > FORMAT) console.warn('greybox: this game file is from a newer engine (format ' + g.format + '); some of it may be ignored');
    while (g.format < FORMAT) { const up = UPGRADES[g.format]; if (!up) throw new Error('greybox: no upgrade from game file format ' + g.format); g = up(g); }
    return Object.assign({ title: 'Greybox', modules: {}, settings: {}, things: [], missions: [], triggers: [] }, g, { format: FORMAT });
  }

  const BOOT = (() => { try { return new URLSearchParams(location.search).get('boot'); } catch (err) { return null; } })();
  const draft = () => { try { return JSON.parse(localStorage.getItem('greybox-draft') || 'null'); } catch (err) { return null; } };   // kept by the editor
  const game = upgrade(BOOT === 'blank' || BOOT === 'import' ? {} : (BOOT === 'draft' && draft()) || window.GREYBOX_GAME || window.GREYBOX_CONFIG);

  // Events: gb.on('knock', fn) ... gb.emit('knock', ...). A listener that throws never stops the others.
  const EVT = {};
  const on = (name, f) => { (EVT[name] = EVT[name] || []).push(f); return f; };
  const off = (name, f) => { const l = EVT[name]; if (l && l.indexOf(f) >= 0) l.splice(l.indexOf(f), 1); };
  const emit = (name, ...a) => { for (const f of (EVT[name] || []).slice()) { try { f(...a); } catch (err) { console.error(err); } } };

  // Loop phases: gb.phase('move', (dt, t) => ...). Each frame runs every phase in PHASES order.
  const RUN = Object.fromEntries(PHASES.map((p) => [p, []]));
  const phase = (name, f) => { if (!RUN[name]) throw new Error('greybox: no phase ' + name + ' (' + PHASES.join(', ') + ')'); RUN[name].push(f); return f; };

  // Things: what a game file places. A module defines a type (gb.thing('box', { place(spec) { ... } })), and
  // gb.place({ type: 'box', ... }) builds one. Things placed from the game file, or by an editor, are recorded in the
  // game file; things a game's code places are not (the code places them again each time it runs).
  const THINGS = {}, PLACED = [];
  const thing = (type, def) => { THINGS[type] = Object.assign({ type }, def); return THINGS[type]; };
  // Place hooks: `pre(spec)` may return a changed copy to build from (the game file keeps the spec as written);
  // `post(spec, handle, built)` runs after (terrain lifts things placed at ground level onto the hills).
  const PLACE_HOOKS = { pre: [], post: [] };
  function place(spec, opts) {
    const def = THINGS[spec && spec.type];
    if (!def) { console.warn('greybox: cannot place a ' + (spec && spec.type) + ' (no module defines it, or its module is off)'); return null; }
    let built = spec;
    for (const f of PLACE_HOOKS.pre) built = f(built) || built;
    const handle = def.place(built) || {};
    for (const f of PLACE_HOOKS.post) f(spec, handle, built);
    const rec = { spec, handle };
    PLACED.push(rec);
    if (opts && opts.record && game.things.indexOf(spec) < 0) game.things.push(spec);
    emit('place', spec, handle);
    return handle;
  }
  // Change a thing: its spec is replaced and it is built again (an editor moving, resizing or turning it).
  function replace(oldSpec, newSpec) {
    const i = PLACED.findIndex((r) => r.spec === oldSpec);
    if (i < 0) return null;
    const r = PLACED.splice(i, 1)[0], def = THINGS[r.spec.type];
    if (def.remove) def.remove(r.handle, r.spec);
    const j = game.things.indexOf(oldSpec);
    const handle = place(newSpec);
    if (j >= 0) game.things[j] = newSpec;   // keeps its place in the game file
    emit('replace', oldSpec, newSpec);
    return handle;
  }
  function unplace(specOrHandle) {
    const i = PLACED.findIndex((r) => r.spec === specOrHandle || r.handle === specOrHandle);
    if (i < 0) return false;
    const r = PLACED.splice(i, 1)[0], def = THINGS[r.spec.type];
    if (def.remove) def.remove(r.handle, r.spec);
    const j = game.things.indexOf(r.spec);
    if (j >= 0) game.things.splice(j, 1);
    emit('unplace', r.spec);
    return true;
  }

  // Settings each module describes: me.settings({ jog: { value: 4, min: 2, max: 6, step: 0.1, unit: 'm/s', label: 'Jog speed' } })
  // returns the live values, starting from the game file's settings[module]. The Tune panel and the app are built from SETTINGS.
  const SETTINGS = {};
  function moduleSettings(mod, schema) {
    const s = SETTINGS[mod] = SETTINGS[mod] || { schema: {}, values: {} };
    const given = (game.settings && game.settings[mod]) || {};
    for (const [k, d] of Object.entries(schema)) {
      const def = typeof d === 'object' && d !== null && 'value' in d ? d : { value: d };
      s.schema[k] = def;
      s.values[k] = given[k] !== undefined ? given[k] : def.value;
    }
    return s.values;
  }

  // Which modules run: core and body always; kits unless the game switches them off; content packs only when asked.
  const DEFS = {};
  for (const d of GB.defs) DEFS[d.name] = d;
  const wanted = (d) => d.layer === 'core' || d.layer === 'body' ? true
    : game.modules[d.name] !== undefined ? !!game.modules[d.name] : d.on !== undefined ? d.on : d.layer === 'kits';
  const ON = {};
  for (const d of GB.defs) {   // GB.defs is in dependency order already (build.py), so needs are decided first
    ON[d.name] = wanted(d) && d.needs.every((n) => ON[n]);
    if (wanted(d) && !ON[d.name]) console.info('greybox: ' + d.name + ' is off because it needs ' + d.needs.filter((n) => !ON[n]).join(', '));
  }

  const TIME = { t: 0, frame: 0, scale: 1, raw: 0 };
  const HOLDS = new Set();   // reasons the loop is paused (gb.hold('import', true))
  const FROZEN = new Set();  // reasons the world is frozen: controls, camera and drawing go on, nothing else moves (pose mode)
  const LIVE_WHEN_FROZEN = new Set(['input', 'camera', 'render', 'ui']);
  const gb = {
    config: game, game, modules: ON, on, off, emit, phase, thing, things: (type) => THINGS[type] || null, place, unplace, replace, placed: () => PLACED.slice(), placeHooks: PLACE_HOOKS, time: TIME, layer: (n) => DEFS[n] && DEFS[n].layer,
    hold: (why, v) => { if (v === false) HOLDS.delete(why); else HOLDS.add(why); return HOLDS.size > 0; },
    freeze: (why, v) => { if (v === false) FROZEN.delete(why); else FROZEN.add(why); return FROZEN.size > 0; }, get frozen() { return FROZEN.size > 0; },
    settings: SETTINGS, booted: BOOT, engine: ENGINE
  };
  const KIT = {};   // greybox.kit: each module's `kit` export, merged
  const KIT_CLASHES = [];   // kit names two modules both give (a test keeps this empty)
  gb.kit = KIT;   // modules can call the kit too (filled as they start)
  for (const d of GB.defs) {
    if (!ON[d.name]) { gb[d.name] = null; continue; }
    const me = { name: d.name, settings: (schema) => moduleSettings(d.name, schema) };
    let out;
    try { out = d.factory(gb, me) || {}; }
    catch (err) { console.error('greybox: module ' + d.name + ' failed to start', err); throw err; }
    gb[d.name] = out;
    if (out.kit) for (const [k, v] of Object.entries(out.kit)) {
      if (k in KIT) { console.warn('greybox: kit.' + k + ' is given by two modules; ' + d.name + ' wins'); KIT_CLASHES.push(k + ' (' + d.name + ')'); }
      Object.defineProperty(KIT, k, Object.getOwnPropertyDescriptor(out.kit, k));
    }
  }
  emit('started');

  // Build the game file's world and things (recorded already, so not recorded again).
  for (const spec of game.things.slice()) { try { place(spec); } catch (err) { console.error('greybox: could not place', spec, err); } }
  emit('placed');

  // The loop. One bad frame never stops the game: the error is reported and the loop carries on.
  const TEST = { hold: false, stepping: false, dt: 1 / 60, render: false };
  let last = performance.now(), frameErrors = 0;
  function frameBody(now) {
    if (TEST.hold && !TEST.stepping) return;
    if (HOLDS.size && !TEST.stepping) { last = now; return; }
    const raw = TEST.stepping ? TEST.dt : clamp((now - last) / 1000, 0, 0.05);
    const dt = raw * TIME.scale;   // TIME.scale slows the world (hit-stop, slow motion: kits/juice); TIME.raw is the real step
    TIME.raw = raw;
    last = now;
    const frozen = FROZEN.size > 0;
    if (!frozen) TIME.t += dt;
    TIME.frame++;
    const draw = !TEST.stepping || TEST.render;
    for (const p of PHASES) {
      if (p === 'render' && !draw) continue;
      if (frozen && !LIVE_WHEN_FROZEN.has(p)) continue;
      if (TIME.prof) { const t0 = performance.now(); for (const f of RUN[p]) f(dt, TIME.t); TIME.prof[p] = (TIME.prof[p] || 0) + performance.now() - t0; continue; }   // kits/perf measures each phase
      for (const f of RUN[p]) f(dt, TIME.t);
    }
  }
  function frame(now) {
    try { frameBody(now); }
    catch (err) {
      if (frameErrors++ < 5) setTimeout(() => { throw err; });
      if (TEST.stepping) throw err;
    }
    if (!TEST.stepping) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Test mode: hold the real-time loop, then step frames at a fixed 60 fps, drawing only when asked.
  const test = {
    hold: (v) => { TEST.hold = v !== false; },
    step: (n, opts) => {
      TEST.stepping = true; TEST.render = !!(opts && opts.render);
      try { for (let i = 0; i < (n || 1); i++) frameBody(performance.now()); }
      finally { TEST.stepping = false; TEST.render = false; }
    },
    seconds: (s, opts) => test.step(Math.round(s / TEST.dt), opts)
  };

  // The game file as it is now (things placed from it or by an editor, settings changed in Tune), ready to save.
  function exportGame() {
    const out = JSON.parse(JSON.stringify(game));
    out.format = FORMAT; out.engine = ENGINE;
    out.settings = Object.assign({}, out.settings);
    for (const [mod, s] of Object.entries(SETTINGS)) {
      const changed = Object.fromEntries(Object.entries(s.values).filter(([k, v]) => v !== s.schema[k].value));
      if (Object.keys(changed).length) out.settings[mod] = Object.assign({}, out.settings[mod], changed); else delete out.settings[mod];
    }
    return out;
  }
  KIT.on = on; KIT.off = off;
  KIT.place = (spec) => place(spec, { record: true });
  KIT.unplace = unplace;
  KIT.replace = replace;
  KIT.placed = () => PLACED.map((r) => ({ spec: r.spec, handle: r.handle, saved: game.things.indexOf(r.spec) >= 0 }));
  KIT.thingDef = (type) => THINGS[type] || null;
  KIT.onUpdate = (f) => phase('react', (dt, t) => f(dt, t, KIT));   // a game's own code, every frame, after everything has moved
  KIT.exportGame = exportGame;
  KIT.gameFile = () => 'window.GREYBOX_GAME = ' + JSON.stringify(exportGame(), null, 1) + ';\n';
  KIT.thingTypes = () => Object.keys(THINGS);
  KIT.settings = () => JSON.parse(JSON.stringify(SETTINGS));
  KIT.set = (mod, key, v) => { const s = SETTINGS[mod]; if (!s || !(key in s.schema)) return false; s.values[key] = v; emit('setting', mod, key, v); return true; };
  KIT.modules = ON;
  KIT.config = game;

  window.greybox = { kit: KIT, gb, test, engine: ENGINE, format: FORMAT, booted: BOOT, upgrade, kitClashes: KIT_CLASHES };
})();
