  /* ---------------------------------------------------------------- PLAY AS */
  const CHARS = ['human', 'dog', 'spider', 'eagle', 'snake'].filter((c) => c === 'human' || (c === 'dog' ? MOD.dog : MOD.critters));
  const CHAR_NAME = { human: 'the skeleton', dog: 'the Shiba', spider: 'the spider', eagle: 'the eagle', snake: 'the snake' };
  function switchChar() {
    if (riding) getOff();
    if (P.carry) dropProp(false);
    ctrl = CHARS[(CHARS.indexOf(ctrl) + 1) % CHARS.length];
    if (ctrl === 'dog' && DOG.aboard) dogDisembark();
    DOG.act = null; DOG.mode = 'follow';
    for (const cr of CRITTERS) if (cr.id === ctrl) { cr.act = null; cr.ai.mode = 'start'; }
    const cr = CRITTERS.find((q) => q.id === ctrl);
    cam.dist = ctrl === 'human' ? TUNE.camDist : ctrl === 'dog' ? 3 : cr.cfg.camDist;
    toast('Playing as ' + CHAR_NAME[ctrl]);
    sfx('click');
    uiKey = '';
    renderHints();
  }
  function ctrlFocus() {
    if (ctrl === 'dog') return { x: DOG.pos.x, y: DOG.visY + 0.6, z: DOG.pos.z };
    const cr = CRITTERS.find((q) => q.id === ctrl);
    return { x: cr.pos.x, y: (cr.state === 'wall' ? cr.pos.y + 0.6 : cr.visY) + cr.cfg.camH, z: cr.pos.z };
  }

