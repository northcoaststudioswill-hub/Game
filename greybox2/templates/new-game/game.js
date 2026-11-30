/* This game's own code. It runs after greybox.js has built everything in game.greybox.js, so window.greybox.kit is
   ready. Most of a game lives in the game file (level pieces, the hero, the cast); code is for what data can't say.
     Level:     box, ramp, climbBox, pool, mover, place({ type, ... }), unplace
     Movement:  zipline, pole, bar, ladder, trampoline
     People:    hero, player, makeCharacter, spawnCharacter({ design, at, brain }), design(id, cfg), brain(name, maker),
                characters(), teleport, respawn, builder()
     Input:     bind(name, { keys, pad, padHold, touch, hint }), pressed(name), held(name)
     Feedback:  toast, say, sfx, sound(name, files), surface, volume
     The file:  exportGame(), gameFile(), settings(), set(module, key, value)
   Positions are metres: x and z on the ground (the room is -40..40), y up. */
(function () {
  const kit = window.greybox.kit;
  kit.toast('Welcome: try the pole, the bar, the ladder and the zipline');
})();
