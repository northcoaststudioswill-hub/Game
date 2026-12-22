'use strict';
/* SECOND CHANCE - the prologue: SEVEN HOURS EARLIER. Told like a Coben episode: it opens cold on the body in Halloran
   Alley at 11:47, then goes back to the afternoon and lets the player be Dez while he is still alive. A courier's
   rounds on Ferry Street teach the game as they go: walking and looking, talking (SMART or STRAIGHT), running, climbing
   a ladder, a fight before he has any powers, and two clues pinned together on the board. Along the way a stranger in a
   grey bowler says one sentence about Josie, the sister Dez hasn't seen in eleven years, and the case starts there.
   It ends with Nell offering the Parish Drop, and hands over to Friday's own cold open (story.js) at 11:31.
   Runs on the Friday script's block; nothing is saved until it is over. */
(function () {
  const G = SC.gfx, W = SC.world, U = SC.ui, P = SC.pose, pl = SC.player, cam = SC.cam, FX = G.fx, PI = Math.PI;
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const S = () => SC.story;
  const PR = SC.prologue = { on: false, obj: '', goal: null, step: null, t: 0 };
  const timers = [];
  const after = (t, fn) => timers.push({ t, fn });

  /* ---------- who is in it ---------- */
  const SPECS = SC.SPECS, civ = (base, o, pal) => Object.assign({}, SPECS[base], { civ: true }, o, { pal: Object.assign({}, SPECS[base].pal, pal) });
  SPECS.pruss = civ('clerk', { face: 'gen:d9b89a:old:e8e8e8', h: 0.96, b: 0.92, hat: 'brim', book: false, coat: true }, { skin: 0xd9b89a, top: 0x5a5448, trim: 0x34302a, shirt: 0xd9d2bf, tie: 0x34302a, pants: 0x3a3a3e, hair: 0xe8e8e8, wrap: 0x5a5448 });
  SPECS.thug = civ('hero', { face: 'gen:c9946c:stern:2a2420', h: 1.02, b: 1.1, coat: false, scarf: false, glowHand: false, hat: 'brim', civ: false }, { skin: 0xc9946c, top: 0x3a3a34, trim: 0x22221e, shirt: 0x8a8070, tie: 0x22221e, pants: 0x2a2a2e, hair: 0x2a2420, streak: 0x2a2420, glove: 0x22221e, wrap: 0x3a3a34 });
  SPECS.youngdez = Object.assign({}, SPECS.hero, { h: 0.94, coat: false, glowHand: false });
  SPECS.youngjosie = Object.assign({}, SPECS.josie, { h: 0.84, b: 0.8 });
  // living men, before Dez has any powers: a little weaker than a Hollow, and they hit softer
  SC.KINDS.thug = Object.assign({}, SC.KINDS.hollow, { hp: 30, dmg: 7, speed: 3.6, cool: [1.3, 2.5], double: 0 });
  Object.assign(U.SPEAK, { pruss: { name: 'OLD MAN PRUSS', kind: 'pruss', bg: 0x34302a, cls: '' }, grey: { name: 'A MAN IN A GREY BOWLER', kind: 'grey', bg: 0x3a3e4a, cls: 'dark' }, thug: { name: 'A MAN IN A FLAT HAT', kind: 'thug', bg: 0x22221e, cls: 'dark' } });
  U.CAST.push(['pruss', () => 'Old Man Pruss. Keeps pigeons on the roof above Ferry Street and opinions about everybody below it.']);

  const people = [];
  function person(kind, x, y, z, yaw, pose) {
    const m = SC.makeHumanoid(kind); W.areaRoot.add(m.group);
    const p = { m, kind, x, y, z, yaw, pose: pose || (t => P.idle(t)), face: 'neutral', t: Math.random() * 9, on: true, walk: null };
    m.group.position.set(x, y, z); m.group.rotation.y = yaw; m.anim.apply(p.pose(0), 999, 0.016);
    people.push(p); return p;
  }
  function tickPeople(dt) {
    people.forEach(p => { const g = p.m.group; g.visible = p.on; if (!p.on) return; p.t += dt;
      if (p.walk) { const w = p.walk, dx = w.x - p.x, dz = w.z - p.z, d = Math.hypot(dx, dz);
        if (d < 0.2) { p.walk = null; if (w.done) w.done(); } else { const sp = Math.min(d, (w.sp || 1.4) * dt); p.x += dx / d * sp; p.z += dz / d * sp; p.yaw = Math.atan2(dx, dz); p.ph = (p.ph || 0) + dt * 6.5; } }
      g.position.set(p.x, p.y, p.z); g.rotation.y = p.yaw;
      const near = SC.dist2(pl.pos.x, pl.pos.z, p.x, p.z) < 5 && Math.abs(pl.pos.y - p.y) < 2;
      if (near && !p.walk) p.m.anim.lookAt(pl.pos.x, pl.pos.y + 1.6, pl.pos.z, 0.9);
      p.m.anim.apply(p.walk ? P.walk(p.ph, 0.4) : SC.habit(p.kind, p.pose(p.t), p.t, !near), 7, Math.max(dt, 0.0001)); p.m.face(p.face); });
  }
  const smart = (label, lines, fn) => ({ label, tone: 'smart', lines, fn });
  const straight = (label, lines, fn) => ({ label, tone: 'straight', lines, fn });

  /* ---------- teaching, as it comes up ---------- */
  const CO = {
    move: { n: 'FIRST STEPS', touch: 'LEFT THUMB: *WALK*. PUSH FURTHER TO *RUN*.', keys: '*{move}*: WALK AND RUN', pad: '*LEFT STICK*: WALK AND RUN', btn: 'stick' },
    look: { n: 'FIRST STEPS', touch: 'DRAG THE RIGHT SIDE OF THE SCREEN: *LOOK AROUND*', keys: '*DRAG THE MOUSE* OR THE *ARROW KEYS*: LOOK AROUND', pad: '*RIGHT STICK*: LOOK AROUND', drag: true },
    talk: { n: 'PEOPLE', touch: 'WALK UP TO SOMEBODY AND TAP *TALK*. A *?* MEANS THEY HAVE SOMETHING FOR YOU.', keys: 'WALK UP TO SOMEBODY AND PRESS *{interact}*. A *?* MEANS THEY HAVE SOMETHING FOR YOU.', btn: 'bI' },
    climb: { n: 'GETTING ABOUT', touch: 'AT THE LADDER, TAP *CLIMB*. RUN AT A LOW WALL OR A CRATE AND DEZ GOES OVER IT.', keys: 'AT THE LADDER, PRESS *{interact}* TO CLIMB. RUN AT A LOW WALL OR A CRATE AND DEZ GOES OVER IT.', btn: 'bI' },
    combo: { n: 'A FIGHT', touch: 'TAP *ATTACK* THREE TIMES IN A ROW: A *COMBO*.', keys: '*{attack}* THREE TIMES IN A ROW: A *COMBO*.', btn: 'bA' },
    dodge: { n: 'A FIGHT', touch: 'WHEN ONE WINDS UP (A RING ON THE GROUND), TAP *DODGE*. LATE IS BEST: TIME SLOWS, AND YOU CAN *COUNTER*.', keys: 'WHEN ONE WINDS UP (A RING ON THE GROUND), *{dodge}*. LATE IS BEST: TIME SLOWS, AND YOU CAN *COUNTER*.', btn: 'bD' },
    board: { n: 'THE CASE', touch: 'TAP *CASE* (TOP RIGHT): THE BOARD. PIN TWO THINGS THAT BELONG TOGETHER.', keys: 'PRESS *CASE* (TOP RIGHT): THE BOARD. PIN TWO THINGS THAT BELONG TOGETHER.', btn: 'caseBtn' }
  };
  let coachStep = null, co = {};
  function coach(step) { coachStep = step; co = { t: 0, from: pl.pos.clone(), yaw: cam.yaw, turn: 0 }; U.coach(step ? CO[step] : null); }
  function coachTick(dt) {
    if (!coachStep || !SC.tipsOn()) { if (coachStep && !SC.tipsOn()) coach(null); return; }
    if (!pl.control || U.blocking()) return; co.t += dt;
    if (coachStep === 'move' && (pl.pos.distanceTo(co.from) > 4 || co.t > 25)) coach('look');
    else if (coachStep === 'look') { co.turn += Math.abs(SC.angDiff(co.yaw, cam.yaw)); co.yaw = cam.yaw; if (co.turn > 1.1 || co.t > 20) coach('talk'); }
    else if (coachStep === 'talk' && co.t > 14) coach(null);
    else if (coachStep === 'climb' && (pl.pos.y > 5 || co.t > 30)) coach(null);
    else if (coachStep === 'combo' && ((pl.stats.combos || 0) > 0 || co.t > 9)) coach('dodge');
    else if (coachStep === 'dodge' && co.t > 12) coach(null);
  }
  function objective(t, g) { PR.obj = t; PR.goal = g || null; const s = S(); if (s.objective) s.objective(); }

  /* ---------- the cold open: 11:47, then back seven hours ---------- */
  const BODY = [0.3, 37.2];
  SC.cineDef('pro.cold', () => ({ title: 'Prologue: the cold open', music: 'still', shots: [
    { card: 'HALLORAN ALLEY  ·  11:47 PM', at: [2.2, 0.45, 41.5], look: [0.3, 0.2, 37.2], to: [1.6, 0.6, 40.4], fov: 38,
      setup: () => { G.setTime('night'); G.grade && G.grade('fri'); pl.place(BODY[0], 0, BODY[1], PI * 0.86); pl.setState('scripted'); pl.scriptRate = 999; pl.script = () => P.down(); pl.model.face('dead'); pl.model.setSatchel(true); }, lines: [
      ['vo', 'The night I died, I was on time for once.'],
      ['vo', 'Three shots. I counted. It\'s the kind of thing you count, when they\'re yours.']] },
    { at: [0.9, 1.9, 33.4], look: [0.3, 0.3, 37.2], to: [0.6, 2.4, 33.0], fov: 30, lines: [
      ['vo', 'My name is Dez Calloway. I carry things for a living. I don\'t open them. That turned out to be the problem.']] },
    { at: [0.6, 1.4, 34.5], look: [0, 1.4, 19], fov: 26,
      setup: () => { PR.red = SC.makeHumanoid('josie'); PR.red.group.position.set(0.2, 0, 18.6); PR.red.group.rotation.y = 0; PR.red.anim.apply(P.idle(0), 999, 0.016); G.scene.add(PR.red.group); },
      tick: (t, dt) => { if (PR.red) PR.red.anim.apply(P.idle(t), 6, dt || 0.016); }, lines: [
      ['vo', 'At the end of the alley, a red coat in the rain. Watching. Then not.']] },
    { card: 'SECOND CHANCE', at: [0.6, 9, 30], look: [0.3, 0, 37.2], fov: 50, hold: 2.6,
      setup: () => { if (PR.red) { G.scene.remove(PR.red.group); PR.red = null; } SC.audio.sting('chapter'); }, lines: [] },
    { card: 'FRIDAY  ·  4:12 PM  ·  SEVEN HOURS EARLIER', at: [-1.5, 1.8, 9.2], look: [-9.2, 3.4, 17.9], to: [-3.8, 1.9, 9.8], fov: 40,
      setup: () => { G.setTime('dawn'); G.grade && G.grade('dawn'); pl.place(-6, 0, 13.5, -PI / 2); pl.setState('idle'); pl.model.face('neutral'); pl.model.setSatchel(false); }, lines: [
      ['vo', 'Seven hours earlier I was alive, and late, and nobody on Ferry Street wanted to kill me. That I knew of.']] }
  ], end: () => { if (PR.red) { G.scene.remove(PR.red.group); PR.red = null; } } }));

  /* the night they lost their father, eleven years ago: Josie on the Lethe's step */
  SC.cineDef('pro.josie', () => {
    let yd = null, yj = null;
    return { title: 'Prologue: eleven years ago', music: 'still', shots: [
      { card: 'ELEVEN YEARS AGO', at: [-6.8, 1.5, 11.2], look: [-11.6, 1.0, 17.0], to: [-7.4, 1.4, 11.8], fov: 36,
        setup: () => { G.setTime('night'); G.grade && G.grade('fri'); pl.model.group.visible = false;
          yd = SC.makeHumanoid('youngdez'); yj = SC.makeHumanoid('youngjosie'); [yd, yj].forEach(m => G.scene.add(m.group));
          yj.group.position.set(-11.4, 0, 17.1); yj.group.rotation.y = PI * 0.9; yj.anim.apply(P.sit(), 999, 0.016); yj.face('hurt');
          yd.group.position.set(-10.2, 0, 16.4); yd.group.rotation.y = -2.2; yd.anim.apply(P.idle(0), 999, 0.016); yd.face('neutral'); },
        tick: (t, dt) => { if (yd) { yd.anim.apply(P.idle(t), 6, dt || 0.016); yj.anim.apply(P.sit(), 6, dt || 0.016); } }, lines: [
        ['vo', 'Our father drank on the same stool at the Lethe every Friday for twenty years. One Friday he didn\'t come home.'],
        ['josie', 'He\'s not coming back, is he, Dez.'],
        ['hero', 'I\'ll look after you. I said I would. I meant it.']] },
      { at: [-10.6, 1.35, 15.2], look: [-11.4, 1.05, 17.1], fov: 28, lines: [
        ['josie', 'Somebody came to the door tonight. A man with a book. He said Dad owed, and now we owe.'],
        ['josie', 'I fixed it. Don\'t ask me how. Promise you won\'t ask.']] },
      { at: [-4.5, 2.6, 10.5], look: [-11.4, 1.2, 17.1], to: [-3.5, 3.4, 9.6], fov: 34,
        setup: () => { if (yj) yj.group.visible = false; }, lines: [
        ['vo', 'In the morning she was gone. A note on the kitchen table. Don\'t look for me.'],
        ['vo', 'I looked for eleven years. Then I stopped. Mostly.']] }
    ], end: () => { [yd, yj].forEach(m => { if (m) G.scene.remove(m.group); }); pl.model.group.visible = true; G.setTime('dawn'); G.grade && G.grade('dawn'); } };
  });

  /* ---------- the afternoon ---------- */
  let viv = null, grey = null, pruss = null, sal = null, card = null, thugs = [], board = { cardG: false, ticket: false, done: false }, savedBoard = null;
  PR.start = function () {
    const s = S();
    PR.on = true; PR.step = 'cold'; PR.t = 0; timers.length = 0; people.forEach(p => { p.m.group.removeFromParent(); }); people.length = 0; thugs = [];
    board = { cardG: false, ticket: false, done: false };
    if (s.openBoard !== proBoard) savedBoard = s.openBoard; s.openBoard = proBoard;   // (a restart must not keep the prologue's board as the real one)
    SC.state = 'play'; U.showHud(false); pl.control = false;
    viv = person('viv', -26.2, 0, 13.4, 0.2); pruss = person('pruss', 6.4, 9, 24.2, PI); sal = person('sal', 48.2, 0, 10.4, -PI / 2); viv.mark = true;
    SC.cine('pro.cold', begin, { keep: true });
  };
  function begin() {
    // a skipped cold open leaves him where the body was: put the afternoon right whatever happened
    G.setTime('dawn'); if (G.grade) G.grade('dawn'); pl.place(-6, 0, 13.5, -PI / 2); pl.setState('idle'); pl.script = null; pl.model.face('neutral'); pl.model.setSatchel(false); if (PR.red) { G.scene.remove(PR.red.group); PR.red = null; }
    SC.emit('letterbox', false); cam.endCine(0.6); pl.setState('idle'); pl.control = true; pl.yaw = -PI / 2; cam.snapBehind(-PI / 2); U.showHud(true);
    U.chapter(0, 'SEVEN HOURS EARLIER', 'FRIDAY'); PR.step = 'viv';
    objective('VIV CASTELLANO, AT THE WEST END OF FERRY STREET. AN ENVELOPE.', { x: viv.x, y: 0, z: viv.z });
    after(1.4, () => U.radio([{ who: 'nell', text: 'Kestrel to Calloway. You\'re late, you\'re wet, and you\'re mine till midnight. Job forty-four sixty: an envelope for Viv Castellano. West end of Ferry Street, under her umbrella.' },
      { who: 'hero', text: 'Nell, I\'m standing on Ferry Street.' }, { who: 'nell', text: 'Then you\'re nearly done. Look at you. A professional.' }]));
    if (SC.tipsOn()) after(3.2, () => coach('move'));
    W.addInteract({ id: 'pro_viv', x: viv.x, y: 0, z: viv.z, r: 2.3, label: 'TALK', marker: 'clue', mh: 2.1, when: () => PR.on && PR.step === 'viv', act: talkViv });
    W.addInteract({ id: 'pro_card', x: 0.6, y: 0, z: 18.4, r: 1.9, label: 'LOOK', marker: 'clue', mh: 0.8, when: () => PR.on && PR.step === 'card', act: findCard });
    W.addInteract({ id: 'pro_pruss', x: pruss.x, y: pruss.y, z: pruss.z, r: 2.3, label: 'TALK', marker: 'clue', mh: 2.1, when: () => PR.on && PR.step === 'roof', act: talkPruss });
    W.addInteract({ id: 'pro_sal', x: sal.x, y: 0, z: sal.z, r: 2.3, label: 'TALK', marker: 'clue', mh: 2.1, when: () => PR.on && PR.step === 'sal', act: talkSal });
    W.addInteract({ id: 'pro_ticket', x: 41.6, y: 0, z: 12.6, r: 1.9, label: 'LOOK', marker: 'clue', mh: 0.8, when: () => PR.on && PR.step === 'ticket', act: findTicket });
  }

  function talkViv() {
    coach(null);
    U.say([{ who: 'viv', text: 'Kestrel. About time. I was going to start smoking my own stock.' },
      { who: 'hero', text: 'Envelope for Viv Castellano. Sign here, here, and here.' },
      { who: 'viv', text: 'Three times? For one envelope? What is it, a marriage proposal?', choices: [
        smart('"If it is, say no. You can do better than whoever uses Kestrel to propose."', [
          { who: 'viv', face: 'smirk', text: 'Ha. You\'ve got a mouth on you, courier. People round here either love that or break it.' }]),
        straight('"It\'s from the Blue Room. It\'s heavy, like there\'s money in it."', [
          { who: 'viv', text: 'Money from the Blue Room. That\'s my brother Benny\'s wages. They pay him in envelopes so the tax man can\'t count.' }])] },
      { who: 'cap', text: '*SMART* or *STRAIGHT*: Dez can answer with his mouth or with the plain truth. People take each one their own way, and some only open up to one of them.' },
      { who: 'viv', text: 'Benny\'s been funny lately. Signing things. You see him, tell him his sister says eat something.' }],
    () => { PR.step = 'grey'; viv.mark = false; stranger(); });
  }
  /* the stranger: one sentence, and gone */
  function stranger() {
    grey = person('grey', -17.2, 0, 15.6, -PI / 2); grey.face = 'neutral';
    objective('', null);
    after(0.6, () => {
      pl.control = false; pl.vel.set(0, 0, 0); pl.yaw = Math.atan2(grey.x - pl.pos.x, grey.z - pl.pos.z); SC.emit('letterbox', true);
      cam.move(v3(pl.pos.x - 2.2, 1.7, pl.pos.z - 2.6), v3(grey.x, 1.6, grey.z), v3(pl.pos.x - 1.6, 1.65, pl.pos.z - 2.0), v3(grey.x, 1.6, grey.z), 6, 34);
      U.say([{ who: 'grey', text: 'Mr. Calloway. Desmond Calloway. Kestrel Couriers.' },
        { who: 'hero', text: 'Depends who\'s asking. And whether he tips.' },
        { who: 'grey', text: 'Your sister, Josephine, signed something eleven years ago. It falls due tonight. I thought the family ought to know.' },
        { who: 'hero', face: 'shock', text: 'Josie? You know where Josie is? Hey. *Hey!*' }],
      () => { SC.emit('letterbox', false); cam.endCine(0.5); pl.control = true; PR.step = 'chase';
        objective('THE MAN IN THE GREY BOWLER. AFTER HIM.', { x: 0.4, y: 0, z: 18.2 });
        grey.walk = { x: 0.4, z: 18.4, sp: 3.1, done: () => { FX.ink(grey.m.group.position, 4, 1); SC.audio.sfx('shade'); grey.on = false; PR.step = 'card';
          objective('HE TURNED INTO HALLORAN ALLEY. WHERE DID HE GO?', { x: 0.6, y: 0, z: 18.4 }); } };
        U.toast('HE\'S WALKING. *RUN.*', 2.2); });
    });
  }
  function findCard() {
    board.cardG = true; SC.audio.sfx('clue');
    U.say([{ who: 'cap', text: 'Nobody in the alley. Nobody on the fire escapes. Where he turned the corner, on the wet stones, a card: cream, heavy, engraved.' },
      { who: 'cap', text: '*THE ACCOUNT OF J. CALLOWAY. FALLS DUE FRIDAY, MIDNIGHT. WITH THE HOUSE\'S COMPLIMENTS.*' },
      { who: 'hero', face: 'angry', text: 'Eleven years. Eleven years, and a man in a hat walks out of the rain and says her name like a bill.' }],
    () => { PR.step = 'flash'; pl.control = false; SC.cine('pro.josie', afterFlash, { keep: false }); });
  }
  function afterFlash() {
    pl.place(0.6, 0, 17.2, PI); cam.snapBehind(PI); pl.control = true; PR.step = 'roof';
    U.radio([{ who: 'nell', text: 'Calloway, you\'ve gone quiet. Quiet costs me money. Next one: a package for Old Man Pruss. He keeps pigeons on the roof across from the alley. Ladder by the hydrant.' },
      { who: 'hero', text: 'Nell. What do you remember about my sister?' },
      { who: 'nell', text: 'Josie? Dez, you haven\'t said that name out loud in eleven years. Deliver the pigeon man his corn, and then you can tell me why you are now.' }]);
    objective('OLD MAN PRUSS, ON THE ROOF ACROSS FROM THE ALLEY. THE LADDER BY THE HYDRANT.', { x: 6.6, y: 0, z: 18.0 });
    if (SC.tipsOn()) after(4, () => coach('climb'));
  }
  function talkPruss() {
    U.say([{ who: 'pruss', text: 'Kestrel. Corn for the birds. You\'re the Calloway boy. Your father owed me four dollars when he died, God rest him.' },
      { who: 'pruss', text: 'I see everything from up here. Birds come back to the same roof every night. So do men in grey hats, lately. Three of them. Standing in the rain looking at doors.', choices: [
        smart('"Pruss, everybody on this street owes everybody four dollars. It\'s how we say hello."', [
          { who: 'pruss', face: 'smirk', text: 'Ha. Your father said that. Word for word. Go on, then.' },
          { who: 'pruss', text: 'The grey ones go where the soup wagon\'s been. The chapel\'s wagon, the Long Night. Soup in the afternoon, grey hats at night.' }]),
        straight('"A man in a grey hat just told me my sister owes something. Do you know what?"', [
          { who: 'pruss', text: 'No. But I know who\'s been taking names. The Long Night Chapel\'s soup wagon. You eat, you sign. Then the grey hats come.' }])] },
      { who: 'pruss', text: 'Now get off my roof. You\'re upsetting Duchess. She\'s sensitive.' }],
    () => { PR.step = 'landing'; coach(null);
      U.radio([{ who: 'nell', text: 'Last one before your break: a parcel for Sal at the bait shack, down on the ferry landing. East, past the shops. And Dez? Don\'t take the long way.' }]);
      objective('SAL, AT THE BAIT SHACK ON THE FERRY LANDING. A PARCEL.', { x: 34.6, y: 0, z: 11.6 }); });
  }
  /* the mugging: three men who want the parcel, before Dez has any powers */
  const ENC = { id: 'pro_mug', floor: 0 };
  function mugging() {
    PR.step = 'fight'; pl.control = false; pl.vel.set(0, 0, 0);
    U.say([{ who: 'thug', text: 'That\'s a nice parcel, courier. Heavy. Give it here and you can keep your teeth.' },
      { who: 'hero', text: 'It\'s pigeon corn. I already delivered the pigeon corn. This one\'s fishing line.' },
      { who: 'thug', face: 'angry', text: 'Then we\'ll take the fishing line.' }],
    () => { pl.control = true; [[39.6, 9.6], [43.6, 14.2], [37.6, 14.6]].forEach(q => { const e = SC.spawnEnemy('thug', q[0], 0, q[1], ENC); if (e) thugs.push(e); });
      objective('THREE MEN WHO WANT THE PARCEL', null); if (SC.tipsOn()) coach('combo'); });
  }
  function fightTick() {
    // living men: they go down and stay down, groaning; they do not melt
    thugs.forEach(e => { if (e.state === 'dead') e.st = Math.min(e.st, 0.55); });
    // he can't die yet: if it goes badly, they've had enough and run
    if (pl.hp < pl.maxHp() * 0.3 && !PR.fled) { PR.fled = true; pl.hp = Math.max(pl.hp, pl.maxHp() * 0.3); thugs.forEach(e => { if (e.state !== 'dead') e.remove(); });
      U.toast('THEY\'VE HAD ENOUGH. THEY RUN, AND TAKE THEIR HATS.', 3); }
    const up = thugs.filter(e => !e.gone && e.state !== 'dead' && SC.enemies.indexOf(e) >= 0).length;
    if (!up) { PR.step = 'ticket'; coach(null); SC.slowmo(0.3, 0.5);
      U.radio([{ who: 'nell', text: 'Your dot stopped moving for a minute there. Everything all right?' }, { who: 'hero', text: 'Three men wanted Sal\'s fishing line very badly. One of them dropped something.' }]);
      objective('THE ONE IN THE FLAT HAT DROPPED SOMETHING', { x: 41.6, y: 0, z: 12.6 }); }
  }
  function findTicket() {
    board.ticket = true; SC.audio.sfx('clue');
    U.say([{ who: 'cap', text: 'A ticket, printed on cheap card: *LONG NIGHT CHAPEL. ONE BOWL.* And on the back, in pencil, a list of names. The last one is *J. CALLOWAY*.' },
      { who: 'hero', face: 'angry', text: 'They weren\'t after the fishing line. They were after me. Or after whoever asks about Josie.' }],
    () => { PR.step = 'board'; objective('PUT IT TOGETHER: THE CASE BOARD', null); if (SC.tipsOn()) coach('board'); else U.toast('THE *CASE* BOARD (TOP RIGHT): PIN TWO THINGS THAT BELONG TOGETHER.', 4); });
  }
  /* the board, with what the afternoon turned up */
  function paper(lines, tint) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d');
    g.fillStyle = tint || '#efe6c8'; g.fillRect(0, 0, 320, 200); g.strokeStyle = 'rgba(60,90,140,0.3)';
    for (let y = 40; y < 200; y += 22) { g.beginPath(); g.moveTo(10, y); g.lineTo(310, y); g.stroke(); }
    lines.forEach((l, i) => { g.fillStyle = '#23232e'; g.font = l[1]; g.fillText(l[0], 18, 34 + i * 22); });
    return c.toDataURL('image/jpeg', 0.85);
  }
  function proBoard() {
    if (!PR.on) return;
    const cards = [
      { id: 'card', have: board.cardG, title: 'THE CARD', img: () => paper([['THE ACCOUNT OF', '700 14px monospace'], ['J. CALLOWAY', '900 20px Impact, sans-serif'], ['FALLS DUE FRIDAY, MIDNIGHT', '700 14px monospace'], ['WITH THE HOUSE\'S COMPLIMENTS', 'italic 13px serif']], '#f2ead8') },
      { id: 'ticket', have: board.ticket, title: 'THE SOUP TICKET', img: () => paper([['LONG NIGHT CHAPEL', '900 18px Impact, sans-serif'], ['ONE BOWL', '700 16px monospace'], ['...  B. CASTELLANO', 'italic 700 17px cursive'], ['J. CALLOWAY', 'italic 700 19px cursive']]) },
      { id: 'pruss', have: PR.step !== 'roof', title: 'PRUSS: THE SOUP WAGON', img: () => paper([['"YOU EAT, YOU SIGN.', 'italic 700 18px cursive'], ['THEN THE GREY HATS', 'italic 700 18px cursive'], ['COME."', 'italic 700 18px cursive']]) }
    ];
    const deds = [{ id: 'josie', a: 'card', b: 'ticket', title: 'SOMEBODY IS COLLECTING JOSIE', text: 'A debt in her name falls due at midnight, and her name is on the Long Night Chapel\'s list.', done: () => board.done }];
    U.board({ head: 'CASE: CALLOWAY, J.', note: 'PICK TWO THINGS THAT BELONG TOGETHER.', cards, deds,
      tryPair: (a, b) => { const ok = (a === 'card' && b === 'ticket') || (a === 'ticket' && b === 'card');
        if (!ok) return { ok: false, text: 'THOSE DON\'T FIT. NOT YET.' };
        board.done = true; return { ok: true, text: '*SOMEBODY IS COLLECTING JOSIE.* A DEBT DUE AT MIDNIGHT, AND HER NAME ON THE CHAPEL\'S LIST.' }; },
      close() { if (board.done && PR.step === 'board') { coach(null); PR.step = 'sal'; objective('SAL, AT THE BAIT SHACK. THE PARCEL. THEN THINK.', { x: sal.x, y: 0, z: sal.z }); } } });
  }
  function talkSal() {
    U.say([{ who: 'sal', text: 'Fishing line. Finally. You look like a man who got bad news and then got hit by it.' },
      { who: 'hero', text: 'Sal, if a man in a grey bowler comes asking about me, you never saw me.' },
      { who: 'sal', text: 'I never see anybody. It\'s the secret of a long life on a landing.' }],
    () => { PR.step = 'nell'; U.radio([{ who: 'nell', text: 'Dez. Before you say anything: a job just came in, and they asked for you by name. Cash, three times the rate, paid in advance.' },
      { who: 'nell', text: 'Pick up a satchel from behind the bar at the Lethe. Deliver to the Parish address by midnight. They said: don\'t open it.' },
      { who: 'hero', text: 'Midnight. Somebody else said midnight to me today.' },
      { who: 'nell', text: 'Then you\'ll be busy at midnight. Go home after, Dez. I mean it.' }]);
      after(9, endPrologue); });
  }
  /* to 11:31, and Friday's own cold open */
  function endPrologue() {
    PR.on = false; PR.step = null; PR.obj = ''; PR.goal = null; U.objective(''); coach(null); U.coach(null); U.radioStop && U.radioStop();
    thugs.forEach(e => { if (!e.gone) e.remove(); }); thugs = []; people.forEach(p => { p.on = false; p.m.group.removeFromParent(); }); people.length = 0;
    const s = S(); s.openBoard = savedBoard || s.openBoard; G.setTime('night'); G.grade && G.grade('fri');
    pl.stats.prologue = 1; U.showHud(false); pl.control = false;
    if (SC.flags) { SC.flags.bc_card = 1; SC.flags.bc_ticket = 1; }   // the afternoon's two leads open the big case
    SC.cine('fri.open', () => { if (s.intro) s.intro(); }, { keep: true });
  }
  PR.skip = function () { if (!PR.on) return; timers.length = 0; if (SC.cine.active()) SC.cine.skip(); U.dlg = null; endPrologue(); };

  /* every frame, from the Friday script's update while the prologue is on */
  PR.update = function (dt, rdt) {
    if (!PR.on) return; PR.t += rdt;
    for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= rdt; if (timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
    tickPeople(dt); coachTick(rdt);
    if (!pl.control || U.blocking()) return;
    // the afternoon is Ferry Street, the roof across from the alley and the landing; Halloran Alley is for later
    if (pl.pos.z > 19.2 && pl.pos.y < 1 && Math.abs(pl.pos.x) < 4) { pl.pos.z = 19.2; if (PR.step !== 'card') U.toast('NOT TONIGHT. NOT YET.', 1.4); }
    // up on the roof the marker points at Pruss, and once he's done with Dez, back to the top of the ladder
    if (PR.step === 'roof') { const up = pl.pos.y > 5; if (up !== PR.upRoof) { PR.upRoof = up; objective(PR.obj, up ? { x: pruss.x, y: pruss.y, z: pruss.z } : { x: 6.6, y: 0, z: 18.0 }); } }
    if (PR.step === 'landing') { const up = pl.pos.y > 5; if (up !== PR.upLand) { PR.upLand = up; objective(PR.obj, up ? { x: 6.6, y: 9, z: 19.6 } : { x: 34.6, y: 0, z: 11.6 }); } }
    if (PR.step === 'landing' && pl.pos.x > 33 && pl.pos.y < 1) { mugging(); return; }
    if (PR.step === 'fight' && thugs.length) fightTick();
    else if (thugs.length) thugs.forEach(e => { if (e.state === 'dead') e.st = Math.min(e.st, 0.55); });   // after the fight too: still down, not melted
  };
  PR.objective = () => ({ t: PR.obj, g: PR.goal });
  PR.boardReady = () => board.cardG && board.ticket;
})();
