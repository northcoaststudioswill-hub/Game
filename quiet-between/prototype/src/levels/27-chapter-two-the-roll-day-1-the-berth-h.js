// ================================================================ CHAPTER TWO · THE ROLL (Day 1, the Berth Hall)
// Quill read onto the Roll in the morning; at night the reception, with Harbor held still in the great window.
// Tender is the mascot. Marguerite wants a statement, Tobias proposes her for Steward, she asks about Lowmarket,
// and he handles her beautifully. No fists in this one: the weapons are answers.
const BHS = { step: 'roll', flags: {}, npcs: {} };
// berth: lifted to game/levels/berth.js (loaded on demand)
function bhMarguerite() {
  BHS.step = 'wait'; BHS.npcs.MARGUERITE.talk = G.t + 9; BHS.quiet = 0; flushStale(0);
  say(L('MARGUERITE', 'Commander. There you are. You\'ll need a statement for the newsfeeds. Something about duty.'),
    L('MARGUERITE', 'Short words, dear. People will be reading it in lifts.'),
    { fn: () => choose('Marguerite Lindqvist wants a statement for the newsfeeds.', [
      { text: '"Duty is the hour you keep for someone who\'ll never know you kept it."', fn: () => { BHS.flags.gracious = 1; say(L('MARGUERITE', 'Lovely. Shorter.'), 'She means well. She means it the way you mean well toward a chair.'); bhNext('tobias'); } },
      { text: '"Tell them I boarded a hauler with two men and came back with one."', fn: () => { BHS.flags.clever = 1; say(L('MARGUERITE', '...We\'ll write something for you, dear.'), 'I could have been gracious. I was clever instead. It is the one thing I am reliably.'); bhNext('tobias'); } },
      { text: 'Say nothing. Let her write it.', fn: () => { say(L('MARGUERITE', 'Good. You\'re learning.'), 'I don\'t want to know what I\'m learning.'); bhNext('tobias'); } } ]) });
}
// the Roll: her mother reads Quill onto it; then the long walk to a party
function bhRoll() {
  G.input = false; G.cut = true; flushStale(0); const R = BHS.roll; R[0].talk = G.t + 14;
  say(L('RUTH', 'Quill. Trooper of the Cordon. Nineteen years. His first boarding.'), L('RUTH', 'He stood his watch.'),
    { fn: () => { BHS.newPlate.material.color.set(0xb8ae94); } }, 'My mother has a voice for the Roll. She has never once used it on me.',
    { fn: () => BHS.cut(bhRead) }); // the last letter is hers to cut (game/levels/berth.js)
}
function bhRead() { const R = BHS.roll;
  G.input = false; R[0].x = 60.9; R[0].z = -12.6; R[0].yaw = Math.PI; player.x = 60; player.z = -11.4;
  say({ fn: () => { BHS.newPlate.material.color.set(0xf0e4c0); SFX.bell && SFX.bell(); BHS.read = true; } }, { fn: () => after(() => REC.sfx('bh-hand'), 900) },
    'Quill\'s mother puts her hand flat on the new plate. Then his father. Then Ledger. Then me. The steel\'s still warm from the engraver.',
    ...(SAVE.quillNotebook ? ['I give his mother the notebook. She opens it to the first page and laughs, once, like it hurt.', L('QUILL\'S MOTHER', 'Check your line. That\'s you, isn\'t it. He wrote down everything you said.'), L('TENDER', 'He was doing it properly.')] : []),
    { fn: () => { R[0].talk = G.t + 8; } },
    L('RUTH', 'You knew his name before they read it, Commander?'), L('TENDER', 'I know all of them.'), L('RUTH', 'Your father knew every rigger on his shift by name. ...Go to your party. They\'ll want you smiling.'),
    'Commander, she calls me, in public. In private she doesn\'t call me anything.',
    { fn: () => { $('fade').classList.add('on'); REC.sfx('bh-doors'); after(() => { player.x = 0; player.z = -2; player.yaw = Math.PI; G.cut = false; $('fade').classList.remove('on'); BHS.step = 'marguerite'; G.input = true;
      say('Evening. The Berth Hall. Harbor in the window, gold on the sideboards, and me, the Council\'s favourite ornament.'); objective('Find Marguerite Lindqvist'); hint('Walk to Marguerite (lilac, near the door) · talk with ' + KEY.use, 7); }, 1300); } });
}
function bhNext(step) {
  after(() => { BHS.step = step;
    if (step === 'tobias') { objective('Tobias Lindqvist, at the window'); hint('Walk to the round window · Tobias is waiting', 5); }
    if (step === 'ask') { objective('Ask Tobias about Lowmarket'); hint(`${KEY.use} on Tobias`, 5); } }, 1500);
}
// at the round window: the two of them against Harbor, him, her, and the room that's watching
const BH_AT = [.1, -19.9], bhFace = () => Math.atan2(BHS.npcs.TOBIAS.x - BH_AT[0], BHS.npcs.TOBIAS.z - BH_AT[1]);
const bhShot = k => ({ fn: () => { const t = innerWidth < innerHeight, V = { both: [[-1.5, 1.72, -17.2], [.95, 1.6, -21.4], 44, 60], tob: [[.72, 1.6, -19.15], [1.34, 1.53, -21], 34, 46], her: [[.92, 1.56, -21.75], [.06, 1.5, -19.9], 36, 48], hall: [[.75, 2.55, -22.2], [-.1, 1.25, -14], 58, 74] }[k];
  player.x = BH_AT[0]; player.z = BH_AT[1]; player.yaw = bhFace(); player.vx = player.vz = 0; SIDE.frame(V[0], V[1], V[t ? 3 : 2], { cut: true }); } }), bhBack = { fn: () => { SIDE.stop(); player.yaw = bhFace(); } };
function bhSteward() {
  BHS.step = 'wait'; BHS.npcs.TOBIAS.talk = G.t + 14; BHS.quiet = 1; /* the room stops talking to listen to him */ flushStale(0);
  say(bhShot('both'), 'Harbor hangs in the window, blue and white and perfectly still. The rich get the still view. Everyone else gets it in flashes.',
    bhShot('tob'), L('TOBIAS', 'Friends. Berth-holders. Steward. Our Commander boarded a stolen hauler yesterday and brought it home.'),
    L('TOBIAS', 'When the Steward\'s seat is next empty, I intend to propose her for it. If she will make the Asking.'),
    bhShot('hall'), 'Ninety hereditary seats turn to look at me, the way you look at a clever animal.',
    { fn: () => bhShot('her').fn() || choose('Tobias Lindqvist has just proposed you for Steward, in front of the Council.', [
      { text: 'Thank him, graciously.', fn: () => { BHS.flags.thanked = 1; say(L('TENDER', 'Thank you, Berth Lindqvist. I\'ll try to deserve it.'), bhShot('tob'), L('TOBIAS', 'You already do. That\'s why I asked.'), bhBack); bhNext('ask'); } },
      { text: '"I\'m a soldier, not a Steward."', fn: () => { say(L('TENDER', 'I\'m a soldier, Berth Lindqvist. Not a Steward.'), bhShot('tob'), L('TOBIAS', 'Every good Steward says that. The good ones mean it.'), bhBack); bhNext('ask'); } },
      { text: '"Do I get a statue with the right chin?"', fn: () => { BHS.flags.clever = (BHS.flags.clever || 0) + 1; say(L('TENDER', 'Do I get a new statue? The last one got my chin wrong.'), { fn: () => { BHS.quiet = 0; REC.sfx('bh-laugh'); } }, bhShot('hall'), 'The Hall laughs. Tobias laughs warmest of all. It doesn\'t feel like winning.', bhBack); bhNext('ask'); } } ]) });
}
function bhAsk() {
  BHS.step = 'wait'; BHS.npcs.TOBIAS.talk = G.t + 12; BHS.quiet = 0; flushStale(0);
  say(bhShot('her'), L('TENDER', 'The hijacker said something. She said to ask what\'s happening under Lowmarket.'),
    bhShot('tob'), L('TOBIAS', 'Section Eight. It\'s old, Commander. So am I. Structure surveys it every year, and I read every report myself.'),
    L('TOBIAS', 'If there were something to fix, I\'d have it fixed by morning.'),
    { fn: () => choose('He has an answer for everything. It\'s a very good answer.', [
      { text: 'Let it go.', fn: () => { BHS.flags.letgo = 1; say(bhShot('both'), 'I let it go. I will think about that choice for the rest of my life.', bhBack); bhRest(); } },
      { text: 'Press him: "Then why would she ask?"', fn: () => { BHS.flags.pressed = 1; say(bhShot('her'), L('TENDER', 'Then why would she risk a life sentence to make me ask?'),
          bhShot('tob'), L('TOBIAS', 'Because the Outworks want votes, and a frightened district is a good way to get them. You know that better than anyone. You broke their blockade.'),
          L('MARGUERITE', 'Tobias, our soldier is talking politics. Someone fetch her a drink.'),
          bhShot('both'), 'He handles me beautifully. I let it go anyway. I will think about that for the rest of my life.', bhBack); bhRest(); } } ]) });
}
function bhRest() {
  if (BHS.flags.pressed) standAdd('shift', 1); if (BHS.flags.thanked || BHS.flags.gracious) standAdd('council', 1);
  const feed = () => { if (captionsBusy()) { after(feed, 300); return; } /* the last thing he said gets its room; waiting behind it, the forty days used to go stale and vanish */
    const g = BHS.feedTex.image.getContext('2d'), W = g.canvas.width, H = g.canvas.height; g.fillStyle = '#0b1420'; g.fillRect(0, 62, W, H - 62); g.fillStyle = '#f6ead0'; g.font = '700 34px "Barlow Condensed", sans-serif';
    g.fillText('KARACA SENTENCED TO THE DROP', 22, 112); g.fillText('PATIENT OX HIJACKER, 25, LIFE', 22, 154); g.fillStyle = '#ff6a4a'; g.fillText('LISTENING DISH LOST', 22, 206); BHS.feedTex.needsUpdate = true;
    objective(''); if (!REC.sfx('bh-feed')) SFX.radio();
    say('On the feed by the sideboard: Derya Karaca, sentenced to the Drop. Life. Nobody at the reception looks up.',
      'Then forty days of medals pass in a page.',
      'A ribbon from the Steward. A plaque from Structure. A child in the Floor Gardens who asks if I\'m the statue.',
      L('MARGUERITE', 'Commander. The Council would like you to light Lowmarket\'s first lantern, on Midwatch. It plays well.'),
      L('TENDER', 'Of course it does.'),
      { fn: () => after(() => endMission('Forty days later: Midwatch.', `Day 1 to Day 40 · Quill read onto the Roll · Proposed for Steward by Tobias Lindqvist · Asked about Lowmarket: ${BHS.flags.pressed ? 'pressed, then let it go' : 'let it go'} · Next: Interlude, Medals (Day 19), then Midwatch`), 1500) });
  }; after(feed, 2200);
}
// berth: lifted to game/levels/berth.js (loaded on demand)
// berth: lifted to game/levels/berth.js (loaded on demand)
// berth: lifted to game/levels/berth.js (loaded on demand)

