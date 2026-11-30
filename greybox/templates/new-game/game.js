/* Your game's own code. It runs after greybox.js, so window.greybox.kit is ready. Positions are metres: x and z
   along the ground (the room is x -40..40, z -40..40 with the city off), y up. The full list is in the kit README.
     Level:      box, ramp, climbBox, building, fireEscape, zipline, mover
     Interiors:  interior(spec), apartment(x, z), walkUp(x, z, floors), shop(x, z), subway(x, z, length), furniture(type, x, y, z, rot)
     Things:     addProp, car, tree, lamp, bench
     Life:       pedestrians(route, count), securityTech(route), spawnCritter('spider' | 'snake' | 'eagle', x, y, z)
     Logic:      trigger(area, onEnter, onLeave, show), onUpdate((dt, t) => ...), heroPosition(), teleport(x, y, z)
     Progress:   save(slot), load(slot), checkpoint(x, y, z), mission({ id, title, steps }), startMission(id), dialogue(lines), on(event, fn), data
     Items:      item(type, x, y, z), give(type), take(type), draw(type), held(), onItemUse(fn), defineItem(name, def)  (switch the items module on)
     Art:        attachModel('hero' | 'form:shiba' | 'dog' | 'mount', url, { boneMap }), swapPiece(prop | box | meshes | interior | name, url), modelView(v)
     Feedback:   toast(text), say(text), sfx(name, loudness, pos), sound(name, files) to use your own audio, surface(box, 'metal')
     Everything: THREE, scene, camera, player, tune, modules, config, solids, nodes */
(function () {
  if (window.greybox.booted) return;   // booted as an imported world (a separate game): this game's own level stays out
  const kit = window.greybox.kit;
  // A first playground: a ramp to a platform, a climbing wall, a crate.
  kit.ramp(4, 0, 6, 3, 1.5, 4, '+x', 0xbcc1c7);
  kit.box(8, 0, 6, 4, 1.5, 4, 0x9aa0a7);
  kit.climbBox(-6, 0, 8, 4, 4, 1);
  kit.addProp('crate', -2, 0, 4);
  // A small street corner: a building with a drainpipe to its roof and a fire escape, a parked car, trees, a lamp.
  kit.building(14, -16, 24, -6, 9, { pipes: [['w', 5]], door: ['n', 5], roof: [[3, 3, 'ac'], [7, 6, 'tank']] });
  kit.fireEscape(15, -6, 'n', 3);
  kit.car(10, -12, false);
  kit.tree(-12, -10); kit.tree(-16, -4); kit.lamp(10, -4); kit.bench(-14, -14, true);
  // A zipline off the roof, and a platform that drifts back and forth.
  kit.zipline([22, 9.15 + 2.06, -14], [-4, 3, -24]);
  kit.mover(3, 0.3, 3, null, (t) => [-20 + 6 * Math.sin(t * 0.4), 2.5, 18]);
  // Some people walking a loop round the corner, and a spider living in the far corner.
  kit.pedestrians([[-20, -20], [6, -20], [6, -2], [-20, -2]], 6);
  kit.spawnCritter('spider', -30, 0, 28, { home: [-36, -24, 22, 34] });
  // A shop to walk into (doors swing open, the camera cuts away indoors).
  kit.shop(-30, -36);
  // A goal ring on the platform, and a zone that greets her when she gets there.
  const T = kit.THREE, goal = new T.Mesh(new T.TorusGeometry(0.6, 0.08, 8, 32), new T.MeshStandardMaterial({ color: 0xffb020 }));
  goal.position.set(8, 3, 6); kit.scene.add(goal);
  kit.trigger({ x0: 6, x1: 10, z0: 4, z1: 8, y0: 1 }, () => { kit.toast('You made it'); kit.sfx('ring'); }, null, true);
  kit.onUpdate((dt, t) => { goal.rotation.y = t; });
  // Real art (needs the folder served: python3 -m http.server). Try the test character over the skeleton (0 flips views):
  // kit.attachModel('hero', 'examples/test-person.glb', { boneMap: 'mixamo' });
  // A checkpoint by the start, and a first mission to the shop.
  kit.checkpoint(2, 0, -2, { name: 'Start' });
  kit.mission({ id: 'first', title: 'First errand', giver: [-4, 0, -2], steps: [
    { text: 'Walk to the shop', goal: { reach: [-24, 0, -31], radius: 3 }, time: 60 },
    { text: 'Back to the platform', goal: { reach: [8, 1.5, 6], radius: 2 } }
  ] });
  kit.toast('Welcome: climb onto the platform');
})();
