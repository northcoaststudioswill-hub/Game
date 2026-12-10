/* MOTION: how every humanoid character moves and is posed: running, jumping, climbing, vaulting, hanging, wall-runs,
   swimming, rolls, kicks, emotes, knock-backs, stumbles and the ragdoll. One module in parts (move, pose, ragdoll,
   reactions), because they share each character's state on every line.

   Each frame every character runs through the same code: the module binds the character it is working on
   (P = its state, anim, nodes, rig, input = its intent, TUNE = its own numbers) for the call, then lets go.

   Kits and content join in through hooks, so this module never names them:
     gb.motion.attach({ name, try(c, ctx) -> bool, update(c, dt) -> bool, pose(c, dt, t) -> bool })
         something that takes over a character's movement while it holds on (ziplines, poles, bars, a tail hang, riding)
     gb.motion.hook(name, fn)   'speed' (c, top) -> top · 'jump' (c, v) -> v · 'landSoft' (c) -> extra softness ·
         'grabAny' (c) -> bool (any wall climbs: gecko grip) · 'crawl' (c) -> bool (stretch: jump at a wall to crawl it) ·
         'knockGuard' (c, dx, dz, heavy) -> true to stop a knock · 'land' (c, speed) -> true to fall through (breakables) ·
         'kick' (c, x, z, fx, fz) -> true if it hit something · 'hazard' (c) -> { vx, vz, heavy } something about to hit it ·
         'glide' (c, wx, wz, mag, dt) · 'narrow' (c) -> extra beam width · 'handsBusy' (c) -> drop what it carries ·
         'act' (c, act, dt) an act's own per-frame code (netted ...) · 'reset' (c)
     gb.motion.poseAct(type, fn(c, dt, t))   the pose for an act type ('netted' ...)
     gb.motion.lookAt(fn(c, consider))       things worth looking at (consider(x, y, z, range))
     gb.motion.afterPose(fn(c, dt, t))       layers over the finished pose (items in hand ...) */
GB.module('motion', { needs: ['character', 'rig', 'render', 'level', 'sound', 'camera', 'ui'] }, (gb, me) => {
  const S = me.settings({
    walk: { value: 1.6, min: 0.8, max: 3, step: 0.1, unit: ' m/s', label: 'Walk speed' },
    jog: { value: 4.0, min: 2, max: 6, step: 0.1, unit: ' m/s', label: 'Jog speed' },
    sprint: { value: 6.5, min: 4, max: 9, step: 0.1, unit: ' m/s', label: 'Sprint speed' },
    sprintMax: { value: 7.6, min: 5, max: 11, step: 0.1, unit: ' m/s', label: 'Top sprint speed' },
    crouchSpeed: { value: 1.6, min: 0.8, max: 3, step: 0.1, unit: ' m/s', label: 'Crouch speed' },
    jumpV: { value: 6.2, min: 4, max: 9, step: 0.1, label: 'Jump strength' },
    gravity: { value: 18, min: 9, max: 30, step: 0.5, label: 'Gravity' },
    bonk: { value: 3.0, min: 1, max: 6, step: 0.1, unit: ' m/s', label: 'Stagger off walls above' },
    knockdown: { value: 5.6, min: 3, max: 9, step: 0.1, unit: ' m/s', label: 'Knocked flat by walls above' },
    breath: { value: 20, min: 5, max: 60, step: 1, unit: ' s', label: 'Air on a dive' },
    climbUp: { value: 1.7, min: 0.8, max: 3, step: 0.1, unit: ' m/s', label: 'Climb speed' },
    climbSide: { value: 1.4, min: 0.6, max: 3, step: 0.1, unit: ' m/s', label: 'Climb sideways' },
    reach: { value: 2.25, min: 1.6, max: 3, step: 0.05, unit: ' m', label: 'Ledge grab from a jump' },
    vault: { value: 1.3, min: 0.8, max: 2, step: 0.05, unit: ' m', label: 'Ledge pull-up standing' },
    catJump: { value: 0.4, min: 0, max: 1, step: 0.05, label: 'Cat legs: extra jump' },
    glideSink: { value: 2.2, min: 0.5, max: 5, step: 0.1, unit: ' m/s', label: 'Glide: sink speed' },
    glideSpeed: { value: 10, min: 5, max: 16, step: 0.5, unit: ' m/s', label: 'Glide: forward speed' },
    tripChance: { value: 0.3, min: 0, max: 1, step: 0.05, label: 'Trip sprinting down steps' },
    slipSlope: { value: 0.8, min: 0.4, max: 1.5, step: 0.05, label: 'Hillside too steep to stand on' },
    radius: { value: 0.3 }, step: { value: 0.32 }, standH: { value: 1.68 }, crouchH: { value: 1.2 }
  });
  const { SIDES, FINGERS, SOLE } = gb.rig;
  const L = gb.level, { solids } = L;
  const { sfx, footstep, landSound, impactSound, scrapeSound } = gb.sound;
  const { EMOTES, EMOTE_LABEL, EMOTE_DUR, SAVED } = gb.character;
  const cam = gb.camera.cam, camera = gb.render.camera;
  const toast = (text) => gb.ui.toast(text);
  const v3 = new T.Vector3();
  const probe = { pos: new T.Vector3(), vel: new T.Vector3() };   // a point to ask the ground about

  // Each character's own numbers: the settings, shaped by its body (size, build, nimble / normal / heavy).
  const MOVE_STYLE = { nimble: { speed: 1.1, jump: 1.08 }, normal: { speed: 1, jump: 1 }, heavy: { speed: 0.84, jump: 0.86 } };
  function tuneFor(c) {
    const t = c.tune || (c.tune = {}), B = c.spec.body, K = c.K, mv = MOVE_STYLE[B.movement] || MOVE_STYLE.normal;
    Object.assign(t, S);
    for (const k of ['walk', 'jog', 'sprint', 'sprintMax', 'crouchSpeed']) t[k] = S[k] * mv.speed * (0.8 + 0.2 * K);
    t.jumpV = S.jumpV * mv.jump * Math.sqrt(K);
    t.standH = B.height; t.crouchH = B.height * 0.715;
    t.radius = 0.3 * (0.75 + 0.25 * K) * c.W;
    t.reach = S.reach * K; t.vault = S.vault * K; t.step = S.step * (0.7 + 0.3 * K);
    const mv2 = c.moves || {};   // the design's own moves: speed, jump, climb (multipliers)
    if (mv2.speed) for (const k of ['walk', 'jog', 'sprint', 'sprintMax', 'crouchSpeed']) t[k] *= mv2.speed;
    if (mv2.jump) t.jumpV *= mv2.jump;
    if (mv2.climb) { t.climbUp = S.climbUp * mv2.climb; t.climbSide = S.climbSide * mv2.climb; }
    if (c.creature) { t.radius = c.state.cfg.radius; t.standH = c.state.cfg.height; t.step = c.state.cfg.step; }
    if (c.tuneOverride) Object.assign(t, c.tuneOverride);
    return t;
  }

  // The character being worked on, and its parts under the names the movement and pose code uses.
  let C = null, P = null, anim = null, rig = null, nodes = null, jointList = null, solePoints = null, input = null, TUNE = null;
  let RIG_SCALE = 1, HERO_K = 1, HERO_W = 1, RD = null, REACT = null;
  function bind(c) {
    const prev = C;
    C = c; P = c.state; anim = c.anim; rig = c.rig; nodes = c.nodes; jointList = c.jointList; solePoints = c.solePoints;
    input = c.intent; TUNE = tuneFor(c); RIG_SCALE = c.scale; HERO_K = c.K; HERO_W = c.W; RD = c.rd; REACT = c.react;
    return prev;
  }
  // Run fn(...) as character c, then put back whoever was bound before (calls can nest across characters).
  function as(c, fn) {
    const prev = bind(c);
    try { return fn(); } finally { if (prev) bind(prev); else C = null; }
  }
  const say = (text) => gb.character.say(C, text);
  // Moves a design can switch off (its `moves.can`): doubleJump, wallJump, wallRun, vault, ledgeHang, climb, roll, slide, kick.
  const MOVES = ['doubleJump', 'wallJump', 'wallRun', 'vault', 'ledgeHang', 'climb', 'roll', 'slide', 'kick'];
  const can = (m) => !(C.moves && C.moves.can && C.moves.can[m] === false);
  const shiftK = (n) => C.k[n] || 0;
  const heroWeight = () => C.weight;

  // Hooks (see the top).
  const ATTACH = [], HOOKS = {}, POSE_ACTS = {}, LOOKS = [], AFTER = [];
  const hook = (name, fn) => { (HOOKS[name] = HOOKS[name] || []).push(fn); return fn; };
  const any = (name, ...a) => { for (const f of HOOKS[name] || []) if (f(C, ...a)) return true; return false; };
  const fold = (name, v, ...a) => { for (const f of HOOKS[name] || []) v = f(C, v, ...a); return v; };
  const sum = (name, ...a) => { let v = 0; for (const f of HOOKS[name] || []) v += f(C, ...a) || 0; return v; };
  const first = (name, ...a) => { for (const f of HOOKS[name] || []) { const r = f(C, ...a); if (r) return r; } return null; };
  const handsBusy = () => { for (const f of HOOKS.handsBusy || []) f(C); };
  const carrying = () => !!(P.carry);
