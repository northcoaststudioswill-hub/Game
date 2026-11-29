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
    shibaTail: true     // the Shiba form's stretchy tail
  },
  forms: ['shiba', 'spider', 'rat', 'snake', 'eagle', 'ocelot'],
  tune: {}              // starting values for anything in TUNE (greybox.js, TUNING section)
};
