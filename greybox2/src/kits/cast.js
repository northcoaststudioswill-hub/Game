/* CAST: a game's characters as data. Designs live in the game file's `cast` (made with the character builder or by
   hand), and characters are things placed from them, each with a simple brain:

     "cast": { "guard": { "name": "Guard", "body": "man", "height": 1.9, "build": 0.8, "colors": { ... }, "movement": "heavy" } }
     { "type": "character", "design": "guard", "at": [x, y, z], "yaw": 0, "brain": "patrol", "route": [[x, z], ...] }

   Brains: 'idle' (stands, fidgets), 'wander' (strolls round its spot, or `area` [x0, z0, x1, z1]), 'patrol' (walks
   `route` on a loop), 'follow' (keeps near the hero; `run` to keep up). A game adds its own with
   kit.brain(name, (opts) => (c, dt) => { c.intent.world = true; c.intent.wx = ...; c.intent.wz = ...; }), where opts is the
   placed thing (so a brain can read its own fields). */
GB.module('cast', { needs: ['character', 'motion', 'hero'] }, (gb) => {
  const game = gb.game;
  game.cast = game.cast || {};
  const BRAINS = {};
  const go = (c, tx, tz, speed) => {   // walk (speed ~0.4), jog (~1) towards a point; true when there
    const I = c.intent, P = c.state, dx = tx - P.pos.x, dz = tz - P.pos.z, d = Math.hypot(dx, dz);
    I.world = true;
    if (d < 0.4) { I.wx = I.wz = 0; return true; }
    const k = Math.min(1, d) * speed / d;
    I.wx = dx * k; I.wz = dz * k;
    return false;
  };
  BRAINS.idle = () => (c) => { const I = c.intent; I.world = true; I.wx = I.wz = 0; };
  BRAINS.wander = (opts) => {
    const st = { t: 0, tx: 0, tz: 0 };
    return (c, dt) => {
      const home = c.home || { x: 0, z: 0 }, a = opts.area || [home.x - 5, home.z - 5, home.x + 5, home.z + 5];
      if ((st.t -= dt) <= 0) { st.tx = lerp(a[0], a[2], Math.random()); st.tz = lerp(a[1], a[3], Math.random()); st.t = 4 + Math.random() * 6; }
      go(c, st.tx, st.tz, opts.speed || 0.4);
    };
  };
  BRAINS.patrol = (opts) => {
    const route = opts.route || [], st = { i: 0, wait: 0 };
    return (c, dt) => {
      if (!route.length) return BRAINS.idle()(c);
      if (st.wait > 0) { st.wait -= dt; c.intent.world = true; c.intent.wx = c.intent.wz = 0; return; }
      const [x, z] = route[st.i];
      if (go(c, x, z, opts.speed || 0.45)) { st.i = (st.i + 1) % route.length; st.wait = opts.pause || 0; }
    };
  };
  BRAINS.follow = (opts) => (c) => {
    const h = gb.hero.hero.state.pos, P = c.state, d = Math.hypot(h.x - P.pos.x, h.z - P.pos.z), near = opts.distance || 2;
    const I = c.intent;
    I.sprint = d > 8;
    if (d < near) { I.world = true; I.wx = I.wz = 0; return; }
    go(c, h.x, h.z, d > 5 || opts.run ? 1 : 0.5);
    I.jump = h.y > P.pos.y + 0.6 && P.grounded && Math.random() < 0.05;   // hop up after her
  };
  const brain = (name, opts) => { const B = BRAINS[name || 'idle'] || BRAINS.idle; return B(opts || {}); };

  // A design: its body, colours and movement, from the game file's cast (or given inline).
  const designOf = (spec) => Object.assign({}, typeof spec.design === 'string' ? game.cast[spec.design] || {} : spec.design || {},
    ...['body', 'height', 'build', 'colors', 'movement', 'name'].filter((k) => spec[k] !== undefined).map((k) => ({ [k]: spec[k] })));
  function spawn(spec) {
    const d = designOf(spec), at = spec.at || [0, 0, 0];
    const c = gb.character.make({ name: spec.name || d.name || spec.design || 'character', body: d, colors: d.colors, at, yaw: spec.yaw || 0,
      brain: brain(spec.brain, spec) });
    if (d.movement) c.spec.body.movement = d.movement;
    c.design = typeof spec.design === 'string' ? spec.design : null;
    return c;
  }
  gb.thing('character', { label: 'Character', place: (s) => spawn(s), remove: (c) => gb.character.remove(c) });

  return { BRAINS, brain, spawn, designOf,
    kit: {
      design: (id, cfg) => { if (cfg) game.cast[id] = cfg; return game.cast[id]; },
      designs: () => Object.assign({}, game.cast),
      spawnCharacter: (spec) => spawn(spec),
      brain: (name, maker) => { BRAINS[name] = maker; return name; }
    } };
});
