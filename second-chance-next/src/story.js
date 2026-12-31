'use strict';
/* SECOND CHANCE - story: Issue #1, "Dead on Arrival". Cutscenes, clues, crossings, encounters, objectives. */
(function () {
  const G = SC.gfx, W = SC.world, U = SC.ui, P = SC.pose, pl = SC.player, cam = SC.cam, FX = G.fx;
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const S = SC.story = { goal: null, enc: null, time: 0, cp: 'alley' };
  const SAVE = 'second-chance-save-v2', timers = [];
  let F = SC.flags;
  SC.after = (t, fn) => timers.push({ t, fn });
  function run(steps) { let i = 0; const next = () => { if (i >= steps.length) return; const s = steps[i++]; if (typeof s === 'number') SC.after(s, next); else s(next); }; next(); }

  const CROSS = {
    alley: { x: 0, y: 0, z: 34, yaw: Math.PI },
    landing: { x: 47.3, y: 0, z: 9.2, yaw: Math.PI / 2 },
    lane: { x: 42.6, y: 0, z: -8.5, yaw: -Math.PI / 2 },
    roof: { x: -21.5, y: 8.4, z: 1.6, yaw: -Math.PI / 2 }
  };
  /* The night runs: alley, through the Lethe, the street, the ferry landing, up the quay and Salt Lane into the wharf yard,
     up to Josie's room, over the roofs and down through the cold store's skylight to the man who shot him. */
  const PIER_W = [[['hollow', 63, 9], ['hollow', 63, 15], ['knifer', 62.3, 12], ['caller', 64.2, 12.6]], [['bruiser', 63, 12], ['hollow', 62, 8.4]]];
  const ENC = {
    alley: { arena: [-3.05, 19.3, 3.05, 45.5], floor: 0, waves: [[['hollow', -1.3, 22.2], ['hollow', 1.4, 20.6]]] },
    pier: { arena: [52.3, 7.3, 64.7, 16.7], floor: 0, waves: PIER_W },
    yard: { arena: [6.6, -21.4, 31.4, 5.1], floor: 0, waves: [[['bruiser', 17, -9], ['hollow', 12, -5], ['hollow', 21, -13], ['caller', 9.5, -9.5]]] },
    top: { late: true, arena: [-1.4, -45.4, 31.4, -22.6], floor: 11, waves: [[['hollow', 9, -30], ['hollow', 12, -40], ['knifer', 5, -35], ['hollow', 15, -26]], [['bruiser', 7, -34], ['knifer', 13, -41], ['knifer', 4, -27], ['caller', 5.5, -43.6]]] },
    roof: { late: true, arena: [-31.4, -45.4, -10.6, -22.6], floor: 9, waves: [[['knifer', -17, -30], ['knifer', -24, -39], ['caller', -28, -33]]] },
    boss: { late: true, arena: [-21.2, -18.9, 4.9, 4.9], floor: 0, waves: [[['boss', -15.5, -2]]] }
  };
  Object.keys(ENC).forEach(k => { ENC[k].id = k; });

  /* ---------- save ---------- */
  // for cases.js: the night's flags and its save
  S.flags = () => F; S.saveNow = () => save();
  /* who Dez has spoken with, for the notebook's WHO'S WHO page */
  S.met = who => { if (!F['spk_' + who]) { F['spk_' + who] = 1; save(); } };
  S.known = () => { const k = {}; if (F.path) k.clerk = 1; if (F.e_alley) k.otis = 1; if (F.seen_red || F.echo_josie) k.josie = 1; if (F.boss) k.voss = 1; if (F.ruth_met) k.ruth = 1; Object.keys(F).forEach(f => { if (f.slice(0, 2) === 'm_' || f.slice(0, 4) === 'spk_') k[f.slice(f[0] === 's' ? 4 : 2)] = 1; }); return k; };
  function save() { if (S.pro || (SC.prologue && SC.prologue.on)) return; try { localStorage.setItem(SAVE, JSON.stringify({ v: 1, cp: S.cp, flags: F, path: pl.path, rank: pl.rank, echoes: pl.echoes, time: S.time, stats: pl.stats, scrip: pl.scrip, up: SC.up })); } catch (e) { /* private mode: play on without saving */ } }
  S.save = save;
  S.addScrip = function (n) { pl.scrip += n; if (!F.tip_scrip) S.tip('scrip'); };
  const TIPS = {
    scrip: 'SCRIP. HOLLOWS DROP IT. *TALLY* TAKES IT AT THE CROSSINGS.',
    counter: 'NOW! HIT *ATTACK* WHILE TIME IS SLOW TO *COUNTER*.',
    climb: 'UP ON THE ROOFS. WALK OFF AN EDGE, OR FIND THE LADDER TO CLIMB DOWN.',
    drum: 'LAMP OIL. HIT THE DRUM AND GET CLEAR.',
    throw: 'HOLLOW ON THE GROUND. *INTERACT* TO PICK IT UP.',
    aim: 'TURN TO AIM. *ATTACK* TO THROW: INTO THE OTHERS, A WALL, OR A DRUM.'
  };
  /* Nell on the radio: each call plays once */
  const CALLS = {
    wake: [
      { who: 'nell', text: 'Dez, it\'s Nell. You were due at the Parish drop an hour ago. Tell me you\'re in a ditch.' },
      { who: 'hero', text: 'Close. Alley. I got shot.' },
      { who: 'nell', text: 'Ha. Okay. ...Wait. Are you serious?' },
      { who: 'hero', text: 'Three times. I\'m feeling much better.' },
      { who: 'nell', face: 'angry', text: 'I\'m writing that down so I can be furious about it later. *Stay on the radio.*' }],
    street: [
      { who: 'nell', text: 'That van in your alley. *Long Night Holdings.* I looked them up. No phone, no people, one post box, and a wharf nobody has used in years.' },
      { who: 'hero', text: 'Sounds friendly.' },
      { who: 'nell', face: 'smirk', text: 'Sounds like a cult with an accountant.' }],
    otis: [
      { who: 'hero', text: 'Nell. Otis says a woman asked for me by name tonight.' },
      { who: 'nell', text: 'Nobody asks for you by name, Dez. I have to *bribe* people to ask for you by name.' }],
    masks: [
      { who: 'nell', face: 'shock', text: 'Masks? In crates? Dez, I\'m calling the cops.' },
      { who: 'hero', text: 'And telling them what? A dead courier found the Halloween stock?' },
      { who: 'nell', text: '...Fine. But I\'m judging you, and I\'m doing it out loud.' }],
    photo: [
      { who: 'hero', face: 'hurt', text: 'Nell. There was a photo in the satchel. It\'s Josie. Dated *last Thursday*.' },
      { who: 'nell', face: 'hurt', text: '...Dez. Don\'t do this to yourself again. Six years you looked.' },
      { who: 'hero', face: 'angry', text: 'She was alive last Thursday.' },
      { who: 'nell', text: 'Then find out who has her. *Then come home.* That part isn\'t optional.' }],
    bridge: [
      { who: 'nell', text: 'Whatever is in that cold store, you don\'t have to be clever. Just be alive at the end.' },
      { who: 'hero', face: 'smirk', text: 'Bit late for that.' },
      { who: 'nell', text: 'Then be *you* at the end. Same thing, mostly.' }]
  };
  const FIRST = { move: 1, look: 1, clue: 1, mark: 1 };
  S.call = function (id, delay) {
    // Nell's first call comes while you find your feet, as it does in the telling; every other call waits for coaching and fights to finish
    if (S.enc || (co.step && !(id === 'wake' && FIRST[co.step]))) { SC.after((delay || 0) + 3, () => S.call(id, 0)); return; }
    if (id === 'bridge' && F.nell_mood === 'angry') CALLS.bridge = [{ who: 'nell', face: 'hurt', text: 'Whatever is in that cold store... just be alive at the end. You can hate me after.' }, { who: 'hero', text: 'Counting on both.' }];
    if (id === 'bridge' && F.nell_mood === 'ask') CALLS.bridge = [{ who: 'nell', text: 'Dez. The man with the ledger. If it\'s the one in that shed, finish it. If it\'s not...' }, { who: 'hero', text: 'Then I have a longer night than I thought.' }];
    if (F['call_' + id]) return; F['call_' + id] = 1; save(); SC.after(delay || 0, () => U.radio(CALLS[id])); };
  const BARKS = {
    finish: ['PAID IN FULL.', 'SIGN HERE. AND HERE.', 'CONSIDER THAT RETURNED TO SENDER.', 'NO TIP NECESSARY.'],
    second: ['NOPE. NOT TONIGHT.'], climb: ['DEAD AN HOUR AND I\'M DOING CARDIO.'], counter: ['TOO SLOW. STORY OF YOUR LIFE.'],
    drum: ['I HAVE A FEW REGRETS. THAT\'S NOT ONE.'], glass: ['KNOCK KNOCK.'], ruth: ['GOOD NIGHT, RUTH.'], josie: ['...JOSIE?']
  };
  S.bark = function (id, chance) { if (chance !== undefined && Math.random() > chance) return; const l = BARKS[id]; U.bark(l[(Math.random() * l.length) | 0]); };
  const CHAPTERS = { 1: 'ELEVEN FORTY-SEVEN', 2: 'NO SERVICE', 3: 'THE WINDOW', 4: 'EVERYBODY PAYS' };
  S.chapter = function (n, delay) { if (F['ch_' + n]) return; F['ch_' + n] = 1; save(); SC.after(delay || 0, () => U.chapter(n, CHAPTERS[n], 'FRIDAY')); };

  /* ---------- the case board ---------- */
  const shots = {};
  function snapCard(id, pos, look) {
    if (shots[id]) return shots[id];
    const c = G.camera, op = c.position.clone(), oq = c.quaternion.clone(), of = c.fov;
    c.position.copy(pos); c.fov = 42; c.updateProjectionMatrix(); c.lookAt(look);
    const was = S.ruth.group.visible; if (id === 'ruth') S.ruth.group.visible = true;
    shots[id] = G.snap(320, 200); S.ruth.group.visible = was;
    c.position.copy(op); c.quaternion.copy(oq); c.fov = of; c.updateProjectionMatrix();
    return shots[id];
  }
  function paper(lines, stamp) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d');
    g.fillStyle = '#efe6c8'; g.fillRect(0, 0, 320, 200); g.strokeStyle = 'rgba(60,90,140,0.35)'; g.lineWidth = 1;
    for (let y = 40; y < 200; y += 22) { g.beginPath(); g.moveTo(10, y); g.lineTo(310, y); g.stroke(); }
    g.fillStyle = '#23232e'; lines.forEach((l, i) => { g.font = l[1]; g.fillText(l[0], 18, 34 + i * 22); });
    if (stamp) { g.save(); g.translate(236, 150); g.rotate(-0.25); g.strokeStyle = '#c22a2a'; g.lineWidth = 4; g.strokeRect(-62, -20, 124, 40); g.fillStyle = '#c22a2a'; g.font = '900 20px Impact, sans-serif'; g.textAlign = 'center'; g.fillText(stamp, 0, 8); g.restore(); }
    return c.toDataURL('image/jpeg', 0.85);
  }
  function drawDocket() { return shots.docket || (shots.docket = paper([['KESTREL COURIERS', '900 18px Impact, sans-serif'], ['JOB 4471   PARISH ENV.', '700 15px monospace'], ['REQ. COURIER: CALLOWAY', '700 15px monospace'], ['AUTH: N. SZABO', '700 15px monospace'], ['PICKUP: THE LETHE 11:30', '700 15px monospace']], 'URGENT')); }
  function drawNote() { return shots.warning || (shots.warning = paper([['Josie said:', 'italic 700 17px "Comic Sans MS", cursive'], ['"Tell him not to trust', 'italic 700 19px "Comic Sans MS", cursive'], [' the man with the ledger."', 'italic 700 19px "Comic Sans MS", cursive'], ['  - N.', 'italic 700 17px "Comic Sans MS", cursive']])); }
  function drawManifest() { return shots.manifest || (shots.manifest = paper([['LONG NIGHT HOLDINGS', '900 17px Impact, sans-serif'], ['MANIFEST  GANTRY WHF > CANAL ST', '700 13px monospace'], ['60 CRATES   "PERISHABLE"', '700 15px monospace'], ['DELIVER: LONG NIGHT CHAPEL', '700 14px monospace'], ['BY SUNDAY', '700 15px monospace']], 'SUNDAY')); }
  function drawPhoto() {
    if (shots.photo) return shots.photo;
    const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d');
    g.fillStyle = '#e9e1c8'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#2a3150'; g.fillRect(14, 12, 292, 160);
    g.fillStyle = '#5a6a9a'; g.fillRect(70, 24, 180, 120); g.fillStyle = '#9fb0d8'; for (let i = 0; i < 40; i++) g.fillRect(74 + (i * 37 % 170), 96 + (i * 13 % 40), 4, 5);
    g.fillStyle = '#15151f'; g.fillRect(156, 24, 8, 120); g.fillRect(70, 80, 180, 7); g.lineWidth = 8; g.strokeStyle = '#15151f'; g.strokeRect(70, 24, 180, 120);
    g.fillStyle = '#8a1f24'; g.beginPath(); g.moveTo(112, 172); g.lineTo(122, 112); g.quadraticCurveTo(136, 100, 150, 112); g.lineTo(160, 172); g.fill();
    g.fillStyle = '#15151f'; g.beginPath(); g.arc(136, 98, 15, 0, 7); g.fill(); g.fillRect(122, 98, 28, 34);
    g.fillStyle = '#f6f2e6'; g.fillRect(138, 84, 4, 22);
    g.font = '700 15px "Comic Sans MS", cursive'; g.fillStyle = '#3a2a1a'; g.fillText('Thurs. the 14th', 196, 192); g.save(); g.rotate(-0.04); g.restore();
    return (shots.photo = c.toDataURL('image/jpeg', 0.85));
  }
  const CARDS = [
    { id: 'casings', title: 'THREE CASINGS', flag: 'clue_casings', p: [2.8, 1.7, 36.6], l: [1.3, 0.1, 38.9] },
    { id: 'bike', title: 'MY BIKE, A FERRY TOKEN', flag: 'clue_bike', p: [7.6, 1.7, 12.6], l: [9.3, 0.3, 15] },
    { id: 'otis', title: 'OTIS: SHE ASKED FOR ME', flag: 'clue_otis', p: [-0.3, 1.6, 29.2], l: [-2.8, 1.5, 26.95] },
    { id: 'masks', title: 'CRATES OF MASKS', flag: 'clue_masks', p: [13.8, 2.3, -14.4], l: [9.3, 1.1, -15] },
    { id: 'photo', title: 'JOSIE, LAST THURSDAY', flag: 'clue_photo', draw: drawPhoto },
    { id: 'ledger', title: "VOSS'S LEDGER", flag: 'clue_ledger', p: [-26.4, 5.7, -7.4], l: [-29, 4.85, -8.8] },
    { id: 'loft', title: 'SIXTY BY SUNDAY', flag: 'clue_loft', p: [-25.4, 10.8, -24.6], l: [-29.7, 10, -26.7] },
    { id: 'ruth', title: "RUTH'S STORY", flag: 'ruth_done', p: [-13.4, 12.2, 36.4], l: [-15.5, 12, 38.2] },
    { id: 'runner', title: 'THE RUNNER: "THE LADY IN RED"', flag: 'clue_runner', p: [7.2, 10.4, 28], l: [6.2, 9.2, 40] },
    { id: 'docket', title: 'JOB 4471, AUTH. N. SZABO', flag: 'clue_docket', draw: () => drawDocket() },
    { id: 'warning', title: 'NOT THE MAN WITH THE LEDGER', flag: 'clue_warning', draw: () => drawNote() },
    { id: 'red', title: 'A WOMAN IN RED, ON THE ROOF', flag: 'clue_red', p: [25, 2.2, -11], l: [28, 12.2, -22.2] },
    { id: 'tally', title: 'TALLY: "SHE READ HER TERMS"', flag: 'tally_josie', draw: () => U.pic('clerk', 'neutral') },
    { id: 'photowall', title: 'THE MERIDIAN, OPENING YEAR', flag: 'clue_photowall', p: [-15.6, 1.9, 25.6], l: [-17.8, 1.9, 25.6] },
    { id: 'manifest', title: 'MANIFEST: SIXTY CRATES', flag: 'clue_manifest', draw: () => drawManifest() },
    { id: 'hideout', title: 'JOSIE\'S WALL: "GOT OUT"', flag: 'clue_hideout', p: [27, 9.6, -36.6], l: [27, 9.2, -40] }
  ];
  S.CLUES = CARDS.filter(c => c.flag !== 'ruth_done').length;   // Ruth's story is a card on the board, not a clue on the counter
  const DEDS = [
    { id: 'shooter', a: 'casings', b: 'ledger', title: 'VOSS PULLED THE TRIGGER', text: 'He shot me, then wrote me down like a delivery. "Collected, 11:47."' },
    { id: 'factory', a: 'bike', b: 'masks', title: 'THE WHARF MAKES HOLLOWS', text: 'Not a cold store. A factory. People go in, masks come out.' },
    { id: 'quota', a: 'loft', b: 'ledger', title: 'MERCY NEEDS SIXTY', text: 'Sixty souls by Sunday, and every name gets ruled off in red.' },
    { id: 'envelope', a: 'otis', b: 'photo', title: 'IT WAS NEVER THE MONEY', text: 'Someone made sure I carried Josie\'s picture tonight. Someone else wanted it back badly enough to kill me.' },
    { id: 'stock', a: 'ruth', b: 'masks', bonus: true, title: 'RUTH WAS STOCK', text: 'Not a rent problem. Ruth was inventory, and so is half this street.' },
    { id: 'setup', a: 'docket', b: 'otis', bonus: true, title: 'NELL SENT ME TO MEET HER', text: 'The woman at the Lethe asked for me by name, and Nell made sure I\'d be the one who came.' },
    { id: 'redcoat', a: 'runner', b: 'photo', bonus: true, title: 'JOSIE ISN\'T A PRISONER', text: 'The runner took orders from a woman in a red coat. The woman in the photo is wearing one.' },
    { id: 'inside', a: 'hideout', b: 'runner', bonus: true, title: 'SHE\'S WORKING AGAINST MERCY', text: 'The runner says she gives orders at Gantry Wharf. Her wall says she\'s been getting Mercy\'s sixty out, one by one, from the inside.' },
    { id: 'window', a: 'photowall', b: 'photo', bonus: true, title: 'THE WINDOW IS IN THE MERIDIAN', text: 'The arched window behind Josie is on the Meridian\'s top floor. All week she was a few hundred yards from me.' },
    { id: 'chapel', a: 'manifest', b: 'loft', bonus: true, title: 'SIXTY CRATES, SIXTY SOULS', text: 'Mercy wants sixty by Sunday, and Sunday sixty crates go to her chapel on Canal Street.' },
    { id: 'terms', a: 'tally', b: 'photo', bonus: true, title: 'JOSIE MADE A DEAL', text: 'Eleven years ago my sister bought a second chance, and she\'s been paying it off ever since.' },
    { id: 'watching', a: 'red', b: 'runner', bonus: true, title: 'SHE\'S WATCHING ME WORK', text: 'The lady in red gives the orders at Gantry Wharf, and tonight she stood on a roof and watched me take it apart.' },
    { id: 'twobooks', a: 'warning', b: 'ledger', bonus: true, title: 'TWO MEN KEEP LEDGERS', text: 'Voss kept one. Tally keeps the other. Josie only warned me about one of them.' }
  ];
  const WRONG = ['BOTH TRUE. NEITHER HELPS.', 'NELL WOULD CALL THAT A STRETCH. NELL WOULD BE RIGHT.', 'THAT\'S NOT A LEAD. THAT\'S TWO THINGS NEXT TO EACH OTHER.', 'NO. AND I SAY THAT AS A MAN WHO WAS SHOT TODAY.'];
  let wrongN = 0;
  S.deduce = function (a, b) {
    const d = DEDS.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
    if (!d) return { ok: false, text: WRONG[wrongN++ % WRONG.length] };
    if (F['ded_' + d.id]) return { ok: false, text: 'ALREADY PINNED. I\'M DEAD, NOT FORGETFUL.' };
    F['ded_' + d.id] = 1; pl.scrip += 10; save();
    const n = DEDS.filter(x => !x.bonus && F['ded_' + x.id]).length;
    return { ok: true, text: '*' + d.title + '.* +10 SCRIP' + (n === 4 && !d.bonus ? '. THAT\'S THE WHOLE SHAPE OF IT.' : '') };
  };
  S.boardReady = () => (SC.prologue && SC.prologue.on ? SC.prologue.boardReady() : CARDS.filter(c => F[c.flag]).length >= 2);
  S.openBoard = function () {
    pl.vel.set(0, 0, 0);
    U.board({
      cards: CARDS.map(c => ({ id: c.id, title: c.title, have: !!F[c.flag], img: () => c.draw ? c.draw() : snapCard(c.id, v3(c.p[0], c.p[1], c.p[2]), v3(c.l[0], c.l[1], c.l[2])) })),
      deds: DEDS.map(d => ({ a: d.a, b: d.b, title: d.title, text: d.text, bonus: d.bonus, done: () => !!F['ded_' + d.id] })),
      tryPair: S.deduce, close() { objective(); }
    });
  };
  S.DISTRICTS = [
    { id: 'alley', name: 'HALLORAN ALLEY', r: [-3.5, 18, 3.5, 46], y: [-1, 3] },
    { id: 'lethe', name: 'THE LETHE', r: [-25, 19, -3.9, 32], y: [-1, 3.3] },
    { id: 'street', name: 'FERRY STREET', r: [-40, 6, 46, 18], y: [-1, 3] },
    { id: 'landing', name: 'FERRY LANDING', r: [46, 4, 65, 18], y: [-1, 3] },
    { id: 'quay', name: 'THE QUAY', r: [46, -11, 50, 4], y: [-1, 3] },
    { id: 'lane', name: 'SALT LANE', r: [32, -11, 46, -6], y: [-1, 3] },
    { id: 'yard', name: 'GANTRY WHARF', r: [6, -21.5, 32, 6], y: [-1, 6] },
    { id: 'wh', name: 'THE COLD STORE', r: [-32, -20, 6, 6], y: [-1, 7.9] },
    { id: 'cut', name: 'THE CUT', r: [-10, -46, -2, -19.4], y: [-1, 3] },
    { id: 'roofw', name: 'WASHING-LINE ROOF', r: [-46, 18, -3.5, 50], y: [10.5, 15] },
    { id: 'roofe', name: 'ANTENNA ROOF', r: [3.5, 18, 46, 50], y: [8.5, 12] },
    { id: 'whroof', name: 'COLD STORE ROOF', r: [-32, -20, 6, 6], y: [8, 10.6] },
    { id: 'roofc', name: 'PIGEON ROOF', r: [-32, -46, -10, -22], y: [8.5, 12] },
    { id: 'meridian', name: 'THE MERIDIAN', r: [-2, -46, 32, -22], y: [10.5, 15] },
    { id: 'hideout', name: 'JOSIE\'S ROOM', r: [22, -40, 31.6, -22.4], y: [7, 10.4] }
  ];
  S.districtAt = (x, y, z) => S.DISTRICTS.find(d => x >= d.r[0] && x <= d.r[2] && z >= d.r[1] && z <= d.r[3] && y >= d.y[0] && y <= d.y[1]);
  S.mapData = () => ({
    districts: S.DISTRICTS.map(d => ({ id: d.id, name: d.name, r: d.r, roof: d.y[0] > 5, seen: !!F['v_' + d.id],
      ious: S.IOUS.reduce((a, p, j) => { const dd = S.districtAt(p[0], p[1] + 0.1, p[2]); if (dd === d) { a[1]++; if (F['iou_' + j]) a[0]++; } return a; }, [0, 0]) })),
    found: S.IOUS.filter((p, j) => F['iou_' + j]), player: { x: pl.pos.x, z: pl.pos.z, yaw: pl.yaw }, goal: S.goal, here: (S.districtAt(pl.pos.x, pl.pos.y, pl.pos.z) || {}).name
  });
  S.dedCount = () => DEDS.filter(x => F['ded_' + x.id]).length;
  function boardTip() { if (F.tip_board) return; const can = DEDS.some(d => F[CARDS.find(c => c.id === d.a).flag] && F[CARDS.find(c => c.id === d.b).flag] && !F['ded_' + d.id]);
    if (can) { F.tip_board = 1; SC.after(1.2, () => U.toast('TWO CLUES THAT FIT. OPEN THE *CASE* BOARD (TOP RIGHT) AND PIN THEM TOGETHER.', 5)); } }
  S.tip = function (id) { if (F['tip_' + id]) return; F['tip_' + id] = 1;
    if (SC.tipsOn() && (id === 'throw' || id === 'counter')) { S.coachBrief(id === 'throw' ? 'grab' : 'counter', id === 'counter' ? 1.6 : 5); return; }
    if (id === 'scrip' && SC.tipsOn()) return; SC.after(id === 'counter' || id === 'throw' || id === 'aim' ? 0 : 0.6, () => U.toast(TIPS[id], 4)); };
  function read() { try { const d = JSON.parse(localStorage.getItem(SAVE)); return d && d.v === 1 ? d : null; } catch (e) { return null; } }
  S.hasSave = () => !!read();
  S.wipe = () => { try { localStorage.removeItem(SAVE); } catch (e) { /* nothing to wipe */ } };

  /* ---------- objectives ---------- */
  function objective() {
    if (SC.prologue && SC.prologue.on) { const o = SC.prologue.objective(); if (o.t !== S.lastObj) { S.lastObj = o.t; S.objT = 0; } U.objective(o.t); S.goal = o.g; return; }
    let t = '', g = null;
    if (S.pro) { t = S.pro.step === 'alley' ? 'RUN' : 'GET OFF THE STREET: INTO THE ALLEY'; g = S.pro.step === 'alley' ? { x: 0.3, y: 0, z: 36.5 } : { x: 0, y: 0, z: 23 }; }   // past the mouth, where the alley starts
    else if (S.enc && S.enc.id === 'wager' && S.wager) { const w = S.wager.w; t = 'Tally\'s wager: ' + U.titled(w.name) + (w.limit ? ' · ' + Math.max(0, Math.ceil(w.limit - S.wager.t)) + ' s' : '') + (w.nopow ? ' · no power' : ''); }
    else if (S.enc && S.enc.id === 'coll') t = 'BROTHER CASK AND HIS COLLECTORS';
    else if (S.enc) t = S.enc.id === 'boss' ? 'DEACON VOSS. MAKE HIM PAY.' : S.enc.id === 'pier' ? 'TAKE THE LANDING' : 'PUT THE HOLLOWS DOWN';
    else if (!F.path) { t = F.clue_casings ? 'STEP INTO THE MARK' : 'LOOK AROUND, THEN STEP INTO THE MARK'; g = CROSS.alley; }
    else if (!F.e_alley) t = 'PUT THE HOLLOWS DOWN';
    else if (!F.e_street) { if (!F.clue_otis) { t = 'THE VAN HAS THE ALLEY SHUT. OTIS IS AT THE SIDE DOOR.'; g = { x: -2, y: 0, z: 26.95 }; } else { t = 'OUT THROUGH THE LETHE TO FERRY STREET'; g = letheGoal(); } }
    else if (F.chase && S.runner) { t = 'CATCH THE LOOKOUT BEFORE HE REACHES THE ROOFS'; g = S.runner.pos; }
    else if (!F.e_pier) { if (!F.clue_bike) { t = 'MY BIKE. SEE WHAT THEY LEFT OF IT.'; g = { x: 9.2, y: 0, z: 13.7 }; } else { t = 'THE FERRY LANDING, AT THE RIVER END OF THE STREET'; g = { x: 58, y: 0, z: 12 }; } }
    else if (!F.clue_manifest) { t = 'THE STRONGBOX AT THE END OF THE PIER'; g = { x: 64.3, y: 0, z: 9.3 }; }
    else if (!F.e_yard) { t = 'UP THE QUAY, THROUGH SALT LANE, INTO THE WHARF'; g = quayGoal(); }
    else if (!F.seen_red) { t = 'THE COLD STORE IS SHUT TIGHT. FIND ANOTHER WAY IN.'; g = { x: 20, y: 0, z: -12 }; }
    else if (!F.v_hideout) { t = 'SHE WENT UP. THE LADDER ON THE MERIDIAN.'; g = { x: 28, y: 0, z: -21.4 }; }
    else if (!F.e_top) { t = F.clue_hideout ? 'THE HATCH LADDER, UP TO THE ROOF' : 'HER ROOM. LOOK AROUND, THEN THE HATCH LADDER.'; g = { x: 22.6, y: 7.6, z: -31 }; }
    else if (!F.e_roof) { t = 'DOWN THE SCAFFOLD TO THE PIGEON ROOF'; g = { x: -13, y: 9, z: -34.2 }; }
    else if (!F.sky_seen) { t = 'ACROSS THE PLANK TO THE COLD STORE ROOF'; g = { x: -26, y: 8.4, z: -15.6 }; }   // on the far side, where looking down happens
    else if (!F.sky) { t = 'THE SKYLIGHT OVER THE OFFICE. GO THROUGH IT.'; g = { x: -26, y: 8.4, z: 3.3 }; }
    else if (!F.ledger && !F.bossIntro) { t = 'THE DESK LAMP. THE BOOK UNDER IT.'; g = { x: -27.4, y: 4, z: -8.7 }; }
    else if (!F.boss) { t = 'VOSS IS ON THE FLOOR BELOW. TAKE THE STAIRS.'; g = { x: -13.6, y: 0, z: 3.7 }; }
    S.baseGoal = g; if (g && F.e_street && !S.enc && !F.chase) g = friRoute(g);
    if (t !== S.lastObj) { S.lastObj = t; S.objT = 0; }
    U.objective(t); S.goal = g;
  }
  S.objective = objective;
  /* After a fall or a CONTINUE, Dez can be a long way round from where he's going: the marker leads the way there instead
     of through a wall. Out of the alley by the Lethe; up to the roofs by the Meridian's ladder, Josie's room and the
     hatch, the scaffold, the plank; into the cold store by the skylight. */
  function friRoute(g) {
    const P = pl.pos, inCS = (x, z) => x > -31.4 && x < 5.4 && z > -19.4 && z < 5.4;
    const alley = (x, z) => Math.abs(x) < 3.8 && z > 23;
    if ((alley(P.x, P.z) && P.y < 2.5 || W.inLethe(P.x, P.y, P.z)) && !alley(g.x, g.z) && !W.inLethe(g.x, g.y, g.z))
      return alley(P.x, P.z) && P.x > -2.6 && Math.abs(P.z - 26.95) > 0.9 ? { x: -2.2, y: 0, z: 26.95 } : letheGoal();   // along the alley to Otis's side door, then through
    const yard = (x, z) => x < 30 && z < -5.6, gIn = inCS(g.x, g.z) && g.y < 8, meIn = inCS(P.x, P.z) && P.y < 8.1, climb = g.y > 3 || gIn && !meIn;
    if (P.y < 3 && !meIn && !yard(P.x, P.z) && (climb || yard(g.x, g.z) && !gIn)) return quayGoal();   // the street to the wharf is by the quay and Salt Lane
    if (!climb) return g;   // nothing to climb
    if (meIn) return g;   // inside already: the stairs are in plain sight
    const csRoof = inCS(P.x, P.z) && P.y >= 8.1, merRoof = P.y > 10.4 && P.x > -0.6 && P.x < 32 && P.z > -46 && P.z < -22,
      room = P.y > 6.8 && P.y <= 10.4 && P.x > 22 && P.x < 31.6 && P.z > -40 && P.z < -22.2, pigeon = P.y > 8.5 && !merRoof && P.x < -0.6 && P.z < -19.8 && !csRoof;
    if (csRoof) return gIn ? { x: -26, y: 8.4, z: -0.5 } : g;                  // the skylight over the office
    if (pigeon) return (g.z > -20 || gIn) && !(Math.abs(P.x + 26) < 1.4 && P.z > -24) ? { x: -26, y: 9, z: -23 } : g;   // the plank across to the cold store roof; at its end, on across
    if (merRoof) return g.x < -1.6 || gIn ? { x: -1.2, y: 11, z: -34.2 } : g;  // the scaffold bridge, west
    if (room) return { x: 22.6, y: 7.6, z: -31 };                               // the hatch ladder, up to the roof
    if (P.y < 3) return { x: 28, y: 0, z: -21.4 };                              // the ladder on the Meridian
    return g;
  }
  // out through the Lethe: the marker leads in at the side door, across the bar and out the front, not through the wall
  function letheGoal() { return W.inLethe(pl.pos.x, pl.pos.y, pl.pos.z) || pl.pos.z < 18.6 || pl.pos.x < -3.6 ? { x: -6, y: 0, z: 17 } : { x: -5.4, y: 0, z: 26 }; }   // just inside the side door, so following it takes you through
  function quayGoal() { if (pl.pos.z > 6.4 && pl.pos.x > 51) return { x: 49.4, y: 0, z: 9.6 };   // out on the pier: back along it first
    if (pl.pos.z > 5.2 && pl.pos.y < 2) return { x: 47.6, y: 0, z: 4.6 };   // from the street or the landing: the gap in the fence, by the bait shack
    return pl.pos.x > 46.4 && pl.pos.z > -5.6 ? { x: 48, y: 0, z: -8.5 } : { x: 29.5, y: 0, z: -8.5 }; }
  function setFlag(k) { F[k] = 1; save(); objective(); }

  /* ---------- encounters ---------- */
  function startEnc(id) {
    const e = ENC[id]; if (id === 'pier') e.waves = F.clue_runner ? PIER_W.slice(0, 1) : PIER_W;   // nobody warned them, or somebody did
    S.enc = e; e.wave = -1; e.wait = 0.2; objective();
    if (!F.tip_rail && SC.arenaEdge(e)) SC.after(3.5, () => { if (S.enc && !F.tip_rail) { F.tip_rail = 1; U.toast("THE RAILING\'S LOW AND THE WATER\'S DEEP. *A HEAVY BLOW OR A THROW INTO IT, AND OVER THEY GO.*", 4.6); } });
  }
  function spawnWave(e) {
    e.wave++; const made = e.waves[e.wave].map(s => SC.spawnEnemy(s[0], s[1], e.floor, s[2], e));
    if (e.id === 'coll' && e.wave === 1) { const b = made.find(m => m && m.kind === 'bruiser'); if (b) { b.hp = b.maxHp = Math.round(b.maxHp * 1.8); U.boss(b, 'BROTHER CASK'); SC.after(1.2, () => { if (!b.gone) U.barks([{ text: 'THE DEACON SENDS HIS REGARDS. AND ME.', who: b, dur: 2.6 }]); }); } }
    if (e.wave > 0) { U.toast('MORE OF THEM.', 1.6); SC.audio.sfx('alert'); }
  }
  function updateEnc(dt) {
    const e = S.enc; if (!e) return;
    if (e.wait > 0) { e.wait -= dt; if (e.wait <= 0) spawnWave(e); return; }
    if (SC.enemies.some(x => x.enc === e)) return;
    if (e.wave < e.waves.length - 1) { e.wait = 0.9; return; }
    S.enc = null; if (e.id !== 'boss') { SC.slowmo(0.3, 0.5); encDone(e.id); }
  }
  function encDone(id) {
    if (id === 'wager') { wagerOver(true); return; }
    if (id === 'coll') { U.boss(null); pl.scrip += 50; setFlag('coll_done'); U.toast('BROTHER CASK, COLLECTED. *+50 SCRIP.* AND HIS MEN LEFT THE FIRE ESCAPE DOWN: *A WAY UP TO THE WEST ROOFS.*', 4.5); return; }
    setFlag('e_' + id);
    if (id === 'alley') U.toast('HOLLOWS. EMPTY SUITS WITH SOMEBODY ELSE INSIDE. *THEIR VAN HAS THE ALLEY SHUT.*', 4);
    if (id === 'yard') U.toast('NO HANDLE ON THAT SHUTTER, NO LOCK. IT OPENS FROM *INSIDE*.', 3.5);
    if (id === 'top') U.toast('THE ROOF IS MINE. THE SCAFFOLD GOES DOWN TO THE NEXT ONE.', 3.2);
    if (id === 'roof') U.toast('ONE PLANK LEFT. *THE COLD STORE.*', 3);
    if (id === 'pier') U.toast('THE LANDING IS CLEAR. THEY WERE GUARDING A *STRONGBOX*.', 3.5);
  }

  /* ---------- coaching a new player: one step at a time, each step gives up and moves on by itself ---------- */
  const CO = {
    move: { n: 'FIRST STEPS 1 / 4', touch: 'LEFT THUMB: *MOVE*', keys: '*{move}*: MOVE', btn: 'stick' },
    look: { n: 'FIRST STEPS 2 / 4', touch: 'DRAG THE RIGHT SIDE OF THE SCREEN: *TURN THE CAMERA*', keys: '*DRAG THE MOUSE* OR USE THE *ARROW KEYS*: TURN THE CAMERA', pad: '*RIGHT STICK*: TURN THE CAMERA', drag: true },
    clue: { n: 'FIRST STEPS 3 / 4', touch: 'A *?* MARKS SOMETHING TO LOOK AT. WALK UP TO IT AND TAP *LOOK*', keys: 'A *?* MARKS SOMETHING TO LOOK AT. WALK UP TO IT AND PRESS *{interact}*', btn: 'bI' },
    mark: { n: 'FIRST STEPS 4 / 4', touch: 'STEP INTO THE GLOWING *MARK* ON THE GROUND AND TAP *THE MARK*', keys: 'STEP INTO THE GLOWING *MARK* ON THE GROUND AND PRESS *{interact}*', btn: 'bI' },
    combo: { n: 'THE FIGHT 1 / 3', touch: 'TAP *ATTACK* THREE TIMES IN A ROW: A *COMBO*', keys: '*J* OR *CLICK* THREE TIMES IN A ROW: A *COMBO*', pad: '*{attack}* THREE TIMES IN A ROW: A *COMBO*', btn: 'bA' },
    dodge: { n: 'THE FIGHT 2 / 3', touch: 'ONE IS WINDING UP. TAP *DODGE* TO ROLL CLEAR!', keys: 'ONE IS WINDING UP. *{dodge}* TO ROLL CLEAR!', btn: 'bD' },
    power: { n: 'THE FIGHT 3 / 3', touch: 'NOW YOUR POWER: TAP THE *COLOURED BUTTON*. IT USES A THIRD OF THE BAR.', keys: 'NOW YOUR POWER: PRESS *{power}*. IT USES A THIRD OF THE BAR.', btn: 'bP' },
    finish: { n: 'FINISHER', touch: 'IT\'S STAGGERED. GET CLOSE AND TAP *FINISH*', keys: 'IT\'S STAGGERED. GET CLOSE AND PRESS *{interact}* TO FINISH IT', btn: 'bI' },
    grab: { n: 'GRAB AND THROW', touch: 'ONE IS DOWN. TAP *GRAB*, TURN TO AIM, THEN *ATTACK* TO THROW', keys: 'ONE IS DOWN. PRESS *{interact}* TO GRAB, TURN TO AIM, *{attack}* TO THROW', btn: 'bI' },
    counter: { n: 'COUNTER', touch: 'TIME IS SLOW. TAP *ATTACK* NOW!', keys: 'TIME IS SLOW. *{attack}* NOW!', btn: 'bA' }
  };
  const co = S.co = { step: null, t: 0 };
  function coach(step) { co.step = step; co.t = 0; co.yaw = cam.yaw; co.turn = 0; co.from = pl.pos.clone(); co.base = Object.assign({}, pl.stats); U.coach(step ? CO[step] : null); }
  S.coachBrief = function (step, secs) { if (!SC.tipsOn() || co.step) return; U.coach(CO[step]); co.brief = secs || 4.5; };
  function coachUpdate(rdt) {
    if (co.brief > 0 && !co.step) { co.brief -= rdt; if (co.brief <= 0) U.coach(null); }
    if (!co.step) return;
    if (!SC.tipsOn()) { SC.combat.passive = false; coach(null); return; }
    if (!pl.control || U.blocking() || cam.mode !== 'follow') return;
    co.t += rdt; const st = pl.stats;
    switch (co.step) {
      case 'move': if (pl.pos.distanceTo(co.from) > 3 || co.t > 20) coach(S.pro ? null : 'look'); break;
      case 'look': co.turn += Math.abs(SC.angDiff(co.yaw, cam.yaw)); co.yaw = cam.yaw; if (co.turn > 1.0 || co.t > 20) { F.co_look = 1; coach(S.pro ? null : F.clue_casings ? 'mark' : 'clue'); } break;
      case 'clue': if (F.clue_casings || co.t > 45) coach('mark'); break;
      case 'mark': if (F.path) { F.co_intro = 1; coach(null); } break;
      case 'combo':
        if ((st.combos || 0) > (co.base.combos || 0) || co.t > 14) coach('dodge');
        if (!S.enc) { SC.combat.passive = false; coach(null); } break;
      case 'dodge': {
        if (!S.enc) { SC.combat.passive = false; coach(null); break; }
        if (!co.foe || co.foe.gone || co.foe.state === 'dead') {
          const E = SC.enemies.filter(e => e.hittable() && e.kind === 'hollow'); if (!E.length) { coach('power'); break; }
          E.sort((a, b) => a.pos.distanceTo(pl.pos) - b.pos.distanceTo(pl.pos)); co.foe = E[0]; co.hp = pl.hp; co.tries = (co.tries || 0);
          const e = co.foe; e.release(); e.token = true; SC.combat.tokens++; e.state = 'windup'; e.st = 0; e.windMul = 2.6; e.vel.set(0, 0, 0); SC.slowmo(0.55, 1.1); SC.audio.sfx('alert');
        } else if (co.foe.state === 'recover' || co.foe.state === 'chase') {
          const ok = pl.hp >= co.hp; co.tries++; co.foe = null;
          if (ok) { U.toast('*NICE.* A LATE DODGE SLOWS TIME. ATTACK THEN TO COUNTER.', 3.2); coach('power'); }
          else if (co.tries >= 2) coach('power'); else U.toast('IT CAUGHT YOU. AGAIN: WATCH FOR THE FLASHING WIND-UP.', 2.6);
        } break; }
      case 'power':
        if (pl.meter < pl.cost()) pl.meter = pl.cost();
        if ((st.powers || 0) > (co.base.powers || 0) || co.t > 12 || !S.enc) { SC.combat.passive = false; F.co_fight = 1; save(); coach(null);
          SC.after(1.2, () => U.toast('THAT\'S THE BASICS. FINISHERS, THROWS AND THE REST ARE IN *HOW TO PLAY* (PAUSE).', 4)); } break;
    }
  }
  /* the first time a piece of the page matters, point at it */
  function callouts() {
    if (!SC.tipsOn() || !pl.control || U.blocking() || U.menuOpen || cam.mode !== 'follow') return;
    const once = (k, id, text) => { if (F['cl_' + k]) return false; F['cl_' + k] = 1; U.callout(id, text); return true; };
    if (co.step || S.enc) return;
    if (F.path && once('power', 'mBar', 'YOUR *POWER BAR*. FIGHTING FILLS IT.')) return;
    if (F.co_intro && F.path && !S.enc && once('obj', 'obj', 'WHAT TO DO NEXT. THE *DIAMOND* ON SCREEN POINTS THE WAY.')) return;
    if (pl.hp < pl.maxHp() * 0.65 && once('chance', 'tagCh', 'YOUR *SECOND CHANCE*: GO DOWN ONCE AND YOU GET BACK UP. A CROSSING GIVES IT BACK.')) return;
    if (pl.scrip > 0 && once('scrip', 'tagSc', '*SCRIP*. SPEND IT WITH MR. TALLY AT THE CROSSINGS.')) return;
    if (S.boardReady() && once('case', 'caseBtn', 'THE *CASE BOARD*. PIN TWO CLUES THAT FIT.')) return;
    if (F.e_alley && !S.enc && once('pause', 'pause', '*PAUSE*: THE MAP, HOW TO PLAY, AND SETTINGS.')) return;
  }
  /* stuck on the same thing for a while: a nudge, once per objective */
  const HINTS = {
    'LOOK AROUND, THEN STEP INTO THE MARK': [{ who: 'nell', text: 'Dez? Your radio\'s open and you haven\'t moved in three minutes. Whatever\'s glowing on the ground back there, you\'re next to it. Go and stand in it.' }],
    'STEP INTO THE MARK': [{ who: 'nell', text: 'That ring on the ground, back up the alley. I don\'t know what it is either, Dez. Stand in it anyway.' }],
    'THE VAN HAS THE ALLEY SHUT. OTIS IS AT THE SIDE DOOR.': [{ who: 'nell', text: 'The van\'s got the end of the alley. Otis is at the Lethe\'s side door, on the west wall. Go to Otis.' }],
    'OUT THROUGH THE LETHE TO FERRY STREET': [{ who: 'nell', text: 'In the side door, across the bar, out the front. You\'ve left that place the same way your whole life.' }],
    'CATCH THE LOOKOUT BEFORE HE REACHES THE ROOFS': [{ who: 'nell', text: 'He\'s making for the ladder on the corner by the hydrant. Cut him off, or use whatever it is you can do now.' }],
    'THE FERRY LANDING, AT THE RIVER END OF THE STREET': [{ who: 'nell', text: 'Ferry Street ends at the ferry, Dez. East. Past the shops. It\'s in the name.' }],
    'THE STRONGBOX AT THE END OF THE PIER': [{ who: 'nell', text: 'Out along the pier, to the float at the end. They were standing round that box like it mattered.' }],
    'UP THE QUAY, THROUGH SALT LANE, INTO THE WHARF': [{ who: 'nell', text: 'There\'s a gap in the landing fence by the bait shack. The quay runs north to Salt Lane, and Salt Lane comes out in the wharf yard.' }],
    'THE COLD STORE IS SHUT TIGHT. FIND ANOTHER WAY IN.': [{ who: 'nell', text: 'Stand in the middle of the yard and look up, Dez. Somebody up there is looking down.' }],
    'SHE WENT UP. THE LADDER ON THE MERIDIAN.': [{ who: 'nell', text: 'North end of the yard. There\'s a ladder up the back of the Meridian to a window on the top floor.' }],
    'HER ROOM. LOOK AROUND, THEN THE HATCH LADDER.': [{ who: 'nell', text: 'Look round the room first. Then the ladder on the west wall goes up through a hatch to the roof.' }],
    'THE HATCH LADDER, UP TO THE ROOF': [{ who: 'nell', text: 'The ladder on the west wall of her room. Up through the hatch.' }],
    'DOWN THE SCAFFOLD TO THE PIGEON ROOF': [{ who: 'nell', text: 'West side of the Meridian roof, Dez. A scaffold ramp runs down to the next building.' }],
    'ACROSS THE PLANK TO THE COLD STORE ROOF': [{ who: 'nell', text: 'There\'s a plank over the gap on the south edge of the pigeon roof. Don\'t look down. Or do. I\'m not your mother.' }],
    'THE SKYLIGHT OVER THE OFFICE. GO THROUGH IT.': [{ who: 'nell', text: 'South-west corner of that roof. One pane with a desk lamp burning under it.' }],
    'VOSS IS ON THE FLOOR BELOW. TAKE THE STAIRS.': [{ who: 'nell', text: 'The stairs run down off the south end of the gallery. He isn\'t going anywhere, Dez. Be careful.' }]
  };
  function hints(rdt) {
    if (!SC.tipsOn() || !pl.control || S.enc || U.blocking() || U.menuOpen || SC.state !== 'play') return;   // never over a menu: the board can be open a long while
    U.nudge(S, F, HINTS, rdt);
  }

  /* ---------- the chase: a lookout breaks for the roofs to warn the landing ---------- */
  const ROUTE = [{ x: 22, z: 15.4 }, { x: 9.6, z: 17.0 }, { x: 6.6, z: 17.5 }, { ladder: 'streetE' }, { x: 6.2, z: 26 }, { x: 6.2, z: 44 }, { x: -5.4, z: 44 },
    { x: -20, z: 44.2 }, { x: -33.5, z: 43.6 }, { x: -36.4, z: 42.7 }, { exit: true }];
  function startChase() {
    // he is down by the landing when Dez comes out of the Lethe, and the ladder is between them: get there first
    F.e_street = 1; F.chase = 1; save();
    const r = S.runner = SC.spawnEnemy('runner', 37, 0, 12.6, null); r.route = ROUTE.slice(); r.wi = 0;
    SC.audio.sfx('alert'); U.toast('A LOOKOUT, DOWN BY THE LANDING. HE\'S RUNNING FOR THE ROOF LADDER. *CUT HIM OFF!*', 3.5); objective();
  }
  S.runnerStart = startChase;
  function caught(r) {
    pl.control = false; pl.vel.set(0, 0, 0); F.chase = 0;
    SC.after(1.1, () => {
      const f = Math.atan2(r.pos.x - pl.pos.x, r.pos.z - pl.pos.z); pl.yaw = f;
      U.say([
        { who: 'cap', text: 'He went down hard. Under the mask was a face that hadn\'t finished being a person yet.' },
        { who: 'runner', text: 'I only watch the street. I show a lamp when somebody comes. She said you\'d come. She said you *always* come.' },
        { who: 'hero', face: 'angry', text: 'Who said?' },
        { who: 'runner', text: 'The lady in the red coat. She gives the orders on the wharf. Not the Deacon. *Her.*' },
        { who: 'hero', face: 'shock', text: '...' },
        { who: 'cap', text: 'Then the mask went slack, and there was nobody left in it to ask. Nobody had shown a lamp, either.' }], () => {
        FX.ink(r.pos, 6, 1.3); SC.audio.sfx('dissolve'); r.remove(); S.runner = null;
        F.clue_runner = 1; pl.echoes++; pl.scrip += 25; pl.control = true; save(); objective();
        U.toast('*+25 SCRIP*. NOBODY WARNED THE LANDING.', 4); S.call('street', 4.5); boardTip();
      });
    });
  }
  function escaped() {
    S.runner = null; F.chase = 0; save(); objective();
    U.toast('HE\'S ON THE ROOF, SHOWING A LAMP. *THE LANDING KNOWS I\'M COMING.*', 3.4);
    SC.after(1.5, () => U.radio([
      { who: 'hero', face: 'angry', text: 'Nell. I lost him. He was signalling the ferry landing.' },
      { who: 'nell', text: 'Nobody uses that landing, Dez. It\'s been shut since the ferry stopped.' },
      { who: 'hero', text: 'Somebody is using it tonight. And now they\'re awake.' }]));
    S.call('street', 9);
  }

  /* ---------- asking Mr. Tally what he is ---------- */
  const TALLY_Q = [
    { id: 'who', label: '"Who do you work for?"', lines: [
      { who: 'clerk', text: 'An old firm. Older than this city. We lend *time*, Mr. Calloway, and we are very patient about collecting it.' },
      { who: 'hero', text: 'And Mother Mercy?' },
      { who: 'clerk', text: 'A competitor. She does not lend. She *takes*.' }] },
    { id: 'josie', label: '"Did you know about Josie?"', lines: [
      { who: 'clerk', text: 'I know every account on the books.' },
      { who: 'hero', face: 'angry', text: 'That\'s not an answer.' },
      { who: 'clerk', text: 'Your sister\'s account was opened eleven years ago, on a wet night not unlike this one. It has *never been closed*.' },
      { who: 'hero', face: 'shock', text: 'She made a deal. Like me.' },
      { who: 'clerk', text: 'Every second chance comes with terms. Miss Calloway read hers rather more carefully than you did.' }],
      fn: () => { if (!F.tally_josie) { F.tally_josie = 1; pl.echoes++; SC.after(0.2, boardTip); } } },
    { id: 'why', label: '"Why me? Why reopen my account?"', lines: [
      { who: 'clerk', text: 'Because she asked.' },
      { who: 'hero', face: 'shock', text: '...Josie asked you to bring me back?' },
      { who: 'clerk', text: 'She asked us to keep you *useful*. I leave you to decide which of those you prefer.' }] },
    { id: 'trust', label: '"Josie said not to trust the man with the ledger."', when: () => F.clue_warning, lines: [
      { who: 'clerk', text: 'Very wise. I would not trust me either.' },
      { who: 'clerk', text: 'But I am the only one on this roof tonight who has told you the truth. Ask yourself why that is.' }] }
  ];
  function tallyMenu() {
    const left = TALLY_Q.filter(q => !F['tq_' + q.id] && (!q.when || q.when()));
    const choices = left.map(q => ({ label: q.label, fn: () => { F['tq_' + q.id] = 1; if (q.fn) q.fn(); save(); }, lines: () => q.lines.concat([tallyMenu()]) }));
    choices.push({ label: '"That\'s all."', lines: [{ who: 'clerk', text: 'Then the ledger stays open, Mr. Calloway.' }] });
    return { who: 'clerk', text: left.length ? 'You have questions. Ask them. I bill by the hour, but tonight the hour is yours.' : 'I believe you have asked me everything I am prepared to answer.', choices };
  }
  S.askTally = function (back) { F.tally_talk = 1; save(); U.say([tallyMenu()], back); };

  /* ---------- the docket, and what Nell did ---------- */
  function confront() {
    pl.control = false; pl.vel.set(0, 0, 0);   // nell_talk is saved at the end: a game shut halfway has her say it again
    SC.audio.sfx('static');
    U.say([
      { who: 'nell', text: 'Dez? You went quiet on me.' },
      { who: 'hero', face: 'angry', text: 'Job 4471. "Requested courier: Calloway. Authorised: N. Szabo." *You* put me on that run, Nell.' },
      { who: 'nell', face: 'hurt', text: '...She called the dispatch line last month. Said her name was Josie. She knew things only Josie could know.' },
      { who: 'nell', face: 'hurt', text: 'She said she couldn\'t come home. Not yet. She only wanted to *see* you. Once. From across a room.' },
      { who: 'hero', face: 'hurt', text: 'And you didn\'t tell me.' },
      { who: 'nell', face: 'hurt', text: 'You spent six years tearing this city apart for her. I watched it nearly kill you. I wanted to be *sure*.', choices: [
        { label: '"You should have told me."', fn: () => { F.nell_mood = 'angry'; pl.meter = SC.T.meter; }, lines: [
          { who: 'nell', face: 'hurt', text: 'I know. I\'ll be sorry about it for the rest of my life. Be angry at me later. *Alive.*' }] },
        { label: '"You were protecting me. You always do."', fn: () => { F.nell_mood = 'kind'; pl.hp = pl.maxHp(); }, lines: [
          { who: 'nell', face: 'smirk', text: 'Somebody has to. You\'re *terrible* at it.' }] },
        { label: '"What else did she say? Exactly."', fn: () => { F.nell_mood = 'ask'; if (!F.clue_warning) { F.clue_warning = 1; pl.echoes++; } }, lines: [
          { who: 'nell', text: 'That you\'d be in danger the moment she reached out. And one more thing. I wrote it down.' },
          { who: 'nell', text: '"Tell him not to trust the man with the ledger."' },
          { who: 'hero', face: 'shock', text: '...Which one?' }] }] }], () => {
      F.nell_talk = 1; pl.control = true; save(); boardTip();
      if (F.nell_mood === 'angry') U.toast('ANGER IS FUEL. *POWER BAR FULL.*', 3);
      if (F.nell_mood === 'kind') U.toast('SOMETHING EASES. *HEALTH FULL.*', 3);
      if (F.nell_mood === 'ask') U.toast('NEW CLUE: *"NOT THE MAN WITH THE LEDGER"*.', 3.5);
    });
  }

  /* ---------- the cold store, from above ---------- */
  function spawnVoss() {
    if (S.bossE && !S.bossE.gone && SC.enemies.indexOf(S.bossE) >= 0) return S.bossE;
    const e = SC.spawnEnemy('boss', -15.5, 0, -2, ENC.boss); e.state = 'wait'; e.yaw = 0.4; return (S.bossE = e);
  }
  function lookDown() {
    setFlag('sky_seen'); spawnVoss(); pl.control = false; pl.vel.set(0, 0, 0); U.showHud(false); SC.emit('letterbox', true);
    cam.move(v3(-17.7, 9.9, -8.8), v3(-15.5, 1.0, -2.2), v3(-17.5, 9.3, -8.2), v3(-15.5, 1.0, -2.2), 5, 25);
    run([1.2, n => U.say([
      { who: 'cap', text: 'Through the glass: the floor of the cold store, one lamp, and a man in a white coat counting envelopes into a book.' },
      { who: 'hero', face: 'angry', text: 'Voss.' },
      { who: 'cap', text: 'The roof door was bolted on the inside. The glass over the office wasn\'t bolted at all. I took that as an invitation.' }], n),
      n => { SC.emit('letterbox', false); cam.endCine(0.7); U.showHud(true); pl.control = true; n(); }]);
  }
  function dropIn() {
    setFlag('sky'); pl.control = false; pl.vel.set(0, 0, 0); U.showHud(false); SC.emit('letterbox', true); spawnVoss();
    W.breakSkylight(); cam.shake(0.6); pl.place(-26, 8.1, -0.5, Math.PI); pl.setState('idle'); pl.onGround = false;
    cam.move(v3(-23.0, 5.4, -6.4), v3(-26, 7.2, -0.5), v3(-23.4, 5.2, -5.8), v3(-26, 5.0, -0.5), 1.7, 52);
    run([1.8, n => { SC.emit('letterbox', false); cam.endCine(0.5); U.showHud(true); pl.control = true; S.chapter(4, 0.6); S.bark('glass'); n(); }]);
  }

  /* ---------- clues ---------- */
  function clue(id, lines, after, echo) {
    return function () {
      pl.setState('interact'); pl.control = false; SC.audio.sfx('clue');
      const finish = () => {
        pl.setState('idle'); pl.control = true;
        if (!F['clue_' + id]) { pl.echoes++; setFlag('clue_' + id);
          if (pl.echoes >= 3 && pl.rank < 2) { pl.rank = 2; save(); SC.after(0.4, () => { U.toast('THREE CLUES. THE MARK BITES DEEPER: *' + (pl.path ? SC.PATHS[pl.path].power : 'YOUR POWER') + ' II*', 4); SC.audio.sfx('path'); }); } }
        if (after) after();
        boardTip();
      };
      U.say(lines, echo ? () => echo.play(() => U.say(echo.post, () => { U.showHud(true); SC.emit('letterbox', false); cam.endCine(0.7); finish(); })) : finish);
    };
  }

  /* ---------- echoes: the two places that remember ---------- */
  const echoAlley = {
    post: [
      { who: 'cap', text: 'Being dead has one perk. The alley remembers, and now so do I.' },
      { who: 'hero', face: 'angry', text: 'White coat. Wide hat. He put three in me and *counted them out loud*.' },
      { who: 'hero', text: 'Then he took the satchel and walked off like he does this every night.' }],
    play(done) {
      U.showHud(false); pl.place(2.3, 0, 36.4, Math.atan2(-2, 2.8)); pl.setState('scripted'); pl.script = () => P.kneel(); pl.scriptRate = 8; pl.faceOverride = 'shock';
      const vy = Math.atan2(1.2, -3.5), dir = v3(1.2, 0, -3.5).normalize();
      const shot = () => { const h = SC.echo.hand('voss').addScaledVector(dir, 0.3); FX.burst(h, 0xffe14a, 1.3); FX.word('BLAM!', h, '#ffffff', 1.5);
        SC.echo.over('voss', P.recoil, 0.13); SC.emit('flash', '#ffffff'); cam.shake(0.35); SC.audio.sfx('gunshot'); };
      SC.echo.play({
        cap: '11:46 PM. THE ALLEY REMEMBERS.', dur: 6.6,
        actors: { dez: { kind: 'hero', ghost: 0xbfe9ff, satchel: true }, voss: { kind: 'boss', opts: { weapon: 'gun' }, ghost: 0xff6a6a } },
        keys: {
          dez: [[0, 0.2, 0, 28.5, 0, lt => P.run(lt * 11, 0.95)], [1.9, 0.3, 0, 37.4, 0, lt => P.idle(lt), 'shock'], [2.2, 0.3, 0, 37.4, 0, P.hurt(1), 'hurt'],
            [2.6, 0.3, 0, 37.4, 0, P.hurt(-1)], [3.0, 0.3, 0, 37.4, 0, P.down(), 'dead'], [3.5, 0.3, 0, 37.0, 0, P.down()]],
          voss: [[0, -2.2, 0, 42.8, Math.PI, lt => P.idle(lt)], [1.2, -2.2, 0, 42.8, null, lt => P.run(lt * 8, 0.4)], [1.95, -0.9, 0, 40.9, vy, lt => P.aim(lt)],
            [3.9, -0.9, 0, 40.9, null, lt => P.run(lt * 8, 0.4)], [4.7, 0.1, 0, 38.6, Math.PI, P.kneel()], [5.9, 0.1, 0, 38.6, Math.PI, lt => P.idle(lt)]]
        },
        events: [[2.2, shot], [2.6, shot], [3.0, shot]],
        cam: [v3(3.0, 2.4, 31.4), v3(-0.2, 1.1, 39.2), v3(2.7, 2.0, 32.5), v3(-0.3, 1.0, 39.4), 44]
      }, () => { pl.faceOverride = null; done(); });
    }
  };
  const echoOffice = {
    post: [{ who: 'hero', face: 'angry', text: 'So that\'s who holds the pen. *Mother Mercy.*' }],
    play(done) {
      U.showHud(false); pl.place(-26.3, 4, -9.2, Math.atan2(-2.7, -1)); pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 8;
      SC.echo.play({
        cap: 'EARLIER TONIGHT. THE INK IS STILL WET.', dur: 40,
        actors: { voss: { kind: 'boss', ghost: 0xff6a6a }, mercy: { kind: 'mercy', ghost: 0xc9a0ff } },
        keys: {
          voss: [[0, -29.0, 4, -10.35, 0, lt => P.write(lt)]],
          mercy: [[0, -29.6, 4, -16.8, null, lt => P.run(lt * 5, 0.25)], [2.4, -28.4, 4, -10.95, -0.83, lt => P.mercy(lt)], [3.4, -28.4, 4, -10.95, -0.83, P.mercyTouch]]
        },
        events: [[3.0, () => U.say([
          { who: 'mercy', text: 'Sixty by Sunday, Deacon. The Long Night is patient. *I\'m not.*' },
          { who: 'voss', text: 'The courier saw the masks at Gantry Wharf.' },
          { who: 'mercy', text: 'Then close his account. *Personally.*' }], () => SC.echo.finish())]],
        cam: [v3(-24.0, 5.35, -6.2), v3(-28.6, 5.0, -10.6), v3(-24.5, 5.25, -6.9), v3(-28.6, 5.05, -10.6), 42]
      }, done);
    }
  };

  /* ---------- crossings ---------- */
  function crossing(id) {
    return function () {
      const first = !F.path; S.cp = id; pl.hp = pl.maxHp(); pl.chance = 1; pl.control = false; SC.audio.sfx('clue');
      if (first) { U.choosePath(pick => { pl.setPath(pick); F.path = pick; save(); bargain(); }, null, 'HOW WILL YOU COLLECT?'); return; }
      save();
      // Tally keeps his books open at every crossing
      // he stands beyond Dez as the camera sees it, so the two of them are always in frame together
      const c = CROSS[id], a = Math.atan2(pl.pos.x - G.camera.position.x, pl.pos.z - G.camera.position.z); pl.yaw = a;
      const tx = pl.pos.x + Math.sin(a) * 2.4 + Math.cos(a) * 1.0, tz = pl.pos.z + Math.cos(a) * 2.4 - Math.sin(a) * 1.0;
      showClerk(tx, c.y, tz, Math.atan2(pl.pos.x - tx, pl.pos.z - tz)); FX.ink(clerk.group.position, 4, 1);
      const open = () => U.crossing({
        buy(uid) {
          const u = SC.UPGRADES.find(x => x.id === uid), lv = SC.up[uid], cost = u.cost[lv];
          if (lv >= u.max || pl.scrip < cost) { SC.audio.sfx('deny'); return; }
          pl.scrip -= cost; SC.up[uid]++; if (uid === 'hp') pl.hp = pl.maxHp(); save(); SC.audio.sfx('path');
        },
        path() { U.choosePath(pick => { const changed = pl.path !== pick; pl.setPath(pick); F.path = pick; save(); if (changed) { FX.ring(pl.pos, SC.PATHS[pick].color, 0.5, 3, 0.5); SC.audio.sfx('path'); } open(); }, pl.path, 'KEEP YOUR PATH OR CHANGE IT', open); },
        leave() { hideClerk(); pl.control = true; U.toast('SAVED. HEALED. SECOND CHANCE RESTORED.', 2.6); objective(); },
        ask: F.ledger || F.clue_photo ? () => S.askTally(open) : null,
        wager: wagersHere(id) ? () => openFWagers(open) : null
      });
      open();
    };
  }
  function bargain() {
    const p = SC.PATHS[pl.path];
    pl.setState('scripted'); pl.script = () => P.present; pl.scriptRate = 6; pl.faceOverride = 'angry'; U.showHud(false); SC.emit('letterbox', true);
    cam.orbit(v3(pl.pos.x, 1.25, pl.pos.z), 2.9, 0.25, 0.9, pl.yaw + 0.5, 44);
    SC.audio.sfx('path');
    run([0.7, n => { const h = pl.hand(v3()); FX.burst(h, p.color, 2.2); FX.ring(pl.pos, p.color, 0.4, 3.6, 0.7); FX.light(pl.pos, p.color, 120, 1); cam.shake(0.5); SC.emit('flash', p.css); h.y += 1.1; FX.word(p.name + '!', h, p.cssHot, 2); n(); },
      1.5, n => { SC.emit('letterbox', false); pl.faceOverride = null; pl.setState('idle'); pl.control = true; cam.endCine(0.7); U.showHud(true); pl.meter = SC.T.meter;
        if (!SC.tipsOn() || F.co_fight) U.toast('THE MARK IS YOURS. *' + p.power + '* SITS ON THE POWER BUTTON.', 4); startEnc('alley');
        if (SC.tipsOn() && !F.co_fight) { SC.combat.passive = true; SC.after(1.2, () => coach('combo')); } n(); }]);
  }

  /* ---------- cutscenes ---------- */
  let clerk;
  function showClerk(x, y, z, yaw) { clerk.group.visible = true; clerk.group.position.set(x, y, z); clerk.group.rotation.y = yaw; clerk.anim.apply(P.clerk(0), 999, 0.016); }
  function hideClerk() { if (clerk.group.visible) { FX.ink(clerk.group.position, 7, 1.4); SC.audio.sfx('shade'); } clerk.group.visible = false; }
  function shot(px, py, pz, lx, ly, lz, fov, w, h) { const c = G.camera; c.position.set(px, py, pz); c.fov = fov; c.updateProjectionMatrix(); c.lookAt(lx, ly, lz); return G.snap(w || 768, h || 432); }

  /* ---------- the opening ----------
     Who he is and what the job is, on one page. Then the last two minutes of his life, played: off the bike on Ferry
     Street, shapes closing from both ends, into the only alley, which is a dead end. Then three shots from a man he
     never sees, and the page everybody has been waiting for. It teaches moving and looking on the way. */
  const PRO = { body: [0.3, 37.2], voss0: [-2.2, 42.8], voss1: [-0.9, 40.9], bike: [7.9, 13.6] };
  function proClear() {
    const o = S.pro; if (!o) return; S.pro = null;
    if (o.voss) G.scene.remove(o.voss.group); (o.hollows || []).forEach(h => G.scene.remove(h.m.group)); pl.model.setSatchel(false);
  }
  /* the cold open: the city, the street, the man on it, and the alley he is about to die in. Dez, talking over it */
  SC.cineDef('fri.open', () => { const ot = S.otis, op = ot.group.position.clone(), oy = ot.group.rotation.y; return { title: 'Friday: the cold open', music: 'street', shots: [
    { card: 'FRIDAY  \u00b7  11:31 PM', at: [63.5, 6.5, 12.2], look: [0, 2.2, 12.4], to: [60.5, 5.6, 12.1], fov: 44, lines: [
      ['vo', 'This city runs on three things. Rain, debt, and people like me, carrying envelopes between the two.']] },
    { card: 'FERRY STREET', at: [-1.5, 1.7, 8.8], look: [-9.2, 3.6, 17.9], to: [-4.6, 1.9, 9.6], fov: 40, lines: [
      ['vo', 'Ferry Street. The ferry stopped in thirty-eight. Nobody told the street.']] },
    { card: 'THE LETHE  \u00b7  11:40', at: [-8.5, 1.55, 27.6], look: [-11.5, 1.2, 30.2], to: [-8.9, 1.5, 27.9], fov: 40,
      setup: () => { ot.group.visible = true; ot.group.position.set(-11.6, 0, 30.85); ot.group.rotation.y = Math.PI; ot.anim.apply(P.present, 999, 0.016); ot.face('neutral');
        pl.place(-11.2, 0, 28.95, 0.12); pl.setState('scripted'); pl.scriptRate = 8; pl.script = t => SC.mixPose(P.idle(t), P.present, 0.7); pl.model.setSatchel(true); },
      tick: () => { ot.group.visible = true; ot.group.position.set(-11.6, 0, 30.85); ot.group.rotation.y = Math.PI; ot.anim.apply(P.present, 8, 0.016); }, lines: [
      ['vo', 'Tonight it was a satchel, left behind the bar at the Lethe for a courier. Paid in advance.'],
      ['vo', 'Nobody pays in advance. Otis didn\'t charge me for the drink, either. Two miracles in one night. I should have known.']] },
    { at: [-17, 1.5, 9.9], look: [-20, 1.3, 13], to: [-5.5, 1.6, 10.2], lookTo: [-7.5, 1.3, 13.2], fov: 42,
      setup: () => { ot.group.position.copy(op); ot.group.rotation.y = oy; ot.group.visible = false; pl.place(-21, 0.15, 13, Math.PI / 2); pl.setState('scripted'); pl.scriptRate = 14; pl.script = t => P.run(t * 9.5, 0.95); },
      tick: (t, dt, dur) => { pl.pos.x = -20.6 + 13.4 * SC.smooth(SC.clamp(t / dur, 0, 1)); }, lines: [
      ['vo', 'Dez Calloway. Kestrel Couriers. Eleven years, no complaints, two speeding tickets. Both on a bicycle.'],
      ['vo', 'I carry things. I don\'t open them. That\'s the whole job.']] },
    { at: [-2.62, 1.81, 15.45], look: [-1.94, 1.61, 16.9], fov: 34,
      setup: () => { pl.place(-2, 0.15, 16.9, Math.PI); pl.setState('scripted'); pl.scriptRate = 8; pl.script = t => P.radio(t); pl.model.face('smirk'); }, lines: [
      ['nell', 'Parish drop by midnight, Dez. Don\'t stop for anything.'], ['hero', 'When have I ever stopped?']] },
    { card: 'HALLORAN ALLEY', at: [2.6, 1.5, 15.2], look: [0, 1.7, 32], to: [1.1, 1.45, 18.4], fov: 38,
      setup: () => { pl.place(-7.5, 0.15, 16.9, Math.PI / 2); pl.model.face('neutral'); }, lines: [
      ['vo', 'In a few minutes, somebody is going to shoot me in that alley.'],
      ['vo', 'I\'d like to tell you I saw it coming. I\'d like to tell you a lot of things.']] },
    { card: '11:45 PM', at: [5.6, 0.55, 11.5], look: [8.7, 0.45, 14.6], to: [5.3, 0.8, 11.2], fov: 44,
      setup: () => { pl.place(PRO.bike[0], 0, PRO.bike[1], -1.9); pl.setState('scripted'); pl.scriptRate = 999; pl.script = () => P.down(); pl.model.face('hurt');
        SC.audio.sfx('slam'); SC.audio.sfx('glass'); cam.shake(0.7); SC.emit('flash', '#ffffff'); }, lines: [
      ['vo', 'I stopped anyway. Not my idea. Something took the front wheel clean out from under me.']] }],
    end: () => { ot.group.position.copy(op); ot.group.rotation.y = oy; ot.group.visible = false; } }; });
  S.intro = () => intro();
  S.noPrologue = !!window.SC_NOPROLOGUE || /noprologue/.test(location.hash);   // tests of Friday's own opening skip the afternoon
  function intro() {
    proClear(); SC.state = 'play'; U.showHud(false); pl.control = false; pl.setState('scripted'); pl.scriptRate = 999; pl.faceOverride = null; clerk.group.visible = false;
    S.pro = { step: 'page', t: 0, hollows: [] }; pl.model.setSatchel(true); pl.model.expr = null;
    proStreet();
  }
  /* on the ground by the bike; then on his feet, and the street is not empty */
  function proStreet() {
    const o = S.pro; o.step = 'up'; pl.place(PRO.bike[0], 0, PRO.bike[1], -1.9); pl.st = 0; pl.scriptRate = 7; pl.faceOverride = 'hurt';
    const up = [[0, P.down()], [0.8, P.sit()], [1.6, P.kneel()], [2.4, P.idle(0)]]; pl.script = t => SC.clip(up, t);
    [[-15, 11.4, 1], [-17, 14.2, 1], [-19.5, 12.6, 1], [30, 10.8, -1], [32.5, 13.6, -1], [34, 11.9, -1]].forEach((q, i) => {
      const hm = SC.makeHumanoid(i % 3 === 2 ? 'knifer' : 'hollow'); hm.group.position.set(q[0], 0, q[1]); hm.group.rotation.y = q[2] > 0 ? Math.PI / 2 : -Math.PI / 2; G.scene.add(hm.group);
      o.hollows.push({ m: hm, dir: q[2], ph: i * 1.7, z0: q[1] }); });
    SC.emit('letterbox', true); cam.move(v3(5.4, 0.8, 11.4), v3(8.4, 0.5, 14.3), v3(4.9, 1.7, 10.9), v3(8.0, 1.25, 13.8), 2.7, 44);
    SC.after(0.3, () => U.chapter(0, 'THE PARISH DROP'));   // while he gets up, before there is anything to do
    run([2.6, n => { pl.faceOverride = null; U.say([
        { who: 'nell', text: 'Dez? You just dropped off my board. Talk to me.' },
        { who: 'hero', face: 'hurt', text: 'Somebody put me off my bike. *On purpose.*' },
        { who: 'cap', text: 'Shapes, at both ends of the street. Not walking the way people walk.', fn: () => cam.move(v3(6.2, 1.7, 12.6), v3(-14, 1.3, 12.6), v3(5.2, 1.8, 12.4), v3(-14, 1.3, 12.8), 4, 30) },
        { who: 'nell', text: 'Then get off the street. *Now*, Dez.' }
      ], n); },
      n => { if (!S.pro) return; SC.emit('letterbox', false); pl.setState('idle'); pl.control = true; pl.yaw = -Math.PI / 2; cam.snapBehind(-Math.PI / 2); cam.endCine(0.8); U.showHud(true); o.step = 'run'; objective();
        if (SC.tipsOn()) coach('move'); n(); }]);
  }
  /* every frame of the opening: the shapes come on, he is kept to the street and the alley, and the alley ends */
  function proUpdate(dt) {
    const o = S.pro; if (!o) return; o.t += dt;
    const inAlley = pl.pos.z > 18.4;
    o.hollows.forEach(h => { const g = h.m.group, lim = inAlley ? (h.dir > 0 ? -2.2 : 2.4) : (h.dir > 0 ? -7.5 : 21.5), tz = inAlley ? 17.2 + (h.z0 - 12) * 0.25 : h.z0;
      const want = h.dir > 0 ? g.position.x < lim : g.position.x > lim, sp = (o.step === 'run' || o.step === 'alley') && want ? (inAlley ? 2.6 : 1.15) : 0;
      g.position.x += h.dir * sp * dt; g.position.z += (tz - g.position.z) * Math.min(1, dt * 0.8); h.ph += sp * dt * 2.2;
      h.m.anim.lookAt(pl.pos.x, pl.pos.y + 1.5, pl.pos.z, 1); h.m.anim.apply(sp > 0 ? P.shamble(h.ph, 0.9, o.t + h.ph) : P.lurk(o.t + h.ph), 10, Math.max(dt, 0.0001)); });
    if (o.step === 'run' || o.step === 'alley') {
      // the street, and the alley off it; nowhere else tonight
      if (pl.pos.z < 17.7) { pl.pos.x = SC.clamp(pl.pos.x, -6.2, 20.2); pl.pos.z = Math.max(pl.pos.z, 8.5); if (Math.abs(pl.pos.x) > 3) pl.pos.z = Math.min(pl.pos.z, 17.5); }
      else { pl.pos.x = SC.clamp(pl.pos.x, -3.05, 3.05); if (o.step === 'alley') pl.pos.z = Math.max(pl.pos.z, 19.4); }
      if (o.step === 'run' && pl.pos.z > 20.5) { o.step = 'alley'; objective(); pl.yaw = SC.dampAng(pl.yaw, 0, 1, dt);
        U.radio([{ who: 'nell', text: 'Where are you?' }, { who: 'hero', text: 'Halloran Alley. Back of the Lethe.' }, { who: 'nell', face: 'shock', text: 'Dez, no. Halloran\'s a *dead end*.' }]); }
      if (o.step === 'run') { o.nag = (o.nag || 0) + dt; if (o.nag > 14) { o.nag = 0; U.radio([{ who: 'nell', text: 'The alley, Dez. Beside the Lethe. *Move.*' }]); } }
      if (o.step === 'alley' && pl.pos.z > 35.2 && pl.onGround && pl.control) proShot();
    } else if (o.step === 'shot') proShotUpdate(dt);
  }
  /* the dead end. A man steps out of the dark at the far wall; all he ever is, to Dez, is a shape and a count of three */
  function proShot() {
    const o = S.pro; o.step = 'shot'; o.t = 0; o.n = 0; pl.control = false; pl.vel.set(0, 0, 0); cam.lock = null; U.showHud(false); SC.emit('letterbox', true);
    if (co.step === 'move' || co.step === 'look') coach(null);
    pl.setState('scripted'); pl.scriptRate = 12; pl.faceOverride = 'shock'; o.z0 = Math.min(pl.pos.z, 36.6); o.x0 = pl.pos.x; pl.yaw = 0;
    const vm = o.voss = SC.makeHumanoid('boss', { weapon: 'gun' }); vm.mats.forEach(mt => { mt.color.set(0x06060c); }); vm.group.position.set(PRO.voss0[0], 0, PRO.voss0[1]); vm.group.rotation.y = Math.PI; G.scene.add(vm.group);
    o.who = { pos: vm.group.position, h: 1.95, gone: false };
    cam.move(v3(1.7, 0.9, 33.0), v3(0, 2.4, 44), v3(1.3, 1.25, 34.4), v3(0, 2.2, 44), 1.4, 40);
  }
  function proShotUpdate(dt) {
    const o = S.pro, t = o.t, vm = o.voss, vg = vm.group, dir = v3(PRO.body[0] - PRO.voss1[0], 0, 37.4 - PRO.voss1[1]).normalize(), vy = Math.atan2(dir.x, dir.z);
    const at = (n, time, fn) => { if (o.n === n && t >= time) { o.n++; fn(); } };
    // Dez: runs the last of it, pulls up, takes three, goes down
    if (t < 1.0) { const k = SC.smooth(t / 1.0); pl.pos.set(SC.lerp(o.x0, PRO.body[0], k), 0, SC.lerp(o.z0, 37.4, k)); pl.script = () => P.run(t * 11, 0.9 * (1 - k * 0.6)); pl.faceOverride = 'shock'; }
    else if (t < 3.5) pl.script = () => SC.mixPose(P.idle(t), P.guard(t), 0.35);
    else if (t < 3.95) pl.script = () => P.hurtDir(-1, 0.4);
    else if (t < 4.4) pl.script = () => P.hurtDir(-1, -0.5);
    else if (t < 4.9) pl.script = () => P.hurtDir(-0.8, 0.2);
    else { pl.script = () => P.down(); pl.scriptRate = 9; pl.faceOverride = 'dead'; pl.pos.z = SC.lerp(pl.pos.z, PRO.body[1], Math.min(1, dt * 3)); }
    if (t >= 1 && t < 4.9) pl.yaw = SC.dampAng(pl.yaw, Math.atan2(vg.position.x - pl.pos.x, vg.position.z - pl.pos.z), 6, dt);
    // the shape: out from the corner, an arm comes up, three flashes; then over to the body for the satchel, and gone
    let vp;
    if (t < 1.5) vp = P.idle(t);
    else if (t < 2.7) { const k = SC.smooth((t - 1.5) / 1.2); vg.position.set(SC.lerp(PRO.voss0[0], PRO.voss1[0], k), 0, SC.lerp(PRO.voss0[1], PRO.voss1[1], k)); vg.rotation.y = SC.dampAng(vg.rotation.y, vy, 5, dt); vp = P.run(t * 7, 0.4); }
    else if (t < 5.4) { vg.rotation.y = SC.dampAng(vg.rotation.y, vy, 8, dt); vp = o.kick > 0 ? P.recoil : P.aim(t); o.kick = (o.kick || 0) - dt; }
    else if (t < 7.0) { const k = SC.smooth((t - 5.4) / 1.6); vg.position.set(SC.lerp(PRO.voss1[0], 0.15, k), 0, SC.lerp(PRO.voss1[1], 38.5, k)); vg.rotation.y = SC.dampAng(vg.rotation.y, Math.PI, 5, dt); vp = P.run(t * 7, 0.4); }
    else if (t < 8.3) vp = P.kneel();
    else { const k = Math.min(1, (t - 8.3) / 2.2); vg.position.set(SC.lerp(0.15, -1.2, k), 0, SC.lerp(38.5, 32, k)); vp = P.run(t * 7, 0.45); }
    vm.anim.apply(vp, 12, Math.max(dt, 0.0001));
    const bang = word => { const h = vm.bones.haR.getWorldPosition(v3()).addScaledVector(dir, 0.35); FX.burst(h, 0xffe14a, 1.2); FX.word('BLAM!', v3((h.x + pl.pos.x) / 2 + 0.5, 2.5, (h.z + pl.pos.z) / 2), '#ffffff', 1.3); FX.light(h, 0xffe9a0, 220, 0.14); U.radioStop();
      o.kick = 0.13; SC.emit('flash', '#ffffff'); cam.shake(0.5); SC.audio.sfx('gunshot'); SC.input.rumble(1, 1, 220); U.bark(word, 0.42, o.who);
      const c = v3(pl.pos.x, 1.25, pl.pos.z); FX.burst(c, 0xb3202a, 1.0); };
    at(0, 1.05, () => U.bark('OF COURSE IT IS.', 1.5));
    at(1, 1.55, () => { cam.move(v3(1.5, 1.72, 35.7), v3(-1.3, 1.45, 41.6), v3(1.35, 1.7, 36.1), v3(-0.9, 1.45, 40.9), 1.3, 36); SC.audio.sfx('alert'); });
    at(2, 2.85, () => { const b = v3(PRO.voss1[0] - dir.x * 1.5 + dir.z * 0.5, 1.82, PRO.voss1[1] - dir.z * 1.5 - dir.x * 0.5); cam.move(b, v3(pl.pos.x, 1.3, pl.pos.z), b.clone().addScaledVector(dir, 0.35), v3(pl.pos.x, 1.25, pl.pos.z), 2.4, 33); });
    at(3, 3.5, () => bang('ONE.')); at(4, 3.95, () => bang('TWO.')); at(5, 4.4, () => bang('THREE.'));
    at(6, 5.0, () => { cam.move(v3(2.7, 4.8, 33.9), v3(0.2, 0.3, 38.0), v3(2.3, 5.6, 34.6), v3(0.2, 0.2, 37.8), 5.5, 40); G.splashAt(pl.pos.x, 0, pl.pos.z, 1.6, 0.6); });
    at(7, 7.7, () => { pl.model.setSatchel(false); SC.audio.sfx('pickup'); });
    at(8, 10.3, () => { SC.emit('letterbox', false); deathPage(); });
  }
  function deathPage() {
    const o = S.pro; if (o && o.voss) o.voss.group.visible = false; if (o) o.step = 'dead';
    pl.setState('scripted'); pl.script = () => P.down(); pl.scriptRate = 999; pl.faceOverride = 'dead';
    pl.place(PRO.body[0], 0, PRO.body[1], Math.PI * 0.86); pl.model.setSatchel(false); pl.model.anim.apply(P.down(), 999, 0.016); pl.model.face('dead'); pl.model.group.updateMatrixWorld(true);
    clerk.group.visible = false;
    // down in the wet, close and low, the dead-end sign over him. Then 11:48, and the man with the ledger: that is the next scene
    const a = shot(2.15, 0.5, 33.5, -0.25, 1.25, 41.2, 47, 1024, 560);
    pl.model.face('dead'); pl.model.expr = null; (o && o.hollows || []).forEach(h => { h.m.group.visible = false; });
    showClerk(1.0, 0, 35.0, 0.3);
    U.page({ cols: '1fr', rows: '1fr', panels: [
      { img: a, area: '1 / 1 / 2 / 2', cap: '11:47 PM. HALLORAN ALLEY.', cap2: 'THREE SHOTS. I NEVER SAW THE FACE. I DIED HOLDING SOMEBODY ELSE\'S MONEY.' }
    ] }, () => { proClear(); wake(); });
  }
  /* for anyone who has seen it: straight to 11:47 */
  S.skipOpening = function () { if (!S.pro || S.pro.step === 'dead') return; timers.length = 0; U.coach(null); co.step = null; SC.emit('letterbox', false); cam.endCine(0.01); deathPage(); };
  SC.cineDef('fri.tally', () => ({ title: 'Friday: 11:48, Mr. Tally', music: 'still', shots: [
    { card: '11:48 PM', name: ['MR. TALLY', 'KEEPS THE BOOKS'], at: [0.7, 0.32, 36.7], look: [1.0, 0.3, 35.2], to: [0.75, 0.42, 36.8], lookTo: [1.0, 1.55, 35.0], fov: 44, lines: [
      ['vo', 'The first thing I saw, dead, was a very good pair of shoes.'],
      ['vo', 'They belonged to a little man in a bowler hat with a ledger under his arm, who looked down at me the way a bank looks at a rounding error.']] },
    { at: [0.1, 2.5, 39.6], look: [0.6, 0.6, 35.6], to: [0.2, 2.7, 39.9], fov: 40, lines: [
      ['vo', 'In my line of work you meet a lot of men like that. Mostly they want a signature.'],
      ['vo', 'This one wanted something else. I could tell, because he was smiling, and men like that never smile at a signature.']] }] }));
  function wake() { SC.cine('fri.tally', wakeUp, { keep: true }); }
  function wakeUp() {
    W.setVan(true); SC.emit('letterbox', true); pl.st = 0; pl.scriptRate = 7; pl.faceOverride = 'hurt';
    const up = [[0, P.down()], [0.9, P.sit()], [1.9, P.kneel()], [2.9, P.idle(0)]];
    pl.script = t => SC.clip(up, t);
    cam.move(v3(-2.3, 0.7, 39.1), v3(0.3, 0.5, 36.8), v3(-2.6, 1.5, 33.2), v3(0.7, 1.3, 35.9), 3.4, 44);
    run([3.3, n => { pl.faceOverride = 'neutral'; pl.yaw = Math.PI * 0.95; U.say([
        { who: 'clerk', text: 'Up you get, Mr. Calloway. The dead do not usually argue with the ledger. *You did.*' },
        { who: 'hero', face: 'shock', text: 'I was shot. I felt it. Who are you?' },
        { who: 'clerk', text: 'Tally. I keep the books. Somebody in this city is *stealing souls* that belong to my employer.' },
        { who: 'clerk', text: 'You have until dawn to bring me a name. Do that, and you keep what you have borrowed.' },
        { who: 'hero', face: 'angry', text: 'A second chance.' },
        { who: 'clerk', text: 'On terms. Start with whoever killed you. And step into *the mark* when you have decided how you will collect.' }
      ], n); },
      n => { hideClerk(); SC.emit('letterbox', false); pl.faceOverride = null; pl.setState('idle'); pl.control = true; cam.snapBehind(Math.PI); cam.endCine(0.9); U.showHud(true); setFlag('intro');
        if (SC.tipsOn() && !F.co_intro) SC.after(3.0, () => { if (!F.co_intro && pl.control && !co.step) coach(F.co_look ? (F.clue_casings ? 'mark' : 'clue') : 'look'); });
        S.chapter(1, 0.3); S.call('wake', 6); n(); }]);
  }
  function bossIntro() {
    const again = F.bossIntro; F.bossIntro = 1; save(); pl.control = false; pl.setState('scripted'); pl.script = t => P.guard(t); pl.scriptRate = 6; U.showHud(false); SC.emit('letterbox', true); cam.lock = null;
    const e = spawnVoss(); e.state = 'wait'; e.model.group.scale.set(1, 1, 1); e.pos.set(-15.5, 0, -2); e.yaw = Math.atan2(pl.pos.x + 15.5, pl.pos.z + 2);
    pl.yaw = Math.atan2(-15.5 - pl.pos.x, -2 - pl.pos.z); pl.vel.set(0, 0, 0);
    const fight = () => { SC.emit('letterbox', false); pl.setState('idle'); pl.control = true; cam.endCine(0.8); U.showHud(true); e.state = 'chase'; e.st = 0; e.cool = 1.2;
      S.enc = ENC.boss; ENC.boss.wave = 0; ENC.boss.wait = 0; U.boss(e, 'DEACON VOSS'); objective(); S.duel = {};
      SC.after(3, () => { if (S.enc && !e.gone) S.vossSays(e, 'COURIER. YOU HAVE SOMETHING OF MINE.', 'IT WAS MINE FIRST. SO WAS I.'); }); };
    if (!again) { SC.cine('fri.voss', fight, { keep: true }); return; }
    cam.move(v3(-11.0, 1.5, 1.4), v3(-15.5, 1.9, -2), v3(-12.4, 1.2, -5.4), v3(-15.5, 1.75, -2), 4.5, 40);
    const lines = again ? [{ who: 'voss', text: 'Back again, Calloway? *Death* doesn\'t seem to stick to you.' }, { who: 'hero', face: 'angry', text: 'Neither do you. Let\'s fix one of those.' }] : [
      { who: 'voss', text: 'Calloway. I put *three* in you myself. I counted.' },
      { who: 'hero', face: 'angry', text: 'Count again.' },
      { who: 'voss', text: 'Mother Mercy pays me by the soul. For yours, I think she\'ll pay *twice*.' },
      { who: 'hero', face: 'smirk', text: 'Then come and collect, Deacon.' }];
    run([0.8, n => U.say(lines, n), n => { SC.emit('letterbox', false); pl.setState('idle'); pl.control = true; cam.endCine(0.8); U.showHud(true); e.state = 'chase'; e.st = 0; e.cool = 1.2;
      S.enc = ENC.boss; ENC.boss.wave = 0; ENC.boss.wait = 0; U.boss(e, 'DEACON VOSS'); objective(); S.duel = {};
      SC.after(3, () => { if (S.enc && !e.gone) S.vossSays(e, 'COURIER. YOU HAVE SOMETHING OF MINE.', 'IT WAS MINE FIRST. SO WAS I.'); }); n(); }]);
  }
  SC.cineDef('fri.voss', () => { const px = pl.pos.x, pz = pl.pos.z, dd = Math.hypot(px + 15.5, pz + 2) || 1, dx = (px + 15.5) / dd, dz = (pz + 2) / dd; return { title: 'Friday: Deacon Voss', music: 'boss', shots: [
    { name: ['DEACON VOSS', 'THE WHARF, THE COLD STORE, AND ME'], at: [-13.4, 0.8, -0.4], look: [-15.5, 2.0, -2], to: [-13.8, 0.85, -0.9], fov: 36, lines: [
      ['vo', 'Deacon Voss. White coat, clean hands, a voice like a collection plate.'],
      ['vo', 'Everything I\'d found tonight had pointed down through that glass at him. Up close, he looked like a man who slept fine.']] },
    { at: [-11.0, 1.5, 1.4], look: [-15.5, 1.9, -2], to: [-12.4, 1.2, -5.4], lookTo: [-15.5, 1.75, -2], fov: 40, lines: [
      ['voss', 'Calloway. I put *three* in you myself. I counted.'], ['hero', 'Count again.']] },
    { at: [-15.5 + (px + 15.5) * 0.35 + 0.9, 1.75, -2 + (pz + 2) * 0.35], look: [-15.5, 1.8, -2], fov: 34, lines: [
      ['voss', 'Mother Mercy pays me by the soul. For yours, I think she\'ll pay *twice*.'] ] },
    { at: [px - dx * 2.3 - dz * 0.8, 1.65, pz - dz * 2.3 + dx * 0.8], look: [px, 1.6, pz], fov: 36, lines: [
      ['hero', 'Then come and collect, Deacon.'], ['vo', 'It was the best line I had. I\'d been saving it since about eleven-forty-seven.']] }] }; });
  S.bossIntro = bossIntro;   // for the tests
  /* the end of the night: what it cost, and what is coming */
  SC.cineDef('fri.end', () => ({ title: 'Friday: the end of the night', music: 'still', shots: [
    { card: '1:15 AM  \u00b7  GANTRY WHARF', at: [-7.6, 6.2, 5.2], look: [pl.pos.x, 0.9, pl.pos.z], to: [-8.4, 5.6, 4.0], fov: 46,
      setup: () => { pl.setState('scripted'); pl.scriptRate = 5; pl.script = t => P.idle(t); }, lines: [
      ['vo', 'So that was Friday. I died, I got up, and I put the man who shot me through his own floor.'],
      ['vo', 'Somewhere a little man was writing all of it down. I had a feeling the interest was going to be murder.']] },
    { at: [14.6, 12.7, -38.2], look: [-6, 6, 4], to: [15.4, 12.9, -37.2], fov: 50, lines: [
      ['vo', 'Dawn was a long way off. I had a name, a debt, and nowhere to be. In this city, that\'s practically a vacation.'],
      ['vo', 'Somewhere out there, my sister was paying for a second chance of her own.', () => F.tally_josie]] }] }));
  function ending(e) {
    S.enc = null; setFlag('boss'); U.boss(null); W.hallDark(false); pl.control = false; pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 5; U.showHud(false); SC.emit('letterbox', true); SC.clearEnemies();
    const f = v3(Math.sin(pl.yaw), 0, Math.cos(pl.yaw)), r = v3(-f.z, 0, f.x);
    showClerk(pl.pos.x + f.x * 2.6 + r.x * 0.6, pl.pos.y, pl.pos.z + f.z * 2.6 + r.z * 0.6, pl.yaw + Math.PI); FX.ink(clerk.group.position, 6, 1.3);
    const c0 = v3(pl.pos.x - f.x * 2.2 + r.x * 2.4, pl.pos.y + 1.5, pl.pos.z - f.z * 2.2 + r.z * 2.4), l0 = v3(pl.pos.x + f.x * 1.3, pl.pos.y + 1.4, pl.pos.z + f.z * 1.3);
    cam.move(c0, l0, c0.clone().addScaledVector(r, 1.2).setY(c0.y + 0.4), l0, 9, 42);
    run([0.6, n => U.say([
        { who: 'cap', text: 'He came apart like wet newspaper. What was left of him said one thing.' },
        { who: 'voss', text: 'She has... the whole city on her books. You\'re a *rounding error*.' },
        { who: 'clerk', text: 'A name, Mr. Calloway. As agreed.' },
        { who: 'hero', face: 'angry', text: '*Mother Mercy.*' },
        { who: 'clerk', text: 'Then the ledger stays open. You have until dawn. Do try not to die a second time.' }].concat(
        F.nell_mood === 'angry' ? [{ who: 'nell', text: 'Dez? Are you there?' }, { who: 'hero', text: 'I\'m here. We\'re going to have a long talk, Nell.' }, { who: 'nell', face: 'hurt', text: 'I know.' }] :
        F.nell_mood === 'kind' ? [{ who: 'nell', text: 'Dez? Tell me you\'re breathing.' }, { who: 'hero', face: 'smirk', text: 'Not technically. Put the kettle on.' }, { who: 'nell', text: 'It\'s one in the morning.' }, { who: 'hero', text: 'Then put it on anyway.' }] :
        F.nell_mood === 'ask' ? [{ who: 'cap', text: 'Tally tipped his hat and wrote something down. A man with a ledger. I had met two of them tonight, and I had only killed one.' }] :
        [{ who: 'nell', text: 'Dez?' }, { who: 'hero', text: 'Still here. Somehow.' }], [
        ...(F.tally_josie ? [{ who: 'cap', text: 'Somewhere out there my sister was paying off a second chance of her own. I meant to find out what it was costing her.' }] : []),
        { who: 'cap', text: 'It was 1:15 AM. Dawn was a long way off, and I had a debt to collect.' }
      ]), n),
      n => { hideClerk(); n(); }, 0.8,
      n => { if (F.clue_photo) cliffhanger(n); else n(); },
      n => SC.cine('fri.end', n, { keep: true }),
      n => { S.done = true;
        U.end({ time: S.time, path: SC.PATHS[pl.path].name, kills: pl.stats.kills, finishers: pl.stats.finishers, perfect: pl.stats.perfect, counters: pl.stats.counters, chances: pl.stats.chances, clues: pl.echoes,
          ious: S.IOUS.filter((q, j) => F['iou_' + j]).length, iousTotal: S.IOUS.length, ruth: !!F.ruth_done, diff: SC.diff().name, deds: S.dedCount() }, () => { SC.emit('letterbox', false); cam.mode = 'follow'; S.newGame(); }); n(); }]);
  }

  /* the last page: uptown, the same night */
  function cliffhanger(done) {
    const jo = SC.makeHumanoid('josie'), me = SC.makeHumanoid('mercy');
    G.scene.add(jo.group); G.scene.add(me.group);
    jo.group.position.set(40, 9, 30); jo.group.rotation.y = Math.PI / 2; jo.anim.apply(P.idle(0), 999, 0.016); jo.face('neutral');
    me.group.position.set(38.7, 9, 30.9); me.group.rotation.y = 2.1; me.anim.apply(P.mercyTouch, 999, 0.016); me.face('neutral');
    const sv = { amb: G.amb.intensity }; G.amb.intensity *= 0.6;
    const a = shot(36.2, 10.9, 28.4, 46, 10.4, 31.8, 40, 768, 520);
    jo.face('hurt'); jo.expr = null; jo.face('hurt');
    const b = shot(41.6, 10.6, 31.6, 39.6, 10.6, 30.4, 34, 768, 520);
    G.amb.intensity = sv.amb; G.scene.remove(jo.group); G.scene.remove(me.group);
    U.page({ cols: '1fr 1fr', rows: '1fr', panels: [
      { img: a, area: '1 / 1 / 2 / 2', cap: 'ACROSS THE ALLEY. THE SAME NIGHT.', cap2: '"YOUR BROTHER IS VERY HARD TO KILL, JOSEPHINE."', cap2Cls: 'w' },
      { img: b, area: '1 / 2 / 2 / 3', cap: '"I KNOW."', capCls: 'w', cap2: '"I\'M COUNTING ON IT."', cap2Cls: 'w', fx: '?!' }
    ] }, done);
  }

  S.cliffhanger = cliffhanger;

  /* ---------- set up interactables and markers ---------- */
  S.init = function () {
    clerk = S.clerk = SC.makeHumanoid('clerk'); G.scene.add(clerk.group); clerk.group.visible = false;
    W.dyn.push(t => { if (clerk.group.visible) { clerk.anim.lookAt(pl.pos.x, pl.pos.y + 1.6, pl.pos.z, 0.8); clerk.anim.apply(SC.habit('clerk', P.clerk(t), t, SC.dist2(pl.pos.x, pl.pos.z, clerk.group.position.x, clerk.group.position.z) > 3.5), 6, 0.016); } });
    pl.model.setGlow(0xf6f2e6, '#f6f2e6');
    // crossings: a turning mark on the ground
    Object.keys(CROSS).forEach(id => {
      const c = CROSS[id], mk = (tex, s, col, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: op, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(c.x, c.y + 0.05, c.z); m.renderOrder = 3; G.scene.add(m); return m; };
      const a = mk(G.tex.ring, 3.4, 0xffe14a, 0.9), b = mk(G.tex.disc, 2.3, 0xffe14a, 0.35);
      W.dyn.push(t => { a.visible = b.visible = !!F.intro; a.rotation.z = t * 0.5; const col = pl.path ? SC.PATHS[pl.path].color : 0xffe14a; a.material.color.set(col); b.material.color.set(col); b.material.opacity = 0.25 + Math.sin(t * 3) * 0.12; });
      W.addInteract({ id: 'x_' + id, x: c.x, y: c.y, z: c.z, r: 1.9, label: 'THE MARK', act: crossing(id), when: () => F.intro });
    });
    W.addInteract({ id: 'casings', x: 1.5, y: 0, z: 38.8, r: 1.9, label: 'LOOK', marker: 'clue', mh: 1.1, when: () => F.intro && !F.clue_casings, act: clue('casings', [
      { who: 'cap', text: 'Three brass casings in the wet. Thirty-eights. And a pool of blood shaped a lot like me.' },
      { who: 'hero', face: 'hurt', text: 'Close range. Somebody stood right here and *took their time*.' }], null, echoAlley) });
    W.addInteract({ id: 'bike', x: 9.2, y: 0, z: 13.7, fx: 9.3, fz: 15, r: 2.2, label: 'LOOK', marker: 'clue', mh: 1.4, when: () => F.e_alley && !F.clue_bike, act: clue('bike', [
      { who: 'cap', text: 'My bike. My satchel, slit open and empty. The Parish payroll is gone.' },
      { who: 'hero', text: 'Wedged in the spokes: a brass ferry token, the old kind. Nobody has needed one in years. *The landing.*' }]) });
    W.addInteract({ id: 'photo', x: 41.4, y: 0, z: -7.9, fx: 41.6, fz: -6.7, r: 1.9, label: 'LOOK', marker: 'clue', mh: 1.3, when: () => F.e_pier && !F.clue_photo, act: clue('photo', [
      { who: 'cap', text: 'Dumped against the wall of Salt Lane like trash: my satchel. Everything gone but one envelope, torn open.' },
      { who: 'cap', text: 'Inside, a photograph. A woman at a window, looking out at the river. On the back, in pencil: a date. *Last Thursday.*' },
      { who: 'hero', face: 'shock', text: '...Josie.' },
      { who: 'hero', face: 'hurt', text: 'My little sister walked out of our house eleven years ago and never came back. The police wrote "runaway". I wrote a lot of things.' },
      { who: 'hero', face: 'angry', text: 'Last Thursday. She was *alive* last Thursday.' }], () => S.call('photo', 1.5)) });
    W.addInteract({ id: 'masks', x: 11.9, y: 0, z: -15, fx: 9.3, fz: -15, r: 2.2, label: 'LOOK', marker: 'clue', mh: 1.6, when: () => F.e_yard && !F.clue_masks, act: clue('masks', [
      { who: 'cap', text: 'The container is full of crates. The crates are full of white masks, packed in straw like eggs.' },
      { who: 'hero', face: 'shock', text: 'They\'re not hiring muscle. They\'re *hollowing people out* and wearing what\'s left.' }], () => S.call('masks', 1.5)) });
    W.addInteract({ id: 'ledger', x: -27.2, y: 4, z: -8.7, fx: -29, fz: -8.7, r: 2.1, label: 'SEARCH', marker: 'clue', mh: 1.8, when: () => F.sky && !F.ledger, act: clue('ledger', [
      { who: 'cap', text: 'A ledger under the desk lamp. Columns of names, each one ruled out in red.' },
      { who: 'hero', face: 'angry', text: 'D. CALLOWAY. Last line. Signed off by *Deacon Voss*, "collected, 11:47".' },
      { who: 'cap', text: 'Clipped to the page, a note in a neater hand than his: "Bring the book to the Meridian. Top floor." No name. A *J*.' },
      { who: 'cap', text: 'The ink on the last line is still wet. The room hasn\'t let go of who wrote it.' }], () => { setFlag('ledger'); U.toast('HE\'S RIGHT UNDER ME. *THE STAIRS.*', 3.2);
        SC.after(2.4, () => { if (S.bossE && !F.bossIntro && !U.blocking()) S.vossSays(S.bossE, 'I CAN HEAR YOU READING, COURIER.', 'THEN YOU KNOW HOW IT ENDS.'); }); }, echoOffice) });
    W.addInteract({ id: 'loft', x: -27.8, y: 9, z: -26.7, fx: -29.7, fz: -26.7, r: 2.1, label: 'LOOK', marker: 'clue', mh: 1.8, when: () => !F.clue_loft, act: clue('loft', [
      { who: 'cap', text: 'A pigeon loft with no pigeons. Somebody has been using it as a letterbox.' },
      { who: 'hero', text: '"Mercy wants sixty by Sunday." Sixty what? ...Sixty *of us*.' }]) });
    W.addInteract({ id: 'gate', x: 18, y: 0, z: 7.1, fx: 18, fz: 5.8, r: 2.2, label: 'GATE', marker: null, when: () => F.e_alley && !F.gate, act: () => {
      U.toast('CHAINED ON THE INSIDE. *THERE HAS TO BE ANOTHER WAY ROUND.*', 2.8); SC.audio.sfx('deny'); } });
    W.addInteract({ id: 'gateIn', x: 18, y: 0, z: 4.3, fx: 18, fz: 5.8, r: 2, label: 'UNCHAIN GATE', marker: 'act', mh: 2.6, when: () => F.e_yard && !F.gate, act: () => {
      W.openDoor('gate'); SC.audio.sfx('door'); setFlag('gate'); U.toast('UNCHAINED. FERRY STREET IS A SHORT WALK AGAIN.', 2.8); } });
    W.addInteract({ id: 'sky', x: -26, y: 8.4, z: 3.3, fx: -26, fz: -0.5, r: 2.3, label: 'BREAK IN', marker: 'act', mh: 1.2, when: () => F.e_top && !F.sky, act: dropIn });
    W.addInteract({ id: 'hatchOut', x: -11.5, y: 8.4, z: -18.2, fx: -12.5, fz: -18.2, r: 1.6, label: 'ROOF DOOR', when: () => !F.hatch && !F.sky, act: () => { U.toast('BOLTED ON THE INSIDE. *THE SKYLIGHTS*, THEN.', 2.8); SC.audio.sfx('deny'); } });
    W.addInteract({ id: 'hatch', x: -13.5, y: 8.1, z: -18.2, fx: -12.5, fz: -18.2, r: 1.8, label: 'UNBOLT', marker: null, when: () => F.sky && !F.hatch, act: () => { W.openDoor('hatch'); SC.audio.sfx('door'); setFlag('hatch'); } });
    // Otis Greer, night bartender at the Lethe, out the side door for some air
    const otis = S.otis = SC.makeHumanoid('otis'); G.scene.add(otis.group); otis.act = 'friday'; otis.group.position.set(-2.75, 0, 26.95); otis.yaw = Math.PI / 2;
    W.dyn.push((t, dt) => {
      const on = !!F.e_alley; otis.group.visible = on; otisBox.on = on; if (!on) return;
      const d = SC.dist2(pl.pos.x, pl.pos.z, -2.75, 26.95); if (d < 6 && pl.pos.y < 2 && pl.pos.x > -3.5) otis.yaw = SC.dampAng(otis.yaw, Math.atan2(pl.pos.x + 2.75, pl.pos.z - 26.95), 3, dt);
      otis.group.rotation.y = otis.yaw; if (SC.dist2(pl.pos.x, pl.pos.z, otis.group.position.x, otis.group.position.z) < 9) otis.anim.lookAt(pl.pos.x, pl.pos.y + 1.6, pl.pos.z, 1); otis.anim.apply(SC.habit('otis', P.barkeep(t), t, SC.dist2(pl.pos.x, pl.pos.z, otis.group.position.x, otis.group.position.z) > 3.5 && !S.scene), 6, Math.max(dt, 0.0001)); otis.face(S.otisFace || 'neutral');
      // the living breathe out steam in this cold. Dez, you will notice, does not.
      otis.br = (otis.br || 0) - dt; if (otis.br < 0 && d < 16) { otis.br = 3.4; const hp = otis.bones.head.getWorldPosition(v3()); hp.x += Math.sin(otis.yaw) * 0.22; hp.z += Math.cos(otis.yaw) * 0.22; hp.y -= 0.02;
        G.fx.spawn({ tex: G.tex.puff, pos: hp, size: 0.12, grow: 0.42, life: 1.3, color: 0xdfe8ff, alpha: 0.5, vel: v3(Math.sin(otis.yaw) * 0.25, 0.22, Math.cos(otis.yaw) * 0.25), hold: 0.2 }); }
    });
    const otisBox = W.solid(-3.5, 26.6, -2.3, 27.75, 0, 1.9, { cam: false, own: 'otis' }); // beside the door, between the wall and the dumpster: no gap to get caught in, and nobody standing in the bin
    const tail = [
      { who: 'otis', text: 'A woman. Came in at half past eleven, asked which courier runs the Parish job. Asked for you *by name*.' },
      { who: 'otis', text: 'Left an envelope for you to carry. Didn\'t drink. Paid anyway, which in this bar makes you a saint.' },
      { who: 'hero', text: 'What did she look like?' },
      { who: 'otis', face: 'shock', text: 'Dark hair. Older than she wanted to be. And Dez... *she had your eyes.*' }];
    W.addInteract({ id: 'otis', x: -2.0, y: 0, z: 26.95, fx: -2.75, fz: 26.95, r: 1.8, label: 'TALK', marker: 'clue', mh: 2.4, when: () => F.e_alley && !F.clue_otis, act: clue('otis', [
      { who: 'otis', text: 'Dez Calloway. Somebody said you got shot in my alley.' },
      { who: 'hero', text: 'Somebody exaggerated. I got shot *near* your alley.' },
      { who: 'otis', text: 'You look like hell.' },
      { who: 'hero', face: 'smirk', text: 'I\'ve been. It\'s overrated.' },
      { who: 'hero', text: 'The Parish envelope, Otis. Who handed it off tonight?' },
      { who: 'otis', face: 'angry', text: 'I pour drinks. I don\'t keep a guest book.', choices: [
        { label: 'Joke: "You remember every tab since 1971. You remember her."', lines: [
          { who: 'otis', face: 'smirk', text: '...Ha. Fine. Since you\'re dead and all. *Dead men drink free.*' }].concat(tail), fn: () => { S.otisFace = 'smirk'; pl.heal(40); SC.audio.sfx('glass'); } },
        { label: 'Lean on him: "Two Hollows just tried to eat me outside your door. Talk."', lines: [
          { who: 'otis', face: 'shock', text: 'Easy. Easy. I\'ve got a family and a bad back.' }].concat(tail), fn: () => { S.otisFace = 'shock'; } },
        { label: 'Pay him: slide over 10 scrip', when: () => pl.scrip >= 10, lines: [
          { who: 'otis', text: 'Funny money. Spends fine, though.' }].concat(tail, [{ who: 'otis', text: 'One more thing, on the house. She walked toward the river when she left. Not away from it.' }]),
          fn: () => { pl.scrip -= 10; S.otisFace = 'neutral'; pl.gain(40); } }] }], () => S.call('otis', 1)) });
    W.addInteract({ id: 'otis2', x: -2.0, y: 0, z: 26.95, fx: -2.75, fz: 26.95, r: 1.8, label: 'TALK', when: () => F.clue_otis, act: () => {
      U.say([{ who: 'otis', face: 'smirk', text: SC.pick(['Go find her, Dez. I\'ll keep your stool warm.', 'You\'re still dead, right? Because you\'re still dripping on my step.', 'Tab is open. It\'s always open. That\'s the problem with you Calloways.']) }]); } });
    // a woman in a red coat on the warehouse roof, watching the yard. Look at her and she is gone.
    const red = S.red = SC.makeHumanoid('josie'); G.scene.add(red.group); red.act = 'friday'; red.group.visible = false; red.k = 0;
    const RED = { x: 28, y: 11.75, z: -22.18 }; // on the Meridian's parapet, over the ladder, against the sky
    W.dyn.push((t, dt) => {
      const want = F.e_yard && !F.seen_red;
      if (!want && !red.leaving && !red.staged) { red.group.visible = false; return; }
      red.group.visible = true;
      if (!red.leaving) {
        red.group.position.set(RED.x, RED.y, RED.z);
        if (red.staged) { red.anim.apply(P.idle(t), 6, Math.max(dt, 0.0001)); red.group.rotation.y = Math.atan2(pl.pos.x - RED.x, pl.pos.z - RED.z); return; } red.group.rotation.y = Math.sin(t * 0.3) * 0.12; red.anim.apply(P.idle(t), 6, Math.max(dt, 0.0001)); red.face('neutral');
        // after the yard goes quiet, Dez feels watched: one staged look up at the roof
        if (pl.control && !SC.combat.active && !S.enc && SC.state === 'play' && pl.pos.x > 6 && pl.pos.z < 4 && pl.pos.y < 1 && SC.dist2(pl.pos.x, pl.pos.z, RED.x, RED.z) < 34) {
          red.k += dt; if (red.k > 1.2) watched();
        }
      } else {
        red.leaving += dt; const k = Math.min(1, red.leaving / 1.3); red.group.position.set(RED.x, RED.y - Math.min(0.75, k * 2), RED.z - k * 2.4); red.group.rotation.y = Math.PI;
        red.anim.apply(P.run(red.leaving * 6, 0.4), 12, Math.max(dt, 0.0001)); if (k >= 1) { red.leaving = 0; red.staged = false; red.group.visible = false; }
      }
    });
    function watched() {
      F.seen_red = 1; F.clue_red = 1; pl.echoes++; save(); red.staged = true; SC.after(0.9, () => G.lightning());
      pl.control = false; pl.vel.set(0, 0, 0); pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 8; pl.faceOverride = 'shock';
      pl.yaw = Math.atan2(RED.x - pl.pos.x, RED.z - pl.pos.z); U.showHud(false);
      const b = v3(Math.sin(pl.yaw), 0, Math.cos(pl.yaw)), side = v3(-b.z, 0, b.x);
      const c0 = pl.pos.clone().addScaledVector(b, -3.4).addScaledVector(side, 1.1); c0.y = pl.pos.y + 0.8;
      cam.move(c0, v3(RED.x, RED.y + 0.6, RED.z), c0.clone().addScaledVector(b, 0.8), v3(RED.x, RED.y + 0.9, RED.z), 3.0, 26);
      SC.audio.sfx('echo');
      run([1.7, n => { red.leaving = 0.001; n(); }, 1.4, n => {
        pl.faceOverride = null; pl.setState('idle'); pl.control = true; cam.endCine(0.6); U.showHud(true); S.bark('josie'); objective();
        SC.after(2.6, () => U.radio([{ who: 'nell', text: 'Dez? You went quiet again.' }, { who: 'hero', face: 'hurt', text: 'Thought I saw someone. On the roof. Never mind.' }])); boardTip(); n(); }]);
    }
    // Mags, at her booth in the Lethe since before Dez could walk
    const mags = S.mags = SC.makeHumanoid('mags'); G.scene.add(mags.group); mags.act = 'friday'; mags.alwaysOn = true; mags.group.position.set(-15.2, 0, 21.95); mags.group.rotation.y = Math.PI;
    W.dyn.push((t, dt) => { if (G.camera.position.distanceToSquared(mags.group.position) < 900) { if (SC.dist2(pl.pos.x, pl.pos.z, -15.2, 21.95) < 6) mags.anim.lookAt(pl.pos.x, pl.pos.y + 1.6, pl.pos.z, 1); mags.anim.apply(P.seated(t), 6, Math.max(dt, 0.0001)); } mags.face(S.magsFace || 'neutral'); });
    const MAGS_Q = [
      { id: 'street', label: '"How long have you been coming here, Mags?"', lines: [
        { who: 'mags', text: 'Since Halloran was a good street. Then the cannery closed, then the ferry stopped, then the *people* did.' },
        { who: 'mags', face: 'smirk', text: 'I stayed. Somebody has to drink here or Otis gets ideas about closing.' }] },
      { id: 'meridian', label: '"What do you know about the Meridian?"', lines: [
        { who: 'mags', text: 'Hotel, then offices, then nothing for twenty years. And now lights on the top floor every night, and nobody uses the front door.' },
        { who: 'mags', text: 'Same window, every night. Somebody up there likes to look at the river.' }], fn: () => { F.mags_meridian = 1; } },
      { id: 'mercy', label: '"Ever heard of Mother Mercy?"', lines: [
        { who: 'mags', face: 'hurt', text: 'Runs a soup kitchen on Canal. The Long Night Chapel. Hot food and a hymn.' },
        { who: 'mags', face: 'hurt', text: 'Folks go in hungry and come out *quiet*. My nephew went in in March. He still comes by. He doesn\'t say much.' }] },
      { id: 'josie', label: '"Do you remember Josie?"', lines: [
        { who: 'mags', face: 'smirk', text: 'Your sister? Sharp kid, sharper tongue. She did her homework in this booth while your father did his drinking at the bar.' },
        { who: 'mags', text: 'I always thought she\'d be the one of you who got out. Maybe she did. Getting out isn\'t the same as getting away.' }] }
    ];
    S.ask = { clerk: TALLY_Q, mags: MAGS_Q }; if (SC.bigCase) SC.bigCase.addQuestions();   // the big case adds its questions (leads.js)
    const magsMenu = () => {
      const left = MAGS_Q.filter(q => !F['mq_' + q.id] && (!q.when || q.when()));
      const choices = left.map(q => ({ label: q.label, fn: () => { F['mq_' + q.id] = 1; if (q.fn) q.fn(); save(); }, lines: () => q.lines.concat([magsMenu()]) }));
      choices.push({ label: '"Look after yourself, Mags."', lines: [{ who: 'mags', face: 'smirk', text: 'At my age, sweetheart, that\'s the only thing I do.' }] });
      return { who: 'mags', text: left.length < MAGS_Q.length ? 'Something else on your mind?' : 'Dez Calloway. You look like your father did on a Friday. Sit down before you fall down.', choices };
    };
    W.addInteract({ id: 'mags', x: -13.5, y: 0, z: 21.9, fx: -15.2, fz: 21.95, r: 1.7, label: 'TALK', marker: MAGS_Q.length ? 'clue' : null, mh: 1.6, when: () => !MAGS_Q.every(q => F['mq_' + q.id]), act: () => {
      pl.control = false; pl.vel.set(0, 0, 0); S.magsFace = 'smirk'; U.say([magsMenu()], () => { pl.control = true; S.magsFace = 'neutral'; }); } });
    W.addInteract({ id: 'mags2', x: -13.5, y: 0, z: 21.9, fx: -15.2, fz: 21.95, r: 1.7, label: 'TALK', when: () => MAGS_Q.every(q => F['mq_' + q.id]), act: () => {
      U.say([{ who: 'mags', text: SC.pick(['Go on. Whatever you\'re doing, do it before dawn. Nothing good happens on this street after dawn either, but at least you can see it coming.', 'Tell Otis the ice is melting in my glass. He\'ll know what I mean.']) }]); } });
    // the jukebox, which knows one song
    W.addInteract({ id: 'juke', x: -16.3, y: 0, z: 22.5, fx: -17.5, fz: 22.5, r: 1.4, label: 'PLAY', act: () => {
      SC.audio.juke(); if (!F.juke) { F.juke = 1; U.toast('THE JUKEBOX KNOWS ONE SONG. IT\'S NOT A GOOD SONG.', 3); SC.after(1.4, () => U.bark('DAD PLAYED THIS EVERY FRIDAY. EVERY. FRIDAY.', 3)); } } });
    // thirty years of regulars behind glass
    const photoLine = { who: 'hero', face: 'shock', text: '...Arched windows. *The same as the one behind Josie in the photo.*' };
    const wallLines = [
      { who: 'cap', text: 'Thirty years of regulars, curling behind glass.' },
      { who: 'hero', text: 'Dad. Third stool from the end, every Friday, until his liver filed a complaint.' },
      { who: 'hero', face: 'hurt', text: 'And Josie and me, sitting on the bar, the night she turned sixteen. Otis took it. She\'s laughing at something I said. I don\'t remember what.' },
      { who: 'cap', text: 'At the edge of the frame: the Meridian, the year it opened. A row of arched windows on the top floor.' }];
    W.addInteract({ id: 'photowall', x: -16.4, y: 0, z: 25.6, fx: -17.8, fz: 25.6, r: 1.6, label: 'LOOK', marker: 'clue', mh: 2.4, when: () => !F.clue_photowall,
      act: it => clue('photowall', wallLines.concat(F.clue_photo ? [photoLine] : []), () => { if (F.clue_photo) U.toast('THE WINDOW IN THE PHOTO. *TRY THE CASE BOARD.*', 3); })(it) });
    // Otis's safe, in the back room
    W.addInteract({ id: 'safe', x: -23.3, y: 0, z: 30.7, fx: -24.4, fz: 30.7, r: 1.5, label: 'OPEN SAFE', marker: 'act', mh: 1.6, when: () => !F.safe, act: () => {
      F.safe = 1; pl.scrip += 30; save(); SC.audio.sfx('coin');
      U.say([{ who: 'cap', text: 'Otis\'s safe. The combination is written inside a matchbook on top of it. Of course it is.' },
        { who: 'cap', text: 'Inside: the night\'s takings in scrip, and a betting slip eleven years old with my father\'s name on it. He lost.' },
        { who: 'hero', face: 'smirk', text: 'I\'ll call it a loan, Otis.' }], () => U.toast('*+30 SCRIP*', 2)); } });
    // Ruth's shop on Ferry Street
    W.addInteract({ id: 'ruthshop', x: -30, y: 0.15, z: 16.6, fx: -30, fz: 18, r: 2.2, label: 'LOOK', act: () => {
      U.say(F.ruth_done ? [{ who: 'cap', text: '"R. Okafor, Alterations." The boards are still up. Somebody has left a bunch of flowers against the door.' }, { who: 'hero', text: 'Good night, Ruth.' }]
        : F.ruth_met ? [{ who: 'cap', text: '"R. Okafor, Alterations. Closed until further notice."' }, { who: 'hero', face: 'angry', text: 'The notice was a man in a white coat.' }]
          : [{ who: 'cap', text: '"R. Okafor, Alterations. Closed until further notice." Boarded up from the inside, which is a strange way to close a shop.' }]); } });
    // Josie's room, on the Meridian's top floor
    W.addInteract({ id: 'hideout', x: 27, y: 7.6, z: -38.5, fx: 27, fz: -40, r: 1.9, label: 'LOOK', marker: 'clue', mh: 2.4, when: () => !F.clue_hideout, act: clue('hideout', [
      { who: 'cap', text: 'A wall of names. Sixty of them, pinned up with string, the way I\'d have done it.' },
      { who: 'cap', text: 'Most have a red line through them. Next to the lines, in Josie\'s handwriting: *GOT OUT. GOT OUT. MOVED TO HER SISTER\'S. GOT OUT.*' },
      { who: 'hero', face: 'shock', text: 'She\'s not collecting them for Mercy. She\'s getting them *out*. One at a time, from the inside.' },
      { who: 'hero', face: 'hurt', text: 'Ruth Okafor has no line through her. Neither do I.' }]) });
    W.addInteract({ id: 'radio', x: 23.9, y: 7.6, z: -27.5, fx: 22.6, fz: -27.5, r: 1.6, label: 'LISTEN', when: () => !F.radio_heard, act: () => {
      SC.audio.sfx('static'); pl.control = false;
      U.say([{ who: 'cap', text: 'A shortwave set, tuned low. Kestrel Couriers, night dispatch. Nell, reading out the jobs.' },
        { who: 'hero', face: 'hurt', text: 'She\'s been listening to my runs. Every address, every night.' },
        { who: 'hero', face: 'hurt', text: 'Eleven years without a phone call, and she was listening the whole time.' }], () => { F.radio_heard = 1; save(); pl.control = true; }); } });
    W.addInteract({ id: 'chair', x: 29.0, y: 7.6, z: -33, fx: 31.6, fz: -33, r: 1.4, label: 'SIT', when: () => !F.echo_josie, act: () => {
      pl.control = false; U.showHud(false);
      pl.place(26.6, 7.6, -30.6, Math.atan2(30.1 - 26.6, -33 + 30.6)); pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 8;
      const shot = () => { SC.emit('flash', '#ffffff'); cam.shake(0.25); SC.audio.sfx('gunshot'); SC.echo.over('jo', P.hurt(1), 0.25); };
      SC.echo.play({
        cap: '11:47 PM. ELEVEN BLOCKS AWAY.', dur: 7.2,
        actors: { jo: { kind: 'josie', ghost: 0xff8fa0 } },
        keys: { jo: [[0, 30.1, 7.6, -33, Math.PI / 2, t => P.seated(t)], [2.6, 30.1, 7.6, -33, Math.PI / 2, t => P.seated(t), 'shock'], [3.4, 30.4, 7.6, -33, Math.PI / 2, P.present, 'hurt'],
          [5.0, 30.4, 7.6, -33, null, t => P.run(t * 9, 0.95)], [6.4, 28, 7.6, -23.4, null, t => P.run(t * 9, 0.95)]] },
        events: [[1.6, shot], [2.0, shot], [2.4, shot]],
        cam: [v3(25.2, 9.2, -37.4), v3(30.3, 8.6, -33), v3(25.7, 9.0, -36.6), v3(30.3, 8.7, -33), 38]
      }, () => U.say([
        { who: 'hero', face: 'hurt', text: 'She heard it. Three shots, eleven blocks away, and she knew which ones they were.' },
        { who: 'hero', face: 'angry', text: 'She was out of that window before I hit the ground. Running toward it, not away.' }], () => { F.echo_josie = 1; save(); U.showHud(true); SC.emit('letterbox', false); cam.endCine(0.7); pl.setState('idle'); pl.control = true; }));
    } });
    // the strongbox the Hollows were guarding on the pier
    W.addInteract({ id: 'strongbox', x: 64.3, y: 0, z: 9.3, fx: 64.3, fz: 8, r: 1.6, label: 'OPEN', marker: 'clue', mh: 1.4, when: () => F.e_pier && !F.clue_manifest, act: clue('manifest', [
      { who: 'cap', text: 'A strongbox, chained to the pier. Inside: scrip, a lot of it, and a shipping manifest wrapped in oilcloth.' },
      { who: 'cap', text: '*Long Night Holdings.* Sixty crates, marked "perishable". Landed here by tug, held in the cold store on Gantry Wharf, then the Long Night Chapel on Canal Street. *Sunday.*' },
      { who: 'hero', face: 'angry', text: 'Sixty crates in a cold store. They\'re not shipping masks. They\'re shipping *people*.' },
      { who: 'cap', text: 'The street gate of that wharf has been chained for years. The manifest says the freight goes in from the river side: *the quay, then Salt Lane.*' }], () => { pl.scrip += 40; save(); U.toast('*+40 SCRIP*', 2); objective(); }) });
    // ladders
    Object.keys(W.ladders).forEach(id => {
      const L = W.ladders[id], ok = id === 'loft' ? () => F.e_yard : id === 'streetW' ? () => F.coll_done : id === 'streetE' ? () => F.intro || !!(SC.prologue && SC.prologue.on) : () => F.intro;   // the prologue's pigeon roof
      W.addInteract({ id: 'lu_' + id, x: L.x, y: L.y0, z: L.z, r: 1.6, label: 'CLIMB', marker: 'climb', mh: 2.4, when: ok, act: () => { pl.startClimb(L, false); if (!F.tip_climb) SC.after(1.5, () => S.bark('climb')); S.tip('climb'); } });
      W.addInteract({ id: 'ld_' + id, x: L.ex, y: L.y1, z: L.ez, r: 1.5, label: 'CLIMB DOWN', when: ok, act: () => pl.startClimb(L, true) });
    });
    buildStreet();
    // Tally's IOUs, left where the dead dropped them
    S.IOUS = [[-40, 11, 21.5], [40, 9, 47], [39.2, 0.15, 17.2], [29.2, 5.2, -1.6], [-30.6, 4, 3.4], [-3, 0, -44.8], [-31, 9, -45.1], [30.6, 11, -45], [-22.4, 0, 27.4], [64.2, 0, 16.2], [30.8, 7.6, -24]];
    S.IOUS.forEach((p, i) => W.addCollectible({ id: 'iou' + i, kind: 'iou', x: p[0], y: p[1], z: p[2], avail: () => !F['iou_' + i], take() {
      F['iou_' + i] = 1; pl.scrip += 15; save(); const n = S.IOUS.filter((q, j) => F['iou_' + j]).length;
      U.toast("TALLY'S IOU " + n + '/' + S.IOUS.length + '. *+15 SCRIP*' + (n === 1 ? '. THE DEAD LEAVE THESE LYING AROUND.' : ''), 3.2); } }));
    // Ruth Okafor, who still hangs out the washing
    const ruth = S.ruth = SC.makeHumanoid('ruth'); ruth.setGhost(0x8fd8ff, 0.62); G.scene.add(ruth.group); ruth.act = 'friday';
    const RP = { x: -15.5, y: 11, z: 38.2 }; ruth.group.position.set(RP.x, RP.y, RP.z); ruth.yaw = -2.2; ruth.up = 0;
    W.dyn.push((t, dt) => {
      if (F.ruth_done && !ruth.rising) { ruth.group.visible = false; return; }
      ruth.group.visible = true;
      const d = SC.dist2(pl.pos.x, pl.pos.z, RP.x, RP.z);
      if (d < 7 && Math.abs(pl.pos.y - RP.y) < 2) ruth.yaw = SC.dampAng(ruth.yaw, Math.atan2(pl.pos.x - RP.x, pl.pos.z - RP.z), 3, dt);
      ruth.group.rotation.y = ruth.yaw; if (d < 9) ruth.anim.lookAt(pl.pos.x, pl.pos.y + 1.6, pl.pos.z, 0.9); ruth.anim.apply(P.ruth(t), 6, Math.max(dt, 0.0001));
      if (ruth.rising) { ruth.up += dt; ruth.group.position.y = RP.y + ruth.up * ruth.up * 0.6; ruth.fade(Math.max(0, 1 - ruth.up / 2.6)); if (ruth.up > 2.6) { ruth.rising = false; ruth.group.visible = false; } }
    });
    const ruthSays = {
      meet: [
        { who: 'ruth', face: 'hurt', text: 'You can see me? Nobody sees me. I hang the washing every night and nobody looks up.' },
        { who: 'hero', text: 'I see you fine. I\'m not exactly alive myself.' },
        { who: 'ruth', text: 'Ruth Okafor. I took in sewing. A man in a white coat came about the rent last Tuesday, and then I was up here.' },
        { who: 'ruth', face: 'hurt', text: 'He took my locket. Ezra\'s picture. I heard them say the boxes go to *Gantry Wharf*, up on the containers.' }],
      again: [{ who: 'ruth', face: 'hurt', text: 'The containers at Gantry Wharf, courier. Up top. Please.' }],
      give: [
        { who: 'hero', text: 'Found it. Sailor in a silly hat. Ezra?' },
        { who: 'ruth', face: 'smirk', text: 'Ezra. Oh, look at him. He never would take that hat off.' },
        { who: 'ruth', text: 'The man in white works for a woman. They call her *Mother*. She buys the dead by the dozen.' },
        { who: 'ruth', face: 'smirk', text: 'Thank you. I think I can stop hanging the washing now.' }]
    };
    W.addInteract({ id: 'ruth', x: RP.x, y: RP.y, z: RP.z, r: 2.4, label: 'TALK', marker: 'clue', mh: 2.2, when: () => !F.ruth_done && (!F.ruth_met || F.locket), act: talkRuth });
    W.addInteract({ id: 'ruth2', x: RP.x, y: RP.y, z: RP.z, r: 2.4, label: 'TALK', when: () => F.ruth_met && !F.locket && !F.ruth_done, act: talkRuth });
    function talkRuth() {
      pl.control = false; pl.vel.set(0, 0, 0);
      const lines = !F.ruth_met ? ruthSays.meet.concat(F.locket ? [{ who: 'hero', text: 'A gold locket, sailor in the picture? I have it here.' }] : [{ who: 'hero', text: 'Gantry Wharf. I\'m headed that way.' }]) : [];
      const giving = !!F.locket;
      U.say(F.ruth_met ? (giving ? ruthSays.give : ruthSays.again) : (giving ? lines.concat(ruthSays.give.slice(1)) : lines), () => {
        pl.control = true; F.ruth_met = 1;
        if (giving) {
          F.ruth_done = 1; pl.scrip += 40; ruth.rising = true; ruth.up = 0;
          FX.ring(ruth.group.position, 0x8fd8ff, 0.5, 3, 0.8); FX.light(ruth.group.position, 0x8fd8ff, 80, 1.4); SC.audio.sfx('ascend');
          U.toast("RUTH'S THANKS: *+40 SCRIP*", 3); SC.after(2.2, () => S.bark('ruth')); boardTip();
        } else if (!F.tip_ruth) { F.tip_ruth = 1; U.toast("SIDE: *RUTH'S LOCKET*. GANTRY WHARF, ON TOP OF THE CONTAINERS.", 4.5); }
        save();
      });
    }
    W.addCollectible({ id: 'locket', kind: 'locket', x: 27.4, y: 5.2, z: -1.6, avail: () => !F.locket, take() {
      F.locket = 1; save(); U.toast(F.ruth_met ? "*RUTH'S LOCKET*. TAKE IT BACK TO HER ROOF, OVER THE ALLEY." : "A GOLD LOCKET: 'TO RUTH, FROM EZRA'. SOMEBODY MISSES THIS.", 4); } });
    SC.on('caught', r => { if (r.kind === 'runner') caught(r); });
    SC.on('escaped', r => { if (r.kind === 'runner') escaped(); });
    // the docket, stapled behind the last page of the ledger
    W.addInteract({ id: 'docket', x: -28.0, y: 4, z: -10.4, fx: -29, fz: -8.8, r: 1.9, label: 'SEARCH', marker: 'clue', mh: 1.9, when: () => F.ledger && !F.clue_docket, act: clue('docket', [
      { who: 'cap', text: 'Stapled behind the last page of the ledger: a courier docket. *Kestrel Couriers.* My outfit.' },
      { who: 'cap', text: 'Job 4471. Parish envelope. Requested courier: *Calloway*. Authorised: *N. Szabo*.' },
      { who: 'hero', face: 'shock', text: 'Nell?' },
      { who: 'hero', face: 'hurt', text: 'Nell put me on that run.' }]) });
    SC.on('dazed', e => { if (!F.tutFinish) { F.tutFinish = 1; if (SC.tipsOn()) S.coachBrief('finish', 5); else U.toast('WIDE OPEN. GET CLOSE AND HIT *INTERACT* TO FINISH IT.', 4); } });
    SC.on('secondchance', () => { SC.after(1.0, () => S.bark('second')); SC.after(1.4, () => U.toast('*SECOND CHANCE* SPENT. A CROSSING GIVES IT BACK.', 3.5)); });
    SC.on('finisherEnd', e => { if (e.kind !== 'boss') S.bark('finish', 0.5); });
    SC.on('dead', () => SC.after(1.7, () => U.dead(S.load)));
    SC.on('kill', e => { if (e.kind === 'boss') S.bossDown = true; });
    SC.on('overboard', () => { F.tip_rail = 1; });
    S.night = () => 'fri';
    SC.on('finisherEnd', e => { if (e.kind === 'boss') ending(e); });
    const vossSays = (e, a, b) => { e.tipT = 1.4; U.barks([{ text: a, who: e, dur: 2.2 }, { text: b, dur: 2.2 }]); };
    SC.on('bossPhase', e => SC.after(1.6, () => vossSays(e, 'YOU\'RE NOT EVEN SUPPOSED TO BE UPRIGHT.', 'I GET THAT A LOT.')));
    S.vossSays = vossSays;
    SC.on('bossTick', e => {
      if (!S.duel) S.duel = {};
      if (!S.duel.low && e.hp < e.maxHp * 0.25 && e.hp > 0) { S.duel.low = 1; vossSays(e, 'SHE\'LL ONLY WRITE YOU DOWN AGAIN.', 'THEN SHE NEEDS A BIGGER PEN.'); }
    });
    // halfway down, he puts the lamps out and whistles up two more. The breaker by the shutter puts them back on.
    SC.on('bossPhase', e => { SC.spawnEnemy('hollow', 2.4, 0, -6.5, ENC.boss); SC.spawnEnemy('hollow', -18, 0, -15, ENC.boss);
      W.hallDark(true); SC.emit('flash', '#000000'); SC.audio.sfx('gunshot'); U.toast('HE\'S SHOT OUT THE LAMPS. *THE BREAKER, BY THE SHUTTER.*', 4); });
    W.addInteract({ id: 'breaker', x: 4.3, y: 0, z: -11.6, fx: 5.2, fz: -11.6, r: 2, label: 'BREAKER', marker: 'act', mh: 2.2, when: () => W.dark, act: () => {
      W.hallDark(false); SC.audio.sfx('door'); SC.emit('flash', '#ffffff'); cam.shake(0.3); const e = S.bossE;
      if (e && !e.gone && e.state !== 'dead' && e.state !== 'leap' && e.state !== 'blink' && e.state !== 'dazed') { e.release(); e.state = 'hurt'; e.st = 0; e.armorT = 2.6; }
      U.toast('LIGHT. HE DOESN\'T LIKE BEING *SEEN*.', 2.6); } });
    // the night's people and clues wait for the night: none of them can be used in the afternoon prologue
    const NIGHT = /^(casings|bike|photo|masks|ledger|loft|gate|sky|hatch|otis2?|mags2?|juke|photowall|safe|ruthshop|hideout|radio|chair|strongbox|ruth2?|docket|breaker)$/;
    W.interacts.forEach(it => { if (!NIGHT.test(it.id)) return; const w0 = it.when; it.when = () => !(SC.prologue && SC.prologue.on) && (!w0 || w0()); });
  };

  /* ---------- flow ---------- */
  /* ---------- who does Mr. Tally work for? Seven things the street says, on both nights ---------- */
  // heard in the townsfolk's talk (Friday's and the weekend's), noted once each, carried from Friday into the weekend,
  // and on Sunday put to Tally's face at a mark. Each answer is almost true. None of them is the answer.
  SC.RUMOURS = [
    { id: 'names', short: 'HE STANDS IN THE RAIN WRITING DOWN NAMES.', note: 'He writes down names, in the rain. Whose, nobody asks.', label: '"Names, in the rain."',
      put: 'They say you stand out in the rain writing down names.', ans: [['clerk', 'I write down what is owed, Mr. Calloway, and names are owed. Yours was in the book long before you were born.'], ['clerk', 'That is not a threat. It is bookkeeping.']] },
    { id: 'bank', short: 'A BANK. "THE KIND WITHOUT A DOOR."', note: 'A bank, the kind without a door.', label: '"A bank without a door."',
      put: 'A bank, they say. The kind without a door.', ans: [['clerk', 'Every account on this street is in arrears, and I am the clerk who keeps the columns.'], ['clerk', 'As for the door: banks have doors so that people may leave.']] },
    { id: 'judge', short: 'A JUDGE WHO HANGS PEOPLE IN HIS SLEEP.', note: 'A judge who hangs people in his sleep.', label: '"A judge."',
      put: 'A judge. One who hangs people in his sleep.', ans: [['clerk', 'I have stood in a great many courts, Mr. Calloway. Not once has anyone asked me to sit down.'], ['clerk', 'And nobody hangs. They are simply written off.']] },
    { id: 'captain', short: 'A SHIP\'S CAPTAIN. THE SHIP NEVER DOCKS.', note: 'A ship\'s captain, whose ship never docks.', label: '"A captain whose ship never docks."',
      put: 'A ship\'s captain, whose ship never docks.', ans: [['clerk', 'There is a ship. On foggy nights you can see her from the ferry landing. She flies no flag.'], ['clerk', 'She does not need one. Everyone aboard knows where she is going.']] },
    { id: 'devil', short: 'THE DEVIL, SAYS IDA KRUPA.', note: 'The devil, says Ida Krupa. (Ida says that about the trams.)', label: '"The devil."',
      put: 'Ida Krupa says you work for the devil.', ans: [['clerk', 'People like a devil. It saves them the trouble of reading the small print.'], ['clerk', 'No, Mr. Calloway. The devil would never keep such tidy books.']] },
    { id: 'woman', short: 'A WOMAN. OLD MONEY, UP A HILL THE CITY HASN\'T GOT.', note: 'A woman. Old money, up a hill this city hasn\'t got.', label: '"A woman on a hill."',
      put: 'A woman. Old money, up a hill this city hasn\'t got.', ans: [['clerk', '...'], ['clerk', 'Who told you about her?'], ['hero', 'The street.'], ['clerk', 'The street should mind its tongue. There is no hill, Mr. Calloway. Say it.'], ['hero', '...There\'s no hill.'], ['clerk', 'Good.']] },
    { id: 'nobody', short: 'NOBODY. HE\'S THE BOSS, AND PRETENDS HE ISN\'T.', note: 'Nobody. He is the boss, and likes to pretend he isn\'t.', label: '"Nobody."',
      put: 'And some say nobody. That you\'re the boss, and you like to pretend you\'re not.', ans: [['clerk', 'Nobody. How flattering.'], ['clerk', 'I am paid, Mr. Calloway. Every week, in a currency you would not care for. Nobody has never paid anybody.']] }];
  SC.rumoursKnown = fl => SC.RUMOURS.filter(r => fl['rum_' + r.id]);
  SC.noteRumour = function (fl, ids, delay) {
    [].concat(ids || []).forEach(id => { if (fl['rum_' + id]) return; fl['rum_' + id] = 1; const r = SC.RUMOURS.find(q => q.id === id), n = SC.rumoursKnown(fl).length;
      SC.after(delay || 0, () => U.toast('*WHO DOES TALLY WORK FOR?* ' + r.short + ' (' + n + ' OF ' + SC.RUMOURS.length + ')', 3.6)); });
  };

  /* ======================= FRIDAY'S STREET: night people, Mr. Tally's wagers, Brother Cask's collectors ======================= */
  /* A few of the living are out in the rain. They heard the shots behind the Lethe, and they are talking about the
     dead courier, who walks right past them. What they say follows the night; now and then Dez answers. */
  const FSPOTS = [
    { id: 'lethe', at: [[-12.0, 15.9], [-10.9, 16.4]], kinds: ['civ0', 'civ3'], when: () => F.e_alley },
    { id: 'pier', at: [[31.4, 16.4], [32.5, 16.8]], kinds: ['civ4', 'civ1'], when: () => F.e_street },
    { id: 'south', at: [[28.6, 7.9], [29.7, 8.4]], kinds: ['civ2', 'civ5'], when: () => F.e_street },
    { id: 'yard', at: [[12.4, 2.0], [13.6, 2.3]], kinds: ['civ1', 'civ0'], when: () => F.e_yard }];
  const FTALK = {
    lethe: [
      { id: 'shots', when: () => true, lines: [[0, 'Three shots, out back of the Lethe. Then nothing.'], [1, 'Somebody said it was the courier. Calloway.'], [0, 'Dez Calloway? He owes me two dollars.'], ['D', 'One dollar fifty.']] },
      { id: 'ledger', rum: 'names', when: () => true, lines: [[0, 'There\'s a little man in a bowler hat out in this rain, writing in a book.'], [1, 'Writing what?'], [0, 'Names, I think. I didn\'t ask whose.']] },
      { id: 'blood', when: () => true, lines: [[0, 'They found the blood in the alley. No body. Just the blood, in the shape of a man.'], [1, 'Then where\'s the man?'], [0, 'Walking around somewhere, the way my luck runs.']] },
      { id: 'bike', when: () => F.clue_bike, lines: [[0, 'Somebody gutted a bicycle in the middle of Ferry Street.'], [1, 'Calloway\'s. He loved that bike more than people.'], ['D', 'The bike never shot me.']] },
      { id: 'chase', when: () => F.e_street, lines: [[0, 'Did you see that fella go up the fire escape like his coat was on fire?'], [1, 'Which one?'], [0, 'The one doing the chasing. Pale as milk. Never even breathed hard.']] },
      { id: 'cask', when: () => F.coll_done, lines: [[0, 'Brother Cask\'s lot got thrown off the west end of the street.'], [1, 'By who?'], [0, 'By the dead courier, if you believe Ida. Ida also believes in mermaids.']] }],
    pier: [
      { id: 'landing', when: () => !F.e_pier, lines: [[0, 'The ferry landing\'s all lit up.'], [1, 'No ferry\'s run in nine years.'], [0, 'Then who\'s waiting for one?']] },
      { id: 'splash', when: () => F.e_pier, lines: [[0, 'There was shouting down at the landing. Then a splash. Then nothing.'], [1, 'Funny night. Everything ends in nothing.']] },
      { id: 'captain', rum: 'captain', when: () => F.e_pier, lines: [[0, 'The man with the ledger keeps the books for a ship\'s captain. A ship that never docks.'], [1, 'Nothing\'s come up this river since the war.'], [0, 'That\'s the one.']] },
      { id: 'funeral', when: () => true, lines: [[0, 'Somebody ought to pass the hat for Calloway\'s funeral.'], [1, 'Calloway\'d want it spent on drink.'], ['D', 'Calloway would.']] },
      { id: 'trucks', when: () => F.e_pier, lines: [[0, 'Deacon Voss\'s trucks have been in and out of Gantry Wharf all week. Refrigerated.'], [1, 'In November?'], [0, 'That\'s what I said. Then I stopped saying it.']] },
      { id: 'red', when: () => F.seen_red, lines: [[0, 'There\'s a woman in a red coat up on the Meridian roof.'], [1, 'In this rain?'], [0, 'Every night this week. Watching the river. Or watching for somebody.']] }],
    south: [
      { id: 'sunday', when: () => true, lines: [[0, 'My grandmother says when you\'re shot on a Friday, you get till Sunday to settle up.'], [1, 'Settle up with who?'], [0, 'She never said. She just crossed herself and turned the radio up.']] },
      { id: 'devil', rum: 'devil', when: () => F.e_pier, lines: [[0, 'Ida says the bowler hat man works for the devil.'], [1, 'Ida\'s said that about her landlord for thirty years.'], [0, 'And her landlord burned to death in his bed.'], [1, '...Ida says a lot of things.']] },
      { id: 'police', when: () => true, lines: [[0, 'Police won\'t come down Ferry Street after midnight.'], [1, 'Police won\'t come down Ferry Street at noon.']] },
      { id: 'masks', when: () => F.e_yard, lines: [[0, 'The dockers say the wharf\'s full of crates. White masks packed in straw, like eggs.'], [1, 'Who needs that many masks?'], [0, 'Somebody with a lot of faces to hide.']] },
      { id: 'ruth', when: () => F.ruth_done, lines: [[0, 'Old Ruth\'s light came on, up on the roof. First time since Ezra drowned.'], [1, 'Ruth\'s been dead three years.'], [0, '...I know.']] },
      { id: 'timed', when: () => F.fw_1 || F.fw_2 || F.fw_3, lines: [[0, 'I saw the courier fight five of them by the landing while the bowler hat man held a stopwatch.'], [1, 'Who won?'], [0, 'The bowler hat man. They always do.']] }],
    yard: [
      { id: 'shift', when: () => true, lines: [[0, 'Shift starts at two and the foreman\'s gone.'], [1, 'Foreman\'s always gone.'], [0, 'Not like this. His coat\'s still on the hook.']] },
      { id: 'cold', when: () => true, lines: [[0, 'Don\'t go near the cold store. You can hear them in there.'], [1, 'Hear who?'], [0, 'That\'s what I\'m asking you.']] },
      { id: 'overtime', when: () => true, lines: [[0, 'They say Calloway did all this.'], [1, 'Calloway\'s dead.'], [0, 'Then the dead are working a lot of overtime.'], ['D', 'Time and a half.']] }]
  };
  // somebody standing in the street: a pose, a box to bump into, and (if alive) breath in the cold
  function figure(kind, x, z, yaw, pose, alive) {
    const m = SC.makeHumanoid(kind); G.scene.add(m.group); m.group.position.set(x, 0, z); m.group.rotation.y = yaw; m.group.visible = false;
    const p = { m, x, z, yaw, pose, t: Math.random() * 10, on: false, look: false, sol: W.solid(x - 0.3, z - 0.3, x + 0.3, z + 0.3, 0, 1.8, { cam: false }) }; p.sol.on = false;
    W.dyn.push((t, dt) => {
      if (SC.story !== S || W.areaId !== 'block') p.on = false;   // Friday's people stay on Friday's street
      m.group.visible = p.on; p.sol.on = p.on; if (!p.on || G.camera.position.distanceToSquared(m.group.position) > 1700) return;
      p.t += dt; const d = SC.dist2(pl.pos.x, pl.pos.z, x, z);
      if (p.look && d < 7 && Math.abs(pl.pos.y) < 2.2) m.anim.lookAt(pl.pos.x, pl.pos.y + 1.6, pl.pos.z, 0.9);
      m.anim.apply(p.pose(p.t), 6, Math.max(dt, 0.0001));
      if (!alive) return;
      p.br = (p.br || Math.random() * 3) - dt; if (p.br < 0 && d < 16) { p.br = 3 + Math.random(); const hp = m.bones.head.getWorldPosition(v3()); hp.x += Math.sin(yaw) * 0.22; hp.z += Math.cos(yaw) * 0.22; hp.y -= 0.02;
        G.fx.spawn({ tex: G.tex.puff, pos: hp, size: 0.12, grow: 0.42, life: 1.3, color: 0xdfe8ff, alpha: 0.5, vel: v3(Math.sin(yaw) * 0.25, 0.22, Math.cos(yaw) * 0.25), hold: 0.2 }); }
    });
    return p;
  }
  const fpairs = S.fpairs = [];
  function buildStreet() {
    FSPOTS.forEach(sp => {
      const [a, b] = sp.at, pr = { sp, ready: true, mx: (a[0] + b[0]) / 2, mz: (a[1] + b[1]) / 2, busy: false };
      pr.ps = sp.at.map((q, i) => { const o = sp.at[1 - i]; return figure(sp.kinds[i], q[0], q[1], Math.atan2(o[0] - q[0], o[1] - q[1]), t => (pr.busy || pr.next) ? P.talk(t + i * 1.3) : P.idle(t + i), true); });
      fpairs.push(pr);
    });
    // the Lethe's trio, through the front door and the side door
    const fri = () => SC.story === S && W.areaId === 'block' && !S.pro;
    SC.audio.emit = [{ x: -6, y: 0, z: 18.4, kind: 'bar', r: 15, when: fri }, { x: -3.4, y: 0, z: 27.6, kind: 'bar', r: 9, when: fri }];
    COLL.forEach((c, i) => { collP.push(figure(c[2], c[0], c[1], Math.atan2(-36 - c[0], 15 - c[1]), t => P.lurk(t + i), false)); });
  }
  function nextTalk(pr) { return FTALK[pr.sp.id].find(c => c.when() && !F['fh_' + c.id]); }
  function streetTick() {
    const live = SC.state === 'play' && !S.pro && !F.boss;
    for (const pr of fpairs) {
      const on = live && !!pr.sp.when(); pr.ps.forEach(p => { p.on = on; }); if (!on) continue;
      pr.next = nextTalk(pr); const d = SC.dist2(pl.pos.x, pl.pos.z, pr.mx, pr.mz);
      if (d > 12) pr.ready = true;
      if (!pr.ready || !pr.next || d > 5.5 || pl.pos.y > 2 || !pl.control || S.enc || S.runner || S.wager || U.blocking()) continue;
      const c = pr.next; pr.ready = false; pr.busy = true; F['fh_' + c.id] = 1; save();
      const list = c.lines.map(l => l[0] === 'D' ? { text: l[1], dur: 2.4, voice: 'dez' } : { text: l[1], dur: Math.min(4.2, 1.6 + l[1].length * 0.035), who: { pos: v3(pr.ps[l[0]].x, 0, pr.ps[l[0]].z), h: 1.75, civ: true }, voice: pr.sp.kinds[l[0]] + pr.sp.id });
      // when Dez answers, they turn and look at him, and do not much like what they see
      if (c.lines.some(l => l[0] === 'D')) SC.after(list.slice(0, -1).reduce((s, b) => s + b.dur, 0), () => pr.ps.forEach(p => { p.look = true; }));
      SC.after(list.reduce((s, b) => s + b.dur, 0) + 1.5, () => { pr.busy = false; pr.ps.forEach(p => { p.look = false; }); });
      if (c.rum) SC.noteRumour(F, c.rum, list.reduce((s, b) => s + b.dur, 0)); save();
      U.barks(list); return;
    }
    const cl = live && F.e_street && !F.coll_done && !S.enc; collP.forEach(p => { p.on = cl; });
  }

  /* Mr. Tally keeps a book of wagers at the marks: he names the terms, Dez fights, he pays if they are met. */
  const FWAGERS = [
    { id: 1, name: 'A STEADY HAND', terms: 'Five of them, and your power stays in your pocket.', prize: 30, again: 10, waves: [['hollow', 'hollow', 'knifer', 'hollow', 'hollow']], nopow: true },
    { id: 2, name: 'THE QUICK AND THE DEAD', terms: 'Five of them, in forty-five seconds by my watch.', prize: 45, again: 15, waves: [['hollow', 'knifer', 'caller', 'hollow', 'bruiser']], limit: 45 },
    { id: 3, name: 'DOUBLE OR NOTHING', terms: 'Two waves in ninety seconds, and your second chance stays in your pocket.', prize: 'favour', again: 25, waves: [['hollow', 'knifer', 'hollow', 'caller'], ['bruiser', 'knifer', 'hollow', 'knifer']], limit: 90, keep: true }];
  const FWARENA = { landing: [34.4, 7.7, 49.4, 16.5], roof: [-30.4, -15.4, -8.4, 4.4] };
  S.fwagers = FWAGERS;
  function wagersHere(id) { return F.e_street && FWARENA[id] && (id !== 'roof' || !F.sky); }
  function openFWagers(back) {
    const avail = FWAGERS.filter(w => w.id === 1 || F['fw_' + (w.id - 1)]);
    U.say([{ who: 'clerk', text: F.fw_seen ? 'Another wager, Mr. Calloway?' : 'I keep a small book on the side, Mr. Calloway. Wagers. I name the terms; if you meet them, I pay. If you do not, I simply write it down. Dead men are such reliable debtors.', fn: () => { F.fw_seen = 1; },
      choices: avail.map(w => ({ label: (F['fw_' + w.id] ? '(Won) ' : '') + w.name + ': ' + w.terms, fn: () => { S.wagerPick = w; } })).concat([{ label: '"Not tonight."', back: true, fn: () => { S.wagerPick = null; } }]) }], () => {
      const w = S.wagerPick; S.wagerPick = null; if (!w) { back(); return; } startWager(w);
    });
  }
  function startWager(w) {
    hideClerk(); pl.control = true; pl.hp = pl.maxHp(); pl.chance = 1;
    const A = FWARENA[S.cp] || [pl.pos.x - 8, pl.pos.z - 6, pl.pos.x + 8, pl.pos.z + 6];
    const tx = SC.clamp(pl.pos.x - 3.2, A[0] + 1, A[2] - 1), tz = SC.clamp(pl.pos.z + 2.4, A[1] + 1, A[3] - 1);
    showClerk(tx, pl.pos.y, tz, Math.atan2(pl.pos.x - tx, pl.pos.z - tz));
    const spots = n => { const out = []; for (let k = 0; out.length < n && k < 120; k++) { const a = Math.random() * Math.PI * 2, r = 4.5 + Math.random() * 3.5, x = pl.pos.x + Math.sin(a) * r, z = pl.pos.z + Math.cos(a) * r;
      if (x < A[0] + 0.6 || x > A[2] - 0.6 || z < A[1] + 0.6 || z > A[3] - 0.6 || W.inSolid(x, pl.pos.y + 1, z, 0.5) || Math.abs(W.ground(x, z, pl.pos.y + 0.5) - pl.pos.y) > 0.3) continue; out.push([x, z]); } return out; };
    ENC.wager = { id: 'wager', arena: A, floor: pl.pos.y, waves: w.waves.map(list => { const p = spots(list.length), f = p[0] || [pl.pos.x + 4, pl.pos.z]; return list.map((k, i) => [k, (p[i] || f)[0], (p[i] || f)[1]]); }) };
    S.wager = { w, t: 0, hp0: pl.hp, pw0: pl.stats.powers || 0 }; SC.audio.sfx('clue');
    U.toast('*' + w.name + '.* ' + w.terms.toUpperCase(), 3.6); startEnc('wager');
  }
  function wagerTick(dt) {
    const g = S.wager; if (!g || !S.enc || S.enc.id !== 'wager') return; g.t += dt; const w = g.w;
    if ((g.t % 0.5) < dt) objective();
    const why = w.nopow && (pl.stats.powers || 0) > g.pw0 ? 'Your power, Mr. Calloway. The wager was a steady hand.' : w.limit && g.t > w.limit ? 'Time, Mr. Calloway. I make it ' + Math.floor(g.t) + ' seconds.' : w.keep && pl.chance < 1 ? 'You spent your second chance. The wager was that you would not.' : null;
    if (why) wagerOver(false, why);
  }
  function wagerOver(won, why) {
    const g = S.wager; if (!g) return; S.wager = null;
    if (!won) { SC.enemies.slice().forEach(x => { if (x.enc === ENC.wager) { FX.ink(x.pos, 5, 1.1); x.remove(); } }); S.enc = null; SC.audio.sfx('deny'); U.barks([{ text: why.toUpperCase(), who: { pos: clerk.group.position, h: 1.9 }, dur: 3 }]); F.fw_lost = (F.fw_lost || 0) + 1; U.toast('*' + g.w.name + ': LOST.* NOTHING OWED. TRY AGAIN AT THE MARK.', 3.4); }
    else {
      const w = g.w, first = !F['fw_' + w.id]; F['fw_' + w.id] = 1; const pay = first ? w.prize : w.again; let what;
      if (pay === 'favour') { const u = ['hp', 'dmg', 'well', 'word'].find(id => SC.up[id] < SC.UPGRADES.find(q => q.id === id).max); if (u) { SC.up[u]++; if (u === 'hp') pl.hp = pl.maxHp(); what = SC.UPGRADES.find(q => q.id === u).name + ', ON THE HOUSE'; } else { pl.scrip += 120; what = '120 SCRIP'; } }
      else { pl.scrip += pay; what = pay + ' SCRIP'; }
      SC.audio.sfx('path'); U.barks([{ text: SC.pick(['PAID IN FULL, MR. CALLOWAY.', 'I DO SO ENJOY BEING WRONG.', 'THE HOUSE PAYS. THIS ONCE.']), who: { pos: clerk.group.position, h: 1.9 }, dur: 2.6 }]);
      U.toast('*' + w.name + ': WON.* ' + what + '.', 3.6);
    }
    SC.after(2.6, hideClerk); save(); objective();
  }

  /* Brother Cask, one of Voss's collectors, and his crew hold the west end of Ferry Street round the fire drum.
     Walk up and it is a fight. They had the fire escape there pulled up; beaten, they leave it down: a way up to the
     west roofs, and Ruth's. */
  const COLL = [[-36.6, 12.6, 'bruiser'], [-34.2, 14.4, 'hollow'], [-37.9, 16.1, 'knifer'], [-33.6, 11.2, 'hollow'], [-38.2, 10.6, 'caller']];
  const collP = [];
  function collTick() {
    if (!F.e_street || F.coll_done || S.enc || S.runner || S.wager || !pl.control || pl.pos.y > 1.5) return;
    if (pl.pos.x > -27 || SC.dist2(pl.pos.x, pl.pos.z, -36, 13) > 9.5) return;
    F.coll_seen = 1; U.barks([{ text: 'BROTHER CASK COLLECTS ON THIS STREET, COURIER.', who: { pos: v3(collP[0].x, 0, collP[0].z), h: 2.3 }, dur: 2.6 }, { text: 'I\'VE ALREADY BEEN COLLECTED.', dur: 2.2 }]);
    collP.forEach(p => { FX.ink(v3(p.x, 0, p.z), 3, 0.9); p.on = false; });
    ENC.coll = { id: 'coll', arena: [-39.6, 7.3, -20, 17.5], floor: 0, waves: [[['hollow', -34.2, 14.4], ['hollow', -33.6, 11.2], ['caller', -38.2, 10.6], ['knifer', -37.9, 16.1]], [['bruiser', -36.6, 12.6], ['knifer', -27, 9], ['hollow', -27, 16], ['hollow', -38.4, 8.6]]] };
    startEnc('coll');
  }

  S.title = function () {
    SC.state = 'title'; U.showHud(false); SC.clearEnemies(); clerk.group.visible = false; W.setVan(false);
    pl.control = false; pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 6; pl.place(0.6, 0, 12.5, -0.55);
    cam.move(v3(-3.4, 0.7, 17), v3(-1.9, 1.45, 12.5), v3(-2.2, 1.0, 17.6), v3(-1.7, 1.5, 12.5), 40, 46);
    // one game: New Game starts Friday and clears the weekend; Continue goes to whichever night you were in
    const weekend = SC.savedAct() === 'weekend';
    U.title(S.hasSave() || weekend, () => { try { localStorage.removeItem('second-chance-p2-v1'); } catch (e) { /* no storage */ } if (SC.ownNewGame) SC.ownNewGame(); SC.setAct('friday'); S.newGame(); },
      () => { if (weekend) SC.toAct('weekend', 'load'); else S.load(); }, { other: { label: 'CHAPTERS', go: () => SC.openChapters(S.title) } });
  };
  S.newGame = function () {
    S.wipe(); W.reset(); W.setVan(false); SC.clearEnemies(); SC.echo.stop(); S.runner = null; S.duel = null; coach(null); SC.combat.passive = false; timers.length = 0; Object.keys(SC.up).forEach(k => { SC.up[k] = 0; }); pl.scrip = 0; S.done = false; S.bossDown = false; U.boss(null); cam.lock = null;
    Object.keys(pl.stats).forEach(k => { pl.stats[k] = 0; });
    S.wager = null; F = SC.flags = {}; S.cp = 'alley'; S.time = 0; S.enc = null; pl.path = null; pl.rank = 1; pl.echoes = 0; pl.hp = pl.maxHp(); pl.meter = 0; pl.chance = 1;
    pl.model.setGlow(0xf6f2e6, '#f6f2e6'); SC.state = 'play'; U.showHud(false);
    if (SC.prologue && !S.noPrologue) SC.prologue.start(); else SC.cine('fri.open', intro, { keep: true });   // the afternoon first (prologue.js), then 11:31
  };
  S.load = function () {
    const d = read(); if (!d || !d.flags || !d.flags.intro) { S.newGame(); return; }
    document.getElementById('toast').classList.remove('on');
    SC.state = 'play'; F = SC.flags = d.flags || {}; S.cp = d.cp || 'alley'; S.time = SC.num(d.time, 0, 1e7, 0); S.enc = null; S.wager = null; if (U.boss) U.boss(null); U.dropCivBarks(); timers.length = 0; SC.echo.stop(); pl.climbPh = 0;
    Object.keys(SC.up).forEach(k => { SC.up[k] = SC.upLevel(k, d.up && d.up[k]); }); pl.scrip = Math.max(0, Math.floor(+d.scrip || 0)); W.reset();
    SC.clearEnemies(); U.boss(null); cam.lock = null; S.bossDown = false; S.duel = null; coach(null); SC.combat.passive = false; SC.time.hitstop = 0; SC.time.slowT = 0;
    if (d.stats) Object.assign(pl.stats, d.stats);
    pl.rank = Math.round(SC.num(d.rank, 1, 2, 1)); pl.echoes = Math.floor(SC.num(d.echoes, 0, 99, 0)); pl.hp = pl.maxHp(); pl.chance = 1; pl.meter = d.path ? 68 : 0; pl.inv = 0; pl.lift = 0; pl.revived = false; pl.faceOverride = null;
    if (d.path && !SC.PATHS[d.path]) d.path = 'ember';   // a save from something else, or damaged
    if (d.path) pl.setPath(d.path); else { pl.path = null; pl.model.setGlow(0xf6f2e6, '#f6f2e6'); }
    ['gate', 'hatch'].forEach(k => { if (F[k]) W.openDoor(k, true); }); if (F.sky) W.breakSkylight(true); W.setVan(!!F.intro);
    if (!F.intro) { intro(); return; }
    if (F.boss && SC.toAct) { SC.toAct('weekend', 'new'); return; }   // Friday was won: whatever closed the game after that, the night leads on to Saturday
    const c = CROSS[S.cp] || CROSS.alley; pl.place(c.x, c.y, c.z + 0.01, c.yaw); pl.setState('idle'); pl.control = true; pl.model.group.visible = true;
    cam.mode = 'follow'; cam.snapBehind(c.yaw); SC.emit('letterbox', false); U.showHud(true); objective();
    if (F.path && !F.e_alley) SC.after(0.8, () => startEnc('alley'));
    if (F.chase) { F.chase = 0; save(); objective(); }
    if (S.red) { S.red.staged = false; S.red.leaving = 0; S.red.k = 0; }
    if (F.sky_seen && !F.boss) spawnVoss();
  };

  S.update = function (dt, rdt) {
    SC.echo.update(dt);
    for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= rdt; if (timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
    if (SC.state !== 'play') return;
    if (SC.prologue && SC.prologue.on) { SC.prologue.update(dt, rdt); hints(rdt); return; }   // the afternoon before: its own rules
    if (pl.control) S.time += rdt;
    proUpdate(dt); coachUpdate(rdt); S.ct = (S.ct || 0) + rdt; if (S.ct > 0.4) { S.ct = 0; callouts(); } hints(rdt);
    S.vt = (S.vt || 0) + rdt;
    if (S.vt > 0.5) { S.vt = 0; const d = S.districtAt(pl.pos.x, pl.pos.y, pl.pos.z);
      if (d && !F['v_' + d.id]) { F['v_' + d.id] = 1; if (S.time > 20 && pl.control) U.place(d.name);
        if (d.id === 'landing' && F.e_street) S.chapter(2, 0.8); if (d.id === 'hideout') S.chapter(3, 0.8); objective(); }
      if (F.clue_manifest && !F.e_yard && !S.enc) S.goal = quayGoal(); if (F.clue_otis && !F.e_street && !S.enc) S.goal = letheGoal(); else if (F.e_street && !S.enc && !F.chase && S.baseGoal && !(F.clue_manifest && !F.e_yard)) S.goal = friRoute(S.baseGoal); SC.audio.inside = W.inLethe(pl.pos.x, pl.pos.y, pl.pos.z); }
    updateEnc(dt); wagerTick(rdt); S.stt = (S.stt || 0) + rdt; if (S.stt > 0.25) { S.stt = 0; streetTick(); } collTick();
    if (!pl.control || S.enc || pl.state === 'dead') return;
    const x = pl.pos.x, y = pl.pos.y, z = pl.pos.z;
    if (F.e_alley && !F.e_street && z < 17.7 && y < 1) startChase();
    else if (F.e_pier && !F.e_yard && x > 8 && x < 30.5 && z < 2.6 && z > -19 && y < 1) startEnc('yard');
    else if (F.e_yard && !F.e_top && y > 10.6 && x > 0.4 && x < 31 && z < -23 && z > -45) startEnc('top');
    else if (F.e_top && !F.e_roof && y > 8.7 && y < 10 && z < -23.6 && x < -11.5 && x > -31) startEnc('roof');
    if (F.e_street && !F.chase && !F.e_pier && x > 57.5 && z > 10 && z < 14 && y < 1) startEnc('pier');
    if (F.e_roof && !F.sky_seen && y > 8.2 && y < 9.4 && W.inside(x, z) && z > -17.5 && pl.onGround) lookDown();
    if (F.clue_docket && !F.nell_talk && !F.bossIntro && SC.dist2(x, z, -28, -9.6) > 4.5 && !U.blocking()) confront();
    if (!F.call_bridge && x > -10 && x < -2 && y > 8.4 && z < -32 && z > -36.5) S.call('bridge');
    if (F.sky && !F.boss && !S.bossDown && y < 1.2 && W.inside(x, z) && x > -21.6 && pl.onGround) bossIntro();
  };
})();
