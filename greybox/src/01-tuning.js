  /* ---------------------------------------------------------------- KIT CONFIG
     Greybox is a kit for new games. A game picks what it uses in greybox.config.js (window.GREYBOX_CONFIG), loaded
     before greybox.js; anything left out is on. See templates/new-game for a minimal setup.
       title:   the name in the corner and the tab
       modules: yard, city, cityLife, security, mount, dog, critters, props, physicsToys, goals,
                shapeshift, shifts, powers, shibaTail  (true / false)
       forms:   which beast forms the hero can take, e.g. ['shiba', 'eagle'] (default: all six)
       tune:    starting values for anything in TUNE below
     Modules that are off are never built (yard, city, city life, security, props, goals) or are hidden, parked well
     below the world and never updated (mount, dog, creatures, physics toys), so nothing that refers to them breaks. */
  const CFG = window.GREYBOX_CONFIG || {};
  const MOD = Object.assign({ yard: true, city: true, cityLife: true, security: true, mount: true, dog: true, critters: true, props: true,
    physicsToys: true, goals: true, shapeshift: true, shifts: true, powers: true, shibaTail: true }, CFG.modules || {});
  MOD.cityLife = MOD.cityLife && MOD.city;           // traffic and people need the city
  MOD.security = MOD.security && MOD.cityLife;       // the Techs walk the city's sidewalks
  const PARKED = -500;                               // where switched-off things wait, out of everyone's way

  /* ---------------------------------------------------------------- TUNING */
  const TUNE = {
    walk: 1.6, jog: 4.0, sprint: 6.5, sprintMax: 7.6, crouchSpeed: 1.6,   // m/s; a sprint builds to sprintMax
    bonk: 3.0, knockdown: 5.6,                  // running into a wall faster than this staggers you / knocks you flat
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
  Object.assign(TUNE, CFG.tune || {});

