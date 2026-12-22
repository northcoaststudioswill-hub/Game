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
// Night twenty-eight (the Lamp) is the old game's MISSIONS.lamp and its Circle (walkCircle): seven things to ask and look
// at, then the fire, the Circle standing, and one name. Every line, objective, toast and choice is quoted. Ours: where
// each thing stands in our camp (the ridge path is the east end of it), and the label "A cadet".
// Night forty-nine (the Last Night) is the old game's MISSIONS.eve: nobody to fight, four who are awake to speak to (any
// three will do), then the fire and what is at the bottom of his pack. Every line, objective, toast and choice is quoted,
// as written (the cadet oiling a blade is "he" and then "she" in the old game too). Ours: where each of them is in our
// camp, and that Lucan Aurel stands at our end of the ford under his white cloth where the old game had him on the far bank.
// Not here yet: the Pinning.
import { bedSolids } from '../world/isle.js';
const n = (t) => [null, t], s = (who, t) => [who, t];

const ISLE_ARENA = [0.5, 4.6, 15.5, 14.2];   // the island, the ford and the bank he comes from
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
    // (laid out in world/isle.js; tools/isle-check.mjs walks all of it)
    spawn: [4.2, 17.2], face: [2.8, 8.0], respawn: [-3.3, 0.3], arena: ISLE_ARENA, sleepers: true, blocks: bedSolids(),
    clock: (tries) => 7 + Math.min(4, tries * 1.5), home: (x, z) => z > 10.8,
    spots: [
      { id: 'valve', at: [-4.4, -1.58], label: 'The lamp valve', verb: 'Work the wheel', hold: true, scene: 'valve', then: 'dark', done: (W) => W.dark, doneLines: [n('Shut, and holding at two.')],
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
      { id: 'std', at: [8.75, -0.6], label: 'House Teal\'s standard', verb: 'Take it', hold: true, scene: 'pole', then: 'run', need: (W) => W.dark, done: (W) => W.run, doneLines: [],
        early: [n('Four lamps and a picket standing on it. Not while they can see.')],
        lines: [n('I take the pole in both hands. It is lighter than a valve wheel.'),
          n('Thirty cadets asleep around it who would have killed me for it at noon. In the dark they are only breathing. Everybody breathes the same in the dark.'),
          n('A low whistle from the pump house, twice. The gauge is climbing. A quarter of a minute, perhaps, before the stack relights them.')] },
      { id: 'tcairn', at: [-2.4, -4.75], label: 'Four cairns', verb: 'Look', lines: [
        n('House Teal\'s dead, behind the pump house where the lamps do not reach. Four cairns to our two. They are second on the board.'),
        n('It is the same sum below. The tier that loses the most hands has the best figures.')] },
      { id: 'drop', at: [8.3, -2.75], label: 'A white crate', verb: 'Look', lines: [
        n('A white crate on a gilt cord, lowered from the air and not yet unhooked. PATRON\'S CREDIT, and a seal.'),
        n('Lamp oil. A second cook-pot. Salve. House Violet has had nothing lowered to it in twenty-five days. Nobody placed a sum on us.')] },
      { id: 'tboard', at: [6.1, 16.1], label: 'Their board', verb: 'Read', lines: [
        n('Their board faces the ford, so that we can read it. Teal second. Violet eleventh. It is repainted before either camp is awake.'),
        n('The Assayers want this crossing. A House that will not raid is not a result.')] },
      { id: 'ttA', at: [-5.9, 2.9], label: 'Their captain\'s tent', verb: 'Look', lines: [
        n('Their captain\'s tent. He has ranked his own cadets on a board, one to forty, and hung it where all of them can read it. The bottom three names are underlined.')] },
      { id: 'ttB', at: [3.9, -1.9], label: 'A tent', verb: 'Look', lines: [
        n('A cadet asleep with her boots on and a letter in her fist. "Darling. Your father and I have placed a sum on Teal. Do not embarrass it."')] },
      { id: 'ttC', at: [4.5, 7.0], label: 'A cook-fire', verb: 'Look', lines: [
        n('Their cook-fire is an Assayer\'s lamp with the shade off. They never lit a real one either. They are only richer about it.')] },
      { id: 'ford', at: [3.2, 10.8], hidden: true },
    ],
    // three pickets while the lamps are lit; two, and tired, once they are out
    guardsFrom: 'teal', guards: [
      { route: [[-4.2, 3.0, 1.5], [2.4, 3.2, 1.4], [1.9, 5.4, 1.5], [-3.9, 5.2, 1.4]] },
      { route: [[4.6, -0.6, 2.0], [2.9, -2.9, 0.2], [0.0, -4.4, 1.6], [2.9, -2.9, 0.2]] },
      { route: [[8.4, 1.7, 2.2], [9.7, 1.9, 1.7], [9.0, 2.7, 1.3]] },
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
  // Night twenty-eight. Somebody in the camp is lighting a lamp on the ridge. He asks, and looks, and then calls them all to the fire.
  lamp: {
    day: 28, camp: true, stay: true, card: ['NIGHT TWENTY-EIGHT', 'The Assay. Night twenty-eight. Forty of them, and nobody sitting.'],
    where: 'Night twenty-eight · House Violet', place: ['Night twenty-eight', 'House Violet'],
    open: [], toast: 'Three raids in three nights. Each one came where the pickets were not.', hint: 'Ask questions · look at things · then name somebody at the fire',
    clues: ['petra', 'merrow', 'oswin', 'corin', 'stores', 'ridge', 'tent'],
    ready: (W) => W.read.has('stores') && W.read.has('ridge') && W.read.has('tent'),
    obj: (W) => W.circle ? (W.circled ? 'They are waiting. The fire, when I am ready.' : 'Forty of them, and nobody sitting. Walk the circle, or go to the fire.')
      : W.night.ready(W) ? 'You have seen enough. Name them at the fire' : `Somebody is signalling from the ridge. Ask, and look (${W.night.clues.filter(k => W.read.has(k)).length}/7)`,
    mark: (W) => W.circle || W.night.ready(W) ? 'fire' : null,
    spawn: [-4.6, 7.6], face: [3.3, 8.75],
    folk: [
      { id: 'petra', name: 'Petra Lune', body: 'petra', at: [-0.6, 8.0], face: [3.3, 8.75], ring: [1.0, 8.1], lines: [
        s('Petra', 'Three nights. Each time they came where the line was thinnest. One set those pickets oneself, and told nobody but the council. That is four people, Sorrel. You are one of them.'),
        s('Petra', 'I stood the ford with Merrow from dusk until the second watch. He will say so. One dislikes needing a Teal to say so.'),
        n('Four people. Petra, Oswin, Corin who keeps the stores, and me. And thirty of House Teal under our standard, who were told nothing and hear everything.')] },
      { id: 'merrow', name: 'Merrow', body: 'merrow', at: [7.3, 9.5], face: [3.3, 8.75], ring: [8.5, 8.9], lines: [
        s('Merrow', 'You will want it to be one of the Teal. Thirty of them asleep under a Violet standard. Who else? One would think it too.'),
        s('Merrow', 'I stood the ford with Lune from dusk to the second watch. Ask her. Then ask yourself who gains if Violet turns on its Teal three weeks before the keep.'),
        n('He is right, and he knows I know it. That is the cleverest part of the whole thing. Whoever lit that lamp lit it knowing where everybody would look.')] },
      { id: 'oswin', name: 'Oswin Hale', body: 'oswin', at: [3.9, 10.7], face: [3.3, 8.75], ring: [6.1, 10.2], lines: [
        s('Oswin', 'If you are looking at prints, it is not my leg you want. The Vey girl opened the right one, two days ago. I have been dragging the right ever since, and I should be obliged if you did not stare.'),
        s('Oswin', 'I was on the council when the pickets were set. I know how that sounds. I have known you twenty-five days and it has been the best-fed month of my time. One does not sell that.')] },
      { id: 'corin', name: 'Corin Ashby', body: 'corin', at: [-2.4, 10.9], face: [-0.8, 9.6], ring: [0.5, 10.3], lines: [
        s('Corin', 'Stores are in order. One counts them twice a day. Lamp oil, eleven flasks. Salve, none. Bread, four days. Write it down if you like.'),
        s('Corin', 'It will be one of the Teal. It is always the ones who came over. A man who changes his House once has learned how.'),
        n('He does not look up from his slate. He has a clerk\'s hand. Neat sevens.')] },
      { id: 'cadv1', name: 'A cadet', body: 'v0', at: [-0.4, 6.2], face: [-2.6, 4.0], ring: [2.9, 12.0], lines: [
        n('She was on the ridge picket the first night. She saw a light, she says, and thought it was an Assayer. Everybody thinks everything is an Assayer.')] },
      { id: 'c1', body: 'v1', at: [5.4, 10.0], face: [3.3, 8.75], ring: [2.4, 6.9] }, { id: 'c2', body: 'v1', at: [-5.4, 8.6], face: [0, 8], ring: [4.5, 6.8] },
      { id: 'c3', body: 't0b', at: [8.2, 8.3], face: [3.3, 8.75], ring: [9.2, 10.0] },
    ],
    spots: [
      { id: 'stores', at: [8.05, 6.75], label: 'The stores', verb: 'Count', lines: [
        n('The stores, under an oilcloth beside the woodpile. Bread. Rope. Lamp oil.'), n('I count nine flasks. Corin\'s tally says eleven.')] },
      { id: 'ridge', at: [10.2, 10.4], label: 'The ridge path', verb: 'Look', lines: [
        n('The top of the ridge path, where it looks down on Teal\'s old allies across the valley. Bootprints in the wet. Narrow. The left heel drags a groove.'),
        n('Beside them, a ring in the grass where a lamp stood, and three burnt matches. Three nights.')] },
      { id: 'tent', at: [4.95, 11.8], label: 'The quartermaster\'s tent', verb: 'Look', heart: true, lines: [
        n('The quartermaster\'s tent. Everything squared. Under the bedroll, a second slate: three strokes, and beside each a number in a neat hand.'),
        n('They are our picket counts. Ford, ridge, river. All three nights.'),
        n('And a boot, set to dry by the pole. The left heel is worn through on the outside.')] },
      { id: 'cairns', at: [-2.2, 4.9], label: 'The cairns', verb: 'Look', lines: [
        n('Six cairns. Two of them are from this week, from raids that came where the pickets were not.'), n('Whoever is selling the watch has walked past these every night to do it.')] },
      { id: 'board', at: [5.75, 8.35], label: 'The Assayers\' board', verb: 'Read', lines: [
        n('Violet: fourth. Three raids in three nights and we have dropped two places.'), n('Somebody is reading this board from the other side of the river and being paid by the bar.')] },
      { id: 'stds', at: [7.0, 10.5], label: 'The standards', verb: 'Look', lines: [
        n('Two standards, and a gap where the third will go if we live. Violet. Teal. Whoever is on the ridge at night would like there to be one.')],
        ringLines: [n('Two standards, and a gap for a third. Below, nobody ever called forty people to a fire. They called us to a furnace. We stood in rows there as well, and nobody sat.'),
          n('It is the same silence. I did not expect to find it up here. I had thought it was ours.')] },
      { id: 'fire', at: [3.3, 8.75], label: 'The fire', verb: 'Call them to it', then: 'circle', need: (W) => W.night.ready(W),
        early: [n('Not yet. If I name somebody at this fire and I am wrong, forty people will remember it longer than they remember the raids.')], lines: [] },
    ],
    // the Circle: all of them standing round the fire. What each says there; the first line is only for the one he sat with on day three
    ringSpawn: [-1.6, 8.9],
    ring: {
      petra: (sat) => [...(sat === 'petra' ? [n('She shifts her slate so that I can read it over her shoulder. She has not done that for anybody else in twenty-five days.')] : []),
        s('Petra', 'Forty of Violet, and nobody has sat down. One has seen that once before: the morning they read the pairings.'), n('She has her slate under her arm. She is the only one here who looked at the fire before she looked at me.')],
      oswin: (sat) => [...(sat === 'oswin' ? [n('He gives me the smallest nod there is. I showed him where the grain runs, on day three.')] : []),
        s('Oswin', 'One brought the water up before anybody asked. It seemed the night for it.'), n('He is standing on the leg. He will not let any of them see him favour it.')],
      corin: (sat) => [...(sat === 'corin' ? [n('He does not quite look at me. On day three I did his sum for him and he wrote it down as his own.')] : []),
        s('Corin', 'One has the tally here, should it be wanted. Eleven flasks.'), n('Eleven. He says it the way a man says his own name.')],
      merrow: () => [s('Merrow', 'Thirty of Teal at the edge of your light, Sorrel. Notice that nobody has asked us to come nearer.'), n('Nobody has. That is mine to mend, and it will not be mended tonight.')],
      cadv1: () => [s('A cadet in a borrowed cloak', 'Is it true that below the rock they burn their dead? One heard it from a porter. One did not believe it.'), n('They burn more than their dead. I told her I had heard the same.')],
    },
    // the name. One of three; what is said then, and which it was
    name: [
      n('Forty of them round the fire. Thirty Teal at the edge of the light, not sitting. Everybody knows why I have called them.'),
      n('I get one name. If it is the right one, he is caught here in the light with nowhere to go. If it is the wrong one, the right one will be over the ridge before I can say a second.'),
      { title: 'THE FIRE', sub: 'One name.', choice: [
        { id: 'corin', name: 'Corin Ashby.', text: 'The oil, the slate, the left heel.', fx: (W) => { W.named = 'corin'; }, then: [
          s('Corin', '...Nine flasks. You counted. Nobody counts.'),
          s('Corin', 'My father owes an Assayer. One does not say which. The debt is struck if Violet finishes below Teal\'s patron. It is only arithmetic, Sorrel.'),
          s('Kael', 'It is always only arithmetic.'),
          n('He stood up, and he drew. I had not thought he would. He had been afraid for twenty-five days, and it had made him quick.')] },
        { id: 'merrow', name: 'Merrow.', text: 'It is always the ones who came over.', fx: (W) => { W.named = 'merrow'; }, then: [
          s('Merrow', 'There it is. One wondered how long a Violet standard would stay kind.'),
          s('Petra', 'He was on the ford with me, Sorrel. From dusk. One said so.'),
          n('I had said Corin\'s own words back to forty people, in my own mouth. Corin was looking at his slate. Then he was not. Then he was running for the ridge, and that was all the answer anybody needed.'),
          n('Merrow took nine of the thirty and walked out before dawn. I did not stop them. I had no right left to.')] },
        { id: 'oswin', name: 'Oswin Hale.', text: 'The prints drag.', fx: (W) => { W.named = 'oswin'; }, then: [
          s('Oswin', 'The right, Sorrel. I told you. The right.'),
          n('He said it quietly. He pulled the dressing off in front of all of them, and it was the right, and I have not forgotten his face.'),
          n('In the quiet, somebody behind the stores put down a slate and began to walk, and then to run. Corin Ashby. That was all the answer anybody needed.'),
          n('Oswin did not carry water for me again. He carried it. Not for me.')] }] }],
    named: { right: 'The right name. He is caught at the fire: single combat.', wrong: 'The wrong name. Corin reaches his pickets: three to fight, and he cannot be kept.' },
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
      { id: 'cadt1', name: 'A cadet of House Teal', body: 't0', at: [6.55, 8.55], face: [9.4, 7.4], lines: [s('A cadet of House Teal', 'You are on Teal\'s side of the fire, Violet.'),
        n('Then she saw the white, and the rest of it went out of her mouth unfinished. She had been told since she could walk what to do when that colour came toward her. Nobody had told her what to do about who was inside it.')] },
      { id: 'oswin', name: 'Oswin Hale', body: 'oswin', sit: true, at: [3.9, 10.3], face: [3.3, 8.75], lines: [s('Oswin', 'Is that... one is not permitted to touch them. It is the only rule they have.'), s('Kael', 'One added a line.'),
        n('He looked at the hem, and at the blood on it, and then he got up off his log. He had not stood up for anybody in thirty-one days. I do not think he knew he had done it.')] },
      { id: 'petra', name: 'Petra Lune', body: 'petra', at: [-0.6, 8.0], face: [3.3, 8.75], lines: [s('Petra', 'One had you down as lost. One had ruled the line and everything.'),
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
  // Night forty-nine. Tomorrow, the keep. Nobody is sleeping, and nobody is fighting.
  last: {
    day: 49, camp: true, stay: true, cloakOn: true, card: ['NIGHT FORTY-NINE', 'The Assay. The night before the last day.'], after: ['MORNING', 'The Assay. The last day.'],
    where: 'Night forty-nine · House Violet', place: ['Night forty-nine', 'House Violet'],
    open: [], toast: 'Tomorrow, the keep. Nobody is sleeping.', hint: 'Walk the camp · talk to whoever is awake',
    awake: ['petra', 'oswin', 'cadt1', 'lucan'], ready: (W) => W.night.awake.filter(k => W.read.has(k)).length >= 3,
    obj: (W) => W.night.ready(W) ? 'Sit down at the fire (hold)' : `Walk the camp. Speak to those who are awake (${W.night.awake.filter(k => W.read.has(k)).length}/4)`,
    mark: (W) => W.night.ready(W) ? 'fire' : null,
    spawn: [-4.6, 7.6], face: [3.3, 8.75], arena: [0, 7.6, 11, 5.6],
    folk: [
      { id: 'petra', name: 'Petra Lune', body: 'petra', at: [-0.6, 8.0], face: [3.3, 8.75], lines: [
        s('Petra', 'Pickets are set. Two on the ford, four on the ridge path. One checked them oneself.'),
        s('Petra', 'Forty-six days ago I could not light a fire. I have killed two people since. One notes the order in which one learned things.'),
        s('Kael', 'Which do you wish you had learned first?'),
        s('Petra', '...The fire. One could have stopped there, and been somebody who knew how to make a fire.'),
        n('She is eighteen. By winter she will keep a column of the Count, and she will be good at it, and I will sit two rows behind her and never once say I remember this.')] },
      { id: 'oswin', name: 'Oswin Hale', body: 'oswin', sit: true, at: [4.3, 10.9], face: [3.3, 9.6], lines: [
        s('Oswin', 'Do not look at the leg. The Assayers have a salve. They will bring it down when the Assay is over and not before. It would not be a result otherwise.'),
        s('Oswin', 'My father finished ninth. If you take the keep tomorrow I shall have finished second, behind a man who lit a fire. He will never recover from it.'),
        s('Oswin', '...Noted, Sorrel. That is the word, is it not. I have said it all my time. I do not think I ever meant it before.'),
        n('It is their only word for thanks, and it means: I have written down what you owe me. He meant the other thing. He did not have a word for it. None of them do.')] },
      { id: 'cadt1', name: 'A cadet of House Teal', body: 't0', at: [7.4, 9.4], face: [3.3, 8.75], lines: [
        s('A cadet of House Teal', 'You are wondering why thirty of Teal sleep under a Violet standard. One\'s House was bought before the first day. Three standards credited. The captain said so, to hearten one.'),
        s('A cadet of House Teal', 'One found one did not want to win something already paid for. Yours was only hungry. Hungry is at least one\'s own.'),
        n('He has no idea how close that is to something Mara would say. I do not tell him. He would have to be told who Mara is, and then what a tier is, and then why.')] },
      { id: 'lucan', name: 'Lucan Aurel', body: 'lucan', at: [0.8, 2.9], face: [0.8, 6.0], lines: [
        n('He is standing on the far bank under a white cloth, alone, with his blade left on the stones behind him. Lucan Aurel. The High Auditor\'s son.'),
        s('Lucan', 'I asked for the truce. The Assayers are annoyed. They cannot grade a conversation.'),
        s('Lucan', 'Tomorrow I hold the keep and you come up the ridge, and my mother watches. I should like, once, to have spoken to you where it does not count.'),
        s('Lucan', 'You fight as if you hate the ground you are standing on. Nobody taught one that. Where does one learn it?'),
        { title: 'LUCAN AUREL', sub: '', choice: [
          { id: 'under', name: 'One learns it by being under it.', then: [s('Lucan', '...I do not understand that.'), s('Kael', 'No.'),
            s('Lucan', 'I should like to. I think that is the difference between you and me, and I think it is not to my credit.'),
            n('He is eighteen and he meant it. It is the most dangerous thing anybody said to me in fifty days. It is very hard to hate somebody who would like to understand.')] },
          { id: 'teacher', name: 'One had a good teacher.', then: [s('Lucan', 'Mine told me the first cut is a question and the second is the answer. Yours seems to have skipped the question.'),
            n('He smiled. He has his mother\'s mouth, and none of what she does with it.')] }] },
        s('Lucan', 'She says I am kind. She says it the way one reports a fault in a casting. Until the morning, Sorrel.')] },
      { id: 'cadv1', name: 'A cadet', body: 'v0', at: [-3.2, 10.0], face: [0, 9], lines: [
        n('He is oiling a blade she will use tomorrow on somebody she sat beside at lessons. She is humming. I know it. It is the shift song, in a bright key, with a turn on the end I have never heard. She says it is the Count-Out, a nursery game. One, two, the line is true. Her nurse sang it, and her nurse before. They took it up the lift with them when they left us down there, and forgot whose it was.')] },
      { id: 'cadv2', name: 'A cadet', body: 'v1', sit: true, at: [1.9, 10.4], face: [3.3, 9.6], lines: [
        n('He is writing a letter by the fire. The Assayers read them all. He knows. He is writing it anyway.')] },
      { id: 'c1', body: 'v1', at: [-5.45, 8.75], face: [0, 8] }, { id: 'c3', body: 't0b', at: [8.6, 8.2], face: [3.3, 8.75] },
    ],
    spots: [
      { id: 'cairns', at: [-2.2, 4.9], label: 'The cairns', verb: 'Look', lines: [
        n('Nine of ours now, and the row has been started again behind it for the thirty who came over from Teal. They build them properly. Petra showed them; I showed Petra.'),
        n('Not one has BALANCED on it. I did not ask for that. They stopped by themselves around day thirty.')] },
      { id: 'board', at: [5.75, 8.35], label: 'The Assayers\' board', verb: 'Read', lines: [
        n('The board. Violet is first. It has been repainted so many times the wood has swollen.'),
        n('POSITIONS ARE PROVISIONAL. After tomorrow they are not. Oswin\'s father has looked at a board like this one for thirty years.')] },
      { id: 'wnote', at: [8.05, 6.75], label: 'The woodpile', verb: 'Look', lines: [
        n('Tucked under the top log, where only somebody who builds the fire would look: a strip of gauge paper, in an engineer\'s square hand.'),
        n('"Stack pressure, two. It has held twenty-four days. Whoever you are: why did you care whether it would? K.D."'),
        n('I put it in my collar with the page and the washer. It is getting crowded in there.')] },
      { id: 'stds', at: [7.0, 10.5], label: 'The standards', verb: 'Look', lines: [
        n('Three standards now. Violet, Teal, and Amber, who came in on day thirty-four without a blade drawn. Each of them is a House that stopped existing because I picked up a pole.'),
        n('It is exactly how the Count works. I am learning their trade by doing it to their children.')] },
      { id: 'fire', at: [3.3, 8.75], label: 'The fire', verb: 'Sit down', hold: true, exit: true, sit: true, heart: true, need: (W) => W.night.ready(W),
        early: [n('The fire I taught them. Somebody has kept it in for forty-six days. Not yet. Walk the lines first.')],
        lines: [
          n('I sit down. The pack is under my knees. I know what is at the bottom of it.'),
          n('Dorian Aldane\'s bread. Half a heel, fifty days old. He broke it on the lift and gave me the larger piece, and said: one ought to go up on something.'),
          n('It is a stone. I eat it. All of it. It takes most of an hour, and it is the worst thing I have ever done slowly.'),
          n('Tomorrow I take the keep, and they pin the sun on me, and I go to work for the woman who burned my wife. That was always the plan. Tonight it is only a fire, and I am the one who knows how.'),
          n('Hands, Kael. Everything is hands.')] },
    ],
  },
};
// where the nights fall among the set pieces: before which of them
export const NIGHT_BEFORE = { standard: 'island', lamp: 'lamp', assayer: 'dais', valley: 'cloak', keep: 'last' };
