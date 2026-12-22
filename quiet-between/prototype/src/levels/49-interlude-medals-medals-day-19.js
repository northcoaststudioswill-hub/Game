// ================================================================ INTERLUDE · MEDALS (#medals, Day 19)
// Twenty-two days to Midwatch. The Council's photograph at her statue; a League crew down Spoke Seven on dock
// passes snatches a sealed Structure survey case off a courier on the promenade; Tender takes it back through the
// street, and then has to decide who gets it. She never reads it. That's the point.
const MEDS = { step: 'walk', seen: {}, npcs: {} };
// medals: lifted to game/levels/medals.js (loaded on demand)
function splash(x, z) { puff(x, .2, z, 0xd8e8f0, 6, 1.2, .9, 1.4); spark(x, .3, z, 0xe8f4ff, 10, 3); if (!REC.sfx('fl-splash')) SFX.big(); }
function walkersScatter() { for (const w of WALKERS) if (!w.gone && Math.abs(w.z - player.z) < 60) { w.flee = () => true; w.hide = [Math.sign(w.x || 1) * 10.5, w.z + 28]; } } // shoppers clear the street
function medPhoto() {
  MEDS.step = 'wait'; MEDS.talk = G.t + 12; flushStale(0); player.yaw = -Math.PI / 2;
  say(L('MARGUERITE', 'Chin up. No, not that far. Not like the statue. We\'re trying to make it look like the statue was a mistake.'),
    L('MARGUERITE', 'The feeds want a line. Something for the districts. Short words, dear.'),
    { fn: () => choose('Marguerite Lindqvist wants a line for the feeds, under the photograph.', [
      { text: '"The bearing held because two hundred people held it. Print their names."', fn: () => { SAVE.medalsLine = 'names'; say(L('MARGUERITE', 'Two hundred names won\'t fit under a photograph, dear.'), L('TENDER', 'Then make the photograph smaller.'), 'She writes something else. She always writes something else.'); medFlash(); } },
      { text: '"Tell them the chin is wrong."', fn: () => { SAVE.medalsLine = 'chin'; say(L('MARGUERITE', 'Commander.'), L('TENDER', 'It\'s the one true thing on the plinth.'), 'The feeds man laughs. Marguerite doesn\'t. I could have been gracious. I was clever again.'); medFlash(); } },
      { text: 'Smile. Say nothing.', fn: () => { SAVE.medalsLine = 'smile'; say(L('MARGUERITE', 'Perfect. You\'re learning.'), 'I keep being told that. Nobody says what.'); medFlash(); } } ]) });
}
function medFlash() {
  after(() => { $('flash').style.opacity = .7; setTimeout(() => $('flash').style.opacity = 0, 120); if (!REC.sfx('fl-shutter')) SFX.ui();
    after(() => { SFX.radio(); MEDS.step = 'chase'; objective('Structure courier robbed · the promenade, by Number Six');
      say(L('IDRIS~', 'Commander. Cordon net. Structure courier jumped on the promenade by Number Six. Four, maybe five. They took a case.'),
        L('MARGUERITE', 'Commander, we haven\'t done the one with the children.'), L('TENDER', 'Do it with the statue. It\'s better at standing still.'));
      hint(`Sprint (${KEY.sprint}) back down the promenade · spinward of the reservoir`, 6); }, 1600); }, 1800);
}
function medCase() {
  MEDS.step = 'choose'; MEDS.caseM.visible = false; flushStale(0); if (!REC.sfx('fl-case')) SFX.ui(); objective('');
  const s = MEDS.caseM.position; const f = (o, dx) => { const h = humanoid(o); h.root.position.set(s.x + dx, 0, s.z + 2.4); h.root.rotation.y = Math.PI; LOOKERS.push({ h, x: s.x + dx, z: s.z + 2.4, yaw: Math.PI }); return h; };
  f({ suit: 0x6a6e72, trim: 0x2e3236, visor: 0xc8d8e0, stripe: 0x9aa4ac }, -1.2); f({ suit: 0x3a5a44, trim: 0x1a2a20, visor: 0xe8f0c0, stripe: 0xd8c070 }, 1.2);
  say('Heavier than it looks. Most things the Council seals are.',
    'Two people arrive at a run, and arrive at the same time, which is never a coincidence on Meridian.',
    L('STRUCTURE', 'Commander. That\'s Structure property, under Berth Lindqvist\'s concession. I\'ll take it from here.'),
    L('CLERK', 'Commander. Speaker Gauge\'s office. A survey of an air-plant district belongs to the Assembly as much as anyone. The Speaker would like to see it opened in the proper room.'),
    L('IDRIS', 'Your call, Commander. It\'s always your call. That\'s what they like about you.'),
    { fn: () => choose('Who gets the sealed Section Eight survey?', [
      { text: 'Hand it back to Structure. Sealed. Let the system work.', fn: () => { SAVE.medals = 'structure'; standAdd('council', 1); saveGame();
        say(L('STRUCTURE', 'Berth Lindqvist will be grateful, Commander. He reads every report himself.'), 'I know he does. He told me so, at the window, with Harbor behind him.', 'Gracious. For once. It is the worst thing I do all year.'); medEnd(); } },
      { text: 'Give it to Speaker Gauge\'s clerk. Let the Assembly open it.', fn: () => { SAVE.medals = 'assembly'; standAdd('shift', 1); saveGame();
        say(L('CLERK', 'Thank you, Commander. The Speaker won\'t forget it.'), L('STRUCTURE', 'Berth Lindqvist will hear of this.'), L('TENDER', 'I should hope so. It was his case.'),
          'Clever. It feels like the right kind of clever. Three days later the Assembly sends it back stamped routine, after Structure asked to brief the Speaker first.'); medEnd(); } },
      { text: 'Break the seal and read it yourself.', fn: () => { SAVE.medals = 'read'; standAdd('shift', 1); standAdd('council', -1); saveGame();
        say('I break the seal. Both of them flinch, which tells me more than the paper does.', 'Columns of figures. Frame numbers. Strain, in units I don\'t know. One word I do: fatigue, underlined twice by somebody whose hand shook.',
          L('TENDER', 'Idris. What\'s fatigue, in a keel?'), L('IDRIS', 'Ask an engineer. Ask Anand. You never ask Anand anything.'),
          'I don\'t ask Anand. I hand it to the clerk with the seal broken and my name on the breaking, and I go back for the photograph with the children.'); medEnd(); } } ]) });
}
function medEnd() {
  after(() => { objective(''); REC.sfx('fl-lift'); say('The lift car the bosun was holding goes back up the spoke empty.', 'Twenty-two days. I feel every one go by, the way you feel stairs in the dark.',
    { fn: () => after(() => endMission('Twenty-two days to Midwatch.', `Day 19 · The Floor Gardens · Line for the feeds: ${{ names: 'print their names', chin: 'the chin is wrong', smile: 'said nothing' }[SAVE.medalsLine] || 'none'} · Counted: ${G.count} · The Section Eight survey: ${{ structure: 'back to Structure, sealed', assembly: 'to Speaker Gauge\'s clerk', read: 'opened, and not understood' }[SAVE.medals]} · Next: Chapter Three · Midwatch`), 1400) }); }, 2600);
}
