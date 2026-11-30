/* CITY: the greybox modern city from greybox v22, east of the training yard (x 40 to 140), as a content pack. A game
   turns it on with "modules": { "city": true }; the room grows east to fit it. Grey blocks, one grid tile = 1 m,
   green = climbable. With the yard on too, it is v22's whole world.

     Streets: an avenue at x 40-49, Middle Street at x 81-89, East Street at x 121-129, Cross Street at z -6 to 2.
     Blocks: Downtown (north-west), Back alley and parking (south-west), Park (north-east),
             Construction site (south-east), Skyline row (the east edge).
     Life: traffic lights on a 22 s cycle, cars and a bus that queue, stop at red and brake (late) for people in the
           road, and pedestrians who walk the blocks, cross on the walk signal, run from beasts, stop and point at a
           spectacle, and get knocked flat (then get up). Tune sets how many cars and people.

   Every piece is a group named "kind:name" in kit.cityPieces(), so a block can be swapped for real art later without
   touching its collision. kit.district() names where player one is. */
GB.module('city', { needs: ['level', 'render', 'character', 'motion', 'sound', 'ui', 'camera'], uses: ['props', 'physics', 'items', 'powers'] }, (gb, me) => {
  const L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const { GREY, LIGHT, DARK, WARM, COOL, CLIMB } = L.colors;
  const levelMeshes = L.levelMeshes, addMesh = (geo, col) => L.addMesh(geo, col);
  const SURF_OF = {};   // colours that are a surface of their own (the park lawn, the site's dirt)
  function box(x, y, z, w, h, d, col, climb) {
    const b = L.box(x, y, z, w, h, d, col, climb);
    if (SURF_OF[col] && !b.solid.surface) b.solid.surface = SURF_OF[col];
    return b;
  }
  const ramp = (x, y, z, w, h, run, dir, col) => L.ramp(x, y, z, w, h, run, dir, col);
  const climbBox = (x, y, z, w, h, d) => box(x, y, z, w, h, d, CLIMB, true);
  if (L.room.x1 < 140) L.setRoom({ x1: 140 });   // the city is east of the yard
  const TUNE = me.settings({
    cars: { value: 10, min: 0, max: 10, step: 1, label: 'Cars' },
    peds: { value: 20, min: 0, max: 40, step: 1, label: 'People walking' },
    carSpeed: { value: 8.5, min: 3, max: 16, step: 0.5, unit: 'm/s', label: 'Car speed' },
    reaction: { value: 0.35, min: 0, max: 1.5, step: 0.05, unit: 's', label: 'Driver reaction' },
    pedKnock: { value: 4.5, min: 2, max: 10, step: 0.5, unit: 'm/s', label: 'Knocks people over at' }
  });
