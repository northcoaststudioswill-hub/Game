/* PLAY AS: player one takes over any character in the world (from greybox v22's 30-play-as.js, now any character
   through the character type): ] (or Play as) switches to the nearest one she is not playing, in turn; the one she
   left goes back to its own brain (the hero stands and waits). A creature plays with its own body: the spider walks
   up walls, the eagle flies. kit.playAs(c) takes over a given one; kit.playAs() goes back to the hero. */
GB.module('playas', { needs: ['character', 'input', 'ui', 'camera', 'hero', 'sound'] }, (gb) => {
  const idle = (c) => { const I = c.intent; I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false; I.vy = undefined; };
  const current = () => gb.character.ALL.find((c) => c.player === 0 && !c.off);
  function take(c) {
    const was = current();
    if (!c || c === was || c.off) return false;
    if (c.player > 0) return false;   // someone else's
    if (was) {
      if (was.riding && gb.kit.dismount) gb.kit.dismount(was);
      was.player = -1; was.brain = was.ownBrain !== undefined ? was.ownBrain : idle; was.ownBrain = undefined;
      was.intent.world = true; was.intent.wx = was.intent.wz = 0;
    }
    if (c.mount && c.mount.rider) return false;
    c.ownBrain = c.brain; c.brain = gb.character.playerBrain(0); c.player = 0;
    if (c.dog) c.dog.mode = 'follow';
    gb.camera.cam.dist = c.creature ? Math.max(gb.camera.cam.dist, c.creature.cfg.camDist * 0.8) : gb.camera.cam.dist;
    gb.ui.toast('Playing as ' + (c === gb.hero.hero ? 'yourself' : (typeof c.name === 'string' && !/^character \d/.test(c.name) ? c.name : (c.creature ? 'the ' + c.creature.id : 'them'))));
    gb.sound.sfx('click');
    gb.emit('playAs', c, was);
    return true;
  }
  function next() {
    const me = current() || gb.hero.hero, p = me.state.pos;
    const list = gb.character.ALL.filter((c) => c !== me && !c.off && c.state && c.player < 1 && !c.out && !(c.mount && c.mount.rider))
      .sort((a, b) => a.state.pos.distanceTo(p) - b.state.pos.distanceTo(p));
    const pick = me !== gb.hero.hero && list[0] && list[0].state.pos.distanceTo(p) > 30 ? gb.hero.hero : list[0];
    return take(pick || gb.hero.hero);
  }
  gb.input.action('playAs', { keys: ['BracketRight'], hint: 'play as the nearest character', players: 'one', when: () => !gb.frozen, touch: { label: 'Play as', menu: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('playAs')) next(); });
  // The camera follows whoever player one plays (creatures and riders have their own, higher focus).
  gb.camera.focus('playAs', () => {
    const c = current();
    if (!c || c === gb.hero.hero || c.creature || !c.state) return null;
    return { x: c.state.pos.x, y: c.state.visY + 1.3 * c.K, z: c.state.pos.z };
  }, 2);
  return { take, next, kit: { playAs: (c) => take(c || gb.hero.hero), playing: () => current(), playNext: () => next() } };
});
