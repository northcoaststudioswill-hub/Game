/* Greybox kit configuration for this showcase: every module on. A new game gets its own copy of this file
   (see templates/new-game) and switches off what it doesn't need. Anything not listed here stays on. */
window.GREYBOX_CONFIG = {
  title: 'Greybox Joint Rig',
  modules: {
    yard: true,         // the training yard: steps, jump course, lake, climbing gym, ziplines, moving platforms
    city: true,         // the greybox city east of the yard
    cityLife: true,     // traffic lights, cars, the bus and pedestrians (needs city)
    security: true,     // the security Techs, drones, jammers and nets (needs cityLife)
    mount: true,        // the giant flying ocelot you can ride
    dog: true,          // the Shiba companion and its ball
    critters: true,     // the spider, eagle and snake living in the level
    props: true,        // crates, beach balls and the bowling ball
    physicsToys: true,  // the seesaw and the wrecking ball
    goals: true,        // rings and flags to collect
    shapeshift: true,   // turning into beasts (see forms)
    shifts: true,       // partial shifts: cat legs, glide wings, gecko grip, balance tail
    powers: true,       // Command powers: snare, vine, root launch, root wall, and each beast's own
    shibaTail: true,    // the Shiba form's stretchy tail
    items: true,        // weapons and tools: melee, bow, taser, shield, rope, flashlight, phone, chains
    stretch: true       // stretchy arms and legs: swing, grab and yank, slingshot, spring jump
  },
  forms: ['shiba', 'spider', 'rat', 'snake', 'eagle', 'ocelot'],
  hero: {
    body: 'woman',          // 'woman' (1.68 m) | 'man' (1.80 m) | 'child' (1.20 m) | 'elder' (1.65 m, a slight stoop)
    // height: 1.68,       // metres, overrides the body's
    // build: 0.45,        // 0 slim .. 1 heavy
    // movement: 'normal', // 'nimble' | 'normal' | 'heavy'
    // colors: { spine: 0xffb020, left: 0x3d95ff, right: 0xff5a52, bone: 0xf2f3f5, skull: 0xf2f3f5 },
    // abilities: { shifts: ['legs'], forms: ['shiba'], powers: ['snare'] }   // what she starts with; kit.unlock() adds more
  },
  items: {                // weapons and tools (module 'items'); kit.itemTypes() lists them
    start: [],            // what she carries from the start, e.g. ['baton', 'phone']
    world: [              // [type, x, y, z, yaw] lying in the level to pick up
      ['baton', -3, 0, 3], ['bat', -2, 0, 3], ['crowbar', -1, 0, 3], ['pipe', 0, 0, 3.4], ['bow', 1, 0, 3], ['slingshot', 2, 0, 3],
      ['taser', 3, 0, 3], ['shield', -3, 0, 4.6], ['rope', -1.8, 0, 4.6], ['flashlight', -0.6, 0, 4.6], ['phone', 0.6, 0, 4.6],
      ['chain', 1.8, 0, 4.6], ['nunchucks', 3, 0, 4.6], ['whip', 4.2, 0, 4.6]
    ]
  },
  assets: {               // real art over the greybox (see README, Assets); serve the folder: python3 -m http.server
    // hero: { url: 'models/hero.glb', boneMap: 'mixamo' },               // a rigged character driven by her skeleton
    // forms: { shiba: { url: 'models/shiba.glb', boneMap: { Hips: 'pelvis', Spine: 'spine1' } } },
    // dog: { url: 'models/dog.glb', boneMap: { ... } },  mount: { ... },
    // pieces: [ { target: 'building:Office tower', url: 'models/office.glb' } ]   // a model in place of a grey piece
  },
  quality: 'auto',       // shadows: 'auto' (from the device, steps down below 50 fps) | 'high' | 'medium' | 'low'
  sounds: {},             // your own audio files by sound name, e.g. { 'step:grass': ['sounds/grass1.ogg'], bonk: 'sounds/bonk.wav' }
  players: 1,             // 2: a second hero on a second controller, sharing the camera (also Menu > 2 Players)
  tune: {}              // starting values for anything in TUNE (greybox.js, TUNING section)
};
