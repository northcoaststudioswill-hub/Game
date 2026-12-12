// The nights between the set pieces of the back half: he goes somewhere he is not meant to be, and reads it.
//
// Canon: every card, objective, caption and line here is quoted from the old game's missions of the same
// nights (MISSIONS.raid and MISSIONS.dais; the walk that opens THE CLOAK) and the cards and narration round
// them (the dream of night twenty-five; DREAM4). The order of each night is the mission's: on the island the
// valve, then the standard, then the run for the ford before the stack relights the lamps; on the dais the
// grading book, the viewing glass, then his own page in the roster. Nothing here is new in Kael's voice.
// The apprentice at the stack is Kestrel Dray (the old game's `wren`); she does not give her name there, and
// it is the first time she does not see his face.
//
// OURS (provisional): where things stand, how far a picket or a Warden sees and the routes they walk, the
// length of the run's clock (the old game's fifteen seconds were for its own ground), the compass words in an
// objective where our ground differs, the label "The apprentice", and that the Assayers' dais is the top of
// the keep (the old game drew it as its own marble floor in the valley).
// The old game's hint is kept as it read: a pebble to throw, a hold to work, and the lamps to watch. How far the pebble
// goes, who hears it and for how long, and what hides him from a lamp (anything solid between) are ours.
// Not here yet: the naming at the Lamp, the Last Night and the Pinning.
const n = (t) => [null, t], s = (who, t) => [who, t];

export const NIGHTS = {
  // The night before day twenty-six. House Teal's island. The first time Kestrel Dray does not see his face.
  island: {
    day: 25, isle: true, stealth: true, card: ['FOUR YEARS AFTER THE FURNACE', 'The Assay. Night twenty-five.'], after: ['MORNING', 'The Assay. Day twenty-six. They have come for it.'],
    where: 'Night twenty-five · House Teal\'s island', place: ['Night twenty-five', 'House Teal\'s island'],
    open: [n('House Teal held the island in the river, and the island held the only pump house in the valley. Their lamps ran off its vent stack. So did the Assayers\' boots. So did everything.'),
      n('An apprentice kept the stack at night. Grey coat, no House. She stood with one hand flat on the pipe, the way you stand when you are listening to it.'),
      n('I had not known anyone above the rock did that.')],
    toast: 'Their lamps run off the vent stack. Find the valve.',
    obj: (W) => W.run ? `RUN. Back across the ford before the lamps come up: ${Math.max(0, Math.ceil(W.clock))}` : !W.dark ? 'Shut the lamp valve at the pump house (north), unseen' : 'Take House Teal\'s standard (east), unseen',
    mark: (W) => W.run ? 'ford' : !W.dark ? 'valve' : 'std',
    // from the middle of the island: x east, z south. The ford comes in from the south bank
    spawn: [4.0, 12.9], face: [2.6, 5.0], respawn: [-1.3, 0.5], arena: [1, 3.5, 11.5, 11.5],
    clock: (tries) => 6 + Math.min(4, tries * 1.5), home: (x, z) => z > 8.4,
    spots: [
      { id: 'valve', at: [-1.9, -0.9], label: 'The lamp valve', verb: 'Work the wheel', hold: true, scene: 'valve', then: 'dark', done: (W) => W.dark, doneLines: [n('Shut, and holding at two.')],
        lines: [
          n('The vent stack comes up out of the rock here and they have run a gas line off it for their lamps. Somebody who knew what they were doing set this wheel.'),
          s('The apprentice', 'Do not turn round.'),
          n('A voice behind me. Young. Not a cadet\'s. It did not have a blade in it.'),
          s('The apprentice', 'One is not supposed to be here either. Junior on the Array board. They give the stack to whoever is newest, while the heirs are playing.'),
          s('The apprentice', 'You put your hand on the pipe first. Before the wheel. I have only ever seen one person do that.'),
          s('Kael', 'One was taught by a careful man.'),
          s('The apprentice', 'He was a technician from below. He fell in a furnace, they said. ...Forgive me. One does not say that. One does not say any of this.'),
          n('She said "forgive me." Nobody up here says it. I kept my face to the wall. It was a new face, and I did not yet trust it not to answer her.'),
          s('The apprentice', 'If you close that valve their lamps go out for an hour. I ought to call an Assayer. I find I should like to see whether it works.'),
          { title: 'THE VALVE', sub: 'I find I should like to see whether it works.', choice: [
            { id: 'gauge', name: 'Then watch the gauge. It will drop to two and hold.', line: null, text: '', then: [n('I close it. The needle falls to two, shivers, and holds.'), s('The apprentice', '...Two. It held. How did you know it would hold?'), s('Kael', 'Somebody has to care whether it does.'), n('I heard her write that down.')] },
            { id: 'nothing', name: 'One saw nothing. Neither did you.', line: null, text: '', then: [n('I close it. The needle falls to two and holds.'), s('The apprentice', 'Granted. One is very good at seeing nothing. It is most of the training.')] }] }],
        after: [n('Across the island House Teal\'s lamps go amber, and then out, one after another, like a tier at last bell.')] },
      { id: 'std', at: [6.3, 0.35], label: 'House Teal\'s standard', verb: 'Take it', hold: true, then: 'run', need: (W) => W.dark, done: (W) => W.run, doneLines: [],
        early: [n('Four lamps and a picket standing on it. Not while they can see.')],
        lines: [n('I take the pole in both hands. It is lighter than a valve wheel.'),
          n('Thirty cadets asleep around it who would have killed me for it at noon. In the dark they are only breathing. Everybody breathes the same in the dark.'),
          n('A low whistle from the pump house, twice. The gauge is climbing. A quarter of a minute, perhaps, before the stack relights them.')] },
      { id: 'tcairn', at: [1.2, -3.3], label: 'Four cairns', verb: 'Look', lines: [
        n('House Teal\'s dead, behind the pump house where the lamps do not reach. Four cairns to our two. They are second on the board.'),
        n('It is the same sum below. The tier that loses the most hands has the best figures.')] },
      { id: 'drop', at: [5.6, -1.6], label: 'A white crate', verb: 'Look', lines: [
        n('A white crate on a gilt cord, lowered from the air and not yet unhooked. PATRON\'S CREDIT, and a seal.'),
        n('Lamp oil. A second cook-pot. Salve. House Violet has had nothing lowered to it in twenty-five days. Nobody placed a sum on us.')] },
      { id: 'tboard', at: [4.7, 11.4], label: 'Their board', verb: 'Read', lines: [
        n('Their board faces the ford, so that we can read it. Teal second. Violet eleventh. It is repainted before either camp is awake.'),
        n('The Assayers want this crossing. A House that will not raid is not a result.')] },
      { id: 'ttA', at: [-4.2, 0.3], label: 'Their captain\'s tent', verb: 'Look', lines: [
        n('Their captain\'s tent. He has ranked his own cadets on a board, one to forty, and hung it where all of them can read it. The bottom three names are underlined.')] },
      { id: 'ttB', at: [3.2, -1.6], label: 'A tent', verb: 'Look', lines: [
        n('A cadet asleep with her boots on and a letter in her fist. "Darling. Your father and I have placed a sum on Teal. Do not embarrass it."')] },
      { id: 'ttC', at: [3.9, 1.3], label: 'A cook-fire', verb: 'Look', lines: [
        n('Their cook-fire is an Assayer\'s lamp with the shade off. They never lit a real one either. They are only richer about it.')] },
      { id: 'ford', at: [3.2, 8.6], hidden: true },
    ],
    // three pickets while the lamps are lit; two, and tired, once they are out
    guardsFrom: 'teal', guards: [
      { route: [[-3.0, 2.0, 1.5], [3.3, 2.0, 1.4], [3.3, 3.5, 1.5], [-3.0, 3.5, 1.4]] },
      { route: [[2.5, -0.5, 2.0], [2.5, -3.3, 1.6]] },
      { route: [[6.1, 1.0, 2.2], [6.5, 1.3, 1.7], [6.4, 0.8, 1.3]] },
    ],
    who: 'A cadet of House Teal', caught: ['HOLD. WHO IS THAT?', 'VIOLET! ON THE ISLAND!', 'THERE. BY THE WATER.'],
    caughtNarr: ['I go back into the reeds and the dark, and wait for them to decide it was a deer.', 'I am back in the reeds before the lamp finishes turning. They are tired. They are looking less carefully than they were.'],
    kestrel: { behind: 1.5, after: [s('The apprentice', 'Go on. One saw nothing. One is watching a gauge.')] },
    late: ['The lamps come up while I am still among the tents, with their standard in my hands and nowhere to put it.', 'No. I was slow at the turn. Again, from the pole.', 'Again. Straighter. Do not look at the tents.'],
    homeLines: [n('The ford. Cold to the knee. Behind me the first lamp comes up amber, and then a shout, and then all of them.'),
      n('Thirty cadets awake around an empty socket in the ground. In the morning the Sisters Vey will come across the river for it, and for me.')],
  },
  // The night before day thirty-one. What the Assayers are for, who is watching, and why Voss comes down in the morning.
  dais: {
    day: 30, keep: true, stealth: true, card: ['NIGHT THIRTY', 'The Assay. The night before day thirty-one.'], after: ['MORNING', 'The Assay. Day thirty-one. He has noticed the page.'],
    where: 'Night thirty · The Assayers\' dais', place: ['Night thirty', 'The Assayers\' dais'],
    open: [], toast: 'The Assayers sleep on the ground like anybody. Read what they write.',
    obj: (W) => !W.read.has('book') ? 'Read the grading book (north-west lectern), unseen' : !W.read.has('glass') ? 'Look in the viewing glass (north lectern)' : 'Find your own page in the roster',
    mark: (W) => !W.read.has('book') ? 'book' : !W.read.has('glass') ? 'glass' : 'roster',
    // in the keep's own measure: x east, z south, the dais to the north
    spawn: [-5.7, 2.9], face: [0, -3],
    spots: [
      { id: 'book', at: [-3.6, -2.75], label: 'The grading book', verb: 'Read', heart: true, lines: [
        n('The grading book. Every cut in the valley has a line, and a price beside it. They do not grade the Assay. They invoice it.'),
        n('House Teal: three standards credited before the first day. In the margin a patron\'s seal, and a sum.'),
        n('House Violet: nothing. Nobody paid for us. I find I am proud of that, which is a stupid thing to be proud of.'),
        n('It is the Count. A smaller book and a greener valley, and the same columns. This is where they teach their children to keep it.')] },
      { id: 'glass', at: [0, -2.75], label: 'The viewing glass', verb: 'Look', heart: true, lines: [
        n('A viewing glass, warm from use. The valley from above, half a day old, with the dull parts cut out. The Spire watches its heirs the way my tier watches a festival.'),
        n('There is a note pinned to the frame, in a hand I know. I have a tin at home with that hand on an invoice inside it.'),
        n('"My son is to reach the last day. No further than he can walk. C.A."'),
        n('So she is watching. She watched the furnace the same way: from a little above, with the dull parts cut out.')] },
      { id: 'roster', at: [3.6, -2.75], label: 'The roster', verb: 'Find your page', exit: true, hold: true, need: (W) => W.read.has('book') && W.read.has('glass'),
        early: [n('The roster. Four hundred and eighty names. I should know what I am looking for before I look for mine.')],
        lines: [
          n('SORREL, E. House Violet.'),
          n('"Origin unverified. Fights like a labourer. Lit a fire on the third day; no heir can. Recommend removal before the last day. H. Voss."'),
          n('Removal. They have a furnace word for everything.'),
          n('I tear the page out and fold it into my collar, next to the washer. He will notice by morning. Good. Let him come down off his dais and ask for it.')] },
      { id: 'boots', at: [0.3, 0.75], label: 'A rack of boots', verb: 'Look', lines: [
        n('Four pairs of boots on a rack, humming, set to charge off the same vent stack as the lamps. The Assayers do not walk to their work.'),
        n('Thirty days they have hung over us on these and written. I look at the straps for a while. They are only straps.')] },
      { id: 'wagers', at: [-1.9, -1.35], label: 'A strongbox', verb: 'Open', lines: [
        n('A strongbox, not locked. Nobody up here locks anything; who would there be to lock it against.'),
        n('A column for each Assayer: which House he is paid to find for, by whom, and how much. Voss has two names against his. One of them is Teal.'),
        n('They are not grading the Assay. They are delivering it.')] },
      { id: 'eye', at: [5.5, -0.2], label: 'The Assayers\' standard', verb: 'Look', lines: [
        n('The Assayers\' own standard. A gold sun with an open eye. It hangs over my tier\'s square as well. The same cloth. The same eye. I had half believed it would be a different one up here.')] },
      { id: 'cloak', at: [-4.6, 0.2], label: 'Crates, counted and sealed', verb: 'Look', lines: [
        n('Crates, counted and sealed. Salve. Lamp oil. One is marked FOR THE VICTOR: a winter cloak, white, lined with gold.'),
        n('Four hundred and eighty cadets came out of the first night. They packed one cloak.')] },
    ],
    blocks: [[0.3, 0.2, 0.75], [-1.9, -1.9, 0.55], [-4.6, -0.5, 0.75], [5.9, -0.2, 0.3], [-3.6, -3.3, 0.5], [0, -3.3, 0.5], [3.6, -3.3, 0.5], [2.4, 1.5, 0.55]],
    // two Wardens walk it: [x, z, a breath at the corner]
    guardsFrom: 'warden', guards: [
      { route: [[3.9, 1.9, 1.6], [3.9, -1.5, 1.8], [-3.0, -1.5, 1.6], [-3.0, 1.9, 1.8]] },
      { route: [[5.2, 2.9, 2.2], [5.2, -2.6, 2.4]] },
    ],
    who: 'A Warden', caught: ['A CADET. ON THE DAIS.', 'YOU. BACK TO YOUR HOUSE.', 'NOTED.'],
    caughtNarr: ['A halberd butt between the shoulders, and the grass. Wardens above the rock hit exactly the way they do below it.',
      'They walk me to the edge of the marble and let go. A cadet out of bounds is a line in a book to them, not a threat. They do not even take my name. I go round again.'],
  },
  // Day thirty-one, after dark. He walks into the camp in the cloak, to see what it is.
  cloak: {
    day: 31, camp: true, cloakOn: true, card: ['THE CLOAK', 'The Assay. Day thirty-one, after dark.'],
    where: 'Day thirty-one, after dark · The camp', place: ['Day thirty-one, after dark', 'The camp'],
    open: [n('I came down the ridge after dark in an Assayer\'s cloak, with his blood on the hem and his boots on my feet.'), n('Nobody on the dais came down to take it off me. So I walked into the camp to see what it was.')],
    obj: (W) => W.joined ? `${Math.min(70, Math.round(W.joined / W.folk.length * 70))} behind you. The cache is at the far end of the camp.` : 'Walk into the camp.',
    mark: (W) => W.joined ? 'cache' : null,
    spawn: [9.4, 7.4], face: [3.3, 8.75],
    folk: [
      { id: 'cadt1', name: 'A cadet of House Teal', body: 't0', at: [6.5, 8.3], face: [9.4, 7.4], lines: [s('A cadet of House Teal', 'You are on Teal\'s side of the fire, Violet.'),
        n('Then she saw the white, and the rest of it went out of her mouth unfinished. She had been told since she could walk what to do when that colour came toward her. Nobody had told her what to do about who was inside it.')] },
      { id: 'oswin', name: 'Oswin Hale', body: 'v1', at: [3.9, 10.3], face: [3.3, 8.75], lines: [s('Oswin', 'Is that... one is not permitted to touch them. It is the only rule they have.'), s('Kael', 'One added a line.'),
        n('He looked at the hem, and at the blood on it, and then he got up off his log. He had not stood up for anybody in thirty-one days. I do not think he knew he had done it.')] },
      { id: 'petra', name: 'Petra Lune', body: 'v0', at: [-0.6, 8.0], face: [3.3, 8.75], lines: [s('Petra', 'One had you down as lost. One had ruled the line and everything.'),
        n('She rubbed something off her slate with her thumb. Then she put the slate under her arm and fell in a pace behind me, without being asked.')] },
      // the rest of the camp, Violet and Teal: they stand where they are until the ribbon is broken
      { id: 'c0', body: 'v0', at: [1.6, 10.6], face: [3.3, 8.75] }, { id: 'c1', body: 'v1', at: [5.4, 10.0], face: [3.3, 8.75] }, { id: 'c2', body: 'v1', at: [-3.4, 9.6], face: [0, 8] },
      { id: 'c3', body: 't0b', at: [7.6, 9.6], face: [3.3, 8.75] },
    ],
    spots: [
      { id: 'lamps', at: [-2.6, 6.3], label: 'The Assayers\' lamps', verb: 'Look up', lines: [
        n('Six lamps on the dais. Not one of them has moved. They are waiting to be told what a cadet in an Assayer\'s cloak is. There is no line for it.'),
        n('Below, when there is no line for a thing, somebody burns. Up here, it seems, they wait.')] },
      { id: 'cache', at: [-8.7, 7.0], label: 'The cache', verb: 'Break the ribbon', exit: true,
        lines: [
          n('The cache. A white ribbon across the lid, and a seal that the collar in my hand opens. It has sat forty paces from seventy hungry people for a month, and not one of them has touched it. That is what the white is for.'),
          n('I broke it. Bread. Salve. Lamp oil. I gave it out by hand, Violet and Teal, in the order they were standing.')],
        turn: [n('When I turned round they were all behind me. I had not called anybody.'), n('They did not follow me because I won. They followed me because I came back.')] },
    ],
  },
};
// where the nights fall among the set pieces: before which of them
export const NIGHT_BEFORE = { standard: 'island', assayer: 'dais', valley: 'cloak' };
