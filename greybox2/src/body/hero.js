/* HERO: player one's character, made from the game file's `hero` ({ body, height, build, colors, movement }), with
   the controls every humanoid player has and the camera following her. Players two to four are the same kind of
   character on other controllers (kits/players). */
GB.module('hero', { needs: ['character', 'motion', 'input', 'camera', 'ui'] }, (gb) => {
  const I = gb.input;
  // The body's own controls. Kits add theirs (transform, items, powers ...) the same way.
  I.action('jump', { keys: ['Space'], pad: 0, held: true, hint: 'jump, again in the air', touch: { label: 'JUMP', slot: 'jump' } });
  I.action('sprint', { keys: ['ShiftLeft', 'ShiftRight'], pad: 7, held: true, hint: 'sprint', touch: { label: 'SPRINT', slot: 'sprint', toggle: true } });
  I.action('crouch', { keys: ['KeyC', 'ControlLeft'], pad: 1, held: true, hint: 'crouch / slide', touch: { label: 'CROUCH', slot: 'crouch' } });
  I.action('roll', { keys: ['KeyQ'], pad: 5, hint: 'roll (standing: kick)', touch: { label: 'ROLL', slot: 'roll' } });
  I.action('kick', { keys: ['KeyF'], hint: 'kick' });
  I.action('walk', { keys: ['KeyZ'], hint: 'walk / jog' });
  I.action('flop', { keys: ['KeyX'], pad: 10, hint: 'flop' });
  I.action('reset', { keys: ['KeyR'], padHold: 9, players: 'one', hint: 'reset', touch: { label: 'Reset', menu: true } });
  for (let e = 1; e <= 9; e++) I.action('emote' + e, { keys: ['Digit' + e], pad: [12, 15, 13, 14][e - 1] === undefined ? null : [12, 15, 13, 14][e - 1], hint: e === 1 ? 'emotes (1-9, d-pad)' : '' });
  I.action('emoteNext', { keys: [], pad: 11, hint: 'next emote', touch: { label: 'Emote', menu: true } });

  const H = gb.config.hero || {};
  const spawnAt = gb.config.spawn || [0, 0, 0];
  const hero = gb.character.make({ name: 'hero', body: H, colors: H.colors, brain: gb.character.playerBrain(0), player: 0, at: spawnAt, yaw: gb.config.spawnYaw || 0 });
  if (H.movement) hero.spec.body.movement = H.movement;

  // The camera follows her: chest height, lower when she crouches.
  gb.camera.focus('hero', () => {
    if (hero.off) return null;
    const P = hero.state;
    return { x: P.pos.x, y: P.visY + lerp(1.3, 0.95, hero.anim.crouch || 0) * hero.K, z: P.pos.z };
  }, 0);
  gb.camera.cam.dist *= 0.8 + 0.2 * hero.K;
  gb.camera.cam.yaw = (gb.config.spawnYaw || 0) + Math.PI;

  return { hero,
    kit: {
      hero, get player() { return hero.state; }, nodes: hero.nodes,
      heroPosition: () => hero.state.pos.clone(),
      teleport: (x, y, z) => gb.motion.teleport(hero, x, y, z),
      respawn: () => gb.motion.spawn(hero),
      say: (text) => gb.character.say(hero, text)
    } };
});
