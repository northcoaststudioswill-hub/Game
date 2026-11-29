/* Your game's own code. It runs after greybox.js, so window.greybox.kit is ready:
     kit.box(x, y, z, w, h, d, color, climbable)   a solid block (x, z = centre, y = underside, metres)
     kit.ramp(x, y, z, w, h, run, '+x' | '-x' | '+z' | '-z', color)
     kit.climbBox(x, y, z, w, h, d)                a green block she can climb
     kit.addProp('crate' | 'bigcrate' | 'beachball' | 'bowlingball', x, y, z)
     kit.onUpdate((dt, t) => { ... })              runs every frame
     kit.heroPosition(), kit.teleport(x, y, z), kit.toast(text), kit.say(text), kit.sfx(name)
     kit.THREE, kit.scene, kit.camera, kit.player, kit.tune, kit.modules  for anything else */
(function () {
  const kit = window.greybox.kit;
  // A first room to play in: a platform, a ramp up to it, a climbing wall and a crate.
  kit.ramp(4, 0, 6, 3, 1.5, 4, '+x', 0xbcc1c7);
  kit.box(8, 0, 6, 4, 1.5, 4, 0x9aa0a7);
  kit.climbBox(-6, 0, 8, 4, 4, 1);
  kit.addProp('crate', -2, 0, 4);
  // A goal marker: reach it and say so.
  const T = kit.THREE, goal = new T.Mesh(new T.TorusGeometry(0.6, 0.08, 8, 32), new T.MeshStandardMaterial({ color: 0xffb020 }));
  goal.position.set(8, 3, 6); kit.scene.add(goal);
  let reached = false;
  kit.onUpdate((dt, t) => {
    goal.rotation.y = t;
    if (!reached && kit.heroPosition().distanceTo(goal.position) < 1.6) { reached = true; kit.toast('You made it'); kit.sfx('ring'); }
  });
  kit.toast('Welcome: climb onto the platform');
})();
