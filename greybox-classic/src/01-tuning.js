  /* ---------------------------------------------------------------- KIT CONFIG
     Greybox is a kit for new games. A game picks what it uses in greybox.config.js (window.GREYBOX_CONFIG), loaded
     before greybox.js; anything left out is on. See templates/new-game for a minimal setup.
       title:   the name in the corner and the tab
       modules: yard, city, cityLife, security, mount, dog, critters, props, physicsToys, goals,
                shapeshift, shifts, powers, shibaTail, items, stretch  (true / false)
       forms:   which beast forms the hero can take, e.g. ['shiba', 'eagle'] (default: all six)
       tune:    starting values for anything in TUNE below
     Modules that are off are never built (yard, city, city life, security, props, goals) or are hidden, parked well
     below the world and never updated (mount, dog, creatures, physics toys), so nothing that refers to them breaks. */
  // Booted as an import (index.html?boot=import, see IMPORT): a clean new game, every module off, the world arrives by message.
  const BOOT = (() => { try { return new URLSearchParams(location.search).get('boot'); } catch (err) { return null; } })();
  const CFG = BOOT === 'import'
    ? { title: 'Imported world', forms: [], hero: (window.GREYBOX_CONFIG || {}).hero, noShowcaseCrew: true, noShowcaseMission: true, noShowcaseGym: true,
        modules: Object.fromEntries(['yard', 'city', 'cityLife', 'security', 'mount', 'dog', 'critters', 'props', 'physicsToys', 'goals', 'shapeshift', 'shifts', 'powers', 'shibaTail', 'items', 'stretch'].map((k) => [k, false])) }
    : window.GREYBOX_CONFIG || {};
  const MOD = Object.assign({ yard: true, city: true, cityLife: true, security: true, mount: true, dog: true, critters: true, props: true,
    physicsToys: true, goals: true, shapeshift: true, shifts: true, powers: true, shibaTail: true, items: true, stretch: true }, CFG.modules || {});
  MOD.cityLife = MOD.cityLife && MOD.city;           // traffic and people need the city
  MOD.security = MOD.security && MOD.cityLife;       // the Techs walk the city's sidewalks
  const PARKED = -500;                               // where switched-off things wait, out of everyone's way

  /* The hero (config `hero`): a body type, then optional overrides.
       body:      'woman' (1.68 m) | 'man' (1.80 m) | 'child' (1.20 m) | 'elder' (1.65 m, a slight stoop)
       height:    metres;  build: 0 slim .. 1 heavy (joint size and shoulder / hip width)
       colors:    { spine, left, right, bone, skull } joint and bone colours
       movement:  'nimble' | 'normal' | 'heavy' (speeds and jump; each body has its own default)
       abilities: { shifts: [...], forms: [...], powers: [...] } what she starts with (default: everything the modules
                  allow); a game unlocks more with kit.unlock('form', 'eagle'), kit.unlock('power', 'vine') ...
     Every body keeps the same leg chain, so all the animation lines up; proportions come from the torso, head,
     arms and widths, then the whole rig is scaled to the height. */
  const BODIES = {
    woman: { height: 1.68, build: 0.45, shoulder: 0.148, clavX: 0.033, pelvisSide: 0.072, hipX: 0.05, thighIn: 0.012, jointK: 1, headK: 1, spineK: 1, armK: 1, lumbar: 1, stoop: 0, movement: 'normal' },
    man: { height: 1.8, build: 0.55, shoulder: 0.172, clavX: 0.036, pelvisSide: 0.058, hipX: 0.046, thighIn: 0.004, jointK: 1.12, headK: 1, spineK: 1.04, armK: 1.04, lumbar: 0.5, stoop: 0, movement: 'normal' },
    child: { height: 1.2, build: 0.4, shoulder: 0.13, clavX: 0.03, pelvisSide: 0.062, hipX: 0.045, thighIn: 0.006, jointK: 0.95, headK: 1.38, spineK: 1.16, armK: 0.9, lumbar: 1.2, stoop: 0, movement: 'nimble' },
    elder: { height: 1.65, build: 0.55, shoulder: 0.152, clavX: 0.034, pelvisSide: 0.066, hipX: 0.048, thighIn: 0.008, jointK: 1.05, headK: 1, spineK: 0.98, armK: 1, lumbar: 0.3, stoop: 1, movement: 'heavy' }
  };
  const HERO_CFG = CFG.hero || {};
  const HERO = Object.assign({}, BODIES[HERO_CFG.body] || BODIES.woman, HERO_CFG, { body: BODIES[HERO_CFG.body] ? HERO_CFG.body : 'woman' });
  HERO.colors = Object.assign({ spine: 0xffb020, left: 0x3d95ff, right: 0xff5a52, bone: 0xf2f3f5, skull: 0xf2f3f5 }, HERO_CFG.colors || {});
  const HERO_K = HERO.height / 1.68;                 // size against the original hero (reach, the zipline hang ...)
  const HERO_W = 0.92 + 0.16 * HERO.build;           // build: shoulder and hip width
  const HERO_R = HERO.jointK * (0.9 + 0.2 * HERO.build);   // build: joint and bone thickness
  // What she can do right now: 'shift:legs', 'form:eagle', 'power:vine' ... (see abilities above)
  const ABIL = new Set();
  (function () {
    const a = HERO_CFG.abilities || {};
    const all = { shift: ['legs', 'wings', 'grip', 'tail'], form: ['shiba', 'spider', 'rat', 'snake', 'eagle', 'ocelot'], power: ['snare', 'vine', 'launch', 'wall', 'beast', 'stretch'] };
    for (const [kind, names] of Object.entries(all)) for (const n of (a[kind + 's'] || names)) ABIL.add(kind + ':' + n);
  })();
  const can = (kind, name) => ABIL.has(kind + ':' + name);
  // Events a game can listen to (kit.on): knock, pickup, transform, goal, checkpoint, save, load, mission ...
  const EVT = { fns: {}, on(name, f) { (this.fns[name] = this.fns[name] || []).push(f); return f; },
    emit(name, ...a) { for (const f of this.fns[name] || []) { try { f(...a); } catch (err) { console.error(err); } } } };
  const RESPAWN = { at: null, yaw: 0 };   // the last checkpoint (SAVE)

  /* ---------------------------------------------------------------- TUNING */
  const TUNE = {
    walk: 1.6, jog: 4.0, sprint: 6.5, sprintMax: 7.6, crouchSpeed: 1.6,   // m/s; a sprint builds to sprintMax
    bonk: 3.0, knockdown: 5.6,                  // running into a wall faster than this staggers you / knocks you flat
    breath: 20,                                 // seconds of air on a dive
    jumpV: 6.2, gravity: 18,                    // jump apex is about 1.07 m
    radius: 0.3, step: 0.32,                    // body radius, tallest ledge walked up without jumping
    standH: 1.68, crouchH: 1.2,
    camDist: 4.6, padLook: 2.8, mouseLook: 0.0045, touchLook: 0.006,
    deadzone: 0.16,
    climbUp: 1.7, climbSide: 1.4,                // climbing speeds on green walls, m/s
    reach: 2.25, vault: 1.3,                      // highest ledge you can grab from a jump / pull onto from standing
    // The rest can also be changed live in the Tune panel (saved on this device).
    catJump: 0.4, glideSink: 2.2, glideSpeed: 10, hangPump: 2.4, tripChance: 0.3, shoveSpeed: 0.8,
    reaction: 0.35, carSpeed: 8.5, cars: 10, peds: 20, pedKnock: 4.5
  };
  // Size and movement style from the hero settings, then the game's own starting values.
  {
    const mv = { nimble: { speed: 1.1, jump: 1.08 }, normal: { speed: 1, jump: 1 }, heavy: { speed: 0.84, jump: 0.86 } }[HERO.movement] || { speed: 1, jump: 1 };
    for (const k of ['walk', 'jog', 'sprint', 'sprintMax', 'crouchSpeed']) TUNE[k] *= mv.speed * (0.8 + 0.2 * HERO_K);
    TUNE.jumpV *= mv.jump * Math.sqrt(HERO_K);
    TUNE.standH = HERO.height; TUNE.crouchH = HERO.height * 0.715;
    TUNE.radius = 0.3 * (0.75 + 0.25 * HERO_K) * HERO_W;
    TUNE.reach *= HERO_K; TUNE.vault *= HERO_K; TUNE.step *= 0.7 + 0.3 * HERO_K; TUNE.camDist *= 0.8 + 0.2 * HERO_K;
  }
  Object.assign(TUNE, CFG.tune || {});

