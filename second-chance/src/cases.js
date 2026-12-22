'use strict';
/* SECOND CHANCE - cases: the small mysteries off the main road, and Teddy Ashgrove.
   A case is somebody with a problem, three or four people who know something about it, a thing to find, a lie to
   catch, and a turn at the end. People are put into an area when it is built (W.loadArea calls SC.cases), so a case
   lives in the places that already exist. Talk has two kinds of answer where it matters: SMART (Dez's mouth) or
   STRAIGHT (the plain truth), and people take each one their own way.
   Teddy Ashgrove is the friend Dez can call in when somebody won't talk. He always gets an answer. What he does to
   get it goes on his tab, and the people he has spoken to remember him.
   Flags live in the night's own save (S.flags()): cs_<case>_<step> for a case, td_ for Teddy. They carry into the
   weekend with the rest. */
(function () {
  const W = SC.world, G = SC.gfx, U = SC.ui, P = SC.pose, pl = SC.player, PI = Math.PI;
  const ST = () => SC.story, F = () => (ST() && ST().flags ? ST().flags() : {}), save = () => { if (ST() && ST().saveNow) ST().saveNow(); };
  const night = () => (ST() && ST().night ? ST().night() : 'fri');
  const has = k => !!F()[k], set = (k, v) => { F()[k] = v === undefined ? 1 : v; save(); };

  /* ---------- the people in the cases ---------- */
  const SPECS = SC.SPECS, civ = (base, o, pal) => Object.assign({}, SPECS[base], { civ: true }, o, { pal: Object.assign({}, SPECS[base].pal, pal) });
  // Teddy Ashgrove: a cream suit in the rain, a black tie, black gloves, a hat with a band the colour of old blood
  SPECS.teddy = civ('clerk', { face: 'gen:ecc9a6:stern:c9a46a', h: 1.08, b: 0.88, hat: 'brim', book: false, coat: true },
    { skin: 0xecc9a6, top: 0xd9d0b8, trim: 0x8a1f24, shirt: 0xf2ede0, tie: 0x15151f, pants: 0xd9d0b8, boots: 0x2a1e18, hair: 0xc9a46a, glove: 0x15151f, wrap: 0xd9d0b8 });
  SPECS.viv = civ('josie', { face: 'gen:e4b28c:woman:3a2018', h: 0.92, coat: true, hair: 'bob' }, { skin: 0xe4b28c, top: 0x3a4a6a, trim: 0x22304a, shirt: 0xece6d6, tie: 0x3a4a6a, hair: 0x3a2018, wrap: 0x3a4a6a, streak: 0x3a2018 });
  SPECS.sal = civ('otis', { face: 'gen:c9946c:beard:5a5048', h: 0.98, b: 1.22, apron: true, bowtie: false, hat: 'brim' }, { skin: 0xc9946c, top: 0x5a6048, trim: 0x34382a, shirt: 0xb9a57a, tie: 0x34382a, hair: 0x5a5048, wrap: 0x8a8070 });
  SPECS.lou = civ('hero', { face: 'gen:b88462:mous:2a2420', h: 1.0, b: 1.0, coat: true, scarf: false, glowHand: false, hat: 'brim' }, { skin: 0xb88462, top: 0x4a3a2a, trim: 0x2a2018, shirt: 0xd9d2bf, tie: 0x6a2a20, pants: 0x2a2c33, hair: 0x2a2420, streak: 0x2a2420, glove: 0x2a2018, wrap: 0x4a3a2a });
  SPECS.benny = civ('hero', { face: 'gen:c48d68:young:1a120c', h: 0.96, b: 0.88, coat: false, scarf: false, glowHand: false }, { skin: 0xc48d68, top: 0x6a2a3a, trim: 0x3a1620, shirt: 0xece6d6, tie: 0x15151f, pants: 0x23242b, hair: 0x1a120c, streak: 0x1a120c, glove: 0xc48d68, wrap: 0x6a2a3a });
  SPECS.hettie = civ('mags', { face: 'gen:d9a07a:woman:8a6a4a', h: 0.9, b: 1.0, apron: true }, { skin: 0xd9a07a, top: 0x5a6a3a, trim: 0x34401e, hair: 0x8a6a4a, wrap: 0xe8d8b0 });
  SPECS.june = civ('josie', { face: 'gen:e4b896:young:8a6a4a', h: 0.9, b: 0.82, coat: false, hair: 'bob' }, { skin: 0xe4b896, top: 0x2a3a6a, trim: 0x1a2240, shirt: 0xece6d6, tie: 0x6a8ac0, pants: 0x23242b, hair: 0x8a6a4a, streak: 0x8a6a4a, wrap: 0x2a3a6a });
  SPECS.amos = Object.assign({}, SPECS.usher, { weapon: null, civ: true });
  SPECS.earl = civ('otis', { face: 'gen:9a6a4c:beard:2a2420', h: 1.1, b: 1.3, apron: true, bowtie: false, hat: 'brim' }, { skin: 0x9a6a4c, top: 0x2a2a2e, trim: 0x18181c, shirt: 0x4a4a4e, tie: 0x18181c, hair: 0x2a2420, wrap: 0x3a3a3e });
  SPECS.gloria = civ('mags', { face: 'gen:c99470:woman:2a2420', h: 0.9, b: 1.06, apron: true }, { skin: 0xc99470, top: 0x6a7a8a, trim: 0x3a4a5a, hair: 0x2a2420, wrap: 0xe8e8e8 });
  SPECS.dutch = civ('hero', { face: 'gen:e0b08a:mous:6a4a2a', h: 1.0, b: 1.12, coat: true, scarf: false, glowHand: false, hat: 'brim' }, { skin: 0xe0b08a, top: 0x5a4a6a, trim: 0x2e2638, shirt: 0xe8d070, tie: 0x8a1f24, pants: 0x2a2c33, hair: 0x6a4a2a, streak: 0x6a4a2a, glove: 0xe0b08a, wrap: 0x5a4a6a });
  SPECS.nico = civ('hero', { face: 'gen:c99470:young:15151f', h: 0.98, b: 0.9, coat: false, scarf: false, glowHand: false }, { skin: 0xc99470, top: 0x2a3a2a, trim: 0x18241a, shirt: 0xece6d6, tie: 0x15151f, pants: 0x23242b, hair: 0x15151f, streak: 0x15151f, glove: 0xc99470, wrap: 0x2a3a2a });
  Object.assign(U.SPEAK, {
    teddy: { name: 'TEDDY ASHGROVE', kind: 'teddy', bg: 0x3a3226, cls: '' },
    viv: { name: 'VIV CASTELLANO', kind: 'viv', bg: 0x22304a, cls: '' },
    sal: { name: 'SAL', kind: 'sal', bg: 0x34382a, cls: '' },
    lou: { name: 'LOU THE CAB', kind: 'lou', bg: 0x2a2018, cls: '' },
    benny: { name: 'BENNY CASTELLANO', kind: 'benny', bg: 0x3a1620, cls: '' },
    hettie: { name: 'HETTIE BLOOM', kind: 'hettie', bg: 0x34401e, cls: '' }, june: { name: 'JUNE BLOOM', kind: 'june', bg: 0x1a2240, cls: '' },
    gloria: { name: 'GLORIA PETRAKIS', kind: 'gloria', bg: 0x3a4a5a, cls: '' }, dutch: { name: 'DUTCH', kind: 'dutch', bg: 0x2e2638, cls: '' }, nico: { name: 'NICO PETRAKIS', kind: 'nico', bg: 0x18241a, cls: '' },
    amos: { name: 'BROTHER AMOS', kind: 'amos', bg: 0x2a2a30, cls: 'dark' }, earl: { name: 'EARL THE COAL MAN', kind: 'earl', bg: 0x18181c, cls: 'dark' }
  });
  U.CAST.push(['teddy', () => 'Teddy Ashgrove. Old money from the hill. Six years of parcels to his door and the worst tips in the city. When somebody won\'t talk, Teddy asks. Then he sends the bill.'],
    ['viv', () => 'Viv Castellano. Sells cigarettes on Ferry Street. Her brother plays trumpet, when he can be found.'],
    ['sal', () => 'Sal. The bait shack on the ferry landing. Lies like he\'s paid by the word.'],
    ['lou', () => 'Lou. Drives a cab nobody hires, parked where the road is closed. Sees everything that runs past.'],
    ['benny', () => 'Benny Castellano. Trumpet. Signed something for a hot meal and has been hiding ever since.'],
    ['hettie', () => 'Hettie Bloom. Flowers under the arches. Her girl sings in the chapel choir, and Hettie hates the chapel.'],
    ['june', () => 'June Bloom. Sings at the Long Night Chapel. Goes down the coal chute at night with a lantern, for "J."'],
    ['amos', () => 'Brother Amos. An usher on his smoke break. Lies like a hymn: slow, and all together.'],
    ['earl', () => 'Earl. Delivers coal to the chapel. Sees who comes up the chute that never went down it.'],
    ['gloria', () => 'Gloria Petrakis. The WASH & DRY on Canal Street. Never owed anybody a cent, and has a final notice on her door.'],
    ['dutch', () => 'Dutch. Takes bets under the el. Likes a talker, hates a sermon.'],
    ['nico', () => 'Nico Petrakis. Gloria\'s boy. Owed a bookie four hundred and paid it with his mother\'s name.']);

  // a person standing somewhere, looking at Dez when he is close, with a habit when he isn't
  function person(kind, x, y, z, yaw, pose, o) {
    o = o || {}; const m = SC.makeHumanoid(kind); W.areaRoot.add(m.group);
    const p = { m, kind, x, y, z, yaw, pose: pose || (t => P.idle(t)), face: 'neutral', t: Math.random() * 10, on: true, blinkT: 2 };
    m.group.position.set(x, y, z); m.group.rotation.y = yaw; m.anim.apply(p.pose(0), 999, 0.016); m.face('neutral');
    p.sol = W.solid(x - 0.3, z - 0.3, x + 0.3, z + 0.3, y, y + 1.8, { cam: false });
    W.dyn.push((t, dt) => {
      const vis = p.on && !pro(); m.group.visible = vis; if (p.sol) p.sol.on = vis; if (!vis) return;
      if (G.camera.position.distanceToSquared(m.group.position) > 1700) return;
      p.t += dt; const d = SC.dist2(pl.pos.x, pl.pos.z, p.x, p.z);
      if (d < 5.5 && Math.abs(pl.pos.y - p.y) < 2.2) m.anim.lookAt(pl.pos.x, pl.pos.y + 1.6, pl.pos.z, 0.9);
      m.anim.apply(SC.habit(o.habit || kind, p.pose(p.t), p.t, d > 3.5, kind), 6, Math.max(dt, 0.0001)); m.face(p.face); if (m.setTalk) m.setTalk(SC.speaks(kind) && Math.sin(p.t * 13) > -0.25);
      if (m.blinks) { p.blinkT -= dt; if (p.blinkT < 0) { m.setBlink(true); if (p.blinkT < -0.13) { m.setBlink(false); p.blinkT = 2 + Math.random() * 4; } } }
    });
    return p;
  }
  // nothing of the cases shows during the prologue (the afternoon before Friday night)
  const pro = () => !!(SC.prologue && SC.prologue.on);
  const addI = o => W.addInteract(Object.assign({}, o, { when: () => !pro() && (!o.when || o.when()) }));
  const smart = (label, lines, fn) => ({ label, tone: 'smart', lines, fn });
  const straight = (label, lines, fn) => ({ label, tone: 'straight', lines, fn });
  const pay = n => { if (pl.scrip < n) return false; pl.scrip -= n; return true; };

  /* ---------- Teddy Ashgrove ---------- */
  const TEDDY_AT = { block: [-21.6, 0, 13.2, 0.5], canal: [6.6, 0, 10.2, -2.6] };
  const tab = () => F().td_tab || 0;
  // calling him in on somebody who won't talk: he comes, the answer comes, the bill comes later
  function callTeddy(who, done) {
    set('td_tab', tab() + 1); set('td_on_' + who); pl.stats.teddy = (pl.stats.teddy || 0) + 1;
    SC.audio.sfx('shade');
    U.say([{ who: 'cap', text: 'A long black car stops at the kerb. The back door opens. Teddy Ashgrove gets out with his umbrella already up.' },
      { who: 'teddy', face: 'smirk', text: 'Mr. Calloway. You rang. Give me a moment with your friend, would you? Go and look at the river.' },
      { who: 'cap', text: 'Dez looks at the river. Behind him somebody makes a noise like a door that needs oiling. Then the car door shuts.' },
      { who: 'teddy', text: 'He\'s ready to talk to you now. He\'ll be quite frank. I\'d not shake his hand, it\'s a little tender.' },
      { who: 'teddy', face: 'smirk', text: 'That\'s ' + ['one', 'two', 'three', 'four', 'five', 'six'][Math.min(5, tab() - 1)] + '. I keep count. Somebody ought to, in your condition.' }],
    () => { if (tab() === 1 || tab() === 3) U.radio([{ who: 'nell', text: tab() === 1 ? 'Dez. Was that Teddy Ashgrove\'s car? The man doesn\'t tip and he doesn\'t ask. Whatever he just did, it\'s on you now.' : 'Three times now, Dez. People are starting to cross the street when they see your scarf.' }]); done(); });
  }
  // the choice to call him, only once he has been met; the call itself waits for the talk to close (say() below)
  let pending = null;
  const teddyChoice = (who, then) => (has('td_met') ? [{ label: 'Call Teddy Ashgrove. (He\'ll get it out of him. It goes on his tab.)', tone: 'teddy', lines: [], fn: () => { pending = { who, then }; } }] : []);
  const say = (lines, done) => U.say(lines, () => { if (pending) { const q = pending; pending = null; callTeddy(q.who, q.then); } else if (done) done(); });
  function teddyTalk() {
    if (has('td_met') && has('cs_env_card') && !has('cs_env_teddy')) { envTeddy(); return; }
    // the big case: once Abernethy has named the judge, Teddy was at the table the night he retired
    if (has('td_met') && has('bc_abernethy') && !has('bc_dinner')) {
      say([{ who: 'hero', text: 'Eleven years ago a judge retired to a house nobody could find. The same year somebody forged my name onto a plea deal. You eat up the hill, Teddy. Did you eat with him?' },
        { who: 'teddy', face: 'smirk', text: 'Judge Pell. Terrible man. Wonderful cellar. I was at his retirement dinner; I was nineteen and seated next to the soup.' },
        { who: 'teddy', text: 'He raised a glass to "the House, that keeps its books, and keeps its friends". Everybody drank. Nobody asked which house.' },
        { who: 'teddy', text: 'I asked. I was nineteen. A man in a grey hat walked me to my car and explained that some questions are expensive.', choices: [
          smart('"And you\'ve been asking expensive questions ever since."', [{ who: 'teddy', face: 'smirk', text: 'And paying for them. It\'s the only honest thing I do.' }]),
          straight('"Why didn\'t you tell me this before?"', [{ who: 'teddy', text: 'You didn\'t ask. And I like to be asked. It\'s a weakness; I\'m told I have several.' }])] }],
      () => { if (SC.bigCase) SC.bigCase.learn('dinner'); });
      return;
    }
    const first = !has('td_met');
    if (first) set('td_met');
    const n = night(), lines = first ? [
      { who: 'teddy', face: 'smirk', text: 'Mr. Calloway. Six years you\'ve brought parcels to my door, and I\'ve never once seen you without that scarf.' },
      { who: 'teddy', text: 'Theodore Ashgrove. Teddy. You\'ll remember me as the house with the lions on the gate and the very small tips.' },
      { who: 'hero', text: 'I remember the tips.' },
      { who: 'teddy', text: 'I heard you died. Halloran Alley, three shots. And here you are in the rain, looking well. Better than well. Interesting.' },
      { who: 'teddy', face: 'smirk', text: 'I collect interesting things. Let me be useful to you.', choices: [
        smart('"What does a man like you get out of helping a dead courier?"', [
          { who: 'teddy', face: 'smirk', text: 'Entertainment, mostly. You\'ve no idea how dull it is up the hill. Everybody alive, and everybody the same.' }]),
        straight('"I\'m looking for whoever is buying people on this side of the river."', [
          { who: 'teddy', text: 'Then you\'ll be asking questions of people who don\'t want to answer. That\'s where I come in.' }])] },
      { who: 'teddy', text: 'If anybody won\'t talk to you, call for me. Just say my name with some conviction. I always get an answer.' },
      { who: 'teddy', face: 'smirk', text: 'My help is free. What comes after it never is. I keep a tab. Everybody pays their tab eventually. Even me.' },
      { who: 'cap', text: '*TEDDY ASHGROVE*: when somebody in a case won\'t talk, you can call him in. He always gets the answer. It goes on his tab, and they remember.' }]
      : [{ who: 'teddy', face: 'smirk', text: n === 'thu' ? 'Thursday. Court night. I\'ve bought a grey hat for it, as a joke. Nobody will laugh. I\'ll laugh.' : n === 'wed' ? 'Wednesday. The middle of the week, when men like us find out what we\'re made of. I\'m mostly cashmere.' : n === 'tue' ? 'Tuesday already. You\'re wearing well, for a man with no pulse.' : n === 'mon' ? 'They say there\'s a house on a hill that isn\'t there. I\'d love an invitation.' : 'Mr. Calloway. Still dead? Still busy?' },
        { who: 'teddy', text: tab() ? 'The tab stands at ' + tab() + '. I mention it only so you know I can count.' : 'You haven\'t needed me yet. I\'m patient. It\'s my best quality, and my worst.', choices: [
          smart('"Don\'t you have a home to go to?"', [{ who: 'teddy', face: 'smirk', text: 'Several. They\'re all very quiet. You, on the other hand, attract gunfire.' }]),
          straight('"Why are you really out here, Teddy?"', [{ who: 'teddy', text: 'Because a dead man walked past my window on Friday and I want to know how it ends. Is that so strange?' }]),
          { label: '"Not tonight."', back: true, lines: [{ who: 'teddy', text: 'Of course. The car is never far.' }] }] }];
    U.say(lines);
  }

  /* ---------- the cases ---------- */
  const CASES = SC.CASES = [];
  /* FRIDAY: THE HORN. Viv's brother Benny hasn't been seen since Thursday. He signed the chapel's book at the door for
     a bowl of soup and a loan, and when the men in white coats came to collect, the bait shack hid him on ice. */
  CASES.push({
    id: 'horn', areas: ['block'], title: 'THE HORN', who: 'Viv Castellano, Ferry Street', night: ['fri'],
    steps: [['cs_horn_took', 'Viv\'s brother Benny, a trumpet player, hasn\'t been home since Thursday.'],
      ['cs_horn_lou', 'Ask on the street. Lou sits in his cab at the closed end of Ferry Street and watches everything.'],
      ['cs_horn_piece', 'Lou saw Benny run for the ferry landing. Look round the landing.'],
      ['cs_horn_sal', 'A trumpet mouthpiece by the bait shack, B.C. scratched in it. Sal at the bait shack says he saw nothing.'],
      ['cs_horn_found', 'Get the truth out of Sal.'],
      ['cs_horn_done', 'Benny is alive. Tell Viv something.']],
    build(area) {
      if (area !== 'block') return;
      const viv = person('viv', -26.2, 0, 13.4, 0.2), lou = person('lou', -36.6, 0, 14.2, PI / 2, t => P.idle(t)), sal = person('sal', 48.2, 0, 10.4, -PI / 2);
      let benny = null;
      const showBenny = () => { if (!benny) benny = person('benny', 47.8, 0, 7.4, -2.4); };
      if (has('cs_horn_found') && !has('cs_horn_done')) showBenny();
      addI({ id: 'cs_viv', x: viv.x, y: 0, z: viv.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: () => !has('cs_horn_took') || (has('cs_horn_found') && !has('cs_horn_done')), act: () => talkViv() });
      addI({ id: 'cs_viv2', x: viv.x, y: 0, z: viv.z, r: 2.2, label: 'TALK', when: () => has('cs_horn_took') && (!has('cs_horn_found') || has('cs_horn_done')), act: () => talkViv() });
      addI({ id: 'cs_lou', x: lou.x, y: 0, z: lou.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: () => has('cs_horn_took') && !has('cs_horn_lou'), act: () => talkLou() });
      addI({ id: 'cs_lou2', x: lou.x, y: 0, z: lou.z, r: 2.2, label: 'TALK', when: () => !has('cs_horn_took') || has('cs_horn_lou'), act: () => talkLou() });
      addI({ id: 'cs_piece', x: 46.8, y: 0, z: 8.6, r: 1.8, label: 'LOOK', marker: 'clue', mh: 0.9, when: () => has('cs_horn_lou') && !has('cs_horn_piece'), act: () => {
        set('cs_horn_piece'); SC.audio.sfx('clue');
        U.say([{ who: 'cap', text: 'In the gap between the boards, by the bait shack door: a trumpet mouthpiece, silver gone brown. Scratched on the cup, small: *B.C.*' },
          { who: 'hero', text: 'Benny Castellano. And a bait shack with a man in it who looks like he\'s been expecting company.' }]);
      } });
      addI({ id: 'cs_sal', x: sal.x, y: 0, z: sal.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: () => has('cs_horn_piece') && !has('cs_horn_found'), act: () => talkSal() });
      addI({ id: 'cs_sal2', x: sal.x, y: 0, z: sal.z, r: 2.2, label: 'TALK', when: () => !has('cs_horn_piece') || has('cs_horn_found'), act: () => talkSal() });
      addI({ id: 'cs_benny', x: 47.8, y: 0, z: 7.4, r: 2.2, label: 'TALK', when: () => has('cs_horn_found') && !has('cs_horn_done') && !!benny, act: () => {
        U.say([{ who: 'benny', face: 'hurt', text: 'You\'re the courier. Sal says you\'re all right. Sal says that about everybody who doesn\'t hit him.' },
          { who: 'benny', text: 'I signed their book at the chapel door. Soup and five dollars. Then the men in white coats came round with the book open at my page.' },
          { who: 'benny', face: 'hurt', text: 'Don\'t tell Viv where I am. If she knows, they\'ll get it out of her. Tell her I\'m fine. Tell her anything.' }]);
      } });

      function talkViv() {
        if (!has('cs_horn_took')) {
          say([{ who: 'viv', text: 'Cigarettes? No? Then you\'re not here to buy, you\'re here to look sorry for me. Everybody does it.' },
            { who: 'viv', text: 'My brother Benny. Plays trumpet at the Blue Room on Thursdays. Didn\'t come home Thursday. Didn\'t come home tonight.', choices: [
              smart('"Maybe he finally found a club that pays."', [{ who: 'viv', face: 'angry', text: 'Funny. You\'re a funny man. He left his good shirt on the chair, funny man. Benny doesn\'t go anywhere without the good shirt.' }], () => { set('cs_horn_tone', 'smart'); }),
              straight('"I\'ll ask around. People talk to couriers."', [{ who: 'viv', face: 'smirk', text: 'Do they. Then ask Lou. He sits in that cab at the closed end of the street all night and never takes a fare. He sees everybody.' }], () => { set('cs_horn_tone', 'straight'); })] },
            { who: 'viv', text: 'Benny Castellano. Skinny, wine-coloured sweater, can\'t keep his mouth shut unless there\'s a horn in it.' }],
          () => { set('cs_horn_took'); U.toast('NEW CASE: *THE HORN*', 2.6); });
          return;
        }
        if (has('cs_horn_found') && !has('cs_horn_done')) {
          say([{ who: 'viv', text: 'Well? You\'ve got a face like news.', choices: [
            straight('Tell her the truth: Benny is on ice in Sal\'s bait shack, hiding from the chapel\'s collectors.', [
              { who: 'viv', face: 'hurt', text: 'On ice. In with the bait. That idiot. That beautiful idiot.' },
              { who: 'viv', text: 'I\'ll go down after closing with his good shirt. Thank you, courier. Here. It\'s not much. It\'s what the cigarettes made tonight.' },
              { who: 'cap', text: 'Benny asked you not to tell her. You told her anyway. +30 SCRIP.' }], () => { pl.scrip += 30; set('cs_horn_told'); }),
            smart('Keep Benny\'s secret: "He\'s alive, he\'s fine, and he says you worry too much."', [
              { who: 'viv', face: 'smirk', text: 'He says that. He always says that. All right. Alive is plenty. Alive is more than I had an hour ago.' },
              { who: 'viv', text: 'If you see him, tell him the good shirt is on the chair. Here, for your trouble.' },
              { who: 'cap', text: 'Benny\'s secret is kept. +20 SCRIP.' }], () => { pl.scrip += 20; set('cs_horn_kept'); })] }],
          () => { set('cs_horn_done'); SC.audio.sfx('clue'); U.toast('CASE CLOSED: *THE HORN*', 2.6); if (benny) benny.on = false; if (has('td_on_sal')) U.radio([{ who: 'nell', text: 'Sal at the bait shack has his hand in a sling and he won\'t say why. People are saying a cream suit came down the landing. I hope it was worth it, Dez.' }]); });
          return;
        }
        say([{ who: 'viv', text: has('cs_horn_done') ? (has('cs_horn_told') ? 'He\'s eating, Sal says. Eating fish. He hates fish. He\'s alive.' : 'Alive is plenty. I keep telling myself that. It\'s working, mostly.') : 'Anything? Lou at the end of the street, courier. He sees everybody.' }]);
      }
      function talkLou() {
        if (!has('cs_horn_took')) { say([{ who: 'lou', text: 'Cab\'s off duty. Cab\'s been off duty since 1951. I just like the seat.' }]); return; }
        if (has('cs_horn_lou')) { say([{ who: 'lou', text: 'The landing, I said. The kid ran east like his shoes were on fire. Two white coats walked after him. Walked. Like they had all night.' }]); return; }
        say([{ who: 'lou', text: 'You\'re asking about the Castellano kid. Everybody\'s asking about the Castellano kid tonight. Two other fellas asked an hour ago.', choices: [
          smart('"And what did you tell them, Lou? The truth, or the fare?"', [
            { who: 'lou', face: 'smirk', text: 'Ha. I told them I\'m off duty. They had white coats on. I don\'t talk to white coats. My wife died in a white coat\'s hospital.' },
            { who: 'lou', text: 'You, you\'ve got a mouth on you. I like a mouth. Thursday night the kid ran past here going east, for the ferry landing. Ran like the devil was paying.' }]),
          straight('"I think somebody wants to hurt him. I want to get there first."', [
            { who: 'lou', text: 'Yeah. That\'s what the white coats looked like. People who get there.' },
            { who: 'lou', text: 'Thursday night, late, he went past here running east. The landing. That\'s all I saw, and I wish I hadn\'t.' }])] }],
        () => { set('cs_horn_lou'); });
      }
      function talkSal() {
        if (!has('cs_horn_piece')) { say([{ who: 'sal', text: 'Bait\'s a dollar. Advice is two. You don\'t look like a fisherman.' }]); return; }
        if (has('cs_horn_found')) { say([{ who: 'sal', face: has('td_on_sal') ? 'hurt' : 'neutral', text: has('td_on_sal') ? 'Stay away from me. You and your friend in the suit. I said everything already.' : 'He\'s in the back. Keep it down. The ice is the only thing in here that doesn\'t talk.' }]); return; }
        const found = () => { set('cs_horn_found'); showBenny(); };
        say([{ who: 'sal', text: 'Benny who? I don\'t know any Benny. I know worms. You want worms?' },
          { who: 'hero', text: 'This was in the boards outside your door. B.C. You want to try that again?' },
          { who: 'sal', face: 'angry', text: 'Lots of people drop things. It\'s a landing. Things land.', choices: [
            smart('"Sal, I\'ve been dead since 11:47. I have all night, and I\'m very bad company."', [
              { who: 'sal', face: 'shock', text: 'You\'re... you\'re what?' },
              { who: 'sal', face: 'angry', text: 'Get out. Get out of my shack, you and your jokes. I don\'t know anything.' },
              { who: 'cap', text: 'Sal doesn\'t like a joke. Try it straight, or try somebody who doesn\'t ask.' }]),
            straight('"The men in white coats will work it out by morning. Better me than them."', [
              { who: 'sal', face: 'hurt', text: '...' },
              { who: 'sal', text: 'He\'s a good kid. Plays for the fish when there\'s nobody else to play for. He signed their book for soup, and now they want him back.' },
              { who: 'sal', text: 'He\'s in the back, in the ice locker. Five minutes at a time. Don\'t you bring them here.' }], found),
            ...teddyChoice('sal', found)] }]);
      }
    }
  });

  /* SATURDAY: THE CHOIR GIRL. Hettie's girl June sings at the Long Night and hasn't been home since Thursday's hymn.
     June isn't held anywhere. She joined the choir to get inside, and at night she brings people up the coal chute for
     "J." (Josie). The ushers know somebody is doing it. They don't yet know who. */
  CASES.push({
    id: 'choir', areas: ['market', 'chapel'], title: 'THE CHOIR GIRL', who: 'Hettie Bloom, flowers, under the arches', night: ['sat', 'sun'],
    steps: [['cs_choir_took', 'Hettie\'s daughter June sings in the chapel choir and hasn\'t been home since Thursday\'s hymn.'],
      ['cs_choir_amos', 'An usher takes his smoke in Bell Lane. Ask him about the choir.'],
      ['cs_choir_ribbon', 'Brother Amos says June went home Thursday. Look round Bell Lane.'],
      ['cs_choir_earl', 'A blue choir ribbon on the coal chute grate, tied on tonight. Earl the coal man works that chute.'],
      ['cs_choir_found', 'Earl saw June at the chute tonight. Brother Amos lied. Put it to him.'],
      ['cs_choir_done', 'June is in Bell Lane, by the chute. Then tell Hettie something.']],
    build(area) {
      if (area !== 'market') return;
      const het = person('hettie', -2.6, 0, -15.2, PI / 2), amos = person('amos', -2.4, 0, -61.6, 0.6, t => P.idle(t), { habit: 'mercy' }), earl = person('earl', 9.4, 0, -70.4, -1.9);
      let june = null; const showJune = () => { if (!june) june = person('june', 6.2, 0, -69.6, PI); };
      if (has('cs_choir_found') && !has('cs_choir_done')) showJune();
      const ask = (id, p, first, then, act) => {
        addI({ id, x: p.x, y: 0, z: p.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: first, act });
        addI({ id: id + '2', x: p.x, y: 0, z: p.z, r: 2.2, label: 'TALK', when: () => !first(), act });
      };
      ask('cs_hettie', het, () => !has('cs_choir_took') || (has('cs_choir_found') && !has('cs_choir_done')), null, () => talkHettie());
      ask('cs_amos', amos, () => (has('cs_choir_took') && !has('cs_choir_amos')) || (has('cs_choir_earl') && !has('cs_choir_found')), null, () => talkAmos());
      ask('cs_earl', earl, () => has('cs_choir_ribbon') && !has('cs_choir_earl'), null, () => talkEarl());
      addI({ id: 'cs_ribbon', x: 5.4, y: 0, z: -69.0, r: 1.8, label: 'LOOK', marker: 'clue', mh: 0.9, when: () => has('cs_choir_amos') && !has('cs_choir_ribbon'), act: () => {
        set('cs_choir_ribbon'); SC.audio.sfx('clue');
        say([{ who: 'cap', text: 'On the iron grate over the coal chute, knotted twice: a blue satin ribbon, the kind the choir wear on their sleeves. Dry. It hasn\'t been out in the rain long.' },
          { who: 'hero', text: 'Tied on tonight. Not Thursday. Somebody marks this chute for somebody else.' }]);
      } });
      addI({ id: 'cs_june', x: 6.2, y: 0, z: -69.6, r: 2.2, label: 'TALK', when: () => has('cs_choir_found') && !has('cs_choir_done') && !!june, act: () => {
        say([{ who: 'june', text: 'You\'re the one in the scarf. J. said you\'d come looking, sooner or later. She said you always do.' },
          { who: 'june', text: 'I joined the choir to get in. At night I take a lantern down the chute and bring up whoever can still walk. Eleven so far.' },
          { who: 'june', face: 'hurt', text: 'Don\'t tell my mother. She\'d come and drag me home by the ear, and then nobody brings them up.', choices: [
            smart('"Your mother sells flowers to people who go to funerals. She can take it."', [{ who: 'june', face: 'smirk', text: 'You don\'t know my mother.' }]),
            straight('"J. is my sister."', [{ who: 'june', text: 'I know. She talks about you like you\'re a long way off. I suppose you were.' }])] }]);
      } });

      function talkHettie() {
        if (!has('cs_choir_took')) {
          say([{ who: 'hettie', text: 'Lilies for a funeral, carnations for an apology. You look like a man who needs both.' },
            { who: 'hettie', face: 'hurt', text: 'My June sings in that chapel. I told her not to. Thursday was the hymn, and she hasn\'t been home since.', choices: [
              smart('"Choir practice runs long. Ask any tenor."', [{ who: 'hettie', face: 'angry', text: 'Three nights long? Don\'t you be clever at me with my girl out there.' }]),
              straight('"I\'ve been inside that chapel. I\'ll ask."', [{ who: 'hettie', text: 'Inside? Then you know. Those ushers go to Bell Lane for their smoke. One of them will know.' }])] },
            { who: 'hettie', text: 'June Bloom. Seventeen. She wears a blue ribbon on her sleeve like it\'s a medal.' }],
          () => { set('cs_choir_took'); U.toast('NEW CASE: *THE CHOIR GIRL*', 2.6); });
          return;
        }
        if (has('cs_choir_found') && !has('cs_choir_done')) {
          say([{ who: 'hettie', text: 'You\'ve seen her. I can tell. Tell me.', choices: [
            straight('The truth: June brings people up the chapel\'s coal chute at night, and the ushers are close to catching her.', [
              { who: 'hettie', face: 'shock', text: 'She what?' },
              { who: 'hettie', face: 'hurt', text: 'That\'s my girl. That\'s her father all over. I\'m going to go and get her, and then I\'m going to be so proud of her I could spit.' },
              { who: 'cap', text: 'Hettie will pull June out tonight. She\'ll be safe. Nobody will bring anyone up the chute tomorrow. +30 SCRIP.' }], () => { pl.scrip += 30; set('cs_choir_told'); }),
            smart('Keep June\'s secret: "She\'s alive, she\'s fed, and she\'s singing louder than anybody in there."', [
              { who: 'hettie', face: 'smirk', text: 'That\'s my June. Louder than anybody. All right. All right, courier.' },
              { who: 'cap', text: 'June keeps working the chute. She\'s on her own down there, and somebody owes you. +20 SCRIP.' }], () => { pl.scrip += 20; set('cs_choir_kept'); })] }],
          () => { set('cs_choir_done'); SC.audio.sfx('clue'); U.toast('CASE CLOSED: *THE CHOIR GIRL*', 2.6); if (june) june.on = false; });
          return;
        }
        say([{ who: 'hettie', text: has('cs_choir_done') ? (has('cs_choir_told') ? 'She\'s home. Furious with me. Singing in the kitchen. I\'ll take it.' : 'Louder than anybody. I keep telling myself.') : 'The ushers smoke in Bell Lane, courier. Through the market, out the far end.' }]);
      }
      function talkAmos() {
        if (!has('cs_choir_took')) { say([{ who: 'amos', text: 'The chapel feeds anybody who knocks, friend. Knock at the front. This is a smoke.' }]); return; }
        if (!has('cs_choir_amos')) {
          say([{ who: 'amos', text: 'The Bloom girl? Lovely voice. She went home after Thursday\'s hymn, same as always. I watched her go.' },
            { who: 'hero', text: 'You watched her go.' },
            { who: 'amos', text: 'Every one of them. It\'s my job. We look after our flock.' }], () => { set('cs_choir_amos'); });
          return;
        }
        if (has('cs_choir_found')) { say([{ who: 'amos', face: has('td_on_amos') ? 'hurt' : 'neutral', text: has('td_on_amos') ? 'Keep your friend away from me. I\'ve nothing more. I\'ve nothing left.' : 'I said what I said. Go away and let me finish my cigarette.' }]); return; }
        const found = () => { set('cs_choir_found'); showJune(); };
        say([{ who: 'hero', text: 'Earl says June was at the chute tonight. Her ribbon\'s on the grate. You said she went home Thursday.' },
          { who: 'amos', face: 'angry', text: 'Earl drinks. And ribbons blow about.', choices: [
            smart('"Ribbons don\'t tie double knots, Brother. Neither do drunks."', [
              { who: 'amos', face: 'angry', text: 'Clever. Very clever. Be clever somewhere else.' },
              { who: 'cap', text: 'Amos has heard smart before, from the pulpit. Try it straight, or try somebody who doesn\'t ask.' }]),
            straight('"Mother Mercy is going to find out who\'s emptying her crypt. When she does, you\'ll want to have been the one who told me first."', [
              { who: 'amos', face: 'hurt', text: '...' },
              { who: 'amos', text: 'We know somebody brings them up. We don\'t know who. Mother suspects the choir. The Bloom girl sings like she means it, and that\'s suspicious in there.' },
              { who: 'amos', text: 'She\'s in the lane now, by the chute. If I were you I\'d get her out of the choir before Sunday.' }], found),
            ...teddyChoice('amos', found)] }]);
      }
      function talkEarl() {
        if (!has('cs_choir_ribbon')) { say([{ who: 'earl', text: 'Coal for the chapel. They burn a lot of it. Cold souls, cold rooms.' }]); return; }
        if (has('cs_choir_earl')) { say([{ who: 'earl', text: 'The girl with the ribbon. Tonight, about nine. Went down with a lantern, came up with an old man in a nightshirt.' }]); return; }
        say([{ who: 'earl', text: 'That ribbon? That\'s the Bloom girl\'s. She ties it on when she goes down, so the next one knows the way.', choices: [
          smart('"You\'re very well informed for a man covered in coal."', [{ who: 'earl', face: 'smirk', text: 'Coal man sees everything, chum. Nobody looks at the coal man.' }]),
          straight('"When did you last see her?"', [{ who: 'earl', text: 'Tonight. Nine, maybe. Down she went with a lantern, up she came with an old man in a nightshirt.' }])] },
          { who: 'earl', text: 'The ushers told you Thursday? The ushers say a lot of things. They\'re paid to.' }], () => { set('cs_choir_earl'); });
      }
    }
  });

  /* MONDAY: THE GOOD SON. The grey men pinned a final notice to the laundry door. Gloria never borrowed a cent. Her son
     Nico owed a bookie four hundred dollars, and a lady on a hill lends against names. He used his mother's. */
  CASES.push({
    id: 'son', areas: ['canal'], title: 'THE GOOD SON', who: 'Gloria Petrakis, the WASH & DRY, Canal Street', night: ['mon'],
    steps: [['cs_son_took', 'A FINAL NOTICE on the laundry door. Gloria Petrakis has never borrowed a cent, and her son Nico hasn\'t been home since Saturday.'],
      ['cs_son_slip', 'Nico had money troubles, Gloria thinks. Look round the laundry for anything of his.'],
      ['cs_son_dutch', 'A betting slip in the gutter: N.P., forty on the SHEPHERD to sail Sunday. Stamped DUTCH. Dutch takes bets under the el.'],
      ['cs_son_found', 'Dutch says he never heard of Nico. Get the truth out of him.'],
      ['cs_son_nico', 'Nico is waiting at the west end of the street for midnight. Find him.'],
      ['cs_son_done', 'Then tell Gloria something.']],
    build(area) {
      if (area !== 'canal') return;
      const glo = person('gloria', 0.6, 0, 14.9, PI), dutch = person('dutch', -21.4, 0, 12.8, PI / 2);
      let nico = null; const showNico = () => { if (!nico) nico = person('nico', -33.8, 0, 13.4, -PI / 2); };
      if (has('cs_son_found') && !has('cs_son_done')) showNico();
      const ask = (id, p, first, act) => {
        addI({ id, x: p.x, y: 0, z: p.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: first, act });
        addI({ id: id + '2', x: p.x, y: 0, z: p.z, r: 2.2, label: 'TALK', when: () => !first(), act });
      };
      ask('cs_gloria', glo, () => !has('cs_son_took') || (has('cs_son_nico') && !has('cs_son_done')), () => talkGloria());
      ask('cs_dutch', dutch, () => has('cs_son_slip') && !has('cs_son_found'), () => talkDutch());
      addI({ id: 'cs_slip', x: 3.6, y: 0, z: 13.9, r: 1.8, label: 'LOOK', marker: 'clue', mh: 0.8, when: () => has('cs_son_took') && !has('cs_son_slip'), act: () => {
        set('cs_son_slip'); SC.audio.sfx('clue');
        say([{ who: 'cap', text: 'In the gutter by the laundry step, flattened by a week of rain: a betting slip. *N.P.  $40  SHEPHERD TO SAIL SUN.* A rubber stamp in the corner: *DUTCH*.' },
          { who: 'hero', text: 'Forty dollars that a barge full of people leaves on time. Nice boy.' }]);
      } });
      addI({ id: 'cs_nico', x: -33.8, y: 0, z: 13.4, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: () => has('cs_son_found') && !has('cs_son_nico') && !!nico, act: () => talkNico() });

      function talkGloria() {
        if (!has('cs_son_took')) {
          say([{ who: 'gloria', face: 'angry', text: 'You see that? On my door. FINAL NOTICE. Final! I never had a first notice. I never borrowed a cent in my life.' },
            { who: 'gloria', text: 'Two men in grey bowlers pinned it there this afternoon. Polite. Like undertakers. And my Nico hasn\'t been home since Saturday.', choices: [
              smart('"Maybe the grey men can find Nico. They found your door."', [{ who: 'gloria', face: 'smirk', text: 'Ha. Ha. You\'re terrible. Do something useful with your mouth and find my son.' }]),
              straight('"I\'ve met the grey men. I\'ll find out what this is."', [{ who: 'gloria', text: 'Then find Nico first. He\'s been funny about money. Funny like a boy who\'s lost some and won\'t say.' }])] },
            { who: 'gloria', text: 'He comes in the back way, by the gutter, so I don\'t hear him. As if a mother doesn\'t hear.' }],
          () => { set('cs_son_took'); U.toast('NEW CASE: *THE GOOD SON*', 2.6); });
          return;
        }
        if (has('cs_son_nico') && !has('cs_son_done')) {
          say([{ who: 'gloria', text: 'You found him. He\'s alive? Tell me he\'s alive and then tell me the rest.', choices: [
            straight('The truth: Nico owed a bookie four hundred dollars and paid it by signing her name in a book on the hill.', [
              { who: 'gloria', face: 'hurt', text: 'My name.' },
              { who: 'gloria', text: 'His father did the same thing with the shop, in 1939. I paid that off for eleven years. I can pay this.' },
              { who: 'gloria', face: 'angry', text: 'Tell him to come home and face me. He can carry the wet sheets till he\'s forty. Here. For finding him.' },
              { who: 'cap', text: '+30 SCRIP. The notice stays on the door. So does Gloria.' }], () => { pl.scrip += 30; set('cs_son_told'); }),
            smart('Give Nico the chance to tell her himself: "He\'s alive, he\'s ashamed, and he\'s coming home to say why."', [
              { who: 'gloria', face: 'smirk', text: 'Ashamed. Good. Shame he got from his father. The coming home he got from me.' },
              { who: 'cap', text: 'Whether Nico has the nerve is up to Nico. +20 SCRIP.' }], () => { pl.scrip += 20; set('cs_son_kept'); })] }],
          () => { set('cs_son_done'); SC.audio.sfx('clue'); U.toast('CASE CLOSED: *THE GOOD SON*', 2.6); if (nico) nico.on = false; });
          return;
        }
        say([{ who: 'gloria', text: has('cs_son_done') ? (has('cs_son_told') ? 'He\'s carrying sheets. Badly. I haven\'t stopped shouting. It\'s nice.' : 'He came in the back way. I heard him. A mother hears.') : 'He comes in the back way, by the gutter. Look there. He drops everything.' }]);
      }
      function talkDutch() {
        if (!has('cs_son_slip')) { say([{ who: 'dutch', text: 'Evening. Odds on the rain are terrible tonight. You want something better, come back with money.' }]); return; }
        if (has('cs_son_found')) { say([{ who: 'dutch', face: has('td_on_dutch') ? 'hurt' : 'neutral', text: has('td_on_dutch') ? 'I told you. I told your friend. I\'m closed. I\'m closed for good.' : 'West end. Waiting for a stair that comes at midnight. Kid thinks he can talk his way out. Takes after you.' }]); return; }
        const found = () => { set('cs_son_found'); showNico(); };
        say([{ who: 'dutch', text: 'Petrakis? Never heard of him. I don\'t take bets, friend. I sell umbrellas. Look, umbrellas.' },
          { who: 'hero', text: 'Your stamp. His initials. Forty dollars that the SHEPHERD sails on Sunday.' },
          { who: 'dutch', face: 'angry', text: 'Anybody can buy a stamp.', choices: [
            smart('"Dutch, I\'ve seen your umbrellas. Nobody would bet on them keeping the rain off either."', [
              { who: 'dutch', face: 'smirk', text: 'Ha! All right. All right, that\'s good. A man with a mouth I can talk to.' },
              { who: 'dutch', text: 'Nico owed me four hundred. Kid bet on everything. Then Saturday he pays me in full, cash, and says he found a lady up a hill who lends against a name.' },
              { who: 'dutch', text: 'Not his name. He hadn\'t got one worth anything. His mother\'s. He\'s at the west end, waiting for midnight, to go and beg for it back.' }], found),
            straight('"His mother has a final notice on her door because of a bet you took."', [
              { who: 'dutch', face: 'angry', text: 'Don\'t you preach at me. Mothers aren\'t my department. Odds are my department.' },
              { who: 'cap', text: 'Dutch doesn\'t take a sermon. He might take a joke. Or somebody who doesn\'t ask.' }]),
            ...teddyChoice('dutch', found)] }]);
      }
      function talkNico() {
        say([{ who: 'nico', face: 'hurt', text: 'Mama sent you. Of course she did. She\'d send the fire brigade if I was late for dinner.' },
          { who: 'nico', text: 'I signed her name. In a book, up a hill that isn\'t there, for a lady who smiled at me like I was a good investment.' },
          { who: 'nico', face: 'hurt', text: 'I\'m going up at midnight to ask her to take my name instead. That\'s fair, isn\'t it? That\'s how it should work.', choices: [
            smart('"In my experience she doesn\'t do refunds. Or exchanges."', [{ who: 'nico', face: 'hurt', text: 'You\'ve met her. God. Then what do I do?' }]),
            straight('"Go home first. Tell your mother. Then do what you have to."', [{ who: 'nico', text: 'She\'ll kill me.' }, { who: 'hero', text: 'People keep telling me that\'s not the end of the world.' }])] }],
        () => { set('cs_son_nico'); });
      }
    }
  });

  /* TUESDAY: THE ENVELOPES. All week somebody has been leaving money under the doors on Ferry Street, every door with
     somebody dead or taken behind it. The cards say "with compliments". The cologne is bay rum, and the car is long and
     black. Teddy Ashgrove has been buying the street's paper from the lady on the hill. He tears most of it up. */
  CASES.push({
    id: 'env', areas: ['block'], title: 'THE ENVELOPES', who: 'Lou, in his cab at the closed end of Ferry Street', night: ['tue'],
    steps: [['cs_env_took', 'Somebody is leaving money under the doors on Ferry Street. Every door with somebody dead or taken behind it. Lou wants to know who.'],
      ['cs_env_viv', 'Viv Castellano got one. Ask her.'],
      ['cs_env_card', 'A card in Viv\'s envelope smelled of bay rum. There\'s another envelope on the step of Ruth Okafor\'s old shop.'],
      ['cs_env_teddy', 'WITH COMPLIMENTS. T.A. Ask Teddy Ashgrove what he\'s buying.'],
      ['cs_env_done', 'Tell Lou something.']],
    build(area) {
      if (area !== 'block') return;
      const lou = person('lou', -36.6, 0, 14.2, PI / 2), viv = person('viv', -26.2, 0, 13.4, 0.2);
      const ask = (id, p, first, act) => {
        addI({ id, x: p.x, y: 0, z: p.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: first, act });
        addI({ id: id + '2', x: p.x, y: 0, z: p.z, r: 2.2, label: 'TALK', when: () => !first(), act });
      };
      ask('cs_lou', lou, () => !has('cs_env_took') || (has('cs_env_teddy') && !has('cs_env_done')), () => talkLou());
      ask('cs_viv', viv, () => has('cs_env_took') && !has('cs_env_viv'), () => talkViv());
      addI({ id: 'cs_envelope', x: -28.6, y: 0, z: 15.4, r: 1.8, label: 'LOOK', marker: 'clue', mh: 0.8, when: () => has('cs_env_viv') && !has('cs_env_card'), act: () => {
        set('cs_env_card'); SC.audio.sfx('clue');
        say([{ who: 'cap', text: 'On the step of R. Okafor, Alterations, under the flowers: a cream envelope. Twenty dollars, and a card in a good hand. *With compliments. T.A.*' },
          { who: 'hero', text: 'T.A. Bay rum, and a long black car. I know exactly one man who tips this badly and gives money away this well.' }]);
      } });
      function talkLou() {
        if (!has('cs_env_took')) {
          say([{ who: 'lou', text: 'You again. The kid\'s sister says you did right by her. So now you\'re the man people ask.' },
            { who: 'lou', text: 'All week somebody\'s been sliding envelopes under doors on this street. Ten dollars, twenty. Only the doors with somebody dead behind them, or gone.', choices: [
              smart('"Sounds terrible. Want me to make them stop?"', [{ who: 'lou', face: 'smirk', text: 'Ha. Wise guy. No. I want to know who. Money with no name on it always has a name on it, sooner or later.' }]),
              straight('"Somebody\'s buying something. I\'ll find out what."', [{ who: 'lou', text: 'That\'s what I figure. Nobody gives money to the dead. Not around here.' }])] },
            { who: 'lou', text: 'Viv got one. Ask Viv.' }],
          () => { set('cs_env_took'); U.toast('NEW CASE: *THE ENVELOPES*', 2.6); });
          return;
        }
        if (has('cs_env_teddy') && !has('cs_env_done')) {
          say([{ who: 'lou', text: 'Well? Who\'s the saint?', choices: [
            straight('The truth: Teddy Ashgrove, buying the street\'s debts from the lady on the hill. He tears up most of them. He keeps some.', [
              { who: 'lou', face: 'angry', text: 'The Ashgrove kid. From the house with the lions.' },
              { who: 'lou', text: 'Then I\'ll tell them, door to door, and they can decide if they want his money. Some will. Most will. Money is money.' },
              { who: 'cap', text: 'The street knows whose money it is. +30 SCRIP.' }], () => { pl.scrip += 30; set('cs_env_told'); }),
            smart('Keep it quiet: "A saint, Lou. Don\'t look a saint in the mouth."', [
              { who: 'lou', face: 'smirk', text: 'A saint. On Ferry Street. All right. I\'ll stop asking. Twenty dollars buys a lot of not asking.' },
              { who: 'cap', text: 'The street keeps the money and doesn\'t know who it owes. Teddy\'s tab, +1. +20 SCRIP.' }], () => { pl.scrip += 20; set('cs_env_kept'); set('td_tab', tab() + 1); })] }],
          () => { set('cs_env_done'); SC.audio.sfx('clue'); U.toast('CASE CLOSED: *THE ENVELOPES*', 2.6); });
          return;
        }
        say([{ who: 'lou', text: has('cs_env_done') ? 'Cab\'s still off duty. Street\'s still here. That\'s the news.' : has('cs_env_card') ? 'T.A.? I know a T.A. Everybody on this street knows a T.A. Go and ask him.' : 'Viv got one, courier. Ask Viv.' }]);
      }
      function talkViv() {
        say([{ who: 'viv', text: has('cs_horn_done') ? 'Courier. Benny\'s playing again. Thursdays at the Blue Room. He plays one for you, he says, the slow one.' : 'Cigarettes? No. You\'re asking about the envelopes. Everybody\'s asking about the envelopes.' },
          { who: 'viv', text: 'Mine had fifty in it. Fifty! And a card that said the chapel\'s account for B. Castellano was settled in full.', choices: [
            smart('"Fifty dollars and a paid bill. Somebody\'s courting you."', [{ who: 'viv', face: 'smirk', text: 'Then he\'s got terrible taste in women and lovely taste in cologne. Bay rum. The card smelled of it.' }]),
            straight('"Who else knew about Benny\'s debt?"', [{ who: 'viv', text: 'You. Sal. Whoever Sal told. The card smelled of bay rum, if that helps. Nobody on Ferry Street smells of bay rum.' }])] },
          { who: 'viv', text: 'Ruth Okafor\'s old shop got one too. It\'s still on the step. Nobody will touch it. Dead woman\'s money.' }], () => { set('cs_env_viv'); });
      }
    }
  });
  function envTeddy() {
    say([{ who: 'hero', text: 'Twenty dollars under Ruth Okafor\'s door. Fifty under Viv\'s, and Benny\'s chapel debt paid. With compliments. T.A.' },
      { who: 'teddy', face: 'smirk', text: 'Bay rum. I knew it would be the bay rum. My father wore it. I can\'t seem to stop.' },
      { who: 'teddy', text: 'Mrs. Calder sells paper, Mr. Calloway. Debts, names, the odd soul. She doesn\'t care who buys it, so long as the columns add up.' },
      { who: 'teddy', text: 'I buy it. And then I tear most of it up.', choices: [
        smart('"Most of it."', [{ who: 'teddy', face: 'smirk', text: 'You do listen. Yes. Most. A man has to keep a little back. For a rainy night.' }]),
        straight('"Why?"', [{ who: 'teddy', text: 'Because I can. Because it\'s the only thing I\'ve ever bought that made anybody look at me the way they look at you.' },
          { who: 'teddy', face: 'smirk', text: 'And because one day I\'ll need a street full of people who owe me a kindness. One always does.' }])] },
      { who: 'teddy', text: 'Tell Lou whatever you like. He won\'t give the money back. Nobody ever does.' }], () => { set('cs_env_teddy'); });
  }

  /* ---------- the notebook: CASES ---------- */
  /* for the map: cases still open tonight, by area: 'open' if taken and not closed, 'new' if nobody has asked yet */
  SC.casesOn = function () { const n = night(), key = c => 'cs_' + (c.id === 'partner' ? 'part' : c.id);
    return CASES.filter(c => c.night.indexOf(n) >= 0 && !has(key(c) + '_done')).map(c => ({ id: c.id, title: c.title, areas: c.areas || [], state: has(key(c) + '_took') ? 'open' : 'new' })); };
  U.casesPage = function (back) {
    let h = SC.bigCase ? SC.bigCase.page() : '';
    CASES.forEach(c => { if (!has('cs_' + c.id + '_took')) return; let now = false;
      const li = c.steps.map(st => { const done = !!F()[st[0]], cur = !done && !now; if (cur) now = true; return '<li class="' + (done ? 'done' : cur ? 'now' : '') + '">' + st[1] + '</li>'; }).join('');
      h += '<div class="job"><h4>' + c.title + (has('cs_' + c.id + '_done') ? ' &middot; CLOSED' : '') + '</h4><small>' + c.who + '</small><ul>' + li + '</ul></div>'; });
    if (SC.extras && SC.extras.page) h += SC.extras.page();
    if (tab()) h += '<div class="job"><h4>TEDDY ASHGROVE\'S TAB</h4><small>Owed, one way or another</small><ul><li class="now">' + tab() + (tab() === 1 ? ' favour.' : ' favours.') + ' He keeps count.</li></ul></div>';
    U.openMenu('<div class="card nb"><h2>DEZ CALLOWAY &middot; CASES</h2><div class="cols">' + (h || '<p>No cases yet. People with a problem have a ? over them.</p>') + '</div><div class="foot"><div class="mbtn y s" data-go="x">BACK</div></div></div>',
      { x: () => { U.closeMenu(); back(); } });
    U.freeze = true;
  };

  /* FRIDAY: THE PHOTOGRAPH. Iggy Marsh shoots the rain on Ferry Street every Friday at a quarter to twelve. Tonight he
     got Halloran Alley at 11:46, heard the shots, ran, and dropped his plate holder. The plate is gone: Sal at the bait
     shack picked it up, because Sal picks everything up. On the print: Dez, going into the alley a minute before he
     died, and across the street a man in a grey bowler looking at his pocket watch. Not at Dez. At the time. */
  SPECS.iggy = civ('hero', { face: 'gen:e0b08a:young:3a2a1a', h: 0.94, b: 0.86, coat: true, scarf: false, glowHand: false, hat: 'brim' }, { skin: 0xe0b08a, top: 0x5a5a4a, trim: 0x34342a, shirt: 0xd9d2bf, tie: 0x6a2a20, pants: 0x2a2c33, hair: 0x3a2a1a, streak: 0x3a2a1a, glove: 0x2a2018, wrap: 0x5a5a4a });
  U.SPEAK.iggy = { name: 'IGGY MARSH', kind: 'iggy', bg: 0x34342a, cls: '' };
  U.CAST.push(['iggy', () => 'Iggy Marsh. Shoots the rain on Ferry Street with a flash that wakes the dead. Got the alley at 11:46.']);
  CASES.push({
    id: 'photo', areas: ['block'], title: 'THE PHOTOGRAPH', who: 'Iggy Marsh, with a camera, on Ferry Street', night: ['fri'],
    steps: [['cs_photo_took', 'Iggy Marsh photographed Halloran Alley at 11:46, a minute before the shots. He ran, and dropped his plate holder in the alley.'],
      ['cs_photo_plate', 'Find the plate holder in Halloran Alley.'],
      ['cs_photo_sal', 'The plate is gone. In the mud by the holder: a ticket from Sal\'s bait shack. Sal has it.'],
      ['cs_photo_got', 'Get the plate out of Sal.'],
      ['cs_photo_done', 'Take the plate back to Iggy.']],
    build(area) {
      if (area !== 'block') return;
      const iggy = person('iggy', -4.0, 0, 14.6, 0.3, t => P.idle(t * 0.8)), sal = { x: 48.2, z: 10.4 };
      addI({ id: 'cs_iggy', x: iggy.x, y: 0, z: iggy.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: () => F().intro && (!has('cs_photo_took') || (has('cs_photo_got') && !has('cs_photo_done'))), act: () => talkIggy() });
      addI({ id: 'cs_iggy2', x: iggy.x, y: 0, z: iggy.z, r: 2.2, label: 'TALK', when: () => F().intro && has('cs_photo_took') && !(has('cs_photo_got') && !has('cs_photo_done')), act: () => talkIggy() });
      addI({ id: 'cs_plate', x: 1.8, y: 0, z: 30.0, r: 1.8, label: 'LOOK', marker: 'clue', mh: 0.8, when: () => has('cs_photo_took') && !has('cs_photo_plate'), act: () => {
        set('cs_photo_plate'); set('cs_photo_sal'); SC.audio.sfx('clue');
        say([{ who: 'cap', text: 'Halfway down the alley, kicked against the wall: a wooden plate holder, the slide pushed home. Empty.' },
          { who: 'cap', text: 'In the mud beside it, a soggy ticket: *SAL\'S BAIT · FERRY LANDING · 2 DOZ. WORMS.*' },
          { who: 'hero', text: 'Somebody got here before me and took the picture of me dying. Sal sells everything. Including, apparently, me.' }]);
      } });
      addI({ id: 'cs_salplate', x: sal.x, y: 0, z: sal.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: () => has('cs_photo_sal') && !has('cs_photo_got'), act: () => talkSalPlate() });
      function talkIggy() {
        if (!has('cs_photo_took')) {
          say([{ who: 'iggy', text: 'Don\'t mind the flash. I shoot the rain. Ferry Street at a quarter to twelve, every Friday, for the paper that never buys any.' },
            { who: 'iggy', face: 'hurt', text: 'Tonight I got Halloran Alley at 11:46. Somebody walking into it. Then the shots. Three. I ran like a rabbit and dropped my plate holder in there.' },
            { who: 'iggy', text: 'If it\'s still there, the picture\'s in it. I\'m not going back in that alley. Not for the paper, not for anybody.', choices: [
              smart('"The man walking in. Tall, scarf, looks like he hasn\'t slept? Handsome, in a ruined way?"', [{ who: 'iggy', face: 'shock', text: '...That\'s. Oh. Oh no. You\'re him. You\'re the picture.' }]),
              straight('"I\'ll get it. I have an interest in that alley."', [{ who: 'iggy', text: 'Halfway down, on the left. I heard it hit the wall when I threw it. Bring me the plate and I\'ll print it tonight.' }])] }],
          () => { set('cs_photo_took'); U.toast('NEW CASE: *THE PHOTOGRAPH*', 2.6); });
          return;
        }
        if (has('cs_photo_got') && !has('cs_photo_done')) {
          say([{ who: 'cap', text: 'Iggy took the plate into the back of the cigarette shop, where he keeps a red bulb and a sink. Ten minutes. Then he came out holding a wet print by the corner.' },
            { who: 'cap', text: '11:46. Dez\'s back, going into Halloran Alley in the rain. And across the street, under the awning, a man in a grey bowler, looking at a pocket watch.' },
            { who: 'hero', face: 'shock', text: 'Not looking at me. Looking at the time. He knew when it would happen before I did.' },
            { who: 'iggy', face: 'hurt', text: 'What do I do with it?', choices: [
              straight('"Keep it safe. If anything happens to me again, give it to Nell at Kestrel."', [{ who: 'iggy', text: 'Again. Right. Sure. I\'ll keep it under the sink. Nothing ever happens under a sink.' }], () => set('cs_photo_kept')),
              smart('"Sell it to the paper. DEAD MAN WALKS INTO ALLEY. You\'ll finally get paid."', [{ who: 'iggy', face: 'smirk', text: 'They\'d never run it. Nobody believes a picture. Here, for the plate: it\'s all I\'ve got.' }, { who: 'cap', text: '+20 SCRIP.' }], () => { pl.scrip += 20; set('cs_photo_sold'); })] }],
          () => { set('cs_photo_done'); SC.audio.sfx('clue'); U.toast('CASE CLOSED: *THE PHOTOGRAPH*', 2.6); if (SC.bigCase) SC.bigCase.learn('iggy'); });
          return;
        }
        say([{ who: 'iggy', text: has('cs_photo_done') ? 'I keep looking at it. The man with the watch. He never once looks at you.' : has('cs_photo_plate') ? 'Sal? Sal would sell the rain if he could get it in a jar.' : 'Halfway down the alley, on the left. I\'m not going. Don\'t ask.' }]);
      }
      function talkSalPlate() {
        const got = () => set('cs_photo_got');
        say([{ who: 'sal', text: 'Alley? I don\'t go in alleys. I\'m a waterfront man. Worms, bait, the odd herring.' },
          { who: 'hero', text: 'Your ticket was in the mud next to an empty plate holder.' },
          { who: 'sal', face: 'angry', text: 'Lots of people buy worms.', choices: [
            smart('"Nobody buys worms at midnight, Sal. Not even the worms."', [
              { who: 'sal', face: 'smirk', text: 'Ha. Fine. Fine! I heard the shots and went to look. Everybody went to look. I got there first. I always get there first.' },
              { who: 'sal', text: 'Thought a picture of a dead man might be worth something to somebody. Turns out it\'s worth something to the dead man. Here. Free. Don\'t say I never gave you nothing.' }], got),
            straight('"That picture is of me, Sal. I want it."', [
              { who: 'sal', text: 'Then you\'ll want to buy it. And I don\'t sell to customers with no pulse. Bad for trade.' },
              { who: 'cap', text: 'Sal folds for a joke, or for Teddy. Not for the truth. He\'s allergic.' }]),
            ...teddyChoice('sal', got)] }]);
      }
    }
  });

  /* SATURDAY AND SUNDAY: THE MUSIC BOX. Ilse Varga's late husband made her a music box; her son pawned it for a stake
     and lost the ticket in the gutter. Lev Orlov, the junk man at the Bell Lane end of the market, says he never saw
     it. The tune it plays is the one Dez's father whistled on the third stool from the end. */
  SPECS.ilse = civ('mags', { face: 'gen:e8c4a4:old:d8d8d8', h: 0.86, b: 0.92, apron: false }, { skin: 0xe8c4a4, top: 0x2a3a4a, trim: 0x1a2430, hair: 0xd8d8d8, wrap: 0x6a7a8a });
  SPECS.lev = civ('otis', { face: 'gen:c48d68:beard:3a3a3a', h: 0.96, b: 1.14, apron: true, bowtie: false, hat: 'brim' }, { skin: 0xc48d68, top: 0x4a3a2a, trim: 0x2a2018, shirt: 0x8a7a5a, tie: 0x2a2018, hair: 0x3a3a3a, wrap: 0x5a4a3a });
  SPECS.pim = civ('hero', { face: 'gen:d9a07a:old:e8e8e8', h: 0.94, b: 0.9, coat: true, scarf: false, glowHand: false, hat: 'brim' }, { skin: 0xd9a07a, top: 0x3a4a3a, trim: 0x22301e, shirt: 0xd9d2bf, tie: 0x22301e, pants: 0x2a2c33, hair: 0xe8e8e8, streak: 0xe8e8e8, glove: 0x2a2018, wrap: 0x3a4a3a });
  SPECS.roz = civ('josie', { face: 'gen:d4a07a:woman:1a120c', h: 0.92, coat: true, hair: 'bob' }, { skin: 0xd4a07a, top: 0x5a1e3a, trim: 0x3a1024, shirt: 0xece6d6, tie: 0x5a1e3a, hair: 0x1a120c, wrap: 0x5a1e3a, streak: 0x1a120c });
  SPECS.sammy = civ('hero', { face: 'gen:c99470:young:15151f', h: 0.98, b: 0.9, coat: false, scarf: false, glowHand: false }, { skin: 0xc99470, top: 0x2a2a3a, trim: 0x15151f, shirt: 0xece6d6, tie: 0x8a1f24, pants: 0x23242b, hair: 0x15151f, streak: 0x15151f, glove: 0x15151f, wrap: 0x2a2a3a });
  Object.assign(U.SPEAK, { ilse: { name: 'ILSE VARGA', kind: 'ilse', bg: 0x1a2430, cls: '' }, lev: { name: 'LEV ORLOV, JUNK', kind: 'lev', bg: 0x2a2018, cls: '' },
    pim: { name: 'PIM HOLLIS, LAMPLIGHTER', kind: 'pim', bg: 0x22301e, cls: '' }, roz: { name: 'ROZ KEENE', kind: 'roz', bg: 0x3a1024, cls: '' }, sammy: { name: 'SAMMY LUTE', kind: 'sammy', bg: 0x15151f, cls: 'pale' } });
  U.CAST.push(['ilse', () => 'Ilse Varga. Forty years married to a watchmaker. Lost his music box to her son\'s luck.'],
    ['lev', () => 'Lev Orlov. Junk at the Bell Lane end of the market. Never saw anything, ever, at any price.'],
    ['pim', () => 'Pim Hollis. Lights the lamps on Canal Street. Has done since gas. Knows which ones matter.'],
    ['roz', () => 'Roz Keene. Sings at the Lethe on Tuesdays. Her piano player hasn\'t shown in three nights.'],
    ['sammy', () => 'Sammy Lute. Piano. Still turning up for the gig. Doesn\'t know why nobody looks at him.']);
  CASES.push({
    id: 'box', areas: ['canal', 'market'], title: 'THE MUSIC BOX', who: 'Ilse Varga, on Canal Street', night: ['sat', 'sun'],
    steps: [['cs_box_took', 'Ilse Varga\'s late husband made her a silver music box. Her son pawned it for a stake and lost the ticket in the gutter by the el.'],
      ['cs_box_ticket', 'Find the pawn ticket in the gutter on Canal Street.'],
      ['cs_box_lev', 'L. ORLOV, BELL LANE END. Lev Orlov, the junk man, at the far end of the market. He\'ll say he never saw it.'],
      ['cs_box_got', 'Get the music box out of Lev.'],
      ['cs_box_done', 'Take it back to Ilse.']],
    build(area) {
      if (area === 'canal') {
        const ilse = person('ilse', 15.0, 0, 13.4, PI, t => P.idle(t * 0.7));
        addI({ id: 'cs_ilse', x: ilse.x, y: 0, z: ilse.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.0, when: () => !has('cs_box_took') || (has('cs_box_got') && !has('cs_box_done')), act: () => talkIlse() });
        addI({ id: 'cs_ilse2', x: ilse.x, y: 0, z: ilse.z, r: 2.2, label: 'TALK', when: () => has('cs_box_took') && !(has('cs_box_got') && !has('cs_box_done')), act: () => talkIlse() });
        addI({ id: 'cs_ticket', x: 9.6, y: 0, z: 9.2, r: 1.8, label: 'LOOK', marker: 'clue', mh: 0.8, when: () => has('cs_box_took') && !has('cs_box_ticket'), act: () => {
          set('cs_box_ticket'); SC.audio.sfx('clue');
          say([{ who: 'cap', text: 'In the gutter under the el, pasted flat by the rain: a pawn ticket. *L. ORLOV · BELL LANE END · ONE MUSIC BOX, SILVER, GOOD ORDER. 3 DOLLARS.*' },
            { who: 'hero', text: 'Three dollars for forty years. Somebody got a bargain. Somebody always does.' }]);
        } });
      }
      if (area === 'market') {
        const lev = person('lev', -4.0, 0, -52.0, PI / 2, t => P.idle(t * 0.6), { habit: 'clerk' });
        addI({ id: 'cs_lev', x: lev.x, y: 0, z: lev.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: () => has('cs_box_ticket') && !has('cs_box_got'), act: () => talkLev() });
        addI({ id: 'cs_lev2', x: lev.x, y: 0, z: lev.z, r: 2.2, label: 'TALK', when: () => !has('cs_box_ticket') || has('cs_box_got'), act: () => say([{ who: 'lev', face: has('td_on_lev') ? 'hurt' : 'neutral', text: has('td_on_lev') ? 'I gave it back. I gave it back! Tell your friend in the cream suit.' : 'Junk, friend. Pots, keys, a clarinet with no reed. Everything a man could want, if he wants very little.' }]) });
      }
      function talkIlse() {
        if (!has('cs_box_took')) {
          say([{ who: 'ilse', text: 'You\'re the courier. Gyula, my husband, made me a music box the year we married. Silver. It sat on the mantel forty years.' },
            { who: 'ilse', face: 'hurt', text: 'My son pawned it Friday for a stake at cards, and lost the cards, and lost the ticket. In the gutter under the el, he says. As if a gutter keeps anything.' },
            { who: 'ilse', text: 'I don\'t want the silver. I want the tune. It\'s the only thing in the flat that still sounds like him.', choices: [
              smart('"Gutters keep everything, Mrs. Varga. Ask anybody who\'s fallen in one."', [{ who: 'ilse', face: 'smirk', text: 'Then go and ask it. You look like a man who has.' }]),
              straight('"I\'ll find it."', [{ who: 'ilse', text: 'Thank you. He\'d have liked you. He liked anyone who said what they meant.' }])] }],
          () => { set('cs_box_took'); U.toast('NEW CASE: *THE MUSIC BOX*', 2.6); });
          return;
        }
        if (has('cs_box_got') && !has('cs_box_done')) {
          say([{ who: 'cap', text: 'She opened the lid. A small silver figure turned, and the tune came out, thin and sure, the way a tune does when it has been played every evening for forty years.' },
            { who: 'hero', face: 'shock', text: '...I know that. My father used to whistle that. On the third stool from the end, at the Lethe. It was the only tune he knew all the way through.' },
            { who: 'ilse', face: 'hurt', text: 'Ray Calloway. Of course. He used to stand at our window to hear it, nights, on his way to the Lethe. Gyula would wind it twice so he could stay.' },
            { who: 'ilse', text: 'Your father had a good ear and a bad thirst. Gyula said the one was the price of the other.', choices: [
              straight('"Keep winding it. Somebody should."', [{ who: 'ilse', text: 'Every evening. Twice, from now on. Here, for your trouble.' }, { who: 'cap', text: '+30 SCRIP.' }], () => { pl.scrip += 30; set('cs_box_kept'); }),
              smart('"If I ever stand at your window, Mrs. Varga, wind it once for him."', [{ who: 'ilse', face: 'smirk', text: 'For you, dear, I\'ll wind it until the spring breaks.' }, { who: 'cap', text: '+20 SCRIP.' }], () => { pl.scrip += 20; set('cs_box_window'); })] }],
          () => { set('cs_box_done'); SC.audio.sfx('clue'); U.toast('CASE CLOSED: *THE MUSIC BOX*', 2.6); });
          return;
        }
        say([{ who: 'ilse', text: has('cs_box_done') ? 'Twice every evening. I hear him and I hear your father. The flat is quite crowded now. I like it.' : has('cs_box_ticket') ? 'Lev Orlov. The junk man at the Bell Lane end. He never gives anything back. Not even change.' : 'Under the el, he said. In the gutter. Go on, dear.' }]);
      }
      function talkLev() {
        const got = () => set('cs_box_got');
        say([{ who: 'lev', text: 'A music box? Silver? Never saw it. I deal in junk, friend. Silver isn\'t junk. Silver is a different department.' },
          { who: 'hero', text: 'Your ticket, Lev. ONE MUSIC BOX, SILVER, GOOD ORDER. Three dollars.' },
          { who: 'lev', face: 'angry', text: 'Tickets get forged. You\'d know, I hear.', choices: [
            smart('"Lev, three dollars for forty years of a dead man\'s evenings. Even your conscience must have a price list."', [
              { who: 'lev', face: 'hurt', text: '...My conscience is closed on Saturdays. But all right. All right.' },
              { who: 'cap', text: 'He brought it out from under a pile of saucepans, wrapped in a shirt, the way you\'d wrap something you meant to keep.' },
              { who: 'lev', text: 'I wound it once. Just once. Take it before I wind it again.' }], () => { got(); pl.scrip -= Math.min(pl.scrip, 3); }),
            straight('"Give it back, Lev. It isn\'t yours."', [
              { who: 'lev', text: 'Nothing here is mine. That\'s the beauty of junk. Good day.' },
              { who: 'cap', text: 'Lev doesn\'t part with things for the truth. A good line might move him. So might Teddy.' }]),
            ...teddyChoice('lev', got)] }]);
      }
    }
  });

  /* MONDAY: THE LAMPLIGHTER. Pim Hollis has lit the lamps on Canal Street since they burned gas. Every night the grey
     men come, the lamp at the west wall goes dark. Somebody pays Dutch to say when Pim is off his ladder. The lamp is
     the one the newly dead walk toward, to find the Lethe and Otis's drink, on the house. */
  CASES.push({
    id: 'lamp', areas: ['canal'], title: 'THE LAMPLIGHTER', who: 'Pim Hollis, lamps, Canal Street', night: ['mon'],
    steps: [['cs_lamp_took', 'Pim Hollis\'s lamp at the west wall goes dark every night the grey men come. He wants to know who.'],
      ['cs_lamp_look', 'Look at the dark lamp at the west end of the street.'],
      ['cs_lamp_dutch', 'A betting slip under the lamp, stamped DUTCH, on the back: PIM OFF LADDER 7:40. Dutch is under the el.'],
      ['cs_lamp_told', 'Get it out of Dutch.'],
      ['cs_lamp_done', 'Tell Pim.']],
    build(area) {
      if (area !== 'canal') return;
      const pim = person('pim', 14.0, 0, 12.4, PI * 0.9, t => P.idle(t * 0.6));
      addI({ id: 'cs_pim', x: pim.x, y: 0, z: pim.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.0, when: () => !has('cs_lamp_took') || (has('cs_lamp_told') && !has('cs_lamp_done')), act: () => talkPim() });
      addI({ id: 'cs_pim2', x: pim.x, y: 0, z: pim.z, r: 2.2, label: 'TALK', when: () => has('cs_lamp_took') && !(has('cs_lamp_told') && !has('cs_lamp_done')), act: () => talkPim() });
      addI({ id: 'cs_lamplook', x: -36.0, y: 0, z: 12.6, r: 1.8, label: 'LOOK', marker: 'clue', mh: 1.6, when: () => has('cs_lamp_took') && !has('cs_lamp_look'), act: () => {
        set('cs_lamp_look'); set('cs_lamp_dutch'); SC.audio.sfx('clue');
        say([{ who: 'cap', text: 'The last lamp before the west wall, dark, the glass still warm. Somebody turned the cock with a gloved hand: there\'s a smear of grey on the brass.' },
          { who: 'cap', text: 'Under it, folded small: a betting slip stamped *DUTCH*. On the back, in pencil: *PIM OFF LADDER 7:40.*' },
          { who: 'hero', text: 'Somebody\'s paying Dutch to watch an old man\'s ladder. That\'s a new low, even for Dutch.' }]);
      } });
      addI({ id: 'cs_dutchlamp', x: -21.4, y: 0, z: 12.8, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: () => has('cs_lamp_dutch') && !has('cs_lamp_told'), act: () => talkDutchLamp() });
      function talkPim() {
        if (!has('cs_lamp_took')) {
          say([{ who: 'pim', text: 'Evening, courier. Pim Hollis. I\'ve lit these lamps since they burned gas, and I\'ll light them till they burn me.' },
            { who: 'pim', face: 'hurt', text: 'Every night the grey men come, the lamp at the west wall goes dark. I light it. It goes dark again. Nobody puts out a lamp by accident three times.' },
            { who: 'pim', text: 'That one matters, you see. More than the others.', choices: [
              smart('"Matters to who? The moths?"', [{ who: 'pim', face: 'smirk', text: 'To people who\'ve just lost their way, son. You\'d know. You were one, Friday.' }]),
              straight('"Why that one?"', [{ who: 'pim', text: 'Find out who\'s putting it out, and I\'ll tell you. Fair\'s fair.' }])] }],
          () => { set('cs_lamp_took'); U.toast('NEW CASE: *THE LAMPLIGHTER*', 2.6); });
          return;
        }
        if (has('cs_lamp_told') && !has('cs_lamp_done')) {
          say([{ who: 'hero', text: 'The grey men pay Dutch to tell them when you\'re off the ladder. Then one of them walks down and turns your lamp off.' },
            { who: 'pim', face: 'hurt', text: 'Then they know what it\'s for.' },
            { who: 'pim', text: 'The newly dead come up out of the river and the alleys with no idea where they are. They walk toward the last lamp on the street. From that lamp you can see the Lethe\'s sign.' },
            { who: 'pim', text: 'Otis pours them one, on the house, and they go somewhere quieter than a book. Thirty years Otis and I have done that. He pours. I light.', choices: [
              straight('"Light it again, Pim. I\'ll stand under it till midnight."', [{ who: 'pim', face: 'smirk', text: 'A dead man standing guard on a lamp for the dead. That\'s poetry, that is. Here: for the oil.' }, { who: 'cap', text: '+30 SCRIP.' }], () => { pl.scrip += 30; set('cs_lamp_lit'); }),
              smart('"Get a longer ladder. And a dog."', [{ who: 'pim', face: 'smirk', text: 'I\'ll get a dog called Dutch, and I\'ll feed it last. Here.' }, { who: 'cap', text: '+20 SCRIP.' }], () => { pl.scrip += 20; set('cs_lamp_dog'); })] }],
          () => { set('cs_lamp_done'); SC.audio.sfx('clue'); U.toast('CASE CLOSED: *THE LAMPLIGHTER*', 2.6); });
          return;
        }
        say([{ who: 'pim', text: has('cs_lamp_done') ? 'Lit, and staying lit. You can see the Lethe from it, if you know where to look.' : has('cs_lamp_dutch') ? 'Dutch? Under the el, selling umbrellas nobody wants. He\'d sell his mother. He did, I heard, twice.' : 'The last lamp before the west wall. Go and look at it.' }]);
      }
      function talkDutchLamp() {
        const told = () => set('cs_lamp_told');
        say([{ who: 'dutch', text: 'Lamps? I don\'t do lamps. I do odds. The odds of you leaving me alone are getting longer by the minute.' },
          { who: 'hero', text: 'PIM OFF LADDER 7:40. On the back of your slip, under his lamp.' },
          { who: 'dutch', face: 'angry', text: 'Anybody can write on a slip.', choices: [
            smart('"Dutch, a man who\'ll bet against an old lamplighter\'s ladder would bet against the sunrise."', [
              { who: 'dutch', face: 'smirk', text: 'I have. Lost every time. All right, that\'s good.' },
              { who: 'dutch', text: 'A grey hat pays me a dollar to say when Pim\'s down. That\'s all. Then one of them walks down the street and turns it off. Polite as a hearse. Never says why.' }], told),
            straight('"You\'re helping them put out a light for the dead."', [
              { who: 'dutch', face: 'angry', text: 'The dead don\'t bet. They\'re not my department.' },
              { who: 'cap', text: 'Dutch never takes a sermon. A joke, maybe. Or Teddy.' }]),
            ...teddyChoice('dutch', told)] }]);
      }
    }
  });

  /* TUESDAY: THE LAST SONG. Roz Keene sings at the Lethe on Tuesdays; tonight is her last. Her piano player, Sammy Lute,
     hasn't shown in three nights. Sammy is on the ferry landing, still waiting for the last ferry, still turning up for
     the gig, and has no idea why nobody looks at him. */
  CASES.push({
    id: 'song', areas: ['block'], title: 'THE LAST SONG', who: 'Roz Keene, outside the Lethe', night: ['tue'],
    steps: [['cs_song_took', 'Roz Keene sings at the Lethe on Tuesdays, and tonight is her last. Her piano player, Sammy Lute, hasn\'t shown in three nights.'],
      ['cs_song_sheet', 'Sammy said he\'d practise down at the ferry landing, where nobody complains. Look there.'],
      ['cs_song_sammy', 'His sheet music, soaked, on the landing. And somebody playing an invisible piano at the end of it.'],
      ['cs_song_done', 'Tell Roz.']],
    build(area) {
      if (area !== 'block') return;
      const roz = person('roz', -18.6, 0, 14.6, 0.4, t => P.idle(t * 0.7));
      let sammy = null; const showSammy = () => { if (!sammy) { sammy = person('sammy', 47.2, 0, 4.0, PI, t => P.seated ? P.seated(t) : P.idle(t)); if (sammy.m.setGhost) sammy.m.setGhost(0x9fd7ff, 0.45); } };
      if (has('cs_song_sheet') && !has('cs_song_done')) showSammy();
      addI({ id: 'cs_roz', x: roz.x, y: 0, z: roz.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.0, when: () => F().t_otis && (!has('cs_song_took') || (has('cs_song_sammy') && !has('cs_song_done'))), act: () => talkRoz() });
      addI({ id: 'cs_roz2', x: roz.x, y: 0, z: roz.z, r: 2.2, label: 'TALK', when: () => has('cs_song_took') && !(has('cs_song_sammy') && !has('cs_song_done')), act: () => talkRoz() });
      addI({ id: 'cs_sheet', x: 43.6, y: 0, z: 8.2, r: 1.8, label: 'LOOK', marker: 'clue', mh: 0.8, when: () => has('cs_song_took') && !has('cs_song_sheet'), act: () => {
        set('cs_song_sheet'); showSammy(); SC.audio.sfx('clue');
        say([{ who: 'cap', text: 'On the boards, held down by a stone: sheet music gone soft as cloth. *LAST ORDERS (A BALLAD), for R.K., S.L.* And at the end of the landing, a man playing a piano that isn\'t there.' }]);
      } });
      addI({ id: 'cs_sammy', x: 47.2, y: 0, z: 5.4, r: 2.0, label: 'TALK', marker: 'clue', mh: 2.0, when: () => has('cs_song_sheet') && !has('cs_song_sammy'), act: () => {
        say([{ who: 'sammy', text: 'Hey. Hey, you can see me. Nobody looks at me lately. I figured I\'d finally gotten good.' },
          { who: 'sammy', text: 'I\'m practising for Roz. Tuesday. Her last night. I\'ve been practising since, uh. Since. What day is it?' },
          { who: 'hero', text: 'Tuesday, Sammy.' },
          { who: 'sammy', face: 'hurt', text: 'That can\'t be right. I came down here Saturday to wait for the last ferry. It\'s quicker than the bridge. I stood right at the edge. The boards were wet.', choices: [
            straight('"Sammy, the last ferry went in thirty-eight. You went in Saturday."', [{ who: 'sammy', face: 'hurt', text: '...Oh. Oh. The water was so cold. And then it wasn\'t.' }, { who: 'sammy', text: 'Will you tell her? Tell her I was practising. Tell her I had the middle eight down at last.' }]),
            smart('"You\'re the best piano player nobody\'s looked at in three days, Sammy. There\'s a reason."', [{ who: 'sammy', face: 'shock', text: 'I\'m... oh. Oh, I see. That\'s why the gulls walk through me.' }, { who: 'sammy', text: 'Tell Roz I had the middle eight. She\'ll know what it means.' }])] }],
        () => { set('cs_song_sammy'); });
      } });
      function talkRoz() {
        if (!has('cs_song_took')) {
          say([{ who: 'roz', text: 'You\'re the one they talk about. The courier who came back. Well, maybe you can find somebody who hasn\'t.' },
            { who: 'roz', face: 'hurt', text: 'Sammy Lute plays for me. Three nights, no Sammy. Tonight\'s my last night at the Lethe, and I\'m not singing it to a jukebox.' },
            { who: 'roz', text: 'He said he practised down at the ferry landing, where nobody complains about the middle eight.', choices: [
              smart('"Everybody complains about the middle eight. That\'s what it\'s for."', [{ who: 'roz', face: 'smirk', text: 'Sammy says that. You two would get on.' }]),
              straight('"I\'ll look for him."', [{ who: 'roz', text: 'Thank you. If he\'s drunk, bring him anyway. He plays better drunk.' }])] }],
          () => { set('cs_song_took'); U.toast('NEW CASE: *THE LAST SONG*', 2.6); });
          return;
        }
        if (has('cs_song_sammy') && !has('cs_song_done')) {
          say([{ who: 'hero', text: 'Sammy went off the ferry landing on Saturday, Roz. He\'s been down there since, practising. He said to tell you he had the middle eight.' },
            { who: 'roz', face: 'hurt', text: '...The middle eight. Three years he couldn\'t get it.' },
            { who: 'roz', text: 'What do I do with a last night and no piano?', choices: [
              straight('"Sing it anyway. The landing\'s not far. He\'ll hear."', [{ who: 'roz', face: 'hurt', text: 'Then I\'ll sing it loud. Loud enough for a man at the end of a landing.' }, { who: 'cap', text: 'Later, if you stand on the landing, you can hear her through the Lethe\'s door. And, under it, very faintly, a piano. +30 SCRIP.' }], () => { pl.scrip += 30; set('cs_song_sung'); }),
              smart('"Sing it to the jukebox. Sammy would have hated that. He\'ll come back just to complain."', [{ who: 'roz', face: 'smirk', text: 'He would, too. All right. For Sammy, to annoy him.' }, { who: 'cap', text: '+20 SCRIP.' }], () => { pl.scrip += 20; set('cs_song_juke'); })] }],
          () => { set('cs_song_done'); SC.audio.sfx('clue'); U.toast('CASE CLOSED: *THE LAST SONG*', 2.6); if (sammy) sammy.on = false; });
          return;
        }
        say([{ who: 'roz', text: has('cs_song_done') ? 'Last night at the Lethe. I\'m going to make it a good one. For both of us.' : !F().t_otis ? 'Evening. I\'m on at eleven. Come in and hear it, if you like sad songs and cheap gin.' : 'The ferry landing, at the end. Sammy says the acoustics are wonderful. Sammy says a lot of things.' }]);
      }
    }
  });

  /* WEDNESDAY: THE PARTNER. Frank Dolan, thirty years a cop, sits on the canal wall with a photograph of his old
     partner. Harry Vance walked into the fog after a long black car eleven years ago, the night Josie signed, and never
     came back. The bridge keeper's log says somebody signed for Harry's bicycle the next morning: H. VANCE. Harry isn't
     dead. Harry served Dez with his fists in the Hall of Justice tonight. Tell Frank, or let him keep his partner. */
  SPECS.frank = civ('hero', { face: 'gen:d4a482:old:c8c8c8', h: 1.0, b: 1.12, coat: true, scarf: false, glowHand: false, hat: 'brim' }, { skin: 0xd4a482, top: 0x3a3e48, trim: 0x22262e, shirt: 0xd9d2bf, tie: 0x22262e, pants: 0x2a2c33, hair: 0xc8c8c8, streak: 0xc8c8c8, glove: 0x2a2018, wrap: 0x3a3e48 });
  SPECS.mickey = civ('otis', { face: 'gen:c48d68:beard:6a3a20', h: 0.96, b: 1.1, apron: false, bowtie: false, hat: 'brim' }, { skin: 0xc48d68, top: 0x2a3a4a, trim: 0x1a2430, shirt: 0x8a9aaa, tie: 0x1a2430, hair: 0x6a3a20, wrap: 0x2a3a4a });
  SPECS.agnes = civ('mags', { face: 'gen:e4c0a0:woman:9a9a9a', h: 0.88, b: 0.94, apron: true }, { skin: 0xe4c0a0, top: 0x4a2a3a, trim: 0x2a1620, hair: 0x9a9a9a, wrap: 0xd8c8a8 });
  SPECS.pocket = Object.assign({}, SPECS.grey, { civ: true, weapon: null });
  Object.assign(U.SPEAK, { frank: { name: 'FRANK DOLAN', kind: 'frank', bg: 0x22262e, cls: '' }, mickey: { name: 'MICKEY SHEA, BRIDGE KEEPER', kind: 'mickey', bg: 0x1a2430, cls: '' },
    agnes: { name: 'AGNES HALE', kind: 'agnes', bg: 0x2a1620, cls: '' }, pocket: { name: 'MR. POCKET, COLLECTOR', kind: 'pocket', bg: 0x2a2a30, cls: 'dark' } });
  U.CAST.push(['frank', () => 'Frank Dolan. Thirty years a cop. Sits on the canal wall with a photograph of the partner who walked into the fog.'],
    ['mickey', () => 'Mickey Shea. Keeps the lift bridge, and its log, and his mouth shut, for a price.'],
    ['agnes', () => 'Agnes Hale. Tobacco and papers on Canal Street. Paid her rent on time for twenty years, and the rent keeps going up.'],
    ['pocket', () => 'Mr. Pocket. Collects rent for the House, and something extra for himself.']);
  CASES.push({
    id: 'partner', areas: ['canal'], title: 'THE PARTNER', who: 'Frank Dolan, retired, on the canal wall', night: ['wed'],
    steps: [['cs_part_took', 'Frank Dolan\'s partner, Harry Vance, followed a long black car over the lift bridge eleven years ago and never came back. Frank wants to know if he\'s dead.'],
      ['cs_part_log', 'The bridge keeper keeps a log of every crossing. Mickey Shea says the book got wet that night.'],
      ['cs_part_read', 'Mickey will let Dez see the log. It\'s in the window of the bridge cabin.'],
      ['cs_part_done', 'Somebody signed for Harry\'s bicycle the morning after: H. VANCE. Tell Frank something.']],
    build(area) {
      if (area !== 'canal') return;
      const frank = person('frank', 18.0, 0, 12.6, PI), mickey = person('mickey', -19.0, 0, 5.6, PI / 2, t => P.idle(t * 0.7), { habit: 'clerk' });
      const ask = (id, p, first, act) => {
        addI({ id, x: p.x, y: 0, z: p.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: first, act });
        addI({ id: id + '2', x: p.x, y: 0, z: p.z, r: 2.2, label: 'TALK', when: () => !first(), act });
      };
      ask('cs_frank', frank, () => (!has('cs_part_took') && has('w_out')) || (has('cs_part_read') && !has('cs_part_done')), () => talkFrank());
      ask('cs_mickey', mickey, () => has('cs_part_took') && !has('cs_part_log'), () => talkMickey());
      addI({ id: 'cs_partlog', x: -18.3, y: 0, z: 8.0, r: 1.7, label: 'READ', marker: 'clue', mh: 1.4, when: () => has('cs_part_log') && !has('cs_part_read'), act: () => {
        set('cs_part_read'); SC.audio.sfx('clue');
        say([{ who: 'cap', text: 'Through the cabin window, on the sill, a ledger swollen with damp: BRIDGE CROSSINGS. Eleven years back, a Friday, in Mickey\'s square hand:' },
          { who: 'cap', text: '*11:52 PM. BLACK CAR, NO PLATES, NORTH. PATROLMAN ON FOOT, AFTER IT. PATROLMAN\'S BICYCLE LEFT ON THE BRIDGE.*' },
          { who: 'cap', text: 'And under it, the next morning: *BICYCLE COLLECTED. SIGNED FOR: H. VANCE.* In a small neat hand, with a grey thumbprint on the corner.' },
          { who: 'hero', face: 'shock', text: 'Dead men don\'t come back for their bicycles.' },
          { who: 'hero', text: F().w_fight ? 'The Process Server in the Hall tonight held his gloves the way a patrolman holds them. He called me sir, once, before he hit me. Old habits.' : 'Harry Vance went up the hill after that car, and in the morning he came down in a grey hat.' }]);
      } });
      function talkFrank() {
        if (!has('cs_part_took')) {
          say([{ who: 'frank', text: 'You\'re the courier. The dead one. They say you used to be a lawyer, before that. I used to be a cop. We\'re a matched pair of used-to-bes.' },
            { who: 'frank', text: 'Eleven years ago my partner, Harry Vance, chased a black car over that bridge on foot. Left his bicycle in the middle of it. Never came back. They wrote him up as drowned.' },
            { who: 'frank', face: 'hurt', text: 'I never believed drowned. Harry swam like a fish. I want to know if he\'s dead. That\'s all. I\'m too old for the rest of it.', choices: [
              smart('"A cop asking a lawyer for the truth. Somewhere an angel is laughing."', [{ who: 'frank', face: 'smirk', text: 'Let it laugh. Angels never had a partner.' }]),
              straight('"I\'ll find out what happened to him, Frank."', [{ who: 'frank', text: 'Mickey Shea at the bridge keeps a log of every car. He\'ll say he doesn\'t. Mickey says a lot of things.' }])] }],
          () => { set('cs_part_took'); U.toast('NEW CASE: *THE PARTNER*', 2.6); });
          return;
        }
        if (has('cs_part_read') && !has('cs_part_done')) {
          say([{ who: 'frank', text: 'Well? You\'ve got the face. I had the face for thirty years. Tell me.', choices: [
            straight('The truth: Harry signed for his bicycle the morning after. He went up the hill and came down one of the grey men.', [
              { who: 'frank', face: 'hurt', text: '...One of them. Harry. In a hat like that.' },
              { who: 'frank', text: 'He owed money. Everybody owed money. I lent him twenty once and he paid me back in nickels for a year.' },
              { who: 'frank', face: 'hurt', text: 'Thank you. I think. I\'ll stop looking at the water now. I\'ll look at the hats.' },
              { who: 'cap', text: '+30 SCRIP. Frank put the photograph in his inside pocket, where a cop keeps his badge.' }], () => { pl.scrip += 30; set('cs_part_told'); }),
            smart('Let him keep his partner: "He went in the river after that car, Frank. He went in after it."', [
              { who: 'frank', face: 'hurt', text: 'After it. Yeah. That\'s Harry. That\'s exactly Harry.' },
              { who: 'frank', text: 'You\'re a decent liar, for a lawyer. I\'ve been lied to by the best. I\'ll take it.' },
              { who: 'cap', text: '+20 SCRIP. Somewhere up the hill, a grey man is still holding his gloves like a patrolman.' }], () => { pl.scrip += 20; set('cs_part_kept'); })] }],
          () => { set('cs_part_done'); SC.audio.sfx('clue'); U.toast('CASE CLOSED: *THE PARTNER*', 2.6); });
          return;
        }
        say([{ who: 'frank', text: has('cs_part_done') ? (has('cs_part_told') ? 'Every grey hat that goes by, I look under the brim. Thirty years a cop. Can\'t help it.' : 'Swam like a fish, Harry. Went in after it. I\'ve been telling everyone.') : !has('w_out') ? 'Evening. Busy night for the dead, I hear.' : 'Mickey Shea, at the bridge. Make him show you the book.' }]);
      }
      function talkMickey() {
        if (has('cs_part_log')) { say([{ who: 'mickey', face: has('td_on_mickey') ? 'hurt' : 'neutral', text: has('td_on_mickey') ? 'The book\'s in the window. Read it. Tell your friend I was helpful.' : 'In the window. Don\'t smudge it. That book\'s older than you are, and better kept.' }]); return; }
        const open = () => set('cs_part_log');
        say([{ who: 'mickey', text: 'Crossings? Eleven years back? No book that night, friend. Roof leaked. The whole week went to pulp.' },
          { who: 'hero', text: 'Frank Dolan says you never miss a car.' },
          { who: 'mickey', face: 'angry', text: 'Frank Dolan says a lot of things. Frank Dolan says the river\'s got a bottom.', choices: [
            smart('"Mickey, a bridge keeper without a log is just a man standing on a bridge in the rain."', [
              { who: 'mickey', face: 'smirk', text: 'Ha. All right. All right. That\'s what my wife used to say.' },
              { who: 'mickey', text: 'The book\'s in the cabin window. That night\'s page didn\'t get wet. I just didn\'t want anybody reading the morning after.' }], open),
            straight('"A man is missing. His partner wants to know."', [
              { who: 'mickey', text: 'Lots of people are missing. It\'s a big river and a bigger hill. Good night.' },
              { who: 'cap', text: 'Mickey keeps his book closed for a straight question. He might open it for a laugh, or for Teddy.' }]),
            ...teddyChoice('mickey', open)] }]);
      }
    }
  });

  /* THURSDAY: THE LEASE. Agnes Hale has paid her rent to the House for twenty years, and this year page nine of her
     lease says it rises one name a year: hers, then her sister's, then her lodger's. Dez is a lawyer tonight. The
     trouble is never where they tell you: the clause that matters is who the rent is paid to. Mr. Pocket, the House's
     collector, has been stamping her book with his own initials and keeping the names for a little book of his own. */
  CASES.push({
    id: 'lease', areas: ['canal'], title: 'THE LEASE', who: 'Agnes Hale, tobacco and papers, Canal Street', night: ['thu'],
    steps: [['cs_lease_took', 'Agnes Hale\'s rent goes up one name a year: hers, her sister\'s, her lodger\'s. She wants a lawyer to read her lease. Page nine.'],
      ['cs_lease_read', 'Find the clause that matters on page nine.'],
      ['cs_lease_book', 'Payable to the collector, in person. Look at her rent book: who has been signing for it?'],
      ['cs_lease_pocket', 'The stamps say J.P., not THE HOUSE. Mr. Pocket collects on Canal Street. Put it to him.'],
      ['cs_lease_done', 'Tell Agnes.']],
    build(area) {
      if (area !== 'canal') return;
      const agnes = person('agnes', 27.0, 0, 10.5, PI), pocket = person('pocket', 32.4, 0, 9.8, -PI / 2, t => P.idle(t * 0.4), { habit: 'clerk' });
      const ask = (id, p, first, act) => {
        addI({ id, x: p.x, y: 0, z: p.z, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.1, when: first, act });
        addI({ id: id + '2', x: p.x, y: 0, z: p.z, r: 2.2, label: 'TALK', when: () => !first(), act });
      };
      ask('cs_agnes', agnes, () => !has('cs_lease_took') || (has('cs_lease_took') && !has('cs_lease_read')) || (has('cs_lease_pocket') && !has('cs_lease_done')), () => talkAgnes());
      ask('cs_pocket', pocket, () => has('cs_lease_book') && !has('cs_lease_pocket'), () => talkPocket());
      addI({ id: 'cs_rentbook', x: 25.2, y: 0, z: 10.9, r: 1.7, label: 'READ', marker: 'clue', mh: 1.0, when: () => has('cs_lease_read') && !has('cs_lease_book'), act: () => {
        set('cs_lease_book'); SC.audio.sfx('clue');
        say([{ who: 'cap', text: 'Her rent book, on the counter under the cigarette cards: twenty years of weeks, paid every one, each with a violet stamp. THE HOUSE.' },
          { who: 'cap', text: 'Until last spring. Since then the stamp is a different violet and a different shape, and it says *RECEIVED. J.P.*' },
          { who: 'hero', text: 'J.P. The House has a collector on this street with a name like a coat. Mr. Pocket.' }]);
      } });
      function readLease() {
        const wrong = t => ({ who: 'hero', text: t });
        say([{ who: 'cap', text: 'Page nine of the lease. Three clauses, close-set, in the hand Dez knows better than he\'d like.' },
          { who: 'hero', text: 'Which one is the trouble?', choices: [
            { label: '"The rent shall rise by one name per annum."', lines: [wrong('Monstrous. Also perfectly legal, up here. Next.')], fn: () => { again = true; } },
            { label: '"The lease shall bind the tenant\'s heirs and lodgers."', lines: [wrong('Nasty, but standard. Every lease in this city has that. Next.')], fn: () => { again = true; } },
            { label: '"Rent is payable to the House\'s collector, in person."', lines: [{ who: 'hero', face: 'smirk', text: 'There. Payable to the collector. Not to the House. If the collector has been keeping it, then the House has never been paid.' },
              { who: 'hero', text: 'And a landlord who hasn\'t been paid can\'t raise the rent. Where\'s your rent book, Agnes?' }], fn: () => { again = false; set('cs_lease_read'); } }] }],
          () => { if (again) { again = false; readLease(); } });
      }
      let again = false;
      function talkAgnes() {
        if (!has('cs_lease_took')) {
          say([{ who: 'agnes', text: 'You\'re the lawyer. Don\'t look surprised, the whole street knows. A court tonight, and you\'re in it.' },
            { who: 'agnes', face: 'hurt', text: 'Twenty years I\'ve paid my rent to the House. Every week. Now they want names. One a year. Mine first, then my sister\'s, then the boy who lodges with me.' },
            { who: 'agnes', text: 'Read it for me. Page nine. My eyes are good enough for cigarette cards and not for this.' }], () => { set('cs_lease_took'); U.toast('NEW CASE: *THE LEASE*', 2.6); readLease(); });
          return;
        }
        if (!has('cs_lease_read')) { readLease(); return; }
        if (has('cs_lease_pocket') && !has('cs_lease_done')) {
          say([{ who: 'hero', text: 'Your collector has been keeping your rent since last spring, Agnes. The House was never paid. A landlord who hasn\'t been paid can\'t raise the rent. Not even this one.' },
            { who: 'cap', text: 'He laid the torn page on her counter: AGNES HALE, in Mr. Pocket\'s own little book.' },
            { who: 'agnes', face: 'shock', text: 'He kept my name in his pocket. Like a toffee.', choices: [
              straight('"Keep the page. If anyone asks, show them, and give them my name."', [{ who: 'agnes', text: 'A lawyer\'s name. I never thought I\'d have one of those. Here: for your trouble.' }, { who: 'cap', text: '+30 SCRIP, and a packet of Turkish cigarettes Dez doesn\'t smoke.' }], () => { pl.scrip += 30; set('cs_lease_kept'); }),
              smart('"Burn it. Some books you shouldn\'t keep a page of."', [{ who: 'agnes', face: 'smirk', text: 'In the brazier, then. Oh, that\'s nice. That\'s the nicest thing I\'ve burnt in years.' }, { who: 'cap', text: '+20 SCRIP. The rent stays where it was. So does Agnes.' }], () => { pl.scrip += 20; set('cs_lease_burnt'); })] }],
          () => { set('cs_lease_done'); SC.audio.sfx('clue'); U.toast('CASE CLOSED: *THE LEASE*', 2.6); });
          return;
        }
        say([{ who: 'agnes', text: has('cs_lease_done') ? 'Twenty years of rent and I never had a lawyer. Go and win your other case, dear.' : has('cs_lease_book') ? 'Mr. Pocket comes by on Thursdays. He\'s down the street now, in that hat.' : 'The book\'s on the counter. Twenty years of weeks. Go on.' }]);
      }
      function talkPocket() {
        if (has('cs_lease_pocket')) { say([{ who: 'pocket', face: has('td_on_pocket') ? 'hurt' : 'neutral', text: has('td_on_pocket') ? 'I have nothing further. Your friend was very thorough.' : 'Good evening, Mr. Calloway. I am collecting nothing tonight. Nothing at all.' }]); return; }
        const fold = () => { set('cs_lease_pocket'); };
        say([{ who: 'pocket', text: 'Mr. Calloway. Rent is a matter between the House and its tenants. The House is very particular.' },
          { who: 'hero', text: 'Then the House will want to know why Agnes Hale\'s rent book has been stamped J.P. since last spring.' },
          { who: 'pocket', face: 'angry', text: 'Clerical. A new stamp.', choices: [
            smart('"I\'m in her court at midnight, Mr. Pocket. I could mention it. I could mention it in front of Mrs. Calder."', [
              { who: 'pocket', face: 'shock', text: '...That will not be necessary.' },
              { who: 'cap', text: 'He took a small black book from his coat, the size of a hymnal, and tore out one page. AGNES HALE. Under it, a list of other names in the same small hand.' },
              { who: 'pocket', text: 'A misunderstanding. I keep a few names of my own, for my retirement. Everyone at the House does. You would be surprised.' }], fold),
            straight('"You\'ve been stealing from her and from your employer."', [
              { who: 'pocket', text: 'Stealing is a very strong word for a Thursday. Good evening.' },
              { who: 'cap', text: 'A straight accusation slides off a man in grey. A threat in the right name might not. Or Teddy.' }]),
            ...teddyChoice('pocket', fold)] }]);
      }
    }
  });

  /* ---------- built with each area ---------- */
  SC.cases = function (area) {
    if (!ST() || !ST().flags) return;
    const n = night();
    CASES.forEach(c => { if (c.night.indexOf(n) >= 0 && c.build) c.build(area); });
    const at = TEDDY_AT[area];
    if (at && (area !== 'block' || n === 'fri' || n === 'tue')) {
      const t = person('teddy', at[0], at[1], at[2], at[3], tt => P.idle(tt), { habit: 'clerk' });
      addI({ id: 'teddy', x: t.x, y: 0, z: t.z, r: 2.3, label: 'TALK', marker: 'clue', mh: 2.2, when: () => !has('td_met'), act: teddyTalk });
      addI({ id: 'teddy2', x: t.x, y: 0, z: t.z, r: 2.3, label: 'TALK', when: () => has('td_met'), act: teddyTalk });
    }
  };
})();
