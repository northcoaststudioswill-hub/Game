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
      m.anim.apply(SC.habit(o.habit || kind, p.pose(p.t), p.t, d > 3.5, kind), 6, Math.max(dt, 0.0001)); m.face(p.face);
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
          { label: '"Not tonight."', lines: [{ who: 'teddy', text: 'Of course. The car is never far.' }] }] }];
    U.say(lines);
  }

  /* ---------- the cases ---------- */
  const CASES = SC.CASES = [];
  /* FRIDAY: THE HORN. Viv's brother Benny hasn't been seen since Thursday. He signed the chapel's book at the door for
     a bowl of soup and a loan, and when the men in white coats came to collect, the bait shack hid him on ice. */
  CASES.push({
    id: 'horn', title: 'THE HORN', who: 'Viv Castellano, Ferry Street', night: ['fri'],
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
    id: 'choir', title: 'THE CHOIR GIRL', who: 'Hettie Bloom, flowers, under the arches', night: ['sat', 'sun'],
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
    id: 'son', title: 'THE GOOD SON', who: 'Gloria Petrakis, the WASH & DRY, Canal Street', night: ['mon'],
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
    id: 'env', title: 'THE ENVELOPES', who: 'Lou, in his cab at the closed end of Ferry Street', night: ['tue'],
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
  U.casesPage = function (back) {
    let h = SC.bigCase ? SC.bigCase.page() : '';
    CASES.forEach(c => { if (!has('cs_' + c.id + '_took')) return; let now = false;
      const li = c.steps.map(st => { const done = !!F()[st[0]], cur = !done && !now; if (cur) now = true; return '<li class="' + (done ? 'done' : cur ? 'now' : '') + '">' + st[1] + '</li>'; }).join('');
      h += '<div class="job"><h4>' + c.title + (has('cs_' + c.id + '_done') ? ' &middot; CLOSED' : '') + '</h4><small>' + c.who + '</small><ul>' + li + '</ul></div>'; });
    if (tab()) h += '<div class="job"><h4>TEDDY ASHGROVE\'S TAB</h4><small>Owed, one way or another</small><ul><li class="now">' + tab() + (tab() === 1 ? ' favour.' : ' favours.') + ' He keeps count.</li></ul></div>';
    U.openMenu('<div class="card nb"><h2>DEZ CALLOWAY &middot; CASES</h2><div class="cols">' + (h || '<p>No cases yet. People with a problem have a ? over them.</p>') + '</div><div class="foot"><div class="mbtn y s" data-go="x">BACK</div></div></div>',
      { x: () => { U.closeMenu(); back(); } });
    U.freeze = true;
  };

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
