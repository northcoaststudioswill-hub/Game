'use strict';
// Starhaven (3D): the prologue. Hollowmere at dusk, the Winter Wood, the low star, the word on her palm, and the
// white Stair coming down to the well before dawn. The lines are the 2D game's where the moment is the same.
// The story owns the camera only for its big moments; everything else happens while you walk about.
(function (S) {
  const St = S.story = { busy: false, step: 'home', seen: { hollowmere: 1 } };
  const U = () => S.ui, A = () => S.actors, F = S.flags;
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const wait = s => new Promise(r => { const end = () => S.paused ? setTimeout(end, 120) : r(); setTimeout(end, s * 1000 / (S.test && S.test.fast ? 8 : 1)); });   // (the story waits out a pause)
  // every spoken line gets a shot of whoever is speaking (see director.js). A talk she walks up to is directed from its first
  // word to its last; in a scene, each run of lines is, and the scene's own shot comes back when the words stop. A passing
  // remark, or a line or two while she is still in the middle of something, is left to the camera that follows her.
  // (keep: the scene's own picture stays up while they talk, because the picture is what they are talking about)
  async function lines(list, keep) {
    S.broll.end(); S.broll.hold = !!keep || !!S.broll.still; U().warm(new Set(list.map(q => q[0])));
    const Dr = S.director, talk = St.convoWith, spoken = list.filter(q => q[0] !== 'narr'), shoot = !keep && St.busy && S.cam.mode !== 'flight' && (talk ? true : S.cam.mode === 'cine' ? spoken.length > 0 : spoken.length > 1 && spoken.some(q => q[0] !== 'wren'));
    if (shoot && !Dr.on()) { Dr.begin(talk ? 'talk' : 'scene', talk); if (talk) { const p = A().player; if (Math.hypot(talk.pos.x - p.pos.x, talk.pos.z - p.pos.z) > 0.3) p.yaw = Math.atan2(talk.pos.x - p.pos.x, talk.pos.z - p.pos.z); } }   // she faces whom she is talking to
    for (const [who, text, ex] of list) { if (who !== 'narr') { S.broll.end(); if (shoot) Dr.line(who, text, ex || U().guessExpr(text)); } await U().say(who, text, ex); }   // (the storyteller has pictures of his own)
    if (shoot) { S.broll.end(); Dr.rest(); } S.broll.hold = false;
  }
  async function run(fn) { if (St.busy) return; St.busy = true; S.ui.syncTalk(); const p = A().player; p.control = false; p.vx = p.vz = 0; S.ui.prompt(null); try { await fn(); } finally { S.broll.end(true); S.director.end(0.7); if (S.cam.mode === 'follow') S.ui.cine(false); St.convoWith = null; S.input.hush(0.45); p.control = true; St.busy = false; S.ui.syncTalk(); for (const q of [p, ...A().npcs]) { q.fig.anim.storyExpr = null; q.fig.anim.lookAt = null; } S.ui.lastSpeaker = null; } }   // faces relax when the scene ends

  // ---- the cast, where they stand at dusk
  St.setup = function (lite) {   // lite: a part set far from Hollowmere, where none of these people or animals are
    const a = A(); if (lite) { St.things = []; return; }
    a.addNpc('nessa', 'nessa', -10.9, 8.0, 1.5, { talk: talkNessa });     // either side of their door, facing out into the square
    a.addNpc('lissa', 'lissa', -11.3, 10.7, 1.8, { talk: talkLissa });
    a.addNpc('corvin', 'corvin', 9.2, -9.2, 0.6, { talk: talkCorvin });
    a.addNpc('folk2', 'folk2', 2.2, 2.4, -2.4, { talk: talkMara, over: { idle: 'sweep', broom: true } });                         // Mara sweeps the snow off the well's step
    a.addNpc('folk1', 'folk1', -9.5, -8, 1.2, { talk: talkTam, over: { carry: true }, patrol: [[-9.5, -8], [-11.6, -9.2], [-6.4, -5.2]] });   // Tam carries in firewood
    a.addNpc('folk4', 'folk4', 6, 5.5, -1.8, { talk: talkPip, over: { idle: 'snowball' } }).throwAt = v3(7.8, 1.2, 8.2);          // Pip pelts the snowman
    a.addNpc('folk3', 'folk3', 15, 7, -2.4, { talk: talkHob });
    for (let i = 0; i < 2; i++) a.addWolf(80 + i * 3, -4 + i * 8);
    a.makeStar(114, 0);
    { const D = S.world.den, x = D.x + Math.sin(D.r) * 6, z = D.z + Math.cos(D.r) * 6;   // the alpha, asleep at the mouth of its den
      a.addWolf(x, z, { boss: true, size: 1.6, hp: 16, yaw: D.r, fur: '#c4c8da', furD: '#8a90a8', furL: '#f4f6ff', mane: true, scar: true, name: 'THE PALE ALPHA' }); }
    a.knot = { pos: S.world.fallTree.knotPos, isMark: true, aimY: 0, h: 0.3 };   // the ice on the line holding the dead pine: something to lock onto
    St.things = [
      { id: 'stone', x: 21, z: -4.5, r: 2.4, label: 'READ the Accord stone', fn: readStone },
      { id: 'dig', x: 86, z: -22, r: 4, label: 'LOOK at the old dig', fn: lookDig },
      { id: 'nail', x: -12.2, z: 11.5, r: 2.2, label: 'LOOK by the door', fn: lookNail },
      ...S.world.snares.map(s => ({ id: s.id, x: s.x, z: s.z, r: 2.3, label: 'CHECK the snare', fn: () => checkSnare(s) })),
      { id: 'satchel', x: S.world.den.sx, z: S.world.den.sz, r: 2.2, label: 'OPEN the satchel', fn: openSatchel, hidden: true },
      ...S.world.names.map((n, i) => ({ id: n.id, x: n.x, z: n.z, r: 2.2, label: 'READ the worn stone', fn: t => readName(t, n, i) })),
      ...northThings(),
    ];
  };

  // ---- the north of the wood: nothing she must do there. Father's hut, the tarn, the cairn, the fall, the ridge: six
  // things to stand in front of, each a little of who her family were; seen all six, she is whole again (her hearts).
  const NORTH = {
    door: ['LOOK at the hut door', [['narr', 'Father\'s hut. Notches cut in the doorpost, three ladders of them: N, L, W. Nessa\'s stops at twelve; she said she was too old to be measured against a door.'], ['narr', 'Wren\'s goes on four notches past Lissa\'s. The top one is two winters old. Nobody has cut one since.'], ['wren', 'I\'m taller than that now. Not by much.', 'sad']]],
    block: ['LOOK at the chopping block', [['narr', 'The axe is still in the block, where he left it meaning to come back to it. The haft has gone grey. The snow on the woodpile has never been disturbed.'], ['wren', 'He always said: never leave an edge in the wood. Then he left it in the wood.']]],
    hole: ['LOOK at the fishing hole', [['narr', 'A hole cut in the ice, skinned over thin, and a stool beside it. He would sit here a whole afternoon and catch nothing and call it a good day.'], ['narr', 'Under the ice something silver turns over, slowly, and is gone.']]],
    boat: ['LOOK at the boat in the ice', [['narr', 'The little boat, caught where it was tied when the tarn froze. LISSA is painted on the bow in a child\'s hand, and under it, smaller and much neater: "and Wren".'], ['wren', 'I painted that. I was six. I wasn\'t asked.', 'smile']]],
    cairn: ['LOOK at the cairn', [['narr', 'Five stones, set one on another with great care, on the islet where nothing else stands but a dead birch. No name on it. There does not need to be.'], ['narr', 'Mother liked it here in summer. He built it the first winter without her, and he walked out over the ice every year to set the top stone straight.'], ['narr', 'It has slipped. Wren sets it straight.']]],
    fall: ['LOOK at the frozen fall', [['narr', 'The creek, stopped halfway down the rock: a whole waterfall holding its breath, blue all the way through. In spring it lets go at once, and they can hear it from the village.'], ['wren', 'I\'ve tried to paint this four times. It never looks cold enough.']]] };
  function northThings() { const Nn = S.north, out = Object.keys(NORTH).map(k => ({ id: 'north-' + k, x: Nn.SPOTS[k][0] + (k === 'cairn' ? 0.9 : k === 'boat' ? -1.6 : 0), z: Nn.SPOTS[k][1] + (k === 'fall' ? -1.2 : k === 'hole' ? -0.9 : k === 'block' ? 0.8 : 0), r: 2.3, label: NORTH[k][0], fn: () => northLook(k) }));
    out.push({ id: 'north-ridge', x: Nn.SPOTS.ridge[0], z: Nn.SPOTS.ridge[1], r: 2.6, label: 'LOOK out from the ridge', fn: () => northLook('ridge') }); return out; }
  async function northLook(k) {
    St.northSeen = St.northSeen || {}; const first = !St.northSeen[k];
    if (k === 'ridge') { const R = S.world.RIDGE, y = S.world.height(R.x, R.z); S.ui.cine(true); S.cam.cine(v3(R.x - 2, y + 4.6, R.z - 3), v3(70, 0, 30), 52, (t, s) => { s.look.x = 70 - Math.min(t, 8) * 3; }); await wait(2.2);
      await lines([['narr', 'From up here the wood is small. The road is a thread; the creek a silver stitch across it. West, where the trees stop, the lamps of Hollowmere, few enough to count.'], ['narr', 'East, past everything, the Horizon: the wall of light the Houses hung between their world and hers. It does not flicker. It has never once flickered.'], ['wren', 'He used to bring us up here and say, that\'s all of it. Everything we have, you can see from one rock.', 'sad']]);
      S.cam.cine(v3(R.x - 4, y + 2.6, R.z + 4), v3(168, 14, 30), 46); await wait(2.4); S.ui.cine(false); S.cam.endCine(0.8); }
    else { await lines(NORTH[k][1]); if (k === 'cairn' && S.north.cairnGlow) { S.north.cairnGlow.material.opacity = 0.6; S.audio.sfx('chime'); } }
    St.northSeen[k] = 1; const n = Object.keys(St.northSeen).length; if (!first) return;
    if (n < 7) { S.ui.toast('The north wood: ' + n + ' of 7'); return; }
    const p = A().player; p.hp = S.T.hearts; S.ui.wings(); S.audio.sfx('chime'); await lines([['narr', 'She has walked all of it now, everything he had. It weighs less than she expected, and she is glad she carried it.']]); S.ui.tip('The north wood, all of it seen. She is whole again.', 4500);
  }

  // ---- what is close enough to talk to or look at
  St.patrolOK = () => ['home', 'wolves', 'hum', 'star', 'fallen', 'hub', 'tide', 'tideNight', 'tideAfter'].indexOf(St.step) >= 0 || St.step == null;
  St.nearest = function () {
    if (St.busy) return null; const p = A().player; let best = null, bd = 99;
    for (const n of A().npcs) { if (n.hidden || !n.talk || (n.lvl != null && n.lvl !== S.lib.lvl)) continue; const d = Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z); if (d < n.talkR && d < bd) { bd = d; best = { label: (n.nameIdx != null && St.carry && St.carry.has(n.nameIdx) ? 'GIVE back the name' : 'TALK to ' + (S.ui.NAMES[n.id] || S.ui.NAMES[n.look] || n.name || 'them')), fn: () => { if (S.cam.mode === 'follow') St.convoWith = n; return n.talk(n); } }; } }
    for (const t of St.things) { if (t.done || t.hidden || (t.lvl != null && t.lvl !== S.lib.lvl)) continue; const d = Math.hypot(t.x - p.pos.x, t.z - p.pos.z) + (t.weak ? 0.6 : 0), R = Math.max(t.r, 2.0); if (d < R + (t.weak ? 0.6 : 0) && d < bd)   /* never fiddly: anything to use reaches at least two metres */ { bd = d; best = { label: t.label, fn: () => { S.broll.about(t); return t.fn(t); } }; } }
    return best;
  };
  St.interact = function () { const n = St.nearest(); if (n) run(n.fn); };

  // ---------------------------------------------------------------- dusk in Hollowmere
  St.begin = async function () {
    S.gfx.setHour('dusk'); St.seen.hollowmere = 1;   // its name is shown once, when she can walk
    await run(async () => {
      S.ui.cine(true);
      S.cam.orbit(v3(-4, 2, 4), 26, 11, 0.06, 2.2, 44);
      await S.ui.fade(false);
      await lines([
        ['narr', 'Below, in Hollowmere: the last village before the Horizon, where the sky comes down to the ground. Deep winter.'],
        ['narr', 'Low stars drift down here in the coldest winters. A star\'s heart hardens into starstone, which sells for a season of bread. And the Accord forbids anyone to touch one.'],
      ]);
      S.cam.move(v3(-5.2, 2.4, 13.6), v3(-10.2, 1.4, 9.2), v3(-6.6, 1.9, 12.4), v3(-10.4, 1.35, 9.3), 6, 40);
      await lines([
        ['nessa', 'You\'re going out again? There\'s nothing left out there, Wren.'],
        ['wren', 'There\'s always something. You just have to go farther than everyone else.'],
        ['lissa', 'Bring back anything green? I found seeds in Mother\'s old trunk. When the thaw comes, I want to be ready.', 'joy'],
        ['wren', 'I\'ll bring back dinner. Seeds are your department.', 'smile'],
        ['nessa', 'Be back before dark. People have seen low stars in the trees again. Don\'t go near them. You know what the Accord says.', 'worry'],
        ['wren', 'I know what Corvin pays.'],
      ]);
      { const p = A().player; p.yaw = Math.atan2(16 - p.pos.x, -p.pos.z); p.vx = p.vz = 0; S.cam.snapBehind(); }   // she turns for the road, and the view is behind her when it is hers
      S.cam.endCine(0.9); S.ui.cine(false);
    });
    S.ui.area('HOLLOWMERE', 'The last village Below'); St.seen.hollowmere = 1; St.ready = true;
    S.ui.goal('Check the three snares in the Winter Wood, east past the Accord stone');
    if (!S.settings.hints) setTimeout(() => S.ui.tip('Walk with {move}; look round with {look}. {interact} to talk.'), 3600);   // the hint cards teach these one at a time; once is enough
  };

  async function talkNessa(n) {
    if (St.step === 'home') { await lines([['narr', 'Nessa is splitting the last of the firewood. She hasn\'t eaten today either. She thinks Wren hasn\'t noticed.'], ['nessa', 'I\'d go with you if I could shoot. If you see any deadfall out there, we\'re down to the chairs.']]);
      const c = await S.ui.choose(['"You\'d scare everything off with your opinions."', '"Eat something, Ness. I\'ll find more."', '"Then learn. I can\'t carry all three of us forever."']);
      if (c === 0) await lines([['nessa', 'Someone in this family has to have them.']]);
      else if (c === 1) { F.nessaEat = 1; await lines([['nessa', '...You first.'], ['narr', 'Neither of them moves. They\'ve been having this argument all winter.']]); }
      else { F.nessaHard = 1; await lines([['nessa', '...No. I don\'t suppose you can.'], ['narr', 'The axe comes down harder than it needs to.']]); }
      n.talk = async () => lines([['nessa', 'Go on, then. Before you lose the light.']]); }
    else await lines([['nessa', 'Back already? Is that good or bad?', 'worry'], ['wren', 'I\'m not done yet.']]);   // come home in the middle of it
  }
  async function talkLissa(n) {
    await lines([['lissa', 'Wren? When we have enough again... will you paint something on the wall? Like you used to, before.']]);
    const c = await S.ui.choose(['"Maybe in spring."', '"Paint doesn\'t feed anyone."', '"I don\'t paint anymore."']);
    if (c === 0) { F.paintPromise = 1; await lines([['lissa', 'I\'ll hold you to that. Spring always comes. That\'s the whole point of it.']]); }
    else if (c === 1) await lines([['lissa', 'Neither do I, and you keep me around.'], ['wren', 'Barely.'], ['narr', 'Lissa laughs. It\'s the first time in a week.']]);
    else await lines([['lissa', 'Oh.'], ['narr', 'Lissa goes back to sorting her seeds, smaller than she was a moment ago.']]);
    n.talk = async () => lines([['lissa', 'Anything green. Even a little. Even a weed.']]);
  }
  async function talkCorvin(n) {
    if (St.step === 'home') await lines([['corvin', 'Wren Hale. The ticket runs out at the new moon, you know. Mirror, clock, pot, your father\'s second bow.'], ['wren', 'I know what\'s on it, Corvin.'], ['corvin', 'Then you know what it costs. I don\'t make the prices. I only weigh things.']]);
    else await lines([['corvin', 'Go home, girl. It\'s late for wandering.']]);
  }
  async function talkMara() { await lines([['folk2', 'Cold enough to crack the well. My mother used to say the low stars come down when the sky gets lonely.'], ['wren', 'And what did she say about the Accord?'], ['folk2', 'That the sky keeps its accounts better than any merchant. Same as your father.']]); }
  async function talkTam() { await lines([['folk1', 'Wolves took two of Hob\'s goats last week. If you\'re going east, keep your knives where you can reach them.']]); }
  async function talkPip() { await lines([['folk4', 'Is it true the Horizon is a curtain? Could you walk through it? What\'s on the other side?'], ['wren', 'Lords and Ladies who never come down, and stay up all night. Go home, Pip.']]); }
  async function talkHob() { await lines([['folk3', 'If you see a light in the trees, Wren, you walk the other way. I mean it.']]); }
  async function readStone(t) {
    await lines([['narr', 'An Accord stone, older than the village: white stone that never takes the snow, a sun cut into one face and a moon into the other. Under the sun, worn almost smooth:'],
      ['narr', 'WHAT IS STRUCK FROM THE SKY IS PAID FOR WITH A NAME.'],
      ['wren', 'Father touched it for luck every time we went out. He said the sky keeps its accounts better than any merchant, and it never forgets a debt.']]);
    F.readStone = 1;
  }
  function resetBoss(q) { const D = S.world.den; q.aggro = false; q.state = 'sleep'; q.hp = q.maxHp; q.pos.set(D.x + Math.sin(D.r) * 6, 0, D.z + Math.cos(D.r) * 6); q.yaw = D.r; S.fx.unwarn(q); S.ui.boss(null); }
  // ---- Father's satchel, three winters under the snow at the wolves' door
  async function openSatchel(t) {
    t.done = true; S.audio.sfx('word'); S.world.den.satchel.visible = false;
    await S.ui.page('FATHER\'S SATCHEL', drawSatchel, 'His snare tally, in his square hand. A page folded small: "For Wren, when she can draw the bow to her cheek. Silver heads fly true to anything that shines." Wrapped in oilcloth: four arrowheads of pale silver.');
    await lines([['wren', 'You kept them for me. All this time, out here, you kept them.', 'tears'], ['narr', 'Silver arrowheads: an arrow loosed at full draw strikes far harder now.']]);
    F.silver = 1; S.ui.toast('Silver arrowheads: full-draw arrows strike far harder');
  }
  function drawSatchel(g, W, H) {   // the folded page and the four silver heads, drawn on the page
    g.fillStyle = '#e8d8b8'; g.fillRect(0, 0, W, H); const ink = '#3a2a1c'; g.lineCap = 'round'; g.lineJoin = 'round';
    g.save(); g.translate(W * 0.32, H * 0.5); g.rotate(-0.08); g.fillStyle = '#f4ead2'; g.strokeStyle = ink; g.lineWidth = 2.5; g.fillRect(-70, -90, 140, 180); g.strokeRect(-70, -90, 140, 180);
    g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); let x = -56; g.moveTo(x, -70 + i * 17); while (x < 50 - (i % 3) * 14) { x += 6 + (i * 7 + x) % 5; g.lineTo(x, -70 + i * 17 + ((x * 13) % 5) - 2); } g.stroke(); }
    g.restore();
    for (let i = 0; i < 4; i++) { g.save(); g.translate(W * 0.62 + i * 36, H * 0.5 + (i % 2) * 20); g.rotate(-0.5 + i * 0.25); g.fillStyle = '#dfe6f2'; g.strokeStyle = ink; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(0, -40); g.lineTo(14, 4); g.lineTo(5, 0); g.lineTo(5, 26); g.lineTo(-5, 26); g.lineTo(-5, 0); g.lineTo(-14, 4); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2, -30); g.lineTo(-8, -2); g.stroke(); g.restore(); }
  }
  // ---- the lost names: five stones in the wood, each cut with the name of someone the sky took in payment.
  // Nobody in Hollowmere remembers them. Wren can read them, and says each one aloud.
  const LOST = [
    ['TOVE, WHO KEPT THE LAMP AT THE FORD', 'Tove. I\'ve never heard of a ford here. Maybe the river went with her.'],
    ['HALDEN, WHO CARRIED THE SALT OVER THE PASS', 'Halden. Someone loved him enough to carve this in the cold.'],
    ['ILKA, WHO SANG AT THE WELL', 'Ilka. Our well. Somebody sang at our well, and nobody remembers the song.'],
    ['OSKAR, NINE WINTERS OLD', 'Oskar. Nine. Lissa\'s age.', 'tears'],
    ['MAREN, WHO STRUCK THE STAR AND PAID', 'Maren. She did what I\'m thinking of doing. And this is all that\'s left of her.'],
  ];
  St.names = 0;
  function namesHud() {
    const el = document.getElementById('names'); el.innerHTML = ''; el.classList.toggle('on', St.names > 0);
    const l = document.createElement('span'); l.textContent = 'NAMES'; el.appendChild(l);
    for (let i = 0; i < LOST.length; i++) { const s = document.createElement('s'); if (i < St.names) s.className = 'got'; el.appendChild(s); }
  }
  async function readName(t, n, i) {
    t.done = true; const k = St.names; St.names++; namesHud(); S.audio.sfx('word'); (St.foundNames = St.foundNames || []).push(LOST[k][0].split(',')[0]);
    const U2 = n.g.userData; U2.mat.color.set('#ffd27a'); U2.glow.material.color.set('#ffd890');
    S.fx.burst(new THREE.Vector3(n.x, S.world.height(n.x, n.z) + 0.9, n.z), ['#ffd27a', '#fff4c0', '#b8a8ff'], 16, 2, 0.28, { up: 1.2, life: 0.8, drag: 2 });
    const [name, said, ex] = LOST[k];
    await lines([k === 0 ? ['narr', 'A small stone, leaning, almost buried. Letters cut into it, worn nearly smooth. Wren can read them anyway.'] : ['narr', 'Another of the leaning stones. Another name, worn nearly smooth.'], ['narr', name + '.'], ['wren', said, ex]]);
    if (St.names === LOST.length) {
      await lines([['wren', 'Tove. Halden. Ilka. Oskar. Maren.'], ['narr', 'She says them all, once, out loud, to the trees. Something in her chest that was cold is not cold any more.'], ['narr', 'Wren feels stronger. (One more wing.)']]);
      S.T.hearts++; A().player.hp = S.T.hearts; S.ui.wings(); S.audio.sfx('chime');
    } else S.ui.toast(St.names + ' of ' + LOST.length + ' lost names');
  }
  async function lookNail(t) { t.done = true; await lines([['narr', 'The nail by the door where Mother\'s mirror used to hang. The pawn ticket is tucked behind it, so nobody has to look at it.'], ['wren', 'One star\'s heart would buy back everything on that ticket, and the winter too.']]); }
  async function lookDig(t) { t.done = true; await lines([['narr', 'An old star-fall, dug out to the bottom: iron stakes, a broken sledge, a miner\'s pick with a crown stamped into the iron.'], ['wren', 'The Iron King\'s prospectors. They come over the sea for stars that fell and went cold, and burn what is left of them in his furnaces.'], ['wren', 'Even they only take the dead ones.']]); }

  // ---------------------------------------------------------------- the Winter Wood
  async function checkSnare(s) {
    const t = St.things.find(q => q.id === s.id); t.done = true; St.snares = (St.snares || 0) + 1; S.audio.sfx('snare');
    if (s.caught) { await lines([['wren', 'A rabbit. Two days, if Nessa stretches it. Three if she lies about having eaten.']]); F.rabbit = 1; if (s.g.userData.rabbit) s.g.userData.rabbit.visible = false; }
    else if (s.id === 's2') await lines([['wren', 'Sprung. And chewed through.'], ['narr', 'Wolf prints in the snow, and not old ones. Something has been eating her catches all winter.']]);
    else await lines([['wren', 'Empty. Sprung by the wind, or by something clever.'], ['narr', 'She resets it anyway. Her fingers know the knot without her.']]);
    if (St.snares >= 2 && !F.wolvesAwake) wolves();
    else if (St.snares >= 3) S.ui.goal('Find what is humming in the trees');
  }
  async function wolves() {
    F.wolvesAwake = 1; F.armed = 1; St.step = 'wolves';
    S.ui.goal('Survive the wolves');
    S.ui.tip('{attack} to cut, {dodge} to roll out of a lunge, {lock} to lock on.');
    for (const w of A().wolves.filter(q => !q.boss)) { w.home.set(A().player.pos.x + 6, 0, A().player.pos.z + 4); w.pos.set(A().player.pos.x + 10 + Math.random() * 3, 0, A().player.pos.z + (Math.random() - 0.5) * 10); }
    await U().say('wren', 'There you are. Every rib showing. You\'ve been eating my catches all winter.', 'fierce');
  }
  St.event = async function (name, w) {
    if (name === 'down') { St.downs = (St.downs || 0) + 1; if (St.downs === 3 && S.settings.difficulty !== 'easy' && !St.toldEasy) { St.toldEasy = 1; setTimeout(() => S.ui.toast('A hard stretch. If you want it gentler: MENU, Settings, Difficulty, Easy (half damage, slower wind-ups).'), 2500); } }   // three times down: say where the easier setting is, once
    if (name === 'fell') return St.event2(name);
    if (name === 'caught') { if (!St.busy) caught(); return; }
    if (name === 'wolfDown' || name === 'wolfFled') {
      if (name === 'wolfFled') F.spared = (F.spared || 0) + 1;
      if (A().wolves.filter(q => !q.boss).every(q => q.dead || q.fled || q.gone) && !F.wolvesDone) {
        F.wolvesDone = 1; St.step = 'hum'; F.armed = 0;
        await run(async () => { await lines(F.spared ? [['wren', 'Go on. Go. There\'s nothing left out here for either of us.']] : [['wren', 'I\'m sorry. It was you or my sisters.']], ); await lines([['narr', 'In the quiet after, she hears it: one note, held, somewhere deeper in the trees. Not a bird. Nothing alive makes a note that long.']]); });
        S.ui.goal('Follow the humming, deeper into the wood');
      }
    }
    if (name === 'thinIce' && !F.bridge && !St.busy) {
      if (!F.sawIce) { F.sawIce = 1; await run(async () => { const f = S.world.fallTree, k = f.knotPos, p = A().player, sx = f.bx - 6, sz = f.bz - 3.9;
        // the leaning pine, its line and the knot, all in one picture; and she steps back off the ice to where the shot is clear
        S.ui.cine(true); S.cam.move(v3(sx - 1.5, 2.6, sz - 2.6), v3(k.x + 0.6, k.y - 0.5, k.z), v3(sx - 0.4, 2.3, sz - 1.6), v3(k.x, k.y - 0.1, k.z), 7, 40);
        p.pos.set(sx, S.world.height(sx, sz), sz); p.vx = p.vz = 0; p.speed = 0; p.yaw = Math.atan2(k.x - sx, k.z - sz);
        await lines([['narr', 'The ice groans under her boot and a crack runs out across the creek, quick as a thrown stone.'], ['wren', 'Thin as paper. And the log bridge is gone. Snapped clean through.']]);
        await lines([['wren', 'That dead pine on the bank, leaning out over the water. It\'s only held up by that old line, and the line\'s only held up by the ice on the knot.'], ['wren', 'One good arrow.']], true); S.cam.snapBehind(); S.ui.cine(false); S.cam.endCine(0.8); });
        St.prevGoal = document.getElementById('goal').textContent.slice(1); S.ui.goal('Cross the frozen creek'); S.ui.tip('{bow} to aim: put the reticle on the ice knot, and let go. Or {lock} to lock onto it.', 7000); }
      else S.ui.toast('The ice is too thin. Bring the pine down.');
    }
    if (name === 'bridge') {
      F.bridge = 1; A().knot.gone = true; if (S.cam.lock === A().knot) S.cam.lock = null;
      await run(async () => { const f = S.world.fallTree; S.ui.cine(true); S.cam.move(v3(f.bx - 5, 3.4, f.bz - 5), v3(f.bx + 4, -0.4, f.bz), v3(f.bx - 3.5, 2.8, f.bz - 5.5), v3(f.bx + 4.5, -0.6, f.bz), 2.2, 46);
        await wait(1.4); await lines([['wren', 'That\'ll hold. Probably.']]); S.ui.cine(false); S.cam.endCine(0.8); });
      if (St.prevGoal != null) S.ui.goal(St.prevGoal);
    }
    if (name === 'bossWake' && !St.bossSeen) { St.bossSeen = 1; S.ui.area('THE PALE ALPHA', 'It has been eating well, whatever the winter says'); }
    if (name === 'bossDown') {
      F.alphaDown = 1; St.things.find(t => t.id === 'satchel').hidden = false;
      await run(async () => { await wait(1.2); await lines([['narr', 'The alpha lies down in the snow it came out of, and does not get up.'], ['wren', 'Something by the mouth of the den. Leather. A buckle.'], ['wren', '... Father\'s satchel.', 'surprise']]); });
    }
    if (name === 'down' && St.step === 'ash') { await run(ashDown); return; }
    if (name === 'down' && St.step === 'vault') { await run(vaultDown); return; }
    if (name === 'down' && (St.step === 'tide' || St.step === 'tideNight' || St.step === 'tideAfter')) { await run(tideDown); return; }
    if (name === 'down' && St.step === 'siege') { await run(siegeDown); return; }
    if (St.step === 'siege') { await siegeEvent(name, w); return; }
    if (name === 'down' && St.step === 'lamps') { await run(lampsDown); return; }
    if (St.step === 'lamps') { await lampsEvent(name, w); return; }
    if (St.step === 'vault' || St.step === 'tide' || St.step === 'tideNight' || St.step === 'tideFall' || St.step === 'tideEnd' || St.step === 'tideAfter') return;
    if (St.step === 'ring') { await ringEvent(name, w); return; }
    if (St.step === 'lib') { await libEvent(name, w); return; }
    if (St.step === 'tether') { await tetherEvent(name, w); return; }
    if (St.step === 'roofs') { await roofsEvent(name, w); return; }
    if (St.step === 'wall') { await wallEvent(name, w); return; }
    if (St.step === 'evening') return;
    if (St.step === 'ash') { await ashEvent(name, w); return; }
    if (name === 'down') {
      await run(async () => { await S.ui.fade(true); const p = A().player; p.pos.set(46, S.world.height(46, S.world.roadZ(46)), S.world.roadZ(46)); p.hp = S.T.hearts; S.ui.wings(); for (const q of A().wolves) if (!q.dead) { if (q.boss) { resetBoss(q); continue; } q.state = 'circle'; q.pos.set(70, 0, 0); } S.cam.snapBehind(); await S.ui.fade(false); await lines([['narr', 'She gets up. The cold does not let anyone lie down for long.']]); });
    }
  };
  // she comes into the glade
  // ---- the watchdog: the story must never hold her still with nothing happening. If it has kept control from her for a
  // long while and nothing is on screen to wait for (no words, no choice, no page, no fade, no menu, no painting), it was
  // stuck: control comes back to her, the camera back behind her, and what happened goes in the log (MENU, GAME, feedback)
  let stuckT = 0;
  function watchdog(dt) {
    const p = A().player; if (!p) return; const B = document.body.classList, on = id => { const e = document.getElementById(id); return e && (e.classList.contains('show') || e.classList.contains('on')); };
    const waiting = on('dialog') || on('page') || on('howto') || on('fade') || document.querySelectorAll('#choices .choice').length || S.paused || B.contains('titling') || document.querySelector('body > div[style*="inset:0"]') || St.step === 'end' || (St.step === 'tether' && S.tether && (S.tether.on || S.tether.active));   // (the Tether's rounds hold her still on purpose)
    const held = (St.busy || !p.control) && !waiting; stuckT = held ? stuckT + dt : 0;
    if (stuckT > (B.contains('cine') ? 40 : 20)) { stuckT = 0; S.logError && S.logError('watchdog: control given back at ' + St.step + ' (busy ' + St.busy + ', goal "' + document.getElementById('goal').textContent + '")');
      St.busy = false; p.control = true; p.auto = null; if (p.state === 'scripted') p.state = 'free'; S.ui.cine(false); S.cam.endCine && S.cam.endCine(0.5); document.getElementById('fade').classList.remove('on'); S.ui.syncTalk && S.ui.syncTalk(); }
  }
  St.tick = function (dt) {
    if (S.flight && S.flight.on) return;   // the flight runs its own sky, music and goal
    watchdog(dt);
    const p = A().player; if (!p) return;
    const ar = S.world.areaAt(p.pos.x, p.pos.z);
    S.audio.setMusic(ar.id === 'road' || ar.id === 'cottage' ? 'hollowmere' : ar.id === 'tide' ? (S.tide.fight ? 'tidefight' : St.step === 'tideNight' || St.step === 'tideFall' || St.step === 'tideEnd' ? 'vault' : 'tide') : ar.id === 'ashyard' && S.ash.warden && S.ash.warden.aggro && !S.ash.warden.dead ? 'warden' : ar.id); S.audio.musicTick();   // each place its own music
    if (S.faded) S.faded.tick(dt); puzTick(); S.audio.bedTick(ar.id === 'road' ? 'hollowmere' : ar.id === 'cottage' ? 'house' : ar.id, dt); if (!St.busy && S.side && ({ ring: S.ring.built, library: S.lib.built, roofs: S.roofs.built, wall: S.wall.built, house: S.house.built, starhaven: St.step === 'hub' })[ar.id]) S.side.offer(ar.id); { const near = A().wolves.some(w => !w.dead && !w.noTarget && w.state !== 'shattered' && w.state !== 'idle' && w.pos.distanceTo(p.pos) < 16); S.audio.combat = S.clamp(S.audio.combat + (near ? dt * 2 : -dt * 0.4), 0, 1); }
    S.audio.surface = ar.id === 'dawnhold' ? (S.dawn.isPaved(p.pos.x, p.pos.z - S.dawn.DZ) ? 'stone' : 'grass') : ar.id === 'umbra' ? 'glass' : ar.id === 'starhaven' || ar.id === 'ashyard' || ar.id === 'library' || ar.id === 'roofs' || ar.id === 'wall' || ar.id === 'vault' ? 'stone' : ar.id === 'ring' ? 'sand' : ar.id === 'house' || ar.id === 'cottage' ? 'wood' : ar.id === 'tide' ? S.tide.surface(p.pos.x, p.pos.z) : 'snow';
    if (!St.seen[ar.id] && !St.busy && St.step !== 'night') { St.seen[ar.id] = 1; S.ui.area(ar.name, ar.sub); S.cam.revealK = 1; }
    St.hourK = S.clamp((St.hourK || 0) + dt * (St.hourSpeed || 0.4), 0, 1);
    if (St.step !== 'night' && St.step !== 'dawn' && St.step !== 'end') { const want = St.forceHour || ar.hour; if (want !== St.hourNow) { St.hourNow = want; St.hourK = 0; } if (St.hourK < 1) S.gfx.setHour(want, dt * 0.8); }
    if (St.step === 'below') S.below.tick(dt);
    const below = St.step !== 'below' && !S.world.inStar(p.pos.x) && !S.world.inDawn(p.pos.z) && !S.world.inUmbra(p.pos.z);   // the prologue's triggers belong to the world Below
    if (below && !St.busy && p.pos.x > 70 && !F.wolvesAwake && St.step !== 'ch1') wolves();
    if (below && !St.busy && St.step === 'hum' && Math.hypot(p.pos.x - 114, p.pos.z) < 24 && !F.sawStar) sawStar();
    if (!St.busy && St.step === 'stair' && Math.hypot(p.pos.x - 2.5, p.pos.z) < 2.2) toStair();
    if (!F.toldParryW && F.wolvesAwake && !St.busy && A().wolves.some(w => !w.dead && !w.kind && w.state === 'crouch')) { F.toldParryW = 1; S.ui.tip('It crouches to spring. {dodge} INTO it just as it comes, and you turn it aside: a parry. Then {attack}.', 6000); }   // the parry, taught where she first needs it
    if (St.step === 'ch1') ch1Tick(p);
    if (St.step === 'roofs' && F.roofsWon && !F.roofsEnded && !St.busy) { F.roofsEnded = 1; run(roofsEnd); }
    if (St.step === 'wall' && F.wallWon && !F.wallEnded && !St.busy) { F.wallEnded = 1; run(wallEnd); }
    if (St.step === 'siege' && !St.busy && S.siege.active) {   // the road cleared: the gate; the Herald broken: the end
      if (F.siegeWon && !F.siegeEnded) { F.siegeEnded = 1; run(siegeEnd); }
      else if (!F.heraldCome) { const L = S.siege.left(); if (L.fires + L.cocoons === 0 && !S.siege.foes.some(w => !w.dead && w.kind === 'glassling')) { F.heraldCome = 1; run(() => heraldComes(false)); } } }
    if (St.step === 'lamps' && !St.busy && S.lampl.active) {   // the fourth lamp lit: the wall; the wall broken: the end
      lampsHour(); if (F.wallBroken && !F.lampsEnded) { F.lampsEnded = 1; run(lampsEnd); }
      else if (F.wallCome && !F.kingMet && p.pos.z > 43.4) run(kingScene); }
    if (St.step === 'lamps') S.audio.setMusic(F.kingMet && !F.wallBroken ? 'warden' : lampsLit() >= 2 ? 'starhaven' : 'umbra');
    if (St.step === 'siege') S.audio.setMusic(S.siege.herald && !S.siege.herald.dead ? 'warden' : 'wall');   // the fight won: the ending, as soon as nothing else is being said
    if (St.step === 'ring' && !St.busy && S.ring.built) {   // into the sand: the first lesson; onto the pit's ledge: the run
      const lx = p.pos.x - RXp();
      if (S.ring.phase === 0 && S.ring.armed && Math.hypot(lx, p.pos.z) < 8.5) run(() => ringLesson(1));
      else if (S.ring.pitOpen && !S.ring.run && p.pos.z > 15.6 && p.pos.z < 18.6) { S.ring.startRun(); setButtons(true); S.ui.tip('{jump} to jump, {jump} again in the air, {dash} to dash: across to the bell'); }
    }
    if (St.step === 'umbra' && S.umbra.built) {   // the altars and the pool wake once she reaches the Weighing; the Climb ends the slice
      const lz = p.pos.z - UZ();
      if (!F.vaelSpoke && !St.busy && lz > 16) { F.vaelSpoke = 1; for (const t of St.things) if (t.id === 'pool' || (t.id && t.id.indexOf('alt-') === 0)) t.hidden = false;
        run(async () => { S.umbra.showVael(true); S.ui.cine(true); const Z = UZ(); S.cam.move(v3(3, 1.6, Z + 15), v3(0, 6.5, Z + 24), v3(2, 1.4, Z + 16.5), v3(0, 7.5, Z + 24), 6, 46);
          await lines([['vael', 'Ah. Rowan\'s little star-thief, with Dusk\'s light in her. Three trials, Aurelle, and I give you back your lord. This is the first.'], ['vael', 'Touch the lights, if you like. Then lay one of them down.']]);
          S.umbra.showVael(false); S.ui.cine(false); S.cam.endCine(0.8); S.ui.goal('The Weighing: lay one memory down in the dark'); }); }
      if (!St.busy && S.umbra.open.north && lz > 45 && !F.climbStarted && !p.climb) { F.climbStarted = 1; climbStart(); }
      if (p.climb && S.umbra.dark && S.umbra.dark.on) darkTick(p, dt);
      else if (p.climb) climbTick(p);
    }
    const n = St.nearest(); S.ui.prompt(n ? n.label : null);
  };
  async function sawStar() {
    F.sawStar = 1; St.step = 'star';
    await run(async () => {
      S.ui.cine(true);
      S.cam.move(v3(98, 3.5, 6), v3(114, 2.6, 0), v3(103, 3, 4), v3(114, 2.5, 0), 5, 38);
      { // she has come up behind a tree as often as not: a spot with nothing between her and the star, near where she is
        const p = A().player, s = A().star, hx = s.home.x, hz = s.home.z, a0 = Math.atan2(p.pos.x - hx, p.pos.z - hz); let best = null, bs = 1e9;
        for (const r of [15, 13, 17, 11]) for (let k = 0; k < 15; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.14, x = hx + Math.sin(a) * r, z = hz + Math.cos(a) * r, q = S.world.resolve(x, z, 0.6); if (Math.hypot(q[0] - x, q[1] - z) > 0.05) continue; const y = S.world.height(x, z) + 1.5; let clear = true;
          for (const [ox, oz] of [[0, 0], [2, 1.4], [-2, -1.4], [2, -1.4], [-2, 1.4]]) { const dx = hx + ox - x, dy = S.world.height(hx, hz) + 2.3 - y, dz = hz + oz - z, L = Math.hypot(dx, dy, dz); if (S.world.ray(x, y, z, dx / L, dy / L, dz / L, L - 0.6) < L - 0.7) { clear = false; break; } }
          const c = Math.hypot(x - p.pos.x, z - p.pos.z) + (clear ? 0 : 60); if (c < bs) { bs = c; best = [x, z]; } }
        if (best) { p.pos.set(best[0], S.world.height(best[0], best[1]), best[1]); p.vx = p.vz = 0; p.yaw = Math.atan2(hx - best[0], hz - best[1]); } }
      await lines([['narr', 'It does not run. A low star, drifting over the snow as if it had been told to wait, humming one note.'], ['wren', 'Easy. Easy. One shot, Wren. Breathe out, then let go.']]);
      S.cam.snapBehind(); S.cam.endCine(0.8); S.ui.cine(false);
    });
    S.ui.goal('Shoot the low star with your father\'s bow');
    S.ui.tip('{bow} to draw, let go to loose. {lock} first to aim true.');
  }
  St.starHit = async function () {
    const st = A().star; if (st.fallen) return; st.fallen = true; F.shot = 1; St.step = 'fallen'; S.cam.lock = null;
    S.audio.sfx('word'); S.fx.shockwave(st.g.position.clone(), '#fff0c0', 7, 1.0, true); S.fx.shockwave(v3(st.g.position.x, S.world.height(st.g.position.x, st.g.position.z) + 0.1, st.g.position.z), '#c8d0ff', 14, 1.6);
    S.fx.burst(st.g.position.clone(), ['#ffffff', '#fff0c0', '#c8d0ff'], 40, 6, 0.3, { life: 1.2, drag: 1.5 });
    await run(async () => {
      S.ui.cine(true); const g = st.g.position;
      S.cam.move(v3(g.x - 6, 2.4, g.z + 4), v3(g.x, 1.4, g.z), v3(g.x - 3.5, 1.4, g.z + 2.4), v3(g.x, 0.6, g.z), 5, 38);
      await wait(1.4);
      await lines([['narr', 'The arrow flies true.'], ['narr', 'The star falls into the snow and goes still, like a held breath. For one moment the whole wood is warm, and very close to her ear, someone says a word she does not know.'], ['wren', '...What did I just do?']]);
      await S.ui.fade(true);
      await night();   // all one scene, to the foot of the Stair: her hands are the story's until then
    });
  };

  // ---------------------------------------------------------------- that night
  async function night() {
    St.step = 'night'; S.gfx.setHour('night'); const p = A().player;
    A().star.g.visible = false; for (const w of A().wolves) if (!w.gone) { w.gone = true; S.fx.unwarn(w); S.gfx.scene.remove(w.g); } S.ui.boss(null); S.cam.lock = null;
    p.pos.set(-10.5, 0, 12.5); p.yaw = -2.4; S.cam.snapBehind();
    const ns = A().npcs.find(n => n.id === 'nessa'), li = A().npcs.find(n => n.id === 'lissa'); ns.pos.set(-12, 0, 14.3); li.pos.set(-8.6, 0, 14.6);
    for (const h of S.world.homes) if (h.userData.glow) h.userData.glow.material.opacity = 0.6;
    S.ui.cine(true); S.cam.cine(v3(-6.5, 2.2, 17.5), v3(-10.5, 1.2, 13.2), 40);
    await S.ui.fade(false);
    await lines([['narr', 'Corvin weighed the star\'s heart and paid without a word, and gave back Mother\'s mirror besides, which should have been the first warning. Corvin always has a word.'],
      ['narr', 'That night there is bread, and the fire is high, and for an hour nobody has to pretend they already ate.']]);
    if (F.rabbit) await lines([['nessa', 'Rabbit, too. Wren, you\'ve outdone yourself.']]);
    p.pose = 'hold-hand';
    await S.ui.page('THE WORD', drawPalm, 'When Wren washes, a word stays on her palm, written in a hand she has never seen, in letters that are not letters. It will not scrub off.');
    await lines([['nessa', 'Wren. What did you shoot?']]);
    p.pose = null;
    await S.ui.fade(true); await dawn();
  }
  function drawPalm(g, W, H) {   // her hand, palm up, and the word on it, drawn in ink on the page
    g.fillStyle = '#e8d8b8'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H * 0.62); g.lineJoin = 'round'; g.lineCap = 'round';
    const ink = '#3a2a1c', skin = '#f2d2bc';
    g.fillStyle = '#2f8f7a'; g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(40, 120); g.lineTo(30, 40); g.quadraticCurveTo(60, 30, 95, 44); g.lineTo(120, 120); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = skin; g.beginPath(); g.ellipse(0, 0, 58, 52, 0, 0, 6.3); g.fill(); g.stroke();
    [[-38, -40, -46, -118], [-12, -48, -14, -136], [14, -46, 22, -128], [38, -32, 52, -94]].forEach(([x0, y0, x1, y1]) => { g.lineWidth = 26; g.strokeStyle = ink; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.lineWidth = 21; g.strokeStyle = skin; g.stroke(); });
    g.lineWidth = 28; g.strokeStyle = ink; g.beginPath(); g.moveTo(-48, 12); g.lineTo(-96, -34); g.stroke(); g.lineWidth = 23; g.strokeStyle = skin; g.stroke();
    g.strokeStyle = 'rgba(140,80,60,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-40, -10); g.quadraticCurveTo(0, -2, 40, -18); g.moveTo(-42, 8); g.quadraticCurveTo(-6, 16, 32, 6); g.stroke();
    // the word: letters that are not letters, a faint blue light in them
    g.shadowColor = 'rgba(120,140,255,0.9)'; g.shadowBlur = 10; g.strokeStyle = '#3a4ab8'; g.lineWidth = 3;
    let h = 77; const r = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 4; i++) { const bx = -34 + i * 18, by = -14; g.beginPath(); g.moveTo(bx + r() * 10, by + r() * 20); for (let k = 0; k < 3; k++) g.lineTo(bx + r() * 14, by + r() * 26); g.stroke(); }
    g.restore();
  }

  // ---------------------------------------------------------------- before dawn: the Square of Names
  // a shot of one person as they speak: from in front of them and a little to one side, eyes in the upper third (the words
  // are along the bottom), easing slowly in. `up`: how far below their eyes the camera sits (looking up at the great)
  function faceShot(n, d, side, fov, up, wide) {
    if (!n) return; const h = (n.fig && n.fig.H ? n.fig.H : 1.62) * 0.93, y = n.pos.y + h, f = [Math.sin(n.yaw), Math.cos(n.yaw)], at = k => v3(n.pos.x + f[0] * d * k + f[1] * side * k, y - (up || 0.05), n.pos.z + f[1] * d * k - f[0] * side * k), look = v3(n.pos.x, y - (wide ? 0.44 : 0.3), n.pos.z);
    S.cam.move(at(1.12), look, at(1), look.clone(), 7, fov || 32); }
  async function dawn() {
    St.step = 'dawn'; S.gfx.setHour('dawnless'); const a = A(), p = a.player;
    // everyone comes out into the square; nobody can say anybody's name
    const ring = [['nessa', -3.5, 4.5], ['lissa', -2, 5.5], ['corvin', 4.5, -3], ['folk2', -4.5, -2.5], ['folk1', -2, -4.5], ['folk4', 3.5, 3.5], ['folk3', 5.2, 2.6]];
    for (const [id, x, z] of ring) { const n = a.npcs.find(q => q.id === id); n.pos.set(x, 0, z); n.home = Math.atan2(-x, -z); n.yaw = n.home; n.fixed = false; }
    p.pos.set(-5, 0, 1.5); p.yaw = Math.PI / 2; S.cam.snapBehind();
    for (const h of S.world.homes) if (h.userData.win) { h.userData.win.material = S.gfx.glow('#2a2236'); if (h.userData.glow) h.userData.glow.visible = false; }
    // they bring candles out into the dark: a small warm light in every hand, pooling on the snow at their feet
    St.candles = [];
    for (const n of a.npcs) { if (n.hidden || n.id === 'rowan') continue; const c = new THREE.Group(); S.hand.carry(n.fig.J, 'L', c, 'level');
      const wax = S.gfx.mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 6), '#f4ecd8', { ink: false }); c.add(wax);
      const fl = S.gfx.glowSprite('#ffc070', 0.5, 1); fl.position.y = 0.09; c.add(fl); const halo = S.gfx.glowSprite('#ff9a50', 1.6, 0.4); halo.position.y = 0.09; c.add(halo);
      const pool = S.decor.pool(1.6, '#ffb060', 0.5); pool.position.set(n.pos.x, S.world.height(n.pos.x, n.pos.z) + 0.04, n.pos.z); S.gfx.scene.add(pool); St.candles.push({ c, fl, pool, ph: Math.random() * 6 }); }
    St.candleTick = setInterval(() => { for (const k of St.candles) { const f = 0.85 + Math.sin(performance.now() * 0.013 + k.ph) * 0.12 + Math.random() * 0.05; k.fl.scale.setScalar(0.5 * f); k.pool.material.opacity = 0.42 * f; } }, 60);
    S.ui.cine(true); S.cam.cine(v3(-8, 3.2, -7), v3(2, 1.4, 1), 46);
    await S.ui.fade(false);
    await lines([['narr', 'An hour before dawn, Hollowmere wakes up, and nobody can remember anybody\'s name. Mothers stand over cradles. Old men stand in their doorways. The whole village comes out into the square in the cold.'],
      ['narr', 'Every name is gone but one. Whenever anyone tries to speak, the only name that comes out is hers.']]);
    // the Stair comes down out of the east, step by step over the rooftops, and touches the well
    const SN = 88, SR = 0.36, SRUN = 0.5; const stair = S.props.stair(SN, SR, SRUN); stair.position.set(2.2, 0, 0); stair.rotation.y = -Math.PI / 2; S.gfx.scene.add(stair); St.stair = stair;
    S.world.stair = { x0: 2.2, z: 0, rise: SR, run: SRUN, n: SN, half: 1.25 };   // real steps: he walks down them, and she walks up
    S.world.horizon.userData.mat.uniforms.open.value = 1;
    S.cam.move(v3(-9, 2.2, -9), v3(20, 12, 2), v3(-7, 1.8, -6), v3(10, 6, 0), 9, 50);
    S.audio.sfx('stair');
    const steps = stair.userData.steps;
    // a shaft of morning light comes down first, and the steps form out of it, top to bottom, each with a ring of light
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3.2, 70, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    beam.position.set(24, 22, 0); beam.rotation.z = -0.55; S.gfx.scene.add(beam); St.beam = beam;
    for (let k = 0; k < 20; k++) { beam.material.opacity = k / 20 * 0.22; await wait(0.03); }
    for (let i = steps.length - 1; i >= 0; i--) { steps[i].visible = true; if (i % 8 === 0) { const sp = new THREE.Vector3(); steps[i].getWorldPosition(sp); S.fx.shockwave(sp, '#fff4dc', 2.2, 0.6, true); S.fx.burst(sp, ['#fff4dc', '#ffe8a8'], 6, 1.2, 0.18, { life: 0.8, grav: -0.5 }); } if (i === 40) S.cam.move(v3(0.2, 0.7, 3.9), v3(9, 7.5, 0), v3(0.7, 1.0, 3.6), v3(3.6, 1.5, 0), 2.2, 50);   /* and from down by the well, looking up it, as the last of it comes down to them */ await wait(0.026); }
    S.fx.shockwave(v3(2.2, 0.15, 0), '#fff0c8', 14, 1.4); S.cam.shake(0.4);   // it touches the well
    St.stairMotes = setInterval(() => { if (!St.stair || !St.stair.visible) return; const i = Math.floor(Math.random() * steps.length), sp = new THREE.Vector3(); steps[i].getWorldPosition(sp); S.fx.mote(sp.add(new THREE.Vector3((Math.random() - 0.5) * 2.4, 0.4, 0)), '#fff4dc', 0.22, 1.2); }, 120);
    await lines([['narr', 'In the east the Horizon opens, though it is not morning. A stair of white stone comes down out of the sky, step by step over the rooftops, and touches the well in the middle of the square.']]);
    // Rowan comes down it. Filmed, not waited for: a long way off; his boots on the stone; the faces looking up; close, as he
    // passes; the village as he sees it, over his shoulder; and from beside her as he steps off the last of it. Between one
    // shot and the next he is simply further down
    const fast = S.test && S.test.fast, footX = 2.2 + 1 * SRUN, rw = a.addNpc('rowan', 'rowan', footX, 0, -Math.PI / 2, { fixed: true }), Q = rw.stair = { x0: 2.2, z: 0, run: SRUN, rise: SR, top: 0.32, n: SN, u: 66, to: 1, sp: 2, v: 2, k: 1 }; rw.fig.st.ikK = 1;
    const onto = (u, sp) => { Q.u = u; Q.to = 1; Q.sp = Q.v = sp; Q.k = 1; rw.fig.st.feet = null; rw.fig.st.prev = null; a.stairStep(rw, 0); rw.fig.group.position.copy(rw.pos); }, beat = async (n, line) => { const t0 = performance.now(); if (line) await lines(line, true); const left = n - (performance.now() - t0) / 1000; if (left > 0) await wait(fast ? 0.05 : left); };
    // a shot that goes with him: from (dx, dy, dz) off him to (dx2, ...), looking at him y up, all of it smooth whatever his step does
    const withHim = (p0, p1, y0, y1, dur, fov, ahead) => { let sx = null, sy = null; const g = () => { const x = Q.x0 + Q.u * SRUN, y = Q.top + Q.u * SR; sx = sx == null ? x : x; sy = sy == null ? y : y; return [sx, sy]; }, put = (t, q) => { const k = S.smooth(S.clamp(t / dur, 0, 1)), [x, y] = g(); q.pos.set(x + S.lerp(p0[0], p1[0], k), y + S.lerp(p0[1], p1[1], k), S.lerp(p0[2], p1[2], k)); q.look.set(x + (ahead || 0), y + S.lerp(y0, y1, k), 0); }; S.cam.cine(v3(0, 0, 0), v3(1, 0, 0), fov, put); put(0, S.cam.shot); };
    Q.onStep = (u, at) => { { const was = S.audio.surface; S.audio.surface = 'glass'; S.audio.sfx('step'); S.audio.surface = was; } if (St.boots) { S.fx.shockwave(v3(at.x, at.y + 0.03, at.z), '#fff0c8', 0.75, 0.5, true); S.fx.burst(v3(at.x, at.y + 0.05, at.z), ['#ffffff', '#fff0c8'], 4, 0.5, 0.05, { life: 0.7, grav: -0.3, drag: 2 }); } };
    const all = a.npcs.filter(n => !n.hidden && n !== rw); for (const n of all) { n.fixed = true; n.yaw = Math.atan2(4 - n.pos.x, -n.pos.z); } const up = setInterval(() => { for (const n of all) n.fig.anim.lookAt = rw.pos; }, 60);
    // far: over the heads in the square, he is a spark at the top of the light
    const glare = k => { beam.material.opacity = 0.22 * k; };   /* (the shaft of light is for the long shots: close to, it only gets in his way) */
    glare(0.3); { onto(50, 2.1); const P = u => v3(2.2 + u * SRUN, 1.1 + u * SR, 0); S.cam.move(v3(-0.6, 1.2, 4.2), P(48.5), v3(0.2, 1.3, 3.9), P(41), 5.5, 17); }
    await beat(3.2, [['narr', 'Someone is coming down it. A long way up at first, small against the light, and then not small at all.']]);
    // close: his boots, and what the stone does under them
    glare(0.12); onto(34, 1.7); St.boots = true; withHim([-1.75, 0.55, 2.15], [-1.35, 0.4, 1.8], -0.12, -0.12, 5, 30, -0.25);
    await beat(2.6, [['narr', 'He does not hurry. Each step rings under him as he takes it, very quietly, like the rim of a glass.']]); St.boots = false;
    // the faces, by candlelight, all turned the same way
    { const n = a.npcs.find(q => q.id === 'lissa'), ns = a.npcs.find(q => q.id === 'nessa'); onto(27, 1.6); const m = v3((n.pos.x + ns.pos.x) / 2, 1.28, (n.pos.z + ns.pos.z) / 2), d = v3(4 - m.x, 0, -m.z).normalize(), s2 = v3(d.z, 0, -d.x); S.cam.move(m.clone().addScaledVector(d, 2.5).addScaledVector(s2, 0.9).setY(1.12), m, m.clone().addScaledVector(d, 2.2).addScaledVector(s2, 0.45).setY(1.16), m, 6, 34); }
    await beat(2.4, [['narr', 'Nobody in the square moves. The candle flames stand up perfectly straight.']]);
    // close, from under him, the crown of him against the sky, the cloak coming down the stair behind
    glare(0.2); onto(19, 1.5); withHim([-3.4, -0.35, 1.9], [-2.5, 0.75, 1.35], 1.35, 1.62, 5.5, 32, 0);
    await beat(3, [['narr', 'Tall and golden, crowned with morning, and the snow melts on every step he takes.']]);
    // what he sees: seven roofs, a few candles, a girl
    onto(12, 1.4); withHim([2.1, 2.35, 0.95], [1.75, 2.25, 0.8], 0.5, 0.35, 3.2, 44, -4.5); glare(0.1); await beat(2.4);
    // low, by the well, as he comes off the last of it and stops, a little above them all
    glare(0.35); onto(5.2, 1.35); { const q = p.pos; p.yaw = Math.atan2(footX - q.x, -q.z); } S.cam.move(v3(0.1, 0.62, 4.3), v3(3.3, 1.75, 0), v3(0.75, 0.95, 3.1), v3(2.75, 1.95, 0), 4.5, 38);
    { const t0 = performance.now(); while (!Q.done && performance.now() - t0 < (fast ? 400 : 6000)) await wait(0.05); if (!fast) await wait(0.7); }   // never wait for ever: he is simply there
    glare(1); clearInterval(up); for (const n of all) { n.fig.anim.lookAt = null; n.fixed = false; } rw.stair = null; rw.fig.anim.stairs = null; rw.pos.set(footX, S.world.height(footX, 0), 0); rw.fixed = true; rw.speaksTo = p; rw.yaw = rw.home = Math.atan2(p.pos.x - footX, p.pos.z);   // he has come for her, and it is her he speaks to. He stands on the bottom step, a little above them all
    // each speaker in turn, in front of them: him from low down, off the side of the well; the merchant; then her
    const who = id => a.npcs.find(n => n.id === id), onRowan = (d, up) => { rw.yaw = rw.home; rw.fig.group.rotation.y = rw.home; faceShot(rw, d || 2.1, 1.35 * (d || 2.1) / 2.1, 34, up == null ? 0.55 : up); };
    onRowan(); await lines([['rowan', 'A star of the Dawn House was struck down in your wood before it was ever named. Until that is paid for, no one Below this Horizon has a name.']]);
    { const cv = who('corvin'); cv.fixed = true; cv.yaw = Math.atan2(rw.pos.x - cv.pos.x, rw.pos.z - cv.pos.z); cv.saysTo = rw.pos; faceShot(cv, 1.7, 0.6, 34, 0.25); }
    await lines([['corvin', 'Wren Hale. It\'s her, my lord, I can say it, it\'s the only one I can say! She sold me its heart. I didn\'t know what it was, I swear it on my scales.']]);
    faceShot(p, 1.9, 0.8, 38);
    await lines([['narr', 'Every face in the square turns to Wren, and to the word written on her hand.']]);
    faceShot(p, 1.8, 0.7, 38, 0.05, true);
    const c = await S.ui.choose(['Step forward: "I did."', '"It was a low star. We were starving."', 'Reach for your knife']);
    onRowan(1.9, 0.4);
    if (c === 0) { F.rowanHonest = 1; await lines([['rowan', 'Honest, at least. That will make this easier.']]); }
    else if (c === 1) await lines([['rowan', 'It was the heir of the Dawn House. In a hundred years it would have been a morning star. Now its heart is on a pawnbroker\'s scales.']]);
    else { F.rowanKnife = 1; await lines([['rowan', 'Put it down, huntress. Mortal steel won\'t touch me, and I didn\'t come down here to hurt anyone.']]); }
    await lines([['rowan', 'The Accord of the Horizon is old and simple. A name struck from the sky is paid for with a name. Yours.']]);
    { const ns = who('nessa'); ns.fixed = true; ns.yaw = Math.atan2(rw.pos.x - ns.pos.x, rw.pos.z - ns.pos.z); ns.saysTo = rw.pos; faceShot(ns, 1.6, -0.6, 32, 0.2); } await lines([['nessa', 'Then take mine.', 'fierce']]); { const ns = who('nessa'); ns.fixed = false; ns.saysTo = null; const cv = who('corvin'); cv.fixed = false; cv.saysTo = null; }
    if (F.nessaHard) await lines([['narr', 'Yesterday Wren told her she couldn\'t be carried forever. This is Nessa\'s answer.']]);
    faceShot(p, 1.5, -0.6, 32); await lines([['wren', 'No. No.']]);
    onRowan(1.7, 0.7);   // up at him, on his step
    await lines([['rowan', 'There is another way. Give up your own name, come up the Stair, and serve the Dawn House under the name that star never got to use. Your sisters keep theirs. This village has its names back by morning.'],
      ['narr', 'Nobody in the square says a word. Nobody in the square can.']]);
    // the goodbye, close: each sister in turn, Wren in front of her
    const close = id => { const n = A().npcs.find(q => q.id === id), p = A().player; if (!n) return; const dx = n.pos.x - p.pos.x, dz = n.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1; p.pos.set(n.pos.x - dx / d * 1.05, 0, n.pos.z - dz / d * 1.05); p.vx = p.vz = 0;   // she has gone to her (at the cut): near enough to take her face in her hands
      p.yaw = Math.atan2(dx, dz); n.yaw = p.yaw + Math.PI; S.cam.cine(v3(p.pos.x - dx / d * 0.9 + dz / d * 0.9, p.pos.y + 1.55, p.pos.z - dz / d * 0.9 - dx / d * 0.9), v3(n.pos.x, n.pos.y + 1.35, n.pos.z), 30); };
    close('lissa'); await lines([['lissa', 'Wren...'], ['wren', 'Look after each other.'],
      ['narr', 'She tries to say their names, and nothing comes. She takes Lissa\'s face in her hands instead.'], ['wren', 'Plant your seeds.']]);
    close('nessa'); await lines([['narr', 'And then Nessa\'s cold hands.'], ['wren', 'Eat something.'], ['nessa', 'Come back.'], ['wren', 'I will.']]);
    dawnTalks(); p.yaw = Math.atan2(2.5 - p.pos.x, -p.pos.z); S.cam.snapBehind();   // she turns, and the Stair is before her
    S.cam.endCine(1.0); S.ui.cine(false); St.step = 'stair';
    S.ui.goal('Nobody makes her. Walk to the foot of the Stair');
  }
  // and if she stops on the way to speak to them (not what they had to say at dusk, before all this)
  function dawnTalks() {
    const say = { nessa: [['nessa', 'Don\'t. If you say it again I won\'t let go of you.', 'sad']], lissa: [['lissa', 'I\'ll plant all of them. So there\'s something green when you come home.', 'tears']], corvin: [['corvin', 'I only weigh things. I only ever weigh things.', 'worry']] };
    for (const n of A().npcs) if (n.id !== 'rowan') n.talk = () => lines(say[n.id] || [['narr', 'They open their mouth to say goodbye, and the only name they have is hers, and they cannot make themselves say it.']]);
  }
  const SRUN0 = 0.5;   // the Stair's step, front to back
  async function toStair() {
    St.step = 'end';
    await run(async () => {
      S.ui.cine(true); const p = A().player;
      S.cam.move(v3(-6, 2, 6), v3(3, 3, 0), v3(-4, 1.5, 8), v3(10, 8, 0), 7, 48);
      await lines([['narr', 'She walks to the foot of the Stair on her own, and behind her the names come back, one voice at a time, all over the square.'],
        ['narr', 'Nessa calls something after her. By the third step, Wren cannot hear what it is.'],
        ['rowan', 'Up there you will be Aurelle. It was going to be the star\'s name.'],
        ['wren', 'You took the names of everyone I love to find me.'],
        ['rowan', '...Yes. I did. I would rather you hated me than the Accord kept them.']]);
      // round the well to the foot of the Stair, and up it, side by side: Rowan a step ahead, not offering his hand
      const rw = A().npcs.find(n => n.id === 'rowan'), fast = S.test && S.test.fast, goTo = (x, z, sp) => new Promise(res => { p.auto = { x, z }; p.autoSpeed = sp; const t0 = performance.now(); const c = setInterval(() => { if (!p.auto || performance.now() - t0 > 5000) { clearInterval(c); if (p.auto) { p.pos.x = x; p.pos.z = z; p.auto = null; } res(); } }, 40); });   // a villager in the way cannot hold the scene: after a few seconds she is there
      const sd = p.pos.z >= 0 ? 1 : -1;   // she takes the side she came from; he takes the other
      if (rw) { rw.fixed = true; rw.walkTo = { x: 2.7, z: -sd * 0.62 }; rw.walkSpeed = 1.2; }
      S.ui.cine(false); S.ui.cine(true); S.cam.move(v3(-3.5, 2.2, -6.5), v3(2.5, 1.4, 0), v3(1, 3.6, -8.5), v3(8, 4.2, 0), fast ? 1 : 9, 44);
      if (p.pos.x < 1.1) await goTo(Math.min(p.pos.x, 1.1), sd * 2.4, 0.4); await goTo(1.1, sd * 2.4, 0.4); await goTo(2.1, sd * 0.62, 0.35);
      const climb = (n, z, u, sp) => { n.walkTo = null; n.stair = { x0: 2.2, z, run: SRUN0, rise: 0.36, top: 0.32, n: 88, u, to: 60, sp, v: 0.4 }; n.fig.st.feet = null; }; if (rw) climb(rw, -sd * 0.62, 1, 1.5); climb(p, sd * 0.62, 0, 1.42);
      if (!fast) { await wait(2.4);   // from above, the two of them coming up and the square falling away behind; then from below, small, going up into the light
        S.cam.cine(v3(9, 6, 2), v3(5, 3, 0), 40, (t, s) => { const x = p.pos.x, y = p.pos.y, k = S.smooth(Math.min(1, t / 4)); s.pos.set(x + 2.3 + k * 0.5, y + 2.3 + k * 0.4, 3.9 - k * 0.3); s.look.set(x - 0.5, y + 0.85, -0.2); }); await wait(3.2);
        S.cam.move(v3(-0.4, 0.8, 4.4), v3(8.5, 5.6, 0), v3(-0.9, 0.7, 4.9), v3(14, 10, 0), 5, 42); await wait(2.6); } else await wait(0.6);
      await S.ui.fade(true); p.stair = null; if (rw) rw.stair = null; p.auto = null; S.world.stair = null;
      await S.ui.page('ABOVE THE HORIZON', null, 'The Stair goes up through the cloud for a long time. Her legs give out twice. Rowan waits both times and does not offer his hand. At the top, it is morning, and it stays morning.');
      await dawnArrive();
    });
  }

  // ================================================================ the Dawnhold
  const DZ = () => S.dawn.DZ;
  const AURELLE = { top: '#fff6e8', topD: '#eadcc4', trim: '#e8c070', legs: '#f4e8d8', boots: '#c8a878', belt: '#e8c070', skirt: 0.95, tunic: 0, cloak: '#fbf0de', lining: '#f2d6a2', noCape: true, daggers: false, bow: false, quiver: null, pouch: null, scarf: null, bracer: null, fur: null, guards: null, strap: null, collar: '#e8c070', sash: '#f0a8c0', sleeve: 'bell', under: '#fffaf0', circlet: true, bodice: '#f4e4c4', train: '#fff2dc', hem: '#e8c070' };
  St.testSquare = () => run(dawn);   // for tests: the Square of Names, before dawn
  St.jumpDawn = () => run(dawnArrive);   // for tests: straight to the top of the Stair
  async function dawnArrive() {
    S.dawn.build(); const a = A(), p = a.player, D = DZ(); S.save.reach('jumpDawn');
    F.painted = null;   // (kept from last time in the save: she has not painted for him yet, this time, or he has nothing left to ask and the story stops here)
    St.step = 'dawnhold'; St.forceHour = null; F.armed = 0;
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; }   // (and nobody still walking to somewhere in the last place: Rowan was, up the Stair, and was gone from his own welcome)
    for (const w of a.wolves) if (!w.gone) { w.gone = true; S.gfx.scene.remove(w.g); } S.ui.boss(null); S.cam.lock = null;
    if (a.star) a.star.g.visible = false; if (St.stair) St.stair.visible = false; S.world.stair = null; clearInterval(St.candleTick); clearInterval(St.stairMotes);
    let rw = a.npcs.find(n => n.id === 'rowan'); if (!rw) rw = a.addNpc('rowan', 'rowan', 0, 0, 0);
    Object.assign(rw, { hidden: false, fixed: false, talk: talkRowanDawn, home: Math.PI }); rw.col.off = false; rw.pos.set(1.8, 0, D - 30.5); rw.yaw = Math.PI;
    if (!a.npcs.find(n => n.id === 'maid')) { a.addNpc('maid', 'maid', -14.6, D + 3.0, 1.2, { talk: talkMaid }); a.addNpc('guard', 'guard', 2.8, D + 21.6, Math.PI, { talk: talkGuard }); }
    if (!a.npcs.find(n => n.id === 'lady')) { a.addNpc('lady', 'lady', -5.5, D + 9.5, -2.6, { talk: talkLady }); a.addNpc('lord', 'lord', -3.6, D + 10.8, -2.9, { talk: talkLord }); a.addNpc('harpist', 'harpist', 7.6, D - 6.2, -0.8, { talk: talkHarpist }); }
    for (const id of ['maid', 'guard', 'lady', 'lord', 'harpist']) a.npcs.find(n => n.id === id).hidden = false;
    S.dawn.addHarp(7.6, -6.2, -0.8);
    St.things.push({ id: 'gate', x: 0, z: D + 21.6, r: 2.8, label: 'TRY the gate', fn: tryGate });
    for (const k in GARDEN) St.things.push({ id: 'garden-' + k, x: S.garden.SPOTS[k][0], z: D + S.garden.SPOTS[k][1], r: 2.2, label: GARDEN[k][0], fn: () => gardenLook(k) });
    p.pos.set(0, 0, D - 33.5); p.yaw = 0; p.auto = null; S.cam.snapBehind(); S.cam.yaw = 0;
    S.gfx.setHour('morning'); St.hourNow = 'morning'; St.hourK = 1; St.seen.dawnhold = 1;
    S.ui.cine(true); S.cam.move(v3(-3, 1.5, D - 36), v3(0, 3, D - 20), v3(-2, 6, D - 34), v3(0, 1.5, D), 7, 46);
    await S.ui.fade(false);
    S.ui.area('THE DAWNHOLD', 'Above the Horizon, where it is always early morning'); await wait(2.6);   // let the title be read before anyone speaks
    await lines([['narr', 'The Dawnhold. White stone and gold, blossom that never finishes falling, and the sun sitting on the rim of the world, never quite clearing it.'],
      ['narr', 'There is no wind. There is no winter. There is no way down but the Stair, and the Stair is gone behind her.']]);
    rw.yaw = Math.atan2(p.pos.x - rw.pos.x, p.pos.z - rw.pos.z); p.yaw = rw.yaw + Math.PI; faceShot(rw, 1.7, 0.75, 34, 0.15);
    await lines([['rowan', 'Welcome home, Aurelle.', 'smile']]); faceShot(p, 1.5, -0.7, 34); await lines([['wren', 'That isn\'t my—', 'surprise']]); faceShot(rw, 1.55, -0.7, 34, 0.15);
    await lines([
      ['rowan', 'It is here. Here, nobody will ever call you anything else.'],
      ['rowan', 'Ilse will see you dressed, in the pavilion in the west garden. Then come and find me on the east terrace. I have something for you.', 'smile']]);
    S.ui.cine(false); S.cam.endCine(0.8);
    rw.walkTo = { x: 16.3, z: D + 4.2 }; rw.walkSpeed = 1.5;
    S.ui.goal('Let Ilse dress you, in the pavilion in the west garden');
  }
  // ---- the Sun Garden, east of the court: seven things to stand in front of. All of it is perfect, and that is the trouble.
  const GARDEN = {
    aviary: ['LOOK at the aviary', [['narr', 'A gold cage as tall as a house, full of finches the colour of butter. Every one of them sings the same four notes.'], ['narr', 'On the lowest perch, alone: one small brown bird, plain as bark. A wren. Somebody brought it up from Below, for the contrast.'], ['wren', 'You and me both.', 'sad']]],
    swing: ['LOOK at the swing', [['narr', 'A swing on a gold frame, ribbon wound up both its ropes. The seat has never been worn; the paint on it is perfect.'], ['wren', 'Lissa would have had the ribbons off this in a week. And the ropes.', 'smile']]],
    sundial: ['LOOK at the sundial', [['narr', 'A sundial of gold, taller than she is. The shadow lies on the hour of six. It has been six here for longer than Hollowmere has had a name.'], ['narr', 'There is a groove worn in the stone where the shadow falls. It has had nowhere else to go.']]],
    water: ['LOOK into the Long Water', [['narr', 'The Long Water. It is so still that the sky is in it twice. Gold fish go down it in a row, evenly spaced, like coins somebody has counted.'], ['wren', 'Nothing here is allowed to move unless it\'s pretty.']]],
    orangery: ['TASTE an orange', [['narr', 'Glass and gold, and orange trees in white tubs, every one of them in fruit and in flower at the same time. She takes one. Nobody stops her.'], ['narr', 'It is sweet all the way through, with no sharpness anywhere in it. She eats the whole thing and finds that she misses the sharpness.']]],
    tea: ['LOOK at the tea table', [['narr', 'A table laid for two under the blossom: cups thin as petals, a cake nobody has cut. The tea is hot. It looks as if it is laid fresh every morning, and cleared every morning, untouched.'], ['narr', 'Two chairs. One cushion is worn hollow. The other has never been sat on.'], ['wren', 'Who are you waiting for, Lord Rowan?']]],
    belvedere: ['LOOK out from the belvedere', null] };
  async function gardenLook(k) {
    St.gardenSeen = St.gardenSeen || {}; const first = !St.gardenSeen[k], D = DZ();
    if (k === 'belvedere') { S.ui.cine(true); S.cam.cine(v3(64.5, 0.6, D + 2.6), v3(140, -3, D - 10), 44); await wait(2.2);
      await lines([['narr', 'The belvedere hangs out over the edge of everything. The sun sits on the rim of the world, an arm\'s length off, it seems. It is not rising. From here she can see that it isn\'t: it is held.']]);
      S.cam.cine(v3(72, 1.0, D + 2), v3(100, -12, D + 1), 52, (t, s) => { s.look.y = -12 - Math.min(t, 8) * 0.8; }); await wait(1.6);
      await lines([['narr', 'Below it, cloud; and under the cloud, somewhere, snow, and a village with a hole in one roof.'], ['wren', 'Nessa. Lissa. I\'m up here. I\'m looking.', 'sad']]); S.ui.cine(false); S.cam.endCine(0.8); }
    else await lines(GARDEN[k][1]);
    St.gardenSeen[k] = 1; if (!first) return; const n = Object.keys(St.gardenSeen).length;
    if (n < 7) { S.ui.toast('The Sun Garden: ' + n + ' of 7'); return; }
    await lines([['narr', 'She has seen all of the garden now. It is the most beautiful place she has ever stood in, and there is not one thing in it she would be allowed to change.']]); St.spark('dawn:garden');
  }
  async function talkMaid(n) {
    if (F.dressed) { await lines([['maid', 'You look like you were born to it, my lady.', 'smile'], ['wren', 'I was born in a cottage with a hole in the roof.']]); return; }
    await lines([['maid', 'My lady Aurelle. Arms up, if you please. Those boots will have to go, I\'m afraid. And the bow.', 'smile'], ['wren', 'It was my father\'s.', 'sad'], ['maid', 'Then I\'ll keep it somewhere safe. Nothing in the Dawnhold is ever lost.']]);
    await S.ui.fade(true); { const r = A().npcs.find(q => q.id === 'rowan'); if (r && r.walkTo) { r.pos.set(r.walkTo.x, 0, r.walkTo.z); r.walkTo = null; r.yaw = -Math.PI / 2; } }   // dressing takes time: he is on his terrace by now, however quickly she goes to him
    A().dressPlayer(AURELLE); if (S.dawn.gown) S.dawn.gown.visible = false;
    // a tall gilt mirror on a stand; she sees herself, and turns, once, the way you do in a new dress
    { const D = DZ(), p = A().player; p.pos.set(-15.4, 0, D + 4.6); p.yaw = -0.6; const mx = -15.4 + Math.sin(-0.6) * 1.6, mz = D + 4.6 + Math.cos(-0.6) * 1.6;
      if (!S.dawn.mirror) { const g = new THREE.Group(); g.position.set(mx, 0, mz); g.rotation.y = -0.6 + Math.PI; S.gfx.scene.add(g); S.dawn.mirror = g;
        const glass = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), new THREE.MeshBasicMaterial({ color: '#dfe8f4' })); glass.scale.y = 1.7; glass.position.y = 1.35; g.add(glass);
        const fr = S.gfx.mesh(new THREE.TorusGeometry(0.56, 0.05, 6, 32), '#e8c070', { emissive: '#6a4a10', ei: 0.3, ink: false }); fr.scale.y = 1.7; fr.position.y = 1.35; g.add(fr);
        const leg = S.gfx.mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.5, 6), '#e8c070', { ink: false }); leg.position.y = 0.25; g.add(leg);
        const gl = S.gfx.glowSprite('#ffffff', 1.4, 0.35); gl.position.set(-0.2, 1.7, 0.05); g.add(gl); }
      S.cam.snapBehind(); S.ui.cine(true); S.cam.cine(v3(-12.4, 1.55, D + 6.1), v3((p.pos.x + mx) / 2, 1.2, (p.pos.z + mz) / 2), 38); }   // from the gap between two columns: her and the glass
    await wait(0.6); await S.ui.fade(false);
    { const p = A().player, y0 = p.yaw; p.pose = 'twirl'; p.fig.anim.storyExpr = 'joy'; S.audio.sfx('chime');
      for (let k = 0; k <= 36; k++) { p.yaw = y0 + S.smooth(k / 36) * Math.PI * 2; if (k % 6 === 0) S.fx.burst(v3(p.pos.x, p.pos.y + 0.4, p.pos.z), ['#ffe8a8', '#ffc8d8', '#ffffff'], 4, 1.4, 0.14, { life: 0.7 }); await wait(0.035); }
      p.pose = null; p.fig.anim.storyExpr = 'shy'; }
    await lines([['narr', 'White and gold, light as morning. Nessa\'s scarf is folded into a chest with the daggers and Father\'s bow, and the lid comes down.'],
      ['maid', 'Lovely. Nobody would ever guess you were from Below.', 'joy'], ['wren', 'No. They wouldn\'t.', 'sad']]);
    { const p = A().player; p.yaw = Math.atan2(16.3 - p.pos.x, DZ() + 4.2 - p.pos.z); S.cam.snapBehind(); }   // and out she goes, the terrace ahead of her
    S.ui.cine(false); S.cam.endCine(0.6);
    F.dressed = 1; S.ui.goal('Find Lord Rowan on the east terrace');
  }
  async function talkGuard() { await tryGate(); }
  async function talkLady() { await lines([['lady', 'You are the new one. Aurelle. What a lucky name, to be given a star\'s.', 'smile'], ['wren', 'It wasn\'t given. It was a trade.'], ['lady', 'Everything here is, darling. We just never say so out loud.', 'joy']]); }
  async function talkLord() { await lines([['lord', 'Of Dusk, before you ask. A guest of the Dawn, at the Dawn\'s pleasure, for a very long time now.', 'calm'], ['wren', 'A hostage, then.'], ['lord', 'We say "guest". Rowan is kind about it. You will find he is kind about everything he keeps.', 'sad']]); }
  async function talkHarpist() { await lines([['harpist', 'I play the morning. It is the only song they want, so it is the only song I know any more.', 'sad'], ['wren', 'Do you know any songs from Below?', 'ask'], ['harpist', '...One. Very quietly. Come back when nobody is listening.', 'shy']]); }
  async function tryGate(t) {
    S.audio.sfx('snare'); S.cam.shake(0.15);
    await lines([['narr', 'The gate is gold, and beautiful, and it does not move at all.'], ['guard', 'The gates of the Dawnhold open inward, my lady. Only inward.'],
      ['wren', 'And if I wanted to go home?', 'ask'], ['guard', '...My lady. Nobody has ever wanted that.', 'worry']]);
    F.sawGate = 1;
  }
  async function talkRowanDawn(n) {
    if (!F.dressed) { await lines([['rowan', 'Ilse first. The west garden. I can wait; I have had a great deal of practice.']]); return; }
    if (F.painted) { await lines([['rowan', 'Stay a while. The light here never changes; you can take as long as you like.']]); return; }
    await lines([['rowan', 'There you are. And there she is: Aurelle.', 'joy'], ['rowan', 'Paints, from three Houses. Dawn\'s gold, Dusk\'s violet, Cinder\'s red. They tell me you painted, Below.'],
      ['wren', 'On walls. With soot and berry juice.'], ['rowan', 'Then paint me something. Anything you like.', 'smile']]);
    const c = await S.ui.choose(['The winter wood', 'Nessa and Lissa', 'The Dawnhold']);
    F.painted = ['wood', 'sisters', 'dawn'][c];
    const D = DZ(); S.ui.cine(true); S.cam.move(v3(15.2, 1.9, D + 7.8), v3(17.5, 1.35, D + 5.5), v3(15.8, 1.7, D + 7.0), v3(17.5, 1.35, D + 5.5), 4, 40);
    paintCanvas(S.dawn.easel.userData.paint, F.painted); S.dawn.easel.userData.tex.needsUpdate = true;
    await S.ui.page('WHAT SHE PAINTS', g => paintCanvas(g, F.painted, true), F.painted === 'wood' ? 'The winter wood, the pines black against the snow, and one window lit in a cottage at its edge.' : F.painted === 'sisters' ? 'Nessa with her chin up, Lissa with her hands full of seeds. She has to do Nessa\'s mouth three times.' : 'The fountain court in the gold light, every petal, and nobody in it at all.');
    if (F.painted === 'wood') await lines([['rowan', 'You paint the cold as if you loved it.', 'sad'], ['wren', 'I did. It was mine.']]);
    else if (F.painted === 'sisters') await lines([['rowan', '...Keep them, then. Here, on the canvas, where they can\'t come to any harm.', 'worry'], ['wren', 'That isn\'t what keeping means.', 'fierce']]);
    else await lines([['rowan', 'There. Now you belong to it.', 'joy'], ['wren', 'I painted it empty, Rowan. Did you notice?', 'sad']]);
    S.ui.cine(false); S.cam.endCine(0.6);
    setTimeout(eclipse, 300);   // once this talk has let go of the scene
  }
  function paintCanvas(g, kind, big) {
    const Wd = big ? g.canvas.width : 256, Ht = big ? g.canvas.height : 200, sx = Wd / 256, sy = Ht / 200; g.save(); g.scale(sx, sy);
    if (kind === 'wood') { const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#2a3a6a'); gr.addColorStop(0.7, '#a8b8d8'); gr.addColorStop(1, '#eef2fa'); g.fillStyle = gr; g.fillRect(0, 0, 256, 200);
      for (let i = 0; i < 9; i++) { const px = 10 + i * 28 + (i % 2) * 6, h = 60 + (i * 37 % 40); g.fillStyle = '#1c2a3a'; g.beginPath(); g.moveTo(px, 170 - h); g.lineTo(px - 18, 172); g.lineTo(px + 18, 172); g.fill(); }
      g.fillStyle = '#eef2fa'; g.fillRect(0, 168, 256, 32); g.fillStyle = '#3a2a22'; g.fillRect(150, 140, 40, 32); g.fillStyle = '#ffd27a'; g.fillRect(164, 150, 10, 9); }
    else if (kind === 'sisters') { g.fillStyle = '#e8d8c0'; g.fillRect(0, 0, 256, 200); const fig = (x, s, hair, dress) => { g.fillStyle = dress; g.beginPath(); g.moveTo(x - 26 * s, 200); g.lineTo(x - 16 * s, 120); g.lineTo(x + 16 * s, 120); g.lineTo(x + 26 * s, 200); g.fill(); g.fillStyle = '#f2d2bc'; g.beginPath(); g.arc(x, 100 - (1 - s) * 30, 20 * s, 0, 6.3); g.fill(); g.fillStyle = hair; g.beginPath(); g.arc(x, 94 - (1 - s) * 30, 21 * s, Math.PI, 0); g.fill(); };
      fig(95, 1, '#2a1a14', '#5a5a6a'); fig(165, 0.8, '#b8864a', '#4a7a4a'); g.fillStyle = '#7ab85a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(150 + i * 7, 150, 3, 0, 6.3); g.fill(); } }
    else { g.fillStyle = '#fff2d8'; g.fillRect(0, 0, 256, 200); g.fillStyle = '#ffd8a0'; g.beginPath(); g.arc(200, 140, 60, 0, 6.3); g.fill(); g.fillStyle = '#f6ecd8'; g.fillRect(0, 140, 256, 60); g.fillStyle = '#fbf6ec'; g.fillRect(110, 95, 36, 50); g.fillStyle = '#8ac8e8'; g.fillRect(96, 140, 64, 10);
      g.fillStyle = '#f8b8c8'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 53) % 256, (i * 31) % 140, 3, 0, 6.3); g.fill(); } }
    g.restore();
  }
  async function eclipse() {
    St.step = 'eclipse'; const a = A(), D = DZ(), rw = a.npcs.find(n => n.id === 'rowan');
    await run(async () => {
      await wait(0.8);
      S.audio.discord(); S.dawn.harpStop = true;
      await lines([['narr', 'The harp stops in the middle of a note. The light goes out of the paint first. Then out of the blossom.']]);
      St.forceHour = 'eclipse'; St.hourK = 0; St.hourSpeed = 0.12; S.dawn.showEclipse(); S.fx.shockwave(v3(0, 0.15, D), '#6a4ad8', 40, 3.0); S.dawn.darken = true; S.dawn.scatterDoves(); S.audio.sfx('howl'); S.cam.shake(0.5);
      S.ui.cine(true); S.cam.move(v3(13, 2, D + 1), v3(0, 22, D + 60), v3(12, 1.6, D + 2.5), v3(0, 40, D + 90), 7, 50);
      await wait(2.4);
      await lines([['narr', 'Then out of the sky. Something has come over the sun: not a cloud. A hole, with white fire round its edge, and it is looking down.']]);
      for (const id of ['lady', 'lord', 'harpist', 'maid', 'guard']) { const n = A().npcs.find(q => q.id === id); if (n) { n.pose = 'kneel'; n.fig.anim.storyExpr = 'hurt'; } }
      // the glass comes in from the gate, row on row, toward the fountain
      for (let i = 0; i < 26; i++) { const row = Math.floor(i / 6), x = (i % 6 - 2.5) * 4.2 + (row % 2) * 1.6, lz = 20 - row * 6 - (i % 2) * 1.5; if (Math.abs(x - 16) < 3 && Math.abs(lz - 4) < 3) continue; S.dawn.spawnThorn(x, lz, 2.4 + (i % 4) * 1.3, row * 0.55 + (i % 6) * 0.07); }
      await wait(1.2);
      await lines([['vael', 'Dawn House. Your heir is out, and your light is mine. Come down into the dark, little lord. Bring nothing.'], ['rowan', 'Aurelle, get behind me. Run to the pavilion and do not look back.', 'fierce']]);
      { const p = a.player, q = S.world.resolve(rw.pos.x - 1.2, rw.pos.z - 2.6, 0.4); p.pos.set(q[0], S.world.height(q[0], q[1]), q[1]); p.vx = p.vz = 0; p.yaw = Math.atan2(rw.pos.x - q[0], rw.pos.z - q[1]); }   // she has got behind him, clear of the glass that comes for him
      S.cam.move(v3(rw.pos.x - 5, 2.0, rw.pos.z + 3.5), v3(rw.pos.x, 2.0, rw.pos.z), v3(rw.pos.x - 4.2, 1.6, rw.pos.z + 2.8), v3(rw.pos.x, 2.2, rw.pos.z), 3, 46); await wait(0.6);
      rw.pose = 'cheer'; S.dawn.flare(rw); S.audio.sfx('chime');   // he holds up the Dawn's light against it
      await lines([['narr', 'Rowan raises his hand, and morning comes out of it, gold, the whole of the Dawn House\'s light in one fist. For a moment the glass stops.'], ['vael', 'There it is. Thank you.']]);
      S.dawn.flare(null);
      S.cam.move(v3(rw.pos.x - 4, 2.2, rw.pos.z + 3), v3(rw.pos.x, 1.2, rw.pos.z), v3(rw.pos.x - 3.4, 2.6, rw.pos.z + 2.4), v3(rw.pos.x, 1.0, rw.pos.z), 3, 44);
      for (let i = 0; i < 7; i++) { const ang = i / 7 * Math.PI * 2; S.dawn.spawnThorn(rw.pos.x + Math.cos(ang) * 1.1, rw.pos.z - D + Math.sin(ang) * 1.1, 2.6, 0.2 + i * 0.08); }
      await wait(1.2); rw.fig.anim.storyExpr = 'hurt';
      await lines([['wren', 'ROWAN!', 'surprise']]);
      for (let k = 0; k < 30; k++) { rw.pos.y -= 0.07; rw.fig.group.position.y = rw.pos.y; await wait(0.03); }
      S.fx.burst(new THREE.Vector3(rw.pos.x, rw.pos.y + 1.5, rw.pos.z), ['#8a6aff', '#2a1450', '#ffffff'], 24, 4, 0.3, { up: 2, life: 1 }); rw.hidden = true;
      await lines([['narr', 'The glass takes him down through the stone like water through sand. For a moment there is a hole in the morning with nothing in it.'],
        ['narr', 'Then the dark lifts, as if it had never been, and the sun sits on the rim of the world again, and the blossom goes on falling.']]);
      if (S.dawn.eclipse) S.dawn.eclipse.visible = false; S.dawn.darken = false; St.forceHour = 'morning'; St.hourK = 0; St.hourSpeed = null;
      for (const id of ['lady', 'lord', 'harpist', 'maid', 'guard']) { const n = A().npcs.find(q => q.id === id); if (n) { n.pose = null; n.fig.anim.storyExpr = 'worry'; } }
      await lines([['wren', 'He took my name. He took me away from everyone I love.', 'sad'], ['wren', 'And I am going to go and get him back anyway. Because nobody else here is going to.', 'fierce']]);
      await lines([['narr', 'Where the glass went down there is still a crack in the paving, black, with cold coming up out of it like breath.'], ['wren', 'Nobody else is going to.', 'fierce']]);
      await S.ui.fade(true);
      await S.ui.page('THE UMBRA', null, 'She puts her hand into the crack and the dark takes hold of it, gently, the way you take a child\'s hand to cross a road. Then it pulls.');
      await umbraArrive();
    });
  }

  // ================================================================ the Umbra
  const UZ = () => S.umbra.UZ;
  St.jumpUmbra = () => run(umbraArrive);   // for tests
  async function umbraArrive() {
    S.umbra.build(); const a = A(), p = a.player, Z = UZ(); S.save.reach('jumpUmbra');
    if (!p.over) A().dressPlayer(AURELLE);   // started here from the chapter list: she is already Aurelle
    St.step = 'umbra'; St.forceHour = null; St.hourSpeed = null;
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; }
    if (S.dawn.eclipse) S.dawn.eclipse.visible = false;
    let cl = a.npcs.find(n => n.id === 'caelum'); if (!cl) cl = a.addNpc('caelum', 'caelum', -8.2, Z + 3.2, 1.3, { talk: talkCaelum, talkR: 6.5, fixed: true });
    cl.hidden = false; cl.col.off = true; cl.yaw = Math.atan2(8.2, -3.2);
    St.things.push(...S.umbra.altars.map(al => ({ id: 'alt-' + al.id, x: al.x, z: al.z, r: 2.0, label: 'TOUCH the light', fn: () => touchMemory(al), hidden: true })));
    St.things.push({ id: 'pool', x: 0, z: Z + 24, r: 3.6, label: 'LAY ONE DOWN', fn: weigh, hidden: true });
    p.pos.set(0.6, 0, Z - 1.2); p.yaw = 0.3; p.auto = null; p.hp = 1; S.ui.wings(); S.cam.snapBehind(); S.cam.yaw = -0.9; S.cam.pitch = 0.4;
    S.gfx.setHour('umbra'); St.hourNow = 'umbra'; St.hourK = 1; St.seen.umbra = 1;
    p.pose = 'kneel';
    S.ui.cine(true); S.cam.move(v3(4, 3, Z - 4), v3(0, 0.6, Z), v3(2.5, 1.6, Z - 2.6), v3(0.4, 0.6, Z - 1), 6, 44);
    await S.ui.fade(false); S.ui.area('THE UMBRA', 'The dark between the stars'); await wait(2.6);
    await lines([['narr', 'She wakes on glass. Black glass, with a light in its edges like the last of a sunset, and nothing beyond it in any direction but stars.'],
      ['narr', 'She has been cut. Not deeply, but everywhere, and where the glass has touched her she is going thin, like a drawing being rubbed out.'],
      ['wren', 'Rowan?', 'worry']]);
    S.cam.move(v3(-2.4, 2.2, Z + 2.4), v3(-8.2, 1.5, Z + 3.2), v3(-3, 1.9, Z + 2.8), v3(-8.2, 1.6, Z + 3.2), 5, 40);
    await lines([['caelum', 'Not Rowan. Sorry to disappoint you. He\'s further down, and louder.'], ['wren', 'Who are you?', 'ask'],
      ['caelum', 'Caelum. Of the Dusk House, when there was one. You\'re fading, did you know? She cuts the light out of people. It doesn\'t hurt until it stops hurting.', 'worry']]);
    p.pose = null; S.ui.cine(false); S.cam.endCine(0.8);
    S.ui.goal('Speak to the prisoner across the gap');
  }
  async function talkCaelum(n) {
    const p = A().player;
    if (F.debt) { await lines([['caelum', 'Go on. I\'ll be here. I\'m always here.', 'sad'], ['caelum', 'And Wren? Don\'t give her anything you can\'t live without. She can tell.']]); return; }
    await lines([['caelum', 'I can lend you some light. Enough to stop the fading. Enough to walk.'], ['wren', 'What does it cost?', 'ask'],
      ['caelum', 'It\'s a loan, so: a debt. One day I\'ll ask for it back, and you\'ll come when I call.'], ['caelum', 'And one more thing. Tell me your real name. Not the one Rowan gave you.']]);
    const c = await S.ui.choose(['"Wren."', '"Why do you want it?"']);
    if (c === 1) await lines([['wren', 'Why do you want it?', 'fierce'], ['caelum', 'Because down here she eats names first. Light second. Give it to me and I\'ll keep it where she can\'t reach it. You can have it back whole, one day.'], ['wren', '...Wren.']]);
    else await lines([['wren', 'Wren.'], ['caelum', 'Wren. Good. Now I\'ll keep it for you, where she can\'t reach it. You can have it back whole, one day.', 'smile']]);
    S.ui.cine(true); const Z = UZ(); S.cam.move(v3(p.pos.x + 2.3, 1.7, p.pos.z + 1.6), v3(p.pos.x, 1.12, p.pos.z), v3(p.pos.x + 1.9, 1.5, p.pos.z + 1.2), v3(p.pos.x, 1.05, p.pos.z), 4, 40);
    // his light crosses the gap: a thread of violet stars, and a ring of them round her wrist
    for (let i = 0; i < 6; i++) { const k = i / 5; S.fx.burst(v3(S.lerp(-8.2, p.pos.x, k), 1.4 + Math.sin(k * Math.PI) * 1.2, S.lerp(Z + 3.2, p.pos.z, k)), ['#a888ff', '#ffffff', '#d8ccff'], 5, 0.6, 0.22, { life: 1.0, drag: 1 }); await wait(0.12); }
    A().wristRing(); S.audio.sfx('chime'); p.hp = S.T.hearts; S.ui.wings();
    await lines([['narr', 'Something cool and bright goes into her, and the thinness stops. Round her left wrist there is a ring of tiny stars, like writing, in a hand she can\'t read.'],
      ['wren', 'What does it say?', 'ask'], ['caelum', 'My name. So you can find me again. Now: that door won\'t hold you any more.', 'smile']]);
    S.umbra.openDoor(); await wait(0.8);
    S.ui.cine(false); S.cam.endCine(0.6); F.debt = 1;
    S.ui.goal('Cross the glass to the Weighing');
  }
  async function touchMemory(al) {
    const text = { father: ['narr', 'Father\'s voice, the winter he taught her the bow: "Breathe out, Wren. Let the arrow decide." She can feel his hands on hers.'],
      paint: ['narr', 'The first thing she ever painted: a fox, on the cottage wall, in soot and berry juice. Mother laughed until she cried and would not let anyone wash it off.'],
      nessa: ['narr', 'Nessa laughing, really laughing, at something Lissa said at supper. The last time anyone laughed like that in their house.'] }[al.id];
    await lines([text]); F['saw_' + al.id] = 1; S.audio.sfx('word');
  }
  async function weigh() {
    await lines([['vael', 'One, little Aurelle. Lay one down in the dark, and you may go on. The dark is hungry, and it is not particular.']]);
    const left = S.umbra.altars.filter(a => !a.going);
    const c = await S.ui.choose(left.map(a => ({ father: 'Father\'s voice', paint: 'The fox on the wall', nessa: 'Nessa laughing' })[a.id]));
    const al = left[c]; F.gave = al.id; St.things.find(t => t.id === 'pool').done = true;
    for (const t of St.things) if (t.id && t.id.indexOf('alt-') === 0) t.done = true;
    S.ui.cine(true); const Z = UZ(); S.cam.move(v3(5, 4, Z + 17), v3(0, 0.8, Z + 24), v3(4, 3.2, Z + 18), v3(0, 0.6, Z + 24), 4, 46);
    S.umbra.give(al.id); await wait(3.3);
    const after = { father: [['wren', 'Breathe out, he said. He said— something. To me. With the bow.', 'sad'], ['narr', 'She knows there was a voice. She cannot hear it any more.']],
      paint: [['wren', 'There was a fox. I think there was a fox.', 'sad'], ['narr', 'She remembers that she painted something, once. Not what. Not why it mattered.']],
      nessa: [['wren', 'Nessa never laughs. She never did.', 'sad'], ['narr', 'That is the cruelty of it: it does not feel like losing anything. It feels like it was never there.']] }[al.id];
    await lines(after);
    await lines([['vael', 'Thank you. That one was sweet. The way on is open.']]);
    S.umbra.openNorth(); S.ui.cine(false); S.cam.endCine(0.6);
    S.ui.goal('Cross to the Climb');
  }
  // ---- the Climb: up the broken stair, with Caelum's light in her legs
  function setButtons(climb) {   // in the Climb, ROLL becomes JUMP and BOW becomes DASH
    for (const b of document.querySelectorAll('#touch .btn')) { if (!b.dataset.label) b.dataset.label = b.textContent;
      b.textContent = climb && b.dataset.act === 'dodge' ? 'JUMP' : climb && b.dataset.act === 'bow' ? 'DASH' : b.dataset.label; }
  }
  St.jumpClimb = () => run(async () => { await umbraArrive(); F.debt = 1; S.umbra.openDoor(); S.umbra.openNorth(); A().wristRing(); const p = A().player; p.hp = S.T.hearts; S.ui.wings(); p.pos.set(0, 0, UZ() + 47); S.cam.snapBehind(); S.cam.yaw = 0; F.vaelSpoke = 1; });
  async function climbStart() {
    await run(async () => {
      const p = A().player, Z = UZ();
      S.ui.cine(true); S.cam.move(v3(4, 3, Z + 44), v3(1, 4, Z + 70), v3(3, 2.4, Z + 45), v3(1, 6, Z + 84), 6, 50);
      await lines([['narr', 'Ahead the glass goes up: a stair that someone broke, its pieces hung over nothing, rising into the dark. Somewhere at the top, Rowan is shouting her name. The wrong one.'],
        ['mind', 'Can you hear me? Good. Don\'t look for me, I\'m still in my cage. But down here my light can do more than keep you lit.'],
        ['mind', 'Jump. Then jump again, off nothing. And if a gap\'s too wide, throw yourself across it. I\'ll catch you if you fall. Probably.', 'smile']]);
      S.ui.cine(false); S.cam.endCine(0.8);
      p.climb = true; p.air = false; p.vy = 0; F.lent = 1; S.save.reach('jumpClimb'); St.check = { x: 0, y: 0, z: Z + 48 }; setButtons(true); S.umbra.addGlasslings();
      S.ui.tip('{jump} to jump, and again in the air to jump off nothing. {dash} to throw yourself across a gap.');
      S.ui.goal('The Climb: up the broken stair');
    });
  }
  St.event2 = async function (name) {
    if (name === 'fell' && !St.busy) {
      const p = A().player, c = St.check;
      await run(async () => { await S.ui.fade(true); p.pos.set(c.x, c.y + 0.05, c.z); p.vy = 0; p.air = false; p.dashT = 0; S.cam.snapBehind(); S.cam.yaw = 0; await wait(0.3); await S.ui.fade(false);
        if (!F.fellOnce) { F.fellOnce = 1; await lines([['mind', 'Got you. Again. I\'ve got all the time in the world down here.', 'smile']]); } });
    }
  };
  function climbTick(p) {
    const U = S.umbra;
    for (const [, pl] of [[2, U.PLATS[2]], [4, U.PLATS[4]]]) if (!p.air && Math.hypot(p.pos.x - pl.x, p.pos.z - pl.z) < pl.r && Math.abs(p.pos.y - pl.top) < 0.1 && (!St.check || St.check.z !== pl.z)) { St.check = { x: pl.x, y: pl.top, z: pl.z }; S.ui.toast('The light holds here.'); S.audio.sfx('ui'); S.ruin.light(pl); }
    const c = U.CELLS;   // the cells, far below the stair
    if (!St.busy && !p.air && Math.abs(p.pos.y - c.top) < 0.2 && Math.hypot(p.pos.x - c.x, p.pos.z - c.z) < c.r) {
      if (!F.sawCells) { F.sawCells = 1; cellsScene(); return; }
      if (Math.hypot(p.pos.x - U.lift.x, p.pos.z - U.lift.z) < 1.0) liftUp();
    }
    if (!St.busy && !F.climbed && !p.air && Math.abs(p.pos.y - U.SUMMIT.top) < 0.2 && Math.hypot(p.pos.x - U.SUMMIT.x, p.pos.z - U.SUMMIT.z) < U.SUMMIT.r) { F.climbed = 1; climbEnd(); }
  }
  async function cellsScene() {
    await run(async () => {
      const a = A(), c = S.umbra.CELLS, cg = S.umbra.rowanCage; let rw = a.npcs.find(n => n.id === 'rowan'); if (!rw) rw = a.addNpc('rowan', 'rowan', 0, 0, 0);
      Object.assign(rw, { hidden: false, fixed: true, pose: 'kneel', talk: talkRowanCell, talkR: 3.2 }); rw.col.off = true; rw.pos.set(cg.x, c.top, cg.z); rw.yaw = Math.atan2(c.x - cg.x, c.z - cg.z); rw.fig.anim.storyExpr = 'sad';
      St.check = { x: c.x, y: c.top, z: c.z }; S.ruin.light(c);
      await lines([['narr', 'Not the void: a floor, far below the stair. The cells. Scratched into the glass wall, a tally of days, more than anyone could count. And in a cage of glass, kneeling—'], ['wren', 'Rowan!', 'surprise']]);
      S.ui.goal('The cells: speak to Rowan; rise by the shaft of light');
    });
  }
  async function talkRowanCell(n) {
    await lines([['rowan', 'Aurelle. You came. You shouldn\'t have come.', 'sad'], ['rowan', 'That light in you. That isn\'t Dawn. That\'s Dusk. Whose is it? Who has put his light in you?', 'fierce'],
      ['wren', 'Someone who asked my name before he gave me anything.', 'fierce'], ['rowan', '...', 'sad'], ['rowan', 'Go up. She\'s waiting at the top. Whatever she offers you, Aurelle, don\'t—'], ['narr', 'The glass hums, and he stops talking, as if a hand were over his mouth.']]);
  }
  async function liftUp() {
    await run(async () => { const p = A().player, t = S.umbra.PLATS[3]; S.audio.sfx('stair');
      for (let k = 0; k <= 40; k++) { const u = S.smooth(k / 40); p.pos.set(S.lerp(S.umbra.lift.x, t.x, u), S.lerp(S.umbra.CELLS.top, t.top, u), S.lerp(S.umbra.lift.z, t.z, u)); p.vy = 0; await wait(0.03); }
      p.air = false; St.check = { x: t.x, y: t.top, z: t.z }; S.ui.goal('The Climb: up the broken stair'); });
  }
  async function climbEnd() {
    await run(async () => {
      const Z = UZ(); S.ui.cine(true); S.cam.move(v3(6, 9, Z + 84), v3(2, 7.5, Z + 90), v3(5, 10.4, Z + 80), v3(2, 7.8, Z + 108), 7, 46);   // from her, up and out along the road to the door
     
      S.umbra.buildRoad();
      await lines([['vael', 'Two. You are tiresome, little Aurelle. Most of them stop climbing when they find out there is no top.'], ['narr', 'There is a top. Beyond it a road of glass runs north to a door, and through the door, unbelievably, morning.']]);
      S.cam.move(v3(6, 9.5, Z + 82), v3(2, 8, Z + 76), v3(5, 9, Z + 84), v3(2, 8, Z + 70), 3, 50); S.umbra.dark.g.visible = true; S.umbra.dark.g.position.set(2, 7, Z + 72); S.audio.sfx('howl'); S.cam.shake(0.6);
      await lines([['narr', 'And behind her, down the broken stair, the dark is getting up. Not the dark between things: the dark itself, with eyes in it.'], ['mind', 'Wren. Run.', 'fierce']], true);
      S.ui.cine(false); S.cam.endCine(0.4); S.cam.yaw = 0;
      St.check = { x: 2, y: 7, z: Z + 89 }; St.darkCheck = Z + 78; startDark();
      S.ui.goal('The Swallowing Dark: run for the light');
    });
  }
  // ---- the Swallowing Dark: it eats the road behind her; the screen's edges go black as it closes
  function startDark() { const D = S.umbra.dark; D.on = true; D.z = St.darkCheck; D.speed = 4.6; for (const b of S.umbra.ROAD) { b.gone = false; for (const s of b.g.children) if (s.userData.drop != null) { s.userData.drop = 0; s.position.y = b.top - 0.22; s.rotation.x = 0; } } }
  function darkTick(p, dt) {
    const lead = S.umbra.tickDark(dt, S.now, p), el = document.getElementById('darkedge');
    el.style.opacity = S.clamp(1 - (lead - 1) / 9, 0, 1).toFixed(2); S.audio.ambience(S.clamp(1 - lead / 14, 0.1, 1), 0, S.now);
    if (lead < 0.6 && !St.busy) S.story.event('caught');
    const Z = UZ(); if (p.pos.z > Z + 133 && St.darkCheck < Z + 120 && !p.air) { St.darkCheck = Z + 124; St.check = { x: 2, y: 7, z: Z + 134 }; S.ui.toast('The light holds here.'); }
    if (!St.busy && !p.air && Math.hypot(p.pos.x - S.umbra.DOOR.x, p.pos.z - S.umbra.DOOR.z) < S.umbra.DOOR.r - 0.5 && Math.abs(p.pos.y - 7) < 0.3) { S.umbra.dark.on = false; el.style.opacity = 0; theLight(); }
  }
  async function caught() {
    await run(async () => { const p = A().player, c = St.check; S.umbra.dark.on = false; document.getElementById('darkedge').style.opacity = 1; S.audio.sfx('growl');
      await S.ui.fade(true); p.pos.set(c.x, c.y + 0.05, c.z); p.vy = 0; p.air = false; p.dashT = 0; S.cam.snapBehind(); S.cam.yaw = 0; startDark(); S.umbra.dark.on = false;
      document.getElementById('darkedge').style.opacity = 0.4; await wait(0.4); await S.ui.fade(false);
      if (!F.caughtOnce) { F.caughtOnce = 1; await lines([['mind', 'Again. Don\'t look back at it. It likes that.', 'worry']]); }
      S.umbra.dark.on = true; });
  }
  // ---- the light: Vael keeps her word, and then she keeps Wren
  async function theLight() {
    await run(async () => {
      const a = A(), p = a.player, U = S.umbra, D = U.DOOR; F.ranDark = 1; setButtons(false);
      // through the door: a flash of white, the world slows, a ring of light, and the dark recoils
      { const fl = document.createElement('div'); fl.style.cssText = 'position:fixed;inset:0;background:#fffaf0;z-index:8;pointer-events:none;opacity:1;transition:opacity 1.4s'; document.body.appendChild(fl); setTimeout(() => fl.style.opacity = 0, 60); setTimeout(() => fl.remove(), 1600); }
      S.fx.slow(0.2, 1.0); S.fx.shockwave(v3(p.pos.x, p.pos.y + 1, p.pos.z), '#fffaf0', 12, 1.4, true); S.fx.shockwave(v3(D.x, D.top + 0.1, D.z), '#fff0c8', 18, 1.6); S.audio.sfx('stair'); S.cam.shake(0.5);
      if (U.dark) { const dk = U.dark; for (let k = 0; k < 30; k++) { dk.g.position.z -= 0.8; dk.g.children.forEach(c => { if (c.material && c.material.opacity != null && c.isSprite) c.material.opacity *= 0.9; }); await wait(0.02); } dk.g.visible = false; }
      let v = a.npcs.find(n => n.id === 'vael'); if (!v) v = a.addNpc('vael', 'vael', D.x, D.z + 1.2, Math.PI, { fixed: true });
      v.hidden = false; v.pos.set(D.x, D.top, D.z + 1.2); v.yaw = Math.PI; v.col.off = true;
      let rw = a.npcs.find(n => n.id === 'rowan'); if (!rw) rw = a.addNpc('rowan', 'rowan', 0, 0, 0); Object.assign(rw, { hidden: false, fixed: true, pose: 'kneel', talk: null }); rw.col.off = true; rw.pos.set(D.x + 2.6, D.top, D.z - 0.4); rw.yaw = -2.2;
      let cl = a.npcs.find(n => n.id === 'caelum'); if (cl) cl.hidden = true;
      p.pos.set(D.x, D.top, D.z - 2.6); p.yaw = 0; p.vy = 0; p.climb = false; p.air = false; p.control = false;
      S.ui.cine(true); S.cam.move(v3(D.x - 4.5, D.top + 2.2, D.z - 5), v3(D.x, D.top + 1.6, D.z + 1), v3(D.x - 3.2, D.top + 1.9, D.z - 4.2), v3(D.x, D.top + 1.7, D.z + 1), 6, 42);
      await lines([['vael', 'Three. Oh, well run.', 'smile'], ['vael', 'I keep my word, little Aurelle; everyone forgets that about me. Your lord is yours.'], ['narr', 'Rowan is there, on his knees on the glass, and then on his feet, free, reaching for her—']]);
      rw.pose = null; rw.fig.anim.storyExpr = 'surprise';
      await lines([['vael', 'And you, I keep too.']]);
      S.cam.move(v3(D.x + 1.2, D.top + 1.6, D.z - 4.0), v3(D.x, D.top + 1.2, D.z - 2.6), v3(D.x + 0.9, D.top + 1.5, D.z - 3.7), v3(D.x, D.top + 1.1, D.z - 2.6), 2, 36);
      S.fx.slow(0.25, 1.2); S.audio.sfx('crack'); S.cam.shake(0.8); S.fx.burst(v3(p.pos.x, p.pos.y + 1.2, p.pos.z), ['#140c24', '#8a6aff', '#ffffff'], 20, 3, 0.25, { life: 0.8 });
      p.fig.anim.storyExpr = 'hurt'; p.pose = 'down'; p.hp = 0; S.ui.wings();
      await lines([['narr', 'The shard is so thin she does not see it, only feels it: cold, then nothing, as if someone had opened a window inside her.'], ['rowan', 'AURELLE!', 'surprise']]);
      await wait(1.2); await S.ui.fade(true);
      await S.ui.page('THE DARK', null, 'There is no Umbra. There is no glass. There is a long way down and nothing at the bottom of it, and a voice, a long way off, saying a name that nobody else knows. Hers.');
      await lines([['caelum', 'Not like this. Wren. Wren, listen to me. Take it.'], ['caelum', 'Half. Take half. I\'ll manage with the rest.']]);
      // she wakes Lit: her freckles glowing, a star's light in her, pulled toward him like gravity
      A().dressPlayer(Object.assign({}, p.over || {}, { lit: true, glowCol: '#c8a8ff' })); A().wristRing();
      S.fx.shockwave(v3(p.pos.x, p.pos.y + 1, p.pos.z), '#c8a8ff', 5, 1.4, true); S.fx.burst(v3(p.pos.x, p.pos.y + 1, p.pos.z), ['#c8a8ff', '#fff0b0', '#ffffff'], 40, 3, 0.22, { life: 1.6, drag: 1.2, up: 0.5 });
      if (cl) { cl.hidden = false; cl.fixed = true; cl.pos.set(D.x - 1.6, D.top, D.z - 3.8); cl.yaw = 0.8; cl.fig.anim.storyExpr = 'sad'; }
      v.hidden = true; p.pose = null; p.hp = S.T.hearts; S.ui.wings(); p.fig.anim.storyExpr = 'surprise';
      p.yaw = Math.PI + 0.5; const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), hy = D.top + p.fig.H * 0.88;   // she turns to him; the camera finds her face
      S.cam.move(v3(p.pos.x + fx * 1.25 + 0.25, hy + 0.02, p.pos.z + fz * 1.25), v3(p.pos.x, hy - 0.02, p.pos.z), v3(p.pos.x + fx * 1.05 + 0.2, hy + 0.01, p.pos.z + fz * 1.05), v3(p.pos.x, hy - 0.02, p.pos.z), 4, 30);
      await S.ui.fade(false); S.audio.sfx('stair');
      await lines([['narr', 'She wakes with light in her. Her freckles are glowing, every one, like a map of somewhere. And there is a pull in her chest, gentle, constant, like a tide, toward the man kneeling in front of her.'],
        ['caelum', 'There you are. Hello, Wren.', 'smile'], ['narr', 'He is dimmer than he was. Half as bright, exactly.'], ['rowan', 'What did you do to her?', 'fierce'], ['caelum', 'What you couldn\'t.', 'sad']]);
      p.fig.anim.storyExpr = 'sad';
      await lines([['narr', 'Rowan carries her home to the Dawnhold, through the door of light, into the morning that never ends. She lets him. She is very tired.'], ['narr', 'All the way, she can feel exactly where Caelum is, behind them in the dark, the way you can feel the sun on your back with your eyes shut.']]);
      await S.ui.fade(true);
      await S.ui.page('END OF THE PROLOGUE', null, 'Wren is Lit now: Starborn, with half of a Dusk lord\'s star in her, and a debt round her wrist.');
      await ch1Begin();
    });
  }

  // ================================================================ Chapter 1: Ashes
  // Chapter 2: her own hunter's clothes again, made over in the Dusk House's colours, and still lit
  const DUSK = () => ({ lit: true, glowCol: '#c8a8ff', top: '#3a3a78', topD: '#24244e', trim: '#c8c8e8', cloak: '#1a1638', lining: '#6a4ab0', scarf: '#8a6ad8', collar: '#c8c8e8', buckle: '#d8d8f0', bracer: '#2a2440', boots: '#2a2234', fur: null, guards: '#b8b8dc', strap: '#2e2648', cloakPat: 'stars', cloakLen: 0.56 });
  const LIT = () => Object.assign({}, AURELLE, { lit: true, glowCol: '#c8a8ff' });
  St.OUTFIT_DUSK = () => DUSK(); St.OUTFIT_LIT = () => LIT(); St.OUTFIT_AURELLE = () => Object.assign({}, AURELLE);   // for tests
  St.jumpCh1 = () => run(ch1Begin);   // for tests
  St.jumpRoofTest = () => run(async () => {   // for tests: Starhaven, lamps and mural done, straight to the roof
    S.star.build(); const a = A(), p = a.player, X = S.star.SX; St.step = 'ch1'; S.gfx.setHour('starhaven'); St.hourNow = 'starhaven'; St.hourK = 1; St.seen.starhaven = 1;
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } A().dressPlayer(LIT()); A().wristRing(); for (const l of S.star.lamps) S.star.light(l);
    let cl = a.npcs.find(n => n.id === 'caelum'); if (!cl) cl = a.addNpc('caelum', 'caelum', X, 40, 0); cl.hidden = false; p.pos.set(X, 0, 40);
    await theRoof(); });
  async function ch1Begin() {
    const a = A(), p = a.player; S.dawn.build(); const D = DZ(); S.save.reach('jumpCh1');
    F.mural = null; St.step = 'ch1'; St.forceHour = null; St.hourSpeed = null; F.armed = 0; F.dressed = 1; F.ranDark = 1; p.climb = false; p.air = false; p.vy = 0; p.pose = null; p.control = !St.busy;
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0; setButtons(false);
    A().dressPlayer(LIT()); A().wristRing(); p.hp = S.T.hearts; S.ui.wings();
    await S.ui.page('CHAPTER 1 · ASHES', null, 'Three months in the Dawnhold, where it is always morning. She paints the winter wood, over and over, and wears the name Aurelle like a borrowed coat. Then, one morning that is exactly like every other morning, someone comes to collect a debt.');
    // her terrace: canvases, all of the same wood
    p.pos.set(16.4, 0, D + 4.0); p.yaw = 0.9; S.cam.snapBehind(); S.cam.yaw = 1.3;
    S.dawn.mend();
    S.gfx.setHour('morning'); St.hourNow = 'morning'; St.hourK = 1;
    if (!S.dawn.canvases) { S.dawn.canvases = true; for (let i = 0; i < 5; i++) { const c = S.props.easel(); c.position.set(15 + (i % 3) * 0.9, 0, D + 7.6 + Math.floor(i / 3) * 0.7); c.rotation.y = -2.6 + i * 0.15; c.scale.setScalar(0.8); S.gfx.scene.add(c); } }
    let cl = a.npcs.find(n => n.id === 'caelum'); if (!cl) cl = a.addNpc('caelum', 'caelum', 0, 0, 0);
    Object.assign(cl, { hidden: true, fixed: true, pose: null, talk: null }); cl.fig.anim.storyExpr = null;
    S.ui.cine(true); S.cam.move(v3(13.5, 2.2, D + 1.5), v3(17.5, 1.4, D + 5.5), v3(14.2, 1.9, D + 2.6), v3(17.4, 1.35, D + 5.5), 5, 40);
    await S.ui.fade(false);
    await lines([['narr', 'Every canvas on the terrace is the winter wood. Pines, snow, one lit window. Ilse has stopped asking why.'], ['wren', 'Still not right. The snow\'s too clean.', 'sad']]);
    // a star falls, the wrong way, and lands on the balustrade
    cl.pos.set(23.6, 0, D + 4.5); cl.yaw = -Math.PI / 2; cl.hidden = false; S.fx.burst(v3(23.6, 1.5, D + 4.5), ['#c8a8ff', '#ffffff', '#8a7aff'], 30, 5, 0.35, { life: 1.0 }); S.audio.sfx('stair'); S.cam.shake(0.3);
    S.cam.move(v3(18, 1.9, D + 2), v3(23.6, 1.6, D + 4.5), v3(19, 1.8, D + 2.6), v3(23.6, 1.6, D + 4.5), 4, 38);
    p.yaw = Math.PI / 2; p.fig.anim.storyExpr = 'surprise';
    await lines([['caelum', 'Good morning. It is always good morning here, isn\'t it? I don\'t know how you stand it.', 'smile'], ['wren', 'Caelum.', 'surprise'],
      ['caelum', 'I\'ve come about the debt. It can only be paid in my city, I\'m afraid; that\'s the kind of debt it is.'], ['wren', 'And if I say no?', 'fierce'],
      ['caelum', 'Then I go home, and you stay here, painting that wood until the paint runs out. But you won\'t say no, will you? You\'ve been ready for three months. Your shoes are by the door.', 'smile']]);
    const c = await S.ui.choose(['"Take me."', '"Rowan will come after me."']);
    if (c === 1) await lines([['wren', 'Rowan will come after me.'], ['caelum', 'Yes. He will. That\'s rather the point of me, these days.', 'sad']]);
    else await lines([['wren', 'Take me.', 'fierce'], ['caelum', 'Hold on, then. We don\'t fly, exactly. We fall. Just in the other direction.', 'joy']]);
    await ch1Flight();
  }
  async function ch1Flight() {
    const a = A(), p = a.player; await S.ui.fade(true);
    S.star.build(); const X = S.star.SX, H = S.star.height;
    await S.ui.page('THE FLIGHT', null, 'They fall upward, two comets, one gold-white and one violet, out of the Dawnhold\'s endless morning and through the top of the sky, where it turns, all at once, to night. Below them, a city with its lights out.');
    // and the flight itself, played: steering through the sky, out of the morning and over the top of it, down to the city
    { S.ui.cine(false); const f = document.getElementById('fade'); const go = S.flight.play(); S.ui.syncTalk(); setTimeout(() => f.classList.remove('on'), 300); await go; await S.ui.fade(true); S.ui.syncTalk();
      }
    // two comets come down the sky over Starhaven, and land on the Lamp Road
    S.gfx.setHour('starhaven'); St.hourNow = 'starhaven'; St.hourK = 1; St.seen.starhaven = 1;
    p.pos.set(X, H(X, -38), -38); p.yaw = 0; p.hidden = true; p.fig.group.visible = false;
    const cA = S.gfx.glowSprite('#fff4dc', 3, 1), cB = S.gfx.glowSprite('#a888ff', 3, 1); S.gfx.scene.add(cA); S.gfx.scene.add(cB);
    S.ui.cine(true); S.cam.cine(v3(X - 6, 6, -44), v3(X, 14, -20), 50); await S.ui.fade(false);
    for (let k = 0; k <= 70; k++) { const u = k / 70, e = u * u;
      cA.position.set(X + 10 - u * 10, 40 - e * 40 + H(X, -38) + 0.8, 10 - u * 48); cB.position.set(X + 12 - u * 10.8, 41 - e * 41 + H(X, -38) + 0.8, 12 - u * 48.5);
      S.fx.mote(cA.position, '#fff4dc', 0.8, 0.6); S.fx.mote(cB.position, '#c8a8ff', 0.8, 0.6); S.cam.shot.look.copy(cA.position); await wait(0.03); }
    S.gfx.scene.remove(cA); S.gfx.scene.remove(cB); S.audio.sfx('thud'); S.fx.shockwave(v3(X, H(X, -38) + 0.12, -38), '#c8a8ff', 10, 1.2); S.fx.shockwave(v3(X, H(X, -38) + 1, -38), '#ffffff', 4, 0.6, true); S.cam.shake(0.7); S.fx.burst(v3(X, H(X, -38) + 0.5, -38), ['#ffffff', '#c8a8ff', '#a8a4b8'], 30, 5, 0.3, { up: 2, life: 0.9 });
    p.fig.group.visible = true; p.hidden = false;
    let cl = a.npcs.find(n => n.id === 'caelum'); cl.pos.set(X + 1.2, H(X + 1.2, -37), -37); cl.yaw = Math.PI + 0.4; cl.fixed = false; cl.hidden = false;
    let mi = a.npcs.find(n => n.id === 'mirelle'); if (!mi) mi = a.addNpc('mirelle', 'mirelle', X - 4.8, -23.6, 0.6, { talk: talkMirelle }); mi.hidden = false;
    // the people of the road, who have forgotten what they are called
    if (!a.npcs.find(n => n.id === 'dusk1')) {
      const dusk = { top: '#4a4a78', topD: '#34345a', trim: '#c8c4dc' };
      a.addNpc('dusk1', 'folk2', X - 4.6, S.star.chalkZ + 0.6, Math.PI / 2 - 0.3, { talk: talkChalk, over: Object.assign({}, dusk, { shawl: '#6a5a8a' }) });
      a.addNpc('dusk2', 'folk1', X + 4.8, -12.5, -Math.PI / 2, { talk: talkOldMan, over: { top: '#3a4a6a', topD: '#2a3450', apron: null, beard: '#c8c4d8', hair: '#c8c4d8', hairL: '#e8e8f0', idle: 'clasp' } });
      a.addNpc('dusk3', 'folk3', X - 4.8, 4.2, Math.PI / 2, { talk: talkBaker, over: { top: '#e8e0d0', topD: '#c8bca8', apron: '#f4f0e8', hood: null, idle: 'cross' } });
      a.addNpc('dusk4', 'folk4', X + 3.2, 25.4, -2.4, { talk: talkChild, over: { top: '#6a5a9a', topD: '#4a3a7a', idle: 'bounce' } });
      St.things.push(...S.star.cats.map((c, i) => ({ id: 'cat' + i, x: c.x, z: c.z, r: 1.6, label: 'PET the cat', fn: () => petCat(i) })));
    }
    for (const id of ['dusk1', 'dusk2', 'dusk3', 'dusk4']) a.npcs.find(n => n.id === id).hidden = false;
    S.cam.move(v3(X - 3, H(X, -38) + 2.2, -42), v3(X, H(X, -38) + 1.3, -37.5), v3(X - 2.4, H(X, -38) + 1.9, -41.2), v3(X, H(X, -38) + 1.4, -37.5), 5, 44);
    S.ui.area('STARHAVEN', 'The Dusk House\'s city, with its lights out'); await wait(2.4);
    await lines([['narr', 'Starhaven. Slate and blue, all the way up the hill. Not one window lit. Something grey is coming down instead of snow.'], ['wren', 'Is that ash?', 'ask'],
      ['caelum', 'It\'s what\'s left of the names. When she took the House\'s, everyone in the city forgot what they were called, and the lamps went out because nobody could remember how to ask them to burn.', 'sad'],
      ['caelum', 'Walk with me. It\'s a long road, and I like to go first.']]);
    S.ui.cine(false); S.cam.endCine(0.8); S.cam.yaw = 0;
    St.lead = 0; S.ui.goal('Follow Caelum up the Lamp Road');
  }
  // Caelum walks ahead up the road, a light falling ahead of her, and waits when she lags
  const LEAD = [[0.6, -26], [-0.8, -10], [0.8, 6], [-0.6, 22], [0, 38]];
  function ch1Tick(p) {
    const cl = A().npcs.find(n => n.id === 'caelum'); if (!cl || St.lead == null || St.busy) return;
    const X = S.star.SX, wp = LEAD[St.lead];
    if (wp && !cl.walkTo && Math.hypot(p.pos.x - cl.pos.x, p.pos.z - cl.pos.z) < 6.5) { cl.walkTo = { x: X + wp[0], z: wp[1] }; cl.walkSpeed = 2.6; St.lead++; }
    if (!cl.walkTo) cl.yaw = S.dampAng(cl.yaw, Math.atan2(p.pos.x - cl.pos.x, p.pos.z - cl.pos.z), 4, 1 / 60);
    if (Math.random() < 0.3) S.fx.mote(v3(cl.pos.x, cl.pos.y + 1.6 + Math.random(), cl.pos.z), '#c8a8ff', 0.18, 0.6);
    if (St.lead >= LEAD.length && !cl.walkTo && p.pos.z > 34 && !F.ch1Square) { F.ch1Square = 1; ch1Square(); }
  }
  async function talkChalk() { await lines([['dusk1', 'Tessa. Thea. Tamsin. It began with a T, I\'m nearly sure. I write them on the door, and every morning none of them is right.', 'worry'], ['wren', 'I knew a woman who lost hers. She got it back.', 'smile'], ['dusk1', 'Did she? Then I\'ll keep writing.', 'shy']]); }
  async function talkOldMan() { await lines([['dusk2', 'Sixty years I\'ve sat on this step. My wife called me something, every morning, with tea. I can hear the tea. I can\'t hear the word.', 'sad'], ['wren', 'I gave one away, in the dark. A voice. I know how it feels.', 'sad'], ['dusk2', '...Then sit a minute, if you like. Two of us missing something is almost company.', 'smile']]); }
  async function talkBaker() { await lines([['dusk3', 'I\'m the baker. Probably. There\'s an oven, and flour on my arms, and I keep waking up at four. That\'s a baker, isn\'t it?', 'ask'], ['wren', 'It sounds like one.', 'smile'], ['dusk3', 'Good. Then I\'ll bake. Someone has to, names or not.', 'joy']]); }
  async function talkChild() { await lines([['dusk4', 'Do you know my name? Everybody calls me "you" now. "You, come here." "You, stop that."', 'ask'], ['wren', 'Not yet. But I think the lamps might. Things that shine listen to each other.', 'smile'], ['dusk4', 'Then light them. Quick. I\'m tired of being "you".', 'fierce']]); }
  async function petCat(i) { const c = S.star.cats[i]; S.audio.sfx('talk'); S.fx.burst(v3(c.x, c.g.position.y + 0.5, c.z), ['#ffd27a', '#ffffff'], 6, 0.8, 0.12, { up: 1, life: 0.6 });
    const said = [['narr', 'The cat lets her. It looks at her as if it knows exactly what it is called, and has no intention of telling anyone.']], more = [['narr', 'Mrrp.']];
    await lines(F['petted' + i] ? more : said); F['petted' + i] = 1; }
  async function talkMirelle() {
    if (F.metMirelle) { await lines([['mirelle', 'Look for the ash that glows. That\'s a name that hasn\'t gone out yet. Catch it before it does.', 'worry']]); return; }
    F.metMirelle = 1;
    await lines([['mirelle', 'You\'re new. You\'re glowing. Why are you glowing?', 'surprise'], ['wren', 'It\'s a long story. Half of it isn\'t mine.'],
      ['mirelle', 'I\'m the lamplighter. Mirelle. I think. That\'s what my pole says, anyway; I scratched it on before I forgot.', 'worry'],
      ['mirelle', 'The ash is everybody\'s names, did he tell you? Most of it\'s just grey now. But some of it still glows, if you look. Those ones can still be given back.', 'sad']]);
  }
  async function ch1Square() {
    await run(async () => {
      const X = S.star.SX, H = S.star.height, W = S.star.WALL;
      S.ui.cine(true); S.cam.move(v3(X - 5, H(X, 36) + 2.5, 34), v3(X, H(X, 50) + 3, W.z), v3(X - 3.5, H(X, 38) + 2.2, 37), v3(X, H(X, 50) + 3, W.z), 5, 46);
      await lines([['caelum', 'The Lamp Square. That wall used to have the whole sky painted on it. Every star with its name. Now it\'s just a wall.', 'sad'],
        ['caelum', 'Here\'s the debt, Wren, the whole of it. Some of the ash still glows: names that haven\'t gone out. Catch them, and give them back to the people who lost them. Then give the wall back its sky.'],
        ['wren', 'How will I know whose is whose?', 'ask'], ['caelum', 'You\'ll hear it. You\'re the only one in this city who can still hear a name. That\'s rather why I needed you.', 'smile']]);
      S.ui.cine(false); S.cam.endCine(0.6);
      const cl = A().npcs.find(n => n.id === 'caelum'); cl.walkTo = null; cl.pos.set(X + 5.2, H(X + 5.2, 41), 41); cl.yaw = -2.2; cl.fixed = true; cl.talk = talkCaelumSquare; St.lead = null;
      St.carry = new Set(); St.given = 0; S.star.addNames(NAMESPOTS);
      for (const [i, [id]] of RENAME.entries()) { const n = A().npcs.find(q => q.id === id); if (n) { const orig = n.talk; n.nameIdx = i; n.talk = () => St.carry.has(i) ? giveName(i) : orig(); } }
      St.things.push({ id: 'wall', x: X, z: W.z - 1.4, r: 3.2, label: 'PAINT the wall', fn: paintWall, hidden: true });
      S.ui.goal('Catch the names still glowing in the ash, and give them back (0 of 4)');
    });
  }
  async function talkCaelumSquare() {
    const n = St.given || 0;
    if (n < 4) await lines([['caelum', n ? 'That\'s ' + n + '. Can you hear it? The street remembering.' : 'Walk the road. Where the ash glows, put out your hand. It will come to you.', 'smile']]);
    else if (!F.mural) await lines([['caelum', 'The wall, then. Paint what you like. Stars are very forgiving about likenesses.', 'smile']]);
    else await lines([['caelum', 'Debt paid. Come up to the roof later, if you like. There\'s something I owe you, too.', 'sad']]);
  }
  // ---- the names: glowing flakes of ash drifting in the street. She catches one and hears it; she gives it back to
  // whoever lost it, and that stretch of the street wakes (its lamp, its windows) by itself
  const RENAME = [['dusk1', 'Tamsin', 'TAMSIN! It was Tamsin! Oh, I wrote it on the door last spring and rubbed it out!', 0], ['dusk2', 'Edmund', 'Edmund. She called me Edmund, and she put too much honey in the tea, every single morning.', 1],
    ['dusk3', 'Bryn', 'Bryn. Bryn the baker. Not probably. Definitely. Who wants bread?', 2], ['dusk4', 'Wick', 'WICK! I\'m Wick! Everybody, I\'m WICK!', 3]];
  const NAMESPOTS = [[2.4, 3.0], [-2.2, 22.5], [1.8, -30.5], [-1.2, 11.0]];   // each name has drifted a long way from its owner
  St.catchName = async function (i) {   // called by the street when she reaches a glowing flake
    if (St.busy || St.carry.has(i)) return; St.carry.add(i);
    await run(async () => { const [, nm] = RENAME[i], p = A().player; S.audio.sfx('word'); S.star.caught(i, p);
      await lines([['narr', 'The ash settles into her hand, warm as a cup, and says, very quietly, a name: ' + nm + '.'],
        ['wren', St.carry.size + St.given === 1 ? 'Someone in this street is missing this. Every morning, they wake up without it.' : nm + '. I\'ll find you.', 'sad']]);
      S.ui.toast('You carry a name: ' + nm.toUpperCase() + '. Find who lost it.'); });
  };
  async function giveName(i) {
    const [id, nm, line, lampI] = RENAME[i], n = A().npcs.find(q => q.id === id), p = A().player; St.carry.delete(i); St.given++; (St.givenNames = St.givenNames || []).push(nm);
    p.yaw = Math.atan2(n.pos.x - p.pos.x, n.pos.z - p.pos.z);
    { const dx = n.pos.x - p.pos.x, dz = n.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1, px = -dz / d, pz = dx / d, mx = (n.pos.x + p.pos.x) / 2, mz = (n.pos.z + p.pos.z) / 2, sd = (S.star.SX - mx) * px + (0 - 0) * pz > 0 ? 1 : -1;   // from the side, the road side, so both faces show
      S.ui.cine(true); S.cam.move(v3(mx + px * 3.0 * sd, n.pos.y + 1.65, mz + pz * 3.0 * sd), v3(mx, n.pos.y + 1.4, mz), v3(mx + px * 2.5 * sd, n.pos.y + 1.6, mz + pz * 2.5 * sd), v3(mx, n.pos.y + 1.4, mz), 3, 40); }
    await lines([['wren', 'I think this is yours.', 'smile']]);
    S.star.giveBack(i, n); await wait(0.9);
    S.ui.NAMES[id] = nm; n.fig.anim.storyExpr = 'joy';
    await lines([[id, line, 'joy']]);
    S.star.light(S.star.lamps[lampI]); S.star.wake(lampI); S.star.thinAsh(); await wait(0.5);
    await lines([['narr', 'Up and down that stretch of the road, the lamp catches by itself, and the windows warm, one after another, like people waking.']]);
    S.ui.cine(false); S.cam.endCine(0.6);
    if (St.given < 4) S.ui.goal('Catch the names still glowing in the ash, and give them back (' + St.given + ' of 4)');
    else { await lines([['mirelle', 'Every lamp on the road. Every one! And my pole was right: Mirelle. I\'m Mirelle. I\'ll never scratch it off again.', 'joy'], ['caelum', 'Now the wall, Wren.', 'smile']]);
      St.things.find(q => q.id === 'wall').hidden = false; S.ui.goal('Paint the sky back onto the wall in the Lamp Square'); }
  }
  // ---- the first mural: a constellation, star by star, placed by her hand
  const CONST = [[0.18, 0.62], [0.3, 0.38], [0.44, 0.5], [0.52, 0.24], [0.64, 0.42], [0.78, 0.3], [0.86, 0.6]];   // where the old sky\'s stars were: faint marks in the plaster
  // ---- the mural, painted on the wall itself: the faint marks glow; touch one and she climbs her ladder to it and
  // paints it gold; the lines join in the air of the wall; when the last is on, the whole constellation lifts off the
  // plaster and rises into the real sky over Starhaven, and stays there
  St.muralTest = () => muralInWorld();   // (tests: the wall alone)
  function muralInWorld() {
    return new Promise(res => {
      const X = S.star.SX, H = S.star.height, W = S.star.WALL, base = H(X, W.z), fz = W.z - 0.46, p = A().player, scene = S.gfx.scene;
      const pos = CONST.map(([u, v]) => v3(X + 6.5 - u * 13, base + 3.2 + (0.5 - v) * 5.6, fz));
      // the ladder, leaning on the wall
      const ladder = new THREE.Group(); scene.add(ladder);
      for (const sd of [-1, 1]) { const r = S.gfx.mesh(new THREE.BoxGeometry(0.08, 6, 0.08), '#8a6440', { inkW: 0.6 }); r.position.set(sd * 0.3, 3, 0); ladder.add(r); }
      for (let k = 0; k < 12; k++) { const r = S.gfx.mesh(new THREE.BoxGeometry(0.6, 0.06, 0.06), '#8a6440', { ink: false }); r.position.y = 0.4 + k * 0.48; ladder.add(r); }
      ladder.rotation.x = -0.18; ladder.position.set(X, base, fz - 0.9);
      const marks = pos.map(pp => { const s = S.gfx.glowSprite('#c8c4ff', 0.9, 0.5); s.position.copy(pp).add(v3(0, 0, -0.05)); scene.add(s); return s; });
      const line = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.9 })); scene.add(line);
      const done = [], starObjs = []; St.muralDone = done;   // (tests read how many are painted)
      S.cam.cine(v3(X, base + 3.4, fz - 9.5), v3(X, base + 3.0, fz), 50);
      S.ui.tip(S.input.device === 'pad' ? 'Choose a faint mark with {aim}, and {pick} to paint it. One by one.' : S.input.touch ? 'Touch the faint marks on the wall, one by one.' : 'Click the faint marks on the wall, one by one (or {aim} to choose, {interact} to paint).', 30000);   // it stays while she paints: a player who looked away still knows what the wall wants
      const paint = async i => {
        if (done.includes(i)) return; done.push(i); const pp = pos[i];   /* every tap counts, however quick */
        ladder.position.x = pp.x; p.pos.set(pp.x + 0.05, Math.max(base, pp.y - 1.45), fz - 0.75); p.yaw = 0; p.pose = 'cheer'; p.fig.anim.storyExpr = 'smile';
        S.audio.harp(done.length + 1); S.fx.burst(pp, ['#ffd890', '#fff4d0', '#c8a8ff'], 12, 1.4, 0.16, { life: 0.7 });
        marks[i].material.color.set('#fff0b0'); marks[i].scale.setScalar(1.4); const st = S.gfx.glowSprite('#fff6d0', 0.5, 1); st.position.copy(pp).add(v3(0, 0, -0.08)); scene.add(st); starObjs.push(st);
        line.geometry.setFromPoints(done.map(k => pos[k].clone().add(v3(0, 0, -0.07))));
        clearTimeout(p.poseT); p.poseT = setTimeout(() => { p.pose = null; }, 350);
        if (done.length === CONST.length) finish();
      };
      const finish = async () => {
        window.removeEventListener('pointerdown', onTap, true); S.ui.padHook = null; scene.remove(selRing); S.audio.sfx('chime'); await wait(0.6);
        // it lifts off the wall and climbs into the sky
        p.pos.set(X - 1.6, base, fz - 2.5); S.cam.move(v3(X, base + 2, fz - 14), v3(X, base + 4, fz), v3(X, base + 1.4, fz - 16), v3(X, base + 22, fz + 30), 4.2, 56);
        const sky = new THREE.Group(); scene.add(sky); const all = [...starObjs, ...marks, line]; all.forEach(o => { scene.remove(o); sky.add(o); });
        for (let k = 0; k <= 90; k++) { const u = S.smooth(k / 90); sky.position.set(0, u * 30, u * 60); sky.scale.setScalar(1 + u * 2.2); if (k % 10 === 0) S.fx.burst(v3(X, base + 3 + u * 30, fz + u * 60), ['#fff0c8', '#c8a8ff'], 6, 2, 0.3, { life: 0.8 }); await wait(0.035); }
        starObjs.forEach(s => s.scale.setScalar(1.2)); S.fx.shockwave(v3(X, base + 33, fz + 60), '#fff0c8', 30, 2, true); S.audio.sfx('stair');
        scene.remove(ladder); await wait(0.6); res(done.slice());
      };
      const rc = new THREE.Raycaster(); rc.layers.enableAll(); const ndc = new THREE.Vector2();
      const onTap = e => { if (!S.story.busy) return; const r = S.gfx.renderer.domElement.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); rc.setFromCamera(ndc, S.gfx.camera);
        let best = -1, bd = 0.9; pos.forEach((pp, i) => { if (done.includes(i)) return; const d = rc.ray.distanceToPoint(pp); if (d < bd) { bd = d; best = i; } }); if (best >= 0) { e.stopPropagation(); e.preventDefault(); paint(best); } };
      window.addEventListener('pointerdown', onTap, true);
      // with a controller or the keys: a gold ring on one mark; left and right move it (left to right across the wall), A or E paints it
      const order = () => pos.map((_, i) => i).filter(i => !done.includes(i)).sort((a, b) => CONST[a][0] - CONST[b][0]);
      let sel = order()[0]; const selRing = S.gfx.glowSprite('#ffe8a0', 1.7, 0.95); scene.add(selRing);
      const move = dir => { const o = order(); if (!o.length) return; let k = o.indexOf(sel); k = k < 0 ? 0 : (k + dir + o.length) % o.length; sel = o[k]; S.audio.sfx('talk'); };
      S.ui.padHook = act => { if (act === 'left' || act === 'up') { move(-1); return true; } if (act === 'right' || act === 'down') { move(1); return true; }
        if (act === 'interact' || act === 'attack') { if (sel != null && !done.includes(sel)) { const was = sel; move(1); paint(was); } return true; } return false; };
      if (S.test && S.test.auto) CONST.forEach((_, i) => setTimeout(() => paint(i), 400 + i * 500));
      const pulse = setInterval(() => { if (!marks[0].parent) return clearInterval(pulse); marks.forEach((m, i) => { if (!done.includes(i)) m.material.opacity = 0.35 + Math.sin(performance.now() * 0.004 + i) * 0.2; });
        if (sel != null && !done.includes(sel)) { selRing.visible = S.input.device !== 'touch'; selRing.position.copy(pos[sel]).add(v3(0, 0, -0.1)); selRing.scale.setScalar(1.7 + Math.sin(performance.now() * 0.008) * 0.15); } else selRing.visible = false; }, 60);
    });
  }
  async function paintWall(t) {
    t.done = true; const X = S.star.SX, H = S.star.height, W = S.star.WALL;
    S.ui.cine(true); S.cam.move(v3(X + 2, H(X, 44) + 2.2, 43), v3(X, H(X, 50) + 3.2, W.z), v3(X + 1, H(X, 44) + 2.4, 44.5), v3(X, H(X, 50) + 3.2, W.z), 3, 50);
    await lines([['narr', 'In the plaster, if you look closely enough, there are marks where the old stars were. Mirelle brings a pot of the Dusk House\'s blue. Somebody brings a ladder.']]);
    const order = await muralInWorld(); F.mural = order.join(''); drawMural(order);
    if (S.star.ash) S.star.ash.visible = false; S.audio.sfx('stair');
    return paintWallAfter();
  }
  // the wall with her sky on it (in the order she set the stars; in any later part, as it was left)
  function drawMural(order) {
    if (!order || !order.length) order = (F.mural ? String(F.mural).split('').map(Number) : CONST.map((_, i) => i)).filter(i => CONST[i]);
    const m = S.star.mural, g = m.ctx, Wd = m.canvas.width, Ht = m.canvas.height;   // the wall takes the painting
    const gr = g.createLinearGradient(0, 0, 0, Ht); gr.addColorStop(0, '#141a4a'); gr.addColorStop(1, '#3a2a6a'); g.fillStyle = gr; g.fillRect(0, 0, Wd, Ht);
    g.fillStyle = 'rgba(255,255,255,0.75)'; for (let k = 0; k < 90; k++) { g.beginPath(); g.arc((k * 131) % Wd, (k * 71) % Ht, (k % 3) * 0.5 + 0.4, 0, 6.3); g.fill(); }
    g.strokeStyle = 'rgba(255,240,200,0.8)'; g.lineWidth = 2.5; g.beginPath(); order.forEach((i, k) => { const [x, y] = CONST[i]; k ? g.lineTo(x * Wd, y * Ht) : g.moveTo(x * Wd, y * Ht); }); g.stroke();
    g.save(); g.shadowColor = '#ffe8a0'; g.shadowBlur = 18; g.fillStyle = '#fff8d8'; CONST.forEach(([x, y]) => { g.beginPath(); g.arc(x * Wd, y * Ht, 6, 0, 6.3); g.fill(); }); g.restore();
    m.tex.needsUpdate = true; if (!St.wallGlowOn) { St.wallGlowOn = 1; S.star.wallGlow(); }
  }
  async function paintWallAfter() {
    const X = S.star.SX;
    // the people of the road come up to the square to see it
    [['dusk1', -3.2, 41.5], ['dusk2', -1.2, 40.6], ['dusk3', 1.4, 40.8], ['dusk4', 3.0, 42.2], ['mirelle', 4.4, 43.6]].forEach(([id, dx, z]) => { const n = A().npcs.find(q => q.id === id); if (n) { n.pos.set(X + dx, 0, z); n.yaw = 0; n.fixed = true; n.fig.anim.storyExpr = 'joy'; } });
    await lines([['narr', 'When the last star goes on, the ash stops falling. Not slowly. All at once, as if someone had remembered to close a door.'],
      ['mirelle', 'What do we call it? It needs a name. Everything up here needs a name; we found that out the hard way.', 'ask']]);
    const c = await S.ui.choose(['"The Lamplighter."', '"The Wren."', '"Mirelle\'s Lamps."']); F.muralName = ['Lamplighter', 'Wren', 'Lamps'][c];
    await lines(c === 1 ? [['caelum', 'The Wren. Bold. I approve. Now everyone in the city will have your name in their mouth, every clear night.', 'joy']] : c === 2 ? [['mirelle', 'MINE? On the wall? Forever?', 'joy'], ['caelum', 'Forever is a long time up here. But yes.', 'smile']] : [['caelum', 'The Lamplighter. Someone who goes about in the dark making it less so. That\'s what you are to this city tonight, whether you meant it or not.', 'smile']]);
    await lines([['caelum', 'That\'s the debt paid, Wren. All of it.'], ['wren', 'Then why do you look like you\'re about to apologise?', 'ask'], ['caelum', '...Come up to the roof. Not now. Later. There\'s something you should hear, and I\'d rather say it somewhere with a view.', 'sad']]);
    S.ui.cine(false); S.cam.endCine(0.6);
    await theRoof();
  }
  // ---- the roof: the truth about the Tether
  async function theRoof() {
    const a = A(), p = a.player, X = S.star.SX; await S.ui.fade(true);
    S.star.buildRoof(); const R = S.star.ROOF;
    await S.ui.page('LATER, ON THE ROOF', null, 'The lamps are all still burning. Somebody down in the square is singing, badly, a song with a lot of names in it. Caelum has two cups and something in a bottle that smells of plums.');
    for (const n of a.npcs) if (n.id !== 'caelum') n.hidden = true;
    const cl = a.npcs.find(n => n.id === 'caelum'); cl.hidden = false; cl.fixed = true; cl.walkTo = null; cl.pose = null; cl.talk = null;
    cl.pos.set(X + R.x1 - 1.0, R.y, 44.6); cl.yaw = -Math.PI / 2 - 0.4; p.pos.set(X + R.x1 - 1.3, R.y, 42.6); p.yaw = 0.3; p.pose = null; p.control = false; S.cam.snapBehind();
    const mid = v3((p.pos.x + cl.pos.x) / 2, R.y + 1.35, (p.pos.z + cl.pos.z) / 2);   // two people at a parapet, from along the roof
    S.ui.cine(true); S.cam.move(v3(X + R.x0 + 1.2, R.y + 1.9, 39.6), mid, v3(X + R.x0 + 2.2, R.y + 1.7, 40.4), mid, 6, 40);
    await S.ui.fade(false);
    await lines([['caelum', 'To the debt. Paid in full, with interest, and a constellation.', 'smile'], ['wren', 'To the debt.', 'smile'],
      ['narr', 'His sketchbook is open on the parapet. The city, the way it was, every roof. And on the facing page, a face he has drawn a great many times and not quite got right. Hers.'],
      ['wren', 'You draw?', 'surprise'], ['caelum', 'Badly. You paint. I thought you might forgive the one thing in me that\'s like you.', 'shy']]);
    S.cam.move(v3(p.pos.x - 2.4, R.y + 1.6, 42.0), v3(cl.pos.x, R.y + 1.55, cl.pos.z), v3(p.pos.x - 2.0, R.y + 1.55, 42.3), mid, 5, 38);
    await lines([['caelum', 'You feel it, don\'t you. Where I am. All the time, like the sun on your back with your eyes shut.', 'sad'], ['wren', 'Since the Umbra. I thought it was his light, wearing off.', 'worry'],
      ['caelum', 'It isn\'t wearing off. When I gave you half my star, I tied it to mine, so it wouldn\'t go out. A Tether. Yours to mine, for as long as we both shine.'],
      ['caelum', 'I didn\'t ask. You were dead. I couldn\'t ask, and I couldn\'t not.', 'sad']]);
    S.star.tether(p, cl); S.audio.sfx('word');
    await lines([['narr', 'And there it is, now that she knows to look: a thread of light, fine as a hair, from her heart to his.']]);
    const c = await S.ui.choose(['Be angry', 'Ask if it can be undone', 'Take his hand']); F.tether = ['angry', 'undo', 'hand'][c];
    if (c === 0) await lines([['wren', 'You tied yourself to me while I was dead. Without asking. And you let me walk up your whole road, light your lamps, paint your wall, before you told me.', 'fierce'],
      ['caelum', 'Yes. Be angry. Be as angry as you like; you\'ve earned every bit of it. I\'d rather that than you being polite.', 'sad'], ['narr', 'She is. He doesn\'t look away once.']]);
    else if (c === 1) await lines([['wren', 'Can it be undone?', 'ask'], ['caelum', 'I don\'t know. Nobody\'s ever wanted to badly enough to find out. If you want to, I\'ll help you look. I mean that.', 'sad'], ['wren', 'Even if it costs you?'], ['caelum', 'Especially then.', 'smile']]);
    else await lines([['narr', 'She takes his hand. The thread between them brightens, gold for a moment instead of violet.'], ['caelum', '...Don\'t. Not yet. Be angry with me first. I want you to have been angry with me first.', 'shy'], ['wren', 'Fine. Tomorrow. I\'ll be furious tomorrow.', 'smile']]);
    // and over the rim of the world, a gold that is not the dawn
    S.star.tether(null); S.audio.sfx('howl'); S.cam.shake(0.3);
    S.cam.move(v3(X + R.x0 + 1.2, R.y + 2.0, 47), v3(X + 10, R.y + 3, -60), v3(X + R.x0 + 1.4, R.y + 2.4, 46.5), v3(X + 6, R.y + 4, -90), 5, 52);
    const gold = S.gfx.glowSprite('#ffd27a', 90, 0); gold.position.set(X + 6, R.y + 6, -150); S.gfx.scene.add(gold);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(160, 3), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0, fog: false })); line.position.set(X + 6, R.y + 4, -150); S.gfx.scene.add(line);
    for (let i = 0; i < 18; i++) { const bn = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4.5), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0, fog: false })); bn.position.set(X - 60 + i * 7.5, R.y + 6.5 + (i % 3), -149); S.gfx.scene.add(bn); line.userData[i] = bn; }
    for (let k = 0; k < 30; k++) { const u = k / 30; gold.material.opacity = u * 0.8; line.material.opacity = u; for (let i = 0; i < 18; i++) line.userData[i].material.opacity = u * 0.9; await wait(0.05); }   // the Dawn's line, its banners
    await lines([['narr', 'Low on the edge of the night, a line of gold. Not the dawn. Too even for the dawn. Banners.'],
      ['narr', 'A herald\'s voice, carried a very long way: Lord Rowan of the Dawn House names the Dusk House thief. It has taken what was his. He is coming to take it back.'],
      ['wren', 'He means me.', 'worry'], ['caelum', 'He means you. Finish your drink, Wren. It\'s going to be a long war.', 'sad']]);
    S.ui.cine(false); await S.ui.fade(true);
    await S.ui.page('END OF CHAPTER 1 · ASHES', null, 'Four lamps lit, four names given back, a constellation on the wall, and a thread of light from her heart to his. The Dawn marches on Dusk. Next: the Interlude, the Ash Yard.');
    S.go('jumpAsh');
    location.reload();
  }

  // ---------------------------------------------------------------- the Interlude: the Ash Yard
  // Three nights before the Dawn reaches the walls. Caelum takes her into the burned quarter to teach her what the
  // Dusk House means by painting: a bridge of light over a fall, then a ward of it between her and something with teeth.
  St.jumpAsh = () => run(ashBegin);
  const AX = () => S.ash.AX;
  const ashSave = () => S.save.put('ash', { pits: S.ash.PITS.map(q => q.painted), zones: S.ash.ZONES.filter(z => z.done).map(z => z.id) });
  async function ashBegin() {
    const a = A(), p = a.player; S.save.reach('jumpAsh'); S.ash.build(); const X = AX(), prog = S.save.get().ash;
    St.step = 'ash'; St.forceHour = null; St.hourSpeed = null; F.armed = 1; F.dressed = 1; F.ranDark = 1; F.canPaint = 0; F.wolvesAwake = 0;
    p.climb = false; p.air = false; p.vy = 0; p.pose = null; p.control = !St.busy; setButtons(false);
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0;
    for (const w of a.wolves) if (!w.kind) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); }   // nothing from the wood follows her here
    if (a.star) a.star.g.visible = false;
    A().dressPlayer(LIT()); A().wristRing(); p.hp = S.T.hearts; p.ink = S.T.inkMax; S.ui.wings();
    let cl = a.npcs.find(n => n.id === 'caelum'); if (!cl) cl = a.addNpc('caelum', 'caelum', 0, 0, 0);
    Object.assign(cl, { hidden: false, fixed: true, pose: null, walkTo: null, talk: talkCaelumAsh }); cl.fig.anim.storyExpr = null;
    if (!St.things.some(t => t.id === 'ashlore0')) S.ash.LORE.forEach((l, i) => St.things.push({ id: 'ashlore' + i, x: l.x, z: l.z, r: 2.2, label: ['LOOK at the chalked door', 'LOOK at the drawing', 'LOOK at the bell'][i], fn: t => ashLore(t, i) }));
    if (!St.things.some(t => t.id === 'ashspot0')) S.ash.SPOTS.forEach((sp, i) => St.things.push({ id: 'ashspot' + i, x: sp.x, z: sp.z, r: 2.6, label: 'PAINT the bridge', fn: t => paintBridge(t, i), hidden: true }));
    if (prog && (prog.zones.length || prog.pits.some(Boolean))) { await ashResume(prog); return; }
    await S.ui.page('INTERLUDE · THE ASH YARD', null, 'Three nights before the Dawn reaches the walls. Caelum takes her down into the burned quarter, where nobody goes any more, to show her what the Dusk House means by painting.');
    p.pos.set(X, 0, -24); p.yaw = 0; cl.pos.set(X - 1.7, 0, -22.4); cl.yaw = 0.4; S.cam.snapBehind();
    S.gfx.setHour('ash'); St.hourNow = 'ash'; St.hourK = 1; St.seen.ashyard = 1;
    S.ui.cine(true); S.cam.move(v3(X + 3.5, 1.8, -19), v3(X - 0.8, 1.4, -23.4), v3(X + 2.6, 1.7, -19.6), v3(X - 0.8, 1.4, -23.4), 5, 40);
    await S.ui.fade(false);
    await lines([['caelum', 'The old Ember Ward. The Dawn burned it in the last war, and the ash never left. It gathers. On bad nights it gets up and walks about.'],
      ['wren', 'And you brought me here on a bad night. On purpose.', 'fierce'],
      ['caelum', 'Rowan\'s army will be at the walls in three days. You fight like a hunter, which is good. I want you to fight like a painter.', 'smile'],
      ['caelum', 'Go on in. I\'ll be right behind you. Mostly.']]);
    S.ui.cine(false); S.cam.endCine(0.8); S.ui.area('THE ASH YARD', 'The burned quarter, where the ash gets up and walks');
    S.ui.goal('Walk into the Ash Yard'); S.ash.armed = true; S.ash.checkpoint = -24;
  }
  // back into the Yard partway: what was painted stays painted, what was cleared stays quiet, and she starts by the
  // last thing she finished
  async function ashResume(prog) {
    const a = A(), p = a.player, X = AX(), Z = S.ash.ZONES, P = S.ash.PITS;
    for (const z of Z) if (prog.zones.includes(z.id)) z.done = true;
    for (let i = 0; i < 2; i++) if (prog.pits[i]) { await S.ash.paintBridge(i, true); const t = St.things.find(q => q.id === 'ashspot' + i); t.done = true; }
    if (Z[0].done) St.things.find(q => q.id === 'ashspot0').hidden = false; if (Z[1].done) St.things.find(q => q.id === 'ashspot1').hidden = false;
    F.canPaint = P[0].painted ? 1 : 0;
    let cz, goal;
    if (P[1].painted) { cz = 42; goal = 'Go into the square'; moveCaelum(-8, 36, 0.4); }
    else if (Z[1].done) { cz = 30; goal = 'Paint a way over the second fall'; moveCaelum(-7.5, 30.5, 0.6); }
    else if (P[0].painted) { cz = 9.6; goal = 'Cross, and clear the yard beyond'; moveCaelum(-2.5, -1.6, 0.5); }
    else if (Z[0].done) { cz = -2; goal = 'Paint the bridge over the fallen cellars'; moveCaelum(-2.5, -1.6, 0.5); }
    else { cz = -24; goal = 'Walk into the Ash Yard'; moveCaelum(-1.7, -22.4, 0.4); }
    p.pos.set(X, 0, cz); p.yaw = 0; S.cam.snapBehind(); S.ash.checkpoint = cz;
    S.gfx.setHour('ash'); St.hourNow = 'ash'; St.hourK = 1; St.seen.ashyard = 1;
    await S.ui.fade(false); S.ui.area('THE ASH YARD', 'Where she left off'); S.ui.goal(goal); S.ash.armed = true;
  }
  async function ashLore(t, i) {   // what the Ember Ward left behind it
    t.done = true;
    if (i === 0) await lines([['narr', 'A door, still standing in a house that isn\'t. Chalked all over it, names, dozens of them, in different hands. The last one stops halfway through a word.'],
      ['wren', 'They wrote their names where somebody would find them. In case nobody else remembered.', 'sad']]);
    else if (i === 1) await lines([['narr', 'Soot over chalk, low on the wall where a child could reach: a house, a cat, and the sky full of stars. Every star has a face.'], ['wren', 'Somebody painted here before me.', 'smile']]);
    else await lines([['narr', 'The ward\'s bell, melted to a puddle of bronze and set hard. Half its motto is still legible round the lip: ...EVERY NAME A LIGHT.'], ['wren', 'Every name a light. That\'s what the lamps were for.', 'sad']]);
  }
  async function talkCaelumAsh() {
    const pz = A().player.pos.z, P = S.ash.PITS;
    if (!P[0].painted) await lines([['caelum', 'Look at the fall the way you looked at the wall. The lines are still there.']]);
    else if (!P[1].painted) await lines([['caelum', 'The big ones carry a door. Go round it, or wait for the slam and cut while it is stuck. A ward burns them too.'], ['caelum', 'And dodge, then strike at once. Your body knows more than you think it does.', 'smile']]);
    else await lines([['caelum', pz > 40 ? 'Whatever sits in that square has been sitting there since the fire. Be careful, Wren.' : 'One more fall, and then the square.', 'worry']]);
  }
  function moveCaelum(x, z, yaw) { const cl = A().npcs.find(n => n.id === 'caelum'); if (cl) { cl.pos.set(AX() + x, 0, z); cl.yaw = yaw || 0; cl.hidden = false; } return cl; }
  async function ashEvent(name, w) {
    if (name === 'ashClear') ashSave();
    if (name === 'ashClear' && w === 'a') {
      await run(async () => { const X = AX(); moveCaelum(-2.5, -1.6, 0.5); await wait(0.6);
        S.ui.cine(true); S.cam.move(v3(X + 3, 2.6, -3.5), v3(X, 0, 5), v3(X + 2.4, 2.4, -2.8), v3(X, 0, 5), 4, 44);
        await lines([['wren', 'They just... fall apart. Like ash does.'], ['caelum', 'Like ash does. Now: there was a bridge here once, over the cellars. You can still see where it was, if you look the way you looked at the wall.'],
          ['wren', 'Faint lines. Like the marks of the old stars.', 'surprise'], ['caelum', 'You painted a sky onto a wall, and it went up into the real one. Try something smaller.', 'smile']]);
        S.ui.cine(false); S.cam.endCine(0.8); });
      St.things.find(t => t.id === 'ashspot0').hidden = false; S.ui.goal('Paint the bridge over the fallen cellars');
      S.ui.tip('Stand by the faint lines and press {paint} (or {interact}).');
    }
    if (name === 'ashClear' && w === 'b') {
      await run(async () => { moveCaelum(-7.5, 30.5, 0.6); S.ash.checkpoint = 30;
        await lines([['caelum', 'Not bad, for a hunter. Another fall ahead, and the bridge was on the left side, by the look of it.'], ['wren', 'And past it?'], ['caelum', 'The square. Where it all started burning.', 'worry']]); });
      St.things.find(t => t.id === 'ashspot1').hidden = false; S.ui.goal('Paint a way over the second fall');
    }
    if (name === 'wardenWake' && !F.wardenSeen) { F.wardenSeen = 1; S.ui.area('THE ASH WARDEN', 'What the fire left standing, wearing the Dawn\'s colours'); S.ui.goal('Bring down the Ash Warden'); }
    if (name === 'wardenHalf') { S.ui.toast('The ash closes over every cut. Make it charge through your paint!'); moveCaelum(-11, 47, 0.6); }
    if (name === 'special' && !St['told' + w]) { St['told' + w] = 1; S.ui.toast({ rise: 'RISING CUT: a strike straight out of a roll.', wheel: 'WHEEL KICK: a strike out of a cartwheel hits all round her.', star: 'FALLING STAR: a strike out of an aerial lands on everything near.' }[w]); }
    if (name === 'wardenDown') await run(ashEnd);
  }
  async function paintBridge(t, i) {
    t.done = true; const p = A().player, sp = S.ash.SPOTS[i], P = S.ash.PITS[i], X = AX();
    p.pos.set(sp.x, 0, sp.z - 0.6); p.yaw = 0; p.pose = 'cheer'; p.fig.anim.storyExpr = 'smile';
    S.ui.cine(true); S.cam.move(v3(X + 6, 3.2, P.z0 - 4), v3(X + (P.bx0 + P.bx1) / 2, 0, (P.z0 + P.z1) / 2), v3(X + 5, 3.4, P.z0 - 3), v3(X + (P.bx0 + P.bx1) / 2, 0.2, (P.z0 + P.z1) / 2), 3, 44);
    await wait(0.5); await S.ash.paintBridge(i); ashSave(); p.pose = null; await wait(0.4);
    if (i === 0) {
      F.canPaint = 1; A().player.ink = S.T.inkMax;
      await lines([['wren', 'It holds. It actually holds.', 'surprise'], ['caelum', 'Paint is only light that has been told what to be. A bridge, today. Or a wall, between you and something with teeth.', 'smile'],
        ['caelum', 'Lay one down in front of you and anything made of ash that walks through it will burn. Embers die on it. And anything that charges through it stops.']]);
      S.ui.cine(false); S.cam.endCine(0.8); S.ui.goal('Cross, and clear the yard beyond');
      S.ui.tip('{paint} lays a ward of light in front of you. Each costs a drop of paint; your cuts fill it back up.', 5500);
    } else {
      await lines([['caelum', 'You\'re getting quick at that.', 'smile'], ['wren', 'It\'s only a bridge. Bridges I can do.']]);
      S.ui.cine(false); S.cam.endCine(0.8); S.ui.goal('Go into the square'); moveCaelum(-8, 36, 0.4);
    }
  }
  St.toCheckpoint = () => { if (St.step === 'ash' && !St.busy) run(ashDown); if (St.step === 'ring' && !St.busy) run(ringDown); };
  async function ashDown() {
    await S.ui.fade(true); const p = A().player, X = AX(), cz = S.ash.checkpoint;
    S.ash.resetZone(); p.pos.set(X, 0, cz); p.yaw = 0; p.hp = S.T.hearts; p.ink = S.T.inkMax; p.state = 'free'; S.ui.wings(); S.cam.snapBehind();
    if (S.cam.lock) S.cam.lock = null; await S.ui.fade(false);
    await lines([['caelum', 'Up. It\'s only ash. It can knock you down; it can\'t keep you there.', 'worry']]);
  }
  async function ashEnd() {
    const a = A(), p = a.player, X = AX(), w = S.ash.warden; await wait(1.6);
    S.ui.cine(true); const at = v3(w.pos.x, 0, w.pos.z);
    S.cam.move(v3(at.x + 5, 2.4, at.z - 6), v3(at.x, 1.2, at.z), v3(at.x + 4, 2.0, at.z - 5), v3(at.x, 0.6, at.z), 5, 42);
    // what it was wearing: a banner of the Dawn House, gold thread, scorched at the edges
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), S.gfx.swayMat('#c8962e', { side: THREE.DoubleSide, amp: 0.15 })); ban.position.set(at.x, 0.08, at.z); ban.rotation.x = -Math.PI / 2 + 0.08; S.gfx.scene.add(ban);
    p.pos.set(at.x - 1.4, 0, at.z - 2.2); p.yaw = 0.5; moveCaelum(at.x - X - 2.6, at.z - 3.6, 0.4);
    await lines([['narr', 'The Warden comes apart all at once, like a fire that has finally run out of house. Under where it sat, something that did not burn.'],
      ['wren', 'A banner. Gold thread. The Dawn\'s sun.', 'surprise'], ['caelum', 'They marched under that when they burned this ward. Somebody must have dropped it, and the ash grew round it. Forty years of it.', 'sad'],
      ['wren', 'Then it can have some paint.', 'fierce']]);
    p.pose = 'cheer'; S.fx.burst(v3(at.x, 0.4, at.z), ['#c8a8ff', '#8a7aff', '#ffffff'], 30, 3, 0.3, { life: 0.8 }); S.audio.sfx('word');
    ban.material = S.gfx.swayMat('#6a58c8', { side: THREE.DoubleSide, amp: 0.15 }); await wait(0.8); p.pose = null;
    await lines([['narr', 'Violet, over the gold. Not the sun any more. A star, the way she paints them: eight points, one of them a little longer than the rest.'],
      ['caelum', 'Three days, Wren.', 'smile'], ['wren', 'Then I\'ll need more paint.', 'smile']]);
    S.ui.cine(false); await S.ui.fade(true);
    S.save.put('ash', null);   /* done: from the chapter list it starts fresh */
    toHub('jumpRing', 'ash');
    await S.ui.page('END OF THE INTERLUDE · THE ASH YARD', null, 'She can paint a bridge, and a wall of light, and she has stood in front of something three times her size and not run. The Dawn is three days out. Next: Chapter 2, the Five. Thank you for playing.');
    location.reload();
  }

  // ---------------------------------------------------------------- Chapter 2 · The Five: the Training Ring
  // The morning after the Ash Yard. Behind the Five's house, Garrick (the general, the brawler, the big brother) teaches
  // her to fight like someone who means to live: the parry, the way she already moves (roll INTO the swing at the last
  // moment); the counter; a spar for real; then his glass pit, against the clock.
  // ---- checkpoints inside a part: CONTINUE comes back to the last one, not to the start of the part
  // the end of a part: the camera holds, a cadence plays, and the place's name comes up with what she has done there
  async function partDone(name) { S.audio.sfx('word'); setTimeout(() => S.audio.sfx('chime'), 700); S.ui.area(name, '\u2726  done  \u2726'); S.ui.goal(''); await wait(2.6); }
  const cpFor = part => { const c = S.save.get().cp; return c && c.part === part ? c : null; };
  const cpPut = (part, data) => S.save.put('cp', Object.assign({ part }, data || {}));
  const cpClear = () => S.save.put('cp', null);

  // ---------------------------------------------------------------- Chapter 3 · the Hanging Vault (being built)
  // At night she paints her way up from the Tide's harbour into the Vault hung in the clouds, with the one of the Five
  // she is closest to beside her. For now the chapter opens straight at the Vault's door.
  const FIVE5 = ['caelum', 'garrick', 'iris', 'thane', 'vesper'];
  St.closest = function () {   // who she has spent the most of herself on: the evening, their scene in the city, the letter home
    const sv = S.save.get(), b = sv.bonds || {}, met = sv.hubMet || {}, score = {}; FIVE5.forEach(k => score[k] = (b[k] ? 3 : 0));
    const streetOf = { jumpRing: 'iris', jumpLib: 'garrick', jumpTether: 'thane', jumpRoofs: 'iris', jumpWall: 'vesper', jumpEvening: 'caelum' }; for (const k in met) if (streetOf[k]) score[streetOf[k]] += 1;
    const best = Math.max(...FIVE5.map(k => score[k])); const top = FIVE5.filter(k => score[k] === best); return top.includes('caelum') ? 'caelum' : top[0]; };
  St.jumpVault = () => run(vaultBegin);
  async function vaultBegin() {
    const a = A(), p = a.player; S.save.reach('jumpVault'); St.step = 'vault'; St.forceHour = 'starhaven'; F.armed = 1; F.dressed = 1; F.ranDark = 1; F.canPaint = 1; F.wolvesAwake = 0;
    p.climb = false; p.plat = null; p.air = false; p.vy = 0; p.pose = null; p.control = !St.busy; setButtons(false);
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0;
    for (const w of a.wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); } if (a.star) a.star.g.visible = false;
    A().dressPlayer(DUSK()); A().wristRing(); p.hp = S.T.hearts; p.ink = S.T.inkMax; S.ui.wings(); S.paint.load();
    S.gfx.setHour('starhaven'); St.hourNow = 'starhaven'; St.hourK = 1; St.seen.vault = 1;
    const who = St.closest(); let c = a.npcs.find(n => n.id === who); if (!c) c = a.addNpc(who, who, 0, 0, 0); Object.assign(c, { hidden: false, fixed: false, pose: null, talk: null, walkTo: null, follow: true, talkR: 1.3 }); St.vaultMate = c;
    const sv = S.save.get().vault || {}, cp = sv.cp;
    if (!cp) await S.ui.page('CHAPTER 3 · THE HANGING VAULT', null, 'The Tide House will not give its half of the oldest text. So at night, from the harbour, she paints her way up into the clouds, to the drowned palace the first Lord of the Tide hung there two hundred years ago. ' + (S.ui.NAMES[who] || who) + ' comes with her.');
    S.vault.enter(cp ? cp.n : 0, cp ? [cp.x, cp.z, 0] : null); c.pos.set(p.pos.x - 1.2, 0, p.pos.z - 1.2); S.ui.cine(false); S.cam.endCine(0.01); S.cam.snapBehind();
    await S.ui.fade(false);
    if (!cp) { await lines([[who, { caelum: 'Two hundred years, and no one has been up here. I can hear the sea in the walls.', garrick: 'Right. Rooms full of drowned men in armour. My favourite.', iris: 'It feels wrong in here. Old, and angry, and very, very wet.', thane: 'I came here once, before it went up. The Lord of the Tide was a frightened man. This is what frightened men build.', vesper: 'Quiet. Something in here is still on watch.' }[who], 'worry'],
      ['narr', 'Somewhere above, very faintly, a great deal of water is turning in the dark.']]); S.ui.tip('Chests hold the Vault\'s secrets: its chart, shell keys for the shell doors, and more. {interact} opens; drink at the springs to heal and keep your place.', 7000); }
    S.ui.goal(S.vault.goalText());
  }

  // the end of the Tidecaller: the one beside her makes the opening, she makes the cut
  St.vaultCallerEnd = function (w) {
    run(async () => { const a = A(), p = a.player, who = (St.vaultMate && St.vaultMate.id) || 'caelum', c = St.vaultMate, X = w.pos.x;
      S.ui.cine(true); S.cam.move(v3(X + 6, 3, w.pos.z - 7), v3(X, 2.4, w.pos.z), v3(X + 4, 2.4, w.pos.z - 6), v3(X, 2.6, w.pos.z), 4, 46);
      if (c) { c.pos.set(X + 2.4, 0, w.pos.z - 4.5); c.yaw = Math.atan2(X - c.pos.x, w.pos.z - c.pos.z); }
      p.pos.set(X - 2.2, 0, w.pos.z - 4.4); p.yaw = Math.atan2(X - p.pos.x, w.pos.z - p.pos.z);
      await wait(0.8);
      const MOVE = { caelum: [['caelum', 'Now. I have the sea. Go.', 'fierce'], ['narr', 'Caelum spreads his hands, and every drop of water in the Vault stops: in the walls, in the air, in the shell round the drowned Lord. Held. For one breath.']],
        garrick: [['garrick', 'Shell or no shell.', 'fierce'], ['narr', 'Garrick puts his shoulder down and goes into the water like a door. The shell bursts.']],
        iris: [['iris', 'Behind the crown, Wren! There\'s nothing there! He\'s empty!', 'fierce'], ['narr', 'Iris has seen the thread of him: there is no Lord in the armour any more, only the sea, and the sea has a seam.']],
        thane: [['thane', 'Halloran. That was your name. Halloran the First. Put it down.', 'fierce'], ['narr', 'Thane says his name, his real one, and the drowned thing in the crown hears it, and stops.']],
        vesper: [['vesper', 'Got him.', 'fierce'], ['narr', 'Vesper\'s shadow goes up his own and pins it to the floor, and the Tidecaller cannot move at all.']] };
      S.fx.shockwave(v3(X, 0.2, w.pos.z), { caelum: '#a888ff', garrick: '#ffb060', iris: '#c8a8ff', thane: '#ffe8a8', vesper: '#3a2a5a' }[who] || '#ffffff', 8, 1);
      await lines(MOVE[who] || MOVE.caelum);
      p.fig.anim.mode = 'attack'; S.audio.sfx('swing'); await wait(0.25); S.vault.callerDie(w); S.fx.burst(v3(X, 2.4, w.pos.z), ['#ffffff', '#9fe8ff', '#ffe8a8'], 60, 6, 0.35, { life: 1.2 });
      await wait(1.6);
      await lines([['narr', 'The armour falls in. The sea that was in it goes out of the Vault through every crack at once, a long sigh of water, and then the throne room is only a room, high in the cold, with the night all round it.'],
        [who, { caelum: 'Two hundred years, holding on to it. He must have been so tired.', garrick: 'That\'s the worst thing I\'ve ever hit. And I\'ve hit Caelum.', iris: 'He\'s gone. Really gone. It\'s quieter in my head.', thane: 'Rest, old man. You kept it long enough.', vesper: 'Done. Get the book. I don\'t like how quiet it is.' }[who] || '']]);
      S.ui.cine(false); S.cam.endCine(0.8); S.ui.goal(S.vault.goalText()); });
  };
  St.vaultHalf = async function () {
    const B = S.vault.built[3], sv = S.save.get().vault || {}; sv.has = sv.has || {}; sv.has.half = 1; S.save.put('vault', sv); if (B && B.half) B.half.visible = false;
    S.audio.sfx('word'); S.ui.area('THE HALF OF THE OLDEST TEXT', 'The Tide\'s half, two hundred years in the clouds');
    const who = (St.vaultMate && St.vaultMate.id) || St.closest();
    await lines([['narr', 'It is smaller than she thought. A sheaf of pages in a case of black pearl, and the first one, when she opens it, is written in a hand that moves.'],
      ['narr', 'Under her feet, very far down, something gives. The whole Vault drops a hand\'s breadth, and catches, and groans.'],
      ['wren', 'It\'s falling. It held itself up for him for two hundred years, and he\'s gone.', 'worry'],
      [who, { caelum: 'Then we go down with it, and faster. Paint me a road, Wren. I\'ll be right beside you.', garrick: 'Out. Out, out, out. Paint us something. Anything.', iris: 'The sea it held is going home. Ride it down! Paint it, and ride it!', thane: 'The water knows the way down. Give it a road and follow it.', vesper: 'Out the side. Paint. Now.' }[who] || 'Paint us a way down.']]);
    await tideFall(who);
  };
  // the way down: riding her own Tide stroke round and round the outside of the falling Vault, to the sea
  async function tideFall(who) {
    const a = A(), Td = S.tide, TX = Td.TX; Td.build(); Td.active = true; S.vault.active = false; S.vault.clearFoes();
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } St.step = 'tideFall'; St.forceHour = 'starhaven';
    const spiral = u => { const ang = u * Math.PI * 2.6 - 0.6, r = 26 + 12 * u; return new THREE.Vector3(TX + Math.cos(ang) * r, 82 - 76 * u, 10 + Math.sin(ang) * r); };
    const end = new THREE.Vector3(TX - 76, 1.4, 0), path = u => u < 0.78 ? spiral(u) : spiral(0.78).lerp(end, S.smooth((u - 0.78) / 0.22));
    const y0 = Td.vaultY(); S.ui.cine(false); await S.ui.fade(false);
    await S.flight.play({ len: 900, speed: 22, path, rings: 14, clouds: 18, rockCol: '#5a6478', ringCol: '#9fe8ff', ringName: 'Sea-light', mateCol: { caelum: '#a888ff', garrick: '#ffb060', iris: '#c8a8ff', thane: '#ffe8a8', vesper: '#6a5a8a' }[who] || '#a888ff', music: 'tidefight', noSheet: true,
      tip: 'Ride the sea down! Steer with {move}; through the rings of sea-light, round the falling stone. {dodge} for speed.',
      hours: u => { if (Td.vaultG) { Td.vaultG.position.y = y0 - u * (y0 + 30); Td.vaultG.rotation.z = u * 0.4; } return 'starhaven'; },
      says: [['f1', (S.ui.NAMES[who] || who) + ': Don\'t look at it. Look at the water. Follow the water!', 0.12], ['f2', 'The Vault comes apart above her, slowly, the way a cloud does, and the sea it held pours past her in long glittering ropes.', 0.4], ['f3', (S.ui.NAMES[who] || who) + ': The pier! Aim for the lamps!', 0.8]] });
    if (Td.vaultG) Td.vaultG.visible = false; for (const k in Td.chains || {}) Td.chains[k].visible = false; S.fx.shockwave(new THREE.Vector3(TX, 0, 10), '#9fe8ff', 60, 2.5, true); S.audio.sfx('rumble'); S.cam.shake(1);
    await tideFound(who);
  }
  // found out: the Lord of the Tide on his pier, at night, with the sea still settling
  async function tideFound(who) {
    const a = A(), p = a.player, Td = S.tide, TX = Td.TX; St.step = 'tideEnd';
    const put = (id, look, over, x, z, yaw) => { let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, TX + x, z, yaw, { over }); Object.assign(n, { hidden: false, fixed: true, follow: false, walkTo: null, talk: null }); n.pos.set(TX + x, Td.height(TX + x, z), z); n.yaw = yaw; return n; };
    const L = TPEOPLE.find(q => q[0] === 'tidelord'), N = TPEOPLE.find(q => q[0] === 'nerys');
    put('tidelord', L[1], L[2], -92, 0.4, Math.PI / 2); put('nerys', N[1], N[2], -94, -1.6, Math.PI / 2);
    for (const [id, x, z] of [['caelum', -85.5, 1.4], ['iris', -86.5, -1.5], ['vesper', -87, 1.8], [who, -84.6, -1.2]]) put(id, id, null, x, z, -Math.PI / 2);
    p.pos.set(TX - 83, 0.9, 0); p.yaw = -Math.PI / 2; p.vx = p.vz = 0; p.control = true;
    S.gfx.setHour('starhaven'); St.hourNow = 'starhaven'; St.hourK = 1;
    S.ui.cine(true); S.cam.move(v3(TX - 80, 2.6, 4.5), v3(TX - 90, 1.7, 0), v3(TX - 81, 2.4, 3.5), v3(TX - 90, 1.7, 0), 8, 44);
    await lines([['narr', 'Behind her, the Hanging Vault goes into the bay. It takes a long time, and it is very quiet, and when it is done the sea closes over it as if it had never been away.'],
      ['narr', 'At the landward end of the pier, the Lord of the Tide has been waiting. He has not brought guards. He has brought his cousin, and a lamp.'],
      ['tidelord', 'Lady Wren. You have something of mine.'], ['wren', 'I have something of your grandfather\'s. He was still up there. He called himself the Tidecaller.', 'sad'],
      ['tidelord', '...My grandfather\'s grandfather. We were told he walked into the sea.', 'sad']]);
    const c = await S.ui.choose(['Keep the half: "The Accord needs it read, not hidden."', 'Offer it back: "It\'s yours. But someone has to read it."', 'Offer a bargain: "Read it with us, when the war is done."']);
    S.flags.tideEnd = c + 1;
    if (c === 0) await lines([['tidelord', 'Then the Tide is no friend of the Dusk. Not tonight, and not for a long time. Take your ship and go.', 'fierce'], ['caelum', 'It never was, my lord. But I\'m sorry for your grandfather.', 'sad'], ['nerys', 'Go. Quickly. I\'ll talk to him.']]);
    else if (c === 1) await lines([['narr', 'He looks at the case in her hand a long time. He does not take it.'], ['tidelord', 'No. I don\'t want anything he held on to like that. Read it, then. And tell me, one day, what was worth two hundred years.', 'sad'], ['nerys', 'Thank you.', 'smile']]);
    else await lines([['tidelord', 'A bargain. With the Dusk.', 'fierce'], ['nerys', 'Cousin.'], ['tidelord', '...When the war is done. Not before. And until then you will not set foot in Halcyon again. Any of you.'], ['wren', 'Done.', 'fierce']]);
    // the morning after: the bay, the sunken half, the currents, until the ship sails
    S.ui.cine(false); await S.ui.fade(true); Td.setFlag('after', c + 1); S.save.put('tide', Object.assign(S.save.get().tide || {}, { after: c + 1 }));
    await S.ui.page('THE MORNING AFTER', null, 'The ship sails at noon. Until then the bay is hers: the Vault\'s sunken half lies in the middle of it, and the sea it held still runs in currents between the shores.');
    S.go('jumpTide'); location.reload();
  }
  St.ch3Check = function () {
    const Td = TT(); if ((S.save.get().sparks || {})['ch3:all']) return true;
    const done = S.vault.chestsLeft().length === 0 && Td.flag('done', 'coral') && Td.flag('done', 'bell') && Td.flag('done', 'sluice'); if (!done) return false;
    St.spark('ch3:all'); S.ui.area('EVERYTHING IN THE TIDE', 'every chest of the Vault, every errand of the bay'); return true;
  };
  async function tideBoard() {
    const Td = TT(), TX = Td.TX, who = St.tideMate || 'caelum', left = S.vault.chestsLeft().length;
    if (left) { await lines([[who, 'Ready? There\'s still ' + left + ' chest' + (left > 1 ? 's' : '') + ' out on the wreck. We can wait.']]); const c = await S.ui.choose(['Sail now', 'Not yet']); if (c === 1) return; }
    if (St.ch3Check() && !Td.flag('said', 'all')) { Td.setFlag('said', 'all'); await lines([['nerys', 'You went through every room of it. Every one. My cousin will be furious. I am going to tell him at dinner.', 'smile']]); }
    S.ui.cine(true); await S.ui.fade(true);
    // the hook: on the voyage home, Iris reads the threads
    S.cam.move(v3(TX - 70, 4, 16), v3(TX - 82, 2, -6), v3(TX - 72, 4.4, 14), v3(TX - 82, 2.4, -6), 8, 46); await S.ui.fade(false);
    await lines([['narr', 'Later, at sea, with Halcyon a thin white line behind them, Iris comes up on deck in a blanket and sits beside Wren without a word for a long time.'],
      ['iris', 'I looked at the threads again. The Iron King\'s glass. All year it\'s been going north, toward the Dawn.', 'worry'], ['wren', 'And now?', 'ask'],
      ['iris', 'Now it\'s turned. It knows what we took. It\'s coming for Starhaven.', 'worry'],
      [who === 'iris' ? 'caelum' : who, 'Then we\'d better get home first.', 'fierce']]);
    S.ui.cine(false); await S.ui.fade(true);
    await S.ui.page('END OF CHAPTER 3 · THE TIDE', null, 'Three chains loosed, a drowned Lord laid to rest, and half of the oldest text in a case of black pearl. The Tide remembers what she chose on its pier. And the Iron King\'s glass has turned toward Starhaven. Next: Chapter 4, the Night of Glass. Thank you for playing.');
    S.go('jumpSiege'); location.reload();
  }

  // ---------------------------------------------------------------- Chapter 3 · the Tide's Bay (the open country)
  // They sail south to Halcyon, the Tide House's city on its bay. Its Lord will not give the half of the oldest text
  // the Tide keeps: it hangs in the Vault over his harbour, on three chains. His cousin tells Wren where the chains
  // come down. The bay is hers to cross in any order: the lighthouse, the sea-cave, the wreck on the bar; Halcyon's
  // people have things to ask between. Each chain let go, the Vault comes lower; when the third goes, night falls, and
  // from the end of the pier she paints her way up.
  const TPEOPLE = [
    ['tidelord', 'lord', { top: '#eef4fa', topD: '#a8c0d8', trim: '#e8c070', legs: '#2a4a6a', hair: '#2a3a4a', hairD: '#18242e', hairL: '#4a5a6a' }, -121, 5.5, Math.PI / 2],
    ['nerys', 'lady', { top: '#6ab8e8', topD: '#3a7ab8', trim: '#e8c070', hair: '#f0e0c0', hairD: '#c8b088', hairL: '#fff8e8' }, -118, 28.6, Math.PI / 2],
    ['keeper', 'folk1', { top: '#3a7ab8', topD: '#24507a', apron: null, skin: '#b88460', beard: '#d8d0c8', hair: '#d8d0c8', hairD: '#98908a', hairL: '#f4f0ea' }, -158, -7.5, Math.PI],
    ['baker', 'folk5', { top: '#f0c878', topD: '#c89848', build: 0.6, skin: '#f2ceb2', hair: '#e8c078', hairD: '#a8803c', hairL: '#fce4b0' }, -137, 29.5, 0],
    ['coral', 'folk4', { top: '#6ab8e8', topD: '#3a7ab8', hair: '#3a2a20', hairD: '#1a120c', hairL: '#5a4030' }, -104, -76, 0.7],
    ['brannoc', 'folk3', { top: '#4a6a8a', topD: '#2a4a6a' }, -9, -130, 0], ['hm1', 'folk7', { top: '#6a8a9a', topD: '#4a6a7a', skin: '#d8a888', hair: '#8a6a50', hairD: '#584030', hairL: '#b09074' }, -4, -136.2, Math.PI]];
  // Halcyon's people about their day: along the streets between the rows of houses, and up and down the quay
  const TWALK = [['tw1', 'folk7', { top: '#e8a050', topD: '#a86a28', shawl: '#6ab8e8' }, [[-180, -46], [-128, -46]]], ['tw2', 'folk6', { top: '#3a5a7a', topD: '#263c54', apron: null, skin: '#8a5a3e', hair: '#1c1412', hairD: '#0e0808', hairL: '#40302a' }, [[-128, -28], [-178, -28]]], ['tw3', 'maid', { top: '#f0a0b8', topD: '#c87890' }, [[-180, 44], [-128, 44]]],
    ['tw4', 'folk6', { top: '#8a6a4a', topD: '#5e4630', apron: null }, [[-117, -58], [-117, -36]]], ['hm2', 'folk4', { top: '#e8a050', hair: '#c86a30' }, [[-24, -138], [-2, -142], [16, -137], [-8, -147]]], ['tw5', 'lady', { top: '#a8d8c8', topD: '#78a898', hair: '#4a3020', hairD: '#2a1a10', hairL: '#6a4a30' }, [[-178, 59], [-128, 59]]]];
  const TWSAY = { hm1: ['Mending, always mending. The sea takes a little of every net, every night. Fair\'s fair.', 'Something\'s loose out there. The water\'s sitting different.'], hm2: ['Are you the painter? Paint me a crab! A big one!', 'I saw it MOVE. The palace in the sky. It moved!'], tw1: ['Fresh off the boats this morning! Well. Yesterday morning.', 'Did you see the Vault move? My whole stall shook.'], tw2: ['Mind the canal edge, my lady. Folk fall in every festival.', 'Three chains and it\'s always been three. Something\'s changing.'],
    tw3: ['Flowers for the lady? No? For the gentleman, then.', 'They say the drowned men came up out of the cave this spring. I don\'t go east any more.'], tw4: ['Can\'t stop, my lady, the tide waits for no one. Ha. Tide.', 'Your ship\'s the violet one? Lovely lines. Terrible colour.'],
    tw5: ['Halcyon is lovelier at night. The canals light up.', 'My grandmother said the Vault would fall one day and everyone would be rich. She was not a reliable woman.'] };
  const TFIVE = { caelum: [-114, 5, Math.PI / 2], iris: [-118, -22, Math.PI / 2], vesper: [-120, 47, Math.PI / 2] };
  const TT = () => S.tide;
  St.jumpTide = () => run(tideBegin);
  async function tideBegin() {
    const a = A(), p = a.player, Td = TT(), TX = Td.TX; S.save.reach('jumpTide'); St.step = 'tide'; St.forceHour = null; F.armed = 1; F.dressed = 1; F.ranDark = 1; F.canPaint = 1; F.wolvesAwake = 0;
    p.climb = false; p.plat = null; p.air = false; p.vy = 0; p.pose = null; p.control = !St.busy; setButtons(false);
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0;
    for (const w of a.wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); } if (a.star) a.star.g.visible = false;
    A().dressPlayer(DUSK()); A().wristRing(); p.hp = S.T.hearts; p.ink = S.T.inkMax; S.ui.wings(); S.paint.load();
    Td.build(); Td.active = true; Td.clearFoes(); St.seen.tide = 1;
    const sv = Td.state(), first = !sv.met;
    // her people, and the Five: the one she is closest to walks with her; the others wait in the city
    for (const [id, look, over, lx, z, yaw] of TPEOPLE) { let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, TX + lx, z, yaw, { over }); Object.assign(n, { hidden: false, fixed: true, talk: tideTalk, home: yaw }); n.pos.set(TX + lx, Td.height(TX + lx, z), z); n.yaw = yaw; n.talkR = 2.6; }
    for (const [id, look, over, route] of TWALK) { let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, TX + route[0][0], route[0][1], 0, { over }); Object.assign(n, { hidden: false, fixed: false, talk: tideTalk, patrol: route.map(([x, z]) => [TX + x, z]), walkTo: null }); n.pos.set(TX + route[0][0], 0.6, route[0][1]); n.talkR = 2.2; }
    const who = St.closest(); St.tideMate = who;
    for (const id of new Set(['caelum', 'iris', 'vesper', who])) { let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, id, 0, 0, 0);
      Object.assign(n, { hidden: false, fixed: id !== who, pose: null, walkTo: null, follow: id === who, talk: tideTalk }); const at = TFIVE[id] || [-112, 4, 0]; n.pos.set(TX + at[0], Td.height(TX + at[0], at[1]), at[1]); n.yaw = at[2]; n.home = at[2]; n.talkR = id === who ? 1.3 : 2.6; }
    const after = !!sv.after, night = !after && Td.freedCount() >= 3; if (night) { St.step = 'tideNight'; St.forceHour = 'starhaven'; }
    if (after) { St.step = 'tideAfter'; St.forceHour = 'morning'; Td.after = true; Td.buildAfter(); const lord = a.npcs.find(n => n.id === 'tidelord'); if (lord && sv.after !== 2) lord.hidden = true; }
    const hr = after ? 'morning' : night ? 'starhaven' : 'tide'; S.gfx.setHour(hr); St.hourNow = hr; St.hourK = 1;
    if (first) {
      await S.ui.page('CHAPTER 3 · THE TIDE\'S BAY', null, 'Wren sent Rowan\'s herald home with her own name. Three days south by sea lies the Tide House: Halcyon, white stone on a warm bay. Thane has remembered, at last, where the other half of the oldest text went. The Tide took it, long ago, and hung it where no one can reach.');
      p.pos.set(TX - 84, Td.height(TX - 84, 0), 0); p.yaw = -Math.PI / 2;
      const lord = a.npcs.find(n => n.id === 'tidelord'), ner = a.npcs.find(n => n.id === 'nerys'), cae = a.npcs.find(n => n.id === 'caelum');
      lord.pos.set(TX - 92, 0.9, 0.6); lord.yaw = Math.PI / 2; ner.pos.set(TX - 93, 0.9, -1.2); ner.yaw = Math.PI / 2; cae.pos.set(TX - 85.5, 0.9, 1.2); cae.yaw = -Math.PI / 2;
      const mate = a.npcs.find(n => n.id === who); if (mate !== cae) mate.pos.set(TX - 85.5, 0.9, -1.2);
      S.ui.cine(true); S.cam.move(v3(TX - 150, 5, 46), v3(TX - 20, 6, 10), v3(TX - 158, 4, 40), v3(TX, Td.vaultY() - 4, 10), 9, 46);   /* along the bay, then up to what hangs over it */
      await S.ui.fade(false); await wait(1.6);
      await lines([['narr', 'Halcyon is white in the late sun, all canals and bridges and blue roofs, and the sea under it is so clear the boats seem to float on air.'],
        ['narr', 'And over the middle of the bay, so high it is almost lost in the gold, a palace hangs in the sky on three black chains. Water falls from it forever and never reaches the sea.'],
        ['caelum', 'The Hanging Vault. The first Lord of the Tide put it up there two hundred years ago, with everything he was afraid of losing.'],
        ['wren', 'Including our half.', 'fierce']]);
      S.cam.move(v3(TX - 84, 2.4, 5), v3(TX - 92, 1.8, 0), v3(TX - 86, 2.2, 4), v3(TX - 92, 1.8, 0), 6, 42);
      await lines([['tidelord', 'Lord Caelum. And Lady... Wren, I am told now, not Aurelle. Welcome to Halcyon.'],
        ['tidelord', 'You will eat at my table tonight and sleep under my roof, and you will not ask me for what hangs over my harbour. It is the Tide\'s. The Tide does not give.'],
        ['caelum', 'Then we won\'t ask.', 'smile'], ['narr', 'The Lord of the Tide looks at him a long moment, as if he knows exactly what that is worth, and goes back up the pier to his palace.']]);
      lord.pos.set(TX - 121, Td.height(TX - 121, 5.5), 5.5); lord.yaw = Math.PI / 2;
      await lines([['nerys', 'My cousin. He will not give it. But he cannot stop the chains rusting, and the old wardens that guard them have gone strange this year: drowned things in armour, and glass birds that are none of ours.'],
        ['nerys', 'Three chains. One comes down at the lighthouse on the north headland; one goes into the sea-cave under the east cliffs; one lies across the wreck on the bar. Loose all three, and it will come down low enough to reach.'],
        ['wren', 'Why are you telling me this?', 'ask']]);
      const c = await S.ui.choose(['"He\'s your family."', '"Thank you."']);
      if (c === 0) await lines([['nerys', 'He is. He would rather it fell into the sea than into anyone\'s hands. I would rather it was read. That is the whole of our quarrel, and it is two hundred years old.']]);
      else await lines([['nerys', 'Don\'t thank me. I never said any of it. I was admiring your boat.'], ['wren', 'It\'s a very nice boat.', 'smile']]);
      ner.pos.set(TX - 118, 0.6, 28.6); ner.yaw = Math.PI / 2;
      await lines([[who, { caelum: 'The bay is yours. Go where you like; I\'ll be at your shoulder.', garrick: 'Three chains, three fights. Sounds like a holiday. I\'m with you.', iris: 'I\'ll come. I want to see the lighthouse anyway.', thane: 'I will walk with you. I knew this coast once, before the Vault went up.', vesper: 'I\'ll be where you can\'t see me. Go.' }[who]]]);
      S.ui.cine(false); S.cam.endCine(0.8); Td.setFlag('met', 'arrival');
      S.ui.tip('The bay is open: go to the chains in any order. The marker points to the nearest; Halcyon\'s people have things to ask too.', 7000);
    } else {
      const cp = sv.cp; const at = after ? [-100, 0] : night ? [-84, 0] : cp ? [cp.x, cp.z] : [-104, 0]; p.pos.set(TX + at[0], Td.height(TX + at[0], at[1]), at[1]); p.yaw = night || after ? Math.PI / 2 : -Math.PI / 2;
      S.ui.cine(false); S.cam.endCine(0.01); await S.ui.fade(false);
      if (after && !sv.afterSaid) { Td.setFlag('afterSaid', 1); await lines([['narr', 'Morning. Where the Vault hung there is only sky, and in the middle of the bay its sunken half sits in the shallows like a broken crown, the sea it held still running out to it in long bright currents.'],
        [who, { caelum: 'The ship sails at noon. Until then, the bay\'s yours. Walk on the currents; they\'ll carry you.', garrick: 'Noon, we sail. Go and poke at the wreck if you want. I\'ll be here, eating.', iris: 'Noon. The currents go right out to it. Can we look? Please?', thane: 'We sail at noon. The wreck will have kept things. The first Lord kept everything.', vesper: 'Noon. Don\'t be late.' }[who] || 'We sail at noon.']]);
        S.ui.tip('The currents carry her the way she walks. Anything she missed in the Vault lies on its sunken half.', 6500); }
    }
    const mate = a.npcs.find(n => n.id === who); if (mate) mate.pos.set(p.pos.x - 1.2, Td.height(p.pos.x - 1.2, p.pos.z - 1.2), p.pos.z - 1.2);
    S.cam.snapBehind(); tideThings(); S.ui.goal(tideGoal());
  }
  function tideGoal() { const Td = TT(), n = Td.freedCount(); if (Td.after) { const l = S.vault.chestsLeft().length; return 'The ship sails at noon: board it at the end of the pier' + (l ? ' · ' + l + ' chest' + (l > 1 ? 's' : '') + ' on the sunken Vault' : ''); } if (n >= 3) return 'The end of the pier: paint the way up into the Vault'; return 'Free the Vault\'s three chains · ' + n + ' of 3'; }
  // the things she can use out on the bay: bridges, the chains, the lamp, the glass on the anchor, sea-glass, the bell
  function tideThings() {
    const Td = TT(), TX = Td.TX; St.things = St.things.filter(t => !/^t-/.test(t.id || ''));
    Td.BRIDGES.forEach((b, i) => { if (Td.flag('bridged', b.id) || (i > 0 && !Td.flag('bridged', Td.BRIDGES[i - 1].id))) return; const dx = b.b[0] - b.a[0], dz = b.b[1] - b.a[1], d = Math.hypot(dx, dz);
      St.things.push({ id: 't-b-' + b.id, x: TX + b.a[0] + dx / d * (i ? 2.6 : -0.5), z: b.a[1] + dz / d * (i ? 2.6 : -0.5), r: 2.4, label: 'PAINT a bridge', fn: () => tideBridge(b) }); });
    for (const k of Td.ORDER) { if (!Td.won(k) || Td.freed(k)) continue; const s = Td.SITES[k], [cx, cz] = s.chain;
      if (k === 'lighthouse' && !Td.flag('lit', 'lamp')) { St.things.push({ id: 't-lamp', x: TX + s.at[0], z: s.at[1] + 8 - 4.2, r: 2.4, label: 'LIGHT the lamp', fn: tideLamp }); continue; }
      if (k === 'cave' && !Td.flag('burned', 'anchor')) { St.things.push({ id: 't-glass', x: TX + cx - 2.6, z: cz, r: 2.6, label: 'BURN the black glass off the anchor', fn: tideBurn }); continue; }
      St.things.push({ id: 't-chain-' + k, x: TX + cx - (k === 'wreck' ? 0 : 2.4), z: cz - (k === 'wreck' ? 4 : 0), r: 2.6, label: 'LOOSE the chain', fn: () => tideFree(k) }); }
    Td.GLASS.forEach(([x, z], i) => { if (!Td.flag('glass', i)) St.things.push({ id: 't-g' + i, x: TX + x, z, r: 1.6, weak: true, label: 'PICK UP the sea-glass', fn: () => { Td.setFlag('glass', i); S.audio.harp(i, 0.8); const n = Td.GLASS.filter((q, j) => Td.flag('glass', j)).length; S.ui.toast('Sea-glass · ' + n + ' of ' + Td.GLASS.length); tideThings(); } }); });
    if (Td.flag('asked', 'sluice') && !Td.flag('burned', 'sluice')) St.things.push({ id: 't-sluice', x: TX - 118, z: -8.6, r: 2.6, label: 'BURN the glass off the sea-gate', fn: async () => { Td.setFlag('burned', 'sluice'); Td.sluiceLook && Td.sluiceLook(); S.audio.sfx('ward'); S.fx.burst(v3(TX - 117, 1.2, -13.5), ['#ffe8a8', '#ffffff', '#3a3048'], 36, 4, 0.3, { life: 1 });
      await lines([['narr', 'Black glass over the old sea-gate, thick as ice on a pond. Her ward boils it off in a long hiss, and the gate swings, and the sea comes in under the bridges.']]); tideThings(); } });
    if (Td.won('wreck') && !Td.flag('got', 'bell')) St.things.push({ id: 't-bell', x: TX + Td.BELL[0], z: Td.BELL[1], r: 2.0, label: 'TAKE the ship\'s bell', fn: async () => { Td.setFlag('got', 'bell'); S.audio.sfx('chime'); await lines([['narr', 'A ship\'s bell, green with age, its clapper tied with a sailor\'s knot so it would not ring in the deep. A name worn on the lip: BRANNOC.']]); tideThings(); } });
    if (Td.after) { for (const k in Td.leftM || {}) { const L = Td.leftM[k]; if ((S.vault.state().opened || {})[k]) { L.lid.rotation.x = -1.6; continue; }
        St.things.push({ id: 't-left-' + k, x: TX + L.x, z: L.z - 0.9, r: 2.0, label: 'OPEN the chest', fn: async () => { L.lid.rotation.x = -1.6; await S.vault.claim(L.c); tideThings(); } }); }
      St.things.push({ id: 't-board', x: TX - 80, z: 0, r: 2.8, label: 'BOARD the ship', fn: tideBoard }); }
    else if (Td.freedCount() >= 3) St.things.push({ id: 't-up', x: TX - 80, z: 0, r: 2.8, label: 'PAINT the way up into the Vault', fn: tideUp });
    S.ui.goal(tideGoal());
  }
  async function tideBridge(b) { if (!F.canPaint) return; TT().setFlag('bridged', b.id); TT().bridgeLook(); S.audio.sfx('ward'); const m = TT().bridgeMesh[b.id]; S.fx.burst(m.plank.position.clone().setY(0.6), ['#fff0c0', '#ffd27a', '#c8a8ff'], 24, 3, 0.25, { life: 0.8 }); tideThings();
    if (b.id === 'b0' && !F.tideBridgeSaid) { F.tideBridgeSaid = 1; await lines([['wren', 'From one shallow to the next. If I don\'t look down, it\'s just a very long walk.']]); } }
  async function tideLamp() { const Td = TT(), s = Td.SITES.lighthouse; Td.setFlag('lit', 'lamp'); S.audio.sfx('word'); S.fx.shockwave(v3(Td.TX + s.at[0], Td.height(Td.TX + s.at[0], s.at[1] + 8) + 21, s.at[1] + 8), '#ffe8a8', 14, 1.2);
    await lines([['narr', 'She lays her hand on the cold stone and paints a line of light up the inside of the tower, round and round, to the lamp at the top. It catches.'], ['narr', 'In its light the chain shows clearly where it comes down to the rock: and where the old lock on it has rusted almost through.']]); tideThings(); }
  async function tideBurn() { const Td = TT(), s = Td.SITES.cave; Td.setFlag('burned', 'anchor'); S.audio.sfx('ward'); S.fx.burst(v3(Td.TX + s.chain[0] - 1, 1.6 + Td.height(Td.TX + s.chain[0] - 1, s.chain[1]), s.chain[1]), ['#ffe8a8', '#ffffff', '#3a3048'], 40, 4, 0.3, { life: 1 });
    await lines([['narr', 'Black glass, grown over the anchor like ice: the Eclipse\'s glass, the kind that eats light. Her ward boils it off in a long hiss of steam.'], ['wren', 'Someone wanted this chain kept. Not the Tide. Someone with glass.', 'worry']]); tideThings(); }
  async function tideFree(k) {
    const Td = TT(), s = Td.SITES[k], TX = Td.TX, p = A().player; S.audio.sfx('crack'); Td.setFlag('freed', k); S.cam.shake(0.8); S.audio.sfx('rumble'); Td.cp(k);
    S.ui.cine(true); const ay = Td.height(TX + s.at[0], s.at[1]); S.cam.move(v3(p.pos.x - Math.sin(p.yaw) * 5, ay + 3, p.pos.z - Math.cos(p.yaw) * 5), v3(TX, Td.vaultY() + 26, 10), v3(p.pos.x - Math.sin(p.yaw) * 6, ay + 2.4, p.pos.z - Math.cos(p.yaw) * 6), v3(TX, Td.vaultY(), 10), 5, 48);
    Td.vaultLook(); await wait(2.4);
    const n = Td.freedCount(), who = St.tideMate;
    if (n === 1) await lines([['narr', 'The chain lets go with a sound like a bell breaking. Far out over the bay, the Vault drops, catches on its other two, and swings.'], [who, { caelum: 'One. Halcyon felt that.', garrick: 'Ha! One!', iris: 'It moved. It hasn\'t moved in two hundred years.', thane: 'One. The old man would be furious.', vesper: 'One. Nobody\'s coming yet.' }[who]]]);
    else if (n === 2) await lines([['narr', 'The second chain goes slack. The Vault comes down through the gold, lower, lopsided now, water pouring off its high side.'], ['wren', 'One more.', 'fierce']]);
    else { St.step = 'tideNight'; St.forceHour = 'starhaven'; St.hourK = 0; Td.clearFoes();
      await lines([['narr', 'The third chain falls into the sea. And over the bay the Vault comes down through the last of the light, and stops, tilting, a long bowshot above the water, the sea inside it turning in the dark.'],
        ['narr', 'Halcyon has gone very quiet. Then, one by one, its lamps come on.'], [who, { caelum: 'Tonight, then. Before my host has had time to think.', garrick: 'Tonight. Before anyone changes their mind. Mostly me.', iris: 'Tonight. I can feel it pulling, up there.', thane: 'Tonight. Old things do not like to be kept waiting once they are woken.', vesper: 'Tonight. Dark\'s our friend.' }[who]],
        ['wren', 'From the end of the pier. I\'ll paint the way.', 'fierce']]);
      await tideFeast(who); }
    S.ui.cine(false); S.cam.endCine(0.8); tideThings();
  }
  // the feast: the Lord keeps his word about dinner, on the palace terrace, with the Vault hanging low over the water
  async function tideFeast(who) {
    const a = A(), p = a.player, Td = TT(), TX = Td.TX, PX = Td.PALACE.x + Td.PALACE.hw + 4, PZ = Td.PALACE.z;
    if (!Td.feastG) { const g = Td.feastG = new THREE.Group(); g.position.set(TX + PX, 0.6, PZ); S.gfx.scene.add(g);
      const tb = S.gfx.mesh(new THREE.BoxGeometry(1.6, 0.1, 9), '#f4ece0', { inkW: 0.5 }); tb.position.y = 0.85; g.add(tb); const cloth = S.gfx.mesh(new THREE.BoxGeometry(1.7, 0.5, 9.1), '#3a7ab8', { ink: false }); cloth.position.y = 0.62; g.add(cloth);
      for (let i = 0; i < 6; i++) { const c = S.gfx.glowSprite('#ffd890', 0.9, 0.8); c.position.set(0, 1.25, -3.6 + i * 1.45); g.add(c); const cd = S.gfx.mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 6), '#fff8e8', { ink: false }); cd.position.set(0, 1.05, -3.6 + i * 1.45); g.add(cd);
        const pl = S.gfx.mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.05, 12), '#e8c070', { ink: false }); pl.position.set(i % 2 ? 0.45 : -0.45, 0.92, -3.2 + i * 1.3); g.add(pl); }
      for (let i = 0; i < 8; i++) { const l = S.gfx.glowSprite(['#ffb060', '#ffd890', '#ff9a6a'][i % 3], 1.3, 0.7); l.position.set((i % 2 ? 2.4 : -2.4), 3.2, -4.5 + i * 1.3); g.add(l); } }
    Td.feastG.visible = true;
    const seat = (id, look, over, dx, dz, yaw) => { let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, 0, 0, 0, { over }); Object.assign(n, { hidden: false, fixed: true, follow: false, walkTo: null }); n.pos.set(TX + PX + dx, 0.6, PZ + dz); n.yaw = yaw; return n; };
    const L = TPEOPLE.find(q => q[0] === 'tidelord'), N = TPEOPLE.find(q => q[0] === 'nerys'); seat('tidelord', L[1], L[2], 0, -5.4, 0); seat('nerys', N[1], N[2], -1.3, -2.6, Math.PI / 2);
    const five = [...new Set(['caelum', 'iris', 'vesper', who])]; five.forEach((id, i) => seat(id, id, null, i % 2 ? -1.3 : 1.3, -0.6 + Math.floor(i / 2) * 2 + (i % 2) * 0.6, i % 2 ? Math.PI / 2 : -Math.PI / 2));
    p.pos.set(TX + PX + 1.3, 0.6, PZ - 2.4); p.yaw = -Math.PI / 2;
    await S.ui.fade(true); S.ui.cine(true); S.cam.move(v3(TX + PX + 0.6, 3.0, PZ + 7.5), v3(TX + PX, 1.2, PZ - 4), v3(TX + PX + 0.4, 2.6, PZ + 6.2), v3(TX + PX, 1.3, PZ - 4.5), 10, 46); await S.ui.fade(false);
    S.ui.area('THE FEAST', 'At the Lord of the Tide\'s table');
    await lines([['narr', 'He keeps his word about dinner. A long table on the palace terrace, lanterns in the trees, fish cooked six ways, and over the water the Vault, low and lopsided, with nobody at the table looking at it.'],
      ['tidelord', 'Strange weather we\'ve been having, Lord Caelum. My chains have been coming loose all afternoon.'], ['caelum', 'Salt air, my lord. It gets into everything.', 'smile'],
      ['tidelord', 'Indeed. Lady Wren, you\'ll give us a toast. Guests of the Tide always do.']]);
    const c = await S.ui.choose(['"To the Tide, and what it keeps."', '"To the Accord, and everyone who signed it."', '"To the first Lord of the Tide. Wherever he is."']); S.flags.tideToast = c + 1;
    if (c === 0) await lines([['tidelord', 'To what it keeps. Yes. I\'ll drink to that, my lady. I\'ll drink to that tonight especially.', 'smile'], ['nerys', '...']]);
    else if (c === 1) await lines([['tidelord', 'The Accord. Half of which is hanging over our heads. Bold, Lady Wren.', 'fierce'], ['iris', '(under the table) Wren.', 'worry']]);
    else await lines([['narr', 'The table goes quiet.'], ['tidelord', '...My grandfather\'s grandfather. They say he walked into the sea.', 'sad'], ['tidelord', 'To him, then. Wherever he is.', 'sad']]);
    await lines([['narr', 'The Lord of the Tide talks for an hour about his family, and the history of the canals, and the proper way to cook a sea-bream. Across the table Nerys catches Wren\'s eye, and looks at the pier, and looks back.'],
      [who, { caelum: '(quietly) Now. I\'ll keep him talking about bream.', garrick: '(quietly) Go. I\'ll eat yours.', iris: '(quietly) Go on. I\'ll cover.', thane: '(quietly) Go. I will ask him about the canals. He will be some time.', vesper: '(quietly) Go. I\'m already gone.' }[who] || '(quietly) Go.']]);
    await S.ui.fade(true); Td.feastG.visible = false;
    const L2 = a.npcs.find(n => n.id === 'tidelord'); if (L2) { L2.pos.set(TX - 121, 0.6, 5.5); L2.yaw = Math.PI / 2; }
    for (const [id, at] of Object.entries(TFIVE)) { const n = a.npcs.find(q => q.id === id); if (n && id !== who) { n.pos.set(TX + at[0], 0.6, at[1]); n.yaw = at[2]; } }
    const ner = a.npcs.find(n => n.id === 'nerys'); if (ner) { ner.pos.set(TX - 118, 0.6, 28.6); ner.yaw = Math.PI / 2; }
    const m = a.npcs.find(n => n.id === who); if (m) { m.fixed = false; m.follow = true; }
    p.pos.set(TX - 110, 0.9, 0); p.yaw = Math.PI / 2; S.cam.snapBehind(); S.ui.cine(false); S.cam.endCine(0.01); await S.ui.fade(false);
  }
  async function tideUp() {
    await lines([['narr', 'She stands at the end of the pier with the black water under her and the Vault over her, and begins to paint: a stair of light, step by step, up into the dark.']]);
    S.ui.cine(true); await S.ui.fade(true); S.save.put('vault', Object.assign(S.save.get().vault || {}, { cp: null })); S.go('jumpVault'); location.reload();
  }
  // the people of Halcyon, and the Five
  async function tideTalk(n) {
    const Td = TT(), id = n.id, k = Td.freedCount(), glass = Td.GLASS.filter((q, j) => Td.flag('glass', j)).length;
    if (id === 'tidelord') { await lines(k >= 3 ? [['tidelord', 'You should be at dinner, my lady. All of you. I find I have no appetite myself; the view has changed.', 'worry']] : k ? [['tidelord', 'Something is happening to my chains, Lady Wren. I am sure you know nothing about it.'], ['wren', 'Nothing at all.', 'smile']] : [['tidelord', 'Enjoy Halcyon, my lady. Every part of it you can reach.']]); return; }
    if (id === 'nerys') { await lines(k >= 3 ? [['nerys', 'Go. I will keep him talking. He loves to talk about his grandfather.']] : [['nerys', 'The lighthouse, the cave, the wreck. The wreck is past the shallows: you paint, I am told. The cave is the worst. Take the lighthouse for a start, if you like your fights in the open.']]); return; }
    if (id === 'keeper') {
      if (Td.flag('done', 'sluice')) { await lines([['keeper', 'Smell that? Sea. Real sea, all the way up to the palace. The canals haven\'t run so sweet in a year.', 'happy']]); return; }
      if (Td.flag('burned', 'sluice')) { Td.setFlag('done', 'sluice'); await lines([['keeper', 'You burned it off! The sea-gate\'s open; the tide\'s coming in. My lady, the whole city owes you, and doesn\'t know it.', 'happy']]); St.spark('tide:sluice'); St.ch3Check(); return; }
      Td.setFlag('asked', 'sluice'); tideThings();
      await lines([['keeper', 'Canals were cut by the first Lord, same as the Vault. Said the sea should come to his door and not the other way round.'], ['keeper', 'Only now the sea-gate at the canal mouth\'s grown over with black glass, same as the glass birds. Gate won\'t open. Canals are going stale.', 'worry'],
        ['keeper', 'Lighthouse has been dark since those birds came, too. Nobody goes up the headland now.']]); return; }
    if (id === 'baker') { const p = A().player; p.hp = S.T.hearts; S.ui.wings(); await lines([['baker', 'You look like you\'ve been fighting, love. Here: honey bread, still warm. Eat it, don\'t argue.'], ['narr', 'It is very good bread. She feels better at once.']]); if (k < 3) await lines([['baker', 'My brother fished under the east cliffs till the drowned men came up out of the cave. Big one among them. Mind his shield.']]); return; }
    if (id === 'coral') {
      if (Td.flag('done', 'coral')) { await lines([['coral', 'I\'m making a window out of them. For my room. It\'ll be every colour of the sea.']]); return; }
      if (glass >= Td.GLASS.length) { Td.setFlag('done', 'coral'); await lines([['coral', 'All of them! The green and the blue and the violet one! You found the violet one!', 'happy'], ['narr', 'Coral lays them out on the sand in a ring, and the late light comes through them in eight colours.']]); St.spark('tide:glass'); St.ch3Check(); return; }
      await lines([['coral', 'I\'m collecting sea-glass. There\'s eight good pieces on this bay, I know there is, but I\'m not allowed past the dunes or up the cliffs or out on the bar.'], ['coral', 'If you find them, will you bring them? You\'ve got ' + glass + '. I can see them in your pocket. They glint.']]); return; }
    if (id === 'brannoc') {
      if (Td.flag('done', 'bell')) { await lines([['brannoc', 'Rings true still. Sounds like him.']]); return; }
      if (Td.flag('got', 'bell')) { Td.setFlag('done', 'bell'); await lines([['narr', 'She puts the bell in the old man\'s hands. He holds it a long time without a word, then unties the knot, and rings it once, out over the water.'], ['brannoc', 'That was my father\'s ship. He went down on the bar when I was a boy. Thank you, my lady. Thank you.', 'sad']]); St.spark('tide:bell'); St.ch3Check(); return; }
      await lines([['brannoc', 'See the wreck out on the bar? My father\'s. His bell\'s still out there, I\'d swear it; I hear it some nights. Can\'t get out to it, not over the deep water, not with those things on the sand.'], ['brannoc', 'You walk on light, they say. Maybe you could.']]); return; }
    if (TWSAY[id]) { await lines([[id, TWSAY[id][k ? 1 : 0]]]); return; }
    // the Five
    const say = { caelum: k >= 3 ? 'Up we go. Mind the first step; it\'s the hardest. They usually are.' : k ? 'You\'re good at this. Letting things go. I mean the chains.' : 'Halcyon. I used to come here as a boy. Tarry, salt, too much sun. I loved it.',
      iris: k >= 3 ? 'I\'ll keep watch from the palace roof. If the Lord comes looking, I\'ll be very charming.' : 'The threads round that Vault are tangled with glass. Something of the Iron King\'s has been up there. Be careful.',
      vesper: k >= 3 ? 'I\'ll be at the pier. Don\'t fall.' : 'The palace guard changes at sunset. I\'ve counted them. Three times.',
      garrick: k >= 3 ? 'Up? Up. Fine.' : 'Good fights out here. Better weather than the wall.', thane: k >= 3 ? 'The first Lord built in a hurry and in fear. Look for what he hid in the walls.' : 'I have not seen this bay in a long time. It has not changed. Things the Tide owns seldom do.' }[id];
    if (say) await lines([[id, say]]);
  }
  St.tideEvent = async function (e, k) {
    const Td = TT(), s = Td.SITES[k];
    if (e === 'fight') { S.ui.area(s.name, s.sub); if (!F['tideF' + k]) { F['tideF' + k] = 1; S.ui.tip({ lighthouse: 'Glass gulls dive in a line: wait for the tell, then parry or roll.', cave: 'Drowned wardens: a cut from the front rings off the shield. Get round them, or {paint} a ward in their way.', wreck: 'Knock them into the deep water and the sea keeps them.' }[k], 5500); } return; }
    if (e === 'won') { await run(async () => { await wait(0.8);
      await lines({ lighthouse: [['narr', 'The last of the gulls breaks on the rocks. The lighthouse stands dark over her, its door open, a chain thicker than her waist coming down out of the sky beside it.']],
        cave: [['narr', 'The big warden goes down in a gush of seawater, and the cave is quiet. Where the chain goes into the rock, the anchor is grown over with black glass.']],
        wreck: [['narr', 'The bar is hers. The third chain lies across the hull of the wreck like a fallen mast; something gold glints in the sand by the keel.']] }[k]);
      tideThings(); }); }
  };
  async function tideDown() {
    const Td = TT(), p = A().player; await S.ui.fade(true); Td.clearFoes(); const cp = Td.state().cp, at = cp ? [cp.x, cp.z] : [-104, 0];
    p.pos.set(Td.TX + at[0], Td.height(Td.TX + at[0], at[1]), at[1]); p.hp = S.T.hearts; p.ink = S.T.inkMax; p.state = 'free'; S.ui.wings(); S.cam.snapBehind(); await S.ui.fade(false);
    await lines([['narr', 'She comes to on warm sand, with the sea in her ears. Not done. Not nearly.']]);
  }
  async function vaultDown() {
    const p = A().player, sv = S.save.get().vault || {}, cp = sv.cp; await S.ui.fade(true); S.vault.clearFoes(); S.vault.enter(cp ? cp.n : S.vault.floor, cp ? [cp.x, cp.z, 0] : null);
    p.hp = S.T.hearts; p.ink = S.T.inkMax; p.state = 'free'; S.ui.wings(); S.cam.snapBehind(); await S.ui.fade(false);
    await lines([['narr', 'Cold water, and then air. She is at the last spring she drank from, soaked and furious and alive.']]);
  }

  // ---------------------------------------------------------------- painting puzzles: Eclipse glass over something
  // forgotten; her ward melts it; then she paints what it hid back into being. Each wakes a spark.
  const PUZ = {
    lib: { where: () => { const a = -2.4, r = 10.45; return { x: S.lib.LX + Math.sin(a) * r, z: Math.cos(a) * r, y: S.lib.LVY[2], face: a + Math.PI, lvl: 2 }; }, step: 'lib',
      look: [['narr', 'An arch in the shelves, on the top gallery, grown over with black glass: the Eclipse\'s glass, the kind that eats light. Behind it, the shape of a door nobody has opened in nine years.'], ['wren', 'My ward melted the glass on the ladders. It might melt this.']],
      paintLabel: 'PAINT the door it hid', paint: [['narr', 'Under the glass there is no door, only the outline of one, scratched into the stone, as if the Eclipse took the door itself and left the idea of it.'],
        ['narr', 'She paints it back: oak, iron, a ring for a handle. It takes. The door swings in on a reading room the size of a cupboard, and on the desk, under glass of the ordinary kind, a single page.'],
        ['narr', 'Old letters, older than the Houses. In the margin, in Thane\'s square hand: "The first half of the oldest text. Copied, not the original. The original is under Rowan\'s bed. God help us all."'],
        ['wren', 'He did say that. He said it twice.', 'smile']] },
    alley: { where: () => ({ x: S.star.SX - 5.1, z: -37.2, y: S.star.height(S.star.SX - 5.1, -37.2), face: Math.PI / 2 }), step: 'hub',
      look: [['narr', 'A stretch of house wall by the North Gate glazed over in black glass, like a window into nothing. Under it, faint, the colours of a picture someone started and never finished.'], ['wren', 'A ward, then. Let\'s see what\'s under there.']],
      paintLabel: 'PAINT the rest of the mural', paint: [['narr', 'Half a mural, begun the week the Eclipse came: the city\'s rooftops, and above them a sky with no stars in it yet. Whoever started it never came back to finish.'],
        ['narr', 'Her hand knows what goes in the sky before she does.']] } };
  const puzQ = () => S.save.get().puzzles || {}; const puzPut = (k, v) => { const q = puzQ(); q[k] = v; S.save.put('puzzles', q); };
  St.puzzles = () => puzQ();
  function puzSetup(key) {
    const P = PUZ[key], st = puzQ()[key] || 0, w = P.where(); St.things = St.things.filter(t => !t.id || !t.id.startsWith('puz-' + key));
    { const mk = 'puz-' + key, M0 = S.side.marks; if (st >= 2) { if (M0[mk]) { S.gfx.scene.remove(M0[mk]); delete M0[mk]; } }
      else if (!M0[mk] && S.gfx.glowSprite) { const g = S.gfx.glowSprite('#ffd890', 0.7, 0.75), y0 = w.y + 3.3; g.position.set(w.x + Math.sin(w.face) * 0.5, y0, w.z + Math.cos(w.face) * 0.5); g.userData.y0 = y0; g.userData.lvl = w.lvl; S.gfx.scene.add(g); M0[mk] = g; } }   // a glint over it, like the curiosities
    if (st >= 2) return;
    if (!P.glass) { const g = new THREE.Group(); g.position.set(w.x, w.y, w.z); g.rotation.y = w.face; S.gfx.scene.add(g);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, 0.25), new THREE.MeshToonMaterial({ color: '#141020', emissive: '#2a1048', emissiveIntensity: 0.4, gradientMap: S.gfx.gmap })); gl.position.y = 1.4; S.gfx.ink(gl, 1, '#8a6aff'); g.add(gl);
      for (let k = 0; k < 6; k++) { const sh = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6 + (k % 3) * 0.3, 4), new THREE.MeshToonMaterial({ color: '#1a1428', gradientMap: S.gfx.gmap })); sh.position.set(-0.9 + k * 0.36, 2.8 + (k % 2) * 0.1, 0.1); g.add(sh); }
      P.glass = g; P.gl = gl; }
    P.glass.visible = st < 1;
    const ix = w.x + Math.sin(w.face) * 1.3, iz = w.z + Math.cos(w.face) * 1.3;
    if (st === 0) St.things.push({ id: 'puz-' + key + '-look', x: ix, z: iz, r: 2.0, lvl: w.lvl, label: 'LOOK at the black glass', fn: async () => { await lines(P.look); S.ui.tip('Stand back from it and {paint} a ward facing the glass.', 5000); } });
    if (st === 1) St.things.push({ id: 'puz-' + key + '-paint', x: ix, z: iz, r: 2.0, lvl: w.lvl, label: P.paintLabel, fn: () => puzPaint(key) });
  }
  function puzTick() {
    for (const key in PUZ) { const P = PUZ[key]; if (St.step !== P.step || !P.glass || (puzQ()[key] || 0) !== 0) continue; const w = P.where();
      if (S.ash.wardNear && S.ash.wardNear({ x: w.x + Math.sin(w.face) * 0.4, y: w.y, z: w.z + Math.cos(w.face) * 0.4 }, 2.6)) {   // her ward touches it: the glass goes
        puzPut(key, 1); S.audio.sfx('wardBurn'); S.fx.burst(v3(w.x, w.y + 1.4, w.z), ['#8a6aff', '#ffffff', '#ffe4a8'], 26, 2.5, 0.2, { life: 0.9 });
        const g = P.glass, t0 = performance.now(); const melt = () => { const k = Math.min(1, (performance.now() - t0) / 900); g.scale.set(1, 1 - k, 1); if (k < 1) requestAnimationFrame(melt); else g.visible = false; }; melt();
        puzSetup(key); S.ui.tip('The glass is gone. {interact} to paint what it hid.', 4000); } }
  }
  async function puzPaint(key) {
    const P = PUZ[key], w = P.where(); S.audio.sfx('ward'); S.fx.burst(v3(w.x, w.y + 1.4, w.z), ['#ffe4a8', '#c8a8ff', '#ff9ab8', '#a8e0ff'], 30, 2.2, 0.22, { life: 1.0 });
    await lines(P.paint);
    if (key === 'alley') { const c = await S.ui.choose(['The Five, on the north wall, at night', 'Hollowmere in the snow, the lamp in the window', 'Every star in the sky, each with its name']); puzPut('alleyPick', c + 1);
      await lines([['narr', ['She paints the five of them along the top of the wall, small, unmistakable: Garrick biggest, Vesper a shadow, Iris laughing at something, Thane with a book, Caelum looking up.', 'She paints Hollowmere under snow, the square, the well, and one lit window in a cottage with a broken shutter.', 'She paints the stars, every one, and beside each, very small, a name. She does not know where the names come from. They feel right.'][c]],
        ['narr', 'By the time she steps back, two children have stopped to watch, and one of them has started naming the stars out loud.']]);
      S.star.alleyMural && S.star.alleyMural(2, c + 1); }
    if (key === 'lib') libDoor();
    puzPut(key, 2); puzSetup(key); St.spark('puz:' + key); }
  function libDoor() { const w = PUZ.lib.where(), g = new THREE.Group(); g.position.set(w.x, w.y, w.z); g.rotation.y = w.face; S.gfx.scene.add(g);
    const fr = S.gfx.mesh(new THREE.BoxGeometry(1.5, 2.5, 0.12), '#3a2418', { inkW: 0.6 }); fr.position.set(0, 1.25, -0.02); g.add(fr); const dk = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ color: '#ffd890' })); dk.position.set(0, 1.12, 0.05); g.add(dk);
    const dr = S.gfx.mesh(new THREE.BoxGeometry(1.15, 2.2, 0.08), '#7a4a2a', { inkW: 0.5 }); dr.position.set(-0.55, 1.12, 0.55); dr.rotation.y = -1.3; g.add(dr); }
  
  // ---------------------------------------------------------------- her borrowed light, waking
  // When she died in the Umbra every House's Lord gave her a little of their light (Thane tells her so in the Library).
  // It is asleep, mostly. It wakes as she lives: every curious look, every kindness, every hour with the Five, every
  // clever use of her paint wakes a spark; and at enough sparks, a House's share of her wakes whole, a gift that stays.
  const GIFTS = [[3, 'dawn', 'The Dawn\'s share of her wakes, warm as a window at first light. Her wards burn wider now, and longer.'],
    [6, 'tide', 'The Tide\'s share wakes, cool and patient as deep water. It holds her together a little better: one more heart.'],
    [10, 'ember', 'The Ember\'s share wakes, quick and hot. Her draw is faster, and an arrow loosed at full draw burns at the head.'],
    [14, 'dusk', 'The Dusk\'s share wakes last, quiet as the space between stars. Caelum\'s own. There is more paint in her now: one more stroke.']];
  St.GIFTS = GIFTS;
  const sparks = () => S.save.get().sparks || {};
  St.sparkCount = () => Object.keys(sparks()).length;
  St.gifts = () => GIFTS.filter(g => St.sparkCount() >= g[0]).map(g => g[1]);
  St.applyGifts = function () { const g = St.gifts();
    S.T.wardScale = g.includes('dawn') ? 1.3 : 1; S.T.hearts = g.includes('tide') ? 6 : 5; S.T.bowDraw = (g.includes('ember') ? 0.55 : 0.75) * (F.fatherBow ? 0.84 : 1); S.T.emberArrows = g.includes('ember'); S.T.inkMax = (g.includes('dusk') ? 4 : 3) + (((S.save.get().vault || {}).has || {}).pearl ? 1 : 0); };   /* the Vault's ink pearl: one more stroke, for good */
  St.spark = function (id) {
    const sp = sparks(); if (sp[id]) return; const before = St.gifts().length; sp[id] = 1; S.save.put('sparks', sp); const n = St.sparkCount(); St.applyGifts();
    const p = A().player; if (p) S.fx.burst(v3(p.pos.x, p.pos.y + 1.3, p.pos.z), ['#ffe8a8', '#c8a8ff', '#ffffff'], 14, 1.6, 0.14, { up: 1.5, life: 0.9 });
    S.audio.sfx('chime'); const next = GIFTS.find(g => n < g[0]);
    if (!F.toldSpark && !S.save.get().toldSpark) { F.toldSpark = 1; S.save.put('toldSpark', 1); S.ui.tip('A spark of her borrowed light wakes. Kindness, curiosity and time with the Five wake more; enough, and one House\'s gift wakes whole. The journal keeps count.', 7500); }
    else S.ui.tip('A spark wakes in her (' + n + (next ? ' of ' + next[0] + ' for the next gift' : '') + ').', 2800);
    if (St.gifts().length > before) { const g = GIFTS.find(q => q[0] === n); if (g) setTimeout(() => giftWakes(g), 1200); } };
  async function giftWakes(g) { const p = A().player; if (p) { S.fx.shockwave(v3(p.pos.x, p.pos.y + 0.1, p.pos.z), { dawn: '#ffe8a8', tide: '#8ac8ff', ember: '#ff9a48', dusk: '#a88aff' }[g[1]], 6, 1.2); p.hp = S.T.hearts; p.ink = S.T.inkMax; S.ui.wings(); }
    S.audio.sfx('word'); S.ui.area({ dawn: 'THE DAWN\'S GIFT', tide: 'THE TIDE\'S GIFT', ember: 'THE EMBER\'S GIFT', dusk: 'THE DUSK\'S GIFT' }[g[1]], g[2]); }

  // ---------------------------------------------------------------- Chapter 2 · Starhaven, between the parts
  // Between one part and the next she comes out into the city, lit now, the Lamp Road busy, and goes where she is
  // wanted in her own time: a door for each place along the road, the one she is expected at marked.
  const HUB = {
    jumpRing:    { door: 'ring', hour: 'morning', sub: 'The morning after the Ash Yard', goal: 'Garrick is waiting at the Training Ring, behind the Five\'s house' },
    jumpLib:     { door: 'library', hour: 'morning', sub: 'Late morning, breakfast eaten', goal: 'Go up to the Library: Thane is expecting her' },
    jumpTether:  { door: 'terrace', hour: 'dusk', sub: 'The afternoon', goal: 'Caelum is on the terrace, at the top of the road' },
    jumpRoofs:   { door: 'roofs', hour: 'starhaven', sub: 'The next night', goal: 'Vesper will only report on the rooftops: climb up' },
    jumpWall:    { door: 'wall', hour: 'starhaven', sub: 'Two nights later', goal: 'Out through the North Gate to the wall' },
    jumpEvening: { door: 'house', hour: 'dusk', sub: 'After the wall', goal: 'Home to the Five\'s house' } };
  const ORDER2 = ['jumpRing', 'jumpLib', 'jumpTether', 'jumpRoofs', 'jumpWall', 'jumpEvening'];
  // the doors along the Lamp Road: lx across the road (the house fronts are at 5.2 either side), z up it
  const DOORS = [
    { id: 'wall', part: 'jumpWall', name: 'THE NORTH GATE', lx: 0, z: -41.5, face: 0, label: 'GO OUT through the North Gate', arch: true },
    { id: 'ash', part: 'jumpAsh', name: 'THE BURNED QUARTER', lx: -5.15, z: -21.6, face: Math.PI / 2, label: 'GO INTO the burned quarter' },
    { id: 'roofs', part: 'jumpRoofs', name: 'THE ROOFS', lx: 5.15, z: -1.5, face: -Math.PI / 2, label: 'CLIMB up to the rooftops', ladder: true },
    { id: 'library', part: 'jumpLib', name: 'THE LIBRARY', lx: -5.15, z: 18.6, face: Math.PI / 2, label: 'GO IN to the Library' },
    { id: 'terrace', part: 'jumpTether', name: 'THE TERRACE', lx: 5.15, z: 25.3, face: -Math.PI / 2, label: 'GO UP to the terrace' },
    { id: 'house', part: 'jumpEvening', name: 'THE FIVE\'S HOUSE', lx: -6.5, z: 44, face: Math.PI / 2, label: 'GO IN to the Five\'s house' },
    { id: 'ring', part: 'jumpRing', name: 'THE TRAINING RING', lx: 11.5, z: 44, face: -Math.PI / 2, label: 'GO THROUGH to the Training Ring', arch: true }];
  St.DOORS = DOORS;
  function toHub(next, from) { S.save.put('hub', { next, from }); cpClear(); S.go('jumpHub'); }
  St.jumpHub = () => run(hubBegin);
  async function hubBegin() {
    const a = A(), p = a.player, X = S.star.SX, sv = S.save.get(), hb = sv.hub || { next: 'jumpRing', from: 'ash' }, H = HUB[hb.next] || HUB.jumpRing;
    S.save.reach('jumpHub'); S.star.build(); St.step = 'hub'; St.hub = hb; F.armed = 0; F.dressed = 1; F.ranDark = 1; F.canPaint = 1; F.wolvesAwake = 0; cpClear();
    p.climb = false; p.plat = null; p.air = false; p.vy = 0; p.pose = null; p.control = !St.busy; setButtons(false);
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0;
    for (const w of a.wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); } if (a.star) a.star.g.visible = false;
    A().dressPlayer(DUSK()); A().wristRing(); p.hp = S.T.hearts; p.ink = S.T.inkMax; S.ui.wings();
    // the city lit: every lamp, every window, the ash gone out of the air
    for (const l of S.star.lamps) S.star.light(l); if (S.star.ash) S.star.ash.visible = false; S.star.hubDressing && S.star.hubDressing(); drawMural();
    St.forceHour = H.hour; S.gfx.setHour(H.hour); St.hourNow = H.hour; St.hourK = 1; St.seen.starhaven = 1;
    // the doors, each with its name over it; the one she is wanted at, marked
    const idx = ORDER2.indexOf(hb.next);
    St.things = St.things.filter(t => !/^door-/.test(t.id || ''));
    for (const d of DOORS) { const x = X + d.lx, z = d.z, k = ORDER2.indexOf(d.part), state = d.part === hb.next ? 'next' : k >= 0 && k < idx ? 'done' : d.id === 'ash' ? 'done' : 'later';
      S.star.door && S.star.door(d, state === 'next');
      St.things.push({ id: 'door-' + d.id, x: x + Math.sin(d.face) * 0.9, z: z + Math.cos(d.face) * 0.9, r: 2.2, door: d, state, label: state === 'next' ? d.label : 'LOOK at ' + d.name.split(' ').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' '), fn: () => hubDoor(d, state) }); }
    puzSetup('alley'); S.star.alleyMural && S.star.alleyMural(puzQ().alley || 0, puzQ().alleyPick || 0);
    // townsfolk about their day; a few at their doors; one of the Five, somewhere in the street; the cats, who were always there
    hubFolk(H.hour); hubFive(hb.next); hubErrands(); hubBeats(hb.next); lowSetup();
    S.star.cats.forEach((c, i) => St.things.push({ id: 'cat' + i, x: c.x, z: c.z, r: 1.5, label: 'PET the cat', fn: () => (i === 0 && hubQ().soot === 1 ? sootFound() : petCat(i)) }));
    const from = DOORS.find(d => d.id === hb.from) || DOORS[1]; p.pos.set(X + from.lx + Math.sin(from.face) * 2.2, 0, from.z + Math.cos(from.face) * 2.2); p.pos.y = S.world.height(p.pos.x, p.pos.z);
    { const nd = DOORS.find(d => d.part === hb.next) || from, dz = nd.z - p.pos.z; p.yaw = Math.abs(dz) < 3 ? (p.pos.z > 30 ? Math.PI : 0) : (dz > 0 ? 0 : Math.PI); }   // facing along the road, toward where she is wanted: the camera behind her in the street, not in a wall
    S.cam.snapBehind(); S.ui.cine(false); S.cam.endCine(0.01); S.cam.snapBehind();   // out of the title's slow turn round Hollowmere, onto her
    await S.ui.fade(false); S.ui.area('STARHAVEN', H.sub); S.ui.goal(H.goal); S.audio.sfx('chime');
    if (!F.hubTold) { F.hubTold = 1; await wait(1.2); S.ui.tip('The city is hers to walk. The {interact} door that glints is where she is wanted; the others can wait. {menu} opens the map.', 7000); }
  }
  async function hubDoor(d, state) {
    if (state === 'next') { await S.ui.fade(true); S.save.put('hub', null); S.go(d.part); location.reload(); return; }
    const say = { later: { wall: 'The North Gate is barred. The guard shakes his head: not tonight.', ash: 'The burned quarter. She has done enough there for now.', roofs: 'A ladder up the side of the house. Vesper would not like her up there without him.', library: 'The Library\'s door is shut. A card on it, in a small square hand: CLOSED FOR READING.', terrace: 'The stair to the terrace. Caelum is busy up there; she can hear him being patient with someone.', house: 'The Five\'s house. She will be back there tonight.', ring: 'The Ring\'s gate. Garrick is shouting at someone else in there.' },
      done: { wall: 'The North Gate. The glass on the stones has been swept up and the guard waves to her.', ash: 'The burned quarter, quiet now. Somebody has planted something in the ash.', roofs: 'The ladder to the roofs. One of Vesper\'s pigeons looks down at her from the top.', library: 'The Library. Through the door, Thane is arguing with a book.', terrace: 'The terrace stair. The Tether hums, faintly, with nothing in it.', house: 'The Five\'s house.', ring: 'The Ring. She can hear Garrick timing someone in the glass pit, and laughing.' } };
    await lines([['narr', (say[state] || say.later)[d.id] || '']]);
  }
  function hubFolk(hour) {
    const X = S.star.SX, night = hour === 'starhaven', a = A();
    const FOLK = [['hf1', 'folk5', { top: '#6a5a9a' }, -2.2, -30, [[-2.2, -30], [-2.2, -12]]], ['hf2', 'folk2', { top: '#8a6a9a', shawl: '#c8a8e8' }, 2.4, -6, [[2.4, -6], [2.4, 14]]],
      ['hf3', 'folk6', { top: '#b0683a', topD: '#7a4424' }, -1.6, 22, [[-1.6, 22], [-1.6, 36]]], ['hf4', 'folk3', { top: '#4a6a8a', skin: '#e4bc9a', hair: '#c8c0b0', hairD: '#8a8070', hairL: '#ece6d8' }, 4, 40, [[4, 40], [-3, 47]]], ['hf5', 'folk1', { top: '#7a4a5a', apron: '#e8dcc8', beard: '#a8a0a0', hair: '#a8a0a0', hairD: '#6a6468', hairL: '#d0cacc' }, -3.4, 8, null], ['hf6', 'folk5', { top: '#3a5a6a', topD: '#263e4a', skin: '#f0cdb4', shawl: '#e8a8c8', apron: null, hair: '#d8a05a', hairD: '#96662c', hairL: '#f0c888' }, -3.6, 31.6, null]];
    // at night: Nell after her cat, the lamplighter, Sabine at her door
    for (const [id, look, over, lx, z, route] of FOLK.filter(f => !night || ['hf1', 'hf4', 'hf6'].includes(f[0]))) { let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, X + lx, z, 0, { over, talk: null });
      Object.assign(n, { hidden: false, fixed: false, talk: hubTalk }); n.pos.set(X + lx, 0, z); n.home = route ? 0 : (lx < 0 ? Math.PI / 2 : -Math.PI / 2); n.patrol = route ? route.map(([x, zz]) => [X + x, zz]) : null; n.talkR = 2.2; }
  }
  const HUBTALK = { jumpRing: ['They say the Lord of Dusk brought a mortal girl home. Is it you? You look like you hit things.', 'The lamps came back on and nobody knows who did it. My grandmother says a painter.'],
    jumpLib: ['Off to the Library? Take a coat. It\'s been cold up there for nine years.', 'Garrick won his bet, I heard. He\'s been insufferable all morning.'],
    jumpTether: ['The Lord is on his terrace again. He stands up there for hours. Thinking, my husband says. Brooding, I say.', 'Is it true you can paint a bridge out of nothing? Could you paint my roof? It leaks.'],
    jumpRoofs: ['Don\'t look up at night. The spymaster doesn\'t like being looked at.', 'Every pigeon in this city is his. I\'ve stopped feeding them; they report me.'],
    jumpWall: ['They\'re doubling the watch on the north wall. Something about glass.', 'My son\'s on the wall tonight. You\'ll be there? Good. Good.'],
    jumpEvening: ['You were on the wall! Everyone\'s saying. You and the Five.', 'Go home and sleep, painter. The city\'s still here because of you.'] };
  async function hubTalk(n) {
    const q = hubQ();
    if (n.id === 'hf1' && q.soot !== 2) return sootTalk();
    if (n.id === 'hf4' && q.lamp !== 2) return lampTalk();
    const list = HUBTALK[(St.hub || {}).next] || HUBTALK.jumpRing, i = (+n.id.slice(2) || 0) % list.length; await lines([[n.id, list[i], 'smile']]); }
  // ---- errands in the city: small things people ask of her, kept in the journal
  const hubQ = () => S.save.get().errands || {}; const hubQPut = (k, v) => { const q = hubQ(); q[k] = v; S.save.put('errands', q); };
  St.errands = () => { const q = hubQ(), lw = lowQ(), ln = Object.keys(lw.lan || {}).length; return [['The paper lanterns of the Low Town: ' + ln + ' of 7', ln >= 7 ? 2 : ln ? 1 : 0], ['A wish, tied to the Wishing Tree', lw.wish ? 2 : 0], ['The city\'s bell, rung', lw.bell ? 2 : 0], ['A light on the river Dusk', lw.float ? 2 : 0], ['Soot, Nell\'s cat', q.soot], ['The lamplighter\'s fourth lamp', q.lamp], ['Sabine\'s shutters', q.sabine], ['Rowan\'s letter: ' + ['', 'kept', 'given back', 'burned'][q.letter || 0], q.letter ? 2 : 0]].filter(e => e[1]); };
  async function sootTalk() { const q = hubQ();
    if (!q.soot) { await lines([['hf1', 'You. You\'re the painter. You see things, don\'t you? Have you seen a cat? Black, rude, answers to Soot when he feels like it.', 'worry'],
        ['wren', 'What does he answer to when he doesn\'t feel like it?'], ['hf1', 'Nothing. That\'s the problem. He went off down the road toward the gate when the lamps came on and he hasn\'t come back.', 'worry']]);
      hubQPut('soot', 1); S.ui.tip('Errand: find Soot, somewhere down the Lamp Road toward the North Gate.', 4500); return; }
    await lines([['hf1', 'No sign? He likes doorsteps. Low ones. Ones that aren\'t his.', 'worry']]); }
  async function sootFound() { const c = S.star.cats[0], n = A().npcs.find(q => q.id === 'hf1');
    await lines([['narr', 'A black cat on a doorstep that is not his, washing a paw with great dignity.'], ['wren', 'Soot. Nell wants you home.'], ['narr', 'Soot considers this. Then, as if it was his idea all along, he trots off up the road.']]);
    if (n) { c.g.position.set(n.pos.x + 0.8, n.pos.y + 0.2, n.pos.z + 0.6); c.x = c.g.position.x; c.z = c.g.position.z; } S.fx.burst(c.g.position.clone(), ['#ffd27a', '#ffffff'], 8, 0.9, 0.12, { up: 1, life: 0.6 });
    await lines([['hf1', 'SOOT. You wretched, beautiful... thank you, painter. Thank you. He\'ll be gone again by morning, but thank you.', 'smile']]); hubQPut('soot', 2); S.audio.sfx('chime'); St.spark('err:soot'); S.ui.tip('Errand done: Soot is home. The journal keeps it.', 3500); }
  async function lampTalk() { const q = hubQ();
    if (!q.lamp) { await lines([['hf4', 'The fourth lamp, at the top of the road. It came back with the others, but it keeps going dim. Like it\'s forgotten something.', 'worry'],
        ['hf4', 'They say it was a painter woke them. If it was you... would you look at it?']]); hubQPut('lamp', 1);
      St.things.push({ id: 'hublamp', x: S.star.SX + 3.4, z: 32 - 1.2, r: 2, label: 'PAINT a little light into the lamp', fn: lampPaint }); S.ui.tip('Errand: the fourth lamp, at the top of the Lamp Road.', 4000); return; }
    if (q.lamp === 1) { await lines([['hf4', 'The one at the top. It\'s guttering again, look.', 'worry']]); return; }
    await lines([['hf4', 'Bright as the first night. Thank you.', 'smile']]); }
  async function lampPaint() { const L = S.star.lamps[3]; if (!L) return; S.audio.sfx('ward'); S.fx.burst(v3(L.x, L.g.position.y + 3.9, L.z), ['#ffd890', '#fff4dc', '#c8a8ff'], 22, 2.5, 0.25, { life: 0.9 }); S.fx.shockwave(v3(L.x, L.g.position.y + 3.9, L.z), '#ffd890', 3, 0.7, true);
    await lines([['narr', 'She paints a small sun on the glass with one finger, the way she used to paint them on frosted windows Below. It takes. The lamp steadies, and stays.']]);
    hubQPut('lamp', 2); St.things = St.things.filter(t => t.id !== 'hublamp'); St.spark('err:lamp'); await lines([['hf4', 'Oh. Oh, look at that. Thank you, painter.', 'smile']]); S.ui.tip('Errand done: the fourth lamp burns steady. The journal keeps it.', 3500); }
  function hubErrands() { St.things = St.things.filter(t => t.id !== 'hublamp'); if (hubQ().lamp === 1) St.things.push({ id: 'hublamp', x: S.star.SX + 3.4, z: 32 - 1.2, r: 2, label: 'PAINT a little light into the lamp', fn: lampPaint });
    if (hubQ().soot === 2) { const c = S.star.cats[0], n = A().npcs.find(q => q.id === 'hf1'); if (n) { c.g.position.set(S.star.SX - 4.6, 0.2, -24); c.x = c.g.position.x; c.z = c.g.position.z; } } }
  // ---- the Dawn's reach: a herald at the North Gate, with a letter from Rowan (the tether stretch); and Sabine's shutters,
  // the first thing she paints for no one but herself since the Umbra (from the rooftops on)
  function hubBeats(next) {
    const X = S.star.SX, a = A(), q = hubQ(), k = ORDER2.indexOf(next);
    St.things = St.things.filter(t => t.id !== 'sabine-shutter');
    if (next === 'jumpTether' && !q.letter) { let h = a.npcs.find(n => n.id === 'herald'); if (!h) h = a.addNpc('herald', 'guard', X + 1.6, -38, 0, { talk: null });
      Object.assign(h, { hidden: false, fixed: true, talk: heraldTalk }); h.pos.set(X + 1.6, 0, -38.5); h.yaw = 0; h.talkR = 2.4; S.ui.goal(HUB.jumpTether.goal); }
    if (k >= 3 && q.sabine !== 2) { const n = a.npcs.find(m => m.id === 'hf6'); if (n) { n.patrol = null; n.talk = sabineTalk; }
      if (q.sabine === 1) St.things.push({ id: 'sabine-shutter', x: X - 4.6, z: 30.5, r: 1.8, label: 'PAINT Sabine\'s shutters', fn: sabinePaint }); }
  }
  async function heraldTalk() { const q = hubQ(); if (q.letter) { await lines([['herald', 'My lady.']]); return; }
    await lines([['narr', 'A herald in the Dawn House\'s white and gold, at the North Gate, as if he has been told to wait as long as it takes. He bows.'],
      ['herald', 'Lady Aurelle. From the Lord of the Dawn, into your own hand.'], ['narr', 'Rowan\'s writing. She knows it from a hundred notes left on her pillow in the Dawnhold, each one kind, each one closing a door.'],
      ['narr', '"Come home. Whatever he has told you, whatever he has done to you, come home, and we will forget it. The Dawnhold is your home. I am your home. - R."']]);
    const c = await S.ui.choose(['Keep the letter', 'Give it back to the herald', 'Burn it in a lamp']); hubQPut('letter', c + 1); St.spark('err:letter');
    if (c === 0) await lines([['narr', 'She folds it very small and puts it in her coat. She is not sure why. To remember, maybe, what home sounded like when it was a cage.']]);
    else if (c === 1) await lines([['wren', 'Tell him I got it. Tell him I am home.'], ['herald', '...My lady.']]);
    else await lines([['narr', 'She holds it in the nearest lamp until it catches, and lets it go. It goes up the Lamp Road in a little rising curl of light, which is the most beautiful thing Rowan has ever written.']]);
    const h = A().npcs.find(n => n.id === 'herald'); if (h) h.hidden = true; S.ui.tip('The journal keeps what she did with the letter.', 3000); }
  async function sabineTalk() { const q = hubQ();
    if (!q.sabine) { await lines([['hf6', 'You\'re her. The mural. I\'m Sabine; I paint too, badly, on anything that holds still.', 'smile'], ['hf6', 'My shutters have been grey since the Eclipse. I can\'t make them come right. Would you? Anything you like. Not for the city. For you.'],
        ['wren', 'I don\'t... I haven\'t painted anything for me. Not since before.', 'worry'], ['hf6', 'Then start with my shutters. They won\'t judge. They\'re shutters.', 'smile']]);
      hubQPut('sabine', 1); St.things.push({ id: 'sabine-shutter', x: S.star.SX - 4.6, z: 30.5, r: 1.8, label: 'PAINT Sabine\'s shutters', fn: sabinePaint }); S.ui.tip('Errand: Sabine\'s shutters, beside her door.', 3500); return; }
    if (q.sabine === 1) { await lines([['hf6', 'Go on. Anything you like.', 'smile']]); return; }
    await lines([['hf6', 'I stand and look at them every morning. Don\'t tell anyone.', 'smile']]); }
  async function sabinePaint() { const X = S.star.SX; S.audio.sfx('ward'); S.fx.burst(v3(X - 5.0, 1.8, 30.5), ['#ff9ab8', '#ffd27a', '#a8e0ff', '#c8a8ff'], 26, 2.2, 0.2, { life: 1.0 });
    await lines([['narr', 'She means to paint something sensible. What comes is the Winter Wood: the creek frozen silver, the birches, and a small house with smoke from the chimney and two figures in the window.'],
      ['narr', 'She stands back. Her hands are shaking, and it is not the cold.'], ['hf6', '...Oh. Who are they?'], ['wren', 'My sisters.', 'shy']]);
    if (F.paintPromise) await lines([['narr', 'Maybe in spring, she told Lissa, the last winter. It is not spring. She paints anyway; she thinks Lissa would call that cheating, and allow it.']]);
    else if (F.painted === 'sisters') await lines([['narr', 'The second time she has painted them since she left. The first was in the Dawnhold, in a white room, for no one. This time someone saw.']]);
    hubQPut('sabine', 2); S.star.shutters && S.star.shutters(true); St.spark('err:sabine'); St.things = St.things.filter(t => t.id !== 'sabine-shutter'); S.ui.tip('Errand done: the first thing she has painted for herself since the Umbra.', 4000); }
  // ---- the Low Town: through the arch at the foot of the Lamp Road. The Night Market round the Star Well, the hill of
  // the Star-Watch and the city's bell, the Lantern Quay on the river Dusk, the Wishing Tree over the bridge. None of it
  // needed; all of it kept: seven paper lanterns to paint the light back into, a wish, a light set afloat, the bell.
  const lowQ = () => S.save.get().low || {}; const lowPut = (k, v) => { const q = lowQ(); q[k] = v; S.save.put('low', q); };
  function lowSetup() {
    const L = S.low, X = S.star.SX, a = A(); L.build(); L.open = true; if (S.star.farLit) S.star.farLit(); St.things = St.things.filter(t => !/^low/.test(t.id || ''));
    const st = i => { const s = L.STALLS[i]; return [s[0] - Math.sin(s[2]) * 1.05, s[1] - Math.cos(s[2]) * 1.05, s[2]]; };
    const FOLK = [['lt1', 'folk7', { top: '#b8506a', topD: '#7e3246', shawl: '#f0d8a0', skirt: 0.66 }, ...st(0), null], ['lt2', 'folk3', { top: '#8a5a3a', apron: '#e8dcc8', hood: null, build: 0.95, beard: '#2a2420' }, ...st(2), null], ['lt3', 'folk2', { top: '#4a3a7a', shawl: '#c8a8e8' }, ...st(5), null],
      ['lt4', 'folk6', { top: '#3a5a6a', topD: '#263e4a', apron: null, skin: '#a87450', hair: '#241a16', hairD: '#120c0a', hairL: '#4a3a30' }, 68.6, -56.5, -Math.PI / 2, null], ['lt5', 'folk7', { top: '#5a5a7a', skin: '#e6c0a2', hair: '#d8d4dc', hairD: '#9a96a2', hairL: '#f6f4f8' }, 37.4, -90.2, 0.4, null], ['lt6', 'folk4', { top: '#d8a03a' }, 96.2, -40.8, 1.2, null], ['lt7', 'folk1', { top: '#6a5a4a', shawl: '#a8a090', apron: null, skin: '#c89a78', beard: '#e4e0e0', hair: '#e4e0e0', hairD: '#a8a4a8', hairL: '#ffffff' }, 109.4, -47.2, -2.2, null],
      ['lt8', 'folk5', { top: '#7a4a8a', topD: '#523060', skin: '#b07c58', apron: null, hairStyle: 'long', hair: '#2a1c1a', hairD: '#140c0c', hairL: '#54403a' }, 30, -50, 0, [[30, -50], [38, -44], [50, -47], [51, -58], [40, -60], [31, -57]]], ['lt9', 'folk6', { top: '#4a6a5a', topD: '#30483c', apron: null, hair: '#8a3a24', hairD: '#561e12', hairL: '#b8603c', beard: '#8a3a24' }, 65, -40, 0, [[65, -40], [65, -74]]]];
    for (const [id, look, over, lx, z, yaw, route] of FOLK) { let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, X + lx, z, yaw, { over, talk: null });
      Object.assign(n, { hidden: false, fixed: false, talk: lowTalk, home: yaw, yaw, talkR: 2.4 }); n.pos.set(X + lx, S.world.height(X + lx, z), z); n.patrol = route ? route.map(([x, zz]) => [X + x, zz]) : null; }
    const lit = lowQ().lan || {};
    L.LANTERNS.forEach(([lx, z], i) => { if (lit[i]) L.lightPaper(i, true); else St.things.push({ id: 'lowlan' + i, x: X + lx + 0.3, z, r: 1.9, label: 'PAINT a light into the paper lantern', fn: () => lanPaint(i) }); });
    St.things.push({ id: 'lowbell', x: X + L.BELL[0] + 0.5, z: L.BELL[1], r: 2.2, label: 'RING the city\'s bell', fn: bellRing },
      { id: 'lowglass', x: X + 51, z: -87.6, r: 1.7, label: 'LOOK through the spyglass', fn: spyglass },
      { id: 'lowtree', x: X + L.TREE[0] - 1.7, z: L.TREE[1] + 1.2, r: 2.6, label: lowQ().wish ? 'LOOK at her wish' : 'TIE a wish to the tree', fn: wishTree },
      { id: 'lowfloat', x: X + 69.6, z: -44.5, r: 1.9, label: 'SET a light afloat', fn: floatLight },
      { id: 'lowshrine', x: X + 112, z: -71.6, r: 1.9, label: 'LOOK at the little shrine', fn: () => lines([['narr', 'A shrine no bigger than a bread oven, four candles burning. No god in it: slips of paper, hundreds, each with one word in a different hand.'], ['narr', 'Names. People wrote their own and left them here, years before the Eclipse, in case. Most of them worked.'], ['wren', 'Somebody in this city was ready for it.']]) },
      { id: 'lowwell', x: X + L.WELL[0], z: L.WELL[1] + 3.2, r: 1.8, label: 'LOOK into the Star Well', fn: () => lines([['narr', 'The water is lit from underneath, and there are coins in it, and under the coins there are stars: the real ones, the right way up, as if the well went straight through to the sky.'], ['wren', 'I am not going to ask how deep it is.', 'smile']]) });
  }
  async function lanPaint(i) {
    const q = lowQ().lan || {}; if (q[i]) return; S.audio.sfx('ward'); S.low.lightPaper(i); q[i] = 1; lowPut('lan', q); St.things = St.things.filter(t => t.id !== 'lowlan' + i); const n = Object.keys(q).length;
    if (n === 1) await lines([['narr', 'A paper lantern, grey, on its post. She touches a little light into it the way she would touch colour to a canvas, and it takes: warm, and a little crooked, like everything she paints.']]);
    if (n < 7) { S.ui.toast('Paper lanterns lit: ' + n + ' of 7'); return; }
    await lines([['narr', 'The seventh. For a moment all seven answer each other across the Low Town, market to hill to river to garden, a constellation at the height of a hand.'], ['wren', 'There. Maris can stop pretending she isn\'t counting.', 'smile']]);
    St.spark('low:lanterns'); S.ui.tip('All seven paper lanterns burn. The journal keeps it.', 4500);
  }
  async function bellRing() {
    const X = S.star.SX, first = !lowQ().bell; S.ui.cine(true); S.cam.cine(v3(X + 47.5, 9.4, -86.5), v3(X + 41, 10.6, -93), 50); S.low.ring(); await wait(1.4); S.low.farView = true;
    S.cam.cine(v3(X + 41, 12.5, -85), v3(X + 14, 5, -8), 50, (t, s) => { s.pos.y = 12.5 + t * 0.6; }); await wait(first ? 3.6 : 2.4);
    if (first) { await lines([['narr', 'One note, low, and the whole city holds it: down the Lamp Road, over the roofs, out along the river. Windows open. Somewhere a dog disagrees.'],
        ['lt5', 'Nine years. Nine years I oiled that bell and never pulled the rope, because who was I to say what hour it was, when I couldn\'t say who I was?'], ['lt5', 'Thank you, painter. I\'d forgotten it was in tune.', 'smile']]); lowPut('bell', 1); St.spark('low:bell'); }
    S.low.farView = false; S.ui.cine(false); S.cam.endCine(0.8);
  }
  async function spyglass() {
    const X = S.star.SX; S.low.farView = true; S.ui.cine(true); S.cam.cine(v3(X + 51, 13.5, -84), v3(X + 4, 34, 108), 13, (t, s) => { s.look.y = 34 + Math.sin(t * 0.5) * 3; }); await wait(1.4);
    await lines([['narr', 'The Dusk palace, close enough to count the windows. One of them is lit, high in the tallest tower, and somebody is standing in it.'], ['wren', 'He\'s looking back. Of course he is.', 'shy']]);
    S.low.farView = false; S.ui.cine(false); S.cam.endCine(0.6);
  }
  async function wishTree() {
    const q = lowQ(), WISH = ['That Nessa and Lissa are warm tonight', 'That she gets back what she gave the dark', 'That he gets his half of the star back'];
    if (q.wish) { await lines([['narr', 'Her slip of paper, among the hundreds, turning on its thread. "' + WISH[q.wish - 1] + '." The ink has not run.']]); return; }
    await lines([['narr', 'The tree is older than the city. Every branch she can reach is hung with paper, and every paper is a wish, and the lights in it are the ones that came true.'], ['narr', 'There is a jar of blank slips at the roots, and a pencil on a string.']]);
    const c = await S.ui.choose(WISH); lowPut('wish', c + 1); S.audio.sfx('chime'); const p = A().player; S.fx.burst(v3(p.pos.x, p.pos.y + 2.2, p.pos.z), ['#c8b0ff', '#ffe8a0', '#ffffff'], 16, 1.8, 0.16, { up: 1.6, life: 1.0 });
    await lines([['narr', ['She ties it high, on the side that faces south. Below is that way, and a cottage with two in the window.', 'She ties it where she can find it again. She would like to know, one day, exactly what she is missing.', 'She ties it quickly, before she can think about why that was the one she chose.'][c]]]);
    const t = St.things.find(x => x.id === 'lowtree'); if (t) t.label = 'LOOK at her wish'; St.spark('low:wish');
  }
  async function floatLight() {
    const q = lowQ(), X = S.star.SX; if (q.float) { await lines([['narr', 'Lights going down the river, one after another, under the bridge and away. Hers is somewhere among them by now.']]); return; }
    await lines([['narr', 'A basket of paper boats on the quay\'s edge, each with a stub of candle. Nobody is selling them. They are just here, for whoever needs one.']]);
    const c = await S.ui.choose(['For Father', 'For Hollowmere, and everyone in it', 'For whoever she was before the Stair']); lowPut('float', c + 1);
    S.audio.sfx('ward'); S.fx.burst(v3(X + 71.6, S.low.QY - 0.6, -44.5), ['#ffd080', '#fff0c0'], 12, 1.2, 0.14, { life: 0.9 });
    await lines([['narr', 'She lights it with a fingertip and sets it on the water. It turns once, finds the current, and goes.'], ['narr', ['He taught her to draw the bow. She never told him it was the painting she loved.', 'A village that cannot say its own name. One light is not enough. She sends it anyway.', 'A girl with freckles and a snare line and no star in her. She would not know her now.'][c]]]);
    St.spark('low:float');
  }
  async function lowTalk(n) {
    const q = lowQ(), ln = Object.keys(q.lan || {}).length, id = n.id;
    if (id === 'lt1') { if (ln >= 7) return lines([['lt1', 'Seven. All seven! I counted twice. Take a lantern, painter. Take two. No, I insist.', 'smile']]);
      return lines([['lt1', 'Lanterns! Paper, silk, glass if you\'re rich. Every one of them lit, except my seven.'], ['lt1', 'My mother hung them round the Low Town the year I was born, and they never went out, not once, until the night the names did. I can\'t get a flame to stay in them.'], ['lt1', ln ? 'You\'ve done ' + ln + ' already? I knew it. I knew it was you.' : 'They say there\'s a painter who puts light in things. If you see her.', 'smile']]); }
    if (id === 'lt2') { const p = A().player; p.hp = S.T.hearts; S.ui.wings(); return lines([['lt2', 'Pie! Mutton, plum, or the one I don\'t name because it frightens people. First one\'s free to anyone who was on the wall, and you look like you were on the wall.'], ['narr', 'It is the plum. She feels better at once.']]); }
    if (id === 'lt3') return lines([['lt3', 'Your palm, child. No coin; I\'m curious.'], ['narr', 'The old woman turns her hand over and goes very still.'], ['lt3', 'Well. Somebody has already written on this one. I don\'t read over another hand\'s work.'], ['lt3', q.wish ? 'But you tied a wish tonight, didn\'t you? It shows. They always show.' : 'Go and see the tree over the bridge. People who have had things written on them should get to write something back.', 'smile']]);
    if (id === 'lt4') return lines([['lt4', 'The Dusk runs under the whole city before it comes up here. Every light you see on it is somebody\'s name they couldn\'t say, sent down to the sea to be kept.'], ['lt4', q.float ? 'Yours went under the bridge a while ago. Burning well.' : 'Basket\'s by the edge, if you\'ve one of your own to send.']]);
    if (id === 'lt5') return lines([['lt5', q.bell ? 'Ring it whenever you like. It\'s your bell now, as far as I\'m concerned.' : 'That\'s the city\'s bell. It hasn\'t rung since the Eclipse. I keep meaning to. You do it; you\'ve the look of someone who knows what time it is.', q.bell ? 'smile' : null]]);
    if (id === 'lt6') return lines([['lt6', 'I\'m racing the lights on the pond. The pink one cheats.'], ['lt6', 'Are you the painter? Can you paint a boat that wins?'], ['wren', 'I could. It would still be cheating.', 'smile']]);
    if (id === 'lt7') return lines([['lt7', 'I tied my first wish to that tree when I was shorter than you. A dog. I wished for a dog.'], ['lt7', 'It took forty years and it was a cat. The tree has its own ideas. Tie one anyway.', 'smile']]);
    if (id === 'lt8') return lines([['lt8', ['The market only used to open at night because the Lord of Dusk likes to sleep late. Now it\'s tradition.', 'Don\'t buy the pie he won\'t name. Or do. I did. I have no regrets, only questions.'][(St.hub && ORDER2.indexOf(St.hub.next) % 2) || 0], 'smile']]);
    return lines([['lt9', 'Mind the edge. The Dusk isn\'t deep, but it\'s cold, and it keeps what it\'s given.']]);
  }
  // ---- one of the Five, in the street, at each stretch of the story: a few words, once, if she stops for them
  const FIVE = {
    jumpRing: { id: 'iris', lx: 2.5, z: 41, yaw: Math.PI, lines: [['iris', 'So you\'re the painter. Caelum said you were taller.', 'smile'], ['wren', 'Caelum said you were nicer.', 'fierce'],
      ['iris', 'Ha! I like you. That ring on your wrist. Do you know what it is?'], ['wren', 'What I owe him. For the Umbra.', 'worry'],
      ['iris', 'A week of every month, in the Dusk House. That\'s the bargain you made down there, dying. He will never call it in unless you want him to.'],
      ['iris', 'I\'m telling you because he won\'t. He\'d rather you thought the worst of him than felt you owed him anything. He\'s an idiot like that.', 'smile'],
      ['iris', 'Garrick\'s at the Ring. Go and be thrown about.']] },
    jumpLib: { id: 'garrick', lx: -3, z: 42, yaw: Math.PI / 2, lines: [['garrick', 'You did well this morning. Don\'t tell anyone I said so; it\'ll ruin me.', 'smile'], ['wren', 'Where did you learn to fight like that?'],
      ['garrick', 'The war camps, up in the mountains. Vesper and I were the camp bastards: nobody\'s sons, so everybody\'s to hit. We learned fast or we didn\'t learn.', 'worry'],
      ['garrick', 'Caelum was a boy too, sent up there to toughen. He looked at the two of us and decided we were his. Nobody had ever decided that before.'],
      ['garrick', 'So. Thane\'s next. Be polite to him. He\'s older than this road.', 'smile']] },
    jumpTether: { id: 'thane', lx: -3.4, z: 16.6, yaw: Math.PI / 2, lines: [['thane', 'Ah. The painter, out in the air. Good. Too much Library makes people strange.', 'smile'], ['wren', 'Garrick says you\'re older than the road.'],
      ['thane', 'Garrick flatters me. I am older than the city. I was not always this shape, either; I was something that fell, a long time ago, and the stars still remember what.', 'smile'],
      ['thane', 'I made myself small to stay. You, I think, are doing the opposite. Mind you don\'t make yourself small to fit anyone, painter. Not even him.'],
      ['thane', 'He\'s on his terrace. Go.']] },
    jumpRoofs: { id: 'iris', lx: 3.2, z: 8, yaw: -Math.PI / 2, lines: [['iris', 'You\'re going up with Vesper tonight. He\'ll pretend he doesn\'t want you there. He does.', 'smile'],
      ['wren', 'Iris. Where are you from?'], ['iris', '...Under the mountain. My family keeps a court down there, in the dark. Very old, very proud, very cruel.', 'worry'],
      ['iris', 'At sixteen they sold me to a marriage to buy a seat at a table. I ran. Caelum caught me at the bottom of the stairs and said: come and live in the light. So I did.'],
      ['iris', 'I don\'t go back. Ever. Go on, Vesper\'s waiting, and he hates waiting nearly as much as he hates being looked at.', 'smile']] },
    jumpWall: { id: 'vesper', lx: 4.2, z: -16, yaw: -Math.PI / 2, lines: [['narr', 'Something in the shadow between two houses is watching the road. It turns out to be Vesper.'], ['vesper', 'The glass is moving. Tonight.'],
      ['wren', 'Your hands. The scars.'], ['vesper', '...My brothers held them in the fire, when I was small, to see if a bastard would burn. Then they found out the shadows came when I called. They stopped.'],
      ['vesper', 'Stay close to Garrick on the wall. I\'ll be where you don\'t see me.']] },
    jumpEvening: { id: 'caelum', lx: -4.4, z: 45.5, yaw: Math.PI / 2, lines: [['caelum', 'There you are. The others are inside, arguing over who gets to tell the story of the wall.', 'smile'],
      ['wren', 'Caelum. I don\'t sleep. Not really. I keep waking up in the Umbra.', 'worry'], ['caelum', 'I know. I hear it, down the Tether, when your wall comes down in your sleep. I don\'t listen. But I know.'],
      ['caelum', 'When it happens, come up to the roof. I\'m usually there. I keep waking up in the Umbra too.', 'worry'],
      ['wren', 'I want to write to my sisters. Tell them I\'m alive. Tell them to bar the door.'], ['caelum', 'Write it tonight. Vesper\'s pigeons fly south at first light. It will be there before the iron is.']] } };
  // what she will put in the letter depends on what she left them with
  const LETTER = () => F.nessaHard ? ['wren', 'The last thing I said to Nessa was that I couldn\'t carry her forever. I need to tell her I was wrong. I\'d carry her across the Umbra.', 'worry'] : F.nessaEat ? ['wren', 'I\'ll tell Nessa to eat something. She\'ll be furious. She\'ll know it\'s me.', 'smile'] : null;
  function hubFive(next) {
    const f = FIVE[next], X = S.star.SX, a = A(); if (!f) return;
    let n = a.npcs.find(q => q.id === f.id); if (!n) n = a.addNpc(f.id, f.id, X + f.lx, f.z, f.yaw);
    Object.assign(n, { hidden: false, fixed: true, walkTo: null, pose: f.id === 'vesper' ? 'cross' : null, talk: () => fiveTalk(next) }); n.pos.set(X + f.lx, 0, f.z); n.yaw = f.yaw; n.home = f.yaw; n.talkR = 2.4;
  }
  // what she chose, coming back: a line or two in someone's mouth, later, because of it
  function echoes(next) { const q = hubQ(), pz = puzQ(), out = [];
    if (next === 'jumpRing') { if (F.rowanHonest) out.push(['iris', 'Vesper says you stood in your square and told the Lord of the Dawn to his face: I did. In front of everyone.', 'smile'], ['iris', 'Nobody tells Rowan the truth. He won\'t have known what to do with it.']);
      else if (F.rowanKnife) out.push(['iris', 'And Vesper says you went for a knife. On Rowan. In his own light.', 'surprise'], ['iris', 'Garrick is going to adore you.', 'smile']); }
    if (next === 'jumpTether' && F.gave) out.push(['thane', 'What you laid down in the Umbra, to cross it: ' + ({ father: 'your father\'s voice', paint: 'the fox you painted on the wall', nessa: 'your sister laughing' }[F.gave] || 'a memory') + '.', 'worry'],
      ['thane', 'The Umbra keeps what it is given. But keeping is not the same as having. Things come back from it, now and then, to people who ask the right way.']);
    if (next === 'jumpEvening') { if (q.letter === 3) out.push(['caelum', 'Half the Lamp Road watched you burn Rowan\'s letter in a street lamp. It went up the road like a little comet. They\'re still talking about it.', 'smile']);
      else if (q.letter === 2) out.push(['caelum', 'You sent his letter back with his herald. That was kind. Kinder than he would have been.']);
      else if (q.letter === 1) out.push(['caelum', 'You kept his letter. You don\'t have to tell me why. I only hope it\'s to remember the cage by, and not the key.', 'worry']);
      if (pz.alleyPick) out.push(['caelum', ['And there are five of us on a wall by the North Gate now. Garrick wants to know why he\'s the biggest. I told him it\'s accurate.', 'And there\'s a village in the snow on a wall by the North Gate now. People stand in front of it. I think they\'re homesick for somewhere they\'ve never been.', 'And by the North Gate the children are naming the stars off your wall. Some of the names are rude. I\'ve told Thane.'][pz.alleyPick - 1], 'smile']); }
    return out; }
  async function fiveTalk(next) { const f = FIVE[next], met = S.save.get().hubMet || {}; await lines(met[next] ? [[f.id, f.id === 'vesper' ? '...Go on. I\'m working.' : 'Go on, they\'re waiting for you.', 'smile']] : f.lines.concat(echoes(next)));
    if (!met[next]) { if (next === 'jumpEvening' && LETTER()) await lines([LETTER()]); met[next] = 1; S.save.put('hubMet', met); St.spark('five:' + next); } }
  St.hubMet = () => Object.keys(S.save.get().hubMet || {}).length;
  St.hubTarget = () => { const t = St.things.find(q => q.state === 'next' && /^door-/.test(q.id)); return t && { x: t.x, z: t.z, y: S.world.height(t.x, t.z) + 2.6 }; };
  St.jumpRing = () => run(ringBegin);
  const RXp = () => S.ring.RX;
  const garrick = () => { const a = A(); let g = a.npcs.find(n => n.id === 'garrick'); if (!g) g = a.addNpc('garrick', 'garrick', RXp() + 2, 3, Math.PI); return g; };
  async function ringBegin() {
    const a = A(), p = a.player; S.save.reach('jumpRing'); S.ring.build(); const X = RXp();
    St.step = 'ring'; St.forceHour = null; St.hourSpeed = null; F.armed = 1; F.dressed = 1; F.ranDark = 1; F.canPaint = 1; F.wolvesAwake = 0;
    p.climb = false; p.plat = null; p.air = false; p.vy = 0; p.pose = null; p.control = !St.busy; setButtons(false);
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0;
    for (const w of a.wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); }
    if (a.star) a.star.g.visible = false;
    A().dressPlayer(DUSK()); A().wristRing(); p.hp = S.T.hearts; p.ink = S.T.inkMax; S.ui.wings();
    const g = garrick(); Object.assign(g, { hidden: false, fixed: true, pose: null, walkTo: null, talk: talkGarrick }); g.fig.anim.storyExpr = null;
    const cl = a.npcs.find(n => n.id === 'caelum') || a.addNpc('caelum', 'caelum', 0, 0, 0); Object.assign(cl, { hidden: false, fixed: true, pose: 'cross', walkTo: null, talk: null });
    cl.pos.set(X - 13.2, 1.0, -2); cl.yaw = Math.PI / 2;   // up in the stands, watching
    for (const [id, look, over, z] of [['ringw1', 'folk2', { top: '#6a5a8a', shawl: '#c8a8e8' }, -6], ['ringw2', 'folk3', { top: '#4a6a5a' }, 3.5]]) {   // and a couple of townsfolk who came to see the painter thrown about
      let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, X - 15.0, z, Math.PI / 2, { over, talk: null }); Object.assign(n, { hidden: false, fixed: true, yFix: 1.5, talk: null, pose: 'cross' }); n.pos.set(X - 15.0, 1.5, z); n.yaw = Math.PI / 2; }
    S.ring.phase = 0; S.ring.parries = 0; S.ring.counters = 0;
    { const cp = cpFor('ring'); if (cp && cp.phase > 1) { await ringResume(cp); return; } }
    await S.ui.page('CHAPTER 2 · THE FIVE', null, 'The morning after the Ash Yard. Caelum\'s sworn circle keeps a house at the top of the city, and behind it a ring of raked sand where the biggest of them waits with two practice blades and a grin.');
    p.pos.set(X, 0, -12); p.yaw = 0; g.pos.set(X, 0, -1); g.yaw = Math.PI; S.cam.snapBehind();
    S.gfx.setHour('starhaven'); St.hourNow = 'starhaven'; St.hourK = 1; St.seen.ring = 1;
    S.ui.cine(true); S.cam.move(v3(X + 4, 1.9, -9), v3(X, 1.5, -2), v3(X + 3, 1.8, -8), v3(X, 1.5, -2), 5, 40);
    await S.ui.fade(false);
    await lines([['garrick', 'So this is the one who made the Ash Warden lie down. You\'re shorter than the story.', 'smile'],
      ['wren', 'You\'re exactly as big as the story.', 'fierce'],
      ['garrick', 'Ha! Garrick. I keep the Ring, and I keep this lot alive when they forget to duck. Caelum says you fight like a hunter.'],
      ['garrick', 'A hunter waits and runs. In a war you can\'t always run. So I\'m going to teach you to stand your ground. The way you already move.']]);
    S.ui.cine(false); S.cam.endCine(0.8); S.ui.area('THE TRAINING RING', 'Behind the Five\'s house, where Garrick teaches');
    S.ui.goal('Step into the Ring'); S.ring.armed = true;
  }
  async function ringResume(cp) {
    const X = RXp(), p = A().player, g = garrick(), R = S.ring; S.gfx.setHour('starhaven'); St.hourNow = 'starhaven'; St.hourK = 1; St.seen.ring = 1; R.armed = true;
    F.ringP = cp.phase >= 2 ? 1 : 0; F.ringC = cp.phase >= 3 ? 1 : 0;
    if (cp.phase >= 4) { R.phase = 4; R.pitOpen = true; p.pos.set(X, 0, 9); p.yaw = 0; g.pos.set(X - 3, 0, 11); g.yaw = 0.4; S.cam.snapBehind(); await S.ui.fade(false); S.ui.area('THE TRAINING RING', 'Back where you left off: the glass pit'); S.ui.goal('Go down to the glass pit'); return; }
    p.pos.set(X, 0, -6); p.yaw = 0; g.pos.set(X, 0, -1); g.yaw = Math.PI; S.cam.snapBehind(); await S.ui.fade(false); S.ui.area('THE TRAINING RING', 'Back where you left off'); await ringLesson(cp.phase);
  }
  async function talkGarrick() {
    await lines([['garrick', S.ring.phase >= 4 ? 'Go on, the bell won\'t ring itself. Well. It might. It\'s that kind of city.' : 'Into the sand, little hunter.', 'smile']]);
  }
  // the lessons, one after another, each starting when the last is done
  async function ringLesson(n) {
    const p = A().player, X = RXp(); S.ring.phase = n;
    if (n === 1) {
      await lines([['garrick', 'Rule one. When something swings at you, you don\'t run away from it. You go INTO it.', 'fierce'],
        ['garrick', 'Watch the blade. When it glints, I\'m coming. Roll at me, right as it comes, and you\'ll turn it aside. A parry.'],
        ['garrick', 'Three of them. I\'ll go slow. Ish.', 'smile']]);
      S.ui.tip('When his blade glints, {dodge} toward him just as he swings: a parry', 5500);
      S.ui.goal('Parry Garrick three times · 0 of 3'); S.ring.spar(0);
    } else if (n === 2) {
      await lines([['garrick', 'Good! Feel that? I\'m wide open after. That\'s your moment, and it\'s short.', 'smile'],
        ['garrick', 'Parry, then cut me straight away. That\'s a counter. It\'s the only cut of yours that gets through my guard. Two of them.']]);
      S.ui.tip('Parry, then {attack} straight away: a counter', 5000); S.ui.goal('Parry, then counter · 0 of 2'); S.ring.spar(1);
    } else if (n === 3.5) {   // Vesper, off the wall: quicker, and he feints
      const v = vesperR(); Object.assign(v, { hidden: false, fixed: true, pose: null, walkTo: null, talk: null }); v.pos.set(X + 3, 0, 4); v.yaw = Math.PI;
      S.ui.cine(true); const mid = v3((v.pos.x + p.pos.x) / 2, 1.4, (v.pos.z + p.pos.z) / 2); S.cam.move(v3(mid.x + 3, 1.8, mid.z - 2.6), mid, v3(mid.x + 2.6, 1.7, mid.z - 2.2), mid, 4, 40);
      await lines([['narr', 'Someone has been sitting on top of the wall the whole time. He drops into the sand without a sound.'], ['vesper', 'Vesper. My turn.'], ['garrick', 'Oh, no.', 'worry'],
        ['vesper', 'Garrick tells you when he\'s coming. I won\'t. Half of what I show you is a lie. White is real. Violet is me lying.', 'smile']]);
      S.ui.cine(false); S.cam.endCine(0.6); S.ui.tip('A white glint is a real cut: parry it. A violet glint is a feint: wait, and he comes again, quick.', 7000);
      S.ui.goal('Spar with Vesper'); const w = S.ring.spar(2, 'vesper'); w.st = w.t - 1;
    } else if (n === 3) {
      await lines([['garrick', 'Now for real. I won\'t go easy and I won\'t go slow. Put me on my back.', 'fierce'], ['caelum', 'Don\'t break him, Wren. We need him for the war.', 'smile'], ['garrick', 'Oh, very funny.']]);
      S.ui.goal('Spar with Garrick'); const w = S.ring.spar(2); w.st = w.t - 1;
    }
  }
  async function ringEvent(name, w) {
    const R = S.ring, F2 = F;
    if (name === 'down') { await run(ringDown); return; }
    if (name === 'parry') {
      if (R.phase === 1) { S.ui.goal('Parry Garrick three times · ' + Math.min(3, R.parries) + ' of 3'); if (R.parries >= 3 && !F2.ringP) { F2.ringP = 1; cpPut('ring', { phase: 2 }); R.hold = true; await run(async () => { await wait(0.8); R.endSpar(); R.hold = false; await ringLesson(2); }); } }
      return; }
    if (name === 'counter') {
      if (R.phase === 2) { S.ui.goal('Parry, then counter · ' + Math.min(2, R.counters) + ' of 2'); if (R.counters >= 2 && !F2.ringC) { F2.ringC = 1; cpPut('ring', { phase: 3 }); R.hold = true; await run(async () => { await wait(0.8); R.endSpar(); R.hold = false; await ringLesson(3); }); } }
      return; }
    if (name === 'sparHit' && !F2.toldInto) { F2.toldInto = 1; S.ui.tip('Too early or too late: {dodge} toward him just as the blade comes'); return; }
    if (name === 'sparFeint' && !F2.toldFeint) { F2.toldFeint = 1; S.ui.tip('Violet: a feint. He was never coming. Wait for the white.', 4500); return; }
    if (name === 'sparBlock' && !F2.toldBlock) { F2.toldBlock = 1; S.ui.tip('He blocks a plain cut. Parry first ({dodge} into his swing), then {attack} while he is open.'); return; }
    if (name === 'sparDone') { await run(ringSparDone); return; }
    if (name === 'pitFall') { await run(pitReset); return; }
    if (name === 'pitTime') { await run(async () => { await lines([['garrick', 'Time! Again. The glass doesn\'t care how hard you tried.']]); await pitReset(true); }); return; }
    if (name === 'pitDone') { await run(ringEnd); return; }
  }
  const vesperR = () => { const a = A(); let v = a.npcs.find(n => n.id === 'vesper'); if (!v) v = a.addNpc('vesper', 'vesper', RXp() + 9, 9, -2.4); return v; };
  async function ringSparDone() {
    const R = S.ring, g = garrick(), p = A().player, wasV = R.foe && R.foe.who === 'vesper'; await wait(1.2); R.endSpar();
    if (!wasV) { cpPut('ring', { phase: 3.5 }); S.ui.cine(true); const mid = v3((g.pos.x + p.pos.x) / 2, 1.4, (g.pos.z + p.pos.z) / 2); S.cam.move(v3(mid.x + 3.5, 1.8, mid.z - 2.5), mid, v3(mid.x + 3, 1.7, mid.z - 2), mid, 4, 40);
      g.pose = 'cheer'; await lines([['garrick', 'Ha! HA! All right. All right, I yield. You\'re a menace. Caelum, she\'s a menace.', 'smile'], ['caelum', 'I did say.', 'smile']]); g.pose = null;
      S.ui.cine(false); S.cam.endCine(0.8); await ringLesson(3.5); return; }
    R.phase = 4; cpPut('ring', { phase: 4 }); const v = vesperR();
    S.ui.cine(true); const mid = v3((v.pos.x + p.pos.x) / 2, 1.4, (v.pos.z + p.pos.z) / 2); S.cam.move(v3(mid.x + 3.5, 1.8, mid.z - 2.5), mid, v3(mid.x + 3, 1.7, mid.z - 2), mid, 4, 40);
    await lines([['vesper', 'Hm. You watched the glint. Most people watch the blade.', 'smile'], ['vesper', 'Come up on the roofs some night. I\'ll show you what else watches.'], ['narr', 'And he is gone, up the wall and over it, the way he came.']]);
    v.hidden = true; g.pose = 'cheer'; await lines([['garrick', 'He LIKES you. That\'s terrifying.', 'smile'],
      ['garrick', 'One more thing before breakfast. The glass pit. The Iron King\'s things move fast and they come from above. So: across the glass, ring the bell, before the sand runs out.'],
      ['garrick', 'Jump, jump again off nothing, dash. You know how. You did it falling out of the sky.']]); g.pose = null;
    S.ui.cine(false); S.cam.endCine(0.8); S.ui.goal('Go down to the glass pit'); R.pitOpen = true;
  }
  async function pitReset(timeUp) {
    const R = S.ring, p = A().player, X = RXp(); await S.ui.fade(true); R.endRun(); p.pos.set(X, 0, 16.4); p.yaw = 0; p.vx = p.vz = 0; S.cam.snapBehind(); R.falling = false;
    await S.ui.fade(false); if (!timeUp && !F.toldPit) { F.toldPit = 1; await lines([['garrick', 'Down you go! Up you get. From the start, the clock with it.']]); } R.startRun(); setButtons(true);
  }
  async function ringDown() {
    await S.ui.fade(true); const p = A().player, R = S.ring, X = RXp(), lvl = R.foe ? R.foe.lvl : null, who = R.foe ? R.foe.who : 'garrick'; R.endSpar(); R.endRun(); setButtons(false);
    p.pos.set(X, 0, -8); p.yaw = 0; p.hp = S.T.hearts; p.ink = S.T.inkMax; p.state = 'free'; S.ui.wings(); S.cam.snapBehind(); if (S.cam.lock) S.cam.lock = null; await S.ui.fade(false);
    await lines([[who === 'vesper' ? 'vesper' : 'garrick', who === 'vesper' ? 'Up. Again. I\'ll lie slower.' : 'Up! You\'re not hurt, you\'re surprised. Again.', 'smile']]); if (lvl != null) R.spar(lvl, who);
  }
  async function ringEnd() {
    const R = S.ring, X = RXp(); R.endRun(); setButtons(false); cpClear(); await wait(0.8);
    const g = garrick(); g.pos.set(X - 2, 0, R.BELL.z - 1); g.yaw = 0.6; g.hidden = false;
    S.ui.cine(true); S.cam.move(v3(X + 4, 2.4, R.BELL.z - 5), v3(X, 1.6, R.BELL.z), v3(X + 3, 2.2, R.BELL.z - 4), v3(X, 1.6, R.BELL.z), 5, 42);
    await lines([['narr', 'The bell rings out over the whole top of the city, and somewhere a window opens and someone shouts something rude.'],
      ['garrick', (S.ring.lastTime ? S.ring.lastTime.toFixed(1) + ' seconds' + (S.ring.newBest ? ', and that\'s your best yet' : '') + '. ' : '') + 'With time to spare. Do you know how long it took Iris the first time? Don\'t tell her I told you. Four goes.', 'smile'],
      ['wren', 'Is there breakfast? You said breakfast.', 'smile'], ['garrick', 'There is breakfast. And then there\'s Thane, and his Library, and you\'ll wish you were back here with me.']]);
    await partDone('THE TRAINING RING'); S.ui.cine(false); await S.ui.fade(true);
    toHub('jumpLib', 'ring');
    await S.ui.page('THE TRAINING RING', null, 'She can turn a blade aside by going into it, and cut back while it is still recovering, and cross the glass with the clock running. Next: the Library, and what her paint really is.');
    location.reload();
  }

  // ---------------------------------------------------------------- Chapter 2 · the Library
  // After breakfast. Caelum takes her to the Library at the top of the city, three storeys of books round an open
  // well, dark above the first floor since the lights went out, and the Eclipse's glass grown in over the ladders.
  // Thane keeps it from his desk under the dome. He doesn't come down. Her wards, painted across the glass, melt it.
  St.jumpLib = () => run(libBegin);
  const LXp = () => S.lib.LX;
  const polar = (r, a) => [Math.sin(a) * r, Math.cos(a) * r];
  async function libBegin() {
    const a = A(), p = a.player; S.save.reach('jumpLib'); S.lib.build(); const X = LXp();
    St.step = 'lib'; St.forceHour = null; St.hourSpeed = null; F.armed = 0; F.dressed = 1; F.ranDark = 1; F.canPaint = 0; F.wolvesAwake = 0;
    p.climb = false; p.plat = null; p.air = false; p.vy = 0; p.pose = null; p.control = !St.busy; setButtons(false); S.lib.setLvl(0); S.ash.clearWards();
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; }
    for (const w of a.wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); } if (a.star) a.star.g.visible = false;
    A().dressPlayer(DUSK()); A().wristRing(); p.hp = S.T.hearts; p.ink = S.T.inkMax; S.ui.wings();
    const cl = a.npcs.find(n => n.id === 'caelum') || a.addNpc('caelum', 'caelum', 0, 0, 0); Object.assign(cl, { hidden: false, fixed: true, pose: null, walkTo: null, talk: null, lvl: 0, yFix: 0 });
    let th = a.npcs.find(n => n.id === 'thane'); if (!th) th = a.addNpc('thane', 'thane', 0, 0, 0);
    { const [x, z] = polar(9.0, 0); Object.assign(th, { hidden: false, fixed: true, pose: null, walkTo: null, talk: talkThane, lvl: 2, yFix: S.lib.LVY[2] }); th.pos.set(X + x, S.lib.LVY[2], z - 1.6); th.yaw = Math.PI; }
    // the ladders, up and down, and the book in the dark
    St.things = St.things.filter(t => !/^lib/.test(t.id || ''));
    S.lib.LADDERS.forEach((ld, i) => { const [x, z] = polar(9.7, ld.ang);
      St.things.push({ id: 'libup' + i, x: X + x, z, r: 1.6, lvl: ld.from, label: 'CLIMB the ladder', fn: () => ladder(ld.from + 1, ld) });
      St.things.push({ id: 'libdn' + i, x: X + x, z, r: 1.6, lvl: ld.from + 1, label: 'CLIMB down', fn: () => ladder(ld.from, ld) }); });
    St.things.push({ id: 'libbook', x: S.lib.BOOK.x, z: S.lib.BOOK.z, r: 1.8, lvl: 1, label: 'READ the open book', fn: t => libBook(t) });
    // Thane's three star-marked books, wandered off when the dark came: one on each gallery
    St.libStars = St.libStars || [false, false, false]; if (!St.libStarM) St.libStarM = LIBSTARS.map(([lvl, ang, r], i) => { const [x, z] = polar(r, ang), g = new THREE.Group(); g.position.set(X + x, S.lib.LVY[lvl] + 0.12, z); g.rotation.y = ang + 0.6;
      const bk = S.gfx.mesh(new THREE.BoxGeometry(0.5, 0.12, 0.36), ['#2e4a8a', '#8a2e4a', '#3a6a3a'][i], { inkW: 0.4 }); g.add(bk); const st = S.gfx.glowSprite('#ffe8a8', 0.9, 0.9); st.position.y = 0.3; g.add(st); S.gfx.scene.add(g); return g; });
    LIBSTARS.forEach(([lvl, ang, r], i) => { const [x, z] = polar(r, ang); St.libStarM[i].visible = !St.libStars[i]; if (!St.libStars[i]) St.things.push({ id: 'libstar' + i, x: X + x, z, r: 1.8, lvl, label: 'TAKE the star-marked book', fn: t => libStar(t, i) }); });
    puzSetup('lib');   // and, on the top gallery, a door the Eclipse took
    { const cp = cpFor('lib'); if (cp) { await libResume(cp); return; } }
    await S.ui.page('CHAPTER 2 · THE LIBRARY', null, 'After breakfast (Garrick eats like a bear in a bad winter) Caelum takes her to the Library at the very top of the city. It has not been properly lit since the lights went out.');
    p.pos.set(X, 0, -7.0); p.yaw = 0; cl.pos.set(X - 1.4, 0, -6.0); cl.yaw = 0.3; S.cam.snapBehind();
    S.gfx.setHour('library'); St.hourNow = 'library'; St.hourK = 1; St.seen.library = 1;
    S.ui.cine(true); S.cam.move(v3(X + 2.5, 1.7, -7), v3(X, 6, 2), v3(X + 2, 1.6, -6.5), v3(X, 9, 4), 6, 50);
    await S.ui.fade(false);
    await lines([['wren', 'It goes all the way up.', 'surprise'], ['caelum', 'Three floors, and every book the Dusk House ever thought worth keeping. And Thane, at the top, who has read all of them twice and will tell you so.', 'smile'],
      ['narr', 'Above the first floor it is dark. Not shadowed: dark, the way the Umbra was. And across the foot of the ladder, a thicket of black glass, faintly violet inside.'],
      ['caelum', 'The Eclipse\'s glass. When the lights went out it crept in after the dark. It hates light; light softens it.', 'worry'],
      ['caelum', 'You stopped the ash with a ward. Paint one across the glass, Wren. Let it feel the light.']]);
    S.ui.cine(false); S.cam.endCine(0.8); S.ui.area('THE LIBRARY', 'Three storeys of books round an open well');
    F.canPaint = 1; S.lib.armed = true; S.ui.goal('Paint a ward across the glass on the ladder');
    S.ui.tip('{paint} lays a ward of light in front of you. Black glass in its light softens and melts.', 5500);
  }
  const LIBSTARS = [[0, Math.PI, 8.2, 'The Lantern'], [1, -2.2, 9.3, 'The Crown'], [2, 2.4, 9.3, 'The Key']];
  const libSave = () => cpPut('lib', { lvl: S.lib.lvl, melted: S.lib.GLASS.map((g, i) => g.melted ? i : -1).filter(i => i >= 0), stars: (St.libStars || []).slice(), asked: F.libAsked || 0 });
  async function libStar(t, i) { t.done = true; St.libStars[i] = true; St.libStarM[i].visible = false; S.audio.harp(i * 2 + 1, 0.9); const n = St.libStars.filter(Boolean).length; libSave();
    S.ui.toast(LIBSTARS[i][3] + ' · star-book ' + n + ' of 3'); if (!F.libAsked && n === 1) await lines([['narr', 'A book with a star stamped in gold on its spine, lying face down on the floor as if it had been dropped in a hurry.']]);
    if (F.libAsked) S.ui.goal(n >= 3 ? 'Take the star-books back to Thane, under the dome' : 'Find Thane\'s star-marked books, one on each gallery · ' + n + ' of 3'); }
  async function libResume(cp) {
    const L2 = S.lib, X = LXp(), p = A().player; S.gfx.setHour('library'); St.hourNow = 'library'; St.hourK = 1; St.seen.library = 1;
    for (const i of cp.melted || []) { const g = L2.GLASS[i]; g.melted = true; g.melt = 1; if (g.g) g.g.visible = false; }
    if (cp.stars) { St.libStars = cp.stars.slice(); cp.stars.forEach((on, i) => { if (on) { St.libStarM[i].visible = false; const t = St.things.find(q => q.id === 'libstar' + i); if (t) t.done = true; } }); } F.libAsked = cp.asked || 0;
    L2.setLvl(cp.lvl || 0); F.libGlass0 = L2.GLASS[0].melted ? 1 : 0; F.libUp1 = cp.lvl >= 1 ? 1 : 0; F.libUp2 = cp.lvl >= 2 ? 1 : 0; F.libWard = 1;
    const ld = L2.LADDERS[Math.max(0, (cp.lvl || 0) - 1)], [x, z] = cp.lvl ? polar(9.0, ld.ang) : [0, -7.0];
    p.pos.set(X + x, L2.LVY[cp.lvl || 0], z); p.yaw = cp.lvl ? ld.ang + Math.PI : 0; S.cam.snapBehind(); F.canPaint = 1; L2.armed = true;
    await S.ui.fade(false); S.ui.area('THE LIBRARY', 'Back where you left off');
    S.ui.goal(cp.lvl >= 2 ? 'Reach Thane\'s desk under the dome' : cp.lvl === 1 ? 'Clear a way round the gallery; find the ladder on the far side' : F.libGlass0 ? 'Climb up to the first gallery' : 'Paint a ward across the glass on the ladder');
  }
  async function ladder(to, ld) {
    const p = A().player, X = LXp(), L2 = S.lib; await S.ui.fade(true);
    const [x, z] = polar(9.0, ld.ang); L2.setLvl(to); setTimeout(libSave, 0); p.pos.set(X + x, L2.LVY[to], z); p.yaw = ld.ang + Math.PI; p.vx = p.vz = 0; S.audio.sfx('step'); S.cam.snapBehind(); await wait(0.2);
    await S.ui.fade(false);
    if (to === 1 && !F.libUp1) { F.libUp1 = 1; await lines([['wren', 'More of the glass. It\'s grown right across the gallery.', 'worry']]); S.ui.goal('Clear a way round the gallery; find the ladder on the far side'); }
    if (to === 2 && !F.libUp2) { F.libUp2 = 1; await lines([['narr', 'Under the dome the glass is thicker, and at the far side of the gallery, a small blue lamp, and someone sitting very still beside it.']]); S.ui.goal('Reach Thane\'s desk under the dome'); }
  }
  // the four Houses' lights, up out of her and turning round her (the Library, while Thane explains); sink() puts them back
  function lightsOfHouses(p) {
    const cols = ['#ffe8a8', '#8ac8ff', '#ff9a48', '#a88aff'], orbs = cols.map((c, i) => { const g = S.gfx.glowSprite(c, 0.9, 0); g.userData.c = c; S.gfx.scene.add(g); return g; });
    let t = 0, sink = 0; const base = p.pos.clone();
    const iv = setInterval(() => { t += 0.016; for (let i = 0; i < orbs.length; i++) { const o = orbs[i], on = S.clamp(t * 1.6 - i * 0.55, 0, 1) * (1 - sink), a = t * 0.9 + i * Math.PI / 2, r = 0.9 + 0.15 * Math.sin(t * 2 + i);
        o.position.set(base.x + Math.sin(a) * r * (1 - sink * 0.9), base.y + 1.1 + 0.35 * Math.sin(t * 1.3 + i) + (1 - on) * -0.6, base.z + Math.cos(a) * r * (1 - sink * 0.9)); o.material.opacity = 0.85 * on; o.scale.setScalar(0.9 + 0.25 * Math.sin(t * 4 + i)); }
      if (sink > 0) sink = Math.min(1, sink + 0.02); if (sink >= 1) { clearInterval(iv); for (const o of orbs) S.gfx.scene.remove(o); } }, 16);
    for (let i = 0; i < 4; i++) setTimeout(() => { S.audio.harp(i * 2, 0.8); S.fx.burst(base.clone().setY(base.y + 1.1), [cols[i], '#ffffff'], 6, 1.2, 0.12, { life: 0.5 }); }, 300 + i * 550);
    return { sink: () => { sink = 0.01; S.audio.sfx('chime'); } };
  }
  async function libBook(t) {
    t.done = true; const p = A().player; p.pose = 'look';
    await lines([['narr', 'Left open, a long time ago, at a page about the Houses. Each House has its light, the book says, and its Lord holds it, the way you hold a candle in a draught.'],
      ['narr', 'And underneath, in a smaller, crosser hand: NOT QUITE. The light holds the Lord. Ask me. T.'], ['wren', 'T. Thane.', 'smile']]); p.pose = null;
  }
  async function talkThane() {
    if (F.libDone) { await lines([['thane', 'Go away. Come back tomorrow. Bring the plum stuff.']]); return; }
    const have = (St.libStars || []).filter(Boolean).length;
    if (have < 3) { if (!F.libAsked) { F.libAsked = 1; libSave();
        await lines([['thane', 'You cleared my stairs. Nobody has cleared my stairs in nine years. I had got used to the glass; now I shall have to dust.'], ['wren', 'You\'re Thane. Caelum says you can tell me why my paint is real.'],
          ['thane', 'I can show you. I need my globe for it, and my globe needs its books, and its books ran off when the dark came, the way books do.', 'worry'], ['thane', 'Three of them. Stars on the spines. One on each floor, I should think; they never went far. Bring them and I\'ll show you something.']]); }
      else await lines([['thane', have ? have + ' of three. The others will be sulking somewhere on the galleries. Books sulk.' : 'Stars on the spines. One on each floor. They never go far.']]);
      S.ui.goal('Find Thane\'s star-marked books, one on each gallery · ' + have + ' of 3'); return; }
    F.libDone = 1; const p = A().player, th = A().npcs.find(n => n.id === 'thane');
    S.ui.cine(true); const mid = v3((th.pos.x + p.pos.x) / 2, S.lib.LVY[2] + 1.4, (th.pos.z + p.pos.z) / 2); S.cam.move(v3(mid.x + 2.6, mid.y + 0.4, mid.z - 2.4), mid, v3(mid.x + 2.2, mid.y + 0.3, mid.z - 2), mid, 6, 38);
    // the globe: the three books back in its stand, and the Dusk sky as it was, turning over his desk
    { const gp = v3(th.pos.x, S.lib.LVY[2] + 2.2, th.pos.z + 0.6), gl = new THREE.Group(); gl.position.copy(gp); S.gfx.scene.add(gl); for (let k = 0; k < 3; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.02, 6, 32), S.gfx.glow('#e8c070', 0.9)); ring.rotation.set(k * 1.05, k * 0.7, 0); gl.add(ring); }
      for (let k = 0; k < 24; k++) { const st = S.gfx.glowSprite(['#ffe8a8', '#c8a8ff', '#ffffff'][k % 3], 0.22, 0.9); const a = k * 2.39, y = 1 - (k / 23) * 2, rr = Math.sqrt(1 - y * y) * 0.5; st.position.set(Math.cos(a) * rr, y * 0.5, Math.sin(a) * rr); gl.add(st); }
      St.libGlobe = gl; const t0 = performance.now(); const spin = () => { if (!gl.parent) return; gl.rotation.y = (performance.now() - t0) / 2000; requestAnimationFrame(spin); }; spin(); S.audio.sfx('word'); S.fx.burst(gp, ['#ffe8a8', '#c8a8ff', '#ffffff'], 30, 2, 0.2, { life: 1 }); }
    await lines([['thane', 'The Lantern, the Crown, the Key. There.', 'smile'], ['narr', 'Thane slots the three books into a brass stand on his desk, and above it, out of nothing, a globe of the Dusk sky opens, every star in it lit the way it was before the Eclipse.'],
      ['wren', 'It\'s beautiful.', 'surprise'], ['thane', 'It\'s a map. Of what was taken. Sit. No, not there, that\'s Iris\'s chair, she bites.', 'smile'],
      ['thane', 'You want to know why your paint is real. Watch.']]);
    St.spark('lib:globe');
    // shown, not told: the Houses' lights come up out of her and turn round her, one colour at a time, while he names them
    const orbs = lightsOfHouses(p); await wait(1.2);
    await lines([['thane', 'When you died, every House\'s Lord in that hall gave you a little of their light, to start you up again. Dawn. Tide. Ember. Dusk. All at once, without asking each other.', 'smile'],
      ['thane', 'None of it knows whose it is. It listens to the only one in there with an opinion. You.'],
      ['narr', 'The lights dim, and sink back into her, one by one, like coals banking for the night.']]);
    orbs.sink(); await wait(1.0);
    await lines([['thane', 'Asleep, mostly. They wake as you live: a kindness, a curious look, an hour with people you love. Wake enough, and a House\'s share of you opens its eyes.', 'smile'],
      ['wren', 'Then I can paint anything?', 'surprise'], ['thane', 'You can paint anything you can imagine clearly enough to bet your life on. Which is less than you think, and more than anyone else.'],
      ['thane', 'And that is why the Iron King wants you, though he doesn\'t know your name yet. His glass eats light. Yours is the strangest light in the world.', 'worry'],
      ['caelum', 'He\'s moving, Thane. Vesper says the glass in the north is waking.', 'worry'],
      ['thane', 'Then he\'s looking for the two halves of the Accord stone\'s oldest text. The Dawn keeps them. The Dawn, God help us all, keeps them in a box under Rowan\'s bed.', 'fierce']]);
    await partDone('THE LIBRARY'); S.ui.cine(false); await S.ui.fade(true); S.lib.armed = false; if (St.libGlobe) S.gfx.scene.remove(St.libGlobe); cpClear(); if ((puzQ().lib || 0) < 2) S.ui.toast('Somewhere on the top gallery, black glass still hides a door.');
    toHub('jumpTether', 'library');
    await S.ui.page('THE LIBRARY', null, 'Black glass melts in her light. She knows what her paint is: a little of everyone\'s light, listening to her. And the Iron King is looking for the two halves of the oldest text. Next: the Tether, spoken.');
    location.reload();
  }
  async function libEvent(name, w) {
    if (name === 'glassMelt') libSave();
    if (name === 'ward' && !F.libWard) { F.libWard = 1; await run(async () => { await lines([['caelum', 'There. Now watch the glass.', 'smile']]); }); return; }
    if (name === 'glassMelt' && w && w.lvl === 0 && !F.libGlass0) { F.libGlass0 = 1; await run(async () => { await lines([['wren', 'It\'s going. It just... goes.', 'surprise'], ['caelum', 'Up you go. I\'ll wait here. Thane and I are on speaking terms only on Thursdays.', 'smile']]); });
      S.ui.goal('Climb up to the first gallery'); return; }
    if (name === 'down') { await run(async () => { await S.ui.fade(true); const p = A().player; p.hp = S.T.hearts; S.ui.wings(); await S.ui.fade(false); }); }
  }

  // ---------------------------------------------------------------- Chapter 2 · the Tether, spoken
  // That night, on the Five's roof. Caelum can speak to her along the Tether, inside her head; it has been open all
  // along. He teaches her to shield it: his thoughts come at her as sparks, and she raises a wall of light as each one
  // arrives. First gently; then he pushes. Then she pushes back.
  St.jumpTether = () => run(tetherBegin);
  async function tetherBegin() {
    const a = A(), p = a.player, T = S.tether; S.save.reach('jumpTether'); T.build(); T.active = true; const c = T.at();
    St.step = 'tether'; St.forceHour = 'night'; St.seen.ring = 1;   /* no 'Training Ring' banner up on the roof */ F.armed = 0; F.dressed = 1; F.ranDark = 1; F.canPaint = 0; F.wolvesAwake = 0;
    p.climb = false; p.plat = null; p.air = false; p.vy = 0; p.pose = null; setButtons(false);
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0;
    for (const w of a.wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); } if (a.star) a.star.g.visible = false;
    A().dressPlayer(DUSK()); A().wristRing(); p.hp = S.T.hearts; S.ui.wings();
    const cl = a.npcs.find(n => n.id === 'caelum') || a.addNpc('caelum', 'caelum', 0, 0, 0); Object.assign(cl, { hidden: false, fixed: true, pose: null, walkTo: null, talk: null, lvl: null, yFix: T.Y });
    { const cp = cpFor('tether'); if (cp && cp.round >= 2) { p.pos.set(c.x - 1.6, T.Y, c.z - 1.6); p.yaw = Math.PI * 0.85; cl.pos.set(c.x + 1.6, T.Y, c.z - 1.8); cl.yaw = -Math.PI * 0.75; S.cam.snapBehind(); S.gfx.setHour('night'); St.hourNow = 'night'; St.hourK = 1;
        await S.ui.fade(false); await lines([['mind', 'Again, from where we were. I push; you hold.', 'smile']]); await tetherRound(cp.round); return; } }
    await S.ui.page('CHAPTER 2 · THE TETHER', null, 'That night, on the flat roof of the Five\'s house, with the city lit below and a bottle of the plum stuff between two chairs.');
    p.pos.set(c.x - 1.6, T.Y, c.z - 1.6); p.yaw = Math.PI * 0.85; cl.pos.set(c.x + 1.6, T.Y, c.z - 1.8); cl.yaw = -Math.PI * 0.75; S.cam.snapBehind();
    S.gfx.setHour('night'); St.hourNow = 'night'; St.hourK = 1;
    const mid = v3(c.x, T.Y + 1.4, c.z - 1.7); S.ui.cine(true); S.cam.move(v3(c.x + 0.5, T.Y + 1.8, c.z + 2.6), mid, v3(c.x, T.Y + 1.7, c.z + 2.2), mid, 6, 40);
    await S.ui.fade(false);
    if (F.tether) await lines([[ 'caelum', { angry: 'Still angry with me? Good. Hold on to it; you\'ll need it for this.', undo: 'You asked me if it could be undone. Today I\'ll show you how to close it, which is the next best thing.', hand: 'You took my hand, on the roof. I\'ve been thinking about that more than is useful.' }[F.tether] || '', F.tether === 'hand' ? 'shy' : 'smile']]);
    await lines([['caelum', 'Thane told you what your paint is, then.', 'smile'], ['wren', 'A little of everyone. Listening to me.'], ['caelum', 'Mm. There\'s something else listening to you. I should have said, before.', 'shy'],
      ['narr', 'His mouth doesn\'t move. His voice does.'], ['mind', 'Hello.', 'smile'], ['wren', '...You\'re in my HEAD.', 'surprise'],
      ['caelum', 'Along the Tether. It\'s been open since the Umbra. I\'ve been very careful not to use it. Mostly.', 'shy'],
      ['caelum', 'You need to be able to shut it. Not against me. Against what\'s coming: the Iron King\'s glass whispers too, and it won\'t be polite.', 'worry'],
      ['caelum', 'Picture a wall. Paint it, inside. I\'ll send a few thoughts at you, slowly. Put the wall up as each one reaches you.']]);
    S.ui.cine(false); S.cam.endCine(0.6); await tetherRound(1);
  }
  async function tetherRound(n) {
    const T = S.tether, p = A().player; St.tRound = n; p.control = false; p.vx = p.vz = 0;
    S.ui.goal(n === 1 ? 'Shield your mind: raise the wall as each spark reaches you' : n === 2 ? 'Hold the wall: he isn\'t going easy' : 'Let his gold through; shut the dark out');
    S.ui.tip(n === 3 ? 'Gold is Caelum: let it reach you. Dark, with glass in it, is the whisper: {paint} as it reaches the ring.' : '{paint} (or {attack}) just as a spark reaches the ring round you', 6000);
    const tries = (St.tTries = St.tTries || {})[n] || 0, ease = Math.max(0.55, Math.pow(0.82, tries));   // each time a round has to go again, the sparks come a little slower and further apart: nobody is stuck here for good
    if (n === 1) T.start(4, 2.4 * ease, 2.2 / ease); else if (n === 2) T.start(8, 3.2 * ease, 1.1 / ease); else T.start(10, 2.8 * ease, 1.5 / ease, true);
  }
  async function tetherEvent(name, w) {
    const T = S.tether;
    if (name === 'tetherBlock' && !F.tBlock) { F.tBlock = 1; S.ui.toast('Blocked!'); return; }
    if (name === 'tetherEarly' && !F.tEarly) { F.tEarly = 1; S.ui.toast('Too early: wait until it reaches the ring'); return; }
    if (name === 'tetherMiss') { S.ui.toast('"' + w + '"'); return; }
    if (name === 'tetherHeard') { S.ui.toast('Caelum: "' + w + '"'); return; }
    if (name === 'tetherShut') { S.ui.toast('You shut out his real thought: "' + w + '"'); return; }
    if (name === 'tetherWhisper') { S.ui.toast('A whisper, in his voice: "' + w + '"'); return; }
    if (name === 'tetherRound') {
      const r = St.tRound, ok = r === 1 ? T.blocked >= 3 : r === 2 ? T.blocked >= 6 : (T.whisperIn <= 1 && T.shut <= 1);
      await run(async () => {
        if (!ok) { await lines([['mind', r === 1 ? 'Nearly. The wall has to be there when the thought arrives, not before and not after. Again.' : r === 2 ? 'Too many got through. Again: I\'ll keep the plum stuff hostage.' : T.whisperIn > 1 ? 'It got in. It sounds like me; that\'s the whole trick. Listen for the glass in it. Again.' : 'You shut me out with it. I know: better too careful than not. But you\'ll need to know me. Again.', 'smile']]); return; }
        if (r === 1) await lines([['caelum', 'There. Did you feel that? Like a door shutting very quietly.', 'smile'], ['wren', 'It felt like a door shutting on your fingers.', 'fierce'], ['caelum', 'Close enough. Now I push.']]);
        if (r === 2) await lines([['caelum', 'Good. Now the hard one, and the one that matters.', 'worry'], ['narr', 'He opens his hand. In it is a shard of black glass, cold enough that she can feel it from her chair.'],
          ['caelum', 'Thane lent me this. It\'s his: the Iron King\'s. It listens, and it talks back. I\'m going to let it whisper at you, in my voice. And I\'ll send you some real thoughts too.', 'worry'],
          ['caelum', 'Let mine through. They\'re gold. Shut the other out. If you can\'t tell us apart, nothing else I\'ve taught you will matter.', 'worry']]);
      });
      if (!ok) { St.tTries = St.tTries || {}; St.tTries[r] = (St.tTries[r] || 0) + 1; await tetherRound(r); return; }
      if (r === 1) { cpPut('tether', { round: 2 }); await tetherRound(2); return; }
      if (r === 2) { cpPut('tether', { round: 3 }); await tetherRound(3); return; }
      await run(tetherEnd); return;
    }
  }
  async function tetherEnd() {
    const T = S.tether, p = A().player, c = T.at(); T.stop(); p.control = true; cpClear();
    const mid = v3(c.x, T.Y + 1.4, c.z - 1.7); S.ui.cine(true); S.cam.move(v3(c.x - 0.5, T.Y + 1.7, c.z + 2.4), mid, v3(c.x - 0.3, T.Y + 1.6, c.z + 2.0), mid, 6, 38);
    await lines([['caelum', 'Nothing. Not a whisper. And every one of mine got home.', 'smile'], ['narr', 'He drops the shard over the parapet. Neither of them hears it land.'], ['narr', 'And then, because it is open in both directions, she sends him one back.'],
      ['caelum', '...That was rude.', 'shy'], ['wren', 'You said push.', 'smile'],
      ['caelum', 'Keep the wall up when you sleep. I mean it. If the Iron King\'s glass ever finds the Tether, it will whisper down it in a voice you trust. Mine, probably.', 'worry'],
      ['wren', 'Then how will I know it\'s you?', 'worry'], ['caelum', 'I\'ll knock first.', 'smile']]);
    await partDone('THE TETHER'); S.ui.cine(false); await S.ui.fade(true); T.active = false;
    toHub('jumpRoofs', 'tether');
    await S.ui.page('THE TETHER', null, 'She can hear him along the Tether, and shut it, and send something back. Somewhere in the north, glass is waking. Next: Vesper, the spymaster, and his report from the rooftops.');
    location.reload();
  }

  // ---------------------------------------------------------------- Chapter 2 · the rooftops, and Vesper's report
  // The next night. Vesper, the spymaster, will not report indoors. She follows him across the roofs of the city to
  // the bell tower, and the Iron King's glass comes up over the edge after them: the first glasslings.
  St.jumpRoofs = () => run(roofsBegin);
  const OXp = () => S.roofs.OX;
  async function roofsBegin() {
    const a = A(), p = a.player, Rf = S.roofs; S.save.reach('jumpRoofs'); Rf.build(); const X = OXp(), r0 = Rf.ROOFS[0];
    St.step = 'roofs'; St.forceHour = 'night'; F.armed = 1; F.dressed = 1; F.ranDark = 1; F.canPaint = 1; F.wolvesAwake = 0;
    p.air = false; p.vy = 0; p.pose = null; p.hp = S.T.hearts; p.ink = S.T.inkMax; S.ui.wings();
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0;
    for (const w of a.wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); } if (a.star) a.star.g.visible = false;
    A().dressPlayer(DUSK()); A().wristRing(); S.ash.clearWards(); F.roofsWon = 0; F.roofsEnded = 0; Rf.vI = 0; Rf.fight = false; Rf.foes = []; Rf.falling = false; Rf.toldFar = false; Rf.arrived = false;
    let v = a.npcs.find(n => n.id === 'vesper'); if (!v) v = a.addNpc('vesper', 'vesper', 0, 0, 0);
    Object.assign(v, { hidden: false, fixed: true, pose: null, walkTo: null, talk: null, lvl: null, yFix: r0[4] }); v.pos.set(X + r0[0] + 2.2, r0[4], r0[1] + 2.6); v.yaw = Math.PI;
    p.pos.set(X + r0[0] - 1.6, r0[4], r0[1] - 2.8); p.yaw = 0; Rf.lastRoof = r0; S.cam.snapBehind();
    { const cp = cpFor('roofs'); if (cp) { S.gfx.setHour('night'); St.hourNow = 'night'; St.hourK = 1; St.seen.roofs = 1;
        if (cp.fight) { const r6 = Rf.ROOFS[6]; Rf.vI = 6; p.pos.set(X + r6[0], r6[4], r6[1] - 2); v.pos.set(X + r6[0] + 1, r6[4], r6[1]); Rf.arrived = true; Rf.active = true; S.cam.snapBehind(); await S.ui.fade(false); await roofsReport(); return; }
        const ri = Math.max(0, Math.min(5, cp.roof || 0)), rr = Rf.ROOFS[ri], rv = Rf.ROOFS[ri]; Rf.vI = ri; p.pos.set(X + rr[0] - 1, rr[4], rr[1] - 1.5); Rf.lastRoof = rr; v.pos.set(X + rv[0] + 1, rv[4], rv[1] + 1.2); v.yFix = rv[4];
        S.cam.snapBehind(); await S.ui.fade(false); S.ui.area('THE ROOFTOPS', 'Back where you left off'); Rf.active = true; Rf.since = 0; p.climb = true; p.plat = Rf; setButtons(true); S.ui.goal('Follow Vesper across the roofs'); return; } }
    await S.ui.page('CHAPTER 2 · THE ROOFTOPS', null, 'The next night. Vesper, the spymaster, does not report indoors. Walls have ears in a city of light, he says, and roofs only have stars.');
    S.gfx.setHour('night'); St.hourNow = 'night'; St.hourK = 1; St.seen.roofs = 1;
    const mid = v3((p.pos.x + v.pos.x) / 2, r0[4] + 1.5, (p.pos.z + v.pos.z) / 2); S.ui.cine(true); S.cam.move(v3(mid.x + 3, mid.y + 0.6, mid.z - 2.5), mid, v3(mid.x + 2.6, mid.y + 0.4, mid.z - 2.2), mid, 6, 40);
    await S.ui.fade(false);
    await lines([['vesper', 'Caelum\'s painter.'], ['wren', 'You\'re Vesper. You\'re very quiet.'], ['vesper', 'It\'s my best quality. Keep up. If you fall, the shadows won\'t catch you. Not yet.'],
      ['narr', 'His shadow moves before he does. It slides off the edge of the roof, and he goes with it, and he is on the next one.']]);
    S.ui.cine(false); S.cam.endCine(0.6); S.ui.area('THE ROOFTOPS', 'Starhaven by night, roof to roof behind the spymaster');
    Rf.active = true; Rf.since = 0; p.climb = true; p.plat = Rf; setButtons(true); S.ui.goal('Follow Vesper across the roofs');
    S.ui.tip('{jump} to jump, {jump} again in the air, {dash} to dash. Keep up with the violet ring at his feet.', 6000);
  }
  async function roofsEvent(name, w) {
    const Rf = S.roofs, p = A().player;
    if (name === 'roofFall') { await run(async () => { await S.ui.fade(true); const r = Rf.lastRoof || Rf.ROOFS[0]; p.pos.set(OXp() + r[0], r[4] + 0.1, r[1]); p.vy = 0; p.air = false; p.vx = p.vz = 0; S.cam.snapBehind(); Rf.falling = false; await S.ui.fade(false);
        if (!F.roofFell) { F.roofFell = 1; await lines([['vesper', 'Shadows don\'t fall. You\'ll learn. Again.']]); } }); return; }
    if (name === 'vesperHop') { cpPut('roofs', { roof: Math.max(0, w - 1) }); return; }
    if (name === 'roofFar') { S.ui.toast('Vesper waits for you, a violet ring at his feet'); return; }
    if (name === 'roofArrive' && !Rf.arrived) { Rf.arrived = true; await run(roofsReport); return; }
    if (name === 'glassShatter' && !F.toldShatter) { F.toldShatter = 1; S.ui.tip('It shattered, but the shards are crawling back. Light them with {paint} before they join!', 6000); return; }
    if (name === 'glassReform' && !F.toldReform) { F.toldReform = 1; await run(async () => { await lines([['vesper', 'They stand up again unless the light touches the pieces. Paint over them, painter.']]); }); return; }
    if (name === 'vesperBind' && !F.toldBind) { F.toldBind = 1; S.ui.toast('Vesper\'s shadows pin one where it stands'); return; }
    if (name === 'chaseCornered') { await run(roofsCornered); return; }
    if (name === 'glassDead' && Rf.chaseFight) { if (!Rf.foes.some(q => !q.dead)) await run(roofsChaseDone); return; }
    if (name === 'glassDead') { const left = Rf.foes.filter(q => !q.dead).length; S.ui.goal(left ? 'Glasslings left: ' + left : ''); if (!left) F.roofsWon = 1; return; }
    if (name === 'down') { await run(async () => { await S.ui.fade(true); const r = Rf.ROOFS[6]; p.hp = S.T.hearts; p.state = 'free'; S.ui.wings(); p.pos.set(OXp() + r[0], r[4], r[1] - 4); S.cam.snapBehind();
        for (const q of Rf.foes) if (!q.dead && q.state === 'shattered') { q.shards.forEach(s => S.gfx.scene.remove(s.m)); q.shards = null; q.state = 'stalk'; q.st = q.t; q.g.visible = true; q.noTarget = false; q.hp = 2; }
        await S.ui.fade(false); await lines([['vesper', 'Up. They don\'t tire. You will have to be cleverer than tired.']]); }); return; }
  }
  async function roofsReport() {
    const Rf = S.roofs, p = A().player, v = A().npcs.find(n => n.id === 'vesper'), r = Rf.ROOFS[6], X = OXp(); p.climb = false; p.plat = null; setButtons(false);
    p.pos.set(X + r[0] - 0.8, r[4], r[1] - 2.6); p.yaw = 0.3; v.pos.set(X + r[0] + 0.8, r[4], r[1] - 1); v.yaw = Math.PI + 0.3;
    const mid = v3(X + r[0], r[4] + 1.5, r[1] - 1.8); S.ui.cine(true); S.cam.move(v3(mid.x + 3.5, mid.y + 0.5, mid.z - 3), mid, v3(mid.x + 3, mid.y + 0.4, mid.z - 2.6), mid, 6, 40);
    await lines([['vesper', 'Not bad. Garrick fell off four times his first night. Don\'t tell him I said so.', 'smile'],
      ['vesper', 'The report, then. The glass in the north is waking. Not the Eclipse\'s glass: his. The Iron King\'s. It walks, a little, and it listens.', 'worry'],
      ['vesper', 'He wants the two halves of the oldest text. And he has started looking at Starhaven, because something here is bright.'],
      ['wren', 'Me.', 'worry'], ['vesper', 'You. And here they come, to see for themselves. Light, painter. They hate it.', 'fierce']]);
    S.ui.cine(false); S.cam.endCine(0.6);
    Rf.fight = true; Rf.bindT = 5; cpPut('roofs', { fight: true }); [[-5, r[1] - 5], [5, r[1] - 4], [-4, r[1] + 5], [4.5, r[1] + 5.5]].forEach(([lx, z], i) => setTimeout(() => Rf.spawn(lx, z), i * 700));
    S.ui.goal('Glasslings left: 4'); S.audio.sfx('ashRise');
    S.ui.tip('Cut them down, then {paint} a ward over the shards before they crawl back together.', 6500);
  }
  async function roofsEnd() {
    const Rf = S.roofs, p = A().player, v = A().npcs.find(n => n.id === 'vesper'), r = Rf.ROOFS[6], X = OXp(); await wait(1); Rf.fight = false; Rf.foes = [];
    const mid = v3((p.pos.x + v.pos.x) / 2, r[4] + 1.5, (p.pos.z + v.pos.z) / 2); S.ui.cine(true); S.cam.move(v3(mid.x + 3, mid.y + 0.6, mid.z - 3), mid, v3(mid.x + 2.6, mid.y + 0.5, mid.z - 2.6), mid, 6, 40);
    await lines([['vesper', 'Four. On the roof of the Five, in the middle of the city. He is testing the walls.', 'worry'], ['wren', 'Then the walls had better be ready.', 'fierce']]);
    // one more, off the bell tower's eave: it takes his report and runs
    Rf.startChase(); S.audio.sfx('ashRise'); S.cam.move(v3(X + r[0] + 4, r[4] + 3, r[1] + 2), v3(X + r[0], r[4] + 1.5, r[1] + r[3]), v3(X + r[0] + 3, r[4] + 2.6, r[1] + 3), v3(X + r[0], r[4] + 1.2, r[1] + r[3] + 4), 3, 44);
    await lines([['narr', 'A fifth comes down off the bell tower\'s eave, light as a cat, and takes the oilcloth packet from Vesper\'s belt as it goes past.'], ['vesper', 'My report. Everything I have on the north. After it!', 'fierce'],
      ['narr', 'It goes over the edge of the roof and on, roof to roof, toward the dark end of the city.']]);
    S.ui.cine(false); S.cam.endCine(0.6); cpPut('roofs', { fight: true, chase: true }); p.hp = S.T.hearts; p.ink = S.T.inkMax; S.ui.wings();
    Rf.active = true; Rf.since = 0; p.climb = true; p.plat = Rf; setButtons(true); S.ui.goal('After it: the glassling has Vesper\'s report');
    S.ui.tip('{jump}, {jump} again, {dash}. Corner it on the last roof.', 5000);
  }
  // cornered on the last roof: it turns and fights; cut it down and light the shards
  async function roofsCornered() {
    const Rf = S.roofs, r = Rf.ROOFS[Rf.ROOFS.length - 1], X = OXp(), c = Rf.chase; Rf.endChase(); const p = A().player; p.climb = false; p.plat = null; setButtons(false);
    const arena = { y: () => r[4], clamp: (x, z) => [S.clamp(x, X + r[0] - r[2] + 0.4, X + r[0] + r[2] - 0.4), S.clamp(z, r[1] - r[3] + 0.4, r[1] + r[3] - 0.4)], foes: () => Rf.foes };
    Rf.foes = []; Rf.chaseFight = true; const w = Rf.spawn(c.pos.x - X, c.pos.z, arena); w.state = 'stalk'; w.pos.y = r[4]; w.hp = 3; w.maxHp = 3;
    await lines([['narr', 'Nowhere left to run. It turns, and the packet goes under its glass ribs, and it comes at her.']]); S.ui.goal('Cut it down, and light the shards');
  }
  async function roofsChaseDone() {
    const Rf = S.roofs, p = A().player, v = A().npcs.find(n => n.id === 'vesper'), r = Rf.ROOFS[Rf.ROOFS.length - 1], X = OXp(); await wait(0.8); Rf.chaseFight = false; Rf.chase = null;
    v.pos.set(X + r[0] + 1.4, r[4], r[1] - 1.6); v.yFix = r[4]; v.yaw = -0.6; v.hidden = false; p.pos.set(X + r[0] - 0.6, r[4], r[1] - 2.4); p.yaw = 0.4;
    const mid = v3((p.pos.x + v.pos.x) / 2, r[4] + 1.5, (p.pos.z + v.pos.z) / 2); S.ui.cine(true); S.cam.move(v3(mid.x + 3, mid.y + 0.6, mid.z - 3), mid, v3(mid.x + 2.6, mid.y + 0.5, mid.z - 2.6), mid, 6, 40);
    await lines([['narr', 'In the light of her ward the glass lets go, and the packet drops out of the shards onto the tiles, scorched at one corner and otherwise whole.'], ['narr', 'A shadow pours up over the edge of the roof and is Vesper, not even out of breath.'],
      ['vesper', 'You caught it. I was three roofs behind you. Nobody is ever three roofs behind me.', 'surprise'], ['vesper', '...The north wall first; it always is. I\'ll tell Caelum. You tell Garrick he owes me four silver.', 'smile']]);
    St.spark('roofs:chase');
    await partDone('THE ROOFTOPS'); S.ui.cine(false); await S.ui.fade(true); Rf.active = false; cpClear();
    toHub('jumpWall', 'roofs');
    await S.ui.page('THE ROOFTOPS', null, 'She can keep up with a shadow, and she knows what glass that walks is afraid of. The Iron King is testing the walls. Next: night on the north wall.');
    location.reload();
  }

  // ---------------------------------------------------------------- Chapter 2 · night on the north wall
  // Two nights later. The glass comes up the north face, as Vesper said it would. The Five hold the wall beside her,
  // each in their own way; and after the glasslings, the thing that was sent to find her.
  St.jumpWall = () => run(wallBegin);
  const WXp = () => S.wall.WX;
  async function wallBegin() {
    const a = A(), p = a.player, Wl = S.wall; S.save.reach('jumpWall'); Wl.build(); const X = WXp(), Y = Wl.Y;
    St.step = 'wall'; St.forceHour = 'night'; F.armed = 1; F.dressed = 1; F.ranDark = 1; F.canPaint = 1; F.wolvesAwake = 0; F.wallWon = 0; F.wallEnded = 0;
    p.climb = false; p.plat = null; p.air = false; p.vy = 0; p.pose = null; p.hp = S.T.hearts; p.ink = S.T.inkMax; setButtons(false); S.ui.wings();
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0;
    for (const w of a.wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); } if (a.star) a.star.g.visible = false;
    A().dressPlayer(DUSK()); A().wristRing(); S.ash.clearWards(); Wl.foes = []; Wl.wave = 0; Wl.active = false; Wl.hound = null;
    const place = (id, look, x, z, yaw) => { let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, 0, 0, 0); Object.assign(n, { hidden: false, fixed: true, pose: null, walkTo: null, talk: null, lvl: null, yFix: Y }); n.pos.set(X + x, Y, z); n.yaw = yaw; return n; };
    const AL = Wl.ALLY; place('garrick', 'garrick', AL.garrick.x, 0.6, 0); place('iris', 'iris', AL.iris.x, 0.6, 0); place('thane', 'thane', AL.thane.x, AL.thane.z, 0); place('vesper', 'vesper', AL.vesper.x, AL.vesper.z, 0);
    place('caelum', 'caelum', 17.5, -1.8, -Math.PI / 2);
    { const cp = cpFor('wall'); if (cp) { p.pos.set(X + 2, Y, -0.6); p.yaw = 0; S.cam.snapBehind(); S.gfx.setHour('night'); St.hourNow = 'night'; St.hourK = 1; St.seen.wall = 1; await S.ui.fade(false); S.ui.area('THE NORTH WALL', 'Back where you left off');
        Wl.active = true; if (cp.hound) await houndComes(); else { S.ui.goal('Hold the wall: the second wave'); Wl.startWave(2); } return; } }
    await S.ui.page('CHAPTER 2 · THE NORTH WALL', null, 'Two nights later. The glass comes up the north face, as Vesper said it would. Every brazier on the wall is lit, and the Five are on it.');
    p.pos.set(X + 2, Y, -0.6); p.yaw = 0; S.cam.snapBehind(); S.gfx.setHour('night'); St.hourNow = 'night'; St.hourK = 1; St.seen.wall = 1;
    S.ui.cine(true); S.cam.move(v3(X - 6, Y + 3, -6), v3(X, Y + 1.4, 0), v3(X - 4, Y + 2.4, -5), v3(X + 4, Y + 1.4, 0), 7, 46);
    await S.ui.fade(false);
    await lines([['iris', 'So you\'re Wren! Thane says you\'re a walking contradiction. From Thane that\'s a proposal.', 'smile'], ['wren', 'You must be Iris.', 'smile'],
      ['iris', 'I see where things are going to be, a breath before they get there. Watch for the gold: that\'s where they\'ll climb.'],
      ['garrick', 'Shields up, Five and a half. Here they come.', 'fierce'], ['caelum', 'Hold the wall. Light every piece of glass that falls. Nothing gets into the city tonight.', 'fierce']]);
    S.ui.cine(false); S.cam.endCine(0.6); S.ui.area('THE NORTH WALL', 'Night, and the glass coming up the north face');
    Wl.active = true; S.ui.goal('Hold the wall: the first wave'); Wl.startWave(1);
    S.ui.tip('Cut them down, {paint} a ward over the shards. {dodge} into a strike to parry.', 6000);
  }
  async function wallEvent(name, w) {
    const Wl = S.wall, p = A().player;
    if (name === 'irisCall' && !F.toldIris) { F.toldIris = 1; S.ui.toast('Iris: "There! Where the gold is!"'); return; }
    if (name === 'allyGarrick' && !F.toldGarrick) { F.toldGarrick = 1; S.ui.toast('Garrick\'s shield knocks one flat'); return; }
    if (name === 'allyThane' && !F.toldThane) { F.toldThane = 1; S.ui.toast('Thane speaks a word in the old tongue, and the shards break for good'); return; }
    if (name === 'vesperBind' && !F.toldBindW) { F.toldBindW = 1; S.ui.toast('Vesper\'s shadows hold one fast'); return; }
    if (name === 'glassShatter' && !F.toldShatterW) { F.toldShatterW = 1; S.ui.tip('Light the shards with {paint} before they crawl back together.'); return; }
    if (name === 'houndHard' && !F.toldHound) { F.toldHound = 1; S.ui.tip('Out of the light its glass is too hard to cut. {paint} a ward and lure it through.', 6000); return; }
    if (name === 'houndWard' && !F.toldHoundW) { F.toldHoundW = 1; S.ui.toast('Through the ward! Its glass softens: cut it now'); return; }
    if (name === 'houndParry' && !F.toldHoundP) { F.toldHoundP = 1; S.ui.toast('Turned aside! It reels: cut it while it\'s in the light'); return; }
    if (name === 'waveDone') { await run(async () => {
        if (w === 1) { cpPut('wall', { wave: 2 }); await lines([['garrick', 'Ha! That\'s one. Here\'s more.', 'fierce'], ['iris', 'All four ladders this time. East and west!', 'worry']]); S.ui.goal('Hold the wall: the second wave'); Wl.startWave(2); }
        else { cpPut('wall', { hound: true }); await houndComes(); } }); return; }
    if (name === 'houndDown') { F.wallWon = 1; return; }
    if (name === 'down') { await run(async () => { await S.ui.fade(true); p.hp = S.T.hearts; p.state = 'free'; S.ui.wings(); p.pos.set(WXp() + 2, Wl.Y, -1.5); S.cam.snapBehind(); await S.ui.fade(false);
        await lines([['garrick', 'Up! On your feet! I\'ve got this side!', 'fierce']]); }); return; }
  }
  async function houndComes() {
    const Wl = S.wall, X = WXp(), Y = Wl.Y; S.ui.cine(true);
    S.cam.move(v3(X + 6, Y + 2.5, -4), v3(X + Wl.LADDERS[3], Y + 1, 3), v3(X + 8, Y + 2.2, -3), v3(X + Wl.LADDERS[3], Y + 2, 3), 4, 44);
    await lines([['vesper', 'Something bigger. On the east ladder.', 'worry'], ['narr', 'Up over the parapet comes a dog the size of a cart, made of black glass, with a light in its chest that is looking for something.'],
      ['thane', 'The Glasswright\'s Hound. He\'s sent it to find the brightest thing on the wall. Light it, Wren. It only softens in light.', 'worry']]);
    Wl.spawnHound(); await wait(1.4); S.ui.cine(false); S.cam.endCine(0.6); S.ui.goal('Lure the Hound through your wards, and cut it while it softens');
  }
  async function wallEnd() {
    const Wl = S.wall, p = A().player, Y = Wl.Y; await wait(1.2); Wl.active = false; cpClear();
    const cl = A().npcs.find(n => n.id === 'caelum'), ir = A().npcs.find(n => n.id === 'iris'); cl.pos.set(p.pos.x + 2, Y, p.pos.z - 1); ir.pos.set(p.pos.x - 2, Y, p.pos.z - 0.8);
    const mid = v3(p.pos.x, Y + 1.5, p.pos.z - 0.5); S.ui.cine(true); S.cam.move(v3(mid.x + 2, mid.y + 0.8, mid.z - 4.5), mid, v3(mid.x + 1.6, mid.y + 0.6, mid.z - 4), mid, 6, 42);
    await lines([['narr', 'The light in its chest goes out last. The north face is quiet; the ladders are melting down into the dark.'],
      ['caelum', 'Nothing got into the city.', 'smile'], ['garrick', 'Nothing got into the city! Somebody tell the plum man.', 'smile'],
      ['narr', 'Iris has gone very still. Her eyes are open and looking at nothing in particular, the way they do when she is looking at something a long way off.'],
      ['iris', 'Iron. Reaching south. To a village below the Horizon... a cottage with a broken shutter, and two girls...', 'worry'],
      ['wren', 'Nessa and Lissa.', 'worry']]);
    await partDone('THE NORTH WALL'); S.ui.cine(false); await S.ui.fade(true);
    toHub('jumpEvening', 'wall');
    await S.ui.page('THE NORTH WALL', null, 'The wall held. The Hound is glass on the stones. And the Iron King\'s iron is reaching south, toward a village Below, and two sisters. Next: the evening, in the Five\'s house.');
    location.reload();
  }

  // ---------------------------------------------------------------- Chapter 2 · the evening, and first light
  // After the wall. In the Five's common room Iris reads the threads properly, and what she sees is the sisters' village.
  // Nothing can be done tonight; so the evening is theirs: an hour with each of them, if she wants it. Then bed; and at
  // first light, gold on the horizon.
  St.jumpEvening = () => run(eveningBegin);
  const HXp = () => S.house.HX;
  const BONDS = {
    garrick: [['garrick', 'Arm-wrestle? No? Coward.', 'smile'], ['garrick', 'When I was a boy they said I was too slow to fight. Big and slow. So I got big and not slow.'], ['garrick', 'You\'ll be all right, Wren. You\'ve got the thing you can\'t teach. You get back up.', 'smile']],
    iris: [['iris', 'Sit, sit. You\'re allowed to sit, you know. We\'re not a court.', 'smile'], ['iris', 'Your sisters. Tell me one thing about each of them. Not the frightening thing. A nice thing.'],
      ['wren', 'Nessa sings when she thinks nobody\'s there. Lissa draws on everything. Walls. Me.', 'smile'], ['iris', 'Then we\'ll get them somewhere with a lot of walls.', 'smile']],
    thane: [['thane', 'If you\'ve come to be told everything will be fine, Garrick is by the fire.'], ['thane', 'Here. The Houses, their lights, who stole what from whom. Read it. Then come and argue with me about chapter nine; it\'s wrong.', 'smile'],
      ['narr', 'It is a very old book. Inside the cover, in the same small cross hand: for the painter.']],
    vesper: [['narr', 'He is at the window, and the shadows on the glass lean toward him like cats.'], ['vesper', 'You kept up. On the roofs. People don\'t.'],
      ['narr', 'His hands rest on the sill. They are scarred, old burns, the skin shiny and tight across the knuckles. He doesn\'t hide them from her.'], ['vesper', 'Goodnight, painter.', 'smile']],
    caelum: [['caelum', 'You held my wall.', 'smile'], ['wren', 'Our wall.'], ['caelum', '...Our wall.', 'shy'],
      ['narr', 'The sketchbook is open in front of him. The face on the page is hers again, and this time, she thinks, he has got it right.']],
  };
  async function eveningBegin() {
    const a = A(), p = a.player, Ho = S.house; S.save.reach('jumpEvening'); Ho.build(); const X = HXp();
    St.step = 'evening'; St.forceHour = null; F.armed = 0; F.dressed = 1; F.ranDark = 1; F.canPaint = 0; F.wolvesAwake = 0;
    p.climb = false; p.plat = null; p.air = false; p.vy = 0; p.pose = null; p.hp = S.T.hearts; setButtons(false); S.ui.wings();
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0;
    for (const w of a.wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); } if (a.star) a.star.g.visible = false;
    A().dressPlayer(DUSK()); A().wristRing(); S.ash.clearWards();
    const place = (id, look, x, z, yaw, pose) => { let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, 0, 0, 0); Object.assign(n, { hidden: false, fixed: true, pose: pose || null, walkTo: null, lvl: null, yFix: 0, talk: () => bond(id) }); n.pos.set(X + x, 0, z); n.yaw = yaw; return n; };
    place('garrick', 'garrick', -2.2, -4.2, 0.4); place('iris', 'iris', -3, 2.8, Math.PI); place('thane', 'thane', 5.6, 3.4, -2.4, 'cross'); place('vesper', 'vesper', 0.2, 5.1, 0); place('caelum', 'caelum', 3.5, 0.2, Math.PI);
    { const v = a.npcs.find(n => n.id === 'vesper'); if (v) v.away = true; }   // at the window, with his back to the room, and he keeps it so
    { const cp = cpFor('evening'); if (cp) { const b = S.save.get().bonds || {}; for (const k in b) F['bond_' + k] = 1; p.pos.set(X - 1, 0, -1); p.yaw = 0.4; S.cam.snapBehind(); S.gfx.setHour('library'); St.hourNow = 'library'; St.hourK = 1; St.seen.house = 1; await S.ui.fade(false); S.ui.area('THE FIVE\'S HOUSE', 'Back where you left off'); eveningFree(); return; } }
    await S.ui.page('CHAPTER 2 · THE EVENING', null, 'After the wall. The Five\'s common room: a fire, a long table, every lamp in the city in the windows. Nobody has taken their boots off.');
    p.pos.set(X - 1, 0, -1); p.yaw = 0.4; S.cam.snapBehind(); S.gfx.setHour('library'); St.hourNow = 'library'; St.hourK = 1; St.seen.house = 1;
    const ir = a.npcs.find(n => n.id === 'iris'); S.ui.cine(true); S.cam.move(v3(X + 1.5, 2.2, -3), v3(ir.pos.x, 1.3, ir.pos.z), v3(X + 1, 2.0, -2.4), v3(ir.pos.x, 1.6, ir.pos.z), 6, 44);
    await S.ui.fade(false);
    await lines([['iris', 'I want to look properly. At what I saw on the wall. Will you all be quiet for a minute? Garrick.', 'worry'], ['garrick', 'I didn\'t say anything!']]);
    Ho.vision(v3(ir.pos.x, 0, ir.pos.z), true); S.audio.sfx('word');
    await lines([['narr', 'The air in front of her fills with threads, gold, a hundred of them, all pulling the same way. And in the middle of them, a little picture, turning: a cottage with a broken shutter. And from the north, iron.'],
      ['iris', 'The Iron King knows about them. Not their names. That she has sisters, and where. He\'ll use them to make her come to him.', 'worry'],
      ['wren', 'Then I go and get them. Tonight.', 'fierce'], ['caelum', 'Not tonight. The Dawn has the roads; Rowan\'s army is between us and the Horizon. We\'ll find a way. I promise you we will find a way.', 'sad'],
      ['iris', 'There\'s time. Not much. Some. The threads aren\'t pulled tight yet.']]);
    Ho.vision(null, false); S.ui.cine(false); S.cam.endCine(0.6); S.ui.area('THE FIVE\'S HOUSE', 'The common room, the hearth, the last night');
    cpPut('evening', {}); eveningFree();
  }
  function eveningFree() {
    const Ho = S.house; St.things = St.things.filter(t => t.id !== 'bed'); St.things.push({ id: 'bed', x: Ho.DOOR.x, z: Ho.DOOR.z, r: 1.8, label: 'GO up to bed', fn: () => firstLight() });
    const got = ['garrick', 'iris', 'thane', 'vesper', 'caelum'].filter(k => F['bond_' + k]).length; S.ui.goal(got < 5 ? 'Spend the evening with the Five (' + got + ' of 5), then go up to bed' : 'Go up to bed');
  }
  async function bond(id) {
    const n = A().npcs.find(q => q.id === id), p = A().player; const first = !F['bond_' + id];
    const mid = v3((n.pos.x + p.pos.x) / 2, 1.4, (n.pos.z + p.pos.z) / 2); S.ui.cine(true); S.cam.move(v3(mid.x + 2.2, 1.8, mid.z - 2), mid, v3(mid.x + 1.8, 1.7, mid.z - 1.7), mid, 5, 40);
    await lines(first ? BONDS[id] : [[id, { garrick: 'Go on, the fire\'s warm.', iris: 'Go and talk to the others. Then sleep!', thane: 'Chapter nine. Go.', vesper: '...', caelum: 'Goodnight, Wren.' }[id], 'smile']]);
    S.ui.cine(false); S.cam.endCine(0.5);
    if (first) { F['bond_' + id] = 1; const b = S.save.get().bonds || {}; b[id] = 1; S.save.put('bonds', b); St.spark('bond:' + id); S.fx.burst(v3(n.pos.x, 2.1, n.pos.z), ['#ff8ab0', '#ffd0e0', '#ffffff'], 16, 1.5, 0.2, { life: 0.8 }); S.audio.sfx('chime');
      const got = ['garrick', 'iris', 'thane', 'vesper', 'caelum'].filter(k => F['bond_' + k]).length; S.ui.toast('♥ An evening with ' + S.ui.NAMES[id]); S.ui.goal(got < 5 ? 'Spend the evening with the Five (' + got + ' of 5), then go up to bed' : 'Go up to bed'); }
  }
  async function firstLight() {
    const p = A().player, Wl = S.wall; await S.ui.fade(true); cpClear();
    await S.ui.page('FIRST LIGHT', null, 'She sleeps, for once, without dreaming of the Umbra. And wakes to bells.');
    Wl.build(); St.step = 'evening'; const X = Wl.WX, Y = Wl.Y;
    for (const n of A().npcs) n.hidden = true; const cl = A().npcs.find(n => n.id === 'caelum'); Object.assign(cl, { hidden: false, yFix: Y, talk: null, pose: null }); cl.pos.set(X + 1.4, Y, 1.4); cl.yaw = 0;
    p.pos.set(X - 0.6, Y, 1.4); p.yaw = 0; S.cam.snapBehind(); S.gfx.setHour('morning'); St.forceHour = 'morning'; St.hourNow = 'morning'; St.hourK = 1; St.seen.wall = 1;
    // on the plain, under the gold: the Dawn's host, banners, and a single rider coming on with a white flag
    const host = new THREE.Group(); S.gfx.scene.add(host);
    for (let i = 0; i < 24; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.6), new THREE.MeshBasicMaterial({ color: i % 4 ? '#e8b850' : '#fff4d8', side: THREE.DoubleSide })); b.position.set(X - 46 + i * 4, 4 + (i % 3), 70 + (i % 2) * 4); host.add(b); }
    const rider = S.rig.build('guard'); rider.group.position.set(X, 0, 26); rider.group.rotation.y = Math.PI; S.gfx.scene.add(rider.group); host.userData.rider = rider;
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); flag.position.set(X + 0.4, 3.0, 26); host.add(flag);
    S.ui.cine(true); S.cam.move(v3(X - 3, Y + 2.2, -2.5), v3(X, 2, 26), v3(X - 2.4, Y + 2.0, -2), v3(X, 2.5, 26), 6, 40);
    await S.ui.fade(false);
    await lines([['narr', 'Gold on the horizon. Not the sun. Too even for the sun. The Dawn\'s host, drawn up on the plain, its banners catching the first light.'],
      ['narr', 'And a single rider coming on toward the north gate, alone, under a white flag.'],
      ['guard', 'Lord Rowan of the Dawn House sends greeting to the Dusk, and asks for the return of what is his. The Lady Aurelle. Unharmed, and today.', 'fierce'],
      ['caelum', 'He means you.', 'worry'], ['wren', 'He means Aurelle.', 'fierce'], ['caelum', 'Then what does Wren say?'],
      ['narr', 'She looks at the gold on the horizon for a long time.'], ['wren', 'Wren says: let me think.', 'fierce']]);
    S.ui.cine(false); await S.ui.fade(true); S.gfx.scene.remove(host); S.gfx.scene.remove(rider.group);
    await S.ui.page('END OF CHAPTER 2 · THE FIVE', null, 'She has learned to parry, to melt glass with her light, to shut a door in her own head, to keep up with a shadow. The wall held. Her sisters are in the Iron King\'s sight, and Rowan has come for her by her Dawn name. Next: Chapter 3, the Tide\'s Bay.');
    S.go('jumpTide'); location.reload();
  }
  // ---------------------------------------------------------------- Chapter 4 · the Night of Glass
  // They came home a day ahead of the glass, and it was not enough. It comes down on Starhaven out of the sky; the Five
  // are on the wall, in the Library and on the roofs, and Caelum and Thane hold the square. The Lamp Road is hers: three
  // houses burning, four people caught in the glass where they stood, in any order. Then whatever is at the North Gate.
  St.jumpSiege = () => run(siegeBegin);
  const SQUARE = [[-3.4, 41.2], [3.2, 40.6], [-2.4, 47.6], [3.8, 46.6]];
  function siegeGoal() { const L = S.siege.left(); if (L.fires + L.cocoons === 0) return; S.ui.goal('The Lamp Road: fires out ' + (3 - L.fires) + ' of 3 · people freed ' + (4 - L.cocoons) + ' of 4'); }
  function siegeSave(k, id) { const cp = cpFor('siege') || {}; cp[k] = (cp[k] || []).concat([id]); cpPut('siege', cp); }
  async function siegeBegin() {
    const a = A(), p = a.player, Sg = S.siege, X = S.star.SX; S.save.reach('jumpSiege'); S.star.build(); Sg.build();
    St.step = 'siege'; St.forceHour = 'siege'; F.armed = 1; F.dressed = 1; F.ranDark = 1; F.canPaint = 1; F.wolvesAwake = 0; F.siegeWon = 0; F.siegeEnded = 0; F.heraldCome = 0;
    p.climb = false; p.plat = null; p.air = false; p.vy = 0; p.pose = null; p.control = !St.busy; p.hp = S.T.hearts; p.ink = S.T.inkMax; setButtons(false); S.ui.wings();
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0;
    for (const w of a.wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); } if (a.star) a.star.g.visible = false;
    A().dressPlayer(DUSK()); A().wristRing(); S.ash.clearWards(); Sg.foes = []; Sg.herald = null; Sg.active = false;
    for (const l of S.star.lamps) S.star.light(l); if (S.star.ash) { S.star.ash.visible = true; S.star.ash.material.color.set('#ffb07a'); S.star.ash.material.opacity = 0.9; }   // embers on the air, not ash
    St.things = St.things.filter(t => !/^(door-|sg-)/.test(t.id || ''));
    const place = (id, look, lx, z, yaw) => { let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, 0, 0, 0); Object.assign(n, { hidden: false, fixed: true, pose: null, walkTo: null, patrol: null, talk: null, lvl: null, yFix: null, follow: false }); n.pos.set(X + lx, 0, z); n.yaw = yaw; n.home = yaw; return n; };
    const cl = place('caelum', 'caelum', -1.4, 45.6, Math.PI); cl.talk = siegeTalk; place('thane', 'thane', 1.6, 46.2, Math.PI).talk = siegeTalk;
    const cp = cpFor('siege') || {};
    for (const f of Sg.fires) { if ((cp.fires || []).includes(f.id)) { f.out = true; f.k = 0; } else St.things.push({ id: 'sg-' + f.id, x: f.spot.x, z: f.spot.z, r: 2.6, label: 'PAINT rain over the fire', fn: () => douseFire(f) }); }
    Sg.cocoons = []; Sg.COCOONS.forEach((c, i) => { if ((cp.folk || []).includes(c.id)) { const n = place(c.id, c.look, SQUARE[i][0], SQUARE[i][1], Math.PI); n.over = c.over; n.fixed = false; n.talk = siegeFolkTalk; n.talkR = 2.2; } else Sg.addCocoon(c); });
    drawMural(); S.gfx.setHour('siege'); St.hourNow = 'siege'; St.hourK = 1; St.seen.starhaven = 1;
    if (cp.herald) { p.pos.set(X, 0, -22); p.pos.y = S.world.height(p.pos.x, p.pos.z); p.yaw = Math.PI; S.cam.snapBehind(); S.ui.cine(false); S.cam.endCine(0.01); await S.ui.fade(false); S.ui.area('THE NORTH GATE', 'Back where you left off'); F.heraldCome = 1; Sg.active = true; await heraldComes(true); return; }
    if (!cp.fires && !cp.folk) await S.ui.page('CHAPTER 4 · THE NIGHT OF GLASS', null, 'They came home a day ahead of the glass, and it was not enough. It came down on Starhaven out of a clear sky, an hour after dark, the way hail comes. The Five are on the walls. The Lamp Road is hers.');
    p.pos.set(X, 0, 43.2); p.pos.y = S.world.height(p.pos.x, p.pos.z); p.yaw = Math.PI; S.cam.snapBehind();
    if (!cp.fires && !cp.folk) {
      S.ui.cine(true); S.cam.move(v3(X + 3.5, 13, 30), v3(X, 6, 0), v3(X + 2.5, 10.5, 44), v3(X, 4, 10), 7, 46); await S.ui.fade(false);
      await lines([['narr', 'Down the whole length of the Lamp Road the glass is still coming down: thin bright streaks out of the dark, and where they land, things that stand up.'],
        ['caelum', 'Garrick has the wall. Iris has the Library and everyone in it. Vesper is on the roofs, killing what he can.', 'fierce'],
        ['caelum', 'The road is yours, Wren. Three houses are burning. And there are people out there it caught where they stood.', 'worry'],
        ['thane', 'It grows over them like frost on a pane. Cut them out, or light it off them. They\'ll still be alive in there. For a while.', 'worry'],
        ['wren', 'And you two?', 'ask'], ['caelum', 'We hold the square. Whatever comes up the road comes past us last. Go.', 'fierce']]);
      S.ui.cine(false); S.cam.endCine(0.8);
    } else { S.ui.cine(false); S.cam.endCine(0.01); await S.ui.fade(false); }
    S.ui.area('THE LAMP ROAD', 'Night, and the glass coming down'); S.audio.sfx('chime'); Sg.active = true; siegeGoal();
    if (!cp.fires && !cp.folk) { await wait(1.4); S.ui.tip('In any order: the fires ({interact} by a burning house paints rain), and the people in the glass (cut it, or {paint} a ward over it).', 7000); }
  }
  async function siegeTalk(n) {
    const L = S.siege.left(), done = 7 - L.fires - L.cocoons;
    if (n.id === 'thane') await lines([['thane', done < 3 ? 'The glass that walks is afraid of light. You know that already. Use it.' : done < 6 ? 'The square\'s filling up with the people you\'ve sent us. Keep going.' : 'Nearly. Listen: the road\'s gone quiet at the north end. Too quiet.', 'worry']]);
    else await lines([['caelum', done < 3 ? 'Don\'t stand here talking to me. The road, Wren.' : done < 6 ? 'You\'re doing well. Don\'t tell Garrick I said it.' : 'One more. Then we find out what the quiet\'s for.', done < 3 ? 'fierce' : 'smile']]);
  }
  async function siegeFolkTalk(n) { const i = Math.max(0, S.siege.COCOONS.findIndex(c => c.id === n.id));
    await lines([[n.id, ['Thank you. Thank you. I could hear it singing, in there.', 'My daughter got here first. She told everyone a painter would come.', 'It came up out of the cobbles. Right out of the stones.', 'They\'re at the gate, painter. Something big is at the gate.'][i], 'smile']]); }
  async function douseFire(f) {
    const Sg = S.siege, p = A().player; if (f.out) return;
    if (Sg.foes.some(w => !w.dead && w.kind === 'glassling' && w.state !== 'shattered' && Math.hypot(w.pos.x - p.pos.x, w.pos.z - p.pos.z) < 9)) { S.ui.toast('Not with glass at her back. Deal with it first.'); return; }
    const i = Sg.fires.indexOf(f), t = St.things.find(q => q.id === 'sg-' + f.id); if (t) t.done = true;
    p.yaw = Math.atan2(f.top.x - p.pos.x, f.top.z - p.pos.z); S.ui.cine(true);
    S.cam.cine(v3(p.pos.x - f.sd * 1.2, p.pos.y + 1.6, p.pos.z + (p.pos.z > 0 ? 5 : -5)), v3(f.top.x, f.top.y - 2.5, f.top.z), 50);
    await wait(0.5); Sg.douse(f); siegeSave('fires', f.id); await wait(1.2);
    await lines([[i === 0 ? 'narr' : 'wren', ['She paints a cloud over the roof, grey and heavy, the way rain looks before it comes. It comes.', 'Rain. In a city that hasn\'t had any in nine years. They\'ll think it\'s a miracle.', 'There. Someone inside is coughing. Then laughing. Then coughing again. Good.'][i] || 'Out.']]);
    S.ui.cine(false); S.cam.endCine(0.6); siegeGoal(); St.spark('siege:' + f.id);
  }
  function freeFolk(w) {
    const n = w.npc, i = S.siege.COCOONS.indexOf(w.def), X = S.star.SX; if (!n) return; siegeSave('folk', w.def.id);
    n.pose = null; n.fixed = false; n.talk = siegeFolkTalk; n.talkR = 2.2; n.walkSpeed = 3.4; n.walkTo = { x: X + SQUARE[i][0], z: SQUARE[i][1] }; n.home = Math.PI;
    S.ui.toast(['"I couldn\'t move. I could hear it singing." She runs for the square.', '"My daughter! Is the square safe?" "Caelum\'s there. Run."', '"It came up out of the cobbles!" He runs for the square.', '"Painter, the gate! Something big is at the gate!" She runs.'][i] || 'Free.');
    siegeGoal(); St.spark('siege:' + w.def.id);
  }
  async function siegeEvent(name, w) {
    if (name === 'pack' && !F.toldPack) { F.toldPack = 1; S.ui.tip('Glass, up out of the cobbles. Cut them down, then {paint} a ward over the shards before they crawl back together.', 6000); return; }
    if (name === 'cocoonFree') { freeFolk(w); return; }
    if (name === 'heraldHard' && !F.toldHerald) { F.toldHerald = 1; S.ui.tip('Too hard to cut. {dodge} INTO its sweep to parry it, or {paint} a ward and draw it through.', 6500); return; }
    if (name === 'heraldParry') { if (!F.toldHeraldP) { F.toldHeraldP = 1; S.ui.toast('It reels! The light is in its glass: cut it now'); } return; }
    if (name === 'heraldWard') { if (!F.toldHeraldW) { F.toldHeraldW = 1; S.ui.toast('Through the light: its glass softens. Cut it!'); } return; }
    if (name === 'heraldSummon') { S.ui.toast(F.toldSummon ? 'It calls its glass to it again' : 'It calls its glass up out of the road'); F.toldSummon = 1; return; }
    if (name === 'heraldWake' && !F.toldRain) { F.toldRain = 1; await wait(3); S.ui.tip('When it raises its fist, glass falls where the rings are. Get out of them.', 5000); return; }
    if (name === 'heraldDown') { F.siegeWon = 1; return; }
  }
  async function siegeDown() {
    const p = A().player, Sg = S.siege, X = S.star.SX, hz = Sg.herald && !Sg.herald.dead; await S.ui.fade(true); Sg.clearRain(); p.hp = S.T.hearts; p.state = 'free'; p.ink = Math.max(p.ink || 0, 2); S.ui.wings();
    p.pos.set(X, 0, hz ? -18 : 38); p.pos.y = S.world.height(p.pos.x, p.pos.z); p.yaw = Math.PI; S.cam.snapBehind();
    if (hz) { const h = Sg.herald; h.pos.set(X, h.pos.y, -34); h.state = 'stalk'; h.st = h.t; S.fx.unwarn(h); }
    for (const q of Sg.foes) if (!q.dead && q.kind === 'glassling' && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 6) { q.pos.z += q.pos.z > p.pos.z ? 5 : -5; }
    await S.ui.fade(false); await lines([['thane', 'Up. The road still needs you.', 'worry']]);
  }
  async function heraldComes(again) {
    const Sg = S.siege, p = A().player, X = S.star.SX, gy = S.world.height(X, -41.5); cpPut('siege', Object.assign(cpFor('siege') || {}, { herald: true }));
    if (!again) { p.pos.set(X, 0, Math.min(p.pos.z, -18)); p.pos.y = S.world.height(p.pos.x, p.pos.z); p.yaw = Math.PI; }
    S.ui.goal(''); S.ui.cine(true); S.cam.move(v3(X + 4.5, gy + 2.6, -27), v3(X, gy + 2.4, -41.5), v3(X + 3, gy + 2.2, -31), v3(X, gy + 2.8, -41.5), 6, 44);
    if (!again) await lines([['narr', 'The road goes quiet. Even the glass stops falling. Then something knocks on the North Gate, once, politely.'], ['narr', 'The second time, the gate comes in.']]);
    Sg.breakGate(); const h = Sg.spawnHerald(); await wait(2.6);
    if (!again) await lines([['narr', 'A knight of black glass ducks under the arch and straightens, and keeps straightening. There is a blade where its right hand should be.'],
      ['narr', 'It speaks, and the voice is not its own: "Little thief. My master would like his half back."'], ['wren', 'Tell him to come and ask himself.', 'fierce']]);
    while (h.state === 'enter') await wait(0.1);
    S.ui.cine(false); S.cam.endCine(0.6); S.cam.lock = h; S.ui.goal('Break the Glass Herald: parry its sweep, or draw it through a ward');
  }
  async function siegeEnd() {
    const Sg = S.siege, p = A().player; await wait(1.4); Sg.active = false; Sg.clearRain(); cpClear(); St.spark('siege:herald');
    const cl = A().npcs.find(n => n.id === 'caelum'), th = A().npcs.find(n => n.id === 'thane');
    cl.pos.set(p.pos.x + 1.8, 0, p.pos.z + 1.6); th.pos.set(p.pos.x - 1.9, 0, p.pos.z + 2.2); cl.yaw = Math.atan2(p.pos.x - cl.pos.x, p.pos.z - cl.pos.z); th.yaw = Math.atan2(p.pos.x - th.pos.x, p.pos.z - th.pos.z); p.yaw = 0;
    const mid = v3(p.pos.x, p.pos.y + 1.5, p.pos.z + 0.9); S.ui.cine(true); S.cam.move(v3(mid.x + 3.2, mid.y + 0.7, mid.z - 3.6), mid, v3(mid.x + 2.6, mid.y + 0.5, mid.z - 3), mid, 6, 42);
    await lines([['narr', 'The Herald comes apart all at once, like a held breath let go. Down the whole length of the Lamp Road, the glass in the cobbles goes dull and dark.'],
      ['caelum', 'Wren. You\'re bleeding.', 'worry'], ['wren', 'Not much of it\'s mine.'],
      ['thane', 'It asked for the half. In those words. He knows exactly what we brought home from the Tide.', 'worry'],
      ['caelum', 'Then he\'ll come for it himself. And next time he won\'t knock.', 'fierce'], ['wren', 'Let him.', 'fierce']]);
    await partDone('THE NIGHT OF GLASS'); S.ui.cine(false); await S.ui.fade(true);
    await S.ui.page('THE NIGHT OF GLASS', null, 'Three fires out, four people out of the glass, and the Herald in pieces under the North Gate. Starhaven stands. But the Iron King knows what they brought home from the Tide, and he wants it back. And down the whole length of the road, not one lamp is lit.');
    S.go('jumpLamps'); location.reload();
  }
  // ---- Chapter 4, part 2: The Lamplighter. The Herald is glass on the stones, and every lamp on the Lamp Road went
  // out with it. What is left of its glass has grown up the posts and shut over the lamps. Nobody will come out into a
  // dark street, so she relights them herself, by hand, the way she painted lamps on the kitchen wall at home. In any
  // order. When the fourth is lit, something that is not a lamp starts to shine in the square.
  St.jumpLamps = () => run(lampsBegin);
  const lampsLit = () => S.star.lamps.filter(l => l.lit).length;
  function lampsGoal() { const n = lampsLit(); if (F.wallBroken) S.ui.goal(''); else if (F.kingMet) S.ui.goal('Break the glass'); else if (F.wallCome) S.ui.goal('The Lamp Square: the wall'); else S.ui.goal(F.toldHeart && S.lampl.heart && !S.lampl.heart.dead ? 'Shoot the glass heart over the door (' + n + ' of 4 lit)' : 'Relight the Lamp Road (' + n + ' of 4)'); }
  function lampsHour(now) { const n = lampsLit(), h = n >= 4 ? 'starhaven' : n >= 2 ? 'halflit' : 'blackout'; St.forceHour = h; if (now) { S.gfx.setHour(h); St.hourNow = h; St.hourK = 1; } }
  function lampThing(w) { const sd = -Math.sign(w.lamp.lx); St.things = St.things.filter(t => t.id !== 'lp-' + w.li); St.things.push({ id: 'lp-' + w.li, x: w.lamp.x + sd * 1.3, z: w.lamp.z, r: 2.8, label: 'PAINT the flame back', fn: () => paintLamp(w.li) }); }
  async function lampsBegin() {
    const a = A(), p = a.player, Sg = S.siege, Lp = S.lampl, X = S.star.SX; S.save.reach('jumpLamps'); S.star.build(); Sg.build();
    St.step = 'lamps'; F.armed = 1; F.dressed = 1; F.ranDark = 1; F.canPaint = 1; F.wolvesAwake = 0; F.wallCome = 0; F.kingMet = 0; F.wallBroken = 0; F.lampsEnded = 0; F.toldLampPack = 0; F.toldBare = 0; F.toldHeart = 0;
    p.climb = false; p.plat = null; p.air = false; p.vy = 0; p.pose = null; p.control = !St.busy; p.hp = S.T.hearts; p.ink = S.T.inkMax; setButtons(false); S.ui.wings();
    for (const n of a.npcs) { n.hidden = true; n.walkTo = null; } if (S.umbra.dark) { S.umbra.dark.on = false; S.umbra.dark.g.visible = false; } document.getElementById('darkedge').style.opacity = 0;
    for (const w of a.wolves) if (!w.gone) { w.gone = true; w.dead = true; S.gfx.scene.remove(w.g); } if (a.star) a.star.g.visible = false;
    A().dressPlayer(DUSK()); A().wristRing(); S.ash.clearWards(); Sg.foes = []; Sg.herald = null; Sg.active = false; Sg.cocoons = []; Sg.clearRain(); Sg.breakGate(true);
    for (const f of Sg.fires) { f.out = true; f.k = 0; } if (S.star.ash) S.star.ash.visible = false;
    const cp = cpFor('lamps') || {}, lit = cp.lit || [];
    S.star.lamps.forEach((l, i) => { if (lit.includes(i)) { S.star.unlight(l); S.star.light(l); } else S.star.unlight(l); });
    drawMural(); Lp.clearWall(); Lp.build(lit); for (const i of lit) Lp.wake(i, true);
    St.things = St.things.filter(t => !/^(door-|sg-|lp-)/.test(t.id || ''));
    const place = (id, look, lx, z, yaw) => { let n = a.npcs.find(q => q.id === id); if (!n) n = a.addNpc(id, look, 0, 0, 0); Object.assign(n, { hidden: false, fixed: true, pose: null, walkTo: null, patrol: null, talk: null, lvl: null, yFix: null, follow: false }); n.pos.set(X + lx, S.world.height(X + lx, z), z); n.yaw = yaw; n.home = yaw; return n; };
    place('mirelle', 'mirelle', -2.6, 41.4, 0.5).talk = lampsTalk; S.ui.NAMES.mirelle = 'Mirelle';
    if (cp.king == null) { place('caelum', 'caelum', 1.8, 44.4, Math.PI).talk = lampsTalk; place('thane', 'thane', 3.4, 45.6, Math.PI).talk = lampsTalk; }
    lampsHour(true); St.seen.starhaven = 1; S.audio.sfx('chime');
    p.pos.set(X, 0, 43.2); p.pos.y = S.world.height(p.pos.x, p.pos.z); p.yaw = Math.PI; S.cam.snapBehind();
    const fresh = !lit.length && !cp.wall;
    if (fresh) {
      await S.ui.page('CHAPTER 4 · THE LAMPLIGHTER', null, 'The Herald came apart under the North Gate, and every lamp on the Lamp Road went out with it. What was left of its glass crawled up the posts and shut over them like a fist. The city is whole. The street is dark. Nobody will come out into it.');
      S.ui.cine(true); S.cam.move(v3(X - 4, 9, 24), v3(X, 3, -6), v3(X - 2.6, 3.2, 46.6), v3(X - 0.6, 1.5, 42), 7, 44); await S.ui.fade(false);
      await lines([['narr', 'The glass has stopped falling. The road runs away north with not one light on it, and at every lamp post something dark has grown where the lamp should be.'],
        ['mirelle', 'Nine years I walked this road with a pole and nothing to light. Then you gave them back, all four. And I had them one season.', 'sad'],
        ['mirelle', 'My pole won\'t go through that. I tried. It grew over the pole.', 'worry'],
        ['thane', 'Half the road is in the Library cellars and will not come out into the dark. I can\'t fault them. What\'s left of the glass hunts in it.', 'worry'],
        ['wren', 'The winter the oil ran out, at home, I painted lamps on the kitchen wall. A yellow tear and a bit of white. So Lissa would stop looking at the corners.', 'sad'],
        ['caelum', 'Did it work?', 'ask'], ['wren', 'She was six. It worked until she was seven.', 'smile'],
        ['wren', 'These ones were real once. Paint only has to remind them.', 'fierce'],
        ['caelum', 'Garrick wants me on the wall. Something is still moving out there. Wren, if anything on that road looks at you,', 'worry'], ['wren', 'I\'ll paint over it. Go.', 'smile']]);
      S.ui.cine(false); S.cam.endCine(0.8);
    } else { S.ui.cine(false); S.cam.endCine(0.01); await S.ui.fade(false); }
    S.ui.area('THE LAMP ROAD', lit.length >= 4 ? 'Every lamp lit' : 'After the glass, and every lamp out'); Lp.active = true;
    if (cp.wall) { F.wallCome = 1; Lp.growWall(true); if (cp.king != null) { F.king = cp.king; F.kingMet = 1; Lp.showKing(true); Lp.openWall(); } }
    for (const w of Lp.shells) if (w.dead) lampThing(w);
    lampsGoal();
    if (fresh) { await wait(1.4); S.ui.tip('Four lamps, in any order. Cut the glass off each one, then {interact} beside it to paint its flame back.', 7000); }
  }
  async function lampsTalk(n) {
    const k = lampsLit();
    if (n.id === 'mirelle') await lines([['mirelle', F.wallCome ? 'Painter. The wall. Don\'t look at it too long.' : k === 0 ? 'The nearest one\'s just up the road, on the right. Start there. I always did.' : k < 3 ? 'That\'s ' + k + '. I can see doors opening from here. Keep on.' : 'One more. The one by the gate was always the hard one. It leans.', F.wallCome ? 'worry' : 'smile']]);
    else if (n.id === 'thane') await lines([['thane', k === 0 ? 'A lit lamp is a ward that doesn\'t fade. Shards lying in its light will stay shards.' : 'It\'s working. They can see it from the cellar door. Keep going.', 'worry']]);
    else await lines([['caelum', 'I\'m going. I am. Be careful with my road.', 'smile']]);
  }
  const LAMPLINES = [
    [['narr', 'She paints it the way she painted them on the kitchen wall: a yellow tear, a breath of white at its heart. That one never gave any light. This one remembers how.']],
    [['wren', 'Lissa used to hold her hands up to the painted ones. To be polite, she said. In case they were trying.', 'smile']],
    [['narr', 'Doors open behind her as she goes. Nobody cheers. They stand on their steps with their faces turned up, the way people look at rain after a dry year.'], ['wren', 'She asked me to paint the wall again, before I left. I said maybe in spring.', 'sad']]];
  async function paintLamp(i) {
    const Lp = S.lampl, p = A().player, lamp = S.star.lamps[i], X = S.star.SX; if (lamp.lit) return;
    if (Lp.glassNear(p.pos, 9)) { S.ui.toast('Not with glass at her back. Deal with it first.'); return; }
    const t = St.things.find(q => q.id === 'lp-' + i); if (t) t.done = true; St.things = St.things.filter(q => q.id !== 'lp-' + i);
    const sd = -Math.sign(lamp.lx), gy = lamp.g.position.y, head = v3(lamp.x, gy + 3.95, lamp.z);
    p.yaw = Math.atan2(lamp.x - p.pos.x, lamp.z - p.pos.z); S.ui.cine(true); S.siege.clearRain();
    p.pos.set(lamp.x + sd * 1.5, S.world.height(lamp.x + sd * 1.5, lamp.z + 0.5), lamp.z + 0.5); p.yaw = Math.atan2(lamp.x - p.pos.x, lamp.z - p.pos.z);
    S.cam.move(v3(lamp.x + sd * 3.6, gy + 1.3, lamp.z + 4.4), v3(lamp.x + sd * 0.6, gy + 2.3, lamp.z), v3(lamp.x + sd * 3.0, gy + 1.5, lamp.z + 3.6), v3(lamp.x + sd * 0.5, gy + 2.6, lamp.z), 3.2, 54);
    p.fig.anim.storyExpr = 'focus'; p.fig.anim.idleAct = 'frame';
    for (let k = 0; k < 16; k++) { const f = k / 15, from = v3(p.pos.x, p.pos.y + 1.5, p.pos.z), at = from.clone().lerp(head, f); at.x += Math.sin(f * 9) * 0.25 * (1 - f); at.y += Math.sin(f * Math.PI) * 0.5; S.fx.mote(at, k % 3 ? '#ffd890' : '#ffffff', 0.09, 0.7); if (k % 4 === 0) S.audio.sfx('word'); await wait(0.07); }
    p.ink = Math.max(0, (p.ink || 0) - 1); S.ui.wings(); S.star.light(lamp); Lp.wake(i); p.fig.anim.idleAct = null; p.fig.anim.storyExpr = null;
    const cp = cpFor('lamps') || {}; cpPut('lamps', Object.assign(cp, { lit: (cp.lit || []).concat([i]) })); St.spark('lamps:' + i); lampsHour(); await wait(1.3);
    const n = lampsLit();
    if (n < 4) { await lines(LAMPLINES[n - 1]); S.ui.cine(false); S.cam.endCine(0.6); lampsGoal(); if (n === 1) S.ui.toast('Lamplight keeps the shards down, like a ward that never fades'); return; }
    // the fourth: the whole road, and then the wall
    S.cam.move(v3(X + 2.4, 7.5, -30), v3(X, 3, 10), v3(X + 1.4, 9, -20), v3(X, 3, 30), 5, 46);
    await lines([['narr', 'Four lamps, and the whole road is gold from the gate to the square. Windows come up after them, one house and then the next. For the space of a breath it is only a street at night, with its lamps lit.']]);
    await S.ui.fade(true); S.cam.move(v3(X + 3, 3.4, 37), v3(X, 3.4, 50), v3(X + 1.2, 3.2, 41.5), v3(X, 3.3, 50), 7, 44); for (const id of ['caelum', 'thane']) { const q = A().npcs.find(m => m.id === id); if (q) q.hidden = true; }
    await S.ui.fade(false); Lp.growWall(false); S.audio.sfx('ashRise'); await wait(1.2);
    await lines([['narr', 'Then, at the far end, in the Lamp Square, something that is not a lamp begins to shine. Black glass, coming up over the wall where she painted the sky. It does not hurry.'],
      ['mind', 'Wren. Something just woke in the square. I\'m on the north wall, I can\'t get to you. Wait for me.', 'worry'], ['wren', 'No.', 'fierce']]);
    F.wallCome = 1; cpPut('lamps', Object.assign(cpFor('lamps') || {}, { wall: true })); S.ui.cine(false); S.cam.endCine(0.8); S.ui.area('THE LAMP ROAD', 'Every lamp lit'); lampsGoal();
  }
  async function kingScene() {
    const Lp = S.lampl, p = A().player, X = S.star.SX, Wz = S.star.WALL.z, gy = S.world.height(X, 46); F.kingMet = 1;
    p.pos.set(X, gy, 45.6); p.yaw = 0; S.ui.goal(''); S.ui.cine(true); S.cam.move(v3(X + 2.8, gy + 2.3, 40.2), v3(X, gy + 2.6, Wz), v3(X + 1.5, gy + 2.0, 42.2), v3(X, gy + 3.0, Wz), 9, 40);
    await lines([['narr', 'The glass over her painted sky is as black as tarn ice, and as still. Her own reflection stands in it, sword in hand.']]);
    Lp.showKing(true); S.audio.sfx('howl'); await wait(1.6);
    await lines([['narr', 'So does someone else: behind her reflection, a head taller, where in the square there is no one standing at all.'],
      ['king', 'So you are the painter. The Herald only told me about the sword.'], ['wren', 'You\'re him.', 'fierce'],
      ['king', 'I am what is left when a thing loses its name and goes on regardless. Your friends call that a king. It will do.'],
      ['king', 'You relit my road very prettily. I watched. A yellow tear, a little white. You paint them the way a child does. Someone small taught you that. Or you taught someone small.'],
      ['wren', 'Get out of my wall.', 'fierce'],
      ['king', 'Presently. I have one trade, and I make it once. There is a village Below, at the foot of the Stair. A frozen tarn. A girl who keeps her chin up, and a girl who sorts seeds.'],
      ['narr', 'The sword is very heavy, suddenly.'],
      ['king', 'My glass is three days from their door. Bring me the half you took out of the Tide, and it turns round and walks home. I am told you understand a bargain made for sisters.']]);
    const c = await S.ui.choose(['"Touch them and I will paint you out of the world."', '"And if I brought it? What do you want it for?"', 'Say nothing. Set your feet.']);
    F.king = ['defy', 'ask', 'silent'][c];
    if (c === 0) await lines([['wren', 'Touch them and I will paint you out of the world. Every pane of you. I\'ll start with the face.', 'fierce'], ['king', 'There. That is taller.']]);
    else if (c === 1) await lines([['wren', 'And if I brought it? What does a thing with no name want with the oldest text?', 'ask'], ['king', 'What anyone wants with it. To read my own page.'], ['narr', 'For a moment the voice is not polite at all. Then it is again.'], ['king', 'You would be surprised how few people ask.']]);
    else await lines([['narr', 'She says nothing. She has stood like this in front of a wolf: feet set, breath slow, the whole world narrowed to what it does next.'], ['king', 'No? The pawnbroker said you could haggle.']]);
    await lines([['king', 'Three days, painter. Do bring a coat. It is winter where they are.'], ['narr', 'The figure in the glass does not go. It waits, politely, to see what she will do.']]);
    cpPut('lamps', Object.assign(cpFor('lamps') || {}, { king: F.king })); Lp.openWall(); S.ui.cine(false); S.cam.endCine(0.7); lampsGoal(); S.ui.tip('It is only glass. {attack}', 5000);
  }
  let heartTipT = 0;   // the tip about the heart comes back if she is still cutting at a fed lamp 20 s on
  async function lampsEvent(name, w) {
    if (name === 'lampNear') { if (w.def.pack && !F.toldLampPack) { F.toldLampPack = 1; S.ui.tip('What\'s left of the glass sleeps round the lamps. Cut it down, then {paint} a ward over the shards, or fight it in a lit lamp\'s light.', 6500); } return; }
    if (name === 'shellDown') { lampThing(w); if (!F.toldBare) { F.toldBare = 1; S.ui.tip('The lamp is bare. {interact} beside it to paint the flame back.', 5500); } else S.ui.toast('The lamp is bare'); return; }
    if (name === 'shellHard') { if (!F.toldHeart || performance.now() - heartTipT > 20000) { heartTipT = performance.now(); F.toldHeart = 1; lampsGoal(); S.ui.tip('It closes as fast as she cuts. A thread of glass runs up to something bright over the door. {lock}, then {bow} to shoot it.', 7500); } return; }
    if (name === 'heartHigh') { S.ui.toast('Too high for a sword. An arrow would reach it.'); return; }
    if (name === 'heartDown') { lampsGoal(); S.ui.toast('The thread goes slack. Now the glass on the lamp will cut.'); St.spark('lamps:heart'); return; }
    if (name === 'lampRain' && !F.toldLampRain) { F.toldLampRain = 1; S.ui.toast('Under the broken gate the sky isn\'t finished. Watch for the rings.'); return; }
    if (name === 'wallHit') { const k = w.maxHp - w.hp; if (k >= 2 && !F.kingSaid1) { F.kingSaid1 = 1; S.ui.toast('"You do know it is only a window."'); } else if (k >= 5 && !F.kingSaid2) { F.kingSaid2 = 1; S.ui.toast('"Three days, painter."'); } return; }
    if (name === 'wallDown') { F.wallBroken = 1; lampsGoal(); return; }
  }
  async function lampsDown() {
    const p = A().player, X = S.star.SX, Lp = S.lampl; await S.ui.fade(true); S.siege.clearRain(); p.hp = S.T.hearts; p.state = 'free'; p.ink = Math.max(p.ink || 0, 2); S.ui.wings();
    const lit = S.star.lamps.filter(l => l.lit).sort((a, b) => Math.abs(a.z - p.pos.z) - Math.abs(b.z - p.pos.z))[0], z = F.wallCome ? 42 : lit ? lit.z + 1.5 : 42;
    for (const q of S.siege.foes) if (!q.dead && q.kind === 'glassling') { q.broken = true; if (q.state !== 'shattered' && q.state !== 'climb') S.roofs.hurt(q, 99, 0, 1, {}); }
    for (const s of Lp.shells) if (!s.dead) s.packed = false;
    p.pos.set(X, 0, z); p.pos.y = S.world.height(X, z); p.yaw = Math.PI; S.cam.snapBehind(); await S.ui.fade(false);
    S.ui.toast(lit && !F.wallCome ? 'She comes to under a lit lamp. The glass did not follow her into the light.' : 'Mirelle hauls her up. "Not yet, painter."');
  }
  async function lampsEnd() {
    const p = A().player, X = S.star.SX, Lp = S.lampl, gy = S.world.height(X, 45); await wait(1.5); Lp.active = false; cpClear(); St.spark('lamps:wall');
    const place = (id, lx, z) => { const n = A().npcs.find(q => q.id === id); if (!n) return null; Object.assign(n, { hidden: false, fixed: true, walkTo: null, talk: null }); n.pos.set(X + lx, S.world.height(X + lx, z), z); n.yaw = n.home = Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z); return n; };
    p.pos.set(X, gy, 45.4); p.yaw = Math.PI; await S.ui.fade(true); place('caelum', 1.9, 43.4); place('thane', -2.0, 43.0); place('mirelle', -3.4, 45.2);
    const mid = v3(X, gy + 1.5, 44.4); S.ui.cine(true); S.cam.move(v3(X + 4.2, gy + 2.2, 40.6), mid, v3(X + 3.4, gy + 1.9, 41.6), mid, 8, 42); await S.ui.fade(false);
    await lines([['narr', 'The glass comes off the wall in one long sheet and is gravel before it lands. Under it her painted sky is still there. He had not touched a star of it.'],
      ['caelum', 'Wren! I felt that from the wall. What was it? What did it say to you?', 'worry'],
      ['wren', 'He knows where they are. Nessa and Lissa. He described them to me, Caelum. He knew about the seeds.', 'sad'],
      ['thane', 'Then the trade is real. Three days is about right, for glass on foot, from the Stair down to a village Below.', 'worry'],
      ['wren', F.king === 'ask' ? 'He wants the text to read his own page. That\'s what he said. His own page.' : F.king === 'defy' ? 'I told him what I\'d do. I meant it. I don\'t know how to do it.' : 'I didn\'t give him a word. He already had everything he wanted from me.', F.king === 'defy' ? 'fierce' : 'sad'],
      ['caelum', 'The half stays here. Iris and Garrick can hold a city that has its lamps back. And we go Below. Tonight.', 'fierce'],
      ['wren', 'We?', 'ask'], ['caelum', 'You have paid my debt on this road twice, lamp by lamp, in front of everyone I answer to. Did you think I would let you walk home alone?', 'smile'],
      ['mirelle', F.muralName === 'Lamplighter' ? 'You named those stars the Lamplighter, once, to be kind to me. It was you all along. Go on. I\'ll keep them lit till you\'re back.' : 'Go on, painter. I\'ll keep them lit. Every one, every night, till you\'re back to see it.', 'smile'],
      ['wren', 'I told Lissa maybe in spring. I\'m going to be early.', 'fierce']]);
    await partDone('THE LAMPLIGHTER'); S.ui.cine(false); await S.ui.fade(true);
    await S.ui.page('THE LAMPLIGHTER', null, 'Four lamps relit by hand, and the Lamp Road gold from the gate to the square. The Iron King has looked at her out of her own wall and named his price: the half, for Hollowmere. Three days. Chapter 4 is done. Next: the Stair again, going down, and the glass ahead of them on the mountain.');
    S.save.put('auto', null); location.reload();
  }
  // what a chapter kept in a file of its own needs from here (below.js)
  St.kit = { lines, run, wait, v3, cpPut, cpFor, cpClear, partDone, setButtons, DUSK };
})(window.SH);
