// ================================================================ CHAPTER FOUR · STRUCK (about Day 50)
// The inquiry in narration, Ruth Tender reading her daughter off the Roll, the harness bell. Then the spoke lift:
// four minutes from the Floor to the Spine, gravity falling from 0.9 g to nothing, in chains, against Ruslan Ferrier's three.
const STS = { phase: 'vaults', ride: 0, beats: {} };
// struck: lifted to game/levels/struck.js (loaded on demand)
function stStrike() {
  STS.phase = 'struck'; G.input = false; objective('');
  say(...(STS.inq && !STS.inq.skip ? [] : ['The inquiry takes four days.', 'Advocate-General Okafor holds up a piece of Listening dish and says they pulled it out of the breach. My knock on Day 0 broke Lowmarket.',
    'Idris testifies that I sealed the Eight early. He doesn\'t look at me. He has every right.',
    'Derya Karaca is asked to testify against me. She says no, which costs her, and I don\'t understand why.',
    'Speaker Gauge calls for the Drop. Tobias Lindqvist says nothing at all. Sentence: the Drop, for life.']),
    'They let me watch them strike me from the Roll. That\'s a courtesy.',
    L('RUTH', 'Tender. Commander, the Cordon. Stood her watch at the blockade and the bearing.'),
    ...({ mine: ['It\'s the same graver. I know the dent in the handle.', 'Two plates up, there\'s an L that leans. She left that one alone.'], straight: ['It\'s the same graver. I know the dent in the handle.'], mother: ['It\'s the same graver. I know the dent in the handle. Two plates up, somebody\'s full stop.'] }[SAVE.cut] || []), // the last letter (berth.js)
    { fn: () => { STS.cutT = G.t; SFX.clang(); shake(.2); } },
    L('RUTH', 'Struck.'),
    'Being struck from the Roll is nothing, legally. Socially, it is death. My mother is very good at her job.',
    { fn: () => { stFade(() => { STS.phase = 'bell'; G.cut = false; player.x = 30.6; player.z = -3.9; player.yaw = Math.PI * -.15; camYaw = Math.PI * .85; Object.assign(STS.ruthS, { x: 30.2, z: -1, yaw: Math.PI }); G.input = true; objective('The cell'); hint(`${KEY.use} · take what she brought`, 6);
      say('That night she comes to my cell.', L('RUTH', 'They gave me your father\'s things after. I kept this back.'), L('TENDER', 'What happened to the rest?'), L('RUTH', '...It went where it would do you some good.'), 'She says it to the wall. I\'m too tired to ask the wall what she means.'); }); } });
}
function stBell() {
  STS.phase = 'given'; G.input = false; tone(1320, 1.4, 'sine', .08); tone(1980, 1, 'sine', .03);
  STS.bellT = G.t; const bellM = new THREE.Mesh(new THREE.CylinderGeometry(.03, .06, .09, 10), new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: .3, metalness: .9 })); bellM.position.set(-.17, .02, .14); player.h.parts.spine.add(bellM);
  say('His harness bell. Riggers wear them so the crew can hear where they are on the hull.',
    L('TENDER', 'You struck me.'), L('RUTH', 'I struck you so they\'d leave the rest of us alone. One day you\'ll understand it, and you\'ll hate that you do.'),
    L('RUTH', 'Wear it where they\'re sending you. Let somebody hear where you are.'), ...(SAVE.row ? ['She stands there for one whole breath before she goes. In, and out. Listening.'] : []),
    { fn: () => stFade(() => { STS.phase = 'car'; player.x = 0; player.z = -25.2; player.yaw = Math.PI; G.input = true; camYaw = 0; }) });
}
function stFade(fn) { const f = $('flash'); f.style.background = '#000'; f.style.transition = 'opacity .6s'; f.style.opacity = 1; after(() => { fn(); f.style.opacity = 0; after(() => { f.style.background = '#ff2a1a'; f.style.transition = ''; }, 700); }, 700); }
function stDescent() {
  stFade(() => { objective(''); STS.phase = 'lander'; G.gravity = 8.8; $('fuel').style.display = 'none'; for (const e of enemies) e.h.root.visible = false; player.x = -1.2; player.z = -28.6; player.y = 0; player.yaw = Math.PI / 2; camYaw = -Math.PI / 2; });
  say('They put us in a Lindqvist lander with the ore buckets. The news shows the launch. Somewhere a canteen goes back to lunch.',
    'The lander drops through the cloud, and for the first time in my life the sky doesn\'t have another side.',
    L('MIRIAM', 'Welcome to the promised land.'),
    { fn: () => after(() => endMission('Welcome to the promised land.', `Struck from the Roll · Sentence: the Drop, for life · ${{ names: 'Said at the inquiry: the names she had · ', seal: 'Said at the inquiry: I\'d seal it again · ', survey: 'Said at the inquiry: fatigue, underlined · ', nothing: 'Said at the inquiry: nothing · ' }[SAVE.inq] || ''}Down in the lift: ${G.count} · Carried: one harness bell`), 1200) });
}
// struck: lifted to game/levels/struck.js (loaded on demand)
// struck: lifted to game/levels/struck.js (loaded on demand)
// struck: lifted to game/levels/struck.js (loaded on demand)

