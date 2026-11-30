// ================================================================ CHAPTER TWO · THE ROLL (Day 1, the Berth Hall)
// Quill read onto the Roll in the morning; at night the reception, with Harbor held still in the great window.
// Tender is the mascot. Marguerite wants a statement, Tobias proposes her for Steward, she asks about Lowmarket,
// and he handles her beautifully. No fists in this one: the weapons are answers.
const BHS = { step: 'marguerite', flags: {}, npcs: {} };
if (BH) {
  scene.background.set(0x020306); scene.fog.color.set(0x0a0c12); scene.fog.near = 30; scene.fog.far = 2000;
  hemi.color.set(0xd8d0c0); hemi.groundColor.set(0x3a2a1a); hemi.intensity = 1.6; keyLight.color.set(0xffe8c8); keyLight.intensity = 1;
  player.x = 0; player.z = -2; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -3 };
  // the round window: a ring frame over the rectangular opening, Harbor steady beyond it
  const ringM = mat(null, 0xb8a070, .35, .9);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.2, .35, 10, 64), ringM); rim.position.set(0, 5.1, -23.9); level.add(rim);
  for (let i = 0; i < 12; i++) { const sp = box(.12, 5.1, .12, ringM, 0, 0, 0, level); sp.position.set(Math.sin(i / 12 * Math.PI * 2) * 2.6, 5.1 + Math.cos(i / 12 * Math.PI * 2) * 2.6, -23.85); sp.rotation.z = -i / 12 * Math.PI * 2; }
  // the old bridge of the Patience: consoles turned into sideboards, banners of the Berthed families
  const gold = mat(null, 0xc9a24f, .3, .9), cloth = c => new THREE.MeshStandardMaterial({ color: c, roughness: .85, side: THREE.DoubleSide });
  for (const [sx, c] of [[-10.6, 0x6a1e2a], [10.6, 0x1e3a6a]]) for (let z = -4; z > -20; z -= 5) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4.2), cloth(c)); b.position.set(sx, 5.6, z); b.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2; level.add(b); box(.1, .1, 1.8, gold, sx * .99, 7.75, z, level); }
  for (const sx of [-8.2, 8.2]) { box(1.4, 1, 9, M.dark, sx, .5, -12, level, 1); box(1.3, .06, 8.6, gold, sx, 1.02, -12, level); blockers.push({ x0: sx - .7, x1: sx + .7, z0: -16.5, z1: -7.5 }); }
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(4, 22), new THREE.MeshStandardMaterial({ color: 0x5a1a22, roughness: 1 })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, .012, -12); level.add(carpet);
  for (const [x, z] of [[-4.5, -7], [4.5, -7], [-4.5, -16], [4.5, -16]]) { box(1.6, .8, 1.6, M.crate, x, .4, z, level, 1); box(1.7, .05, 1.7, cloth(0xe8e0d0), x, .82, z, level); blockers.push({ x0: x - .8, x1: x + .8, z0: z - .8, z1: z + .8, y1: .85 }); }
  for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffd8a0, 8, 12, 1.5); l.position.set(i % 2 ? 6 : -6, 7, -3 - i * 3.5); scene.add(l); }
  // the newsfeed screen, for later
  BHS.feedTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#0c1014'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d9b0'; g.font = 'bold 30px monospace'; g.fillText('MERIDIAN NEWS', 24, 50); }, false);
  BHS.feed = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshBasicMaterial({ map: BHS.feedTex })); BHS.feed.position.set(-10.8, 2.6, -12); BHS.feed.rotation.y = Math.PI / 2; level.add(BHS.feed);
  // the guests: the Berthed in their colours, and a few who work for a living
  const guest = (name, o, x, z, yaw) => { const h = humanoid({ ...o, name, cls: name === 'GAUGE' ? 'shift' : name === 'IDRIS' ? 'escort' : 'berthed' }); const g = { name, h, x, z, yaw, ph: rnd(0, 6), talk: 0 }; h.root.position.set(x, 0, z); blockers.push({ x0: x - .35, x1: x + .35, z0: z - .35, z1: z + .35 }); BHS.npcs[name] = g; return g; };
  guest('MARGUERITE', { suit: 0x6a5a8a, trim: 0x2a2236, visor: 0xd8d0ff, stripe: 0xc9a24f, scale: .93 }, -2.6, -6, Math.PI * .7);
  guest('TOBIAS', { suit: 0x2c2c34, trim: 0x141418, visor: 0xffe0a0, stripe: 0xc9a24f, scale: 1 }, 1.4, -21, Math.PI);
  guest('STEWARD', { suit: 0x1e3a6a, trim: 0x101c34, visor: 0xbfd8ff, stripe: 0xe8e4d8, scale: .96 }, -1.8, -20.6, Math.PI);
  guest('GAUGE', { suit: 0x5a4a38, trim: 0x2a2018, visor: 0xffd38a, scale: .95 }, 6.4, -4.2, -Math.PI / 2);
  guest('IDRIS', { suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0 }, -6.4, -3.4, Math.PI / 2);
  for (const [x, z, c] of [[-3, -12, 0x7a2a3a], [-2.2, -13.4, 0x2a5a4a], [3, -11.5, 0x8a6a2a], [2.4, -18.5, 0x3a3a6a], [-6.5, -18, 0x6a2a5a], [6.6, -14, 0x2a4a6a]])
    guest('GUEST' + x, { suit: c, trim: 0x18141a, visor: 0xffe6c8, stripe: 0xc9a24f, scale: rnd(.92, 1) }, x, z, rnd(0, 6));
  // who you can talk to, and what each conversation does
  USES.push({ id: 'b-marg', x: -2.6, z: -6, r: 1.8, can: () => BHS.step === 'marguerite', use: bhMarguerite });
  USES.push({ id: 'b-tobias', x: 1.4, z: -21, r: 2, can: () => BHS.step === 'tobias' || BHS.step === 'ask', use: () => BHS.step === 'tobias' ? bhSteward() : bhAsk() });
  USES.push({ id: 'b-gauge', x: 6.4, z: -4.2, r: 1.8, can: () => !BHS.flags.gauge, use: () => { BHS.flags.gauge = 1; BHS.npcs.GAUGE.talk = G.t + 5;
    say(L('GAUGE', 'Speaker Gauge. The air-plant districts.'), L('GAUGE', 'You\'ll have their vote one day, Commander, if you ever ask for it. Most people up here never do.')); } });
  USES.push({ id: 'b-idris', x: -6.4, z: -3.4, r: 1.8, can: () => !BHS.flags.idris, use: () => { BHS.flags.idris = 1; BHS.npcs.IDRIS.talk = G.t + 5;
    say(L('IDRIS', 'You look like a statue of yourself.'), L('TENDER', 'The statue\'s chin is wrong.'), L('IDRIS', 'Sami says he\'s writing you a joke for Midwatch. I\'ve begged him not to.')); } });
}
function bhMarguerite() {
  BHS.step = 'wait'; BHS.npcs.MARGUERITE.talk = G.t + 9; flushStale(0);
  say(L('MARGUERITE', 'Commander. There you are. You\'ll need a statement for the newsfeeds. Something about duty.'),
    L('MARGUERITE', 'Short words, dear. People will be reading it in lifts.'),
    { fn: () => choose('Marguerite Lindqvist wants a statement for the newsfeeds.', [
      { text: '"Duty is the hour you keep for someone who\'ll never know you kept it."', fn: () => { BHS.flags.gracious = 1; say(L('MARGUERITE', 'Lovely. Shorter.'), 'She means well. She means it the way you mean well toward a chair.'); bhNext('tobias'); } },
      { text: '"Tell them I boarded a hauler with two men and came back with one."', fn: () => { BHS.flags.clever = 1; say(L('MARGUERITE', '...We\'ll write something for you, dear.'), 'I could have been gracious. I was clever instead. It is the one thing I am reliably.'); bhNext('tobias'); } },
      { text: 'Say nothing. Let her write it.', fn: () => { say(L('MARGUERITE', 'Good. You\'re learning.'), 'I don\'t want to know what I\'m learning.'); bhNext('tobias'); } } ]) });
}
function bhNext(step) {
  after(() => { BHS.step = step;
    if (step === 'tobias') { objective('Tobias Lindqvist, at the window'); hint('Walk to the round window · Tobias is waiting', 5); }
    if (step === 'ask') { objective('Ask Tobias about Lowmarket'); hint(`${KEY.use} on Tobias`, 5); } }, 1500);
}
function bhSteward() {
  BHS.step = 'wait'; BHS.npcs.TOBIAS.talk = G.t + 14; flushStale(0);
  say('Harbor hangs in the window, blue and white and perfectly still. The rich get the still view. Everyone else gets it in flashes.',
    L('TOBIAS', 'Friends. Berth-holders. Steward. Our Commander boarded a stolen hauler yesterday and brought it home.'),
    L('TOBIAS', 'When the Steward\'s seat is next empty, I intend to propose her for it. If she will make the Asking.'),
    'Ninety hereditary seats turn to look at me, the way you look at a clever animal.',
    { fn: () => choose('Tobias Lindqvist has just proposed you for Steward, in front of the Council.', [
      { text: 'Thank him, graciously.', fn: () => { BHS.flags.thanked = 1; say(L('TENDER', 'Thank you, Berth Lindqvist. I\'ll try to deserve it.'), L('TOBIAS', 'You already do. That\'s why I asked.')); bhNext('ask'); } },
      { text: '"I\'m a soldier, not a Steward."', fn: () => { say(L('TENDER', 'I\'m a soldier, Berth Lindqvist. Not a Steward.'), L('TOBIAS', 'Every good Steward says that. The good ones mean it.')); bhNext('ask'); } },
      { text: '"Do I get a statue with the right chin?"', fn: () => { BHS.flags.clever = (BHS.flags.clever || 0) + 1; say(L('TENDER', 'Do I get a new statue? The last one got my chin wrong.'), 'The Hall laughs. Tobias laughs warmest of all. It doesn\'t feel like winning.'); bhNext('ask'); } } ]) });
}
function bhAsk() {
  BHS.step = 'wait'; BHS.npcs.TOBIAS.talk = G.t + 12; flushStale(0);
  say(L('TENDER', 'The hijacker said something. She said to ask what\'s happening under Lowmarket.'),
    L('TOBIAS', 'Section Eight. It\'s old, Commander. So am I. Structure surveys it every year, and I read every report myself.'),
    L('TOBIAS', 'If there were something to fix, I\'d have it fixed by morning.'),
    { fn: () => choose('He has an answer for everything. It\'s a very good answer.', [
      { text: 'Let it go.', fn: () => { BHS.flags.letgo = 1; say('I let it go. I will think about that choice for the rest of my life.'); bhRest(); } },
      { text: 'Press him: "Then why would she ask?"', fn: () => { BHS.flags.pressed = 1; say(L('TENDER', 'Then why would she risk a life sentence to make me ask?'),
          L('TOBIAS', 'Because the Outworks want votes, and a frightened district is a good way to get them. You know that better than anyone. You broke their blockade.'),
          L('MARGUERITE', 'Tobias, our soldier is talking politics. Someone fetch her a drink.'),
          'He handles me beautifully. I let it go anyway. I will think about that for the rest of my life.'); bhRest(); } } ]) });
}
function bhRest() {
  if (BHS.flags.pressed) standAdd('shift', 1); if (BHS.flags.thanked || BHS.flags.gracious) standAdd('council', 1);
  after(() => {
    BHS.feedTex.image.getContext('2d').fillStyle = '#e8d9b0'; const g = BHS.feedTex.image.getContext('2d'); g.font = '24px monospace';
    g.fillText('KARACA SENTENCED TO THE DROP', 24, 110); g.fillText('PATIENT OX HIJACKER, 25, LIFE', 24, 150); g.fillStyle = '#ff6a4a'; g.fillText('LISTENING DISH LOST', 24, 200); BHS.feedTex.needsUpdate = true;
    objective(''); SFX.radio();
    say('On the feed by the sideboard: Derya Karaca, sentenced to the Drop. Life. Nobody at the reception looks up.',
      'Then forty days of medals pass in a page.',
      'A ribbon from the Steward. A plaque from Structure. A child in the Floor Gardens who asks if I\'m the statue.',
      L('MARGUERITE', 'Commander. The Council would like you to light Lowmarket\'s first lantern, on Midwatch. It plays well.'),
      L('TENDER', 'Of course it does.'),
      { fn: () => after(() => endMission('Forty days later: Midwatch.', `Day 1 to Day 40 · Quill read onto the Roll · Proposed for Steward by Tobias Lindqvist · Asked about Lowmarket: ${BHS.flags.pressed ? 'pressed, then let it go' : 'let it go'} · Next: Interlude, Medals (Day 19), then Midwatch`), 1500) });
  }, 2200);
}
if (BH) MH.intro = () => {
  objective('Find Marguerite Lindqvist');
  say('Day one.', 'This morning my mother read Trooper Quill onto the Roll. Nineteen. First boarding. Stood his watch.',
    'I counted him. I count all of them.', 'Tonight I\'m the Council\'s favourite ornament.');
  hint('Walk to Marguerite (lilac, near the door) · talk with ' + KEY.use, 7);
};
if (BH) MH.update = dt => {
  for (const g of Object.values(BHS.npcs)) {
    g.ph += dt; if (g.talk > G.t) g.yaw += angDiff(g.yaw, Math.atan2(player.x - g.x, player.z - g.z)) * dt * 4;
    g.h.root.position.set(g.x, 0, g.z); g.h.root.rotation.y = g.yaw;
    g.h.pose(poseFor({ state: g.talk > G.t ? 'talk' : 'idle', t: G.t + g.x, phase: g.ph, speed: 0 }), 6, dt);
  }
  if (BHS.step === 'tobias' && player.z < -17 && !BHS.flags.atWindow) { BHS.flags.atWindow = 1; bhSteward(); }
};
if (BH) MH.world = dt => { harborBall.rotation.y += dt * .002; };

