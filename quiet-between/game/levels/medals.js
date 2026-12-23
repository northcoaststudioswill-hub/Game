// medals: a lifted level. Loaded only when the URL names it; reaches the game through ctx.

export function build(ctx) {
  const { COARSE, E, G, KEY, L, LOOKERS, M, MEDS, MER, MH, USES, blockers, box, chargeAI, countLine, damageEnemy, enemies, hint, humanoid, level, mat, medCase, medPhoto, objective, player, poseFor, rnd, say, spawnAlly, spawnEnemy, splash, walkersScatter, wr } = ctx;
  // from prototype/src/levels/49-interlude-medals-medals-day-19.js
  {
  Object.assign(MER.seen, { statue: 1, ball: 1, spoke: 1, res: 1, evening: 1 }); MER.day = .3;
  for (let i = USES.length - 1; i >= 0; i--) if (USES[i].id.startsWith('go-')) USES.splice(i, 1); // no trams today: the Council has her afternoon
  const npc = (o, x, z, yaw) => { const h = humanoid(o); h.root.position.set(x, 0, z); h.root.rotation.y = yaw; LOOKERS.push({ h, x, z, yaw }); blockers.push({ x0: x - .35, x1: x + .35, z0: z - .35, z1: z + .35 }); return h; };
  MEDS.npcs.MARGUERITE = npc({ name: 'MARGUERITE', cls: 'berthed', suit: 0x5a2a3a, trim: 0x2a1018, visor: 0xffe0b0, stripe: 0xe8d090 }, -18.5, -146, -Math.PI / 2);
  MEDS.npcs.FEEDS = npc({ cast: 'FEEDS', kind: 'civ', suit: 0x3a3a40, trim: 0x18181c, visor: 0x9fd2ff }, -14.5, -151, -Math.PI / 2);
  { const cam = box(.17, .3, .15, M.dark, 0, -.15, .0, level); MEDS.npcs.FEEDS.hand.add(cam); MEDS.npcs.FEEDS.busy = 'cam'; } // the feeds camera, held up
  MEDS.idris = spawnAlly('IDRIS', { anime: true, suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0, kind: 'cordon', weapon: 'bar', follow: [1.2, 1.7] }, 1.2, 4.6);
  // the courier, down by the reservoir rail, his case gone
  MEDS.courier = npc({ name: 'COURIER', kind: 'civ', suit: 0x6a6e72, trim: 0x2e3236, visor: 0xc8d8e0, stripe: 0x9aa4ac }, 9, -196, -Math.PI / 2); MEDS.courier.root.visible = false;
  MEDS.caseM = box(.55, .38, .16, mat(null, 0x8a8e92, .35, .8), 0, -5, 0, level); box(.56, .06, .17, M.hazard, 0, .08, 0, MEDS.caseM); // grey Structure case, a yellow seal band
  USES.push({ id: 'talk-marguerite', x: -18.5, z: -146, r: 2.4, label: () => `${KEY.use}: talk to Marguerite Lindqvist`, can: () => MEDS.step === 'photo', use: () => medPhoto() });
  USES.push({ id: 'take-case', x: 0, z: 0, r: 1.6, label: () => `${KEY.use}: pick up the case`, can: () => MEDS.step === 'case', use: () => medCase() });
  USES.push({ id: 'talk-courier', x: 9, z: -196, r: 2, label: () => `${KEY.use}: talk to the courier`, can: () => MEDS.step === 'chase2' && !MEDS.seen.courier, use: () => { MEDS.seen.courier = 1;
    say(L('COURIER', 'They had dock passes, Commander. Real ones. League colours under the coats.'), L('COURIER', 'It\'s only the annual survey. Section Eight. Numbers. Why would anyone want numbers?'),
      L('TENDER', 'Stay down. Idris, with me.'), 'Why would anyone want numbers. I don\'t ask. I run.'); } });
  // a League crew, down the spoke on borrowed passes: they want a thing read out on the feeds
  E({ id: 'promenade', trigger: () => MEDS.step === 'chase' && player.z < -186, cp: { x: 0, z: -184 },
    spawn() { spawnEnemy('outworker', -3, -206, Math.PI).wake = 0; spawnEnemy('leagueShield', 2, -208, Math.PI).wake = .4; spawnEnemy('outworker', 0, -212, Math.PI).wake = .9; spawnEnemy('leagueNet', 5, -216, Math.PI).wake = 1.4; },
    start() { objective('Stop the League crew on the promenade'); MEDS.courier.root.visible = true; walkersScatter();
      say(L('LEAGUER!', 'It\'s her. It\'s the statue.'), L('LEAGUER!', 'Hold her here! The bosun\'s got the case!'),
        'Rigger coats over League colours. Four of them, a hundred people with their shopping, and a reservoir on my right I would rather nobody went into.');
      hint(`Shove (${KEY.sh}) them toward the rail · a body in the water is out of the fight`, 6); },
    clear() { MEDS.step = 'chase2'; say(countLine(this.c0, G.count), L('IDRIS', 'Courier\'s down by the rail. Breathing.'), L('IDRIS~', 'Spoke Seven control says a lift car\'s being held at the foot. Somebody\'s waiting on it.'));
      objective('The bosun has the case · Spoke Seven'); } });
  E({ id: 'spoke', trigger: () => MEDS.step === 'chase2' && player.z < -384, cp: { x: 0, z: -380 },
    spawn() { MEDS.boss = spawnEnemy('foreman', 0, -418, Math.PI); MEDS.boss.wake = .2; MEDS.boss.h.face.name = 'BOSUN'; spawnEnemy('leagueShield', -4, -412, Math.PI).wake = .6; spawnEnemy('outworker', 4, -413, Math.PI).wake = .9; spawnEnemy('leagueNet', -2, -424, Math.PI).wake = 1.6; MEDS.runner = spawnEnemy('leagueRunner', 5, -426, Math.PI); MEDS.runner.wake = 1; },
    start() { objective('The League bosun · Spoke Seven');
      say(L('BOSUN!', 'Commander. You broke our blockade. You took the Ox. You put Derya on the Drop for asking a question.'),
        L('BOSUN!', 'So we\'ll ask it for her. On every feed on the Floor. What\'s in this case, and why does it come out of Structure sealed?'),
        L('TENDER', 'Put it down and nobody goes up that spoke on a stretcher.'), L('BOSUN!', 'You first, statue.'),
        'He\'s big, he\'s slow to start and murder once he\'s moving. Watch for him lining up.');
      hint('A red lane on the ground = he\'s charging · dodge sideways · if he hits a planter he\'s stunned', 7); },
    clear() { MEDS.step = 'case'; const b = MEDS.caseWith || MEDS.boss; MEDS.caseM.parent && MEDS.caseM.parent !== level && (MEDS.caseM.parent.remove(MEDS.caseM), level.add(MEDS.caseM)); MEDS.caseM.rotation.set(0, 0, 0); MEDS.caseM.scale.setScalar(1); MEDS.caseM.position.set(b.x + .6, .12, b.z + .4); MEDS.caseM.rotation.y = .5; const u = USES.find(x => x.id === 'take-case'); u.x = b.x + .6; u.z = b.z + .4;
      say(countLine(this.c0, G.count), 'The case is on the paving by the lift doors. Grey, Structure grey, a yellow seal band, the Lindqvist mark pressed into it.', L('IDRIS', 'That\'s the thing, then.'));
      objective('Pick up the case'); } });
  MH.intro = () => { objective('The Council\'s photograph · the Floor Gardens'); MEDS.step = 'walk';
    say('Day nineteen. Twenty-two days to Midwatch, and nobody watching the date but me.', L('IDRIS', 'Photograph at the Gardens. Berth Lindqvist\'s sister is running it, so try to look grateful.'),
      L('TENDER', 'I always look grateful.'), L('IDRIS', 'You look like you\'re working out how heavy something is.'), 'I am. It\'s the statue. It\'s about four tonnes.');
    hint('Follow the marker to the Floor Gardens', 6); };
  MH.update = dt => {
    const I = MEDS.idris; if (I && Math.hypot(I.x - player.x, I.z - player.z) > 26) { I.x = player.x - Math.sin(player.yaw) * 2.5; I.z = player.z - Math.cos(player.yaw) * 2.5; }
    if (MEDS.boss) chargeAI(MEDS.boss, dt);
    // hurt badly, the bosun throws the case to his runner, who makes for the lift
    const B = MEDS.boss, Rn = MEDS.runner;
    if (B && Rn && !MEDS.tossed && B.alive && Rn.alive && B.hp < B.T.hp * .55) { MEDS.tossed = true; Rn.hasCase = true; MEDS.caseWith = Rn; Rn.h.hand.add(MEDS.caseM); MEDS.caseM.position.set(0, -.05, .12); MEDS.caseM.rotation.set(0, 0, 0);
      say(L('BOSUN!', 'Kemal! The lift! Go!'), 'He throws the case to the quick one, and the quick one runs.'); objective('Stop the runner before the lift · the bosun'); }
    if (Rn && MEDS.tossed && !Rn.alive && Rn.hasCase) { Rn.hasCase = false; Rn.h.hand.remove(MEDS.caseM); level.add(MEDS.caseM); MEDS.caseM.position.set(Rn.x, -5, Rn.z); say('The runner goes down. The case skids along the paving and stops against a planter.'); }
    for (const e of enemies) if (e.alive && e.x > 14.3 && e.z < -165 && e.z > -340 && !e.wet) { e.wet = 1; damageEnemy(e, 999, 2, 0, 0); splash(e.x, e.z); say(e === MEDS.boss ? 'He goes in the reservoir. All of him.' : 'Into Number Six. Somebody drinks that, eventually. Not my problem today.'); }
    if (MEDS.step === 'walk' && player.z < -134 && player.x < -8) { MEDS.step = 'photo'; objective('Talk to Marguerite Lindqvist'); hint(`${KEY.use} on Marguerite`, 5);
      say(L('MARGUERITE', 'Commander! There you are. Stand by yourself, dear. The bronze one.')); }
    if (MEDS.talk > G.t) MEDS.npcs.MARGUERITE.pose(poseFor({ state: 'talk', t: G.t, phase: 0, speed: 0 }), 6, dt);
  };

  }
  // from prototype/src/levels/51-medals-the-crowd.js
  {
  MEDS.crowd = []; const cc = [[0x6b4a32, 0x2a2018], [0x3a4a5a, 0x1a2026], [0x5a5a3a, 0x24241a], [0x6a3a3a, 0x2a1a1a], [0x7a6a4a, 0x2a2420], [0x3a5a4a, 0x1a261e], [0x5a3a5a, 0x221a22]];
  const add = (x, z, kid) => { const c = cc[MEDS.crowd.length % cc.length], h = humanoid({ suit: c[0], trim: c[1], visor: 0x2a1c10, kind: 'civ', scale: kid ? .62 : wr(.88, 1.02) }); h.root.position.set(x, 0, z);
    MEDS.crowd.push({ h, x, z, hx: x, hz: z, tx: x, tz: z, yaw: rnd(0, 6), ph: rnd(0, 6), speed: 0, state: kid ? 'follow' : 'mill', kid, wait: rnd(0, 3), slot: MEDS.crowd.length }); };
  for (let i = 0; i < (COARSE ? 8 : 14); i++) add(wr(-8, 8), wr(-240, -60), false);
  add(-2, -2, true); add(2.4, -3, true);

  }
}
