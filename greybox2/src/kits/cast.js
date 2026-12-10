/* CAST: a game's characters as data. Designs live in the game file's `cast` (made with the character builder or by
   hand), and characters are things placed from them, each with a simple brain:

     "cast": { "guard": { "name": "Guard", "body": "man", "height": 1.9, "build": 0.8, "colors": { ... }, "movement": "heavy" } }
     { "type": "character", "design": "guard", "at": [x, y, z], "yaw": 0, "brain": "patrol", "route": [[x, z], ...] }

   Brains: 'idle' (stands, fidgets), 'skittish' / 'soar' / 'coil' (the spider, eagle and snake behaviours), 'wander' (strolls round its spot, or `area` [x0, z0, x1, z1]), 'patrol' (walks
   `route` on a loop), 'follow' (keeps near the hero; `run` to keep up). A game adds its own with
   kit.brain(name, (opts) => (c, dt) => { c.intent.world = true; c.intent.wx = ...; c.intent.wz = ...; }), where opts is the
   placed thing (so a brain can read its own fields). */
GB.module('cast', { needs: ['character', 'motion', 'hero', 'sound'], uses: ['nav'] }, (gb) => {
  const game = gb.game;
  game.cast = game.cast || {};
  const BRAINS = {};
  const go = (c, tx, tz, speed) => {   // walk (speed ~0.4), jog (~1) towards a point; true when there
    const I = c.intent, P = c.state, dx = tx - P.pos.x, dz = tz - P.pos.z, d = Math.hypot(dx, dz);
    I.world = true;
    if (d < 0.4) { I.wx = I.wz = 0; return true; }
    if (gb.nav) { gb.nav.steer(c, tx, tz, speed * Math.min(1, d)); return false; }   // round walls and cliffs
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
  // Creature behaviours (from greybox v22): the spider rears up and flees when someone comes close, the eagle soars
  // in circles and drops onto perches, the snake coils up, hisses and slithers off.
  const rnd = (a, b) => a + Math.random() * (b - a);
  const toward = (c, x, z, mag) => { const P = c.state, dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz) || 1; c.intent.world = true; c.intent.wx = dx / d * mag; c.intent.wz = dz / d * mag; return d; };
  const still = (c) => { c.intent.world = true; c.intent.wx = c.intent.wz = 0; c.intent.jump = c.intent.sprint = false; c.intent.vy = undefined; };
  const someoneNear = (c, r) => gb.character.ALL.some((o) => o !== c && !o.off && o.state && Math.hypot(o.state.pos.x - c.state.pos.x, o.state.pos.z - c.state.pos.z) < r && Math.abs(o.state.pos.y - c.state.pos.y) < 2.5 && !o.creature);
  const nearest = (c) => { let b = null, bd = Infinity; for (const o of gb.character.ALL) { if (o === c || o.creature || !o.state) continue; const d = o.state.pos.distanceTo(c.state.pos); if (d < bd) { bd = d; b = o; } } return b; };
  BRAINS.skittish = (opts) => {
    const ai = { mode: 'wander', t: 0, target: null };
    return (c, dt) => {
      const cr = c.creature, h = c.home || { x: 0, z: 0 }, home = opts.area || [h.x - 8, h.z - 8, h.x + 8, h.z + 8];
      still(c); ai.t += dt;
      if (!cr) return;
      if ((ai.mode === 'wander' || ai.mode === 'rest') && cr.state === 'land' && someoneNear(c, 4.5)) { ai.mode = 'threat'; ai.t = 0; cr.act = { name: 'rear', t: 0, dur: 1.3, lock: true }; gb.sound.sfx('hiss', 1, cr.pos); }
      if (ai.mode === 'wander') {
        if (!ai.target || ai.t > 9 || cr.stuckT > 2) { ai.target = [rnd(home[0], home[2]), rnd(home[1], home[3])]; ai.t = 0; }
        if (toward(c, ai.target[0], ai.target[1], 0.55) < 1) { ai.mode = 'rest'; ai.t = 0; ai.dur = rnd(2, 4); }
      } else if (ai.mode === 'rest') { if (ai.t > ai.dur) { ai.mode = 'wander'; ai.target = null; } }
      else if (ai.mode === 'threat') { const o = nearest(c); if (o) toward(c, o.state.pos.x, o.state.pos.z, 0.06); if (ai.t > 1.3) { ai.mode = 'flee'; ai.t = 0; } }
      else if (ai.mode === 'flee') { const o = nearest(c); if (o) toward(c, cr.pos.x * 2 - o.state.pos.x, cr.pos.z * 2 - o.state.pos.z, 1); c.intent.sprint = true; if (ai.t > 3) { ai.mode = 'wander'; ai.target = null; } }
    };
  };
  BRAINS.soar = (opts) => {
    const ai = { mode: 'perched', t: 0, dur: rnd(4, 8), perch: 0 };
    return (c, dt) => {
      const cr = c.creature, I = c.intent;
      still(c); ai.t += dt;
      if (!cr) return;
      const h = c.home || { x: 0, y: 0, z: 0 }, ci = opts.circle || { x: h.x, z: h.z, r: 18, y: h.y + 16 }, perches = opts.perches || [[h.x, h.y, h.z]];
      if (ai.mode === 'soar') {
        if (cr.state !== 'fly') I.jump = true;
        const a = Math.atan2(cr.pos.z - ci.z, cr.pos.x - ci.x) + 0.55;
        toward(c, ci.x + Math.cos(a) * ci.r, ci.z + Math.sin(a) * ci.r, 0.8);
        I.vy = clamp((ci.y - cr.pos.y) * 0.6, -4, 5);
        if (ai.t > ai.dur && perches.length) { ai.mode = 'approach'; ai.perch = (ai.perch + 1) % perches.length; ai.t = 0; }
      } else if (ai.mode === 'approach') {
        const p = perches[ai.perch];
        if (cr.state !== 'fly') { ai.mode = 'perched'; ai.t = 0; ai.dur = rnd(10, 18); }
        else {
          const d = toward(c, p[0], p[2], 1);
          if (d > 3) { const m = clamp(d / 15, 0.25, 1); I.wx *= m; I.wz *= m; I.vy = clamp((p[1] + 5 - cr.pos.y) * 0.8, -6, 6); } else { I.wx *= 0.15; I.wz *= 0.15; I.vy = -3.5; }
          if (ai.t > 40) { ai.mode = 'soar'; ai.t = 0; ai.dur = rnd(20, 35); }
        }
      } else if (ai.mode === 'perched') {
        if (cr.state === 'land' && ai.t > 3 && !cr.act && Math.random() < dt * 0.15) { cr.act = { name: Math.random() < 0.5 ? 'preen' : 'screech', t: 0, dur: 1.5 }; if (cr.act.name === 'screech') gb.sound.sfx('screech', 1, cr.pos); }
        if (ai.t > ai.dur || someoneNear(c, 5)) { ai.mode = 'takeoff'; ai.t = 0; cr.act = null; }
      } else if (ai.mode === 'takeoff') { I.jump = true; if (cr.state === 'fly') { ai.mode = 'soar'; ai.t = 0; ai.dur = rnd(20, 35); } }
    };
  };
  BRAINS.coil = (opts) => {
    const ai = { mode: 'start', t: 0, target: null };
    return (c, dt) => {
      const cr = c.creature, h = c.home || { x: 0, z: 0 }, home = opts.area || [h.x - 6, h.z - 6, h.x + 6, h.z + 6];
      still(c); ai.t += dt;
      if (!cr) return;
      if (ai.mode === 'start') { ai.mode = 'coil'; ai.t = 0; ai.dur = rnd(4, 8); cr.act = { name: 'coil', t: 0, dur: Infinity, lock: true }; }
      if (ai.mode !== 'threat' && ai.mode !== 'flee' && someoneNear(c, 3.5)) { ai.mode = 'threat'; ai.t = 0; cr.act = { name: 'threat', t: 0, dur: 1.6, lock: true }; gb.sound.sfx('hiss', 1, cr.pos); }
      if (ai.mode === 'wander') {
        if (!ai.target) ai.target = [rnd(home[0], home[2]), rnd(home[1], home[3])];
        if (toward(c, ai.target[0], ai.target[1], 0.6) < 1.2 || ai.t > 25 || cr.stuckT > 3) { ai.mode = 'coil'; ai.t = 0; ai.dur = rnd(6, 10); ai.target = null; if (cr.state === 'land') cr.act = { name: 'coil', t: 0, dur: Infinity, lock: true }; }
      } else if (ai.mode === 'coil') { if (ai.t > ai.dur) { ai.mode = 'wander'; ai.t = 0; cr.act = null; } }
      else if (ai.mode === 'threat') { if (ai.t > 1.6) { ai.mode = 'flee'; ai.t = 0; } }
      else if (ai.mode === 'flee') { const o = nearest(c); if (o) toward(c, cr.pos.x * 2 - o.state.pos.x, cr.pos.z * 2 - o.state.pos.z, 1); c.intent.sprint = true; if (ai.t > 2.5) { ai.mode = 'wander'; ai.t = 0; ai.target = null; } }
    };
  };
  const brain = (name, opts) => { const B = BRAINS[name || 'idle'] || BRAINS.idle; return B(opts || {}); };

  // A design: its body, colours and movement, from the game file's cast (or given inline).
  const designOf = (spec) => Object.assign({}, typeof spec.design === 'string' ? game.cast[spec.design] || {} : spec.design || {},
    ...['body', 'species', 'size', 'height', 'build', 'colors', 'movement', 'name'].filter((k) => spec[k] !== undefined).map((k) => ({ [k]: spec[k] })));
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
      // v22's kit.spawnCritter: a creature with its own behaviour (opts: area / circle / perches / any thing field)
      spawnCritter: (kind, x, y, z, opts) => gb.kit.place(Object.assign({ type: 'character', design: { species: kind }, at: [x, y || 0, z],
        brain: { spider: 'skittish', eagle: 'soar', snake: 'coil' }[kind] || 'wander' }, opts || {})),
      brain: (name, maker) => { BRAINS[name] = maker; return name; }
    } };
});
