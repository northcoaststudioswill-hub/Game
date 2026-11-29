'use strict';
// Starhaven (3D): the prologue. Hollowmere at dusk, the Winter Wood, the low star, the word on her palm, and the
// white Stair coming down to the well before dawn. The lines are the 2D game's where the moment is the same.
// The story owns the camera only for its big moments; everything else happens while you walk about.
(function (S) {
  const St = S.story = { busy: false, step: 'home', seen: {} };
  const U = () => S.ui, A = () => S.actors, F = S.flags;
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const wait = s => new Promise(r => setTimeout(r, s * 1000 / (S.test && S.test.fast ? 8 : 1)));
  async function lines(list) { for (const [who, text, ex] of list) await U().say(who, text, ex); }
  async function run(fn) { if (St.busy) return; St.busy = true; S.ui.syncTalk(); const p = A().player; p.control = false; p.vx = p.vz = 0; S.ui.prompt(null); try { await fn(); } finally { p.control = true; St.busy = false; S.ui.syncTalk(); for (const q of [p, ...A().npcs]) q.fig.anim.storyExpr = null; } }   // faces relax when the scene ends

  // ---- the cast, where they stand at dusk
  St.setup = function () {
    const a = A();
    a.addNpc('nessa', 'nessa', -10.9, 8.0, 1.5, { talk: talkNessa });     // either side of their door, facing out into the square
    a.addNpc('lissa', 'lissa', -11.3, 10.7, 1.8, { talk: talkLissa });
    a.addNpc('corvin', 'corvin', 9.2, -9.2, 0.6, { talk: talkCorvin });
    a.addNpc('folk2', 'folk2', 2.2, 2.4, -2.4, { talk: talkMara });
    a.addNpc('folk1', 'folk1', -9.5, -8, 1.2, { talk: talkTam });
    a.addNpc('folk4', 'folk4', 6, 5.5, -1.8, { talk: talkPip });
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
    ];
  };

  // ---- what is close enough to talk to or look at
  St.nearest = function () {
    if (St.busy) return null; const p = A().player; let best = null, bd = 99;
    for (const n of A().npcs) { if (n.hidden || !n.talk) continue; const d = Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z); if (d < n.talkR && d < bd) { bd = d; best = { label: 'TALK to ' + S.ui.NAMES[n.id], fn: () => n.talk(n) }; } }
    for (const t of St.things) { if (t.done || t.hidden) continue; const d = Math.hypot(t.x - p.pos.x, t.z - p.pos.z); if (d < t.r && d < bd) { bd = d; best = { label: t.label, fn: () => t.fn(t) }; } }
    return best;
  };
  St.interact = function () { const n = St.nearest(); if (n) run(n.fn); };

  // ---------------------------------------------------------------- dusk in Hollowmere
  St.begin = async function () {
    S.gfx.setHour('dusk'); const p = A().player;
    await run(async () => {
      S.ui.cine(true);
      S.cam.orbit(v3(-4, 2, 4), 26, 11, 0.06, 2.2, 44);
      await S.ui.fade(false);
      await lines([
        ['narr', 'Below, in Hollowmere: the last village before the Horizon, where the sky comes down to the ground. Deep winter.'],
        ['narr', 'Low stars drift down here in the coldest winters. A star\'s heart hardens into starstone, which sells for a season of bread. And the Accord forbids anyone to touch one.'],
      ]);
      const n = A().npcs.find(q => q.id === 'nessa');
      S.cam.move(v3(-5.2, 2.4, 13.6), v3(-10.2, 1.4, 9.2), v3(-6.6, 1.9, 12.4), v3(-10.4, 1.35, 9.3), 6, 40);
      await lines([
        ['nessa', 'You\'re going out again? There\'s nothing left out there, Wren.'],
        ['wren', 'There\'s always something. You just have to go farther than everyone else.'],
        ['lissa', 'Bring back anything green? I found seeds in Mother\'s old trunk. When the thaw comes, I want to be ready.', 'joy'],
        ['wren', 'I\'ll bring back dinner. Seeds are your department.', 'smile'],
        ['nessa', 'Be back before dark. People have seen low stars in the trees again. Don\'t go near them. You know what the Accord says.', 'worry'],
        ['wren', 'I know what Corvin pays.'],
      ]);
      S.cam.endCine(0.9); S.ui.cine(false);
    });
    S.ui.area('HOLLOWMERE', 'The last village Below'); St.seen.hollowmere = 1; St.ready = true;
    S.ui.goal('Check the three snares in the Winter Wood, east past the Accord stone');
    setTimeout(() => S.ui.toast(S.input.touch ? 'Left thumb to walk. Drag on the right to look round.' : 'WASD to walk, drag the mouse or the arrow keys to look round. E to talk.'), 3600);
  };

  async function talkNessa(n) {
    if (St.step === 'home') { await lines([['narr', 'Nessa is splitting the last of the firewood. She hasn\'t eaten today either. She thinks Wren hasn\'t noticed.'], ['nessa', 'I\'d go with you if I could shoot. If you see any deadfall out there, we\'re down to the chairs.']]);
      const c = await S.ui.choose(['"You\'d scare everything off with your opinions."', '"Eat something, Ness. I\'ll find more."', '"Then learn. I can\'t carry all three of us forever."']);
      if (c === 0) await lines([['nessa', 'Someone in this family has to have them.']]);
      else if (c === 1) { F.nessaEat = 1; await lines([['nessa', '...You first.'], ['narr', 'Neither of them moves. They\'ve been having this argument all winter.']]); }
      else { F.nessaHard = 1; await lines([['nessa', '...No. I don\'t suppose you can.'], ['narr', 'The axe comes down harder than it needs to.']]); }
      n.talk = async () => lines([['nessa', 'Go on, then. Before you lose the light.']]); }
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
    t.done = true; const k = St.names; St.names++; namesHud(); S.audio.sfx('word');
    const U2 = n.g.userData; U2.mat.color.set('#ffd27a'); U2.glow.material.color.set('#ffd890');
    S.fx.burst(new THREE.Vector3(n.x, S.world.height(n.x, n.z) + 0.9, n.z), ['#ffd27a', '#fff4c0', '#b8a8ff'], 16, 2, 0.28, { up: 1.2, life: 0.8, drag: 2 });
    const [name, said, ex] = LOST[k];
    await lines([k === 0 ? ['narr', 'A small stone, leaning, almost buried. Letters cut into it, worn nearly smooth. Wren can read them anyway.'] : ['narr', 'Another of the leaning stones. Another name, worn nearly smooth.'], ['narr', name + '.'], ['wren', said, ex]]);
    if (St.names === LOST.length) {
      await lines([['wren', 'Tove. Halden. Ilka. Oskar. Maren.'], ['narr', 'She says them all, once, out loud, to the trees. Something in her chest that was cold is not cold any more.'], ['narr', 'Wren feels stronger. (One more wing.)']]);
      S.T.hearts++; A().player.hp = S.T.hearts; S.ui.wings(); S.audio.sfx('chime'); F.allNames = 1;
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
    S.ui.toast(S.input.touch ? 'STRIKE to cut, ROLL to dodge a lunge, LOCK to hold one in your eye.' : 'J to cut, K or Space to roll out of a lunge, Tab to lock on.');
    for (const w of A().wolves.filter(q => !q.boss)) { w.home.set(A().player.pos.x + 6, 0, A().player.pos.z + 4); w.pos.set(A().player.pos.x + 10 + Math.random() * 3, 0, A().player.pos.z + (Math.random() - 0.5) * 10); }
    await U().say('wren', 'There you are. Every rib showing. You\'ve been eating my catches all winter.', 'fierce');
  }
  St.event = async function (name, w) {
    if (name === 'wolfDown' || name === 'wolfFled') {
      if (name === 'wolfFled') F.spared = (F.spared || 0) + 1;
      if (A().wolves.filter(q => !q.boss).every(q => q.dead || q.fled || q.gone) && !F.wolvesDone) {
        F.wolvesDone = 1; St.step = 'hum'; F.armed = 0;
        await run(async () => { await lines(F.spared ? [['wren', 'Go on. Go. There\'s nothing left out here for either of us.']] : [['wren', 'I\'m sorry. It was you or my sisters.']], ); await lines([['narr', 'In the quiet after, she hears it: one note, held, somewhere deeper in the trees. Not a bird. Nothing alive makes a note that long.']]); });
        S.ui.goal('Follow the humming, deeper into the wood');
      }
    }
    if (name === 'thinIce' && !F.bridge && !St.busy) {
      if (!F.sawIce) { F.sawIce = 1; await run(async () => { await lines([['narr', 'The ice groans under her boot and a crack runs out across the creek, quick as a thrown stone.'], ['wren', 'Thin as paper. And the log bridge is gone. Snapped clean through.'],
        ['wren', 'That dead pine on the bank, leaning out over the water. It\'s only held up by that old line, and the line\'s only held up by the ice on the knot.'], ['wren', 'One good arrow.']]); });
        St.prevGoal = document.getElementById('goal').textContent.slice(1); S.ui.goal('Cross the frozen creek'); S.ui.toast(S.input.touch ? 'Hold BOW to aim over her shoulder, release to loose. LOCK can hold the knot.' : 'Hold B to aim, release to loose. Tab locks onto the knot.'); }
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
    if (name === 'down') {
      await run(async () => { await S.ui.fade(true); const p = A().player; p.pos.set(46, S.world.height(46, S.world.roadZ(46)), S.world.roadZ(46)); p.hp = S.T.hearts; S.ui.wings(); for (const q of A().wolves) if (!q.dead) { if (q.boss) { resetBoss(q); continue; } q.state = 'circle'; q.pos.set(70, 0, 0); } S.cam.snapBehind(); await S.ui.fade(false); await lines([['narr', 'She gets up. The cold does not let anyone lie down for long.']]); });
    }
  };
  // she comes into the glade
  St.tick = function (dt) {
    const p = A().player; if (!p) return;
    const ar = S.world.areaAt(p.pos.x);
    if (!St.seen[ar.id] && !St.busy && St.step !== 'night') { St.seen[ar.id] = 1; S.ui.area(ar.name, ar.sub); }
    St.hourK = S.clamp((St.hourK || 0) + dt * 0.4, 0, 1);
    if (St.step !== 'night' && St.step !== 'dawn' && St.step !== 'end') { const want = ar.hour; if (want !== St.hourNow) { St.hourNow = want; St.hourK = 0; } if (St.hourK < 1) S.gfx.setHour(want, dt * 0.8); }
    if (!St.busy && p.pos.x > 70 && !F.wolvesAwake) wolves();
    if (!St.busy && St.step === 'hum' && Math.hypot(p.pos.x - 114, p.pos.z) < 24 && !F.sawStar) sawStar();
    if (!St.busy && St.step === 'stair' && Math.hypot(p.pos.x - 2.5, p.pos.z) < 2.2) toStair();
    const n = St.nearest(); S.ui.prompt(n ? n.label : null);
  };
  async function sawStar() {
    F.sawStar = 1; St.step = 'star';
    await run(async () => {
      S.ui.cine(true); const s = A().star.g.position;
      S.cam.move(v3(98, 3.5, 6), v3(114, 2.6, 0), v3(103, 3, 4), v3(114, 2.5, 0), 5, 38);
      await lines([['narr', 'It does not run. A low star, drifting over the snow as if it had been told to wait, humming one note.'], ['wren', 'Easy. Easy. One shot, Wren. Breathe out, then let go.']]);
      S.cam.endCine(0.8); S.ui.cine(false);
    });
    S.ui.goal('Shoot the low star with your father\'s bow');
    S.ui.toast(S.input.touch ? 'Hold BOW to draw, release to loose. LOCK first to aim true.' : 'Hold B to draw, release to loose. Tab locks on to it.');
  }
  St.starHit = async function () {
    const st = A().star; if (st.fallen) return; st.fallen = true; F.shot = 1; St.step = 'fallen'; S.cam.lock = null;
    S.audio.sfx('word');
    await run(async () => {
      S.ui.cine(true); const g = st.g.position;
      S.cam.move(v3(g.x - 6, 2.4, g.z + 4), v3(g.x, 1.4, g.z), v3(g.x - 3.5, 1.4, g.z + 2.4), v3(g.x, 0.6, g.z), 5, 38);
      await wait(1.4);
      await lines([['narr', 'The arrow flies true.'], ['narr', 'The star falls into the snow and goes still, like a held breath. For one moment the whole wood is warm, and very close to her ear, someone says a word she does not know.'], ['wren', '...What did I just do?']]);
      await S.ui.fade(true);
      night();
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
    await S.ui.fade(true); dawn();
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
  async function dawn() {
    St.step = 'dawn'; S.gfx.setHour('dawnless'); const a = A(), p = a.player;
    // everyone comes out into the square; nobody can say anybody's name
    const ring = [['nessa', -3.5, 4.5], ['lissa', -2, 5.5], ['corvin', 4.5, -3], ['folk2', -4.5, -2.5], ['folk1', -2, -4.5], ['folk4', 3.5, 3.5], ['folk3', 5.5, 1]];
    for (const [id, x, z] of ring) { const n = a.npcs.find(q => q.id === id); n.pos.set(x, 0, z); n.home = Math.atan2(-x, -z); n.yaw = n.home; n.fixed = false; }
    p.pos.set(-5, 0, 1.5); p.yaw = Math.PI / 2; S.cam.snapBehind();
    for (const h of S.world.homes) if (h.userData.win) { h.userData.win.material = S.gfx.glow('#2a2236'); if (h.userData.glow) h.userData.glow.visible = false; }
    S.ui.cine(true); S.cam.cine(v3(-8, 3.2, -7), v3(2, 1.4, 1), 46);
    await S.ui.fade(false);
    await lines([['narr', 'An hour before dawn, Hollowmere wakes up, and nobody can remember anybody\'s name. Mothers stand over cradles. Old men stand in their doorways. The whole village comes out into the square in the cold.'],
      ['narr', 'Every name is gone but one. Whenever anyone tries to speak, the only name that comes out is hers.']]);
    // the Stair comes down out of the east, step by step over the rooftops, and touches the well
    const stair = S.props.stair(44, 0.72, 1.0); stair.position.set(2.2, 0, 0); stair.rotation.y = -Math.PI / 2; S.gfx.scene.add(stair); St.stair = stair;
    S.world.horizon.userData.mat.uniforms.open.value = 1;
    S.cam.move(v3(-9, 2.2, -9), v3(20, 12, 2), v3(-7, 1.8, -6), v3(10, 6, 0), 9, 50);
    S.audio.sfx('stair');
    const steps = stair.userData.steps;
    for (let i = steps.length - 1; i >= 0; i--) { steps[i].visible = true; await wait(0.09); }
    await lines([['narr', 'In the east the Horizon opens, though it is not morning. A stair of white stone comes down out of the sky, step by step over the rooftops, and touches the well in the middle of the square.']]);
    // Rowan comes down it, slowly, so that everyone can see him
    const rw = a.addNpc('rowan', 'rowan', 2.2 + 43, 0, -Math.PI / 2, { fixed: true }); rw.col.off = true;
    S.cam.move(v3(-6, 2.4, -6), v3(20, 12, 0), v3(-5, 1.8, -4), v3(6, 3, 0), 7, 44);
    const t0 = performance.now();
    await new Promise(res => { const tick = () => { const k = Math.min(1, (performance.now() - t0) / (S.test && S.test.fast ? 600 : 6000)); const i = (1 - k) * 43; rw.pos.set(2.2 + i * 1.0, i * 0.72 + 0.32, 0); rw.moving = 1.4; rw.fig.anim.speed = 1.4; if (k < 1) requestAnimationFrame(tick); else res(); }; tick(); });
    rw.pos.set(3.4, 0, 0); rw.fixed = true; rw.yaw = -Math.PI / 2; rw.home = rw.yaw;
    S.cam.cine(v3(-1.5, 1.9, 5.5), v3(3, 1.9, 0), 40);
    await lines([['narr', 'Tall and golden, crowned with morning, and the snow melts on every step he takes.'],
      ['rowan', 'A star of the Dawn House was struck down in your wood before it was ever named. Until that is paid for, no one Below this Horizon has a name.'],
      ['corvin', 'Wren Hale. It\'s her, my lord, I can say it, it\'s the only one I can say! She sold me its heart. I didn\'t know what it was, I swear it on my scales.'],
      ['narr', 'Every face in the square turns to Wren, and to the word written on her hand.']]);
    S.cam.cine(v3(-8, 1.8, 3.4), v3(-5, 1.5, 1.5), 40);
    const c = await S.ui.choose(['Step forward: "I did."', '"It was a low star. We were starving."', 'Reach for your knife']);
    S.cam.cine(v3(-1.5, 1.9, 5.5), v3(3, 1.9, 0), 40);
    if (c === 0) { F.rowanHonest = 1; await lines([['rowan', 'Honest, at least. That will make this easier.']]); }
    else if (c === 1) await lines([['rowan', 'It was the heir of the Dawn House. In a hundred years it would have been a morning star. Now its heart is on a pawnbroker\'s scales.']]);
    else { F.rowanKnife = 1; await lines([['rowan', 'Put it down, huntress. Mortal steel won\'t touch me, and I didn\'t come down here to hurt anyone.']]); }
    await lines([['rowan', 'The Accord of the Horizon is old and simple. A name struck from the sky is paid for with a name. Yours.'], ['nessa', 'Then take mine.']]);
    if (F.nessaHard) await lines([['narr', 'Yesterday Wren told her she couldn\'t be carried forever. This is Nessa\'s answer.']]);
    await lines([['wren', 'No. No.'],
      ['rowan', 'There is another way. Give up your own name, come up the Stair, and serve the Dawn House under the name that star never got to use. Your sisters keep theirs. This village has its names back by morning.'],
      ['narr', 'Nobody in the square says a word. Nobody in the square can.'],
      ['lissa', 'Wren...'], ['wren', 'Look after each other.'],
      ['narr', 'She tries to say their names, and nothing comes. She takes Lissa\'s face in her hands instead.'],
      ['wren', 'Plant your seeds.'], ['narr', 'And then Nessa\'s cold hands.'], ['wren', 'Eat something.'], ['nessa', 'Come back.'], ['wren', 'I will.']]);
    S.cam.endCine(1.0); S.ui.cine(false); St.step = 'stair';
    S.ui.goal('Nobody makes her. Walk to the foot of the Stair');
  }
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
      p.auto = { x: 9, z: 0 }; p.autoSpeed = 0.4;
      await wait(2.5);
      await S.ui.fade(true);
      await S.ui.page('PROLOGUE', null, 'Above the Horizon, it is always morning. Wren\'s story goes on at the Dawnhold. This is the first slice of Starhaven told through its places: thank you for walking it.');
      location.reload();
    });
  }
})(window.SH);
