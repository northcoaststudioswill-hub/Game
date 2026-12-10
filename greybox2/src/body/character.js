/* CHARACTER: the one character type. The hero, players two to four, and (as they are ported) the crew, the walkers
   and the creatures are all characters:

     Character = skeleton (gb.rig) + state (what the body is doing, gb.motion) + animation (gb.motion)
               + brain (who drives it: a player's controls, an AI, a replay)

   gb.character.make({ name, body, colors, brain, at: [x, y, z], yaw }) builds one; every running body module gives it
   its parts (gb.on('character', c => ...)). A brain is a function (c, dt) that fills c.intent each frame:
     { mx, my (stick, camera-relative) | wx, wz (a world direction), sprint, up, down, jump, crouch, roll, kick, flop,
       walk, emote (0-8 or false), emoteNext, reset, pressed(action) }
   Traits kits change: c.k (legs, tail, wings, grip: 0..1 partial shifts), c.stride (stilts), c.weight (1 = an adult). */
GB.module('character', { needs: ['rig', 'render', 'input', 'camera', 'ui'] }, (gb) => {
  const ALL = [];
  const blankIntent = () => ({ mx: 0, my: 0, wx: null, wz: null, sprint: false, up: false, down: false, jump: false, crouch: false, roll: false, kick: false,
    flop: false, walk: false, emote: false, emoteNext: false, reset: false, world: false, pressed: () => false, held: () => false });
  let ids = 0;
  // Skeletons other than the humanoid (gb.creatures registers the Shiba, spider, eagle ...): body.species picks one.
  const RIG_MAKERS = {};
  function partsFor(cfg, colors) {
    const mk = cfg.species && RIG_MAKERS[cfg.species];
    if (mk) return mk(cfg, colors);
    const spec = gb.rig.humanoid(cfg);
    return { spec, parts: gb.rig.build(spec, colors) };
  }
  function make(opts) {
    opts = opts || {};
    const { spec, parts } = partsFor(Object.assign({}, opts.body && typeof opts.body === 'object' ? opts.body : { body: opts.body }, opts.colors ? { colors: opts.colors } : {}), opts.colors);
    const c = Object.assign(parts, {
      id: ++ids, name: opts.name || 'character ' + ids, spec, K: spec.K, W: spec.W, scale: spec.scale,
      brain: opts.brain || null, intent: blankIntent(), k: { legs: 0, tail: 0, wings: 0, grip: 0 }, stride: 1, flags: {},
      weight: spec.K * spec.K * spec.K * spec.W, player: opts.player === undefined ? -1 : opts.player, off: false, data: {},
      bodyCfg: Object.assign({}, opts.body && typeof opts.body === 'object' ? opts.body : { body: opts.body }, opts.colors ? { colors: opts.colors } : {})
    });
    c.moves = c.bodyCfg.moves || null;   // the design's own moves (speed, jump, climb, strength, can)
    if (c.moves && c.moves.strength) c.weight *= c.moves.strength;
    ALL.push(c);
    gb.emit('character', c, opts);   // body modules give it a state, an animation ...
    if (c.state && opts.at) { c.state.pos.set(opts.at[0], opts.at[1] || 0, opts.at[2]); c.state.visY = c.state.pos.y; }
    if (c.state && opts.yaw !== undefined) c.state.yaw = opts.yaw;
    return c;
  }
  // A new body for a character (the character builder): same place, same state, a fresh skeleton.
  function rebuild(c, bodyCfg, colors) {
    const cfg = Object.assign({}, bodyCfg && typeof bodyCfg === 'object' ? bodyCfg : { body: bodyCfg }, colors ? { colors } : {});
    const { spec, parts } = partsFor(cfg, colors || cfg.colors);
    parts.rig.position.copy(c.rig.position); parts.rig.rotation.copy(c.rig.rotation); parts.rig.visible = c.rig.visible;
    gb.render.dispose(c.rig);
    Object.assign(c, parts, { spec, K: spec.K, W: spec.W, scale: spec.scale, weight: spec.K * spec.K * spec.K * spec.W * ((cfg.moves && cfg.moves.strength) || 1), bodyCfg: cfg, moves: cfg.moves || null });
    gb.emit('rebuild', c);
    return c;
  }
  function remove(c) {
    const i = ALL.indexOf(c); if (i < 0) return;
    ALL.splice(i, 1); gb.emit('characterGone', c);
    gb.render.dispose(c.rig);
  }
  // A brain for a player: reads gb.input.player(i) into the intent. Camera-relative, like the old hero.
  function playerBrain(i) {
    return (c) => {
      const p = gb.input.player(i), I = c.intent;
      I.world = false; I.mx = p.mx; I.my = p.my;
      I.sprint = p.held('sprint'); I.up = p.held('jump'); I.down = p.held('crouch');
      for (const n of ['jump', 'crouch', 'roll', 'kick', 'flop', 'walk', 'emoteNext', 'reset']) I[n] = p.pressed(n);
      I.emote = false;
      for (let e = 0; e < 9; e++) if (p.pressed('emote' + (e + 1))) I.emote = e;
      I.pressed = (n) => p.pressed(n); I.held = (n) => p.held(n);
    };
  }
  // Each frame, every character's brain decides what it wants (after the controls are read, before anything moves).
  gb.phase('think', (dt) => { for (const c of ALL) if (!c.off && c.brain) c.brain(c, dt); });
  // The world direction a character wants to go, from its intent (camera-relative for players).
  function wish(c) {
    const I = c.intent;
    if (I.world) { const mag = Math.min(1, Math.hypot(I.wx, I.wz)); return { wx: I.wx, wz: I.wz, mag }; }
    const yaw = c.camYaw != null ? c.camYaw : gb.camera.cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);   // camYaw: their own view (kits/splitview)
    const wx = fx * I.my + rx * I.mx, wz = fz * I.my + rz * I.mx;
    return { wx, wz, mag: Math.min(1, Math.hypot(wx, wz)) };
  }
  // Emotes every humanoid knows (1-9 and the Emote button), shared by the movement and the pose code.
  const EMOTES = ['wave', 'cheer', 'sit', 'dance', 'point', 'bow', 'lie', 'tpose', 'mine', 'shoulders', 'fan', 'lounge', 'command'];
  const EMOTE_LABEL = { wave: 'Wave', cheer: 'Cheer', sit: 'Sit', dance: 'Dance', point: 'Point', bow: 'Bow', lie: 'Lie down', tpose: 'T-pose',
    mine: 'My pose', shoulders: 'Shoulder roll', fan: 'Fan dance', lounge: 'Lounge', command: 'Command', pet: 'Pet', throw: 'Throw', pant: 'Catching breath' };
  const EMOTE_DUR = { pant: 2.4, wave: 2.6, cheer: 2.2, point: 2.6, bow: 2.2, stretch: 3, lookHand: 2.6, shrug: 1.8, shoulders: 2.8, fold: 5.5, hips: 4.5, settle: 3.6, fan: 5.4, command: 1.8, pet: 2.6, throw: 0.55 };
  const SAVED = { human: null };   // poses saved in pose mode, by character kind ('mine')
  try { SAVED.human = JSON.parse(localStorage.getItem('greybox-pose-human') || 'null'); } catch (err) { /* storage blocked */ }

  // Speech bubbles over a character's head ("Oof!").
  const bubbles = [];
  function say(c, text, seconds) {
    let b = bubbles.find((q) => q.c === c);
    if (!b) { b = { c, label: gb.ui.label('', 'background:#fff;color:#14181d;font:700 12px system-ui,sans-serif;padding:3px 7px;border-radius:10px'), t: 0 }; bubbles.push(b); }
    b.label.el.textContent = text; b.t = seconds || 1.4; c.sayT = Math.min(b.t, 0.35 + text.length * 0.06);   // kits/faces moves the mouth while this lasts
  }
  const headPos = new T.Vector3();
  gb.phase('ui', (dt) => {
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.t -= dt;
      if (b.t <= 0 || !b.c.nodes.head) { b.label.remove(); bubbles.splice(i, 1); continue; }
      b.c.nodes.head.getWorldPosition(headPos); headPos.y += 0.35 * b.c.K;
      b.label.at(headPos, gb.render.camera);
      b.label.el.style.transform += ' translate(-50%,-100%)';
    }
  });
  return { ALL, make, rebuild, remove, rigMaker: (species, fn) => { RIG_MAKERS[species] = fn; }, species: () => Object.keys(RIG_MAKERS), playerBrain, wish, blankIntent, EMOTES, EMOTE_LABEL, EMOTE_DUR, SAVED, say,
    kit: { characters: () => ALL.slice(), makeCharacter: (opts) => make(opts) } };
});
