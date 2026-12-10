/* A new game on the greybox kit. Start lean: just the rig, movement, the camera and input on keyboard,
   Xbox controller and touch, in an empty greybox room. Switch modules on as the game needs them. */
window.GREYBOX_CONFIG = {
  title: 'New Game',
  modules: {
    yard: false, city: false, cityLife: false, security: false,
    mount: false, dog: false, critters: false, props: false, physicsToys: false, goals: false,
    shapeshift: false, shifts: false, powers: false, shibaTail: false, items: false, stretch: false
  },
  forms: [],
  hero: {
    body: 'woman',          // 'woman' (1.68 m) | 'man' (1.80 m) | 'child' (1.20 m) | 'elder' (1.65 m, a slight stoop)
    // height: 1.68,       // metres, overrides the body's
    // build: 0.45,        // 0 slim .. 1 heavy
    // movement: 'normal', // 'nimble' | 'normal' | 'heavy'
    // colors: { spine: 0xffb020, left: 0x3d95ff, right: 0xff5a52, bone: 0xf2f3f5, skull: 0xf2f3f5 },
    // abilities: { shifts: ['legs'], forms: ['shiba'], powers: ['snare'] }   // what she starts with; kit.unlock() adds more
  },
  items: {                // weapons and tools: switch the module on (items: true) to use them
    start: [],            // e.g. ['baton', 'phone']; kit.give('bow') adds one in game.js
    world: []             // [type, x, y, z, yaw] to pick up, e.g. ['bat', 2, 0, 4]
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
  tune: {}
};
